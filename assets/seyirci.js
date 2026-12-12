/* seyirci.js — 13 Ara 2026 (kullanıcı: "sokakta kartondan pankart yazıp adımı numaramı yazsın çocuklar, bazı maçlarda onlar gözüksün, lig atladıkça
   daha gelişsin pankartlar; Amerika liginde, milli maçlarda ve Avrupa liginde uzaktan şutlarda tribünler arası sosisli maskot olsun gezen; kiss cam de olsun;
   smaçlarda kamera zoom in falan olsun, tam smaç yapınca").
   1) Pankart: maç başında zarla (iyi moral ve çok taraftarla daha sık) bu maçta seyircinin elinde adın ve numaran olur.
      Mahalle: çocukların elinde eğri büğrü karton · Salon: basılı kâğıt · Büyük salon: takım renginde baskılı pankart · Avrupa: iki sopalı büyük bez afiş ·
      Amerika ve milli maç: ışıklı LED pano.
   2) Avrupa, Amerika ve milli maçlarda uzaktan şutta: tribün arasında gezen sosisli maskot (özgün çizim) ve ara sıra dev ekranda "kiss cam".
   3) Smaç kamerası: smaç basıldığı an kısa yakınlaşma + hafif sarsıntı, sonra yumuşakça geri açılır (gerçek zamanla; ağır çekimle birlikte işler).
   Hepsi yalnızca süs; oynanışa dokunmaz. Tribün önbelleği (M.crowd) değişmez: çizim her karede onun üstüne eklenir. oyuncu.js / smac.js'e dokunulmaz. */
(function(){
  if(typeof drawCrowd !== "function" || typeof draw !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  const match = () => M && !M.drill && !M.tut && !M.tryout && !M.free && M.ev;
  const name = () => { const n = String((M && M.meN) || (S && S.name) || "").trim().split(/\s+/)[0] || ""; return up(n).slice(0, 10); };
  const hr = n => { const x = Math.sin(n*127.1 + 311.7)*43758.5453; return x - Math.floor(x); };

  /* ---------- 1) pankart zarı: maç başına bir kez ---------- */
  function roll(){ if(!M) return; const fans = Math.max(1, (S && S.fans) || 1);
    const p = clamp(0.2 + Math.log10(fans)/25 + ((S && S.morale) >= 75 ? 0.08 : 0) + ((S && S.streak) >= 3 ? 0.08 : 0), 0.2, 0.6);
    M.pank = Math.random() < p; M.pankS = Math.random()*1000; }
  const ls0 = window.liveStart;
  if(typeof ls0 === "function") window.liveStart = function(){ const r = ls0.apply(this, arguments); try { roll(); } catch(e){} return r; };

  /* karton: el yazısı gibi eğri büğrü, köşesi yırtık, keçeli kalem */
  function cardboard(x, y, w, h, rot, lines){
    const c = ctx; c.save(); c.translate(x, y); c.rotate(rot);
    c.fillStyle = "#c9a06a"; c.beginPath(); c.moveTo(-w/2, -h/2 + 1); c.lineTo(w/2 - 3, -h/2); c.lineTo(w/2, -h/2 + 4); c.lineTo(w/2 - 1, h/2); c.lineTo(-w/2 + 2, h/2 - 1); c.closePath(); c.fill();
    c.strokeStyle = "rgba(90,60,25,.6)"; c.lineWidth = 0.6; c.stroke();
    c.strokeStyle = "rgba(120,85,40,.35)"; c.beginPath(); c.moveTo(-w/2 + 3, -h/2 + 4); c.lineTo(w/2 - 4, -h/2 + 5); c.stroke();   // oluklu karton izi
    c.textAlign = "center"; c.textBaseline = "middle";
    lines.forEach(([t, col, sz, dy], i) => { c.fillStyle = col; c.font = `700 ${sz}px 'Marker Felt', 'Comic Sans MS', 'Chalkboard SE', cursive`;
      [...t].forEach((ch, k) => { const n = t.length, cx = (k - (n - 1)/2)*sz*0.62; c.save(); c.translate(cx, dy + Math.sin(k*1.7 + i)*0.7); c.rotate((hr(k + i*9) - 0.5)*0.22); c.fillText(ch, 0, 0); c.restore(); }); });
    c.restore(); }
  function streetSign(){
    const ch = M.cheer || 0, at = M.at || 0, up1 = ch > 0 ? Math.abs(Math.sin(at*13))*8*Math.min(1, ch) : Math.abs(Math.sin(at*2))*0.8;
    const s = 0.66, kx = 116, ky = 403 - up1;
    ctx.save(); ctx.strokeStyle = "#f1c9a5"; ctx.lineWidth = 2.2*s; ctx.beginPath(); ctx.moveTo(kx - 10, ky - 4); ctx.lineTo(kx - 14, ky - 15); ctx.moveTo(kx + 10, ky - 4); ctx.lineTo(kx + 14, ky - 15); ctx.stroke(); ctx.restore();
    cardboard(kx, ky - 28, 58, 26, -0.07 + Math.sin(at*2.2)*0.03, [[name(), "#1b1b22", 10.6, -4.6], ["#" + S.num + " ♥", "#c0262d", 9, 6.4]]);
    if((M.pankS | 0) % 2 === 0){ const k2 = 292, y2 = 403 - (ch > 0 ? Math.abs(Math.sin(at*13 + 3.1))*8*Math.min(1, ch) : 0); cardboard(k2, y2 - 22, 26, 17, 0.1, [["#" + S.num, "#1b3fa0", 10, 0]]); }
  }
  /* salon ve üstü: seyirci elinde pankart, lige göre gelişir */
  function arenaSigns(V){
    const C = M.crowd || [], home = C.filter(f => f.home && !f.kid); if(home.length < 6) return;
    const tier = M.nat ? 5 : ({gym:1, hall:2, big:3, euro:4, usa:5})[V.k] || 1, ch = M.cheer || 0, t = M.t || 0, at = M.at || 0;
    const n = tier >= 4 ? 2 : 3, pick = [];
    for(let i = 0; pick.length < n && i < 40; i++){ const f = home[Math.floor(hr(M.pankS + i*3.7)*home.length)]; if(f && !pick.some(p => Math.abs(p.x - f.x) < 60*f.sc)) pick.push(f); }
    const nm = name(), num = "#" + S.num, tc = M.tc || ["#2f6bff", "#ffffff"];
    pick.forEach((f, i) => {
      const up1 = ch > 0 && f.home ? Math.abs(Math.sin(t*12 + f.ph))*7*f.sc*Math.min(1, ch) : Math.sin(t*1.6 + f.ph)*0.8, s = f.sc*(tier <= 3 ? 1.55 : 1.15), x = f.x, y = f.y - up1 - 17*f.sc;
      const c = ctx; c.save();
      c.strokeStyle = f.s; c.lineWidth = 2.2*s; c.beginPath(); c.moveTo(x - 6*s, y + 17*s); c.lineTo(x - 9*s, y + 2*s); c.moveTo(x + 6*s, y + 17*s); c.lineTo(x + 9*s, y + 2*s); c.stroke();   // kollar yukarıda
      if(tier === 1){ const w = 38*s, h = 17*s; c.translate(x, y - h/2); c.rotate((hr(i + 2) - 0.5)*0.12);
        c.fillStyle = "#f6f4ec"; c.fillRect(-w/2, -h/2, w, h); c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 0.6; c.strokeRect(-w/2, -h/2, w, h);
        c.fillStyle = tc[0] === "#ffffff" ? "#1b1b22" : tc[0]; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 ${8*s}px 'Barlow Condensed', sans-serif`; c.fillText(i % 2 ? num : nm, 0, -2.4*s); c.font = `900 ${6*s}px 'Barlow Condensed', sans-serif`; c.fillText(i % 2 ? nm : num, 0, 4.6*s); }
      else if(tier <= 3){ const w = (tier === 3 ? 52 : 44)*s, h = (tier === 3 ? 22 : 19)*s; c.translate(x, y - h/2);
        c.fillStyle = tc[0]; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 2*s); c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2*s; c.strokeRect(-w/2 + 2*s, -h/2 + 2*s, w - 4*s, h - 4*s);
        c.fillStyle = "#fff"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 italic ${(tier === 3 ? 11 : 9.5)*s}px 'Barlow Condensed', sans-serif`;
        c.fillText(i === 1 ? T("HADİ ", "GO ") + nm + "!" : nm + " " + num, 0, 0.6*s);
        if(tier === 3){ c.fillStyle = tc[1] || "#ffd86b"; for(const sx of [-1, 1]){ c.beginPath(); for(let k = 0; k < 10; k++){ const r = k % 2 ? 1.2*s : 2.8*s, a = -Math.PI/2 + k*Math.PI/5; c[k ? "lineTo" : "moveTo"](sx*(w/2 - 6*s) + Math.cos(a)*r, Math.sin(a)*r); } c.closePath(); c.fill(); } } }
      else if(tier === 4){ const w = 130*s, h = 30*s, wv = Math.sin(at*2.4 + i)*2*s; c.translate(x, y - h/2 - 6*s);
        c.strokeStyle = "#6b4a2a"; c.lineWidth = 1.6*s; c.beginPath(); c.moveTo(-w/2, -h/2 - 3*s); c.lineTo(-w/2, h/2 + 22*s); c.moveTo(w/2, -h/2 - 3*s); c.lineTo(w/2, h/2 + 22*s); c.stroke();   // iki sopa
        c.fillStyle = tc[0]; c.beginPath(); c.moveTo(-w/2, -h/2); c.quadraticCurveTo(0, -h/2 + wv, w/2, -h/2); c.lineTo(w/2, h/2); c.quadraticCurveTo(0, h/2 + wv + 3*s, -w/2, h/2); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,.14)"; c.beginPath(); c.moveTo(-w/2, -h/2); c.quadraticCurveTo(0, -h/2 + wv, w/2, -h/2); c.lineTo(w/2, -h/2 + 5*s); c.quadraticCurveTo(0, -h/2 + wv + 5*s, -w/2, -h/2 + 5*s); c.closePath(); c.fill();
        c.fillStyle = tc[1] === tc[0] ? "#fff" : (tc[1] || "#fff"); c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 italic ${17*s}px 'Barlow Condensed', sans-serif`; c.fillText(nm + "  " + num, 0, wv*0.5 + 1*s); }
      else { const w = 70*s, h = 22*s, on = 0.75 + 0.25*Math.abs(Math.sin(at*3 + i)); c.translate(x, y - h/2);
        c.fillStyle = "#06070d"; c.beginPath(); c.roundRect(-w/2, -h/2, w, h, 3*s); c.fill(); c.strokeStyle = "#2a2f45"; c.lineWidth = 1*s; c.stroke();
        c.shadowColor = i % 2 ? "#ff3d5a" : "#ffd23f"; c.shadowBlur = 8*s; c.fillStyle = i % 2 ? `rgba(255,90,110,${on})` : `rgba(255,214,80,${on})`;
        c.textAlign = "center"; c.textBaseline = "middle"; c.font = `900 ${12*s}px 'Barlow Condensed', sans-serif`;
        const msg = i % 2 ? "MVP " + num : nm + " " + num, sx = ((at*28) % (w + 60)) - (w + 60)/2;
        c.save(); c.beginPath(); c.rect(-w/2 + 2*s, -h/2, w - 4*s, h); c.clip(); c.fillText(msg, i % 2 ? 0 : sx*0.0, 0.6*s); c.restore();
        c.shadowBlur = 0; c.fillStyle = "rgba(255,255,255,.05)"; for(let k = -w/2 + 3*s; k < w/2; k += 3*s) c.fillRect(k, -h/2 + 2*s, 0.5*s, h - 4*s); }   // LED tarama
      c.restore();
    });
  }

  /* ---------- 2) sosisli maskot ve kiss cam ---------- */
  const bigArena = V => M.nat || V.k === "euro" || V.k === "usa";
  function hotdog(x, y, s, at, dir){
    const c = ctx, st = Math.sin(at*7), wave = Math.sin(at*5); c.save(); c.translate(x, y); c.scale(dir*s, s);
    c.fillStyle = "#2a2d38"; c.fillRect(-6 + st*1.6, 22, 4, 12); c.fillRect(2 - st*1.6, 22, 4, 12);   // bacaklar
    c.fillStyle = "#f4f4f8"; c.beginPath(); c.ellipse(-4 + st*1.6, 35, 4, 2.2, 0, 0, 6.3); c.ellipse(4 - st*1.6, 35, 4, 2.2, 0, 0, 6.3); c.fill();   // ayakkabılar
    c.fillStyle = "#e0a85a"; c.beginPath(); c.roundRect(-13, -26, 26, 50, 13); c.fill();   // ekmek
    c.fillStyle = "#c98e44"; c.beginPath(); c.roundRect(-13, -26, 6, 50, [13, 0, 0, 13]); c.fill();
    c.fillStyle = "#c2412c"; c.beginPath(); c.roundRect(-8, -33, 16, 60, 8); c.fill();   // sosis
    c.fillStyle = "rgba(255,255,255,.18)"; c.beginPath(); c.roundRect(-5, -30, 3, 52, 2); c.fill();
    c.strokeStyle = "#ffd23f"; c.lineWidth = 2.2; c.lineJoin = "round"; c.beginPath(); for(let k = 0; k < 9; k++) c[k ? "lineTo" : "moveTo"](k % 2 ? 4 : -4, -22 + k*5.6); c.stroke();   // hardal
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-3, -24, 2.6, 0, 6.3); c.arc(4, -24, 2.6, 0, 6.3); c.fill(); c.fillStyle = "#1b1b22"; c.beginPath(); c.arc(-2.4, -23.6, 1.2, 0, 6.3); c.arc(4.6, -23.6, 1.2, 0, 6.3); c.fill();
    c.strokeStyle = "#1b1b22"; c.lineWidth = 1; c.beginPath(); c.arc(0.6, -18.5, 3, 0.2, Math.PI - 0.2); c.stroke();
    c.strokeStyle = "#e0a85a"; c.lineWidth = 3.4; c.lineCap = "round"; c.beginPath(); c.moveTo(-12, -2); c.lineTo(-19, 6); c.moveTo(12, -4); c.lineTo(18 + wave*3, -16 - wave*2); c.stroke();   // kollar, biri sallanır
    c.fillStyle = "#fff"; c.beginPath(); c.arc(-19, 6, 3, 0, 6.3); c.arc(18 + wave*3, -16 - wave*2, 3, 0, 6.3); c.fill();   // eldivenler
    c.fillStyle = M.tc ? M.tc[0] : "#2f6bff"; c.beginPath(); c.moveTo(-8, -33); c.lineTo(8, -33); c.lineTo(0, -44); c.closePath(); c.fill();   // takım renginde külah
    c.restore(); }
  function mascot(V, ex){
    const C = M.crowd || []; if(C.length < 10) return; const at = M.at || 0;
    const Z = M.zoom || 1, x0 = HOOP_CX - HOOP_CX/Z - 30, x1 = HOOP_CX + (W - HOOP_CX)/Z + 30;   // ekranda görünen genişlik içinde gezer
    const ys = C.map(f => f.y).sort((a, b) => a - b), y = ys[Math.floor(ys.length*0.8)] - 4, sc = (C.reduce((a, f) => a + f.sc, 0)/C.length)*1.5;
    const span = x1 - x0, p = (at*34) % (span*2), dir = p < span ? 1 : -1, x = x0 + (p < span ? p : span*2 - p);
    ctx.save(); ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x, y + 35*sc, 16*sc, 3*sc, 0, 0, 6.3); ctx.fill(); ctx.restore();
    hotdog(x, y, sc, at, dir); }
  function kissCam(V, ey){
    if(M.kcS == null){ M.kcS = M.at || 0; M.kcOn = Math.random() < 0.45; }
    const el = (M.at || 0) - M.kcS; if(!M.kcOn || el < 0.8 || el > 5.5) return;
    const arena = true, mx = BASE_X - 14*CM*COURT_K, w = 160, h = 82, y = 156; if(mx + w < -W) return;
    const c = ctx, x0 = mx - w/2, y0 = y - 2; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip();
    const g = c.createLinearGradient(0, y0, 0, y0 + h); g.addColorStop(0, "#3a0c2a"); g.addColorStop(1, "#7a1846"); c.fillStyle = g; c.fillRect(x0, y0, w, h);
    const lean = Math.min(1, Math.max(0, (el - 1.6)/1.2))*6, cx = mx, cy = y0 + h*0.56;
    [[-1, "#d9a273", "#3b5bd9"], [1, "#8d5a3b", "#e8453c"]].forEach(([sd, sk, sh]) => { const px = cx + sd*(17 - lean);
      c.fillStyle = sh; c.beginPath(); c.roundRect(px - 15, cy + 8, 30, 30, 12); c.fill();
      c.fillStyle = sk; c.beginPath(); c.arc(px, cy - 4, 11, 0, 6.3); c.fill();
      c.fillStyle = "#1b1418"; c.beginPath(); c.arc(px, cy - 8, 11.4, Math.PI*1.05, Math.PI*1.95); c.fill(); });
    const hs = 1 + Math.sin(el*6)*0.04; c.save(); c.translate(cx, cy + 4); c.scale(hs, hs);   // kalp çerçeve
    c.strokeStyle = "#ff5fa2"; c.lineWidth = 4; c.shadowColor = "#ff5fa2"; c.shadowBlur = 8; c.beginPath(); c.moveTo(0, 30);
    c.bezierCurveTo(-58, -6, -34, -44, 0, -20); c.bezierCurveTo(34, -44, 58, -6, 0, 30); c.stroke(); c.restore();
    c.fillStyle = "#ffd6ea"; c.font = "900 italic 13px 'Barlow Condensed', sans-serif"; c.textAlign = "center"; c.fillText("♥ KISS CAM ♥", cx, y0 + 13);
    for(let k = 0; k < 6; k++){ const hx = x0 + 10 + hr(k)*(w - 20), hy = y0 + h - ((el*22 + k*17) % h); c.fillStyle = `rgba(255,120,180,${0.55})`; c.font = "10px sans-serif"; c.fillText("♥", hx, hy); }
    c.restore(); }
  const cb0 = window.drawCenterBoard;
  window.drawCenterBoard = function(ex, ey){
    const V = venue();
    try { if(M && M.pank && match() && V.k !== "street") arenaSigns(V); } catch(e){ window.__syErr = String(e && e.stack || e); }
    const r = cb0.apply(this, arguments);
    try { if(M && M.zoom && !M.drill && bigArena(V)){ kissCam(V, ey); mascot(V, ex); } } catch(e){ window.__syErr = String(e && e.stack || e); }
    return r; };
  const dk0 = window.drawStreetKids;
  if(typeof dk0 === "function") window.drawStreetKids = function(){ const r = dk0.apply(this, arguments); try { if(M && M.pank && match()) streetSign(); } catch(e){ window.__syErr = String(e && e.stack || e); } return r; };
  const ss0 = window.setupScene;   // her uzak şut sahnesinde kiss cam zarı yeniden atılır
  if(typeof ss0 === "function") window.setupScene = function(){ if(M){ M.kcS = null; } return ss0.apply(this, arguments); };

  /* ---------- 3) smaç kamerası ---------- */
  const sl0 = window.dunkSlam;
  if(typeof sl0 === "function") window.dunkSlam = function(){ const r = sl0.apply(this, arguments); try { if(M && !M.zoom) M.dcam = {t0:performance.now()}; } catch(e){} return r; };
  const env = s => s < 0.12 ? (s/0.12)*(2 - s/0.12) : s < 0.5 ? 1 : s < 1.15 ? 1 - ((s - 0.5)/0.65)**2*(3 - 2*(s - 0.5)/0.65) : 0;   // hızlı yakınlaş, tut, yumuşak aç
  const dr0 = window.draw;
  window.draw = function(){ const r = dr0.apply(this, arguments);
    try { const d = M && M.dcam; if(d){ const s = (performance.now() - d.t0)/1000; if(s > 1.15 || !M.inScene || M.zoom){ M.dcam = null; return r; }
      const k = env(s), z = 1 + 0.22*k; if(z > 1.003){
        const Tm = ctx.getTransform(), fx = Tm.a*HOOP_CX + Tm.e, fy = Tm.d*(RIM_Y + 30) + Tm.f, cw = cv.width, ch = cv.height;
        const sh = s < 0.35 ? (0.35 - s)/0.35*4*(window.devicePixelRatio || 1) : 0, jx = (Math.random() - 0.5)*sh, jy = (Math.random() - 0.5)*sh;
        const sw = cw/z, shh = ch/z, sx = clamp(fx - fx/z + jx, 0, cw - sw), sy = clamp(fy - fy/z + jy, 0, ch - shh);
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingQuality = "high"; ctx.drawImage(cv, sx, sy, sw, shh, 0, 0, cw, ch); ctx.restore(); } } }
    catch(e){ window.__syErr = String(e && e.stack || e); }
    return r; };
  window.SY = {roll, streetSign, arenaSigns, hotdog, kissCam};
})();
