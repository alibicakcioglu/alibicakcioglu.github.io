// Slow Light · BAYKUŞ — tüy tüy kurulan gövde, göz ve hareket. Kural bilmez: yalnızca verilen ruh halini oynar.
import * as THREE from './vendor/three.module.js';

const V3 = THREE.Vector3, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), mix = (a, b, k) => a + (b - a) * k, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = (k) => (rnd() - 0.5) * k;
const C = (hex) => new THREE.Color(hex), UP = new V3(0, 1, 0);

// ---- altı baykuş, altı karakter ----
export const KINDS = [
  { name: 'Snow', size: 0.54, breast: '#f4f1e8', back: '#eceae2', dark: '#35363d', face: '#fffdf8', rim: '#cfcabc', brow: '#ffffff', iris: '#ffc21f', beak: '#23232a', tuft: 0, pattern: 'flecks', disc: 1 },
  { name: 'Rust', size: 0.60, breast: '#d19a5c', back: '#7b5231', dark: '#24150c', face: '#c99a66', rim: '#24150d', brow: '#ecd3aa', iris: '#ff6a10', beak: '#2a2522', tuft: 1, pattern: 'streaks', disc: 1 },
  { name: 'Ash', size: 0.60, breast: '#b4b5b8', back: '#6d7077', dark: '#26282d', face: '#c3c3c2', rim: '#1d1e22', brow: '#f5f4ef', iris: '#ffe04a', beak: '#d9a63a', tuft: 0, pattern: 'bars', disc: 1.14, rings: true },
  { name: 'Moss', size: 0.50, breast: '#c9ad78', back: '#6d5a35', dark: '#2a2110', face: '#d9c08e', rim: '#3a2c14', brow: '#f1e3bf', iris: '#b6e83c', beak: '#b9a45a', tuft: 0.55, pattern: 'streaks', disc: 1 },
  { name: 'Dusk', size: 0.52, breast: '#fbeed8', back: '#cf974c', dark: '#5d4224', face: '#fff9ef', rim: '#8d5a2a', brow: '#fff6e6', iris: '#35d8ff', beak: '#e6cfae', tuft: 0, pattern: 'spots', disc: 1.06, heart: true },
  { name: 'Pip', size: 0.36, breast: '#d9d0c3', back: '#94867a', dark: '#4a4038', face: '#efe6d9', rim: '#7d6f62', brow: '#ffffff', iris: '#ffab24', beak: '#6b5f45', tuft: 0, pattern: 'flecks', disc: 1.02, baby: true }
];

// ---- tüy dokusu: dört sütun (düz, çizgi, bant, benek) ----
export function featherTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d'); seed = 5;
  for (let k = 0; k < 4; k++) {
    const X = k * 256, m = X + 128; x.save(); x.beginPath(); x.rect(X, 0, 256, 512); x.clip(); x.fillStyle = '#f2f2f2'; x.fillRect(X, 0, 256, 512);
    if (k === 1) { const g = x.createLinearGradient(0, 512, 0, 60); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(0.8, 'rgba(0,0,0,.95)'); g.addColorStop(1, 'rgba(0,0,0,.9)'); x.fillStyle = g; x.beginPath(); x.moveTo(m, 512); x.bezierCurveTo(m - 46, 380, m - 62, 190, m, 70); x.bezierCurveTo(m + 62, 190, m + 46, 380, m, 512); x.fill(); }
    if (k === 2) for (let b = 0; b < 4; b++) { const y = 92 + b * 112; x.strokeStyle = 'rgba(0,0,0,.86)'; x.lineWidth = 34; x.beginPath(); x.moveTo(X - 10, y + 34 + jit(10)); x.quadraticCurveTo(m, y - 26, X + 266, y + 34 + jit(10)); x.stroke(); }
    if (k === 3) { x.fillStyle = 'rgba(0,0,0,.55)'; x.fillRect(X, 0, 256, 34); x.fillStyle = 'rgba(0,0,0,.9)'; x.beginPath(); x.ellipse(m, 118, 34, 46, 0, 0, 7); x.fill(); }
    for (let i = 0; i < 230; i++) { const y = i * 2.6 - 40, d = rnd(); x.strokeStyle = d < 0.5 ? 'rgba(0,0,0,' + (0.05 + d * 0.22) + ')' : 'rgba(255,255,255,' + (d - 0.45) * 0.42 + ')'; x.lineWidth = 1 + rnd() * 1.6; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(m, y + 70); x.quadraticCurveTo(m + s * 60, y + 34, m + s * 132, y - 14); x.stroke(); } }
    const e = x.createLinearGradient(X, 0, X + 256, 0); e.addColorStop(0, 'rgba(0,0,0,.42)'); e.addColorStop(0.16, 'rgba(0,0,0,0)'); e.addColorStop(0.84, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = e; x.fillRect(X, 0, 256, 512);
    x.strokeStyle = 'rgba(255,250,235,.75)'; x.lineWidth = 5; x.beginPath(); x.moveTo(m, 512); x.lineTo(m, 40); x.stroke(); x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

// Tüyleri tek geometride toplayan küçük fabrika
const SHORT = [[0, 0.62], [0.5, 1], [0.84, 0.78], [1, 0.1]], LONG = [[0, 0.34], [0.22, 0.78], [0.55, 1], [0.86, 0.82], [1, 0.12]];
class Plume {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; this.a = new V3(); this.b = new V3(); this.o = new V3(); }
  add(at, dir, out, len, wid, opt) {
    const { root, tip, col = 0, bend = 0, soft = 0.6, rows = SHORT, dome = 0.2 } = opt, side = this.a.crossVectors(dir, out).normalize(), face = this.b.crossVectors(side, dir).normalize(), base = this.p.length / 3;
    rows.forEach(([t, w], r) => {
      const shade = smooth(0, 0.62, t); for (let k = -1; k <= 1; k++) {
        const x = k * wid * w * 0.5, z = -bend * t * t * len + (k ? 0 : dome * wid * w), o = this.o;
        this.p.push(at.x + side.x * x + dir.x * t * len + face.x * z, at.y + side.y * x + dir.y * t * len + face.y * z, at.z + side.z * x + dir.z * t * len + face.z * z);
        o.copy(face).addScaledVector(side, k * 0.55).addScaledVector(dir, bend * t * 1.2).normalize().lerp(out, soft).normalize(); this.n.push(o.x, o.y, o.z);
        this.c.push(mix(root.r, tip.r, shade), mix(root.g, tip.g, shade), mix(root.b, tip.b, shade)); this.u.push((col + 0.5 + k * 0.47) / 4, 0.02 + t * 0.96);
      }
      if (r) for (let k = 0; k < 2; k++) { const a = base + (r - 1) * 3 + k, b = base + r * 3 + k; this.i.push(a, a + 1, b, b, a + 1, b + 1); }
    });
  }
  geometry() { const g = new THREE.BufferGeometry(), f = (v, k) => new THREE.Float32BufferAttribute(v, k); g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.u, 2)); g.setIndex(this.i); return g; }
}

const NECK = 0.735;
// ---- gövde kesiti: ayak ucundan boyna (y, rx, rz, z) ----
const PROFILE = [[0.03, 0.05, 0.05, -0.05], [0.08, 0.15, 0.135, -0.035], [0.18, 0.218, 0.2, -0.008], [0.31, 0.254, 0.236, 0.012], [0.44, 0.258, 0.24, 0.018], [0.555, 0.238, 0.216, 0.014], [0.65, 0.204, 0.182, 0.008], [0.73, 0.168, 0.15, 0.004], [0.78, 0.13, 0.12, 0]];
function section(v) { const f = clamp(v, 0, 1) * (PROFILE.length - 1), i = Math.min(PROFILE.length - 2, Math.floor(f)), k = f - i, P = (n) => PROFILE[clamp(n, 0, PROFILE.length - 1)], a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2); return b.map((_, n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * k + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * k * k + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * k * k * k)); }
function skin(v, az, grow = 0) { const [y, rx, rz, z] = section(v); return new V3((rx + grow) * Math.sin(az), y, z + (rz + grow) * Math.cos(az)); }
function frame(v, az, grow = 0) { const p = skin(v, az, grow), a = skin(v - 0.02, az, grow), b = skin(v + 0.02, az, grow), l = skin(v, az - 0.03, grow), r = skin(v, az + 0.03, grow), down = a.sub(b).normalize(), out = down.clone().cross(r.sub(l)).normalize(); return { p, down, out }; }

const shadeOf = (c, k) => c.clone().multiplyScalar(k);
function bodyGeometry(K) {
  const P = new Plume(), breast = C(K.breast), back = C(K.back), dark = C(K.dark), rows = K.baby ? 14 : 17;
  for (let r = 0; r < rows; r++) {
    const v = mix(0.03, 1, r / (rows - 1)), [, rx, rz] = section(v), n = Math.max(7, Math.round((rx + rz) * 3.14 / (K.baby ? 0.062 : 0.05)));
    for (let i = 0; i < n; i++) {
      const az = (i + (r % 2) * 0.5 + jit(0.35)) / n * Math.PI * 2 - Math.PI, { p, down, out } = frame(v + jit(0.012), az), front = smooth(1.75, 1.05, Math.abs(az)), len = mix(0.085, 0.125, 1 - v) * (K.baby ? 1.15 : 1) * (1 + jit(0.2)), base = back.clone().lerp(breast, front);
      const mark = K.pattern === 'streaks' ? (rnd() < 0.62 + 0.3 * smooth(0.5, 0.9, v) ? 1 : 0) : K.pattern === 'bars' ? 2 : K.pattern === 'spots' ? (rnd() < 0.34 ? 3 : 0) : (rnd() < (front > 0.5 ? 0.16 : 0.42) ? 2 : 0);
      const tint = base.multiplyScalar(0.9 + rnd() * 0.2); if (K.pattern === 'spots' && front < 0.5) tint.lerp(C('#8f8b8c'), rnd() * 0.45);
      const dir = down.clone().addScaledVector(out, front > 0.4 ? 0.2 + rnd() * 0.12 : 0.05 + rnd() * 0.05).add(new V3(jit(0.22), jit(0.1), jit(0.22))).normalize();
      P.add(p.addScaledVector(out, 0.004), dir, out, len, len * 0.62, { root: shadeOf(tint, 0.3).lerp(dark, 0.12), tip: tint, col: mark, bend: 0.22, soft: 0.62 });
    }
  }
  return P.geometry();
}

// ---- baş: arkada çatı gibi dizilen tüyler, önde iki yüz diski ----
const HEAD = [0.232, 0.196, 0.2];
function headPoint(th, ph, k = 1) { return new V3(Math.sin(th) * Math.cos(ph) * HEAD[0] * k, Math.sin(th) * Math.sin(ph) * HEAD[1] * k, Math.cos(th) * HEAD[2] * k); }
function headGeometry(K) {
  const P = new Plume(), face = C(K.face), back = C(K.back), rim = C(K.rim), dark = C(K.dark), brow = C(K.brow), R = 0.112 * K.disc;
  for (let r = 0; r < 13; r++) {
    const th = mix(3.05, 0.92, r / 12), n = Math.max(5, Math.round(Math.sin(th) * 6.28 * 0.215 / 0.034));
    for (let i = 0; i < n; i++) {
      const ph = (i + (r % 2) * 0.5 + jit(0.3)) / n * 6.283, p = headPoint(th, ph), q = headPoint(th + 0.05, ph), out = new V3(p.x / HEAD[0] ** 2, p.y / HEAD[1] ** 2, p.z / HEAD[2] ** 2).normalize(), dir = q.sub(p).normalize().addScaledVector(UP, -0.55 * smooth(0.9, 2.2, th)); dir.addScaledVector(out, -dir.dot(out) + 0.16 + rnd() * 0.1).normalize();
      const crown = smooth(-0.3, 0.7, Math.sin(ph)), tint = back.clone().lerp(C(K.breast), 0.35 * (1 - crown) + (K.pattern === 'flecks' ? 0.5 : 0)).multiplyScalar(0.88 + rnd() * 0.24), mark = K.pattern === 'bars' ? 2 : K.pattern === 'spots' ? (rnd() < 0.3 ? 3 : 0) : K.pattern === 'streaks' ? (rnd() < 0.55 ? 1 : 0) : (rnd() < 0.22 ? 2 : 0), len = 0.062 * (K.baby ? 1.25 : 1) * (1 + jit(0.25));
      P.add(p, dir, out, len, len * 0.66, { root: shadeOf(tint, 0.32), tip: tint, col: mark, bend: 0.2, soft: 0.6 });
    }
  }
  for (let r = 0; r < 9; r++) for (let i = 0; i < 15; i++) { // alın: gagadan tepeye
    const y = mix(0.178, 0.055, r / 8), w = mix(0.13, 0.03, Math.pow(r / 8, 0.8)), px = ((i + (r % 2) * 0.5) / 14.5 - 0.5) * 2 * w; if ([-1, 1].some((s) => Math.hypot(px - s * 0.088, y - 0.012) < R * 0.93)) continue;
    const pz = Math.sqrt(Math.max(0.02, 1 - (px / HEAD[0]) ** 2 - (y / HEAD[1]) ** 2)) * HEAD[2] + 0.004, p = new V3(px, y, pz), out = new V3(px / HEAD[0] ** 2, y / HEAD[1] ** 2, pz / HEAD[2] ** 2).normalize(), dir = new V3(px * 2.5, 1, 0); dir.addScaledVector(out, -dir.dot(out)).normalize().addScaledVector(out, 0.14).normalize();
    const tint = back.clone().lerp(brow, 0.25 + 0.5 * r / 8 + (K.pattern === 'flecks' ? 0.3 : 0)).multiplyScalar(0.9 + rnd() * 0.2); P.add(p, dir, out, 0.044 + rnd() * 0.01, 0.026, { root: shadeOf(tint, 0.4), tip: tint, col: K.pattern === 'streaks' || K.pattern === 'bars' ? 1 : K.pattern === 'spots' && rnd() < 0.3 ? 3 : 0, bend: 0.2, soft: 0.6 });
  }
  // yüz diskleri: gözden dışarı ince tüyler
  for (const s of [-1, 1]) {
    const e = new V3(s * 0.088, 0.012, 0.142);
    for (let ring = 0; ring < 3; ring++) for (let i = 0; i < 54; i++) {
      const a = (i + ring * 0.33 + jit(0.4)) / 54 * 6.283, dx = Math.cos(a), dy = Math.sin(a), inner = dx * s < -0.2 ? smooth(-0.2, -1, dx * s) : 0; 
      const heart = K.heart ? 1 + 0.28 * Math.max(0, dy) * Math.max(0, dx * s) - 0.05 : 1, reach = R * heart * (1 - inner * 0.28), from = 0.046 + ring * 0.0215, p = new V3(e.x + dx * from, e.y + dy * from, e.z + 0.036 - from * 0.18), end = new V3(e.x + dx * reach, e.y + dy * reach, e.z + 0.026 - Math.abs(e.x + dx * reach) * 0.17), dir = end.clone().sub(p).normalize(), len = Math.min(reach - from, 0.056) * (1.05 + jit(0.15)); if (len < 0.008) continue;
      const out = new V3(dx * -0.25 + s * 0.12, dy * -0.2 + 0.05, 1).normalize(), tone = K.rings ? 0.62 + 0.38 * Math.abs(Math.sin((from + 0.012) * 150)) : 0.86 + rnd() * 0.18, tint = face.clone().lerp(back, 0.14 * ring * rnd()).multiplyScalar(tone * (0.72 + 0.28 * smooth(0.04, 0.075, from)));
      P.add(p, dir, out, len, 0.0135, { root: shadeOf(tint, 0.66), tip: tint, bend: -0.1, soft: 0.75, dome: 0.1 });
    }
    // yüzün koyu çerçevesi
    for (let i = 0; i < 64; i++) {
      const a = (i + jit(0.5)) / 64 * 6.283, dx = Math.cos(a), dy = Math.sin(a); if (dx * s < -0.62) continue; const heart = K.heart ? 1 + 0.28 * Math.max(0, dy) * Math.max(0, dx * s) - 0.05 : 1, reach = R * heart * (dx * s < -0.2 ? 1 - smooth(-0.2, -1, dx * s) * 0.28 : 1);
      const p = new V3(e.x + dx * reach * 0.96, e.y + dy * reach * 0.96, e.z + 0.026 - Math.abs(e.x + dx * reach) * 0.17), dir = new V3(dx, dy, -0.75).normalize(), out = new V3(dx * 0.5, dy * 0.5, 1).normalize(), tint = rim.clone().lerp(back, rnd() * 0.3);
      P.add(p, dir, out, 0.034 + rnd() * 0.012, 0.021, { root: tint, tip: shadeOf(tint, 1.1), bend: 0.25, soft: 0.5 });
    }
    // kaş: gagadan yukarı açılan açık tüyler
    for (let i = 0; i < 15; i++) { const k = i / 14, p = new V3(s * (0.010 + k * 0.034), 0.004 + k * 0.088, 0.206 - k * 0.026), dir = new V3(s * (0.16 + k * 0.62), 1 - k * 0.2, -0.16).normalize(); P.add(p, dir, new V3(s * 0.15, 0.25, 1).normalize(), 0.044 + k * 0.014, 0.018, { root: shadeOf(brow, 0.8), tip: brow, bend: 0.1, soft: 0.6 }); }
    for (let i = 0; i < 9; i++) { const k = i / 8, p = new V3(s * (0.014 + k * 0.01), 0.006 - k * 0.055, 0.206 - k * 0.012), dir = new V3(s * (0.95 - k * 0.2), -0.35 - k * 0.5, 0.05).normalize(); P.add(p, dir, new V3(s * 0.2, 0, 1).normalize(), 0.05, 0.013, { root: shadeOf(brow, 0.75), tip: brow, bend: 0.12, soft: 0.6 }); }
  }
  // çene altı: başla gövdeyi birleştiren yaka
  for (let r = 0; r < 4; r++) for (let i = 0; i < 26; i++) { const az = (i + (r % 2) * 0.5) / 26 * 6.283, y = -0.17 + r * 0.032, rad = 0.142 + r * 0.02, p = new V3(Math.sin(az) * rad, y, Math.cos(az) * rad * 0.9 + 0.01), out = new V3(Math.sin(az), -0.25, Math.cos(az)).normalize(), tint = back.clone().lerp(C(K.breast), smooth(1.9, 1.1, Math.abs(az > Math.PI ? az - 6.283 : az))).multiplyScalar(0.85 + rnd() * 0.2); P.add(p, new V3(out.x * 0.35, -1, out.z * 0.35).normalize(), out, 0.085, 0.05, { root: shadeOf(tint, 0.3), tip: tint, col: K.pattern === 'bars' ? 2 : 0, bend: 0.2, soft: 0.6 }); }
  return P.geometry();
}
function tuftGeometry(K, s) { const P = new Plume(), back = C(K.back), dark = C(K.dark), L = 0.15 * K.tuft; for (let i = 0; i < 11; i++) { const k = i / 10, tint = (i % 3 ? back : dark).clone().multiplyScalar(0.9 + rnd() * 0.3); P.add(new V3(s * (k - 0.5) * 0.055, jit(0.01), -k * 0.03), new V3(s * (0.25 + jit(0.25)), 1, -0.25 + jit(0.2)).normalize(), new V3(s * 0.2, 0.2, 1).normalize(), L * (0.65 + 0.45 * Math.sin(k * 3.1)), 0.026, { root: shadeOf(tint, 0.5), tip: tint, bend: 0.12, soft: 0.5, rows: LONG }); } return P.geometry(); }

function taper(points, r0, r1, sides = 8, seg = 10, power = 1) {
  const curve = new THREE.CatmullRomCurve3(points), fr = curve.computeFrenetFrames(seg), p = [], n = [], idx = [], u = [];
  for (let i = 0; i <= seg; i++) { const t = i / seg, c = curve.getPoint(t), r = mix(r0, r1, Math.pow(t, power)); for (let k = 0; k <= sides; k++) { const a = k / sides * 6.283, o = fr.normals[i].clone().multiplyScalar(Math.cos(a)).addScaledVector(fr.binormals[i], Math.sin(a)); p.push(c.x + o.x * r, c.y + o.y * r, c.z + o.z * r); n.push(o.x, o.y, o.z); u.push(k / sides, t); } }
  for (let i = 0; i < seg; i++) for (let k = 0; k < sides; k++) { const a = i * (sides + 1) + k, b = a + sides + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(idx); return g;
}
function join(list) { const o = { p: [], n: [], i: [] }; list.forEach((g) => { const b = o.p.length / 3; o.p.push(...g.attributes.position.array); o.n.push(...g.attributes.normal.array); (g.index ? [...g.index.array] : [...Array(g.attributes.position.count).keys()]).forEach((v) => o.i.push(v + b)); }); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(o.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(o.n, 3)); g.setIndex(o.i); return g; }

// ---- kanat: her uçuş tüyünün iki yeri var — gövdeye katlı ve açık ----
function wingLayout() {
  const list = [], X = new V3(1, 0, 0);
  const push = (kind, u, fold, open) => list.push({ kind, u, fold, open });
  const pose = (p, dir, out, len, wid) => { const y = dir.clone().normalize(), x = y.clone().cross(out).normalize(), z = x.clone().cross(y).normalize(), m = new THREE.Matrix4().makeBasis(x, y, z); return { p, q: new THREE.Quaternion().setFromRotationMatrix(m), s: new V3(wid, len, len) }; };
  const shell = (v, az, grow) => frame(v, az, grow), S = new V3(0.17, 0.58, -0.02); // omuz
  // açık kanat: x yana, −y arkaya (firar kenarı), −z üst yüz
  const flat = (x, y, ang, len, wid, lift) => pose(new V3(S.x + x, S.y + y, S.z - lift), new V3(Math.cos(ang), -Math.sin(ang), 0.05), new V3(0, 0.05, -1), len, wid);
  const wrap = (v0, az0, g0, v1, az1, g1, wid) => { const a = shell(v0, az0, g0), t = skin(v1, az1, g1), d = t.sub(a.p), n = shell((v0 + v1) / 2, (az0 + az1) / 2, 0).out; return pose(a.p, d, n, d.length(), wid); };
  for (let i = 0; i < 10; i++) { const k = i / 9, a = wrap(mix(0.5, 0.56, k), mix(1.12, 1.95, k), 0.026 + (9 - i) * 0.0014, 0.12, mix(1.95, 2.75, k), 0.045, 0.074), tip = new V3(0.055 + (1 - k) * 0.03, 0.02 - (1 - k) * 0.05, -0.2 - k * 0.03).sub(a.p); push('flight', 0.62 + (1 - k) * 0.38, i < 7 ? pose(a.p, tip, new V3(0.75, 0.1, -0.45).normalize(), tip.length(), 0.07) : a, flat(mix(0.78, 0.5, k), mix(0.05, 0.03, k), mix(0.16, 1.22, Math.pow(k, 0.85)), mix(0.44, 0.42, Math.abs(k - 0.35)), 0.088, 0.004 * k)); }
  for (let i = 0; i < 10; i++) { const k = i / 9; push('flight', 0.58 * (1 - k), wrap(0.62, mix(1.2, 2.8, k), 0.036, mix(0.2, 0.32, k), mix(1.55, 2.95, k), 0.05 + i * 0.0008, 0.09), flat(mix(0.48, 0.02, k), mix(0.028, -0.01, k), mix(1.28, 1.62, k), mix(0.38, 0.3, k), 0.088, 0.004)); }
  [[0.7, 0.4, 14, 0.044, 0.55, 0.115], [0.79, 0.55, 14, 0.047, 0.38, 0.09], [0.87, 0.67, 13, 0.047, 0.24, 0.075]].forEach(([v, v1, n, grow, openLen, w], row) => { for (let i = 0; i < n; i++) { const k = i / (n - 1), az = mix(0.86, 2.85, k), x = mix(0.84, 0.0, k), ang = x > 0.5 ? mix(1.2, 0.25, (x - 0.5) / 0.34) : mix(1.62, 1.28, x / 0.5), dip = 0.05 * Math.sin(k * 3); push('cover', x, wrap(v - dip, az, grow - 0.006, v1 - dip, az + 0.12, grow + 0.012, w), flat(x, 0.055 - Math.max(0, x - 0.6) * 0.02 + row * 0.012, ang, openLen * 0.42, 0.075, 0.014 + row * 0.008)); } });
  for (let i = 0; i < 14; i++) { const k = i / 13, x = mix(0.86, 0.0, k), az = mix(0.8, 2.7, k); push('cover', x, wrap(0.94, az, 0.03, 0.8, az + 0.08, 0.058, 0.06), flat(x, 0.09, 1.0, 0.09, 0.065, 0.03)); }
  return { list, S };
}
function flightGeometry(col) { const P = new Plume(), g = C('#7d7d7d'), w = C('#ffffff'); P.add(new V3(), new V3(0, 1, 0), new V3(0, 0, 1), 1, 1, { root: g, tip: w, col, bend: 0.1, soft: 0.25, rows: LONG, dome: 0.06 }); return P.geometry(); }

// ---- göz: iris lifleri, büyüyen göz bebeği, fener yansıması ve karanlıkta parlama ----
function eyeMaterial(iris, U) {
  return new THREE.ShaderMaterial({
    uniforms: { uIris: { value: C(iris) }, uPupil: { value: 0.45 }, uGlow: { value: 1 }, ...U },
    vertexShader: 'varying vec3 vL,vN,vW;void main(){vL=normalize(position);vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
    fragmentShader: `varying vec3 vL,vN,vW;uniform vec3 uIris,uLamp,uMoon,uLampC;uniform float uPupil,uGlow,uLampI;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 L0=normalize(vL),N=normalize(vN),V=normalize(cameraPosition-vW),L=uLamp-vW;float d=length(L);L/=d;
 float r=acos(clamp(L0.z,-1.,1.))/.92,a=atan(L0.y,L0.x);
 float fib=n(vec2(a*11.,r*2.))*.6+n(vec2(a*27.+4.,r*3.))*.4;
 vec3 ir=mix(uIris*1.5+.06,uIris*.62,smoothstep(uPupil,1.,r));ir*=.62+.7*fib;ir*=mix(1.,.35,smoothstep(.8,1.,r));ir+=uIris*.5*smoothstep(uPupil+.16,uPupil,r);
 float p=smoothstep(uPupil-.035,uPupil+.035,r);vec3 c=mix(vec3(.004),ir,p)*smoothstep(1.1,.98,r);
 float att=uLampI/(.35+d*d*.32),dif=.22+.78*max(dot(N,L),0.);vec3 lit=uLampC*att*dif+vec3(.05,.09,.16);
 vec3 o=c*lit;
 float near=smoothstep(9.,2.,d),ret=pow(max(dot(V,L),0.),5.)*(.35+.65*near),face=smoothstep(.15,.75,dot(N,V));
 o+=mix(uIris*(1.-near)*.8,ir,p)*(ret*1.1+.34)*face*uGlow*smoothstep(1.12,.86,r);
 vec3 R=reflect(-V,N);float s=dot(R,L);o+=uLampC*(smoothstep(.885,.93,s)*4.5+pow(max(s,0.),30.)*.3)*min(att+.25,1.5);
 o+=vec3(.55,.75,1.)*smoothstep(.945,.972,dot(R,normalize(vec3(-.42,.72,.55))))*.9;
 o+=vec3(.6,.8,1.)*smoothstep(.965,.982,dot(R,uMoon))*1.5;float F=.03+.6*pow(1.-max(dot(N,V),0.),4.);o+=vec3(.12,.22,.42)*smoothstep(-.1,.9,R.y)*F*1.6;
 gl_FragColor=vec4(o,1.);}`
  });
}

// ---- tek baykuş ----
const shared = {};
export function createOwl(kind, U, i = 0) {
  const K = KINDS[kind]; seed = 101 + kind * 977;
  shared.map = shared.map || featherTexture(); shared.lay = shared.lay || wingLayout(); shared.f = shared.f || [0, 1, 2, 3].map(flightGeometry);
  const soften = (m, rim = 1) => { m.onBeforeCompile = (sh) => { sh.uniforms.uRim = U.uRim; sh.fragmentShader = 'uniform vec3 uRim;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.56,.5)*(.4+diffuseColor.g),.5);').replace('#include <opaque_fragment>', `{float q=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b));outgoingLight/=1.+max(q-1.15,0.)*.85;float e=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),2.6);outgoingLight+=uRim*e*(.25+diffuseColor.rgb)*${rim.toFixed(2)}*smoothstep(-.5,.9,normal.y+.35);}\n#include <opaque_fragment>`); }; return m; };
  const feather = shared.feather = shared.feather || soften(new THREE.MeshStandardMaterial({ map: shared.map, vertexColors: true, roughness: 0.86, side: THREE.DoubleSide, envMapIntensity: 0.4 }));
  const flat = (color, rough = 0.8) => soften(new THREE.MeshStandardMaterial({ color, roughness: rough, envMapIntensity: 0.5 }), 0.5);
  const root = new THREE.Group(), tilt = new THREE.Group(), torso = new THREE.Group(), neck = new THREE.Group(), head = new THREE.Group(); root.add(tilt); tilt.add(torso); torso.add(neck); neck.add(head); root.scale.setScalar(K.size); neck.position.set(0, NECK, 0.01); head.position.set(0, 0.138, 0.012); head.scale.setScalar(K.baby ? 1.16 : 1.07); root.userData.kind = K;
  const mesh = (g, m, to, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; to.add(o); return o; };
  // gövde ve baş
  const under = flat(shadeOf(C(K.back), 0.35), 1), core = []; for (let r = 0; r <= 12; r++) { const [y, rx] = section(r / 12); core.push(new THREE.Vector2(Math.max(0.001, rx - 0.012), y)); } mesh(new THREE.LatheGeometry(core, 20).scale(1, 1, 0.92), under, torso); mesh(bodyGeometry(K), feather, torso);
  mesh(new THREE.SphereGeometry(1, 24, 18).scale(HEAD[0] * 0.95, HEAD[1] * 0.95, HEAD[2] * 0.9), under, head); mesh(headGeometry(K), feather, head);
  mesh(new THREE.SphereGeometry(1, 20, 14).scale(0.17, 0.15, 0.05).translate(0, 0, 0.135), flat(shadeOf(C(K.face), 0.5), 1), head, false);
  const horn = flat(K.beak, 0.32); mesh(taper([new V3(0, 0.004, 0.188), new V3(0, -0.012, 0.222), new V3(0, -0.042, 0.232), new V3(0, -0.076, 0.214)], 0.021, 0.003, 10, 12, 1.4), horn, head); mesh(taper([new V3(0, -0.03, 0.19), new V3(0, -0.05, 0.208), new V3(0, -0.064, 0.205)], 0.014, 0.004, 8, 6), horn, head, false);
  const eyeR = K.baby ? 0.066 : 0.059, lidMat = flat(shadeOf(C(K.face), 0.62).lerp(C(K.rim), 0.25), 0.95), ringMat = flat('#0b0a0c', 0.4), eyes = [-1, 1].map((s) => {
    const g = new THREE.Group(); g.position.set(s * 0.088, 0.013, 0.139); g.rotation.set(-0.03, s * 0.2, 0); head.add(g); const m = eyeMaterial(K.iris, U), ball = new THREE.Mesh(new THREE.SphereGeometry(eyeR, 36, 24), m); g.add(ball);
    g.add(new THREE.Mesh(new THREE.TorusGeometry(eyeR * 0.94, 0.0055, 8, 40).translate(0, 0, eyeR * 0.3), ringMat));
    const cap = new THREE.SphereGeometry(eyeR * 1.07, 28, 12, 0, 6.283, 0, Math.PI / 2), up = new THREE.Mesh(cap, lidMat), low = new THREE.Mesh(cap, lidMat); g.add(up, low); return { g, m, up, low, s };
  });
  const tufts = K.tuft ? [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.118, 0.142, 0.075); head.add(g); mesh(tuftGeometry(K, s), feather, g); return g; }) : [];
  // kanatlar, kuyruk, ayaklar
  const { list, S } = shared.lay, back = C(K.back), pale = C(K.breast), tone = (it, n) => { const c = back.clone().lerp(pale, it.kind === 'flight' ? 0.12 : 0.1 + rnd() * 0.2).multiplyScalar(0.82 + rnd() * 0.3); if (K.pattern === 'spots') c.lerp(C('#9a9698'), rnd() * 0.5); if (K.pattern === 'flecks' && !K.baby) c.lerp(C('#ffffff'), 0.4); return c; };
  const fl = list.filter((x) => x.kind === 'flight'), co = list.filter((x) => x.kind === 'cover'), wings = [-1, 1].map((s) => { const g = new THREE.Group(); torso.add(g); const parts = [[fl, shared.f[2]], [co, shared.f[K.pattern === 'spots' ? 3 : K.pattern === 'streaks' ? 1 : K.pattern === 'bars' ? 2 : 0]]].map(([L, geo]) => { const o = new THREE.InstancedMesh(geo, feather, L.length); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; L.forEach((it, n) => o.setColorAt(n, tone(it, n))); g.add(o); return { L, o }; }); return { s, g, parts }; });
  const tail = new THREE.InstancedMesh(shared.f[2], feather, 10); tail.castShadow = true; tail.frustumCulled = false; for (let n = 0; n < 10; n++) tail.setColorAt(n, tone({ kind: 'flight' }, n)); torso.add(tail);
  const feet = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(s * 0.075, 0.1, 0.02); tilt.add(g); const P = new Plume(); for (let r = 0; r < 5; r++) for (let n = 0; n < 11; n++) { const a = (n + r % 2 * 0.5) / 11 * 6.283, o = new V3(Math.sin(a), -0.1, Math.cos(a)).normalize(), rad = 0.03 + r * 0.011, t = pale.clone().multiplyScalar(0.8 + rnd() * 0.25); P.add(new V3(o.x * rad, -0.05 + r * 0.03, o.z * rad), new V3(o.x * 0.25, -1, o.z * 0.25).normalize(), o, 0.055, 0.034, { root: shadeOf(t, 0.35), tip: t, bend: 0.15 }); } mesh(P.geometry(), feather, g);
    const toe = join([[-0.034, 0.075, 0.1], [0, 0.088, 0], [0.034, 0.075, -0.1], [0, -0.055, 0]].map(([x, z, r]) => taper([new V3(x * 0.4, -0.082, z * 0.1), new V3(x, -0.078, z * 0.6), new V3(x * 1.15, -0.097, z)], 0.0145, 0.009, 7, 6))), claw = join([[-0.034, 0.075], [0, 0.088], [0.034, 0.075], [0, -0.055]].map(([x, z]) => { const d = Math.sign(z); return taper([new V3(x * 1.15, -0.094, z), new V3(x * 1.2, -0.102, z + d * 0.017), new V3(x * 1.2, -0.128, z + d * 0.02)], 0.0085, 0.0012, 6, 5); })); mesh(toe, flat('#8d7f62', 0.6), g); mesh(claw, flat('#15131a', 0.3), g); return g; });

  // ---- kanat duruşu ----
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new V3(), SC = new V3(), Rz = new THREE.Matrix4(), T1 = new THREE.Matrix4(), T2 = new THREE.Matrix4(), T3 = new THREE.Matrix4(), T4 = new THREE.Matrix4(); let wingKey = '';
  function setWings(open, flap, hand, spread) {
    const key = [open.toFixed(3), flap.toFixed(3), hand.toFixed(3), spread.toFixed(2)].join(); if (key === wingKey) return; wingKey = key; const o = smooth(0, 1, open);
    wings.forEach(({ s, g, parts }) => { g.scale.x = s; parts.forEach(({ L, o: im }) => { L.forEach((it, n) => {
      const a = it.fold, b = it.open; P.lerpVectors(a.p, b.p, o); Q.slerpQuaternions(a.q, b.q, o); SC.lerpVectors(a.s, b.s, o); M.compose(P, Q, SC);
      if (o > 0.001) { const f = flap * o, h = hand * o * smooth(0.42, 0.62, it.u); if (h) { T1.makeTranslation(-(S.x + 0.46), 0, -S.z); T2.makeRotationY(h); T3.makeTranslation(S.x + 0.46, 0, S.z); M.premultiply(T1).premultiply(T2).premultiply(T3); } T1.makeTranslation(-S.x, 0, -S.z); T2.makeRotationY(f); T3.makeTranslation(S.x, 0, S.z); M.premultiply(T1).premultiply(T2).premultiply(T3); }
      im.setMatrixAt(n, M); }); im.instanceMatrix.needsUpdate = true; }); });
    for (let n = 0; n < 10; n++) { const k = (n - 4.5) / 4.5, a = k * mix(0.11, 0.62, spread), dir = new V3(Math.sin(a), -Math.cos(a), -0.3 * (1 - spread)).normalize(), out = new V3(k * 0.2, -0.1, -1).normalize(), x = dir.clone().cross(out).normalize(), z = x.clone().cross(dir).normalize(); M.makeBasis(x, dir, z); Q.setFromRotationMatrix(M); M.compose(P.set(k * 0.035, 0.11, -0.115 - (1 - Math.abs(k)) * 0.012), Q, SC.set(0.07, mix(0.24, 0.3, spread) * (1 - Math.abs(k) * 0.08), 0.24)); tail.setMatrixAt(n, M); } tail.instanceMatrix.needsUpdate = true;
  }
  setWings(0, 0, 0, 0);

  // ---- hareket ----
  const s = { t: rnd() * 20, yaw: 0, pitch: 0, roll: 0, ty: 0, tp: 0, tr: 0, next: 0, nextTilt: 0, lid: -0.7, low: -1, tiltLid: 0, blink: -1, slowBlink: 0, nextBlink: 1 + rnd() * 4, queue: [], sx: 1, sy: 1, lean: 0, open: 0, pupil: 0.45, bx: 0, by: 0, tbx: 0, tby: 0, nextBob: 0, legs: 0, flapT: rnd() * 6, tuft: 0, look: new V3(0, 1, 5) };
  const inv = new THREE.Matrix4(), LK = new V3(), ease = (k, dt) => 1 - Math.exp(-dt * k);
  function gaze(target) { torso.updateWorldMatrix(true, false); inv.copy(torso.matrixWorld).invert(); LK.copy(target).applyMatrix4(inv).sub(neck.position); LK.y -= 0.14; return [Math.atan2(LK.x, LK.z), -Math.atan2(LK.y, Math.hypot(LK.x, LK.z))]; }
  // ctx: { mood, look:V3, fly: 0..1 ya da -1, pitchFly, flap, glide, asleep, balance }
  function update(dt, ctx) {
    s.t += dt; const m = ctx.mood, flying = ctx.fly >= 0;
    // bakış: baykuş gözünü değil başını çevirir, kısa ve hızlı sıçramalarla
    const [gy, gp] = gaze(ctx.look), err = Math.hypot(gy - s.ty, gp - s.tp), keen = m === 'curious' || m === 'visiting';
    if (m === 'bored' || ctx.asleep) { if (s.t > s.next) { s.ty = jit(1.6) + (m === 'bored' ? 0.5 * Math.sign(jit(1)) : 0); s.tp = m === 'bored' ? 0.12 : 0.22; s.next = s.t + 2.4 + rnd() * 3; } }
    else if (err > (keen ? 0.05 : m === 'wary' ? 0.24 : 0.12) || s.t > s.next) { s.ty = clamp(gy + jit(keen ? 0.03 : 0.08), -2.3, 2.3); s.tp = clamp(gp + jit(0.04), -0.7, 0.75); s.next = s.t + (keen ? 0.12 : 0.5) + rnd() * (keen ? 0.3 : 1.4); }
    if (s.t > s.nextTilt) { s.tr = m === 'curious' ? (rnd() < 0.5 ? -1 : 1) * (0.32 + rnd() * 0.36) : m === 'visiting' ? jit(0.62) : m === 'wary' ? jit(0.1) : jit(0.16); s.nextTilt = s.t + (m === 'curious' ? 0.7 + rnd() * 1.1 : 1.6 + rnd() * 2.6); }
    if (s.t > s.nextBob) { const k = m === 'curious' && ctx.since < 6 ? 1 : 0; s.tbx = k * jit(0.1); s.tby = k * jit(0.07); s.nextBob = s.t + 0.24 + rnd() * 0.34; }
    const quick = ease(flying ? 9 : m === 'bored' ? 3 : 15, dt); s.yaw += (s.ty - s.yaw) * quick; s.pitch += (s.tp - s.pitch) * quick; s.roll += ((flying ? 0 : s.tr) - s.roll) * ease(9, dt); s.bx += (s.tbx - s.bx) * ease(11, dt); s.by += (s.tby - s.by) * ease(11, dt);
    // gözler
    const want = ctx.asleep ? 0.95 : m === 'bored' ? 0.12 + 0.18 * Math.sin(s.t * 0.7) : m === 'wary' ? -0.12 : m === 'curious' ? -1.2 : m === 'visiting' ? -0.98 : -0.94; s.lid += (want - s.lid) * ease(6, dt); s.low += ((m === 'visiting' ? -0.72 : m === 'wary' ? -0.55 : ctx.asleep ? -0.3 : -1.05) - s.low) * ease(6, dt); s.tiltLid += ((m === 'wary' ? 0.34 : m === 'curious' ? -0.1 : 0) - s.tiltLid) * ease(6, dt);
    if (s.blink < 0 && s.t > s.nextBlink && !ctx.asleep) { s.blink = 0; s.slowBlink = m === 'visiting' && rnd() < 0.5 ? 1 : 0; s.nextBlink = s.t + 2.6 + rnd() * 4.5; }
    if (s.queue.length && s.t > s.queue[0]) { s.queue.shift(); s.blink = 0; s.slowBlink = 1; }
    let shut = 0; if (s.blink >= 0) { s.blink += dt / (s.slowBlink ? 0.62 : 0.2); shut = Math.sin(Math.min(1, s.blink) * Math.PI); shut = Math.min(1, shut * 1.35); if (s.blink >= 1) s.blink = -1; }
    s.pupil += (((m === 'curious' ? 0.78 : m === 'visiting' ? 0.74 : m === 'wary' ? 0.3 : m === 'bored' ? 0.5 : 0.6) - clamp(1.1 - ctx.lampDist * 0.4, 0, 0.2)) - s.pupil) * ease(3.2, dt);
    eyes.forEach((e) => { const a = mix(s.lid, 0.95, shut), b = mix(s.low, -0.42, shut); e.up.rotation.set(a, 0, 0); e.up.rotation.z = -e.s * s.tiltLid; e.low.rotation.set(Math.PI - b, 0, 0); e.m.uniforms.uPupil.value = s.pupil; });
    // duruş: temkinliyken incelir ve uzar, rahatken kabarır
    const slim = m === 'wary' ? 0.83 : m === 'curious' ? 0.95 : m === 'bored' || ctx.asleep ? 1.09 : m === 'visiting' ? 1.03 : 1, tall = m === 'wary' ? 1.12 : m === 'curious' ? 1.05 : m === 'bored' || ctx.asleep ? 0.94 : 1, breath = Math.sin(s.t * (m === 'wary' ? 5 : 2.1)) * 0.012;
    s.sx += ((flying ? 0.92 : slim) - s.sx) * ease(5, dt); s.sy += ((flying ? 1 : tall) - s.sy) * ease(5, dt); torso.scale.set(s.sx + breath, s.sy, s.sx + breath * 1.3); neck.scale.set(1 / s.sx, 1 / s.sy, 1 / s.sx);
    s.lean += ((flying ? 0 : m === 'curious' ? 0.17 : m === 'wary' ? -0.1 : 0.03) - s.lean) * ease(5, dt);
    const fp = flying ? ctx.pitchFly : 0, bal = ctx.balance || 0; tilt.rotation.set(s.lean + fp, 0, bal * 0.5 + (flying ? ctx.bank : 0)); tilt.position.set(0, flying ? 0.3 * Math.sin(clamp(fp, 0, 1.4)) : 0, 0);
    head.rotation.set(0, 0, 0); neck.rotation.set(0, 0, 0); if (flying) { neck.rotation.set(-fp * 0.94, 0, 0); neck.position.set(0, NECK, 0.01 + 0.05 * Math.sin(clamp(fp, 0, 1.4))); head.rotation.set(clamp(s.pitch, -0.4, 0.4) * 0.3, clamp(s.yaw, -0.5, 0.5) * 0.3, 0); }
    else { neck.position.set(s.bx, NECK + s.by, 0.01 + Math.abs(s.bx) * 0.3); neck.rotation.set(-s.lean, s.yaw, 0, 'YXZ'); head.rotation.set(s.pitch, 0, s.roll - bal * 0.5, 'YXZ'); }
    tufts.forEach((g, n) => { const e = n ? 1 : -1; s.tuft += ((m === 'curious' || m === 'wary' ? 1 : m === 'bored' || flying ? -0.6 : 0.35) - s.tuft) * ease(4, dt); g.rotation.set(-0.5 + s.tuft * 0.42, 0, -e * (0.42 - s.tuft * 0.2)); });
    // kanat
    const wOpen = flying ? ctx.open : clamp(Math.abs(bal) * 1.1 - 0.06, 0, 0.55); s.open += (wOpen - s.open) * ease(flying ? 16 : 8, dt); if (s.open < 0.002) s.open = 0; s.flapT += dt * (flying ? ctx.rate : 9);
    const amp = flying ? ctx.amp : 0.25, beat = Math.sin(s.flapT), lag = Math.sin(s.flapT - 0.85); setWings(s.open, -(beat * amp + 0.12) * (s.open > 0 ? 1 : 0) + (flying ? 0 : 0.2), -lag * amp * 0.75, flying ? 0.55 + 0.45 * ctx.flare : s.open * 0.4);
    s.legs += ((flying ? (ctx.flare > 0.2 ? 1.15 : -1.0) : 0) - s.legs) * ease(8, dt); feet.forEach((g) => { g.rotation.x = -s.legs; g.visible = !flying || ctx.flare > 0.05 || ctx.fly < 0.12; });
  }
  return { root, K, update, blinkAt: (delay) => { s.queue.push(s.t + delay); s.queue.sort((a, b) => a - b); }, settle: () => { s.next = 0; s.nextTilt = 0; }, state: s, eyes, head: () => head.getWorldPosition(new V3()) };
}
export { taper, join, Plume, rnd, jit, smooth, clamp, mix };
