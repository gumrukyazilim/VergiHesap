/**
 * Sabit tablolar: GTİP kodları, ÖTV önerileri, seçim listeleri.
 * Oran ve tarife değiştiğinde güncellenecek yer burasıdır (ve mtv.js / otv.js).
 */

export const VARSAYILAN_KUR = { EUR: 51.1069, USD: 44.3684 };

/** Amerikan menşe araçta masraflara otomatik eklenen tutar (₺) */
export const AMERIKAN_EK_MASRAF_TL = 90000;

/** TRT bandrol oranı */
export const TRT_ORANI = 0.008;

export const YAKIT_TIPLERI = [
  { deger: 'BENZİNLİ', ad: 'Benzinli' },
  { deger: 'DİZEL', ad: 'Dizel' },
  { deger: 'ELEKTRİK', ad: 'Elektrikli' },
  { deger: 'PLUG-IN', ad: 'Plug-in Hibrit' },
  { deger: 'BENZİN HİBRİT', ad: 'Benzin Hibrit' }
];

export const MOTOR_SECENEKLERI = [
  { deger: '0-1000', ad: '0–1000 cc' },
  { deger: '1000-1500', ad: '1000–1500' },
  { deger: '1500-1600', ad: '1500–1600' },
  { deger: '1600-2000', ad: '1600–2000' },
  { deger: '2000-2500', ad: '2000–2500' },
  { deger: '2500-3000', ad: '2500–3000' },
  { deger: '3000+', ad: '3000+' }
];

export const ELEKTRIK_MOTOR_SECENEKLERI = [
  { deger: '<=160', ad: '160 kW ve altı' },
  { deger: '>160', ad: '160 kW üstü' }
];

export const VARSAYILAN_MOTOR = '1600-2000';
export const VARSAYILAN_GTIP = '8703.23.19.12.00';
export const VARSAYILAN_OTV_ONERI = 220;

export const GTIP_TABLOSU = {
  'BENZİNLİ': { '0-1000': '8703.21.10.10.00', '1000-1500': '8703.22.10.10.00', '1500-1600': '8703.23.19.11.00', '1600-2000': '8703.23.19.12.00', '2000-2500': '8703.23.19.13.00', '2500-3000': '8703.23.19.13.00', '3000+': '8703.24.10.10.00' },
  'DİZEL': { '0-1000': '8703.31.10.10.00', '1000-1500': '8703.31.10.10.00', '1500-1600': '8703.32.19.11.00', '1600-2000': '8703.32.19.12.00', '2000-2500': '8703.32.19.13.00', '2500-3000': '8703.33.19.10.11', '3000+': '8703.33.19.10.12' },
  'ELEKTRİK': { '<=160': '8703.80.10.00.11', '>160': '8703.80.10.00.19' },
  'PLUG-IN': { '0-1000': '8703.60.10.00.00', '1000-1500': '8703.60.10.00.00', '1500-1600': '8703.60.10.00.00', '1600-2000': '8703.60.10.00.00', '2000-2500': '8703.60.10.00.00', '2500-3000': '8703.60.10.00.00', '3000+': '8703.60.10.00.00' },
  'BENZİN HİBRİT': { '0-1000': '8703.40.10.00.00', '1000-1500': '8703.40.10.00.00', '1500-1600': '8703.40.10.00.00', '1600-2000': '8703.40.10.00.00', '2000-2500': '8703.40.10.00.00', '2500-3000': '8703.40.10.00.00', '3000+': '8703.40.10.00.00' }
};

/** Yakıt/motor seçilince listede ilk gösterilen ÖTV oranı (asıl oran otv.js'de matraha göre seçilir) */
export const OTV_ONERI = {
  'BENZİNLİ': { '0-1000': 70, '1000-1500': 80, '1500-1600': 80, '1600-2000': 150, '2000-2500': 150, '2500-3000': 220, '3000+': 220 },
  'DİZEL': { '0-1000': 70, '1000-1500': 80, '1500-1600': 80, '1600-2000': 150, '2000-2500': 150, '2500-3000': 220, '3000+': 220 },
  'ELEKTRİK': { '<=160': 25, '>160': 65 },
  'PLUG-IN': { '0-1000': 45, '1000-1500': 45, '1500-1600': 45, '1600-2000': 75, '2000-2500': 75, '2500-3000': 75, '3000+': 75 },
  'BENZİN HİBRİT': { '0-1000': 70, '1000-1500': 70, '1500-1600': 80, '1600-2000': 80, '2000-2500': 150, '2500-3000': 150, '3000+': 150 }
};

export const OTV_ORANLARI = [0, 3, 4, 8, 25, 37, 45, 50, 55, 65, 70, 75, 80, 85, 90, 100, 150, 170, 220];
export const GV_ORANLARI = [0, 6, 10, 22];
export const ILAVE_GV_ORANLARI = [0, 10, 25, 30, 40, 60];
export const KKDF_ORANLARI = [0, 6];
export const ATRSIZ_GV_ORANLARI = [0, 10, 22];

/** Menşe seçimi: Amerikan → İlave GV %25 + Gümrük V. %10; Avrupa → ikisi %0 */
export const MENSE = {
  'AVRUPA': { ilaveGv: '0', gv: '0', ipucu: 'Avrupa menşe: İlave GV / Gümrük V. manuel (varsayılan %0)' },
  'AMERİKAN': { ilaveGv: '25', gv: '10', ipucu: 'Amerikan: İlave GV %25 + Gümrük V %10 + 90.000 ₺ otomatik' }
};

/** Motor hacmini MTV kriterine (cm³/kW) eşleme */
export const MOTOR_MTV_KRITERI = {
  '0-1000': '1300', '1000-1500': '1300', '1500-1600': '1600', '1600-2000': '1800',
  '2000-2500': '2500', '2500-3000': '3000', '3000+': '4001', '<=160': '2000', '>160': '4001'
};

export const MTV_TURLERI = [
  { deger: 'otomobil', ad: 'Otomobil / Arazi' },
  { deger: 'elektrikli', ad: 'Tam Elektrikli (%25)' },
  { deger: 'motosiklet', ad: 'Motosiklet' },
  { deger: 'minibus', ad: 'Minibüs' },
  { deger: 'panelvan', ad: 'Panel Van & Karavan' },
  { deger: 'otobus', ad: 'Otobüs' },
  { deger: 'kamyonet', ad: 'Kamyonet / Kamyon' }
];

const OTOMOBIL_KRITER = [
  { deger: '1300', ad: '1300 cm³ ve altı' }, { deger: '1600', ad: '1301 - 1600 cm³', secili: true },
  { deger: '1800', ad: '1601 - 1800 cm³' }, { deger: '2000', ad: '1801 - 2000 cm³' },
  { deger: '2500', ad: '2001 - 2500 cm³' }, { deger: '3000', ad: '2501 - 3000 cm³' },
  { deger: '3500', ad: '3001 - 3500 cm³' }, { deger: '4000', ad: '3501 - 4000 cm³' },
  { deger: '4001', ad: '4001 cm³ ve üstü' }
];
const ELEKTRIKLI_KRITER = [
  { deger: '1300', ad: '70 kW ve altı' }, { deger: '1600', ad: '71 - 85 kW' },
  { deger: '1800', ad: '86 - 105 kW' }, { deger: '2000', ad: '106 - 120 kW' },
  { deger: '2500', ad: '121 - 150 kW' }, { deger: '3000', ad: '151 - 180 kW' },
  { deger: '3500', ad: '181 - 210 kW' }, { deger: '4000', ad: '211 - 240 kW' },
  { deger: '4001', ad: '241 kW ve üstü' }
];
const MOTOSIKLET_KRITER = [
  { deger: '250', ad: '100 - 250 cm³' }, { deger: '650', ad: '251 - 650 cm³' },
  { deger: '1200', ad: '651 - 1200 cm³' }, { deger: '1201', ad: '1201 cm³ ve üstü' }
];
const KISI_KRITER = [
  { deger: '25', ad: '25 Kişiye kadar' }, { deger: '35', ad: '26 - 35 Kişi' },
  { deger: '45', ad: '36 - 45 Kişi' }, { deger: '46', ad: '46 Kişi ve üstü' }
];
const AGIRLIK_KRITER = [
  { deger: '1500', ad: "1.500 kg'a kadar" }, { deger: '3500', ad: '1.501 - 3.500 kg' },
  { deger: '5000', ad: '3.501 - 5.000 kg' }, { deger: '10000', ad: '5.001 - 10.000 kg' },
  { deger: '20000', ad: '10.001 - 20.000 kg' }, { deger: '20001', ad: '20.001 kg ve üstü' }
];

/** MTV türüne göre "Kriter" listesi */
export function mtvKriterleri(tur) {
  if (tur === 'elektrikli') return ELEKTRIKLI_KRITER;
  if (tur === 'motosiklet') return MOTOSIKLET_KRITER;
  if (tur === 'minibus' || tur === 'otobus') return KISI_KRITER;
  if (tur === 'kamyonet' || tur === 'panelvan') return AGIRLIK_KRITER;
  return OTOMOBIL_KRITER;
}

export const MTV_YAS_GRUPLARI = [
  { deger: '0', ad: '1 - 3 Yaş' }, { deger: '1', ad: '4 - 6 Yaş' }, { deger: '2', ad: '7 - 11 Yaş' },
  { deger: '3', ad: '12 - 15 Yaş' }, { deger: '4', ad: '16 Yaş +' }
];
