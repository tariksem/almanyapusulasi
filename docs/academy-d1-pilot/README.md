# PusulaAkademi — Veritabanı Pilot Paketi / ADR-001 taslağı
Tarih: 2 Aralık 2026

## Karar
PusulaMix'ten bağımsız Cloudflare D1 ilişkisel içerik ve yayın veritabanı; mevcut Schema v2/D.3.2 tüketicileri için eşdeğer veri çıktısı. Çok dilli, özgün soru/yanıt/seçenek kimlikleri, çalışma sırası, içerik metni, Türkçe okunuş ve ses meta verisi aynen korunur. Bu pilot merkezi içerik içindir, öğrenci bilgisi toplamaz.

## Paket
- 001_content.sql: ilişkisel şema, sürüm, içerik, üretim planı, kalite ve yayın kayıtları.
- migrate.py: yerel SQLite içe/dışa aktarım ve doğrulama. Mevcut veritabanının üzerine yazmaz.
- export_d1.py: yalnız boş, izole test veritabanı için şema + kayıt SQL’i oluşturur. Yerelde karşılaştırmalı replay testi yapar; yayın, görev veya değiştirilmiş sürüm kaydı varsa dışa aktarımı reddeder.
- report.json: gerçek kaynak verisiyle son başarılı denemenin sonucu.
- sources.json: tekrar üretilebilir kaynak kimlikleri (Git blob SHA).

## Mevcut durum
- 4 yayıma hazır A1 ünitesi, 21 ders, 67 blok, 293 soru, 25 mevcut ses kaydı, 308 kelime kaydı, 334 okunuş kaydı içe alındı.
- 54 A1–B2 ünite planı ve 270 ses yolu (müfredat taslağı; gerçek yayın statüsünden ayrı) kaydedildi.
- Tüm dört ünite JSON semantiği ve kanonik SHA-256 bakımından yeniden üretim sonrası aynı. Katalog geri dönüşü, SQLite bütünlüğü ve yabancı anahtar kontrolü başarılı.
- Ses dosyası meta verisi korunuyor; ses baytları çekilmedi veya değiştirilmedi.
- Mevcut onaylı öğrenci kayıtları, tarayıcı davranışı, sınav değerlendirmesi ve canlı sayfa çıktıları bu aşamada değiştirilmedi. C1/C2 ve açık A1-05 çalışması bu pilot dışında.

## Tekrar çalıştırma
Kaynakları sources.json içinde verilen Git ref ve dosya yollarından alın, ayrı fixtures dizinine kaynak dosya adlarıyla koyun. Müfredat dokümanını curriculum.md olarak kaydedin. Python 3 (standart kütüphane):
    python3 migrate.py --fixtures fixtures --db pilot.sqlite --output results
Program mevcut DB'yi ezmez.

İzole **boş test** D1 veritabanı için SQL üretimi (mevcut herhangi bir DB'ye uygulanmamalıdır):

    python3 export_d1.py --db pilot.sqlite --output test-seed.sql

SQL tekrar oynatılarak tüm tablo satırları karşılaştırılır. 100 KB üzeri tek INSERT reddedilir. Üretilen veriler GitHub'a eklenmez; kaynaklar zaten depoda.

## Miniflare/workerd yerel D1 doğrulaması — 3 Aralık 2026

Aynı kaynak dosyaları değiştirmeden, iki ayrı yerel D1 bağlayıcısında 68 kontrol başarıyla tamamlandı (`d1-local-test/report.json`). İlk bağlayıcı gerçek D1 `prepare`/`bind`/`batch` işlemleriyle, ikincisi hazırlanmış SQL seed'in doğrudan oynatılmasıyla dolduruldu. Her iki veritabanında 20 tablo, 1.470 satır, dört ünite ve katalog birebir karşılaştırıldı; D1 üzerinden Schema v2 yeniden üretildi. Yabancı anahtar, şema sürümü, atomik toplu işlem geri alma, bağlayıcı izolasyonu ve workerd yeniden başlatıldıktan sonra kalıcı satır eşitliği doğrulandı. Kullanılan sürümler sabitlenmiştir (Miniflare 4.20260730.0, workerd 1.20260730.1).

Tekrarlamak için önce yukarıdaki `fixtures` dosyalarını hazırlayın (blob SHA doğrulaması otomatik). Node 22.16+ ve Python 3 gereklidir. `d1-local-test` içinde:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
# İsteğe bağlı: yalnız YENİ bir dizinde yerel D1 veritabanını kalıcı tut ve yeniden açmayı da test et:
node test-d1.mjs ../fixtures report.json /tmp/academy-d1-local-new
```

Varsayılan test geçici veritabanları kullanır (66 kontrol); kalıcı seçenek 68 kontrol yapar ve var olan dizini reddeder. İşçi yalnız loopback üzerinde test için çalışır; gerçek Cloudflare bağları, ağdan CF meta verisi alma, kimlik bilgileri veya dağıtım yoktur. `worker.mjs` yalnız test içindir; canlıya yüklenmemelidir. `node_modules`, yerel veritabanı dosyaları, fixture kopyaları ve seed GitHub'a eklenmez. Bu aşama gerçek uzak D1 testinin yerine geçmez.

## Sonraki uygulama aşaması
1. Ayrı GitHub taslak PR #188 açıldı. Kullanıcı ayrı uzak test veritabanı açtığını bildirdi; erişim/aktarım henüz doğrulanmadı.
2. D1 migration, parametreli toplu aktarım, eşdeğerlik ve izolasyon yerel Miniflare/workerd ortamında geçti. Uzak test D1 aktarımı ve üretim düzeyi erişim katmanı bekliyor.
3. Üretim işleri için atomik lease, tekrar deneme, çakışma kontrolü ve yayın kalite kapıları. Tablolar pilotta mevcuttur ancak iş orkestrasyonu ve üretim yayınlama henüz uygulanmadı.
4. D.3.2 build ve mevcut tüm kalite kapılarına entegrasyon; yayın öncesi yayın sürümü sabitleme/geri dönüş denemesi.
5. Onaydan sonra kontrollü gerçek yayın; eski içerik kaynakları korunur. Otomasyonlar ayrı onay olmadan etkinleştirilmez.

Bu paket yerel SQLite ve Miniflare/workerd D1 ile doğrulandı; uzak Cloudflare hesabındaki D1 çalışması, tarayıcı regresyonu, tüm CI ve üretim yayını henüz test edilmedi.
D1 resmi belgeleri: https://developers.cloudflare.com/d1/sql-api/sql-statements/ ; https://developers.cloudflare.com/d1/sql-api/foreign-keys/ ; https://developers.cloudflare.com/d1/platform/limits/
