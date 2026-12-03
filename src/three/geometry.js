import * as THREE from 'three';

// Profile parameters (1 unit ≈ 10 cm). Every shape carries every key so shapes can be blended.
const DEF = { h: 1, rb: 0.4, rt: 0.42, belly: 0.03, lip: 0, wall: 0.045, depth: 0.92, foot: 0.035, ridge: 0 };
export const HERO_SHAPE = { ...DEF };
export const LUMP = { ...DEF, h: 0.55, rb: 0.64, rt: 0.52, belly: 0.05, wall: 0.36, depth: 0.27, foot: 0, ridge: 0.0012 };
export const CYL = { ...DEF, h: 1.18, rb: 0.47, rt: 0.39, belly: 0, wall: 0.1, depth: 1.02, foot: 0, ridge: 0.0022 };

export function resolveShape(v = {}) {
  const s = { ...DEF, ...v };
  if (v.h && v.depth === undefined) s.depth = s.h - 0.08;
  return s;
}

export function lerpShape(a, b, t) {
  const o = {};
  for (const k in DEF) o[k] = (a[k] ?? DEF[k]) + ((b[k] ?? DEF[k]) - (a[k] ?? DEF[k])) * t;
  return o;
}

const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function outerR(s, y) {
  const t = Math.min(1, Math.max(0, y / s.h));
  let r = s.rb + (s.rt - s.rb) * t + s.belly * Math.sin(Math.PI * t) + (s.lip || 0) * sstep(0.84, 1, t);
  if (s.ridge) r += s.ridge * Math.sin(y * 96) + s.ridge * 0.4 * Math.sin(y * 233 + 1.7);
  return r;
}

// Cross-section of a thrown vessel: base -> outer wall -> rounded rim -> inner wall -> inner floor.
// regs: 0 base, 1 outer wall, 2 rim, 3 inner wall, 4 inner floor. Outer wall is sampled linearly in y
// so the texture painter can draw in real units on the unrolled wall.
export function profile(s) {
  const P = [];
  const push = (x, y, reg) => {
    x = Math.max(0, x);
    const l = P[P.length - 1];
    if (l && Math.abs(l.x - x) < 1e-5 && Math.abs(l.y - y) < 1e-5) return;
    P.push({ x, y, reg });
  };
  const w = Math.max(0.004, s.wall);
  const yTop = Math.max(0.02, s.h - w / 2);
  const f = s.foot;
  const r0 = outerR(s, 0) - (f > 1e-4 ? f * 1.6 : 0);
  push(0, 0, 0);
  for (let i = 1; i <= 8; i++) push((r0 * i) / 8, 0, 0);
  const no = 110;
  for (let i = 1; i <= no; i++) {
    const y = (yTop * i) / no;
    const bev = f > 1e-4 ? f * 1.6 * (1 - sstep(0, f * 3, y)) : 0;
    push(outerR(s, y) - bev, y, 1);
  }
  const ro = outerR(s, yTop);
  const cx = ro - w / 2;
  for (let i = 1; i <= 16; i++) {
    const a = (Math.PI * i) / 16;
    push(cx + (w / 2) * Math.cos(a), yTop + (w / 2) * Math.sin(a), 2);
  }
  const yb = Math.max(0.03, s.h - s.depth);
  const xiAt = (y) => Math.max(0, outerR(s, y) - w);
  const xib = xiAt(yb);
  const rf = Math.min(0.07, xib * 0.5, Math.max(0, (yTop - yb) * 0.3));
  const ni = 44;
  for (let i = 1; i <= ni; i++) {
    const y = yTop - ((yTop - (yb + rf)) * i) / ni;
    push(xiAt(y), y, 3);
  }
  if (rf > 0.002) {
    const cxf = xib - rf, cyf = yb + rf;
    for (let i = 1; i <= 10; i++) {
      const a = ((Math.PI / 2) * i) / 10;
      push(cxf + rf * Math.cos(a), cyf - rf * Math.sin(a), 4);
    }
  }
  if (xib - rf > 0.01) for (let i = 1; i <= 8; i++) push((xib - rf) * (1 - i / 8), yb, 4);
  return {
    pts: P.map((p) => new THREE.Vector2(p.x, p.y)),
    regs: P.map((p) => p.reg),
    ys: P.map((p) => p.y),
    yTop,
    yInnerEnd: yb + rf,
  };
}

// seed > 0 adds the small irregularities of a hand-thrown pot: a slightly oval body and an uneven rim
export function latheGeo(s, seg = 72, seed = 0) {
  const prof = profile(s);
  const geo = new THREE.LatheGeometry(prof.pts, seg);
  if (seed) {
    const p = geo.attributes.position;
    const ph1 = (seed % 97) / 15, ph2 = (seed % 53) / 9, ph3 = (seed % 31) / 5;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const r = Math.hypot(x, z);
      if (r < 1e-4) continue;
      const phi = Math.atan2(x, z);
      const k = Math.min(1, r / 0.2);
      const dr = (0.0055 * Math.sin(2 * phi + ph1 + y * 2.2) + 0.0028 * Math.sin(3 * phi + ph2) + 0.0018 * Math.sin(5 * phi + y * 7 + ph3)) * k;
      const sc = (r + dr) / r;
      let ny = y;
      if (y > s.h - s.wall * 1.5 && y < s.h + 0.01) ny += 0.0045 * Math.sin(2 * phi + ph3) + 0.002 * Math.sin(5 * phi + ph1);
      p.setXYZ(i, x * sc, ny, z * sc);
    }
  }
  return { geo, prof };
}

// Handle path in the XY plane (x outward). spec: { style, top, bot, reach }
export function handleCurve(s, spec = {}) {
  const style = spec.style || 'round';
  const yT = s.h * (spec.top ?? 0.8), yB = s.h * (spec.bot ?? 0.3);
  const xT = outerR(s, yT) - 0.035, xB = outerR(s, yB) - 0.035;
  const reach = spec.reach ?? (style === 'ear' ? 0.26 : style === 'big' ? 0.38 : style === 'square' ? 0.3 : 0.32);
  let pts;
  if (style === 'square') {
    const xo = Math.max(xT, xB) + reach;
    pts = [[xT, yT], [xT + 0.08, yT + 0.005], [xo - 0.07, yT + 0.0], [xo - 0.005, yT - 0.06], [xo, (yT + yB) / 2], [xo - 0.005, yB + 0.06], [xo - 0.07, yB], [xB + 0.08, yB - 0.005], [xB, yB]];
  } else {
    const drop = style === 'big' ? 0.05 : 0.0;
    pts = [
      [xT, yT], [xT + 0.12, yT + 0.05], [xT + reach * 0.85, yT - 0.0],
      [Math.max(xT, xB) + reach, (yT + yB) / 2 + 0.02 - drop], [xB + reach * 0.72, yB + 0.04 - drop],
      [xB + 0.1, yB - 0.015], [xB, yB],
    ];
  }
  return new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p[0], p[1], 0)), false, 'centripetal', 0.5);
}
