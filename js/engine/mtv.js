/**
 * 2026 yıllık Motorlu Taşıtlar Vergisi (Resmî Gazete tarifesi).
 * Her satır: yaş grubuna göre tutarlar [1-3, 4-6, 7-11, 12-15, 16+].
 * Ticari araçlarda üç yaş grubu vardır: [1-6, 7-15, 16+].
 */

// Otomobil / arazi — 31.12.2017 ve öncesi tescil: [üst sınır cm³, tutarlar]
const OTOMOBIL_ESKI = [
  [1300, [5750, 4010, 2238, 1689, 593]],
  [1600, [10016, 7510, 4354, 3077, 1181]],
  [1800, [17705, 13829, 8145, 4957, 1917]],
  [2000, [27898, 21478, 12624, 7510, 2958]],
  [2500, [41840, 30372, 18977, 11333, 4479]],
  [3000, [58347, 50754, 31704, 17044, 6255]],
  [3500, [88859, 79955, 48158, 24031, 8813]],
  [4000, [139721, 120647, 71048, 31704, 12624]],
  [Infinity, [228681, 171485, 101555, 45632, 17705]]
];

// Otomobil / arazi — 01.01.2018 sonrası tescil: [üst sınır cm³, [[taşıt değeri üst sınırı, tutarlar], ...]]
const OTOMOBIL_YENI = [
  [1300, [[309100, [5750, 4010, 2238, 1689, 593]], [541500, [6319, 4409, 2459, 1861, 655]], [Infinity, [6902, 4807, 2693, 2032, 706]]]],
  [1600, [[309100, [10016, 7510, 4354, 3077, 1181]], [541500, [11023, 8264, 4794, 3375, 1290]], [Infinity, [12028, 9012, 5220, 3685, 1408]]]],
  [1800, [[775100, [19472, 15226, 8948, 5458, 2113]], [Infinity, [21251, 16600, 9775, 5964, 2307]]]],
  [2000, [[775100, [30679, 23625, 13886, 8264, 3248]], [Infinity, [33474, 25784, 15147, 9012, 3547]]]],
  [2500, [[968100, [46027, 33413, 20874, 12465, 4930]], [Infinity, [50217, 36448, 22768, 13606, 5378]]]],
  [3000, [[1937500, [64175, 55837, 34878, 18758, 6875]], [Infinity, [70018, 60905, 38053, 20466, 7503]]]],
  [3500, [[1937500, [97744, 87954, 52976, 26443, 9684]], [Infinity, [106641, 95940, 57791, 28839, 10578]]]],
  [4000, [[3101800, [153684, 132712, 78152, 34878, 13886]], [Infinity, [167671, 144770, 85271, 38053, 15147]]]],
  [Infinity, [[3683200, [251554, 188627, 111714, 50206, 19472]], [Infinity, [274415, 205781, 121873, 54769, 21251]]]]
];

const MOTOSIKLET = [
  [250, [1069, 799, 589, 362, 136]],
  [650, [2214, 1676, 1069, 589, 362]],
  [1200, [5719, 3398, 1676, 1069, 589]],
  [Infinity, [13876, 9167, 5719, 4540, 2214]]
];

// Ticari: [1-6, 7-15, 16+]
const MINIBUS = [[Infinity, [6875, 4540, 2214]]];
const PANELVAN = [[1900, [9167, 5719, 3398]], [Infinity, [13876, 9167, 5719]]];
const OTOBUS = [
  [25, [17370, 10372, 4540]], [35, [20831, 17370, 6875]],
  [45, [23182, 19662, 9167]], [Infinity, [27811, 23182, 13876]]
];
const KAMYONET = [
  [1500, [6163, 4094, 2004]], [3500, [12488, 7234, 4094]], [5000, [18763, 15616, 6163]],
  [10000, [20831, 17690, 8292]], [20000, [25036, 20831, 12488]], [Infinity, [31315, 25036, 14548]]
];

/** [üst sınır, değer] listesinde ölçüye uyan ilk değer */
function bul(liste, olcu) {
  for (const [sinir, deger] of liste) if (olcu <= sinir) return deger;
  return liste[liste.length - 1][1];
}

/** 5 yaş grubu (0-4) → ticari araçların 3 yaş grubu (0-2) */
function ticariYasGrubu(yas) {
  return yas <= 1 ? 0 : yas <= 3 ? 1 : 2;
}

/**
 * @param {{tur:string, tescil:'post2018'|'pre2018', hacim:number, yas:number, deger:number}} p
 *   hacim: cm³ / kW kriteri / kişi / kg ; yas: 0-4 yaş grubu ; deger: taşıt değeri (₺)
 * @returns {number} yıllık MTV (₺)
 */
export function hesaplaMtv({ tur, tescil, hacim, yas, deger }) {
  let mtv = 0;
  if (tur === 'otomobil' || tur === 'elektrikli') {
    if (tescil === 'pre2018') mtv = bul(OTOMOBIL_ESKI, hacim)[yas];
    else mtv = bul(bul(OTOMOBIL_YENI, hacim), deger)[yas];
    if (tur === 'elektrikli') mtv = mtv * 0.25;
  } else if (tur === 'motosiklet') {
    mtv = bul(MOTOSIKLET, hacim)[yas];
  } else if (tur === 'minibus') {
    mtv = bul(MINIBUS, hacim)[ticariYasGrubu(yas)];
  } else if (tur === 'panelvan') {
    mtv = bul(PANELVAN, hacim)[ticariYasGrubu(yas)];
  } else if (tur === 'otobus') {
    mtv = bul(OTOBUS, hacim)[ticariYasGrubu(yas)];
  } else if (tur === 'kamyonet') {
    mtv = bul(KAMYONET, hacim)[ticariYasGrubu(yas)];
  }
  return mtv || 0;
}
