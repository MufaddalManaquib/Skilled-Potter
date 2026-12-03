// Inside the kiln: four rendered mugs and what the heat is doing to the glaze at each one,
// then a fifth mug waiting by the door that takes you to the shop.
const EN = [
  {
    id: 'k1', model: 'oceanwave', temp: '1000', step: 'Rising',
    t: 'Silica begins to melt.',
    p: 'Quartz alone would need 1700°C. Feldspar and calcium act as fluxes, dragging the silica into a liquid hundreds of degrees sooner. The chalky grey coat starts to shine.',
    facts: [['Glass former', 'Silica, SiO₂'], ['Fluxes', 'Feldspar, calcium, sodium']],
    bg: '#BFE0DE', ink: '#1F6B6E',
  },
  {
    id: 'k2', model: 'songbird', temp: '1240', step: 'Near the top',
    t: 'Metals choose their colour.',
    p: 'A few percent of metal oxide is all the colour there is. Cobalt is blue whatever happens. Copper turns green in air, and deep red when the kiln is starved of oxygen.',
    facts: [['Copper', 'Green in oxygen, red in reduction'], ['Cobalt · iron', 'Blue · celadon to tenmoku']],
    bg: '#F1C9D6', ink: '#9C2F56',
  },
  {
    id: 'k3', model: 'ammonite', temp: '1280', step: 'Peak heat',
    t: 'The glaze moves.',
    p: 'At the peak the glass is as runny as honey. It thins over edges and carving, which break pale, and pools in hollows, which go dark. Every drip is gravity, frozen mid-fall.',
    facts: [['Breaking', 'Thin glaze shows the clay below'], ['Pooling', 'Thick glaze deepens the colour']],
    bg: '#F2D6B8', ink: '#9A4F1E',
  },
  {
    id: 'k4', model: 'sakura', temp: '1100 → 600', step: 'Cooling',
    t: 'Crystals grow in the cooling.',
    p: 'Cooled slowly, the glass has time to organise. Rutile, zinc and iron grow into speckle and frost. At 573°C the quartz in the clay shifts size, so the kiln is never opened early.',
    facts: [['Crystal growth', 'Between 1100 and 900°C'], ['Quartz inversion', '573°C, the reason for patience']],
    bg: '#E3D6F0', ink: '#5B3F8C',
  },
  {
    id: 'k5', model: 'whale', temp: '40', step: 'Door open', shop: true,
    t: 'Cool enough to hold.',
    p: 'The kiln door opens and the pieces come out one by one, each a little different from the last. Every mug in the shop came out of a moment like this one.',
    facts: [],
    bg: '#CFE3F3', ink: '#2A5C86',
  },
];
const AR = [
  { step: 'الصعود', t: 'يبدأ السيليكا بالذوبان.', p: 'الكوارتز وحده يحتاج إلى 1700 درجة. الفلسبار والكالسيوم يعملان كمواد صاهرة، فيسحبان السيليكا إلى السيولة قبل ذلك بمئات الدرجات. ويبدأ الغطاء الرمادي الطباشيري باللمعان.', facts: [['مكوّن الزجاج', 'السيليكا SiO₂'], ['المواد الصاهرة', 'فلسبار، كالسيوم، صوديوم']] },
  { step: 'قرب القمّة', t: 'المعادن تختار لونها.', p: 'بضعة في المئة من أكاسيد المعادن هي كل اللون. الكوبالت أزرق مهما حدث. والنحاس يصير أخضر مع الهواء، وأحمر داكنًا حين يُحرم الفرن من الأكسجين.', facts: [['النحاس', 'أخضر مع الأكسجين، أحمر في الاختزال'], ['الكوبالت · الحديد', 'أزرق · من السيلادون إلى التينموكو']] },
  { step: 'ذروة الحرارة', t: 'الطلاء يتحرّك.', p: 'في الذروة يصبح الزجاج سائلًا كالعسل. يرقّ فوق الحواف والنقوش فيبدو فاتحًا، ويتجمّع في التجاويف فيغمق. كل قطرة هي الجاذبية وقد تجمّدت في منتصف السقوط.', facts: [['الانكسار', 'الطلاء الرقيق يُظهر الطين تحته'], ['التجمّع', 'الطلاء الكثيف يعمّق اللون']] },
  { step: 'التبريد', t: 'البلّورات تنمو مع البرودة.', p: 'حين يبرد ببطء يجد الزجاج وقتًا لينتظم. الروتيل والزنك والحديد تنمو نقاطًا وصقيعًا. وعند 573 درجة يتغيّر حجم الكوارتز في الطين، لذا لا يُفتح الفرن مبكرًا أبدًا.', facts: [['نمو البلّورات', 'بين 1100 و900 درجة'], ['تحوّل الكوارتز', '573 درجة، سبب الصبر']] },
  { step: 'الباب مفتوح', t: 'باردة بما يكفي لتُمسك.', p: 'يُفتح باب الفرن وتخرج القطع واحدة تلو الأخرى، كل منها مختلفة قليلًا عن سابقتها. كل كوب في المتجر خرج من لحظة كهذه.', facts: [] },
];
export const WALK = EN.map((w) => ({ ...w }));
export function applyWalkLang(lang) {
  WALK.forEach((w, i) => Object.assign(w, lang === 'ar' ? AR[i] : { step: EN[i].step, t: EN[i].t, p: EN[i].p, facts: EN[i].facts }));
}
