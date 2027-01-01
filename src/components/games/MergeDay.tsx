import { useCallback, useEffect, useRef, useState } from "react";
import { GitMerge, Hash, Undo2 } from "lucide-react";
import { useArcadeAudio } from "@/lib/arcade/use-arcade-audio";
import { readBest, recordBest } from "@/lib/arcade/best";
import { Hud, HudStat, ResultCard, StartButton } from "./bits";

/* ==========================================================================
 * MERGE DAY
 *
 * 2048 with the life of a change on the tiles: two typos make a commit, two
 * commits make a branch, and somewhere past "release" there is a unicorn.
 *
 * Tiles keep an id for their whole life, which is what lets CSS slide them: a
 * move only changes where an existing element sits. A merged pair stays on the
 * board for one beat so both halves are seen arriving.
 * ======================================================================== */

const N = 4;
const NAMES = [
  "typo",
  "commit",
  "branch",
  "PR",
  "review",
  "merge",
  "build",
  "staging",
  "deploy",
  "release",
  "v1.0",
  "unicorn",
  "legend",
];
/** Background and ink per step; the later ones are meant to feel earned. */
const TONES: readonly [string, string][] = [
  ["#3a3f4b", "#f3f4f6"],
  ["#4a5468", "#ffffff"],
  ["#2f6f8f", "#ffffff"],
  ["#1f7a6d", "#ffffff"],
  ["#2e7d3a", "#ffffff"],
  ["#8a6a00", "#ffffff"],
  ["#a84f00", "#ffffff"],
  ["#b93a1c", "#ffffff"],
  ["#b01e4b", "#ffffff"],
  ["#8a2bb0", "#ffffff"],
  ["#ffc93c", "#2a1e00"],
  ["#ff8fc7", "#3a0720"],
  ["#ffffff", "#111111"],
];

type Tile = {
  id: number;
  r: number;
  c: number;
  v: number;
  gone?: boolean;
  born?: boolean;
  merged?: boolean;
};
type Dir = "up" | "down" | "left" | "right";
type Board = { tiles: Tile[]; score: number };

let nextId = 1;

function spawn(tiles: Tile[]): Tile[] {
  const live = tiles.filter((t) => !t.gone);
  const free: [number, number][] = [];
  for (let r = 0; r < N; r++)
    for (let c = 0; c < N; c++) if (!live.some((t) => t.r === r && t.c === c)) free.push([r, c]);
  const spot = free[Math.floor(Math.random() * free.length)];
  if (!spot) return tiles;
  return [
    ...tiles,
    { id: nextId++, r: spot[0], c: spot[1], v: Math.random() < 0.9 ? 0 : 1, born: true },
  ];
}

/** Slides everything one way. Returns null when nothing would move. */
function slide(board: Board, dir: Dir): (Board & { best: number }) | null {
  const live = board.tiles
    .filter((t) => !t.gone)
    .map((t) => ({ ...t, born: false, merged: false }));
  const row = dir === "left" || dir === "right";
  const back = dir === "right" || dir === "down";
  const out: Tile[] = [];
  let moved = false;
  let score = board.score;
  let best = -1;

  for (let line = 0; line < N; line++) {
    const items = live
      .filter((t) => (row ? t.r : t.c) === line)
      .sort((a, b) => (row ? a.c - b.c : a.r - b.r) * (back ? -1 : 1));
    let slot = 0;
    for (let i = 0; i < items.length; i++) {
      const a = items[i]!;
      const b = items[i + 1];
      const pos = back ? N - 1 - slot : slot;
      const place = (t: Tile) => {
        if ((row ? t.c : t.r) !== pos) moved = true;
        if (row) t.c = pos;
        else t.r = pos;
      };
      place(a);
      if (b && b.v === a.v) {
        place(b);
        moved = true;
        out.push({ ...a, gone: true }, { ...b, v: b.v + 1, merged: true });
        score += 2 ** (b.v + 2);
        best = Math.max(best, b.v + 1);
        i++;
      } else out.push(a);
      slot++;
    }
  }
  return moved ? { tiles: out, score, best } : null;
}

const stuck = (b: Board) =>
  (["up", "down", "left", "right"] as const).every((d) => slide(b, d) === null);

const KEYS: Record<string, Dir> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  s: "down",
  a: "left",
  d: "right",
};

export function MergeDay({ onGameOver }: { onGameOver: (score: number) => void }) {
  const audio = useArcadeAudio();
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [board, setBoard] = useState<Board>({ tiles: [], score: 0 });
  const [undo, setUndo] = useState<Board | null>(null);
  const [undone, setUndone] = useState(false);
  const [best, setBest] = useState<number | undefined>(undefined);
  const [isBest, setIsBest] = useState(false);
  const boardRef = useRef(board);
  boardRef.current = board;
  const swipe = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => setBest(readBest("merge-day")), []);

  const start = () => {
    audio.play("start");
    setBoard({ tiles: spawn(spawn([])), score: 0 });
    setUndo(null);
    setUndone(false);
    setIsBest(false);
    setStatus("playing");
  };

  const move = useCallback(
    (dir: Dir) => {
      if (status !== "playing") return;
      const before = boardRef.current;
      const next = slide(before, dir);
      if (!next) return;
      const after = { tiles: spawn(next.tiles), score: next.score };
      if (next.best >= 0) audio.play("combo", next.best);
      else audio.play("blip");
      setUndo(before);
      boardRef.current = after;
      setBoard(after);
      if (!stuck(after)) return;
      const previous = readBest("merge-day");
      const beat = recordBest("merge-day", after.score);
      setBest(previous);
      setIsBest(beat);
      setStatus("over");
      audio.play(beat ? "highscore" : "gameover");
      onGameOver(after.score);
    },
    [status, audio, onGameOver],
  );

  useEffect(() => {
    if (status !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && /INPUT|TEXTAREA/.test(t.tagName)) return;
      const dir = KEYS[e.key];
      if (!dir) return;
      e.preventDefault();
      move(dir);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, move]);

  const top = board.tiles.reduce((m, t) => Math.max(m, t.v), 0);

  return (
    <div className="mx-auto w-full max-w-sm">
      <Hud>
        <HudStat icon={Hash} label="points" value={board.score} tone="accent" />
        <HudStat icon={GitMerge} label="top" value={NAMES[top]} />
        <button
          type="button"
          disabled={status !== "playing" || !undo || undone}
          onClick={() => {
            if (!undo) return;
            audio.play("whoosh");
            boardRef.current = undo;
            setBoard(undo);
            setUndone(true);
          }}
          className="inline-flex min-h-8 items-center gap-1.5 rounded-sm border border-border px-2.5 text-foreground transition-colors hover:border-foreground disabled:opacity-40"
        >
          <Undo2 className="h-3.5 w-3.5" />
          {undone ? "undo used" : "one undo"}
        </button>
      </Hud>

      <div
        className="relative mt-4 aspect-square touch-none rounded-lg border-2 border-border bg-surface-raised p-1"
        onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          const dy = e.clientY - s.y;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
          move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
        }}
        role="application"
        aria-label="Merge Day board. Use the arrow keys, or swipe."
      >
        <div className="relative h-full w-full">
          {Array.from({ length: N * N }, (_, i) => (
            <span
              key={i}
              className="absolute h-1/4 w-1/4 p-1"
              style={{ left: `${(i % N) * 25}%`, top: `${Math.floor(i / N) * 25}%` }}
            >
              <span className="block h-full w-full rounded-md bg-background/60" />
            </span>
          ))}
          {board.tiles.map((t) => {
            const [bg, ink] = TONES[Math.min(t.v, TONES.length - 1)]!;
            return (
              <span
                key={t.id}
                className="absolute left-0 top-0 h-1/4 w-1/4 p-1 transition-transform duration-[130ms] ease-out motion-reduce:transition-none"
                style={{
                  transform: `translate(${t.c * 100}%, ${t.r * 100}%)`,
                  zIndex: t.gone ? 1 : 2,
                }}
              >
                <span
                  className={`grid h-full w-full place-items-center rounded-md text-center font-mono font-bold leading-none ${
                    t.born || t.merged ? "animate-scale-in" : ""
                  } ${t.gone ? "opacity-0 transition-opacity delay-100" : ""}`}
                  style={{ background: bg, color: ink }}
                >
                  <span>
                    <span className="block text-[clamp(11px,3.1vw,14px)]">
                      {NAMES[Math.min(t.v, NAMES.length - 1)]}
                    </span>
                    <span className="mt-1 block text-[10px] opacity-80">{2 ** (t.v + 1)}</span>
                  </span>
                </span>
              </span>
            );
          })}
        </div>
        {status === "idle" ? (
          <div className="absolute inset-0 grid place-items-center rounded-md bg-background/85">
            <div className="text-center">
              <StartButton onClick={start}>Start</StartButton>
              <p className="mt-3 px-6 font-mono text-[11px] text-muted-foreground">
                arrow keys or swipe. two of the same merge into the next thing
              </p>
            </div>
          </div>
        ) : null}
      </div>

      {status === "over" ? (
        <ResultCard
          score={board.score}
          unit="pts"
          best={best}
          isBest={isBest}
          detail={`you got as far as “${NAMES[Math.min(top, NAMES.length - 1)]}” before the board jammed`}
          onRetry={start}
        />
      ) : null}
    </div>
  );
}
