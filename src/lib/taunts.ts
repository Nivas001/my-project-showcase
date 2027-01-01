import type { GameId } from "@/lib/games";

/** Tiered roasts. Lower is better only for reaction-time. */
const ROASTS: Record<GameId, { bad: string[]; mid: string[]; good: string[] }> = {
  "merge-day": {
    bad: [
      "{s} points. Your branch is 400 commits behind and so are you.",
      "{s}. You merged nothing but disappointment.",
    ],
    mid: [
      "{s} points. Approved, with comments. Many comments.",
      "{s}. It merges. Nobody asks how.",
    ],
    good: [
      "{s} points. No conflicts. Who ARE you?",
      "{s}?! Ship the unicorn and stop showing off.",
    ],
  },
  hotfix: {
    bad: [
      "{s} points. Production would like a word. Production is on fire.",
      "{s}. The ball had one job. So did you.",
    ],
    mid: [
      "{s} points. Patched, not fixed. Classic.",
      "{s}. Status page says 'degraded'. Accurate.",
    ],
    good: [
      "{s} points. Zero downtime. Infuriating.",
      "{s}?! The errors are filing a complaint about you.",
    ],
  },
  "full-stack": {
    bad: [
      "{s} floors. You shipped a database and called it a product.",
      "{s} floors. The stack fell over before the API existed.",
      "{s}. That's not a stack, that's a stub.",
    ],
    mid: [
      "{s} floors. It runs. Nobody should look at the admin panel.",
      "{s} floors. A perfectly respectable MVP. Emphasis on minimum.",
    ],
    good: [
      "{s} floors. Shipped, monitored, and smug about it.",
      "{s}?! Full stack, fully insufferable.",
    ],
  },
  "bug-hunt": {
    bad: [
      "You squashed {s} bugs. My grandmother's cat does QA better than this.",
      "{s} bugs. Honestly, the bugs squashed you.",
      "{s}? That's not a score, that's a cry for help.",
    ],
    mid: [
      "{s} bugs. Perfectly average. The human equivalent of beige.",
      "{s}. Not bad. Not good. Just... employed.",
    ],
    good: [
      "{s} bugs. Fine. FINE. You're decent. Don't let it go to your head.",
      "{s}?! Okay speedrunner, touch some grass.",
    ],
  },
  "deploy-dash": {
    bad: [
      "{s} points. The build failed before it left the office.",
      "{s}. You were outrun by a failing unit test.",
      "{s} points. Somewhere a rollback button is laughing.",
    ],
    mid: [
      "{s} points. Shipped, eventually, with warnings.",
      "{s}. A perfectly forgettable deploy.",
    ],
    good: [
      "{s} points. Green across the board. Insufferable.",
      "{s}?! Go outside. The pipeline will still be there.",
    ],
  },
  "snake-byte": {
    bad: [
      "{s} bytes. You lost to a wall. A stationary wall.",
      "{s} bytes collected before self-destructing. Iconic.",
      "{s}. The snake wanted to die rather than be controlled by you.",
    ],
    mid: ["{s} bytes. Mid. Aggressively mid.", "{s}. You survived. Barely. Congrats?"],
    good: [
      "{s} bytes. Alright, snake charmer. Show-off.",
      "{s}?! Who hurt you, and how much free time do you have?",
    ],
  },
  "memory-stack": {
    bad: [
      "Level {s}. A goldfish reached level 4.",
      "Level {s}. Your RAM has been deallocated.",
      "{s} levels. Did you blink? Did you forget the game existed?",
    ],
    mid: [
      "Level {s}. Adequate memory. Like a browser tab you forgot about.",
      "Level {s}. Solid mediocrity.",
    ],
    good: [
      "Level {s}. Okay, brain. Flexing hard, huh?",
      "Level {s}. Suspicious. Are you a bot? Blink twice.",
    ],
  },
  "code-sprint": {
    bad: [
      "{s} WPM. My compiler types faster than you.",
      "{s} WPM. Are you typing with your elbows?",
      "{s} WPM. Somewhere, a keyboard is crying.",
    ],
    mid: [
      "{s} WPM. Standard-issue human fingers.",
      "{s} WPM. You'd survive a stand-up meeting. Barely.",
    ],
    good: [
      "{s} WPM. Fine, you can type. Can you spell though?",
      "{s} WPM. Okay, keyboard warrior. Literally.",
    ],
  },
  "reaction-time": {
    bad: [
      "{s} ms. Continental drift is faster.",
      "{s} ms. Were you buffering?",
      "{s} ms average. Light travelled to the Moon and back waiting for you.",
    ],
    mid: ["{s} ms. Very human. Disappointingly human.", "{s} ms. You reacted. Eventually."],
    good: [
      "{s} ms. Alright twitchy, calm down.",
      "{s} ms. Suspiciously fast. I'm reporting you to nobody.",
    ],
  },
};

const THRESHOLDS: Record<GameId, { good: number; mid: number; lowerIsBetter?: boolean }> = {
  "merge-day": { good: 9000, mid: 2500 },
  hotfix: { good: 1800, mid: 600 },
  "full-stack": { good: 26, mid: 12 },
  "bug-hunt": { good: 45, mid: 20 },
  "deploy-dash": { good: 900, mid: 350 },
  "snake-byte": { good: 20, mid: 8 },
  "memory-stack": { good: 9, mid: 5 },
  "code-sprint": { good: 55, mid: 30 },
  "reaction-time": { good: 250, mid: 400, lowerIsBetter: true },
};

export function roastScore(game: GameId, score: number) {
  const t = THRESHOLDS[game];
  const tier = t.lowerIsBetter
    ? score <= t.good
      ? "good"
      : score <= t.mid
        ? "mid"
        : "bad"
    : score >= t.good
      ? "good"
      : score >= t.mid
        ? "mid"
        : "bad";
  const pool = ROASTS[game][tier];
  const line = pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!;
  return { tier, line: line.replace("{s}", String(score)) };
}

/** Small jabs used while idling / hovering / mid-game. */
export const IDLE_TAUNTS = [
  "Still reading the instructions? Cute.",
  "Take your time. The leaderboard isn't going anywhere. Neither are you.",
  "I've seen toddlers press Start faster.",
  "Warning: this game has been known to expose skill issues.",
  "You can leave. Nobody's watching. Except me. Always me.",
  "Pro tip: winning requires clicking. Revolutionary, I know.",
];

export const SUBMIT_TAUNTS = [
  "Bold of you to put your name on that.",
  "Immortalising mediocrity. Respect.",
  "Saved. Now everyone can see it. Forever.",
  "Committed to the leaderboard. No takebacks, coward.",
];

export function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)] ?? arr[0]!;
}
