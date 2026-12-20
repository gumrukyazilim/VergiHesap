/**
 * TCMB döviz satış kuru (EUR, USD). Önce portalın Apps Script ara servisi,
 * olmazsa TCMB today.xml açık CORS aracıları üzerinden denenir.
 */
const TCMB_PROXY_URL = 'https://script.google.com/macros/s/AKfycby0n1LaXDaznO6uBdM9DX8T-z7WQH2fVs9LPNMmlbGFI05YCKVarl-zXgry09p_-Io8kQ/exec';
const TCMB_XML = 'https://www.tcmb.gov.tr/kurlar/today.xml';
const CORS_ARACILARI = [
  u => 'https://api.codetabs.com/v1/proxy?quest=' + encodeURIComponent(u),
  u => 'https://api.allorigins.win/raw?url=' + encodeURIComponent(u)
];

function xmldenKur(xml, kod) {
  try {
    const doc = new DOMParser().parseFromString(xml, 'text/xml');
    for (const c of doc.getElementsByTagName('Currency')) {
      if (c.getAttribute('CurrencyCode') === kod) {
        const fs = c.getElementsByTagName('ForexSelling')[0];
        if (fs && fs.textContent) return parseFloat(fs.textContent);
      }
    }
  } catch (e) { /* bozuk yanıt */ }
  return null;
}

/** @returns {Promise<{eur:number, usd:number, tarih:string, resmi:boolean}|null>} */
export async function tcmbKuruGetir() {
  const bugun = new Date().toLocaleDateString('tr-TR');
  try {
    const r = await fetch(TCMB_PROXY_URL, { cache: 'no-store' });
    if (r.ok) {
      const d = await r.json();
      if (d && d.success && d.rates && d.rates.EUR && d.rates.USD) {
        return { eur: d.rates.EUR.forexSelling, usd: d.rates.USD.forexSelling, tarih: d.date || bugun, resmi: true };
      }
    }
  } catch (e) { /* sıradakini dene */ }
  for (const araci of CORS_ARACILARI) {
    try {
      const r = await fetch(araci(TCMB_XML), { cache: 'no-store' });
      if (r.ok) {
        const xml = await r.text();
        const eur = xmldenKur(xml, 'EUR'), usd = xmldenKur(xml, 'USD');
        if (eur && usd) return { eur, usd, tarih: bugun, resmi: false };
      }
    } catch (e) { /* sıradakini dene */ }
  }
  return null;
}

export function kuruSakla(k) {
  try { localStorage.setItem('vergihesap_kur', JSON.stringify({ eur: k.eur, usd: k.usd, date: k.tarih })); } catch (e) { /* yoksay */ }
}
