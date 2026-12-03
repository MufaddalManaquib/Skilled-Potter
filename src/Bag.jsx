import React, { useLayoutEffect, useRef, useState } from 'react';
import Packing from './Packing.jsx';
import { Header, go } from './App.jsx';
import { useStore, setQty, addToBag, set, state } from './store.js';
import { mugById as byId, MUGS as PRODUCTS } from './collection.js';
import { vatOf, arrival } from './notes.js';
import { T, aed } from './i18n.js';
import { MiniTile } from './Mug.jsx';

export const WRAPS = [
  { id: 'blush', name: ['Blush terrazzo', 'تيرازو وردي'], a: '#F3CBD3', b: '#E7A9B7' },
  { id: 'sage', name: ['Sage leaves', 'أوراق المريمية'], a: '#CFE2D2', b: '#8DB399' },
  { id: 'night', name: ['Midnight stars', 'نجوم منتصف الليل'], a: '#2C3558', b: '#E9C46A' },
];
export const WRAP_FEE = 30, GIFT_DEPOSIT = 50;

function Thumb({ prod, className = 'thumb' }) {
  return (
    <div className={className} style={{ '--c1': prod.bg, '--c2': prod.bg }}>
      <img src={prod.src} alt={`${prod.name} mug`} draggable={false} />
    </div>
  );
}

const EMIRATES = ['Abu Dhabi', 'Dubai', 'Sharjah', 'Ajman', 'Umm Al Quwain', 'Ras Al Khaimah', 'Fujairah'];
export const EM_AR = { 'Abu Dhabi': 'أبوظبي', Dubai: 'دبي', Sharjah: 'الشارقة', Ajman: 'عجمان', 'Umm Al Quwain': 'أم القيوين', 'Ras Al Khaimah': 'رأس الخيمة', Fujairah: 'الفجيرة' };
export const emName = (e) => T(e, EM_AR[e]);
const Opts = () => EMIRATES.map((e) => <option key={e} value={e}>{emName(e)}</option>);

function AddressLabel({ f, innerRef, className = '' }) {
  return (
    <div className={'addr ' + className} ref={innerRef}>
      <span className="addr__to">{T('Deliver to', 'التسليم إلى')}</span>
      <b className="addr__name">{f.name || T('Your name', 'اسمك')}</b>
      <span className="addr__line">{f.address || T('Villa, street, area', 'الفيلا، الشارع، المنطقة')}</span>
      <span className="addr__line addr__em">{emName(f.emirate)}{T(', UAE', '، الإمارات')}</span>
      {f.phone && <span className="addr__phone">{f.phone}</span>}
      <i className="addr__code" aria-hidden />
    </div>
  );
}

export default function Bag() {
  const bag = useStore((s) => s.bag);
  const [phase, setPhase] = useState('details'); // details | flying | payment
  const [method, setMethod] = useState('card');
  const [f, setF] = useState(() => state.order?.f || { name: '', email: '', phone: '', address: '', emirate: 'Dubai' });
  const upd = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));
  const [g, setG] = useState(() => state.order?.gift || { on: false, wrap: 'blush', msg: '', from: '', hide: true, rname: '', rphone: '', raddress: '', remirate: 'Dubai' });
  const ug = (k) => (e) => setG((o) => ({ ...o, [k]: e && e.target ? (e.target.type === 'checkbox' ? e.target.checked : e.target.value) : e }));
  const typed = g.on
    ? (!f.name.trim() ? 0 : !/.+@.+\..+/.test(f.email) ? 1 : !g.rname.trim() ? 2 : g.raddress.trim().length < 6 ? 3 : 4)
    : (!f.name.trim() ? 0 : !/.+@.+\..+/.test(f.email) ? 1 : f.phone.replace(/\D/g, '').length < 7 ? 2 : f.address.trim().length < 6 ? 3 : 4);
  const pstep = phase === 'payment' ? 5 : typed;
  const items = bag.map((b) => ({ ...b, prod: byId[b.id] })).filter((x) => x.prod);
  const sub = items.reduce((n, x) => n + x.prod.price, 0);
  const wrapFee = g.on ? WRAP_FEE : 0, deposit = g.on ? GIFT_DEPOSIT : 0;
  const total = sub + wrapFee + deposit;
  const to = g.on ? { name: g.rname, address: g.raddress, emirate: g.remirate, phone: g.rphone } : f;
  const savedIds = useStore((s) => s.saved);
  const saved = savedIds.map((id) => byId[id]).filter((p) => p && !bag.find((x) => x.id === p.id));
  const suggestions = PRODUCTS.filter((p) => !p.soldOut && !bag.find((b) => b.id === p.id) && !savedIds.includes(p.id)).slice(0, 8);
  const label = useRef(), packRef = useRef(), flyer = useRef();

  // the address label leaves the form and lands on the parcel
  const proceed = (e) => {
    e.preventDefault();
    const sy = window.scrollY;
    const from = label.current.getBoundingClientRect();
    const svgEl = packRef.current.querySelector('.pack__svg');
    const svg = svgEl.getBoundingClientRect();
    const [vx, vy, vw, vh] = (svgEl.dataset.vb || '0,0,600,500').split(',').map(Number);
    const [lx0, ly0, lw] = (svgEl.dataset.label || '330,262,150').split(',').map(Number);
    const lx = lx0 - vx, ly = ly0 - vy;
    const sx = svg.width / vw, sk = svg.height / vh;
    // page coordinates, so the label can travel to a box that is above the fold on a phone
    const A = { x: from.left + window.scrollX, y: from.top + sy };
    const B = { x: svg.left + window.scrollX + lx * sx, y: svg.top + sy + ly * sk };
    const k = (lw * sx) / from.width;
    const el = flyer.current;
    Object.assign(el.style, { display: 'block', left: A.x + 'px', top: A.y + 'px', width: from.width + 'px', height: from.height + 'px', transform: 'none', transition: 'none', opacity: 1, transformOrigin: '0 0' });
    setPhase('flying');
    const stacked = window.innerWidth < 900;
    if (stacked) window.scrollTo({ top: Math.max(0, B.y - window.innerHeight * 0.45), behavior: 'smooth' });
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const dur = stacked ? 1.25 : 1;
      el.style.transition = `transform ${dur}s cubic-bezier(.45,-0.2,.25,1.15)`;
      el.style.transform = `translate(${B.x - A.x}px, ${B.y - A.y}px) scale(${k}) rotate(-4deg)`;
      setTimeout(() => {
        el.classList.add('stuck');
        setPhase('payment');
        setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = 0; }, 150);
        setTimeout(() => { el.style.display = 'none'; el.classList.remove('stuck'); }, 500);
        if (stacked) setTimeout(() => document.querySelector('.paybox')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 1400);
      }, dur * 1000);
    }));
  };
  const pay = () => {
    set({ order: { n: 'SP-' + Math.floor(10000 + Math.random() * 89999), items: items.map((x) => ({ id: x.id, qty: 1 })), total, sub, wrapFee, deposit, f, gift: g, to, method, paid: false } });
    go('pay');
  };
  useLayoutEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <div className="bagpage">
      <Header solid />
      <main className="bag">
        <button className="crumb" onClick={() => go('shop')}>{T('‹ Back to the collection', '› العودة إلى المجموعة')}</button>
        <h1 className="bag__title">{phase === 'payment' ? T('Payment', 'الدفع') : T('Your bag', 'حقيبتك')}</h1>
        {items.length === 0 ? (
          <section className="empty">
            <p className="lede">{T('Nothing here yet. The kiln is still warm.', 'لا شيء هنا بعد. الفرن ما زال دافئًا.')}</p>
            <button className="btn btn--primary" onClick={() => go('shop')}>{T('Choose a mug', 'اختر كوبًا')}</button>
          </section>
        ) : (
          <div className="bag__grid">
            <div className="bag__left">
              <ul className="lines">
                {items.map((x) => (
                  <li className="line" key={x.id}>
                    <Thumb prod={x.prod} />
                    <div className="line__info">
                      <h3>{x.prod.name}</h3>
                      <p>{x.prod.artist} · {x.prod.country}</p>
                      <p className="muted">{T(`One of a kind · piece ${x.prod.piece} of ${x.prod.series}`, `قطعة فريدة · القطعة ${x.prod.piece} من ${x.prod.series}`)} · {x.prod.size}</p>
                      <div className="line__row">
                        {phase === 'details' ? <button className="line__rm" onClick={() => setQty(x.id, 0)}>{T('Remove', 'إزالة')}</button> : <span className="muted">{T('The only one', 'الوحيدة')}</span>}
                        <b>{aed(x.prod.price)}</b>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="packwrap" ref={packRef}>
                <p className="packwrap__t">{phase === 'payment' ? T('Packed, labelled and waiting for payment', 'مغلّف وعليه الملصق، بانتظار الدفع') : T('We are packing it as you type', 'نغلّفه بينما تكتب')}</p>
                <Packing mugs={items.map((x) => x.prod)} step={pstep} name={to.name} address={to.address} emirate={to.emirate} phone={to.phone} gift={g.on ? g : null} />
              </div>
            </div>

            {phase !== 'payment' ? (
              <form className="checkout" onSubmit={proceed}>
                <div className="sum">
                  <div><span>{T(`${items.length} ${items.length === 1 ? 'piece' : 'pieces'}`, items.length === 1 ? 'قطعة واحدة' : `${items.length} قطع`)}</span><span>{aed(sub)}</span></div>
                  {g.on && <div><span>{T('Gift wrap and card', 'تغليف الهدية والبطاقة')}</span><span>{aed(wrapFee)}</span></div>}
                  {g.on && <div><span>{T('Gift return deposit', 'تأمين إرجاع الهدية')} <small>{T('credited back, see below', 'يُردّ رصيدًا، انظر أدناه')}</small></span><span>{aed(deposit)}</span></div>}
                  <div><span>{T('Delivery in the UAE', 'التوصيل داخل الإمارات')}</span><span>{T('Free, insured', 'مجاني ومؤمَّن')}</span></div>
                  <div className="sum__total"><span>{T('Total', 'المجموع')}</span><span>{aed(total)}</span></div>
                  <div className="sum__vat"><span>{T('Includes 5% VAT', 'يشمل ضريبة القيمة المضافة 5%')}</span><span>{aed(vatOf(total - deposit))}</span></div>
                  <p className="sum__eta">{T('Arrives', 'يصل')} <b>{arrival(to.emirate || 'Dubai')}</b>. {T('14-day free returns.', 'إرجاع مجاني خلال 14 يومًا.')} <button type="button" className="sum__pol" onClick={() => go('policies-returns')}>{T('Policies', 'السياسات')}</button></p>
                </div>

                <div className="who" role="radiogroup" aria-label={T('Who is it for?', 'لمن هذا الطلب؟')}>
                  <button type="button" role="radio" aria-checked={!g.on} className={!g.on ? 'on' : ''} onClick={() => ug('on')(false)}><b>{T('For me', 'لي')}</b><small>{T('Delivered to you', 'يُسلَّم إليك')}</small></button>
                  <button type="button" role="radio" aria-checked={g.on} className={g.on ? 'on' : ''} onClick={() => ug('on')(true)}>
                    <svg viewBox="0 0 24 24" aria-hidden><rect x="4" y="10" width="16" height="10" rx="1.5" /><path d="M3 7.5h18v3H3zM12 7.5V20M12 7.5c-2-3.5-6-3.5-5.4-1.2C7 8 12 7.5 12 7.5zm0 0c2-3.5 6-3.5 5.4-1.2C17 8 12 7.5 12 7.5z" /></svg>
                    <b>{T('Send as a gift', 'أرسله هدية')}</b><small>{T('Wrapped, with a card', 'مغلّف، مع بطاقة')}</small>
                  </button>
                </div>

                <h2>{g.on ? T('From you', 'منك') : T('Delivery', 'التوصيل')}</h2>
                <label>{T('Full name', 'الاسم الكامل')}<input required autoComplete="name" value={f.name} onChange={upd('name')} /></label>
                <label>{T('Email', 'البريد الإلكتروني')}<input required type="email" autoComplete="email" value={f.email} onChange={upd('email')} /></label>
                <label>{T('Mobile', 'الجوال')}<input required type="tel" autoComplete="tel" placeholder="+971" value={f.phone} onChange={upd('phone')} /></label>
                <label>{g.on ? T('Your address, for returns', 'عنوانك، لحالات الإرجاع') : T('Address', 'العنوان')}<input required autoComplete="street-address" placeholder={T('Villa, street, area', 'الفيلا، الشارع، المنطقة')} value={f.address} onChange={upd('address')} /></label>
                <label>{T('Emirate', 'الإمارة')}<select value={f.emirate} onChange={upd('emirate')}><Opts /></select></label>

                {g.on && (
                  <div className="giftbox">
                    <h2>{T('To', 'إلى')}</h2>
                    <label>{T('Their name', 'اسمه أو اسمها')}<input required value={g.rname} onChange={ug('rname')} /></label>
                    <label>{T('Their mobile', 'جوّال المستلم')}<input required type="tel" placeholder="+971" value={g.rphone} onChange={ug('rphone')} /></label>
                    <label>{T('Their address', 'عنوان المستلم')}<input required placeholder={T('Villa, street, area', 'الفيلا، الشارع، المنطقة')} value={g.raddress} onChange={ug('raddress')} /></label>
                    <label>{T('Emirate', 'الإمارة')}<select value={g.remirate} onChange={ug('remirate')}><Opts /></select></label>

                    <h2>{T('Wrapping', 'التغليف')}</h2>
                    <div className="wraps" role="radiogroup">
                      {WRAPS.map((w) => (
                        <button key={w.id} type="button" role="radio" aria-checked={g.wrap === w.id} className={g.wrap === w.id ? 'on' : ''} onClick={() => ug('wrap')(w.id)}>
                          <i className={'wrap-sw wrap-sw--' + w.id} style={{ '--a': w.a, '--b': w.b }} /><span>{T(...w.name)}</span>
                        </button>
                      ))}
                    </div>
                    <label>{T('Your message on the card', 'رسالتك على البطاقة')}<textarea rows="3" maxLength="220" value={g.msg} onChange={ug('msg')} placeholder={T('Happy birthday, Sara. For slow mornings and strong coffee.', 'عيد ميلاد سعيد يا سارة. لصباحات هادئة وقهوة قوية.')} /></label>
                    <p className="giftbox__count">{T(`${220 - g.msg.length} characters left · written by hand in the studio`, `${220 - g.msg.length} حرفًا متبقيًا · تُكتب باليد في الاستوديو`)}</p>
                    <label>{T('Sign it from', 'التوقيع باسم')}<input value={g.from} onChange={ug('from')} placeholder={f.name || T('Your name', 'اسمك')} /></label>
                    <label className="check"><input type="checkbox" checked={g.hide} onChange={ug('hide')} /> {T('Leave prices off the parcel and receipt', 'لا تُظهر الأسعار على الطرد والإيصال')}</label>
                    <div className="deposit">
                      <b>{T(`The AED ${GIFT_DEPOSIT} gift return deposit`, `تأمين إرجاع الهدية بقيمة ${GIFT_DEPOSIT} درهمًا`)}</b>
                      <p>{T(`If your gift cannot be delivered or collected, we bring it back to you, and this deposit pays for the return trip. If it reaches them, the AED ${GIFT_DEPOSIT} is credited to your account and taken off your next order with us.`, `إن تعذّر تسليم هديتك أو استلامها، نعيدها إليك، ويغطّي هذا التأمين رحلة العودة. وإن وصلت، تُضاف الـ${GIFT_DEPOSIT} درهمًا رصيدًا إلى حسابك وتُخصم من طلبك التالي لدينا.`)} <button type="button" className="sum__pol" onClick={() => go('policies-gifts')}>{T('Gift policy', 'سياسة الهدايا')}</button></p>
                    </div>
                  </div>
                )}

                <p className="addr__hint">{g.on ? T('Their shipping label', 'ملصق الشحن للمستلم') : T('Your shipping label', 'ملصق الشحن الخاص بك')}</p>
                <AddressLabel f={to} innerRef={label} className={phase === 'flying' ? 'is-gone' : ''} />
                <button className="btn btn--primary btn--wide" type="submit">{T('Proceed to payment', 'المتابعة إلى الدفع')}</button>
              </form>
            ) : (
              <section className="checkout paybox">
                <div className="sum">
                  <div><span>{T('Order total', 'إجمالي الطلب')}</span><span>{aed(total)}</span></div>
                  <div><span>{T('Delivering to', 'التسليم إلى')}</span><span>{to.name}{T(', ', '، ')}{emName(to.emirate)}</span></div>
                  {g.on && <div><span>{T('Gift', 'هدية')}</span><span>{T(...WRAPS.find((w) => w.id === g.wrap).name)}{T(', with a card', '، مع بطاقة')}</span></div>}
                </div>
                <h2>{T('How would you like to pay?', 'كيف تودّ الدفع؟')}</h2>
                <div className="methods" role="radiogroup">
                  {[
                    ['card', T('Credit or debit card', 'بطاقة ائتمان أو خصم'), 'Visa · Mastercard · American Express'],
                    ['qr', T('Pay by QR code', 'الدفع عبر رمز QR'), T('Scan with your banking app', 'امسح الرمز بتطبيق مصرفك')],
                    ['wallet', 'Apple Pay · Google Pay', T('Where your device supports it', 'حيث يدعمه جهازك')],
                  ].map(([id, t, s]) => (
                    <button key={id} type="button" role="radio" aria-checked={method === id} className={'method' + (method === id ? ' on' : '')} onClick={() => setMethod(id)}>
                      <i aria-hidden />
                      <span><b>{t}</b><small>{s}</small></span>
                    </button>
                  ))}
                </div>
                <p className="secure">{T("You will enter your payment details on our payment partner's secure page. Skilled Potter never sees your card number.", 'ستُدخل بيانات الدفع على الصفحة الآمنة لشريك الدفع. لا ترى سكيلد بوتر رقم بطاقتك أبدًا.')}</p>
                <button className="btn btn--primary btn--wide" onClick={pay}>{T(`Pay AED ${total}`, `ادفع ${total} درهمًا`)}</button>
                <button className="btn btn--ghost btn--wide" onClick={() => setPhase('details')}>{T('Edit delivery details', 'تعديل بيانات التوصيل')}</button>
              </section>
            )}
          </div>
        )}
        {phase === 'details' && saved.length > 0 && (
          <section className="more more--saved">
            <h2>{T('Saved for later', 'محفوظ لوقت لاحق')}</h2>
            <div className="also__row">{saved.map((p) => <MiniTile key={p.id} p={p} />)}</div>
          </section>
        )}
        {phase === 'details' && suggestions.length > 0 && (
          <section className="more">
            <h2>{T('Still cooling in the kiln', 'ما زالت تبرد في الفرن')}</h2>
            <div className="rail">
              {suggestions.map((p) => (
                <article className="card" key={p.id}>
                  <Thumb prod={p} />
                  <h3>{p.name}</h3>
                  <p>{aed(p.price)}</p>
                  <button className="btn btn--small" onClick={() => addToBag(p.id)}>{T('Add', 'أضف')}</button>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
      <div className="flyer" ref={flyer} aria-hidden><AddressLabel f={to} /></div>
    </div>
  );
}
