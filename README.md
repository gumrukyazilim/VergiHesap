# Vergi Hesap

Araç ithalatında gümrük vergisi, ÖTV, KDV, TRT ve 2026 MTV hesaplayan, telefona
kurulabilen (PWA) web uygulaması. Kurulum veya derleme gerektirmez; dosyalar olduğu
gibi yayınlanır.

## Klasör yapısı

```
index.html            Sayfa iskeleti (alan id'leri eski sürümle aynı)
css/app.css           Tüm görünüm (açık/koyu tema, yazdırma/PDF)
js/engine/            Hesap motoru — ekrandan bağımsız, saf fonksiyonlar
  vergi.js            Ana hesap: CIF, GV, İlave GV, ATR'siz GV, KKDF, TRT, ÖTV, KDV, final
  otv.js              ÖTV oranının yakıt/motor/matraha göre otomatik seçimi
  mtv.js              2026 MTV tarifeleri
  tablolar.js         GTİP, ÖTV önerileri, oran listeleri, sabitler
  sayi.js             Türkçe sayı okuma/yazma
js/ui/                Ekran
  app.js              Formu okur, motoru çağırır, sonucu yazar
  gorunum.js          Sonuç → ekran metinleri
  durum.js            Cihazda saklama (localStorage, eski anahtarlarla uyumlu)
  kur.js              TCMB kuru
  pdf.js              Tek sayfa A4 PDF raporu
js/auth.js            Giriş / üyelik / tek cihaz kontrolü (Firebase)
sw.js                 Çevrimdışı önbellek
tests/                Hesap testleri
```

Oran veya tarife değişince yalnızca `js/engine/` altındaki ilgili tablo güncellenir.

## Test

```
npm test
```

`tests/veri/eski-surum-sonuclari.json`, eski tek dosyalık sürümün (önbellek v11)
600 farklı giriş için ürettiği gerçek ekran çıktılarıdır. Yeni motor her kalemi
kuruşuna ve yazımına kadar aynı üretmek zorundadır; hesapta bilerek bir değişiklik
yapıldığında bu dosya da yeniden üretilmelidir.
