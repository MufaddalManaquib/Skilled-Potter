import React, { useMemo } from 'react';
import { T } from './i18n.js';

// The order being packed, one step for each detail the customer fills in:
// 0 the mugs on the table · 1 gift boxes rise round them, tissue tucked in · 2 lids on, ribbon and wax seal
// 3 into a padded mailer with paper strips · 4 folded and taped · 5 address label on, ready to go.
// Two mugs share a large box; an odd one gets its own small box.
const rnd = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
const TABLE = 372;

function Shred({ n, y0, y1, x0, x1, seed, colors }) {
  const R = rnd(seed);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), w = 16 + R() * 24, a = (R() - 0.5) * 160;
        return <path key={i} d={`M${-w / 2} 0 q ${w / 4} ${-7 - R() * 7} ${w / 2} 0 t ${w / 2} 0`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(0)})`} fill="none" stroke={colors[i % colors.length]} strokeWidth={2.4 + R() * 1.4} strokeLinecap="round" />;
      })}
    </g>
  );
}

// a soft fan of tissue paper rising out of an open box
function Tissue({ x, w, top, color, seed }) {
  const R = rnd(seed);
  const n = Math.round(w / 34);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const cx = x + 6 + ((i + 0.5) / n) * (w - 12), h = 16 + R() * 14, sw = 30 + R() * 16, lean = (R() - 0.5) * 14;
        return <path key={i} d={`M${cx - sw / 2} ${top + 6} Q ${cx - sw / 4 + lean} ${top - h * 0.6} ${cx + lean} ${top - h} Q ${cx + sw / 4 + lean} ${top - h * 0.5} ${cx + sw / 2} ${top + 6} Z`} fill={color} opacity={0.78 + R() * 0.2} stroke="#fff" strokeOpacity=".6" strokeWidth=".8" />;
      })}
    </g>
  );
}

const WRAP = {
  blush: { ribbon: '#C46F7C', ink: '#7E3346' },
  sage: { ribbon: '#F4EEDF', ink: '#3E6B52' },
  night: { ribbon: '#E9C46A', ink: '#2C3558' },
};
// wrapped in patterned paper, satin ribbon both ways, a big bow and (on the first box) the gift card
function GiftWrap({ x, w, top, gift, on, card }) {
  const W2 = WRAP[gift.wrap] || WRAP.blush;
  const y0 = top - 16, H = TABLE - y0;
  const words = (gift.msg || 'With love').trim();
  const l1 = words.slice(0, 26), l2 = words.length > 26 ? words.slice(26, 50).trim() + (words.length > 50 ? '…' : '') : '';
  return (
    <g className={'pk-wrap' + (on ? ' on' : '')}>
      <path d={`M${x + w + 6} ${y0} L${x + w + 18} ${y0 - 9} L${x + w + 18} ${TABLE - 9} L${x + w + 6} ${TABLE}Z`} fill={`url(#wrap-${gift.wrap})`} />
      <path d={`M${x + w + 6} ${y0} L${x + w + 18} ${y0 - 9} L${x + w + 18} ${TABLE - 9} L${x + w + 6} ${TABLE}Z`} fill="#000" opacity=".16" />
      <path d={`M${x - 6} ${y0} L${x + 6} ${y0 - 9} L${x + w + 18} ${y0 - 9} L${x + w + 6} ${y0}Z`} fill={`url(#wrap-${gift.wrap})`} />
      <path d={`M${x - 6} ${y0} L${x + 6} ${y0 - 9} L${x + w + 18} ${y0 - 9} L${x + w + 6} ${y0}Z`} fill="#fff" opacity=".22" />
      <rect x={x - 6} y={y0} width={w + 12} height={H} rx="2" fill={`url(#wrap-${gift.wrap})`} />
      <rect x={x - 6} y={y0} width={w + 12} height={H} rx="2" fill="url(#pk-sheen)" />
      <path d={`M${x - 6} ${y0 + 1}h${w + 12}`} stroke="#fff" strokeOpacity=".5" strokeWidth="2" />
      <rect x={x + w / 2 - 8} y={y0 - 9} width="16" height={H + 9} fill={W2.ribbon} />
      <rect x={x - 6} y={y0 + H * 0.5 - 7} width={w + 24} height="14" fill={W2.ribbon} />
      <rect x={x + w / 2 - 8} y={y0 - 9} width="4" height={H + 9} fill="#fff" opacity=".28" />
      <g className="pk-bow" transform={`translate(${x + w / 2 + 4} ${y0 - 10})`}>
        <path d="M0 0 C -34 -32, -58 -6, -42 8 C -30 18, -10 8, 0 0Z" fill={W2.ribbon} />
        <path d="M0 0 C 34 -32, 58 -6, 42 8 C 30 18, 10 8, 0 0Z" fill={W2.ribbon} />
        <path d="M-8 -6 C -24 -18, -36 -8, -30 0 M8 -6 C 24 -18, 36 -8, 30 0" fill="none" stroke="#000" strokeOpacity=".12" strokeWidth="2" />
        <path d="M-2 3 L -18 36 L -10 33 L -5 42 Z M2 3 L 18 36 L 10 33 L 5 42 Z" fill={W2.ribbon} />
        <circle r="8" fill={W2.ribbon} /><circle r="8" fill="#fff" opacity=".2" />
      </g>
      {card && (
        <g className="pk-card" transform={`translate(${x + w * 0.62} ${y0 + H * 0.5 + 10}) rotate(-7)`}>
          <rect x="0" y="0" width="92" height="56" rx="3" fill="#FFFDF8" stroke="#E8DCCB" />
          <path d="M0 0 L46 22 L92 0" fill="none" stroke="#E8DCCB" />
          <text x="8" y="31" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="7.6" fill={W2.ink}>{l1}</text>
          {l2 && <text x="8" y="41" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="7.6" fill={W2.ink}>{l2}</text>}
          <text x="84" y="51" textAnchor="end" fontFamily="Fraunces, Georgia, serif" fontStyle="italic" fontSize="6.6" fill={W2.ink} opacity=".75">— {(gift.from || 'with love').slice(0, 18)}</text>
        </g>
      )}
    </g>
  );
}

const STYLES = [
  { band: '#EFC6CC', band2: '#E3AEB7', ribbon: '#C46F7C', ink: '#8E3F4E', tissue: '#F8DCE1' },
  { band: '#CFE2D4', band2: '#B7D3BF', ribbon: '#6F9C82', ink: '#3E6B52', tissue: '#E3F0E6' },
  { band: '#D9D2EE', band2: '#C5BBE5', ribbon: '#7E6BB4', ink: '#4F3F82', tissue: '#ECE7F8' },
];

function Box({ b, step, mugs, gift, card }) {
  const { x, w, h, st } = b;
  const top = TABLE - h;
  const on = (k) => (step >= k ? ' on' : '');
  const lidH = 30;
  return (
    <g>
      {/* inside back wall of the open box */}
      <g className={'pk-box' + on(1)}>
        <path d={`M${x + w} ${top} L${x + w + 12} ${top - 9} L${x + w + 12} ${TABLE - 9} L${x + w} ${TABLE}Z`} fill="#D8C8B4" />
        <path d={`M${x + 4} ${top} L${x + 14} ${top - 22} L${x + w - 14} ${top - 22} L${x + w - 4} ${top}Z`} fill="#D9C7B0" />
        <path d={`M${x + 14} ${top - 22} L${x + w - 14} ${top - 22}`} stroke="#EFE4D6" strokeWidth="2" />
      </g>
      {/* tissue fanned up behind them */}
      <g className={'pk-tissue' + on(1) + (step >= 2 ? ' gone' : '')}><Tissue x={x} w={w} top={top} color={st.tissue} seed={x + 7} /></g>
      {/* the mugs */}
      <g className={'pk-mug' + on(1) + (step >= 2 ? ' gone' : '')}>
        {mugs.map((m, i) => {
          const mw = Math.min(126, (w - 10) / mugs.length + 8);
          const cx = x + (w * (i + 0.5)) / mugs.length;
          return <image key={i} href={m.src} x={cx - mw / 2} y={TABLE - 4 - mw} width={mw} height={mw} preserveAspectRatio="xMidYMax meet" />;
        })}
      </g>
      {/* box front: ivory card, coloured belly band with a gold edge, wordmark */}
      <g className={'pk-box' + on(1)}>
        <rect x={x} y={top} width={w} height={h} rx="3" fill="url(#pk-ivory)" filter="url(#pk-paper)" />
        <rect x={x} y={top} width={w} height="5" fill="#fff" opacity=".55" />
        <rect x={x} y={top + h * 0.34} width={w} height={h * 0.38} fill={st.band} />
        <rect x={x} y={top + h * 0.34} width={w} height={h * 0.38} fill="url(#pk-sheen)" />
        <path d={`M${x} ${top + h * 0.34 + 2}h${w}M${x} ${top + h * 0.72 - 2}h${w}`} stroke="#C9A66B" strokeWidth="1.2" />
        <text x={x + w * (w > 200 ? 0.4 : 0.38)} y={top + h * 0.53 + 2} textAnchor="middle" fontFamily="Young Serif, Georgia, serif" fontSize={w > 200 ? 21 : 13.5} fill={st.ink}>Skilled Potter</text>
        <text x={x + w * (w > 200 ? 0.4 : 0.38)} y={top + h * 0.53 + 16} textAnchor="middle" fontFamily="Instrument Sans, sans-serif" fontSize="6.5" letterSpacing="2.2" fill={st.ink} opacity=".75">HAND-THROWN · DUBAI</text>
        <rect x={x} y={TABLE - 3} width={w} height="3" fill="#000" opacity=".06" />
      </g>
      {/* lid with ribbon, bow and wax seal */}
      <g className={'pk-lid' + on(2)}>
        <path d={`M${x + w + 5} ${top - 6} L${x + w + 17} ${top - 15} L${x + w + 17} ${top + lidH - 15} L${x + w + 5} ${top + lidH - 6}Z`} fill="#DCCBB6" />
        <path d={`M${x - 5} ${top - 6} L${x + 7} ${top - 15} L${x + w + 17} ${top - 15} L${x + w + 5} ${top - 6}Z`} fill="#FFFBF5" />
        <rect x={x - 5} y={top - 6} width={w + 10} height={lidH} rx="2" fill="url(#pk-ivory)" filter="url(#pk-paper)" />
        <rect x={x - 5} y={top - 6} width={w + 10} height="4" fill="#fff" opacity=".7" />
        <rect x={x - 5} y={top + lidH - 9} width={w + 10} height="3" fill="#000" opacity=".07" />
        <rect x={x + w * 0.82 - 7} y={top - 6} width="14" height={h + 6} fill={st.ribbon} opacity=".95" />
        <rect x={x + w * 0.82 - 7} y={top - 6} width="4" height={h + 6} fill="#fff" opacity=".22" />
        <g transform={`translate(${x + w * 0.82 + 4} ${top - 12})`}>
          <path d="M0 0 C -24 -22, -40 -4, -30 6 C -22 14, -8 6, 0 0Z" fill={st.ribbon} />
          <path d="M0 0 C 24 -22, 40 -4, 30 6 C 22 14, 8 6, 0 0Z" fill={st.ribbon} />
          <path d="M-2 2 L -14 26 L -8 24 L -4 30 Z M2 2 L 14 26 L 8 24 L 4 30 Z" fill={st.ribbon} opacity=".9" />
          <circle r="6" fill={st.ribbon} /><circle r="6" fill="#fff" opacity=".18" />
        </g>
        <g transform={`translate(${x + w * 0.82} ${top + h * 0.53})`}><g className="pk-wax">
          <circle r="15" fill="#B4552E" /><circle r="11.5" fill="none" stroke="#8E3A1C" strokeWidth="1" />
          <text y="4.5" textAnchor="middle" fontFamily="Young Serif, Georgia, serif" fontSize="12" fill="#F6E3D3">SP</text>
        </g></g>
      </g>
      {gift && <GiftWrap x={x} w={w} top={top} gift={gift} on={step >= 3} card={card} />}
    </g>
  );
}

export default function Packing({ mugs, mug, step, name, address, emirate, phone, bare, gift }) {
  const list = useMemo(() => (mugs && mugs.length ? mugs : mug ? [mug] : []).slice(0, 6), [mugs, mug]);
  const lines = useMemo(() => {
    const a = (address || '').trim();
    const parts = []; let cur = '';
    a.split(/\s+/).forEach((w) => { if ((cur + ' ' + w).trim().length > 24) { parts.push(cur.trim()); cur = w; } else cur += ' ' + w; });
    if (cur.trim()) parts.push(cur.trim());
    return parts.slice(0, 2);
  }, [address]);

  // two mugs to a large box, an odd one out in a small box
  const groups = [];
  for (let i = 0; i < list.length; i += 2) groups.push(list.slice(i, i + 2));
  const gap = 22;
  const sizes = groups.map((g) => (g.length === 2 ? { w: 250, h: 88 } : { w: 150, h: 84 }));
  const total = sizes.reduce((n, s) => n + s.w, 0) + gap * (groups.length - 1);
  const W = Math.max(520, total + 200);
  let cx = (W - total) / 2;
  const boxes = groups.map((g, i) => { const b = { ...sizes[i], x: cx, st: STYLES[g.length === 2 ? i % 2 === 0 ? 0 : 2 : 1] }; cx += sizes[i].w + gap; return b; });
  const mx0 = (W - total) / 2 - 40, mx1 = (W + total) / 2 + 40; // the mailer
  const lab = { x: mx1 - 172, y: 262, w: 150, h: 104 };
  const s = (k) => (step >= k ? ' on' : '');
  const M = gift ? 4 : 3; // gifts are wrapped at step 3, so the mailer comes a step later
  const VB = bare ? [mx0 - 30, 120, mx1 - mx0 + 60, 300] : [0, 96, W, 344];
  const vb = VB.join(' ');

  return (
    <div className={'pack step' + step + (bare ? ' pack--bare' : '')}>
      <svg viewBox={vb} className="pack__svg" role="img" aria-label={bare ? T('Your parcel, packed and labelled', 'طردك، مغلّف وعليه الملصق') : T('Your order being packed', 'طلبك قيد التغليف')} data-vb={VB.join(',')} data-label={`${lab.x},${lab.y},${lab.w},${lab.h}`}>
        <defs>
          <linearGradient id="pk-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F8F1EA" /><stop offset="1" stopColor="#EEE2D6" /></linearGradient>
          <linearGradient id="pk-table" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DCC0A2" /><stop offset="1" stopColor="#C9A584" /></linearGradient>
          <linearGradient id="pk-ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBF6EE" /><stop offset="1" stopColor="#ECE0D0" /></linearGradient>
          <linearGradient id="pk-sheen" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".45" stopColor="#fff" stopOpacity=".28" /><stop offset=".6" stopColor="#fff" stopOpacity="0" /></linearGradient>
          <linearGradient id="pk-bag" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F7DDE2" /><stop offset="1" stopColor="#EDC6CF" /></linearGradient>
          <linearGradient id="pk-bag2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#EDCBD3" /><stop offset="1" stopColor="#E3B7C2" /></linearGradient>
          <radialGradient id="pk-shadow" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#4a3020" stopOpacity=".32" /><stop offset="1" stopColor="#4a3020" stopOpacity="0" /></radialGradient>
          <radialGradient id="pk-light" cx=".5" cy=".15" r=".75"><stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <pattern id="wrap-blush" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#F3CBD3" /><path d="M4 5l4-1 1 4-4 1z" fill="#E39AAB" /><path d="M17 3l3 2-2 3-3-2z" fill="#fff" /><path d="M12 15l5 1-2 4-4-1z" fill="#D98C9E" /><circle cx="23" cy="20" r="1.6" fill="#fff" /><path d="M3 21l3 1-1 3-3-1z" fill="#C97B8E" /><circle cx="9" cy="12" r="1" fill="#B8697D" /></pattern>
          <pattern id="wrap-sage" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#CFE2D2" /><path d="M6 22 C 6 14, 12 10, 16 9 C 15 15, 11 20, 6 22Z" fill="#8DB399" /><path d="M6 22 L 14 12" stroke="#6E9A7E" strokeWidth=".8" /><path d="M20 26 C 21 21, 25 19, 28 19 C 27 23, 24 26, 20 26Z" fill="#A7C7AF" /><circle cx="24" cy="6" r="1.4" fill="#F4EEDF" /></pattern>
          <pattern id="wrap-night" width="30" height="30" patternUnits="userSpaceOnUse"><rect width="30" height="30" fill="#2C3558" /><path d="M8 6 l1 3 3 1 -3 1 -1 3 -1 -3 -3 -1 3 -1z" fill="#E9C46A" /><circle cx="22" cy="18" r="1.2" fill="#E9C46A" /><circle cx="15" cy="25" r=".8" fill="#F4EEDF" /><circle cx="25" cy="5" r=".7" fill="#F4EEDF" /><path d="M20 24 l.6 1.8 1.8.6 -1.8.6 -.6 1.8 -.6 -1.8 -1.8 -.6 1.8 -.6z" fill="#F4EEDF" /></pattern>
          <filter id="pk-paper"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" result="n" /><feColorMatrix in="n" type="saturate" values="0" /><feComponentTransfer><feFuncA type="table" tableValues="0 .07" /></feComponentTransfer><feComposite in2="SourceGraphic" operator="in" /><feBlend in="SourceGraphic" mode="multiply" /></filter>
        </defs>
        {!bare && <>
          <rect width={W} height="500" fill="url(#pk-wall)" />
          <rect width={W} height="500" fill="url(#pk-light)" />
          <path d={`M0 ${TABLE} L${W} ${TABLE} L${W} 500 L0 500Z`} fill="url(#pk-table)" />
          {[396, 426, 460, 492].map((y, i) => <path key={i} d={`M0 ${y} C ${W * 0.25} ${y - 4}, ${W * 0.7} ${y + 5}, ${W} ${y - 2}`} stroke="#B98F6C" strokeWidth="1.3" fill="none" opacity=".45" />)}
          <rect y={TABLE - 4} width={W} height="6" fill="#EAD3BA" />
        </>}
        <ellipse className={'pk-shadow' + (bare ? ' pk-floatshadow' : '')} cx={W / 2} cy={bare ? 404 : 388} rx={(total + 80) / 2} ry="15" fill="url(#pk-shadow)" />

        <g className={bare ? 'pk-float' : undefined}>
          {/* mailer back and paper strips at its mouth */}
          <g className={'pk-bagback' + s(M)}><path d={`M${mx0 + 10} 156 L${mx1 - 10} 156 L${mx1} 380 L${mx0} 380Z`} fill="url(#pk-bag2)" filter="url(#pk-paper)" /></g>
          <g className={'pk-shred2' + s(M)}><Shred n={Math.round((mx1 - mx0) / 8)} y0={148} y1={186} x0={mx0 + 16} x1={mx1 - 16} seed={11} colors={['#FBEFF2', '#F3D4DC', '#FFFFFF', '#EBC7D1', '#F4E6D3']} /></g>

          {boxes.map((b, i) => <Box key={i} b={b} step={step} mugs={groups[i]} gift={gift} card={i === boxes.length - 1} />)}

          {/* mailer front, fold, tape */}
          <g className={'pk-bagfront' + s(M)}>
            <path d={`M${mx0} 228 L${mx1} 228 L${mx1} 372 Q ${mx1} 384 ${mx1 - 12} 384 L${mx0 + 12} 384 Q ${mx0} 384 ${mx0} 372Z`} fill="url(#pk-bag)" filter="url(#pk-paper)" />
            <path d={`M${mx0} 228 L${mx1} 228`} stroke="#fff" strokeWidth="3" opacity=".6" />
            <text x={mx0 + 34} y="300" fontFamily="Young Serif, Georgia, serif" fontSize="30" fill="#A5566A" opacity=".85">Skilled Potter</text>
            <text x={mx0 + 35} y="320" fontFamily="Instrument Sans, sans-serif" fontSize="8.5" letterSpacing="3" fill="#A5566A" opacity=".7">HAND-THROWN · HAND-PACKED</text>
            <path d={`M${mx0 + 34} 340 h120`} stroke="#A5566A" strokeOpacity=".35" />
          </g>
          <g className={'pk-fold' + s(4) + (gift ? ' late' : '')}><path d={`M${mx0 + 8} 158 L${mx1 - 8} 158 L${mx1} 234 L${mx0} 234Z`} fill="#E9BCC7" /><path d={`M${mx0} 234 L${mx1} 234`} stroke="#d79fae" strokeWidth="2" /></g>
          <g className={'pk-tape' + s(4) + (gift ? ' late' : '')}>
            <rect x={mx0 - 10} y="220" width={mx1 - mx0 + 20} height="26" fill="#F5E9D4" opacity=".94" />
            {Array.from({ length: Math.floor((mx1 - mx0) / 40) }, (_, i) => <text key={i} x={mx0 + 2 + i * 40} y="237" fontFamily="Instrument Sans, sans-serif" fontSize="7" fontWeight="700" letterSpacing="1" fill="#B87A52">FRAGILE</text>)}
          </g>

          {/* address label */}
          <g className={'pk-label' + s(5)}>
            <rect x={lab.x} y={lab.y} width={lab.w} height={lab.h} rx="6" fill="#FFFDF9" stroke="#e8dfd6" />
            <text x={lab.x + 12} y={lab.y + 18} fontFamily="Instrument Sans, sans-serif" fontSize="7" letterSpacing="1.5" fill="#8a7d70">{T('DELIVER TO', 'التسليم إلى')}</text>
            <text x={lab.x + 12} y={lab.y + 36} fontFamily="Young Serif, Georgia, serif" fontSize="14" fill="#2B201A">{(name || T('Your name', 'اسمك')).slice(0, 18)}</text>
            {(lines.length ? lines : [T('Your address', 'عنوانك')]).map((l, i) => <text key={i} x={lab.x + 12} y={lab.y + 52 + i * 12} fontFamily="Instrument Sans, sans-serif" fontSize="9" fill="#3a2f2a">{l}</text>)}
            <text x={lab.x + 12} y={lab.y + 54 + Math.max(1, lines.length) * 12} fontFamily="Instrument Sans, sans-serif" fontSize="9" fontWeight="700" fill="#3a2f2a">{T(`${emirate}, UAE`, `${({ 'Abu Dhabi': 'أبوظبي', Dubai: 'دبي', Sharjah: 'الشارقة', Ajman: 'عجمان', 'Umm Al Quwain': 'أم القيوين', 'Ras Al Khaimah': 'رأس الخيمة', Fujairah: 'الفجيرة' })[emirate] || emirate}، الإمارات`)}</text>
            {phone && <text x={lab.x + 12} y={lab.y + 68 + Math.max(1, lines.length) * 12} fontFamily="Instrument Sans, sans-serif" fontSize="8" fill="#8a7d70">{phone.slice(0, 18)}</text>}
            {Array.from({ length: 22 }, (_, i) => <rect key={i} x={lab.x + 112} y={lab.y + 14 + i * 3.2} width={i % 3 ? 22 : 30} height="1.6" fill="#2B201A" />)}
          </g>
        </g>
      </svg>
      {!bare && <ol className="pack__steps">
        {(gift ? [T('On the table', 'على الطاولة'), T('Tucked in tissue', 'في الورق الناعم'), T('Boxed', 'في العلبة'), T('Gift-wrapped', 'مغلّف كهدية'), T('Into the mailer', 'في غلاف الشحن'), T('Labelled for them', 'عليه اسم المستلم')] : [T('On the table', 'على الطاولة'), T('Tucked in tissue', 'في الورق الناعم'), T('Boxed and ribboned', 'في العلبة مع الشريط'), T('Into the mailer', 'في غلاف الشحن'), T('Taped shut', 'مُحكم الإغلاق'), T('Labelled for you', 'عليه اسمك')]).map((t, i) => <li key={i} className={step >= i ? 'on' : ''}>{t}</li>)}
      </ol>}
    </div>
  );
}
