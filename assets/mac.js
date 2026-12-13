/* NSB · Maç içi arayüz (12 Ara 2026; kullanıcı: "bar, yazılar, animasyonlar, maç içindeki diğer detaylara geçebiliriz")
   Köşeli retro görünüm: şut göstergesi, sürüş / top çalma çubuğu, açılır yazılar, afiş ve sürüş hız çizgileri.
   Oyunun kurallarına dokunmaz: yalnızca çizim. Eski fonksiyonlar window.MC.old içinde durur. */
(() => {
  "use strict";
  if(window.MC) return;
  const OLD = { drawMeter: window.drawMeter, drawDriveBar: window.drawDriveBar, draw: window.draw };
  const INK = "#141b3c", FONT = "'Barlow Condensed', sans-serif";
  const COL = { weak: "#f5c542", good: "#bfe36a", perfect: "#2fd897", goodHi: "#ff9a3c", hard: "#ff3b4f" };

  /* köşeli çerçeve: lacivert dış, beyaz iç çizgi, altta sert gölge */
  function frame(c, x, y, w, h, glow){
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x - 4, y - 1, w + 8, h + 8);
    c.fillStyle = INK; c.fillRect(x - 5, y - 5, w + 10, h + 10);
    c.fillStyle = glow || "#ffffff"; c.fillRect(x - 3, y - 3, w + 6, h + 6);
    c.fillStyle = INK; c.fillRect(x - 1, y - 1, w + 2, h + 2);
  }
  /* blok blok dolan şerit: u 0..1 → renk; dikey (alttan üste) ya da yatay */
  function blocks(c, x, y, w, h, n, colAt, vertical){
    const L = vertical ? h : w, s = L/n;
    for(let i = 0; i < n; i++){ const u = (i + .5)/n; c.fillStyle = colAt(u);
      if(vertical) c.fillRect(x, y + h - (i + 1)*s + .6, w, s - 1.2); else c.fillRect(x + i*s + .6, y, s - 1.2, h); }
    c.fillStyle = "rgba(255,255,255,.28)"; if(vertical) c.fillRect(x, y, 3, h); else c.fillRect(x, y, w, 3);
    c.fillStyle = "rgba(0,0,0,.18)"; if(vertical) c.fillRect(x + w - 3, y, 3, h); else c.fillRect(x, y + h - 3, w, 3);
  }
  function label(c, txt, x, y, sz, fill, bg){   // köşeli etiket içinde yazı
    c.font = `800 italic ${sz}px ${FONT}`; c.textAlign = "center"; c.textBaseline = "middle";
    const tw = c.measureText(txt).width, w = tw + 18, h = sz + 8;
    c.fillStyle = "rgba(0,0,0,.35)"; c.fillRect(x - w/2 + 2, y - h/2 + 3, w, h);
    c.fillStyle = INK; c.fillRect(x - w/2 - 2, y - h/2 - 2, w + 4, h + 4);
    c.fillStyle = bg || "#ffffff"; c.fillRect(x - w/2, y - h/2, w, h);
    c.fillStyle = fill || INK; c.fillText(txt, x, y + 1); c.textBaseline = "alphabetic";
  }

  /* ---------- şut göstergesi ---------- */
  /* 12 Ara 2026 (kullanıcı: "bar çok hoşuma gitmedi onu değişelim" → "şut barı"): köşeli dikey blok çubuk yerine oyuncunun yanında kavisli gösterge.
     Kural aynı: işaret alttan üste gidip gelir, yeşilde bırakılır; bölgeler ve genişlikleri oyunun kendi değerleridir. */
  /* 14 Ara 2026 (kullanıcı: "şut barı pota yeşilin pota hizasına denk getirme yapmıştık onu iptal edelim", "şut barı oyuncunun önünde düz olsun,
     top çalmada bar oyuncumun arkasında olsun düz, smaç barı oyuncunun altında düz olsun"): yaylar kalktı, üç gösterge de aynı düz (yatay) çubuk.
     Şut: oyuncunun önünde (pota tarafında), diz hizasında. Top çalma: oyuncunun arkasında. Smaç/sürüş ve hava atışı: ayaklarının altında.
     Bölgeler, işaretin hızı (1,7) ve kurallar oyunun kendi değerleri; yalnızca çizim. Eski yay çizimi: scratchpad yedeği (mac_yedek_14a.js). */
  const BW = 150, BH = 12;
  /* düz çubuk: x0 sol uç, yc orta yükseklik; dir 1 → değer soldan sağa, -1 → sağdan sola; Z: [u0, u1, renk] bölgeler; g: [g0, g1] yeşil */
  function linBar(c, x0, yc, dir, Z, g, v, hot, perf, mc, BW){
    const X = u => dir > 0 ? x0 + BW*u : x0 + BW*(1 - u), seg = (u0, u1, col, h) => { if(u1 <= u0) return; const a = X(u0), b = X(u1); c.fillStyle = col; c.fillRect(Math.min(a, b), yc - h/2, Math.abs(b - a), h); };
    const r = 8;
    c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = "#0b1030"; c.beginPath(); c.roundRect(x0 - 7, yc - BH/2 - 5, BW + 14, BH + 10, r); c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = hot ? "rgba(125,255,198,.6)" : "rgba(255,255,255,.2)"; c.lineWidth = 2; c.beginPath(); c.roundRect(x0 - 8, yc - BH/2 - 6, BW + 16, BH + 12, r + 1); c.stroke();
    Z.forEach(([u0, u1, col]) => seg(u0, u1, col, BH - 2));
    c.shadowColor = "#2fd897"; c.shadowBlur = hot ? 14 : 7;
    seg(g[0], g[1], perf && Math.sin(M.t*30) > 0 ? "#c9ffe9" : "#2fd897", BH + 4); c.shadowColor = "transparent"; c.shadowBlur = 0;
    c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x0, yc - BH/2 + 1, BW, 2);   // üst parlama
    const mx = X(Math.max(0, Math.min(1, v)));
    c.fillStyle = "#0b1030"; c.beginPath(); c.arc(mx, yc, 10.5, 0, Math.PI*2); c.fill();
    c.fillStyle = mc; c.beginPath(); c.arc(mx, yc, 8, 0, Math.PI*2); c.fill();
    c.fillStyle = "#0b1030"; c.beginPath(); c.arc(mx, yc, 3, 0, Math.PI*2); c.fill();
    if(hot){ c.strokeStyle = "rgba(125,255,198,.7)"; c.lineWidth = 2.5; c.beginPath(); c.arc(mx, yc, 13 + Math.sin(M.t*24)*2, 0, Math.PI*2); c.stroke(); }
    return X;
  }
  /* 16 Ara 2026 (kullanıcı: "top calma da da bar dikey olsun onda nedden yatay kaldi"): şut göstergesi gibi ince dikey çubuk; alttan üste dolar,
     yanından ok ve çubuğu kesen çizgi gösterir. Z: [u0, u1, renk] bölgeler; g: [g0, g1] yeşil; side: okun yönü (çubuğun oyuncudan uzak yanı) */
  function vBar(c, x, y, side, Z, g, v, hot, mc){
    const w = 12, h = 124, Y = u => y + h*(1 - u), DK = "#0b1030";
    c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = DK; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, h + 10, 9); c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = hot ? "rgba(125,255,198,.6)" : "rgba(255,255,255,.2)"; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 6, y - 6, w + 12, h + 12, 10); c.stroke();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 6); c.clip();
    Z.forEach(([a, b, col]) => { if(b > a){ c.fillStyle = col; c.fillRect(x, Y(b), w, Y(a) - Y(b)); } });
    c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x + 1, y, 3, h); c.restore();
    c.shadowColor = "#2fd897"; c.shadowBlur = hot ? 14 : 8;
    c.fillStyle = hot && Math.sin(M.t*30) > 0 ? "#c9ffe9" : "#2fd897"; c.beginPath(); c.roundRect(x - 3, Y(g[1]), w + 6, Math.max(4, Y(g[0]) - Y(g[1])), 3); c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0;
    const my = Y(Math.max(0, Math.min(1, v))), ax = x + (side > 0 ? w + 7 : -7), d = side;
    c.fillStyle = DK; c.beginPath(); c.moveTo(ax - d*3, my); c.lineTo(ax + d*15, my - 11); c.lineTo(ax + d*15, my + 11); c.closePath(); c.fill();
    c.fillStyle = mc; c.beginPath(); c.moveTo(ax + d, my); c.lineTo(ax + d*12.5, my - 7.5); c.lineTo(ax + d*12.5, my + 7.5); c.closePath(); c.fill();
    c.fillStyle = DK; c.fillRect(x - 4, my - 3, w + 8, 6); c.fillStyle = mc; c.fillRect(x - 3, my - 1.5, w + 6, 3);
    return u => ({x:x + w/2, y:Y(u)});
  }
  const fitX = (x, bw) => Math.max(14, Math.min(W - 14 - bw, x));
  /* oyuncunun yanında (side: 1 sağ, -1 sol) yer: çubuk boşluğa sığacak kadar kısalır (en az 96); o yanda yer yoksa öbür yana geçer */
  function sideFit(px, side, GAP){
    const room = sd => sd > 0 ? W - 14 - (px + GAP) : px - GAP - 14;
    if(room(side) < 96 && room(-side) > room(side)) side = -side;
    const bw = Math.max(96, Math.min(BW, room(side)));
    return {side, bw, x0:fitX(side > 0 ? px + GAP : px - GAP - bw, bw)};
  }
  window.drawMeter = function(){
    if(typeof METER_STYLE !== "undefined" && METER_STYLE) return OLD.drawMeter();
    const c = ctx, v = meterValue(), hw = greenWidth()/2, mid = SHOT_TUNE.gC, q = releaseQuality(v).grade, perf = q === "perfect";
    c.save(); unzoom();
    /* 13 Ara 2026 (kullanıcı: "şut barları dikey olacak ve gelen nokta değişsin, önceki dikey versiyonumuza benzesin" → A seçildi):
       oyuncunun önünde (pota tarafında) ince dikey çubuk; işaret nokta değil, yandan gösteren ok ve çubuğu kesen çizgi. Bölgeler ve hız oyunun değerleri. */
    const px = M.mirror ? W - zx(M.player.x) : zx(M.player.x); let side = M.mirror ? -1 : 1;
    if(side > 0 ? px + 70 > W - 8 : px - 70 < 8) side = -side;   // o yanda yer yoksa öbür yana
    const w = 12, h = 124, x = px + side*40 - w/2, y = zy(FLOOR) - 36 - h, Y = u => y + h*(1 - u), DK = "#0b1030";
    const g0 = mid - hw, g1 = mid + hw, o0 = Math.max(0.01, g0 - hw*1.6), o1 = Math.min(0.99, g1 + hw*0.8);
    c.shadowColor = "rgba(0,0,0,.45)"; c.shadowBlur = 6; c.shadowOffsetY = 2;
    c.fillStyle = DK; c.beginPath(); c.roundRect(x - 5, y - 5, w + 10, h + 10, 9); c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0; c.shadowOffsetY = 0;
    c.strokeStyle = perf ? "rgba(125,255,198,.6)" : "rgba(255,255,255,.2)"; c.lineWidth = 2; c.beginPath(); c.roundRect(x - 6, y - 6, w + 12, h + 12, 10); c.stroke();
    c.save(); c.beginPath(); c.roundRect(x, y, w, h, 6); c.clip();
    [[0, o0, "#f5c542"], [o0, g0, "#bfe36a"], [g1, o1, "#ff9a3c"], [o1, 1, "#ff3b4f"]].forEach(([a, b, col]) => { c.fillStyle = col; c.fillRect(x, Y(b), w, Y(a) - Y(b)); });
    c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(x + 1, y, 3, h); c.restore();
    c.shadowColor = "#2fd897"; c.shadowBlur = perf ? 14 : 8;
    c.fillStyle = perf && Math.sin(M.t*30) > 0 ? "#c9ffe9" : "#2fd897"; c.beginPath(); c.roundRect(x - 3, Y(g1), w + 6, Math.max(4, Y(g0) - Y(g1)), 3); c.fill();
    c.shadowColor = "transparent"; c.shadowBlur = 0;
    const my = Y(Math.max(0, Math.min(1, v))), mc = q === "hard" ? "#ff5a6a" : perf ? "#7dffc6" : "#ffffff", ax = x + (side > 0 ? w + 7 : -7), d = side;
    c.fillStyle = DK; c.beginPath(); c.moveTo(ax - d*3, my); c.lineTo(ax + d*15, my - 11); c.lineTo(ax + d*15, my + 11); c.closePath(); c.fill();
    c.fillStyle = mc; c.beginPath(); c.moveTo(ax + d, my); c.lineTo(ax + d*12.5, my - 7.5); c.lineTo(ax + d*12.5, my + 7.5); c.closePath(); c.fill();
    c.fillStyle = DK; c.fillRect(x - 4, my - 3, w + 8, 6); c.fillStyle = mc; c.fillRect(x - 3, my - 1.5, w + 6, 3);
    c.restore();
  };

  /* tam çekişte (M.vmax) potaya giren açı aralığının ortası (derece, yataydan yukarı); top yerinden oynamadıkça önbellekte */
  function aimDeg(){
    try { const b = M.ball, c = M.mRing; if(c && c.x === b.x && c.y === b.y && c.v === M.vmax) return c.th;
      const r = typeof scoreRun === "function" ? scoreRun(M.vmax) : null; M.mRing = {x:b.x, y:b.y, v:M.vmax, th:r ? (r.a + r.b)/2 : null}; return M.mRing.th; } catch(e){ return null; } }

  /* ---------- sürüş / top çalma çubuğu ---------- */
  /* 12 Ara 2026 (kullanıcı: "şut barı smaç atarken de aynı yay şeklinde olsun, oyuncunun önünde olsun"): yatay alt çubuk yerine
     oyuncunun önünde (gittiği yönde) duran kavisli gösterge. Bölgeler ve işaret oyunun kendi değerleri; yalnızca çizim değişti. */
  window.drawDriveBar = function(){
    const c = ctx, z = driveZones(), m = driveMarker(), def = M.type === "defend";
    c.save(); unzoom();
    const vb = (cv.clientHeight - offY)/scale, y = Math.max(596, vb - 98) + 5, inG = m >= z.g0 && m <= z.g1, q = M.tip && inG;
    const pl = M.player || { x: 200, y: FLOOR }, px = M.mirror ? W - zx(pl.x) : zx(pl.x), face = M.mirror ? -1 : 1;
    const o1 = Math.min(0.99, z.y1 + 0.035), Z = [[0, z.y0, "#f5c542"], [z.y0, z.y1, "#bfe36a"], [z.y1, o1, "#ff9a3c"], [o1, 1, "#ff3b4f"]];
    let x0, yc, dir, bw = BW;
    if(def){   // top çalma: oyuncunun arkasında (rakibe bakar, çubuk sırtında), bel hizasında
      const F = sideFit(px, face, 28);   // sırtı pota tarafında (oyuncu karşıdan gelen rakibe bakar)
      x0 = F.x0; bw = F.bw; yc = zy(FLOOR) - 52; dir = F.side;
    } else {   // smaç / sürüş / hava atışı: ayaklarının altında, gittiği yöne doğru dolar
      x0 = fitX(px - BW/2, BW); yc = Math.min(zy(pl.y), zy(FLOOR)) + 32; dir = face;
    }
    if(def){   // 16 Ara 2026: top çalmada dikey çubuk, oyuncunun sırt tarafında (rakipten uzak yanda)
      let sd = dir; if(sd > 0 ? px + 70 > W - 8 : px - 70 < 8) sd = -sd;   // eski yatay çubuğun yanı (sırt tarafı)
      const G = vBar(c, px + sd*40 - 6, zy(FLOOR) - 36 - 124, sd, Z, [z.g0, z.g1], m, inG, inG ? "#7dffc6" : "#ffffff");
      if(M.tip){ const gp = G((z.g0 + z.g1)/2), rr = 15 + Math.sin(M.t*10)*3; c.strokeStyle = inG ? "#fff" : "rgba(255,255,255,.55)"; c.lineWidth = inG ? 3 : 2; c.beginPath(); c.arc(gp.x, gp.y, rr, 0, Math.PI*2); c.stroke(); }
    } else {
    const X = linBar(c, x0, yc, dir, Z, [z.g0, z.g1], m, inG, inG, inG ? "#7dffc6" : "#ffffff", bw);
    if(M.tip){ const gx = X((z.g0 + z.g1)/2), rr = 15 + Math.sin(M.t*10)*3; c.strokeStyle = inG ? "#fff" : "rgba(255,255,255,.55)"; c.lineWidth = inG ? 3 : 2; c.beginPath(); c.arc(gx, yc, rr, 0, Math.PI*2); c.stroke(); }
    }
    const near = M.assist && !inG && m > z.g0 - 0.16 && m < z.g0;
    const cap = M.assist && inG ? Lg("TAM ŞİMDİ DOKUN!","TAP RIGHT NOW!") : near ? Lg("Hazırlan… yeşile giriyor","Get ready… entering green") : M.tip && inG ? Lg("ŞİMDİ DOKUN!","TAP NOW!")
      : def ? Lg("YEŞİLDE DOKUN → TOP ÇAL","TAP ON GREEN → STEAL") : M.alley ? Lg("YEŞİLDE DOKUN → ALLEY-OOP","TAP ON GREEN → ALLEY-OOP") : Lg("YEŞİLDE DOKUN → SMAÇ","TAP ON GREEN → DUNK");
    label(c, cap, W/2, Math.max(y - 10, yc + 40), 17, INK, q || (M.assist && inG) ? "#7dffc6" : "#ffffff");
    if(M.assist && inG && typeof bigCue === "function") bigCue(Lg("DOKUN!","TAP!"), W/2, y - 56);
    c.restore();
  };

  /* ---------- açılır yazılar: blok harf, sert gölge, çarparak oturur ---------- */
  function popups(list){
    const c = ctx;
    for(const p of list){
      const X = M.mirror ? W - zx(p.x) : zx(p.x);
      if(p.big){
        const s = p.t < 0.12 ? 2.1 - p.t/0.12*1.1 : 1 + Math.sin(Math.min(1, (p.t - 0.12)/0.2)*Math.PI)*0.09;
        c.save(); c.font = `900 italic 34px ${FONT}`; c.textAlign = "center"; c.lineJoin = "miter"; c.miterLimit = 2;
        const tw = c.measureText(p.txt).width, fit = Math.min(1, (W - 44)/(tw*s)), hw = tw*fit*s/2 + 28;
        c.globalAlpha = clamp((1.3 - p.t)/0.3, 0, 1); c.translate(clamp(X, hw, W - hw), zy(p.y) - Math.min(p.t, .5)*26); c.rotate(-0.05); c.scale(s*fit, s*fit);
        /* arkada renkli şerit */
        const bw = tw + 30; c.fillStyle = INK; c.beginPath(); c.moveTo(-bw/2 - 6, 8); c.lineTo(-bw/2 + 4, -28); c.lineTo(bw/2 + 6, -28); c.lineTo(bw/2 - 4, 8); c.closePath(); c.fill();
        c.fillStyle = p.color; c.beginPath(); c.moveTo(-bw/2 - 2, 5); c.lineTo(-bw/2 + 6, -25); c.lineTo(bw/2 + 2, -25); c.lineTo(bw/2 - 6, 5); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(-bw/2 + 6, -25, bw - 8, 4);
        c.fillStyle = INK; c.fillText(p.txt, 2, 2.5); c.lineWidth = 5; c.strokeStyle = INK; c.strokeText(p.txt, 0, 0);
        c.fillStyle = "#ffffff"; c.fillText(p.txt, 0, 0);
        /* ilk anda köşelerde kıvılcım kareleri */
        if(p.t < 0.45){ const k = p.t/0.45; c.globalAlpha *= 1 - k; c.fillStyle = "#ffffff";
          [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1.3]].forEach(([a, b], i) => { const r = 5 - k*3; c.fillRect(a*(bw/2 + 8 + k*22) - r/2, -10 + b*(18 + k*20) - r/2 + (i % 2)*3, r, r); }); }
        c.restore(); continue;
      }
      const a = clamp(1 - p.t/1.1, 0, 1), s = p.t < 0.1 ? 1.5 - p.t*5 : 1;
      c.save(); c.globalAlpha = a; c.translate(X, zy(p.y) - p.t*40); c.scale(s, s); c.font = `900 italic 19px ${FONT}`; c.textAlign = "center"; c.lineJoin = "round";
      c.fillStyle = INK; c.fillText(p.txt, 1.5, 2); c.lineWidth = 4; c.strokeStyle = INK; c.strokeText(p.txt, 0, 0); c.fillStyle = p.color; c.fillText(p.txt, 0, 0); c.restore();
    }
  }

  /* ---------- sürüşte hız çizgileri ---------- */
  let lastX = null, spd = 0;
  function speedLines(){
    const p = M.player; if(!p){ lastX = null; return; }
    const dx = lastX == null ? 0 : p.x - lastX; lastX = p.x; spd += (Math.min(1, Math.abs(dx)/3.2) - spd)*0.25;
    if(M.phase !== "drive" || spd < 0.2) return;
    const c = ctx, d = dx >= 0 ? 1 : -1, px = M.mirror ? W - zx(p.x) : zx(p.x), py = zy(p.y - (p.jump || 0)), dd = M.mirror ? -d : d;
    c.save(); c.fillStyle = "#ffffff";
    for(let i = 0; i < 6; i++){ const ph = (M.t*3.2 + hrand(i + 40)) % 1, len = (18 + hrand(i + 9)*26)*spd, yy = py - 18 - i*15 - hrand(i + 3)*6;
      c.globalAlpha = (1 - ph)*0.5*spd; c.fillRect(px - dd*(26 + ph*34) - (dd > 0 ? len : 0), yy, len, 2.5); }
    c.restore();
  }

  window.draw = function(){
    if(!M) return OLD.draw();
    const ps = M.popups || []; M.popups = [];
    try { OLD.draw(); } finally { M.popups = ps; }
    ctx.save(); speedLines(); popups(ps); ctx.restore();
  };

  /* ---------- afiş (ekran ortasındaki büyük yazı) ---------- */
  document.head.insertAdjacentHTML("beforeend", `<style id="mcCss">
  #banner{font-weight:900;letter-spacing:2px;-webkit-text-stroke:3px ${INK};paint-order:stroke fill;text-shadow:4px 5px 0 ${INK},0 0 0 transparent;
    transition:opacity .12s,transform .22s cubic-bezier(.2,1.9,.4,1);transform:scale(1.7) rotate(-3deg)}
  #banner.show{transform:scale(1) rotate(-3deg)}
  </style>`);

  /* 12 Ara 2026 (kullanıcı: "hamleye geç'i kaldırınca ... aşağısı boş kalmış"): hız düğmesi satırı doldurur, üç hız yan yana */
  document.head.insertAdjacentHTML("beforeend", `<style id="mcSeg">
  #lvSpeed.seg{flex:1;display:flex;align-items:center;justify-content:flex-end;gap:6px;padding:0 8px 0 14px}
  #lvSpeed.seg small{margin-right:auto;font:800 12px/1 var(--ui);font-style:normal;letter-spacing:1.2px;opacity:.7}
  #lvSpeed.seg i{font-style:italic;min-width:46px;height:32px;display:grid;place-items:center;border-radius:10px;background:rgba(255,255,255,.08);font-size:16px;opacity:.7}
  #lvSpeed.seg i.on{background:#ff8a1a;color:#fff;opacity:1;box-shadow:0 2px 0 #b3560a}
  /* 13 Ara 2026 (kullanıcı: "o alt kısma yeni bir tasarım yapalım", "efor ve taktik yazmasın sadece simgeler olsun"): tek panel alt çubuk */
  .lv-ctrl{display:grid;grid-template-columns:auto auto 1fr;gap:0;margin:4px 12px calc(var(--sbm) + 10px);padding:5px;border-radius:20px;background:linear-gradient(180deg,#1b2450,#0f1430);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12),inset 0 1px 0 rgba(255,255,255,.18),0 6px 18px rgba(0,0,0,.4)}
  .lv-ctrl #lvPlan{display:contents}
  .lv-ctrl .lv-b{box-shadow:none;background:none}
  .lv-ctrl .lv-b.pl{height:56px;min-width:0;width:66px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;padding:0;border-radius:15px;position:relative;box-shadow:none}
  .lv-ctrl .lv-b.pl:active{background:rgba(255,255,255,.08)}
  .lv-ctrl .lv-b.pl span{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:color-mix(in srgb,var(--c) 26%,transparent);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 70%,transparent)}
  .lv-ctrl .lv-b.pl span img{width:26px!important;height:26px!important}
  .lv-ctrl .lv-b.pl .pl-d{display:flex;gap:3px}
  .lv-ctrl .lv-b.pl .pl-d b{width:10px;height:4px;border-radius:2px;background:rgba(255,255,255,.14)}
  .lv-ctrl .lv-b.pl::after{content:"";position:absolute;right:0;top:11px;bottom:11px;width:1px;background:rgba(255,255,255,.12)}
  .lv-ctrl #lvSpeed.seg{height:56px;display:grid;grid-template-columns:repeat(3,1fr);gap:5px;padding:7px 6px 7px 11px;align-items:stretch}
  .lv-ctrl #lvSpeed.seg small{display:none}
  .lv-ctrl #lvSpeed.seg i{min-width:0;height:auto;border-radius:11px;font-size:17px;background:rgba(255,255,255,.07);opacity:.75}
  .lv-ctrl #lvSpeed.seg i.on{background:linear-gradient(180deg,#ffa23f,#f07a12);box-shadow:0 2px 0 #a84f08;opacity:1}
  .lv-ctrl #lvSkip.wide{grid-column:1/4;height:56px;background:linear-gradient(180deg,#ffa23f,#f07a12);border-radius:15px;color:#fff}
  </style>`);
  window.MC = { v: 1, old: OLD };
})();
