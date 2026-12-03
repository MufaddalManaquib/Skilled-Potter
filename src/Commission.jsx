import React, { useId, useMemo, useState, useLayoutEffect } from 'react';
import { Header, go } from './App.jsx';
import { set, live } from './store.js';
import { T, tt } from './i18n.js';

// ---------- the options a buyer can choose ----------
export const SHAPES = [
  { id: 'cyl', name: ['Straight', 'مستقيم'], note: ['Classic cylinder', 'أسطوانة كلاسيكية'], add: 0 },
  { id: 'belly', name: ['Round belly', 'بطن مستدير'], note: ['Fits two hands', 'يملأ اليدين'], add: 20 },
  { id: 'tall', name: ['Tall taper', 'طويل مستدق'], note: ['Narrows to the rim', 'يضيق نحو الحافة'], add: 20 },
  { id: 'tulip', name: ['Tulip', 'توليب'], note: ['Flared lip', 'حافة متّسعة'], add: 40 },
  { id: 'cup', name: ['Low cup', 'كوب منخفض'], note: ['Wide and short', 'عريض وقصير'], add: 10 },
];
const SIZES = [
  { id: 150, name: ['Espresso', 'إسبريسو'], ml: ['150 ml', '150 مل'], base: 300 },
  { id: 250, name: ['Small', 'صغير'], ml: ['250 ml', '250 مل'], base: 340 },
  { id: 350, name: ['Classic', 'كلاسيكي'], ml: ['350 ml', '350 مل'], base: 380 },
  { id: 450, name: ['Large', 'كبير'], ml: ['450 ml', '450 مل'], base: 420 },
  { id: 600, name: ['Big', 'ضخم'], ml: ['600 ml', '600 مل'], base: 470 },
];
const CLAYS = [
  { id: 'speckle', name: ['Speckled stoneware', 'فخار حجري منقّط'], col: '#D9C3A5', add: 0 },
  { id: 'porcelain', name: ['White porcelain', 'بورسلين أبيض'], col: '#F2EDE6', add: 50 },
  { id: 'iron', name: ['Dark iron stoneware', 'فخار حجري حديدي داكن'], col: '#7A5642', add: 20 },
];
const FEET = [
  { id: 'bare', name: ['Bare clay foot', 'قاعدة طينية عارية'], add: 0 },
  { id: 'dipped', name: ['Two-tone dip', 'غمسة بلونين'], add: 30 },
  { id: 'glazed', name: ['Glazed all over', 'مطليّ بالكامل'], add: 20 },
];
const GLAZES = [
  { id: 'celadon', name: ['Celadon', 'سيلادون'], col: '#A9CDB8' },
  { id: 'seaglass', name: ['Sea glass', 'زجاج البحر'], col: '#7FCAC3' },
  { id: 'cobalt', name: ['Cobalt', 'كوبالت'], col: '#2F5FA8' },
  { id: 'copper', name: ['Copper red', 'أحمر نحاسي'], col: '#B23F4A' },
  { id: 'blush', name: ['Blush', 'وردي خجول'], col: '#E9B4BE' },
  { id: 'honey', name: ['Honey amber', 'كهرمان العسل'], col: '#C98A34' },
  { id: 'shino', name: ['Oatmeal shino', 'شينو الشوفان'], col: '#E6D3B6' },
  { id: 'tenmoku', name: ['Tenmoku', 'تينموكو'], col: '#3A2A22' },
];
const FINISH = [{ id: 'gloss', name: ['Gloss', 'لامع'] }, { id: 'satin', name: ['Satin', 'ساتان'] }, { id: 'matte', name: ['Matte', 'مطفأ'] }];
const SURFACE = [
  { id: 'none', name: ['Plain glaze', 'طلاء سادة'], add: 0 },
  { id: 'bands', name: ['Painted bands', 'أشرطة مرسومة'], add: 60 },
  { id: 'dots', name: ['Piped dots', 'نقاط بارزة'], add: 50 },
  { id: 'carved', name: ['Carved lines', 'خطوط محفورة'], add: 120 },
  { id: 'motif', name: ['Hand-painted motif', 'زخرفة مرسومة باليد'], add: 160 },
];
const UNDER = [
  { id: 'cobalt', name: ['Cobalt', 'كوبالت'], col: '#22427E', add: 0 },
  { id: 'black', name: ['Black', 'أسود'], col: '#2B201A', add: 0 },
  { id: 'terra', name: ['Terracotta', 'تيراكوتا'], col: '#B4552E', add: 0 },
  { id: 'white', name: ['White slip', 'بطانة بيضاء'], col: '#FBF7F0', add: 0 },
  { id: 'gold', name: ['Gold lustre', 'لمعان ذهبي'], col: '#C9A24E', add: 90 },
];
const CHAR = [
  { id: 'none', name: ['None', 'بلا'], add: 0 },
  { id: 'face', name: ['A face', 'وجه'], add: 90 },
  { id: 'rim', name: ['Creature on the rim', 'مخلوق على الحافة'], add: 160 },
  { id: 'relief', name: ['Sculpted relief', 'نقش بارز منحوت'], add: 220 },
];
const HANDLES = [
  { id: 'loop', name: ['Classic loop', 'حلقة كلاسيكية'], add: 0 },
  { id: 'thumb', name: ['Thumb rest', 'مسند للإبهام'], add: 20 },
  { id: 'ear', name: ['Small ear', 'أذن صغيرة'], add: 0 },
  { id: 'twist', name: ['Twisted', 'ملتوٍ'], add: 40 },
];
export const SKETCH_FEE = 25;
const find = (arr, id) => arr.find((x) => x.id === id) || arr[0];

export function estimate(o) {
  const base = find(SIZES, o.size).base + find(SHAPES, o.shape).add + find(CLAYS, o.clay).add + find(FEET, o.foot).add
    + find(SURFACE, o.surface).add + (o.surface !== 'none' ? find(UNDER, o.under).add : 0) + find(CHAR, o.char).add + find(HANDLES, o.handle).add;
  const lo = Math.round((base * 0.92) / 10) * 10, hi = Math.round((base * 1.12) / 10) * 10;
  return { lo, hi };
}

// ---------- a live drawing of the mug as it is being specified ----------
const BODY = {
  cyl: { d: 'M62 58 L62 186 Q62 200 76 200 L164 200 Q178 200 178 186 L178 58', rim: [62, 178, 58], y0: 58 },
  belly: { d: 'M66 62 C 50 110, 50 168, 74 194 Q80 200 92 200 L148 200 Q160 200 166 194 C 190 168, 190 110, 174 62', rim: [66, 174, 62], y0: 62 },
  tall: { d: 'M70 34 L62 188 Q62 200 74 200 L166 200 Q178 200 178 188 L170 34', rim: [70, 170, 34], y0: 34 },
  tulip: { d: 'M56 54 C 68 80, 68 100, 66 130 C 64 165, 70 200, 92 200 L148 200 C 170 200, 176 165, 174 130 C 172 100, 172 80, 184 54', rim: [56, 184, 54], y0: 54 },
  cup: { d: 'M52 104 C 52 160, 66 200, 94 200 L146 200 C 174 200, 188 160, 188 104', rim: [52, 188, 104], y0: 104 },
};
const HANDLE = {
  loop: (x, y0) => `M${x - 2} ${y0 + 26} C ${x + 44} ${y0 + 20}, ${x + 44} ${y0 + 104}, ${x - 2} ${y0 + 98}`,
  thumb: (x, y0) => `M${x - 2} ${y0 + 22} L ${x + 24} ${y0 + 14} C ${x + 44} ${y0 + 30}, ${x + 40} ${y0 + 92}, ${x - 2} ${y0 + 96}`,
  ear: (x, y0) => `M${x - 2} ${y0 + 34} C ${x + 28} ${y0 + 32}, ${x + 28} ${y0 + 76}, ${x - 2} ${y0 + 74}`,
  twist: (x, y0) => `M${x - 2} ${y0 + 26} C ${x + 50} ${y0 + 14}, ${x + 40} ${y0 + 108}, ${x - 2} ${y0 + 98}`,
};
export function MugPreview({ o, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const B = BODY[o.shape] || BODY.cyl;
  const glaze = find(GLAZES, o.glaze).col, clay = find(CLAYS, o.clay).col, under = find(UNDER, o.under).col;
  const [x0, x1, y0] = B.rim;
  const span = 200 - y0;
  const hx = o.shape === 'tall' ? 176 : o.shape === 'cup' ? 182 : o.shape === 'tulip' ? 172 : o.shape === 'belly' ? 180 : 178;
  const hy = o.shape === 'cup' ? y0 - 14 : y0 + (o.shape === 'tall' ? 12 : 0);
  const sheen = o.finish === 'gloss' ? 0.5 : o.finish === 'satin' ? 0.28 : 0.1;
  const footY = o.foot === 'dipped' ? 200 - span * 0.3 : o.foot === 'bare' ? 188 : 201;
  return (
    <svg viewBox="0 0 240 230" className={'mp ' + className} role="img" aria-label={T('A drawing of your mug', 'رسم لكوبك')}>
      <defs>
        <clipPath id={uid + "b"}><path d={B.d + 'Z'} /></clipPath>
        <linearGradient id={uid + "s"} x1="0" x2="1"><stop offset="0" stopColor="#000" stopOpacity=".18" /><stop offset=".3" stopColor="#fff" stopOpacity={sheen} /><stop offset=".42" stopColor="#fff" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".22" /></linearGradient>
        <pattern id={uid + "p"} width="9" height="9" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".7" fill="#5a3f2c" opacity=".45" /><circle cx="7" cy="7" r=".5" fill="#5a3f2c" opacity=".35" /></pattern>
      </defs>
      <ellipse cx="120" cy="206" rx="70" ry="7" fill="#2B201A" opacity=".12" />
      <path className="mp__h" d={HANDLE[o.handle](hx, hy)} fill="none" stroke={glaze} strokeWidth={o.handle === 'twist' ? 15 : o.handle === 'ear' ? 11 : 13} strokeLinecap="round" />
      {o.handle === 'twist' && <path d={HANDLE.twist(hx, hy)} fill="none" stroke="#fff" strokeOpacity=".35" strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round" />}
      <g clipPath={`url(#${uid}b)`}>
        <rect x="40" y="0" width="160" height="210" fill={glaze} />
        {o.surface === 'bands' && [0.3, 0.42, 0.62].map((f, i) => <rect key={i} x="40" y={y0 + span * f} width="160" height={i === 1 ? 4 : 8} fill={under} />)}
        {o.surface === 'dots' && Array.from({ length: 36 }, (_, i) => <circle key={i} cx={58 + (i % 9) * 15 + (Math.floor(i / 9) % 2) * 7} cy={y0 + 22 + Math.floor(i / 9) * (span * 0.18)} r="3" fill={under} />)}
        {o.surface === 'carved' && Array.from({ length: 5 }, (_, i) => <path key={i} d={`M40 ${y0 + 26 + i * span * 0.13} q 20 -10 40 0 t 40 0 t 40 0 t 40 0`} fill="none" stroke={under} strokeWidth="2.4" opacity=".85" />)}
        {o.surface === 'motif' && <g fill="none" stroke={under} strokeWidth="2.4" strokeLinecap="round"><path d={`M100 ${y0 + span * 0.78} C 104 ${y0 + span * 0.5}, 118 ${y0 + span * 0.35}, 126 ${y0 + span * 0.2}`} />{[0.62, 0.48, 0.34].map((f, i) => <path key={i} d={`M${106 + i * 6} ${y0 + span * f} q ${i % 2 ? 16 : -16} -8 ${i % 2 ? 22 : -20} 2`} fill={under} fillOpacity=".5" />)}</g>}
        {o.foot !== 'glazed' && <rect x="40" y={footY} width="160" height="40" fill={clay} />}
        {o.foot !== 'glazed' && <rect x="40" y={footY} width="160" height="40" fill={`url(#${uid}p)`} opacity={o.clay === 'porcelain' ? 0.2 : 1} />}
        {o.foot === 'dipped' && <path d={`M40 ${footY} q 15 6 30 0 t 30 0 t 30 0 t 30 0 t 30 0 t 30 0`} fill={glaze} />}
        <rect x="40" y="0" width="160" height="210" fill={`url(#${uid}s)`} />
        {o.char === 'relief' && <g opacity=".9"><path d={`M84 ${y0 + span * 0.72} c 10 -30 50 -30 60 0`} fill="#fff" fillOpacity=".28" stroke="#fff" strokeOpacity=".55" strokeWidth="2" /><circle cx="126" cy={y0 + span * 0.5} r="6" fill="#fff" fillOpacity=".4" /></g>}
        {o.char === 'face' && <g stroke="#2B201A" strokeWidth="2.2" fill="none" strokeLinecap="round"><path d={`M96 ${y0 + span * 0.45} q 7 6 14 0`} /><path d={`M128 ${y0 + span * 0.45} q 7 6 14 0`} /><path d={`M112 ${y0 + span * 0.6} q 7 6 14 0`} /><circle cx="92" cy={y0 + span * 0.56} r="6" fill="#F2A7B2" stroke="none" opacity=".7" /><circle cx="148" cy={y0 + span * 0.56} r="6" fill="#F2A7B2" stroke="none" opacity=".7" /></g>}
      </g>
      <path d={B.d} fill="none" stroke="#2B201A" strokeOpacity=".25" strokeWidth="1.2" />
      <ellipse cx={(x0 + x1) / 2} cy={y0} rx={(x1 - x0) / 2} ry="9" fill={o.inside === 'cream' ? '#F4ECDF' : glaze} stroke="#2B201A" strokeOpacity=".25" />
      <ellipse cx={(x0 + x1) / 2} cy={y0 + 2} rx={(x1 - x0) / 2 - 6} ry="6" fill="#000" opacity=".12" />
      {o.char === 'rim' && <g transform={`translate(${x0 + 18} ${y0 - 4})`}><ellipse cx="0" cy="-6" rx="14" ry="10" fill="#7DB37A" /><circle cx="-6" cy="-14" r="5" fill="#7DB37A" /><circle cx="6" cy="-14" r="5" fill="#7DB37A" /><circle cx="-6" cy="-15" r="2" fill="#2B201A" /><circle cx="6" cy="-15" r="2" fill="#2B201A" /><path d="M-12 2 q -6 8 -2 14 M12 2 q 6 8 2 14" stroke="#7DB37A" strokeWidth="4" fill="none" strokeLinecap="round" /></g>}
    </svg>
  );
}

function Pick({ items, value, onPick, swatch, render }) {
  return (
    <div className={'pick' + (swatch ? ' pick--sw' : '')} role="radiogroup">
      {items.map((it) => (
        <button key={it.id} type="button" role="radio" aria-checked={value === it.id} className={value === it.id ? 'on' : ''} onClick={() => onPick(it.id)}>
          {render ? render(it) : <>{swatch && <i style={{ background: it.col }} />}<span>{tt(it.name)}</span>{it.ml && <small>{tt(it.ml)}</small>}{it.note && <small>{tt(it.note)}</small>}{it.add > 0 && !swatch && <em>+{it.add}</em>}</>}
        </button>
      ))}
    </div>
  );
}

export default function Commission() {
  const [o, setO] = useState({ shape: 'belly', size: 350, clay: 'speckle', foot: 'bare', glaze: 'seaglass', finish: 'gloss', inside: 'same', surface: 'none', under: 'cobalt', char: 'none', handle: 'loop', idea: live.commissionIdea || '', name: '', email: '', phone: '' });
  useLayoutEffect(() => { window.scrollTo(0, 0); live.commissionIdea = ''; }, []);
  const up = (k) => (v) => setO((x) => ({ ...x, [k]: v && v.target ? v.target.value : v }));
  const est = useMemo(() => estimate(o), [o]);
  const submit = (e) => {
    e.preventDefault();
    const spec = { ...o };
    set({ order: { kind: 'sketch', n: 'SK-' + Math.floor(10000 + Math.random() * 89999), total: SKETCH_FEE, items: [], f: { name: o.name, email: o.email, phone: o.phone, emirate: '' }, spec, est, paid: false } });
    go('pay');
  };
  const N = ({ n, t }) => <h2 className="cm__h"><b>{n}</b>{t}</h2>;
  return (
    <div className="bagpage commission">
      <Header solid />
      <main className="cm">
        <button className="crumb" onClick={() => go('shop')}>{T('‹ Back to the collection', '› العودة إلى المجموعة')}</button>
        <header className="cm__intro">
          <p className="kicker">{T('Made to order', 'حسب الطلب')}</p>
          <h1>{T('Commission a mug.', 'اطلب كوبك الخاص.')}</h1>
          <p className="lede">{T(`Describe the mug you have in mind. A potter draws it for you by hand for AED ${SKETCH_FEE}. If you love it, that AED ${SKETCH_FEE} comes off the final price.`, `صِف الكوب الذي تتخيّله. يرسمه لك خزّاف باليد مقابل ${SKETCH_FEE} درهمًا. وإن أحببته، تُخصم الـ${SKETCH_FEE} درهمًا من السعر النهائي.`)}</p>
        </header>
        <div className="cm__grid">
          <aside className="cm__preview">
            <MugPreview o={o} />
            <div className="cm__est">
              <span>{T('Estimated price', 'السعر التقديري')}</span>
              <b>{T(`AED ${est.lo}–${est.hi}`, `${est.lo}–${est.hi} درهم`)}</b>
              <small>{T('Final price is confirmed with your sketch · made in 4 to 6 weeks', 'يُؤكَّد السعر النهائي مع الرسم · يُصنع خلال 4 إلى 6 أسابيع')}</small>
            </div>
          </aside>
          <form className="cm__form" onSubmit={submit}>
            <section><N n="1" t={T('Shape', 'الشكل')} />
              <Pick items={SHAPES} value={o.shape} onPick={up('shape')} render={(it) => <><MugPreview o={{ ...o, shape: it.id, surface: 'none', char: 'none' }} className="mp--mini" /><span>{tt(it.name)}</span><small>{tt(it.note)}</small></>} />
            </section>
            <section><N n="2" t={T('Size', 'الحجم')} /><Pick items={SIZES} value={o.size} onPick={up('size')} /></section>
            <section><N n="3" t={T('Clay and bottom', 'الطين والقاعدة')} />
              <Pick items={CLAYS} value={o.clay} onPick={up('clay')} swatch />
              <Pick items={FEET} value={o.foot} onPick={up('foot')} />
            </section>
            <section><N n="4" t={T('Glaze colour', 'لون الطلاء')} />
              <Pick items={GLAZES} value={o.glaze} onPick={up('glaze')} swatch />
              <Pick items={FINISH} value={o.finish} onPick={up('finish')} />
              <Pick items={[{ id: 'same', name: ['Same glaze inside', 'الطلاء نفسه من الداخل'] }, { id: 'cream', name: ['Cream inside', 'كريمي من الداخل'] }]} value={o.inside} onPick={up('inside')} />
            </section>
            <section><N n="5" t={T('Design and underglaze', 'التصميم والرسم تحت الطلاء')} />
              <Pick items={SURFACE} value={o.surface} onPick={up('surface')} />
              {o.surface !== 'none' && <Pick items={UNDER} value={o.under} onPick={up('under')} swatch />}
            </section>
            <section><N n="6" t={T('Character', 'الشخصية')} />
              <Pick items={CHAR} value={o.char} onPick={up('char')} />
            </section>
            <section><N n="7" t={T('Handle', 'المقبض')} /><Pick items={HANDLES} value={o.handle} onPick={up('handle')} /></section>
            <section><N n="8" t={T('Tell the potter more', 'أخبر الخزّاف بالمزيد')} />
              <textarea rows="4" value={o.idea} onChange={up('idea')} placeholder={T('A sleepy cat curled round the handle, my daughter’s initials on the foot, the blue of the sea at Jumeirah…', 'قطّة نائمة ملتفّة حول المقبض، الأحرف الأولى من اسم ابنتي على القاعدة، زرقة بحر جميرا…')} />
            </section>
            <section className="cm__contact"><N n="9" t={T('Where should we send the sketch?', 'إلى أين نرسل الرسم؟')} />
              <label>{T('Full name', 'الاسم الكامل')}<input required autoComplete="name" value={o.name} onChange={up('name')} /></label>
              <label>{T('Email', 'البريد الإلكتروني')}<input required type="email" autoComplete="email" value={o.email} onChange={up('email')} /></label>
              <label>{T('Mobile', 'الجوال')}<input type="tel" autoComplete="tel" placeholder="+971" value={o.phone} onChange={up('phone')} /></label>
            </section>
            <div className="cm__pay">
              <div><span>{T('Hand-drawn sketch', 'رسم باليد')}</span><b>{T(`AED ${SKETCH_FEE}`, `${SKETCH_FEE} درهم`)}</b></div>
              <p>{T(`Sent to you within 3 working days, with one round of changes. The AED ${SKETCH_FEE} is taken off your mug when you order it.`, `يصلك خلال 3 أيام عمل، مع جولة تعديل واحدة. وتُخصم الـ${SKETCH_FEE} درهمًا من سعر كوبك حين تطلبه.`)} <button type="button" className="sum__pol" onClick={() => go('policies-commissions')}>{T('How commissions work', 'كيف تعمل الطلبات الخاصة')}</button></p>
              <button className="btn btn--primary btn--wide" type="submit">{T(`Request my sketch · AED ${SKETCH_FEE}`, `اطلب رسمي · ${SKETCH_FEE} درهم`)}</button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
