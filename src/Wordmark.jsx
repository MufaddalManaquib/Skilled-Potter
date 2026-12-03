import React, { useEffect, useRef } from 'react';

// Skilled Potter: as you scroll, each letter turns over into a small mug drawn in a single clay-brown line.
// Each cell widens to fit its mug, so the mugs keep clear gaps between them instead of touching.
const H = (d) => <path d={d} />;
const MUGS = [
  // straight cylinder, rim line
  <>{H('M5 6.5h10v10.5a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M5 9h10')}{H('M15 9.5h1.6a2.6 2.6 0 0 1 0 5.2H15')}</>,
  // round belly
  <>{H('M4.6 7h11c0 7.5-1.4 13-5.5 13S4.6 14.5 4.6 7z')}{H('M15.3 9.4h1.4a2.5 2.5 0 0 1 0 5h-2.2')}</>,
  // tall tapered
  <>{H('M6.5 3.5h8l-1.1 16.5H7.6z')}{H('M14.2 7h1.8a2.1 2.1 0 0 1 0 4.2h-2.1')}{H('M7 17h6.8')}</>,
  // teacup on a saucer
  <>{H('M5 9h11c0 4.8-2.2 7.6-5.5 7.6S5 13.8 5 9z')}{H('M15.6 10.3h1.3a2 2 0 0 1 0 4h-2.4')}{H('M2.6 18.8c2.4 1.3 13.4 1.3 15.8 0')}</>,
  // lidded with knob
  <>{H('M5 10h11v7a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M4.3 10c.4-3 3-4.6 6.2-4.6s5.8 1.6 6.2 4.6z')}{H('M10.5 5.4V3.6')}{H('M16 12h1.5a2.3 2.3 0 0 1 0 4.6H16')}</>,
  // two glaze bands
  <>{H('M5 6h11v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M5 10.5h11M5 13.5h11')}{H('M16 9h1.5a2.5 2.5 0 0 1 0 5H16')}</>,
  // dotted
  <>{H('M5 6h11v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M8 10h.01M12.5 11.5h.01M9.5 15h.01M13 16.5h.01')}{H('M16 9h1.5a2.5 2.5 0 0 1 0 5H16')}</>,
  // flared
  <>{H('M4 5h13l-2.4 15H6.4z')}{H('M15.9 8h1.2a2.4 2.4 0 0 1 0 4.8h-2')}</>,
  // dripping glaze
  <>{H('M5 6h11v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M5 9.5c1.6 0 1.4 2.6 2.6 2.6s1-1.8 2.3-1.8 1 3 2.4 3 1-2.2 3.7-2.2')}{H('M16 9h1.5a2.5 2.5 0 0 1 0 5H16')}</>,
  // steaming
  <>{H('M5 9h11v8a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M8.4 6.6c0-1.4 1.4-1.4 1.4-2.9M12 6.6c0-1.4 1.4-1.4 1.4-2.9')}{H('M16 11h1.5a2.4 2.4 0 0 1 0 4.8H16')}</>,
  // globe
  <>{H('M10.5 6.2a6.6 7 0 1 1-.01 0z')}{H('M4.5 6.2h12')}{H('M16.6 10.4h1a2.4 2.4 0 0 1 0 4.8h-1.5')}</>,
  // dipped foot
  <>{H('M5 6h11v11a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3z')}{H('M5 15.2c3 .8 8 .8 11 0')}{H('M16 9h1.5a2.5 2.5 0 0 1 0 5H16')}</>,
];
const WORD = 'Skilled Potter';
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export default function Wordmark({ still }) {
  const cells = useRef([]), flips = useRef([]);
  useEffect(() => {
    if (still) return;
    let raf, last = -1, widths = null;
    const measure = () => { widths = cells.current.map((el) => (el ? el.querySelector('.wm__l').offsetWidth : 0)); };
    const loop = () => {
      if (!widths || !widths[0]) measure();
      const p = window.location.hash === '' || window.location.hash === '#home' ? window.scrollY / Math.max(1, window.innerHeight) : 0;
      if (Math.abs(p - last) > 0.001) {
        last = p;
        const em = parseFloat(getComputedStyle(cells.current[0]).fontSize) || 20;
        cells.current.forEach((el, k) => {
          if (!el) return;
          const f = ss(0.6 + k * 0.32, 1.0 + k * 0.32, p);
          flips.current[k].style.transform = `rotateY(${(f * 180).toFixed(1)}deg)`;
          // grow each cell to the mug's width plus a little air, so neighbours never touch
          const w = widths[k] + (em * (window.innerWidth < 421 ? 0.88 : 1.02) - widths[k]) * f;
          el.style.width = w.toFixed(2) + 'px';
        });
      }
      raf = requestAnimationFrame(loop);
    };
    if (document.fonts) document.fonts.ready.then(() => { widths = null; last = -1; });
    loop();
    return () => cancelAnimationFrame(raf);
  }, [still]);
  let n = 0;
  return (
    <span className="wm" aria-label="Skilled Potter">
      {WORD.split('').map((ch, i) => {
        if (ch === ' ') return <span key={i} className="wm__sp" />;
        const j = n++;
        return (
          <span key={i} className="wm__cell" aria-hidden ref={(el) => (cells.current[j] = el)}>
            <span className="wm__flip" ref={(el) => (flips.current[j] = el)}>
              <span className="wm__l">{ch}</span>
              <span className="wm__m"><svg viewBox="0 0 22 22">{MUGS[j % MUGS.length]}</svg></span>
            </span>
          </span>
        );
      })}
    </span>
  );
}
