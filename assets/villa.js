/* villa.js — 14 Ara 2026 (kullanıcı: "Yeni havuzlu villaya gelince eski eve yapılan değişiklikler geçerli olmasın, ona yeni tadilatlar olsun, farklı konumda olsun o")
   Havuzlu Villa'nın kendi tadilat listesi (VILLA_UP, 8 adım) ve seviyesi S.villa (0–8).
   - Eski ev tadilatları (S.home) silinmez; ama villa sahibiyken haftalık moral, enerji, antrenman ve masraf villa listesinden hesaplanır
     (index'teki homeMorale/homeEnergy/homeTrain/homeCost, VL.on() iken buraya sorar; garajın araba indirimi villada yok).
   - Eski kayıtta villası olan oyuncuda S.villa yoksa 0'dan başlar.
   - Sıra sabit: villa sahnesi (yasam.js sceneUrl, ana oturum çiziyor) bu sıraya göre çizilir. Sahne VL.lv() ile seviyeyi okur.
   - Yaşam › Evim'de "VİLLANI GELİŞTİR" merdiveni (yasam.js ladder), simgeler v0…v7 (mağazanın çizim kiti). */
(function(){
  "use strict";
  if(window.VL || typeof HOME_UP === "undefined" || typeof owns !== "function") return;
  const T = (tr, en) => Lg(tr, en);
  /* run: o seviyedeki TOPLAM haftalık masraf (ev listesindeki gibi). mo/en/tr: o adımın kendi etkisi. */
  const VILLA_UP = [
    {ic:"🌴", price:25000,  run:250,  mo:1,          nm:()=>T("Tropik Bahçe","Tropical Garden"),       d:()=>T("Palmiyeler, muz yaprakları, renkli çiçekler. Her hafta +1 moral","Palms, banana leaves and bright flowers. +1 morale every week")},
    {ic:"🏊", price:60000,  run:700,  en:10,         nm:()=>T("Sonsuzluk Havuzu","Infinity Pool"),     d:()=>T("Ufka akan havuz: maçtan sonra yüz. Her hafta +10 enerji","A pool that spills into the horizon. +10 energy every week")},
    {ic:"☀️", price:35000,  run:950,  mo:1, en:3,    nm:()=>T("Güneşlenme Terası","Sun Deck"),          d:()=>T("Ahşap teras ve şezlonglar. Her hafta +1 moral, +3 enerji","A wooden deck with loungers. +1 morale, +3 energy every week")},
    {ic:"💡", price:20000,  run:1100, mo:1,          nm:()=>T("Bahçe Işıkları","Garden Lights"),        d:()=>T("Akşamları palmiyeler ışıl ışıl. Her hafta +1 moral","The palms glow at night. +1 morale every week")},
    {ic:"🛁", price:70000,  run:1500, mo:1, en:6,    nm:()=>T("Çatı Jakuzisi","Rooftop Hot Tub"),       d:()=>T("Çatıda köpüklü jakuzi, deniz manzarası. Her hafta +1 moral, +6 enerji","A bubbling rooftop tub with a sea view. +1 morale, +6 energy every week")},
    {ic:"⛵", price:120000, run:2100, mo:2, fans:300, nm:()=>T("İskele ve Tekne","Dock and Boat"),       d:()=>T("Kendi iskelen, kapında tekne. Her hafta +2 moral, taraftar kazanırsın","Your own dock with a boat at the door. +2 morale a week, more fans")},
    {ic:"🚁", price:200000, run:2900, tr:1.08,        nm:()=>T("Helikopter Pisti","Helipad"),            d:()=>T("Antrenmana helikopterle: antrenmanlar %8 daha verimli","Fly to practice: training 8% more effective")},
    {ic:"🏝️", price:300000, run:3800, mo:2, en:5, tr:1.1, nm:()=>T("Özel Plaj","Private Beach"),         d:()=>T("Sabahları kumda koşu: antrenmanlar %10 daha verimli, her hafta +2 moral, +5 enerji","Morning runs on the sand: training 10% more effective, +2 morale, +5 energy every week")},
  ];
  const on = () => !!(S && owns("villa"));
  const lv = () => on() ? Math.max(0, Math.min(VILLA_UP.length, S.villa | 0)) : 0;
  const done = () => VILLA_UP.slice(0, lv());
  const mo = () => done().reduce((a, u) => a + (u.mo || 0), 0);
  const en = () => done().reduce((a, u) => a + (u.en || 0), 0);
  const tr = () => done().reduce((a, u) => a*(u.tr || 1), 1);
  const run = () => lv() ? VILLA_UP[lv() - 1].run : 0;
  window.VILLA_UP = VILLA_UP;

  function villaUp(){
    const l = lv(), u = VILLA_UP[l]; if(!u || !on() || S.money < u.price) return;
    try { if(window.YZ && YZ.clr) YZ.clr("villa"); } catch(e){}
    S.money -= u.price; S.villa = l + 1; S.morale = clamp(S.morale + 3, 0, 100);
    if(u.fans) S.fans += Math.round(u.fans*(1 + S.league*0.5));
    addNews(u.ic, () => T(`Villana <b>${u.nm()}</b> yapıldı.`, `<b>${u.nm()}</b> added to your villa.`));
    if(S.villa === VILLA_UP.length) albumAdd("villa", "🏝️", "Villanın bütün tadilatlarını tamamladın", "Finished every villa upgrade");
    save(); renderCareer(); try { SFX.buy(); buzz(15); confetti(50); } catch(e){}
    toast(T(`${u.ic} ${u.nm()} hazır! +3 moral`, `${u.ic} ${u.nm()} is ready! +3 morale`), "good");
  }
  window.villaUp = villaUp;
  /* "villaup" düğmesi: oyunun data-act işleyicisinde yok, burada yakalanır */
  document.addEventListener("click", e => { const b = e.target.closest('[data-act="villaup"]'); if(!b || b.disabled) return; e.stopPropagation(); villaUp(); }, true);

  /* ---------- simgeler (120×90, mağazanın çizim dili) ---------- */
  if(window.MZ && MZ.kit && MZ.kit.add){
    const K = MZ.kit, {lg, rg, U, p, c, e, r, ln, an, at, tw, floor, bob, pulse, body, BL, BL1, star5} = K;
    const palm = (x, y, s, beg) => p(`M${x - 1.6*s} ${y} Q${x - 3*s} ${y - 18*s} ${x + 2*s} ${y - 34*s} L${x + 4*s} ${y - 33*s} Q${x} ${y - 18*s} ${x + 1.6*s} ${y}Z`, "#a8742e")
      + `<g>${at("rotate", `-4 ${x + 3*s} ${y - 34*s};4 ${x + 3*s} ${y - 34*s};-4 ${x + 3*s} ${y - 34*s}`, 3.4, beg || 0)}${[[-18, -6], [16, -4], [-12, 6], [12, 8], [0, -12]].map(([dx, dy]) => p(`M${x + 3*s} ${y - 34*s} Q${x + 3*s + dx*.6*s} ${y - 34*s + dy*s - 8*s} ${x + 3*s + dx*s} ${y - 34*s + dy*s + 6*s} Q${x + 3*s + dx*.5*s} ${y - 34*s + dy*.4*s} ${x + 3*s} ${y - 34*s}Z`, "#3fc36a")).join("")}${c(x + 3*s, y - 33*s, 2.4*s, "#7a4a24")}</g>`;
    const sea = y => lg("sea", "#7df0ff,#1a8fe0") + r(0, y, 120, 90 - y, 0, U("sea")) + `<g>${at("translate", "0 0;6 0;0 0", 3.2)}${ln(`M6 ${y + 6} q5 -3 10 0 t10 0 M50 ${y + 10} q5 -3 10 0 t10 0 M86 ${y + 5} q5 -3 10 0 t10 0`, "#fff", 1.3, 'opacity=".75"')}</g>`;
    const ART = {
      v0: () => floor("#7dff9a", 46) + palm(34, 78, 1.1, 0) + palm(84, 78, .85, .7) + [[14, "#ff4d8a"], [22, "#ffd76a"], [56, "#ff7a1a"], [64, "#ff4d8a"], [104, "#ffd76a"]].map(([x, f]) => ln(`M${x} 78 v-7`, "#2f9e52", 1.6) + c(x, 69, 3.6, f) + c(x, 69, 1.3, "#fff3b0")).join("")
        + p("M44 78 Q52 62 60 78Z", "#2f9e52") + p("M50 78 Q60 58 70 78Z", "#3fc36a") + tw(104, 18, 5, .3, "#c9ffd6"),
      v1: () => lg("a", "#ffffff,#d6defa") + lg("pl", "#7df0ff,#1a8fe0") + floor("#7df0ff", 46) + lg("sk", "#ffd8a8,#ff9a5c") + r(0, 10, 120, 30, 0, U("sk")) + c(92, 30, 9, "#fff3b0")
        + body("M8 40 H112 V72 Q112 78 106 78 H14 Q8 78 8 72Z", U("a"), {dark:0}) + r(12, 42, 100, 30, 3, U("pl")) + r(12, 40, 100, 3, 0, "#7df0ff", 'opacity=".9"')
        + `<g>${at("translate", "0 0;7 0;0 0", 3)}${ln("M20 52 q5 -3 10 0 t10 0 M58 60 q5 -3 10 0 t10 0 M84 50 q5 -3 10 0 t10 0", "#fff", 1.3, 'opacity=".8"')}</g>` + r(12, 42, 100, 30, 3, "#7df0ff", `opacity=".3" ${BL}`) + tw(20, 18, 5, .2, "#fff6c0"),
      v2: () => lg("w", "#d9a066,#9a6230") + lg("c", "#ffffff,#dfe4f8") + floor("#ffc83d", 44) + body("M6 62 H114 V70 H6Z", U("w"), {dark:0}) + [14, 30, 46, 62, 78, 94].map(x => ln(`M${x} 62 V70`, "#7a4a24", .8)).join("") + ln("M12 70 V78 M108 70 V78", "#7a4a24", 3)
        + [[22, 0], [62, .5]].map(([x, b]) => body(`M${x} 56 L${x + 30} 50 Q${x + 36} 50 ${x + 36} 56 V58 H${x}Z`, U("c"), {dark:0, beg:b}) + r(x + 2, 51, 26, 4, 2, "#ff6fa0", 'opacity=".85"')).join("")
        + c(100, 20, 11, "#ffd76a") + `<circle cx="100" cy="20" r="18" fill="#ffd76a" ${BL}>${an("opacity", ".2;.5;.2", 2.6)}</circle>` + [0, 45, 90, 135, 180, 225, 270, 315].map(a => ln(`M${100 + Math.cos(a*Math.PI/180)*14} ${20 + Math.sin(a*Math.PI/180)*14} L${100 + Math.cos(a*Math.PI/180)*19} ${20 + Math.sin(a*Math.PI/180)*19}`, "#ffc83d", 2)).join(""),
      v3: () => lg("n", "#1a2058,#0a0f33") + r(0, 0, 120, 90, 0, U("n")) + floor("#ffd76a", 40) + palm(30, 78, .9, 0) + palm(90, 78, .9, .6)
        + [16, 44, 60, 76, 104].map((x, i) => r(x - 1, 64, 2, 14, 1, "#4a5278") + c(x, 63, 3.4, "#fff3b0") + pulse(x, 63, 6, "#ffc83d", 2, i*.4)).join("")
        + ln("M6 30 Q30 40 60 32 T114 30", "#4a5278", 1) + [12, 24, 36, 48, 60, 72, 84, 96, 108].map((x, i) => c(x, 32 + Math.sin(x/8)*3, 2, ["#ffd76a", "#ff6fa0", "#7df0ff"][i % 3])).join("") + tw(60, 12, 4, .2, "#fff6c0"),
      v4: () => lg("a", "#f4f6ff,#b9c3e6") + lg("pl", "#9ff6ff,#29b6e8") + floor("#7df0ff", 44) + body("M8 52 H112 V78 H8Z", U("a"), {dy:72, dk:.12}) + r(8, 48, 104, 5, 1, "#8f9bc8")
        + e(60, 48, 28, 9, "#dfe4f8") + e(60, 47, 24, 6.4, U("pl")) + [0, .5, 1, 1.5].map((b, i) => `<circle cx="${46 + i*9}" cy="46" r="1.8" fill="#fff" opacity="0">${an("opacity", "0;.9;0", 1.6, b)}${an("cy", "47;38", 1.6, b)}</circle>`).join("")
        + [0, .8].map(b => `<path d="M${50 + b*20} 34 q-4 -6 0 -12 q4 -6 0 -12" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0">${an("opacity", "0;.6;0", 2.4, b)}</path>`).join("") + tw(104, 18, 5, .3, "#d6f6ff"),
      v5: () => sea(52) + lg("w", "#d9a066,#9a6230") + body("M4 48 H70 V54 H4Z", U("w"), {dark:0}) + ln("M12 54 V72 M32 54 V72 M52 54 V72", "#7a4a24", 2.6)
        + bob(p("M64 64 H108 L100 74 H70Z", "#ffffff") + r(70, 64, 34, 3, 1, "#2b6bff") + ln("M86 64 V30", "#7a84b0", 1.8) + p("M87 32 L104 60 H87Z", "#fff3e0") + p("M85 34 L72 60 H85Z", "#ff6fa0"), 2.6, 2) + tw(16, 18, 5, .2, "#d6f6ff"),
      v6: () => floor("#ffd76a", 46) + e(60, 66, 44, 12, "#4a5278") + e(60, 66, 40, 10, "#5c6690") + `<text x="60" y="71" font-family="Arial" font-weight="900" font-size="15" fill="#ffd76a" text-anchor="middle">H</text>`
        + e(60, 66, 40, 10, "none", 'stroke="#ffd76a" stroke-width="1.6" stroke-dasharray="4 3"')
        + bob(body("M40 30 Q40 20 54 20 H70 Q80 20 82 28 L84 34 H44Z", "#ff4d6a", {dark:0}) + r(46, 22, 12, 8, 2, "#7df0ff") + ln("M82 28 H104 M100 24 V32", "#4a5278", 2.2) + ln("M50 36 V42 M74 36 V42 M44 42 H82", "#4a5278", 2)
          + `<g>${at("scale", "1 1;.2 1;1 1", .3)}${ln("M30 16 H90", "#12183a", 2.4)}</g>`, 2.4, 3) + tw(14, 20, 5, .3, "#fff3b0"),
      v7: () => sea(30) + lg("s", "#fff3c4,#ffd98a") + p("M0 54 Q30 44 60 50 T120 46 V90 H0Z", U("s")) + palm(20, 70, .8, 0)
        + `<g>${at("rotate", "-3 92 40;3 92 40;-3 92 40", 3)}${p("M76 52 Q92 32 108 52Z", "#ff4d6a")}${p("M84 52 Q92 32 100 52Z", "#fff")}</g>` + ln("M92 40 V66", "#7a84b0", 1.8)
        + r(44, 62, 26, 6, 3, "#2b6bff") + r(44, 62, 26, 2, 1, "#fff", 'opacity=".6"') + c(36, 72, 3.4, "#ff7a1a") + star5(104, 74, 4, "#ffd76a") + c(100, 14, 7, "#fff3b0") + tw(14, 14, 5, .2, "#fff6c0"),
    };
    Object.keys(ART).forEach(k => K.add(k, ART[k]));
  }

  window.VL = {on, lv, mo, en, tr, run, up:villaUp, LIST:VILLA_UP};
})();
