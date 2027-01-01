import { useCallback, useEffect, useRef, useState } from "react";
import { FastForward, Pause, Play, RotateCcw } from "lucide-react";
import { BOARD, CROP, FARM, STALL, WELL, plotAt } from "@/components/sim/acres/balance";
import { Bot } from "@/components/sim/acres/bot";
import { Farm } from "@/components/sim/acres/sim";

const button =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-foreground transition-colors hover:border-foreground aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background";

export function Figure({ id }: { id: "seats" | "bot" | "modes" }) {
  return id === "seats" ? <SeatRace /> : id === "bot" ? <FarmBot /> : <ModeSwitch />;
}

/* --------------------------------------------------------------------------
 * Two travellers, one seat. Steps are worked out first and then played back,
 * so what you see is the real order of events for that gap, not a cartoon.
 * ------------------------------------------------------------------------ */

type Line = { at: number; who: "Asha" | "Ben"; text: string; bad?: boolean; good?: boolean };

/** Reading takes 120 ms and saving another 120 ms, for both travellers. */
function race(guarded: boolean, gap: number): { lines: Line[]; sold: number } {
  const people = [
    { who: "Asha" as const, start: 0 },
    { who: "Ben" as const, start: gap },
  ];
  const events = people
    .flatMap(({ who, start }) => [
      { who, at: start + 120, kind: "read" as const },
      { who, at: start + 240, kind: "save" as const },
    ])
    .sort((a, b) => a.at - b.at);
  let sold = 0;
  const saw: Record<string, number> = {};
  const lines: Line[] = [];
  for (const e of events) {
    if (e.kind === "read") {
      saw[e.who] = 1 - Math.min(1, sold);
      lines.push({ at: e.at, who: e.who, text: `reads the count: ${saw[e.who]} left` });
    } else if (saw[e.who] === 0)
      lines.push({ at: e.at, who: e.who, text: "is told the trip is full" });
    else if (guarded && sold >= 1)
      lines.push({ at: e.at, who: e.who, text: "tries to save. The database refuses", good: true });
    else {
      sold++;
      lines.push({ at: e.at, who: e.who, text: "saves a hold", bad: sold > 1 });
    }
  }
  return { lines, sold };
}

function SeatRace() {
  const [guarded, setGuarded] = useState(false);
  const [gap, setGap] = useState(40);
  const [shown, setShown] = useState(0);
  const [run, setRun] = useState(0);
  const { lines, sold } = race(guarded, gap);

  useEffect(() => {
    if (!run) return;
    setShown(0);
    const timers = lines.map((l, i) => window.setTimeout(() => setShown(i + 1), l.at * 4));
    return () => timers.forEach((t) => window.clearTimeout(t));
    // Plays once per press; changing a control clears it instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [run]);

  const reset = () => {
    setRun(0);
    setShown(0);
  };
  const done = shown === lines.length;

  return (
    <div className="rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Where the check happens">
        {[
          [false, "Check in the code"],
          [true, "Check in the database"],
        ].map(([v, label]) => (
          <button
            key={String(v)}
            type="button"
            aria-pressed={guarded === v}
            className={button}
            onClick={() => {
              setGuarded(v as boolean);
              reset();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <label className="mt-5 block text-sm text-foreground">
        Ben presses Hold <span className="font-semibold tabular-nums">{gap} ms</span> after Asha
        <input
          type="range"
          min={0}
          max={300}
          step={10}
          value={gap}
          onChange={(e) => {
            setGap(Number(e.target.value));
            reset();
          }}
          className="mt-2 block w-full accent-[var(--hog-red)]"
        />
      </label>
      <button
        type="button"
        onClick={() => {
          setShown(0);
          setRun((r) => r + 1);
        }}
        className="mt-4 inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background transition-transform active:scale-[0.98]"
      >
        <Play className="h-4 w-4 fill-current" /> {run ? "Run it again" : "Both press Hold"}
      </button>

      <ol className="mt-5 min-h-[9.5rem] space-y-2 text-[15px]" aria-live="polite">
        {lines.slice(0, shown).map((l) => (
          <li key={l.who + l.at + l.text} className="animate-fade-in flex gap-3">
            <span className="w-14 shrink-0 text-right tabular-nums text-muted-foreground">
              {l.at} ms
            </span>
            <span
              className={l.bad ? "text-destructive" : l.good ? "text-hog-green" : "text-foreground"}
            >
              <b className="font-semibold">{l.who}</b> {l.text}
            </span>
          </li>
        ))}
      </ol>
      <p
        className={`border-t border-border pt-4 text-[15px] font-semibold ${done ? "" : "invisible"} ${sold > 1 ? "text-destructive" : "text-foreground"}`}
      >
        {sold > 1 ? `One seat, sold ${sold} times.` : "One seat, sold once."}
      </p>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * The real simulation and the real test bot, drawn as a plan.
 * ------------------------------------------------------------------------ */

const CROP_COLOR = {
  wheat: "#e5c14a",
  carrot: "#f28c33",
  tomato: "#e8452f",
  sunflower: "#ffd83d",
  pumpkin: "#ff7a1a",
} as const;
const VW = 640;
const VH = 420;
const sx = (x: number) => ((x - FARM.minX + 0.5) / (FARM.maxX - FARM.minX + 1)) * VW;
const sy = (z: number) => ((z - FARM.minZ + 0.5) / (FARM.maxZ - FARM.minZ + 1)) * VH;

function FarmBot() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const game = useRef<{ farm: Farm; bot: Bot } | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(8);
  const [info, setInfo] = useState({ day: 1, level: 1, coins: 12, doing: "ready", won: false });

  const draw = useCallback(() => {
    const c = canvas.current;
    const ctx = c?.getContext("2d");
    const g = game.current;
    if (!c || !ctx || !g) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (c.width !== VW * dpr) [c.width, c.height] = [VW * dpr, VH * dpr];
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#34512f";
    ctx.fillRect(0, 0, VW, VH);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 15px Inter, sans-serif";
    for (const [p, label, color] of [
      [WELL, "Well", "#4db4e6"],
      [STALL, "Market", "#d9513c"],
      [BOARD, "Board", "#c98f5c"],
    ] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(sx(p.x) - 34, sy(p.z) - 17, 68, 34, 9);
      ctx.fill();
      ctx.fillStyle = "#10180e";
      ctx.fillText(label, sx(p.x), sy(p.z) + 1);
    }
    const { farm } = g;
    farm.plots.forEach((p, i) => {
      if (!p.open) return;
      const at = plotAt(i);
      const [x, y] = [sx(at.x), sy(at.z)];
      ctx.fillStyle = p.crop && !farm.thirsty(p) && p.t < 1 ? "#5a3a28" : "#8a5a3a";
      ctx.beginPath();
      ctx.roundRect(x - 25, y - 21, 50, 42, 7);
      ctx.fill();
      if (!p.crop) return;
      ctx.fillStyle = CROP_COLOR[CROP[p.crop].id];
      ctx.globalAlpha = p.t >= 1 ? 1 : 0.7;
      ctx.beginPath();
      ctx.arc(x, y, 3 + p.t * 12, 0, 7);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (farm.ripe(p) || farm.thirsty(p)) {
        ctx.strokeStyle = farm.ripe(p) ? "#fff" : "#6cc4f5";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
    ctx.fillStyle = "#3f7cf0";
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sx(farm.player.x), sy(farm.player.z), 11, 0, 7);
    ctx.fill();
    ctx.stroke();
  }, []);

  const fresh = useCallback(() => {
    game.current = { farm: new Farm(), bot: new Bot() };
    setInfo({ day: 1, level: 1, coins: 12, doing: "ready", won: false });
    draw();
  }, [draw]);

  useEffect(() => fresh(), [fresh]);

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let told = 0;
    const loop = (now: number) => {
      const g = game.current!;
      acc += Math.min(0.1, (now - last) / 1000) * speed;
      last = now;
      while (acc > 1 / 30 && !g.farm.won) {
        g.farm.step(1 / 30, g.bot.next(g.farm));
        g.farm.drain();
        acc -= 1 / 30;
      }
      draw();
      if (now - told > 150 || g.farm.won) {
        told = now;
        setInfo({
          day: g.farm.day,
          level: g.farm.level,
          coins: Math.floor(g.farm.coins),
          doing: g.bot.doing,
          won: g.farm.won,
        });
      }
      if (g.farm.won) setPlaying(false);
      else raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [playing, speed, draw]);

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <canvas
        ref={canvas}
        width={VW}
        height={VH}
        role="img"
        aria-label="A plan of the farm with the bot walking between plots, well, market and order board"
        className="block w-full"
        style={{ aspectRatio: `${VW} / ${VH}` }}
      />
      <div className="p-5">
        <p className="text-[15px] tabular-nums text-foreground">
          Day {info.day}, level {info.level}, {info.coins.toLocaleString("en-IN")} coins.{" "}
          <span className="text-muted-foreground">
            {info.won ? "It won the county fair." : `The bot is ${info.doing}.`}
          </span>
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            className={button}
            onClick={() => {
              if (info.won) fresh();
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {playing ? "Pause" : info.won ? "Play another" : "Let it play"}
          </button>
          <button
            type="button"
            className={button}
            onClick={() => setSpeed((s) => (s === 1 ? 8 : s === 8 ? 40 : 1))}
          >
            <FastForward className="h-4 w-4" />{" "}
            {speed === 1 ? "Real time" : `${speed} times faster`}
          </button>
          <button type="button" className={button} onClick={fresh}>
            <RotateCcw className="h-4 w-4" /> New farm
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------------
 * The same readings through three layouts and three riding modes.
 * ------------------------------------------------------------------------ */

const LAYOUTS = [
  ["dragon-gate", "Dragon Gate"],
  ["roar", "Roar"],
  ["horn-ok", "Horn OK"],
] as const;
const MODES = [
  ["eco", "Eco, by day", 32],
  ["normal", "Normal", 46],
  ["hyper", "Hyper", 78],
] as const;

function ModeSwitch() {
  const [layout, setLayout] = useState(0);
  const [mode, setMode] = useState(1);
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="relative aspect-[5/3] bg-black">
        {LAYOUTS.flatMap(([l], i) =>
          MODES.map(([m], j) => (
            <img
              key={l + m}
              src={`/media/writing/${l}-${m}.webp`}
              alt={
                i === layout && j === mode
                  ? `${LAYOUTS[i]![1]} layout in ${MODES[j]![1]} mode, showing ${MODES[j]![2]} km/h`
                  : ""
              }
              width={960}
              height={576}
              loading="lazy"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${i === layout && j === mode ? "" : "opacity-0"}`}
            />
          )),
        )}
      </div>
      <div className="grid gap-3 p-5">
        {(
          [
            ["Layout", LAYOUTS.map((l) => l[1]), layout, setLayout],
            ["Mode", MODES.map((m) => m[1]), mode, setMode],
          ] as const
        ).map(([label, names, on, set]) => (
          <div
            key={label}
            role="group"
            aria-label={label}
            className="flex flex-wrap items-start gap-2"
          >
            {names.map((n, i) => (
              <button
                key={n}
                type="button"
                aria-pressed={on === i}
                onClick={() => set(i)}
                className={button}
              >
                {n}
              </button>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
