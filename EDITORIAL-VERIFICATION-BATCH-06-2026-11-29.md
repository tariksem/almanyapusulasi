# P4 Anmeldung rehberi — 29 Kasım 2026

## Önceki yayın ve tarih envanteri

[PR #163](https://github.com/tariksem/almanyapusulasi/pull/163) `936f4894e10aa99d58c02780d092d3df36a151d9` ile yayımlandı. Üç Kinderkrankengeld rotası HTTP 200; tarih, içerik ve kota kontrolleri 33/33; canonical, karşılıklı hreflang ve iki yeni resmî kaynağın sayfalarda bulunması doğrulandı. [Site Quality Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46308618532), [Cloudflare](https://github.com/tariksem/almanyapusulasi/actions/runs/46308618538) ile [Browser Privacy and CSP Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46308766541) başarılı. Paralel [GitHub Pages](https://github.com/tariksem/almanyapusulasi/actions/runs/46308618647) ilk denemede dağıtım paketini listede bulamadı; ikinci denemede aynı adlı iki paket saptadı. Ana Cloudflare yayını etkilenmedi; yapılandırma değiştirilmedi.

Parti 05’in aynı yeni tarih eşleştirme yöntemiyle 1.116 canlı URL yeniden kontrol edildi; tamamı HTTP 200.

| Dil | URL | Tam gün/ay/yıl | Ay/yıl | Yalnız güncelleme/durum | Eşleşme yok |
| --- | ---: | ---: | ---: | ---: | ---: |
| TR | 376 | 182 | 1 | 63 | 130 |
| EN | 370 | 174 | 0 | 37 | 159 |
| DE | 370 | 176 | 0 | 62 | 132 |
| Toplam | 1.116 | 532 | 1 | 162 | 421 |

583 aday (önceki 585), bunlardan 193'ü önceki yüksek risk grubunda. Yalnız tam tarih kriterinde 584 aday. Bu sözcük temelli ölçüm kaynak doğrulamasının kendisi değildir.

## Kaynak karşılaştırması ve değişiklik

**Rota:** `/almanya-adres-kaydi-anmeldung/` ile EN/DE karşılıkları. Yaşam Ansiklopedisi'ndeki ayrı kısa pratik Anmeldung içeriği bu parti kapsamında değiştirilmedi.

| Önceki metin | Kaynakla doğrulanan yeni açıklama |
| --- | --- |
| İki haftalık Anmeldung, genel Ummeldung bilgisi | Fiilî Einzug tarihinden iki hafta; ülke içinde yeni konut almadan ayrılmada Abmeldung iki hafta içinde, en erken çıkıştan bir hafta önce. [BMG § 17](https://www.gesetze-im-internet.de/bmg/__17.html) |
| Wohnungsgeber belgesindeki alanlar ve gecikme | Konut sağlayıcısı malik değilse malik adı da zorunlu, iki haftalık süre, zamanında verilmezse derhal bildirim; elektronik referans/alternatif yöntem, sahte adres yasağı. [BMG § 19](https://www.gesetze-im-internet.de/bmg/__19.html), [§ 23](https://www.gesetze-im-internet.de/bmg/__23.html), [§ 23a](https://www.gesetze-im-internet.de/bmg/__23a.html) |
| Randevu ağırlıklı işlem açıklaması | Belediyenin katılımına ve kimlik doğrulama şartlarına bağlı, Almanya içi taşınmalarda ücretsiz elektronik hizmet; yurt dışından ilk kez yerleşmede uygunluğu varsaymama. Randevu yokluğu otomatik süre uzatımı değildir. [Resmî e-anmeldung](https://wohnsitzanmeldung.gov.de/haeufig-gestellte-fragen), [Bundesportal](https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99115005104000) |
| Meldebestätigung ve çocuklar genel anlatılıyordu | Ücretsiz Anmeldung teyidi ile sonradan istenebilen Meldebescheinigung ayrımı; 16 yaş altı sorumluluğu, ebeveyninin evine alınan Almanya doğumlu bebek için ayrıca kayıt gerekmemesi; aynı taşınma verileri olan ailenin ortak formu. [BMG § 24](https://www.gesetze-im-internet.de/bmg/__24.html), [§ 18](https://www.gesetze-im-internet.de/bmg/__18.html), [§ 17](https://www.gesetze-im-internet.de/bmg/__17.html), [§ 23](https://www.gesetze-im-internet.de/bmg/__23.html) |
| Geçici konaklama genel olarak istisna olabiliyordu | Almanya'da kayıtlı olup geçici konutta kalanlarda altı ay; normalde yurt dışında oturan ve burada kayıtlı olmayan geçici konuklarda üç ay eşiği. Süre sonrası iki haftalık kayıt yükümlülüğü; Almanya’ya yerleşme ile geçici kalış farkı ve özel otel kayıt koşulları; özel gruplarda ayrı düzenlemeler. [BMG § 27](https://www.gesetze-im-internet.de/bmg/__27.html), [§ 29](https://www.gesetze-im-internet.de/bmg/__29.html) |
| Steuer-ID'nin postayla gelebileceği, Rundfunkbeitrag yazısı | İlk kayıtta otomatik atama, ömür boyu aynı numara, üç ay içinde yazı yoksa BZSt'ye başvuru; konutun yayın katkısı için taşınma bildirimi ve aynı konutun mevcut dokuz haneli numarası. [BZSt](https://online.portal.bzst.de/SharedDocs/Leistungsbeschreibung/DE/erneute_mitteilung_der_ID-Nr.html), [Beitragsservice Meldedaten](https://www.rundfunkbeitrag.de/meldedaten), [taşınma rehberi](https://www.rundfunkbeitrag.de/presse-und-aktuelles/servicethemen/worauf-muessen-sie-bei-einem-umzug-achten) |

Yerel belediyelerin belge listesi ve münferit durumları ayrı değerlendirilir. Doğrulama yukarıdaki kalemlerle sınırlıdır.

## Test ve durum

- TR kaynak HTML ve tek Anmeldung EN/DE katalog kaydı değişti. Diğer JSON girdileri değişmedi; rota, canonical, tasarım, noindex, hesaplayıcı, resmî eşik veri seti ve affiliate ayarlarına dokunulmadı.
- Üretim sırası ve priority guide, i18n registry, bulk i18n, brand lock testleri geçti. Üç dilde 19 bölüm, 14 içerik kontrolü, doğru canonical; 14 benzersiz resmî bağlantı her dilde mevcut ve HTTP 200. İlgisiz JSON girdileri aynı; git diff --check başarılı.
- **İncelendi:** Kaynak ve teknik kontrol tamamlandı. Site sahibi 29 Kasım 2026 tarihinde PR #164 kapsamındaki hukuki açıklamaları ve değişen EN/DE metinlerini onayladı, insan incelemesini teyit etti. İlk [Site Quality Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46309729001) başarılı. Bu kayıt yalnız belirtilen değişiklik kapsamına ilişkindir; inceleme kaydı site içeriğini değiştirmez.
