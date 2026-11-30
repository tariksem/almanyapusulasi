// Data-driven, static reference unit. No authoring logic tied to lesson text.
import {normalizeReference} from './schema.mjs';
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const L=(tr,en,de)=>({tr,en,de});
const t=(v,l)=>typeof v==='string'?v:v?.[l]??'';
const words={
 guide:L('Ders rotası','Learning path','Lernpfad'),example:L('Önce örnek','Start with an example','Zuerst ein Beispiel'),pattern:L('Örüntüyü fark edin','Notice the pattern','Das Muster erkennen'),explain:L('Açıklama','Explanation','Erklärung'),why:L('Neden böyle?','Why this form?','Warum so?'),pit:L('Türkçe konuşanın tuzakları','Common pitfalls for Turkish speakers','Typische Fehler türkischsprachiger Lernender'),culture:L('Kültür notu','Cultural note','Kulturnotiz'),pron:L('Telaffuz: dinle ve sesli söyle','Pronunciation: listen and repeat aloud','Aussprache: hören und laut nachsprechen'),vocab:L('Kelime ve ifadeler','Words and phrases','Wörter und Wendungen'),practice:L('Adım adım alıştırmalar','Step-by-step practice','Schrittweise Übungen'),checklist:L('Yapabilir miyim?','Can I do it?','Kann ich das?'),audio:L('Dinleme','Listening','Hören'),transcript:L('Transkript ve çeviri','Transcript and translation','Transkript und Übersetzung'),tts:L('Yapay ses • nöral TTS; yeni kayıtlarda roller tek sesle okunur.','Synthetic voice • neural TTS; new recordings read roles with one voice.','Künstliche Stimme • neuronales TTS; neue Aufnahmen lesen Rollen mit einer Stimme.'),speed:L('Hız','Speed','Tempo'),replay:L('Baştan dinle','Replay','Erneut hören'),download:L('İndir','Download','Herunterladen'),check:L('Yanıtı kontrol et','Check answer','Antwort prüfen'),correct:L('Doğru!','Correct!','Richtig!'),wrong:L('Tekrar deneyin.','Try again.','Versuchen Sie es erneut.'),answer:L('Örnek yanıt','Model answer','Musterantwort'),draft:L('Taslağınız (yalnızca cihazınızda)','Your draft (on this device only)','Ihr Entwurf (nur auf diesem Gerät)'),self:L('Yüksek sesle söyledim / yazdım ve ölçütlerle karşılaştırdım.','I said it aloud / wrote it and compared the criteria.','Ich habe laut gesprochen / geschrieben und die Kriterien geprüft.'),reset:L('Sıfırla','Reset','Zurücksetzen'),finish:L('Tamamla','Complete','Abschließen'),next:L('Sonraki adım','Next step','Nächster Schritt'),prev:L('Önceki adım','Previous step','Vorheriger Schritt'),test:L('Ünite testi','Unit test','Einheitstest'),reviewHelp:L('Ünite tamamlandıktan sonra her tekrarın tarihi hesaplanır. Bu cihazda saklanır; bildirim veya hesap yoktur. Daha önce de pratik yapabilirsiniz.','Review dates are calculated after unit completion. Stored on this device; no notifications or account. Practise earlier if desired.','Termine werden nach Abschluss berechnet. Nur auf diesem Gerät; keine Benachrichtigungen, kein Konto. Früheres Üben ist möglich.'),error:L('Hata defterim','My error notebook','Mein Fehlerheft'),empty:L('Henüz yanlış yanıt yok.','No incorrect answers yet.','Noch keine falschen Antworten.'),mastered:L('Düzeltildi','Corrected','Korrigiert'),retry:L('Tekrar çalış','Review again','Nochmals üben'),progress:L('Ünite ilerlemesi','Unit progress','Fortschritt'),privacy:L('Yanıtlar, taslaklar ve ilerleme bu tarayıcıda yerel olarak tutulur. Gerçek kişisel bilgilerinizi yazmanız gerekmez.','Answers, drafts and progress stay in this browser. Do not enter real personal data.','Antworten, Entwürfe und Fortschritt bleiben in diesem Browser. Geben Sie keine echten persönlichen Daten ein.'),done:L('Tamamlandı.','Completed.','Abgeschlossen.'),reviewWait:L('Ünite tamamlandığında tarih belirlenecek.','Date set after unit completion.','Termin nach Abschluss.'),due:L('Tekrar tarihi','Review date','Wiederholungstermin'),reviewEarly:L('Erken pratik kaydedildi; planlanan gün tekrar edin.','Early practice saved; repeat on the scheduled day.','Frühes Üben gespeichert; am Termin wiederholen.'),missing:L('Önce bir yanıt girin.','Enter an answer first.','Geben Sie zuerst eine Antwort ein.'),audioFail:L('Ses yüklenemedi. Yeniden deneyin veya indirin.','Audio could not load. Retry or download.','Audio konnte nicht geladen werden. Erneut versuchen oder herunterladen.'),legacy:L('Önceki pilot ilerlemeniz saklandı; yeni şablon ayrı ilerler.','Your earlier pilot progress is preserved; this template tracks separately.','Ihr bisheriger Pilotfortschritt bleibt erhalten; diese Vorlage zählt separat.'),min:L('dk','min','Min.'),nojs:L('JavaScript kapalı. Metinler ve sesler kullanılabilir; otomatik değerlendirme ve ilerleme için etkinleştirin.','JavaScript is disabled. Text and audio remain available; enable it for evaluation and progress.','JavaScript ist deaktiviert. Texte und Audio bleiben verfügbar; für Auswertung und Fortschritt aktivieren.'),project:L('Proje','Project','Projekt'),audioLink:L('İlgili ses kaydına git','Go to the recording','Zur Aufnahme'),reviewFinish:L('Tekrarı kaydet','Save review','Wiederholung speichern'),grammarLabel:L('Dilbilgisi haritası','Grammar map','Grammatikübersicht'),read:L('Çeviri','Translation','Übersetzung'),saved:L('Cihazınızda kaydedildi.','Saved on this device.','Auf Ihrem Gerät gespeichert.'),notSaved:L('Yerel kayıt kullanılamıyor; sayfa kapanırsa ilerleme kaybolabilir.','Local storage is unavailable; progress may be lost when closing.','Lokales Speichern nicht verfügbar; Fortschritt kann verloren gehen.')
};
const asJson=v=>JSON.stringify(v).replace(/</g,'\\u003c');
const openTypes=new Set(['role','free']);
export function renderReference(input,l){
 const data=normalizeReference(input);
 const stepList=data.steps, ids=stepList.map(s=>s.id), total=data.completionSteps.length;
 const lessonById=new Map(data.lessons.map(x=>[x.id,x]));
 const fullBlocks=x=>x.blocks?.length&&x.blocks.flatMap(b=>b.exerciseIds).join('|')===x.exercises.map(q=>q.id).join('|');
 const design=data.lessons.some(fullBlocks);
 const lessonSteps=stepList.filter(s=>s.type==='lesson');
 const typeId=kind=>stepList.find(s=>s.type===kind)?.id;
 const duration=data.estimatedHours.min===data.estimatedHours.max?String(data.estimatedHours.max):data.estimatedHours.min+'–'+data.estimatedHours.max;
 const level=data.level,number=data.number;
 const root=(l==='tr'?'/':'/'+l+'/')+'almanca/';
 const allWords={...words,
  testHelp:L(data.test.length+' soru. Başarı ölçütü en az '+data.testPass+' doğru. Yanıtları kontrol edin; gerektiğinde düzeltip yeniden deneyin.',data.test.length+' questions. Pass with at least '+data.testPass+' correct. Check, revise and retry.',data.test.length+' Fragen. Bestanden ab '+data.testPass+' richtigen Antworten. Prüfen und ggf. verbessern.'),
  needTest:L('Tüm soruları yanıtlayıp en az '+data.testPass+' doğruya ulaşın.','Answer all questions and reach at least '+data.testPass+' correct.','Beantworten Sie alle Fragen und erreichen Sie mindestens '+data.testPass+' richtige Antworten.'),
  review:L(data.reviews.map(r=>r.day).join(' / ')+' gün tekrar',data.reviews.map(r=>r.day).join(' / ')+' day review','Wiederholung nach '+data.reviews.map(r=>r.day).join(' / ')+' Tagen'),
  grammar:L(data.grammarTopics.length+' dilbilgisi başlığı',data.grammarTopics.length+' grammar topics',data.grammarTopics.length+' Grammatikthemen')
 };
 Object.assign(allWords,{
  first:L('İlk deneme','First attempt','Erster Versuch'),correction:L('Düzeltme denemesi','Correction attempt','Korrekturversuch'),firstUnknown:L('Eski kayıtta ilk deneme bilgisi yok. Önceki ilerleme korundu.','The earlier record has no first-attempt score. Your progress is preserved.','Im früheren Speicher fehlt das Erstergebnis. Ihr Fortschritt bleibt erhalten.'),
  firstPending:L('İlk deneme henüz ölçülmedi.','First attempt not measured yet.','Erster Versuch noch nicht gemessen.'),
  recommend:L('Kısa tekrar önerilir.','A short review is recommended.','Eine kurze Wiederholung wird empfohlen.'),
  notCounted:L('Öz değerlendirme puana dahil değildir.','Self-assessment is not scored.','Selbsteinschätzung zählt nicht zur Punktzahl.'),
  coverage:L('ölçülen nesnel yanıt','measured objective answers','gemessene objektive Antworten'),
  submit:L('Testi gönder','Submit test','Test abgeben'),correctAgain:L('Düzeltme denemesi başlat','Start a correction attempt','Korrekturversuch starten'),
  passed:L('İlk deneme: başarı ölçütü karşılandı.','First attempt: pass threshold met.','Erster Versuch: bestanden.'),
  notPassed:L('İlk deneme: başarı ölçütü karşılanmadı (geçmedi).','First attempt: pass threshold not met.','Erster Versuch: nicht bestanden.'),
  testHelp:L(data.test.length+' soru. İlk gönderim en az '+data.testPass+' doğruyla başarılıdır. Açıklamalar gönderimden sonra görünür. Düzeltme ilk puanı değiştirmez; ilerlemeniz engellenmez.',data.test.length+' questions. The first submission passes with '+data.testPass+' correct. Feedback appears after submission. Corrections do not change the first score or block progress.',data.test.length+' Fragen. Der erste Versuch gilt ab '+data.testPass+' richtigen Antworten als bestanden. Rückmeldung erst nach Abgabe. Korrekturen ändern die erste Punktzahl nicht; der Fortschritt bleibt möglich.'),
  needTest:L('Göndermeden önce tüm soruları yanıtlayın.','Answer every question before submitting.','Beantworten Sie vor der Abgabe alle Fragen.'),
  reviewHelp:L('Tekrar tarihleri cihazınızda, ünite tamamlandığında belirlenir. Erken pratik ile planlı tekrar ayrı kaydedilir. Planlı gün yeni cevaplar gerekir.','Review dates are set on this device after unit completion. Early practice and scheduled reviews are recorded separately. On the scheduled day, answer anew.','Termine werden nach Abschluss auf diesem Gerät berechnet. Frühes Üben und planmäßige Wiederholung werden getrennt gespeichert. Am Termin antworten Sie neu.'),
  reviewStart:L('Yeni deneme başlat','Start new attempt','Neuen Versuch starten'),early:L('Erken pratik','Early practice','Frühes Üben'),scheduled:L('Planlı tekrar','Scheduled review','Planmäßige Wiederholung'),extraPractice:L('Ek pratik','Extra practice','Zusätzliches Üben'),
  reviewFresh:L('Yeni deneme: önceki cevaplar onaylanmaz.','New attempt: earlier answers are not confirmed.','Neuer Versuch: frühere Antworten werden nicht bestätigt.'),
  reviewHistory:L('Deneme geçmişi','Attempt history','Versuchsverlauf'),priority:L('Hata defterine göre öncelikli tekrar','Priority review based on your error notebook','Vorrangige Wiederholung nach Ihrem Fehlerheft'),
  priorityHint:L('Önce bu konuları gözden geçirin; soruların sırası değişmez.','Review these topics first; question order stays unchanged.','Wiederholen Sie zuerst diese Themen; die Fragenreihenfolge bleibt gleich.'),
  storageConflict:L('Başka bir sekmede kayıt değişti. Bu sekme eski kaydın üzerine yazmayacak. Devam etmeden önce sayfayı yenileyin.','Another tab changed your record. This tab will not overwrite it. Reload before continuing.','Ein anderer Tab hat den Speicher geändert. Dieser Tab überschreibt ihn nicht. Laden Sie die Seite neu.'),
 });
 if(design)Object.assign(allWords,{
  lesson:L('Ders','Lesson','Lektion'),
  aboutUnit:L('Ünite hakkında','About this unit','Über die Einheit'),
  aboutLesson:L('Dersin hedefi','Lesson goal','Lernziel'),
  blockList:L('Dersin blokları','Lesson blocks','Lernblöcke')
 });
 const errorTags={
  greeting:L('Selamlaşma ve veda','Greetings and farewells','Begrüßung und Abschied'),
  formal:L('Resmî hitap','Formal address','Höfliche Anrede'),name:L('Tanışma ve ad','Introduction and name','Vorstellung und Name'),
  'verb-form':L('Fiil biçimi (sein/heißen vb.)','Verb form (sein/heißen etc.)','Verbform (sein/heißen usw.)'),
  'origin-location':L('Köken ve yer (aus/in)','Origin and location (aus/in)','Herkunft und Ort (aus/in)'),
  article:L('Ülke adı ve artikel','Country name and article','Ländername und Artikel'),
  language:L('Dil ifadeleri','Language phrases','Sprachausdrücke'),repair:L('Anlaşma ve rica','Clarification and requests','Verständigung und Bitten'),
  form:L('Form bilgileri','Form details','Formularangaben'),email:L('E-posta','Email','E-Mail'),
  general:L('Diğer','Other','Sonstiges')
 };
 const label=(k,l)=>e(t(allWords[k],l));
 const stepTitle=s=>s.title??(s.type==='lesson'?lessonById.get(s.id).title:s.type==='project'?data.project.title:allWords[s.type==='errors'?'error':s.type]);
 const completionMessages=Object.fromEntries(stepList.filter(s=>s.type==='lesson'||s.type==='project').map(s=>{
  const count=s.type==='lesson'?lessonById.get(s.id).checklist.length:data.project.criteria.length;
  const n=count===3?['üç','three','drei']:[count,count,count];
  return [s.id,t(s.type==='lesson'?L('Tüm alıştırmaları kontrol edin ve '+n[0]+' kutuyu işaretleyin.','Check every exercise and tick all '+n[1]+' items.','Prüfen Sie alle Übungen und markieren Sie die '+n[2]+' Punkte.'):L('Taslağı hazırlayın ve '+n[0]+' ölçütü işaretleyin.','Prepare the draft and tick all '+n[1]+' criteria.','Erstellen Sie den Entwurf und markieren Sie die '+n[2]+' Kriterien.'),l)];
 }));
 const a=new Map(data.audio.map(x=>[x.id,x]));
 const owner=new Map(data.lessons.flatMap(x=>x.audio.map(id=>[id,x.id])));
 const tr=(v)=>e(t(v,l));
 // Optional pronunciation aid. Turkish hints never enter the exam model.
 const readingMap=l==='tr'?data.turkishReadings:undefined;
 const showByDefault=level==='A1';
 const pronGuide=root+'telaffuz/';
 const guideLabel=tr(L('Telaffuz rehberi','Pronunciation guide','Aussprachehilfe'));
 const guideLink=`<a class="ref-pron-guide-link" href="${pronGuide}">${guideLabel} →</a>`;
 const germanLabel=v=>typeof v==='string'?v:v?.de;
 const reading=v=>{
  const key=germanLabel(v);
  if(!readingMap||!Object.hasOwn(readingMap,key))return '';
  const text=e(readingMap[key]).replace(/\(ch([₁₂])\)/g,(_,n)=>`<a class="ref-sound-marker" href="${pronGuide}#ch${n==='₁'?'1':'2'}" aria-label="CH${n}: ses açıklaması">ch${n}</a>`);
  return `<span class="ref-tr-reading" data-tr-reading${showByDefault?'':' hidden'} lang="tr"><span class="ref-reading-label">≈ </span>${text}</span>`;
 };
 const readingTools=x=>(data.turkishReadings||design)?`<div class="ref-pronunciation-tools">${reading(x.firstWin)}<div class="ref-pronunciation-controls">${readingMap?`<label data-pronunciation-control hidden><input type="checkbox" data-pronunciation-toggle data-default="${showByDefault?'on':'off'}"${showByDefault?' checked':''}> Türkçe okunuşları göster</label>`:''}${guideLink}</div>${readingMap?'<p class="ref-pronunciation-caption" data-tr-reading'+(showByDefault?'':' hidden')+'>Yaklaşık okunuş — gerçek Almanca sesin yerine geçmez.</p>':''}</div>`:'';
 const btn=(k,attr='')=>`<button type="button" class="button button-outline" ${attr}>${label(k,l)}</button>`;
 const audioLink=id=>`<a class="ref-audio-link" href="#audio-${e(id)}" data-ref-audio="${e(id)}" data-ref-target="${e(owner.get(id))}">${label('audioLink',l)}: ${tr(a.get(id).title)}</a>`;
 function translation(item){return l==='de'?'':`<details><summary>${label('read',l)}</summary><p class="ref-text">${e(item[l])}</p></details>`}
 function audio(id){const item=a.get(id);return `<article class="ref-audio" id="audio-${e(id)}" data-ref-audio-panel><h4>${tr(item.title)} <small>${Math.round(item.seconds)} s</small></h4><audio controls preload="none" src="${e(item.src)}" aria-label="${tr(item.title)}"></audio><div class="ref-audio-controls"><label>${label('speed',l)} <select data-rate><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.15">1.15×</option></select></label>${btn('replay','data-replay')}<a href="${e(item.src)}" download>${label('download',l)}</a></div><p data-audio-error hidden role="status">${label('audioFail',l)}</p><p class="ref-small">${label('tts',l)}</p><details><summary>${label('transcript',l)}</summary><p lang="de" class="ref-text">${e(item.de)}</p>${translation(item)}</details></article>`}
 function checkboxes(id,items){return `<div class="ref-checklist">${items.map((x,i)=>`<label><input type="checkbox" data-ref-check="${id}-c${i}"> <span>${tr(x)}</span></label>`).join('')}</div>`}
 function exercise(x,n,mode='practice'){
   const id=e(x.id), options=x.options||[];
   const optionId=i=>x.optionIds?` data-option-id="${e(x.optionIds[i])}"`:'';
   const standard=['choice','match','dialogue','truefalse'].includes(x.type);
   let control;
   if(standard)control=`<div class="ref-options">${options.map((o,i)=>`<label><input type="radio" name="${id}" value="${i}"${optionId(i)}><span${typeof o==='string'?' lang="de"':''}>${tr(o)}</span></label>`).join('')}</div>`;
   else if(x.type==='pairs')control=`<div class="ref-pairs">${x.pairs.map((pair,i)=>`<label><span>${tr(pair)}</span><select data-pair="${i}" aria-label="${tr(pair)}"><option value="">—</option>${options.map((o,j)=>`<option value="${j}"${optionId(j)}>${tr(o)}</option>`).join('')}</select></label>`).join('')}</div>`;
   else if(x.type==='order')control=`<div class="ref-order" data-order><div class="ref-chips">${options.map((o,i)=>`<button class="ref-chip" type="button" data-token="${i}"${optionId(i)} lang="de">${e(o)}</button>`).join('')}</div><output data-order-output lang="de" aria-live="polite"></output>${btn('reset','data-reset-order')}</div>`;
   else if(openTypes.has(x.type))control=`<label for="${id}-draft">${label('draft',l)}</label><textarea id="${id}-draft" data-ex-input rows="4" lang="de"></textarea><details><summary>${label('answer',l)}</summary><p lang="de" class="ref-text">${e(x.model)}</p><ul>${x.criteria.map(c=>`<li>${tr(c)}</li>`).join('')}</ul></details><label class="ref-self"><input type="checkbox" data-self> ${label('self',l)}</label>`;
   else control=`<input class="ref-input" type="text" data-ex-input aria-label="${tr(x.prompt)}" lang="de" autocomplete="off" spellcheck="false">`;
   return `<fieldset class="ref-question" id="${id}" data-ex="${id}" data-type="${e(x.type)}"><legend><span class="ref-number">${n}</span> ${tr(x.prompt)}</legend>${x.audio?audioLink(x.audio):''}${control}${openTypes.has(x.type)||mode==='exam'?'':btn('check','data-check-answer')}<p class="ref-feedback" data-feedback hidden role="status"></p></fieldset>`;
 }
 function exercises(list,mode){return list.map((x,i)=>exercise(x,i+1,mode)).join('')}
 const nav=stepList.map((step,i)=>`<li><a href="#${step.id}" data-ref-step="${step.id}"><span class="ref-nav-index">${data.completionSteps.includes(step.id)?String(i+1).padStart(2,'0'):'•'}</span><span>${tr(stepTitle(step))}</span><span data-ref-tick aria-hidden="true"></span>${design?'<span class="ref-visually-hidden" data-ref-completion></span>':''}</a></li>`).join('');
 const next=(i)=>`<nav class="ref-next">${i>0?`<a class="button button-outline" href="#${ids[i-1]}">${label('prev',l)}</a>`:''}${i<ids.length-1?`<a class="button button-primary" href="#${ids[i+1]}">${label('next',l)} →</a>`:''}</nav>`;
 const finish=(id)=>`<div class="finish-row">${btn(data.steps.find(s=>s.id===id)?.type==='test'?'submit':'finish',`data-finish="${id}"`)}<output role="status" data-finish-status></output></div>${data.steps.find(s=>s.id===id)?.type==='lesson'?'<div class="ref-assessment" data-lesson-result role="status"></div>':''}`;
 const heading=(id,title,num)=>`<div class="ref-section-head"><span class="eyebrow">${num}</span><h2 tabindex="-1" id="heading-${id}">${tr(title)}</h2></div>`;
 const requiredHeading=(s,minutes)=>level+' · '+(data.completionSteps.indexOf(s.id)+1)+' / '+total+' · '+minutes+' '+label('min',l);
 const extraNote=(title,value)=>value?`<aside class="ref-note"><h3>${tr(title)}</h3><p>${tr(value)}</p></aside>`:'';
 const blocks=x=>x.blocks?.map(b=>`<section class="ref-note" aria-labelledby="block-${e(x.id)}-${e(b.id)}"><h3 id="block-${e(x.id)}-${e(b.id)}">${tr(b.goal)} · ${b.minutes} ${label('min',l)}</h3><ul>${b.vocab.map(v=>`<li>${tr(v)}${reading(v)}</li>`).join('')}</ul><p>${tr(b.example)}</p><p>${tr(b.rule)}</p><ul>${b.exerciseIds.map(id=>`<li><a href="#${e(id)}">${tr(x.exercises.find(q=>q.id===id).prompt)}</a></li>`).join('')}</ul></section>`).join('')??'';
 // Complete authored blocks are the primary lesson flow. Partial v2 block
 // annotations still use the original view; blockless lessons are byte-identical.
 const blockId=(x,b)=>'block-'+x.id+'-'+b.id;
 const labelsBlock={
  recall:L('Kısaca hatırlayın','Quick recall','Kurz wiederholen'),
  start:L('İlk 2 dakika','First 2 minutes','Die ersten 2 Minuten'),
  startHelp:L('Okuyun ve iki kez sesli söyleyin. Kusursuz olması gerekmiyor.','Read and say it aloud twice. It does not need to be perfect.','Lesen Sie und sprechen Sie zweimal laut. Es muss nicht perfekt sein.'),
  block:L('Blok','Block','Block'),position:L('Ders içindeki konum','Position in lesson','Position in der Lektion'),
  next:L('Sonraki blok','Next block','Nächster Block'),prev:L('Önceki blok','Previous block','Vorheriger Block'),
  pattern:L('Kalıbı kullanın','Use the phrase','Die Wendung anwenden'),
  focus:L('Bu blokta','In this block','In diesem Block'),
  rule:L('Tek küçük kural','One small rule','Eine kleine Regel'),
  listen:L('Mevcut kaydı dinleyin / metni açın','Listen / open transcript','Hören / Text öffnen'),
  reference:L('Başvuru listesi (ezber zorunlu değil)','Reference list (no memorization required)','Nachschlageliste (kein Auswendiglernen)'),
  details:L('Dersin başvuru notları','Lesson reference notes','Nachschlagen zur Lektion'),
  integration:L('Bütünleyici görev','Integration task','Integrationsaufgabe'),
  self:L('Kendi kendinizi kontrol edin; bu görev otomatik puanlanmaz.','Check yourself; this task is not automatically graded.','Prüfen Sie sich selbst; diese Aufgabe wird nicht automatisch bewertet.'),
  toTask:L('Bütünleyici göreve geç','Go to integration task','Zur Integrationsaufgabe')
 };
 const bl=k=>tr(labelsBlock[k]);
 const extraReading=y=>`<div class="ref-example"><h4>${tr(y.title)}</h4><p lang="de" class="ref-text">${e(y.de)}</p>${translation(y)}</div>`;
 const vocabGrid=vocab=>`<dl class="ref-vocab">${vocab.map(v=>`<div><dt lang="de">${e(v.de)}</dt><dd>${l==='de'?e(v.example||''):e(v[l])+(v.example?` <small lang="de">${e(v.example)}</small>`:'')}${reading(v.de)}</dd></div>`).join('')}</dl>`;
 // Assets are local, allowlisted by the schema's safe basename; missing alt
 // indicates decoration, so the phrase remains the accessible teaching content.
 const illustration=art=>art?`<img class="ref-illustration" src="/almanca/reference/illustrations/${e(art.asset)}.svg" width="240" height="144" loading="lazy" decoding="async" alt="${art.alt?tr(art.alt):''}"${art.alt?'':' aria-hidden="true"'}>`:'';
 const illustrated=(className,copy,art)=>`<div class="${className}${art?' ref-illustrated':''}">${art?`<div class="ref-illustration-copy">${copy}</div>${illustration(art)}`:copy}</div>`;
 const integrationId=x=>'integration-'+x.id;
 const referenceId=x=>'reference-'+x.id;
 function structuredLesson(s,i,x){
  const blocks=x.blocks, total=blocks.length, assignedExtras=new Set(blocks.flatMap(b=>b.extraIndices??[])), lookupWords=new Set((x.referenceGroups??[]).flatMap(g=>g.words));
  const audioAssigned=blocks.some(b=>b.audioIds!==undefined);
  const qById=new Map(x.exercises.map((q,i)=>[q.id,{q,n:i+1}]));
  const firstWin=x.firstWin?`<aside class="ref-first-win${x.firstWinIllustration?' ref-illustrated':''}"><div class="ref-illustration-copy"><h3>${bl('start')}</h3><p class="ref-win-phrase"${typeof x.firstWin==='string'?' lang="de"':''}>${tr(x.firstWin)}</p>${x.firstWinMeaning?`<p class="ref-win-meaning">${tr(x.firstWinMeaning)}</p>`:''}</div>${illustration(x.firstWinIllustration)}<p class="ref-win-instruction">${bl('startHelp')}</p></aside>`:'';
  const recall=x.recall?.length?`<details class="ref-recall" open><summary>${bl('recall')}</summary><ul>${x.recall.map(v=>`<li>${tr(v)}</li>`).join('')}</ul></details>`:'';
  const lessonNumber=lessonSteps.findIndex(y=>y.id===s.id)+1;
  const progress=`<div class="ref-block-nav"><p><strong>${label('lesson',l)} ${lessonNumber}/${lessonSteps.length} · ${bl('block')}</strong> <span data-block-position>1 / ${total}</span></p><progress data-block-progress value="1" max="${total}" aria-label="${bl('position')}"></progress></div>`;
  const blockLinks=`<details class="ref-block-list"><summary>${label('blockList',l)}</summary><nav aria-label="${bl('position')}"><ol>${blocks.map((b,j)=>`<li><a href="#${blockId(x,b)}" data-block-link="${blockId(x,b)}"${j===0?' aria-current="location"':''}>${j+1}. ${tr(b.title??b.goal)}</a></li>`).join('')}</ol></nav></details>`;
  const groups=x.referenceGroups?.length?`<details class="ref-lookup" id="${referenceId(x)}" data-ref-anchor><summary>${bl('reference')}</summary>${x.referenceNote?`<p>${tr(x.referenceNote)}</p>`:''}${x.referenceGroups.map(g=>`<h4>${tr(g.title)}</h4>${vocabGrid(g.words.map(w=>x.vocab.find(v=>v.de===w))) }`).join('')}</details>`:'';
  const notes=`<details class="ref-lesson-notes"><summary>${bl('details')}</summary>
   ${(x.extra??[]).map((y,n)=>assignedExtras.has(n)?'':extraReading(y)).join('')}
   <h3>${label('pattern',l)}</h3><div class="ref-table-wrap"><table class="grammar-table"><tbody>${x.pattern.map((row,n)=>`<tr>${row.map((v,j)=>`<${j===0||(!n&&row[0]==='')?'th':'td'} lang="de">${e(v)}</${j===0||(!n&&row[0]==='')?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div><h3>${label('explain',l)}</h3><p>${tr(x.explanation)}</p>
   ${[['why',x.why],['pit',x.pitfalls],['culture',x.culture]].map(([k,v])=>`<aside class="ref-note ref-${k}"><h4>${label(k,l)}</h4><p>${tr(v)}</p></aside>`).join('')}
   ${x.pronunciation?`<div class="ref-note"><h4>${label('pron',l)}</h4><p lang="de" class="ref-pron-words">${x.pronunciation.words.map(e).join(' · ')}</p><p>${tr(x.pronunciation.note)}</p>${x.pronunciation.audio?audioLink(x.pronunciation.audio):''}</div>`:''}
   ${x.vocab.filter(v=>!lookupWords.has(v.de)).length?`<h3>${label('vocab',l)}</h3>${vocabGrid(x.vocab.filter(v=>!lookupWords.has(v.de))) }`:''}
  </details>`;
  const cards=blocks.map((b,j)=>{
   const id=blockId(x,b), audioIds=audioAssigned?(b.audioIds??[]):j===0?x.audio:[];
   const vocab=b.vocab.length?`<h4>${bl('focus')}</h4><ul class="ref-block-vocab">${b.vocab.map(v=>`<li${l==='de'||typeof v==='string'?' lang="de"':''}>${tr(v)}${reading(v)}</li>`).join('')}</ul>`:'';
   return `<section class="ref-learning-block" data-ref-block data-block-number="${j+1}" id="${id}" aria-labelledby="${id}-title" tabindex="-1">
    <div class="ref-block-kicker"><span>${bl('block')} ${j+1} / ${total}</span><span>${b.minutes} ${label('min',l)}</span></div>
    <h3 id="${id}-title">${tr(b.title??b.goal)}</h3><p class="ref-block-goal">${tr(b.goal)}</p>
    <h4>${bl('pattern')}</h4>${illustrated('ref-block-example',`<p class="ref-text"${typeof b.example==='string'?' lang="de"':''}>${tr(b.example)}</p>${b.exampleMeaning?`<p>${tr(b.exampleMeaning)}</p>`:''}`,b.illustration)}
    ${vocab}
    ${audioIds.length?`<details class="ref-block-listen"><summary>${bl('listen')}</summary>${audioIds.map(audio).join('')}</details>`:''}
    ${(b.extraIndices??[]).map(n=>extraReading(x.extra[n])).join('')}
    <aside class="ref-note"><h4>${bl('rule')}</h4><p>${tr(b.rule)}</p></aside>
    ${groups&&j>=total-2?`<a class="ref-audio-link" href="#${referenceId(x)}">${bl('reference')}</a>`:''}
    ${b.exerciseIds.length?`<h4>${label('practice',l)}</h4>${b.exerciseIds.map(id=>{const {q,n}=qById.get(id);return exercise(q,n)}).join('')}`:''}
    <nav class="ref-block-actions" aria-label="${bl('position')}">${j>0?`<a class="button button-outline" href="#${blockId(x,blocks[j-1])}">${bl('prev')}</a>`:''}<a class="button button-primary" href="#${j+1<total?blockId(x,blocks[j+1]):integrationId(x)}">${bl(j+1<total?'next':'toTask')} →</a></nav>
   </section>`;
  }).join('');
  return `<section class="ref-section ref-structured-lesson" id="${x.id}" data-ref-panel="${x.id}" aria-labelledby="heading-${x.id}">
   ${heading(x.id,stepTitle(s),level+' · '+(stepList.filter(y=>y.type==='lesson').findIndex(y=>y.id===s.id)+1)+' / '+data.lessons.length+' · '+x.minutes+' '+label('min',l))}
   ${progress}${firstWin}${readingTools(x)}
   <details class="ref-lesson-goal"><summary>${label('aboutLesson',l)}</summary><p class="ref-lesson-meta ref-small">${x.minutes} ${label('min',l)}</p><p class="ref-goal">${tr(x.goal)}</p></details>
   ${recall}${blockLinks}${cards}${groups}${notes}
   <section class="ref-integration" id="${integrationId(x)}" data-ref-anchor tabindex="-1" aria-labelledby="${integrationId(x)}-title"><h3 id="${integrationId(x)}-title">${bl('integration')}</h3>${x.integrationTask?`<p>${tr(x.integrationTask)}</p>`:''}<p class="ref-small">${bl('self')}</p>
   <h4>${label('checklist',l)}</h4>${checkboxes(x.id,x.checklist)}${finish(x.id)}${next(i)}</section>
  </section>`;
 }
 const lessonSection=(s,i)=>{const x=lessonById.get(s.id);if(fullBlocks(x))return structuredLesson(s,i,x);return `<section class="ref-section" id="${x.id}" data-ref-panel="${x.id}" aria-labelledby="heading-${x.id}">
 ${heading(x.id,stepTitle(s),level+' · '+(stepList.filter(s=>s.type==='lesson').findIndex(y=>y.id===s.id)+1)+' / '+data.lessons.length+' · '+x.minutes+' '+label('min',l))}
 <p class="ref-goal">${tr(x.goal)}</p>
 ${extraNote(L('İlk adım','First win','Erster Erfolg'),x.firstWin)}${readingTools(x)}${x.recall?.length?`<aside class="ref-note"><h3>${tr(L('Hatırlayın','Recall','Wiederholen'))}</h3><ul>${x.recall.map(v=>`<li>${tr(v)}</li>`).join('')}</ul></aside>`:''}${x.example?`<h3>${label('example',l)}</h3><div class="ref-example"><p lang="de" class="ref-text">${e(a.get(x.example).de)}</p>${translation(a.get(x.example))}</div>`:''}
 ${(x.extra??[]).map(y=>`<div class="ref-example"><h4>${tr(y.title)}</h4><p lang="de" class="ref-text">${e(y.de)}</p>${translation(y)}</div>`).join('')}
 <h3>${label('pattern',l)}</h3><div class="ref-table-wrap"><table class="grammar-table"><tbody>${x.pattern.map((row,n)=>`<tr>${row.map((v,j)=>`<${j===0||(!n&&row[0]==='')?'th':'td'} lang="de">${e(v)}</${j===0||(!n&&row[0]==='')?'th':'td'}>`).join('')}</tr>`).join('')}</tbody></table></div><h3>${label('explain',l)}</h3><p>${tr(x.explanation)}</p>
 ${[['why',x.why],['pit',x.pitfalls],['culture',x.culture]].map(([k,v])=>`<aside class="ref-note ref-${k}"><h4>${label(k,l)}</h4><p>${tr(v)}</p></aside>`).join('')}
 ${x.pronunciation?`<div class="ref-note"><h4>${label('pron',l)}</h4><p lang="de" class="ref-pron-words">${x.pronunciation.words.map(e).join(' · ')}</p><p>${tr(x.pronunciation.note)}</p>${x.pronunciation.audio?audioLink(x.pronunciation.audio):''}</div>`:''}
 ${x.vocab.length?`<h3>${label('vocab',l)} · ${x.vocab.length}</h3><dl class="ref-vocab">${x.vocab.map(v=>`<div><dt lang="de">${e(v.de)}</dt><dd>${l==='de'?e(v.example||''):e(v[l])+(v.example?` <small lang="de">${e(v.example)}</small>`:'')}${reading(v.de)}</dd></div>`).join('')}</dl>`:''}
 ${x.audio.length?`<h3>${label('audio',l)}</h3>${x.audio.map(audio).join('')}`:''}
 ${blocks(x)}<h3>${label('practice',l)} · ${x.exercises.length}</h3>${exercises(x.exercises)}${extraNote(L('Bütünleyici görev','Integration task','Integrationsaufgabe'),x.integrationTask)}
 <h3>${label('checklist',l)}</h3>${checkboxes(x.id,x.checklist)}${finish(x.id)}${next(i)}
 </section>`;};
 const projectSection=(s,i)=>`<section class="ref-section" id="${s.id}" data-ref-panel="${s.id}" aria-labelledby="heading-${s.id}">${heading(s.id,stepTitle(s),requiredHeading(s,s.minutes))}<p>${tr(data.project.prompt)}</p><label for="ref-project">${label('draft',l)}</label><textarea id="ref-project" data-project-draft rows="7" lang="de"></textarea><details><summary>${label('answer',l)}</summary><p lang="de" class="ref-text">${e(data.project.model)}</p></details><h3>${label('checklist',l)}</h3>${checkboxes(s.id,data.project.criteria)}${finish(s.id)}${next(i)}</section>`;
 const testSection=(s,i)=>`<section class="ref-section" id="${s.id}" data-ref-panel="${s.id}" aria-labelledby="heading-${s.id}">${heading(s.id,stepTitle(s),requiredHeading(s,s.minutes))}<p>${label('testHelp',l)}</p>${exercises(data.test,'exam')}<div class="ref-assessment" data-test-result aria-live="polite"><p class="ref-score" data-test-score hidden></p><p data-test-first></p><p data-test-pass></p><p data-test-latest></p><p data-test-legacy></p></div>${finish(s.id)}${btn('correctAgain','data-test-retry hidden')}${next(i)}</section>`;
 const reviewSection=(s,i)=>`<section class="ref-section" id="${s.id}" data-ref-panel="${s.id}" aria-labelledby="heading-${s.id}">${heading(s.id,stepTitle(s),level+' · +')}<p>${label('reviewHelp',l)}</p><aside class="ref-note" data-review-priority hidden><h3>${label('priority',l)}</h3><p>${label('priorityHint',l)}</p><ul data-priority-list></ul></aside>${data.reviews.map(r=>`<details class="ref-review" data-review="${r.day}"><summary>${r.day}. ${l==='tr'?'gün':l==='en'?'day':'Tag'} · <span data-review-date></span></summary><p data-review-mode aria-live="polite"></p>${exercises(r.exercises)}${btn('reviewFinish','data-review-finish')} ${btn('reviewStart','data-review-retry hidden')}<output role="status" data-review-status></output><div class="ref-assessment" data-review-history></div></details>`).join('')}${next(i)}</section>`;
 const errorSection=(s,i)=>`<section class="ref-section" id="${s.id}" data-ref-panel="${s.id}" aria-labelledby="heading-${s.id}">${heading(s.id,stepTitle(s),level+' · +')}<p data-errors-empty>${label('empty',l)}</p><ul class="ref-errors" data-errors></ul>${next(i)}</section>`;
 const sectionRenderers={lesson:lessonSection,project:projectSection,test:testSection,review:reviewSection,errors:errorSection};
 const sections=stepList.map((s,i)=>sectionRenderers[s.type](s,i)).join('');
 const all=[...data.lessons.flatMap(x=>x.exercises),...data.test,...data.reviews.flatMap(x=>x.exercises)].map(x=>({...x,prompt:t(x.prompt,l),feedback:t(x.feedback,l),answer:Array.isArray(x.answer)?x.answer:t(x.answer,l),options:x.options?.map(o=>t(o,l))}));
 const state={id:data.id,locale:l,steps:ids,labels:Object.fromEntries(Object.entries(allWords).map(([k,v])=>[k,t(v,l)])),exercises:all,owners:Object.fromEntries(data.lessons.flatMap(s=>s.exercises.map(x=>[x.id,s.id])).concat(data.test.map(x=>[x.id,typeId('test')]),data.reviews.flatMap(r=>r.exercises.map(x=>[x.id,typeId('review')])))),audioOwners:Object.fromEntries(owner),reviewDays:data.reviews.map(r=>r.day),reviewOwners:Object.fromEntries(data.reviews.flatMap(r=>r.exercises.map(x=>[x.id,r.day]))),errorTags:Object.fromEntries(Object.entries(errorTags).map(([k,v])=>[k,t(v,l)])),testPass:data.testPass,completionSteps:data.completionSteps,stepKinds:Object.fromEntries(stepList.map(s=>[s.id,s.type])),aliases:data.aliases,legacyStorageKeys:data.legacyStorageKeys,completionMessages,reviewNeed:t(L('Tüm alıştırmaları kontrol edin.','Check every exercise.','Prüfen Sie alle Übungen.'),l)};
 if(!design)return `<div class="wrap ref-page"><nav class="breadcrumb"><a href="${root}">${l==='tr'?'Almanca Akademisi':l==='en'?'German Academy':'Deutsch-Akademie'}</a><span>/</span><a href="${root+level.toLowerCase()+'/'}">${level}</a><span>/</span><span aria-current="page">${number}</span></nav>
 <section class="ref-hero"><div><span class="eyebrow">${level} · ${number} · ${l==='tr'?'Referans ünite':l==='en'?'Reference unit':'Referenzeinheit'}</span><h1>${tr(data.title)}</h1><p>${tr(data.goal)}</p><div class="ref-meta"><span>${duration} h</span><span>${data.lessons.length} ${l==='tr'?'ders':l==='en'?'lessons':'Lektionen'}</span><span>${data.audio.length} ${label('audio',l)}</span><span>${data.lessons.reduce((a,x)=>a+x.exercises.length,0)} ${l==='tr'?'alıştırma':l==='en'?'exercises':'Übungen'}</span></div></div><div class="ref-progress"><h2>${label('progress',l)}</h2><strong data-ref-progress-label>0 / ${total}</strong><progress max="${total}" value="0" aria-label="${label('progress',l)}"></progress><p class="ref-small">${label('privacy',l)}</p><p data-ref-storage role="status" hidden>${label('notSaved',l)}</p><p data-ref-legacy class="ref-small" hidden>${label('legacy',l)}</p></div></section>
 <details class="ref-grammar"><summary>${label('grammarLabel',l)} · ${label('grammar',l)}</summary><ul>${data.grammarTopics.map(x=>`<li>${tr(x)}</li>`).join('')}</ul></details>
 <noscript><p class="notice">${label('nojs',l)}</p></noscript>
 <div class="ref-layout"><aside class="ref-sidebar"><h2>${label('guide',l)}</h2><nav aria-label="${label('guide',l)}"><ol>${nav}</ol></nav></aside><div class="ref-content">${sections}</div></div>
 <script type="application/json" id="ref-model">${asJson(state)}</script></div>`.replace(/[ \t]+$/gm,'');
 const crumb=`<nav class="breadcrumb" aria-label="${tr(L('Konum','Breadcrumb','Brotkrumennavigation'))}"><a href="${root}">${tr(L('Almanca Akademisi','German Academy','Deutsch-Akademie'))}</a><span aria-hidden="true">/</span><a href="${root+level.toLowerCase()+'/'}">${level}</a><span aria-hidden="true">/</span><span aria-current="page">${number}</span></nav>`;
 const meta=`<div class="ref-meta"><span>${duration} h</span><span>${data.lessons.length} ${tr(L('ders','lessons','Lektionen'))}</span><span>${data.audio.length} ${label('audio',l)}</span><span>${data.lessons.reduce((a,x)=>a+x.exercises.length,0)} ${tr(L('alıştırma','exercises','Übungen'))}</span></div>`;
 const unitProgress=`<div class="ref-progress"><h2>${label('progress',l)}</h2><strong data-ref-progress-label>0 / ${total}</strong><progress max="${total}" value="0" aria-label="${label('progress',l)}"></progress><p class="ref-small">${label('privacy',l)}</p></div>`;
 const grammar=`<details class="ref-grammar"><summary>${label('grammarLabel',l)} · ${label('grammar',l)}</summary><ul>${data.grammarTopics.map(x=>`<li>${tr(x)}</li>`).join('')}</ul></details>`;
 const initial=stepList[0];
 return `<div class="wrap ref-page" data-ref-design="d32">
 <section class="ref-hero"><div class="ref-hero-copy"><span class="eyebrow">${level} · ${number} · ${tr(L('Referans ünite','Reference unit','Referenzeinheit'))}</span><h1>${tr(data.title)}</h1></div>
 <details class="ref-unit-about"><summary>${data.shortGoal?`<span class="ref-short-goal">${tr(data.shortGoal)}</span>`:''}<span class="ref-about-label">${label('aboutUnit',l)}</span></summary><div class="ref-unit-info">${crumb}<p>${tr(data.goal)}</p>${meta}${unitProgress}${grammar}</div></details></section>
 <p data-ref-storage class="ref-storage-notice" role="status" hidden>${label('notSaved',l)}</p><p data-ref-legacy class="ref-storage-notice" hidden>${label('legacy',l)}</p><p data-ref-migration-note class="ref-storage-notice" role="status" hidden>${label('firstUnknown',l)}</p>
 <noscript><p class="notice">${label('nojs',l)}</p></noscript>
 <div class="ref-layout"><aside class="ref-sidebar"><h2 class="ref-route-heading">${label('guide',l)}</h2><details class="ref-route-details"><summary><span data-route-current>${label('lesson',l)} 1 / ${lessonSteps.length} · ${tr(stepTitle(initial))}</span><span class="ref-route-chevron" aria-hidden="true"></span></summary><nav aria-label="${label('guide',l)}"><ol>${nav}</ol></nav></details></aside><div class="ref-content">${sections}</div></div>
 <script type="application/json" id="ref-model">${asJson(state)}</script></div>`.replace(/[ \t]+$/gm,'');
}
