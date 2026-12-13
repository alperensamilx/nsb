/* NSB · Kariyer ekranı (12 Ara 2026; kullanıcı: "kariyer sekmesini de yeniden yapalım, aynı tarzı koruyalım, yerlerini değiştirmek,
   yeniden tasarlamak istediğin şeyler varsa sana bırakıyorum, yeni eklediğin şeylerden koymak istersen"):
   köşeli beyaz paneller; oyuncu kartı yerine kendi oyuncunun boydan çizimi (üstündeki aksesuarlarla), yetenek çubukları; hazırsa ücretsiz sandık kısayolu.
   Oyunun kendi içeriğini taşır ve boyar, kural ve veri değiştirmez. arayuz.js'ten sonra yüklenir. */
(() => {
  "use strict";
  if(window.KR || !window.AZ || !AZ.RETRO) return;
  const T = (tr, en) => (typeof Lg === "function" ? Lg(tr, en) : tr);
  const TIER = { bronz: "#b8733f", gumus: "#7f8cab", altin: "#d99a12", platin: "#2f9d98", efsane: "#e0452a", elmas: "#6a5cff" };
  const R = ":is(#career.az-rt #vHub, #cPreview.kr-pv) ";   // 12 Ara 2026 (kullanıcı: "kayıttaki karakter kartını da güncelleyelim, kariyerdeki değişince o da değişsin otomatik"): kayıt ekranı aynı kartı ve aynı stilleri kullanır
  const pn = (img, a, b, c) => `border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:${a}px ${b}px ${c}px;border-image:url(assets/ui/${img}.png) 40 40 56 fill/${a}px ${b}px ${c}px stretch`;
  const W = pn("pn-white", 12, 12, 17), WS = pn("pn-white", 8, 8, 12);
  document.head.insertAdjacentHTML("beforeend", `<style id="krCss">
  ${R}.pcard{display:none}
  /* oyuncu paneli */
  ${R}.kr-hero{${W};color:var(--ink);font-family:var(--ui);display:grid;grid-template-columns:112px 1fr;gap:0 12px;padding:1px 0 0;margin-bottom:8px}
  ${R}.kr-stage{position:relative;height:128px;background:linear-gradient(180deg,#232c6e,#141a45 62%,#3b2a1c 62%,#5a3f28);box-shadow:0 0 0 2px #1b2550;overflow:hidden}
  ${R}.kr-stage::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.06) 0 2px,transparent 2px 13px)}
  ${R}.kr-stage canvas{position:absolute;left:50%;bottom:-3px;height:138px;width:auto;transform:translateX(-50%)}
  ${R}.kr-no{position:absolute;left:4px;top:3px;font:800 italic 20px/1 var(--display);color:rgba(255,255,255,.38)}
  ${R}.kr-id{min-width:0;display:flex;flex-direction:column}
  ${R}.kr-top{display:flex;align-items:flex-start;gap:8px}
  ${R}.kr-ovr{flex:none;width:62px;padding:3px 0 5px;text-align:center;color:#fff;background:var(--tc);box-shadow:0 0 0 2px #1b2550,0 4px 0 #1b2550,inset 0 3px 0 rgba(255,255,255,.3);cursor:pointer}
  ${R}.kr-ovr b{display:block;font:800 italic 40px/.95 var(--display);text-shadow:0 3px 0 rgba(0,0,0,.25)}
  ${R}.kr-ovr small{display:block;font:800 9.5px/1 var(--display);letter-spacing:1.6px}
  ${R}.kr-tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
  ${R}.kr-tags span{font:800 italic 12.5px/1 var(--display);letter-spacing:.8px;padding:4px 7px 3px;background:#1b2550;color:#fff;white-space:nowrap}
  ${R}.kr-tags span.tier{background:var(--tc)}
  ${R}.kr-tags img{width:14px!important;height:14px!important;vertical-align:-3px!important;margin-right:3px}
  ${R}.kr-name{display:block;margin-top:auto;padding-top:8px;font:800 italic 25px/1 var(--display);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  ${R}.kr-team{display:flex;align-items:center;gap:5px;margin-top:3px;font-weight:700;font-size:12.5px;color:var(--ink2)}
  ${R}.kr-team svg{width:18px;height:18px;flex:none}
  ${R}.kr-attrs{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:10px}
  ${R}.kr-attrs div{padding:4px 5px 5px;background:#1b2550;color:#fff;text-align:center}
  ${R}.kr-attrs b{display:block;font:800 22px/1 var(--display)}
  ${R}.kr-attrs small{display:block;font:800 10px/1.2 var(--display);letter-spacing:1.1px;color:#aebcf2}
  ${R}.kr-attrs i{display:block;height:5px;margin-top:4px;background:#0d1330;position:relative}
  ${R}.kr-attrs i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--v);background:linear-gradient(180deg,#ffd95e,#f0a400)}
  /* seviye şeridi ve durum karoları */
  ${R}.tierbar{${WS};color:var(--ink);padding:0 4px!important;margin:0 0 8px!important}
  ${R}.tierbar .tb-tx b{color:#c47a00} ${R}.tierbar .tb-go{color:var(--ink);opacity:.7}
  ${R}.y-st{${WS};color:var(--ink);padding:0 1px 1px}
  ${R}.y-st small{color:var(--ink2)}
  /* maç kartı */
  ${R}.mcard{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.mcard .ribbon>b{color:var(--ink);text-shadow:none}
  ${R}.mc-vs{border-image:none;border:0;border-radius:0;background:linear-gradient(180deg,#27317a,#161c4c);box-shadow:0 0 0 2px #1b2550,inset 0 3px 0 rgba(255,255,255,.12);color:#fff;padding:9px 4px 9px!important;position:relative;overflow:hidden}
  ${R}.mc-vs::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.05) 0 2px,transparent 2px 13px);pointer-events:none}
  ${R}.mc-vs .tm b{text-shadow:0 2px 0 rgba(0,0,0,.4)} ${R}.mc-vs .tm small{color:#c9d6ff}
  ${R}.day small{color:var(--ink2)} ${R}.day.cur small,${R}.day.match.cur small{color:var(--ink)}
  ${R}.day span{opacity:.8} ${R}.dl{background:#c9d1ea;box-shadow:none} ${R}.dl.done{background:#1b2550;box-shadow:none}
  /* 12 Ara 2026 (kullanıcı: "maça çık butonunu kaldıralım kariyerden"): maça alt bardaki MAÇ düğmesinden çıkılır; burada hafta günleri ve durum notu kalır */
  ${R}.y-go .btn[data-act="play"]{display:none}
  ${R}.kr-week{margin:10px 0 0}
  ${R}.kw-h{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 2px 7px}
  ${R}.kw-h b{font:800 italic 15px/1 var(--display);letter-spacing:1px;color:#fff}
  ${R}.kw-h span{font:700 12px/1.25 var(--ui);color:#aebcf2;text-align:right}
  ${R}.kw-r{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:7px}
  ${R}.kw-d{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:62px;padding:0;border:0;background:#0d1330;box-shadow:inset 0 0 0 2px #2b3570;color:#fff;font:inherit}
  ${R}.kw-d span{height:28px;display:grid;place-items:center} ${R}.kw-d span img{width:26px;height:26px} ${R}.kw-d span .gi{width:20px;height:20px;background:#ffd15c}
  ${R}.kw-d small{font:800 10.5px/1 var(--ui);letter-spacing:1px;color:#8492cc!important}
  ${R}.kw-d.todo span::before{content:"";width:8px;height:8px;border-radius:50%;background:#2b3570}
  ${R}.kw-d.done{box-shadow:inset 0 0 0 2px #2de2e6,inset 0 -4px 0 #2de2e6} ${R}.kw-d.done small{color:#2de2e6!important}
  ${R}.kw-d.cur{box-shadow:inset 0 0 0 2px #ffd15c,0 0 12px rgba(255,209,92,.45);cursor:pointer;animation:kwP 1.4s ease-in-out infinite} ${R}.kw-d.cur small{color:#ffd15c!important}
  ${R}.kw-d.match{background:linear-gradient(180deg,#3a2414,#1c1220);box-shadow:inset 0 0 0 2px #7a4a1c} ${R}.kw-d.match small{color:#ff8a1a!important}
  ${R}.kw-d.match.cur{box-shadow:inset 0 0 0 2px #ff8a1a,0 0 14px rgba(255,138,26,.6);cursor:default}
  ${R}.kw-bar{display:block;height:4px;margin:7px 0 0;background:#2b3570} ${R}.kw-bar u{display:block;height:100%;background:#2de2e6;transition:width .4s}
  @keyframes kwP{50%{transform:translateY(-2px)}}
  ${R}.y-go{gap:10px} ${R}.kr-note{flex:1;min-width:0;font:700 12.5px/1.3 var(--ui);color:var(--ink2);text-align:right}
  /* kısayol karoları, sandık, sponsor */
  ${R}.y-tile{border-image-source:url(assets/ui/pn-white.png);background:none;color:var(--ink)}
  ${R}.y-tile small{color:#c47a00}
  ${R}.kr-chest{${WS};display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:10px 0 0;padding:0 4px 0 0;color:var(--ink);font-family:var(--ui);text-align:left;cursor:pointer}
  ${R}.kr-chest img{width:64px;height:48px;flex:none;margin:-4px 0}
  ${R}.kr-chest div{flex:1;min-width:0} ${R}.kr-chest b{display:block;font:800 16px/1.1 var(--display);letter-spacing:.4px;text-transform:uppercase}
  ${R}.kr-chest small{display:block;font-weight:700;font-size:11.5px;color:var(--ink2)}
  ${R}.kr-chest em{flex:none;font:800 13px/1 var(--ui);font-style:normal;padding:8px 12px 7px;color:#06321f;background:linear-gradient(180deg,#2ee59d,#0f9f63);box-shadow:0 3px 0 #0a6a41}
  ${R}.y-spon{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.y-spon small{color:var(--ink2)!important} ${R}.y-spon>i,${R}.y-spon>span:last-child{color:var(--ink)}
  /* bugün, milli takım, sezon */
  ${R}.y-card:not(.y-ft){border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.y-card:not(.y-ft) h6 span{color:#c47a00} ${R}.y-card:not(.y-ft) p{color:var(--ink2)}
  ${R}.natc{${W};box-shadow:none!important;color:var(--ink);padding:0 2px}
  ${R}.natc small{color:var(--ink2)} ${R}.natc small b{color:var(--ink)} ${R}.natc .rel-h span{color:var(--ink2)}
  ${R}.season{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.season .ribbon>b{color:var(--ink);text-shadow:none}
  ${R}.season .stats5>div{border-image:none;border:0;border-radius:0;background:#1b2550;color:#fff;padding:6px 0 5px}
  ${R}.season .stats5 small{color:#aebcf2}
  ${R}.season .goal{color:var(--ink2)} ${R}.season .goal b{color:var(--ink)}
  </style>`);


  /* 12 Ara 2026 (kullanıcı: "kariyer sayfası çok renksiz soluk geldi" → üç örnekten "B olsun"): gece arenası. Koyu paneller, neon vurgular, spot ışıklı sahne. */
  document.head.insertAdjacentHTML("beforeend", `<style id="krB">
  ${R}.kr-hero,${R}.tierbar,${R}.y-st,${R}.mcard,${R}.y-tile,${R}.kr-chest,${R}.y-spon,${R}.y-card:not(.y-ft),${R}.natc,${R}.season,${R}.newsbox{border-image-source:url(assets/ui/pn-navy.png)!important;color:#fff!important}
  ${R}small,${R}.kr-team,${R}.kr-note,${R}.goal,${R}.y-card:not(.y-ft) p,${R}.nw p{color:#aebcf2!important}
  ${R}.ribbon>b,${R}.tb-go,${R}.goal b,${R}.natc small b,${R}.y-spon>i{color:#fff!important}
  ${R}.kr-stage{background:radial-gradient(ellipse 70% 90% at 50% 0,rgba(45,226,230,.55),rgba(45,226,230,0) 62%),linear-gradient(180deg,#0a0f2c 0,#131a4a 66%,#3a2a66 66%,#241a44 100%);box-shadow:0 0 0 2px #2de2e6,0 0 14px rgba(45,226,230,.55)}
  ${R}.kr-stage::before{display:none}
  ${R}.kr-ovr{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  ${R}.kr-name{color:#fff;text-shadow:0 0 12px rgba(45,226,230,.75)}
  ${R}.kr-tags span{background:#0d1330;box-shadow:inset 0 0 0 1.5px #2de2e6}
  ${R}.kr-attrs div{background:#0d1330;box-shadow:inset 0 -3px 0 var(--c)}
  ${R}.kr-attrs div:nth-child(1){--c:#f0641e}${R}.kr-attrs div:nth-child(2){--c:#7b4be0}${R}.kr-attrs div:nth-child(3){--c:#2f86e6}${R}.kr-attrs div:nth-child(4){--c:#1f9d63}${R}.kr-attrs div:nth-child(5){--c:#e0a10c}
  ${R}.kr-attrs b{color:var(--c);filter:brightness(1.5)} ${R}.kr-attrs i{display:none}
  ${R}.mc-vs{background:radial-gradient(ellipse 60% 120% at 50% 0,rgba(255,138,26,.5),transparent 70%),#0a0f2c;box-shadow:0 0 0 2px #ff8a1a,0 0 14px rgba(255,138,26,.5)}
  ${R}.y-st .y-top b{color:#2de2e6} ${R}.y-tile small{color:#ff8a1a!important} ${R}.tierbar .tb-tx b{color:#ffd15c}
  ${R}.dl{background:#3a4680} ${R}.dl.done{background:#2de2e6} ${R}.day small{color:#aebcf2!important}
  ${R}.season .stats5>div{background:#0d1330;box-shadow:inset 0 -3px 0 #2de2e6}
  ${R}.y-ft small{color:#6b4a00!important}
  </style>`);


  /* 12 Ara 2026 (kullanıcı: "kariyer sayfasında da o fotoğraf olsun ve yukarıdaki profil kartını geliştirelim"): boydan çizim yerine eski yüzlü portre;
     kart: seviye renginde çerçeveli portre ve seviye rozeti, büyük yetenek kutusu, renkli yetenek çubukları, seviye ilerlemesi kartın içinde. */
  document.head.insertAdjacentHTML("beforeend", `<style id="krP">
  ${R}.kr-hero{grid-template-columns:118px 1fr;gap:0 12px;padding:2px 1px 1px}
  ${R}.kr-stage{height:136px;background:radial-gradient(ellipse 80% 70% at 50% 8%,color-mix(in srgb,var(--tc) 75%,#fff 0%),transparent 68%),linear-gradient(180deg,#0a0f2c,#161d52);box-shadow:0 0 0 2px var(--tc),0 0 16px color-mix(in srgb,var(--tc) 70%,transparent)}
  ${R}.kr-stage::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 2px,transparent 2px 14px);pointer-events:none}
  ${R}.kr-stage .avatar{position:absolute;left:50%;bottom:-6px;width:128px;height:auto;transform:translateX(-50%);filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
  ${R}.kr-no{left:5px;top:4px;font-size:22px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.45);z-index:2}
  ${R}.kr-tb{position:absolute;right:3px;top:3px;width:30px;height:30px;z-index:2;filter:drop-shadow(0 2px 3px rgba(0,0,0,.5))}
  ${R}.kr-ovr{width:70px;padding:5px 0 6px} ${R}.kr-ovr b{font-size:46px}
  ${R}.kr-name{font-size:27px;padding-top:6px}
  ${R}.kr-sub{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  ${R}.kr-sub span{font:800 11.5px/1 var(--ui);padding:4px 7px 3px;background:#0d1330;color:#cfd9ff!important;box-shadow:inset 0 0 0 1.5px #3a4680;white-space:nowrap}
  ${R}.kr-sub span b{color:#ffd15c}
  ${R}.kr-attrs{margin-top:11px}
  ${R}.kr-attrs div{box-shadow:inset 0 0 0 1.5px #2a3470;padding:5px 5px 6px}
  ${R}.kr-attrs i{display:block;height:5px;margin-top:5px;background:#232c63} ${R}.kr-attrs i::after{background:var(--c);filter:brightness(1.35)}
  ${R}.kr-hero .tierbar{grid-column:1/-1;border:0!important;border-image:none!important;background:#0d1330!important;box-shadow:inset 0 0 0 1.5px #2a3470!important;margin:7px 0 0!important;padding:6px 9px!important;border-radius:0!important;width:100%;box-sizing:border-box}
  ${R}.kr-hero .tierbar img{width:26px;height:26px}
  ${R}.kr-stage{box-shadow:0 0 0 1px #10142e,0 0 0 4px var(--tc),0 0 0 5px var(--t2),0 0 18px color-mix(in srgb,var(--tc) 75%,transparent);margin:3px 0 0 4px}
  ${R}.kr-tier{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:4px 0 3px;text-align:center;font:800 italic 13px/1 var(--display);letter-spacing:3px;color:#10142e;background:linear-gradient(90deg,var(--t2),var(--t1) 50%,var(--t2));box-shadow:0 -1px 0 #10142e,inset 0 1px 0 rgba(255,255,255,.55)}
  ${R}.kr-shine{position:absolute;inset:0;z-index:2;overflow:hidden;pointer-events:none}
  ${R}.kr-shine::before{content:"";position:absolute;top:-20%;bottom:-20%;left:-70%;width:38%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,color-mix(in srgb,var(--t1) 60%,transparent),transparent);animation:krshine 4.2s ease-in-out infinite}
  @keyframes krshine{0%,58%{left:-70%}100%{left:140%}}
  ${R}.kr-ovr{background:linear-gradient(170deg,var(--t1),var(--tc) 45%,var(--t2));color:#10142e;box-shadow:0 0 0 2px #10142e,0 0 0 4px var(--tc),0 0 14px color-mix(in srgb,var(--tc) 70%,transparent);margin:3px 0 0 3px}
  ${R}.kr-ovr b{text-shadow:0 2px 0 rgba(255,255,255,.4)} ${R}.kr-ovr small{color:#10142e!important}
  ${R}.kr-hero[data-tier] .kr-stage .avatar{bottom:10px}
  ${R}.kr-hero .tierbar{background:rgba(13,19,48,.85)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 55%,#2a3470)!important;margin:8px 0 0!important}
  ${R}.kr-hero .tierbar .tb-tx{color:#fff;white-space:normal} ${R}.kr-hero .tierbar .tb-go{color:#fff}
  ${R}.kr-elo{grid-column:1/-1;display:grid;grid-template-columns:repeat(6,1fr);gap:3px;width:100%;margin:6px 0 0;padding:0;border:0;background:none;cursor:pointer;font-family:var(--ui)}
  ${R}.kr-elo span{position:relative;min-width:0;padding:5px 1px 4px;text-align:center;background:rgba(13,19,48,.85);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 45%,#1b2550)}
  ${R}.kr-elo i{display:block;height:5px;margin:0 5px 4px;background:linear-gradient(90deg,var(--c2),var(--c1) 50%,var(--c2))}
  ${R}.kr-elo b{display:block;font:800 italic 11px/1 var(--display);letter-spacing:.6px;color:var(--c)}
  ${R}.kr-elo small{display:block;margin-top:3px;font:700 9px/1.05 var(--ui);color:#dfe6ff!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  ${R}.kr-elo em{display:block;margin-top:2px;font:800 9.5px/1 var(--display);font-style:normal;color:#8f9ad0}
  ${R}.kr-elo .lk{opacity:.82} ${R}.kr-elo .lk i{background:#3a4680} ${R}.kr-elo .lk b{filter:saturate(.75)}   /* 12 Ara 2026: kilitli seviyeler okunmuyordu (eskiden %50 soluk) */
  ${R}.kr-elo .cur{box-shadow:inset 0 0 0 2px var(--c),0 0 10px color-mix(in srgb,var(--c) 60%,transparent);background:color-mix(in srgb,var(--c) 22%,#0d1330)}
  ${R}.kr-elo .cur em{color:#fff}
  ${R}.kr-elo .ok::after{content:"✔";position:absolute;right:2px;top:1px;font:900 8px/1 var(--ui);color:#2fbf71}
  /* 12 Ara 2026 (kullanıcı: "komple bütün dikdörtgeni bronz, gümüş, altın yapsak"): kartın tamamı seviyenin madeninden */
  ${R}.kr-hero[data-tier]{position:relative;border:0!important;border-image:none!important;padding:11px 11px 10px!important;overflow:hidden;
    background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 2px,transparent 2px 16px),linear-gradient(150deg,color-mix(in srgb,var(--t1) 70%,#10142e) 0%,color-mix(in srgb,var(--tc) 62%,#10142e) 28%,color-mix(in srgb,var(--t2) 55%,#0a0d22) 62%,color-mix(in srgb,var(--t2) 30%,#070918) 100%)!important;
    box-shadow:inset 0 0 0 2px var(--t1),inset 0 0 0 4px var(--t2),inset 0 0 0 5px rgba(16,20,46,.55),0 4px 0 color-mix(in srgb,var(--t2) 60%,#000),0 0 18px color-mix(in srgb,var(--tc) 45%,transparent)}
  ${R}.kr-hero[data-tier]::after{content:"";position:absolute;top:-10%;bottom:-10%;left:-40%;width:22%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);animation:krshine 5.5s ease-in-out infinite;pointer-events:none}
  ${R}.kr-hero[data-tier] > *{position:relative;z-index:1}
  ${R}.kr-hero[data-tier] .kr-stage{margin:0;box-shadow:0 0 0 2px #10142e,0 0 0 4px var(--t1)}
  ${R}.kr-hero[data-tier] .kr-ovr{margin:0;box-shadow:0 0 0 2px #10142e,0 0 0 4px var(--t1)}
  ${R}.kr-hero[data-tier] .kr-name{text-shadow:0 2px 0 rgba(16,20,46,.6)}
  ${R}.kr-hero[data-tier] .kr-team{color:#fff!important;text-shadow:0 1px 0 rgba(16,20,46,.6)}
  ${R}.kr-hero[data-tier] .kr-attrs div{background:rgba(13,19,48,.82);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 55%,#2a3470)}
  ${R}.kr-hero[data-tier] .kr-sub span{background:rgba(13,19,48,.82);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 55%,#3a4680)}
  </style>`);

  /* 12 Ara 2026 (kullanıcı: "oyuncu kartını güzelleştirelim, bronz tonu güzel bir ton olsun, eski versiyondaki son hâli güzeldi"): kartın zemini ilk kartın maden geçişleri */
  const TIERB = { bronz: "linear-gradient(140deg,#a9683a 0%,#6b3a1d 42%,#2a170c 100%)", gumus: "linear-gradient(140deg,#a3afc8 0%,#4d5874 45%,#1b2033 100%)", altin: "linear-gradient(140deg,#f2c14e 0%,#8a6212 45%,#2e2105 100%)",
    platin: "linear-gradient(140deg,#bfeee8 0%,#3f8f93 45%,#0c2a30 100%)", elmas: "linear-gradient(140deg,#9fd4ff 0%,#5a4dff 40%,#b14dff 70%,#1a0838 100%)", efsane: "linear-gradient(140deg,#ffd36b 0%,#ff6a2a 35%,#c0102a 65%,#2a0208 100%)" };
  document.head.insertAdjacentHTML("beforeend", `<style id="krB">
  ${R}.kr-hero[data-tier]{border-radius:16px!important;
    background:radial-gradient(ellipse 90% 55% at 18% 0,rgba(255,255,255,.22),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.045) 0 2px,transparent 2px 18px),var(--tb)!important;
    box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 75%,transparent),inset 0 2px 0 rgba(255,255,255,.28),0 5px 0 color-mix(in srgb,var(--t2) 45%,#000),0 12px 24px rgba(0,0,0,.45)!important}
  ${R}.kr-hero[data-tier] .kr-stage{border-radius:11px;box-shadow:0 0 0 2px rgba(16,20,46,.85),0 0 0 3.5px var(--t1),0 6px 12px rgba(0,0,0,.4);background:radial-gradient(ellipse 85% 70% at 50% 6%,color-mix(in srgb,var(--t1) 55%,transparent),transparent 70%),linear-gradient(180deg,#141a45,#0a0f2c)}
  ${R}.kr-hero[data-tier] .kr-tier{border-radius:0 0 9px 9px}
  ${R}.kr-hero[data-tier] .kr-ovr{border-radius:10px;box-shadow:0 0 0 2px rgba(16,20,46,.85),0 0 0 3.5px var(--t1),0 5px 10px rgba(0,0,0,.35)}
  ${R}.kr-hero[data-tier] .kr-name{color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.45)}
  ${R}.kr-hero[data-tier] .kr-attrs div,${R}.kr-hero[data-tier] .kr-sub span,${R}.kr-hero[data-tier] .tierbar,${R}.kr-hero[data-tier] .kr-elo span{border-radius:8px!important;background:rgba(10,13,34,.62)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 38%,transparent)!important;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}
  ${R}.kr-hero[data-tier] .kr-elo .cur{background:color-mix(in srgb,var(--c) 26%,rgba(10,13,34,.7))!important;box-shadow:inset 0 0 0 2px var(--c),0 0 10px color-mix(in srgb,var(--c) 55%,transparent)!important}
  ${R}.kr-hero[data-tier] .kr-attrs small{color:color-mix(in srgb,var(--t1) 70%,#fff)!important}
  /* 12 Ara 2026 (kullanıcı: "en baştan tasarlar mısın"): yeni kart düzeni */
  ${R}.kr-hero[data-tier]{grid-template-columns:120px 1fr;gap:0 13px;align-items:stretch}
  ${R}.kr-hero .kr-stage{height:138px}
  ${R}.kr-hero .kr-stage .kr-ovr{position:absolute;left:6px;top:6px;z-index:3;width:40px;margin:0;padding:3px 0 4px;border-radius:9px!important;box-shadow:0 0 0 1.5px rgba(16,20,46,.9),0 3px 8px rgba(0,0,0,.45)!important}
  ${R}.kr-hero .kr-stage .avatar{left:57%!important;bottom:19px!important}
  ${R}.kr-hero .kr-stage .kr-ovr b{font-size:25px;line-height:.95} ${R}.kr-hero .kr-stage .kr-ovr small{font-size:6.5px;letter-spacing:.5px;margin-top:1px}
  ${R}.kr-hero .kr-id{justify-content:space-between;padding:1px 0 2px}
  /* 12 Ara 2026 (kullanıcı: "yetenekleri çözmemiz lazım, diğerleri iyi"): kutular koyu ve çubuklu olunca bulanık duruyordu. Her yetenek kendi renginde
     dolgulu, çerçeveli bir kare; büyük beyaz sayı, altında küçük etiket; ilerleme çubuğu yok. */
  ${R}.kr-hero .kr-id > .kr-attrs{grid-column:auto;margin:0!important;gap:5px}
  ${R}.kr-hero[data-tier] .kr-id > .kr-attrs div{aspect-ratio:.9;padding:0 1px!important;display:flex;flex-direction:column-reverse;justify-content:center;align-items:center;gap:3px;min-width:0;border-radius:9px!important;
    background:linear-gradient(180deg,color-mix(in srgb,var(--c) 78%,#fff 0%),color-mix(in srgb,var(--c) 62%,#10142e))!important;
    box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.38),inset 0 -3px 0 rgba(0,0,0,.2),0 2px 5px rgba(0,0,0,.3)!important;-webkit-backdrop-filter:none;backdrop-filter:none}
  ${R}.kr-hero[data-tier] .kr-id > .kr-attrs small{font-size:8px;letter-spacing:.3px;white-space:nowrap;color:rgba(255,255,255,.92)!important;line-height:1}
  ${R}.kr-hero .kr-id > .kr-attrs b{font-size:21px;margin:0;color:#fff!important;filter:none!important;text-shadow:0 2px 0 rgba(0,0,0,.28);line-height:.95}
  ${R}.kr-hero .kr-id > .kr-attrs i{display:none!important}
  ${R}.kr-hero .kr-id .kr-name{margin-top:0;padding-top:2px;font-size:27px;line-height:1}   /* 12 Ara 2026 (kullanıcı: "yerlerini beğenmedim yeteneklerin"): ad üstte, yetenek kareleri sağ sütunun dibinde, portrenin alt kenarıyla hizalı */
  ${R}.kr-hero .kr-id{justify-content:flex-start}
  ${R}.kr-hero .kr-id > .kr-attrs{margin-top:auto!important}
  ${R}.kr-hero .kr-id .kr-team{margin-top:5px;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
  ${R}.kr-hero .kr-meta{display:flex;align-items:center;gap:7px;margin-top:6px;font:800 11.5px/1 var(--ui);color:#fff;opacity:.92;white-space:nowrap}
  ${R}.kr-hero .kr-meta > span + span::before{content:"·";margin-right:7px;opacity:.7}
  ${R}.kr-hero .kr-meta .kr-tags{display:inline-flex;flex-direction:row;gap:6px}
  ${R}.kr-hero .kr-meta .kr-tags span{font:800 11.5px/1 var(--ui);letter-spacing:.4px;padding:0;background:none!important;box-shadow:none!important;color:#fff}
  ${R}.kr-hero .kr-meta .kr-tags span.tier{display:none}
  ${R}.kr-hero .tierbar{margin-top:11px!important}
  /* 13 Ara 2026: ilk kart düzeni (kart() → .kr-hero.ko) */
  ${R}.kr-hero.ko{display:block!important;position:relative;overflow:hidden;padding:12px 12px 0!important}
  ${R}.kr-hero.ko .ko-num{position:absolute;right:-8px;top:-34px;z-index:0;font:800 italic 178px/1 var(--display);color:rgba(255,255,255,.07);pointer-events:none}
  ${R}.kr-hero.ko .ko-top{position:relative;z-index:1;display:flex;gap:10px;align-items:stretch}
  ${R}.kr-hero.ko .ko-l{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;color:var(--t1)}
  ${R}.kr-hero.ko .ko-ovr{cursor:pointer}
  ${R}.kr-hero.ko .ko-ovr b{display:block;font:800 italic 58px/.9 var(--display);color:var(--t1);text-shadow:0 3px 0 rgba(0,0,0,.28)}
  ${R}.kr-hero.ko .ko-ovr small{display:block;font:800 12px/1 var(--display);letter-spacing:2.5px;opacity:.85;margin:3px 0 0 2px;color:var(--t1)!important}
  ${R}.kr-hero.ko .ko-tags{display:flex;gap:5px;margin-top:9px}
  ${R}.kr-hero.ko .ko-tags span{font:800 italic 13px/1 var(--display);letter-spacing:.8px;padding:4px 8px;border-radius:7px;background:rgba(0,0,0,.32);color:#fff}
  ${R}.kr-hero.ko .ko-name{margin-top:auto;max-width:100%;font:800 italic 26px/1 var(--display);text-transform:uppercase;color:#fff;text-shadow:0 2px 6px rgba(0,0,0,.5);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  ${R}.kr-hero.ko .ko-team{display:flex;align-items:center;gap:5px;margin-top:5px;font:600 12.5px/1.15 var(--ui);color:rgba(255,255,255,.85)!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
  ${R}.kr-hero.ko .ko-top{min-height:178px}
  ${R}.kr-hero.ko .ko-l{position:relative;z-index:2;max-width:64%}
  ${R}.kr-hero.ko .ko-av{position:absolute;right:-12px;bottom:0;top:-12px;width:52%;z-index:1;overflow:hidden;pointer-events:none}
  ${R}.kr-hero.ko .ko-av .avatar{position:absolute!important;right:0!important;left:auto!important;bottom:-4px!important;height:176px!important;width:auto!important;transform:none!important;filter:drop-shadow(0 8px 12px rgba(0,0,0,.45))}
  ${R}.kr-hero.ko .ko-tags span.tier{display:inline-flex!important;background:var(--t1)!important;color:#1c1208!important}
  ${R}.kr-hero.ko .ko-num{right:-6px;top:-30px}
  ${R}.kr-hero.ko + .tierbar{margin:8px 0 10px!important}
  /* 13 Ara 2026 (kullanıcı: "üst tarafı büyük kartın altında kalsın"): çubuk kartın altından çıkıyor; üst kenarı kartın arkasında */
  ${R}.kr-hero.ko{z-index:2}
  ${R}.kr-hero.ko + .tierbar.ko-tint{position:relative;z-index:1;margin-top:-26px!important;padding:30px 10px 7px!important;border-radius:0 0 12px 12px!important;width:calc(100% - 40px)!important;margin-left:20px!important;margin-bottom:0!important;gap:7px!important}
  /* ("alttaki yer olmadan"): çubuğun altındaki boşluk yok, enerji kutuları hemen altında */
  ${R}.kr-hero.ko + .tierbar.ko-tint + *{margin-top:6px!important}
  /* ("daha da yaklaşsın, küçük olsun") */
  ${R}.kr-hero.ko + .tierbar.ko-tint img{width:20px!important;height:20px!important}
  ${R}.kr-hero.ko + .tierbar.ko-tint .tb-tx{font-size:10.5px!important}
  ${R}.kr-hero.ko + .tierbar.ko-tint .tb-go{font-size:14px!important}
  ${R}.kr-hero.ko + .tierbar.ko-tint .meter{margin-top:4px!important}
  #cPreview .kr-hero.ko + .tierbar.ko-tb{width:100%;margin:8px 0 4px!important}
  ${R}.tierbar.ko-tint{box-sizing:border-box!important;width:100%!important;margin-left:0!important;margin-right:0!important;padding:10px 12px 11px!important;border:0!important;border-image:none!important;border-radius:14px!important;background:radial-gradient(ellipse 90% 90% at 18% 0,rgba(255,255,255,.18),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.045) 0 2px,transparent 2px 18px),var(--tb)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 75%,transparent),inset 0 2px 0 rgba(255,255,255,.28),0 4px 0 color-mix(in srgb,var(--t2) 45%,#000),0 8px 16px rgba(0,0,0,.4)!important;color:#fff}
  ${R}.tierbar.ko-tint img{filter:drop-shadow(0 2px 3px rgba(0,0,0,.35))} ${R}.tierbar.ko-tint .meter > span{background:rgba(0,0,0,.35)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--t1) 45%,transparent)!important}
  ${R}.tierbar.ko-tint .tb-tx,${R}.tierbar.ko-tint .tb-go{color:#fff!important} ${R}.tierbar.ko-tint .tb-tx b{color:var(--t1)!important}
  ${R}.kr-hero.ko .ko-attrs{position:relative;z-index:1;display:flex;margin:12px -12px 0;background:rgba(0,0,0,.38);border-top:1px solid rgba(255,255,255,.1)}
  ${R}.kr-hero.ko .ko-attrs div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:8px 0 7px;border-left:1px solid rgba(255,255,255,.07)}
  ${R}.kr-hero.ko .ko-attrs div:first-child{border-left:0}
  ${R}.kr-hero.ko .ko-attrs b{font:800 23px/1 var(--display);color:var(--t1)}
  ${R}.kr-hero.ko .ko-attrs small{font:700 11px/1 var(--display);letter-spacing:1.2px;color:rgba(255,255,255,.65)!important}
  ${R}.kr-hero.ko > .tierbar,${R}.kr-hero.ko > .kr-elo{position:relative;z-index:1;margin-left:0!important;margin-right:0!important}
  ${R}.kr-hero.ko > .tierbar{margin-top:10px!important}
  ${R}.kr-hero.ko > :last-child{margin-bottom:12px!important}
`);
  const TIERC = { bronz: ["#d08a55", "#ffd2a8", "#8a4f26"], gumus: ["#dfe7f2", "#ffffff", "#93a0bd"], altin: ["#ffcf40", "#fff1a8", "#d1930c"], platin: ["#5fe0d8", "#c8fff8", "#1f9a96"], elmas: ["#8fa2ff", "#dfe6ff", "#5a5cf0"], efsane: ["#ff6a4a", "#ffc0a0", "#c8281a"] };
  /* kartın kendisi (portre + ad, takım, bilgi, yetenek kareleri): Kariyer ve kayıt ekranı aynı üreticiyi kullanır */
  function card(pc, tier0){
    const q = s => pc.querySelector(s), tx = s => (q(s) ? q(s).textContent.trim() : "");
    const tier = tier0 || (typeof tierOf === "function" && typeof ovr === "function" && S ? tierOf(ovr())[0] : pc.dataset.tier) || "bronz", tags = q(".pc-tags") ? q(".pc-tags").innerHTML : "", team = q(".pc-name small") ? q(".pc-name small").innerHTML : "";
    const attrs = [...pc.querySelectorAll(".pc-attrs div")].map(d => { const n = d.querySelector("b").textContent, l = d.querySelector("small").textContent;
      return `<div><small>${l}</small><b>${n}</b><i style="--v:${Math.max(3, Math.min(100, parseFloat(n) || 0))}%"></i></div>`; }).join("");
    const h = document.createElement("section"); h.className = "kr-hero";    // 12 Ara 2026 (kullanıcı: "oyuncu kartı çok sade, bronz gümüş altın sistemi iyi miydi, geri getirelim mi"): kart seviyenin madeniyle çerçevelenir
    h.style.setProperty("--tb", TIERB[tier] || TIERB.bronz);
    { const C = TIERC[tier] || TIERC.bronz; h.dataset.tier = tier; h.style.setProperty("--tc", C[0]); h.style.setProperty("--t1", C[1]); h.style.setProperty("--t2", C[2]); }
    const tnm = (typeof TIERS !== "undefined" && (TIERS.find(x => x.id === tier) || TIERS[0]).nm) || "";
    const av = q("svg.avatar"), lg = (typeof LEAGUES !== "undefined" && S && LEAGUES[S.league]) ? LEAGUES[S.league].name : "";
    const tmM = team.match(/^([\s\S]*) · ([^·<]+)$/), tm2 = tmM ? tmM[1] : team, age = tmM ? tmM[2].trim() : "";   // yaş, dar kalan takım satırından etiketlere taşındı
    /* 12 Ara 2026 (kullanıcı: "çok dağınık duruyor, en baştan tasarlar mısın, en iyi nasıl olur bunu düşün"): kart baştan. Tek bakışta üç şey:
       solda portre (YETENEK rozeti portrenin köşesinde, forma numarası zaten formada), sağda üstte beş kare yetenek, altında ad, takım ve tek satır bilgi.
       Lig ve sezon/hafta etiketleri kalktı (hemen alttaki lig kutusunda zaten yazıyor). */
    /* 13 Ara 2026 (kullanıcı: "ilk haline geri döndür ama oyuncu fotoğrafı yenideki kalsın, takım adı olmasın ilk kayıt olurken, kariyer ekranına da onu koyalım"):
       ilk kartın düzeni (profil_2_kayit_eski): solda büyük YETENEK, oyun tarzı, ad, alt satır; sağda yeni çerçeveli portre (seviye şeridiyle), arkada soluk forma numarası,
       altta tam genişlik beş yetenek şeridi. Kayıtta alt satır takım değil ülke (oyunun kendi kartı takımsız oyuncuya ülkeyi yazar). */
    h.classList.add("ko");
    const nm = tx(".pc-name b");
    h.innerHTML = `<div class="ko-num">${tx(".pc-num")}</div><div class="ko-top"><div class="ko-l"><div class="ko-ovr" data-act="skillhelp" role="button"><b>${tx(".ovr")}</b><small>${tx(".pc-left > small")}</small></div>
        <div class="ko-tags">${/class="tier"/.test(tags) ? tags : tags + (tnm ? `<span class="tier">${tnm}</span>` : "")}</div><b class="ko-name"${nm.length > 11 ? ` style="font-size:${nm.length > 14 ? 19 : 22}px"` : ""}>${nm}</b><small class="ko-team">${team}</small></div>
      <div class="ko-av">${av ? av.outerHTML : ""}</div></div>
      <div class="ko-attrs">${[...pc.querySelectorAll(".pc-attrs div")].map(d => `<div><b>${d.querySelector("b").textContent}</b><small>${d.querySelector("small").textContent}</small></div>`).join("")}</div>`;
    /* 13 Ara 2026 (kullanıcı: "gümüş seviyeye şu kadar kaldı şeyini de ekleyelim geri"): kayıt ekranında da kartın altında küçük seviye çubuğu (kartın kendi yeteneğinden; dokunulmaz) */
    /* 13 Ara 2026 (kullanıcı: "kayıt ekranında olmasın"): kayıt ekranındaki çubuk kapalı; yalnız Kariyer'de */
    if(false && pc.closest("#cPreview") && typeof TIERS !== "undefined"){ try {
      const o = parseFloat(tx(".ovr")) || 0; let i = 0; TIERS.forEach((t, k) => { if(o >= t.min) i = k; }); const t = TIERS[i], nx = TIERS[i + 1];
      const txt = nx ? T(`<b>${nx.nm}</b> seviyeye <b>${nx.min - o} YETENEK</b> kaldı · ${o}/${nx.min}`, `<b>${nx.min - o} OVR</b> to <b>${nx.nm}</b> · ${o}/${nx.min}`) : T("<b>EFSANE</b> seviyedesin, en tepedesin!", "You're a <b>LEGEND</b>, the very top!");
      const pct = nx ? 100 * (o - t.min) / (nx.min - t.min) : 100;
      setTimeout(() => { if(!h.isConnected || h.nextElementSibling && h.nextElementSibling.classList.contains("tierbar")) return;
        h.insertAdjacentHTML("afterend", `<button class="tierbar ko-tb"${typeof createMode !== "undefined" && createMode === "edit" ? ` data-act="tiers"` : ""}><img src="assets/shop/tier-${t.id}.svg" alt=""><span class="tb-tx">${txt}${typeof meter === "function" ? meter("tierm", pct, "gold thin") : ""}</span><span class="tb-go">›</span></button>`); tint(h, h.nextElementSibling); }, 0);   // Kariyer'dekiyle birebir (kullanıcı: "bu şekilde olsun, yazı yine aynı kalabilir")
    } catch(e){ console.error("[kariyer] kayıt çubuğu", e); } }
    return h;
  }
  /* 13 Ara 2026 (kullanıcı: "kartla aynı renkte olsun çerçeveleri de"): seviye çubuğu kartın madeni ve çerçeve rengini alır */
  const tint = (h, tb) => { if(!h || !tb) return; ["--tb", "--tc", "--t1", "--t2"].forEach(k => tb.style.setProperty(k, h.style.getPropertyValue(k))); tb.classList.add("ko-tint"); };
  function paint(){
    const v = document.getElementById("vHub"), pc = v && v.querySelector(".pcard"); if(!pc || v.querySelector(".kr-hero")) return;
    const h = card(pc);
    pc.parentNode.insertBefore(h, pc);
    /* 12 Ara 2026 (kullanıcı: "eskisi gibi kartın altında gümüş seviyesine şu kadar kaldı diyen şey olsun, elolar ve ona karşılık gelen ligler gözüksün"):
       kartın altında sıradaki seviyeye kalan yetenek ve altı seviyenin ligleriyle şeridi. Dokununca seviye listesi açılır. */
    if(!v.querySelector(".tierbar") && typeof tierBar === "function") h.insertAdjacentHTML("beforeend", tierBar());
    { const tb = v.querySelector(".tierbar"); if(tb){ h.after(tb); tint(h, tb); } }   /* 13 Ara 2026 (kullanıcı: "kariyer sekmesinden kartı alalım, sadece o kartı kullanalım artık"): eski kart, altında yalnız küçük "GÜMÜŞ seviyeye ... kaldı" çubuğu; lig şeridi yok */
    if(false){ const ci = tierIdx(ovr());
      h.insertAdjacentHTML("beforeend", `<button class="kr-elo" data-act="tiers">${TIERS.map((t, i) => { const C = TIERC[t.id] || TIERC.bronz, lg = LEAGUES[i] ? LEAGUES[i].name.replace(/ Ligi$| League$/, "") : "";
        return `<span class="${i < ci ? "ok" : i === ci ? "cur" : "lk"}" style="--c:${C[0]};--c1:${C[1]};--c2:${C[2]}"><i></i><b>${t.nm}</b><small>${lg}</small><em>${t.min}+</em></span>`; }).join("")}</button>`); }   // seviye ilerlemesi kartın içine taşınır (dokununca seviye listesi yine açılır)
    { const go = v.querySelector(".y-go"), pb = go && go.querySelector('.btn[data-act="play"]'), sm = pb && pb.querySelector("small");
      if(go && sm && sm.textContent.trim()){ const n = document.createElement("span"); n.className = "kr-note"; n.textContent = sm.textContent.trim(); go.appendChild(n); }
      /* 12 Ara 2026 (kullanıcı: "Pzt Salı Çar kısmı köşede kaldı, maça çık'ı kaldırınca orayı tekrar tasarla"): hafta şeridi kartın tam genişliğinde.
         Üstte başlık ve durum notu, altta üç eşit gün kutusu (kullanıcı: "maç olmasın yine orda"); sıradaki güne dokununca Antrenman sekmesi açılır. */
      if(go && S){ const used = S.dayUsed || 0, inj = S.injured > 0, old = [...go.querySelectorAll(".days .day span")].map(x => x.innerHTML),
          N = (typeof dayN === "function" ? dayN() : 3), nm = T(["PZT", "SAL", "ÇAR", "PER"], ["MON", "TUE", "WED", "THU"]).slice(0, N), note = go.querySelector(".kr-note"), ball = `<img src="assets/em/${inj ? "bandage" : "ball"}.png" alt="">`;
        /* 13 Ara 2026: haftada 3 ücretsiz gün; reklam servisi varsa 4. gün reklamla açılır (📺) */
        const adI = typeof TRAIN_FREE !== "undefined" && N > TRAIN_FREE && !S.adDay && !(typeof noAds === "function" && noAds()) ? TRAIN_FREE : -1;
        const cells = nm.map((d, i) => { const st = i < used ? "done" : i === used && !inj ? "cur" : "todo";
          return `<button class="kw-d ${st} ${i === adI && st !== "done" ? "ad" : ""}" ${st === "cur" ? `data-kw="train"` : "disabled"}><span>${i === adI && st !== "done" ? "📺" : st === "todo" ? "" : old[i] || ""}</span><small>${d}</small></button>`; }).join("");
        const w = document.createElement("div"); w.className = "kr-week";
        w.innerHTML = `<div class="kw-h"><b>${T("BU HAFTA", "THIS WEEK")}</b><span>${note ? note.textContent : ""}</span></div>
          <div class="kw-r">${cells}</div>
          <i class="kw-bar"><u style="width:${Math.round(100*Math.min(N, used)/N)}%"></u></i>`;
        w.addEventListener("click", ev => { if(ev.target.closest("[data-kw]") && typeof setTab === "function"){ try{ SFX.tap(); }catch(_){} setTab("vTrain"); } });
        go.replaceWith(w); } }
    /* ücretsiz sandık hazırsa kısayol */
    try { const k = Object.keys(AZ.CH).find(x => AZ.CH[x].free), tiles = v.querySelector(".y-tiles");
      if(k && tiles && AZ.freeReady()){ const b = document.createElement("button"); b.className = "kr-chest";
        b.innerHTML = `<img src="${AZ.chest(k, 0)}" alt=""><div><b>${AZ.CH[k].nm}</b><small>${T("Bugünkü ücretsiz kutun hazır", "Today's free box is ready")}</small></div><em>${T("AÇ", "OPEN")}</em>`;
        b.addEventListener("click", () => AZ.openChest(k)); tiles.parentNode.insertBefore(b, tiles.nextSibling); } } catch(e){ console.error("[kariyer] sandık", e); }
  }
  const f = window.renderHub;
  if(typeof f === "function") window.renderHub = function(){ const r = f.apply(this, arguments); try { paint(); } catch(e){ console.error("[kariyer]", e); } return r; };
  window.KR = { v: 2, paint, card };
  paint();
})();
