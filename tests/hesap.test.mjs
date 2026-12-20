// Hesap motoru testleri: `npm test`
//
// tests/veri/eski-surum-sonuclari.json, eski tek dosyalık sürümün (sw v11)
// tarayıcıda ürettiği gerçek ekran çıktılarıdır. Yeni motor, aynı form
// değerleriyle her kalemi kuruşuna ve yazımına kadar aynı üretmelidir.
// Başka bir örnek dosyası denemek için: ORNEK_DOSYASI=yol npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { hesapla } from '../js/engine/vergi.js';
import { hesaplaMtv } from '../js/engine/mtv.js';
import { otomatikOtvOrani } from '../js/engine/otv.js';
import { sayiOku, bicimle, yazarkenBicimle } from '../js/engine/sayi.js';
import { ekranMetinleri, gorunenSatirlar } from '../js/ui/gorunum.js';

const dosya = process.env.ORNEK_DOSYASI || new URL('./veri/eski-surum-sonuclari.json', import.meta.url);
const ornekler = JSON.parse(fs.readFileSync(dosya, 'utf8'));

test(`eski sürümle birebir aynı sonuç (${ornekler.length} örnek)`, () => {
  let farkli = 0;
  const ilkFarklar = [];
  for (const [i, o] of ornekler.entries()) {
    const s = hesapla(o.form, o.bayrak);
    const metin = ekranMetinleri(s);
    const satir = gorunenSatirlar(s);
    for (const [id, beklenen] of Object.entries(o.beklenen.metin)) {
      if (metin[id] !== beklenen) { farkli++; if (ilkFarklar.length < 10) ilkFarklar.push({ i, id, beklenen, bulunan: metin[id] }); }
    }
    for (const [id, durum] of Object.entries(o.beklenen.satir)) {
      if ((satir[id] ? 'shown' : 'hidden') !== durum) { farkli++; if (ilkFarklar.length < 10) ilkFarklar.push({ i, id, beklenen: durum }); }
    }
  }
  assert.equal(farkli, 0, JSON.stringify(ilkFarklar, null, 2));
});

test('sayı okuma ve yazma Türkçe biçimde', () => {
  assert.equal(sayiOku('1.234.567,89'), 1234567.89);
  assert.equal(sayiOku(''), 0);
  assert.equal(sayiOku('abc'), 0);
  assert.equal(bicimle(1234567.891, true), '1.234.567,89');
  assert.equal(bicimle(1234567.5), '1.234.568');
  assert.deepEqual(yazarkenBicimle('1234567,5', 9), { deger: '1.234.567,5', imlec: 11 });
});

test('varsayılan örnek: 100.500 € fatura, benzinli 1600–2000', () => {
  const s = hesapla({
    'calc-currency': 'EUR', 'calc-kur-eur': '51,1069', 'calc-fatura': '100.500', 'calc-yurtdisi': '100',
    'calc-yurtici': '25.000', 'calc-damga': '1.605,80', 'calc-kdv-oran': '20', 'calc-yakit': 'BENZİNLİ',
    'calc-motor': '1600-2000', 'mtv-tur': 'otomobil', 'mtv-tescil': 'post2018', 'mtv-yas': '0', 'mtv-hacim': '1800',
    'calc-gumruk': '2.000', 'calc-nakliye': '2.500', 'calc-tse-muh-tl': '13.000', 'calc-tse-harci-manual': '22.080'
  }, { teslim: 'CIF', tip: 'AVRUPA', otvManuel: false, kkdfKilitli: false, mtvOtoDeger: true });
  assert.equal(bicimle(s.cif, true), '5.136.243,45');
  assert.equal(s.otvO, 170); // matrah 1,65 milyonun üstünde
  assert.equal(s.mtv, 21251);
});

test('ÖTV oranı matrah eşiklerinde doğru kademeye geçer', () => {
  assert.equal(otomatikOtvOrani('BENZİNLİ', '1600-2000', 1650000), 150);
  assert.equal(otomatikOtvOrani('BENZİNLİ', '1600-2000', 1650000.01), 170);
  assert.equal(otomatikOtvOrani('ELEKTRİK', '<=160', 1650000), 25);
  assert.equal(otomatikOtvOrani('ELEKTRİK', '>160', 2000000), 75);
  assert.equal(otomatikOtvOrani('BENZİN HİBRİT', '3000+', 1), 220);
  assert.equal(otomatikOtvOrani('DİZEL', '2500-3000', 2750001), 220);
});

test('MTV: elektrikli %25, ticari araçta üç yaş grubu', () => {
  assert.equal(hesaplaMtv({ tur: 'elektrikli', tescil: 'post2018', hacim: 1300, yas: 0, deger: 0 }), 5750 * 0.25);
  assert.equal(hesaplaMtv({ tur: 'kamyonet', tescil: 'post2018', hacim: 3500, yas: 3, deger: 0 }), 7234);
  assert.equal(hesaplaMtv({ tur: 'otomobil', tescil: 'pre2018', hacim: 5000, yas: 4, deger: 0 }), 17705);
});
