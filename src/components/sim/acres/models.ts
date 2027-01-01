import * as THREE from "three";
import { ball, box, cyl, mat } from "../shipit/models";
import type { CropId } from "./balance";

/* ==========================================================================
 * SUNNY ACRES — MODELS
 *
 * Same rule as Ship It Inc.: no model files. Everything is primitives with
 * flat shading, sharing that game's cached materials, so the two look like
 * they come from the same toy box.
 * ======================================================================== */

export const C = {
  grass: "#9ccc65",
  grassDeep: "#7fb54d",
  path: "#e6cf9f",
  soil: "#a8714a",
  soilWet: "#6f4630",
  bed: "#8a5a3a",
  locked: "#8fbf5a",
  wood: "#c98f5c",
  woodDark: "#8e5b37",
  barn: "#d9513c",
  barnDark: "#a93a2a",
  cream: "#fff3dc",
  roof: "#5b6475",
  stone: "#b9b6ae",
  water: "#4db4e6",
  gold: "#ffc93c",
  leaf: "#5fae4b",
  leafDark: "#3f8a3a",
} as const;

const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
  o.position.set(x, y, z);
  return o;
};
const cone = (r: number, h: number, color: string, seg = 6) => cyl(0.001, r, h, color, seg);

/* ---- Crops ---------------------------------------------------------------
 * Each plant is built fully grown; the world scales it up as it grows and only
 * shows `fruit` once it is nearly ripe.
 * ------------------------------------------------------------------------ */

export type Plant = { root: THREE.Group; fruit: THREE.Group };

export function makePlant(crop: CropId): Plant {
  const root = new THREE.Group();
  const fruit = new THREE.Group();
  root.add(fruit);
  const spots = [
    [-0.34, -0.34],
    [0.34, -0.32],
    [-0.32, 0.34],
    [0.35, 0.33],
    [0, 0.02],
  ] as const;

  if (crop === "wheat") {
    for (let i = 0; i < 9; i++) {
      const x = ((i % 3) - 1) * 0.36 + Math.sin(i * 7) * 0.05;
      const z = (Math.floor(i / 3) - 1) * 0.36 + Math.cos(i * 5) * 0.05;
      const stalk = at(cyl(0.018, 0.028, 0.6, "#c9b04a", 4), x, 0.3, z);
      stalk.rotation.z = Math.sin(i * 3) * 0.12;
      root.add(stalk);
      const ear = at(cyl(0.03, 0.065, 0.26, C.gold, 5), x - Math.sin(i * 3) * 0.04, 0.7, z);
      ear.rotation.z = Math.sin(i * 3) * 0.2;
      fruit.add(ear);
    }
  } else if (crop === "carrot") {
    for (const [x, z] of spots) {
      for (let k = 0; k < 4; k++) {
        const leaf = at(cone(0.05, 0.36, k % 2 ? C.leaf : C.leafDark, 4), x, 0.2, z);
        leaf.rotation.set(Math.cos(k * 1.6) * 0.5, 0, Math.sin(k * 1.6) * 0.5);
        root.add(leaf);
      }
      fruit.add(at(cyl(0.1, 0.07, 0.16, "#f28c33", 7), x, 0.05, z));
    }
  } else if (crop === "tomato") {
    for (const [x, z] of spots.slice(0, 4)) {
      root.add(at(cyl(0.018, 0.02, 0.8, C.wood, 4), x, 0.4, z));
      root.add(at(ball(0.2, C.leaf, 0), x, 0.3, z));
      root.add(at(ball(0.16, C.leafDark, 0), x + 0.04, 0.55, z));
      fruit.add(at(ball(0.085, "#e8452f", 1), x + 0.14, 0.36, z + 0.12));
      fruit.add(at(ball(0.08, "#e8452f", 1), x - 0.12, 0.52, z + 0.11));
      fruit.add(at(ball(0.07, "#f0693f", 1), x + 0.08, 0.64, z + 0.1));
    }
  } else if (crop === "sunflower") {
    for (const [x, z] of [spots[0], spots[1], spots[4]] as const) {
      const h = 1.05 + x * 0.25;
      root.add(at(cyl(0.03, 0.045, h, C.leafDark, 5), x, h / 2, z));
      const l = at(ball(0.13, C.leaf, 0), x + 0.13, h * 0.45, z);
      l.scale.set(1.2, 0.3, 0.7);
      root.add(l);
      const head = new THREE.Group();
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * Math.PI * 2;
        const petal = at(box(0.1, 0.17, 0.03, C.gold), Math.cos(a) * 0.2, Math.sin(a) * 0.2, 0);
        petal.rotation.z = a - Math.PI / 2;
        head.add(petal);
      }
      const eye = cyl(0.14, 0.14, 0.07, "#6b4226", 10);
      eye.rotation.x = Math.PI / 2;
      head.add(eye);
      head.rotation.x = -0.45;
      fruit.add(at(head, x, h + 0.06, z + 0.04));
    }
  } else {
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const leaf = at(
        ball(0.2, k % 2 ? C.leaf : C.leafDark, 0),
        Math.cos(a) * 0.42,
        0.1,
        Math.sin(a) * 0.42,
      );
      leaf.scale.y = 0.45;
      root.add(leaf);
    }
    const body = new THREE.Group();
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const rib = at(
        ball(0.22, k % 2 ? "#f08a24" : "#e97a17", 1),
        Math.cos(a) * 0.15,
        0.26,
        Math.sin(a) * 0.15,
      );
      rib.scale.set(0.85, 1.15, 0.85);
      body.add(rib);
    }
    body.add(at(cyl(0.035, 0.06, 0.18, C.leafDark, 5), 0, 0.55, 0));
    fruit.add(body);
  }
  return { root, fruit };
}

/* ---- Plot ---------------------------------------------------------------- */

export function makePlot() {
  const g = new THREE.Group();
  const bed = at(box(1.36, 0.16, 1.36, C.bed), 0, 0.02, 0);
  const soil = at(box(1.24, 0.14, 1.24, mat(C.soil)), 0, 0.06, 0);
  g.add(bed, soil);
  const rows: THREE.Mesh[] = [];
  for (let i = -1; i <= 1; i++) {
    const r = at(box(1.16, 0.06, 0.2, mat(C.soil)), 0, 0.15, i * 0.37);
    rows.push(r);
    g.add(r);
  }
  return {
    root: g,
    setWet(wet: boolean) {
      const m = mat(wet ? C.soilWet : C.soil);
      soil.material = m;
      rows.forEach((r) => (r.material = m));
    },
  };
}

/** A drop that hovers over anything thirsty. */
export function makeDrop() {
  const g = new THREE.Group();
  const m = mat("#3fa9f5", { emissive: "#1c7fd6", ei: 0.45, rough: 0.3 });
  g.add(ball(0.15, m, 1));
  const tip = at(cyl(0.001, 0.125, 0.24, m, 8), 0, 0.17, 0);
  g.add(tip);
  g.traverse((o) => (o.castShadow = false));
  return g;
}

/** The sparkle over anything ready to pick. */
export function makeSparkle() {
  const m = mat(C.gold, { emissive: "#ffb300", ei: 0.7, rough: 0.4 });
  const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), m);
  s.scale.set(0.75, 1.35, 0.75);
  return s;
}

/* ---- Buildings ------------------------------------------------------------ */

export function makeBarn() {
  const g = new THREE.Group();
  g.add(at(box(3.4, 1.9, 2.2, C.barn), 0, 0.95, 0));
  const roof = (side: number) => {
    const r = at(box(3.7, 0.14, 1.55, C.roof), 0, 2.32, side * 0.62);
    r.rotation.x = side * 0.68;
    return r;
  };
  g.add(roof(1), roof(-1));
  const gable = new THREE.Mesh(
    new THREE.ExtrudeGeometry(
      new THREE.Shape([
        new THREE.Vector2(-1.1, 0),
        new THREE.Vector2(1.1, 0),
        new THREE.Vector2(0, 0.9),
      ]),
      { depth: 3.36, bevelEnabled: false },
    ),
    mat(C.barn),
  );
  gable.rotation.y = Math.PI / 2;
  gable.position.set(-1.68, 1.88, 0);
  gable.castShadow = true;
  g.add(gable);
  // Doors with their white cross, and a loft window that lights up at night.
  for (const s of [-1, 1]) {
    g.add(at(box(0.62, 1.25, 0.06, C.barnDark), s * 0.33, 0.63, 1.12));
    const brace = at(box(0.07, 1.3, 0.04, C.cream), s * 0.33, 0.63, 1.16);
    brace.rotation.z = s * 0.43;
    g.add(brace);
  }
  g.add(at(box(1.42, 0.08, 0.08, C.cream), 0, 1.3, 1.14));
  for (const s of [-1, 1]) g.add(at(box(0.08, 1.3, 0.08, C.cream), s * 0.69, 0.65, 1.14));
  const glass = new THREE.MeshStandardMaterial({
    color: "#ffe9a8",
    emissive: "#ffc34d",
    emissiveIntensity: 0,
  });
  for (const s of [-1, 1]) {
    g.add(at(box(0.56, 0.56, 0.05, C.cream), s * 1.2, 1.2, 1.11));
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.42, 0.06), glass);
    g.add(at(w, s * 1.2, 1.2, 1.13));
  }
  // Silo
  g.add(at(cyl(0.62, 0.62, 2.7, "#dfe3e8", 14), 2.35, 1.35, 0));
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.64, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2),
    mat(C.barn),
  );
  cap.castShadow = true;
  g.add(at(cap, 2.35, 2.7, 0));
  for (const y of [0.7, 1.4, 2.1]) g.add(at(cyl(0.64, 0.64, 0.05, "#b9c0c9", 14), 2.35, y, 0));
  return { root: g, glass };
}

export function makeWell() {
  const g = new THREE.Group();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const s = at(
      box(0.36, 0.5, 0.2, i % 2 ? C.stone : "#a5a299"),
      Math.sin(a) * 0.56,
      0.25,
      Math.cos(a) * 0.56,
    );
    s.rotation.y = a;
    g.add(s);
  }
  g.add(at(cyl(0.48, 0.48, 0.05, mat(C.water, { rough: 0.15 }), 14), 0, 0.38, 0));
  for (const s of [-1, 1]) g.add(at(box(0.1, 1.5, 0.1, C.woodDark), s * 0.56, 0.75, 0));
  const beam = at(cyl(0.05, 0.05, 1.1, C.wood, 6), 0, 1.25, 0);
  beam.rotation.z = Math.PI / 2;
  g.add(beam);
  for (const s of [-1, 1]) {
    const r = at(box(1.4, 0.08, 0.68, C.barn), 0, 1.66, s * 0.26);
    r.rotation.x = s * 0.6;
    g.add(r);
  }
  g.add(at(cyl(0.13, 0.1, 0.2, C.wood, 8), 0, 0.86, 0));
  return g;
}

export function makeStall() {
  const g = new THREE.Group();
  g.add(at(box(0.9, 0.75, 1.9, C.wood), 0, 0.38, 0));
  g.add(at(box(1.05, 0.08, 2.05, C.cream), 0, 0.79, 0));
  for (const z of [-0.95, 0.95])
    for (const x of [-0.4, 0.4]) g.add(at(box(0.08, 2, 0.08, C.woodDark), x, 1, z));
  for (let i = 0; i < 6; i++) {
    const s = at(box(1.35, 0.07, 0.37, i % 2 ? C.cream : C.barn), -0.1, 2, (i - 2.5) * 0.37);
    s.rotation.z = 0.22;
    g.add(s);
  }
  const crate = (z: number, color: string, n: number) => {
    g.add(at(box(0.5, 0.16, 0.5, C.woodDark), -0.12, 0.9, z));
    for (let i = 0; i < n; i++)
      g.add(
        at(ball(0.1, color, 1), -0.24 + (i % 2) * 0.22, 1.02, z - 0.13 + Math.floor(i / 2) * 0.24),
      );
  };
  crate(-0.62, "#e8452f", 4);
  crate(0, "#f28c33", 4);
  crate(0.62, C.gold, 4);
  return g;
}

export function makeBoard() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) g.add(at(box(0.09, 1.35, 0.09, C.woodDark), 0, 0.68, s * 0.5));
  g.add(at(box(0.08, 0.85, 1.2, C.wood), 0, 1.05, 0));
  for (const s of [-1, 1]) {
    const r = at(box(0.3, 0.06, 0.74, C.barn), 0, 1.57, s * 0.32);
    r.rotation.x = s * 0.35;
    g.add(r);
  }
  const notes = [-0.3, 0.3].map((z, i) => {
    const n = at(box(0.02, 0.42, 0.36, i ? "#ffe89a" : "#fff"), -0.06, 1.05, z);
    n.rotation.x = i ? 0.06 : -0.05;
    g.add(n);
    return n;
  });
  return { root: g, notes };
}

export function makeCoop() {
  const g = new THREE.Group();
  for (const x of [-0.5, 0.5])
    for (const z of [-0.4, 0.4]) g.add(at(box(0.1, 0.4, 0.1, C.woodDark), x, 0.2, z));
  g.add(at(box(1.4, 0.9, 1.1, "#f4c95d"), 0, 0.85, 0));
  for (const s of [-1, 1]) {
    const r = at(box(1.6, 0.1, 0.86, C.barnDark), 0, 1.5, s * 0.33);
    r.rotation.x = s * 0.62;
    g.add(r);
  }
  g.add(at(box(0.4, 0.5, 0.05, "#5b3a24"), 0.1, 0.72, 0.56));
  const ramp = at(box(0.36, 0.05, 0.8, C.wood), 0.1, 0.24, 0.9);
  ramp.rotation.x = 0.55;
  g.add(ramp);
  return g;
}

export function makeHen(shade: number) {
  const g = new THREE.Group();
  const tone = ["#fffaf0", "#e0a468", "#8a5a3c"][shade % 3]!;
  const body = at(ball(0.2, tone, 1), 0, 0.24, 0);
  body.scale.set(0.85, 0.9, 1.15);
  const head = new THREE.Group();
  head.add(ball(0.11, tone, 1));
  head.add(at(box(0.03, 0.08, 0.1, "#e0402e"), 0, 0.12, 0));
  const beak = at(cone(0.035, 0.09, "#f6a623", 4), 0, 0, 0.13);
  beak.rotation.x = Math.PI / 2;
  head.add(beak);
  for (const s of [-1, 1]) head.add(at(box(0.02, 0.03, 0.02, "#22252e"), s * 0.08, 0.03, 0.07));
  g.add(body, at(head, 0, 0.44, 0.17));
  const tail = at(box(0.16, 0.2, 0.06, tone), 0, 0.36, -0.2);
  tail.rotation.x = -0.5;
  g.add(tail);
  for (const s of [-1, 1]) g.add(at(cyl(0.015, 0.015, 0.14, "#f6a623", 4), s * 0.07, 0.07, 0));
  return { root: g, head };
}

export function makeEgg() {
  const e = at(ball(0.1, "#fff6e6", 1), 0, 0.1, 0);
  e.scale.y = 1.3;
  return e;
}

export function makeScarecrow() {
  const g = new THREE.Group();
  g.add(at(box(0.08, 1.5, 0.08, C.woodDark), 0, 0.75, 0));
  g.add(at(box(1.15, 0.08, 0.08, C.woodDark), 0, 1.12, 0));
  g.add(at(box(0.44, 0.55, 0.24, "#4f7cc9"), 0, 0.98, 0));
  for (const s of [-1, 1]) {
    g.add(at(box(0.32, 0.17, 0.18, "#4f7cc9"), s * 0.34, 1.12, 0));
    g.add(at(cone(0.09, 0.2, C.gold, 5), s * 0.58, 1.1, 0));
  }
  g.add(at(ball(0.21, "#f2d7a0", 1), 0, 1.48, 0));
  g.add(...strawHat(0, 1.62));
  return g;
}

export function strawHat(x: number, y: number) {
  return [
    at(cyl(0.36, 0.4, 0.04, "#edc979", 14), x, y, 0),
    at(cyl(0.17, 0.22, 0.17, "#edc979", 12), x, y + 0.1, 0),
    at(cyl(0.222, 0.226, 0.05, C.barn, 12), x, y + 0.045, 0),
  ];
}

export function makeHive() {
  const g = new THREE.Group();
  for (const x of [-0.2, 0.2]) g.add(at(box(0.07, 0.3, 0.4, C.woodDark), x, 0.15, 0));
  [0.34, 0.37, 0.34, 0.26, 0.15].forEach((r, i) =>
    g.add(at(cyl(r * 0.94, r, 0.17, i % 2 ? "#f3b53f" : "#ffcf5e", 10), 0, 0.38 + i * 0.16, 0)),
  );
  g.add(at(cyl(0.07, 0.07, 0.04, "#5b3a24", 8), 0, 0.46, 0.34));
  (g.children.at(-1) as THREE.Object3D).rotation.x = Math.PI / 2;
  return g;
}

export function makeCrow() {
  const g = new THREE.Group();
  const ink = "#2b2e3a";
  const body = ball(0.17, ink, 1);
  body.scale.set(0.8, 0.85, 1.4);
  g.add(body, at(ball(0.11, ink, 1), 0, 0.14, 0.2));
  const beak = at(cone(0.04, 0.15, "#f6a623", 4), 0, 0.13, 0.36);
  beak.rotation.x = Math.PI / 2;
  g.add(beak);
  const wing = (s: number) => {
    const pivot = new THREE.Group();
    pivot.add(at(box(0.36, 0.03, 0.22, ink), s * 0.2, 0, 0));
    g.add(at(pivot, s * 0.1, 0.06, 0));
    return pivot;
  };
  return { root: g, wings: [wing(-1), wing(1)] as const };
}

export function makeFence(length: number) {
  const g = new THREE.Group();
  const n = Math.round(length / 1.1);
  for (let i = 0; i <= n; i++)
    g.add(at(box(0.11, 0.66, 0.11, C.cream), (i / n - 0.5) * length, 0.33, 0));
  for (const y of [0.24, 0.48]) g.add(at(box(length, 0.07, 0.05, C.cream), 0, y, 0));
  return g;
}

export function makeTrophy() {
  const g = new THREE.Group();
  g.add(at(cyl(0.36, 0.42, 0.3, C.stone, 10), 0, 0.15, 0));
  const gold = { emissive: "#c98a00", ei: 0.35, rough: 0.25, metal: 0.55 };
  for (let k = 0; k < 7; k++) {
    const a = (k / 7) * Math.PI * 2;
    const rib = at(
      ball(0.24, mat("#ffc93c", gold), 1),
      Math.cos(a) * 0.17,
      0.56,
      Math.sin(a) * 0.17,
    );
    rib.scale.set(0.85, 1.15, 0.85);
    g.add(rib);
  }
  g.add(at(cyl(0.035, 0.06, 0.2, C.leafDark, 5), 0, 0.88, 0));
  return g;
}

export function makeCan() {
  const g = new THREE.Group();
  const blue = "#3f9bd8";
  g.add(cyl(0.12, 0.14, 0.22, blue, 9));
  const spout = at(cyl(0.025, 0.04, 0.26, blue, 6), 0, 0.03, 0.2);
  spout.rotation.x = 0.95;
  g.add(spout);
  const h = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 5, 10, Math.PI), mat(blue));
  h.rotation.y = Math.PI / 2;
  g.add(at(h, 0, 0.1, -0.03));
  return g;
}

export function makeBasket() {
  const g = new THREE.Group();
  g.add(cyl(0.27, 0.2, 0.22, C.wood, 10));
  g.add(at(cyl(0.285, 0.285, 0.05, C.woodDark, 10), 0, 0.1, 0));
  const heap = at(ball(0.21, C.gold, 0), 0, 0.11, 0);
  heap.scale.y = 0.6;
  g.add(heap);
  return { root: g, heap };
}
