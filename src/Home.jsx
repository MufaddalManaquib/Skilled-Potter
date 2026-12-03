import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { createWorld } from './three/world.js';
import { live, addToBag } from './store.js';
import { mugById } from './collection.js';
import { WALK } from './walk.js';
const KILN_MUGS = WALK;
import { TL, stationT } from './timeline.js';
import { swipeSnap, isPhone } from './swipeSnap.js';
import { Header, go } from './App.jsx';
import { T, tt } from './i18n.js';
import Shop from './Shop.jsx';
import { worldStyle } from './Scene.jsx';
import clay1 from './photos/clay1.jpg';
import clay2 from './photos/clay2.jpg';
import glaze1 from './photos/glaze1.jpg';
import kilnDeep from './studio/kilndeep.webp';
import stampImg from './studio/stamp.webp';
import clay3 from './photos/clay3.jpg';
import fire1 from './photos/fire1.jpg';
import fire2 from './photos/fire2.jpg';

const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const band = (T, a, b, f = 0.14) => Math.min(ss(a, a + f, T), 1 - ss(b - f, b, T));

function World() {
  const { scene, camera, gl } = useThree();
  const w = useMemo(() => createWorld({ scene, camera, gl }), [scene, camera, gl]);
  useEffect(() => () => w.dispose(), [w]);
  useFrame((_, dt) => w.update(Math.min(dt, 1 / 20)));
  return (
    <>
      <primitive object={w.root} />
      <primitive object={w.mugsG} onClick={(e) => w.pick(e)} onPointerMove={(e) => w.hover(e, true)} onPointerOut={(e) => w.hover(e, false)} />
    </>
  );
}

// ---------- the opening (3D), captions after the words in the bottom of the mug ----------
const CAPS = [
  { a: 2.15, b: 2.95, t: ['A designer finish.', 'لمسة مصمّم.'], s: ['Copper, cobalt and iron, layered by hand. Never an ordinary glaze.', 'نحاس وكوبالت وحديد، طبقة فوق طبقة باليد. ليس طلاءً عاديًا أبدًا.'] },
  { a: 3.15, b: 3.68, t: ['Texture you can feel.', 'ملمس تشعر به.'], s: ['Speckle, crawl and throwing lines, made to be held.', 'نقاط وتشقّقات وخطوط الدولاب، صُنعت لتُمسك.'] },
  { a: 3.72, b: 4.14, t: ['Carved and modelled by hand.', 'منحوت ومشكَّل باليد.'], s: ['Every drip, ridge and relief is made one at a time.', 'كل قطرة وحافة ونقش تُصنع واحدة تلو الأخرى.'] },
  { a: 4.16, b: 4.56, t: ['A bare, soft foot.', 'قاعدة عارية ناعمة.'], s: ['Left unglazed, so it sits quietly on your table.', 'تُركت بلا طلاء، لتستقرّ بهدوء على طاولتك.'] },
];
const PHOTOS = [
  { src: clay1, s: TL.clay[0], t: ['It begins as earth.', 'تبدأ ترابًا.'], d: ['A lump of wet stoneware, centred on the wheel by hand.', 'كتلة من الطين الرطب تُثبَّت في منتصف الدولاب باليد.'] },
  { src: clay2, s: TL.clay[1], t: ['Two hands. One wheel.', 'يدان. ودولاب واحد.'], d: ['The walls are pulled up slowly, never pressed in a mould.', 'تُرفع الجدران ببطء، ولا تُضغط في قالب أبدًا.'] },
  { src: clay3, s: TL.clay[2], t: ['Trimmed as it turns.', 'تُشذَّب وهي تدور.'], d: ['A day later, the foot ring is carved from the leather-hard clay.', 'بعد يوم، تُنحت حلقة القاعدة من الطين نصف الجاف.'] },
  { src: glaze1, s: TL.glaze, t: ['Glazed and designed.', 'تُطلى وتُصمَّم.'], d: ['Each piece is dipped, poured and brushed by hand, layer over layer.', 'كل قطعة تُغمس وتُسكب وتُرسم باليد، طبقة فوق طبقة.'] },
  { src: fire1, s: TL.fire[0], t: ['Then, fire.', 'ثم، النار.'], d: ['Twelve hours or more, all the way up to 1300°C.', 'اثنتا عشرة ساعة أو أكثر، حتى 1300 درجة.'] },
  { src: fire2, s: TL.fire[1], t: ['Glaze turns to glass.', 'الطلاء يصير زجاجًا.'], d: ['Every colour you will see starts out a chalky grey.', 'كل لون ستراه يبدأ رماديًا طباشيريًا.'] },
];
const KCAPS = [
  { a: TL.top, b: TL.descend - 0.05, t: ['The kiln cools.', 'الفرن يبرد.'], s: ['Tap a mug, or keep scrolling to step inside the heat.', 'اضغط على كوب، أو تابع التمرير لتدخل إلى الحرارة.'] },
  { a: TL.descend + 0.1, b: TL.stations - 0.3, t: ['Now, step inside.', 'الآن، ادخل.'], s: ['What 1280°C does to a glaze.', 'ماذا تفعل 1280 درجة بالطلاء.'] },
];
const BG = [
  [0, '#FCF1EC', '#F3D7DD'], [2, '#F1E8F8', '#F6D9E4'], [3.3, '#FCF5EC', '#F4E0D3'], [4.6, '#FBF3EA', '#F3E2D6'], [10.8, '#2a1d1c', '#120c0b'], [11.5, '#EEE8F7', '#DDE8F4'], [13.3, '#F6EEE6', '#EBDDD2'], [60, '#F6EEE6', '#EBDDD2'],
];
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
function bgAt(T) {
  let i = 0; while (i < BG.length - 2 && T > BG[i + 1][0]) i++;
  const [pa, a1, a2] = BG[i], [pb, b1, b2] = BG[i + 1];
  const t = Math.min(1, Math.max(0, (T - pa) / (pb - pa)));
  const m = (x, y) => { const A = hexToRgb(x), B = hexToRgb(y); return `rgb(${A.map((v, k) => Math.round(v + (B[k] - v) * t)).join(',')})`; };
  return [m(a1, b1), m(a2, b2)];
}
function grainURL() {
  const c = document.createElement('canvas'); c.width = c.height = 160;
  const g = c.getContext('2d'); const d = g.createImageData(160, 160);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 26; }
  g.putImageData(d, 0, 0);
  return c.toDataURL();
}
function useLoop(fn) {
  const f = useRef(fn); f.current = fn;
  useEffect(() => { let r; const l = () => { f.current(); r = requestAnimationFrame(l); }; l(); return () => cancelAnimationFrame(r); }, []);
}

function Story() {
  const R = (n) => useRef(n);
  const bg = R(), bar = R(), caps = useRef([]),
    kcaps = useRef([]), photosBox = R(), photos = useRef([]), pcaps = useRef([]), stations = useRef([]), load = R(), loadBar = R(), toStore = R(), wash = R(), skip = R();
  const grain = useMemo(grainURL, []);
  const [added, setAdded] = useState({});
  const lastT = useRef(performance.now());
  useLoop(() => {
    const now = performance.now(), dt = Math.min(0.05, (now - lastT.current) / 1000); lastT.current = now;
    live.T += (live.targetT - live.T) * (1 - Math.exp(-dt * 6));
    if (Math.abs(live.targetT - live.T) < 0.0005) live.T = live.targetT;
    const T = live.T;
    const shopEl = document.getElementById('shop');
    document.documentElement.classList.toggle('navsolid', !!shopEl && window.scrollY >= shopEl.offsetTop - 40 && shopEl.classList.contains('grid'));
    const [c1, c2] = bgAt(T);
    bg.current.style.background = `radial-gradient(120% 80% at 50% 12%, ${c1} 0%, ${c2} 100%)`;
    bar.current.style.transform = `scaleX(${Math.min(1, T / TL.end)})`;

    caps.current.forEach((el, i) => { if (!el) return; const o = band(T, CAPS[i].a, CAPS[i].b, 0.12); el.style.opacity = o; el.style.transform = `translate3d(0,${((1 - o) * 14).toFixed(1)}px,0)`; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; });

    // photographs
    const inPhotos = T > TL.mugEnd - 0.2 && T < TL.kiln + 0.4;
    photosBox.current.style.display = inPhotos ? 'block' : 'none';
    if (inPhotos) {
      const reveal = ss(TL.mugEnd, TL.clay[0] + 0.05, T);
      photosBox.current.style.clipPath = `circle(${(reveal * 120).toFixed(2)}% at 50% 46%)`;
      photosBox.current.style.opacity = 1 - ss(TL.kiln - 0.25, TL.kiln + 0.25, T);
      PHOTOS.forEach((p, i) => {
        const next = PHOTOS[i + 1]?.s ?? TL.kiln + 1;
        const o = (i === 0 ? 1 : ss(p.s - 0.28, p.s + 0.02, T)) * (i === PHOTOS.length - 1 ? 1 : 1 - ss(next - 0.28, next + 0.02, T));
        const local = Math.min(1, Math.max(0, (T - p.s + 0.3) / (next - p.s + 0.3)));
        const el = photos.current[i];
        el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
        const zoom = i === PHOTOS.length - 1 ? 1.04 + ss(TL.kiln - 0.6, TL.kiln + 0.2, T) * 0.4 : 1.14 - local * 0.1;
        el.style.transform = `scale(${zoom.toFixed(4)}) translate3d(0, ${((local - 0.5) * -2).toFixed(2)}%, 0)`;
        const ce = pcaps.current[i]; const co = Math.min(ss(p.s - 0.05, p.s + 0.12, T), 1 - ss(next - 0.3, next - 0.12, T));
        ce.style.opacity = co; ce.style.transform = `translate3d(0,${(1 - co) * 18}px,0)`;
      });
    }
    kcaps.current.forEach((el, i) => { const o = band(T, KCAPS[i].a, KCAPS[i].b, 0.12); el.style.opacity = o; el.style.visibility = o > 0.01 ? 'visible' : 'hidden'; el.style.transform = `translate(-50%, -50%) translateY(${((1 - o) * 14).toFixed(1)}px)`; });

    // walking the kiln
    const fs = (T - TL.stations) / TL.step;
    const inWalk = ss(TL.stations - 0.6, TL.stations, T) * (1 - ss(TL.end, TL.end + 0.5, T));
    if (inWalk > 0) {
      const i0 = Math.max(0, Math.min(KILN_MUGS.length - 1, Math.floor(fs))), i1 = Math.min(KILN_MUGS.length - 1, i0 + 1);
      const k = ss(0.62, 1, Math.max(0, fs - i0));
      const A = hexToRgb(KILN_MUGS[i0].bg), B = hexToRgb(KILN_MUGS[i1].bg);
      wash.current.style.background = `rgb(${A.map((v, j) => Math.round(v + (B[j] - v) * k)).join(',')})`;
    }
    wash.current.style.opacity = (inWalk * 0.32).toFixed(3);
    toStore.current.style.opacity = (ss(TL.stations - 0.3, TL.stations + 0.2, T) * (1 - ss(TL.end, TL.end + 0.45, T))).toFixed(3);
    { const so = 1 - ss(TL.stations - 0.9, TL.stations - 0.3, T); skip.current.style.opacity = so.toFixed(3); skip.current.style.pointerEvents = so > 0.5 ? 'auto' : 'none'; }
    toStore.current.style.pointerEvents = T > TL.stations - 0.2 && T < TL.end + 0.5 ? 'auto' : 'none';
    stations.current.forEach((el, i) => {
      if (!el) return;
      const d = T - stationT(i);
      // fully visible while the camera holds at this mug, gone while it walks
      const o = Math.min(ss(-0.25, -0.05, d), 1 - ss(TL.step * 0.55, TL.step * 0.7, d));
      el.style.opacity = o;
      el.style.visibility = o > 0.01 ? 'visible' : 'hidden';
      el.style.pointerEvents = o > 0.6 ? 'auto' : 'none';
      el.style.setProperty('--k', o.toFixed(3));
    });
    if (load.current) {
      const f = live.loadTotal ? live.loadDone / live.loadTotal : 0;
      loadBar.current.style.transform = `scaleX(${f})`;
      load.current.classList.toggle('is-done', live.loadTotal > 0 && (f >= 1 || T > 0.2));
    }
  });
  const add = (id) => { addToBag(id); setAdded((a) => ({ ...a, [id]: (a[id] || 0) + 1 })); };
  return (
    <>
      <div className="bg" ref={bg} />
      <div className="progress"><i ref={bar} /></div>

      <div className="caps">
        {CAPS.map((c, i) => <div className="cap" key={i} ref={(el) => (caps.current[i] = el)}><h2>{tt(c.t)}</h2><p>{tt(c.s)}</p></div>)}
      </div>

      <div className="photos" ref={photosBox} aria-hidden>
        {PHOTOS.map((p, i) => <img key={i} ref={(el) => (photos.current[i] = el)} src={p.src} alt="" draggable={false} />)}
        <div className="photos__shade" />
        <div className="photos__grain" style={{ backgroundImage: `url(${grain})` }} />
        <div className="photos__caps">
          {PHOTOS.map((p, i) => <div className="pcap" key={i} ref={(el) => (pcaps.current[i] = el)}><h2>{tt(p.t)}</h2><p>{tt(p.d)}</p></div>)}
        </div>
      </div>

      {KCAPS.map((c, i) => <div className="kcap" key={i} ref={(el) => (kcaps.current[i] = el)}><h2>{tt(c.t)}</h2><p>{tt(c.s)}</p></div>)}

      <div className="wash" ref={wash} aria-hidden />
      <div className="walk">
        {KILN_MUGS.map((p, i) => (
          <article className={'kcard kcard--chem' + (p.shop ? ' kcard--shop' : '')} key={p.id} ref={(el) => (stations.current[i] = el)} style={{ '--ink2': p.ink }}>
            <p className="kcard__artist"><b>{String(i + 1).padStart(2, '0')}</b> {p.step}</p>
            <p className="kcard__temp">{p.temp}<span>°C</span></p>
            <h2>{p.t}</h2>
            <p className="kcard__p">{p.p}</p>
            {p.shop ? (
              <button className="btn btn--primary kcard__go" onClick={() => live.jumpToShop && live.jumpToShop()}>
                {T('Choose yours', 'اختر كوبك')} <span aria-hidden>{T('→', '←')}</span>
              </button>
            ) : (
              <dl className="kcard__facts">
                {p.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
            )}
          </article>
        ))}
      </div>
      <button className="skip" ref={skip} onClick={() => live.jumpToShop && live.jumpToShop()}>{T('Skip to the shop', 'انتقل إلى المتجر')} <span aria-hidden>↓</span></button>
      <button className="tostore" aria-label={T('Scroll down to the store', 'انزل إلى المتجر')} ref={toStore} onClick={() => document.getElementById('shop')?.scrollIntoView({ behavior: 'smooth' })}>
        <i aria-hidden><svg viewBox="0 0 24 40"><path d="M12 2v32M3 25l9 10 9-10" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg></i>
      </button>
      <div className="loader" ref={load}><span>{T('Throwing the first mugs', 'نصنع أول الأكواب')}</span><b><i ref={loadBar} /></b></div>
    </>
  );
}

export default function Home() {
  const spacer = useRef();
  const [render3D, setRender3D] = useState(!live.storyDone);
  // once the shop has been reached, the story folds away so scrolling up stops at the shop
  const [done, setDone] = useState(!!live.storyDone);
  const keep = useRef(0);
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('storydone', done);
    if (done && keep.current >= 0) { window.scrollTo(0, keep.current); keep.current = -1; }
  }, [done]);
  useEffect(() => {
    live.jumpToShop = () => {
      if (live.storyDone) { window.scrollTo(0, 0); return; }
      live.storyDone = true; live.T = live.targetT = TL.end + 1; keep.current = 0;
      setRender3D(false); setDone(true);
    };
    live.replayStory = () => { live.storyDone = false; keep.current = -1; setDone(false); setRender3D(true); requestAnimationFrame(() => { window.scrollTo(0, 0); live.T = live.targetT = 0; }); };
    return () => { live.replayStory = null; live.jumpToShop = null; document.documentElement.classList.remove('storydone'); };
  }, []);

  useEffect(() => {
    if (done) {
      document.documentElement.classList.add('navsolid');
      if (live.toShop) { live.toShop = false; window.scrollTo(0, 0); }
      else if (live.returnTo != null) { const r = live.returnTo; live.returnTo = null; requestAnimationFrame(() => window.scrollTo(0, r)); }
      return () => { live.returnTo = window.scrollY; document.documentElement.classList.remove('navsolid'); };
    }
    let on = true;
    const unit = () => spacer.current.offsetHeight / TL.total;
    const onScroll = () => {
      const shopTop = spacer.current.offsetHeight;
      if (window.scrollY >= shopTop - 1) {
        keep.current = window.scrollY - shopTop; live.storyDone = true; live.T = live.targetT = TL.end + 1;
        setRender3D(false); setDone(true); return;
      }
      // the bar turns to frosted glass as soon as the shop slides up underneath it
      document.documentElement.classList.toggle('navsolid', window.scrollY > shopTop - window.innerHeight * 0.92);
      const T = window.scrollY / unit();
      live.targetT = Math.min(T, TL.end + 0.6);
      const want = window.scrollY < spacer.current.offsetHeight && !(T > TL.clay[0] + 0.4 && T < TL.kiln - 0.45);
      if (want !== on) { on = want; setRender3D(want); }
    };
    live.goStation = (i) => window.scrollTo({ top: stationT(i) * unit(), behavior: 'smooth' });
    if (live.toShop) { live.toShop = false; requestAnimationFrame(() => { const s = document.getElementById('shop'); window.scrollTo(0, s.offsetTop); live.T = live.targetT = Math.min(TL.end + 0.6, window.scrollY / unit()); }); }
    else if (live.returnTo) { const r = live.returnTo; live.returnTo = null; requestAnimationFrame(() => { window.scrollTo(0, r); live.T = live.targetT = window.scrollY / unit(); }); }
    else { window.scrollTo(0, 0); live.T = live.targetT = 0; }
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    if (!isPhone()) document.documentElement.classList.add('snap');
    // phone: every swipe glides to the next beat of the story, then into the shop
    const BEATS = [0, 1.1, ...CAPS.map((c) => (c.a + c.b) / 2), ...PHOTOS.map((p) => p.s + 0.1), TL.kiln + 0.1, TL.descend, ...Array.from({ length: TL.count }, (_, i) => stationT(i) + 0.12)];
    const offSwipe = swipeSnap({ getPoints: () => [...BEATS.map((b) => b * unit()), spacer.current.offsetHeight], active: () => window.scrollY < spacer.current.offsetHeight - 2 });
    return () => { offSwipe(); document.documentElement.classList.remove('snap'); if (!live.storyDone) live.returnTo = window.scrollY; window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); };
  }, [done]);

  return (
    <div className="home">
      {!done && <div className="stage" style={{ visibility: render3D ? 'visible' : 'hidden' }}>
        <Canvas
          frameloop={render3D ? 'always' : 'never'}
          shadows
          dpr={[1, 2]}
          gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping, powerPreference: 'high-performance' }}
          camera={{ fov: 40, near: 0.05, far: 140, position: [0, 12, 0.05] }}
          onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        >
          <World />
        </Canvas>
      </div>}
      {!done && <Story />}
      <Header />
      {!done && <div className="spacer" ref={spacer} style={{ height: `${TL.total * 100}svh` }} aria-hidden>
        {/* gentle snap points: the page settles on each mug in the kiln */}
        {KILN_MUGS.map((m, i) => <i key={m.id} className="snap-pt" style={{ top: `${((stationT(i) + 0.12) / TL.total) * 100}%` }} />)}
      </div>}
      <Shop />
      <footer className="foot foot--kiln3">
        <figure className="k3__kiln" aria-hidden={false}>
          <img src={kilnDeep} alt={T('Inside an electric kiln: Skilled Potter mugs resting on the kiln shelf after firing, one stacked upside down to show the studio stamp on its foot', 'داخل فرن كهربائي: أكواب سكيلد بوتر على رف الفرن بعد الحرق، أحدها مقلوب ليُظهر ختم الاستوديو على قاعدته')} draggable={false} loading="lazy" />
        </figure>
        <div className="k3__panel glass">
          <div className="k3__brand">
            <p className="kfoot__k">{T('You are looking into the kiln', 'أنت تنظر إلى داخل الفرن')}</p>
            <p className="foot__word">Skilled Potter</p>
            <p className="foot__line">{T('Turn any of our mugs over and you will find this stamp, pressed into the bare clay before it ever met the fire.', 'اقلب أيّ كوب من أكوابنا وستجد هذا الختم، مضغوطًا في الطين العاري قبل أن يلقى النار.')}</p>
            <img className="k3__stamp" src={stampImg} alt={T('The Skilled Potter stamp on the foot of a mug', 'ختم سكيلد بوتر على قاعدة كوب')} />
          </div>
          <div className="k3__side">
            <form className="foot__news" onSubmit={(e) => { e.preventDefault(); e.currentTarget.classList.add('sent'); }}>
              <label htmlFor="news">{T('Hear first when a kiln is opened', 'كن أول من يعلم حين يُفتح الفرن')}</label>
              <div><input id="news" type="email" required placeholder={T('Your email', 'بريدك الإلكتروني')} /><button className="btn btn--primary">{T('Join', 'اشترك')}</button></div>
              <p className="foot__thanks">{T('Thank you. We will write when the next firing cools.', 'شكرًا لك. سنكتب إليك حين يبرد الفرن القادم.')}</p>
            </form>
            <div className="foot__cols">
              <div><h4>{T('Shop', 'المتجر')}</h4><button onClick={() => go('shop')}>{T('All mugs', 'كل الأكواب')}</button><button onClick={() => go('saved')}>{T('Your wishlist', 'قائمة أمنياتك')}</button><button onClick={() => go('commission')}>{T('Commission a mug', 'اطلب كوبًا خاصًا')}</button><button onClick={() => go('bag')}>{T('Gift a mug', 'أهدِ كوبًا')}</button></div>
              <div><h4>{T('Studio', 'الاستوديو')}</h4><span>{T('Our makers', 'صنّاعنا')}</span><span>{T('How we fire', 'كيف نحرق الفخار')}</span><span>{T('Journal', 'المدوّنة')}</span><button onClick={() => live.replayStory && live.replayStory()}>{T('Watch the story again', 'شاهد الحكاية من جديد')}</button></div>
              <div><h4>{T('Help', 'المساعدة')}</h4><button onClick={() => go('policies-delivery')}>{T('Delivery', 'التوصيل')}</button><button onClick={() => go('policies-returns')}>{T('Returns and breakage', 'الإرجاع والكسر')}</button><button onClick={() => go('policies-gifts')}>{T('Gifts', 'الهدايا')}</button><button onClick={() => go('policies-care')}>{T('Caring for your mug', 'العناية بكوبك')}</button><button onClick={() => go('policies')}>{T('All policies', 'كل السياسات')}</button></div>
            </div>
          </div>
          <div className="k3__base">
            <p>{T('© 2026 Skilled Potter, Dubai', '© 2026 سكيلد بوتر، دبي')}</p>
            <p className="foot__pay" aria-label={T('We accept', 'نقبل')}><span>Visa</span><span>Mastercard</span><span>Amex</span><span>Apple Pay</span><span>QR</span></p>
            <p className="k3__note">{T('Concept preview. Sample product photography; studio photographs from Pexels.', 'نسخة تجريبية للعرض. صور المنتجات للعرض فقط، وصور الاستوديو من Pexels.')}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
