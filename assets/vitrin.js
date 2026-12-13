/* vitrin.js — 16 Ara 2026 (kullanıcı: "magazada arac esya mulklere her tiklamada ekran yukari cikip geri asagi iniyo ... ayakkabiya tiklayinca
   ... bir ekran acilsa ayakkabilar ciksa yukardan carpi ile cikilsa suan ki gibi kalsa"; taslaklardan seçim: "c olsun bi onu deneyelim")
   Mağaza'da bir kategoriye (Ayakkabı, Bandana, ..., Araçlar, Eşyalar, Mülkler, Koleksiyon) dokununca kategori sayfası yerine tam ekran VİTRİN açılır:
     üstte başlık + bakiye + ✕, ortada seçili ürün büyük (giyilenlerde oyuncunun üstünde), adı, durumu ve tek ana düğme (SATIN AL / GİY / ...),
     altında nadirlik süzgeci ve yatay kaydırılan iki sıra ürün kartı. Karta dokununca vitrin o ürüne geçer.
   ✕ mağaza ana sayfasına döner; sayfa açılmadan önceki kaydırma yerine geri gelir (yukarı zıplamaz).
   magaza2.js'in kategori sayfasını (pg-cat) yeniden düzenler; ürün, satın alma ve giyme işleri magaza2/magaza3'te kalır. Kutu Aç ve Dolabım değişmez. */
(function(){
  "use strict";
  if(typeof renderShop !== "function" || !window.M2_LAYOUT) return;
  const T = (tr, en) => Lg(tr, en);
  let wasCat = false, keep = -1, auto = "", busy = false;
  const sc = () => document.querySelector("#vShop") && (document.querySelector("#vShop").closest(".content") || document.querySelector(".content"));
  const page = () => document.querySelector("#vShop .m2.st.pg-cat");

  // yeni boyuta geçerken bir sonraki çizime kadar (≤66 ms) eski görüntü ölçeklenip gösterilir; boş kare yanıp sönmesin
  function person0(pc, t){ const g = pc.getContext("2d"), r = Math.min(pc.width/t.width, pc.height/t.height), w = t.width*r, h = t.height*r;
    g.drawImage(t, (pc.width - w)/2, pc.height - h, w, h); }
  function dress(opening){
    const m = page(); if(!m) return;
    m.classList.add("vt"); if(opening) m.classList.add("vt-in");
    if(!m.querySelector(".vt-grip")){ const g = document.createElement("div"); g.className = "vt-grip"; g.setAttribute("aria-hidden", "true"); m.prepend(g); }
    if(opening) openedAt = performance.now();
    showBack();   // açılış geçişi yalnızca ilk açılışta; ürün seçince yeniden oynamaz (ekran gidip gelmesin)
    const pt = m.querySelector(".m2-pt");
    if(pt && !pt.querySelector(".vt-bal")){
      const bal = document.createElement("span"); bal.className = "vt-bal";
      bal.innerHTML = `<i>${fmt(S.money || 0)}</i><i>${typeof gemTx === "function" ? gemTx(S.gems || 0) : (S.gems || 0)}</i>`;
      pt.insertBefore(bal, pt.querySelector(".m2-back"));
      const bk = pt.querySelector(".m2-back"); if(bk){ bk.innerHTML = "✕"; bk.setAttribute("aria-label", T("Kapat", "Close")); }
    }
    const bar = m.querySelector(".m2-bar.v3");
    // 16 Ara 2026 (kullanıcı: "Ayakkabı yarım gözüküyor, oyuncu net olsun"): oyuncu tuvali kutuyu tam doldurur (ayaklar kesilmez)
    // ve ekran piksel yoğunluğunda çizilir (bulanık büyütme yok). person() ölçeği tuval yüksekliğinden aldığı için çizim aynı kalır.
    const pc = bar && bar.querySelector(".m2-pv3:not(.th) canvas");
    if(pc){ const box = pc.parentElement.getBoundingClientRect(), d = Math.min(3, window.devicePixelRatio || 1),
        w = Math.round(box.width*d), h = Math.round(box.height*d);
      if(w > 0 && h > 0 && (pc.width !== w || pc.height !== h)){
        const t = document.createElement("canvas"); t.width = pc.width; t.height = pc.height; t.getContext("2d").drawImage(pc, 0, 0);
        pc.width = w; pc.height = h; try{ person0(pc, t); }catch(e){} } }
    if(bar){
      const sel = m.querySelector(".m2-it.sel, .m3-it.sel");
      if(sel && !bar.querySelector(".vt-big")){   // giyilen ürünlerde oyuncu önizlemesinin yanında ürünün kendisi de büyük
        const th = sel.querySelector(".m2-th"); const pv = bar.querySelector(".m2-pv3:not(.th)");
        if(th && pv){ const b = document.createElement("div"); b.className = "vt-big"; b.innerHTML = th.innerHTML; pv.after(b); }
      }
      return;
    }
    // hiçbir ürün seçili değilse: üstündeki ya da sahip olunan ilk ürün, yoksa ilk ürün vitrine gelir
    const key = (m.querySelector(".m2-ph b") || {}).textContent + "|" + (m.querySelector(".m2-fil .on") || {textContent:""}).textContent;
    if(auto === key) return;
    const cells = [...m.querySelectorAll(".m2-grid .m2-it, .m2-grid .m3-it")];
    const c = cells.find(x => x.querySelector("small.w")) || cells.find(x => x.querySelector("small.ok, .m3-ok")) || cells.find(x => !x.classList.contains("m2-lk")) || cells[0];
    auto = key; if(c){ busy = true; setTimeout(() => { try{ c.click(); } finally { busy = false; } }, 0); }
  }

  const rs = window.renderShop;
  window.renderShop = function(){
    const s = sc(), before = s ? s.scrollTop : 0, m0 = page();
    // ürün seçince sayfa yeniden kurulur: yatay şeritlerin ve vitrinin kaydırması korunur (başa sarıp gidip gelmesin)
    const hs = m0 ? [...m0.querySelectorAll(".m2-grid")].map(g => g.scrollLeft) : null, vs = m0 ? m0.scrollTop : 0;
    const r = rs.apply(this, arguments);
    try{
      const isCat = !!page(), s2 = sc(), opening = isCat && (!wasCat || busy);   // busy: açılıştaki otomatik seçim de açılış sayılır
      if(isCat && !wasCat && keep < 0) keep = before;
      if(!isCat) hideBack();
      if(!isCat && wasCat && s2){ const k = Math.max(0, keep); s2.scrollTop = k; requestAnimationFrame(() => { s2.scrollTop = k; }); setTimeout(() => { s2.scrollTop = k; }, 120); auto = ""; keep = -1; }
      wasCat = isCat;
      document.body.classList.toggle("vt-on", isCat);
      dress(opening);
      const m1 = page();
      if(m1 && hs && !opening){ m1.scrollTop = vs; [...m1.querySelectorAll(".m2-grid")].forEach((g, i) => { if(hs[i]) g.scrollLeft = hs[i]; }); }
    }catch(e){ console.error("[vitrin]", e); }
    return r;
  };
  // kategoriye dokunulduğu anki kaydırma yeri (sekme geçişi önce sıfırlayabiliyor)
  window.addEventListener("click", e => {
    if(page() || !e.target.closest("#vShop .m2.pg-home [data-m2cat]:not(.m2-boxb), #vShop .m2.pg-home [data-m3cat]")) return;
    const s = sc(); keep = s ? s.scrollTop : 0;
    try{ takeSnap(s); }catch(err){ snap = null; }
  }, true);
  // vitrinde seçili karta yeniden dokunmak seçimi kaldırmasın (alt kart kapanırdı; vitrin boş kalmasın)
  window.addEventListener("click", e => {
    if(busy || !page()) return;
    const c = e.target.closest("#vShop .m2.vt .m2-it.sel, #vShop .m2.vt .m3-it.sel"); if(c){ e.stopPropagation(); e.preventDefault(); }
  }, true);
  // başka sekmeye geçince vitrin kapanmış sayılır
  document.addEventListener("click", e => { if(e.target.closest(".nav>button[data-tab]")){ wasCat = false; auto = ""; document.body.classList.remove("vt-on"); } }, true);

  /* ---------- 17 Ara 2026: alttan açılan, sürüklenerek kapanan panel ----------
     Kullanıcı (293 taslağı): "bu olsun sürüklenmeli ama sadece ayakkabı gözüksün yukarda ayakta ki görüntüsü olmasın diğer kısımlar da böyle olsun hepsi".
     Kategori sayfası mağaza ana sayfasının yerine kurulduğu için, panelin arkasındaki karartılmış ana sayfa dokunulan anda alınan bir kopyadır:
     gölge DOM içinde durur (oyunun seçicileri onu görmez), tıklanamaz; tuvaller resim olarak kopyalanır. */
  let snap = null, host = null;
  // 17 Ara 2026 (TestFlight 70, gerçek iPhone: "bir şeye tıklayınca arkadan çıkıyor, kategori açılmıyor"): iOS WebKit'te .content
  // (-webkit-overflow-scrolling:touch) kendi katmanını açar; panel onun içinde hapsolur. Karartma ve arka kopya .content dışında olunca
  // panelin ÜSTÜNE çıkıyor, dokunuş karartmaya düşüp paneli hemen kapatıyordu. İkisi de panelle aynı kabın (.content) içinde durur;
  // üst çubuk bu kabın dışında kaldığı için CSS ile karartılır ve dokunuşu geçirir.
  const layer = () => sc() || document.body;
  let openedAt = 0;
  function takeSnap(s){
    if(!s) return; const cl = s.cloneNode(true), src = [...s.querySelectorAll("canvas")], dst = [...cl.querySelectorAll("canvas")];
    dst.forEach((c, i) => { try{ const o = src[i], r = o.getBoundingClientRect(), im = document.createElement("img"); im.src = o.toDataURL(); im.className = c.className;
      im.style.cssText = c.style.cssText; im.style.width = r.width + "px"; im.style.height = r.height + "px"; c.replaceWith(im); }catch(e){} });
    cl.querySelectorAll("[id]").forEach(e => { if(e.id !== "vShop") e.removeAttribute("id"); });
    const r = s.getBoundingClientRect();
    snap = {html:cl.outerHTML, top:s.scrollTop, rect:{l:r.left, t:r.top, w:r.width, h:r.height}};
  }
  function showBack(){
    if(!document.getElementById("vtDim")){ const d = document.createElement("div"); d.id = "vtDim"; d.addEventListener("click", () => { if(performance.now() - openedAt > 350) close(); }); layer().appendChild(d); }
    else if(document.getElementById("vtDim").parentElement !== layer()) layer().appendChild(document.getElementById("vtDim"));
    if(!snap || (host && host.isConnected)) return;
    host = document.createElement("div"); host.id = "vtBack"; host.setAttribute("aria-hidden", "true"); host.inert = true;
    const R = snap.rect; host.style.cssText = `position:fixed;left:${R.l}px;top:${R.t}px;width:${R.w}px;height:${R.h}px;z-index:13;pointer-events:none;overflow:hidden`;
    const sh = host.attachShadow({mode:"open"});
    const st = [...document.querySelectorAll('style, link[rel="stylesheet"]')].filter(x => x.id !== "vtCss").map(x => x.outerHTML).join("");
    sh.innerHTML = st + `<style>:host{display:block}.content{position:absolute!important;inset:0!important;overflow:hidden!important;margin:0!important}</style>` + snap.html;
    layer().appendChild(host);
    const c = sh.querySelector(".content") || sh.lastElementChild; if(c){ c.scrollTop = snap.top; requestAnimationFrame(() => { c.scrollTop = snap.top; }); }
  }
  function hideBack(){ if(host){ host.remove(); host = null; } snap = null; const d = document.getElementById("vtDim"); if(d) d.style.opacity = ""; }
  // kapat: panel aşağı kayar, sonra mağazanın kendi geri düğmesiyle ana sayfaya dönülür
  let closing = false;
  function close(){
    const m = page(); if(!m || closing) return; closing = true;
    m.classList.remove("vt-in"); m.style.transition = "transform .2s ease-in"; m.style.transform = "translateY(105%)";
    const d = document.getElementById("vtDim"); if(d){ d.style.transition = "opacity .2s"; d.style.opacity = "0"; }
    setTimeout(() => { closing = false; const bk = m.querySelector(".m2-back"); if(bk) bk.click(); const d2 = document.getElementById("vtDim"); if(d2){ d2.style.transition = ""; d2.style.opacity = ""; } }, 190);
  }
  // sürükleme: tutamaçtan / üst başlıktan her zaman; panelin geri kalanından yalnızca panel en üstteyken ve aşağı doğru çekilince.
  // Yatay şerit kaydırması ve panel içi dikey kaydırma bozulmaz (yön ilk 8 pikselde belirlenir).
  let dg = null, eatClick = false;
  function dStart(x, y, t){
    const m = page(); if(!m || closing || !m.contains(t)) return;
    const grip = !!t.closest(".vt-grip, .m2-ph");
    if(!grip && m.scrollTop > 0) return;
    const ib = t.closest(".m3-body"); if(!grip && ib && ib.scrollTop > 0) return;
    dg = {m, x0:x, y0:y, dy:0, on:false, t0:performance.now(), grip};
  }
  function dMove(x, y, ev){
    if(!dg) return; const dy = y - dg.y0, dx = x - dg.x0;
    if(!dg.on){ if(Math.abs(dy) < 8 && Math.abs(dx) < 8) return;
      if(dy > 0 && dy > Math.abs(dx)*1.2){ dg.on = true; dg.m.classList.remove("vt-in"); dg.m.style.transition = "none"; dg.y0 = y; } else { dg = null; return; } }
    dg.dy = Math.max(0, y - dg.y0); dg.m.style.transform = dg.dy ? `translateY(${dg.dy}px)` : "";
    const d = document.getElementById("vtDim"); if(d) d.style.opacity = String(Math.max(0.15, 1 - dg.dy/dg.m.offsetHeight));
    if(ev && ev.cancelable) ev.preventDefault();
  }
  function dEnd(){
    if(!dg) return; const g = dg; dg = null; if(!g.on) return;
    eatClick = true; setTimeout(() => { eatClick = false; }, 60);
    const v = g.dy/Math.max(1, performance.now() - g.t0);
    if(g.dy > g.m.offsetHeight*0.25 || (v > 0.7 && g.dy > 40)) return close();
    g.m.style.transition = "transform .22s cubic-bezier(.2,.8,.2,1)"; g.m.style.transform = "";
    const d = document.getElementById("vtDim"); if(d){ d.style.transition = "opacity .22s"; d.style.opacity = ""; setTimeout(() => { d.style.transition = ""; }, 240); }
  }
  document.addEventListener("touchstart", e => { const t = e.touches[0]; if(e.touches.length === 1) dStart(t.clientX, t.clientY, e.target); else dg = null; }, {passive:true, capture:true});
  document.addEventListener("touchmove", e => { if(!dg) return; const t = e.touches[0]; dMove(t.clientX, t.clientY, e); }, {passive:false, capture:true});
  document.addEventListener("touchend", dEnd, true); document.addEventListener("touchcancel", dEnd, true);
  let mDown = false;   // fare (masaüstünde deneme)
  document.addEventListener("mousedown", e => { if(e.button !== 0 || ("ontouchstart" in window && e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) return; mDown = true; dStart(e.clientX, e.clientY, e.target); }, true);
  document.addEventListener("mousemove", e => { if(mDown) dMove(e.clientX, e.clientY, null); }, true);
  document.addEventListener("mouseup", () => { if(mDown){ mDown = false; dEnd(); } }, true);
  window.addEventListener("click", e => { if(eatClick){ e.stopPropagation(); e.preventDefault(); eatClick = false; } }, true);
  window.addEventListener("resize", () => { if(host){ host.remove(); host = null; } });

  const css = document.createElement("style"); css.id = "vtCss";
  css.textContent = `
  .m2.st.pg-cat.vt{position:fixed;left:0;right:0;bottom:0;top:max(15%, calc(var(--st,0px) + 64px));z-index:15;margin:0;padding:22px 14px calc(var(--sbm,0px) + 14px);display:flex;flex-direction:column;
    overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:none;border-radius:24px 24px 0 0;box-shadow:0 -12px 34px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.12);
    background:radial-gradient(110% 55% at 50% -8%,rgba(70,96,255,.32),transparent 62%),radial-gradient(90% 45% at 110% 105%,rgba(255,110,20,.16),transparent 60%),linear-gradient(#0c1330,#060a17 75%)}
  .m2.st.pg-cat.vt.vt-in{animation:vtIn .22s ease-out}
  .m2.st.pg-cat.vt.vt-in{animation:vtIn .3s cubic-bezier(.2,.8,.2,1)}
  @keyframes vtIn{from{transform:translateY(100%)}to{transform:none}}
  .m2.st.pg-cat.vt::-webkit-scrollbar{display:none}
  .m2.vt .vt-grip{position:absolute;top:0;left:0;right:0;height:22px;cursor:grab;touch-action:none;z-index:2}
  .m2.vt .vt-grip::after{content:"";position:absolute;top:9px;left:50%;width:46px;height:5px;margin-left:-23px;border-radius:3px;background:rgba(255,255,255,.38)}
  #vtDim{position:fixed;inset:0;z-index:14;background:rgba(2,5,14,.66);display:none;-webkit-tap-highlight-color:transparent}
  body.vt-on #vtDim{display:block}
  .m2.vt>*{flex:none} .m2.vt>.m2-st,.m2.vt>.m2-hero,.m2.vt .m2-strip,.m2.vt .m3-hint{display:none!important}
  .m2.vt .m2-ph{order:1;position:static;margin:0;padding:0;background:none}
  .m2.vt .m2-pt{margin:0 0 6px}
  .m2.vt .m2-pt>b{font-size:27px;flex:1}
  .m2.vt .m2-pt>i{display:none}
  .m2.vt .vt-bal{order:8;display:flex;flex-direction:column;align-items:flex-end;gap:3px} .m2.vt .vt-bal i{font:800 12px/1 var(--ui);font-style:normal;color:#ffe08a;display:inline-flex;align-items:center;gap:4px} .m2.vt .vt-bal i img{width:13px;height:13px}
  .m2.vt .m2-back{display:none!important;order:9;background:linear-gradient(180deg,#ff6b84,#e8324f);box-shadow:0 3px 0 #a3203a;font:900 20px/1 var(--ui);color:#fff}
  .m2.vt .m2-back:active{box-shadow:0 1px 0 #a3203a}
  /* sahne: seçili ürün */
  .m2.vt .m2-bar.v3{order:2;position:relative;bottom:auto;margin:0 0 8px;display:grid;grid-template-columns:1fr;justify-items:center;gap:6px;padding:4px 0 0;background:none;box-shadow:none;text-align:center}
  .m2.vt .m2-bar.v3 .m2-bx{display:none}
  .m2.vt .m2-bar.v3 .m2-pv3{width:150px;height:180px;border-radius:20px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 55%,transparent),transparent 70%);box-shadow:none}
  .m2.vt .m2-bar.v3 .m2-pv3 canvas{width:100%!important;height:100%!important;margin:0}
  .m2.vt .m2-bar.v3 .m2-pv3.th{width:230px;height:170px}
  .m2.vt .m2-bar.v3 .m2-pv3.th img.th,.m2.vt .m2-bar.v3 .m2-pv3.th img.mz-art{width:200px!important;height:150px!important}
  .m2.vt .m2-bar.v3 .m2-pv3.th canvas,.m2.vt .m2-bar.v3 .m2-pv3.th svg{width:130px!important;height:130px!important}
  .m2.vt .m2-bar.v3 .m2-pv3.th .m3-em{font-size:96px}
  .m2.vt .m2-bar.v3:has(.vt-big){grid-template-columns:1fr 1fr;align-items:center}
  .m2.vt .vt-big{display:grid;place-items:center;width:100%;height:150px} .m2.vt .vt-big img.th{width:150px;height:110px;object-fit:contain;filter:drop-shadow(0 10px 10px rgba(0,0,0,.5))}
  .m2.vt .vt-big canvas,.m2.vt .vt-big svg{width:110px!important;height:110px!important}
  .m2.vt .m2-bar.v3 .m2-in3{grid-column:1/-1;align-items:center;padding:0;gap:3px}
  .m2.vt .m2-in3 .m2-rr{align-self:center}
  .m2.vt .m2-bar.v3 .m2-in3>b{font:800 italic 30px/1 var(--display,var(--ui));letter-spacing:.6px}
  .m2.vt .m2-in3>small{white-space:normal;text-align:center;max-width:300px}
  .m2.vt .m3-bar .m2-in3 small.m3-d{-webkit-line-clamp:2}
  .m2.vt .m2-sec3{width:250px}
  .m2.vt .m2-buy3{width:100%;max-width:330px;justify-self:center}
  .m2.vt .m2-bar.v3 .m2-buy3 .m2-b{height:54px;font-size:17px}
  .m2.vt .bc-row{order:3;margin:0 0 8px}
  .m2.vt:has(.bc-row) .m2-bar.v3 .m2-pv3{height:160px} .m2.vt:has(.bc-row) .m2-bar.v3 .m2-pv3 canvas{height:100%!important}
  .m2.vt:has(.bc-row)>.m2-grid{grid-template-rows:auto}
  /* süzgeç ve ürünler */
  .m2.vt .m2-fil{order:4;margin:0 -14px;padding:0 14px 8px} .m2.vt .m2-fil button{padding:8px 12px;font-size:12.5px}
  .m2.vt .m3-body{order:5;flex:1;min-height:0;display:flex;flex-direction:column}
  .m2.vt .m3-body{overflow-y:auto;scrollbar-width:none} .m2.vt .m3-body>.m2-lab{margin:2px 0 4px}
  .m2.vt>.m2-grid,.m2.vt .m3-body .m2-grid{order:5;display:grid;grid-auto-flow:column;grid-template-rows:repeat(2,auto);grid-auto-columns:88px;grid-template-columns:none;gap:7px;
    overflow-x:auto;overflow-y:hidden;margin:0 -14px;padding:2px 14px 6px;scrollbar-width:none;align-content:start;-webkit-overflow-scrolling:touch}
  .m2.vt .m3-body .m2-grid{order:0} .m2.vt .m3-body:has(>.m2-lab) .m2-grid{grid-template-rows:auto;flex:none;margin-bottom:6px}
  .m2.vt>.m2-grid::-webkit-scrollbar,.m2.vt .m3-body .m2-grid::-webkit-scrollbar{display:none}
  .m2.vt .m2-it.sel,.m2.vt .m3-it.sel{box-shadow:inset 0 0 0 3px #ffc83d,0 0 12px rgba(255,200,61,.45)}
  .m2.vt .m2-none{order:5}
  body.vt-on .nav{visibility:hidden}
  body.vt-on .topbar{filter:brightness(.34) saturate(.7);pointer-events:none}   /* 17 Ara: panelde üst çubuk karartılmış arka planda kalır; dişli panelle çakışmaz */
  /* 17 Ara 2026: üstte yalnızca ürün (ayakta oyuncu önizlemesi yok), büyük ve ortada; panel tek parça kayar */
  .m2.vt .m2-pt{margin:0 0 4px} .m2.vt .m2-pt>b{font-size:22px}
  .m2.vt .m2-bar.v3 .m2-pv3:not(.th){display:none!important}
  .m2.vt .m2-bar.v3:has(.vt-big){grid-template-columns:1fr}
  .m2.vt .vt-big{width:240px;height:170px;margin:0 auto} .m2.vt .vt-big img.th{width:220px;height:150px}
  .m2.vt .vt-big canvas,.m2.vt .vt-big svg{width:150px!important;height:150px!important}
  .m2.vt .m2-bar .vt-big::before{width:170px;height:170px}
  .m2.vt .m3-body{flex:none;overflow:visible}   /* 16 Ara 2026 (kullanıcı: "çarpı ayarlar dişlisiyle üst üste geliyor, ayarlar her ekranda olmasın"): vitrinde üst çubuk (bakiye + dişli) gizli; dişli yalnızca ana sekmelerde */`;
  document.head.appendChild(css);
  window.VT = {page};
})();
