import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

export const hexRGB = (h) => { const n = parseInt(h.replace('#', ''), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const grey = (v) => { const c = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${c},${c},${c})`; };

/**
 * Painter over a lathe UV layout. Four layers: colour, bump (height), roughness, metal.
 * P.wall(ctx, fn) draws in real units on the unrolled outer wall: x = 0..C around (x=0 faces the viewer,
 * the handle sits at x=C/4), y = height above the table. Shapes wrap across the seam automatically.
 * P.inner(ctx, fn) does the same for the inside wall.
 */
export function makePainter(prof, shape, seed, W = 1024, H = 1024) {
  const n = prof.pts.length;
  const R = rng(seed);
  const jb = prof.regs.lastIndexOf(0);
  const jt = prof.regs.lastIndexOf(1);
  const ji0 = prof.regs.indexOf(3), ji1 = prof.regs.lastIndexOf(3);
  const yTop = prof.yTop, yEnd = prof.yInnerEnd;
  const C = 2 * Math.PI * ((shape.rb + shape.rt) / 2 + shape.belly * 0.64);
  const A = H * (1 - jb / (n - 1));
  const B = (H * (jt - jb)) / ((n - 1) * yTop);
  const k = (ji1 - ji0) / Math.max(1e-4, yTop - yEnd);
  const A2 = H - (H * (ji0 + yTop * k)) / (n - 1);
  const B2 = (H * k) / (n - 1);
  const rowOf = (j) => H * (1 - j / (n - 1));
  const mk = (fill) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: false }); x.fillStyle = fill; x.fillRect(0, 0, W, H); return { c, x }; };
  const col = mk('#ffffff'), bump = mk('#808080'), rough = mk(grey(0.2)), metal = mk('#000000');

  const P = {
    W, H, C, yTop, h: shape.h, shape, R,
    col: col.x, bump: bump.x, rough: rough.x, metal: metal.x,
    grey,
    wall(ctx, fn) {
      for (const kx of [-1, 0, 1]) { ctx.save(); ctx.setTransform(W / C, 0, 0, -B, kx * W, A); fn(ctx); ctx.restore(); }
    },
    inner(ctx, fn) {
      for (const kx of [-1, 0, 1]) { ctx.save(); ctx.setTransform(W / C, 0, 0, B2, kx * W, A2); fn(ctx); ctx.restore(); }
    },
    rowY: (y) => A - B * y,
    regRows(reg) { let a = -1, b = -1; prof.regs.forEach((r, j) => { if (r === reg) { if (a < 0) a = j; b = j; } }); return a < 0 ? null : [rowOf(b + 0.5), rowOf(a - 0.5)]; },
    fillReg(ctx, regs, style) {
      for (const r of regs) { const rr = this.regRows(r); if (!rr) continue; ctx.fillStyle = style; ctx.fillRect(0, rr[0] - 1, W, rr[1] - rr[0] + 2); }
    },
    // everything at once: colour, roughness, (optional) bump/metal for a region of the profile
    region(regs, color, roughV, bumpV) {
      this.fillReg(this.col, regs, color);
      if (roughV !== undefined) this.fillReg(this.rough, regs, grey(roughV));
      if (bumpV !== undefined) this.fillReg(this.bump, regs, grey(bumpV));
    },
    // random dots in pixel space, optionally limited to a range of heights on the outer wall
    speckle(count, colors, rmin = 0.6, rmax = 1.6, y0 = -1, y1 = 9, alpha = 0.85, bumpDepth = 0) {
      const ctx = this.col;
      const top = y1 > 8 ? 0 : this.rowY(y1), bot = y0 < 0 ? H : this.rowY(y0);
      for (let i = 0; i < count; i++) {
        const x = R() * W, y = top + R() * (bot - top), r = rmin + R() * R() * (rmax - rmin);
        ctx.globalAlpha = alpha * (0.5 + 0.5 * R());
        ctx.fillStyle = colors[(R() * colors.length) | 0];
        ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
        if (bumpDepth) { this.bump.fillStyle = grey(0.5 - bumpDepth); this.bump.beginPath(); this.bump.arc(x, y, r * 0.9, 0, 6.283); this.bump.fill(); }
      }
      ctx.globalAlpha = 1;
    },
    // soft glaze variation: blurred blobs in wall units
    mottle(y0, y1, colors, count, rmin, rmax, alpha, ctx = this.col) {
      this.wall(ctx, (c) => {
        for (let i = 0; i < count; i++) {
          const x = R() * C, y = y0 + R() * (y1 - y0), r = rmin + R() * (rmax - rmin);
          const gr = c.createRadialGradient(x, y, 0, x, y, r);
          const [cr, cg, cb] = hexRGB(colors[(R() * colors.length) | 0]);
          gr.addColorStop(0, `rgba(${cr},${cg},${cb},1)`); gr.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
          c.globalAlpha = alpha * (0.4 + 0.6 * R());
          c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r);
        }
        c.globalAlpha = 1;
      });
    },
    // fill the wall between y0..y1 with a vertical gradient (stops: [t,color])
    vgrad(y0, y1, stops, ctx = this.col) {
      this.wall(ctx, (c) => {
        const g = c.createLinearGradient(0, y0, 0, y1);
        stops.forEach(([t, cc]) => g.addColorStop(t, cc));
        c.fillStyle = g; c.fillRect(0, y0, C, y1 - y0);
      });
    },
    // glaze that hangs from above with a wavy, dripping lower edge (or rises from below with dir=-1)
    drape(yEdge, color, { amp = 0.012, drips = 10, len = 0.12, wid = 0.035, dir = 1, yFar, ctx = this.col, freq = 9 } = {}) {
      const far = yFar ?? (dir > 0 ? this.yTop + 0.1 : -0.1);
      const D = [];
      for (let i = 0; i < drips; i++) D.push({ x: R() * C, l: len * (0.3 + R()), w: wid * (0.6 + R() * 0.8) });
      const ph = R() * 10, ph2 = R() * 10;
      const edge = (x) => {
        let y = yEdge + amp * Math.sin((x / C) * 6.283 * 3 + ph) + amp * 0.6 * Math.sin((x / C) * 6.283 * freq + ph2);
        for (const d of D) {
          for (const off of [-C, 0, C]) {
            const dx = (x - d.x - off) / d.w;
            if (Math.abs(dx) < 1) y -= dir * d.l * Math.pow(1 - dx * dx, 0.6);
          }
        }
        return y;
      };
      this.wall(ctx, (c) => {
        c.fillStyle = color;
        c.beginPath(); c.moveTo(-0.01, far);
        const steps = 360;
        for (let i = 0; i <= steps; i++) { const x = (i / steps) * C; c.lineTo(x, edge(x)); }
        c.lineTo(C + 0.01, far); c.closePath(); c.fill();
      });
      return edge;
    },
    // throwing lines on the bump map
    rings(amp = 0.06, spacing = 0.028, y0 = 0, y1 = 9, inner = true) {
      amp *= 0.55;
      const lines = (c, top) => {
        for (let y = y0; y < Math.min(y1, top); y += spacing * (0.7 + R() * 0.6)) {
          c.strokeStyle = grey(0.5 + (R() > 0.5 ? amp : -amp) * (0.5 + R()));
          c.lineWidth = spacing * (0.25 + R() * 0.4);
          c.beginPath(); c.moveTo(0, y); for (let x = 0; x <= C; x += C / 24) c.lineTo(x, y + Math.sin(x * 3 + y * 40) * 0.002); c.stroke();
        }
      };
      this.wall(this.bump, (c) => lines(c, this.yTop));
      if (inner) this.inner(this.bump, (c) => lines(c, this.yTop));
    },
    // unglazed clay at the base of the outer wall + underside
    foot(hFoot, clay, { wav = 0.008, speck = 260 } = {}) {
      this.region([0], clay, 0.9, 0.5);
      const ph = R() * 9;
      const path = (c) => { c.beginPath(); c.moveTo(-0.01, -0.05); for (let i = 0; i <= 100; i++) { const x = (i / 100) * C; c.lineTo(x, hFoot + wav * Math.sin((x / C) * 6.283 * 4 + ph)); } c.lineTo(C + 0.01, -0.05); c.closePath(); };
      this.wall(this.col, (c) => { path(c); c.fillStyle = clay; c.fill(); });
      this.wall(this.rough, (c) => { path(c); c.fillStyle = grey(0.88); c.fill(); });
      this.wall(this.bump, (c) => { path(c); c.fillStyle = grey(0.46); c.fill(); });
      // dots of iron in the raw clay
      const rr = this.regRows(0);
      for (let i = 0; i < speck; i++) {
        const x = R() * W, y = rr ? (R() < 0.6 ? rr[0] + R() * (rr[1] - rr[0]) : this.rowY(R() * hFoot)) : 0;
        this.col.fillStyle = R() > 0.5 ? 'rgba(90,60,45,.55)' : 'rgba(140,100,70,.5)';
        this.col.fillRect(x, y, 1.6, 1.6);
      }
    },
    // ceramic surface: glaze grain, orange peel, pinholes and the potter's spiral on the inside floor
    finish({ grain = 1 } = {}) {
      const b = this.bump;
      for (let i = 0; i < 26000 * grain; i++) { b.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.07)'; b.fillRect(R() * W, R() * H, 1, 1); }
      for (let i = 0; i < 1400; i++) {
        const x = R() * W, y = R() * H, r = 3 + R() * 9;
        const gr = b.createRadialGradient(x, y, 0, x, y, r); const v = R() > 0.5 ? 255 : 0;
        gr.addColorStop(0, `rgba(${v},${v},${v},.06)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`);
        b.fillStyle = gr; b.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
      for (let i = 0; i < 70; i++) {
        const x = R() * W, y = R() * H, r = 0.7 + R() * 0.8;
        b.fillStyle = 'rgba(30,30,30,.8)'; b.beginPath(); b.arc(x, y, r, 0, 6.283); b.fill();
        this.col.fillStyle = 'rgba(60,45,40,.35)'; this.col.beginPath(); this.col.arc(x, y, r * 0.8, 0, 6.283); this.col.fill();
      }
      const fl = this.regRows(4);
      if (fl) {
        b.strokeStyle = 'rgba(255,255,255,.18)'; b.lineWidth = 1.2;
        for (let x = -H; x < W; x += 7) { b.beginPath(); b.moveTo(x, fl[1]); b.lineTo(x + (fl[1] - fl[0]) * 2.2, fl[0]); b.stroke(); }
      }
      const rr = this.rough;
      for (let i = 0; i < 900; i++) { const x = R() * W, y = R() * H, r = 4 + R() * 14; rr.fillStyle = R() > 0.5 ? 'rgba(255,255,255,.04)' : 'rgba(0,0,0,.04)'; rr.beginPath(); rr.arc(x, y, r, 0, 6.283); rr.fill(); }
    },
    bake() {
      // glaze thins and lightens over ridges, pools darker in grooves
      {
        const cd = col.x.getImageData(0, 0, W, H), bd = bump.x.getImageData(0, 0, W, H).data, d = cd.data;
        for (let i = 0; i < d.length; i += 4) {
          const kk = 1 + ((bd[i] - 128) / 128) * 0.14;
          d[i] = Math.min(255, d[i] * kk); d[i + 1] = Math.min(255, d[i + 1] * kk); d[i + 2] = Math.min(255, d[i + 2] * kk);
        }
        col.x.putImageData(cd, 0, 0);
      }
      const mapTex = new THREE.CanvasTexture(col.c);
      mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.anisotropy = 8;
      // pack bump (R), roughness (G) and metalness (B) into one texture
      const b = bump.x.getImageData(0, 0, W, H).data, r = rough.x.getImageData(0, 0, W, H).data, m = metal.x.getImageData(0, 0, W, H).data;
      const out = new ImageData(W, H);
      for (let i = 0; i < b.length; i += 4) { out.data[i] = b[i]; out.data[i + 1] = r[i]; out.data[i + 2] = m[i]; out.data[i + 3] = 255; }
      const oc = document.createElement('canvas'); oc.width = W; oc.height = H; oc.getContext('2d').putImageData(out, 0, 0);
      const orm = new THREE.CanvasTexture(oc); orm.anisotropy = 8;
      // rotationally averaged copy, used as motion blur when the mug spins fast
      const cd = col.x.getImageData(0, 0, W, H).data;
      const bc = document.createElement('canvas'); bc.width = 4; bc.height = H;
      const bi = bc.getContext('2d').createImageData(4, H);
      for (let r = 0; r < H; r++) {
        let ar = 0, ag = 0, ab = 0;
        for (let u = 0; u < W; u += 2) { const i = (r * W + u) * 4; ar += cd[i]; ag += cd[i + 1]; ab += cd[i + 2]; }
        const nn = W / 2;
        for (let u = 0; u < 4; u++) { const i = (r * 4 + u) * 4; bi.data[i] = ar / nn; bi.data[i + 1] = ag / nn; bi.data[i + 2] = ab / nn; bi.data[i + 3] = 255; }
      }
      bc.getContext('2d').putImageData(bi, 0, 0);
      const blur = new THREE.CanvasTexture(bc); blur.colorSpace = THREE.SRGBColorSpace;
      // small copy for sampling glaze colour (handles, sculpted pieces)
      const sc = document.createElement('canvas'); sc.width = 256; sc.height = 256;
      sc.getContext('2d').drawImage(col.c, 0, 0, 256, 256);
      const sample = sc.getContext('2d').getImageData(0, 0, 256, 256).data;
      return { map: mapTex, orm, blur, canvas: col.c, sample, A, B, W, H, C };
    },
  };
  return P;
}
