/* NSB · Gece arenası tasarımı, diğer sekmeler (12 Ara 2026; kullanıcı: "B olsun" → "diğer sekmeleri de B tasarımına çevireyim mi?" → "Evet, çevir")
   Antrenman, Mağaza, Yaşam ve Sponsor sekmelerindeki beyaz paneller koyu lacivert olur, yazılar beyaza döner, vurgular neon turkuaz ve turuncu.
   Yalnızca renk ve çerçeve değiştirir; içerik, yerleşim ve kurallar aynıdır. En son yüklenir. */
(() => {
  "use strict";
  if(window.GC || !window.AZ || !AZ.RETRO) return;
  const V = "#career.az-rt :is(#vTrain,#vShop,#vLife,#vSpon)", P = V + " ", N = "#2de2e6", O = "#ff8a1a", D = "#0d1330";
  const NV = "border-image-source:url(assets/ui/pn-navy.png)!important;background-color:transparent!important;color:#fff";
  document.head.insertAdjacentHTML("beforeend", `<style id="gcCss">
  ${V}{--ink:#fff;--ink2:#aebcf2}
  ${P}.pn.white,${P}.mz-cool,${P}.cz-panel.rt,${P}.mz-style,${P}.mz-sum div,${P}.yz-week div,${P}.mz-seg,${P}.yz-hero,${P}.gs-tab .gs-bal,${P}.gs-tab .gs-row{${NV}}
  #career.az-rt #vShop .stab.on{border-image-source:url(assets/ui/pn-orange.png)!important;color:#fff!important}
  ${P}.mz-dr{background:${D}!important;box-shadow:inset 0 0 0 2px ${N}}
  ${P}.mz-dr.sup,${P}.mz-dr:not(.ene){box-shadow:inset 0 0 0 2px #b78bff}
  ${P}.cz-c{background:${D}!important;color:#fff}
  ${P}.shop-mo .vh span,${P}.shop-mo small{color:#aebcf2!important}
  ${P}.shop-mo .vh b{color:${N}!important}
  ${P}.y-more{color:${N}!important}
  </style>`);

  /* 12 Ara 2026 (kullanıcı: "ayarlar sekmesini de güncelleyelim"): Ayarlar penceresi gece tasarımında.
     Üstte oyuncu kartı; Ses, Titreşim ve Dil büyük dokunma kutuları; her satırda çizilmiş neon simge. Satırların yaptığı iş oyunun kendi kodunda, değişmedi. */
  const SI = {
    snd: `<path d="M7 19H15L26 10V38L15 29H7Z" fill="currentColor"/><path d="M32 18Q37 24 32 30M36 12Q46 24 36 36"/>`,
    sndOff: `<path d="M7 19H15L26 10V38L15 29H7Z" fill="currentColor"/><path d="M32 18L42 30M42 18L32 30"/>`,
    test: `<path d="M18 34V12L36 8V30"/><circle cx="13.5" cy="34" r="4.5" fill="currentColor"/><circle cx="31.5" cy="30" r="4.5" fill="currentColor"/>`,
    vib: `<rect x="16" y="6" width="16" height="36" rx="4"/><path d="M8 17V31M40 17V31M23 36H25"/>`,
    lang: `<circle cx="24" cy="24" r="16"/><path d="M8 24H40M24 8Q13 24 24 40M24 8Q35 24 24 40"/>`,
    edit: `<path d="M10 38L12 29L31 10L38 17L19 36ZM27 14L34 21"/>`,
    tut: `<path d="M4 20L24 11L44 20L24 29ZM12 25V33Q24 41 36 33V25M44 20V31"/>`,
    story: `<rect x="7" y="11" width="34" height="26" rx="4"/><path d="M20 18L31 24L20 30Z" fill="currentColor"/>`,
    new: `<path d="M24 9V39M9 24H39"/>`, home: `<path d="M8 23L24 9L40 23M13 21V39H35V21M21 39V29H27V39"/>`,
    gc: `<path d="M16 9H32V20Q32 30 24 30Q16 30 16 20ZM16 13H9Q9 23 17 24M32 13H39Q39 23 31 24M24 30V36M16 39H32"/>`,
    icloud: `<path d="M14 35Q6 35 6 27Q6 20 14 20Q16 11 25 11Q34 11 36 20Q43 21 43 28Q43 35 35 35Z"/>`,
    credits: `<path d="M24 6L29.4 18.2L42.6 19.5L32.6 28.3L35.5 41.2L24 34.5L12.5 41.2L15.4 28.3L5.4 19.5L18.6 18.2Z"/>`,
    del: `<path d="M10 14H38M19 14V9H29V14M13 14L15 40H33L35 14M20 21V33M28 21V33"/>`,
  };
  const sico = k => `<svg class="gs-i" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round">${SI[k] || SI.credits}</svg>`;
  document.head.insertAdjacentHTML("beforeend", `<style id="gcSet">
  .box.y-setbox{background:linear-gradient(180deg,#141c52,#0a0f2e)!important;border:0!important;border-image:none!important;border-radius:22px!important;box-shadow:inset 0 0 0 2px ${N},0 0 28px rgba(45,226,230,.35),0 16px 40px rgba(0,0,0,.6)!important;color:#fff}
  .box.y-setbox h3{font-family:var(--display);font-style:italic;font-size:26px;letter-spacing:1.5px;color:#fff;text-shadow:0 0 14px rgba(45,226,230,.7)}
  .y-setbox .gs-head{display:flex;align-items:center;gap:11px;margin:2px 0 10px;padding:9px 11px;border-radius:14px;background:linear-gradient(100deg,rgba(255,138,26,.28),rgba(45,226,230,.12));box-shadow:inset 0 0 0 1.5px rgba(255,138,26,.7)}
  .y-setbox .gs-head .gs-av{flex:none;width:52px;height:52px;border-radius:12px;overflow:hidden;background:${D};box-shadow:inset 0 0 0 2px ${N}}
  .y-setbox .gs-head .gs-av svg{width:100%;height:100%;display:block}
  .y-setbox .gs-head b{display:block;font:800 italic 20px/1 var(--display);letter-spacing:.6px}
  .y-setbox .gs-head small{display:block;margin-top:3px;font-weight:700;font-size:12px;color:#aebcf2}
  .y-setbox .gs-head em{margin-left:auto;font:800 italic 22px/1 var(--display);color:${O}}
  .y-setbox .y-set h6{color:${N};font-size:12.5px;letter-spacing:1.6px;margin:13px 4px 6px}
  .y-setbox .y-grp{background:${D};border-radius:14px;box-shadow:inset 0 0 0 1.5px #2a3470}
  .y-setbox .y-row{min-height:50px;padding:6px 11px;gap:11px}
  .y-setbox .y-row+.y-row{box-shadow:inset 0 1.5px 0 #1e2760}
  .y-setbox .y-row:active{background:rgba(45,226,230,.1)}
  .y-setbox .gs-i{flex:none;width:34px;height:34px;padding:6px;box-sizing:border-box;border-radius:10px;color:${N};background:rgba(45,226,230,.12);box-shadow:inset 0 0 0 1.5px rgba(45,226,230,.55)}
  .y-setbox .y-row b small{color:#aebcf2}
  .y-setbox .y-row>em{color:${O}}
  .y-setbox .y-row>i{color:${N};opacity:.9;font-size:20px}
  .y-setbox .y-sw{background:#1e2760;box-shadow:inset 0 0 0 1.5px #3a4696}
  .y-setbox .y-sw.on{background:${O};box-shadow:0 0 10px rgba(255,138,26,.7)}
  .y-setbox .y-grp.gs-q{display:grid;grid-template-columns:repeat(auto-fit,minmax(86px,1fr));gap:7px;background:none;box-shadow:none;overflow:visible}
  .y-setbox .gs-q .y-row{flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:92px;padding:9px 6px;border-radius:14px;background:${D};box-shadow:inset 0 0 0 1.5px #2a3470;text-align:center}
  .y-setbox .gs-q .y-row.gs-on{box-shadow:inset 0 0 0 2px ${O},0 0 12px rgba(255,138,26,.35)}
  .y-setbox .gs-q .y-row.gs-on .gs-i{color:${O};background:rgba(255,138,26,.14);box-shadow:inset 0 0 0 1.5px rgba(255,138,26,.7)}
  .y-setbox .gs-q .y-row b{flex:none;font-size:13.5px}
  .y-setbox .gs-q .y-row>i{display:none}
  .y-setbox .gs-q .y-row .gs-i{width:40px;height:40px}
  .y-setbox .gs-q .y-row[data-set="test"]{order:9;grid-column:1/-1;flex-direction:row;min-height:50px;justify-content:flex-start;text-align:left;padding:6px 11px;gap:11px}
  .y-setbox .gs-q .y-row[data-set="test"] b{flex:1}.y-setbox .gs-q .y-row[data-set="test"]>i{display:block}.y-setbox .gs-q .y-row[data-set="test"] .gs-i{width:34px;height:34px}
  .y-setbox .y-row.dng .gs-i{color:#ff6a84;background:rgba(255,90,120,.12);box-shadow:inset 0 0 0 1.5px rgba(255,90,120,.6)}
  .y-setbox .y-grp.y-del{box-shadow:inset 0 0 0 1.5px rgba(255,90,120,.55)}
  .y-setbox .y-ver{color:#aebcf2;letter-spacing:.4px}
  /* 13 Ara 2026 (kullanıcı: "ayarlar ekranını da tamamen değiştirelim"): neon çizgili gece görünümü yerine oyunun kalın çizgili, dolu renkli dili:
     her satır ayrı bir kart, her ayarın kendi renginde dolu simge kutusu, bölüm başlıkları sarı etiket, büyük yeşil anahtarlar. İçerik ve işlevler aynı. */
  .box.y-setbox{background:linear-gradient(180deg,#27318a,#141a52)!important;border-radius:20px!important;box-shadow:inset 0 0 0 3px #4352b8,inset 0 5px 0 3px rgba(255,255,255,.08),0 7px 0 #080b2a,0 18px 40px rgba(0,0,0,.55)!important}
  .box.y-setbox h3{font-style:italic;font-size:27px;letter-spacing:1.2px;color:#fff;text-shadow:0 3px 0 #0a1038!important}
  .y-setbox .gs-head{margin:2px 0 12px;padding:10px 12px;border-radius:15px;background:linear-gradient(100deg,#3f7bff,#6a34d8);box-shadow:inset 0 0 0 2px rgba(255,255,255,.35),inset 0 -16px 18px rgba(10,16,56,.25),0 4px 0 #0a0f38}
  .y-setbox .gs-head .gs-av{width:54px;height:54px;border-radius:14px;background:#0f1548;box-shadow:0 0 0 2.5px #fff,0 3px 0 2.5px rgba(10,16,56,.5)}
  .y-setbox .gs-head b{color:#fff;text-shadow:0 2px 0 rgba(10,16,56,.5)} .y-setbox .gs-head small{color:#e3e9ff}
  .y-setbox .gs-head em{padding:5px 9px 4px;border-radius:10px;background:#0f1548;color:#ffd76a;font-size:20px;box-shadow:inset 0 0 0 2px rgba(255,215,106,.5)}
  .y-setbox .y-set h6{display:table;margin:14px 2px 7px;padding:4.5px 9px 3.5px;border-radius:7px;background:linear-gradient(180deg,#ffd76a,#ffb21a);color:#3a2200;font-size:12px;letter-spacing:1.2px;box-shadow:0 2px 0 #9a6400}
  .y-setbox .y-grp{display:flex;flex-direction:column;gap:7px;background:none;box-shadow:none;overflow:visible;border-radius:0;padding-bottom:3px}
  .y-setbox .y-row,.y-setbox .y-row+.y-row{min-height:56px;padding:8px 11px;border-radius:14px;background:linear-gradient(180deg,#303c9c,#222b78);box-shadow:inset 0 0 0 2px #4a59c0,inset 0 3px 0 2px rgba(255,255,255,.07),0 3.5px 0 #0a0f38;transition:transform .1s}
  .y-setbox .y-row:active{background:linear-gradient(180deg,#303c9c,#222b78);transform:translateY(2.5px);box-shadow:inset 0 0 0 2px #4a59c0,0 1px 0 #0a0f38}
  .y-setbox .gs-i,.y-setbox .y-row.dng .gs-i,.y-setbox .gs-q .y-row.gs-on .gs-i{width:38px;height:38px;padding:7px;border-radius:11px;color:#fff;background:linear-gradient(180deg,var(--k1,#6aa8ff),var(--k2,#2552d8));box-shadow:inset 0 0 0 2px rgba(255,255,255,.4),0 2.5px 0 rgba(10,16,56,.55);stroke-width:4}
  .y-setbox .y-row b{font-size:15.5px} .y-setbox .y-row b small{margin-top:2px;color:#c3ccf5}
  .y-setbox .y-row>i{display:grid;place-items:center;flex:none;width:24px;height:24px;border-radius:50%;background:#141a52;color:#fff;opacity:1;font-size:16px;line-height:1;box-shadow:inset 0 0 0 1.5px #4a59c0}
  .y-setbox .y-row>em{padding:4px 9px 3px;border-radius:9px;background:#141a52;color:#ffe08a;box-shadow:inset 0 0 0 1.5px #4a59c0}
  .y-setbox .y-sw{width:54px;height:28px;border-radius:14px;background:#141a52;box-shadow:inset 0 0 0 2px #4a59c0}
  .y-setbox .y-sw::after{left:4px;top:4px;width:20px;height:20px;background:#8d96c8;box-shadow:0 2px 0 rgba(0,0,0,.35);transition:left .15s}
  .y-setbox .y-sw.on{background:linear-gradient(180deg,#4ff0a8,#12b86e);box-shadow:inset 0 0 0 2px rgba(255,255,255,.5)} .y-setbox .y-sw.on::after{left:30px;background:#fff}
  .y-setbox .y-grp.gs-q{display:grid;gap:7px}
  .y-setbox .gs-q .y-row{min-height:104px;padding:11px 6px 10px;gap:7px}
  .y-setbox .gs-q .y-row.gs-on{box-shadow:inset 0 0 0 2px #4ff0a8,inset 0 3px 0 2px rgba(255,255,255,.07),0 3.5px 0 #0a0f38}
  .y-setbox .gs-q .y-row .gs-i{width:44px;height:44px} .y-setbox .gs-q .y-row b{font-size:14px}
  .y-setbox .gs-q .y-row[data-set="test"]{min-height:56px;padding:8px 11px}
  .y-setbox .gs-q .y-row[data-set="test"] .gs-i{width:38px;height:38px}
  .y-setbox .gs-q .y-row[data-set="test"]>i{display:grid}
  .y-setbox .y-grp.y-del{margin-top:14px;box-shadow:none}
  .y-setbox .y-row.dng{background:linear-gradient(180deg,#6a1c38,#3e1024);box-shadow:inset 0 0 0 2px #ff5a72,0 3.5px 0 #0a0f38} .y-setbox .y-row.dng b{color:#ffd0d8} .y-setbox .y-row.dng b small{color:#ff9aae}
  .y-setbox .y-ver{margin-top:12px;color:#aebcf2;opacity:.9}
  .y-setbox .y-row[data-set="snd"]{--k1:#ffa23a;--k2:#e0560c}
  .y-setbox .y-row[data-set="vib"]{--k1:#b98cff;--k2:#6a34d8}
  .y-setbox .y-row[data-set="lang"]{--k1:#4fd6f0;--k2:#128fc0}
  .y-setbox .y-row[data-set="test"]{--k1:#8f7bff;--k2:#4a2fd0}
  .y-setbox .y-row[data-set="edit"]{--k1:#ffa23a;--k2:#e0560c}
  .y-setbox .y-row[data-set="tut"]{--k1:#4ff0a8;--k2:#0fa060}
  .y-setbox .y-row[data-set="story"]{--k1:#ff7aa8;--k2:#d02a66}
  .y-setbox .y-row[data-set="home"]{--k1:#6aa8ff;--k2:#2552d8}
  .y-setbox .y-row[data-set="new"]{--k1:#6aa8ff;--k2:#2552d8}
  .y-setbox .y-row[data-set="gc"]{--k1:#ffd76a;--k2:#e09a00}
  .y-setbox .y-row[data-set="icloud"]{--k1:#4fd6f0;--k2:#128fc0}
  .y-setbox .y-row[data-set="credits"]{--k1:#ffd76a;--k2:#e09a00}
  .y-setbox .y-row[data-set="del"]{--k1:#ff7a86;--k2:#d0223e}
  </style>`);
  if(typeof window.openSettings === "function"){ const o = window.openSettings;
    window.openSettings = function(){ const x = o.apply(this, arguments); try{
      const box = document.querySelector(".box.y-setbox"), set = box && box.querySelector(".y-set"); if(!set) return x;
      set.querySelectorAll(".y-row").forEach(b => { const k = b.dataset.set, im = b.querySelector("img"), on = !!b.querySelector(".y-sw.on");
        if(im) im.outerHTML = sico(k === "snd" && !on ? "sndOff" : k); if(b.querySelector(".y-sw")) b.classList.toggle("gs-on", on); });
      const g = set.querySelector(".y-grp"); if(g) g.classList.add("gs-q");
      if(typeof S !== "undefined" && S && S.name){ const av = document.querySelector("#vHub svg.avatar"), tm = typeof S.team === "string" ? S.team : "";
        set.insertAdjacentHTML("afterbegin", `<div class="gs-head">${av ? `<span class="gs-av">${av.outerHTML}</span>` : ""}<div><b>${String(S.name).replace(/[<>&]/g, "")}</b><small>${[tm, typeof S.season === "number" ? Lg("Sezon " + S.season, "Season " + S.season) : ""].filter(Boolean).join(" · ")}</small></div><em>#${S.num != null ? S.num : ""}</em></div>`); }
    }catch(err){ console.error("[gece ayarlar]", err); } return x; }; }
  /* 12 Ara 2026 (kullanıcı: "maç başlama ekranını da güncelleyelim"): maç öncesi pencere gece arenası tasarımında.
     İki takım spot ışığı altında karşı karşıya (bizim taraf turkuaz, rakip turuncu), ortada eğik VS rozeti; bilgi satırları çizilmiş simgeli koyu kutular;
     başlat düğmesi turuncu ve hafifçe nabız atar. İçerik ve düğmelerin işi oyunun kendi kodunda, değişmedi. */
  const PI = {
    str: `<path d="M24 6L29.6 18L42 19.6L32.8 28.4L35.2 41L24 34.8L12.8 41L15.2 28.4L6 19.6L18.4 18Z"/>`,
    form: `<path d="M6 40H42M11 40V27M21 40V16M31 40V22M41 40V9"/>`,
    court: `<rect x="5" y="10" width="38" height="28" rx="3"/><path d="M24 10V38M5 18H12V30H5M43 18H36V30H43"/><circle cx="24" cy="24" r="5"/>`,
    wx: `<path d="M30 8A17 17 0 1 0 40 32A14 14 0 0 1 30 8Z"/>`,
    me: `<path d="M27 4L11 27H22L19 44L37 20H25Z"/>`,
    goal: `<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="9"/><circle cx="24" cy="24" r="2" fill="currentColor"/>`,
  };
  /* 13 Ara 2026 (kullanıcı: "maçı başlat deyince soldaki emojileri değiştirelim"): ince çizgi simgeler yerine oyunun dolu, renkli simge dili (koyu çerçeve + geçişli dolgu) */
  const OK_ = "#0a1038", GR_ = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const PN = {
    str: GR_("g", "#fff6a8", "#ffae1a") + `<path d="M24 3 l6.3 13 14.2 1.9 -10.4 9.9 2.6 14.1 -12.7 -6.9 -12.7 6.9 2.6 -14.1 -10.4 -9.9 14.2 -1.9z" fill="url(#g)" stroke="${OK_}" stroke-width="3" stroke-linejoin="round"/><path d="M24 9 l-4.4 9 -9 1.2 4 3.6z" fill="#fff" opacity=".55"/>`,
    form: GR_("g", "#7df0ff", "#2f6bff") + GR_("h", "#ffc46a", "#f07a12") + `<rect x="5" y="26" width="10" height="17" rx="2.5" fill="url(#g)" stroke="${OK_}" stroke-width="3"/><rect x="19" y="16" width="10" height="27" rx="2.5" fill="url(#g)" stroke="${OK_}" stroke-width="3"/><rect x="33" y="6" width="10" height="37" rx="2.5" fill="url(#h)" stroke="${OK_}" stroke-width="3"/><path d="M6 15 L18 8 l3 4 9 -8" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" opacity=".9"/>`,
    court: GR_("g", "#ffcf8a", "#e08a3a") + `<rect x="3" y="9" width="42" height="30" rx="4" fill="url(#g)" stroke="${OK_}" stroke-width="3"/><path d="M24 10 V38 M4.5 17 H12 V31 H4.5 M43.5 17 H36 V31 H43.5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="24" cy="24" r="5.5" fill="none" stroke="#fff" stroke-width="2.2"/><circle cx="7.5" cy="24" r="1.8" fill="#ff5a1a"/><circle cx="40.500" cy="24" r="1.8" fill="#ff5a1a"/>`,
    wx: GR_("g", "#fff6a8", "#ffae1a") + GR_("h", "#ffffff", "#c9d8ff") + `<g stroke="#ffc21a" stroke-width="3" stroke-linecap="round"><path d="M18 3 v4 M5 16 h4 M8 6.500 l3 3 M28 6.500 l-3 3"/></g><circle cx="18" cy="17" r="9" fill="url(#g)" stroke="${OK_}" stroke-width="3"/><path d="M14 42 Q5 42 5 34.500 Q5 28 12 27.500 Q14 20 22.500 20 Q30 20 32.500 26.500 Q44 26 44 34.500 Q44 42 36 42Z" fill="url(#h)" stroke="${OK_}" stroke-width="3" stroke-linejoin="round"/>`,
    me: GR_("g", "#fff6a8", "#ff9a1a") + `<path d="M28 2 L8 27 H21 L17 46 L40 19 H26Z" fill="url(#g)" stroke="${OK_}" stroke-width="3" stroke-linejoin="round"/><path d="M26 8 L14 23 H21Z" fill="#fff" opacity=".6"/>`,
    goal: GR_("g", "#ff8a7a", "#e02a3a") + `<circle cx="22" cy="26" r="19" fill="#fff" stroke="${OK_}" stroke-width="3"/><circle cx="22" cy="26" r="13" fill="url(#g)"/><circle cx="22" cy="26" r="7.500" fill="#fff"/><circle cx="22" cy="26" r="3" fill="url(#g)"/><path d="M22 26 L42 6" stroke="${OK_}" stroke-width="6" stroke-linecap="round"/><path d="M22 26 L42 6" stroke="#ffc21a" stroke-width="2.800" stroke-linecap="round"/><path d="M36 3 L45 3 L45 12Z" fill="#7df0ff" stroke="${OK_}" stroke-width="2" stroke-linejoin="round"/>`,
  };
  const PNC = {}, pico = k => PN[k] ? `<img class="gp-i gp-n" alt="" draggable="false" src="${PNC[k] || (PNC[k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><defs></defs>${PN[k]}</svg>`))}">`
    : `<svg class="gp-i" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PI[k]}</svg>`;
  document.head.insertAdjacentHTML("beforeend", `<style id="gcPre">
  .box.preview .pv-top b{color:#aebcf2;font-style:italic;letter-spacing:1px}
  .box.preview .pv-vs{position:relative;overflow:hidden;align-items:center;padding:16px 4px 13px;margin:2px 0 10px;border-radius:6px;
    background:radial-gradient(60% 95% at 18% 0,rgba(45,226,230,.42),rgba(45,226,230,0) 70%),radial-gradient(60% 95% at 82% 0,rgba(255,138,26,.42),rgba(255,138,26,0) 70%),linear-gradient(180deg,#0a0f2c 0,#141b52 62%,#2a2466 62%,#191642 100%);
    box-shadow:inset 0 0 0 2px #2de2e6,0 0 16px rgba(45,226,230,.35)}
  .box.preview .pv-vs::before{content:"";position:absolute;left:0;right:0;top:62%;height:2px;background:rgba(255,255,255,.22)}
  .box.preview .pv-vs::after{content:"";position:absolute;left:50%;top:62%;width:74px;height:26px;margin:-13px 0 0 -37px;border-radius:50%;border:2px solid rgba(255,255,255,.2)}
  .box.preview .pv-vs .tm{position:relative;z-index:1;gap:2px;animation:gpIn .45s cubic-bezier(.2,1.4,.4,1) both}
  .box.preview .pv-vs .tm:last-child{animation-name:gpInR}
  @keyframes gpIn{from{transform:translateX(-46px);opacity:0}} @keyframes gpInR{from{transform:translateX(46px);opacity:0}}
  .box.preview .pv-vs .tm>svg,.box.preview .pv-vs .tm>img{filter:drop-shadow(0 0 10px rgba(45,226,230,.75)) drop-shadow(0 4px 0 rgba(0,0,0,.35))}
  .box.preview .pv-vs .tm:last-child>svg,.box.preview .pv-vs .tm:last-child>img{filter:drop-shadow(0 0 10px rgba(255,138,26,.8)) drop-shadow(0 4px 0 rgba(0,0,0,.35))}
  .box.preview .pv-vs .tm b{font:800 italic 19px/1.05 var(--display);letter-spacing:.6px;margin-top:8px;text-shadow:0 2px 0 rgba(0,0,0,.4)}
  .box.preview .pv-vs .tm small{display:inline-block;margin-top:4px;padding:3px 8px 2px;background:#0d1330;box-shadow:inset 0 0 0 1.5px #2de2e6;color:#fff;font-size:11px}
  .box.preview .pv-vs .tm:last-child small{box-shadow:inset 0 0 0 1.5px #ff8a1a}
  .box.preview .pv-vs .tm small:empty{display:none}
  .box.preview .pv-vs .vs{position:relative;z-index:2;flex:none;padding:5px 11px 3px;font:800 italic 30px/1 var(--display);color:#fff;background:linear-gradient(180deg,#ffa23d,#e8641a);transform:skewX(-10deg);
    box-shadow:0 0 0 2px #fff,0 0 18px rgba(255,138,26,.9),0 4px 0 rgba(0,0,0,.35);text-shadow:0 2px 0 rgba(120,40,0,.6);animation:gpVs .5s .2s cubic-bezier(.2,1.9,.4,1) both}
  @keyframes gpVs{from{transform:skewX(-10deg) scale(2.6);opacity:0}}
  .box.preview .pv-row{margin-top:5px;padding:8px 10px;border-top:0;border-radius:4px;background:#0d1330;box-shadow:inset 0 0 0 1.5px #2a3470}
  .box.preview .pv-row>span{display:flex;align-items:center;gap:8px;color:#aebcf2}
  .box.preview .gp-i{flex:none;width:22px;height:22px;padding:4px;box-sizing:content-box;color:#2de2e6;background:rgba(45,226,230,.1);box-shadow:inset 0 0 0 1.5px rgba(45,226,230,.55);border-radius:4px}
  .box.preview .gp-i.gp-n{width:30px;height:30px;padding:0;background:none;box-shadow:none;border-radius:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
  /* 13 Ara 2026 (kullanıcı: "günlük ödül ekranı biraz daha gelişebilir"): seri rozeti ve 7 basamaklı yol, ödüllerin arkasında dönen ışınlar, parlayan kartlar, atan "bugün" çerçevesi, ışıldayan 7. gün */
  #modal .box.daily-rew .dr2-streak{align-items:center;gap:10px;padding:10px 12px 20px;background:linear-gradient(180deg,#1a2356,#0d1330);box-shadow:inset 0 0 0 2px #3a4690,inset 0 1px 0 rgba(255,255,255,.14)}
  #modal .box.daily-rew .dr2-streak b{position:relative;width:46px;height:46px;display:grid;place-items:center;font-size:27px;color:#3a1c00;border-radius:50%;background:radial-gradient(circle at 35% 28%,#fff3b0,#ffc21a 55%,#f07a12);box-shadow:0 0 0 3px #0a1038,0 0 16px rgba(255,170,40,.75);animation:gpStk 1.6s ease-in-out infinite}
  #modal .box.daily-rew .dr2-streak b::before{content:"";position:absolute;inset:-9px;border-radius:50%;background:conic-gradient(from 0deg,rgba(255,200,60,0),rgba(255,200,60,.85),rgba(255,200,60,0) 35%,rgba(255,200,60,0));-webkit-mask:radial-gradient(circle,transparent 61%,#000 63%);mask:radial-gradient(circle,transparent 61%,#000 63%);animation:gpSpin 2.4s linear infinite}
  #modal .box.daily-rew .dr2-streak span{font-size:17px;letter-spacing:2px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.4)}
  #modal .box.daily-rew .dr2-streak i{left:12px;right:12px;bottom:7px;height:7px;border-radius:4px;background:#1b2452;box-shadow:inset 0 0 0 1px #0a1038;overflow:hidden}
  #modal .box.daily-rew .dr2-streak i::after{border-radius:4px;background:linear-gradient(90deg,#ff8a2a,#ffcf40);box-shadow:0 0 8px rgba(255,190,60,.9)}
  #modal .box.daily-rew .dr2-streak i::before{content:"";position:absolute;inset:0;z-index:1;background:repeating-linear-gradient(90deg,transparent 0,transparent calc(100%/7 - 2px),#0a1038 calc(100%/7 - 2px),#0a1038 calc(100%/7))}
  #modal .box.daily-rew .dr2-hero{position:relative;gap:8px;padding:12px 0 4px;isolation:isolate}
  #modal .box.daily-rew .dr2-hero::before{content:"";position:absolute;left:50%;top:50%;width:340px;height:340px;margin:-170px 0 0 -170px;z-index:-1;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,207,64,.2) 0 9deg,rgba(255,207,64,0) 9deg 22deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 62%);mask:radial-gradient(circle,#000 18%,transparent 62%);animation:gpSpin 14s linear infinite;pointer-events:none}
  #modal .box.daily-rew .dr2-t{position:relative;overflow:hidden;padding:11px 4px 9px;border-radius:6px;background:linear-gradient(180deg,#4a3a0e,#221c33 70%);box-shadow:inset 0 0 0 2px #ffcf40,inset 0 2px 0 2px rgba(255,255,255,.18),0 4px 0 #0a1038,0 0 18px rgba(255,207,64,.45)}
  #modal .box.daily-rew .dr2-t::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-60%;width:38%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.5),rgba(255,255,255,0));transform:skewX(-18deg);animation:gpShine 2.6s ease-in-out infinite}
  #modal .box.daily-rew .dr2-t:nth-child(2)::after{animation-delay:.35s} #modal .box.daily-rew .dr2-t:nth-child(3)::after{animation-delay:.7s} #modal .box.daily-rew .dr2-t:nth-child(4)::after{animation-delay:1.05s}
  #modal .box.daily-rew .dr2-t img,#modal .box.daily-rew .dr2-t svg,#modal .box.daily-rew .dr2-t canvas{width:52px;height:52px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45));animation:gpFloat 2.2s ease-in-out infinite}
  #modal .box.daily-rew .dr2-t:nth-child(2) img,#modal .box.daily-rew .dr2-t:nth-child(2) svg,#modal .box.daily-rew .dr2-t:nth-child(2) canvas{animation-delay:.3s} #modal .box.daily-rew .dr2-t:nth-child(3) img,#modal .box.daily-rew .dr2-t:nth-child(3) svg{animation-delay:.6s}
  #modal .box.daily-rew .dr2-t b{font-size:23px;text-shadow:0 2px 0 rgba(0,0,0,.45)}
  #modal .box.daily-rew .dr2-d{border-radius:5px;padding:6px 2px 7px;background:linear-gradient(180deg,#141c48,#0b102c);box-shadow:inset 0 0 0 1.5px #303c80}
  #modal .box.daily-rew .dr2-d.past{opacity:1;background:linear-gradient(180deg,#123a2c,#0b1c22);box-shadow:inset 0 0 0 1.5px #2fbf71}
  #modal .box.daily-rew .dr2-d.past .dr2-i{opacity:.45;filter:saturate(.5)} #modal .box.daily-rew .dr2-d.past small{color:#7fe0aa}
  #modal .box.daily-rew .dr2-ok{right:-3px;top:-3px;width:17px;height:17px;border-radius:50%;font-size:10px;line-height:17px;box-shadow:0 0 0 2px #0a1038}
  #modal .box.daily-rew .dr2-d.now{background:linear-gradient(180deg,#4a3a0e,#221c33);animation:gpNow 1.4s ease-in-out infinite}
  #modal .box.daily-rew .dr2-d.big{position:relative;overflow:hidden;background:linear-gradient(180deg,#4a1d86,#1a0e40);box-shadow:inset 0 0 0 2px #c08aff,0 0 14px rgba(182,120,255,.5)}
  #modal .box.daily-rew .dr2-d.big::after{content:"";position:absolute;top:-20%;bottom:-20%;left:-40%;width:26%;background:linear-gradient(100deg,rgba(255,255,255,0),rgba(255,255,255,.4),rgba(255,255,255,0));transform:skewX(-18deg);animation:gpShine 3.2s ease-in-out infinite}
  #modal .box.daily-rew .dr2-d.big small{color:#ffe08a;letter-spacing:1.6px} #modal .box.daily-rew .dr2-d.big small::before{content:"★ "} #modal .box.daily-rew .dr2-d.big small::after{content:" ★"}
  #modal .box.daily-rew .dr2-d.big.now{box-shadow:inset 0 0 0 2px #ffcf40,0 0 16px rgba(255,207,64,.6)}
  @keyframes gpSpin{to{transform:rotate(360deg)}} @keyframes gpStk{0%,100%{transform:scale(1)}50%{transform:scale(1.07)}}
  @keyframes gpShine{0%,55%{left:-60%}100%{left:130%}} @keyframes gpFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  @keyframes gpNow{0%,100%{box-shadow:inset 0 0 0 2px #ffcf40,0 0 6px rgba(255,207,64,.35)}50%{box-shadow:inset 0 0 0 2px #fff0a8,0 0 16px rgba(255,207,64,.85)}}
  .box.preview .pv-warn{border-radius:4px;background:rgba(255,138,26,.14);box-shadow:inset 0 0 0 1.5px rgba(255,138,26,.6)}
  .box.preview .pv-sel{border-radius:4px}
  #modal .box.preview .btn.green{border-image-source:url(assets/ui/btn-orange.png);background-color:#f07b1d;text-shadow:0 2px 0 rgba(150,56,0,.6);animation:gpGo 1.5s ease-in-out infinite}
  @keyframes gpGo{0%,100%{filter:drop-shadow(0 0 0 rgba(255,138,26,0))}50%{filter:drop-shadow(0 0 12px rgba(255,138,26,.9))}}
  </style>`);
  const paintPre = () => { const pv = document.querySelector("#modal .box.preview .pv"); if(!pv || pv.dataset.gp) return; pv.dataset.gp = 1;
    const ks = ["str", "form", "court", "wx", "me", "goal"], rows = [...pv.querySelectorAll(".pv-row")], nat = rows.length && !pv.querySelector(".pv-form");
    rows.forEach((r, i) => { const k = (nat ? ["str", "court", "wx", "me", "goal"] : ks)[i], sp = r.firstElementChild; if(k && sp && sp.tagName === "SPAN" && !sp.querySelector(".gp-i")) sp.insertAdjacentHTML("afterbegin", pico(k)); }); };
  if(typeof window.nextModal === "function"){ const o = window.nextModal; window.nextModal = function(){ const x = o.apply(this, arguments); try{ paintPre(); setTimeout(paintPre, 60); }catch(_){} return x; }; }
  window.GC = { v: 1 };
})();
