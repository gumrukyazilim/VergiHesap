/**
 * Sayı okuma ve biçimlendirme (Türkçe yazım: 1.234.567,89).
 * Hesap motorunun ekranla aynı sonucu vermesi için bu iki fonksiyon
 * eski sürümdeki gV() ve fmt() ile birebir aynı davranır.
 */

/** "1.234,56" → 1234.56 ; boş/geçersiz → 0 */
export function sayiOku(deger) {
  if (deger === null || deger === undefined || deger === '') return 0;
  return parseFloat(String(deger).replace(/\./g, '').replace(/,/g, '.').trim()) || 0;
}

/** 1234.56 → "1.234,56" (kurus=true) ya da "1.235" (kurus=false) */
export function bicimle(v, kurus) {
  if (v === null || v === undefined || v === '') return '-';
  const n = typeof v === 'string' ? parseFloat(v.replace(/\./g, '').replace(',', '.')) : v;
  if (isNaN(n)) return v;
  const fd = kurus ? 2 : 0;
  return n.toLocaleString('tr-TR', { minimumFractionDigits: fd, maximumFractionDigits: fd });
}

/** Kuruşlu tutar + para simgesi: "1.234,56 ₺" ya da "1.234,56 €" */
export function tutarYaz(v, eur) {
  return bicimle(v, true) + (eur ? ' €' : ' ₺');
}

/**
 * Yazarken tutar alanını biçimlendirir (binlik nokta, ondalık virgül)
 * ve imleç konumunu korur. Saf fonksiyon: { deger, imlec } döner.
 */
export function yazarkenBicimle(eski, imlec) {
  let v = eski.replace(/[^0-9,]/g, '');
  let p = v.split(',');
  if (p.length > 2) v = p[0] + ',' + p.slice(1).join('');
  p = v.split(',');
  const tam = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const yeni = p.length > 1 ? tam + ',' + p[1] : tam;
  return { deger: yeni, imlec: imlec + (yeni.length - eski.length) };
}
