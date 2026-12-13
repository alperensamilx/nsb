/* NSB · MAHALLE SAHASI (12 Aralık 2026)
   Kullanıcı: "sahayı ve arka plan üstünden neler yapabiliriz" → "mahalle sahasından başla".
   Oyunun çizimlerini silmez, üstüne ekler (drawFloor, drawSkyH, drawOvercast, drawTree, drawHoopRig sarılır); yalnızca mahalle sahasında çalışır.
     Zemin     : asfalt dokusu, yama ve çatlak dolgusu, kenarlarda ot, önde bordür ve kaldırım, ızgara
     Işık      : gece sokak lambalarının zemine düşen ışığı, alçak güneşte tel örgü direklerinin gölgesi, yağmurda ışık yansımaları, potanın gölgesi
     Arka plan : uzakta şehir silüeti (oyuncu yürüdükçe hafif kayar), çatılarda depo / anten / çanak, baca dumanı, yanıp sönen anten ışığı,
                 gece televizyon ışığı olan pencereler, kaldırımda bank / çöp kutusu / yangın musluğu, geçen araba, lambada güvercinler
   Yükleme: <script src="assets/saha.js"></script> (oyuncu.js ile sırası fark etmez). */
(function(){
  "use strict";
  if(typeof drawFloor !== "function" || window.SH) return;
  const isStreet = () => { try{ return !!(M && M.street && venue().floor === "street"); }catch(_){ return false; } };
  const T = () => (M && (M.at || M.t)) || 0;
  const sky = () => skyAt(hourOf());
  const shiftX = () => M && M.player && !M.kids ? clamp((M.player.x - 200)*0.03, -8, 8) : 0;   // derinlik: uzak katman oyuncuyla ters yöne kayar

  /* ---------- asfalt dokusu (bir kez üretilir) ---------- */
  let TEX = null; const PAT = new WeakMap();
  function tex(){ if(TEX) return TEX; const cv = document.createElement("canvas"); cv.width = 160; cv.height = 96; const g = cv.getContext("2d"); let s = 7;
    const r = () => (s = (s*16807) % 2147483647)/2147483647;
    for(let i = 0; i < 1500; i++){ const a = r(); g.fillStyle = a < .55 ? `rgba(0,0,0,${.05 + r()*.1})` : `rgba(255,255,255,${.03 + r()*.07})`; g.fillRect(r()*160, r()*96, 1 + r()*1.6, .8 + r()*.6); }
    for(let i = 0; i < 26; i++){ g.fillStyle = `rgba(0,0,0,${.02 + r()*.03})`; g.beginPath(); g.ellipse(r()*160, r()*96, 6 + r()*14, 1.5 + r()*3, 0, 0, Math.PI*2); g.fill(); }
    return (TEX = cv); }
  const pat = c => { let p = PAT.get(c); if(!p){ p = c.createPattern(tex(), "repeat"); PAT.set(c, p); } return p; };

  /* ---------- ZEMİN ---------- */
  const drawFloor0 = window.drawFloor;
  window.drawFloor = function(ex, ey){
    /* 13 Ara 2026 (kullanıcı: "ilk beton sahada çimenler falan olmasın, çatlaklar da çok olmasın, ilk hali de güzel beton bir saha olsun, ilk girenler o halini görecek"):
       ilk sahada (tadilat 0) oyunun kendi çatlak çizgileri ve yoğun lekeleri çizilmez: taban çizimi sırasında saha "onarılmış" sayılır. Kurallar ve kayıt değişmez. */
    const st0 = isStreet() && S && !(S.court | 0);
    /* 13 Ara 2026 (kullanıcı: "1 olsun [boyasız], çizgileri de tekrar yapalım daha düzgün olsun, birleşim yerleri garip duruyor"):
       boyasız sokak sahasında (tadilat < 3) oyunun kendi çizgileri ve takım rengindeki soluk dolgular (boya alanı, orta yuvarlak) çizilmez;
       çizgileri aşağıda bu dosya tek yol, tek kalınlık ve tek fırça darbesiyle çizer (üst üste binen yerler parlamaz). */
    const own = isStreet() && courtLv() < 3, c0 = ctx;
    if(st0) S.court = 1;
    if(own){ const fill0 = CanvasRenderingContext2D.prototype.fill; c0.stroke = function(){};
      c0.fill = function(){ if(/,\s*0\.2[25]\)$/.test(String(this.fillStyle))) return; return fill0.apply(this, arguments); }; }
    try { drawFloor0.apply(this, arguments); } finally { if(st0) S.court = 0; if(own){ delete c0.stroke; delete c0.fill; } }
    if(!isStreet()) return;
    const c = ctx, side = 7.5*CM, top = fy(-side), bot = fy(side), x0 = -ex, x1 = W + ex, cl = courtLv(), k = sky(), dark = k.dark, wx = M.wx || "clear", snow = wx === "snow", t = T();
    const P = (x, z) => [x, fy(z)], poly = pts => { c.beginPath(); pts.forEach(([x, z], i) => { const [px, py] = P(x, z); i ? c.lineTo(px, py) : c.moveTo(px, py); }); };
    c.save();
    /* doku */
    c.globalAlpha = cl >= 3 ? .5 : .8; c.fillStyle = pat(c); c.fillRect(x0, top - 4, x1 - x0, H + ey - top + 4); c.globalAlpha = 1;
    if(!snow){
      /* yamalar ve çatlak dolgusu: boyalı sahada yok, yeni asfaltta az */
      if(cl < 3){
        const patches = [[96, -150, 70, 60]];   // 13 Ara 2026: ilk sahada da tek yama
        for(const [px, pz, pw, pd] of patches){ poly([[px, pz], [px + pw, pz + 4], [px + pw - 5, pz + pd], [px + 3, pz + pd - 6]]); c.closePath(); c.fillStyle = "rgba(18,20,26,.13)"; c.fill();
          c.strokeStyle = "rgba(10,11,15,.16)"; c.lineWidth = 1; c.stroke(); }
        c.strokeStyle = "rgba(12,13,17,.3)"; c.lineWidth = 1.2; c.lineJoin = "round";   // zift dolgulu çatlaklar
        const seals = cl >= 1 ? [] : [[[14, 150], [30, 168], [27, 196]]];   // 13 Ara 2026: ilk sahada tek, kısa bir kılcal çatlak
        for(const s of seals){ poly(s); c.stroke(); }
      }
      /* kenarlarda ot: asfaltın bittiği yerde ve tel örgünün dibinde */
      const tuft = (x, y, s, i) => { c.strokeStyle = i % 3 ? "#5d8a3c" : "#7aa648"; c.lineWidth = 1.1; c.lineCap = "round"; c.beginPath();
        for(let j = -2; j <= 2; j++){ const sw = Math.sin(t*1.4 + i + j)*0.8; c.moveTo(x + j*1.3, y); c.quadraticCurveTo(x + j*2 + sw*.5, y - s*.6, x + j*2.6 + sw, y - s*(1 - Math.abs(j)*.18)); } c.stroke(); };
      const fenceY = 432*STREET_BG, nT = 0;   // 13 Ara 2026: sahada ot yok (önce 5/3 tutamdı)   // 13 Ara 2026 (kullanıcı: "ilk başta sahadaki çimler çok yoğun olmasın")
      for(let i = 0; i < nT; i++){ const x = x0 + hrand(i*5.3 + 2)*(x1 - x0), far = hrand(i*3.1) < .55; tuft(x, far ? fenceY + 2 + hrand(i)*3 : top - 5 + hrand(i*7)*3, far ? 4.5 : 6, i); }
    }
    if(cl < 3){   /* saha çizgileri: tek yol → kesişimlerde çift boya yok; yuvarlak uç ve birleşim; yaylar sık noktalı */
      const lane = 2.45*CM*1.12, FT_X = HOOP_CX - 134, ftr = 1.8*CM, cz = 6.6*CM, a3 = Math.asin(cz/THREE_DIST), q = Math.PI/2;
      const sub = (pts, close) => { pts.forEach(([x, z], i) => i ? c.lineTo(x, fy(z)) : c.moveTo(x, fy(z))); if(close) c.closePath(); };
      c.strokeStyle = snow ? "rgba(244,244,236,.45)" : "rgba(244,244,236,.8)"; c.lineWidth = 2.4; c.lineJoin = "round"; c.lineCap = "round"; c.beginPath();
      sub([[x0, -side], [BASE_X, -side], [BASE_X, side], [x0, side]]);                       // kenarlar ve dip çizgi
      sub([[BASE_X, -lane], [FT_X, -lane], [FT_X, lane], [BASE_X, lane]]);                   // boya alanı (dip çizgiyle üst üste binmez)
      sub(arcPts(FT_X, ftr, -q, q, 36));                                                     // serbest atış yayı
      sub(arcPts(HOOP_CX, 1.25*CM, -q, q, 28));                                              // pota altı yayı
      { const d3 = 0.13, kx = HOOP_CX - THREE_DIST*Math.cos(a3), ap = arcPts(HOOP_CX, THREE_DIST, -(a3 - d3), a3 - d3, 64);   // üçlük: düz köşe ile yay arası yumuşak dönüş
        c.moveTo(BASE_X, fy(-cz)); c.lineTo(kx + 20, fy(-cz)); c.quadraticCurveTo(kx, fy(-cz), ap[0][0], fy(ap[0][1]));
        for(let i = 1; i < ap.length; i++) c.lineTo(ap[i][0], fy(ap[i][1]));
        c.quadraticCurveTo(kx, fy(cz), kx + 20, fy(cz)); c.lineTo(BASE_X, fy(cz)); }
      const mid = BASE_X - 14*CM*COURT_K, cr = 1.8*CM*COURT_K;
      if(mid > x0){ sub([[mid, -side], [mid, side]]); sub([...arcPts(mid, -cr, -q, q, 36), ...arcPts(mid, cr, q, -q, 36)], true); }
      c.stroke();
      c.setLineDash([5, 5]); c.lineCap = "butt"; c.beginPath(); sub(arcPts(FT_X, -ftr, -q, q, 36)); c.stroke(); c.setLineDash([]);
    }
    /* önde bordür ve kaldırım */
    const cy = bot + 30, hh = H + ey;
    if(hh > cy + 6){
      c.fillStyle = snow ? "#dfe6f1" : "#3b3f48"; c.fillRect(x0, cy + 7, x1 - x0, hh - cy - 7);   // kaldırım
      c.globalAlpha = .55; c.fillStyle = pat(c); c.fillRect(x0, cy + 7, x1 - x0, hh - cy - 7); c.globalAlpha = 1;
      if(!snow){ c.strokeStyle = "rgba(0,0,0,.28)"; c.lineWidth = 1.2; c.beginPath();
        for(let i = -8; i <= 16; i++){ const xa = 200 + (i - 4)*44; c.moveTo(xa, cy + 7); c.lineTo(200 + (xa - 200)*1.5, hh); }   // derz çizgileri öne doğru açılır
        c.moveTo(x0, cy + 46); c.lineTo(x1, cy + 46); c.stroke(); }
      const cg = c.createLinearGradient(0, cy, 0, cy + 8); cg.addColorStop(0, snow ? "#f2f6fd" : "#9aa0ab"); cg.addColorStop(.45, snow ? "#e3e9f4" : "#7d838e"); cg.addColorStop(1, "#4d525c");
      c.fillStyle = cg; c.fillRect(x0, cy, x1 - x0, 8);   // bordür taşı
      if(!snow){ c.fillStyle = "rgba(0,0,0,.3)"; for(let x = x0 - (x0 % 46); x < x1; x += 46) c.fillRect(x, cy, 1.2, 8);
        c.fillStyle = "rgba(242,194,48,.5)"; for(let x = x0 - (x0 % 92); x < x1; x += 92) c.fillRect(x + 2, cy + .6, 42, 2.2);   // solmuş sarı boya
        c.fillStyle = "#23262d"; c.beginPath(); c.roundRect(292, cy - 9, 34, 8, 1.5); c.fill();   // yağmur ızgarası
        c.fillStyle = "#0c0d11"; for(let i = 0; i < 6; i++) c.fillRect(295 + i*5, cy - 7.6, 2.6, 5.2); }
      const fg = c.createLinearGradient(0, bot, 0, hh); fg.addColorStop(0, "rgba(6,10,23,0)"); fg.addColorStop(1, "rgba(6,10,23,.62)");
      c.fillStyle = fg; c.fillRect(x0, bot, x1 - x0, hh - bot);
    }
    /* ışık */
    const lamps = [30, 250].map(x => W/2 + (x + 20 - W/2)*STREET_BG);
    const la = clamp((dark - .1)*.9, 0, .7);
    if(la > 0){ c.globalCompositeOperation = "lighter";   // sokak lambalarının zemine düşen ışığı
      for(const lx of lamps){ c.save(); c.translate(lx, top + 26); c.scale(1, .34); const g = c.createRadialGradient(0, 0, 4, 0, 0, 150);
        g.addColorStop(0, `rgba(255,214,140,${.34*la})`); g.addColorStop(.5, `rgba(255,205,130,${.13*la})`); g.addColorStop(1, "rgba(255,205,130,0)"); c.fillStyle = g; c.fillRect(-150, -150, 300, 300); c.restore(); }
      c.globalCompositeOperation = "source-over"; }
    const low = wx === "clear" && k.sunUp ? clamp((.42 - k.elev)/.42, 0, 1) : 0;
    if(low > .05){ const dir = k.am ? 1 : -1, fy0 = 432*STREET_BG; c.strokeStyle = `rgba(8,10,22,${.2*low})`; c.lineWidth = 3; c.lineCap = "butt"; c.beginPath();   // tel örgü direklerinin uzun gölgesi
      for(let x = -ex + 10; x < W + ex; x += 80){ const px = W/2 + (x + 1.7 - W/2)*STREET_BG; c.moveTo(px, fy0); c.lineTo(px + dir*(26 + 60*low), fy0 + 34 + 46*low); } c.stroke();
      const sg = c.createLinearGradient(k.am ? x0 : x1, 0, k.am ? x1 : x0, 0); sg.addColorStop(0, k.am ? `rgba(255,190,200,${.1*low})` : `rgba(255,150,80,${.12*low})`); sg.addColorStop(.7, "rgba(255,160,90,0)");
      c.globalCompositeOperation = "lighter"; c.fillStyle = sg; c.fillRect(x0, top - 4, x1 - x0, bot - top + 40); c.globalCompositeOperation = "source-over"; }
    if(wx === "rain"){ c.globalCompositeOperation = "lighter";   // ıslak zeminde ışık yansımaları
      const wl = .1 + la*.5;
      for(const lx of lamps){ const g = c.createLinearGradient(0, top, 0, top + 120); g.addColorStop(0, `rgba(255,220,160,${.34*wl})`); g.addColorStop(1, "rgba(255,220,160,0)");
        c.fillStyle = g; for(let j = -1; j <= 1; j++) c.fillRect(lx - 3 + j*7 + Math.sin(t*2 + j)*1.2, top - 2, 3.4 - Math.abs(j), 120 - Math.abs(j)*30); }
      for(let i = 0; i < 9; i++){ const x = x0 + hrand(i*9.7 + 4)*(BASE_X - x0), h2 = 30 + hrand(i*2.2)*50; const g = c.createLinearGradient(0, top, 0, top + h2);
        g.addColorStop(0, `rgba(255,206,130,${(.1 + dark*.16)*(.6 + .4*Math.sin(t*3 + i))})`); g.addColorStop(1, "rgba(255,206,130,0)"); c.fillStyle = g; c.fillRect(x, top - 2, 2, h2); }   // pencere ışıkları
      c.globalCompositeOperation = "source-over"; }
    c.restore();
  };

  /* ---------- UZAK ŞEHİR SİLÜETİ ---------- */
  const FAR = [[-70, 250, 26], [-36, 282, 40], [14, 236, 22], [44, 300, 46], [96, 262, 30], [134, 222, 20], [160, 290, 52], [220, 252, 28], [254, 304, 44], [304, 230, 24], [334, 276, 40], [380, 248, 30], [416, 296, 50], [470, 258, 30]];
  function farCity(ex, ey, k, wx){
    const c = ctx, dark = k.dark, ox = -shiftX(), haze = wx === "clear" ? mixHex(k.c[3], "#1c2348", .5 + dark*.25) : mixHex(k.c[3], "#58606e", .55), t = T();
    c.save(); c.translate(ox, 0); c.fillStyle = haze;
    for(const [x, y, w] of FAR){ c.fillRect(x, y, w, 440 - y); if(w < 26) c.fillRect(x + w/2 - 1, y - 14, 2, 14); else if(w > 44) c.fillRect(x + 6, y - 6, w - 12, 6); }
    c.beginPath(); c.arc(118, 300, 15, Math.PI, 0); c.fill(); c.fillRect(103, 300, 30, 140); c.fillRect(140, 250, 4, 190); c.beginPath(); c.moveTo(139, 250); c.lineTo(142, 238); c.lineTo(145, 250); c.fill(); c.fillRect(138.5, 268, 7, 2);   // cami kubbesi ve minare
    c.fillRect(352, 196, 3, 244); c.beginPath(); c.ellipse(353.5, 214, 8, 4, 0, 0, Math.PI*2); c.fill();   // verici kulesi
    if(dark > .3){ c.fillStyle = `rgba(255,214,150,${.34*dark})`;   // uzak pencereler
      for(let i = 0; i < 70; i++){ const b = FAR[i % FAR.length], wx2 = b[0] + 3 + hrand(i*3.3)*(b[2] - 7), wy = b[1] + 6 + hrand(i*7.1)*70; if(hrand(i*1.7 + Math.floor(t/9)) < .6) c.fillRect(wx2, wy, 2, 2.6); }
      const bl = (Math.sin(t*3.2) + 1)/2; c.fillStyle = `rgba(255,70,60,${.35 + .65*bl})`; c.beginPath(); c.arc(353.5, 195, 1.8, 0, Math.PI*2); c.fill();   // kulede yanıp sönen ışık
      c.fillStyle = `rgba(255,70,60,${.25*bl})`; c.beginPath(); c.arc(353.5, 195, 6, 0, Math.PI*2); c.fill(); }
    c.restore();
  }
  ["drawSkyH", "drawOvercast"].forEach(n => { const f0 = window[n]; if(typeof f0 !== "function") return;
    window[n] = function(ex, ey, k, wx){ const r = f0.apply(this, arguments); if(isStreet() && k && k.c) try{ farCity(ex, ey, k, wx); }catch(_){} return r; }; });

  /* ---------- ÇATILAR VE KALDIRIM (binaların önü, seyircinin arkası) ---------- */
  function roofs(dark, wx){
    const c = ctx, st = M.street, t = T(), nt = "#0b1020"; if(!st) return;
    st.bl.forEach((b, i) => { const r = hrand(i*4.7 + b.x*.01), y = 400 - b.h, col = mixHex(b.c, nt, .25), lite = mixHex(b.c, "#aab6d6", .22);
      c.fillStyle = col; c.fillRect(b.x - 1, y - 2, b.w + 2, 3);   // çatı kenarı
      if(r < .3){ const tx = b.x + b.w*.25;   // su deposu
        c.fillRect(tx + 1, y - 9, 1.6, 8); c.fillRect(tx + 11.4, y - 9, 1.6, 8); c.fillStyle = lite; c.beginPath(); c.roundRect(tx - 1, y - 20, 16, 12, 2); c.fill(); c.fillStyle = col; c.fillRect(tx - 1, y - 15, 16, 1.2); c.beginPath(); c.moveTo(tx - 1, y - 20); c.lineTo(tx + 7, y - 25); c.lineTo(tx + 15, y - 20); c.fill(); }
      else if(r < .58){ const ax = b.x + b.w*.6;   // anten
        c.fillRect(ax, y - 26, 1.4, 26); c.fillRect(ax - 6, y - 22, 13.4, 1.1); c.fillRect(ax - 4, y - 17, 9.4, 1.1);
        if(dark > .35){ const bl = (Math.sin(t*2.6 + i) + 1)/2; c.fillStyle = `rgba(255,80,70,${.3 + .7*bl})`; c.beginPath(); c.arc(ax + .7, y - 27, 1.5, 0, Math.PI*2); c.fill(); } }
      else if(r < .8){ const dx = b.x + b.w*.3;   // çanak anten ve klima
        c.fillStyle = lite; c.beginPath(); c.ellipse(dx, y - 8, 6, 6, -.5, -.3, Math.PI - .3); c.fill(); c.fillStyle = col; c.fillRect(dx - .6, y - 8, 1.2, 8);
        c.fillStyle = lite; c.fillRect(b.x + b.w*.62, y - 7, 11, 7); c.fillStyle = col; c.fillRect(b.x + b.w*.62 + 1.5, y - 5.4, 8, 1); c.fillRect(b.x + b.w*.62 + 1.5, y - 3.2, 8, 1); }
      if(r > .45 && b.w > 52){ const cx = b.x + b.w*.82;   // baca ve duman
        c.fillStyle = col; c.fillRect(cx, y - 12, 6, 12); c.fillRect(cx - 1, y - 13.5, 8, 2.2);
        if(wx !== "rain") for(let j = 0; j < 4; j++){ const q = ((t*.16 + j*.25 + r) % 1 + 1) % 1; c.fillStyle = `rgba(214,220,236,${.2*(1 - q)})`; c.beginPath(); c.arc(cx + 3 + Math.sin(q*5 + i)*5 + q*10, y - 15 - q*34, 2.5 + q*7, 0, Math.PI*2); c.fill(); } }
      if(dark > .45 && b.win.length){ const w = b.win[Math.floor(r*b.win.length)], f = .45 + .35*Math.sin(t*9 + i*3) + .2*Math.sin(t*23 + i);   // televizyon ışığı
        c.fillStyle = `rgba(120,190,255,${clamp(f, .15, .95)})`; c.fillRect(w[0], w[1], 6, 8); }
    });
    /* kaldırım: bank, çöp kutusu, yangın musluğu */
    const sh = col => mixHex(col, nt, dark*.55);
    c.fillStyle = sh("#6b4a2e"); c.fillRect(96, 388, 34, 2.4); c.fillRect(96, 382, 34, 2); c.fillStyle = sh("#2b2e38"); c.fillRect(99, 384, 1.8, 14); c.fillRect(125, 384, 1.8, 14);   // bank
    c.fillStyle = sh("#2f6b4a"); c.beginPath(); c.roundRect(302, 382, 11, 16, 2); c.fill(); c.fillStyle = sh("#245238"); c.fillRect(301, 381, 13, 2.6);   // çöp kutusu
    c.fillStyle = sh("#c8382c"); c.beginPath(); c.roundRect(352, 386, 6, 12, 2); c.fill(); c.fillRect(350, 390, 10, 2.4); c.beginPath(); c.arc(355, 386, 3, Math.PI, 0); c.fill();   // yangın musluğu
    /* 12 Ara 2026 (kullanıcı: "arabanın geçtiği yerin yol olduğu belli olsun"): kaldırımın önünde asfalt yol, bordür ve kesik orta çizgi */
    c.fillStyle = sh("#8b909b"); c.fillRect(-300, 398.4, 1000, 1.6);   // bordür taşı
    c.fillStyle = sh("#26282f"); c.fillRect(-300, 400, 1000, 12);     // asfalt
    c.fillStyle = `rgba(238,222,150,${.8 - dark*.35})`; for(let x = -300; x < 700; x += 24) c.fillRect(x, 405.4, 12, 1.2);   // kesik orta çizgi
    c.fillStyle = "rgba(0,0,0,.25)"; c.fillRect(-300, 411, 1000, 1.2);
    /* geçen araba */
    if(!M.kids){ const per = 80, win = .068, q = ((t + 5) % per)/per, dirR = Math.floor((t + 5)/per) % 2 === 0;   // 12 Ara 2026 (kullanıcı: "araba çok sık geçiyor"): 17 sn'de bir yerine 80 sn'de bir, aynı hızla
      if(q < win){ const u = q/win, cx = dirR ? -90 + u*580 : 490 - u*580, by = dirR ? 410 : 405, cc = ["#b8433a", "#3a6fb8", "#d9d4c8", "#2e2f38"][Math.floor((t + 5)/per) % 4];
        c.save(); c.translate(cx, 0); if(!dirR) c.scale(-1, 1);
        if(dark > .3){ const g = c.createLinearGradient(22, 0, 96, 0); g.addColorStop(0, `rgba(255,238,180,${.5*dark})`); g.addColorStop(1, "rgba(255,238,180,0)"); c.fillStyle = g; c.beginPath(); c.moveTo(22, by - 9); c.lineTo(96, by - 16); c.lineTo(96, by + 1); c.closePath(); c.fill(); }
        c.fillStyle = sh(cc); c.beginPath(); c.roundRect(-24, by - 12, 48, 9, 3); c.fill(); c.beginPath(); c.moveTo(-15, by - 12); c.lineTo(-9, by - 20); c.lineTo(10, by - 20); c.lineTo(17, by - 12); c.closePath(); c.fill();
        c.fillStyle = dark > .4 ? "rgba(255,226,160,.5)" : "rgba(170,205,240,.8)"; c.beginPath(); c.moveTo(-11.5, by - 12.6); c.lineTo(-7.6, by - 18.4); c.lineTo(-.6, by - 18.4); c.lineTo(-.6, by - 12.6); c.closePath(); c.fill(); c.beginPath(); c.moveTo(1, by - 12.6); c.lineTo(1, by - 18.4); c.lineTo(9, by - 18.4); c.lineTo(13.6, by - 12.6); c.closePath(); c.fill();
        c.fillStyle = "#14161c"; c.beginPath(); c.arc(-14, by - 3, 4.2, 0, Math.PI*2); c.arc(14, by - 3, 4.2, 0, Math.PI*2); c.fill(); c.fillStyle = "#8a909c"; c.beginPath(); c.arc(-14, by - 3, 1.7, 0, Math.PI*2); c.arc(14, by - 3, 1.7, 0, Math.PI*2); c.fill();
        c.fillStyle = "#fff0b8"; c.fillRect(22, by - 10, 2, 3); c.fillStyle = "#ff4a3a"; c.fillRect(-24, by - 10, 1.6, 3);
        c.restore(); } }
  }
  function pigeons(dark){   // lamba kolunda iki güvercin; basket olunca havalanırlar
    const c = ctx, t = T(), ch = M.cheer || 0;
    if(ch > 0 && !M._shFly) M._shFly = t; if(M._shFly && t - M._shFly > 6) M._shFly = 0;
    const f = M._shFly ? clamp((t - M._shFly)/1.6, 0, 1) : 0, back = M._shFly && t - M._shFly > 4.4 ? clamp((t - M._shFly - 4.4)/1.6, 0, 1) : 0, a = f*(1 - back);
    [[36, 249, 1], [43, 249, -1]].forEach(([x, y, d], i) => { const px = x + a*(60 + i*26)*d*-1 + a*40, py = y - a*(90 + i*30) + (a > 0 && a < 1 ? Math.sin(t*18 + i)*1.5 : 0);
      c.fillStyle = mixHex(i ? "#8d93a6" : "#a7adbf", "#0b1020", dark*.5);
      c.beginPath(); c.ellipse(px, py - 2.6, 3.4, 2.4, 0, 0, Math.PI*2); c.fill(); c.beginPath(); c.arc(px + d*2.6, py - 4.8, 1.6, 0, Math.PI*2); c.fill();
      if(a > .02 && a < .98){ const fl = Math.sin(t*22 + i*2); c.beginPath(); c.moveTo(px - 2, py - 3); c.lineTo(px, py - 3 - 6*fl); c.lineTo(px + 2, py - 3); c.fill(); }
      else if(Math.sin(t*.9 + i*2.4) > .93){ c.beginPath(); c.arc(px + d*3.2, py - 3.6, 1.5, 0, Math.PI*2); c.fill(); } });   // arada başını eğer
  }
  const drawTree0 = window.drawTree;
  window.drawTree = function(dark, wx){
    if(isStreet()) try{ roofs(dark, wx); }catch(_){}
    const r = drawTree0.apply(this, arguments);
    if(isStreet()) try{ pigeons(dark); }catch(_){}
    return r;
  };

  /* ---------- POTA ---------- */
  const drawHoopRig0 = window.drawHoopRig;
  window.drawHoopRig = function(){
    const c = ctx, st = isStreet();
    if(st){ const k = sky(), lowAm = k.sunUp && k.am, sx = k.sunUp ? (lowAm ? 1 : -1)*clamp((.5 - k.elev)*60, 0, 34) : 0;   // gölge güneşin tersine uzar
      c.save(); c.fillStyle = "rgba(0,0,0,.24)"; c.beginPath(); c.ellipse(BOARD_X + 25 + sx*.5, FLOOR + 3, 22 + Math.abs(sx)*.5, 4.5, 0, 0, Math.PI*2); c.fill();
      c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.ellipse(HOOP_CX + sx, FLOOR + 5, RIM_RX*1.1, 4, 0, 0, Math.PI*2); c.fill(); c.restore(); }
    const rs = M && M.rimShake ? Math.sin(M.t*70)*M.rimShake*5 : 0;   // çembere çarpınca pano da titrer
    c.save(); if(rs) c.translate(rs*.5, 0);
    try{ drawHoopRig0.apply(this, arguments); } finally { c.restore(); }
    if(st && courtLv() < 5){ c.save();   // eski sokak potası: pas, cıvata, çıkartma
      c.fillStyle = "rgba(150,70,30,.5)"; c.fillRect(BOARD_X + 22.6, BOARD_TOP + 60, 2.4, 26); c.fillRect(BOARD_X + 26.4, BOARD_TOP + 150, 2, 40); c.fillRect(BOARD_X + 23, FLOOR - 40, 5, 3);
      c.fillStyle = "#2a2e37"; [[BOARD_X + 24, BOARD_TOP + 44], [BOARD_X + 27, BOARD_TOP + 44], [BOARD_X + 24, FLOOR - 8], [BOARD_X + 27, FLOOR - 8]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, .9, 0, Math.PI*2); c.fill(); });
      c.fillStyle = "#ffd23f"; c.fillRect(BOARD_X + 22.6, FLOOR - 96, 5.8, 7); c.fillStyle = "#1b2550"; c.fillRect(BOARD_X + 23.6, FLOOR - 94, 3.8, 1); c.fillRect(BOARD_X + 23.6, FLOOR - 92, 2.6, 1);
      c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(BOARD_X + 1.4, BOARD_TOP + 6, 1, 30); c.restore(); }
  };
  window.SH = {v:1, floor0:drawFloor0};
})();
