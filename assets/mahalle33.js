/* mahalle33.js — 12 Ara 2026 (kullanıcı: "mahallede top oynayan çocuklar çift pota oynasın, 3'e 3 oynasınlar; formaları aynı olmasa da olur")
   Mahalle Sahası önizlemesindeki 2'ye 2 yarı saha oyununun yerine tam sahada 3'e 3: her hücum bir potaya oynanır, top el değiştirince
   altı çocuk karşı potaya koşar. Oyun sabit tohumla üretilir (her hücum farklı: pas, sürüş ya da şut; girer ya da seker) ve bir hücumun
   bittiği yer sonrakinin başladığı yerdir. Formalar karışık renkte (mahalle maçı). index'teki drawKidsGame'in yerini alır. */
(function(){
  "use strict";
  if(typeof drawKidsGame !== "function" || typeof drawPerson !== "function" || typeof hrand !== "function") return;
  const MID = BASE_X - 14*CM*COURT_K, SLOT = 9.4, SC = 0.8;
  const KD = [   // 0-2 bir takım, 3-5 öbür takım; formalar bilerek ayrı ayrı
    {j:"#e85d4a", s:"#e0ac7e", sh:"#2a2d38"}, {j:"#ffd23f", s:"#8d5a3b", sh:"#3a3f55"}, {j:"#f08a2a", s:"#f1c9a5", sh:"#26306b"},
    {j:"#5b8dd9", s:"#d9a273", sh:"#26306b"}, {j:"#8ac926", s:"#6b4a2f", sh:"#2a2d38"}, {j:"#b678ff", s:"#e8b890", sh:"#1d2029"}];
  const K6 = [0, 1, 2, 3, 4, 5], team = k => k < 3 ? 0 : 1, ease = u => { u = clamp(u, 0, 1); return u*u*(3 - 2*u); };
  const cache = {};
  /* i. hücum: hücum yönünde (pota sağda) koordinatlarla kurulur; dir < 0 ise dünya koordinatı orta çizgiye göre aynalanır */
  function play(i){
    if(cache[i]) return cache[i];
    const r = n => hrand(i*19.7 + n*4.3 + 0.37), off = ((i % 2) + 2) % 2, dir = off === 0 ? 1 : -1;
    const O = K6.filter(k => team(k) === off), D = K6.filter(k => team(k) !== off);
    const prev = i > -40 ? null : null, rbPrev = Math.floor(hrand((i - 1)*19.7 + 8*4.3 + 0.37)*3) % 3;   // önceki hücumda topu alan savunmacı = şimdi topu getiren
    const h = O[rbPrev], order = [0, 1, 2].sort((a, b) => r(20 + a) - r(20 + b));
    const spots = [40 + r(1)*60, 150 + r(2)*45, 248 + r(3)*30], S = [];   // yarı sahaya yayılırlar: dışarıda, kanatta, pota dibinde
    O.forEach((k, n) => S[k] = spots[order[n]]); D.forEach((k, n) => S[k] = Math.min(S[O[n]] + 36, 320));
    const pass = r(4) < 0.55, sh = pass ? O.filter(k => k !== h)[r(5) < 0.5 ? 0 : 1] : h, dsh = D[O.indexOf(sh)];
    const drive = r(6) < 0.5, xs = drive ? 284 + r(7)*14 : clamp(S[sh] + 20 + r(7)*50, 110, 262), made = r(9) < (drive ? 0.68 : 0.5);
    const Q = S.slice(); Q[sh] = xs; Q[dsh] = Math.min(xs + (drive ? 22 : 30), 322);
    const rb = D[Math.floor(r(8)*3) % 3], cx = made ? 300 + r(10)*14 : clamp(262 - r(10)*70, 190, 300);
    const E = Q.slice(); E[rb] = cx;
    return cache[i] = {i, dir, O, D, h, S, Q, E, sh, dsh, pass, drive, xs, made, rb, cx, cross:r(11) < 0.5, lag:K6.map(k => r(30 + k)*0.16)};
  }
  const W = (p, x) => p.dir > 0 ? x : 2*MID - x;   // hücum koordinatı → dünya
  const T1 = 3.5, T2 = 4.15, T3 = 5.05, T4 = 5.32, T5 = 5.95, T6 = 6.5, T7 = 7.3;   // koşu, pas, sürüş, kalkış, yay, düşüş, toplama; sonrası çıkış
  let KB = null;
  window.drawKidsGame = function(t){
    const i = Math.floor(t/SLOT), u = t - i*SLOT, p = play(i), q = play(i - 1), d = p.dir;
    const P = K6.map(k => { const w = W(q, q.E[k]); return d > 0 ? w : 2*MID - w; });   // önceki bitiş yerleri, bu hücumun koordinatında
    const x = [], jm = [0, 0, 0, 0, 0, 0], run = [0, 0, 0, 0, 0, 0], hand = k => FLOOR - 66 - jm[k];
    const drib = (k, sp = 7) => [x[k] + 11, FLOOR - 14 - Math.abs(Math.sin(t*sp))*38];
    const hoopX = HOOP_CX, rimX = RIM_F + 3; let bx, by, fly = false;
    if(u < T1){ K6.forEach(k => { const e = ease((u - p.lag[k]*T1)/(T1*(0.84 - p.lag[k]*0.3))); x[k] = lerp(P[k], p.S[k], e); run[k] = e > 0.02 && e < 0.98 ? 1 : 0; }); [bx, by] = drib(p.h, 9); }
    else if(u < T2){ K6.forEach(k => x[k] = p.S[k] + Math.sin(t*1.3 + k)*2); const e = (u - T1)/(T2 - T1);
      if(p.pass){ bx = lerp(x[p.h] + 11, x[p.sh] + 11, e); by = lerp(hand(p.h), hand(p.sh), e) - Math.sin(e*Math.PI)*20; } else [bx, by] = drib(p.h); }
    else if(u < T3){ const e = ease((u - T2)/(T3 - T2)); K6.forEach(k => x[k] = p.S[k] + Math.sin(t*1.3 + k)*3);
      x[p.sh] = lerp(p.S[p.sh], p.xs, e); x[p.dsh] = lerp(p.S[p.dsh], p.Q[p.dsh], ease((u - T2)/(T3 - T2) - 0.08)); run[p.sh] = run[p.dsh] = 1;
      [bx, by] = drib(p.sh, p.cross ? 9 : 7); if(p.cross && Math.sin(t*4.5) > 0.6) bx -= 16; }
    else { K6.forEach(k => x[k] = p.Q[k]); const J = p.drive ? 30 : 22;
      if(u < T4){ const e = (u - T3)/(T4 - T3); jm[p.sh] = Math.sin(e*Math.PI/2)*J; jm[p.dsh] = Math.sin(e*Math.PI/2)*16; bx = x[p.sh] + 9; by = FLOOR - 86 - jm[p.sh]; }
      else if(u < T5){ const e = (u - T4)/(T5 - T4), x0 = p.Q[p.sh] + 9, y0 = FLOOR - 86 - J; fly = true;
        jm[p.sh] = Math.max(0, Math.cos(e*Math.PI/2))*J; jm[p.dsh] = Math.max(0, 1 - e*2)*16;
        bx = lerp(x0, p.made ? hoopX : rimX, e); by = lerp(y0, RIM_Y - 5, e) - Math.sin(e*Math.PI)*(p.drive ? 46 : 112); }
      else if(u < T6){ const e = (u - T5)/(T6 - T5); fly = true;
        if(p.made){ bx = hoopX - e*10; by = RIM_Y - 5 + e*e*(FLOOR - 18 - RIM_Y); if(e < 0.7) p.O.forEach(k => jm[k] = Math.sin(e/0.7*Math.PI)*9); }   // fileden düşer; sevinç
        else { bx = lerp(rimX, p.cx + 6, e); by = lerp(RIM_Y - 5, FLOOR - 70, e) - Math.sin(e*Math.PI)*46; }   // çemberden seker
        x[p.rb] = lerp(p.Q[p.rb], p.cx, ease(e*0.6)); }
      else if(u < T7){ const e = (u - T6)/(T7 - T6); x[p.rb] = lerp(lerp(p.Q[p.rb], p.cx, ease(0.6)), p.cx, ease(e));
        if(p.made){ bx = lerp(hoopX - 10, p.cx + 11, e); by = FLOOR - 14 - Math.abs(Math.sin(e*Math.PI*2))*22*(1 - e); }
        else { bx = lerp(p.cx + 6, p.cx + 11, e); by = lerp(FLOOR - 70, hand(p.rb), e); jm[p.rb] = Math.sin(e*Math.PI)*12; } }
      else { K6.forEach(k => x[k] = p.E[k] + Math.sin(t*1.1 + k*1.7)*2); bx = x[p.rb] - 11; by = FLOOR - 14 - Math.abs(Math.sin(t*6))*38; }   // top artık öbür takımda: dönüp karşı potaya çıkacak
    }
    const wx = K6.map(k => W(p, x[k]));
    K6.slice().sort((a, b) => wx[a] - wx[b]).forEach(k => { const K = KD[k], offn = p.O.includes(k), turned = u >= T7 || (u < T1 && false);
      /* yüz: hücum eden potaya, savunan hücumcuya bakar; çıkışta (T7 sonrası) herkes karşı potaya döner */
      let face = offn ? d : -d; if(turned) face = -d; if(u < T1) face = d;
      const bob = run[k] ? Math.abs(Math.sin(t*11 + k))*5 : 0;
      ctx.save(); ctx.translate(wx[k], FLOOR); ctx.scale(SC*face, SC); ctx.translate(-wx[k], -FLOOR);
      drawPerson(wx[k], FLOOR - (jm[k] + bob)/SC, K.j, K.s, "mate", "", K.sh); ctx.restore(); });
    let wbx = d > 0 ? bx : 2*MID - bx;
    if(!fly && KB && t - KB.t > 0 && t - KB.t < 0.15){ const dx = wbx - KB.x, dy = by - KB.y, dd = Math.hypot(dx, dy), mx = 900*(t - KB.t); if(dd > mx){ wbx = KB.x + dx/dd*mx; by = KB.y + dy/dd*mx; } }
    KB = {t, x:wbx, y:by};
    drawBall({x:wbx, y:by, ang:t*3*d});
  };
})();
