import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { EffectComposer, RenderPass, EffectPass, BloomEffect, SMAAEffect, ToneMappingEffect, ToneMappingMode, TiltShiftEffect } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { buildWorld, PLACES, type World } from "./world";
import { Robot } from "./robot";
import { SKY } from "./land";
import type { PlaceId } from "@/data/site";

export interface CityEvents {
  progress(p: number): void;
  ready(): void;
  select(id: PlaceId): void;
  hover(id: PlaceId | null): void;
  project(i: number): void;
  moved(): void;
}
export type City = Awaited<ReturnType<typeof createCity>>;

const ease = (k: number) => (k < 0.5 ? 4 * k ** 3 : 1 - (-2 * k + 2) ** 3 / 2);

export async function createCity(canvas: HTMLCanvasElement, pins: Map<PlaceId, HTMLElement>, images: string[], font: string, ev: CityEvents) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // phones and slow computers get a lighter city; add ?light to the address to force it
  const low = new URLSearchParams(location.search).has("light") || matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) < 6;
  const r = new T.WebGLRenderer({ canvas, antialias: low, powerPreference: "high-performance" });
  r.shadowMap.enabled = true;
  r.shadowMap.type = T.PCFSoftShadowMap;
  r.toneMapping = low ? T.NeutralToneMapping : T.NoToneMapping;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.5, 500);
  scene.fog = new T.Fog(SKY.low, 60, 210);

  /* Golden hour light */
  const sun = new T.DirectionalLight("#ffb978", 4.1);
  sun.position.set(-21, 15, 12);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(low ? 2048 : 4096);
  Object.assign(sun.shadow.camera, { left: -25, right: 25, top: 20, bottom: -20, near: 1, far: 70 });
  sun.shadow.normalBias = 0.03; sun.shadow.bias = -0.0003; sun.shadow.radius = 3;
  scene.add(sun, new T.HemisphereLight("#b9c4ff", "#f0a878", 1.15));
  const envScene = new T.Scene(), dome = new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: "varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec3 d;void main(){vec3 n=normalize(d);vec3 c=mix(vec3(1.,.55,.3),vec3(.42,.46,.85),smoothstep(-.1,.7,n.y));c+=vec3(3.,1.8,.8)*pow(max(dot(n,normalize(vec3(-.7,.5,.5))),0.),24.);gl_FragColor=vec4(c,1.);}" }));
  envScene.add(dome);
  const pm = new T.PMREMGenerator(r);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
  scene.environmentIntensity = 0.42;
  pm.dispose();

  /* Load */
  let done = 0; const total = images.length + 1, step = () => ev.progress(++done / total);
  const tl = new T.TextureLoader();
  const [gltf, pics] = await Promise.all([
    new GLTFLoader().loadAsync("/city/kit.glb").then((g) => (step(), g)),
    Promise.all(images.map((n) => tl.loadAsync(`/city/p/${n}.webp`).then((t) => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; step(); return t; }))),
  ]);
  const models = new Map<string, T.Mesh>();
  for (const o of gltf.scene.children) {
    // cars come as a body plus wheels: bake them into one mesh
    o.updateMatrixWorld(true);
    const parts: T.BufferGeometry[] = []; let mat: T.Material | null = null;
    o.traverse((c) => { const m = c as T.Mesh; if (m.isMesh) { mat = m.material as T.Material; parts.push(m.geometry.clone().applyMatrix4(m.matrixWorld)); } });
    if (!mat) continue;
    const { mergeGeometries } = await import("three/examples/jsm/utils/BufferGeometryUtils.js");
    parts.forEach((p) => Object.keys(p.attributes).forEach((k) => !["position", "normal", "uv"].includes(k) && p.deleteAttribute(k)));
    models.set(o.name, new T.Mesh(parts.length > 1 ? mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p))) : parts[0], mat));
  }
  const world: World = buildWorld(models, pics, font, low);
  scene.add(world.group);
  const bot = new Robot();
  scene.add(bot.root);

  /* Effects */
  let setTilt: (on: boolean) => void = () => {};
  let tilt: EffectPass | null = null, composer: EffectComposer | null = null, ao: InstanceType<typeof N8AOPostPass> | null = null;
  if (!low) {
    composer = new EffectComposer(r, { frameBufferType: T.HalfFloatType });
    composer.addPass(new RenderPass(scene, cam));
    ao = new N8AOPostPass(scene, cam, 1, 1);
    Object.assign(ao.configuration, { aoRadius: 1.1, distanceFalloff: 1, intensity: 2.6, halfRes: true, gammaCorrection: false });
    ao.configuration.color = new T.Color("#3a1f45");
    composer.addPass(ao);
    const grade = new EffectPass(cam, new BloomEffect({ luminanceThreshold: 1.05, luminanceSmoothing: 0.3, intensity: 0.75, mipmapBlur: true, radius: 0.72 }), new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), new SMAAEffect());
    composer.addPass(grade);
    setTilt = (on) => { if (!tilt || tilt.enabled === on) return; tilt.enabled = on; tilt.renderToScreen = on; grade.renderToScreen = !on; };
    tilt = new EffectPass(cam, new TiltShiftEffect({ focusArea: 0.84, feather: 0.3 }));
    composer.addPass(tilt);
  }

  /* Camera */
  const pos = new T.Vector3(-2, 30, 62), look = new T.Vector3(0, 6, 0);
  const home = { pos: new T.Vector3(), look: new T.Vector3(-0.3, 0.9, -0.5) };
  const hello = { pos: new T.Vector3(1.9, 1.75, 8.9), look: new T.Vector3(1.0, 1.45, 3.4) };
  let move: { a: T.Vector3; b: T.Vector3; c: T.Vector3; d: T.Vector3; k: number; len: number; lift: number; end?: () => void } | null = null;
  let mode: "intro" | "explore" | "place" = "intro", place: PlaceId | null = null, shiftX = 0, shiftY = 0, wantX = 0, wantY = 0, W = 1, H = 1;
  const ctl = new OrbitControls(cam, canvas);
  Object.assign(ctl, { enabled: false, enableDamping: true, dampingFactor: 0.07, zoomToCursor: true, minPolarAngle: 0.45, maxPolarAngle: 1.36, minAzimuthAngle: -1.15, maxAzimuthAngle: 1.15, minDistance: 9, rotateSpeed: 0.55, zoomSpeed: 0.8 });
  const go = (p: T.Vector3, l: T.Vector3, len = 2.2, lift = 0, end?: () => void) => {
    ctl.enabled = false;
    move = { a: pos.clone(), b: p.clone(), c: look.clone(), d: l.clone(), k: calm ? 1 : 0, len, lift, end };
  };
  const narrow = () => W < 820;
  function size() {
    W = innerWidth; H = innerHeight;
    r.setPixelRatio(Math.min(devicePixelRatio, low ? 1.6 : 1.75));
    r.setSize(W, H, false); composer?.setSize(W, H, false);
    cam.aspect = W / H;
    const d = Math.max(44, 53 / Math.max(cam.aspect, 0.53));
    home.pos.set(0.24, 0.6, 1).normalize().multiplyScalar(d).add(home.look);
    ctl.maxDistance = d * 1.15;
    if (mode === "explore" && !move) { pos.copy(home.pos); look.copy(home.look); cam.position.copy(pos); ctl.target.copy(look); }
    if (mode === "place" && place) aim(place);
  }
  const offset = (on: boolean) => { wantX = on && !narrow() ? Math.min(440, W * 0.4) / 2 : 0; wantY = on && narrow() ? H * 0.25 : 0; };
  function aim(id: PlaceId, first = false) {
    const p = PLACES.find((q) => q.id === id)!, l = new T.Vector3(...p.look), c = new T.Vector3(...p.cam);
    const wide = id === "projects" ? (narrow() ? 1.36 : 0.95) : Math.min(1.9, Math.max(1, 1.45 / (narrow() ? cam.aspect * 1.9 : cam.aspect)));
    c.sub(l).multiplyScalar(wide).add(l);
    go(c, l, Math.min(3, 1.5 + pos.distanceTo(c) * 0.045), first ? 0 : Math.min(7, Math.hypot(pos.x - c.x, pos.z - c.z) * 0.32));
  }
  const n = images.length, one = (Math.PI * 2) / n;
  let index = 0;
  const snap = () => { world.spin.to = Math.round(world.spin.to / one) * one; };
  /** Turns the carousel the short way round to project i. */
  const turnTo = (i: number) => {
    const cur = Math.round(-world.spin.to / one); let d = (i - cur) % n; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
    world.spin.to = -(cur + d) * one; index = i;
  };
  const report = () => { const i = ((Math.round(-world.spin.to / one) % n) + n) % n; if (i !== index) { index = i; ev.project(i); } };

  /* Pointer */
  const m = new T.Vector2(), ray = new T.Raycaster();
  let down: [number, number] | null = null, px = 0, py = 0, hot: PlaceId | null = null, wheelT = 0;
  const hit = (e: PointerEvent) => {
    m.set((e.clientX / W) * 2 - 1, 1 - (e.clientY / H) * 2); ray.setFromCamera(m, cam);
    return (ray.intersectObjects(world.hits)[0]?.object.userData.id as PlaceId) ?? null;
  };
  const onMove = (e: PointerEvent) => {
    px = (e.clientX / W) * 2 - 1; py = 1 - (e.clientY / H) * 2;
    if (mode === "place" && place === "projects") {
      if (down && e.target === canvas || down) { world.spin.to += e.movementX * 0.0055; report(); }
      canvas.style.cursor = down ? "grabbing" : "grab"; return;
    }
    const id = e.target === canvas && mode === "explore" && !down ? hit(e) : null;
    if (id !== hot) { hot = id; ev.hover(id); }
    canvas.style.cursor = id ? "pointer" : mode === "explore" ? (down ? "grabbing" : "grab") : "";
  };
  const onDown = (e: PointerEvent) => { down = [e.clientX, e.clientY]; if (mode === "explore") ev.moved(); };
  const onUp = (e: PointerEvent) => {
    if (!down) return;
    const tap = Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 6; down = null;
    if (mode === "place" && place === "projects") { snap(); report(); return; }
    if (tap && mode === "explore" && e.target === canvas) { const id = hit(e); if (id) ev.select(id); }
  };
  const onWheel = (e: WheelEvent) => {
    if (mode === "explore") { ev.moved(); return; }
    if (mode !== "place" || place !== "projects") return;
    const t = performance.now(); if (t - wheelT < 220 || Math.abs(e.deltaY) + Math.abs(e.deltaX) < 4) return; wheelT = t;
    world.spin.to -= Math.sign(e.deltaY || e.deltaX) * one; snap(); report();
  };
  canvas.addEventListener("pointerdown", onDown); addEventListener("pointermove", onMove); addEventListener("pointerup", onUp); addEventListener("pointercancel", onUp);
  canvas.addEventListener("wheel", onWheel, { passive: true }); addEventListener("resize", size);

  size();
  const spot = (id: PlaceId) => new T.Vector3(...PLACES.find((p) => p.id === id)!.bot);
  bot.jump(new T.Vector3(1.35, 0.12, 4.75));

  const v = new T.Vector3(), clock = new T.Clock();
  let time = 20, slow = 0, frames = 0;
  function frame() {
    const raw = clock.getDelta(), dt = Math.min(raw, 0.05); time += calm ? dt * 0.35 : dt;
    // drop the costly effects if this computer struggles
    if (composer && document.visibilityState === "visible" && ++frames > 40) { slow = slow * 0.96 + raw * 0.04; if (slow > 0.036 && ao) { ao.enabled = false; slow = 0; frames = 0; if (r.getPixelRatio() > 1) { r.setPixelRatio(1); composer.setSize(W, H, false); } ao = null; } }
    world.tick(dt, time);
    if (move) {
      move.k = Math.min(1, move.k + dt / move.len); const e = ease(move.k);
      pos.lerpVectors(move.a, move.b, e); pos.y += Math.sin(e * Math.PI) * move.lift; look.lerpVectors(move.c, move.d, e);
      if (move.k >= 1) { const end = move.end; move = null; end?.(); }
      cam.position.copy(pos); cam.lookAt(look);
    } else if (mode === "explore") { ctl.update(); ctl.target.x = T.MathUtils.clamp(ctl.target.x, -15, 14); ctl.target.z = T.MathUtils.clamp(ctl.target.z, -11, 10); ctl.target.y = T.MathUtils.clamp(ctl.target.y, 0, 3); pos.copy(cam.position); look.copy(ctl.target); }
    else { cam.position.copy(pos); cam.lookAt(look); }
    if (mode !== "explore" && !calm) { const d = pos.distanceTo(look) * 0.022; cam.translateX(px * d); cam.translateY(py * d * 0.6); cam.lookAt(look); }
    const s = 1 - Math.exp(-dt * 4.5); shiftX += (wantX - shiftX) * s; shiftY += (wantY - shiftY) * s;
    cam.setViewOffset(W, H, shiftX, shiftY, W, H);
    bot.update(dt, time, cam.position, px, py);
    cam.updateMatrixWorld();
    setTilt(!(mode === "place" && place === "projects"));
    if (composer) composer.render(dt); else r.render(scene, cam);
    pins.forEach((el, id) => {
      const p = PLACES.find((q) => q.id === id)!; v.set(p.at[0], p.at[1] + p.top, p.at[2]).project(cam);
      el.style.transform = `translate(${((v.x + 1) / 2) * W}px,${Math.max(narrow() ? 104 : 124, ((1 - v.y) / 2) * H)}px) translate(-50%,-100%)`;
    });
  }
  // build the shaders before showing anything
  frame(); await new Promise((q) => setTimeout(q, 30));
  clock.getDelta();
  r.setAnimationLoop(frame);
  ev.ready();

  return {
    hello() { mode = "intro"; place = null; offset(false); const s = narrow(); if (s) wantY = H * 0.24; go(s ? new T.Vector3(2.3, 2.1, 11.2) : hello.pos, s ? new T.Vector3(1.3, 1.35, 4.2) : hello.look, 4.2, -4, () => bot.wave(3)); },
    explore() {
      if (place === "projects") world.spin.open = 0;
      mode = "explore"; place = null; offset(false); bot.fly(new T.Vector3(1.35, 0.12, 4.75));
      go(home.pos, home.look, 2.6, 0, () => { ctl.target.copy(look); cam.position.copy(pos); ctl.enabled = true; ctl.update(); });
    },
    visit(id: PlaceId) {
      if (place === "projects" && id !== "projects") world.spin.open = 0;
      const first = mode === "intro"; mode = "place"; place = id; offset(true); aim(id, first && id === "about"); bot.fly(spot(id)); hot = null; ev.hover(null);
      if (id === "projects") { world.spin.open = 1; turnTo(index); ev.project(index); }
      if (id === "awards") setTimeout(world.cheer, calm ? 0 : 1900);
    },
    project: turnTo,
    wave: () => bot.wave(),
    stats: () => ({ calls: r.info.render.calls, tris: r.info.render.triangles, slow, low, ao: !!ao }),
    dispose() {
      r.setAnimationLoop(null); ctl.dispose(); composer?.dispose(); r.dispose();
      canvas.removeEventListener("pointerdown", onDown); removeEventListener("pointermove", onMove); removeEventListener("pointerup", onUp); removeEventListener("pointercancel", onUp); canvas.removeEventListener("wheel", onWheel); removeEventListener("resize", size);
    },
  };
}
