/* mac2.js — 13 Ara 2026 (kullanıcı: "maç ilk başlarken hava topu atsın ona çıkalım, sıçrama antrenmanı da koyalım mı sence", "boyu uzasın karakterimizin zamanla")
   1) HAVA ATIŞI: maçın başında ilk beşteysen hava atışı sahnesi açılır. Hakem topu orta çizgide havaya atar; sol taraftaki gösterge topun yüksekliğini izler.
      Top tepeye çıkınca (yeşil) dokun: sıçrar, topa vurursun. Yeşilde dokunursan çoğunlukla kazanırsın, erken/geç dokunursan çoğunlukla rakip alır;
      hiç dokunmazsan top rakibe gider. Kazanırsan ilk top bizde. Yedekte başlarsan hava atışı eskisi gibi anlatımda kendiliğinden olur.
   2) SIÇRAMA becerisi (S.skills.zip): hava atışında yeşil bölgeyi genişletir, smaçta (sürüş) yeşil bölgeyi ve blokta zıplama penceresini en çok %25 büyütür.
      14 Ara 2026: Sıçrama Çalışması kaldırıldı; Sıçrama smaç ve blokla kendiliğinden gelişir (bkz. 4).
   3) Boy: S.boy (detay.js yaşla birlikte uzatır). Sahada senin çizimin boyuna göre hafifçe büyür ya da küçülür (1,90 m'ye göre ±%2-3). */
(function(){
  "use strict";
  if(window.MC2 || typeof setupScene !== "function" || typeof playEvent !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  const zipV = () => (S && S.skills && S.skills.zip != null ? S.skills.zip : (S && S.skills ? S.skills.hiz : 20));
  const zk = () => (typeof zipK === "function" ? zipK(zipV()) : 0);

  /* ---------- 1) hava atışı sahnesi ---------- */
  const MID = () => BASE_X - 14*CM*COURT_K;   // orta çizgi
  function tipSetup(cfg){
    const mid = MID();
    ss0({type:"shot", heave:true, solo:true});   // orta saha kamerası (uzak şut sahnesinin kurulumu), sonra hava atışına çevrilir
    M.type = "tip"; M.phase = "tip"; M.heave = false; M.shotClock = M.clock0 = 99; M.isThree = false; M.lineTwo = false;
    M.defs = []; M.mate = M.mate2 = null; M.rb = null; M.press = null; M.drib = null; M.popups = [];
    const P = M.player; P.x = P.startX = Math.round(mid - 30); P.jump = 0; P.jt = -1;
    const opp = {x:Math.round(mid + 20), us:false, n:jn(false, 4), y:FLOOR - 10, jump:0, role:"def"};
    M.extras = [opp].concat(M.drill ? [] : [{x:mid - 120, us:true, n:jn(true, 1), y:FLOOR - 10, jump:0, role:"mate"}, {x:mid - 190, us:true, n:jn(true, 2), y:FLOOR - 10, jump:0, role:"mate"},
      {x:mid + 110, us:false, n:jn(false, 1), y:FLOOR - 10, jump:0}, {x:mid + 175, us:false, n:jn(false, 2), y:FLOOR - 10, jump:0}]);
    const h = 150, y0 = FLOOR - 112, gw = typeof tipGreen === "function" ? tipGreen(zipV()) : 0.18;
    M.tip = {t:0, toss:0.9, y0, h, vy0:Math.sqrt(2*G*h), cx:Math.round(mid - 5), opp, tap:null, oppT:null, res:null, endT:null, gw:gw*(1 - (typeof lgDiff === "function" ? lgDiff() : 0)*0.35), jt:-1, ojt:-1};
    const b = M.ball; b.held = true; b.x = M.tip.cx; b.y = y0; b.vx = b.vy = 0;
    const ht = $("hint"); if(ht) ht.textContent = T("Top tepeye çıkınca (yeşil) dokun: sıçra ve topa vur", "Tap when the ball peaks (green): jump and tip it");
    setTimeout(() => { try { if(M && M.type === "tip") banner(T("HAVA ATIŞI", "TIP-OFF"), "#ffd84a"); } catch(e){} }, 150);
    return M;
  }
  const tipV = () => { const k = M.tip, b = M.ball; return clamp((k.y0 - b.y)/k.h, 0, 1); };
  const tipGrade = v => { const g = M.tip.gw; return v >= 1 - g ? "perfect" : v >= 1 - g*2.2 ? "good" : "weak"; };
  function tipTap(){
    const k = M.tip; if(!k || k.tap || k.res || k.t < k.toss) return;
    const v = tipV(), g = tipGrade(v);
    k.tap = {v, g, t:k.t}; k.jt = 0;
    try { SFX.release(); buzz(14); } catch(e){}
    const px = M.player.x, py = FLOOR - 170;
    if(g === "perfect") pop(T("MÜKEMMEL!", "PERFECT!"), px, py, "#5dffb4"); else if(g === "good") pop(T("İYİ", "GOOD"), px, py, "#cde86b"); else pop(T(k.vy() < 0 ? "ERKEN" : "GEÇ", k.vy() < 0 ? "EARLY" : "LATE"), px, py, "#ffcc4d");
  }
  function tipResolve(){
    const k = M.tip; if(k.res) return;
    const g = k.tap ? k.tap.g : null, d = typeof lgDiff === "function" ? lgDiff() : 0;
    const p = g === "perfect" ? 0.9 - d*0.15 : g === "good" ? 0.55 - d*0.1 : g === "weak" ? 0.2 : 0;
    const won = Math.random() < p;
    k.res = won ? "us" : "them"; M.tipWon = won; k.endT = k.t + 1.1;
    const b = M.ball; b.vx = won ? -260 : 260; b.vy = -120;   // top elde sayılır (oyunun fiziği karışmasın), hareketi tipUpdate verir
    try { SFX.whoosh(); } catch(e){}
    banner(won ? T("TOP BİZDE!", "OUR BALL!") : T("TOP RAKİPTE", "THEIR BALL"), won ? "#5dffb4" : "#ff7a8a");
  }
  function tipUpdate(dt){
    const k = M.tip, b = M.ball; k.t += dt;
    k.vy = () => (k.t < k.toss ? -1 : -k.vy0 + G*(k.t - k.toss));
    if(!k.res){
      if(k.t >= k.toss){ const s = k.t - k.toss; b.y = k.y0 - (k.vy0*s - 0.5*G*s*s); b.x = k.cx; }
      // rakip zıplaması: tepeye yakın bir anda (üst ligde daha isabetli)
      if(k.oppT == null) k.oppT = k.toss + k.vy0/G + rnd(-0.22, 0.12)*(1 - (typeof lgDiff === "function" ? lgDiff() : 0)*0.5);
      if(k.ojt < 0 && k.t >= k.oppT) k.ojt = 0;
      const peakT = k.toss + k.vy0/G;
      if(k.tap && k.t >= k.tap.t + 0.22) tipResolve();           // elin topa yetiştiği an
      else if(!k.tap && k.t > peakT + 0.5) tipResolve();         // hiç dokunmadın: rakip alır
    } else {
      b.vy += G*dt*0.6; b.x += b.vx*dt; b.y = Math.min(FLOOR - 40, b.y + b.vy*dt);
      if(k.t >= k.endT){ tipEnd(); return "end"; }
    }
    const jump = t => t < 0 ? 0 : t < 0.5 ? Math.sin(Math.PI*t/0.5)*58 : 0;
    if(k.jt >= 0) k.jt += dt; if(k.ojt >= 0) k.ojt += dt;
    M.player.jump = jump(k.jt); k.opp.jump = jump(k.ojt);
  }
  function tipEnd(){
    const won = !!M.tipWon;
    if(M.drill){ sceneEnd(); return; }   // çalışma: drillRep puanlar
    M.inScene = false; try { SFX.bed(BED_LIVE); } catch(e){}
    show("live"); courtResize();
    feed(won ? T(`Hakem topu havaya attı... <b>${M.meN}</b> sıçradı ve topa ilk o vurdu! İlk top <b>${nick(S.team)}</b>'da.`, `The referee tosses it up... <b>${M.meN}</b> rises and gets there first! First possession to the <b>${nick(S.team)}</b>.`)
      : T(`Hakem topu havaya attı... <b>${nick(M.opp)}</b> hava atışını kazandı. Maç başladı!`, `The referee tosses it up... the <b>${nick(M.opp)}</b> win the tip. We're underway!`), {cls:won ? "me" : "", noTime:true});
    try { courtTip(won); hustleRoll(1); } catch(e){}
    M.live = true; M.lt = performance.now(); requestAnimationFrame(liveLoop);
    liveResume(1.6);
  }
  function drawTipMeter(){
    const k = M.tip; if(!k || k.res) return;
    const v = tipV(), g0 = 1 - k.gw, q = tipGrade(v);
    ctx.save();   // draw() bitince tuval yakınlaştırmasız: zx/zy doğrudan ekran konumu verir (unzoom gerekmez)
    const w = 10, h = 120, x = zx(k.opp.x) + 40, y = zy(FLOOR) - 210, Y = u => y + h*(1 - u);
    ctx.fillStyle = "rgba(6,10,23,.7)"; ctx.beginPath(); ctx.roundRect(x - 3, y - 3, w + 6, h + 6, 8); ctx.fill();
    const gr = ctx.createLinearGradient(0, y + h, 0, y); gr.addColorStop(0, "#f5c542"); gr.addColorStop(Math.max(0, 1 - k.gw*2.2), "#f5c542"); gr.addColorStop(g0, "#bfe36a"); gr.addColorStop(1, "#bfe36a");
    ctx.globalAlpha = 0.9; ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(x, y, w, h, 5); ctx.fill(); ctx.globalAlpha = 1;
    ctx.shadowColor = "#2fd897"; ctx.shadowBlur = q === "perfect" ? 14 : 8; ctx.fillStyle = "#2fd897"; ctx.fillRect(x - 1, Y(1), w + 2, Math.max(3, h*k.gw)); ctx.shadowBlur = 0;
    if(k.t >= k.toss){ const my = Y(v); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(x - 6, my - 2, w + 12, 4, 2); ctx.fill(); }
    if(!k.tap){ ctx.textAlign = "center"; ctx.font = "800 italic 17px 'Barlow Condensed', sans-serif"; ctx.lineJoin = "round"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.55)";
      const t = k.t < k.toss ? T("HAZIR OL…", "GET READY…") : q === "perfect" ? T("ŞİMDİ DOKUN!", "TAP NOW!") : T("TOP YÜKSELİYOR…", "BALL GOING UP…");
      ctx.strokeText(t, W/2, 250); ctx.fillStyle = q === "perfect" && k.t >= k.toss ? "#5dffb4" : "#fff"; ctx.fillText(t, W/2, 250); }
    ctx.restore();
  }
  cv.addEventListener("pointerdown", e => { if(M && M.phase === "tip" && M.tip){ e.preventDefault(); try { SFX.unlock(); } catch(_){} tipTap(); } });

  const ss0 = setupScene;
  window.setupScene = function(cfg){
    if(cfg && cfg.type === "tip") return tipSetup(cfg);
    const r = ss0.apply(this, arguments);
    try { if(M && M.type === "block" && M.blk && zk()){ M.blk.bw *= 1 + zk(); M.blk.cw *= 1 + zk(); } } catch(e){}   // Sıçrama: blok penceresi
    return r; };
  const up0 = update;
  window.update = function(dt){ if(M && M.type === "tip" && M.tip && M.inScene){ up0.apply(this, arguments); return tipUpdate(dt) !== "end"; } return up0.apply(this, arguments); };
  const dr0 = draw;
  window.draw = function(){ const r = dr0.apply(this, arguments); try { if(M && M.type === "tip") drawTipMeter(); } catch(e){ window.__mc2Err = String(e && e.stack || e); } return r; };
  const pe0 = playEvent;
  window.playEvent = function(e){
    if(e && e.k === "tip" && M && M.onCourt && !M.tut){ M.hold = true; M.ff = false; try { SFX.whistle(); } catch(_){} sceneStart({type:"tip"}); return 0; }
    return pe0.apply(this, arguments); };

  /* ---------- 2) Sıçrama: smaç yeşili ---------- */
  if(typeof driveZones === "function"){ const dz = driveZones; window.driveZones = function(){ const z = dz.apply(this, arguments); const k = zk();
    if(!k || !M || M.type !== "drive") return z; const c = (z.g0 + z.g1)/2, g = (z.g1 - z.g0)/2*(1 + k); return {...z, g0:c - g, g1:c + g, y0:c - g - (z.g0 - z.y0), y1:c + g + (z.y1 - z.g1)}; }; }

  /* ---------- 3) boy: sahadaki çizim ---------- */
  const dp0 = window.drawPerson;
  window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc){
    if(!(role === "me" || role === "pose") || !S || !S.boy || acc !== S.acc) return dp0.apply(this, arguments);
    const k = clamp(1 + (S.boy - 190)*0.0022, 0.97, 1.03), gy = (arguments[8] != null ? arguments[8] : y);
    ctx.save(); ctx.translate(x, gy); ctx.scale(k, k); ctx.translate(-x, -gy);
    try { return dp0.apply(this, arguments); } finally { ctx.restore(); } };

  /* ---------- 4) 14 Ara 2026 (kullanıcı: "sıçrama antrenmanını çıkaralım, smaçla birlikte ve blokla birlikte gelişsin") ----------
     Sıçrama Çalışması kaldırıldı. Sıçrama becerisi maçta ve antrenmanda (Smaç ve Savunma çalışmaları) bastığın her smaçla ve yaptığın her blokla
     kendiliğinden biraz artar; beceri yükseldikçe artış küçülür, lig tavanındayken çok az artar. Serbest çalışma, seçmeler ve eğitim saymaz. */
  const zipOk = () => !!(M && S && S.skills && !M.free && !M.tryout && !M.tut && (M.drill || !M.ft));
  function zipGrow(base, x, y){
    if(!zipOk()) return;
    const v = zipV(), capped = typeof lgCapped === "function" && lgCapped();
    const g = Math.max(0.03, base*(1 - v/130)*(capped ? 0.25 : 1));
    S.skills.zip = Math.min(99, v + g);
    const gt = g.toFixed(g < 0.1 ? 2 : 1).replace(".", T(",", ".")); try { pop(T(`+${gt} SIÇRAMA`, `+${gt} VERTICAL`), x, y, "#ff5ac8"); } catch(e){}
  }
  if(typeof dunkSlam === "function"){ const ds0 = dunkSlam;
    window.dunkSlam = function(){ const r = ds0.apply(this, arguments);
      try { if(M && M.player) zipGrow(0.3, M.player.x - 40, FLOOR - 262); } catch(e){ window.__mc2Err = String(e); }
      return r; }; }
  if(typeof blockRelease === "function"){ const br0 = blockRelease;
    window.blockRelease = function(){ const r = br0.apply(this, arguments);
      try { if(M && M.blk && M.blk.q === "block") zipGrow(0.4, M.player.x - 30, FLOOR - 236); } catch(e){ window.__mc2Err = String(e); }
      return r; }; }

  window.MC2 = {tipTap, tipSetup, zipGrow};
})();
