/* yetenek.js — 13 Ara 2026 (kullanıcı: "3'lük çizgisine yakın ve içinde ise bir adım geri gelme seçeneği olsun, onunla birlikte 3'lük olsun; bunlar antrenmanlarla
   gelişsin, yeni yetenek açıldı diye bildirilsin; şut animasyonlarını iyice geliştirelim, gerçekçi şut animasyonları olsun; sıçrayarak atış açılsın";
   "smaç basarken pota esneme animasyonu da ekleyelim"). Şut türleri listesi kullanıcının gönderdiği referanstan: sıçrayarak şut, turnike, smaç, üçlük,
   serbest atış, kanca, fadeaway, floater, panodan atış.

   1) YETENEKLER (S.sk): antrenman yaptıkça açılır. Kayıt: S.sk = {n:{sut, hiz, savunma, zip}: kaç kez çalışıldı, on:{id: açıldığı hafta}}.
      Koşul: ilgili çalışmanın belirli sayıda yapılması (+ gerekiyorsa beceri eşiği). Açılınca "YENİ YETENEK AÇILDI" penceresi, konfeti ve ses.
      Antrenman sekmesinin altında açık ve kilitli yeteneklerin listesi; kilitlilerde neyle açılacağı ve ilerleme yazar.
      Turnike, smaç, üçlük ve serbest atış baştan açık (oyunda zaten vardı).
   2) Şut duruşları (yalnızca görüntü; topun yolu ve isabet hesabı değişmez): nişan alırken dizler kırılır, bırakışta gövde yükselir, bilek takibi,
      sonra dizler bükülerek iniş. Sıçrayarak şutta oyuncu belirgin yükselir; fadeaway'de geriye yaslanır ve geriye kayar; kanca atışta kol baş üstünden yay çizer;
      geri adımda arka ayakla itip bir adım geri sıçrar; turnikede diz kalkar, kol çembere uzanır; floater'da tek elle erken ve yüksek bırakır.
      Duruşlar drawPerson'a pose ile verilir (pose.legs, pose.rot, kol hedefleri poseArms'ta yeni "yt" türüyle); oyuncu.js değişmedi.
   3) Smaçta pota: çember zaten aşağı esneyip yaylanarak dönüyor, file aşağı çekilip sallanıyordu (rimBend, netHit). Eklenen: pano ve direk aynı anda
      ~0,5 sn sönümlü titrer. Sokak ve salon potalarında, maçta ve antrenmanda. */
(function(){
  "use strict";
  if(window.YT || typeof setupScene !== "function") return;
  const T = (tr, en) => Lg(tr, en);

  /* ---------- 1) yetenek listesi ---------- */
  const DR = {sut:T("Şut", "Shooting"), hiz:T("Hız", "Speed"), savunma:T("Savunma", "Defense"), zip:T("Sıçrama", "Jumping")};
  const SK = [
    {id:"layup", ic:"🏃", tr:"Turnike", en:"Layup", d:T("Potaya sürüşte smaç olmazsa turnikeyle bitirirsin.", "When it's not a dunk, you finish drives with a layup."), base:true},
    {id:"bank", ic:"🪟", tr:"Panodan Atış", en:"Bank Shot", k:"sut", n:2, d:T("Panoya çarpan şutların daha yumuşak döner, potaya düşme şansı artar.", "Shots off the glass come off softer and drop more often.")},
    {id:"step", ic:"↩️", tr:"Geri Adım", en:"Step-Back", k:"sut", n:3, sk:40, d:T("Üçlük çizgisinin hemen içindeyken GERİ ADIM düğmesi çıkar: bir adım geri sıçrar, üçlük atarsın (isabet biraz zorlaşır). Uzun ikilik fırsatları daha sık gelir.", "Just inside the arc a STEP-BACK button appears: hop back and shoot a three (slightly harder). Long-two chances come more often.")},
    {id:"fade", ic:"🌙", tr:"Fadeaway", en:"Fadeaway", k:"sut", n:5, sk:50, d:T("Savunmacı yakınken geriye yaslanarak atarsın: blok yeme ihtimali düşer, isabet hafif zorlaşır.", "With a defender close you lean back: fewer blocks, slightly harder shot.")},
    {id:"jump", ic:"🚀", tr:"Sıçrayarak Şut", en:"Jump Shot", k:"sut", n:7, sk:58, d:T("Uzak şutlarda yerden yükselip tepede bırakırsın: yeşil bölge %8 geniş, blok yeme ihtimali düşer.", "On longer shots you rise and release at the top: 8% wider green, fewer blocks.")},
    {id:"float", ic:"🪶", tr:"Floater", en:"Floater", k:"hiz", n:3, d:T("Sürüşte uzun savunmacı önünü keserse topu erken ve yüksek bırakırsın: bloklanan sürüşlerin bir kısmı yumuşak atışa döner.", "If a big blocks your drive you float it early and high: some blocked drives become soft shots.")},
    {id:"euro", ic:"💨", tr:"Euro Step", en:"Euro Step", k:"hiz", n:5, sk:45, d:T("Sürüşte yanlara iki adımla savunmacıyı şaşırtırsın: kaçan turnikelerin bir kısmı girer.", "Two side steps on the drive throw the defender off: some missed layups go in.")},
    {id:"hook", ic:"🪝", tr:"Kanca Atış", en:"Hook Shot", k:"hiz", n:4, d:T("Potaya yakın ve sıkışık şutlarda tek elle, kol baş üstünden yay çizerek atarsın: blok yeme ihtimali belirgin düşer.", "Close and crowded shots go up one-handed over your head: far fewer blocks.")},
    {id:"chase", ic:"🛡️", tr:"Kovalama Bloğu", en:"Chase-Down Block", k:"savunma", n:3, d:T("Blok sahnesinde zıplama penceresi %15 geniş.", "15% wider jump window when you go for a block.")},
  ];
  const nm = s => T(s.tr, s.en);
  const st = () => { if(!S.sk || typeof S.sk !== "object") S.sk = {n:{}, on:{}}; S.sk.n = S.sk.n || {}; S.sk.on = S.sk.on || {};
    if(S.sk.n.zip){ S.sk.n.hiz = (S.sk.n.hiz || 0) + S.sk.n.zip; delete S.sk.n.zip; }   // 14 Ara 2026: Sıçrama çalışması kalktı; eski sayım Hız'a eklenir, ilerleme kaybolmaz
    return S.sk; };
  const has = id => { if(!S) return false; const s = SK.find(x => x.id === id); return !!(s && (s.base || (S.sk && S.sk.on && S.sk.on[id]))); };
  const ready = s => { const q = st(); return (q.n[s.k] || 0) >= s.n && (!s.sk || (S.skills[s.k] || 0) >= s.sk); };
  const cond = s => { const q = st(), c = Math.min(q.n[s.k] || 0, s.n);
    return T(`${DR[s.k]} çalışması ${c}/${s.n}`, `${DR[s.k]} drill ${c}/${s.n}`) + (s.sk ? T(` · ${DR[s.k]} ${Math.floor(S.skills[s.k] || 0)}/${s.sk}`, ` · ${DR[s.k]} ${Math.floor(S.skills[s.k] || 0)}/${s.sk}`) : ""); };
  function unlockCheck(){
    const q = st(), news = SK.filter(s => !s.base && !q.on[s.id] && ready(s));
    news.forEach(s => { q.on[s.id] = S.week || 1; });
    if(!news.length) return;
    save();
    news.forEach(s => showModal(T("YENİ YETENEK AÇILDI!", "NEW SKILL UNLOCKED!"), `${s.ic} ${nm(s)}`, `<p>${s.d}</p>`,
      [{t:T("HARİKA", "AWESOME")}], {icon:"⭐", tag:T("YETENEK", "SKILL"), onShow:() => { try { confetti(160); SFX.levelup(); buzz([20, 40, 60]); } catch(e){} }}));
  }
  if(typeof drillEnd === "function"){ const de0 = drillEnd;
    window.drillEnd = function(){
      const d = M && M.drill, k = d && d.k, ok = d && !M.tryout && !M.tut && !M.free && ["sut", "hiz", "savunma", "zip"].includes(k);
      const r = de0.apply(this, arguments);
      if(ok){ try { const q = st(); q.n[k] = (q.n[k] || 0) + 1; save(); setTimeout(unlockCheck, 300); } catch(e){ window.__ytErr = String(e); } }
      return r; }; }
  /* antrenman sekmesi: yetenek listesi */
  const css = document.createElement("style");
  css.textContent = `.yt-box{margin-top:12px;padding:12px}.yt-h{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:8px}
  .yt-h b{font-family:'Bebas Neue','Barlow Condensed',sans-serif;font-size:20px;letter-spacing:.5px;color:#ffd84a}.yt-h small{color:#9fb0e8;font-weight:700;font-size:11px}
  .yt-r{display:flex;gap:10px;align-items:center;padding:7px 8px;border-radius:10px;background:rgba(255,255,255,.05);margin-top:6px}
  .yt-r.off{opacity:.62}.yt-r i{font-style:normal;font-size:20px;width:26px;text-align:center}.yt-r div{flex:1;min-width:0}
  .yt-r b{display:block;font-size:14px}.yt-r small{display:block;font-size:11px;color:#b9c3ea;line-height:1.25}.yt-r em{font-style:normal;font-weight:800;font-size:10.5px;padding:3px 7px;border-radius:7px;white-space:nowrap}
  .yt-r em.on{background:#1f7a55;color:#c9ffe6}.yt-r em.lk{background:#3a2f58;color:#e3d6ff}
  #ytSB{position:absolute;left:50%;top:21%;transform:translateX(-50%);z-index:30;display:none;white-space:nowrap;font:800 italic 17px 'Barlow Condensed',sans-serif;letter-spacing:.5px;
    color:#10131f;background:linear-gradient(#ffe27a,#ffb020);border:3px solid #10131f;border-radius:12px;padding:7px 16px;box-shadow:0 4px 0 #10131f}
  #ytSB:active{transform:translateX(-50%) translateY(3px);box-shadow:0 2px 0 #10131f}`;
  document.head.appendChild(css);
  function listHtml(){
    const q = st(), open = SK.filter(s => has(s.id)).length;
    return `<section class="pn yt-box" id="ytList"><div class="yt-h"><b>${T("YETENEKLER", "SKILLS")}</b><small>${T(`${open}/${SK.length} açık · antrenmanla açılır`, `${open}/${SK.length} open · unlock by training`)}</small></div>
      ${SK.map(s => { const on = has(s.id); return `<div class="yt-r ${on ? "" : "off"}"><i>${s.ic}</i><div><b>${nm(s)}</b><small>${on ? s.d : cond(s)}</small></div><em class="${on ? "on" : "lk"}">${on ? T("AÇIK", "OPEN") : "🔒"}</em></div>`; }).join("")}</section>`;
  }
  if(typeof renderTrain === "function"){ const rt0 = window.renderTrain;
    window.renderTrain = function(){ const r = rt0.apply(this, arguments);
      try { const v = $("vTrain"), o = document.getElementById("ytList"); if(o) o.remove(); if(v && S) v.insertAdjacentHTML("beforeend", listHtml()); } catch(e){ window.__ytErr = String(e); }
      try { quota(); } catch(e){ window.__ytErr = String(e); }
      return r; }; }
  /* 14 Ara 2026 (kullanıcı: "antrenmanda 3 hak gözüksün"): haftalık ücretsiz hak açıkça: "BU HAFTA 2/3 HAK" + üç nokta (kalan hak dolu, kullanılan ✓);
     4. hak reklamla açılır (📺), Reklamsız pakette ücretsiz (+1). */
  function quotaHtml(){
    const F = typeof TRAIN_FREE !== "undefined" ? TRAIN_FREE : 3, used = S.dayUsed || 0, left = Math.max(0, F - Math.min(used, F)), N = typeof dayN === "function" ? dayN() : F;
    const ad = typeof adAny === "function" && adAny() && !(typeof noAds === "function" && noAds()), free4 = N > F && !ad;
    const dots = Array.from({length:F}, (_, i) => `<i class="${i < used ? "used" : "on"}">${i < used ? "✓" : ""}</i>`).join("");
    const x4 = (N > F || ad) && used >= F ? `<span class="tq-x ${used > F ? "used" : used === F ? "now" : ""}">${free4 ? "+1" : "📺"}<small>${used > F ? T("4. hak bitti", "4th used") : free4 ? T("4. hak", "4th day") : S.adDay ? T("4. hak açık", "4th open") : T("4. hak reklamla", "4th with an ad")}</small></span>` : "";
    return `<div class="tq ${left ? "" : "zero"}"><div class="tq-l"><small>${T("BU HAFTA", "THIS WEEK")}</small><b>${left}/${F}</b><small>${T("ÜCRETSİZ HAK", "FREE SESSIONS")}</small></div><div class="tq-d">${dots}</div>${x4}</div>`;
  }
  function quota(){
    const v = $("vTrain"); if(!v || !S) return; const old = v.querySelector(".tq"); if(old) old.remove();
    const td = v.querySelector(".thead .tdots"), ad = v.querySelector(".at-days");
    v.querySelectorAll(".thead .th-row small, .at-h p").forEach(e => { if(/gün hakkın var|left this week/.test(e.textContent)) e.textContent = T("İyi çalışırsan daha çok gelişirsin. 3/3 yaparsan en çok gelişirsin.", "Train well to improve more. Go 3/3 for the biggest gain."); });   // gün sayısı artık hak kutusunda
    if(td){ td.style.display = "none"; const th = v.querySelector(".thead .th-row"); (th || td).insertAdjacentHTML("afterend", quotaHtml()); }
    else if(ad) ad.insertAdjacentHTML("beforebegin", quotaHtml());
  }
  const css2 = document.createElement("style");
  css2.textContent = `.tq{display:flex;align-items:center;gap:10px;margin:8px 0 4px;padding:8px 10px;border-radius:12px;background:rgba(10,16,48,.55);box-shadow:inset 0 0 0 2px rgba(255,200,61,.55)}
  .tq.zero{box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}
  .tq-l{display:flex;flex-direction:column;align-items:center;min-width:74px;line-height:1}.tq-l small{font:800 9.5px/1.1 var(--ui,sans-serif);letter-spacing:.6px;color:#c3ccf5}
  .tq-l b{font:800 26px/1 'Bebas Neue','Barlow Condensed',sans-serif;color:#ffc83d;margin:2px 0}.tq.zero .tq-l b{color:#9aa6d6}
  .tq-d{display:flex;gap:7px;flex:1}.tq-d i{width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 13px/1 sans-serif;font-style:normal}
  .tq-d i.on{background:radial-gradient(circle at 35% 30%,#fff3b0,#ffc83d 45%,#d68a00);box-shadow:0 0 8px rgba(255,200,61,.7)}
  .tq-d i.used{background:rgba(255,255,255,.12);color:#7ee8b5;box-shadow:inset 0 0 0 2px rgba(255,255,255,.18)}
  .tq-x{display:flex;flex-direction:column;align-items:center;font-size:18px;line-height:1;padding:3px 6px;border-radius:9px;background:rgba(255,255,255,.07)}
  .tq-x small{font:800 8.5px/1.1 var(--ui,sans-serif);color:#c3ccf5;margin-top:3px;white-space:nowrap}.tq-x.now{box-shadow:inset 0 0 0 2px #19e0ff}.tq-x.used{opacity:.5}
  .pn.white .tq,.rt .tq{background:#1b2363}`;
  document.head.appendChild(css2);

  /* ---------- 2) oyun içi etkiler ---------- */
  const lineX = () => HOOP_CX - THREE_DIST - 1.5;                 // ayak ucu bunun gerisindeyse üçlük
  const nearLine = x => !footThree(x) && x + THREE_TOE < lineX() + 46; // çizginin üstünde ya da ~1,6 m içinde
  const scene = () => M && M.inScene && !M.ft && !M.heave && !M.tut && (M.type === "shot" || M.type === "double");
  const ss0 = window.setupScene;
  window.setupScene = function(cfg){
    const r = ss0.apply(this, arguments);
    try {
      /* Geri Adım açıkken orta mesafe şutların bir kısmı çizginin hemen içinden gelir (uzun ikilik fırsatı) */
      if(has("step") && cfg && cfg.type === "shot" && cfg.range === "mid" && !cfg.solo && !cfg.px && !M.ft && Math.random() < 0.4){
        const P = M.player, nx = Math.round(lineX() - THREE_TOE + rnd(4, 30)), dx = nx - P.x;
        P.x += dx; P.startX = P.x; M.ball.x += dx; (M.defs || []).forEach(d => d.x += dx);
        [M.mate, M.mate2].forEach((m, i) => { if(m && Math.abs(m.x - P.x) < 60) m.x = Math.round(rnd(176, 196) + i*40); });   // boştaki arkadaş üstüne binmesin
        M.shotDist = Math.abs(HOOP_CX - M.ball.x); M.isThree = footThree(P.x); M.lineTwo = M.shotDist >= THREE_DIST && !M.isThree;
      }
      if(M.type === "block" && M.blk && has("chase")){ M.blk.bw *= 1.15; M.blk.cw *= 1.15; }
      M.sb = null; M.sbDone = false; M.shotKind = null; M.floater = false; M.euro = false; M.ytBoard = false; M.ytBankPop = false;
    } catch(e){ window.__ytErr = String(e && e.stack || e); }
    return r; };

  /* geri adım düğmesi */
  const sb = document.createElement("button"); sb.id = "ytSB"; sb.type = "button";
  const host = $("match") || document.body; if(getComputedStyle(host).position === "static") host.style.position = "relative"; host.appendChild(sb);
  const sbOk = () => scene() && M.type === "shot" && M.phase === "aim" && !M.drag && !M.sb && !M.sbDone && has("step") && M.player && nearLine(M.player.x) && M.ball && M.ball.held;
  function stepBack(e){ if(e){ e.preventDefault(); e.stopPropagation(); } if(!sbOk()) return;
    const P = M.player, x1 = Math.floor(lineX() - THREE_TOE - 6);
    M.sb = {t:0, x0:P.x, x1, bx:M.ball.x - P.x}; M.sbDone = true; sb.style.display = "none";
    [M.mate, M.mate2].forEach((m, i) => { if(m && Math.abs(m.x - x1) < 50) m.x = Math.round(rnd(176, 196) + i*40); });   // geri adımın gittiği yerdeki arkadaş kenara açılır
    try { SFX.whoosh(); buzz(12); } catch(_){}
    pop(T("GERİ ADIM!", "STEP-BACK!"), P.x, FLOOR - 165, "#ffd84a"); }
  sb.addEventListener("pointerdown", stepBack);
  let sbVis = false;
  function sbTick(){ const v = !!sbOk(); if(v !== sbVis){ sbVis = v; sb.style.display = v ? "block" : "none"; sb.textContent = T("↩ GERİ ADIM · 3 SAYI", "↩ STEP-BACK · 3 PTS"); } }

  /* şut türü: bırakışta seçilir (sahnedeki duruma ve açık yeteneklere göre) */
  const closeDef = () => (M.defs || []).some(d => Math.abs(d.x - M.player.x) < 74);
  function kindNow(){
    if(M.ft) return "ft";
    if(M.sbDone) return "step";
    const far = M.shotDist >= 150;
    if(has("hook") && (M.type === "double" || (M.shotDist < 120 && closeDef()))) return "hook";
    if(has("fade") && closeDef()) return "fade";
    if(has("jump") && far) return "jump";
    return "set";
  }
  const JH = {step:0.9, fade:0.78, hook:0.72, jump:0.85};
  if(typeof shoot === "function"){ const sh0 = shoot;
    window.shoot = function(){
      if(!M || M.shooter !== "me" || M.heave) return sh0.apply(this, arguments);
      const k = kindNow(); M.shotKind = k;
      const j = JH[k]; if(j) (M.defs || []).forEach(d => { d.jumpH0 = d.jumpH0 ?? d.jumpH; d.jumpH = d.jumpH0*j; });   // yükselerek/yaslanarak atış: savunmacının eli daha zor yetişir
      const r = sh0.apply(this, arguments);
      const lab = {step:T("GERİ ADIM ÜÇLÜK", "STEP-BACK THREE"), fade:"FADEAWAY", hook:T("KANCA", "HOOK SHOT"), jump:"JUMP SHOT"}[k];
      if(lab && !M.drill) pop(lab, M.player.x + 30, FLOOR - 236, "#ffe27a");
      return r; }; }
  if(typeof shotError === "function"){ const se0 = window.shotError;
    window.shotError = function(){ const e = se0.apply(this, arguments); if(!M) return e; const k = M.shotKind;
      return e*(k === "step" ? 1.12 : k === "fade" ? 1.05 : 1); }; }
  /* sıçrayarak şut: uzak şutlarda yeşil %8 geniş (bırakıştan önce de geçerli: gösterge onu çizer) */
  if(typeof greenWidth === "function"){ const gw0 = window.greenWidth;
    window.greenWidth = function(){ const w = gw0.apply(this, arguments);
      return M && has("jump") && scene() && !M.sbDone && M.shotDist >= 150 ? w*1.08 : w; }; }
  /* sürüş: floater ve euro step */
  if(typeof driveTap === "function"){ const dt0 = window.driveTap;
    window.driveTap = function(){
      const z = driveZones(), m0 = driveMarker(), red = m0 < z.y0 || m0 > z.y1;
      const r = dt0.apply(this, arguments);
      try { if(!M || M.alley || M.phase !== "driveAnim") return r;
        const res = M.driveResult;
        if(res === "blocked" && has("float") && Math.random() < 0.45){ M.driveResult = Math.random() < 0.5 ? "layupGood" : "layupMiss"; M.floater = true;
          pop("FLOATER!", M.player.x + 10, FLOOR - 160, "#bfe3ff"); }
        else if(res === "layupMiss" && !red && has("euro") && Math.random() < 0.4){ M.driveResult = "layupGood"; M.euro = true;
          pop("EURO STEP!", M.player.x + 10, FLOOR - 160, "#bfe3ff"); }
      } catch(e){ window.__ytErr = String(e); }
      return r; }; }

  /* ---------- update: geri adım hareketi, panodan atış, düğme ---------- */
  const up0 = window.update;
  window.update = function(dt){
    const r = up0.apply(this, arguments);
    try {
      if(M && M.inScene){
        const P = M.player, b = M.ball;
        if(M.sb && P){ const s = M.sb; s.t += dt; const k = Math.min(1, s.t/0.32), e = k*(2 - k);
          P.x = s.x0 + (s.x1 - s.x0)*e; P.jump = Math.sin(Math.PI*k)*12; if(b && b.held){ b.x = P.x + s.bx; }
          if(k >= 1){ M.sb = null; P.jump = 0; P.startX = P.x; M.shotDist = Math.abs(HOOP_CX - b.x); M.isThree = footThree(P.x); M.lineTwo = false; M.mRing = null; } }
        /* panodan atış: topa panoya ilk değdiğinde yumuşak dokunuş */
        if(b && !b.held && b.boardHit && !M.ytBoard && M.shooter === "me" && !M.dry){ M.ytBoard = true;
          if(has("bank") && !M.isThree && !M.heave){ b.vx *= 0.85; b.vy *= 0.92; } }
        if(b && b.scored && M.ytBoard && has("bank") && !M.ytBankPop && M.shooter === "me"){ M.ytBankPop = true; pop(T("PANODAN!", "OFF THE GLASS!"), HOOP_CX - 20, RIM_Y - 70, "#bfe3ff"); }
      }
      sbTick();
    } catch(e){ window.__ytErr = String(e && e.stack || e); }
    return r; };

  /* ---------- 3) duruşlar ---------- */
  const pa0 = window.poseArms;
  window.poseArms = function(p, x, y){
    if(p && p.k === "yt"){ const L = [x - 8, y - 88], R = [x + 8, y - 88];
      return [p.l ? armTo(...L, x + p.l[0], y + p.l[1], 42) : [...L, x - 12, y - 60], p.r ? armTo(...R, x + p.r[0], y + p.r[1], 42) : [...R, x + 12, y - 60]]; }
    return pa0.apply(this, arguments); };
  const sm = k => k*k*(3 - 2*k), lerp2 = (a, b, k) => a + (b - a)*k;
  /* oyuncunun o anki duruşu: {dy: dikey kayma (+ aşağı), dx, pose} ya da null */
  function shotPose(P){
    const ph = M.phase, t = M.t || 0, k = M.shotKind;
    if(M.sb){ const q = Math.min(1, M.sb.t/0.32);   // geri adım: öndeki ayak iter, arka ayak geride karşılar
      return {dy:0, pose:{legs:[[-5, -48, -16 - 6*Math.sin(Math.PI*q), -4], [5, -48, 4 + 10*(1 - q), -6 - 8*Math.sin(Math.PI*q)]]}}; }
    if(ph === "aim" && M.drag && M.ball && M.ball.held){ const d = clamp((M.drag.top || 40)/120, 0, 1)*3;   // toplanma: dizler kırılır
      return {dy:d, pose:{legs:[[-5, -48, -10, -4 - d], [5, -48, 9, -4 - d]]}}; }
    if(ph === "flight" && M.shooter === "me" && !M.dunk && t < 0.75 && (M.type === "shot" || M.type === "double")){
      const H = k === "jump" ? 30 : k === "fade" ? 20 : k === "hook" ? 14 : k === "step" ? 16 : k === "ft" ? 3 : 9;
      const up = t < 0.12 ? sm(t/0.12) : t < 0.34 ? 1 : t < 0.56 ? 1 - sm((t - 0.34)/0.22) : 0;   // yükselme → tepe → iniş
      const land = t >= 0.5 && t < 0.75 ? Math.sin(Math.PI*(t - 0.5)/0.25)*4 : 0;                // inişte dizler bükülür
      const air = H*up, legs = air > 2 ? [[-4, -48, -4, -1], [4, -48, 6, 0]] : land ? [[-5, -48, -10, -4 - land], [5, -48, 9, -4 - land]] : null;
      const o = {dy:-air + land, pose:{legs}};
      if(k === "fade"){ o.pose.rot = -0.2*Math.min(1, t/0.2)*(1 - Math.max(0, (t - 0.45)/0.3)); o.dx = -10*Math.min(1, t/0.4); }
      if(k === "hook" && t < 0.5){ const a = Math.min(1, t/0.22);   // kol yandan baş üstüne yay çizer, öbür kol savunmacıyı uzak tutar
        o.pose.k = "yt"; o.pose.r = [lerp2(30, 4, a), lerp2(-104, -138, sm(a))]; o.pose.l = [-26, -96]; }
      return o; }
    if(ph === "driveAnim" && M.player && M.player.jump > 6 && !M.dunk && M.driveResult !== "dunk"){
      if(M.floater) return {dy:0, pose:{k:"yt", r:[22, -134], l:[-14, -78], legs:[[-5, -48, -8, -2], [5, -48, 8, -3]]}};
      return {dy:0, pose:{k:"yt", r:[20, -136], l:[-10, -90], legs:[[-5, -48, -9, -2], [5, -48, 13, -30]]}};   // turnike: diz kalkar, kol çembere
    }
    if(M.euro && ph === "driveAnim" && M.t < 0.5) return {dy:0, dx:Math.sin(M.t*Math.PI*4)*7, pose:{stride:true}};
    return null;
  }
  const dp0 = window.drawPerson;
  window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc, ground, pose){
    try {
      if(role === "me" && M && M.inScene && M.player && Math.abs(x - M.player.x) < 0.01 && !(pose && (pose.k === "hang" || pose.k === "to"))){
        const o = shotPose(M.player);
        if(o){ const a = Array.from(arguments); a[0] = x + (o.dx || 0); a[1] = y + (o.dy || 0); a[8] = ground ?? FLOOR; a[9] = Object.assign({}, pose || {}, o.pose); return dp0.apply(this, a); }
      }
    } catch(e){ window.__ytErr = String(e && e.stack || e); }
    return dp0.apply(this, arguments); };

  /* ---------- smaç: pano titrer ---------- */
  if(typeof drawHoopRig === "function"){ const hr0 = window.drawHoopRig;
    window.drawHoopRig = function(){
      const a = M && M.rimT != null ? 2.4*Math.exp(-M.rimT*6) : M && M.player && M.player.hang ? 0.8 : 0;
      if(a < 0.05) return hr0.apply(this, arguments);
      const t = M.at || M.t || 0; ctx.save(); ctx.translate(Math.sin(t*71)*a*0.7, Math.sin(t*53)*a*0.45);
      try { return hr0.apply(this, arguments); } finally { ctx.restore(); } }; }

  /* ---------- 13 Ara 2026: yeteneğe bağlı günlük / haftalık görevler ----------
     Görev yalnızca yeteneği açıksa havuza girer; sayım yalnızca gerçek maçta yapılan hareketten gelir. */
  const QY = {   // sk: gereken yetenek ("" = herkes); d: günlük, w: haftalık aralık
    yt_jump:  {sk:"jump",  ic:"🚀", d:[1, 2], w:[2, 3], t:n => T(`Maçta ${n} sıçrayarak şut sok`, `Hit ${n} jump shots in games`)},
    yt_step:  {sk:"step",  ic:"↩️", d:[1, 1], w:[2, 3], t:n => T(`Maçta ${n} geri adım üçlüğü sok`, `Hit ${n} step-back threes in games`)},
    yt_layup: {sk:"layup", ic:"🏃", d:[2, 3], w:[6, 8], t:n => T(`Maçta ${n} turnike sok`, `Make ${n} layups in games`)},
    yt_fade:  {sk:"fade",  ic:"🌙", d:[1, 1], w:[2, 3], t:n => T(`Maçta ${n} fadeaway isabeti`, `Hit ${n} fadeaway${n > 1 ? "s" : ""} in games`)},
    yt_scr:   {sk:"",      ic:"🧱", d:[1, 2], w:[3, 4], t:n => T(`Maçta ${n} sağlam perde yap`, `Set ${n} solid screen${n > 1 ? "s" : ""} in games`)},
    yt_hook:  {sk:"hook",  ic:"🪝", d:[1, 1], w:[2, 3], t:n => T(`Maçta ${n} kanca atış sok`, `Hit ${n} hook shot${n > 1 ? "s" : ""} in games`)},
    yt_float: {sk:"float", ic:"🪶", d:[1, 2], w:[2, 3], t:n => T(`Maçta ${n} floater sok`, `Hit ${n} floater${n > 1 ? "s" : ""} in games`)},
  };
  window.questOk = k => { const q = (typeof QUESTS !== "undefined" && QUESTS[k]) || (window.WQ && WQ[k]); return !q || q.sk === undefined || !q.sk || has(q.sk); };
  try {
    Object.keys(QY).forEach(k => { const q = QY[k];
      if(typeof QUESTS !== "undefined") QUESTS[k] = {ic:q.ic, n:q.d, t:q.t, sk:q.sk};
      if(window.WQ) WQ[k] = {ic:q.ic, n:q.w, t:q.t, sk:q.sk}; });
    if(typeof ensureDaily === "function") window.ensureDaily = function(){   // aynı tohumlu seçim; kilitli yetenek görevi yok, günde en çok bir yetenek görevi
      if(S.daily && S.daily.date === today()) return S.daily;
      const r = seeded(hashStr(today()) % 100000), keys = Object.keys(QUESTS).filter(questOk), pickK = [];
      while(pickK.length < 3){ const k = keys[Math.floor(r()*keys.length)];
        if(!pickK.includes(k) && !(QUESTS[k].sk !== undefined && pickK.some(x => QUESTS[x].sk !== undefined))) pickK.push(k); }
      S.daily = {date:today(), q:pickK.map(k => { const [a, b] = QUESTS[k].n; return {k, n:a + Math.floor(r()*(b - a + 1)), p:0, got:false}; }), bonus:false};
      return S.daily; };
  } catch(e){ window.__ytErr = String(e && e.stack || e); }
  const realMatch = () => M && !M.drill && !M.tut && !M.tryout && !M.free && M.ev;
  const qAdd = k => { if(realMatch()){ M.ytQ = M.ytQ || {}; M.ytQ[k] = (M.ytQ[k] || 0) + 1; } };
  if(typeof scored === "function"){ const sc0 = window.scored;
    window.scored = function(){
      try { if(M && M.shooter === "me" && !M.ft && realMatch()){
        if(M.type === "drive" && !M.dunk) qAdd(M.floater ? "yt_float" : "yt_layup");
        else if(M.shotKind === "jump") qAdd("yt_jump");
        else if(M.shotKind === "step" && M.isThree) qAdd("yt_step");
        else if(M.shotKind === "fade") qAdd("yt_fade");
        else if(M.shotKind === "hook") qAdd("yt_hook"); } } catch(e){}
      return sc0.apply(this, arguments); }; }
  if(typeof trackMatch === "function"){ const tm0 = window.trackMatch;   // maç bitince birikenler görevlere yazılır
    window.trackMatch = function(){ const q = M && M.ytQ; const r = tm0.apply(this, arguments);
      try { if(q) Object.keys(q).forEach(k => questAdd(k, q[k])); if(M) M.ytQ = null; } catch(e){} return r; }; }

  window.YT = {SK, has, st, unlockCheck, stepBack, kindNow, qAdd, QY};
})();
