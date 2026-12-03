import React, { useLayoutEffect, useState } from 'react';
import { Header, go } from './App.jsx';
import { addToBag, useStore } from './store.js';
import { mugById, MUGS, CATEGORIES } from './collection.js';
import { worldStyle } from './Scene.jsx';
import Creature from './Creature.jsx';
import { NOTES, MORE, fmtDate, arrival } from './notes.js';
import { T, tt, aed, isAr } from './i18n.js';

const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name || '';
const Stars = ({ n }) => <span className="stars" aria-label={T(`${n} out of 5`, `${n} من 5`)}>{'★★★★★'.slice(0, n)}<i>{'★★★★★'.slice(n)}</i></span>;

// the series as a row of dots: this piece glowing, the ones already gone home filled, the rest still to be made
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

export default function Mug({ id }) {
  const m = mugById[id];
  const inBag = useStore((s) => !!s.bag.find((b) => b.id === id));
  const [notify, setNotify] = useState(false);
  const [boing, setBoing] = useState(0);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [id]);
  if (!m) return <div className="bagpage"><Header solid /><main className="bag"><h1 className="bag__title">{T('Not found', 'غير موجود')}</h1><button className="btn btn--primary" onClick={() => go('shop')}>{T('Back to the collection', 'العودة إلى المجموعة')}</button></main></div>;

  const siblings = MUGS.filter((x) => x.cat === m.cat && x.id !== m.id && !x.soldOut).slice(0, 4);
  const notes = [...MUGS.filter((x) => x.cat === m.cat && x.soldOut && NOTES[x.id]).map((x) => ({ ...NOTES[x.id], mug: x })), ...(MORE[m.cat] || [])].slice(0, 3);
  const firstName = m.artist.split(' ')[0];

  return (
    <div className="pdp" style={{ '--t': m.bg, '--ink2': m.ink }}>
      <div className="pdp__world" style={worldStyle(m.scene)} aria-hidden>
        <i className="pdp__blob b1" /><i className="pdp__blob b2" /><i className="pdp__blob b3" />
      </div>
      <Header solid />
      <main className="pdp__main">
        <button className="crumb glass-pill" onClick={() => go('shop')}>{T('‹', '›')} {catName(m.cat)}</button>
        <div className="pdp__top">
          <figure className={'pdp__stage' + (m.soldOut ? ' is-gone' : '')}>
            <button className="pdp__mugbtn" onClick={() => setBoing((n) => n + 1)} aria-label={T(`Give ${m.name} a little nudge`, `حرّك ${m.name} قليلًا`)}>
              <img key={boing} className={boing ? 'boing' : ''} src={m.src} alt={T(`${m.name}, a handmade mug by ${m.artist}`, `${m.name}، كوب مصنوع يدويًا بيد ${m.artist}`)} draggable={false} />
            </button>
            <i className="pdp__shadow" aria-hidden />
            <span className="pdp__badge glass-pill">{m.soldOut ? T(`Gone home · ${fmtDate(m.soldOut.on)}`, `وجد بيته · ${fmtDate(m.soldOut.on)}`) : T('One of a kind', 'قطعة فريدة')}</span>
            <Creature id={m.id} kind={m.creature} label={m.name} className="crt--big" />
          </figure>

          <div className="pdp__col">
            <section className="glass pdp__card">
            <div className="pdp__info">
              <p className="pdp__maker">{m.artist} · {m.town}{T(', ', '، ')}{m.country}</p>
              <h1>{m.name}</h1>
              <p className="pdp__line">{m.line}</p>

              {m.soldOut ? (
                <div className="pdp__gone">
                  <p className="pdp__price pdp__price--gone">{aed(m.price)}</p>
                  <p>{T(<><b>This piece went home on {fmtDate(m.soldOut.on)}.</b> {firstName} is throwing the next piece in the series, expected around <b>{fmtDate(m.soldOut.back)}</b>. It will be a sibling, never a copy.</>, <><b>وجدت هذه القطعة بيتها في {fmtDate(m.soldOut.on)}.</b> يعمل {firstName} على القطعة التالية من السلسلة، ويُتوقّع أن تكون جاهزة نحو <b>{fmtDate(m.soldOut.back)}</b>. ستكون أختًا لها، لا نسخة أبدًا.</>)}</p>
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
                  <button className={'btn btn--primary btn--wide btn--bouncy' + (inBag ? ' is-in' : '')} onClick={() => (inBag ? go('bag') : addToBag(m.id))}>
                    {inBag ? T('In your bag · view bag', 'في حقيبتك · اعرض الحقيبة') : T('Add to bag', 'أضف إلى الحقيبة')}
                  </button>
                  <ul className="pdp__promise">
                    <li>{T(<><b>Arrives {arrival('Dubai')}</b> in Dubai, Sharjah and Ajman. Two working days elsewhere in the UAE. Free and insured.</>, <><b>يصل {arrival('Dubai')}</b> في دبي والشارقة وعجمان. ويومَي عمل في بقية الإمارات. مجانًا ومؤمَّنًا.</>)}</li>
                    <li>{T(<><b>Gift box included.</b> Gift wrapping and a handwritten card can be added in your bag.</>, <><b>علبة هدية مشمولة.</b> يمكنك إضافة تغليف الهدايا وبطاقة مكتوبة باليد من الحقيبة.</>)}</li>
                  </ul>
                </>
              )}
            </div>

            <div className="pdp__one">
              <p className="kicker">{T('Why there is only one', 'لماذا توجد قطعة واحدة فقط')}</p>
              <p>{T(
                <>{m.name} is piece <b>{m.piece}</b> of a series of {m.series} by {m.artist}. Every piece is thrown, carved and glazed on its own, and the fire decides the rest: where a glaze breaks, how far it runs, the speckle it leaves. No two come out the same. When this one is gone, it is gone. That is why it is priced as a piece of art, not a product.</>,
                <>{m.name} هي القطعة <b>{m.piece}</b> من سلسلة من {m.series} قطعة صنعها {m.artist}. كل قطعة تُشكَّل وتُنحت وتُطلى وحدها، والنار تقرّر الباقي: أين ينكسر الطلاء، وإلى أين يسيل، وأيّ نقاط يترك. لا تخرج قطعتان متشابهتين. وحين تذهب هذه، تذهب إلى الأبد. لهذا تُسعَّر كقطعة فنية، لا كمنتج.</>
              )}</p>
              <Series m={m} />
              <p className="series__key"><i className="me" /> {T('this piece', 'هذه القطعة')} <i className="gone" /> {T('already in someone’s home', 'في بيت أحدهم')} <i /> {T('still to be made', 'لم تُصنع بعد')}</p>
            </div>

            <div className="pdp__more">
              <dl className="pdp__facts">
                <div><dt>{T('Clay', 'الطين')}</dt><dd>{m.clay}</dd></div>
                <div><dt>{T('Glaze', 'الطلاء')}</dt><dd>{m.glaze}</dd></div>
                <div><dt>{T('Fired', 'الحرق')}</dt><dd>{m.firing}</dd></div>
                <div><dt>{T('Holds', 'السعة')}</dt><dd>{m.size}</dd></div>
                <div><dt>{T('Height', 'الارتفاع')}</dt><dd>{T('About', 'نحو')} {m.height}</dd></div>
                <div><dt>{T('Weight', 'الوزن')}</dt><dd>{T('About', 'نحو')} {m.weight}</dd></div>
                <div><dt>{T('Care', 'العناية')}</dt><dd>{m.lustre ? T('Hand wash only. Not for the microwave.', 'غسيل يدوي فقط. لا يوضع في الميكروويف.') : T('Dishwasher and microwave safe. Hand washing keeps the glaze bright for longer.', 'آمن في غسّالة الصحون والميكروويف. الغسيل اليدوي يحفظ لمعان الطلاء أطول.')}</dd></div>
              </dl>
              <div className="pdp__acc">
                <details>
                  <summary>{T('Delivery', 'التوصيل')}</summary>
                  <p>{T('Next working day across Dubai, Sharjah and Ajman when you order before 2pm. Two working days to the other emirates. Every order is insured, gift-boxed and packed by hand in tissue and paper. No deliveries on Sundays.', 'في يوم العمل التالي داخل دبي والشارقة وعجمان للطلبات قبل الساعة 2 ظهرًا. ويومَا عمل لبقية الإمارات. كل طلب مؤمَّن، في علبة هدية، ومغلّف يدويًا بالورق. لا توصيل يوم الأحد.')}</p>
                  <button className="pdp__policy" onClick={() => go('policies-delivery')}>{T('Full delivery policy', 'سياسة التوصيل كاملة')} <span aria-hidden>{T('→', '←')}</span></button>
                </details>
                <details>
                  <summary>{T('Returns', 'الإرجاع')}</summary>
                  <p>{T('You have 14 days from delivery to change your mind. Return the mug unused, in its gift box, and we collect it free from anywhere in the UAE. Your refund is sent within 5 working days of the mug reaching the studio.', 'لديك 14 يومًا من التسليم لتغيّر رأيك. أعد الكوب دون استخدام وفي علبته، ونستلمه مجانًا من أي مكان في الإمارات. يُرسل المبلغ خلال 5 أيام عمل من وصول الكوب إلى الاستوديو.')}</p>
                  <button className="pdp__policy" onClick={() => go('policies-returns')}>{T('Full returns policy', 'سياسة الإرجاع كاملة')} <span aria-hidden>{T('→', '←')}</span></button>
                </details>
                <details>
                  <summary>{T('If it arrives broken', 'إن وصل مكسورًا')}</summary>
                  <p>{T('Send us a photo within 48 hours of delivery. We refund you in full, or give you first choice of the next piece in the series, whichever you prefer.', 'أرسل لنا صورة خلال 48 ساعة من التسليم. نعيد لك المبلغ كاملًا، أو نمنحك الأولوية في القطعة التالية من السلسلة، كما تفضّل.')}</p>
                  <button className="pdp__policy" onClick={() => go('policies-returns')}>{T('Breakage promise', 'ضمان الكسر')} <span aria-hidden>{T('→', '←')}</span></button>
                </details>
              </div>
            </div>
            </section>
          </div>
        </div>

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
