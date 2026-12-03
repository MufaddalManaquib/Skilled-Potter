// Sample notes from owners, shown only beside pieces that have already gone home.
// They are placeholders for the client preview and are labelled as such on the page.
// Replace them with real customer reviews before launch.
import { state } from './store.js';

export const NOTES = {
  dunes: { q: ['Lighter than it looks. The stripe catches the morning sun on my desk.', 'أخفّ مما يبدو. الخط يلتقط شمس الصباح على مكتبي.'], who: ['Layla H.', 'ليلى ح.'], where: ['Abu Dhabi', 'أبوظبي'], when: ['Nov 2026', 'نوفمبر 2026'], stars: 5 },
  turtlecove: { q: ['My daughter calls it the turtle cup, and nobody else is allowed to touch it.', 'ابنتي تسمّيه كوب السلحفاة، ولا يُسمح لأحد غيرها بلمسه.'], who: ['Omar K.', 'عمر ك.'], where: ['Dubai', 'دبي'], when: ['Nov 2026', 'نوفمبر 2026'], stars: 5 },
  strawberry: { q: ['The little berries on the rim are sweeter in person. It came wrapped like a present.', 'حبّات التوت الصغيرة على الحافة أجمل في الواقع. وصل مغلّفًا كهدية.'], who: ['Priya S.', 'بريا س.'], where: ['Sharjah', 'الشارقة'], when: ['Nov 2026', 'نوفمبر 2026'], stars: 5 },
  coconut: { q: ['Feels like holding a real coconut, and keeps my coffee warm far longer than I expected.', 'كأنك تمسك جوز هند حقيقيًا، ويحفظ قهوتي دافئة أطول مما توقّعت.'], who: ['Daniel R.', 'دانيال ر.'], where: ['Dubai', 'دبي'], when: ['Dec 2026', 'ديسمبر 2026'], stars: 4 },
};
export const MORE = {
  glaze: [{ q: ['You can see exactly where the glaze decided to stop. Mine has a drip I now look for every morning.', 'ترى بالضبط أين قرّر الطلاء أن يتوقّف. في كوبي قطرة أبحث عنها كل صباح.'], who: ['Hessa A.', 'حصة ع.'], where: ['Dubai', 'دبي'], when: ['Oct 2026', 'أكتوبر 2026'], stars: 5, piece: ['Oatmeal Shino, piece 3', 'شينو الشوفان، القطعة 3'] }],
  ocean: [{ q: ['Heavier and more substantial than mass-made mugs. The blue is deeper than the photos.', 'أثقل وأمتن من الأكواب المصنّعة. والأزرق أعمق مما في الصور.'], who: ['Marco T.', 'ماركو ت.'], where: ['Ras Al Khaimah', 'رأس الخيمة'], when: ['Sep 2026', 'سبتمبر 2026'], stars: 5, piece: ['Cobalt Tide, piece 8', 'مدّ الكوبالت، القطعة 8'] }],
  fruit: [{ q: ['Bought one for my mother and one for me. They are clearly sisters, but not twins, which we love.', 'اشتريت واحدًا لأمي وواحدًا لي. أختان بلا شك، لكن ليستا توأمين، وهذا ما نحبّه.'], who: ['Noor F.', 'نور ف.'], where: ['Ajman', 'عجمان'], when: ['Oct 2026', 'أكتوبر 2026'], stars: 5, piece: ['Orchard, pieces 4 and 9', 'البستان، القطعتان 4 و9'] }],
  character: [{ q: ['It makes every guest smile. Packed so carefully I almost did not want to open it.', 'يرسم الابتسامة على وجه كل ضيف. غُلّف بعناية جعلتني لا أريد فتحه.'], who: ['Sara M.', 'سارة م.'], where: ['Dubai', 'دبي'], when: ['Nov 2026', 'نوفمبر 2026'], stars: 5, piece: ['Silly Geese, piece 2', 'الإوزّ المشاغب، القطعة 2'] }],
};

const MONTHS = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
const DAYS = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], ar: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'] };
const L = () => (state.lang === 'ar' ? 'ar' : 'en');
export const fmtDate = (iso) => { const d = new Date(iso + 'T12:00:00'); return `${d.getDate()} ${MONTHS[L()][d.getMonth()]} ${d.getFullYear()}`; };

// Next working day across Dubai, Sharjah and Ajman when ordered before 2pm; two working days elsewhere. No Sunday deliveries.
export function arrival(emirate = 'Dubai', from = new Date()) {
  let days = ['Dubai', 'Sharjah', 'Ajman'].includes(emirate) ? 1 : 2;
  if (from.getHours() >= 14) days += 1;
  const d = new Date(from);
  while (days > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) days--; }
  return `${DAYS[L()][d.getDay()]} ${d.getDate()} ${MONTHS[L()][d.getMonth()]}`;
}
export const vatOf = (total) => Math.round((total * 5) / 105);

// more sample notes so every piece page has a full wall of them
const N = (q, who, where, when, stars, piece) => ({ q, who, where, when, stars, piece });
const extra = {
  glaze: [
    N(['The speckle looks like a night sky when the coffee is gone.', 'النقاط تبدو كسماء ليلية حين تنتهي القهوة.'], ['Rania B.', 'رانيا ب.'], ['Dubai', 'دبي'], ['Nov 2026', 'نوفمبر 2026'], 5, ['Ash Speckle, piece 6', 'رماد منقّط، القطعة 6']),
    N(['I compared it with the photo and mine is better. The glaze pooled in the carving.', 'قارنته بالصورة وكوبي أجمل. تجمّع الطلاء داخل النقش.'], ['James W.', 'جيمس و.'], ['Abu Dhabi', 'أبوظبي'], ['Oct 2026', 'أكتوبر 2026'], 5, ['Celadon Ridge, piece 2', 'تلال السيلادون، القطعة 2']),
    N(['Sits perfectly in two hands. My morning tea has never felt this slow.', 'يستقرّ تمامًا بين يديّ. لم يكن شاي الصباح هادئًا هكذا من قبل.'], ['Fatima A.', 'فاطمة ع.'], ['Al Ain', 'العين'], ['Sep 2026', 'سبتمبر 2026'], 5, ['Rust Break, piece 11', 'انكسار الصدأ، القطعة 11']),
    N(['Slightly smaller than I imagined, but the colour is unreal.', 'أصغر قليلًا مما تخيّلت، لكن اللون خيالي.'], ['Arjun P.', 'أرجون ب.'], ['Dubai', 'دبي'], ['Aug 2026', 'أغسطس 2026'], 4, ['Tenmoku, piece 4', 'تينموكو، القطعة 4']),
  ],
  ocean: [
    N(['The little starfish survived the delivery perfectly. Wrapped like treasure.', 'نجمة البحر الصغيرة وصلت سليمة تمامًا. مغلّفة ككنز.'], ['Aisha N.', 'عائشة ن.'], ['Dubai', 'دبي'], ['Nov 2026', 'نوفمبر 2026'], 5, ['Seafoam, piece 3', 'زبد البحر، القطعة 3']),
    N(['Reminds me of the beach in Fujairah every single morning.', 'يذكّرني بشاطئ الفجيرة كل صباح.'], ['Khalid S.', 'خالد س.'], ['Fujairah', 'الفجيرة'], ['Oct 2026', 'أكتوبر 2026'], 5, ['Tidepool, piece 7', 'بركة المدّ، القطعة 7']),
    N(['Bought it as a gift and kept it. I will order another for my sister.', 'اشتريته هدية واحتفظت به. سأطلب آخر لأختي.'], ['Elena V.', 'إيلينا ف.'], ['Dubai Marina', 'دبي مارينا'], ['Sep 2026', 'سبتمبر 2026'], 5, ['Whale Song, piece 5', 'أغنية الحوت، القطعة 5']),
    N(['The waves are raised, you can feel them with your thumb.', 'الأمواج بارزة، تشعر بها بإبهامك.'], ['Yusuf M.', 'يوسف م.'], ['Sharjah', 'الشارقة'], ['Aug 2026', 'أغسطس 2026'], 4, ['Shell Stack, piece 9', 'كومة الأصداف، القطعة 9']),
  ],
  fruit: [
    N(['The oranges are painted so loosely, it feels like summer in a cup.', 'البرتقال مرسوم بخفّة، كأنه صيف في كوب.'], ['Mariam J.', 'مريم ج.'], ['Dubai', 'دبي'], ['Nov 2026', 'نوفمبر 2026'], 5, ['Orchard, piece 12', 'البستان، القطعة 12']),
    N(['Every guest asks where it is from. Now three of my friends have one.', 'كل ضيف يسأل من أين هو. الآن لدى ثلاث من صديقاتي واحد.'], ['Leah G.', 'ليا ج.'], ['Abu Dhabi', 'أبوظبي'], ['Oct 2026', 'أكتوبر 2026'], 5, ['Strawberry, piece 5', 'الفراولة، القطعة 5']),
    N(['The cactus flower is tiny and perfect. Hand wash only, but worth it.', 'زهرة الصبّار صغيرة ومثالية. غسيل يدوي فقط، لكنه يستحق.'], ['Hamad R.', 'حمد ر.'], ['Dubai', 'دبي'], ['Sep 2026', 'سبتمبر 2026'], 4, ['Cactus Bloom, piece 3', 'زهرة الصبّار، القطعة 3']),
    N(['Arrived the next morning in the prettiest box. My mum cried.', 'وصل صباح اليوم التالي في أجمل علبة. بكت أمي.'], ['Zainab H.', 'زينب ح.'], ['Ajman', 'عجمان'], ['Aug 2026', 'أغسطس 2026'], 5, ['Coconut, piece 8', 'جوز الهند، القطعة 8']),
  ],
  character: [
    N(['The frog looks right at me while I drink. My kids fight over it.', 'الضفدع ينظر إليّ وأنا أشرب. أطفالي يتشاجرون عليه.'], ['Nadia K.', 'نادية ك.'], ['Dubai', 'دبي'], ['Nov 2026', 'نوفمبر 2026'], 5, ['Tree Frog, piece 6', 'ضفدع الشجر، القطعة 6']),
    N(['The octopus dots are raised and glossy. Completely charming.', 'نقاط الأخطبوط بارزة ولامعة. ساحر تمامًا.'], ['Ravi D.', 'رافي د.'], ['Sharjah', 'الشارقة'], ['Oct 2026', 'أكتوبر 2026'], 5, ['Dot Octopus, piece 4', 'أخطبوط منقّط، القطعة 4']),
    N(['It has a face that changes with the light. Sounds silly, it is true.', 'له وجه يتغيّر مع الضوء. يبدو سخيفًا، لكنه صحيح.'], ['Amal T.', 'أمل ت.'], ['Ras Al Khaimah', 'رأس الخيمة'], ['Sep 2026', 'سبتمبر 2026'], 5, ['Bloom Face, piece 2', 'وجه الزهرة، القطعة 2']),
    N(['The ducks are my desk mascots now. A little heavy, in a good way.', 'البطّ صار تميمة مكتبي. ثقيل قليلًا، بطريقة جميلة.'], ['Tom L.', 'توم ل.'], ['Dubai', 'دبي'], ['Aug 2026', 'أغسطس 2026'], 4, ['Pond Ducks, piece 7', 'بطّ البركة، القطعة 7']),
  ],
};
Object.keys(extra).forEach((k) => { MORE[k] = [...(MORE[k] || []), ...extra[k]]; });
