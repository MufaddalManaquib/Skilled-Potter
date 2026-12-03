import * as THREE from 'three';

export function rgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const h2 = (x, y, s) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 2246822519); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };

function canvasTex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

const FINISH_R = { gloss: 0.14, satin: 0.36, matte: 0.66 };

// Paint glaze onto the lathe UV layout (u = around, v = along the profile)
export function paintMug(prod, prof, shape) {
  const W = 512, H = 512;
  const seed = hashStr(prod.id);
  const R = rng(seed);
  const body = rgb(prod.body), acc = rgb(prod.accent), acc2 = rgb(prod.accent2 || prod.accent), inn = rgb(prod.inner);
  const clay = rgb(prod.clay || '#E7D3C1'), speck = rgb('#7A5D50');
  const pat = prod.pattern;
  const hasDrip = pat === 'dip' || pat === 'stripes' || pat === 'dots' || pat === 'check' || pat === 'rings';
  const band = pat === 'dip' ? 0.15 : hasDrip ? 0.07 : 0.0;
  const drips = [];
  const nd = pat === 'dip' ? 11 : hasDrip ? 6 : 0;
  for (let i = 0; i < nd; i++) drips.push({ c: R(), w: 0.01 + R() * 0.022, l: (pat === 'dip' ? 0.08 : 0.03) + R() * (pat === 'dip' ? 0.32 : 0.12) });
  const dl = new Float32Array(W);
  for (let u = 0; u < W; u++) {
    const uf = u / W;
    let v = band > 0 ? band + 0.012 * Math.sin(uf * Math.PI * 2 * 5 + 1.3) + 0.008 * Math.sin(uf * Math.PI * 2 * 11) : 0;
    for (const d of drips) {
      let du = Math.abs(uf - d.c); du = Math.min(du, 1 - du);
      const k = 1 - (du / d.w) * (du / d.w);
      if (k > 0) v = Math.max(v, band + d.l * Math.sqrt(k) + 0.012 * k);
    }
    dl[u] = v;
  }
  const circ = 2 * Math.PI * ((shape.rb + shape.rt) / 2);
  const ratio = circ / shape.h;
  const baseR = FINISH_R[prod.finish] ?? 0.2;
  const n = prof.pts.length;

  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const rc = document.createElement('canvas'); rc.width = W; rc.height = H;
  const ctx = c.getContext('2d'), rctx = rc.getContext('2d');
  const img = ctx.createImageData(W, H), rim = rctx.createImageData(W, H);
  const rowAvg = new Float32Array(H * 3);
  const dipLineBase = 0.075 + R() * 0.03;

  for (let r = 0; r < H; r++) {
    const v = 1 - (r + 0.5) / H;
    const jf = v * (n - 1), j0 = Math.floor(jf), j1 = Math.min(n - 1, j0 + 1), jt = jf - j0;
    const j = Math.min(n - 1, Math.round(jf));
    const reg = prof.regs[j];
    const hn = (prof.ys[j0] + (prof.ys[j1] - prof.ys[j0]) * jt) / shape.h;
    let ar = 0, ag = 0, ab = 0;
    for (let u = 0; u < W; u++) {
      const uf = u / W;
      let col, rough = baseR;
      const mott = 1 + 0.025 * Math.sin(uf * 6.283 * 3 + hn * 9) + 0.018 * Math.sin(uf * 6.283 * 7 - hn * 13);
      if (reg === 0) { col = clay; rough = 0.92; }
      else if (reg === 1) {
        const dipLine = dipLineBase + 0.012 * Math.sin(uf * 6.283 * 3 + 0.7);
        let g = body;
        if (pat === 'ombre') g = mix(body, acc, ss(0.15, 0.95, hn));
        else if (pat === 'wave') { const b = 0.46 + 0.07 * Math.sin(uf * 6.283 * 3) + 0.02 * Math.sin(uf * 6.283 * 7); g = hn < b ? body : acc2; const e = ss(b - 0.006, b + 0.006, hn); g = mix(body, acc2, e); }
        else if (pat === 'tilt') { const b = 0.52 + 0.24 * Math.sin(uf * 6.283 + 0.4); g = mix(acc2, body, ss(b - 0.008, b + 0.008, hn)); }
        else if (pat === 'stripes') {
          const wob = 0.008 * Math.sin(uf * 6.283 * 2 + hn * 3);
          for (const [a, b] of [[0.3, 0.355], [0.43, 0.46], [0.54, 0.565]]) { const k = ss(a - 0.004, a + 0.004, hn + wob) * (1 - ss(b - 0.004, b + 0.004, hn + wob)); g = mix(g, acc2, k); }
        } else if (pat === 'dots' && hn > 0.16 && hn < 0.8) {
          const gy = hn / 0.12, row = Math.floor(gy);
          const gx = (uf * ratio) / 0.12 * 1.0 + (row % 2) * 0.5;
          const dx = gx - Math.floor(gx) - 0.5, dy = gy - row - 0.5;
          const d = Math.sqrt(dx * dx + dy * dy);
          g = mix(g, acc2, 1 - ss(0.2, 0.235, d));
        } else if (pat === 'check' && hn > 0.12 && hn < 0.84) {
          const cx = Math.floor(uf * 18 + 0.15 * Math.sin(hn * 8)), cy = Math.floor(hn / 0.12);
          if ((cx + cy) % 2 === 0) g = mix(g, acc2, 0.85);
        } else if (pat === 'rings') {
          const k = 0.5 + 0.5 * Math.sin(hn * 70 + 0.6 * Math.sin(uf * 6.283 * 2));
          g = mix(g, acc2, ss(0.55, 1, k) * 0.55);
        }
        if (dl[u] > 0 && hn > 1 - dl[u] - 0.004) g = mix(g, acc, ss(1 - dl[u] - 0.004, 1 - dl[u] + 0.004, hn));
        col = g;
        if (hn < dipLine + 0.006) { col = mix(clay, col, ss(dipLine - 0.006, dipLine + 0.006, hn)); if (hn < dipLine) rough = 0.9; }
        if (hn < dipLine + 0.02 && hn > dipLine) col = mix(col, col.map((x) => x * 0.93), 0.6); // glaze rolls & thickens at the dip line
      } else if (reg === 2) {
        const top = band > 0 || pat === 'ombre' ? acc : pat === 'wave' || pat === 'tilt' ? acc2 : body;
        col = mix(top, clay, 0.22);
      } else {
        col = inn;
        if (band > 0 && hn > 1 - band * 0.7 - 0.01 * Math.sin(uf * 31)) col = acc;
        if (reg === 4) col = col.map((x) => x * 0.92);
      }
      col = col.map((x) => x * mott);
      const sp = h2(u, r, seed & 1023);
      if (sp < (prod.speck || 0.002) * (reg === 0 ? 2.5 : 1)) col = mix(col, speck, 0.55 + 0.35 * h2(r, u, 7));
      const i4 = (r * W + u) * 4;
      img.data[i4] = col[0]; img.data[i4 + 1] = col[1]; img.data[i4 + 2] = col[2]; img.data[i4 + 3] = 255;
      const rv = Math.round(Math.min(1, rough) * 255);
      rim.data[i4] = rv; rim.data[i4 + 1] = rv; rim.data[i4 + 2] = rv; rim.data[i4 + 3] = 255;
      ar += col[0]; ag += col[1]; ab += col[2];
    }
    rowAvg[r * 3] = ar / W; rowAvg[r * 3 + 1] = ag / W; rowAvg[r * 3 + 2] = ab / W;
  }
  ctx.putImageData(img, 0, 0);
  rctx.putImageData(rim, 0, 0);
  const map = canvasTex(c);
  const rough = canvasTex(rc, false);
  // motion-blurred version: each row averaged around the circumference (what a fast spin looks like)
  const bc = document.createElement('canvas'); bc.width = 4; bc.height = H;
  const bctx = bc.getContext('2d'); const bi = bctx.createImageData(4, H);
  for (let r = 0; r < H; r++) for (let u = 0; u < 4; u++) { const i4 = (r * 4 + u) * 4; bi.data[i4] = rowAvg[r * 3]; bi.data[i4 + 1] = rowAvg[r * 3 + 1]; bi.data[i4 + 2] = rowAvg[r * 3 + 2]; bi.data[i4 + 3] = 255; }
  bctx.putImageData(bi, 0, 0);
  const blur = canvasTex(bc);
  return { map, rough, blur, canvas: c };
}

export function radialTex(inner = 'rgba(0,0,0,1)', outer = 'rgba(0,0,0,0)', size = 256, stop = 0.0) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(size / 2, size / 2, size * stop, size / 2, size / 2, size / 2);
  gr.addColorStop(0, inner); gr.addColorStop(1, outer);
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  return canvasTex(c, false);
}

export function clayTex() {
  // wet throwing clay: rosy taupe, fine throwing lines, slip smeared by fingers
  const W = 512, H = 1024;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const b = document.createElement('canvas'); b.width = W; b.height = H;
  const g = c.getContext('2d'), gb = b.getContext('2d');
  const img = g.createImageData(W, H), bim = gb.createImageData(W, H);
  const base = rgb('#a68d80'), slip = rgb('#bca596'), dark = rgb('#8d7568');
  const ph = [Math.random() * 9, Math.random() * 9, Math.random() * 9];
  for (let r = 0; r < H; r++) {
    const hn = r / H;
    const ring = Math.sin(hn * 520 + 1.3 * Math.sin(hn * 31)) * 0.5 + 0.5;
    const ring2 = Math.sin(hn * 1450 + ph[0]) * 0.5 + 0.5;
    for (let u = 0; u < W; u++) {
      const uf = u / W;
      const smear = Math.sin(uf * 6.283 * 3 + hn * 18 + ph[1]) * 0.5 + 0.5;
      const blot = h2(u >> 4, r >> 3, 11);
      let col = mix(base, dark, ring * 0.35);
      col = mix(col, slip, Math.max(0, smear - 0.55) * 1.4 * (blot > 0.4 ? 1 : 0.3));
      const k = 0.97 + 0.06 * h2(u, r, 5);
      const i4 = (r * W + u) * 4;
      img.data[i4] = col[0] * k; img.data[i4 + 1] = col[1] * k; img.data[i4 + 2] = col[2] * k; img.data[i4 + 3] = 255;
      const bv = 128 + (ring - 0.5) * 70 + (ring2 - 0.5) * 30 + (smear - 0.5) * 20 + (h2(u, r, 9) - 0.5) * 14;
      bim.data[i4] = bim.data[i4 + 1] = bim.data[i4 + 2] = bv; bim.data[i4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0); gb.putImageData(bim, 0, 0);
  const map = canvasTex(c); const bump = canvasTex(b, false);
  return { map, bump };
}

export function wheelHeadTex() {
  const S = 512; const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  gr.addColorStop(0, '#8a949c'); gr.addColorStop(1, '#6c767e');
  g.fillStyle = gr; g.fillRect(0, 0, S, S);
  for (let i = 4; i < S / 2; i += 3) { g.strokeStyle = `rgba(120,125,145,${0.05 + 0.05 * Math.random()})`; g.lineWidth = 1; g.beginPath(); g.arc(S / 2, S / 2, i, 0, Math.PI * 2); g.stroke(); }
  g.strokeStyle = 'rgba(90,95,115,0.35)'; g.lineWidth = 2;
  for (const r of [0.18, 0.31]) { g.beginPath(); g.arc(S / 2, S / 2, S * r, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = '#9097A8';
  for (const a of [0, Math.PI]) { g.beginPath(); g.arc(S / 2 + Math.cos(a) * S * 0.39, S / 2 + Math.sin(a) * S * 0.39, 9, 0, Math.PI * 2); g.fill(); }
  // slip smudges, so you can see it turning
  for (let i = 0; i < 40; i++) {
    const a = Math.random() * Math.PI * 2, r = S * (0.12 + Math.random() * 0.36);
    g.strokeStyle = `rgba(${150 + Math.random() * 30},${125 + Math.random() * 20},${110 + Math.random() * 15},${0.35 + Math.random() * 0.4})`; g.lineWidth = 4 + Math.random() * 18; g.lineCap = 'round';
    g.beginPath(); g.arc(S / 2, S / 2, r, a, a + 0.3 + Math.random() * 0.6); g.stroke();
  }
  return canvasTex(c);
}

export function brickTex(H, coilHeights) {
  const W = 1024, Hc = 768;
  const c = document.createElement('canvas'); c.width = W; c.height = Hc;
  const g = c.getContext('2d');
  g.fillStyle = '#E9DCC6'; g.fillRect(0, 0, W, Hc);
  const rows = 13, cols = 6, bh = Hc / rows, bw = W / cols;
  const tints = ['#F6EBD8', '#F3E4CC', '#F7EEDF', '#F1E2CF', '#F6E6D3', '#F4E9D6'];
  for (let r = 0; r < rows; r++) for (let k = -1; k < cols + 1; k++) {
    const x = k * bw + (r % 2) * bw * 0.5;
    g.fillStyle = tints[(r * 7 + k * 3 + 12) % tints.length];
    g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6);
    for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(160,130,100,${Math.random() * 0.12})`; g.fillRect(x + Math.random() * bw, r * bh + Math.random() * bh, 2, 2); }
  }
  for (const h of coilHeights) {
    const y = (1 - h / H) * Hc;
    const gr = g.createLinearGradient(0, y - 22, 0, y + 22);
    gr.addColorStop(0, 'rgba(120,90,70,0.0)'); gr.addColorStop(0.3, 'rgba(110,80,60,0.35)'); gr.addColorStop(0.7, 'rgba(110,80,60,0.35)'); gr.addColorStop(1, 'rgba(120,90,70,0.0)');
    g.fillStyle = gr; g.fillRect(0, y - 22, W, 44);
  }
  return canvasTex(c);
}

export function shelfTex() {
  const S = 512; const c = document.createElement('canvas'); c.width = c.height = S;
  const g = c.getContext('2d');
  g.fillStyle = '#EDE6DC'; g.fillRect(0, 0, S, S);
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(${150 + Math.random() * 60},${130 + Math.random() * 50},${120 + Math.random() * 40},${Math.random() * 0.15})`; const s = 2 + Math.random() * 10; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, s, 0, 7); g.fill(); }
  const pal = ['#F1BFBD', '#BFE3D8', '#D6C8EE', '#F5E2A0', '#BFD5EF'];
  for (let i = 0; i < 18; i++) { g.fillStyle = pal[i % pal.length] + '88'; g.beginPath(); g.ellipse(Math.random() * S, Math.random() * S, 3 + Math.random() * 6, 2 + Math.random() * 4, Math.random() * 3, 0, 7); g.fill(); }
  return canvasTex(c);
}
