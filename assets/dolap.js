/* dolap.js — 16 Ara 2026 (kullanıcı: Dolabım taslağı için "yeni olsun ama arka plan renkleri değişsin ayakkabı bandana falan onların")
   Mağaza › DOLABIM vitrin düzeni (örnek 275b): üstte oyuncu büyük ve ortada (sağ üstte tarz bonusu), altında altı yuva tek sırada;
   her yuvanın arka planı mağazadaki kategori rengi (ayakkabı turuncu, bandana kırmızı, bileklik turkuaz, çorap mavi, top sarı, smaç mor).
   Altında o yuvadaki ürünler yana kayan şerit (biçim şeridi ayakkabıda ürünlerin üstünde), en altta Sahada dene · Kombin kaydet · Kombinlerim.
   Kombinler Kombinlerim'e dokununca açılır. Giyme, kombin ve satın alma işleri magaza2.js'te kalır; burası yalnızca yerleşim. */
(function(){
  "use strict";
  if(typeof renderShop !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  const COL = {ayakkabi:["#4fe08a", "#0f9a4a"], bandana:["#ff6a7a", "#c81e3a"], bileklik:["#3fe0d0", "#0f8f96"], corap:["#6aa8ff", "#2552d8"], smac:["#b98cff", "#6a34d8"], dovme:["#ff7ac0", "#c8267e"], top:["#ffc83d", "#e07a00"]};
  let kom = false;

  function dress(){
    const m = document.querySelector("#vShop .m2.dl"); if(!m) return;
    m.classList.add("dv2"); m.classList.toggle("km", kom);
    m.querySelectorAll(".m2-slot[data-m2cat]").forEach(b => { const c = COL[b.dataset.m2cat]; if(c){ b.style.setProperty("--c1", c[0]); b.style.setProperty("--c2", c[1]); } });
    const hero = m.querySelector(".m2-hero"), btns = hero && hero.querySelector(".m2-btns");
    if(btns && !m.querySelector(".dv-act")){
      const act = document.createElement("div"); act.className = "dv-act";
      const kc = (S.kombin || []).length;
      act.innerHTML = `<button class="m2-b" data-m2="saha">▶ ${T("SAHADA DENE", "TRY ON COURT")}</button><button class="m2-b" data-m2="ksave">💾 ${T("KOMBİN KAYDET", "SAVE OUTFIT")}</button><button class="m2-b ${kom ? "on" : ""}" data-dvkom="1">👕 ${T("KOMBİNLERİM", "MY OUTFITS")}${kc ? ` (${kc})` : ""}</button>`;
      const grid = m.querySelector(".m2-grid, .m2-none"); (grid || hero).after(act);
    }
  }
  const rs = window.renderShop;
  window.renderShop = function(){ const r = rs.apply(this, arguments); try{ dress(); }catch(e){ console.error("[dolap]", e); } return r; };
  document.addEventListener("click", e => {
    const b = e.target.closest("#vShop [data-dvkom]"); if(!b) return;
    e.stopPropagation(); try{ SFX.tap(); }catch(_){} kom = !kom; renderShop();
    if(kom) setTimeout(() => { const k = document.querySelector("#vShop .m2.dl .m2-kom"); if(k) k.scrollIntoView({block:"center", behavior:"smooth"}); }, 60);
  }, true);
  document.addEventListener("click", e => { if(e.target.closest(".nav>button[data-tab], #vShop .stabs [data-stab]")) kom = false; }, true);
  /* 17 Ara 2026 (kullanıcı: "aynı kombin birden fazla kez kaydedilmesin"): üstündekiler kayıtlı bir kombinle birebir aynıysa yeni kayıt açılmaz.
     Karşılaştırma magaza2 komSave'in yazdığı alanlarla: her parça için giyili mi, model (m), renk/takım (c), renk tonu (tc); bir de top. Eski yinelenen kayıtlara dokunulmaz. */
  const same = k => {
    if((k.ball || 0) !== ((S.balls && S.balls.on) || 0)) return false;
    for(const c in k.acc){ const a = S.acc[c] || {}, s = k.acc[c];
      if(!!a.on !== !!s.on) return false;
      if(s.on && ((a.m || 0) !== (s.m || 0) || String(a.c) !== String(s.c) || String(a.tc) !== String(s.tc))) return false; }
    return true;
  };
  window.addEventListener("click", e => {
    if(!e.target.closest("#vShop .m2.dl [data-m2='ksave']")) return;
    if(!(S.kombin || []).some(same)) return;
    e.stopPropagation(); e.preventDefault(); try{ SFX.tap(); }catch(_){}
    toast(T("Bu kombin zaten kayıtlı", "This outfit is already saved"), "info");
  }, true);

  const css = document.createElement("style"); css.id = "dolapCss";
  css.textContent = `
  #vShop .m2.dl.dv2{display:flex;flex-direction:column}
  #vShop .m2.dl.dv2>*{flex:none}
  /* 17 Ara 2026 (kullanıcı: "dolapta bandanaya tıklayınca alttaki baloncuk çıkmasın"): Dolabım'da karta dokununca açılan alt ürün çubuğu gizli (giyme dokunuşla olur) */
  #vShop .m2.dl.dv2 .m2-bar{display:none!important}
  /* ("Dövmelerim olmasın, Mağazadan al büyüsün, yazısı uzasın"): başlık satırında yalnızca Mağazadan al, kalan genişliğe uzar */
  #vShop .m2.dl.dv2 .m2-dh [data-m2cat="dovme"]{display:none!important}
  #vShop .m2.dl.dv2 .m2-dh{display:flex;align-items:center;gap:8px}
  #vShop .m2.dl.dv2 .m2-dh [data-stab]{flex:1;min-height:40px;font-size:14.5px;font-weight:800;letter-spacing:.3px;border-radius:12px;padding:0 14px;margin-left:6px}
  /* 16 Ara 2026 (kullanıcı: "arkası da dolap teması olmasın, o kahverengiyi çıkaralım"): ahşap dolap arka planı yerine mağaza vitrinindeki mavi ışık */
  #vShop .m2.dv2 .m2-hero{background:radial-gradient(120% 70% at 50% 30%,#3a4bb8,#1a2266 62%,#111850)!important;box-shadow:inset 0 0 0 2px rgba(120,150,255,.35),0 5px 0 #070b26,0 12px 18px rgba(4,8,30,.55)!important}
  #vShop .m2.dv2 .m2-hero::before{display:none}
  #vShop .m2.dv2 .m2-hero .m2-pv canvas{background:transparent}
  #vShop .m2.dv2 .m2-hero{order:1;position:relative;top:auto;display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px 8px 10px}
  #vShop .m2.dv2 .m2-hero .m2-pv{width:100%;display:flex;justify-content:center;border-radius:14px;background:radial-gradient(60% 75% at 50% 45%,rgba(120,150,255,.38),transparent 72%)}
  #vShop .m2.dv2 .m2-hero .m2-pv canvas{width:156px;height:208px}
  #vShop .m2.dv2 .m2-hero>.m2-slots{position:static}
  #vShop .m2.dv2 .m2-hero .m2-pv u{right:calc(50% - 100px)} #vShop .m2.dv2 .m2-hero .m2-pv s{left:calc(50% - 100px)} #vShop .m2.dv2 .m2-hero .m2-pv em{left:calc(50% - 100px)}
  #vShop .m2.dv2 .m2-slots{display:grid;grid-template-columns:repeat(6,1fr);grid-template-rows:auto;gap:6px;width:100%}
  #vShop .m2.dv2 .m2-slots .m2-btns{display:none}
  #vShop .m2.dv2 .m2-fan{position:absolute;right:10px;top:10px;grid-column:auto;display:block;padding:6px 9px;border-radius:10px;background:rgba(10,8,30,.6)!important}
  #vShop .m2.dv2 .m2-fan span{display:none} #vShop .m2.dv2 .m2-fan b{font-size:12px;color:#7dffb8}
  #vShop .m2.dv2 .m2-slot{padding:6px 1px 5px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--c1) 55%,#1a1440),color-mix(in srgb,var(--c2) 45%,#120c30))!important;
    box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c1) 70%,transparent),0 3px 0 rgba(0,0,0,.45)!important}
  #vShop .m2.dv2 .m2-slot.on{background:linear-gradient(180deg,var(--c1),var(--c2))!important;box-shadow:inset 0 0 0 2.5px #fff,0 3px 0 color-mix(in srgb,var(--c2) 60%,#000),0 0 12px color-mix(in srgb,var(--c1) 70%,transparent)!important}
  #vShop .m2.dv2 .m2-slot small{color:#fff!important;font-size:9.5px;text-shadow:0 1px 0 rgba(0,0,0,.4)}
  #vShop .m2.dv2 .m2-slot img.th,#vShop .m2.dv2 .m2-slot canvas,#vShop .m2.dv2 .m2-slot svg{width:42px!important;height:30px!important}
  #vShop .m2.dv2 .m2-dh{order:2;margin:12px 0 8px} #vShop .m2.dv2 .bc-row{order:3;margin-bottom:8px}
  #vShop .m2.dv2 .m2-grid{order:4;display:grid;grid-auto-flow:column;grid-auto-columns:96px;grid-template-columns:none;overflow-x:auto;margin:0 -14px;padding:2px 14px 6px;scrollbar-width:none}
  #vShop .m2.dv2 .m2-grid::-webkit-scrollbar{display:none} #vShop .m2.dv2 .m2-none{order:4}
  #vShop .m2.dv2 .dv-act{order:5;display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:8px}
  #vShop .m2.dv2 .dv-act .m2-b{padding:12px 3px;font-size:10.5px;white-space:nowrap;letter-spacing:0;color:#fff!important;background:linear-gradient(180deg,#34409e,#232c7c)!important;box-shadow:inset 0 0 0 2px #5f73e0,0 3px 0 #070b26!important}
  #vShop .m2.dv2 .dv-act .m2-b:first-child{background:linear-gradient(180deg,#52e896,#1fa863)!important;box-shadow:0 3px 0 #107a45!important}
  #vShop .m2.dv2 .dv-act .m2-b.on{box-shadow:inset 0 0 0 2px #ffc83d!important}
  #vShop .m2.dv2 .m2-lab,#vShop .m2.dv2 .m2-kom{order:6;display:none} #vShop .m2.dv2.km .m2-lab,#vShop .m2.dv2.km .m2-kom{display:grid} #vShop .m2.dv2.km .m2-lab{display:block;margin-top:12px}
  #vShop .m2.dv2 .et-kb{order:7;margin-top:10px} #vShop .m2.dv2 .m2-bar{order:8}`;
  document.head.appendChild(css);
})();
