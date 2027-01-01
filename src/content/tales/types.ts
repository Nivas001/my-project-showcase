/**
 * Short branching stories that are not horror (those live in content/horror).
 *
 * A tale is a graph of scenes. Choices can move meters, and a meter can gate a
 * choice or pick the ending, so how you got somewhere matters as much as
 * where you are. `npm run test:tales` walks every path and fails on a dead
 * end, a missing scene or an ending nobody can reach.
 */

export type Mood = "dawn" | "day" | "dusk" | "night" | "rain";

export type Meter = { id: string; label: string; start: number; max: number };

export type Choice = {
  say: string;
  to: string;
  /** Meter changes, e.g. { trust: 1, sleep: -1 }. */
  add?: Record<string, number>;
  /** Only offered when the meter is at least this much. */
  need?: { meter: string; min: number };
  /** Shown in place of the choice when the need is not met. */
  locked?: string;
};

export type Scene = {
  mood: Mood;
  text: string[];
  choices?: Choice[];
  /** First rule that holds wins; the last one should have no condition. */
  route?: { to: string; when?: { meter: string; min: number } }[];
  ending?: { id: string; title: string; note: string };
};

export type Tale = {
  slug: string;
  title: string;
  hook: string;
  setting: string;
  minutes: string;
  endings: number;
  art: "desk" | "bus" | "mango" | "kolam";
  meters: Meter[];
  start: string;
  scenes: Record<string, Scene>;
};

export type State = Record<string, number>;

export const begin = (tale: Tale): State =>
  Object.fromEntries(tale.meters.map((m) => [m.id, m.start]));

export function apply(tale: Tale, state: State, add: Choice["add"]): State {
  const next = { ...state };
  for (const m of tale.meters)
    next[m.id] = Math.max(0, Math.min(m.max, (next[m.id] ?? 0) + (add?.[m.id] ?? 0)));
  return next;
}

export const allowed = (c: Choice, state: State) =>
  !c.need || (state[c.need.meter] ?? 0) >= c.need.min;

/** Follows routing scenes until there is something to read. */
export function settle(tale: Tale, id: string, state: State): string {
  let at = id;
  for (let i = 0; i < 10; i++) {
    const route = tale.scenes[at]?.route;
    if (!route) return at;
    const hit = route.find((r) => !r.when || (state[r.when.meter] ?? 0) >= r.when.min);
    if (!hit) return at;
    at = hit.to;
  }
  return at;
}
