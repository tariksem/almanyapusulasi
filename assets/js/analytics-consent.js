(function(){
  "use strict";

  // Match the bundle-versioned parent script so an older browser cache
  // cannot restore the retired Haberler menu from the async locale shell.
  const shellVersion=document.currentScript?.src?.match(/\?v=[a-f0-9]{40}$/i)?.[0]||"?v=pm-cutover-20261206";
  const GA_ID="G-2E8PT2LRG1";
  const CONSENT_KEY="ap_cookie_consent";
  const ACCEPTED="accepted";
  const REJECTED="rejected";

  const shellCss=document.createElement("link");
  shellCss.rel="stylesheet";
  shellCss.href="/assets/site-shell.css";
  document.head.appendChild(shellCss);
  const v42Css=document.createElement("link");
  v42Css.rel="stylesheet";
  v42Css.href="/assets/v42-unified.css";
  document.head.appendChild(v42Css);


  const racismStyle=document.createElement("style");
  racismStyle.textContent='.site-nav-link[href="/almanyada-irkcilik/"]{background:#fff1f2;color:#b42318;border:1px solid #fecdd3;font-weight:850}.site-nav-link[href="/almanyada-irkcilik/"]:hover,.site-nav-link[href="/almanyada-irkcilik/"].is-active{background:#b42318!important;color:#fff!important;border-color:#b42318;box-shadow:0 6px 16px rgba(180,35,24,.18)}.mega-link[href="/almanyada-irkcilik/"]{background:#fff7f7;border-color:#fecaca}.mega-link[href="/almanyada-irkcilik/"] .mega-icon{background:#fee2e2}.mega-link[href="/almanyada-irkcilik/"] strong{color:#b42318}.mega-link[href="/almanyada-irkcilik/"]:hover,.mega-link[href="/almanyada-irkcilik/"].is-active{background:#fff1f2;border-color:#ef4444}';
  document.head.appendChild(racismStyle);

  // Language support is loaded by the common shell on every page.
  const localeCss=document.createElement("link");
  localeCss.rel="stylesheet";localeCss.href="/assets/i18n.css";
  document.head.appendChild(localeCss);
  const coreScript=document.createElement("script");
  coreScript.src="/assets/js/i18n-core.js";
  coreScript.onload=()=>{
    const uiScript=document.createElement("script");
    uiScript.src="/assets/js/i18n-ui.js"+shellVersion;
    document.head.appendChild(uiScript);
  };
  document.head.appendChild(coreScript);

  const shareScript=document.createElement("script");
  shareScript.defer=true;
  shareScript.src="/assets/js/share.js";
  document.head.appendChild(shareScript);

  const SECTIONS=[
    {key:"haberler",href:"/pusulamix/",label:"PusulaMix",icon:"📰",paths:["/haberler","/pusulamix"]},
    {key:"irkcilik",href:"/almanyada-irkcilik/",label:"Irkçılık & Haklar",icon:"🛡️",paths:[
      "/almanyada-irkcilik","/irkci-saldiriya-ugradim-ne-yapmaliyim","/irkcilik-olayini-belgeleme","/isyerinde-irkcilik-ayrimcilik",
      "/okulda-irkcilik-cocuklar","/ev-kiralarken-irkcilik-ayrimcilik","/internette-irkci-hakaret-tehdit",
      "/irkcilik-ayrimcilik-yardim-destek","/almanyada-irkcilik-ayrimcilik-nedir","/kamu-kurumunda-irkcilik-ayrimcilik"
    ]},
    {key:"tools",href:"/araclar/",label:"Araçlar",icon:"🧮",paths:[
      "/araclar","/almanya-kontrol-paneli","/almanya-hazirlik-blokaj-motoru","/meslek-almanya-yolu-karar-araci","/almanyaya-gelis-yolu-secim-araci",
      "/is-piyasasi-gucu-motoru","/sehir-butce-karsilastirma-araci","/is-teklifi-degerlendirme-araci","/ilk-90-gun-almanya-planlayici","/vergi-yontemi-secim-araci",
      "/sigorta-secim-araci","/internet-secim-araci","/banka-secim-araci","/para-transferi-maliyet-hesaplayici","/tasarruf-kontrolu",
      "/brutto-netto","/netto-brutto","/elterngeld-hesaplayici","/kindergeld-hesaplayici","/kinderzuschlag-uygunluk",
      "/blue-card-uygunluk","/chancenkarte-puan","/warmmiete-kira-butcesi","/nebenkosten-abrechnung",
      "/araba-toplam-maliyet","/internet-tarife-maliyet","/kleinunternehmer-ciro","/vatandaslik-testi",
      "/almanyaya-tasinma-kontrol-listesi","/almanca-mektup-asistani"
    ]},
    {key:"goc",href:"/goc-kariyer/",label:"Göç & Kariyer",icon:"🧭",paths:[
      "/goc-kariyer","/chancenkarte","/almanyada-ausbildung","/almanya-is-arama","/diploma-denkligi",
      "/almanyada-yazilimci-it-kariyeri","/almanyada-yazilimci-maasi-2026",
      "/almanyada-doktor-hekim-kariyeri","/almanyada-doktor-denklik-suresi",
      "/almanyada-pflegefachkraft-hemsire-kariyeri","/turk-hemsire-almanya-denklik","/almanyada-pflege-maasi-2026",
      "/almanyada-muhendis-kariyeri","/almanyada-muhendis-maasi-2026",
      "/almanyada-ogretmen-schulbegleitung-kariyeri","/schulbegleiter-almanca-b2-gerekli-mi",
      "/almanyada-erzieher-pedagoji-kariyeri","/erzieher-denklik-nrw-2026",
      "/almanyada-elektroniker-elektrikci-kariyeri","/almanyada-elektroniker-ausbildung","/almanyada-elektrikci-denklik-gerekli-mi",
      "/almanyada-lojistik-depo-kariyeri","/lagerhelfer-vize-almanya",
      "/almanyada-satis-office-kariyeri","/sachbearbeiter-almanca-seviyesi",
      "/almanyada-lkw-fahrer-sofor-kariyeri","/lkw-fahrer-turk-ehliyeti-almanya"
    ]},
    {key:"is",href:"/is-gelir/",label:"İş & Gelir",icon:"💼",paths:["/is-gelir","/minijob","/almanyada-is-sozlesmesi","/almanyada-isten-ayrilma","/arbeitszeugnis","/arbeitslosengeld","/grundsicherungsgeld"]},
    {key:"vat",href:"/vatandaslik/",label:"Vatandaşlık",icon:"🇩🇪",paths:["/vatandaslik","/almanya-vatandaslik","/einbuergerungstest","/cifte-vatandaslik","/almanyada-dogan-cocuk"]},
    {key:"yer",href:"/yerlesim/",label:"Yerleşim",icon:"🏡",paths:["/yerlesim","/almanya-adres","/rundfunkbeitrag","/almanya-kiralik","/almanyada-ev-kiralama","/kira-sozlesmesi","/kaution","/nebenkosten","/warmmiete-kaltmiete"]},
    {key:"mob",href:"/mobilite-arac/",label:"Mobilite & Araç",icon:"🚘",paths:["/mobilite-arac","/almanyada-araba","/turk-ehliyeti","/kfz-","/teilkasko-","/arac-tescili","/tuv-hu","/deutschlandticket"]},
    {key:"aile",href:"/aile-cocuk/",label:"Aile & Çocuk",icon:"👨‍👩‍👧‍👦",paths:["/aile-cocuk","/elterngeld","/elternzeit","/mutterschutz","/kinderkrankengeld","/kita-platz"]},
    {key:"fin",href:"/finans/",label:"Finans",icon:"💳",paths:[
      "/finans","/almanyadan-turkiyeye-para","/almanya-turkiye-para-gonderme-maliyeti-2026",
      "/almanyada-banka","/ucretsiz-girokonto-2026","/girokonto-karsilastirma-2026",
      "/banka-hesabi-schufa-gerekli-mi","/basiskonto-kim-acabilir","/almanyada-elektrik","/grundversorgung","/stromanbieter-wechseln","/stromtarif-karsilastirma-2026","/sperrkonto"
    ]},
    {key:"sig",href:"/sigorta/",label:"Sigorta",icon:"🛡️",paths:["/sigorta","/haftpflicht","/rechtsschutz","/hausrat","/berufsunfaehigkeits","/seyahat-saglik"]},
    {key:"internet",href:"/telefon-internet/",label:"Telefon & İnternet",icon:"🌐",paths:["/telefon-internet","/almanyada-internet","/dsl-kabel-glasfaser","/internet-yavas","/internet-tarife-karsilastirma-2026"]},
    {key:"sag",href:"/saglik-sigortasi/",label:"Sağlık Sigortası",icon:"🏥",paths:["/saglik-sigortasi","/almanya-saglik-sigortasi","/familienversicherung","/krankenkasse","/is-birakinca"]},
    {key:"schufa",href:"/schufa/",label:"SCHUFA",icon:"📄",paths:["/schufa"]},
    {key:"kredi",href:"/kredi/",label:"Ev & Kredi",icon:"🏠",paths:["/kredi","/almanyada-ev-kredisi","/ev-kredisi","/ev-alirken","/muenster-ev"]},
    {key:"blue",href:"/blue-card/",label:"Blue Card",icon:"🪪",paths:["/blue-card"]},
    {key:"kind",href:"/kindergeld/",label:"Kindergeld",icon:"👶",paths:["/kindergeld","/kinderzuschlag"]},
    {key:"vergi",href:"/vergi/",label:"Vergi",icon:"🧾",paths:["/vergi","/almanya-vergi","/steuer","/kirchensteuer","/elster"]},
    {key:"emek",href:"/emeklilik/",label:"Emeklilik",icon:"💶",paths:["/emeklilik","/turkiye-emeklisi","/eyt","/almanya-emeklilik","/turkiye-almanya-emeklilik"]},
    {key:"tr",href:"/turkiye-seyahati/",label:"Türkiye Seyahati",icon:"🚗",paths:["/turkiye-seyahati","/almanyadan-turkiyeye-arabayla","/turkiye-yolu"]}
  ];

  const PRIMARY=["haberler","irkcilik","tools","goc","is","yer"];
  const currentPath=()=>location.pathname.toLowerCase();
  const section=()=>SECTIONS.find(s=>s.paths.some(p=>currentPath().startsWith(p)))||null;
  const pageTitle=()=>{
    const h=document.querySelector("h1");
    return h?h.textContent.trim():document.title.split("|")[0];
  };

  function renderSkipLink(){
    const header=document.querySelector(".site-header");
    const target=document.querySelector("main")||document.querySelector(".hero")||document.querySelector(".article-wrap")||document.querySelector(".section");
    if(!header||!target||document.querySelector(".skip-link"))return;
    if(!target.id)target.id="ap-main-content";
    if(!target.hasAttribute("tabindex"))target.setAttribute("tabindex","-1");
    const link=document.createElement("a");
    link.href="#"+target.id;
    link.className="skip-link";
    link.textContent="Ana içeriğe geç";
    header.before(link);
  }

  function renderHeader(){
    // Localized landing pages are rendered by i18n-ui, not by the Turkish shell.
    if(/^\/(en|de)\/?$/.test(location.pathname))return;
    const header=document.querySelector(".site-header");
    if(!header)return;
    const active=section();
    const primary=PRIMARY.map(k=>SECTIONS.find(s=>s.key===k));
    const mega=SECTIONS.map(s=>'<a class="mega-link'+(active&&active.key===s.key?' is-active':'')+'" href="'+s.href+'"><span><strong>'+s.label+'</strong><small>'+(s.key==='haberler'?'Dijital dergi · Gündem, hayat, eğlence':s.key==='irkcilik'?'Güvenlik, haklar ve destek':s.key==='tools'?'Hesaplayıcılar ve kontroller':'Rehberleri görüntüle')+'</small></span></a>').join("");
    header.innerHTML='<div class="container header-inner"><a class="site-brand" href="/"><img class="site-brand-logo" src="/assets/brand/almanya-pusulasi-logo-64.png" alt=""><span class="site-brand-copy"><strong>Almanya Pusulası</strong><small>Karar araçları & resmî kaynaklı rehberler</small></span></a><button class="mobile-menu-toggle" type="button" aria-label="Menüyü aç" aria-expanded="false" aria-controls="ap-site-nav"><span></span><span></span><span></span></button><nav id="ap-site-nav" class="site-nav" aria-label="Ana menü"><div class="primary-nav-links">'+primary.map(s=>'<a class="site-nav-link'+(active&&active.key===s.key?' is-active':'')+'" href="'+s.href+'">'+s.label+'</a>').join("")+'</div><details class="nav-more"><summary>Tüm Rehberler <span>⌄</span></summary><div class="nav-mega"><div class="nav-mega-grid">'+mega+'</div></div></details></nav></div>';
    // A single V4 navigation source is used on every production page.
    const sublinks=[
      ["Göç & Kariyer","/goc-kariyer/"],["Oturum & Vatandaşlık","/vatandaslik/"],
      ["Aile & Çocuk","/aile-cocuk/"],["Sağlık & Sigorta","/saglik-sigortasi/"],
      ["Konut & Kira","/yerlesim/"],["Hesaplayıcılar","/araclar/"],
      ["Finans","/finans/"],["PusulaMix","/pusulamix/"]
    ];
    header.insertAdjacentHTML("beforeend",
      '<nav class="ap-secondary-nav" aria-label="Konu kategorileri"><div class="container ap-secondary-links">'+
      sublinks.map(([label,href])=>'<a href="'+href+'"'+(currentPath().startsWith(href)?' aria-current="page"':'')+'>'+label+'</a>').join("")+
      '</div></nav>');
    const toggle=header.querySelector(".mobile-menu-toggle");
    const nav=header.querySelector(".site-nav");
    function closeMenu(restoreFocus=false){
      toggle.setAttribute("aria-expanded","false");
      toggle.setAttribute("aria-label","Menüyü aç");
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      const more=nav.querySelector(".nav-more");
      if(more)more.open=false;
      if(restoreFocus)toggle.focus();
    }
    toggle.onclick=()=>{
      const open=toggle.getAttribute("aria-expanded")==="true";
      if(open)closeMenu();
      else{
        toggle.setAttribute("aria-expanded","true");
        toggle.setAttribute("aria-label","Menüyü kapat");
        nav.classList.add("is-open");
        document.body.classList.add("menu-open");
      }
    };
    document.addEventListener("keydown",event=>{
      if(event.key!=="Escape")return;
      const more=nav.querySelector(".nav-more");
      if(more&&more.open){
        more.open=false;
        more.querySelector("summary").focus();
        event.preventDefault();
      }else if(nav.classList.contains("is-open")){
        closeMenu(true);
        event.preventDefault();
      }
    });
    document.addEventListener("click",event=>{
      if(nav.classList.contains("is-open")&&!header.contains(event.target))closeMenu();
    });
  }

  function renderContext(){
    // Localized landing pages are rendered by i18n-ui, not by the Turkish shell.
    if(/^\/(en|de)\/?$/.test(location.pathname))return;
    if(currentPath()==="/")return;
    const header=document.querySelector(".site-header");
    const s=section();
    if(!header)return;
    let html='<a href="/">Ana sayfa</a><span class="crumb-sep">›</span>';
    html+=s&&currentPath()!==s.href?'<a href="'+s.href+'">'+s.label+'</a><span class="crumb-sep">›</span><strong>'+pageTitle()+'</strong>':'<strong>'+(s?s.label:pageTitle())+'</strong>';
    const bar=document.createElement("div");
    bar.className="site-context-bar";
    bar.innerHTML='<div class="container site-context-inner"><nav class="breadcrumbs">'+html+'</nav></div>';
    header.after(bar);
  }

  function renderFooter(){
    // Localized landing pages are rendered by i18n-ui, not by the Turkish shell.
    if(/^\/(en|de)\/?$/.test(location.pathname))return;
    const footer=document.querySelector(".footer");
    if(!footer)return;
    footer.innerHTML='<div class="container footer-grid"><div class="footer-brand"><a href="/" class="footer-brand-name">Almanya Pusulası</a><p>Almanya’da yaşayan ve Almanya’ya gelmek isteyen Türkler için karar araçları, resmî kaynaklı rehberler ve seçilmiş güncel gelişmeler.</p></div><div><strong class="footer-title">Keşfet</strong><a href="/araclar/">Araçlar</a><a href="/pusulamix/">PusulaMix</a><a href="/almanyada-irkcilik/" style="color:#fca5a5;font-weight:800">Irkçılık & Haklar</a><a href="/goc-kariyer/">Göç & Kariyer</a><a href="/is-gelir/">İş & Gelir</a><a href="/aile-cocuk/">Aile & Çocuk</a><a href="/vatandaslik/">Vatandaşlık</a><a href="/finans/">Finans</a><a href="/sigorta/">Sigorta</a></div><div><strong class="footer-title">Kaynaklar</strong><a href="/almanya-2026-resmi-esikler/">2026 Veri Merkezi</a><a href="/site-haritasi/">Site Haritası</a><a href="/embed-araclar/">Ücretsiz Embed Araçları</a><a href="/yerlesim/">Yerleşim</a><a href="/saglik-sigortasi/">Sağlık Sigortası</a><a href="/mobilite-arac/">Mobilite & Araç</a><a href="/vergi/">Vergi</a></div><div class="footer-legal"><strong class="footer-title">Site</strong><a href="/about/">Hakkımızda</a><a href="/contact/">İletişim</a><a href="/ticari-seffaflik/">Ticari Şeffaflık</a><a href="/privacy/">Gizlilik</a><a href="/impressum/">Impressum</a><button type="button" class="privacy-settings-link">Gizlilik ayarları</button></div></div><div class="container footer-bottom"><span>© 2026 Almanya Pusulası</span><span>Karar araçları ve resmî kaynaklı Türkçe Almanya rehberi</span></div>';
    if(currentPath()==="/"){
      const credit=document.createElement("div");
      credit.className="ap-photo-credit";
      credit.innerHTML='<div class="container">Banner fotoğrafı: <a href="https://commons.wikimedia.org/wiki/File:Rheinpanorama_mit_Hohenzollernbr%C3%BCcke,_K%C3%B6lner_Dom,_Gro%C3%9F_St._Martin_und_Deutzer_Br%C3%BCcke.jpg" target="_blank" rel="noopener noreferrer">Juri Kowski / Wikimedia Commons</a> · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 3.0</a> · Banner için kırpılmış ve lacivert geçiş uygulanmıştır.</div>';
      footer.appendChild(credit);
    }
  }

  function renderReturnRail(){
    // Localized landing pages are rendered by i18n-ui, not by the Turkish shell.
    if(/^\/(en|de)\/?$/.test(location.pathname))return;
    const s=section();
    const footer=document.querySelector(".footer");
    if(!s||!footer||currentPath()===s.href||s.key==="haberler"||s.key==="tools")return;
    const rail=document.createElement("section");
    rail.className="hub-return-rail";
    rail.innerHTML='<div class="container"><div class="hub-return-card"><div><span class="hub-return-kicker">Bu rehber bir konu kümesinin parçası</span><h2>'+s.label+' bölümünde devam edin</h2><p>İlgili rehberleri aynı bölümde topladık.</p></div><a class="btn btn-primary" href="'+s.href+'">'+s.label+' rehberleri →</a></div></div>';
    footer.before(rail);
  }

  function ensureDataLayer(){
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
  }

  function updateConsent(ok){
    window["ga-disable-"+GA_ID]=!ok;
    ensureDataLayer();
    gtag("consent","update",{analytics_storage:ok?"granted":"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  }

  function clearAnalyticsCookies(){
    const names=document.cookie.split(";").map(c=>c.trim().split("=")[0]).filter(n=>n==="_ga"||n.startsWith("_ga_"));
    const parts=location.hostname.split(".");
    const domains=[""];
    for(let i=0;i<parts.length-1;i++)domains.push(parts.slice(i).join("."),"."+parts.slice(i).join("."));
    const segments=location.pathname.split("/").filter(Boolean);
    const paths=new Set(["/"]);
    for(let i=1;i<=segments.length;i++)paths.add("/"+segments.slice(0,i).join("/"),"/"+segments.slice(0,i).join("/")+"/");
    names.forEach(name=>domains.forEach(domain=>paths.forEach(path=>{
      document.cookie=name+"=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path="+path+(domain?"; domain="+domain:"")+"; SameSite=Lax";
    })));
  }

  // Never transmit arbitrary URL queries or fragments to analytics.
  // Preserve only bounded, machine-readable campaign tags used for acquisition attribution.
  function safePageLocation(){
    try{
      const current=new URL(location.href),clean=new URL(current.origin+current.pathname);
      for(const key of ["utm_source","utm_medium","utm_campaign","utm_id","utm_source_platform","utm_content"]){
        const value=current.searchParams.get(key);
        if(value&&/^[A-Za-z][A-Za-z0-9_-]{0,63}$/.test(value))clean.searchParams.set(key,value);
      }
      return clean.href;
    }catch(_){return location.origin+location.pathname;}
  }

  function safePageReferrer(){
    try{
      const ref=new URL(document.referrer);
      return /^https?:$/.test(ref.protocol)?ref.origin+ref.pathname:"";
    }catch(_){return "";}
  }

  function loadAnalytics(){
    if(window.__apGaLoaded){updateConsent(true);document.dispatchEvent(new CustomEvent("ap:analytics-ready"));return;}
    window.__apGaLoaded=true;
    ensureDataLayer();
    gtag("consent","default",{analytics_storage:"denied",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
    updateConsent(true);
    const script=document.createElement("script");
    script.async=true;
    script.src="https://www.googletagmanager.com/gtag/js?id="+GA_ID;
    document.head.appendChild(script);
    gtag("js",new Date());
    gtag("config",GA_ID,{allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safePageLocation(),page_referrer:safePageReferrer()});
    document.dispatchEvent(new CustomEvent("ap:analytics-ready"));
  }

  function readConsent(){try{return localStorage.getItem(CONSENT_KEY);}catch(_){return null;}}
  function saveConsent(v){try{localStorage.setItem(CONSENT_KEY,v);}catch(_){}}
  function track(name,params){if(readConsent()!==ACCEPTED)return;ensureDataLayer();gtag("event",name,params||{});}
  window.APAnalytics={track};

  function bindGrowthTracking(){
    document.addEventListener("click",event=>{
      const a=event.target.closest&&event.target.closest("a");
      const b=event.target.closest&&event.target.closest("button");
      if(b&&b.classList.contains("privacy-settings-link")){showConsent(true);return;}
      if(a){
        const href=a.getAttribute("href")||"";
        const toolPaths=SECTIONS.find(s=>s.key==="tools").paths;
        if(href.startsWith("/")&&(href==="/araclar/"||toolPaths.some(p=>href.toLowerCase().startsWith(p)))){
          track("tool_open",{tool_path:href,link_text:(a.textContent||"").trim().slice(0,100)});
        }
        try{
          const url=new URL(a.href,location.href);
          if(url.hostname&&url.hostname!==location.hostname){
            track("outbound_click",{link_url:url.origin+url.pathname,link_text:(a.textContent||"").trim().slice(0,100)});
          }
        }catch(_){ }
      }
      if(b&&section()&&section().key==="tools"){
        track("tool_action",{tool_path:currentPath(),button_text:(b.textContent||"").trim().slice(0,100)});
      }
    });
  }

  function injectHomepageTools(){
    if(currentPath()!=="/")return;
    const hero=document.querySelector(".home-hero");
    if(!hero||document.querySelector(".home-tools-growth"))return;
    const s=document.createElement("section");
    s.className="section popular-strip home-tools-growth";
    s.innerHTML='<div class="container"><div class="section-header"><span class="section-label">Ücretsiz Araçlar</span><h2>Hesaplayın, kontrol edin, karar verin</h2><p>En çok ihtiyaç duyulan Almanya hesaplayıcılarına doğrudan ulaşın.</p></div><div class="popular-grid"><a class="popular-link" href="/nebenkosten-abrechnung-kontrolu/"><span>🧾</span><span><strong>Nebenkosten faturam doğru mu?</strong><small>Nachzahlung, süre ve gider kontrolü</small></span></a><a class="popular-link" href="/tasarruf-kontrolu/"><span>💶</span><span><strong>Hangi sözleşmeyi kontrol etmeliyim?</strong><small>Elektrik, internet, Kfz ve sigorta sırası</small></span></a><a class="popular-link" href="/meslek-almanya-yolu-karar-araci/"><span>🧭</span><span><strong>Mesleğimle gelebilir miyim?</strong><small>Meslek, denklik ve vize yolu</small></span></a><a class="popular-link" href="/is-teklifi-degerlendirme-araci/"><span>💼</span><span><strong>İş teklifim iyi mi?</strong><small>Maaş, saat, izin ve vize eşiği</small></span></a><a class="popular-link" href="/internet-secim-araci/"><span>🌐</span><span><strong>İnternet Seçimi</strong><small>DSL, Kabel veya Glasfaser</small></span></a><a class="popular-link" href="/para-transferi-maliyet-hesaplayici/"><span>💱</span><span><strong>Para Transferi</strong><small>Gerçek efektif maliyeti görün</small></span></a></div><div style="margin-top:1.25rem"><a class="btn btn-primary" href="/araclar/">Tüm ücretsiz araçları aç →</a></div></div>';
    hero.after(s);
  }

  function enhanceToolsHub(){
    if(currentPath()!=="/araclar/"||document.querySelector(".tools-priority"))return;
    const hero=document.querySelector(".hero");
    const firstGrid=document.querySelector(".section .grid");
    if(!hero||!firstGrid)return;
    const style=document.createElement("style");
    style.textContent='.tools-priority{padding:34px 0 0}.tools-priority-card{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(230px,.65fr);gap:24px;align-items:center;padding:clamp(24px,5vw,42px);border:1px solid #bfdbfe;border-radius:24px;background:linear-gradient(135deg,#eff6ff,#fff);box-shadow:0 16px 40px rgba(15,23,42,.07)}.tools-priority-card h2{margin:10px 0;color:var(--primary);font-size:clamp(27px,4vw,38px);line-height:1.12}.tools-priority-card p{margin:0 0 18px;color:#475569;font-size:17px;line-height:1.6}.tools-priority-points{display:grid;gap:10px;padding:18px;border-radius:18px;background:#fff;border:1px solid var(--border);color:#334155;font-weight:700}.tools-priority-points span:before{content:"✓";margin-right:8px;color:#047857}.tools-all-title{margin:0 0 20px;color:var(--primary);font-size:28px}@media(max-width:760px){.tools-priority-card{grid-template-columns:1fr}.tools-priority .btn{width:100%;text-align:center}}';
    document.head.appendChild(style);
    const sectionEl=document.createElement("section");
    sectionEl.className="tools-priority";
    sectionEl.innerHTML='<div class="container"><div class="tools-priority-card"><div><span class="badge">Öne çıkan ücretsiz kontrol</span><h2>Nebenkosten faturanızdaki farkı ve riskli noktaları kontrol edin</h2><p>PDF veya fotoğrafı cihazınızda okuyun ya da değerleri elle girin. Nachzahlung/Guthaben matematiğini, süreleri ve gider kalemlerini ücretsiz inceleyin.</p><a class="btn btn-primary" href="/nebenkosten-abrechnung-kontrolu/">NebenkostenCheck’i aç →</a></div><div class="tools-priority-points"><span>Kayıt gerekmez</span><span>Ücretsiz sonuç</span><span>Almanca belge talep taslağı</span><span>Tarayıcıda veri işleme</span></div></div></div>';
    hero.after(sectionEl);
    const title=document.createElement("h2");
    title.className="tools-all-title";
    title.textContent="Diğer ücretsiz araçlar";
    firstGrid.before(title);
    firstGrid.insertAdjacentHTML("afterbegin",'<a class="card" href="/tasarruf-kontrolu/"><div class="card-icon">💶</div><h3>Tasarruf & Sözleşme Kontrolü</h3><p>Elektrik, gaz, internet, mobil hat, Kfz ve sigorta sözleşmelerini kontrol önceliğine göre sıralayın.</p></a>');
  }

  function showConsent(force){
    const old=document.querySelector(".cookie-banner");
    if(old)old.remove();
    if(!force&&readConsent())return;
    const banner=document.createElement("div");
    banner.className="cookie-banner";
    banner.setAttribute("role","region");
    const locale=location.pathname.startsWith("/en/")?"en":location.pathname.startsWith("/de/")?"de":"tr";
    const privacyText={
      tr:{name:"Çerez ve gizlilik tercihleri",title:"Gizlilik ayarları",message:"Google Analytics yalnızca izninizle yüklenir.",link:"Gizlilik Politikası",reject:"Yalnızca gerekli",accept:"Analize izin ver"},
      en:{name:"Cookie and privacy preferences",title:"Privacy settings",message:"Google Analytics is loaded only with your consent.",link:"Privacy policy (Turkish)",reject:"Necessary only",accept:"Allow analytics"},
      de:{name:"Cookie- und Datenschutzeinstellungen",title:"Datenschutzeinstellungen",message:"Google Analytics wird nur mit Ihrer Einwilligung geladen.",link:"Datenschutzerklärung (Türkisch)",reject:"Nur notwendige",accept:"Analyse erlauben"}
    }[locale];
    banner.setAttribute("aria-label",privacyText.name);
    banner.innerHTML='<div class="cookie-banner-inner"><div><strong>'+privacyText.title+'</strong><p>'+privacyText.message+' <a href="/privacy/" lang="tr">'+privacyText.link+'</a></p></div><div class="cookie-actions"><button class="btn btn-secondary cookie-reject">'+privacyText.reject+'</button><button class="btn btn-primary cookie-accept">'+privacyText.accept+'</button></div></div>';
    document.body.appendChild(banner);
    const restoreFocus=()=>{if(force){const preferences=document.querySelector(".privacy-settings-link");if(preferences)preferences.focus();}};
    banner.querySelector(".cookie-accept").onclick=()=>{saveConsent(ACCEPTED);banner.remove();loadAnalytics();restoreFocus();};
    banner.querySelector(".cookie-reject").onclick=()=>{saveConsent(REJECTED);updateConsent(false);clearAnalyticsCookies();banner.remove();restoreFocus();};
    if(force)banner.querySelector(".cookie-reject").focus();
  }


  // V4.2 content navigation shared by the main editorial clusters.
  // Existing page copy, linked tools, consent and calculator functionality are untouched.
  function renderContentNavigation(){
    // Localized landing pages are rendered by i18n-ui, not by the Turkish shell.
    if(/^\/(en|de)\/?$/.test(location.pathname))return;
    const hubPaths=new Set([
      "/saglik-sigortasi/","/sigorta/","/aile-cocuk/","/finans/",
      "/vatandaslik/","/yerlesim/","/is-gelir/","/kindergeld/"
    ]);
    const articlePaths=new Set([
      "/familienversicherung/","/private-krankenversicherung-pkv-2026/",
      "/kinderzuschlag/","/blue-card-suresiz-oturum/"
    ]);
    const pathname=currentPath();
    if(hubPaths.has(pathname)){
      const hero=document.querySelector(".hero");
      if(!hero||document.querySelector(".ap-hub-sections"))return;
      const sections=Array.from(document.querySelectorAll("section.section")).filter(section=>{
        const heading=section.querySelector(".section-header h2, :scope > .container > h2");
        return heading&&heading.textContent.trim().length>4;
      }).slice(0,9);
      if(sections.length<2)return;
      const nav=document.createElement("nav");
      nav.className="ap-hub-sections";
      nav.setAttribute("aria-label","Bu sayfadaki bölümler");
      const inner=document.createElement("div");
      inner.className="container ap-hub-sections-inner";
      const label=document.createElement("span");
      label.className="ap-sections-label";
      label.textContent="Bu sayfada";
      inner.appendChild(label);
      sections.forEach((section,index)=>{
        const heading=section.querySelector(".section-header h2, :scope > .container > h2");
        if(!section.id)section.id="ap-bolum-"+(index+1);
        const link=document.createElement("a");
        link.href="#"+section.id;
        link.textContent=heading.textContent.trim();
        inner.appendChild(link);
      });
      nav.appendChild(inner);
      hero.after(nav);
    }
    if(articlePaths.has(pathname)){
      const article=document.querySelector("main.article-wrap article.article");
      if(!article||article.querySelector(".ap-article-toc"))return;
      const headings=Array.from(article.querySelectorAll("h2")).filter(h=>h.textContent.trim().length>4).slice(0,15);
      if(headings.length<4)return;
      const nav=document.createElement("nav");
      nav.className="ap-article-toc";
      nav.setAttribute("aria-label","Rehberin içindekiler bölümü");
      const heading=document.createElement("strong");
      heading.textContent="Bu rehberde";
      nav.appendChild(heading);
      const list=document.createElement("div");
      list.className="ap-article-toc-links";
      headings.forEach((h,index)=>{
        if(!h.id)h.id="rehber-bolum-"+(index+1);
        const link=document.createElement("a");
        link.href="#"+h.id;
        link.textContent=h.textContent.trim();
        list.appendChild(link);
      });
      nav.appendChild(list);
      const first=headings[0];
      first.before(nav);
      if("IntersectionObserver" in window){
        const links=Array.from(list.querySelectorAll("a"));
        const observer=new IntersectionObserver(entries=>{
          entries.filter(entry=>entry.isIntersecting).forEach(entry=>{
            links.forEach(link=>{
              if(link.getAttribute("href")==="#"+entry.target.id)link.setAttribute("aria-current","location");
              else link.removeAttribute("aria-current");
            });
          });
        },{rootMargin:"-145px 0px -55% 0px",threshold:0});
        headings.forEach(h=>observer.observe(h));
      }
    }
  }

  document.addEventListener("DOMContentLoaded",()=>{
    // Apply a shared, scoped design layer to legacy content without changing
    // any calculator's visibility or business logic.
    if(location.pathname!=="/"&&typeof document.body?.classList?.add==="function"&&!document.body.classList.contains("v42-preview")){
      document.body.classList.add("ap-unified");
      if(document.querySelector(".nk-page,.rent-layout,.auto-layout,.letter-layout,.family-layout,.calc,form[id$='-form']")){
        document.body.classList.add("ap-tool-page");
      }else if(document.querySelector(".article-wrap .article")){
        document.body.classList.add("ap-editorial-page");
      }else if(document.querySelector(".hero,.news-hero")){
        document.body.classList.add("ap-hub-page");
      }
    }
    renderHeader();
    renderSkipLink();
    renderContext();
    renderFooter();
    window.__apShellReady=true;
    document.dispatchEvent(new CustomEvent("ap:shell-ready"));
    renderReturnRail();
    renderContentNavigation();
    bindGrowthTracking();
    injectHomepageTools();
    enhanceToolsHub();
    const hubs=document.querySelector(".home-hubs-disclosure");
    if(hubs){
      hubs.open=!window.matchMedia("(max-width:768px)").matches;
      const summary=hubs.querySelector("summary");
      const label=()=>{summary.textContent=hubs.open?"Konu merkezlerini kapat":"Tüm konu merkezlerini aç";};
      hubs.addEventListener("toggle",label);label();
    }
    const consent=readConsent();
    if(consent===ACCEPTED)loadAnalytics();
    else {window["ga-disable-"+GA_ID]=true;clearAnalyticsCookies();if(consent!==REJECTED)showConsent(false);}
  });
})();
