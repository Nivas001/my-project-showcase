/**
 * Scroll-driven GitHub contribution terrain.
 *
 * Adapted from KokonutUI's Activity Terrain (MIT, @dorianbaffier,
 * https://github.com/kokonut-labs/kokonutui). The canvas projection, face
 * culling and painter's sort come from there; what is new here is that the
 * page scroll drives the pose instead of a toggle:
 *
 *   entering at the bottom of the screen   flat heat-map, square on
 *   reaching the middle of the screen      columns rise into terrain, tilted
 *   leaving through the top                it settles back down to flat
 *
 * Colours are read from the site's own tokens (--background, --border,
 * --accent, --foreground), so it follows every theme the site has.
 */

import {
  type KeyboardEvent,
  type PointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { cn } from "@/lib/utils";

export type TerrainDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };

const DAYS = 7;
const GAP = 0.2;
const MAX_HEIGHT = 4.6;
const DEG = Math.PI / 180;
const PITCH_TERRAIN = 54 * DEG;
const YAW_TERRAIN = 14 * DEG;
// How much extra the board turns across the scroll, either side of centre.
const YAW_SWEEP = 36 * DEG;
const POSE_STIFFNESS = 110;
const POSE_DAMPING = 2 * Math.sqrt(POSE_STIFFNESS);
const BUMP_STIFFNESS = 400;
const BUMP_DAMPING = 2 * Math.sqrt(BUMP_STIFFNESS) * 0.7;
const BUMP = 0.5;
// Columns rise in a wave from the most recent day; the far end lags by this
// share of the whole rise.
const WAVE = 0.8;
const PAD = { left: 30, right: 6, top: 24, bottom: 12 };
const REST_EPSILON = 0.0005;
const LABELS = ["", "Mon", "", "Wed", "", "Fri", ""];

type Rgb = [number, number, number];
type Palette = { levels: Rgb[]; hover: Rgb; text: string; font: string };
type Cell = TerrainDay & { index: number; col: number; row: number; height: number; when: Date };
type Pose = { yaw: number; pitch: number; scale: number; cx: number; cy: number };

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));
const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function easeOutBack(t: number) {
  const c = 1.4;
  const u = t - 1;
  return 1 + (c + 1) * u * u * u + c * u * u;
}

function buildCells(days: TerrainDay[]): Cell[] {
  if (!days.length) return [];
  const [y, m, d] = days[0]!.date.split("-").map(Number);
  const start = Date.UTC(y!, m! - 1, d!);
  // Rows run Sunday to Saturday, as on GitHub.
  const offset = new Date(start).getUTCDay();
  // Scale against a high percentile so one huge day doesn't flatten the rest.
  const sorted = days.map((x) => x.count).sort((a, b) => a - b);
  const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
  const max = Math.max(1, p95 * 1.25);
  return days.map((day, index) => {
    const slot = index + offset;
    const norm = clamp(day.count / max, 0, 1);
    return {
      ...day,
      index,
      col: Math.floor(slot / DAYS),
      row: slot % DAYS,
      height: day.count === 0 ? 0.05 : 0.18 + norm ** 0.85 * (MAX_HEIGHT - 0.18),
      when: new Date(start + index * 86_400_000),
    };
  });
}

/** Turn any CSS colour (oklch included) into rgb by painting one pixel. */
function makeResolver() {
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const ctx = c.getContext("2d", { willReadFrequently: true });
  return (color: string): Rgb => {
    if (!ctx) return [128, 128, 128];
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = "#808080";
    ctx.fillStyle = color.trim() || "#808080";
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
    return [r!, g!, b!];
  };
}

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

function readPalette(node: HTMLElement): Palette {
  const style = getComputedStyle(node);
  const resolve = makeResolver();
  const v = (name: string) => resolve(style.getPropertyValue(name));
  const bg = v("--background");
  const accent = v("--accent");
  return {
    // Same ramp as the legend: border/70, then accent at 30/55/80/100%.
    levels: [
      mix(bg, v("--border"), 0.7),
      mix(bg, accent, 0.3),
      mix(bg, accent, 0.55),
      mix(bg, accent, 0.8),
      accent,
    ],
    hover: v("--foreground"),
    text: style.getPropertyValue("--muted-foreground").trim() || "#888",
    font: style.fontFamily,
  };
}

function shade([r, g, b]: Rgb, amount: number) {
  const k = 1 - amount;
  return `rgb(${Math.round(r * k)},${Math.round(g * k)},${Math.round(b * k)})`;
}

function project(pose: Pose, x: number, y: number, z: number) {
  const cos = Math.cos(pose.yaw);
  const sin = Math.sin(pose.yaw);
  const xr = x * cos - z * sin;
  const zr = x * sin + z * cos;
  return [
    pose.cx + xr * pose.scale,
    pose.cy + (zr * Math.cos(pose.pitch) - y * Math.sin(pose.pitch)) * pose.scale,
  ];
}

/** The faces of one column that face the camera, top last. */
function visibleFaces(pose: Pose, x0: number, z0: number, h: number) {
  const x1 = x0 + 1 - GAP;
  const z1 = z0 + 1 - GAP;
  const p = (x: number, y: number, z: number) => project(pose, x, y, z);
  const faces: { points: number[][]; tone: number }[] = [];
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  if (h > 0.02 && pose.pitch > 0.01) {
    const zf = cos > 0 ? z1 : z0;
    faces.push({ points: [p(x0, 0, zf), p(x1, 0, zf), p(x1, h, zf), p(x0, h, zf)], tone: 0.24 });
    if (Math.abs(sin) > 0.001) {
      const xs = sin > 0 ? x1 : x0;
      faces.push({ points: [p(xs, 0, z0), p(xs, 0, z1), p(xs, h, z1), p(xs, h, z0)], tone: 0.4 });
    }
  }
  faces.push({ points: [p(x0, h, z0), p(x1, h, z0), p(x1, h, z1), p(x0, h, z1)], tone: 0 });
  return faces;
}

function inside(points: number[][], x: number, y: number) {
  let hit = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i]!;
    const [xj, yj] = points[j]!;
    if (yi! > y !== yj! > y && x < ((xj! - xi!) * (y - yi!)) / (yj! - yi!) + xi!) hit = !hit;
  }
  return hit;
}

const formatMonth = (date: Date) =>
  date.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" });

export function ActivityTerrain({
  days,
  label,
  onActive,
  className,
}: {
  days: TerrainDay[];
  label: string;
  onActive?: (day: TerrainDay | null) => void;
  className?: string;
}) {
  const cells = useMemo(() => buildCells(days), [days]);
  const weeks = (cells.at(-1)?.col ?? 0) + 1;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paletteRef = useRef<Palette | null>(null);
  const cellsRef = useRef(cells);
  cellsRef.current = cells;
  const onActiveRef = useRef(onActive);
  onActiveRef.current = onActive;

  const sim = useRef({
    yaw: 0,
    yawSpeed: 0,
    yawTarget: 0,
    pitch: 0,
    pitchSpeed: 0,
    pitchTarget: 0,
    bumps: new Float64Array(cells.length),
    bumpSpeeds: new Float64Array(cells.length),
    hovered: -1,
    width: 0,
    height: 0,
    dpr: 1,
    raf: 0,
    last: 0,
    visible: false,
    reduceMotion: false,
  });
  if (sim.current.bumps.length !== cells.length) {
    sim.current.bumps = new Float64Array(cells.length);
    sim.current.bumpSpeeds = new Float64Array(cells.length);
    sim.current.hovered = -1;
  }

  const columnHeight = useCallback(
    (cell: Cell, lift: number) => {
      const s = sim.current;
      const last = cellsRef.current.at(-1);
      const span = Math.hypot(weeks, DAYS) || 1;
      const d = last ? Math.hypot(cell.col - last.col, cell.row - last.row) / span : 0;
      const local = clamp(lift * (1 + WAVE) - d * WAVE, 0, 1);
      return cell.height * easeOutBack(local) + s.bumps[cell.index]!;
    },
    [weeks],
  );

  const pose = useCallback((): Pose & { lift: number } => {
    const s = sim.current;
    const lift = clamp(s.pitch / PITCH_TERRAIN, 0, 1.15);
    const probe: Pose = { yaw: s.yaw, pitch: s.pitch, scale: 1, cx: 0, cy: 0 };
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const [x, z] of [
      [0, 0],
      [weeks, 0],
      [0, DAYS],
      [weeks, DAYS],
    ] as const) {
      for (const y of [0, MAX_HEIGHT * Math.min(lift, 1)]) {
        const [px, py] = project(probe, x - weeks / 2, y, z - DAYS / 2);
        minX = Math.min(minX, px!);
        maxX = Math.max(maxX, px!);
        minY = Math.min(minY, py!);
        maxY = Math.max(maxY, py!);
      }
    }
    const w = s.width - PAD.left - PAD.right;
    const h = s.height - PAD.top - PAD.bottom;
    const scale = Math.min(w / (maxX - minX), h / (maxY - minY));
    return {
      yaw: s.yaw,
      pitch: s.pitch,
      scale,
      cx: PAD.left + w / 2 - ((minX + maxX) / 2) * scale,
      // Stand on the bottom edge, so the flat grid sits where the old heat-map
      // did and the columns grow up into the space above it.
      cy: s.height - PAD.bottom - maxY * scale,
      lift,
    };
  }, [weeks]);

  // Back to front: the further a column's base, the earlier it's drawn.
  const ordered = useCallback(
    (p: Pose) => {
      const sin = Math.sin(p.yaw);
      const cos = Math.cos(p.yaw);
      const depth = (c: Cell) => (c.col + 0.5 - weeks / 2) * sin + (c.row + 0.5 - DAYS / 2) * cos;
      return [...cellsRef.current].sort((a, b) => depth(a) - depth(b));
    },
    [weeks],
  );

  const draw = useCallback(() => {
    const s = sim.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx && s.width && cellsRef.current.length)) return;
    paletteRef.current ??= readPalette(canvas);
    const palette = paletteRef.current;
    const p = pose();
    ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
    ctx.clearRect(0, 0, s.width, s.height);

    // Labels lie on the ground, so they fade as the terrain rises.
    const alpha = clamp(1 - p.lift * 2, 0, 1);
    if (alpha > 0) {
      ctx.globalAlpha = alpha;
      ctx.fillStyle = palette.text;
      ctx.font = `10px ${palette.font}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      let month = -1;
      let lastX = -Infinity;
      for (const cell of cellsRef.current) {
        if (cell.row !== 0 && cell.index !== 0) continue;
        const m = cell.when.getUTCMonth();
        if (m !== month && cell.col < weeks - 2) {
          month = m;
          const [x, y] = project(p, cell.col - weeks / 2, 0, -0.9 - DAYS / 2);
          if (x! - lastX > 28) {
            ctx.fillText(formatMonth(cell.when), x!, y!);
            lastX = x!;
          }
        }
      }
      ctx.textAlign = "right";
      for (let row = 0; row < DAYS; row++) {
        if (!LABELS[row]) continue;
        const [x, y] = project(p, -0.4 - weeks / 2, 0, row + 0.4 - DAYS / 2);
        ctx.fillText(LABELS[row]!, x!, y!);
      }
      ctx.globalAlpha = 1;
    }

    // Square on and flat, the tops are plain rectangles: round them like the
    // heat-map they're standing in for.
    const squareOn = p.pitch < 0.004 && Math.abs(p.yaw) < 0.004;
    const radius = Math.min(3, p.scale * 0.18);
    ctx.lineJoin = "round";
    for (const cell of ordered(p)) {
      const h = columnHeight(cell, p.lift);
      const color = cell.index === s.hovered ? palette.hover : palette.levels[cell.level]!;
      for (const face of visibleFaces(p, cell.col - weeks / 2, cell.row - DAYS / 2, h)) {
        const fill = shade(color, face.tone);
        ctx.fillStyle = fill;
        ctx.beginPath();
        const pts = face.points;
        if (squareOn && face.tone === 0) {
          ctx.roundRect(
            pts[0]![0]!,
            pts[0]![1]!,
            pts[2]![0]! - pts[0]![0]!,
            pts[2]![1]! - pts[0]![1]!,
            radius,
          );
          ctx.fill();
          continue;
        }
        ctx.moveTo(pts[0]![0]!, pts[0]![1]!);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i]![0]!, pts[i]![1]!);
        ctx.closePath();
        ctx.fill();
        // A hairline in the same colour closes the seams between faces.
        ctx.strokeStyle = fill;
        ctx.lineWidth = 0.6;
        ctx.stroke();
      }
    }
  }, [columnHeight, ordered, pose, weeks]);

  const hitTest = useCallback(
    (x: number, y: number) => {
      const p = pose();
      const list = ordered(p);
      for (let i = list.length - 1; i >= 0; i--) {
        const cell = list[i]!;
        const h = columnHeight(cell, p.lift);
        for (const face of visibleFaces(p, cell.col - weeks / 2, cell.row - DAYS / 2, h)) {
          if (inside(face.points, x, y)) return cell;
        }
      }
      return null;
    },
    [columnHeight, ordered, pose, weeks],
  );

  const stepSprings = useCallback((dt: number) => {
    const s = sim.current;
    s.pitchSpeed += ((s.pitchTarget - s.pitch) * POSE_STIFFNESS - s.pitchSpeed * POSE_DAMPING) * dt;
    s.pitch += s.pitchSpeed * dt;
    s.yawSpeed += ((s.yawTarget - s.yaw) * POSE_STIFFNESS - s.yawSpeed * POSE_DAMPING) * dt;
    s.yaw += s.yawSpeed * dt;
    let energy = Math.max(
      Math.abs(s.pitchSpeed),
      Math.abs(s.pitchTarget - s.pitch),
      Math.abs(s.yawSpeed),
      Math.abs(s.yawTarget - s.yaw),
    );
    for (let i = 0; i < s.bumps.length; i++) {
      const target = i === s.hovered && s.pitch > 0.1 ? BUMP : 0;
      s.bumpSpeeds[i]! +=
        ((target - s.bumps[i]!) * BUMP_STIFFNESS - s.bumpSpeeds[i]! * BUMP_DAMPING) * dt;
      s.bumps[i]! += s.bumpSpeeds[i]! * dt;
      energy = Math.max(energy, Math.abs(s.bumpSpeeds[i]!) * 0.1, Math.abs(target - s.bumps[i]!));
    }
    if (energy <= REST_EPSILON) {
      // Land exactly, so "square on" is really square on.
      s.pitch = s.pitchTarget;
      s.yaw = s.yawTarget;
      s.pitchSpeed = s.yawSpeed = 0;
    }
    return energy;
  }, []);

  const tick = useCallback(
    (now: number) => {
      const s = sim.current;
      s.raf = 0;
      const dt = s.last ? Math.min((now - s.last) / 1000, 1 / 30) : 1 / 60;
      s.last = now;
      const energy = stepSprings(dt);
      draw();
      if (energy > REST_EPSILON && s.visible) s.raf = requestAnimationFrame(tick);
      else s.last = 0;
    },
    [draw, stepSprings],
  );

  const wake = useCallback(() => {
    const s = sim.current;
    if (!s.raf && s.visible) s.raf = requestAnimationFrame(tick);
  }, [tick]);

  // Redraw whenever the data changes (e.g. narrow/wide switch).
  useEffect(() => {
    paletteRef.current = null;
    draw();
  }, [cells, draw]);

  useEffect(() => {
    const s = sim.current;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Where the canvas sits on screen picks the pose: its centre at the
    // bottom edge is 0, mid-screen is 0.5, the top edge is 1.
    const onScroll = () => {
      if (s.reduceMotion) {
        s.pitchTarget = s.yawTarget = 0;
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = 1 - (rect.top + rect.height / 2) / vh;
      const nearCentre = 1 - Math.abs(progress - 0.5) * 2;
      const lift = smoothstep(0.15, 0.7, nearCentre);
      s.pitchTarget = PITCH_TERRAIN * lift;
      s.yawTarget = lift * (YAW_TERRAIN + (progress - 0.5) * YAW_SWEEP);
      wake();
    };

    const syncMotion = () => {
      s.reduceMotion = motion.matches;
      onScroll();
      if (s.reduceMotion) {
        s.pitch = s.yaw = s.pitchSpeed = s.yawSpeed = 0;
        draw();
      }
    };
    syncMotion();
    motion.addEventListener("change", syncMotion);

    const resize = new ResizeObserver(([entry]) => {
      if (!entry) return;
      s.width = entry.contentRect.width;
      s.height = entry.contentRect.height;
      s.dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(s.width * s.dpr);
      canvas.height = Math.round(s.height * s.dpr);
      onScroll();
      draw();
    });
    resize.observe(canvas);

    let onScreen = false;
    const update = () => {
      s.visible = onScreen && !document.hidden;
      if (s.visible) {
        onScroll();
        wake();
      } else if (s.raf) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
        s.last = 0;
      }
    };
    const intersection = new IntersectionObserver(([entry]) => {
      onScreen = !!entry?.isIntersecting;
      update();
    });
    intersection.observe(canvas);
    document.addEventListener("visibilitychange", update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    // The canvas reads its colours from CSS, so repaint when the theme flips.
    const repaint = () => {
      paletteRef.current = null;
      draw();
    };
    const theme = new MutationObserver(repaint);
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "style", "data-theme", "data-mode"],
    });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    scheme.addEventListener("change", repaint);

    return () => {
      resize.disconnect();
      intersection.disconnect();
      theme.disconnect();
      motion.removeEventListener("change", syncMotion);
      scheme.removeEventListener("change", repaint);
      document.removeEventListener("visibilitychange", update);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [draw, wake]);

  const hover = (cell: Cell | null) => {
    const s = sim.current;
    const index = cell ? cell.index : -1;
    if (index === s.hovered) return;
    s.hovered = index;
    onActiveRef.current?.(cell ? { date: cell.date, count: cell.count, level: cell.level } : null);
    if (!s.reduceMotion) wake();
    if (!s.raf) draw();
  };

  const localPoint = (event: PointerEvent) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    return rect ? { x: event.clientX - rect.left, y: event.clientY - rect.top } : { x: 0, y: 0 };
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLCanvasElement>) => {
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const list = cellsRef.current;
    const current = list[sim.current.hovered] ?? list.at(-1);
    if (!current) return;
    const next = list.find(
      (c) => c.col === current.col + move[0] && c.row === current.row + move[1],
    );
    hover(next ?? current);
  };

  return (
    <canvas
      ref={canvasRef}
      role="img"
      tabIndex={0}
      aria-label={`${label}. Use the arrow keys to read each day.`}
      className={cn(
        "block w-full touch-pan-y font-mono outline-none focus-visible:ring-1 focus-visible:ring-foreground/40",
        className,
      )}
      onPointerMove={(e) =>
        e.pointerType === "mouse" && hover(hitTest(localPoint(e).x, localPoint(e).y))
      }
      onPointerDown={(e) =>
        e.pointerType !== "mouse" && hover(hitTest(localPoint(e).x, localPoint(e).y))
      }
      onPointerLeave={(e) => e.pointerType === "mouse" && hover(null)}
      onBlur={() => hover(null)}
      onKeyDown={handleKeyDown}
    />
  );
}
