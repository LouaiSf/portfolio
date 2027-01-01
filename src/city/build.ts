import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type Opt = { r?: number; rx?: number; ry?: number; rz?: number; glow?: boolean; s?: [number, number, number] };

let seed = 11;
export const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const plain = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.78 });
const glowing = new T.MeshBasicMaterial({ vertexColors: true });

/** Collects simple shapes and bakes them into one mesh (plus one glowing mesh). */
export class Kit {
  private solid: T.BufferGeometry[] = [];
  private light: T.BufferGeometry[] = [];
  private at = new T.Matrix4();

  /** Everything added after this is placed relative to this point. */
  place(x = 0, y = 0, z = 0, ry = 0) {
    this.at.makeRotationY(ry).setPosition(x, y, z);
    return this;
  }
  add(g: T.BufferGeometry, color: T.ColorRepresentation, x = 0, y = 0, z = 0, o: Opt = {}) {
    const geo = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(geo.attributes)) if (k !== "position" && k !== "normal") geo.deleteAttribute(k);
    const m = new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(o.rx ?? 0, o.ry ?? 0, o.rz ?? 0)), new T.Vector3(...(o.s ?? [1, 1, 1])));
    geo.applyMatrix4(m).applyMatrix4(this.at);
    const c = new T.Color(color), n = geo.attributes.position.count, a = new Float32Array(n * 3);
    if (o.glow) c.multiplyScalar(2.2);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    geo.setAttribute("color", new T.BufferAttribute(a, 3));
    (o.glow ? this.light : this.solid).push(geo);
    return this;
  }
  box(w: number, h: number, d: number, c: T.ColorRepresentation, x = 0, y = 0, z = 0, o: Opt = {}) {
    const r = Math.min(o.r ?? 0.05, w / 2.05, h / 2.05, d / 2.05);
    return this.add(r < 0.012 ? new T.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z, o);
  }
  cyl(a: number, b: number, h: number, c: T.ColorRepresentation, x = 0, y = 0, z = 0, o: Opt & { n?: number } = {}) {
    return this.add(new T.CylinderGeometry(a, b, h, o.n ?? 28), c, x, y, z, o);
  }
  ball(r: number, c: T.ColorRepresentation, x = 0, y = 0, z = 0, o: Opt = {}) {
    return this.add(new T.SphereGeometry(r, 20, 14), c, x, y, z, o);
  }
  ring(r: number, t: number, c: T.ColorRepresentation, x = 0, y = 0, z = 0, o: Opt & { arc?: number } = {}) {
    return this.add(new T.TorusGeometry(r, t, 10, 40, o.arc ?? Math.PI * 2), c, x, y, z, o);
  }
  done(shadow = true) {
    const g = new T.Group();
    if (this.solid.length) {
      const m = new T.Mesh(mergeGeometries(this.solid), plain);
      m.castShadow = shadow; m.receiveShadow = true; g.add(m);
    }
    if (this.light.length) g.add(new T.Mesh(mergeGeometries(this.light), glowing));
    this.solid = []; this.light = [];
    return g;
  }
}

/** A flat picture or sign drawn on a canvas. */
export function sign(w: number, h: number, draw: (c: CanvasRenderingContext2D, W: number, H: number) => void, glow = 1) {
  const k = document.createElement("canvas");
  k.width = 512; k.height = Math.round((512 * h) / w);
  draw(k.getContext("2d")!, k.width, k.height);
  const t = new T.CanvasTexture(k);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color: new T.Color(glow, glow, glow), transparent: true }));
  return m;
}

const swatch = (u: number, v: number) => u < 0.25 && v > 0.75;

/** Merges many copies of the kit models into two draw calls and lights some of the windows. */
export class Town {
  private body: T.BufferGeometry[] = [];
  private glass: number[] = [];
  constructor(private src: Map<string, T.Mesh>) {}
  has = (n: string) => this.src.has(n);
  put(name: string, x: number, y: number, z: number, ry = 0, s = 1, lit = 0) {
    const mesh = this.src.get(name);
    if (!mesh) return;
    const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), ry), new T.Vector3(s, s, s)));
    if (lit) {
      const p = g.attributes.position, uv = g.attributes.uv, n = g.attributes.normal, on = new Map<string, boolean>();
      for (let i = 0; i < p.count; i += 3) {
        if (!swatch((uv.getX(i) + uv.getX(i + 1) + uv.getX(i + 2)) / 3, (uv.getY(i) + uv.getY(i + 1) + uv.getY(i + 2)) / 3)) continue;
        if (Math.abs(n.getY(i)) > 0.5) continue;
        const key = [p.getX, p.getY, p.getZ].map((f) => {
          const a = [f.call(p, i), f.call(p, i + 1), f.call(p, i + 2)];
          return Math.round((Math.min(...a) + Math.max(...a)) * 10);
        }).join();
        if (!on.has(key)) on.set(key, rnd() < lit);
        if (on.get(key)) for (let j = 0; j < 3; j++) this.glass.push(p.getX(i + j) + n.getX(i) * 0.006, p.getY(i + j), p.getZ(i + j) + n.getZ(i) * 0.006);
      }
    }
    this.body.push(g);
  }
  done() {
    const out = new T.Group(), any = this.src.values().next().value as T.Mesh;
    const map = (any.material as T.MeshStandardMaterial).map;
    const m = new T.Mesh(mergeGeometries(this.body), new T.MeshStandardMaterial({ map, roughness: 0.85 }));
    m.castShadow = m.receiveShadow = true;
    out.add(m);
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(this.glass, 3));
    out.add(new T.Mesh(g, new T.MeshBasicMaterial({ color: new T.Color("#ffb755").multiplyScalar(1.9) })));
    return out;
  }
}
