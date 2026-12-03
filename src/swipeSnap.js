// Phone only: one swipe moves exactly one step, with a soft eased glide, instead of free scrolling.
// getPoints() returns ascending scroll positions; active() says whether we are inside the snapped zone.
export const isPhone = () => window.matchMedia('(pointer: coarse)').matches && window.innerWidth < 900;

export function swipeSnap({ getPoints, active, onEnd, dur = 700 }) {
  if (!isPhone()) return () => {};
  let sx = 0, sy = 0, lock = null, raf = 0, target = -1, t0 = 0;
  const ease = (t) => 1 - Math.pow(1 - t, 4);
  const nearest = (pts, y) => pts.reduce((b, p, i) => (Math.abs(p - y) < Math.abs(pts[b] - y) ? i : b), 0);
  const glide = (to) => {
    cancelAnimationFrame(raf);
    const from = window.scrollY; t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, from + (to - from) * ease(t));
      if (t < 1) raf = requestAnimationFrame(step); else { target = -1; if (onEnd) onEnd(); }
    };
    raf = requestAnimationFrame(step);
  };
  const start = (e) => { const p = e.touches[0]; sx = p.clientX; sy = p.clientY; lock = null; };
  const move = (e) => {
    if (!active()) return;
    const p = e.touches[0], dx = p.clientX - sx, dy = p.clientY - sy;
    if (lock === null && Math.hypot(dx, dy) > 6) lock = Math.abs(dy) > Math.abs(dx) ? 'y' : 'x';
    if (lock === 'y' && e.cancelable) e.preventDefault();
  };
  const end = (e) => {
    if (lock !== 'y' || !active()) return;
    const dy = sy - e.changedTouches[0].clientY;
    if (Math.abs(dy) < 24) return;
    const pts = getPoints();
    const cur = target >= 0 ? target : nearest(pts, window.scrollY);
    const next = Math.max(0, Math.min(pts.length - 1, cur + (dy > 0 ? 1 : -1)));
    target = next;
    glide(pts[next]);
  };
  window.addEventListener('touchstart', start, { passive: true });
  window.addEventListener('touchmove', move, { passive: false });
  window.addEventListener('touchend', end, { passive: true });
  return () => { cancelAnimationFrame(raf); window.removeEventListener('touchstart', start); window.removeEventListener('touchmove', move); window.removeEventListener('touchend', end); };
}
