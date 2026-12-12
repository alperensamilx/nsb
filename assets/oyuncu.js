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
    if(mine){ c.beginPath(); c.arc(hx, hy - 4, 10, Math.PI, 0); c.fill(); }
    else if(st === 0 || st === 5){ c.beginPath(); c.arc(hx, hy - 4, 10, Math.PI, 0); c.fill(); c.beginPath(); c.moveTo(hx - dir*10, hy - 4); c.quadraticCurveTo(hx - dir*10.6, hy + 2.6, hx - dir*7.4, hy + 5.4); c.quadraticCurveTo(hx - dir*6.6, hy + .4, hx - dir*4.6, hy - 4); c.closePath(); c.fill();   // kısa: tepe ve ense
      c.beginPath(); c.moveTo(hx + dir*10, hy - 4); c.quadraticCurveTo(hx + dir*8.4, hy - 5.6, hx + dir*4, hy - 5.2); c.lineTo(hx + dir*4, hy - 4); c.closePath(); c.fill();   // alın çizgisi
      if(st === 5){ c.fillStyle = "rgba(255,255,255,.14)"; c.fillRect(hx - 9, hy - 6.4, 18, 1.1); } }
    /* 12 Ara 2026 (kullanıcı: "diğer oyuncuların saçları vs. az düzgün olsun, çok garip bazıları"): topak topak afro, yüksek kutu tepe ve enseden sarkan örgü kaldırıldı;
       yerlerine düzgün kesimler: dolgun yuvarlak saç, alçak ve köşesi yumuşak düz tepe, öne taranmış kısa saç. Hepsinde ense aynı temiz çizgi. */
    else { const nape = () => { c.beginPath(); c.moveTo(hx - dir*10, hy - 4); c.quadraticCurveTo(hx - dir*10.6, hy + 2.2, hx - dir*7.6, hy + 4.6); c.quadraticCurveTo(hx - dir*6.8, hy + .2, hx - dir*4.8, hy - 4); c.closePath(); c.fill(); };
      if(st === 1){ c.beginPath(); c.moveTo(hx - 10.4, hy - 3.6); c.bezierCurveTo(hx - 13.2, hy - 12, hx - 7, hy - 17.4, hx, hy - 17.2); c.bezierCurveTo(hx + 7, hy - 17.4, hx + 13.2, hy - 12, hx + 10.4, hy - 3.6); c.arc(hx, hy - 4, 10, 0, Math.PI, true); c.fill(); nape(); }   // dolgun, yuvarlak
      else if(st === 2){ c.beginPath(); c.moveTo(hx - 10, hy - 3.6); c.lineTo(hx - 10, hy - 9.6); c.quadraticCurveTo(hx - 10, hy - 15, hx - 5.4, hy - 15); c.lineTo(hx + 5.4, hy - 15); c.quadraticCurveTo(hx + 10, hy - 15, hx + 10, hy - 9.6); c.lineTo(hx + 10, hy - 3.6); c.arc(hx, hy - 4, 10, 0, Math.PI, true); c.fill(); nape(); }   // alçak düz tepe
      else if(st === 3){ c.globalAlpha = .55; c.beginPath(); c.arc(hx, hy - 3.4, 10.1, Math.PI*1.04, -Math.PI*.04); c.fill(); c.globalAlpha = 1; }   // sıfır numara
      else { c.beginPath(); c.arc(hx, hy - 4, 10, Math.PI, 0); c.fill(); nape();   // öne taranmış kısa saç
        c.beginPath(); c.moveTo(hx - dir*6, hy - 13); c.quadraticCurveTo(hx + dir*4, hy - 17.4, hx + dir*11, hy - 9.4); c.quadraticCurveTo(hx + dir*9.4, hy - 4.6, hx + dir*4, hy - 5); c.quadraticCurveTo(hx - dir*2, hy - 8, hx - dir*6, hy - 13); c.closePath(); c.fill(); } }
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
    if(m > 3 || (m >= 0 && SHOES[m] && (SHOES[m].fx || SHOES[m].gem || SHOES[m].sig))) return OLD_SHOES.apply(this, arguments);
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
