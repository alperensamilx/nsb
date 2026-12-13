/* yenile.js — 12 Ara 2026 (kullanıcı: "sahada tadilat yaptıkça onu görsün oyuncular, yenilenme animasyonu olsun; evde de aynı şekilde,
   satın aldığı şey animasyonla değişsin")
   Yaşam › Mahalle'deki canlı saha ve Yaşam › Evim'deki ev sahnesi, bir şey alınınca eski görüntüden yenisine canlandırmayla geçer:
   tadilat şeridi ve toz → soldan sağa parlayan süpürme → ışık patlaması, yıldızlar ve "YENİLENDİ" yazısı.
   Ayrıca tadilattan sonra sokak sahasına ilk çıkışta yeniliğin adı sahnede yazar. yasam.js'ten sonra yüklenir. */
(function(){
  "use strict";
  if(!window.YZ || typeof renderShop !== "function" || typeof COURT_UP === "undefined") return;
  const T = (tr, en) => Lg(tr, en), DUR = 2.9;
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k*k*(3 - 2*k), rnd = (a, b) => a + Math.random()*(b - a);

  let live = null;
  /* host: .yz-hero · el: içindeki resim ya da tuval · drawOld(g, w, h): eski görüntüyü çizer · done: bitince çağrılır */
  function reveal(host, el, drawOld, title, sub, done){
    const old = host.querySelector(".yn-fx"); if(old) old.remove();
    const cv = document.createElement("canvas"), dpr = Math.min(2, window.devicePixelRatio || 1), w = el.clientWidth || 360, h = el.clientHeight || 200;
    cv.className = "yn-fx"; cv.width = Math.round(w*dpr); cv.height = Math.round(h*dpr);
    cv.style.cssText = `position:absolute;left:${el.offsetLeft}px;top:${el.offsetTop}px;width:${w}px;height:${h}px;z-index:3;pointer-events:none`;
    host.appendChild(cv); live = {cv, sel:el.id ? "#" + el.id : "#vLife .yz-hero > img.yz-sc", until:performance.now() + DUR*1000};
    try{ host.scrollIntoView({block:"start", behavior:"smooth"}); }catch(e){}
    const g = cv.getContext("2d"), P = [], t0 = performance.now(); let last = t0, burst = false, sparkAcc = 0;
    const star = (x, y, r, a) => { g.beginPath(); for(let i = 0; i < 10; i++){ const rr = i % 2 ? r*0.45 : r, an = a + i*Math.PI/5; g.lineTo(x + Math.cos(an)*rr, y + Math.sin(an)*rr); } g.closePath(); g.fill(); };
    const tape = (y, off, rot) => { g.save(); g.translate(w/2, y); g.rotate(rot); const tw = w*1.5, th = Math.max(13, h*0.085);
      g.fillStyle = "#ffc83d"; g.fillRect(-tw/2, -th/2, tw, th); g.save(); g.beginPath(); g.rect(-tw/2, -th/2, tw, th); g.clip(); g.fillStyle = "#17181f";
      for(let x = -tw/2 - th*2 + (off % (th*2)); x < tw/2 + th*2; x += th*2){ g.beginPath(); g.moveTo(x, th/2); g.lineTo(x + th, th/2); g.lineTo(x + th*2, -th/2); g.lineTo(x + th, -th/2); g.closePath(); g.fill(); }
      g.restore(); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(-tw/2, th/2 - 2, tw, 2); g.restore(); };
    function frame(now){
      if(!cv.isConnected){ if((now - t0)/1000 < DUR) requestAnimationFrame(frame); else if(done) try{ done(); }catch(e){} return; }   // ekran yeniden çizildiyse check() tuvali geri takar
      const t = (now - t0)/1000, dt = Math.min(0.05, (now - last)/1000); last = now;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const wipe = ease((t - 0.55)/1.05), wx = w*wipe;
      // eski görüntü: süpürme çizgisinin sağında kalır
      if(wipe < 1){ g.save(); const sh = t < 0.55 ? Math.sin(t*46)*1.6*(t/0.55) : 0; g.beginPath(); g.rect(wx, 0, w - wx, h); g.clip(); g.translate(sh, 0); try{ drawOld(g, w, h); }catch(e){} g.fillStyle = `rgba(8,10,34,${0.28*Math.min(1, t/0.4)})`; g.fillRect(-4, 0, w + 8, h); g.restore(); }
      // tadilat şeridi (eski görüntünün üstünde, süpürmeyle birlikte silinir)
      if(wipe < 1){ const k = ease(t/0.4); g.save(); g.beginPath(); g.rect(wx, 0, w - wx, h); g.clip(); g.globalAlpha = k;
        tape(h*0.2 - (1 - k)*h*0.4, t*40, -0.13); tape(h*0.82 + (1 - k)*h*0.4, -t*40, -0.13); g.globalAlpha = 1; g.restore(); }
      // toz
      if(t < 1.5 && Math.random() < 0.7) P.push({k:"d", x:rnd(Math.max(wx, 0), w), y:h - rnd(0, h*0.25), vx:rnd(-12, 12), vy:rnd(-40, -12), r:rnd(5, 13), t:0, life:rnd(0.6, 1.1)});
      // süpürme çizgisi
      if(wipe > 0 && wipe < 1){ const gr = g.createLinearGradient(wx - 46, 0, wx + 8, 0); gr.addColorStop(0, "rgba(255,230,140,0)"); gr.addColorStop(0.8, "rgba(255,236,170,.55)"); gr.addColorStop(1, "rgba(255,255,255,.95)");
        g.fillStyle = gr; g.fillRect(wx - 46, 0, 54, h); g.fillStyle = "#fff"; g.fillRect(wx - 1.5, 0, 3, h);
        sparkAcc += dt*70; while(sparkAcc > 1){ sparkAcc--; P.push({k:"s", x:wx + rnd(-4, 4), y:rnd(0, h), vx:rnd(-90, 30), vy:rnd(-60, 60), r:rnd(1.6, 4), t:0, life:rnd(0.35, 0.8), a:rnd(0, 6)}); } }
      // patlama
      if(t >= 1.6 && !burst){ burst = true; try{ buzz([20, 30, 40]); }catch(e){} try{ SFX.coin && SFX.coin(); }catch(e){}
        for(let i = 0; i < 46; i++){ const a = Math.random()*Math.PI*2, sp = rnd(60, 260); P.push({k:"s", x:w/2, y:h*0.46, vx:Math.cos(a)*sp, vy:Math.sin(a)*sp - 40, r:rnd(2.4, 6), t:0, life:rnd(0.6, 1.2), a:rnd(0, 6), c:i % 3 ? "#ffd76a" : "#ffffff"}); } }
      if(t >= 1.6 && t < 2.1){ g.fillStyle = `rgba(255,248,220,${0.55*(1 - (t - 1.6)/0.5)})`; g.fillRect(0, 0, w, h); }
      // parçacıklar
      for(let i = P.length - 1; i >= 0; i--){ const q = P[i]; q.t += dt; if(q.t >= q.life){ P.splice(i, 1); continue; } const u = q.t/q.life; q.x += q.vx*dt; q.y += q.vy*dt;
        if(q.k === "d"){ g.fillStyle = `rgba(226,214,196,${0.42*(1 - u)})`; g.beginPath(); g.arc(q.x, q.y, q.r*(0.7 + u*0.9), 0, 7); g.fill(); }
        else { q.vy += 120*dt; g.globalAlpha = 1 - u; g.fillStyle = q.c || "#fff3b0"; star(q.x, q.y, q.r*(1 - u*0.4), q.a + q.t*5); g.globalAlpha = 1; } }
      // yazı
      if(t >= 1.6){ const k = Math.min(1, (t - 1.6)/0.28), sc = 0.4 + 0.6*(1 + 0.35*Math.sin(k*Math.PI))*k, al = t > DUR - 0.45 ? Math.max(0, (DUR - t)/0.45) : 1;
        g.save(); g.globalAlpha = al; g.translate(w/2, h*0.46); g.scale(sc, sc); g.textAlign = "center"; g.textBaseline = "middle";
        const fam = getComputedStyle(document.documentElement).getPropertyValue("--display").trim() || "system-ui", f1 = Math.round(Math.min(34, w*0.1)), f2 = Math.round(Math.min(17, w*0.05));
        g.font = `800 italic ${f1}px ${fam}`; g.lineJoin = "round"; g.lineWidth = 7; g.strokeStyle = "#141b3c"; g.strokeText(title, 0, -f2*0.7); g.fillStyle = "#ffc83d"; g.fillText(title, 0, -f2*0.7);
        if(sub){ g.font = `800 ${f2}px ${fam}`; const tw = g.measureText(sub).width + 22; g.fillStyle = "#141b3c"; g.beginPath(); g.roundRect(-tw/2, f1*0.42, tw, f2*1.7, f2*0.5); g.fill(); g.fillStyle = "#fff"; g.fillText(sub, 0, f1*0.42 + f2*0.88); }
        g.restore(); }
      if(t < DUR) requestAnimationFrame(frame); else { cv.remove(); if(done) try{ done(); }catch(e){} }
    }
    requestAnimationFrame(frame);
  }

  /* ---------- neyin değiştiğini izle ---------- */
  const CARS = ["g_gece", "g_buzul", "g_yildirim", "g_kum", "hiper", "suv", "sporaraba", "araba"];
  const nmOf = id => { const it = SHOP.find(x => x.id === id); return it ? it.nm : ""; };
  const homeState = () => ({lv:window.VL && VL.on() ? VL.lv() : homeLv(), tier:owns("villa") ? "villa" : owns("buyukev") ? "buyukev" : owns("ev") ? "ev" : "", cars:CARS.filter(owns).slice(0, 2)});
  let who = null, hs = null, hImg = null, cLv = null, after = null;
  function check(){
    if(!S) return; if(S !== who){ who = S; hs = null; hImg = null; cLv = null; }
    if(live && !live.cv.isConnected && performance.now() < live.until){ const el = document.querySelector(live.sel); if(el && el.parentElement) el.parentElement.appendChild(live.cv); }
    const img = document.querySelector("#vLife .yz-hero > img.yz-sc");
    if(img){ const n = homeState(), key = s => s.lv + "|" + s.tier + "|" + s.cars.join("+");
      if(hs && key(hs) !== key(n) && hImg){ const o = hs, oldImg = hImg;
        const what = n.tier !== o.tier ? nmOf(n.tier) : n.lv > o.lv ? (n.tier === "villa" && window.VL ? VL.LIST : HOME_UP)[n.lv - 1].nm() : nmOf(n.cars.find(c => !o.cars.includes(c)) || n.cars[0]);
        const title = n.tier !== o.tier ? T("YENİ EVİN!", "YOUR NEW HOME!") : n.lv > o.lv ? T("YENİLENDİ!", "UPGRADED!") : T("GARAJDA!", "IN THE GARAGE!");
        reveal(img.parentElement, img, (g, w, h) => g.drawImage(oldImg, 0, 0, w, h), title, what); }
      hs = n; const keep = new Image(); keep.src = img.getAttribute("src"); hImg = keep; }
    const cv = document.getElementById("mahCv");
    if(cv){ const lv = courtLv();
      if(cLv != null && lv > cLv){ const oldLv = cLv, off = document.createElement("canvas"); off.width = cv.width; off.height = cv.height;
        try{ const lit = oldLv >= 4; scenePreview(off, {v:0, wx:"clear", lv:oldLv, fans:true, y0:126, full:true, hour:lit ? 20.1 : 18.6, tod:lit ? "night" : "evening", kids:true, dt:0.066}); }catch(e){}
        const fin = after; after = null;
        try{ if(window.__kids && __kids.party) __kids.party(7); }catch(e){}   // 12 Ara 2026: yenilenen sahada çocuklar zıplayıp sevinir (mahalle33.js)
        reveal(cv.parentElement, cv, (g, w, h) => g.drawImage(off, 0, 0, w, h), T("YENİLENDİ!", "RENOVATED!"), COURT_UP[lv - 1].nm(), fin); }
      else if(after){ const f = after; after = null; f(); }
      cLv = lv; }
    else if(after){ const f = after; after = null; f(); }
  }
  const rs = window.renderShop;
  window.renderShop = function(){ const r = rs.apply(this, arguments); try{ check(); }catch(e){ console.error("[yenile]", e); } return r; };

  /* Saha tadilatı: canlandırma bittikten sonra kısa bir bilgi yazısı çıkar; sahaya ilk çıkışta yeniliğin adı yazar.
     15 Ara 2026 (kullanıcı: "sahayı tadilat edince sahayı ziyaret et bildirimi gelmesin"): "SAHAYA GİT" düğmeli pencere artık açılmaz. */
  const cu = window.courtUp;
  if(typeof cu === "function") window.courtUp = function(){
    const lv0 = courtLv(), sm = window.showModal; let held = null, ran = false, shown = false;
    const open = () => { ran = true; if(held && !shown){ shown = true; const [ti, , tx, , op] = held; try{ toast(`${op && op.icon ? op.icon + " " : ""}<b>${ti}</b> · ${tx}`, "good"); }catch(e){} } };
    after = open;   // renderShop sırasında canlandırma başlarsa bitince, başlamazsa hemen çağrılır
    window.showModal = function(){ held = arguments; };
    try{ cu.apply(this, arguments); } finally { window.showModal = sm; }
    if(courtLv() > lv0){ S.courtNew = courtLv(); try{ save(); }catch(e){} }
    if(after === open){ after = null; open(); } else if(ran) open();
  };
  const hello = () => setTimeout(() => { try{
    if(!S || !S.courtNew || typeof M === "undefined" || !M || !M.street) return;
    const u = COURT_UP[S.courtNew - 1]; delete S.courtNew; save(); if(u && typeof banner === "function") banner(T(`YENİ: ${u.nm().toLocaleUpperCase("tr")}`, `NEW: ${u.nm().toUpperCase()}`), "#ffc83d"); }catch(e){} }, 700);
  ["startFree", "startMatch"].forEach(fn => { const o = window[fn]; if(typeof o === "function") window[fn] = function(){ const r = o.apply(this, arguments); hello(); return r; }; });

  window.YN = {reveal};
})();
