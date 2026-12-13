/* nadirlik.js — 16 Ara 2026 (kullanıcı: "eşsizi çok renkli gökkuşağı geçişli parlak arka plan")
   EŞSİZ kademesi (elmas_ayakkabi.js TIERS[4], renk #ff5a8a) her yerde gökkuşağı: ürün kartı arka planı yavaşça kayan gökkuşağı geçişi + üstünden
   geçen parlama, çerçeve gökkuşağı, "EŞSİZ" etiketi, süzgeç düğmesi ve vitrindeki nadirlik etiketi de gökkuşağı. Yalnızca görünüm; kurallar değişmez.
   Kartlar kademe rengini style="--c:#ff5a8a" ile taşır; seçici buna bakar. */
(function(){
  "use strict";
  const K = '[style*="--c:#ff5a8a"]';
  const RB = "linear-gradient(115deg,#ffb3e6,#ffd2a6,#fff3b0,#b8f5d2,#a9dcff,#c3b4ff,#e6b0ff,#ffb3e6)";   // 13 Ara 2026 (kullanıcı, pastel gökkuşağı referans görseliyle): canlı gökkuşağı yerine pastel tonlar
  /* 13 Ara 2026 (kullanıcı: "Unique biraz daha holo olabilir"): eşsiz kartın zemini hologram folyo: ince çapraz çizgiler + kayan sedef renkler + köşe parlaması */
  const HOLO = "repeating-linear-gradient(115deg,rgba(255,255,255,0) 0 5px,rgba(255,255,255,.28) 5px 6px,rgba(255,255,255,0) 6px 11px),linear-gradient(115deg,#ff9fe8,#fff39a,#8fffcf,#8fe0ff,#bfa2ff,#ff9fe8,#fff39a,#8fffcf)";
  const css = document.createElement("style"); css.id = "nadirlikCss";
  css.textContent = `
  @keyframes rbMove{from{background-position:0% 50%}to{background-position:200% 50%}}
  @keyframes rbShine{0%,55%{transform:translateX(-130%) skewX(-18deg)}100%{transform:translateX(230%) skewX(-18deg)}}
  .m2-it${K},.m3-it${K}{background:${HOLO};background-size:auto,220% 100%;animation:rbMove 5s linear infinite;box-shadow:inset 0 0 0 2px rgba(255,255,255,.85),0 0 12px rgba(230,190,255,.5)!important;overflow:hidden;isolation:isolate}
  .m2-it${K}::before,.m3-it${K}::before{content:"";position:absolute;inset:2px;border-radius:11px;background:radial-gradient(70% 55% at 22% 12%,rgba(255,255,255,.6),transparent 60%),radial-gradient(60% 50% at 85% 95%,rgba(140,255,240,.35),transparent 65%),linear-gradient(180deg,rgba(40,24,90,.04),rgba(24,14,70,.5));z-index:-1}
  .m2-it${K}::after,.m3-it${K}::after{content:"";position:absolute;top:-10%;bottom:-10%;left:0;width:38%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:rbShine 3.2s ease-in-out infinite;pointer-events:none;z-index:2}
  .m2-it${K}.sel,.m3-it${K}.sel{box-shadow:inset 0 0 0 3px #fff,0 0 16px rgba(255,255,255,.7)!important}
  .m2-it${K}>i{background:${RB}!important;background-size:200% 100%!important;animation:rbMove 4s linear infinite;color:#1a0f3a!important;font-weight:900;top:5px!important;left:5px!important;padding:2px 5px!important;border-radius:5px!important;z-index:3}
  .m2-fil button${K}{border:0;color:#1a0f3a!important;background:${RB};background-size:200% 100%;animation:rbMove 5s linear infinite;box-shadow:none}
  .m2-fil button${K}:not(.on){color:#fff!important;background:linear-gradient(#141a52,#141a52) padding-box,${RB} border-box;background-size:auto,200% 100%;border:2px solid transparent;padding:9px 11px}
  .m2-bar${K} .m2-rr{background:${RB}!important;background-size:200% 100%!important;animation:rbMove 4s linear infinite;color:#1a0f3a!important}
  .m2.vt .m2-bar${K} .m2-pv3{background:radial-gradient(circle at 50% 45%,rgba(255,255,255,.22),transparent 68%)!important}
  .m2.vt .m2-bar${K} .m2-pv3.th,.m2.vt .m2-bar${K} .vt-big{background:radial-gradient(circle at 50% 50%,rgba(255,255,255,.28),transparent 62%),conic-gradient(from 0deg,#ffb3e677,#fff3b077,#b8f5d277,#a9dcff77,#c3b4ff77,#ffb3e677)!important;border-radius:50%}
  .m2-bar.v3${K}:not(.m2.vt .m2-bar){box-shadow:inset 0 0 0 2.5px #fff,0 0 14px rgba(230,190,255,.55)!important}`;
  /* 13 Ara 2026 (kullanıcı: "Legendary ve mythic daha parıltılı olmalı, oyunda da değerli olduğu belli olsun"):
     GİZEMLİ (#ea3431) ve EFSANEVİ (#fcf157) kartlarında ışıltı: nabız gibi atan hale, üstten geçen parlama, göz kırpan yıldız tozu, parlayan etiket.
     Efsanevi daha güçlü (altın zemin ışığı + daha sık parlama). Yalnızca görünüm. */
  const GZ = '[style*="--c:#ea3431"]', EF = '[style*="--c:#fcf157"]';
  const dots = (c) => [[12,18,1],[82,12,.7],[68,40,.9],[22,58,.6],[90,66,1],[44,26,.6],[56,78,.7],[8,84,.8]].map(([x,y,r]) => `radial-gradient(circle at ${x}% ${y}%,${c} 0,${c} ${r}px,transparent ${r + 2.2}px)`).join(",");
  css.textContent += `
  @keyframes nrPulse{0%,100%{filter:brightness(1)}50%{filter:brightness(1.18)}}
  @keyframes nrTwk{0%,100%{opacity:.25}50%{opacity:1}}
  .m2-it${GZ},.m3-it${GZ},.m2-it${EF},.m3-it${EF}{overflow:hidden;isolation:isolate;animation:nrPulse 2.6s ease-in-out infinite}
  .m2-it${GZ},.m3-it${GZ}{background:radial-gradient(120% 80% at 50% 0%,rgba(234,52,49,.42),transparent 70%),linear-gradient(180deg,#3a1220,#1a0a24)!important;box-shadow:inset 0 0 0 2px #ff5a50,inset 0 0 14px rgba(255,90,80,.35),0 0 12px rgba(234,52,49,.55)!important}
  .m2-it${EF},.m3-it${EF}{background:radial-gradient(120% 85% at 50% 0%,rgba(252,241,87,.5),transparent 68%),linear-gradient(180deg,#4a3a10,#1c1430)!important;box-shadow:inset 0 0 0 2.5px #fff7a0,inset 0 0 18px rgba(252,241,87,.45),0 0 16px rgba(252,241,87,.7)!important;animation-duration:2s}
  .m2-it${GZ}::before,.m3-it${GZ}::before{content:"";position:absolute;inset:0;background:${dots("#ffd0c8")};animation:nrTwk 2.2s ease-in-out infinite;pointer-events:none;z-index:1}
  .m2-it${EF}::before,.m3-it${EF}::before{content:"";position:absolute;inset:0;background:${dots("#fffbd0")},${dots("#ffffff").replace(/(\d+)% (\d+)%/g, (m, x, y) => `${(+x*7 + 31) % 96}% ${(+y*5 + 17) % 92}%`)};animation:nrTwk 1.5s ease-in-out infinite;pointer-events:none;z-index:1}
  .m2-it${GZ}::after,.m3-it${GZ}::after,.m2-it${EF}::after,.m3-it${EF}::after{content:"";position:absolute;top:-10%;bottom:-10%;left:0;width:34%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.4),transparent);animation:rbShine 4.2s ease-in-out infinite;pointer-events:none;z-index:2}
  .m2-it${EF}::after,.m3-it${EF}::after{background:linear-gradient(90deg,transparent,rgba(255,255,255,.65),transparent);animation-duration:2.6s}
  .m2-it${GZ}>i{background:linear-gradient(90deg,#ff7a6a,#ea3431)!important;color:#fff!important;font-weight:900;padding:2px 5px!important;border-radius:5px!important;top:5px!important;left:5px!important;z-index:3;box-shadow:0 0 8px rgba(234,52,49,.8)}
  .m2-it${EF}>i{background:linear-gradient(90deg,#fffbd0,#fcf157,#ffc83d)!important;color:#3a2a00!important;font-weight:900;padding:2px 5px!important;border-radius:5px!important;top:5px!important;left:5px!important;z-index:3;box-shadow:0 0 10px rgba(252,241,87,.9)}
  .m2-fil button${GZ}{box-shadow:inset 0 0 0 2px #ea3431,0 0 10px rgba(234,52,49,.55)}
  .m2-fil button${EF}{box-shadow:inset 0 0 0 2px #fcf157,0 0 12px rgba(252,241,87,.6)}
  .m2-bar${GZ} .m2-rr{box-shadow:0 0 10px rgba(234,52,49,.8)}
  .m2-bar${EF} .m2-rr{box-shadow:0 0 12px rgba(252,241,87,.9)}`;
  /* 13 Ara 2026 (kullanıcı: "Mağaza grafiklerini detaylarını iyileştir iyice"): bütün kademelerde derinlik.
     Ürün kartı: üstten kademe renginde ışık, üst kenarda cam parlaması, altta gölge, ürünün arkasında hale ve altında zemin gölgesi.
     Vitrindeki büyük ürün: kademe renginde sahne ışığı + zemin gölgesi. Ana sayfa kutuları: simge arkasında ışık, simgede gölge.
     Bu blok en başa eklenir ki gizemli/efsanevi/eşsiz kuralları üstüne yazabilsin. */
  const det = document.createElement("style"); det.id = "magazaDetayCss";
  det.textContent = `
  .m2-it,.m3-it,.et-dc{background:radial-gradient(115% 70% at 50% 0%,color-mix(in srgb,var(--c) 40%,transparent),transparent 72%),linear-gradient(180deg,color-mix(in srgb,var(--c) 20%,#161c58),#0c1140);
    box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 78%,#0b1030),inset 0 9px 12px -8px rgba(255,255,255,.3),inset 0 -16px 18px -12px rgba(0,0,0,.5),0 3px 0 rgba(0,0,0,.35)}
  .m2-it .m2-th,.m3-it .m2-th,.et-dc .m2-th{position:relative;isolation:isolate}
  .m2-it .m2-th::before,.m3-it .m2-th::before,.et-dc .m2-th::before{content:"";position:absolute;left:8%;right:8%;top:-4%;bottom:-4%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 50%,transparent),transparent);z-index:-1}
  .m2-it .m2-th::after,.m3-it .m2-th::after,.et-dc .m2-th::after{content:"";position:absolute;left:16%;right:16%;bottom:-3px;height:8px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent);z-index:-1}
  .m2-it .m2-th img.th,.m3-it .m2-th img.th,.et-dc .m2-th img.th{filter:drop-shadow(0 3px 2px rgba(0,0,0,.45))}
  .m2-it>b,.et-dc>b{text-shadow:0 1px 0 rgba(0,0,0,.45)}
  .m2-it>i,.m3-it>i{color:color-mix(in srgb,var(--c) 45%,#fff)}
  .m2.vt .vt-big{position:relative;isolation:isolate;overflow:visible;background:radial-gradient(closest-side,color-mix(in srgb,var(--c) 42%,transparent),transparent 74%)}
  .m2.vt .vt-big::before{content:"";position:absolute;left:50%;top:50%;width:140px;height:140px;transform:translate(-50%,-50%);border-radius:50%;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 55%,transparent),0 0 22px color-mix(in srgb,var(--c) 35%,transparent);z-index:-1}
  .m2.vt .vt-big::after{content:"";position:absolute;left:20%;right:20%;bottom:13%;height:13px;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.6),transparent);z-index:-1}
  .m2.vt .vt-big img.th{filter:drop-shadow(0 6px 4px rgba(0,0,0,.45))}
  .m2-cats .c2>span{position:relative;isolation:isolate}
  .m2-cats .c2>span::before{content:"";position:absolute;left:50%;top:50%;width:64px;height:64px;transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--c1) 55%,transparent),transparent);z-index:-1}
  .m2-cats .c2 img.ci{filter:drop-shadow(0 4px 3px rgba(0,0,0,.5));transform:scale(1.1)}
  .m2-cats .c2>b{text-shadow:0 1px 0 rgba(0,0,0,.5)}`;
  document.head.appendChild(det);
  document.head.appendChild(css);
})();
