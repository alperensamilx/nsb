/* NSB · YAŞAM (12 Aralık 2026)
   Kullanıcı: "yaşam sekmesini de yeniden tasarla, eskiye bağlı kalmana gerek yok; istediğin kadar yeni şey ekleyip yerlerini değiştirebilirsin;
   oyuna koymadan önce örnek görseller gönder."  → Bu dosya şimdilik YALNIZCA test kopyasında yüklüdür (oyunun index.html'inde etiketi yok).

   magaza.js'ten sonra yüklenir, onun çizim yardımcılarını (MZ.kit) kullanır. Oyunun renderShop'u çalıştıktan sonra #vLife'ın içini yeniden kurar.
   Satın almalar oyunun kendi işlevlerinden geçer (data-act: homeup, courtup, acup, courtsee, cstep, toluxury, album).

   Düzen: üç bölüm
     HAYATIM : ev sahnesi, haftalık bilanço, ilişkiler, hayat hedefleri (yeni: S.lifeGoals), albüm
     EVİM    : ev sahnesi, ev geliştirme merdiveni (10 adım), vitrinim (Lüks'ten alınanlar)
     MAHALLE : canlı saha (dokun, oyna), saha tadilatı (7 adım), akademi (6 adım), eski sokak
   Ev sahnesi sıfırdan çizilir: ev tipi, garajdaki arabalar (Lüks ve koleksiyon araçları) ve yapılan her geliştirme sahnede görünür. */
(function(){
  "use strict";
  if(!window.MZ || !MZ.kit || typeof renderShop !== "function" || typeof HOME_UP === "undefined") return;
  const K = MZ.kit, {lg, rg, U, p, c, e, r, ln, an, at, tw, floor, bob, pulse, body, wheel, win, waves, star5, BL, BL1} = K;
  const T = (tr, en) => Lg(tr, en);
  let SEG = "ev", VT = "esya"; const PREV = {};   // 12 Ara 2026 (kullanıcı): ilk sırada Evim, ikinci Hayatım

  /* ---------- geliştirme çizimleri (120×90) ---------- */
  const picket = (x, y, h) => p(`M${x} ${y + 4} L${x + 3.5} ${y} L${x + 7} ${y + 4} V${y + h} H${x}Z`, "#fff");
  const tree = (x, y, s, col, col2, beg) => r(x - 2*s, y - 14*s, 4*s, 16*s, 1.5, "#7a4a24") + `<g>${at("rotate", `-2.5 ${x} ${y};2.5 ${x} ${y};-2.5 ${x} ${y}`, 4, beg)}${c(x - 8*s, y - 20*s, 9*s, col2)}${c(x + 8*s, y - 20*s, 9*s, col2)}${c(x, y - 28*s, 11*s, col)}${c(x - 3*s, y - 31*s, 4*s, "#fff", 'opacity=".18"')}</g>`;
  const ART = {
    h0: () => lg("a", "#7be08a,#2a9a52") + floor("#7dff9a", 46) + body("M6 78 Q60 52 114 78Z", U("a"), {dy:74, dk:.12}) + [18, 30, 42, 54, 66, 78, 90].map(x => picket(x, 34, 38)).join("") + r(14, 46, 92, 4, 2, "#e3e8fb") + r(14, 60, 92, 4, 2, "#e3e8fb")
      + [[26, 76, "#ff6fa0"], [48, 78, "#ffd76a"], [74, 78, "#ff6fa0"], [96, 76, "#ffd76a"]].map(([x, y, f]) => c(x, y, 2.6, f) + c(x, y, 1, "#fff")).join("") + tw(104, 22, 5, .2, "#c9ffd6") + tw(14, 26, 4, 1.3, "#c9ffd6"),
    h1: () => floor("#7dff9a", 44) + tree(42, 76, 1.5, "#4ed06a", "#2f9e52", 0) + tree(86, 76, 1, "#ffb86a", "#f08a3a", .6) + [[14, "#ff6fa0"], [22, "#ffd76a"], [62, "#c9a8ff"], [70, "#ff6fa0"], [104, "#ffd76a"]].map(([x, f], i) => ln(`M${x} 78 v-7`, "#3db85a", 1.6) + c(x, 69, 3.4, f) + c(x, 69, 1.3, "#fff3b0")).join("") + tw(104, 20, 5, .4, "#c9ffd6"),
    h2: () => lg("a", "#4a5278,#171b38") + floor("#ffd76a", 40) + r(57, 30, 6, 48, 2, U("a")) + r(50, 74, 20, 5, 2, U("a")) + p("M46 30 H74 L68 14 H52Z", "#fff3b0") + p("M46 30 H74 L68 14 H52Z", "#ffc83d", `opacity=".8" ${BL1}`) + r(50, 10, 20, 5, 2, U("a")) + r(44, 29, 32, 4, 2, U("a"))
      + `<circle cx="60" cy="22" r="26" fill="#ffd76a" ${BL}>${an("opacity", ".25;.6;.25", 2.6)}</circle>` + [[22, 0], [98, .8]].map(([x, b]) => r(x - 2, 60, 4, 18, 1.5, U("a")) + c(x, 58, 5, "#fff3b0") + pulse(x, 58, 8, "#ffc83d", 2, b)).join("") + tw(96, 22, 5, .3, "#fff3b0"),
    h3: () => lg("a", "#ffffff,#cfd6f0") + rg("bl", "#ffb04a,#e0621a", .35, .3, .8) + floor("#ff7a1a", 42) + r(84, 20, 6, 58, 2, "#3a4266") + ln("M87 30 H70", "#3a4266", 4) + body("M34 10 H72 V40 H34Z", U("a"), {dark:0}) + r(45, 22, 16, 12, 1, "none", 'stroke="#ff4d4d" stroke-width="2"')
      + e(53, 42, 13, 3.4, "none", 'stroke="#ff4d4d" stroke-width="3"') + ln("M41 43 L46 60 M49 45 L50 61 M57 45 L56 61 M65 43 L60 60 M43 51 H63 M45 57 H61", "#fff", 1.2)
      + `<g>${at("translate", "0 0;0 -26;0 0", 1.6)}${c(26, 68, 9, U("bl"))}${ln("M17 68 H35 M26 59 V77 M20 62 Q26 68 20 74 M32 62 Q26 68 32 74", "#7a2e00", 1)}</g>` + tw(104, 22, 5, .2, "#ffe0b8"),
    h4: () => lg("a", "#f4f6ff,#b9c3e6") + lg("rf", "#ff8a5c,#c8402a") + floor("#ffd76a", 48) + body("M14 78 V36 H106 V78Z", U("a"), {dy:72, dk:.12}) + p("M8 38 L60 12 L112 38 L108 43 L60 20 L12 43Z", U("rf")) + r(24, 46, 72, 32, 2, "#12183a")
      + `<rect x="24" y="46" width="72" height="32" rx="2" fill="#ffd76a" opacity=".35">${an("opacity", ".2;.45;.2", 3)}</rect>` + `<g>${at("translate", "0 0;0 -14;0 -14;0 0", 5)}${r(24, 46, 72, 32, 2, "#dfe4f8")}${ln("M24 54 H96 M24 62 H96 M24 70 H96", "#aab3d8", 1.2)}${r(56, 72, 8, 3, 1, "#7a84b0")}</g>`
      + r(24, 44, 72, 4, 0, "#8f9bc8") + c(60, 30, 4, "#12183a") + pulse(60, 30, 2.4, "#ffd76a", 2) + tw(104, 18, 5, .4, "#fff3b0"),
    h5: () => lg("a", "#ffffff,#d6defa") + lg("pl", "#7df0ff,#1a8fe0") + floor("#7df0ff", 48) + body("M10 30 Q10 22 18 22 H102 Q110 22 110 30 V68 Q110 76 102 76 H18 Q10 76 10 68Z", U("a"), {dark:0}) + r(16, 28, 88, 42, 6, U("pl"))
      + `<g>${at("translate", "0 0;8 0;0 0", 3)}${ln("M22 38 q5 -4 10 0 t10 0 M54 50 q5 -4 10 0 t10 0 M26 60 q5 -4 10 0 t10 0 M72 36 q5 -4 10 0 t10 0", "#fff", 1.4, 'opacity=".8"')}</g>`
      + ln("M90 22 V40 M98 22 V40 M90 30 H98 M90 36 H98", "#aab3d8", 2.4) + bob(c(44, 48, 9, "#ff4d6a") + c(44, 48, 4.4, "#1a8fe0") + ln("M37 44 l4 2 M51 52 l-4 -2", "#fff", 2.2), 1.6, 2.4) + r(16, 28, 88, 42, 6, "#7df0ff", `opacity=".3" ${BL}`) + tw(104, 14, 5, .2, "#d6f6ff"),
    h6: () => lg("a", "#ff9a5c,#ff4d6a") + lg("w2", "#ffffff,#dfe4f8") + floor("#ff9a5c", 46) + ln("M44 16 V76", "#7a84b0", 2.6) + `<g>${at("rotate", "-2 44 16;2 44 16;-2 44 16", 4)}${body("M6 38 Q44 -6 82 38Z", U("a"), {dark:0})}${p("M25 38 Q32 8 44 6 Q40 18 38 38Z M50 38 Q48 18 44 6 Q56 8 63 38Z", "#fff")}${c(44, 6, 2.6, "#ffc83d")}</g>`
      + body("M52 56 L98 50 Q106 50 108 58 L110 64 H56Z", U("w2"), {dark:0, beg:.8}) + ln("M56 64 H110", "#aab3d8", 2) + ln("M60 64 V76 M104 64 V76", "#7a84b0", 2.6) + p("M52 56 L64 36 L70 40 L62 58Z", U("w2")) + r(74, 51, 24, 4, 2, "#19e0ff", 'opacity=".8"')
      + r(18, 62, 8, 12, 1.5, "#7df0ff") + ln("M22 62 V56 l5 -3", "#ff4d6a", 1.6) + c(22, 61, 2, "#ffd76a") + tw(100, 20, 5, .3, "#ffe0b8"),
    h7: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + lg("sh", "#4a5278,#171b38") + floor("#ffc83d", 46) + body("M10 14 H110 V78 H10Z", U("sh"), {dark:0, so:.14}) + r(14, 44, 92, 4, 1, "#7a84b0") + r(14, 72, 92, 4, 1, "#7a84b0")
      + [[32, 44, .8], [60, 44, 1.1], [88, 44, .8]].map(([x, y, s], i) => `<g>${p(`M${x - 9*s} ${y - 24*s} H${x + 9*s} Q${x + 9*s} ${y - 9*s} ${x} ${y - 7*s} Q${x - 9*s} ${y - 9*s} ${x - 9*s} ${y - 24*s}Z`, U("a"))}${r(x - 2*s, y - 8*s, 4*s, 5*s, 0, U("a"))}${r(x - 6*s, y - 3.4*s, 12*s, 3.4*s, 1, U("a"))}${ln(`M${x - 6*s} ${y - 21*s} Q${x - 6*s} ${y - 13*s} ${x - 2*s} ${y - 10*s}`, "#fff", 1.2, 'opacity=".7"')}</g>` + pulse(x, y - 16*s, 9*s, "#ffc83d", 2.4, i*.5)).join("")
      + r(22, 54, 16, 16, 1.5, "#fff") + `<text x="30" y="66" font-family="Arial" font-weight="900" font-size="10" fill="#2b6bff" text-anchor="middle">7</text>` + c(60, 62, 8, "#ff7a1a") + ln("M52 62 H68 M60 54 V70", "#7a2e00", 1) + star5(88, 62, 8, U("a")) + tw(104, 22, 5, .2, "#fff3b0"),
    h8: () => lg("a", "#4a5278,#171b38") + lg("g", "#ff7a5c,#c21a1a") + floor("#ff4d4d", 44) + bob(ln("M40 34 Q40 16 58 16 Q76 16 76 34", U("a"), 7) + body("M30 46 Q30 30 58 30 Q86 30 86 46 V62 Q86 78 58 78 Q30 78 30 62Z", U("g"), {dy:68})
        + `<text x="58" y="62" font-family="Arial" font-weight="900" font-size="18" fill="#fff" text-anchor="middle">24</text>` + ln("M36 44 Q40 35 54 34", "#fff", 1.6, 'opacity=".6"'), 2.4, 2.4)
      + r(92, 58, 22, 6, 3, K.U("ch")) + r(90, 52, 6, 18, 2, U("a")) + r(110, 52, 6, 18, 2, U("a")) + ln("M8 76 Q14 50 20 76", "#19e0ff", 2.4) + r(5, 72, 6, 6, 2, U("a")) + r(17, 72, 6, 6, 2, U("a")) + tw(104, 24, 5, .3, "#ffd0d0"),
    h9: () => lg("a", "#4a5278,#171b38") + lg("bm", "#fff6c0,#fff6c000", 1, 0) + floor("#b46bff", 46) + `<path d="M56 40 L112 14 V70Z" fill="url(#bm)" opacity=".5">${an("opacity", ".3;.6;.3", 1.4)}</path>` + body("M14 34 Q14 28 20 28 H52 Q58 28 58 34 V54 Q58 60 52 60 H20 Q14 60 14 54Z", U("a"), {dark:0})
      + c(56, 42, 7, "#12183a") + c(56, 42, 4.4, "#7df0ff") + c(55, 41, 1.4, "#fff") + `<g>${at("rotate", "0 26 20;360 26 20", 3)}${c(26, 20, 10, U("a"))}${[0, 120, 240].map(a => c(26 + Math.cos(a*Math.PI/180)*5, 20 + Math.sin(a*Math.PI/180)*5, 2.2, "#7a84b0")).join("")}</g>`
      + `<g>${at("rotate", "0 46 22;360 46 22", 3)}${c(46, 22, 8, U("a"))}${[0, 120, 240].map(a => c(46 + Math.cos(a*Math.PI/180)*4, 22 + Math.sin(a*Math.PI/180)*4, 1.8, "#7a84b0")).join("")}</g>` + ln("M24 60 L18 78 M48 60 L54 78 M36 60 V78", "#7a84b0", 2.4)
      + pulse(22, 50, 2, "#ff3b5c", 1) + [[84, 30], [96, 44], [88, 54]].map(([x, y], i) => tw(x, y, 4, i*.6, "#fff6c0")).join(""),
    /* saha */
    c0: () => lg("a", "#5a6390,#2a3158") + lg("n", "#ffe45e,#ff9a1a") + floor("#ffc83d", 48) + body("M8 60 L40 30 H112 L80 60Z", U("a"), {dark:0}) + p("M8 60 H80 V70 H8Z", "#171b38") + p("M80 60 L112 30 V40 L80 70Z", "#232a52") + ln("M30 54 L52 34 M56 54 Q70 44 86 36", "#fff", 1.4, 'opacity=".7"')
      + ln("M60 50 l5 -6 l-2 -5 l6 -5", "#0b0e20", 1.6) + p("M22 54 L34 43 H52 L40 54Z", "#7a84b0", 'opacity=".9"') + `<g>${at("translate", "0 0;10 -9;0 0", 2.6)}${p("M38 22 H62 V28 H38Z", U("n"))}${ln("M50 22 V12 Q50 8 56 8 H62", "#3a4266", 2.6)}${r(60, 5, 12, 6, 3, "#ff4d6a")}</g>` + tw(100, 16, 5, .4, "#fff3b0"),
    c1: () => lg("a", "#ffffff,#cfd6f0") + floor("#ff7a1a", 40) + body("M22 6 H98 V34 H22Z", U("a"), {dark:0}) + r(46, 14, 28, 18, 1, "none", 'stroke="#ff4d4d" stroke-width="2.4"') + e(60, 38, 24, 5.4, "none", 'stroke="#ff7a1a" stroke-width="4.4"') + e(60, 37, 24, 5.4, "none", 'stroke="#ffc08a" stroke-width="1" opacity=".8"')
      + `<g>${at("skewX", "-3;3;-3", 2.4)}${[0, 1, 2, 3, 4, 5, 6].map(i => { const x = 38 + i*7.4, x2 = 46 + i*4.8; return ln(`M${x} 40 L${x2} 76`, i % 2 ? "#fff" : "#ff8a1f", 1.8); }).join("")}${ln("M40 50 H80 M43 60 H77 M46 70 H75", "#fff", 1.4)}</g>` + tw(100, 52, 6, .2, "#ffe0b8") + tw(18, 60, 4, 1.2),
    c2: () => lg("a", "#b46bff,#6a2ad6") + lg("y", "#ffe45e,#ffb020") + lg("bk", "#dfe4f8,#8f9bc8") + floor("#b46bff", 46) + p("M4 78 Q30 62 62 74 Q84 80 116 70 V82 H4Z", U("a")) + body("M18 34 H62 L58 74 H22Z", U("bk"), {dy:66}) + e(40, 34, 22, 6, U("a")) + e(40, 33, 16, 3.4, "#d8b8ff", 'opacity=".6"')
      + ln("M18 36 Q40 14 62 36", "#7a84b0", 2) + p("M54 36 Q60 50 56 58 Q52 50 54 36Z", U("a")) + `<g>${at("rotate", "-8 96 40;6 96 40;-8 96 40", 2.4)}${ln("M96 76 V46 Q96 40 88 40 H84", "#3a4266", 3)}${body("M66 30 H104 Q108 30 108 34 V44 Q108 48 104 48 H66 Q62 48 62 44 V34 Q62 30 66 30Z", U("y"), {dark:0})}${r(94, 62, 6, 16, 3, "#ff4d6a")}</g>` + tw(104, 16, 5, .3, "#e9c8ff"),
    c3: () => lg("a", "#4a5278,#171b38") + lg("bm", "#fff6c0,#fff6c000") + floor("#fff6c0", 46) + `<path d="M44 26 L8 84 H112 L76 26Z" fill="url(#bm)" opacity=".4">${an("opacity", ".25;.55;.25", 2.2)}</path>` + r(57, 28, 6, 52, 2, U("a")) + ln("M48 78 H72 M60 60 L50 78 M60 60 L70 78", "#3a4266", 2.4)
      + body("M30 6 H90 Q94 6 94 10 V26 Q94 30 90 30 H30 Q26 30 26 26 V10 Q26 6 30 6Z", U("a"), {dark:0}) + [38, 52, 68, 82].map((x, i) => c(x, 18, 6, "#fff6c0") + pulse(x, 18, 8, "#fff", 1.6, i*.2) + c(x, 18, 3, "#fff")).join("") + tw(104, 44, 5, .3, "#fff6c0") + tw(14, 40, 4, 1.4, "#fff6c0"),
    c4: () => lg("a", "#3a4266,#12183a") + lg("gs", "#e6f8ff,#8fd0ff", 1, 1) + floor("#19e0ff", 42) + r(92, 26, 7, 54, 2, U("a")) + r(90, 44, 11, 26, 3, "#ff4d6a") + ln("M95 34 H78", U("a"), 5) + body("M20 14 H80 V52 H20Z", U("gs"), {dark:0, so:.6}) + r(20, 14, 60, 38, 1, "none", 'stroke="#fff" stroke-width="2.4"')
      + r(40, 30, 20, 15, 1, "none", 'stroke="#fff" stroke-width="2"') + e(50, 54, 13, 3.4, "none", 'stroke="#ff7a1a" stroke-width="3.4"') + ln("M39 56 L44 72 M47 57 L48 73 M53 57 L52 73 M61 56 L56 72 M41 63 H59", "#fff", 1.2)
      + r(34, 0, 32, 13, 2, "#0b0e20") + `<text x="50" y="10.6" font-family="Arial" font-weight="900" font-size="10" fill="#ff3b3b" text-anchor="middle">24${an("opacity", "1;.4;1", 1)}</text>` + tw(104, 18, 5, .2, "#c8fbff"),
    c5: () => lg("a", "#3a4266,#12183a") + floor("#ff4d4d", 46) + ln("M36 56 V78 M84 56 V78", "#3a4266", 4) + body("M8 12 Q8 6 14 6 H106 Q112 6 112 12 V52 Q112 58 106 58 H14 Q8 58 8 52Z", U("a"), {dark:0, so:.14}) + r(13, 11, 94, 42, 3, "#05060f")
      + `<text x="34" y="43" font-family="Arial" font-weight="900" font-size="26" fill="#ffc83d" text-anchor="middle">21</text><text x="86" y="43" font-family="Arial" font-weight="900" font-size="26" fill="#ff4d4d" text-anchor="middle">18</text>`
      + `<g>${an("opacity", "1;.2;1", 1)}${c(60, 28, 2.2, "#fff")}${c(60, 38, 2.2, "#fff")}</g>` + `<text x="34" y="19.6" font-family="Arial" font-weight="900" font-size="6" fill="#9af1ff" text-anchor="middle">SEN</text><text x="86" y="19.6" font-family="Arial" font-weight="900" font-size="6" fill="#9af1ff" text-anchor="middle">RAKİP</text>` + r(13, 11, 94, 42, 3, "#ff4d4d", `opacity=".12" ${BL}`) + tw(104, 70, 5, .3, "#ffd0d0"),
    c6: () => lg("a", "#8f9bc8,#4a5278") + floor("#ffc83d", 50) + [0, 1, 2].map(i => body(`M${8 + i*10} ${62 - i*18} H${112 - i*10} V${74 - i*18} H${8 + i*10}Z`, U("a"), {dark:0, beg:i*.4}) + r(8 + i*10, 72 - i*18, 104 - i*20, 4, 0, "#2a3158")).join("")
      + [[20, 56, "#ff4d6a", 0], [36, 56, "#ffc83d", .3], [52, 56, "#19e0ff", .6], [68, 56, "#2ee59d", .2], [84, 56, "#ff7a1a", .5], [100, 56, "#b46bff", .8], [30, 38, "#19e0ff", .4], [46, 38, "#ff4d6a", .1], [62, 38, "#ffc83d", .7], [78, 38, "#2ee59d", .3], [92, 38, "#ff7a1a", .6], [42, 20, "#ffc83d", .2], [58, 20, "#b46bff", .5], [74, 20, "#ff4d6a", .8]]
        .map(([x, y, f, b]) => `<g>${at("translate", "0 0;0 -3;0 0", 1.2, b)}${r(x - 5, y - 6, 10, 10, 3, f)}${c(x, y - 10, 4, "#f0c8a0")}</g>`).join("") + tw(108, 12, 5, .2, "#fff3b0"),
    /* akademi */
    a0: () => lg("a", "#5aa8ff,#2b6bff,#0d2f8a") + floor("#5aa8ff", 46) + [12, 46, 80].map((x, i) => body(`M${x} 10 H${x + 28} V76 H${x}Z`, U("a"), {dy:68, beg:i*.4}) + ln(`M${x + 6} 18 H${x + 22} M${x + 6} 23 H${x + 22} M${x + 6} 28 H${x + 22}`, "#0d2f8a", 1.4) + c(x + 23, 46, 1.8, "#ffc83d")).join("")
      + r(46, 10, 28, 66, 0, "#0b1640") + p("M51 22 H56 Q60 26 64 22 H69 L74 27 L70 32 L68 30 V46 H52 V30 L50 32 L46 27Z", "#ffc83d") + `<text x="60" y="42" font-family="Arial" font-weight="900" font-size="9" fill="#12183a" text-anchor="middle">7</text>` + e(60, 66, 9, 5, "#ff4d6a") + ln("M53 64 l5 3 M58 63 l4 3", "#fff", 1.2)
      + p("M74 10 L92 16 V78 L74 76Z", U("a")) + c(89, 46, 1.8, "#ffc83d") + tw(104, 6, 4, .4, "#d6e4ff"),
    a1: () => lg("a", "#ff9a3a,#e0521a") + rg("bl", "#ffb04a,#e0621a", .35, .3, .8) + floor("#ff7a1a", 48) + [[22, 74, 1], [60, 70, 1.3], [98, 74, 1]].map(([x, y, s], i) => body(`M${x - 4*s} ${y - 26*s} H${x + 4*s} L${x + 12*s} ${y} H${x - 12*s}Z`, U("a"), {dy:y - 6, beg:i*.4}) + r(x - 14*s, y - 1, 28*s, 5, 2, "#c8401a") + p(`M${x - 7*s} ${y - 15*s} H${x + 7*s} L${x + 9*s} ${y - 9*s} H${x - 9*s}Z`, "#fff")).join("")
      + `<g>${at("translate", "0 0;38 -30;76 0;38 -30;0 0", 3)}${c(22, 34, 8, U("bl"))}${ln("M14 34 H30 M22 26 V42", "#7a2e00", 1)}</g>` + tw(104, 20, 5, .3, "#ffe0b8"),
    a2: () => lg("a", "#c98a4b,#8a5a2b") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#2ee59d", 44) + bob(`<g transform="rotate(-6 54 44)">${body("M22 12 H86 V78 H22Z", U("a"), {dark:0})}${r(27, 18, 54, 56, 1, "#1f7a44")}${ln("M27 46 H81 M54 18 V74", "#fff", .8, 'opacity=".6"')}${c(54, 46, 7, "none", 'stroke="#fff" stroke-width=".8" opacity=".6"')}
        ${ln("M36 62 Q46 40 66 32", "#ffc83d", 1.6, 'stroke-dasharray="3 3"')}${p("M66 32 l-6 0 3 5z", "#ffc83d")}${c(36, 62, 3, "#19e0ff")}${c(70, 60, 3, "#19e0ff")}${ln("M40 28 l5 5 m0 -5 l-5 5 M66 50 l5 5 m0 -5 l-5 5", "#ff4d6a", 1.6)}${r(42, 7, 24, 9, 3, K.U("ch"))}</g>`, 2, 3)
      + ln("M96 20 Q110 30 100 46", "#ff4d6a", 2) + body("M88 46 Q88 42 92 42 H108 Q112 42 112 46 V52 H104 Q104 62 96 62 Q88 62 88 54Z", U("g"), {dy:56, beg:.8}) + c(96, 54, 3, "#7a4d00") + tw(104, 74, 4, .4, "#fff3b0"),
    a3: () => lg("a", "#c98a4b,#7a4420") + lg("bl", "#5aa8ff,#2b6bff") + lg("rd", "#ff7a8c,#e0264a") + floor("#ffd76a", 46) + r(12, 8, 6, 70, 2, U("a")) + r(102, 8, 6, 70, 2, U("a")) + ln("M92 14 V72 M92 26 H104 M92 38 H104 M92 50 H104 M92 62 H104", "#7a4420", 2.4)
      + [[18, U("bl"), 0], [50, U("rd"), .6]].map(([y, f, b]) => r(12, y + 16, 96, 6, 2, U("a")) + body(`M18 ${y + 6} H102 V${y + 16} H18Z`, "#fff", {dark:0, beg:b}) + body(`M44 ${y + 4} Q72 ${y - 2} 102 ${y + 4} V${y + 16} H44Z`, f, {dark:0, beg:b + .3}) + r(20, y + 2, 20, 9, 4, "#fff") + ln(`M50 ${y + 9} Q72 ${y + 4} 96 ${y + 9}`, "#fff", 1, 'opacity=".5"')).join("")
      + [[70, 12, 0], [78, 5, .8]].map(([x, y, b], i) => `<text x="${x}" y="${y}" font-family="Arial" font-weight="900" font-size="${7 + i*2}" fill="#cfd6ff" opacity="0">Z${an("opacity", "0;1;0", 2.4, b)}</text>`).join(""),
    a4: () => lg("a", "#f4f6ff,#b9c3e6") + lg("rf", "#19e0ff,#2b6bff") + floor("#19e0ff", 52) + body("M8 78 V44 H112 V78Z", U("a"), {dy:72, dk:.12}) + body("M4 46 Q60 2 116 46Z", U("rf"), {dark:0, beg:.6}) + ln("M20 38 Q60 12 100 38", "#fff", 1.4, 'opacity=".6"') + ln("M34 44 Q36 26 46 20 M60 44 V13 M86 44 Q84 26 74 20", "#0d2f8a", 1, 'opacity=".5"')
      + [16, 34, 76, 94].map((x, i) => win(x, 52, 10, 12, i*.5)).join("") + r(50, 54, 20, 24, 2, "#12183a") + `<rect x="52" y="56" width="16" height="22" fill="#ffd76a" opacity=".6">${an("opacity", ".4;.8;.4", 2.6)}</rect>` + ln("M60 56 V78", "#12183a", 1.2)
      + c(60, 32, 7, "#ff7a1a") + ln("M53 32 H67 M60 25 V39", "#7a2e00", 1) + tw(106, 14, 5, .3, "#d6f6ff") + tw(12, 18, 4, 1.2, "#d6f6ff"),
    a5: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + lg("in", "#3a1a8a,#12063a") + rg("bl", "#ffb04a,#e0621a", .35, .3, .8) + floor("#ffc83d", 40) + c(60, 42, 34, "#ffc83d", `opacity=".22" ${BL}`)
      + bob(body("M24 10 H96 V42 Q96 66 60 80 Q24 66 24 42Z", U("a"), {dark:0, so:.6, dur:2.6}) + p("M30 16 H90 V42 Q90 61 60 73 Q30 61 30 42Z", U("in")) + c(60, 46, 13, U("bl")) + ln("M47 46 H73 M60 33 V59 M51 37 Q60 46 51 55 M69 37 Q60 46 69 55", "#7a2e00", 1.2)
        + [44, 60, 76].map((x, i) => star5(x, 24 - (i === 1 ? 2 : 0), i === 1 ? 5.4 : 4, U("a"))).join("") + p("M16 54 Q60 70 104 54 L100 64 Q60 80 20 64Z", "#ff4d6a") + `<text x="60" y="70" font-family="Arial" font-weight="900" font-size="7" fill="#fff" text-anchor="middle">AKADEMİ</text>`, 2, 3)
      + tw(104, 16, 6, 0, "#fff3b0") + tw(16, 22, 5, .9, "#fff3b0"),
    /* hayat hedefleri ve ilişkiler */
    y_hedef: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + floor("#ffc83d", 36) + ln("M34 78 V12", K.U("ch"), 3.4) + `<g>${at("skewY", "-3;3;-3", 2)}${body("M36 12 H92 L80 28 L92 44 H36Z", "#ff4d6a", {dark:0})}${star5(58, 28, 9, U("a"))}</g>` + c(34, 10, 3.4, U("a")) + tw(100, 60, 6, .2, "#fff3b0") + tw(16, 40, 4, 1.2, "#fff3b0"),
    y_kalp: () => lg("a", "#ff9aae,#f0264a,#8a0f2a") + floor("#ff4d6a", 34) + c(60, 44, 30, "#ff4d6a", `opacity=".25" ${BL}`) + `<g>${at("scale", "1;1.06;1;1.06;1;1", 1.6)}<g transform="translate(-0 0)">${body("M60 78 L26 44 Q12 24 32 14 Q50 8 60 28 Q70 8 88 14 Q108 24 94 44Z", U("a"), {dark:0, so:.5})}${ln("M32 30 Q32 20 42 19", "#fff", 4, 'opacity=".7"')}</g></g>` + tw(100, 18, 5, .2, "#ffd0d8"),
    y_aile: () => lg("a", "#fff6dc,#e8cf9a") + lg("rf", "#ff8a5c,#c8402a") + floor("#ffc83d", 40) + body("M28 78 V42 H92 V78Z", U("a"), {dy:72, dk:.12}) + p("M20 46 L60 14 L100 46 L95 51 L60 23 L25 51Z", U("rf")) + r(53, 58, 14, 20, 2, "#8a5a2b") + win(34, 54, 12, 10, .3) + win(74, 54, 12, 10, 1.3)
      + p("M60 42 L54.6 36.4 Q52 32 56.4 31.4 Q59 31.4 60 34 Q61 31.4 63.6 31.4 Q68 32 65.4 36.4Z", "#ff3b5c") + [0, 1.2].map(b => `<circle cx="80" cy="18" r="3" fill="#cfd6ff" opacity="0">${an("opacity", "0;.5;0", 2.6, b)}${an("cy", "18;4", 2.6, b)}</circle>`).join("") + r(76, 22, 7, 12, 1, "#8a5a2b"),
    y_album: () => lg("a", "#7b5cff,#3a1a8a") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#b46bff", 40) + bob(`<g transform="rotate(-6 60 44)">${body("M24 12 Q24 8 28 8 H92 Q96 8 96 12 V74 Q96 78 92 78 H28 Q24 78 24 74Z", U("a"), {dy:68})}${r(24, 8, 9, 70, 0, "#2a0d6e")}${r(42, 22, 42, 30, 2, "#fff")}${p("M44 50 L56 36 L64 44 L72 32 L82 50Z", "#19e0ff")}${c(74, 30, 4, "#ffc83d")}${r(46, 60, 34, 4, 2, U("g"))}${r(52, 67, 22, 3, 1.5, U("g"), 'opacity=".7"')}</g>`, 2, 3) + tw(104, 18, 6, .2, "#e9c8ff"),
  };
  Object.keys(ART).forEach(k => K.add(k, ART[k]));
  const img = id => K.artImg(id);

  /* ---------- EV SAHNESİ (360×200, sıfırdan) ---------- */
  const SC = {};
  const CARS = ["g_gece", "g_buzul", "g_yildirim", "g_kum", "hiper", "suv", "sporaraba", "araba"];
  /* ---------- VİLLA SAHNESİ (360×200; 13 Aralık 2026) ----------
     Kullanıcı: "havuzlu villaya gelince eski eve yapılan değişiklikler geçerli olmasın, ona yeni tadilatlar olsun, farklı konumda olsun."
     Konum: deniz kıyısında bir burun, gün batımı. Villanın kendi tadilat seviyesi S.villa (0–8), sırası:
     1 tropik bahçe · 2 sonsuzluk havuzu · 3 güneşlenme terası · 4 bahçe ışıkları · 5 çatı jakuzisi · 6 iskele ve tekne · 7 helikopter pisti · 8 özel plaj. */
  const palm = (x, y, s, beg) => { const tx = x - 2*s, ty = y - 30*s;
    return ln(`M${x} ${y} Q${x + 4*s} ${y - 16*s} ${tx} ${ty}`, "#8a5a2b", 2.8*s) + `<g>${at("rotate", `-3 ${tx} ${ty};3 ${tx} ${ty};-3 ${tx} ${ty}`, 5, beg)}`
      + [[-17, 5, "#2f9e52"], [-13, -6, "#4ed06a"], [-3, -11, "#2f9e52"], [9, -8, "#4ed06a"], [16, 3, "#2f9e52"], [6, 9, "#3db85a"], [-8, 10, "#3db85a"]].map(([dx, dy, f]) => ln(`M${tx} ${ty} Q${tx + dx*.55*s} ${ty + (dy - 7)*s} ${tx + dx*s} ${ty + dy*s}`, f, 3*s)).join("") + c(tx, ty, 1.8*s, "#7a4a24") + `</g>`; };
  function villaScene(cars){
    const vl = Math.max(0, Math.min(8, S.villa | 0)), key = ["villa", vl, cars.join("+")].join("|"); if(SC[key]) return SC[key];
    let s = lg("sky", "#10154a,#3a2f8a,#c05a8a,#ffb070") + lg("sea", "#5a4aa8,#27306e,#141a4a") + lg("gr", vl >= 1 ? "#4cc46a,#1c7040" : "#6e8a54,#3f5a36") + lg("pv", "#4a5078,#2a2f52") + lg("pl", "#7df0ff,#1a8fe0") + lg("sd", "#ffe2a8,#e0b070")
      + `<filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="sb1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2"/></filter>`;
    s += r(0, 0, 360, 200, 0, U("sky")) + c(96, 108, 46, "#ffd98a", 'opacity=".55" filter="url(#sb)"') + c(96, 108, 15, "#fff3c0");
    s += [[30, 20, 0], [150, 14, 1.4], [200, 34, .4], [250, 12, 1.1], [330, 26, 1.8], [286, 52, 2.2], [20, 56, 1.5]].map(([x, y, b]) => tw(x, y, 3, b, "#fff")).join("");
    s += `<g opacity=".5">${at("translate", "0 0;40 0;0 0", 40)}${e(200, 44, 26, 6, "#fff")}${e(218, 40, 18, 6, "#fff")}${e(40, 70, 22, 5, "#fff")}</g>`;
    s += `<g opacity=".7">${[[150, 9], [163, 14], [176, 7], [189, 12], [202, 6], [215, 10]].map(([x, h], i) => r(x, 110 - h, 11, h + 2, .5, "#2c2c78") + (i % 2 ? "" : `<rect x="${x + 3}" y="${113 - h}" width="2" height="2" fill="#ffd76a">${an("opacity", ".9;.2;.9", 4, i*.4)}</rect>`)).join("")}</g>`;   // körfezin karşısında şehir
    s += r(0, 110, 360, 60, 0, U("sea")) + [[96, 114, 34], [96, 119, 26], [96, 124, 20], [96, 130, 30], [96, 137, 16]].map(([x, y, w], i) => `<rect x="${x - w/2}" y="${y}" width="${w}" height="1.6" rx=".8" fill="#ffd98a" opacity=".6">${an("opacity", ".7;.25;.7", 2.6, i*.35)}</rect>`).join("")
      + [[20, 122], [170, 118], [300, 126], [230, 134], [50, 140]].map(([x, y], i) => `<path d="M${x} ${y} q5 -2.4 10 0 t10 0" fill="none" stroke="#fff" stroke-width=".8" opacity=".35">${at("translate", "0 0;6 0;0 0", 4, i*.5)}</path>`).join("");
    if(vl >= 7) s += e(40, 141, 40, 8, "#2a5a3a") + e(40, 138, 20, 4.4, "#8f9bc8") + e(40, 138, 15, 3.2, "none", 'stroke="#ffd76a" stroke-width=".9"') + ln("M37 139.6 v-3.2 M43 139.6 v-3.2 M37 138 h6", "#fff", .9)
      + `<g>${at("translate", "0 0;0 -1.2;0 0", 2.4)}${e(40, 129, 9, 3.6, "#e04a4a")}${p("M48 128 L60 126 L60 128.6 L48 130.4Z", "#e04a4a")}${e(36, 128.4, 3.6, 2, "#bfe9ff")}${ln("M35 133.4 H46 M37 132 v1.6 M44 132 v1.6", "#12183a", .9)}${ln("M40 125.6 v-1.8", "#12183a", .9)}<path d="M26 123.4 H54" stroke="#cfd6ff" stroke-width="1" stroke-linecap="round">${an("opacity", "1;.3;1", .3)}</path><circle cx="60" cy="126.6" r="1" fill="#ff5a6a">${an("opacity", "1;.1;1", 1)}</circle></g>`;
    if(vl >= 6) s += r(118, 132, 3, 14, 0, "#5a3a22") + r(138, 132, 3, 14, 0, "#5a3a22") + p("M108 131 H150 L146 135 H112Z", "#9a6a3c") + ln("M112 133 H146", "#c08a54", .8)
      + `<g>${at("translate", "0 0;0 -1;0 0", 3)}${p("M150 132 H196 L190 139 H156Z", "#fff")}${p("M160 132 V126 H182 L188 132Z", "#dfe6ff")}${r(163, 127.4, 15, 3, .6, "#27306e")}${ln("M172 126 V118", "#cfd6ff", .8)}${p("M172 118 L180 121 L172 123Z", "#ff5a6a")}${r(150, 137, 44, 1.2, .6, "#19e0ff", 'opacity=".7"')}<circle cx="166" cy="129" r="4" fill="#ffd76a" filter="url(#sb1)">${an("opacity", ".3;.7;.3", 3)}</circle></g>`;
    s += p("M0 152 Q60 140 130 146 T260 143 Q320 141 360 147 V200 H0Z", U("gr"));
    if(vl >= 8) s += p("M146 149 Q180 141 214 146 V157 Q180 151 148 160Z", U("sd")) + ln("M192 153 V141", "#7a84b0", 1.2) + p("M181 143 Q192 132 203 143Z", "#19e0ff") + p("M188.6 143 Q191.4 135 192 134 Q192.6 135 195.4 143Z", "#fff") + r(185, 152, 11, 2.2, 1, "#fff")
      + ln("M162 154 l3 -4 M166 154 l-3 -4", "#7a4a24", 1.2) + `<path d="M164 151 q-2.6 -4 0 -7 q2.6 3 0 7Z" fill="#ff8a2a">${an("opacity", "1;.6;1", .5)}</path><circle cx="164" cy="150" r="8" fill="#ffb04a" filter="url(#sb1)">${an("opacity", ".35;.8;.35", .9)}</circle>`;
    s += r(0, 181, 360, 3.4, 0, "#565c8e") + r(0, 184, 360, 16, 0, "#1c2042") + [10, 60, 110, 160, 210, 260, 310].map(x => r(x, 191, 24, 2, 1, "#ffd76a", 'opacity=".7"')).join("");
    s += [[14, 160], [150, 172], [338, 176], [300, 168]].map(([x, y]) => ln(`M${x} ${y} l-1.6 -3.4 M${x + 1.6} ${y} v-4.4 M${x + 3.2} ${y} l1.6 -3.4`, vl >= 1 ? "#7fe08a" : "#9ab070", .8, 'opacity=".8"')).join("");
    if(cars.length) s += p("M4 184 L30 156 H146 L128 184Z", U("pv"));
    if(vl >= 1) s += (cars.length ? "" : palm(40, 166, 1.15, .3) + palm(96, 160, .9, 1.1)) + palm(346, 166, 1.05, .7) + e(164, 163, 10, 4.6, "#2f9e52") + e(158, 161.4, 6, 3.8, "#4ed06a")
      + [[160, 160, "#ff6fa0"], [166, 161, "#ffd76a"], [171, 162.4, "#c9a8ff"], [70, 172, "#ff6fa0"], [77, 173, "#fff"]].filter(([x]) => !cars.length || x > 150).map(([x, y, f]) => c(x, y, 1.7, f)).join("");
    s += e(262, 163, 86, 5, "#0b1030", 'opacity=".28"') + K.sprite("villa", "hs", 174, 47, 176) + e(262, 164.5, 50, 4.5, "#ffd76a", 'opacity=".18" filter="url(#sb1)"');
    s += [[0, 166, 6], [-1.5, 170.4, 6.6], [.8, 175, 7.2], [-1, 179.6, 7.6]].map(([o, y, w]) => e(274 - (y - 166)*.8 + o, y, w, 1.8, "#c9cfe8") + e(273 - (y - 166)*.8 + o, y - .5, w*.55, .8, "#fff", 'opacity=".5"')).join("");
    if(vl >= 5) s += r(236, 68.4, 30, 6, 3, "#fff") + r(238, 69.4, 26, 3.6, 1.8, U("pl")) + `<rect x="238" y="69.4" width="26" height="3.6" rx="1.8" fill="#7df0ff" filter="url(#sb1)">${an("opacity", ".3;.8;.3", 2.4)}</rect>` + [[244, 0], [252, .7], [259, 1.4]].map(([x, b]) => `<circle cx="${x}" cy="66" r="2" fill="#fff" opacity="0">${an("opacity", "0;.55;0", 2.4, b)}${an("cy", "66;54", 2.4, b)}</circle>`).join("");
    if(vl >= 2) s += r(284, 167, 70, 13.6, 3, "#fff") + r(286.4, 169, 65.2, 9.6, 2, U("pl")) + `<g>${at("translate", "0 0;6 0;0 0", 3)}${ln("M294 173.6 h8 M312 173.6 h8 M330 173.6 h8", "#fff", 1.2, 'opacity=".8"')}</g>` + r(286.4, 169, 65.2, 9.6, 2, "#7df0ff", 'opacity=".4" filter="url(#sb)"');
    if(vl >= 3) s += ln("M232 152 V176", "#7a84b0", 1.6) + p("M216 160 Q232 140 248 160Z", "#ff4d6a") + p("M227 160 Q231 145 232 143 Q233 145 237 160Z", "#fff") + p("M222 174 L240 170.4 L242 175 H224Z", "#fff") + ln("M225 175 V180 M240 175 V180", "#7a84b0", 1.4) + r(226, 171.6, 7, 2, .8, "#19e0ff");
    if(vl >= 4) s += [[186, 0], [250, .6], [356, 1.2], [156, 1.8]].map(([x, b]) => r(x - .8, 163, 1.6, 15, .8, "#3a2a1c") + `<path d="M${x} 163 q-2.4 -3.6 0 -6.6 q2.4 3 0 6.6Z" fill="#ffb04a">${an("opacity", "1;.6;1", .6, b)}</path>` + `<circle cx="${x}" cy="160" r="9" fill="#ffd76a" filter="url(#sb1)">${an("opacity", ".25;.7;.25", 1.6, b)}</circle>`).join("");
    cars.slice().reverse().forEach((id, i) => { const n = cars.length - 1 - i; s += K.sprite(id, "c" + n, n ? 70 : 6, n ? 126 : 132, 72); });
    return SC[key] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200">${s}</svg>`);
  }
  function sceneUrl(){
    const lv = homeLv(), tier = owns("villa") ? "villa" : owns("buyukev") ? "buyukev" : owns("ev") ? "ev" : "", cars = CARS.filter(owns).slice(0, 2);
    if(tier === "villa") return villaScene(cars);
    const key = [lv, tier, cars.join("+")].join("|"); if(SC[key]) return SC[key];
    const home = !!tier; let s = "";
    s += lg("sky", "#10154a,#3a2f8a,#b0568f,#ffa76a") + lg("gr", lv >= 1 ? "#4cc46a,#1c7040" : "#6e7a4e,#3f4a32") + lg("pv", "#3a4066,#23284a") + lg("pl", "#7df0ff,#1a8fe0") + lg("bk", "#b8603e,#70301e") + lg("gw", "#f4f6ff,#b9c3e6") + lg("rf2", "#ff8a5c,#c8402a") + `<filter id="sb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><filter id="sb1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2"/></filter>`;
    s += r(0, 0, 360, 200, 0, U("sky")) + c(292, 122, 44, "#ffd98a", 'opacity=".5" filter="url(#sb)"') + c(292, 122, 15, "#fff3c0");
    s += [[30, 20, 0], [84, 34, .7], [140, 14, 1.4], [200, 30, .4], [250, 12, 1.1], [330, 26, 1.8], [108, 58, 2.2], [20, 62, 1.5]].map(([x, y, b]) => tw(x, y, 3, b, "#fff")).join("");
    s += `<g opacity=".5">${at("translate", "0 0;40 0;0 0", 40)}${e(70, 46, 26, 6, "#fff")}${e(88, 42, 18, 6, "#fff")}${e(230, 62, 22, 5, "#fff")}</g>`;
    /* 13 Ara 2026 (kullanıcı: "kartın çizimini geliştir"): uzakta ikinci bina sırası, kayan yıldız, kaldırım, eve giden taş yol, posta kutusu, çalılar, çim öbekleri, pencere ışığının çime vuruşu */
    s += `<path d="M150 16 l16 6" stroke="#fff" stroke-width="1.2" stroke-linecap="round" opacity="0">${an("opacity", "0;0;.9;0;0", 9, 2)}${at("translate", "0 0;0 0;34 13;44 17;44 17", 9, 2)}</path>`;
    for(let i = 0; i < 11; i++){ const x = i*34 - 10, h = 46 + (i*53) % 30; s += r(x, 132 - h, 26, h + 14, 1, "#3b3a8c", 'opacity=".55"') + (i % 3 === 1 ? r(x + 11, 126 - h, 1.6, 8, 0, "#3b3a8c", 'opacity=".55"') + `<circle cx="${x + 11.8}" cy="${125 - h}" r="1.1" fill="#ff5a6a">${an("opacity", "1;.15;1", 2.2, i*.3)}</circle>` : ""); }
    for(let i = 0; i < 15; i++){ const x = i*25 - 6, h = 22 + (i*37) % 34; s += r(x, 136 - h, 21, h + 20, 1, i % 2 ? "#2a2a6a" : "#33307a");
      for(let j = 0; j < 3; j++) for(let k = 0; k < Math.floor(h/9); k++) if((i*7 + j*3 + k*5) % 3 === 0) s += `<rect x="${x + 3 + j*6}" y="${140 - h + k*9}" width="3" height="4" fill="#ffd76a" opacity=".75">${(i + j + k) % 4 === 0 ? an("opacity", ".75;.15;.75", 5, (i + k) % 5) : ""}</rect>`; }
    s += p("M0 146 Q50 120 120 140 T250 134 T360 142 V200 H0Z", "#232a6a") + p("M0 152 H360 V200 H0Z", home ? U("gr") : "#3d426a") + r(0, 181, 360, 3.4, 0, "#565c8e") + r(0, 183.6, 360, .9, 0, "#12183a", 'opacity=".5"')+ r(0, 184, 360, 16, 0, "#1c2042") + [10, 60, 110, 160, 210, 260, 310].map(x => r(x, 191, 24, 2, 1, "#ffd76a", 'opacity=".7"')).join("");
    if(home){
      /* 13 Ara 2026 (kullanıcı: "soldaki beton boşluk gitsin, ev yerde düzgün dursun"): araç ya da garaj yokken beton park yeri çizilmez, yerine bahçe;
         ev çimin üstüne oturur (tabanı eskiden çimin 7 birim üstünde, tepe şeridinde kalıyordu). */
      s += [[12, 158], [44, 172], [150, 160], [236, 176], [318, 163], [346, 176], [286, 180]].map(([x, y]) => ln(`M${x} ${y} l-1.6 -3.4 M${x + 1.6} ${y} v-4.4 M${x + 3.2} ${y} l1.6 -3.4`, lv >= 1 ? "#7fe08a" : "#8c9a62", .8, 'opacity=".8"')).join("");
      const drive = cars.length > 0 || lv >= 5;
      if(drive) s += p("M4 184 L30 154 H146 L128 184Z", U("pv"));
      else s += tree(58, 160, 1.25, "#4ed06a", "#2f9e52", .4) + e(104, 166, 13, 6.5, "#2f9e52") + e(96, 163.5, 8, 5.5, "#4ed06a") + e(112, 164, 7, 5, "#4ed06a") + e(22, 170, 10, 5, "#2f9e52") + e(17, 168, 6, 4.2, "#4ed06a")
        + [[98, 161.5, "#ff6fa0"], [109, 162.5, "#ffd76a"], [19, 166.5, "#fff"]].map(([x, y, f]) => c(x, y, 1.5, f)).join("");
      if(lv >= 2) s += tree(162, 156, 1.1, "#4ed06a", "#2f9e52", 0) + tree(340, 158, .9, "#ffb86a", "#f08a3a", .8);
      if(lv >= 5) s += r(20, 104, 116, 52, 2, U("gw")) + p("M12 108 L78 84 L144 108 L140 113 L78 91 L16 113Z", U("rf2")) + r(28, 118, 46, 38, 1.5, "#12183a") + r(82, 118, 46, 38, 1.5, "#12183a") + `<rect x="28" y="118" width="100" height="38" fill="#ffd76a" opacity=".22">${an("opacity", ".12;.3;.12", 4)}</rect>`;
      s += e(tier === "villa" ? 256 : 254, 161, tier === "villa" ? 84 : 70, 5, "#0b1030", 'opacity=".28"') + K.sprite(tier, "hs", tier === "villa" ? 168 : 176, tier === "villa" ? 47 : 59, tier === "villa" ? 176 : 156);
      { const dx = tier === "villa" ? 262 : tier === "buyukev" ? 232 : 254;   // kapının önünden kaldırıma taş yol
        s += e(dx, 162.5, 46, 4.5, "#ffd76a", 'opacity=".2" filter="url(#sb1)"') + [[0, 164, 6], [-1.5, 168.6, 6.6], [.8, 173.4, 7.2], [-1, 178.4, 7.8]].map(([o, y, w]) => e(dx + o, y, w, 1.9, "#c9cfe8") + e(dx + o - 1, y - .5, w*.55, .8, "#fff", 'opacity=".5"')).join("");
        if(tier === "ev") s += e(184, 160.5, 8, 4.6, "#2f9e52") + e(179, 159, 5, 3.8, "#4ed06a") + e(326, 161, 8.5, 4.8, "#2f9e52") + e(332, 159.4, 5.4, 4, "#4ed06a");
        s += r(141.2, 170, 1.6, 11, .6, "#3a2a1c") + r(137, 164.6, 10, 6.4, 2.6, "#e04a4a") + r(137, 168, 10, 3, .5, "#b83232") + r(146.6, 162.6, 1, 4.4, .4, "#ffd76a") + r(146.6, 162.6, 3, 1.8, .3, "#ffd76a"); }
      if(lv >= 2) s += [[190, "#ff6fa0"], [200, "#ffd76a"], [212, "#c9a8ff"], [286, "#ff6fa0"], [298, "#ffd76a"]].map(([x, f]) => c(x, 160, 2.6, f) + c(x, 160, 1, "#fff")).join("");
      if(lv >= 6 && tier !== "villa") s += r(262, 166, 90, 15, 7.5, "#fff") + r(265, 168.4, 84, 10.2, 5, U("pl")) + `<g>${at("translate", "0 0;6 0;0 0", 3)}${ln("M274 173 h8 M292 173 h8 M310 173 h8 M328 173 h8", "#fff", 1.2, 'opacity=".8"')}</g>` + r(265, 168.4, 84, 10.2, 5, "#7df0ff", 'opacity=".4" filter="url(#sb)"');
      if(lv >= 7) s += ln("M246 150 V178", "#7a84b0", 1.6) + p("M228 158 Q246 136 264 158Z", "#ff4d6a") + p("M240 158 Q244 142 246 140 Q248 142 252 158Z", "#fff") + p("M226 172 L244 169 L246 174 H228Z", "#fff") + ln("M229 174 V180 M244 174 V180", "#7a84b0", 1.4);
      if(lv >= 1) s += [150, 157, 164, 171, 178, 185, 192, 199, 206, 213, 220].map(x => p(`M${x} 170 L${x + 2.2} 167 L${x + 4.4} 170 V182 H${x}Z`, "#fff")).join("") + r(150, 173, 75, 1.6, .8, "#e3e8fb") + r(150, 178, 75, 1.6, .8, "#e3e8fb");
      if(lv >= 4){ const hx = lv >= 5 ? 78 : 118, hy = lv >= 5 ? 92 : 112;   // garaj varsa pota garajın alnında, yoksa direkte
        s += (lv >= 5 ? "" : r(hx - 1.3, hy + 8, 2.6, 46, 1, "#3a4266")) + r(hx - 8, hy, 16, 13, 1, "#fff") + r(hx - 3.4, hy + 4.6, 6.8, 5, .5, "none", 'stroke="#ff4d4d" stroke-width="1"') + e(hx, hy + 14.6, 5, 1.6, "none", 'stroke="#ff7a1a" stroke-width="1.6"') + ln(`M${hx - 4} ${hy + 15.6} l1.6 6 M${hx + 4} ${hy + 15.6} l-1.6 6 M${hx} ${hy + 16} v6`, "#fff", .7); }
      if(lv >= 3) s += [[166, 0], [232, .6], [300, 1.2], [352, 1.8]].map(([x, b]) => r(x - .8, 160, 1.6, 14, .8, "#12183a") + c(x, 159, 2.6, "#fff3b0") + `<circle cx="${x}" cy="159" r="9" fill="#ffd76a" filter="url(#sb1)">${an("opacity", ".25;.7;.25", 2.6, b)}</circle>`).join("");
      cars.slice().reverse().forEach((id, i) => { const n = cars.length - 1 - i; s += K.sprite(id, "c" + n, n ? 70 : 6, n ? 126 : 132, 72); });
    }
    return SC[key] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 200">${s}</svg>`);
  }

  /* ---------- SOKAK SAHNESİ (360×236, sıfırdan; 12 Aralık 2026) ----------
     Kullanıcı: "eski sokağı da sıfırdan tasarla; oyuna ilk başlangıçta o olacak, çok önemli, çok özenli ve detaylıca."
     Akşamüstü bir mahalle: bakkal, tuğla apartman (ışığı yanan balkonlu daire oyuncunun), berber, duvar potası ve sokak hayatı.
     Üç hali vardır (flatMode): home = içinde sen yaşıyorsun · moved = başkası oturuyor · museum = mahalleli daireyi müze yaptı. */
  function streetUrl(){
    const mode = flatMode(), key = "st2|" + mode + "|" + LANG; if(SC[key]) return SC[key];
    const F = 'font-family="Arial,Helvetica,sans-serif" font-weight="900"';
    const tx = (x, y, t, sz, fill, ex) => `<text x="${x}" y="${y}" ${F} font-size="${sz}" fill="${fill}" text-anchor="middle" ${ex || ""}>${t}</text>`;
    const glow = (x, y, rad, col, dur, beg, f) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" filter="url(#${f || "g1"})">${an("opacity", ".12;.34;.12", dur || 3, beg)}</circle>`;
    const CREAM = "#f1e3cf", SILL = "#d9c4a4";
    /* pencere: lit (perdeli, ışıklı) · dark · tv · plant · cat ; o.fb çiçeklik, o.sh panjur rengi, o.cur perde rengi, o.bars demir */
    const wnd = (x, y, w, h, kind, o) => { o = o || {}; const lit = kind !== "dark" && kind !== "tv"; let q = "";
      if(lit) q += `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" rx="2" fill="#ffc83d" filter="url(#g1)">${an("opacity", ".1;.28;.1", 3 + (x % 5)*.4, (x % 7)*.3)}</rect>`;
      if(o.sh) q += [x - 6, x + w + 1.5].map(sx => r(sx, y - 1, 4.5, h + 2, .5, o.sh) + ln(`M${sx + .8} ${y + 3} h2.9 M${sx + .8} ${y + 7} h2.9 M${sx + .8} ${y + 11} h2.9 M${sx + .8} ${y + 15} h2.9`, "#000", .5, 'opacity=".3"')).join("");
      q += r(x - 1.5, y - 1.5, w + 3, h + 3, 1, CREAM) + r(x, y, w, h, .5, kind === "dark" ? "#252b62" : kind === "tv" ? "#2a3a7a" : "#ffd98a");
      if(kind === "dark") q += p(`M${x} ${y + h} L${x + w*.7} ${y} H${x + w} L${x + w*.3} ${y + h}Z`, "#fff", 'opacity=".1"');
      if(kind === "tv") q += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#7df0ff" opacity=".2">${an("opacity", ".15;.5;.2;.6;.3;.15", 1.9)}</rect>`;
      if(lit) q += p(`M${x} ${y} H${x + w*.42} Q${x + w*.3} ${y + h*.6} ${x} ${y + h}Z`, o.cur || "#e86a5a", 'opacity=".92"') + p(`M${x + w} ${y} H${x + w*.58} Q${x + w*.7} ${y + h*.6} ${x + w} ${y + h}Z`, o.cur || "#e86a5a", 'opacity=".92"');
      if(kind === "plant") q += r(x + w/2 - 2.2, y + h - 4, 4.4, 4, .6, "#b0562e") + c(x + w/2 - 2, y + h - 6, 2.4, "#3db85a") + c(x + w/2 + 2, y + h - 6.6, 2.6, "#2f9e52") + c(x + w/2, y + h - 8.6, 2.4, "#4ed06a");
      if(kind === "cat") q += e(x + w/2, y + h - 2.6, 4, 2.8, "#2a1a14") + c(x + w/2 + 2.6, y + h - 6, 2.2, "#2a1a14") + p(`M${x + w/2 + 1} ${y + h - 7.4} l.6 -2.6 1.4 1.8z M${x + w/2 + 3} ${y + h - 7.8} l1.2 -2.2 .6 2.6z`, "#2a1a14") + `<path d="M${x + w/2 - 3.6} ${y + h - 2} q-3 -1 -2.4 -5" fill="none" stroke="#2a1a14" stroke-width="1.1" stroke-linecap="round">${at("rotate", `-8 ${x + w/2 - 3.6} ${y + h - 2};10 ${x + w/2 - 3.6} ${y + h - 2};-8 ${x + w/2 - 3.6} ${y + h - 2}`, 2.2)}</path>`;
      q += ln(`M${x + w/2} ${y} V${y + h} M${x} ${y + h*.42} H${x + w}`, CREAM, .9);
      if(o.bars) q += ln([0, 1, 2, 3, 4].map(i => `M${x + 1.5 + i*(w - 3)/4} ${y} V${y + h}`).join(" "), "#1a1d3a", .7);
      q += r(x - 3, y + h + 1.2, w + 6, 2.2, .8, SILL);
      if(o.fb) q += r(x - 2, y + h - 1.6, w + 4, 4, 1, "#7a4420") + [0, 1, 2, 3, 4].map(i => c(x - .5 + i*(w + 1)/4, y + h - 2.6, 1.9, ["#ff6fa0", "#ffd76a", "#ff4d6a", "#c9a8ff", "#ff9a1a"][i]) + c(x - .5 + i*(w + 1)/4, y + h - 2.6, .6, "#fff3b0")).join("") + [0, 1, 2, 3].map(i => c(x + 1.6 + i*(w + 1)/4, y + h - .6, 1.5, "#3db85a")).join("");
      return q; };
    const balcony = (x, y, w) => r(x - 2, y, w + 4, 2.8, 1, SILL) + r(x - 1, y + 2.8, w + 2, 1.6, 0, "#a8906c") + ln(`M${x - 1} ${y - 11} H${x + w + 1}`, "#1a1d3a", 1.4) + ln(Array.from({length:Math.floor(w/3.4) + 1}, (_, i) => `M${x + i*(w/Math.floor(w/3.4))} ${y - 11} V${y}`).join(" "), "#1a1d3a", .8) + ln(`M${x - 1} ${y - 5.5} H${x + w + 1}`, "#1a1d3a", .6);
    const person = (x, y, s, shirt, up, skin, hair) => { skin = skin || "#e9b88a";
      return ln(`M${x - 1.5*s} ${y} V${y - 5.4*s} M${x + 1.5*s} ${y} V${y - 5.4*s}`, "#2a2440", 1.7*s) + r(x - 3*s, y - 12.4*s, 6*s, 8*s, 2*s, shirt)
        + (up ? ln(`M${x - 2.6*s} ${y - 10.6*s} L${x - 3.6*s} ${y - 16.4*s} M${x + 2.6*s} ${y - 10.6*s} L${x + 3.6*s} ${y - 16.4*s}`, skin, 1.5*s) : ln(`M${x - 3*s} ${y - 10.4*s} L${x - 4.4*s} ${y - 5.6*s} M${x + 3*s} ${y - 10.4*s} L${x + 4.4*s} ${y - 5.6*s}`, skin, 1.5*s))
        + c(x, y - 15*s, 2.8*s, skin) + p(`M${x - 2.9*s} ${y - 15.2*s} a${2.9*s} ${2.9*s} 0 0 1 ${5.8*s} 0Z`, hair || "#2a1a10"); };
    const cloth = (x, y, d, beg) => `<g>${at("rotate", `-5 ${x} ${y};5 ${x} ${y};-5 ${x} ${y}`, 2.6, beg)}${d}</g>`;
    let s = "";
    /* tanımlar */
    s += lg("sky", "#0e1346,#2f2c86,#8d4c93,#e8798a,#ffb070") + lg("bk", "#c06a44,#8a3c26,#6e2c1c") + lg("tl2", "#7895a6,#4a6478,#3a4f66") + lg("oc", "#e0b672,#b98a48,#916a34") + lg("cn", "#9499ba,#666b92") + lg("rd", "#262a50,#14172f") + lg("pvm", "#585d8c,#42476f")
      + lg("cone", "#ffe08a,#ffe08a00") + lg("rfT", "#d8603a,#9c3a20") + lg("gold", "#fff3b0,#ffc83d,#a86a0a")
      + `<filter id="g0" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter><filter id="g1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="2.2"/></filter><filter id="g2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1"/></filter>`
      + `<pattern id="brk" width="12" height="6" patternUnits="userSpaceOnUse"><path d="M0 .3H12M0 3.3H12M3 .3V3.3M9 3.3V6" stroke="#4a1c10" stroke-width=".5" opacity=".42" fill="none"/></pattern>`
      + `<pattern id="tile" width="13" height="10" patternUnits="userSpaceOnUse"><path d="M0 .3H13M.3 0V10" stroke="#262b52" stroke-width=".6" opacity=".55" fill="none"/></pattern>`
      + `<pattern id="rft" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 Q3 2 6 5" stroke="#6a2412" stroke-width=".6" opacity=".6" fill="none"/></pattern>`
      + `<clipPath id="bpole"><rect x="295" y="158" width="5.6" height="18" rx="2.6"/></clipPath>`;
    /* gökyüzü */
    s += r(0, 0, 360, 236, 0, U("sky")) + c(316, 150, 60, "#ffd08a", 'opacity=".3" filter="url(#g0)"') + c(316, 152, 17, "#fff0c0");
    s += [[18, 16, 0], [52, 34, .8], [96, 12, 1.5], [128, 30, .3], [170, 8, 1.1], [226, 22, 1.9], [262, 10, .6], [300, 30, 1.4], [340, 14, 2.2], [76, 56, 1.7], [286, 54, 2.6]].map(([x, y, b]) => tw(x, y, 2.6, b, "#fff")).join("");
    s += `<g opacity=".4">${at("translate", "0 0;46 0;0 0", 46)}${e(60, 44, 30, 5.4, "#ffc0d0")}${e(82, 40, 20, 5.4, "#ffc0d0")}${e(250, 62, 26, 4.6, "#ffc0d0")}${e(268, 58, 15, 4.4, "#ffc0d0")}</g>`;
    s += `<g>${at("translate", "-60 0;420 -26", 30)}${ln("M0 70 q3 -3 6 0 q3 -3 6 0 M16 62 q3 -3 6 0 q3 -3 6 0 M30 72 q3 -3 6 0 q3 -3 6 0 M-14 78 q3 -3 6 0 q3 -3 6 0", "#1a1d4a", 1)}</g>`;
    /* uzak şehir, cami silueti */
    for(let i = 0; i < 16; i++){ const x = i*24 - 8, h = 26 + (i*41) % 40 + (i < 4 ? 46 + (i*17) % 22 : 0); s += r(x, 172 - h, 20, h + 16, 1, i % 2 ? "#2b2a6c" : "#35327e") + (i < 4 && i % 2 ? r(x + 8, 166 - h, 4, 6, 0, "#2b2a6c") : "");
      for(let j = 0; j < 3; j++) for(let k = 0; k < Math.floor(h/9); k++) if((i*7 + j*3 + k*5) % 3 === 0) s += `<rect x="${x + 3 + j*5.6}" y="${176 - h + k*9}" width="2.8" height="3.8" fill="#ffd76a" opacity=".7">${(i + j + k) % 4 === 0 ? an("opacity", ".7;.12;.7", 5, (i + k) % 5) : ""}</rect>`; }
    s += p("M306 92 a9 9 0 0 1 18 0Z", "#28276c") + r(304, 92, 22, 40, 0, "#28276c") + r(298.6, 62, 2.8, 70, 0, "#28276c") + p("M298 62 L300 50 L302 62Z", "#28276c") + r(297.8, 74, 4.4, 1.6, 0, "#28276c") + c(315, 88, 1, "#ffd76a") + ln("M315 83 v-4", "#28276c", .8);
    /* arkadaki ağaç (duvarın arkası) */
    s += `<g>${at("rotate", "-1.5 334 150;1.5 334 150;-1.5 334 150", 5)}${c(318, 116, 17, "#2a6a4c")}${c(346, 112, 19, "#2f7a54")}${c(332, 98, 19, "#3a8c5e")}${c(322, 104, 8, "#57b072", 'opacity=".6"')}${c(350, 100, 7, "#57b072", 'opacity=".5"')}</g>`;

    /* ===== A · BAKKAL (4–92) ===== */
    s += r(4, 96, 88, 92, 1, U("tl2")) + r(4, 96, 5, 92, 0, "#000", 'opacity=".12"') + r(2, 91, 92, 6.4, 1, "#2c4054") + r(2, 97.4, 92, 1.6, 0, "#1c2c3c", 'opacity=".6"');
    s += r(13, 78, 9, 14, 1, "#7a4a36") + r(11.6, 76, 11.8, 3, 1, "#4a2a20") + [0, 1.3, 2.6].map(b => `<circle cx="17.5" cy="72" r="3.4" fill="#d6d2f0" opacity="0">${an("opacity", "0;.45;0", 4, b)}${an("cy", "72;52", 4, b)}${an("cx", "17.5;24", 4, b)}</circle>`).join("");
    s += ln("M72 91 V84", "#1a1d3a", 1.4) + e(70, 82, 7.4, 4.6, "#dfe4f8", 'transform="rotate(-28 70 82)"') + e(70, 82, 5, 2.8, "#aab3d8", 'transform="rotate(-28 70 82)"') + ln("M70 82 L75.6 78", "#1a1d3a", 1) + c(75.8, 77.8, 1.1, "#ff4d6a");
    s += wnd(16, 104, 14, 18, "lit", {cur:"#e86a5a", fb:1}) + wnd(43, 104, 14, 18, "dark", {sh:"#2f6b58"}) + wnd(70, 104, 14, 18, "tv");
    s += r(7, 128, 82, 13, 2, "#17493a") + r(8.4, 129.4, 79.2, 10.2, 1.4, "none", 'stroke="#ffe08a" stroke-width=".7" opacity=".8"') + tx(48, 137.6, T("ANADOLU BÜFE", "ANADOLU KIOSK"), 7, "#ffe08a", 'letter-spacing=".9"');
    s += [24, 72].map((x, i) => ln(`M${x} 128 q0 -6 5 -6`, "#1a1d3a", 1) + p(`M${x + 3} 122.6 h5 l1.6 2.6 h-8.2z`, "#1a1d3a") + glow(x + 5.6, 127, 5, "#ffe08a", 3, i)).join("");
    s += p("M6 141 H90 L95 153 H1Z", "#d43a3a") + [0, 1, 2, 3, 4, 5, 6].map(i => { const a = 6 + i*12 + 6, b = a + 6, a2 = 1 + i*13.43 + 6.7, b2 = a2 + 6.7; return p(`M${a} 141 H${b} L${b2} 153 H${a2}Z`, "#fff"); }).join("")
      + Array.from({length:14}, (_, i) => c(4.4 + i*6.72, 153, 3.36, i % 2 ? "#fff" : "#d43a3a")).join("") + r(1, 152.4, 94, 1, 0, "#000", 'opacity=".18"') + p("M6 141 H90 L91 143.4 H5Z", "#000", 'opacity=".14"');
    s += `<rect x="6" y="154" width="54" height="30" fill="#ffd76a" filter="url(#g1)">${an("opacity", ".14;.26;.14", 4)}</rect>` + r(9, 157, 48, 26, 1, "#17493a") + r(11, 159, 44, 22, .6, "#ffe9a6")
      + ln("M11 166.4 H55 M11 173.8 H55", "#b98a48", 1) + [[13, "#e03131"], [17.6, "#ffb020"], [22.2, "#2b8fe0"], [26.8, "#3db85a"], [31.4, "#e03131"], [36, "#ff7ab0"], [40.6, "#ffb020"], [45.2, "#7b5cff"], [49.8, "#3db85a"]].map(([x, f], i) => r(x, 161 + (i % 2)*.6, 3.2, 5.2 - (i % 2)*.6, .6, f)).join("")
      + [[13, "#ffb020"], [18.4, "#fff"], [23.8, "#e03131"], [29.2, "#2b8fe0"], [34.6, "#fff"], [40, "#3db85a"], [45.4, "#ffb020"], [50.2, "#e03131"]].map(([x, f]) => r(x, 168, 3.8, 5.6, 1, f) + r(x + .7, 169.6, 2.4, 1.4, 0, "#000", 'opacity=".25"')).join("")
      + [14, 21, 28, 35, 42, 49].map((x, i) => c(x + 1.6, 177.6, 2.2, ["#ff9a1a", "#e03131", "#ffd76a", "#5fd36e", "#ff9a1a", "#e03131"][i])).join("") + p("M11 181 L24 159 H31 L18 181Z", "#fff", 'opacity=".22"') + ln("M33 159 V181", "#17493a", 1.2);
    s += r(62, 156, 24, 32, 1, "#17493a") + r(64.6, 158.6, 18.8, 15, .6, "#ffe9a6") + p("M64.6 173.6 L72 158.6 H76 L68.6 173.6Z", "#fff", 'opacity=".25"') + r(64.6, 176, 18.8, 10, .6, "#123c30") + c(81.6, 178, 1, "#ffe08a")
      + r(66, 161, 16, 6.4, 1.4, "#0b0e20") + `<g>${an("opacity", "1;1;.25;1;1;1;.4;1", 3.4)}${tx(74, 166.2, T("AÇIK", "OPEN"), 4.8, "#2ee59d")}</g>` + r(60, 187, 28, 2, .6, "#c9b494");
    s += [8, 25, 42].map((x, i) => r(x, 179.4, 15.4, 9, .8, "#b07a3e") + ln(`M${x} 182.4 h15.4 M${x} 185.4 h15.4 M${x + 5} 179.4 v9 M${x + 10.4} 179.4 v9`, "#7a4a20", .6)
      + [0, 1, 2, 3].map(j => c(x + 2.4 + j*3.6, 178.6, 2.1, [["#ff9a1a", "#ffb84a"], ["#e03131", "#ff5a5a"], ["#5fd36e", "#8ae08a"]][i][j % 2])).join("") + [0, 1, 2].map(j => c(x + 4.2 + j*3.6, 176.6, 2, [["#ffb84a", "#ff9a1a"], ["#ff5a5a", "#e03131"], ["#8ae08a", "#5fd36e"]][i][j % 2])).join("")
      + r(x + 10, 173.4, 5.4, 3.6, .6, "#fff") + ln(`M${x + 11} 175.2 h3.4`, "#e03131", .7)).join("");
    /* ara sokak: çöp kovası, yağmur borusu */
    s += r(92, 120, 16, 68, 0, "#141640", 'opacity=".55"') + r(95, 174, 9.6, 14, 1.2, "#3a6a5a") + r(94, 172.4, 11.6, 2.6, 1, "#2a4f44") + ln("M97.4 177 V186 M100 177 V186 M102.6 177 V186", "#2a4f44", .7) + e(107, 186.6, 3.4, 2.6, "#23263f");

    /* ===== B · TUĞLA APARTMAN (108–236) ===== */
    s += r(108, 44, 128, 144, 1, U("bk")) + r(108, 44, 128, 144, 1, "url(#brk)") + r(108, 44, 6, 144, 0, "#000", 'opacity=".14"') + p("M236 44 V188 H226 V44Z", "#fff", 'opacity=".05"');
    s += r(104.6, 39, 134.8, 7.6, 1, CREAM) + r(107, 46.6, 130, 2.4, 0, "#c9b494") + Array.from({length:21}, (_, i) => r(109 + i*6.1, 49, 3.2, 2.2, 0, "#c9b494")).join("") + [78, 108, 138].map(y => r(108, y, 128, 1.4, 0, "#5a2414", 'opacity=".35"')).join("");
    /* çatı: su deposu, anten, güvercinler, çatı kapısı, güneş enerjisi */
    s += ln("M199 39 V30 M215 39 V30 M199 34 L215 30 M215 34 L199 30", "#2a2440", 1.2) + r(196, 12, 22, 19, 2, "#8a5a3a") + ln("M196 17.6 H218 M196 25 H218", "#5a3420", 1) + p("M194 12 L207 4 L220 12Z", "#5a3420") + ln("M200 14 V29", "#fff", .8, 'opacity=".25"');
    s += ln("M128 39 V14 M122 18 H134 M124 23 H132 M126 28 H130", "#1a1d3a", 1) + c(128, 13, 1.3, "#ff3b5c") + glow(128, 13, 3, "#ff3b5c", 1.6, 0, "g2");
    s += r(164, 26, 15, 13, 1, "#7a4a36") + r(162.6, 24, 17.8, 3, 1, "#4a2a20") + r(168, 30, 6, 9, .6, "#2a1a14");
    s += p("M140 39 L158 31 V39Z", "#1f3a6a") + ln("M144 37.4 L156 32.2 M148 38.6 L158 34", "#7dc0ff", .6, 'opacity=".7"') + r(143, 27, 14, 5, 2.5, "#dfe4f8") + ln("M144 31 V39", "#2a2440", .9);
    s += [[178, 0], [186, .7]].map(([x, b]) => `<g>${at("translate", "0 0;0 -.9;0 0", 1.1, b)}${e(x, 36.4, 3.2, 2.2, "#b9c3e6")}${c(x + 2.6, 34.4, 1.5, "#cfd6f0")}${p(`M${x + 3.9} 34.4 l1.6 .4 -1.6 .5z`, "#ffb020")}${ln(`M${x - .6} 38.4 v1.2 M${x + .8} 38.4 v1.2`, "#ff7a5c", .5)}</g>`).join("");
    /* merdiven boşluğu pencereleri */
    s += [58, 88, 118].map((y, i) => r(167, y - 1.5, 10, 17, 1, CREAM) + r(168.5, y, 7, 14, .5, i === 1 ? "#ffd98a" : "#39407e") + ln(`M168.5 ${y + 7} h7`, CREAM, .8) + (i === 1 ? glow(172, y + 7, 6, "#ffc83d", 3.6, .5) : "")).join("");
    /* 4. kat */
    s += wnd(116, 56, 16, 20, "dark", {sh:"#2f6b58"}) + wnd(142, 56, 16, 20, "lit", {cur:"#5aa8ff", fb:1}) + wnd(186, 56, 16, 20, "tv") + wnd(212, 56, 16, 20, "cat", {cur:"#ffb04a"});
    /* 3. kat: sol pencereler, sağda çamaşırlı balkon */
    s += wnd(116, 86, 16, 20, "plant", {cur:"#7be08a"}) + wnd(142, 86, 16, 20, "dark");
    s += r(187.5, 82.5, 15, 25, 1, CREAM) + r(189, 84, 12, 22, .5, "#ffd98a") + p("M189 84 h5 q-1.6 12 -5 22z", "#c9a8ff", 'opacity=".9"') + ln("M195 84 V106", CREAM, .8) + glow(195, 95, 9, "#ffc83d", 3.4, 1) + wnd(212, 86, 16, 20, "dark");
    s += ln("M185 91 Q207 95 231 91", "#f1e3cf", .6) + cloth(192, 92, p("M188.6 92 h7 l1.6 2.4 -1.6 1.4 v6.4 h-7 v-6.4 l-1.6 -1.4z", "#fff") + tx(192.1, 100.6, "7", 4.6, "#e8261c"), 0)
      + cloth(204, 93.4, r(200.6, 93.4, 7, 9.6, .8, "#5aa8ff") + ln("M200.6 96.4 h7 M200.6 99.4 h7", "#fff", .7), .5) + cloth(214.6, 93, p("M212.6 93 h4 v7.4 q0 1.6 2.4 1.6 v1.6 h-4.4 q-2 0 -2 -2.4z", "#ff4d6a"), 1) + cloth(223, 92.2, p("M220.6 92.2 h4.8 l-.6 9 h-3.6z", "#ffd76a"), 1.4)
      + [189, 196, 201, 208, 213, 217, 221, 226].map(x => r(x - .5, 91, 1, 2.4, .3, "#c98a4b")).join("") + balcony(184, 106, 46) + r(186, 100.6, 5, 5.4, .8, "#b0562e") + c(188.5, 99, 3, "#3db85a") + c(187, 97.4, 1.2, "#ff6fa0") + c(190, 97.8, 1.2, "#ffd76a");
    /* 2. kat: solda pencereler, sağda OYUNCUNUN DAİRESİ */
    s += wnd(116, 116, 16, 20, "lit", {cur:"#7be08a"}) + wnd(142, 116, 16, 20, "dark", {fb:1});
    s += `<rect x="180" y="106" width="54" height="36" rx="6" fill="${mode === "moved" ? "#ffc83d" : "#ffd76a"}" filter="url(#g1)">${an("opacity", mode === "moved" ? ".12;.24;.12" : ".22;.48;.22", 2.6)}</rect>` + r(184.5, 110.5, 45, 27, 1, CREAM) + r(186, 112, 42, 24, .5, mode === "moved" ? "#ffd98a" : "#ffe9a6");
    if(mode === "home"){
      s += r(188, 114, 9, 11, .6, "#12183a") + c(192.5, 118.6, 2.6, "#ff8a1f") + ln("M190 118.6 h5 M192.5 116 v5.2", "#7a2e00", .4) + r(189.4, 122.4, 6.2, 1, 0, "#ffc83d") + r(215, 114.6, 11, 1.2, 0, "#8a5a2b") + r(216, 110.8, 2.4, 3.8, .4, "#e03131") + r(219, 111.6, 2, 3, .4, "#2b8fe0") + c(223.6, 112.8, 1.8, "#ffc83d")
        + p("M199.4 136 q0 -7.6 5.6 -7.6 q5.6 0 5.6 7.6z", "#2b6bff") + tx(205, 135, "7", 4.6, "#fff") + c(205, 124.6, 3.6, "#e9b88a") + p("M201.3 124.2 a3.7 3.7 0 0 1 7.4 0 q-3.7 -1.6 -7.4 0z", "#2a1a10") + ln("M209.6 131 L213.4 121.6", "#e9b88a", 1.5)
        + `<g>${at("translate", "0 0;0 -1.6;0 0", 1.2)}<g>${at("rotate", "0 213.8 117.6;360 213.8 117.6", 1.4)}${c(213.8, 117.6, 3.2, "#ff8a1f")}${ln("M210.6 117.6 h6.4 M213.8 114.4 v6.4", "#7a2e00", .5)}</g></g>`;
    } else if(mode === "moved"){
      s += p("M186 112 h15 q-3 14 -15 24z", "#3aa0a0", 'opacity=".95"') + p("M228 112 h-15 q3 14 15 24z", "#3aa0a0", 'opacity=".95"') + r(203.6, 128, 6.8, 8, 1, "#b0562e") + c(205, 124.6, 3.4, "#3db85a") + c(209, 125.4, 3, "#2f9e52") + c(207, 121.6, 3, "#4ed06a");
    } else {
      s += `<path d="M207 106 L190 136 H224Z" fill="#fff6c0" opacity=".3">${an("opacity", ".2;.45;.2", 2.4)}</path>` + r(196, 113.4, 22, 21, 1, U("gold")) + r(198, 115.4, 18, 17, .5, "#12183a") + p("M202 118 h3 q2 2 4 0 h3 l3 2.4 -1.8 2.4 -1.2 -1 v8.6 h-9 v-8.6 l-1.2 1 -1.8 -2.4z", "#fff") + tx(207, 129, "7", 6, "#2b6bff")
        + r(188, 118, 6, 10, .6, U("gold")) + c(191, 121.4, 1.8, "#12183a") + r(220, 118, 6, 10, .6, U("gold")) + star5(223, 122.6, 2.6, "#12183a");
    }
    s += ln("M207 112 V136", CREAM, mode === "museum" ? 0 : .9) + balcony(184, 136, 46);
    if(mode === "home") s += r(222.6, 120.4, 7.6, 6, .6, "#fff") + r(224.6, 122.2, 3.6, 2.6, .3, "none", 'stroke="#ff4d4d" stroke-width=".6"') + e(226.4, 127.6, 2.8, .9, "none", 'stroke="#ff7a1a" stroke-width="1"') + ln("M224.4 128 l.8 3 M228.4 128 l-.8 3 M226.4 128.4 v2.8", "#fff", .5) + ln("M229 126 V136", "#1a1d3a", 1)
      + p("M186.6 135.4 q0 -2.6 2.6 -2.6 h1.6 l1.2 1.4 h2.4 q1.4 0 1.4 1.2z", "#fff") + ln("M186.6 135.8 h9.2", "#e03131", .8) + `<rect x="183.4" y="109.4" width="47.2" height="29.2" rx="1.6" fill="none" stroke="#ffe08a" stroke-width="1.2">${an("opacity", "1;.25;1", 1.8)}</rect>`;
    if(mode === "museum") s += p("M192 138.8 H222 V158 L207 152.6 L192 158Z", "#b8261c") + r(192, 138.8, 30, 2, 0, U("gold")) + tx(207, 148.6, T("MÜZE", "MUSEUM"), LANG === "en" ? 4.4 : 6, "#ffe08a");
    /* zemin kat: kapı, pencereler */
    s += r(108, 181, 128, 7, 0, "#4a1c10", 'opacity=".55"') + wnd(117, 156, 16, 18, "dark", {bars:1}) + wnd(140, 156, 16, 18, "lit", {cur:"#ffb04a", bars:1}) + (mode === "museum" ? "" : wnd(190, 156, 16, 18, "lit", {cur:"#e86a5a"})) + wnd(214, 156, 14, 18, "dark", {bars:1});
    s += p("M160 188 V161 Q160 149 172 149 Q184 149 184 161 V188Z", CREAM) + p("M162.4 188 V161.4 Q162.4 151.4 172 151.4 Q181.6 151.4 181.6 161.4 V188Z", "#3a2418") + p("M164.4 161 Q164.4 153.6 172 153.6 Q179.6 153.6 179.6 161Z", "#ffd98a") + ln("M172 153.6 V161 M166.4 156 L172 161 L177.6 156", "#3a2418", .8)
      + r(164.4, 163.4, 6.6, 10.4, .6, "#4e3020") + r(173, 163.4, 6.6, 10.4, .6, "#4e3020") + r(164.4, 175.6, 6.6, 10.6, .6, "#4e3020") + r(173, 175.6, 6.6, 10.6, .6, "#4e3020") + c(171, 176, .9, "#ffc83d") + ln("M172 161.6 V188", "#2a1a10", .8)
      + c(172, 146, 2, "#fff3b0") + glow(172, 147, 7, "#ffd76a", 3, .4) + r(169.4, 143, 5.2, 2, .6, "#1a1d3a") + r(157, 187.4, 30, 2.4, .6, "#c9b494") + r(155, 189.6, 34, 2.4, .6, "#b09a7a")
      + r(186.4, 159, 7.6, 5.6, 1, "#2b6bff") + tx(190.2, 163.4, "7", 4.6, "#fff") + r(151.6, 164, 6, 8.4, .8, "#c8402a") + r(152.6, 166, 4, .9, 0, "#5a1408") + r(187.6, 167.4, 3, 6, .5, "#2a2440") + c(189.1, 169, .6, "#2ee59d");
    s += r(152.6, 181.4, 5.4, 6.2, .8, "#b0562e") + c(155.3, 179.4, 3.2, "#3db85a") + c(154, 177.4, 1.3, "#ff6fa0") + c(156.8, 177.8, 1.3, "#ff6fa0") + r(186.6, 181.4, 5.4, 6.2, .8, "#b0562e") + c(189.3, 179.4, 3.2, "#2f9e52") + c(188, 177.4, 1.3, "#ffd76a") + c(190.6, 177.8, 1.3, "#ffd76a");
    if(mode === "museum") s += r(190, 158, 16, 12, 1, U("gold")) + r(191.2, 159.2, 13.6, 9.6, .6, "#12183a") + star5(198, 164.2, 3.4, U("gold")) + ln("M193.4 172 h9.2 M194.6 174 h6.8", "#ffe08a", .7);
    /* sarmaşık ve yağmur borusu */
    s += ln("M110 188 Q107 160 111 140 Q114 126 110 112", "#2f7a48", 1.4) + [[110, 182], [108, 172], [111, 163], [108.4, 153], [111.6, 144], [113, 134], [110.6, 124], [111.6, 115], [114.6, 150], [106.6, 141]].map(([x, y], i) => c(x, y, 2.6 - (i % 3)*.4, i % 2 ? "#3db85a" : "#2f9e52")).join("")
      + ln("M234 47 V188", "#4a2418", 2.2) + [70, 110, 150].map(y => r(232.4, y, 3.2, 1.6, 0, "#2a120a")).join("");

    /* ===== C · BERBER (240–300) ===== */
    s += r(240, 74, 60, 114, 1, U("oc")) + r(240, 74, 4, 114, 0, "#000", 'opacity=".12"') + p("M236 75 L270 56 L304 75Z", U("rfT")) + p("M236 75 L270 56 L304 75Z", "url(#rft)") + r(236, 74, 68, 3, 1, "#7a2c16") + r(282, 56, 7, 12, 1, "#7a4a36") + r(280.8, 54.4, 9.4, 2.6, 1, "#4a2a20");
    s += wnd(249, 84, 14, 18, "lit", {cur:"#7b5cff"}) + wnd(277, 84, 14, 18, "dark", {fb:1, sh:"#8a4a2a"});
    s += r(250.5, 110.5, 14, 23.6, 1, CREAM) + r(252, 112, 11, 20.6, .5, "#ffd98a") + p("M252 112 h4.6 q-1.4 11 -4.6 20.6z", "#ff9ac2", 'opacity=".9"') + ln("M257.5 112 V132.6", CREAM, .8) + glow(257, 122, 8, "#ffc83d", 3.2, 1.6) + wnd(277, 113, 14, 18, "plant", {cur:"#5aa8ff"}) + balcony(246, 133, 48)
      + r(268, 127.4, 5, 5.6, .8, "#b0562e") + c(270.5, 125.4, 3, "#3db85a") + c(269.4, 123.4, 1.2, "#ff4d6a") + c(272, 124, 1.2, "#ff4d6a");
    s += r(243, 141.4, 54, 11.6, 2, "#12183a") + r(244.2, 142.6, 51.6, 9.2, 1.4, "none", 'stroke="#7df0ff" stroke-width=".7" opacity=".8"') + `<g>${an("opacity", "1;1;1;.5;1", 4)}${tx(270, 150.4, T("BERBER", "BARBER"), 7.6, "#eaffff", 'letter-spacing="1.2"')}</g>` + glow(270, 147, 14, "#7df0ff", 4, 0, "g1").replace('".12;.34;.12"', '".1;.25;.1"');
    s += `<rect x="243" y="153" width="38" height="32" fill="#ffe9c0" filter="url(#g1)">${an("opacity", ".12;.22;.12", 3.6)}</rect>` + r(245, 156, 31, 26, 1, "#12183a") + r(246.6, 157.6, 27.8, 22.8, .6, "#fff0d0") + r(249, 159.6, 9, 12, 1, "#cfeeff") + r(249, 159.6, 9, 12, 1, "none", 'stroke="#b98a48" stroke-width=".8"')
      + r(261, 168, 8.4, 4.4, 1.4, "#c8402a") + r(266.4, 161.6, 3.2, 8, 1.2, "#c8402a") + r(264.2, 172.4, 2, 5, 0, "#8f9bc8") + r(260.6, 177, 9.2, 1.8, .8, "#8f9bc8") + ln("M259.6 166.6 h4", "#8f9bc8", 1.2) + p("M246.6 180.4 L258 157.6 H263 L251.6 180.4Z", "#fff", 'opacity=".2"');
    s += r(279.6, 155, 13.4, 33, 1, "#2b4a8a") + r(281.4, 157, 9.8, 15, .6, "#fff0d0") + p("M281.4 172 L287 157 H289.4 L283.8 172Z", "#fff", 'opacity=".28"') + r(281.4, 174.4, 9.8, 11.6, .6, "#223c72") + c(290, 175, .9, "#ffe08a") + r(278, 187.6, 17, 2, .6, "#c9b494");
    s += r(294.2, 154.6, 7.2, 3.6, 1.2, "#c9cde6") + r(294.2, 175.8, 7.2, 3.6, 1.2, "#c9cde6") + r(295, 158, 5.6, 18, 2.6, "#fff") + `<g clip-path="url(#bpole)"><g>${at("translate", "0 0;0 -9", .9)}${[0, 1, 2, 3, 4, 5].map(i => p(`M294 ${160 + i*4.5} l8 -4 v2.2 l-8 4z`, i % 2 ? "#2b6bff" : "#e03131")).join("")}</g></g>` + r(295, 158, 2, 18, 1, "#fff", 'opacity=".35"') + c(297.8, 153.4, 1.9, "#fff3b0") + glow(297.8, 153.4, 4.6, "#fff3b0", 2);

    /* ===== D · KAFE BİNASI (304–360) =====
       12 Ara 2026 (kullanıcı: "evimin sokağında basket sahası olmasın, bir bina daha yapalım oraya"): duvar, duvar resmi ve pota kaldırıldı;
       yerine üç katlı bir apartman: üstte iki kat daire, altta neon tabelalı kafe. */
    s += r(304, 96, 56, 92, 1, "#3f6f8f") + r(304, 96, 4, 92, 0, "#000", 'opacity=".14"') + r(304, 96, 56, 92, 1, "#fff", 'opacity=".04"') + r(302, 92.6, 58, 4.4, 1, "#c9cde6") + r(302, 96.4, 58, 1.2, 0, "#000", 'opacity=".2"')
      + r(340, 80, 12, 12.6, 1.4, "#5a6088") + r(338.6, 78.4, 14.8, 2.6, 1, "#3a3f6a") + ln("M343 92.6 V88 M349 92.6 V88", "#2a2f5a", 1) + ln("M304 126.4 H360 M304 152 H360", "#2c5068", .8);
    s += wnd(311, 104, 14, 18, "lit", {cur:"#ff9ac2"}) + wnd(337, 104, 14, 18, "tv") + wnd(311, 130, 14, 18, "plant", {cur:"#ffb04a"}) + wnd(337, 130, 14, 18, "lit", {cur:"#7be08a", fb:1});
    s += glow(332, 159, 11, "#ff8ad0", 4.4, .6, "g1").replace('".12;.34;.12"', '".06;.16;.06"') + r(307, 153.6, 50, 10.4, 2, "#12183a") + r(308.2, 154.8, 47.6, 8, 1.4, "none", 'stroke="#ff8ad0" stroke-width=".7" opacity=".85"') + `<g>${an("opacity", "1;1;.55;1;1", 5)}${tx(332, 161.8, T("KAFE", "CAFE"), 7.6, "#ffe6f6", 'letter-spacing="1.6"')}</g>`;
    s += [0, 1, 2, 3, 4, 5, 6].map(i => p(`M${306 + i*7.4} 164.6 h7.4 v3.4 q-3.7 3 -7.4 0z`, i % 2 ? "#fff3e0" : "#e8507a")).join("");
    s += `<rect x="307" y="168" width="28" height="19" fill="#ffe9c0" filter="url(#g1)">${an("opacity", ".12;.22;.12", 3.2)}</rect>` + r(308, 169.6, 26, 17, 1, "#12183a") + r(309.4, 171, 23.2, 14.2, .6, "#fff0d0") + p("M309.4 185.2 L317 171 H321 L313.4 185.2Z", "#fff", 'opacity=".22"')
      + r(312, 179.6, 7, 1.2, .5, "#8a5a2b") + r(314.8, 180.8, 1.2, 4.4, 0, "#8a5a2b") + p("M323 176.4 h4 l-.5 4.4 h-3z", "#c8401a") + c(325, 175.4, 1.6, "#fff", 'opacity=".5"') + r(321.6, 181, 7, 1, .4, "#8a5a2b");
    s += r(339, 168.6, 15, 19.4, 1, "#7a2c16") + r(340.8, 170.4, 11.4, 9.6, .6, "#fff0d0") + p("M340.8 180 L346 170.4 H348.4 L343.2 180Z", "#fff", 'opacity=".28"') + r(340.8, 181.6, 11.4, 5.4, .6, "#5f2010") + c(351.4, 182, .9, "#ffe08a") + r(337.6, 187.6, 18, 1.6, .6, "#c9b494");
    /* ışık zinciri */
    { const P0 = [236, 126], P1 = [272, 140], P2 = [305, 101]; let d = ""; const cols = ["#ffd76a", "#ff6fa0", "#7df0ff", "#7be08a", "#ffb04a"];
      for(let i = 1; i <= 7; i++){ const t = i/8, x = (1 - t)*(1 - t)*P0[0] + 2*(1 - t)*t*P1[0] + t*t*P2[0], y = (1 - t)*(1 - t)*P0[1] + 2*(1 - t)*t*P1[1] + t*t*P2[1], cl = cols[i % 5];
        d += `<circle cx="${x.toFixed(1)}" cy="${(y + 2.2).toFixed(1)}" r="3.2" fill="${cl}" filter="url(#g1)">${an("opacity", ".08;.36;.08", 1.8 + (i % 3)*.5, i*.23)}</circle>` + c(x.toFixed(1), (y + 2.2).toFixed(1), 1.5, cl) + c((x - .4).toFixed(1), (y + 1.8).toFixed(1), .5, "#fff"); }
      s += ln("M236 126 Q272 140 305 101", "#1a1d3a", .7) + d; }

    /* ===== KALDIRIM, YOL ===== */
    s += r(0, 188, 360, 19, 0, U("pvm")) + r(0, 188, 360, 19, 0, "url(#tile)") + r(0, 188, 360, 1.6, 0, "#000", 'opacity=".25"') + r(0, 206.4, 360, 3.2, 0, "#8a8fb8") + r(0, 209.6, 360, 26.4, 0, U("rd"));
    s += e(34, 196, 30, 6, "#ffd76a", 'opacity=".14" filter="url(#g1)"') + e(74, 196, 12, 5, "#ffd76a", 'opacity=".1" filter="url(#g1)"') + e(172, 197, 16, 5, "#ffd76a", 'opacity=".1" filter="url(#g1)"') + e(264, 196, 26, 6, "#ffe9c0", 'opacity=".12" filter="url(#g1)"');
    s += [0, 1, 2, 3, 4, 5].map(i => p(`M${14 + i*10} 211 h6 l-2 23 h-6.4z`, "#cfd3ee", 'opacity=".42"')).join("") + [96, 142, 188, 234, 280, 326].map(x => r(x, 221.4, 22, 2, 1, "#ffd76a", 'opacity=".6"')).join("")
      + e(150, 228, 9.6, 3, "#0e1024") + e(150, 227.6, 9.6, 3, "none", 'stroke="#3a3f6a" stroke-width=".8"') + ln("M144 227.6 h12 M150 225.2 v4.8", "#3a3f6a", .6)
      + e(266, 226, 19, 3.6, "#343a78") + `<ellipse cx="262" cy="226" rx="7" ry="1.4" fill="#ffe9c0" opacity=".5">${an("opacity", ".25;.6;.25", 3)}${an("rx", "7;8.6;7", 3)}</ellipse>` + e(274, 226.6, 4, .8, "#7df0ff", 'opacity=".35"');
    /* sokak lambası */
    s += `<path d="M100 104 L74 206 H126Z" fill="url(#cone)" opacity=".12">${an("opacity", ".08;.15;.08", 4)}</path>` + r(98.9, 104, 2.4, 86, 1, "#15183a") + r(96.6, 184, 7, 5, 1, "#15183a") + r(97.6, 150, 5, 2, .6, "#2a2f5a") + p("M96 104 h8 l1.8 -8 h-11.6z", "#fff3b0") + p("M93.4 96 h13.2 l-2 -3.4 h-9.2z", "#15183a") + r(99, 90, 2, 3, .5, "#15183a")
      + glow(100, 100, 11, "#ffd76a", 3, 0) + [[-7, -6, 0], [8, -3, .7], [3, -12, 1.3]].map(([dx, dy, b]) => `<circle cx="${100 + dx}" cy="${100 + dy}" r=".7" fill="#fff6c0">${at("translate", "0 0;3 -2;-2 2;0 0", 1.6, b)}</circle>`).join("");
    /* bank ve uyuyan kedi */
    s += r(116, 188.4, 31, 2.4, .8, "#9a6a3a") + r(116, 180.6, 31, 2, .8, "#9a6a3a") + r(116, 184.2, 31, 2, .8, "#8a5a2b") + ln("M119 180.6 V196 M144 180.6 V196", "#1a1d3a", 1.4) + ln("M117 190.8 V196 M146 190.8 V196", "#1a1d3a", 1.2)
      + e(133, 186.4, 6.4, 2.8, "#f0a040") + c(139.4, 186, 2.6, "#f0a040") + p("M137.6 184.4 l.4 -2.4 1.6 1.6z M140 183.8 l1.4 -2 .5 2.4z", "#f0a040") + ln("M130 185.4 v2.4 M132.8 185 v2.8 M135.4 185.2 v2.6", "#c8701a", .7) + ln("M139 186.2 h.9 M140.6 186.2 h.7", "#2a1a10", .5)
      + `<path d="M126.8 187 q-4 .4 -3.6 -3.6" fill="none" stroke="#f0a040" stroke-width="1.5" stroke-linecap="round">${at("rotate", "-10 126.8 187;12 126.8 187;-10 126.8 187", 2.4)}</path>` + [[143, 180, 0], [146.4, 176, .9]].map(([x, y, b], i) => `<text x="${x}" y="${y}" ${F} font-size="${3.6 + i}" fill="#d6d2f0" opacity="0">z${an("opacity", "0;.9;0", 2.6, b)}</text>`).join("");
    /* bisiklet (müze halinde yerinde ziyaretçiler) */
    if(mode !== "museum") s += c(199, 195.4, 7, "none", 'stroke="#12183a" stroke-width="1.5"') + c(220, 195.4, 7, "none", 'stroke="#12183a" stroke-width="1.5"') + ln("M199 188.4 V202.4 M192 195.4 H206 M220 188.4 V202.4 M213 195.4 H227", "#8f9bc8", .4)
      + ln("M199 195.4 L205.6 184.6 H216 L220 195.4 M205.6 184.6 L210.4 195.4 H199 M210.4 195.4 L216 184.6 M216 184.6 L217.6 180.6", "#19b8ff", 1.5) + ln("M203.4 184 h5", "#12183a", 2) + ln("M215.4 180.6 h5", "#12183a", 1.6) + c(210.4, 195.4, 1.4, "#12183a") + c(199, 195.4, 1, "#8f9bc8") + c(220, 195.4, 1, "#8f9bc8");
    else s += ln("M190 196 V186 M228 196 V186", U("gold"), 1.6) + c(190, 185.4, 1.5, U("gold")) + c(228, 185.4, 1.5, U("gold")) + ln("M190 188 Q209 194 228 188", "#b8261c", 1.4)
      + person(198, 201, 1.2, "#7b5cff", false, "#e9b88a", "#5a3a1a") + person(209, 201.6, 1.25, "#2ee59d", false, "#c98a5a") + `<g>${at("translate", "0 0;0 -1.4;0 0", 1)}${person(220, 201, 1.05, "#ffc83d", true, "#f0c8a0", "#2a1a10")}</g>` + r(205.6, 186.4, 4, 3, .5, "#12183a") + c(207.6, 187.9, .9, "#7df0ff");
    /* fidan */
    s += r(236.4, 162, 3, 28, 1, "#6a4020") + `<g>${at("rotate", "-2.5 238 176;2.5 238 176;-2.5 238 176", 4.2)}${c(232, 158, 8, "#f08a3a")}${c(244, 157, 8.6, "#f59a44")}${c(238, 149, 9.4, "#ffb86a")}${c(235, 147, 3.4, "#ffd9a0", 'opacity=".6"')}</g>` + r(232, 188.6, 12, 3.4, .8, "#3a3f6a")
      + `<circle cx="244" cy="160" r="1.3" fill="#ffb86a">${an("cy", "160;190", 5)}${an("cx", "244;250;246", 5)}${an("opacity", "1;1;0", 5)}</circle>`;
    /* çay masası */
    s += e(264, 194.6, 8, 2, "#8a5a2b") + r(263.2, 195, 1.6, 7, 0, "#1a1d3a") + r(260, 201.6, 8, 1.4, .6, "#1a1d3a") + [[252, "#e8261c"], [276, "#2b6bff"]].map(([x, f]) => r(x - 3, 196.6, 6, 2, .8, f) + ln(`M${x - 2.2} 198.6 V203 M${x + 2.2} 198.6 V203`, "#1a1d3a", 1)).join("")
      + [[261.4, 0], [266.6, .8]].map(([x, b]) => p(`M${x - 1} 190.6 h2 l-.3 3.4 h-1.4z`, "#c8401a") + r(x - 1.5, 194, 3, .7, .3, "#fff") + `<path d="M${x} 189.6 q1.4 -2 0 -4" fill="none" stroke="#fff" stroke-width=".6" stroke-linecap="round" opacity="0">${an("opacity", "0;.7;0", 2.2, b)}</path>`).join("");
    /* çocuklar ve top */
    s += person(306, 202.6, 1, "#ffc83d", false, "#c98a5a") + `<g>${at("translate", "0 0;0 -2;0 0;0 0", 2.6)}${person(318, 203, 1.08, "#e8261c", true, "#e9b88a")}</g>` + person(346, 203.4, .96, "#19b8ff", true, "#f0c8a0", "#5a3a1a")
      + `<g><animateMotion dur="2.6s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keySplines=".4 0 .6 1;.4 0 .6 1" path="M318 186 Q332 150 346 187 Q332 160 318 186"/>${c(0, 0, 3.6, "#ff8a1f")}${ln("M-3.6 0 H3.6 M0 -3.6 V3.6", "#7a2e00", .6)}</g>`;
    /* alt karartma */
    s += `<linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#070a26" stop-opacity="0"/><stop offset="1" stop-color="#070a26" stop-opacity=".5"/></linearGradient>` + r(0, 212, 360, 24, 0, "url(#vg)");
    return SC[key] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 236">${s}</svg>`);
  }

  /* ---------- stil ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .yz-hero{position:relative;border-radius:22px;overflow:hidden;background:#10154a;box-shadow:inset 0 0 0 2px rgba(170,195,255,.25),0 6px 0 #070d28;font-family:var(--ui)}
  .yz-hero>img.yz-sc,.yz-hero>canvas{display:block;width:100%;aspect-ratio:360/200;height:auto}
  .yz-hero::after{content:"";position:absolute;inset:0;border-radius:22px;box-shadow:inset 0 0 0 2px rgba(170,195,255,.3);pointer-events:none}
  .yz-cap{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px 11px;background:linear-gradient(180deg,#1b2160,#12163f);color:#fff}
  .yz-cap b{display:block;font:800 20px/1 var(--display,var(--ui));letter-spacing:.6px;text-shadow:0 2px 0 rgba(0,0,0,.4)}
  .yz-cap small{display:block;margin-top:3px;font:700 12px/1.2 var(--ui);color:#c3ccf5}
  .yz-cap span{flex:none;padding:3px 9px;border-radius:9px;background:#ffc83d;color:#3a2600;font:800 12px/1.4 var(--ui);letter-spacing:.3px;text-transform:uppercase}
  .yz-rooms{position:absolute;left:10px;top:10px;display:flex;gap:5px}
  .yz-rooms i{width:40px;height:30px;border-radius:9px;overflow:hidden;background:rgba(10,14,40,.72);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.25)}
  .yz-rooms img{display:block;width:100%;height:100%;object-fit:contain}
  .yz-live{position:absolute;right:10px;top:10px;display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:9px;background:rgba(10,14,40,.78);color:#fff;font:800 11px/1.4 var(--ui);letter-spacing:.5px}
  .yz-live::before{content:"";width:7px;height:7px;border-radius:50%;background:#2ee59d;animation:yzb 1.2s infinite alternate}
  @keyframes yzb{to{opacity:.3}}
  .yz .mz-seg{margin-top:10px}
  .yz-week{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:10px;font-family:var(--ui)}
  .yz-week div{padding:8px 2px 7px;border-radius:14px;text-align:center;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .yz-week small{display:block;font:800 9.5px/1.1 var(--ui);letter-spacing:.5px;color:#9fb6ff;text-transform:uppercase}
  .yz-week b{display:inline-flex;align-items:center;gap:2px;margin-top:4px;font:800 18px/1 var(--display,var(--ui));color:#7df0bd;white-space:nowrap}
  .yz-week b.neg{color:#ffb199}.yz-week b.zero{color:#fff}
  /* 12 Ara 2026 (kullanıcı: "burayı da değiştirelim, hiç gözükmüyor neredeyse"): her kutu kendi renginde, simgeli, parlak ve büyük rakamlı */
  #career#career .yz-week.yz-week{gap:7px}
  #career#career .yz-week.yz-week div{position:relative;padding:9px 2px 9px !important;border-radius:16px !important;border:0 !important;border-image:none !important;background:linear-gradient(180deg,color-mix(in srgb,var(--wk) 34%,#1b2260),#141a4a) !important;box-shadow:inset 0 0 0 2.5px var(--wk),0 4px 0 #070d28 !important}
  #career#career .yz-week.yz-week small{display:flex;align-items:center;justify-content:center;gap:3px;font:800 10.5px/1.1 var(--ui);letter-spacing:.3px;color:#fff !important}
  #career#career .yz-week.yz-week small i{font-style:normal;font-size:12px;line-height:1}
  #career#career .yz-week.yz-week b,#career#career .yz-week.yz-week b.zero{margin-top:6px;font:800 23px/1 var(--display,var(--ui));color:color-mix(in srgb,var(--wk) 62%,#fff) !important;text-shadow:0 2px 0 rgba(0,0,0,.45)}
  #career#career .yz-week.yz-week b.neg{color:#ffb39f !important}
  #career#career .yz-week.yz-week b img{width:17px;height:17px}
  .yz-week b img{width:14px;height:14px}
  .yz-rel{display:flex;align-items:center;gap:10px;margin-top:8px;padding:8px 10px 8px 8px}
  .yz-rel>i{flex:none;width:76px;height:57px;border-radius:12px;overflow:hidden;background:radial-gradient(120% 95% at 50% 0,var(--mzc,#7a2a66) 0,#171d49 55%,#0a0e28 100%);box-shadow:inset 0 0 0 2px rgba(170,195,255,.2)}
  .yz-rel>i img{display:block;width:100%;height:100%}
  .yz-rel>div{flex:1;min-width:0;text-align:left}
  .yz-rel b{display:block;font:800 14.5px/1.1 var(--ui);text-transform:uppercase;color:var(--ink)}
  .yz-rel small{display:block;margin-top:3px;font:600 11.5px/1.25 var(--ui);color:var(--ink2)}
  .yz-rel small.warn{color:#c2410c;font-weight:800}
  .yz-bar{display:block;height:7px;margin-top:6px;border-radius:4px;background:#dfe4f6;overflow:hidden}
  .yz-bar>u{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,#ff6fa0,#ff3b5c)}
  .yz-bar.fam>u{background:linear-gradient(90deg,#ffc83d,#ff9a1a)}
  .yz-bar.low>u{background:#e03131}
  .yz-hearts{flex:none;font-size:15px;letter-spacing:1px;white-space:nowrap}
  .yz-hearts s{text-decoration:none;opacity:.22;filter:grayscale(1)}
  .yz-goals{margin-top:8px;padding:6px 10px}
  .yz-goal{display:flex;align-items:center;gap:9px;padding:8px 0;border-top:2px solid #e3e9ff}
  .yz-goal:first-child{border-top:0}
  .yz-goal>i{flex:none;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:#e3e9ff;font:800 13px/1 var(--ui);color:#3a4680;font-style:normal}
  .yz-goal.done>i{background:#19b877}.yz-goal.done>i img{width:16px;height:16px}
  .yz-goal>div{flex:1;min-width:0;text-align:left}
  .yz-goal b{display:block;font:800 13.5px/1.1 var(--ui);text-transform:uppercase;color:var(--ink)}
  .yz-goal small{display:block;margin-top:2px;font:600 11.5px/1.2 var(--ui);color:var(--ink2)}
  .yz-goal.got b,.yz-goal.got small{opacity:.55}
  .yz-goal .btn{flex:none;font-size:14px;white-space:nowrap}
  .yz-goal em{flex:none;font:800 12px/1 var(--ui);font-style:normal;color:#12915e;text-transform:uppercase}
  .yz-goal span.rw{flex:none;padding:2px 7px;border-radius:7px;background:#e3e9ff;font:800 11.5px/1.4 'Barlow Condensed',var(--ui);color:#1b2550}
  .yz-steps{display:grid;gap:5px}
  .yz-steps .mz-stp{cursor:pointer}
  .yz-steps .mz-stp img.mz-art{height:38px}
  .yz-steps .mz-stp.sel{box-shadow:inset 0 0 0 2.5px #fff,0 0 10px rgba(255,255,255,.35)}
  .yz-lad .mz-stage{height:150px}
  .yz-go{width:100%;margin-top:10px}
  .yv{padding:11px 11px 12px;border-radius:18px;background:linear-gradient(180deg,#141c52,#0a0f2e);box-shadow:inset 0 0 0 2px #2de2e6,0 0 18px rgba(45,226,230,.25),0 5px 0 #05071c;color:#fff;font-family:var(--ui)}
  .yv-top{display:flex;align-items:baseline;justify-content:space-between}
  .yv-top h3{margin:0;font:800 italic 24px/1 var(--display);letter-spacing:1.4px;text-shadow:0 0 12px rgba(45,226,230,.6)}
  .yv-top span{font:800 italic 17px/1 var(--display);color:#ff8a1a}
  .yv-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:9px 0 9px}
  .yv-tabs button{padding:7px 0 6px;border:0;border-radius:11px;background:#0d1330;box-shadow:inset 0 0 0 1.5px #2a3470;color:#aebcf2;font:800 italic 14px/1 var(--display);letter-spacing:.2px;white-space:nowrap;cursor:pointer}
  .yv-tabs button small{display:block;margin-top:3px;font:700 10.5px/1 var(--ui);font-style:normal;opacity:.85}
  .yv-tabs button.on{background:#ff8a1a;box-shadow:0 0 12px rgba(255,138,26,.5);color:#fff}
  .yv-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
  .yv-grid i{position:relative;display:block;border-radius:11px;overflow:hidden;background:radial-gradient(120% 95% at 50% 0,#31409a 0,#171d49 55%,#0a0e28 100%);box-shadow:inset 0 0 0 1.5px rgba(45,226,230,.55);font-style:normal}
  .yv-grid i>img:first-child,.yv-grid i .mz-art{display:block;width:100%;aspect-ratio:4/3}
  .yv-grid .yv-em{display:grid;place-items:center;width:100%;aspect-ratio:4/3}.yv-grid .yv-em img{width:54%;height:auto}
  .yv-grid i b{display:block;padding:2px 3px 4px;font:700 9.5px/1.1 var(--ui);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
  .yv-grid i.off{box-shadow:inset 0 0 0 1.5px #232b63;background:#0b1030}
  .yv-grid i.off>:not(.yv-lk):not(.yv-pr){filter:grayscale(.85) brightness(.5)}
  .yv-grid i.off{cursor:pointer}
  .yv-grid i.off .yv-lk{top:26%;width:22px;height:22px}
  .yv-grid .yv-pr{position:absolute;left:50%;top:44%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:2px;padding:1px 7px;border-radius:8px;background:#ffc83d;color:#3a2600;font:800 10.5px/1.5 var(--ui);font-style:normal;white-space:nowrap;box-shadow:0 2px 0 rgba(0,0,0,.35)}
  .yv-grid .yv-pr.g{background:#dff3ff;color:#0b3a66}.yv-grid .yv-pr img{width:12px;height:12px}
  .mz-seg.yz-s4{grid-template-columns:repeat(4,1fr)}.mz-seg.yz-s4 button{font-size:11.5px;letter-spacing:0;padding-left:0;padding-right:0}
  .yz-mo{margin-top:8px;padding:10px 12px}.yz-moh{display:flex;justify-content:space-between;align-items:baseline;font-family:var(--ui)}.yz-moh span{font-weight:800;font-size:12px;letter-spacing:.6px;text-transform:uppercase;color:#aebcf2}.yz-moh b{font-size:20px;color:#fff}
  #career .yz-mo small{display:block;margin-top:6px;font-size:12px;line-height:1.35;color:#c9d2f5}#career .yz-mo small b{color:#ffd95e}.yz-bar.mo u{background:#3aa0ff}.yz-bar.mo.low u{background:#ff5a78}
  .yz-pop .mz-card{margin:0 auto;max-width:230px}
  .yv-grid i.off b{filter:none!important;opacity:.6!important;color:#8f9bd6}
  .yv-grid .yv-lk{position:absolute;left:50%;top:38%;width:30px;height:30px;transform:translate(-50%,-50%);filter:drop-shadow(0 2px 3px rgba(0,0,0,.7))}
  /* 12 Ara 2026 (kullanıcı: "varlıklar ekranını biraz daha güzelleştirelim ve kilitler görseli kapamasın, ne olduğunu görsünler"):
     üç sütun, daha büyük resim; kilitli eşya renkli görünür (hafif soluk), kilit köşede küçük rozet, fiyat resmin altında kendi satırında */
  .yv-grid{grid-template-columns:repeat(3,1fr);gap:8px}
  .yv-grid i{border-radius:14px;box-shadow:inset 0 0 0 2px rgba(45,226,230,.7),0 3px 0 #05071c,0 0 12px rgba(45,226,230,.18);padding-bottom:6px}
  .yv-grid i b{padding:5px 4px 0;font:800 10.5px/1.15 var(--ui)}
  .yv-grid i.off{background:radial-gradient(120% 95% at 50% 0,#27327c 0,#131943 55%,#0a0e28 100%);box-shadow:inset 0 0 0 1.5px #2f3a82,0 3px 0 #05071c}
  .yv-grid i.off>:not(.yv-lk):not(.yv-pr){filter:saturate(.8) brightness(.86)}
  .yv-grid i.off b{opacity:1!important;color:#c3ccf5}
  .yv-grid i.off .yv-lk,.yv-grid .yv-lk{left:auto;right:5px;top:5px;width:20px;height:20px;padding:3px;box-sizing:border-box;border-radius:50%;background:rgba(6,9,32,.78);transform:none;filter:none;box-shadow:0 0 0 1.5px rgba(255,200,61,.7)}
  .yv-grid .yv-pr{position:static;transform:none;display:flex;width:fit-content;margin:5px auto 0;padding:2px 9px;font-size:11px}
  .yv-none{margin:8px 0 0;text-align:center;font-weight:600;font-size:12px;color:#aebcf2}
  .yv-go{width:100%;margin-top:10px;padding:9px;border:0;border-radius:12px;background:#0d1330;box-shadow:inset 0 0 0 1.5px #ff8a1a;color:#ff8a1a;font:800 italic 16px/1 var(--display);letter-spacing:.8px;cursor:pointer}
  .yz-shelf{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
  .yz-shelf i{border-radius:11px;overflow:hidden;background:radial-gradient(120% 95% at 50% 0,#6a5220 0,#171d49 55%,#0a0e28 100%);box-shadow:inset 0 0 0 2px rgba(170,195,255,.2)}
  .yz-shelf img{display:block;width:100%;aspect-ratio:4/3}
  .yz-tile{display:flex;align-items:center;gap:10px;width:100%;margin-top:10px;padding:8px 12px 8px 8px;border:0;border-radius:18px;text-align:left;cursor:pointer;font-family:var(--ui);color:#fff;background:linear-gradient(180deg,#2a2f7a,#171b52);box-shadow:inset 0 0 0 2px rgba(170,195,255,.3),0 4px 0 #070d28}
  .yz-tile>i{flex:none;width:68px;height:51px}.yz-tile>i img{display:block;width:100%;height:100%}
  .yz-tile b{display:block;font:800 15px/1.1 var(--ui);text-transform:uppercase}
  .yz-tile small{display:block;margin-top:2px;font:600 12px/1.2 var(--ui);color:#c3ccf5}
  .yz-tile>span{flex:1;min-width:0}.yz-tile>u{text-decoration:none;font:800 22px/1 var(--ui);color:#9fb6ff}
  .yz-old{margin-top:8px;padding:6px}
  .yz-old img{display:block;width:100%;aspect-ratio:360/236;border-radius:12px}
  .yz-old small{display:block;padding:6px 6px 2px;font:600 12px/1.25 var(--ui);color:var(--ink2)}
  `;
  document.head.appendChild(css);

  /* ---------- parçalar ---------- */
  const sec = t => `<div class="sec"><span class="tag royal">${t}</span></div>`;
  const hint = t => `<p class="hint">${t}</p>`;
  const ok = t => `<span class="mz-ok"><img src="assets/ui/check-on.png" alt="">${t}</span>`;
  const wk = () => T(" /hafta", " /week");
  function hero(){
    const lv = homeLv(), nm = owns("villa") ? T("Havuzlu villa", "Villa with a pool") : owns("buyukev") ? T("Büyük ev", "Big house") : owns("ev") ? T("Kendi evin", "Your own house") : T("Sokağım", "My street");
    const vl = window.VL && VL.on(), cars = CARS.filter(owns).length, rooms = vl ? [] : [[8, "h7"], [9, "h8"], [10, "h9"]].filter(x => lv >= x[0]);   // 14 Ara 2026: villada eski evin odaları yok
    const home = owns("ev");
    return `<section class="yz-hero"><img class="yz-sc" ${home ? "" : 'style="aspect-ratio:360/236"'} src="${home ? sceneUrl() : streetUrl()}" alt="">${rooms.length ? `<div class="yz-rooms">${rooms.map(x => `<i>${img(x[1])}</i>`).join("")}</div>` : ""}
      <div class="yz-cap"><div><b>${nm}</b><small>${vl ? T(`Villa ${VL.lv()}/${VL.LIST.length} · ${cars ? cars + " araç" : "araç yok"}`, `Villa ${VL.lv()}/${VL.LIST.length} · ${cars ? cars + " car" + (cars > 1 ? "s" : "") : "no car"}`) : owns("ev") ? T(`Ev ${lv}/${HOME_UP.length} · ${cars ? cars + " araç" : "araç yok"}`, `Home ${lv}/${HOME_UP.length} · ${cars ? cars + " car" + (cars > 1 ? "s" : "") : "no car"}`) : T("Işığı yanan balkon senin · her şey burada başladı", "The lit balcony is yours · it all began here")}</small></div>
      <span>${T(`Sezon ${S.season} · Hafta ${S.week}`, `Season ${S.season} · Week ${S.week}`)}</span></div></section>`;
  }
  function week(){
    const mo = weeklyMorale(), en = weeklyRecovery(), tr = Math.round((homeTrain()*(acLv() >= 3 ? 1.1 : 1) - 1)*100), w = weeklyCosts(), cost = w.up + w.ac;
    const cell = (col, ic, nm, val, cls) => `<div style="--wk:${col}"><small><i>${ic}</i>${nm}</small><b class="${cls}">${val}</b></div>`;
    return `<section class="yz-week">${cell("#ff8fb8", "💗", T("Moral", "Morale"), "+" + mo, mo ? "" : "zero")}${cell("#6ff0b0", "⚡", T("Enerji", "Energy"), "+" + en, "")}${cell("#6fd6ff", "🏋️", T("Antrenman", "Training"), "+%" + tr, tr ? "" : "zero")}${cell("#ffd15c", "💰", T("Masraf", "Upkeep"), (cost ? "−" : "") + fmt(cost), cost ? "neg" : "zero")}</section>`;
  }
  function rel(){
    const R = relInit(), w = absW(), cap = moraleCap(); let gf, fam;
    if(R.single) gf = `<div><b>${T("Sevgilin", "Girlfriend")}</b><small>${T("Şu an yalnızsın. Yeni sezonda biriyle tanışabilirsin.", "You're single right now. You might meet someone next season.")}</small></div><span class="yz-hearts">💔</span>`;
    else { const gap = w - R.gfLast, left = 3 - gap % 3, pc = Math.round(left/3*100), h = 3 - Math.min(3, R.fights);
      gf = `<div><b>${T("Sevgilin", "Girlfriend")}</b><small class="${left === 1 ? "warn" : ""}">${gap ? T(`${gap} haftadır ilgilenmedin`, `${gap} week${gap > 1 ? "s" : ""} without attention`) : T("Bu hafta ilgilendin", "You made time this week")} · ${T(`${left} hafta içinde kavga çıkar`, `a fight in ${left} week${left > 1 ? "s" : ""}`)}</small><i class="yz-bar ${left === 1 ? "low" : ""}"><u style="width:${pc}%"></u></i></div>
        <span class="yz-hearts">${"❤️".repeat(h)}<s>${"❤️".repeat(3 - h)}</s></span>`; }
    { const fg = w - R.famLast, left = SEASON_GAMES - fg, pc = Math.round(Math.max(0, left)/SEASON_GAMES*100);
      fam = `<div><b>${T("Ailen", "Family")}</b><small class="${left <= 2 ? "warn" : ""}">${left > 0 ? T(`${left} hafta içinde bir hediye bekliyorlar`, `They hope to hear from you within ${left} week${left > 1 ? "s" : ""}`) : T("Aranız açık: bir hediye arayı düzeltir", "You've drifted apart: a gift will fix it")}</small><i class="yz-bar fam ${left <= 2 ? "low" : ""}"><u style="width:${pc}%"></u></i></div>`; }
    if(rel.parts) return {gf:`<section class="pn white yz-rel" style="--mzc:#7a2a66"><i>${img("y_kalp")}</i>${gf}</section>`, fam:`<section class="pn white yz-rel" style="--mzc:#6a5220"><i>${img("y_aile")}</i>${fam}</section>`};
    return sec(T("İLİŞKİLERİN", "RELATIONSHIPS")) + hint(cap < 100 ? T(`İhmal yüzünden moralin en fazla <b>${cap}</b> olabiliyor. İlgilenince tavan kalkar.`, `Neglect caps your morale at <b>${cap}</b>. Make time and the cap lifts.`) : T("İlgilendikçe moralin yüksek kalır; ihmal edersen moral tavanın düşer.", "Stay close and morale stays high; neglect lowers your morale cap."))
      + `<section class="pn white yz-rel" style="--mzc:#7a2a66"><i>${img("y_kalp")}</i>${gf}</section><section class="pn white yz-rel" style="--mzc:#6a5220"><i>${img("y_aile")}</i>${fam}</section>
      <button class="yz-tile" data-ys="social"><i>${img("kizHediye")}</i><span><b>${T("Hediye al", "Buy a gift")}</b><small>${T("Mağaza › Sosyal", "Shop › Social")}</small></span><u>›</u></button>`;
  }
  const relParts = () => { rel.parts = true; try{ return rel(); }finally{ rel.parts = false; } };
  /* Hayat hedefleri (yeni): ulaşılan her hedefin ödülü bir kez alınır. */
  const GOALS = [
    {id:"araba", fans:100, ok:() => CARS.some(owns), tr:["İlk araban", "Kendi arabanla antrenmana git"], en:["First car", "Drive yourself to practice"]},
    {id:"saha", fans:300, ok:() => courtLv() >= COURT_UP.length, pr:() => [courtLv(), COURT_UP.length], tr:["Mahallenin sahası", "Sahayı baştan sona yenile"], en:["The block's court", "Renovate the court end to end"]},
    {id:"ev", fans:300, ok:() => owns("ev"), tr:["Kendi evin", "Kiradan çık, kendi evine taşın"], en:["A home of your own", "Stop renting and move in"]},
    {id:"evtam", fans:800, ok:() => homeLv() >= HOME_UP.length || !!(window.VL && VL.on() && VL.lv() >= VL.LIST.length), pr:() => window.VL && VL.on() ? [VL.lv(), VL.LIST.length] : [homeLv(), HOME_UP.length], /* 14 Ara 2026: villada villanın tadilatları; evde tamamlanmış hedef geri alınmaz */ tr:["Hayalindeki ev", "Evin bütün geliştirmelerini yap"], en:["Dream home", "Finish every home upgrade"]},
    {id:"kol", fans:400, ok:() => MZ.COLS.some(C => C.items.every(x => owns(x[0]))), tr:["Koleksiyoncu", "Bir elmas koleksiyonunu tamamla"], en:["Collector", "Complete a gem collection"]},
    {id:"villa", fans:1200, ok:() => owns("villa"), tr:["Havuzlu villa", "En büyük eve taşın"], en:["Villa life", "Move into the biggest house"]},
    {id:"akademi", fans:2000, ok:() => acLv() >= ACAD_UP.length, pr:() => [acLv(), ACAD_UP.length], tr:["Mahalleye vefa", "Mahalle Akademisi'ni tamamla"], en:["Giving back", "Finish the Street Academy"]},
    {id:"deniz", fans:1500, ok:() => owns("yat"), tr:["Denizlere açıl", "Kendi teknenin dümenine geç"], en:["Set sail", "Take the helm of your own boat"]},
  ];
  function goals(){
    const G = S.lifeGoals || {}, n = GOALS.filter(g => G[g.id]).length;
    const rows = GOALS.map((g, i) => { const got = G[g.id], done = g.ok(), pr = g.pr && !done ? g.pr() : null;
      return `<div class="yz-goal ${done ? "done" : ""} ${got ? "got" : ""}"><i>${done ? `<img src="assets/ui/check-on.png" alt="">` : i + 1}</i><div><b>${T(g.tr[0], g.en[0])}</b><small>${T(g.tr[1], g.en[1])}${pr ? ` · ${pr[0]}/${pr[1]}` : ""}</small></div>
        ${got ? `<em>${T("ALINDI", "CLAIMED")}</em>` : done ? `<button class="btn green sm" data-ysgoal="${g.id}">+${fmtN(g.fans)} ${T("taraftar", "fans")}</button>` : `<span class="rw">+${fmtN(g.fans)} ${T("taraftar", "fans")}</span>`}</div>`; }).join("");
    return sec(T(`HAYAT HEDEFLERİ · ${n}/${GOALS.length}`, `LIFE GOALS · ${n}/${GOALS.length}`)) + `<section class="pn white yz-goals">${rows}</section>`;
  }
  /* Geliştirme merdiveni: büyük sahnede seçili adım, altında bütün adımlar; bir adıma dokununca o adım sahneye gelir. */
  function ladder(key, title, list, lv, open, actName, lockTx, runTx, cstep){
    const n = list.length, sel = Math.min(n - 1, PREV[key] != null ? PREV[key] : lv), u = list[sel], st = sel < lv ? "done" : sel === lv && open ? "next" : "lock";
    const flag = st === "done" ? `<span class="mz-flag ok"><img src="assets/ui/check-on.png" alt="">${T("Yapıldı", "Done")}</span>` : st === "next" ? `<span class="mz-flag">${T("Sıradaki", "Next")}</span>` : `<span class="mz-flag"><img src="assets/em/lock.png" alt="">${T("Kilitli", "Locked")}</span>`;
    const can = S.money >= u.price;
    const actH = st === "done" ? ok(T("YAPILDI", "DONE")) : st === "lock" ? `<div class="mz-need"><button class="btn grey sm" disabled><b>${fmt(u.price)}</b></button></div>`
      : can ? `<button class="btn green sm" data-act="${actName}"><b>${fmt(u.price)}</b></button>` : `<div class="mz-need"><button class="btn grey sm" disabled><b>${fmt(u.price)}</b></button><i><u style="width:${Math.round(Math.min(1, S.money/u.price)*100)}%"></u></i></div>`;
    const note = st === "lock" ? `<small>${!open ? lockTx : T("Önce önceki adımları yap.", "Finish the earlier steps first.")}</small>` : "";
    return `<section class="pn white mz-lad yz-lad"><div class="mz-lh"><b>${title}</b><span>${lv}/${n}</span></div><div class="mz-stage ${key === "home" || key === "villa" ? "t-lux" : key === "court" ? "t-perf" : "t-acc"}">${flag}${img(key[0] + sel)}</div>
      <div class="yz-steps" style="grid-template-columns:repeat(${n > 7 ? 5 : n},1fr)">${list.map((x, i) => `<div class="mz-stp ${i < lv ? "own" : i === lv && open ? "nx" : "lk"} ${i === sel ? "sel" : ""}" data-ysstep="${key}:${i}" title="${x.nm()}">${img(key[0] + i)}${i < lv ? `<i><img src="assets/ui/check-on.png" alt=""></i>` : ""}</div>`).join("")}</div>
      <div class="mz-ln"><div><b>${sel + 1}. ${u.nm()}</b><small>${u.d()}</small>${u.run ? `<div class="mz-ch"><span class="neg">${runTx} −${fmt(u.run)}${wk()}</span></div>` : ""}${note}</div><div class="mz-act">${actH}</div></div>
      ${cstep ? `<button class="btn royal sm yz-go" data-act="cstep" data-cs="${sel}">${T("BU ADIMLA SAHAYI GÖR", "PREVIEW THE COURT")}</button>` : ""}</section>`;
  }
  const LUXALL = ["araba", "sporaraba", "suv", "hiper", "yat", "motoryat", "motor", "jetski", "tablo", "studyo", "kafem", "yazlik", "salon", "dagevi", "ciftlik", "rezidans", "heli", "jet", "ada", "bisiklet", "scooter", "altinAraba", "kulaklik", "telefon", "kamera", "evsinema", "oyunodasi", "kiyafet", "saat"];
  function shelf(){
    const all = LUXALL.concat(MZ.COLS.reduce((a, C) => a.concat(C.items.map(x => x[0])), [])), mine = all.filter(owns);
    return sec(T(`VİTRİNİM · ${mine.length}/${all.length}`, `MY SHOWCASE · ${mine.length}/${all.length}`)) + (mine.length ? `<div class="yz-shelf">${mine.map(id => `<i title="${(SHOP.find(x => x.id === id) || {}).nm || ""}">${img(id)}</i>`).join("")}</div>` : hint(T("Mağaza'dan aldığın araç ve eşyalar burada sergilenir.", "Vehicles and items you buy in the Shop are displayed here.")))
      + `<button class="yz-tile" data-act="toluxury"><i>${img("sporaraba")}</i><span><b>${T("Yeni araba, eşya, koleksiyon", "New cars, items, collections")}</b><small>${T("Mağaza › Araçlar · Eşyalar", "Shop › Vehicles · Items")}</small></span><u>›</u></button>`;
  }
  /* 12 Ara 2026 (kullanıcı: "hayatım sekmesinde en üstte vitrinim olsun, ev ile hayatım aynı şey çıkıyor; vitrinde eşyalar, araçlar, mülklerim sekmeleri olsun"):
     Hayatım'ın başındaki ev sahnesi kalktı (o artık yalnızca Evim'de); yerine üç sekmeli vitrin geldi. Sahip olunanlar renkli, olmayanlar kilitli gölge. */
  const VTS = [["esya", () => T("Eşyalarım", "My Items"), ["kulaklik", "telefon", "kamera", "evsinema", "oyunodasi", "kiyafet", "saat", "elmasSaat", "tablo", "z_okyanus", "z_lav", "z_galaksi", "z_saray", "s_forma", "s_top", "s_kupa", "s_yuzuk"]],
    ["arac", () => T("Araçlarım", "My Vehicles"), ["bisiklet", "scooter", "motor", "araba", "sporaraba", "suv", "hiper", "altinAraba", "jetski", "yat", "motoryat", "heli", "jet", "g_kum", "g_yildirim", "g_buzul", "g_gece"]],
    ["mulk", () => T("Mülklerim", "My Property"), ["ev", "buyukev", "villa", "studyo", "kafem", "yazlik", "salon", "dagevi", "ciftlik", "rezidans", "at", "ada"]]];
  function vitrin(){
    const have = id => SHOP.some(x => x.id === id), cur = VTS.find(x => x[0] === VT) || VTS[0], ids = cur[2].filter(have), mine = ids.filter(owns);
    const all = VTS.reduce((a, x) => a.concat(x[2].filter(have)), []), tot = all.filter(owns).length;
    const cell = id => { const it = SHOP.find(x => x.id === id), on = owns(id), pic = MZ.A && MZ.A[id] ? img(id) : `<span class="yv-em">${it.img ? shopImg(it.img) : it.em ? im(it.em, "") : emo(it.ic, "")}</span>`;
      const pr = on ? "" : `<em class="yv-pr${it.gem ? " g" : ""}">${it.gem ? MZ.ui.gemTx(it.gem) : fmt(MZ.ui.state(it).price)}</em>`;
      return `<i class="${on ? "on" : "off"}" ${on ? "" : `data-ysitem="${id}" role="button"`}>${pic}<b>${it.nm}</b>${on ? "" : `<img class="yv-lk" src="assets/em/lock.png" alt="">`}${pr}</i>`; };
    return `<section class="yv"><div class="yv-top"><h3>${T("VİTRİNİM", "MY SHOWCASE")}</h3><span>${tot}/${all.length}</span></div>
      <div class="yv-tabs">${VTS.map(([k, t, l]) => { const a = l.filter(have); return `<button class="${k === VT ? "on" : ""}" data-ysvt="${k}">${t()}<small>${a.filter(owns).length}/${a.length}</small></button>`; }).join("")}</div>
      <div class="yv-grid">${mine.map(cell).join("")}</div>
      ${mine.length ? "" : `<p class="yv-none">${T("Bu rafta henüz bir şeyin yok.", "Nothing on this shelf yet.")}</p>`}
      ${window.M3 ? `<button class="yv-go" data-m3open="${VT === "esya" ? "esya" : VT === "arac" ? "arac" : "mulk"}"><img src="assets/em/coin.png" alt="">${T("MAĞAZADAN AL", "GET MORE IN THE SHOP")} ›</button>` : ""}</section>`;   /* 15 Ara 2026 (kullanıcı: "Varlıklar'ın satın alma kısmı mağazaya gitsin"): rafta yalnızca sahip olunanlar; almak için Mağaza (magaza3.js) */
  }
  /* 12 Ara 2026 (onaylanan yeni yerleşim): Yaşam dört sekme. Her şey göründüğü yerde satın alınır; Mağaza'ya yönlendiren bağlantılar kalktı.
     Evim = ev satın alma + geliştirme + hayat hedefleri · Varlıklar = vitrin + o rafın satın alınabilirleri · İlişkiler = durum + hediyeler · Mahalle. */
  const MU = () => MZ.ui;
  function varlik(){
    const cur = VTS.find(x => x[0] === VT) || VTS[0], u = MU(), buy = cur[2].filter(id => u.TOYS.includes(id) || u.DAILY.includes(id));   // 12 Ara 2026: sıra vitrindeki gibi (bisiklet, scooter, ...)
    if(window.M3) return seg() + week() + vitrin()   // 15 Ara 2026: satın alma Mağaza › Araçlar · Eşyalar'da; burada sahip olunanlar ve etkileri
      + (VT === "mulk" ? hint(T("Evler <b>Evim</b> sekmesinden alınır.", "Houses are bought in the <b>Home</b> tab.")) : "")
      + (VT === "esya" ? `<button class="yz-tile" data-m3open="kol"><i>${img("y_album")}</i><span><b>${T("Elmas koleksiyonları", "Gem collections")}</b><small>${T(`${MZ.COLS.reduce((a, C) => a + C.items.filter(x => owns(x[0])).length, 0)}/${MZ.COLS.reduce((a, C) => a + C.items.length, 0)} parça · Mağaza'da`, `${MZ.COLS.reduce((a, C) => a + C.items.filter(x => owns(x[0])).length, 0)}/${MZ.COLS.reduce((a, C) => a + C.items.length, 0)} pieces · in the Shop`)}</small></span><u>›</u></button>` : "");
    return seg() + week() + vitrin()
      + (VT === "arac" ? u.LADS.filter((x, i) => i !== 1).map(([t, ids]) => u.ladder(t(), ids)).join("") : "")
      + (buy.length ? sec(VT === "esya" ? T("EŞYALAR", "ITEMS") : VT === "arac" ? T("BÜYÜK OYUNCAKLAR", "BIG TOYS") : T("MÜLKLER", "PROPERTY")) + u.grid(buy, "t-lux") : "")
      + (VT === "mulk" ? hint(T("Evler <b>Evim</b> sekmesinden alınır.", "Houses are bought in the <b>Home</b> tab.")) : "")
      + (VT === "esya" ? sec(T("KOLEKSİYONLAR", "COLLECTIONS")) + hint(T("Yalnızca elmasla alınır; taraftar getirir. Parçaya iki kez dokunarak al.", "Gems only; they bring fans. Tap a piece twice to buy.")) + MZ.COLS.map(u.colPanel).join("") : "");
  }
  function iliski(){
    const u = MU(), R = relInit(), wm = weeklyMorale(), cap = moraleCap(), mo = Math.round(S.morale);
    const moral = `<section class="pn white yz-mo"><div class="yz-moh"><span>${T("Moralin", "Your morale")}</span><b>${mo}</b></div><i class="yz-bar mo ${mo < 35 ? "low" : ""}"><u style="width:${mo}%"></u></i>
      <small>${T("Moralin yüksekken şutların daha isabetli, antrenmanların daha verimli olur.", "High morale means more accurate shots and better training.")}${wm ? T(` Her hafta <b>+${wm}</b> moral geliyor.`, ` You get <b>+${wm}</b> morale every week.`) : ""}${cap < 100 ? T(` İhmal yüzünden en fazla <b>${cap}</b> olabiliyor.`, ` Neglect caps it at <b>${cap}</b>.`) : ""}</small></section>`;
    const parts = relParts();
    return seg() + week() + moral
      + parts.gf + (R.single || !window.MN ? "" : MN.tile("luna")) + (R.single ? "" : u.grid(SHOP_CAT.kiz, "t-soc"))   // 12 Ara 2026: mini oyunlar (mini.js)
      + parts.fam + (window.MN ? MN.tile("bire") : "") + u.grid(SHOP_CAT.aile, "t-soc")
      + `<section class="pn white yz-rel" style="--mzc:#22508a"><i>${img("y_album")}</i><div><b>${T("Arkadaşların", "Friends")}</b><small>${T("Takım arkadaşlarınla vakit geçir: moralin ve takım uyumun artar.", "Spend time with your teammates: morale and chemistry go up.")}</small></div></section>` + (window.MN ? MN.tile("horse") : "") + u.grid(SHOP_CAT.dost, "t-soc");
  }
  function evim(){
    const open = owns("ev"), u = MU();
    return seg() + week() + hero() + u.ladder(u.LADS[1][0](), u.LADS[1][1])
      + (window.VL && VL.on() ? ladder("villa", T("VİLLANI GELİŞTİR", "UPGRADE YOUR VILLA"), VL.LIST, VL.lv(), true, "villaup", "", T("Masraf", "Upkeep"))   // 14 Ara 2026: villanın kendi tadilatları (villa.js)
        : ladder("home", T("EVİNİ GELİŞTİR", "UPGRADE YOUR HOME"), HOME_UP, homeLv(), open, "homeup", T("Kendi evini alınca açılır.", "Opens once you own a house."), T("Masraf", "Upkeep")))
      + goals()
      + `<button class="yz-tile" data-act="album"><i>${img("y_album")}</i><span><b>${T("Kariyer albümü", "Career album")}</b><small>${T(`${(S.album || []).length} anı`, `${(S.album || []).length} memories`)}</small></span><u>›</u></button>`;
  }
  function mahalle(){
    const mus = flatMode() === "museum";
    return seg() + week() + `<section class="yz-hero" data-act="courtsee" role="button"><canvas id="mahCv" width="720" height="400"></canvas><span class="yz-live">${T("CANLI", "LIVE")}</span>
      <div class="yz-cap"><div><b>${T("Mahalle sahası", "Street court")}</b><small>${T("Dokun, sahaya çık", "Tap to play")}</small></div><span>${T(`Tadilat ${courtLv()}/${COURT_UP.length}`, `Upgrades ${courtLv()}/${COURT_UP.length}`)}</span></div></section>`
      + ladder("court", T("SAHA TADİLATI", "COURT RENOVATION"), COURT_UP, courtLv(), true, "courtup", "", "", true)
      + ladder("acad", T("MAHALLE AKADEMİSİ", "STREET ACADEMY"), ACAD_UP, acLv(), courtLv() >= COURT_UP.length, "acup", T("Saha tamamen yenilenince açılır.", "Opens once the court is fully renovated."), T("İşletme", "Running"))
      + sec(owns("ev") ? (mus ? T("MAHALLENİN MÜZESİ", "THE BLOCK'S MUSEUM") : T("ESKİ SOKAĞIN", "YOUR OLD STREET")) : T("SOKAĞIN", "YOUR STREET"))
      + `<section class="pn white yz-old"><img src="${streetUrl()}" alt=""><small>${owns("ev") ? (mus ? T("Eski daireni mahalleli müze yaptı.", "The neighbours turned your old flat into a museum.") : T("Eski dairende artık başkası oturuyor.", "Someone else lives in your old flat now.")) : T("Her şeyin başladığı yer.", "Where it all began.")}</small></section>`;
  }
  const seg = () => `<div class="mz-seg yz-s4">${[["ev", T("Evim", "Home")], ["var", T("Varlıklar", "Assets")], ["ilis", T("İlişkiler", "People")], ["mah", T("Mahalle", "The Block")]].map(([k, t]) => `<button class="${SEG === k ? "on" : ""}" data-ysseg="${k}">${t}</button>`).join("")}</div>`;

  /* ---------- boyama ---------- */
  function paint(){
    const v = document.getElementById("vLife"); if(!v || !S) return;
    if(SEG === "hayat") SEG = "var";
    v.innerHTML = `<div class="yz">${SEG === "mah" ? mahalle() : SEG === "ev" ? evim() : SEG === "ilis" ? iliski() : varlik()}</div>`;
    const m = document.getElementById("mahCv"); if(m && typeof mahLoop === "function") mahLoop(m);
  }
  const orig = window.renderShop;
  window.renderShop = function(){ const x = orig.apply(this, arguments); try{ paint(); }catch(err){ console.error("[yasam]", err); } return x; };
  document.addEventListener("click", ev => {
    if(ev.target.closest("#modal [data-buy]")){ setTimeout(() => { try{ if(document.querySelector("#modal .yz-pop")) nextModal(); }catch(_){} }, 30); return; }   // vitrinden açılan kartta satın alınca pencere kapanır
    const b = ev.target.closest("[data-ysseg], [data-ysstep], [data-ysgoal], [data-ys], [data-ysvt], [data-ysitem]"); if(!b) return; const tap = () => { try{ SFX.tap(); }catch(_){} };
    if(b.dataset.ysitem){ tap(); showSheet(`<div class="yz-pop mz">${MZ.ui.card(b.dataset.ysitem, "t-lux")}</div>`, [{t:T("KAPAT", "CLOSE"), cls:"ghost"}]); }
    else if(b.dataset.ysvt){ if(VT !== b.dataset.ysvt){ tap(); VT = b.dataset.ysvt; renderShop(); } }
    else if(b.dataset.ysseg){ if(SEG !== b.dataset.ysseg){ tap(); SEG = b.dataset.ysseg; renderShop(); } }
    else if(b.dataset.ysstep){ const [k, i] = b.dataset.ysstep.split(":"); tap(); PREV[k] = +i; renderShop(); }
    else if(b.dataset.ys === "social"){ tap(); SEG = "ilis"; renderShop(); }
    else if(b.dataset.ysgoal){ const g = GOALS.find(x => x.id === b.dataset.ysgoal); S.lifeGoals = S.lifeGoals || {};
      if(g && g.ok() && !S.lifeGoals[g.id]){ S.lifeGoals[g.id] = 1; S.fans += g.fans; S.morale = clamp(S.morale + 3, 0, 100);
        addNews("🎯", () => T(`Hayat hedefi: <b>${g.tr[0]}</b>. +${fmtN(g.fans)} taraftar.`, `Life goal: <b>${g.en[0]}</b>. +${fmtN(g.fans)} fans.`));
        try{ SFX.buy(); }catch(_){} save(); renderCareer(); confetti(80); toast(T(`🎯 <b>${g.tr[0]}</b>: +${fmtN(g.fans)} taraftar, +3 moral`, `🎯 <b>${g.en[0]}</b>: +${fmtN(g.fans)} fans, +3 morale`), "good"); } }
  });
  /* Bir adım satın alınınca seçim sıradaki adıma döner. */
  ["homeUp", "courtUp", "academyUp"].forEach((fn, i) => { const o = window[fn]; if(typeof o === "function") window[fn] = function(){ delete PREV[["home", "court", "acad"][i]]; return o.apply(this, arguments); }; });
  window.YZ = {paint, sceneUrl, streetUrl, seg:k => { SEG = k === "hayat" ? "var" : k; }, GOALS, clr:k => { delete PREV[k]; }};
})();
