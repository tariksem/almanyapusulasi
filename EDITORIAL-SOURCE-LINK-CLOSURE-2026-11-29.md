# Resmî kaynak bağlantıları kapanış kaydı — 29 Kasım 2026

Bu kayıt, `EDITORIAL-SOURCE-LINK-FOLLOWUP-2026-11-29.md` ve
`EDITORIAL-SOURCE-LINK-RECHECK-2026-11-29.md` içinde açık bırakılan dört
bağlantının içerik uygunluğu kontrolünü ve alınan kararı belgeler.

## Sonuç

| Konu | Eski bağlantı | Yeni bağlantı | Doğrulama ve karar |
| --- | --- | --- | --- |
| Elternzeit kaynak listesi | Familienportal içindeki tek bir “Elternzeit'i bölme” sorusu | `https://familienportal.de/familienportal/familienleistungen/elternzeit/faq` | Federal Aile Portalı'nın genel Elternzeit SSS dizini 29 Kasım 2026'da HTTP 200 verdi. Tek bir alt başlık yerine rehberdeki bütün izin ve süre konularını kapsayan resmî dizin kullanıldı. |
| Bundespolizei Ekim 2026 sınır istatistiği | Bundespolizei PDF dosyası | `https://bundespolizei.de/aktuelles/meldungen/unerlaubte-einreisen-an-allen-land-luft-und-seegrenzen-stand-4-november-2026` | Resmî HTML açıklaması aynı 4 Kasım 2026 istatistiğini ve haberde kullanılan 3.270 ile 40.193 sayılarını içeriyor. Bu istemcide sonraki otomatik istek bağlantı sıfırlamasıyla sonuçlandı; bu geçici erişim sonucu “ölü bağlantı” kanıtı sayılmadı. PDF yerine daha kararlı resmî HTML kaynağı seçildi. |
| Türkiye çok vatandaşlık bildirimi | NVI “Çok Vatandaşlık” sayfası | `https://www.konsolosluk.gov.tr/Faq/Index` | T.C. Dışişleri Bakanlığı Konsolosluk Portalı SSS'si “Çok Vatandaşlık bildirimi” ve “Yabancı ülke vatandaşlığımı nereye bildirmeliyim?” yanıtlarını içeriyor. Yurt dışı başvurusunun dış temsilciliklere bizzat veya özel vekâletnameyle yapılabileceğini ve posta başvurularının kabul edilmediğini doğruluyor. Portal bu istemcinin otomatik isteğine 403 verdi, ancak resmî indeks içeriği erişilebilir ve güncel; 403 “ölü bağlantı” olarak değerlendirilmedi. |
| Kredi karşılaştırması | Verbraucherzentrale “Kredite und Darlehen” sayfası | `https://bafin.de/DE/Verbraucher/KrediteImmobilien/Kredite/Konsumentenkredite_vergleichen/konsumentenkredite_vergleichen_artikel.html` | BaFin'in tüketici kredisi karşılaştırma rehberi 29 Kasım 2026'da HTTP 200 verdi. Etkin yıllık faiz, kredi değerliliği ve teklif karşılaştırması konularını doğrudan karşılıyor; sayfa son değişiklik tarihi 20 Kasım 2026. |

## Uygulama notları

- Geçici HTTP 403, 500 veya 503 sonuçları tek başına bir kaynağın öldüğü kabul edilmedi.
- Her değişiklikte aynı konuya ait birincil resmî kaynak tercih edildi.
- Bundespolizei kaynak URL'si haber veri kayıtlarıyla TR/EN/DE üretilmiş sayfalarda eşitlendi.
- Elternzeit kaynak URL'si EN/DE çeviri veri kaynağında eşitlendi.
- Çok vatandaşlık metni, yeni resmî kaynağın açıkça doğruladığı başvuru kanallarıyla sınırlandırıldı.
