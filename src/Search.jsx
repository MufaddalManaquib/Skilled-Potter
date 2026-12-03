import React, { useEffect, useMemo, useRef, useState } from 'react';
import { search, SUGGEST } from './search.js';
import { addToBag, useStore, set, live } from './store.js';
import { CATEGORIES } from './collection.js';
import { T, aed } from './i18n.js';
import { go } from './App.jsx';

const catName = (id) => CATEGORIES.find((c) => c.id === id)?.name || '';

function Result({ p, onOpen }) {
  const qty = useStore((s) => s.bag.find((b) => b.id === p.id)?.qty || 0);
  return (
    <li className="sr">
      <button className="sr__img" style={{ '--t': p.bg }} onClick={onOpen} aria-label={T(`Look closer at ${p.name}`, `انظر إلى ${p.name} عن قرب`)}><img src={p.src} alt="" /></button>
      <div className="sr__body">
        <p className="sr__cat">{catName(p.cat)}</p>
        <h3>{p.name}</h3>
        <p className="sr__line">{p.glaze} · {p.size}</p>
        <div className="sr__buy">
          <b>{aed(p.price)}</b>
          <button className="sr__add" onClick={() => addToBag(p.id)} disabled={!!p.soldOut}>{p.soldOut ? T('Gone home', 'وجد بيته') : qty ? T('In your bag', 'في حقيبتك') : T('Add to bag', 'أضف إلى الحقيبة')}</button>
        </div>
      </div>
    </li>
  );
}

export default function Search() {
  const open = useStore((s) => s.searchOpen);
  const [q, setQ] = useState('');
  const input = useRef();
  useEffect(() => {
    if (!open) return;
    setTimeout(() => input.current?.focus(), 60);
    const esc = (e) => e.key === 'Escape' && set({ searchOpen: false });
    window.addEventListener('keydown', esc);
    document.documentElement.classList.add('locked');
    return () => { window.removeEventListener('keydown', esc); document.documentElement.classList.remove('locked'); };
  }, [open]);
  const { results, strong } = useMemo(() => (q.trim() ? search(q) : { results: [], strong: true }), [q]);
  if (!open) return null;
  const close = () => set({ searchOpen: false });
  const openMug = (id) => { close(); go('mug-' + id); };
  const commission = () => { live.commissionIdea = q.trim(); close(); go('commission'); };
  return (
    <div className="search" role="dialog" aria-modal="true" aria-label={T('Search the collection', 'ابحث في المجموعة')}>
      <div className="search__bar">
        <svg viewBox="0 0 24 24" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} placeholder={T('Try ‘octopus’, ‘blue’ or ‘under 450’', 'جرّب «أخطبوط» أو «أزرق» أو «أقل من 450»')} aria-label={T('Search mugs', 'ابحث عن أكواب')} />
        <button className="search__close" onClick={close} aria-label={T('Close search', 'إغلاق البحث')}>{T('Close', 'إغلاق')}</button>
      </div>
      <div className="search__body">
        {!q.trim() && (
          <div className="search__start">
            <p className="kicker">{T('Looking for something?', 'تبحث عن شيء ما؟')}</p>
            <div className="search__sugs">{SUGGEST().map((s) => <button key={s} onClick={() => setQ(s)}>{s}</button>)}</div>
          </div>
        )}
        {q.trim() && results.length > 0 && (
          <>
            <p className="search__count">{strong ? T(`${results.length} ${results.length === 1 ? 'mug' : 'mugs'} for “${q.trim()}”`, `${results.length} من الأكواب لـ«${q.trim()}»`) : T(`Nothing exactly like “${q.trim()}”. These are the closest.`, `لا شيء يطابق «${q.trim()}» تمامًا. هذه الأقرب.`)}</p>
            <ul className="search__res">{results.map((p) => <Result key={p.id} p={p} onOpen={() => openMug(p.id)} />)}</ul>
            {strong && <button className="search__more" onClick={commission}>{T('Not quite what you’re picturing? Have a potter make it', 'ليس تمامًا ما تتخيّله؟ دع خزّافًا يصنعه لك')} <span aria-hidden>{T('→', '←')}</span></button>}
          </>
        )}
        {q.trim() && (!strong || results.length === 0) && (
          <aside className="search__make">
            <p className="kicker">{results.length ? T('Not quite it?', 'ليس تمامًا؟') : T('We don’t have that one yet.', 'ليس لدينا هذا بعد.')}</p>
            <h3>{T('Have a potter make it for you.', 'دع خزّافًا يصنعه لك.')}</h3>
            <p>{T('Choose the shape, glaze and details. We send you a hand-drawn sketch for AED 25, and that AED 25 comes off the price if you go ahead.', 'اختر الشكل والطلاء والتفاصيل. نرسل لك رسمًا باليد مقابل 25 درهمًا، وتُخصم من السعر إن أكملت الطلب.')}</p>
            <button className="btn btn--primary" onClick={commission}>{T('Commission a mug', 'اطلب كوبًا خاصًا')}</button>
          </aside>
        )}
      </div>
    </div>
  );
}
