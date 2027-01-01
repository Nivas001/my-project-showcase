/* ==========================================================================
 * SUNNY ACRES — BALANCE
 *
 * Every number in the farm lives here: what grows, how long it takes, what it
 * sells for, where things stand. The simulation reads it and the world draws
 * it, so tuning the game never means hunting through either.
 * ======================================================================== */

export type Vec = { x: number; z: number };

export type CropId = "wheat" | "carrot" | "tomato" | "sunflower" | "pumpkin";

export type CropDef = {
  id: CropId;
  label: string;
  icon: string;
  /** Farm level that unlocks it. */
  level: number;
  seed: number;
  /** Price per item at the stall. */
  price: number;
  /** Seconds from seed to ripe, not counting time spent thirsty. */
  grow: number;
  /** How many times it asks for water on the way. */
  waters: number;
  yield: number;
};

/** Wheat seed is free, so there is no way to go broke and get stuck. */
export const CROPS: readonly CropDef[] = [
  {
    id: "wheat",
    label: "Wheat",
    icon: "🌾",
    level: 1,
    seed: 0,
    price: 3,
    grow: 12,
    waters: 1,
    yield: 2,
  },
  {
    id: "carrot",
    label: "Carrot",
    icon: "🥕",
    level: 2,
    seed: 4,
    price: 8,
    grow: 18,
    waters: 1,
    yield: 2,
  },
  {
    id: "tomato",
    label: "Tomato",
    icon: "🍅",
    level: 3,
    seed: 9,
    price: 11,
    grow: 26,
    waters: 2,
    yield: 3,
  },
  {
    id: "sunflower",
    label: "Sunflower",
    icon: "🌻",
    level: 4,
    seed: 16,
    price: 30,
    grow: 34,
    waters: 2,
    yield: 2,
  },
  {
    id: "pumpkin",
    label: "Pumpkin",
    icon: "🎃",
    level: 6,
    seed: 28,
    price: 85,
    grow: 48,
    waters: 3,
    yield: 1,
  },
];

export const CROP: Record<CropId, CropDef> = Object.fromEntries(
  CROPS.map((c) => [c.id, c]),
) as Record<CropId, CropDef>;

export type ItemId = CropId | "egg";
export const EGG_PRICE = 9;
export const ITEM_ICON: Record<ItemId, string> = {
  wheat: "🌾",
  carrot: "🥕",
  tomato: "🍅",
  sunflower: "🌻",
  pumpkin: "🎃",
  egg: "🥚",
};
export const priceOf = (item: ItemId) => (item === "egg" ? EGG_PRICE : CROP[item].price);

/** Experience needed to reach level n+1. */
export const LEVELS = [0, 14, 50, 120, 240, 420, 700] as const;
export const MAX_LEVEL = LEVELS.length;

/* ---- The land ----------------------------------------------------------- */

export const COLS = 5;
export const ROWS = 4;
export const TILE = 1.55;
export const FIELD_Z = 0.9;

export const plotAt = (i: number): Vec => ({
  x: ((i % COLS) - (COLS - 1) / 2) * TILE,
  z: FIELD_Z + (Math.floor(i / COLS) - (ROWS - 1) / 2) * TILE,
});

/** The order land opens up in: out from the middle of the front rows. */
export const PLOT_ORDER = [11, 12, 13, 6, 7, 8, 16, 17, 18, 10, 14, 5, 9, 15, 19, 1, 2, 3, 0, 4];
export const LAND_STEPS = [6, 9, 13, 17, 20] as const;

export const FARM = { minX: -7.6, maxX: 7.6, minZ: -4.4, maxZ: 5.4 };

export const WELL: Vec = { x: -5.9, z: 0.6 };
export const STALL: Vec = { x: 6.0, z: 0.2 };
export const BOARD: Vec = { x: 6.0, z: 3.5 };
export const COOP: Vec = { x: -5.6, z: -3.4 };
export const HIVE: Vec = { x: 2.6, z: -3.9 };
export const SCARECROW: Vec = { x: -4.5, z: 4.5 };

/** Things the farmer walks around: centre and radius. */
export const SOLIDS: readonly { x: number; z: number; r: number }[] = [
  { ...WELL, r: 0.75 },
  { x: STALL.x + 0.5, z: STALL.z, r: 0.95 },
  { x: BOARD.x + 0.4, z: BOARD.z, r: 0.45 },
  { x: -1.6, z: -5.0, r: 1.7 },
  { x: 0.2, z: -5.0, r: 1.4 },
  { ...COOP, r: 0.95 },
];

export const REACH = { plot: 0.8, station: 1.75, egg: 0.75, crow: 1.5 } as const;
export const SPEED = 3.5;

/* ---- The shop ----------------------------------------------------------- */

export type UpgradeId =
  "land" | "basket" | "can" | "boots" | "sprinkler" | "scarecrow" | "coop" | "hive";

export type UpgradeDef = {
  id: UpgradeId;
  label: string;
  icon: string;
  blurb: string;
  costs: readonly number[];
  level: number;
};

export const UPGRADES: readonly UpgradeDef[] = [
  {
    id: "land",
    label: "More land",
    icon: "🟫",
    blurb: "Opens more soil to plant.",
    costs: [40, 120, 280, 520],
    level: 1,
  },
  {
    id: "can",
    label: "Bigger can",
    icon: "💧",
    blurb: "Carry five more waterings.",
    costs: [30, 90, 200],
    level: 1,
  },
  {
    id: "basket",
    label: "Bigger basket",
    icon: "🧺",
    blurb: "Carry six more items.",
    costs: [45, 130, 260],
    level: 2,
  },
  {
    id: "boots",
    label: "Quick boots",
    icon: "🥾",
    blurb: "Walk a little faster.",
    costs: [70, 190],
    level: 2,
  },
  {
    id: "scarecrow",
    label: "Scarecrow",
    icon: "🪶",
    blurb: "Crows mostly stay away.",
    costs: [90],
    level: 3,
  },
  {
    id: "coop",
    label: "Chicken coop",
    icon: "🐔",
    blurb: "Three hens that lay eggs to sell.",
    costs: [160, 300],
    level: 3,
  },
  {
    id: "sprinkler",
    label: "Sprinkler",
    icon: "🚿",
    blurb: "Waters thirsty plants for you.",
    costs: [240, 420],
    level: 4,
  },
  {
    id: "hive",
    label: "Beehive",
    icon: "🐝",
    blurb: "Everything grows a quarter faster.",
    costs: [380],
    level: 5,
  },
];

/* ---- Time and weather --------------------------------------------------- */

export const DAY_SECONDS = 120;
/** Fraction of the day at which dusk begins. */
export const DUSK = 0.72;
export const RAIN_CHANCE = 0.3;

/** What the county fair asks for. Delivering it wins the golden pumpkin. */
export const FAIR: Partial<Record<ItemId, number>> = { pumpkin: 4, sunflower: 4, tomato: 6 };
export const FAIR_LEVEL = 7;
export const FAIR_PRIZE = 1000;
