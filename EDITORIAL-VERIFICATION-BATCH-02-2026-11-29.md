# P4 canlı tarih envanteri ve vergi rehberleri — 29 Kasım 2026

Canlı tarama tabanı: `9596ec4b72a254f6ebf66feaa99da7008d00d871` (PR #159). Ana site haritasındaki sekiz alt dosyadan 1.116 benzersiz URL alındı. Tamamı HTTP 200 ile HTML döndürdü.

## Görünür tarih envanteri

TR, EN ve DE ana içeriklerinde doğrulama veya kaynak kontrolü ifadesiyle birlikte görünen tarih arandı. Tam tarihler ve ay/yıl düzeyindeki tarihler ayrı sayıldı. Tek başına içerik güncellemesi, tarihli mevzuat örneği, yayın tarihi, site haritası `lastmod` ve yapılandırılmış veri doğrulama tarihi olarak kullanılmadı. Bu yöntem sözcük ve tarih eşleşmesini ölçer. Sayfalardaki iddiaların doğruluğu hakkında tek başına sonuç vermez.

| Dil | URL | Tam doğrulama tarihi | Yalnız ay ve yıl | Yalnız güncelleme veya durum tarihi | Tarih işareti bulunamadı |
| --- | ---: | ---: | ---: | ---: | ---: |
| TR | 376 | 191 | 1 | 65 | 119 |
| EN | 370 | 208 | 1 | 22 | 139 |
| DE | 370 | 198 | 0 | 63 | 109 |
| Toplam | 1.116 | 597 | 2 | 150 | 367 |

- **517 URL** için görünür doğrulamaya bağlanmış tarih saptanmadı. Ay ve yıl ile sınırlı iki kayıt da tam gün isteyen incelemeye dahil edilirse sayı 519.
- Önceki 480 URL’nin 50’sinde artık taramaya uyan bir doğrulama tarihi var. 430 URL aday olarak kalıyor ve tarama bunlara 87 yeni aday ekledi. Önceki envanterin tarih kalıpları bire bir belirlenemediğinden farkın tamamı yayın değişikliğine atfedilemez.
- İlk sınıflandırmada 429 URL rehber ve araç adayı, 78 URL dizin, konu merkezi ya da kurumsal sayfa, 10 URL haber adayı. Rehber ve araç adaylarının 168’i eski kuyrukta yüksek riskli olarak işaretli. Yeni adayların risk derecesi ayrı bir içerik değerlendirmesi gerektiriyor.
- Sıradaki inceleme havuzu, etki ve iddia türüne göre ücret ve vergi araçları, oturum ve vatandaşlık rehberleri, GKV/PKV ve aile yardımları, kira ile temel bankacılık koşullarından oluşuyor. Sayfa düzeyinde birincil kaynak karşılaştırması tamamlanınca kapsamı belirtilen tarih eklenir.

## Öncelikli vergi rehberleri

| Rota | Önceki metin | Kaynak doğrulaması ve düzenleme |
| --- | --- | --- |
| `/steuererklaerung-son-tarih/` | 2026 gelirleri için 31 Temmuz 2027 belirtiliyordu. Danışmanlı beyan için genel şubat kuralı vardı. | 31 Temmuz 2027 Cumartesi. Genel süre, § 108 Abs. 3 AO uyarınca 2 Ağustos 2027’ye kayıyor. Danışmanlı zorunlu 2025 beyanı için 28 Şubat 2027 Pazar olduğundan tarih 1 Mart 2027. Danışmanlı zorunlu 2026 beyanı için genel tarih 29 Şubat 2028. 2025 yılı danışmansız zorunlu beyanı 31 Temmuz 2026 idi. Gönüllü 2025 beyanı 31 Aralık 2029’a kadar yetkili daireye ulaşmalı. Uzatma ve gecikme zammı açıklaması AO’ya bağlandı. [§ 149 AO](https://www.gesetze-im-internet.de/ao_1977/__149.html), [§ 108 AO](https://www.gesetze-im-internet.de/ao_1977/__108.html), [§ 109 AO](https://www.gesetze-im-internet.de/ao_1977/__109.html), [BMF § 152 AO](https://ao.bundesfinanzministerium.de/ao/2026/Abgabenordnung/Vierter-Teil/Zweiter-Abschnitt/Zweiter-Unterabschnitt/Paragraf-152/inhalt.html), [ELSTER 2025](https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_est_ufa_10_2025). |
| `/evli-ciftler-vergi-sinifi-secimi/` | Evlilikte IV/IV ve III/V ile IV/IV mit Faktor seçenekleri açıklanıyordu. Tek eşin başvurusu ve beyan zorunluluğu belirsiz ifade edilmişti. | IV/IV başlangıç kombinasyonu ve 2026’da geçerli diğer iki seçenek kaynakla karşılaştırıldı. 30 Kasım, eşlerin yıl içinde talep ettiği değişikliğin aynı yıl dikkate alınmasıyla ilişkilendirildi. III veya V’ten IV’e geçişte tek eşin başvurusu, Faktorverfahren ve birlikte vergilendirilen eşler için § 46 Abs. 2 Nr. 3a şartları açıklandı. [§ 38b EStG](https://www.gesetze-im-internet.de/estg/__38b.html), [§ 39 EStG](https://www.gesetze-im-internet.de/estg/__39.html), [§ 39f EStG](https://www.gesetze-im-internet.de/estg/__39f.html), [§ 46 EStG](https://www.gesetze-im-internet.de/estg/__46.html), [ELSTER 2026](https://www.elster.de/eportal/helpGlobal?themaGlobal=help_elevermaessigung_2026), [Familienportal](https://familienportal.de/familienportal/familienleistungen/elterngeld/faq). |

Adım adım vergi beyannamesi rehberinde (`/almanyada-vergi-beyannamesi/`) de aynı eski tarih vardı. Danışmansız zorunlu 2025 ve 2026 beyanlarının süreleri ilgili bölümde düzeltildi ve kısmi doğrulama açıkça bu bölümle sınırlandı. [§ 108 AO](https://www.gesetze-im-internet.de/ao_1977/__108.html), [§ 149 AO](https://www.gesetze-im-internet.de/ao_1977/__149.html) ve [ELSTER 2025](https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_est_ufa_10_2025).

Rehberlere eklenen tarihler, yukarıdaki vergi kurallarıyla sınırlı. İlk envanterdeki diğer sayfalara tarih eklenmedi. Bireysel Finanzamt yazıları ve özel süre kuralları kendi koşullarına göre değerlendirilir.

Site sahibi, [PR #160](https://github.com/tariksem/almanyapusulasi/pull/160) kapsamındaki EN/DE değişikliklerinin insan incelemesinden geçtiğini teyit etti. Bu kayıt üç rehberdeki değiştirilen ifadeleri kapsar.
