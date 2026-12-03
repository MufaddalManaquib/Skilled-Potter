import React, { useEffect, useState } from 'react';
import { Header, go } from './App.jsx';
import { useStore, set } from './store.js';
import { mugById } from './collection.js';
import Packing from './Packing.jsx';
import { MugPreview, SKETCH_FEE } from './Commission.jsx';
import { arrival } from './notes.js';
import { T, aed } from './i18n.js';
import { emName } from './Bag.jsx';

// A stand-in for the payment provider's hosted page. Card details are never collected here:
// once a gateway is chosen, its secure form replaces the placeholder below.
function QR() {
  const cells = [];
  const R = (i) => (Math.sin(i * 12.9898) * 43758.5453) % 1;
  for (let y = 0; y < 25; y++) for (let x = 0; x < 25; x++) {
    const finder = (x < 7 && y < 7) || (x > 17 && y < 7) || (x < 7 && y > 17);
    if (finder) continue;
    if (Math.abs(R(y * 25 + x)) > 0.52) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />);
  }
  const F = ({ x, y }) => <g transform={`translate(${x} ${y})`}><rect width="7" height="7" /><rect x="1" y="1" width="5" height="5" fill="#fff" /><rect x="2" y="2" width="3" height="3" /></g>;
  return <svg viewBox="-2 -2 29 29" className="qr" aria-label={T('Sample QR code', 'رمز QR تجريبي')}><rect x="-2" y="-2" width="29" height="29" fill="#fff" /><g fill="#2B201A">{cells}<F x={0} y={0} /><F x={18} y={0} /><F x={0} y={18} /></g></svg>;
}

export function Gateway() {
  const order = useStore((s) => s.order);
  const [tab, setTab] = useState(order?.method === 'qr' ? 'qr' : 'card');
  if (!order) return <div className="gw"><div className="gw__card"><p>{T('No payment in progress.', 'لا توجد عملية دفع جارية.')}</p><button className="btn btn--primary" onClick={() => go('shop')}>{T('Back to the collection', 'العودة إلى المجموعة')}</button></div></div>;
  const succeed = () => { set(order.kind === 'sketch' ? { order: { ...order, paid: true } } : { order: { ...order, paid: true }, bag: [] }); go('paid'); };
  return (
    <div className="gw">
      <div className="gw__card">
        <p className="gw__lock"><svg viewBox="0 0 24 24" aria-hidden><rect x="5" y="10" width="14" height="10" rx="2" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg> {T('Secure checkout', 'دفع آمن')}</p>
        <div className="gw__merchant"><span>{order.kind === 'sketch' ? T('Sketch deposit · Skilled Potter', 'رسوم الرسم · سكيلد بوتر') : T('Pay Skilled Potter', 'الدفع لسكيلد بوتر')}</span><b>{aed(order.total)}</b><small>{T('Order', 'الطلب')} {order.n}</small></div>
        <div className="gw__tabs" role="tablist">
          {[['card', T('Card', 'بطاقة')], ['qr', T('QR code', 'رمز QR')], ['wallet', T('Wallet', 'محفظة')]].map(([id, t]) => <button key={id} role="tab" aria-selected={tab === id} className={tab === id ? 'on' : ''} onClick={() => setTab(id)}>{t}</button>)}
        </div>
        {tab === 'card' && (
          <div className="gw__pane">
            <div className="gw__cardart"><span>Skilled Potter</span><i /><b>•••• •••• •••• ••••</b><small>Visa · Mastercard · Amex</small></div>
            <div className="gw__ph">{T("The payment partner's secure card form will appear here once the gateway is connected. Credit and debit cards will be accepted.", 'سيظهر هنا نموذج البطاقة الآمن لشريك الدفع بعد ربط البوابة. ستُقبل بطاقات الائتمان والخصم.')}</div>
          </div>
        )}
        {tab === 'qr' && (
          <div className="gw__pane gw__qrpane"><QR /><p>{T(`Scan with your banking app to pay AED ${order.total}.`, `امسح الرمز بتطبيق مصرفك لدفع ${order.total} درهمًا.`)}</p><small>{T('Sample code. It will be live once the gateway is connected.', 'رمز تجريبي. سيعمل بعد ربط البوابة.')}</small></div>
        )}
        {tab === 'wallet' && <div className="gw__pane"><div className="gw__ph">{T('Apple Pay and Google Pay buttons will appear here on supported devices.', 'ستظهر هنا أزرار Apple Pay وGoogle Pay على الأجهزة الداعمة.')}</div></div>}
        <p className="gw__demo">{T('Gateway not connected yet. This is a preview, and nothing will be charged.', 'لم تُربط البوابة بعد. هذا عرض تجريبي، ولن يُخصم أي مبلغ.')}</p>
        <button className="btn btn--primary btn--wide" onClick={succeed}>{T('Simulate a successful payment', 'محاكاة دفع ناجح')}</button>
        <button className="btn btn--ghost btn--wide" onClick={() => go(order.kind === 'sketch' ? 'commission' : 'bag')}>{order.kind === 'sketch' ? T('Cancel and return to your design', 'إلغاء والعودة إلى تصميمك') : T('Cancel and return to your bag', 'إلغاء والعودة إلى حقيبتك')}</button>
      </div>
    </div>
  );
}

export function Paid() {
  const order = useStore((s) => s.order);
  const [stage, setStage] = useState(0);
  useEffect(() => { const a = setTimeout(() => setStage(1), 1300); return () => clearTimeout(a); }, []);
  if (!order || !order.paid) {
    return (
      <div className="bagpage"><Header solid /><main className="bag done"><h1>{T('Waiting for payment', 'بانتظار الدفع')}</h1><p className="lede">{T('This page opens once your payment has gone through.', 'تُفتح هذه الصفحة بعد إتمام الدفع.')}</p><button className="btn btn--primary" onClick={() => go('bag')}>{T('Go to your bag', 'اذهب إلى حقيبتك')}</button></main></div>
    );
  }
  const name = (order.f.name || '').split(' ')[0];
  if (order.kind === 'sketch') {
    return (
      <div className="bagpage paid">
        <Header solid />
        <main className="paid__main">
          <div className={'tick' + (stage ? ' small' : '')}><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg></div>
          <p className="paid__k">{T(`Sketch requested · AED ${SKETCH_FEE} paid`, `طُلب الرسم · دُفع ${SKETCH_FEE} درهمًا`)}</p>
          <h1 className={stage ? 'in' : ''}>{T(`Thank you${name ? `, ${name}` : ''}.`, `شكرًا لك${name ? ` يا ${name}` : ''}.`)}</h1>
          <div className={'paid__parcel paid__sketch' + (stage ? ' in' : '')}><MugPreview o={order.spec} /></div>
          <p className={'lede' + (stage ? ' in' : '')}>{T(`A potter will draw your mug by hand and send the sketch to ${order.f.email || 'you'} within 3 working days.`, `سيرسم خزّاف كوبك باليد ويرسل الرسم إلى ${order.f.email || 'بريدك'} خلال 3 أيام عمل.`)}</p>
          <ol className={'paid__steps' + (stage ? ' in' : '')}>
            <li><b>{T('Sketch', 'الرسم')}</b>{T('Drawn by hand, with one round of changes.', 'يُرسم باليد، مع جولة تعديل واحدة.')}</li>
            <li><b>{T('Approve', 'الاعتماد')}</b>{T(`Estimated AED ${order.est.lo}–${order.est.hi}. Your AED ${SKETCH_FEE} comes off the final price.`, `السعر التقديري ${order.est.lo}–${order.est.hi} درهمًا. وتُخصم الـ${SKETCH_FEE} درهمًا من السعر النهائي.`)}</li>
            <li><b>{T('Made', 'الصنع')}</b>{T('Thrown, glazed and fired in 4 to 6 weeks, then packed and sent.', 'يُشكَّل ويُطلى ويُحرق خلال 4 إلى 6 أسابيع، ثم يُغلَّف ويُرسل.')}</li>
          </ol>
          <dl className={'paid__sum' + (stage ? ' in' : '')}><div><dt>{T('Reference', 'الرقم المرجعي')}</dt><dd>{order.n}</dd></div></dl>
          <button className={'btn btn--primary' + (stage ? ' in' : '')} onClick={() => go('shop')}>{T('Back to the collection', 'العودة إلى المجموعة')}</button>
        </main>
      </div>
    );
  }
  const first = mugById[order.items[0]?.id];
  const lines = order.items.map((x) => ({ ...x, p: mugById[x.id] })).filter((x) => x.p);
  return (
    <div className="bagpage paid">
      <Header solid />
      <main className="paid__main">
        <div className={'tick' + (stage ? ' small' : '')}><svg viewBox="0 0 52 52"><circle cx="26" cy="26" r="24" /><path d="M15 27l7 7 15-16" /></svg></div>
        <p className="paid__k">{T(`Payment successful · AED ${order.total}`, `تمّ الدفع بنجاح · ${order.total} درهم`)}</p>
        <h1 className={stage ? 'in' : ''}>{T(`Thank you${name ? `, ${name}` : ''}.`, `شكرًا لك${name ? ` يا ${name}` : ''}.`)}</h1>
        <div className={'paid__parcel' + (stage ? ' in' : '')}>
          <Packing bare mugs={lines.map((x) => x.p)} gift={order.gift?.on ? order.gift : null} step={order.gift?.on ? 3 : 5} name={(order.to || order.f).name} address={(order.to || order.f).address} emirate={(order.to || order.f).emirate} phone={(order.to || order.f).phone} />
        </div>
        {order.gift?.on ? (
          <p className={'lede' + (stage ? ' in' : '')}>{T(`Your gift for ${order.to.name || 'them'} is wrapped, ribboned and carrying your card. It arrives ${arrival(order.to.emirate)}${order.gift.hide ? ', with no prices anywhere on it' : ''}. If it cannot be delivered, it comes back to you; if it arrives, your AED ${order.deposit} deposit is waiting as credit on your next order.`, `هديتك إلى ${order.to.name || 'المستلم'} مغلّفة ومربوطة بالشريط وتحمل بطاقتك. تصل ${arrival(order.to.emirate)}${order.gift.hide ? '، دون أي سعر عليها' : ''}. إن تعذّر تسليمها تعود إليك، وإن وصلت تنتظرك الـ${order.deposit} درهمًا رصيدًا في طلبك التالي.`)}</p>
        ) : (
          <p className={'lede' + (stage ? ' in' : '')}>{T(`Tucked in tissue, boxed, ribboned and sealed in our blush mailer. It arrives ${arrival(order.f.emirate)}, and we will write to ${order.f.email || 'you'} when it leaves the studio.`, `ملفوف بالورق الناعم، في علبته، مربوط بالشريط ومختوم في غلافنا الوردي. يصل ${arrival(order.f.emirate)}، وسنكتب إلى ${order.f.email || 'بريدك'} حين يغادر الاستوديو.`)}</p>
        )}
        <dl className={'paid__sum' + (stage ? ' in' : '')}>
          <div><dt>{T('Order', 'الطلب')}</dt><dd>{order.n}</dd></div>
          <div><dt>{lines.length > 1 ? T('Pieces', 'القطع') : T('Piece', 'القطعة')}</dt><dd>{lines.map((x) => x.p.name).join(T(', ', '، '))}</dd></div>
          <div><dt>{T('Delivering to', 'التسليم إلى')}</dt><dd>{order.gift?.on ? `${order.to.name}${T(', ', '، ')}${emName(order.to.emirate)}` : `${emName(order.f.emirate)}${T(', UAE', '، الإمارات')}`}</dd></div>
          {order.deposit > 0 && <div><dt>{T('Credit on your next order', 'رصيد على طلبك التالي')}</dt><dd>{aed(order.deposit)}</dd></div>}
        </dl>
        <button className={'btn btn--primary' + (stage ? ' in' : '')} onClick={() => go('shop')}>{T('Choose another mug', 'اختر كوبًا آخر')}</button>
      </main>
    </div>
  );
}
