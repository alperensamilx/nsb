/* smac.js — 12 Ara 2026 (kullanıcı: "smaç türleri olsun, 360 falan, mağazada elmasla alınsın")
   Smaç türleri artık mağazadan elmasla açılır. "İki Elle Bomba" herkeste vardır; açık olan türlerden biri rastgele yapılır.
   Üç yeni tür: Çift Pompa, Ters Smaç, Bacak Arası. Bu dosya index'teki pickDunk / dunkAnim / dunkSlam işlevlerini sarar.
   Kayıt: S.dk = {own:[tür anahtarları], off:[kapatılanlar]} */
(function(){
  if(typeof DUNKS === "undefined" || typeof dunkAnim !== "function") return;
  const T = (tr, en) => (typeof Lg === "function" ? Lg(tr, en) : tr);
  const add = (k, tr, en) => { if(!DUNKS.find(d => d.k === k)) DUNKS.push({k, get nm(){ return T(tr, en); }}); };
  add("cift", "ÇİFT POMPA!", "DOUBLE PUMP!"); add("ters", "TERS SMAÇ!", "REVERSE JAM!"); add("bacak", "BACAK ARASI!", "BETWEEN THE LEGS!");
  add("otur", "HAVADA OTURUŞ!", "AIR SIT!");   // 13 Ara 2026 (kullanıcı, referans görselle: "Bu smaç türünü de ekleyelim"): havada oturur gibi toplanır, top iki bacağın altından geçer
  const LIST = [
    {k:"power",    gem:0,    nm:() => T("İki Elle Bomba", "Two-Hand Hammer"), ds:() => T("Başlangıç smacı", "Starter dunk")},
    {k:"tomahawk", gem:150,  nm:() => T("Tomahawk", "Tomahawk"),             ds:() => T("Tek elle, baş arkasından", "One hand, from behind the head")},
    {k:"cift",     gem:250,  nm:() => T("Çift Pompa", "Double Pump"),        ds:() => T("Havada topu indirip yeniden kaldırır", "Pumps the ball down and up in the air")},
    {k:"windmill", gem:0,    nm:() => T("Yel Değirmeni", "Windmill"),        ds:() => T("Başlangıç smacı · kol tam tur döner", "Starter dunk · full arm circle")},   // 12 Ara 2026 (kullanıcı: "default olarak yel değirmeni ve iki elle bomba açık olsun")
    {k:"ters",     gem:500,  nm:() => T("Ters Smaç", "Reverse"),             ds:() => T("Sırtı potaya dönük", "Back to the hoop")},
    {k:"spin",     gem:700,  nm:() => T("360", "360"),                       ds:() => T("Havada tam tur", "Full spin in the air")},
    {k:"bacak",    gem:1000, nm:() => T("Bacak Arası", "Between the Legs"),  ds:() => T("Top bacağın altından geçer", "Ball goes under the leg")},
    {k:"otur",     gem:1500, nm:() => T("Havada Oturuş", "Air Sit"),          ds:() => T("Havada oturur, top iki bacağın altından geçer", "Sits in the air, ball goes under both legs")},
  ];
  const st8 = () => { if(!S.dk || !Array.isArray(S.dk.own)) S.dk = {own:["power", "windmill"], off:[]}; if(!S.dk.own.includes("power")) S.dk.own.unshift("power"); if(!S.dk.own.includes("windmill")) S.dk.own.push("windmill"); S.dk.off = S.dk.off || []; return S.dk; };
  const pool = () => { const d = st8(); let p = DUNKS.filter(x => d.own.includes(x.k) && !d.off.includes(x.k)); if(!p.length) p = DUNKS.filter(x => x.k === "power"); return p; };

  window.pickDunk = function(){
    const p = pool(); let d; do d = p[Math.floor(Math.random()*p.length)]; while(p.length > 1 && d.k === window.pickDunk.last);
    window.pickDunk.last = d.k; return d;
  };

  /* Sıçrayış boyunca (k: 0→1) topun yeri ve oyuncunun duruşu. px: oyuncunun x'i, Y: ayak yüksekliği. Oyun ve mağaza önizlemesi ortak kullanır. */
  const sm = k => k*k*(3 - 2*k), L = (a, b, t) => a + (b - a)*t;
  function rise(st, k, px, Y){
    const s = sm(k), sx0 = px + 8, sy0 = Y - 88; let bx, by, pose;
    if(st === "windmill"){ const th = 0.15*Math.PI + s*1.05*Math.PI; bx = sx0 - 40*Math.sin(th); by = sy0 + 40*Math.cos(th); pose = {k:"to", tx:bx, ty:by, t2:[px + 10, Y - 128]}; }
    else if(st === "tomahawk"){ bx = L(px + 14, px - 16, s); by = L(Y - 96, Y - 132, s); pose = {k:"to", tx:bx, ty:by, t2:[px + 24, Y - 120]}; }
    else if(st === "cift"){   // yukarı → göğse indir → yeniden yukarı
      const u = k < 0.34 ? sm(k/0.34) : k < 0.66 ? 1 - sm((k - 0.34)/0.32) : sm((k - 0.66)/0.34);
      bx = L(px + 14, px + 2, s); by = k < 0.34 ? L(Y - 96, Y - 134, u) : L(Y - 84, Y - 134, u); pose = {k:"to", tx:bx, ty:by, both:true}; }
    else if(st === "ters"){   // gövde yarım tur döner, top başın üstünde
      const sx = Math.cos(s*Math.PI); bx = L(px + 14, px + 4, s); by = L(Y - 96, Y - 134, s);
      pose = {k:"to", tx:px + (bx - px)*(sx < 0 ? -1 : 1), ty:by, both:true, sx}; }
    else if(st === "bacak"){   // öndeki bacak kalkar, top altından geçip öbür ele gider
      const lift = Math.sin(Math.min(1, k/0.8)*Math.PI), legs = [[-5, -48, -9, -6], [5, -48, L(8, 27, lift), L(-4, -50, lift)]];
      if(k < 0.5){ const u = sm(k/0.5); bx = L(px + 14, px + 13, u); by = L(Y - 96, Y - 46, u); pose = {k:"to", tx:bx, ty:by, t2:[px + 4, Y - 52], legs}; }
      else { const u = sm((k - 0.5)/0.5); bx = L(px + 13, px - 6, u) - Math.sin(u*Math.PI)*10; by = L(Y - 46, Y - 134, u); pose = {k:"to", tx:bx, ty:by, both:true, legs}; } }
    else if(st === "otur"){   // dizler karna çekilir (havada oturuş), top önden iki bacağın altına iner, arkadan öbür ele geçer, sonra uzanıp basar
      const tk = k < 0.3 ? sm(k/0.3) : k < 0.68 ? 1 : 1 - sm((k - 0.68)/0.32)*0.8;   // toplanma miktarı
      const legs = [[-5, -48, L(-8, 13, tk), L(-4, -45, tk)], [5, -48, L(8, 25, tk), L(-4, -50, tk)]], rot = -0.11*tk;
      if(k < 0.3){ const u = sm(k/0.3); bx = L(px + 14, px + 31, u); by = L(Y - 96, Y - 43, u); pose = {k:"to", tx:bx, ty:by, t2:[px - 4, Y - 62], legs, rot}; }
      else if(k < 0.62){ const u = sm((k - 0.3)/0.32); bx = L(px + 31, px - 7, u); by = Y - 43 + Math.sin(u*Math.PI)*9; pose = {k:"to", tx:bx, ty:by, t2:[L(px - 4, px - 9, u), L(Y - 62, Y - 36, u)], legs, rot}; }
      else { const u = sm((k - 0.62)/0.38); bx = L(px - 7, px - 8, u) - Math.sin(u*Math.PI)*12; by = L(Y - 43, Y - 134, u); pose = {k:"to", tx:bx, ty:by, t2:[px + 14, L(Y - 70, Y - 122, u)], legs, rot}; } }
    else { bx = L(px + 14, px - 4, s); by = L(Y - 96, Y - 134, s); pose = {k:"to", tx:bx, ty:by, both:true, sx: st === "spin" ? Math.cos(s*Math.PI*2) : null}; }
    return {bx, by, pose};
  }
  function slamPose(st, px, Y, bx, by){
    if(st === "ters") return {k:"to", tx:px - (bx - px), ty:by, both:true, sx:-1};
    if(st === "windmill" || st === "tomahawk" || st === "bacak" || st === "otur") return {k:"to", tx:bx, ty:by, t2:[px + 12, Y - 126]};
    return {k:"to", tx:bx, ty:by, both:true};
  }

  const NEW = {cift:1, ters:1, bacak:1, otur:1}, anim0 = dunkAnim, slam0 = dunkSlam;
  window.dunkAnim = function(){
    const st = (M.dunkSt || DUNKS[3]).k;
    if(!NEW[st]) return anim0();
    const P = M.player, b = M.ball, t = M.t;
    if(P.x0d == null){ P.x0d = P.x; P.pose = null; }
    const x1 = RIM_F - 84, xA = RIM_F - 16;
    M.defs.forEach(d => d.x = lerp(d.x, P.x - 30, 0.04));
    if(t < DK.run){ const k = t/DK.run; P.x = lerp(P.x0d, x1, sm(k)); P.jump = 0;
      b.x = P.x + 16; b.y = FLOOR - 40 - Math.abs(Math.sin(k*Math.PI*3))*44; P.pose = {k:"to", tx:b.x, ty:b.y, t2:[P.x - 18, FLOOR - 70]}; return; }
    if(!P.tookOff){ P.tookOff = true; dustFx(P.x, FLOOR); SFX.bounce(0.4); }
    if(t < DK.run + DK.rise){ const k = (t - DK.run)/DK.rise;
      P.x = lerp(x1, xA, 1 - Math.pow(1 - k, 2)); P.jump = Math.pow(Math.sin(k*Math.PI/2), 0.75)*DK.jump;
      if(k > 0.55 && !P.slowed){ P.slowed = true; M.slow = 0.36; }
      const r = rise(st, k, P.x, FLOOR - P.jump); b.x = r.bx; b.y = r.by; P.pose = r.pose; P.slamFrom = [b.x, b.y]; return; }
    const k = Math.min(1, (t - DK.run - DK.rise)/DK.slam);
    P.x = xA; P.jump = DK.jump;
    b.x = lerp(P.slamFrom[0], HOOP_CX, k*k); b.y = lerp(P.slamFrom[1], RIM_Y - 6, k*k);
    P.pose = slamPose(st, P.x, FLOOR - P.jump, b.x, b.y);
    if(k >= 1) finishDrive();
  };
  window.dunkSlam = function(){ const k = (M.dunkSt || {}).k; slam0(); if(k === "ters" || k === "bacak" || k === "otur") try{ confetti(k === "otur" ? 110 : 70); }catch(e){} };

  /* ---------- mağaza: canlı önizleme ---------- */
  function paintOne(cv, now){
    const st = cv.dataset.dkc, g = cv.getContext("2d"), W = cv.width, k0 = W/165, old = ctx;
    const tt = ((now/1000) + (cv.dataset.ph ? +cv.dataset.ph : 0)) % 2.1, px = 64, Y = 158, hx = px + 34, hy = Y - 118;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, cv.height); g.setTransform(k0, 0, 0, k0, 0, 0);
    // pota
    g.fillStyle = "rgba(255,255,255,.16)"; g.fillRect(hx + 15, hy - 34, 5, 46); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 1.2; g.strokeRect(hx + 15.5, hy - 33.5, 4, 45);
    g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1; g.beginPath(); for(let i = 0; i < 5; i++){ g.moveTo(hx - 11 + i*5.5, hy + 1); g.lineTo(hx - 7 + i*3.6, hy + 16); } g.stroke();
    let bx, by, pose;
    if(tt < 1.15){ const r = rise(st, tt/1.15, px, Y); bx = r.bx; by = r.by; pose = r.pose; }
    else { const r = rise(st, 1, px, Y), k = Math.min(1, (tt - 1.15)/0.16); bx = L(r.bx, hx, k*k); by = L(r.by, hy - 4 + (tt > 1.31 ? Math.min(40, (tt - 1.31)*220) : 0), k*k); if(tt > 1.31) bx = hx;
      pose = slamPose(st, px, Y, Math.min(bx, hx), Math.min(by, hy - 4)); }
    const tc = typeof teamColors === "function" ? teamColors(S.team) : ["#2b6bff", "#fff"];
    const ball = () => { g.save(); g.translate(bx, by); try{ if(window.TOP) window.TOP.ballAt(g, typeof ballSkin === "function" ? ballSkin() : null, 9, now/1000, now/300); else { g.fillStyle = "#e8742a"; g.beginPath(); g.arc(0, 0, 9, 0, 7); g.fill(); } }catch(e){} g.restore(); };
    ctx = g;
    try{ if(tt > 1.31) ball(); drawPerson(px, Y, tc[0], S.skin, "pose", String(S.num), tc[1], S.acc, Y + 60, pose); if(tt <= 1.31) ball(); }
    catch(e){} finally { ctx = old; }
    g.strokeStyle = "#ff7a1a"; g.lineWidth = 2.6; g.lineCap = "round"; g.beginPath(); g.moveTo(hx - 12, hy); g.lineTo(hx + 15, hy); g.stroke();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  setInterval(() => { const l = document.querySelectorAll("canvas[data-dkc]"); if(!l.length || document.hidden) return; const now = performance.now(); l.forEach(cv => { try{ paintOne(cv, now); }catch(e){} }); }, 50);
  const thumb = (k, px, ph) => `<canvas class="dk-cv" data-dkc="${k}" data-ph="${ph || 0}" width="${px*2}" height="${px*2}" style="width:${px}px;height:${px}px"></canvas>`;

  window.showDunks = function(){
    let ask = null, foc = (window.pickDunk.last && LIST.find(q => q.k === window.pickDunk.last) ? window.pickDunk.last : "windmill"); const d = st8();
    /* 13 Ara 2026 (kullanıcı: "mağazada smaça tıklayınca en solda önizleme olsun"): solda büyük canlı önizleme, dokunulan smaç orada oynar */
    const big = () => { const x = LIST.find(q => q.k === foc) || LIST[0]; return `<div class="dk-big">${thumb(x.k, 150, 0)}<div><b>${x.nm()}</b><em>${x.ds()}</em><small>${T("Maçta da aynen böyle basılır.", "Looks exactly like this in a match.")}</small></div></div>`; };
    const html = () => `<div class="balls dk-list">${LIST.map((x, i) => { const own = d.own.includes(x.k), on = own && !d.off.includes(x.k);
      return `<button class="ballopt ${on ? "on" : ""} ${own ? "" : "lk gemb"} ${ask === x.k ? "ask" : ""}" data-dk="${x.k}">${thumb(x.k, 96, i*0.3)}<b>${x.nm()}</b><em>${x.ds()}</em><small>${own ? (on ? T("AÇIK", "ON") : T("KAPALI", "OFF")) : ask === x.k ? T(`ONAYLA · ${gemTx(x.gem)}`, `CONFIRM · ${gemTx(x.gem)}`) : gemTx(x.gem)}</small></button>`; }).join("")}</div>`;
    showSheet(`<h3>${T("SMAÇ TÜRLERİ", "DUNK STYLES")}</h3><div class="m-sub">${T("Elmasla açılır. Smaç bastığında açık olan türlerden biri rastgele yapılır; istemediğini dokunarak kapatabilirsin.", "Unlocked with gems. When you dunk, one of the styles that are on is picked at random; tap one to turn it off.")}</div><div id="dkbig">${big()}</div><div id="dksel">${html()}</div>`,
      [{t:T("KAPAT", "CLOSE"), cls:"ghost"}], {cls:"dolap", top:`<span class="tag yellow">${T("SMAÇ", "DUNK")}</span>`,
        onShow: box => { const el = box.querySelector("#dksel"); el.addEventListener("click", e => { const b = e.target.closest("[data-dk]"); if(!b) return; const x = LIST.find(q => q.k === b.dataset.dk);
          if(foc !== x.k){ foc = x.k; const bg = box.querySelector("#dkbig"); if(bg) bg.innerHTML = big(); if(d.own.includes(x.k)){ SFX.tap(); el.innerHTML = html(); return; } }   // sahip olunan smaçta ilk dokunuş yalnızca önizler, ikincisi açar/kapatır
          if(!d.own.includes(x.k)){
            if((S.gems || 0) < x.gem){ toast(T(`Yeterli elmasın yok (${gemTx(x.gem)} gerekiyor).`, `Not enough gems (${gemTx(x.gem)} needed).`), "bad"); closeModalNow(); showGemShop(); return; }
            if(ask !== x.k){ ask = x.k; SFX.tap(); el.innerHTML = html(); return; }
            gemSpend(x.gem); d.own.push(x.k); ask = null; SFX.buy(); toast(T(`${x.nm()} smacı senin!`, `${x.nm()} dunk unlocked!`), "good"); }
          else { const i = d.off.indexOf(x.k);
            if(i >= 0) d.off.splice(i, 1);
            else { if(d.own.filter(k => !d.off.includes(k)).length <= 1){ toast(T("En az bir smaç açık kalmalı.", "At least one dunk must stay on."), "bad"); return; } d.off.push(x.k); }
            SFX.tap(); }
          save(); el.innerHTML = html(); try{ renderShop(); }catch(_){} }); }});
  };
  document.addEventListener("click", e => { const b = e.target.closest("[data-dkopen]"); if(b){ try{ SFX.tap(); }catch(_){} window.showDunks(); } });

  const css = document.createElement("style");
  css.textContent = `.dk-cv{display:block;border-radius:10px;background:radial-gradient(circle at 50% 30%,rgba(120,140,255,.28),rgba(10,14,40,.5))}
  .dk-list .ballopt em{font:600 10.5px/1.2 var(--ui);font-style:normal;color:#b9c2ee;text-align:center;min-height:25px}
  .dk-list .ballopt:not(.on):not(.lk){opacity:.6}
  .dk-big{display:flex;align-items:center;gap:14px;margin:4px 0 12px;padding:10px;border-radius:14px;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12);text-align:left}
  .dk-big>div{display:flex;flex-direction:column;gap:5px;min-width:0}.dk-big b{font:800 19px/1.1 var(--display);font-style:italic;letter-spacing:.4px}
  .dk-big em{font:600 12.5px/1.3 var(--ui);font-style:normal;color:#b9c2ee}.dk-big small{font:700 10.5px/1.3 var(--ui);color:#ffc46a}`;
  document.head.appendChild(css);

  window.SMAC = {LIST, rise, thumb, own:() => st8().own.length};
  /* 12 Ara 2026 (kullanıcı: "karakterler oyuna 25 elmasla başlasın"): yeni kariyer 25 elmasla açılır */
  { const nc = window.newCareer; if(typeof nc === "function") window.newCareer = function(){ const s = nc.apply(this, arguments); try { s.gems = Math.max(s.gems || 0, 25); s.dk = {own:["power", "windmill"], off:[]}; } catch(e){} return s; }; }
})();
