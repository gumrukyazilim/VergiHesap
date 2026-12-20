/**
 * Hesap sonucunu ekranda gösterilecek metinlere çevirir (DOM'a dokunmaz).
 * Anahtarlar sayfadaki öğe id'leridir.
 */
import { bicimle, tutarYaz } from '../engine/sayi.js';

export function ekranMetinleri(s) {
  const tl = v => tutarYaz(v, false);
  const oran = v => '%' + v;
  const mtvMetin = bicimle(s.mtv) + ' ₺';
  return {
    // Özet
    'res-cif': tl(s.cif), 'res-gv-matrah': tl(s.gvM), 'res-gv-tutar': tl(s.gvT),
    'res-ilave-gv': tl(s.ilvT), 'res-atr-tutar': tl(s.atrT), 'res-damga': tl(s.dmg),
    'res-trt': tl(s.trt), 'res-otv-matrahi': tl(s.otvM), 'res-otv-tutar': tl(s.otvT),
    'res-kdv-matrahi': tl(s.kdvM), 'res-kdv-tutar': tl(s.kdvT), 'res-toplam-vergi': tl(s.topV),
    'res-otvsiz-eur': tutarYaz(s.otvsizDoviz, true), 'res-otvsiz-maliyet': tl(s.otvsizTL),
    // MTV
    'res-mtv-sonuc': mtvMetin, 'res-mtv-ozet': mtvMetin,
    'res-mtv-ozet-lbl': s.mtvDahil ? "MTV (final'e dahil)" : "MTV (final'e dahil değil)",
    // ÖTV'siz çekiş tablosu
    'ots-gv-m': tl(s.gvM), 'ots-gv-o': oran(s.gvO), 'ots-gv-t': tl(s.gvT),
    'ots-igv-m': tl(s.gvM), 'ots-igv-o': oran(s.ilvO), 'ots-igv-t': tl(s.ilvT),
    'ots-atr-m': tl(s.gvM), 'ots-atr-o': oran(s.atrO), 'ots-atr-t': tl(s.atrT),
    'ots-damga-t': tl(s.dmg),
    'ots-kkdf-m': tl(s.fatTL), 'ots-kkdf-o': oran(s.kkdfOran), 'ots-kkdf-t': tl(s.kkdfTL),
    'ots-trt-m': tl(s.trtMatrah), 'ots-trt-t': tl(s.trt),
    'ots-kdv-m': tl(s.otvM), 'ots-kdv-o': oran(s.kdvO), 'ots-kdv-t': tl(s.otvSizKdvT),
    'ots-toplam': tl(s.topVsiz),
    // Final
    'finalbar-baslik': s.otvli ? "ÖTV'Lİ FİNAL" : "ÖTV'SİZ FİNAL",
    'finalbar-mtv': s.mtvDahil ? 'MTV DAHİL' : 'MTV HARİÇ',
    'res-genel-eur': tutarYaz(s.genelDoviz, true), 'res-genel-maliyet': tl(s.genelTL)
  };
}

/** ÖTV'siz tabloda tutarı 0 olan satırlar gizlenir (KDV ve toplam her zaman görünür) */
export function gorunenSatirlar(s) {
  return {
    'ots-row-gv': s.gvT > 0, 'ots-row-igv': s.ilvT > 0, 'ots-row-atr': s.atrT > 0,
    'ots-row-damga': s.dmg > 0, 'ots-row-kkdf': s.kkdfTL > 0, 'ots-row-trt': s.trt > 0
  };
}
