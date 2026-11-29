# P4 Kinderkrankengeld rehberi — 29 Kasım 2026

## Önceki yayın

[PR #162](https://github.com/tariksem/almanyapusulasi/pull/162) main dalına `445fabfa06b0caf2b79ad33a1a8229c8be9a5cc0` ile birleşti. PKV rehberinin TR/EN/DE rotalarında HTTP 200, 29 Kasım doğrulama tarihi ve 77.400/69.750 € güncel açıklamaları doğrulandı. Almanca Blue Card seyahat rehberinin title, H1 ve Open Graph başlığı eşleşti. [Site Quality Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46307143098), [Cloudflare](https://github.com/tariksem/almanyapusulasi/actions/runs/46307143104), [GitHub Pages](https://github.com/tariksem/almanyapusulasi/actions/runs/46307143155) ve [Browser Privacy and CSP Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46307289161) başarılı.

## Görünür doğrulama tarihi — bağımsız canlı tarama

Sekiz alt site haritasından 1.116 benzersiz URL okundu; tamamı HTTP 200. Ana içerikten HTML işaretleri, script/style/noscript çıkarıldı; doğrulama veya kaynak kontrolü ifadesi ve yakınında (en çok 90 karakter) açık gün/ay/yıl veya ay/yıl kalıbı arandı. Site haritası lastmod ve JSON-LD tarihleri sayılmadı. Önceki çalıştırmanın kesin regex listesi depoda bulunmadığından sonuç önceki 511 sayısıyla doğrudan karşılaştırılamaz. Bu ayrı, sözcük temelli tarama olup gerçek editoryal doğrulamanın yerine geçmez.

| Dil | URL | Tam gün/ay/yıl | Ay/yıl | Yalnız güncelleme/durum | Eşleşme yok |
| --- | ---: | ---: | ---: | ---: | ---: |
| TR | 376 | 182 | 1 | 63 | 130 |
| EN | 370 | 173 | 0 | 38 | 159 |
| DE | 370 | 175 | 0 | 62 | 133 |
| Toplam | 1.116 | 530 | 1 | 163 | 422 |

585 URL bu yöntemde doğrulama tarihine eşleşmedi; bunların 195'i eski kuyrukta yüksek risk kategorisindedir. Gün/ay/yıl şartıyla aday sayısı 586. Kinderkrankengeld TR doğrulama tarihine eşleşiyor; EN yalnız güncelleme tarihi, DE eşleşme yok. Yeni EN/DE metninde doğrulama tarihi kapsamıyla birlikte gösterilecek; bu üç sayfadan başka sayfalara tarih damgası eklenmedi.

## Kaynak karşılaştırması ve değişiklik

- **Rota:** `/kinderkrankengeld-2026/` ve EN/DE karşılıkları. Önceki içerik 15/30/35/70 günleri doğru veriyordu; hastane refakati için yalnızca ayrı ve daha geniş bir hak olabileceğini belirtiyor, gerekli hastane belgesini ve yıllık kotayı açıklamıyordu. EN/DE metninde yaş sınırı ve Krankengeld hakkı da açık değildi.
- **Yeni içerik:** SGB V § 45 fıkra 1 ve 2a uyarınca 2026 normal hak rakamları değişmedi. Evde bakım koşulları üç dilde eşitlendi. Fıkra 1a'daki tıbben gerekli yatılı refakat hakkı bir ebeveyn için ve gerekli refakat süresince ayrı; 15/30 ve 35/70 normal kotalarından düşülmez. Hastane refakatin süresini, çocuk 9 yaşını doldurmuşsa ayrıca tıbbi gerekçeyi belgeler. Örnek: normal 15 iş gününden 5 kullanılmışsa, ayrı refakat hakkıyla 8 gün geçse bile normal hakta 10 iş günü kalır.
- **Resmî kaynaklar:** [SGB V § 45 fıkra 1, 1a, 2a, 3](https://www.gesetze-im-internet.de/sgb_5/__45.html), [BMG — Kinderkrankengeld SSS](https://www.bundesgesundheitsministerium.de/themen/praevention/kindergesundheit/faq-kinderkrankengeld/), [Bundesportal — Kinderkrankengeld başvurusu ve gerekli belgeler](https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99134014080002/herausgeber/LeiKa-584384/region/00). Doğrulama bu açıklamalarla sınırlı; bireysel sigorta ve başka özel yardım türleri Krankenkasse değerlendirmesine tabidir.
- **Dosyalar:** TR HTML, mevcut aile-bakım çeviri kataloğundaki yalnız Kinderkrankengeld EN/DE kaydı, bu rapor ve kuyruk. URL, canonical, tasarım, eşik veri seti, affiliate, noindex ve hesaplayıcılarda değişiklik yok.

## Yayın öncesi test ve durum

- Üretim sırası: translated guides, calculators, priority guides, bulk i18n; çıktıdan üç dilde 6 bölüm, 11 metin kontrolü, 2 yeni resmî kaynak bağlantısı ve canonical doğrulandı. Diğer JSON kayıtları içerik olarak aynı.
- Priority guides, family parity, family care, i18n registry, bulk i18n, brand lock ve git diff --check başarılı.
- **İncelendi:** Resmî kaynak kontrolü ve teknik doğrulama tamamlandı. Site sahibi 29 Kasım 2026 tarihinde PR #163 kapsamındaki hukuki açıklama değişikliklerini onayladı ve değişen EN/DE metinlerinin insan incelemesi teyidini verdi. İlk [Site Quality Audit](https://github.com/tariksem/almanyapusulasi/actions/runs/46308376858) başarılı. Bu kayıt yalnız değiştirilen ve burada belirtilen kapsamı içerir; inceleme teyidi site metnini değiştirmez.
