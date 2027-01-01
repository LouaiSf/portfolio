import * as T from "three";
import { Kit } from "./build";

/** Bit, the guide. Floats, blinks, looks at the visitor and waves. */
export class Robot {
  root = new T.Group();
  private body = new T.Group();
  private head = new T.Group();
  private eyes: T.Mesh[] = [];
  private arms: T.Group[] = [];
  private tip: T.Mesh;
  private from = new T.Vector3();
  private to = new T.Vector3();
  private k = 1;
  private blink = 2;
  private waveT = 0;
  private yaw = 0;
  private shade: T.Mesh;

  constructor() {
    const shell = "#fbf7ef", trim = "#f2603e", ink = "#2b1d3d";
    const k = new Kit();
    k.add(new T.SphereGeometry(0.3, 32, 24), shell, 0, 0.42, 0, { s: [1, 1.08, 0.92] });
    k.cyl(0.3, 0.3, 0.05, trim, 0, 0.47, 0, { s: [0.985, 1, 0.91], n: 40 });
    k.cyl(0.12, 0.05, 0.1, ink, 0, 0.09, 0);
    k.cyl(0.07, 0.03, 0.05, "#ffc861", 0, 0.03, 0, { glow: true });
    k.add(new T.CircleGeometry(0.06, 24), "#ffc861", 0, 0.58, 0.268, { rx: -0.35, glow: true });
    this.body.add(k.done());
    const h = new Kit();
    h.box(0.74, 0.54, 0.5, shell, 0, 0, 0, { r: 0.2 });
    h.box(0.6, 0.38, 0.1, ink, 0, 0, 0.215, { r: 0.14 });
    h.cyl(0.1, 0.1, 0.8, trim, 0, 0, 0, { rz: Math.PI / 2 });
    h.cyl(0.016, 0.016, 0.2, ink, 0, 0.34, 0);
    this.head.add(h.done());
    this.head.position.y = 1.02;
    const eye = new T.CapsuleGeometry(0.042, 0.07, 6, 14), glow = new T.MeshBasicMaterial({ color: new T.Color("#8ff3ff").multiplyScalar(1.7) });
    for (const x of [-0.13, 0.13]) {
      const e = new T.Mesh(eye, glow); e.position.set(x, 0.03, 0.262); e.scale.z = 0.35; this.head.add(e); this.eyes.push(e);
    }
    const mouth = new T.Mesh(new T.TorusGeometry(0.055, 0.012, 8, 20, Math.PI), glow);
    mouth.position.set(0, -0.07, 0.266); mouth.rotation.z = Math.PI; this.head.add(mouth);
    this.tip = new T.Mesh(new T.SphereGeometry(0.05, 16, 12), new T.MeshBasicMaterial({ color: new T.Color("#ffc861").multiplyScalar(2) }));
    this.tip.position.y = 0.46; this.head.add(this.tip);
    this.body.add(this.head);
    for (const x of [-1, 1]) {
      const a = new T.Group(), q = new Kit();
      q.add(new T.CapsuleGeometry(0.055, 0.17, 6, 14), shell, 0, -0.13, 0).ball(0.075, trim, 0, -0.28, 0);
      a.add(q.done()); a.position.set(x * 0.34, 0.56, 0); this.body.add(a); this.arms.push(a);
    }
    this.root.add(this.body);
    this.shade = new T.Mesh(new T.CircleGeometry(0.34, 28), new T.MeshBasicMaterial({ color: "#2b1d3d", transparent: true, opacity: 0.28, depthWrite: false }));
    this.shade.rotation.x = -Math.PI / 2; this.shade.position.y = 0.012;
    this.root.add(this.shade);
  }
  jump(p: T.Vector3) { this.root.position.copy(p); this.to.copy(p); this.k = 1; }
  fly(p: T.Vector3) { if (p.distanceTo(this.to) < 0.01) return; this.from.copy(this.root.position); this.to.copy(p); this.k = 0; }
  wave(s = 2.6) { this.waveT = s; }
  get moving() { return this.k < 1; }

  update(dt: number, t: number, cam: T.Vector3, px: number, py: number) {
    const r = this.root;
    let lean = 0, face: number;
    if (this.k < 1) {
      const d = this.from.distanceTo(this.to);
      this.k = Math.min(1, this.k + dt / Math.max(1.1, Math.min(2.3, d * 0.16)));
      const e = this.k * this.k * (3 - 2 * this.k);
      r.position.lerpVectors(this.from, this.to, e);
      r.position.y += Math.sin(e * Math.PI) * Math.min(4.6, d * 0.45);
      lean = Math.sin(this.k * Math.PI) * 0.45;
      face = Math.atan2(this.to.x - this.from.x, this.to.z - this.from.z);
      if (this.k > 0.8) face = Math.atan2(cam.x - r.position.x, cam.z - r.position.z);
      if (this.k >= 1) this.wave(1.8);
    } else face = Math.atan2(cam.x - r.position.x, cam.z - r.position.z);
    let dy = face - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    this.yaw += dy * (1 - Math.exp(-dt * 7));
    this.body.rotation.y = this.yaw;
    this.body.rotation.x += (lean - this.body.rotation.x) * (1 - Math.exp(-dt * 8));
    this.body.position.y = 0.16 + Math.sin(t * 2.1) * 0.045;
    this.head.rotation.y += (px * 0.5 - this.head.rotation.y) * (1 - Math.exp(-dt * 5));
    this.head.rotation.x += (-py * 0.28 - this.head.rotation.x) * (1 - Math.exp(-dt * 5));
    this.head.rotation.z = Math.sin(t * 1.1) * 0.05;
    this.blink -= dt;
    if (this.blink < 0) this.blink = 2 + Math.random() * 3;
    const s = this.blink < 0.13 ? 0.12 : 1;
    this.eyes.forEach((e) => (e.scale.y += (s - e.scale.y) * 0.5));
    this.waveT = Math.max(0, this.waveT - dt);
    const up = this.waveT > 0 ? 2.5 + Math.sin(t * 11) * 0.38 : 0.28 + Math.sin(t * 2.1) * 0.08;
    this.arms[1].rotation.z += (up - this.arms[1].rotation.z) * (1 - Math.exp(-dt * 11));
    this.arms[0].rotation.z = -0.28 - Math.sin(t * 2.1) * 0.08;
    this.tip.scale.setScalar(1 + Math.sin(t * 4) * 0.15);
    (this.shade.material as T.MeshBasicMaterial).opacity = this.k < 1 || this.to.y > 4 ? 0 : 0.28;
  }
}
