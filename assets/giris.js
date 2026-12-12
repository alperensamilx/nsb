/* NSB · Giriş ve kayıt ekranları (12 Ara 2026; kullanıcı: "kayıt sahnesini de güncelleyelim, ilk girişi de, hikâyeyi de")
   · Giriş: spot ışıklı boş zemin yerine canlı mahalle sahası (gün batımı); oyuncun topla sahada durur, logo gökyüzünün üstünde.
   · Kayıt: kahverengi kart yerine Kariyer ekranındaki oyuncu paneli (boydan çizim, yetenek kutuları); alanlar köşeli beyaz panelde.
   Kural ve veri değiştirmez; oyunun kendi alanlarını ve düğmelerini taşır, boyar. arayuz.js'ten sonra yüklenir. */
(() => {
  "use strict";
  if(window.GZ || typeof renderTitle !== "function") return;
  const $i = id => document.getElementById(id);
  const TIER = { bronz: "#b8733f", gumus: "#7f8cab", altin: "#d99a12", platin: "#2f9d98", efsane: "#e0452a", elmas: "#6a5cff" };
  const pn = (img, a, b, c) => `border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:${a}px ${b}px ${c}px;border-image:url(assets/ui/${img}.png) 40 40 56 fill/${a}px ${b}px ${c}px stretch`;
  const W = pn("pn-white", 12, 12, 17);
  const INK = "#1b2550", INK2 = "#5b678f";
  document.head.insertAdjacentHTML("beforeend", `<style id="gzCss">
  /* ---- giriş ---- */
  #title.gz{background:linear-gradient(180deg,var(--gz-sky0,#241a44) 0,var(--gz-sky,#5b3a6b) var(--gz-top,150px),var(--gz-gr,#191b27) var(--gz-bot,520px),#11121b 100%)}
  #title.gz .spot,#title.gz .floor,#title.gz .dust{display:none!important}
  #title.gz .hero{visibility:hidden!important;flex:1 1 0;max-height:none;min-height:120px;margin:0}
  #title.gz .gz-scene{position:absolute;left:0;width:100%;z-index:0;display:block;
    -webkit-mask-image:linear-gradient(180deg,transparent 0,#000 56px,#000 calc(100% - 30px),transparent 100%);mask-image:linear-gradient(180deg,transparent 0,#000 56px,#000 calc(100% - 30px),transparent 100%)}
  #title.gz .logo,#title.gz .title-actions,#title.gz .title-top{position:relative;z-index:2}
  #title.gz .title-top{position:absolute}
  #title.gz .logo{filter:drop-shadow(0 6px 14px rgba(10,6,30,.45))}
  /* ---- kayıt ---- */
  #create.gz .pcard{display:none}
  #create.gz .gz-hero{${W};color:${INK};font-family:var(--ui);display:grid;grid-template-columns:104px 1fr;gap:0 12px;padding:1px 0 0}
  #create.gz .gz-stage{position:relative;height:118px;background:linear-gradient(180deg,#f7a35c 0,#e8746a 34%,#7a4b86 62%,#4b4a55 62%,#3a3a44);box-shadow:0 0 0 2px ${INK};overflow:hidden}
  #create.gz .gz-stage::before{content:"";position:absolute;left:0;right:0;top:38%;height:24%;background:repeating-linear-gradient(90deg,rgba(40,24,70,.55) 0 9px,rgba(40,24,70,.3) 9px 13px,rgba(40,24,70,.62) 13px 24px,transparent 24px 27px)}
  #create.gz .gz-stage .avatar{position:absolute;left:50%;bottom:0;height:112px;width:auto;transform:translateX(-50%);filter:drop-shadow(0 3px 0 rgba(0,0,0,.3))}
  #create.gz .gz-no{position:absolute;left:4px;top:3px;font:800 italic 19px/1 var(--display);color:rgba(255,255,255,.75);text-shadow:0 2px 0 rgba(0,0,0,.3)}
  #create.gz .gz-id{min-width:0;display:flex;flex-direction:column}
  #create.gz .gz-top{display:flex;align-items:flex-start;gap:8px}
  #create.gz .gz-ovr{flex:none;width:60px;padding:3px 0 5px;text-align:center;color:#fff;background:var(--tc);box-shadow:0 0 0 2px ${INK},0 4px 0 ${INK},inset 0 3px 0 rgba(255,255,255,.3)}
  #create.gz .gz-ovr b{display:block;font:800 italic 38px/.95 var(--display);text-shadow:0 3px 0 rgba(0,0,0,.25)}
  #create.gz .gz-ovr small{display:block;font:800 9.5px/1 var(--display);letter-spacing:1.6px}
  #create.gz .gz-tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
  #create.gz .gz-tags span{font:800 italic 12.5px/1 var(--display);letter-spacing:.8px;padding:4px 7px 3px;background:${INK};color:#fff;white-space:nowrap;border-radius:0;box-shadow:none}
  #create.gz .gz-tags span.tier{background:var(--tc)}
  #create.gz .gz-tags img{width:14px!important;height:14px!important;vertical-align:-3px!important;margin-right:3px}
  #create.gz .gz-name{display:block;margin-top:auto;padding-top:6px;font:800 italic 24px/1 var(--display);text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #create.gz .gz-team{display:flex;align-items:center;gap:5px;margin-top:3px;font-weight:700;font-size:12.5px;color:${INK2}}
  #create.gz .gz-team svg{width:20px;height:auto;flex:none}
  #create.gz .gz-attrs{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:5px;margin-top:9px}
  #create.gz .gz-attrs div{padding:4px 5px 5px;background:${INK};color:#fff;text-align:center}
  #create.gz .gz-attrs b{display:block;font:800 21px/1 var(--display)}
  #create.gz .gz-attrs small{display:block;font:800 10px/1.2 var(--display);letter-spacing:1.1px;color:#aebcf2}
  #create.gz .gz-attrs i{display:block;height:5px;margin-top:4px;background:#0d1330;position:relative}
  #create.gz .gz-attrs i::after{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--v);background:linear-gradient(180deg,#ffd95e,#f0a400)}
  #create.gz .gz-form{${W};color:${INK};margin-top:8px;padding:0 1px 2px}
  #create.gz .gz-form>.frow:first-child .field{margin-top:0}
  #create.gz .field label{color:${INK2}}
  #create.gz .inrow input{border-radius:0;color:${INK};background:#fff;box-shadow:inset 0 0 0 2px ${INK},inset 0 5px 0 rgba(27,37,80,.08)}
  #create.gz .inrow input:focus{box-shadow:inset 0 0 0 3px #f07b1d}
  #create.gz .stepper button{border-radius:0;color:#fff;background:${INK};box-shadow:inset 0 3px 0 rgba(255,255,255,.18),0 3px 0 #0d1330}
  #create.gz .stepper b{color:${INK}}
  #create.gz .selw{border-radius:0;background:#fff;box-shadow:inset 0 0 0 2px ${INK},inset 0 5px 0 rgba(27,37,80,.08)}
  #create.gz .selw::after{border-color:${INK}}
  #create.gz .selw select{color:${INK}}
  #create.gz .selw:focus-within{box-shadow:inset 0 0 0 3px #f07b1d}
  #create.gz .swatches button{border-radius:0;box-shadow:0 0 0 2px ${INK},inset 0 -4px 0 rgba(0,0,0,.18)}
  #create.gz .swatches button.on{box-shadow:0 0 0 2px #fff,0 0 0 5px #f07b1d,inset 0 -4px 0 rgba(0,0,0,.18)}
  #create.gz .styles button{border-radius:0;color:${INK};background:#eef1fb;box-shadow:inset 0 0 0 2px #c3cbe6,0 3px 0 #c3cbe6}
  #create.gz .styles button.on{color:#fff;background:linear-gradient(180deg,#ff9a3d,#ea6a10);box-shadow:inset 0 0 0 2px #a84300,inset 0 5px 0 rgba(255,255,255,.28),0 3px 0 #a84300}
  #create.gz .styles small{color:${INK2}} #create.gz .styles button.on small{color:#fff3e4}
  #create.gz .styles button.on b{text-shadow:0 2px 0 rgba(0,0,0,.2)}

  /* 12 Ara 2026 (kullanıcı: üç örnekten "B olsun"): gece arenası. Koyu paneller, neon vurgular. */
  #create.gz .gz-hero,#create.gz .gz-form{border-image-source:url(assets/ui/pn-navy.png)!important;color:#fff!important}
  #create.gz .gz-team,#create.gz .field label,#create.gz .styles small{color:#aebcf2!important}
  #create.gz .gz-stage{background:radial-gradient(ellipse 70% 90% at 50% 0,rgba(45,226,230,.55),rgba(45,226,230,0) 62%),linear-gradient(180deg,#0a0f2c 0,#131a4a 66%,#3a2a66 66%,#241a44 100%);box-shadow:0 0 0 2px #2de2e6,0 0 14px rgba(45,226,230,.55)}
  #create.gz .gz-stage::before{display:none}
  #create.gz .gz-ovr{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  #create.gz .gz-name{color:#fff;text-shadow:0 0 12px rgba(45,226,230,.75)}
  #create.gz .gz-tags span{background:#0d1330;box-shadow:inset 0 0 0 1.5px #2de2e6}
  #create.gz .gz-attrs div{background:#0d1330;box-shadow:inset 0 -3px 0 var(--c)}
  #create.gz .gz-attrs div:nth-child(1){--c:#f0641e}#create.gz .gz-attrs div:nth-child(2){--c:#7b4be0}#create.gz .gz-attrs div:nth-child(3){--c:#2f86e6}#create.gz .gz-attrs div:nth-child(4){--c:#1f9d63}#create.gz .gz-attrs div:nth-child(5){--c:#e0a10c}
  #create.gz .gz-attrs b{color:var(--c);filter:brightness(1.5)} #create.gz .gz-attrs i{display:none}
  #create.gz .inrow input,#create.gz .selw{background:#0d1330;color:#fff;box-shadow:inset 0 0 0 2px #2de2e6}
  #create.gz .inrow input:focus,#create.gz .selw:focus-within{box-shadow:inset 0 0 0 3px #ff8a1a}
  #create.gz .selw select{color:#fff} #create.gz .selw::after{border-color:#fff}
  #create.gz .stepper button{background:#0d1330;box-shadow:inset 0 0 0 2px #2de2e6} #create.gz .stepper b{color:#fff}
  #create.gz .swatches button{box-shadow:0 0 0 2px #3a4680} #create.gz .swatches button.on{box-shadow:0 0 0 2px #0d1330,0 0 0 5px #2de2e6,0 0 14px 4px rgba(45,226,230,.6)}
  #create.gz .styles button{background:#0d1330;color:#fff;box-shadow:inset 0 0 0 2px #3a4680}
  #create.gz .styles button.on{background:linear-gradient(180deg,#ffa23d,#e8641a);box-shadow:inset 0 0 0 2px #fff,0 0 16px rgba(255,138,26,.8)}
  #create.gz .styles button.on small{color:#fff3e4!important}
  </style>`);

  /* ---------- kayıt: yeni tasarım (gün batımı) ---------- */
  document.head.insertAdjacentHTML("beforeend", `<style id="gz4Css">
  #create.gz.gz4{background:radial-gradient(120% 52% at 86% -6%,rgba(255,138,60,.5),transparent 62%),radial-gradient(90% 40% at 0% 100%,rgba(240,100,90,.22),transparent 70%),linear-gradient(180deg,#3d2259 0,#22163f 46%,#120d24 100%)!important}
  #create.gz4 .chead{background:none!important;box-shadow:none!important;border:0!important}
  #create.gz4 .content{padding-bottom:6px!important}
  #create.gz4 .gz-hero.gz-h4{display:grid;grid-template-columns:104px 1fr;gap:0 13px;padding:13px 13px 11px!important;border:0!important;border-image:none!important;border-radius:20px!important;
    background:linear-gradient(165deg,#fff8ea 0,#ffe9c8 100%)!important;color:#2a1a3e;box-shadow:0 6px 0 #c56a22,0 16px 28px rgba(0,0,0,.4)!important;position:relative;overflow:hidden;font-family:var(--ui)}
  #create.gz4 .gz-h4::before{content:"";position:absolute;right:-34px;top:-34px;width:130px;height:130px;border-radius:50%;background:radial-gradient(circle,rgba(240,123,29,.28),transparent 70%)}
  #create.gz4 .g4-photo{position:relative;height:124px;border-radius:15px;overflow:hidden;background:linear-gradient(180deg,#ffb45e 0,#f0645a 55%,#6b3d8c 100%);box-shadow:inset 0 0 0 3px #fff,0 0 0 2px #2a1a3e}
  #create.gz4 .g4-photo .avatar{position:absolute;left:50%;bottom:-4px;width:112px;height:auto;transform:translateX(-50%);filter:drop-shadow(0 4px 6px rgba(40,10,40,.45))}
  #create.gz4 .g4-photo i{position:absolute;left:8px;top:6px;font:800 italic 20px/1 var(--display);color:#fff;text-shadow:0 2px 0 rgba(60,20,40,.5)}
  #create.gz4 .g4-info{min-width:0;display:flex;flex-direction:column;position:relative}
  #create.gz4 .g4-kick{font:800 10.5px/1 var(--ui);letter-spacing:2px;color:#c56a22}
  #create.gz4 .gz-h4 .gz-name{display:block;margin:5px 0 0;padding:0;font:800 italic 27px/1 var(--display);color:#2a1a3e!important;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:none;background:none}
  #create.gz4 .gz-h4 .gz-team{display:flex;align-items:center;gap:5px;margin-top:5px;font-weight:700;font-size:12.5px;color:#6b5a78!important}
  #create.gz4 .gz-h4 .gz-team svg{width:20px;height:auto;flex:none}
  #create.gz4 .g4-row{display:flex;align-items:center;gap:8px;margin-top:auto}
  #create.gz4 .g4-ovr{display:flex;align-items:baseline;gap:5px;padding:5px 11px 4px;border-radius:12px;color:#fff;background:linear-gradient(180deg,#ff9a3c,#e8641a);box-shadow:0 3px 0 #a84a10}
  #create.gz4 .g4-ovr b{font:800 italic 28px/1 var(--display)}#create.gz4 .g4-ovr small{font:800 9.5px/1 var(--display);letter-spacing:1.2px}
  #create.gz4 .gz-h4 .gz-tags{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0}
  #create.gz4 .gz-h4 .gz-tags span{font:800 italic 12.5px/1 var(--display);letter-spacing:.8px;padding:5px 9px 4px;border-radius:9px!important;background:#2a1a3e!important;color:#fff!important;box-shadow:none!important;border:0!important;white-space:nowrap}
  #create.gz4 .gz-h4 .gz-tags img{width:14px!important;height:14px!important;vertical-align:-3px!important;margin-right:3px}
  #create.gz4 .g4-attrs{grid-column:1/-1;display:grid;grid-template-columns:repeat(5,1fr);gap:0;margin-top:11px;padding-top:9px;border-top:2px dashed rgba(42,26,62,.18)}
  #create.gz4 .g4-attrs div{text-align:center;padding:0 6px}#create.gz4 .g4-attrs div+div{border-left:1.5px solid rgba(42,26,62,.12)}
  #create.gz4 .g4-attrs b{display:block;font:800 22px/1 var(--display);color:#2a1a3e}
  #create.gz4 .gz-hero.gz-metal{border-radius:0!important;color:#fff;
    background:repeating-linear-gradient(115deg,rgba(255,255,255,.07) 0 2px,transparent 2px 16px),linear-gradient(150deg,color-mix(in srgb,var(--t1) 70%,#10142e) 0%,color-mix(in srgb,var(--tc) 62%,#10142e) 28%,color-mix(in srgb,var(--t2) 55%,#0a0d22) 62%,color-mix(in srgb,var(--t2) 30%,#070918) 100%)!important;
    box-shadow:inset 0 0 0 2px var(--t1),inset 0 0 0 4px var(--t2),inset 0 0 0 5px rgba(16,20,46,.55),0 4px 0 color-mix(in srgb,var(--t2) 60%,#000),0 0 18px color-mix(in srgb,var(--tc) 45%,transparent)!important}
  #create.gz4 .gz-hero.gz-metal{border-radius:16px!important;
    background:radial-gradient(ellipse 90% 55% at 18% 0,rgba(255,255,255,.22),transparent 60%),repeating-linear-gradient(115deg,rgba(255,255,255,.045) 0 2px,transparent 2px 18px),var(--tb)!important;
    box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 75%,transparent),inset 0 2px 0 rgba(255,255,255,.28),0 5px 0 color-mix(in srgb,var(--t2) 45%,#000),0 12px 24px rgba(0,0,0,.45)!important}
  #create.gz4 .gz-metal .g4-photo{border-radius:11px!important;box-shadow:0 0 0 2px rgba(16,20,46,.85),0 0 0 3.5px var(--t1),0 6px 12px rgba(0,0,0,.4)!important}
  #create.gz4 .gz-metal .g4-ovr{border-radius:10px!important;box-shadow:0 0 0 2px rgba(16,20,46,.85),0 0 0 3.5px var(--t1)!important}
  #create.gz4 .gz-metal .g4-attrs div,#create.gz4 .gz-metal .gz-tags span{border-radius:8px!important;background:rgba(10,13,34,.62)!important;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 38%,transparent)!important}
  #create.gz4 .gz-metal::before{right:auto;top:-10%;bottom:-10%;left:-40%;width:22%;height:auto;border-radius:0;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);animation:gzshine 5.5s ease-in-out infinite}
  @keyframes gzshine{0%,58%{left:-40%}100%{left:140%}}
  #create.gz4 .gz-metal .g4-photo{border-radius:0;background:radial-gradient(ellipse 80% 70% at 50% 8%,color-mix(in srgb,var(--tc) 75%,#fff 0%),transparent 68%),linear-gradient(180deg,#0a0f2c,#161d52);box-shadow:0 0 0 2px #10142e,0 0 0 4px var(--t1)}
  #create.gz4 .gz-metal .g4-photo .avatar{bottom:12px}
  #create.gz4 .g4-tier{position:absolute;left:0;right:0;bottom:0;padding:4px 0 3px;text-align:center;font:800 italic 13px/1 var(--display);letter-spacing:3px;color:#10142e;background:linear-gradient(90deg,var(--t2),var(--t1) 50%,var(--t2));box-shadow:0 -1px 0 #10142e,inset 0 1px 0 rgba(255,255,255,.55)}
  #create.gz4 .gz-metal .g4-kick{color:var(--t1)}
  #create.gz4 .gz-metal .gz-name{color:#fff!important;text-shadow:0 2px 0 rgba(16,20,46,.6)}
  #create.gz4 .gz-metal .gz-team{color:#fff!important}
  #create.gz4 .gz-metal .g4-ovr{border-radius:0;color:#10142e;background:linear-gradient(170deg,var(--t1),var(--tc) 45%,var(--t2));box-shadow:0 0 0 2px #10142e,0 0 0 4px var(--t1)}
  #create.gz4 .gz-metal .gz-tags span{border-radius:0!important;background:rgba(13,19,48,.85)!important}
  #create.gz4 .gz-metal .g4-attrs{gap:5px;border-top:0;padding-top:0}
  #create.gz4 .gz-metal .g4-attrs div{padding:5px 4px 6px;background:rgba(13,19,48,.82);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--t1) 55%,#2a3470);border-left:0!important}
  #create.gz4 .gz-metal .g4-attrs b{color:var(--bc);filter:brightness(1.35)} #create.gz4 .gz-metal .g4-attrs small{color:#c9d0f5}
  #create.gz4 .g4-attrs small{display:block;margin-top:2px;font:800 9.5px/1 var(--display);letter-spacing:1.1px;color:#8a7a94}
  #create.gz4 .g4-attrs i{display:block;height:4px;margin-top:5px;border-radius:2px;background:rgba(42,26,62,.12);overflow:hidden}#create.gz4 .g4-attrs u{display:block;height:100%;border-radius:2px;background:var(--bc)}
  #create.gz4 .gz-form{border:0!important;border-image:none!important;background:none!important;box-shadow:none!important;color:#fff!important;margin-top:12px;padding:0 2px!important}
  #create.gz4 .field label{color:#ffc58a!important;letter-spacing:1.6px}
  #create.gz4 .inrow input,#create.gz4 .selw{border:0!important;border-radius:15px!important;background:rgba(255,255,255,.1)!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2)!important;color:#fff!important}
  #create.gz4 .inrow input:focus,#create.gz4 .selw:focus-within{box-shadow:inset 0 0 0 2.5px #ff9a3c!important}
  #create.gz4 .selw select{color:#fff!important}#create.gz4 .selw::after{border-color:#ffc58a!important}
  #create.gz4 .stepper button{border:0!important;border-radius:50%!important;width:44px;color:#fff!important;background:linear-gradient(180deg,#ff9a3c,#e8641a)!important;box-shadow:0 3px 0 #a84a10!important}
  #create.gz4 .stepper b{color:#fff!important}
  #create.gz4 .swatches{gap:12px}
  #create.gz4 .swatches button{width:42px!important;height:42px!important;border:0!important;border-radius:50%!important;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18),0 0 0 2px rgba(255,255,255,.25)!important}
  #create.gz4 .swatches button.on{box-shadow:inset 0 -4px 0 rgba(0,0,0,.18),0 0 0 3px #22163f,0 0 0 6px #ff9a3c!important}
  #create.gz4 .styles button{border:0!important;border-radius:17px!important;background:rgba(255,255,255,.08)!important;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.16)!important;color:#fff!important}
  #create.gz4 .styles button small{color:#cdbfe0!important}
  #create.gz4 .styles button.on{background:linear-gradient(180deg,#ff9a3c,#e8641a)!important;box-shadow:0 4px 0 #a84a10,0 0 22px rgba(255,138,60,.5)!important}
  #create.gz4 .styles button.on small{color:#fff3e2!important}
  #create.gz4 .cfoot{background:none!important;box-shadow:none!important;border:0!important}
  /* 12 Ara 2026 (kullanıcı: "kayıt ekranının arka planı daha koyu olsun, isim alttaki yazılarla aynı hizada olsun, yanındakiler dağınık olmasın, orasının düzeni de") */
  #create.gz.gz4{background:radial-gradient(120% 46% at 86% -8%,rgba(255,138,60,.16),transparent 62%),linear-gradient(180deg,#171029 0,#0e0a1d 48%,#06050d 100%)!important}
  #create.gz4 #cPreview .kr-tags img{width:18px!important;height:18px!important;margin-right:5px!important;vertical-align:-4px!important}
  #create.gz4 #cPreview .kr-team{gap:5px}
  #create.gz4 .gz-form .field label{display:block;margin:0 0 6px!important;padding-left:2px;line-height:16px}
  #create.gz4 .gz-form .frow{gap:10px;align-items:flex-start}
  #create.gz4 .f-num{flex:none;width:132px}
  #create.gz4 .stepper{height:48px;gap:0;padding:0 6px;justify-content:space-between;align-items:center;border-radius:15px;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2)}
  #create.gz4 .stepper button{width:36px!important;height:36px!important;border-radius:11px!important;font-size:22px;line-height:1;box-shadow:0 2px 0 #a84a10!important}
  #create.gz4 .stepper b{flex:1;text-align:center;font-size:26px;line-height:1}
  #create.gz4 #cGenField{display:block}
  #create.gz4 #cGenField .kd-gen button{height:48px;border-radius:15px;border:0;background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2)}
  #create.gz4 #cGenField .kd-gen button.on{background:rgba(255,122,26,.22);box-shadow:inset 0 0 0 2.5px #ff9a3c}
  @media (max-height:700px){#create.gz4 .stepper,#create.gz4 #cGenField .kd-gen button{height:42px}}
  /* 12 Ara 2026 (kullanıcı: "isim girme yeri karşısında olsun, isim yazısının altında olmasın; arka plan lacivert siyah tonlarında olsun"): başlık solda, kutu karşısında */
  #create.gz.gz4{background:radial-gradient(120% 46% at 50% -10%,rgba(70,110,255,.2),transparent 62%),linear-gradient(180deg,#0f1a3d 0,#080d24 46%,#03050d 100%)!important}
  #create.gz4 .gz-form>.frow:first-child{display:block}
  #create.gz4 .f-name,#create.gz4 .f-num,#create.gz4 #cGenField{display:grid!important;grid-template-columns:84px 1fr;align-items:center;gap:0 8px;width:auto;margin-top:9px}
  #create.gz4 .f-name label,#create.gz4 .f-num label,#create.gz4 #cGenField label{margin:0!important}
  #create.gz4 .gz-form>.frow:first-child .f-name{margin-top:0}
  #create.gz4 .gz-form>.frow:first-child .f-num{margin-top:10px!important} #create.gz4 #cGenField{margin-top:10px!important}
  #create.gz4 .stepper,#create.gz4 .inrow input,#create.gz4 #cGenField .kd-gen button{height:44px}
  </style>`);
  /* ---------- giriş: canlı saha ---------- */
  let dummy = null, raf = 0, lastT = 0, sampled = false;
  const hex = d => "#" + [d[0], d[1], d[2]].map(v => v.toString(16).padStart(2, "0")).join("");
  const dark = (d, k) => [d[0], d[1], d[2]].map(v => Math.round(v*k));
  function scene(){ const t = $i("title"); let c = t.querySelector(".gz-scene"); if(!c){ c = document.createElement("canvas"); c.className = "gz-scene"; t.insertBefore(c, t.firstChild); } return c; }
  function fit(){
    const t = $i("title"), a = $i("titleActions"), c = scene(); if(!t.clientHeight || !a) return null;
    const top = Math.round(Math.min(170, t.clientHeight*0.2)), bot = a.offsetTop - 2, h = Math.max(120, bot - top), w = t.clientWidth, dpr = Math.min(2, window.devicePixelRatio || 1);
    c.style.top = top + "px"; c.style.height = h + "px";
    const cw = Math.round(w*dpr), ch = Math.round(h*dpr); if(c.width !== cw || c.height !== ch){ c.width = cw; c.height = ch; sampled = false; }
    t.style.setProperty("--gz-top", (top + 50) + "px"); t.style.setProperty("--gz-bot", (bot - 6) + "px");
    return { c, range: Math.max(405, 300*h/w) };
  }
  function draw(dt){
    const f = fit(); if(!f || typeof scenePreview !== "function") return;
    const had = S;
    try {
      if(!had){ dummy = dummy || newCareer({ name: "", num: 4, skin: SKINS[2], style: "sutor", nation: "Türkiye", lgNat: "Türkiye" }); S = dummy; }
      scenePreview(f.c, { v: 0, hour: 17.2, tod: "evening", wx: "clear", y0: 600 - f.range, dt });
    } catch(e){ console.error("[giris] sahne", e); }
    finally { if(!had) S = null; }
    if(!sampled){ try { const g = f.c.getContext("2d"), a = g.getImageData(f.c.width >> 1, 3, 1, 1).data, b = g.getImageData(8, f.c.height - 4, 1, 1).data, t = $i("title");
      t.style.setProperty("--gz-sky", hex(a)); t.style.setProperty("--gz-sky0", hex(dark(a, .5))); t.style.setProperty("--gz-gr", hex(dark(b, .42))); sampled = true; } catch(_){} }
  }
  function loop(ts){
    raf = 0; const t = $i("title"); if(!t || !t.classList.contains("on") || !t.classList.contains("gz")) return;
    if(!document.hidden && ts - lastT > 30){ const dt = Math.min(0.1, (ts - lastT)/1000 || 1/60); lastT = ts; draw(dt); }
    raf = requestAnimationFrame(loop);
  }
  function startTitle(){ const t = $i("title"); if(!t) return; t.classList.add("gz"); const old = t.querySelector(".gz-scene"); if(old && old._pm) old._pm = null;   // kariyer değiştiyse forma renkleri yenilensin
    sampled = false; draw(1/60); if(!raf) raf = requestAnimationFrame(loop); }
  /* 12 Ara 2026 (kullanıcı: "giriş ekranı eskisi gibi olsun" → sonra "kariyer oluştur ekranı hâlâ eskisi gibi"):
     giriş ekranına dokunulmaz (startTitle bağlanmıyor); yalnızca kayıt ekranı yeni tasarımla, eski yüz (avatar) ile boyanır. */

  /* ---------- kayıt: oyuncu paneli ve beyaz form ---------- */
  function wrapForm(){
    const cr = $i("create"), ct = cr && cr.querySelector(".content"); if(!ct || ct.querySelector(".gz-form")) return;
    cr.classList.add("gz");
    const f = document.createElement("div"); f.className = "gz-form";
    [...ct.children].forEach(n => { if(n.id !== "cPreview") f.appendChild(n); });
    ct.appendChild(f);
  }
  const tx0 = (pc, sel) => { const e = pc.querySelector(sel); return e ? e.textContent.trim() : ""; };
  function paintCreate(){
    wrapForm();
    const pv = $i("cPreview"), pc = pv && pv.querySelector(".pcard"); if(!pc || pv.querySelector(".gz-hero, .kr-hero")) return;
    /* 12 Ara 2026 (kullanıcı: "kayıttaki karakter kartını da güncelleyelim, kariyerdeki değişince o da değişsin otomatik"): kart artık Kariyer'deki kartın
       üreticisinden gelir (kariyer.js KR.card); Kariyer kartı değişince burası da kendiliğinden değişir. Eski özel kart yalnızca KR yoksa çizilir. */
    if(window.KR && KR.card){ try { $i("create").classList.add("gz4"); pv.classList.add("kr-pv");
        const tr0 = typeof tierOf === "function" ? tierOf(parseFloat(tx0(pc, ".ovr")) || 0)[0] : "bronz"; pv.appendChild(KR.card(pc, tr0)); return; } catch(e){ console.error("[giris] kart", e); } }
    const q = s => pc.querySelector(s), tx = s => (q(s) ? q(s).textContent.trim() : "");
    const tier = pc.dataset.tier || "bronz", tags = q(".pc-tags") ? q(".pc-tags").innerHTML : "", team = q(".pc-name small") ? q(".pc-name small").innerHTML : "";
    const attrs = [...pc.querySelectorAll(".pc-attrs div")].map(d => { const n = d.querySelector("b").textContent, l = d.querySelector("small").textContent;
      return `<div><small>${l}</small><b>${n}</b><i style="--v:${Math.max(3, Math.min(100, parseFloat(n) || 0))}%"></i></div>`; }).join("");
    const h = document.createElement("section"); h.className = "gz-hero"; h.style.setProperty("--tc", TIER[tier] || TIER.bronz);
    const edit = createMode === "edit" && S, col = edit ? teamColors(S.team) : ["#3a4157", "#f4f4f4"];
    /* 12 Ara 2026 (kullanıcı: "oyuncu oluşturmada genel renkleri, ekranı beğenmedim; sadece eski resim kalsın, tamamen yenile"):
       lacivert-camgöbeği kutular yerine gün batımı tonları. Üstte krem rengi oyuncu kartı (eski portre), altında yuvarlak hatlı alanlar. */
    $i("create").classList.add("gz4");
    const cols = ["#f07b1d", "#8a5cf0", "#2f8fe8", "#22a866", "#d99a12"];
    const cells = [...pc.querySelectorAll(".pc-attrs div")].map((d, i) => { const n = d.querySelector("b").textContent, l = d.querySelector("small").textContent;
      return `<div style="--bc:${cols[i % 5]}"><b>${n}</b><small>${l}</small><i><u style="width:${Math.max(6, Math.min(100, parseFloat(n) || 0))}%"></u></i></div>`; }).join("");
    h.classList.add("gz-h4");
    /* 12 Ara 2026 (kullanıcı: "oyuncu kurmada hâlâ eski kart gözüküyor"): Kariyer'deki gibi kartın tamamı seviyenin madeninden (yeni oyuncu bronz) */
    const TC = { bronz: ["#d08a55", "#ffd2a8", "#8a4f26"], gumus: ["#dfe7f2", "#ffffff", "#93a0bd"], altin: ["#ffcf40", "#fff1a8", "#d1930c"], platin: ["#5fe0d8", "#c8fff8", "#1f9a96"], elmas: ["#8fa2ff", "#dfe6ff", "#5a5cf0"], efsane: ["#ff6a4a", "#ffc0a0", "#c8281a"] };
    const tr = typeof tierOf === "function" ? tierOf(parseFloat(tx(".ovr")) || 0) : ["bronz", "BRONZ"], MC = TC[tr[0]] || TC.bronz;
    h.style.setProperty("--tb", ({ bronz: "linear-gradient(140deg,#a9683a 0%,#6b3a1d 42%,#2a170c 100%)", gumus: "linear-gradient(140deg,#a3afc8 0%,#4d5874 45%,#1b2033 100%)", altin: "linear-gradient(140deg,#f2c14e 0%,#8a6212 45%,#2e2105 100%)",
      platin: "linear-gradient(140deg,#bfeee8 0%,#3f8f93 45%,#0c2a30 100%)", elmas: "linear-gradient(140deg,#9fd4ff 0%,#5a4dff 40%,#b14dff 70%,#1a0838 100%)", efsane: "linear-gradient(140deg,#ffd36b 0%,#ff6a2a 35%,#c0102a 65%,#2a0208 100%)" })[tr[0]] || "linear-gradient(140deg,#a9683a 0%,#6b3a1d 42%,#2a170c 100%)");   // 12 Ara 2026: Kariyer kartıyla aynı sıcak bronz zemin
    h.classList.add("gz-metal"); h.style.setProperty("--tc", MC[0]); h.style.setProperty("--t1", MC[1]); h.style.setProperty("--t2", MC[2]);
    h.innerHTML = `<div class="g4-photo">${avatar(C.skin, col, C.num, edit ? S.acc : null)}<i>#${C.num}</i><em class="g4-tier">${tr[1]}</em></div>
      <div class="g4-info"><small class="g4-kick">${LANG === "en" ? "PLAYER CARD" : "OYUNCU KARTI"}</small><b class="gz-name">${tx(".pc-name b")}</b><small class="gz-team">${team}</small>
        <div class="g4-row"><div class="g4-ovr"><b>${tx(".ovr")}</b><small>${tx(".pc-left > small")}</small></div><div class="gz-tags">${tags}</div></div></div>
      <div class="g4-attrs">${cells}</div>`;
    pv.appendChild(h);
  }
  const rC = window.renderCreate;
  if(typeof rC === "function") window.renderCreate = function(){ const r = rC.apply(this, arguments); try { paintCreate(); } catch(e){ console.error("[giris] kayıt", e); } return r; };

  window.GZ = { v: 1, startTitle, paintCreate };
})();
