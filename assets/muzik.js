/* muzik.js — 16 Ara 2026 (kullanıcı: "serbest calismada kulaklik taksa karekter muzik calsa hafif bi tonda";
   "sahneye normal girsin yine kulaklik dugmesine tiklayinca muzik calmaya baslasin")
   Serbest çalışmada sağ üstte 🎧 düğmesi. Sahneye her girişte müzik kapalı. Dokununca karakter kulaklık takar ve hafif lo-fi müzik başlar;
   yanındaki ⏭ parçayı değiştirir, 🎧'ye yeniden dokununca müzik susar ve kulaklık çıkar. Serbest çalışmadan çıkınca müzik kendiliğinden kapanır.
   Müzik dosya değil: tarayıcının ses motoruyla burada üretilir (telif yok, oyun büyümez). Ses kapalıysa (oyunun ses ayarı) çalmaz.
   Top fileden geçince müzik bir an kısılır. */
(function(){
  "use strict";
  if(window.MZK) return;
  const T = (tr, en) => (typeof LANG !== "undefined" && LANG === "en") ? en : tr;
  const VOL = 0.2;
  /* parçalar: tempo, akorlar (MIDI nota dizileri, her biri bir ölçü), bas kökleri, davul kalıbı (16'lık: k vuruş, s trampet, h zil) */
  const TRACKS = [
    {nm:() => T("Gece Sahası", "Night Court"), bpm:80, swing:0.12, wave:"triangle", cut:1500,
      ch:[[57, 60, 64, 67], [53, 57, 60, 64], [55, 59, 62, 65], [52, 55, 59, 62]], bs:[45, 41, 43, 40],
      k:"x.........x.....", s:"....x.......x...", h:"x.x.x.x.x.x.x.xx", mel:[76, 0, 74, 0, 72, 0, 0, 69, 0, 0, 72, 0, 74, 0, 0, 0]},
    {nm:() => T("Sabah Isınması", "Morning Warm-up"), bpm:92, swing:0.08, wave:"sine", cut:2200,
      ch:[[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]], bs:[48, 45, 50, 43],
      k:"x.....x...x.....", s:"....x.......x..x", h:"..x...x...x...x.", mel:[72, 74, 76, 0, 79, 0, 76, 0, 74, 0, 72, 0, 0, 0, 67, 0]},
    {nm:() => T("Sokak Ritmi", "Street Beat"), bpm:86, swing:0.16, wave:"sawtooth", cut:900,
      ch:[[50, 53, 57, 60], [48, 52, 55, 58], [46, 50, 53, 57], [45, 48, 52, 55]], bs:[38, 36, 34, 33],
      k:"x..x......x..x..", s:"....x.......x...", h:"xxx.xxx.xxx.xxxx", mel:[0, 0, 69, 0, 0, 72, 0, 0, 74, 0, 0, 72, 69, 0, 0, 0]},
  ];
  let ac = null, out = null, duck = null, on = false, ti = 0, timer = null, step = 0, nextT = 0, noiseBuf = null, bar = 0;
  const hz = n => 440*Math.pow(2, (n - 69)/12);
  function ctx0(){
    if(ac) { if(ac.state === "suspended") ac.resume().catch(() => {}); return ac; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch(e){ return null; }
    const lp = ac.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 5200;
    out = ac.createGain(); out.gain.value = 0; duck = ac.createGain(); duck.gain.value = 1;
    out.connect(duck); duck.connect(lp); lp.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate*0.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for(let i = 0; i < d.length; i++) d[i] = Math.random()*2 - 1;
    return ac; }
  function env(g, t, a, peak, dec){ g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function kick(t){ const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16); env(g, t, 0.004, 0.9, 0.26); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.32); }
  function nz(t, type, f, q, vol, dec){ const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q; env(g, t, 0.002, vol, dec); s.connect(fl); fl.connect(g); g.connect(out); s.start(t, Math.random()*0.3); s.stop(t + dec + 0.05); }
  function tone(t, n, dur, wave, vol, cut, att){ const o = ac.createOscillator(), o2 = ac.createOscillator(), fl = ac.createBiquadFilter(), g = ac.createGain();
    o.type = o2.type = wave; o.frequency.value = hz(n); o2.frequency.value = hz(n); o2.detune.value = 9; fl.type = "lowpass"; fl.frequency.value = cut;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + att); g.gain.setTargetAtTime(0.0001, t + dur*0.7, dur*0.25);
    o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(out); o.start(t); o2.start(t); o.stop(t + dur + 0.4); o2.stop(t + dur + 0.4); }
  function tick(){
    if(!on || !ac) return; const tr = TRACKS[ti], sx = 60/tr.bpm/4;
    while(nextT < ac.currentTime + 0.18){
      const i = step % 16, t = nextT + (i % 2 ? sx*tr.swing : 0);
      if(i === 0){ const c = tr.ch[bar % tr.ch.length]; c.forEach(n => tone(t, n, sx*16, tr.wave, 0.045, tr.cut, 0.06)); }
      if(i % 8 === 0) tone(t, tr.bs[bar % tr.bs.length], sx*7, "triangle", 0.16, 600, 0.01);
      if(tr.k[i] === "x") kick(t);
      if(tr.s[i] === "x") nz(t, "bandpass", 1800, 0.9, 0.32, 0.16);
      if(tr.h[i] === "x") nz(t, "highpass", 7500, 0.7, i % 4 === 2 ? 0.07 : 0.045, 0.04);
      const m = tr.mel[i]; if(m && bar % 4 >= 2) tone(t, m, sx*2.6, "sine", 0.05, 3000, 0.02);   // melodi her dört ölçünün son ikisinde
      if(Math.random() < 0.12) nz(t, "highpass", 3000, 0.5, 0.012, 0.01);   // plak cızırtısı
      nextT += sx; step++; if(step % 16 === 0) bar++; } }
  function start(){
    if(typeof soundOn !== "undefined" && !soundOn){ try { toast(T("🔇 Ses kapalı: ayarlardan sesi aç", "🔇 Sound is off: turn it on in settings")); } catch(_){} return false; }
    if(!ctx0()) return false; on = true; step = 0; bar = 0; nextT = ac.currentTime + 0.08;
    out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(VOL, ac.currentTime + 1.2);
    clearInterval(timer); timer = setInterval(tick, 40); tick(); name(); ui(); return true; }
  function stop(){
    on = false; clearInterval(timer); timer = null;
    if(ac){ out.gain.cancelScheduledValues(ac.currentTime); out.gain.setValueAtTime(out.gain.value, ac.currentTime); out.gain.linearRampToValueAtTime(0, ac.currentTime + 0.5); }
    ui(); }
  function next(){ ti = (ti + 1) % TRACKS.length; if(on){ step = 0; bar = 0; nextT = ac.currentTime + 0.1; name(); } }
  function name(){ try { toast("🎵 " + TRACKS[ti].nm()); } catch(_){} }
  /* düğmeler */
  const css = document.createElement("style");
  css.textContent = `#mzBtn,#mzNext{display:none;position:absolute;right:10px;z-index:6;border:0;border-radius:12px;background:rgba(10,14,34,.66);color:#fff;
    box-shadow:0 2px 8px rgba(0,0,0,.35);-webkit-tap-highlight-color:transparent;font:800 13px 'Barlow Condensed',sans-serif}
    #mzBtn{top:calc(env(safe-area-inset-top,0px) + 118px);width:44px;height:40px;font-size:21px;line-height:40px;padding:0}
    #mzBtn.play{background:linear-gradient(180deg,#7b5cff,#4a2fd0);box-shadow:0 0 0 2px rgba(255,255,255,.75),0 2px 10px rgba(123,92,255,.6)}
    #mzBtn.play::after{content:"";position:absolute;left:50%;bottom:4px;width:16px;height:3px;margin-left:-8px;border-radius:2px;background:#9dffd6;animation:mzP 0.75s ease-in-out infinite alternate}
    #mzNext{top:calc(env(safe-area-inset-top,0px) + 118px);right:60px;height:40px;padding:0 10px;font-size:17px}
    #mzBtn.on,#mzNext.on{display:block}
    @keyframes mzP{from{transform:scaleX(.35)}to{transform:scaleX(1)}}`;
  document.head.appendChild(css);
  const mt = document.getElementById("match"); if(!mt) return;
  mt.insertAdjacentHTML("beforeend", `<button id="mzBtn" aria-label="Müzik">🎧</button><button id="mzNext" aria-label="Sonraki parça">⏭</button>`);
  const B = document.getElementById("mzBtn"), N = document.getElementById("mzNext");
  B.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); });
  N.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); });
  B.addEventListener("click", e => { e.stopPropagation(); if(on) stop(); else start(); });
  N.addEventListener("click", e => { e.stopPropagation(); next(); });
  function ui(){ const f = !!(typeof M !== "undefined" && M && M.free && !M.tut); B.classList.toggle("on", f); B.classList.toggle("play", f && on); N.classList.toggle("on", f && on); }
  /* serbest çalışmaya giriş: müzik kapalı başlar; çıkış: müzik susar */
  if(typeof startFree === "function"){ const sf0 = window.startFree; window.startFree = function(){ const r = sf0.apply(this, arguments); if(on) stop(); ui(); return r; }; }
  if(typeof freeEnd === "function"){ const fe0 = window.freeEnd; window.freeEnd = function(){ if(on) stop(); const r = fe0.apply(this, arguments); ui(); return r; }; }
  setInterval(() => { const f = !!(typeof M !== "undefined" && M && M.free && !M.tut); if(on && !f) stop(); else if(B.classList.contains("on") !== f) ui(); }, 500);
  document.addEventListener("visibilitychange", () => { if(!ac) return; if(document.hidden) ac.suspend().catch(() => {}); else if(on) ac.resume().catch(() => {}); });
  /* top fileden geçince müzik bir an kısılır */
  try { const sw0 = SFX.swish; SFX.swish = function(){ if(on && ac){ const t = ac.currentTime; duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(0.35, t); duck.gain.linearRampToValueAtTime(1, t + 0.9); } return sw0.apply(this, arguments); }; } catch(_){}
  /* kulaklık: müzik açıkken kendi oyuncumuzun başında (bant ve iki kulaklık, takım renginde) */
  if(typeof drawPerson === "function"){ const dp0 = window.drawPerson;
    window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc, ground, pose){
      const r = dp0.apply(this, arguments);
      try { if(on && role === "me" && M && M.free){ const c = ctx, hx = x, hy = y - 106, col = (M.tc && M.tc[0]) || "#7b5cff";
        c.save();
        if(pose && pose.rot){ const px = x + 20, py = y - 124; c.translate(px, py); c.rotate(pose.rot); c.translate(-px, -py); }
        if(pose && pose.sx != null){ c.translate(x, 0); c.scale(Math.sign(pose.sx || 1)*Math.max(0.12, Math.abs(pose.sx)), 1); c.translate(-x, 0); }
        c.lineCap = "round"; c.strokeStyle = "#1c1f2b"; c.lineWidth = 3.2; c.beginPath(); c.arc(hx, hy - 1, 12.2, Math.PI*1.08, Math.PI*1.92); c.stroke();
        c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(hx, hy - 1.6, 12.2, Math.PI*1.25, Math.PI*1.55); c.stroke();
        [-1, 1].forEach(u => { c.fillStyle = "#1c1f2b"; c.beginPath(); c.roundRect(hx + u*11.6 - 3.4, hy - 6, 6.8, 11, 3.2); c.fill();
          c.fillStyle = col; c.beginPath(); c.roundRect(hx + u*11.6 - 2.4, hy - 4.8, 4.8, 8.6, 2.4); c.fill(); });
        c.restore(); } } catch(_){}
      return r; }; }
  window.MZK = {start, stop, next, get on(){ return on; }, get track(){ return ti; }};
})();
