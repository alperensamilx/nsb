/* mahalle33.js — 12 Ara 2026
   (kullanıcı: "mahallede top oynayan çocuklar çift pota oynasın, 3'e 3 oynasınlar; formaları aynı olmasa da olur")
   (kullanıcı: "çocukların oyun animasyonu daha gerçekçi olsun, sürekli aksın, paslaşsınlar, sayı atsınlar sürekli")
   Mahalle Sahası önizlemesinde tam sahada 3'e 3. Hazır senaryo yerine küçük bir oyun benzetimi: altı çocuğun her biri kendi hedefine koşar
   (hücumcu boş yere keser, savunmacı adamını tutar), top elden ele dolaşır, şut girer ya da seker, ribaunt alınır, sayıdan sonra top hemen
   oyuna sokulur ve oyun karşı potaya akar. Çocuklar sahanın derinliğine de yayılır (üst üste binmezler). index'teki drawKidsGame'in yerini alır. */
(function(){
  "use strict";
  if(typeof drawKidsGame !== "function" || typeof drawPerson !== "function" || typeof drawBall !== "function") return;
  const MID = BASE_X - 14*CM*COURT_K, SC = 0.8, DZ = 13, XR = BASE_X - 14, XL = 2*MID - XR;
  const KD = [   // 0-2 bir takım, 3-5 öbür takım; formalar bilerek ayrı ayrı (mahalle maçı)
    {j:"#e85d4a", s:"#e0ac7e", sh:"#2a2d38"}, {j:"#ffd23f", s:"#8d5a3b", sh:"#3a3f55"}, {j:"#f08a2a", s:"#f1c9a5", sh:"#26306b"},
    {j:"#5b8dd9", s:"#d9a273", sh:"#26306b"}, {j:"#8ac926", s:"#6b4a2f", sh:"#2a2d38"}, {j:"#b678ff", s:"#e8b890", sh:"#1d2029"}];
  const K6 = [0, 1, 2, 3, 4, 5], team = k => k < 3 ? 0 : 1, man = k => k < 3 ? k + 3 : k - 3;
  const hoopX = tm => tm === 0 ? HOOP_CX : 2*MID - HOOP_CX, dirOf = tm => tm === 0 ? 1 : -1;
  const A = (tm, x) => (hoopX(tm) - x)*dirOf(tm), X = (tm, a) => hoopX(tm) - dirOf(tm)*a;   // a: hücum edilen potaya uzaklık
  let seed = (Date.now() ^ Math.floor(Math.random()*1e9)) | 0;   // 15 Ara 2026: her açılışta başka bir maç (döngü belli olmasın)
  const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let v = Math.imul(seed ^ seed >>> 15, 1 | seed); v = v + Math.imul(v ^ v >>> 7, 61 | v) ^ v; return ((v ^ v >>> 14) >>> 0)/4294967296; };
  const SPOTS = [[248, 0], [212, .8], [212, -.8], [150, .95], [150, -.95], [96, .55], [96, -.55], [58, 1], [58, -1], [168, .1]];   // tepe, kanatlar, köşeler, pota dibi
  const P = K6.map(k => ({k, tm:team(k), x:MID + (k < 3 ? -40 - k*70 : 60 + (k - 3)*70), z:[0, .8, -.8, .2, .9, -.7][k], vx:0, tx:0, tz:0, jump:0, jv:0, face:k < 3 ? 1 : -1, spot:k % 3, cut:0, ft:0, cheer:0, up:false}));
  const G = {time:0, off:0, holder:0, st:"play", clock:0, next:.5, passes:2, drive:false, rel:0, lay:false, claim:null, land:null, netT:0, drb:0, fly:null, score:[0, 0], n:{pass:0, shot:0, steal:0, reb:0},
    ball:{x:P[0].x, y:FLOOR - 40, z:0}, gat:0, side:1, xs:1, xoT:2, nh:[0, 0], ns:[0, 0], nact:[0, 0]};
  const fy = p => FLOOR + p.z*DZ, sc = p => SC*(1 + p.z*0.05), grounded = p => p.jump <= 0 && p.jv <= 0;
  const hand = p => [p.x + p.face*10*sc(p), fy(p) - 74*sc(p) - p.jump];
  const mates = k => P.filter(q => q.tm === team(k) && q.k !== k);
  function newSpot(p){ const used = mates(p.k).map(q => q.spot), free = SPOTS.map((s, i) => i).filter(i => !used.includes(i) && i !== p.spot); p.spot = free[Math.floor(rnd()*free.length)]; p.cut = G.time + 1.1 + rnd()*1.7; }
  function setOff(tm){ G.off = tm; G.clock = 0; G.next = .25 + rnd()*.3; G.passes = 1 + (rnd() < .55 ? 1 : 0); G.drive = false; P.forEach(p => { p.up = false; if(p.tm === tm) newSpot(p); }); }
  function pass(from, to, steal){ const [x0, y0] = hand(from); G.holder = null; G.st = "pass"; from.ft = G.time + .28; G.n.pass++;
    if(steal){ to = P[man(to.k)]; G.n.steal++; }
    const d = Math.abs(to.x - x0); G.fly = {kind:"pass", to:to.k, t:0, dur:clamp(d/600, .22, .62), arc:d*0.07, x0, y0, z0:from.z}; }
  function shoot(p, lay){ G.st = "shot"; G.lay = lay; G.drive = false; G.gat = G.time + (lay ? .07 : .17); G.rel = Infinity; G.n.shot++;   // 15 Ara 2026: toplanma (top göğüste) → sıçrayış → tepede bırakış
  }
  /* 15 Ara 2026: şut çeşitleri. İsabet: file (temiz), çemberde zıplayıp giren, panodan giren. Kaçan: ön çember, arka çember (uzağa seker), çemberde dönüp çıkan. */
  function release(p){ const tm = G.off, hx = hoopX(tm), dir = dirOf(tm), lay = G.lay, made = rnd() < (lay ? .86 : .68), dist = Math.abs(hx - p.x), [x0, y0] = hand(p), r = rnd();
    G.holder = null; p.ft = G.time + .4;
    const way = made ? (lay ? (r < .35 ? "bank" : "swish") : r < .18 ? "bank" : r < .42 ? "rattle" : "swish") : (r < .45 ? "front" : r < .8 ? "back" : "out");
    const flo = !lay && dist < 150 && rnd() < .5;   // kısa mesafede yüksek yaylı floater
    let x1 = hx, y1 = RIM_Y - 5;
    if(way === "bank"){ x1 = hx + dir*(BOARD_X - HOOP_CX - 3); y1 = RIM_Y - 36; }
    else if(way === "rattle" || way === "front" || way === "out"){ x1 = hx - dir*(RIM_RX - 3); y1 = RIM_Y - 6; }
    else if(way === "back"){ x1 = hx + dir*(RIM_RX - 2); y1 = RIM_Y - 6; }
    G.fly = {kind:"shot", made, way, t:0, dur:lay ? .36 : clamp(.5 + dist/620, .55, .95) + (flo ? .12 : 0), arc:lay ? 22 : (flo ? 92 : 56) + dist*.2, x0, y0:y0 - 26*sc(p), z0:p.z, x1, y1, z1:0, by:p.k}; }
  const hitNet = (tm, k) => { G.nh[tm] = Math.max(G.nh[tm], k); G.ns[tm] = (rnd()*2 - 1)*k*.3; };
  const nearest = (tm, x) => P.filter(p => p.tm === tm).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
  function landed(){ const f = G.fly, b = G.ball; G.fly = null;
    if(f.kind === "pass"){ const to = P[f.to]; G.holder = to.k; G.st = "play"; if(to.tm !== G.off){ setOff(to.tm); G.passes = rnd() < .5 ? 0 : 1; } else G.next = G.clock + .5 + rnd()*.6; }
    else if(f.kind === "shot" && f.way !== "swish" && f.way !== "front" && !f.step){ const tm = G.off, hx = hoopX(tm), dir = dirOf(tm);   // çember ya da panoya değdi: bir ara uçuş daha
      if(f.way !== "bank") hitNet(tm, 45);
      const nx = f.way === "bank" || f.way === "rattle" ? hx : f.way === "back" ? hx - dir*(RIM_RX - 4) : hx + dir*(RIM_RX - 6), ny = f.way === "bank" ? RIM_Y - 5 : RIM_Y - 6;
      G.fly = {...f, step:1, way:f.made ? "swish" : "front", t:0, dur:f.way === "bank" ? .2 : .26, arc:f.way === "bank" ? 4 : 15, x0:b.x, y0:b.y, z0:0, x1:nx, y1:ny, z1:0}; G.fly.kind = "shot"; return; }
    else if(f.kind === "shot"){ const tm = G.off, hx = hoopX(tm), dir = dirOf(tm);
      if(f.made){ hitNet(tm, 150); P[f.by].hop = G.time + .45; const mt = mates(f.by).sort((a, c) => Math.abs(a.x - P[f.by].x) - Math.abs(c.x - P[f.by].x))[0]; if(mt){ mt.cheer = G.time + .8; if(grounded(mt) && rnd() < .6) mt.jv = 170; } G.score[tm]++; P[f.by].cheer = G.time + .9; G.st = "net"; G.netT = 0; b.x = hx - dir*3; b.z = 0; const c = nearest(1 - tm, hx); setOff(1 - tm); G.claim = c.k; G.land = {x:hx - dir*14, z:0}; }
      else { hitNet(tm, 35); const tmR = rnd() < .68 ? 1 - tm : tm, lx = X(tm, 44 + rnd()*85), lz = (rnd()*2 - 1)*.8, rb = nearest(tmR, lx); G.st = "reb"; G.claim = rb.k; G.land = {x:lx, z:lz}; G.n.reb++;
        G.fly = {kind:"reb", to:rb.k, t:0, dur:.6, arc:44, x0:b.x, y0:b.y, z0:0, x1:lx, y1:FLOOR + lz*DZ - 100*SC, z1:lz}; } }
    else { const rb = P[f.to]; G.holder = rb.k; G.claim = G.land = null; G.st = "play";
      if(rb.tm === G.off){ G.passes = 0; G.next = G.clock + .32; } else setOff(rb.tm); }   // hücum ribaundu: hemen tekrar şut
  }
  function decide(h){ const tm = G.off, a = A(tm, h.x), ms = mates(h.k);
    if(a > 275){ const ahead = ms.filter(q => A(tm, q.x) < a - 90); G.next = G.clock + .9;
      if(ahead.length && rnd() < .7) pass(h, ahead[Math.floor(rnd()*ahead.length)], false); return; }   // geçişte ileri pas
    if(G.passes > 0){ const fr = ms.filter(q => A(tm, q.x) < 300), to = (fr.length ? fr : ms)[Math.floor(rnd()*(fr.length || ms.length))]; G.passes--; pass(h, to, rnd() < .09); return; }
    if(a > 105 && rnd() < .5){ G.drive = true; G.next = G.clock + 2.2; h.tz = rnd() < .5 ? .3 : -.3; } else shoot(h, false);
  }
  /* 12 Ara 2026 (kullanıcı: "saha yenilendikçe çocuklar zıplayıp sevinsin"): kutlama sürerken oyun durur, altı çocuk sırayla zıplar (yenile.js başlatır) */
  function step(dt){ if(G.party > G.time){ G.time += dt; return; } G.time += dt; G.clock += dt; const tm = G.off, b = G.ball, h = G.holder != null ? P[G.holder] : null;
    /* kararlar */
    if(h && G.st === "play" && grounded(h)){ if(G.drive){ if(A(tm, h.x) < 62) shoot(h, true); else if(G.clock >= G.next) shoot(h, false); } else if(G.clock >= G.next) decide(h); }
    if(h && G.st === "shot" && G.gat && G.time >= G.gat){ G.gat = 0; if(grounded(h)) h.jv = G.lay ? 300 : 255; G.rel = G.time + (G.lay ? .2 : .24);
      const d = P[man(h.k)]; if(Math.abs(d.x - h.x) < 70 && grounded(d)){ d.jv = 225; d.up = true; } }
    if(h && G.st === "shot" && G.time >= G.rel) release(h);
    if(h && G.st === "play"){ if(G.time > G.xoT){ G.side = -G.side; G.xoT = G.time + 1.1 + rnd()*1.8; } } else { G.side = 1; G.xoT = G.time + 1 + rnd(); }
    G.xs += (G.side - G.xs)*Math.min(1, dt*11);
    P.forEach(p => { if(p.hop && G.time > p.hop){ p.hop = 0; if(grounded(p)) p.jv = 160; } });
    /* hedefler */
    P.forEach(p => { const mine = p.tm === tm; let v = 290;
      if(G.claim === p.k && G.land){ p.tx = G.land.x; p.tz = G.land.z; v = 310; }
      else if(mine){ const s = SPOTS[p.spot];
        if(h === p){ v = 255; if(G.st === "shot" && !G.lay){ p.tx = p.x + p.vx*.05; } else if(G.drive){ p.tx = X(tm, 36); } else if(A(tm, p.x) > 262){ p.tx = X(tm, 236); p.tz = s[1]*.6; } else { p.tx = X(tm, s[0]); p.tz = s[1]; } }
        else { if(G.time > p.cut && G.st !== "net") newSpot(p); const s2 = SPOTS[p.spot]; p.tx = X(tm, s2[0]); p.tz = s2[1]; } }
      else { const m = P[man(p.k)], am = A(tm, m.x), on = h === m; p.tx = X(tm, Math.max(14, Math.min(am - (on ? 24 : 34), 258))) + Math.sin(G.time*2.1 + p.k*1.9)*5; p.tz = clamp(m.z*.85 + (p.k % 3 - 1)*.12, -1, 1); }
      const want = clamp((p.tx - p.x)*4.5, -v, v); p.vx += (want - p.vx)*Math.min(1, dt*7); p.x = clamp(p.x + p.vx*dt, XL, XR);
      p.z += clamp((p.tz - p.z)*3, -1.7, 1.7)*dt;
      if(p.jv || p.jump > 0){ p.jump += p.jv*dt; p.jv -= 900*dt; if(p.jump <= 0){ p.jump = 0; p.jv = 0; p.up = false; } }
      /* yüz: koşarken gittiği yöne; dururken hücumcu potaya ya da topa, savunmacı adamına bakar */
      if(Math.abs(p.vx) > 45) p.face = Math.sign(p.vx);
      else if(h === p) p.face = dirOf(tm);
      else if(mine) p.face = Math.sign(b.x - p.x) || dirOf(tm);
      else p.face = Math.sign(P[man(p.k)].x - p.x) || -dirOf(tm);
    });
    if(h && G.st === "shot") h.face = dirOf(tm);
    /* top */
    if(G.fly){ const f = G.fly; f.t += dt; const u = Math.min(1, f.t/f.dur); let x1 = f.x1, y1 = f.y1, z1 = f.z1;
      if(f.kind === "pass"){ const to = P[f.to]; [x1, y1] = hand(to); z1 = to.z; }
      if(f.kind === "reb" && u > .55){ const rb = P[f.to]; if(grounded(rb) && Math.abs(rb.x - f.x1) < 40) rb.jv = 215; }
      b.x = lerp(f.x0, x1, u); b.y = lerp(f.y0, y1, u) - Math.sin(u*Math.PI)*f.arc; b.z = lerp(f.z0, z1, u);
      if(u >= 1) landed(); }
    else if(G.st === "net"){ G.netT += dt; const u = Math.min(1, G.netT/.42), fl = FLOOR - 11; b.y = u < 1 ? lerp(RIM_Y - 5, fl, u*u) : fl - Math.abs(Math.sin((G.netT - .42)*9))*26*Math.exp(-(G.netT - .42)*3.2);
      const c = P[G.claim]; if(G.netT > .5 && Math.abs(c.x - b.x) < 26){ G.holder = c.k; G.st = "play"; G.claim = G.land = null; G.clock = 0; G.next = .22; } }
    else if(h){ const s = sc(h); let bx, by;
      if(G.st === "shot"){ const g = G.gat > G.time; bx = h.x + h.face*(g ? 9 : 7)*s; by = fy(h) - (g ? 66 : 100)*s - h.jump; }
      else { G.drb += dt*(Math.abs(h.vx) > 45 ? 12.5 : 8.5); const lo = 1 - (1 - Math.abs(G.xs))*.55; bx = h.x + h.face*14*s*G.xs; by = fy(h) - 9 - Math.abs(Math.sin(G.drb))*44*s*lo; }
      const q = Math.min(1, dt*26); b.x += (bx - b.x)*q; b.y += (by - b.y)*q; b.z = h.z; }
  }
  function draw(){ const b = G.ball, h = G.holder != null ? P[G.holder] : null, f = G.fly;
    const list = P.map(p => ({z:p.z, p})); list.push({z:b.z + .02, ball:true}); list.sort((a, c) => a.z - c.z);
    list.forEach(e => {
      if(e.ball){ ctx.save(); ctx.translate(b.x, b.y); ctx.scale(.86, .86); ctx.translate(-b.x, -b.y); drawBall({x:b.x, y:b.y, ang:G.time*5*dirOf(G.off)}); ctx.restore(); return; }
      const p = e.p, K = KD[p.k], s = sc(p), y0 = fy(p), lx = p.x + (b.x - p.x)*p.face/s, ly = FLOOR + (b.y - y0)/s, air = p.jump > 2; let pose = null;
      if(h === p) pose = G.st === "shot" ? {k:"to", both:true, tx:lx, ty:ly} : {k:"dribble", tx:lx, ty:ly};
      else if(p.ft > G.time) pose = {k:"to", tx:p.x + 15, ty:FLOOR - 128 - p.jump/s};   // bilek takibi
      else if(f && f.to === p.k && f.t/f.dur > .45) pose = {k:"grab", tx:lx, ty:ly};   // gelen pasa ya da ribaunda uzanır
      else if(p.up && air) pose = {k:"up"};
      else if(p.cheer > G.time) pose = {k:"fist"};
      let hop = 0; if(G.party > G.time){ const u = (G.time*1.9 + p.k*.31) % 1; hop = Math.sin(Math.PI*Math.min(1, u/.62))*(20 + (p.k % 3)*5)*Math.min(1, (G.party - G.time)/.5); pose = {k:(Math.floor(G.time*1.9 + p.k*.31) + p.k) % 2 ? "cheer" : "up"}; }
      else if(h && p.tm !== G.off && man(p.k) === h.k && !air) pose = {k:"guard"};
      ctx.save(); ctx.translate(p.x, y0); ctx.scale(s*p.face, s); ctx.translate(-p.x, -FLOOR);
      drawPerson(p.x, FLOOR - (p.jump + hop)/s, K.j, K.s, "mate", "", K.sh, undefined, FLOOR, pose); ctx.restore(); });
  }
  let last = null;
  window.drawKidsGame = function(t){
    let dt = last == null ? 0 : t - last; last = t; if(dt < 0 || dt > .5) dt = .033;
    const n = Math.max(1, Math.ceil(dt/.02)); for(let i = 0; i < n && dt > 0; i++) step(dt/n);
    /* 15 Ara 2026 (kullanıcı: "basket atınca file hareket etsin"): her potanın filesi ayrı; top girince aşağı çekilip sallanır, çembere değince titrer.
       Yalnızca darbeden sonraki birkaç saniye hesaplanır (zayıf telefonda boşuna çalışmasın). */
    const NS = M && M.nets; if(NS && typeof netStep === "function" && dt > 0){ const keep = M.net;
      for(const i of [0, 1]){ if(!NS[i]) continue; if(G.nh[i]){ G.nact[i] = G.time + 3; } if(G.time > G.nact[i]) continue;
        M.net = NS[i]; if(G.nh[i]){ M.netHit = G.nh[i]; M.netSway = G.ns[i]; G.nh[i] = 0; } try{ netStep(Math.min(dt, .05)); }catch(e){} }
      M.net = keep; }
    draw();
  };
  window.__kids = {G, P, step, party:sec => { G.party = G.time + (sec || 6); }};
})();
