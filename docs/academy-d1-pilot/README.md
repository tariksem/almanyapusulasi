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

## Üretim kontrol düzlemi — 3 Aralık 2026 (yalnızca yerel D1)

`002_workflow.sql` mevcut 20 içerik tablosuna dokunmadan plan, iş, deneme/audit, taslak, aday, kalite kanıtı, önizleme onayı ve sürüm geçmişi ekler. 54 plan kaydı: 4 mevcut, A1-05 ayrı PR #187 nedeniyle beklemede, 49 planlı. C1/C2 pilot dışında. Başlatıldığında sıfır iş, taslak, onay, önizleme ve yayın vardır.

- **İş sırası:** Yalnız açık enqueue; aynı üniteye tek aktif iş; idempotency key, FIFO claim, atomik lease, heartbeat, token fencing, sınırlandırılmış retry, değişmez iş olay geçmişi. Planlı A2/B1/B2 ünitelerine iş açmak onları kataloğa eklemez.
- **Taslak:** Author işinin son geçerli denemesi, Schema v2 belge taslağı (TR/EN/DE başlık & hedef, temel gerekli alanlar) ve birebir UTF-8 SHA-256 saklamadan başarılı tamamlanamaz. Taslaklar ayrı, değişmez ve yayımlanamaz. Bu hafif zarf doğrulaması tam pedagojik/schema kontrolü değildir. Normalize edilmiş içerik sürümü oluşturma/gerçek üretici bağlantısı henüz yoktur.
- **Kalite:** Onaylı D.3.2/Schema v2 referans README'sindeki 16 kontrol grubu; gerçek artifact ve normalize içerik sürüm hash'ine sabitlenmiş aday, tek güncel QA işi/denemesi, her kapı için sonuç ve kanıt; başarısız, eksik veya eski deneme kanıtı önizleme onayı vermez. Yeni QA işi eski onayı anında geçersiz kılar. Kabul checklistinin tamamı, birleştirilmiş gruplar olarak korunur, otomatik geçer sayılmaz. Fiziksel telefon/gerçek öğrenci testi yeni bir kapı yapılmadı; Chrome ölçüleri ve otomatik kanıt zorunlu.
- **Sürüm seçimi:** Açık ve güncel önizleme onayı, aday + artifact + QA denemesi bağlı seçme/geri dönme kaydı. Önceki olay kimliğiyle compare-and-swap, değişmez tarihçe, daha önce seçilmiş ve hâlâ geçerli adaya rollback. Sadece yerel veri kayıtları; yayınlayıcı, gerçek onay kimlik doğrulaması, ağ veya üretim yayın komutu yok. `publications` ve `production_jobs` tablolarına yazılmaz.

Tekrarlamak için `d1-local-test` içinde (aynı SHA doğrulamalı fixtures ile):

```sh
npm run test:workflow
# Temiz ve kalıcı yerel D1 başlatmak için: var olmayan dizini belirtin.
npm run init:workflow -- /tmp/academy-workflow-local-new
```

`workflow/report.json` 38 yeni kontrolü; ayrıca önceki 68 D1 uyumluluk kontrolü yeniden geçti. `workflow/init-report.json` yeniden başlatma sonrası temiz kalıcı veritabanı doğrulamasıdır. 1.470 önceki satır birebir korundu. Test sırasında üretilen örnek taslaklar, kalite sonuçları, onaylar ve sürüm seçimleri tamamen sentetiktir, geçici test DB'sinde kalır; gerçek ders/medya/tarayıcı/pedagoji onayı değildir. Test işçisi yalnız localhost, test adaptörü güvenilir iç çağrılar içindir; ham SQL fixture yolu asla dağıtılmamalıdır.

## Sonraki uygulama aşaması
1. Ayrı GitHub taslak PR #188 açıldı. Kullanıcı ayrı uzak test veritabanı açtığını bildirdi; erişim/aktarım henüz doğrulanmadı.
2. D1 migration, parametreli toplu aktarım, eşdeğerlik ve izolasyon yerel Miniflare/workerd ortamında geçti. Uzak test D1 aktarımı ve üretim düzeyi erişim katmanı bekliyor.
3. Yerel iş kontrol düzlemi, atomik lease, taslak staging, kalite kapıları ve önizleme/rollback kayıtları doğrulandı. Gerçek içerik üreticisi, normalize taslak aktarımı, gerçek QA çalıştırıcıları, yetkili onay kimliği ve statik yayın adaptörü bekliyor.
4. D.3.2 build ve mevcut tüm kalite kapılarına entegrasyon; yayın öncesi yayın sürümü sabitleme/geri dönüş denemesi.
5. Onaydan sonra kontrollü gerçek yayın; eski içerik kaynakları korunur. Otomasyonlar ayrı onay olmadan etkinleştirilmez.

Bu paket yerel SQLite ve Miniflare/workerd D1 ile doğrulandı; uzak Cloudflare hesabındaki D1 çalışması, tarayıcı regresyonu, tüm CI ve üretim yayını henüz test edilmedi.
D1 resmi belgeleri: https://developers.cloudflare.com/d1/sql-api/sql-statements/ ; https://developers.cloudflare.com/d1/sql-api/foreign-keys/ ; https://developers.cloudflare.com/d1/platform/limits/
