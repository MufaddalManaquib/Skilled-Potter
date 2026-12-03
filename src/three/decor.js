import * as THREE from 'three';
import { outerR } from './geometry.js';

const col = (h) => new THREE.Color(h);
const mixC = (a, b, t) => a.clone().lerp(b, Math.max(0, Math.min(1, t)));

export function glazeMat(color, o = {}) {
  const m = new THREE.MeshPhysicalMaterial({
    color, roughness: o.r ?? 0.2, metalness: o.m ?? 0, clearcoat: o.cc ?? 0.7, clearcoatRoughness: o.ccr ?? 0.12,
    vertexColors: !!o.vc, iridescence: o.irid ?? 0, sheen: o.sheen ?? 0,
    map: o.map || null, bumpMap: o.bump || null, bumpScale: o.bumpScale ?? 1,
  });
  if (o.sheenColor) m.sheenColor = col(o.sheenColor);
  return m;
}

// ---------- placing things on the wall ----------
export function wallFrame(shape, C, x, y, out = 0) {
  const phi = (x / C) * Math.PI * 2;
  const r = outerR(shape, y) + out;
  const pos = new THREE.Vector3(r * Math.sin(phi), y, r * Math.cos(phi));
  const X = new THREE.Vector3(Math.cos(phi), 0, -Math.sin(phi)), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(Math.sin(phi), 0, Math.cos(phi));
  const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  return { pos, q };
}
export function place(obj, shape, C, x, y, out = 0, spin = 0, scale = 1) {
  const f = wallFrame(shape, C, x, y, out);
  obj.position.copy(f.pos); obj.quaternion.copy(f.q);
  if (spin) obj.rotateZ(spin);
  if (scale !== 1) obj.scale.multiplyScalar(scale);
  return obj;
}
// Bend a relief (local x = along the wall, y = up, z = outward) so it hugs the curved wall.
export function conform(geo, shape, C, x0, y0, out = 0) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const vx = p.getX(i), vy = p.getY(i), vz = p.getZ(i);
    const phi = ((x0 + vx) / C) * Math.PI * 2, y = y0 + vy;
    const r = outerR(shape, Math.min(y, shape.h)) + out + vz;
    p.setXYZ(i, r * Math.sin(phi), y, r * Math.cos(phi));
  }
  p.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

// ---------- variable-radius tube with controllable frames ----------
export function varTube(points, rFn, { segs = 64, rad = 18, ell = [1, 1], n0 = new THREE.Vector3(0, 0, 1), colorFn = null, caps = true } = {}) {
  const curve = typeof points.getPointAt === 'function' ? points : new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const T = [], N = [], Bn = [], P = [];
  for (let i = 0; i <= segs; i++) { const t = i / segs; P.push(curve.getPointAt(t)); T.push(curve.getTangentAt(t).normalize()); }
  let n = n0.clone().sub(T[0].clone().multiplyScalar(n0.dot(T[0]))).normalize();
  for (let i = 0; i <= segs; i++) {
    if (i > 0) {
      const ax = new THREE.Vector3().crossVectors(T[i - 1], T[i]);
      const s = ax.length();
      if (s > 1e-6) { ax.divideScalar(s); n.applyAxisAngle(ax, Math.asin(Math.min(1, s))); }
      n.sub(T[i].clone().multiplyScalar(n.dot(T[i]))).normalize();
    }
    N.push(n.clone()); Bn.push(new THREE.Vector3().crossVectors(T[i], n).normalize());
  }
  const pos = [], uv = [], colors = [], idx = [];
  const c = new THREE.Color();
  for (let i = 0; i <= segs; i++) {
    const t = i / segs, r = rFn(t);
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2;
      const v = N[i].clone().multiplyScalar(Math.cos(a) * r * ell[1]).add(Bn[i].clone().multiplyScalar(Math.sin(a) * r * ell[0]));
      pos.push(P[i].x + v.x, P[i].y + v.y, P[i].z + v.z);
      uv.push(t, j / rad);
      if (colorFn) { colorFn(t, a, c); colors.push(c.r, c.g, c.b); }
    }
  }
  for (let i = 0; i < segs; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  if (caps) {
    for (const end of [0, segs]) {
      const ci = pos.length / 3;
      pos.push(P[end].x, P[end].y, P[end].z); uv.push(end / segs, 0.5);
      if (colorFn) { colorFn(end / segs, 0, c); colors.push(c.r, c.g, c.b); }
      for (let j = 0; j < rad; j++) {
        const a = end * (rad + 1) + j;
        if (end === 0) idx.push(ci, a + 1, a); else idx.push(ci, a, a + 1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  if (colorFn) g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.userData = { P, N, Bn, T, curve };
  return g;
}

// ellipsoid with per-vertex deformation + colours
export function blob(sx, sy, sz, { seg = 28, deform = null, colorFn = null } = {}) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.7));
  const p = g.attributes.position;
  const colors = [];
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.set(p.getX(i), p.getY(i), p.getZ(i));
    const u = v.clone();
    if (deform) deform(v);
    if (colorFn) { colorFn(u, c); colors.push(c.r, c.g, c.b); }
    p.setXYZ(i, v.x * sx, v.y * sy, v.z * sz);
  }
  if (colorFn) g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  g.computeVertexNormals();
  return g;
}

// ---------- decorations ----------
export function flower5({ size = 0.1, inner = '#2b3f86', outer = '#7d93c9', rim = null, center = '#efe6d2', cup = 0.35, petals = 5 } = {}) {
  const g = new THREE.Group();
  const cin = col(inner), cout = col(outer), crim = rim ? col(rim) : null;
  const pg = blob(1, 1, 1, {
    seg: 26,
    deform: (v) => {
      const t = (v.y + 1) / 2;
      const w = 0.32 + 0.55 * Math.sin(Math.min(1, t * 1.05) * Math.PI * 0.62);
      v.x *= w; v.y = t; v.z = v.z * 0.12 + cup * v.x * v.x + 0.08 * t * t;
    },
    colorFn: (u, c) => {
      const t = (u.y + 1) / 2;
      c.copy(mixC(cin, cout, Math.pow(t, 0.9)));
      if (crim && (t > 0.9 || Math.abs(u.x) > 0.93)) c.lerp(crim, 0.6);
      // vein streaks
      c.multiplyScalar(0.96 + 0.06 * Math.sin(u.x * 26));
    },
  });
  pg.scale(size * 0.62, size * 0.78, size);
  const mat = glazeMat('#ffffff', { vc: true, r: 0.18, cc: 0.9 });
  for (let i = 0; i < petals; i++) {
    const m = new THREE.Mesh(pg, mat);
    m.rotation.z = (i / petals) * Math.PI * 2 + 0.3;
    m.rotateX(-0.28);
    m.position.z = 0.012 * size * 10;
    g.add(m);
  }
  const cg = blob(size * 0.2, size * 0.2, size * 0.13, { seg: 18, deform: (v) => { v.multiplyScalar(1 + 0.08 * Math.sin(v.x * 30) * Math.sin(v.y * 30)); } });
  const cm = new THREE.Mesh(cg, glazeMat(center, { r: 0.5, cc: 0.2 }));
  cm.position.z = size * 0.22; g.add(cm);
  return g;
}

export function berryCluster(s = 1) {
  const g = new THREE.Group();
  const red = glazeMat('#c7142b', { r: 0.12, cc: 1, ccr: 0.05 });
  const white = glazeMat('#ffffff', { r: 0.2 });
  const gold = new THREE.MeshPhysicalMaterial({ color: '#e3b860', metalness: 1, roughness: 0.22 });
  const sg = new THREE.SphereGeometry(0.058 * s, 36, 24);
  const dot = new THREE.SphereGeometry(0.0075 * s, 10, 8);
  const pts = [[-0.05, 0.03], [0.052, 0.035], [0.0, -0.058]];
  pts.forEach(([x, y], i) => {
    const b = new THREE.Mesh(sg, red); b.position.set(x * s, y * s, 0.038 * s); g.add(b);
    for (const [dx, dy, m] of [[-0.012, 0.02, white], [0.006, 0.026, white], [-0.002, 0.012, gold]]) {
      const d = new THREE.Mesh(dot, m); d.position.set((x + dx) * s, (y + dy) * s, 0.092 * s); g.add(d);
    }
  });
  return g;
}

function shellTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  x.fillStyle = '#b8955f'; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(${70 + Math.random() * 30},${45 + Math.random() * 20},25,${0.55 + Math.random() * 0.4})`; x.beginPath(); x.ellipse(Math.random() * 256, Math.random() * 256, 4 + Math.random() * 9, 3 + Math.random() * 7, Math.random() * 3, 0, 7); x.fill(); }
  x.strokeStyle = 'rgba(80,55,30,.5)'; x.lineWidth = 3;
  for (let i = 0; i < 6; i++) { x.beginPath(); x.moveTo(i * 51, 0); x.lineTo(i * 51 + 10, 256); x.stroke(); }
  for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(0, j * 64 + 30); x.lineTo(256, j * 64 + 26); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function turtle(s = 1) {
  const g = new THREE.Group();
  const shellG = new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2);
  shellG.rotateX(Math.PI / 2);
  shellG.scale(0.072 * s, 0.092 * s, 0.042 * s);
  const shell = new THREE.Mesh(shellG, new THREE.MeshPhysicalMaterial({ map: shellTexture(), roughness: 0.3, clearcoat: 0.8 }));
  g.add(shell);
  const skin = new THREE.MeshPhysicalMaterial({ color: '#b39a72', roughness: 0.35, clearcoat: 0.6 });
  const head = new THREE.Mesh(blob(0.027 * s, 0.036 * s, 0.022 * s), skin); head.position.set(0, 0.112 * s, 0.012 * s); g.add(head);
  for (const [x, y, rz, l] of [[-0.07, 0.05, 0.9, 0.05], [0.07, 0.05, -0.9, 0.05], [-0.06, -0.06, -0.7, 0.036], [0.06, -0.06, 0.7, 0.036]]) {
    const f = new THREE.Mesh(blob(l * s, 0.02 * s, 0.009 * s), skin); f.position.set(x * s, y * s, 0.008 * s); f.rotation.z = rz; g.add(f);
  }
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.01 * s, 0.03 * s, 8), skin); tail.position.set(0, -0.1 * s, 0.006 * s); tail.rotation.z = Math.PI; g.add(tail);
  return g;
}
export function scallop(size = 0.07, a = '#f5ede2', b = '#e9c7b3') {
  const segT = 44, segR = 14, pos = [], cols = [], idx = [];
  const ca = col(a), cb = col(b), c = new THREE.Color();
  for (let i = 0; i <= segR; i++) for (let j = 0; j <= segT; j++) {
    const r = i / segR, th = Math.PI * 0.18 + (j / segT) * Math.PI * 0.64;
    const rib = Math.abs(Math.sin(th * 14)) * 0.07 * r;
    pos.push(Math.cos(th) * r * size, Math.sin(th) * r * size - size * 0.45, (0.28 * Math.sqrt(Math.max(0, 1 - r * r * 0.85)) + rib) * size);
    c.copy(mixC(ca, cb, r * 0.9 + rib * 3)); cols.push(c.r, c.g, c.b);
  }
  for (let i = 0; i < segR; i++) for (let j = 0; j < segT; j++) { const p = i * (segT + 1) + j, q = p + segT + 1; idx.push(p, p + 1, q, q, p + 1, q + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, glazeMat('#fff', { vc: true, r: 0.3 })); m.material.side = THREE.DoubleSide;
  return m;
}
export function pearl(r = 0.018, color = '#e9a7b3') {
  return new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), new THREE.MeshPhysicalMaterial({ color, roughness: 0.2, iridescence: 0.8, clearcoat: 1, sheen: 0.5 }));
}

export function bird(top = '#cf5b80', bottom = '#e6a0b8', s = 1) {
  const g = new THREE.Group();
  const ct = col(top), cb = col(bottom);
  const mat = glazeMat('#fff', { vc: true, r: 0.16, cc: 1 });
  const body = new THREE.Mesh(blob(0.1 * s, 0.062 * s, 0.058 * s, {
    deform: (v) => { if (v.x < 0) { v.y *= 1 + v.x * 0.35; v.z *= 1 + v.x * 0.3; } },
    colorFn: (u, c) => c.copy(mixC(cb, ct, (u.y + 1) / 2 * 0.8 + 0.2 * Math.random())),
  }), mat);
  g.add(body);
  const head = new THREE.Mesh(blob(0.045 * s, 0.043 * s, 0.042 * s, { colorFn: (u, c) => c.copy(mixC(cb, ct, 0.75 + u.y * 0.2)) }), mat);
  head.position.set(0.085 * s, 0.045 * s, 0); g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.014 * s, 0.035 * s, 12), glazeMat(top, { r: 0.2 }));
  beak.rotation.z = -Math.PI / 2; beak.position.set(0.14 * s, 0.045 * s, 0); g.add(beak);
  const tail = new THREE.Mesh(blob(0.07 * s, 0.018 * s, 0.035 * s, { colorFn: (u, c) => c.copy(ct) }), mat);
  tail.position.set(-0.11 * s, 0.03 * s, 0); tail.rotation.z = 0.45; g.add(tail);
  const eyeM = new THREE.MeshPhysicalMaterial({ color: '#2a1d22', roughness: 0.1, clearcoat: 1 });
  for (const z of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.007 * s, 10, 8), eyeM); e.position.set(0.105 * s, 0.058 * s, z * 0.034 * s); g.add(e); }
  return g;
}

export function whale(shape, C, x0, y0) {
  const g = new THREE.Group();
  const tan = col('#b08559'), belly = col('#d8bd94'), dark = col('#7d5634');
  const mat = glazeMat('#fff', { vc: true, r: 0.18, cc: 1 });
  const ang = 0.42; // rising toward the rim
  const bodyG = blob(1, 1, 1, {
    seg: 48,
    deform: (v) => {
      const t = (v.x + 1) / 2; // 0 head .. 1 tail
      const th = 1 - 0.75 * Math.pow(t, 1.6);
      v.y *= 0.1 * th; v.z = Math.max(v.z, -0.2) * 0.075 * th; v.x *= 0.33;
      if (v.y < 0 && t < 0.6) v.y -= 0.01 * Math.sin(v.x * 80) * 0; // keep belly smooth
      const x = v.x, y = v.y; v.x = x * Math.cos(ang) - y * Math.sin(ang); v.y = x * Math.sin(ang) + y * Math.cos(ang);
    },
    colorFn: (u, c) => { c.copy(u.y < -0.2 ? belly : tan); if (u.y > 0.3 && Math.random() > 0.85) c.copy(dark); },
  });
  conform(bodyG, shape, C, x0, y0, 0.006);
  g.add(new THREE.Mesh(bodyG, mat));
  // tail flukes rising above the rim
  const tx = x0 + Math.cos(ang) * 0.36, ty = y0 + Math.sin(ang) * 0.36;
  for (const side of [-1, 1]) {
    const f = blob(0.09, 0.03, 0.016, { colorFn: (u, c) => c.copy(tan) });
    f.rotateZ(side * 0.75 + ang); f.translate(side * 0.045, 0.05, 0.004);
    conform(f, shape, C, tx, ty, 0.004);
    g.add(new THREE.Mesh(f, mat));
  }
  const stalk = blob(0.05, 0.022, 0.016, { colorFn: (u, c) => c.copy(tan) });
  stalk.rotateZ(ang + 0.6); conform(stalk, shape, C, tx - 0.02, ty - 0.01, 0.006); g.add(new THREE.Mesh(stalk, mat));
  const fin = blob(0.06, 0.018, 0.012, { colorFn: (u, c) => c.copy(belly) });
  fin.rotateZ(-0.9); conform(fin, shape, C, x0 - 0.12, y0 - 0.06, 0.01); g.add(new THREE.Mesh(fin, mat));
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), glazeMat('#3a2a1e'));
  const ef = wallFrame(shape, C, x0 - 0.19, y0 - 0.06, 0.05); eye.position.copy(ef.pos); g.add(eye);
  return g;
}

export function faceRelief(shape, C, x0, mat) {
  const g = new THREE.Group();
  const nose = blob(1, 1, 1, {
    seg: 36,
    deform: (v) => {
      const t = (1 - v.y) / 2; // 0 top bridge .. 1 tip
      v.x *= 0.026 + 0.03 * Math.pow(t, 2.2);
      v.z = Math.max(v.z, -0.1) * (0.03 + 0.075 * Math.pow(t, 1.5));
      v.y *= 0.12;
    },
  });
  conform(nose, shape, C, x0, shape.h * 0.53, 0.0);
  g.add(new THREE.Mesh(nose, mat));
  for (const sx of [-1, 1]) {
    const w = blob(0.024, 0.018, 0.02); conform(w, shape, C, x0 + sx * 0.04, shape.h * 0.425, 0.006); g.add(new THREE.Mesh(w, mat));
  }
  const up = blob(1, 1, 1, { deform: (v) => { const bow = 0.35 * Math.exp(-v.x * v.x * 30); v.x *= 0.072; v.y = v.y * 0.018 * (1 - 0.4 * v.x * v.x) - bow * 0.012; v.z = Math.max(v.z, -0.2) * 0.022 * (1 - 0.6 * v.x * v.x); } });
  conform(up, shape, C, x0, shape.h * 0.315, 0.0); g.add(new THREE.Mesh(up, mat));
  const lo = blob(1, 1, 1, { deform: (v) => { v.x *= 0.066; v.y *= 0.024 * (1 - 0.5 * v.x * v.x); v.z = Math.max(v.z, -0.2) * 0.028 * (1 - 0.5 * v.x * v.x); } });
  conform(lo, shape, C, x0, shape.h * 0.265, 0.0); g.add(new THREE.Mesh(lo, mat));
  const chin = blob(0.06, 0.04, 0.02); conform(chin, shape, C, x0, shape.h * 0.17, -0.004); g.add(new THREE.Mesh(chin, mat));
  return g;
}

export function glasses(shape, C, x0, y0) {
  const g = new THREE.Group();
  const yel = col('#f8d55c'), org = col('#f2865a');
  const mat = glazeMat('#fff', { vc: true, r: 0.14, cc: 1 });
  const ring = (cx) => {
    const t = new THREE.TorusGeometry(0.11, 0.024, 20, 72);
    t.scale(0.92, 1.12, 1);
    const p = t.attributes.position, cs = [];
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getY(i), p.getX(i)); c.copy(mixC(org, yel, 0.5 + 0.5 * Math.sin(a + 0.6) + (p.getZ(i) > 0.01 ? 0.25 : 0))); cs.push(c.r, c.g, c.b); }
    t.setAttribute('color', new THREE.Float32BufferAttribute(cs, 3));
    t.translate(cx, 0, 0.026);
    conform(t, shape, C, x0, y0, 0); return new THREE.Mesh(t, mat);
  };
  g.add(ring(-0.115), ring(0.115));
  const br = new THREE.TorusGeometry(0.03, 0.017, 12, 24, Math.PI); br.translate(0, 0.045, 0.03);
  const bc = []; for (let i = 0; i < br.attributes.position.count; i++) { bc.push(org.r, org.g, org.b); } br.setAttribute('color', new THREE.Float32BufferAttribute(bc, 3));
  conform(br, shape, C, x0, y0, 0); g.add(new THREE.Mesh(br, mat));
  return g;
}

export function roof(rBase = 0.5, hRoof = 0.3) {
  const g = new THREE.Group();
  const teal = '#23898c';
  const domePts = [];
  for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI / 2; domePts.push(new THREE.Vector2(Math.cos(a) * rBase * 0.94, Math.sin(a) * hRoof)); }
  domePts.reverse();
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 64), glazeMat(teal, { r: 0.18 }));
  g.add(dome);
  const under = new THREE.Mesh(new THREE.CircleGeometry(rBase * 0.94, 48), glazeMat('#f1e7d6', { r: 0.6, cc: 0 }));
  under.rotation.x = Math.PI / 2; g.add(under);
  // fish-scale shingles
  const sh = blob(1, 1, 1, { seg: 18, deform: (v) => { v.z = Math.max(0, v.z); v.y *= 1; } });
  sh.scale(0.09, 0.08, 0.014);
  const rows = 6;
  const list = [];
  for (let r = 0; r < rows; r++) {
    const a = (r / rows) * (Math.PI / 2) * 0.92;
    const rr = Math.cos(a) * rBase * 1.0, y = Math.sin(a) * hRoof * 1.02;
    const n = Math.max(5, Math.round((2 * Math.PI * rr) / 0.12));
    for (let k = 0; k < n; k++) list.push({ th: ((k + (r % 2) * 0.5) / n) * Math.PI * 2, rr, y, a });
  }
  const inst = new THREE.InstancedMesh(sh, glazeMat('#ffffff', { r: 0.12, cc: 1 }), list.length);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
  const cA = col('#1f7f83'), cB = col('#3aa3a4'), c = new THREE.Color();
  list.forEach((it, i) => {
    p.set(Math.sin(it.th) * it.rr, it.y, Math.cos(it.th) * it.rr);
    e.set(-it.a - 0.16, it.th, 0, 'YXZ');
    q.setFromEuler(e);
    m.compose(p, q, s); inst.setMatrixAt(i, m);
    c.copy(mixC(cA, cB, Math.random())); inst.setColorAt(i, c);
  });
  g.add(inst);
  const cap = new THREE.Mesh(blob(0.07, 0.05, 0.07), glazeMat(teal, { r: 0.15 })); cap.position.y = hRoof * 0.98; g.add(cap);
  return g;
}

export function dinoParts(shape) {
  const g = new THREE.Group();
  const green = col('#62b79c'), yellow = col('#f3c74f');
  const mat = glazeMat('#fff', { vc: true, r: 0.14, cc: 1 });
  const r0 = outerR(shape, shape.h * 0.55);
  // neck + head as the handle
  const neckPts = [[r0 - 0.05, shape.h * 0.42, 0], [r0 + 0.17, shape.h * 0.55, 0], [r0 + 0.22, shape.h * 0.9, 0], [r0 + 0.12, shape.h * 1.2, 0], [r0 - 0.02, shape.h * 1.3, 0]].map((p) => new THREE.Vector3(...p));
  const neck = varTube(neckPts, (t) => 0.085 - 0.02 * t, { segs: 60, rad: 22, colorFn: (t, a, c) => c.copy(green) });
  g.add(new THREE.Mesh(neck, mat));
  const head = new THREE.Mesh(blob(0.12, 0.105, 0.14, { deform: (v) => { if (v.z > 0) v.z *= 1.2; }, colorFn: (u, c) => c.copy(green) }), mat);
  const hx = r0 - 0.04, hy = shape.h * 1.33;
  head.position.set(hx, hy, 0.04); g.add(head);
  const white = glazeMat('#ffffff', { r: 0.1 }), black = glazeMat('#1d1d1f', { r: 0.05, cc: 1 });
  for (const sx of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.026, 16, 12), white); e.position.set(hx + sx * 0.05, hy + 0.035, 0.04 + 0.13); g.add(e);
    const pu = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), black); pu.position.set(hx + sx * 0.05, hy + 0.035, 0.04 + 0.152); g.add(pu);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.004, 8, 6), white); hl.position.set(hx + sx * 0.05 + 0.006, hy + 0.043, 0.04 + 0.166); g.add(hl);
    const no = new THREE.Mesh(new THREE.SphereGeometry(0.006, 8, 6), black); no.position.set(hx + sx * 0.022, hy - 0.005, 0.04 + 0.165); g.add(no);
  }
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.005, 8, 24, Math.PI * 0.8), black);
  smile.position.set(hx, hy - 0.01, 0.04 + 0.145); smile.rotation.set(0.25, 0, Math.PI + 0.3); g.add(smile);
  // tail curling round the front at the base
  const tailPts = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, phi = -2.3 + t * 2.75;
    const r = outerR(shape, 0.1) + 0.06 - t * 0.03;
    tailPts.push(new THREE.Vector3(r * Math.sin(phi), 0.09 + t * 0.07, r * Math.cos(phi)));
  }
  const tail = varTube(tailPts, (t) => 0.1 * (1 - t) + 0.012, { segs: 60, rad: 18, colorFn: (t, a, c) => c.copy(Math.cos(a) < -0.2 ? yellow : green) });
  g.add(new THREE.Mesh(tail, mat));
  for (const phi of [-0.75, 0.95, 2.4, -2.5]) {
    const f = new THREE.Mesh(blob(0.085, 0.05, 0.085, { colorFn: (u, c) => c.copy(green) }), mat);
    const r = outerR(shape, 0.05) - 0.02; f.position.set(r * Math.sin(phi), 0.035, r * Math.cos(phi)); g.add(f);
  }
  return g;
}
