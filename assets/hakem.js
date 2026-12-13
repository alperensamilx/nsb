/* hakem.js — 13 Ara 2026
   (kullanıcı: "Hakeme bu detayları ekleyelim": hakem işaretleri, ihlaller, faul türleri;
    "Koç bu taktiklerden bahsedebilir": oyun setleri; "Smaça giderken perde de yaptıralım takım arkadaşımıza, bazen de biz onlara yapalım,
    seçenek gelsin pas kısmında olsun, arkadaşına perdeye git gibi bir şey seçtirsin bize")

   ÖNCEDEN NE VARDI: hakem yalnızca maç sahnelerinde (antrenman, serbest çalışma, eğitimde yok) karşı yan çizginin dışında duruyordu; üçlükte iki kol yukarı,
   süre dolunca / top çalınınca düdük pozu. Düdük sesi: faul (şut %5, sürüş %13), süre dolması, koçun oyuncu değişikliği. İhlal yoktu, faul türü tekti.

   1) HAKEM İŞARETLERİ (drawPerson'a pose ile, kol hedefleri poseArms'ın yeni türlerinde; oyuncu.js değişmedi). Hakemin başının üstünde kısa etiket:
      2 sayı (bir kol yukarı-ileri), 3 sayı (iki kol yukarı, vardı), faul (yumruk yukarı), serbest atış sayısı (kol ileri, 1/2/3), adım (kollar önde döner),
      çift dribling (eller sırayla aşağı yukarı), 24 saniye (el omza), 3 saniye (kol yana), geri saha, top dışarı (kolla yön), hava atışı (iki kol yukarı),
      mola (T), blok faulü (eller belde), hücum faulü (yumruk avuca), sportmenlik dışı (yumruklar baş üstünde çapraz), teknik (T).
   2) İHLALLER (yalnızca maçta, seyrek):
      - 24 saniye: sahnede süre bitince (top çalınmadıysa) düdük, "24 SANİYE!" ve işaret; top rakibe (anlatım vardı).
      - Adım / çift dribling: sürüşte gösterge kırmızıdayken dokunursan %20 ihtimalle. Düdük, işaret, etiket, anlatım; top rakibe.
      - Hücum faulü (şarj): sürüşte önünde savunmacı yerini almışsa %7. Kişisel faul sayılır, top rakibe.
      - 3 saniye, geri saha, top dışarı, rakip adım: canlı anlatımda takım arkadaşı/rakip için ara sıra (maç başına en çok 3), top el değiştirir.
   3) FAUL TÜRLERİ: şut faulü (vardı), sürüşte blok faulü (vardı, artık adıyla ve işaretiyle), sportmenlik dışı (faulün %6'sı: serbest atışlardan sonra top yine bizde),
      teknik faul (çok seyrek, rakip kenara: arkadaşımız 1 serbest atış). Savunma sahnelerinde geçildiğinde (yanlış zamanlama) %22 faul yaparsın:
      rakip 2 serbest atış atar. Kişisel faullerin sayılır (anlatımda "3. faul"), 5. faulde oyundan çıkarsın; maç sonu istatistiğinde FAUL.
   4) KOÇ VE SETLER: maç sahnesi açılırken (yarı yarıya) koç sahneye uyan seti adıyla ve kısa açıklamasıyla söyler (anlatım + kısa bildirim):
      sürüş → izolasyon (perde geldiyse perdele-yuvarlan), hızlı hücum → hızlı hücum, alley-oop → lob, pas → ver-kaç / arkadan kesme, üçlük → elevator / horns,
      orta mesafe → horns. Maç başında, devre arasında ve molalarda da set konuşması.
   5) PERDE: (a) bize perde: sürüşlerin ~%28'inde bir arkadaş gelip savunmacına perde yapar ("PERDE!"); o sürüşte önündeki savunmacı yolu kapatmaz,
      bloklanma ihtimali yarıya iner. (b) biz perde yaparız: hücum anında PAS VER'in yanında "PERDEYE GİT" seçeneği. Topsuz olarak arkadaşının savunmacısına
      gidersin; üstteki çubukta yeşildeyken dokun: sağlam perde → arkadaş boş kalır (%78 sayı), bazen sana geri pas (yuvarlan) ve turnike;
      geç/erken dokunursan hareketli perde (%30 hücum faulü). Arkadaşın sayısında istatistiğe "perde asisti" yazılır, hamle başarılı sayılır. */
(function(){
  "use strict";
  if(window.HK || typeof setupScene !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  const inMatch = () => M && !M.drill && !M.tut && !M.tryout && !M.free && M.ev;
  const pick = a => a[Math.floor(Math.random()*a.length)];
  const nmUs = () => { const r = (M.ru || []).filter((p, i) => i !== M.meSlot); return (pick(r) || {}).nm || T("takım arkadaşı", "a teammate"); };
  const nmThem = () => ((M.rt || [])[rndi(0, Math.max(0, (M.rt || []).length - 1))] || {}).nm || T("rakip", "the opponent");

  /* ---------- 1) hakem işaretleri ---------- */
  const LAB = {sig2:"2", foul:T("FAUL", "FOUL"), travel:T("ADIM", "TRAVEL"), dbl:T("ÇİFT DRİBLİNG", "DOUBLE DRIBBLE"), clock24:"24", sec3:T("3 SANİYE", "3 SECONDS"),
    back:T("GERİ SAHA", "BACKCOURT"), out:T("DIŞARI", "OUT"), jump:T("HAVA ATIŞI", "JUMP BALL"), timeout:T("MOLA", "TIMEOUT"), block:T("BLOK FAULÜ", "BLOCKING"),
    charge:T("HÜCUM FAULÜ", "CHARGE"), uns:T("SPORTMENLİK DIŞI", "UNSPORTSMANLIKE"), tech:T("TEKNİK", "TECHNICAL")};
  function sig(k, lab, dur){ if(!M) return; M.refP = {k:"hk_" + k, lab:lab ?? LAB[k] ?? "", until:(M.at || 0) + (dur || 1.6)}; }
  const pa0 = window.poseArms;
  window.poseArms = function(p, x, y){
    if(p && p.k === "hk_screen") return [armTo(x - 8, y - 88, x + 6, y - 84, 40), armTo(x + 8, y - 88, x - 4, y - 86, 40)];   // perde: kollar göğüste çapraz
    if(p && typeof p.k === "string" && p.k.startsWith("hk_")){
      const L = [x - 8, y - 88], R = [x + 8, y - 88], A = M ? M.at || M.t || 0 : 0, k = p.k.slice(3), dn = [x - 11, y - 58];
      const arm = (s, tx, ty) => armTo(...s, tx, ty, 42);
      switch(k){
        case "sig2":  return [[...L, ...dn], arm(R, x + 16, y - 126)];
        case "foul":  return [[...L, ...dn], arm(R, x + 5, y - 134)];
        case "ft":    return [[...L, ...dn], arm(R, x + 38, y - 98)];
        case "travel":{ const a = A*14; return [arm(L, x + 14 + Math.cos(a)*7, y - 84 + Math.sin(a)*7), arm(R, x + 18 + Math.cos(a + Math.PI)*7, y - 84 + Math.sin(a + Math.PI)*7)]; }
        case "dbl":   { const s = Math.sin(A*16)*9; return [arm(L, x + 14, y - 82 + s), arm(R, x + 20, y - 82 - s)]; }
        case "clock24": return [arm(L, x - 6, y - 128), arm(R, x - 2, y - 92)];
        case "sec3":  return [[...L, ...dn], arm(R, x + 40, y - 92)];
        case "back":  { const s = Math.sin(A*9)*8; return [arm(L, x - 36, y - 74 + s), [...R, x + 11, y - 58]]; }
        case "out":   return [[...L, ...dn], arm(R, x + 40, y - 100)];
        case "jump":  return [arm(L, x - 10, y - 130), arm(R, x + 10, y - 130)];
        case "timeout": case "tech": return [arm(L, x + 6, y - 104), arm(R, x + 22, y - 124)];
        case "block": return [arm(L, x - 15, y - 62), arm(R, x + 15, y - 62)];
        case "charge":{ const s = Math.abs(Math.sin(A*10))*5; return [arm(L, x + 20, y - 94), arm(R, x + 12 + s, y - 96)]; }
        case "uns":   return [arm(L, x + 4, y - 130), arm(R, x - 4, y - 130)];
      }
      return [[...L, ...dn], [...R, x + 11, y - 58]];
    }
    return pa0.apply(this, arguments); };
  if(typeof drawRef === "function"){ const dr0 = window.drawRef;
    window.drawRef = function(){ const r = dr0.apply(this, arguments);
      try { const p = M.refP; if(!M.drill && !M.free && !M.tut && p && p.lab && (M.at || 0) < p.until && M.refX != null){
        const gy = fy(-7.5*CM) - 5, x = M.refX, y = gy - 0.84*150 - 4;
        ctx.save(); ctx.font = "800 italic 12px 'Barlow Condensed', sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const w = ctx.measureText(p.lab).width + 12;
        ctx.fillStyle = "rgba(10,12,22,.85)"; ctx.beginPath(); ctx.roundRect(x - w/2, y - 9, w, 18, 6); ctx.fill();
        ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 1.2; ctx.stroke(); ctx.fillStyle = "#ffd84a"; ctx.fillText(p.lab, x, y + 1); ctx.restore(); } } catch(e){ window.__hkErr = String(e); }
      return r; }; }

  /* sayı geçerli: 2 sayı işareti (üçlükte oyunun kendi işareti) */
  if(typeof matchFx === "function"){ const mf0 = window.matchFx;
    window.matchFx = function(mine){ const r = mf0.apply(this, arguments); try { if(M && !M.drill && !M.isThree && !M.ft) sig("sig2", "2", 1.3); } catch(e){} return r; }; }

  /* ---------- 3) fauller ---------- */
  function pfAdd(why){
    M.pf = (M.pf || 0) + 1;
    if(M.pf >= 5 && !M.fouledOut){
      M.fouledOut = true; M.onCourt = false;
      const rest = M.ev.slice(M.ei), drop = rest.filter(e => e.k === "me" || e.k === "subin");
      M.ev = M.ev.filter(e => !drop.includes(e)); M.moments = Math.max(0, (M.moments || 0) - drop.filter(e => e.k === "me").length);
      at(0.6, () => { if(!M) return; feed(T(`<b>${M.meFull}</b> 5. faulünü yaptı ve <b>faul limitinden oyundan çıktı</b>. Maçın kalanını kenardan izleyecek.`,
        `<b>${M.meFull}</b> picks up a 5th foul and <b>fouls out</b>. The rest of the game is from the bench.`), {cls:"me", ic:"⛔"});
        try { courtTag(T("5 FAUL · OYUNDAN ÇIKTIN", "5 FOULS · FOULED OUT"), "var(--bad)", 2); updMe(); } catch(e){} });
    }
    return M.pf;
  }
  /* oyundan çıkınca bir daha giremez */
  const pe0 = window.playEvent;
  window.playEvent = function(e){
    if(M && M.fouledOut && e && (e.k === "me" || e.k === "subin")) return 0;
    const r = pe0.apply(this, arguments);
    try { if(e && e.k === "timeout" && inMatch() && Math.random() < 0.6) at(0.7, () => M && coachSet("timeout")); } catch(_){}
    return r; };

  /* şut / sürüş faulü: adı ve işareti; seyrek sportmenlik dışı */
  if(typeof foulRoll === "function"){ const fr0 = window.foulRoll;
    window.foulRoll = function(p){ const was = M && M.foul; const r = fr0.apply(this, arguments);
      try { if(M && M.foul && !was){ M.uns = Math.random() < 0.06;
        if(M.uns){ sig("uns", null, 1.8); banner(T("SPORTMENLİK DIŞI FAUL!", "UNSPORTSMANLIKE FOUL!"), "#ff5470"); }
        else if(M.type === "drive"){ sig("block", null, 1.6); banner(T("BLOK FAULÜ!", "BLOCKING FOUL!"), "#ff5470"); }
        else sig("foul", null, 1.6); } } catch(e){ window.__hkErr = String(e); }
      return r; }; }
  if(typeof ftShot === "function"){ const fs0 = window.ftShot;
    window.ftShot = function(){ const r = fs0.apply(this, arguments); try { if(M && M.ft) sig("ft", String(M.ft.n), 1.8); } catch(e){} return r; }; }
  if(typeof ftSceneEnd === "function"){ const fe0 = window.ftSceneEnd;
    window.ftSceneEnd = function(){ const F = M && M.ft, last = F && F.i + 1 >= F.n, u = M && M.uns;
      const r = fe0.apply(this, arguments);
      try { if(last && u && M){ M.uns = false;
        feed(T(`Sportmenlik dışı faulün cezası: serbest atışlardan sonra <b>top yine ${nick(S.team)}'da</b>.`, `Unsportsmanlike foul penalty: after the free throws <b>the ${nick(S.team)} keep the ball</b>.`), {cls:"me", ic:"📣"});
        CR.focus = false; courtSet("us"); giveTo(M.meSlot, 0.3); } } catch(e){ window.__hkErr = String(e); }
      return r; }; }

  /* savunmada geçilince bazen faul: rakip 2 serbest atış */
  if(typeof defSceneEnd === "function"){ const ds0 = window.defSceneEnd;
    window.defSceneEnd = function(){
      try {
        const r = M.type === "defend" ? M.defRes : M.dres, beaten = !["steal", "stop", "blk", "dreb", "oreb"].includes(r);
        if(inMatch() && beaten && (M.type === "block" || M.lunge) && Math.random() < 0.22){
          M.inScene = false; SFX.bed(BED_LIVE); show("live"); courtResize();
          const n = pfAdd(), d = nmThem(), made = (Math.random() < 0.72 ? 1 : 0) + (Math.random() < 0.72 ? 1 : 0);
          try { SFX.whistle(); } catch(_){}
          feed(T(`<b>FAUL!</b> ${M.meN} geç kaldı, ${ek(d, "e")} faul yaptı (<b>${n}. faul</b>). ${d} çizgide: <b>${made}/2</b>.`,
            `<b>FOUL!</b> ${M.meN} is late and fouls ${d} (<b>foul #${n}</b>). ${d} at the line: <b>${made}/2</b>.`), {cls:"me", ic:"🟥"});
          if(made){ M.them += made; bumpScore(false); }
          $("lvUs").textContent = M.us; $("lvThem").textContent = M.them;
          try { courtDefShot(!!made); courtTag(T(`FAUL · ${n}. FAULÜN`, `FOUL · #${n}`), "var(--bad)", 1.4); } catch(_){}
          moveOutcome(false); updMe();
          M.live = true; M.lt = performance.now(); requestAnimationFrame(liveLoop);
          return liveResume(1.8);
        }
      } catch(e){ window.__hkErr = String(e && e.stack || e); }
      return ds0.apply(this, arguments); }; }

  /* ---------- 2) ihlaller ---------- */
  function viol(k){   // sahnede: düdük, işaret, etiket; kısa bekleyip top rakibe
    M.foul = false; M.viol = {k}; M.phase = "hkViol"; M.t = 0; M.driveResult = null; M.vt = 0;
    const P = M.player; if(P){ P.pose = null; } if(M.ball){ M.ball.held = true; }
    try { SFX.whistle(); buzz([30, 20, 30]); } catch(_){}
    sig(k, null, 2);
    banner({travel:T("ADIM!", "TRAVELING!"), dbl:T("ÇİFT DRİBLİNG!", "DOUBLE DRIBBLE!"), charge:T("HÜCUM FAULÜ!", "OFFENSIVE FOUL!")}[k], "var(--bad)");
    $("hint").textContent = "";
  }
  function violEnd(){
    const k = M.viol.k; M.viol = null;
    M.inScene = false; SFX.bed(BED_LIVE); show("live"); courtResize();
    M.att = Math.max(0, (M.att || 0) - 1); M.tov = (M.tov || 0) + 1;
    let n = 0; if(k === "charge") n = pfAdd();
    const d = nmThem();
    feed(k === "travel" ? T(`Düdük! <b>${M.meN}</b> potaya giderken <b>adım</b> attı. Top ${nick(M.opp)}'da.`, `Whistle! <b>${M.meN}</b> <b>travels</b> on the way to the rim. ${nick(M.opp)} ball.`)
      : k === "dbl" ? T(`Düdük! <b>${M.meN}</b> topu iki elle tutup yeniden sürdü: <b>çift dribling</b>. Top ${nick(M.opp)}'da.`, `Whistle! <b>${M.meN}</b> picks it up and dribbles again: <b>double dribble</b>. ${nick(M.opp)} ball.`)
      : T(`<b>HÜCUM FAULÜ!</b> ${d} yerini almıştı, <b>${M.meN}</b> üstüne yüklendi (<b>${n}. faul</b>). Top ${nick(M.opp)}'da.`, `<b>OFFENSIVE FOUL!</b> ${d} had position and <b>${M.meN}</b> ran him over (<b>foul #${n}</b>). ${nick(M.opp)} ball.`),
      {cls:"me", ic:k === "charge" ? "🟥" : "🚫"});
    try { courtTag({travel:T("ADIM!", "TRAVEL!"), dbl:T("ÇİFT DRİBLİNG!", "DOUBLE DRIBBLE!"), charge:T("HÜCUM FAULÜ!", "CHARGE!")}[k], "var(--bad)", 1.4); } catch(_){}
    CR.focus = false; giveTo(5 + rndi(0, 4), 0.25);
    try { fireTrack("time", false); } catch(_){}
    moveOutcome(false); updMe();
    M.live = true; M.lt = performance.now(); requestAnimationFrame(liveLoop);
    liveResume(1.9);
  }
  if(typeof driveTap === "function"){ const dt0 = window.driveTap;
    window.driveTap = function(){
      let red = false; try { const z = driveZones(), m = driveMarker(); red = m < z.y0 || m > z.y1; } catch(_){}
      const guarded = M && M.guarded;
      const r = dt0.apply(this, arguments);
      try {
        if(!inMatch() || M.alley || M.phase !== "driveAnim" || M.driveResult === "dunk") return r;
        if(red && Math.random() < 0.2) viol(Math.random() < 0.6 ? "travel" : "dbl");
        else if(guarded && !M.scr && Math.random() < 0.07) viol("charge");
        else if(M.scr && M.driveResult === "blocked" && Math.random() < 0.5){ M.driveResult = "layupGood"; pop(T("PERDEDEN ÇIKTI!", "OFF THE SCREEN!"), M.player.x + 10, FLOOR - 160, "#bfe3ff"); }
      } catch(e){ window.__hkErr = String(e && e.stack || e); }
      return r; }; }

  /* canlı anlatımda başkalarının ihlalleri ve teknik faul (seyrek) */
  const lr0 = window.liveResume;
  window.liveResume = function(dur){
    const r = lr0.apply(this, arguments);
    try {
      if(!inMatch() || M.over) return r;
      if(!M.hkPre){ M.hkPre = true; at(1.2, () => M && coachSet("pre")); }
      if((M.hkV || 0) < 3 && M.gt > 60 && Math.random() < 0.07){ M.hkV = (M.hkV || 0) + 1;
        const ours = Math.random() < 0.45, a = ours ? nmUs() : nmThem(), team = ours ? nick(S.team) : nick(M.opp), other = ours ? nick(M.opp) : nick(S.team);
        const v = pick(ours ? ["sec3", "back", "out"] : ["sec3", "back", "out", "travel"]);
        const tx = {sec3:T(`Düdük! <b>${a}</b> boyalı alanda fazla kaldı: <b>3 saniye</b>. Top ${other}'da.`, `Whistle! <b>${a}</b> camps in the paint: <b>3 seconds</b>. ${other} ball.`),
          back:T(`<b>${a}</b> topu orta çizginin gerisine taşıdı: <b>geri saha</b> ihlali. Top ${other}'da.`, `<b>${a}</b> takes it back over half court: <b>backcourt</b> violation. ${other} ball.`),
          out:T(`Top <b>${a}</b>'dan çıkıp <b>dışarı</b> gitti. Hakem yönü gösterdi: top ${other}'da.`, `It goes off <b>${a}</b> and <b>out of bounds</b>. The ref points: ${other} ball.`),
          travel:T(`Düdük! <b>${a}</b> <b>adım</b> attı. Top ${other}'da.`, `Whistle! <b>${a}</b> <b>travels</b>. ${other} ball.`)}[v];
        at(0.8, () => { if(!M || M.over) return; feed(tx, {ic:"🚫"});
          try { CR.focus = false; if(ours){ courtSet("them"); giveTo(5 + rndi(0, 4), 0.25); } else { courtSet("us"); giveTo(rndi(0, 4), 0.25); } courtTag(LAB[v] + "!", "#ffd84a", 1.2); } catch(_){} });
      } else if(!M.hkTech && M.gt > 300 && Math.random() < 0.012){ M.hkTech = true;
        at(0.8, () => { if(!M || M.over) return; const s = nmUs(), ok = Math.random() < 0.8;
          feed(T(`<b>TEKNİK FAUL!</b> ${nick(M.opp)} koçu karara itiraz etti. ${s} tek serbest atışı ${ok ? "<b>attı</b>" : "kaçırdı"}.`,
            `<b>TECHNICAL FOUL!</b> The ${nick(M.opp)} coach argues the call. ${s} ${ok ? "<b>hits</b>" : "misses"} the free throw.`), {ic:"🟨"});
          if(ok){ M.us += 1; bumpScore(true); $("lvUs").textContent = M.us; } try { courtTag(T("TEKNİK FAUL", "TECHNICAL"), "#ffd84a", 1.3); } catch(_){} });
      }
    } catch(e){ window.__hkErr = String(e && e.stack || e); }
    return r; };

  /* ---------- 4) koç ve setler ---------- */
  const SETS = {
    iso:[T("İzolasyon", "Isolation"), T("Alanı açtık, rakibini 1'e 1 geç!", "We cleared the side, beat your man 1-on-1!")],
    pnr:[T("Perdele-yuvarlan", "Pick & roll"), T("Perdeyi kullan, perdeci potaya yuvarlanacak!", "Use the screen, the screener rolls to the rim!")],
    fast:[T("Hızlı hücum", "Fast break"), T("Savunma dizilmeden koş, koş!", "Run before their defense sets!")],
    lob:[T("Lob", "Lob"), T("Potaya kes, top havadan gelecek!", "Cut to the rim, the ball comes over the top!")],
    gng:[T("Ver-kaç", "Give-and-go"), T("Topu ver, hemen boşluğa koş, geri alacaksın!", "Give it up, cut right away, you'll get it back!")],
    back:[T("Arkadan kesme", "Backdoor cut"), T("Savunmacı pası kesmeye çıkarsa arkasından potaya kes!", "If they deny the pass, go backdoor to the rim!")],
    elev:[T("Elevator", "Elevator doors"), T("İki perdenin arasından çık, kapılar arkandan kapansın, şutunu at!", "Come up between two screens, the doors shut behind you, shoot it!")],
    horns:[T("Horns", "Horns"), T("İki uzun dirsekte, birinin perdesinden çık!", "Two bigs at the elbows, come off either screen!")],
  };
  function setLine(k, how){ const s = SETS[k]; if(!s) return;
    const txt = how === "pre" ? T(`Koç maç öncesi tahtaya çizdi: "Bugün çok <b>${s[0].toLowerCase()}</b> oynayacağız. ${s[1]}"`, `Pre-game, the coach draws it up: "We'll run a lot of <b>${s[0].toLowerCase()}</b> tonight. ${s[1]}"`)
      : how === "half" ? T(`Devre arasında koç: "İkinci yarı <b>${s[0].toLowerCase()}</b> ile başlıyoruz. ${s[1]}"`, `At halftime the coach: "We open the second half with <b>${s[0].toLowerCase()}</b>. ${s[1]}"`)
      : how === "timeout" ? T(`Molada koç tahtaya <b>${s[0].toLowerCase()}</b> çizdi: "${s[1]}"`, `In the huddle the coach draws up a <b>${s[0].toLowerCase()}</b>: "${s[1]}"`)
      : T(`Koç kenardan: "<b>${s[0]}!</b> ${s[1]}"`, `Coach from the bench: "<b>${s[0]}!</b> ${s[1]}"`);
    feed(txt, {ic:"📋"});
    if(how === "scene") try { pop(`📋 ${s[0].toLocaleUpperCase(Lg("tr", "en"))}`, HOOP_CX - 150, FLOOR - 236, "#ffd84a"); } catch(_){}
  }
  function coachSet(how){ if(!M || M.over) return; setLine(pick(how === "pre" ? ["pnr", "horns", "fast", "gng", "iso"] : ["pnr", "horns", "elev", "back", "gng", "iso", "fast"]), how); }
  if(typeof halftime === "function"){ const ht0 = window.halftime;
    window.halftime = function(){ const r = ht0.apply(this, arguments); try { if(inMatch()) setTimeout(() => { try { if(M && M.ev) coachSet("half"); } catch(_){} }, 400); } catch(_){} return r; }; }
  if(typeof sceneStart === "function"){ const sc0 = window.sceneStart;
    window.sceneStart = function(cfg){ const r = sc0.apply(this, arguments);
      try { if(inMatch() && !M.ft && M.type !== "tip" && Math.random() < 0.5){
        const k = M.type === "screen" ? "pnr" : M.alley || M.passAlley ? "lob" : M.type === "drive" ? (M.fast ? "fast" : M.scr ? "pnr" : "iso")
          : M.type === "passdrill" ? pick(["gng", "back"]) : M.type === "shot" ? (M.isThree ? pick(["elev", "horns"]) : "horns") : null;
        if(k) setLine(k, "scene"); } } catch(e){ window.__hkErr = String(e); }
      return r; }; }

  /* ---------- 5) perde ---------- */
  MOPT.screen = {ic:"🧱", get t(){ return T("PERDEYE GİT", "SET A SCREEN"); }, d:c => T(`${c.a} için perde yap: savunmacısını kes, boş kalsın`, `Screen for ${c.a}: wall off his man, get him open`), cfg:{type:"screen"}};
  ["open", "three"].forEach(k => { if(MTYPE[k] && !MTYPE[k].includes("screen")) MTYPE[k].push("screen"); });
  /* 16 Ara 2026 (kullanıcı: "perdeye git hareketi gumus olunca acilsin ilk hareketi sectiginde oyuncu anlatilsin hareket slow motion seklinde
     tutuorial mantigi gibi ilk seferlik"): PERDEYE GİT GÜMÜŞ seviyede (genel 30+) açılır; o zamana kadar hamle kartında çıkmaz. Açıldıktan sonra
     ilk göründüğü kartta "YENİ" etiketi ve "Yeni hamle açıldı" bildirimi. İlk seçişte sahne ağır çekim anlatımla oynar (S.tips.scr, bir kez). */
  const scrOpen = () => { try { return tierIdx(ovr()) >= 1; } catch(_){ return true; } };
  const ml0 = window.MO_LOCK;
  window.MO_LOCK = (id, m) => (id === "screen" && !scrOpen()) || !!(ml0 && ml0(id, m));
  if(typeof showMoCard === "function"){ const smc0 = window.showMoCard;
    window.showMoCard = function(){ const r = smc0.apply(this, arguments);
      try { const o = !(S.tips && S.tips.scr) && document.querySelector('#moCard .mo-opt[data-mo="screen"]');
        if(o && !o.querySelector(".hk-new")){ o.style.position = "relative"; o.insertAdjacentHTML("beforeend", `<em class="hk-new" style="position:absolute;top:-7px;right:-4px;background:#ffd84a;color:#1a1300;font:900 italic 11px 'Barlow Condensed',sans-serif;padding:2px 6px;border-radius:7px;box-shadow:0 2px 6px rgba(0,0,0,.35);letter-spacing:.5px">${T("YENİ", "NEW")}</em>`);
          if(!S.scrNew){ S.scrNew = 1; try { toast(T("🧱 Yeni hamle açıldı: PERDEYE GİT", "🧱 New move unlocked: SET A SCREEN")); } catch(_){} } } } catch(e){ window.__hkErr = String(e && e.stack || e); }
      return r; }; }
  if(typeof moChance === "function"){ const mc0 = window.moChance;
    window.moChance = function(id, type){ if(id === "screen"){ let eb = 0; try { eb = EFFORT_B[effortLv()] || 0; } catch(_){} return clamp(eb + 0.42 + S.skills.pas/260 + (S.mates - 50)/420, 0.2, 0.92); }
      return mc0.apply(this, arguments); }; }

  const ss0 = window.setupScene;
  function scrSetup(){
    ss0({type:"shot", range:"mid", solo:true});
    M.type = "screen"; M.phase = "screen"; M.isThree = false; M.lineTwo = false; M.rb = null; M.press = null; M.popups = []; M.extras = null;
    M.shotClock = M.clock0 = 7; M.warned = false;
    const m = M.mate = {x:64, y:FLOOR, jump:0, jt:-1, num:jn(true, 1), kick:false}, d = makeDef(m.x + 36, 30);
    M.defs = [d];
    const P = M.player; P.x = P.startX = 158; P.jump = 0; P.pose = {k:"hk_idle"};
    const b = M.ball; b.held = true; b.x = m.x + 14; b.y = FLOOR - HAND_Y;
    M.sc = {t:0, spot:d.x + 20, tap:null, g:null, run:0, res:null, endT:null, sh:null, roll:false, dx0:d.x};
    if(inMatch() && !(S.tips && S.tips.scr)){ M.sc.learn = true; M.sc.wait = true; }   // ilk perde: önce anlatım, sonra ağır çekim
    $("hint").textContent = T("Arkadaşının savunmacısına git: çubuk yeşildeyken dokun, sağlam perde kur", "Go screen his defender: tap on green to set a solid screen");
    setTimeout(() => { try { if(M && M.type === "screen") banner(T("PERDEYE GİT", "SET THE SCREEN"), "#ffd84a"); } catch(_){} }, 120);
    return M;
  }
  window.setupScene = function(cfg){
    if(cfg && cfg.type === "screen") return scrSetup();
    const r = ss0.apply(this, arguments);
    try { M.scr = null; M.viol = null;
      if(inMatch() && M.type === "drive" && !M.fast && !M.alley && M.defs && M.defs[0] && Math.random() < 0.28){
        const d = M.defs[0], m = {x:M.player.x - 30, us:true, n:jn(true, 3), y:FLOOR - 10, jump:0, role:"mate"};
        M.scr = {t:0, m, x0:m.x, x1:d.x - 12, pop:false}; M.extras = (M.extras || []).concat(m); M.guarded = false;
      } } catch(e){ window.__hkErr = String(e && e.stack || e); }
    return r; };
  const scrX = s => s.spot + 30*Math.cos(2*Math.PI*s.t/2.2);
  const scrGrade = s => { const d = Math.abs(M.player.x - s.spot); return d < 8 ? "solid" : d < 18 ? "ok" : "move"; };
  function scrTap(){ const s = M.sc; if(!s || s.tap) return;
    if(s.wait){ s.wait = false; S.tips = S.tips || {}; S.tips.scr = 1; try { save(); SFX.tap(); } catch(_){} return; }   // anlatım okundu, sahne ağır çekimde başlar
    s.tap = s.t; s.g = scrGrade(s);
    if(s.g === "solid") try { YT.qAdd("yt_scr"); } catch(_){}   // görev sayacı
    const P = M.player; P.pose = {k:"hk_screen", legs:[[-6, -48, -14, -3], [6, -48, 14, -3]]};
    try { SFX.tap(); buzz(14); } catch(_){}
    pop(s.g === "solid" ? T("SAĞLAM PERDE!", "SOLID SCREEN!") : s.g === "ok" ? T("PERDE", "SCREEN") : T("HAREKETLİ!", "MOVING!"), P.x, FLOOR - 165, s.g === "solid" ? "#5dffb4" : s.g === "ok" ? "#cde86b" : "#ffcc4d");
    if(s.g === "move" && Math.random() < 0.3){ s.res = "illegal"; s.endT = s.t + 1.8; try { SFX.whistle(); } catch(_){} sig("charge", T("HAREKETLİ PERDE", "MOVING SCREEN"), 2); banner(T("HÜCUM FAULÜ!", "OFFENSIVE FOUL!"), "var(--bad)"); return; }
    const p = s.g === "solid" ? 0.78 : s.g === "ok" ? 0.55 : 0.38;
    s.roll = s.g === "solid" && Math.random() < 0.3;
    s.made = Math.random() < (s.roll ? 0.72 : p);
  }
  function scrUpdate(dt){
    const s = M.sc, P = M.player, m = M.mate, d = M.defs[0], b = M.ball;
    if(s.wait){ s.wt = (s.wt || 0) + dt; b.x = m.x + 14; b.y = FLOOR - 40 - Math.abs(Math.sin(s.wt*Math.PI*2))*44; return; }   // anlatım: sahne durur, arkadaş top sürer
    s.t += dt;
    if(!s.tap){ P.x = scrX(s); M.shotClock -= dt;
      if(M.shotClock <= 0){ s.tap = s.t; s.g = "move"; s.made = Math.random() < 0.3; pop(T("GEÇ KALDIN", "TOO LATE"), P.x, FLOOR - 165, "#ffcc4d"); }
      d.x = s.dx0 + Math.sin(s.t*3)*3; b.x = m.x + 14; b.y = FLOOR - 40 - Math.abs(Math.sin(s.t*Math.PI*2))*44; return; }
    if(s.res === "illegal"){ if(s.t >= s.endT){ scrEnd(); return "end"; } return; }
    const k = s.t - s.tap;
    if(!s.sh){   // arkadaş perdeden çıkıp potaya sürer
      const q = Math.min(1, k/0.9), tx = RIM_F - 48; m.x = lerp(64, tx, q*(2 - q));
      d.x = s.g === "solid" ? Math.max(P.x - 18, d.x) : lerp(d.x, m.x + 22, s.g === "ok" ? 0.06 : 0.14);
      if(s.g === "solid" && k < 0.5) d.x = P.x - 16 + Math.sin(k*30)*2;   // perdeye çarptı
      if(s.roll && k > 0.35) P.x = lerp(P.x, RIM_F - 30, 0.06);          // yuvarlan: perdeci potaya koşar
      b.x = m.x + 16; b.y = FLOOR - 40 - Math.abs(Math.sin(k*Math.PI*3))*44;
      if(q >= 1){ const who = s.roll ? P : m; s.sh = {t:0, x0:who.x + 16, y0:FLOOR - 120, who}; if(s.roll){ P.pose = null; pop(T("YUVARLAN!", "ROLL!"), P.x, FLOOR - 165, "#bfe3ff"); }
        (s.roll ? P : m).jump = 40; try { SFX.release(); } catch(_){} }
      return; }
    const h = s.sh; h.t += dt; const q = Math.min(1, h.t/0.55);
    h.who.jump = Math.max(0, 40 - h.t*90);
    if(q < 1){ b.x = lerp(h.x0, HOOP_CX, q); b.y = lerp(h.y0, RIM_Y - 4, q) - Math.sin(Math.PI*q)*60; }
    else if(s.made){ b.x = HOOP_CX; b.y = Math.min(RIM_Y + 46, b.y + dt*220); if(!s.net){ s.net = true; M.netHit = 150; try { SFX.swish(); } catch(_){} M.cheer = 1.2; } }
    else { b.x -= dt*120; b.y = Math.min(FLOOR - BALL_R, b.y + dt*260); if(!s.rim){ s.rim = true; try { SFX.rim(); } catch(_){} M.rimShake = 0.2; } }
    if(h.t > 1.5){ scrEnd(); return "end"; }
  }
  function scrEnd(){
    const s = M.sc; M.sc = null;
    M.inScene = false; SFX.bed(BED_LIVE); show("live"); courtResize();
    const a = M.mateNm || nmUs();
    if(s.res === "illegal"){ const n = pfAdd(); M.tov = (M.tov || 0) + 1;
      feed(T(`<b>HÜCUM FAULÜ!</b> ${M.meN} perdede hareket etti (<b>${n}. faul</b>). Top ${nick(M.opp)}'da.`, `<b>OFFENSIVE FOUL!</b> ${M.meN} moves on the screen (<b>foul #${n}</b>). ${nick(M.opp)} ball.`), {cls:"me", ic:"🟥"});
      CR.focus = false; giveTo(5 + rndi(0, 4), 0.25); moveOutcome(false); }
    else if(s.roll){ M.att = (M.att || 0) + 1;
      if(s.made){ M.made = (M.made || 0) + 1; M.myPts = (M.myPts || 0) + 2; M.us += 2; }
      feed(s.made ? T(`<b>${M.meN}</b> ${ek(a, "e")} sağlam perde yaptı, potaya yuvarlandı, geri pası alıp turnikeyle bitirdi! <b>Perdele-yuvarlan!</b>`, `<b>${M.meN}</b> sets a solid screen for ${a}, rolls, takes the pass back and lays it in! <b>Pick and roll!</b>`)
        : T(`<b>${M.meN}</b> perdeden sonra potaya yuvarlandı, geri pası aldı ama turnike çemberden döndü.`, `<b>${M.meN}</b> rolls after the screen, gets it back, but the layup rims out.`), {cls:"me" + (s.made ? " big" : ""), ic:"🧱"});
      if(s.made){ bumpScore(true); } courtAfterScene(s.made, false); moveOutcome(s.made ? true : false); }
    else {
      if(s.made){ M.us += 2; M.scrA = (M.scrA || 0) + 1; }
      try { chemAdd(a, s.g === "solid" ? 6 : 3); } catch(_){}
      feed(s.made ? T(`<b>${M.meN}</b> ${ek(a, "e")} ${s.g === "solid" ? "sağlam bir" : "bir"} perde yaptı, ${a} boşta kaldı ve turnikeyle bitirdi. <b>Perde asisti!</b>`, `<b>${M.meN}</b> sets ${s.g === "solid" ? "a rock-solid" : "a"} screen, ${a} gets free and lays it in. <b>Screen assist!</b>`)
        : T(`<b>${M.meN}</b> perdeyi yaptı ama ${a} turnikeyi kaçırdı.`, `<b>${M.meN}</b> sets the screen but ${a} misses the layup.`), {cls:"me", ic:"🧱"});
      if(s.made) bumpScore(true); courtAfterScene(s.made, true); moveOutcome(s.made ? true : null);
    }
    $("lvUs").textContent = M.us; $("lvThem").textContent = M.them; updMe();
    M.live = true; M.lt = performance.now(); requestAnimationFrame(liveLoop);
    liveResume(1.9);
  }
  /* ilk perde anlatımı: kart (bekleme), sonra ağır çekimde adım adım yazılar */
  function scrLearn(){
    const s = M.sc, a = M.mateNm || nmUs();
    if(s.wait){
      const L = [[1, T(`${a} topla. Savunmacısı önünde.`, `${a} has the ball, his man in front.`)],
        [2, T("Sen topsuz koşup savunmacının yanına gideceksin.", "You run over to his defender, without the ball.")],
        [3, T("Çubuktaki beyaz çizgi YEŞİLE girince dokun:", "Tap when the white line is in the GREEN:")],
        [0, T("durup sağlam perde kurarsın, arkadaşın boşa çıkar.", "you plant a solid screen and he gets free.")],
        [0, T("Erken/geç dokunursan hareketli perde: faul olabilir.", "Too early/late = moving screen: can be a foul.")]];
      const x0 = 18, w = W - 36, y0 = 92, h = 176;
      ctx.save(); ctx.fillStyle = "rgba(8,14,40,.86)"; ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 16); ctx.fill(); ctx.strokeStyle = "rgba(255,216,74,.75)"; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = "center"; ctx.font = "900 italic 24px 'Barlow Condensed', sans-serif"; ctx.fillStyle = "#ffd84a"; ctx.fillText(T("🧱 PERDE NASIL YAPILIR?", "🧱 HOW TO SET A SCREEN"), W/2, y0 + 30);
      L.forEach(([n, t], i) => { const yy = y0 + 58 + i*22;
        if(n){ ctx.fillStyle = n === 3 ? "#2fd897" : "#ffd84a"; ctx.beginPath(); ctx.arc(x0 + 20, yy - 4.5, 8.5, 0, 6.3); ctx.fill(); ctx.fillStyle = "#0b1030"; ctx.textAlign = "center"; ctx.font = "900 12px 'Baloo 2', sans-serif"; ctx.fillText(n, x0 + 20, yy); }
        ctx.textAlign = "left"; ctx.font = "700 13.5px 'Baloo 2', sans-serif"; ctx.fillStyle = n === 3 ? "#7ff0bd" : "#fff"; ctx.fillText(t, x0 + 36, yy); });
      ctx.restore(); bigCue(T("HAZIRSAN DOKUN", "TAP WHEN READY"), W/2, y0 + h + 36, "#5dffb4", 28); return; }
    const top = 128; let t1 = "", t2 = "";
    if(!s.tap){ t1 = T("AĞIR ÇEKİM", "SLOW MOTION"); t2 = scrGrade(s) === "solid" ? T("Beyaz çizgi yeşilde: ŞİMDİ DOKUN!", "White line in the green: TAP NOW!") : T("Savunmacının yanına koşuyorsun… yeşili bekle", "Running to his defender… wait for the green"); }
    else if(s.res === "illegal"){ t1 = T("HAREKETLİ PERDE", "MOVING SCREEN"); t2 = T("Perdede kımıldarsan hakem hücum faulü çalar", "Move while screening and it's an offensive foul"); }
    else if(!s.sh){ t1 = s.g === "solid" ? T("SAĞLAM PERDE", "SOLID SCREEN") : T("ZAYIF PERDE", "WEAK SCREEN");
      t2 = s.g === "solid" ? T(`Savunmacı sana çarptı, ${a} boşta potaya gidiyor`, `His man runs into you, ${a} drives free`) : T(`Savunmacı yetişiyor, ${a} zor durumda`, `The defender recovers, ${a} is under pressure`); }
    else { t1 = s.roll ? T("YUVARLAN!", "ROLL!") : T("PERDE ASİSTİ", "SCREEN ASSIST"); t2 = s.roll ? T("Perdeden sonra potaya koştun, top sana döndü", "You rolled to the rim and got it back") : T(`Sayı olursa sana perde asisti yazılır`, `If it goes in, you get a screen assist`); }
    ctx.save(); ctx.fillStyle = "rgba(8,14,40,.7)"; ctx.beginPath(); ctx.roundRect(16, top - 24, W - 32, 52, 12); ctx.fill(); ctx.restore();
    ctx.save(); ctx.textAlign = "center"; ctx.font = "900 italic 18px 'Barlow Condensed', sans-serif"; ctx.fillStyle = "#ffd84a"; ctx.fillText("◷ " + t1, W/2, top - 4);
    ctx.font = "700 13px 'Baloo 2', sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(t2, W/2, top + 16); ctx.restore();
  }
  function drawScrBar(){
    const s = M.sc; if(!s) return; if(s.learn) scrLearn(); if(s.tap || s.wait) return;
    const P = M.player, cx = zx(s.spot), w = 130, x = cx - w/2, y = zy(FLOOR) - 215, h = 12, sc = w/60;
    ctx.save(); ctx.fillStyle = "rgba(6,10,23,.72)"; ctx.beginPath(); ctx.roundRect(x - 4, y - 4, w + 8, h + 8, 8); ctx.fill();
    ctx.fillStyle = "#ff5a6a"; ctx.fillRect(x, y, w, h); ctx.fillStyle = "#f5c542"; ctx.fillRect(cx - 18*sc, y, 36*sc, h); ctx.fillStyle = "#2fd897"; ctx.fillRect(cx - 8*sc, y, 16*sc, h);
    const mx = cx + clamp(P.x - s.spot, -30, 30)*sc; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.roundRect(mx - 2.5, y - 6, 5, h + 12, 2); ctx.fill();
    ctx.font = "800 italic 15px 'Barlow Condensed', sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.55)";
    const t = scrGrade(s) === "solid" ? T("ŞİMDİ DUR!", "STOP NOW!") : T("SAVUNMACIYA GİT…", "GET TO HIS MAN…"); ctx.strokeText(t, cx, y - 12); ctx.fillStyle = scrGrade(s) === "solid" ? "#5dffb4" : "#fff"; ctx.fillText(t, cx, y - 12);
    ctx.restore();
  }
  cv.addEventListener("pointerdown", e => { if(M && M.phase === "screen" && M.sc){ e.preventDefault(); try { SFX.unlock(); } catch(_){} scrTap(); } });

  const up0 = window.update;
  window.update = function(dt){
    if(M && M.inScene && M.type === "screen" && M.sc){ if(M.sc.learn && !M.sc.wait) dt *= 0.38;   // ilk perde ağır çekim
      up0.call(this, dt); return scrUpdate(dt) !== "end"; }
    const r = up0.apply(this, arguments);
    try {
      if(M && M.inScene){
        if(M.phase === "hkViol" && M.viol){ M.vt += dt; if(M.vt > 1.8){ violEnd(); return false; } }
        if(M.timeUp && !M.stolen && !M.hkTU && inMatch() && !M.ft && M.type !== "passdrill"){ M.hkTU = true; sig("clock24", "24", 2); banner(T("24 SANİYE!", "SHOT CLOCK!"), "var(--bad)"); }
        const s = M.scr; if(s){ s.t += dt; const q = Math.min(1, s.t/0.5); s.m.x = lerp(s.x0, s.x1, q*(2 - q));
          if(q >= 1 && !s.pop){ s.pop = true; pop(T("PERDE!", "SCREEN!"), s.m.x, FLOOR - 170, "#bfe3ff"); }
          const d = M.defs && M.defs[0]; if(d && M.phase === "drive" && q >= 1) d.x = Math.max(d.x, s.m.x + 22); }
      }
    } catch(e){ window.__hkErr = String(e && e.stack || e); }
    return r; };
  const draw0 = window.draw;
  window.draw = function(){ const r = draw0.apply(this, arguments); try { if(M && M.type === "screen") drawScrBar(); } catch(e){ window.__hkErr = String(e && e.stack || e); } return r; };
  const dp0 = window.drawPerson;
  window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc, ground, pose){
    try { if(M && M.scr && role === "mate" && Math.abs(x - M.scr.m.x) < 0.01 && M.scr.t > 0.45){ const a = Array.from(arguments); a[9] = {k:"hk_screen", legs:[[-6, -48, -14, -3], [6, -48, 14, -3]]}; return dp0.apply(this, a); } } catch(_){}
    return dp0.apply(this, arguments); };

  window.HK = {sig, viol, coachSet, scrTap, pfAdd};
})();
