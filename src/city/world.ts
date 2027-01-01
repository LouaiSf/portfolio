import * as T from "three";
import { Kit, Town, rnd, sign } from "./build";
import { height, makeLand, makeSky, makeWater, shore, WATER } from "./land";
import type { PlaceId } from "@/data/site";

type V3 = [number, number, number];
export interface Place { id: PlaceId; at: V3; top: number; size: V3; cam: V3; look: V3; bot: V3 }

/** Where each place is, where the camera stands and where the robot waits. */
export const PLACES: Place[] = [
  { id: "about", at: [0, 0.1, 2.5], top: 3.3, size: [3.4, 3, 2.2], cam: [3.1, 2.7, 11], look: [0.2, 1.25, 3], bot: [1.15, 0.12, 4.55] },
  { id: "projects", at: [-6, 0, 11], top: 2.9, size: [7.6, 2.6, 7.6], cam: [-6, 1.8, 21.5], look: [-6.15, 1.2, 11], bot: [-7.85, 0.05, 15.9] },
  { id: "radiolo", at: [0, 0.1, -3.2], top: 4.3, size: [3.7, 3.8, 3.2], cam: [5.4, 3.7, 6.4], look: [0.1, 1.75, -2.6], bot: [1.95, 0.12, -0.9] },
  { id: "experience", at: [-15.8, 0, 1.6], top: 4.9, size: [6.4, 4.6, 5.6], cam: [-11.2, 5, 13.2], look: [-15.4, 1.9, 1.6], bot: [-12.35, 0.05, 4.3] },
  { id: "awards", at: [-6, 0.1, 3], top: 2.7, size: [3.7, 2.4, 3.6], cam: [-2.3, 3.1, 9.9], look: [-5.8, 1.05, 2.9], bot: [-4.2, 0.12, 4] },
  { id: "contact", at: [14.8, 0, 8.8], top: 4.7, size: [3, 4.4, 3], cam: [17.6, 2.6, 18.6], look: [14.6, 1.75, 8.8], bot: [15.7, 0.02, 10.9] },
  { id: "footlink", at: [6, 0.1, 3], top: 2.3, size: [3.8, 1.8, 3.6], cam: [9, 4.4, 11.4], look: [6, 0.5, 2.9], bot: [7.5, 0.12, 4.75] },
  { id: "street", at: [6, 0.1, 6.1], top: 1.2, size: [2.6, 0.9, 1.5], cam: [7.8, 2.5, 11.6], look: [6, 0.35, 6.1], bot: [7.55, 0.12, 6.9] },
  { id: "shop", at: [5, 0.1, -2], top: 3, size: [1.9, 2.6, 2], cam: [6.9, 2.8, 5.2], look: [5, 1, -2], bot: [6.2, 0.12, -0.95] },
  { id: "voya", at: [14.4, 5.6, -2], top: 2.1, size: [3, 4.2, 3], cam: [18, 6.2, 9], look: [14.4, 5.1, -2], bot: [15.9, 4.3, -0.6] },
  { id: "radio", at: [-4.5, 3.9, -14.4], top: 4.6, size: [1.8, 4.4, 1.8], cam: [-1.2, 7.4, -3.6], look: [-4.5, 5.8, -14.4], bot: [-3.1, 3.75, -13.3] },
];

/** Quarter turns that line the kit's corner and T pieces up with our streets. */
const CORNER = [0, 1, 3, 2], TEE = [0, 2, 3, 1];

const C = { ink: "#2b1d3d", white: "#fbf5ea", stone: "#e4d3bd", coral: "#f2603e", sun: "#ffb52e", teal: "#1d9a94", deep: "#1c5f6e", steel: "#a9b4bd", wood: "#a4623c", red: "#d9402f", glass: "#31506b", warm: "#ffbf63" };
const P = Math.PI;

export interface World { group: T.Group; tick(dt: number, t: number): void; cards: T.Group[]; ring: T.Group; spin: { a: number; to: number; open: number }; cheer(): void; hits: T.Object3D[] }

export function buildWorld(models: Map<string, T.Mesh>, pics: T.Texture[], font: string, low: boolean): World {
  const group = new T.Group(), ticks: ((dt: number, t: number) => void)[] = [];
  const add = <O extends T.Object3D>(o: O, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); group.add(o); return o; };
  const water = makeWater();
  group.add(makeSky(), water.mesh, makeLand());
  ticks.push((_, t) => (water.u.t.value = t));

  const town = new Town(models), k = new Kit();

  /* Streets */
  for (let x = -9; x <= 9; x += 2) for (const z of [-6, 0, 6]) {
    const cross = (x + 9) % 6 === 0;
    if (!cross) { town.put(x === 1 && z === 6 || x === -5 && z === 6 || x === 1 && z === 0 ? "road_straight_crossing" : "road_straight", x, 0, z, P / 2); continue; }
    const edgeX = Math.abs(x) === 9, edgeZ = Math.abs(z) === 6;
    if (edgeX && edgeZ) town.put("road_corner_curved", x, 0, z, x < 0 ? (z < 0 ? P / 2 * CORNER[0] : P / 2 * CORNER[1]) : z < 0 ? P / 2 * CORNER[2] : P / 2 * CORNER[3]);
    else if (edgeX || edgeZ) town.put("road_tsplit", x, 0, z, P / 2 * (edgeX ? (x < 0 ? TEE[0] : TEE[1]) : z < 0 ? TEE[2] : TEE[3]));
    else town.put("road_junction", x, 0, z);
  }
  for (const x of [-9, -3, 3, 9]) for (const z of [-4, -2, 2, 4]) town.put("road_straight", x, 0, z, 0);

  /* Ordinary buildings. Front is +z. */
  const B = (n: string, x: number, z: number, ry = 0) => town.put("building_" + n, x, 0, z, ry, 1, 0.5);
  B("D", -7, -4, P); B("H", -5, -4, P); B("E", -7, -2); B("B", -5, -2);
  B("C", 7, -4, P); B("F", 5, -4, P); B("G", 7, -2); B("A", 5, -2);
  ["G", "C", "F", "D", "E", "H", "B", "F", "C", "G"].forEach((n, i) => i !== 4 && i !== 7 && B(n, -9 + i * 2, -8));
  [["F", -4], ["D", -2]].forEach(([n, z]) => B(n as string, -11, z as number, P / 2));
  [["E", -4], ["H", -2], ["G", 2], ["C", 4]].forEach(([n, z]) => B(n as string, 11, z as number, -P / 2));
  for (const [x, z] of [[-1, -8], [5, -8], [-11, 2], [-11, 4], [-11, 0], [11, 0]]) town.put("base", x, 0, z);
  for (const [x, z] of [[-1, -4], [1, -4], [-1, -2], [1, -2], [-7, 2], [-5, 2], [-7, 4], [-5, 4], [-1, 2], [1, 2], [-1, 4], [1, 4], [5, 2], [7, 2], [5, 4], [7, 4]]) town.put("base", x, 0, z);
  // street furniture
  for (const [x, z, r] of [[-1.9, 4.95, 0], [1.95, 4.95, 0], [-7.9, 4.95, 0], [-4.05, 1.05, P], [4.05, 1.05, P], [7.95, 1.05, P], [-4.05, -4.9, P], [1.9, -1.05, 0], [-1.9, -1.05, 0], [10.2, 1.1, -P / 2], [-10.2, 1.1, P / 2], [-10.2, 4.9, P / 2], [10.2, -5, -P / 2]] as V3[]) {
    town.put("streetlight", x, 0.1, z, r, 1.15);
  }
  for (const [x, z, r] of [[-2, 1.05, P / 2], [4.05, 4.9, 0], [-4, -1.05, 0], [2.02, -5, P]] as V3[]) town.put("trafficlight_A", x, 0.1, z, r, 1.1);
  for (const [x, z, r] of [[-1.35, 4.6, 0], [-7.3, 4.75, 0], [-1, 10.3, P], [1.4, 10.3, P], [3.8, 9.8, P], [8.6, 8.4, 0.4]] as V3[]) town.put("bench", x, height(x, z) + (z < 6 ? 0.1 : 0), z, r, 1.4);
  town.put("firehydrant", -1.85, 0.1, 3.6); town.put("firehydrant", 7.9, 0.1, -1.1); town.put("dumpster", 11.3, 0.1, 0.4, -P / 2); town.put("box_A", 4.35, 0.1, -1.15, 0.3); town.put("box_B", 4.55, 0.1, -0.98, 0.8); town.put("box_A", 4.4, 0.28, -1.15, 0.9, 0.8);
  town.put("car_taxi", 1.6, 0.17, -6.55, P / 2); town.put("car_hatchback", -11.1, 0.17, 2.3, 0.1); town.put("car_sedan", -11.1, 0.17, 3.9, -0.08);

  /* Trees */
  const tree = (x: number, z: number, s = 1, tone = rnd()) => {
    const y = height(x, z) + (Math.abs(x) < 12 && Math.abs(z) < 7 ? 0.1 : 0);
    k.place(x, y, z, rnd() * 6);
    k.cyl(0.05 * s, 0.08 * s, 0.6 * s, "#7c4c35", 0, 0.28 * s, 0, { n: 9 });
    const c = new T.Color(tone < 0.16 ? "#e88a3c" : tone < 0.28 ? "#edb544" : "#6f9f45").lerp(new T.Color("#3f7f4f"), tone > 0.28 ? rnd() * 0.8 : 0);
    const lite = c.clone().lerp(new T.Color("#ffd36b"), 0.28);
    if (tone > 0.72) { for (let i = 0; i < 3; i++) k.add(new T.ConeGeometry((0.42 - i * 0.1) * s, 0.55 * s, 14), i === 2 ? lite : c, 0, (0.72 + i * 0.3) * s, 0); return; }
    k.add(new T.IcosahedronGeometry(0.4 * s, 3), c, 0, 0.82 * s, 0, { s: [1, 0.92, 1] });
    k.add(new T.IcosahedronGeometry(0.28 * s, 3), c, 0.24 * s, 0.68 * s, 0.1 * s);
    k.add(new T.IcosahedronGeometry(0.27 * s, 3), lite, -0.12 * s, 1.1 * s, 0.1 * s);
  };
  const far = (x: number, z: number) => PLACES.every((p) => p.id === "voya" || Math.hypot(x - p.at[0], z - p.at[2]) > Math.max(p.size[0], p.size[2]) * 0.62 && Math.hypot(x - p.bot[0], z - p.bot[2]) > 1.5 && !(p.id === "radio" && z > -14.2 && Math.abs(x - p.at[0] - 1) < 2.3));
  for (let i = 0, n = 0; i < 900 && n < 120; i++) {
    const x = -20 + rnd() * 39, z = -19 + rnd() * 32;
    if (shore(x, z) > -2 || (Math.abs(x) < 12.3 && z > -9.4 && z < 7.3) || (x < -9 && z > -1.5 && z < 7) || !far(x, z) || (z > 7 && rnd() < 0.55)) continue;
    tree(x, z, 0.85 + rnd() * 0.75); n++;
  }
  for (const [x, z, s] of [[-1.75, 1.5, 1], [-7.7, 1.45, 0.9], [-1.7, -4.7, 1.05], [1.75, -4.7, 1], [-1, -8, 1.3], [5, -8, 1.4], [4.35, 4.75, 0.7]] as V3[]) tree(x, z, s, 0.3 + rnd() * 0.35);
  // rocks on the shore
  for (let i = 0; i < 70; i++) {
    const a = rnd() * 7, x = Math.cos(a) * 24, z = Math.sin(a) * 20 - 2; let f = 1;
    while (f > 0.1 && shore(x * f, z * f) > 0.35) f -= 0.01;
    const g = new T.IcosahedronGeometry(0.16 + rnd() * 0.34, 1), p = g.attributes.position;
    for (let j = 0; j < p.count; j++) p.setY(j, p.getY(j) * 0.7);
    k.place(x * f, WATER + 0.02, z * f, a).add(g, rnd() < 0.5 ? "#b9a08d" : "#9c8a86");
  }

  /* Promenade and paths */
  k.place().box(17.5, 0.14, 1.5, C.stone, 2.3, 0.02, 8, { r: 0.06 }).box(2, 0.13, 5.2, C.stone, -6, 0.02, 9, { r: 0.06 }).box(2, 0.14, 7.5, C.stone, -11.6, 0.0, 1.6, { r: 0.05, ry: P / 2 });
  for (let x = -1.6; x < 11.2; x += 0.8) k.cyl(0.03, 0.03, 0.34, C.white, x, 0.24, 8.68, { n: 8 });
  k.box(12.6, 0.04, 0.04, C.white, 4.5, 0.4, 8.68, { r: 0 });

  /* Studio, the home of Louai and Bit */
  k.place(0, 0.1, 2.35);
  k.box(3.1, 0.12, 2, C.stone, 0, 0.05, 0).box(2.9, 1.15, 1.7, C.white, 0, 0.66, 0, { r: 0.1 }).box(2.1, 1.05, 1.5, C.teal, -0.35, 1.76, -0.05, { r: 0.1 });
  k.box(3.05, 0.1, 1.85, C.ink, 0, 1.25, 0).box(2.25, 0.1, 1.65, C.ink, -0.35, 2.3, -0.05);
  for (let i = 0; i < 4; i++) k.box(0.4, 0.72, 0.06, C.warm, -1.12 + i * 0.47, 0.6, 0.85, { r: 0.03, glow: true }).box(0.46, 0.78, 0.05, C.ink, -1.12 + i * 0.47, 0.6, 0.835, { r: 0.03 });
  k.box(0.44, 0.86, 0.08, C.coral, 1.05, 0.52, 0.85).ball(0.03, C.sun, 0.92, 0.5, 0.91);
  k.box(1.5, 0.55, 0.06, C.warm, -0.4, 1.78, 0.71, { r: 0.04, glow: true }).box(1.58, 0.63, 0.05, C.ink, -0.4, 1.78, 0.695, { r: 0.04 });
  for (const x of [-0.9, -0.4, 0.1]) k.box(0.035, 0.56, 0.07, C.ink, x, 1.78, 0.72, { r: 0 });
  // someone is working late
  k.box(0.42, 0.26, 0.03, "#5b3a63", -0.62, 1.68, 0.752, { r: 0.01 }).ball(0.07, "#5b3a63", -0.14, 1.83, 0.752, { s: [1, 1, 0.2] }).box(0.2, 0.22, 0.02, "#5b3a63", -0.14, 1.63, 0.752, { r: 0.01 });
  k.box(0.9, 0.05, 1.3, C.wood, 1, 1.33, 0.05, { r: 0.02 }).cyl(0.02, 0.02, 0.7, C.ink, 1.05, 1.66, 0.1, { n: 8 }).add(new T.ConeGeometry(0.5, 0.24, 18), C.coral, 1.05, 2.02, 0.1).box(0.3, 0.16, 0.3, C.white, 0.8, 1.42, 0.35).box(0.3, 0.16, 0.3, C.white, 1.3, 1.42, -0.1);
  k.cyl(0.03, 0.03, 0.75, C.steel, -1.05, 2.7, -0.35, { n: 8 }).add(new T.SphereGeometry(0.3, 22, 10, 0, 7, 0, 1.15), C.white, -0.3, 2.45, -0.3, { rx: 0.9, s: [1, 0.9, 1] }).box(0.55, 0.03, 0.4, C.glass, 0.3, 2.45, -0.3, { rx: 0.5, r: 0.01 }).box(0.55, 0.03, 0.4, C.glass, 0.3, 2.45, 0.2, { rx: 0.5, r: 0.01 });
  k.ball(0.06, C.coral, -1.05, 3.1, -0.35, { glow: true });
  for (const x of [-1.7, 1.55]) k.cyl(0.14, 0.1, 0.2, C.coral, x, 0.2, 0.95).ball(0.19, "#5c9a4c", x, 0.42, 0.95);
  const name = sign(1.5, 0.3, (c, w, h) => { c.fillStyle = C.ink; c.font = `800 ${h * 0.78}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Louai's studio", w / 2, h * 0.53); });
  add(name, -0.42, 1.24, 3.225);
  k.box(1.7, 0.34, 0.07, C.sun, -0.42, 1.14, 0.83, { r: 0.05 });
  // square with a small fountain
  k.place(-0.55, 0.1, 4.35).cyl(0.48, 0.52, 0.16, C.stone, 0, 0.07, 0, { n: 36 }).cyl(0.4, 0.4, 0.02, "#58cfc6", 0, 0.16, 0, { n: 36 }).cyl(0.05, 0.09, 0.34, C.stone, 0, 0.26, 0).cyl(0.18, 0.08, 0.07, C.stone, 0, 0.44, 0);

  /* Hospital */
  k.place(0, 0.1, -3.2);
  k.box(3.5, 0.1, 2.9, C.stone, 0, 0.04, 0.1).box(3.2, 1.6, 2, C.white, 0, 0.88, -0.15, { r: 0.1 }).box(1.7, 3.3, 1.7, C.white, -0.45, 1.75, -0.25, { r: 0.12 });
  k.box(3.28, 0.1, 2.08, C.teal, 0, 1.7, -0.15).box(1.8, 0.12, 1.8, C.teal, -0.45, 3.42, -0.25);
  for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) k.box(0.34, 0.36, 0.05, (i + j) % 2 ? C.warm : C.glass, 0.72 + i * 0.5, 0.62 + j * 0.62, 0.86, { r: 0.02, glow: !!((i + j) % 2) });
  for (let j = 0; j < 5; j++) for (let i = 0; i < 2; i++) { const on = (i * 3 + j * 2) % 3 !== 1; k.box(0.05, 0.34, 0.36, on ? C.warm : C.glass, 0.41, 2.05 + (j % 2) * 0.62, -0.6 + i * 0.62, { r: 0.02, glow: on }); }
  k.box(1, 0.1, 0.8, C.teal, -0.45, 0.86, 1.05).cyl(0.03, 0.03, 0.8, C.white, -0.88, 0.45, 1.36, { n: 8 }).cyl(0.03, 0.03, 0.8, C.white, -0.02, 0.45, 1.36, { n: 8 }).box(0.6, 0.66, 0.05, C.warm, -0.45, 0.45, 0.86, { r: 0.02, glow: true }).box(0.03, 0.66, 0.06, C.ink, -0.45, 0.45, 0.865, { r: 0 });
  k.box(0.17, 0.6, 0.1, C.red, 1, 2.2, 0.55, { r: 0.03 }).box(0.6, 0.17, 0.1, C.red, 1, 2.2, 0.55, { r: 0.03 }).cyl(0.03, 0.03, 0.3, C.steel, 1, 1.85, 0.55, { n: 8 });
  k.cyl(0.62, 0.62, 0.04, C.ink, -0.45, 3.5, -0.25, { n: 36 }).ring(0.5, 0.025, C.white, -0.45, 3.53, -0.25, { rx: P / 2 }).box(0.06, 0.02, 0.42, C.white, -0.58, 3.53, -0.25, { r: 0 }).box(0.06, 0.02, 0.42, C.white, -0.32, 3.53, -0.25, { r: 0 }).box(0.24, 0.02, 0.06, C.white, -0.45, 3.53, -0.25, { r: 0 });
  // ambulance
  k.place(1.1, 0.1, -1.55, -0.12).box(0.85, 0.44, 0.42, C.white, 0.05, 0.36, 0, { r: 0.07 }).box(0.3, 0.3, 0.4, C.white, 0.55, 0.28, 0, { r: 0.07 }).box(0.03, 0.16, 0.34, C.glass, 0.66, 0.36, 0, { r: 0.01, rz: 0.15 }).box(0.9, 0.07, 0.43, C.red, 0.05, 0.28, 0, { r: 0.01 }).box(0.16, 0.07, 0.12, C.red, 0.1, 0.61, 0, { glow: true }).box(0.2, 0.05, 0.02, C.red, 0, 0.44, 0.212, { r: 0 }).box(0.05, 0.2, 0.02, C.red, 0, 0.44, 0.212, { r: 0 });
  for (const x of [-0.22, 0.5]) for (const z of [-0.2, 0.2]) k.cyl(0.09, 0.09, 0.08, C.ink, x, 0.12, z, { rx: P / 2, n: 16 });
  // the light box that reads a scan
  const xray = sign(1.12, 1.4, (c, w, h) => {
    c.fillStyle = "#0d2b45"; c.fillRect(0, 0, w, h); c.strokeStyle = "#a9e6ff"; c.lineCap = "round"; c.shadowColor = "#7fd6ff"; c.shadowBlur = 18;
    c.lineWidth = 24; c.beginPath(); c.moveTo(w / 2, h * 0.08); c.lineTo(w / 2, h * 0.92); c.stroke();
    for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { c.globalAlpha = 0.85 - i * 0.05; c.lineWidth = 13; c.beginPath(); c.moveTo(w / 2, h * (0.18 + i * 0.09)); c.bezierCurveTo(w / 2 + s * w * 0.3, h * (0.1 + i * 0.09), w / 2 + s * w * (0.44 - Math.abs(i - 3.5) * 0.012), h * (0.22 + i * 0.09), w / 2 + s * w * 0.27, h * (0.3 + i * 0.09)); c.stroke(); }
    c.globalAlpha = 1; c.lineWidth = 15; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(w / 2, h * 0.12); c.quadraticCurveTo(w / 2 + s * w * 0.2, h * 0.05, w / 2 + s * w * 0.42, h * 0.13); c.stroke(); }
  }, 1.25);
  add(xray, -0.45, 2.55, -2.465);
  k.place(0, 0.1, -3.2).box(1.24, 1.52, 0.06, C.ink, -0.45, 2.45, 0.69, { r: 0.04 });
  const scan = new T.Mesh(new T.PlaneGeometry(1.1, 0.045), new T.MeshBasicMaterial({ color: new T.Color("#ffc861").multiplyScalar(2.4) }));
  const found = new T.Mesh(new T.RingGeometry(0.11, 0.135, 28), new T.MeshBasicMaterial({ color: new T.Color("#ff6a45").multiplyScalar(1.8), transparent: true }));
  add(scan, -0.45, 2.5, -2.455); add(found, -0.18, 2.72, -2.452);
  ticks.push((_, t) => { const u = (t * 0.28) % 1; scan.position.y = 3.2 - u * 1.3; (found.material as T.MeshBasicMaterial).opacity = u > 0.38 ? Math.min(1, (u - 0.38) * 8) * (u > 0.9 ? (1 - u) * 10 : 1) : 0; });

  /* Cement works */
  const cx = -15.8, cz = 1.6;
  k.place(cx, 0, cz).box(6.3, 0.16, 5.2, "#cdbba6", 0.1, 0.02, 0.1, { r: 0.07 });
  for (const [x, z] of [[-2.2, -1.5], [-0.95, -1.5]]) {
    k.cyl(0.58, 0.58, 2.7, C.white, x, 1.45, z, { n: 36 }).cyl(0.14, 0.62, 0.42, C.steel, x, 3, z, { n: 36 });
    for (const y of [0.55, 1.4, 2.25]) k.ring(0.585, 0.025, C.steel, x, y, z, { rx: P / 2 });
  }
  k.box(1.5, 0.08, 0.3, C.sun, -1.55, 3.28, -1.5, { r: 0.02 });
  // heating tower
  for (let i = 0; i < 4; i++) { k.box(1.35, 0.08, 1.35, C.steel, 2.1, 1.1 + i * 0.95, -1.35, { r: 0.02 }); k.cyl(0.27, 0.27, 0.42, C.coral, 1.95, 1.58 + i * 0.95, -1.4).cyl(0.27, 0.05, 0.34, C.coral, 1.95, 1.3 + i * 0.95, -1.4); }
  for (const x of [1.5, 2.7]) for (const z of [-1.95, -0.75]) k.box(0.1, 4, 0.1, C.deep, x, 2, z, { r: 0.02 });
  k.cyl(0.15, 0.2, 4.7, C.white, 3, 2.35, 0.1).cyl(0.16, 0.165, 0.4, C.red, 3, 4.2, 0.1);
  // kiln on rollers
  for (const x of [-0.9, 0.75]) k.box(0.34, 0.5, 0.8, "#8e8490", x, 0.3, 1.95, { r: 0.04 });
  const kiln = new Kit().cyl(0.33, 0.33, 3.1, C.coral, 0, 0, 0, { n: 36 }).cyl(0.39, 0.39, 0.16, C.ink, 0, 0.85, 0, { n: 36 }).cyl(0.39, 0.39, 0.16, C.ink, 0, -0.85, 0, { n: 36 }).box(0.1, 3, 0.02, C.sun, 0, 0, 0.33, { r: 0 }).cyl(0.26, 0.26, 0.02, "#ff7a2e", 0, -1.56, 0, { glow: true }).done();
  const kg = add(new T.Group(), cx - 0.1, 0.92, cz + 1.95); kg.rotation.z = P / 2 - 0.05; kg.add(kiln);
  ticks.push((dt) => (kiln.rotation.y += dt * 0.7));
  // bucket elevator, open so you can see the buckets
  const ex = 0.45, ez = 0.25;
  k.place(cx, 0, cz);
  for (const x of [-0.5, 0.5]) for (const z of [-0.3, 0.3]) k.box(0.09, 3.9, 0.09, C.sun, ex + x, 1.95, ez + z, { r: 0.02 });
  k.box(1.25, 0.34, 0.85, C.sun, ex, 3.95, ez, { r: 0.06 }).box(1.25, 0.36, 0.85, C.deep, ex, 0.26, ez, { r: 0.05 }).cyl(0.24, 0.24, 0.5, C.ink, ex, 3.55, ez, { rx: P / 2 });
  for (const y of [1.3, 2.5]) for (const z of [-0.3, 0.3]) k.box(1.05, 0.06, 0.06, C.sun, ex, y, ez + z, { r: 0.01 });
  k.box(0.5, 0.06, 2.1, C.deep, ex - 1.1, 3.1, ez - 0.95, { rx: 0.18, r: 0.02 });
  k.add(new T.ConeGeometry(0.75, 0.7, 20), "#7c6c6a", -2.3, 0.4, 0.5).add(new T.ConeGeometry(0.5, 0.46, 18), "#8d7a73", -1.6, 0.3, 0.9);
  const buckets = Array.from({ length: 12 }, (_, i) => {
    const b = new Kit().add(new T.CylinderGeometry(0.19, 0.12, 0.2, 4), i === 4 ? C.red : C.steel, 0, 0, 0, { ry: P / 4, s: [1, 1, 1.25] }).ball(0.12, "#6d5f5f", 0, 0.08, 0, { s: [1, 0.5, 1.2] }).done();
    return add(b);
  });
  ticks.push((_, t) => buckets.forEach((b, i) => {
    const u = ((i / 12 + t * 0.035) % 1) * 2, up = u < 1, v = up ? u : 2 - u;
    b.position.set(cx + ex + (up ? -0.24 : 0.24), 0.5 + v * 3, cz + ez); b.rotation.z = up ? 0 : P;
  }));
  // camera watching the buckets
  k.cyl(0.04, 0.05, 1.9, C.ink, 2.05, 0.95, 1.15, { n: 10 }).box(0.38, 0.22, 0.22, C.white, 1.95, 1.95, 1.05, { ry: 0.62, rz: 0.1 }).cyl(0.07, 0.07, 0.08, "#62d8ff", 1.77, 1.95, 0.92, { rz: P / 2, ry: 0.62, glow: true });
  const beam = new T.Mesh(new T.ConeGeometry(0.55, 1.3, 4, 1, true), new T.MeshBasicMaterial({ color: "#7fe0ff", transparent: true, opacity: 0.2, side: T.DoubleSide, depthWrite: false }));
  beam.position.set(cx + 1.25, 1.98, cz + 0.62); beam.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(0.84, 0, 0.5).normalize()); group.add(beam);
  ticks.push((_, t) => ((beam.material as T.MeshBasicMaterial).opacity = 0.17 + Math.sin(t * 3) * 0.06));
  const board = sign(1.7, 0.42, (c, w, h) => { c.fillStyle = C.ink; c.font = `800 ${h * 0.56}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("Cement works", w / 2, h * 0.54); });
  add(board, cx + 1.9, 0.72, cz + 2.64); k.box(1.8, 0.46, 0.06, C.sun, 1.9, 0.72, 2.6, { r: 0.05 }).cyl(0.03, 0.03, 0.6, C.ink, 1.3, 0.3, 2.58, { n: 8 }).cyl(0.03, 0.03, 0.6, C.ink, 2.5, 0.3, 2.58, { n: 8 });
  const puffs = Array.from({ length: 7 }, () => add(new T.Mesh(new T.IcosahedronGeometry(0.3, 3), new T.MeshStandardMaterial({ color: "#fff3e4", transparent: true, roughness: 1, emissive: "#f7a98b", emissiveIntensity: 0.25 }))));
  ticks.push((_, t) => puffs.forEach((p, i) => { const u = (t * 0.07 + i / 7) % 1; p.position.set(cx + 3 - u * 1.9 + Math.sin(i * 9) * 0.15, 4.75 + u * 2.7, cz + 0.1 - u * 0.5); p.scale.setScalar(0.35 + u * 1.9); (p.material as T.MeshStandardMaterial).opacity = Math.sin(Math.min(1, u * 1.25) * P) * 0.7; }));

  /* Awards square */
  k.place(-6, 0.1, 3).cyl(1.72, 1.78, 0.1, C.stone, 0, 0.06, 0, { n: 60 }).ring(1.5, 0.03, C.coral, 0, 0.115, 0, { rx: P / 2 });
  const cup = (x: number, y: number, z: number, s: number) => {
    const g = new T.LatheGeometry([[0, 0], [0.3, 0], [0.3, 0.07], [0.1, 0.13], [0.06, 0.32], [0.12, 0.4], [0.3, 0.56], [0.37, 0.95], [0.34, 0.95], [0.27, 0.6], [0, 0.5]].map(([a, b]) => new T.Vector2(a * s, b * s)), 36);
    const m = new T.MeshStandardMaterial({ color: "#ffc02e", metalness: 0.45, roughness: 0.25, emissive: "#8a4300", emissiveIntensity: 0.35, side: T.DoubleSide });
    const q = add(new T.Group(), -6 + x, 0.1 + y, 3 + z);
    const add2 = (geo: T.BufferGeometry, px = 0, py = 0, rz = 0) => { const o = new T.Mesh(geo, m); o.position.set(px, py, 0); o.rotation.z = rz; o.castShadow = true; q.add(o); };
    add2(g); for (const d of [-1, 1]) add2(new T.TorusGeometry(0.15 * s, 0.035 * s, 10, 24, P * 1.1), d * 0.34 * s, 0.74 * s, d > 0 ? -P * 0.55 : P * 0.45);
    ticks.push((dt) => (q.rotation.y += dt * 0.35));
  };
  for (const [x, z, h, c, n, s] of [[0, -0.35, 1.05, C.coral, "EXAI", 1.2], [-1.02, 0, 0.72, C.teal, "SynapsON", 0.95], [1.02, 0, 0.72, C.teal, "Odyssea", 0.95]] as [number, number, number, string, string, number][]) {
    k.box(0.96, h, 0.96, c, x, 0.1 + h / 2, z, { r: 0.07 }).box(1.02, 0.07, 1.02, C.white, x, 0.12 + h, z);
    cup(x, 0.155 + h, z, s);
    add(sign(0.84, 0.36, (g, w, hh) => { g.fillStyle = "#fff"; g.textAlign = "center"; g.font = `800 ${hh * 0.52}px ${font}`; g.fillText("1st", w / 2, hh * 0.45); g.font = `700 ${hh * 0.36}px ${font}`; g.fillText(n, w / 2, hh * 0.86); }), -6 + x, 0.2 + h * 0.56, 3 + z + 0.486);
  }
  const bits = new T.InstancedMesh(new T.PlaneGeometry(0.07, 0.11), new T.MeshBasicMaterial({ side: T.DoubleSide }), 160), bv = Array.from({ length: 160 }, () => ({ p: new T.Vector3(0, -50, 0), v: new T.Vector3(), r: rnd() * 7 }));
  bits.frustumCulled = false; bits.visible = false; group.add(bits);
  bv.forEach((_, i) => bits.setColorAt(i, new T.Color([C.coral, C.sun, C.teal, "#ff9db0", "#fff"][i % 5])));
  let party = 0;
  const cheer = () => { party = 6; bits.visible = true; bv.forEach((b, i) => { const s = i % 2 ? 1 : -1; b.p.set(-6 + s * 1.6, 0.4, 3.8); b.v.set(-s * (0.4 + Math.random() * 2), 4.2 + Math.random() * 3.4, (Math.random() - 0.6) * 1.6); }); };
  const o3 = new T.Object3D();
  ticks.push((dt, t) => {
    if (party <= 0) return;
    party -= dt; if (party <= 0) bits.visible = false;
    bv.forEach((b, i) => { b.v.y -= dt * 4.6; if (b.v.y < -0.9) b.v.y = -0.9; b.v.x *= 1 - dt * 0.9; b.p.addScaledVector(b.v, dt); if (b.p.y < 0.24) b.p.y = 0.24; else b.p.x += Math.sin(t * 4 + i) * dt * 0.25; o3.position.copy(b.p); o3.rotation.set(t * 4 + b.r, b.r, t * 3); o3.scale.setScalar(Math.min(1, party)); o3.updateMatrix(); bits.setMatrixAt(i, o3.matrix); });
    bits.instanceMatrix.needsUpdate = true;
  });

  /* Football pitch */
  k.place(6, 0.1, 3).box(3.7, 0.07, 3.3, "#4f8f45", 0, 0.03, 0, { r: 0.03 });
  for (let i = 0; i < 4; i++) k.box(0.45, 0.02, 2.9, "#69a84f", -1.3 + i * 0.88, 0.062, 0, { r: 0 });
  const ln = (w: number, d: number, x: number, z: number) => k.box(w, 0.012, d, C.white, x, 0.078, z, { r: 0 });
  ln(3.3, 0.035, 0, 1.35); ln(3.3, 0.035, 0, -1.35); ln(0.035, 2.7, 1.65, 0); ln(0.035, 2.7, -1.65, 0); ln(0.035, 2.7, 0, 0);
  for (const s of [-1, 1]) { ln(0.035, 1.2, s * 1.2, 0); ln(0.45, 0.035, s * 1.43, 0.6); ln(0.45, 0.035, s * 1.43, -0.6); for (const z of [-0.4, 0.4]) k.cyl(0.022, 0.022, 0.46, C.white, s * 1.66, 0.3, z, { n: 8 }); k.cyl(0.022, 0.022, 0.82, C.white, s * 1.66, 0.53, 0, { rx: P / 2, n: 8 }); }
  k.ring(0.36, 0.016, C.white, 0, 0.078, 0, { rx: P / 2, s: [1, 1, 0.4] });
  for (const [x, z] of [[-1.75, -1.55], [1.75, -1.55]]) k.cyl(0.035, 0.05, 1.9, C.deep, x, 0.95, z, { n: 10 }).box(0.55, 0.3, 0.08, C.deep, x, 1.95, z, { rx: 0.3 }).box(0.48, 0.23, 0.05, "#fff0c9", x, 1.94, z + 0.045, { rx: 0.3, glow: true });
  const ballM = add(new Kit().ball(0.085, "#ffffff").done(), 6, 0.25, 3), pos = [[-1.1, 0.5], [-0.2, -0.8], [0.5, 0.7], [1.2, -0.3]];
  const players = pos.map(([x, z], i) => add(new Kit().add(new T.CapsuleGeometry(0.09, 0.17, 6, 14), i % 2 ? C.sun : C.red, 0, 0.2, 0).ball(0.085, "#e0a67c", 0, 0.43, 0).done(), 6 + x, 0.16, 3 + z));
  ticks.push((_, t) => {
    const u = t * 0.8, i = Math.floor(u) % 4, j = (i + 1) % 4, f = u % 1, a = players[i].position, b = players[j].position;
    ballM.position.set(a.x + (b.x - a.x) * f, 0.25 + Math.sin(f * P) * 0.55, a.z + (b.z - a.z) * f + 0.12); ballM.rotation.x = t * 6;
    players.forEach((p, n) => { p.position.y = 0.16 + Math.abs(Math.sin(t * 5 + n * 2)) * 0.07; p.position.x = 6 + pos[n][0] + Math.sin(t * 0.9 + n * 2) * 0.18; p.position.z = 3 + pos[n][1] + Math.cos(t * 0.7 + n) * 0.18; });
  });

  /* Road works for StreetWatch */
  k.place(6, 0.1, 6);
  k.add(new T.CylinderGeometry(0.42, 0.34, 0.03, 9), "#1d1822", 0, 0, 0.12, { s: [1.35, 1, 0.8] }).add(new T.CylinderGeometry(0.24, 0.2, 0.03, 7), "#3b2f36", 0.06, 0.012, 0.12, { s: [1.5, 1, 0.8] });
  for (const [x, z] of [[-0.85, 0.5], [-0.3, 0.68], [0.3, 0.68], [0.85, 0.5], [-0.95, -0.1], [0.95, -0.1]]) k.add(new T.ConeGeometry(0.085, 0.3, 16), "#ff7a24", x, 0.17, z).cyl(0.052, 0.066, 0.06, C.white, x, 0.19, z, { n: 16 }).box(0.22, 0.03, 0.22, "#ff7a24", x, 0.02, z, { r: 0.01 });
  for (let i = 0; i < 6; i++) k.box(0.2, 0.17, 0.05, i % 2 ? C.white : C.red, -0.5 + i * 0.2, 0.42, -0.5, { r: 0.01 });
  for (const x of [-0.45, 0.45]) k.box(0.05, 0.5, 0.05, C.ink, x, 0.25, -0.53, { r: 0.01 }).ball(0.05, C.sun, x, 0.56, -0.52, { glow: true });
  const flag = add(new Kit().add(new T.SphereGeometry(0.17, 20, 16), C.coral, 0, 0.3, 0).add(new T.ConeGeometry(0.145, 0.3, 20), C.coral, 0, 0.1, 0, { rx: P }).ball(0.07, "#fff", 0, 0.3, 0.13).done(), 6, 0.9, 6.1);
  ticks.push((_, t) => { flag.position.y = 0.72 + Math.sin(t * 2.4) * 0.07; flag.rotation.y = t * 0.9; });

  /* Shop */
  k.place(5, 0.1, -2).box(1.06, 0.36, 0.08, C.coral, 0, 1.75, 0.66, { r: 0.05 });
  add(sign(1, 0.3, (c, w, h) => { c.fillStyle = "#fff"; c.font = `800 ${h * 0.78}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("AI shop", w / 2, h * 0.54); }), 5, 1.85, -1.29);
  const drone = add(new Kit().box(0.3, 0.1, 0.3, C.white, 0, 0.2, 0, { r: 0.04 }).box(0.24, 0.2, 0.24, "#c98d52", 0, 0.03, 0, { r: 0.02 }).box(0.05, 0.205, 0.245, C.white, 0, 0.03, 0, { r: 0 }).cyl(0.11, 0.11, 0.012, C.ink, 0.2, 0.27, 0.2).cyl(0.11, 0.11, 0.012, C.ink, -0.2, 0.27, 0.2).cyl(0.11, 0.11, 0.012, C.ink, 0.2, 0.27, -0.2).cyl(0.11, 0.11, 0.012, C.ink, -0.2, 0.27, -0.2).done());
  ticks.push((_, t) => { const a = t * 0.32; drone.position.set(5 + Math.sin(a) * 2, 3 + Math.cos(a * 2) * 0.45, -0.7 + Math.cos(a) * 1.3); drone.rotation.set(Math.cos(a) * 0.1, a, Math.sin(a) * 0.1); });

  /* Balloon */
  const balloon = add(new T.Group());
  { const bk = new Kit(), N = 14;
    for (let i = 0; i < N; i++) bk.add(new T.SphereGeometry(1.45, 4, 26, (i / N) * P * 2, (P * 2) / N, 0, P * 0.8), i % 2 ? C.white : C.coral, 0, 0.6, 0, { s: [1, 1.14, 1] });
    bk.cyl(0.86, 0.3, 0.55, C.sun, 0, -0.95, 0, { n: 28 }).box(0.56, 0.42, 0.56, C.wood, 0, -2, 0, { r: 0.07 }).box(0.62, 0.07, 0.62, C.ink, 0, -1.78, 0, { r: 0.03 }).cyl(0.07, 0.1, 0.14, C.sun, 0, -1.45, 0, { glow: true });
    for (const x of [-1, 1]) for (const z of [-1, 1]) bk.cyl(0.012, 0.012, 0.7, C.ink, x * 0.25, -1.5, z * 0.25, { n: 6 });
    balloon.add(bk.done());
    const s = sign(1.5, 0.5, (c, w, h) => { c.fillStyle = C.ink; c.font = `800 ${h * 0.95}px ${font}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("VOYA", w / 2, h * 0.56); });
    const sg = new T.Mesh(new T.CylinderGeometry(1.475, 1.475, 0.5, 20, 1, true, -0.52, 1.04), s.material); sg.position.y = 0.62; balloon.add(sg); }
  ticks.push((_, t) => { balloon.position.set(14.4 + Math.sin(t * 0.3) * 0.25, 5.8 + Math.sin(t * 0.7) * 0.18, -2 + Math.cos(t * 0.26) * 0.25); balloon.rotation.y = 0.3 + Math.sin(t * 0.2) * 0.2; balloon.rotation.z = Math.sin(t * 0.5) * 0.025; });

  /* Radio mast */
  { const y = height(-4.5, -14.4); k.place(-4.5, y, -14.4).box(0.9, 0.3, 0.9, C.stone, 0, 0.02, 0);
    for (let i = 0; i < 6; i++) { const a = 0.34 - i * 0.05, b = 0.34 - (i + 1) * 0.05, c = i % 2 ? C.white : C.red; for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.cyl(0.032, 0.032, 0.64, c, (sx * (a + b)) / 2, 0.45 + i * 0.62, (sz * (a + b)) / 2, { n: 8, rx: -sz * 0.08, rz: sx * 0.08 }); k.box(b * 2, 0.045, b * 2, c, 0, 0.77 + i * 0.62, 0, { r: 0 }); }
    k.cyl(0.02, 0.03, 0.7, C.red, 0, 4.1, 0).ball(0.07, C.red, 0, 4.45, 0, { glow: true }).add(new T.SphereGeometry(0.28, 20, 10, 0, 7, 0, 1.1), C.white, 0.2, 2.9, 0.22, { rx: P / 2 + 0.3 });
    const waves = [0, 1, 2].map(() => add(new T.Mesh(new T.TorusGeometry(1, 0.022, 8, 60), new T.MeshBasicMaterial({ color: new T.Color(C.sun).multiplyScalar(1.4), transparent: true })), -4.5, y + 4.4, -14.4));
    waves.forEach((w) => (w.rotation.x = P / 2));
    ticks.push((_, t) => waves.forEach((w, i) => { const u = (t * 0.3 + i / 3) % 1; w.scale.setScalar(0.2 + u * 1.8); (w.material as T.MeshBasicMaterial).opacity = (1 - u) ** 1.5; })); }

  /* Lighthouse and mailbox */
  k.place(14.8, 0, 8.4).cyl(1.05, 1.25, 0.3, "#b9a08d", 0, 0.05, 0, { n: 14 });
  for (let i = 0; i < 5; i++) k.cyl(0.52 - (i + 1) * 0.045, 0.52 - i * 0.045, 0.58, i % 2 ? C.red : C.white, 0, 0.48 + i * 0.58, 0, { n: 36 });
  k.cyl(0.46, 0.4, 0.1, C.ink, 0, 3.15, 0, { n: 32 }).cyl(0.24, 0.24, 0.46, C.warm, 0, 3.42, 0, { glow: true }).add(new T.ConeGeometry(0.4, 0.36, 28), C.red, 0, 3.82, 0).ball(0.06, C.sun, 0, 4.03, 0).box(0.26, 0.46, 0.08, C.wood, 0, 0.4, 0.5, { r: 0.04 });
  for (let i = 0; i < 6; i++) k.cyl(0.03, 0.03, 0.07, C.ink, Math.cos(i) * 0.26, 3.42, Math.sin(i) * 0.26, { n: 6, s: [1, 6, 1] });
  k.place(14.3, 0.02, 10.1, 0.25).box(0.1, 0.75, 0.1, C.wood, 0, 0.35, 0).box(0.5, 0.3, 0.72, C.coral, 0, 0.84, 0, { r: 0.05 }).cyl(0.25, 0.25, 0.72, C.coral, 0, 0.97, 0, { rx: P / 2 }).box(0.3, 0.2, 0.02, C.white, 0, 0.92, 0.37, { r: 0.01 }).box(0.03, 0.34, 0.06, C.sun, 0.28, 1.15, 0.05, { r: 0.01 }).box(0.03, 0.12, 0.2, C.sun, 0.28, 1.28, 0.1, { r: 0.01 });
  const ray = add(new T.Group(), 14.8, 3.42, 8.4);
  for (const s of [0, P]) { const g = new T.ConeGeometry(0.95, 8, 28, 1, true); g.translate(0, -4, 0); g.rotateZ(P / 2); g.rotateY(s); ray.add(new T.Mesh(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, vertexShader: "varying float d;void main(){d=length(position)/8.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying float d;void main(){gl_FragColor=vec4(vec3(1.,.78,.45)*.3*pow(max(1.-d,0.),1.6),1.);}" }))); }
  ticks.push((dt) => (ray.rotation.y += dt * 0.5));
  // jetty and boats
  k.place(6, 0, 11.2); for (let i = 0; i < 9; i++) k.box(1, 0.07, 0.34, i % 2 ? "#b87a4e" : "#a96c43", 0, -0.08, -2 + i * 0.38, { r: 0.02 });
  for (const z of [-1.2, 0.2, 1.1]) for (const x of [-0.45, 0.45]) k.cyl(0.06, 0.06, 1.1, "#7c4c35", x, -0.35, z, { n: 10 });
  const boat = (c: string, x: number, z: number, ry: number, s: number, go = 0) => {
    const hull = new T.SphereGeometry(0.6, 24, 12, 0, P * 2, P / 2, P / 2), q = new Kit();
    q.add(hull, c, 0, 0.16, 0, { s: [0.62, 0.62, 1.5] }).cyl(0.37, 0.37, 0.03, C.wood, 0, 0.16, 0, { s: [1, 1, 2.35], n: 30 }).ring(0.37, 0.028, C.white, 0, 0.17, 0, { rx: P / 2, s: [1, 2.38, 1] }).cyl(0.025, 0.03, 1.9, C.wood, 0, 1.05, 0.1, { n: 8 });
    const sl = new T.Shape(); sl.moveTo(0, 0); sl.quadraticCurveTo(0.62, 0.2, 0.86, 0.1); sl.quadraticCurveTo(0.5, 0.9, 0, 1.6); sl.lineTo(0, 0);
    q.add(new T.ExtrudeGeometry(sl, { depth: 0.02, bevelEnabled: false }), C.white, 0, 0.38, 0.06, { ry: P / 2 }); const j = new T.Shape(); j.moveTo(0, 0); j.lineTo(0.55, 0.05); j.lineTo(0, 1.25);
    q.add(new T.ExtrudeGeometry(j, { depth: 0.02, bevelEnabled: false }), c, 0, 0.38, 0.16, { ry: -P / 2 });
    const b = add(q.done(), x, WATER, z); b.scale.setScalar(s); b.rotation.y = ry;
    ticks.push((_, t) => { b.rotation.z = Math.sin(t * 1.1 + x) * 0.06; b.position.y = WATER + Math.sin(t * 1.3 + z) * 0.04; if (go) { const a = t * go + x; b.position.x = Math.sin(a) * 27; b.position.z = 3 + Math.cos(a) * 17.5; b.rotation.y = a + P / 2 + (go < 0 ? P : 0); } });
  };
  boat(C.coral, 7.1, 11.2, 0.1, 0.85); boat(C.teal, 4.85, 11.6, -0.12, 0.75); boat(C.sun, 1, 20, 0, 1.15, 0.022); boat(C.coral, 3.6, 20, 0, 1, 0.022);

  /* Project carousel */
  const ring = add(new T.Group(), -6, 0, 11), N = pics.length, R = 3.3, cards: T.Group[] = [];
  const still = new Kit().cyl(3.95, 4.05, 0.16, C.stone, 0, 0.02, 0, { n: 72 }).cyl(3.7, 3.7, 0.2, C.coral, 0, 0.1, 0, { n: 72 }).cyl(3.45, 3.45, 0.03, "#f8dfbd", 0, 0.21, 0, { n: 72 }).cyl(0.5, 0.62, 0.5, C.teal, 0, 0.4, 0).cyl(0.19, 0.28, 2.1, C.white, 0, 1.3, 0).ball(0.3, C.sun, 0, 2.5, 0).done();
  const bulbs = new Kit(); for (let i = 0; i < 48; i++) bulbs.ball(0.045, i % 2 ? C.warm : C.sun, Math.cos((i / 48) * 2 * P) * 3.7, 0.14, Math.sin((i / 48) * 2 * P) * 3.7, { glow: true });
  add(still, -6, 0, 11); add(bulbs.done(), -6, 0, 11);
  const crown = new Kit().ring(2.3, 0.045, C.coral, 0, 2.16, 0, { rx: P / 2 });
  for (let i = 0; i < 8; i++) { const a = (i / 8) * 2 * P; crown.place(0, 0, 0, a).box(0.05, 0.05, 2.3, C.white, 0, 2.18, 1.15, { r: 0.01 }).ball(0.065, C.warm, 0, 2.06, 2.3, { glow: true }); }
  ring.add(crown.done());
  const round = (w: number, h: number, r: number) => { const s = new T.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); const g = new T.ShapeGeometry(s, 6), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return g; };
  const face = round(1.14, 0.641, 0.05), tones = [C.sun, C.coral, C.teal, C.white];
  pics.forEach((tex, i) => {
    const c = new T.Group(), frame = new Kit().box(1.22, 0.72, 0.06, tones[i % 4], 0, 0, 0, { r: 0.05 }).done();
    const m = new T.Mesh(face, new T.MeshBasicMaterial({ map: tex })); m.position.z = 0.034;
    const leg = new Kit().cyl(0.025, 0.025, 0.62, C.white, 0, -0.62, -0.02, { n: 10 }).done();
    c.add(frame, m, leg); ring.add(c); cards.push(c);
  });
  const spin = { a: 0, to: 0, open: 0 };
  let spinOpen = 0;
  ticks.push((dt) => {
    if (!spin.open) spin.to -= dt * 0.1;
    spin.a += (spin.to - spin.a) * (1 - Math.exp(-dt * 6));
    crownTurn(ring.children[0], spin.a);
    cards.forEach((c, i) => {
      const a = (i / N) * P * 2 + spin.a, f = Math.max(0, Math.cos(a)) ** 40 * spinOpen;
      c.position.set(Math.sin(a) * (R + f * 0.95), 1.14 + f * 0.16, Math.cos(a) * (R + f * 0.95)); c.rotation.y = a; c.scale.setScalar(1 + f * 0.75);
      c.children[2].visible = f < 0.05;
    });
    spinOpen += (spin.open - spinOpen) * (1 - Math.exp(-dt * 4));
  });

  /* People */
  const PN = low ? 14 : 30, bodyG = new T.CapsuleGeometry(0.075, 0.15, 5, 12), headG = new T.SphereGeometry(0.072, 14, 10);
  const pm = new T.InstancedMesh(bodyG, new T.MeshStandardMaterial({ roughness: 0.8 }), PN), ph = new T.InstancedMesh(headG, new T.MeshStandardMaterial({ roughness: 0.8 }), PN);
  const blocks = [[-6, -3], [0, -3], [6, -3], [-6, 3], [0, 3], [6, 3]], folk = Array.from({ length: PN }, (_, i) => ({ b: blocks[i % 6], u: rnd() * 15, v: (rnd() < 0.5 ? -1 : 1) * (0.25 + rnd() * 0.2), walk: i % 5 !== 4, x: -2 + rnd() * 12 }));
  folk.forEach((_, i) => { pm.setColorAt(i, new T.Color([C.coral, C.sun, C.teal, "#5b6fb5", "#f4a7a0", C.white, "#7a4d7e"][i % 7])); ph.setColorAt(i, new T.Color(["#e8b48c", "#c98a62", "#8d5b3f", "#f0c6a2"][i % 4])); });
  pm.castShadow = true; pm.frustumCulled = ph.frustumCulled = false; group.add(pm, ph);
  ticks.push((_, t) => {
    folk.forEach((f, i) => {
      const L = 3.78, r = 1.89; let x: number, z: number, y = 0.1;
      if (f.walk) { const u = (((f.u + t * f.v) % (L * 4)) + L * 4) % (L * 4), s = Math.floor(u / L), w = u % L; x = f.b[0] + [-r + w, r, r - w, -r][s]; z = f.b[1] + [r, r - w, -r, -r + w][s]; }
      else { x = -1.5 + (((f.x + t * f.v * 0.8) % 12) + 12) % 12; z = 7.9 + Math.sin(i) * 0.4; y = 0.09; }
      const b = Math.abs(Math.sin(t * 7 * Math.abs(f.v) * 3 + i)) * 0.03;
      o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.position.set(x, y + 0.15 + b, z); o3.updateMatrix(); pm.setMatrixAt(i, o3.matrix); o3.position.y += 0.2; o3.updateMatrix(); ph.setMatrixAt(i, o3.matrix);
    });
    pm.instanceMatrix.needsUpdate = ph.instanceMatrix.needsUpdate = true;
  });

  /* Traffic: cars circle the blocks, each in its own lane */
  const loops = [[-9, -3, -6, 0], [-3, 3, -6, 0], [3, 9, -6, 0], [-9, -3, 0, 6], [-3, 3, 0, 6]], types = ["car_taxi", "car_sedan", "car_hatchback", "car_stationwagon", "car_police"];
  loops.forEach((l, i) => {
    const src = models.get(types[i]); if (!src) return;
    for (let n = 0; n < (low ? 1 : 2); n++) {
      const car = new T.Mesh(models.get(types[(i + n * 2) % 5])!.geometry, src.material); car.castShadow = true; group.add(car);
      const x0 = l[0] + 0.36, x1 = l[1] - 0.36, z0 = l[2] + 0.36, z1 = l[3] - 0.36, c = 0.55, W = x1 - x0 - 2 * c, H = z1 - z0 - 2 * c, q = (c * P) / 2, total = 2 * W + 2 * H + 4 * q, sp = 0.95 + i * 0.07, off = (n * total) / 2 + i * 2.1;
      ticks.push((_, t) => {
        let u = (off + t * sp) % total, x = 0, z = 0, a = 0;
        const seg: [number, number, number, number, number][] = [[W, x1 - c, z0, -1, 0], [H, x0, z0 + c, 0, 1], [W, x0 + c, z1, 1, 0], [H, x1, z1 - c, 0, -1]], cen = [[x0 + c, z0 + c], [x0 + c, z1 - c], [x1 - c, z1 - c], [x1 - c, z0 + c]];
        for (let s = 0; s < 4; s++) {
          const [len, sx, sz, dx, dz] = seg[s];
          if (u < len) { x = sx + dx * u; z = sz + dz * u; a = Math.atan2(dx, dz); break; } u -= len;
          if (u < q) { const g = u / c, d0 = Math.atan2(dx, dz); a = d0 + g; x = cen[s][0] - Math.cos(a) * c; z = cen[s][1] + Math.sin(a) * c; break; } u -= q;
        }
        car.position.set(x, 0.17, z); car.rotation.y = a;
      });
    }
  });

  /* Clouds and birds */
  const cloudM = new T.MeshStandardMaterial({ color: "#fff1e0", roughness: 1, emissive: "#f6a58c", emissiveIntensity: 0.32 });
  for (let i = 0; i < 9; i++) {
    const c = new T.Group(); for (let j = 0; j < 5; j++) { const b = new T.Mesh(new T.IcosahedronGeometry(1, 3), cloudM); b.position.set(j * 1.15 - 2.3, Math.sin(j * 1.9 + i) * 0.25, Math.cos(j * 2.3) * 0.4); b.scale.set(1.2, 0.5 + 0.55 * Math.sin(((j + 0.5) / 5) * P), 0.9); c.add(b); }
    const s = 1.4 + (i % 3) * 0.8, a = -2.6 + i * 0.27; add(c, Math.cos(a) * 62 + 24, 7 + (i % 4) * 4, Math.sin(a) * 58 - 8); c.scale.setScalar(s);
    const x0 = c.position.x; ticks.push((_, t) => (c.position.x = x0 + Math.sin(t * 0.02 + i) * 6));
  }
  const wing = new T.Shape(); wing.moveTo(0, 0); wing.quadraticCurveTo(0.2, 0.12, 0.42, 0); wing.quadraticCurveTo(0.2, 0.04, 0, -0.06);
  const wg = new T.ShapeGeometry(wing); wg.rotateX(-P / 2);
  for (let i = 0; i < 7; i++) {
    const b = new T.Group(), m = new T.MeshBasicMaterial({ color: "#fff8ee", side: T.DoubleSide }), l = new T.Mesh(wg, m), r = new T.Mesh(wg, m); r.scale.x = -1; b.add(l, r); group.add(b);
    ticks.push((_, t) => { const a = t * 0.16 + i * 0.16; b.position.set(4 + Math.cos(a) * (13 + (i % 3)), 7.5 + Math.sin(t * 0.5 + i) * 0.5 + (i % 2), 3 + Math.sin(a) * 12); b.rotation.y = -a; const f = Math.sin(t * 7 + i * 1.7) * 0.5; l.rotation.z = f; r.rotation.z = -f; });
  }

  group.add(town.done(), k.done());

  /* Invisible boxes that make places clickable */
  const hits = PLACES.map((p) => { const m = new T.Mesh(new T.BoxGeometry(...p.size), new T.MeshBasicMaterial()); m.position.set(p.at[0], p.at[1] + (p.id === "voya" ? -0.3 : p.size[1] / 2), p.at[2]); m.visible = false; m.userData.id = p.id; m.updateMatrixWorld(); return m; });
  return { group, tick: (dt, t) => ticks.forEach((f) => f(dt, t)), cards, ring, spin, cheer, hits };
}

const crownTurn = (o: T.Object3D, a: number) => { o.rotation.y = a; };
