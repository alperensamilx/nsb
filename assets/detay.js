/* NSB · tatlı detaylar (12 Ara 2026, kullanıcı: "güzel tatlı detaylar ne ekleyebiliriz, hikâye zaman akışına uygun olarak" → "2, 3, 5, 6, 7'yi yapalım"):
   · Doğum günü: sezon dönerken yaş atlayınca takım soyunma odasında pasta getirir, aileden mesaj gelir.
   · Mevsim kıyafetleri: kış haftalarında salon seyircisinin bir kısmı takım atkısı takar, yedek kulübesi eşofman üstü giyer
     (mahalle sahasındaki seyircinin mont, bere ve atkısı zaten vardı).
   · Okul: 16-18 yaşında sezonda bir sınav haftası; bir antrenman gününü ders çalışmaya verebilirsin. 19'a basınca liseden mezun olursun.
   · Mahalle büyür: üst lige çıkınca mahalle duvarına resmin çizilir, bir lig daha çıkınca tel örgünün arkasındaki çocuklar senin formanı giyer.
   · Eski takım arkadaşı: transferle üst lige çıkınca eski takımından biri de yeni liginde bir rakibe transfer olur; o takımla oynarken karşına çıkar.
   Hepsi oyunun kendi takvimine bağlıdır (gerçek tarihe değil). Kayıtta S.dt altında tutulur. */
(function(){
  "use strict";
  if(window.DT) return;
  const T = (tr, en) => (typeof Lg === "function" ? Lg(tr, en) : tr);
  const ok = () => typeof S !== "undefined" && !!S;
  const st = () => { if(!S.dt) S.dt = {age:S.age, team:S.team, lg:S.league, exam:0, grad:S.age >= 19 ? 1 : 0}; return S.dt; };
  const nm1 = () => esc(String(S.name || "").trim().split(/\s+/)[0] || "");
  const winter = () => { try { return winterWk(S.week); } catch(e){ return false; } };
  const examWeek = () => { let r = 0; try { for(let w = 1; w <= SEASON_GAMES; w++) if(seasonDay(w).getMonth() === 11) r = w; } catch(e){} return r || 7; };   // Aralık'taki son lig haftası, devre arasından hemen önce

  /* ---------- doğum günü, mezuniyet, sınav haftası, eski takım arkadaşı: Kariyer ekranı çizilirken bakılır ---------- */
  function tick(){
    if(!ok() || (typeof M !== "undefined" && M)) return; const d = st(); let ch = false;
    if(S.boy == null){ S.boy = boyAt(S.age); ch = true; }   // 13 Ara 2026: eski kayıtta boy yaşına göre başlar
    if(S.age > d.age){ d.age = S.age; ch = true; birthday(); if(S.age >= 19 && !d.grad){ d.grad = 1; graduate(); } }
    if(S.team !== d.team || S.league !== d.lg){ if(S.team !== d.team && S.league > d.lg) exMate(d.team); d.team = S.team; d.lg = S.league; ch = true; }
    if(S.age <= 18 && !d.grad && S.week === examWeek() && d.exam !== S.season && !(S.injured > 0) && (S.dayUsed || 0) < (typeof dayN === "function" ? dayN() : 3)){ d.exam = S.season; ch = true; exam(); }
    if(ch){ try { save(); } catch(e){} }
  }
  /* 13 Ara 2026 (kullanıcı: "boyu uzasın karakterimizin zamanla, yaş 16 olarak başlasın"): kariyer 16 yaşında, ~1,80-1,86 m başlar; 20 yaşına kadar
     her doğum gününde 2-4 cm uzar (kayda bağlı, her kariyerde farklı). Boy oyuncu kartında yazar; sahada çizim hafifçe büyür (bkz. mac2.js). */
  const boyAt = a => 180 + (hashStr(String(S.name || "") + "boy") % 7) + Math.max(0, Math.min(20, a) - 16)*3;
  const boyTx = () => (S.boy/100).toFixed(2).replace(".", T(",", ".")) + " m";
  function grow(){ if(S.boy == null || S.age > 20) return 0; const g = 2 + (hashStr(String(S.name || "") + S.age) % 3); S.boy += g; return g; }
  function birthday(){
    S.morale = clamp(S.morale + 5, 0, 100); const gr = grow();
    if(gr) addNews("📏", () => T(`Boyun ${gr} cm uzadı: artık ${boyTx()}.`, `You grew ${gr} cm: you're now ${boyTx()}.`));
    addNews("🎂", () => T(`${S.age} yaşına bastın! Takım soyunma odasında pasta kesti.`, `You turned ${S.age}! The team cut a cake in the locker room.`));
    showModal(T(`İyi ki doğdun, ${nm1()}!`, `Happy birthday, ${nm1()}!`), T(`${S.age} yaşındasın`, `You are ${S.age}`),
      (gr ? T(`<b>📏 Boyun ${gr} cm uzadı, artık ${boyTx()}!</b><br><br>`, `<b>📏 You grew ${gr} cm, you are now ${boyTx()}!</b><br><br>`) : "") + T(`Antrenmandan sonra ışıklar söndü, takım arkadaşların elinde pastayla soyunma odasına girdi. Kaptan mumları sen üflemeden kimseye dilim vermedi.<br><br><b>Annen:</b> "Dün gibi mahallede top peşinde koşuyordun. Seninle gurur duyuyoruz, kendine iyi bak."<br><br><b>+5 moral</b>`,
        `After practice the lights went out and your teammates walked into the locker room with a cake. The captain made you blow out the candles first.<br><br><b>Mum:</b> "It feels like yesterday you were chasing a ball down our street. We're so proud of you."<br><br><b>+5 morale</b>`),
      [{t:T("MUMLARI ÜFLE", "BLOW OUT THE CANDLES"), cls:"green"}], {icon:"🎂", tag:T("DOĞUM GÜNÜ", "BIRTHDAY")});
  }
  function graduate(){
    S.morale = clamp(S.morale + 4, 0, 100); S.fans += 50;
    addNews("🎓", () => T("Liseden mezun oldun! Artık bütün vaktin basketbolun.", "You graduated from high school! Basketball has all your time now."));
    showModal(T("Mezun oldun!", "You graduated!"), T("Lise diploması", "High school diploma"),
      T(`Kep havaya uçtu! Antrenmanlarla sınavlar arasında koşturduğun günler bitti. Baban diplomayı salonun duvarına astı.<br><br>Artık sınav haftası yok, bütün vaktin basketbolun.<br><br><b>+4 moral · +50 taraftar</b>`,
        `Caps in the air! No more running between practice and exams. Your dad hung the diploma on the living room wall.<br><br>No more exam weeks: basketball has all your time now.<br><br><b>+4 morale · +50 fans</b>`),
      [{t:T("HARİKA", "GREAT")}], {icon:"🎓", tag:T("MEZUNİYET", "GRADUATION")});
  }
  function exam(){
    const study = () => { S.dayUsed = Math.min((typeof dayN === "function" ? dayN() : 3), (S.dayUsed || 0) + 1); S.morale = clamp(S.morale + 4, 0, 100);
      addNews("📚", () => T("Sınav haftasında ders çalıştın. Sınavların iyi geçti, annen çok mutlu.", "You studied during exam week. The exams went well and your mum is delighted."));
      try { save(); renderCareer(); } catch(e){} toast(T("📚 Ders çalıştın: sınavlar iyi geçti, +4 moral", "📚 You studied: exams went well, +4 morale"), "good"); };
    const skip = () => { S.morale = clamp(S.morale - 3, 0, 100);
      addNews("📝", () => T("Sınav haftasında antrenmanı seçtin. Notların düştü, annen biraz dertli.", "You chose practice during exam week. Your grades dipped and your mum is a little worried."));
      try { save(); renderCareer(); } catch(e){} toast(T("📝 Notların düştü: −3 moral", "📝 Your grades dipped: −3 morale"), "bad"); };
    showModal(T("Sınav haftası!", "Exam week!"), T("Okuldan haber", "News from school"),
      T(`Bu hafta okulda sınavların var. Annen aradı: "Maç maç nereye kadar oğlum, bir gün de kitabın başına otur."<br><br><b>Ders çalışırsan:</b> bir antrenman günün gider, sınavların iyi geçer (+4 moral).<br><b>Antrenmana devam edersen:</b> günlerin sana kalır ama notların düşer (−3 moral).`,
        `You have exams at school this week. Your mum called: "Basketball won't run away. Sit down with your books for one day."<br><br><b>If you study:</b> it costs one practice day and your exams go well (+4 morale).<br><b>If you keep practising:</b> you keep your days but your grades dip (−3 morale).`).replace("oğlum", S.gender === "f" ? "kızım" : "oğlum"),
      [{t:T("📚 DERS ÇALIŞ", "📚 STUDY"), cls:"green", f:study}, {t:T("🏀 ANTRENMANA DEVAM", "🏀 KEEP PRACTISING"), cls:"ghost", f:skip}], {icon:"📚", tag:T("OKUL", "SCHOOL")});
  }
  function exMate(old){
    try { const d = st(), me = String(S.name || "").trim().split(/\s+/).pop(), list = roster(old, [me], [S.num]).map(p => p.nm).filter(Boolean);
      const rivals = lgT(S.league).filter(t => t !== S.team); if(!list.length || !rivals.length) return;
      const h = hashStr(old + S.season); d.ex = {nm:list[h % list.length], from:old, team:rivals[(h >> 3) % rivals.length]};
      addNews("🤝", () => T(`Eski takım arkadaşın ${d.ex.nm} de transfer oldu: artık ${d.ex.team} formasını giyiyor. Bu sezon karşı karşıya geleceksiniz.`,
        `Your old teammate ${d.ex.nm} moved too: he now plays for the ${tname(d.ex.team)}. You'll face each other this season.`));
    } catch(e){ console.error("[detay] eski arkadaş", e); }
  }
  { const f = window.renderCareer; if(typeof f === "function") window.renderCareer = function(){ const r = f.apply(this, arguments); try { tick(); } catch(e){ console.error("[detay]", e); } return r; }; }

  /* eski takım arkadaşı rakipte: maç başında selamlaşma, rakip kadrosunda adı geçer */
  { const f = window.startMatch; if(typeof f === "function") window.startMatch = function(){ const r = f.apply(this, arguments);
      try { const ex = ok() && S.dt && S.dt.ex; if(ex && M && !M.nat && M.opp === ex.team){
          if(M.rt && M.rt.length > 1) M.rt[1].nm = ex.nm; S.morale = clamp(S.morale + 2, 0, 100);
          setTimeout(() => { try { if(M && M.opp === ex.team && document.getElementById("feed")) feed(T(`Tanıdık bir yüz! <b>${esc(ex.nm)}</b> eski takımın ${esc(ex.from)}'dan arkadaşın. Maçtan önce sarıldınız: "Bugün dostluk yok ama!"`,
            `A familiar face! <b>${esc(ex.nm)}</b> was your teammate at the ${esc(tname(ex.from))}. You hugged before tip-off: "No friends for the next forty minutes!"`), {noTime:true, cls:"me", ic:"🤝"}); } catch(e){} }, 1500); } }
      catch(e){ console.error("[detay] maç", e); } return r; }; }

  /* ---------- mevsim kıyafetleri: salonlarda kışın takım atkısı ve yedek kulübesinde eşofman üstü ---------- */
  { const f = window.drawCrowd; if(typeof f === "function") window.drawCrowd = function(ex, ey){ const r = f.apply(this, arguments);
      try { if(ok() && M && !M.pv && venue().k !== "street" && winter()){
          const ch = M.cheer || 0;
          for(const p of (M.crowd || [])){ if(((p.ph*97) % 1) > 0.42) continue;   // seyircinin ~%40'ı atkılı
            const up = ch > 0 && p.home ? Math.abs(Math.sin(M.t*12 + p.ph))*7*p.sc*Math.min(1, ch) : Math.sin(M.t*1.6 + p.ph)*0.8, y = p.y - up, s = p.sc, c = p.home ? M.tc : M.oc;
            ctx.fillStyle = c[0]; ctx.fillRect(p.x - 6*s, y - 3*s, 12*s, 3.2*s); ctx.fillRect(p.x + 2*s, y - 1*s, 3*s, 8*s);
            ctx.fillStyle = c[1]; ctx.fillRect(p.x - 2*s, y - 3*s, 2.4*s, 3.2*s); ctx.fillRect(p.x + 2*s, y + 3*s, 3*s, 1.6*s); }
          if(!M.drill){ ctx.save(); ctx.globalAlpha = 0.6;   // yedek kulübesi: eşofman üstü, yakada ve fermuarda takım rengi
            for(let i = 0; i < 6; i++){ const x = -ex + 20 + i*24; if(x > 160) break;
              ctx.fillStyle = "#232842"; ctx.beginPath(); ctx.roundRect(x - 7.6, 473.4, 15.2, 19, 5); ctx.fill();
              ctx.fillStyle = M.tc[0]; ctx.fillRect(x - 7.6, 478, 2.2, 12); ctx.fillRect(x + 5.4, 478, 2.2, 12); ctx.fillRect(x - 4, 473.4, 8, 2.2);
              ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x - 0.5, 475.6, 1, 16); }
            ctx.restore(); } } }
      catch(e){} return r; }; }

  /* ---------- mahalle büyür: duvar resmi (1. lig atlayışından sonra) ve senin formanı giyen çocuklar (2. atlayıştan sonra) ---------- */
  const topLg = () => { if(!ok()) return 0; const d = st(); d.top = Math.max(d.top || 0, S.league | 0); return d.top; };
  { const f = window.drawGraffiti; if(typeof f === "function") window.drawGraffiti = function(){ const r = f.apply(this, arguments);
      try { if(topLg() >= 1){ const x0 = 252, x1 = 318, y0 = 292, y1 = 392,   /* yüksek duvar: tribün yapılınca resim üstünden görünür */ cx = (x0 + x1)/2, col = teamColors(S.team), skin = (S.skin && String(S.skin)[0] === "#") ? S.skin : "#b97b4f";
          ctx.save();
          ctx.fillStyle = "#6f7480"; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); ctx.fillStyle = "#8d929c"; ctx.fillRect(x0 - 2, y0 - 4, x1 - x0 + 4, 5);   // beton duvar
          ctx.beginPath(); ctx.rect(x0, y0, x1 - x0, y1 - y0); ctx.clip();
          const g = ctx.createRadialGradient(cx, y0 + 26, 4, cx, y0 + 26, 44); g.addColorStop(0, "#ffd23d"); g.addColorStop(0.6, "#ff8a1f"); g.addColorStop(1, "rgba(255,79,160,0)");
          ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, 62); ctx.fillStyle = "rgba(0,0,0,.12)"; ctx.fillRect(x0, y0 + 62, x1 - x0, 1.5);
          ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.4; for(let a = 0; a < 12; a++){ const an = a*Math.PI/6; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an)*17, y0 + 26 + Math.sin(an)*17); ctx.lineTo(cx + Math.cos(an)*40, y0 + 26 + Math.sin(an)*40); ctx.stroke(); }   // ışınlar
          ctx.fillStyle = col[0]; ctx.beginPath(); ctx.moveTo(cx - 19, y0 + 62); ctx.quadraticCurveTo(cx - 19, y0 + 36, cx - 8, y0 + 35); ctx.lineTo(cx + 8, y0 + 35); ctx.quadraticCurveTo(cx + 19, y0 + 36, cx + 19, y0 + 62); ctx.closePath(); ctx.fill();   // forma
          ctx.fillStyle = skin; ctx.fillRect(cx - 3.4, y0 + 30, 6.8, 7); ctx.beginPath(); ctx.arc(cx, y0 + 23, 10, 0, Math.PI*2); ctx.fill();   // boyun ve baş
          ctx.fillStyle = S.gender === "f" ? "#e8bf45" : "#222"; ctx.beginPath(); ctx.arc(cx, y0 + 19, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
          ctx.fillStyle = col[1] || "#fff"; ctx.font = "900 15px 'Barlow Condensed', sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(S.num), cx, y0 + 57);
          ctx.restore(); ctx.textAlign = "left";
          ctx.strokeStyle = "#16121f"; ctx.lineWidth = 1; ctx.strokeRect(x0 + .5, y0 + .5, x1 - x0 - 1, y1 - y0 - 1); } }
      catch(e){} return r; }; }
  { const f = window.drawStreetKids; if(typeof f === "function") window.drawStreetKids = function(){ const r = f.apply(this, arguments);
      try { if(topLg() >= 2){ const ch = M.cheer || 0, at = M.at || 0, col = teamColors(S.team);
          [[108, 0], [124, 1.7], [292, 3.1]].forEach(([x, ph]) => { const s = 0.66, up = ch > 0 ? Math.abs(Math.sin(at*13 + ph))*11*Math.min(1, ch) : Math.abs(Math.sin(at*2 + ph))*0.8, y = 403 - up;
            ctx.fillStyle = col[0]; ctx.beginPath(); ctx.roundRect(x - 7*s, y - 2*s, 14*s, 16*s, 5*s); ctx.fill();
            ctx.fillStyle = col[1] || "#fff"; ctx.font = "900 7px 'Barlow Condensed', sans-serif"; ctx.textAlign = "center"; ctx.fillText(String(S.num), x, y + 8*s); });
          ctx.textAlign = "left"; } }
      catch(e){} return r; }; }

  window.DT = {v:1, tick, examWeek};
})();
