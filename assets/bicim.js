/* bicim.js — 13 Ara 2026: ayakkabı biçimi seçimi ve dövme yeri.
   Kullanıcı: "Aynı ayakkabının bunların hepsi seçeneği olsun, bir ayakkabı alınca bunları seçebilelim dolapta, ilk alınca da seçtirsin" /
   "İmza olmasın seçeneklerde, imza Amerikan liginde gelsin yine" / "8 biçimle devam et".
   - Yeni bir ayakkabı sahiplenilince (para, elmas, kutu, set) "Biçimini seç" penceresi açılır.
   - Dolapta (ve mağazada sahip olunan ayakkabıda) "Biçim" satırı: 8 biçim, anında önizleme, ücretsiz.
   - Sade modellerin ve Sokak ayakkabısının küçük resimleri geçerli biçimle çizilir.
   - Dövmede "Kol / Bacak" seçimi (S.acc.dovme.yer).
   Çizim oyuncu.js (shoeTip, SHOE_TIP*) ve elmas_ayakkabi.js (EA.shoeArt) içindedir; burada yalnızca arayüz var. */
(function(){
  if(typeof SHOES === "undefined" || !window.SHOE_TIP || !window.shoeTipSet || !window.shoeTipOf) return;
  const T = (tr, en) => Lg(tr, en), KEYS = () => window.SHOE_TIP_KEYS || [];
  const isSig = m => typeof SIG_SHOE !== "undefined" && m === SIG_SHOE;
  const cols = m => m < 0 ? STREET_SHOE.c : shoeCols(m);
  const tipNm = k => { const P = SHOE_TIP[k]; return P ? (LANG === "en" ? P.en : P.tr) : k; };
  const shoeNm = m => m < 0 ? STREET_SHOE.nm : SHOES[m].nm;

  /* ---------- çizim: tek ayakkabı, verilen biçimle ---------- */
  function art(cv, m, k){
    const g = cv.getContext("2d"), w = cv.width, h = cv.height, prev = window.SHOE_TIP_TRY;
    window.SHOE_TIP_TRY = {m, k};
    try {
      if(m >= 0 && SHOES[m].fx && window.EA && EA.shoeArt) EA.shoeArt(cv, m, {t:0.62});
      else { const s = Math.min(w/30, h/25)*0.9, [c1, c2] = cols(m);
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
        g.fillStyle = "rgba(0,0,0,.32)"; g.beginPath(); g.ellipse(w/2, h/2 + 7.6*s, 13*s, 1.3*s, 0, 0, Math.PI*2); g.fill();
        g.translate(w/2 - 4.6*s, h/2 + 3.4*s); g.scale(s, s); g.rotate(-0.05); window.shoeTip(g, 0, 0, k, c1, c2); }
    } finally { window.SHOE_TIP_TRY = prev || null; g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  const TH = {};
  function thumb(m){   // mağaza / dolap küçük resmi: geçerli biçim ve renk
    const k = shoeTipOf(m), key = m + "|" + k + "|" + cols(m).join("");
    if(!TH[key]){ const cv = document.createElement("canvas"); cv.width = 180; cv.height = 120; art(cv, m, k); TH[key] = cv.toDataURL("image/png"); }
    return TH[key];
  }
  if(window.AZ){ const o0 = AZ.ordShoe;
    AZ.ordShoe = m => (SHOES[m] && SHOES[m].fx) ? o0(m) : thumb(m);
    AZ.streetShoe = () => thumb(-1); }

  /* ---------- biçim ızgarası (pencere ve dolap satırı ortak) ---------- */
  const chips = (m, cls) => KEYS().map(k => `<button class="bc-b ${shoeTipOf(m) === k ? "on" : ""}" data-bcm="${m}" data-bck="${k}"><canvas class="bc-cv" width="${cls === "big" ? 120 : 96}" height="${cls === "big" ? 74 : 60}" data-bcd="${m}|${k}"></canvas><b>${tipNm(k)}</b></button>`).join("");
  function paint(root){ (root || document).querySelectorAll("canvas[data-bcd]").forEach(c => { const [m, k] = c.dataset.bcd.split("|"); try { art(c, +m, k); } catch(e){} }); }
  function pick(m, k, root){
    if(!shoeTipSet(m, k)) return; try { SFX.tap(); buzz(10); } catch(_){} save();
    (root || document).querySelectorAll(`.bc-b[data-bcm="${m}"]`).forEach(b => b.classList.toggle("on", b.dataset.bck === k));
    const big = document.querySelector("#modal canvas[data-bcbig]"); if(big) art(big, m, k);
    const lb = document.querySelector("#modal [data-bclab]"); if(lb) lb.textContent = tipNm(k);
  }

  /* ---------- ilk alışta: "Biçimini seç" penceresi ---------- */
  function ask(m){
    if(isSig(m) || !SHOES[m]) return;
    showModal(T("BİÇİMİNİ SEÇ", "PICK YOUR STYLE"),
      T(`<b>${shoeNm(m)}</b> 8 biçimde giyilebilir. İstediğin zaman dolaptan ücretsiz değiştirebilirsin.`, `<b>${shoeNm(m)}</b> comes in 8 styles. You can switch for free any time in your locker.`),
      `<div class="bc-big"><canvas data-bcbig="1" width="300" height="150"></canvas><em data-bclab="1">${tipNm(shoeTipOf(m))}</em></div><div class="bc-grid">${chips(m, "big")}</div>`,
      [{t:T("TAMAM", "DONE"), cls:"green", f:() => { try { if(typeof renderShop === "function" && $("vShop") && $("vShop").offsetParent) renderShop(); } catch(e){} }}],
      {icon:"👟", cls:"bc-modal", onShow:() => { const md = $("modal"); const big = md.querySelector("canvas[data-bcbig]"); if(big) art(big, m, shoeTipOf(m)); paint(md); }});
  }
  /* yeni sahiplenilen ayakkabıyı kayıt anında yakala: hangi yoldan gelirse gelsin (para, elmas, kutu, set) */
  let BASE = null;
  const seed = () => { if(typeof S === "undefined" || !S || !S.acc) return false; const a = S.acc.ayakkabi;
    if(a && a.own && !a.tipAsk) a.tipAsk = a.own.slice();   // eski kayıtlar: elindekiler için pencere açılmaz
    BASE = S; return true; };
  const iv = setInterval(() => { if(seed()) clearInterval(iv); }, 400);
  if(typeof save === "function"){ const sv0 = window.save;
    window.save = function(){ const r = sv0.apply(this, arguments);
      try { const a = S && S.acc && S.acc.ayakkabi;
        if(a && a.own){
          if(!a.tipAsk) a.tipAsk = BASE === S ? [] : a.own.slice();
          const nw = a.own.filter(m => !a.tipAsk.includes(m));
          if(nw.length){ a.tipAsk.push(...nw); sv0.apply(this, arguments);
            nw.filter(m => !isSig(m) && !(a.tip && a.tip[m])).forEach((m, i) => setTimeout(() => ask(m), 650 + i*50)); } }
      } catch(e){ window.__bcErr = String(e && e.stack || e); }
      return r; }; }

  /* ---------- dolap / mağaza satırı ---------- */
  function row(cat, sel, dl){
    try {
      if(cat === "ayakkabi"){
        const a = S.acc.ayakkabi, worn = a && a.on ? a.m : -1, m = sel && sel.cat === "ayakkabi" ? +sel.key : worn;
        const own = m < 0 || !!(a && a.own && a.own.includes(m));
        if(!own || isSig(m) || (!dl && !(sel && sel.cat === "ayakkabi"))) return "";
        return `<div class="bc-row"><div class="bc-h"><b>${T("BİÇİM", "STYLE")}</b><small>${shoeNm(m)} · ${T("ücretsiz değiştir", "switch for free")}</small></div><div class="bc-sc">${chips(m)}</div></div>`;
      }
      if(cat === "dovme"){
        const d = S.acc.dovme; if(!d || !d.own || !d.own.length) return "";
        const y = d.yer === "bacak" ? "bacak" : "kol";
        return `<div class="bc-row"><div class="bc-h"><b>${T("DÖVME YERİ", "TATTOO SPOT")}</b><small>${T("maçta görünür", "shows in games")}</small></div>
          <div class="bc-yer"><button class="${y === "kol" ? "on" : ""}" data-bcyer="kol">💪 ${T("Kol", "Arm")}</button><button class="${y === "bacak" ? "on" : ""}" data-bcyer="bacak">🦵 ${T("Bacak", "Leg")}</button></div></div>`;
      }
    } catch(e){ window.__bcErr = String(e && e.stack || e); }
    return "";
  }
  document.addEventListener("click", e => {
    const b = e.target.closest(".bc-b[data-bck]");
    if(b){ e.stopPropagation(); const inModal = !!b.closest("#modal"); pick(+b.dataset.bcm, b.dataset.bck, inModal ? $("modal") : null);
      if(!inModal && typeof renderShop === "function") renderShop(); return; }
    const y = e.target.closest("[data-bcyer]");
    if(y){ e.stopPropagation(); const d = S.acc.dovme; if(!d) return; d.yer = y.dataset.bcyer; try { SFX.tap(); } catch(_){} save(); if(typeof renderShop === "function") renderShop(); }
  }, true);
  const rs = window.renderShop;
  if(typeof rs === "function") window.renderShop = function(){ const r = rs.apply(this, arguments);
    try { const v = $("vShop"); if(v) paint(v); const sc = v && v.querySelector(".bc-sc .bc-b.on"); if(sc) sc.scrollIntoView({block:"nearest", inline:"center"}); } catch(e){} return r; };

  const css = document.createElement("style");
  css.textContent = `
  .bc-row{margin:8px 0 4px;padding:8px 8px 9px;border-radius:14px;background:#141a52;box-shadow:inset 0 0 0 2px #2c3a8a}
  .bc-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 2px 6px} .bc-h b{font:800 italic 12px/1 var(--ui);letter-spacing:.6px;color:#ffc83d} .bc-h small{font:700 10px/1.2 var(--ui);color:#aab4e8;text-align:right}
  .bc-sc{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none} .bc-sc::-webkit-scrollbar{display:none}
  .bc-b{flex:none;width:74px;padding:3px 2px 5px;border-radius:11px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;display:flex;flex-direction:column;align-items:center;gap:2px;border:0;color:#fff;cursor:pointer;font-family:var(--ui)}
  .bc-b.on{background:#2a2f6e;box-shadow:inset 0 0 0 2px #ffc83d,0 0 10px rgba(255,200,61,.35)}
  .bc-b b{font:800 9.5px/1.1 var(--ui);text-align:center;white-space:normal}
  .bc-cv{width:68px;height:42px;display:block}
  .bc-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:6px} .bc-grid .bc-b{width:auto} .bc-grid .bc-cv{width:100%;height:auto;aspect-ratio:120/74}
  .bc-big{position:relative;border-radius:14px;background:radial-gradient(ellipse at 50% 60%,#2d3a9a,#141a52 70%);box-shadow:inset 0 0 0 2px #3b4ab0}
  .bc-big canvas{width:100%;height:auto;display:block} .bc-big em{position:absolute;left:8px;top:8px;padding:4px 8px;border-radius:8px;background:#ffc83d;color:#2a1a00;font:800 11px/1 var(--ui);font-style:normal}
  .bc-yer{display:grid;grid-template-columns:1fr 1fr;gap:6px}
  .bc-yer button{padding:10px 6px;border-radius:11px;background:#0f1444;box-shadow:inset 0 0 0 2px #2c3a8a;border:0;color:#fff;font:800 13px/1 var(--ui);cursor:pointer}
  .bc-yer button.on{background:#2a2f6e;box-shadow:inset 0 0 0 2px #ffc83d}`;
  document.head.appendChild(css);
  window.BC = {row, ask, art, thumb, paint};
})();
