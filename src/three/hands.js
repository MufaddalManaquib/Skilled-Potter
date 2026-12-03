import * as THREE from 'three';
import { varTube, blob } from './decor.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

// Anatomical right hand, built from measurements (1 unit ≈ 10 cm), covered in wet slip.
// Local frame: wrist at origin, fingers along +Y, back of hand +Z, palm -Z, thumb on -X.
const SKIN = new THREE.Color('#cf9d86'), SKIN_RED = new THREE.Color('#bd7f6c'), SKIN_PALE = new THREE.Color('#dcb19c');
const SLIP = new THREE.Color('#a68c7d'), SLIP_WET = new THREE.Color('#8f7769'), NAIL = new THREE.Color('#e6bfb2'), NAIL_TIP = new THREE.Color('#f2e4dc');

function hash3(x, y, z) { let n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
function noise3(x, y, z) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = x - xi, yf = y - yi, zf = z - zi;
  const s = (t) => t * t * (3 - 2 * t);
  const u = s(xf), v = s(yf), w = s(zf);
  let r = 0;
  for (let dx = 0; dx < 2; dx++) for (let dy = 0; dy < 2; dy++) for (let dz = 0; dz < 2; dz++) {
    r += hash3(xi + dx, yi + dy, zi + dz) * (dx ? u : 1 - u) * (dy ? v : 1 - v) * (dz ? w : 1 - w);
  }
  return r;
}
const fbm = (x, y, z) => noise3(x, y, z) * 0.6 + noise3(x * 2.3, y * 2.3, z * 2.3) * 0.3 + noise3(x * 5.1, y * 5.1, z * 5.1) * 0.1;

function skinColor(p, out, slipAmt) {
  const v = fbm(p.x * 9, p.y * 9, p.z * 9);
  out.copy(SKIN).lerp(SKIN_PALE, Math.max(0, v - 0.45) * 0.8).lerp(SKIN_RED, Math.max(0, 0.45 - v) * 0.5);
  const sl = fbm(p.x * 6 + 3, p.y * 6, p.z * 6 + 1);
  const k = Math.max(0, Math.min(1, (sl - 0.5 + slipAmt) * 2.6));
  out.lerp(SLIP, 0.12);
  if (k > 0) out.lerp(sl > 0.6 ? SLIP_WET : SLIP, k * 0.9);
  return out;
}

const FINGERS = [
  { base: [-0.29, 0.9, 0.01], len: [0.4, 0.24, 0.19], r: 0.086, spread: 0.1 },
  { base: [-0.095, 0.94, 0.012], len: [0.45, 0.28, 0.2], r: 0.09, spread: 0.0 },
  { base: [0.1, 0.91, 0.005], len: [0.42, 0.26, 0.19], r: 0.083, spread: -0.08 },
  { base: [0.28, 0.83, -0.005], len: [0.33, 0.2, 0.17], r: 0.071, spread: -0.18 },
];
const THUMB = { base: [-0.24, 0.24, -0.07], dir: [-0.48, 0.7, -0.52], len: [0.34, 0.28, 0.23], r: 0.1 };

function rotateToward(d, target, ang) {
  const ax = new THREE.Vector3().crossVectors(d, target);
  if (ax.lengthSq() < 1e-8) return d;
  return d.applyAxisAngle(ax.normalize(), ang);
}

function digitGeo(base, dir0, lens, r0, flex, toward, slipBias, n0) {
  const d = dir0.clone().normalize();
  const p = new THREE.Vector3(...base);
  const pts = [p.clone().addScaledVector(d, -0.26), p.clone()];
  const sJ = [0.26];
  let s = 0.26;
  for (let k = 0; k < 3; k++) {
    rotateToward(d, toward, flex[k]);
    const a = p.clone();
    p.addScaledVector(d, lens[k]);
    pts.push(a.clone().lerp(p, 0.3), a.clone().lerp(p, 0.72), p.clone());
    s += lens[k]; sJ.push(s);
  }
  const L = s;
  const capL = r0 * 0.95;
  const rFn = (t) => {
    const sv = t * L;
    let r = r0 * (1 - 0.2 * (sv / L));
    for (const j of [sJ[1], sJ[2]]) r += r0 * 0.07 * Math.exp(-Math.pow((sv - j) / 0.035, 2));
    r -= r0 * 0.035 * Math.exp(-Math.pow((sv - (sJ[1] + sJ[2]) / 2) / 0.06, 2));
    if (sv > L - capL) r *= Math.sqrt(Math.max(0, 1 - Math.pow((sv - (L - capL)) / capL, 2)));
    return Math.max(r, 0.0015);
  };
  const tmp = new THREE.Vector3();
  const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
  const tube = varTube(curve, rFn, {
    segs: 70, rad: 22, ell: [1.07, 0.9], n0, caps: false,
    colorFn: (t, a, c) => {
      tmp.copy(curve.getPointAt(t));
      const sv = t * L;
      skinColor(tmp, c, slipBias + Math.pow(sv / L, 3) * 0.55 + (Math.cos(a) < -0.2 ? 0.15 : 0));
      if (Math.cos(a) > 0.55) for (const j of [sJ[1], sJ[2]]) { const k = Math.exp(-Math.pow((sv - j) / 0.025, 2)); c.lerp(SKIN_RED, k * 0.35); }
    },
  });
  // fingernail on the back of the last segment
  const ud = tube.userData;
  const i = Math.round(ud.P.length * (1 - (capL * 1.7) / L));
  const P0 = ud.P[i], N = ud.N[i], T = ud.T[i], Bn = ud.Bn[i];
  const nr = rFn(i / (ud.P.length - 1));
  const nail = blob(nr * 0.72, capL * 0.95, 0.012, {
    seg: 18,
    deform: (v) => { v.z = v.z * 0.5 - v.x * v.x * 0.9; },
    colorFn: (u, c) => c.copy(NAIL).lerp(NAIL_TIP, Math.max(0, u.y - 0.55) * 2),
  });
  const m = new THREE.Matrix4().makeBasis(Bn, T, N).setPosition(P0.clone().addScaledVector(N, nr * 0.86).addScaledVector(T, capL * 0.15));
  nail.applyMatrix4(m);
  ['uv'].forEach((k) => { if (!nail.attributes[k]) nail.setAttribute(k, new THREE.Float32BufferAttribute(new Float32Array(nail.attributes.position.count * 2), 2)); });
  const merged = mergeGeometries([tube, nail], false);
  merged.userData.tip = ud.P[ud.P.length - 1].clone();
  return merged;
}

function palmGeo() {
  const g = new THREE.SphereGeometry(1, 64, 44);
  const p = g.attributes.position;
  const cols = [], c = new THREE.Color(), v = new THREE.Vector3();
  const se = (x, e) => Math.sign(x) * Math.pow(Math.abs(x), e);
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    let X = se(x, 0.78) * 0.41, Y = se(y, 0.86) * 0.47 + 0.5;
    let Z = z > 0 ? se(z, 0.9) * 0.135 : se(z, 0.9) * 0.16;
    X *= 0.78 + 0.22 * Math.min(1, (Y - 0.03) / 0.8);
    Z *= 0.85 + 0.15 * Math.cos(X * 3.2);
    if (z < 0) {
      Z -= 0.085 * Math.exp(-((X + 0.26) ** 2 + (Y - 0.3) ** 2) / 0.02) * Math.abs(z);
      Z -= 0.05 * Math.exp(-((X - 0.28) ** 2 + (Y - 0.38) ** 2) / 0.03) * Math.abs(z);
      Z += 0.03 * Math.exp(-(X ** 2 + (Y - 0.5) ** 2) / 0.02) * Math.abs(z); // hollow of the palm
    } else {
      for (const f of FINGERS) Z += 0.032 * Math.exp(-((X - f.base[0]) ** 2 / 0.004 + (Y - 0.88) ** 2 / 0.005)) * z;
      for (const f of FINGERS) Z += 0.008 * Math.exp(-((X - f.base[0] * (0.4 + 0.6 * Y)) ** 2) / 0.0007) * Math.max(0, Math.min(1, (Y - 0.25) * 2)) * z;
    }
    p.setXYZ(i, X, Y, Z);
    v.set(X, Y, Z);
    skinColor(v, c, z < 0 ? 0.25 : -0.05);
    cols.push(c.r, c.g, c.b);
  }
  g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
  g.computeVertexNormals();
  return g;
}

function armGeo() {
  const pts = [new THREE.Vector3(0, 0.22, 0.0), new THREE.Vector3(0, 0.02, 0.0), new THREE.Vector3(0, -0.6, 0.03), new THREE.Vector3(0, -1.5, 0.08)];
  const v = new THREE.Vector3();
  const g = varTube(pts, (t) => 0.19 + 0.015 * Math.exp(-Math.pow((t - 0.02) / 0.03, 2)) + 0.11 * Math.pow(t, 0.7), {
    segs: 50, rad: 28, ell: [1.32, 0.78], n0: new THREE.Vector3(0, 0, 1), caps: false,
    colorFn: (t, a, c) => { v.set(Math.sin(a) * 0.3, -t * 2, Math.cos(a) * 0.2); skinColor(v, c, 0.1 - t * 0.6); },
  });
  return g;
}

let poreTex = null;
function pores() {
  if (poreTex) return poreTex;
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, S, S);
  for (let i = 0; i < 2600; i++) { x.fillStyle = Math.random() > 0.5 ? 'rgba(60,60,60,.35)' : 'rgba(200,200,200,.25)'; x.fillRect(Math.random() * S, Math.random() * S, 1 + Math.random(), 1 + Math.random()); }
  for (let i = 0; i < 40; i++) { x.strokeStyle = 'rgba(70,70,70,.25)'; x.lineWidth = 1; x.beginPath(); const y = Math.random() * S; x.moveTo(0, y); x.bezierCurveTo(S * 0.3, y + 6, S * 0.6, y - 6, S, y + 2); x.stroke(); }
  poreTex = new THREE.CanvasTexture(c); poreTex.wrapS = poreTex.wrapT = THREE.RepeatWrapping; poreTex.repeat.set(5, 3);
  return poreTex;
}

export const POSES = {
  cup: { f: [[0.3, 0.42, 0.25], [0.32, 0.45, 0.25], [0.36, 0.5, 0.28], [0.42, 0.52, 0.3]], th: [0.15, 0.2, 0.15] },
  wrap: { f: [[0.4, 0.6, 0.35], [0.42, 0.62, 0.36], [0.48, 0.66, 0.38], [0.55, 0.7, 0.4]], th: [0.25, 0.25, 0.2] },
  pull: { f: [[0.25, 0.3, 0.15], [0.2, 0.28, 0.12], [0.85, 1.05, 0.55], [0.95, 1.1, 0.55]], th: [0.45, 0.3, 0.2] },
};

export function buildHand({ a = 'cup', b = 'wrap', mirror = false, scale = 0.7 } = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    vertexColors: true, roughness: 0.46, sheen: 0.6, sheenRoughness: 0.55, sheenColor: new THREE.Color('#ffd8c6'),
    clearcoat: 0.45, clearcoatRoughness: 0.32, bumpMap: pores(), bumpScale: 0.7,
  });
  const outer = new THREE.Group();
  const hand = new THREE.Group();
  hand.scale.set(mirror ? -scale : scale, scale, scale);
  outer.add(hand);
  hand.add(new THREE.Mesh(palmGeo(), mat));
  hand.add(new THREE.Mesh(armGeo(), mat));
  const palmDir = new THREE.Vector3(0, 0, -1);
  const morphs = [];
  const tips = {};
  const build = (poseName) => {
    const pose = POSES[poseName];
    const geos = FINGERS.map((f, i) => {
      const dir = new THREE.Vector3(-Math.sin(f.spread), Math.cos(f.spread), 0);
      return digitGeo(f.base, dir, f.len, f.r, pose.f[i], palmDir, i === 0 || i === 1 ? 0.12 : 0.02, new THREE.Vector3(0, 0, 1));
    });
    const thumbToward = new THREE.Vector3(0.7, 0.35, -0.6).normalize();
    geos.push(digitGeo(THUMB.base, new THREE.Vector3(...THUMB.dir), THUMB.len, THUMB.r, pose.th, thumbToward, 0.08, new THREE.Vector3(-0.3, -0.2, 0.93).normalize()));
    tips[poseName] = geos[1].userData.tip.clone();
    return geos;
  };
  const A = build(a), B = build(b);
  A.forEach((ga, i) => {
    const gb = B[i];
    ga.morphAttributes.position = [gb.attributes.position];
    ga.morphAttributes.normal = [gb.attributes.normal];
    const m = new THREE.Mesh(ga, mat);
    m.morphTargetInfluences = [0];
    m.frustumCulled = false;
    hand.add(m); morphs.push(m);
  });
  const toOuter = (v) => new THREE.Vector3(v.x * (mirror ? -scale : scale), v.y * scale, v.z * scale);
  return {
    group: outer,
    anchors: {
      palm: toOuter(new THREE.Vector3(-0.02, 0.52, -0.17)),
      tipA: toOuter(tips[a]), tipB: toOuter(tips[b]),
    },
    setPose(t) { for (const m of morphs) m.morphTargetInfluences[0] = t; },
  };
}
