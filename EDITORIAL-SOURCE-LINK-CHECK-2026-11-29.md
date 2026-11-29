# Resmî kaynak bağlantıları — 2026-11-29

HTTP GET, curl -L, 12 saniye zaman aşımı; 414 farklı URL, federal kurumlar, yerel/eyalet kurumları, kamu hizmeti kuruluşları, Türkiye ve diğer ülkelerin resmî hizmet alan adları ve Verbraucherzentrale dahil seçilmiş alan adları üzerinden 1111 indeks URL’nin statik HTML bağlantıları. 403/502/503/000 ölü link kanıtı değildir; 200 içerik doğruluğu kanıtı değildir. Dinamik JavaScript ve JSON içindeki URL’ler bu statik taramanın kapsamı dışındadır.

## HTTP 200 dışı ve yönlendirme
| URL | Sonuç, hedef | Hata | Referans sayfalar |
|---|---|---|---|
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification | 000 → https://www.make-it-in-germany.com/en/visa-residence/family-reunification → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/aile-birlesimi/ |
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification/spouses-joining-citizens-non-eu | 000 → https://www.make-it-in-germany.com/en/visa-residence/family-reunification/spouses-joining-citizens-non-eu → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/aile-birlesimi/ |
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification/children-join | 000 → https://www.make-it-in-germany.com/en/visa-residence/family-reunification/children-join → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/aile-birlesimi/ |
| https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card | 000 → https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/blue-card-ile-seyahat/; https://almanyapusulasi.de/blue-card-maas-sarti/; https://almanyapusulasi.de/blue-card-uygunluk-kontrolu-2026/; https://almanyapusulasi.de/blue-card/; https://almanyapusulasi.de/de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/de/blue-card-ile-seyahat/; https://almanyapusulasi.de/de/blue-card-maas-sarti/; https://almanyapusulasi.de/en/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/en/blue-card-ile-seyahat/; https://almanyapusulasi.de/en/blue-card-maas-sarti/; https://almanyapusulasi.de/en/blue-card-uygunluk-kontrolu-2026/; https://almanyapusulasi.de/en/blue-card/ |
| https://www.make-it-in-germany.com/en/visa-residence/opportunity-card/job-search | 000 → https://www.make-it-in-germany.com/en/visa-residence/opportunity-card/job-search → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/en/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/en/chancenkarte-firsat-karti/; https://almanyapusulasi.de/en/chancenkarte-puan-hesaplayici-2026/ |
| https://www.gkv-spitzenverband.de/media/dokumente/presse/zahlen_und_grafiken/20260101_Faktenblatt_Rechengroessen_Beitragsrecht.pdf | 200 → https://www.gkv-spitzenverband.de/media/dokumente/service/20260101-faktenblatt-rechengroessen-beitragsrecht.pdf → 1 |  | https://almanyapusulasi.de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/de/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/de/familienversicherung/; https://almanyapusulasi.de/en/almanya-2026-resmi-esikler/; https://almanyapusulasi.de/en/familienversicherung/; https://almanyapusulasi.de/familienversicherung/ |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/Online-Rechner/Rentenschaetzer | 503 → https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/Online-Rechner/Rentenschaetzer → 0 |  | https://almanyapusulasi.de/almanya-emeklilik-hesaplayici-2026/; https://almanyapusulasi.de/de/almanya-emeklilik-hesaplayici-2026/; https://almanyapusulasi.de/en/almanya-emeklilik-hesaplayici-2026/ |
| https://www.deutsche-rentenversicherung.de/ | 503 → https://www.deutsche-rentenversicherung.de/ → 0 |  | https://almanyapusulasi.de/almanya-emeklilik-sistemi/; https://almanyapusulasi.de/de/almanya-emeklilik-sistemi/; https://almanyapusulasi.de/en/almanya-emeklilik-sistemi/ |
| https://eures.europa.eu/ | 200 → https://eures.europa.eu/select-language?destination=/node/1137 → 1 |  | https://almanyapusulasi.de/almanya-is-arama-siteleri/; https://almanyapusulasi.de/de/almanya-is-arama-siteleri/; https://almanyapusulasi.de/en/almanya-is-arama-siteleri/ |
| https://verwaltung.bund.de/leistungsverzeichnis/de/leistung/99036008007001 | 000 → https://verwaltung.bund.de/leistungsverzeichnis/de/leistung/99036008007001 → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/almanyada-araba-satin-alma/; https://almanyapusulasi.de/de/almanyada-araba-satin-alma/; https://almanyapusulasi.de/en/almanyada-araba-satin-alma/ |
| https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99036047001000 | 000 → https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99036047001000 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-araba-satin-alma/; https://almanyapusulasi.de/de/almanyada-araba-satin-alma/; https://almanyapusulasi.de/en/almanyada-araba-satin-alma/ |
| https://www.make-it-in-germany.com/ | 200 → https://www.make-it-in-germany.com/en → 1 |  | https://almanyapusulasi.de/almanyada-erzieher-pedagoji-kariyeri/; https://almanyapusulasi.de/de/almanyada-erzieher-pedagoji-kariyeri/; https://almanyapusulasi.de/en/almanyada-erzieher-pedagoji-kariyeri/ |
| https://www.gesetze-im-internet.de/bgb/__622.html | 000 → https://www.gesetze-im-internet.de/bgb/__622.html → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-is-sozlesmesi-arbeitsvertrag/; https://almanyapusulasi.de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/de/almanyada-is-sozlesmesi-arbeitsvertrag/; https://almanyapusulasi.de/de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/en/almanyada-is-sozlesmesi-arbeitsvertrag/; https://almanyapusulasi.de/en/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ |
| https://www.gesetze-im-internet.de/bgb/__623.html | 000 → https://www.gesetze-im-internet.de/bgb/__623.html → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/en/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ |
| https://www.gesetze-im-internet.de/kschg/__4.html | 000 → https://www.gesetze-im-internet.de/kschg/__4.html → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/de/almanyada-isten-ayrilma-kundigung-kundigungsfrist/; https://almanyapusulasi.de/en/almanyada-isten-ayrilma-kundigung-kundigungsfrist/ |
| https://verwaltung.bund.de/ | 200 → https://verwaltung.bund.de/portal/ → 1 |  | https://almanyapusulasi.de/almanyada-yasam/; https://almanyapusulasi.de/de/almanyada-yasam/; https://almanyapusulasi.de/en/almanyada-yasam/ |
| https://familienportal.de/familienportal/familienleistungen/kinderbetreuung | 404 → https://familienportal.de/familienportal/familienleistungen/kinderbetreuung → 0 |  | https://almanyapusulasi.de/almanyada-yasam/kita-ve-okul/; https://almanyapusulasi.de/de/almanyada-yasam/kita-ve-okul/; https://almanyapusulasi.de/en/almanyada-yasam/kita-ve-okul/ |
| https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html | 503 → https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html → 0 |  | https://almanyapusulasi.de/de/einbuergerungstest-hazirlik/; https://almanyapusulasi.de/einbuergerungstest-hazirlik/; https://almanyapusulasi.de/en/einbuergerungstest-hazirlik/ |
| https://oet.bamf.de/ords/oetut/f?p=514:1:0 | 503 → https://oet.bamf.de/ords/oetut/f?p=514:1:0 → 0 |  | https://almanyapusulasi.de/de/einbuergerungstest-hazirlik/; https://almanyapusulasi.de/de/vatandaslik-testi/; https://almanyapusulasi.de/einbuergerungstest-hazirlik/; https://almanyapusulasi.de/en/einbuergerungstest-hazirlik/; https://almanyapusulasi.de/en/vatandaslik-testi/; https://almanyapusulasi.de/vatandaslik-testi/ |
| https://familienportal.de/familienportal/familienleistungen/elternzeit/faq/wie-kann-ich-elternzeit-nehmen--124812 | 200 → https://familienportal.de/familienportal/familienleistungen/elternzeit/faq/wie-kann-ich-die-elternzeit-aufteilen--124812 → 1 |  | https://almanyapusulasi.de/de/elternzeit-almanya/; https://almanyapusulasi.de/en/elternzeit-almanya/ |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/20260216-steueranteil-neurentner.html | 000 → https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/20260216-steueranteil-neurentner.html → 0 | curl: (28) Operation timed out after 12002 milliseconds with 0 bytes received | https://almanyapusulasi.de/de/emeklilik-vergi-ve-saglik-sigortasi/; https://almanyapusulasi.de/de/emeklilik/; https://almanyapusulasi.de/emeklilik-vergi-ve-saglik-sigortasi/; https://almanyapusulasi.de/emeklilik/; https://almanyapusulasi.de/en/emeklilik-vergi-ve-saglik-sigortasi/; https://almanyapusulasi.de/en/emeklilik/ |
| https://www.deutsche-rentenversicherung.de/SharedDocs/Downloads/DE/Broschueren/international/weitere_abkommen/arbeiten_deutschland_tuerkei_tuerkische_fassung.html | 200 → https://www.deutsche-rentenversicherung.de/DRV/DE/Home → 1 |  | https://almanyapusulasi.de/de/emeklilik-vergi-ve-saglik-sigortasi/; https://almanyapusulasi.de/emeklilik-vergi-ve-saglik-sigortasi/; https://almanyapusulasi.de/en/emeklilik-vergi-ve-saglik-sigortasi/ |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Allgemeine-Informationen/Altersvorsorge/altersvorsorge_node.html | 200 → https://www.deutsche-rentenversicherung.de/DRV/DE/Home → 1 |  | https://almanyapusulasi.de/de/emeklilik/; https://almanyapusulasi.de/emeklilik/; https://almanyapusulasi.de/en/emeklilik/ |
| https://data.bundesnetzagentur.de/Bundesnetzagentur/SharedDocs/Mediathek/Monitoringberichte/MonitoringberichtEnergie2026.pdf | 000 → https://data.bundesnetzagentur.de/Bundesnetzagentur/SharedDocs/Mediathek/Monitoringberichte/MonitoringberichtEnergie2026.pdf → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/energie-monitoringbericht-november-2026/; https://almanyapusulasi.de/en/haberler/energie-monitoringbericht-november-2026/; https://almanyapusulasi.de/haberler/energie-monitoringbericht-november-2026/ |
| https://www.bundesregierung.de/breg-de/aktuelles/integrationsbericht-kabinett-2459076 | 502 → https://www.bundesregierung.de/breg-de/aktuelles/integrationsbericht-kabinett-2459076 → 0 |  | https://almanyapusulasi.de/de/haberler/integrationsbericht-2026-bildung-arbeit/; https://almanyapusulasi.de/en/haberler/integrationsbericht-2026-bildung-arbeit/; https://almanyapusulasi.de/haberler/integrationsbericht-2026-bildung-arbeit/ |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/kredite-und-darlehen-auch-beim-geldleihen-laesst-sich-sparen-10409 | 403 → https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/kredite-und-darlehen-auch-beim-geldleihen-laesst-sich-sparen-10409 → 0 |  | https://almanyapusulasi.de/de/kredit-karsilastirma-2026/; https://almanyapusulasi.de/en/kredit-karsilastirma-2026/; https://almanyapusulasi.de/kredit-karsilastirma-2026/ |
| https://www.bafin.de/ | 200 → https://www.bafin.de/DE/home_node.html → 1 |  | https://almanyapusulasi.de/de/sigorta-secim-rehberi/; https://almanyapusulasi.de/en/sigorta-secim-rehberi/; https://almanyapusulasi.de/sigorta-secim-rehberi/ |
| https://www.make-it-in-germany.com/pdf-financial-security-living-expenses | 200 → https://www.make-it-in-germany.com/fileadmin/1_Rebrush_2022/a_Fachkraefte/PDF-Dateien/3_Visum_u_Aufenthalt/Visagrafik_EN/Lebensunterhaltssicherung_Uebersicht_EN.pdf → 1 |  | https://almanyapusulasi.de/de/sperrkonto/; https://almanyapusulasi.de/en/sperrkonto/; https://almanyapusulasi.de/sperrkonto/ |
| https://www.anerkennung-in-deutschland.de/ | 200 → https://www.anerkennung-in-deutschland.de/html/de/index.php → 2 |  | https://almanyapusulasi.de/almanyada-doktor-hekim-kariyeri/; https://almanyapusulasi.de/almanyada-erzieher-pedagoji-kariyeri/; https://almanyapusulasi.de/almanyada-muhendis-kariyeri/; https://almanyapusulasi.de/almanyada-pflegefachkraft-hemsire-kariyeri/; https://almanyapusulasi.de/de/almanyada-doktor-hekim-kariyeri/; https://almanyapusulasi.de/de/almanyada-erzieher-pedagoji-kariyeri/; https://almanyapusulasi.de/de/almanyada-muhendis-kariyeri/; https://almanyapusulasi.de/de/almanyada-pflegefachkraft-hemsire-kariyeri/; https://almanyapusulasi.de/diploma-denkligi-anabin-zab/; https://almanyapusulasi.de/en/almanyada-doktor-hekim-kariyeri/; https://almanyapusulasi.de/en/almanyada-erzieher-pedagoji-kariyeri/; https://almanyapusulasi.de/en/almanyada-muhendis-kariyeri/; https://almanyapusulasi.de/en/almanyada-pflegefachkraft-hemsire-kariyeri/ |
| https://www.polizei-beratung.de/infos-fuer-betroffene/hasskriminalitaet/ | 503 → https://www.polizei-beratung.de/infos-fuer-betroffene/hasskriminalitaet/ → 0 |  | https://almanyapusulasi.de/almanyada-irkcilik-ayrimcilik-nedir/; https://almanyapusulasi.de/almanyada-irkcilik/; https://almanyapusulasi.de/de/almanyada-irkcilik-ayrimcilik-nedir/; https://almanyapusulasi.de/de/almanyada-irkcilik/; https://almanyapusulasi.de/de/internette-irkci-hakaret-tehdit/; https://almanyapusulasi.de/de/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/de/irkcilik-olayini-belgeleme/; https://almanyapusulasi.de/de/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/en/almanyada-irkcilik-ayrimcilik-nedir/; https://almanyapusulasi.de/en/almanyada-irkcilik/; https://almanyapusulasi.de/en/internette-irkci-hakaret-tehdit/; https://almanyapusulasi.de/en/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/en/irkcilik-olayini-belgeleme/; https://almanyapusulasi.de/en/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/internette-irkci-hakaret-tehdit/; https://almanyapusulasi.de/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/irkcilik-olayini-belgeleme/; https://almanyapusulasi.de/okulda-irkcilik-cocuklar/ |
| https://www.antidiskriminierungsstelle.de/ | 000 → https://www.antidiskriminierungsstelle.de/ → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-irkcilik/; https://almanyapusulasi.de/de/almanyada-irkcilik/; https://almanyapusulasi.de/de/ev-kiralarken-irkcilik-ayrimcilik/; https://almanyapusulasi.de/de/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/de/irkcilik-ayrimcilik-yardim-destek/; https://almanyapusulasi.de/de/isyerinde-irkcilik-ayrimcilik/; https://almanyapusulasi.de/de/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/de/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/en/almanyada-irkcilik/; https://almanyapusulasi.de/en/ev-kiralarken-irkcilik-ayrimcilik/; https://almanyapusulasi.de/en/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/en/irkcilik-ayrimcilik-yardim-destek/; https://almanyapusulasi.de/en/isyerinde-irkcilik-ayrimcilik/; https://almanyapusulasi.de/en/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/en/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/ev-kiralarken-irkcilik-ayrimcilik/; https://almanyapusulasi.de/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/irkcilik-ayrimcilik-yardim-destek/; https://almanyapusulasi.de/isyerinde-irkcilik-ayrimcilik/; https://almanyapusulasi.de/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/okulda-irkcilik-cocuklar/ |
| https://www.hilfe-info.de/ | 200 → https://www.hilfe-info.de/Webs/hilfeinfo/DE/Home/home_node.html → 1 |  | https://almanyapusulasi.de/almanyada-irkcilik/; https://almanyapusulasi.de/de/almanyada-irkcilik/; https://almanyapusulasi.de/de/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/en/almanyada-irkcilik/; https://almanyapusulasi.de/en/irkci-saldiriya-ugradim-ne-yapmaliyim/; https://almanyapusulasi.de/irkci-saldiriya-ugradim-ne-yapmaliyim/ |
| https://www.ada.nrw/ | 000 → https://www.ada.nrw/ → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/almanyada-irkcilik/; https://almanyapusulasi.de/de/almanyada-irkcilik/; https://almanyapusulasi.de/de/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/de/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/en/almanyada-irkcilik/; https://almanyapusulasi.de/en/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/en/okulda-irkcilik-cocuklar/; https://almanyapusulasi.de/kamu-kurumunda-irkcilik-ayrimcilik/; https://almanyapusulasi.de/okulda-irkcilik-cocuklar/ |
| https://www.uni-assist.de/en/how-to-apply/plan-your-application/deadlines-processing-time/ | 404 → https://www.uni-assist.de/en/how-to-apply/plan-your-application/deadlines-processing-time/ → 0 |  | https://almanyapusulasi.de/almanyada-universite-okumak/; https://almanyapusulasi.de/de/almanyada-universite-okumak/; https://almanyapusulasi.de/en/almanyada-universite-okumak/ |
| https://www.116117.de/ | 200 → https://www.116117.de/de/index.php → 1 |  | https://almanyapusulasi.de/almanyada-yasam/; https://almanyapusulasi.de/almanyada-yasam/doktor-ve-acil/; https://almanyapusulasi.de/de/almanyada-yasam/; https://almanyapusulasi.de/de/almanyada-yasam/doktor-ve-acil/; https://almanyapusulasi.de/en/almanyada-yasam/; https://almanyapusulasi.de/en/almanyada-yasam/doktor-ve-acil/ |
| https://www.nvi.gov.tr/cok-vatandaslik | 500 → https://www.nvi.gov.tr/cok-vatandaslik → 0 |  | https://almanyapusulasi.de/cifte-vatandaslik-turkiye-almanya/; https://almanyapusulasi.de/de/cifte-vatandaslik-turkiye-almanya/; https://almanyapusulasi.de/en/cifte-vatandaslik-turkiye-almanya/ |
| https://www.faq.elster.de/elsterweb/infoseite/privatpersonen | 503 → https://www.faq.elster.de/elsterweb/infoseite/privatpersonen → 0 |  | https://almanyapusulasi.de/de/elster-vergi-beyannamesi/; https://almanyapusulasi.de/elster-vergi-beyannamesi/; https://almanyapusulasi.de/en/elster-vergi-beyannamesi/ |
| https://bi.mainz.de/si0056.php?__ksinr=4961&smcbs=2 | 000 → https://bi.mainz.de/si0056.php?__ksinr=4961&smcbs=2 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/mainz-mobilite-2035-ilke-karari-2026/; https://almanyapusulasi.de/en/haberler/mainz-mobilite-2035-ilke-karari-2026/; https://almanyapusulasi.de/haberler/mainz-mobilite-2035-ilke-karari-2026/ |
| https://mwtek.rlp.de/presse/detail/ebling-rund-155-millionen-euro-fuer-vulkanpark-rauschermuehle-modernes-infozentrum-und-digitale-app-entstehen | 000 → https://mwtek.rlp.de/presse/detail/ebling-rund-155-millionen-euro-fuer-vulkanpark-rauschermuehle-modernes-infozentrum-und-digitale-app-entstehen → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/plaidt-vulkanpark-infozentrum-2026/; https://almanyapusulasi.de/en/haberler/plaidt-vulkanpark-infozentrum-2026/; https://almanyapusulasi.de/haberler/plaidt-vulkanpark-infozentrum-2026/ |
| https://rathaus.rostock.de/meldungen/416851 | 000 → https://rathaus.rostock.de/meldungen/416851 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/rostock-warnowbruecke-beschluss-2026/; https://almanyapusulasi.de/en/haberler/rostock-warnowbruecke-beschluss-2026/; https://almanyapusulasi.de/haberler/rostock-warnowbruecke-beschluss-2026/ |
| https://rathaus.rostock.de/sixcms/media.php/rostock_01.a.4984.de/datei/Bekanntmachung%20PFB%20Rostock_3.pdf | 000 → https://rathaus.rostock.de/sixcms/media.php/rostock_01.a.4984.de/datei/Bekanntmachung%20PFB%20Rostock_3.pdf → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/rostock-warnowbruecke-beschluss-2026/; https://almanyapusulasi.de/en/haberler/rostock-warnowbruecke-beschluss-2026/; https://almanyapusulasi.de/haberler/rostock-warnowbruecke-beschluss-2026/ |
| https://www.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0974566b8c8 | 000 → https://www.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0974566b8c8 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/saarbruecken-eglence-vergisi-tasari-2026/; https://almanyapusulasi.de/en/haberler/saarbruecken-eglence-vergisi-tasari-2026/; https://almanyapusulasi.de/haberler/saarbruecken-eglence-vergisi-tasari-2026/ |
| https://stellenmarkt.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0066edf21ee | 000 → https://stellenmarkt.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0066edf21ee → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/saarbruecken-zukunftsrat-bildung-2026/; https://almanyapusulasi.de/en/haberler/saarbruecken-zukunftsrat-bildung-2026/; https://almanyapusulasi.de/haberler/saarbruecken-zukunftsrat-bildung-2026/ |
| https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/oberbuergermeister-nopper-begruesst-mehr-als-400-neue-deutsche-staatsbuerger-im-rathaus | 000 → https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/oberbuergermeister-nopper-begruesst-mehr-als-400-neue-deutsche-staatsbuerger-im-rathaus → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/stuttgart-vatandaslik-kasim-2026/; https://almanyapusulasi.de/en/haberler/stuttgart-vatandaslik-kasim-2026/; https://almanyapusulasi.de/haberler/stuttgart-vatandaslik-kasim-2026/ |
| https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/verkehrshinweise-zum-stuttgarter-weihnachtsmarkt | 000 → https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/verkehrshinweise-zum-stuttgarter-weihnachtsmarkt → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/de/haberler/stuttgart-weihnachtsmarkt-verkehr-2026/; https://almanyapusulasi.de/en/haberler/stuttgart-weihnachtsmarkt-verkehr-2026/; https://almanyapusulasi.de/haberler/stuttgart-weihnachtsmarkt-verkehr-2026/ |
| https://statistik.thueringen.de/presse/pr_kurzinh.asp | 000 → https://statistik.thueringen.de/presse/pr_kurzinh.asp → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/de/haberler/thueringen-einwanderungsgeschichte-2025/; https://almanyapusulasi.de/en/haberler/thueringen-einwanderungsgeschichte-2025/; https://almanyapusulasi.de/haberler/thueringen-einwanderungsgeschichte-2025/ |
| https://www.medienservice.sachsen.de/medien/news/1101397 | 000 → https://www.medienservice.sachsen.de/medien/news/1101397 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/wegefarth-batteriespeicher-2026/; https://almanyapusulasi.de/en/haberler/wegefarth-batteriespeicher-2026/; https://almanyapusulasi.de/haberler/wegefarth-batteriespeicher-2026/ |
| https://www.stk.niedersachsen.de/startseite/presseinformationen/klimafreundliche-warmeversorgung-fur-schule-kita-und-krippe-niedersachsen-fordert-geothermie-projekt-in-weyhe-mit-rund-784-000-euro-255580.html | 000 → https://www.stk.niedersachsen.de/startseite/presseinformationen/klimafreundliche-warmeversorgung-fur-schule-kita-und-krippe-niedersachsen-fordert-geothermie-projekt-in-weyhe-mit-rund-784-000-euro-255580.html → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/haberler/weyhe-geothermie-lahausen-2026/; https://almanyapusulasi.de/en/haberler/weyhe-geothermie-lahausen-2026/; https://almanyapusulasi.de/haberler/weyhe-geothermie-lahausen-2026/ |
| https://www.bibb.de/de/pressemitteilung_231455.php | 000 → https://www.bibb.de/de/pressemitteilung_231455.php → 0 | curl: (28) Connection timed out after 5001 milliseconds | https://almanyapusulasi.de/de/haberler/yabanci-ciraklar-mesleki-egitim-2026/; https://almanyapusulasi.de/en/haberler/yabanci-ciraklar-mesleki-egitim-2026/; https://almanyapusulasi.de/haberler/yabanci-ciraklar-mesleki-egitim-2026/ |
| https://www.breitbandmessung.de/ | 000 → https://www.breitbandmessung.de/ → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/internet-yavas-bundesnetzagentur-hiz-olcumu/; https://almanyapusulasi.de/en/internet-yavas-bundesnetzagentur-hiz-olcumu/; https://almanyapusulasi.de/internet-yavas-bundesnetzagentur-hiz-olcumu/ |
| https://www.polizei-beratung.de/aktuelles/detailansicht/hass-im-netz-richtig-handeln-gegen-hater/ | 503 → https://www.polizei-beratung.de/aktuelles/detailansicht/hass-im-netz-richtig-handeln-gegen-hater/ → 0 |  | https://almanyapusulasi.de/de/internette-irkci-hakaret-tehdit/; https://almanyapusulasi.de/en/internette-irkci-hakaret-tehdit/; https://almanyapusulasi.de/internette-irkci-hakaret-tehdit/ |
| https://bmp.asfinag.at/en/vignette-and-section-tolls/vignette/ | 200 → https://help.asfinag.at/beweismittel-login/ → 1 |  | https://almanyapusulasi.de/de/turkiye-yolu-maliyet/; https://almanyapusulasi.de/en/turkiye-yolu-maliyet/; https://almanyapusulasi.de/turkiye-yolu-maliyet/ |
| https://evinjeta.dars.si/en | 000 → https://evinjeta.dars.si/en → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/turkiye-yolu-maliyet/; https://almanyapusulasi.de/en/turkiye-yolu-maliyet/; https://almanyapusulasi.de/turkiye-yolu-maliyet/ |
| https://putevi-srbije.rs/index.php/en/kategorizacija-vozila-cenovnik-putarine-2 | 000 → https://putevi-srbije.rs/index.php/en/kategorizacija-vozila-cenovnik-putarine-2 → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/turkiye-yolu-maliyet/; https://almanyapusulasi.de/en/turkiye-yolu-maliyet/; https://almanyapusulasi.de/turkiye-yolu-maliyet/ |
| https://www.einbuergerung.de/ablauf.php | 000 → https://www.einbuergerung.de/ablauf.php → 0 | curl: (28) Connection timed out after 5002 milliseconds | https://almanyapusulasi.de/de/vatandaslik-basvuru-sureci-adim-adim/; https://almanyapusulasi.de/de/vatandaslik-basvurusu-belgeler/; https://almanyapusulasi.de/de/vatandaslik-dil-sarti-b1/; https://almanyapusulasi.de/en/vatandaslik-basvuru-sureci-adim-adim/; https://almanyapusulasi.de/en/vatandaslik-basvurusu-belgeler/; https://almanyapusulasi.de/en/vatandaslik-dil-sarti-b1/; https://almanyapusulasi.de/vatandaslik-basvuru-sureci-adim-adim/; https://almanyapusulasi.de/vatandaslik-basvurusu-belgeler/; https://almanyapusulasi.de/vatandaslik-dil-sarti-b1/ |

## Tüm kontrol sonuçları
| URL | HTTP | Referans sayısı |
|---|---|---|
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification | 000 | 1 |
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification/spouses-joining-citizens-non-eu | 000 | 1 |
| https://www.make-it-in-germany.com/en/visa-residence/family-reunification/children-join | 000 | 1 |
| https://www.deutsche-rentenversicherung.de/DRV/TR/International | 200 | 9 |
| https://ao.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/IV-Tarif-31-34b/Paragraf-32a/inhalt.html | 200 | 6 |
| https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/das-aendert-sich-2026.html | 200 | 6 |
| https://www.arbeitsagentur.de/familie-und-kinder/kinderzuschlag-verstehen/kinderzuschlag-anspruch-hoehe-dauer | 200 | 9 |
| https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card | 000 | 13 |
| https://www.make-it-in-germany.com/en/visa-residence/opportunity-card/job-search | 000 | 5 |
| https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/sozialversicherungs-rechengroessenverordnung-2026.html | 200 | 6 |
| https://www.bundesgesundheitsministerium.de/beitraege/seite | 200 | 9 |
| https://www.gesetze-im-internet.de/estg/__9a.html | 200 | 3 |
| https://www.gesetze-im-internet.de/rwbestv_2026/__1.html | 200 | 3 |
| https://www.gkv-spitzenverband.de/media/dokumente/presse/zahlen_und_grafiken/20260101_Faktenblatt_Rechengroessen_Beitragsrecht.pdf | 200 | 6 |
| https://www.bundesgesundheitsministerium.de/themen/pflege/online-ratgeber-pflege/die-pflegeversicherung/finanzierung | 200 | 3 |
| https://www.gesetze-im-internet.de/bmg/__17.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bmg/__19.html | 200 | 3 |
| https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99115005104000 | 200 | 6 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Allgemeine-Informationen/Wie-wird-meine-Rente-berechnet/Wie_wird_meine_Rente_berechnet | 200 | 3 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Online-Services/Online-Rechner/Rentenschaetzer | 503 | 3 |
| https://www.deutsche-rentenversicherung.de/ | 503 | 3 |
| https://www.arbeitsagentur.de/jobsuche/ | 200 | 3 |
| https://www.make-it-in-germany.com/en/working-in-germany/job-listings | 200 | 8 |
| https://eures.europa.eu/ | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/abzocke/fakewohnungen-im-internet-so-erkennen-sie-falsche-immobilienanzeigen-27576 | 200 | 9 |
| https://www.bundesgesundheitsministerium.de/themen/krankenversicherung/online-ratgeber-krankenversicherung/krankenversicherung/wechsel-zwischen-gkv-und-pkv | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/finanzierung-gkv | 200 | 3 |
| https://www.gesetze-im-internet.de/stag/__10.html | 200 | 15 |
| https://www.gesetze-im-internet.de/stag/__9.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/kabinett-einbuergerung-2350620 | 200 | 4 |
| https://ao.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/VI-Steuererhebung-36-47/2-Steuerabzug-vom-Arbeitslohn-Lohnsteuer-38-42g/Paragraf-38b/inhalt.html | 200 | 6 |
| https://www.bundesfinanzministerium.de/Content/DE/Glossareintraege/L/lohnsteuer.html?view=renderHelp | 200 | 3 |
| https://verwaltung.bund.de/leistungsverzeichnis/de/leistung/99036008007001 | 000 | 3 |
| https://verwaltung.bund.de/leistungsverzeichnis/DE/leistung/99036047001000 | 000 | 3 |
| https://www.make-it-in-germany.com/en/visa-residence/types/training | 200 | 2 |
| https://www.make-it-in-germany.com/en/study-vocational-training/training-in-germany/requirements-for-vocational-training | 200 | 1 |
| https://kontenvergleich.bafin.de/de | 200 | 12 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/welches-girokonto-ist-das-beste-fuer-mich-checkliste-95567 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/girokonto-wechseln-diese-musterbriefe-und-tipps-helfen-ihnen-16640 | 200 | 3 |
| https://kontenvergleich.bafin.de/de/glossar/basiskonto-nach-dem-zkg | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/fragen-und-antworten-zum-basiskonto-16610 | 200 | 6 |
| https://www.gesetze-im-internet.de/stag/__4.html | 200 | 3 |
| https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/physicians | 200 | 3 |
| https://www.make-it-in-germany.com/en/working-in-germany/recognition/procedure | 200 | 6 |
| https://www.bundesaerztekammer.de/ | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/Vertragsarten/Grundversorgung/start.html | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/KuendigungLieferantenwechsel/Lieferantenwechsel/artikel.html | 200 | 6 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/KuendigungLieferantenwechsel/Kuendigung/start.html | 200 | 3 |
| https://web.arbeitsagentur.de/berufenet/ | 200 | 3 |
| https://www.make-it-in-germany.com/en/visa-residence/types/visa-professionally-experienced-workers | 200 | 9 |
| https://www.make-it-in-germany.com/ | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__551.html | 200 | 9 |
| https://www.gesetze-im-internet.de/bgb/__556.html | 200 | 12 |
| https://www.bundesbank.de/en/press/press-releases/july-results-of-the-bank-lending-survey-in-germany-941388 | 200 | 6 |
| https://www.bundesbank.de/de/statistiken/geld-und-kapitalmaerkte/zinssaetze-und-renditen/wohnungsbaukredite-an-private-haushalte-hypothekarkredite-auf-wohngrundstuecke-615036 | 200 | 6 |
| https://www.bundesnetzagentur.de/DE/Vportal/TK/InternetTelefon/Vertrag/start.html | 200 | 15 |
| https://www.gesetze-im-internet.de/gg/art_3.html | 200 | 6 |
| https://www.gesetze-im-internet.de/agg/ | 200 | 9 |
| https://www.gesetze-im-internet.de/nachwg/__2.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__622.html | 000 | 6 |
| https://www.gesetze-im-internet.de/bgb/__623.html | 000 | 3 |
| https://www.gesetze-im-internet.de/kschg/__4.html | 000 | 3 |
| https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/ihre-schritte-wenn-sie-arbeitslos-werden/wie-sie-sich-arbeitsuchend-melden | 200 | 6 |
| https://www.make-it-in-germany.com/en/visa-residence/types/other/professional-drivers | 200 | 3 |
| https://www.make-it-in-germany.com/en/looking-for-foreign-professionals/entering/admission-labour-market/professional-drivers | 200 | 6 |
| https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/engineers | 200 | 3 |
| https://www.gesetze-im-internet.de/gewo/__14.html | 200 | 6 |
| https://www.gesetze-im-internet.de/ustg_1980/__19.html | 200 | 12 |
| https://www.make-it-in-germany.com/en/working-in-germany/recognition/who-needs | 200 | 6 |
| https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/nursing | 200 | 3 |
| https://www.make-it-in-germany.com/en/visa-residence/types/work-qualified-professionals | 200 | 6 |
| https://www.make-it-in-germany.com/en/visa-residence/types/studying | 200 | 6 |
| https://www.gesetze-im-internet.de/ao_1977/__149.html | 200 | 9 |
| https://esth.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/II-Einkommen-2-24b/4-Ueberschuss-d-Einnahmen-ueber-die-Werbungsk-8-9a/Paragraf-9/paragraf-9.html | 200 | 3 |
| https://ao.bundesfinanzministerium.de/lsth/2026/B-Anhaenge/Anhang-19/I/inhalt.html | 200 | 3 |
| https://www.gesetze-im-internet.de/estg/__35a.html | 200 | 3 |
| https://verwaltung.bund.de/ | 200 | 3 |
| https://www.verbraucherzentrale.de/ | 200 | 3 |
| https://www.make-it-in-germany.com/en/arriving-living/getting-started/housing-registration | 200 | 6 |
| https://www.bundesfreiwilligendienst.de/bundesfreiwilligendienst/fragen-antworten | 200 | 3 |
| https://www.make-it-in-germany.com/en/arriving-living | 200 | 3 |
| https://www.make-it-in-germany.com/en/arriving-living/getting-started/everyday-knowledge | 200 | 6 |
| https://www.verbraucherzentrale.de/laura-zieht-aus/mietvertrag | 200 | 6 |
| https://familienportal.de/bmbfsfj/aktuelles/pressemitteilungen/rechtsanspruch-auf-ganztag-startet-zum-1-august-2026-292232 | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/kinderbetreuung | 404 | 3 |
| https://www.verbraucherzentrale.de/buecher-und-ebooks/nachbarrecht | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/digitale-welt/mobilfunk-und-festnetz/wichtige-kundenrechte-fuer-telefon-handy-und-internetvertraege-65879 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/digitale-welt/mobilfunk-und-festnetz | 200 | 3 |
| https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/career-it-specialists | 200 | 3 |
| https://www.make-it-in-germany.com/en/working-in-germany/it-specialist-in-germany/how-to-get-started | 200 | 3 |
| https://kontenvergleich.bafin.de/de/glossar/ueberweisung | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/geldtransferdienste-koennen-sehr-teuer-werden-12270 | 200 | 3 |
| https://verwaltung.bund.de/leistungsverzeichnis/de/leistung/99036008007000 | 200 | 6 |
| https://www.zoll.de/DE/Privatpersonen/Kraftfahrzeugsteuer/kraftfahrzeugsteuer_node.html | 200 | 6 |
| https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/ihre-schritte-wenn-sie-arbeitslos-werden/wie-sie-sich-arbeitslos-melden | 200 | 3 |
| https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/finanzielle-hilfen/arbeitslosengeld-anspruch-hoehe-dauer | 200 | 3 |
| https://www.gesetze-im-internet.de/gewo/__109.html | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/das-recht-auf-ein-basiskonto-fuer-neu-in-deutschland-angekommene-12224 | 200 | 3 |
| https://kontenvergleich.bafin.de/de/gut-zu-wissen | 200 | 6 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/berufsunfaehigkeit-wie-sie-sich-gegen-verlust-des-einkommens-absichern-13931 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/grundfaehigkeitsversicherung-alternative-zur-berufsunfaehigkeitsversicherung-106244 | 200 | 3 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/familiennachzug/ehegattennachzug-zu-nicht-eu-buerger | 200 | 1 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/fachkraefteeinwanderungsgesetz | 200 | 1 |
| https://home-affairs.ec.europa.eu/policies/migration-and-asylum/eu-immigration-portal/already-eu_en | 200 | 3 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/arten/blaue-karte-eu | 200 | 4 |
| https://www.gesetze-im-internet.de/aufenthg_2004/__18g.html | 200 | 10 |
| https://www.gesetze-im-internet.de/aufenthg_2004/__82.html | 200 | 3 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/dauerhaft-in-deutschland/niederlassungserlaubnis | 200 | 2 |
| https://www.gesetze-im-internet.de/aufenthg_2004/BJNR195010004.html | 200 | 1 |
| https://www.bmf-steuerrechner.de/bl/bl2026/eingabeformbl2026.xhtml | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/beitraege | 200 | 3 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/chancenkarte/chancenkarte-zur-jobsuche | 200 | 3 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/chancenkarte/self-check | 200 | 1 |
| https://www.make-it-in-germany.com/de/visum-anerkennung/familiennachzug/ehegattennachzug-nicht-eu-buerger | 200 | 2 |
| https://www.make-it-in-germany.com/en/visa-residence/skilled-immigration-act | 200 | 4 |
| https://www.make-it-in-germany.com/en/living-in-germany/learn-german/knowledge | 200 | 2 |
| https://www.make-it-in-germany.com/de/visum-anerkennung/visaarten/berufsausbildung | 200 | 1 |
| https://www.make-it-in-germany.com/de/ausbildung-studium/ausbildung-in-deutschland/voraussetzungen | 200 | 1 |
| https://www.gesetze-im-internet.de/aufenthg_2004/__16a.html | 200 | 2 |
| https://www.gesetze-im-internet.de/beschv_2013/__24a.html | 200 | 2 |
| https://www.gesetze-im-internet.de/aufenthg_2004/__18c.html | 200 | 2 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/types/eu-blue-card | 200 | 1 |
| https://www.gesetze-im-internet.de/aufenthg_2004/__20a.html | 200 | 2 |
| https://www.make-it-in-germany.com/de/visum-aufenthalt/opportunity-card/job-search | 200 | 1 |
| https://badv.bund.de/zentrale-aufgaben/jobticket/deutschlandticket | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/TK/InternetTelefon/start.html | 200 | 3 |
| https://www.bamf.de/DE/Themen/Integration/ZugewanderteTeilnehmende/Einbuergerung/einbuergerung-node.html | 503 | 3 |
| https://oet.bamf.de/ords/oetut/f?p=514:1:0 | 503 | 6 |
| https://familienportal.de/familienportal/familienleistungen/elterngeld | 200 | 6 |
| https://familienportal.de/familienportal/familienleistungen/elterngeld/faq/wie-viel-elterngeld-kann-ich-bekommen--124616 | 200 | 6 |
| https://familienportal.de/familienportal/familienleistungen/elterngeld/faq/was-aendert-sich-fuer-geburten-ab-1-april-2024-beim-elterngeld-237122 | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/elternzeit | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/elternzeit/faq/wie-kann-ich-elternzeit-nehmen--124812 | 200 | 2 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Ueber-uns-und-Presse/Presse/Meldungen/2026/20260216-steueranteil-neurentner.html | 000 | 6 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/In-der-Rente/Kranken-und-Pflegeversicherung-der-Rentner/kranken-und-pflegeversicherung-der-rentner_node.html | 200 | 3 |
| https://www.deutsche-rentenversicherung.de/SharedDocs/Downloads/DE/Broschueren/international/weitere_abkommen/arbeiten_deutschland_tuerkei_tuerkische_fassung.html | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/Internationales_Steuerrecht/Staatenbezogene_Informationen/Laender_A_Z/Tuerkei/2014-12-11-Tuerkei-Abkommen-DBA-Rentenbesteuerung-Alterseinkuenfte.pdf?__blob=publicationFile&v=3 | 200 | 9 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/rentenanpassung-2026-2337000 | 200 | 3 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Allgemeine-Informationen/Altersvorsorge/altersvorsorge_node.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__656b.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__656c.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__656d.html | 200 | 3 |
| https://amtliche-handbuecher.bundesfinanzministerium.de/lsth/2026/A-Einkommensteuergesetz/VI-Steuererhebung-36-47/2-Steuerabzug-vom-Arbeitslohn-Lohnsteuer-38-42g/Paragraf-39f/paragraf-39f.html | 200 | 3 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Ausland/Ansprechpartner-und-Verbindungsstellen/Tuerkei/Tuerkei-tuerkisch/Verbindungsstelle_Tuerkei_tuerkisch | 200 | 9 |
| https://www.bundesgesundheitsministerium.de/gesetzlich-versicherte | 200 | 6 |
| https://www.bmas.de/DE/Service/Presse/Pressemitteilungen/2026/umgestaltung-der-grundsicherung-tritt-in-kraft.html | 200 | 3 |
| https://www.arbeitsagentur.de/grundsicherung-loest-buergergeld-ab | 200 | 3 |
| https://www.arbeitsagentur.de/grundsicherung/finanziell-absichern/voraussetzungen-einkommen-vermoegen | 200 | 3 |
| https://www.arbeitsagentur.de/grundsicherung/grundsicherungsgeld-beantragen | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/Vertragsarten/Grundversorgung/artikel.html | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/KuendigungLieferantenwechsel/Lieferantenwechsel/start.html | 200 | 6 |
| https://www.bundesregierung.de/breg-de/aktuelles/europaeische-woche-der-abfallvermeidung-2462620 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_N084_51_42.html | 200 | 3 |
| https://www.arbeitsagentur.de/presse/2026-47-arbeitsmarkt-im-november-2026 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/arbeitsrechtspaket-kabinett-2461564 | 200 | 3 |
| https://bafin.de/SharedDocs/Veroeffentlichungen/DE/Verbrauchermitteilung/unerlaubte/2026/meldung_2026_11_20_stock3_ai_ki.html?nn=160134 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_409_811.html | 200 | 3 |
| https://bundespolizei.de/fileadmin/user_upload/Downloads/Aktuelles/Pressemitteilungen/2026/261104_PM_uE_VWBGK_Oktober_2026.pdf | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw48-de-haushaltsgesetz-2027-dritte-lesung-1232350 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_N083_61.html | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw46-de-cybersicherheit-1231534 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/service/newsletter-und-abos/newsletter-verbraucherschutz/deutschlandticket-2134074 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/leichte-sprache/digitaler-fuehrerschein-2426958 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/digital-gipfel-2026-2457634 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_N078_13.html | 200 | 3 |
| https://www.destatis.de/DE/Themen/Gesellschaft-Umwelt/Bevoelkerung/Migration-Integration/_inhalt.html | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw46-de-jahressteuergesetz-1232588 | 200 | 3 |
| https://dip.bundestag.de/vorgang/jahressteuergesetz-2026/338349 | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Pressemitteilungen/Finanzpolitik/2026/08/2026-08-12-jahressteuergesetz-2026.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/kabinett-reform-elterngeld-2460372 | 200 | 3 |
| https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2026/20261125_Monitoringbericht.html?r=1 | 200 | 3 |
| https://data.bundesnetzagentur.de/Bundesnetzagentur/SharedDocs/Mediathek/Monitoringberichte/MonitoringberichtEnergie2026.pdf | 000 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_N081_61_63.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/kabinett-startet-reform-fahrschulausbildung-2431088 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/finanzbildungsstrategie-beschlossen-2461576 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/bundeskabinett-ergebnisse-2461396 | 200 | 3 |
| https://www.bmbfsfj.bund.de/bmbfsfj/aktuelles/pressemitteilungen/rechtsanspruch-auf-ganztag-startet-zum-1-august-2026-292232 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/regierungspressekonferenz-vom-11-november-2026-2460578 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/schutz-vor-gewalt-gegen-frauen-2415316 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_413_21.html | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_392_611.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/integrationsbericht-kabinett-2459076 | 502 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_408_52911.html | 200 | 3 |
| https://dip.bundestag.de/vorgang/gesetz-zur-einf%C3%BChrung-eines-antragslosen-kindergeldes/333136 | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Standardartikel/Themen/Steuern/kindergeld-ohne-antrag.html | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Pressemitteilungen/Finanzpolitik/2026/03/2026-03-18-antragsloses-kindergeld.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/kindergeld-ohne-antrag-2412916 | 200 | 3 |
| https://www.bmbfsfj.bund.de/bmbfsfj/entwurf-fuer-startchancen-und-qualitaetsentwicklungsgesetz-verabschiedet-293792 | 200 | 3 |
| https://www.bmbfsfj.bund.de/bmbfsfj/ministerium/gesetze/gesetz-zur-verbesserung-der-startchancen-von-kindern-und-zur-qualitaetsentwicklung-in-der-kindertagesbetreuung-startchancen-und-qualitaetsentwicklungsgesetz-scqeg--291866 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundespresseamt/startchancen-kinder-kita-qualitaetsgesetz-2451062 | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/zusatzbeitragssatz-gkv-2027-festgelegt | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/ergebnisse-gkv-schaetzerkreis-zusatzbeitragssatz | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/finanzentwicklung-der-gkv-im-1-halbjahr-2026 | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/presse/pressemitteilungen/bundestag-beschliesst-gkv-beitragssatzstabilisierunggesetz-pm-10-07-2026 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/aenderungen-suefv-2458814 | 200 | 3 |
| https://www.bmas.de/DE/Service/Gesetze-und-Gesetzesvorhaben/siebte-verordnung-lohnuntergrenze-arbeitnehmerueberlassung.html | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw46-de-nachrichtendienste-1231530 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/kabinett-unterhaltsvorschuss-2461538 | 200 | 3 |
| https://www.arbeitsagentur.de/presse/2026-32-fachkraefte-bleiben-knapp-zuwanderung-gewinnt-weiter-an-bedeutung | 200 | 3 |
| https://www.bamf.de/SharedDocs/Anlagen/DE/EMN/EMNDeutschlandTemplates/emn-template-2-2025-arbeitsmigration.pdf?__blob=publicationFile&v=8 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/neuregelungen-dezember-2026-2462734 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_411_62321.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/rentenversicherungsbericht-2026-2461526 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/beitragsbemessungsgrenzen-2027-2454638 | 200 | 3 |
| https://www.bundestag.de/presse/hib/kurzmeldungen-1232794 | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw46-de-uebertragungsnetzkosten-1232592 | 200 | 3 |
| https://dserver.bundestag.de/brd/2026/0656-26B.pdf | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/niedrigere-netzentgelte-2382396 | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/PreiseAbschlaege/Preise-table.html | 200 | 3 |
| https://www.bundesnetzagentur.de/SharedDocs/Pressemitteilungen/DE/2026/20260311_SMARD.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/bundesregierung/bundeskanzleramt/stromsteuer-spritpreisdeckel-2461514 | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw39-de-versicherung-aufsicht-1216898 | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/FAQ/energiesteuersenkung.html | 200 | 6 |
| https://www.bundesregierung.de/breg-de/aktuelles/kabinett-nationaler-bildungsbericht-2461534 | 200 | 3 |
| https://www.destatis.de/DE/Presse/Pressemitteilungen/2026/11/PD26_407_61241.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/reform-kindschaftsrecht-2461272 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/schutz-kreditvertraege-2382528 | 200 | 3 |
| https://dip.bundestag.de/vorgang/einkommensteuerreformgesetz-2027/338787 | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Pressemitteilungen/Finanzpolitik/2026/09/2026-09-02-einkommensteuerreform.html | 200 | 3 |
| https://www.bundesregierung.de/breg-de/aktuelles/zollfinanzgerechtigkeitsgesetz-2449398 | 200 | 3 |
| https://www.bundestag.de/dokumente/textarchiv/2026/kw46-de-finanzkriminalitaet-1231490 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/private-haftpflichtversicherung-ein-absolutes-muss-fuer-alle-13891 | 200 | 12 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/generalschluessel-verloren-drohende-kosten-bis-zum-preis-eines-kleinwagens-10679 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/hausratversicherung-auf-den-wert-der-einrichtung-kommts-an-13889 | 200 | 9 |
| https://www.bundesnetzagentur.de/DE/Vportal/TK/NeueKundenrechte/start.html | 200 | 6 |
| https://www.bundesnetzagentur.de/1101038 | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/TK/InternetTelefon/Internetgeschwindigkeit/start.html | 200 | 3 |
| https://www.gesetze-im-internet.de/stgb/__201.html | 200 | 3 |
| https://www.arbeitsagentur.de/arbeitslos-arbeit-finden/arbeitslosengeld/das-muessen-sie-beachten/krankheit-pflege-betreuung | 200 | 3 |
| https://www.arbeitsagentur.de/grundsicherung/finanziell-absichern/gesundheit-versicherung | 200 | 3 |
| https://www.gesetze-im-internet.de/sgb_5/__19.html | 200 | 3 |
| https://www.gesetze-im-internet.de/sgb_5/__188.html | 200 | 3 |
| https://www.gesetze-im-internet.de/agg/__13.html | 200 | 3 |
| https://www.gesetze-im-internet.de/agg/__15.html | 200 | 3 |
| https://www.bundesfinanzministerium.de/Web/DE/Service/Apps_Rechner/KfzRechner/KfzSteuerrechner.html | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/kfzversicherung-ueberpruefen-und-mehrere-hundert-euro-sparen-11490 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/kuendigung-per-email-darauf-sollten-sie-achten-13132 | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__312k.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__312.html | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/kfzversicherung-pflicht-fuer-alle-halterinnen-von-kraftfahrzeugen-13890 | 200 | 9 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/versicherungsvertrag-kuendigen-wann-das-klappt-und-wie-sie-vorgehen-5442 | 200 | 3 |
| https://www.bafin.de/SharedDocs/Downloads/DE/Broschuere/dl_b_versicherungen_leichte_sprache.pdf?__blob=publicationFile&v=6 | 200 | 3 |
| https://www.arbeitsagentur.de/familie-und-kinder/infos-rund-um-kindergeld/kindergeld-ab-18-jahren | 200 | 3 |
| https://www.arbeitsagentur.de/familie-und-kinder/auszahlungstermine | 200 | 6 |
| https://www.arbeitsagentur.de/familie-und-kinder/infos-rund-um-kindergeld/kindergeld-anspruch-hoehe-dauer | 200 | 9 |
| https://www.arbeitsagentur.de/familie-und-kinder/kindergeld-kinderzuschlag-zurueckzahlen | 200 | 3 |
| https://www.arbeitsagentur.de/familie-und-kinder/kindergeld-fuer-auslaender-und-kindergeld-fuer-kinder-im-ausland | 200 | 3 |
| https://www.arbeitsagentur.de/datei/kg52-t-merkblattkindergeld_ba014339.pdf | 200 | 6 |
| https://www.arbeitsagentur.de/familie-und-kinder/infos-rund-um-kindergeld/kindergeld-ausland | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/kinderzuschlag | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/themen/praevention/kindergesundheit/faq-kinderkrankengeld | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/krankengeld | 200 | 3 |
| https://www.arbeitsagentur.de/familie-und-kinder/kinderzuschlag-verstehen/kiz-lotse | 200 | 6 |
| https://www.arbeitsagentur.de/familie-und-kinder/downloads-familie-und-kinder/formulare-kinderzuschlag | 200 | 6 |
| https://www.bundesfinanzministerium.de/Content/DE/Downloads/Broschueren_Bestellservice/steuern-von-a-z.pdf | 200 | 3 |
| https://verwaltung.bund.de/leistungsverzeichnis/de/leistung/99073001000000 | 200 | 3 |
| https://www.gesetze-im-internet.de/sgb_8/__24.html | 200 | 3 |
| https://familienportal.de/ | 200 | 3 |
| https://www.bundesgesundheitsministerium.de/themen/krankenversicherung/online-ratgeber-krankenversicherung/krankenversicherung/wahl-und-wechsel-der-krankenkasse | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/zahnzusatzversicherung-risiken-und-vorteile-41293 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/zahnzusatzversicherungen-lohnt-sich-ein-abschluss-12943 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/kredite-und-darlehen-auch-beim-geldleihen-laesst-sich-sparen-10409 | 403 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/restschuldversicherungen-sind-teuer-und-leisten-nur-wenig-32448 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/kredit-schulden-insolvenz/kreditkarte-oder-debitkarte-das-sind-die-unterschiede-65038 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/sparen-und-anlegen/girokonto-was-sie-darueber-wissen-sollten-4990 | 200 | 3 |
| https://www.gesetze-im-internet.de/fev_2010/anlage_11.html | 200 | 6 |
| https://www.bundesregierung.de/breg-de/suche/gesetzliche-neuregelungen-september-2026-2450158 | 200 | 3 |
| https://www.bundesregierung.de/breg-de/suche/modernisierung-steuerberatungsrecht-2402550 | 200 | 3 |
| https://www.bundesfinanzministerium.de/Content/DE/Gesetzestexte/Gesetze_Gesetzesvorhaben/Abteilungen/Abteilung_IV/21_Legislaturperiode/2025-08-07-9-Gesetz-Aenderung-StBerG/0-Gesetz.html | 200 | 3 |
| https://www.minijob-zentrale.de/DE/meta/faq-bereich/begriffe-und-beschaeftigungsarten/17_was_ist_die_geringf%C3%BCgigkeitsgrenze/faq_17_was_ist_die_geringf%C3%BCgigkeitsgrenze | 200 | 3 |
| https://magazin.minijob-zentrale.de/neue-verdienstgrenze-2026/ | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/mutterschutz | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/mutterschaftsleistungen | 200 | 3 |
| https://www.gesetze-im-internet.de/betrkv/__2.html | 200 | 3 |
| https://www.gesetze-im-internet.de/heizkostenv/__7.html | 200 | 3 |
| https://www.gesetze-im-internet.de/heizkostenv/__8.html | 200 | 3 |
| https://www.gesetze-im-internet.de/bgb/__556a.html | 200 | 3 |
| https://www.gesetze-im-internet.de/betrkv/ | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/was-alterungsrueckstellungen-in-der-privaten-krankenversicherung-bewirken-54428 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/wann-sich-der-wechsel-der-privaten-krankenversicherung-lohnt-41287 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/private-unfallversicherung-ueberfluessig-oder-sinnvoll-13888 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/rechtsschutzversicherung-ueberfluessig-oder-sinnvoll-32194 | 200 | 9 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/risikolebensversicherung-schutz-im-todesfall-102965 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/welche-versicherung-brauche-ich-12605 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/auslandsreisekrankenversicherung-darum-ist-sie-wichtig-13885 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen | 200 | 3 |
| https://www.bafin.de/ | 200 | 3 |
| https://www.make-it-in-germany.com/pdf-financial-security-living-expenses | 200 | 3 |
| https://online.portal.bzst.de/SharedDocs/Leistungsbeschreibung/DE/erneute_mitteilung_der_ID-Nr.html | 200 | 3 |
| https://www.bzst.de/DE/Privatpersonen/SteuerlicheIdentifikationsnummer/steuerlicheidentifikationsnummer_node.html | 200 | 3 |
| https://www.gesetze-im-internet.de/estg/__46.html | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/Vertragsarten/DynStromtarife/start.html | 200 | 6 |
| https://www.bundesnetzagentur.de/DE/Vportal/Energie/PreiseAbschlaege/Tarife-table.html | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/energie/preise-tarife-anbieterwechsel/dynamische-stromtarife-fuer-wen-es-sich-lohnt-und-worauf-sie-achten-sollten-97836 | 200 | 3 |
| https://www.bundesnetzagentur.de/DE/Vportal/Schlichtung/Schlichtung_TK/Fallbeispiele/artikel.html | 200 | 3 |
| https://www.gesetze-im-internet.de/fev_2010/__29.html | 200 | 3 |
| https://www.deutsche-rentenversicherung.de/DRV/DE/Rente/Ausland/Ansprechpartner-und-Verbindungsstellen/Tuerkei/Tuerkei-deutsch/Verbindungsstelle_Tuerkei.html | 200 | 3 |
| https://www.gesetze-im-internet.de/stvzo_2012/anlage_viii.html | 200 | 3 |
| https://www.bamf.de/SharedDocs/Anlagen/DE/Integration/Einbuergerung/gesamtfragenkatalog-lebenindeutschland.pdf?__blob=publicationFile | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/wohngebaeudeversicherung-fuer-hausbesitzerinnen-ein-absolutes-muss-40830 | 200 | 3 |
| https://www.verbraucherzentrale.de/wissen/geld-versicherungen/weitere-versicherungen/versicherungsschutz-gegen-elementarschaeden-11440 | 200 | 3 |
| https://www.gesetze-im-internet.de/wogg/__43.html | 200 | 3 |
| https://www.bmwsb.bund.de/SharedDocs/downloads/DE/veroeffentlichungen/wohnen/wohngeld-2025/rechenbeispiele-2025.pdf | 200 | 3 |
| https://www.bmwsb.bund.de/DE/wohnen/wohngeld/wohngeldrechner/wohngeldrechner-2025_artikel.html | 200 | 3 |
| https://www.bmwsb.bund.de/SharedDocs/faqs/DE/wohnen/wohngeld/wohngeld-faq-liste.html | 200 | 3 |
| https://familienportal.de/familienportal/familienleistungen/elternzeit/faq/kann-ich-waehrend-der-elternzeit-teilzeit-arbeiten--124794 | 200 | 1 |
| https://familienportal.de/familienportal/familienleistungen/elterngeld/faq/muss-ich-elternzeit-nehmen-um-elterngeld-beziehen-zu-koennen--155548 | 200 | 1 |
| https://www.make-it-in-germany.com/en/visa-recognition/family-reunification/spouses-joining-non-eu-citizens | 200 | 2 |
| https://www.make-it-in-germany.com/en/study-vocational-training/training-in-germany/requirements | 200 | 1 |
| https://www.make-it-in-germany.com/en/visa-residence/living-permanently/settlement-permit | 200 | 1 |
| https://tuerkei.diplo.de/tr-de/service/1514566-1514566 | 200 | 3 |
| https://www.einbuergerung.de/fragebogen.php | 200 | 1 |
| https://www.elster.de/eportal/helpGlobal?themaGlobal=help_elevermaessigung_2026 | 200 | 6 |
| https://www.anerkennung-in-deutschland.de/ | 200 | 13 |
| https://www.anerkennung-in-deutschland.de/html/de/2718.php | 200 | 3 |
| https://www.bmjv.de/SharedDocs/Publikationen/DE/Broschueren/Mietrecht.pdf?__blob=publicationFile&v=9 | 200 | 12 |
| https://www.polizei-beratung.de/infos-fuer-betroffene/hasskriminalitaet/ | 503 | 18 |
| https://www.antidiskriminierungsstelle.de/ | 000 | 21 |
| https://www.hilfe-info.de/ | 200 | 6 |
| https://www.ada.nrw/ | 000 | 9 |
| https://www.anerkennung-in-deutschland.de/en/interest/finder/result?arrangement=Nein&location=6448&nationality=Drittstaat&profession=575&qualification=Drittstaaten&success=Ja&whereabouts=Ausland&zipSearch=1 | 200 | 3 |
| https://www.uni-assist.de/en/tools/info-country-by-country/details-country/country/tr/ | 200 | 3 |
| https://www.uni-assist.de/en/how-to-apply/plan-your-application/deadlines-processing-time/ | 404 | 3 |
| https://www.elster.de/eportal/start | 200 | 12 |
| https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_est_ufa_10_2025 | 200 | 6 |
| https://www.116117.de/ | 200 | 6 |
| https://www.116117.de/de/aerztlicher-bereitschaftsdienst.php | 200 | 3 |
| https://www.studierendenwerke.de/themen/beratungsangebote/soziale-beratung/sozialberatungstellen | 200 | 3 |
| https://www.studierendenwerke.de/ | 200 | 3 |
| https://www.rundfunkbeitrag.de/presse-und-aktuelles/presse/neues-sommersemester-was-studierende-und-auszubildende-jetzt-zum-rundfunkbeitrag-wissen-sollten | 200 | 3 |
| https://www.rundfunkbeitrag.de/buergerinnen-und-buerger/formulare/befreiung-oder-ermaessigung-beantragen | 200 | 3 |
| https://www.rundfunkbeitrag.de/ | 200 | 6 |
| https://ticaret.gov.tr/gumruk-islemleri/sikca-sorulan-sorular/bireysel/yolcu-beraberi-tasitlar | 200 | 9 |
| https://ypti.ticaret.gov.tr | 200 | 9 |
| https://service.berlin.de/dienstleistung/326233/ | 200 | 3 |
| https://willkommenszentrum.berlin.de/aufenthalt/blaue-karte-eu | 200 | 3 |
| https://www.nvi.gov.tr/cok-vatandaslik | 500 | 3 |
| https://www.einbuergerung.de/service.php | 200 | 2 |
| https://zab.kmk.org/de/zeugnisbewertung | 200 | 2 |
| https://zab.kmk.org/de/reglementierte-berufe | 200 | 1 |
| https://www.anerkennung-in-deutschland.de/html/de/index.php | 200 | 1 |
| https://www.faq.elster.de/elsterweb/infoseite/privatpersonen | 503 | 3 |
| https://www.elster.de/elsterweb/infoseite/belegabruf_%28privatpersonen%29?locale=de_DE | 200 | 3 |
| https://www.elster.de/elsterweb/infoseite/rechtliches | 200 | 3 |
| https://finanzamt.brandenburg.de/fa/de/steuern/steuerinformationen/grunderwerbsteuer/ | 200 | 6 |
| https://www.service.bremen.de/dienstleistungen/grunderwerbsteuer-9673 | 200 | 3 |
| https://www.revosax.sachsen.de/vorschrift/19800 | 200 | 3 |
| https://wahlergebnisse.sachsen-anhalt.de/wahlen/lt26/erg_land.html | 200 | 3 |
| https://www.baden-wuerttemberg.de/de/service/presse/pressemitteilung/pid/baden-wuerttemberg-radelt-bundesweit-auf-platz-eins | 200 | 3 |
| https://www.lfu.bayern.de/pressemitteilungen/c/2510497/60-26-fast-9000-gaerten-voller-leben | 200 | 3 |
| https://www.dlr.de/de/aktuelles/nachrichten/2026/laborstudie-mit-merkur-analogmaterial-bereitet-messungen-von-bepicolombo-vor | 200 | 3 |
| https://www.berlin.de/sen/asgiva/presse/pressemitteilungen/2026/pressemitteilung.1744352.php | 200 | 3 |
| https://www.berlin.de/sen/stadt/presse/pressemeldungen/pressemitteilung.1744951.php | 200 | 3 |
| https://www.berlin.de/ba-mitte/aktuelles/pressemitteilungen/2026/pressemitteilung.1743483.php | 200 | 3 |
| https://www.berlin.de/rbmskzl/aktuelles/pressemitteilungen/2026/pressemitteilung.1742930.php | 200 | 3 |
| https://www.berlin.de/sen/web/service/maerkte-feste/weihnachtsmaerkte/index.php/detail/11 | 200 | 3 |
| https://www.datenschutzkonferenz-online.de/media/pm/DSK_PM_112DSK_Scoring_Bonitaet_KIS.pdf | 200 | 3 |
| https://mil.brandenburg.de/mil/de/presse/detail/~27-11-2026-verkehrsfreigabe-bruecke-potsdamer-str-in-brandenburg | 200 | 3 |
| https://brandenburg.de/sixcms/detail.php?id=244824 | 200 | 3 |
| https://www.brandenburg.de/sixcms/detail.php/detail.php?gsid=brandenburg_06.c.918999.de | 200 | 3 |
| https://www.dlr.de/de/aktuelles/nachrichten/2026/euclid-legt-den-grundstein-fuer-umfangreichste-3d-karte-des-universums | 200 | 3 |
| https://digitalfunk.hessen.de/presse/zwei-einrichtungen-ueberzeugen-beim-kita-preis | 200 | 3 |
| https://frankfurt.de/de-de/aktuelle-meldung/meldungen/frankfurter-weihnachtsmarkt-eroeffnet-am-23november/ | 200 | 3 |
| https://halle.de/verwaltung-stadtrat/presseportal/nachrichten/nachricht/weihnachtsmarkt-in-halle-strassenbahnen-und-nachtbusse-werden-angepasst | 200 | 3 |
| https://www.hamburg.de/politik-und-verwaltung/behoerden/bwfg/aktuelles/pressemeldungen/desy-innovation-factory-im-innovationspark-altona-der-science-city-eroeffnet-1241766 | 200 | 3 |
| https://www.hamburg.de/politik-und-verwaltung/behoerden/senatskanzlei/aktuelles/pressemeldungen/hamburg-rotterdam-und-antwerpen-verstaerken-zusammenarbeit-im-kampf-gegen-internationale-drogenkriminalitaet-1242580 | 200 | 3 |
| https://www.hamburg.de/politik-und-verwaltung/bezirke/altona/aktuelles/pressemitteilungen/zweiter-ideenworkshop-spielplatz-kempelbarg-1242960 | 200 | 3 |
| https://www.hamburg.de/politik-und-verwaltung/behoerden/bsfb/veroeffentlichungen/pressemeldungen/schulwahl-fuer-2027-28-hamburger-schulen-starten-informations-und-anmelderunde-1241562 | 200 | 3 |
| https://digitalfunk.hessen.de/presse/drei-kultureinrichtungen-erhalten-hessischen-kulturpreis | 200 | 3 |
| https://brandenburg.de/cms/detail.php/brandenburg_06.c.919627.de | 200 | 3 |
| https://mleuv.brandenburg.de/mleuv/de/aktuelles/presseinformationen/detail/~23-11-2026-warnung_fakeshops | 200 | 3 |
| https://lbm.rlp.de/service/presse-aktuelles/detail/b-49-sanierung-zwischen-koblenz-moselweiss-und-koblenz-lay-mit-anbau-eines-neuen-rad-und-gehweges-fertiggestellt | 200 | 3 |
| https://www.stadt-koeln.de/politik-und-verwaltung/presse/mitteilungen/28790/index.html | 200 | 3 |
| https://www.stadt-koeln.de/politik-und-verwaltung/presseservice/aemter-und-stadtbezirke-14 | 200 | 3 |
| https://mobilitaet.bayern.de/med/pressemitteilungen/pressearchiv/2026/141b/index.php | 200 | 3 |
| https://www.schleswig-holstein.de/DE/landesregierung/ministerien-behoerden/I/Presse/PI/2026/mp/261124_mp_kabinett?nn=549a8fa0-66c0-4da0-9f19-70e4be245eac | 200 | 3 |
| https://www.magdeburg.de/B%C3%BCrger-Stadt/Aktuelles-Presse/Pressemeldungen/Erfolgreiche-Radlerinnen-und-Radler-des-Stadtradelns-2026-geehrt.php?FID=698.56317.1&ModID=255 | 200 | 3 |
| https://www.mainz.de/pressemeldungen/Mainz/2026/fruehere-schliessung-der-oeffentlichen-buecherei-anna-seghers-am-26.november-sowie-und-17.dezember-2026 | 200 | 3 |
| https://bi.mainz.de/si0056.php?__ksinr=4961&smcbs=2 | 000 | 3 |
| https://www.mainz.de/pressemeldungen/Mainz/2026/november/pm-unimedizin-stadtrat | 200 | 3 |
| https://www.hamburg.de/politik-und-verwaltung/behoerden/senatskanzlei/aktuelles/pressemeldungen/elektronische-wohnsitzanmeldung-1234656 | 200 | 3 |
| https://polizei.brandenburg.de/pressemeldung/falscher-polizist/5716639 | 200 | 3 |
| https://polizei.brandenburg.de/pressemeldung/betrugswelle-gestartet/5698756 | 200 | 3 |
| https://mwtek.rlp.de/presse/detail/ebling-rund-155-millionen-euro-fuer-vulkanpark-rauschermuehle-modernes-infozentrum-und-digitale-app-entstehen | 000 | 3 |
| https://rathaus.rostock.de/meldungen/416851 | 000 | 3 |
| https://rathaus.rostock.de/sixcms/media.php/rostock_01.a.4984.de/datei/Bekanntmachung%20PFB%20Rostock_3.pdf | 000 | 3 |
| https://www.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0974566b8c8 | 000 | 3 |
| https://stellenmarkt.saarbruecken.de/rathaus/presse_und_online/artikeldetail/article-6b0066edf21ee | 000 | 3 |
| https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/oberbuergermeister-nopper-begruesst-mehr-als-400-neue-deutsche-staatsbuerger-im-rathaus | 000 | 3 |
| https://www.stuttgart.de/service/aktuelle-meldungen/2026/november/verkehrshinweise-zum-stuttgarter-weihnachtsmarkt | 000 | 3 |
| https://statistik.thueringen.de/presse/pr_kurzinh.asp | 000 | 3 |
| https://www.medienservice.sachsen.de/medien/news/1101397 | 000 | 3 |
| https://www.stk.niedersachsen.de/startseite/presseinformationen/klimafreundliche-warmeversorgung-fur-schule-kita-und-krippe-niedersachsen-fordert-geothermie-projekt-in-weyhe-mit-rund-784-000-euro-255580.html | 000 | 3 |
| https://www.bibb.de/de/pressemitteilung_231455.php | 000 | 3 |
| https://www.breitbandmessung.de/ | 000 | 3 |
| https://www.polizei-beratung.de/aktuelles/detailansicht/hass-im-netz-richtig-handeln-gegen-hater/ | 503 | 3 |
| https://www.ada.nrw/tr/ | 200 | 3 |
| https://www.rundfunkbeitrag.de/buergerinnen-und-buerger/informationen | 200 | 3 |
| https://www.rundfunkbeitrag.de/zahlung | 200 | 3 |
| https://www.auswaertiges-amt.de/de/service/visa-und-aufenthalt/nationale-visa/visa-schule-studium-sprachkurs/sperrkonto | 200 | 3 |
| https://ticaret.gov.tr/data/5d4831d913b8762b40ceade8/Yabanc%C4%B1%20Plakal%C4%B1%20Kara%20Ta%C5%9F%C4%B1tlar%C4%B1%20i%C3%A7in%20Yolcu%20Rehberi_07062023.pdf | 200 | 3 |
| https://ticaret.gov.tr/data/5d4831d913b8762b40ceade8/sss-emeklilik.20.05.2025.pdf | 200 | 3 |
| https://bmp.asfinag.at/en/vignette-and-section-tolls/vignette/ | 200 | 3 |
| https://www.oesterreich.gv.at/en/themen/mobilitaet/kfz/10/Vignette-und-Maut/Vignette-fuer-Fahrzeuge-bis-3%2C5-t | 200 | 3 |
| https://evinjeta.dars.si/en | 000 | 3 |
| https://nemzetiutdij.hu/en/e-vignette/tolls/e-vignette-rates | 200 | 3 |
| https://web.bgtoll.bg/Evignette/ValidityPeriod?vignetteVehicleTypeID=1 | 200 | 3 |
| https://putevi-srbije.rs/index.php/en/kategorizacija-vozila-cenovnik-putarine-2 | 000 | 3 |
| https://www.hac.hr/en/toll | 200 | 3 |
| https://www.einbuergerung.de/ablauf.php | 000 | 9 |
| https://zab.kmk.org/en/regulated-professions | 200 | 2 |
| https://zab.kmk.org/en/statement-comparability | 200 | 1 |
| https://www.anerkennung-in-deutschland.de/html/en/index.php | 200 | 1 |
| https://www.anerkennung-in-deutschland.de/html/en/faq.php | 200 | 1 |

## Değişiklik önerisi (henüz uygulanmadı)
- 404: https://familienportal.de/familienportal/familienleistungen/kinderbetreuung yerine https://familienportal.de/familienportal/lebenslagen/ausbildung-beruf/kinderbetreuung
- Wohngeld kaynak PDF mevcut GET sonucunda 200; HTML alternatif: https://www.bmwsb.bund.de/DE/wohnen/wohngeld/wohngeldrechner/wohngeldrechner-2025_artikel.html
