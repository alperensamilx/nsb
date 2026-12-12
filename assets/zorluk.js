/* zorluk.js — 12 Ara 2026 (kullanıcı: "1. lige çıkan bir arkadaşım zorluk hâlâ aynı hep dedi, neler yapabiliriz" → "2 hariç diğerlerini yapalım")
   Üst liglerde gösterge yalnızca daralıp hızlanıyordu; beceri de aynı sürede yükselip bunu geri alıyordu, yapılan iş hiç değişmiyordu.
   Dört ek (hepsi yalnızca maçta; antrenman, serbest çalışma ve seçmeler etkilenmez):
   1) Lige özel savunma: 2. Lig'den itibaren İKİLİ SIKIŞTIRMA (şutta yardım savunması gelir, süre kısalır, şut biraz daha sapar);
      1. Lig'den itibaren BLOKÇU UZUN (sürüşte pota dibinde bekler: smaç yeşili daralır, yeşilin dışındaki turnikeyi sık sık bozar).
   3) BASKI ANI: son çeyrekte skor yakınsa (ve her son-saniye hamlesinde) gösterge hızlanır ve titrer; lig yükseldikçe daha güçlü ve daha sık.
   4) Yorgunluk: her hamlede birikir (üst ligde daha hızlı, düşük enerjiyle başlayınca baştan yüksek); şut sapmasını artırır, sürüş bölgesini daraltır.
      Canlı anlatım ekranında çubuğu görünür; yorulunca bir enerji içeceği içip toparlanabilirsin.
   5) Beceri telafisi: yeşil bölgenin beceriden gelen payı üst ligde kısılır (Amerika'da %30). */
(function(){
  "use strict";
  if(typeof setupScene !== "function" || typeof shotError !== "function" || typeof greenWidth !== "function") return;
  const T = (tr, en) => Lg(tr, en), D = () => { try { return lgDiff(); } catch(e){ return 0; } };
  const inMatch = () => !!(M && !M.drill && M.opp && !M.tut && !M.tryout);
  const st = document.createElement("style"); st.id = "zrCss";
  st.textContent = `#zrFat{display:flex;align-items:center;gap:8px;margin:5px 12px 0;padding:5px 9px;border-radius:11px;background:var(--panel,#141a52);box-shadow:inset 0 0 0 1px var(--edge,#2c3a8a);font:800 9.5px/1 var(--ui,sans-serif);letter-spacing:.5px;color:#c3ccf5}
  #zrFat i{flex:1;height:7px;border-radius:4px;background:#0b1038;overflow:hidden;display:block} #zrFat i u{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#2ee59d,#ffc83d 55%,#ff5a5f);transition:width .4s}
  #zrFat b{min-width:30px;text-align:right;color:#fff} #zrFat button{padding:5px 9px;border-radius:9px;background:#2b67ff;color:#fff;font:800 9.5px/1 var(--ui,sans-serif);box-shadow:0 2px 0 #0a1f70} #zrFat button:disabled{opacity:.4}
  #zrFat.hi b{color:#ff8a8f}`;
  document.head.appendChild(st);

  /* ---------- 5) beceri telafisi ---------- */
  const gw0 = greenWidth;
  window.greenWidth = function(){ const w = gw0.apply(this, arguments), d = D(); if(!d || !inMatch()) return w;
    try { const three = !!M.isThree, full = greenFor(three, rangeSkill()), base = greenFor(three, 0), sk = full > 0 ? clamp(1 - base/full, 0, 1) : 0; return w*(1 - sk*0.3*d); } catch(e){ return w; } };

  /* ---------- 4) yorgunluk ---------- */
  const fat = () => inMatch() ? clamp(M.zFat || 0, 0, 1) : 0;
  function fatTick(){ if(M.zFat == null){ M.zFat = clamp((100 - (M.energyStart ?? 100))/100*0.4, 0, .4); M.zCur = -1; }
    /* 13 Ara 2026 (kullanıcı: "yorgunluk maç içinde azalsın, efor 3'te oynamama rağmen artıyor, her eforda katsayısı olsun, fazla eforda fazla gitsin"):
       eskiden her hamlede eforla ilgisiz aynı pay ekleniyordu. Artık her efor düzeyinin katsayısı var (🐢 0,55 · 🏃 1 · 🔥 1,85); ekranda da yorgunluk değil
       azalan ENERJİ görünür. Enerji %25'in altına inince koç seni kenara alır (tiredCheck), dinlenip geri dönersin. */
    if(M.zCur !== M.cur){ if(M.zCur !== -1 || M.cur > 1) M.zFat = clamp(M.zFat + (0.034 + 0.03*D())*effK(), 0, 1); M.zCur = M.cur; fatUi(); } }
  const effK = () => { try { return [0.55, 1, 1.85][effortLv()] ?? 1; } catch(e){ return 1; } };
  const TIRED_AT = 0.75;
  function fatUi(){ const me = document.getElementById("lvMe"); if(!me || !M || !M.ev) return; let el = document.getElementById("zrFat");
    if(!el){ el = document.createElement("div"); el.id = "zrFat"; me.insertAdjacentElement("afterend", el); }
    const f = clamp(M.zFat || 0, 0, 1), n = (S.items && S.items.icecek) || 0, en = Math.round((1 - f)*100);
    el.className = en < 35 ? "hi" : ""; el.style.display = M.zFat == null ? "none" : "";
    const col = en >= 50 ? "#2ee59d" : en >= 25 ? "#ffc83d" : "#ff5a5f";
    el.innerHTML = `<span>${T("ENERJİ", "ENERGY")}</span><i><u style="width:${en}%;background:${col}"></u></i><b>%${en}</b>${n > 0 ? `<button data-zr="ic" ${f < .2 ? "disabled" : ""}>${T("İÇECEK", "DRINK")} ×${n}</button>` : ""}`; }
  /* koç yorulan oyuncuyu kenara alır (maçta en çok iki kez, son 2,5 dakikada değil); o aradaki hamleler gider, dinlenince (enerji %65) geri döner */
  function tiredCheck(){
    if(!inMatch() || !M.ev || !M.onCourt || M.over || M.zFat == null || M.zFat < TIRED_AT || M.gt > GAME - 150 || (M.zSubs || 0) >= 2) return;
    const rest = M.ev.slice(M.ei), lastT = Math.min(...rest.filter(e => e.k === "me" && e.last).map(e => e.t), GAME);
    const back = Math.min(M.gt + rnd(200, 320), lastT - 25); if(back < M.gt + 90) return;
    const drop = rest.filter(e => e.k === "me" && !e.last && e.t < back);
    M.ev = M.ev.filter(e => !drop.includes(e)); M.moments -= drop.length;
    M.earn = Math.max(0, (M.earn || 0) - drop.filter(e => e.src).length);
    M.onCourt = false; M.zSubs = (M.zSubs || 0) + 1;
    insertEv({k:"subin", t:back, again:true, tired:true});
    feed(T(`😮‍💨 <b>${M.meFull}</b> yorulmaya başladı. Koç onu dinlendirmek için kenara aldı.`, `😮‍💨 <b>${M.meFull}</b> is starting to tire. The coach takes him out for a breather.`), {cls:"me", ic:"🔁"});
    try { courtTag(T("YORULDUN · KENARDA DİNLEN", "TIRED · TAKE A BREATHER"), "var(--bad)", 1.6); if(!M.ff) SFX.whistle(); updMe(); } catch(e){}
    fatUi();
  }
  if(typeof coachCheck === "function"){ const cc0 = coachCheck; window.coachCheck = function(){ const r = cc0.apply(this, arguments); try { tiredCheck(); } catch(e){ window.__zrErr = String(e && e.stack || e); } return r; }; }
  if(typeof playEvent === "function"){ const pe0 = playEvent; window.playEvent = function(e){
    if(e && e.k === "subin" && e.tired && M){ M.onCourt = true; M.zFat = Math.min(M.zFat ?? 0, 0.35);
      feed(T(`<b>${M.meFull}</b> kenarda soluklandı, yeniden oyunda!`, `<b>${M.meFull}</b> got a breather and is back in!`), {cls:"me", ic:"🔁"});
      try { courtTag(T("OYUNA DÖNÜYORSUN!", "BACK IN!"), "var(--gold)", 1.5); updMe(); SFX.whistle(); } catch(err){} fatUi(); return 1.8; }
    return pe0.apply(this, arguments); }; }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest('[data-zr="ic"]'); if(!b || !M || M.zFat == null) return;
    if(!(S.items.icecek > 0) || M.zFat < .2) return; S.items.icecek--; M.zFat = Math.max(0, M.zFat - 0.45); try { save(); } catch(_){}
    try { SFX.rest && SFX.rest(); toast(T("🥤 Toparlandın: yorgunluk azaldı", "🥤 Refreshed: fatigue down"), "good"); } catch(_){} fatUi(); });
  if(typeof updMe === "function"){ const um = updMe; window.updMe = function(){ const r = um.apply(this, arguments); try { fatUi(); } catch(e){} return r; }; }

  const se0 = shotError;
  window.shotError = function(){ let e = se0.apply(this, arguments); if(!inMatch()) return e;
    e *= 1 + fat()*0.6; if(M.zHelp) e *= 1.12; return e; };

  /* ---------- 3) baskı anı: gösterge titrer ---------- */
  const wob = v => { const a = M && M.zPr; if(!a) return v; const t = performance.now()/1000; return clamp(v + Math.sin(t*29)*a + Math.sin(t*47 + 1.3)*a*.5, 0, 1); };
  if(typeof meterValue === "function"){ const mv = meterValue; window.meterValue = function(){ return wob(mv.apply(this, arguments)); }; }
  if(typeof driveMarker === "function"){ const dm = driveMarker; window.driveMarker = function(){ return wob(dm.apply(this, arguments)); }; }

  /* ---------- 1) blokçu uzun: sürüş bölgeleri ve sonuç ---------- */
  if(typeof driveZones === "function"){ const dz = driveZones; window.driveZones = function(){ const z = dz.apply(this, arguments); if(!inMatch() || M.type === "defend") return z;
    const k = (M.zBig ? .8 : 1)*(1 - fat()*0.3); if(k >= 1) return z; const c = (z.g0 + z.g1)/2, g = (z.g1 - z.g0)/2*k, y = (z.g0 - z.y0)*k; return {g0:c - g, g1:c + g, y0:c - g - y, y1:c + g + y}; }; }
  if(typeof driveTap === "function"){ const dt0 = driveTap; window.driveTap = function(){ const r = dt0.apply(this, arguments);
    try { if(inMatch() && M.zBig && M.driveResult === "layupGood" && Math.random() < 0.3 + 0.3*D()){ M.driveResult = Math.random() < .55 ? "blocked" : "layupMiss"; M.zBigHit = true; } } catch(e){} return r; }; }
  if(typeof update === "function"){ const up0 = update; window.update = function(){ const r = up0.apply(this, arguments);
    try { const b = M && M.zBig; if(b) b.jump = M.phase === "driveAnim" ? Math.sin(clamp(M.t/0.55, 0, 1)*Math.PI)*42 : 0; } catch(e){} return r; }; }

  /* ---------- sahne kurulurken: hangi ekler devrede ---------- */
  const ss0 = setupScene;
  window.setupScene = function(cfg){ const r = ss0.apply(this, arguments);
    try { M.zHelp = false; M.zBig = null; M.zBigHit = false; M.zPr = 0; if(!inMatch()) return r;
      const d = D(), msg = []; cfg = cfg || {}; fatTick();
      /* baskı anı */
      const close = M.mo && (M.mo.clutch || (d > 0 && M.gt > GAME*0.72 && Math.abs(M.us - M.them) <= 3 + 5*d));
      if(close && d > 0 && M.type !== "passdrill"){ M.zPr = 0.012 + 0.028*d;   /* 12 Ara 2026 (kullanıcı: "şu an hepsi aynı hızda olsun bütün hareketlerde"): baskı anında gösterge artık hızlanmaz */ msg.push([T("BASKI ANI!", "PRESSURE!"), "#ff5a5f"]); }
      /* ikili sıkıştırma */
      if(d >= 0.3 && M.type === "shot" && !M.fast && !M.heave && !cfg.open && !cfg.solo && M.defs.length === 1 && Math.random() < 0.2 + 0.3*d){
        M.zHelp = true; M.shotClock = M.clock0 = Math.min(M.shotClock, 3.7 - d*0.9);
        const h = {x:M.player.x - 44, us:false, n:jn(false, 3), y:FLOOR - 10, jump:0}; M.extras = (M.extras || []).concat([h]);
        msg.push([T("İKİLİ SIKIŞTIRMA! Çabuk at", "DOUBLE TEAM! Shoot fast"), "#ffc83d"]); }
      /* blokçu uzun */
      if(d >= 0.5 && M.type === "drive" && !M.alley && Math.random() < 0.35 + 0.3*d){
        M.zBig = {x:RIM_F - 34, us:false, n:jn(false, 4), y:FLOOR - 10, jump:0}; M.extras = (M.extras || []).concat([M.zBig]);
        msg.push([T("BLOKÇU POTADA! Tam yeşilde bas", "SHOT BLOCKER! Hit full green"), "#ffc83d"]); }
      if(msg.length) setTimeout(() => { try { if(M && inMatch()) banner(msg[0][0], msg[0][1]); } catch(e){} }, 350);
    } catch(e){ window.__zrErr = String(e && e.stack || e); }
    return r; };
  window.ZR = {fat, fatUi};
})();
