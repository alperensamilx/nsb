/* ustcubuk.js — 15 Ara 2026 (kullanıcı: "Elmas ve paranın sağ taraflarında + olsun, onlara tıklayınca onları satın alma ekranına gitsin")
   Kariyer ekranının üst çubuğunda para ve elmas kutusunun sağ ucuna yuvarlak "+" düğmesi (para altın, elmas mavi; kalın lacivert çizgi).
   "+" kutunun içinde: kutunun data-act'i (golds → Altın Mağazası, gems → Elmas paketleri) aynen çalışır, kutunun tamamına dokunmak da aynı ekranı açar.
   Üst çubuk yalnızca kariyer ekranında; maçta ve antrenmanda görünmez. Taraftar kutusunda yok. */
(function(){
  "use strict";
  if(window.__ustcubuk) return; window.__ustcubuk = 1;
  const css = `
  /* 375 px'te sığsın: sayılar 15 px, kutular arası biraz daralır; para ve elmas kutusu daralmaz, taraftar kutusu gerekirse daralır */
  #career .topbar{gap:6px;padding-left:10px;padding-right:10px} #career .topbar .wal{margin-left:10px;font-size:15px} #career .topbar .sp{min-width:0}
  #career .topbar .wal[data-act]{flex:0 0 auto;max-width:none;padding-right:12px;padding-left:18px} #career .topbar .wal:nth-child(3){flex:0 1 auto;min-width:0;max-width:100px;padding-left:18px;padding-right:4px}
  #career .topbar .iconbtn{flex:0 0 auto}
  #career .topbar .wal .wp{position:absolute;right:-12px;top:50%;width:24px;height:24px;margin-top:-12px;box-sizing:border-box;border-radius:50%;z-index:2;
    border:2.5px solid #0a0f33;background:radial-gradient(circle at 35% 28%,#fff6c4 0 14%,transparent 15%),linear-gradient(180deg,#ffe27a,#ffb321 60%,#e58a00);
    box-shadow:0 2px 0 #0a0f33;display:flex;align-items:center;justify-content:center;pointer-events:none}
  #career .topbar .wal.gem .wp{background:radial-gradient(circle at 35% 28%,#e9fbff 0 14%,transparent 15%),linear-gradient(180deg,#8ff0ff,#38b6ff 60%,#1a7fe0)}
  #career .topbar .wal .wp::before,#career .topbar .wal .wp::after{content:"";position:absolute;left:50%;top:50%;background:#0a0f33;border-radius:1.5px}
  #career .topbar .wal .wp::before{width:11px;height:3.4px;margin:-1.7px 0 0 -5.5px}
  #career .topbar .wal .wp::after{width:3.4px;height:11px;margin:-5.5px 0 0 -1.7px}
  #career .topbar .wal[data-act]::before{content:"";position:absolute;right:-16px;top:50%;width:32px;height:36px;margin-top:-18px}   /* + için en az 32 px dokunma alanı (kutunun kendisi) */
  #career .topbar .wal[data-act]:active .wp{transform:scale(.88)}
  #career .topbar .wal b{white-space:nowrap;letter-spacing:-.2px}`;
  const st = document.createElement("style"); st.id = "ustcubukCss"; st.textContent = css; document.head.appendChild(st);
  const add = () => document.querySelectorAll('#career .topbar .wal[data-act="golds"], #career .topbar .wal[data-act="gems"]').forEach(w => {
    if(w.querySelector(".wp")) return; const p = document.createElement("span"); p.className = "wp"; p.setAttribute("aria-hidden", "true"); w.appendChild(p);
    w.setAttribute("aria-label", w.dataset.act === "gems" ? Lg("Elmas al", "Get gems") : Lg("Altın al", "Get gold")); });
  add(); document.addEventListener("DOMContentLoaded", add);
})();
