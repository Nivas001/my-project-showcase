import {
  CROP,
  CROPS,
  DAY_SECONDS,
  EGG_PRICE,
  FAIR,
  FAIR_LEVEL,
  FAIR_PRIZE,
  FARM,
  LAND_STEPS,
  LEVELS,
  MAX_LEVEL,
  PLOT_ORDER,
  RAIN_CHANCE,
  REACH,
  SOLIDS,
  SPEED,
  BOARD,
  COOP,
  STALL,
  UPGRADES,
  WELL,
  plotAt,
  priceOf,
  type CropId,
  type ItemId,
  type UpgradeId,
  type Vec,
} from "./balance";

/* ==========================================================================
 * SUNNY ACRES — SIMULATION
 *
 * The whole farm with no graphics in it. `step()` moves time forward and
 * queues events; the world turns those into motion and the page into sound.
 * Keeping it pure is what lets scripts/test-acres.mjs play ten in-game days in
 * a second and prove the farm can be won.
 *
 * There is one verb, walking. What happens depends on what you walk up to:
 * empty soil gets planted, thirsty plants get watered, ripe ones get picked.
 * ======================================================================== */

export type Plot = {
  open: boolean;
  crop: CropId | null;
  /** 0..1 towards ripe. */
  t: number;
  /** Waterings received. */
  watered: number;
};

export type Order = {
  id: number;
  who: string;
  wants: Partial<Record<ItemId, number>>;
  pay: number;
  left: number;
};
export type Crow = { plot: number; t: number; state: "landing" | "eating" | "leaving" };
export type Hen = Vec & { to: Vec; wait: number; lay: number; heading: number };
export type Egg = Vec & { id: number };

export type FarmEvent =
  | { t: "plant" | "water" | "ripe" | "stolen" | "shoo"; plot: number }
  | { t: "harvest"; plot: number; item: ItemId; n: number }
  | { t: "sell"; item: ItemId; coins: number }
  | { t: "refill" | "basket-full" | "can-empty" | "broke" | "rain" | "dusk" | "fair" }
  | { t: "egg"; x: number; z: number }
  | { t: "order"; pay: number }
  | { t: "new-order"; who: string }
  | { t: "level"; level: number }
  | { t: "buy"; id: UpgradeId }
  | { t: "day"; day: number; earned: number };

export type Save = {
  v: 1;
  coins: number;
  xp: number;
  day: number;
  clock: number;
  seed: CropId;
  can: number;
  basket: Partial<Record<ItemId, number>>;
  owned: Partial<Record<UpgradeId, number>>;
  plots: { crop: CropId | null; t: number; watered: number }[];
  stats: Farm["stats"];
  won: boolean;
};

const NEIGHBOURS = [
  "Meena",
  "Mr. Babu",
  "Anitha",
  "The tea stall",
  "Kavya",
  "Uncle Ravi",
  "The school",
  "Joseph",
];
const ACTION = 0.2;

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);

export class Farm {
  coins = 12;
  xp = 0;
  level = 1;
  day = 1;
  /** Seconds into the current day. */
  clock = 8;
  raining = false;
  seed: CropId = "wheat";
  can = 8;
  basket: Partial<Record<ItemId, number>> = {};
  owned: Partial<Record<UpgradeId, number>> = {};
  plots: Plot[] = [];
  orders: Order[] = [];
  crow: Crow | null = null;
  hens: Hen[] = [];
  eggs: Egg[] = [];
  won = false;
  player = { x: 0, z: 3.9, heading: Math.PI, speed: 0, busy: 0 };
  stats = { planted: 0, watered: 0, harvested: 0, sold: 0, orders: 0, earned: 0, shooed: 0 };
  events: FarmEvent[] = [];

  private cool = 0;
  private earnedToday = 0;
  private orderIn = 20;
  private crowIn = 50;
  private sprinkleIn = 2;
  private ids = 0;
  private rainLeft = 0;
  private nag = 0;
  private dusk = false;

  private rnd: () => number;

  constructor(save?: Save | null, rnd: () => number = Math.random) {
    this.rnd = rnd;
    for (let i = 0; i < PLOT_ORDER.length; i++)
      this.plots.push({ open: false, crop: null, t: 0, watered: 0 });
    if (save) {
      this.coins = save.coins;
      this.xp = save.xp;
      this.day = save.day;
      this.clock = save.clock;
      this.seed = save.seed;
      this.can = save.can;
      this.basket = { ...save.basket };
      this.owned = { ...save.owned };
      this.stats = { ...this.stats, ...save.stats };
      this.won = save.won;
      save.plots.forEach((p, i) => {
        if (this.plots[i]) Object.assign(this.plots[i], p);
      });
      while (this.level < MAX_LEVEL && this.xp >= LEVELS[this.level]!) this.level++;
    }
    this.openLand();
    this.stockCoop();
  }

  /* ---- Derived -------------------------------------------------------- */

  has = (id: UpgradeId) => this.owned[id] ?? 0;
  get canSize() {
    return 8 + this.has("can") * 5;
  }
  get basketSize() {
    return 10 + this.has("basket") * 6;
  }
  get carried() {
    return Object.values(this.basket).reduce((a, b) => a + (b ?? 0), 0);
  }
  get speed() {
    return SPEED * (1 + this.has("boots") * 0.18);
  }
  get dayT() {
    return this.clock / DAY_SECONDS;
  }
  get levelT() {
    if (this.level >= MAX_LEVEL) return 1;
    const from = LEVELS[this.level - 1]!;
    return (this.xp - from) / (LEVELS[this.level]! - from);
  }
  get fairOpen() {
    return this.level >= FAIR_LEVEL && !this.won;
  }

  thirsty(p: Plot) {
    if (!p.crop || p.t >= 1) return false;
    const def = CROP[p.crop];
    return p.watered < def.waters && p.t >= p.watered / def.waters;
  }
  ripe = (p: Plot) => p.crop !== null && p.t >= 1;

  /** Items the stall leaves in the basket because somebody asked for them. */
  reserved(item: ItemId) {
    let n = 0;
    for (const o of this.orders) n += o.wants[item] ?? 0;
    if (this.fairOpen) n += FAIR[item] ?? 0;
    return n;
  }

  canFill = (wants: Partial<Record<ItemId, number>>) =>
    Object.entries(wants).every(([k, n]) => (this.basket[k as ItemId] ?? 0) >= (n ?? 0));

  nextCost(id: UpgradeId) {
    return UPGRADES.find((u) => u.id === id)!.costs[this.has(id)] ?? null;
  }

  /** The one thing worth doing next, for the banner. */
  objective(): string {
    const s = this.stats;
    if (s.planted < 3) return "Walk over the soil to plant wheat";
    if (s.watered < 2) return "Plants with a drop are thirsty. Walk up to them";
    if (this.can === 0) return "Your can is empty. Fill it at the well";
    if (s.harvested < 2) return "Sparkling plants are ready to pick";
    if (s.sold < 2) return "Take your basket to the market stall";
    if (!this.has("land") && this.coins >= 40) return "Open the shop and buy more land";
    if (s.orders < 1 && this.orders[0]) return `${this.orders[0].who} left an order on the board`;
    if (this.fairOpen)
      return this.canFill(FAIR)
        ? "Take everything to the board and win the fair!"
        : "Grow the county fair's order";
    if (this.won) return "Golden pumpkin won. The farm is yours to enjoy";
    const next = CROPS.find((c) => c.level > this.level);
    return next
      ? `Reach level ${next.level} to grow ${next.label.toLowerCase()}s`
      : "Reach level 7 for the county fair";
  }

  /* ---- Actions from the page ------------------------------------------ */

  pick(seed: CropId) {
    if (CROP[seed].level <= this.level) this.seed = seed;
  }

  buy(id: UpgradeId): boolean {
    const def = UPGRADES.find((u) => u.id === id)!;
    const cost = this.nextCost(id);
    if (cost === null || cost > this.coins || def.level > this.level) return false;
    this.coins -= cost;
    this.owned[id] = this.has(id) + 1;
    if (id === "land") this.openLand();
    if (id === "coop") this.stockCoop();
    if (id === "can") this.can = this.canSize;
    this.events.push({ t: "buy", id });
    return true;
  }

  save(): Save {
    return {
      v: 1,
      coins: this.coins,
      xp: this.xp,
      day: this.day,
      clock: this.clock,
      seed: this.seed,
      can: this.can,
      basket: { ...this.basket },
      owned: { ...this.owned },
      plots: this.plots.map(({ crop, t, watered }) => ({ crop, t, watered })),
      stats: { ...this.stats },
      won: this.won,
    };
  }

  drain(): FarmEvent[] {
    const e = this.events;
    this.events = [];
    return e;
  }

  /* ---- The clock ------------------------------------------------------ */

  step(dt: number, input: Vec) {
    this.walk(dt, input);
    this.time(dt);
    this.grow(dt);
    this.visitors(dt);
    this.animals(dt);
    this.cool -= dt;
    this.nag -= dt;
    this.player.busy = Math.max(0, this.player.busy - dt);
    if (this.cool <= 0) this.act();
  }

  private walk(dt: number, input: Vec) {
    const p = this.player;
    const len = Math.hypot(input.x, input.z);
    p.speed += ((len > 0.01 ? this.speed * Math.min(1, len) : 0) - p.speed) * Math.min(1, dt * 12);
    if (len > 0.01) {
      p.x += (input.x / len) * p.speed * dt;
      p.z += (input.z / len) * p.speed * dt;
      const want = Math.atan2(input.x, input.z);
      let d = want - p.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      p.heading += d * Math.min(1, dt * 14);
    }
    for (const s of SOLIDS) {
      const d = Math.hypot(p.x - s.x, p.z - s.z);
      const min = s.r + 0.28;
      if (d < min && d > 0.0001) {
        p.x = s.x + ((p.x - s.x) / d) * min;
        p.z = s.z + ((p.z - s.z) / d) * min;
      }
    }
    p.x = Math.max(FARM.minX, Math.min(FARM.maxX, p.x));
    p.z = Math.max(FARM.minZ, Math.min(FARM.maxZ, p.z));
  }

  private time(dt: number) {
    this.clock += dt;
    if (!this.dusk && this.dayT > 0.72) {
      this.dusk = true;
      this.events.push({ t: "dusk" });
    }
    if (this.rainLeft > 0) {
      this.rainLeft -= dt;
      if (this.rainLeft <= 0) this.raining = false;
    }
    if (this.clock < DAY_SECONDS) return;
    this.clock -= DAY_SECONDS;
    this.events.push({ t: "day", day: this.day, earned: this.earnedToday });
    this.day++;
    this.earnedToday = 0;
    this.dusk = false;
    if (this.rnd() < RAIN_CHANCE) {
      this.raining = true;
      this.rainLeft = 24 + this.rnd() * 16;
      this.events.push({ t: "rain" });
    }
  }

  private grow(dt: number) {
    const rate = this.has("hive") ? 1.25 : 1;
    this.plots.forEach((p, i) => {
      if (!p.crop || p.t >= 1) return;
      if (this.thirsty(p)) {
        if (this.raining) p.watered++;
        else return;
      }
      const def = CROP[p.crop];
      const cap = p.watered >= def.waters ? 1 : p.watered / def.waters;
      p.t = Math.min(cap, p.t + (dt * rate) / def.grow);
      if (p.t >= 1) this.events.push({ t: "ripe", plot: i });
    });
    const sprinklers = this.has("sprinkler");
    if (!sprinklers) return;
    this.sprinkleIn -= dt;
    if (this.sprinkleIn > 0) return;
    this.sprinkleIn = sprinklers > 1 ? 1.1 : 2.4;
    const i = this.plots.findIndex((p) => this.thirsty(p));
    if (i >= 0) this.water(i);
  }

  private visitors(dt: number) {
    for (const o of this.orders) o.left -= dt;
    this.orders = this.orders.filter((o) => o.left > 0);
    this.orderIn -= dt;
    if (this.orderIn <= 0 && this.orders.length < 2) {
      this.orderIn = 26 + this.rnd() * 16;
      this.order();
    }

    const c = this.crow;
    if (c) {
      c.t += dt;
      const at = plotAt(c.plot);
      if (c.state !== "leaving" && dist(at, this.player) < REACH.crow) {
        c.state = "leaving";
        c.t = 0;
        this.coins += 2;
        this.stats.shooed++;
        this.events.push({ t: "shoo", plot: c.plot });
      } else if (c.state === "landing" && c.t > 1.4) {
        c.state = "eating";
        c.t = 0;
      } else if (c.state === "eating" && c.t > 8) {
        const p = this.plots[c.plot]!;
        if (this.ripe(p)) this.clear(p);
        c.state = "leaving";
        c.t = 0;
        this.events.push({ t: "stolen", plot: c.plot });
      } else if (c.state === "leaving" && c.t > 1.6) this.crow = null;
      return;
    }
    // Crows leave beginners alone.
    if (this.level < 2) return;
    this.crowIn -= dt;
    if (this.crowIn > 0) return;
    const ripe = this.plots.flatMap((p, i) => (this.ripe(p) ? [i] : []));
    this.crowIn = (26 + this.rnd() * 22) * (this.has("scarecrow") ? 4 : 1);
    if (ripe.length)
      this.crow = { plot: ripe[Math.floor(this.rnd() * ripe.length)]!, t: 0, state: "landing" };
  }

  private order() {
    const open = CROPS.filter((c) => c.level <= this.level);
    const kinds = open.length > 1 && this.rnd() < 0.5 ? 2 : 1;
    const wants: Partial<Record<ItemId, number>> = {};
    let value = 0;
    for (let k = 0; k < kinds; k++) {
      // Lean towards what was unlocked most recently; it is the fun one.
      const c = open[Math.floor(Math.pow(this.rnd(), 0.6) * open.length)]!;
      if (wants[c.id]) continue;
      const n =
        c.id === "pumpkin" ? 1 + Math.floor(this.rnd() * 2) : 2 + Math.floor(this.rnd() * 3);
      wants[c.id] = n;
      value += n * c.price;
    }
    const who = NEIGHBOURS[Math.floor(this.rnd() * NEIGHBOURS.length)]!;
    this.orders.push({ id: ++this.ids, who, wants, pay: Math.round(value * 1.8 + 6), left: 150 });
    this.events.push({ t: "new-order", who });
  }

  private animals(dt: number) {
    for (const h of this.hens) {
      h.wait -= dt;
      const d = dist(h, h.to);
      if (d > 0.05 && h.wait <= 0) {
        const s = Math.min(d, dt * 0.7);
        h.x += ((h.to.x - h.x) / d) * s;
        h.z += ((h.to.z - h.z) / d) * s;
        h.heading = Math.atan2(h.to.x - h.x, h.to.z - h.z);
      } else if (h.wait <= 0) {
        h.wait = 0.8 + this.rnd() * 2.4;
        h.to = { x: COOP.x + 0.4 + this.rnd() * 2.6, z: COOP.z + 1.1 + this.rnd() * 1.4 };
      }
      h.lay -= dt;
      if (h.lay <= 0) {
        h.lay = 20 + this.rnd() * 10;
        if (this.eggs.length < 6) this.eggs.push({ x: h.x, z: h.z, id: ++this.ids });
      }
    }
  }

  /* ---- Doing things by walking up to them ------------------------------ */

  private act() {
    const p = this.player;
    const egg = this.eggs.find((e) => dist(e, p) < REACH.egg);
    if (egg && this.carried < this.basketSize) {
      this.eggs = this.eggs.filter((e) => e !== egg);
      this.basket.egg = (this.basket.egg ?? 0) + 1;
      this.done({ t: "egg", x: egg.x, z: egg.z });
      return;
    }
    if (dist(WELL, p) < REACH.station && this.can < this.canSize) {
      this.can = Math.min(this.canSize, this.can + 2);
      this.done({ t: "refill" }, 0.12);
      return;
    }
    if (dist(BOARD, p) < REACH.station && this.deliver()) return;
    if (dist(STALL, p) < REACH.station && this.sell()) return;

    let best = -1;
    let bd: number = REACH.plot;
    this.plots.forEach((plot, i) => {
      if (!plot.open) return;
      const d = dist(plotAt(i), p);
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best < 0) return;
    const plot = this.plots[best]!;
    if (this.ripe(plot)) this.harvest(best);
    else if (this.thirsty(plot)) {
      if (this.can > 0) {
        this.can--;
        this.water(best);
        this.cool = ACTION;
        this.player.busy = 0.35;
      } else this.complain("can-empty");
    } else if (!plot.crop) this.plant(best);
  }

  private done(e: FarmEvent, cool = ACTION) {
    this.events.push(e);
    this.cool = cool;
    this.player.busy = 0.35;
  }

  /** Warnings repeat slowly, so standing still does not machine-gun them. */
  private complain(t: "basket-full" | "can-empty" | "broke") {
    if (this.nag > 0) return;
    this.nag = 2.5;
    this.events.push({ t });
  }

  private plant(i: number) {
    const def = CROP[this.seed];
    if (this.coins < def.seed) {
      this.complain("broke");
      return;
    }
    this.coins -= def.seed;
    Object.assign(this.plots[i]!, { crop: def.id, t: 0, watered: 0 });
    this.stats.planted++;
    this.done({ t: "plant", plot: i });
  }

  private water(i: number) {
    this.plots[i]!.watered++;
    this.stats.watered++;
    this.events.push({ t: "water", plot: i });
  }

  private harvest(i: number) {
    const plot = this.plots[i]!;
    const def = CROP[plot.crop!];
    if (this.carried + def.yield > this.basketSize) {
      this.complain("basket-full");
      return;
    }
    this.basket[def.id] = (this.basket[def.id] ?? 0) + def.yield;
    this.stats.harvested++;
    this.clear(plot);
    this.done({ t: "harvest", plot: i, item: def.id, n: def.yield });
    this.learn(Math.ceil((def.price * def.yield) / 4) + 1);
  }

  private clear(p: Plot) {
    p.crop = null;
    p.t = 0;
    p.watered = 0;
  }

  private sell(): boolean {
    for (const [k, n] of Object.entries(this.basket)) {
      const item = k as ItemId;
      if ((n ?? 0) <= this.reserved(item)) continue;
      this.basket[item] = n! - 1;
      const coins = item === "egg" ? EGG_PRICE : priceOf(item);
      this.earn(coins);
      this.stats.sold++;
      this.done({ t: "sell", item, coins }, 0.09);
      return true;
    }
    return false;
  }

  private deliver(): boolean {
    if (this.fairOpen && this.canFill(FAIR)) {
      this.take(FAIR);
      this.won = true;
      this.earn(FAIR_PRIZE);
      this.done({ t: "fair" }, 1);
      return true;
    }
    const o = this.orders.find((x) => this.canFill(x.wants));
    if (!o) return false;
    this.take(o.wants);
    this.orders = this.orders.filter((x) => x !== o);
    this.earn(o.pay);
    this.stats.orders++;
    this.done({ t: "order", pay: o.pay }, 0.5);
    this.learn(Math.ceil(o.pay / 5));
    return true;
  }

  private take(wants: Partial<Record<ItemId, number>>) {
    for (const [k, n] of Object.entries(wants))
      this.basket[k as ItemId] = (this.basket[k as ItemId] ?? 0) - (n ?? 0);
  }

  private earn(n: number) {
    this.coins += n;
    this.earnedToday += n;
    this.stats.earned += n;
  }

  private learn(n: number) {
    this.xp += n;
    while (this.level < MAX_LEVEL && this.xp >= LEVELS[this.level]!) {
      this.level++;
      this.events.push({ t: "level", level: this.level });
    }
  }

  private openLand() {
    const n = LAND_STEPS[this.has("land")] ?? LAND_STEPS[0];
    PLOT_ORDER.slice(0, n).forEach((i) => (this.plots[i]!.open = true));
  }

  private stockCoop() {
    while (this.hens.length < this.has("coop") * 3) {
      const x = COOP.x + 0.6 + this.hens.length * 0.5;
      const z = COOP.z + 1.3;
      this.hens.push({ x, z, to: { x, z }, wait: 0, lay: 8 + this.hens.length * 5, heading: 0 });
    }
  }
}
