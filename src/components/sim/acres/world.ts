import * as THREE from "three";
import "./acres.css";
import {
  ball,
  box,
  disposeMaterials,
  makeCharacter,
  makeTree,
  mat,
  poseCharacter,
} from "../shipit/models";
import {
  BOARD,
  COOP,
  DUSK,
  FAIR,
  HIVE,
  ITEM_ICON,
  PLOT_ORDER,
  SCARECROW,
  STALL,
  WELL,
  plotAt,
  type CropId,
  type ItemId,
  type Vec,
} from "./balance";
import {
  C,
  makeBarn,
  makeBasket,
  makeBoard,
  makeCan,
  makeCoop,
  makeCrow,
  makeDrop,
  makeEgg,
  makeFence,
  makeHen,
  makeHive,
  makePlant,
  makePlot,
  makeScarecrow,
  makeSparkle,
  makeStall,
  makeTrophy,
  makeWell,
  strawHat,
  type Plant,
} from "./models";
import { Farm, type FarmEvent, type Save } from "./sim";

/* ==========================================================================
 * SUNNY ACRES — WORLD
 *
 * Draws the farm and steps it on a fixed 60 Hz clock. It decides nothing about
 * the game: if a number feels wrong, it is in balance.ts. Labels that must
 * stay sharp are DOM elements pinned to points in the scene.
 * ======================================================================== */

export type AcresWorld = {
  farm: Farm;
  start: () => void;
  setPaused: (p: boolean) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

const STEP = 1 / 60;

/** Colours through the day, as fractions of it. */
const SKY: readonly { t: number; sky: string; sun: string; power: number; fill: number }[] = [
  { t: 0, sky: "#ffd9b0", sun: "#ffc98f", power: 1.7, fill: 1.15 },
  { t: 0.14, sky: "#bfe6f5", sun: "#fff1d6", power: 2.3, fill: 1.4 },
  { t: 0.6, sky: "#bfe6f5", sun: "#fff1d6", power: 2.3, fill: 1.4 },
  { t: 0.76, sky: "#ffb787", sun: "#ff9f5c", power: 1.7, fill: 1.1 },
  { t: 0.86, sky: "#39477a", sun: "#8fa4ff", power: 0.75, fill: 0.85 },
  { t: 0.96, sky: "#39477a", sun: "#8fa4ff", power: 0.75, fill: 0.85 },
  { t: 1, sky: "#ffd9b0", sun: "#ffc98f", power: 1.7, fill: 1.15 },
];

export function createAcres(
  canvas: HTMLCanvasElement,
  overlay: HTMLElement,
  cb: { onEvents: (e: FarmEvent[]) => void; input: () => Vec },
  opts: { quality: "high" | "low"; reducedMotion: boolean; save: Save | null },
): AcresWorld {
  const farm = new Farm(opts.save);
  const high = opts.quality === "high";

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, high ? 2 : 1.25));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const sky = new THREE.Color(SKY[1]!.sky);
  scene.background = sky;
  scene.fog = new THREE.Fog(sky, 26, 62);
  const camera = new THREE.PerspectiveCamera(33, 1, 0.5, 120);
  const camDir = new THREE.Vector3(0, 12, 11.5).normalize();
  const camAt = new THREE.Vector3(0, 0, 0.4);
  let camDist = 20;
  let follow = 0.3;
  let viewW = 1;
  let viewH = 1;

  const hemi = new THREE.HemisphereLight("#fdfbff", "#a9c27a", 1.4);
  const sun = new THREE.DirectionalLight("#fff1d6", 2.3);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(high ? 2048 : 1024);
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 12,
    bottom: -12,
    near: 1,
    far: 46,
  });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.radius = 3;
  scene.add(hemi, sun, sun.target);

  const put = <T extends THREE.Object3D>(o: T, x: number, z: number, ry = 0, y = 0) => {
    o.position.set(x, y, z);
    o.rotation.y = ry;
    scene.add(o);
    return o;
  };

  /* ---- Land ------------------------------------------------------------ */

  const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 48), mat(C.grass));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);

  const path = (w: number, d: number, x: number, z: number, y = 0.02) => {
    const p = box(w, 0.04, d, C.path, x, y, z, { cast: false });
    scene.add(p);
  };
  path(14.2, 0.9, 0, 4.75);
  path(0.95, 7.6, -4.75, 0.9, 0.014);
  path(0.95, 7.6, 4.75, 0.9, 0.014);
  path(14.2, 0.9, 0, -2.95);

  // Grass tufts and flowers, one draw call each.
  const scatter = (
    geo: THREE.BufferGeometry,
    colors: string[],
    n: number,
    y: number,
    seed: number,
  ) => {
    const inst = new THREE.InstancedMesh(
      geo,
      new THREE.MeshStandardMaterial({ flatShading: true, roughness: 0.9 }),
      n,
    );
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    let s = seed;
    const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) {
      let x = 0;
      let z = 0;
      do {
        x = (r() - 0.5) * 34;
        z = (r() - 0.5) * 24;
      } while (Math.abs(x) < 7.7 && z > -6.5 && z < 5.5);
      const k = 0.7 + r() * 0.8;
      m.compose(
        new THREE.Vector3(x, y * k, z),
        q.setFromEuler(new THREE.Euler(0, r() * 6, 0)),
        new THREE.Vector3(k, k, k),
      );
      inst.setMatrixAt(i, m);
      inst.setColorAt(i, new THREE.Color(colors[i % colors.length]));
    }
    inst.receiveShadow = true;
    scene.add(inst);
  };
  scatter(
    new THREE.ConeGeometry(0.09, 0.3, 4),
    [C.grassDeep, "#8cc152"],
    high ? 420 : 180,
    0.13,
    7,
  );
  scatter(
    new THREE.IcosahedronGeometry(0.075, 0),
    ["#ffffff", "#ffd84d", "#ff9ec0", "#b9a2ff"],
    high ? 170 : 70,
    0.2,
    31,
  );

  for (const [x, z, k] of [
    [-10.5, -6, 1.5],
    [-9.4, -1.5, 1.15],
    [-11, 3.2, 1.35],
    [-9.6, 6.6, 1.1],
    [9.6, -5.6, 1.45],
    [10.8, -1.6, 1.2],
    [10.2, 3.6, 1.4],
    [-5.4, -8.2, 1.5],
    [4.6, -7.6, 1.35],
    [7.3, -8.8, 1.6],
    [-8.2, -9.6, 1.7],
    [-1.5, -10, 1.5],
    [1.8, -9.4, 1.3],
  ] as const)
    put(makeTree(k), x, z, x);
  for (const [x, z, s] of [
    [-17, -18, 9],
    [0, -24, 12],
    [17, -19, 10],
    [30, -14, 9],
    [-31, -13, 10],
  ] as const) {
    const hill = ball(s, s > 9 ? "#8cc063" : "#97c96c", 2);
    hill.scale.y = 0.34;
    hill.castShadow = false;
    put(hill, x, z, 0, -0.6);
  }
  put(makeFence(15.6), 0, 5.75);
  put(makeFence(11.2), -8.0, 0.15, Math.PI / 2);
  put(makeFence(11.2), 8.0, 0.15, Math.PI / 2);

  /* ---- Buildings -------------------------------------------------------- */

  const barn = makeBarn();
  put(barn.root, -1.1, -5.1);
  put(makeWell(), WELL.x, WELL.z, Math.PI / 2);
  put(makeStall(), STALL.x + 0.7, STALL.z);
  const board = makeBoard();
  put(board.root, BOARD.x + 0.5, BOARD.z);
  const coop = put(makeCoop(), COOP.x, COOP.z);
  const hive = put(makeHive(), HIVE.x, HIVE.z);
  const scarecrow = put(makeScarecrow(), SCARECROW.x, SCARECROW.z, 0.4);
  const trophy = put(makeTrophy(), 3.9, -4.1);

  /* ---- Plots ------------------------------------------------------------ */

  type Slot = {
    bed: ReturnType<typeof makePlot>;
    plant: Plant | null;
    crop: CropId | null;
    drop: THREE.Group;
    star: THREE.Mesh;
    wet: boolean;
    grown: number;
    pop: number;
    rise: number;
  };
  const slots: Slot[] = PLOT_ORDER.map((_, i) => {
    const p = plotAt(i);
    const bed = makePlot();
    put(bed.root, p.x, p.z);
    const drop = put(makeDrop(), p.x, p.z, 0, 1);
    const star = put(makeSparkle(), p.x, p.z, 0, 1);
    return {
      bed,
      plant: null,
      crop: null,
      drop,
      star,
      wet: false,
      grown: 0,
      pop: 0,
      rise: farm.plots[i]!.open ? 1 : 0,
    };
  });

  /* ---- Farmer ------------------------------------------------------------ */

  const rig = makeCharacter(
    { shirt: "#3f7cf0", pants: "#4b5f8a", skin: "#c68d63", hair: "#2a1f1a", hairStyle: 1 },
    1.05,
  );
  rig.body.add(...strawHat(0, 1.4));
  for (const s of [-1, 1]) rig.body.add(box(0.06, 0.34, 0.03, "#4b5f8a", s * 0.11, 0.78, 0.225));
  scene.add(rig.root);
  const can = makeCan();
  can.position.set(0, -0.44, 0.08);
  rig.armR.add(can);
  const basket = makeBasket();
  basket.root.position.set(0, 0.04, 0.05);
  rig.hands.add(basket.root);
  let phase = 0;

  /* ---- Animals ------------------------------------------------------------ */

  const hens: ReturnType<typeof makeHen>[] = [];
  const eggs = new Map<number, THREE.Object3D>();
  const crow = makeCrow();
  scene.add(crow.root);
  const bees = Array.from({ length: 5 }, () => {
    const b = ball(0.045, mat("#ffcf3f", { emissive: "#d99a00", ei: 0.3 }), 0);
    b.castShadow = false;
    scene.add(b);
    return b;
  });

  /* ---- Particles, rain, fireflies ------------------------------------------ */

  type Bit = { m: THREE.Mesh; v: THREE.Vector3; life: number; max: number; g: number };
  const bits: Bit[] = [];
  const bitGeo = new THREE.IcosahedronGeometry(0.07, 0);
  const burst = (
    x: number,
    y: number,
    z: number,
    color: string,
    n: number,
    up = 2.4,
    spread = 1.3,
    g = 7,
  ) => {
    for (let i = 0; i < (high ? n : Math.ceil(n / 2)); i++) {
      if (bits.length > 160) return;
      const m = new THREE.Mesh(bitGeo, mat(color));
      m.position.set(x, y, z);
      scene.add(m);
      const a = Math.random() * 6.28;
      const r = Math.random() * spread;
      const max = 0.45 + Math.random() * 0.35;
      bits.push({
        m,
        v: new THREE.Vector3(Math.cos(a) * r, up * (0.6 + Math.random() * 0.6), Math.sin(a) * r),
        life: 0,
        max,
        g,
      });
    }
  };

  const RAIN = high ? 420 : 160;
  const rainGeo = new THREE.BufferGeometry();
  const rainPos = new Float32Array(RAIN * 6);
  const drops = Array.from({ length: RAIN }, () => ({
    x: (Math.random() - 0.5) * 24,
    y: Math.random() * 12,
    z: (Math.random() - 0.5) * 18,
  }));
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPos, 3));
  const rain = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: "#dff3ff", transparent: true, opacity: 0 }),
  );
  rain.frustumCulled = false;
  scene.add(rain);

  const flyGeo = new THREE.BufferGeometry();
  const FLIES = 46;
  const flySeed = Float32Array.from({ length: FLIES * 3 }, () => Math.random());
  flyGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(FLIES * 3), 3));
  const flies = new THREE.Points(
    flyGeo,
    new THREE.PointsMaterial({
      color: "#fff3a0",
      size: 0.13,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  flies.frustumCulled = false;
  scene.add(flies);

  const clouds = [-14, -2, 11].map((x, i) => {
    const g = new THREE.Group();
    for (const [dx, r] of [
      [-0.9, 0.7],
      [0, 1],
      [1, 0.75],
    ] as const) {
      const b = ball(r, mat("#ffffff", { opacity: 0.92 }), 1);
      b.castShadow = false;
      b.position.x = dx;
      b.scale.y = 0.6;
      g.add(b);
    }
    return put(g, x, -11 - i * 1.5, 0, 6.3 + i * 0.5);
  });

  /* ---- Pinned labels ------------------------------------------------------- */

  const v3 = new THREE.Vector3();
  const label = (cls: string, x: number, y: number, z: number) => {
    const el = document.createElement("div");
    el.className = "sa-label";
    const inner = document.createElement("div");
    inner.className = cls;
    el.appendChild(inner);
    overlay.appendChild(el);
    return { el, inner, x, y, z, text: "" };
  };
  const signs = {
    well: label("sa-sign", WELL.x, 2.25, WELL.z),
    stall: label("sa-sign", STALL.x + 0.6, 2.65, STALL.z),
    board: label("sa-orders", BOARD.x + 0.4, 1.95, BOARD.z),
  };
  const write = (l: (typeof signs)["well"], html: string) => {
    if (l.text === html) return;
    l.text = html;
    l.inner.innerHTML = html; // only ever our own strings and numbers
    l.el.hidden = html === "";
  };
  const wantsHtml = (wants: Partial<Record<ItemId, number>>) =>
    Object.entries(wants)
      .map(([k, n]) => {
        const has = farm.basket[k as ItemId] ?? 0;
        return `<span class="${has >= (n ?? 0) ? "ok" : ""}">${ITEM_ICON[k as ItemId]} ${Math.min(has, n ?? 0)}/${n}</span>`;
      })
      .join("");
  const float = (text: string, x: number, y: number, z: number, cls = "") => {
    const el = document.createElement("div");
    el.className = `sa-float ${cls}`;
    el.textContent = text;
    v3.set(x, y, z).project(camera);
    el.style.left = `${((v3.x + 1) / 2) * viewW}px`;
    el.style.top = `${((1 - v3.y) / 2) * viewH}px`;
    overlay.appendChild(el);
    window.setTimeout(() => el.remove(), 900);
  };

  /* ---- Reacting to the simulation ------------------------------------------- */

  let sellSum = 0;
  let sellAt = 0;
  const react = (events: FarmEvent[]) => {
    for (const e of events) {
      if ("plot" in e) {
        const p = plotAt(e.plot);
        const s = slots[e.plot]!;
        if (e.t === "plant") burst(p.x, 0.25, p.z, C.soil, 7, 1.8);
        else if (e.t === "water") {
          burst(p.x, 0.9, p.z, "#6cc4f5", 12, 0.8, 1.1);
          s.pop = 1;
        } else if (e.t === "ripe") s.pop = 1;
        else if (e.t === "harvest") {
          burst(p.x, 0.5, p.z, C.leaf, 10, 3);
          float(`+${e.n} ${ITEM_ICON[e.item]}`, p.x, 1.1, p.z);
        } else if (e.t === "shoo") float("Shoo! +2", p.x, 1.4, p.z, "gold");
        else if (e.t === "stolen") {
          burst(p.x, 0.5, p.z, "#2b2e3a", 8, 2);
          float("Eaten!", p.x, 1.2, p.z, "bad");
        }
      } else if (e.t === "sell") {
        sellSum += e.coins;
        sellAt = 0.28;
      } else if (e.t === "order") {
        float(`+${e.pay}`, BOARD.x, 2.2, BOARD.z, "gold");
        burst(BOARD.x, 1.4, BOARD.z, C.gold, 16, 3.4, 2);
      } else if (e.t === "egg") float("+1 🥚", e.x, 0.8, e.z);
      else if (e.t === "level") burst(farm.player.x, 1.4, farm.player.z, C.gold, 26, 4.4, 2.4);
      else if (e.t === "fair")
        for (const c of ["#ff5b4a", C.gold, "#4db4e6", "#6cc24a", "#b28dff"])
          burst(3.9, 1, -4.1, c, 22, 6.5, 3.4, 6);
      else if (e.t === "can-empty") float("Can is empty", farm.player.x, 1.9, farm.player.z, "bad");
      else if (e.t === "basket-full")
        float("Basket is full", farm.player.x, 1.9, farm.player.z, "bad");
      else if (e.t === "broke") float("Not enough coins", farm.player.x, 1.9, farm.player.z, "bad");
    }
  };

  /* ---- Per frame ------------------------------------------------------------- */

  const colA = new THREE.Color();
  const colB = new THREE.Color();
  const light = (time: number) => {
    const t = farm.dayT;
    let i = 0;
    while (i < SKY.length - 2 && t > SKY[i + 1]!.t) i++;
    const a = SKY[i]!;
    const b = SKY[i + 1]!;
    const k = Math.min(1, Math.max(0, (t - a.t) / (b.t - a.t)));
    const wet = farm.raining ? 0.45 : 0;
    sky.copy(colA.set(a.sky)).lerp(colB.set(b.sky), k);
    if (wet) sky.lerp(colB.set("#8fa3b5"), wet);
    sun.color.copy(colA.set(a.sun)).lerp(colB.set(b.sun), k);
    sun.intensity = (a.power + (b.power - a.power) * k) * (1 - wet * 0.55);
    hemi.intensity = a.fill + (b.fill - a.fill) * k;
    const ang = -0.9 + Math.min(t / 0.8, 1) * 1.8;
    sun.position.set(Math.sin(ang) * 13, 13, 8);
    const night =
      Math.max(0, Math.min(1, (t - DUSK) / 0.12)) * (t > 0.96 ? 1 - (t - 0.96) / 0.04 : 1);
    barn.glass.emissiveIntensity = night * 1.8;
    (flies.material as THREE.PointsMaterial).opacity = farm.raining ? 0 : night * 0.95;
    if (night > 0.01) {
      const pos = flyGeo.attributes["position"] as THREE.BufferAttribute;
      for (let n = 0; n < FLIES; n++) {
        const [r0, r1, r2] = [flySeed[n * 3]!, flySeed[n * 3 + 1]!, flySeed[n * 3 + 2]!];
        pos.setXYZ(
          n,
          (r0 - 0.5) * 20 + Math.sin(time * (0.3 + r1) + r2 * 9) * 1.2,
          0.5 + r1 * 1.9 + Math.sin(time + r0 * 20) * 0.3,
          (r2 - 0.5) * 14 + Math.cos(time * (0.25 + r0) + r1 * 9) * 1.2,
        );
      }
      pos.needsUpdate = true;
    }
  };

  const frame = (dt: number, time: number) => {
    light(time);
    const p = farm.player;

    // Farmer
    const moving = p.speed > 0.35;
    phase += p.speed * dt * 3.3;
    rig.root.position.set(p.x, 0, p.z);
    rig.root.rotation.y = p.heading;
    const carrying = farm.carried > 0;
    poseCharacter(rig, phase, moving, carrying, dt);
    basket.root.visible = carrying;
    basket.heap.scale.setScalar(0.55 + 0.75 * (farm.carried / farm.basketSize));
    can.visible = !carrying;
    if (p.busy > 0) rig.body.rotation.x = Math.sin((p.busy / 0.35) * Math.PI) * 0.28;
    else rig.body.rotation.x = 0;

    // Plots
    slots.forEach((s, i) => {
      const plot = farm.plots[i]!;
      const pos = plotAt(i);
      s.rise += ((plot.open ? 1 : 0) - s.rise) * Math.min(1, dt * 6);
      s.bed.root.visible = s.rise > 0.02;
      s.bed.root.scale.setScalar(0.3 + 0.7 * s.rise);
      if (plot.crop !== s.crop) {
        if (s.plant) scene.remove(s.plant.root);
        s.plant = plot.crop ? makePlant(plot.crop) : null;
        s.crop = plot.crop;
        s.grown = plot.t;
        if (s.plant) put(s.plant.root, pos.x, pos.z, (i * 1.7) % 6.28, 0.16);
      }
      const thirsty = farm.thirsty(plot);
      const wet = plot.crop !== null && !thirsty && plot.watered > 0 && plot.t < 1;
      if (wet !== s.wet) s.bed.setWet((s.wet = wet));
      s.pop = Math.max(0, s.pop - dt * 2.6);
      if (s.plant) {
        s.grown += (plot.t - s.grown) * Math.min(1, dt * 5);
        const k = 0.2 + 0.8 * Math.pow(s.grown, 0.8);
        const pop = 1 + Math.sin(s.pop * Math.PI) * 0.18;
        const sway = opts.reducedMotion ? 0 : Math.sin(time * 1.7 + pos.x + pos.z) * 0.035;
        s.plant.root.scale.set(k * pop, k * (2 - pop) * (thirsty ? 0.88 : 1), k * pop);
        s.plant.root.rotation.z = sway + (thirsty ? 0.06 : 0);
        s.plant.fruit.visible = s.grown > 0.66;
        s.plant.fruit.scale.setScalar(Math.max(0.01, Math.min(1, (s.grown - 0.62) / 0.34)));
      }
      const bob = Math.sin(time * 3 + i) * 0.07;
      s.drop.visible = thirsty;
      s.drop.position.y = 1.05 + bob;
      s.star.visible = farm.ripe(plot);
      s.star.position.y = (plot.crop === "sunflower" ? 1.75 : 1.2) + bob;
      s.star.rotation.y = time * 2.2;
    });

    // Yard
    coop.visible = farm.has("coop") > 0;
    hive.visible = farm.has("hive") > 0;
    scarecrow.visible = farm.has("scarecrow") > 0;
    trophy.visible = farm.won;
    trophy.rotation.y = time * 0.6;
    while (hens.length < farm.hens.length) {
      const h = makeHen(hens.length);
      scene.add(h.root);
      hens.push(h);
    }
    hens.forEach((h, i) => {
      const s = farm.hens[i]!;
      h.root.position.set(s.x, s.wait > 0 ? 0 : Math.abs(Math.sin(time * 12 + i)) * 0.04, s.z);
      h.root.rotation.y = s.heading;
      h.head.rotation.x = s.wait > 0.5 ? Math.max(0, Math.sin(time * 5 + i * 2)) * 0.9 : 0;
    });
    for (const e of farm.eggs)
      if (!eggs.has(e.id)) {
        const m = makeEgg();
        m.position.set(e.x, 0.11, e.z);
        scene.add(m);
        eggs.set(e.id, m);
      }
    for (const [id, m] of eggs)
      if (!farm.eggs.some((e) => e.id === id)) {
        scene.remove(m);
        eggs.delete(id);
      }
    bees.forEach((b, i) => {
      b.visible = farm.has("hive") > 0 && farm.dayT < DUSK && !farm.raining;
      const a = time * (0.7 + i * 0.13) + i * 1.3;
      b.position.set(
        Math.sin(a) * (1.4 + i * 0.5) + HIVE.x * 0.5,
        1 + Math.sin(time * 4 + i) * 0.2,
        Math.cos(a * 1.2) * 2.4 - 1,
      );
    });

    // Crow
    const c = farm.crow;
    crow.root.visible = c !== null;
    if (c) {
      const at = plotAt(c.plot);
      const k =
        c.state === "landing"
          ? 1 - Math.min(1, c.t / 1.4)
          : c.state === "leaving"
            ? Math.min(1, c.t / 1.6)
            : 0;
      const dir = c.state === "leaving" ? -1 : 1;
      crow.root.position.set(at.x + dir * k * 7, 0.85 + k * 5.5, at.z - k * 3);
      crow.root.rotation.y = c.state === "eating" ? time * 0.6 : dir > 0 ? -1.9 : -1.2;
      const flap = c.state === "eating" ? 0.9 : Math.sin(time * 26) * 0.9;
      crow.wings[0].rotation.z = flap;
      crow.wings[1].rotation.z = -flap;
      crow.root.rotation.x = c.state === "eating" ? Math.max(0, Math.sin(time * 9)) * 0.5 : 0;
    }

    // Particles
    for (let i = bits.length - 1; i >= 0; i--) {
      const b = bits[i]!;
      b.life += dt;
      b.v.y -= b.g * dt;
      b.m.position.addScaledVector(b.v, dt);
      b.m.scale.setScalar(Math.max(0.01, 1 - b.life / b.max));
      if (b.life >= b.max) {
        scene.remove(b.m);
        bits.splice(i, 1);
      }
    }
    const rm = rain.material as THREE.LineBasicMaterial;
    rm.opacity += ((farm.raining ? 0.65 : 0) - rm.opacity) * Math.min(1, dt * 2);
    rain.visible = rm.opacity > 0.02;
    if (rain.visible) {
      drops.forEach((d, i) => {
        d.y -= dt * 15;
        if (d.y < 0) d.y += 12;
        rainPos.set([d.x, d.y, d.z, d.x + 0.05, d.y + 0.38, d.z], i * 6);
      });
      rainGeo.attributes["position"]!.needsUpdate = true;
    }
    clouds.forEach((g, i) => {
      g.position.x += dt * (0.22 + i * 0.07);
      if (g.position.x > 19) g.position.x = -19;
    });

    // Camera
    const k = 1 - Math.exp(-4 * dt);
    camAt.x += (p.x * follow - camAt.x) * k;
    camAt.z += (0.3 + (p.z - 0.3) * follow * 0.7 - camAt.z) * k;
    camera.position.copy(camAt).addScaledVector(camDir, camDist);
    camera.lookAt(camAt);

    // Labels
    write(
      signs.well,
      `💧 <b>Well</b>${farm.can < farm.canSize ? `<i>${farm.can}/${farm.canSize}</i>` : ""}`,
    );
    write(signs.stall, `🪙 <b>Market</b>`);
    write(
      signs.board,
      [
        farm.fairOpen
          ? `<p class="fair"><b>County fair</b><em>1,000</em>${wantsHtml(FAIR)}</p>`
          : "",
        ...farm.orders.map(
          (o) =>
            `<p class="${o.left < 25 ? "late" : ""}"><b>${o.who}</b><em>${o.pay}</em>${wantsHtml(o.wants)}</p>`,
        ),
      ].join(""),
    );
    board.notes.forEach(
      (n, i) => (n.visible = farm.orders.length > i || (i === 0 && farm.fairOpen)),
    );
    for (const l of Object.values(signs)) {
      v3.set(l.x, l.y, l.z).project(camera);
      const half = l.inner.offsetWidth / 2 + 6;
      const x = Math.max(half, Math.min(viewW - half, ((v3.x + 1) / 2) * viewW));
      l.el.style.transform = `translate3d(${x}px, ${((1 - v3.y) / 2) * viewH}px, 0)`;
    }
    if (sellSum > 0 && (sellAt -= dt) <= 0) {
      float(`+${sellSum}`, STALL.x, 1.9, STALL.z, "gold");
      sellSum = 0;
    }
  };

  /* ---- Loop ---------------------------------------------------------------------- */

  let raf = 0;
  let last = 0;
  let acc = 0;
  let clock = 0;
  let paused = true;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.1, (now - last) / 1000 || 0);
    last = now;
    clock += dt;
    if (!paused) {
      acc += dt;
      while (acc >= STEP) {
        farm.step(STEP, cb.input());
        acc -= STEP;
      }
      const events = farm.drain();
      if (events.length) {
        react(events);
        cb.onEvents(events);
      }
    }
    frame(dt, clock);
    renderer.render(scene, camera);
  };

  return {
    farm,
    start() {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(loop);
    },
    setPaused(p) {
      paused = p;
      acc = 0;
    },
    resize(w, h) {
      viewW = w;
      viewH = h;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Wide screens see the whole farm; a phone held upright follows the farmer.
      const wide = w / h;
      camDist = wide > 1.5 ? 20.5 : wide > 1 ? 23 : 24;
      follow = wide > 1.5 ? 0.22 : wide > 1 ? 0.45 : 0.9;
      camera.updateProjectionMatrix();
    },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        if (o instanceof THREE.InstancedMesh) (o.material as THREE.Material).dispose();
      });
      [rain.material, flies.material].forEach((m) => (m as THREE.Material).dispose());
      barn.glass.dispose();
      bitGeo.dispose();
      disposeMaterials();
      renderer.dispose();
      overlay.replaceChildren();
    },
  };
}
