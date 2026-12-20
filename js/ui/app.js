/**
 * Vergi Hesap — ekran bağlantıları.
 * Hesabın kendisi js/engine/ altındadır; bu dosya yalnızca formu okur,
 * motoru çağırır ve sonucu ekrana yazar.
 */
import { hesapla } from '../engine/vergi.js';
import { yazarkenBicimle } from '../engine/sayi.js';
import {
  YAKIT_TIPLERI, MOTOR_SECENEKLERI, ELEKTRIK_MOTOR_SECENEKLERI, VARSAYILAN_MOTOR,
  GTIP_TABLOSU, VARSAYILAN_GTIP, OTV_ONERI, VARSAYILAN_OTV_ONERI,
  OTV_ORANLARI, GV_ORANLARI, ILAVE_GV_ORANLARI, KKDF_ORANLARI, ATRSIZ_GV_ORANLARI,
  MENSE, MOTOR_MTV_KRITERI, MTV_TURLERI, MTV_YAS_GRUPLARI, mtvKriterleri
} from '../engine/tablolar.js';
import { ekranMetinleri, gorunenSatirlar } from './gorunum.js';
import { FORM_ALANLARI, kaydet, oku } from './durum.js';
import { tcmbKuruGetir, kuruSakla } from './kur.js';
import { pdfOlustur } from './pdf.js';

const $ = id => document.getElementById(id);
const deger = id => $(id)?.value || '';

/** Formdaki değerlerin dışında hesaba giren durumlar */
const durum = { teslim: 'CIF', tip: 'AVRUPA', otvManuel: false, kkdfKilitli: false, hazir: false };
let sonSonuc = null;

/* ---------- Seçim listeleri ---------- */
function doldur(sel, liste) {
  sel.replaceChildren(...liste.map(o => {
    const op = new Option(o.ad, o.deger);
    if (o.secili) op.defaultSelected = op.selected = true;
    return op;
  }));
}
const oranListesi = (dizi, varsayilan, etiket = {}) =>
  dizi.map(n => ({ deger: String(n), ad: etiket[n] || String(n), secili: n === varsayilan }));
const listede = (sel, v) => Array.prototype.some.call(sel.options, o => o.value === v);

function motorSecenekleri(yakit) {
  const sel = $('calc-motor'), once = sel.value;
  if (yakit === 'ELEKTRİK') {
    doldur(sel, ELEKTRIK_MOTOR_SECENEKLERI);
    if (once === '<=160' || once === '>160') sel.value = once;
  } else {
    doldur(sel, MOTOR_SECENEKLERI);
    sel.value = listede(sel, once) ? once : VARSAYILAN_MOTOR;
  }
}

function gtipGuncelle() {
  const yakit = deger('calc-yakit'), motor = deger('calc-motor');
  $('gtip-display').textContent = 'GTİP: ' + ((GTIP_TABLOSU[yakit] || {})[motor] || VARSAYILAN_GTIP);
  if (!durum.otvManuel) {
    const s = $('calc-otv-oran');
    s.value = String((OTV_ONERI[yakit] || {})[motor] || VARSAYILAN_OTV_ONERI);
    if (!s.value) s.value = '220';
  }
}

/** Motor hacmini MTV kriterine yansıt */
function mtvKriteriEsitle() {
  const hedef = MOTOR_MTV_KRITERI[deger('calc-motor')];
  const sel = $('mtv-hacim');
  if (hedef && listede(sel, hedef)) sel.value = hedef;
}
/** Elektrikli araç seçilince MTV türü "Tam Elektrikli", diğerlerinde "Otomobil" */
function mtvTuruEsitle() {
  const hedef = deger('calc-yakit') === 'ELEKTRİK' ? 'elektrikli' : 'otomobil';
  if ($('mtv-tur').value !== hedef) { $('mtv-tur').value = hedef; mtvTurDegisti(); }
}

function otvOtomatigeDon() { durum.otvManuel = false; $('otv-oto').checked = true; }
function yakitDegisti() { otvOtomatigeDon(); motorSecenekleri(deger('calc-yakit')); mtvTuruEsitle(); gtipGuncelle(); mtvKriteriEsitle(); hesapla_(); }
function motorDegisti() { otvOtomatigeDon(); gtipGuncelle(); mtvKriteriEsitle(); hesapla_(); }

function mtvTurDegisti() {
  const sel = $('mtv-hacim'), once = sel.value;
  doldur(sel, mtvKriterleri(deger('mtv-tur')));
  if (listede(sel, once)) sel.value = once;
  mtvKriteriEsitle();
  hesapla_();
}

/* ---------- Segment düğmeleri ---------- */
function segmentIsaretle(segId, v) {
  for (const b of $(segId).querySelectorAll('button')) b.classList.toggle('on', b.dataset.v === v);
}
function teslimSec(v) { durum.teslim = v; segmentIsaretle('seg-teslim', v); hesapla_(); }
function menseIpucu() { $('tip-hint').textContent = (MENSE[durum.tip] || MENSE.AVRUPA).ipucu; }
function menseSec(v) {
  durum.tip = v; segmentIsaretle('seg-tip', v);
  const m = MENSE[v] || MENSE.AVRUPA;
  $('calc-ilave-gv-oran').value = m.ilaveGv; $('calc-gv-oran').value = m.gv;
  menseIpucu();
  hesapla_();
}

/* ---------- Hesap ve ekran ---------- */
function formuOku() {
  const f = {};
  for (const id of FORM_ALANLARI) { const e = $(id); if (e) f[id] = e.value; }
  return f;
}
function bayraklar() {
  return { teslim: durum.teslim, tip: durum.tip, otvManuel: durum.otvManuel,
    kkdfKilitli: durum.kkdfKilitli, mtvOtoDeger: $('mtv-oto-deger').checked };
}
function degerYaz(id, v) { const e = $(id); if (e && e.value !== v) e.value = v; }

function hesapla_() {
  const b = bayraklar();
  const s = hesapla(formuOku(), b);
  sonSonuc = s;

  // Hesabın forma geri yazdığı alanlar
  durum.kkdfKilitli = s.kkdfKilitli;
  degerYaz('calc-kkdf-tutar', s.form['calc-kkdf-tutar']);
  if (!b.otvManuel) {
    const sel = $('calc-otv-oran');
    if (parseFloat(sel.value) !== s.otvO) { sel.value = String(s.otvO); if (!sel.value) sel.value = '220'; }
  }
  if (b.mtvOtoDeger) degerYaz('mtv-deger', s.form['mtv-deger']);

  // Sonuçlar
  for (const [id, metin] of Object.entries(ekranMetinleri(s))) {
    const e = $(id); if (e) e.textContent = metin;
    for (const a of document.querySelectorAll(`[data-ayna="${id}"]`)) a.textContent = metin;
  }
  for (const [id, gorunur] of Object.entries(gorunenSatirlar(s))) $(id).style.display = gorunur ? '' : 'none';

  if (durum.hazir) kaydet(formuOku(), bayraklar()); // açılış bitmeden kayıtlı veri ezilmesin
}

/* ---------- Kayıtlı durumu yükle ---------- */
function durumuYukle() {
  const s = oku();
  if (!s) return;
  if (s['calc-yakit']) { $('calc-yakit').value = s['calc-yakit']; motorSecenekleri(s['calc-yakit']); }
  if (s['mtv-tur']) { $('mtv-tur').value = s['mtv-tur']; mtvTurDegisti(); }
  for (const id of FORM_ALANLARI) if (s[id] !== undefined) { const e = $(id); if (e) e.value = s[id]; }
  if (s._teslim) { durum.teslim = s._teslim; segmentIsaretle('seg-teslim', durum.teslim); }
  if (s._tip) { durum.tip = s._tip; segmentIsaretle('seg-tip', durum.tip); menseIpucu(); }
  durum.otvManuel = !!s._otvManuel; $('otv-oto').checked = !durum.otvManuel;
  if (s._oto !== undefined) $('mtv-oto-deger').checked = s._oto;
}

/* ---------- TCMB kuru ---------- */
function kurDurumu(metin, renk) { const s = $('kur-status'); s.textContent = metin; s.style.color = renk || ''; }
async function kurCek(otomatik) {
  const btn = $('kur-btn');
  kurDurumu('TCMB bağlanıyor...');
  btn.disabled = true;
  try {
    const k = await tcmbKuruGetir();
    if (!k) { kurDurumu(otomatik ? 'Kur elle girilebilir' : '✗ Kur çekilemedi (elle girin)', 'var(--orange)'); return; }
    $('calc-kur-eur').value = Number(k.eur).toFixed(4).replace('.', ',');
    $('calc-kur-usd').value = Number(k.usd).toFixed(4).replace('.', ',');
    hesapla_();
    kurDurumu(k.resmi ? `✓ TCMB Resmî (${k.tarih})` : `✓ TCMB (${k.tarih})`, 'var(--green)');
    kuruSakla(k);
  } finally { btn.disabled = false; }
}

/* ---------- Tema ---------- */
function temaDegistir() {
  const r = document.documentElement, cur = r.getAttribute('data-theme');
  const koyuSistem = window.matchMedia && matchMedia('(prefers-color-scheme:dark)').matches;
  const yeni = cur === 'dark' ? 'light' : cur === 'light' ? 'dark' : (koyuSistem ? 'light' : 'dark');
  r.setAttribute('data-theme', yeni);
  try { localStorage.setItem('vergihesap_theme', yeni); } catch (e) { /* yoksay */ }
}

/* ---------- Bölüm menüsü: dokununca kaydır, kaydırınca işaretle ---------- */
function bolumMenusu() {
  const linkler = [...document.querySelectorAll('.nav a')];
  const isaretle = id => linkler.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + id));
  for (const a of linkler) a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice(1);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    isaretle(id);
  });
  if (!('IntersectionObserver' in window)) return;
  const gozcu = new IntersectionObserver(girdiler => {
    const gorunen = girdiler.filter(g => g.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (gorunen) isaretle(gorunen.target.id);
  }, { rootMargin: '-80px 0px -55% 0px' });
  document.querySelectorAll('main > section').forEach(s => gozcu.observe(s));
}

/* ---------- Olaylar ---------- */
const TUTAR_ALANLARI = ['calc-fatura', 'calc-navlun', 'calc-sigorta', 'calc-yurtdisi', 'calc-kkdf-tutar', 'calc-yurtici',
  'calc-damga', 'calc-gumruk', 'calc-nakliye', 'calc-almanya', 'calc-ardiye-tl', 'calc-tse-muh-tl',
  'calc-tse-harci-manual', 'mtv-deger', 'calc-kur-eur', 'calc-kur-usd'];

function paraSimgesi() {
  const c = deger('calc-currency') === 'USD' ? '$' : '€';
  document.querySelectorAll('.cur').forEach(s => { s.textContent = c; });
}

function olaylariBagla() {
  for (const id of TUTAR_ALANLARI) {
    const e = $(id);
    e.addEventListener('input', () => {
      if (id === 'mtv-deger') $('mtv-oto-deger').checked = false; // elle değer girildi
      const { deger: yeni, imlec } = yazarkenBicimle(e.value, e.selectionStart ?? e.value.length);
      if (yeni !== e.value) { e.value = yeni; try { e.setSelectionRange(imlec, imlec); } catch (x) { /* yoksay */ } }
      hesapla_();
    });
  }
  $('calc-kkdf-tutar').addEventListener('focus', () => { durum.kkdfKilitli = true; });
  $('calc-kdv-oran').addEventListener('input', hesapla_);
  for (const id of ['calc-gv-oran', 'calc-ilave-gv-oran', 'calc-kkdf-oran', 'calc-atr-oran', 'mtv-tescil', 'mtv-yas', 'mtv-hacim', 'mtv-oto-deger']) {
    $(id).addEventListener('change', hesapla_);
  }
  $('calc-currency').addEventListener('change', () => { paraSimgesi(); hesapla_(); });
  $('calc-yakit').addEventListener('change', yakitDegisti);
  $('calc-motor').addEventListener('change', motorDegisti);
  $('mtv-tur').addEventListener('change', mtvTurDegisti);
  $('calc-otv-oran').addEventListener('change', () => { durum.otvManuel = true; $('otv-oto').checked = false; hesapla_(); });
  $('otv-oto').addEventListener('change', e => { durum.otvManuel = !e.target.checked; hesapla_(); });
  $('seg-tip').addEventListener('click', e => { const b = e.target.closest('button'); if (b) menseSec(b.dataset.v); });
  $('seg-teslim').addEventListener('click', e => { const b = e.target.closest('button'); if (b) teslimSec(b.dataset.v); });
  $('kur-btn').addEventListener('click', () => kurCek(false));
  $('theme-btn').addEventListener('click', temaDegistir);
  const pdf = () => pdfOlustur({ tip: durum.tip, teslim: durum.teslim, otvli: sonSonuc?.otvli ?? true, mtvDahil: sonSonuc?.mtvDahil ?? true });
  document.querySelectorAll('.btn-pdf, #btn-pdf-ust').forEach(b => b.addEventListener('click', pdf));
  const cikis = $('btn-cikis');
  if (typeof window.cikisYap === 'function') cikis.addEventListener('click', () => window.cikisYap());
  else cikis.hidden = true; // giriş modülü yoksa (önizleme) çıkış düğmesi gizlenir
}

/* ---------- Başlat ---------- */
function baslat() {
  doldur($('calc-yakit'), YAKIT_TIPLERI);
  doldur($('calc-otv-oran'), oranListesi(OTV_ORANLARI, 220));
  doldur($('calc-gv-oran'), oranListesi(GV_ORANLARI, 0));
  doldur($('calc-ilave-gv-oran'), oranListesi(ILAVE_GV_ORANLARI, 0, { 40: '40 (Çin)' }));
  doldur($('calc-kkdf-oran'), oranListesi(KKDF_ORANLARI, 0));
  doldur($('calc-atr-oran'), oranListesi(ATRSIZ_GV_ORANLARI, 0));
  doldur($('mtv-tur'), MTV_TURLERI.map((t, i) => ({ ...t, secili: i === 0 })));
  doldur($('mtv-yas'), MTV_YAS_GRUPLARI);

  motorSecenekleri('BENZİNLİ');
  mtvTurDegisti();
  olaylariBagla();
  paraSimgesi();
  durumuYukle();
  paraSimgesi();
  gtipGuncelle();
  durum.hazir = true;
  hesapla_();
  bolumMenusu();
  if (navigator.onLine !== false) setTimeout(() => kurCek(true), 300);
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
}

baslat();
