# Almanya Pusulası Akademi V18 — A1–B2 pilotu (PR 2)

**Yalnızca A1-01 ve A1-02 kullanılabilir.** A1'in kalan 10 ünitesi ve A2/B1/B2 kartları müfredat planını gösterir, olmayan sayfalara bağlantı vermez. C1/C2, mevcut demo, Günlük Almanca ve diğer site sayfaları değişmemiştir. Pilot sayfalar entegrasyon aşamasına kadar noindex olarak işaretlidir.

## Yeni sayfalar
- TR: `/almanca/`, `/almanca/a1/`, `/almanca/a1/unite-01-selamlasma-ve-tanisma/`, `/almanca/a1/unite-02-alfabe-sesler-ve-heceleme/`
- EN: aynı yapı `/en/almanca/` altında.
- DE: aynı yapı `/de/almanca/` altında.

Tüm sayfalar üç dilde statik olarak oluşturulur, karşılıklı hreflang bağlantıları bulunur. İlk akademi girişinde tarayıcı dili destekleniyorsa kullanılır; kullanıcı seçimleri önceliklidir. Dil değişiminde mevcut ünite ve adım korunur. Ortak site başlığı, altbilgisi, yerel dil ve izin yönetimi kullanılır; ana navigasyona akademi bağlantısı ve sitemap entegrasyonu PR 7'ye bırakılmıştır.

## Kaynak ve içerik
`content.mjs`: üç dilli eğitim anlatımı, seviye/ünite şablonu, yeni 5'er soruluk mini test ve A1-U03-COMM gösterim etiketi. Almanca örnekler özgün dilde kalır.
`tools/build.mjs`: V15 temel ders ve V17 COMM kaynak JSON dosyalarından mevcut ses yolunu, transkripti, soru ID'lerini, seçenekleri, cevap indekslerini, kanıtları ve model yanıtları alıp statik HTML üretir. Mevcut MP3/JSON dosyaları değişmez. Yönergelerde Sie; samimi karakter konuşmalarında mevcut du korunur. Açık uçlu görevler öz değerlendirmedir. V17 refleksiyon yönergesinin Sie uyarlaması yalnızca yeni gösterim katmanındadır.

Ses kaynakları (10, kopyalanmaz):
- `audio/A1-U01-D01.mp3` … `audio/A1-U01-D04.mp3`, `audio_v14/A1-U01-COMM.mp3`
- `audio/A1-U02-D01.mp3` … `audio/A1-U02-D04.mp3`, `audio_v14/A1-U02-COMM.mp3`

## İlerleme
Altı adım: D01/D02/D03/COMM/D04/TEST. Bir adım, tüm sorular kontrol edildikten ve öğrencinin tamamla aksiyonundan sonra tamamlanır. COMM/D04'te yazılı/sözlü pratik onayı da gerekir. Sayfa ziyareti tamamlanma sayılmaz. Mevcut `AP-V16-<id>-response` ve `AP-V16-<id>-objective` değerleri okunur; yalnızca öğrencinin yeni yanıtı veya yeni değerlendirmesi ile yazılır. Eski A1 ilerlemesi ve günlük pratik bilgisi gösterilir ama farklı müfredat nedeniyle yeni ünite tamamlanmasına otomatik çevrilmez. Yeni kayıtlar `AP-V18-` alanındadır.

## Geliştirme ve test
Depo kökünde:
```sh
node almanca/tools/build.mjs
node almanca/tools/verify.mjs
node almanca-akademisi-demo/qa-v17.mjs
node scripts/validate-academy-demo.mjs
node scripts/validate-brand-lock.js
npm install --no-save --package-lock=false playwright@1.57.0
node almanca/tools/browser-test.mjs
```

Browser test sistemde kurulu Chrome kanalını kullanır; alternatif bir Chromium ikilisi için `CHROMIUM_BIN` ortam değişkenini belirleyin. Ekran görüntüsü almak için `ACADEMY_SCREENSHOTS` bir çıkış klasörü olabilir. Test sunucusu yalnızca localhost'tan çalışır ve MP3 range isteklerini destekler.

Bağımsız GitHub workflow'u `Academy V18 Pilot QA` statik denetimi, üç dilde 320/390/1366 px gerçek Chrome testini ve ekran görüntüsü artefaktlarını sağlar. QA geçmeden birleştirmeyin. Ana siteye yeni bağlantı, eski URL yönlendirmeleri ve üretim yayınlaması bu PR'ın kapsamı dışındadır.
