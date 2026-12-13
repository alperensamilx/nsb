/* NSB · ARAYÜZ, ANTRENMAN VE SANDIKLAR (12 Aralık 2026)
   Kullanıcı: "antrenman sekmesini de yeniden tasarla, bu kısımları da (üst çubuk, mağaza sekmeleri, alt menü) yeniden tasarla;
   oyunda sandık açma olsun, common / rare / legendary gibi aksesuarlar çıksın; mağazadaki sıradan aksesuarları da yeniden tasarla,
   onlarda da 'sıradan' yazsın; bandanada 3 seçenek yapıp yapmama kararı sende."
   Bu dosya magaza.js ve yasam.js'ten SONRA yüklenir:  <script src="assets/arayuz.js"></script>
   1) Üst çubuk (para, elmas, taraftar, ayarlar), alt menü ve mağaza sekme şeridi: yeni görünüm, sıfırdan çizilmiş ikonlar.
   2) Antrenman sekmesi: oyunun çizdiği sekmeden durum okunur (hangi düğme kapalı, açıklama, bonuslar), yeni düzenle boyanır.
      Düğmeler oyunun kendi data-train / data-rest / data-drink / data-super / data-adrest / data-act işleyicilerini kullanır.
   3) Sıradan aksesuarlar: yeni çizimler ve SIRADAN etiketi (mağaza kartı, dolap çipleri). Bandana ve bileklikte üç model kaldı.
   4) Sandıklar: Mağaza › Aksesuar'ın başında. Sokak Sandığı haftada bir ücretsiz; Yıldız ve Efsane Sandığı elmasla.
      İçinden sıradan aksesuar, para, içecek ya da Elmas Koleksiyonu parçası (NADİR, EPİK, MİTİK, EŞSİZ) çıkar. Oranlar açmadan önce gösterilir.
      Kural değişmedi: elmas yalnızca süs satar; sandıktan güç çıkmaz. Aynı parça ikinci kez çıkmaz: o kademede her şey sendeyse elmas iadesi gelir. */
(function(){
  "use strict";
  if(!window.MZ || !MZ.kit || window.AZ) return;
  const K = MZ.kit, {lg, rg, U, p, c, e, r, ln, an, at, tw, star5} = K;
  /* Görünüm: "retro" = oyunun köşeli panelleri kalır, yalnızca çizimler yenidir (kullanıcı: "o köşeli retro hali kalsaydı, sadece çizimleri geliştirseydik").
     Deneme için localStorage.az_stil = "retro" | "cam"; anahtar yoksa STIL geçerlidir. */
  const STIL = "retro", RETRO = (() => { try{ return (localStorage.getItem("az_stil") || STIL) === "retro"; }catch(_){ return STIL === "retro"; } })();
  const T = (tr, en) => Lg(tr, en), $id = id => document.getElementById(id);
  const IC = {}, url = (k, vb, fn) => IC[k] || (IC[k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"><defs>${K.DEFS}</defs>${fn()}</svg>`));
  const BL = 'filter="url(#b)"', BL1 = 'filter="url(#b1)"';
  const ball = (x, y, s, ex) => `<g ${ex || ""}>${c(x, y, s, U("bl"))}${ln(`M${x - s} ${y} H${x + s} M${x} ${y - s} V${y + s} M${x - s*.72} ${y - s*.7} Q${x - s*.1} ${y} ${x - s*.72} ${y + s*.7} M${x + s*.72} ${y - s*.7} Q${x + s*.1} ${y} ${x + s*.72} ${y + s*.7}`, "#7a2e00", s*.09)}${e(x - s*.35, y - s*.45, s*.34, s*.2, "#fff", `opacity=".35" transform="rotate(-35 ${x - s*.35} ${y - s*.45})"`)}</g>`;
  const BLG = rg("bl", "#ffc27a,#ff8a1f,#c9500a", .36, .3, .8);

  /* 12 Ara 2026 (kullanıcı: "kariyer, antrenman, mağaza ve yaşam logolarını sen tasarla, 0'dan çiz; elması da tekrar çiz"):
     alt menünün dört logosu ve elmas simgesi. Gece arenası renkleri (turuncu, neon mavi, lacivert), kalın koyu çerçeve, tek bakışta okunur şekil. */
  const OUT = "#0a1038";
  const gemNew = (dx, dy, k) => `<g transform="translate(${dx} ${dy}) scale(${k})" stroke-linejoin="round">` + p("M30 14 H66 L90 38 L48 90 L6 38Z", OUT) + p("M30.6 18 H65.4 L84.6 38 L48 84 L11.4 38Z", U("a"))
    + p("M30.6 18 L11.4 38 H29Z", "#fff", 'opacity=".62"') + p("M30.6 18 L29 38 H48Z", "#fff", 'opacity=".14"') + p("M30.6 18 H65.4 L48 38Z", "#fff", 'opacity=".4"') + p("M65.4 18 L67 38 H84.6Z", "#06207a", 'opacity=".32"')
    + p("M11.4 38 H29 L48 84Z", "#fff", 'opacity=".18"') + p("M29 38 H48 V84Z", "#fff", 'opacity=".45"') + p("M67 38 H84.6 L48 84Z", "#06207a", 'opacity=".36"') + p("M48 38 H67 L48 84Z", "#06207a", 'opacity=".1"')
    + ln("M11.4 38 H84.6", "#fff", 1.6, 'opacity=".55"') + p("M22 10 l2.6 7.4 7.4 2.6 -7.4 2.6 -2.6 7.4 -2.6 -7.4 -7.4 -2.6 7.4 -2.6z", "#fff") + p("M76 56 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z", "#fff", 'opacity=".9"') + `</g>`;
  const GEMG = () => lg("a", "#b6fbff,#35c9ff,#2b5cff,#6a3df0");
  /* ---------- 1) İKONLAR (96×96) ---------- */
  const I = {
    /* 12 Ara 2026 (kullanıcı: "elmasla gold farklı duruyor; goldu ve taraftarı da yeni elmas simgesi tasarım dilinde yap"): kalın koyu çerçeve, düz yüzeyli ışık-gölge, beyaz parıltı. */
    coin: () => lg("a", "#fff8c4,#ffe24a,#ffbe1f,#e89000") + e(48, 90, 24, 4, "#ffb020", `opacity=".5" ${BL1}`) + c(48, 48, 42, OUT) + c(48, 48, 37.6, U("a"))
      + p("M48 10.4 A37.6 37.6 0 0 0 10.4 48 H20 A28 28 0 0 1 48 20Z", "#fff", 'opacity=".5"') + p("M48 85.6 A37.6 37.6 0 0 0 85.6 48 H76 A28 28 0 0 1 48 76Z", "#a04e00", 'opacity=".3"')
      + c(48, 48, 28, "#ffb31a") + c(48, 48, 28, "none", `stroke="${OUT}" stroke-width="2.6" opacity=".55"`) + p("M48 20 A28 28 0 0 0 20 48 H48Z", "#fff", 'opacity=".2"') + p("M48 76 A28 28 0 0 0 76 48 H48Z", "#7a3a00", 'opacity=".22"')
      + star5(48, 49, 19.5, OUT) + star5(48, 49, 14.6, "#fff8d6") + p("M22 8 l2.6 7.4 7.4 2.6 -7.4 2.6 -2.6 7.4 -2.6 -7.4 -7.4 -2.6 7.4 -2.6z", "#fff") + p("M80 62 l1.6 4.4 4.4 1.6 -4.4 1.6 -1.6 4.4 -1.6 -4.4 -4.4 -1.6 4.4 -1.6z", "#fff", 'opacity=".9"'),
    gem: () => GEMG() + e(48, 88, 24, 4, "#3fb6ff", `opacity=".55" ${BL1}`) + gemNew(0, -2, 1),
    /* 12 Ara 2026 (kullanıcı: "taraftar yerinde taraftar logosuna daha çok benzesin"): megafon yerine kolları havada üç taraftar (önde turuncu, arkada iki neon mavi) */
    fans: () => { const man = (x, y, k, fill, hi) => `<g transform="translate(${x} ${y}) scale(${k})" stroke-linejoin="round" stroke-linecap="round">`
        + ln("M-13 6 L-25 -20", OUT, 13) + ln("M13 6 L25 -20", OUT, 13) + ln("M-13 6 L-25 -20", fill, 6.6) + ln("M13 6 L25 -20", fill, 6.6)
        + c(-25, -22, 7.4, OUT) + c(25, -22, 7.4, OUT) + c(-25, -22, 4.4, hi) + c(25, -22, 4.4, hi)
        + p("M-21 40 V16 Q-21 0 0 0 Q21 0 21 16 V40Z", OUT) + p("M-16.6 40 V17 Q-16.6 4.4 0 4.4 Q16.6 4.4 16.6 17 V40Z", fill) + p("M-16.6 40 V17 Q-16.6 4.4 0 4.4 V40Z", "#fff", 'opacity=".2"')
        + c(0, -15, 16, OUT) + c(0, -15, 11.8, hi) + p("M0 -26.8 A11.8 11.8 0 0 0 -11.8 -15 H0Z", "#fff", 'opacity=".35"') + `</g>`;
      return lg("a", "#ffd27a,#ff8a1a,#c9500a") + lg("n", "#8ff7fa,#2de2e6,#0f8fb0") + e(48, 91, 30, 3.6, "#ff8a1a", `opacity=".45" ${BL1}`)
        + man(24, 52, .78, U("n"), "#d9fdff") + man(72, 52, .78, U("n"), "#d9fdff") + man(48, 50, 1, U("a"), "#ffe2b0")
        + p("M48 2 l1.8 5 5 1.8 -5 1.8 -1.8 5 -1.8 -5 -5 -1.8 5 -1.8z", "#fff") + p("M8 14 l1.3 3.6 3.6 1.3 -3.6 1.3 -1.3 3.6 -1.3 -3.6 -3.6 -1.3 3.6 -1.3z", "#fff", 'opacity=".85"'); },
    gear: () => { let d = ""; for(let i = 0; i < 8; i++){ const a = i*Math.PI/4, q = (ang, rad) => `${(48 + Math.cos(ang)*rad).toFixed(1)} ${(48 + Math.sin(ang)*rad).toFixed(1)}`; d += `${i ? "L" : "M"}${q(a - .2, 30)} L${q(a - .13, 40)} L${q(a + .13, 40)} L${q(a + .2, 30)} `; }
      return lg("a", "#ffffff,#b9c6ff") + p(d + "Z", U("a")) + c(48, 48, 30, U("a")) + c(48, 48, 13, "#1a2460") + c(48, 48, 13, "none", 'stroke="#fff" stroke-width="2" opacity=".5"'); },
    ball: () => BLG + ball(48, 48, 40),
    career: () => lg("a", "#fff3b0,#ffc83d,#d98a00") + lg("s", "#7b8cff,#3a48c8") + e(48, 86, 28, 5, "#ffc83d", `opacity=".5" ${BL1}`) + p("M30 14 H66 V34 Q66 54 48 58 Q30 54 30 34Z", U("a")) + `<path d="M30 20 H16 Q16 42 34 44 M66 20 H80 Q80 42 62 44" fill="none" stroke="#ffc83d" stroke-width="6" stroke-linecap="round"/>`
      + r(43, 56, 10, 14, 0, "#d98a00") + r(30, 68, 36, 12, 4, U("s")) + r(34, 71, 28, 3, 1.5, "#fff", 'opacity=".4"') + star5(48, 34, 11, "#fff8d6") + p("M34 16 h8 v30 q-8 -5 -8 -14z", "#fff", 'opacity=".45"') + tw(70, 12, 7, .5, "#fff"),
    shop: () => lg("a", "#5fd0ff,#2b7fe0") + lg("w", "#fff6d0,#ffd98a") + e(48, 88, 34, 4, "#000", 'opacity=".35"') + r(14, 40, 68, 46, 4, U("a")) + r(20, 50, 28, 22, 3, U("w")) + ln("M34 50 V72 M20 61 H48", "#2b7fe0", 2) + r(54, 50, 20, 36, 3, "#12356e") + r(57, 53, 14, 16, 2, U("w")) + c(70, 72, 1.8, "#ffe08a")
      + p("M10 22 H86 L92 40 H4Z", "#e03a3a") + [0, 1, 2, 3].map(i => p(`M${10 + 9.5 + i*19} 22 h9.5 l${1.5 + (i - 1.5)*1.5} 18 h-11z`, "#fff")).join("") + [0, 1, 2, 3, 4, 5, 6, 7].map(i => c(9.5 + i*11, 40, 5.5, i % 2 ? "#fff" : "#e03a3a")).join("") + r(30, 8, 36, 14, 4, "#12356e") + `<text x="48" y="19" font-family="Arial" font-weight="900" font-size="10" fill="#ffe08a" text-anchor="middle">24</text>`,
    life: () => lg("a", "#ffe9c4,#f0b878") + lg("rf", "#ff7a5c,#c8301c") + lg("gr", "#6fe08a,#2f9e52") + e(48, 86, 40, 7, U("gr")) + r(22, 44, 52, 40, 3, U("a")) + p("M12 48 L48 14 L84 48 L78 54 L48 26 L18 54Z", U("rf")) + r(60, 18, 9, 18, 2, "#c8301c") + r(42, 58, 14, 26, 3, "#8a4a26") + c(53, 72, 1.6, "#ffe08a")
      + r(26, 52, 12, 12, 2, "#ffe08a") + r(60, 52, 10, 12, 2, "#8fd8ff") + ln("M32 52 V64 M26 58 H38", "#c98a4b", 1.6) + c(16, 70, 12, "#3db85a") + c(10, 76, 8, "#2f9e52") + c(82, 74, 10, "#3db85a") + p("M48 38 q-5 -7 -9 -2 q-3 5 9 12 q12 -7 9 -12 q-4 -5 -9 2z", "#ff4d6a"),
  };
  /* alt menü logoları (96×96) */
  const NV = {
    career: () => lg("a", "#ffd27a,#ff8a1a,#c9500a") + lg("n", "#2a3a9a,#0d1330") + e(48, 90, 26, 4, "#ff8a1a", `opacity=".5" ${BL1}`) + p("M48 4 L86 17 V46 Q86 76 48 93 Q10 76 10 46 V17Z", OUT) + p("M48 9.4 L81 20.6 V46 Q81 72.4 48 87.6 Q15 72.4 15 46 V20.6Z", U("a"))
      + p("M48 18 L73 26.6 V46 Q73 66 48 78.4 Q23 66 23 46 V26.6Z", U("n")) + p("M48 9.4 L15 20.6 V46 Q15 62 26 73 L48 46Z", "#fff", 'opacity=".2"') + star5(48, 45, 18, "#ffd86b") + star5(48, 45, 18, "none", 'stroke="#fff" stroke-width="1.4" opacity=".6"')
      + ln("M33 66 Q48 73 63 66", "#2de2e6", 3) + p("M20 6 l2.2 6 6 2.2 -6 2.2 -2.2 6 -2.2 -6 -6 -2.2 6 -2.2z", "#fff"),
    train: () => lg("a", "#8ff7fa,#2de2e6,#0f8fb0") + lg("o", "#ffd27a,#ff8a1a,#c9500a") + e(48, 88, 30, 4, "#2de2e6", `opacity=".45" ${BL1}`) + `<g transform="translate(48 50) rotate(-32) scale(.8) translate(-48 -48)">` + r(18, 39, 60, 18, 6, OUT) + r(21, 43, 54, 10, 4, "#dfe6ff") + r(21, 43, 54, 3.4, 1.7, "#fff")
      + [[10, 20, 18, 56, U("a")], [68, 20, 18, 56, U("a")], [0, 31, 13, 34, U("o")], [83, 31, 13, 34, U("o")]].map(([x, y, w, h, f]) => r(x - 2.6, y - 2.6, w + 5.2, h + 5.2, 8, OUT) + r(x, y, w, h, 5.6, f) + r(x + 2, y + 3, 4, h - 6, 2, "#fff", 'opacity=".5"')).join("") + `</g>`
      + p("M70 4 L56 24 H65 L60 40 L78 18 H68Z", OUT) + p("M68.4 9 L60.4 21.6 H68.6 L65.4 31 L73.4 20.4 H65Z", "#ffe84a"),
    shop: () => lg("a", "#ffd27a,#ff8a1a,#c9500a") + e(48, 90, 30, 4, "#ff8a1a", `opacity=".5" ${BL1}`) + ln("M33 36 V25 Q33 9 48 9 Q63 9 63 25 V36", OUT, 10) + ln("M33 36 V25 Q33 9 48 9 Q63 9 63 25 V36", "#dfe6ff", 4.6)
      + p("M17 28 H79 L87 82 Q88 92 78 92 H18 Q8 92 9 82Z", OUT) + p("M21.4 32.6 H74.6 L82 82 Q82.6 87.4 77.4 87.4 H18.6 Q13.4 87.4 14 82Z", U("a")) + p("M21.4 32.6 H40 L33 87.4 H18.6 Q13.4 87.4 14 82Z", "#fff", 'opacity=".22"') + p("M20.6 38 H75.4 L76.4 45 H19.6Z", "#0d1330", 'opacity=".28"')
      + c(33, 39, 4, OUT) + c(63, 39, 4, OUT) + star5(48, 65, 15, OUT) + star5(48, 65, 11.6, "#fff8d6") + p("M82 8 l2 5.4 5.4 2 -5.4 2 -2 5.4 -2 -5.4 -5.4 -2 5.4 -2z", "#fff"),
    life: () => lg("a", "#fff6e0,#ffdca8") + lg("rf", "#8ff7fa,#2de2e6,#0f8fb0") + lg("o", "#ffd27a,#ff8a1a") + e(48, 90, 36, 4.6, "#2de2e6", `opacity=".45" ${BL1}`) + r(19, 42, 58, 49, 6, OUT) + r(23.4, 46, 49.2, 41, 3, U("a"))
      + p("M48 6 L92 46 L82 56 L48 25 L14 56 L4 46Z", OUT) + p("M48 12 L85.6 46 L81.6 50 L48 19.4 L14.4 50 L10.4 46Z", U("rf")) + r(63, 13, 12, 20, 2.6, OUT) + r(65.6, 15.6, 6.8, 15, 1, "#2de2e6")
      + r(39, 62, 18, 27, 3, OUT) + r(41.6, 64.6, 12.8, 22.4, 1.6, U("o")) + c(51, 76, 1.6, "#fff8d6") + r(26.6, 52, 9.6, 9.6, 2, "#ffe84a") + r(59.8, 52, 9.6, 9.6, 2, "#ffe84a")
      + p("M48 46.4 q-4.4 -6.4 -8.4 -2 q-3 4.6 8.4 11.6 q11.4 -7 8.4 -11.6 q-4 -4.4 -8.4 2z", "#ff4d6a") + p("M16 8 l2 5.4 5.4 2 -5.4 2 -2 5.4 -2 -5.4 -5.4 -2 5.4 -2z", "#fff"),
  };
  const navIcon = k => url("n_" + k, "0 0 96 96", NV[k]);
  const NTAB = {vHub:"career", vTrain:"train", vShop:"shop", vLife:"life"};   // sekmeye göre: oyun antrenman simgesini sonradan başka bir resimle değiştiriyor
  /* 12 Ara 2026 (kullanıcı: "maç anlatımındaki efor ve taktik logolarını da sen yenilerini tasarla"): emoji yerine çizim.
     Efor: ibreli gösterge (az: mavi, sol · normal: lacivert-mavi, orta · fazla: turuncu, sağ + şimşek). Taktik: kalkan (savunma), terazi (dengeli), ok (hücum). */
  const thick = (d, col, w) => ln(d, OUT, w + 7) + ln(d, col, w);
  const gauge = (lv, col) => { const L = Math.PI*34, a = [-58, 0, 58][lv];
    return `<path d="M14 64 A34 34 0 0 1 82 64" fill="none" stroke="${OUT}" stroke-width="19" stroke-linecap="round"/><path d="M14 64 A34 34 0 0 1 82 64" fill="none" stroke="#2a3470" stroke-width="12" stroke-linecap="round"/>`
      + `<path d="M14 64 A34 34 0 0 1 82 64" fill="none" stroke="${col}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(L*[.3, .62, 1][lv]).toFixed(1)} 400"/>`
      + `<g transform="rotate(${a} 48 64)">${ln("M48 64 V36", OUT, 11)}${ln("M48 64 V36", "#fff", 5)}</g>` + c(48, 64, 10, OUT) + c(48, 64, 6, col) + r(26, 78, 44, 9, 4.5, OUT) + r(29, 80.4, [12, 25, 38][lv], 4.2, 2.1, col)
      + (lv === 2 ? p("M74 4 L60 24 H69 L64 40 L82 18 H72Z", OUT) + p("M72.4 9 L64.4 21.6 H72.6 L69.4 31 L77.4 20.4 H69Z", "#ffe84a") : ""); };
  const PL = {
    eff0: () => gauge(0, "#3aa0ff"), eff1: () => gauge(1, "#5b8cff"), eff2: () => gauge(2, "#ff8a1a"),
    tac0: () => lg("a", "#8ff5c8,#1fc77a,#0a7a4c") + p("M48 5 L85 18 V46 Q85 75 48 92 Q11 75 11 46 V18Z", OUT) + p("M48 10.6 L80 21.6 V46 Q80 71.6 48 86.4 Q16 71.6 16 46 V21.6Z", U("a")) + p("M48 10.6 L16 21.6 V46 Q16 62 27 73 L48 46Z", "#fff", 'opacity=".22"')
      + thick("M32 47 L44 59 L65 35", "#fff", 8),
    tac1: () => lg("a", "#b9c8ff,#5b8cff,#2a46c8") + thick("M48 16 V76 M30 80 H66", "#dfe6ff", 6) + thick("M18 27 H78", U("a"), 7) + c(48, 16, 8, OUT) + c(48, 16, 4.6, "#ffd86b")
      + [22, 74].map(x => ln(`M${x} 27 L${x - 13} 52 M${x} 27 L${x + 13} 52`, "#dfe6ff", 2.4) + p(`M${x - 18} 51 H${x + 18} Q${x + 14} 70 ${x} 70 Q${x - 14} 70 ${x - 18} 51Z`, OUT) + p(`M${x - 13.6} 54.6 H${x + 13.6} Q${x + 10} 66 ${x} 66 Q${x - 10} 66 ${x - 13.6} 54.6Z`, U("a"))).join(""),
    tac2: () => lg("a", "#ffb0a0,#ff5a4a,#c81e1e") + ln("M14 70 L26 58 M22 86 L36 72 M38 90 L46 82", "#ff8a1a", 5, 'opacity=".85"') + p("M40 14 H84 V58 L69 43 L36 76 L22 62 L55 29Z", OUT, 'stroke="' + OUT + '" stroke-width="9" stroke-linejoin="round"')
      + p("M40 14 H84 V58 L69 43 L36 76 L22 62 L55 29Z", U("a")) + p("M40 14 H84 L78 20 H52Z", "#fff", 'opacity=".35"'),
  };
  const planIcon = (t, lv) => url("pl_" + t + lv, "0 0 96 96", PL[t + lv]);
  if(typeof window.renderPlan === "function"){ const o = window.renderPlan;
    window.renderPlan = function(){ const x = o.apply(this, arguments); try{ const el = $id("lvPlan"); if(el){ const b = el.querySelectorAll(".lv-b.pl span");
      if(b[0]) b[0].innerHTML = `<img src="${planIcon("eff", effortLv())}" alt="" style="width:30px;height:30px">`; if(b[1]) b[1].innerHTML = `<img src="${planIcon("tac", tacticLv())}" alt="" style="width:30px;height:30px">`; } }catch(_){} return x; }; }
  /* 12 Ara 2026 (kullanıcı: "serbest çalışmadaki emojileri de sen tekrar çiz, tasarla, 0'dan"): saha, saat, hava ve çalışma türü simgeleri (96×96). */
  const sunI = (x, y, R, col, ray) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i*Math.PI/4, q = d => `${(x + Math.cos(a)*d).toFixed(1)} ${(y + Math.sin(a)*d).toFixed(1)}`; return thick(`M${q(R + 9)} L${q(R + 17)}`, ray || "#ffb020", 5); }).join("")
    + c(x, y, R + 4, OUT) + c(x, y, R, col || "#ffd23d") + e(x - R*.3, y - R*.35, R*.38, R*.24, "#fff", 'opacity=".55"');
  const cloudI = (x, y, col) => { const b = [[-17, 5, 13], [0, -7, 17], [18, 4, 13], [0, 9, 14]]; return b.map(([dx, dy, q]) => c(x + dx, y + dy, q + 4, OUT)).join("") + b.map(([dx, dy, q]) => c(x + dx, y + dy, q, col)).join("") + e(x - 4, y - 12, 9, 4.6, "#fff", 'opacity=".6"'); };
  const horizon = (col, top) => `<clipPath id="hz"><rect x="0" y="0" width="96" height="62"/></clipPath><g clip-path="url(#hz)">${sunI(48, 60, 22, col, top)}</g>` + r(8, 60, 80, 11, 5.5, OUT) + r(11, 63, 74, 5, 2.5, "#5b8cff") + r(22, 76, 52, 8, 4, OUT) + r(25, 78.4, 46, 3.2, 1.6, "#2de2e6");
  const bowl = (g1, g2, deco) => lg("a", g1) + [[14, 0], [82, 0]].map(([x]) => thick(`M${x} 40 V12`, "#dfe6ff", 4) + r(x - 9, 5, 18, 11, 3, OUT) + r(x - 6.4, 7.6, 12.8, 5.8, 1.6, "#ffe84a")).join("")
    + p("M4 38 Q48 14 92 38 V62 Q48 94 4 62Z", OUT) + p("M8.6 40 Q48 20 87.4 40 V60 Q48 88 8.6 60Z", U("a")) + e(48, 40, 39.4, 14, OUT) + e(48, 40, 35, 10.6, g2) + e(48, 41, 22, 5.6, "#ff9a3c") + ln("M48 35.6 V46.4", "#fff", 1.4, 'opacity=".8"') + (deco || "")
    + p("M8.6 40 Q8.6 52 20 58 V76 Q8.6 68 8.6 60Z", "#fff", 'opacity=".16"');
  const FR = {
    v0: () => lg("a", "#c8ceea,#8f98c4") + r(4, 70, 88, 20, 6, OUT) + r(7.6, 73, 80.8, 13.6, 3, U("a")) + ln("M12 80 H52", "#fff", 2, 'opacity=".8" stroke-dasharray="7 5"') + r(4, 44, 44, 30, 3, OUT) + r(7.6, 47.6, 36.8, 23, 1, "#e0683a")
      + ln("M7.6 55 H44.4 M7.6 63 H44.4 M20 47.6 V55 M32 47.6 V55 M14 55 V63 M26 55 V63 M38 55 V63 M20 63 V70.6 M32 63 V70.6", "#8a2e14", 1.6) + thick("M76 80 V26", "#dfe6ff", 5) + r(48, 8, 36, 28, 4, OUT) + r(51.6, 11.6, 28.8, 20.8, 1.6, "#fff")
      + r(59, 18, 14, 11, 1, "none", 'stroke="#ff4d4d" stroke-width="2.4"') + thick("M52 38 H78", "#ff5a3a", 4) + ln("M55 41 L59 54 M63 41 V55 M71 41 L67 54 M57 47 H69", "#fff", 1.6),
    v1: () => lg("a", "#fff6e0,#ffdca8") + thick("M48 20 V4", "#dfe6ff", 3) + p("M48 3 H66 L61 9 L66 15 H48Z", OUT) + p("M50 5.6 H61 L58 9 L61 12.4 H50Z", "#ff8a1a") + r(12, 40, 72, 50, 5, OUT) + r(15.6, 43.6, 64.8, 43, 2, U("a")) + p("M6 44 L48 14 L90 44 L84 51 H12Z", OUT) + p("M12 44.6 L48 19.4 L84 44.6 L82 47.4 H14Z", "#e8453c")
      + c(48, 36, 7.4, OUT) + c(48, 36, 4.8, "#fff") + ln("M48 36 V33 M48 36 H50.4", OUT, 1.4) + r(40, 62, 16, 25, 2, OUT) + r(42.6, 64.6, 10.8, 22.4, 1, "#ff8a1a") + [[20, 54], [64, 54], [20, 70], [64, 70]].map(([x, y]) => r(x, y, 12, 10, 2, OUT) + r(x + 2, y + 2, 8, 6, 1, "#7df0ff")).join(""),
    v2: () => lg("a", "#8ff7fa,#2de2e6,#0f8fb0") + p("M6 54 Q48 2 90 54 V90 H6Z", OUT) + p("M10.6 55 Q48 10 85.4 55 V85.4 H10.6Z", U("a")) + ln("M20 44 V85 M34 30 V85 M48 25 V85 M62 30 V85 M76 44 V85", "#0a5a78", 2, 'opacity=".55"') + p("M10.6 55 Q26 34 44 26 Q30 40 24 85.4 H10.6Z", "#fff", 'opacity=".3"')
      + r(4, 56, 88, 10, 4, OUT) + r(7, 58.6, 82, 4.8, 2, "#ffd86b") + r(36, 68, 24, 22, 3, OUT) + r(38.6, 70.6, 8.6, 17, 1, "#0d1330") + r(48.8, 70.6, 8.6, 17, 1, "#0d1330"),
    v3: () => bowl("#8aa2ff,#3f5cff,#1c2a9a", "#2a9a52", [0, 1, 2, 3, 4, 5].map(i => r(16 + i*12, 62 + [0, 5, 7, 7, 5, 0][i], 6, 8, 1.6, "#ffe84a", 'opacity=".9"')).join("")),
    v4: () => bowl("#6a8cff,#2440c8,#0f1c7a", "#2a9a52", [0, 1, 2, 3, 4, 5, 6].map(i => star5(14 + i*11.4, 64 + [0, 5, 8, 9, 8, 5, 0][i], 4.6, "#ffd86b")).join("")),
    v5: () => bowl("#ff8a7a,#e8453c,#a81e1e", "#2a9a52", `<clipPath id="bw"><path d="M8.6 40 Q48 20 87.4 40 V60 Q48 88 8.6 60Z"/></clipPath><g clip-path="url(#bw)">${[0, 1, 2].map(i => `<path d="M4 ${60 + i*9} Q48 ${90 + i*9} 92 ${60 + i*9}" fill="none" stroke="#fff" stroke-width="4.4"/>`).join("")}${p("M4 46 H40 V70 H4Z", "#1c2a9a")}${[[14, 56], [26, 60], [16, 66], [32, 52]].map(([x, y]) => star5(x, y, 3.6, "#fff")).join("")}</g>`),
    dawn: () => horizon("#ffb86a", "#ff7fb0"), morning: () => sunI(48, 48, 20), evening: () => horizon("#ff6a2b", "#ff8a1a") + ln("M30 70 H66", "#ff8a1a", 3, 'opacity=".8"'),
    night: () => p("M60 8 A40 40 0 1 0 88 64 A31 31 0 0 1 60 8Z", OUT) + p("M57 14.6 A35.4 35.4 0 1 0 81.6 67.6 A35 35 0 0 1 57 14.6Z", "#ffe08a") + p("M57 14.6 A35.4 35.4 0 0 0 26 40 Q40 22 57 14.6Z", "#fff", 'opacity=".5"') + star5(74, 26, 9, OUT) + star5(74, 26, 6, "#fff") + star5(86, 46, 4, "#fff"),
    clear: () => sunI(48, 48, 20),
    rain: () => thick("M30 64 L24 80 M48 66 L42 86 M66 64 L60 80", "#3fc4ff", 5) + cloudI(48, 36, "#b9c6ea"),
    snow: () => [0, 60, 120].map(a => `<g transform="rotate(${a} 48 48)">${thick("M48 8 V88 M48 20 L38 12 M48 20 L58 12 M48 76 L38 84 M48 76 L58 84", "#dff6ff", 5)}</g>`).join("") + c(48, 48, 7, OUT) + c(48, 48, 4, "#7df0ff"),
    ft: () => c(48, 48, 43, OUT) + c(48, 48, 38.6, "#fff") + c(48, 48, 30, "#e8453c") + c(48, 48, 21, "#fff") + c(48, 48, 12.6, OUT) + BLG + ball(48, 48, 10) + thick("M48 48 L80 16", "#2de2e6", 4) + p("M84 12 L70 16 L80 26Z", OUT) + p("M82 14 L73.6 16.6 L79.4 22.4Z", "#2de2e6"),
    three: () => `<path d="M10 78 Q48 30 86 78" fill="none" stroke="${OUT}" stroke-width="12" stroke-linecap="round"/><path d="M10 78 Q48 30 86 78" fill="none" stroke="#2de2e6" stroke-width="5.4" stroke-linecap="round" stroke-dasharray="9 7"/>`
      + `<text x="48" y="58" font-family="Arial Black,Arial" font-weight="900" font-size="60" text-anchor="middle" fill="#ff8a1a" stroke="${OUT}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">3</text>` + `<path d="M36 12 Q44 6 54 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>`,
    dunk: () => p("M48 2 L56 20 L74 10 L68 30 L90 32 L72 44 L86 60 L64 58 L62 78 L48 62 L34 78 L32 58 L10 60 L24 44 L6 32 L28 30 L22 10 L40 20Z", OUT) + p("M48 9 L54.6 24 L69 16 L64 32.6 L81 34 L67 43.6 L78 56 L61 54.6 L59.4 70 L48 57 L36.6 70 L35 54.6 L18 56 L29 43.6 L15 34 L32 32.6 L27 16 L41.4 24Z", "#ffe84a")
      + BLG + c(48, 36, 17, OUT) + ball(48, 36, 14) + e(48, 62, 26, 8, "none", `stroke="${OUT}" stroke-width="10"`) + e(48, 62, 26, 8, "none", 'stroke="#ff5a3a" stroke-width="5"') + ln("M26 66 L34 90 M40 70 L42 92 M56 70 L54 92 M70 66 L62 90 M31 80 H65", "#fff", 2.2),
    mix: () => thick("M8 28 H26 Q38 28 46 44 Q54 62 68 64 H82", "#2de2e6", 7) + thick("M8 66 H26 Q36 66 42 56 M52 38 Q58 30 68 30 H82", "#ff8a1a", 7) + [[30, "#ff8a1a"], [64, "#2de2e6"]].map(([y, col]) => p(`M92 ${y} L74 ${y - 13} V${y + 13}Z`, OUT) + p(`M86.6 ${y} L77 ${y - 7.4} V${y + 7.4}Z`, col)).join(""),
  };
  const freeIcon = k => FR[k] ? url("fr_" + k, "0 0 96 96", FR[k]) : null;
  /* 12 Ara 2026 (kullanıcı: "maç içindeki logoları ve bize seçenek şansı verdiğindeki logoları da güncelleyelim, güzel şeyler çizelim hepsini"):
     hamle seçenekleri (şut, üçlük, sürüş, smaç, uzak atış, topu tut, zorla şut, pas, top çal, blok, alley-oop, yerinde savun) ve spiker mikrofonu. */
  const ol = (d, fill, w) => p(d, fill, `stroke="${OUT}" stroke-width="${w || 7}" stroke-linejoin="round" paint-order="stroke"`);
  const spark = (x, y, k, o) => p(`M${x} ${y - 9*k} l${2.4*k} ${6.6*k} ${6.6*k} ${2.4*k} ${-6.6*k} ${2.4*k} ${-2.4*k} ${6.6*k} ${-2.4*k} ${-6.6*k} ${-6.6*k} ${-2.4*k} ${6.6*k} ${-2.4*k}z`, "#fff", o ? `opacity="${o}"` : "");
  const shield = (g, inner) => lg("sh", g) + ol("M48 6 L84 19 V46 Q84 74 48 91 Q12 74 12 46 V19Z", U("sh"), 8) + p("M48 6 L12 19 V46 Q12 62 24 74 L48 46Z", "#fff", 'opacity=".24"') + inner;
  const MI = {
    shot: () => FR.ft(), shot3: () => FR.three(), dunk: () => FR.dunk(),
    drive: () => lg("a", "#fff6a8,#ffe84a,#ffb020") + thick("M6 30 H26 M2 50 H20 M8 70 H24", "#2de2e6", 5) + ol("M60 4 L24 54 H46 L38 92 L84 36 H58Z", U("a"), 8) + p("M60 4 L24 54 H36 L62 14Z", "#fff", 'opacity=".5"') + spark(84, 70, .8),
    heave: () => BLG + thick("M6 90 Q22 60 44 48", "#ff8a1a", 7) + thick("M22 94 Q34 72 50 60", "#ffe84a", 5) + thick("M4 70 Q18 50 36 40", "#ffe84a", 5) + c(62, 34, 27, OUT) + ball(62, 34, 23) + spark(22, 20, 1) + spark(88, 76, .7, .9),
    hold: () => lg("a", "#8ff7fa,#2de2e6,#0f8fb0") + r(40, 2, 16, 14, 4, OUT) + r(43.4, 5, 9.2, 9, 2, "#dfe6ff") + ol("M74 18 L82 26", "#dfe6ff", 6) + thick("M74 18 L82 26", "#dfe6ff", 5) + c(48, 54, 38, OUT) + c(48, 54, 33, U("a")) + c(48, 54, 25, "#fff")
      + p("M48 54 V29 A25 25 0 0 1 69.6 66.5Z", "#ff8a1a") + c(48, 54, 25, "none", `stroke="${OUT}" stroke-width="2.4" opacity=".5"`) + thick("M48 54 V34", OUT, 1) + ln("M48 54 V35", OUT, 5) + c(48, 54, 5, OUT) + p("M48 21 A33 33 0 0 0 15 54 H23 A25 25 0 0 1 48 29Z", "#fff", 'opacity=".45"'),
    force: () => lg("a", "#ffb0a0,#ff5a4a,#c81e1e") + BLG + [[6, -8], [68, 8]].map(([x, a]) => `<g transform="rotate(${a} ${x + 11} 48)">${r(x - 3, 9, 28, 78, 9, OUT)}${r(x + 1, 13, 20, 70, 6, U("a"))}${r(x + 4, 17, 5, 60, 2.5, "#fff", 'opacity=".4"')}</g>`).join("")
      + c(48, 50, 22, OUT) + ball(48, 50, 18.4) + thick("M40 16 L36 6 M56 16 L60 6 M40 84 L36 92 M56 84 L60 92", "#ffe84a", 4),
    pass: () => BLG + thick("M30 56 Q50 14 78 34", "#2de2e6", 8) + ol("M92 40 L66 46 L78 22Z", "#2de2e6", 7) + thick("M10 26 H24 M6 40 H18", "#dfe6ff", 4) + c(26, 66, 23, OUT) + ball(26, 66, 19.4) + spark(70, 74, .9),
    steal: () => lg("a", "#ffffff,#dfe6ff,#aebcf2") + BLG + thick("M8 20 L16 30 M4 40 H14", "#2de2e6", 4)
      + [[30, 20, 40], [43, 10, 50], [56, 14, 46], [69, 26, 34]].map(([x, y, h]) => r(x - 4, y - 4, 19, h + 8, 9.5, OUT)).join("") + r(22, 46, 66, 46, 20, OUT) + `<g transform="rotate(-42 24 62)">${r(6, 50, 34, 20, 10, OUT)}</g>`
      + [[30, 20, 40], [43, 10, 50], [56, 14, 46], [69, 26, 34]].map(([x, y, h]) => r(x, y, 11, h, 5.5, U("a"))).join("") + r(26, 50, 58, 38, 16, U("a")) + `<g transform="rotate(-42 24 62)">${r(10, 54, 26, 12, 6, U("a"))}</g>`
      + c(56, 68, 13, OUT) + ball(56, 68, 10.4),
    block: () => shield("#a8c8ff,#3f7bff,#1a3fc0", thick("M33 33 L63 63 M63 33 L33 63", "#fff", 9)),
    guard: () => shield("#8ff5c8,#1fc77a,#0a7a4c", thick("M31 48 L44 61 L66 35", "#fff", 9)),
    alley: () => BLG + `<path d="M12 84 Q22 20 60 22" fill="none" stroke="${OUT}" stroke-width="10" stroke-linecap="round"/><path d="M12 84 Q22 20 60 22" fill="none" stroke="#2de2e6" stroke-width="4.6" stroke-linecap="round" stroke-dasharray="8 7"/>`
      + c(64, 24, 21, OUT) + ball(64, 24, 17.4) + e(66, 68, 24, 7.4, "none", `stroke="${OUT}" stroke-width="10"`) + e(66, 68, 24, 7.4, "none", 'stroke="#ff5a3a" stroke-width="5"') + ln("M46 72 L52 92 M58 75 L60 94 M74 75 L72 94 M86 72 L80 92 M50 84 H82", "#fff", 2.2) + spark(18, 16, 1) + star5(88, 44, 7, "#ffe84a"),
    mic: () => lg("a", "#ffffff,#cfd8ff,#8f9bd6") + lg("n", "#8ff7fa,#2de2e6,#0f8fb0") + thick("M22 44 Q22 72 48 72 Q74 72 74 44", "#dfe6ff", 6) + thick("M48 72 V86 M32 89 H64", "#dfe6ff", 6) + r(29, 3, 38, 60, 19, OUT) + r(33.4, 7.4, 29.2, 51.2, 14.6, U("a"))
      + ln("M34 24 H62 M34 33 H62 M34 42 H62", OUT, 2.4, 'opacity=".45"') + r(33.4, 46, 29.2, 12.6, 6, U("n")) + r(37, 12, 6, 30, 3, "#fff", 'opacity=".7"') + c(80, 16, 6, "#ff4d4d", `stroke="${OUT}" stroke-width="3"`),
  };
  const matchIcon = k => MI[k] ? url("mi_" + k, "0 0 96 96", MI[k]) : null;
  if(typeof window.showMoCard === "function"){ const o = window.showMoCard;
    window.showMoCard = function(){ const x = o.apply(this, arguments); try{ document.querySelectorAll("#moCard .mo-opt[data-mo]").forEach(b => { const u = matchIcon(b.dataset.mo), ic = b.querySelector(".ic"); if(u && ic) ic.innerHTML = `<img src="${u}" alt="" style="width:40px;height:40px;margin-left:-3px">`; }); }catch(_){} return x; }; }

  const freeImg = k => `<img src="${freeIcon(k)}" alt="" style="width:30px;height:30px;display:block">`;
  function freePaint(el){
    el.querySelectorAll(".fchip[data-fk]").forEach(b => { const k = b.dataset.fk === "v" ? "v" + b.dataset.fv : b.dataset.fv, fi = b.querySelector(".fi"); if(fi && FR[k] && !fi.dataset.az){ fi.dataset.az = 1; fi.style.height = "30px"; fi.innerHTML = freeImg(k); } });
    const tl = el.querySelectorAll(".fs-tl span"); ["dawn", "morning", "evening", "night"].forEach((k, i) => { if(tl[i] && !tl[i].dataset.az){ tl[i].dataset.az = 1; tl[i].innerHTML = `<img src="${freeIcon(k)}" alt="" style="width:20px;height:20px;display:block">`; } });
  }
  if(typeof window.freeSetup === "function"){ const o = window.freeSetup;
    window.freeSetup = function(){ const x = o.apply(this, arguments); try{ const el = $id("freeSet"); if(el){ freePaint(el); new MutationObserver(() => freePaint(el)).observe(el, {childList:true}); } }catch(_){} return x; }; }
  const icon = k => url("i_" + k, "0 0 96 96", I[k]);
  /* mağaza sekme ikonları (120×90): yumuşak geçişli, parlamalı */
  const TB = {
    perf: () => lg("a", "#fff6a8,#ffc21a,#ff7a00") + e(60, 46, 30, 30, "#ffb020", `opacity=".45" ${BL}`) + p("M70 4 L28 50 H54 L44 86 L92 38 H66Z", U("a")) + p("M66 12 L40 44 H52Z", "#fff", 'opacity=".55"') + tw(26, 22, 8, 0, "#fff") + tw(94, 66, 7, 1, "#fff"),
    /* 13 Ara 2026 (kullanıcı: "mağazada yukarıdaki mağaza ve dolabım emojileri değişsin"): Mağaza = yıldızlı alışveriş çantası, Dolabım = askılı forma dolabı */
    acc: () => lg("a", "#ffb04a,#ff7a1a,#d94f06") + lg("s", "#fff6a8,#ffc21a") + e(60, 50, 34, 26, "#ff8a1f", `opacity=".42" ${BL}`)
      + `<path d="M44 34 V24 Q44 8 60 8 Q76 8 76 24 V34" fill="none" stroke="#0a1038" stroke-width="9" stroke-linecap="round"/><path d="M44 34 V24 Q44 8 60 8 Q76 8 76 24 V34" fill="none" stroke="#ffe9c4" stroke-width="4.5" stroke-linecap="round"/>`
      + p("M24 30 H96 L104 80 Q105 86 98 86 H22 Q15 86 16 80Z", "#0a1038") + p("M27.5 34 H92.5 L99.6 79 Q100 82 97 82 H23 Q20 82 20.4 79Z", U("a")) + p("M27.5 34 H46 L38 82 H23 Q20 82 20.4 79Z", "#fff", 'opacity=".22"')
      + c(44, 35, 4, "#0a1038") + c(76, 35, 4, "#0a1038") + p("M60 43 l5 10.4 11.4 1.5 -8.3 7.9 2.1 11.3 -10.2 -5.5 -10.2 5.5 2.1 -11.3 -8.3 -7.9 11.4 -1.5z", U("s"), 'stroke="#0a1038" stroke-width="2.4" stroke-linejoin="round"') + tw(98, 20, 7, .4, "#fff") + tw(20, 18, 6, 1, "#fff"),
    dolap: () => lg("a", "#7fb4ff,#2f6bff,#1a3fb8") + lg("s", "#ffb04a,#f07a12") + e(60, 48, 34, 28, "#2f6bff", `opacity=".42" ${BL}`)
      + r(20, 4, 80, 82, 9, "#0a1038") + r(24, 8, 72, 74, 6, U("a")) + r(28, 12, 64, 66, 4, "#0d1648") + r(24, 8, 22, 74, 6, "#fff", 'opacity=".12"')
      + `<path d="M34 20 H86" stroke="#c9d6ff" stroke-width="3.4" stroke-linecap="round"/><path d="M60 20 v-1 q0 -5 4 -5" fill="none" stroke="#c9d6ff" stroke-width="2.6" stroke-linecap="round"/>`
      + p("M44 24 L52 22 Q60 30 68 22 L76 24 L84 34 L76 40 V70 H44 V40 L36 34Z", "#0a1038") + p("M46.5 27 L51.5 25.6 Q60 33.6 68.5 25.6 L73.5 27 L80 34 L73.4 38 V67.4 H46.6 V38 L40 34Z", U("s")) + p("M46.5 27 L51.5 25.6 Q55 29 58 30.4 L50 67.4 H46.6 V38 L40 34Z", "#fff", 'opacity=".28"')
      + `<text x="60" y="58" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="20" fill="#fff" stroke="#0a1038" stroke-width="1.2">7</text>` + r(32, 86, 10, 4, 1.5, "#0a1038") + r(78, 86, 10, 4, 1.5, "#0a1038") + tw(98, 14, 6, .7, "#fff"),
    kendine: () => lg("a", "#fff8c4,#ffc83d,#e08a00") + e(60, 44, 36, 24, "#ffc83d", `opacity=".45" ${BL}`) + p("M14 66 L22 26 L42 46 L60 14 L78 46 L98 26 L106 66Z", U("a")) + r(14, 64, 92, 14, 5, U("a")) + p("M22 26 L42 46 L36 66 H14Z", "#fff", 'opacity=".3"') + c(60, 15, 6.5, "#ff4d6a") + c(22, 27, 5.5, "#7df0ff") + c(98, 27, 5.5, "#7df0ff")
      + c(60, 71, 3.6, "#ff4d6a") + c(38, 71, 3, "#7df0ff") + c(82, 71, 3, "#7df0ff") + tw(60, 40, 9, .3, "#fff"),
    family: () => lg("a", "#ff9aae,#ff3d62,#c2103a") + e(60, 48, 34, 26, "#ff3d62", `opacity=".45" ${BL}`) + p("M60 82 L22 44 Q8 20 32 12 Q50 8 60 30 Q70 8 88 12 Q112 20 98 44Z", U("a")) + `<path d="M28 34 Q27 20 42 19" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/>` + tw(92, 62, 7, .5, "#fff"),
    gem: () => GEMG() + e(60, 48, 34, 26, "#3fb6ff", `opacity=".45" ${BL}`) + gemNew(16, -2, .92),
  };
  const tab = k => url("t_" + k, "0 0 120 90", TB[k]);

  /* ---------- 2) ANTRENMAN ÇİZİMLERİ (120×90) ---------- */
  const fl = col => e(60, 80, 40, 6, col, `opacity=".4" ${BL}`) + e(60, 80, 30, 2.2, "#000", 'opacity=".45"');
  const hoop = (x, y) => r(x - 16, y - 26, 32, 22, 2, "#fff") + r(x - 16, y - 26, 32, 22, 2, "none", 'stroke="#c9d2f5" stroke-width="1.4"') + r(x - 6.5, y - 17, 13, 10, 1, "none", 'stroke="#e8261c" stroke-width="1.6"') + e(x, y, 11, 3, "none", 'stroke="#ff7a1a" stroke-width="2.6"')
    + ln(`M${x - 10} ${y + 2} L${x - 6} ${y + 17} M${x - 4} ${y + 3} L${x - 2.4} ${y + 18} M${x + 4} ${y + 3} L${x + 2.4} ${y + 18} M${x + 10} ${y + 2} L${x + 6} ${y + 17} M${x - 8.4} ${y + 9} H${x + 8.4}`, "#eef2ff", 1.1);
  const TR = {
    sut: () => BLG + fl("#ff8a1f") + hoop(78, 34) + `<path d="M22 70 Q44 -8 76 30" fill="none" stroke="#ffd76a" stroke-width="1.8" stroke-dasharray="3 4" stroke-linecap="round" opacity=".8"/>`
      + `<g><animateMotion dur="2.2s" repeatCount="indefinite" keyTimes="0;.7;1" calcMode="linear" path="M22 70 Q44 -8 76 30 L78 62"/>${ball(0, 0, 9)}</g>` + c(22, 70, 12, "#2ee59d", `opacity=".35" ${BL1}`) + e(22, 78, 12, 2.4, "#2ee59d", 'opacity=".8"') + tw(100, 16, 6, .6, "#fff"),
    ucluk: () => BLG + lg("ct", "#3a66d8,#22398f") + fl("#ffc83d") + p("M8 78 L26 40 H94 L112 78Z", U("ct")) + `<path d="M24 78 Q30 46 60 46 Q90 46 96 78" fill="none" stroke="#fff" stroke-width="2.4"/>` + p("M46 78 L50 60 H70 L74 78Z", "#ff8a1f", 'opacity=".55"')
      + `<text x="60" y="38" font-family="Arial" font-weight="900" font-size="34" fill="#ffc83d" text-anchor="middle" stroke="#7a4a00" stroke-width="1.2">3${an("opacity", "1;.6;1", 1.8)}</text>` + `<g>${at("translate", "0 0;0 -5;0 0", 1.3)}${ball(98, 50, 9)}</g>` + tw(22, 20, 7, 0, "#fff") + tw(100, 18, 5, 1, "#fff"),
    savunma: () => BLG + lg("a", "#8fe0ff,#2b8fe0,#124a9a") + fl("#2b8fe0") + p("M60 8 L94 20 V44 Q94 68 60 82 Q26 68 26 44 V20Z", U("a")) + p("M60 8 L94 20 V44 Q94 68 60 82Z", "#062a66", 'opacity=".25"') + p("M60 16 L86 25 V44 Q86 62 60 73 Q34 62 34 44 V25Z", "none", 'stroke="#fff" stroke-width="2" opacity=".6"')
      + p("M48 56 V40 q0 -3 3 -3 q3 0 3 3 V32 q0 -3 3 -3 q3 0 3 3 v-2 q0 -3 3 -3 q3 0 3 3 v6 q0 -3 3 -3 q3 0 3 3 V54 Q72 66 60 66 Q52 66 48 56Z", "#fff") + `<g>${at("translate", "0 0;-6 4;0 0", 1.1)}${ball(100, 22, 8)}</g>` + tw(18, 26, 7, .3, "#fff"),
    hiz: () => lg("a", "#7dffb8,#12c46e,#0a7a44") + lg("w", "#ffffff,#dfe6ff") + fl("#2ee59d") + [[8, 30, 26], [2, 44, 34], [12, 58, 22]].map(([x, y, w], i) => `<rect x="${x}" y="${y}" width="${w}" height="4" rx="2" fill="#7dffb8">${an("opacity", ".15;.9;.15", .9, i*.2)}${an("x", `${x + 10};${x - 6}`, .9, i*.2)}</rect>`).join("")
      + `<g>${at("translate", "0 0;3 -2;0 0", .6)}${p("M34 62 V30 Q35 23 42 23 H56 L60 38 Q74 45 94 49 Q110 52 110 62Z", U("a"))}${p("M30 62 H111 Q115 74 106 74 H36 Q27 74 30 62Z", U("w"))}${ln("M62 41 l-5 6 M71 45 l-5 6 M80 48 l-5 6", "#fff", 3)}${p("M52 28 L44 44 H52 L48 58 L62 40 H54Z", "#fff3b0")}</g>` + tw(100, 20, 7, .4, "#fff"),
    /* 13 Ara 2026: Sıçrama çalışması: yukarı oklar, topa uzanan el, havadaki top */
    zip: () => BLG + lg("a", "#ffc2f0,#ff5ac8,#b0207e") + fl("#ff5ac8") + [0, 1, 2].map(i => `<path d="M38 ${74 - i*17} L60 ${58 - i*17} L82 ${74 - i*17}" fill="none" stroke="${U("a")}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${1 - i*.25}">${an("opacity", `${1 - i*.25};${.35 + i*.2};${1 - i*.25}`, 1.2)}</path>`).join("")
      + `<g>${at("translate", "0 0;0 -5;0 0", 1.2)}${ball(60, 10, 9)}</g>`,
    free: () => BLG + lg("ct", "#ff9a4a,#d85a12") + fl("#ff8a1f") + p("M10 78 L28 46 H92 L110 78Z", U("ct")) + ln("M60 46 V78 M36 78 Q40 60 60 60 Q80 60 84 78", "#fff", 2, 'opacity=".8"') + hoop(60, 26) + `<g>${at("translate", "0 0;0 -14;0 0", .8)}${ball(28, 62, 9)}</g>` + `<g>${at("translate", "0 0;0 -10;0 0", .8, .3)}${ball(94, 64, 8)}</g>` + tw(18, 18, 7, 0, "#fff") + tw(104, 22, 6, .8, "#fff"),
    rest: () => lg("a", "#fff6c4,#ffd76a") + lg("bd", "#7b8cff,#3a48c8") + fl("#7b8cff") + c(88, 24, 15, U("a")) + c(95, 19, 13, "#141c48") + r(14, 52, 92, 20, 6, U("bd")) + r(14, 44, 12, 34, 4, "#2a3590") + r(100, 56, 8, 22, 3, "#2a3590") + r(28, 44, 26, 12, 6, "#fff") + p("M52 52 H104 V66 H40Z", "#9fb0ff")
      + [[58, 30, 9, 0], [68, 20, 12, .5], [80, 8, 15, 1]].map(([x, y, s, b]) => `<text x="${x}" y="${y}" font-family="Arial" font-weight="900" font-size="${s}" fill="#d6dcff" opacity="0">Z${an("opacity", "0;1;0", 2.4, b)}</text>`).join("") + tw(24, 20, 6, .2, "#fff") + tw(44, 12, 4, 1.1, "#fff"),
  };
  const tr = k => url("tr_" + k, "0 0 120 90", TR[k]);

  /* ---------- 3) SIRADAN AKSESUAR ÇİZİMLERİ ---------- */
  const band = (y, w, col, deco) => `<g>${r(60 - w/2, y, w, 15, 7.5, col)}${r(60 - w/2, y, w, 6, 3, "#fff", 'opacity=".28"')}${deco || ""}${r(60 - w/2, y + 11, w, 4, 2, "#000", 'opacity=".12"')}</g>`;
  /* 12 Ara 2026 (kullanıcı: "varsayılan ve sıradan ayakkabıları da sen 0'dan çiz, tasarla"): tek kalıbın boyanmış hâli yerine her modelin kendi tasarımı.
     st: sokak (bez, yüksek bilek, lastik burun) · klasik (deri, alçak, yan panel, kauçuk taban) · retro (renk bloklu yüksek bilek, bilek kayışı)
         takim (yüksek bilek, çift şerit) · neon (örgü koşu modeli, dalgalı kalın taban). Marka işareti yok. */
  const HI = "M24 62 V24 Q25 16 33 16 H49 L54 35 Q70 43 92 48 Q108 51 108 62Z", LO = "M24 62 V41 Q25 34 33 34 H45 L55 41 Q71 46 92 49.4 Q108 52 108 62Z";
  const sole = (mid, out) => p("M18 61.4 H109 Q113.4 71 104 71 H24 Q14.6 71 18 61.4Z", mid) + p("M19 70.4 H108 Q110 77 102 77 H26 Q17 77 19 70.4Z", out) + p("M18 61.4 H109 Q110 63 109.6 64 H17.6 Q17.4 63 18 61.4Z", "#fff", 'opacity=".5"');
  const laces = (col, hi) => ln(hi ? "M52 27 l-8 3 M54 33 l-8 4 M59 38 l-7 5 M66 42 l-7 5 M73 45 l-6 5" : "M56 42 l-7 4 M63 45 l-6 5 M70 47.4 l-6 5", col, 2.4);
  const SHOE_ST = {
    sokak: (c1, c2) => p(HI, U("a")) + p("M24 62 V24 Q25 16 33 16 H38 Q44 40 40 62Z", "#000", 'opacity=".12"') + p("M84 46.4 Q108 50.6 108 62 H80 Q79 52 84 46.4Z", "#f4f6fb") + ln("M86 52 Q96 53 104 58 M84 56.4 Q94 57 106 61", "#c9cfe2", 1.1)
      + p("M24 24 Q25 16 33 16 H49 L50.4 21.6 H24Z", "#000", 'opacity=".25"') + c(36, 40, 7.4, "#f4f6fb") + c(36, 40, 4.4, c2) + p("M36 36.6 l1 2.2 2.4 .3 -1.8 1.6 .5 2.3 -2.1 -1.2 -2.1 1.2 .5 -2.3 -1.8 -1.6 2.4 -.3z", "#fff")
      + laces("#f4f6fb", 1) + sole("#f4f6fb", "#1d2029") + ln("M20 66.6 H109", c2, 2) + ln("M26 58 Q56 60 82 59", "#fff", 1, 'opacity=".35" stroke-dasharray="2 2.4"'),
    klasik: (c1, c2) => p(LO, U("a")) + p("M32 62 Q50 44.6 82 48 L88 54.6 Q58 52 46 62Z", c2) + p("M24 62 V41 Q25 34 33 34 H36 Q40 50 37 62Z", c2, 'opacity=".85"') + p("M24 41 Q25 34 33 34 H45 L47.6 36 H24.6Z", "#1d2029", 'opacity=".35"')
      + [[92, 54], [96.4, 55.6], [100.6, 57.4], [94, 58], [98.4, 59.8]].map(([x, y]) => c(x, y, .9, "#9aa3b8")).join("") + laces("#9aa3b8", 0) + p("M45 34 L55 41 L51 44 L42 37Z", "#fff", 'opacity=".5"')
      + sole("#fbfbf6", "#c8905a") + ln("M22 67 H108", "#d8dbe6", 1.2),
    retro: (c1, c2) => p(HI, U("a")) + p("M82 46 Q108 50.4 108 62 H76 Q76 52 82 46Z", c2) + p("M24 62 V44 Q36 46 38 62Z", c2) + p("M24 24 Q25 16 33 16 H49 L51 23 H24Z", c2) + p("M24 30 H51.6 L53 35.4 H24Z", "#f4f6fb", 'opacity=".9"') + c(47.6, 32.6, 1.6, c2)
      + p("M44 62 Q52 49 72 49 L78 55 Q60 55 54 62Z", "#f4f6fb", 'opacity=".92"') + laces("#f4f6fb", 1) + sole("#f1e6cf", "#1d2029") + ln("M20 66.6 H109", c2, 1.6),
    takim: (c1, c2) => p(HI, U("a")) + p("M24 24 Q25 16 33 16 H49 L51 23 H24Z", c2) + p("M24 62 V46 Q34 48 36 62Z", c2) + p("M88 47.6 Q108 51 108 62 H86Q85 53 88 47.6Z", c2, 'opacity=".9"')
      + ln("M42 61 L58 43 M51 61 L67 46", c2, 4.2) + ln("M42 61 L58 43 M51 61 L67 46", "#fff", 1, 'opacity=".45"') + laces("#fff", 1) + sole("#f4f6fb", c2) + c(33, 34, 3.4, "#fff", 'opacity=".85"'),
    neon: (c1, c2) => p(LO, U("a")) + `<g opacity=".28">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(k => ln(`M${30 + k*7} 62 l8 -22`, "#000", .8)).join("")}</g>` + p("M24 62 V41 Q25 34 33 34 H37 Q40 50 38 62Z", c2, 'opacity=".9"')
      + ln("M24 36 Q18 30 22 26", c2, 2.6) + p("M40 62 Q56 47 84 49.6 L90 55.4 Q62 54 52 62Z", "#fff", 'opacity=".35"') + laces("#1d2029", 0)
      + p("M16 60 Q30 56 44 61 Q58 66 72 61 Q88 56 110 60 Q114.6 77 102 77 H25 Q12.6 77 16 60Z", c2) + p("M16 60 Q30 56 44 61 Q58 66 72 61 Q88 56 110 60 Q110.6 62.6 110 64 Q88 60 72 65 Q58 70 44 65 Q30 60 16.4 64Z", "#fff", 'opacity=".55"'),
  };
  const shoeArt = (c1, c2, st) => lg("a", `${c1},${c1}`) + fl(c2) + `<g>${at("translate", "0 0;0 -2;0 0", 3)}${(SHOE_ST[st] || SHOE_ST.klasik)(c1, c2)}${p("M26 22 Q27 20 31 20 H46 L48 27 H26Z", "#fff", st === "klasik" || st === "neon" ? 'opacity="0"' : 'opacity=".22"')}</g>` + tw(100, 20, 6, .5, "#fff");
  const SHOE_OF = ["klasik", "retro", "takim", "neon"];
  const OR = {
    ayakkabi: () => shoeArt("#f4f6fb", "#9aa3b8", "klasik"),
    bandana: () => fl("#9fb0ff") + band(12, 84, "#ffffff") + band(34, 84, "#ff4d6a", r(18, 40, 84, 3, 1.5, "#fff")) + band(56, 84, "#2b6bff", r(18, 56, 84, 2.6, 1.3, "#ffc83d") + r(18, 68.4, 84, 2.6, 1.3, "#ffc83d")),
    bileklik: () => fl("#9fb0ff") + [[24, "#ffffff", 20, ""], [60, "#ff4d6a", 30, ""], [96, "#2ee59d", 30, 1]].map(([x, col, h, st]) => `<g>${r(x - 13, 46 - h/2, 26, h, 6, col)}${r(x - 13, 46 - h/2, 9, h, 4.5, "#fff", 'opacity=".3"')}${st ? r(x - 13, 43, 26, 6, 0, "#fff") : ""}${r(x + 6, 46 - h/2, 7, h, 3.5, "#000", 'opacity=".12"')}${e(x, 46 - h/2, 13, 3, "#000", 'opacity=".18"')}</g>`).join(""),
    corap: () => fl("#9fb0ff") + [[34, 0], [70, .4]].map(([x, b]) => `<g>${at("rotate", `-3 ${x + 10} 10;3 ${x + 10} 10;-3 ${x + 10} 10`, 3, b)}${p(`M${x} 8 h20 v44 q0 4 6 6 l10 4 q6 3 4 8 q-2 4 -8 4 h-24 q-8 0 -8 -8z`, "#ffffff")}${r(x, 8, 20, 6, 2, "#dfe6ff")}${r(x, 20, 20, 4, 0, "#ff4d6a")}${r(x, 27, 20, 4, 0, "#2b6bff")}${p(`M${x + 14} 66 q10 0 16 4 q-2 4 -8 4 h-10z`, "#dfe6ff")}${p(`M${x} 8 h6 v60 q-6 -2 -6 -8z`, "#000", 'opacity=".08"')}</g>`).join(""),
  };
  const ord = k => url("o_" + k, "0 0 120 90", OR[k]);
  const ordShoe = m => { if(SHOES[m].fx && window.EA && EA.shoeThumb) return EA.shoeThumb(m); const cc = SHOES[m].c === "team" ? teamColors(S.team) : SHOES[m].c; return url("os2_" + m + cc.join(""), "0 0 120 90", () => shoeArt(cc[0], cc[1], SHOE_OF[m] || "klasik")); };
  const streetShoe = () => url("os2_street", "0 0 120 90", () => shoeArt(STREET_SHOE.c[0], STREET_SHOE.c[1], "sokak"));

  /* ---------- 4) KUTU ÇİZİMİ ---------- */
  /* 12 Ara 2026 (kullanıcı: "sandık bize uygun değil sanki" → ayakkabı kutusu önerisi → "Evet, çiz"): sandık yerine ayakkabı kutusu.
     Yalnızca çizim ve isim değişti; oranlar, fiyatlar ve haftalık ücretsiz hak aynı. Kod içindeki adlar (chest, CH, cz-) aynı kaldı. */
  const CH = {
    sokak: {get nm(){ return T("Sokak Kutusu", "Street Box"); }, odds:[78.5, 17, 3, .5, .5, .5], free:1, col:"#c98a4b", pal:["#d6a66c,#b27c42,#8c5c2c", "#4e2c10", "#ecdcae", "#e6bc86,#c48e50"]},
    yildiz: {get nm(){ return T("Yıldız Kutusu", "Star Box"); }, odds:[40, 36, 17, 3, 2.5, 1.5], gem:150, col:"#58b8ff", pal:["#62b6ff,#2b7fe0,#1b4fb0", "#0d2a70", "#ffd95a", "#96d6ff,#3f93ea"]},
    efsane: {get nm(){ return T("Efsane Kutusu", "Legend Box"); }, odds:[0, 36, 38, 11, 9, 6], gem:450, col:"#ffc83d", pal:["#414868,#1f2238,#0c0e1c", "#000", "#ffc83d", "#565e8a,#272a44"]},
  };
  const chestSvg = (k, open) => { const [g, dk, mt, lidG] = CH[k].pal, col = CH[k].col;
    const label = r(75, 58, 17, 12, 1.5, "#fff", 'opacity=".9"') + ln("M78 61 V67 M80.4 61 V67 M83 61 V67 M85.2 61 V67 M88.6 61 V67", "#1b2550", 1.1) + ln("M78 68.4 H89", "#1b2550", .8, 'opacity=".5"');
    const lidDeco = k === "sokak" ? r(53, 35, 14, 14, 0, mt, 'opacity=".92"') + ln("M53 39 H67 M53 44 H67", "#b79a5c", .7, 'opacity=".6"')
      : k === "yildiz" ? r(19, 40.5, 82, 3.2, 0, mt)
      : r(19, 35, 82, 2.6, 1, mt) + r(19, 46.4, 82, 2.6, 1, mt);
    const lid = `<g>${r(19, 35, 82, 14, 2.5, U("l"))}${lidDeco}${r(19, 35, 82, 4, 2, "#fff", 'opacity=".22"')}${r(19, 45.5, 82, 3.5, 1.5, "#000", 'opacity=".16"')}</g>`;
    const bodyDeco = k === "sokak" ? r(53, 48, 14, 31, 0, mt, 'opacity=".92"') + ln("M53 56 H67 M53 64 H67 M53 72 H67", "#b79a5c", .7, 'opacity=".6"')
        + c(37, 64, 7.5, "none", `stroke="${dk}" stroke-width="1.5" opacity=".55"`) + ln("M37 56.5 V71.5 M29.5 64 H44.5 M32 58.5 Q36 64 32 69.5 M42 58.5 Q38 64 42 69.5", dk, 1.1, 'opacity=".55"') + label
      : k === "yildiz" ? star5(47, 63, 10, mt) + r(23, 74, 74, 3, 0, mt) + label
      : c(60, 62, 10.5, "none", `stroke="${mt}" stroke-width="1.5"`) + star5(60, 62, 7, mt) + r(23, 74.5, 74, 2.4, 0, mt) + ln("M30 62 H44 M76 62 H90", mt, 1.2, 'opacity=".7"');
    return lg("a", g) + lg("l", lidG) + e(60, 82, 42, 6, col, `opacity=".5" ${BL}`) + e(60, 82, 35, 2.6, "#000", 'opacity=".45"')
      + (open ? `<g>${[-50, -25, 0, 25, 50].map((a, i) => `<path d="M60 48 L${60 + Math.sin(a*Math.PI/180)*46 - 7} ${48 - Math.cos(a*Math.PI/180)*46} L${60 + Math.sin(a*Math.PI/180)*46 + 7} ${48 - Math.cos(a*Math.PI/180)*46}Z" fill="#fff6c0" opacity=".5">${an("opacity", ".2;.7;.2", 1.4, i*.2)}</path>`).join("")}</g>` + e(60, 46, 38, 11, "#fff6c0", BL1)
          + p("M26 50 L31 38 L38 46 L45 33 L53 44 L60 31 L68 44 L76 34 L82 46 L89 38 L94 50Z", "#fff") + p("M45 33 L53 44 L49 50 H41Z M76 34 L82 46 L80 50 H70Z M31 38 L38 46 L36 50 H29Z", "#d5dcf5") : "")
      + r(23, 48, 74, 31, 2, U("a")) + bodyDeco + r(85, 48, 12, 31, 2, dk, 'opacity=".16"') + r(23, 48, 74, open ? 3 : 5, 0, "#000", 'opacity=".24"') + r(23, 75.5, 74, 3.5, 1.5, "#000", 'opacity=".2"')
      + (open ? `<g transform="translate(-5 -10) rotate(-12 19 49)">${lid}</g>` : lid)
      + tw(13, 24, 6, 0, "#fff") + tw(107, 28, 5, .9, "#fff") + (k === "efsane" ? tw(60, 14, 7, .4, "#fff") + tw(30, 70, 4, 1.4, "#fff") : ""); };
  const chest = (k, open) => url("c_" + k + (open ? "1" : "0"), "0 0 120 90", () => chestSvg(k, open));

  /* ---------- 5) STİL ---------- */
  const css = `
  #career.az .topbar{gap:6px;padding:calc(var(--st) + 10px) 12px 10px}
  #career.az .topbar .wal{flex:1 1 0;min-width:0;max-width:124px;height:36px;margin-left:16px;padding:0 8px 0 22px;justify-content:center;border:0;border-image:none;border-radius:13px;font-size:17px;
    background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,.02) 55%),#131b49;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.16),inset 0 -9px 12px rgba(0,0,0,.28),0 3px 0 #060a20}
  #career.az .topbar .wal::after{content:"";position:absolute;left:26px;right:12px;bottom:4px;height:2px;border-radius:2px;background:var(--wc,#ffc83d);opacity:.75;box-shadow:0 0 8px var(--wc,#ffc83d)}
  #career.az .topbar .wal:nth-child(1){--wc:#ffc83d} #career.az .topbar .wal.gem{--wc:#62d4ff;max-width:96px} #career.az .topbar .wal:nth-child(3){--wc:#ff8a5c}
  #career.az .topbar .wal img,#career.az .topbar .wal.gem img{left:-17px;width:38px;height:38px;margin-top:-19px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.45))}
  #career.az .topbar .iconbtn{width:40px;height:40px;border-radius:14px;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,.03) 55%),#1a2460;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2),0 3px 0 #060a20}
  #career.az .topbar .iconbtn>*{margin-top:0} #career.az .topbar .iconbtn img{width:24px;height:24px}
  #career.az .nav{height:calc(70px + var(--sbm));border:0;border-image:none;border-radius:24px 24px 0 0;background:linear-gradient(180deg,#1d2868,#0c1136 70%);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.22),inset 0 12px 18px rgba(120,150,255,.08),0 -10px 26px rgba(0,0,0,.5)}
  #career.az .nav::before{display:none}
  #career.az .nav>button{height:62px;padding-bottom:9px;font-size:10.5px;letter-spacing:.5px;color:#8f9bd6}
  #career.az .nav .nv-ic{width:54px;height:40px}
  #career.az .nav .nv-ic img{width:36px;height:36px;filter:saturate(.8) brightness(.92)}
  #career.az .nav>button.on{color:#fff}
  #career.az .nav>button.on .nv-ic{height:44px;margin-bottom:0;background:radial-gradient(closest-side,rgba(98,160,255,.6),rgba(98,160,255,0));transform:translateY(-5px) scale(1.14)}
  #career.az .nav>button.on .nv-ic img{width:38px;height:38px;margin-top:0;filter:drop-shadow(0 3px 4px rgba(0,0,0,.4))}
  #career.az .nav>button.on>span:last-of-type{margin-top:-3px}
  #career.az .nav>button.on:not(.playfab)::after{content:"";position:absolute;left:50%;bottom:3px;width:24px;height:3px;margin-left:-12px;border-radius:2px;background:#ffc83d;box-shadow:0 0 9px #ffc83d}
  #career.az .nav .playfab{font-size:12.5px;color:#fff;letter-spacing:1px;padding-bottom:7px}
  #career.az .playfab::before{top:-62px}
  #career.az .orb{top:-50px;width:76px;height:76px;margin-left:-38px;border-radius:50%;background:radial-gradient(circle at 34% 26%,#ffd9a0,#ff8f24 46%,#c04a00);box-shadow:0 0 0 5px #0f153f,0 0 0 7px rgba(255,200,61,.8),0 10px 20px rgba(255,120,20,.5),inset 0 -8px 12px rgba(120,40,0,.45)}
  #career.az .orb img{width:50px;height:50px;margin-top:0;filter:drop-shadow(0 3px 3px rgba(90,30,0,.6))}
  #career.az .playfab.inj .orb,#career.az .playfab.lowe .orb{background:radial-gradient(circle at 34% 26%,#ffb0be,#ff4d6a 46%,#a8102c);box-shadow:0 0 0 5px #0f153f,0 0 0 7px rgba(255,120,140,.8),0 10px 20px rgba(255,60,90,.45),inset 0 -8px 12px rgba(100,0,20,.45)}
  #career.az #vShop .stabs{gap:0;margin:0 -14px;padding:8px 12px 12px}
  #career.az #vShop .stabs::before{content:"";position:absolute;left:10px;right:10px;top:6px;bottom:10px;border-radius:18px;background:#111944;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12),inset 0 6px 12px rgba(0,0,0,.35);z-index:-1}
  #career.az #vShop .stab{position:relative;gap:0;padding:7px 1px 6px;margin:2px;border:0;border-radius:14px;background:none;color:#8f9bd6;font-size:10.5px;letter-spacing:.3px;box-shadow:none;transition:color .15s}
  #career.az #vShop .stab img.mz-tab{width:40px;height:30px;margin:0;filter:saturate(.45) brightness(.8)}
  #career.az #vShop .stab.on{color:#fff;background:linear-gradient(180deg,var(--t1,#5a8cff),var(--t2,#2a50d0));box-shadow:inset 0 1.5px 0 rgba(255,255,255,.45),0 3px 0 rgba(0,0,0,.35),0 6px 16px var(--tg,rgba(60,110,255,.5))}
  #career.az #vShop .stab.on img.mz-tab{filter:drop-shadow(0 2px 3px rgba(0,0,0,.35));transform:scale(1.12)}
  #career.az #vShop .stab[data-stab="perf"]{--t1:#ffb43a;--t2:#e06a00;--tg:rgba(255,150,30,.5)} #career.az #vShop .stab[data-stab="acc"]{--t1:#ff7a7a;--t2:#c8262e;--tg:rgba(255,80,90,.45)}
  #career.az #vShop .stab[data-stab="kendine"]{--t1:#b98cff;--t2:#6a34d8;--tg:rgba(150,90,255,.5)} #career.az #vShop .stab[data-stab="family"]{--t1:#ff7aa8;--t2:#d02a66;--tg:rgba(255,80,140,.45)} #career.az #vShop .stab[data-stab="gem"]{--t1:#5ad0ff;--t2:#1f6ae0;--tg:rgba(60,150,255,.5)}

  .at{display:flex;flex-direction:column;gap:12px;font-family:var(--ui);padding-top:4px}
  .at-hero{position:relative;border-radius:20px;padding:14px;color:#fff;background:radial-gradient(120% 90% at 85% 0%,rgba(98,160,255,.35),rgba(98,160,255,0) 60%),linear-gradient(160deg,#1c2a78,#0f1648);box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),0 5px 0 #070b24}
  .at-top{display:flex;align-items:center;gap:12px}
  .at-ring{position:relative;flex:none;width:86px;height:86px}
  .at-ring svg{width:100%;height:100%;transform:rotate(-90deg)}
  .at-ring div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
  .at-ring b{font-family:var(--display);font-style:italic;font-weight:800;font-size:30px}
  .at-ring small{font-size:9.5px;font-weight:800;letter-spacing:.8px;color:#a9b6ea;margin-top:1px}
  .at-h{flex:1;min-width:0}
  .at-h h3{margin:0;font-family:var(--display);font-style:italic;font-weight:800;font-size:25px;letter-spacing:.6px;line-height:1}
  .at-h p{margin:4px 0 0;font-size:12.5px;line-height:1.3;color:#c6d0fa;font-weight:600} .at-h p b{color:#ffe08a}
  .at-days{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:6px;margin-top:12px}
  .at-day{position:relative;border-radius:12px;padding:6px 4px 5px;text-align:center;background:rgba(6,10,36,.5);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12);font-weight:800;font-size:10.5px;letter-spacing:.6px;color:#8f9bd6;line-height:1.15}
  .at-day b{display:block;font-size:17px;line-height:1.1;color:#fff}
  .at-day.done{background:linear-gradient(180deg,#2ee59d,#0f9f63);color:#06321f;box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),0 3px 0 #06603a} .at-day.done b{color:#06321f}
  .at-day.now{box-shadow:inset 0 0 0 2px #ffc83d,0 0 14px rgba(255,200,61,.4);color:#ffe08a;animation:atNow 1.6s ease-in-out infinite}
  .at-day.ad{box-shadow:inset 0 0 0 1.5px rgba(180,120,255,.7);color:#d9c2ff}
  @keyframes atNow{50%{box-shadow:inset 0 0 0 2px #ffc83d,0 0 22px rgba(255,200,61,.75)}}
  .at .bonus{display:flex;flex-wrap:wrap;gap:5px;margin:10px 0 0}
  .at-sec{display:flex;align-items:center;gap:8px;margin:4px 2px -4px;font-family:var(--display);font-style:italic;font-weight:800;font-size:18px;letter-spacing:.8px;color:#fff}
  .at-sec::after{content:"";flex:1;height:2px;border-radius:2px;background:linear-gradient(90deg,rgba(255,255,255,.3),rgba(255,255,255,0))}
  .at-sec small{font-family:var(--ui);font-style:normal;font-size:11px;font-weight:700;letter-spacing:0;color:#a9b6ea}
  .at-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px}
  .at-card{position:relative;display:flex;flex-direction:column;text-align:left;padding:0 0 10px;border-radius:18px;overflow:hidden;color:#fff;font-family:var(--ui);background:#131b49;box-shadow:inset 0 0 0 2px rgba(255,255,255,.12),0 5px 0 #070b24;transition:transform .08s}
  .at-card:active{transform:translateY(3px)}
  .at-card:disabled{opacity:.5}
  .at-st{position:relative;height:96px;background:radial-gradient(90% 90% at 50% 100%,color-mix(in srgb,var(--c) 55%,transparent),transparent 70%),linear-gradient(180deg,#0b1038,#151e56)}
  .at-st img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
  .at-lv{position:absolute;left:8px;top:8px;min-width:38px;padding:2px 7px 1px;border-radius:10px;background:var(--c);color:#fff;font-family:var(--display);font-style:italic;font-weight:800;font-size:22px;line-height:1.1;text-align:center;box-shadow:0 3px 0 rgba(0,0,0,.35);text-shadow:0 1px 0 rgba(0,0,0,.3)}
  .at-mul{position:absolute;right:8px;top:8px;padding:2px 7px;border-radius:9px;background:#2ee59d;color:#06321f;font-weight:800;font-size:11px}
  .at-card>b{margin:8px 10px 0;font-family:var(--display);font-style:italic;font-weight:800;font-size:19px;letter-spacing:.5px;line-height:1}
  .at-card>small{margin:2px 10px 0;font-size:11px;line-height:1.25;color:#a9b6ea;font-weight:600;min-height:14px}
  .at-bar{margin:7px 10px 0;height:7px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden} .at-bar i{display:block;height:100%;border-radius:4px;background:linear-gradient(90deg,color-mix(in srgb,var(--c) 70%,#fff),var(--c))}
  .at-ft{display:flex;align-items:center;justify-content:space-between;gap:6px;margin:8px 10px 0;font-weight:800;font-size:12px;color:#ffe08a}
  .at-ft img{width:15px;height:15px;vertical-align:-3px}
  .at-go{padding:4px 10px 3px;border-radius:10px;background:var(--c);color:#fff;font-family:var(--display);font-style:italic;font-size:14px;letter-spacing:.6px;box-shadow:0 3px 0 rgba(0,0,0,.35)}
  .at-free{position:relative;display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px 8px 8px;border-radius:18px;text-align:left;color:#fff;font-family:var(--ui);background:linear-gradient(120deg,#ff9a3a,#d8500a);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.4),0 5px 0 #7a2a00}
  .at-free:active{transform:translateY(3px)}
  .at-free img{flex:none;width:92px;height:69px;border-radius:12px;background:rgba(60,14,0,.35)}
  .at-free b{display:block;font-family:var(--display);font-style:italic;font-weight:800;font-size:21px;letter-spacing:.5px;line-height:1}
  .at-free small{display:block;margin-top:3px;font-size:11.5px;line-height:1.25;font-weight:600;color:#ffe9d0}
  .at-free i{margin-left:auto;font-style:normal;font-size:26px;font-weight:800;opacity:.85}
  .at-rec{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .at-r{position:relative;display:flex;align-items:center;gap:8px;padding:8px 10px 8px 8px;border-radius:16px;text-align:left;color:#fff;font-family:var(--ui);background:#131b49;box-shadow:inset 0 0 0 2px rgba(255,255,255,.12),0 4px 0 #070b24}
  .at-r:active{transform:translateY(2px)} .at-r:disabled{opacity:.45}
  .at-r .ic{position:relative;flex:none;width:46px;height:46px;border-radius:12px;display:grid;place-items:center;font-size:24px;background:linear-gradient(180deg,#0b1038,#1a2466)}
  .at-r .ic img{width:40px;height:40px;object-fit:contain}
  .at-r .ic em{position:absolute;right:-5px;top:-5px;min-width:18px;height:18px;padding:0 4px;box-sizing:border-box;border-radius:9px;background:#ff4d6a;color:#fff;font-style:normal;font-weight:800;font-size:11px;line-height:18px;text-align:center}
  .at-r b{display:block;font-size:14px;font-weight:800;line-height:1.1}
  .at-r small{display:block;margin-top:2px;font-size:10.5px;line-height:1.2;color:#a9b6ea;font-weight:600}
  .at-r.wide{grid-column:1/-1}

  #career.az-rt .wal img,#career.az-rt .wal.gem img{width:34px;height:34px;left:-20px;margin-top:-19px}
  #career.az-rt .iconbtn img{width:22px;height:22px}
  #career.az-rt #vShop .stab img.mz-tab{width:40px;height:30px}
  .at.rt .at-hero{border-radius:0;background:none;box-shadow:none;padding:2px 4px 4px}
  .at.rt .at-day{border-radius:5px} .at.rt .at-day.done{box-shadow:inset 0 2px 0 rgba(255,255,255,.5),0 3px 0 #06603a}
  .at.rt .at-sec{text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .at.rt .at-card{border-radius:0;overflow:visible;background:none;box-shadow:none;color:var(--ink);padding:0 0 2px}
  .at.rt .at-st{border-radius:8px;height:92px;box-shadow:inset 0 0 0 2px #1b2550}
  .at.rt .at-st img{border-radius:8px}
  .at.rt .at-lv,.at.rt .at-go,.at.rt .at-mul{border-radius:5px;box-shadow:0 3px 0 rgba(0,0,0,.45)}
  .at.rt .at-card>b{margin:8px 2px 0;color:var(--ink)} .at.rt .at-card>small{margin:2px 2px 0;color:var(--ink2)}
  .at.rt .at-bar{margin:7px 2px 0;border-radius:2px;height:8px;background:rgba(27,37,80,.16);box-shadow:inset 0 0 0 1.5px rgba(27,37,80,.35)} .at.rt .at-bar i{border-radius:0}
  .at.rt .at-ft{margin:8px 2px 0;color:#b85c00}
  .at.rt .at-free{border-radius:0;box-shadow:none;background:none;padding:2px 6px 4px 2px}
  .at.rt .at-free img{border-radius:6px}
  .at.rt .at-free.pn{border-image-source:url(assets/ui/pn-orange.png)}
  .at.rt .at-r{border-radius:0;background:none;box-shadow:none;color:var(--ink);padding:0 2px 2px 0}
  .at.rt .at-r small{color:var(--ink2)} .at.rt .at-r .ic{border-radius:6px;box-shadow:inset 0 0 0 2px #1b2550}
  /* 12 Ara 2026 (kullanıcı: "köşeli retroya geç, kalanları da çevir"): mağaza, Yaşam ve sandık ekranındaki yuvarlak cam kutular oyunun köşeli panellerine döner */
  #career.az-rt [class^="mz-"],#career.az-rt [class*=" mz-"],#career.az-rt [class^="yz-"],#career.az-rt [class*=" yz-"]{border-radius:5px!important}
  #career.az-rt .mz-stage,#career.az-rt .yz-sc,#career.az-rt .yz-old img,#career.az-rt .mz-style canvas{border-radius:7px!important}
  #career.az-rt .mz-style{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-navy.png) 40 40 56 fill/12px 12px 17px stretch;padding:0 2px}
  #career.az-rt .mz-ea{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-royal.png) 40 40 56 fill/12px 12px 17px stretch;padding:0 4px}
  #career.az-rt .tcard img.at-th{right:-7px;top:-8px;width:56px;height:41px;object-fit:cover;border-radius:5px;outline:2px solid #1b2550;filter:none;background:linear-gradient(180deg,#1c2a66,#0f1740);box-shadow:0 3px 0 rgba(27,37,80,.28)}
  #career.az-rt .rcard .r-ic img.at-th{width:36px;height:36px;margin-top:2px;object-fit:cover;border-radius:5px;outline:2px solid rgba(255,255,255,.28);background:#0f1740}
  #career.az-rt .free-card .fc-ic img.at-th{width:58px;height:42px;object-fit:cover;border-radius:5px;outline:2px solid rgba(27,37,80,.85);background:linear-gradient(180deg,#1c2a66,#0f1740)}
  #career.az-rt #vShop .stab{border-radius:0;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:8px 6px 12px;border-image:url(assets/ui/pn-navy.png) 40 40 56 fill/8px 8px 12px stretch;padding:0 0 1px;color:#c3ccf5}
  #career.az-rt #vShop .stab.on{border-image-source:url(assets/ui/pn-white.png);color:var(--ink);box-shadow:none}
  #career.az-rt .mz-cool header>b{color:var(--ink);text-shadow:none} #career.az-rt .mz-cool header>span{color:var(--ink2)} #career.az-rt .mz-cool header>span b{color:var(--ink)}
  #career.az-rt .mz-dr{border-radius:6px!important;background:#e3ecff;box-shadow:inset 0 0 0 2px rgba(27,37,80,.22)}
  #career.az-rt .mz-dr.sup{background:#efe2ff;box-shadow:inset 0 0 0 2px rgba(110,50,190,.32)}
  #career.az-rt .mz-dh{min-height:68px;align-items:flex-start}
  #career.az-rt .mz-dh b{color:var(--ink)} #career.az-rt .mz-dh p,#career.az-rt .mz-dr.sup .mz-dh p{color:var(--ink2)}
  #career.az-rt .mz-can>i{background:#1b2550;color:#fff}
  #career.az-rt .mz-db .mz-need>i{background:rgba(27,37,80,.16)} #career.az-rt .mz-db .mz-ok{color:#0c8a55}
  #career.az-rt .mz-cool{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-white.png) 40 40 56 fill/12px 12px 17px stretch;padding:0 0 2px}
  #career.az-rt .mz-cool::before{display:none}
  #career.az-rt .mz-col{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-navy.png) 40 40 56 fill/12px 12px 17px stretch;padding:0 0 2px}
  #career.az-rt .yz-hero{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-navy.png) 40 40 56 fill/12px 12px 17px stretch;overflow:visible}
  #career.az-rt .yz-hero::after{display:none}
  #career.az-rt .yz-cap{background:none;padding:8px 4px 0}
  #career.az-rt .yz-tile{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-royal.png) 40 40 56 fill/12px 12px 17px stretch;padding:0 4px 0 0}
  #azChest.rt .cz-item{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-navy.png) 40 40 56 fill/12px 12px 17px stretch;box-shadow:0 0 34px color-mix(in srgb,var(--rc) 60%,transparent);padding:0 2px}
  #azChest.rt .cz-item .im,#azChest.rt .cz-item .rr,#azChest.rt .cz-odds div{border-radius:5px}
  #azChest.rt .cz-btns button{border-radius:6px}
  .cz-panel.rt{border-radius:0;background:none;box-shadow:none;padding:2px 2px 2px} .cz-panel.rt .cz-c{border-radius:6px}
  .cz-panel{border-radius:20px;padding:12px 10px 10px;margin-bottom:12px;color:#fff;font-family:var(--ui);background:radial-gradient(110% 80% at 50% 0%,rgba(255,200,61,.22),rgba(255,200,61,0) 65%),linear-gradient(160deg,#241a62,#10143f);box-shadow:inset 0 0 0 2px rgba(255,255,255,.14),0 5px 0 #070b24}
  .cz-panel h3{margin:0 4px;font-family:var(--display);font-style:italic;font-weight:800;font-size:22px;letter-spacing:.8px;line-height:1}
  .cz-panel>p{margin:3px 4px 9px;font-size:11.5px;line-height:1.3;color:#c6d0fa;font-weight:600}
  .cz-row{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  .cz-c{position:relative;display:flex;flex-direction:column;align-items:center;padding:4px 3px 7px;border-radius:15px;color:#fff;font-family:var(--ui);background:rgba(6,10,36,.55);box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--c) 70%,transparent)}
  .cz-c:active{transform:translateY(2px)}
  .cz-c img{width:100%;aspect-ratio:4/3}
  .cz-c b{font-size:11.5px;font-weight:800;line-height:1.1;text-align:center}
  .cz-c span{margin-top:5px;padding:3px 8px 2px;border-radius:9px;font-weight:800;font-size:12px;line-height:1.2;background:rgba(255,255,255,.12)}
  .cz-c span img{width:14px;height:14px;aspect-ratio:auto;vertical-align:-2px}
  .cz-c.free span{background:linear-gradient(180deg,#2ee59d,#0f9f63);color:#06321f;animation:atNow 1.6s ease-in-out infinite}
  .cz-c.wait span{color:#8f9bd6}
  .cz-c.free::after{content:"1";position:absolute;right:-3px;top:-3px;width:20px;height:20px;border-radius:10px;background:#ff4d6a;font-weight:800;font-size:12px;line-height:20px;text-align:center}
  .az-rar{position:absolute;right:6px;top:6px;z-index:2;padding:2px 6px 1px;border-radius:7px;background:rgba(88,184,255,.95);color:#0d2a70;font-family:var(--ui);font-weight:800;font-size:9.5px;letter-spacing:.6px;line-height:1.3}
  #dolap .dol-ch button em.az-or{color:#58b8ff}
  #azChest{position:fixed;inset:0;z-index:9990;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;box-sizing:border-box;font-family:var(--ui);color:#fff;background:radial-gradient(80% 60% at 50% 42%,color-mix(in srgb,var(--c) 38%,#0a0e30),#05071c 78%);animation:czIn .2s ease-out}
  @keyframes czIn{from{opacity:0}}
  #azChest h2{margin:0;font-family:var(--display);font-style:italic;font-weight:800;font-size:32px;letter-spacing:1px;line-height:1;text-align:center}
  #azChest .cz-sub{margin:5px 0 0;font-size:13px;font-weight:600;color:#c6d0fa;text-align:center;min-height:17px}
  .cz-stage{position:relative;width:min(78vw,300px);aspect-ratio:4/3;margin:8px 0}
  .cz-stage>img{position:absolute;inset:0;width:100%;height:100%}
  /* 12 Ara 2026 (kullanıcı: "kutu açılış animasyonlarını güzelleştirelim, tatmin edici olsun"): üç evre.
     sars (1 sn): kutu hızlanarak sallanır, altında nadirlik renginde ışık büyür, kapak aralığından ışık sızar
     patla (0,65 sn): beyaz parlama, kapak açılır, ışık huzmesi yükselir, parçacıklar saçılır, ışık topu yukarı çıkar
     sonuç: kart aşağıdan fırlar, üstünden parıltı geçer, nadirlik yıldızları tek tek yanar, çevrede kıvılcımlar */
  .cz-stage.shake{animation:czShake 1.25s linear}
  @keyframes czShake{0%{transform:none}6%{transform:translateY(-16px) rotate(-5deg) scale(1.04)}13%{transform:scale(1.1,.9) translateY(4px)}19%{transform:none}27%{transform:none}
    33%{transform:translateY(-22px) rotate(6deg) scale(1.07)}40%{transform:scale(1.14,.86) translateY(6px)}46%{transform:scale(1.03)}50%{transform:scale(1.03)}
    55%{transform:translateY(-27px) rotate(-8deg) scale(1.1)}61%{transform:scale(1.18,.84) translateY(7px)}66%{transform:rotate(7deg) scale(1.1)}71%{transform:rotate(-8deg) translateY(-8px) scale(1.13)}76%{transform:rotate(9deg) scale(1.15)}
    81%{transform:rotate(-10deg) translateY(-11px) scale(1.17)}86%{transform:rotate(10deg) scale(1.19)}91%{transform:rotate(-11deg) translateY(-13px) scale(1.21)}96%{transform:rotate(9deg) scale(1.23)}100%{transform:scale(1.28,.76) translateY(10px)}}
  .cz-stage.shake::before,.cz-stage.burst::before{content:"";position:absolute;inset:6% -8% -14%;border-radius:50%;background:radial-gradient(closest-side,color-mix(in srgb,var(--rc) 80%,#fff),transparent);animation:czGlow 1.25s ease-in both}
  .cz-stage.burst::before{animation:none;opacity:.9;transform:scale(1.5)}
  @keyframes czGlow{from{opacity:0;transform:scale(.4)}60%{opacity:.5}to{opacity:.95;transform:scale(1.3)}}
  .cz-stage.shake::after{content:"";position:absolute;left:17%;right:15%;top:52.4%;height:4px;border-radius:3px;background:#fff;box-shadow:0 0 16px 6px var(--rc),0 0 4px 1px #fff;animation:czSeam 1.25s ease-in both;z-index:2}
  @keyframes czSeam{0%,35%{opacity:0;transform:scaleX(.15)}70%{opacity:.8;transform:scaleX(.8)}100%{opacity:1;transform:scaleX(1)}}
  .cz-stage.burst>img{animation:czPunch .75s cubic-bezier(.2,1.6,.4,1) both}
  @keyframes czPunch{0%{transform:scale(1.28,.76) translateY(10px)}28%{transform:scale(.9,1.3) translateY(-16px)}58%{transform:scale(1.08,.94)}100%{transform:none}}
  .cz-flash{position:fixed;inset:0;z-index:5;background:radial-gradient(closest-side,#fff,color-mix(in srgb,var(--rc) 70%,#fff));pointer-events:none;animation:czFlash .6s ease-out both}
  @keyframes czFlash{from{opacity:.95}to{opacity:0}}
  .cz-beam{position:absolute;left:50%;bottom:44%;width:62%;height:130vh;margin-left:-31%;transform-origin:50% 100%;pointer-events:none;background:linear-gradient(0deg,color-mix(in srgb,var(--rc) 80%,#fff),color-mix(in srgb,var(--rc) 55%,transparent) 30%,transparent 88%);clip-path:polygon(32% 100%,68% 100%,100% 0,0 0);animation:czBeam .75s ease-out both}
  @keyframes czBeam{0%{opacity:0;transform:scaleX(.15)}30%{opacity:1;transform:scaleX(1)}100%{opacity:.7;transform:scaleX(1.2)}}
  .cz-orb{position:absolute;left:50%;top:40%;width:70px;height:70px;margin:-35px;border-radius:50%;z-index:3;background:radial-gradient(closest-side,#fff 30%,var(--rc) 62%,transparent);animation:czRise .75s cubic-bezier(.25,.9,.4,1) both}
  @keyframes czRise{from{transform:translateY(46px) scale(.25);opacity:0}35%{opacity:1}to{transform:translateY(-96px) scale(1.7);opacity:1}}
  .cz-p{position:absolute;left:50%;top:46%;width:9px;height:9px;margin:-4px;border-radius:2px;z-index:3;pointer-events:none;background:var(--pc,var(--rc));animation:czFly var(--pt,.7s) cubic-bezier(.15,.7,.3,1) both}
  @keyframes czFly{from{transform:translate(0,0) scale(1.5) rotate(0);opacity:1}70%{opacity:1}to{transform:translate(var(--dx),var(--dy)) scale(.2) rotate(300deg);opacity:0}}
  .cz-tw{position:absolute;z-index:0;width:14px;height:14px;pointer-events:none;background:var(--rc);clip-path:polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%);animation:czTw 1.8s ease-in-out infinite}
  @keyframes czTw{0%,100%{transform:scale(0) rotate(0);opacity:0}50%{transform:scale(1) rotate(90deg);opacity:1}}
  .cz-stars{position:relative;z-index:1;display:flex;gap:5px;justify-content:center;height:26px;margin:6px 0 2px}
  .cz-stars i{width:24px;height:24px;background:var(--rc);clip-path:polygon(50% 2%,62% 36%,98% 37%,69% 59%,80% 94%,50% 73%,20% 94%,31% 59%,2% 37%,38% 36%);filter:drop-shadow(0 0 6px var(--rc));animation:czStar .45s cubic-bezier(.2,1.8,.4,1) both}
  @keyframes czStar{from{transform:scale(0) rotate(-140deg);opacity:0}}
  .cz-item::after{content:"";position:absolute;inset:0;border-radius:20px;pointer-events:none;background:linear-gradient(115deg,transparent 38%,rgba(255,255,255,.75) 50%,transparent 62%);background-size:260% 100%;animation:czShine 1.1s .35s ease-out both}
  @keyframes czShine{from{background-position:130% 0}to{background-position:-60% 0}}
  .cz-item .im img,.cz-item .im>*{animation:czBob 2.6s ease-in-out .6s infinite}
  @keyframes czBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
  #azChest.quake{animation:czQuake .5s linear}
  @keyframes czQuake{0%,100%{transform:none}15%{transform:translate(-7px,4px)}30%{transform:translate(7px,-5px)}45%{transform:translate(-6px,-3px)}60%{transform:translate(5px,4px)}80%{transform:translate(-3px,2px)}}
  .cz-rays{position:absolute;left:50%;top:50%;width:150vmax;height:150vmax;margin:-75vmax;pointer-events:none;border-radius:50%;opacity:0;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--rc) 55%,transparent) 0 9deg,transparent 9deg 22deg);-webkit-mask:radial-gradient(closest-side,#000 8%,transparent 62%);mask:radial-gradient(closest-side,#000 8%,transparent 62%)}
  .cz-rays.on{opacity:1;animation:czSpin 14s linear infinite,czIn .5s ease-out}
  @keyframes czSpin{to{transform:rotate(360deg)}}
  .cz-item{position:relative;z-index:1;width:min(74vw,270px);padding:10px 12px 12px;border-radius:20px;text-align:center;background:linear-gradient(180deg,#1c2468,#0e1340);box-shadow:inset 0 0 0 2.5px var(--rc),0 0 34px color-mix(in srgb,var(--rc) 60%,transparent),0 6px 0 #05071c;animation:czPop .8s cubic-bezier(.3,.9,.4,1) both,czPulse 2.2s .9s ease-in-out infinite;overflow:hidden}
  @keyframes czPop{0%{transform:perspective(700px) translateY(110px) rotateY(90deg) scale(.25);opacity:0}30%{opacity:1}62%{transform:perspective(700px) translateY(-14px) rotateY(-14deg) scale(1.09)}82%{transform:perspective(700px) rotateY(6deg) scale(.98)}100%{transform:none}}
  @keyframes czPulse{0%,100%{box-shadow:inset 0 0 0 2.5px var(--rc),0 0 30px color-mix(in srgb,var(--rc) 55%,transparent),0 6px 0 #05071c}50%{box-shadow:inset 0 0 0 2.5px var(--rc),0 0 62px color-mix(in srgb,var(--rc) 95%,transparent),0 6px 0 #05071c}}
  .cz-ring{position:absolute;left:50%;top:46%;width:60px;height:60px;margin:-30px;border-radius:50%;z-index:2;pointer-events:none;border:5px solid var(--rc);box-shadow:0 0 20px var(--rc),inset 0 0 14px #fff;animation:czRing .75s cubic-bezier(.1,.7,.3,1) both}
  .cz-ring.b{border-color:#fff;border-width:3px;animation-delay:.13s} .cz-ring.c{animation-delay:.26s;border-width:2px}
  @keyframes czRing{from{transform:scale(.3);opacity:1}to{transform:scale(7.5);opacity:0}}
  .cz-rays.pre{opacity:0;animation:czSpin 5s linear infinite,czPre 1.25s ease-in both}
  @keyframes czPre{from{opacity:0}to{opacity:.55}}
  .cz-ttl{animation:czTtl .55s cubic-bezier(.2,1.9,.4,1) both}
  @keyframes czTtl{from{transform:scale(2.6) rotate(-6deg);opacity:0}}
  .cz-item .im{height:118px;display:grid;place-items:center;border-radius:14px;background:radial-gradient(closest-side,color-mix(in srgb,var(--rc) 45%,transparent),transparent)}
  .cz-item .im img{max-width:100%;max-height:118px;object-fit:contain}
  .cz-item .rr{display:inline-block;margin-top:-10px;position:relative;padding:3px 14px 2px;border-radius:10px;background:var(--rc);color:#10143f;font-weight:800;font-size:12px;letter-spacing:1.4px;box-shadow:0 3px 0 rgba(0,0,0,.35)}
  .cz-item b{display:block;margin-top:7px;font-family:var(--display);font-style:italic;font-weight:800;font-size:24px;letter-spacing:.5px;line-height:1.05}
  .cz-item small{display:block;margin-top:3px;font-size:12px;font-weight:600;color:#c6d0fa;line-height:1.3}
  .cz-item small img{width:15px;height:15px;vertical-align:-3px}
  .cz-odds{width:min(88vw,330px);display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:2px 0 4px}
  .cz-odds div{padding:5px 2px 4px;border-radius:10px;text-align:center;background:rgba(255,255,255,.06);box-shadow:inset 0 -3px 0 var(--rc);font-size:9px;font-weight:800;letter-spacing:.4px;color:var(--rc);line-height:1.2}
  .cz-odds div b{display:block;font-size:14px;color:#fff;letter-spacing:0} .cz-odds div.z{opacity:.35}
  .cz-note{width:min(88vw,330px);margin:0 0 10px;font-size:10.5px;line-height:1.35;color:#8f9bd6;text-align:center;font-weight:600}
  .cz-btns{display:flex;flex-direction:column;gap:8px;width:min(88vw,330px)}
  .cz-btns button{padding:11px 10px 9px;border-radius:15px;font-family:var(--display);font-style:italic;font-weight:800;font-size:20px;letter-spacing:.8px;color:#fff;line-height:1.1}
  .cz-btns button img{width:20px;height:20px;vertical-align:-3px}
  .cz-go{background:linear-gradient(180deg,#3ff0ac,#0f9f63);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),0 4px 0 #06603a;color:#06321f!important}
  .cz-go.g{background:linear-gradient(180deg,#5ad0ff,#1f6ae0);box-shadow:inset 0 1.5px 0 rgba(255,255,255,.5),0 4px 0 #0d2f7a;color:#fff!important}
  .cz-x{background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.2);font-size:16px!important}
  .cz-btns button:active{transform:translateY(3px)} .cz-btns button:disabled{opacity:.4}`;
  document.head.insertAdjacentHTML("beforeend", `<style id="azCss">${css}</style>`);

  /* ---------- 6) ÜST ÇUBUK, ALT MENÜ, SEKME ŞERİDİ ---------- */
  const SWAP = [["em/coin.png", "coin"], ["em/gem.png", "gem"], ["em/megaphone.png", "fans"], ["ic/gear.png", "gear"], ["em/stadium.png", "career"], ["em/store.png", "shop"], ["em/house-garden.png", "life"], ["em/ball.png", "ball"]];
  function skin(){
    const cr = $id("career"); if(!cr) return; cr.classList.toggle("az", !RETRO); cr.classList.toggle("az-rt", RETRO);
    cr.querySelectorAll(RETRO ? ".topbar img" : ".topbar img, .nav img").forEach(i => { const s = i.getAttribute("src") || ""; const m = SWAP.find(([f]) => s.endsWith(f)); if(m) i.src = icon(m[1]); });
    cr.querySelectorAll(".nav>button[data-tab] .nv-ic img").forEach(i => { const k = NTAB[i.closest("button").dataset.tab]; if(k){ const u = navIcon(k); if(i.getAttribute("src") !== u) i.src = u; } });
    if(!$id("azGemCss")){ const st = document.createElement("style"); st.id = "azGemCss"; st.textContent = `img[src$="assets/em/gem.png"]{content:url("${icon("gem")}")} img[src$="assets/em/coin.png"]{content:url("${icon("coin")}")} img[src$="assets/em/megaphone.png"]{content:url("${icon("fans")}")} img[src$="assets/em/studio-mic.png"]{content:url("${matchIcon("mic")}")} #career .nav .nv-ic img{width:36px;height:36px;filter:none} #career .nav>button:not(.on) .nv-ic img{opacity:.8} #career .nav>button.on .nv-ic img{width:38px;height:38px}`; document.head.appendChild(st); }
    document.querySelectorAll("#vShop .stabs .stab").forEach(b => { const i = b.querySelector("img"); if(i && TB[b.dataset.stab]){ const u = tab(b.dataset.stab); if(i.src !== u) i.src = u; i.classList.add("mz-tab"); } });
  }

  /* ---------- 7) ANTRENMAN ---------- */
  const SKC = {sut:"#ff7a1a", ucluk:"#e0a000", savunma:"#2b8fe0", hiz:"#12b86a", zip:"#e0389e"};
  /* 12 Ara 2026 (kullanıcı: "antrenman sekmesi de köşeli beyaz retro haline dönsün"): köşeli görünümde oyunun kendi Antrenman düzeni kalır;
     yalnızca kartlardaki simgelerin yerine yeni çizimler gelir. */
  function paintTrainRt(){
    const v = $id("vTrain"); if(!v) return;
    v.querySelectorAll(".tcard[data-train]").forEach(b => { const i = b.querySelector("img.t-ic"), k = b.dataset.train; if(i && TR[k] && !i.classList.contains("at-th")){ i.src = tr(k); i.classList.add("at-th"); } });
    const re = v.querySelector(".rcard[data-rest] .r-ic img"); if(re && !re.classList.contains("at-th")){ re.src = tr("rest"); re.classList.add("at-th"); }
    const fc = v.querySelector(".free-card .fc-ic"); if(fc && !fc.querySelector(".at-th")) fc.innerHTML = `<img class="at-th" src="${tr("free")}" alt="">`;
  }
  function paintTrain(){
    if(RETRO) return paintTrainRt();
    const v = $id("vTrain"); if(!v || !S || v.querySelector(".at")) return;
    const q = s => v.querySelector(s), why = (q(".thead .th-row small") || {}).innerHTML || "", bonus = q(".thead .bonus"), fc = q(".free-card");
    const sk = [...v.querySelectorAll("[data-train]")].map(b => ({k:b.dataset.train, dis:b.disabled}));
    const rec = [...v.querySelectorAll(".rcard")].map(b => { const a = ["rest", "drink", "super", "adrest", "act"].find(n => b.dataset[n] != null), ic = b.querySelector(".r-ic"), n = ic && ic.querySelector("i");
      return {a, val:b.dataset[a], dis:b.disabled, t:(b.querySelector("b") || {}).textContent || "", s:(b.querySelector("small") || {}).innerHTML || "", n:n ? n.textContent : "", ic:ic ? ic.innerHTML.replace(/<i>.*?<\/i>/, "") : ""}; }).filter(x => x.a);
    if(!sk.length) return;
    const en = Math.round(S.energy), used = S.dayUsed || 0, C = 2*Math.PI*36, ecol = en < 35 ? "#ff4d6a" : en < 60 ? "#ffc83d" : "#2ee59d", cost = typeof drillE === "function" ? drillE() : 20;
    /* 13 Ara 2026: haftada 3 ücretsiz gün, reklamla 4. gün */ const TF = typeof TRAIN_FREE !== "undefined" ? TRAIN_FREE : 2;
    const days = Array.from({length:(typeof dayN === "function" ? dayN() : 3)}, (_, i) => i).map(i => { const done = i < used, ad = i === TF && !done && typeof adsOn === "function" && adsOn() && !S.adDay && !(typeof noAds === "function" && noAds()), now = i === used && !ad;
      return `<div class="at-day ${done ? "done" : ad ? "ad" : now ? "now" : ""}">${T("GÜN", "DAY")} ${i + 1}<b>${done ? "✓" : ad ? "📺" : now ? T("SIRADA", "NEXT") : "·"}</b></div>`; }).join("");
    const cards = sk.map(({k, dis}) => { const lv = Math.floor(S.skills[k]), m = trainMult(k), g = fmt1(trainGain(k, 1));
      return `<button class="at-card ${RETRO ? "pn white" : ""}" data-train="${k}" style="--c:${SKC[k] || "#5a8cff"}" ${dis ? "disabled" : ""}><div class="at-st"><img src="${tr(k)}" alt=""><span class="at-lv">${lv}</span>${m > 1 ? `<span class="at-mul">+%${Math.round((m - 1)*100)}</span>` : ""}</div>
        <b>${SKILLS[k].nm}</b><small>${SK_SHORT[k]()}</small><div class="at-bar"><i style="width:${Math.min(100, S.skills[k])}%"></i></div>
        <div class="at-ft"><span>+${g} · −${cost} ${im("bolt")}</span><span class="at-go">${T("ÇALIŞ", "TRAIN")}</span></div></button>`; }).join("");
    const RIC = {rest:`<img src="${tr("rest")}" alt="">`};
    const recs = rec.map((x, i) => `<button class="at-r ${RETRO ? "pn white" : ""} ${rec.length % 2 && i === rec.length - 1 ? "wide" : ""}" data-${x.a}="${x.val}" ${x.dis ? "disabled" : ""}><span class="ic">${RIC[x.a] || x.ic}${x.n ? `<em>${x.n}</em>` : ""}</span><div><b>${x.t}</b><small>${x.s}</small></div></button>`).join("");
    const PN = RETRO ? "pn" : "", PW = RETRO ? "pn white" : "";
    v.innerHTML = `<div class="at ${RETRO ? "rt" : ""}">
      <section class="at-hero ${PN}"><div class="at-top"><div class="at-ring"><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="36" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="9"/><circle cx="43" cy="43" r="36" fill="none" stroke="${ecol}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${(C*en/100).toFixed(1)} ${C.toFixed(1)}"/></svg><div><b>${en}</b><small>${T("ENERJİ", "ENERGY")}</small></div></div>
        <div class="at-h"><h3>${T("ANTRENMAN", "TRAINING")}</h3><p>${why}</p></div></div><div class="at-days">${days}</div>${bonus ? bonus.outerHTML : ""}</section>
      <div class="at-sec">${T("BECERİLER", "SKILLS")}<small>${T("3/3 yaparsan en çok gelişirsin", "go 3/3 for the biggest gain")}</small></div>
      <div class="at-grid">${cards}</div>
      ${fc ? `<button class="at-free ${RETRO ? "pn orange-rt" : ""}" data-act="free"><img src="${tr("free")}" alt=""><div><b>${T("SERBEST ÇALIŞMA", "FREE PRACTICE")}</b><small>${T("Saha, saat ve havayı seç · enerji harcamaz", "Pick court, time and weather · no energy")}</small></div><i>›</i></button>` : ""}
      ${recs ? `<div class="at-sec">${T("TOPARLAN", "RECOVER")}</div><div class="at-rec">${recs}</div>` : ""}</div>`;
    if(typeof emoSweep === "function") emoSweep(v);
  }

  /* ---------- 8) SANDIKLAR ---------- */
  const RAR = [{get nm(){ return T("SIRADAN", "COMMON"); }, c:"#3b85f2"}].concat((window.EA && EA.TIERS || []).slice(1));
  const DUP = [0, 40, 70, 130, 130, 260]   /* 16 Ara 2026: 6 kademe (gizemli eklendi) */, EAOK = !!(window.EA && EA.pGrant);
  /* 12 Ara 2026 (kullanıcı: "her gün 1 olsun, kutuların değeri olsun; gerçek hayatta 1 gün"): haklar oyun haftasına değil gerçek güne bağlı (today(): saat geri alınırsa yeni gün sayılmaz) */
  const wkKey = () => "d:" + (typeof today === "function" ? today() : new Date().toDateString()), tok = () => (S.chest && S.chest.tok) | 0, freeReady = () => tok() > 0 || !(S.chest && S.chest.free === wkKey());   // tok: günlük görevlerden gelen ücretsiz kutu hakkı
  const ORD = [{o:"bandana"}, {o:"bileklik"}, {o:"corap"}, {o:"shoe", m:0}, {o:"shoe", m:1}, {o:"shoe", m:2}, {o:"shoe", m:3}];
  if(typeof SHOES !== "undefined") SHOES.forEach((sh, i) => { if(sh.std) ORD.push({o:"shoe", m:i}); });   // 12 Ara 2026: sıradan desenli modeller de sandıktan çıkar
  const ordOwn = x => x.o === "shoe" ? !!(S.acc.ayakkabi && S.acc.ayakkabi.own && S.acc.ayakkabi.own.includes(x.m)) : !!S.acc[x.o];
  const ordNm = x => x.o === "shoe" ? `${SHOES[x.m].nm} ${T("Ayakkabı", "Sneakers")}` : ACC.find(a => a.id === x.o).nm;
  const pick = l => l[Math.floor(Math.random()*l.length)];
  function roll(kind){
    const od = CH[kind].odds; let x = Math.random()*od.reduce((a, b) => a + b, 0), rr = 0; for(let i = 0; i < od.length; i++){ if(x < od[i]){ rr = i; break; } x -= od[i]; }
    if(rr > 0 && EAOK){
      const all = EA.kitFx().filter(fx => EA.fxTier(fx) === rr).flatMap(fx => EA.ALLP.map(pc => ({p:pc, fx}))), free = all.filter(q => !EA.pOwns(q.p, q.fx));
      if(free.length){ const w = free.flatMap(q => q.p === "ayakkabi" ? [q] : [q, q]), q = pick(w); return {r:rr, t:"piece", p:q.p, fx:q.fx, nm:EA.pName(q.p, q.fx), img:EA.pThumb(q.p, q.fx)}; }
      if(all.length){ const q = pick(all); return {r:rr, t:"dup", gems:DUP[rr], nm:EA.pName(q.p, q.fx), img:EA.pThumb(q.p, q.fx)}; }
      rr = 0; }
    const free = ORD.filter(q => !ordOwn(q));
    if(free.length && Math.random() < .6){ const q = pick(free); return {r:0, t:"ord", o:q, nm:ordNm(q), img:q.o === "shoe" ? ordShoe(q.m) : ord(q.o)}; }
    if(Math.random() < .3) return {r:0, t:"drink", nm:T("Enerji İçeceği", "Energy Drink"), html:typeof shopImg === "function" ? shopImg("drink") : "🥤"};
    const n = Math.round(250*(LG_PRICE[S.league] || 1)*(.8 + Math.random()*.6)/10)*10; return {r:0, t:"coin", n, nm:fmtN(n) + " " + T("Para", "Coins"), img:icon("coin")};
  }
  function grant(x){
    if(x.t === "piece") EA.pGrant(x.p, x.fx);
    else if(x.t === "dup") S.gems = (S.gems || 0) + x.gems;
    else if(x.t === "coin") S.money += x.n;
    else if(x.t === "drink") S.items.icecek = (S.items.icecek || 0) + 1;
    else if(x.o.o === "shoe"){ const a = S.acc.ayakkabi = S.acc.ayakkabi || {own:[]}; a.own = [...new Set([...(a.own || []), x.o.m])]; Object.assign(a, {on:true, m:x.o.m}); if(SHOES[x.o.m].c === "team") a.tc = teamColors(S.team).slice(); }
    else S.acc[x.o.o] = Object.assign({}, S.acc[x.o.o], {on:true, m:0, c:2, tc:teamColors(S.team)[0]});
    S.chest = S.chest || {}; S.chest.n = (S.chest.n || 0) + 1;
    if(x.r >= 2) addNews("🎁", () => Lg(`Kutudan <b>${x.nm}</b> çıktı!`, `You pulled <b>${x.nm}</b> from a box!`));
    save(); renderCareer();
  }
  /* 12 Ara 2026 (kullanıcı: "sokak kutusu bir kere ücretsiz, sonra reklamla açılsın; reklamlar şimdilik deneme için 2 saniye olsun"):
     günün ilk kutusu ücretsiz, sonrakiler reklamla (günde en çok AD_MAX). Gerçek reklam servisi bağlıysa o çalışır; yoksa 2 saniyelik deneme reklamı.
     Reklamsız paketi olan reklam izlemeden açar. */
  const AD_MAX = 2, adUsed = () => S.chest && S.chest.adW === wkKey() ? (S.chest.adN | 0) : 0, adLeft = () => Math.max(0, AD_MAX - adUsed());
  function boxAd(done){
    if(typeof noAds === "function" && noAds()) return done();
    if(typeof adsOn === "function" && adsOn()) return showAd(done);
    const o = document.createElement("div"); o.id = "azAd";
    o.style.cssText = "position:fixed;inset:0;z-index:100000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#05070f;color:#fff;font-family:var(--ui);text-align:center";
    o.innerHTML = `<small style="font:800 12px/1 var(--ui);letter-spacing:3px;color:#8fa0d8">${T("DENEME REKLAMI", "TEST AD")}</small><b style="font:800 italic 34px/1 var(--display)">NEXT STAR BASKETBALL</b>
      <span id="azAdN" style="font:800 15px/1 var(--ui);color:#ffd95e">${T("Ödülün 2 saniye sonra geliyor", "Your reward arrives in 2 seconds")}</span>
      <i style="display:block;width:62%;height:8px;border-radius:4px;background:rgba(255,255,255,.14);overflow:hidden"><u id="azAdB" style="display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd95e,#f0a400);transition:width 2s linear"></u></i>`;
    document.body.appendChild(o); requestAnimationFrame(() => requestAnimationFrame(() => { const b = $id("azAdB"); if(b) b.style.width = "100%"; }));
    setTimeout(() => { const n = $id("azAdN"); if(n) n.textContent = T("Ödülün 1 saniye sonra geliyor", "Your reward arrives in 1 second"); }, 1000);
    setTimeout(() => { o.remove(); done(); }, 2000);
  }
  const ktok = k => (S.chest && S.chest.tk && S.chest.tk[k]) | 0;   /* 12 Ara 2026: günlük ödülden gelen kutu hakkı (elmaslı kutular için) */
  const priceTx = k => !CH[k].free && ktok(k) > 0 ? T("ÜCRETSİZ", "FREE") + (ktok(k) > 1 ? " ×" + ktok(k) : "") : CH[k].free ? (freeReady() ? T("ÜCRETSİZ", "FREE") + (tok() > 1 ? " ×" + tok() : "") : adLeft() ? T("Reklamla", "Watch ad") : T("Yarın", "Tomorrow")) : gemTx(CH[k].gem);
  const canOpen = k => ktok(k) > 0 ? true : CH[k].free ? (freeReady() || adLeft() > 0) : (S.gems || 0) >= CH[k].gem;
  function panel(){
    return `<section class="cz-panel ${RETRO ? "pn rt" : ""}"><h3>${T("KUTULAR", "BOXES")}</h3><p>${T("İçinden aksesuar çıkar: sıradandan eşsize. Sokak Kutusu günde bir ücretsiz, sonra günde 2 kez reklamla.", "Accessories inside, from common to ultra. The Street Box is free once a day, then twice a day by watching an ad.")}</p>
      <div class="cz-row">${Object.keys(CH).map(k => `<button class="cz-c ${CH[k].free ? (freeReady() ? "free" : adLeft() ? "" : "wait") : ktok(k) > 0 ? "free" : ""}" data-cz="${k}" style="--c:${CH[k].col}"><img src="${chest(k, 0)}" alt=""><b>${CH[k].nm}</b><span>${priceTx(k)}</span></button>`).join("")}</div></section>`;
  }
  function openChest(kind){
    let st = "ask", res = null; const C0 = CH[kind];
    const old = $id("azChest"); if(old) old.remove();
    const el = document.createElement("div"); el.id = "azChest"; if(RETRO) el.className = "rt"; el.style.setProperty("--c", C0.col); document.body.appendChild(el);
    const odds = () => `<div class="cz-odds">${RAR.map((R, i) => `<div style="--rc:${R.c}" class="${C0.odds[i] ? "" : "z"}">${R.nm}<b>%${String(C0.odds[i]).replace(".", T(",", "."))}</b></div>`).join("")}</div>`;
    const draw = () => {
      if(st === "burst"){ const R = RAR[res.r] || RAR[0], n = 34 + res.r*10, cols = [R.c, "#fff", C0.col, "#ffd86b"];
        el.innerHTML = `<h2>${C0.nm}</h2><p class="cz-sub">…</p><div class="cz-beam"></div><div class="cz-stage burst"><img src="${chest(kind, 1)}" alt=""><span class="cz-ring"></span><span class="cz-ring b"></span>${res.r >= 2 ? `<span class="cz-ring c"></span>` : ""}<span class="cz-orb"></span>${Array.from({length:n}, (_, i) => { const a = -Math.PI*(.08 + .84*Math.random()), d = 90 + Math.random()*190;
          return `<span class="cz-p" style="--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d + 40)}px;--pc:${cols[i % 4]};--pt:${(.5 + Math.random()*.4).toFixed(2)}s;${i % 4 === 0 ? "border-radius:50%;" : i % 4 === 1 ? "width:15px;height:15px;margin:-7px;border-radius:0;clip-path:polygon(50% 0,62% 38%,100% 50%,62% 62%,50% 100%,38% 62%,0 50%,38% 38%);" : ""}"></span>`; }).join("")}</div><div class="cz-flash"></div><div style="height:150px"></div>`;
        return; }
      if(st === "ask" || st === "shake"){ const can = canOpen(kind);
        el.innerHTML = `${st === "shake" ? `<div class="cz-rays pre"></div>` : ""}<h2 style="position:relative">${C0.nm}</h2><p class="cz-sub" style="position:relative">${st === "shake" ? "…" : T("İçinden ne çıkabilir?", "What can it drop?")}</p><div class="cz-stage ${st === "shake" ? "shake" : ""}"><img src="${chest(kind, 0)}" alt=""></div>${odds()}
          <p class="cz-note">${T("Sahip olduğun parça tekrar çıkmaz. O kademede her şey sendeyse elmas iadesi gelir. Ayakkabılar nadirliğine göre Hız ve Şut bonusu verir.", "You never get a piece you already own. If you own everything in a tier, you get gems back. Shoes give Speed and Shot bonuses by rarity.")}</p>
          <div class="cz-btns"><button class="cz-go ${C0.free ? "" : "g"}" data-czo="open" ${st === "shake" || (C0.free && !can) ? "disabled" : ""}>${C0.free ? (freeReady() ? T("ÜCRETSİZ AÇ", "OPEN FREE") : can ? T(`REKLAM İZLE VE AÇ · ${adLeft()}/${AD_MAX}`, `WATCH AD TO OPEN · ${adLeft()}/${AD_MAX}`) : T("YARIN YENİSİ GELİR", "NEW ONE TOMORROW")) : ktok(kind) > 0 ? T("ÜCRETSİZ AÇ", "OPEN FREE") : can ? `${T("AÇ", "OPEN")} · ${gemTx(C0.gem)}` : `${T("ELMAS AL", "GET GEMS")} · ${gemTx(C0.gem)}`}</button><button class="cz-x" data-czo="x">${T("KAPAT", "CLOSE")}</button></div>`; }
      else { const R = RAR[res.r] || RAR[0], sub = res.t === "piece" ? T("Takım parçası · üstüne takıldı", "Set piece · now equipped") : res.t === "dup" ? `${T("Bu kademede her şey sende", "You own this whole tier")} → +${gemTx(res.gems)}`
          : res.t === "ord" ? T("Sıradan aksesuar · üstüne takıldı", "Common accessory · now equipped") : res.t === "drink" ? T("Antrenman sekmesinde kullan", "Use it in the Training tab") : T("Kasana eklendi", "Added to your wallet");
        el.style.setProperty("--rc", R.c);
        el.innerHTML = `<div class="cz-rays on"></div><h2 class="cz-ttl" style="position:relative">${res.r >= 3 ? T("EFSANE!", "LEGENDARY!") : res.r >= 1 ? T("HARİKA!", "GREAT!") : T("KUTU AÇILDI", "BOX OPENED")}</h2><p class="cz-sub" style="position:relative">${C0.nm}</p>
          ${Array.from({length:10}, (_, i) => `<span class="cz-tw" style="left:${8 + (i*37 % 84)}%;top:${14 + (i*53 % 62)}%;animation-delay:${(i*.23).toFixed(2)}s;${i % 3 ? "" : "background:#fff;"}"></span>`).join("")}
          <div class="cz-stars">${Array.from({length:res.r + 1}, (_, i) => `<i style="animation-delay:${(.45 + i*.13).toFixed(2)}s"></i>`).join("")}</div>
          <div class="cz-item"><div class="im">${res.html || `<img src="${res.img}" alt="">`}</div><span class="rr">${R.nm}</span><b>${res.nm}</b><small>${sub}</small></div>
          <div class="cz-btns" style="margin-top:16px;position:relative">${C0.free ? (adLeft() ? `<button class="cz-go" data-czo="again">${T(`REKLAMLA BİR DAHA AÇ · ${adLeft()}/${AD_MAX}`, `OPEN ANOTHER WITH AD · ${adLeft()}/${AD_MAX}`)}</button>` : "") : `<button class="cz-go g" data-czo="again">${ktok(kind) > 0 ? T("ÜCRETSİZ BİR DAHA AÇ", "OPEN ANOTHER FREE") : canOpen(kind) ? `${T("BİR DAHA AÇ", "OPEN ANOTHER")} · ${gemTx(C0.gem)}` : `${T("ELMAS AL", "GET GEMS")} · ${gemTx(C0.gem)}`}</button>`}<button class="cz-x" data-czo="x">${T("TAMAM", "DONE")}</button></div>`; }
      if(typeof emoSweep === "function") emoSweep(el);
    };
    const go = () => {
      if(!C0.free && ktok(kind) > 0){ S.chest.tk[kind]--; return run(); }
      if(!canOpen(kind)){ if(!C0.free){ el.remove(); if(typeof showGemShop === "function") showGemShop(); } return; }
      if(C0.free && !freeReady()){ if(busy) return; busy = true;   // ücretsiz hak bitti: reklam izlenince açılır
        return boxAd(() => { busy = false; if(!el.isConnected || !adLeft()) return; S.chest = S.chest || {}; S.chest.adN = adUsed() + 1; S.chest.adW = wkKey(); run(); }); }
      if(C0.free){ S.chest = S.chest || {}; if(tok() > 0) S.chest.tok--; else S.chest.free = wkKey(); } else if(!gemSpend(C0.gem)) return;
      run();
    };
    let busy = false;
    const run = () => {
      res = roll(kind); grant(res);   // ödül hemen kayda geçer; animasyon yarıda kapansa da kaybolmaz
      el.style.setProperty("--rc", (RAR[res.r] || RAR[0]).c); el.classList.remove("quake");
      st = "shake"; draw(); try{ (SFX.boxShake || SFX.tap)(); if(typeof buzz === "function") buzz(20); }catch(_){}
      setTimeout(() => { if(!el.isConnected) return; st = "burst"; draw(); try{ if(SFX.boxOpen) SFX.boxOpen(res.r); else SFX.buy(); if(typeof buzz === "function") buzz(res.r >= 2 ? 60 : 30); }catch(_){} if(res.r >= 2) el.classList.add("quake");
        setTimeout(() => { if(!el.isConnected) return; st = "res"; draw(); try{ if(res.r >= 1) confetti(res.r >= 3 ? 160 : 90); if(typeof buzz === "function") buzz(15); }catch(_){} }, 750); }, 1250);
    };
    el.addEventListener("click", ev => { const b = ev.target.closest("[data-czo]"); if(!b) return; const k = b.dataset.czo;
      if(k === "x"){ el.remove(); if(typeof renderShop === "function") renderShop(); } else if(k === "open" && st === "ask") go(); else if(k === "again" && st === "res"){ if(C0.free){ go(); } else { st = "ask"; go(); } } });
    draw();
  }

  /* ---------- 9) MAĞAZA › AKSESUAR: sandık paneli, SIRADAN etiketi, yeni çizimler ---------- */
  function paintAcc(){
    const v = $id("vShop"); if(!v || !S || typeof SHOP_TAB === "undefined" || SHOP_TAB !== "acc") return;
    const mz = v.querySelector(".mz"); if(!mz || mz.querySelector(".cz-panel")) return;
    mz.insertAdjacentHTML("afterbegin", panel()); if(typeof emoSweep === "function") emoSweep(mz.querySelector(".cz-panel"));
    mz.querySelectorAll(".mz-card[data-accopen]").forEach(cd => { const id = cd.dataset.accopen, stg = cd.querySelector(".mz-stage"), i = stg && stg.querySelector("img.mz-art");
      if(OR[id] && i) i.src = ord(id); if(stg && !stg.querySelector(".az-rar")) stg.insertAdjacentHTML("afterbegin", `<span class="az-rar">${RAR[0].nm}</span>`); });
    mz.querySelectorAll(".mz-dots span img").forEach((i, n) => { const a = ACC[n]; if(a && OR[a.id]) i.src = ord(a.id); });
  }
  function dolapTag(el){   // dolap: Mağaza grubundaki (sade) çiplerde SIRADAN yazar
    if(!el || !el.querySelectorAll) return;
    el.querySelectorAll(".dol-ch:not(.ea-gem) button").forEach(b => { if(!b.querySelector("em")) b.insertAdjacentHTML("beforeend", `<em class="az-or">${RAR[0].nm}</em>`); });
  }

  /* ---------- 10) BAĞLAMA ---------- */
  const wrap = (name, after) => { const f = window[name]; if(typeof f !== "function") return; window[name] = function(){ const r0 = f.apply(this, arguments); try{ after.apply(this, arguments); }catch(err){ console.error("[arayuz] " + name, err); } return r0; }; };

  /* ---------- 12 Ara 2026 (kullanıcı: "içecek dolabını tekrar yapalım, sütunlar yan yana; elmas sekmesini yeniden yapalım; aksesuarda ilk iki yer beyaz;
     lükste ve hayatımda üstteki gri yerler beyaz; yaşamda ilişkilere kadar olan yukarıyı tekrar yapalım"): köşeli beyaz paneller ---------- */
  const R = "#career.az-rt ";
  const css2 = `
  /* içecek dolabı: her içecek bir şerit, üç seçenek yan yana */
  ${R}.mz-drs{grid-template-columns:1fr;gap:7px}
  ${R}.mz-dr{padding:7px 8px 9px}
  ${R}.mz-dh{min-height:0;align-items:center;gap:8px;margin-bottom:2px}
  ${R}.mz-dh b{font-size:15px} ${R}.mz-dh p{font-size:11.5px;margin-top:2px}
  ${R}.mz-opts{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
  ${R}.mz-opts .mz-db{margin-top:6px}
  ${R}.mz-opts .mz-db .btn{flex-direction:column;justify-content:center;gap:0;padding:1px 0 2px;font-size:15px;line-height:1.15}
  ${R}.mz-opts .mz-db .btn>span{font-size:10.5px;letter-spacing:.5px}
  /* aksesuar: sandıklar ve tarzın */
  ${R}.cz-panel.rt{border-image-source:url(assets/ui/pn-white.png);color:var(--ink)}
  ${R}.cz-panel.rt h3{color:var(--ink)} ${R}.cz-panel.rt>p{color:var(--ink2)}
  ${R}.cz-panel.rt .cz-c{background:#e9eefc;color:var(--ink);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--c) 75%,#1b2550)}
  ${R}.cz-panel.rt .cz-c span{background:#1b2550;color:#fff;border-radius:5px} ${R}.cz-panel.rt .cz-c.wait span{background:#c9d1ea;color:#5a648c}
  ${R}.cz-panel.rt .cz-c.free span{color:#06321f;background:linear-gradient(180deg,#2ee59d,#0f9f63)}
  ${R}.mz-style{border-image-source:url(assets/ui/pn-white.png)!important;color:var(--ink)}
  ${R}.mz-style small{color:var(--ink2)} ${R}.mz-style>div>b{color:#c47a00;text-shadow:none} ${R}.mz-style>div>b span{color:var(--ink)} ${R}.mz-style p{color:var(--ink2)}
  /* lüks ve yaşam: özet karoları ve bölüm seçici */
  ${R}.mz-sum div,${R}.yz-week div{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:8px 8px 12px;border-image:url(assets/ui/pn-white.png) 40 40 56 fill/8px 8px 12px stretch;color:var(--ink);padding:1px 0 0}
  ${R}.mz-sum small,${R}.yz-week small{color:var(--ink2)}
  ${R}.mz-sum b,${R}.yz-week b.zero{color:var(--ink)} ${R}.mz-sum b.pos,${R}.yz-week b{color:#0c8a55} ${R}.mz-sum b.neg,${R}.yz-week b.neg{color:#c8452c}
  ${R}.mz-seg{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:8px 8px 12px;border-image:url(assets/ui/pn-white.png) 40 40 56 fill/8px 8px 12px stretch;color:var(--ink);padding:0}
  ${R}.mz-seg button{color:var(--ink2);border-radius:4px!important} ${R}.mz-seg button.on{color:#3a2600}
  /* yaşam: üst sahne */
  ${R}.yz-hero{border-image-source:url(assets/ui/pn-white.png)!important;color:var(--ink)}
  ${R}.yz-hero>img.yz-sc,${R}.yz-hero>canvas{border-radius:6px!important;box-shadow:0 0 0 2px #1b2550}
  ${R}.yz-cap{color:var(--ink);padding:10px 2px 0} ${R}.yz-cap b{text-shadow:none;color:var(--ink)} ${R}.yz-cap small{color:var(--ink2)}
  ${R}.yz-cap span{border-radius:4px!important;box-shadow:0 2px 0 #a86a0a}
  /* elmas sekmesi */
  ${R}.gs-tab .gs-bal{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-white.png) 40 40 56 fill/12px 12px 17px stretch;color:var(--ink);justify-content:flex-start;gap:10px;margin:0 0 4px;padding:2px 6px;font-size:32px;color:var(--ink)}
  ${R}.gs-tab .gs-bal img{width:46px;height:46px}
  ${R}.gs-tab .gs-bal::after{content:"ELMASIN";margin-left:auto;font:800 11px/1 var(--ui);letter-spacing:1px;color:var(--ink2)}
  ${R}.gs-tab .gs-h{display:inline-block;margin:14px 0 8px;padding:3px 10px 4px;background:#3355d8;color:#fff;border-radius:4px;box-shadow:0 2px 0 #1c2f8a,inset 0 0 0 2px rgba(255,255,255,.35);letter-spacing:1px}
  ${R}.gs-tab .gs-row{border-radius:0!important;background:none;box-shadow:none;border-style:solid;border-color:transparent;border-width:12px 12px 17px;border-image:url(assets/ui/pn-white.png) 40 40 56 fill/12px 12px 17px stretch;color:var(--ink);padding:0 2px;margin:0 0 7px;gap:10px}
  ${R}.gs-tab .gs-row b{color:var(--ink)} ${R}.gs-tab .gs-row small{color:var(--ink2)}
  ${R}.gs-tab .gs-row em{border-radius:5px;box-shadow:0 3px 0 rgba(0,0,0,.28);padding:7px 11px}
  ${R}.gs-tab .gs-row em.p{background:linear-gradient(180deg,#ffd95e,#f0a400)} ${R}.gs-tab .gs-row em.g{background:linear-gradient(180deg,#b5f6ff,#5fd6f0)}
  ${R}.gs-tab .gs-row .gs-x{border-radius:4px}
  ${R}.gz-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:2px}
  ${R}.gz-grid .gs-row{flex-direction:column;text-align:center;margin:0;gap:4px;padding:2px 0 0}
  ${R}.gz-grid .gs-row>img{width:52px;height:52px}
  ${R}.gz-grid .gs-row b{font-size:17px} ${R}.gz-grid .gs-row small{font-size:11px;min-height:28px}
  ${R}.gz-grid .gs-row em{align-self:stretch;justify-content:center;margin-top:4px}
  ${R}.gz-grid .gs-row:last-child:nth-child(odd){grid-column:1/-1;flex-direction:row;text-align:left;gap:10px;padding:0 2px}
  ${R}.gz-grid .gs-row:last-child:nth-child(odd) small{min-height:0} ${R}.gz-grid .gs-row:last-child:nth-child(odd) em{align-self:center;margin-top:0}
  `;
  document.head.insertAdjacentHTML("beforeend", `<style id="azCss2">${css2}</style>`);
  function paintGem(){   // elmas sekmesi: paketler ikişerli ızgarada
    const t = document.querySelector("#vShop .gs-tab"); if(!t || !RETRO || t.querySelector(".gz-grid")) return;
    let g = null; [...t.children].forEach(el => { const pk = el.classList.contains("gs-row") && /^buy:/.test(el.dataset.g || "");
      if(pk){ if(!g){ g = document.createElement("div"); g.className = "gz-grid"; t.insertBefore(g, el); } g.appendChild(el); } else g = null; });
  }

  wrap("renderTrain", paintTrain);
  wrap("renderShop", () => { skin(); paintAcc(); paintGem(); });
  wrap("renderCareer", skin);
  wrap("setTab", skin);
  wrap("renderDolap", dolapTag);
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-cz]"); if(!b) return; try{ SFX.tap(); }catch(_){} openChest(b.dataset.cz); });
  skin();
  window.AZ = {skin, paintTrain, paintAcc, openChest, roll, CH, RAR, icon, tab, tr, ord, ordShoe, streetShoe, chest, freeReady, navIcon, planIcon, freeIcon, matchIcon, RETRO};
})();

/* 12 Ara 2026 (kullanıcı: "serbest çalışma çok küçük, sönük kalmış; antrenman kısmında yukarıyı biraz kesip onu büyütelim, ekranda hepsi aynı anda gözüksün"):
   üst kutu kısalır (alt yazı tek satır, dinlen/içecek alçak), Serbest Çalışma büyür ve parlar, dört çalışma kartı alçalır; sayfa kaydırmadan sığar. */
(function(){
  const s = document.createElement("style"); s.id = "azT2";
  s.textContent = `
  #vTrain .thead{padding-bottom:0!important}
  #vTrain .th-row{margin-bottom:5px;align-items:center}
  #vTrain .th-row .h{font-size:20px}
  #vTrain .th-row small{margin-top:2px;font-size:10.5px;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
  #vTrain .en-row>img{width:26px;height:26px}
  #vTrain .y2-rec{margin-top:6px;gap:6px;grid-auto-flow:row dense;grid-auto-rows:1fr}
  /* 12 Ara 2026 (kullanıcı: "iki içecek alt alta aynı sütunda olsun"): solda Dinlen + Reklamla Dinlen, sağda Enerji + Süper İçecek; reklam karosu yoksa Dinlen iki satırı kaplar */
  #vTrain .y2-rec>[data-rest],#vTrain .y2-rec>[data-adrest]{grid-column:1} #vTrain .y2-rec>.rcard:not([data-rest]):not([data-adrest]){grid-column:2}
  #vTrain .y2-rec:not(:has(>[data-adrest]))>[data-rest]{grid-row:span 2}
  #vTrain .rcard.y2-rb{min-height:0;padding:4px 7px 4px 5px;border-radius:10px}
  #vTrain .rcard.y2-rb .r-ic,#vTrain .rcard.y2-rb .r-ic img{width:24px;height:24px}
  #vTrain .rcard.y2-rb .r-ic img.at-th{width:30px!important;height:22px!important;margin:0!important;position:static!important}
  #vTrain .rcard.y2-rb>div{min-width:0}
  #vTrain .rcard.y2-rb b{font-size:12.5px;line-height:1.1}
  #vTrain .rcard.y2-rb small{font-size:9.5px;line-height:1.1}
  #vTrain .free-card{position:relative;overflow:hidden;min-height:104px;margin:8px 0 8px!important;padding:12px 14px!important;gap:13px;border-radius:14px!important;
    background:radial-gradient(ellipse 70% 120% at 100% 0,rgba(255,214,92,.55),transparent 60%),linear-gradient(120deg,#ff7a1a 0%,#e0401f 45%,#7b2bd6 100%)!important;
    box-shadow:inset 0 0 0 2px rgba(255,255,255,.55),inset 0 3px 0 rgba(255,255,255,.35),0 5px 0 #5a1466,0 0 22px rgba(255,122,26,.55)!important;animation:azfc 2.6s ease-in-out infinite}
  @keyframes azfc{0%,100%{filter:brightness(1)}50%{filter:brightness(1.12)}}
  #vTrain .free-card::before{content:"";position:absolute;top:-20%;bottom:-20%;left:-45%;width:26%;transform:skewX(-20deg);background:linear-gradient(90deg,transparent,rgba(255,255,255,.35),transparent);animation:azfs 3.6s ease-in-out infinite;pointer-events:none}
  @keyframes azfs{0%,55%{left:-45%}100%{left:130%}}
  #vTrain .free-card .fc-ic img.at-th{width:104px!important;height:76px!important;border-radius:10px!important;outline:3px solid #fff!important;box-shadow:0 4px 0 rgba(0,0,0,.3)}
  #vTrain .free-card b{font-size:25px!important;line-height:1;letter-spacing:.6px;text-shadow:0 3px 0 rgba(0,0,0,.28)}
  #vTrain .free-card small{display:block;margin-top:5px;font-size:12.5px!important;font-weight:700;line-height:1.2;opacity:1!important}
  #vTrain .free-card>i{flex:none;margin-left:auto;padding:9px 11px;border-radius:10px;background:#fff;color:#c0351a;font:800 13px/1 var(--display,var(--ui));opacity:1!important;box-shadow:0 3px 0 rgba(0,0,0,.25);font-size:0!important}
  #vTrain .free-card>i::after{content:"OYNA";font-size:13px;letter-spacing:.6px}
  html[lang=en] #vTrain .free-card>i::after{content:"PLAY"}
  #vTrain .tgrid{margin-top:0!important;gap:8px!important}
  #vTrain .tcard .t-sh{display:none!important}
  #vTrain .tcard .t-v{font-size:31px}
  #vTrain .tcard>small{min-height:0!important;margin:1px 0 4px!important;font-size:10.5px}
  #vTrain .tcard .t-nm{font-size:13.5px}
  #vTrain .tcard .meter{margin:2px 0 4px}
  #vTrain .tcard img.at-th{width:48px!important;height:35px!important}
  #vTrain .sec{display:none}
  #vTrain .rgrid{margin-top:8px!important}
  #vTrain .rcard.adrest{min-height:0!important;padding-top:0!important;padding-bottom:0!important}
  #vTrain .rcard.adrest small{font-size:10.5px;line-height:1.15}`;
  document.head.appendChild(s);
})();
