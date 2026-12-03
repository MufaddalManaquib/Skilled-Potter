import React, { useLayoutEffect } from 'react';
import { Header, go } from './App.jsx';
import { T } from './i18n.js';

// Shop policies, in English and Arabic. Written for the client to review before launch.
const SECTIONS = [
  {
    id: 'delivery', icon: '🚚',
    t: ['Delivery', 'التوصيل'],
    body: [
      [
        'Delivery is free on every order within the UAE, and every parcel is insured for its full value until it is in your hands.',
        'Dubai, Sharjah and Ajman: next working day for orders placed before 2pm. Orders after 2pm leave the next day.',
        'Abu Dhabi, Umm Al Quwain, Ras Al Khaimah and Fujairah: two working days.',
        'We deliver Monday to Saturday. There are no deliveries on Sundays or UAE public holidays, and the delivery date shown at checkout already allows for this.',
        'Our courier will call or message the number you give us on the morning of delivery. If nobody is available, they try once more the next working day, then the parcel returns to the studio and we contact you to arrange a new date.',
        'We do not ship outside the UAE yet. If you would like a mug sent abroad, write to us and we will tell you what is possible.',
      ],
      [
        'التوصيل مجاني لكل الطلبات داخل الإمارات، وكل طرد مؤمَّن بقيمته الكاملة حتى يصل إلى يديك.',
        'دبي والشارقة وعجمان: في يوم العمل التالي للطلبات قبل الساعة 2 ظهرًا. أما الطلبات بعد الساعة 2 فتُشحن في اليوم التالي.',
        'أبوظبي وأم القيوين ورأس الخيمة والفجيرة: خلال يومَي عمل.',
        'نوصل من الاثنين إلى السبت. لا توصيل يوم الأحد ولا في العطلات الرسمية، وتاريخ التسليم الظاهر عند الدفع يأخذ ذلك في الحسبان.',
        'يتصل بك المندوب أو يراسلك على الرقم الذي تعطينا إياه صباح يوم التسليم. إن لم يجد أحدًا، يحاول مرة أخرى في يوم العمل التالي، ثم يعود الطرد إلى الاستوديو ونتواصل معك لتحديد موعد جديد.',
        'لا نشحن خارج الإمارات حاليًا. إن أردت إرسال كوب إلى الخارج، راسلنا وسنخبرك بما هو ممكن.',
      ],
    ],
  },
  {
    id: 'returns', icon: '↩︎',
    t: ['Returns, refunds and breakage', 'الإرجاع والاسترداد والكسر'],
    body: [
      [
        'You have 14 days from the day your order is delivered to change your mind, for any reason.',
        'Mugs must come back unused and in their gift box. Tell us through our contact page and we will collect the parcel free of charge from anywhere in the UAE.',
        'Once the mug reaches the studio and we have checked it, we refund the full price to your original payment method within 5 working days. Your bank may take a few more days to show it.',
        'Gift wrapping and the sketch fee for commissions are not refundable. Commissioned mugs, made to your own design, cannot be returned unless they arrive damaged or are not what was agreed in your approved sketch.',
        'Breakage promise: if anything arrives chipped, cracked or broken, send a photo of the mug and the box within 48 hours of delivery. We will refund you in full, or give you first choice of the next piece in the same series, whichever you prefer. You do not need to send the broken mug back.',
        'Because every piece is one of a kind, we cannot replace a mug with an identical one. A replacement is always a sibling from the same series, never a copy.',
      ],
      [
        'لديك 14 يومًا من يوم تسليم طلبك لتغيّر رأيك، لأي سبب.',
        'يجب أن تعود الأكواب دون استخدام وفي علبة الهدية. أخبرنا عبر صفحة التواصل وسنستلم الطرد مجانًا من أي مكان في الإمارات.',
        'حين يصل الكوب إلى الاستوديو ونفحصه، نعيد كامل المبلغ إلى وسيلة الدفع الأصلية خلال 5 أيام عمل. قد يحتاج مصرفك أيامًا إضافية لإظهاره.',
        'رسوم تغليف الهدايا ورسوم رسم الطلبات الخاصة غير مستردّة. والأكواب الخاصة المصنوعة حسب تصميمك لا تُرجع إلا إن وصلت تالفة أو مختلفة عمّا اتُّفق عليه في الرسم المعتمد.',
        'ضمان الكسر: إن وصل أي شيء مثلومًا أو مشقوقًا أو مكسورًا، أرسل صورة للكوب والعلبة خلال 48 ساعة من التسليم. نعيد لك المبلغ كاملًا، أو نمنحك الأولوية في القطعة التالية من السلسلة نفسها، كما تفضّل. لا داعي لإعادة الكوب المكسور.',
        'لأن كل قطعة فريدة، لا يمكننا استبدال كوب بآخر مطابق. البديل دائمًا أخت من السلسلة نفسها، لا نسخة أبدًا.',
      ],
    ],
  },
  {
    id: 'gifts', icon: '🎁',
    t: ['Gifts and the gift return deposit', 'الهدايا وتأمين إرجاع الهدية'],
    body: [
      [
        'Any order can be sent as a gift. Gift wrapping is AED 30 per order and includes patterned paper, a satin ribbon and a card with your message written by hand in the studio.',
        'If you choose to leave prices off, no prices appear on the parcel, the card or the delivery note.',
        'When you send a gift we ask for two addresses: the person receiving it, and yours, so we can bring the parcel back to you if needed.',
        'A gift return deposit of AED 50 is added to every gift order. If your gift cannot be delivered or collected after two attempts, we use the deposit to bring the parcel back to your address, and the mugs remain yours.',
        'If the gift is delivered, the AED 50 is kept as credit on your account and taken off your next order with us, with no expiry. The deposit is not paid back as cash.',
        'The person receiving a gift can return or exchange it within 14 days of delivery. Any refund goes to whoever paid, as store credit unless you ask otherwise.',
      ],
      [
        'يمكن إرسال أي طلب كهدية. تغليف الهدية بسعر 30 درهمًا لكل طلب، ويشمل ورقًا مزخرفًا وشريطًا من الساتان وبطاقة تُكتب رسالتك عليها باليد في الاستوديو.',
        'إن اخترت إخفاء الأسعار، فلن يظهر أي سعر على الطرد أو البطاقة أو إيصال التسليم.',
        'حين ترسل هدية نطلب عنوانين: عنوان من سيستلمها، وعنوانك، لنعيد الطرد إليك عند الحاجة.',
        'يُضاف تأمين إرجاع الهدية بقيمة 50 درهمًا إلى كل طلب هدية. إن تعذّر تسليم الهدية أو استلامها بعد محاولتين، نستخدم التأمين لإعادة الطرد إلى عنوانك، وتبقى الأكواب ملكك.',
        'إن وصلت الهدية، تبقى الـ50 درهمًا رصيدًا في حسابك وتُخصم من طلبك التالي لدينا، دون تاريخ انتهاء. ولا يُعاد التأمين نقدًا.',
        'يمكن لمن يستلم الهدية إرجاعها أو استبدالها خلال 14 يومًا من التسليم. ويعود أي مبلغ إلى من دفع، كرصيد في المتجر ما لم تطلب غير ذلك.',
      ],
    ],
  },
  {
    id: 'commissions', icon: '✏︎',
    t: ['Commissions and sketches', 'الطلبات الخاصة والرسومات'],
    body: [
      [
        'You can commission a mug designed around your own idea. A potter draws it by hand for a sketch fee of AED 25.',
        'Your sketch arrives by email within 3 working days and includes one round of changes. Further rounds are AED 25 each.',
        'The price shown while you design is an estimate. The final price is confirmed with your sketch and does not change once you approve it.',
        'When you approve and pay for the mug, the AED 25 sketch fee is taken off the final price. If you decide not to go ahead, the sketch fee is not refunded, and the sketch is yours to keep.',
        'Commissioned mugs take 4 to 6 weeks to make, glaze and fire. Because glaze moves in the kiln, colours and details may vary a little from the sketch. That is part of what makes it handmade.',
      ],
      [
        'يمكنك طلب كوب مصمَّم حول فكرتك الخاصة. يرسمه لك خزّاف باليد مقابل رسوم رسم قدرها 25 درهمًا.',
        'يصلك الرسم بالبريد الإلكتروني خلال 3 أيام عمل، ويشمل جولة تعديل واحدة. وكل جولة إضافية بـ25 درهمًا.',
        'السعر الظاهر أثناء التصميم تقديري. يُؤكَّد السعر النهائي مع الرسم ولا يتغيّر بعد اعتمادك له.',
        'حين تعتمد الكوب وتدفع ثمنه، تُخصم رسوم الرسم البالغة 25 درهمًا من السعر النهائي. وإن قرّرت عدم المتابعة، فلا تُسترد رسوم الرسم، ويبقى الرسم لك.',
        'تحتاج الأكواب الخاصة من 4 إلى 6 أسابيع للتشكيل والطلاء والحرق. ولأن الطلاء يتحرّك في الفرن، قد تختلف الألوان والتفاصيل قليلًا عن الرسم. وهذا جزء مما يجعلها يدوية الصنع.',
      ],
    ],
  },
  {
    id: 'payments', icon: '💳',
    t: ['Payments, prices and VAT', 'الدفع والأسعار وضريبة القيمة المضافة'],
    body: [
      [
        'All prices are in UAE dirhams and include 5% VAT. Your receipt shows the VAT amount separately.',
        'We accept Visa, Mastercard and American Express credit and debit cards, Apple Pay and Google Pay, and QR payment from UAE banking apps.',
        'Payments are handled by our payment partner on their secure page. Skilled Potter never sees or stores your card number.',
        'Your card is charged when you place your order. Each piece is reserved for you only once payment goes through, because there is only one of it.',
      ],
      [
        'جميع الأسعار بالدرهم الإماراتي وتشمل ضريبة القيمة المضافة بنسبة 5%. ويُظهر إيصالك قيمة الضريبة منفصلة.',
        'نقبل بطاقات فيزا وماستركارد وأمريكان إكسبريس الائتمانية والمدينة، وApple Pay وGoogle Pay، والدفع عبر رمز QR من تطبيقات المصارف الإماراتية.',
        'يتولّى شريك الدفع لدينا عمليات الدفع على صفحته الآمنة. لا ترى سكيلد بوتر رقم بطاقتك ولا تحفظه أبدًا.',
        'يُخصم المبلغ من بطاقتك عند تقديم الطلب. ولا تُحجز القطعة لك إلا بعد نجاح الدفع، لأنها قطعة واحدة فقط.',
      ],
    ],
  },
  {
    id: 'care', icon: '☕︎',
    t: ['Caring for your mug', 'العناية بكوبك'],
    body: [
      [
        'Unless the listing says otherwise, our mugs are safe in the dishwasher and microwave. Pieces with gold or lustre are hand wash only and must never go in the microwave.',
        'Hand washing with a soft sponge keeps glazes bright for longer. Avoid scouring pads.',
        'Avoid sudden changes in temperature, such as pouring boiling water into a mug straight from the fridge.',
        'The bare clay foot is left unglazed on purpose. It can be wiped clean and should be dried before the mug is put away.',
        'Small speckles, pinholes and variations in glaze are part of handmade stoneware and are not faults.',
      ],
      [
        'ما لم يُذكر خلاف ذلك في صفحة المنتج، فأكوابنا آمنة في غسّالة الصحون والميكروويف. أما القطع المزيّنة بالذهب أو اللمعان فتُغسل يدويًا فقط ولا توضع في الميكروويف أبدًا.',
        'الغسيل اليدوي بإسفنجة ناعمة يحفظ لمعان الطلاء أطول. وتجنّب الليف الخشن.',
        'تجنّب التغيّرات المفاجئة في الحرارة، كصبّ الماء المغلي في كوب خرج للتوّ من الثلاجة.',
        'القاعدة الطينية العارية تُترك دون طلاء عمدًا. يمكن مسحها، ويجب تجفيفها قبل حفظ الكوب.',
        'النقاط الصغيرة والثقوب الدقيقة واختلافات الطلاء جزء من الفخار اليدوي، وليست عيوبًا.',
      ],
    ],
  },
  {
    id: 'privacy', icon: '🔒',
    t: ['Your information', 'معلوماتك'],
    body: [
      [
        'We use your name, address, email and phone number only to deliver your order, keep you updated about it, and handle returns.',
        'If you send a gift, we use the recipient’s details only to deliver it.',
        'We only send you news from the studio if you sign up for it, and every email has a one-click way to stop.',
        'We never sell your details. We share them only with our courier and payment partner, and only what they need to do their job.',
        'You can ask us to see, correct or delete the information we hold about you at any time.',
      ],
      [
        'نستخدم اسمك وعنوانك وبريدك ورقم هاتفك فقط لتوصيل طلبك وإبلاغك بمستجدّاته والتعامل مع الإرجاع.',
        'إن أرسلت هدية، نستخدم بيانات المستلم فقط لتوصيلها.',
        'لا نرسل لك أخبار الاستوديو إلا إن اشتركت فيها، وفي كل رسالة طريقة بضغطة واحدة لإيقافها.',
        'لا نبيع بياناتك أبدًا. نشاركها فقط مع شركة التوصيل وشريك الدفع، وبقدر ما يحتاجان لأداء عملهما.',
        'يمكنك أن تطلب منّا في أي وقت الاطلاع على معلوماتك أو تصحيحها أو حذفها.',
      ],
    ],
  },
];

export default function Policies({ section }) {
  useLayoutEffect(() => {
    const el = section && document.getElementById('pol-' + section);
    if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 150);
    else window.scrollTo(0, 0);
  }, [section]);
  return (
    <div className="bagpage policies">
      <Header solid />
      <main className="pol">
        <button className="crumb" onClick={() => go('shop')}>{T('‹ Back to the collection', '› العودة إلى المجموعة')}</button>
        <header className="pol__intro">
          <p className="kicker">{T('The small print, written plainly', 'التفاصيل، بكلمات بسيطة')}</p>
          <h1>{T('How we look after you.', 'كيف نهتمّ بك.')}</h1>
          <p className="lede">{T('Delivery, returns, gifts and everything in between. Last updated 3 December 2026.', 'التوصيل والإرجاع والهدايا وكل ما بينها. آخر تحديث في 3 ديسمبر 2026.')}</p>
        </header>
        <nav className="pol__nav" aria-label={T('Policies', 'السياسات')}>
          {SECTIONS.map((s) => <button key={s.id} onClick={() => document.getElementById('pol-' + s.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}><span aria-hidden>{s.icon}</span>{T(...s.t)}</button>)}
        </nav>
        {SECTIONS.map((s) => (
          <section className="pol__sec" id={'pol-' + s.id} key={s.id}>
            <h2><span aria-hidden>{s.icon}</span>{T(...s.t)}</h2>
            <ul>{T(...s.body).map((p, i) => <li key={i}>{p}</li>)}</ul>
          </section>
        ))}
        <p className="pol__note">{T('Questions about any of this? Write to us through the contact page and a real person in the studio will reply within one working day.', 'لديك سؤال عن أيّ من هذا؟ راسلنا عبر صفحة التواصل وسيردّ عليك شخص حقيقي من الاستوديو خلال يوم عمل واحد.')}</p>
      </main>
    </div>
  );
}
