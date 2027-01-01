import type { Tale } from "./types";

/**
 * What the shelf needs to know. The stories themselves are fetched when one is
 * opened, so the list page does not carry all the prose.
 */
export type TaleMeta = Pick<
  Tale,
  "slug" | "title" | "hook" | "setting" | "minutes" | "endings" | "art"
>;

export const TALE_INDEX: readonly TaleMeta[] = [
  {
    slug: "kolam",
    title: "Nineteen Dots",
    hook: "It is Margazhi, it is half past four, and your grandmother's wrist is in a bandage. The street's best kolam is now your job.",
    setting: "A street near the temple, a morning in January",
    minutes: "5 min",
    endings: 4,
    art: "kolam",
  },
  {
    slug: "first-client",
    title: "The First Client",
    hook: "A baker on Mission Street needs a website by Friday. It is Tuesday. You have said yes before asking a single question.",
    setting: "Pondicherry, a Tuesday",
    minutes: "5 min",
    endings: 5,
    art: "desk",
  },
  {
    slug: "last-bus",
    title: "The Last Bus in the Rain",
    hook: "The 10:40 is nearly empty. Somebody has left a tiffin box on seat nine. It is still warm.",
    setting: "Between Pondicherry and Villianur, October",
    minutes: "5 min",
    endings: 4,
    art: "bus",
  },
  {
    slug: "mango-heist",
    title: "The Great Mango Heist",
    hook: "You are eleven. The tree is on the other side of the wall. Colonel Uncle has counted every mango, and he has a whistle.",
    setting: "A street of tiled roofs, the last week of May",
    minutes: "4 min",
    endings: 5,
    art: "mango",
  },
];

const LOADERS: Record<string, () => Promise<Tale>> = {
  kolam: () => import("./kolam").then((m) => m.kolam),
  "first-client": () => import("./first-client").then((m) => m.firstClient),
  "last-bus": () => import("./last-bus").then((m) => m.lastBus),
  "mango-heist": () => import("./mango-heist").then((m) => m.mangoHeist),
};

export const taleMeta = (slug: string) => TALE_INDEX.find((t) => t.slug === slug);
export const loadTale = (slug: string) => LOADERS[slug]?.() ?? Promise.resolve(null);

/* ---- Endings found, kept in this browser --------------------------------- */

const KEY = "tales.endings.v1";

export function readEndings(): Record<string, string[]> {
  try {
    return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Record<string, string[]>;
  } catch {
    return {};
  }
}

export function recordEnding(slug: string, ending: string): string[] {
  const all = readEndings();
  const found = [...new Set([...(all[slug] ?? []), ending])];
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...all, [slug]: found }));
  } catch {
    /* storage blocked: the story still reads, it just is not remembered */
  }
  return found;
}
