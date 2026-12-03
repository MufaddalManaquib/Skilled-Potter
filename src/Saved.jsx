import React from 'react';
import { Header, go } from './App.jsx';
import { useStore, toggleSaved, addToBag } from './store.js';
import { mugById } from './collection.js';
import { T, aed } from './i18n.js';

function Card({ m }) {
  const inBag = useStore((s) => !!s.bag.find((b) => b.id === m.id));
  return (
    <article className="wl__card glass" style={{ '--t': m.bg }}>
      <button className="wl__img" onClick={() => go('mug-' + m.id)} aria-label={T(`Look closer at ${m.name}`, `انظر عن قرب إلى ${m.name}`)}>
        <img src={m.src} alt="" loading="lazy" />
        {m.soldOut && <em className="glass-pill">{T('Gone home', 'وجد بيته')}</em>}
      </button>
      <button className="wl__x" onClick={() => toggleSaved(m.id)} aria-label={T(`Remove ${m.name} from your wishlist`, `أزل ${m.name} من قائمة أمنياتك`)}>
        <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
      </button>
      <div className="wl__body">
        <p className="wl__maker">{m.artist}</p>
        <h2>{m.name}</h2>
        <p className="wl__line">{m.line}</p>
        {m.soldOut ? (
          <button className="btn btn--ghost" onClick={() => go('mug-' + m.id)}>{T('See when the next one is ready', 'اعرف متى تجهز القطعة التالية')}</button>
        ) : (
          <div className="wl__buy">
            <span className="wl__price">{aed(m.price)}</span>
            <button className={'btn btn--primary btn--bouncy' + (inBag ? ' is-in' : '')} onClick={() => (inBag ? go('bag') : addToBag(m.id))}>{inBag ? T('In your bag', 'في حقيبتك') : T('Add to bag', 'أضف إلى الحقيبة')}</button>
          </div>
        )}
      </div>
    </article>
  );
}

export default function Saved() {
  const ids = useStore((s) => s.saved);
  const mugs = ids.map((id) => mugById[id]).filter(Boolean);
  const total = mugs.filter((m) => !m.soldOut).reduce((n, m) => n + m.price, 0);
  return (
    <div className="bagpage wlpage">
      <Header solid />
      <main className="wl">
        <header className="wl__head">
          <p className="kicker">{T('Your wishlist', 'قائمة أمنياتك')}</p>
          <h1>{mugs.length ? T(`${mugs.length} ${mugs.length === 1 ? 'piece' : 'pieces'} you have your eye on`, `${mugs.length} ${mugs.length === 1 ? 'قطعة' : 'قطع'} لفتت نظرك`) : T('Nothing saved yet', 'لا شيء محفوظ بعد')}</h1>
          <p className="wl__sub">{mugs.length
            ? T('Each one is the only one. Saving a piece does not hold it, so if you love it, do not wait too long.', 'كل قطعة هي الوحيدة. الحفظ لا يحجزها، فإن أحببتها فلا تتأخّر كثيرًا.')
            : T('Tap the little creature on any mug to save it here. It fills with colour when it is yours to come back to.', 'اضغط على المخلوق الصغير فوق أيّ كوب لتحفظه هنا. يمتلئ باللون حين يصبح محفوظًا لك.')}</p>
          {mugs.length > 0 && total > 0 && <p className="wl__total">{T(`Everything still available: ${aed(total)}`, `كل المتاح منها: ${aed(total)}`)}</p>}
        </header>
        {mugs.length ? (
          <div className="wl__grid">{mugs.map((m) => <Card key={m.id} m={m} />)}</div>
        ) : (
          <div className="wl__empty glass">
            <svg viewBox="0 0 24 24" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
            <button className="btn btn--primary" onClick={() => go('shop')}>{T('Browse the collection', 'تصفّح المجموعة')}</button>
          </div>
        )}
      </main>
    </div>
  );
}
