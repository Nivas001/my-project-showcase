import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Lock,
  Moon,
  Music,
  Pause,
  Play,
  RotateCcw,
  ShoppingBasket,
  Store,
  Sun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useArcadeAudio } from "@/lib/arcade/use-arcade-audio";
import { CROPS, ITEM_ICON, UPGRADES, type CropId, type ItemId, type UpgradeId } from "./balance";
import type { Farm, FarmEvent, Save } from "./sim";
import type { AcresWorld } from "./world";

/* ==========================================================================
 * SUNNY ACRES — the page
 *
 * React owns the chrome: title card, HUD, seed bar, shop, pause. The farm
 * (three.js and the simulation) is a separate chunk loaded after mount. The
 * HUD samples it ten times a second instead of subscribing, which keeps React
 * out of the frame loop.
 *
 * The farm saves itself to this browser every few seconds. There is no account
 * and nothing is sent anywhere.
 * ======================================================================== */

const SAVE_KEY = "sunny-acres.save.v1";
const FONT = `"Fredoka", "Inter Tight", ui-rounded, system-ui, sans-serif`;

type Phase = "loading" | "title" | "playing" | "paused" | "failed";

function snapshot(f: Farm) {
  return {
    coins: Math.floor(f.coins),
    level: f.level,
    levelT: Math.round(f.levelT * 100),
    day: f.day,
    night: f.dayT > 0.78,
    dayT: Math.round(f.dayT * 50),
    raining: f.raining,
    seed: f.seed,
    can: f.can,
    canSize: f.canSize,
    carried: f.carried,
    basketSize: f.basketSize,
    basket: Object.entries(f.basket)
      .filter(([, n]) => (n ?? 0) > 0)
      .map(([k, n]) => `${ITEM_ICON[k as ItemId]} ${n}`)
      .join("  "),
    objective: f.objective(),
    owned: UPGRADES.map((u) => f.has(u.id)).join(","),
    won: f.won,
  };
}
type Hud = ReturnType<typeof snapshot>;

function readSave(): Save | null {
  try {
    const s = JSON.parse(window.localStorage.getItem(SAVE_KEY) ?? "null") as Save | null;
    return s?.v === 1 && Array.isArray(s.plots) ? s : null;
  } catch {
    return null;
  }
}

export function SunnyAcres() {
  const audio = useArcadeAudio();
  const audioRef = useRef(audio);
  audioRef.current = audio;

  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<AcresWorld | null>(null);
  const freshRef = useRef(false);

  const [phase, setPhase] = useState<Phase>("loading");
  const phaseRef = useRef<Phase>(phase);
  phaseRef.current = phase;
  const [hud, setHud] = useState<Hud | null>(null);
  const [shop, setShop] = useState(false);
  const [saved, setSaved] = useState<Save | null>(null);
  const [run, setRun] = useState(0);
  const [moved, setMoved] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  // A game, not a document: nothing scrolls behind it.
  useEffect(() => {
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const store = useCallback(() => {
    const f = worldRef.current?.farm;
    if (!f || phaseRef.current === "title" || phaseRef.current === "loading") return;
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(f.save()));
    } catch {
      /* Private mode or full storage: the farm still plays, it just forgets. */
    }
  }, []);

  /* ---- Boot, and reboot for a new farm --------------------------------- */

  useEffect(() => {
    let cancelled = false;
    let input: import("../shipit/input").Input | null = null;
    let ro: ResizeObserver | null = null;
    const timers: number[] = [];
    let soldN = 0;

    const onEvents = (events: FarmEvent[]) => {
      const a = audioRef.current;
      const say = (text: string) => setToast({ id: Date.now(), text });
      for (const e of events) {
        if (e.t === "plant") a.play("pop", 2);
        else if (e.t === "water") a.play("blip");
        else if (e.t === "harvest") a.play("combo", 3);
        else if (e.t === "egg") a.play("coin");
        else if (e.t === "sell") a.play("cash", soldN++);
        else if (e.t === "refill") a.play("drain", 3);
        else if (e.t === "order") a.play("power");
        else if (e.t === "buy") a.play("unlock");
        else if (e.t === "shoo") a.play("whoosh");
        else if (e.t === "stolen") a.play("hurt");
        else if (e.t === "can-empty" || e.t === "basket-full" || e.t === "broke") a.play("error");
        else if (e.t === "new-order") say(`${e.who} pinned an order to the board`);
        else if (e.t === "rain") say("It's raining. Everything gets watered");
        else if (e.t === "day") say(`Day ${e.day} done. You earned ${e.earned} coins`);
        else if (e.t === "level") {
          a.play("levelup");
          const crop = CROPS.find((c) => c.level === e.level);
          say(
            crop
              ? `Level ${e.level}! You can grow ${crop.label.toLowerCase()}s now`
              : e.level === 7
                ? "Level 7! The county fair wants to see your best"
                : `Level ${e.level}! New things in the shop`,
          );
        } else if (e.t === "fair") {
          a.play("highscore");
          say("You won the county fair! The golden pumpkin is yours");
        }
      }
    };

    (async () => {
      try {
        const probe = document.createElement("canvas");
        if (!probe.getContext("webgl2")) throw new Error("no webgl");
        const [{ createAcres }, { Input }] = await Promise.all([
          import("./world"),
          import("../shipit/input"),
        ]);
        const root = rootRef.current;
        if (cancelled || !root || !canvasRef.current || !overlayRef.current) return;

        const save = freshRef.current ? null : readSave();
        const restarting = freshRef.current;
        freshRef.current = false;
        input = new Input(surfaceRef.current!, baseRef.current!, knobRef.current!, () =>
          setMoved(true),
        );
        const inp = input;
        const world = createAcres(
          canvasRef.current,
          overlayRef.current,
          {
            onEvents,
            input: () => (phaseRef.current === "playing" ? inp.vector() : { x: 0, z: 0 }),
          },
          {
            quality: (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high",
            reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            save,
          },
        );
        worldRef.current = world;
        // Lets a test script fast-forward the farm. Dev builds only.
        if (import.meta.env.DEV) (window as unknown as { __acres?: AcresWorld }).__acres = world;

        const size = () => world.resize(root.clientWidth, root.clientHeight);
        size();
        ro = new ResizeObserver(size);
        ro.observe(root);
        setSaved(save);
        world.setPaused(!restarting);
        world.start();
        setPhase(restarting ? "playing" : "title");

        timers.push(
          window.setInterval(() => {
            const next = snapshot(world.farm);
            setHud((prev) => (prev && JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
          }, 100),
          window.setInterval(store, 4000),
        );
      } catch {
        if (!cancelled) setPhase("failed");
      }
    })();

    window.addEventListener("pagehide", store);
    return () => {
      cancelled = true;
      store();
      window.removeEventListener("pagehide", store);
      timers.forEach((t) => window.clearInterval(t));
      ro?.disconnect();
      input?.dispose();
      worldRef.current?.dispose();
      worldRef.current = null;
    };
  }, [run, store]);

  /* ---- Controls --------------------------------------------------------- */

  const play = useCallback(() => {
    audioRef.current.play("start");
    worldRef.current?.setPaused(false);
    setPhase("playing");
  }, []);

  const pause = useCallback(() => {
    worldRef.current?.setPaused(true);
    setShop(false);
    setPhase("paused");
    store();
  }, [store]);

  const newFarm = useCallback(() => {
    try {
      window.localStorage.removeItem(SAVE_KEY);
    } catch {
      /* storage blocked */
    }
    freshRef.current = true;
    phaseRef.current = "loading";
    setPhase("loading");
    setHud(null);
    setRun((r) => r + 1);
  }, []);

  const toggleShop = useCallback((open?: boolean) => {
    setShop((s) => {
      const next = open ?? !s;
      worldRef.current?.setPaused(next);
      return next;
    });
    audioRef.current.play("select");
  }, []);

  const pick = useCallback((id: CropId) => {
    const f = worldRef.current?.farm;
    if (!f) return;
    f.pick(id);
    if (f.seed === id) audioRef.current.play("select");
    setHud(snapshot(f));
  }, []);

  const buy = useCallback(
    (id: UpgradeId) => {
      const f = worldRef.current?.farm;
      if (!f) return;
      audioRef.current.play(f.buy(id) ? "unlock" : "error");
      setHud(snapshot(f));
      store();
    },
    [store],
  );

  // A farm left in a background tab should not lose its crops to the crows.
  useEffect(() => {
    const hide = () => {
      if (document.hidden && phaseRef.current === "playing") pause();
    };
    document.addEventListener("visibilitychange", hide);
    return () => document.removeEventListener("visibilitychange", hide);
  }, [pause]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const p = phaseRef.current;
      if (e.key === "Escape" || e.key.toLowerCase() === "p") {
        if (shop) toggleShop(false);
        else if (p === "playing") pause();
        else if (p === "paused") play();
      } else if (p !== "playing") return;
      else if (e.key.toLowerCase() === "b" || e.key.toLowerCase() === "e") toggleShop();
      else if (/^[1-5]$/.test(e.key)) pick(CROPS[Number(e.key) - 1]!.id);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shop, pause, play, pick, toggleShop]);

  const playing = phase === "playing";
  const showHud = (playing || phase === "paused") && hud;
  const owned = (hud?.owned ?? "").split(",").map(Number);
  const canBuy =
    hud &&
    UPGRADES.some((u, i) => u.level <= hud.level && (u.costs[owned[i]!] ?? Infinity) <= hud.coins);
  const round =
    "sa-card pointer-events-auto grid h-11 w-11 place-items-center rounded-full transition-transform active:translate-y-0.5";

  return (
    <div
      ref={rootRef}
      className="sa-root fixed inset-0 z-[60] select-none overflow-hidden bg-[#bfe6f5] text-[#33402b]"
      style={{ fontFamily: FONT }}
    >
      <canvas ref={canvasRef} className="absolute inset-0 block h-full w-full" />
      <div
        ref={overlayRef}
        aria-hidden
        className={`pointer-events-none absolute inset-0 transition-opacity ${showHud && !shop ? "" : "opacity-0"}`}
      />
      <div
        ref={surfaceRef}
        className={`absolute inset-0 touch-none ${playing && !shop ? "" : "pointer-events-none"}`}
        aria-label="The farm. Drag, or use WASD or the arrow keys, to walk."
      />
      <div ref={baseRef} className="sa-stick" aria-hidden>
        <div ref={knobRef} className="sa-knob" />
      </div>

      {showHud ? (
        <>
          <div
            className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 px-3 sm:px-5"
            style={{ paddingTop: "max(12px, env(safe-area-inset-top))" }}
          >
            <div className="flex items-center gap-2">
              <div className="sa-card flex items-center gap-2.5 rounded-full py-1 pl-1 pr-4">
                <span
                  className="grid h-9 w-9 place-items-center rounded-full text-[15px] font-bold"
                  style={{ background: `conic-gradient(#5fae4b ${hud.levelT}%, #dfe8cf 0)` }}
                  aria-label={`Level ${hud.level}`}
                >
                  <span className="grid h-7 w-7 place-items-center rounded-full bg-[#fffaf0]">
                    {hud.level}
                  </span>
                </span>
                <span className="text-[19px] font-bold tabular-nums">
                  {hud.coins.toLocaleString("en-IN")}
                </span>
                <span className="text-[13px] font-medium opacity-70">coins</span>
              </div>
              <div className="sa-card hidden items-center gap-2 rounded-full px-3.5 py-2.5 text-[14px] font-semibold sm:flex">
                {hud.night ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4 text-[#d98a00]" />
                )}
                Day {hud.day}
                <span className="h-1.5 w-14 overflow-hidden rounded-full bg-[#33402b]/15">
                  <span
                    className="block h-full rounded-full bg-[#33402b]/55"
                    style={{ width: `${hud.dayT * 2}%` }}
                  />
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => audio.setMusic(!audio.music)}
                aria-pressed={audio.music}
                aria-label={audio.music ? "Music off" : "Music on"}
                className={`${round} hidden sm:grid ${audio.music ? "text-[#c2541b]" : ""}`}
              >
                <Music className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => audio.setMuted(!audio.muted)}
                aria-pressed={audio.muted}
                aria-label={audio.muted ? "Unmute" : "Mute"}
                className={round}
              >
                {audio.muted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
              </button>
              <button type="button" onClick={pause} aria-label="Pause" className={round}>
                <Pause className="h-5 w-5" />
              </button>
            </div>
          </div>

          <p
            key={toast?.id ?? hud.objective}
            role="status"
            className={`pointer-events-none absolute left-1/2 w-max max-w-[88vw] -translate-x-1/2 animate-fade-in rounded-full px-4 py-2 text-center text-[14px] font-semibold shadow-lg ${
              toast ? "bg-[#ffc93c] text-[#4a3200]" : "bg-[#33402b]/85 text-white"
            }`}
            style={{ top: "calc(max(12px, env(safe-area-inset-top)) + 56px)" }}
          >
            {toast?.text ?? hud.objective}
          </p>

          {/* Seeds, can, basket, shop */}
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 px-3"
            style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
          >
            {!moved && playing ? (
              <p className="animate-fade-in rounded-full bg-[#fffaf0]/95 px-4 py-2 text-[14px] font-semibold shadow">
                Drag anywhere<span className="hidden sm:inline"> or use WASD</span> to walk
              </p>
            ) : null}
            <div className="flex gap-2 text-[13px] font-semibold tabular-nums">
              <span
                className="sa-card rounded-full px-3 py-1.5"
                aria-label={`Watering can ${hud.can} of ${hud.canSize}`}
              >
                💧 {hud.can}/{hud.canSize}
              </span>
              <span className="sa-card inline-flex items-center gap-1.5 rounded-full px-3 py-1.5">
                <ShoppingBasket className="h-4 w-4 text-[#9a6233]" />
                {hud.carried}/{hud.basketSize}
                {hud.basket ? <span className="ml-1 hidden sm:inline">{hud.basket}</span> : null}
              </span>
            </div>
            <div className="flex max-w-full items-stretch gap-2">
              <div
                className="sa-card pointer-events-auto flex gap-1 rounded-[20px] p-1"
                role="radiogroup"
                aria-label="Seed to plant"
              >
                {CROPS.map((c, i) => {
                  const locked = c.level > hud.level;
                  const on = hud.seed === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      disabled={locked}
                      onClick={() => pick(c.id)}
                      title={locked ? `${c.label}: level ${c.level}` : `${c.label} (${i + 1})`}
                      className={`flex min-h-[54px] w-[54px] flex-col items-center justify-center rounded-2xl text-[12px] font-semibold transition-colors sm:w-[70px] ${
                        on ? "bg-[#5fae4b] text-white" : "hover:bg-[#33402b]/8"
                      } disabled:opacity-45`}
                    >
                      <span className="text-[21px] leading-none">
                        {locked ? <Lock className="h-5 w-5" /> : c.icon}
                      </span>
                      <span className="mt-1 leading-none">
                        {locked ? `Lv ${c.level}` : c.seed === 0 ? "Free" : c.seed}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                onClick={() => toggleShop()}
                className="pointer-events-auto relative flex w-[62px] flex-col items-center justify-center rounded-[20px] bg-[#d9513c] text-[12px] font-semibold text-white shadow-[0_3px_0_#a93a2a] active:translate-y-0.5 sm:w-[76px]"
              >
                <Store className="mb-1 h-5 w-5" />
                Shop
                {canBuy ? (
                  <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full border-2 border-white bg-[#ffc93c]" />
                ) : null}
              </button>
            </div>
          </div>
        </>
      ) : null}

      {/* ---- Shop ---- */}
      {shop && hud ? (
        <div
          className="absolute inset-0 flex items-end justify-center bg-[#33402b]/40 sm:items-center sm:p-6"
          onClick={() => toggleShop(false)}
        >
          <div
            role="dialog"
            aria-label="Farm shop"
            className="max-h-[82vh] w-full max-w-2xl overflow-y-auto rounded-t-[28px] bg-[#fffaf0] p-5 sm:rounded-[28px] sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-[26px] font-bold leading-tight">Farm shop</h2>
                <p className="text-[15px] font-medium text-[#33402b]/75">
                  You have {hud.coins.toLocaleString("en-IN")} coins
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleShop(false)}
                aria-label="Close the shop"
                className="grid h-11 w-11 place-items-center rounded-full bg-[#33402b]/8"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {UPGRADES.map((u, i) => {
                const n = owned[i] ?? 0;
                const cost = u.costs[n];
                const locked = u.level > hud.level;
                const afford = cost !== undefined && cost <= hud.coins;
                return (
                  <li
                    key={u.id}
                    className={`flex items-center gap-3 rounded-2xl bg-[#f3ecd8] p-3 ${locked ? "opacity-60" : ""}`}
                  >
                    <span className="text-[28px]" aria-hidden>
                      {u.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[16px] font-semibold leading-tight">
                        {u.label}
                        {u.costs.length > 1 ? (
                          <span className="ml-1.5 text-[13px] font-medium opacity-70">
                            {n}/{u.costs.length}
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[13px] font-medium leading-snug text-[#33402b]/80">
                        {u.blurb}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={locked || !afford}
                      onClick={() => buy(u.id)}
                      className="min-h-11 min-w-[72px] rounded-full bg-[#3f8a3a] px-3 text-[15px] font-bold text-white shadow-[0_3px_0_#2c6629] active:translate-y-0.5 disabled:bg-[#33402b]/15 disabled:text-[#33402b]/75 disabled:shadow-none"
                    >
                      {cost === undefined ? "Owned" : locked ? `Lv ${u.level}` : cost}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : null}

      {/* ---- Title ---- */}
      {phase === "loading" || phase === "title" || phase === "failed" ? (
        <div className="absolute inset-0 flex flex-col items-center justify-end overflow-y-auto bg-gradient-to-t from-[#33402b]/75 via-[#33402b]/15 to-transparent px-5 pb-[max(28px,env(safe-area-inset-bottom))] pt-16 text-center sm:justify-center sm:bg-[#33402b]/35">
          <h1
            className="text-[clamp(54px,13vw,112px)] font-bold leading-[0.88] text-[#fff6d8]"
            style={{ textShadow: "0 4px 0 #d9513c, 0 9px 0 rgba(51,64,43,.45)" }}
          >
            Sunny
            <br />
            Acres
          </h1>
          <p className="mt-6 max-w-sm text-[18px] font-medium leading-snug text-white">
            Plant, water and pick. Fill orders for the neighbours, and grow something worth taking
            to the county fair.
          </p>
          {phase === "failed" ? (
            <p className="sa-card mt-7 rounded-2xl px-5 py-4 text-[15px] font-medium">
              The farm needs WebGL, and this browser has it switched off.
            </p>
          ) : (
            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={play}
                disabled={phase === "loading"}
                className="inline-flex h-16 items-center gap-3 rounded-full bg-[#d9513c] px-9 text-[21px] font-bold text-white shadow-[0_5px_0_#a93a2a] transition-transform hover:-translate-y-0.5 active:translate-y-1 disabled:opacity-75"
              >
                <Play className="h-6 w-6 fill-current" />
                {phase === "loading"
                  ? "Waking the hens"
                  : saved
                    ? `Back to day ${saved.day}`
                    : "Start farming"}
              </button>
              {saved && phase === "title" ? (
                <button
                  type="button"
                  onClick={newFarm}
                  className="min-h-11 px-4 text-[15px] font-semibold text-white underline underline-offset-4"
                >
                  Start a new farm
                </button>
              ) : null}
            </div>
          )}
          <p className="mt-6 max-w-md text-[14px] font-medium text-white/95">
            Walking does everything: soil gets planted, thirsty plants get watered, ripe ones get
            picked. Your farm is saved in this browser.
          </p>
          <Link
            to="/fun"
            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-[15px] font-semibold text-white"
          >
            <ArrowLeft className="h-4 w-4" /> Back to the arcade
          </Link>
        </div>
      ) : null}

      {/* ---- Pause ---- */}
      {phase === "paused" && hud ? (
        <div className="absolute inset-0 grid place-items-center bg-[#33402b]/50 px-5">
          <div className="w-full max-w-xs rounded-[28px] bg-[#fffaf0] p-6 text-center">
            <h2 className="text-[28px] font-bold">Paused</h2>
            <p className="mt-1 text-[15px] font-medium text-[#33402b]/80">
              Day {hud.day}, level {hud.level}, {hud.coins.toLocaleString("en-IN")} coins
            </p>
            <div className="mt-5 grid gap-2.5">
              <button
                type="button"
                onClick={play}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#d9513c] text-[18px] font-bold text-white shadow-[0_4px_0_#a93a2a] active:translate-y-0.5"
              >
                <Play className="h-5 w-5 fill-current" /> Keep farming
              </button>
              <button
                type="button"
                onClick={newFarm}
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#33402b]/10 text-[16px] font-semibold"
              >
                <RotateCcw className="h-4 w-4" /> New farm
              </button>
              <Link
                to="/fun"
                className="inline-flex min-h-11 items-center justify-center gap-2 text-[15px] font-semibold"
              >
                <ArrowLeft className="h-4 w-4" /> Back to the arcade
              </Link>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
