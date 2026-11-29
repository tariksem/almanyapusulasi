# Çeviri ve doğrulama kuyruğu — 2026-11-29

Durumlar: incelendi / inceleniyor / incelenmedi. Teknik katalog etiketi editoryal inceleme değildir. İlk durum, tamamlanmış sayfa düzeyindeki kanıt olmadığı için incelenmedi. URL ve indeksleme değişikliği yok. Öncelik ve risk anahtar kelime ile ön sınıflandırmadır; manuel kontrol gerektirir.

## Çeviri kuyruğu

### P3 ilk inceleme grubu

Beş katalog rotasında Türkçe kaynak metin, EN/DE başlıklar ve gövde metni karşılaştırıldı. Maaş aracının sonuç etiketleri de incelemeye dahil edildi. Site sahibi, [PR #158](https://github.com/tariksem/almanyapusulasi/pull/158) kapsamındaki 149 katalog girdisinde yer alan 285 EN/DE düzeltmesinin insan incelemesinden geçtiğini teyit etti. Kuyruktaki on dil sayfası bu çeviri incelemesi kapsamında **incelendi** durumuna alındı.

| Rota | Düzeltilen örnek | Karşılaştırma kaynağı |
|---|---|---|
| `blue-card-is-kaybi-chancenkarte` | “session” / “Sitzung” → “residence permit” / “Aufenthaltstitel” | [Federal Blue Card SSS](https://www.make-it-in-germany.com/fileadmin/1_Rebrush_2022/b_Arbeitgeber/PDF-Dateien/BMWE_Fragen_und_Antworten_zur_Blauen_Karte_EU_DE.pdf), [§ 18g AufenthG](https://www.gesetze-im-internet.de/aufenthg_2004/__18g.html) ve [§ 81 AufenthG](https://www.gesetze-im-internet.de/aufenthg_2004/__81.html) |
| `girokonto-basiskonto-farki` | “Gutschriftsrecht” → “Anspruch auf einen Kredit oder Dispokredit” | [§ 31 ZKG](https://www.gesetze-im-internet.de/zkg/__31.html) ve [§ 38 ZKG](https://www.gesetze-im-internet.de/zkg/__38.html) |
| `saglik-sigortasi` | “Selbstverhalten” → “Selbstbehalt”, “ambulance” → “outpatient care” | [BMG Krankenkassenwechsel](https://www.bundesgesundheitsministerium.de/themen/krankenversicherung/online-ratgeber-krankenversicherung/krankenversicherung/wahl-und-wechsel-der-krankenkasse) ve [BMG PKV rehberi](https://www.bundesgesundheitsministerium.de/private-krankenversicherung) |
| `steuererklaerung-kim-yapmali` | “Selbstanzeige” → “freiwillige Steuererklärung (Antragsveranlagung)” | [§ 46 EStG](https://www.gesetze-im-internet.de/estg/__46.html) ve [§ 149 AO](https://www.gesetze-im-internet.de/ao_1977/__149.html) |
| `netto-brutto-hesaplayici-2026` | “gross bid” → “gross salary offer”, “gebildetes Netz” → “Nettogehalt laut Modell” | Türkçe araç metni ve mevcut hesaplama çıktısı |

PR #154’teki 40 katalog girdisi karşılaştırma yoluyla kapsam dışında tutuldu. Diğer rotalar, ortak arayüz ifadeleri, beyan metinleri ve önceki doğrulama tarihleri mevcut durumlarıyla kayıtta yer alıyor. Tablodaki kaynaklar düzeltilen terim ve cümlelerin kontrolünü destekler. Her sayfadaki bütün hukuki ve sayısal iddiaların yeniden doğrulanması P4 kapsamındadır.

### P3 hedefli terim taraması

182 katalog rotasında kullanılan 9.412 benzersiz girdi, Türkçe kaynakla karşılaştırılarak seçili yanlış çeviri kalıpları açısından tarandı. Oturum ve çalışma hakkı, sigorta tarifleri, vergi beyanı ve resmî kurum adları üzerinde 44 eşleşme bağlam içinde incelendi. Site sahibi, [PR #159](https://github.com/tariksem/almanyapusulasi/pull/159) kapsamındaki 36 girdide yer alan 49 EN/DE düzeltmesinin insan incelemesinden geçtiğini teyit etti. Teyit, 21 rotadaki değiştirilen ifadeleri kapsıyor. Kuyruk satırları sayfa düzeyindeki inceleme durumunu gösteriyor.

- Oturum ve çalışma: “session” ve “Sitzung” yerine uygun oturum terimi, “recipe agreement” yerine “collective agreement / Tarifvertrag”. [§ 18c AufenthG](https://www.gesetze-im-internet.de/aufenthg_2004/__18c.html), [Make it in Germany — Study and Work](https://www.make-it-in-germany.com/en/study-vocational-training/studying-in-germany/work), [BMAS — Arbeitsrecht](https://www.bmas.de/SharedDocs/Downloads/DE/Publikationen/a711-arbeitsrecht.pdf?__blob=publicationFile&v=1).
- Sigortalar: “recipe / Rezept” yerine poliçe veya tarife, sağlık sigortası değişiminde “switching statutory health insurers”. [BMG — Wechsel zwischen Krankenkassen](https://www.bundesgesundheitsministerium.de/themen/krankenversicherung/online-ratgeber-krankenversicherung/krankenversicherung/wahl-und-wechsel-der-krankenkasse), [BMG — Private Krankenversicherung](https://www.bundesgesundheitsministerium.de/private-krankenversicherung), [BaFin — Versicherungen](https://www.bafin.de/SharedDocs/Downloads/DE/Broschuere/dl_b_versicherungen_leichte_sprache.pdf?__blob=publicationFile&v=6).
- Vergi ve resmî kaynaklar: “Selbstanzeige” yerine “freiwillige Abgabe”. “Make it in Germany” kurum adı olarak korundu. [§ 46 EStG](https://www.gesetze-im-internet.de/estg/__46.html), [Make it in Germany](https://www.make-it-in-germany.com/).

| Öncelik | URL | Katalog | Durum |
|---|---|---|---|
| 1 | https://almanyapusulasi.de/de/aile-birlesimi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/alman-emekli-maasi-turkiyede/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-2026-resmi-esikler/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-adres-kaydi-anmeldung/ | hayır | inceleniyor (P4; kaynak kontrolü tamam, yayın onayı ve EN/DE inceleme teyidi bekleniyor) |
| 1 | https://almanyapusulasi.de/de/almanya-emeklilik-sistemi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-kiralik-ev-siteleri/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-saglik-sigortasi-gkv-pkv/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-vatandaslik-sartlari/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanya-vergi-siniflari/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-ausbildung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-dogan-cocuk-vatandaslik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-elektroniker-ausbildung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-ev-kiralama-rehberi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-ev-kredisi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-nebengewerbe-ek-is/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-pflegefachkraft-hemsire-kariyeri/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-vergi-beyannamesi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-vergiden-dusulen-masraflar/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-yasam/adres-kaydi-anmeldung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/almanyada-yasam/kiralik-ev-bulma/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/arbeitslosengeld-basvuru/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/berufsunfaehigkeitsversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card-aile-birlesimi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card-ile-seyahat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card-is-kaybi-chancenkarte/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/de/blue-card-maas-sarti/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card-suresiz-oturum/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card-uygunluk-kontrolu-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/blue-card/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/chancenkarte-firsat-karti/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/cifte-vatandaslik-turkiye-almanya/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/elster-mi-steuer-software-mi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/elster-vergi-beyannamesi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/elterngeld-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/emeklilik-vergi-ve-saglik-sigortasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/emeklilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/ev-kiralarken-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/ev-kredisi-aylik-taksit/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/ev-kredisi-belgeleri/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/ev-kredisi-pesinat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/evli-ciftler-vergi-sinifi-secimi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/eyt-emekliligi-almanyada-bildirim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/familienversicherung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/gewerbeanmeldung-kleinunternehmer/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/girokonto-basiskonto-farki/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/de/haftpflichtversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/hausratversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/irkcilik-ayrimcilik-yardim-destek/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/is-birakinca-saglik-sigortasi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kaution-depozito-geri-alma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kfz-steuer/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kfz-versicherung-30-kasim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kfz-versicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kfz-versicherung-wechseln-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kfz-versicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kindergeld-18-yas/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kindergeld-auszahlungstermine-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kindergeld-basvuru/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kindergeld-turkiyedeki-cocuk-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kindergeld/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kinderkrankengeld-2026/ | hayır | incelendi (PR #163; değiştirilen kapsam) |
| 1 | https://almanyapusulasi.de/de/kinderzuschlag-uygunluk-kontrolu-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kinderzuschlag/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kira-sozlesmesi-mietvertrag-nelere-dikkat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kirchensteuer-kilise-vergisi-cikma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kleinunternehmer-ciro-kontrolu/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kleinunternehmerregelung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/krankenzusatzversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kredi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kredit-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/kreditkarte-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/lkw-fahrer-turk-ehliyeti-almanya/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/lohnsteuerhilfeverein-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/minijob-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/motorradversicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/pflegezusatzversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/private-krankenversicherung-pkv-2026/ | evet | incelendi (PR #162; değiştirilen kapsam) |
| 1 | https://almanyapusulasi.de/de/private-unfallversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/rechtsschutzversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/risikolebensversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/rundfunkbeitrag-nedir-nasil-odenir/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/saglik-sigortasi/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/de/seyahat-saglik-sigortasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/sigorta-secim-rehberi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/sigorta/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/sperrkonto/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/steuer-id-vergi-kimlik-numarasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/steuer-software-vergleich-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/steuererklaerung-kim-yapmali/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/de/steuererklaerung-son-tarih/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/telefon-internet-sozlesmesi-fesih-tasinma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/turk-ehliyeti-almanyada-degistirme/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/turkiye-almanya-emeklilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/turkiye-emeklisi-almanyada/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/vatandaslik-basvuru-sureci-adim-adim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/vatandaslik-basvurusu-belgeler/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/vatandaslik-dil-sarti-b1/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/de/vatandaslik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/vergi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/wohngebaeudeversicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/de/wohngeld/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/aile-birlesimi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/alman-emekli-maasi-turkiyede/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-2026-resmi-esikler/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-adres-kaydi-anmeldung/ | hayır | inceleniyor (P4; kaynak kontrolü tamam, yayın onayı ve EN/DE inceleme teyidi bekleniyor) |
| 1 | https://almanyapusulasi.de/en/almanya-emeklilik-sistemi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-kiralik-ev-siteleri/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-saglik-sigortasi-gkv-pkv/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-vatandaslik-sartlari/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanya-vergi-siniflari/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-ausbildung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-dogan-cocuk-vatandaslik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-elektroniker-ausbildung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-ev-kiralama-rehberi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-ev-kredisi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-nebengewerbe-ek-is/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-pflegefachkraft-hemsire-kariyeri/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-vergi-beyannamesi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-vergiden-dusulen-masraflar/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-yasam/adres-kaydi-anmeldung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/almanyada-yasam/kiralik-ev-bulma/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/arbeitslosengeld-basvuru/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/berufsunfaehigkeitsversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card-aile-birlesimi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card-ile-seyahat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card-is-kaybi-chancenkarte/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/en/blue-card-maas-sarti/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card-suresiz-oturum/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card-uygunluk-kontrolu-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/blue-card/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/chancenkarte-firsat-karti/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/cifte-vatandaslik-turkiye-almanya/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/elster-mi-steuer-software-mi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/elster-vergi-beyannamesi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/elterngeld-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/emeklilik-vergi-ve-saglik-sigortasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/emeklilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/ev-kiralarken-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/ev-kredisi-aylik-taksit/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/ev-kredisi-belgeleri/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/ev-kredisi-pesinat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/evli-ciftler-vergi-sinifi-secimi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/eyt-emekliligi-almanyada-bildirim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/familienversicherung/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/gewerbeanmeldung-kleinunternehmer/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/girokonto-basiskonto-farki/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/en/haftpflichtversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/hausratversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/irkcilik-ayrimcilik-yardim-destek/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/is-birakinca-saglik-sigortasi/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kaution-depozito-geri-alma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kfz-steuer/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kfz-versicherung-30-kasim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kfz-versicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kfz-versicherung-wechseln-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kfz-versicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kindergeld-18-yas/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kindergeld-auszahlungstermine-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kindergeld-basvuru/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kindergeld-turkiyedeki-cocuk-2026/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kindergeld/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kinderkrankengeld-2026/ | hayır | incelendi (PR #163; değiştirilen kapsam) |
| 1 | https://almanyapusulasi.de/en/kinderzuschlag-uygunluk-kontrolu-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kinderzuschlag/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kira-sozlesmesi-mietvertrag-nelere-dikkat/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kirchensteuer-kilise-vergisi-cikma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kleinunternehmer-ciro-kontrolu/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kleinunternehmerregelung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/krankenzusatzversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kredi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kredit-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/kreditkarte-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/lkw-fahrer-turk-ehliyeti-almanya/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/lohnsteuerhilfeverein-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/minijob-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/motorradversicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/pflegezusatzversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/private-krankenversicherung-pkv-2026/ | evet | incelendi (PR #162; değiştirilen kapsam) |
| 1 | https://almanyapusulasi.de/en/private-unfallversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/rechtsschutzversicherung/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/risikolebensversicherung-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/rundfunkbeitrag-nedir-nasil-odenir/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/saglik-sigortasi/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/en/seyahat-saglik-sigortasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/sigorta-secim-rehberi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/sigorta/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/sperrkonto/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/steuer-id-vergi-kimlik-numarasi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/steuer-software-vergleich-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/steuererklaerung-kim-yapmali/ | evet | incelendi |
| 1 | https://almanyapusulasi.de/en/steuererklaerung-son-tarih/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/telefon-internet-sozlesmesi-fesih-tasinma/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/turk-ehliyeti-almanyada-degistirme/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/turkiye-almanya-emeklilik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/turkiye-emeklisi-almanyada/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/vatandaslik-basvuru-sureci-adim-adim/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/vatandaslik-basvurusu-belgeler/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/vatandaslik-dil-sarti-b1/ | hayır | incelenmedi |
| 1 | https://almanyapusulasi.de/en/vatandaslik/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/vergi/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/wohngebaeudeversicherung-karsilastirma-2026/ | evet | incelenmedi |
| 1 | https://almanyapusulasi.de/en/wohngeld/ | hayır | incelenmedi |
| 2 | https://almanyapusulasi.de/de/almanya-emeklilik-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/almanyaya-gelis-yolu-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/araba-toplam-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/banka-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/brutto-netto-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/chancenkarte-puan-hesaplayici-2026/ | hayır | incelenmedi |
| 2 | https://almanyapusulasi.de/de/elterngeld-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/internet-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/internet-tarife-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/is-teklifi-degerlendirme-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/kindergeld-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/kredi-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/meslek-almanya-yolu-karar-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/netto-brutto-hesaplayici-2026/ | evet | incelendi |
| 2 | https://almanyapusulasi.de/de/para-transferi-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/pendlerpauschale-2026-hesaplama/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/sehir-butce-karsilastirma-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/sigorta-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/vatandaslik-testi/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/vergi-yontemi-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/de/warmmiete-kira-butcesi-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/almanya-emeklilik-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/almanyaya-gelis-yolu-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/araba-toplam-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/banka-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/brutto-netto-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/chancenkarte-puan-hesaplayici-2026/ | hayır | incelenmedi |
| 2 | https://almanyapusulasi.de/en/elterngeld-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/internet-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/internet-tarife-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/is-teklifi-degerlendirme-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/kindergeld-hesaplayici-2026/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/kredi-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/meslek-almanya-yolu-karar-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/netto-brutto-hesaplayici-2026/ | evet | incelendi |
| 2 | https://almanyapusulasi.de/en/para-transferi-maliyet-hesaplayici/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/pendlerpauschale-2026-hesaplama/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/sehir-butce-karsilastirma-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/sigorta-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/vatandaslik-testi/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/vergi-yontemi-secim-araci/ | evet | incelenmedi |
| 2 | https://almanyapusulasi.de/en/warmmiete-kira-butcesi-hesaplayici/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/about/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/aile-cocuk/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanca-mektup-asistani/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanya-hazirlik-blokaj-motoru/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanya-is-arama-siteleri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanya-kontrol-paneli/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanya-turkiye-para-gonderme-maliyeti-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-araba-satin-alma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-banka-hesabi-karsilastirma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-banka-hesabi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-doktor-hekim-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-elektrik-aboneligi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-elektroniker-elektrikci-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-erzieher-pedagoji-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-gerekli-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-internet-baglatma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-irkcilik-ayrimcilik-nedir/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-irkcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-is-sozlesmesi-arbeitsvertrag/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-lkw-fahrer-sofor-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-lojistik-depo-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-muhendis-kariyeri/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-ogretmen-schulbegleitung-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-satis-office-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-universite-okumak/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/arkadas-edinmek/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/cop-ayristirma-takvimi/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/doktor-ve-acil/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/kita-ve-okul/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/komsuluk-ve-sessizlik/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/ogrenci-yasami-ve-butce/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/rundfunkbeitrag/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yasam/telefon-internet-sozlesmeleri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyada-yazilimci-it-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyadan-turkiyeye-arabayla/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyadan-turkiyeye-para-transferi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/almanyaya-tasinma-kontrol-listesi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/arac-tescili-zulassung/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/araclar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/arbeitszeugnis-nedir/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/banka-hesabi-acmak-icin-gerekli-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/banka-hesabi-schufa-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/baufinanzierung-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/contact/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/deutschlandticket-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/diploma-denkligi-anabin-zab/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/dsl-kabel-glasfaser-karsilastirma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/einbuergerungstest-hazirlik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/elternzeit-almanya/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/embed-araclar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/ev-alirken-ek-masraflar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/finans/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/goc-kariyer/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/grundsicherungsgeld-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/grundversorgung-mantikli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/haftpflicht-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/haftpflicht-ne-kadar-olmali/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/hausrat-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/ilk-90-gun-almanya-planlayici/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/impressum/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/internet-tarife-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/internet-yavas-bundesnetzagentur-hiz-olcumu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/internette-irkci-hakaret-tehdit/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/irkci-saldiriya-ugradim-ne-yapmaliyim/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/irkcilik-olayini-belgeleme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/is-gelir/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/is-piyasasi-gucu-motoru/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/isbirligi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/isyerinde-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/kamu-kurumunda-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/kita-platz-almanya/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/krankenkasse-degistirme/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/mobilite-arac/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/muenster-ev-satin-alma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/mutterschutz-mutterschaftsgeld/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/de/nebenkosten-abrechnung-kontrolu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/nebenkosten-yan-giderler-hesabi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/okulda-irkcilik-cocuklar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/pratik-rehberler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/privacy/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/rechtsschutz-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/schufa-datenkopie/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/schufa-kaydi-silme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/schufa-skoru-yukseltme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/schufa/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/site-haritasi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/stromanbieter-wechseln-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/stromtarif-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/tasarruf-kontrolu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/teilkasko-vollkasko-farki/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/telefon-internet/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/ticari-seffaflik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/turkiye-seyahati/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/turkiye-yolu-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/turkiye-yolu-cocuklarla/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/turkiye-yolu-maliyet/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/turkiye-yolu-rotalar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/tuv-hu-muayene/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/de/yerlesim/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/about/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/aile-cocuk/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanca-mektup-asistani/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanya-hazirlik-blokaj-motoru/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanya-is-arama-siteleri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanya-kontrol-paneli/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanya-turkiye-para-gonderme-maliyeti-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-araba-satin-alma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-banka-hesabi-karsilastirma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-banka-hesabi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-doktor-hekim-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-elektrik-aboneligi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-elektroniker-elektrikci-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-erzieher-pedagoji-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-gerekli-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-internet-baglatma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-irkcilik-ayrimcilik-nedir/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-irkcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-is-sozlesmesi-arbeitsvertrag/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-lkw-fahrer-sofor-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-lojistik-depo-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-muhendis-kariyeri/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-ogretmen-schulbegleitung-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-satis-office-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-universite-okumak/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/arkadas-edinmek/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/cop-ayristirma-takvimi/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/doktor-ve-acil/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/kita-ve-okul/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/komsuluk-ve-sessizlik/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/ogrenci-yasami-ve-butce/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/rundfunkbeitrag/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yasam/telefon-internet-sozlesmeleri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyada-yazilimci-it-kariyeri/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyadan-turkiyeye-arabayla/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyadan-turkiyeye-para-transferi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/almanyaya-tasinma-kontrol-listesi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/arac-tescili-zulassung/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/araclar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/arbeitszeugnis-nedir/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/banka-hesabi-acmak-icin-gerekli-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/banka-hesabi-schufa-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/baufinanzierung-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/contact/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/deutschlandticket-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/diploma-denkligi-anabin-zab/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/dsl-kabel-glasfaser-karsilastirma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/einbuergerungstest-hazirlik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/elternzeit-almanya/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/embed-araclar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/ev-alirken-ek-masraflar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/finans/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/goc-kariyer/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/grundsicherungsgeld-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/grundversorgung-mantikli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/haftpflicht-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/haftpflicht-ne-kadar-olmali/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/hausrat-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/ilk-90-gun-almanya-planlayici/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/impressum/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/internet-tarife-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/internet-yavas-bundesnetzagentur-hiz-olcumu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/internette-irkci-hakaret-tehdit/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/irkci-saldiriya-ugradim-ne-yapmaliyim/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/irkcilik-olayini-belgeleme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/is-gelir/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/is-piyasasi-gucu-motoru/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/isbirligi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/isyerinde-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/kamu-kurumunda-irkcilik-ayrimcilik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/kita-platz-almanya/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/krankenkasse-degistirme/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/mobilite-arac/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/muenster-ev-satin-alma/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/mutterschutz-mutterschaftsgeld/ | hayır | incelenmedi |
| 3 | https://almanyapusulasi.de/en/nebenkosten-abrechnung-kontrolu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/nebenkosten-yan-giderler-hesabi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/okulda-irkcilik-cocuklar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/pratik-rehberler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/privacy/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/rechtsschutz-gerekli-mi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/schufa-datenkopie/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/schufa-kaydi-silme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/schufa-skoru-yukseltme/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/schufa/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/site-haritasi/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/stromanbieter-wechseln-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/stromtarif-karsilastirma-2026/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/tasarruf-kontrolu/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/teilkasko-vollkasko-farki/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/telefon-internet/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/ticari-seffaflik/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/turkiye-seyahati/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/turkiye-yolu-belgeler/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/turkiye-yolu-cocuklarla/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/turkiye-yolu-maliyet/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/turkiye-yolu-rotalar/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/tuv-hu-muayene/ | evet | incelenmedi |
| 3 | https://almanyapusulasi.de/en/yerlesim/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/abfallvermeidung-reparaturkultur-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/advent-schokolade-lebkuchen-statistik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/afd-saksonya-anhalt-secim-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/agit-kabayel-wbc-duesseldorf-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/alba-berlin-kadin-basketbol-hannover-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/altenberg-kreher-skeleton-dunya-kupasi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/annaberg-weihnachtsstollen-bergwerk-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/arbeitsmarkt-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/arbeitsrechtspaket-2026-befristung/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bad-bederkesa-autonomer-kleinbus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/baden-wuerttemberg-stadtradeln-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bafin-identitaetsmissbrauch-stock3-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bayern-fluss-frei-raum-umweltpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bayern-kus-dostu-bahceler-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bepicolombo-merkur-analog-studie-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/berlin-azubiwerk-kurulus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/berlin-mitarbeitendenwohnen-leitfaden-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/berlin-mitte-gonulluluk-uygulamasi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/berlin-multeci-katilim-raporu-2025-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/berlin-rotes-rathaus-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/biathlon-single-mixed-kontiolahti-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/biodiversitaetspreis-moore-auen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bip-drittes-quartal-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bonitaetspruefung-zahlungsart-dsk-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/brandenburg-havel-b1-kopru-aralik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/brandenburg-tafeln-ehrenamt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bremen-alstom-tren-bakim-atolyesi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bremen-winterhilfe-wohnungslose-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bremerhaven-schifffahrtsmuseum-sanierung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/brot-fuer-die-welt-advent-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bundespolizei-grenzfeststellungen-oktober-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/bundestag-haushalt-2027-november/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/chemnitz-jutta-mueller-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/computer-spielekonsolen-preise-oktober-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/cottbus-lausitz-spezialtransport-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/cyber-monday-2026-preisvergleich/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/cybersicherheit-bundestag-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/db-2027-aile-bileti-tarife/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/deutscher-engagementpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/deutsches-museum-datong-musikinstrumente-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/deutschlandticket-2027-preis/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/dhb-frauen-frankreich-em-test-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/digitaler-fuehrerschein-ende-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/dijital-zirve-yapay-zeka-hedefleri-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/drei-kameradinnen-kinostart-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/dresden-neue-strassenbahn-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/einwanderung-erwerbstaetigkeit-destatis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/elster-vergi-bescheidleri-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/elterngeld-reform-2027-entwurf/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/energie-monitoringbericht-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/energiearmut-deutschland-2025-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/erc-synergy-grants-max-planck-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/erfurt-die-schotte-juergen-fuchs-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/erfurt-life-ticker-fotojournalismus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/erfurt-sophie-marceau-fotoausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/euclid-universum-daten-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/fahrschulreform-bundesrat-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/finanzbildungsstrategie-bund-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/frankfurt-ronshausen-kita-preis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/frankfurt-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/freiburg-twente-conference-league-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/ganztag-hakki-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/gaz-rezervi-kriz-tasarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/gewalt-gegen-frauen-lagebild-orange-day-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/halle-advent-kostenloser-nahverkehr-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hamburg-adventskranz-geschichte-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hamburg-desy-innovation-factory-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hamburg-limanlar-organize-suc-isbirligi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hamburg-lurup-spielplatz-kempelbarg-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hamburg-okul-kayit-2027-2028/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hannover-berlin-bahn-bau-fahrplan-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hannover-hildesheim-s4-2027-kesinti/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hannover-nevin-aladag-sprengel-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hessischer-kulturpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/himmelpfort-weihnachtspost-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/hochschulen-wintersemester-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/inflation-oktober-korrektur-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/integrationsbericht-2026-bildung-arbeit/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/internet-sahte-magaza-kontrolu-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/ki-nutzung-unternehmen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/kiel-univercell-batteriefabrik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/kindergeld-2027-basvurusuz/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/kita-kalite-reformu-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/koblenz-b49-bisiklet-yolu-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/koeln-adventsverkehr-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/koeln-elversberg-bundesliga-5-0-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/koeln-gaudi-casa-batllo-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/krankenkasse-zusatzbeitrag-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/kritik-altyapi-sabotaj-koruma-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/landshut-bayernheim-101-wohnungen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/leiharbeit-mindestlohn-eylul-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/luebeck-berufsausbildung-foerderung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/magdeburg-stadtradeln-2026-ergebnisse/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/mainz-bibliothek-aralik-calisma-saatleri-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/mainz-mobilite-2035-ilke-karari-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/mainz-unimedizin-standortsuche-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/max-planck-halle-hochzitierte-forschung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/moritzburg-aschenbroedel-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/muenchen-christkindltram-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/nachrichtendienstrecht-reform-bundestag-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/nafaka-avansi-reform-tasarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/neubrandenburg-kapida-elektrik-sozlesmesi-uyarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/noel-pazarlari-yankesicilik-uyarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/online-ikamet-kaydi-ulke-geneli-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/oranienbaum-ditsch-fabrika-istihdam-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/paderborn-schalke-8-1-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/perleberg-sahte-polis-telefon-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/pflege-yabanci-calisan-sinir-disi-riski-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/plaidt-vulkanpark-infozentrum-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/produkthaftung-digital-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/quedlinburg-advent-hoefe-auszeichnung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/reallohn-drittes-quartal-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/rentenbericht-2026-beitrag-2027/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/romy-kitzbuehel-film-tv-preise-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/rostock-warnowbruecke-beschluss-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/rtl-jahresrueckblick-helene-fischer-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/ruka-nordische-kombination-david-mach-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/saarbruecken-eglence-vergisi-tasari-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/saarbruecken-zukunftsrat-bildung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/saarland-advent-cretsiz-toplu-tasima-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/schwerin-fritz-reuter-buehne-100-jahre-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/schwerin-rotwild-artenschutz-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/sozialversicherung-grenzen-2027/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/strom-netzentgelte-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/stromsteuer-2027-bundestag-november/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/stuttgart-vatandaslik-kasim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/stuttgart-weihnachtsmarkt-verkehr-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/tankrabatt-energiesteuer-ekim-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/thueringen-einwanderungsgeschichte-2025/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/ulusal-egitim-raporu-kabine-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/uplengen-seniorendisco-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/uretim-fiyatlari-ekim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/velayet-reformu-kabine-kasim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/verbraucherkredite-bnpl-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/vergi-kindergeld-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/wegefarth-batteriespeicher-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/weimar-televisionale-preise-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/werder-gladbach-bundesliga-3-3-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/wetten-dass-kaulitz-gaeste-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/weyhe-geothermie-lahausen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/winterberg-rodelweltcup-patz-storch-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/yabanci-ciraklar-mesleki-egitim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/zoll-finanzkriminalitaet-bundestag-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/zugspitze-wintersaison-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/de/haberler/zukunftspreis-karlsruhe-photonik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/abfallvermeidung-reparaturkultur-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/advent-schokolade-lebkuchen-statistik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/afd-saksonya-anhalt-secim-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/agit-kabayel-wbc-duesseldorf-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/alba-berlin-kadin-basketbol-hannover-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/altenberg-kreher-skeleton-dunya-kupasi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/annaberg-weihnachtsstollen-bergwerk-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/arbeitsmarkt-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/arbeitsrechtspaket-2026-befristung/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bad-bederkesa-autonomer-kleinbus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/baden-wuerttemberg-stadtradeln-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bafin-identitaetsmissbrauch-stock3-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bayern-fluss-frei-raum-umweltpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bayern-kus-dostu-bahceler-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bepicolombo-merkur-analog-studie-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/berlin-azubiwerk-kurulus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/berlin-mitarbeitendenwohnen-leitfaden-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/berlin-mitte-gonulluluk-uygulamasi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/berlin-multeci-katilim-raporu-2025-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/berlin-rotes-rathaus-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/biathlon-single-mixed-kontiolahti-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/biodiversitaetspreis-moore-auen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bip-drittes-quartal-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bonitaetspruefung-zahlungsart-dsk-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/brandenburg-havel-b1-kopru-aralik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/brandenburg-tafeln-ehrenamt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bremen-alstom-tren-bakim-atolyesi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bremen-winterhilfe-wohnungslose-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bremerhaven-schifffahrtsmuseum-sanierung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/brot-fuer-die-welt-advent-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bundespolizei-grenzfeststellungen-oktober-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/bundestag-haushalt-2027-november/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/chemnitz-jutta-mueller-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/computer-spielekonsolen-preise-oktober-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/cottbus-lausitz-spezialtransport-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/cyber-monday-2026-preisvergleich/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/cybersicherheit-bundestag-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/db-2027-aile-bileti-tarife/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/deutscher-engagementpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/deutsches-museum-datong-musikinstrumente-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/deutschlandticket-2027-preis/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/dhb-frauen-frankreich-em-test-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/digitaler-fuehrerschein-ende-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/dijital-zirve-yapay-zeka-hedefleri-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/drei-kameradinnen-kinostart-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/dresden-neue-strassenbahn-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/einwanderung-erwerbstaetigkeit-destatis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/elster-vergi-bescheidleri-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/elterngeld-reform-2027-entwurf/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/energie-monitoringbericht-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/energiearmut-deutschland-2025-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/erc-synergy-grants-max-planck-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/erfurt-die-schotte-juergen-fuchs-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/erfurt-life-ticker-fotojournalismus-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/erfurt-sophie-marceau-fotoausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/euclid-universum-daten-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/fahrschulreform-bundesrat-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/finanzbildungsstrategie-bund-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/frankfurt-ronshausen-kita-preis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/frankfurt-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/freiburg-twente-conference-league-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/ganztag-hakki-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/gaz-rezervi-kriz-tasarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/gewalt-gegen-frauen-lagebild-orange-day-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/halle-advent-kostenloser-nahverkehr-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hamburg-adventskranz-geschichte-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hamburg-desy-innovation-factory-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hamburg-limanlar-organize-suc-isbirligi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hamburg-lurup-spielplatz-kempelbarg-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hamburg-okul-kayit-2027-2028/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hannover-berlin-bahn-bau-fahrplan-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hannover-hildesheim-s4-2027-kesinti/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hannover-nevin-aladag-sprengel-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hessischer-kulturpreis-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/himmelpfort-weihnachtspost-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/hochschulen-wintersemester-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/inflation-oktober-korrektur-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/integrationsbericht-2026-bildung-arbeit/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/internet-sahte-magaza-kontrolu-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/ki-nutzung-unternehmen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/kiel-univercell-batteriefabrik-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/kindergeld-2027-basvurusuz/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/kita-kalite-reformu-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/koblenz-b49-bisiklet-yolu-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/koeln-adventsverkehr-weihnachtsmarkt-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/koeln-elversberg-bundesliga-5-0-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/koeln-gaudi-casa-batllo-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/krankenkasse-zusatzbeitrag-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/kritik-altyapi-sabotaj-koruma-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/landshut-bayernheim-101-wohnungen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/leiharbeit-mindestlohn-eylul-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/luebeck-berufsausbildung-foerderung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/magdeburg-stadtradeln-2026-ergebnisse/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/mainz-bibliothek-aralik-calisma-saatleri-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/mainz-mobilite-2035-ilke-karari-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/mainz-unimedizin-standortsuche-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/max-planck-halle-hochzitierte-forschung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/moritzburg-aschenbroedel-ausstellung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/muenchen-christkindltram-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/nachrichtendienstrecht-reform-bundestag-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/nafaka-avansi-reform-tasarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/neubrandenburg-kapida-elektrik-sozlesmesi-uyarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/noel-pazarlari-yankesicilik-uyarisi-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/online-ikamet-kaydi-ulke-geneli-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/oranienbaum-ditsch-fabrika-istihdam-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/paderborn-schalke-8-1-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/perleberg-sahte-polis-telefon-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/pflege-yabanci-calisan-sinir-disi-riski-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/plaidt-vulkanpark-infozentrum-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/produkthaftung-digital-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/quedlinburg-advent-hoefe-auszeichnung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/reallohn-drittes-quartal-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/rentenbericht-2026-beitrag-2027/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/romy-kitzbuehel-film-tv-preise-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/rostock-warnowbruecke-beschluss-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/rtl-jahresrueckblick-helene-fischer-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/ruka-nordische-kombination-david-mach-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/saarbruecken-eglence-vergisi-tasari-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/saarbruecken-zukunftsrat-bildung-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/saarland-advent-cretsiz-toplu-tasima-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/schwerin-fritz-reuter-buehne-100-jahre-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/schwerin-rotwild-artenschutz-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/sozialversicherung-grenzen-2027/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/strom-netzentgelte-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/stromsteuer-2027-bundestag-november/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/stuttgart-vatandaslik-kasim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/stuttgart-weihnachtsmarkt-verkehr-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/tankrabatt-energiesteuer-ekim-2026/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/thueringen-einwanderungsgeschichte-2025/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/ulusal-egitim-raporu-kabine-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/uplengen-seniorendisco-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/uretim-fiyatlari-ekim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/velayet-reformu-kabine-kasim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/verbraucherkredite-bnpl-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/vergi-kindergeld-2027/ | evet | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/wegefarth-batteriespeicher-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/weimar-televisionale-preise-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/werder-gladbach-bundesliga-3-3-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/wetten-dass-kaulitz-gaeste-dezember-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/weyhe-geothermie-lahausen-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/winterberg-rodelweltcup-patz-storch-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/yabanci-ciraklar-mesleki-egitim-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/zoll-finanzkriminalitaet-bundestag-november-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/zugspitze-wintersaison-2026/ | hayır | incelenmedi |
| 4 | https://almanyapusulasi.de/en/haberler/zukunftspreis-karlsruhe-photonik-2026/ | hayır | incelenmedi |

## 480 tarih adayı

Bu tablo ilk envanteri saklar. [Güncel P4 taraması](EDITORIAL-VERIFICATION-BATCH-02-2026-11-29.md) 1.116 canlı URL’de görünür doğrulama tarihi bulunamayan 517 aday belirledi. Önceki 480 adayın 430’u bu kümeye yeniden girdi. Üç vergi rotasındaki kaynak karşılaştırması ve doğrulama kapsamı aynı kayıtta yer alıyor.

PR #160 yayını sonrası aynı yöntemle 1.116 URL yeniden kontrol edildi. Görünür doğrulama tarihi olmayan aday sayısı 514’e düştü. Bunların 426’sı rehber veya araç adayı. Sonraki iki öncelikli rota ve kaynak kayıtları [Blue Card doğrulama partisinde](EDITORIAL-VERIFICATION-BATCH-03-2026-11-29.md).

PR #161 yayını sonrası 1.116 canlı URL yeniden kontrol edildi. Tam doğrulama tarihi 603 URL’de, ay ve yıl biçimindeki tarih 2 URL’de görüldü. Kalan 511 adayın 147’sinde yalnız güncelleme veya durum tarihi vardı ve 364’ünde tarih işareti bulunmadı. 423 URL rehber veya araç adayı ve 163 URL önceki kuyruğun yüksek risk grubunda. Sonraki kaynak incelemesi [PKV teklif rehberinde](EDITORIAL-VERIFICATION-BATCH-04-2026-11-29.md).

PR #162 yayını ve 1.116 canlı URL üzerinde yeni, bağımsız görünür tarih taraması doğrulandı. Sonuç ve yöntem farkı ile Kinderkrankengeld incelemesi [P4 parti 05 kaydında](EDITORIAL-VERIFICATION-BATCH-05-2026-11-29.md). Bu yeni tarama eski envanterin bire bir devamı olarak sayılmamalıdır.

PR #163 ardından aynı yeni yöntemle 1.116 canlı URL yeniden tarandı: 532 tam gün/ay/yıl, 1 ay/yıl, 162 yalnız güncelleme/durum ve 421 eşleşme yok. Toplam 583 aday, 193 önceki yüksek risk grubunda. Sonraki kaynak incelemesi [Anmeldung rehberi — P4 parti 06](EDITORIAL-VERIFICATION-BATCH-06-2026-11-29.md).
| Risk | URL | Durum |
|---|---|---|
| Yüksek | https://almanyapusulasi.de/almanya-adres-kaydi-anmeldung/ | inceleniyor (P4; kaynak kontrolü tamam, yayın onayı ve EN/DE inceleme teyidi bekleniyor) |
| Yüksek | https://almanyapusulasi.de/almanya-emeklilik-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanya-kiralik-ev-siteleri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanya-vatandaslik-sartlari/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanya-vergi-siniflari/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-ausbildung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-dogan-cocuk-vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-elektroniker-ausbildung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-ev-kiralama-rehberi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-nebengewerbe-ek-is/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-pflegefachkraft-hemsire-kariyeri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-vergi-beyannamesi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-vergiden-dusulen-masraflar/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-yasam/adres-kaydi-anmeldung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/almanyada-yasam/kiralik-ev-bulma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/arbeitslosengeld-basvuru/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/berufsunfaehigkeitsversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/blue-card-ile-seyahat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/blue-card-suresiz-oturum/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/brutto-netto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/chancenkarte-firsat-karti/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/chancenkarte-puan-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/cifte-vatandaslik-turkiye-almanya/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/almanya-vergi-siniflari/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/almanyada-dogan-cocuk-vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/almanyada-nebengewerbe-ek-is/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/almanyada-vergi-beyannamesi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/almanyada-vergiden-dusulen-masraflar/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/arbeitslosengeld-basvuru/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/berufsunfaehigkeitsversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/blue-card-uygunluk-kontrolu-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/brutto-netto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/elster-mi-steuer-software-mi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/elster-vergi-beyannamesi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/elterngeld-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/emeklilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/ev-kiralarken-irkcilik-ayrimcilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/ev-kredisi-aylik-taksit/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/ev-kredisi-belgeleri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/ev-kredisi-pesinat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/evli-ciftler-vergi-sinifi-secimi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/gewerbeanmeldung-kleinunternehmer/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/girokonto-basiskonto-farki/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/haftpflichtversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/irkcilik-ayrimcilik-yardim-destek/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kfz-steuer/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kfz-versicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kfz-versicherung-wechseln-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kindergeld-18-yas/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kinderkrankengeld-2026/ | incelendi (PR #163; değiştirilen kapsam) |
| Yüksek | https://almanyapusulasi.de/de/kira-sozlesmesi-mietvertrag-nelere-dikkat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kirchensteuer-kilise-vergisi-cikma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kleinunternehmer-ciro-kontrolu/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kleinunternehmerregelung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/krankenzusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kredi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kredi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/kredit-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/lkw-fahrer-turk-ehliyeti-almanya/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/motorradversicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/netto-brutto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/pendlerpauschale-2026-hesaplama/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/pflegezusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/private-krankenversicherung-pkv-2026/ | incelendi (PR #162; değiştirilen kapsam) |
| Yüksek | https://almanyapusulasi.de/de/private-unfallversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/rechtsschutzversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/risikolebensversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/sigorta-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/sigorta-secim-rehberi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/sigorta/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/sperrkonto/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/steuer-id-vergi-kimlik-numarasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/steuer-software-vergleich-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/steuererklaerung-kim-yapmali/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/steuererklaerung-son-tarih/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/telefon-internet-sozlesmesi-fesih-tasinma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/turk-ehliyeti-almanyada-degistirme/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/turkiye-emeklisi-almanyada/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vatandaslik-basvuru-sureci-adim-adim/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vatandaslik-basvurusu-belgeler/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vatandaslik-dil-sarti-b1/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vatandaslik-testi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vergi-yontemi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/vergi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/de/warmmiete-kira-butcesi-hesaplayici/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/elster-mi-steuer-software-mi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/elster-vergi-beyannamesi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/elterngeld-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/emeklilik-vergi-ve-saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/emeklilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanya-adres-kaydi-anmeldung/ | inceleniyor (P4; kaynak kontrolü tamam, yayın onayı ve EN/DE inceleme teyidi bekleniyor) |
| Yüksek | https://almanyapusulasi.de/en/almanya-emeklilik-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanya-kiralik-ev-siteleri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanya-vergi-siniflari/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-ausbildung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-dogan-cocuk-vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-elektroniker-ausbildung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-ev-kiralama-rehberi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-nebengewerbe-ek-is/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/almanyada-pflegefachkraft-hemsire-kariyeri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/arbeitslosengeld-basvuru/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/berufsunfaehigkeitsversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/blue-card-ile-seyahat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/blue-card-suresiz-oturum/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/blue-card-uygunluk-kontrolu-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/brutto-netto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/chancenkarte-puan-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/cifte-vatandaslik-turkiye-almanya/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/elster-mi-steuer-software-mi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/emeklilik-vergi-ve-saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/emeklilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/ev-kiralarken-irkcilik-ayrimcilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/ev-kredisi-aylik-taksit/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/ev-kredisi-belgeleri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/ev-kredisi-pesinat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/evli-ciftler-vergi-sinifi-secimi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/eyt-emekliligi-almanyada-bildirim/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/familienversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/gewerbeanmeldung-kleinunternehmer/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/girokonto-basiskonto-farki/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/haftpflichtversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/hausratversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/irkcilik-ayrimcilik-yardim-destek/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kfz-steuer/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kfz-versicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kfz-versicherung-wechseln-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kindergeld-18-yas/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kinderkrankengeld-2026/ | incelendi (PR #163; değiştirilen kapsam) |
| Yüksek | https://almanyapusulasi.de/en/kira-sozlesmesi-mietvertrag-nelere-dikkat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kirchensteuer-kilise-vergisi-cikma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kleinunternehmer-ciro-kontrolu/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kleinunternehmerregelung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/krankenzusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kredi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kredi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kredit-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/kreditkarte-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/lkw-fahrer-turk-ehliyeti-almanya/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/minijob-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/motorradversicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/netto-brutto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/pendlerpauschale-2026-hesaplama/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/pflegezusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/private-krankenversicherung-pkv-2026/ | incelendi (PR #162; değiştirilen kapsam) |
| Yüksek | https://almanyapusulasi.de/en/private-unfallversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/rechtsschutzversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/risikolebensversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/rundfunkbeitrag-nedir-nasil-odenir/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/seyahat-saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/sigorta-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/sigorta-secim-rehberi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/sigorta/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/sperrkonto/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/steuer-id-vergi-kimlik-numarasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/steuer-software-vergleich-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/telefon-internet-sozlesmesi-fesih-tasinma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/turk-ehliyeti-almanyada-degistirme/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/turkiye-almanya-emeklilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/turkiye-emeklisi-almanyada/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vatandaslik-basvuru-sureci-adim-adim/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vatandaslik-basvurusu-belgeler/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vatandaslik-dil-sarti-b1/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vatandaslik-testi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vergi-yontemi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/vergi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/warmmiete-kira-butcesi-hesaplayici/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/en/wohngebaeudeversicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/ev-kiralarken-irkcilik-ayrimcilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/ev-kredisi-aylik-taksit/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/ev-kredisi-belgeleri/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/ev-kredisi-pesinat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/evli-ciftler-vergi-sinifi-secimi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/eyt-emekliligi-almanyada-bildirim/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/gewerbeanmeldung-kleinunternehmer/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/girokonto-basiskonto-farki/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/haftpflichtversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/hausratversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/irkcilik-ayrimcilik-yardim-destek/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kaution-depozito-geri-alma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kfz-steuer/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/kfz-versicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kfz-versicherung-wechseln-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kfz-versicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kindergeld-18-yas/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/kinderkrankengeld-2026/ | incelendi (PR #163; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/kira-sozlesmesi-mietvertrag-nelere-dikkat/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kirchensteuer-kilise-vergisi-cikma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kleinunternehmer-ciro-kontrolu/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kleinunternehmerregelung-2026/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/krankenzusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kredi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kredi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kredit-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/kreditkarte-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/lkw-fahrer-turk-ehliyeti-almanya/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/minijob-2026/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/motorradversicherung-karsilastirma-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/netto-brutto-hesaplayici-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/pendlerpauschale-2026-hesaplama/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/pflegezusatzversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/private-krankenversicherung-pkv-2026/ | incelendi (PR #162; değiştirilen kapsam) |
| Yüksek | https://almanyapusulasi.de/private-unfallversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/rechtsschutzversicherung/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/risikolebensversicherung-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/rundfunkbeitrag-nedir-nasil-odenir/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/seyahat-saglik-sigortasi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/sigorta-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/sigorta-secim-rehberi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/sigorta/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/sperrkonto/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/steuer-id-vergi-kimlik-numarasi/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/steuer-software-vergleich-2026/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/steuererklaerung-kim-yapmali/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/steuererklaerung-son-tarih/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/telefon-internet-sozlesmesi-fesih-tasinma/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/turk-ehliyeti-almanyada-degistirme/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/turkiye-almanya-emeklilik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/turkiye-emeklisi-almanyada/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vatandaslik-basvuru-sureci-adim-adim/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vatandaslik-basvurusu-belgeler/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vatandaslik-dil-sarti-b1/ | incelendi (TR; belirtilen kapsam) |
| Yüksek | https://almanyapusulasi.de/vatandaslik-testi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vatandaslik/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vergi-yontemi-secim-araci/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/vergi/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/warmmiete-kira-butcesi-hesaplayici/ | incelenmedi |
| Yüksek | https://almanyapusulasi.de/wohngebaeudeversicherung-karsilastirma-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanca-mektup-asistani/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanya-is-arama-siteleri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-doktor-hekim-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-elektrik-aboneligi/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-elektroniker-elektrikci-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-erzieher-pedagoji-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-internet-baglatma/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-is-sozlesmesi-arbeitsvertrag/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-lkw-fahrer-sofor-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-lojistik-depo-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-muhendis-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-ogretmen-schulbegleitung-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-satis-office-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-yasam/doktor-ve-acil/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-yasam/kita-ve-okul/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-yasam/telefon-internet-sozlesmeleri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyada-yazilimci-it-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/almanyaya-gelis-yolu-secim-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/arbeitszeugnis-nedir/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanca-mektup-asistani/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanya-is-arama-siteleri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanyada-internet-baglatma/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanyada-muhendis-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanyada-ogretmen-schulbegleitung-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanyada-satis-office-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/almanyada-yasam/doktor-ve-acil/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/ev-alirken-ek-masraflar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/goc-kariyer/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/internet-tarife-karsilastirma-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/internet-tarife-maliyet-hesaplayici/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/internette-irkci-hakaret-tehdit/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/is-gelir/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/is-piyasasi-gucu-motoru/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/mobilite-arac/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/okulda-irkcilik-cocuklar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/stromanbieter-wechseln-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/turkiye-seyahati/ | incelenmedi |
| Orta | https://almanyapusulasi.de/de/yerlesim/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanca-mektup-asistani/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-internet-baglatma/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-is-sozlesmesi-arbeitsvertrag/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-lkw-fahrer-sofor-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-lojistik-depo-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-muhendis-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-ogretmen-schulbegleitung-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyada-satis-office-kariyeri/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/almanyaya-gelis-yolu-secim-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/arbeitszeugnis-nedir/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/ev-alirken-ek-masraflar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/goc-kariyer/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/internet-secim-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/internet-tarife-karsilastirma-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/internet-tarife-maliyet-hesaplayici/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/internet-yavas-bundesnetzagentur-hiz-olcumu/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/internette-irkci-hakaret-tehdit/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/is-gelir/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/is-piyasasi-gucu-motoru/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/is-teklifi-degerlendirme-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/meslek-almanya-yolu-karar-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/mobilite-arac/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/muenster-ev-satin-alma/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/okulda-irkcilik-cocuklar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/stromanbieter-wechseln-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/telefon-internet/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/turkiye-seyahati/ | incelenmedi |
| Orta | https://almanyapusulasi.de/en/yerlesim/ | incelenmedi |
| Orta | https://almanyapusulasi.de/ev-alirken-ek-masraflar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/goc-kariyer/ | incelenmedi |
| Orta | https://almanyapusulasi.de/gunluk-almanca/ | incelenmedi |
| Orta | https://almanyapusulasi.de/internet-secim-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/internet-tarife-karsilastirma-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/internet-tarife-maliyet-hesaplayici/ | incelenmedi |
| Orta | https://almanyapusulasi.de/internet-yavas-bundesnetzagentur-hiz-olcumu/ | incelenmedi |
| Orta | https://almanyapusulasi.de/internette-irkci-hakaret-tehdit/ | incelenmedi |
| Orta | https://almanyapusulasi.de/is-gelir/ | incelenmedi |
| Orta | https://almanyapusulasi.de/is-piyasasi-gucu-motoru/ | incelenmedi |
| Orta | https://almanyapusulasi.de/is-teklifi-degerlendirme-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/meslek-almanya-yolu-karar-araci/ | incelenmedi |
| Orta | https://almanyapusulasi.de/mobilite-arac/ | incelenmedi |
| Orta | https://almanyapusulasi.de/muenster-ev-satin-alma/ | incelenmedi |
| Orta | https://almanyapusulasi.de/okulda-irkcilik-cocuklar/ | incelenmedi |
| Orta | https://almanyapusulasi.de/stromanbieter-wechseln-2026/ | incelenmedi |
| Orta | https://almanyapusulasi.de/telefon-internet/ | incelenmedi |
| Orta | https://almanyapusulasi.de/turkiye-seyahati/ | incelenmedi |
| Orta | https://almanyapusulasi.de/yerlesim/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/about/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/aile-cocuk/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanya-hazirlik-blokaj-motoru/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanya-kontrol-paneli/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanya-turkiye-para-gonderme-maliyeti-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-araba-satin-alma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-banka-hesabi-karsilastirma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-banka-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-irkcilik-ayrimcilik-nedir/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-irkcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/arkadas-edinmek/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/cop-ayristirma-takvimi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/komsuluk-ve-sessizlik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/ogrenci-yasami-ve-butce/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyada-yasam/rundfunkbeitrag/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyadan-turkiyeye-arabayla/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyadan-turkiyeye-para-transferi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/almanyaya-tasinma-kontrol-listesi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/araba-toplam-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/arac-tescili-zulassung/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/araclar/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/banka-hesabi-acmak-icin-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/banka-secim-araci/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/baufinanzierung-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/contact/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanya-kontrol-paneli/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanya-turkiye-para-gonderme-maliyeti-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-banka-hesabi-karsilastirma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-banka-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-irkcilik-ayrimcilik-nedir/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-irkcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-universite-okumak/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-yasam/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyada-yasam/arkadas-edinmek/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyadan-turkiyeye-para-transferi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/almanyaya-tasinma-kontrol-listesi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/araba-toplam-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/arac-tescili-zulassung/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/araclar/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/banka-hesabi-acmak-icin-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/banka-secim-araci/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/baufinanzierung-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/contact/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/deutschlandticket-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/dsl-kabel-glasfaser-karsilastirma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/einbuergerungstest-hazirlik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/finans/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/grundsicherungsgeld-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/grundversorgung-mantikli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/haftpflicht-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/haftpflicht-ne-kadar-olmali/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/hausrat-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/ilk-90-gun-almanya-planlayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/impressum/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/irkci-saldiriya-ugradim-ne-yapmaliyim/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/irkcilik-olayini-belgeleme/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/kamu-kurumunda-irkcilik-ayrimcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/kita-platz-almanya/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/mutterschutz-mutterschaftsgeld/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/nebenkosten-yan-giderler-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/para-transferi-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/pratik-rehberler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/privacy/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/rechtsschutz-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/sehir-butce-karsilastirma-araci/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/site-haritasi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/ticari-seffaflik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/de/turkiye-yolu-cocuklarla/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/deutschlandticket-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/diploma-denkligi-anabin-zab/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/dsl-kabel-glasfaser-karsilastirma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/einbuergerungstest-hazirlik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/embed-araclar/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/aile-cocuk/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanya-hazirlik-blokaj-motoru/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanya-kontrol-paneli/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanya-turkiye-para-gonderme-maliyeti-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-araba-satin-alma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-banka-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-irkcilik-ayrimcilik-nedir/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-irkcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyada-yasam/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyadan-turkiyeye-arabayla/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyadan-turkiyeye-para-transferi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/almanyaya-tasinma-kontrol-listesi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/araba-toplam-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/arac-tescili-zulassung/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/araclar/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/banka-hesabi-acmak-icin-gerekli-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/banka-secim-araci/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/baufinanzierung-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/contact/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/deutschlandticket-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/diploma-denkligi-anabin-zab/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/dsl-kabel-glasfaser-karsilastirma/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/einbuergerungstest-hazirlik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/finans/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/grundsicherungsgeld-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/grundversorgung-mantikli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/haftpflicht-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/haftpflicht-ne-kadar-olmali/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/hausrat-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/ilk-90-gun-almanya-planlayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/impressum/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/irkci-saldiriya-ugradim-ne-yapmaliyim/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/irkcilik-olayini-belgeleme/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/isyerinde-irkcilik-ayrimcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/kamu-kurumunda-irkcilik-ayrimcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/kita-platz-almanya/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/mutterschutz-mutterschaftsgeld/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/nebenkosten-abrechnung-kontrolu/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/nebenkosten-yan-giderler-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/para-transferi-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/pratik-rehberler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/privacy/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/rechtsschutz-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/site-haritasi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/tasarruf-kontrolu/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/teilkasko-vollkasko-farki/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/ticari-seffaflik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/turkiye-yolu-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/turkiye-yolu-cocuklarla/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/en/tuv-hu-muayene/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/finans/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/grundsicherungsgeld-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/grundversorgung-mantikli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/haftpflicht-karsilastirma-2026/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/haftpflicht-ne-kadar-olmali/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/hausrat-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/ilk-90-gun-almanya-planlayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/impressum/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/irkci-saldiriya-ugradim-ne-yapmaliyim/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/irkcilik-olayini-belgeleme/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/isbirligi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/isyerinde-irkcilik-ayrimcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/kamu-kurumunda-irkcilik-ayrimcilik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/kita-platz-almanya/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/mutterschutz-mutterschaftsgeld/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/nebenkosten-abrechnung-kontrolu/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/nebenkosten-yan-giderler-hesabi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/para-transferi-maliyet-hesaplayici/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/pratik-rehberler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/privacy/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/rechtsschutz-gerekli-mi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/sehir-butce-karsilastirma-araci/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/site-haritasi/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/tasarruf-kontrolu/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/teilkasko-vollkasko-farki/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/ticari-seffaflik/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/turkiye-yolu-belgeler/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/turkiye-yolu-cocuklarla/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/turkiye-yolu-maliyet/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/turkiye-yolu-rotalar/ | incelenmedi |
| Düşük | https://almanyapusulasi.de/tuv-hu-muayene/ | incelenmedi |

## Dil taraması (statik HTML; çalışma zamanı kontrolü değil)
- Dil URL sayısı: 740; katalog: 364; tarih adayları: {'Düşük': 164, 'Orta': 85, 'Yüksek': 231}.
- Belirtilen başlık ve alt metin desenleri: 6. Türkçe kökenli ortak slug yapısı korunur.
- https://almanyapusulasi.de/en/kfz-versicherung-30-kasim/ — KFZ insurance
- https://almanyapusulasi.de/en/kfz-versicherung-30-kasim/ — Kfz Insurance
- https://almanyapusulasi.de/en/kfz-versicherung-30-kasim/ — sonderkündigung
- https://almanyapusulasi.de/en/kfz-versicherung-karsilastirma-2026/ — KFZ insurance
- https://almanyapusulasi.de/en/mobilite-arac/ — KFZ insurance
- https://almanyapusulasi.de/en/mobilite-arac/ — Kfz Insurance
