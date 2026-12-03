import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Header, go } from './App.jsx';
import { addToBag, useStore, live } from './store.js';
import { mugById, MUGS, CATEGORIES } from './collection.js';
import { worldStyle } from './Scene.jsx';
import Creature from './Creature.jsx';
import { NOTES, MORE, fmtDate, arrival } from './notes.js';
import { PERSONA } from './personality.js';
import { T, tt, aed, isAr } from './i18n.js';
import { swipeSnap } from './swipeSnap.js';

const Stars = ({ n }) => <span className="stars" aria-label={T(`${n} out of 5`, `${n} من 5`)}>{'★★★★★'.slice(0, n)}<i>{'★★★★★'.slice(n)}</i></span>;
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

// where the view sits on the mug for each card: the whole piece, the rim, the glaze, the handle, then back out
const ZOOM = [
  { s: 1, x: 0, y: 0 },
  { s: 1.45, x: 4, y: 14 },
  { s: 2.05, x: 8, y: -12 },
  { s: 1.6, x: -16, y: 2 },
  { s: 1, x: 0, y: 0 },
];

function Series({ m }) {
  const gone = new Set(Array.from({ length: Math.max(1, Math.floor(m.series * 0.6)) }, (_, k) => 1 + ((k * 5 + m.piece * 3) % m.series)).filter((n) => n !== m.piece));
  return (
    <div className="series" aria-label={T(`Piece ${m.piece} of a series of ${m.series}`, `القطعة ${m.piece} من سلسلة من ${m.series}`)}>
      {Array.from({ length: m.series }, (_, k) => k + 1).map((n) => <i key={n} className={n === m.piece ? 'me' : gone.has(n) ? 'gone' : ''} />)}
    </div>
  );
}

export function MiniTile({ p }) {
  return (
    <button className="mini" onClick={() => go('mug-' + p.id)}>
      <span className="mini__img" style={{ '--t': p.bg }}><img src={p.src} alt="" loading="lazy" /></span>
      <span className="mini__name">{p.name}</span>
      <span className="mini__price">{p.soldOut ? T('Gone home', 'وجد بيته') : aed(p.price)}</span>
    </button>
  );
}

function BuyButton({ m, small }) {
  const inBag = useStore((s) => !!s.bag.find((b) => b.id === m.id));
  if (m.soldOut) return null;
  return (
    <button className={'btn btn--primary btn--bouncy' + (small ? '' : ' btn--wide') + (inBag ? ' is-in' : '')} onClick={() => (inBag ? go('bag') : addToBag(m.id))}>
      {inBag ? T('In your bag · view bag', 'في حقيبتك · اعرض الحقيبة') : T(`Add to bag · ${aed(m.price)}`, `أضف إلى الحقيبة · ${aed(m.price)}`)}
    </button>
  );
}

export default function Mug({ id }) {
  const m = mugById[id];
  const [notify, setNotify] = useState(false);
  const [boing, setBoing] = useState(0);
  const [chapter, setChapter] = useState(0);
  const sec = useRef(), mugEl = useRef(), cards = useRef([]), shadow = useRef();
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [id]);

  const N = ZOOM.length;
  useEffect(() => {
    if (!m) return undefined;
    let raf, last = -1;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const el = sec.current; if (!el) return;
      const r = el.getBoundingClientRect();
      const span = Math.max(1, el.offsetHeight - window.innerHeight);
      const raw = clamp(-r.top / span, 0, 1) * (N - 1);
      if (Math.abs(raw - last) < 0.0005) return;
      last = raw;
      // each card rests, then the next glides in during the last part of the scroll between them
      const i = Math.floor(raw), fr = raw - i;
      const f = Math.min(N - 1, i + ss(0.45, 1, fr));
      const wide = window.innerWidth >= 900;
      cards.current.forEach((c, k) => {
        if (!c) return;
        const d = f - k;
        let tx = 0, ty = 0, sc = 1, op = 1;
        if (d < 0) { const t = clamp(-d, 0, 1); tx = wide ? t * 24 * (isAr() ? -1 : 1) : 0; ty = t * (wide ? 70 : 85); sc = 1 - t * 0.04; op = 1 - t * 1.25; }
        else if (d > 0) { const t = clamp(d, 0, 1); ty = -t * (wide ? 22 : 16); sc = 1 - t * 0.06; op = 1 - t * 1.7; }
        c.style.transform = `translate3d(${tx.toFixed(2)}vw, ${ty.toFixed(2)}vh, 0) scale(${sc.toFixed(4)})`;
        c.style.opacity = clamp(op, 0, 1).toFixed(3);
        c.style.visibility = op > 0.01 ? 'visible' : 'hidden';
        c.style.pointerEvents = Math.abs(d) < 0.35 ? 'auto' : 'none';
      });
      const a = ZOOM[clamp(Math.floor(f), 0, N - 1)], b = ZOOM[clamp(Math.ceil(f), 0, N - 1)], t = f - Math.floor(f);
      const s = a.s + (b.s - a.s) * t, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
      if (mugEl.current) mugEl.current.style.transform = `translate3d(${(isAr() ? -x : x).toFixed(2)}%, ${y.toFixed(2)}%, 0) scale(${s.toFixed(4)})`;
      if (shadow.current) shadow.current.style.opacity = clamp(1.25 - s * 0.55, 0, 1).toFixed(3);
      const c = Math.round(f);
      setChapter((o) => (o === c ? o : c));
    };
    loop();
    // phone: one swipe brings the next card up; after the last card the page scrolls on to the notes
    const pts = () => { const el = sec.current; const span = el.offsetHeight - window.innerHeight; return [...ZOOM.map((_, k) => el.offsetTop + (k / (N - 1)) * span), el.offsetTop + span + window.innerHeight * 0.7]; };
    const off = swipeSnap({ getPoints: pts, active: () => sec.current && window.scrollY < sec.current.offsetTop + sec.current.offsetHeight - window.innerHeight + 2, dur: 620 });
    return () => { cancelAnimationFrame(raf); off(); };
  }, [id]);

  if (!m) return <div className="bagpage"><Header solid /><main className="bag"><h1 className="bag__title">{T('Not found', 'غير موجود')}</h1><button className="btn btn--primary" onClick={() => go('shop')}>{T('Back to the collection', 'العودة إلى المجموعة')}</button></main></div>;

  const siblings = MUGS.filter((x) => x.cat === m.cat && x.id !== m.id && !x.soldOut).slice(0, 4);
  const notes = [...MUGS.filter((x) => x.cat === m.cat && x.soldOut && NOTES[x.id]).map((x) => ({ ...NOTES[x.id], mug: x })), ...(MORE[m.cat] || [])].slice(0, 6);
  const firstName = m.artist.split(' ')[0];
  const persona = PERSONA[m.id];
  const back = () => {
    // back to exactly where you were in the shop, when you came from it
    const prev = live.prevHash;
    if (prev !== null && prev !== undefined && !String(prev).startsWith('mug-') && window.history.length > 1) window.history.back();
    else go('shop');
  };
  const toChapter = (k) => {
    const el = sec.current; const span = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (k / (N - 1)) * span, behavior: 'smooth' });
  };
  const LABELS = [T('The piece', 'القطعة'), T('Made for', 'لمن صُنع'), T('Only one', 'واحدة فقط'), T('Details', 'التفاصيل'), T('Delivery', 'التوصيل')];

  return (
    <div className="pdp pdx-page" style={{ '--t': m.bg, '--ink2': m.ink }}>
      <div className="pdp__world" style={worldStyle(m.scene)} aria-hidden>
        <i className="pdp__blob b1" /><i className="pdp__blob b2" /><i className="pdp__blob b3" />
      </div>
      <Header solid />
      <button className="pdx__back glass-pill" onClick={back}><span aria-hidden>{T('‹', '›')}</span> {T('Back to the shop', 'العودة إلى المتجر')}</button>

      <section className="pdx" ref={sec} style={{ height: `${(N - 1) * 90 + 100}svh` }}>
        <div className="pdx__sticky">
          <figure className={'pdx__stage' + (m.soldOut ? ' is-gone' : '')}>
            <div className="pdx__zoom" ref={mugEl}>
              <button className="pdp__mugbtn" onClick={() => setBoing((n) => n + 1)} aria-label={T(`Give ${m.name} a little nudge`, `حرّك ${m.name} قليلًا`)}>
                <img key={boing} className={boing ? 'boing' : ''} src={m.src} alt={T(`${m.name}, a handmade mug by ${m.artist}`, `${m.name}، كوب مصنوع يدويًا بيد ${m.artist}`)} draggable={false} />
              </button>
            </div>
            <i className="pdp__shadow" ref={shadow} aria-hidden />
            <span className="pdp__badge glass-pill">{m.soldOut ? T(`Gone home · ${fmtDate(m.soldOut.on)}`, `وجد بيته · ${fmtDate(m.soldOut.on)}`) : T('One of a kind', 'قطعة فريدة')}</span>
            <Creature id={m.id} kind={m.creature} label={m.name} className="crt--big" />
          </figure>

          <nav className="pdx__dots" aria-label={T('Sections', 'الأقسام')}>
            {LABELS.map((l, k) => <button key={k} className={chapter === k ? 'on' : ''} onClick={() => toChapter(k)} aria-label={l}><i /><span>{l}</span></button>)}
          </nav>

          <div className="pdx__slot">
            <article className="pdx__card glass" ref={(el) => (cards.current[0] = el)}>
              <p className="pdp__maker">{m.artist} · {m.town}{T(', ', '، ')}{m.country}</p>
              <h1>{m.name}</h1>
              <p className="pdp__line">{m.line}</p>
              {m.soldOut ? (
                <div className="pdp__gone">
                  <p>{T(<><b>This piece went home on {fmtDate(m.soldOut.on)}.</b> {firstName} is making the next piece in the series, expected around <b>{fmtDate(m.soldOut.back)}</b>. A sibling, never a copy.</>, <><b>وجدت هذه القطعة بيتها في {fmtDate(m.soldOut.on)}.</b> يعمل {firstName} على القطعة التالية، ويُتوقّع أن تكون جاهزة نحو <b>{fmtDate(m.soldOut.back)}</b>. أخت لها، لا نسخة أبدًا.</>)}</p>
                  {notify ? <p className="pdp__ok">{T('We will write to you the day it comes out of the kiln.', 'سنكتب إليك يوم تخرج من الفرن.')}</p> : (
                    <form className="pdp__notify" onSubmit={(e) => { e.preventDefault(); setNotify(true); }}>
                      <input type="email" required placeholder={T('Your email', 'بريدك الإلكتروني')} aria-label={T('Email for a note when the next piece is ready', 'بريدك لنخبرك حين تجهز القطعة التالية')} />
                      <button className="btn btn--primary">{T('Tell me', 'أخبرني')}</button>
                    </form>
                  )}
                </div>
              ) : (
                <>
                  <p className="pdp__price">{aed(m.price)} <small>{T('incl. VAT', 'شامل الضريبة')}</small></p>
                  <BuyButton m={m} />
                  <p className="pdx__eta">{T(<><b>Arrives {arrival('Dubai')}</b> in Dubai, Sharjah and Ajman. Free, insured, gift-boxed.</>, <><b>يصل {arrival('Dubai')}</b> في دبي والشارقة وعجمان. مجانًا ومؤمَّنًا وفي علبة هدية.</>)}</p>
                </>
              )}
              <p className="pdx__hint" aria-hidden>{T('Scroll to look closer', 'مرّر لتنظر عن قرب')} <span>↓</span></p>
            </article>

            <article className="pdx__card glass" ref={(el) => (cards.current[1] = el)}>
              <p className="kicker">{T('Made for', 'صُنع لـ')}</p>
              {persona && <h2>{tt(persona.t)}</h2>}
              {persona && <p className="pdx__p">{tt(persona.p)}</p>}
              <p className="pdx__rare"><b>{T('Only one exists.', 'توجد قطعة واحدة فقط.')}</b> {T(`Piece ${m.piece} of ${m.series}, signed by ${m.artist}.`, `القطعة ${m.piece} من ${m.series}، بتوقيع ${m.artist}.`)}</p>
              <BuyButton m={m} small />
            </article>

            <article className="pdx__card glass pdx__card--tint" ref={(el) => (cards.current[2] = el)}>
              <p className="kicker">{T('Why there is only one', 'لماذا توجد قطعة واحدة فقط')}</p>
              <p className="pdx__p">{T(
                <>Every piece in {firstName}’s series of {m.series} is thrown, carved and glazed on its own, and the fire decides the rest: where a glaze breaks, how far it runs, the speckle it leaves. No two come out the same. When this one is gone, it is gone, which is why it is priced as art and not as a product.</>,
                <>كل قطعة في سلسلة {firstName} المكوّنة من {m.series} تُشكَّل وتُنحت وتُطلى وحدها، والنار تقرّر الباقي: أين ينكسر الطلاء، وإلى أين يسيل، وأيّ نقاط يترك. لا تخرج قطعتان متشابهتين. وحين تذهب هذه، تذهب إلى الأبد، ولهذا تُسعَّر كقطعة فنية لا كمنتج.</>
              )}</p>
              <Series m={m} />
              <p className="series__key"><i className="me" /> {T('this piece', 'هذه القطعة')} <i className="gone" /> {T('already in someone’s home', 'في بيت أحدهم')} <i /> {T('still to be made', 'لم تُصنع بعد')}</p>
            </article>

            <article className="pdx__card glass" ref={(el) => (cards.current[3] = el)}>
              <p className="kicker">{T('The details', 'التفاصيل')}</p>
              <dl className="pdp__facts">
                <div><dt>{T('Clay', 'الطين')}</dt><dd>{m.clay}</dd></div>
                <div><dt>{T('Glaze', 'الطلاء')}</dt><dd>{m.glaze}</dd></div>
                <div><dt>{T('Fired', 'الحرق')}</dt><dd>{m.firing}</dd></div>
                <div><dt>{T('Holds', 'السعة')}</dt><dd>{m.size}</dd></div>
                <div><dt>{T('Height', 'الارتفاع')}</dt><dd>{T('About', 'نحو')} {m.height}</dd></div>
                <div><dt>{T('Weight', 'الوزن')}</dt><dd>{T('About', 'نحو')} {m.weight}</dd></div>
                <div><dt>{T('Care', 'العناية')}</dt><dd>{m.lustre ? T('Hand wash only. Not for the microwave.', 'غسيل يدوي فقط. لا يوضع في الميكروويف.') : T('Dishwasher and microwave safe. Hand washing keeps the glaze bright for longer.', 'آمن في غسّالة الصحون والميكروويف. الغسيل اليدوي يحفظ لمعان الطلاء أطول.')}</dd></div>
              </dl>
            </article>

            <article className="pdx__card glass" ref={(el) => (cards.current[4] = el)}>
              <p className="kicker">{T('Getting it to you', 'كيف يصلك')}</p>
              <ul className="pdx__list">
                <li><b>{T('Delivery', 'التوصيل')}</b>{T('Next working day in Dubai, Sharjah and Ajman for orders before 2pm. Two working days elsewhere. Free and insured.', 'في يوم العمل التالي في دبي والشارقة وعجمان للطلبات قبل الساعة 2 ظهرًا، ويومَا عمل لبقية الإمارات. مجانًا ومؤمَّنًا.')}</li>
                <li><b>{T('Returns', 'الإرجاع')}</b>{T('14 days to change your mind. We collect it free from anywhere in the UAE.', '14 يومًا لتغيّر رأيك. نستلمه مجانًا من أي مكان في الإمارات.')}</li>
                <li><b>{T('If it arrives broken', 'إن وصل مكسورًا')}</b>{T('Send a photo within 48 hours for a full refund, or first choice of the next piece in the series.', 'أرسل صورة خلال 48 ساعة لاسترداد المبلغ كاملًا، أو الأولوية في القطعة التالية من السلسلة.')}</li>
              </ul>
              <button className="pdp__policy" onClick={() => go('policies')}>{T('All our policies', 'كل سياساتنا')} <span aria-hidden>{T('→', '←')}</span></button>
              <BuyButton m={m} />
            </article>
          </div>
        </div>
      </section>

      <main className="pdp__main pdx__after">
        {notes.length > 0 && (
          <section className="notes">
            <header className="glass notes__head">
              <p className="kicker">{T('Notes from homes where its siblings live', 'كلمات من بيوت تسكنها أخواتها')}</p>
              <h2>{T('Pieces from this family that have already gone home.', 'قطع من هذه العائلة وجدت بيوتها.')}</h2>
              <p className="notes__sample">{T('Sample notes for this preview', 'كلمات نموذجية لهذا العرض')}</p>
            </header>
            <div className="notes__row">
              {notes.map((n, i) => (
                <figure className="note" key={i} style={{ '--r': `${(i % 2 ? 1 : -1) * (1 + i * 0.4) * (isAr() ? -1 : 1)}deg` }}>
                  {n.mug && <span className="note__img" style={{ '--t': n.mug.bg }}><img src={n.mug.src} alt="" /><em>{T('Gone home', 'وجد بيته')}</em></span>}
                  <Stars n={n.stars} />
                  <blockquote>“{tt(n.q)}”</blockquote>
                  <figcaption>{tt(n.who)}{T(', ', '، ')}{tt(n.where)} · {tt(n.when)}<br /><span>{n.mug ? T(`${n.mug.name}, piece ${n.mug.piece}`, `${n.mug.name}، القطعة ${n.mug.piece}`) : tt(n.piece)}</span></figcaption>
                </figure>
              ))}
            </div>
          </section>
        )}
        {siblings.length > 0 && (
          <section className="also glass">
            <h2>{T('You might also love', 'قد يعجبك أيضًا')}</h2>
            <div className="also__row">{siblings.map((p) => <MiniTile key={p.id} p={p} />)}</div>
          </section>
        )}
      </main>
    </div>
  );
}
