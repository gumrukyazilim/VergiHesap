/**
 * Tek sayfalık A4 vergi & maliyet raporu.
 * Ekrandaki sonuçlardan rapor HTML'i kurulur; html2canvas + jsPDF ile PDF
 * indirilir. Kütüphaneler yalnız ilk PDF'te yüklenir (açılış hızlı kalsın);
 * yüklenemezse tarayıcının yazdır penceresine düşülür.
 */
const KUTUPHANELER = ['vendor/html2canvas.min.js', 'vendor/jspdf.umd.min.js'];
let yukleniyor = null;

function scriptYukle(src) {
  return new Promise((ok, hata) => {
    const s = document.createElement('script');
    s.src = src; s.onload = ok; s.onerror = hata;
    document.head.appendChild(s);
  });
}
function kutuphaneleriYukle() {
  if (window.jspdf && window.jspdf.jsPDF && typeof window.html2canvas === 'function') return Promise.resolve();
  if (!yukleniyor) yukleniyor = Promise.all(KUTUPHANELER.map(scriptYukle)).catch(e => { yukleniyor = null; throw e; });
  return yukleniyor;
}

const kacis = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** @param {{menşe:string, teslim:string, otvli:boolean, mtvDahil:boolean}} d */
function raporHtml(d) {
  const g = id => document.getElementById(id);
  const v = id => (g(id) ? g(id).value : '');
  const r = id => (g(id) ? g(id).textContent : '');
  const secim = id => { const e = g(id); return (e && e.selectedIndex >= 0) ? e.options[e.selectedIndex].text : v(id); };
  const usd = v('calc-currency') === 'USD';
  const sym = usd ? '$' : '€';
  const kur = usd ? v('calc-kur-usd') : v('calc-kur-eur');
  const simdi = new Date();
  const tarih = simdi.toLocaleDateString('tr-TR');
  const saat = simdi.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  const otvOran = v('calc-otv-oran');
  const it = (k, val) => `<div class="pr-item"><span class="k">${kacis(k)}</span><b>${kacis(val)}</b></div>`;
  const tr = (k, val, hl) => `<tr${hl ? ' class="hl"' : ''}><td class="k">${kacis(k)}</td><td class="v">${kacis(val)}</td></tr>`;

  const arac = it('Yakıt', secim('calc-yakit')) + it('Motor Hacmi', secim('calc-motor')) +
    it('GTİP', r('gtip-display').replace('GTİP: ', '')) + it('Menşe', d.tip) +
    it('Teslim', d.teslim) + it('Para / Kur', v('calc-currency') + ' · ' + kur);

  const fatura = it('Fatura', v('calc-fatura') + ' ' + sym) + it('Navlun', v('calc-navlun') + ' ' + sym) +
    it('Sigorta', v('calc-sigorta') + ' ' + sym) + it('Yurt Dışı', v('calc-yurtdisi') + ' ' + sym) +
    it('KKDF', v('calc-kkdf-tutar') + ' ₺') + it('Yurt İçi', v('calc-yurtici') + ' ₺') +
    it('Damga V.', v('calc-damga') + ' ₺') + it('Gümrük H.', v('calc-gumruk') + ' ' + sym) +
    it('Nakliye', v('calc-nakliye') + ' ' + sym) + it('Almanya', v('calc-almanya') + ' ' + sym) +
    it('Ardiye', v('calc-ardiye-tl') + ' ₺') + it('TSE Müh.', v('calc-tse-muh-tl') + ' ₺') +
    it('TSE Harcı', v('calc-tse-harci-manual') + ' ₺');

  // ÖTV'siz çekiş — ekranda gizli (0) satırlar rapora girmez
  const ots = (satirId, ad, oranId, tutarId) => {
    const row = g(satirId);
    if (row && row.style.display === 'none') return '';
    return tr(ad + (oranId ? ' (' + r(oranId) + ')' : ''), r(tutarId));
  };
  const otsTablo = ots('ots-row-gv', 'Gümrük V.', 'ots-gv-o', 'ots-gv-t') +
    ots('ots-row-igv', 'İlave GV', 'ots-igv-o', 'ots-igv-t') +
    ots('ots-row-atr', "ATR'siz GV", 'ots-atr-o', 'ots-atr-t') +
    ots('ots-row-damga', 'Damga V.', null, 'ots-damga-t') +
    ots('ots-row-kkdf', 'KKDF', 'ots-kkdf-o', 'ots-kkdf-t') +
    ots('ots-row-trt', 'TRT (%0.8)', null, 'ots-trt-t') +
    ots('ots-row-kdv', 'G.Giriş KDV', 'ots-kdv-o', 'ots-kdv-t') +
    `<tr class="hl2"><td class="k">GÜMRÜK TOPLAMI (ÖTV'siz)</td><td class="v">${kacis(r('ots-toplam'))}</td></tr>`;

  const tablo = tr('CIF Kıymet', r('res-cif')) + tr('GV Matrahı', r('res-gv-matrah')) +
    tr('Gümrük V. Tutarı', r('res-gv-tutar')) + tr('İlave GV', r('res-ilave-gv')) +
    tr("ATR'siz GV", r('res-atr-tutar')) + tr('Damga Vergisi', r('res-damga')) +
    tr('TRT (%0.8)', r('res-trt')) + tr('ÖTV Matrahı', r('res-otv-matrahi')) +
    tr('Hesaplanan ÖTV (%' + otvOran + ')', r('res-otv-tutar'), true) +
    tr('KDV Matrahı', r('res-kdv-matrahi')) + tr('KDV Tutarı', r('res-kdv-tutar')) +
    tr('VERGİ TOPLAMI', r('res-toplam-vergi'), true) + tr('2026 Yıllık MTV', r('res-mtv-sonuc'));

  const finalBaslik = d.otvli ? "ÖTV'Lİ FİNAL" : "ÖTV'SİZ FİNAL";
  return `<div class="pr">
    <div class="pr-head"><div><div class="pr-brand">VERGİ<span>HESAP</span></div>
      <div class="pr-sub">Araç İthalat Vergi &amp; Maliyet Raporu</div></div>
      <div class="pr-meta">${tarih}<br>${saat}</div></div>
    <div class="pr-sec">Araç Bilgileri</div><div class="pr-grid">${arac}</div>
    <div class="pr-sec">Fatura &amp; Masraflar</div><div class="pr-grid">${fatura}</div>
    <div class="pr-sec">Vergi Dökümü (${d.otvli ? "ÖTV'li" : "ÖTV'siz"})</div><table class="pr-t"><tbody>${tablo}</tbody></table>
    <div class="pr-sec">ÖTV'siz Çekiş — Gümrükte Ödenecek</div><table class="pr-t"><tbody>${otsTablo}</tbody></table>
    <div class="pr-sec">Sonuç</div>
    <div class="pr-final otvsiz"><div class="lbl">ÖTV'SİZ FİNAL</div>
      <div class="amt"><div class="eur">${kacis(r('res-otvsiz-eur'))}</div><div class="tl">${kacis(r('res-otvsiz-maliyet'))}</div></div></div>
    <div class="pr-final otvli"><div class="lbl">${finalBaslik} <span style="font-weight:600;font-size:10px;">(${d.mtvDahil ? 'MTV dahil' : 'MTV hariç'})</span></div>
      <div class="amt"><div class="eur">${kacis(r('res-genel-eur'))}</div><div class="tl">${kacis(r('res-genel-maliyet'))}</div></div></div>
    <div class="pr-foot">Bu rapor Vergi Hesap uygulamasıyla ${tarih} tarihinde üretilmiştir. Yalnızca ön bilgi amaçlıdır; resmî beyan / gümrük belgesi değildir.</div>
  </div>`;
}

export async function pdfOlustur(d) {
  const alan = document.getElementById('print-area');
  alan.innerHTML = raporHtml(d);
  const butonlar = [...document.querySelectorAll('.btn-pdf')];
  butonlar.forEach(b => { b.disabled = true; });
  const eskiStil = alan.style.cssText;
  try {
    await kutuphaneleriYukle();
    alan.style.cssText = 'display:block;position:fixed;left:-10000px;top:0;width:760px;background:#fff;padding:6px;box-sizing:border-box;';
    const canvas = await window.html2canvas(alan, { scale: 2, backgroundColor: '#ffffff', logging: false });
    const img = canvas.toDataURL('image/jpeg', 0.95);
    const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
    const pw = 210, ph = 297, m = 10, gW = pw - 2 * m, gH = ph - 2 * m;
    let iw = gW, ih = canvas.height * gW / canvas.width;
    if (ih > gH) { ih = gH; iw = canvas.width * gH / canvas.height; } // tek sayfaya sığdır
    pdf.addImage(img, 'JPEG', (pw - iw) / 2, m, iw, ih);
    pdf.save('VergiHesap-' + new Date().toISOString().slice(0, 10) + '.pdf');
  } catch (e) {
    console.warn('PDF üretilemedi, yazdırmaya geçiliyor:', e);
    setTimeout(() => window.print(), 60);
  } finally {
    alan.style.cssText = eskiStil;
    butonlar.forEach(b => { b.disabled = false; });
  }
}
