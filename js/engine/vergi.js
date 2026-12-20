/**
 * Araç ithalatı vergi ve maliyet hesabı.
 *
 * Ekrandan bağımsızdır: formdaki ham metin değerlerini ({alanId: "1.234,56"})
 * ve birkaç durum bayrağını alır, tüm ara değerleri ve sonuçları döner.
 * İşlem sırası eski sürümle birebir aynıdır; kayan nokta sonuçları kuruşuna
 * kadar aynı çıksın diye toplama sıraları değiştirilmemelidir.
 */
import { sayiOku, bicimle } from './sayi.js';
import { otomatikOtvOrani } from './otv.js';
import { hesaplaMtv } from './mtv.js';
import { VARSAYILAN_KUR, AMERIKAN_EK_MASRAF_TL, TRT_ORANI } from './tablolar.js';

/**
 * @param {Record<string,string>} f  Form değerleri (alan id → metin)
 * @param {{teslim:'CIF'|'EXW', tip:'AVRUPA'|'AMERİKAN', otvManuel:boolean,
 *          kkdfKilitli:boolean, mtvOtoDeger:boolean}} b  Durum bayrakları
 */
export function hesapla(f, b) {
  const al = id => f[id] ?? '';
  const oku = id => sayiOku(al(id));

  // --- Kur ---
  const paraBirimi = al('calc-currency') || 'EUR';
  const kurEUR = oku('calc-kur-eur') || VARSAYILAN_KUR.EUR;
  const kurUSD = oku('calc-kur-usd') || VARSAYILAN_KUR.USD;
  const kur = paraBirimi === 'EUR' ? kurEUR : kurUSD;

  // --- Girdiler ---
  const fat = oku('calc-fatura'), nav = oku('calc-navlun'), sig = oku('calc-sigorta');
  const yd = oku('calc-yurtdisi'), yi = oku('calc-yurtici'), dmg = oku('calc-damga');
  const kdvO = oku('calc-kdv-oran'), atrO = oku('calc-atr-oran');
  const gvO = oku('calc-gv-oran'), ilvO = oku('calc-ilave-gv-oran'), kkdfOran = oku('calc-kkdf-oran');

  // --- KKDF: oran %0 ise 0; oran varsa ve elle girilmediyse faturadan hesaplanır.
  // Ekrana kuruşlu yazılıp geri okunduğu için tutar kuruşa yuvarlanmış olur.
  const fatTL = fat * kur;
  let kkdfKilitli = b.kkdfKilitli;
  let kkdfMetin = al('calc-kkdf-tutar');
  if (kkdfOran === 0) { kkdfKilitli = false; kkdfMetin = '0'; }
  else if (kkdfOran > 0 && !kkdfKilitli) kkdfMetin = bicimle(fatTL * (kkdfOran / 100), true);
  const kkdfTL = sayiOku(kkdfMetin);

  // --- CIF ve gümrük vergileri (CIF teslimde navlun/sigorta faturaya dahil) ---
  const nav2 = b.teslim === 'CIF' ? 0 : nav;
  const sig2 = b.teslim === 'CIF' ? 0 : sig;
  const topD = fat + nav2 + sig2 + yd;
  const nTL = nav2 * kur, sTL = sig2 * kur, cif = fatTL + nTL + sTL, ydTL = yd * kur;

  const gvM = cif + ydTL;
  const atrT = gvM * (atrO / 100), gvT = gvM * (gvO / 100), ilvT = gvM * (ilvO / 100);
  const araT = gvM + yi + kkdfTL;
  const trtMatrah = araT + dmg + gvT + ilvT;
  const trt = trtMatrah * TRT_ORANI;
  const otvM = trtMatrah + trt + atrT;

  // --- ÖTV oranı: otomatikse matraha göre seçilir ---
  const otvO = b.otvManuel
    ? (parseFloat(al('calc-otv-oran')) || 0)
    : otomatikOtvOrani(al('calc-yakit') || 'BENZİNLİ', al('calc-motor') || '1600-2000', otvM);

  const otvT = otvM * (otvO / 100);
  const kdvM = otvM + otvT;
  const kdvT = kdvM * (kdvO / 100);
  const topV = kdvT + trt + otvT + atrT + dmg + gvT + ilvT + kkdfTL;
  const aEUR = kur ? (topV / kur) + topD : 0;

  // --- Masraflar (döviz) — TL masraflar kura bölünür ---
  const dEUR = oku('calc-gumruk') + oku('calc-nakliye') + oku('calc-almanya') +
    (kur ? (oku('calc-ardiye-tl') + oku('calc-tse-harci-manual') + oku('calc-tse-muh-tl') +
      (b.tip === 'AMERİKAN' ? AMERIKAN_EK_MASRAF_TL : 0)) / kur : 0);

  // --- ÖTV'siz çekiş: ÖTV yatırılmadan gümrükte ödenecekler ---
  const otvSizKdvT = otvM * (kdvO / 100);
  const topVsiz = otvSizKdvT + trt + atrT + dmg + gvT + ilvT + kkdfTL;
  const otvsizDoviz = kur ? (topVsiz / kur) + topD + dEUR : 0;
  const otvsizTL = ((topVsiz / kur) + topD + dEUR) * kur;

  // --- MTV: istenirse taşıt değeri KDV matrahı (tam sayıya yuvarlanmış) alınır ---
  const mtvDegerMetin = b.mtvOtoDeger ? bicimle(kdvM) : al('mtv-deger');
  const mtv = hesaplaMtv({
    tur: al('mtv-tur') || 'otomobil',
    tescil: al('mtv-tescil') || 'post2018',
    hacim: parseInt(al('mtv-hacim') || '1600') || 0,
    yas: parseInt(al('mtv-yas') || '0') || 0,
    deger: parseFloat(String(mtvDegerMetin || '0').replace(/\./g, '').replace(/,/g, '.')) || 0
  });

  // --- Final: ÖTV oranı > 0 ise ÖTV'li; MTV yalnız ÖTV'li finale eklenir ---
  const otvli = otvO > 0;
  const mtvDahil = otvli && mtv > 0;
  const mtvFinal = mtvDahil ? mtv : 0;
  const genelDoviz = aEUR + dEUR + (kur ? mtvFinal / kur : 0);
  const genelTL = (aEUR + dEUR) * kur + mtvFinal;

  return {
    kur, paraBirimi, fatTL, cif, gvM, gvO, gvT, ilvO, ilvT, atrO, atrT, dmg,
    kkdfOran, kkdfTL, kkdfKilitli, trtMatrah, trt, otvM, otvO, otvT, kdvO, kdvM, kdvT, topV,
    otvSizKdvT, topVsiz, otvsizDoviz, otvsizTL,
    mtv, mtvDahil, otvli, genelDoviz, genelTL,
    // Hesap sırasında forma geri yazılan değerler
    form: { 'calc-kkdf-tutar': kkdfMetin, 'calc-otv-oran': String(otvO), 'mtv-deger': mtvDegerMetin }
  };
}
