import React, { useState } from 'react';
import { toggleSaved, useStore } from './store.js';
import { T } from './i18n.js';

// Save-for-later, drawn as a little creature in outline. Saving a piece brings it to life:
// it fills with colour, hops, blinks and wiggles its ears or tail.
const C = {
  cat: { col: '#F3B79E', body: 'M5 11 L5.6 4.2 L9.3 7.4 Q12 6.6 14.7 7.4 L18.4 4.2 L19 11 C19 16 16 19.5 12 19.5 C8 19.5 5 16 5 11Z', wig: 'M18.6 15.5 q 3 -1 3.6 -4.5', eyes: [[9.3, 12], [14.7, 12]], extra: 'M11.2 14.6 h1.6 l-.8 .9z M12 15.5 v.8 M7 14.2 l-2.6 -.5 M17 14.2 l2.6 -.5' },
  panda: { col: '#FFFFFF', body: 'M12 6.5 C16.4 6.5 19.5 9.6 19.5 13.3 C19.5 17 16.3 19.6 12 19.6 C7.7 19.6 4.5 17 4.5 13.3 C4.5 9.6 7.6 6.5 12 6.5Z', ears: 'M7 8.3 a2.4 2.4 0 1 1 -1.9 -3.3 M17 8.3 a2.4 2.4 0 1 0 1.9 -3.3', patches: 'M8.2 10.6 c1.8 -.4 2.6 1.4 2 2.8 c-.6 1.3 -2.8 1.2 -3.2 -.2 c-.3 -1 .2 -2.3 1.2 -2.6Z M15.8 10.6 c-1.8 -.4 -2.6 1.4 -2 2.8 c.6 1.3 2.8 1.2 3.2 -.2 c.3 -1 -.2 -2.3 -1.2 -2.6Z', eyes: [[9.2, 12.3], [14.8, 12.3]], extra: 'M11.1 15.6 h1.8 l-.9 .9z' },
  owl: { col: '#DDB07A', body: 'M6 6 L8.5 8 Q12 6.8 15.5 8 L18 6 L18.6 13 C18.6 17.4 15.6 20 12 20 C8.4 20 5.4 17.4 5.4 13Z', eyes: [[9.3, 11.5], [14.7, 11.5]], rings: true, extra: 'M11.2 13.4 l.8 1.4 l.8 -1.4z M9 17 q3 1.6 6 0' },
  fish: { col: '#8ECFE0', body: 'M3.5 12 C6 7.5 12 6.2 16 9.2 L20.5 6.3 L19.4 12 L20.5 17.7 L16 14.8 C12 17.8 6 16.5 3.5 12Z', wig: 'M20.5 6.3 L19.4 12 L20.5 17.7', eyes: [[7.6, 11.3]], extra: 'M11 9.5 q1.4 2.5 0 5' },
  whale: { col: '#86B3E0', body: 'M3.5 13 C3.5 9 7.5 7.5 11 7.8 C15.5 8.2 17.5 11 18 13.4 L21 10.2 L20.6 14 L22 16.4 L18.2 15.6 C17 18.4 13.5 19.4 10 19.2 C6 19 3.5 16.6 3.5 13Z', spout: 'M9 6.2 q-1 -2 0 -3.4 M9 6.2 q1 -2 2.4 -2.6', eyes: [[7.4, 12.5]], extra: 'M5 15.4 q3 1.6 7 .4' },
  turtle: { col: '#94C78F', body: 'M5 15 C5 10.4 8 7.6 12 7.6 C16 7.6 19 10.4 19 15 Z', head: 'M19 13.2 c1.5 -.8 3 -.2 3 1.2 c0 1.2 -1.6 1.6 -3 1.1', eyes: [[20.8, 13.9]], extra: 'M8.6 15 l1.2 -4 h4.4 l1.2 4 M7 15 l-.8 2.6 M17 15 l.8 2.6 M10 15 v2 M14 15 v2' },
  bunny: { col: '#F6CBD8', body: 'M12 9 C16 9 18.6 11.6 18.6 14.8 C18.6 18 15.8 20 12 20 C8.2 20 5.4 18 5.4 14.8 C5.4 11.6 8 9 12 9Z', ears: 'M9.3 9.4 C8 6 8.2 2.6 9.6 2.6 C11 2.6 11.2 6 10.8 9.1 M14.7 9.4 C16 6 15.8 2.6 14.4 2.6 C13 2.6 12.8 6 13.2 9.1', eyes: [[9.6, 14], [14.4, 14]], extra: 'M11.2 16 h1.6 l-.8 .8z' },
  bird: { col: '#F5CC63', body: 'M5 13.5 C5 9.6 8 7 11.6 7 C15.4 7 17.8 9.8 17.8 13 C17.8 17 14.8 19.6 11 19.6 C7.6 19.6 5 17 5 13.5Z', beak: 'M17.6 11 L21 12 L17.6 13.2', wig: 'M8 13.5 q2.5 3.2 6 1', eyes: [[14.4, 10.8]], extra: 'M9 19.4 l-1 2 M12.4 19.6 l.2 2' },
  snail: { col: '#E9B98F', body: 'M13.5 17.5 A5.6 5.6 0 1 1 13.5 6.3 A5.6 5.6 0 0 1 13.5 17.5Z', foot: 'M2.5 18.5 H19 C20.6 18.5 21.5 17.3 21 16 M5 18.5 C4 16 4.8 13.2 6.6 12.6', wig: 'M5.6 12.4 L4.2 9 M6.8 12.2 L7.4 8.6', eyes: [], extra: 'M13.5 9.2 a2.8 2.8 0 1 1 -2.8 2.8 a1.4 1.4 0 0 1 1.4 -1.4' },
  fox: { col: '#F2935A', body: 'M4.5 5 L9.4 8.4 Q12 7.8 14.6 8.4 L19.5 5 L18.8 11.6 C18.4 15.6 15.4 19.6 12 19.6 C8.6 19.6 5.6 15.6 5.2 11.6Z', mask: 'M7 13 C9 13.6 10.6 15 12 17.2 C13.4 15 15 13.6 17 13 C16.4 16.6 14.4 19.6 12 19.6 C9.6 19.6 7.6 16.6 7 13Z', eyes: [[9.3, 11.8], [14.7, 11.8]], extra: 'M11.2 17 h1.6 l-.8 .8z' },
  dog: { col: '#D9AE7E', body: 'M12 6.4 C16 6.4 18 9 18 12.6 C18 16.8 15.4 19.6 12 19.6 C8.6 19.6 6 16.8 6 12.6 C6 9 8 6.4 12 6.4Z', ears: 'M7.2 8 C4.6 7.4 3.2 10 3.8 13.6 C4.4 14.6 5.6 14.2 6.2 12.6 M16.8 8 C19.4 7.4 20.8 10 20.2 13.6 C19.6 14.6 18.4 14.2 17.8 12.6', eyes: [[9.6, 11.8], [14.4, 11.8]], extra: 'M10.8 14.6 h2.4 l-1.2 1.2z M12 15.8 v1 M10.6 17.2 q1.4 1 2.8 0' },
  frog: { col: '#93C984', body: 'M4 14 C4 10.6 6.4 9.4 7 9.2 A2.7 2.7 0 0 1 12 8.6 A2.7 2.7 0 0 1 17 9.2 C17.6 9.4 20 10.6 20 14 C20 17.6 16.4 19.6 12 19.6 C7.6 19.6 4 17.6 4 14Z', eyes: [[9.2, 9.4], [14.8, 9.4]], extra: 'M8 15 q4 2.6 8 0 M6.2 13.6 h.01 M17.8 13.6 h.01' },
};

export default function Creature({ id, kind = 'cat', label = 'Save', className = '' }) {
  const saved = useStore((s) => s.saved.includes(id));
  const [burst, setBurst] = useState(0);
  const c = C[kind] || C.cat;
  const fill = saved ? c.col : 'transparent';
  return (
    <button type="button" className={'crt' + (saved ? ' on' : '') + ' ' + className} key={burst}
      aria-pressed={saved} aria-label={saved ? T(`Saved. Remove ${label} from your saved pieces`, `محفوظ. أزل ${label} من المحفوظات`) : T(`Save ${label} for later`, `احفظ ${label} لوقت لاحق`)}
      onClick={(e) => { e.stopPropagation(); if (toggleSaved(id)) setBurst((n) => n + 1); }}>
      <svg viewBox="0 0 24 24" aria-hidden>
        <g className="crt__all">
          {c.ears && <path className="crt__wig crt__fill" d={c.ears} style={{ fill }} />}
          {c.spout && <path className="crt__spout" d={c.spout} />}
          {c.foot && <path className="crt__fill" d={c.foot} style={{ fill }} />}
          <path className="crt__fill" d={c.body} style={{ fill }} />
          {c.head && <path className="crt__wig crt__fill" d={c.head} style={{ fill }} />}
          {c.beak && <path d={c.beak} style={{ fill: saved ? '#F08A3C' : 'transparent' }} />}
          {c.mask && <path d={c.mask} style={{ fill: saved ? '#FFF7EE' : 'transparent' }} />}
          {c.patches && <path className="crt__patch" d={c.patches} style={{ fill: saved ? '#2B201A' : 'transparent' }} />}
          {c.wig && <path className="crt__wig" d={c.wig} />}
          {c.extra && <path d={c.extra} />}
          {c.eyes.map(([x, y], i) => c.rings ? <g key={i}><circle cx={x} cy={y} r="2.2" style={{ fill: saved ? '#FFF7E8' : 'transparent' }} /><circle className="crt__eye" cx={x} cy={y} r=".9" /></g> : <circle key={i} className="crt__eye" cx={x} cy={y} r=".95" />)}
        </g>
      </svg>
      {saved && <i className="crt__pop" aria-hidden>{Array.from({ length: 6 }, (_, k) => <b key={k} style={{ '--a': k * 60 + 'deg', background: c.col }} />)}</i>}
    </button>
  );
}
