/* bufe.js — 16 Ara 2026 (kullanıcı: "bufeye tiklayinca ordan enerji icecegi alabilelim")
   Yaşam › Evim'deki Sokağım sahnesinde soldaki Anadolu Büfe'ye dokununca enerji içeceği penceresi açılır.
   - Ürün oyundaki "icecek" (SHOP): aynı fiyat, aynı etki (+DRINK_E enerji, çantaya gider). Satın alma oyunun kendi doBuy'ından geçer.
   - Para yetmiyorsa mağazadaki gibi gri, basılamayan fiyat düğmesi ve ne kadar eksik olduğu yazılır.
   - Büfenin üstünde küçük, yanıp sönen bir içecek işareti var; ilk dokunuşa kadar yanında "Dokun: enerji içeceği" baloncuğu durur (S.bufeTip).
   - Sahne bir resim (yasam.js streetUrl, 360×236); dokunma alanı resmin üstünde, büfenin bulunduğu kutuya yerleşir. Sahnede başka dokunma alanı yok. */
(function(){
  "use strict";
  if(window.BF || typeof renderShop !== "function" || typeof SHOP === "undefined") return;
  const T = (tr, en) => Lg(tr, en);
  const item = () => SHOP.find(x => x.id === "icecek");
  /* büfe kutusu (sahne birimi, 360×236): tente ve vitrin dahil x 1–95, y 91–189 */
  const BOX = {x:1, y:91, w:94, h:98}, pc = (v, t) => (v/t*100).toFixed(2) + "%";

  const css = document.createElement("style"); css.id = "bfCss";
  css.textContent = `
  .bf-hot{position:absolute;left:${pc(BOX.x, 360)};top:${pc(BOX.y, 236)};width:${pc(BOX.w, 360)};height:${pc(BOX.h, 236)};padding:0;margin:0;border:0;background:none;cursor:pointer;-webkit-tap-highlight-color:transparent;border-radius:6px;z-index:2}
  .bf-hot:active{background:rgba(255,224,138,.18)}
  .bf-hot .bf-ic{position:absolute;right:-4px;top:-24px;width:26px;height:26px;border-radius:50%;background:#17493a;box-shadow:0 0 0 2px #ffe08a,0 2px 0 rgba(0,0,0,.4);display:grid;place-items:center;font-size:14px;line-height:1;animation:bfPulse 1.6s ease-in-out infinite}
  .bf-hot .bf-ic img{width:16px;height:16px}
  .bf-hot .bf-tip{position:absolute;left:58%;top:-52px;white-space:nowrap;background:#fff;color:#17204a;font:800 11px/1 var(--ui,'Baloo 2',sans-serif);padding:6px 9px;border-radius:10px;box-shadow:0 2px 0 rgba(0,0,0,.35);animation:bfBob 1.8s ease-in-out infinite}
  .bf-hot .bf-tip::after{content:"";position:absolute;left:14px;bottom:-5px;border:5px solid transparent;border-bottom:0;border-top-color:#fff}
  @keyframes bfPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.14)}}
  @keyframes bfBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}
  .bf-pop{text-align:center;font-family:var(--ui)}
  .bf-pop .bf-sign{display:inline-block;background:#17493a;color:#ffe08a;font:900 12px/1 Arial,sans-serif;letter-spacing:.9px;padding:6px 12px;border-radius:6px;box-shadow:inset 0 0 0 1px #ffe08a}
  .bf-pop canvas{display:block;width:96px;height:110px;margin:8px auto 2px}
  .bf-pop b.nm{display:block;font-size:19px;color:inherit}
  .bf-pop .bf-fx{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:6px 0 4px}
  .bf-pop .bf-fx span{background:#e8fff3;color:#0d7a4a;font-weight:800;font-size:12px;padding:4px 8px;border-radius:8px}
  .bf-pop small{display:block;color:inherit;opacity:.78;font-size:12px;margin-top:4px}
  .bf-pop small.bf-no{color:#ff6b6b;opacity:1;font-weight:800}
  `;
  document.head.appendChild(css);

  function street(){ return !(typeof owns === "function" && owns("ev")); }
  function place(){
    const img = document.querySelector("#vLife .yz-hero > img.yz-sc"); if(!img || !street()) return;
    const host = img.parentElement; if(host.querySelector(".bf-hot")) return;
    const tip = !(S && S.bufeTip) ? `<span class="bf-tip">${T("Dokun: enerji içeceği", "Tap: energy drink")}</span>` : "";
    host.insertAdjacentHTML("beforeend", `<button class="bf-hot" data-bufe aria-label="${T("Anadolu Büfe: enerji içeceği", "Anadolu Kiosk: energy drink")}"><span class="bf-ic">🥤</span>${tip}</button>`);
  }
  const orig = window.renderShop;
  window.renderShop = function(){ const r = orig.apply(this, arguments); try{ place(); }catch(e){ console.error("[bufe]", e); } return r; };

  function open(rect){
    const it = item(); if(!it) return;
    if(S && !S.bufeTip){ S.bufeTip = 1; try{ save(); }catch(_){} document.querySelectorAll(".bf-tip").forEach(x => x.remove()); }
    const price = priceOf(it), can = S.money >= price, full = typeof bagFull === "function" && bagFull(it), n = (S.items && S.items.icecek) || 0;
    const html = `<div class="bf-pop"><span class="bf-sign">${T("ANADOLU BÜFE", "ANADOLU KIOSK")}</span><canvas width="200" height="230"></canvas>
      <b class="nm">${it.nm}</b><div class="bf-fx"><span>+${DRINK_E} ${T("enerji", "energy")}</span><span>${T("gün harcamaz", "no day used")}</span></div>
      <small>${T(`Çantana gider · çantanda <b>${n}</b> tane`, `Goes to your bag · you have <b>${n}</b>`)}</small>
      ${full ? `<small class="bf-no">${T("Çantan dolu", "Your bag is full")}</small>` : !can ? `<small class="bf-no">${T(`Paran yetmiyor: ${fmt(price - S.money)} daha lazım`, `Not enough money: you need ${fmt(price - S.money)} more`)}</small>` : ""}</div>`;
    const buy = full ? {t:T("ÇANTA DOLU", "BAG FULL"), cls:"grey"} : can ? {t:T("SATIN AL", "BUY") + " · " + fmt(price), cls:"green", f:() => { window.doBuy("icecek", rect); try{ renderShop(); }catch(_){} }}
      : {t:T("YETERSİZ PARA", "NOT ENOUGH") + " · " + fmt(price), cls:"grey"};
    showSheet(html, [buy, {t:T("KAPAT", "CLOSE"), cls:"ghost"}], {onShow: box => {
      const c = box.querySelector(".bf-pop canvas"); if(c && window.MZ && MZ.canArt) try{ MZ.canArt(c, "ene"); }catch(_){}
      if(!can || full){ const b = box.querySelector(".m-btns .btn"); if(b) b.disabled = true; } }});
  }
  document.addEventListener("click", ev => {
    const b = ev.target.closest("[data-bufe]"); if(!b) return;
    try{ SFX.tap(); }catch(_){}
    open(b.getBoundingClientRect());
  });
  window.BF = {open, place};
})();
