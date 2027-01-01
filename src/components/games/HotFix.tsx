import { useCallback, useEffect, useRef, useState } from "react";
import { Gauge, Hash, Heart } from "lucide-react";
import { useArcadeAudio } from "@/lib/arcade/use-arcade-audio";
import { readBest, recordBest } from "@/lib/arcade/best";
import { Hud, HudStat, ResultCard, StartButton } from "./bits";

/* ==========================================================================
 * HOTFIX
 *
 * Breakout over a wall of error logs. The steering is the whole game: where
 * the ball meets the paddle sets the angle it leaves at, so every return is an
 * aim rather than a bounce. Clearing a wall deploys, and the next one is
 * faster and laid out differently.
 *
 * Game state lives in a ref and is drawn to a canvas; React hears about the
 * score, the lives and the level.
 * ======================================================================== */

const W = 480;
const H = 400;
const COLS = 8;
const BRICK = { w: 54, h: 20, gap: 4, top: 44 };
const LEFT = (W - COLS * (BRICK.w + BRICK.gap) + BRICK.gap) / 2;
const PADDLE_Y = H - 26;
const LABELS = [
  "404",
  "500",
  "NaN",
  "null",
  "CORS",
  "503",
  "EOF",
  "undef",
  "418",
  "panic",
  "stale",
  "race",
];
const COLORS = ["#e5533c", "#f0883a", "#f2c14e", "#3fa97c", "#3f7cf0", "#8b6cf0"];

type Brick = { x: number; y: number; hp: number; max: number; color: string; label: string };
type Ball = { x: number; y: number; vx: number; vy: number };
type Drop = { x: number; y: number; kind: "wide" | "split" | "life" };
type Bit = { x: number; y: number; vx: number; vy: number; life: number; color: string };
type Game = {
  bricks: Brick[];
  balls: Ball[];
  drops: Drop[];
  bits: Bit[];
  paddle: number;
  wide: number;
  lives: number;
  level: number;
  score: number;
  chain: number;
  held: boolean;
  shake: number;
  keys: number;
};

const DROP_LOOK = {
  wide: ["#3f7cf0", "WIDE"],
  split: ["#f2c14e", "×3"],
  life: ["#3fa97c", "+1"],
} as const;

/** Walls repeat every four levels, but never at the same speed. */
function wall(level: number): Brick[] {
  const rows = Math.min(7, 4 + Math.floor(level / 2));
  const out: Brick[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < COLS; c++) {
      const kind = level % 4;
      if (kind === 2 && (r + c) % 2) continue;
      if (kind === 3 && Math.abs(c - 3.5) > rows - r + 0.5) continue;
      if (kind === 0 && (c === 2 || c === 5) && r > 0) continue;
      const hard = level > 1 && r === 0 ? 2 : 1;
      out.push({
        x: LEFT + c * (BRICK.w + BRICK.gap),
        y: BRICK.top + r * (BRICK.h + BRICK.gap),
        hp: hard,
        max: hard,
        color: COLORS[r % COLORS.length]!,
        label: LABELS[(r * 5 + c * 3 + level) % LABELS.length]!,
      });
    }
  return out;
}

const speedOf = (g: Game) => 235 + Math.min(10, g.level) * 22;
const widthOf = (g: Game) => (g.wide > 0 ? 122 : 82);

export function HotFix({ onGameOver }: { onGameOver: (score: number) => void }) {
  const audio = useArcadeAudio();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const overRef = useRef(onGameOver);
  overRef.current = onGameOver;
  const [status, setStatus] = useState<"idle" | "playing" | "over">("idle");
  const [hud, setHud] = useState({ score: 0, lives: 3, level: 1 });
  const [best, setBest] = useState<number | undefined>(undefined);
  const [isBest, setIsBest] = useState(false);

  useEffect(() => setBest(readBest("hotfix")), []);

  const launch = useCallback(() => {
    const g = gameRef.current;
    if (!g?.held) return;
    const s = speedOf(g);
    const a = (Math.random() - 0.5) * 0.7;
    g.balls = [{ x: g.paddle, y: PADDLE_Y - 9, vx: Math.sin(a) * s, vy: -Math.cos(a) * s }];
    g.held = false;
    audio.play("whoosh");
  }, [audio]);

  const start = () => {
    audio.play("start");
    gameRef.current = {
      bricks: wall(1),
      balls: [],
      drops: [],
      bits: [],
      paddle: W / 2,
      wide: 0,
      lives: 3,
      level: 1,
      score: 0,
      chain: 0,
      held: true,
      shake: 0,
      keys: 0,
    };
    setHud({ score: 0, lives: 3, level: 1 });
    setIsBest(false);
    setStatus("playing");
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || status !== "playing") return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let done = false;

    const sync = (g: Game) => setHud({ score: g.score, lives: g.lives, level: g.level });

    const hitBrick = (g: Game, b: Brick) => {
      b.hp--;
      g.chain++;
      g.score += 10 + Math.min(10, g.chain - 1) * 2;
      audio.play("hit", Math.min(12, g.chain));
      for (let i = 0; i < 8; i++)
        g.bits.push({
          x: b.x + BRICK.w / 2,
          y: b.y + BRICK.h / 2,
          vx: (Math.random() - 0.5) * 240,
          vy: (Math.random() - 0.7) * 200,
          life: 0.5,
          color: b.color,
        });
      if (b.hp <= 0) {
        g.bricks = g.bricks.filter((x) => x !== b);
        const roll = Math.random();
        if (roll < 0.14 && g.drops.length < 2)
          g.drops.push({
            x: b.x + BRICK.w / 2,
            y: b.y,
            kind: roll < 0.06 ? "wide" : roll < 0.125 ? "split" : "life",
          });
      }
      sync(g);
    };

    const step = (g: Game, dt: number) => {
      g.paddle = Math.max(
        widthOf(g) / 2,
        Math.min(W - widthOf(g) / 2, g.paddle + g.keys * 430 * dt),
      );
      g.wide = Math.max(0, g.wide - dt);
      g.shake = Math.max(0, g.shake - dt * 3);
      for (const b of g.bits) {
        b.life -= dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        b.vy += 520 * dt;
      }
      g.bits = g.bits.filter((b) => b.life > 0);

      for (const d of g.drops) {
        d.y += 125 * dt;
        if (
          d.y > PADDLE_Y - 8 &&
          d.y < PADDLE_Y + 12 &&
          Math.abs(d.x - g.paddle) < widthOf(g) / 2 + 14
        ) {
          d.y = H + 99;
          audio.play("power");
          if (d.kind === "wide") g.wide = 12;
          else if (d.kind === "life") g.lives = Math.min(5, g.lives + 1);
          else {
            const from = g.balls[0];
            if (from)
              for (const a of [-0.45, 0.45])
                g.balls.push({
                  ...from,
                  vx: from.vx * Math.cos(a) - from.vy * Math.sin(a),
                  vy: from.vx * Math.sin(a) + from.vy * Math.cos(a),
                });
          }
          sync(g);
        }
      }
      g.drops = g.drops.filter((d) => d.y < H + 20);

      const R = 6;
      for (const ball of g.balls) {
        ball.x += ball.vx * dt;
        ball.y += ball.vy * dt;
        if (ball.x < R) [ball.x, ball.vx] = [R, Math.abs(ball.vx)];
        if (ball.x > W - R) [ball.x, ball.vx] = [W - R, -Math.abs(ball.vx)];
        if (ball.y < R) [ball.y, ball.vy] = [R, Math.abs(ball.vy)];

        const half = widthOf(g) / 2;
        if (
          ball.vy > 0 &&
          ball.y > PADDLE_Y - R &&
          ball.y < PADDLE_Y + 12 &&
          Math.abs(ball.x - g.paddle) < half + R
        ) {
          const a = Math.max(-1, Math.min(1, (ball.x - g.paddle) / half)) * 1.05;
          const s = speedOf(g);
          ball.vx = Math.sin(a) * s;
          ball.vy = -Math.cos(a) * s;
          ball.y = PADDLE_Y - R;
          g.chain = 0;
          audio.play("blip");
        }
        for (const b of g.bricks) {
          const nx = Math.max(b.x, Math.min(ball.x, b.x + BRICK.w));
          const ny = Math.max(b.y, Math.min(ball.y, b.y + BRICK.h));
          const dx = ball.x - nx;
          const dy = ball.y - ny;
          if (dx * dx + dy * dy > R * R) continue;
          if (Math.abs(dx) > Math.abs(dy)) ball.vx = Math.abs(ball.vx) * Math.sign(dx || -ball.vx);
          else ball.vy = Math.abs(ball.vy) * Math.sign(dy || -ball.vy);
          hitBrick(g, b);
          break;
        }
      }
      g.balls = g.balls.filter((b) => b.y < H + 12);

      if (!g.bricks.length) {
        g.level++;
        g.score += 100;
        Object.assign(g, { bricks: wall(g.level), balls: [], drops: [], held: true, chain: 0 });
        audio.play("levelup");
        sync(g);
      } else if (!g.held && !g.balls.length) {
        g.lives--;
        g.held = true;
        g.chain = 0;
        g.wide = 0;
        g.drops = [];
        g.shake = calm ? 0 : 1;
        audio.play("hurt");
        sync(g);
        if (g.lives <= 0) {
          done = true;
          const previous = readBest("hotfix");
          const beat = recordBest("hotfix", g.score);
          setBest(previous);
          setIsBest(beat);
          setStatus("over");
          audio.play(beat ? "highscore" : "gameover");
          overRef.current(g.score);
        }
      }
    };

    const draw = (g: Game) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0d0f14";
      ctx.fillRect(0, 0, W, H);
      if (g.shake > 0)
        ctx.translate((Math.random() - 0.5) * g.shake * 9, (Math.random() - 0.5) * g.shake * 9);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 11px ui-monospace, monospace";
      for (const b of g.bricks) {
        ctx.globalAlpha = b.hp < b.max ? 0.6 : 1;
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.roundRect(b.x, b.y, BRICK.w, BRICK.h, 4);
        ctx.fill();
        if (b.max > 1 && b.hp === b.max) {
          ctx.strokeStyle = "#fff";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#0d0f14";
        ctx.fillText(b.label, b.x + BRICK.w / 2, b.y + BRICK.h / 2 + 0.5);
      }
      for (const b of g.bits) {
        ctx.globalAlpha = Math.max(0, b.life * 2);
        ctx.fillStyle = b.color;
        ctx.fillRect(b.x - 2, b.y - 2, 4, 4);
      }
      ctx.globalAlpha = 1;
      for (const d of g.drops) {
        const [color, text] = DROP_LOOK[d.kind];
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(d.x - 20, d.y - 9, 40, 18, 9);
        ctx.fill();
        ctx.fillStyle = "#0d0f14";
        ctx.fillText(text, d.x, d.y + 0.5);
      }
      const w = widthOf(g);
      ctx.fillStyle =
        g.wide > 0 && g.wide < 2.5 && Math.floor(g.wide * 6) % 2 ? "#8fb2ff" : "#f5f5f2";
      ctx.beginPath();
      ctx.roundRect(g.paddle - w / 2, PADDLE_Y, w, 11, 5.5);
      ctx.fill();
      ctx.fillStyle = "#f33a11";
      for (const b of g.held ? [{ x: g.paddle, y: PADDLE_Y - 7 }] : g.balls) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 6, 0, 7);
        ctx.fill();
      }
      if (g.held) {
        ctx.fillStyle = "#f5f5f2";
        ctx.font = "600 14px ui-monospace, monospace";
        ctx.fillText(`wall ${g.level}: tap, click or press space to launch`, W / 2, H * 0.68);
      }
    };

    const loop = (now: number) => {
      const g = gameRef.current;
      if (!g || done) return;
      // Small fixed slices, so a fast ball cannot skip through a brick.
      let dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      while (dt > 0 && !done) {
        step(g, Math.min(1 / 240, dt));
        dt -= 1 / 240;
      }
      draw(g);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const key = (e: KeyboardEvent, down: boolean) => {
      const g = gameRef.current;
      const t = e.target as HTMLElement | null;
      if (!g || (t && /INPUT|TEXTAREA/.test(t.tagName))) return;
      const dir =
        e.key === "ArrowLeft" || e.key === "a"
          ? -1
          : e.key === "ArrowRight" || e.key === "d"
            ? 1
            : 0;
      if (dir) {
        e.preventDefault();
        if (down) g.keys = dir;
        else if (g.keys === dir) g.keys = 0;
      } else if (e.key === " " && down) {
        e.preventDefault();
        launch();
      }
    };
    const kd = (e: KeyboardEvent) => key(e, true);
    const ku = (e: KeyboardEvent) => key(e, false);
    window.addEventListener("keydown", kd);
    window.addEventListener("keyup", ku);
    return () => {
      done = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", kd);
      window.removeEventListener("keyup", ku);
    };
  }, [status, audio, launch]);

  const aim = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const g = gameRef.current;
    if (!g) return;
    const r = e.currentTarget.getBoundingClientRect();
    g.paddle = Math.max(
      widthOf(g) / 2,
      Math.min(W - widthOf(g) / 2, ((e.clientX - r.left) / r.width) * W),
    );
  };

  return (
    <div className="mx-auto w-full max-w-lg">
      <Hud>
        <HudStat icon={Hash} label="points" value={hud.score} tone="accent" />
        <HudStat icon={Gauge} label="wall" value={hud.level} />
        <HudStat
          icon={Heart}
          value={"●".repeat(Math.max(0, hud.lives)) || "0"}
          tone={hud.lives <= 1 ? "bad" : "go"}
        />
      </Hud>
      <div className="relative mt-4">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerMove={aim}
          onPointerDown={(e) => {
            aim(e);
            launch();
          }}
          className="block w-full touch-none rounded-md border-2 border-border bg-[#0d0f14]"
          style={{ aspectRatio: `${W} / ${H}` }}
          role="img"
          aria-label="Hotfix: a paddle, a ball, and a wall of error codes to break"
        />
        {status === "idle" ? (
          <div className="absolute inset-0 grid place-items-center rounded-md bg-background/85">
            <div className="text-center">
              <StartButton onClick={start}>Start</StartButton>
              <p className="mt-3 px-6 font-mono text-[11px] text-muted-foreground">
                mouse, thumb or arrow keys to move the paddle
              </p>
            </div>
          </div>
        ) : null}
      </div>
      {status === "over" ? (
        <ResultCard
          score={hud.score}
          unit="pts"
          best={best}
          isBest={isBest}
          detail={`production survived ${hud.level - 1} ${hud.level === 2 ? "wall" : "walls"} of errors`}
          onRetry={start}
        />
      ) : null}
    </div>
  );
}
