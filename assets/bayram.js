/* bayram.js — 13 Ara 2026 (kullanıcı: "Türk kullanıcılarda Ramazan, Kurban Bayramı detayları olsun, yabancı kullanıcılarda Halloween, Christmas,
   Thanksgiving detayları olsun; yılın o zamanları gelince sokakta ona göre detaylar olsun").
   Kime: oyunun dili Türkçe ise Ramazan ve Kurban Bayramı; değilse Halloween, Thanksgiving, Christmas. (Milliyet değil dil: milliyet ilk kayıtta
   varsayılan olarak Türkiye gelir ve oyunun içindeki karakteri anlatır; dil ise ekranın karşısındaki kişiyi.)
   Ne zaman: oyunun takvimi (seasonDay). Sıradaki maç günü bayramdan en çok 7 gün sonra ya da 4 gün önceyse o hafta süslüdür.
   Ramazan/Kurban ay takvimine bağlıdır: aşağıdaki tabloda yıl yıl yaklaşık ilk gün (±1 gün). Christmas: oyunun mevcut yılbaşı süsüyle aynı haftalar (xmasDeco).
   Çizim: maçtaki mahalle arka planı (drawStreet) her karede çizilir; süsler drawTree (binaların önü) ve drawStreetKids (tel örgünün arkası) kancalarıyla
   eklenir, önbellek gerekmez. Dini simge yok; kurban görseli yok. */
(function(){
  if(typeof drawStreet !== "function" || typeof seasonDay !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  const RAM = {2027:[3, 9], 2028:[2, 26], 2029:[2, 14], 2030:[2, 4], 2031:[1, 24], 2032:[1, 14], 2033:[1, 2], 2034:[12, 12], 2035:[12, 1], 2036:[11, 19]};   // Ramazan Bayramı 1. gün (ay, gün)
  const KUR = {2027:[5, 16], 2028:[5, 5], 2029:[4, 24], 2030:[4, 13], 2031:[4, 2], 2032:[3, 22], 2033:[3, 11], 2034:[3, 1], 2035:[2, 18], 2036:[2, 7]};   // Kurban Bayramı 1. gün
  const DAY = 864e5;
  const thanks = y => { const d = new Date(y, 10, 1); d.setDate(1 + (4 - d.getDay() + 7) % 7 + 21); return d; };   // Kasım'ın 4. perşembesi
  function days(k, y){
    const L = [];
    if(k === "ramazan" || k === "kurban"){ const t = (k === "ramazan" ? RAM : KUR)[y]; if(!t) return L; const n = k === "ramazan" ? 3 : 4; for(let i = 0; i < n; i++) L.push(new Date(y, t[0] - 1, t[1] + i)); }
    else if(k === "halloween") L.push(new Date(y, 9, 31));
    else if(k === "thanks") L.push(thanks(y));
    return L;
  }
  const NM = {ramazan:() => T("Ramazan Bayramı", "Eid al-Fitr"), kurban:() => T("Kurban Bayramı", "Eid al-Adha"), halloween:() => "Halloween", thanks:() => "Thanksgiving", xmas:() => "Christmas"};
  const TRK = () => LANG === "tr";
  let CK = null;
  function holNow(){   // bu haftanın bayramı (ya da null)
    if(window.BAYRAM_TEST !== undefined) return window.BAYRAM_TEST;
    try {
      if(typeof S === "undefined" || !S || !S.week) return null;
      const key = S.week + "|" + S.season + "|" + LANG; if(CK && CK.k === key) return CK.v;
      const g = seasonDay(clamp(S.week, 1, typeof PO_FINAL !== "undefined" ? PO_FINAL : S.week)), gt = g.getTime(), y = g.getFullYear();
      const list = TRK() ? ["ramazan", "kurban"] : ["halloween", "thanks"];
      let v = null;
      for(const k of list) for(const yy of [y - 1, y, y + 1]) for(const d of days(k, yy)){ const df = (gt - d.getTime())/DAY; if(df >= (k === "halloween" ? -7 : -4) && df <= 7){ v = k + ":" + yy; break; } }
      if(!v && !TRK() && typeof xmasDeco === "function" && xmasDeco()) v = "xmas:" + y;
      CK = {k:key, v}; return v;
    } catch(e){ return null; }
  }
  const holK = () => { const v = holNow(); return v ? v.split(":")[0] : null; };

  /* ---------- çizim yardımcıları ---------- */
  const DOTS = {};
  function dotText(txt){   // mahya: yazıyı ampul noktalarına çevir (bir kez)
    if(DOTS[txt]) return DOTS[txt];
    const c = document.createElement("canvas"), w = 360, h = 44; c.width = w; c.height = h; const g = c.getContext("2d");
    g.font = "900 34px Arial, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#fff"; g.fillText(txt, w/2, h/2 + 2);
    const d = g.getImageData(0, 0, w, h).data, P = [];
    for(let y = 2; y < h; y += 4) for(let x = 2; x < w; x += 4) if(d[(y*w + x)*4 + 3] > 140) P.push([x - w/2, y - h/2]);
    P.cv = c; return DOTS[txt] = P;
  }
  const bulb = (x, y, r, col, a) => { const c = ctx; c.globalAlpha = a; c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
  function mahya(txt, cx, cy, k, at, dark, col){
    const P = dotText(txt), c = ctx; c.save();
    c.strokeStyle = "rgba(30,30,40,.55)"; c.lineWidth = 0.7; c.beginPath(); c.moveTo(cx - 190*k, cy - 26*k); c.quadraticCurveTo(cx, cy - 18*k, cx + 190*k, cy - 26*k); c.stroke();
    if(P.cv){ c.globalAlpha = dark > 0.25 ? 0.22 : 0.1; c.drawImage(P.cv, cx - 180*k - 2, cy - 22*k - 2, 360*k + 4, 44*k + 4); }   // yazının hafif hâlesi
    P.forEach(([x, y], i) => { const tw = 0.7 + 0.3*Math.abs(Math.sin(at*1.6 + i*0.37)); bulb(cx + x*k, cy + y*k, 1.25*k + 0.2, col, (dark > 0.25 ? 1 : 0.85)*tw); });
    c.restore();
  }
  function bunting(x0, y0, x1, y1, n, cols, sag){   // üçgen bayrak dizisi
    const c = ctx; c.save(); c.strokeStyle = "rgba(40,40,50,.6)"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 + sag*2, x1, y1); c.stroke();
    for(let i = 0; i < n; i++){ const t = (i + 0.5)/n, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t + sag*4*t*(1 - t), w = (x1 - x0)/n*0.42;
      c.fillStyle = cols[i % cols.length]; c.beginPath(); c.moveTo(x - w, y); c.lineTo(x + w, y); c.lineTo(x, y + w*1.6); c.closePath(); c.fill(); }
    c.restore();
  }
  function trFlag(x, y, s, at){   // balkon bayrağı (Türk bayrağı), hafif dalgalanır
    const c = ctx, wv = Math.sin(at*3 + x)*0.6*s; c.save();
    c.fillStyle = "#3b3b44"; c.fillRect(x - 0.5*s, y - 1*s, 1*s, 12*s);
    c.fillStyle = "#e30a17"; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 6*s, y - wv, x + 12*s, y); c.lineTo(x + 12*s, y + 8*s); c.quadraticCurveTo(x + 6*s, y + 8*s - wv, x, y + 8*s); c.closePath(); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); c.arc(x + 4.6*s, y + 4*s, 2.3*s, 0, 6.3); c.fill(); c.fillStyle = "#e30a17"; c.beginPath(); c.arc(x + 5.3*s, y + 4*s, 1.85*s, 0, 6.3); c.fill();
    c.fillStyle = "#fff"; c.beginPath(); for(let k = 0; k < 10; k++){ const r = k % 2 ? 0.42*s : 1*s, a = -Math.PI/2 + k*Math.PI/5; c[k ? "lineTo" : "moveTo"](x + 7.9*s + Math.cos(a)*r, y + 4*s + Math.sin(a)*r); } c.closePath(); c.fill();
    c.restore();
  }
  function pumpkin(x, y, s, dark, face){
    const c = ctx; c.save();
    c.fillStyle = "#e8711a"; for(const dx of [-3.2, 3.2, 0]){ c.beginPath(); c.ellipse(x + dx*s, y - 4*s, (dx ? 3.6 : 4.2)*s, 4*s, 0, 0, 6.3); c.fill(); }
    c.strokeStyle = "rgba(120,50,0,.45)"; c.lineWidth = 0.5*s; c.beginPath(); c.moveTo(x - 1.4*s, y - 7.6*s); c.quadraticCurveTo(x - 2.4*s, y - 4*s, x - 1.4*s, y - 0.4*s); c.moveTo(x + 1.4*s, y - 7.6*s); c.quadraticCurveTo(x + 2.4*s, y - 4*s, x + 1.4*s, y - 0.4*s); c.stroke();
    c.fillStyle = "#3f6b2a"; c.fillRect(x - 0.6*s, y - 9.6*s, 1.2*s, 2.4*s);
    if(face){ const gl = dark > 0.3 ? "#ffe066" : "#3a1a05"; c.fillStyle = gl;
      c.beginPath(); c.moveTo(x - 3*s, y - 5.4*s); c.lineTo(x - 1.4*s, y - 5.4*s); c.lineTo(x - 2.2*s, y - 6.8*s); c.closePath(); c.moveTo(x + 3*s, y - 5.4*s); c.lineTo(x + 1.4*s, y - 5.4*s); c.lineTo(x + 2.2*s, y - 6.8*s); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x - 3*s, y - 3*s); c.quadraticCurveTo(x, y - 0.6*s, x + 3*s, y - 3*s); c.lineTo(x + 1.6*s, y - 2.6*s); c.lineTo(x, y - 3.2*s); c.lineTo(x - 1.6*s, y - 2.6*s); c.closePath(); c.fill();
      if(dark > 0.3){ const g = c.createRadialGradient(x, y - 4*s, 1, x, y - 4*s, 12*s); g.addColorStop(0, "rgba(255,170,60,.35)"); g.addColorStop(1, "rgba(255,170,60,0)"); c.fillStyle = g; c.fillRect(x - 12*s, y - 16*s, 24*s, 24*s); } }
    c.restore();
  }
  function bat(x, y, s, at, i){ const c = ctx, f = Math.sin(at*14 + i)*0.9; c.save(); c.fillStyle = "#17121f"; c.beginPath(); c.moveTo(x, y);
    c.quadraticCurveTo(x - 4*s, y - 3*s*f - 1*s, x - 8*s, y - 1*s*f); c.quadraticCurveTo(x - 5*s, y + 0.4*s, x - 3*s, y + 1.4*s); c.lineTo(x, y + 1*s); c.lineTo(x + 3*s, y + 1.4*s);
    c.quadraticCurveTo(x + 5*s, y + 0.4*s, x + 8*s, y - 1*s*f); c.quadraticCurveTo(x + 4*s, y - 3*s*f - 1*s, x, y); c.fill(); c.beginPath(); c.arc(x, y - 0.4*s, 1.3*s, 0, 6.3); c.fill(); c.restore(); }
  function web(x, y, r){ const c = ctx; c.save(); c.strokeStyle = "rgba(235,235,245,.5)"; c.lineWidth = 0.5;
    for(let k = 0; k <= 5; k++){ const a = Math.PI/2*k/5; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); c.stroke(); }
    for(let j = 1; j <= 4; j++){ const rr = r*j/4; c.beginPath(); for(let k = 0; k <= 5; k++){ const a = Math.PI/2*k/5; const px = x + Math.cos(a)*rr, py = y + Math.sin(a)*rr; k ? c.quadraticCurveTo(x + Math.cos(a - 0.16)*rr*0.86, y + Math.sin(a - 0.16)*rr*0.86, px, py) : c.moveTo(px, py); } c.stroke(); }
    c.fillStyle = "#111"; c.beginPath(); c.arc(x + r*0.5, y + r*0.55, 1.4, 0, 6.3); c.fill(); c.restore(); }
  function wreath(x, y, r, dark, at, warm){   // kapı çelengi (Christmas yeşil, Thanksgiving sonbahar)
    const c = ctx; c.save(); const cols = warm ? ["#b5541c", "#d98a2b", "#8a3b12", "#e0b04a"] : ["#1f6b3a", "#2c8a4c", "#185a30"];
    for(let k = 0; k < 16; k++){ const a = k/16*6.283; c.fillStyle = cols[k % cols.length]; c.beginPath(); c.ellipse(x + Math.cos(a)*r, y + Math.sin(a)*r, r*0.42, r*0.26, a + 1.2, 0, 6.3); c.fill(); }
    if(!warm){ for(let k = 0; k < 6; k++){ const a = k/6*6.283 + 0.3; bulb(x + Math.cos(a)*r, y + Math.sin(a)*r, r*0.16, ["#ff4d5e", "#ffd34d", "#5aa8ff"][k % 3], 0.6 + 0.4*Math.abs(Math.sin(at*2 + k))); } }
    c.globalAlpha = 1; c.fillStyle = warm ? "#c9922e" : "#d63a3a"; c.beginPath(); c.moveTo(x, y + r*0.9); c.lineTo(x - r*0.5, y + r*1.6); c.lineTo(x - r*0.15, y + r*1.6); c.lineTo(x, y + r*1.05); c.lineTo(x + r*0.15, y + r*1.6); c.lineTo(x + r*0.5, y + r*1.6); c.closePath(); c.fill();
    c.restore(); }
  function strand(x0, y0, x1, y1, sag, n, at, cols, r, dark){   // sarkan ampul dizisi (renkler seçilebilir)
    const c = ctx; c.save(); c.strokeStyle = "rgba(25,25,30,.7)"; c.lineWidth = 0.6; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo((x0 + x1)/2, (y0 + y1)/2 + sag*2, x1, y1); c.stroke();
    for(let i = 0; i < n; i++){ const t = (i + 0.5)/n, x = x0 + (x1 - x0)*t, y = y0 + (y1 - y0)*t + sag*4*t*(1 - t) + 1.2, col = cols[i % cols.length], tw = 0.5 + 0.5*Math.abs(Math.sin(at*2.2 + i*1.3 + x0));
      if(dark > 0.3){ c.globalAlpha = 0.25*tw; c.fillStyle = col; c.beginPath(); c.arc(x, y, r*3, 0, 6.3); c.fill(); }
      bulb(x, y, r, col, 0.55 + 0.45*tw); }
    c.restore(); }
  function xtree(x, y, s, at, dark){   // süslü yılbaşı ağacı (kaldırımda)
    const c = ctx; c.save(); c.fillStyle = "#5a3a22"; c.fillRect(x - 1.5*s, y - 5*s, 3*s, 5*s);
    c.fillStyle = "#1f6b3a"; for(let k = 0; k < 3; k++){ const w = (12 - k*3)*s, yy = y - 4*s - k*7*s; c.beginPath(); c.moveTo(x - w, yy); c.lineTo(x + w, yy); c.lineTo(x, yy - 11*s); c.closePath(); c.fill(); }
    const P = [[-6, -8], [5, -9], [-3, -14], [4, -16], [-1, -21], [0, -11], [-7, -5], [7, -5], [2, -24]];
    P.forEach(([dx, dy], i) => bulb(x + dx*s, y + dy*s, 1.1*s, ["#ff4d5e", "#ffd34d", "#5aa8ff", "#e889ff"][i % 4], 0.6 + 0.4*Math.abs(Math.sin(at*2 + i))));
    ctx.globalAlpha = 1; c.fillStyle = "#ffd86b"; c.beginPath(); for(let k = 0; k < 10; k++){ const r = k % 2 ? 1.2*s : 2.8*s, a = -Math.PI/2 + k*Math.PI/5; c[k ? "lineTo" : "moveTo"](x + Math.cos(a)*r, y - 27*s + Math.sin(a)*r); } c.closePath(); c.fill();
    c.fillStyle = "#c0392b"; c.fillRect(x + 6*s, y - 3.4*s, 4*s, 3.4*s); c.fillStyle = "#2f6fd1"; c.fillRect(x - 10*s, y - 3*s, 3.6*s, 3*s); c.fillStyle = "#ffd34d"; c.fillRect(x + 7.6*s, y - 3.4*s, 0.8*s, 3.4*s);
    c.restore(); }
  function corn(x, y, s){   // mısır demeti
    const c = ctx; c.save(); c.strokeStyle = "#b89a4a"; c.lineWidth = 0.9*s; for(let k = -2; k <= 2; k++){ c.beginPath(); c.moveTo(x + k*0.8*s, y); c.quadraticCurveTo(x + k*1.6*s, y - 10*s, x + k*3*s, y - 18*s); c.stroke(); }
    [["#e0a52e", -2.2], ["#c2552a", 0], ["#8a4a2a", 2.2]].forEach(([col, dx]) => { c.fillStyle = col; c.beginPath(); c.ellipse(x + dx*s, y - 7*s, 1.4*s, 4.2*s, dx*0.06, 0, 6.3); c.fill(); });
    c.fillStyle = "#c9922e"; c.fillRect(x - 3*s, y - 12*s, 6*s, 1.4*s); c.restore(); }
  function walker(x, y, s, o, at){   // yürüyen mahalleli: o = {c, sk, tray, kid, cos}
    const c = ctx, st = Math.sin(at*6 + x)*2.4*s; c.save();
    c.fillStyle = o.leg || "#2a2d38"; c.fillRect(x - 4*s + st*0.3, y + 12*s, 3.4*s, 14*s); c.fillRect(x + 1*s - st*0.3, y + 12*s, 3.4*s, 14*s);
    if(o.cos === "ghost"){ c.fillStyle = "#f4f4f8"; c.beginPath(); c.moveTo(x - 8*s, y + 22*s); c.quadraticCurveTo(x - 9*s, y - 12*s, x, y - 13*s); c.quadraticCurveTo(x + 9*s, y - 12*s, x + 8*s, y + 22*s);
      for(let k = 0; k < 4; k++) c.quadraticCurveTo(x + (6 - k*4)*s, y + (k % 2 ? 24 : 20)*s, x + (4 - k*4)*s, y + 22*s); c.closePath(); c.fill();
      c.fillStyle = "#1b1b22"; c.beginPath(); c.ellipse(x - 2.6*s, y - 5*s, 1.1*s, 1.7*s, 0, 0, 6.3); c.ellipse(x + 2.6*s, y - 5*s, 1.1*s, 1.7*s, 0, 0, 6.3); c.fill(); c.restore(); return; }
    c.fillStyle = o.c; c.beginPath(); c.roundRect(x - 7*s, y - 2*s, 14*s, o.dress ? 20*s : 16*s, 5*s); c.fill();
    if(o.suit){ c.fillStyle = "#f4f4f8"; c.beginPath(); c.moveTo(x - 2*s, y - 2*s); c.lineTo(x + 2*s, y - 2*s); c.lineTo(x, y + 5*s); c.closePath(); c.fill(); c.fillStyle = "#b02a37"; c.fillRect(x - 0.6*s, y - 1*s, 1.2*s, 6*s); }
    c.fillStyle = o.sk; c.beginPath(); c.arc(x, y - 7*s, 5*s, 0, 6.3); c.fill();
    if(o.cos === "witch"){ c.fillStyle = "#2a1838"; c.beginPath(); c.ellipse(x, y - 10.4*s, 8*s, 1.8*s, 0, 0, 6.3); c.fill(); c.beginPath(); c.moveTo(x - 4.6*s, y - 11*s); c.lineTo(x + 4.6*s, y - 11*s); c.lineTo(x + 2*s, y - 22*s); c.closePath(); c.fill(); c.fillStyle = "#ff8a1a"; c.fillRect(x - 4.4*s, y - 12.4*s, 8.8*s, 1.4*s); }
    else if(o.hair){ c.fillStyle = o.hair; c.beginPath(); c.arc(x, y - 8*s, 5.2*s, Math.PI, 0); c.fill(); }
    if(o.bag){ c.fillStyle = "#ff8a1a"; c.beginPath(); c.roundRect(x + 7*s, y + 6*s, 6*s, 6*s, 2*s); c.fill(); c.strokeStyle = "#1b1b22"; c.lineWidth = 0.8*s; c.beginPath(); c.arc(x + 10*s, y + 6*s, 2.4*s, Math.PI, 0); c.stroke(); }
    if(o.tray){ c.strokeStyle = o.sk; c.lineWidth = 2.2*s; c.beginPath(); c.moveTo(x - 6*s, y + 1*s); c.lineTo(x - 9*s, y - 9*s); c.moveTo(x + 6*s, y + 1*s); c.lineTo(x + 9*s, y - 9*s); c.stroke();
      c.fillStyle = "#c9c9d2"; c.beginPath(); c.ellipse(x, y - 10*s, 12*s, 2.2*s, 0, 0, 6.3); c.fill();
      c.fillStyle = o.tray; for(let k = 0; k < 5; k++){ const bx = x - 8*s + k*4*s; c.beginPath(); c.moveTo(bx, y - 11*s); c.lineTo(bx + 1.8*s, y - 13.4*s); c.lineTo(bx + 3.6*s, y - 11*s); c.lineTo(bx + 1.8*s, y - 10.2*s); c.closePath(); c.fill(); } }
    c.restore(); }

  /* ---------- arka plan: binaların önü (drawTree'den hemen sonra) ---------- */
  function back(dark){
    const k = holK(); if(!k || !M || !M.street) return; const at = M.at || 0, bl = M.street.bl || [];
    if(k === "ramazan" || k === "kurban"){
      mahya(T("İYİ BAYRAMLAR", "HAPPY EID"), W/2, 214, 0.7, at, dark, "#fff1b8");
      bl.forEach((b, i) => { if(b.x < -40 || b.x > W + 20) return;
        if(i % 2 === 0 && b.h > 110) trFlag(b.x + b.w*0.32, 400 - b.h + 30 + (i*13 % 40), 0.85, at);
        if(i % 3 === 1) bunting(b.x + 4, 400 - b.h + 18, b.x + b.w - 4, 400 - b.h + 18, 7, ["#e30a17", "#ffffff", "#ffd34d", "#2fbf71"], 2); });
      if(k === "ramazan") strand(-10, 300, W + 10, 300, 3, 22, at, ["#ffe9a8", "#ffd34d"], 1.3, dark);
    }
    else if(k === "halloween"){
      for(let i = 0; i < 6; i++){ const t = at*0.35 + i*1.7, x = ((i*97 + t*26) % (W + 80)) - 40, y = 150 + Math.sin(t*1.3 + i)*18 + i*9; bat(x, y, 1 + (i % 3)*0.25, at, i); }
      bl.forEach((b, i) => { if(b.x < -40 || b.x > W + 20) return; if(i % 2 === 0) pumpkin(b.x + b.w*0.5, 400 - b.h + 40 + (i*17 % 50), 0.9, dark, true);
        if(i % 3 === 0) strand(b.x + 3, 400 - b.h + 12, b.x + b.w - 3, 400 - b.h + 12, 2, 6, at, ["#ff8a1a", "#9b4dff"], 1.1, dark); });
    }
    else if(k === "thanks"){
      bl.forEach((b, i) => { if(b.x < -40 || b.x > W + 20) return; if(i % 2 === 1 && b.h > 100) wreath(b.x + b.w*0.5, 400 - b.h + 34, 5, dark, at, true);
        if(i % 3 === 2) bunting(b.x + 4, 400 - b.h + 16, b.x + b.w - 4, 400 - b.h + 16, 6, ["#b5541c", "#e0a52e", "#8a3b12", "#d98a2b"], 2); });
      ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = "#ff9a3d"; ctx.fillRect(-60, 150, W + 120, 250); ctx.restore();   // sıcak ton
    }
    else if(k === "xmas"){
      bl.forEach((b, i) => { if(b.x < -40 || b.x > W + 20) return; if(i % 2 === 0 && b.h > 100) wreath(b.x + b.w*0.5, 400 - b.h + 34, 5.4, dark, at, false);
        if(i % 2 === 1){ const y0 = 400 - b.h + 10; strand(b.x + 2, y0, b.x + b.w - 2, y0 + 22, 3, 7, at, ["#ff4d5e", "#4dd98a", "#ffd34d", "#5aa8ff"], 1.1, dark); strand(b.x + b.w - 2, y0 + 22, b.x + 2, y0 + 44, 3, 7, at + 1, ["#ffd34d", "#ff4d5e", "#5aa8ff"], 1.1, dark); } });
    }
  }
  /* ---------- ön: kaldırımda yürüyenler, kabaklar (tel örgünün arkası, drawStreetKids'ten sonra) ---------- */
  function front(dark){
    const k = holK(); if(!k || !M || !M.street) return; const at = M.at || 0, lap = x0 => ((x0 + at*9) % (W + 120)) - 60;
    if(k === "ramazan"){
      walker(lap(40), 404, 0.66, {c:"#7a3b8f", sk:"#d9a273", hair:"#2a2020", tray:"#d9a23a", dress:true}, at);   // baklava tepsisi
      walker(lap(250), 404, 0.66, {c:"#2f6fd1", sk:"#f1c9a5", hair:"#3a2a1a", tray:"#f4e2c4"}, at);   // şeker tabağı
      walker(lap(270), 410, 0.5, {c:"#ffd23f", sk:"#f1c9a5", hair:"#3a2a1a"}, at);
    }
    else if(k === "kurban"){
      walker(lap(60), 404, 0.66, {c:"#1f2a44", sk:"#d9a273", hair:"#1a1a1a", suit:true}, at);   // bayramlık takım
      walker(lap(80), 410, 0.5, {c:"#e85d9b", sk:"#d9a273", hair:"#2a2020", dress:true}, at);
      walker(lap(230), 404, 0.66, {c:"#2c7a5a", sk:"#f1c9a5", hair:"#8a8a8a", dress:true}, at);
      walker(lap(248), 410, 0.5, {c:"#3fa9ff", sk:"#f1c9a5", hair:"#3a2a1a", suit:true}, at);
    }
    else if(k === "halloween"){
      walker(lap(70), 408, 0.58, {c:"#2a1838", sk:"#f1c9a5", cos:"ghost"}, at);
      walker(lap(96), 408, 0.58, {c:"#4a2a6a", sk:"#d9a273", cos:"witch", bag:true}, at);
      walker(lap(260), 408, 0.58, {c:"#ff8a1a", sk:"#8d5a3b", cos:"witch", bag:true}, at);
      [[8, 428], [64, 430], [210, 428], [338, 430], [392, 428]].forEach(([x, y], i) => pumpkin(x, y, 1 + (i % 2)*0.3, dark, i % 2 === 0));
      web(-6, 300, 26); web(W + 6, 300, -26);
      strand(-10, 300, W + 10, 300, 3, 26, at, ["#ff8a1a", "#9b4dff", "#7dff5a"], 1.25, dark);
    }
    else if(k === "thanks"){
      [[14, 430], [300, 430]].forEach(([x, y]) => corn(x, y, 1));
      [[34, 430], [52, 431], [318, 431], [370, 430]].forEach(([x, y], i) => pumpkin(x, y, 0.9 + (i % 2)*0.25, dark, false));
      strand(-10, 300, W + 10, 300, 3, 22, at, ["#ffb45a", "#ffd37a", "#ff8a3d"], 1.25, dark);
      walker(lap(150), 404, 0.66, {c:"#8a3b12", sk:"#f1c9a5", hair:"#5a3a22", tray:"#c9922e"}, at);   // fırından hindi tepsisi yerine sıcak turta
    }
    else if(k === "xmas"){ xtree(372, 430, 1.25, at, dark); xtree(24, 430, 1, at, dark); }
  }
  const dt0 = window.drawTree;
  if(typeof dt0 === "function") window.drawTree = function(dark){ const r = dt0.apply(this, arguments); try { if(M && M.street && venue().k === "street") back(dark || 0); } catch(e){ window.__byErr = String(e && e.stack || e); } return r; };
  const dk0 = window.drawStreetKids;
  if(typeof dk0 === "function") window.drawStreetKids = function(){ const r = dk0.apply(this, arguments); try { if(M && M.street) front(skyAt(hourOf()).dark); } catch(e){ window.__byErr = String(e && e.stack || e); } return r; };
  // antrenmanda drawStreetKids çağrılmaz; ön süsler orada da görünsün diye drawStreet sonrasına da bağlanır (yalnızca drill/serbest)
  const ds0 = window.drawStreet;
  window.drawStreet = function(ex){ const r = ds0.apply(this, arguments);
    try { if(M && M.street && M.drill && holK()){ ctx.save(); ctx.translate(W/2, 0); ctx.scale(STREET_BG, STREET_BG); ctx.translate(-W/2, 0); front(skyAt(hourOf()).dark); ctx.restore(); } } catch(e){ window.__byErr = String(e && e.stack || e); }
    return r; };

  /* ---------- karşılama haberi ve küçük hediye (sezonda bayram başına bir kez) ---------- */
  const GIFT = {
    ramazan:() => { const m = r10(Math.max(100, lgWage()*0.25)); S.money += m; return [() => T(`🍬 <b>İyi bayramlar!</b> Mahallenin büyükleri elini öptüğün için <b>${fmt(m)}</b> bayram harçlığı verdi. Komşular baklava getirdi.`, `🍬 <b>Happy Eid!</b> The neighbourhood elders gave you <b>${fmt(m)}</b> in holiday money. Neighbours brought baklava.`), "🍬"]; },
    kurban:()  => { S.morale = clamp(S.morale + 6, 5, 100); return [() => T("🤝 <b>İyi bayramlar!</b> Bayram ziyaretlerinde tüm mahalleyi dolaştın, takım arkadaşların da uğradı: <b>+6 moral</b>.", "🤝 <b>Happy Eid!</b> You made the holiday rounds and your teammates stopped by: <b>+6 morale</b>."), "🤝"]; },
    halloween:() => { const m = r10(Math.max(80, lgWage()*0.15)); S.money += m; return [() => T(`🎃 <b>Halloween!</b> Mahalle çocukları kostümle kapını çaldı; sen de onlara şeker dağıttın. Komşulardan <b>${fmt(m)}</b> hediye çeki.`, `🎃 <b>Happy Halloween!</b> Kids in costumes came trick-or-treating. The neighbours sent you a <b>${fmt(m)}</b> gift card.`), "🎃"]; },
    thanks:()  => { S.morale = clamp(S.morale + 6, 5, 100); return [() => T("🦃 <b>Thanksgiving!</b> Takımla birlikte büyük bir sofrada toplandınız: <b>+6 moral</b>.", "🦃 <b>Happy Thanksgiving!</b> The team shared a big dinner together: <b>+6 morale</b>."), "🦃"]; },
    xmas:()    => { const m = r10(Math.max(120, lgWage()*0.3)); S.money += m; return [() => T(`🎄 <b>Mutlu Noeller!</b> Ağacın altında taraftarlardan bir hediye vardı: <b>${fmt(m)}</b>.`, `🎄 <b>Merry Christmas!</b> There was a gift from the fans under the tree: <b>${fmt(m)}</b>.`), "🎄"]; }};
  let greeting = false;
  function greet(){
    if(greeting) return; const v = holNow(); if(!v || window.BAYRAM_TEST !== undefined || !S) return;
    const key = v + "|" + S.season; S.bay = S.bay || []; if(S.bay.includes(key)) return;
    greeting = true; S.bay.push(key); if(S.bay.length > 12) S.bay = S.bay.slice(-12);
    try { const k = v.split(":")[0], [msg, ic] = GIFT[k]();   // msg: iki dilde de üretilebilen metin (haber dili değişince çevrilir)
      addNews(ic, () => msg().replace(/<b>|<\/b>/g, "")); save(); setTimeout(() => { try { toast(msg(), "good"); SFX.coin && SFX.coin(); } catch(e){} }, 700); }
    finally { greeting = false; }
  }
  const rc0 = window.renderCareer;
  if(typeof rc0 === "function") window.renderCareer = function(){ const r = rc0.apply(this, arguments); try { if(!(M && (M.live || M.inScene))) greet(); } catch(e){ window.__byErr = String(e && e.stack || e); } return r; };
  window.BAYRAM = {holNow, days, thanks, NM, RAM, KUR};
})();
