// G2 (curvature-continuous) corners, the way Figma's "corner smoothing" draws them.
// Browsers that support `corner-shape` get it from CSS; elsewhere (Safari) each card is
// clipped to a smoothed-corner path that is recomputed whenever the card changes size.
const SEL = ['.glass', '.kcard', '.mcard', '.step__card', '.checkout', '.cm__preview', '.pol__sec', '.gw__card', '.paid__sum', '.who button', '.method', '.wraps button', '.sr', '.search__start', '.giftbox', '.deposit', '.notes__head', '.line', '.cm__pay', '.search__make', '.tile__img', '.story', '.mini__img', '.note__img', '.sr__img', '.kf__text', '.thumb', '.gw__cardart', '.gw__ph', '.pdp__gone'].join(',');
const rad = (d) => (d * Math.PI) / 180;

function corner(R, s, budget) {
  let p = (1 + s) * R;
  const maxS = budget / R - 1;
  s = Math.max(0, Math.min(s, maxS)); p = Math.min(p, budget);
  const arc = 90 * (1 - s);
  const arcLen = Math.sin(rad(arc / 2)) * R * Math.SQRT2;
  const alpha = (90 - arc) / 2;
  const p34 = R * Math.tan(rad(alpha / 2));
  const beta = 45 * s;
  const c = p34 * Math.cos(rad(beta));
  const d = c * Math.tan(rad(beta));
  const b = (p - arcLen - c - d) / 3;
  return { a: 2 * b, b, c, d, p, arcLen, R };
}
export function squirclePath(w, h, R, s = 0.6) {
  const k = corner(R, s, Math.min(w, h) / 2);
  const { a, b, c, d, p, arcLen: L } = k;
  const f = (n) => +n.toFixed(2);
  return [
    `M ${f(w - p)} 0`,
    `c ${f(a)} 0 ${f(a + b)} 0 ${f(a + b + c)} ${f(d)}`, `a ${f(R)} ${f(R)} 0 0 1 ${f(L)} ${f(L)}`, `c ${f(d)} ${f(c)} ${f(d)} ${f(b + c)} ${f(d)} ${f(a + b + c)}`,
    `L ${f(w)} ${f(h - p)}`,
    `c 0 ${f(a)} 0 ${f(a + b)} ${f(-d)} ${f(a + b + c)}`, `a ${f(R)} ${f(R)} 0 0 1 ${f(-L)} ${f(L)}`, `c ${f(-c)} ${f(d)} ${f(-(b + c))} ${f(d)} ${f(-(a + b + c))} ${f(d)}`,
    `L ${f(p)} ${f(h)}`,
    `c ${f(-a)} 0 ${f(-(a + b))} 0 ${f(-(a + b + c))} ${f(-d)}`, `a ${f(R)} ${f(R)} 0 0 1 ${f(-L)} ${f(-L)}`, `c ${f(-d)} ${f(-c)} ${f(-d)} ${f(-(b + c))} ${f(-d)} ${f(-(a + b + c))}`,
    `L 0 ${f(p)}`,
    `c 0 ${f(-a)} 0 ${f(-(a + b))} ${f(d)} ${f(-(a + b + c))}`, `a ${f(R)} ${f(R)} 0 0 1 ${f(L)} ${f(-L)}`, `c ${f(c)} ${f(-d)} ${f(b + c)} ${f(-d)} ${f(a + b + c)} ${f(-d)}`,
    'Z',
  ].join(' ');
}

export function startSquircles() {
  if (typeof window === 'undefined' || (window.CSS && CSS.supports && CSS.supports('corner-shape', 'squircle'))) return;
  const seen = new WeakSet();
  const apply = (el) => {
    const w = el.offsetWidth, h = el.offsetHeight;
    if (!w || !h) return;
    const R = parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
    if (R < 4 || R >= Math.min(w, h) / 2 - 1) { el.style.clipPath = ''; return; } // pills and square things stay as they are
    el.style.clipPath = `path('${squirclePath(w, h, R * 1.08)}')`;
  };
  const ro = new ResizeObserver((entries) => entries.forEach((e) => apply(e.target)));
  const scan = () => document.querySelectorAll(SEL).forEach((el) => { if (!seen.has(el)) { seen.add(el); ro.observe(el); apply(el); } });
  let queued = false;
  new MutationObserver(() => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; scan(); }); } }).observe(document.body, { childList: true, subtree: true });
  scan();
}
