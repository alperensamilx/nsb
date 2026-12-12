/* mini.js — 12 Ara 2026 (kullanıcı: "mini oyunlar eklemek istiyorum; takım arkadaşlarıyla, kız arkadaşınla ya da ailenle ilişkini geliştirebilecek,
   onlarla gidilen mini ama saran küçük oyunlar" → "mini oyunları yapalım: lunapark, horse ve bahçede bire bir").
   Yaşam › İlişkiler'de üç kutu:
     luna  = Lunapark Atışı (sevgilinle): hareket eden sepete 5 top; 3 isabet kazanır.
     horse = H-O-R (takım arkadaşınla): aynı yerden sırayla şut; o atıp sen kaçırırsan harf alırsın; 3 harf alan kaybeder.
     bire  = Bahçede Bire Bir (babanla): hücumda kayan yeşil bölge, savunmada daralan halkayla blok; 4 sayıya ilk ulaşan kazanır.
   Ödül haftada bir kez verilir (S.mini[oyun] = hafta); sonrası ödülsüz tekrar. Çizim oyunun kendi drawPerson / drawBall'u ile yapılır. */
(() => {
  "use strict";
  if(typeof drawPerson !== "function" || typeof drawBall !== "function") return;
  const T = (tr, en) => Lg(tr, en), W = 360, H = 640, FL = 500, RIM = {x:296, y:292};
  const fem = () => !!(window.KADIN && KADIN.f());
  const st = () => (S.mini = S.mini || {}), played = k => st()[k] === absW();
  /* 12 Ara 2026 (kullanıcı: "bahçede basket oynarken sesler maçtaki gibi olmasın"): bahçedeki bire birde salon sesleri yerine kendi sade sesleri:
     yumuşak atış hışırtısı, zincir file şıkırtısı, demir çember tıngırtısı, el şaplağı ve arada bir kuş cıvıltısı. */
  let AC = null; const acx = () => { try { if(!soundOn) return null; AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); return AC; } catch(e){ return null; } };
  const tone = (f0, f1, d, type, v, dl) => { const a = acx(); if(!a) return; const t = a.currentTime + (dl || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || "sine";
    o.frequency.setValueAtTime(f0, t); if(f1) o.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.03); };
  const hiss = (fq, q, d, v, dl, kind) => { const a = acx(); if(!a) return; const t = a.currentTime + (dl || 0), n = Math.max(1, Math.floor(a.sampleRate*d)), b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0);
    for(let i = 0; i < n; i++) ch[i] = (Math.random()*2 - 1)*(1 - i/n); const src = a.createBufferSource(); src.buffer = b; const fl = a.createBiquadFilter(); fl.type = kind || "bandpass"; fl.frequency.value = fq; fl.Q.value = q;
    const g = a.createGain(); g.gain.value = v; src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(t); };
  const YARD = {
    tap(){ tone(520, 420, .05, "sine", .05); },
    pass(){ hiss(900, .7, .14, .07, 0, "lowpass"); },
    swish(){ [0, .045, .1, .17].forEach((dl, i) => hiss(4200 + i*500, 5, .06, .11 - i*.02, dl)); tone(2300, 1700, .09, "triangle", .025, .02); },
    rim(){ tone(310, 250, .22, "triangle", .12); tone(742, 690, .16, "sine", .05); hiss(2600, 3, .05, .05); },
    block(){ hiss(1400, 1, .07, .2, 0, "lowpass"); tone(150, 90, .12, "sine", .14); },
    bird(){ const b = 2600 + Math.random()*900; [0, .11, .22].forEach((dl, i) => tone(b + i*140, b + 420 + i*140, .07, "sine", .022, dl)); }
  };
  let birdT = 0;
  const snd = n => { try{ if(G && G.k === "bire" && YARD[n]) return YARD[n](); SFX[n](); }catch(e){} }, clampN = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, u) => a + (b - a)*u;
  const DEF = {
    luna:  {nm:() => T("Lunapark Atışı", "Carnival Toss"), who:() => T("Sevgilinle", "With your partner"), how:() => T("Sepet tam ortadayken dokun", "Tap when the basket is in the middle"), rw:() => T("+8 moral · sevgilin mutlu olur", "+8 morale · your partner is happy"), col:"#ff5c8a"},
    horse: {nm:() => "H-O-R", who:() => T("Takım arkadaşınla", "With a teammate"), how:() => T("İbre yeşildeyken dokun", "Tap when the marker is in the green"), rw:() => T("+6 takım uyumu · +5 moral", "+6 chemistry · +5 morale"), col:"#58b0ff"},
    bire:  {nm:() => T("Bahçede Bire Bir", "Backyard One-on-One"), who:() => T("Babanla", "With your dad"), how:() => T("Hücum: yeşilde dokun · Savunma: halka daralınca dokun", "Offence: tap in the green · Defence: tap as the ring closes"), rw:() => T("+7 moral · ailenle aran düzelir", "+7 morale · closer to your family"), col:"#3fd08a"},
  };
  const IC = {
    luna: `<svg viewBox="0 0 68 51"><rect width="68" height="51" rx="10" fill="#3a1a52"/><path d="M6 14h56l-4 8H10z" fill="#ff5c8a"/><path d="M14 14h8l-1 8h-7zM30 14h8v8h-8zM46 14h8l1 8h-8z" fill="#fff"/><path d="M22 30h24l-4 14H26z" fill="#d99a5a"/><ellipse cx="34" cy="30" rx="12" ry="3.4" fill="#7a4a22"/><circle cx="34" cy="24" r="6" fill="#ff8a3d"/><path d="M28 24h12M34 18v12" stroke="#7a2f08" stroke-width="1.2"/></svg>`,
    horse: `<svg viewBox="0 0 68 51"><rect width="68" height="51" rx="10" fill="#16305c"/><text x="34" y="24" text-anchor="middle" font-family="Arial" font-weight="900" font-size="15" fill="#fff">H·O·R</text><path d="M20 34h28" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round"/><path d="M24 34l3 10M34 34v10M44 34l-3 10M26 40h16" stroke="#fff" stroke-width="1.4" fill="none"/></svg>`,
    bire: `<svg viewBox="0 0 68 51"><rect width="68" height="51" rx="10" fill="#1f4a34"/><path d="M0 40h68v11H0z" fill="#3fa05a"/><path d="M40 12h22v22H40z" fill="#f4ead8"/><path d="M36 14l15-10 15 10z" fill="#c8402a"/><rect x="47" y="18" width="9" height="7" fill="#fff" stroke="#c8402a"/><path d="M46 27h11" stroke="#ff8a3d" stroke-width="2"/><circle cx="18" cy="30" r="7" fill="#ff8a3d"/><path d="M11 30h14M18 23v14" stroke="#7a2f08" stroke-width="1.2"/></svg>`,
  };
  function tile(k){ const D = DEF[k], p = played(k);
    return `<button class="yz-tile mn-tile" data-mn="${k}" style="--mnc:${D.col}"><i>${IC[k]}</i><span><b>${D.nm()}</b><small>${D.who()} · ${p ? T("bu hafta oynadın, ödülsüz tekrar", "played this week, replay for fun") : D.rw()}</small></span><u>${T("OYNA", "PLAY")}</u></button>`; }

  /* ---------- çizim yardımcıları ---------- */
  let ov = null, cv = null, g = null, raf = 0, G = null, lastT = 0, FF = "sans-serif";
  const F = (px, w, it) => `${it ? "italic " : ""}${w || 800} ${px}px ${FF}`;
  const tx = (s, x, y, px, col, al, w, it) => { g.font = F(px, w, it); g.textAlign = al || "center"; g.fillStyle = col; g.fillText(s, x, y); };
  const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const withG = (f, fn) => { const K = window.KADIN; if(!K) return fn(); const o = K.f; K.f = () => f; try{ return fn(); } finally { K.f = o; } };
  /* kişi: (x, y) ayak noktası; pose "to" hedefi ekran koordinatıyla verilir */
  function person(o){
    const s = o.s || .9, face = o.face || 1, old = ctx; let pose = o.pose || null;
    if(pose && pose.bx != null) pose = {k:pose.k, both:pose.both, tx:o.x + (pose.bx - o.x)*face/s, ty:FLOOR + (pose.by - o.y)/s};
    ctx = g; try{ g.save(); g.translate(o.x, o.y); g.scale(s*face, s); g.translate(-o.x, -FLOOR);
      drawPerson(o.x, FLOOR - (o.jump || 0)/s, o.col, o.skin, o.role || "mate", o.num == null ? "" : String(o.num), o.sh, o.acc, FLOOR, pose); g.restore(); }
    catch(e){ try{ g.restore(); }catch(_){} } finally { ctx = old; }
  }
  const meP = o => { const [c1, c2] = teamColors(S.team); person(Object.assign({col:c1, sh:c2, skin:S.skin, role:"pose", num:S.num, acc:S.acc}, o)); };
  function ball(x, y, k, ang){ const old = ctx; ctx = g; try{ g.save(); g.translate(x, y); g.scale(k || 1, k || 1); g.translate(-x, -y); drawBall({x, y, ang:ang || 0}); g.restore(); }catch(e){ try{ g.restore(); }catch(_){} } finally { ctx = old; } }
  function hoop(pole){
    const {x, y} = RIM; g.fillStyle = pole || "#3b4466"; g.fillRect(x + 30, y - 40, 8, FL - y + 40); g.fillRect(x + 16, y - 6, 18, 6);
    rr(x + 12, y - 62, 8, 78, 3); g.fillStyle = "#f4f6ff"; g.fill(); g.strokeStyle = "#c8402a"; g.lineWidth = 2; g.strokeRect(x + 13, y - 30, 6, 22);
    g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.4; for(let i = 0; i <= 4; i++){ g.beginPath(); g.moveTo(x - 16 + i*7, y); g.lineTo(x - 10 + i*4.4, y + 26); g.stroke(); }
    g.beginPath(); g.moveTo(x - 14, y + 9); g.lineTo(x + 10, y + 9); g.moveTo(x - 12, y + 18); g.lineTo(x + 8, y + 18); g.stroke();
    g.strokeStyle = "#ff6a2a"; g.lineWidth = 4; g.lineCap = "round"; g.beginPath(); g.moveTo(x - 17, y); g.lineTo(x + 13, y); g.stroke();
  }
  /* şut: el → çember; isabetse fileden geçer, değilse çemberden seker */
  const newShot = (x0, y0, made, dur) => ({x0, y0, made, dur:dur || .85, t:0, hit:false});
  function shotPos(sa){ const u = sa.t/sa.dur, txx = sa.made ? RIM.x - 2 : RIM.x - 15, tyy = RIM.y - 4;
    if(u <= 1) return {x:lerp(sa.x0, txx, u), y:lerp(sa.y0, tyy, u) - 150*4*u*(1 - u)*.5, a:u*9};
    const v = (u - 1)*sa.dur; return sa.made ? {x:txx, y:Math.min(FL - 9, tyy + v*v*900), a:9} : {x:txx - v*150, y:Math.min(FL - 9, tyy - v*230 + v*v*900), a:9 - v*8}; }
  const shotDone = sa => sa.t > sa.dur + .75;
  function meter(pos, z0, z1, col){
    const x = 40, w = 280, y = 574; rr(x - 6, y - 8, w + 12, 30, 15); g.fillStyle = "rgba(6,9,30,.82)"; g.fill();
    rr(x, y, w, 14, 7); g.fillStyle = "#2a3170"; g.fill(); rr(x + w*z0, y, w*(z1 - z0), 14, 7); g.fillStyle = col || "#3fd08a"; g.fill();
    g.fillStyle = "#fff"; rr(x + w*pos - 3, y - 6, 6, 26, 3); g.fill();
  }
  const tri = v => { const u = v % 2; return u < 1 ? u : 2 - u; };
  function hud(l, r, top){
    rr(12, 12, W - 24, 54, 16); g.fillStyle = "rgba(6,9,30,.78)"; g.fill();
    tx(l, 26, 46, 18, "#fff", "left"); tx(r, W - 26, 46, 18, "#fff", "right"); if(top) tx(top, W/2, 32, 12, "#c3ccf5");
  }
  function msg(){ if(!G.msg || G.msgT <= 0) return; const a = clampN(G.msgT/.25, 0, 1); g.globalAlpha = a; g.font = F(26, 800, true); const w = g.measureText(G.msg).width + 44;
    rr(W/2 - w/2, 96, w, 48, 24); g.fillStyle = G.msgC || "#ffd15c"; g.fill(); tx(G.msg, W/2, 129, 26, "#10142e", "center", 800, true); g.globalAlpha = 1; }
  const say = (m, c, t) => { G.msg = m; G.msgC = c; G.msgT = t || 1.2; };
  const hint = s => { rr(30, 608, W - 60, 24, 12); g.fillStyle = "rgba(6,9,30,.7)"; g.fill(); tx(s, W/2, 625, 13, "#dfe6ff", "center", 700); };

  /* ---------- 1) LUNAPARK ---------- */
  const luna = {
    init(){ return {i:0, hit:0, ph:"aim", t:0, a:Math.random()*6, fly:null, res:[], cheer:0}; },
    bx(){ return W/2 + 112*Math.sin(G.a); },
    tap(){ if(G.ph !== "aim") return; G.ph = "fly"; G.fly = {t:0, x:W/2}; snd("pass"); },
    update(dt){
      if(G.ph === "aim" || G.ph === "fly") G.a += dt*(1.7 + G.i*.38);
      if(G.ph === "fly"){ G.fly.t += dt; if(G.fly.t >= .5 && !G.fly.done){ G.fly.done = true; const ok = Math.abs(luna.bx() - W/2) < 27; G.fly.ok = ok; G.res.push(ok);
          if(ok){ G.hit++; G.cheer = 1.1; snd("swish"); say(T("SEPETTE!", "IN!"), "#3fd08a", .9); } else { snd("rim"); say(T("KAÇTI", "MISSED"), "#ff6a4a", .9); } }
        if(G.fly.t > 1.15){ G.i++; G.fly = null; G.ph = G.i >= 5 ? "end" : "aim"; if(G.ph === "end") finish(G.hit >= 3, T(`${G.hit}/5 isabet`, `${G.hit}/5 hits`), G.hit === 5); } }
      G.cheer = Math.max(0, G.cheer - dt);
    },
    draw(){
      const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, "#1a0f3d"); sky.addColorStop(.6, "#4a1a5c"); sky.addColorStop(1, "#7a2a55"); g.fillStyle = sky; g.fillRect(0, 0, W, H);
      for(let i = 0; i < 26; i++){ g.fillStyle = `rgba(255,255,255,${.25 + .5*Math.abs(Math.sin(G.clock*1.3 + i))})`; g.fillRect((i*97) % W, (i*53) % 150, 2, 2); }
      /* dönme dolap */
      g.save(); g.translate(64, 150); g.strokeStyle = "#c98ad8"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 62, 0, Math.PI*2); g.stroke();
      for(let i = 0; i < 8; i++){ const a = G.clock*.35 + i*Math.PI/4; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a)*62, Math.sin(a)*62); g.lineWidth = 1.6; g.stroke();
        g.fillStyle = ["#ff5c8a", "#ffd23d", "#58b0ff", "#3fd08a"][i % 4]; rr(Math.cos(a)*62 - 7, Math.sin(a)*62 - 2, 14, 12, 3); g.fill(); }
      g.fillStyle = "#c98ad8"; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-30, 120); g.lineTo(-22, 120); g.lineTo(0, 12); g.lineTo(22, 120); g.lineTo(30, 120); g.lineTo(5, 0); g.fill(); g.restore();
      /* tezgâh */
      g.fillStyle = "#2a1040"; g.fillRect(24, 150, W - 48, 330); g.fillStyle = "#3c1a58"; g.fillRect(34, 160, W - 68, 310);
      for(let i = 0; i < 9; i++){ g.fillStyle = i % 2 ? "#fff3e0" : "#ff5c8a"; g.beginPath(); g.moveTo(18 + i*36, 104); g.lineTo(54 + i*36, 104); g.lineTo(54 + i*36, 150); g.quadraticCurveTo(36 + i*36, 168, 18 + i*36, 150); g.closePath(); g.fill(); }
      rr(96, 70, 168, 40, 12); g.fillStyle = "#10142e"; g.fill(); g.strokeStyle = "#ffd23d"; g.lineWidth = 2; g.stroke(); tx(T("SEPETE AT", "BASKET TOSS"), W/2, 98, 21, "#ffd23d", "center", 800, true);
      for(let i = 0; i < 11; i++){ const on = Math.floor(G.clock*3 + i) % 2; g.fillStyle = on ? "#fff3b0" : "#a8742a"; g.beginPath(); g.arc(30 + i*30, 62 + Math.sin(i*.9)*4, 4, 0, Math.PI*2); g.fill(); }
      /* raf ve peluşlar */
      [330, 400].forEach((y, r) => { g.fillStyle = "#6a3a22"; g.fillRect(40, y, W - 80, 7); for(let i = 0; i < 6; i++){ const x = 66 + i*46 + r*10, c0 = ["#ffb86a", "#ff8ad0", "#8fd0ff", "#b6f08a", "#ffd23d", "#c9a0ff"][(i + r*2) % 6];
          g.fillStyle = c0; g.beginPath(); g.arc(x, y - 16, 13, 0, Math.PI*2); g.fill(); g.beginPath(); g.arc(x - 9, y - 28, 5, 0, Math.PI*2); g.arc(x + 9, y - 28, 5, 0, Math.PI*2); g.fill();
          g.fillStyle = "#10142e"; g.beginPath(); g.arc(x - 4, y - 18, 1.6, 0, Math.PI*2); g.arc(x + 4, y - 18, 1.6, 0, Math.PI*2); g.fill(); } });
      /* ray ve sepet */
      g.fillStyle = "#ffd23d"; g.fillRect(44, 222, W - 88, 4); const bx = luna.bx(), by = 236;
      g.fillStyle = "rgba(255,255,255,.14)"; g.fillRect(W/2 - 27, 204, 54, 82);
      const drawB = front => { if(!front){ g.fillStyle = "#5a3418"; g.beginPath(); g.ellipse(bx, by, 30, 9, 0, 0, Math.PI*2); g.fill(); return; }
        g.fillStyle = "#d99a5a"; g.beginPath(); g.moveTo(bx - 30, by); g.lineTo(bx - 21, by + 44); g.lineTo(bx + 21, by + 44); g.lineTo(bx + 30, by); g.ellipse(bx, by, 30, 9, 0, 0, Math.PI); g.closePath(); g.fill();
        g.strokeStyle = "#a86a2a"; g.lineWidth = 1.4; for(let i = 1; i < 4; i++){ g.beginPath(); g.moveTo(bx - 30 + i*2.4, by + i*11); g.lineTo(bx + 30 - i*2.4, by + i*11); g.stroke(); }
        g.strokeStyle = "#f1c08a"; g.lineWidth = 3; g.beginPath(); g.ellipse(bx, by, 30, 9, 0, 0, Math.PI); g.stroke(); };
      drawB(false);
      if(G.fly){ const f = G.fly, u = Math.min(1, f.t/.5), k = lerp(1.25, .62, u); let y = lerp(548, by - 6, u) - 70*4*u*(1 - u)*.5, x = W/2;
        if(f.done){ const v = f.t - .5; if(f.ok){ x = bx; y = Math.min(by + 26, by - 6 + v*v*500); } else { y = by - 6 + v*v*900; } }
        if(!(f.done && f.ok && f.t > .62)){ if(f.done && !f.ok){ drawB(true); ball(x, y, k, f.t*8); } else { ball(x, y, k, f.t*8); drawB(true); } } else drawB(true); }
      else drawB(true);
      /* ön tezgâh */
      g.fillStyle = "#7a4a22"; g.fillRect(0, 486, W, 154); g.fillStyle = "#a86a2a"; g.fillRect(0, 486, W, 14); for(let i = 0; i < 6; i++){ g.fillStyle = "rgba(0,0,0,.12)"; g.fillRect(i*64, 500, 2, 140); }
      const fm = fem(), ch = G.cheer > 0;
      withG(!fm, () => person({x:58, y:604, s:1.12, face:1, col:fm ? "#3a6ea5" : "#e8507a", sh:fm ? "#2b2f45" : "#4a2a6a", skin:SKINS[1], role:"mate", pose:ch ? {k:"cheer"} : null, jump:ch ? Math.abs(Math.sin(G.cheer*9))*14 : 0}));
      meP({x:302, y:604, s:1.12, face:-1, pose:G.fly && G.fly.t < .3 ? {k:"up"} : ch ? {k:"fist"} : null});
      if(G.ph === "aim") ball(W/2, 548, 1.25, 0);
      hud(T("TOP ", "BALL ") + Math.min(5, G.i + 1) + "/5", "", T("LUNAPARK ATIŞI", "CARNIVAL TOSS"));
      for(let i = 0; i < 5; i++){ g.beginPath(); g.arc(W - 120 + i*22, 40, 8, 0, Math.PI*2); g.fillStyle = G.res[i] == null ? "rgba(255,255,255,.18)" : G.res[i] ? "#3fd08a" : "#ff6a4a"; g.fill(); }
      msg(); if(G.ph === "aim") hint(DEF.luna.how());
    }
  };

  /* ---------- ortak: sokak ve bahçe sahnesi ---------- */
  function street(){
    const sky = g.createLinearGradient(0, 0, 0, FL); sky.addColorStop(0, "#2a2f7a"); sky.addColorStop(.55, "#c8587a"); sky.addColorStop(1, "#ffb86a"); g.fillStyle = sky; g.fillRect(0, 0, W, FL);
    g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(80, 250, 34, 0, Math.PI*2); g.fill();
    [[0, 150, 70], [58, 190, 60], [110, 120, 80], [180, 170, 70], [240, 140, 60], [292, 185, 70]].forEach(([x, hh, w], i) => { g.fillStyle = i % 2 ? "#2b2a5c" : "#24224e"; g.fillRect(x, FL - 90 - hh, w, hh + 90);
      g.fillStyle = "#ffd76a"; for(let r = 0; r < 5; r++) for(let c0 = 0; c0 < 3; c0++) if((i*7 + r*3 + c0*5) % 4 === 0) g.fillRect(x + 10 + c0*18, FL - 80 - hh + r*26, 8, 10); });
    g.strokeStyle = "rgba(255,255,255,.22)"; g.lineWidth = 1; for(let x = 0; x < W; x += 12){ g.beginPath(); g.moveTo(x, FL - 96); g.lineTo(x + 48, FL); g.moveTo(x, FL - 96); g.lineTo(x - 48, FL); g.stroke(); }
    g.fillStyle = "#4a4f6a"; g.fillRect(0, FL - 100, W, 5);
    g.fillStyle = "#3d4a63"; g.fillRect(0, FL, W, H - FL); g.fillStyle = "#34405a"; g.fillRect(0, FL, W, 10);
    g.strokeStyle = "rgba(255,255,255,.6)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, FL + 44); g.lineTo(W, FL + 44); g.moveTo(206, FL + 6); g.lineTo(206, FL + 44); g.stroke();
  }
  function garden(){
    const sky = g.createLinearGradient(0, 0, 0, FL); sky.addColorStop(0, "#58b0ff"); sky.addColorStop(1, "#cfeaff"); g.fillStyle = sky; g.fillRect(0, 0, W, FL);
    g.fillStyle = "#fff"; [[60, 90, 30], [92, 82, 24], [250, 130, 26], [280, 124, 20]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI*2); g.fill(); });
    g.fillStyle = "#fff3b0"; g.beginPath(); g.arc(312, 70, 26, 0, Math.PI*2); g.fill();
    /* ev */
    g.fillStyle = "#f4ead8"; g.fillRect(0, 250, 190, FL - 250); g.fillStyle = "#c8402a"; g.beginPath(); g.moveTo(-20, 256); g.lineTo(95, 176); g.lineTo(210, 256); g.closePath(); g.fill();
    g.fillStyle = "#8fd0ff"; g.fillRect(24, 290, 46, 50); g.fillRect(120, 290, 46, 50); g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(24, 290, 46, 50); g.strokeRect(120, 290, 46, 50);
    g.beginPath(); g.moveTo(47, 290); g.lineTo(47, 340); g.moveTo(143, 290); g.lineTo(143, 340); g.stroke(); g.fillStyle = "#7a4a22"; g.fillRect(78, 400, 34, FL - 400); g.fillStyle = "#ffd23d"; g.beginPath(); g.arc(105, 452, 3, 0, Math.PI*2); g.fill();
    /* çit ve çalılar */
    g.fillStyle = "#e9dcc4"; for(let x = 190; x < W; x += 16){ g.beginPath(); g.moveTo(x, FL); g.lineTo(x, FL - 70); g.lineTo(x + 6, FL - 80); g.lineTo(x + 12, FL - 70); g.lineTo(x + 12, FL); g.closePath(); g.fill(); }
    g.fillRect(190, FL - 52, W - 190, 6); g.fillStyle = "#2f8f4a"; [[214, 18], [246, 24], [344, 22]].forEach(([x, r]) => { g.beginPath(); g.arc(x, FL - 6, r, Math.PI, 0); g.fill(); });
    g.fillStyle = "#4fb262"; g.fillRect(0, FL, W, H - FL); g.fillStyle = "#3fa05a"; g.fillRect(0, FL, W, 10); g.fillStyle = "#b9b4a8"; g.fillRect(150, FL + 4, W - 150, 60);
    g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.strokeRect(210, FL + 4, 100, 60);
  }

  /* ---------- 2) H-O-R ---------- */
  const SPOT = [212, 160, 104], P_AI = [.76, .6, .46], ZW = [.3, .22, .15], LET = "HOR";
  const letters = n => LET.split("").map((ch, i) => i < n ? ch : "·").join(" ");
  const horse = {
    init(){ return {r:0, me:0, ai:0, ph:"aiAim", t:0, d:0, sa:null, aiMade:false, meMade:false, mt:Math.random()*2}; },
    tap(){ if(G.ph !== "meAim") return; const p = tri(G.mt), z = ZW[G.d], ok = Math.abs(p - .5) <= z/2; G.meMade = ok; G.sa = newShot(SPOT[G.d] + 12, FL - 146, ok); G.ph = "meShot"; snd("pass"); },
    update(dt){ G.t += dt;
      if(G.ph === "aiAim" && G.t > 1){ G.aiMade = Math.random() < P_AI[G.d]; G.sa = newShot(SPOT[G.d] + 12, FL - 146, G.aiMade); G.ph = "aiShot"; G.t = 0; snd("pass"); }
      else if(G.ph === "aiShot" || G.ph === "meShot"){ const sa = G.sa; sa.t += dt; if(!sa.hit && sa.t >= sa.dur){ sa.hit = true; snd(sa.made ? "swish" : "rim"); }
        if(shotDone(sa)){ if(G.ph === "aiShot"){ G.ph = "meAim"; G.t = 0; say(G.aiMade ? T("O ATTI, SIRA SENDE", "HE SCORED, YOUR TURN") : T("KAÇIRDI, SIRA SENDE", "HE MISSED, YOUR TURN"), G.aiMade ? "#ffd15c" : "#3fd08a", 1.3); }
          else { let m; if(G.aiMade && !G.meMade){ G.me++; m = [T(`HARF ALDIN: ${LET[G.me - 1]}`, `YOU GET: ${LET[G.me - 1]}`), "#ff6a4a"]; } else if(!G.aiMade && G.meMade){ G.ai++; m = [T(`ARKADAŞIN HARF ALDI: ${LET[G.ai - 1]}`, `HE GETS: ${LET[G.ai - 1]}`), "#3fd08a"]; }
            else m = [G.meMade ? T("İKİNİZ DE ATTINIZ", "BOTH SCORED") : T("İKİNİZ DE KAÇIRDINIZ", "BOTH MISSED"), "#ffd15c"]; say(m[0], m[1], 1.3); G.ph = "gap"; G.t = 0; } G.sa = null; } }
      else if(G.ph === "meAim"){ G.mt += dt*(1.25 + G.d*.3 + G.r*.05); if(G.t > 7){ G.meMade = false; G.sa = newShot(SPOT[G.d] + 12, FL - 146, false); G.ph = "meShot"; } }
      else if(G.ph === "gap" && G.t > 1.4){ G.r++; if(G.me >= 3 || G.ai >= 3 || G.r >= 8){ G.ph = "end"; const win = G.ai > G.me; finish(win, G.ai === G.me ? T("Berabere bitti", "It ended level") : win ? T("Arkadaşın H-O-R oldu", "Your teammate spelled H-O-R") : T("H-O-R oldun", "You spelled H-O-R"), false, G.ai === G.me); }
        else { G.d = [1, 2, 0, 2, 1, 0, 2, 1][G.r % 8]; G.ph = "aiAim"; G.t = 0; } }
    },
    draw(){
      street(); hoop(); const [c1, c2] = teamColors(S.team), sx = SPOT[G.d], ai = G.ph === "aiAim" || G.ph === "aiShot", sa = G.sa, bp = sa ? shotPos(sa) : null;
      const sh = (who) => (who === "ai") === ai && (G.ph === "aiAim" || G.ph === "meAim" || (sa && sa.t < .25));
      const up = (who) => (who === "ai") === ai && sa && sa.t < .7;
      person({x:ai ? sx : 44, y:FL + (ai ? 0 : 6), s:1.08, face:1, col:c1, sh:c2, skin:SKINS[(S.num + 2) % 5], role:"mate", num:9,
        pose:sh("ai") ? {k:"to", both:true, bx:sx + 12, by:FL - 146} : up("ai") ? {k:"to", bx:sx + 22, by:FL - 166} : !ai && sa && sa.made && sa.t > sa.dur ? {k:"fist"} : null, jump:up("ai") ? Math.sin(Math.min(1, sa.t/.5)*Math.PI)*16 : 0});
      meP({x:ai ? 44 : sx, y:FL + (ai ? 6 : 0), s:1.08, face:1,
        pose:sh("me") ? {k:"to", both:true, bx:sx + 12, by:FL - 146} : up("me") ? {k:"to", bx:sx + 22, by:FL - 166} : !ai && sa && sa.made && sa.t > sa.dur ? {k:"fist"} : null, jump:up("me") ? Math.sin(Math.min(1, sa.t/.5)*Math.PI)*16 : 0});
      if(bp) ball(bp.x, bp.y, .82, bp.a); else if(G.ph === "aiAim" || G.ph === "meAim") ball(sx + 12, FL - 146, .82, 0);
      g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(sx, FL + 26, 16, 4, 0, 0, Math.PI*2); g.fill();
      hud(T("SEN  ", "YOU  ") + letters(G.me), letters(G.ai) + T("  ARKADAŞ", "  MATE"), T("TUR ", "ROUND ") + Math.min(8, G.r + 1) + "/8");
      if(G.ph === "meAim"){ meter(tri(G.mt), .5 - ZW[G.d]/2, .5 + ZW[G.d]/2); hint(DEF.horse.how()); }
      msg();
    }
  };

  /* ---------- 3) BAHÇEDE BİRE BİR ---------- */
  const bire = {
    init(){ return {me:0, dad:0, ph:"atkAim", t:0, mt:Math.random()*2, zc:.5, sa:null, ring:0, blk:0, wait:1}; },
    zone(){ return clampN(.5 + .3*Math.sin(G.clock*1.9), .12, .88); },
    tap(){
      if(G.ph === "atkAim"){ const ok = Math.abs(tri(G.mt) - bire.zone()) <= .1; G.sa = newShot(150, FL - 150, ok); G.sa.who = "me"; G.ph = "shot"; G.blkDad = !ok; snd("pass"); }
      else if(G.ph === "defRing"){ const u = G.ring; G.blk = .6; if(u >= .68 && u <= .96){ G.ph = "blocked"; G.t = 0; snd("block"); say(T("BLOK!", "BLOCKED!"), "#3fd08a", 1.1); } else { G.early = true; } }
    },
    next(){ if(G.me >= 4 || G.dad >= 4){ G.ph = "end"; finish(G.me > G.dad, `${G.me} - ${G.dad}`, G.dad === 0); return true; } return false; },
    update(dt){ G.t += dt; G.blk = Math.max(0, G.blk - dt);
      if(G.ph === "atkAim"){ G.mt += dt*1.35; if(G.t > 7){ G.sa = newShot(150, FL - 150, false); G.sa.who = "me"; G.ph = "shot"; G.blkDad = true; } }
      else if(G.ph === "shot"){ const sa = G.sa; sa.t += dt; if(!sa.hit && sa.t >= sa.dur){ sa.hit = true; snd(sa.made ? "swish" : "rim");
          if(sa.made){ if(sa.who === "me"){ G.me++; say(T("SAYI!", "BUCKET!"), "#3fd08a", 1); } else { G.dad++; say(T("BABAN ATTI", "DAD SCORES"), "#ff6a4a", 1); } } else say(sa.who === "me" ? T("KAÇTI", "MISSED") : T("BABAN KAÇIRDI", "DAD MISSED"), "#ffd15c", 1); }
        if(shotDone(sa)){ const who = sa.who; G.sa = null; if(bire.next()) return; G.t = 0; if(who === "me"){ G.ph = "defWait"; G.wait = .9 + Math.random()*1.1; G.early = false; say(T("SAVUNMA!", "DEFENCE!"), "#58b0ff", .9); } else { G.ph = "atkAim"; say(T("TOP SENDE", "YOUR BALL"), "#ffd15c", .9); } } }
      else if(G.ph === "defWait" && G.t > G.wait){ G.ph = "defRing"; G.ring = 0; G.t = 0; }
      else if(G.ph === "defRing"){ G.ring += dt/(.95 - Math.min(.25, (G.me + G.dad)*.035)); if(G.ring >= 1){ G.sa = newShot(150, FL - 150, Math.random() < .72); G.sa.who = "dad"; G.ph = "shot"; snd("pass"); } }
      else if(G.ph === "blocked" && G.t > 1.1){ G.ph = "atkAim"; G.t = 0; say(T("TOP SENDE", "YOUR BALL"), "#ffd15c", .9); }
    },
    draw(){
      garden(); hoop("#6a5a4a"); const sa = G.sa, bp = sa ? shotPos(sa) : null, atk = G.ph === "atkAim" || (G.ph === "shot" && sa && sa.who === "me"), dadCol = "#6a7a5a", dadSh = "#3a3f4a";
      const dad = o => withG(false, () => person(Object.assign({col:dadCol, sh:dadSh, skin:S.skin, role:"mate", num:""}, o)));
      if(atk){ const shooting = sa && sa.t < .7, j = shooting ? Math.sin(Math.min(1, sa.t/.5)*Math.PI)*16 : 0;
        meP({x:128, y:FL, s:1.08, face:1, pose:G.ph === "atkAim" || (sa && sa.t < .25) ? {k:"to", both:true, bx:150, by:FL - 150} : shooting ? {k:"to", bx:160, by:FL - 170} : sa && sa.made && sa.t > sa.dur ? {k:"fist"} : null, jump:j});
        dad({x:206, y:FL, s:1.16, face:-1, pose:shooting && G.blkDad ? {k:"up"} : {k:"guard"}, jump:shooting && G.blkDad ? Math.sin(Math.min(1, sa.t/.5)*Math.PI)*22 : 0}); }
      else { const shooting = sa && sa.t < .7, j = shooting ? Math.sin(Math.min(1, sa.t/.5)*Math.PI)*14 : 0, bl = G.ph === "blocked";
        dad({x:128, y:FL, s:1.16, face:1, pose:G.ph === "defWait" ? {k:"dribble", bx:160, by:FL - 30 - Math.abs(Math.sin(G.clock*7))*40} : G.ph === "defRing" || bl || (sa && sa.t < .25) ? {k:"to", both:true, bx:150, by:FL - 150} : shooting ? {k:"to", bx:160, by:FL - 170} : sa && sa.made && sa.t > sa.dur ? {k:"fist"} : null, jump:j});
        meP({x:206, y:FL, s:1.08, face:-1, pose:G.blk > 0 || bl ? {k:"up"} : {k:"guard"}, jump:G.blk > 0 ? Math.sin((1 - G.blk/.6)*Math.PI)*30 : bl ? Math.max(0, Math.sin(Math.min(1, G.t/.6)*Math.PI)*30) : 0}); }
      if(bp) ball(bp.x, bp.y, .82, bp.a);
      else if(G.ph === "atkAim" || G.ph === "defRing") ball(150, FL - 150, .82, 0);
      else if(G.ph === "defWait") ball(160, FL - 30 - Math.abs(Math.sin(G.clock*7))*40, .82, G.clock*6);
      else if(G.ph === "blocked"){ const v = G.t; ball(150 - v*120, Math.min(FL - 9, FL - 150 - v*60 + v*v*700), .82, -v*9); }
      if(G.ph === "defRing"){ const cx = 150, cy = FL - 150, r = lerp(62, 14, G.ring), ok = G.ring >= .68 && G.ring <= .96; g.lineWidth = 5; g.strokeStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(cx, cy, 20, 0, Math.PI*2); g.stroke();
        g.strokeStyle = ok ? "#3fd08a" : "#ffd15c"; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI*2); g.stroke(); hint(T("Halka beyaz çembere değince dokun", "Tap when the ring meets the white circle")); }
      hud(T("SEN  ", "YOU  ") + G.me, G.dad + T("  BABAN", "  DAD"), T("4 OLAN KAZANIR", "FIRST TO 4"));
      if(G.ph === "atkAim"){ const z = bire.zone(); meter(tri(G.mt), z - .1, z + .1); hint(T("İbre yeşil bölgedeyken dokun", "Tap when the marker is in the green")); }
      msg();
    }
  };
  const GAMES = {luna, horse, bire};

  /* ---------- akış ---------- */
  function frame(ts){
    if(!G || !cv) return; const dt = Math.min(.05, (ts - lastT)/1000 || 0); lastT = ts; G.clock += dt; if(G.k === "bire" && G.ph !== "end"){ birdT -= dt; if(birdT <= 0){ birdT = 4 + Math.random()*5; try{ YARD.bird(); }catch(e){} } } G.msgT = Math.max(0, (G.msgT || 0) - dt);
    try{ if(G.ph !== "end") GAMES[G.k].update(dt); const d = cv.width/W; g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H); GAMES[G.k].draw(); }catch(e){ console.error("[mini]", e); window.__mnErr = String(e && e.stack || e); }
    raf = requestAnimationFrame(frame);
  }
  function start(k){
    G = Object.assign(GAMES[k].init(), {k, clock:0, msg:"", msgT:0}); const e = ov.querySelector(".mn-end"); if(e) e.remove();
    say(DEF[k].nm().toLocaleUpperCase(LANG === "en" ? "en-US" : "tr-TR"), DEF[k].col, 1.2);
  }
  function open(k){
    if(!S || !GAMES[k]) return; close(); FF = getComputedStyle(document.body).fontFamily;
    ov = document.createElement("div"); ov.id = "mnOv"; ov.innerHTML = `<div class="mn-box"><canvas></canvas><button class="mn-x" aria-label="Kapat">✕</button></div>`; document.body.appendChild(ov);
    cv = ov.querySelector("canvas"); const d = Math.min(3, window.devicePixelRatio || 1); cv.width = W*d; cv.height = H*d; g = cv.getContext("2d");
    cv.addEventListener("pointerdown", ev => { ev.preventDefault(); if(G && G.ph !== "end" && G.clock > .35) try{ GAMES[G.k].tap(); }catch(e){ console.error("[mini]", e); } });
    ov.querySelector(".mn-x").addEventListener("click", close);
    start(k); lastT = performance.now(); raf = requestAnimationFrame(frame);
  }
  function close(){ cancelAnimationFrame(raf); if(ov){ ov.remove(); ov = cv = g = null; } if(G){ G = null; try{ save(); renderCareer(); }catch(e){} } }
  function reward(k, win, perfect, draw){
    if(played(k)) return [T("Bu hafta ödülünü almıştın; bu tur eğlencesineydi.", "You already got this week's reward; this one was for fun.")];
    st()[k] = absW(); const R = relInit(), L = [], mo = v => { S.morale = clampN(S.morale + v, 5, 100); L.push(T(`+${v} moral`, `+${v} morale`)); };
    if(k === "luna"){ mo(win ? 8 : 3); if(!R.single){ R.gfLast = absW(); if(win) R.fights = Math.max(0, R.fights - 1); L.push(T("Sevgilinle güzel vakit geçirdin", "Quality time with your partner")); }
      if(perfect){ st().toys = (st().toys || 0) + 1; S.fans += 60; L.push(T("5/5: peluş ayıyı kazandın, +60 taraftar", "5/5: you won the plush bear, +60 fans")); }
      addNews("🎡", () => Lg(win ? "Lunaparkta sepete atıp oyuncak kazandın." : "Lunaparkta eğlendiniz.", win ? "You won a prize at the carnival." : "You had fun at the carnival.")); }
    else if(k === "horse"){ const m = win ? 6 : draw ? 4 : 3; S.mates = clampN((S.mates || 0) + m, 0, 100); L.push(T(`+${m} takım uyumu`, `+${m} chemistry`)); mo(win ? 5 : 2);
      addNews("🏀", () => Lg(win ? "Takım arkadaşını H-O-R'da yendin." : "Takım arkadaşınla H-O-R oynadın.", win ? "You beat a teammate at H-O-R." : "You played H-O-R with a teammate.")); }
    else { mo(win ? 7 : 4); R.famLast = absW(); L.push(T("Ailenle aran sıcak", "You're close with your family"));
      addNews("🏡", () => Lg(win ? "Bahçede babanı bire birde yendin." : "Bahçede babanla bire bir oynadın.", win ? "You beat your dad one-on-one." : "You played one-on-one with your dad.")); }
    try{ save(); }catch(e){} return L;
  }
  function finish(win, sub, perfect, draw){
    const k = G.k, L = reward(k, win, perfect, draw); snd(win ? "buzzer" : "whistle"); try{ if(win){ buzz(15); confetti(70); } }catch(e){}
    const e = document.createElement("div"); e.className = "mn-end"; e.innerHTML = `<div style="--mnc:${win ? "#3fd08a" : draw ? "#ffd15c" : "#ff6a4a"}"><small>${DEF[k].nm()}</small><b>${draw ? T("BERABERE", "DRAW") : win ? T("KAZANDIN!", "YOU WIN!") : T("OLMADI", "NOT THIS TIME")}</b><i>${sub}</i>
      ${L.map(x => `<p>${x}</p>`).join("")}<button data-mne="again">${T("TEKRAR OYNA", "PLAY AGAIN")}</button><button data-mne="close" class="gh">${T("KAPAT", "CLOSE")}</button></div>`;
    setTimeout(() => { if(ov && G && G.k === k) ov.querySelector(".mn-box").appendChild(e); }, 700);
  }
  document.addEventListener("click", ev => {
    const e = ev.target.closest("[data-mne]"); if(e){ snd("tap"); if(e.dataset.mne === "again" && G) start(G.k); else close(); return; }
    const b = ev.target.closest("[data-mn]"); if(b && S){ snd("tap"); open(b.dataset.mn); }
  });

  const css = document.createElement("style"); css.id = "mnCss";
  css.textContent = `.mn-tile{box-shadow:inset 0 0 0 2px var(--mnc),0 4px 0 #070d28 !important}.mn-tile>i svg{display:block;width:100%;height:100%}
    .mn-tile>u{flex:none;text-decoration:none;padding:7px 12px;border-radius:12px;background:var(--mnc);color:#10142e;font:800 13px/1 var(--ui)}
    #mnOv{position:fixed;inset:0;z-index:9000;background:#05071a;display:flex;align-items:center;justify-content:center;touch-action:none}
    .mn-box{position:relative;height:min(100vh,100dvh,177.78vw);aspect-ratio:9/16;max-width:100vw}
    .mn-box canvas{display:block;width:100%;height:100%;touch-action:none}
    .mn-x{position:absolute;right:10px;top:calc(env(safe-area-inset-top,0px) + 84px);width:38px;height:38px;border:0;border-radius:50%;background:rgba(6,9,30,.8);color:#fff;font:800 16px/1 var(--ui);box-shadow:inset 0 0 0 2px rgba(255,255,255,.25)}
    .mn-end{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(5,7,26,.72);animation:mnIn .25s ease}
    .mn-end>div{width:78%;padding:20px 18px 16px;border-radius:22px;text-align:center;background:linear-gradient(180deg,#27318a,#141a52);box-shadow:inset 0 0 0 3px var(--mnc),0 10px 30px rgba(0,0,0,.5);color:#fff;font-family:var(--ui)}
    .mn-end small{display:block;font:800 12px/1 var(--ui);letter-spacing:1.5px;color:#c3ccf5;text-transform:uppercase}
    .mn-end b{display:block;margin:8px 0 4px;font:italic 800 34px/1 var(--display,var(--ui));color:var(--mnc)}
    .mn-end i{display:block;margin-bottom:10px;font:800 16px/1.2 var(--ui);font-style:normal}
    .mn-end p{margin:4px 0;padding:7px 10px;border-radius:10px;background:rgba(255,255,255,.08);font:700 13px/1.25 var(--ui)}
    .mn-end button{display:block;width:100%;margin-top:10px;padding:13px;border:0;border-radius:14px;background:#3fd08a;color:#10142e;font:800 16px/1 var(--ui);box-shadow:0 4px 0 #1f7a4e}
    .mn-end button.gh{background:rgba(255,255,255,.12);color:#fff;box-shadow:none}
    @keyframes mnIn{from{opacity:0}to{opacity:1}}`;
  document.head.appendChild(css);

  window.MN = {v:1, tile, open, close, get G(){ return G; }};
})();
