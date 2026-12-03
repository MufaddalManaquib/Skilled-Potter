// Search: every mug carries keywords (colours, creatures, moods, occasions), and queries are matched
// with tolerance for typos and plurals, so "octpus", "blue sea" or "gift for a reader" still find something.
import { MUGS, CATEGORIES } from './collection.js';
import { AR, CAT_AR } from './collection_ar.js';
import { state } from './store.js';

const TAGS = {
  ammonite: 'fossil shell spiral orange rust white grey beach cliff ancient nature carved earthy',
  songbird: 'bird pink rose turquoise aqua mint drip pastel spring garden cute gift',
  saturn: 'planet space galaxy cosmos ring crater moon star astronomy blue grey carved',
  dunes: 'desert sand stripe sunset minimal golden beige neutral simple',
  seafoam: 'wave sea ocean beach starfish sand blue teal surf summer',
  tidepool: 'sea ocean starfish shells barnacle cobalt blue white beach coastal',
  turtlecove: 'turtle sea ocean shell pearl sand speckled blue animal',
  seaturtle: 'turtle sea ocean blue dark navy carved animal',
  whale: 'whale sea ocean storm blue honey animal tail big',
  shellstack: 'shell scallop beach sand blush small cup pinch',
  pearlshell: 'shell scallop pearl iridescent turquoise mint sea mermaid shimmer',
  mermaid: 'mermaid sea ocean fantasy myth teal copper sculpted relief kelp',
  kraken: 'octopus kraken tentacle sea ocean blue monster animal sculpted rock',
  dotocto: 'octopus tentacle dots turquoise blue sea ocean animal sculpted',
  reefocto: 'octopus tentacle crackle blue rock sea ocean animal small',
  frog: 'frog green garden pond nature animal cream amber climbing',
  fox: 'fox orange animal woodland cute sleepy kids',
  library: 'book books library reading reader literature blue wall study',
  avocado: 'avocado green fruit lid food healthy',
  watermelon: 'watermelon melon green red fruit summer vine',
  dragonfruit: 'dragon fruit pitaya pink green tropical exotic',
  mandarin: 'mandarin orange citrus fruit lid leaf',
  clementine: 'orange citrus fruit ladybird espresso small',
  orangejuice: 'orange citrus juice cream painted grove fruit lid breakfast',
  orchard: 'orange citrus painted speckled fruit tree',
  strawberry: 'strawberry berry red pink cream fruit sweet',
  coconut: 'coconut tropical beach brown cream island',
  cactus: 'cactus saguaro desert green plant',
  cactusbloom: 'cactus flower bloom desert pink cream plant',
  dino: 'dinosaur dino mint yellow kids animal cute',
  trex: 'dinosaur trex t-rex rex kids animal',
  octopus: 'octopus tentacle pink coral sea animal sculpted',
  bloomface: 'flower face bloom pink smile cute floral',
  ducks: 'geese goose duck bird silly funny farm white',
  bible: 'book books bible stack reading faith gold pastel spines',
};
const SYN = {
  sea: 'ocean', beach: 'ocean', marine: 'ocean', underwater: 'ocean', nautical: 'ocean', coastal: 'ocean',
  books: 'book', read: 'book', reader: 'book', reading: 'book', bookworm: 'book', novel: 'book',
  kitty: 'cat', puppy: 'dog', kid: 'kids', child: 'kids', children: 'kids',
  fruity: 'fruit', citrus: 'orange', lemon: 'citrus', planets: 'planet', space: 'planet',
  rose: 'pink', blush: 'pink', aqua: 'turquoise', teal: 'turquoise', navy: 'blue', cobalt: 'blue', red: 'red',
  green: 'green', mint: 'green', flowers: 'flower', floral: 'flower', dinosaur: 'dino', dinosaurs: 'dino',
  octopi: 'octopus', octopuses: 'octopus', squid: 'octopus', tentacles: 'tentacle', fish: 'ocean', shells: 'shell',
};
const AR_WORDS = {
  'أخطبوط': 'octopus', 'اخطبوط': 'octopus', 'سلحفاة': 'turtle', 'سلاحف': 'turtle', 'حوت': 'whale', 'عصفور': 'bird', 'عصافير': 'bird', 'طائر': 'bird', 'طيور': 'bird',
  'ضفدع': 'frog', 'إوز': 'geese', 'اوز': 'geese', 'بط': 'duck', 'بحر': 'ocean', 'شاطئ': 'ocean', 'محيط': 'ocean', 'موج': 'wave', 'صدف': 'shell', 'صدفة': 'shell', 'نجمة': 'starfish',
  'فاكهة': 'fruit', 'برتقال': 'orange', 'فراولة': 'strawberry', 'جوز': 'coconut', 'صبار': 'cactus', 'زهرة': 'flower', 'زهور': 'flower', 'ورد': 'flower', 'شجرة': 'tree', 'أشجار': 'tree',
  'كوكب': 'planet', 'فضاء': 'planet', 'زحل': 'saturn', 'أحفورة': 'fossil', 'صحراء': 'desert', 'رمل': 'sand', 'وجه': 'face',
  'أزرق': 'blue', 'ازرق': 'blue', 'أخضر': 'green', 'اخضر': 'green', 'وردي': 'pink', 'زهري': 'pink', 'أحمر': 'red', 'احمر': 'red', 'أبيض': 'white', 'ابيض': 'white', 'برتقالي': 'orange', 'أصفر': 'yellow', 'اصفر': 'yellow', 'فيروزي': 'turquoise', 'بني': 'brown', 'رمادي': 'grey',
  'أطفال': 'kids', 'لطيف': 'cute',
};
const deAr = (w) => w.replace(/[\u064B-\u0652]/g, '').replace(/^(ال|بال|وال)/, '').replace(/ة$/, 'ه');
const norm = (w) => {
  if (/[\u0600-\u06FF]/.test(w)) { const k = Object.keys(AR_WORDS).find((x) => deAr(x) === deAr(w) || x === w); return k ? AR_WORDS[k] : deAr(w); }
  w = w.toLowerCase().replace(/[^a-z0-9-]/g, '');
  if (SYN[w]) return SYN[w];
  if (w.length > 4 && w.endsWith('es') && !w.endsWith('ses')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss')) w = w.slice(0, -1);
  return SYN[w] || w;
};
const STOP = new Set(['كوب', 'أكواب', 'شيء', 'لون', 'أريد', 'من', 'في', 'هدية', 'a', 'an', 'the', 'for', 'with', 'and', 'of', 'mug', 'mugs', 'cup', 'my', 'me', 'i', 'want', 'something', 'like', 'that', 'is', 'to', 'in', 'on', 'gift', 'present', 'lover', 'lovers', 'fan', 'fans', 'who', 'loves', 'someone', 'person', 'friend', 'mum', 'mom', 'dad', 'please', 'show', 'any', 'one', 'kind'] );
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

const catName = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.name]));
const INDEX = MUGS.map((m) => {
  const ar = AR[m.id] || {};
  const strong = new Set(`${m.en ? m.en.name : m.name} ${TAGS[m.id] || ''} ${ar.name || ''}`.split(/\s+/).map(norm).filter(Boolean));
  const weak = new Set(`${m.line} ${m.glaze} ${m.clay} ${catName[m.cat]} ${CAT_AR[m.cat]} ${ar.line || ''} ${ar.glaze || ''} ${m.cat} ${m.scene} ${m.country} ${m.town} ${m.artist}`.split(/[\s,·]+/).map(norm).filter((w) => w && w.length > 2));
  return { m, strong, weak, ml: parseInt(m.size, 10) || 350 };
});

export const SUGGEST = () => (state.lang === 'ar' ? ['أخطبوط', 'أزرق', 'بحر', 'فاكهة', 'أقل من 450', 'صغير', 'عصفور', 'سلحفاة'] : ['octopus', 'something blue', 'turtle', 'fruit', 'under 450', 'espresso size', 'birds', 'beach']);

export function search(q) {
  const raw = q.toLowerCase();
  let max = Infinity, min = 0, sizeMax = Infinity, sizeMin = 0;
  const under = raw.match(/(?:under|below|less than|<|أقل من|اقل من|تحت)\s*(?:aed\s*)?(\d{3})/); if (under) max = +under[1];
  const over = raw.match(/(?:over|above|more than|>)\s*(?:aed\s*)?(\d{3})/); if (over) min = +over[1];
  if (/espresso|small|tiny|little|صغير|إسبريسو/.test(raw)) sizeMax = 300;
  if (/\bbig\b|large|huge|giant|كبير/.test(raw)) sizeMin = 400;
  if (/cheap|budget|affordable/.test(raw)) max = Math.min(max, 420);
  const words = raw.split(/\s+/).filter((w) => w && !STOP.has(w) && !/^\d+$/.test(w) && !/^(under|below|over|above|less|more|than|aed|espresso|small|big|large|cheap|budget|affordable|tiny|little|huge|giant|أقل|اقل|تحت|صغير|كبير|درهم)$/.test(w)).map(norm);
  const res = INDEX.map((x) => {
    let s = 0, hits = 0;
    words.forEach((w) => {
      let best = 0;
      if (x.strong.has(w)) best = 3;
      else if (x.weak.has(w)) best = 1.5;
      else {
        for (const t of x.strong) { if ((t.startsWith(w) && w.length >= 3) || (w.length >= 5 && lev(w, t) <= 1) || (w.length >= 7 && lev(w, t) <= 2)) { best = Math.max(best, 2); break; } }
        if (!best) for (const t of x.weak) { if ((t.startsWith(w) && w.length >= 4) || (w.length >= 5 && lev(w, t) <= 1)) { best = 1; break; } }
      }
      if (best) hits++;
      s += best;
    });
    const fits = x.m.price <= max && x.m.price >= min && x.ml <= sizeMax && x.ml >= sizeMin;
    if (!words.length) s = fits ? 1 : 0;
    else if (hits < words.length) s *= 0.55; // partial matches still count, ranked lower
    return { m: x.m, s: fits ? s : 0 };
  }).filter((r) => r.s > 0).sort((a, b) => b.s - a.s || a.m.price - b.m.price);
  const top = res[0]?.s || 0;
  return { results: res.filter((r) => r.s >= top * 0.45).slice(0, 12).map((r) => r.m), strong: top >= 2 || (!words.length && res.length > 0) };
}
