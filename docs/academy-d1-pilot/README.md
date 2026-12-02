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

## Sonraki uygulama aşaması (henüz yapılmadı)
1. Ayrı GitHub taslak PR ve D1 test veritabanı için açık yetki.
2. D1 üzerinde gerçek migration, parametreli toplu aktarım, eşdeğerlik ve izolasyon testleri; içerik parçaları için erişim katmanı.
3. Üretim işleri için atomik lease, tekrar deneme, çakışma kontrolü ve yayın kalite kapıları. Tablolar pilotta mevcuttur ancak iş orkestrasyonu ve üretim yayınlama henüz uygulanmadı.
4. D.3.2 build ve mevcut tüm kalite kapılarına entegrasyon; yayın öncesi yayın sürümü sabitleme/geri dönüş denemesi.
5. Onaydan sonra kontrollü gerçek yayın; eski içerik kaynakları korunur. Otomasyonlar ayrı onay olmadan etkinleştirilmez.

Bu paket yerel SQLite ile doğrulandı; gerçek Cloudflare D1 çalışması, tarayıcı regresyonu, tüm CI ve üretim yayını henüz test edilmedi.
D1 resmi belgeleri: https://developers.cloudflare.com/d1/sql-api/sql-statements/ ; https://developers.cloudflare.com/d1/sql-api/foreign-keys/ ; https://developers.cloudflare.com/d1/platform/limits/
