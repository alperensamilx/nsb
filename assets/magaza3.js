/* magaza3.js — 15 Ara 2026 (kullanıcı: "Yaşam'daki Varlıklar sekmesinin satın alma kısmı Mağaza'ya gitsin")
   Mağaza › Aksesuar ekranına, "Smaç · Dövme · Top" grubunun altına "ARAÇLAR · EŞYALAR" grubu: Araçlar, Eşyalar, Mülkler, Koleksiyon.
   Kategori kutuları magaza2.js'teki .c2 düğmeleri gibi (96×72 kalın lacivert çizgili simgeler); ürüne dokununca alttaki satın alma kartı (.m2-bar.v3).
   Fiyatlar, haftalık masraflar, moral etkileri ve kayıt değişmez: satın alma oyunun kendi doBuy'ından geçer, kilit ve fiyat MZ.ui.state'ten gelir.
   Varlıklar'da bugüne kadar satılan her şey burada: garaj ve tekne merdivenleri (sıra kilidi aynı), büyük oyuncaklar, günlük eşyalar, elmas koleksiyonları.
   Evler (ev, büyük ev, villa) ve ev/villa tadilatları Yaşam › Evim'de kalır. magaza2.js ve yasam.js'ten sonra yüklenir. */
(function(){
  "use strict";
  if(window.M3 || !window.MZ || !MZ.ui || typeof renderShop !== "function") return;
  const T = (tr, en) => Lg(tr, en), u = MZ.ui, K = MZ.kit;
  const up = s => String(s).toLocaleUpperCase(LANG === "en" ? "en-US" : "tr-TR");
  /* ---------- kategoriler (sıra Yaşam › Varlıklar vitrinindeki gibi) ---------- */
  const HOUSES = ["ev", "buyukev", "villa"];
  const SOLD = () => u.LADS.filter((x, i) => i !== 1).reduce((a, x) => a.concat(x[1]), []).concat(u.TOYS, u.DAILY);   // eskiden Varlıklar'da satılanlar
  const ORDER = {
    arac:["bisiklet", "scooter", "motor", "araba", "sporaraba", "suv", "hiper", "altinAraba", "jetski", "yat", "motoryat", "heli", "jet"],
    esya:["kulaklik", "telefon", "kamera", "evsinema", "oyunodasi", "kiyafet", "saat", "tablo"],
    mulk:["studyo", "kafem", "yazlik", "salon", "dagevi", "ciftlik", "rezidans", "ada"]};
  const has = id => !!u.item(id);
  const ids = k => k === "kol" ? MZ.COLS.reduce((a, C) => a.concat(C.items.map(x => x[0])), []).filter(has)
    : ORDER[k].filter(id => has(id) && SOLD().includes(id) && !HOUSES.includes(id)).concat(SOLD().filter(id => has(id) && !HOUSES.includes(id) && !Object.values(ORDER).some(l => l.includes(id)) && k === "esya"));   // listede olmayan yeni ürün Eşyalar'a düşer
  const CATS = [["arac", () => T("Araçlar", "Vehicles")], ["esya", () => T("Eşyalar", "Items")], ["mulk", () => T("Mülkler", "Property")], ["kol", () => T("Koleksiyon", "Collections")]];
  const COL = {arac:["#5ad1ff", "#1a7fe0"], esya:["#7cf0a0", "#1fa863"], mulk:["#ff9a5c", "#d0501a"], kol:["#e0a8ff", "#8a3ad8"]};

  /* ---------- simgeler (96×72, kalın lacivert çizgi) ---------- */
  const O = 'stroke="#0a1038" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  const SVG = {
    arac: () => G("a", "#6ad8ff", "#1a7fe0") + `<path d="M8 50 V40 Q8 34 15 33 L26 31 L35 19 Q38 15 44 15 H62 Q68 15 72 20 L80 31 Q89 32 89 40 V50 Q89 54 85 54 H12 Q8 54 8 50Z" fill="url(#a)" ${O}/>
      <path d="M33 31 L40 21 H50 V31Z M56 31 V21 H64 Q67 21 69 24 L74 31Z" fill="#dff6ff" stroke="#0a1038" stroke-width="3" stroke-linejoin="round"/><path d="M14 40 H22 M76 40 H84" stroke="#fff3a0" stroke-width="4" stroke-linecap="round"/>
      <circle cx="26" cy="54" r="9" fill="#2b3040" ${O}/><circle cx="26" cy="54" r="3.4" fill="#c9d2f5"/><circle cx="71" cy="54" r="9" fill="#2b3040" ${O}/><circle cx="71" cy="54" r="3.4" fill="#c9d2f5"/><path d="M18 36 Q30 34 40 35" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".6"/>`,
    esya: () => G("a", "#8af5ae", "#1fa863") + `<path d="M22 40 V32 Q22 10 48 10 Q74 10 74 32 V40" fill="none" stroke="#0a1038" stroke-width="10" stroke-linecap="round"/><path d="M22 40 V32 Q22 10 48 10 Q74 10 74 32 V40" fill="none" stroke="#2b3aa8" stroke-width="4.5" stroke-linecap="round"/>
      <rect x="12" y="34" width="20" height="28" rx="8" fill="url(#a)" ${O}/><rect x="64" y="34" width="20" height="28" rx="8" fill="url(#a)" ${O}/><path d="M17 40 V55 M69 40 V55" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".55"/>
      <path d="M43 30 l2.4 5 5.5 .8 -4 3.9 .9 5.4 -4.8 -2.6 -4.8 2.6 .9 -5.4 -4 -3.9 5.5 -.8z" fill="#fff3a0" stroke="#0a1038" stroke-width="2" stroke-linejoin="round"/>`,
    mulk: () => G("a", "#ffb07a", "#d0501a") + G("b", "#fff6e6", "#e8d6bf") + `<path d="M12 64 V34 L32 20 L52 34 V64Z" fill="url(#b)" ${O}/><path d="M7 37 L32 18 L57 37" fill="none" stroke="#0a1038" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 37 L32 18 L57 37" fill="none" stroke="#e0602a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="54" y="22" width="32" height="42" rx="2" fill="url(#a)" ${O}/><path d="M60 30 h6 M74 30 h6 M60 40 h6 M74 40 h6 M60 50 h6 M74 50 h6" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/>
      <rect x="26" y="44" width="12" height="20" rx="1.5" fill="#8a5a2b" stroke="#0a1038" stroke-width="3"/><rect x="18" y="36" width="9" height="8" rx="1" fill="#7df0ff" stroke="#0a1038" stroke-width="2.4"/>`,
    kol: () => G("a", "#f0c8ff", "#8a3ad8") + `<path d="M48 8 L70 22 L64 52 L48 64 L32 52 L26 22Z" fill="url(#a)" ${O}/><path d="M26 22 H70 M48 8 L40 22 L48 64 L56 22Z" fill="none" stroke="#0a1038" stroke-width="2.6" stroke-linejoin="round"/>
      <path d="M33 26 L37 44" stroke="#fff" stroke-width="3.4" stroke-linecap="round" opacity=".7"/><path d="M78 14 l2 4.2 4.6 .6 -3.3 3.2 .8 4.5 -4.1 -2.2 -4.1 2.2 .8 -4.5 -3.3 -3.2 4.6 -.6z M14 44 l1.6 3.3 3.6 .5 -2.6 2.5 .6 3.5 -3.2 -1.7 -3.2 1.7 .6 -3.5 -2.6 -2.5 3.6 -.5z" fill="#fff3a0" stroke="#0a1038" stroke-width="1.8" stroke-linejoin="round"/>`};
  const URL_ = {}, icon = k => URL_[k] || (URL_[k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72">${SVG[k]()}</svg>`));

  /* ---------- durum ---------- */
  let LX = null, SEL = null, ARM = null, skip = false;
  const st = id => u.state(u.item(id));
  const colOf = id => MZ.COLS.find(C => C.items.some(x => x[0] === id));
  const priceH = it => it.gem ? u.gemTx(it.gem) : fmt(u.state(it).price);   // fmt altın simgesini kendi ekler
  const thumb = id => { const it = u.item(id); return MZ.A && MZ.A[id] ? K.artImg(id) : `<span class="m3-em">${it.img ? shopImg(it.img) : it.em ? im(it.em, "") : emo(it.ic, "")}</span>`; };
  function tag(id){ const it = u.item(id), s = st(id);
    if(s.owned || s.up) return `<small class="ok">${T("SENDE", "OWNED")}</small>`;
    if(s.lockBy) return `<small class="lk">🔒 ${T(`Önce ${s.lockBy.nm}`, `${s.lockBy.nm} first`)}</small>`;
    return `<small class="m3-p">${priceH(it)}</small>`; }
  function cell(id){ const it = u.item(id), s = st(id), sel = SEL === id, c = COL[LX][0];
    return `<button class="m2-it m3-it ${sel ? "sel" : ""} ${s.lockBy ? "m2-lk" : ""}" style="--c:${c}" data-m3it="${id}">${s.owned || s.up ? `<i class="m3-ok">✓</i>` : ""}<span class="m2-th">${thumb(id)}</span><b>${it.nm}</b>${tag(id)}</button>`; }
  function bar(){
    if(!SEL || !u.item(SEL)) return ""; const it = u.item(SEL), s = st(SEL), C = colOf(SEL);
    const run = UPKEEP[SEL] ? T(` · haftalık masraf −${fmt(UPKEEP[SEL])}`, ` · upkeep −${fmt(UPKEEP[SEL])} a week`) : "";
    let act;
    if(s.owned || s.up) act = `<span class="m2-b x">✓ ${T("SENDE", "OWNED")}</span>`;
    else if(s.lockBy) act = `<span class="m2-b x">🔒 ${T(`ÖNCE ${up(s.lockBy.nm)}`, `${up(s.lockBy.nm)} FIRST`)}</span>`;
    else if(s.full) act = `<span class="m2-b x">${T("ÇANTA DOLU", "BAG FULL")}</span>`;
    else if(!s.can) act = it.gem ? `<button class="m2-b buy" data-act="gems"><span>${T("ELMAS AL", "GET GEMS")}</span><i>${priceH(it)}</i></button>` : `<span class="m2-b x">${T("YETERSİZ ALTIN", "NOT ENOUGH GOLD")} · ${fmt(s.price)}</span>`;
    else act = `<button class="m2-b buy ${ARM === SEL ? "arm" : ""}" data-m3="buy"><span>${ARM === SEL ? T("ONAYLA", "CONFIRM") : T("SATIN AL", "BUY")}</span><i>${priceH(it)}</i></button>`;
    const sub = C ? T(`${C.tr[0]} koleksiyonu`, `${C.en[0]} collection`) : (CATS.find(c => c[0] === LX) || CATS[0])[1]();
    return `<div class="m2-bar v3 m3-bar" style="--c:${COL[LX][0]}"><button class="m2-bx" data-m3="unsel" aria-label="${T("Kapat", "Close")}">✕</button>
      <div class="m2-pv3 th m3-pv">${thumb(SEL)}</div>
      <div class="m2-in3"><em class="m2-rr">${up(sub)}</em><b>${it.nm}</b><small class="m3-d">${it.desc || ""}${run}</small></div>
      <div class="m2-buy3">${act}</div></div>`;
  }
  function group(){
    const btn = ([k, nm]) => { const l = ids(k), n = l.filter(id => st(id).owned).length;
      return `<button class="c2 m3-c ${LX === k ? "on" : ""}" style="--c1:${COL[k][0]};--c2:${COL[k][1]}" data-m3cat="${k}"><span><img class="ci" src="${icon(k)}" alt=""></span><b>${nm()}</b><i>${n}/${l.length}</i></button>`; };
    return `<div class="m2-lab m2-sec m3-lab">${T("ARAÇLAR · EŞYALAR", "VEHICLES · ITEMS")}</div><div class="m2-cats m3-cats">${CATS.map(btn).join("")}</div>`;
  }
  function body(){
    const l = ids(LX), cols = LX === "kol";
    const head = cols ? `<p class="m3-hint">${T("Yalnızca elmasla alınır; her koleksiyonun dördü tamamlanınca bir kez taraftar ödülü gelir.", "Gems only; finishing all four in a collection gives a one-time fan reward.")}</p>`
      : LX === "mulk" ? `<p class="m3-hint">${T("Evler ve ev tadilatları <b>Yaşam › Evim</b>'de.", "Houses and home upgrades are in <b>Life › Home</b>.")}</p>` : "";
    const grid = cols ? MZ.COLS.map(C => `<div class="m2-lab">${up(T(C.tr[0], C.en[0]))} · ${C.items.filter(x => owns(x[0])).length}/${C.items.length}</div><div class="m2-grid">${C.items.map(x => x[0]).filter(has).map(cell).join("")}</div>`).join("")
      : `<div class="m2-grid">${l.map(cell).join("")}</div>`;
    return `<div class="m3-body">${head}${grid}</div>${bar()}`;
  }

  /* ---------- Mağaza'ya yerleştirme ---------- */
  function inject(){
    const v = document.getElementById("vShop"), m = v && v.querySelector(".m2.st"); if(!m || !S) { return; }
    const last = [...m.querySelectorAll(".m2-cats")].pop(); if(!last) return;
    const box = document.createElement("div"); box.innerHTML = group(); const nodes = [...box.childNodes]; let at = last;
    nodes.forEach(n => { at.after(n); at = n; });
    if(!LX) return;
    m.querySelectorAll(".m2-cats .c2:not(.m3-c).on").forEach(b => b.classList.remove("on"));
    while(at.nextSibling) at.nextSibling.remove();   // magaza2'nin süzgeci, ızgarası ve çubuğu yerine bu kategorinin ızgarası ve kartı
    const b2 = document.createElement("div"); b2.innerHTML = body(); [...b2.childNodes].forEach(n => m.appendChild(n));
  }
  const rs = window.renderShop;
  window.renderShop = function(){ const r = rs.apply(this, arguments); try{ inject(); }catch(e){ console.error("[magaza3]", e); } try{ window.M2_LAYOUT && M2_LAYOUT(); }catch(e){} return r; };   // 13 Ara 2026: iki sayfalı mağaza düzeni (magaza2.js) enjekte edilen gruptan sonra kurulur
  function open(k){
    LX = k; SEL = null; ARM = null;
    try{ setTab("vShop"); }catch(e){} if(typeof SHOP_TAB !== "undefined" && SHOP_TAB !== "acc") SHOP_TAB = "acc";
    const bx = document.querySelector("#vShop .m2-boxb.on"); if(bx){ skip = true; bx.click(); skip = false; }   // kutu paneli açıksa kapanır
    renderShop();
    setTimeout(() => { const g = document.querySelector("#vShop .m3-lab"); if(g) g.scrollIntoView({block:"start", behavior:"smooth"}); }, 60);
  }
  document.addEventListener("click", e => {
    if(skip) return;
    const lux = e.target.closest('[data-act="toluxury"]');   // eski "Lüks / Varlıklar" bağlantıları artık Mağaza'daki araçlara
    if(lux){ e.stopPropagation(); e.preventDefault(); try{ SFX.tap(); }catch(_){} open("arac"); return; }
    const go = e.target.closest("[data-m3open]"); if(go){ e.stopPropagation(); try{ SFX.tap(); }catch(_){} open(go.dataset.m3open); return; }
    if(!e.target.closest("#vShop")) return;
    const mc = e.target.closest("[data-m2cat], [data-stab]");
    if(mc && LX){ LX = null; SEL = null; ARM = null; setTimeout(() => { if(document.querySelector("#vShop .m3-body")) renderShop(); }, 0); return; }
    const b = e.target.closest("[data-m3cat], [data-m3it], [data-m3]"); if(!b) return; e.stopPropagation();
    const tap = () => { try{ SFX.tap(); }catch(_){} };
    if(b.dataset.m3cat){ if(LX !== b.dataset.m3cat) open(b.dataset.m3cat); return; }
    if(b.dataset.m3it){ tap(); SEL = SEL === b.dataset.m3it ? null : b.dataset.m3it; ARM = null; renderShop(); return; }
    if(b.dataset.m3 === "unsel"){ tap(); SEL = null; ARM = null; renderShop(); }
    else if(b.dataset.m3 === "buy" && SEL){ if(ARM !== SEL){ tap(); ARM = SEL; renderShop(); return; } const id = SEL; ARM = null; window.doBuy(id, b.getBoundingClientRect()); renderShop(); }
  }, true);

  const css = document.createElement("style"); css.id = "m3Css";
  css.textContent = `
  .m2-cats.m3-cats:has(.c2){grid-template-columns:repeat(4,1fr)}
  .m3-it .m2-th img.mz-art{width:100%;height:50px;object-fit:contain;filter:drop-shadow(0 4px 3px rgba(0,0,0,.45))} .m3-it .m3-em{display:grid;place-items:center;height:50px;font-size:34px} .m3-it .m3-em img{width:42px;height:42px;object-fit:contain}
  .m3-it small.m3-p{display:inline-flex;align-items:center;gap:3px} .m3-it small.m3-p img{width:12px;height:12px}
  .m3-it .m3-ok{position:absolute;right:5px;top:5px;width:18px;height:18px;border-radius:50%;background:#2fbf71;color:#fff;font:900 11px/18px var(--ui);font-style:normal;text-align:center;box-shadow:0 0 0 2px #0a1038}
  .m3-hint{margin:8px 2px 4px;font:600 11.5px/1.3 var(--ui);color:#c3ccf5} .m3-hint b{color:#ffe08a}
  .m3-bar .m3-pv{display:grid;place-items:center;border-radius:14px;background:rgba(255,255,255,.06)} .m3-bar .m3-pv img.mz-art{width:92px;height:70px;object-fit:contain} .m3-bar .m3-pv .m3-em{font-size:46px}
  .m3-bar .m2-in3 small.m3-d{white-space:normal;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;line-height:1.3}
  .m3-bar .m2-b.buy i img{width:14px;height:14px}
  /* Yaşam › Varlıklar: yalnızca sahip olunanlar + Mağazadan al */
  .yv .yv-go{display:flex;align-items:center;justify-content:center;gap:6px;width:100%;margin-top:10px;padding:11px 8px;border:0;border-radius:13px;background:linear-gradient(180deg,#52e896,#1fa863);box-shadow:0 4px 0 #107a45,inset 0 2px 0 rgba(255,255,255,.35);color:#fff;font:800 13px/1 var(--ui);letter-spacing:.4px;cursor:pointer}
  .yv .yv-go img{width:18px;height:18px}`;
  document.head.appendChild(css);
  window.M3 = {open, ids, close(){ LX = null; SEL = null; ARM = null; }};
})();
