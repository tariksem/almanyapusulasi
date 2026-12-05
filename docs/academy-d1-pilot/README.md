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
- **Taslak:** Author işinin son geçerli denemesi, Schema v2 belge taslağı (TR/EN/DE başlık & hedef, temel gerekli alanlar) ve birebir UTF-8 SHA-256 saklamadan başarılı tamamlanamaz. Taslaklar ayrı, değişmez ve yayımlanamaz. Bu hafif zarf doğrulaması tam pedagojik/schema kontrolü değildir. Bu aşamadan sonra gerçek A1-06 taslak aktarımı eklendi (aşağıdaki 5 Aralık bölümü); otomatik içerik üreticisi henüz yoktur.
- **Kalite:** Onaylı D.3.2/Schema v2 referans README'sindeki 16 kontrol grubu; gerçek artifact ve normalize içerik sürüm hash'ine sabitlenmiş aday, tek güncel QA işi/denemesi, her kapı için sonuç ve kanıt; başarısız, eksik veya eski deneme kanıtı önizleme onayı vermez. Yeni QA işi eski onayı anında geçersiz kılar. Kabul checklistinin tamamı, birleştirilmiş gruplar olarak korunur, otomatik geçer sayılmaz. Fiziksel telefon/gerçek öğrenci testi yeni bir kapı yapılmadı; Chrome ölçüleri ve otomatik kanıt zorunlu.
- **Sürüm seçimi:** Açık ve güncel önizleme onayı, aday + artifact + QA denemesi bağlı seçme/geri dönme kaydı. Önceki olay kimliğiyle compare-and-swap, değişmez tarihçe, daha önce seçilmiş ve hâlâ geçerli adaya rollback. Sadece yerel veri kayıtları; yayınlayıcı, gerçek onay kimlik doğrulaması, ağ veya üretim yayın komutu yok. `publications` ve `production_jobs` tablolarına yazılmaz.

Tekrarlamak için `d1-local-test` içinde (aynı SHA doğrulamalı fixtures ile):

```sh
npm run test:workflow
# Temiz ve kalıcı yerel D1 başlatmak için: var olmayan dizini belirtin.
npm run init:workflow -- /tmp/academy-workflow-local-new
```

`workflow/report.json` 38 yeni kontrolü; ayrıca önceki 68 D1 uyumluluk kontrolü yeniden geçti. `workflow/init-report.json` yeniden başlatma sonrası temiz kalıcı veritabanı doğrulamasıdır. 1.470 önceki satır birebir korundu. Test sırasında üretilen örnek taslaklar, kalite sonuçları, onaylar ve sürüm seçimleri tamamen sentetiktir, geçici test DB'sinde kalır; gerçek ders/medya/tarayıcı/pedagoji onayı değildir. Test işçisi yalnız localhost, test adaptörü güvenilir iç çağrılar içindir; ham SQL fixture yolu asla dağıtılmamalıdır.

## Gerçek ders taslağı → D1 → lokal statik çıktı — 5 Aralık 2026

`003_draft_ingestion.sql` ve `d1-local-test/pipeline/` gerçek A1-06 taslağını normalleştirir. Yeni çalışma **yalnız pilot dokümantasyon klasöründe**; üretim katalog/renderer/yayın dosyalarında değişiklik yoktur. Önceden kilitli TR/EN/DE, Schema v2, D.3.2, soru/seçenek kimlikleri ve mevcut sesler korunur.

- A1-06: Meslekler ve çalışma hayatına giriş. 5 ders, 15 öğrenme bloğu, 35 alıştırma + 16 sınav + 9 tekrar sorusu, 47 Türkçe okunuş etiketi ve 1 entegrasyon projesi. 5 mevcut MP3'ün orijinal bayt SHA-256, süre ve transkriptleri doğrulandı; yeni ses üretilmedi. Eğitimsel ve telaffuz incelemesi henüz bağımsız olarak tamamlanmadı.
- `author-a1-u06.py`: özgün, insan tarafından incelenebilir TR/EN/DE taslak kaynağı. `drafts/a1-u06.json`: gerçek Schema v2 belge taslağı; üretim kataloğuna eklenmez. Bu kaynak otonom bir yapay zekâ üreticisi değildir.
- `003_draft_ingestion.sql`: yalnız tamamlanmış geçerli author denemesi, planlı mevcut katalog yuvası ve hash eşleşmesinden sonra değişmez bir taslak sürümü bağlantısı. Başarısız son bağlantı bütün normalize eklemeleri geri alır; ekleme ve düzenleme guard'ları, bağlantı sonrası alt satırların değişmesini önler.
- `draft-rows.py` ve `read-version.mjs`: 194 yeni içerik satırı gerçek yerel D1'e tek atomik batch ile kaydedildi, ayrı sorgu rekonstrüksiyonu taslağı tam olarak geri verdi; workerd yeniden açılınca da eşleşti. 1.470 orijinal satır değişmedi, katalogdaki A1-06 planlı ve A1-05 beklemede kaldı.
- `run.mjs`: 52 sabit kaynak dosyası için Git blob SHA doğrulaması, mevcut Schema v2 normalizer/assessment ile 60 cevap anahtarı doğrulaması, gerçek Brand Guard, orijinal fixture build, geri okunan belgeden üç dilde noindex A1-06 sayfası; HTML modelindeki soru kimliği/cevap/yerelleştirme/kayıt eşlemesi, ses referansları ve panel sayısı doğrulandı. 12 fixture sayfası üretildi; bunların 3'ü ünite sayfası. Kaynak/çıktı hash manifesti üretildi.
- 15 yerel pipeline kontrolü geçti; önceki 68 D1 + 38 workflow regresyonu yeniden başarılı; **16 kalite grubundan yalnız 3'ü (schema_tr_en_de, audio_integrity, validate_brand_lock) ölçülerek geçildi, 13'ü beklemede**. Fixture build tüm depo build/verify değildir. Aday tarayıcı testi gerçek Chromium ikilisi bulunmadığı için 0 ölçüm, `blocked`. Tarayıcı atlaması açık çevre seçeneğidir; kendiliğinden başarısız testi geçerli saymaz. Eksik gerçek QA ile önizleme onayı verilemediği doğrulandı. Yayın kaydı 0. `pipeline/report.json`, `browser-report.json`, `artifact-manifest.json` kanıtı içerir.

### Tekrar üretim (yalnızca lokal/izole)

`pipeline/pinned-sources.json` listesindeki dosyaları belirtilen main commit'inden ayrı bir kaynak klasörüne alın; içerikleri değişmeden Git blob SHA'ları doğrulanır. Mevcut `fixtures` dosyalarını önceki aşamadaki gibi hazırlayın. Node 22.16+, Python 3 ve ffprobe gerekli. Tarayıcı testi için yerel Chromium ve Playwright gerekli; `CHROMIUM_BIN` ile çalıştırıcı yolu verilebilir. `d1-local-test` içinde npm ci sonrası:

```sh
python3 pipeline/author-a1-u06.py /path/to/pinned-source /tmp/a1-06-new.json
node pipeline/run.mjs /path/to/pinned-source /tmp/a1-06-new.json /tmp/academy-candidate-new
# Chromium yoksa yalnız kısmi yapısal test: farklı ve var olmayan output dizini kullanın.
ACADEMY_BROWSER_UNAVAILABLE=1 node pipeline/run.mjs /path/to/pinned-source pipeline/drafts/a1-u06.json /tmp/academy-candidate-partial-new
```

Çıktı dizini yeni olmalıdır ve kaynak/pilot klasörlerinin dışında olmalıdır. Bu komutlar hiçbir uzak D1, yayın, CI veya zamanlayıcı işlemi yapmaz. Yerel DB, kaynak kopyaları, HTML sayfaları ve MP3'ler Git'e eklenmez; tekrar üretilebilir manifest ve taslak kaynağı saklanır. Ham SQL test adaptörü sadece lokal ve güvenilir çağrılarda kullanılmalıdır. `run.mjs` bu aşamada katalogda mevcut planlı yuvaları (A1-06 gibi) destekler; A2/B1/B2 plan yuvalarının açık katalog materyalizasyonu aşağıdaki 5 Aralık seri üretim aşamasında eklendi.

## A1–B2 yerel katalog rezervasyonu ve seri taslak aktarımı — 5 Aralık 2026

**54 yerel ünite kaydı**: A1 12 (4 mevcut, A1-05 beklemede, 7 planlı), A2 12, B1 15, B2 15. `004_planned_slots.sql` yalnız A2/B1/B2 için 42 yeni yerel *planned* yuvayı açık işlemle rezerv eder. TR başlıklar müfredat taslağından aynen alınmış; EN/DE başlıklar ve Türkçe slug'lar bu pilot için hazırlanmıştır (yayın onayı değildir). Orijinal 12 katalog satırı değişmedi; `academy_source_catalog_units` orijinal kaynak kataloğunu ayırır. Yeni rezervasyonlar ve ilişkili ünite satırları değişmez; doğrudan ekleme, kaynak SHA/kimlik/başlık/durum/konum hatası ve yayın alanları reddedilir. Tek atomik batch, aynı içerikle tekrar güvenli; hatalı son kayıt bütün batch'i geri alır. Orijinal katalog yükleyicisi 54 kayıttan yalnız 4 mevcut üniteyi render edilebilir görür. Yeni slotlar otomatik iş/sürüm/rota üretmez.

- `curriculum/prepare.py` / `title-translations.json`: SHA doğrulamalı müfredat ve sabit ses kaynağından 42 rezervasyon spec'i, 49 yazılabilir ünitenin (4 mevcut ve A1-05 hariç) tekrar üretilebilir brief'i, 270 benzersiz ses yolu doğrulaması. `curriculum-index.json` tüm spec ve brief hash/index kanıtıdır; 245 uygun brief ses yolu. Tek ünite brief'i mevcut Almanca transkriptlerin tamamını, gerçek dosya yolu, süre, SHA-256, kaynak kimliği, dilbilgisi odağı, üç dilli başlık ve kilitli kuralların kaynak referansını içerir. Meta veriler 270 dosyanın bayt testinin yerine geçmez; eğitim taslağını bir model API'sinden otomatik istemez.
- `curriculum/test.mjs`: 11 yeni D1 kontrolü; aynı 42 kayıt idempotent, geçersiz batch geri alındı, yayınlık durum değişimi reddedildi, kaynak katalog ve 1.470 satır aynen korundu, restart başarılı.
- `author-a2-u01.py` / `drafts/a2-u01.json`: A2-01 Geçmiş deneyimler: Perfekt. 5 ders, 15 blok, 35 pratik + 16 sınav + 9 tekrar sorusu, 35 TR okunuş, bir proje. 5 mevcut MP3 bayt ve süre, transkript ve SHA eşleşmesi. Yeni ses oluşturulmadı. 169 normalize içerik satırı; yerel D1'dan geri okuma, orijinal Schema v2/assessment/Brand Guard ve üç dilde noindex HTML (12 fixture sayfası toplam) başarılı. `pipeline/evidence-a2-01/` 17 başarılı kısmi pipeline kontrolü, 3/16 tam kalite grubu geçildi, 13 beklemede. Tarayıcı 0 ölçüm, Chromium yerel çalıştırıcısı yok; bağımsız pedagojik/telaffuz ve tam CI henüz yok. Önizleme onayı/yayın yok.
- `curriculum/series.mjs`: yalnız açıkça verilen özgün JSON belgelerini önce sabit kurallar/cevaplar/gerçek MP3 ile doğrular, aynı tek kalıcı izole D1 içinde fenced author işine alır, atomik normalize eder ve bağımsız geri okur. İki taslak (A1-06 + A2-01) birlikte 363 normalize satır, 42 rezervasyon, 1.470 orijinal satır değişmedi; aynı belgenin yeniden işlenmesi yeni iş/taslak/sürüm oluşturmadı; restart sonrası iki belge eşit. 7 seri kontrolü. Henüz yalnız yeni, yerel, boş hedefi kabul eder; dış hizmet, yayın veya üretim QA geçişi yok. Her belge kendi atomik insert'ine sahiptir; tüm müfredat için tek işlem vaadi yok.
- Eski 68 D1 + 38 workflow + 15 A1-06 pipeline kontrolü yeniden başarılı. A1-06 artifact hash önceki testle aynı. 35 yeni kontrol (11 + 17 + 7) toplam 156 teknik kontrolün başarılı olduğunu gösterir; bu sayılar eğitimsel onay veya yayın QA sayısı değildir. Her iki yeni ders taslağı da planlı statüdedir.

Tekrar üretmek için `d1-local-test` içinde, önceki sabit fixture / kaynak klasörleri ile (A2-01 MP3'leri ayrıca `curriculum/a2-01-audio-pins.json` dosyasındaki commit ve Git blob SHA ile alınmalıdır):

```sh
python3 curriculum/prepare.py /path/to/pinned-source ../fixtures /tmp/new-index.json
python3 curriculum/prepare.py /path/to/pinned-source ../fixtures /tmp/a2-01-brief.json --unit A2-01
node curriculum/test.mjs /path/to/pinned-source /tmp/academy-slots-new
python3 pipeline/author-a2-u01.py /path/to/pinned-source /tmp/a2-01-new.json
node pipeline/run.mjs /path/to/pinned-source /tmp/a2-01-new.json /tmp/academy-a2-new
# Chromium eksikliğinde önceki açık kısmi test seçeneği kullanılabilir; kalite kapısı geçmez.
node curriculum/series.mjs /path/to/pinned-source ../fixtures /tmp/academy-series-new pipeline/drafts/a1-u06.json pipeline/drafts/a2-u01.json
```

Her çıktı yolu yeni olmalıdır. Tüm yollar yalnız pilot içindir; C1/C2, ayrı A1-05 PR #187, canlı katalog, ses varlıkları, zamanlayıcılar ve deployment değişmedi. Uzak D1 hesabına bağlantı doğrulanmadı.

## Sonraki uygulama aşaması
1. Ayrı GitHub taslak PR #188: 54 ünite planı, 42 future slot, 49 üretim brief'i ve iki gerçek ders taslağı yerel D1'de doğrulandı. 47 planlı ünite için henüz ders taslağı yok.
2. Gerçek içerik üreticisi adaptörü, artımlı kalıcı işlem ve hata sonrası güvenli devam; mevcut onaylı kurallar değişmeden seri üretim. Kullanıcı otomasyonları durdurmuş olduğundan kendiliğinden zamanlayıcı etkinleştirilmez.
3. Uzak test D1 aktarımı ve üretim düzeyi yetkilendirilmiş erişim katmanı; eksik tarayıcı, pedagojik/telaffuz, tüm depo CI ve kalite kapıları.
4. Ayrı onaydan sonra kontrollü gerçek yayın; eski içerik kaynakları korunur. Otomasyonlar ayrı onay olmadan etkinleştirilmez.

Bu paket SQLite ve Miniflare/workerd D1 ile doğrulandı; uzak Cloudflare hesabındaki D1, tarayıcı regresyonu, tüm CI ve üretim yayını henüz test edilmedi.
D1 resmi belgeleri: https://developers.cloudflare.com/d1/sql-api/sql-statements/ ; https://developers.cloudflare.com/d1/sql-api/foreign-keys/ ; https://developers.cloudflare.com/d1/platform/limits/


## Güncel yayın kaynaklarının merkezi kopyası — 5 Aralık 2026

A1-06, A2-01 ve A1-07 gerçek yayın PR'larıyla ana dala alınmıştır; bu pilot dalı ayrı kalır. `released-snapshot/README.md` güncel 54 yuvalı katalog ve 7 içerik sürümü için pinli, yeniden üretilebilir SQLite → yerel D1 aktarımı ve uzak test D1 bağlantı tanısını içerir. 2.077 satır, 36 ders, 473 soru, 40 ses referansı birebir ve kalıcı D1 geri okumasıyla doğrulandı. A1-07 için 7 seri aktarım kontrolü, 75 yeni first-win ölçümü (%100 görünür) ve gerçek PR CI geçti. `pusulaakademi-test` uzak D1 erişimi mevcut CI kimlik bilgileriyle HTTP 401/10000 döndü; uzak içeriğe yazılmadı. Açık `remote.py` işlemi yalnız tam eşleşen boş test DB'ye güvenli başlangıç için hazırlanmıştır; otomasyon veya canlı Worker bağlantısı eklemez. A1-05 tutulur, C1/C2 kapsam dışı.
