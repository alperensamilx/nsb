/* etkinlik.js — 12 Ara 2026 (kullanıcı: "1 2 3 4 5 6 hepsini yap")
   1) GÜNÜN FIRSATI + HAFTANIN TAKIMI: mağazada her gün değişen indirimli ürünler (magaza2.js fiyatı buradan sorar: ET.off)
   2) KOLEKSİYON: takım albümü; 4 parçası tamamlanan takımın ödülü, toplam parça basamakları
   3) YENİ TARZ: yeni giyilen şey ilk maçta duyurulur, maç sonunda taraftar ödülü gelir
   4) HAFTALIK GÖREVLER: günlük görevlerin üstüne haftada 3 büyük görev (ödül elmas)
   5) SEZON YOLU: aylık 20 basamak; maç, antrenman ve görevler puan verir; ücretsiz sıra + elmasla açılan Yıldız Bileti
   6) SIRALAMA: arkadaş koduyla (sunucusuz) kıyaslama tablosu + paylaşılabilir oyuncu kartı
   En son yüklenir (magaza2.js'ten sonra). Kayıt alanları: S.firsat yok (tarihten türetilir), S.kol, S.gorulen, S.hafta, S.yol, S.dost. */
(function(){
  "use strict";
  if(!window.EA || typeof renderCareer !== "function" || typeof showSheet !== "function") return;
  const E = window.EA, T = (tr, en) => Lg(tr, en), gem = n => gemTx(n), PCS = ["bandana", "bileklik", "corap"];
  const tap = () => { try{ SFX.tap(); }catch(e){} }, good = () => { try{ SFX.buy(); buzz(15); confetti(60); }catch(e){} };
  const day = () => new Date(today()), dayN = () => Math.floor((day().getTime() - day().getTimezoneOffset()*60000)/864e5);
  const wkKey = () => Math.floor((dayN() + 3)/7), moKey = () => day().getFullYear() + "-" + (day().getMonth() + 1);   // hafta pazartesi başlar
  const rnd = n => seeded((n % 100000) + 17);
  const shoeOf = fx => SHOES.findIndex(s => s.fx === fx);
  const tok = n => { S.chest = S.chest || {}; S.chest.tok = (S.chest.tok || 0) + n; };

  /* ================= 1) GÜNÜN FIRSATI ================= */
  let DC = null;
  function deals(){
    const k = today() + "|" + (S.savedAt ? 1 : 0); if(DC && DC.k === k) return DC;
    const r = rnd(hashStr("f" + today())), fxs = E.kitFx(), pick = a => a[Math.floor(r()*a.length)];
    const list = [], seen = {}, add = (cat, key, off) => { const id = cat + ":" + key; if(!seen[id]){ seen[id] = 1; list.push({cat, key, off}); } };
    const gs = E.gemIds(); add("ayakkabi", pick(gs), 0.3);
    const fx2 = pick(fxs); add(pick(PCS), "ea:" + fx2, 0.4);
    const fx3 = pick(fxs); add(pick(PCS), "ea:" + fx3, 0.25);
    if(window.SMAC){ const d = SMAC.LIST.filter(x => x.gem); if(d.length && r() < 0.5) add("smac", pick(d).k, 0.3); else { const b = BALLS.map((x, i) => i).filter(i => BALLS[i].gem); if(b.length) add("top", pick(b), 0.3); } }
    const rw = rnd(hashStr("w" + wkKey())), wfx = fxs[Math.floor(rw()*fxs.length)];
    return DC = {k, list, wfx};
  }
  function off(cat, key){
    if(!S) return 0; const D = deals(), d = D.list.find(x => x.cat === cat && String(x.key) === String(key)); if(d) return d.off;
    if((PCS.includes(cat) && key === "ea:" + D.wfx) || (cat === "ayakkabi" && key === shoeOf(D.wfx))) return 0.2;   // haftanın takımı
    return 0;
  }
  const left = () => { const n = new Date(), m = new Date(n); m.setHours(24, 0, 0, 0); const s = Math.max(0, Math.floor((m - n)/1000)); return String(Math.floor(s/3600)).padStart(2, "0") + ":" + String(Math.floor(s/60) % 60).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); };
  function dealsHtml(){
    if(!window.M2 || !M2.find) return ""; const D = deals();
    const cards = D.list.map(d => { const it = M2.find(d.cat, d.key); if(!it) return "";
      return `<button class="et-dc" style="--c:${it.R.c}" data-m2go="${d.cat}:${d.key}"><em>-%${Math.round(d.off*100)}</em><span class="m2-th">${it.html ? it.html(44) : `<img class="th" src="${it.th}" alt="">`}</span><b>${it.nm}</b>
        ${it.own ? `<small class="ok">${T("SENDE", "OWNED")}</small>` : `<small><s>${(it.gem0 || it.gem).toLocaleString("tr-TR")}</s> ${gem(it.gem)}</small>`}</button>`; }).join("");
    const w = D.wfx, n = E.ALLP.filter(p => E.pOwns(p, w)).length, sh = shoeOf(w);
    return `<section class="et-deal"><div class="et-dh"><b>⚡ ${T("GÜNÜN FIRSATI", "DAILY DEALS")}</b><span>${T("Yenilenmesine", "Resets in")} <i data-etleft>${left()}</i></span></div>
      <div class="et-drow">${cards}<button class="et-dc wk" style="--c:${E.TIERS[E.fxTier(w)].c}" data-m2go="ayakkabi:${sh}"><em>-%20</em><span class="m2-th"><img class="th" src="${E.shoeThumb(sh)}" alt=""></span><b>${SHOES[sh].nm}</b><small class="wk">${T("HAFTANIN TAKIMI", "SET OF THE WEEK")} · ${n}/4</small></button></div></section>`;
  }
  setInterval(() => { const e = document.querySelector("[data-etleft]"); if(e && e.offsetParent) e.textContent = left(); }, 1000);

  /* ================= 2) KOLEKSİYON ================= */
  const KOL_M = [[4, 20, 0], [10, 40, 1], [20, 80, 1], [35, 150, 2], [55, 250, 3], [88, 500, 5]];   // parça sayısı, elmas, sokak kutusu
  const kol = () => (S.kol = S.kol || {set:[], ms:[]});
  const setN = fx => E.ALLP.filter(p => E.pOwns(p, fx)).length;
  const pieces = () => E.kitFx().reduce((t, fx) => t + setN(fx), 0), total = () => E.kitFx().length*4;
  const setRew = fx => [0, 40, 60, 100, 100, 160][E.fxTier(fx)] || 40;   /* 16 Ara 2026: 6 kademe */
  const kolReady = () => E.kitFx().filter(fx => setN(fx) === 4 && !kol().set.includes(fx)).length + KOL_M.filter(m => pieces() >= m[0] && !kol().ms.includes(m[0])).length;
  function kolBtn(){ const r = kolReady();
    return `<button class="et-kb" data-et="kol"><span>📚</span><div><b>${T("KOLEKSİYON", "COLLECTION")}</b><small>${T(`${pieces()}/${total()} parça · takımı tamamla, ödülü al`, `${pieces()}/${total()} pieces · complete sets for rewards`)}</small></div>${r ? `<i>${r}</i>` : ""}<u>›</u></button>`; }
  function kolHtml(){
    const n = pieces(), nx = KOL_M.find(m => n < m[0]) || KOL_M[KOL_M.length - 1];
    const ms = KOL_M.map(m => { const got = kol().ms.includes(m[0]), ok = n >= m[0];
      return `<button class="et-ms ${got ? "got" : ok ? "ok" : ""}" ${ok && !got ? `data-etms="${m[0]}"` : "disabled"}><b>${m[0]}</b><small>${gem(m[1])}${m[2] ? ` +${m[2]}📦` : ""}</small>${got ? "<i>✔</i>" : ok ? `<i>${T("AL", "GET")}</i>` : ""}</button>`; }).join("");
    const sets = E.kitFx().slice().sort((a, b) => setN(b) - setN(a) || E.fxTier(b) - E.fxTier(a)).map(fx => { const c = setN(fx), got = kol().set.includes(fx), R = E.TIERS[E.fxTier(fx)];
      return `<div class="et-set ${c === 4 ? "full" : ""}" style="--c:${R.c}"><div class="et-sh"><b>${SHOES[shoeOf(fx)].nm}</b><em>${R.nm}</em><span>${c}/4</span></div>
        <div class="et-sp">${E.ALLP.map(p => `<button class="${E.pOwns(p, fx) ? "" : "no"}" data-etgo="${p}:${p === "ayakkabi" ? shoeOf(fx) : "ea:" + fx}"><img src="${E.pThumb(p, fx)}" alt=""></button>`).join("")}
        ${got ? `<span class="et-ok">✔ ${T("ALINDI", "CLAIMED")}</span>` : c === 4 ? `<button class="et-b g" data-etset="${fx}">${T("ÖDÜL", "REWARD")} ${gem(setRew(fx))}</button>` : `<span class="et-rw">${gem(setRew(fx))}</span>`}</div></div>`; }).join("");
    return `<div class="et-sheet"><div class="et-top"><b>${n}/${total()}</b><span>${T("parça toplandı", "pieces collected")} · ${T(`sıradaki ödül ${nx[0]} parçada`, `next reward at ${nx[0]}`)}</span><div class="et-bar"><i style="width:${Math.min(100, 100*n/nx[0])}%"></i></div></div>
      <div class="et-msr">${ms}</div><div class="et-lab">${T("TAKIMLAR · 4 parçayı tamamla, ödülünü al", "SETS · collect all 4 pieces for a reward")}</div>${sets}</div>`;
  }

  /* ================= 3) YENİ TARZ ================= */
  function wornNow(){
    const o = [], a = S.acc || {}; if(a.ayakkabi && a.ayakkabi.on) o.push(["a:" + a.ayakkabi.m, SHOES[a.ayakkabi.m] ? SHOES[a.ayakkabi.m].nm : ""]);
    PCS.forEach(p => { const x = a[p]; if(x && x.on && typeof x.c === "string" && x.c.indexOf("ea:") === 0) o.push([p + ":" + x.c, E.pName ? E.pName(p, x.c.slice(3)) : p]); });
    if(S.balls && S.balls.on) o.push(["t:" + S.balls.on, BALLS[S.balls.on].nm() + T(" topu", " ball")]);
    return o;
  }
  const sm = window.startMatch;
  if(typeof sm === "function") window.startMatch = function(){
    const r = sm.apply(this, arguments);
    try{ if(S && typeof M !== "undefined" && M && !M.free && !M.tut){ const w = wornNow();
      if(!S.gorulen) S.gorulen = w.map(x => x[0]);
      else { const nw = w.filter(x => !S.gorulen.includes(x[0])); if(nw.length){ nw.forEach(x => S.gorulen.push(x[0])); M.yeniTarz = nw.map(x => x[1]);
        setTimeout(() => { try{ if(M && M.yeniTarz) banner(T("YENİ TARZ: ", "NEW LOOK: ") + String(M.yeniTarz[0]).toLocaleUpperCase("tr-TR"), "#ffc83d"); }catch(e){} }, 2600); } } } }catch(e){}
    return r; };

  /* ================= 4) HAFTALIK GÖREVLER ================= */
  const WQ = {
    pts:   {ic:"🏀", n:[60, 90], t:n => T(`Toplam ${n} sayı at`, `Score ${n} points in total`)},
    three: {ic:"🔥", n:[10, 14], t:n => T(`${n} üçlük at`, `Hit ${n} threes`)},
    ast:   {ic:"🤝", n:[12, 18], t:n => T(`${n} asist yap`, `Make ${n} assists`)},
    dunk:  {ic:"💥", n:[6, 9],   t:n => T(`${n} smaç yap`, `Throw down ${n} dunks`)},
    steal: {ic:"🖐️", n:[6, 8],   t:n => T(`${n} top çal`, `Get ${n} steals`)},
    win:   {ic:"🏆", n:[3, 4],   t:n => T(`${n} maç kazan`, `Win ${n} games`)},
    train: {ic:"🏋", n:[8, 10],  t:n => T(`${n} antrenman yap`, `Do ${n} training sessions`)},
    mac:   {ic:"👟", n:[5, 6],   t:n => T(`${n} maç oyna`, `Play ${n} games`)},
  };
  window.WQ = WQ;   // 13 Ara 2026: yetenek.js yetenek görevlerini buraya ekler
  const WQ_GEM = 15, WQ_ALL = 30;
  function hafta(){
    if(S.hafta && S.hafta.k === wkKey()) return S.hafta;
    const r = rnd(hashStr("h" + wkKey())), keys = Object.keys(WQ).filter(k => !window.questOk || questOk(k)), pk = [];   // 13 Ara 2026: kilitli yeteneğin görevi çıkmaz
    while(pk.length < 3){ const k = keys[Math.floor(r()*keys.length)]; if(!pk.includes(k) && !(WQ[k].sk !== undefined && pk.some(x => WQ[x].sk !== undefined))) pk.push(k); }   // haftada en çok bir yetenek görevi
    return S.hafta = {k:wkKey(), q:pk.map(k => { const [a, b] = WQ[k].n; return {k, n:a + Math.floor(r()*(b - a + 1)), p:0, got:false}; }), bonus:false};
  }
  const wkAdd = (k, v) => { if(!S || !v) return; hafta().q.forEach(q => { if(q.k === k && !q.got) q.p = Math.min(q.n, q.p + v); }); };
  const wkReady = () => hafta().q.filter(q => !q.got && q.p >= q.n).length;
  const wkLeft = () => { const d = 7 - ((dayN() + 3) % 7); return d; };
  const qa = window.questAdd;
  if(typeof qa === "function") window.questAdd = function(k, v){ const r = qa.apply(this, arguments); try{ wkAdd(k, v); if(k === "train" && v) xp(8); }catch(e){} return r; };
  const cq = window.claimQuest;
  if(typeof cq === "function") window.claimQuest = function(i){ let was = true; try{ was = ensureDaily().q[i].got; }catch(e){} const r = cq.apply(this, arguments);
    try{ if(!was && ensureDaily().q[i].got){ xp(20); save(); } }catch(e){} return r; };
  const tm = window.trackMatch;
  if(typeof tm === "function") window.trackMatch = function(win){ const r = tm.apply(this, arguments);
    try{ wkAdd("mac", 1); xp(win ? 45 : 30);
      if(M && M.yeniTarz){ const f = 30*(1 + S.league)*Math.min(3, M.yeniTarz.length), nm = M.yeniTarz[0]; S.fans += f; M.yeniTarz = null;
        addNews("👟", () => Lg(`Taraftar yeni <b>${nm}</b> tarzına bayıldı: +${f} taraftar.`, `Fans loved your new <b>${nm}</b> look: +${f} fans.`));
        setTimeout(() => { try{ toast(T(`👟 Yeni tarzın konuşuluyor: <b>+${f} taraftar</b>`, `👟 Your new look is the talk of the town: <b>+${f} fans</b>`), "good"); }catch(e){} }, 1800); } }catch(e){}
    return r; };
  function haftaHtml(){
    const h = hafta(), d = ensureDaily();
    const row = (q, Q, i, wk) => { const dn = q.p >= q.n;
      return `<div class="et-q ${q.got ? "got" : ""}"><span>${emo(Q.ic, "")}</span><div><b>${Q.t(q.n)}</b><div class="et-bar"><i style="width:${100*q.p/q.n}%"></i></div></div>
        ${q.got ? `<em>✔</em>` : dn ? `<button class="et-b g" data-${wk ? "etwq" : "quest"}="${i}">${T("AL", "CLAIM")}</button>` : `<small>${q.p}/${q.n}</small>`}</div>`; };
    return `<div class="et-sheet"><div class="et-lab">${T("HAFTALIK", "WEEKLY")} · ${T(`${wkLeft()} gün kaldı`, `${wkLeft()} days left`)} · ${T("her biri", "each")} ${gem(WQ_GEM)} + 40 ${T("yol puanı", "pass XP")}</div>
      ${h.q.map((q, i) => row(q, WQ[q.k], i, true)).join("")}
      <div class="et-all ${h.bonus ? "got" : ""}">${T("Üçünü bitir:", "Finish all three:")} <b>${gem(WQ_ALL)} + 1 ${T("Sokak Kutusu", "Street Box")}</b>${h.bonus ? " ✔" : ""}</div>
      <div class="et-lab" style="margin-top:14px">${T("GÜNLÜK", "DAILY")} · ${T("her biri", "each")} +${fmt(questRew().money)} + 20 ${T("yol puanı", "pass XP")}</div>
      ${d.q.map((q, i) => row(q, QUESTS[q.k], i, false)).join("")}</div>`;
  }
  function wkClaim(i){
    const h = hafta(), q = h.q[i]; if(!q || q.got || q.p < q.n) return; q.got = true; gemAdd(WQ_GEM); xp(40); good();
    toast(T(`📋 Haftalık görev tamam! +${WQ_GEM} elmas`, `📋 Weekly quest done! +${WQ_GEM} gems`), "good");
    if(!h.bonus && h.q.every(x => x.got)){ h.bonus = true; gemAdd(WQ_ALL); tok(1); toast(T(`🎁 Haftanın tüm görevleri: +${WQ_ALL} elmas ve 1 Sokak Kutusu`, `🎁 All weekly quests: +${WQ_ALL} gems and a Street Box`), "good"); }
    save(); renderCareer();
  }

  /* ================= 5) SEZON YOLU ================= */
  const YL = 20, YXP = 100, BILET = 900;
  const yol = () => { if(!S.yol || S.yol.k !== moKey()) S.yol = {k:moKey(), xp:0, f:[], p:[], prem:false}; return S.yol; };
  const ylv = () => Math.min(YL, Math.floor(yol().xp/YXP));
  function xp(n){ if(!S || !n) return; const y = yol(), a = ylv(); y.xp = Math.min(YL*YXP, y.xp + n); if(ylv() > a) setTimeout(() => { try{ toast(T(`⭐ Sezon Yolu: <b>${ylv()}. basamak</b> açıldı!`, `⭐ Season Pass: <b>level ${ylv()}</b> unlocked!`), "good"); }catch(e){} }, 900); }
  const rewF = i => i % 5 === 0 ? {g:10 + i} : i % 5 === 4 ? {b:1} : i % 5 === 2 ? {d:1} : i % 2 ? {m:r10(Math.max(150, lgWage()))} : {g:3};
  const rewP = i => i === YL ? {g:300} : i % 5 === 0 ? {g:80} : i % 4 === 2 ? {b:2} : {g:40};
  const rewTx = w => w.g ? gem(w.g) : w.b ? `📦 ×${w.b}` : w.d ? `🥤 ×${w.d}` : fmt(w.m);
  const give = w => { if(w.g) gemAdd(w.g); if(w.b) tok(w.b); if(w.d) S.items.icecek = (S.items.icecek || 0) + w.d; if(w.m) S.money += w.m; };
  const yolReady = () => { const y = yol(), l = ylv(); let n = 0; for(let i = 1; i <= l; i++){ if(!y.f.includes(i)) n++; if(y.prem && !y.p.includes(i)) n++; } return n; };
  const moLeft = () => { const d = day(); return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate() - d.getDate() + 1; };
  function yolHtml(){
    const y = yol(), l = ylv(), in0 = y.xp - l*YXP;
    const cell = (i, pr) => { const w = pr ? rewP(i) : rewF(i), got = (pr ? y.p : y.f).includes(i), open = i <= l && (!pr || y.prem);
      return `<button class="et-yc ${pr ? "p" : ""} ${got ? "got" : open ? "ok" : ""}" ${open && !got ? `data-etyol="${pr ? "p" : "f"}${i}"` : "disabled"}>${rewTx(w)}${got ? "<i>✔</i>" : open ? `<i>${T("AL", "GET")}</i>` : pr && !y.prem ? "<i>🔒</i>" : ""}</button>`; };
    let rows = ""; for(let i = 1; i <= YL; i++) rows += `<div class="et-yr ${i <= l ? "on" : ""}">${cell(i, false)}<b>${i}</b>${cell(i, true)}</div>`;
    return `<div class="et-sheet"><div class="et-top"><b>${l}/${YL}</b><span>${T("basamak", "level")} · ${l < YL ? `${in0}/${YXP} ${T("puan", "XP")}` : T("tamamlandı!", "complete!")} · ${T(`${moLeft()} gün kaldı`, `${moLeft()} days left`)}</span><div class="et-bar"><i style="width:${l < YL ? in0 : 100}%"></i></div></div>
      <p class="et-how">${T("Maç <b>+30</b> (galibiyet +45) · antrenman <b>+8</b> · günlük görev <b>+20</b> · haftalık görev <b>+40</b>", "Game <b>+30</b> (win +45) · training <b>+8</b> · daily quest <b>+20</b> · weekly quest <b>+40</b>")}</p>
      ${y.prem ? "" : `<button class="et-b bilet" data-et="bilet">⭐ ${T("YILDIZ BİLETİ", "STAR TICKET")} · ${gem(BILET)}<small>${T("Sağ sıradaki tüm ödüller açılır: toplam 1.020 elmas ve 8 kutu", "Unlocks the right column: 1,020 gems and 8 boxes in total")}</small></button>`}
      <div class="et-yh"><span>${T("ÜCRETSİZ", "FREE")}</span><i></i><span class="p">⭐ ${T("YILDIZ BİLETİ", "STAR TICKET")}</span></div>${rows}</div>`;
  }
  function yolClaim(code){
    const y = yol(), pr = code[0] === "p", i = +code.slice(1), arr = pr ? y.p : y.f; if(i > ylv() || arr.includes(i) || (pr && !y.prem)) return;
    arr.push(i); give(pr ? rewP(i) : rewF(i)); try{ SFX.coin(); buzz(10); }catch(e){} save(); renderCareer();
  }
  let ARM = "";
  function bilet(b){
    const y = yol(); if(y.prem) return; if((S.gems || 0) < BILET){ toast(T(`Yeterli elmasın yok (${gem(BILET)} gerekiyor).`, `Not enough gems (${gem(BILET)} needed).`), "bad"); return; }
    if(ARM !== "bilet"){ ARM = "bilet"; b.firstChild.textContent = "⭐ " + T("ONAYLA", "CONFIRM") + " · "; return; }
    ARM = ""; if(!gemSpend(BILET)) return; y.prem = true; good(); toast(T("⭐ Yıldız Bileti açıldı!", "⭐ Star Ticket unlocked!"), "good"); save(); renderCareer();
  }

  /* ================= 6) SIRALAMA ve KART ================= */
  let MET = "o";
  const me = () => ({n:S.name, o:ovr(), p:S.career.pts || 0, b:S.career.best || 0, w:S.career.w || 0, f:Math.round(S.fans || 0), l:S.league, me:1});
  const enc = o => "NSB1-" + btoa(unescape(encodeURIComponent(JSON.stringify([o.n, o.o, o.p, o.b, o.w, o.f, o.l])))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  function dec(s){ try{ s = String(s).trim(); const i = s.indexOf("NSB1-"); if(i < 0) return null; let b = s.slice(i + 5).split(/\s/)[0].replace(/-/g, "+").replace(/_/g, "/"); while(b.length % 4) b += "=";
    const a = JSON.parse(decodeURIComponent(escape(atob(b)))); if(!Array.isArray(a) || typeof a[0] !== "string") return null; const num = v => Math.max(0, Math.min(1e9, Math.round(+v || 0)));
    return {n:a[0].replace(/[<>&"']/g, "").slice(0, 16), o:Math.min(99, num(a[1])), p:num(a[2]), b:Math.min(200, num(a[3])), w:num(a[4]), f:num(a[5]), l:Math.min(LEAGUES.length - 1, num(a[6]))}; }catch(e){ return null; } }
  const METS = [["o", () => T("Yetenek", "Skill")], ["p", () => T("Kariyer sayısı", "Career pts")], ["b", () => T("En iyi maç", "Best game")], ["f", () => T("Taraftar", "Fans")]];
  function siraHtml(){
    const rows = [me()].concat(S.dost || []).sort((a, b) => b[MET] - a[MET]);
    return `<div class="et-sheet"><div class="et-mt">${METS.map(([k, n]) => `<button class="${MET === k ? "on" : ""}" data-etmet="${k}">${n()}</button>`).join("")}</div>
      ${rows.map((r, i) => `<div class="et-sr ${r.me ? "me" : ""}"><i>${i + 1}</i><div><b>${r.n}${r.me ? ` <em>${T("SEN", "YOU")}</em>` : ""}</b><small>${tierOf(r.o)[1]} · ${LEAGUES[r.l] ? LEAGUES[r.l].name : ""}</small></div><span>${fmtM(r[MET])}</span>${r.me ? "" : `<u data-etdel="${(S.dost || []).indexOf(r)}">✕</u>`}</div>`).join("")}
      ${(S.dost || []).length ? "" : `<p class="et-how">${T("Henüz arkadaş eklemedin. Kodunu arkadaşına gönder, onun kodunu aşağıya yapıştır; tabloda yan yana görünürsünüz.", "No friends yet. Send your code to a friend and paste theirs below to appear side by side.")}</p>`}
      <div class="et-add"><input id="etCode" placeholder="${T("Arkadaşının kodu (NSB1-…)", "Friend's code (NSB1-…)")}" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="et-b g" data-et="ekle">${T("EKLE", "ADD")}</button></div>
      <div class="et-2"><button class="et-b" data-et="kod">${T("KODUMU KOPYALA", "COPY MY CODE")}</button><button class="et-b gold" data-et="kart">${T("KARTIMI PAYLAŞ", "SHARE MY CARD")}</button></div>
      ${typeof HN !== "undefined" && HN.gc ? `<button class="et-b d" data-et="gc">🏆 Game Center</button>` : ""}
      <p class="et-how sm">${T("Arkadaşının satırı, kodu oluşturduğu andaki hâlini gösterir; güncellemek için yeni kodunu ekle.", "A friend's row shows their stats when the code was made; add a new code to update it.")}</p></div>`;
  }
  function copy(t){ try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).catch(() => {}); return; } }catch(e){}
    const a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); try{ document.execCommand("copy"); }catch(e){} a.remove(); }
  const KT = { bronz:[["#a9683a", "#6b3a1d", "#2a170c"], "#d08a55", "#ffd2a8", "#8a4f26"], gumus:[["#a3afc8", "#4d5874", "#1b2033"], "#dfe7f2", "#ffffff", "#93a0bd"], altin:[["#f2c14e", "#8a6212", "#2e2105"], "#ffcf40", "#fff1a8", "#d1930c"],
    platin:[["#bfeee8", "#3f8f93", "#0c2a30"], "#5fe0d8", "#c8fff8", "#1f9a96"], elmas:[["#9fd4ff", "#5a4dff", "#1a0838"], "#8fa2ff", "#dfe6ff", "#5a5cf0"], efsane:[["#ffd36b", "#ff6a2a", "#2a0208"], "#ff6a4a", "#ffc0a0", "#c8281a"] };
  /* 12 Ara 2026 (kullanıcı: "kariyerini görebileceğin bir yer olsun; toplam sayıların, üçlüklerin falan gözüktüğü, arkadaşlarla paylaşmalık; yeteneklerin de gözüksün"):
     kart(true) = KARİYERİM: aynı kartın uzun hâli, altında on iki kariyer istatistiği ve kupa/rozet satırı. */
  /* 12 Ara 2026 (kullanıcı: "istatistik ekranını beğenmedim, çok basit oldu"): KARİYERİM baştan çizildi. Uzun, koyu bir poster:
     oyuncu ve yetenek, yetenek ağı (beşgen) + çubuklar, kariyer toplamları, bu sezonun halkaları, lig yolculuğu, kupalar. */
  function kariyer(){
    const W = 720, H = 1560, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), m = me(), [tid, tnm] = tierOf(m.o), K = KT[tid] || KT.bronz, tc = K[1], t1 = K[2], t2 = K[3];
    const [c1, c2] = teamColors(S.team), c = S.career || {}, t = S.tstats || {}, ss = S.seasonStats || {}, gN = c.g || 0, en = LANG === "en";
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const FF = getComputedStyle(document.body).fontFamily, F = (px, w, it) => `${it ? "italic " : ""}${w || 800} ${px}px ${FF}`, up = v => String(v).toLocaleUpperCase(en ? "en-US" : "tr-TR");
    const fit = (tx, px, max, w, it) => { g.font = F(px, w, it); while(g.measureText(tx).width > max && px > 12){ px -= 1; g.font = F(px, w, it); } };
    const tx = (s0, x, y, px, col, al, w, it, max) => { g.textAlign = al || "left"; g.fillStyle = col; if(max) fit(s0, px, max, w, it); else g.font = F(px, w, it); g.fillText(s0, x, y); };
    const dec = v => v.toFixed(1).replace(".", en ? "." : ",");
    const panel = (x, y, w, h, r) => { rr(x, y, w, h, r || 18); g.fillStyle = "rgba(255,255,255,.055)"; g.fill(); g.strokeStyle = "rgba(255,255,255,.09)"; g.lineWidth = 1.5; g.stroke(); };
    const sec = (y, s0) => { g.fillStyle = tc; rr(40, y - 17, 6, 22, 3); g.fill(); tx(s0, 56, y, 22, "#fff", "left", 800); const w = g.measureText(s0).width; const lg = g.createLinearGradient(70 + w, 0, 680, 0); lg.addColorStop(0, tc + "88"); lg.addColorStop(1, tc + "00"); g.fillStyle = lg; g.fillRect(70 + w, y - 8, 610 - w, 2); };
    /* zemin */
    g.save(); rr(0, 0, W, H, 36); g.clip();
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#141b52"); bg.addColorStop(.45, "#0b1034"); bg.addColorStop(1, "#05071a"); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const g1 = g.createRadialGradient(140, 120, 10, 140, 120, 560); g1.addColorStop(0, c1 + "66"); g1.addColorStop(1, c1 + "00"); g.fillStyle = g1; g.fillRect(0, 0, W, 700);
    const g2 = g.createRadialGradient(660, 60, 10, 660, 60, 420); g2.addColorStop(0, tc + "44"); g2.addColorStop(1, tc + "00"); g.fillStyle = g2; g.fillRect(0, 0, W, 520);
    g.strokeStyle = "rgba(255,255,255,.028)"; g.lineWidth = 2; for(let x = -H; x < W + H; x += 26){ g.beginPath(); g.moveTo(x, H); g.lineTo(x + H*.5, 0); g.stroke(); }
    g.fillStyle = c1; g.beginPath(); g.moveTo(0, 0); g.lineTo(230, 0); g.lineTo(0, 150); g.closePath(); g.globalAlpha = .5; g.fill(); g.globalAlpha = 1;
    g.restore(); rr(3, 3, W - 6, H - 6, 34); const bd = g.createLinearGradient(0, 0, W, H); bd.addColorStop(0, t1); bd.addColorStop(.5, t2); bd.addColorStop(1, t1); g.strokeStyle = bd; g.lineWidth = 5; g.stroke();
    /* oyuncu */
    rr(40, 40, 250, 340, 24); g.fillStyle = t1; g.fill(); g.save(); rr(45, 45, 240, 330, 20); g.clip();
    const sg = g.createLinearGradient(0, 45, 0, 375); sg.addColorStop(0, "#232c78"); sg.addColorStop(1, "#080b24"); g.fillStyle = sg; g.fillRect(45, 45, 240, 330);
    const sl = g.createRadialGradient(165, 60, 10, 165, 60, 240); sl.addColorStop(0, "rgba(255,255,255,.4)"); sl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = sl; g.fillRect(45, 45, 240, 330);
    g.fillStyle = "rgba(0,0,0,.35)"; g.beginPath(); g.ellipse(165, 352, 70, 10, 0, 0, Math.PI*2); g.fill();
    const old = ctx; ctx = g; try{ g.save(); g.translate(165 - 80*1.8, 76); g.scale(1.8, 1.8); drawPerson(80, 152, c1, S.skin, "pose", String(S.num), c2, S.acc, 152); g.restore(); }catch(e){ try{ g.restore(); }catch(_){} } finally { ctx = old; }
    g.restore(); tx("#" + S.num, 58, 84, 32, "#fff", "left", 800, true);
    tx(T("KARİYER KARTI", "CAREER CARD").split("").join(" "), 318, 68, 17, tc, "left", 800);
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowOffsetY = 4; tx(up(m.n), 316, 128, 60, "#fff", "left", 800, true, 366); g.shadowOffsetY = 0; g.shadowColor = "transparent";
    const tm = ((document.querySelector("#vHub .kr-team") || {}).textContent || "").trim(); tx(tm, 318, 164, 23, t1, "left", 700, false, 362);
    let cx = 318; [LEAGUES[S.league] ? LEAGUES[S.league].name : "", T("Sezon ", "Season ") + S.season].forEach(s0 => { if(!s0) return; g.font = F(19, 800); const w = Math.min(230, g.measureText(s0).width + 24); rr(cx, 184, w, 38, 10); g.fillStyle = "rgba(255,255,255,.1)"; g.fill(); tx(s0, cx + 12, 210, 19, "#fff", "left", 800, false, w - 20); cx += w + 8; });
    /* yetenek rozeti */
    rr(318, 244, 170, 136, 20); const og = g.createLinearGradient(318, 244, 488, 380); og.addColorStop(0, t1); og.addColorStop(.5, tc); og.addColorStop(1, t2); g.fillStyle = og; g.fill();
    tx(String(m.o), 403, 332, 92, "#10142e", "center", 800, true); tx(up(tnm) + " · " + T("YETENEK", "SKILL"), 403, 364, 16, "#10142e", "center", 800, false, 150);
    [[T("TARAFTAR", "FANS"), fmtM(m.f)], [T("MİLLİ MAÇ", "NATIONAL CAPS"), (S.nat && S.nat.caps) || 0]].forEach(([l, v], i) => { panel(500, 244 + i*71, 180, 65, 16); tx(String(v), 590, 244 + i*71 + 36, 30, "#ffd15c", "center", 800, false, 160); tx(l, 590, 244 + i*71 + 56, 14, "#c3ccf5", "center", 800); });
    /* yetenekler: ağ + çubuklar */
    sec(432, T("YETENEKLER", "SKILLS"));
    const SK = [["sut", T("ŞUT", "SHOT"), "#ff8a3d"], ["ucluk", T("ÜÇLÜK", "THREE"), "#a57bff"], ["pas", T("PAS", "PASS"), "#58b0ff"], ["savunma", T("SAVUNMA", "DEFENCE"), "#3fd08a"], ["hiz", T("HIZ", "SPEED"), "#ffd23d"]], sv = SK.map(([k]) => Math.round((S.skills || {})[k] || 0));
    panel(40, 452, 640, 270, 22); const RX = 190, RY = 596, RR = 96, pt = (i, r) => [RX + Math.sin(i*Math.PI*2/5)*r, RY - Math.cos(i*Math.PI*2/5)*r];
    [.25, .5, .75, 1].forEach(q => { g.beginPath(); for(let i = 0; i < 5; i++){ const [x, y] = pt(i, RR*q); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.strokeStyle = q === 1 ? "rgba(255,255,255,.3)" : "rgba(255,255,255,.12)"; g.lineWidth = 1.5; g.stroke(); });
    for(let i = 0; i < 5; i++){ const [x, y] = pt(i, RR); g.beginPath(); g.moveTo(RX, RY); g.lineTo(x, y); g.strokeStyle = "rgba(255,255,255,.1)"; g.stroke(); }
    g.beginPath(); sv.forEach((v, i) => { const [x, y] = pt(i, RR*Math.max(.08, Math.min(1, v/99))); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); g.fillStyle = tc + "55"; g.fill(); g.strokeStyle = t1; g.lineWidth = 3; g.lineJoin = "round"; g.stroke();
    sv.forEach((v, i) => { const [x, y] = pt(i, RR*Math.max(.08, Math.min(1, v/99))); g.beginPath(); g.arc(x, y, 5, 0, Math.PI*2); g.fillStyle = SK[i][2]; g.fill(); const [lx, ly] = pt(i, RR + 22); tx(SK[i][1].slice(0, 3), lx, ly + 6, 15, "#c3ccf5", "center", 800); });
    SK.forEach(([k, l, col], i) => { const y = 492 + i*44, v = sv[i]; tx(l, 360, y, 17, "#dfe6ff", "left", 800); tx(String(v), 656, y + 2, 26, col, "right", 800);
      rr(360, y + 10, 296, 10, 5); g.fillStyle = "rgba(255,255,255,.1)"; g.fill(); rr(360, y + 10, Math.max(10, 296*Math.min(1, v/99)), 10, 5); const bg2 = g.createLinearGradient(360, 0, 656, 0); bg2.addColorStop(0, col + "99"); bg2.addColorStop(1, col); g.fillStyle = bg2; g.fill(); });
    /* kariyer toplamları */
    sec(766, T("KARİYER", "CAREER"));
    [[T("TOPLAM SAYI", "TOTAL POINTS"), fmtM(c.pts || 0), "#ffd15c"], [T("MAÇ", "GAMES"), gN, "#fff"], [T("GALİBİYET", "WINS"), c.w || 0, "#3fd08a"]].forEach(([l, v, col], i) => { const x = 40 + i*218; panel(x, 786, 204, 124, 20);
      rr(x, 786, 204, 6, 3); g.fillStyle = col; g.fill(); tx(String(v), x + 102, 858, 62, col, "center", 800, true, 186); tx(l, x + 102, 892, 16, "#c3ccf5", "center", 800); });
    [[T("ASİST", "ASSISTS"), c.ast || 0, "#58b0ff"], [T("ÜÇLÜK", "THREES"), t.threes || 0, "#a57bff"], [T("SMAÇ", "DUNKS"), t.dunks || 0, "#ff6a4a"], [T("TOP ÇALMA", "STEALS"), t.steals || 0, "#3fd08a"], [T("BLOK", "BLOCKS"), t.blocks || 0, "#5fe0d8"], [T("EN İYİ MAÇ", "BEST GAME"), c.best || 0, "#ffd15c"]]
      .forEach(([l, v, col], i) => { const x = 40 + i*108.4; panel(x, 922, 98, 92, 16); tx(fmtM(v), x + 49, 964, 34, col, "center", 800, false, 86); tx(l, x + 49, 996, 13, "#c3ccf5", "center", 800, false, 88); });
    /* bu sezon: halkalar */
    sec(1058, T("BU SEZON", "THIS SEASON") + " · " + (ss.g || 0) + " " + T("maç", "games"));
    panel(40, 1078, 640, 170, 22);
    const sg0 = ss.g || 0, ppg = sg0 ? ss.pts/sg0 : 0, pct = ss.att ? ss.made/ss.att : 0, avg = sg0 ? ss.ratingSum/sg0 : 0, wr = sg0 ? ss.w/sg0 : 0;
    [[T("MAÇ BAŞI SAYI", "POINTS / GAME"), sg0 ? dec(ppg) : "-", ppg/30, "#ff8a3d"], [T("ŞUT İSABETİ", "SHOOTING"), ss.att ? "%" + Math.round(pct*100) : "-", pct, "#a57bff"], [T("MAÇ NOTU", "RATING"), sg0 ? dec(avg) : "-", avg/10, "#58b0ff"], [T("GALİBİYET", "WIN RATE"), sg0 ? "%" + Math.round(wr*100) : "-", wr, "#3fd08a"]]
      .forEach(([l, v, q, col], i) => { const x = 120 + i*160, y = 1146; g.lineWidth = 11; g.lineCap = "round"; g.strokeStyle = "rgba(255,255,255,.1)"; g.beginPath(); g.arc(x, y, 46, 0, Math.PI*2); g.stroke();
        if(q > 0){ g.strokeStyle = col; g.beginPath(); g.arc(x, y, 46, -Math.PI/2, -Math.PI/2 + Math.PI*2*Math.max(.02, Math.min(1, q))); g.stroke(); }
        tx(String(v), x, y + 11, 30, "#fff", "center", 800, false, 74); tx(l, x, y + 80, 14, "#c3ccf5", "center", 800, false, 150); });
    /* lig yolculuğu */
    sec(1292, T("LİG YOLCULUĞU", "LEAGUE JOURNEY"));
    const LX = i => 80 + i*112, LY = 1336; g.lineCap = "round"; g.lineWidth = 6; g.strokeStyle = "rgba(255,255,255,.12)"; g.beginPath(); g.moveTo(LX(0), LY); g.lineTo(LX(5), LY); g.stroke();
    if(S.league > 0){ g.strokeStyle = tc; g.beginPath(); g.moveTo(LX(0), LY); g.lineTo(LX(S.league), LY); g.stroke(); }
    LEAGUES.forEach((L, i) => { const on = i <= S.league, cur = i === S.league; if(cur){ const gl = g.createRadialGradient(LX(i), LY, 2, LX(i), LY, 34); gl.addColorStop(0, tc + "aa"); gl.addColorStop(1, tc + "00"); g.fillStyle = gl; g.fillRect(LX(i) - 34, LY - 34, 68, 68); }
      g.beginPath(); g.arc(LX(i), LY, cur ? 17 : 12, 0, Math.PI*2); g.fillStyle = on ? (cur ? t1 : tc) : "#1b2152"; g.fill(); g.strokeStyle = on ? "#10142e" : "rgba(255,255,255,.2)"; g.lineWidth = 2; g.stroke();
      tx(String(i + 1), LX(i), LY + (cur ? 7 : 5), cur ? 19 : 14, on ? "#10142e" : "#7f89c0", "center", 800);
      tx(L.name.replace(/^Kadınlar |^Women's /, ""), LX(i), LY + 44, cur ? 15 : 13, cur ? "#fff" : on ? "#c3ccf5" : "#5d6699", "center", 800, false, 108); });
    /* kupalar */
    sec(1424, T("KUPALAR", "TROPHIES"));
    const AW = typeof AWARDS !== "undefined" ? AWARDS : [], bdN = typeof BADGES !== "undefined" ? BADGES.filter(b => { try{ return b.ok(); }catch(e){ return false; } }).length : 0, bdT = typeof BADGES !== "undefined" ? BADGES.length : 0;
    AW.slice(0, 5).forEach((A, i) => { const n = (S.trophies || []).filter(x => x.id === A.id).length, x = 40 + i*108.4; panel(x, 1442, 98, 70, 16); g.globalAlpha = n ? 1 : .28; tx(A.ic, x + 30, 1478, 30, "#fff", "center", 800); tx("×" + n, x + 68, 1476, 22, n ? "#ffd15c" : "#c3ccf5", "center", 800); g.globalAlpha = 1; tx(A.nm(), x + 49, 1502, 12, n ? "#fff" : "#7f89c0", "center", 800, false, 90); });
    panel(582, 1442, 98, 70, 16); tx(bdN + "/" + bdT, 631, 1478, 24, "#ffd15c", "center", 800, false, 88); tx(T("ROZET", "BADGES"), 631, 1502, 12, "#fff", "center", 800);
    tx("NEXT STAR BASKETBALL", W/2, 1542, 22, "rgba(255,255,255,.75)", "center", 800, true);
    return cv;
  }
  function kart(full){   // Kariyer'deki maden kartın paylaşılabilir resmi
    if(full) return kariyer();
    const W = 720, H = 800, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), m = me(), [tid, tnm] = tierOf(m.o), K = KT[tid] || KT.bronz, [B, tc, t1, t2] = K;
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    const F = (px, w, it) => `${it ? "italic " : ""}${w || 800} ${px}px ${getComputedStyle(document.body).fontFamily}`, up = t => String(t).toLocaleUpperCase(LANG === "en" ? "en-US" : "tr-TR");
    const fit = (t, px, max, w, it) => { g.font = F(px, w, it); while(g.measureText(t).width > max && px > 14){ px -= 2; g.font = F(px, w, it); } };
    g.save(); rr(0, 0, W, H, 34); g.clip();
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, B[0]); bg.addColorStop(0.44, B[1]); bg.addColorStop(1, B[2]); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = "rgba(255,255,255,.05)"; g.lineWidth = 3; for(let x = -H; x < W + H; x += 30){ g.beginPath(); g.moveTo(x, H); g.lineTo(x + H*0.47, 0); g.stroke(); }
    const gl = g.createRadialGradient(120, 0, 10, 120, 0, 520); gl.addColorStop(0, "rgba(255,255,255,.26)"); gl.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gl; g.fillRect(0, 0, W, H);
    g.restore(); rr(3, 3, W - 6, H - 6, 32); g.strokeStyle = t1; g.lineWidth = 5; g.stroke();
    // portre
    rr(40, 40, 290, 380, 22); g.fillStyle = t1; g.fill(); g.save(); rr(46, 46, 278, 368, 18); g.clip();
    const sg = g.createLinearGradient(0, 46, 0, 414); sg.addColorStop(0, "#1a2158"); sg.addColorStop(1, "#090d2a"); g.fillStyle = sg; g.fillRect(46, 46, 278, 368);
    const sl = g.createRadialGradient(185, 70, 10, 185, 70, 250); sl.addColorStop(0, t1 + "aa"); sl.addColorStop(1, t1 + "00"); g.fillStyle = sl; g.fillRect(46, 46, 278, 368);
    const old = ctx, [c1, c2] = teamColors(S.team); ctx = g; try{ g.save(); g.translate(185 - 80*1.95, 66); g.scale(1.95, 1.95); drawPerson(80, 152, c1, S.skin, "pose", String(S.num), c2, S.acc, 152); g.restore(); }catch(e){ try{ g.restore(); }catch(_){} } finally { ctx = old; }
    const rb = g.createLinearGradient(46, 0, 324, 0); rb.addColorStop(0, t2); rb.addColorStop(0.5, t1); rb.addColorStop(1, t2); g.fillStyle = rb; g.fillRect(46, 372, 278, 42);
    g.fillStyle = "#10142e"; g.textAlign = "center"; g.font = F(26, 800, true); g.fillText(up(tnm).split("").join(" "), 185, 402);
    g.restore(); g.textAlign = "left"; g.fillStyle = "#fff"; g.font = F(34, 800, true); g.fillText("#" + S.num, 60, 88);
    // yetenek kutusu
    rr(360, 40, 170, 170, 20); g.fillStyle = "#10142e"; g.fill(); rr(366, 46, 158, 158, 16); const og = g.createLinearGradient(366, 46, 524, 204); og.addColorStop(0, t1); og.addColorStop(0.5, tc); og.addColorStop(1, t2); g.fillStyle = og; g.fill();
    g.textAlign = "center"; g.fillStyle = "#10142e"; g.font = F(104, 800, true); g.fillText(String(m.o), 445, 150); g.font = F(21); g.fillText(T("YETENEK", "SKILL"), 445, 188);
    // isim
    g.textAlign = "left"; g.fillStyle = "#fff"; g.shadowColor = "rgba(0,0,0,.45)"; g.shadowOffsetY = 4; fit(up(m.n), 62, 320, 800, true); g.fillText(up(m.n), 360, 290); g.shadowOffsetY = 0; g.shadowColor = "transparent";
    const tm = (document.querySelector("#vHub .kr-team") || {}).textContent || ""; g.fillStyle = t1; fit(tm.trim(), 25, 320, 700); g.fillText(tm.trim(), 360, 330);
    const chip = (x, t) => { g.font = F(21, 800); const w = g.measureText(t).width + 26; rr(x, 356, w, 42, 10); g.fillStyle = "rgba(10,13,34,.62)"; g.fill(); g.fillStyle = "#fff"; g.fillText(t, x + 13, 385); return x + w + 10; };
    chip(chip(360, LEAGUES[S.league] ? LEAGUES[S.league].name : ""), T("Sezon ", "Season ") + S.season);
    // yetenekler
    const SK = [["sut", T("ŞUT", "SHOT"), "#ff8a3d"], ["ucluk", T("ÜÇLÜK", "THREE"), "#a57bff"], ["pas", T("PAS", "PASS"), "#58b0ff"], ["savunma", T("SAV", "DEF"), "#3fd08a"], ["hiz", T("HIZ", "SPEED"), "#ffd23d"]];
    SK.forEach(([k, l, c], i) => { const x = 40 + i*130, v = Math.round((S.skills || {})[k] || 0); rr(x, 446, 120, 118, 14); g.fillStyle = "rgba(10,13,34,.62)"; g.fill(); g.strokeStyle = t1 + "66"; g.lineWidth = 2; g.stroke();
      g.textAlign = "center"; g.fillStyle = t1; g.font = F(19); g.fillText(l, x + 60, 476); g.fillStyle = c; g.font = F(48); g.fillText(String(v), x + 60, 526);
      g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(x + 14, 540, 92, 8); g.fillStyle = c; g.fillRect(x + 14, 540, 92*Math.min(1, v/99), 8); });
    // kariyer
    [[T("KARİYER SAYISI", "CAREER PTS"), fmtM(m.p)], [T("EN İYİ MAÇ", "BEST GAME"), m.b], [T("GALİBİYET", "WINS"), m.w], [T("TARAFTAR", "FANS"), fmtM(m.f)]].forEach(([l, v], i) => { const x = 40 + i*162.5;
      rr(x, 586, 152.5, 108, 14); g.fillStyle = "rgba(10,13,34,.62)"; g.fill(); g.textAlign = "center"; g.fillStyle = "#ffd15c"; fit(String(v), 44, 136); g.fillText(String(v), x + 76, 640); g.fillStyle = "#dfe6ff"; g.font = F(16, 800); g.fillText(l, x + 76, 674); });
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = F(30, 800, true); g.fillText("NEXT STAR BASKETBALL", W/2, 756);
    return cv;
  }
  function kartShow(full){
    const cv = kart(full), url = cv.toDataURL("image/png");
    showSheet(`<div class="et-sheet"><img class="et-kart" src="${url}" alt=""><p class="et-how sm">${T("Paylaş düğmesi çalışmazsa resme basılı tutup kaydedebilirsin.", "If sharing doesn't work, press and hold the image to save it.")}</p></div>`,
      [{t:T("PAYLAŞ", "SHARE"), cls:"green", f:() => { try{ cv.toBlob(b => { const f = new File([b], "nsb-kart.png", {type:"image/png"});
        if(navigator.canShare && navigator.canShare({files:[f]})) navigator.share({files:[f], title:"Next Star Basketball"}).catch(() => {}); else { const a = document.createElement("a"); a.href = url; a.download = "nsb-kart.png"; a.click(); } }); }catch(e){} }}, {t:T("KAPAT", "CLOSE"), cls:"ghost"}],
      {cls:"dolap", top:`<span class="tag yellow">${full ? T("KARİYERİM", "MY CAREER") : T("OYUNCU KARTIM", "MY PLAYER CARD")}</span>`});
  }

  /* ================= sayfalar ve bağlama ================= */
  let OPEN = null;
  const PAGES = {kol:[kolHtml, () => T("KOLEKSİYON", "COLLECTION")], hafta:[haftaHtml, () => T("GÖREVLER", "QUESTS")], yol:[yolHtml, () => T("SEZON YOLU", "SEASON PASS")], sira:[siraHtml, () => T("SIRALAMA", "LEADERBOARD")]};
  function open(k){ OPEN = k; ARM = "";
    showSheet(`<div id="etBox">${emoHtml(PAGES[k][0]())}</div>`, [{t:T("KAPAT", "CLOSE"), cls:"ghost", f:() => { OPEN = null; }}], {cls:"dolap et-modal", top:`<span class="tag yellow">${PAGES[k][1]()}</span>`}); }
  function repaint(){ const b = document.getElementById("etBox"); if(b && OPEN){ const v = b.querySelector("#etCode"), tx = v ? v.value : ""; b.innerHTML = emoHtml(PAGES[OPEN][0]()); const n = b.querySelector("#etCode"); if(n) n.value = tx; } }
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-et], [data-etms], [data-etset], [data-etgo], [data-etwq], [data-etyol], [data-etmet], [data-etdel], #etBox [data-quest]"); if(!b || !S) return; const d = b.dataset;
    if(d.quest != null){ setTimeout(repaint, 30); return; }
    if(d.et === "kol" || d.et === "hafta" || d.et === "yol" || d.et === "sira"){ tap(); open(d.et); return; }
    if(d.etms){ const m = KOL_M.find(x => x[0] === +d.etms); if(m && pieces() >= m[0] && !kol().ms.includes(m[0])){ kol().ms.push(m[0]); gemAdd(m[1]); if(m[2]) tok(m[2]); good(); save(); renderCareer(); } }
    else if(d.etset){ const fx = d.etset; if(setN(fx) === 4 && !kol().set.includes(fx)){ kol().set.push(fx); gemAdd(setRew(fx)); S.fans += 150*[0, 1, 2, 3, 3, 4][E.fxTier(fx)]; good(); toast(T(`📚 <b>${SHOES[shoeOf(fx)].nm}</b> takımı tamam: +${setRew(fx)} elmas, +${150*E.fxTier(fx)} taraftar`, `📚 <b>${SHOES[shoeOf(fx)].nm}</b> set complete: +${setRew(fx)} gems, +${150*E.fxTier(fx)} fans`), "good"); save(); renderCareer(); } }
    else if(d.etgo){ OPEN = null; closeModalNow(); if(window.M2 && M2.go){ const i = d.etgo.indexOf(":"); setTab("vShop"); M2.go(d.etgo.slice(0, i), d.etgo.slice(i + 1)); } return; }
    else if(d.etwq != null) wkClaim(+d.etwq);
    else if(d.etyol) yolClaim(d.etyol);
    else if(d.et === "bilet"){ bilet(b); if(ARM) return; }
    else if(d.etmet){ MET = d.etmet; tap(); }
    else if(d.etdel != null){ S.dost.splice(+d.etdel, 1); save(); }
    else if(d.et === "ekle"){ const inp = document.getElementById("etCode"), f = dec(inp ? inp.value : "");
      if(!f){ toast(T("Kod okunamadı. NSB1- ile başlayan kodun tamamını yapıştır.", "Couldn't read that code. Paste the whole code starting with NSB1-."), "bad"); return; }
      S.dost = (S.dost || []).filter(x => x.n !== f.n); if(S.dost.length >= 30) S.dost.shift(); S.dost.push(f); if(inp) inp.value = ""; save(); toast(T(`<b>${f.n}</b> tabloya eklendi.`, `<b>${f.n}</b> added.`), "good"); }
    else if(d.et === "kod"){ copy(enc(me())); toast(T("Kodun kopyalandı; arkadaşına gönder.", "Code copied; send it to a friend."), "good"); return; }
    else if(d.et === "kart"){ OPEN = null; closeModalNow(); setTimeout(kartShow, 80); return; }
    else if(d.et === "ozet"){ tap(); kartShow(true); return; }
    else if(d.et === "gc"){ try{ HN.post({t:"gcui"}); }catch(e){} return; }
    repaint();
  });

  /* Kariyer sayfasındaki üç düğme */
  function hubRow(){
    const v = document.getElementById("vHub"), t = v && v.querySelector(".y-tiles"); if(!t || !S) return; const old = v.querySelector(".et-row"); if(old) old.remove();
    const y = yol(), l = ylv(), yr = yolReady(), wr = wkReady(), h = hafta(), dn = h.q.filter(q => q.got).length;
    t.insertAdjacentHTML("afterend", `<div class="et-row">
      <button data-et="yol"><span>⭐</span><b>${T("SEZON YOLU", "SEASON PASS")}</b><small>${T("Basamak", "Level")} ${l}/${YL}</small><div class="et-bar"><i style="width:${l < YL ? y.xp - l*YXP : 100}%"></i></div>${yr ? `<i class="n">${yr}</i>` : ""}</button>
      <button data-et="hafta"><span>📋</span><b>${T("GÖREVLER", "QUESTS")}</b><small>${T("Haftalık", "Weekly")} ${dn}/3</small><div class="et-bar"><i style="width:${100*h.q.reduce((s, q) => s + q.p/q.n, 0)/3}%"></i></div>${wr ? `<i class="n">${wr}</i>` : ""}</button>
      <button data-et="sira"><span>🏅</span><b>${T("SIRALAMA", "RANKING")}</b><small>${(S.dost || []).length ? T(`${(S.dost || []).length} arkadaş`, `${(S.dost || []).length} friends`) : T("Arkadaş ekle", "Add friends")}</small></button>
      <button data-et="ozet" class="et-wide"><span>📊</span><div><b>${T("KARİYERİM", "MY CAREER")}</b><small>${T(`${S.career.g || 0} maç · ${fmtM(S.career.pts || 0)} sayı · ${fmtM((S.tstats || {}).threes || 0)} üçlük · paylaş`, `${S.career.g || 0} games · ${fmtM(S.career.pts || 0)} pts · ${fmtM((S.tstats || {}).threes || 0)} threes · share`)}</small></div><u>›</u></button></div>`);
    const row = v.querySelector(".et-row"); try{ row.innerHTML = emoHtml(row.innerHTML); }catch(e){}
  }
  ["renderCareer", "renderHub"].forEach(fn => { const o = window[fn]; if(typeof o === "function") window[fn] = function(){ const r = o.apply(this, arguments); try{ hubRow(); }catch(e){ console.error("[etkinlik]", e); } return r; }; });

  const css = document.createElement("style");
  css.textContent = `
  .et-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:10px 0 0}
  .et-row button.et-wide{grid-column:1/-1;display:flex;align-items:center;gap:10px;padding:9px 12px;text-align:left} .et-row button.et-wide>div{flex:1;min-width:0} .et-row button.et-wide b{margin:0;font-size:14px} .et-row button.et-wide small{margin:3px 0 0;overflow:hidden;text-overflow:ellipsis} .et-row button.et-wide u{text-decoration:none;font:800 22px/1 var(--ui);color:#ffd15c}
  .et-row button{position:relative;padding:9px 6px 8px;border:0;border-radius:14px;background:linear-gradient(180deg,#27318a,#161c5a);box-shadow:inset 0 0 0 2px #3b4ab0,0 4px 0 #070b26;color:#fff;font-family:var(--ui);text-align:center;cursor:pointer;min-width:0}
  .et-row button>span{display:block;font-size:22px;line-height:1.1} .et-row button>span img{width:24px;height:24px}
  .et-row b{display:block;margin-top:3px;font:800 12px/1.1 var(--display,var(--ui));letter-spacing:.3px;white-space:nowrap} .et-row small{display:block;margin:2px 0 5px;font:700 10px/1 var(--ui);color:#c3ccf5;white-space:nowrap}
  .et-row .n,.et-kb>i{position:absolute;right:-4px;top:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#ff4d5e;color:#fff;font:800 11px/20px var(--ui);font-style:normal;box-shadow:0 2px 0 #8a1220}
  .et-bar{height:7px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden} .et-bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ffc83d,#ff8a2a)}
  .et-deal{margin-top:10px;padding:8px 0 4px;border-radius:16px;background:linear-gradient(160deg,#3a1d6e,#1a1452);box-shadow:inset 0 0 0 2px #7b5cff}
  .et-dh{display:flex;align-items:center;justify-content:space-between;padding:0 10px 6px;font:700 10.5px/1 var(--ui);color:#d6ccff} .et-dh b{font:800 13px/1 var(--display,var(--ui));color:#ffc83d;letter-spacing:.4px} .et-dh i{font-style:normal;font-weight:800;color:#fff;font-variant-numeric:tabular-nums}
  .et-drow{display:flex;gap:7px;padding:2px 10px 6px;overflow-x:auto;scrollbar-width:none} .et-drow::-webkit-scrollbar{display:none}
  .et-dc{position:relative;flex:none;width:104px;padding:16px 4px 6px;border:0;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 26%,#151b55),#0f1444);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 70%,#1b2550);color:#fff;font-family:var(--ui);text-align:center;cursor:pointer}
  .et-dc em{position:absolute;left:5px;top:5px;padding:2px 5px;border-radius:6px;background:#ff4d5e;font:800 10px/1.1 var(--ui);font-style:normal}
  .et-dc .m2-th{height:46px;display:grid;place-items:center} .et-dc .m2-th img.th{width:100%;height:46px;object-fit:contain} .et-dc .m2-th canvas,.et-dc .m2-th svg{width:44px!important;height:44px!important;border-radius:9px}
  .et-dc b{display:block;font:800 11px/1.1 var(--ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .et-dc small{display:inline-flex;align-items:center;gap:3px;margin-top:4px;padding:3px 5px;border-radius:7px;background:rgba(0,0,0,.4);font:800 10px/1 var(--ui);white-space:nowrap} .et-dc small img{width:11px;height:11px} .et-dc small s{opacity:.55;font-weight:700}
  .et-dc small.ok{background:#2fbf71} .et-dc small.wk{background:#7b5cff;font-size:8px}
  .m2-it>em{position:absolute;right:5px;bottom:27px;padding:2px 4px;border-radius:5px;background:#ff4d5e;font:800 9px/1 var(--ui);font-style:normal;color:#fff}
  .et-kb{position:relative;display:flex;align-items:center;gap:9px;width:100%;margin-top:12px;padding:9px 10px;border:0;border-radius:14px;background:linear-gradient(160deg,#2a2f8a,#141a52);box-shadow:inset 0 0 0 2px #ffc83d;color:#fff;font-family:var(--ui);text-align:left;cursor:pointer}
  .et-kb>span{font-size:26px} .et-kb>span img{width:28px;height:28px} .et-kb div{flex:1;min-width:0} .et-kb b{display:block;font:800 14px/1.1 var(--display,var(--ui));letter-spacing:.4px} .et-kb small{display:block;font:700 10.5px/1.2 var(--ui);color:#c3ccf5} .et-kb u{text-decoration:none;font:800 20px/1 var(--ui);color:#ffc83d}
  .et-sheet{font-family:var(--ui);color:#fff;text-align:left} .et-sheet *{box-sizing:border-box} .et-sheet button{font-family:var(--ui);cursor:pointer}
  .et-top{padding:10px;border-radius:13px;background:#0f1444} .et-top>b{font:800 26px/1 var(--display,var(--ui));color:#ffc83d;margin-right:6px} .et-top>span{font:700 11px/1 var(--ui);color:#c3ccf5} .et-top .et-bar{margin-top:7px;height:9px}
  .et-lab{margin:12px 0 6px;font:800 10.5px/1.2 var(--ui);letter-spacing:.6px;color:#8f9ad0} .et-lab img{width:11px;height:11px}
  .et-how{margin:8px 2px;font:600 11.5px/1.35 var(--ui);color:#c3ccf5} .et-how.sm{font-size:10px;color:#8f9ad0} .et-how b{color:#ffc83d}
  .et-b{display:inline-flex;align-items:center;justify-content:center;gap:4px;padding:9px 10px;border:0;border-radius:10px;background:#3558ff;box-shadow:0 3px 0 #1b2f9e;color:#fff;font:800 11.5px/1 var(--ui);white-space:nowrap}
  .et-b img{width:13px;height:13px} .et-b.g{background:#2fbf71;box-shadow:0 3px 0 #17804a} .et-b.gold{background:#ffc83d;color:#3a2600;box-shadow:0 3px 0 #a87400} .et-b.d{width:100%;margin-top:8px;background:#1a2260;box-shadow:inset 0 0 0 2px #3b4ab0}
  .et-msr{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin-top:8px}
  .et-ms{position:relative;padding:6px 1px;border:0;border-radius:9px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;color:#8f9ad0;text-align:center} .et-ms b{display:block;font:800 14px/1 var(--display,var(--ui))} .et-ms small{display:block;margin-top:3px;font:800 8.5px/1.1 var(--ui);white-space:nowrap} .et-ms small img{width:9px;height:9px}
  .et-ms.ok{box-shadow:inset 0 0 0 2px #2fbf71;color:#fff;background:#14512f} .et-ms.got{opacity:.55;color:#fff} .et-ms i{display:block;margin-top:3px;font:800 9px/1 var(--ui);font-style:normal;color:#2ee59d}
  .et-set{margin-bottom:6px;padding:7px 8px;border-radius:12px;background:linear-gradient(180deg,color-mix(in srgb,var(--c) 14%,#141a52),#0f1444);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 55%,#1b2550)} .et-set.full{box-shadow:inset 0 0 0 2px var(--c),0 0 10px color-mix(in srgb,var(--c) 45%,transparent)}
  .et-sh{display:flex;align-items:center;gap:6px} .et-sh b{font:800 13px/1 var(--ui)} .et-sh em{font:800 8.5px/1 var(--ui);font-style:normal;color:var(--c);letter-spacing:.4px} .et-sh span{margin-left:auto;font:800 12px/1 var(--ui);color:#ffc83d}
  .et-sp{display:grid;grid-template-columns:repeat(4,44px) 1fr;gap:5px;align-items:center;margin-top:5px} .et-sp>button{height:34px;padding:2px;border:0;border-radius:8px;background:rgba(0,0,0,.35)} .et-sp>button img{width:100%;height:100%;object-fit:contain;display:block} .et-sp>button.no img{filter:grayscale(1) brightness(.5);opacity:.6}
  .et-sp>.et-b{justify-self:end;padding:8px 7px;font-size:10.5px} .et-ok{justify-self:end;font:800 10.5px/1 var(--ui);color:#2ee59d} .et-rw{justify-self:end;font:800 11px/1 var(--ui);color:#aeb8ee;display:inline-flex;gap:3px;align-items:center} .et-rw img{width:12px;height:12px}
  .et-q{display:flex;align-items:center;gap:9px;margin-bottom:6px;padding:8px 9px;border-radius:12px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a} .et-q.got{opacity:.55}
  .et-q>span{font-size:22px;flex:none} .et-q>span img{width:24px;height:24px} .et-q>div{flex:1;min-width:0} .et-q b{display:block;margin-bottom:5px;font:800 12.5px/1.15 var(--ui)} .et-q>small{font:800 11px/1 var(--ui);color:#aeb8ee} .et-q>em{font-style:normal;color:#2ee59d;font-weight:800}
  .et-all{padding:8px 10px;border-radius:11px;background:#2a1f66;box-shadow:inset 0 0 0 2px #7b5cff;font:700 11.5px/1.2 var(--ui);color:#d6ccff} .et-all b{color:#fff} .et-all img{width:12px;height:12px} .et-all.got{opacity:.6}
  .et-b.bilet{display:block;width:100%;margin:6px 0 4px;padding:11px 8px;background:linear-gradient(180deg,#ffd45c,#ff9d2a);color:#3a2600;box-shadow:0 4px 0 #a85a00;font-size:14px} .et-b.bilet small{display:block;margin-top:4px;font:700 10px/1.2 var(--ui);white-space:normal}
  .et-yh{display:grid;grid-template-columns:1fr 34px 1fr;gap:6px;margin:10px 0 5px;font:800 10px/1 var(--ui);letter-spacing:.5px;color:#8f9ad0;text-align:center} .et-yh .p{color:#ffc83d}
  .et-yr{display:grid;grid-template-columns:1fr 34px 1fr;gap:6px;align-items:center;margin-bottom:5px} .et-yr>b{height:34px;border-radius:50%;background:#1a2260;box-shadow:inset 0 0 0 2px #2c3a8a;display:grid;place-items:center;font:800 13px/1 var(--display,var(--ui));color:#8f9ad0} .et-yr.on>b{background:#ffc83d;color:#3a2600;box-shadow:none}
  .et-yc{display:flex;align-items:center;justify-content:center;gap:5px;height:40px;padding:0 6px;border:0;border-radius:10px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;color:#aeb8ee;font:800 12px/1 var(--ui);white-space:nowrap} .et-yc img{width:13px;height:13px}
  .et-yc.p{background:#2a2140;box-shadow:inset 0 0 0 2px #6b5320} .et-yc.ok{background:#14512f;box-shadow:inset 0 0 0 2px #2fbf71;color:#fff} .et-yc.got{opacity:.5;color:#fff} .et-yc i{font-style:normal;font-size:10px;color:#2ee59d;margin-left:2px}
  .et-mt{display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:8px} .et-mt button{padding:8px 2px;border:0;border-radius:9px;background:#141a52;box-shadow:inset 0 0 0 2px #2c3a8a;color:#c3ccf5;font:800 10px/1 var(--ui)} .et-mt button.on{background:#fff;color:#141b3c;box-shadow:none}
  .et-sr{display:flex;align-items:center;gap:9px;margin-bottom:5px;padding:8px 10px;border-radius:12px;background:#0f1444} .et-sr.me{background:#27318a;box-shadow:inset 0 0 0 2px #ffc83d}
  .et-sr>i{width:24px;font:800 16px/1 var(--display,var(--ui));font-style:normal;color:#ffc83d;text-align:center} .et-sr>div{flex:1;min-width:0} .et-sr b{display:block;font:800 13.5px/1.1 var(--ui)} .et-sr b em{font-style:normal;font-size:9px;padding:2px 4px;border-radius:5px;background:#ffc83d;color:#3a2600;vertical-align:middle} .et-sr small{font:700 10px/1.2 var(--ui);color:#aeb8ee}
  .et-sr>span{font:800 16px/1 var(--display,var(--ui))} .et-sr>u{text-decoration:none;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.12);display:grid;place-items:center;font-size:10px;cursor:pointer}
  .et-add{display:flex;gap:6px;margin-top:10px} .et-add input{flex:1;min-width:0;padding:10px;border:0;border-radius:10px;background:#fff;color:#141b3c;font:700 13px/1 var(--ui)}
  .et-2{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px} .et-2 .et-b{padding:12px 4px}
  .et-kart{display:block;width:100%;border-radius:14px}`;
  document.head.appendChild(css);

  window.ET = {off, dealsHtml, kolBtn, open, xp, deals, enc, dec, kart};
})();
