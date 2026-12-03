import React, { useEffect, useState } from 'react';
import Home from './Home.jsx';
import Bag from './Bag.jsx';
import Wordmark from './Wordmark.jsx';
import { Gateway, Paid } from './Checkout.jsx';
import Commission from './Commission.jsx';
import Mug from './Mug.jsx';
import Policies from './Policies.jsx';
import Search from './Search.jsx';
import Saved from './Saved.jsx';
import { useStore, live, set, state } from './store.js';
import { T, tt, isAr, applyDir } from './i18n.js';
import { applyCollectionLang } from './collection.js';
import { applyWalkLang } from './walk.js';

export function setLang(lang) {
  applyCollectionLang(lang); applyWalkLang(lang);
  set({ lang });
  applyDir();
}
applyCollectionLang(state.lang); applyWalkLang(state.lang); applyDir();

function useRoute() {
  const get = () => (window.location.hash.startsWith('#mug-') ? 'mug:' + window.location.hash.slice(5) : window.location.hash.startsWith('#policies') ? 'policies:' + window.location.hash.slice(10) : { '#bag': 'bag', '#pay': 'pay', '#paid': 'paid', '#commission': 'commission', '#saved': 'saved' }[window.location.hash] || 'home');
  const [r, setR] = useState(get);
  useEffect(() => {
    const on = (e) => { live.prevHash = e && e.oldURL ? (e.oldURL.split('#')[1] || 'home') : null; setR(get()); };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return r;
}

export function go(route) {
  if (route === 'shop') {
    // straight to the shop: the story folds away rather than playing at full speed
    if (!window.location.hash || window.location.hash === '#home') {
      if (live.jumpToShop) live.jumpToShop();
      return;
    }
    live.storyDone = true; live.toShop = true;
    window.location.hash = 'home';
    return;
  }
  window.location.hash = route;
}

const NEWS = [['Free insured delivery across the UAE', 'توصيل مجاني ومؤمَّن في جميع أنحاء الإمارات'], ['Every piece is one of a kind', 'كل قطعة فريدة لا تتكرّر'], ['Packed by hand in paper and kraft', 'تُغلَّف يدويًا بالورق والكرتون']];
function Announce() {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((n) => (n + 1) % NEWS.length), 4200); return () => clearInterval(t); }, []);
  return <div className="news" aria-live="polite"><span key={i}>{tt(NEWS[i])}</span></div>;
}

export function Header({ onBag, solid }) {
  const count = useStore((s) => s.bag.reduce((n, b) => n + b.qty, 0));
  const nSaved = useStore((s) => s.saved.length);
  const onSaved = window.location.hash === '#saved';
  return (
    <header className={'hdr' + (solid ? ' hdr--solid' : '')}>
      <Announce />
      <div className="hdr__bar">
        <div className="hdr__left">
        <button className="hdr__link" onClick={() => go('shop')}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 7h16M4 12h16M4 17h10" /></svg>
          <span>{T('Shop', 'المتجر')}</span>
        </button>
        <button className="hdr__lang" onClick={() => setLang(isAr() ? 'en' : 'ar')} aria-label={T('اقرأ بالعربية', 'Read in English')} lang={isAr() ? 'en' : 'ar'}>{isAr() ? 'EN' : 'ع'}</button>
        </div>
        <button className="logo" onClick={() => { if (!window.location.hash || window.location.hash === '#home') window.scrollTo({ top: 0, behavior: 'smooth' }); else go('home'); }} aria-label={T('Skilled Potter home', 'الصفحة الرئيسية لسكيلد بوتر')}>
          <Wordmark still={solid} />
        </button>
        <div className="hdr__right">
        <button className="hdr__search" onClick={() => set({ searchOpen: true })} aria-label={T('Search the collection', 'ابحث في المجموعة')}>
          <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        </button>
        <button className={'wishbtn' + (onSaved ? ' on' : '')} onClick={() => go('saved')} aria-label={T(`Wishlist, ${nSaved} saved`, `قائمة الأمنيات، ${nSaved} محفوظة`)} aria-current={onSaved ? 'page' : undefined}>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
          {nSaved > 0 && <b className="bagbtn__n" key={nSaved}>{nSaved}</b>}
        </button>
        <button className="bagbtn" onClick={onBag || (() => go('bag'))} aria-label={T(`Bag, ${count} items`, `الحقيبة، ${count} قطع`)}>
          <span>{T('Bag', 'الحقيبة')}</span>
          <svg viewBox="0 0 24 24" aria-hidden><path d="M5.5 8h13l-1.1 11.1a2 2 0 0 1-2 1.9H8.6a2 2 0 0 1-2-1.9L5.5 8Z" /><path d="M9 10V7a3 3 0 0 1 6 0v3" /></svg>
          {count > 0 && <b className="bagbtn__n" key={count}>{count}</b>}
        </button>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const lang = useStore((s) => s.lang);
  return <Routes key={lang} />;
}
function Routes() {
  const route = useRoute();
  useEffect(() => { if (route !== 'home') window.scrollTo(0, 0); document.documentElement.classList.toggle('navsolid', route !== 'home'); }, [route]);
  const page = route === 'pay' ? <Gateway /> : route === 'paid' ? <Paid /> : route === 'commission' ? <Commission /> : route.startsWith('mug:') ? <Mug id={route.slice(4)} /> : route.startsWith('policies:') ? <Policies section={route.slice(9)} /> : route === 'bag' ? <Bag /> : route === 'saved' ? <Saved /> : <Home />;
  return <>{page}<Search /></>;
}
