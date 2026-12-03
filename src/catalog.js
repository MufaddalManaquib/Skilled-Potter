// The collection — each mug is modelled from a reference photo: profile, glaze layers, painting, relief.
import * as D from './three/decor.js';

const TAU = Math.PI * 2;

// ---------- small painting helpers (wall units, y up) ----------
function petal5(c, x, y, s, fill, centre, rot = 0) {
  for (let i = 0; i < 5; i++) {
    const a = rot + (i / 5) * TAU;
    c.save(); c.translate(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55); c.rotate(a);
    c.fillStyle = fill; c.beginPath(); c.ellipse(0, 0, s * 0.62, s * 0.42, 0, 0, TAU); c.fill(); c.restore();
  }
  if (centre) { c.fillStyle = centre; c.beginPath(); c.arc(x, y, s * 0.26, 0, TAU); c.fill(); }
}
function stroke(c, pts, w, color) {
  c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
  const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); c.stroke();
}
function ellipse(c, x, y, rx, ry, fill, rot = 0) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); }
const g = (v) => { const k = Math.round(v * 255); return `rgb(${k},${k},${k})`; };

// standard glazed body: outer/inside/rim colours + roughness
function body(P, { outer, inner, rim, ro = 0.16, ri = 0.14, rr }) {
  if (outer) P.region([1], outer, ro);
  P.region([3, 4], inner || outer, ri);
  P.region([2], rim || inner || outer, rr ?? Math.min(ro, ri));
}
// glaze pools darker on the inside floor
function pool(P, color, a = 0.35) { P.col.globalAlpha = a; P.fillReg(P.col, [4], color); P.col.globalAlpha = 1; }

export const PRODUCTS = [
  // 0 — hero
  {
    id: 'songbird', cat: 'glaze', name: 'Songbird', form: 'Belly mug', price: 185, ml: 380, finish: 'gloss',
    glaze: 'Rose glaze melting into turquoise, with a little bird on the handle',
    swatch: ['#c9577c', '#4fb8b0'],
    note: 'Two glazes overlap in the kiln: the rose runs down into the turquoise and leaves a misty lilac line where they meet. A tiny bird sits on top of the handle, right where your thumb goes.',
    shape: { h: 0.98, rb: 0.37, rt: 0.4, belly: 0.065, lip: -0.008, foot: 0.03 },
    handle: { style: 'round', top: 0.8, bot: 0.3, tube: 0.044, reach: 0.3 },
    cc: 0.7,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      // reference: raspberry-pink top, a misty lilac band, bright aqua below with pale drips running into it
      P.vgrad(0, h, [[0, '#55BDB0'], [0.42, '#6CCDBF'], [0.53, '#92CFC8'], [0.6, '#BFB3CF'], [0.68, '#C98EB5'], [0.8, '#C2577F'], [1, '#B23F6A']]);
      P.mottle(0, h * 0.5, ['#4DB3A6', '#8EDBCF', '#3FA597', '#A8E3D8'], 260, 0.012, 0.06, 0.4);
      P.mottle(h * 0.62, h, ['#D86C95', '#A73A63', '#E79AB8', '#B85488'], 240, 0.01, 0.05, 0.4);
      P.mottle(h * 0.52, h * 0.68, ['#D4CADD', '#B7A6CC', '#E6DDEA'], 160, 0.01, 0.045, 0.45);
      // pale lilac glaze running down in drips through the turquoise
      P.drape(h * 0.55, 'rgba(214,204,226,0.85)', { drips: 16, len: 0.12, wid: 0.022, yFar: h * 0.6, amp: 0.012, freq: 7 });
      P.drape(h * 0.55, 'rgba(160,215,205,0.55)', { drips: 0, yFar: h * 0.555, amp: 0.008 });
      P.speckle(1400, ['#ffffff', '#F7DCE8', '#E5F6F2'], 0.6, 1.6, 0, h, 0.4);
      body(P, { inner: '#8FD4C9', rim: '#9C2F56', ri: 0.08 });
      P.inner(P.col, (c) => { const gr = c.createLinearGradient(0, h - 0.2, 0, h); gr.addColorStop(0, 'rgba(194,87,127,0)'); gr.addColorStop(0.5, 'rgba(201,142,181,0.6)'); gr.addColorStop(1, 'rgba(178,63,106,0.95)'); c.fillStyle = gr; c.fillRect(0, h - 0.2, C, 0.22); });
      pool(P, '#3E9E92');
      P.foot(0.026, '#EFE6DA');
      P.rings(0.03, 0.03);
    },
    decor(M) {
      // the little bird perches on the highest point of the handle, facing out
      let top = M.handleCurve.getPointAt(0), tt = 0;
      for (let t = 0; t <= 0.5; t += 0.02) { const q = M.handleCurve.getPointAt(t); if (q.y >= top.y) { top = q; tt = t; } }
      const b = D.bird('#B23F6A', '#D97EA3', 1.25);
      b.position.set(top.x + 0.02, top.y + 0.085, 0); b.rotation.z = -0.08; M.handleGroup.add(b);
    },
  },
  {
    id: 'ammonite', cat: 'glaze', name: 'Ammonite', form: 'Round belly', price: 195, ml: 400, finish: 'satin',
    glaze: 'Oatmeal, rust and slate with a fossil stamp',
    swatch: ['#e9e5da', '#c3743a'],
    note: 'A real ammonite is pressed into the wet clay before glazing. Three glazes break over it in the fire, oatmeal, a white that crawls over rust, and a pitted slate blue at the base.',
    shape: { h: 0.95, rb: 0.36, rt: 0.39, belly: 0.09, lip: 0.014, foot: 0.04 },
    handle: { style: 'round', colors: ['#e7e2d6', '#c06f36'], top: 0.82, bot: 0.3, reach: 0.34 },
    cc: 0.25,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#e8e4d9', inner: '#ece8de', ro: 0.42, ri: 0.3, rim: '#f1eee6' });
      P.speckle(3000, ['#6b5a48', '#8a7a68', '#4d4036'], 0.8, 2.2, 0, h, 0.75);
      // rust band rising from the base
      P.drape(h * 0.6, '#b0632f', { dir: -1, amp: 0.016, drips: 0, freq: 7 });
      P.drape(h * 0.6, g(0.72), { dir: -1, amp: 0.016, drips: 0, freq: 7, ctx: P.rough });
      P.mottle(0.28, h * 0.6, ['#8e4a20', '#cf8a52', '#a65a28', '#d9a070'], 320, 0.008, 0.04, 0.5);
      P.speckle(1600, ['#7a3e18', '#e0b088'], 0.8, 2.6, h * 0.3, h * 0.58, 0.7, 0.1);
      // glossy white that breaks and crawls over the rust
      P.drape(h * 0.6, 'rgba(250,249,244,0.97)', { drips: 34, len: 0.13, wid: 0.022, yFar: h * 0.7, amp: 0.02 });
      P.drape(h * 0.6, g(0.12), { drips: 34, len: 0.13, wid: 0.022, yFar: h * 0.7, amp: 0.02, ctx: P.rough });
      P.wall(P.col, (c) => {
        for (let i = 0; i < 90; i++) { ellipse(c, R() * C, h * 0.42 + R() * h * 0.17, 0.006 + R() * 0.03, 0.004 + R() * 0.014, `rgba(248,246,240,${0.7 + R() * 0.3})`); }
        for (let i = 0; i < 70; i++) { ellipse(c, R() * C, h * 0.5 + R() * h * 0.12, 0.003 + R() * 0.012, 0.002 + R() * 0.006, 'rgba(176,96,44,0.9)'); }
      });
      // slate-blue base, pitted
      P.drape(h * 0.34, '#9cadb8', { dir: -1, amp: 0.02, drips: 8, len: -0.03, wid: 0.05, freq: 5 });
      P.drape(h * 0.34, g(0.16), { dir: -1, amp: 0.02, drips: 0, freq: 5, ctx: P.rough });
      P.mottle(0.03, h * 0.34, ['#7f93a3', '#b9c6cc', '#8fa0ad', '#6d8291'], 240, 0.01, 0.05, 0.45);
      P.speckle(2600, ['#b0703c', '#8a5532', '#c98a52', '#3f4c5a'], 0.8, 3.6, 0.03, h * 0.34, 0.9, 0.14);
      // ammonite stamp
      const ax = 0.02, ay = h * 0.45, AR = 0.11;
      const spiral = (c, colr, w, rib) => {
        c.strokeStyle = colr; c.lineWidth = w;
        c.beginPath();
        for (let t = 0; t < 3.2 * TAU; t += 0.05) { const r = AR * Math.exp(-0.13 * t); const x = ax + r * Math.cos(-t), y = ay + r * Math.sin(-t); if (t === 0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke();
        c.lineWidth = rib;
        for (let t = 0; t < 3 * TAU; t += 0.16) {
          const r1 = AR * Math.exp(-0.13 * t), r0 = AR * Math.exp(-0.13 * (t + TAU)) + 0.002;
          c.beginPath(); c.moveTo(ax + r0 * Math.cos(-t), ay + r0 * Math.sin(-t)); c.lineTo(ax + r1 * Math.cos(-t - 0.08), ay + r1 * Math.sin(-t - 0.08)); c.stroke();
        }
      };
      P.wall(P.col, (c) => { ellipse(c, ax + 0.004, ay, AR * 1.08, AR * 1.04, '#c27a42'); ellipse(c, ax, ay, AR * 0.98, AR * 0.95, '#d08c55'); spiral(c, '#6a3716', 0.005, 0.0026); ellipse(c, ax, ay, AR * 0.1, AR * 0.1, '#6b3a18'); });
      P.wall(P.bump, (c) => { ellipse(c, ax, ay, AR * 1.12, AR * 1.08, g(0.3)); ellipse(c, ax, ay, AR * 1.02, AR, g(0.42)); spiral(c, g(0.62), 0.006, 0.0035); });
      P.wall(P.rough, (c) => ellipse(c, ax, ay, AR * 1.1, AR * 1.05, g(0.55)));
      pool(P, '#d9d3c4', 0.5);
      P.foot(0.035, '#d8c3a2');
      P.rings(0.08, 0.026);
    },
  },
  {
    id: 'turtle', cat: 'relief', name: 'Turtle Cove', form: 'Tapered', price: 210, ml: 320, finish: 'satin',
    glaze: 'Speckled sand, a white wave and a sea-blue base',
    swatch: ['#d3bf98', '#62748a'],
    note: 'A little sea turtle swims up the side, past two scallop shells and a pair of pink pearls. The sand glaze is full of iron speckle; the wave line is poured by hand, so it never sits in the same place twice.',
    shape: { h: 0.86, rb: 0.42, rt: 0.33, belly: 0.015, foot: 0.03 },
    handle: { style: 'ear', colors: ['#cdb791', '#5d7590'], side: 'left', top: 0.82, bot: 0.34 },
    cc: 0.3,
    paint(P) {
      const h = P.yTop;
      body(P, { outer: '#d4c09b', inner: '#dccdb0', ro: 0.4, ri: 0.3, rim: '#c9b48e' });
      P.mottle(0.3, h, ['#c9b085', '#e2d2b3', '#bfa679'], 160, 0.02, 0.07, 0.35);
      P.speckle(5600, ['#5e4a36', '#7a6248', '#3f3227'], 0.8, 2.4, 0.3, h, 0.9);
      P.drape(h * 0.4, '#6c7d92', { dir: -1, amp: 0.02, drips: 0, freq: 4 });
      P.drape(h * 0.4, g(0.3), { dir: -1, amp: 0.02, drips: 0, freq: 4, ctx: P.rough });
      P.mottle(0.02, h * 0.38, ['#8a6b4a', '#4d6380', '#9aa7b6', '#6e5236'], 260, 0.015, 0.06, 0.5);
      // white wave crest with foam
      P.drape(h * 0.4, '#efe9de', { dir: 1, amp: 0.022, freq: 4, drips: 7, len: 0.04, wid: 0.05, yFar: h * 0.47 });
      P.drape(h * 0.4, g(0.18), { dir: 1, amp: 0.022, freq: 4, drips: 7, len: 0.04, wid: 0.05, yFar: h * 0.47, ctx: P.rough });
      P.wall(P.col, (c) => { for (let i = 0; i < 500; i++) { const x = P.R() * P.C, y = h * 0.43 + P.R() * h * 0.08; ellipse(c, x, y, 0.002 + P.R() * 0.007, 0.002 + P.R() * 0.005, `rgba(245,240,232,${0.3 + P.R() * 0.6})`); } });
      pool(P, '#b69f7a');
      P.foot(0.03, '#c9ad86');
      P.rings(0.06, 0.03);
    },
    decor(M) {
      const t = D.turtle(1.05); D.place(t, M.shape, M.C, -0.01, 0.6, 0.004, -0.15); M.add(t);
      const s1 = D.scallop(0.08); D.place(s1, M.shape, M.C, -0.17, 0.25, 0.004, 0.25); M.add(s1);
      const s2 = D.scallop(0.075, '#f2e9dd', '#d9b8a8'); D.place(s2, M.shape, M.C, 0.19, 0.27, 0.004, -0.3); M.add(s2);
      for (const [x, y, r] of [[0.08, 0.2, 0.02], [-0.04, 0.18, 0.016], [0.24, 0.13, 0.014]]) { const pe = D.pearl(r); D.place(pe, M.shape, M.C, x, y, r * 0.5); M.add(pe); }
    },
  },
  {
    id: 'sakura', cat: 'glaze', name: 'Sakura Mist', form: 'Squat round', price: 175, ml: 300, finish: 'gloss',
    glaze: 'Pearly white with a pink-lilac flow and hand-painted blossom',
    swatch: ['#f4eef0', '#dca3c3'],
    note: 'A pearly glaze with a pink and lilac flow that runs down from the rim. A cherry branch is painted by hand underneath, so the blossoms look as if they are under water.',
    shape: { h: 0.7, rb: 0.33, rt: 0.36, belly: 0.11, foot: 0.03 },
    handle: { style: 'round', colors: ['#f3e6e3', '#efe3df'], top: 0.78, bot: 0.3, reach: 0.27 },
    cc: 0.8, irid: 0.55,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#f5f1f1', inner: '#f3e7ec', ro: 0.1, ri: 0.1 });
      P.mottle(0.1, h, ['#e8e6ef', '#f8f3f0', '#e6eef1'], 120, 0.03, 0.09, 0.4);
      P.drape(h * 0.62, 'rgba(232,192,214,0.85)', { drips: 9, len: 0.14, wid: 0.035, amp: 0.025 });
      P.drape(h * 0.82, 'rgba(212,140,178,0.7)', { drips: 6, len: 0.06, wid: 0.03, amp: 0.018 });
      P.mottle(h * 0.6, h, ['#c98ad0', '#f0b6cf', '#b58ad6'], 80, 0.02, 0.06, 0.35);
      // painted branches with blossom
      P.wall(P.col, (c) => {
        const br = (pts, w) => stroke(c, pts, w, 'rgba(126,86,72,0.9)');
        br([[-0.34, 0.16], [-0.2, 0.24], [-0.04, 0.3], [0.12, 0.36], [0.26, 0.4]], 0.01);
        br([[-0.1, 0.28], [-0.06, 0.36], [0.0, 0.42]], 0.004);
        br([[0.08, 0.35], [0.14, 0.28], [0.2, 0.24]], 0.004);
        br([[-0.24, 0.22], [-0.27, 0.3]], 0.003);
        const pinks = ['#e98aa8', '#f2a9bf', '#d96b92', '#f6c0d0'];
        const spots = [[-0.27, 0.3], [-0.2, 0.25], [-0.12, 0.3], [-0.06, 0.37], [0.0, 0.42], [0.03, 0.33], [0.1, 0.37], [0.15, 0.29], [0.2, 0.25], [0.22, 0.4], [0.27, 0.41], [-0.31, 0.18]];
        spots.forEach(([x, y], i) => petal5(c, x + (R() - 0.5) * 0.01, y + (R() - 0.5) * 0.01, 0.024 + R() * 0.012, pinks[i % 4], '#9b3a5e', R() * 3));
        for (let i = 0; i < 14; i++) ellipse(c, -0.3 + R() * 0.6, 0.18 + R() * 0.26, 0.006, 0.004, 'rgba(130,160,90,.7)', R() * 3);
        // second sprig on the back
        br([[0.5 * C - 0.2, 0.2], [0.5 * C, 0.3], [0.5 * C + 0.15, 0.34]], 0.005);
        [[0.5 * C - 0.1, 0.27], [0.5 * C + 0.05, 0.32], [0.5 * C + 0.14, 0.35]].forEach(([x, y]) => petal5(c, x, y, 0.02, pinks[1], '#9b3a5e', R() * 3));
      });
      P.foot(0.026, '#efe4d8');
      P.rings(0.03, 0.03);
    },
  },
  {
    id: 'holly', cat: 'relief', name: 'Holly Berry', form: 'Classic', price: 205, ml: 330, finish: 'gloss',
    glaze: 'Gloss white, raised red berries, a real gold handle',
    swatch: ['#faf8f4', '#c7142b'],
    note: 'Each berry is rolled by hand and pressed on, then glazed in deep red. Fern sprigs are painted in green and finished with dots and a handle of real gold lustre, fired a third time.',
    shape: { h: 0.82, rb: 0.39, rt: 0.385, belly: 0.045, foot: 0.03 },
    handle: { style: 'round', metal: '#e3b860', top: 0.82, bot: 0.32, side: 'left', tube: 0.042 },
    cc: 0.9,
    paint(P) {
      const h = P.yTop, R = P.R;
      body(P, { outer: '#fbf9f5', inner: '#fbf9f5', ro: 0.07, ri: 0.07 });
      P.mottle(0.05, h, ['#f2eee8', '#ffffff'], 60, 0.04, 0.1, 0.4);
      const sprig = (c, x, y, ang, s, gold) => {
        c.save(); c.translate(x, y); c.rotate(ang);
        stroke(c, [[0, -s], [0.002, 0], [0, s]], 0.005, '#1f3b1b');
        for (let i = -4; i <= 4; i++) {
          const yy = (i / 4.5) * s;
          for (const sd of [-1, 1]) stroke(c, [[0, yy], [sd * s * 0.22, yy + s * 0.12], [sd * s * 0.38, yy + s * 0.26]], 0.0045, '#2a4a24');
        }
        c.restore();
        if (gold) { c.save(); c.translate(x, y); c.rotate(ang); for (let i = -3; i <= 3; i++) for (const sd of [-1, 1]) { c.fillStyle = gold; c.beginPath(); c.arc(sd * s * 0.17, (i / 3.5) * s + s * 0.08, 0.0035, 0, TAU); c.fill(); } c.restore(); }
      };
      const spr = [[-0.17, 0.62, 0.9, 0.07], [-0.07, 0.48, -0.3, 0.06], [0.2, 0.55, 0.6, 0.065], [0.06, 0.26, -0.5, 0.06], [0.27, 0.22, 0.4, 0.06], [0.5 * P.C + 0.1, 0.5, 0.5, 0.07]];
      P.wall(P.col, (c) => spr.forEach(([x, y, a, s]) => sprig(c, x, y, a, s, '#d8a94a')));
      P.wall(P.metal, (c) => spr.forEach(([x, y, a, s]) => sprig(c, x, y, a, s, '#ffffff')));
      P.wall(P.rough, (c) => spr.forEach(([x, y, a, s]) => sprig(c, x, y, a, s, g(0.25))));
      P.foot(0.025, '#ece3d6');
      P.rings(0.02, 0.03);
    },
    decor(M) {
      for (const [x, y, s] of [[-0.24, 0.66, 1], [0.1, 0.6, 1.05], [0.17, 0.3, 1], [0.5 * M.C + 0.04, 0.42, 1]]) { const b = D.berryCluster(s); D.place(b, M.shape, M.C, x, y, -0.01, 0.3); M.add(b); }
    },
  },
  {
    id: 'dino', cat: 'character', name: 'Little Dino', form: 'Character mug', price: 165, ml: 350, finish: 'gloss',
    glaze: 'Mint green with butter-yellow spots',
    swatch: ['#6fae9b', '#f3c74f'],
    note: 'The neck is the handle and the tail curls round the front. Every dinosaur is sculpted separately, so each smile comes out a little bit different.',
    shape: { h: 0.86, rb: 0.45, rt: 0.36, belly: 0.1, foot: 0.02 },
    handle: { style: 'none' },
    cc: 0.85,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#6fae9b', inner: '#fbfaf6', ro: 0.08, ri: 0.08, rim: '#67a491' });
      P.mottle(0.02, h, ['#5f9f8b', '#80bba8'], 90, 0.04, 0.1, 0.4);
      P.wall(P.col, (c) => {
        // spots across the back, around the neck
        for (const [x, y, r] of [[0.15, 0.72, 0.05], [0.25, 0.66, 0.045], [0.35, 0.73, 0.05], [0.44, 0.65, 0.04], [0.55, 0.73, 0.045], [0.66, 0.66, 0.05], [0.77, 0.72, 0.045]]) ellipse(c, C * 0.25 + (x - 0.45) * 1.6, y, r * 1.3, r * 0.75, '#f3c74f', 0);
        ellipse(c, 0.02, 0.18, 0.2, 0.12, '#f3c74f');
      });
      P.foot(0.012, '#e9e1d2');
    },
    decor(M) { M.add(D.dinoParts(M.shape)); },
  },
  {
    id: 'bloom', cat: 'character', name: 'Bloom Face', form: 'Sculpted face', price: 260, ml: 360, finish: 'gloss',
    glaze: 'Speckled cream with cobalt flowers over the eyes',
    swatch: ['#efe9e1', '#2b4590'],
    note: 'A sleeping face is pushed out from the inside while the clay is still soft. Each cobalt flower is built petal by petal and the iron in the clay bleeds through as rust-coloured speckle.',
    shape: { h: 0.95, rb: 0.33, rt: 0.41, belly: 0.07, foot: 0.03 },
    handle: { style: 'round', colors: ['#efe9e1', '#ebe4da'], side: 'left', top: 0.86, bot: 0.4, reach: 0.3 },
    cc: 0.7,
    paint(P) {
      const h = P.yTop;
      body(P, { outer: '#f0ebe4', inner: '#eee8e0', ro: 0.12, ri: 0.12 });
      P.mottle(0.05, h, ['#e7e0d6', '#f6f2ec', '#e2dbd2'], 120, 0.03, 0.09, 0.4);
      P.speckle(5200, ['#8b4a2a', '#a65a30', '#6c3a24', '#9a8f86'], 0.8, 3.4, 0, h, 0.9);
      P.wall(P.col, (c) => { stroke(c, [[0.0, h * 0.98], [0.002, h * 0.8], [-0.002, h * 0.68]], 0.004, 'rgba(70,80,130,.55)'); });
      P.foot(0.03, '#d9c7ad');
      P.rings(0.02, 0.03);
    },
    decor(M) {
      M.add(D.faceRelief(M.shape, M.C, 0, M.bodyMat));
      const fl = [[-0.155, 0.64, 0.12], [-0.135, 0.42, 0.095], [0.155, 0.74, 0.105], [0.175, 0.5, 0.125], [-0.36, 0.84, 0.07], [0.41, 0.72, 0.07], [0.5 * M.C, 0.6, 0.1], [0.5 * M.C - 0.2, 0.35, 0.08]];
      for (const [x, y, s] of fl) { const f = D.flower5({ size: s, inner: '#172a6e', outer: '#5671b4', rim: '#8f7350', center: '#e8dcc4', cup: 0.55 }); D.place(f, M.shape, M.C, x, y * M.shape.h, 0.005, P(x)); M.add(f); }
      function P(x) { return x * 7; }
    },
  },
  {
    id: 'lavender', cat: 'painted', name: 'Lavender Field', form: 'Bell', price: 180, ml: 400, finish: 'gloss',
    glaze: 'Cream gloss with watercolour lavender',
    swatch: ['#ece6df', '#8d8fd8'],
    note: 'Painted with underglaze watercolours: thin washes of green and violet, with the brush left visible. The bell shape sits low and heavy, good for big mugs of tea.',
    shape: { h: 0.96, rb: 0.42, rt: 0.33, belly: 0.05, foot: 0.03 },
    handle: { style: 'round', colors: ['#e9e3dc', '#e6dfd8'], top: 0.8, bot: 0.38, reach: 0.3 },
    cc: 0.75,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#eee8e1', inner: '#dad5cf', ro: 0.1, ri: 0.12 });
      P.mottle(0.05, h, ['#e6e0d9', '#f4efe9'], 70, 0.04, 0.1, 0.4);
      P.speckle(900, ['#9d8f80', '#bfb3a5'], 0.5, 1.2, 0, h, 0.5);
      const stalk = (c, x, top, lean, flowers) => {
        const pts = [[x, 0.05], [x + lean * 0.3, top * 0.45], [x + lean * 0.7, top * 0.8], [x + lean, top]];
        stroke(c, pts, 0.006, 'rgba(85,135,70,0.85)');
        if (flowers) for (let i = 0; i < 9; i++) {
          const t = 0.62 + i * 0.045; if (t > 1) break;
          const px = x + lean * t, py = top * t;
          for (const sd of [-1, 1]) ellipse(c, px + sd * (0.011 + R() * 0.005), py + R() * 0.008, 0.013 + R() * 0.005, 0.008, ['rgba(92,100,205,.85)', 'rgba(140,130,225,.8)', 'rgba(225,140,180,.7)', 'rgba(110,170,215,.7)'][(R() * 4) | 0], sd * 0.6);
        }
      };
      P.wall(P.col, (c) => {
        for (const [x, top, lean, f] of [[-0.3, 0.42, -0.02, 1], [-0.12, 0.68, 0.01, 1], [-0.04, 0.5, 0.03, 0], [0.06, 0.4, -0.02, 1], [0.16, 0.62, 0.04, 1], [0.3, 0.45, 0.02, 0], [0.38, 0.52, -0.03, 1], [C / 2 - 0.1, 0.55, 0.02, 1], [C / 2 + 0.08, 0.45, -0.02, 1]]) stalk(c, x, top, lean, f);
        for (let i = 0; i < 34; i++) { const x = -0.45 + R() * 0.95; stroke(c, [[x, 0.04], [x + (R() - 0.5) * 0.04, 0.12 + R() * 0.1], [x + (R() - 0.5) * 0.08, 0.2 + R() * 0.25]], 0.004, R() > 0.5 ? 'rgba(150,115,80,.6)' : 'rgba(110,150,90,.55)'); }
      });
      P.foot(0.03, '#ded2c0');
      P.rings(0.025, 0.03);
    },
  },
  {
    id: 'specs', cat: 'character', name: 'Spectacles', form: 'Squat round', price: 170, ml: 280, finish: 'gloss',
    glaze: 'Gloss white with sunny glasses and a red pout',
    swatch: ['#f6f1ec', '#f2865a'],
    note: 'Glasses rolled from coils of clay and glazed in a sunrise of orange and yellow. Sleepy eyes and red lips are painted underneath. It makes Monday mornings slightly funnier.',
    shape: { h: 0.68, rb: 0.33, rt: 0.36, belly: 0.11, foot: 0.03 },
    handle: { style: 'round', colors: ['#f6f2ee', '#f4efea'], side: 'left', top: 0.78, bot: 0.34, reach: 0.27, tube: 0.06 },
    cc: 0.85,
    paint(P) {
      const h = P.yTop;
      body(P, { outer: '#f7f3ee', inner: '#f6f1ec', ro: 0.08, ri: 0.08 });
      P.mottle(0.05, h, ['#efe8e0', '#fbf8f5'], 60, 0.04, 0.1, 0.4);
      P.wall(P.col, (c) => {
        for (const ex of [-0.115, 0.115]) {
          const y = h * 0.62;
          stroke(c, [[ex - 0.045, y + 0.004], [ex, y - 0.018], [ex + 0.045, y + 0.004]], 0.0055, '#2a2422');
          for (let i = 0; i < 4; i++) { const t = 0.2 + i * 0.2, lx = ex - 0.045 + 0.09 * t; stroke(c, [[lx, y - 0.012 * Math.sin(t * Math.PI)], [lx + 0.004 * (t - 0.5), y - 0.012 * Math.sin(t * Math.PI) - 0.014]], 0.003, '#2a2422'); }
        }
        const ly = h * 0.26;
        c.fillStyle = '#e0433a'; c.strokeStyle = '#1f1a19'; c.lineWidth = 0.004;
        c.beginPath(); c.moveTo(-0.045, ly); c.quadraticCurveTo(-0.025, ly + 0.032, 0, ly + 0.016); c.quadraticCurveTo(0.025, ly + 0.032, 0.045, ly); c.quadraticCurveTo(0, ly - 0.042, -0.045, ly); c.fill(); c.stroke();
        stroke(c, [[-0.04, ly], [0, ly - 0.004], [0.04, ly]], 0.003, '#1f1a19');
      });
      P.foot(0.025, '#e7dccd');
    },
    decor(M) { M.add(D.glasses(M.shape, M.C, 0, M.shape.h * 0.62)); },
  },
  {
    id: 'cottage', cat: 'painted', name: 'Cottage', form: 'Lidded', price: 240, ml: 380, finish: 'gloss',
    glaze: 'Painted cottage with a teal scale-tiled lid',
    swatch: ['#f4ead8', '#23898c'],
    note: 'A tiny cottage you can drink from. The roof is a real lid that keeps tea warm, each tile pressed on by hand and glazed deep teal. Little folk flowers grow under the eaves.',
    shape: { h: 0.92, rb: 0.41, rt: 0.41, belly: 0.0, foot: 0.02 },
    handle: { style: 'round', colors: ['#f4ead8', '#efe4d1'], top: 0.78, bot: 0.3, reach: 0.3 },
    cc: 0.6,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#f5ebd9', inner: '#f3e9d7', ro: 0.14, ri: 0.12 });
      P.mottle(0.03, h, ['#efe2cc', '#faf3e6'], 70, 0.04, 0.1, 0.4);
      P.wall(P.col, (c) => {
        // door
        c.fillStyle = '#b98962'; c.beginPath(); c.moveTo(-0.075, 0.04); c.lineTo(-0.075, 0.33); c.arc(0, 0.33, 0.075, Math.PI, 0, true); c.lineTo(0.075, 0.04); c.closePath(); c.fill();
        c.fillStyle = 'rgba(150,105,70,.4)'; for (let i = 0; i < 5; i++) c.fillRect(-0.07 + i * 0.03, 0.05, 0.004, 0.3);
        c.fillStyle = '#3c2a20'; for (let t = 0; t <= 1; t += 0.04) { const a = Math.PI * t; c.beginPath(); c.arc(-Math.cos(a) * 0.088, 0.33 + Math.sin(a) * 0.088, 0.0032, 0, TAU); c.fill(); }
        for (let y = 0.05; y < 0.33; y += 0.022) for (const sx of [-1, 1]) { c.beginPath(); c.arc(sx * 0.088, y, 0.0032, 0, TAU); c.fill(); }
        // heart
        c.fillStyle = '#d4322b'; c.beginPath(); const hx = 0, hy = 0.3; c.moveTo(hx, hy - 0.022); c.bezierCurveTo(hx - 0.035, hy + 0.005, hx - 0.012, hy + 0.03, hx, hy + 0.012); c.bezierCurveTo(hx + 0.012, hy + 0.03, hx + 0.035, hy + 0.005, hx, hy - 0.022); c.fill();
        ellipse(c, 0.05, 0.19, 0.006, 0.006, '#3c2a20');
        // windows with boxes
        for (const wx of [-0.28, 0.28, C / 2 - 0.12, C / 2 + 0.12]) {
          c.fillStyle = '#5e4637'; c.fillRect(wx - 0.062, 0.42, 0.124, 0.17);
          c.fillStyle = '#b9d9e6'; c.fillRect(wx - 0.055, 0.427, 0.11, 0.156);
          c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(wx - 0.05, 0.5, 0.03, 0.07);
          c.fillStyle = '#5e4637'; c.fillRect(wx - 0.003, 0.427, 0.006, 0.156); c.fillRect(wx - 0.055, 0.5, 0.11, 0.006);
          c.fillStyle = '#c7703f'; c.fillRect(wx - 0.07, 0.395, 0.14, 0.03);
          for (let i = 0; i < 7; i++) ellipse(c, wx - 0.06 + i * 0.02, 0.432, 0.008, 0.008, ['#e0505a', '#f29bb5', '#f3c74f'][i % 3]);
          for (let i = 0; i < 6; i++) ellipse(c, wx - 0.05 + i * 0.02, 0.422, 0.01, 0.004, '#5e8f4a', 0.5);
        }
        // folk flower garland under the eaves
        for (let x = -C / 2; x < C / 2; x += 0.045) {
          const y = h * 0.86 + Math.sin(x * 9) * 0.012;
          stroke(c, [[x, y], [x + 0.022, y + 0.01], [x + 0.045, y]], 0.003, '#6c8f4e');
          ellipse(c, x + 0.02, y - 0.012, 0.009, 0.004, '#6c8f4e', 0.6);
          const fc = ['#e66a3f', '#f3b23f', '#e2577e', '#6d8cd1', '#f18aa5'][Math.abs(Math.round(x * 50)) % 5];
          petal5(c, x, y + 0.012, 0.012 + R() * 0.006, fc, '#f6d66a', R() * 3);
        }
        // potted plants by the door
        for (const px of [-0.15, 0.15]) {
          c.fillStyle = '#c7703f'; c.beginPath(); c.moveTo(px - 0.03, 0.1); c.lineTo(px + 0.03, 0.1); c.lineTo(px + 0.022, 0.04); c.lineTo(px - 0.022, 0.04); c.fill();
          for (let i = 0; i < 6; i++) ellipse(c, px + (i - 2.5) * 0.009, 0.13 + Math.abs(i - 2.5) * -0.006, 0.006, 0.022, '#5e8f4a', (i - 2.5) * 0.3);
        }
        stroke(c, [[-0.16, 0.035], [0.16, 0.035]], 0.004, 'rgba(120,90,60,.5)');
      });
      P.foot(0.02, '#e3d2b8');
    },
    decor(M) { const r = D.roof(0.5, 0.36); r.position.y = M.shape.h - 0.005; M.add(r); },
  },
  {
    id: 'blossomtree', cat: 'relief', name: 'Blossom Tree', form: 'Tall cylinder', price: 190, ml: 420, finish: 'satin',
    glaze: 'Speckled cream weave with a raised cherry tree',
    swatch: ['#eee9dd', '#e7909b'],
    note: 'The body is pressed with a woven texture, then a tree is modelled on top, bark and all. The blossoms are pinched one by one and glazed soft pink.',
    shape: { h: 1.02, rb: 0.36, rt: 0.38, belly: 0.0, lip: 0.008, foot: 0.02 },
    handle: { style: 'round', colors: ['#eee9dd', '#e9e3d6'], side: 'left', top: 0.82, bot: 0.25, reach: 0.3 },
    cc: 0.25,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#eee9dd', inner: '#eae4d7', ro: 0.42, ri: 0.3 });
      P.speckle(3000, ['#6e5a48', '#8b7764', '#4f4034'], 0.9, 2.6, 0, h, 0.85);
      // woven / brick texture on the bump map
      P.wall(P.bump, (c) => {
        const rowH = 0.072;
        for (let r = 0; r * rowH < h; r++) {
          const y = r * rowH + 0.01, off = (r % 2) * 0.09;
          for (let x = -0.2 + off; x < C + 0.2; x += 0.18) {
            c.fillStyle = g(0.62); c.beginPath(); c.roundRect(x + 0.004, y + 0.004, 0.172, rowH - 0.01, 0.014); c.fill();
          }
        }
      });
      P.wall(P.col, (c) => {
        for (let r = 0; r * 0.072 < h; r++) { c.fillStyle = 'rgba(160,145,120,.18)'; c.fillRect(0, r * 0.072 + 0.006, C, 0.006); }
      });
      // trunk + branches, raised
      const trunk = (c, colr, k) => {
        stroke(c, [[0.0, 0.0], [0.01, 0.25], [-0.005, 0.5], [0.0, 0.62]], 0.05 * k, colr);
        stroke(c, [[0.0, 0.55], [-0.08, 0.68], [-0.17, 0.8], [-0.24, 0.9]], 0.022 * k, colr);
        stroke(c, [[0.0, 0.58], [0.09, 0.7], [0.18, 0.78], [0.27, 0.92]], 0.022 * k, colr);
        stroke(c, [[0.0, 0.6], [0.0, 0.78], [0.02, 0.96]], 0.02 * k, colr);
        stroke(c, [[-0.1, 0.7], [-0.04, 0.86], [-0.06, 0.97]], 0.012 * k, colr);
        stroke(c, [[0.12, 0.72], [0.07, 0.86], [0.1, 0.97]], 0.012 * k, colr);
        stroke(c, [[-0.17, 0.8], [-0.28, 0.78], [-0.34, 0.74]], 0.01 * k, colr);
        stroke(c, [[0.18, 0.78], [0.3, 0.74], [0.36, 0.7]], 0.01 * k, colr);
      };
      P.wall(P.col, (c) => { trunk(c, '#5a3222', 1); for (let i = 0; i < 40; i++) stroke(c, [[(R() - 0.5) * 0.04, R() * 0.5], [(R() - 0.5) * 0.04, R() * 0.5 + 0.04]], 0.002, 'rgba(40,20,12,.5)'); });
      P.wall(P.bump, (c) => trunk(c, g(0.78), 1));
      P.wall(P.rough, (c) => trunk(c, g(0.3), 1));
      P.foot(0.02, '#e2d6c2');
    },
    decor(M) {
      const R = M.R;
      const spots = [];
      for (let i = 0; i < 22; i++) spots.push([(R() - 0.5) * 0.78, 0.66 + R() * 0.32]);
      spots.push([M.C / 2 + 0.05, 0.6], [M.C / 2 - 0.1, 0.75]);
      for (const [x, y] of spots) {
        const f = D.flower5({ size: 0.04 + R() * 0.015, inner: '#e58593', outer: '#f2b0ba', center: '#9b2f3f', cup: 0.1 });
        D.place(f, M.shape, M.C, x, Math.min(y, 0.97), 0.003, R() * 6); M.add(f);
      }
    },
  },
  {
    id: 'oceanwave', cat: 'glaze', name: 'Ocean Wave', form: 'Straight', price: 200, ml: 380, finish: 'gloss',
    glaze: 'Sea-glass blue breaking as white foam over raw sand clay',
    swatch: ['#6fa5b5', '#c9a57c'],
    note: 'The foam is a glaze that crawls on purpose, pulling back into lace as it melts. Below it the clay is left bare, sanded smooth and stamped with tiny footprints in the sand.',
    shape: { h: 0.98, rb: 0.4, rt: 0.4, belly: 0.0, foot: 0.015 },
    handle: { style: 'square', colors: ['#6fa5b5', '#5f97aa'], top: 0.82, bot: 0.3, reach: 0.27, tube: 0.045 },
    cc: 0.75,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#4f8ea2', inner: '#6fa6b4', ro: 0.1, ri: 0.1, rim: '#2f5f74' });
      P.mottle(0.3, h, ['#2c6378', '#a3cfd6', '#5a98ab', '#1f4f63', '#7fb8c4'], 420, 0.01, 0.06, 0.55);
      P.speckle(3600, ['#ffffff', '#e3f2f2', '#1d4456'], 0.8, 2.6, 0.35, h, 0.75);
      P.inner(P.col, (c) => { c.fillStyle = 'rgba(62,111,134,.6)'; c.fillRect(0, h - 0.05, C, 0.06); });
      // raw sand below the waterline
      const edge = P.drape(h * 0.28, '#c9a57c', { dir: -1, amp: 0.02, freq: 3, drips: 0 });
      P.drape(h * 0.28, g(0.86), { dir: -1, amp: 0.02, freq: 3, drips: 0, ctx: P.rough });
      P.mottle(0.0, h * 0.28, ['#b8916a', '#d7b98f'], 120, 0.02, 0.06, 0.4);
      P.speckle(1400, ['#6a4c34', '#8a6a4c'], 0.5, 1.4, 0, h * 0.26, 0.8);
      // foam lace
      P.wall(P.col, (c) => {
        for (let x = 0; x < C; x += 0.004) {
          const y0 = edge(x);
          for (let k = 0; k < 3; k++) { const yy = y0 + R() * 0.03 + k * 0.012; ellipse(c, x, yy, 0.004 + R() * 0.01, 0.003 + R() * 0.008, `rgba(252,250,245,${0.7 + R() * 0.3})`); }
        }
        for (let i = 0; i < 900; i++) { const x = R() * C, y = edge(x) + 0.02 + R() * 0.1; ellipse(c, x, y, 0.002 + R() * 0.006, 0.002 + R() * 0.005, `rgba(250,250,246,${0.25 + 0.6 * (1 - (y - edge(x)) / 0.12)})`); }
        for (let i = 0; i < 260; i++) { const x = R() * C, y = edge(x) + 0.012 + R() * 0.035; ellipse(c, x, y, 0.003 + R() * 0.006, 0.002 + R() * 0.004, 'rgba(110,164,180,.85)'); }
      });
      P.wall(P.rough, (c) => { for (let x = 0; x < C; x += 0.01) ellipse(c, x, edge(x) + 0.02, 0.012, 0.03, g(0.12)); });
      // footprints stamped in the sand
      const paw = (c, x, y, s, colr) => { ellipse(c, x, y, s, s * 0.85, colr); for (let i = 0; i < 4; i++) ellipse(c, x + (i - 1.5) * s * 0.75, y + s * 1.3 + Math.abs(i - 1.5) * -s * 0.25, s * 0.32, s * 0.38, colr); };
      const paws = [[-0.12, 0.1], [-0.04, 0.15], [0.04, 0.1], [0.12, 0.15], [0.2, 0.1]];
      P.wall(P.col, (c) => paws.forEach(([x, y]) => paw(c, x, y, 0.014, 'rgba(120,85,55,.55)')));
      P.wall(P.bump, (c) => paws.forEach(([x, y]) => paw(c, x, y, 0.014, g(0.22))));
      P.region([0], '#c9a57c', 0.88);
    },
  },
  ...['dusk', 'rosedune'].map((id, k) => ({
    id, cat: 'painted', name: k ? 'Rose Dune' : 'Desert Dusk', form: 'Straight', price: 175, ml: 360, finish: 'satin',
    glaze: k ? 'Speckled white with a pink-sky landscape stripe' : 'Speckled white with a golden-hour landscape stripe',
    swatch: k ? ['#f3efe8', '#f0b8bf'] : ['#f3efe8', '#f2cf6b'],
    note: 'A single band of landscape, painted with a ruler and a steady hand: sky and sun, three dunes, then the water in stripes. Everything else is left quiet and speckled.',
    shape: { h: 0.96, rb: 0.4, rt: 0.405, belly: 0.0, foot: 0.02 },
    handle: { style: 'round', colors: ['#f3efe8', '#f0ebe3'], top: 0.8, bot: 0.28, reach: 0.31, tube: 0.064 },
    cc: 0.2,
    paint(P) {
      const h = P.yTop;
      body(P, { outer: '#f4f0e9', inner: '#f2eee7', ro: 0.42, ri: 0.3 });
      P.speckle(4200, ['#4d3c31', '#6d5a4c', '#2f251f'], 0.9, 2.8, 0, h, 0.9);
      const X0 = -0.085, Wd = 0.17;
      const sky = k ? '#f1b4bc' : '#f2cf6b', sun = k ? '#f6d9cd' : '#f8e6a6';
      const dunes = k ? ['#d9b893', '#a87347', '#cfa274'] : ['#dcb98d', '#c98c43', '#8e5a33'];
      const water = k ? ['#3e7f9d', '#7db6c8', '#2e6377', '#9acbd5'] : ['#4a3a5e', '#6d4f7a', '#5a3f63', '#7c5c86'];
      P.wall(P.col, (c) => {
        c.save(); c.beginPath(); c.rect(X0, 0.06, Wd, h - 0.1); c.clip();
        c.fillStyle = sky; c.fillRect(X0, 0.06, Wd, h);
        ellipse(c, X0 + Wd * 0.5, h * 0.84, 0.028, 0.028, sun);
        const dune = (base, amp, ph, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(X0 - 0.01, 0); for (let i = 0; i <= 30; i++) { const x = X0 + (i / 30) * Wd; c.lineTo(x, base + amp * Math.sin((i / 30) * 4 + ph)); } c.lineTo(X0 + Wd + 0.01, 0); c.fill(); };
        dune(h * 0.7, 0.02, 0.5, dunes[0]); dune(h * 0.6, 0.025, 2.2, dunes[1]); dune(h * 0.48, 0.02, 4.1, dunes[2]);
        stroke(c, [[X0, h * 0.7], [X0 + Wd * 0.5, h * 0.72], [X0 + Wd, h * 0.69]], 0.003, 'rgba(255,255,255,.8)');
        stroke(c, [[X0, h * 0.6], [X0 + Wd * 0.4, h * 0.63], [X0 + Wd, h * 0.58]], 0.003, 'rgba(255,255,255,.8)');
        c.fillStyle = '#f4f0e9'; c.fillRect(X0, 0, Wd, h * 0.36);
        for (let i = 0; i < 6; i++) { c.fillStyle = water[i % 4]; c.fillRect(X0, h * 0.34 - i * 0.042, Wd, 0.03); }
        c.restore();
      });
      P.foot(0.02, '#e5dccd');
      P.rings(0.03, 0.03);
    },
  })),
  {
    id: 'whale', cat: 'relief', name: 'Whale Song', form: 'Belly mug', price: 230, ml: 380, finish: 'gloss',
    glaze: 'Storm-blue reactive glaze with a breaching whale',
    swatch: ['#53707f', '#c38c55'],
    note: 'The whale is modelled on the side and left in a warm honey glaze so it stands out against the stormy blue. Its tail breaks over the rim, so you can feel it as you drink.',
    shape: { h: 0.95, rb: 0.33, rt: 0.39, belly: 0.075, foot: 0.03 },
    handle: { style: 'round', colors: ['#3e5867', '#33495a'], side: 'left', top: 0.8, bot: 0.32, reach: 0.29 },
    cc: 0.8,
    paint(P) {
      const h = P.yTop, C = P.C, R = P.R;
      body(P, { outer: '#54707f', inner: '#4f6a79', ro: 0.12, ri: 0.12, rim: '#7b5236' });
      P.mottle(0.02, h, ['#2f4654', '#8aa4b0', '#3f5a6a', '#6d8794'], 300, 0.015, 0.07, 0.5);
      P.wall(P.col, (c) => { for (let i = 0; i < 70; i++) { const x = R() * C, y = h - R() * 0.25; stroke(c, [[x, y], [x + (R() - 0.5) * 0.01, y - 0.05 - R() * 0.15]], 0.002 + R() * 0.004, `rgba(220,232,234,${0.2 + R() * 0.4})`); } });
      P.drape(h * 0.95, '#7b5236', { drips: 16, len: 0.05, wid: 0.02, amp: 0.008 });
      P.speckle(1000, ['#d8e3e6', '#1f2f38'], 0.5, 1.4, 0, h, 0.6);
      // seaweed + splash
      P.wall(P.col, (c) => {
        stroke(c, [[-0.24, 0.12], [-0.22, 0.25], [-0.25, 0.38]], 0.006, '#8b5a34');
        for (let i = 0; i < 10; i++) { const t = i / 10; stroke(c, [[-0.24 + t * 0.01, 0.14 + t * 0.24], [-0.24 + t * 0.01 + (i % 2 ? 0.035 : -0.035), 0.17 + t * 0.24]], 0.004, '#8b5a34'); }
        ellipse(c, -0.18, 0.12, 0.012, 0.012, '#c9a070'); ellipse(c, -0.2, 0.09, 0.008, 0.008, '#c9a070');
        for (let i = 0; i < 6; i++) stroke(c, [[-0.06 + i * 0.006, 0.36], [-0.07 + i * 0.012, 0.45 + R() * 0.03]], 0.004, 'rgba(240,244,245,.85)');
      });
      P.wall(P.bump, (c) => stroke(c, [[-0.24, 0.12], [-0.22, 0.25], [-0.25, 0.38]], 0.008, g(0.72)));
      P.foot(0.03, '#cdb795');
      P.rings(0.05, 0.03);
    },
    decor(M) { M.add(D.whale(M.shape, M.C, 0.04, 0.6)); },
  },
];

export const CATEGORIES = [
  { id: 'glaze', name: 'Poured glazes' },
  { id: 'painted', name: 'Hand-painted' },
  { id: 'relief', name: 'Sculpted relief' },
  { id: 'character', name: 'Characters' },
];
// products grouped by category: the order of the kiln walk and the shop
export const SORTED = CATEGORIES.flatMap((cat) => PRODUCTS.filter((p) => p.cat === cat.id));
export const HERO = PRODUCTS[0];
export const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
export const FINISH_LABEL = { gloss: 'Gloss', satin: 'Satin', matte: 'Matte' };

// What it takes to make each one — shown as you walk through the kiln.
export const CRAFT = {
  songbird: { clay: 'Porcelain-stoneware blend', glaze: 'Copper red over celadon', hours: 14, temp: 1260, retakes: 4, note: 'Copper turns red only when the kiln is starved of air; one in four comes out pink.' },
  ammonite: { clay: 'Dorset iron stoneware', glaze: 'Oatmeal, shino, slate', hours: 16, temp: 1280, retakes: 3, note: 'The fossil is pressed in while the clay is leather-hard, then rubbed with iron oxide.' },
  oceanwave: { clay: 'Raw sand stoneware', glaze: 'Layered celadons, crawl white', hours: 13, temp: 1260, retakes: 5, note: 'The foam is a glaze that crawls on purpose. Too thick and it slides off the mug.' },
  sakura: { clay: 'Kaolin porcelain', glaze: 'Pearl lustre, pink flow', hours: 12, temp: 1240, retakes: 3, note: 'Blossoms are painted under the glaze, then fired a third time for the pearly sheen.' },
  lavender: { clay: 'White stoneware', glaze: 'Clear over underglaze', hours: 11, temp: 1240, retakes: 2, note: 'Each stem is a single brushstroke, so there is no going back.' },
  dusk: { clay: 'Speckled buff stoneware', glaze: 'Satin white, ochre bands', hours: 12, temp: 1240, retakes: 2, note: 'The stripe is masked with tape and painted in nine layers.' },
  rosedune: { clay: 'Speckled buff stoneware', glaze: 'Satin white, rose bands', hours: 12, temp: 1240, retakes: 2, note: 'Same landscape, a pink sky, painted the morning after.' },
  cottage: { clay: 'Smooth porcelain', glaze: 'Teal gloss, folk enamels', hours: 15, temp: 1250, retakes: 6, note: 'The lid has to shrink exactly as much as the mug. Most do not fit first time.' },
  turtle: { clay: 'Speckled sand clay', glaze: 'Oatmeal, ocean blue', hours: 12, temp: 1240, retakes: 3, note: 'The turtle is modelled separately and joined with slip, flipper by flipper.' },
  blossomtree: { clay: 'Textured stoneware', glaze: 'Satin cream, rose pink', hours: 13, temp: 1240, retakes: 4, note: 'Twenty-two blossoms, each pinched from a pea of clay.' },
  whale: { clay: 'Dark iron stoneware', glaze: 'Storm blue, honey', hours: 14, temp: 1270, retakes: 5, note: 'The tail sits over the rim, so it is the first thing to crack in the fire.' },
  holly: { clay: 'Bone white stoneware', glaze: 'Gloss white, red, 22k gold', hours: 18, temp: 1240, retakes: 3, note: 'Gold lustre needs its own third firing at a gentle 750°C.' },
  dino: { clay: 'Staffordshire earthenware', glaze: 'Mint and butter gloss', hours: 10, temp: 1120, retakes: 4, note: 'The neck is pulled like a handle, then given a head and a smile.' },
  bloom: { clay: 'Iron-speckled stoneware', glaze: 'Cobalt flowers, speckle white', hours: 14, temp: 1260, retakes: 7, note: 'The face is pushed out from inside. Seven tries for every one that keeps its nose.' },
  specs: { clay: 'White stoneware', glaze: 'Sunrise enamels, red lip', hours: 11, temp: 1230, retakes: 3, note: 'The glasses are rolled coils, levelled by eye.' },
};
