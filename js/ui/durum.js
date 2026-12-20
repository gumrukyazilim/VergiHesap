/**
 * Form değerlerinin cihazda saklanması (localStorage).
 * Anahtar ve alan adları eski sürümle aynıdır; kayıtlı veriler aynen yüklenir.
 */
export const DURUM_ANAHTARI = 'vergihesap_state';

/** Saklanan ve hesaba giren tüm form alanları */
export const FORM_ALANLARI = ['calc-currency', 'calc-kur-eur', 'calc-kur-usd', 'calc-yakit', 'calc-motor', 'calc-fatura',
  'calc-navlun', 'calc-sigorta', 'calc-yurtdisi', 'calc-kkdf-tutar', 'calc-yurtici', 'calc-damga',
  'calc-otv-oran', 'calc-kdv-oran', 'calc-gv-oran', 'calc-ilave-gv-oran', 'calc-kkdf-oran', 'calc-atr-oran',
  'calc-gumruk', 'calc-nakliye', 'calc-almanya', 'calc-ardiye-tl', 'calc-tse-muh-tl', 'calc-tse-harci-manual',
  'mtv-tur', 'mtv-tescil', 'mtv-yas', 'mtv-hacim', 'mtv-deger'];

export function kaydet(formDegerleri, bayrak) {
  try {
    const s = { ...formDegerleri };
    s._teslim = bayrak.teslim; s._tip = bayrak.tip; s._otvManuel = bayrak.otvManuel; s._oto = bayrak.mtvOtoDeger;
    localStorage.setItem(DURUM_ANAHTARI, JSON.stringify(s));
  } catch (e) { /* gizli sekme vb. — sessizce geç */ }
}

export function oku() {
  try { return JSON.parse(localStorage.getItem(DURUM_ANAHTARI) || 'null'); } catch (e) { return null; }
}
