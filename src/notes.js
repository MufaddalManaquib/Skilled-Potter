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
