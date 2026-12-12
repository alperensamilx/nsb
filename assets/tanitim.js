/* tanitim.js — 13 Ara 2026 (kullanıcı: "efor ve taktiği ilk maçta göstersin").
   Kariyerin ilk canlı maçında (eski kayıtlarda da ilk canlı maçta bir kez) alt çubuktaki Efor ve Taktik düğmeleri sırayla vurgulanır:
   karartma, düğmenin çevresinde parlak halka, ok ve kısa açıklama balonu. "Anladım" ile kapanır; bayrak: S.tanPlan.
   Alt çubuğun HTML/CSS'ine dokunulmaz: konum getBoundingClientRect ile okunur (yeni tasarımla da çalışır). Açıkken canlı anlatım durur. */
(function(){
  if(typeof liveStart !== "function" || typeof liveTick !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  let ON = null;
  const STEPS = [
    {sel:'[data-act="effcyc"]', ic:"🐢 🏃 🔥", h:() => T("EFOR", "EFFORT"),
     p:() => T("Ne kadar yükleneceğini seçer. Dokundukça <b>Az → Normal → Fazla</b> arasında değişir, alttaki noktalar seviyeyi gösterir. Fazla eforda hamlelerin biraz daha iyi tutar ama <b>enerjin yaklaşık iki kat hızlı</b> biter; az eforda yarı hızla. Enerji çok düşerse koç seni dinlendirir.",
               "Sets how hard you push. Each tap cycles <b>Low → Normal → High</b>; the dots show the level. High effort makes your moves a bit better but <b>drains energy about twice as fast</b>; low effort, about half as fast. Run too low and the coach sits you."),
     b:() => T("SONRAKİ", "NEXT")},
    {sel:'[data-act="taccyc"]', ic:"🛡️ ⚖️ ⚔️", h:() => T("TAKTİK", "TACTIC"),
     p:() => T("Takımın nasıl oynayacağını seçer. Dokundukça <b>Savunma → Dengeli → Hücum</b>. Hücumda daha çok hızlı hücum ve sayı şansı gelir ama rakip de kolay sayı bulur; savunmada oyun yavaşlar, sana daha çok savunma anı gelir. Maç içinde istediğin an değiştirebilirsin.",
               "Sets how your team plays. Each tap cycles <b>Defense → Balanced → Attack</b>. Attack brings more fast breaks and scoring chances but the other team scores easier too; defense slows the game and gives you more stops to make. Change it any time during the game."),
     b:() => T("ANLADIM", "GOT IT")}];

  function place(){
    if(!ON) return; const s = STEPS[ON.i], el = document.querySelector("#live " + s.sel) || document.querySelector(s.sel);
    if(!el){ close(); return; }
    const r = el.getBoundingClientRect(), pad = 6, ring = ON.box.querySelector(".tn-ring"), bub = ON.box.querySelector(".tn-bub"), arr = ON.box.querySelector(".tn-arr");
    Object.assign(ring.style, {left:(r.left - pad) + "px", top:(r.top - pad) + "px", width:(r.width + pad*2) + "px", height:(r.height + pad*2) + "px"});
    const vw = innerWidth, bw = Math.min(330, vw - 20), bh = bub.offsetHeight || 170, cx = r.left + r.width/2;
    const left = Math.max(10, Math.min(vw - bw - 10, cx - bw/2)), above = r.top - bh - 32 > 10;
    Object.assign(bub.style, {width:bw + "px", left:left + "px", top:(above ? r.top - bh - 30 : r.bottom + 30) + "px"});
    Object.assign(arr.style, {left:(cx - 9) + "px", top:(above ? r.top - 22 : r.bottom + 10) + "px", transform:above ? "none" : "rotate(180deg)"});
  }
  function step(i){
    const s = STEPS[i]; ON.i = i;
    ON.box.querySelector(".tn-bub").innerHTML = `<div class="tn-k">${i + 1}/${STEPS.length}</div><div class="tn-h"><span>${s.ic}</span><b>${s.h()}</b></div><p>${s.p()}</p><button class="tn-ok">${s.b()}</button>`;
    place(); requestAnimationFrame(place);
  }
  function close(){
    if(!ON) return; ON.box.remove(); removeEventListener("resize", place); ON = null;
    try { S.tanPlan = 1; save(); } catch(e){}
    try { if(M && M.live) M.lt = performance.now(); } catch(e){}
  }
  function open(){
    if(ON || !S || S.tanPlan || !M || !M.live || M.tut || M.tryout || M.over) return;
    if(!document.querySelector('#live [data-act="effcyc"]')) return;
    if($("modal") && $("modal").classList.contains("on")){ setTimeout(open, 900); return; }   // önce açık pencere kapansın
    const box = document.createElement("div"); box.id = "tanPlan";
    box.innerHTML = `<div class="tn-ring"></div><div class="tn-arr"></div><div class="tn-bub"></div>`;
    document.body.appendChild(box); ON = {box, i:0};
    box.addEventListener("click", e => { if(!e.target.closest(".tn-ok")) return; try { SFX.tap(); } catch(_){} if(ON.i + 1 < STEPS.length) step(ON.i + 1); else close(); });
    addEventListener("resize", place); step(0);
  }
  const lt0 = window.liveTick;
  window.liveTick = function(){ if(ON) return; return lt0.apply(this, arguments); };   // tanıtım açıkken maç durur
  const ls0 = window.liveStart;
  window.liveStart = function(){ const r = ls0.apply(this, arguments); try { if(!S.tanPlan) setTimeout(open, 1100); } catch(e){} return r; };

  const css = document.createElement("style");
  css.textContent = `
  #tanPlan{position:fixed;inset:0;z-index:9000;font-family:var(--ui)}
  #tanPlan .tn-ring{position:fixed;border-radius:16px;box-shadow:0 0 0 3px #ffc83d,0 0 18px 4px rgba(255,200,61,.65),0 0 0 9999px rgba(5,8,28,.72);transition:all .25s ease;animation:tnP 1.1s ease-in-out infinite;pointer-events:none}
  @keyframes tnP{50%{box-shadow:0 0 0 5px #ffc83d,0 0 26px 8px rgba(255,200,61,.8),0 0 0 9999px rgba(5,8,28,.72)}}
  #tanPlan .tn-arr{position:fixed;width:0;height:0;border-left:9px solid transparent;border-right:9px solid transparent;border-top:12px solid #ffc83d;animation:tnB .8s ease-in-out infinite alternate}
  @keyframes tnB{to{margin-top:-5px}}
  #tanPlan .tn-bub{position:fixed;padding:12px 14px 12px;border-radius:16px;background:linear-gradient(160deg,#232c7c,#141a52);box-shadow:inset 0 0 0 2px #ffc83d,0 6px 0 #070b26,0 14px 24px rgba(0,0,0,.5);color:#fff}
  #tanPlan .tn-k{position:absolute;right:12px;top:12px;font:800 10px/1 var(--ui);color:#aab4e8}
  #tanPlan .tn-h{display:flex;align-items:center;gap:8px;margin-bottom:6px} #tanPlan .tn-h span{font-size:17px} #tanPlan .tn-h b{font:800 italic 17px/1 var(--ui);letter-spacing:.6px;color:#ffc83d}
  #tanPlan p{margin:0 0 10px;font:600 12.5px/1.4 var(--ui);color:#e6eaff} #tanPlan p b{color:#fff}
  #tanPlan .tn-ok{display:block;margin-left:auto;padding:9px 18px;border:0;border-radius:11px;background:#2fbf71;color:#fff;font:800 13px/1 var(--ui);box-shadow:0 4px 0 #17703f;cursor:pointer}`;
  document.head.appendChild(css);
  window.TAN = {open, close};
})();
