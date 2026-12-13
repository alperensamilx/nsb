/* magaza2.js — 12 Ara 2026 (kullanıcı: "mağaza en önemli yerimiz olacak; yeniden bir UI/UX tasarımı yap, kullanışlı olsun, hiçbir şey gizli
   kalmasın; dolap, satın alma yeri, deneme yeri hepsini yenileyelim; üstünde nasıl durduğu gözüksün, alınanlara detaylı bakılabilsin";
   taslak onayı: "harika oldu, kur")
   Mağaza › TARZ ve yeni DOLABIM sekmesi. Her şey tek ekranda:
     üstte oyuncu + altı yuva (ayakkabı, bandana, bileklik, çorap, top, smaç) → kategori şeridi → süzgeç → ürün ızgarası → alttaki işlem çubuğu.
   Ürüne dokununca satın almadan oyuncunun üstünde denenir. İNCELE ayrıntı sayfasını açar (büyük çizim, üç duruş, takım parçaları).
   SAHADA DENE denenen kombinle sokak sahasında serbest çalışma açar; çıkınca eski hâline döner (kayda yazılmaz).
   DOLABIM yalnızca sahip olunanları gösterir, dokununca giyilir; kombin kaydedilir (S.kombin, en çok 3).
   magaza.js / arayuz.js / elmas_ayakkabi.js / smac.js'ten sonra yüklenir. */
(function(){
  "use strict";
  if(!window.EA || !window.MZ || !window.AZ || typeof renderShop !== "function" || !EA.pBuy) return;
  const E = window.EA, T = (tr, en) => Lg(tr, en), C0 = "#3b85f2", PCS = ["bandana", "bileklik", "corap"];
  const CATS = [["ayakkabi", () => T("Ayakkabı", "Shoes")], ["bandana", () => T("Bandana", "Headband")], ["bileklik", () => T("Bileklik", "Wristbands")], ["corap", () => T("Çorap", "Socks")],
    ["top", () => T("Top", "Ball")], ["smac", () => T("Smaç", "Dunk")], ["dovme", () => T("Dövme", "Tattoo")], ["kutu", () => T("Kutular", "Boxes")]];
  /* 12 Ara 2026 (kullanıcı: "dövme olsun, birkaç seçenek olsun, maçta kolunda gözüksün"): dövmeler S.acc.dovme = {own:[..], on, k}; desenler oyuncu.js DOVME */
  const dv = () => { const a = S.acc.dovme = S.acc.dovme || {own:[], on:false, k:""}; a.own = a.own || []; return a; };
  const dvTh = (D, s) => `<svg viewBox="-16 -16 32 32" width="${s}" height="${s}" style="display:block;margin:0 auto"><rect x="-9" y="-16" width="18" height="32" rx="8" fill="${S.skin || "#e0ac7e"}"/><rect x="-9" y="-16" width="5" height="32" rx="2.5" fill="#000" opacity=".1"/><path d="${D.d}" transform="scale(${.82*(D.z || 1)})" fill-rule="${D.eo ? "evenodd" : "nonzero"}" ${D.st ? `fill="none" stroke="${D.col || "#1d2a44"}" stroke-width="2.2" stroke-linecap="round"` : `fill="${D.col || "#1d2a44"}"`} opacity=".86"/></svg>`;
  let OPEN = false, PG = "";   // 13 Ara 2026: mağaza iki sayfa (ana sayfa → kategori sayfası); OPEN: kategori sayfası açık
  let CAT = "ayakkabi", FIL = "all", SEL = null, TRY = {}, ARM = "", POSE = 0, SH = null;
  const dolap = () => SHOP_TAB === "dolap";
  const isKit = st => !!(st && typeof st.c === "string" && st.c.indexOf("ea:") === 0);
  const gem = n => gemTx(n), up = s => String(s).toLocaleUpperCase(LANG === "en" ? "en-US" : "tr-TR");
  const dk = () => { if(!S.dk || !Array.isArray(S.dk.own)) S.dk = {own:["power"], off:[]}; S.dk.off = S.dk.off || []; return S.dk; };
  const shoeSt = () => S.acc.ayakkabi;
  const shoeOwn = m => m < 0 || !!(shoeSt() && shoeSt().own && shoeSt().own.includes(m));
  const plainOwn = p => { const a = S.acc[p]; return !!(a && ((a.c != null && !isKit(a)) || a.pc)); };

  /* ---------- ürünler ---------- */
  const tierR = t => ({c:E.TIERS[t].c, nm:E.TIERS[t].nm, t});
  const R0 = () => ({c:C0, nm:T("SIRADAN", "COMMON"), t:0});
  function items0(cat){
    if(cat === "ayakkabi"){ const st = shoeSt(), on = st && st.on ? st.m : -1, gi = E.gemIds();
      const com = SHOES.map((s, i) => i).filter(i => !SHOES[i].gem && !gi.includes(i) && (!SHOES[i].sig || shoeOwn(i)));
      const g = gi.slice().sort((a, b) => (SHOES[b].tier || 1) - (SHOES[a].tier || 1) || SHOES[b].gem - SHOES[a].gem);
      return g.map(i => ({cat, key:i, nm:SHOES[i].nm, th:E.shoeThumb(i), R:tierR(SHOES[i].tier || 1), own:shoeOwn(i), worn:on === i, gem:SHOES[i].gem, ds:SHOES[i].ds, fx:SHOES[i].fx}))
        .concat(com.map(i => ({cat, key:i, nm:SHOES[i].nm, th:AZ.ordShoe(i), R:R0(), own:shoeOwn(i), worn:on === i, gem:SHOES[i].gem || 0, coin:SHOES[i].gem ? 0 : SHOES[i].price, ds:SHOES[i].ds || T("Sade günlük ayakkabı", "A plain everyday sneaker")})))
        .concat([{cat, key:-1, nm:STREET_SHOE.nm, th:AZ.streetShoe(), R:R0(), own:true, worn:on === -1, ds:T("Her şeyin başladığı ayakkabı", "The shoes it all began with")}]); }
    if(PCS.includes(cat)){ const a = S.acc[cat], A = ACC.find(x => x.id === cat), kw = a && a.on && isKit(a) ? a.c.slice(3) : null;
      return E.kitFx().slice().sort((x, y) => E.fxTier(y) - E.fxTier(x) || E.pPrice(cat, y) - E.pPrice(cat, x))
        .map(fx => ({cat, key:"ea:" + fx, fx, nm:SHOES[SHOES.findIndex(s => s.fx === fx)].nm, th:E.pThumb(cat, fx), R:tierR(E.fxTier(fx)), own:E.pOwns(cat, fx), worn:kw === fx, gem:E.pPrice(cat, fx), ds:(E.KIT[fx].ds || [])[LANG === "en" ? 1 : 0] || ""}))
        .concat([{cat, key:"plain", nm:T("Düz ", "Plain ") + A.nm, th:AZ.ord(cat), R:R0(), own:plainOwn(cat), worn:!!(a && a.on && !isKit(a)), coin:A.price, plain:true, ds:T("Dokuz renkten birini seç; renk Dolabım'dan değişir", "Pick one of nine colours; change it in My Locker")}]); }
    if(cat === "top") return BALLS.map((b, i) => { const si = BALL_SEASON.indexOf(i), own = S.balls.own.includes(i);
      return {cat, key:i, nm:b.nm(), html:s => ballSvg(b, s), R:{c:b.gem ? E.TIERS[2].c : b.how ? E.TIERS[4].c : C0, nm:""}, own, worn:(S.balls.on || 0) === i, gem:b.gem || 0,
        lock:own || b.gem ? "" : b.how ? b.how() : T(`${si + 1}. sezon sonu`, `After season ${si + 1}`), ds:T("Kendi efekti, izi ve basket patlaması var", "Has its own effect, trail and score burst")}; });
    if(cat === "smac" && window.SMAC) return SMAC.LIST.map(x => ({cat, key:x.k, nm:x.nm(), html:s => SMAC.thumb(x.k, s), R:{c:x.gem >= 1000 ? E.TIERS[5].c : x.gem >= 700 ? E.TIERS[4].c : x.gem >= 350 ? E.TIERS[2].c : x.gem ? E.TIERS[1].c : C0, nm:""},
      own:dk().own.includes(x.k), worn:dk().own.includes(x.k) && !dk().off.includes(x.k), gem:x.gem, ds:x.ds(), multi:true}));
    if(cat === "dovme" && window.DOVME){ const a = dv(); return DOVME.map(D => ({cat, key:D.k, nm:T(D.tr, D.en), html:s => dvTh(D, s), R:{c:D.gem >= 250 ? E.TIERS[4].c : D.gem ? E.TIERS[2].c : C0, nm:""}, own:a.own.includes(D.k), worn:!!a.on && a.k === D.k, gem:D.gem || 0, coin:D.coin || 0,
      ds:T("Ön kolunda, bileğinin üstünde; maçta ve her yerde görünür", "On your forearm above the wrist; shows in games and everywhere")})); }
    return [];
  }
  // 12 Ara 2026: günün fırsatı / haftanın takımı indirimi (etkinlik.js) fiyatın üstüne işlenir
  const items = cat => items0(cat).map(it => { const o = window.ET && !it.own && it.gem ? ET.off(cat, it.key) : 0; if(o){ it.gem0 = it.gem; it.gem = Math.max(10, Math.round(it.gem*(1 - o)/10)*10); it.deal = o; } return it; })
    /* 12 Ara 2026 (kullanıcı: "sıralama sıradandan eşsize aşağı doğru gitsin"): aksesuarlarda önce sıradan, en altta eşsiz; kademe içinde ucuzdan pahalıya */
    .map((it, i) => [it, i]).sort((a, b) => ["ayakkabi", "bandana", "bileklik", "corap"].includes(cat) ? ((a[0].R.t | 0) - (b[0].R.t | 0) || (a[0].gem0 || a[0].gem || a[0].coin || 0) - (b[0].gem0 || b[0].gem || b[0].coin || 0) || a[1] - b[1]) : a[1] - b[1]).map(x => x[0]);
  const find = (cat, key) => items(cat).find(x => String(x.key) === String(key));
  const thumb = (it, s) => it.html ? it.html(s) : `<img class="th" src="${it.th}" alt="" draggable="false">`;

  /* ---------- denenen kombin ---------- */
  function pvAcc(){
    const p = {}; for(const k in S.acc) p[k] = {...S.acc[k]};
    if(TRY.ayakkabi != null){ const m = TRY.ayakkabi; p.ayakkabi = {...(p.ayakkabi || {}), on:m >= 0, m:Math.max(0, m)}; if(m >= 0 && SHOES[m].c === "team" && !shoeOwn(m)) delete p.ayakkabi.tc; }
    PCS.forEach(c => { const v = TRY[c]; if(v == null) return; const a = p[c] || {};
      if(v === "plain"){ const pc = a.pc || (a.c != null && !isKit(a) ? a : null); p[c] = pc ? {...a, on:true, c:pc.c, m:pc.m || 0, tc:pc.tc} : {...a, on:true, c:2, m:0, tc:teamColors(S.team)[0]}; }
      else p[c] = {...a, on:true, c:v, m:0, tc:E.KIT[v.slice(3)].a}; });
    if(TRY.dovme != null) p.dovme = {...(p.dovme || {}), on:true, k:TRY.dovme};
    return p;
  }
  const fansOf = acc => { const o = S.acc; S.acc = acc; try{ return Math.round(accFans()*100); } finally { S.acc = o; } };
  const trying = () => Object.keys(TRY).length > 0;

  /* ---------- oyuncu çizimi ---------- */
  function person(cv, acc, mode, bare){
    const g = cv.getContext("2d"), old = ctx, [tc, tc2] = teamColors(S.team), W = cv.width, H = cv.height, k = H/165;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
    if(!bare){ const bg = g.createRadialGradient(W/2, H*0.55, 10, W/2, H*0.55, H*0.75); bg.addColorStop(0, "#39449a"); bg.addColorStop(1, "#11163a"); g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = "rgba(255,255,255,.09)"; g.beginPath(); g.ellipse(W/2, H*0.925, W*0.34, H*0.03, 0, 0, 7); g.fill();
    ctx = g; try{ g.setTransform(k, 0, 0, k, 0, 0); const x = W/k/2, num = String(S.num);
      if(mode === 1) drawPerson(x - 2, 152, tc, S.skin, "pose", num, tc2, acc, 152, {k:"dribble", stride:true, tx:x + 22, ty:100});
      else if(mode === 3){ const z = 2.3; g.setTransform(k*z, 0, 0, k*z, 0, 0); drawPerson(W/k/z/2, 66, tc, S.skin, "pose", num, tc2, acc, 66); }   // yakın: ayakkabı ve çorap
      else if(mode === 2) drawPerson(x - 4, 138, tc, S.skin, "pose", num, tc2, acc, 158, {k:"to", both:true, tx:x + 6, ty:2});
      else drawPerson(x, 152, tc, S.skin, "pose", num, tc2, acc, 152);
    }catch(e){} finally { ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  setInterval(() => { if(document.hidden) return;
    const pv = document.getElementById("m2pv"); if(pv && pv.offsetParent) person(pv, pvAcc(), POSE);
    if(SH){ document.querySelectorAll("#modal canvas[data-m2p]").forEach(c => person(c, SH.acc, +c.dataset.m2p));
      document.querySelectorAll("#modal canvas[data-m2dv]").forEach(c => person(c, {...SH.acc, dovme:{...SH.acc.dovme, yer:c.dataset.m2dv}}, 0));
      const a = document.querySelector("#modal canvas[data-m2art]"); if(a){ try{ if(SH.it.cat === "ayakkabi") E.shoeArt(a, SH.it.key); else E.artPiece(a, SH.it.cat, SH.it.fx); }catch(e){} } }
  }, 66);

  /* ---------- ekran ---------- */
  const slotTh = cat => { const acc = pvAcc();
    if(cat === "ayakkabi"){ const a = acc.ayakkabi, m = a && a.on ? a.m : -1; return `<img class="th" src="${m < 0 ? AZ.streetShoe() : SHOES[m].fx ? E.shoeThumb(m) : AZ.ordShoe(m)}" alt="">`; }
    if(PCS.includes(cat)){ const a = acc[cat]; if(!a || !a.on) return `<img class="th off" src="${AZ.ord(cat)}" alt="">`; return `<img class="th" src="${isKit(a) ? E.pThumb(cat, a.c.slice(3)) : AZ.ord(cat)}" alt="">`; }
    if(cat === "top") return ballSvg(BALLS[TRY.top != null ? TRY.top : (S.balls.on || 0)] || BALLS[0], 30);
    const on = SMAC.LIST.filter(x => dk().own.includes(x.k) && !dk().off.includes(x.k)); return window.SMAC ? SMAC.thumb(TRY.smac || (on[on.length - 1] || SMAC.LIST[0]).k, 30) : ""; };
  /* 12 Ara 2026 (kullanıcı: "mağaza çok karışık geliyor ... tarz ve dolabım da birbirine çok yakın, farklı olsunlar, mağazayı tekrar yapalım, UI/UX yeniden tasarlayalım"):
     MAĞAZA = vitrin: üstte ince deneme şeridi (küçük oyuncu, tek satır bilgi, iki düğme), altında simgeli kategori sırası ve ürünler.
     DOLABIM = soyunma odası: büyük oyuncu ve altı yuva (yuvalar kategori seçer), yalnızca sahip olunanlar, kombinler ve koleksiyon. Renkleri de ayrı. */
  function hero(){
    const f0 = fansOf(S.acc), f1 = fansOf(pvAcc()), tr = trying();
    const pose = [T("Duruş", "Standing"), T("Koşu", "Running"), T("Havada", "In the air"), T("Yakın", "Close-up")][POSE];
    /* 13 Ara 2026 (kullanıcı: "en üstte dolabıma git yeri olmasın"): vitrinin üstündeki şerit yalnızca bir ürünü denerken çıkar (küçük oyuncu, tarz bonusu, denemeyi sıfırla) */
    if(!dolap() && SEL && find(SEL.cat, SEL.key)) return "";   // 13 Ara 2026: seçili ürün varken önizleme alttaki satın alma kartında (bar v3)
    if(!dolap()) return !tr ? "" : `<section class="m2-st try"><div class="m2-pv sm" data-m2="pose"><canvas id="m2pv" width="264" height="352"></canvas><u>⟳</u></div>
      <div class="m2-stx"><b>${T("DENİYORSUN", "TRYING ON")}</b><small>${T(`Tarz bonusu <i>+%${f1} taraftar</i>${f1 !== f0 ? (f1 > f0 ? " ▲" : " ▼") : ""}`, `Style bonus <i>+${f1}% fans</i>${f1 !== f0 ? (f1 > f0 ? " ▲" : " ▼") : ""}`)}</small>
        <div class="m2-btns one"><button class="m2-b d" data-m2="reset">↺ ${T("DENEMEYİ SIFIRLA", "RESET TRY-ON")}</button></div></div></section>`;
    return `<section class="m2-hero"><div class="m2-pv" data-m2="pose"><canvas id="m2pv" width="264" height="352"></canvas><em class="ok">${T("ÜSTÜNDE", "WEARING")}</em><u>⟳</u><s>${pose}</s></div>
      <div class="m2-slots">${CATS.slice(0, 6).map(([k, nm]) => `<button class="m2-slot ${CAT === k ? "on" : ""}" data-m2cat="${k}">${slotTh(k)}<small>${nm()}</small></button>`).join("")}
        <div class="m2-fan"><span>${T("Tarz bonusu", "Style bonus")}</span><b>+%${f1} ${T("taraftar", "fans")}</b></div>
        <div class="m2-btns"><button class="m2-b" data-m2="saha">▶ ${T("SAHADA DENE", "TRY ON COURT")}</button><button class="m2-b d" data-m2="ksave">${T("KOMBİN KAYDET", "SAVE OUTFIT")}</button></div>
      </div></section>`;
  }
  const CAT_IC = {dovme:"🖋️", kutu:"🎁"};
  /* kategori simgeleri (96×72, kalın lacivert çizgi, oyunun çizim dili) */
  const CAT_COL = {ayakkabi:["#ffa23a", "#e0560c"], bandana:["#ff6a7a", "#c81e3a"], bileklik:["#3fe0d0", "#0f8f96"], corap:["#6aa8ff", "#2552d8"], smac:["#b98cff", "#6a34d8"], dovme:["#ff7ac0", "#c8267e"], top:["#ffc83d", "#e07a00"]};
  const CAT_SVG = (() => { const O = 'stroke="#0a1038" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"', G = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    return {
      ayakkabi: () => G("a", "#ffb04a", "#f0600f") + `<path d="M8 52 H90 V55 Q90 64 81 64 H16 Q8 64 8 57Z" fill="#fff" ${O}/><path d="M12 52 V13 Q12 8 17 8 H31 Q36 8 36 13 Q37 27 48 32 L72 39 Q88 43 90 52Z" fill="url(#a)" ${O}/>
        <path d="M68 38 Q87 42 90 52 H64 Q62 43 68 38Z" fill="#fff" ${O}/><path d="M12 14 H36" stroke="#0a1038" stroke-width="3"/><path d="M12 9 H36 V15 H12Z" fill="#2b3aa8"/><path d="M39 27 l8 -5 M45 31 l8 -5 M51 34 l8 -5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"/>
        <path d="M25 30 l2.6 5.4 5.9 .8 -4.3 4.1 1.1 5.9 -5.3 -2.9 -5.3 2.9 1.1 -5.9 -4.3 -4.1 5.9 -.8z" fill="#fff3a0" stroke="#0a1038" stroke-width="2" stroke-linejoin="round"/><path d="M14 58.5 H84" stroke="#c9d2f5" stroke-width="2.4" stroke-linecap="round"/>`,
      bandana: () => G("a", "#ff7a86", "#d0223e") + `<path d="M80 38 L95 44 L88 52Z M78 42 L90 64 L77 57Z" fill="#d0223e" ${O}/><ellipse cx="46" cy="28" rx="38" ry="13" fill="#7a1024" ${O}/>
        <path d="M8 28 Q46 52 84 28 V44 Q46 68 8 44Z" fill="url(#a)" ${O}/><path d="M8 33 Q46 57 84 33" fill="none" stroke="#fff" stroke-width="2.6" opacity=".85"/><path d="M8 40.5 Q46 64.5 84 40.5" fill="none" stroke="#fff" stroke-width="2.6" opacity=".85"/>
        <path d="M46 41.4 l2.5 5.2 5.7 .8 -4.1 4 1 5.6 -5.1 -2.7 -5.1 2.7 1 -5.6 -4.1 -4 5.7 -.8z" fill="#fff3a0" stroke="#0a1038" stroke-width="2" stroke-linejoin="round"/>`,
      bileklik: () => G("a", "#5af0e0", "#12a0a6") + `<path d="M26 18 V52 Q26 62 48 62 Q70 62 70 52 V18Z" fill="url(#a)" ${O}/><path d="M26 31 Q48 41 70 31 V38 Q48 48 26 38Z" fill="#fff"/><path d="M26 43 Q48 53 70 43 V46 Q48 56 26 46Z" fill="#fff" opacity=".7"/>
        <path d="M26 18 V52 Q26 62 48 62 Q70 62 70 52 V18" fill="none" ${O}/><ellipse cx="48" cy="18" rx="22" ry="8" fill="#0b5a66" ${O}/><path d="M31 24 V50" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".45"/>`,
      corap: () => G("a", "#ffffff", "#dfe6ff") + `<path d="M32 8 H58 V38 L78 50 Q88 57 82 64 Q77 69 66 66 L40 58 Q32 55 32 46Z" fill="url(#a)" ${O}/><path d="M32 17 H58 V22 H32Z" fill="#2f6bff"/><path d="M32 25 H58 V30 H32Z" fill="#ff8a1f"/>
        <path d="M70 46 L78 50 Q88 57 82 64 Q77 69 66 66 L62 64.6 Q72 58 70 46Z" fill="#c9d6ff"/><path d="M32 8 H58 V38 L78 50 Q88 57 82 64 Q77 69 66 66 L40 58 Q32 55 32 46Z" fill="none" ${O}/><path d="M32 13 H58" stroke="#0a1038" stroke-width="2.4"/>`,
      /* 13 Ara 2026 (kullanıcı: "dövmede dövmeli kol logosu olsun, smaçta smaç basan karakterimiz olsun") */
      smac: () => { const L = (d, c, w) => `<path d="${d}" fill="none" stroke="#0a1038" stroke-width="${w + 4.4}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
        return G("a", "#ffc98a", "#e0600f") + G("j", "#2fd6e6", "#12a6bd") + `<path d="M84 4 H93 V34 H84Z" fill="#fff" ${O}/><path d="M66 36 L69 54 M73 37 V56 M80 36 L77 54 M67 44 H79 M68 51 H78" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        ${L("M63 34 H85", "#ff7a1a", 4)}
        ${L("M33 48 L20 55 L9 49", "#b07a4f", 6)}${L("M9 49 L4 52", "#fff", 5)}
        ${L("M39 50 L42 61 L33 68", "#b07a4f", 6)}${L("M33 68 L27 69", "#fff", 5)}
        ${L("M31 30 L20 37", "#b07a4f", 5.4)}
        <path d="M28 27 L43 23 L47 44 L32 50Z" fill="url(#j)" ${O}/><path d="M30 43 L46 39 L48 48 L41 54 L37 51 L34 55 L29 51Z" fill="#1b2f6b" ${O}/><path d="M31.5 28 L33.5 49" stroke="#1b2f6b" stroke-width="2"/>
        <circle cx="42" cy="15" r="8.6" fill="#b07a4f" ${O}/><path d="M33.6 13 Q35 5 43 5.4 Q50 6 50.6 12 Q43 9 33.6 13Z" fill="#14151c" stroke="#0a1038" stroke-width="2.4" stroke-linejoin="round"/>
        ${L("M44 27 L54 20 L64 22", "#b07a4f", 5.4)}
        <circle cx="70" cy="19" r="11" fill="url(#a)" ${O}/><path d="M59 19 H81 M70 8 V30 M63 11 Q68 19 63 27 M77 11 Q72 19 77 27" fill="none" stroke="#4a1700" stroke-width="1.8"/>
        <path d="M12 30 l5 -3 M9 38 l6 -1 M14 22 l4 -4" stroke="#ffd76a" stroke-width="3" stroke-linecap="round"/>`; },
      dovme: () => G("a", "#c9905f", "#a56c42") + `<path d="M6 62 V50 Q7 41 18 40 C24 24 44 24 49 39 L52 26 Q45 21 46 12 Q48 3 58 4 Q69 5 71 15 L72 23 L81 52 Q84 68 68 68 H13 Q6 68 6 62Z" fill="url(#a)" ${O}/>
        <path d="M47 13 Q53 10 58 12 M50 6.5 Q52 11 51 15 M57 5 Q58 10 57 14 M64 6.5 Q64 11 63 15" fill="none" stroke="#0a1038" stroke-width="2.2" stroke-linecap="round"/><path d="M52 26 Q58 22 64 24" fill="none" stroke="#0a1038" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M49 39 Q53 44 52 50" fill="none" stroke="#0a1038" stroke-width="2.6" stroke-linecap="round"/><path d="M19 44 Q31 30 44 40" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" opacity=".4"/>
        <path d="M54.5 31 L74 29.5 M55.5 36.5 L75.5 35" stroke="#1a2a78" stroke-width="3" stroke-linecap="round"/>
        <path d="M28 63 L17.5 53 Q13.5 46 20 44 Q25.5 43 28 49 Q30.5 43 36 44 Q42.5 46 38.5 53Z" fill="#e0264a" stroke="#1a2a78" stroke-width="2.6" stroke-linejoin="round"/><path d="M13.5 52 Q28 45 42.5 52 V58 Q28 51 13.5 58Z" fill="#fff3d0" stroke="#1a2a78" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M66 43 l2 4.1 4.5 .6 -3.3 3.2 .8 4.5 -4 -2.1 -4 2.1 .8 -4.5 -3.3 -3.2 4.5 -.6z" fill="#1a2a78"/><path d="M50 61.5 q4 -3 8 0 t8 0" fill="none" stroke="#1a2a78" stroke-width="2.4" stroke-linecap="round"/>`,
      top: () => `<radialGradient id="a" cx=".36" cy=".3" r=".8"><stop offset="0" stop-color="#ffd39a"/><stop offset=".45" stop-color="#ff8a1f"/><stop offset="1" stop-color="#b8440a"/></radialGradient><circle cx="48" cy="36" r="27" fill="url(#a)" ${O}/>
        <path d="M21 36 Q48 41 75 36 M48 9 Q52 36 48 63 M28 18 Q44 36 28 54 M68 18 Q54 36 68 54" fill="none" stroke="#4a1700" stroke-width="2.6" stroke-linecap="round"/><ellipse cx="38" cy="23" rx="9" ry="4.6" fill="#fff" opacity=".4" transform="rotate(-35 38 23)"/>`,
    }; })();
  const CAT_URL = {};
  const catIcon = k => CAT_URL[k] || (CAT_URL[k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 72">${(CAT_SVG[k] || CAT_SVG.top)()}</svg>`));
  function chips(){
    if(dolap()){ const own = items(CAT).filter(x => x.own).length, nm = (CATS.find(c => c[0] === CAT) || CATS[0])[1]();
      return `<div class="m2-dh"><b>${up(nm)}</b><i>${own}</i><button class="${CAT === "dovme" ? "on" : ""}" data-m2cat="dovme">${T("Dövmelerim", "My tattoos")}</button><button data-stab="acc">＋ ${T("Mağazadan al", "Get more")}</button></div>`; }
    /* 12 Ara 2026 (kullanıcı: "kutular kategorilerden çıksın, kolay bulunan ayrı bir yere gelsin"): Kutular artık Günün Fırsatı'nın altındaki bantta (boxBand) */
    /* 13 Ara 2026 (kullanıcı: "smaç, dövme ve topu başka yere mi koysak, kutu açın altında aksesuarlar yazsın"): kutu bandının altında AKSESUARLAR başlığıyla
       ayakkabı, bandana, bileklik ve çorap; onun altında kendi başlığıyla smaç, dövme ve top. Simgeler aynı. */
    /* 13 Ara 2026 (kullanıcı, ekran görüntüsüyle: "bu kısmı beğenmedim"): gri küçük resimler ve emoji yerine her kategoriye kendi renkli çizimi (catIcon),
       kutular satırı doldurur, her kategorinin kendi vurgu rengi var; seçili olan beyaz kutu yerine o renkle dolar. Sayı sağ üstte küçük rozet. */
    const btn = ([k, nm]) => { const n = items(k).length;
      return `<button class="c2 ${CAT === k ? "on" : ""} ${TRY[k] != null ? "try" : ""}" style="--c1:${CAT_COL[k][0]};--c2:${CAT_COL[k][1]}" data-m2cat="${k}"><span><img class="ci" src="${catIcon(k)}" alt=""></span><b>${nm()}</b><i>${n}</i></button>`; };
    const grp = ks => ks.map(k => CATS.find(c => c[0] === k)).filter(Boolean).map(btn).join("");
    return `<div class="m2-lab m2-sec">${T("AKSESUARLAR", "ACCESSORIES")}</div><div class="m2-cats">${grp(["ayakkabi", "bandana", "bileklik", "corap"])}</div>
      <div class="m2-lab m2-sec">${T("SMAÇ · DÖVME · TOP", "DUNKS · TATTOOS · BALLS")}</div><div class="m2-cats m2-cats2">${grp(["smac", "dovme", "top"])}</div>`;
  }
  const boxFree = () => !!(window.AZ && AZ.freeReady && AZ.freeReady()) || Object.values((S.chest && S.chest.tk) || {}).some(n => n > 0);
  function boxBand(){
    const on = CAT === "kutu", free = boxFree(), pic = window.AZ && AZ.chest ? `<img src="${AZ.chest("sokak", 0)}" alt="">` : "";
    return `<button class="m2-boxb ${on ? "on" : ""} ${free ? "fr" : ""}" data-m2cat="${on ? "ayakkabi" : "kutu"}"><span class="m2-bxi">${pic}</span><span class="m2-bxt"><b>${T("KUTU AÇ", "OPEN BOXES")}</b><small>${free ? T("Ücretsiz kutun hazır!", "Your free box is ready!") : T("Ayakkabı, kıyafet ve elmas çıkabilir", "Sneakers, gear and gems inside")}</small></span><u>${on ? "✕" : "›"}</u></button>`;
  }
  function filters(list){
    if(dolap() || CAT === "top" || CAT === "smac" || CAT === "dovme" || CAT === "kutu") return "";
    /* 13 Ara 2026 (kullanıcı: "sende filtresi de gitsin, tümü de gitsin"): yalnızca nadirlik filtreleri; hiçbiri seçili değilken hepsi görünür, seçili olana yeniden dokununca filtre kalkar */
    const F = [["0", T("Sıradan", "Common"), C0]].concat([1, 2, 3, 4, 5].map(t => [String(t), E.TIERS[t].nm.charAt(0) + E.TIERS[t].nm.slice(1).toLocaleLowerCase(LANG === "en" ? "en-US" : "tr-TR"), E.TIERS[t].c]));
    return `<div class="m2-fil">${F.map(([k, t, c]) => `<button class="${FIL === k ? "on" : ""}" data-m2fil="${k}" ${c ? `style="--c:${c}"` : ""}>${t}</button>`).join("")}</div>`;
  }
  const priceTx = it => it.gem ? gem(it.gem) : it.coin ? fmt(it.coin) : "";
  function cell(it){
    const sel = SEL && SEL.cat === it.cat && String(SEL.key) === String(it.key), tr = TRY[it.cat] != null && String(TRY[it.cat]) === String(it.key);
    const tag = it.worn ? `<small class="w">${it.multi ? T("AÇIK", "ON") : T("ÜSTÜNDE", "WEARING")}</small>` : it.own ? `<small class="ok">${it.multi ? T("KAPALI", "OFF") : T("SENDE", "OWNED")}</small>` : it.lock ? `<small class="lk">🔒 ${it.lock}</small>` : `<small>${priceTx(it)}</small>`;
    return `<button class="m2-it ${sel ? "sel" : ""} ${it.lock ? "m2-lk" : ""}" style="--c:${it.R.c}" data-m2it="${it.key}">${it.R.nm ? `<i>${it.R.nm}</i>` : ""}${tr ? `<u>${T("DENE", "TRY")}</u>` : ""}${it.deal ? `<em>-%${Math.round(it.deal*100)}</em>` : ""}<span class="m2-th">${thumb(it, 46)}</span><b>${it.nm}</b>${tag}</button>`;
  }
  function kombin(){
    const K = S.kombin || [];
    return `<div class="m2-lab">${T("KOMBİNLERİM", "MY OUTFITS")}</div><div class="m2-kom">${K.map((k, i) => `<div class="m2-kc" data-m2k="${i}" role="button"><canvas data-m2kc="${i}" width="160" height="192"></canvas><b>${T("Kombin", "Outfit")} ${i + 1}</b><span>${T("GİY", "WEAR")}</span><u data-m2kdel="${i}">✕</u></div>`).join("")}
      ${K.length < 3 ? `<button class="m2-kc add" data-m2="ksave"><em>＋</em>${T("Üstündekini kaydet", "Save what you wear")}</button>` : ""}</div>`;
  }
  /* 12 Ara 2026 (kullanıcı: "sahada dene, incele, satın al butonlarını değişelim mağazada"): alt çubuk yeniden. Üstte ürün (çizim, ad, enderlik),
     altında yan yana üç düğme: İNCELE ve SAHADA DENE (simgeli, çerçeveli), sağda büyük yeşil SATIN AL (fiyat ayrı kutuda). Çubuk enderlik renginde çerçevelenir. */
  const IC = {look:`<svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>`,
    play:`<svg viewBox="0 0 20 20" width="14" height="14" fill="currentColor"><path d="M5 3.2v13.6a1 1 0 0 0 1.5.9l11-6.8a1 1 0 0 0 0-1.8l-11-6.8A1 1 0 0 0 5 3.2z"/></svg>`};
  function bar(){
    if(!SEL) return ""; const it = find(SEL.cat, SEL.key); if(!it) return "";
    const key = it.cat + ":" + it.key, sub = (it.R.nm ? it.R.nm.charAt(0) + it.R.nm.slice(1).toLocaleLowerCase(LANG === "en" ? "en-US" : "tr-TR") + " · " : "") + (it.worn ? (it.multi ? T("açık", "on") : T("üstünde", "wearing")) : it.own ? T("sende", "owned") : it.lock ? it.lock : it.cat === "dovme" ? T("İncele'de üstünde gör", "see it on you in Details") : T("deniyorsun", "trying on"));
    let act;
    if(it.lock) act = `<span class="m2-b x">🔒 ${T("KİLİTLİ", "LOCKED")}</span>`;
    else if(!it.own) act = `<button class="m2-b buy ${ARM === key ? "arm" : ""}" data-m2="buy"><span>${ARM === key ? T("ONAYLA", "CONFIRM") : T("SATIN AL", "BUY")}</span><i>${priceTx(it)}</i></button>`;
    else if(it.multi) act = `<button class="m2-b ${it.worn ? "x" : "buy"}" data-m2="wear"><span>${it.worn ? T("KAPAT", "TURN OFF") : T("AÇ", "TURN ON")}</span></button>`;
    else if(it.worn) act = it.cat === "ayakkabi" || it.cat === "top" ? `<span class="m2-b x">✓ ${T("ÜSTÜNDE", "ON")}</span>` : `<button class="m2-b x" data-m2="off">${T("ÇIKAR", "TAKE OFF")}</button>`;
    else act = `<button class="m2-b buy" data-m2="wear"><span>${T("GİY", "WEAR")}</span></button>`;
    /* 13 Ara 2026 (kullanıcı: "satın al, incele, sahada gör kısmını da yeniden tasarlayalım"): mağazada üç eşit düğmeli çubuk yerine tek satın alma kartı:
       solda ürünün oyuncunun üstündeki canlı önizlemesi (dokununca duruş değişir), sağda nadirlik etiketi, ad, durum ve tarz bonusu, altında iki küçük yardımcı
       düğme (İncele, Sahada dene), en altta tam genişlikte tek ana düğme. Üstteki ayrı "DENİYORSUN" kartı bu sırada çıkmaz. Dolabım'da eski çubuk kalır. */
    if(!dolap()){ const wearable = ["ayakkabi", "bandana", "bileklik", "corap"].includes(it.cat), f0 = fansOf(S.acc), f1 = fansOf(pvAcc()), tr = trying();
      const rn = it.R.nm ? it.R.nm.charAt(0) + it.R.nm.slice(1).toLocaleLowerCase(LANG === "en" ? "en-US" : "tr-TR") : "";
      const st = it.worn ? (it.multi ? T("Açık", "On") : T("Üstünde", "Wearing")) : it.own ? T("Sende var", "Owned") : it.lock ? it.lock : wearable ? T("Deniyorsun", "Trying on") : it.cat === "dovme" ? T("İncele'de üstünde gör", "See it on you in Details") : "";
      return `<div class="m2-bar v3" style="--c:${it.R.c}"><button class="m2-bx" data-m2="unsel" aria-label="${T("Kapat", "Close")}">✕</button>
        ${wearable ? `<div class="m2-pv3" data-m2="pose"><canvas id="m2pv" width="264" height="352"></canvas><u>⟳</u></div>` : `<div class="m2-pv3 th">${thumb(it, 84)}</div>`}
        <div class="m2-in3">${rn ? `<em class="m2-rr">${up(rn)}</em>` : ""}<b>${it.nm}</b><small>${st}${wearable ? `${st ? " · " : ""}${T("Tarz", "Style")} <i>+%${f1}</i>${f1 !== f0 ? (f1 > f0 ? " ▲" : " ▼") : ""}` : ""}</small>
          <div class="m2-sec3"><button class="m2-b o" data-m2="incele">${IC.look}${T("İncele", "Details")}</button><button class="m2-b o" data-m2="saha">${IC.play}${T("Sahada dene", "On court")}</button></div></div>
        <div class="m2-buy3">${it.plain && it.own ? `<button class="m2-b o" data-m2="renk">${T("RENK", "COLOUR")}</button>` : ""}${tr && wearable ? `<button class="m2-b o rs" data-m2="reset" aria-label="${T("Denemeyi sıfırla", "Reset try-on")}">↺</button>` : ""}${act}</div></div>`; }
    return `<div class="m2-bar v2" style="--c:${it.R.c}"><button class="m2-bx" data-m2="unsel" aria-label="${T("Kapat", "Close")}">✕</button><div class="m2-bi"><span class="m2-th">${thumb(it, 42)}</span><div><b>${it.nm}</b>${sub}</div>${it.plain && it.own ? `<button class="m2-b o" data-m2="renk">${T("RENK", "COLOUR")}</button>` : ""}</div>
      <div class="m2-ba"><button class="m2-b o" data-m2="incele">${IC.look}${T("İNCELE", "DETAILS")}</button><button class="m2-b o" data-m2="saha">${IC.play}${T("SAHADA DENE", "ON COURT")}</button>${act}</div></div>`;
  }
  function html(){
    if(dolap() && CAT === "kutu") CAT = "ayakkabi";
    let list = CAT === "kutu" ? [] : items(CAT);
    if(dolap()) list = list.filter(x => x.own);
    else if(FIL === "own") list = list.filter(x => x.own); else if(FIL !== "all" && !(CAT === "top" || CAT === "smac" || CAT === "dovme")) list = list.filter(x => String(x.R.t) === FIL);
    const all = CAT === "kutu" ? [] : items(CAT);
    const grid = CAT === "kutu" ? `<div id="m2box"></div>`
      : list.length ? `<div class="m2-grid">${list.map(cell).join("")}</div>` : `<p class="m2-none">${dolap() ? T("Bu yuvada henüz bir şeyin yok. <b>Mağaza</b> sekmesinden alabilirsin.", "Nothing in this slot yet. Get some in the <b>Shop</b> tab.") : T("Bu süzgeçte ürün yok.", "Nothing matches this filter.")}</p>`;
    return dolap() ? `<div class="m2 dl">${hero()}${chips()}${window.BC ? BC.row(CAT, SEL, true) : ""}${grid}${kombin()}${window.ET ? ET.kolBtn() : ""}${bar()}</div>`
      : CAT === "kutu" ? `<div class="m2 st">${hero()}${window.ET ? `<div class="m2-deal top">${ET.dealsHtml()}</div>` : ""}${boxBand()}${grid}${chips()}</div>`
      : `<div class="m2 st">${hero()}${window.ET ? `<div class="m2-deal top">${ET.dealsHtml()}</div>` : ""}${boxBand()}${chips()}${window.BC ? BC.row(CAT, SEL, false) : ""}${filters(all)}${grid}${bar()}</div>`;   /* 12 Ara 2026 (kullanıcı: "günün fırsatı yukarılarda olsun, en altta değil") */
  }
  function after(){
    const v = document.getElementById("vShop"); if(!v || !S) return;
    const st = v.querySelector(".stabs"); if(st){ st.classList.add("mz-t2"); const d = st.querySelector('[data-stab="dolap"]'); if(d){ const i = d.querySelector("img"); if(i && !i.dataset.m2){ i.src = AZ.tab ? AZ.tab("dolap") : AZ.ord("corap"); i.dataset.m2 = 1;   /* 13 Ara 2026: eski çorap simgesine dönmesin (kullanıcı: "Dolabıma tıklayınca logo eski logoya dönüyor") */ i.classList.add("mz-tab"); } } }
    const bx = v.querySelector(".cz-panel"), slot = v.querySelector("#m2box");
    if(bx){ if(slot) slot.appendChild(bx); else if(v.querySelector(".m2")) bx.remove(); }
    v.querySelectorAll("canvas[data-m2kc]").forEach(c => { const k = (S.kombin || [])[+c.dataset.m2kc]; if(k) person(c, komAcc(k)); });
    const pv = document.getElementById("m2pv"); if(pv) person(pv, pvAcc(), POSE);
    layout();
  }
  /* 13 Ara 2026 (kullanıcı: "mağaza işini çözmemiz lazım, hâlâ istediğim kolaylıkta, anlaşılırlıkta değil"): mağaza iki sayfaya ayrıldı.
     Sorun: fırsatlar, kutu, on bir kategori kutusu ve süzgeçler ürünlerin üstünde bir ekran dolusu yer tutuyordu; kategori seçince değişen ürünler ekranın altında kalıyordu.
     ANA SAYFA: Günün Fırsatı, Kutu Aç ve kategoriler (ürün ızgarası yok). KATEGORİ SAYFASI: geri düğmesi + kategori adı, altında yatay kaydırılan kategori şeridi
     (geri dönmeden geçiş), süzgeç ve hemen ürünler. Kategori kutuları kopyalanarak şeride konur; dokunuşlar aynı işleyicilere gider. magaza3.js de enjekte ettikten sonra çağırır. */
  function layout(){ const v = document.getElementById("vShop"), m = v && v.querySelector(".m2.st"); if(!m) return;
    const old = m.querySelector(".m2-ph"); if(old) old.remove();
    const m3on = m.querySelector(".m2-cats .m3-c.on"), cat = !!m3on || (OPEN && CAT !== "kutu"), key = cat ? (m3on ? "3" + m3on.dataset.m3cat : "2" + CAT) : "home";
    m.classList.toggle("pg-cat", cat); m.classList.toggle("pg-home", !cat);
    if(!cat) m.querySelectorAll(".m2-cats .c2.on").forEach(b => b.classList.remove("on"));
    else { const tiles = [...m.querySelectorAll(".m2-cats .c2")], on = m3on || tiles.find(b => b.classList.contains("on")), nm = on ? on.querySelector("b").textContent : "", n = on ? on.querySelector("i").textContent : "";
      const ph = document.createElement("div"); ph.className = "m2-ph"; if(on) ph.style.cssText = `--c1:${on.style.getPropertyValue("--c1")};--c2:${on.style.getPropertyValue("--c2")}`;
      ph.innerHTML = `<div class="m2-pt"><button class="m2-back" data-m2="home" aria-label="${T("Mağaza ana sayfa", "Shop home")}"><svg viewBox="0 0 24 24" width="22" height="22"><path d="M15 4 L7 12 L15 20" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg></button><b>${up(nm)}</b><i>${n.includes("/") ? n + " " + T("sende", "owned") : n + " " + T("ürün", "items")}</i></div><div class="m2-strip"></div>`;
      const st = ph.lastChild; tiles.forEach(b => { const c = b.cloneNode(true); c.classList.add("sc"); st.appendChild(c); });
      m.insertBefore(ph, m.firstChild);
      const a = st.querySelector(".on"); if(a) st.scrollLeft = a.offsetLeft - st.offsetLeft - (st.clientWidth - a.offsetWidth)/2; }
    if(PG !== key){ const first = PG === "" ; PG = key; const sc = v.closest(".content") || document.querySelector(".content"); if(sc && !first) sc.scrollTop = 0; } }
  window.M2_LAYOUT = layout;
  document.addEventListener("click", e => { if(e.target.closest(".nav>button[data-tab], #vShop .stabs [data-stab]")){ OPEN = false; try{ window.M3 && M3.close && M3.close(); }catch(_){} } }, true);

  /* ---------- işlemler ---------- */
  const done = () => { ARM = ""; save(); renderCareer(); };
  const need = n => { toast(T(`Yeterli elmasın yok (${gem(n)} gerekiyor).`, `Not enough gems (${gem(n)} needed).`), "bad"); showGemShop(); };
  function wear(it){
    if(it.cat === "ayakkabi"){ const st = S.acc.ayakkabi = S.acc.ayakkabi || {own:[]}; if(it.key < 0) st.on = false; else Object.assign(st, {on:true, m:it.key}); }
    else if(PCS.includes(it.cat)){ const a = S.acc[it.cat];
      if(it.plain){ if(isKit(a) && a.pc) Object.assign(a, {on:true, c:a.pc.c, m:a.pc.m || 0, tc:a.pc.tc}); else a.on = true; }
      else E.pWear(it.cat, it.fx); }
    else if(it.cat === "top") S.balls.on = it.key;
    else if(it.cat === "dovme") Object.assign(dv(), {on:true, k:it.key});
    else if(it.cat === "smac"){ const d = dk(), i = d.off.indexOf(it.key);
      if(i >= 0) d.off.splice(i, 1); else { if(d.own.filter(k => !d.off.includes(k)).length <= 1){ toast(T("En az bir smaç açık kalmalı.", "At least one dunk must stay on."), "bad"); return; } d.off.push(it.key); } }
    delete TRY[it.cat]; try{ SFX.tap(); }catch(e){} done();
  }
  function buy(it){
    const key = it.cat + ":" + it.key;
    if(it.gem && (S.gems || 0) < it.gem) return need(it.gem);
    if(it.coin && S.money < it.coin){ toast(T(`Yeterli altının yok (${fmt(it.coin)} gerekiyor).`, `Not enough gold (${fmt(it.coin)} needed).`), "bad"); return; }
    if(ARM !== key){ ARM = key; try{ SFX.tap(); }catch(e){} renderShop(); return; }
    ARM = ""; delete TRY[it.cat];
    if((it.cat === "ayakkabi" && it.gem && it.fx) || (PCS.includes(it.cat) && !it.plain)){   // indirim: fark önce eklenir, alım olmazsa geri alınır
      const diff = it.gem0 ? it.gem0 - it.gem : 0; S.gems = (S.gems || 0) + diff; E.pBuy(it.cat, it.fx);
      if(diff && !E.pOwns(it.cat, it.fx)){ S.gems -= diff; } if(diff){ save(); renderCareer(); } return; }
    const ok = msg => { save(); renderCareer(); try{ SFX.buy(); buzz(15); confetti(70); }catch(e){} toast(msg, "good"); };
    if(it.cat === "ayakkabi"){ if(it.gem){ if(!gemSpend(it.gem)) return; } else S.money -= it.coin;
      const st = S.acc.ayakkabi = S.acc.ayakkabi || {own:[]}; st.own = [...new Set([...(st.own || []), it.key])]; Object.assign(st, {on:true, m:it.key}); if(SHOES[it.key].c === "team") st.tc = teamColors(S.team).slice();
      addNews("👟", () => Lg(`${it.nm} ayakkabısını aldın.`, `You bought the ${it.nm} sneakers.`)); ok(T(`👟 <b>${it.nm}</b> artık senin!`, `👟 <b>${it.nm}</b> is yours!`)); }
    else if(it.plain){ S.money -= it.coin; const a = S.acc[it.cat] = S.acc[it.cat] || {}; Object.assign(a, {on:true, m:0, c:2, tc:teamColors(S.team)[0]}); delete a.pc;
      addNews("👟", () => Lg(`${it.nm} aldın.`, `You bought ${it.nm}.`)); ok(T(`<b>${it.nm}</b> artık senin!`, `<b>${it.nm}</b> is yours!`)); }
    else if(it.cat === "top"){ if(!gemSpend(it.gem)) return; S.balls.own.push(it.key); S.balls.on = it.key; ok(T(`🏀 <b>${it.nm}</b> top deseni senin!`, `🏀 <b>${it.nm}</b> ball skin unlocked!`)); }
    else if(it.cat === "dovme"){ if(it.gem){ if(!gemSpend(it.gem)) return; } else S.money -= it.coin; const a = dv(); a.own.push(it.key); Object.assign(a, {on:true, k:it.key});
      addNews("✨", () => Lg(`${it.nm} dövmesi yaptırdın.`, `You got the ${it.nm} tattoo.`)); ok(T(`<b>${it.nm}</b> dövmen hazır: maçta kolunda görünecek!`, `Your <b>${it.nm}</b> tattoo is done: it shows on your arm in games!`)); }
    else if(it.cat === "smac"){ if(!gemSpend(it.gem)) return; dk().own.push(it.key); ok(T(`💥 <b>${it.nm}</b> smacı senin!`, `💥 <b>${it.nm}</b> dunk unlocked!`)); }
  }
  function pick(it){
    if(SEL && SEL.cat === it.cat && String(SEL.key) === String(it.key) && !dolap()){ SEL = null; ARM = ""; if(!it.own) delete TRY[it.cat]; try{ SFX.tap(); }catch(e){} renderShop(); return; }   // 14 Ara 2026: seçili karta yeniden dokununca alt çubuk kapanır
    SEL = {cat:it.cat, key:it.key}; ARM = "";
    if(it.lock){ delete TRY[it.cat]; }
    else if(it.multi){ if(!it.own) TRY.smac = it.key; else delete TRY.smac; }
    else if(it.worn) delete TRY[it.cat];
    else if(dolap()){ wear(it); return; }
    else if(it.cat !== "dovme") TRY[it.cat] = it.key;   // 14 Ara 2026: dövme denemesi üstte yapışık kalıyordu (küçük önizlemede dövme seçilmiyor); dövme İncele'de büyük gösteriliyor
    try{ SFX.tap(); }catch(e){} renderShop();
  }

  /* ---------- kombinler ---------- */
  const komAcc = k => { const p = {}; for(const c in S.acc) p[c] = {...S.acc[c], on:false}; for(const c in k.acc) p[c] = {...(p[c] || {}), ...k.acc[c]}; return p; };
  function komSave(){
    S.kombin = S.kombin || []; if(S.kombin.length >= 3){ toast(T("En çok 3 kombin saklanır; önce birini sil.", "You can keep 3 outfits; delete one first."), "bad"); return; }
    const acc = {}; ["ayakkabi"].concat(PCS).forEach(c => { const a = S.acc[c]; if(a) acc[c] = {on:!!a.on, m:a.m || 0, c:a.c, tc:a.tc}; });
    S.kombin.push({acc, ball:S.balls.on || 0}); try{ SFX.buy(); }catch(e){} toast(T("Kombin kaydedildi.", "Outfit saved."), "good"); done();
  }
  function komWear(i){
    const k = (S.kombin || [])[i]; if(!k) return;
    for(const c in k.acc){ const a = S.acc[c], s = k.acc[c]; if(!a) continue; a.on = s.on; if(s.on){ a.m = s.m; if(c !== "ayakkabi"){ if(isKit(s) && !isKit(a) && a.c != null) a.pc = {c:a.c, m:a.m || 0, tc:a.tc}; a.c = s.c; a.tc = s.tc; } } }
    if(S.balls.own.includes(k.ball)) S.balls.on = k.ball;
    TRY = {}; try{ SFX.tap(); }catch(e){} toast(T("Kombin giyildi.", "Outfit on."), "good"); done();
  }

  /* ---------- İNCELE ---------- */
  function incele(it){
    const wearable = it.cat === "ayakkabi" || PCS.includes(it.cat), acc = pvAcc(), fx = it.fx && E.KIT[it.fx] ? it.fx : null;
    if(wearable){ if(it.cat === "ayakkabi") acc.ayakkabi = {...(acc.ayakkabi || {}), on:it.key >= 0, m:Math.max(0, it.key)}; else if(!it.plain) acc[it.cat] = {...(acc[it.cat] || {}), on:true, c:it.key, m:0, tc:E.KIT[it.fx].a}; }
    const tat = it.cat === "dovme";   // 13 Ara 2026: dövme incelemesi ayakta duran oyuncunun üstünde, kol ve bacak yerinde
    if(tat) acc.dovme = {...(acc.dovme || {}), on:true, k:it.key, yer:(S.acc.dovme && S.acc.dovme.yer) === "bacak" ? "bacak" : "kol"};
    SH = {it, acc};
    const live = (it.cat === "ayakkabi" && it.key >= 0 && SHOES[it.key].fx && it.gem) || (PCS.includes(it.cat) && !it.plain);
    const big = live ? `<canvas data-m2art="1" width="520" height="300"></canvas>` : `<span class="m2-th big">${thumb(it, 120)}</span>`;
    const own = fansOf((() => { const o = {}; if(it.cat === "ayakkabi") o.ayakkabi = {on:it.key >= 0, m:Math.max(0, it.key)}; else if(wearable) o[it.cat] = {on:true, c:2}; return o; })());
    const left = fx ? E.ALLP.filter(p => !E.pOwns(p, fx)) : [], sp = fx && E.setPrice ? E.setPrice(fx) : null;
    const setRow = fx ? `<div><div class="m2-lab">${T("TAKIMIN PARÇALARI", "SET PIECES")} · ${4 - left.length}/4</div><div class="m2-set">${E.ALLP.map(p => { const o = E.pOwns(p, fx), cur = p === it.cat;
        return `<button class="${cur ? "on" : ""}" data-m2go="${p}:${p === "ayakkabi" ? SHOES.findIndex(s => s.fx === fx) : "ea:" + fx}"><img src="${E.pThumb(p, fx)}" alt="">${CATS.find(c => c[0] === p)[1]()}<br>${o ? `<span class="ok">✓ ${T("sende", "owned")}</span>` : gem(E.pPrice(p, fx))}</button>`; }).join("")}</div>
        ${sp && sp.n >= 2 ? `<button class="m2-b set" data-m2="set">${T(`KALAN ${sp.n} PARÇAYI AL`, `BUY THE ${sp.n} LEFT`)} · ${gem(sp.pr)} <s>${sp.sum.toLocaleString("tr-TR")}</s></button>` : ""}</div>` : "";
    const facts = `<div class="m2-facts">${wearable ? `<div><b>+%${own}</b>${T("taraftar", "fans")}</div>` : ""}${it.R.nm ? `<div><b style="color:${it.R.c}">${it.R.nm}</b>${T("nadirlik", "rarity")}</div>` : ""}${fx ? `<div><b>${4 - left.length}/4</b>${T("takım", "set")}</div>` : `<div><b>${it.own ? "✓" : priceTx(it) || "🔒"}</b>${it.own ? T("sende", "owned") : it.lock ? T("kilitli", "locked") : T("fiyat", "price")}</div>`}</div>`;
    showSheet(`<div class="m2-sh" style="--c:${it.R.c}"><div class="m2-big">${it.R.nm ? `<em>${it.R.nm}</em>` : ""}${big}</div>
      <div><div class="m2-h">${up(it.nm)}</div><div class="m2-p">${it.ds || ""}</div></div>
      ${wearable ? `<div><div class="m2-lab">${T("ÜSTÜNDE NASIL DURUYOR", "HOW IT LOOKS ON YOU")}</div><div class="m2-on">${[T("DURUŞ", "STANDING"), T("KOŞU", "RUNNING"), T("HAVADA", "IN THE AIR")].map((t, i) => `<div><canvas data-m2p="${i}" width="220" height="250"></canvas><small>${t}</small></div>`).join("")}</div></div>` : ""}
      ${tat ? `<div><div class="m2-lab">${T("ÜSTÜNDE NASIL DURUYOR", "HOW IT LOOKS ON YOU")}</div><div class="m2-on dv">${[["kol", T("KOL", "ARM")], ["bacak", T("BACAK", "LEG")]].map(([y, t]) => `<div class="${acc.dovme.yer === y ? "on" : ""}"><canvas data-m2dv="${y}" width="220" height="300"></canvas><small>${t}${acc.dovme.yer === y ? " · " + T("seçili", "selected") : ""}</small></div>`).join("")}</div></div>` : ""}
      ${setRow}${facts}
      <div class="m2-act"><button class="m2-b" data-m2="saha">▶ ${T("SAHADA DENE", "TRY ON COURT")}</button><span id="m2sa"></span></div></div>`,
      [{t:T("KAPAT", "CLOSE"), cls:"ghost", f:() => { SH = null; }}], {cls:"dolap m2-sheet", top:`<span class="tag yellow">${T("İNCELE", "DETAILS")}</span>`, onShow: box => {
        const md = $("modal"), bg = e => { if(e.target !== md) return; md.removeEventListener("click", bg); if(document.querySelector("#modal .m2-sh")){ SH = null; closeModalNow(); } };   // 14 Ara 2026: arka plana dokununca da kapanır
        md.addEventListener("click", bg);
        const sa = box.querySelector("#m2sa"), key = it.cat + ":" + it.key;
        const paint = () => { const c = find(it.cat, it.key) || it;
          sa.innerHTML = c.lock ? `<span class="m2-b x">🔒 ${c.lock}</span>` : !c.own ? `<button class="m2-b g" data-m2s="buy">${ARM === key ? T("ONAYLA", "CONFIRM") : T("SATIN AL", "BUY")} · ${priceTx(c)}</button>`
            : c.worn && !c.multi ? `<span class="m2-b x">✓ ${T("ÜSTÜNDE", "WEARING")}</span>` : `<button class="m2-b" data-m2s="wear">${c.multi ? (c.worn ? T("KAPAT", "TURN OFF") : T("AÇ", "TURN ON")) : T("GİY", "WEAR")}</button>`; };
        paint();
        box.addEventListener("click", e => { const b = e.target.closest("[data-m2s], [data-m2go], [data-m2]"); if(!b) return; e.stopPropagation(); const c = find(it.cat, it.key) || it;
          if(b.dataset.m2s === "buy"){ const was = ARM; buy(c); if(ARM === key && was !== key) paint(); else if(find(it.cat, it.key) && find(it.cat, it.key).own){ SH = null; closeModalNow(); } }
          else if(b.dataset.m2s === "wear"){ wear(c); SH = null; closeModalNow(); }
          else if(b.dataset.m2go){ const [cat, k] = [b.dataset.m2go.slice(0, b.dataset.m2go.indexOf(":")), b.dataset.m2go.slice(b.dataset.m2go.indexOf(":") + 1)]; SH = null; closeModalNow(); CAT = cat; FIL = "all"; const n = find(cat, k); if(n){ if(dolap() && !n.own) SHOP_TAB = "acc"; SEL = {cat, key:n.key}; if(!n.own) TRY[cat] = n.key; } renderShop(); }
          else if(b.dataset.m2 === "set"){ if((S.gems || 0) < sp.pr) return need(sp.pr); if(ARM !== "set:" + fx){ ARM = "set:" + fx; b.firstChild.textContent = T("ONAYLA", "CONFIRM") + " · "; return; } ARM = ""; E.ALLP.forEach(p => delete TRY[p]); E.buySet(fx); SH = null; closeModalNow(); }
          else if(b.dataset.m2 === "saha"){ SH = null; closeModalNow(); if(!c.own && !c.lock) TRY[c.cat] = c.key; saha(); } }); }});
  }

  /* ---------- SAHADA DENE: denenen kombin kayda yazılmadan sokak sahasında ---------- */
  let TR = null;
  const save0 = window.save;
  window.save = function(){ if(!TR || !S) return save0.apply(this, arguments); const t = {acc:S.acc, balls:S.balls, dk:S.dk, fc:S.freeCfg};
    S.acc = TR.acc; S.balls = TR.balls; S.dk = TR.dk; if(TR.fc) S.freeCfg = TR.fc; try{ return save0.apply(this, arguments); } finally { S.acc = t.acc; S.balls = t.balls; S.dk = t.dk; S.freeCfg = t.fc; } };
  function restore(){ if(!TR) return false; S.acc = TR.acc; S.balls = TR.balls; S.dk = TR.dk; if(TR.fc) S.freeCfg = TR.fc; TR = null; return true; }
  function saha(){
    if(TR) return; const lit = courtLv() >= 4;
    TR = {acc:S.acc, balls:S.balls, dk:S.dk, fc:S.freeCfg};
    S.acc = pvAcc(); S.balls = {...S.balls, on:TRY.top != null ? TRY.top : (S.balls.on || 0)}; if(TRY.smac) S.dk = {own:[TRY.smac], off:[]};
    S.freeCfg = {...(S.freeCfg || {}), v:0, wx:"clear", tod:lit ? "night" : "evening", hour:lit ? 20.1 : 18.6, k:TRY.smac || CAT === "smac" ? "dunk" : "mix"};
    try{ startFree(); setTimeout(() => { try{ if(M && M.free) banner(T("DENEME KOMBİNİ", "TRY-ON OUTFIT"), "#19e0ff"); }catch(e){} }, 600); }catch(e){ restore(); console.error("[magaza2]", e); }
  }
  const fe = window.freeEnd;
  if(typeof fe === "function") window.freeEnd = function(){ let r; try{ r = fe.apply(this, arguments); } finally { var was = restore(); if(was) save(); }
    if(was){ try{ modalQueue.length = 0; closeModalNow(); }catch(e){} try{ setTab("vShop"); renderShop(); toast(T("Deneme bitti; kombin mağazada seni bekliyor.", "Try-on over; the outfit is waiting in the shop."), "good"); }catch(e){} }
    return r; };

  /* ---------- bağlama ---------- */
  document.addEventListener("click", e => {
    const g = e.target.closest("#vShop [data-m2go]"); if(g){ const i = g.dataset.m2go.indexOf(":"); try{ SFX.tap(); }catch(_){} go(g.dataset.m2go.slice(0, i), g.dataset.m2go.slice(i + 1)); return; }
    const b = e.target.closest("#vShop [data-m2cat], #vShop [data-m2fil], #vShop [data-m2it], #vShop [data-m2], #vShop [data-m2k], #vShop [data-m2kdel]"); if(!b) return;
    const tap = () => { try{ SFX.tap(); }catch(_){} };
    if(b.dataset.m2kdel != null){ e.stopPropagation(); S.kombin.splice(+b.dataset.m2kdel, 1); tap(); done(); return; }
    if(b.dataset.m2k != null){ komWear(+b.dataset.m2k); return; }
    if(b.dataset.m2cat){ const was = OPEN; if(!dolap()) OPEN = !b.classList.contains("m2-boxb") && b.dataset.m2cat !== "kutu";
      if(CAT === b.dataset.m2cat && was !== OPEN){ tap(); SEL = null; ARM = ""; renderShop(); return; }
      if(CAT !== b.dataset.m2cat){ tap(); CAT = b.dataset.m2cat; SEL = null; ARM = ""; if(TRY[CAT] != null){ const it = find(CAT, TRY[CAT]); if(it) SEL = {cat:CAT, key:it.key}; } renderShop(); } return; }
    if(b.dataset.m2fil){ tap(); FIL = FIL === b.dataset.m2fil ? "all" : b.dataset.m2fil; renderShop(); return; }
    if(b.dataset.m2it != null){ const it = find(CAT, b.dataset.m2it); if(it) pick(it); return; }
    const a = b.dataset.m2, it = SEL ? find(SEL.cat, SEL.key) : null;
    if(a === "pose"){ POSE = (POSE + 1) % 4; tap(); const pv = document.getElementById("m2pv"); if(pv) person(pv, pvAcc(), POSE); const lb = document.querySelector(".m2-pv s"); if(lb) lb.textContent = [T("Duruş", "Standing"), T("Koşu", "Running"), T("Havada", "In the air"), T("Yakın", "Close-up")][POSE]; }
    else if(a === "reset"){ TRY = {}; SEL = null; ARM = ""; tap(); renderShop(); }
    else if(a === "unsel"){ SEL = null; ARM = ""; tap(); renderShop(); }
    else if(a === "home"){ OPEN = false; SEL = null; ARM = ""; FIL = "all"; try{ window.M3 && M3.close && M3.close(); }catch(_){} tap(); renderShop(); }   // 14 Ara 2026: alt çubuğu kapat
    else if(a === "godolap"){ tap(); SHOP_TAB = "dolap"; SEL = null; renderShop(); }
    else if(a === "ksave") komSave();
    else if(a === "saha") saha();
    else if(a === "buy" && it) buy(it);
    else if(a === "wear" && it) wear(it);
    else if(a === "off" && it){ S.acc[it.cat].on = false; delete TRY[it.cat]; tap(); done(); }
    else if(a === "incele" && it){ tap(); incele(it); }
    else if(a === "renk" && it){ tap(); openDolap(it.cat); }
  });
  function go(cat, key){ OPEN = cat !== "kutu"; CAT = cat; FIL = "all"; ARM = ""; const n = find(cat, key); if(n){ if(dolap() && !n.own) SHOP_TAB = "acc"; SEL = {cat, key:n.key}; if(!n.own && !n.lock && cat !== "dovme") TRY[cat] = n.key; } else SEL = null; renderShop();
    setTimeout(() => { const el = document.querySelector("#vShop .m2-it.sel"); if(el) el.scrollIntoView({block:"center", behavior:"smooth"}); }, 60); }
  const rs = window.renderShop;
  window.renderShop = function(){ if(TR && !(M && M.free)) restore(); const r = rs.apply(this, arguments); try{ after(); }catch(e){ console.error("[magaza2]", e); } return r; };

  const css = document.createElement("style");
  css.textContent = `
  #vShop .stabs.m2-t4{grid-template-columns:repeat(4,1fr)}
  #vShop .stabs.m2-t4 .stab{font-size:9.5px!important;letter-spacing:0!important}
  .m2{font-family:var(--ui);color:#fff;padding-bottom:6px} .m2 *{box-sizing:border-box} .m2 button{font-family:var(--ui);color:#fff;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .m2-hero{position:sticky;top:64px;z-index:5;display:grid;grid-template-columns:146px 1fr;gap:8px;padding:8px;border-radius:18px;background:linear-gradient(160deg,#232c7c,#141a52);box-shadow:inset 0 0 0 2px #3b4ab0,0 5px 0 #070b26,0 12px 18px rgba(4,8,30,.7)}
  .m2-pv{position:relative;cursor:pointer} .m2-pv canvas{width:146px;height:195px;border-radius:13px;display:block}
  .m2-pv em{position:absolute;left:5px;top:5px;padding:3px 6px;border-radius:7px;background:#19e0ff;color:#04233a;font:800 9px/1 var(--ui);font-style:normal;letter-spacing:.4px} .m2-pv em.ok{background:#2fbf71;color:#fff}
  .m2-pv u{position:absolute;right:5px;bottom:5px;width:25px;height:25px;border-radius:50%;background:rgba(0,0,0,.5);text-decoration:none;display:grid;place-items:center;font:800 14px/1 var(--ui)}
  .m2-pv s{position:absolute;left:5px;bottom:7px;padding:3px 6px;border-radius:7px;background:rgba(0,0,0,.5);text-decoration:none;font:800 9px/1 var(--ui);color:#fff}
  .m2-slots{display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:1fr 1fr auto auto;gap:5px;align-content:stretch;min-width:0}
  .m2-slot{position:relative;padding:4px 2px 4px;border-radius:11px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;text-align:center;min-width:0;display:flex;flex-direction:column;justify-content:center}
  .m2-slot.on{box-shadow:inset 0 0 0 2px #ffc83d;background:#2a2f6e}
  .m2-slot.try::after{content:"";position:absolute;right:3px;top:3px;width:8px;height:8px;border-radius:50%;background:#19e0ff;box-shadow:0 0 6px #19e0ff}
  .m2-slot img.th,.m2-slot canvas,.m2-slot svg{width:46px!important;height:32px!important;object-fit:contain;display:block;margin:0 auto} .m2-slot img.off{opacity:.3;filter:grayscale(1)}
  .m2-slot small{display:block;margin-top:2px;font:700 9px/1 var(--ui);color:#c3ccf5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .m2-fan{grid-column:1/-1;display:flex;align-items:center;justify-content:space-between;padding:5px 8px;border-radius:10px;background:#0f1444;font:700 10.5px/1.1 var(--ui);color:#c3ccf5}
  .m2-fan b{font:800 14px/1 var(--display,var(--ui));color:#ffc83d} .m2-fan b i{font-style:normal;margin-left:3px;color:#2ee59d;font-size:10px}
  .m2-btns{grid-column:1/-1;display:grid;grid-template-columns:1.15fr 1fr;gap:5px}
  .m2 .m2-b,.m2-sh .m2-b{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:9px 5px;border-radius:11px;text-align:center;font:800 11px/1 var(--ui);letter-spacing:.2px;background:#3558ff;box-shadow:0 3px 0 #1b2f9e;color:#fff;border:0;white-space:nowrap}
  .m2-b.g{background:#2fbf71!important;box-shadow:0 3px 0 #17804a!important} .m2-b.g.arm{background:#ffc83d!important;color:#3a2600!important;box-shadow:0 3px 0 #a87400!important}
  .m2-b.d{background:#1a2260!important;box-shadow:inset 0 0 0 2px #3b4ab0!important} .m2-b.x{background:#5a648f!important;box-shadow:none!important} .m2-b.l{background:#e6eaff!important;color:#141b3c!important;box-shadow:none!important}
  .m2-b img{width:13px;height:13px}
  /* mağaza: ince deneme şeridi + simgeli kategoriler */
  .m2-st{position:sticky;top:64px;z-index:5;display:grid;grid-template-columns:72px 1fr;gap:10px;align-items:center;padding:7px 9px 7px 7px;border-radius:16px;background:linear-gradient(160deg,#232c7c,#141a52);box-shadow:inset 0 0 0 2px #3b4ab0,0 4px 0 #070b26,0 10px 16px rgba(4,8,30,.7)}
  .m2-st.try{box-shadow:inset 0 0 0 2px #19e0ff,0 4px 0 #070b26,0 10px 16px rgba(4,8,30,.7)}
  .m2-pv.sm canvas{width:72px;height:96px;border-radius:11px} .m2-pv.sm u{width:20px;height:20px;right:3px;bottom:3px;font-size:11px}
  .m2-stx{min-width:0} .m2-stx>b{display:block;font:800 italic 19px/1 var(--display,var(--ui));letter-spacing:.8px} .m2-st.try .m2-stx>b{color:#19e0ff}
  .m2-stx>small{display:block;margin:4px 0 8px;font:700 11.5px/1.25 var(--ui);color:#c3ccf5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .m2-stx>small i{font-style:normal;color:#ffc83d;font-weight:800}
  .m2-cats{display:flex;gap:6px;margin:11px -14px 0;padding:0 14px 8px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch} .m2-cats::-webkit-scrollbar{display:none}
  .m2-cats button{position:relative;flex:none;width:66px;padding:6px 2px 6px;border-radius:13px;background:#141a52;box-shadow:inset 0 0 0 2px #2c3a8a;text-align:center}
  .m2-cats button.bx:not(.on){background:linear-gradient(180deg,#5a3d10,#2c1c06);box-shadow:inset 0 0 0 2px #ffc83d} .m2-cats button.bx:not(.on) b{color:#ffe08a}
  .m2-cats button.bx.fr::before{content:"";position:absolute;left:5px;top:5px;width:9px;height:9px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 0 2px #141a52}
  .m2-cats button.on{background:#fff;box-shadow:0 3px 0 #9aa6d6} .m2-cats button.on b{color:#141b3c}
  .m2-cats button.try::after{content:"";position:absolute;right:5px;top:5px;width:8px;height:8px;border-radius:50%;background:#19e0ff;box-shadow:0 0 6px #19e0ff}
  .m2-cats span{display:grid;place-items:center;height:34px} .m2-cats span img.th,.m2-cats span canvas,.m2-cats span svg{width:44px!important;height:32px!important;object-fit:contain;display:block} .m2-cats span img.off{opacity:.45;filter:grayscale(1)} .m2-cats span em{font-style:normal;font-size:24px;line-height:1}
  .m2-cats b{display:block;margin-top:3px;font:800 10.5px/1 var(--ui);color:#dfe6ff;white-space:nowrap} .m2-cats i{position:absolute;left:5px;top:4px;font:800 8.5px/1 var(--ui);font-style:normal;color:#8f9ad0} .m2-cats button.on i{color:#5a648f}
  .m2-deal{margin-top:14px}
  .m2-boxb{position:relative;display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:6px 12px 6px 6px;border-radius:14px;text-align:left;
    background:radial-gradient(ellipse 60% 130% at 0 50%,rgba(255,200,61,.45),transparent 70%),linear-gradient(100deg,#5a3d10,#2c1c06 70%);box-shadow:inset 0 0 0 2px #ffc83d,0 4px 0 #1a1002}
  .m2-boxb.on{background:linear-gradient(100deg,#7a5414,#3d2708 70%)}
  .m2-bxi{flex:none;width:70px;height:52px;display:grid;place-items:center} .m2-bxi img{width:70px;height:52px;object-fit:contain;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))}
  .m2-bxt{flex:1;min-width:0} .m2-bxt b{display:block;font:900 15px/1.1 var(--ui);letter-spacing:.6px;color:#ffe08a} .m2-bxt small{display:block;margin-top:3px;font:700 11px/1.2 var(--ui);color:#f3dfb0}
  .m2-boxb u{flex:none;text-decoration:none;font:900 20px/1 var(--ui);color:#ffe08a}
  .m2-boxb.fr::before{content:"";position:absolute;left:6px;top:6px;width:11px;height:11px;border-radius:50%;background:#ff4d5e;box-shadow:0 0 0 2px #2c1c06,0 0 8px #ff4d5e;animation:m2bxp 1.2s ease-in-out infinite}
  @keyframes m2bxp{50%{transform:scale(1.25)}}
  /* dolabım: soyunma odası (sıcak ahşap tonları) */
  .m2.dl .m2-hero{background:linear-gradient(160deg,#6a4322,#2c1a0c);box-shadow:inset 0 0 0 2px #d39a55,0 5px 0 #140b04,0 12px 18px rgba(10,5,0,.7)}
  .m2.dl .m2-hero::before{content:"";position:absolute;inset:0;border-radius:18px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.14) 0 2px,transparent 2px 26px);pointer-events:none}
  .m2.dl .m2-hero>*{position:relative}
  .m2.dl .m2-slot{background:#2a180b;box-shadow:inset 0 0 0 2px #7a5230} .m2.dl .m2-slot.on{background:#4a2c12;box-shadow:inset 0 0 0 2px #ffc83d} .m2.dl .m2-slot small{color:#f1d9b8}
  .m2.dl .m2-fan{background:#2a180b;color:#f1d9b8}
  .m2.dl .m2-hero .m2-btns{grid-template-columns:1fr 1fr} .m2.dl .m2-hero .m2-b{font-size:9.5px;padding:9px 2px;white-space:nowrap;letter-spacing:0}
  .m2.dl .m2-b{background:#d9822b!important;box-shadow:0 3px 0 #8a4d12!important} .m2.dl .m2-b.d{background:#2a180b!important;box-shadow:inset 0 0 0 2px #d39a55!important}
  .m2.dl .m2-bar .m2-b{background:#3558ff!important;box-shadow:0 3px 0 #1b2f9e!important} .m2.dl .m2-bar .m2-b.l{background:#e6eaff!important;box-shadow:none!important} .m2.dl .m2-bar .m2-b.x{background:#5a648f!important;box-shadow:none!important}
  .m2-dh{display:flex;align-items:center;gap:7px;margin:14px 0 8px} .m2-dh b{font:800 italic 17px/1 var(--display,var(--ui));letter-spacing:.8px} .m2-dh i{font:800 11px/1 var(--ui);font-style:normal;padding:3px 7px;border-radius:8px;background:#d9822b;color:#fff;margin-right:auto}
  .m2-dh button{padding:7px 9px;border-radius:9px;background:#1a2260;box-shadow:inset 0 0 0 1.5px #3b4ab0;font:800 10.5px/1 var(--ui);color:#dfe6ff} .m2-dh button.on{background:#fff;color:#141b3c;box-shadow:none}
  .m2.dl .m2-grid{grid-template-columns:repeat(4,1fr)} .m2.dl .m2-it{padding:13px 2px 5px} .m2.dl .m2-it b{font-size:10.5px} .m2.dl .m2-it small{font-size:9px;padding:3px 5px}
  .m2-chips{display:flex;gap:6px;margin:10px -14px 0;padding:0 14px 6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch} .m2-chips::-webkit-scrollbar{display:none}
  .m2-chips button{flex:none;padding:8px 11px;border-radius:999px;background:#1a2260;font:800 12px/1 var(--ui);color:#c3ccf5;box-shadow:inset 0 0 0 2px #2c3a8a}
  .m2-chips button.on{background:#fff;color:#141b3c;box-shadow:none} .m2-chips i{font-style:normal;font-size:10px;opacity:.65}
  .m2-fil{display:flex;gap:7px;margin:4px -14px 0;padding:0 14px 10px;overflow-x:auto;scrollbar-width:none} .m2-fil::-webkit-scrollbar{display:none}
  .m2-fil button{flex:none;min-width:58px;padding:11px 13px;border-radius:11px;background:#141a52;color:var(--c,#aeb8ee);box-shadow:inset 0 0 0 2px var(--c,#2c3a8a);font:800 13.5px/1 var(--ui)}
  .m2-fil button.on{background:var(--c,#fff);color:#141b3c}
  .m2-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:2px}
  .m2-it{position:relative;padding:14px 3px 6px;border-radius:13px;text-align:center;min-width:0;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 22%,#151b55),#0f1444);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 70%,#1b2550)}
  .m2-it.sel{box-shadow:inset 0 0 0 3px #19e0ff,0 0 14px rgba(25,224,255,.5)} .m2-it.m2-lk{opacity:.62}
  .m2-th{display:block} .m2-it .m2-th{height:50px;display:grid;place-items:center}
  .m2-th img.th{width:100%;height:50px;object-fit:contain;display:block;filter:drop-shadow(0 4px 3px rgba(0,0,0,.5))} .m2-it .m2-th canvas,.m2-it .m2-th svg{width:46px!important;height:46px!important;border-radius:9px}
  .m2-it>i{position:absolute;left:6px;top:5px;font:800 8px/1 var(--ui);font-style:normal;letter-spacing:.4px;color:var(--c)}
  .m2-it>u{position:absolute;right:5px;top:4px;padding:2px 4px;border-radius:5px;background:#19e0ff;color:#04233a;text-decoration:none;font:800 7.5px/1 var(--ui)}
  .m2-it b{display:block;margin-top:2px;font:800 11.5px/1.1 var(--ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .m2-it small{display:inline-flex;align-items:center;gap:3px;margin-top:4px;padding:3px 6px;border-radius:7px;background:rgba(0,0,0,.38);font:800 10.5px/1 var(--ui);max-width:100%;white-space:nowrap;overflow:hidden}
  .m2-it small img{width:12px;height:12px} .m2-it small.ok{background:#2fbf71} .m2-it small.w{background:#ffc83d;color:#3a2600} .m2-it small.lk{font-size:8.5px;background:rgba(0,0,0,.5)}
  .m2-none{margin:18px 6px;text-align:center;font:700 13px/1.4 var(--ui);color:#aeb8ee}
  .m2-bar{position:sticky;bottom:6px;z-index:6;margin-top:10px;display:flex;align-items:center;gap:6px;padding:7px;border-radius:16px;background:#fff;color:#141b3c;box-shadow:0 5px 0 #070b26,0 -6px 18px rgba(4,8,30,.55)}
  .m2-bar .m2-th{flex:none;width:52px} .m2-bar .m2-th img.th{height:38px;filter:drop-shadow(0 3px 2px rgba(0,0,0,.3))} .m2-bar .m2-th canvas,.m2-bar .m2-th svg{width:38px!important;height:38px!important;border-radius:8px;display:block;margin:0 auto}
  .m2-bar>div{flex:1;min-width:0;font:700 10px/1.25 var(--ui);color:#5a648f;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .m2-bar>div b{display:block;font:800 13.5px/1.1 var(--ui);color:#141b3c;overflow:hidden;text-overflow:ellipsis}
  .m2-bar .m2-b{flex:none;padding:11px 9px}
  .m2-bx{position:absolute;top:-11px;right:-5px;z-index:2;width:28px;height:28px;border-radius:50%;border:0;background:#141b3c;color:#fff;font:900 14px/28px var(--ui,sans-serif);text-align:center;padding:0;box-shadow:0 2px 0 #070b26,0 0 0 2px #fff}
  .m2-btns.one{grid-template-columns:1fr}
  .m2-bar.v2{display:block;padding:9px;border-radius:18px;background:linear-gradient(180deg,#222b80,#0f1444);color:#fff;box-shadow:inset 0 0 0 2px var(--c,#3b4ab0),0 5px 0 #070b26,0 -8px 20px rgba(4,8,30,.65)}
  .m2-bar.v2 .m2-bi{display:flex;align-items:center;gap:8px} .m2-bar.v2 .m2-bi>div{flex:1;min-width:0;font:700 10.5px/1.25 var(--ui);color:#b9c4f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .m2-bar.v2 .m2-bi>div b{display:block;font:800 15px/1.1 var(--ui);color:#fff;overflow:hidden;text-overflow:ellipsis}
  .m2-bar.v2 .m2-ba{display:grid;grid-template-columns:1fr 1.25fr 1.45fr;gap:6px;margin-top:8px}
  .m2-bar.v2 .m2-b{height:44px;padding:0 4px;border-radius:13px;font-size:10.5px;gap:5px;white-space:nowrap}
  .m2-bar.v2 .m2-b.o{background:rgba(255,255,255,.07)!important;box-shadow:inset 0 0 0 2px #5f73e0!important;color:#fff!important}
  .m2-bar.v2 .m2-bi .m2-b.o{height:32px;padding:0 10px;flex:none}
  .m2-bar.v2 .m2-b.buy{flex-direction:column;gap:3px;background:linear-gradient(180deg,#48e08d,#1fa863)!important;box-shadow:0 4px 0 #107a45,inset 0 2px 0 rgba(255,255,255,.35)!important;color:#fff!important;font-size:12.5px;letter-spacing:.5px}
  .m2-bar.v2 .m2-b.buy i{font-style:normal;display:inline-flex;align-items:center;gap:3px;padding:2px 7px;border-radius:7px;background:rgba(0,0,0,.28);font:800 11px/1 var(--ui)} .m2-bar.v2 .m2-b.buy i img{width:12px;height:12px}
  .m2-bar.v2 .m2-b.buy.arm{background:linear-gradient(180deg,#ffd964,#f0a400)!important;box-shadow:0 4px 0 #a87400!important;color:#3a2600!important}
  .m2-bar.v2 .m2-b.x{background:#4a5384!important;box-shadow:none!important;color:#dfe6ff!important}
  .m2-bar.v3{display:grid;grid-template-columns:98px 1fr;gap:9px 11px;padding:10px;border-radius:20px;background:linear-gradient(180deg,#2c3796,#141a52);color:#fff;box-shadow:inset 0 0 0 2.5px var(--c,#3b4ab0),inset 0 5px 0 2.5px rgba(255,255,255,.07),0 5px 0 #070b26,0 -10px 24px rgba(4,8,30,.75)}
  .m2-pv3{position:relative;width:98px;height:118px;border-radius:14px;overflow:hidden;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--c) 50%,#1a2060),#0c1038 80%);box-shadow:inset 0 0 0 2px var(--c)}
  .m2-pv3 canvas{width:98px!important;height:131px!important;display:block;margin-top:6px} .m2-pv3.th img.th,.m2-pv3.th canvas,.m2-pv3.th svg{width:80px!important;height:80px!important;margin:0;object-fit:contain;filter:drop-shadow(0 4px 3px rgba(0,0,0,.45))}
  .m2-pv3 u{position:absolute;right:5px;bottom:5px;width:22px;height:22px;border-radius:50%;background:#0c1038;color:#fff;font:800 13px/22px var(--ui);text-align:center;text-decoration:none;box-shadow:inset 0 0 0 1.5px var(--c)}
  .m2-in3{min-width:0;display:flex;flex-direction:column;justify-content:center;gap:4px;padding-right:18px}
  .m2-in3 .m2-rr{align-self:flex-start;padding:3.5px 8px 3px;border-radius:7px;background:var(--c);color:#0a1038;font:900 9.5px/1 var(--ui);font-style:normal;letter-spacing:1px}
  .m2-bar.v3 .m2-in3>b{color:#fff;display:block;font:800 19px/1.1 var(--ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .m2-in3>small{font:700 11.5px/1.2 var(--ui);color:#b9c4f5;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} .m2-in3>small i{font-style:normal;color:#7dffb8}
  .m2-sec3{display:grid;grid-template-columns:1fr 1.25fr;gap:6px;margin-top:4px}
  .m2 .m2-bar.v3 .m2-b{white-space:nowrap} .m2 .m2-bar.v3 .m2-b.o{height:36px;padding:0 4px;border-radius:11px;gap:5px;font-size:11px;background:rgba(255,255,255,.08)!important;box-shadow:inset 0 0 0 2px #5f73e0!important;color:#fff!important}
  .m2-buy3{grid-column:1/-1;display:flex;gap:7px} .m2 .m2-bar.v3 .m2-buy3 .m2-b{flex:1;height:50px;border-radius:14px;font-size:15px;letter-spacing:.8px;gap:9px}
  .m2 .m2-bar.v3 .m2-buy3 .m2-b.o{flex:none;height:50px;padding:0 13px;font-size:12px} .m2 .m2-bar.v3 .m2-buy3 .m2-b.o.rs{width:50px;padding:0;font-size:20px}
  .m2 .m2-bar.v3 .m2-b.buy{background:linear-gradient(180deg,#52e896,#1fa863)!important;box-shadow:0 4px 0 #107a45,inset 0 2px 0 rgba(255,255,255,.4)!important;color:#fff!important;text-shadow:0 1.5px 0 rgba(0,0,0,.25)}
  .m2 .m2-bar.v3 .m2-b.buy i{font-style:normal;display:inline-flex;align-items:center;gap:4px;padding:4px 9px;border-radius:9px;background:rgba(0,0,0,.3);font:800 13.5px/1 var(--ui);text-shadow:none} .m2 .m2-bar.v3 .m2-b.buy i img{width:15px;height:15px}
  .m2 .m2-bar.v3 .m2-b.buy.arm{background:linear-gradient(180deg,#ffd964,#f0a400)!important;box-shadow:0 4px 0 #a87400!important;color:#3a2600!important;text-shadow:none}
  .m2 .m2-bar.v3 .m2-b.x{background:#4a5384!important;box-shadow:none!important;color:#dfe6ff!important}
  .m2.dl .m2-bar.v2 .m2-b.o{background:rgba(255,255,255,.07)!important;box-shadow:inset 0 0 0 2px #5f73e0!important} .m2.dl .m2-bar.v2 .m2-b.buy{background:linear-gradient(180deg,#48e08d,#1fa863)!important;box-shadow:0 4px 0 #107a45!important}
  .m2-lab{margin:12px 0 6px;font:800 10.5px/1 var(--ui);letter-spacing:.8px;color:#8f9ad0}
  .m2-lab.m2-sec{margin:12px 0 0;color:#c3ccf5} .m2-cats2{justify-content:flex-start}
  .m2-cats:has(.c2){display:grid;grid-template-columns:repeat(4,1fr);gap:7px;overflow:visible;margin:9px 0 0;padding:0 0 4px} .m2-cats.m2-cats2:has(.c2){grid-template-columns:repeat(3,1fr)}
  .m2-cats button.c2{width:auto;min-width:0;padding:9px 2px 8px;border-radius:14px;background:radial-gradient(120% 90% at 50% 0,color-mix(in srgb,var(--c1) 30%,#141a52),#141a52 70%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c1) 45%,#2c3a8a),0 3px 0 #080b2a;transition:transform .12s}
  .m2-cats button.c2:active{transform:translateY(2px)}
  .m2-cats button.c2 span{height:40px} .m2-cats button.c2 span img.ci{width:54px;height:40px;display:block;object-fit:contain;filter:drop-shadow(0 3px 2px rgba(0,0,0,.4))}
  .m2-cats button.c2 b{margin-top:5px;font-size:11.5px;color:#fff;letter-spacing:.2px}
  .m2-cats button.c2 i{left:auto;right:5px;top:5px;min-width:17px;padding:2.5px 4px;border-radius:8px;background:#0a0f38;color:#c9d2ff;font-size:8.5px;text-align:center;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--c1) 50%,transparent)}
  .m2-cats button.c2.on{background:linear-gradient(180deg,var(--c1),var(--c2));box-shadow:inset 0 0 0 2px rgba(255,255,255,.75),inset 0 6px 8px rgba(255,255,255,.25),0 3px 0 color-mix(in srgb,var(--c2) 60%,#000),0 0 14px color-mix(in srgb,var(--c1) 60%,transparent)}
  .m2-cats button.c2.on b{color:#fff;text-shadow:0 1.5px 0 rgba(0,0,0,.35)} .m2-cats button.c2.on i{background:rgba(10,15,56,.75);color:#fff;box-shadow:none}
  .m2-cats button.c2.try::after{right:auto;left:6px;top:6px}
  .m2.pg-home .m2-fil,.m2.pg-home .m2-grid,.m2.pg-home .m2-none,.m2.pg-home .m3-body,.m2.pg-home .m2-bar,.m2.pg-home .m2-st{display:none}
  .m2.pg-cat .m2-deal.top,.m2.pg-cat .m2-boxb,.m2.pg-cat .m2-lab.m2-sec,.m2.pg-cat .m2-cats{display:none}
  .m2.pg-cat .m2-st{position:static;margin-bottom:8px}
  .m2-ph{position:sticky;top:62px;z-index:6;margin:0 -14px 6px;padding:4px 14px 9px;background:linear-gradient(180deg,#0b112c 90%,rgba(11,17,44,0))}
  .m2-pt{display:flex;align-items:center;gap:10px;margin-bottom:9px}
  .m2-back{flex:none;width:42px;height:42px;display:grid;place-items:center;border:0;border-radius:14px;background:linear-gradient(180deg,#34409e,#232c7c);color:#fff;box-shadow:inset 0 0 0 2px #5f73e0,0 3px 0 #070b26}
  .m2-back:active{transform:translateY(2px);box-shadow:inset 0 0 0 2px #5f73e0,0 1px 0 #070b26}
  .m2-pt>b{flex:1;min-width:0;font:800 italic 25px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .m2-pt>i{flex:none;font:800 11px/1 var(--ui);font-style:normal;color:#dfe6ff;padding:7px 10px;border-radius:10px;background:color-mix(in srgb,var(--c1,#5f73e0) 26%,#141a52);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c1,#5f73e0) 55%,transparent)}
  .m2-strip{display:flex;gap:7px;overflow-x:auto;scrollbar-width:none;margin:0 -14px;padding:2px 14px 5px;-webkit-overflow-scrolling:touch}
  .m2-strip::-webkit-scrollbar{display:none}
  .m2-strip button.c2.sc{position:relative;flex:none;display:flex;align-items:center;gap:6px;height:42px;padding:0 12px 0 7px;border:0;border-radius:13px;color:#fff;background:#161d58;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c1) 40%,#2c3a8a),0 3px 0 #080b2a}
  .m2-strip button.c2.sc span{display:block;height:26px} .m2-strip button.c2.sc span img.ci{width:35px;height:26px;display:block;object-fit:contain}
  .m2-strip button.c2.sc b{font:800 12.5px/1 var(--ui);white-space:nowrap;margin:0} .m2-strip button.c2.sc i{display:none}
  .m2-strip button.c2.sc.on{background:linear-gradient(180deg,var(--c1),var(--c2));box-shadow:inset 0 0 0 2px rgba(255,255,255,.75),0 3px 0 color-mix(in srgb,var(--c2) 60%,#000)} .m2-strip button.c2.sc.on b{text-shadow:0 1.5px 0 rgba(0,0,0,.35)}
  .m2-strip button.c2.sc.try::after{content:"";position:absolute;right:5px;top:5px;width:7px;height:7px;border-radius:50%;background:#19e0ff}
  .m2-kom{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  .m2-kc{position:relative;padding:6px;border-radius:12px;background:#141a52;box-shadow:inset 0 0 0 2px #2c3a8a;text-align:center;font:800 10.5px/1.2 var(--ui);color:#fff;cursor:pointer}
  .m2-kc canvas{width:100%;aspect-ratio:1/1.2;border-radius:9px;display:block;margin-bottom:4px} .m2-kc b{display:block} .m2-kc span{display:inline-block;margin-top:4px;padding:4px 10px;border-radius:7px;background:#3558ff;font-size:10px}
  .m2-kc u{position:absolute;right:3px;top:3px;width:22px;height:22px;border-radius:50%;background:rgba(0,0,0,.55);text-decoration:none;display:grid;place-items:center;font-size:11px}
  .m2-kc.add{display:grid;place-items:center;align-content:center;gap:4px;color:#8f9ad0;min-height:120px} .m2-kc.add em{font:800 26px/1 var(--ui);font-style:normal}
  #m2box .cz-panel{margin-top:4px}
  .m2-sh{display:flex;flex-direction:column;gap:10px;text-align:left;font-family:var(--ui);color:#fff} .m2-sh *{box-sizing:border-box} .m2-sh button{font-family:var(--ui);cursor:pointer}
  .m2-big{position:relative;border-radius:16px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--c) 45%,#1a2060),#0c1038 75%);box-shadow:inset 0 0 0 2px var(--c);text-align:center;padding:6px 0}
  .m2-big canvas{width:86%;aspect-ratio:520/300;display:block;margin:0 auto} .m2-big .m2-th.big{display:grid;place-items:center;height:150px} .m2-big .m2-th.big img.th{height:140px;width:80%} .m2-big .m2-th.big canvas,.m2-big .m2-th.big svg{width:120px!important;height:120px!important;border-radius:16px}
  .m2-big em{position:absolute;left:10px;top:10px;padding:4px 9px;border-radius:8px;background:var(--c);color:#141b3c;font:800 11px/1 var(--ui);font-style:normal}
  .m2-h{font:800 italic 23px/1 var(--display,var(--ui));letter-spacing:.6px} .m2-p{margin-top:3px;font:600 12px/1.3 var(--ui);color:#c3ccf5}
  .m2-sh .m2-lab{margin:0 0 5px}
  .m2-on{display:grid;grid-template-columns:repeat(3,1fr);gap:6px} .m2-on div{position:relative} .m2-on canvas{width:100%;aspect-ratio:220/250;border-radius:12px;display:block}
  .m2-on.dv{grid-template-columns:1fr 1fr} .m2-on.dv canvas{aspect-ratio:220/300} .m2-on.dv div.on canvas{box-shadow:0 0 0 2px #ffc83d}
  .m2-on small{position:absolute;left:0;right:0;bottom:4px;text-align:center;font:800 9.5px/1 var(--ui);color:#fff;text-shadow:0 1px 2px #000}
  .m2-set{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
  .m2-set button{padding:5px 2px;border:0;border-radius:11px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;text-align:center;color:#fff;font:800 10px/1.25 var(--ui)}
  .m2-set button.on{box-shadow:inset 0 0 0 2px #19e0ff} .m2-set img{width:100%;height:32px;object-fit:contain;display:block} .m2-set button img.cn,.m2-set button>img+br+img{width:12px;height:12px;display:inline}
  .m2-set .ok{color:#2ee59d} .m2-set img[class]{width:12px;height:12px;display:inline-block}
  .m2-b.set{width:100%;margin-top:6px;background:#7b5cff!important;box-shadow:0 3px 0 #4a2fc0!important;padding:11px 6px!important} .m2-b.set s{opacity:.6;font-weight:700;margin-left:4px}
  .m2-facts{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px} .m2-facts div{padding:7px 4px;border-radius:11px;background:#0f1444;text-align:center;font:700 10px/1.2 var(--ui);color:#c3ccf5} .m2-facts b{display:block;font:800 14px/1.15 var(--display,var(--ui));color:#ffc83d} .m2-facts b img{width:13px;height:13px}
  .m2-act{display:grid;grid-template-columns:1fr 1.2fr;gap:7px} .m2-act .m2-b{width:100%;padding:13px 4px;font-size:12.5px} .m2-act #m2sa{display:block}`;
  document.head.appendChild(css);

  window.M2 = {html, after, saha, find, go, state:() => ({CAT, FIL, SEL, TRY})};
})();
