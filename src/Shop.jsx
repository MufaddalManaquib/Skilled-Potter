import React, { useEffect, useRef, useState } from 'react';
import { SORTED, CATEGORIES, MUGS } from './collection.js';
import { T, tt, aed } from './i18n.js';
import studio1 from './studio/studio1.webp';
import studio2 from './studio/studio2.webp';
import studio3 from './studio/studio3.webp';
import studio4 from './studio/studio4.webp';
import studio5 from './studio/studio5.webp';

const COUNTRIES = new Set(MUGS.map((m) => m.country)).size;
// editorial squares set into the grid, the way a studio catalogue breaks up its pages
const STORIES = [
  { src: studio1, k: ['The makers', 'الصنّاع'], t: ['Made slowly, by hand.', 'صُنع ببطء، باليد.'], s: [`Small studios in ${COUNTRIES} countries. Every piece is signed underneath.`, `استوديوهات صغيرة في ${COUNTRIES} دولة. كل قطعة موقّعة من الأسفل.`] },
  { src: studio2, k: ['The glaze', 'الطلاء'], t: ['Glaze is the signature.', 'الطلاء هو التوقيع.'], s: ['Dipped, poured, brushed and dotted by hand, so no two are ever alike.', 'يُغمس ويُسكب ويُرسم ويُنقّط باليد، فلا تتشابه قطعتان أبدًا.'] },
  { src: studio4, k: ['Before the fire', 'قبل النار'], t: ['Bisque, waiting.', 'فخار ينتظر.'], s: ['Before glaze, every mug in the collection looks like this: pale, chalky, quiet.', 'قبل الطلاء، يبدو كل كوب في المجموعة هكذا: شاحبًا، طباشيريًا، هادئًا.'] },
  { src: studio3, k: ['After the fire', 'بعد النار'], t: ['Colour comes from heat.', 'اللون يأتي من الحرارة.'], s: ['Copper, cobalt and iron only show their true colour at 1200°C and above.', 'النحاس والكوبالت والحديد لا تُظهر لونها الحقيقي إلا عند 1200 درجة وما فوق.'] },
  { src: studio5, k: ['Quality', 'الجودة'], t: ['Turned in the hand twice.', 'يُقلَّب في اليد مرّتين.'], s: ['Each mug is checked for cracks, pinholes and crawling before it is wrapped.', 'يُفحص كل كوب بحثًا عن الشقوق والثقوب الدقيقة قبل تغليفه.'] },
];
function Story({ st, i }) {
  return (
    <figure className={'story' + (i % 2 ? ' story--r' : '')}>
      <img src={st.src} alt="" loading="lazy" draggable={false} />
      <figcaption>
        <span className="story__k">{tt(st.k)}</span>
        <span className="story__t">{tt(st.t)}</span>
        <span className="story__s">{tt(st.s)}</span>
      </figcaption>
    </figure>
  );
}
import { addToBag, useStore, live } from './store.js';
import { go as goRoute } from './App.jsx';
import Scene from './Scene.jsx';
import Creature from './Creature.jsx';
import { NOTES, fmtDate } from './notes.js';

const PER = 0.62; // screens of scrolling per mug
const counts = Object.fromEntries(CATEGORIES.map((c) => [c.id, SORTED.filter((p) => p.cat === c.id).length]));
const firstOf = Object.fromEntries(CATEGORIES.map((c) => [c.id, SORTED.findIndex((p) => p.cat === c.id)]));
const catIndex = (pi) => CATEGORIES.findIndex((c) => c.id === SORTED[pi].cat);
const ROW = 46;

function Toggle({ view, setView }) {
  return (
    <div className="vtoggle" role="tablist" aria-label={T('View', 'طريقة العرض')}>
      <button role="tab" aria-selected={view === 'wheel'} className={view === 'wheel' ? 'on' : ''} onClick={() => setView('wheel')}>
        <svg viewBox="0 0 20 20" aria-hidden><rect x="5" y="3" width="10" height="14" rx="2.5" /></svg><span>{T('One by one', 'واحدًا تلو الآخر')}</span>
      </button>
      <button role="tab" aria-selected={view === 'grid'} className={view === 'grid' ? 'on' : ''} onClick={() => setView('grid')}>
        <svg viewBox="0 0 20 20" aria-hidden><rect x="3" y="3" width="6" height="6" rx="1.5" /><rect x="11" y="3" width="6" height="6" rx="1.5" /><rect x="3" y="11" width="6" height="6" rx="1.5" /><rect x="11" y="11" width="6" height="6" rx="1.5" /></svg><span>{T('Grid', 'شبكة')}</span>
      </button>
    </div>
  );
}

function Tile({ p }) {
  const has = useStore((s) => !!s.bag.find((b) => b.id === p.id));
  const [pop, setPop] = useState(0);
  const open = () => goRoute('mug-' + p.id);
  const note = p.soldOut && NOTES[p.id];
  return (
    <article className={'tile' + (p.soldOut ? ' tile--gone' : '')}>
      <div className="tile__imgwrap">
        <button className="tile__img" style={{ '--t': p.bg }} onClick={open} aria-label={T(`See ${p.name} in detail`, `شاهد ${p.name} بالتفصيل`)}>
          <img src={p.src} alt="" loading="lazy" draggable={false} />
          <span className="tile__tag">{p.soldOut ? T('Gone home', 'وجد بيته') : T('One of a kind', 'قطعة فريدة')}</span>
          <span className="tile__look">{p.soldOut ? T('See its story', 'اقرأ حكايته') : T('Look closer', 'انظر عن قرب')}</span>
        </button>
        <Creature id={p.id} kind={p.creature} label={p.name} />
        {note && (
          <button className="tag-note" onClick={open} aria-label={T(`A note from the owner of ${p.name}`, `كلمة من صاحب ${p.name}`)}>
            <i aria-hidden />
            <span className="tag-note__q">“{tt(note.q)}”</span>
            <span className="tag-note__w">{tt(note.who)}{T(', ', '، ')}{tt(note.where)}</span>
          </button>
        )}
      </div>
      <div className="tile__body">
        <p className="tile__by">{p.artist} · {p.country}</p>
        <h3 className="tile__name"><button onClick={open}>{p.name}</button></h3>
        <p className="tile__desc">{p.glaze}</p>
        <p className="tile__size">{p.size} · {T(`piece ${p.piece} of ${p.series}`, `القطعة ${p.piece} من ${p.series}`)}</p>
        {p.soldOut ? (
          <p className="tile__back">{T('Next in the series around', 'القطعة التالية من السلسلة نحو')} <b>{fmtDate(p.soldOut.back)}</b></p>
        ) : (
          <div className="tile__buy">
            <p className="tile__price"><small>{T('AED', 'درهم')}</small>{p.price}</p>
            <button className={'tile__add' + (pop ? ' pop' : '') + (has ? ' has' : '')} key={pop} aria-label={has ? T(`${p.name} is in your bag`, `${p.name} في حقيبتك`) : T(`Add ${p.name} to bag`, `أضف ${p.name} إلى الحقيبة`)} onClick={() => { if (has) goRoute('bag'); else { addToBag(p.id); setPop((n) => n + 1); } }}>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M5.5 8h13l-1.1 11.1a2 2 0 0 1-2 1.9H8.6a2 2 0 0 1-2-1.9L5.5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></svg>
              {has ? <b>✓</b> : <i>+</i>}
            </button>
          </div>
        )}
      </div>
    </article>
  );
}

const CAT_LINE = {
  glaze: ['Where the fire decides the colour. Drips, breaks and speckle, never the same twice.', 'حيث تقرّر النار اللون. قطرات وانكسارات ونقاط، لا تتكرّر أبدًا.'],
  ocean: ['Waves, shells and sea creatures, carved and glazed by makers who live by the water.', 'أمواج وأصداف وكائنات بحرية، نحتها وطلاها صنّاع يعيشون قرب الماء.'],
  fruit: ['Oranges, berries and blossoms, painted freehand so every one is a little wobbly.', 'برتقال وتوت وأزهار، مرسومة باليد الحرّة فيأتي كلٌّ منها مائلًا قليلًا.'],
  character: ['Frogs, octopus and faces that climb the rim. Mugs that make guests smile.', 'ضفادع وأخطبوط ووجوه تتسلّق الحافة. أكواب ترسم الابتسامة على الضيوف.'],
};
function CatTile({ c, onPick }) {
  const pics = SORTED.filter((p) => p.cat === c.id && !p.soldOut).slice(0, 3);
  return (
    <button className="cattile" style={{ '--c': c.color, '--t': pics[0] && pics[0].bg }} onClick={() => onPick(c.id)}>
      <span className="cattile__pics" aria-hidden>{pics.map((p, j) => <img key={p.id} src={p.src} alt="" loading="lazy" style={{ '--j': j }} />)}</span>
      <span className="cattile__txt">
        <span className="cattile__k">{T(`${counts[c.id]} pieces`, `${counts[c.id]} قطع`)}</span>
        <span className="cattile__t">{c.name}</span>
        <span className="cattile__s">{tt(CAT_LINE[c.id])}</span>
        <span className="cattile__go">{T('See only these', 'اعرض هذه فقط')} <span aria-hidden>{T('→', '←')}</span></span>
      </span>
    </button>
  );
}

function Grid({ setView, openAt }) {
  const [cat, setCat] = useState('all');
  const saved = useStore((s) => s.saved);
  const avail = (arr) => [...arr.filter((p) => !p.soldOut), ...arr.filter((p) => p.soldOut)]; // pieces you can buy first
  const list = cat === 'saved' ? SORTED.filter((p) => saved.includes(p.id)) : avail(cat === 'all' ? SORTED : SORTED.filter((p) => p.cat === cat));
  const c = cat === 'saved' ? { name: T('Saved for later', 'محفوظ لوقت لاحق') } : CATEGORIES.find((x) => x.id === cat);
  const pick = (id) => {
    setCat(id);
    const s = document.getElementById('shop');
    if (s && window.scrollY > s.offsetTop + 10) window.scrollTo({ top: s.offsetTop, behavior: 'smooth' });
  };
  return (
    <section className="grid" id="shop">
      <nav className="catnav" aria-label={T('Categories', 'الفئات')}>
        <div className="catnav__in">
          {[{ id: 'all', name: T('All mugs', 'كل الأكواب'), color: '#2B201A' }, ...CATEGORIES].map((x) => (
            <button key={x.id} style={{ '--c': x.color }} className={'catnav__i' + (cat === x.id ? ' on' : '')} onClick={() => pick(x.id)}>
              {x.name}<sup>{x.id === 'all' ? SORTED.length : counts[x.id]}</sup>
            </button>
          ))}
          {saved.length > 0 && <button className={'catnav__i catnav__i--saved' + (cat === 'saved' ? ' on' : '')} style={{ '--c': '#B4552E' }} onClick={() => pick('saved')}>{T('Saved', 'المحفوظ')}<sup>{saved.length}</sup></button>}
        </div>
      </nav>
      <header className="grid__head">
        <p className="kicker">{T('The collection', 'المجموعة')}</p>
        <h2 className="grid__title" key={cat}>{c ? c.name : T('Every mug, at once', 'كل الأكواب، دفعة واحدة')}</h2>
        <p className="grid__sub">{cat === 'saved' ? (list.length ? T('The pieces you have saved. Each is the only one, so they may not wait long.', 'القطع التي حفظتها. كل منها الوحيدة من نوعها، فقد لا تنتظر طويلًا.') : T('Tap the little creature on any piece to save it here.', 'اضغط على المخلوق الصغير فوق أي قطعة لتحفظها هنا.')) : T('Every piece is the only one of its kind. When it is gone, the maker throws a sibling, never a copy.', 'كل قطعة هي الوحيدة من نوعها. وحين تذهب، يصنع الحِرفي لها أختًا، لا نسخة أبدًا.')}</p>
        <Toggle view="grid" setView={setView} />
      </header>
      <div className="grid__tiles" key={cat}>
        {list.flatMap((p, i) => {
          const out = [];
          // a studio photograph after every sixth piece, alternating sides
          const k = Math.floor(i / 6);
          if (cat === 'all' && i % 6 === 2 && k < CATEGORIES.length) out.push(<div className="grid__cell grid__cell--cat" style={{ '--i': Math.min(i, 12) }} key={'c' + k}><CatTile c={CATEGORIES[k]} onPick={pick} /></div>);
          out.push(<div className="grid__cell" style={{ '--i': Math.min(i, 12) }} key={p.id}><Tile p={p} /></div>);
          return out;
        })}
        <div className="grid__cell grid__cell--story r"><figure className="story story--make"><figcaption><span className="story__k">{T('Made to order', 'حسب الطلب')}</span><span className="story__t">{T('Can’t find the one?', 'لم تجد ما تبحث عنه؟')}</span><span className="story__s">{T('Choose the shape, glaze and character, and a potter will sketch it for you. AED 25, taken off the price if you go ahead.', 'اختر الشكل والطلاء والشخصية، وسيرسمه لك خزّاف. 25 درهمًا تُخصم من السعر إن أكملت الطلب.')}</span><button className="btn" onClick={() => goRoute('commission')}>{T('Commission a mug', 'اطلب كوبًا خاصًا')}</button></figcaption></figure></div>
      </div>
    </section>
  );
}

let savedView = 'grid';
export default function Shop() {
  const [view, setViewS] = useState(() => (live.openMug ? 'wheel' : savedView));
  const pending = useRef(live.openMug ? Math.max(0, SORTED.findIndex((p) => p.id === live.openMug)) : null);
  useEffect(() => { live.openMug = null; }, []);
  useEffect(() => {
    // a search result picked while already on this page
    const t = setInterval(() => { if (live.openMug) { const i = SORTED.findIndex((p) => p.id === live.openMug); live.openMug = null; if (i >= 0) { pending.current = i; savedView = 'wheel'; setViewS('wheel'); setTick((n) => n + 1); } } }, 200);
    return () => clearInterval(t);
  }, []);
  const [tick, setTick] = useState(0);
  const setView = (v) => {
    savedView = v; setViewS(v);
    requestAnimationFrame(() => { const s = document.getElementById('shop'); if (s) window.scrollTo(0, s.offsetTop); });
  };
  const openAt = (pi) => { pending.current = pi; savedView = 'wheel'; setViewS('wheel'); };
  if (view === 'grid') return <Grid setView={setView} openAt={openAt} />;
  return <Wheel key={tick} setView={setView} pending={pending} />;
}

function Wheel({ setView, pending }) {
  const sec = useRef(), rows = useRef([]), pickEl = useRef();
  const [idx, setIdx] = useState(0);
  // the category drum turns on its own: browsing it never moves the mug on show
  const pc = useRef(0), touched = useRef(0), snapT = useRef(0);
  const [openCat, setOpenCat] = useState(0);
  useEffect(() => {
    const el = pickEl.current; if (!el) return;
    const n = CATEGORIES.length - 1;
    const nudge = (d) => {
      touched.current = performance.now();
      pc.current = Math.max(0, Math.min(n, pc.current + d));
      clearTimeout(snapT.current);
      snapT.current = setTimeout(() => { pc.current = Math.round(pc.current); setOpenCat(Math.round(pc.current)); }, 220);
    };
    const onWheel = (e) => { e.preventDefault(); e.stopPropagation(); nudge((e.deltaY || e.deltaX) / 240); };
    let ty = null;
    const onStart = (e) => { ty = e.touches[0].clientY; };
    const onMove = (e) => { if (ty == null) return; e.preventDefault(); const y = e.touches[0].clientY; nudge((ty - y) / 46); ty = y; };
    const onEnd = () => { ty = null; };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onStart, { passive: true });
    el.addEventListener('touchmove', onMove, { passive: false });
    el.addEventListener('touchend', onEnd);
    return () => { el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', onStart); el.removeEventListener('touchmove', onMove); el.removeEventListener('touchend', onEnd); clearTimeout(snapT.current); };
  }, []);
  const [prev, setPrev] = useState(null);
  const inBag = useStore((s) => s.bag.find((b) => b.id === SORTED[idx].id)?.qty || 0);
  const [justAdded, setJustAdded] = useState(0);

  useEffect(() => {
    if (pending.current != null) { const pi = pending.current; pending.current = null; setTimeout(() => { const r = sec.current.getBoundingClientRect(); window.scrollTo(0, window.scrollY + r.top + (pi / (SORTED.length - 1)) * (r.height - window.innerHeight)); }, 160); }
    let raf;
    const loop = () => {
      if (!sec.current) return;
      const r = sec.current.getBoundingClientRect();
      const k = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - window.innerHeight)));
      const fi = k * (SORTED.length - 1);
      const n = Math.round(fi);
      setIdx((o) => { if (o !== n) setPrev(o); return n; });
      // iPhone-style picker wheel: categories turn on a drum, the chosen one locks into the lens
      const lo = Math.floor(fi), hi = Math.min(SORTED.length - 1, lo + 1), f = fi - lo;
      const follow = catIndex(lo) + (catIndex(hi) - catIndex(lo)) * Math.min(1, Math.max(0, (f - 0.35) / 0.3));
      // follow the page unless the visitor has been turning the drum in the last few seconds
      if (performance.now() - touched.current > 2500) {
        pc.current += (follow - pc.current) * 0.25;
        const oc = Math.round(follow);
        setOpenCat((o) => (o === oc ? o : oc));
      }
      const cf = pc.current;
      rows.current.forEach((el, i) => {
        if (!el) return;
        const d = i - cf;
        const ang = Math.max(-80, Math.min(80, d * 24));
        const row = window.innerWidth >= 900 ? 46 : 38;
        el.style.transform = `translateY(${(Math.sin((ang * Math.PI) / 180) * row * 2.4).toFixed(2)}px) rotateX(${(-ang).toFixed(2)}deg)`;
        el.style.opacity = Math.max(0, 1 - Math.abs(d) * 0.32).toFixed(3);
        el.classList.toggle('on', Math.abs(d) < 0.5);
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  // jump straight to a mug: no racing through the ones in between
  const go = (pi) => {
    const r = sec.current.getBoundingClientRect();
    const top = window.scrollY + r.top + (pi / (SORTED.length - 1)) * (r.height - window.innerHeight);
    touched.current = 0;
    window.scrollTo({ top, behavior: 'auto' });
  };
  const pickCat = (i) => { touched.current = performance.now(); pc.current = i; setOpenCat(i); };
  const add = () => { addToBag(p.id); setJustAdded((n) => n + 1); };

  const p = SORTED[idx];
  const cat = CATEGORIES[catIndex(idx)];
  const inCat = SORTED.filter((x) => x.cat === p.cat);
  const pm = prev !== null && prev !== idx ? SORTED[prev] : null;
  return (
    <section className="shop" ref={sec} style={{ height: `${(SORTED.length - 1) * PER * 100 + 100}svh` }} id="shop">
      <div className="shop__view" style={{ '--tint': p.bg, '--ink2': p.ink, '--cat': cat.color }}>
        {pm && pm.scene !== p.scene && <Scene key={'o' + pm.id} mug={pm} className="scene--out" />}
        <Scene key={p.scene + p.id} mug={p} className="scene--in" />
        <div className="shop__veil" />

        <header className="shop__head">
          <p className="kicker">{T('The collection', 'المجموعة')}</p>
          <p className="shop__total">{T(`${SORTED.length} pieces`, `${SORTED.length} قطعة`)} · {cat.name}</p>
          <Toggle view="wheel" setView={setView} />
        </header>

        <div className="picker" ref={pickEl} aria-label={T('Categories', 'الفئات')}>
          <div className="picker__lens" />
          <div className="picker__drum">
            {CATEGORIES.map((c, i) => (
              <button key={c.id} ref={(el) => (rows.current[i] = el)} className="picker__row" style={{ '--c': c.color }} onClick={() => pickCat(i)} aria-expanded={openCat === i}>
                <span className="picker__name">{c.name}</span>
                <span className="picker__count">{counts[c.id]}</span>
              </button>
            ))}
          </div>
          <ul className="plist" key={'l' + openCat} style={{ '--c': CATEGORIES[openCat].color }}>
            {SORTED.filter((x) => x.cat === CATEGORIES[openCat].id).map((x, k) => (
              <li key={x.id} style={{ '--k': k }}>
                <button className={x.id === p.id ? 'on' : ''} onClick={() => go(SORTED.indexOf(x))}>
                  <img src={x.src} alt="" /><span>{x.name}</span>{x.soldOut && <em>{T('gone', 'بيع')}</em>}
                </button>
              </li>
            ))}
          </ul>
        </div>

        <figure className="shop__stage">
          <i className="halo" aria-hidden />
          <div className="shop__mug"><img key={p.id} src={p.src} alt={p.name} draggable={false} /></div>
        </figure>

        <article className="mcard" key={'c' + p.id}>
          <p className="mcard__artist">{p.artist} <span>·</span> {p.town}, {p.country}</p>
          <h2>{p.name}</h2>
          <p className="mcard__line">{p.line}</p>
          <dl className="mcard__facts">
            <div><dt>{T('Clay', 'الطين')}</dt><dd>{p.clay}</dd></div>
            <div><dt>{T('Glaze', 'الطلاء')}</dt><dd>{p.glaze}</dd></div>
            <div><dt>{T('Fired', 'الحرق')}</dt><dd>{p.firing}</dd></div>
            <div><dt>{T('Piece', 'القطعة')}</dt><dd>{T(`${p.piece} of ${p.series}`, `${p.piece} من ${p.series}`)} · {p.size}</dd></div>
          </dl>
          <div className="mcard__buy">
            <div>
              <span className="mcard__price">{p.soldOut ? T('Gone home', 'وجد بيته') : aed(p.price)}</span>
              <span className="mcard__ship">{p.soldOut ? T(`Next in the series around ${fmtDate(p.soldOut.back)}`, `القطعة التالية نحو ${fmtDate(p.soldOut.back)}`) : T(`One of a kind · ships from ${p.town}, ${p.country}`, `قطعة فريدة · تُشحن من ${p.town}، ${p.country}`)}</span>
            </div>
            <div className="mcard__btns">
              <button className="mcard__more" onClick={() => goRoute('mug-' + p.id)}>{T('Details', 'التفاصيل')}</button>
              {!p.soldOut && <button className={'btn btn--tint' + (justAdded ? ' btn--pop' : '')} key={justAdded} onClick={add}>{inBag ? T('In your bag', 'في حقيبتك') : T('Add to bag', 'أضف إلى الحقيبة')}</button>}
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
