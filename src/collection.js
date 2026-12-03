// The real collection: photographed mugs, cut out of their backgrounds.
// Artist names and studios are placeholders for the client preview.
import { AR, COUNTRY, CAT_AR, firingAr } from './collection_ar.js';
const img = import.meta.glob('./mugs/*.webp', { eager: true, import: 'default' });
const pic = (id) => img[`./mugs/${id}.webp`];

export const CATEGORIES = [
  { id: 'glaze', name: 'Glaze studies', color: '#C2602E' },
  { id: 'ocean', name: 'Ocean & shore', color: '#2582AD' },
  { id: 'fruit', name: 'Fruit & garden', color: '#E2574C' },
  { id: 'character', name: 'Faces & creatures', color: '#7B55C9' },
];

// id, category, name, line, price (AED), size, artist, studio town, country, clay, glaze, firing, edition, scene, bg, ink
const M = (id, cat, name, line, price, size, artist, town, country, clay, glaze, firing, edition, scene, bg, ink, extra = {}) =>
  ({ id, cat, name, line, price, size, artist, town, country, clay, glaze, firing, edition, scene, bg, ink, src: pic(id), ...extra });

export const MUGS = [
  M('ammonite', 'glaze', 'Ammonite', 'A real fossil pressed into the wall, then three glazes left to fight it out in the fire.', 560, '400 ml', 'Eleanor Pryce', 'Lyme Regis', 'United Kingdom', 'Dorset iron stoneware', 'Oatmeal, shino and slate', '1280°C reduction', 'Series of 12', 'cliffs', '#F2E4D4', '#A85B2A'),
  M('songbird', 'glaze', 'Songbird', 'Rose running into turquoise, with a tiny bird perched where your thumb rests.', 480, '380 ml', 'Mira Halvorsen', 'Bergen', 'Norway', 'Porcelain-stoneware blend', 'Copper red over celadon', '1260°C, 14 hours', 'Series of 20', 'garden', '#F1DFEA', '#2F8F88'),
  M('saturn', 'glaze', 'Saturn', 'A cratered little planet, hand-carved, wearing its own thrown ring.', 690, '300 ml', 'Jun-ho Bae', 'Icheon', 'South Korea', 'Coarse grog stoneware', 'Volcanic crater glaze', '1250°C, fired twice', 'Series of 6', 'cosmos', '#E6E2F1', '#6B4A35', { credit: 'Photo: Ceramics Teaches' }),
  M('birch', 'glaze', 'Birch & Cream', 'A thick white glaze poured down one side of a wood-fired body, left exactly where it stopped.', 520, '380 ml', 'Henrik Aas', 'Lillehammer', 'Norway', 'Wood-fired stoneware', 'Poured liner white, bare ash body', '1300°C, wood fired', 'Series of 9', 'cliffs', '#EFE6DA', '#7A4A26'),
  M('terracotta', 'glaze', 'Terracotta Dip', 'Burnt orange clay dipped at an angle into a deep oxblood glaze. Round in the hand, heavy at the foot.', 430, '330 ml', 'Zeynep Arslan', 'Çanakkale', 'Turkey', 'Red earthenware', 'Oxblood dip over raw terracotta', '1150°C, 11 hours', 'Series of 20', 'desert', '#F6E1D6', '#8E2F22'),
  M('pebble', 'glaze', 'Pebble', 'Rows of soft pebbles brushed in wax and left bare when the glaze went on. Quiet, and very tactile.', 390, '320 ml', 'Ines Valcke', 'Ghent', 'Belgium', 'Grey speckled stoneware', 'Satin white over wax resist', '1240°C, 12 hours', 'Series of 24', 'meadow', '#EEEAE3', '#6E6458'),
  M('chevron', 'glaze', 'Chevron', 'Herringbone stripes carved through white slip to the sandy clay underneath, by eye and not by ruler.', 410, '320 ml', 'Ines Valcke', 'Ghent', 'Belgium', 'Sandy buff stoneware', 'White slip sgraffito, clear satin', '1240°C, 12 hours', 'Series of 24', 'desert', '#F2E8DA', '#9A6B3E'),
  M('moss', 'fruit', 'Birds on a Wire', 'Forest-green glaze breaking over raw clay, with a row of small birds painted on a wire. Comes on its own saucer.', 480, '250 ml', 'Ana Kovač', 'Ljubljana', 'Slovenia', 'Raw speckled stoneware', 'Forest green, iron oxide brushwork', '1260°C, 13 hours', 'Series of 10', 'garden', '#E6EBDC', '#3F5A2C'),
  M('wintertree', 'fruit', 'Winter Birches', 'Bare birch trees painted with a single brush over a pale blue lake. A handleless cup for slow mornings.', 380, '280 ml', 'Aino Lehto', 'Porvoo', 'Finland', 'White stoneware', 'Underglaze painting, celadon band', '1250°C, 12 hours', 'Series of 15', 'meadow', '#E8EDF0', '#4E6A7E'),
  M('dunes', 'glaze', 'Dunes', 'One stripe of desert at golden hour, painted with a ruler and a steady breath.', 420, '360 ml', 'Lucía Ferrer', 'Valencia', 'Spain', 'Speckled buff stoneware', 'Satin white, underglaze bands', '1240°C, 12 hours', 'Series of 30', 'desert', '#F3EADB', '#B97A33'),
  M('seafoam', 'ocean', 'Seafoam', 'A wave breaking over a sandy foot, with two starfish washed up on the shore.', 540, '450 ml', 'Kai Nakoa', 'Hilo, Hawaii', 'United States', 'Raw sand stoneware', 'Layered celadons, crawl white', '1260°C, 13 hours', 'Series of 15', 'beach', '#DCEDEA', '#2B6C76'),
  M('tidepool', 'ocean', 'Tide Pool', 'Cobalt sea over white clay, with shells, barnacles and a starfish modelled by hand.', 590, '380 ml', 'Ana Sofia Reis', 'Nazaré', 'Portugal', 'White stoneware', 'Cobalt float', '1250°C, 12 hours', 'Series of 10', 'beach', '#E0E8F6', '#2B57A8'),
  M('turtlecove', 'ocean', 'Turtle Cove', 'Speckled sand with a sea turtle swimming up the side, past two shells and a pearl.', 520, '320 ml', 'Isla Moana', 'Bay of Islands', 'New Zealand', 'Speckled sand clay', 'Oatmeal and ocean blue', '1240°C, 12 hours', 'Series of 18', 'beach', '#EEE4D3', '#56698A'),
  M('seaturtle', 'ocean', 'Sea Turtle', 'Carved through deep sea-blue glaze to the bare clay beneath, one line at a time.', 450, '350 ml', 'Mateo Quispe', 'Cusco', 'Peru', 'Red-brown stoneware', 'Deep ocean sgraffito', '1240°C, 12 hours', 'Series of 25', 'underwater', '#DCE5EC', '#21405A'),
  M('whale', 'ocean', 'Whale Song', 'A honey-glazed whale breaching through a storm-blue sea, its tail over the rim.', 620, '380 ml', 'Freya Lund', 'Skagen', 'Denmark', 'Dark iron stoneware', 'Storm blue, honey glaze', '1270°C, 14 hours', 'Series of 9', 'underwater', '#DFE6EB', '#3B5767'),
  M('shellstack', 'ocean', 'Shell Cup', 'A pinched cup in warm sand glaze, with scallops pressed from shells found on the beach.', 360, '250 ml', 'Yasmin Belkadi', 'Essaouira', 'Morocco', 'Pinched earthenware', 'Sand glaze, blush wash', '1100°C, 10 hours', 'Series of 40', 'beach', '#F4EBDC', '#C0805F'),
  M('orchard', 'fruit', 'Orchard', 'Pinched and speckled, with oranges painted freehand around a wobbly rim.', 370, '300 ml', 'Elif Aydın', 'Kütahya', 'Turkey', 'Speckled Kütahya clay', 'Clear over underglaze', '1180°C, 11 hours', 'Series of 40', 'orchard', '#F7ECE0', '#D3833A'),
  M('strawberry', 'fruit', 'Strawberry Cream', 'Speckled cream with tiny strawberries rolled by hand and pressed on the rim.', 430, '280 ml', 'Selin Kaya', 'Avanos, Cappadocia', 'Turkey', 'Red Kızılırmak clay', 'Speckled cream, berry red', '1200°C, 11 hours', 'Series of 20', 'orchard', '#F8E6E3', '#BD2E39'),
  M('coconut', 'fruit', 'Coconut', 'Combed husk outside and a frilled cream lip, like cracking one open on the beach.', 460, '320 ml', 'Made Wirawan', 'Ubud, Bali', 'Indonesia', 'Volcanic Bali clay', 'Husk brown, coconut cream', '1220°C, 12 hours', 'Series of 25', 'tropic', '#F1E7DC', '#6A4931'),
  M('cactusbloom', 'fruit', 'Desert Bloom', 'Speckled cream with a flowering cactus for a handle and blossoms scattered round.', 520, '250 ml', 'Rosa Medina', 'Tlaquepaque', 'Mexico', 'Speckled stoneware', 'Celadon inside, slip inlay', '1240°C, 12 hours', 'Series of 15', 'desert', '#E9F1EE', '#D9828F'),
  M('dotocto', 'ocean', 'Dotted Octopus', 'Hundreds of white dots piped one by one onto an octopus climbing a turquoise mug.', 610, '380 ml', 'Lani Kahale', 'Kona, Hawaii', 'United States', 'Red stoneware', 'Turquoise over iron, piped slip', '1250°C, 13 hours', 'Series of 8', 'underwater', '#DDEEF2', '#1E78A0'),
  M('frog', 'character', 'Tree Frog', 'A green frog climbs over the rim, toes spread, as amber glaze runs down from the lip.', 580, '420 ml', 'Aiden Brooks', 'Hood River, Oregon', 'United States', 'Speckled stoneware', 'Frog green, satin cream, amber rim', '1260°C, 13 hours', 'Series of 12', 'pond', '#E5EEDC', '#5E8A4A'),
  M('bloomface', 'character', 'Bloom Face', 'A sleeping face pushed out from inside, with cobalt flowers built petal by petal for eyes.', 700, '360 ml', 'Céline Moreau', 'Vallauris', 'France', 'Iron-speckled stoneware', 'Cobalt flowers, speckle white', '1260°C, 14 hours', 'Series of 5', 'meadow', '#E7E9F4', '#2A4490'),
  M('ducks', 'character', 'Silly Geese', 'Two geese mid-squabble, painted freehand in a buttery speckled glaze.', 440, '380 ml', 'Hannah Lindqvist', 'Gotland', 'Sweden', 'Speckled stoneware', 'Butter yellow, iron rim', '1240°C, 12 hours', 'Series of 20', 'pond', '#F5EFD6', '#D2862B'),
];

// kiln time, peak temperature and how many attempts it takes to keep one
const KILN = {
  birch: [30, 1300, 5], terracotta: [11, 1150, 2], pebble: [12, 1240, 3], chevron: [12, 1240, 3], moss: [13, 1260, 4], wintertree: [12, 1250, 3],
  ammonite: [16, 1280, 3], songbird: [14, 1260, 4], saturn: [18, 1250, 6], dunes: [12, 1240, 2], seafoam: [13, 1260, 5], tidepool: [12, 1250, 4],
  turtlecove: [12, 1240, 3], seaturtle: [12, 1240, 3], whale: [14, 1270, 5], shellstack: [10, 1100, 2], pearlshell: [16, 1300, 4], avocado: [11, 1230, 3],
  watermelon: [12, 1250, 4], dragonfruit: [12, 1240, 5], mandarin: [10, 1080, 3], clementine: [13, 1300, 2], orangejuice: [12, 1280, 3], orchard: [11, 1180, 2],
  strawberry: [11, 1200, 4], coconut: [12, 1220, 3], cactus: [12, 1240, 3], cactusbloom: [12, 1240, 4], dino: [10, 1120, 4], trex: [12, 1250, 3],
  mermaid: [15, 1240, 6], kraken: [14, 1250, 5], dotocto: [13, 1250, 6], reefocto: [20, 1270, 4], frog: [13, 1260, 4], fox: [10, 1120, 3], library: [11, 1220, 2],
  octopus: [14, 1240, 6], bloomface: [14, 1260, 7], ducks: [12, 1240, 2], bible: [18, 1220, 5],
};
MUGS.forEach((m) => { const k = KILN[m.id]; m.hours = k[0]; m.temp = k[1]; m.retakes = k[2]; });

// the best, uncropped photographs: these stand in the kiln
export const KILN_PICK = ['ammonite', 'songbird', 'seafoam', 'tidepool', 'saturn', 'birch'];

// ---------- every piece is unique ----------
// A listing is one physical mug. Once it is bought it is gone; the maker may throw another in the same
// series, but it will never be the same piece. Sold-out pieces stay in the catalogue with a return date.
const SOLD = {
  dunes: { on: '2026-11-21', back: '2027-01-14' },
  turtlecove: { on: '2026-11-09', back: '2027-01-28' },
  strawberry: { on: '2026-10-30', back: '2026-12-22' },
  coconut: { on: '2026-11-26', back: '2027-02-05' },
};
const CREATURE = { glaze: ['cat', 'panda', 'owl'], ocean: ['fish', 'whale', 'turtle'], fruit: ['bunny', 'bird', 'snail'], character: ['fox', 'dog', 'frog'] };
MUGS.forEach((m, i) => {
  const series = parseInt(String(m.edition).replace(/\D/g, ''), 10) || 10;
  m.series = series;
  m.piece = 1 + ((m.id.length * 7 + i * 3) % series); // which piece of the series this one is
  const ml = parseInt(m.size, 10) || 350;
  m.height = Math.round(7 + ml / 90) + ' cm';
  m.weight = Math.round(280 + ml * 0.6) + ' g';
  m.soldOut = SOLD[m.id] || null;
  const c = CREATURE[m.cat] || CREATURE.glaze;
  m.creature = c[i % c.length];
  m.lustre = /gold|lustre/i.test(m.glaze);
});

export const SORTED = CATEGORIES.flatMap((c) => MUGS.filter((m) => m.cat === c.id));
export const mugById = Object.fromEntries(MUGS.map((m) => [m.id, m]));
export const KILN_MUGS = KILN_PICK.map((id) => mugById[id]);

// switch the catalogue's words between English and Arabic (numbers and photos stay the same)
const FIELDS = ['name', 'line', 'artist', 'town', 'country', 'clay', 'glaze', 'firing', 'size', 'height', 'weight'];
MUGS.forEach((m) => { m.en = Object.fromEntries(FIELDS.map((k) => [k, m[k]])); });
CATEGORIES.forEach((c) => { c.en = c.name; });
export function applyCollectionLang(lang) {
  MUGS.forEach((m) => {
    Object.assign(m, m.en);
    if (lang !== 'ar') return;
    const a = AR[m.id] || {};
    Object.assign(m, a);
    m.country = COUNTRY[m.en.country] || m.en.country;
    m.firing = firingAr(m.en.firing);
    m.size = m.en.size.replace('ml', 'مل');
    m.height = m.en.height.replace('cm', 'سم');
    m.weight = m.en.weight.replace(' g', ' غ');
  });
  CATEGORIES.forEach((c) => { c.name = lang === 'ar' ? CAT_AR[c.id] : c.en; });
}
