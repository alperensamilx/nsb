/* NSB · OYUNCU VE FORMA (12 Aralık 2026)
   Kullanıcı: "maç içini de geliştirelim, eskiden uzaklaşmadan; animasyonları, detayları artırarak; karakteri, formaları" → "oyuncu ve formadan başla".
   Bu dosya elmas_ayakkabi.js'ten ÖNCE yüklenir (o dosya drawPerson'ı sarar):  <script src="assets/oyuncu.js"></script>
   Oyunun drawPerson işlevinin yerine geçer; ölçüler, pozlar, aksesuarlar ve çağrı biçimi aynıdır. Yenilikler:
     · bacaklar dizden, kollar dirsekten kıvrılır (ters kinematik: ayak ve el eskisiyle aynı yerde), uzuvlar incelerek biter, eller görünür
     · yüz: gözler (göz kırpar), kaş, burun, ağız (sevinçte güler, havadayken efor), kulak, boyun
     · saç: rakip ve takım arkadaşlarında altı ayrı model ve dört ton (forma numarasına göre sabit); senin oyuncun eski saçında kalır
     · forma: kesimli gövde, yaka ve kol biyesi, yan şerit, kumaş gölgesi; şort: bel lastiği, paça, yan şerit
   Çorap ve bileklik aynı çağrılarla çizilir (alt bacak ve ön kol üstünde), böylece Elmas Koleksiyonu parçaları yerinde kalır. */
(function(){
  "use strict";
  if(typeof drawPerson !== "function" || window.OY) return;
  const OLD = window.drawPerson;
  const HEX = /^#[0-9a-f]{6}$/i;
  const mix = (c, k, to) => { if(!HEX.test(c || "")) return c; const t = to == null ? 0 : to, v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)).map(n => Math.round(n + (t - n)*k)); return `rgb(${v[0]},${v[1]},${v[2]})`; };
  const lum = c => { if(!HEX.test(c || "")) return 128; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return v[0]*.299 + v[1]*.587 + v[2]*.114; };
  const HAIR = ["#1c1c22", "#2e1d12", "#4a2e16", "#0f0f12"];
  const FL = {t:-1e9};   // son şut takibinin anı
  /* eklem: a'dan b'ye iki eşit parça; sgn hangi yana kıvrılacağını seçer */
  const joint = (ax, ay, bx, by, l, sgn) => { const dx = bx - ax, dy = by - ay, D = Math.hypot(dx, dy) || 0.01; if(D >= l*2) return [(ax + bx)/2, (ay + by)/2];
    const h = Math.sqrt(Math.max(0, l*l - D*D/4)); return [(ax + bx)/2 - dy/D*h*sgn, (ay + by)/2 + dx/D*h*sgn]; };

  /* 12 Ara 2026 (kullanıcı: "dövme olsun, yaptırılan dövme oyunda kolunda gözüksün, birkaç seçenek olsun; sağ koluna, bileğine, maçta gözükecek yerinde"):
     dövme öndeki kolun ön kolunda, bilekliğin hemen üstünde çizilir. Desenler 20 birimlik kutuda SVG yolu; mağaza küçük resmi de aynı yolu kullanır. */
  window.DOVME = [
    {k:"yildiz", tr:"Yıldız", en:"Star", coin:2500, d:"M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.4 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3Z"},
    {k:"bant", tr:"Çifte Bant", en:"Double Band", coin:3000, d:"M-10 -7 H10 V-2.4 H-10Z M-10 1.6 H10 V4.4 H-10Z M-10 7 H10 V8.4 H-10Z"},
    {k:"top", tr:"Basket Topu", en:"Basketball", coin:4000, st:1, d:"M0 -8 A8 8 0 1 0 0.01 -8Z M-8 0 H8 M0 -8 V8 M-5.6 -5.6 Q0 0 -5.6 5.6 M5.6 -5.6 Q0 0 5.6 5.6"},
    {k:"simsek", tr:"Şimşek", en:"Lightning", coin:6000, d:"M3 -13 L-6 1 H-1 L-4 13 L7 -3 H1.5Z"},
    {k:"tac", tr:"Taç", en:"Crown", gem:150, d:"M-9 7 L-9 -4 L-4.5 1.4 L0 -8 L4.5 1.4 L9 -4 L9 7Z M-9 9 H9 V11 H-9Z"},
    {k:"alev", tr:"Alev", en:"Flame", gem:200, col:"#a82a18", d:"M0 -13 Q8 -4 6 4 Q5 10 0 12 Q-6 10 -7 4 Q-7 -2 -2.4 -5.4 Q-2.4 -1 0 0 Q2.4 -6 0 -13Z"},
    {k:"kanat", tr:"Kanat", en:"Wing", gem:250, d:"M-8 10 Q-10 -6 7 -12 Q3 -7 5 -6 Q1 -3 4 -2 Q-1 1 2 2 Q-3 4 -1 6 Q-5 7 -8 10Z"},
    /* 12 Ara 2026 (kullanıcı: "dövmeler arasında boğa, aslan, kartal dövmesi olsun") */
    {k:"boga", tr:"Boğa", en:"Bull", gem:300, eo:1, d:"M-5 -4 L5 -4 L6.4 2 L3.2 10 Q0 12 -3.2 10 L-6.4 2Z M-5 -3 Q-11.4 -3 -10 -11.6 Q-8 -6.4 -4 -6.4Z M5 -3 Q11.4 -3 10 -11.6 Q8 -6.4 4 -6.4Z M-6.2 -1 L-10.4 0 L-6.4 2.2Z M6.2 -1 L10.4 0 L6.4 2.2Z M-3.6 -0.6 L-1.6 0.4 L-3.4 1.2Z M3.6 -0.6 L1.6 0.4 L3.4 1.2Z M-2.2 7 A1 1 0 1 0 -2.19 7Z M2.2 7 A1 1 0 1 0 2.21 7Z"},
    {k:"aslan", tr:"Aslan", en:"Lion", gem:350, eo:1, d:"M0.0 -11.0 L2.1 -7.9 L5.5 -9.5 L5.8 -5.8 L9.5 -5.5 L7.9 -2.1 L11.0 -0.0 L7.9 2.1 L9.5 5.5 L5.8 5.8 L5.5 9.5 L2.1 7.9 L0.0 11.0 L-2.1 7.9 L-5.5 9.5 L-5.8 5.8 L-9.5 5.5 L-7.9 2.1 L-11.0 0.0 L-7.9 -2.1 L-9.5 -5.5 L-5.8 -5.8 L-5.5 -9.5 L-2.1 -7.9Z M0 -6.2 A6.2 6.2 0 1 0 0.01 -6.2Z M-4 -2.4 L-1.4 -1.4 L-3.6 -0.4Z M4 -2.4 L1.4 -1.4 L3.6 -0.4Z M-1.9 1 H1.9 L0 3.2Z M-0.5 3.2 H0.5 V4.6 H-0.5Z M-2.8 4.4 Q0 6.4 2.8 4.4 L2.8 5.2 Q0 7.4 -2.8 5.2Z"},
    {k:"kartal", tr:"Kartal", en:"Eagle", gem:400, z:.84, d:"M0 -5 L-3 -7 Q-8 -10 -12 -6 L-9.5 -6 L-12 -3 L-9 -3.4 L-11 -0.4 L-7.6 -1.4 L-8.6 1.6 L-4 -0.6 L-2.6 3 L-4.6 9 L-1.6 7.4 L0 10 L1.6 7.4 L4.6 9 L2.6 3 L4 -0.6 L8.6 1.6 L7.6 -1.4 L11 -0.4 L9 -3.4 L12 -3 L9.5 -6 L12 -6 Q8 -10 3 -7Z M-1.6 -6 Q-2 -10.6 1 -10.6 Q3 -10.6 3.2 -8.8 L5.6 -8 L3 -7.2 Q2.6 -5.6 1.6 -5Z"}];
  window.dovmeDraw = function(c, k, sc){ const D = window.DOVME.find(x => x.k === k); if(!D) return;
    c.save(); c.scale(sc*(D.z || 1), sc*(D.z || 1)); c.globalAlpha *= .92; const pth = new Path2D(D.d);
    if(D.st){ c.strokeStyle = D.col || "#1d2a44"; c.lineWidth = 2.2; c.lineCap = "round"; c.stroke(pth); } else { c.fillStyle = D.col || "#1d2a44"; c.fill(pth, D.eo ? "evenodd" : "nonzero"); }
    c.restore(); };
  /* 13 Ara 2026 (kullanıcı: "dövme bir tane olsun, omuz tarafından başlasın, daha detaylı olsun, omuzdan dirseğe kadar insin; bacağa da yapılma seçeneği olsun"):
     desen artık uzvu saran tek parça: üstte omuz bantları, ortada ana motif, altında dolgu deseni ve bitiş bandı. Yer: S.acc.dovme.yer = "kol" | "bacak". */
  window.dovmeSar = function(c, k, pts, W, leg){ const i0 = window.DOVME.findIndex(x => x.k === k); if(i0 < 0) return; const D = window.DOVME[i0], ink = D.col || "#1d2a44";
    /* 13 Ara 2026 (kullanıcı: "dövmelerin kendileri büyüsün, yeni tasarım olsun; dövmelerle birlikte farklı şekiller gelmesin"): bant, nokta, dolgu deseni yok.
       Motif tek başına ve büyük: kolu sarar (kenarlarda taşan kısım uzvun arkasına döner), omuzdan dirseğe uzanır. İçinde ince ikinci çizgi (oyma izi) ve gölge. */
    const T = pts.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0), h = W/2;
    const BX = {yildiz:[18, 17, -.5], bant:[20, 15.4, .7], top:[16, 16, 0], simsek:[13, 26, 0], tac:[18, 19, 1.5], alev:[14, 25, -.5], kanat:[17, 22, -1], boga:[22, 24, .2], aslan:[22, 22, 0], kartal:[24, 20.6, -.3]}[k] || [20, 20, 0];
    const y0 = leg ? T*.2 : W*.12, y1 = leg ? T*.6 : T - W*.1, sc = Math.min((y1 - y0)/BX[1], 1.46*W/BX[0]), my = (y0 + y1)/2 - BX[2]*sc;
    const draw = () => { c.lineCap = "round"; c.lineJoin = "round"; const pth = new Path2D(D.d);
      c.save(); c.translate(0, my); c.scale(sc, sc);
      if(D.st){ c.strokeStyle = ink; c.lineWidth = 2.6; c.stroke(pth); c.strokeStyle = "rgba(255,255,255,.22)"; c.lineWidth = .5; c.stroke(pth); }
      else { c.fillStyle = ink; c.fill(pth, D.eo ? "evenodd" : "nonzero"); c.strokeStyle = ink; c.lineWidth = .9; c.stroke(pth);   // dış hat: kenarlar dolgun
        c.save(); c.clip(pth, D.eo ? "evenodd" : "nonzero"); c.scale(.8, .8); c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = .7; c.stroke(pth);   // içte ince oyma çizgisi
        c.restore(); }
      c.restore();
    };
    let off = 0; c.save(); c.globalAlpha *= .9;
    for(let i = 1; i < pts.length; i++){ const a = pts[i - 1], b = pts[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if(L < .5) continue;
      c.save(); c.translate(a[0], a[1]); c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]) - Math.PI/2); c.beginPath(); c.rect(-h, -.6, W, L + 1.2); c.clip(); c.translate(0, -off); draw(); c.restore(); off += L; }
    c.restore(); };
  /* 13 Ara 2026 AYAKKABI TÜRLERİ (kullanıcı: "ayakkabıları da buna göre yapalım, bu tarzlar olsun; aynı ayakkabının bunların hepsi seçeneği olsun,
     bir ayakkabı alınca bunları seçebilelim dolapta, ilk alınca da seçtirsin"): 15 biçim. Model (renk/desen) ayrı, biçim ayrı: S.acc.ayakkabi.tip[model] = tür.
     Desenli koleksiyon modelleri aynı tabloyu elmas_ayakkabi.js içinde kullanır (bilek yüksekliği, taban, bant, doku). Marka işareti yok. */
  const TIP = window.SHOE_TIP = {
    yuksek:   {tr:"Yüksek Bilekli", en:"High-Top", top:-14, sole:3.4, f:["toe", "heel", "strapTop", "collar"]},
    orta:     {tr:"Orta Bilekli", en:"Mid-Top",   top:-11.2, sole:3.3, f:["toe", "swoop", "collar"]},
    alcak:    {tr:"Alçak Bilekli", en:"Low-Top",  top:-7.2, sole:3, f:["heel", "stripe"]},
    imza:     {tr:"İmza", en:"Signature",           top:-13, sole:3.6, f:["panel", "star", "collar", "goldSole"]},
    dis:      {tr:"Dış Saha", en:"Outdoor",       top:-11.4, sole:4.4, f:["toeCap", "heel", "lug", "collar"]},
    yastik:   {tr:"Yastıklı", en:"Cushioned",       top:-10.6, sole:5.4, f:["heel", "air", "swoop"]},
    mini:     {tr:"Minimalist", en:"Minimalist",     top:-8, sole:1.7, f:["sock"]},
    denge:    {tr:"Denge", en:"Stability",          top:-11.6, sole:3.6, f:["strapMid", "flare", "heelClip", "collar"]},
    hafif:    {tr:"Hafif", en:"Lightweight",          top:-7.6, sole:2.4, f:["mesh", "cut", "tab"]}};
  const dk = (h, k) => { const n = parseInt(h.slice(1), 16), f = v => Math.round(v*(1 - k)); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };
  /* ayak ucu (fx, fy): ayağın yere bastığı nokta; ölçüler oyundaki ayakkabıyla aynı (yaklaşık 25 x 14 birim) */
  window.shoeTip = function(c, fx, fy, tip, c1, c2){ const P = TIP[tip] || TIP.orta, has = k => P.f.includes(k), top = P.top, sh = P.sole, by = fy + 1.4;   // by: sayanın alt kenarı
    c.save(); c.lineCap = "round"; c.lineJoin = "round";
    const upper = () => { c.beginPath(); c.moveTo(fx - 6.8, fy + top); c.lineTo(fx + 2.4, fy + top);
      c.quadraticCurveTo(fx + 3.6, fy - 5.2, fx + 12.4, fy - 2.9); c.quadraticCurveTo(fx + 17.8, fy - 1.4, fx + 16.8, by); c.lineTo(fx - 7.4, by);
      c.quadraticCurveTo(fx - 8, fy + top*.5, fx - 6.8, fy + top); c.closePath(); };
    c.fillStyle = c1; upper(); c.fill();
    c.save(); upper(); c.clip();
    const fill = (col, f) => { c.fillStyle = col; c.beginPath(); f(); c.closePath(); c.fill(); };
    if(has("knit")){ c.strokeStyle = dk(c1.length === 7 ? c1 : "#888888", .22); c.lineWidth = .5; for(let k = -4; k < 14; k++){ c.beginPath(); c.moveTo(fx - 8 + k*2, by); c.lineTo(fx - 3 + k*2, fy + top); c.stroke(); } }
    if(has("mesh")){ c.fillStyle = "rgba(0,0,0,.22)"; for(let r = 0; r < 4; r++) for(let k = 0; k < 9; k++){ c.beginPath(); c.arc(fx - 4 + k*2.1 + (r % 2), fy - 5.6 + r*1.7, .42, 0, 6.3); c.fill(); } }
    if(has("toe")) fill(c2, () => { c.moveTo(fx + 8.8, fy - 4.2); c.quadraticCurveTo(fx + 14, fy - 3, fx + 18, by); c.lineTo(fx + 7.6, by); });
    if(has("toeCap")) fill(dk(c2, .1), () => { c.moveTo(fx + 10.6, fy - 3.6); c.quadraticCurveTo(fx + 16, fy - 2.4, fx + 18, by); c.lineTo(fx + 10, by); });
    if(has("wrap")) fill(c2, () => { c.moveTo(fx + 6, by); c.quadraticCurveTo(fx + 9, fy - 2.6, fx + 13.6, fy - 2.6); c.lineTo(fx + 18, by); });
    if(has("heel")) fill(c2, () => { c.moveTo(fx - 8.4, fy - 5.4); c.quadraticCurveTo(fx - 3.4, fy - 4.2, fx - 2.4, by); c.lineTo(fx - 8.4, by); });
    if(has("heelClip")) fill(dk(c2, .15), () => { c.moveTo(fx - 8.4, fy - 6.6); c.lineTo(fx - 4.4, fy - 6); c.lineTo(fx - 3, by); c.lineTo(fx - 8.4, by); });
    if(has("panel")) fill(c2, () => { c.moveTo(fx - 8, fy - 2.6); c.quadraticCurveTo(fx + 2, fy - 9, fx + 13, fy - 2.9); c.lineTo(fx + 15.6, fy - 1.2); c.quadraticCurveTo(fx + 4, fy - 4.6, fx - 8, fy + .6); });
    if(has("swoop")) fill(c2, () => { c.moveTo(fx - 3, by); c.quadraticCurveTo(fx + 3, fy - 4.8, fx + 11, fy - 3.1); c.lineTo(fx + 12.6, fy - 1.1); c.quadraticCurveTo(fx + 5, fy - 1.7, fx + 1.6, by); });
    if(has("stripe")){ c.strokeStyle = c2; c.lineWidth = 1.7; c.beginPath(); c.moveTo(fx - 4.4, fy - .2); c.quadraticCurveTo(fx + 3, fy - 1.6, fx + 9.4, fy - 4.4); c.stroke(); }
    if(has("two")){ c.strokeStyle = c2; c.lineWidth = 1.6; c.beginPath(); c.moveTo(fx - 1.6, by); c.lineTo(fx + 3.4, fy - 4.8); c.moveTo(fx + 1.6, by); c.lineTo(fx + 6.4, fy - 3.8); c.stroke(); }
    if(has("midline")){ c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = .5; c.beginPath(); c.moveTo(fx - 6, fy - 6.4); c.quadraticCurveTo(fx + 2, fy - 5.4, fx + 6, fy - 3.4); c.stroke(); }
    if(has("collar")){ c.fillStyle = has("band") || has("two") ? c2 : "rgba(0,0,0,.3)"; c.fillRect(fx - 7.4, fy + top, 10.6, 2.8); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(fx - 6.4, fy + top + .5, 7.6, .7); }
    else { c.fillStyle = "rgba(0,0,0,.26)"; c.fillRect(fx - 7.4, fy + top, 10.6, 1.6); }
    if(has("band")){ c.fillStyle = "#f4f6fb"; c.fillRect(fx - 7.4, fy + top + 4.2, 10.8, 1.7); }
    if(has("strapTop")){ c.fillStyle = c2; c.fillRect(fx - 7.6, fy + top + 4.4, 11.4, 2.5); c.fillStyle = "rgba(0,0,0,.3)"; c.fillRect(fx + 1.4, fy + top + 4.9, 1.7, 1.5); }
    if(has("strapMid")){ fill(c2, () => { c.moveTo(fx - .6, by); c.lineTo(fx + 2.2, fy - 6.4); c.lineTo(fx + 6.6, fy - 5); c.lineTo(fx + 4.8, by); }); c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(fx + 2.8, fy - 5.2, 2.2, 1.3); }
    if(has("star")){ c.fillStyle = "#ffd86b"; c.beginPath(); for(let k = 0; k < 10; k++){ const r = k % 2 ? 1 : 2.3, a = -Math.PI/2 + k*Math.PI/5; c[k ? "lineTo" : "moveTo"](fx - 2.6 + Math.cos(a)*r, fy - 7.4 + Math.sin(a)*r); } c.closePath(); c.fill(); }
    if(has("tab")){ c.fillStyle = c2; c.fillRect(fx - 8.6, fy + top - .4, 2.2, 3.6); }
    if(has("sock")){ c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = .5; for(let k = 0; k < 3; k++){ c.beginPath(); c.moveTo(fx - 7, fy + top + 1.4 + k*1.2); c.lineTo(fx + 2.6, fy + top + 1.4 + k*1.2); c.stroke(); } c.strokeStyle = c2; c.lineWidth = 1; c.beginPath(); c.moveTo(fx - 7, by - .8); c.lineTo(fx + 17, by - .8); c.stroke(); }
    const g = c.createLinearGradient(0, fy + top, 0, by); g.addColorStop(0, "rgba(255,255,255,.16)"); g.addColorStop(.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.2)"); c.fillStyle = g; c.fillRect(fx - 9, fy + top, 28, -top + 3);
    c.restore();
    /* bağcık */
    if(!has("sock")){ c.strokeStyle = "rgba(255,255,255,.88)"; c.lineWidth = .9; const n = top < -12 ? 4 : 3;
      for(let q = 0; q < n; q++){ const ox = fx + 1.7 + (q - (n - 3))*2.3, oy = fy - 7.4 + (q - (n - 3))*1.5; c.beginPath(); c.moveTo(ox, oy); c.lineTo(ox + 2.7, oy + 1.1); c.stroke(); } }
    /* taban */
    const mid = has("cream") ? "#f1e6cf" : has("goldSole") ? "#ffd86b" : "#f6f8fc", out = has("gum") ? "#c98a4a" : has("goldSole") ? "#b8862a" : "rgba(20,22,30,.9)", x0 = fx - 8, x1 = fx + 17.4, fl = has("flare") ? 1.6 : 0;
    if(has("wave")){ c.fillStyle = c2; c.beginPath(); c.moveTo(x0 - .4, by - .8); c.quadraticCurveTo(fx - 2, by - 2.2, fx + 4, by - .4); c.quadraticCurveTo(fx + 10, by + 1, x1, by - .8); c.lineTo(x1 + .2, by + sh); c.lineTo(x0, by + sh); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(x0 + .6, by + .3, 24, .9); }
    else if(has("cut")){ c.fillStyle = mid; [[x0, 7.6], [fx + .6, 6.6], [fx + 8.2, 9.2]].forEach(([x, w]) => { c.beginPath(); c.roundRect(x, by - .4, w, sh, 1); c.fill(); }); }
    else { c.fillStyle = mid; c.beginPath(); c.moveTo(x0 + 1.4, by - .4); c.lineTo(x1 - 1.4, by - .4); c.quadraticCurveTo(x1 + .4 + fl, by + sh*.5, x1 + fl, by + sh - 1.3); c.lineTo(x0 - fl, by + sh - 1.3); c.quadraticCurveTo(x0 - .4 - fl, by + sh*.5, x0 + 1.4, by - .4); c.closePath(); c.fill(); }
    if(has("cup")){ c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = .5; c.beginPath(); c.moveTo(x0 + .6, by + 1.1); c.lineTo(x1 - .4, by + 1.1); c.stroke(); for(let k = 0; k < 12; k++){ c.beginPath(); c.moveTo(x0 + 1.4 + k*2.05, by + 1.3); c.lineTo(x0 + 1.4 + k*2.05, by + 2.2); c.stroke(); } }
    if(has("air")){ c.fillStyle = "rgba(120,220,255,.85)"; c.beginPath(); c.roundRect(x0 + 1.6, by + 1, 9.4, 2.5, 1.2); c.fill(); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = .4; c.stroke(); c.fillStyle = "rgba(255,255,255,.7)"; c.fillRect(x0 + 2.6, by + 1.5, 4, .5);
      c.fillStyle = c2; c.fillRect(x0 + 12, by + 1.6, 12.6, .9); }
    if(!has("cut")){ c.fillStyle = out; c.fillRect(x0 + .5 - fl, by + sh - 1.5, x1 - x0 - 1 + fl*2, 1.6); }
    if(has("lug")){ c.fillStyle = out; for(let k = 0; k < 8; k++) c.fillRect(x0 + .6 + k*3.1, by + sh - .2, 2, 1.3); }
    if(has("herring")){ c.strokeStyle = c2; c.lineWidth = .55; c.beginPath(); for(let k = 0; k < 12; k++){ const x = x0 + 1 + k*2; c.moveTo(x, by + sh - 1.4); c.lineTo(x + 1, by + sh - .1); c.lineTo(x + 2, by + sh - 1.4); } c.stroke(); }
    if(has("pivot")){ c.fillStyle = c2; c.beginPath(); c.arc(fx + 11, by + sh - .7, 1.1, 0, 6.3); c.fill(); }
    if(has("midline") || has("toe")){ c.fillStyle = has("cream") ? c2 : "rgba(0,0,0,.12)"; c.fillRect(x0 + .6, by + .9, x1 - x0 - 1.2, .7); }
    c.restore(); };
  const TIP_DEF = {"-1":"dis", 0:"alcak", 1:"yuksek", 2:"yuksek", 3:"hafif", 7:"imza"};   // 13 Ara 2026 (kullanıcı: "8 biçimle devam et"): yüksek, orta, alçak, yastıklı, dış saha, minimalist, hafif, denge   // mevcut modellerin başlangıç türü
  /* 13 Ara 2026 (kullanıcı: "İmza olmasın seçeneklerde, imza Amerikan liginde gelsin yine"): "imza" biçimi seçilemez; yalnızca markanın İmza modeli (SIG_SHOE) bu biçimle çizilir. */
  window.SHOE_TIP_KEYS = Object.keys(TIP).filter(k => k !== "imza");
  window.shoeTipOf = function(m){ if(typeof SIG_SHOE !== "undefined" && m === SIG_SHOE) return "imza"; const T = window.SHOE_TIP_TRY; if(T && T.m === m && TIP[T.k] && T.k !== "imza") return T.k;
    const a = typeof S !== "undefined" && S && S.acc && S.acc.ayakkabi, k = a && a.tip && a.tip[m]; return TIP[k] && k !== "imza" ? k : (TIP_DEF[m] || "orta"); };
  window.shoeTipSet = function(m, k){ if(!TIP[k] || k === "imza" || (typeof SIG_SHOE !== "undefined" && m === SIG_SHOE) || typeof S === "undefined" || !S || !S.acc) return false; const a = S.acc.ayakkabi = S.acc.ayakkabi || {own:[], on:false, m:0}; (a.tip = a.tip || {})[m] = k; return true; };
  window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc, ground, pose){
    const c = ctx;
    c.save();
    if(pose && pose.rot){ const px = x + 20, py = y - 124; c.translate(px, py); c.rotate(pose.rot); c.translate(-px, -py); }
    if(pose && pose.sx != null){ c.translate(x, 0); c.scale(Math.sign(pose.sx || 1)*Math.max(0.12, Math.abs(pose.sx)), 1); c.translate(-x, 0); }
    const gy = ground ?? FLOOR, air = gy - y, T = M ? (M.at || M.t || 0) : performance.now()/1000;
    const dScene = !!(M && (M.type === "defend" || M.type === "block")), dir = (role === "def" ? !dScene : role === "me" && dScene) ? -1 : 1;
    const hs = hashStr(String(num) + jersey), skinD = mix(skin, .2), skinL = mix(skin, .16, 255);
    c.fillStyle = "rgba(0,0,0,.25)";
    c.beginPath(); c.ellipse(x, gy + 2, Math.max(8, 18 - air*0.12), 4, 0, 0, Math.PI*2); c.fill();
    c.lineCap = "round"; c.lineJoin = "round";
    const tuck = air > 5 ? 6 : 0;
    const rn = role !== "pose" && !(pose && (pose.stride || pose.k === "hang")) ? runStep(role + "|" + num + "|" + jersey, x) : null;
    const ra = rn && air <= 5 ? rn.amp : 0, sw = ra ? Math.sin(rn.ph) : 0;
    if(ra > 0.05) y -= Math.abs(Math.cos(rn.ph))*1.8*ra;
    const legs0 = pose && pose.legs ? pose.legs.map(l => [x + l[0], y + l[1], x + l[2], y + l[3]])   // 12 Ara 2026: smaç türleri bacak duruşunu kendisi verir (Bacak Arası)
      : pose && pose.stride ? [[x - 5, y - 48, x - 18, y - 8], [x + 5, y - 48, x + 14, y - 13]]
      : ra > 0.05 ? [[x - 5, y - 48, x - 6 + sw*12*ra, y - 4 - Math.max(0, sw)*7*ra], [x + 5, y - 48, x + 6 - sw*12*ra, y - 4 - Math.max(0, -sw)*7*ra]]
      : [[x - 5, y - 48, x - 8 + tuck, y - 4], [x + 5, y - 48, x + 8 - tuck, y - 4 + tuck/2]];
    /* bacaklar: kalça → diz → ayak */
    const knees = legs0.map(l => joint(l[0], l[1], l[2], l[3], 22.12, -dir));
    const legs = legs0.map((l, i) => [2*knees[i][0] - l[2], 2*knees[i][1] - l[3], l[2], l[3]]);   // sanal parça: 0,5 = diz, 1 = ayak (çorap ve ayakkabı buna göre)
    legs.hip = [x, y];   // koleksiyon bandanası gövde konumunu buradan alır
    legs0.forEach((l, i) => { const k = knees[i], col = i === (dir > 0 ? 0 : 1) ? skinD : skin;   // arkadaki bacak bir ton koyu
      c.strokeStyle = col; c.lineWidth = 8.2; c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(k[0], k[1]); c.stroke();
      c.lineWidth = 6.6; c.beginPath(); c.moveTo(k[0], k[1]); c.lineTo(l[2], l[3]); c.stroke();
      c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 1; c.beginPath(); c.arc(k[0] + dir*1.4, k[1] + .6, 2.3, Math.PI*.15, Math.PI*.85); c.stroke(); });   // diz kapağı çizgisi
    if(acc && acc.dovme && acc.dovme.on && acc.dovme.k && acc.dovme.yer === "bacak"){ const i = dir > 0 ? 1 : 0, l = legs0[i]; try { window.dovmeSar(c, acc.dovme.k, [[l[0], l[1]], knees[i], [l[2], l[3]]], 7.4, true); } catch(e){} }   // dövme bacakta: öndeki bacak
    const part = (sg, t0, t1, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath();
      sg.forEach(([a, b, d, e]) => { c.moveTo(a + (d - a)*t0, b + (e - b)*t0); c.lineTo(a + (d - a)*t1, b + (e - b)*t1); });
      if(t1 - t0 < 0.12) c.lineCap = "butt"; c.stroke(); c.lineCap = "round"; };
    const natK = !!(M && M.nat && !M.drill && acc && S && acc === S.acc);
    const ac = id => acc && acc[id] && acc[id].on ? accColOf(acc[id], natK) : null, ac2 = id => natK ? "#ffffff" : ACC_COLS[acc[id].c] === "team" ? "#ffffff" : (acc[id].tc || accCol(2));
    if(ac("corap")){ part(legs, 0.56, 1, ac("corap"), 7.4);
      part(legs, 0.56, 0.6, "rgba(0,0,0,.22)", 7.6); part(legs, 0.6, 0.62, "rgba(255,255,255,.3)", 7.6);
      const sc = ac2("corap"); part(legs, 0.65, 0.68, sc, 7.6); part(legs, 0.71, 0.735, sc, 7.6);
      c.save(); c.translate(-2.2, 0); part(legs, 0.62, 0.98, "rgba(0,0,0,.14)", 2.4); c.restore(); }
    if(acc && acc.ayakkabi && acc.ayakkabi.on) drawShoes(legs, acc.ayakkabi.m || 0, air, role, natK && SHOES[acc.ayakkabi.m || 0].c === "team" ? teamColors(NAT) : undefined);
    else { const dark = hs % 3 === 0;
      drawShoes(legs, -1, air, role, role === "me" || role === "pose" ? STREET_SHOE.c : dark ? ["#1d2029", jersey] : ["#eef1f7", jersey]); }
    /* şort: bel lastiği, iki paça, yan şerit */
    const sh = shorts || (role === "def" ? "#26306b" : "#c85a0f"), shD = mix(sh, .28), jHex = HEX.test(jersey || ""), trim = lum(jersey) > 170 ? "#1d2029" : "#ffffff";
    const k0 = knees[0], k1 = knees[1], ox0 = (k0[0] - (x - 5))*0.42, ox1 = (k1[0] - (x + 5))*0.42;   // paçalar bacağı izler
    c.fillStyle = sh; c.beginPath(); c.moveTo(x - 11.6, y - 58); c.lineTo(x + 11.6, y - 58); c.lineTo(x + 12.6 + ox1, y - 39.5); c.lineTo(x + 1.6 + ox1, y - 39); c.lineTo(x, y - 46.5); c.lineTo(x - 1.6 + ox0, y - 39); c.lineTo(x - 12.6 + ox0, y - 39.5); c.closePath(); c.fill();
    c.fillStyle = shD; c.beginPath(); c.moveTo(x, y - 57); c.lineTo(x + 1.2, y - 46.5); c.lineTo(x, y - 46.5); c.lineTo(x - 1.2, y - 50); c.closePath(); c.fill();   // ağ gölgesi
    c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(x - 11.6, y - 58, 23.2, 2.4);   // bel lastiği
    if(jHex){ c.strokeStyle = jersey; c.lineWidth = 2; c.lineCap = "butt"; c.beginPath(); c.moveTo(x - dir*10.6, y - 55.4); c.lineTo(x - dir*11.4 + (dir > 0 ? ox0 : ox1), y - 40.2); c.stroke();
      c.strokeStyle = trim; c.lineWidth = .8; c.beginPath(); c.moveTo(x - dir*9.2, y - 55.4); c.lineTo(x - dir*10 + (dir > 0 ? ox0 : ox1), y - 40.2); c.stroke(); c.lineCap = "round"; }
    c.fillStyle = "rgba(0,0,0,.12)"; c.beginPath(); c.moveTo(x + dir*4, y - 56); c.lineTo(x + dir*12.4, y - 56); c.lineTo(x + dir*12.6, y - 40); c.lineTo(x + dir*7, y - 40); c.closePath(); c.fill();   // kumaş gölgesi (ön yan)
    /* 13 Ara 2026: diz yukarı çekilince (Havada Oturuş, Bacak Arası) paça uyluğu izler; yoksa bacak şorttan kopuk durur */
    legs0.forEach((l, i) => { const k = knees[i]; if(k[1] > y - 34) return; const t = 0.72, ex = l[0] + (k[0] - l[0])*t, ey = l[1] + (k[1] - l[1])*t;
      c.lineCap = "round"; c.strokeStyle = i === (dir > 0 ? 0 : 1) ? shD : sh; c.lineWidth = 10.4; c.beginPath(); c.moveTo(l[0], l[1] - 1); c.lineTo(ex, ey); c.stroke();
      if(jHex){ const nx = -(k[1] - l[1]), ny = k[0] - l[0], nl = Math.hypot(nx, ny) || 1; c.strokeStyle = trim; c.lineWidth = 1.1; c.lineCap = "butt"; c.beginPath(); c.moveTo(ex + nx/nl*5.2, ey + ny/nl*5.2); c.lineTo(ex - nx/nl*5.2, ey - ny/nl*5.2); c.stroke(); c.lineCap = "round"; } });
    /* boyun */
    /* 12 Ara 2026 (kullanıcı: "oyuncular genel olarak kambur duruyor"): omuzlar daha düz ve geniş, boyun görünür, dizler ve kollar daha dik */
    c.fillStyle = skinD; c.fillRect(x - 3.9, y - 99, 7.8, 9);
    /* forma: omuzdan bele hafif daralan gövde, oyuk yaka */
    const body = () => { c.beginPath(); c.moveTo(x - 11.4, y - 54); c.lineTo(x - 13, y - 87); c.quadraticCurveTo(x - 13.3, y - 92, x - 9.8, y - 92.4); c.lineTo(x - 5.6, y - 92.4); c.quadraticCurveTo(x, y - 86.8, x + 5.6, y - 92.4); c.lineTo(x + 9.8, y - 92.4);
      c.quadraticCurveTo(x + 13.3, y - 92, x + 13, y - 87); c.lineTo(x + 11.4, y - 54); c.closePath(); };
    c.fillStyle = jersey; body(); c.fill();
    const jLv = typeof jersey === "string" && num !== "" ? jerseyLv() : 0;
    if(jLv > 0) jerseyDetail(x, y, jersey, shorts, jLv);
    c.save(); body(); c.clip();
    if(jLv < 2 && HEX.test(sh)){ c.fillStyle = sh; c.fillRect(x - dir*12.4 - 1.6, y - 86, 3.2, 34); c.fillStyle = trim; c.fillRect(x - dir*10.2 - .4, y - 86, .8, 34); }   // yan şerit (arka yan)
    const g = c.createLinearGradient(x - 12*dir, 0, x + 12*dir, 0); g.addColorStop(0, "rgba(0,0,0,.14)"); g.addColorStop(.38, "rgba(255,255,255,.1)"); g.addColorStop(.62, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(0,0,0,.2)");
    c.fillStyle = g; c.fillRect(x - 14, y - 96, 28, 44);   // kumaş gölgesi
    c.strokeStyle = "rgba(0,0,0,.13)"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 9, y - 60); c.quadraticCurveTo(x - 3, y - 57.4, x + 4, y - 60.4); c.moveTo(x - 2, y - 63.4); c.quadraticCurveTo(x + 4, y - 61.4, x + 10, y - 63.6); c.stroke();   // bel kıvrımları
    c.restore();
    if(jLv < 1){ c.strokeStyle = trim; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 5.8, y - 92.2); c.quadraticCurveTo(x, y - 86.4, x + 5.8, y - 92.2); c.stroke();   // yaka biyesi
      c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 9.6, y - 92.1); c.quadraticCurveTo(x - 13, y - 91.6, x - 12.8, y - 86); c.moveTo(x + 9.6, y - 92.1); c.quadraticCurveTo(x + 13, y - 91.6, x + 12.8, y - 86); c.stroke(); }   // kol ağzı biyesi
    c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(x - 11.4, y - 55.4, 22.8, 1.4);   // etek ucu
    c.font = "800 14px 'Barlow Condensed', sans-serif"; c.textAlign = "center";
    const lightJ = jHex && lum(jersey) > 175;
    c.lineWidth = 3; c.strokeStyle = lightJ ? "rgba(255,255,255,.5)" : "rgba(0,0,0,.4)"; c.strokeText(num, x, y - 69);
    c.fillStyle = lightJ ? (HEX.test(shorts || "") && lum(shorts) < 120 ? shorts : "#17181f") : "#fff"; c.fillText(num, x, y - 69);
    /* kollar: omuz → dirsek → el */
    let arms0 = pose ? poseArms(pose, x, y) : null, flick = false;
    /* 12 Ara 2026 (kullanıcı: "savunma yaparken kollar hâlâ bükük, kırık gibi duruyor"): savunmada kollar tam açılır, dirsekten kırılmaz.
       Duruş: iki kol yana açık ve düz; boşta bekleyen savunmacı: kollar V biçiminde yukarıda ve düz. */
    if(pose && pose.k === "guard"){ const bb = Math.sin(T*3)*2; arms0 = [[x - 8, y - 88, x - 38.5, y - 77 + bb], [x + 8, y - 88, x + 38.5, y - 79 - bb]]; }
    if(arms0){}
    else if(role === "def"){ const bb = Math.sin(T*2.2 + (hs % 9))*1.6;
      arms0 = [[x - 8, y - 88, x - 25, y - 117 + bb], [x + 8, y - 88, x + 26, y - 116 - bb]]; }
    else if(role === "pose") arms0 = [[x - 9, y - 88, x - 14, y - 58], [x + 9, y - 88, x + 14, y - 58]];
    else {
      const holding = role === "me" ? !M || !!M.pv || (M && M.ball && M.ball.held && !M.stolen && !M.picked && M.phase !== "driveAnim" && M.phase !== "pass" && M.type !== "defend") : (M && M.phase === "mateWait");
      const dunking = role === "me" && M && M.phase === "driveAnim" && air > 20;
      flick = role === "me" && M && M.phase === "flight" && M.shooter === "me" && !M.dunk && !M.heave && M.t < 1;
      /* 12 Ara 2026 (kullanıcı: "kol kırık kalmalarına göz at"): top elde değilken kollar havada asılı kalmaz.
         Boşta: kollar yanda, koşarken sallanır. Şuttan sonra: bilek takibi kısa sürer, sonra kol yumuşakça iner. */
      const now = performance.now(), sv = sw*ra;
      const rest = [[x + 8, y - 88, x + 12.5 - sv*10, y - 59 - Math.abs(sv)*3], [x - 8, y - 88, x - 12.5 + sv*10, y - 59 - Math.abs(sv)*3]];
      const up = [[x + 8, y - 88, x + 17, y - 126], [x - 8, y - 88, x + 11, y - 119]];
      if(flick) FL.t = now;
      const q0 = role === "me" ? Math.min(1, Math.max(0, (now - FL.t)/420)) : 1, q = q0*q0*(3 - 2*q0);
      arms0 = dunking ? [[x + 8, y - 88, x + 18, y - 124], [x - 8, y - 88, x + 8, y - 122]]
        : holding ? [[x + 8, y - 88, x + 14, y - 96], [x - 8, y - 88, x + 6, y - 98]]
        : q < 1 ? up.map((a, i) => a.map((v, j) => v + (rest[i][j] - v)*q))
        : rest;
      flick = q < 0.5;
    }
    /* el başın arkasında kaybolmasın: başın içine düşen el, baş çevresine itilir (ağza giden düdük eli hariç) */
    arms0 = arms0.map(a => { const dx = a[2] - x, dy = a[3] - (y - 106), d = Math.hypot(dx, dy), k = Math.min(1, Math.max(0, (2 - dy)/6));
      return d < 14.5 && d > 0.01 && k > 0 ? [a[0], a[1], a[2] + dx/d*(14.5 - d)*k, a[3] + dy/d*(14.5 - d)*k] : a; });
    /* dirsek: el omuza yakınken kol kısalmış görünür (dirsek en çok 8 piksel açılır, göğsün içine ya da dışarı sivri kıvrılmaz);
       kıvrılma yönü dışa ve aşağıya doğrudur, yön değişirken kol düzleşerek geçer (kare arası sıçrama olmaz) */
    arms0 = arms0.map(a => [a[0] + (a[0] < x ? -2.6 : 2.6), a[1] - 1, a[2], a[3]]);   // omuz eklemi gövdenin kenarında (göğsün içinden çıkmaz)
    const elbows = arms0.map(a => { const dx = a[2] - a[0], dy = a[3] - a[1], D = Math.hypot(dx, dy) || 0.01, l = Math.max(15, D/2*1.006), side = a[0] < x ? -1 : 1;
      const h = Math.min(6.5, Math.sqrt(Math.max(0, l*l - D*D/4))), nx = -dy/D, ny = dx/D, k = Math.max(-1, Math.min(1, (nx*side*.55 + ny)/.3));
      return [(a[0] + a[2])/2 + nx*h*k, (a[1] + a[3])/2 + ny*h*k]; });
    const arms = arms0.map((a, i) => { const e = elbows[i]; return [a[2] - (a[2] - e[0])/0.55, a[3] - (a[3] - e[1])/0.55, a[2], a[3]]; });   // sanal parça: 0,45 = dirsek, 1 = el (bileklik buna göre)
    arms0.forEach((a, i) => { const e = elbows[i], back = (a[0] < x) === (dir > 0);
      c.strokeStyle = back ? skinD : skin; c.lineWidth = 6.6; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); c.stroke();
      c.lineWidth = 5.4; c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(a[2], a[3]); c.stroke(); });
    c.strokeStyle = skin;

    if(ac("bileklik")){ const m = acc.bileklik.m || 0, t0 = m === 1 ? 0.7 : 0.78, t1 = 0.9, bc = ac("bileklik"), w = m === 1 ? 8 : 7.4;   // genişlikler eskisiyle aynı: Elmas Koleksiyonu bilekliği bu fırçayı yakalar
      part(arms, t0, t1, bc, w);
      part(arms, t0, t0 + 0.025, "rgba(0,0,0,.2)", w); part(arms, t1 - 0.025, t1, "rgba(255,255,255,.35)", w);
      if(m === 2) part(arms, (t0 + t1)/2 - 0.015, (t0 + t1)/2 + 0.015, ac2("bileklik"), w); }
    if(acc && acc.dovme && acc.dovme.on && acc.dovme.k){ let i = arms0.findIndex(a => (a[0] < x) !== (dir > 0)); if(i < 0) i = 0;   // dövme: öndeki kolun ön kolu
      if(arms0.length > 1 && Math.hypot(arms0[i][2] - arms0[i][0], arms0[i][3] - arms0[i][1]) < 16) i = 1 - i;   // öndeki kol topun arkasında katlıysa (top eldeyken) görünen kola geçer
      if(acc.dovme.yer !== "bacak"){ const s0 = arms0[i], el = elbows[i]; try { window.dovmeSar(c, acc.dovme.k, [[s0[0], s0[1]], el], 6.6, false); } catch(e){} } }
    arms0.forEach((a, i) => { const e = elbows[i], D = Math.hypot(a[2] - e[0], a[3] - e[1]) || 1, fl = flick && i === 0 && role === "me", ux = fl ? .8 : (a[2] - e[0])/D, uy = fl ? .6 : (a[3] - e[1])/D, hx = a[2] + ux*(fl ? 2.6 : 1.6), hy = a[3] + uy*(fl ? 2.6 : 1.6);   // el: avuç ve başparmak (şuttan sonra bilek öne eğik)
      c.fillStyle = (a[0] < x) === (dir > 0) ? skinD : skin; c.beginPath(); c.ellipse(hx, hy, 3.7, 3.1, Math.atan2(uy, ux), 0, Math.PI*2); c.fill();
      c.beginPath(); c.arc(hx - uy*2.6*dir - ux*.6, hy + ux*2.6*dir - uy*.6, 1.5, 0, Math.PI*2); c.fill(); });
    /* baş: kulak, yüz, saç */
    const FACES = false;
    const hx = x, hy = y - 106;
    const mine = role === "me" || role === "pose";   // 12 Ara 2026 (kullanıcı: "bizim karakterimizin yüzü yine eskisi gibi olsun"): kendi oyuncumuzun başı eski sade hâlinde
    if(mine){ c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 10, 0, Math.PI*2); c.fill(); }
    else if(!FACES){ c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 10, 0, Math.PI*2); c.fill(); }   // 12 Ara 2026 (kullanıcı: "maçta diğer oyuncuların da yüzleri olmasın"): sade baş, saçlar farklı kalır
    else {
    c.fillStyle = skinD; c.beginPath(); c.arc(hx - dir*9.2, hy + 1.4, 2.6, 0, Math.PI*2); c.fill();   // kulak
    c.fillStyle = skin; c.beginPath(); c.arc(hx, hy, 10, 0, Math.PI*2); c.fill();
    c.fillStyle = skinD; c.beginPath(); c.ellipse(hx + dir*9.4, hy + 1.6, 1.7, 1.5, 0, 0, Math.PI*2); c.fill();   // burun
    const happy = !!(pose && (pose.k === "cheer" || pose.k === "fist" || pose.k === "five")) || !!(M && M.cheer && role !== "def" && air < 3), effort = air > 14 || !!(pose && (pose.k === "up" || pose.k === "swat" || pose.k === "hang"));
    const blink = ((T*1.0 + (hs % 37)/9) % 3.4) < 0.12 && !effort;
    c.fillStyle = "#17181f";
    [[2.2, 1.25], [6.6, 1.05]].forEach(([ex, w]) => { c.beginPath(); if(blink || happy) c.ellipse(hx + dir*ex, hy - .6, w + .2, .55, 0, 0, Math.PI*2); else c.ellipse(hx + dir*ex, hy - .8, w, 1.75, 0, 0, Math.PI*2); c.fill(); });
    if(!blink && !happy){ c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.arc(hx + dir*2.6, hy - 1.5, .5, 0, Math.PI*2); c.arc(hx + dir*7, hy - 1.5, .42, 0, Math.PI*2); c.fill(); }
    c.strokeStyle = "rgba(20,14,10,.75)"; c.lineWidth = 1.1; c.beginPath();   // kaşlar: eforda çatılır
    c.moveTo(hx + dir*0.4, hy - 3.9 + (effort ? -.9 : 0)); c.lineTo(hx + dir*3.9, hy - 4.5 + (effort ? .8 : 0)); c.moveTo(hx + dir*5.3, hy - 4.5 + (effort ? .8 : 0)); c.lineTo(hx + dir*8.2, hy - 3.8 + (effort ? -.6 : 0)); c.stroke();
    if(happy){ c.fillStyle = "#5a1a1a"; c.beginPath(); c.moveTo(hx + dir*2.4, hy + 3.4); c.quadraticCurveTo(hx + dir*5.2, hy + 8.2, hx + dir*8, hy + 3.4); c.closePath(); c.fill(); c.fillStyle = "#fff"; c.fillRect(hx + dir*5.2 - 2.2, hy + 3.4, 4.4, 1.1); }
    else if(effort){ c.fillStyle = "#5a1a1a"; c.beginPath(); c.ellipse(hx + dir*5.4, hy + 4.6, 1.5, 1.9, 0, 0, Math.PI*2); c.fill(); }
    else { c.strokeStyle = "rgba(60,20,16,.8)"; c.lineWidth = 1.1; c.beginPath(); c.moveTo(hx + dir*3.2, hy + 4.2); c.quadraticCurveTo(hx + dir*5.6, hy + 5.6, hx + dir*7.6, hy + 4); c.stroke(); }
    }
    /* saç */
    const st = mine ? 0 : hs % 6, hc = mine ? "#222" : HAIR[(hs >> 3) % 4];
    c.fillStyle = hc;
    /* 12 Ara 2026 (kullanıcı: "kadın karakter olsun ... karakterler kadın olsun"): kadın kariyerde bütün oyuncular kadın saçlarıyla çizilir (kadin.js) */
    if(window.KADIN && KADIN.f()){ const b = -dir, tt = M ? M.t : performance.now()/1000, sw2 = Math.sin(tt*5 + x*.05)*1.3 + (air > 5 ? 2.4 : 0), fs = mine ? 0 : hs % 5, hcF = mine ? "#e8bf45" : hc; c.fillStyle = hcF;   // 12 Ara 2026 (kullanıcı: "karakterin sarı olsun saçları")
      c.beginPath(); c.arc(hx, hy - 4, 10.3, Math.PI, 0); c.fill();   // tepe
      c.beginPath(); c.moveTo(hx + b*10.3, hy - 4); c.quadraticCurveTo(hx + b*11, hy + 2.6, hx + b*7.6, hy + 5.2); c.quadraticCurveTo(hx + b*6.6, hy + .2, hx + b*4.6, hy - 4); c.closePath(); c.fill();   // ense
      c.beginPath(); c.moveTo(hx + dir*10.3, hy - 4); c.quadraticCurveTo(hx + dir*9, hy - 7.4, hx + dir*2.4, hy - 6.2); c.lineTo(hx + dir*2.4, hy - 4); c.closePath(); c.fill();   // kâkül
      const tail = (x0, y0, len, w, up) => { c.strokeStyle = hcF; c.lineCap = "round"; c.lineWidth = w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(x0 + b*len*.6, y0 - (up || 0), x0 + b*(len*.5 + sw2), y0 + len); c.stroke();
        c.strokeStyle = mine ? "#ff7a1a" : "rgba(255,255,255,.75)"; c.lineWidth = w + .6; c.lineCap = "butt"; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x0 + b*1.6, y0 + (up ? -.6 : .5)); c.stroke(); c.lineCap = "round"; };
      if(fs === 0) tail(hx + b*9.4, hy - 7, 15, 4.8, 2);   // at kuyruğu
      else if(fs === 1){ c.beginPath(); c.arc(hx + b*8.2, hy - 12.6, 5.2, 0, Math.PI*2); c.fill(); }   // topuz
      else if(fs === 2){ c.beginPath(); c.moveTo(hx + b*3.6, hy - 11); c.quadraticCurveTo(hx + b*14, hy - 9, hx + b*(12.4 + sw2*.5), hy + 13); c.quadraticCurveTo(hx + b*8.6, hy + 15.4, hx + b*5.6, hy + 12); c.quadraticCurveTo(hx + b*7.8, hy + 2, hx + b*4.6, hy - 4); c.closePath(); c.fill(); }   // uzun düz
      else if(fs === 3){ c.beginPath(); c.moveTo(hx + b*3, hy - 11); c.quadraticCurveTo(hx + b*13.4, hy - 9, hx + b*11.8, hy + 6.6); c.lineTo(hx + b*5.6, hy + 7); c.quadraticCurveTo(hx + b*7, hy + .4, hx + b*4.6, hy - 4); c.closePath(); c.fill(); }   // küt
      else tail(hx + b*5.4, hy - 13.2, 17, 4.4, 7);   // tepeden at kuyruğu
      c.fillStyle = hc; }
    else if(mine){ c.beginPath(); c.arc(hx, hy - 4, 10, Math.PI, 0); c.fill(); }
    /* 12 Ara 2026 (kullanıcı: "saçlar hâlâ garip hakemin ve diğer oyuncuların, özenelim onlara"): yüzsüz yuvarlak başta tek yana sarkan ense, alına inen
       perçem ve öne taranmış tutam yüzün üstüne binmiş leke gibi duruyordu. Artık bütün kesimler iki yana simetrik ve alın çizgisi düz; kendi oyuncumuzun
       sade saçıyla aynı dilde altı düzgün kesim: kısa, dolgun, düz tepe, sıfır numara, hacimli kısa, yanları kısa. Hakem her zaman kısa düz saçlı. */
    else { const ref = typeof refPat === "function" && jersey === refPat(), k = ref ? 0 : st;
      const cap = () => { c.beginPath(); c.arc(hx, hy - 4, 10, Math.PI, 0); c.closePath(); c.fill(); };
      const buzz = () => { c.beginPath(); c.arc(hx, hy, 10, Math.PI + .4115, -.4115); c.closePath(); c.fill(); };   // başın kendi yuvarlağında kalır (yarı saydam olduğu için dışarı taşmamalı)
      if(ref) c.fillStyle = "#26211d";
      if(k === 0) cap();   // kısa
      else if(k === 1){ c.beginPath(); c.moveTo(hx - 10.2, hy - 4); c.bezierCurveTo(hx - 13, hy - 12, hx - 7, hy - 17.2, hx, hy - 17); c.bezierCurveTo(hx + 7, hy - 17.2, hx + 13, hy - 12, hx + 10.2, hy - 4); c.closePath(); c.fill(); }   // dolgun, yuvarlak
      else if(k === 2){ c.beginPath(); c.moveTo(hx - 10, hy - 4); c.lineTo(hx - 10, hy - 10); c.quadraticCurveTo(hx - 10, hy - 15.4, hx - 5.4, hy - 15.4); c.lineTo(hx + 5.4, hy - 15.4); c.quadraticCurveTo(hx + 10, hy - 15.4, hx + 10, hy - 10); c.lineTo(hx + 10, hy - 4); c.closePath(); c.fill(); }   // alçak düz tepe
      else if(k === 3){ c.globalAlpha = .5; buzz(); c.globalAlpha = 1; }   // sıfır numara
      else if(k === 4){ c.beginPath(); c.moveTo(hx - 10, hy - 4); c.bezierCurveTo(hx - 11.4, hy - 10.6, hx - 6.4, hy - 15.6, hx, hy - 15.4); c.bezierCurveTo(hx + 6.4, hy - 15.6, hx + 11.4, hy - 10.6, hx + 10, hy - 4); c.closePath(); c.fill(); }   // hacimli kısa
      else { c.globalAlpha = .45; buzz(); c.globalAlpha = 1; c.beginPath(); c.moveTo(hx - 7.6, hy - 7.2); c.bezierCurveTo(hx - 8.6, hy - 12.4, hx - 4.6, hy - 15.4, hx, hy - 15.2); c.bezierCurveTo(hx + 4.6, hy - 15.4, hx + 8.6, hy - 12.4, hx + 7.6, hy - 7.2); c.closePath(); c.fill(); }   // yanları kısa, üstü dolu
      c.fillStyle = hc; }
    if(ac("bandana")){ const bc = ac("bandana"), bm = acc.bandana.m || 0, dark = acc.bandana.c === 0 ? "#17181f" : "#ffffff", tt = M ? M.t : performance.now()/1000;
      const wv = Math.sin(tt*7 + x*0.05)*1.6 + (air > 5 ? 2 : 0);
      c.fillStyle = bc; c.beginPath(); c.moveTo(x - 10.6, y - 114); c.quadraticCurveTo(x, y - 116.5, x + 10.6, y - 114); c.lineTo(x + 10.4, y - 108.6); c.quadraticCurveTo(x, y - 111, x - 10.4, y - 108.6); c.closePath(); c.fill();   // 12 Ara 2026: düz saç bandı, arkada düğüm ve sarkan uç yok
      const strip = (t0, t1, col) => { const L = (a, b, t) => a + (b - a)*t; c.fillStyle = col; c.beginPath();
        c.moveTo(x - 10.55, L(y - 114, y - 108.6, t0)); c.quadraticCurveTo(x, L(y - 116.5, y - 111, t0), x + 10.55, L(y - 114, y - 108.6, t0));
        c.lineTo(x + 10.45, L(y - 114, y - 108.6, t1)); c.quadraticCurveTo(x, L(y - 116.5, y - 111, t1), x - 10.45, L(y - 114, y - 108.6, t1)); c.closePath(); c.fill(); };
      strip(0.68, 1, "rgba(0,0,0,.2)"); strip(0, 0.2, "rgba(255,255,255,.24)");
      if(bm === 1) strip(0.4, 0.6, dark);
      if(bm === 2){ strip(0.04, 0.24, dark); strip(0.76, 0.96, dark); }
      }
    if(role !== "pose" && M && M.street && szNow() === "winter"){
      const ph = ((M.at || 0)*0.75 + (hs % 100)/60) % 1.8;
      if(ph < 0.8){ const q = ph/0.8; c.fillStyle = `rgba(236,242,255,${0.45*(1 - q)})`;
        for(let i = 0; i < 3; i++){ c.beginPath(); c.arc(x + 12 + q*16 + i*4, y - 103 - q*5 - i*1.5, 1.8 + q*4 + i*0.8, 0, Math.PI*2); c.fill(); } } }
    c.restore();
  };
  /* 12 Ara 2026 (kullanıcı: "varsayılan ve sıradan ayakkabıları da sen 0'dan çiz, tasarla"): Sokak (m = -1) ile Klasik, Retro, Takım, Neon (m = 0..3)
     maçta kendi tasarımıyla çizilir. Elmaslı ve desenli modeller oyunun eski çizimini kullanmaya devam eder. Ölçü ve ayak yeri aynıdır. */
  const OLD_SHOES = window.drawShoes;
  if(typeof OLD_SHOES === "function") window.drawShoes = function(legs, m, air, role, cols){
    if(m >= 0 && SHOES[m] && SHOES[m].fx) return OLD_SHOES.apply(this, arguments);   // desenli modeller: elmas_ayakkabi.js
    if(m >= 0 || (cols && cols[2])){   // senin ayakkabın (Sokak dahil): seçilen türün biçimiyle çizilir
      const c = ctx, [c1, c2] = cols || shoeCols(m), tip = window.shoeTipOf(m), glow = m >= 3, t = M ? M.t : performance.now()/1000;
      const dScene = !!(M && (M.type === "defend" || M.type === "block")), left = role === "def" ? !dScene : role === "me" && dScene;
      legs.forEach((l, li) => { const fx = l[2], fy = l[3] + 1 - Math.max(0, TIP[tip].sole - 3.3);
        c.save(); if(left){ c.translate(fx, 0); c.scale(-1, 1); c.translate(-fx, 0); }
        if(role === "me" && M && M.fire && typeof shoeFlame === "function") shoeFlame(fx, fy, li);
        if(role === "me" && M && M.ball && typeof shoeSparkle === "function") shoeSparkle(fx, fy, m, air);
        if(air > 18 && role !== "pose" && m >= 1){ const g = c.createLinearGradient(0, fy, 0, fy + Math.min(70, air*0.45)); g.addColorStop(0, glow ? c1 : c2); g.addColorStop(1, "rgba(0,0,0,0)");
          c.save(); c.globalAlpha = glow ? 0.55 : 0.32; c.fillStyle = g; c.fillRect(fx - 5, fy, 14, Math.min(70, air*0.45)); c.restore(); }
        if(glow){ const g = c.createRadialGradient(fx + 5, fy - 3, 2, fx + 5, fy - 3, 17); g.addColorStop(0, c1); g.addColorStop(1, "rgba(0,0,0,0)"); c.save(); c.globalAlpha = .3 + (m >= 4 ? Math.sin(t*5)*.08 : 0); c.fillStyle = g; c.fillRect(fx - 14, fy - 20, 38, 30); c.restore(); }
        window.shoeTip(c, fx, fy, tip, c1, c2);
        const per = m >= 5 ? 1.4 : 2.2;
        if(m >= 4 && ((t*1.3 + li*0.5) % per) < 0.25){ const k = ((t*1.3 + li*0.5) % per)/0.25, r = 5*Math.sin(k*Math.PI), sx = fx + 8, sy = fy - 6;   // altın ve üstü: ışıltı
          c.fillStyle = "#fffbe6"; c.beginPath(); c.moveTo(sx, sy - r); c.lineTo(sx + r*0.25, sy); c.lineTo(sx, sy + r); c.lineTo(sx - r*0.25, sy); c.closePath(); c.fill();
          c.beginPath(); c.moveTo(sx - r, sy); c.lineTo(sx, sy + r*0.25); c.lineTo(sx + r, sy); c.lineTo(sx, sy - r*0.25); c.closePath(); c.fill(); }
        c.restore(); });
      return; }
    const c = ctx, [c1, c2, c3] = cols || shoeCols(m), st = m < 0 ? (c3 ? "sokak" : "sade") : ["klasik", "retro", "takim", "neon"][m];
    const dScene = !!(M && (M.type === "defend" || M.type === "block")), left = role === "def" ? !dScene : role === "me" && dScene;
    const hi = st === "sokak" || st === "retro" || st === "takim", top = hi ? -12.4 : -9;
    legs.forEach((l, li) => { const fx = l[2], fy = l[3] + 1;
      c.save(); if(left){ c.translate(fx, 0); c.scale(-1, 1); c.translate(-fx, 0); }
      if(role === "me" && M && M.fire && typeof shoeFlame === "function") shoeFlame(fx, fy, li);
      if(role === "me" && M && M.ball && typeof shoeSparkle === "function") shoeSparkle(fx, fy, m, air);
      if(air > 18 && role !== "pose" && m >= 1){ const g = c.createLinearGradient(0, fy, 0, fy + Math.min(70, air*0.45)); g.addColorStop(0, st === "neon" ? c1 : c2); g.addColorStop(1, "rgba(0,0,0,0)");
        c.save(); c.globalAlpha = st === "neon" ? 0.55 : 0.32; c.fillStyle = g; c.fillRect(fx - 5, fy, 14, Math.min(70, air*0.45)); c.restore(); }
      const upper = () => { c.beginPath(); c.moveTo(fx - 6.6, fy + top); c.lineTo(fx + 2.2, fy + top); c.quadraticCurveTo(fx + 4, fy - 4.6, fx + 12.6, fy - 2.6); c.quadraticCurveTo(fx + 17.6, fy - 1.2, fx + 16.6, fy + 1.6); c.lineTo(fx - 7.2, fy + 1.6); c.closePath(); };
      c.save(); if(st === "neon"){ c.shadowColor = c1; c.shadowBlur = 9; } c.fillStyle = c1; upper(); c.fill(); c.restore();
      c.save(); upper(); c.clip();
      const toe = col => { c.fillStyle = col; c.beginPath(); c.moveTo(fx + 8.6, fy - 4); c.quadraticCurveTo(fx + 14, fy - 3, fx + 18, fy + 2); c.lineTo(fx + 7.4, fy + 2); c.closePath(); c.fill(); };
      const heel = col => { c.fillStyle = col; c.beginPath(); c.moveTo(fx - 8, fy - 5); c.quadraticCurveTo(fx - 3.4, fy - 4, fx - 2.6, fy + 2); c.lineTo(fx - 8, fy + 2); c.closePath(); c.fill(); };
      const collar = (col, h) => { c.fillStyle = col; c.fillRect(fx - 7, fy + top, 10, h || 2.6); };
      if(st === "sokak"){ toe("#f4f6fb"); collar("rgba(0,0,0,.28)"); c.fillStyle = "#f4f6fb"; c.beginPath(); c.arc(fx - 2.2, fy - 5.4, 2.5, 0, Math.PI*2); c.fill(); c.fillStyle = c2; c.beginPath(); c.arc(fx - 2.2, fy - 5.4, 1.3, 0, Math.PI*2); c.fill(); }
      else if(st === "sade"){ collar("rgba(0,0,0,.22)", 2); c.strokeStyle = c2; c.lineWidth = 2; c.beginPath(); c.moveTo(fx - 4, fy - 0.4); c.quadraticCurveTo(fx + 3, fy - 2, fx + 9, fy - 5.4); c.stroke(); }
      else if(st === "klasik"){ heel(c2); collar("rgba(0,0,0,.3)", 1.8); c.fillStyle = c2; c.beginPath(); c.moveTo(fx - 3, fy + 2); c.quadraticCurveTo(fx + 3, fy - 4.6, fx + 11, fy - 3); c.lineTo(fx + 12.6, fy - 1); c.quadraticCurveTo(fx + 5, fy - 1.6, fx + 1.6, fy + 2); c.closePath(); c.fill(); }
      else if(st === "retro"){ toe(c2); heel(c2); collar(c2, 3); c.fillStyle = "#f4f6fb"; c.fillRect(fx - 7, fy + top + 4, 10.4, 1.8); c.beginPath(); c.moveTo(fx - 1, fy + 2); c.quadraticCurveTo(fx + 2.6, fy - 3, fx + 8, fy - 2.6); c.lineTo(fx + 9, fy - .6); c.quadraticCurveTo(fx + 4, fy - .6, fx + 2.6, fy + 2); c.closePath(); c.fill(); }
      else if(st === "takim"){ toe(c2); heel(c2); collar(c2, 3); c.strokeStyle = c2; c.lineWidth = 1.7; c.beginPath(); c.moveTo(fx - 1.6, fy + 1.4); c.lineTo(fx + 3.4, fy - 4.6); c.moveTo(fx + 1.6, fy + 1.4); c.lineTo(fx + 6.4, fy - 3.6); c.stroke(); }
      else { heel(c2); c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = .6; for(let k = 0; k < 7; k++){ c.beginPath(); c.moveTo(fx - 5 + k*3.2, fy + 2); c.lineTo(fx - 2.6 + k*3.2, fy - 7); c.stroke(); } }
      c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(fx - 4.6, fy + top + .6, 4.4, 1); c.restore();
      /* taban */
      if(st === "neon"){ c.fillStyle = c2; c.beginPath(); c.moveTo(fx - 8.4, fy + .6); c.quadraticCurveTo(fx - 2, fy - .8, fx + 4, fy + 1); c.quadraticCurveTo(fx + 10, fy + 2.4, fx + 17.2, fy + .6); c.lineTo(fx + 17.4, fy + 5.6); c.lineTo(fx - 8, fy + 5.6); c.closePath(); c.fill();
        c.fillStyle = "rgba(255,255,255,.5)"; c.fillRect(fx - 7.4, fy + 1.6, 23.6, 1); }
      else { c.fillStyle = st === "retro" ? "#f1e6cf" : st === "klasik" ? "#fbfbf6" : "#f4f6fb"; c.beginPath(); c.roundRect(fx - 8, fy + 1, 25.2, 3.3, 1.6); c.fill();
        c.fillStyle = st === "klasik" ? "#c8905a" : st === "takim" ? c2 : "rgba(20,22,30,.88)"; c.fillRect(fx - 7.4, fy + 3.9, 24, 1.6);
        if(st === "sokak" || st === "retro"){ c.fillStyle = c2; c.fillRect(fx - 7.6, fy + 2.2, 24.4, .9); } }
      /* bağcık */
      c.strokeStyle = st === "neon" ? "rgba(20,22,30,.8)" : st === "klasik" ? "rgba(120,130,155,.9)" : "rgba(255,255,255,.85)"; c.lineWidth = 0.9;
      for(let q = 0; q < 3; q++){ c.beginPath(); c.moveTo(fx + 1.6 + q*2.3, fy - 7.4 + q*1.5); c.lineTo(fx + 4.3 + q*2.3, fy - 6.3 + q*1.5); c.stroke(); }
      c.restore(); });
  };
  window.OY = {v:1, old:OLD};
})();
