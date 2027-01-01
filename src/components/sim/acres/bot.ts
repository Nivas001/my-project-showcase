import {
  BOARD,
  CROPS,
  FAIR,
  STALL,
  WELL,
  plotAt,
  type ItemId,
  type UpgradeId,
  type Vec,
} from "./balance";
import type { Farm } from "./sim";

/* ==========================================================================
 * A bot that plays Sunny Acres the way a tidy person would: deliver what can
 * be delivered, pick what is ripe, water what is thirsty, plant what is empty.
 *
 * It only walks. It gets no shortcuts, so if it can win the fair, so can you.
 * Used by `npm run test:acres`, and on show in the article about it.
 * ======================================================================== */

const near = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.z - b.z);

export class Bot {
  /** What it will buy, in order, as soon as it can. */
  private wish: UpgradeId[] = [
    "land",
    "can",
    "basket",
    "land",
    "coop",
    "scarecrow",
    "boots",
    "basket",
    "sprinkler",
    "land",
    "hive",
    "land",
    "sprinkler",
  ];
  /** What it is doing right now, for anyone watching. */
  doing = "";

  /** The direction to walk this step. */
  next(farm: Farm): Vec {
    const p = farm.player;
    const plots = farm.plots.flatMap((q, k) => (q.open ? [{ q, at: plotAt(k) }] : []));
    const closest = (list: typeof plots) =>
      [...list].sort((a, b) => near(a.at, p) - near(b.at, p))[0]?.at;

    const wants: Partial<Record<ItemId, number>> = farm.fairOpen ? { ...FAIR } : {};
    for (const o of farm.orders)
      for (const [k, n] of Object.entries(o.wants))
        wants[k as ItemId] = (wants[k as ItemId] ?? 0) + (n ?? 0);
    const open = CROPS.filter((c) => c.level <= farm.level);
    const needed = open
      .filter((c) => c.seed <= farm.coins && (wants[c.id] ?? 0) > (farm.basket[c.id] ?? 0))
      .pop();
    const richest = open.filter((c) => c.seed * 3 <= farm.coins).pop();
    farm.pick((needed ?? richest ?? CROPS[0]!).id);
    if (this.wish[0] && farm.buy(this.wish[0])) this.wish.shift();

    const sellable = Object.entries(farm.basket).some(
      ([k, n]) => (n ?? 0) > farm.reserved(k as ItemId),
    );
    const full = farm.carried >= farm.basketSize - 2;
    const ripe = full ? undefined : closest(plots.filter((x) => farm.ripe(x.q)));
    const thirsty = closest(plots.filter((x) => farm.thirsty(x.q)));
    const empty = closest(plots.filter((x) => !x.q.crop));

    let to: Vec;
    if (farm.orders.some((o) => farm.canFill(o.wants)) || (farm.fairOpen && farm.canFill(FAIR)))
      [to, this.doing] = [BOARD, "delivering an order"];
    else if (full && sellable) [to, this.doing] = [STALL, "selling a full basket"];
    else if (farm.can === 0) [to, this.doing] = [WELL, "filling the can"];
    else if (ripe) [to, this.doing] = [ripe, "picking"];
    else if (thirsty) [to, this.doing] = [thirsty, "watering"];
    else if (empty) [to, this.doing] = [empty, "planting"];
    else if (sellable) [to, this.doing] = [STALL, "selling"];
    else [to, this.doing] = [WELL, "waiting by the well"];

    const d = near(to, p);
    return d > 0.25 ? { x: (to.x - p.x) / d, z: (to.z - p.z) / d } : { x: 0, z: 0 };
  }
}
