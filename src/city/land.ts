import * as T from "three";

/** The island is a soft union of rounded boxes: [x, z, half width, half depth, corner radius]. */
const SHAPES: number[][] = [
  [0, -0.6, 13.4, 9.4, 4],
  [0, -13.5, 11, 5, 4.5],
  [-15.6, 1.8, 4.2, 4.2, 3.4],
  [-6, 11, 5.2, 4.6, 4.4],
  [14.6, 8.6, 3, 2.9, 2.7],
];
const SMOOTH = 2.2;

export function shore(x: number, z: number) {
  let d = 1e3;
  for (const [cx, cz, hx, hz, r] of SHAPES) {
    const qx = Math.abs(x - cx) - hx + r, qz = Math.abs(z - cz) - hz + r;
    const b = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - r;
    const h = Math.max(SMOOTH - Math.abs(d - b), 0) / SMOOTH;
    d = Math.min(d, b) - h * h * SMOOTH * 0.25;
  }
  return d;
}

const shoreGLSL = `float shore(vec2 p){float d=1e3,b,h;vec2 q;${SHAPES.map(
  ([x, z, hx, hz, r]) =>
    `q=abs(p-vec2(${x.toFixed(2)},${z.toFixed(2)}))-vec2(${(hx - r).toFixed(2)},${(hz - r).toFixed(2)});b=length(max(q,0.))+min(max(q.x,q.y),0.)-${r.toFixed(2)};h=max(${SMOOTH.toFixed(1)}-abs(d-b),0.)/${SMOOTH.toFixed(1)};d=min(d,b)-h*h*${SMOOTH.toFixed(1)}*.25;`
).join("")}return d;}`;

const ss = T.MathUtils.smoothstep;
export const WATER = -0.5;

export function height(x: number, z: number) {
  const s = shore(x, z) + Math.sin(x * 1.3) * 0.12 + Math.cos(z * 1.7 + x) * 0.12;
  let h = -ss(s, -1.5, 2.6) * 2.4;
  const hill = 4.1 * Math.exp(-(((x + 4.5) / 5.2) ** 2) - ((z + 14.6) / 2.5) ** 2) + 2.6 * Math.exp(-(((x - 5.5) / 4.4) ** 2) - ((z + 14.4) / 2.3) ** 2);
  h += hill * ss(-s, 0, 2.5);
  return h;
}

export function makeLand() {
  const g = new T.PlaneGeometry(56, 50, 190, 170);
  g.rotateX(-Math.PI / 2);
  g.translate(0, 0, -2);
  const p = g.attributes.position, col = new Float32Array(p.count * 3);
  const sand = new T.Color("#f0cf97"), wet = new T.Color("#c79a68"), grass = new T.Color("#8fae4b"), dark = new T.Color("#5f8f45"), c = new T.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), z = p.getZ(i), y = height(x, z), s = shore(x, z);
    p.setY(i, y);
    const n = Math.sin(x * 1.1 + Math.sin(z * 0.9) * 2) * Math.cos(z * 1.3 + Math.sin(x * 0.7) * 1.6);
    c.copy(grass).lerp(dark, T.MathUtils.clamp(0.35 + n * 0.35 + y * 0.09, 0, 1));
    c.lerp(sand, ss(s + n * 0.18, -1.75, -1.35)).lerp(wet, ss(-y, 0.34, 0.6));
    col.set([c.r, c.g, c.b], i * 3);
  }
  g.setAttribute("color", new T.BufferAttribute(col, 3));
  g.computeVertexNormals();
  const m = new T.Mesh(g, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }));
  m.receiveShadow = true;
  return m;
}

export const SKY = { low: new T.Color("#ffd3a0"), mid: new T.Color("#f6a58c"), top: new T.Color("#7583bd") };

export function makeSky() {
  const m = new T.Mesh(
    new T.SphereGeometry(220, 32, 24),
    new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { a: { value: SKY.low }, b: { value: SKY.mid }, c: { value: SKY.top }, s: { value: new T.Vector3(-0.62, 0.1, -1).normalize() } },
      vertexShader: "varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: "uniform vec3 a,b,c,s;varying vec3 d;void main(){vec3 n=normalize(d);float h=n.y;vec3 k=mix(a,b,smoothstep(.0,.16,h));k=mix(k,c,smoothstep(.1,.62,h));float g=max(dot(n,s),0.);k+=vec3(1.,.62,.28)*(pow(g,28.)*.55+smoothstep(.9982,.9988,g)*2.4);gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    })
  );
  m.renderOrder = -2;
  return m;
}

export function makeWater() {
  const u = { t: { value: 0 }, sky: { value: SKY.low }, near: { value: new T.Color("#4fd0c0") }, mid: { value: new T.Color("#1f93a6") }, deep: { value: new T.Color("#2468a8") }, haze: { value: new T.Color("#e59ca6") } };
  const m = new T.Mesh(
    new T.PlaneGeometry(420, 420),
    new T.ShaderMaterial({
      uniforms: u, transparent: true,
      vertexShader: "varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}",
      fragmentShader: `uniform float t;uniform vec3 sky,near,mid,deep,haze;varying vec3 w;${shoreGLSL}
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=w.xz;float s=shore(p);float n=noise(p*.9+t*.25),n2=noise(p*.32-t*.12);
float e=s+(n-.5)*.7;
vec3 c=mix(near,mid,smoothstep(.2,3.6,e));c=mix(c,deep,smoothstep(3.,15.,s+n2*3.));
float band=smoothstep(.16,.02,abs(e-.28-sin(t*.7)*.13));
float ring=fract(s*.34-t*.1+n2*.5);float w1=smoothstep(.07,.0,abs(ring-.5))*smoothstep(.42,.62,n)*smoothstep(8.5,1.2,s);
c=mix(c,vec3(1.,.97,.9),clamp(band*.85+w1*.55,0.,1.));
vec3 v=normalize(cameraPosition-w);float fr=pow(1.-max(v.y,0.),4.);
c=mix(c,haze,fr*.62);
float gl=noise(vec2(p.x*1.4,p.y*3.6)+vec2(t*.5,-t*.7))*noise(vec2(p.x*2.1,p.y*5.)-vec2(t*.3,t*.4));
c+=vec3(1.,.72,.42)*smoothstep(.58,.76,gl)*(.14+fr*.9);
float f=smoothstep(45.,170.,distance(cameraPosition,w));c=mix(c,mix(haze,sky,f),f);
gl_FragColor=vec4(c,mix(.72,1.,smoothstep(-.6,1.6,s)));
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`,
    })
  );
  m.rotation.x = -Math.PI / 2;
  m.position.y = WATER;
  return { mesh: m, u };
}
