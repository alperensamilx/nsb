/* NSB · MAĞAZA (vitrin düzeni, 12 Aralık 2026)
   Kullanıcı: "mağazadaki bütün çizimleri baştan, ayakkabılardaki gibi sıfırdan tasarla; sıfırdan tasarlanmış yeni koleksiyonlar da ekle;
   tüm mağaza dizaynını da istediğin gibi düzenleyip sıfırdan yapabilirsin."

   Bu dosya oyunun üstüne takılır (index.html: <script src="assets/magaza.js"></script>, elmas_ayakkabi.js'ten sonra).
   Oyunun kendi renderShop'u çalışır (Yaşam sekmesini ve Mağaza'yı çizer); sonra paint() Mağaza'nın içini vitrin düzeniyle değiştirir.
   Satın alma oyunun kendi doBuy'ından geçer (data-buy düğmeleri; elmaslı koleksiyon parçaları iki dokunuşla: data-mzbuy → doBuy).

   Düzen
     Performans : İçecek Dolabı + Antrenman / Toparlanma vitrin kartları
     Aksesuar   : oyuncu önizlemesi, Elmas Koleksiyonu, dört aksesuar ve top deseni kartları
     Lüks       : özet + üç bölüm (Varlıklar: Garaj/Ev/Tekne merdivenleri ve büyük oyuncaklar · Günlük · Koleksiyon: üç elmas koleksiyonu)
     Sosyal     : moral kartı (oyunun çizdiği) + hediye kartları
     Elmas      : oyunun kendi Elmas Mağazası
   Oyuna eklenenler: altı lüks (NEW) ve üç koleksiyonun on iki parçası (COLS). Haftalık moral için index.html'deki weeklyMorale window.MZ_MORALE()'yi toplar.
   Koleksiyon parçaları yalnızca taraftar getirir (elmasla güç satılmaz); bir koleksiyon tamamlanınca bir kez taraftar ödülü verilir (S.mzSet).
   Satıştan kalkanlar (GONE): Yarış Atı, Altın Spor Araba, Elmas Saat; alan oyuncuda kalır, Lüks › Günlük'ün sonunda görünür. */
(function(){
  "use strict";
  if(typeof renderShop !== "function" || typeof SHOP === "undefined" || typeof shopImg !== "function") return;

  const T = (tr, en) => Lg(tr, en);
  const item = id => SHOP.find(x => x.id === id);
  /* 12 Ara 2026 (kullanıcı: "iki içeceğin sırası eşit olsun, mor olana bir seçenek daha"): Süper İçecek'e 10'lu paket; iki sütunda üçer seçenek. */
  if(!item("super10") && item("super4")){
    SHOP.splice(SHOP.indexOf(item("super4")) + 1, 0, {id:"super10", ic:"⚡", img:"superpack", use:true, pack:{id:"super", n:10}, gem:45, price:0,
      get nm(){ return Lg("10'lu Süper Paket", "Super 10-Pack"); }, get desc(){ return Lg("10 süper içecek · tanesi 4,5 elmas", "10 super drinks · 4.5 gems apiece"); }});
    if(typeof SHOP_CAT === "object" && SHOP_CAT.perf && !SHOP_CAT.perf.includes("super10")) SHOP_CAT.perf.splice(SHOP_CAT.perf.indexOf("super4") + 1, 0, "super10");
  }
  const GONE = ["at", "elmasSaat"];   // 12 Ara 2026: Altın Spor Araba → Üstü Açık Spor Araba, yeniden satışta (TOYS)
  const PERF = [[() => T("ANTRENMAN", "TRAINING"), ["top", "sutmak", "kosu", "agirlik", "video", "hoca"]], [() => T("TOPARLANMA VE SAĞLIK", "RECOVERY & HEALTH"), ["yatak", "diyet", "buz", "fizyo"]]];
  const LADS = [[() => T("GARAJ", "GARAGE"), ["araba", "sporaraba", "suv", "hiper"]], [() => T("EV", "HOME"), ["ev", "buyukev", "villa"]], [() => T("TEKNE", "BOATS"), ["yat", "motoryat"]]];
  const TOYS = ["motor", "jetski", "tablo", "studyo", "kafem", "yazlik", "salon", "dagevi", "ciftlik", "rezidans", "heli", "jet", "altinAraba", "ada"];
  const DAILY = ["bisiklet", "scooter", "kulaklik", "telefon", "kamera", "evsinema", "oyunodasi", "kiyafet", "saat"];
  const SOC = ["kiz", "aile", "dost"];

  /* ---------- oyuna eklenen ürünler ---------- */
  const NEW = [
    /* 12 Ara 2026 (kullanıcı: "araçlarda önce bisiklet, sonra scooter"): bisiklet yeni, en ucuz araç. Çizimi ana oturum yapacak; şimdilik 🚲. */
    {id:"bisiklet", ic:"🚲", price:800, fans:25, mo:0, tr:["Bisiklet", "+25 taraftar"], en:["Bicycle", "+25 fans"]},
    {id:"scooter", ic:"🛴", price:1800, fans:50, mo:0, tr:["Elektrikli Scooter", "+50 taraftar"], en:["E-Scooter", "+50 fans"]},
    {id:"oyunodasi", ic:"🎮", price:6000, fans:60, mo:1, tr:["Oyun Odası", "+60 taraftar, her hafta +1 moral"], en:["Game Room", "+60 fans, +1 morale every week"]},
    {id:"jetski", ic:"🌊", price:16000, fans:140, mo:1, up:80, tr:["Jet Ski", "+140 taraftar, her hafta +1 moral"], en:["Jet Ski", "+140 fans, +1 morale every week"]},
    {id:"studyo", ic:"🎙", price:45000, fans:300, mo:2, tr:["Müzik Stüdyosu", "+300 taraftar, her hafta +2 moral"], en:["Music Studio", "+300 fans, +2 morale every week"]},
    {id:"salon", ic:"🥊", price:90000, fans:450, mo:3, up:600, tr:["Özel Spor Salonu", "+450 taraftar, her hafta +3 moral"], en:["Private Gym", "+450 fans, +3 morale every week"]},
    /* 12 Ara 2026 (kullanıcı: "mülklerde yazlık olsun, mülklere daha fazla seçenek gelsin") */
    {id:"kafem", ic:"☕", price:35000, fans:250, mo:1, tr:["Kendi Kafen", "+250 taraftar, her hafta +1 moral"], en:["Your Own Cafe", "+250 fans, +1 morale every week"]},
    {id:"yazlik", ic:"🏖️", price:60000, fans:350, mo:3, tr:["Yazlık", "Deniz kenarında: +350 taraftar, her hafta +3 moral"], en:["Summer House", "By the sea: +350 fans, +3 morale every week"]},
    {id:"dagevi", ic:"🏔️", price:110000, fans:500, mo:3, up:300, tr:["Dağ Evi", "+500 taraftar, her hafta +3 moral"], en:["Mountain Cabin", "+500 fans, +3 morale every week"]},
    {id:"ciftlik", ic:"🌾", price:180000, fans:800, mo:4, up:500, tr:["Çiftlik Evi", "+800 taraftar, her hafta +4 moral"], en:["Farmhouse", "+800 fans, +4 morale every week"]},
    {id:"rezidans", ic:"🏙️", price:260000, fans:1200, mo:5, up:1500, tr:["Rezidans Dairesi", "Şehrin tepesinde: +1.200 taraftar, her hafta +5 moral"], en:["Penthouse", "Top of the city: +1,200 fans, +5 morale every week"]},
    {id:"hiper", ic:"🏎️", need:"suv", price:140000, fans:700, mo:3, up:1200, tr:["Hiper Araba", "+700 taraftar, her hafta +8 moral"], en:["Hypercar", "+700 fans, +8 morale every week"]},
  ];
  const COLS = [
    {id:"garaj", ic:"🏁", col:"#19e0ff", bonus:400, tr:["Rüya Garajı", "Dört konsept araç; her biri tek üretim."], en:["Dream Garage", "Four one-off concept cars."],
      items:[["g_kum", 400, 280, "Kum Fırtınası", "Sandstorm"], ["g_yildirim", 500, 350, "Yıldırım", "Lightning"], ["g_buzul", 600, 420, "Buzul", "Glacier"], ["g_gece", 800, 560, "Gece Yarısı", "Midnight"]]},
    {id:"zaman", ic:"⌚", col:"#b46bff", bonus:250, tr:["Zaman Kasası", "Kadranı yaşayan dört saat."], en:["Time Vault", "Four watches with living dials."],
      items:[["z_okyanus", 250, 160, "Okyanus", "Ocean"], ["z_lav", 300, 200, "Lav", "Lava"], ["z_galaksi", 400, 260, "Galaksi", "Galaxy"], ["z_saray", 550, 360, "Altın Saray", "Golden Palace"]]},
    {id:"sampiyon", ic:"🏆", col:"#ffc83d", bonus:300, tr:["Şampiyon Vitrini", "Bir kariyerin hatıraları."], en:["Champion's Case", "Keepsakes of a career."],
      items:[["s_forma", 200, 140, "İmzalı Forma", "Signed Jersey"], ["s_top", 350, 240, "Altın Top", "Golden Ball"], ["s_kupa", 450, 300, "Kristal Kupa", "Crystal Cup"], ["s_yuzuk", 700, 480, "Şampiyonluk Yüzüğü", "Championship Ring"]]},
  ];
  NEW.forEach(n => { if(item(n.id)) return;
    SHOP.push({id:n.id, ic:n.ic, price:n.price, need:n.need, get nm(){ return T(n.tr[0], n.en[0]); }, get desc(){ return T(n.tr[1], n.en[1]); }});
    SHOP_FANS[n.id] = n.fans; if(n.up) UPKEEP[n.id] = n.up; });
  COLS.forEach(C => C.items.forEach(([id, gem, fans, tr, en]) => { if(item(id)) return;
    SHOP.push({id, ic:C.ic, gem, price:0, mzcol:C.id, get nm(){ return T(tr, en); }, get desc(){ return T(`+${fmtM(fans)} taraftar`, `+${fmtM(fans)} fans`); }});
    SHOP_FANS[id] = fans; }));
  window.MZ_MORALE = () => NEW.reduce((t, n) => t + (owns(n.id) ? n.mo : 0), 0);
  const colDone = C => C.items.every(x => owns(x[0]));
  /* koleksiyon tamamlanınca bir kezlik taraftar ödülü */
  if(typeof window.doBuy === "function"){ const ob = window.doBuy;
    window.doBuy = function(){ const r = ob.apply(this, arguments);
      try{ S.mzSet = S.mzSet || {}; COLS.forEach(C => { if(colDone(C) && !S.mzSet[C.id]){ S.mzSet[C.id] = true; S.fans += C.bonus;
        addNews(C.ic, () => T(`${C.tr[0]} koleksiyonunu tamamladın: +${C.bonus} taraftar.`, `You completed the ${C.en[0]} collection: +${C.bonus} fans.`));
        setTimeout(() => { toast(T(`${C.ic} <b>${C.tr[0]}</b> tamamlandı! +${C.bonus} taraftar`, `${C.ic} <b>${C.en[0]}</b> complete! +${C.bonus} fans`), "good"); confetti(120); }, 900);
        save(); renderCareer(); } }); }catch(e){ console.error("[magaza]", e); }
      return r; }; }

  /* ---------- ÇİZİMLER, 2. kuşak (12 Aralık 2026) ----------
     Kullanıcı: "ayakkabılarda yaptığın gibi sıfırdan tasarımlar yap, eskilerin üstünden gitme."
     Her ürün koyu vitrin zemininde durur: kendi ışığı, parlama süpürmesi, yanıp sönen yıldızlar, küçük hareketler (SVG içi animasyon).
     Çizimler 120×90; hiçbiri eski görsellerden türetilmedi. Elmas Koleksiyonu (ayakkabı takımları) elmas_ayakkabi.js'tedir. */
  const lg = (id, cs, x2, y2) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${cs.split(",").map((c, i, a) => `<stop offset="${i/(a.length - 1)}" stop-color="${c}"/>`).join("")}</linearGradient>`;
  const rg = (id, cs, cx, cy, r) => `<radialGradient id="${id}" cx="${cx == null ? .5 : cx}" cy="${cy == null ? .5 : cy}" r="${r || .5}">${cs.split(",").map((c, i, a) => `<stop offset="${i/(a.length - 1)}" stop-color="${c}"/>`).join("")}</radialGradient>`;
  const U = id => `url(#${id})`, BL = 'filter="url(#b)"', BL1 = 'filter="url(#b1)"';
  const p = (d, f, ex) => `<path d="${d}" fill="${f}" ${ex || ""}/>`;
  const c = (x, y, r, f, ex) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${ex || ""}/>`;
  const e = (x, y, rx, ry, f, ex) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${ex || ""}/>`;
  const r = (x, y, w, h, rx, f, ex) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex || ""}/>`;
  const ln = (d, col, w, ex) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex || ""}/>`;
  const an = (attr, vals, dur, beg) => `<animate attributeName="${attr}" values="${vals}" dur="${dur}s" begin="${beg || 0}s" repeatCount="indefinite"/>`;
  const at = (type, vals, dur, beg) => `<animateTransform attributeName="transform" type="${type}" values="${vals}" dur="${dur}s" begin="${beg || 0}s" repeatCount="indefinite"/>`;
  const tw = (x, y, s, beg, col) => `<path d="M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s}Z" fill="${col || "#fff"}" opacity="0">${an("opacity", "0;1;0", 2.6, beg)}</path>`;
  let FLAT = false;   // sahne içine yerleştirilen çizimlerde (Yaşam) zemin ışığı çizilmez, yalnızca gölge
  const floor = (col, rx) => (FLAT ? "" : e(60, 80, rx || 42, 7, col, `opacity=".42" ${BL}`)) + e(60, 79.5, (rx || 42)*.78, 2.4, "#000", `opacity="${FLAT ? .28 : .5}"`);
  const bob = (inner, dy, dur) => `<g>${at("translate", `0 0;0 ${-(dy || 2)};0 0`, dur || 3)}${inner}</g>`;
  const pulse = (x, y, rad, col, dur, beg) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${col}" ${BL1}>${an("opacity", ".35;1;.35", dur || 1.8, beg)}</circle>`;
  let SID = 0;
  /* gövde: dolgu + alt gölge + üstünden geçen parlama süpürmesi (hepsi gövdenin içine kırpılır) */
  const body = (d, fill, o) => { o = o || {}; const k = "k" + (++SID);
    return `<clipPath id="${k}"><path d="${d}"/></clipPath>${p(d, fill)}<g clip-path="url(#${k})">${o.in || ""}${o.dark === 0 ? "" : r(0, o.dy || 60, 120, 40, 0, "#000", `opacity="${o.dk || .22}"`)}<rect x="-30" y="0" width="${o.sw || 13}" height="90" fill="#fff" opacity="${o.so || .32}" transform="skewX(-22)">${an("x", "-30;190;190", o.dur || 3.8, o.beg)}</rect></g>`; };
  const wheel = (x, y, rad, rim) => c(x, y, rad, "#0b0e20") + c(x, y, rad*.7, U("ch")) + [0, 72, 144, 216, 288].map(a => ln(`M${x} ${y} L${(x + Math.cos(a*Math.PI/180)*rad*.62).toFixed(1)} ${(y + Math.sin(a*Math.PI/180)*rad*.62).toFixed(1)}`, "#3a4266", rad*.16)).join("") + c(x, y, rad*.22, rim || "#ffc83d") + c(x, y, rad*.7, "none", `stroke="${rim || "#ffc83d"}" stroke-width="1" opacity=".8"`);
  const car = o => floor(o.glow, 47) + (o.back || "") + body(o.body, U("a"), {in:o.in, dy:57, beg:o.beg}) + p(o.win, U("gl")) + p(o.win, "#fff", 'opacity=".18"') + (o.hl ? ln(o.hl, "#fff", 1.4, 'opacity=".6"') : "")
    + (o.over || "") + pulse(o.lt[0], o.lt[1], 3.2, "#fff6c0", 2.2) + c(o.lt[0], o.lt[1], 1.8, "#fff") + r(o.tl[0], o.tl[1], 4, 2.6, 1.2, "#ff3b5c") + ln(`M${o.w[0] + 14} 69.5 H${o.w[1] - 14}`, o.glow, 1.6, `opacity=".9" ${BL1}`) + wheel(o.w[0], o.w[2], o.w[3], o.rim) + wheel(o.w[1], o.w[2], o.w[3], o.rim);
  const watch = o => floor(o.glow, 26) + r(47, 3, 26, 84, 8, U("s")) + r(50, 6, 20, 78, 5, "#000", 'opacity=".18"') + ln("M51 12 H69 M51 17 H69 M51 73 H69 M51 78 H69", "#000", 1, 'opacity=".25"')
    + r(84, 41, 6, 8, 2.4, U("a")) + body("M60 20 A25 25 0 1 1 59.99 20Z", U("a"), {dark:0}) + c(60, 45, 20.5, "#0b0e20") + c(60, 45, 19, U("d")) + (o.dial || "")
    + [0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map(a => { const q = a*Math.PI/180, m = a % 90 ? 15.6 : 14; return ln(`M${(60 + Math.sin(q)*m).toFixed(1)} ${(45 - Math.cos(q)*m).toFixed(1)} L${(60 + Math.sin(q)*17.4).toFixed(1)} ${(45 - Math.cos(q)*17.4).toFixed(1)}`, o.mk || "#fff", a % 90 ? .9 : 1.8); }).join("")
    + ln("M60 45 L60 33", "#fff", 2) + ln("M60 45 L69 49", "#fff", 1.6) + `<g>${at("rotate", "0 60 45;360 60 45", 6)}${ln("M60 48 L60 30", o.sec || "#ff4d6a", .9)}</g>` + c(60, 45, 1.8, o.sec || "#ff4d6a")
    + ln("M45 34 Q50 26 60 24.5", "#fff", 1.6, 'opacity=".55"') + tw(84, 24, 5, 0, o.tw) + tw(36, 62, 4, 1.3, o.tw);
  const house = (lit, d) => pulse(0, 0, 0, "none") + d;   // (yer tutucu: evler tek tek çizilir)
  const win = (x, y, w, h, beg) => r(x, y, w, h, 1.2, "#ffd76a") + `<rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" rx="2" fill="#ffc83d" ${BL1}>${an("opacity", ".25;.7;.25", 3.4, beg)}</rect>` + r(x, y, w, h, 1.2, "#ffe9a6");
  const waves = (y, col) => `<g>${at("translate", "0 0;-14 0", 2.4)}${p(`M-10 ${y} q7 -5 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 v${92 - y} h-140z`, col || U("w"))}</g>` + `<g opacity=".5">${at("translate", "-14 0;0 0", 3.1)}${ln(`M-10 ${y + 6} q7 -4 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0 t14 0`, "#fff", 1)}</g>`;
  const star5 = (x, y, s, f, ex) => p(`M${x} ${y - s} l${s*.29} ${s*.6} ${s*.66} ${s*.1} -${s*.48} ${s*.46} ${s*.11} ${s*.66} -${s*.58} -${s*.31} -${s*.58} ${s*.31} ${s*.11} -${s*.66} -${s*.48} -${s*.46} ${s*.66} -${s*.1}z`, f, ex);
  const bowR = (x, y, col) => e(x - 7, y, 7, 4.4, col, `transform="rotate(-20 ${x - 7} ${y})"`) + e(x + 7, y, 7, 4.4, col, `transform="rotate(20 ${x + 7} ${y})"`) + c(x, y + .6, 3.4, col) + c(x - 1, y - .4, 1.2, "#fff", 'opacity=".5"');
  const DEFS = `<filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3.2"/></filter><filter id="b1" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="1.4"/></filter>`
    + lg("ch", "#ffffff,#b9c3e6,#6a7399") + lg("gl", "#e6f8ff,#7cc6ff,#2b6fd6") + lg("w", "#3fb4ff,#1257c4");

  const gemCut = (d, lines) => body(d, U("a"), {dark:0, so:.6, dur:2.6}) + ln(lines, "#fff", 1, 'opacity=".7"');
  const JW = [
    () => lg("a", "#eaffff,#7df0ff,#2b8fe0") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#7df0ff", 30) + ln("M18 6 Q60 70 102 6", U("g"), 2.6, 'stroke-dasharray=".1 4.6"') + ln("M18 6 Q60 70 102 6", "#fff", .8, 'opacity=".4"')
      + bob(c(60, 41, 3.4, U("g")) + body("M60 78 L38 56 Q30 43 43 40 Q54 39 60 49 Q66 39 77 40 Q90 43 82 56Z", U("a"), {dark:0, so:.6, dur:2.6}) + ln("M38 56 H82 M43 40 L52 56 L60 78 L68 56 L77 40 M52 56 L60 49 L68 56", "#fff", 1, 'opacity=".75"') + p("M43 40 L52 56 H38Q31 44 43 40Z", "#fff", 'opacity=".35"'), 1.6, 3)
      + c(60, 60, 20, "#7df0ff", `opacity=".3" ${BL}`) + tw(92, 44, 7, 0, "#eaffff") + tw(30, 34, 5, .8, "#eaffff") + tw(76, 74, 4, 1.6),
    /* yakut yüzük */
    () => lg("a", "#ffd9df,#ff3b5c,#8f0a28") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#ff6b86", 30)
      + bob(`<ellipse cx="60" cy="56" rx="21" ry="20" fill="none" stroke="url(#g)" stroke-width="7.5"/><ellipse cx="60" cy="56" rx="21" ry="20" fill="none" stroke="#fff" stroke-width="1.4" opacity=".45" stroke-dasharray="30 200" transform="rotate(-150 60 56)"/>`
        + p("M48 37 L52 30 H68 L72 37 L66 42 H54Z", U("g")) + gemCut("M45 27 L52 16 H68 L75 27 L60 41Z", "M45 27 H75 M52 16 L56 27 L60 41 L64 27 L68 16 M56 27 L60 20 L64 27"), 1.6, 3)
      + c(60, 26, 22, "#ff6b86", `opacity=".22" ${BL}`) + tw(92, 18, 6, 0, "#ffe1e6") + tw(26, 40, 5, 1.1, "#ffe1e6"),
    /* zümrüt bilezik */
    () => lg("a", "#d8ffe9,#1fc77a,#0a6b3e") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#2ee59d", 38)
      + bob(`<ellipse cx="60" cy="44" rx="36" ry="17" fill="none" stroke="#a8740a" stroke-width="7" opacity=".55"/><path d="M24 44 A36 17 0 0 0 96 44" fill="none" stroke="url(#g)" stroke-width="9" stroke-linecap="round"/>`
        + [[31, 53, -28], [44, 59, -12], [60, 61, 0], [76, 59, 12], [89, 53, 28]].map(([x, y, a]) => `<g transform="rotate(${a} ${x} ${y})">${r(x - 5.4, y - 5, 10.8, 10, 2, U("a"))}${r(x - 3, y - 2.8, 6, 5.6, 1, "#fff", 'opacity=".28"')}${ln(`M${x - 5.4} ${y - 5} l2.4 2.2 M${x + 5.4} ${y - 5} l-2.4 2.2 M${x - 5.4} ${y + 5} l2.4 -2.2 M${x + 5.4} ${y + 5} l-2.4 -2.2`, "#fff", .7, 'opacity=".7"')}</g>`).join(""), 1.6, 3)
      + tw(98, 20, 6, .2, "#d8ffe9") + tw(20, 24, 5, 1.2, "#d8ffe9") + tw(60, 30, 4, 2, "#fff3b0"),
    /* safir küpe */
    () => lg("a", "#dcebff,#2b6bff,#0a2a8a") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#5aa8ff", 34)
      + [[40, 0], [80, .5]].map(([x, b]) => `<g>${at("rotate", `-5 ${x} 8;5 ${x} 8;-5 ${x} 8`, 3, b)}${ln(`M${x} 8 Q${x + 7} 8 ${x + 7} 15 Q${x + 7} 22 ${x} 22`, U("g"), 2.4)}${c(x, 27, 4.4, U("g"))}${c(x, 27, 2, U("a"))}`
        + gemCut(`M${x} 34 Q${x - 15} 56 ${x} 70 Q${x + 15} 56 ${x} 34Z`, `M${x} 34 L${x - 6} 54 L${x} 70 L${x + 6} 54Z M${x - 11} 54 H${x + 11}`) + `</g>`).join("")
      + tw(60, 18, 6, .3, "#dcebff") + tw(100, 60, 5, 1.3, "#dcebff") + tw(18, 56, 4, 2, "#dcebff"),
    /* inci gerdanlık */
    () => rg("a", "#ffffff,#fdeef2,#d8c2cc", .35, .3, .8) + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#ffd9e6", 34)
      + bob(Array.from({length: 15}, (_, k) => { const t = .04 + k*.92/14, x = (1 - t)*(1 - t)*16 + 2*(1 - t)*t*60 + t*t*104, y = (1 - t)*(1 - t)*8 + 2*(1 - t)*t*84 + t*t*8, big = k === 7;
          return c(x, y + (big ? 3 : 0), big ? 8 : 5.2, U("a")) + c(x - (big ? 2.6 : 1.7), y - (big ? -0.4 : 1.7) - (big ? 0 : 0), big ? 2.2 : 1.4, "#fff", 'opacity=".9"') + (big ? c(x, y - 6.6, 2.6, U("g")) : ""); }).join(""), 1.6, 3)
      + tw(60, 20, 6, .2, "#fff") + tw(96, 44, 5, 1.2, "#fff") + tw(22, 44, 4, 2, "#fff"),
    /* altın taç */
    () => lg("a", "#fff3b0,#ffc83d,#b8740a") + lg("rb", "#ffd0d8,#ff3b5c") + lg("sf", "#dcebff,#2b6bff") + floor("#ffc83d", 40)
      + bob(body("M20 66 L26 32 L41 52 L60 18 L79 52 L94 32 L100 66Z", U("a"), {dy:58, dk:.14}) + r(19, 62, 82, 10, 3, U("a")) + r(19, 62, 82, 3, 1.5, "#fff", 'opacity=".35"') + r(19, 69, 82, 3, 1.5, "#000", 'opacity=".16"')
        + c(60, 18, 5, U("rb")) + c(26, 32, 4, U("sf")) + c(94, 32, 4, U("sf")) + c(60, 49, 5.4, U("rb")) + c(58.4, 47.4, 1.6, "#fff", 'opacity=".8"') + c(40, 67, 2.6, U("sf")) + c(80, 67, 2.6, U("sf")) + c(60, 67, 2.6, "#fff"), 1.6, 3)
      + tw(100, 16, 7, 0, "#fff3b0") + tw(18, 20, 5, 1, "#fff3b0") + tw(60, 6, 4, 1.8, "#fff"),
  ];

  /* 12 Ara 2026 (kullanıcı: "erkek arkadaş olsun, erkeklere alınan hediyeler olsun"): kadın kariyerde mücevherlerin yerine gelen hediyeler (sıra JEWELS ile aynı; adlar kadin.js) */
  const KF = () => !!(window.KADIN && KADIN.f());
  const JWM = [
    () => lg("s", "#3a4266,#12183a") + lg("a", "#ffffff,#c3cdf0,#6a7399") + rg("d", "#1f2a52,#070b1e") + watch({glow:"#8fb4ff", mk:"#fff", sec:"#19e0ff", tw:"#d6e4ff"}),
    () => lg("a", "#bfe6ff,#3f8fe0,#123a8a") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#5aa8ff", 34) + bob(r(52, 8, 16, 9, 2, U("g")) + r(55, 16, 10, 6, 1, "#12183a") + body("M38 26 Q38 22 42 22 H78 Q82 22 82 26 V72 Q82 78 76 78 H44 Q38 78 38 72Z", U("a"), {dy:66})
        + r(46, 40, 28, 22, 2, "#0b1640", 'opacity=".7"') + ln("M50 47 H70 M50 52 H66 M50 57 H70", "#bfe6ff", 1.2) + r(41, 26, 5, 48, 2.5, "#fff", 'opacity=".35"'), 1.6, 3)
      + [[88, 30, 0], [94, 24, .5], [92, 36, 1]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#dff6ff" opacity="0">${an("opacity", "0;1;0", 1.8, b)}</circle>`).join("") + tw(24, 22, 6, .2, "#dcebff") + tw(100, 60, 4, 1.3, "#dcebff"),
    () => lg("a", "#3a4266,#0b0e20") + lg("ln", "#ffb86a,#ff4d8a,#7b3ad6") + floor("#ff8a5c", 42) + bob(ln("M18 36 Q10 34 6 26 M102 36 Q110 34 114 26", "#12183a", 3.4) + body("M16 34 Q16 30 20 30 H54 Q58 30 58 34 V44 Q58 60 37 60 Q16 60 16 44Z", U("ln"), {dark:0})
        + body("M62 34 Q62 30 66 30 H100 Q104 30 104 34 V44 Q104 60 83 60 Q62 60 62 44Z", U("ln"), {dark:0, beg:.5}) + ln("M56 36 Q60 31 64 36", "#12183a", 3.4)
        + ln("M16 34 Q16 30 20 30 H54 Q58 30 58 34 V44 Q58 60 37 60 Q16 60 16 44Z M62 34 Q62 30 66 30 H100 Q104 30 104 34 V44 Q104 60 83 60 Q62 60 62 44Z", "#12183a", 2.6) + ln("M22 37 L30 35 M68 37 L76 35", "#fff", 1.8, 'opacity=".7"'), 1.6, 3)
      + tw(96, 16, 6, .2, "#ffe1c8") + tw(22, 16, 5, 1.1, "#ffe1c8"),
    () => lg("a", "#4a5690,#1b2148") + floor("#b46bff", 44) + bob(body("M22 40 Q22 28 36 28 H84 Q98 28 98 40 L106 66 Q108 78 98 76 Q90 74 82 60 H38 Q30 74 22 76 Q12 78 14 66Z", U("a"), {dy:62})
        + r(32, 40, 5, 15, 1.4, "#0b0e20") + r(27, 45, 15, 5, 1.4, "#0b0e20") + c(78, 42, 3.2, "#ff4d6a") + c(86, 48, 3.2, "#2ee59d") + c(70, 48, 3.2, "#19e0ff") + c(78, 54, 3.2, "#ffc83d") + c(48, 56, 5, "#0b0e20") + c(66, 60, 5, "#0b0e20") + c(48, 55, 2.6, "#6a7399") + c(66, 59, 2.6, "#6a7399")
        + r(55, 32, 10, 3, 1.5, "#19e0ff") + pulse(60, 33.5, 2, "#19e0ff", 1.6), 1.6, 3) + tw(100, 18, 6, .3, "#e6d0ff") + tw(18, 22, 5, 1.2, "#e6d0ff"),
    () => lg("g", "#fff3b0,#ffc83d,#b8740a") + floor("#ffc83d", 36) + bob(Array.from({length: 17}, (_, k) => { const t = .03 + k*.94/16, x = (1 - t)*(1 - t)*18 + 2*(1 - t)*t*60 + t*t*102, y = (1 - t)*(1 - t)*6 + 2*(1 - t)*t*92 + t*t*6, a = k % 2 ? 0 : 90;
        return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="4.6" ry="2.8" fill="none" stroke="url(#g)" stroke-width="2.4" transform="rotate(${a + (t - .5)*-80} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }).join("")
        + r(52, 52, 16, 22, 2.4, U("g")) + r(54.6, 55, 10.8, 16, 1.4, "#a86a0a", 'opacity=".45"') + ln("M56 60 H64 M56 64 H62", "#fff3b0", 1.4), 1.6, 3) + tw(96, 40, 6, .2, "#fff3b0") + tw(24, 40, 5, 1.2, "#fff3b0") + tw(60, 20, 4, 2, "#fff"),
    () => lg("s", "#ffc83d,#a86a0a") + lg("a", "#fff3b0,#ffc83d,#b8740a") + rg("d", "#1a5a3a,#06200f") + watch({glow:"#ffc83d", mk:"#fff3b0", sec:"#fff", tw:"#fff3b0"}),
  ];
  const A = {
    /* ===== PERFORMANS ===== */
    /* 12 Ara 2026 (kullanıcı: "antrenman topu görselini güncelleyelim, turuncu top olsun") */
    top: () => rg("a", "#ffc48a,#f47a1c,#8a3300", .36, .3, .82) + floor("#ff8a1a", 30)
      + bob(c(60, 44, 27, U("a")) + ln("M60 17 V71 M33 44 H87 M41 25 Q56 44 41 63 M79 25 Q64 44 79 63", "#3d1300", 2.2, 'opacity=".85"') + c(60, 44, 27, "none", 'stroke="#3d1300" stroke-width="1.6" opacity=".7"') + e(50, 31, 11, 5.5, "#fff", 'opacity=".3" transform="rotate(-32 50 31)"'), 3, 2.8)
      + `<ellipse cx="60" cy="46" rx="44" ry="10" fill="none" stroke="#ffb066" stroke-width="1.3" opacity=".7" stroke-dasharray="4 5" transform="rotate(-14 60 46)">${an("stroke-dashoffset", "0;-18", 1.4)}</ellipse>` + tw(98, 20, 5, 0, "#ffe2bd") + tw(20, 62, 4, 1.2, "#ffe2bd"),
    /* 12 Ara 2026 (kullanıcı: "mağazadaki antrenmana 1 madde daha ekle, 6 tane olsun"): Şut Makinesi (top toplayan fileli makine) */
    sutmak: () => lg("a", "#ffc27a,#f0641e,#8a2a00") + lg("m", "#4a5278,#171b38") + floor("#ff8a1a", 44) + body("M32 48 H88 V70 Q88 78 80 78 H40 Q32 78 32 70Z", U("m"), {dark:0})
      + r(40, 55, 40, 9, 3, "#0b0e20") + `<rect x="42.4" y="57.2" width="24" height="4.6" rx="2.3" fill="#2ee59d">${an("width", "6;35;6", 2.4)}</rect>` + c(60, 70, 3, "#ff8a1a")
      + p("M16 20 H104 L88 48 H32Z", U("a"), 'opacity=".92"') + ln("M26 20 L40 48 M43 20 L50 48 M60 20 V48 M77 20 L70 48 M94 20 L80 48 M21 29 H99 M26.6 38.6 H93.4", "#fff", 1, 'opacity=".65"') + r(13, 16, 94, 6, 3, "#fff") + r(13, 16, 94, 2.2, 1.1, "#fff", 'opacity=".6"')
      + `<g>${at("translate", "0 44;0 -8;0 44", 1.8)}${c(60, 6, 8, "#ff8a1f")}${ln("M52 6 H68 M60 -2 V14", "#7a2e00", 1)}</g>` + c(42, 80, 4, "#0b0e20") + c(78, 80, 4, "#0b0e20") + tw(104, 60, 5, .3, "#ffe2bd") + tw(16, 56, 4, 1.2, "#ffe2bd"),
    kosu: () => lg("a", "#3b4470,#151a36") + lg("n", "#19e0ff,#2b6bff", 1, 0) + floor("#19e0ff", 44)
      + body("M10 62 Q10 56 18 56 H84 Q92 56 92 62 V68 Q92 74 84 74 H18 Q10 74 10 68Z", U("a"), {dark:0}) + `<path d="M16 60 H86" fill="none" stroke="url(#n)" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="7 5">${an("stroke-dashoffset", "0;-24", .7)}</path>`
      + ln("M82 58 Q94 44 100 18", U("ch"), 5) + ln("M82 58 Q94 44 100 18", "#fff", 1, 'opacity=".5"') + ln("M98 30 L74 34", "#19e0ff", 3)
      + `<g transform="rotate(-14 98 16)">${r(84, 6, 28, 17, 4, "#0b0e20")}${r(86.5, 8.5, 23, 12, 2.4, U("n"))}${ln("M90 16 l4 -3 4 2 5 -4", "#fff", 1.4)}</g>` + r(18, 73, 8, 4, 1.6, "#0b0e20") + r(76, 73, 8, 4, 1.6, "#0b0e20") + tw(30, 36, 4, .6, "#9af1ff"),
    agirlik: () => lg("a", "#35e0c2,#0d8f8a,#06504f") + floor("#35e0c2", 44) + r(22, 41, 76, 7, 3.5, U("ch")) + ln("M40 42.5 H80", "#fff", 1.2, 'opacity=".7"')
      + body("M12 30 L18 22 H30 L36 30 V59 L30 67 H18 L12 59Z", U("a")) + body("M84 30 L90 22 H102 L108 30 V59 L102 67 H90 L84 59Z", U("a"), {beg:.5}) + r(36, 34, 6, 21, 2, U("ch")) + r(78, 34, 6, 21, 2, U("ch"))
      + ln("M16 32 L20 26 H28", "#fff", 1.4, 'opacity=".6"') + ln("M88 32 L92 26 H100", "#fff", 1.4, 'opacity=".6"') + `<text x="24" y="49" font-family="Arial" font-weight="900" font-size="9" fill="#fff" text-anchor="middle" opacity=".85">20</text><text x="96" y="49" font-family="Arial" font-weight="900" font-size="9" fill="#fff" text-anchor="middle" opacity=".85">20</text>` + tw(60, 22, 5, 0, "#b8fff1"),
    video: () => lg("a", "#2a3158,#0e1228") + lg("h", "#19e0ff,#19e0ff00") + floor("#19e0ff", 40)
      + p("M30 62 L16 14 H104 L90 62Z", U("h"), 'opacity=".28"') + ln("M24 30 H96 M60 14 V56 M40 44 Q60 30 80 44", "#9af1ff", 1, 'opacity=".7"') + `<circle cx="60" cy="36" r="11" fill="none" stroke="#9af1ff" stroke-width="1.2" opacity=".9">${an("r", "9;12;9", 2.2)}</circle>` + p("M57 31 L66 36 L57 41Z", "#fff")
      + c(36, 26, 2.4, "#ffc83d") + c(82, 24, 2.4, "#ff4d6a") + c(74, 46, 2.4, "#ffc83d") + ln("M36 26 Q54 14 74 46", "#ffc83d", 1, 'stroke-dasharray="2 3"')
      + body("M22 64 Q22 60 26 60 H94 Q98 60 98 64 V72 Q98 76 94 76 H26 Q22 76 22 72Z", U("a"), {dark:0}) + r(27, 63.5, 66, 3, 1.5, "#19e0ff", `opacity=".9" ${BL1}`) + r(27, 64, 66, 2, 1, "#c8fbff"),
    hoca: () => lg("a", "#fff3b0,#ffc83d,#c98a12") + floor("#ffc83d", 36) + ln("M40 34 Q20 20 30 8 Q46 -2 60 20", "#ff4d6a", 3) + ln("M40 34 Q20 20 30 8 Q46 -2 60 20", "#fff", .8, 'opacity=".5"')
      + bob(body("M34 40 Q34 30 44 30 H88 Q94 30 94 36 V42 Q94 46 90 46 H76 Q74 66 56 66 Q36 66 34 46Z", U("a"), {dy:54}) + c(55, 48, 9, "#7a4d00", 'opacity=".55"') + c(55, 48, 6, "#2a1a00") + c(53, 46, 2, "#fff", 'opacity=".5"') + r(84, 33, 8, 10, 2, "#7a4d00", 'opacity=".6"') + ln("M40 36 Q42 33 46 33 H80", "#fff", 1.6, 'opacity=".7"'), 2, 2.6)
      + [0, .5, 1].map((b, i) => `<path d="M${100 + i*5} ${30 - i*3} q5 9 0 18" fill="none" stroke="#fff3b0" stroke-width="1.8" stroke-linecap="round" opacity="0">${an("opacity", "0;1;0", 1.5, b)}</path>`).join("") + tw(22, 56, 5, .4, "#fff3b0"),
    yatak: () => lg("a", "#8a7bff,#4a36c8") + lg("m", "#ffffff,#cfd6ff") + floor("#8a7bff", 46) + c(96, 16, 9, "#ffe9a6") + c(100, 13, 8, "#161a3a") + c(96, 16, 12, "#ffe9a6", `opacity=".3" ${BL}`)
      + r(8, 60, 104, 12, 5, "#1c2147") + r(12, 71, 6, 6, 2, "#0b0e20") + r(102, 71, 6, 6, 2, "#0b0e20") + body("M8 30 Q8 24 14 24 H20 Q26 24 26 30 V62 H8Z", U("a")) + body("M24 52 Q24 44 34 44 H102 Q112 44 112 52 V62 H24Z", U("m"), {dark:0})
      + body("M28 44 Q28 36 37 36 H52 Q60 36 60 44 V46 H28Z", "#fff", {dark:0, beg:.8}) + body("M62 46 Q88 36 112 46 V58 Q88 50 62 58Z", U("a"), {dy:54}) + ln("M70 50 Q88 44 106 50", "#fff", 1, 'opacity=".45"')
      + [[66, 26, 0], [74, 17, .7], [83, 9, 1.4]].map(([x, y, b], i) => `<text x="${x}" y="${y}" font-family="Arial" font-weight="900" font-size="${8 + i*2}" fill="#cfd6ff" opacity="0">Z${an("opacity", "0;1;0", 2.4, b)}</text>`).join(""),
    diyet: () => lg("a", "#2a3158,#12162f") + lg("s", "#ffb38a,#ff7a5c") + floor("#7dff9a", 44) + body("M12 40 Q12 34 18 34 H102 Q108 34 108 40 V66 Q108 74 100 74 H20 Q12 74 12 66Z", U("a"), {dy:66})
      + r(17, 39, 40, 30, 4, "#0b0e20") + r(61, 39, 42, 13, 4, "#0b0e20") + r(61, 56, 20, 13, 4, "#0b0e20") + r(85, 56, 18, 13, 4, "#0b0e20")
      + c(27, 48, 7, "#5fd36e") + c(38, 46, 8, "#3db85a") + c(47, 52, 6.5, "#5fd36e") + c(30, 59, 7, "#3db85a") + c(42, 61, 6, "#7be08a") + c(49, 62, 3.6, "#ff5a5a") + c(24, 62, 3, "#ff5a5a")
      + r(64, 41.5, 36, 8, 3.4, U("s")) + ln("M68 43.5 l4 4 M76 43.5 l4 4 M84 43.5 l4 4 M92 43.5 l4 4", "#ffe0cf", 1.2) + e(71, 62.5, 7.4, 5, "#9bd65a") + e(71, 62.5, 4.6, 3, "#e9f7b0") + c(71, 62.5, 2, "#8a5a2b")
      + c(90, 60, 2.6, "#fff") + c(96, 63, 2.6, "#fff") + c(91, 66, 2.6, "#fff") + c(97, 58.5, 2, "#fff") + ln("M40 28 q3 -5 0 -10 M60 28 q3 -5 0 -10 M80 28 q3 -5 0 -10", "#fff", 1.4, `opacity=".35"`) + tw(104, 26, 5, .3, "#c9ffd6"),
    buz: () => lg("a", "#e8fbff,#8fd8ff,#3a8fe0") + lg("i", "#ffffff,#bfeaff") + floor("#8fd8ff", 42) + body("M18 34 H102 L96 70 Q95 76 88 76 H32 Q25 76 24 70Z", U("a"), {dy:66}) + [34, 48, 62, 76].map(x => ln(`M${x} 40 L${x + 2} 72`, "#fff", .9, 'opacity=".45"')).join("")
      + e(60, 34, 42, 8, "#dff6ff") + e(60, 35, 37, 5.6, "#3a8fe0") + [[40, 31, -14, 0], [58, 27, 10, .6], [76, 32, -8, 1.2]].map(([x, y, a, b]) => `<g>${at("translate", "0 0;0 -1.6;0 0", 2.6, b)}<rect x="${x - 7}" y="${y - 7}" width="14" height="14" rx="2.6" fill="url(#i)" transform="rotate(${a} ${x} ${y})"/><path d="M${x - 4} ${y - 4} h5" stroke="#fff" stroke-width="1.4" stroke-linecap="round" transform="rotate(${a} ${x} ${y})"/></g>`).join("")
      + ln("M60 48 v18 M52.2 52.5 l15.6 9 M67.8 52.5 l-15.6 9 M56 48.5 l4 3 4 -3 M56 65.5 l4 -3 4 3", "#fff", 1.8, 'opacity=".9"')
      + [[30, 20, 0], [60, 12, .9], [90, 20, 1.8]].map(([x, y, b]) => `<path d="M${x} ${y} q4 -5 0 -10" fill="none" stroke="#dff6ff" stroke-width="1.6" stroke-linecap="round" opacity="0">${an("opacity", "0;.8;0", 2.8, b)}</path>`).join("") + tw(104, 50, 5, .5, "#dff6ff") + tw(14, 56, 4, 1.6, "#dff6ff"),
    fizyo: () => lg("a", "#3af0d0,#0c9c9c,#075a66") + lg("h", "#3a4266,#161a36") + floor("#3af0d0", 38)
      + bob(body("M22 22 Q22 16 28 16 H84 Q92 16 92 24 V32 Q92 40 84 40 H28 Q22 40 22 34Z", U("a"), {dy:32}) + r(28, 21, 30, 3, 1.5, "#fff", 'opacity=".45"') + c(80, 28, 5, "#06383f") + pulse(80, 28, 2.6, "#7dffe9", 1.2)
        + body("M52 38 H72 L76 72 Q76 78 70 78 H58 Q52 78 52 72Z", U("h"), {dy:70, beg:1}) + ln("M56 48 H72 M56 54 H73 M57 60 H73 M57 66 H74", "#0b0e20", 1.4) + r(8, 24, 16, 8, 3, U("ch")) + c(8, 28, 7, "#11142a") + c(6.5, 26.5, 2.2, "#fff", 'opacity=".35"'), 1.4, .5)
      + [0, .4, .8].map((b, i) => `<path d="M${-2 - i*0} ${18 + 0} q-6 10 0 20" fill="none" stroke="#7dffe9" stroke-width="1.8" stroke-linecap="round" opacity="0" transform="translate(${-i*5} 0)">${an("opacity", "0;1;0", 1.2, b)}</path>`).join("") + tw(104, 58, 5, .2, "#b8fff1"),

    /* ===== LÜKS: GARAJ ===== */
    araba: () => lg("a", "#8ff5d6,#2fc7a0,#0d7a66") + car({glow:"#2fc7a0", body:"M14 66 V52 Q15 44 26 42 L38 28 Q41 24 48 24 H74 Q81 24 85 30 L92 42 Q104 44 106 52 V66Z", in:p("M36 30 Q41 24 48 24 H74 Q81 24 85 30 L88 34 H33Z", "#fff"),
      win:"M41 33 H57 V42 H34Z M61 33 H82 L88 42 H61Z", hl:"M22 46 Q60 44 100 48", w:[34, 88, 66, 10], lt:[105, 53], tl:[13, 52], rim:"#fff", over:r(12, 60, 9, 4, 2, U("ch")) + r(100, 60, 9, 4, 2, U("ch"))}) + tw(24, 26, 4, .5),
    sporaraba: () => lg("a", "#ffb04a,#ff5a1f,#b82a00") + car({glow:"#ff7a1a", body:"M8 66 L10 56 Q14 50 30 48 L48 36 Q54 32 66 32 H76 Q84 33 91 45 Q108 47 112 57 V66Z", in:p("M20 52 L112 47 V51 L20 56Z", "#fff", 'opacity=".9"') + p("M20 57.5 L112 52.5 V54 L20 59Z", "#2a0d00", 'opacity=".6"'),
      win:"M52 37 H74 Q79 38 83 45 L40 47Z", hl:"M50 35 Q60 33 76 34", w:[30, 90, 66, 10], lt:[110, 56], tl:[8, 56], rim:"#ffc83d", back:p("M4 44 H20 V47 H16 V52 H11 V47 H4Z", "#1c2147")}) + tw(98, 26, 5, .2, "#ffe0b8"),
    suv: () => lg("a", "#d9c7a0,#9c8558,#5a4a2a") + car({glow:"#ffd76a", body:"M12 66 V40 Q12 35 17 35 L22 20 Q23 17 27 17 H78 Q82 17 83 20 L90 37 L104 39 Q110 40 110 46 V66Z", in:r(12, 50, 100, 3, 0, "#2a2210", 'opacity=".5"'),
      win:"M27 22 H42 V35 H23Z M46 22 H61 V35 H46Z M65 22 H78 L84 35 H65Z", w:[34, 88, 65, 12], lt:[109, 46], tl:[11, 42], rim:"#ff7a1a", back:r(5, 36, 8, 22, 3.4, "#11142a") + r(28, 12, 48, 4, 2, "#1c2147"),
      over:[36, 46, 56, 66].map((x, i) => pulse(x, 12, 2.6, "#fff6c0", 1.6, i*.2) + c(x, 12, 1.5, "#fff")).join("") + r(100, 58, 12, 5, 2, "#1c2147")}),
    /* 12 Ara 2026 (kullanıcı: "hiper arabayı değişelim"): mor kama yerine alev turuncusu, alçak ve uzun gövde, büyük arka kanat, yan hava girişi */
    hiper: () => lg("a", "#ffe58a,#ff7a1a,#b3220a") + car({glow:"#ff9a3c", body:"M3 66 L4 60 Q7 55 22 53 Q40 51 52 43 Q63 35 79 37 Q93 39 101 49 Q114 51 116.5 58 L117 66Z",
      in:p("M58 52 L86 50 L80 64 H56Z", "#1a0a06", 'opacity=".85"') + p("M4 60 Q7 55 22 53 Q40 51 52 43 L54 47 Q40 55 22 57 Q10 58 4 62Z", "#fff", 'opacity=".22"') + ln("M10 62.5 H52 M86 62.5 H114", "#1a0a06", 2.2) + ln("M62 55 H80 M61 58.4 H78", "#ff9a3c", 1),
      win:"M55 45 Q64 38.6 78 39.6 Q87 41.4 92 48.4 L59 50.4Z", hl:"M44 46.6 Q58 36.4 79 38.4", w:[29, 93, 66, 11], lt:[114.6, 57.6], tl:[5, 59.6], rim:"#ffd23d",
      back:p("M2 36 H25 L27 40.6 H21.6 L24 54 H18 L15.6 40.6 H2Z", "#1a0a06") + r(2, 36, 23, 1.8, 0, "#ff9a3c"),
      over:ln("M100 62.4 Q108 62 116 63.4", "#1a0a06", 2) + ln("M68 50.4 V63", "#7a1a06", .9, 'opacity=".7"') + p("M96 50 L104 51 L101 54Z", "#fff6c0")}) + tw(20, 24, 5, .3, "#ffe58a") + tw(100, 28, 4, 1.5, "#ffe58a"),

    /* ===== LÜKS: EV ===== */
    ev: () => lg("a", "#c9824a,#7a4420") + lg("rf", "#ff8a5c,#c8402a") + floor("#ffc83d", 46) + p("M96 78 V52 L102 38 L108 52 V78Z", "#1f6b4a") + p("M94 78 V60 L102 44 L110 60 V78Z", "#2a8f62", 'opacity=".8"')
      + body("M26 78 V40 L60 10 L94 40 V78Z", U("a"), {dy:70}) + ln("M26 52 H94 M26 64 H94", "#5a3214", 1, 'opacity=".5"') + p("M18 44 L60 6 L102 44 L96 48 L60 16 L24 48Z", U("rf")) + ln("M24 44 L60 12", "#fff", 1.2, 'opacity=".5"')
      + p("M48 46 L60 30 L72 46 V58 H48Z", "#3a1f0c") + p("M51 46 L60 34 L69 46 V56 H51Z", "#ffd76a") + `<path d="M51 46 L60 34 L69 46 V56 H51Z" fill="#ffc83d" ${BL1}>${an("opacity", ".2;.7;.2", 3.2)}</path>` + ln("M60 34 V56 M51 46 H69", "#7a4420", 1)
      + r(54, 62, 12, 16, 2, "#3a1f0c") + c(63.5, 70, 1, "#ffc83d") + win(32, 62, 12, 9, .8) + win(76, 62, 12, 9, 1.6) + r(76, 16, 7, 14, 1, "#5a3214")
      + [0, 1.2].map(b => `<circle cx="79.5" cy="12" r="3" fill="#cfd6ff" opacity="0">${an("opacity", "0;.5;0", 2.6, b)}${an("cy", "12;0", 2.6, b)}</circle>`).join(""),
    buyukev: () => lg("a", "#f4f6ff,#b9c3e6") + lg("rf", "#5a6aa8,#2a3466") + floor("#ffc83d", 50) + body("M66 78 V44 H110 V78Z", U("a"), {dy:72}) + r(63, 40, 50, 5, 1.6, U("rf")) + r(72, 54, 32, 24, 2, "#2a3466") + ln("M72 60 H104 M72 66 H104 M72 72 H104", "#4a5690", 1)
      + body("M12 78 V28 H70 V78Z", U("a"), {dy:72, beg:.7}) + r(8, 23, 66, 6, 1.8, U("rf")) + r(12, 50, 58, 3, 0, "#8f9bc8") + ln("M16 53 V62 M26 53 V62 M36 53 V62 M46 53 V62 M56 53 V62 M66 53 V62 M12 62 H70", "#5a6aa8", 1.2)
      + win(18, 33, 14, 14, 0) + win(36, 33, 14, 14, 1) + win(54, 33, 12, 14, 2) + win(18, 66, 12, 9, .5) + r(36, 64, 12, 14, 1.6, "#5a3214") + c(45.4, 71, 1, "#ffc83d") + win(54, 66, 12, 9, 1.5)
      + c(6, 72, 7, "#2a8f62") + c(114, 73, 6, "#2a8f62") + pulse(42, 60, 1.6, "#fff6c0", 2),
    villa: () => lg("a", "#ffffff,#cfd6f0") + lg("pl", "#7df0ff,#1a8fe0") + floor("#7df0ff", 52) + p("M0 78 Q30 60 62 70 L120 78Z", "#2a3466") + body("M10 70 V46 H78 V70Z", U("a"), {dy:66}) + r(6, 42, 78, 5, 1.6, "#8f9bc8")
      + r(14, 50, 44, 18, 1.4, U("gl")) + `<rect x="14" y="50" width="44" height="18" rx="1.4" fill="#ffd76a" opacity=".5">${an("opacity", ".3;.6;.3", 4)}</rect>` + ln("M28.6 50 V68 M43.4 50 V68", "#fff", 1.2) + r(62, 52, 12, 18, 1.4, "#3a2a1a")
      + body("M30 42 V22 H98 V42Z", U("a"), {dy:38, beg:.9}) + r(26, 18, 76, 5, 1.6, "#8f9bc8") + r(34, 26, 60, 13, 1.4, U("gl")) + `<rect x="34" y="26" width="60" height="13" rx="1.4" fill="#ffd76a" opacity=".5">${an("opacity", ".6;.3;.6", 4)}</rect>` + ln("M49 26 V39 M64 26 V39 M79 26 V39", "#fff", 1.2)
      + r(60, 68, 58, 10, 5, U("pl")) + `<g>${at("translate", "0 0;6 0;0 0", 3)}${ln("M68 73 h8 M84 73 h8 M100 73 h8", "#fff", 1.2, 'opacity=".8"')}</g>` + r(60, 68, 58, 10, 5, "#7df0ff", `opacity=".35" ${BL}`)
      + ln("M108 66 Q106 46 110 34", "#8a5a2b", 3) + `<g>${at("rotate", "-3 110 34;3 110 34;-3 110 34", 4)}${p("M110 34 Q98 28 92 36 Q100 32 110 34 Q104 20 94 22 Q106 24 110 34 Q112 20 122 24 Q114 26 110 34 Q120 30 122 40 Q116 34 110 34Z", "#3db85a")}</g>` + tw(16, 30, 4, .4),

    /* ===== LÜKS: TEKNE ===== */
    yat: () => lg("a", "#ffffff,#d6defa") + lg("sl", "#ff9a5c,#ff4d6a,#b4268a", 1, 1) + lg("s2", "#ffffff,#bfd4ff", 1, 1) + c(98, 18, 9, "#fff3b0", `opacity=".5" ${BL}`) + c(98, 18, 5, "#fff3b0")
      + bob(ln("M58 8 V56", U("ch"), 2) + body("M62 10 V52 H98Z", U("sl"), {dark:0}) + body("M54 16 V52 H24Z", U("s2"), {dark:0, beg:.8}) + ln("M66 22 L88 50", "#fff", .8, 'opacity=".5"') + pulse(58, 7, 2.4, "#ff4d6a", 1.4) + c(58, 7, 1.2, "#fff")
        + body("M14 56 H106 L94 74 H28Z", U("a"), {dy:68}) + p("M17 60 H103.5 L101 64 H19.5Z", "#1c2a66") + ln("M30 68 H92", "#ffc83d", 1.4) + [40, 52, 64, 76].map(x => c(x, 62, 1.1, "#ffd76a")).join(""), 1.6, 3.2) + waves(72) + tw(20, 30, 4, .5),
    motoryat: () => lg("a", "#ffffff,#d0d8f5") + floor("#7df0ff", 50) + bob(ln("M58 22 V8 M50 12 H66", U("ch"), 1.6) + pulse(58, 8, 2.2, "#ff4d6a", 1.2) + body("M42 34 L45 22 H76 L84 34Z", U("a"), {dark:0}) + r(49, 25.5, 26, 5, 1.6, "#12183a")
        + body("M26 48 L30 33 H88 L100 46Z", U("a"), {dark:0, beg:.6}) + r(35, 37, 52, 6, 1.6, "#12183a") + [40, 50, 60, 70, 80].map((x, i) => `<rect x="${x}" y="38.4" width="5" height="3.2" rx="1" fill="#ffd76a">${an("opacity", "1;.4;1", 3, i*.4)}</rect>`).join("")
        + body("M4 50 L116 44 L102 74 H20Z", U("a"), {dy:66, beg:1.2}) + p("M7 54 L113 48.5 L110.6 53 L9.6 58.5Z", "#12183a") + ln("M14 64 L106 60", "#ffc83d", 1.6) + [28, 44, 60, 76, 92].map(x => c(x, 69, 1.6, "#7df0ff") + pulse(x, 70, 3, "#7df0ff", 2.4, x/40)).join(""), 1.4, 3.6) + waves(73),

    /* ===== LÜKS: GÜNLÜK ===== */
    scooter: () => lg("a", "#3af0d0,#0c9c9c") + floor("#3af0d0", 44) + ln("M92 68 L80 16", U("a"), 4.6) + ln("M91 64 L80.6 18", "#fff", 1, 'opacity=".5"') + ln("M70 16 H90", "#12183a", 4.4) + r(66, 13.6, 8, 5, 2.4, "#ff7a1a") + r(86, 13.6, 8, 5, 2.4, "#12183a")
      + body("M24 60 H84 Q88 60 88 64 Q88 68 84 68 H24 Q20 68 20 64 Q20 60 24 60Z", "#1c2147", {dark:0}) + r(26, 61.5, 56, 2, 1, "#3af0d0", `${BL1}`) + r(26, 61.8, 56, 1.4, .7, "#b8fff1") + p("M10 66 Q18 52 30 60 L24 62 Q18 58 14 66Z", U("a"))
      + pulse(84, 24, 3.4, "#fff6c0", 2) + c(84, 24, 1.8, "#fff") + wheel(22, 70, 8, "#3af0d0") + wheel(94, 70, 8, "#3af0d0") + tw(46, 34, 5, .4, "#b8fff1"),
    kulaklik: () => lg("a", "#3a4266,#12183a") + lg("n", "#ff4dd2,#7b5cff,#19e0ff", 1, 1) + floor("#b46bff", 36) + ln("M30 48 Q30 12 60 12 Q90 12 90 48", U("a"), 7) + ln("M33 40 Q36 17 60 15.5", "#fff", 1.2, 'opacity=".4"') + ln("M44 16 Q60 9 76 16", U("n"), 2.4)
      + body("M18 46 Q18 38 26 38 H34 Q40 38 40 46 V66 Q40 74 34 74 H26 Q18 74 18 66Z", U("a"), {dy:66}) + body("M80 46 Q80 38 86 38 H94 Q102 38 102 46 V66 Q102 74 94 74 H86 Q80 74 80 66Z", U("a"), {dy:66, beg:.6})
      + `<rect x="21" y="41" width="16" height="30" rx="6" fill="none" stroke="url(#n)" stroke-width="1.8">${an("opacity", "1;.4;1", 2)}</rect><rect x="83" y="41" width="16" height="30" rx="6" fill="none" stroke="url(#n)" stroke-width="1.8">${an("opacity", ".4;1;.4", 2)}</rect>`
      + [52, 57, 62, 67].map((x, i) => `<rect x="${x}" y="50" width="2.6" height="14" rx="1.3" fill="url(#n)">${an("height", "6;16;8;14;6", 1.2, i*.15)}${an("y", "58;48;56;50;58", 1.2, i*.15)}</rect>`).join(""),
    telefon: () => lg("a", "#3a4266,#12183a") + lg("sc", "#19e0ff,#7b5cff,#ff4dd2", 1, 1) + floor("#7b5cff", 30) + bob(`<g transform="rotate(-8 60 44)">${body("M40 10 Q40 4 46 4 H74 Q80 4 80 10 V76 Q80 82 74 82 H46 Q40 82 40 76Z", U("a"), {dark:0})}${r(43, 7, 34, 72, 4, U("sc"))}${r(54, 9, 12, 3, 1.5, "#0b0e20")}`
      + `${c(60, 34, 11, "#fff", 'opacity=".16"')}${p("M56.5 28.5 L67 34 L56.5 39.5Z", "#fff")}${[[47, 52], [57, 52], [67, 52], [47, 62], [57, 62], [67, 62]].map(([x, y], i) => r(x, y, 7, 7, 2, ["#fff", "#ffc83d", "#2ee59d", "#ff7a1a", "#fff", "#8ff3ff"][i], 'opacity=".9"')).join("")}${r(52, 74.5, 16, 2, 1, "#fff", 'opacity=".8"')}${p("M43 7 H60 L46 79 H43Z", "#fff", 'opacity=".12"')}</g>`, 2, 3)
      + tw(94, 22, 6, 0, "#d8ccff") + tw(22, 56, 4, 1.1, "#9af1ff") + [0, .6].map(b => `<circle cx="88" cy="46" r="3" fill="none" stroke="#ff4dd2" stroke-width="1.4" opacity="0">${an("r", "3;11", 1.8, b)}${an("opacity", ".9;0", 1.8, b)}</circle>`).join(""),
    kamera: () => lg("a", "#4a5278,#171b38") + rg("l", "#7df0ff,#2b6bff,#0b0e20", .35, .35, .8) + floor("#ff7a1a", 40) + r(40, 16, 26, 12, 3, "#2a3158") + body("M14 30 Q14 22 22 22 H98 Q106 22 106 30 V66 Q106 74 98 74 H22 Q14 74 14 66Z", U("a"), {dy:66})
      + r(14, 33, 92, 4, 0, "#ff7a1a") + r(20, 40, 14, 30, 3, "#0b0e20", 'opacity=".5"') + c(62, 50, 21, "#0b0e20") + c(62, 50, 21, "none", 'stroke="url(#ch)" stroke-width="2.4"') + c(62, 50, 15, U("l")) + c(62, 50, 7, "#0b0e20", 'opacity=".7"') + e(55, 43, 5, 3, "#fff", 'opacity=".55" transform="rotate(-35 55 43)"')
      + r(22, 26, 14, 6, 2, "#fff6c0") + pulse(96, 28, 3, "#ff3b5c", 1) + c(96, 28, 2, "#ff3b5c") + `<text x="90" y="46" font-family="Arial" font-weight="900" font-size="6" fill="#fff" opacity=".8" text-anchor="middle">4K</text>` + tw(104, 14, 6, .2),
    evsinema: () => lg("a", "#2a3158,#0e1228") + lg("sc", "#ff4dd2,#7b5cff,#19e0ff", 1, 1) + floor("#7b5cff", 50) + r(10, 6, 100, 58, 5, "#7b5cff", `opacity=".5" ${BL}`) + body("M12 12 Q60 6 108 12 V60 Q60 54 12 60Z", "#0b0e20", {dark:0, so:.12})
      + p("M15 15 Q60 9.5 105 15 V57 Q60 51.5 15 57Z", U("sc")) + p("M15 44 L38 26 L54 40 L70 22 L105 46 V57 Q60 51.5 15 57Z", "#12183a", 'opacity=".55"') + c(84, 22, 5, "#fff3b0") + c(60, 35, 9, "#fff", 'opacity=".9"') + p("M57 30 L66 35 L57 40Z", "#7b5cff")
      + r(40, 62, 40, 4, 2, U("ch")) + r(28, 68, 64, 6, 3, U("a")) + [34, 44, 54, 64, 74, 84].map((x, i) => `<rect x="${x}" y="70" width="3" height="2" rx="1" fill="#19e0ff">${an("opacity", ".3;1;.3", 1.2, i*.2)}</rect>`).join(""),
    oyunodasi: () => lg("a", "#4a5278,#171b38") + lg("n", "#ff4dd2,#7b5cff,#19e0ff", 1, 0) + floor("#ff4dd2", 44) + bob(body("M22 34 Q22 24 34 24 H86 Q98 24 98 34 L106 62 Q108 74 98 74 Q90 74 82 62 H38 Q30 74 22 74 Q12 74 14 62Z", U("a"), {dy:66})
      + ln("M26 30 Q34 26 44 26 M76 26 Q88 26 94 30", "#fff", 1.4, 'opacity=".45"') + `<path d="M36 61 H84" fill="none" stroke="url(#n)" stroke-width="2.4" stroke-linecap="round">${an("opacity", "1;.5;1", 1.6)}</path>`
      + r(35.4, 36, 5.2, 16, 1.6, "#0b0e20") + r(30, 41.4, 16, 5.2, 1.6, "#0b0e20") + c(82, 36, 3.6, "#ffc83d") + c(90, 43.5, 3.6, "#ff4d6a") + c(74, 43.5, 3.6, "#19e0ff") + c(82, 51, 3.6, "#2ee59d")
      + c(50, 52, 5.4, "#0b0e20") + c(50, 52, 3.4, U("n")) + c(68, 52, 5.4, "#0b0e20") + c(68, 52, 3.4, U("n")) + r(54, 34, 12, 4, 2, "#0b0e20") + pulse(60, 36, 1.6, "#19e0ff", 1), 2.4, 2.8) + tw(104, 20, 6, 0, "#ffc8f3") + tw(16, 26, 4, 1.4, "#9af1ff"),
    kiyafet: () => lg("a", "#2a2f6e,#12183a") + lg("sl", "#fff6dc,#e8cf9a") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor("#ffc83d", 36) + ln("M60 16 Q60 6 67 6", U("ch"), 2.4) + ln("M36 24 L60 14 L84 24", U("ch"), 2.4)
      + body("M36 24 L16 40 L26 54 L37 46Z", U("sl"), {dark:0}) + body("M84 24 L104 40 L94 54 L83 46Z", U("sl"), {dark:0, beg:.5}) + body("M36 24 L49 17 Q60 27 71 17 L84 24 V76 H36Z", U("a"), {dy:68, beg:.9})
      + ln("M49 17 Q60 27 71 17", U("g"), 3) + ln("M60 26 V76", "#0b0e20", 1.2) + r(36, 69, 48, 7, 0, U("g")) + ln("M36 72.5 H84", "#12183a", 1.4) + ln("M18.5 42 L28.5 51 M101.5 42 L91.5 51", U("g"), 2.4) + star5(72, 40, 7, U("g")) + [42, 50, 58].map(y => c(57, y, 1.3, U("g"))).join("") + tw(98, 18, 6, .3, "#fff3b0"),
    saat: () => lg("s", "#6a4a2e,#2e1a0c") + lg("a", "#ffffff,#c3cdf0,#6a7399") + rg("d", "#2b4fd6,#0b1640") + watch({glow:"#8fb4ff", mk:"#fff", sec:"#ffc83d", tw:"#d6e4ff"}),

    /* ===== LÜKS: BÜYÜK OYUNCAKLAR ===== */
    /* 13 Ara 2026 (kullanıcı: "araçlarımdaki araba tasarımlarını geliştirelim, ilk bisiklet sonra scooter, üstü açık spor araba"): motor yeniden çizildi (spor motosiklet), bisiklet ve üstü açık spor araba yeni */
    motor: () => lg("a", "#ff8a7a,#e0262a,#7a0a0a") + floor("#ff4d4d", 48)
      + ln("M24 64 L54 56", "#1c2147", 5) + ln("M96 64 L85 34", U("ch"), 4.4) + ln("M95 62 L85.6 36", "#fff", 1, 'opacity=".5"') + ln("M56 62 H14", U("ch"), 4) + ln("M54 59 H20", "#7a84b0", 1) + c(13, 62, 2.6, "#0b0e20")
      + body("M46 46 Q46 43 50 43 H68 Q72 43 72 47 V58 Q72 62 68 62 H50 Q46 62 46 58Z", U("ch"), {dark:0}) + ln("M50 48 H68 M50 52 H68 M50 56 H68", "#3a4266", 1.2)
      + p("M16 34 L46 39 L48 46 H30Z", "#12183a") + p("M16 34 L27 35.8 L26 39 H19Z", "#ff3b5c") + p("M32 37 H52 Q54 41 50 43 H36Z", "#0b0e20")
      + body("M40 46 Q48 30 68 29 L84 26 Q94 28 93 38 L86 47 Q76 52 62 49 H42Z", U("a"), {dy:40}) + ln("M48 39 Q58 31 72 31", "#fff", 1.5, 'opacity=".65"') + p("M66 40 L84 36 L82 44 L68 46Z", "#fff", 'opacity=".85"') + p("M66 44 L83 40.4 L82.6 42 L66.6 45.6Z", "#12183a", 'opacity=".7"')
      + p("M79 27 Q84 15 92 19 L92 28Z", "#9fdcff", 'opacity=".85"') + p("M81 26 Q84 19 88 19 L87 25Z", "#fff", 'opacity=".5"') + ln("M84 30 L77 25", "#0b0e20", 2.6)
      + pulse(93, 35, 4.4, "#fff6c0", 2) + c(92.6, 35, 2.6, "#fff") + wheel(24, 64, 13.5, "#ff4d4d") + wheel(96, 64, 13.5, "#ff4d4d") + p("M84 50 Q96 46 108 54 L105 57 Q95 51 86 54Z", U("a")) + tw(108, 20, 5, .2, "#ffd0d0"),
    bisiklet: () => { const W = (x, y) => c(x, y, 16, "none", 'stroke="#0b0e20" stroke-width="4.6"') + c(x, y, 13.4, "none", 'stroke="#c9d2f5" stroke-width="1.3"') + [0, 30, 60, 90, 120, 150].map(a => { const dx = Math.cos(a*Math.PI/180)*13, dy = Math.sin(a*Math.PI/180)*13; return ln(`M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)} L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`, "#8f9bc8", .7); }).join("") + c(x, y, 2.6, "#ffc83d");
      return lg("a", "#ffc46a,#ff7a1a,#c94a06") + floor("#ff8a1f", 46) + W(26, 62) + W(94, 62)
        + ln("M26 62 L48 34 L80 34 L58 62Z", "#0b0e20", 7) + ln("M26 62 L48 34 L80 34 L58 62Z", U("a"), 4) + ln("M48 34 L58 62", "#0b0e20", 7) + ln("M48 34 L58 62", U("a"), 4)
        + ln("M80 34 L94 62", "#0b0e20", 6) + ln("M80 34 L94 62", U("ch"), 3.2) + ln("M80 34 L77 22", "#0b0e20", 5.4) + ln("M80 34 L77 22", U("ch"), 2.8) + ln("M70 20 H82 Q88 20 88 26", "#0b0e20", 5.4) + ln("M70 20 H82 Q88 20 88 26", "#2a3160", 2.8)
        + ln("M48 34 L45 24", "#0b0e20", 5) + ln("M48 34 L45 24", U("ch"), 2.4) + p("M34 20 H52 Q56 21 54 25 H40 Q34 25 34 20Z", "#0b0e20") + p("M37 21 H50 L49.4 22.6 H38Z", "#fff", 'opacity=".3"')
        + c(58, 62, 6, "#0b0e20") + c(58, 62, 3.4, U("ch")) + ln("M58 62 L65 72", "#0b0e20", 3) + ln("M61 72.6 H69", "#0b0e20", 3.2) + ln("M58 62 L26 62", "#3a4266", 1.2, 'opacity=".9"') + ln("M30 44 L60 40", "#fff", 1, 'opacity=".5"') + tw(104, 22, 5, .2, "#ffe0b8"); },
    altinAraba: () => lg("a", "#7fd0ff,#1f6bff,#0a2a9c") + lg("st", "#f4d9b0,#c99a62") + car({glow:"#3f8bff", body:"M6 66 L8 55 Q12 49 28 47 L46 45 H84 Q90 44 96 46 Q110 48 114 57 V66Z",
      in:p("M18 53 L114 50 V52.4 L18 55.4Z", "#fff", 'opacity=".85"') + p("M44 45 H86 V48 H44Z", "#0b0e20", 'opacity=".55"'), win:"M76 45 L86 34 Q88 32.500 90 34 L92 45Z", hl:"M14 51 Q40 46 76 46", w:[30, 92, 66, 10.5], lt:[112, 56], tl:[6, 56], rim:"#e8eeff",
      back:p("M42 46 V37 Q42 33 46 33 H52 Q56 33 56 37 V46Z", U("st")) + p("M60 46 V37 Q60 33 64 33 H70 Q74 33 74 37 V46Z", U("st")) + p("M42 37 Q42 33 46 33 H52 Q56 33 56 37 V39 H42Z", "#fff", 'opacity=".35"') + p("M60 37 Q60 33 64 33 H70 Q74 33 74 37 V39 H60Z", "#fff", 'opacity=".35"') + p("M20 46 H40 V42 Q30 40 20 44Z", "#12183a")
        + ln("M76 46 Q78 40 82 40", "#0b0e20", 2.4)}) + tw(100, 24, 5, .2, "#cfe6ff"),
    jetski: () => lg("a", "#ffe45e,#ff9a1a,#d2560a") + bob(`<g transform="rotate(-6 60 56)">${body("M12 60 Q32 48 54 48 L72 32 H82 L79 48 Q100 50 112 62 Q76 76 20 70Z", U("a"), {dy:64})}${p("M40 49 L68 45 L71 51 L44 55Z", "#12183a")}${ln("M70 34 L80 24", "#12183a", 3)}${r(76, 21, 10, 4, 2, "#ff4d6a")}${p("M72 32 H82 L80.4 40 H66Z", U("gl"))}${ln("M24 63 Q60 70 104 60", "#fff", 2)}${ln("M30 57 Q44 51 54 50.5", "#fff", 1.2, 'opacity=".6"')}<text x="92" y="60" font-family="Arial" font-weight="900" font-style="italic" font-size="8" fill="#12183a">77</text></g>`, 2.4, 2.2)
      + [[8, 58, 0], [3, 66, .3], [12, 50, .6], [0, 54, .9]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#dff6ff" opacity="0">${an("opacity", "0;1;0", 1.2, b)}${an("cx", `${x};${x - 8}`, 1.2, b)}</circle>`).join("") + waves(70) + tw(104, 24, 5, .5, "#fff3b0"),
    tablo: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + lg("cv", "#12183a,#3a1a6e") + floor("#ffc83d", 44) + p("M60 0 L16 78 H104Z", "#fff6c0", 'opacity=".1"') + body("M14 12 H106 V72 H14Z", U("a"), {dark:0}) + r(20, 18, 80, 48, 1, U("cv"))
      + c(78, 34, 11, "#ff7a1a") + c(78, 34, 11, "#ffc83d", `opacity=".5" ${BL}`) + p("M20 66 L42 38 L56 54 L70 34 L100 66Z", "#19e0ff", 'opacity=".85"') + p("M20 66 L34 52 L50 66Z", "#ff4dd2", 'opacity=".9"') + ln("M26 26 Q40 20 50 30 T74 24", "#fff", 1.6) + c(34, 30, 3, "#2ee59d")
      + r(20, 18, 80, 48, 1, "none", 'stroke="#7a4d00" stroke-width="1.4"') + pulse(60, 5, 3, "#fff6c0", 2.4) + r(54, 2, 12, 4, 2, U("ch")) + tw(100, 16, 5, .4, "#fff3b0"),
    studyo: () => lg("a", "#3a4266,#12183a") + lg("n", "#2ee59d,#ffc83d,#ff4d6a", 0, 1) + floor("#ff4d6a", 48) + body("M8 52 L18 36 H102 L112 52 V70 Q112 76 106 76 H14 Q8 76 8 70Z", U("a"), {dy:68}) + p("M18 36 H102 L108 46 H12Z", "#0b0e20", 'opacity=".5"')
      + [20, 30, 40, 50, 60, 70, 80, 90].map((x, i) => `<rect x="${x}" y="40" width="5" height="18" rx="1.6" fill="#0b0e20"/><rect x="${x + .8}" y="50" width="3.4" height="7" rx="1.2" fill="url(#n)">${an("height", "4;16;7;12;4", 1 + (i % 3)*.25, i*.12)}${an("y", "53;41;50;45;53", 1 + (i % 3)*.25, i*.12)}</rect>`).join("")
      + [22, 36, 50, 64, 78, 92].map((x, i) => c(x, 67, 3, U("ch")) + ln(`M${x} 67 l${i % 2 ? 1.6 : -1.6} -2`, "#12183a", 1)).join("") + r(101, 40, 4, 22, 2, "#0b0e20") + r(99.6, 46, 6.8, 4, 1.4, "#ff4d6a")
      + bob(body("M52 6 Q52 0 60 0 Q68 0 68 6 V20 Q68 26 60 26 Q52 26 52 20Z", U("ch"), {dark:0}) + ln("M53 8 H67 M53 13 H67 M53 18 H67", "#3a4266", 1) + ln("M48 18 Q48 31 60 31 Q72 31 72 18", "#12183a", 2) + ln("M60 31 V36", "#12183a", 2.4), 1, 3) + tw(18, 18, 5, .2, "#ffd0d8") + tw(102, 16, 4, 1.3, "#d8ffe9"),
    salon: () => lg("a", "#ff7a5c,#c21a1a") + lg("f", "#3a4266,#12183a") + floor("#ff4d4d", 48) + r(10, 8, 6, 70, 2, U("f")) + r(104, 8, 6, 70, 2, U("f")) + r(10, 8, 100, 6, 2, U("f")) + ln("M12 10 H108", "#fff", .8, 'opacity=".35"')
      + `<g>${at("rotate", "-4 38 14;4 38 14;-4 38 14", 2.6)}${ln("M38 14 V24", U("ch"), 2)}${body("M28 24 Q28 20 32 20 H44 Q48 20 48 24 V58 Q48 66 38 66 Q28 66 28 58Z", U("a"), {dy:56})}${r(28, 30, 20, 3, 0, "#12183a")}${r(28, 50, 20, 3, 0, "#12183a")}${ln("M32 24 V56", "#fff", 1.2, 'opacity=".4"')}</g>`
      + r(58, 30, 44, 4, 2, U("ch")) + r(60, 22, 5, 20, 2, U("a")) + r(66, 25, 4, 14, 2, "#12183a") + r(95, 22, 5, 20, 2, U("a")) + r(90, 25, 4, 14, 2, "#12183a") + ln("M70 34 V52 M90 34 V52", U("f"), 3)
      + body("M62 54 H98 Q102 54 102 58 Q102 62 98 62 H62 Q58 62 58 58 Q58 54 62 54Z", "#12183a", {dark:0}) + ln("M66 62 L62 76 M94 62 L98 76", U("f"), 3) + ln("M80 68 Q80 60 86 60", "none", 0)
      + `<text x="60" y="6" font-family="Arial" font-weight="900" font-size="1" fill="none">.</text>` + tw(54, 44, 5, .6, "#ffd0d0"),
    heli: () => lg("a", "#3a4266,#12183a") + lg("g", "#fff3b0,#ffc83d,#a86a0a") + floor("#ffc83d", 44) + bob(`<ellipse cx="62" cy="13" rx="48" ry="3" fill="#cfd6ff" opacity=".45">${an("rx", "48;8;48", .32)}</ellipse>` + r(60, 13, 4, 10, 1, U("ch"))
      + body("M40 36 L8 30 V37 L40 46Z", U("a"), {dark:0}) + p("M3 18 H12 V42 H3Z", U("g")) + `<ellipse cx="7.5" cy="30" rx="2" ry="11" fill="#cfd6ff" opacity=".5">${an("ry", "11;2;11", .26)}</ellipse>`
      + body("M36 38 Q36 22 56 22 H72 Q96 24 98 44 Q98 58 76 58 H50 Q36 56 36 38Z", U("a"), {dy:50}) + p("M70 26 Q92 28 94 44 H70Z", U("gl")) + p("M70 26 Q80 27 86 31 L72 42 H70Z", "#fff", 'opacity=".3"') + r(46, 30, 18, 12, 3, U("gl")) + ln("M38 48 Q64 54 96 48", U("g"), 2)
      + ln("M38 70 H96 M50 58 V70 M82 58 V70", U("ch"), 2.6) + pulse(98, 46, 2.6, "#ff3b5c", .9) + c(98, 46, 1.4, "#fff"), 2.6, 2.4) + tw(110, 26, 5, .3, "#fff3b0"),
    jet: () => lg("a", "#ffffff,#cfd6f0,#8f9bc8") + lg("t", "#19e0ff,#2b6bff") + floor("#19e0ff", 50) + [0, .5, 1].map((b, i) => `<rect x="${-10}" y="${40 + i*5}" width="26" height="1.6" rx=".8" fill="#fff" opacity="0">${an("opacity", "0;.7;0", 1.4, b)}${an("x", "10;-22", 1.4, b)}</rect>`).join("")
      + bob(`<g transform="rotate(-6 60 46)">${p("M20 40 L12 14 H26 L42 39Z", U("t"))}${r(30, 29, 24, 10, 5, U("ch"))}${c(31, 34, 4, "#12183a")}${body("M8 48 Q14 38 40 38 H88 Q110 40 116 48 Q110 56 88 56 H26 Q10 56 8 48Z", U("a"), {dy:50})}${p("M98 40.6 Q108 42 112.6 47 H98Z", "#12183a")}${[52, 60, 68, 76, 84].map(x => r(x, 42.6, 4.6, 4.6, 2.3, "#12183a")).join("")}${ln("M14 51.5 H108", U("t"), 2)}${p("M48 52 H78 L54 76 H40Z", U("a"))}${p("M48 52 H78 L74 56 H46Z", "#12183a", 'opacity=".25"')}${pulse(54, 75, 2.2, "#ff3b5c", .8)}</g>`, 2.4, 3) + tw(100, 18, 5, .4, "#d6f6ff"),
    yazlik: () => lg("a", "#ffffff,#dfe6ff") + lg("rf", "#ff9a6a,#d2502a") + lg("sd", "#fff0b0,#ffc060") + c(100, 15, 15, "#fff3b0", `opacity=".35" ${BL}`) + c(100, 15, 7.5, "#fff3b0") + waves(66)
      + body("M0 74 Q44 60 120 68 V90 H0Z", U("sd"), {dy:82, dk:.1}) + body("M20 68 V42 H74 V68Z", U("a"), {dy:63}) + p("M15 43 L47 23 L79 43Z", U("rf")) + p("M15 43 L47 23 L51 25.5 L23 43Z", "#fff", 'opacity=".2"')
      + win(28, 47, 9, 10, 0) + win(58, 47, 9, 10, .8) + [24.4, 37.6, 54.4, 67.6].map(x => r(x, 46, 3, 12, .6, "#2b8fe0")).join("") + r(42, 51, 10, 17, 1.2, "#2b6bd6") + c(50, 60, .9, "#ffe08a") + r(40, 68, 14, 2, .6, "#c9b494")
      + ln("M98 72 Q95 56 99 42", "#8a5a2b", 2.8) + `<g>${at("rotate", "-4 99 42;4 99 42;-4 99 42", 3.6)}${ln("M99 42 Q107 35 116 41 M99 42 Q91 34 82 40 M99 42 Q105 31 110 27 M99 42 Q93 31 88 28", "#2a9f62", 2.8)}</g>`
      + r(82, 70, 12, 2, 1, "#e8507a") + ln("M88 70 V62", "#8a5a2b", 1) + p("M80 62 Q88 54 96 62Z", "#ff8ad0") + tw(18, 16, 5, .4, "#fff3b0") + tw(64, 12, 4, 1.4, "#fff"),
    dagevi: () => lg("a", "#c9824a,#7a4420") + lg("sn", "#ffffff,#cfe6ff") + floor("#dff6ff", 48) + p("M-4 78 L26 26 L50 78Z", "#3a4a8a") + p("M26 26 L18 40 L24 37 L27 42 L31 37 L35 41Z", U("sn")) + p("M62 78 L96 20 L126 78Z", "#2f3d78") + p("M96 20 L86 37 L93 33 L97 39 L102 33 L107 38Z", U("sn"))
      + body("M32 76 L60 28 L88 76Z", U("a"), {dy:66}) + ln("M32 76 L60 28 L88 76", "#3a2010", 2.6) + p("M32 76 L60 28 L64 31 L39 76Z", "#fff", 'opacity=".12"') + win(54, 46, 12, 11, 0) + ln("M60 46 V57 M54 51.5 H66", "#7a4420", 1) + r(55, 62, 10, 14, 1, "#3a2010") + c(63, 69.4, .9, "#ffe08a")
      + r(70, 40, 5, 12, .8, "#5a3a22") + [[72.5, 36, 0], [74, 30, .7], [71, 25, 1.4]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="3" fill="#dfe6ff" opacity="0">${an("opacity", "0;.7;0", 2.4, b)}${an("cy", `${y};${y - 8}`, 2.4, b)}</circle>`).join("")
      + [[14, 78], [102, 78], [22, 80]].map(([x, y]) => p(`M${x} ${y} V${y - 6} L${x - 6} ${y - 6} L${x} ${y - 16} L${x - 3} ${y - 16} L${x + 1.5} ${y - 24} L${x + 6} ${y - 16} L${x + 3} ${y - 16} L${x + 9} ${y - 6} L${x + 3} ${y - 6} V${y}Z`, "#1f6b4a")).join("") + tw(46, 14, 5, .3, "#fff") + tw(110, 12, 4, 1.5, "#fff"),
    ciftlik: () => lg("a", "#ff7a6a,#b0261c") + lg("fd", "#9be08a,#3d9a52") + c(22, 16, 14, "#fff3b0", `opacity=".35" ${BL}`) + c(22, 16, 7, "#fff3b0") + floor("#7be08a", 50) + p("M0 80 Q30 58 64 66 Q92 56 120 70 V90 H0Z", U("fd"))
      + body("M30 76 V46 L52 28 L74 46 V76Z", U("a"), {dy:68}) + ln("M28 47 L52 27 L76 47", "#fff", 2.4) + r(44, 54, 16, 22, 1, "#8f1a14") + ln("M44 54 L60 76 M60 54 L44 76 M44 54 H60 V76 H44Z", "#fff", 1.3) + r(47, 36, 10, 8, 1, "#3a1410") + ln("M52 36 V44 M47 40 H57", "#fff", .9)
      + r(80, 36, 14, 40, 3, "#c9cde6") + p("M80 38 Q87 26 94 38Z", "#8f9bc8") + ln("M80 46 H94 M80 56 H94 M80 66 H94", "#8f9bc8", 1) + r(81.4, 38, 3, 38, 1.5, "#fff", 'opacity=".4"')
      + ln("M2 74 H26 M2 78.6 H26 M6 71 V82 M14 71 V82 M22 71 V82", "#f1e3cf", 1.6) + ln("M98 76 H118 M98 80.6 H118 M102 73 V84 M110 73 V84", "#f1e3cf", 1.6) + e(104, 70, 6, 4, "#ffd76a") + ln("M100 70 H108", "#c98a12", .8) + tw(70, 14, 5, .6, "#fff3b0") + tw(104, 22, 4, 1.6, "#fff"),
    rezidans: () => lg("a", "#9ad4ff,#2b4fb0") + lg("dk", "#3a4472,#161c40") + floor("#7df0ff", 46) + r(8, 40, 22, 38, 1.4, U("dk")) + r(90, 30, 24, 48, 1.4, U("dk")) + r(26, 52, 14, 26, 1.2, "#232a58") + r(80, 48, 12, 30, 1.2, "#232a58")
      + [[12, 46], [20, 46], [12, 56], [20, 62], [95, 36], [104, 36], [95, 48], [104, 56], [95, 64]].map(([x, y], i) => `<rect x="${x}" y="${y}" width="5" height="5" rx=".8" fill="#ffd76a">${an("opacity", ".35;1;.35", 2.6 + (i % 3)*.6, i*.3)}</rect>`).join("")
      + body("M42 78 V14 H78 V78Z", U("a"), {dy:70, dk:.2}) + [20, 28, 36, 44, 52, 60, 68].map(y => ln(`M42 ${y} H78`, "#1a3a8a", .8, 'opacity=".6"')).join("") + ln("M51 14 V78 M60 14 V78 M69 14 V78", "#1a3a8a", .8, 'opacity=".6"')
      + [[43.4, 29, 0], [61.4, 37, .9], [52.4, 53, 1.6], [70.4, 61, .4], [43.4, 69, 2]].map(([x, y, b]) => `<rect x="${x}" y="${y}" width="7.2" height="6.4" fill="#fff6c0">${an("opacity", ".2;.95;.2", 3.4, b)}</rect>`).join("")
      + r(38, 10, 44, 5, 1.6, "#eaf4ff") + r(46, 4, 28, 7, 1.4, "#cfe6ff") + win(50, 5.4, 8, 4.4, 0) + win(62, 5.4, 8, 4.4, .7) + ln("M60 4 V-4", "#c9cde6", 1.2) + pulse(60, -3, 2.4, "#ff4d6a", 1.4) + tw(24, 24, 5, .3, "#fff") + tw(98, 18, 4, 1.3, "#dff6ff"),
    kafem: () => lg("a", "#ffe9c0,#d99a5a") + floor("#ffb86a", 48) + body("M16 76 V30 H104 V76Z", U("a"), {dy:68}) + r(30, 12, 60, 14, 3, "#12183a") + r(31.4, 13.4, 57.2, 11.2, 2.2, "none", 'stroke="#ff8ad0" stroke-width="1"')
      + p("M52 17 h12 v3.4 q0 3.6 -4 3.6 h-4 q-4 0 -4 -3.6z", "#fff3e0") + ln("M64 18 q4 0 4 2.4 t-4 2.4", "#fff3e0", 1.2) + [[55, 0], [59, .6]].map(([x, b]) => `<path d="M${x} 15.4 q1.6 -2 0 -4" fill="none" stroke="#ff8ad0" stroke-width="1" stroke-linecap="round" opacity="0">${an("opacity", "0;1;0", 2, b)}</path>`).join("")
      + [0, 1, 2, 3, 4, 5, 6, 7].map(i => p(`M${14 + i*11.5} 28 h11.5 v6 q-5.75 5 -11.5 0z`, i % 2 ? "#fff3e0" : "#e8507a")).join("") + r(22, 44, 42, 24, 1.4, "#12183a") + win(24, 46, 38, 20, 0) + ln("M43 46 V66", "#d99a5a", 1.2)
      + r(30, 58, 8, 1.4, .6, "#8a5a2b") + r(33.4, 59.4, 1.2, 6, 0, "#8a5a2b") + p("M48 55 h5 l-.6 5 h-3.8z", "#c8401a") + r(72, 42, 20, 34, 1.4, "#7a2c16") + r(74.6, 45, 14.8, 14, .8, "#fff0d0") + p("M74.6 59 L82 45 H85 L77.6 59Z", "#fff", 'opacity=".3"') + c(89, 62, 1.1, "#ffe08a")
      + e(106, 72, 7, 1.8, "#8a5a2b") + r(105.2, 72, 1.6, 6, 0, "#12183a") + tw(16, 18, 5, .5, "#fff3b0") + tw(104, 16, 4, 1.5, "#ffd0e6"),
    ada: () => lg("sd", "#fff0b0,#ffc060") + c(96, 16, 16, "#fff3b0", `opacity=".35" ${BL}`) + c(96, 16, 8, "#fff3b0") + waves(64) + e(60, 70, 46, 9, "#7df0ff", `opacity=".3" ${BL}`) + body("M18 72 Q60 38 102 72Z", U("sd"), {dy:68, dk:.12})
      + r(64, 54, 16, 10, 1.6, "#fff") + p("M61 55 L72 46 L83 55Z", "#ff7a5c") + win(68, 57, 5, 5, .5)
      + ln("M46 64 Q42 42 50 24", "#8a5a2b", 3.6) + ln("M46.6 60 Q43.4 44 50 28", "#c98a4b", 1) + `<g>${at("rotate", "-3 50 24;3 50 24;-3 50 24", 4)}${p("M50 24 Q36 15 26 24 Q38 20 50 24 Q42 6 30 8 Q46 10 50 24 Q54 6 68 10 Q58 12 50 24 Q64 17 70 28 Q62 22 50 24Z", "#3db85a")}${c(49, 26, 2.4, "#8a5a2b")}${c(53, 27, 2.2, "#8a5a2b")}</g>`
      + ln("M30 68 Q30 58 34 52", "#8a5a2b", 2.4) + `<g>${at("rotate", "3 34 52;-3 34 52;3 34 52", 3.4)}${p("M34 52 Q26 47 20 52 Q28 50 34 52 Q30 42 22 43 Q31 44 34 52 Q38 43 46 46 Q39 47 34 52Z", "#5fd36e")}</g>` + tw(14, 30, 4, .7, "#fff3b0"),

    /* ===== SOSYAL ===== */
    kizSinema: () => lg("a", "#ffffff,#e6e9fb") + lg("rd", "#ff6b7d,#d21f3c") + floor("#ff4d6a", 40) + `<g transform="rotate(-12 34 40)">${body("M14 30 H56 V52 H14Z", "#12183a", {dark:0})}${r(17, 33, 16, 16, 3, "#ff3b5c", 'opacity=".85"')}${r(37, 33, 16, 16, 3, "#19e0ff", 'opacity=".85"')}${ln("M33 41 H37", "#12183a", 3)}${ln("M19 36 l5 5 M39 36 l5 5", "#fff", 1.2, 'opacity=".6"')}</g>`
      + [[58, 30, 7], [68, 24, 8], [79, 27, 7.4], [88, 32, 6], [64, 33, 6.4], [75, 34, 7], [84, 36, 5.4]].map(([x, y, q], i) => c(x, y, q, i % 2 ? "#fff9df" : "#fff0b8")).join("")
      + body("M52 36 H94 L88 76 H58Z", U("a"), {dy:70, dk:.1}) + p("M60 36 H68 L68.6 76 H64Z", U("rd")) + p("M77 36 H85 L81.4 76 H76.6Z", U("rd")) + e(73, 55, 9, 6, "#fff") + star5(73, 55.5, 5, U("rd")) + tw(104, 18, 6, .1, "#ffd0d8") + tw(24, 66, 4, 1.2),
    kizYemek: () => lg("a", "#ffffff,#c3cdf0,#7a84b0") + lg("f", "#fff3b0,#ff9a1a") + floor("#ff4d6a", 44) + e(60, 68, 44, 8, "#fff") + e(60, 67, 44, 7, "#e6e9fb") + e(60, 66.5, 34, 4.6, "#c3cdf0", 'opacity=".6"')
      + bob(body("M24 62 Q24 30 60 30 Q96 30 96 62Z", U("a"), {dark:0}) + ln("M32 54 Q36 38 54 34", "#fff", 2, 'opacity=".8"') + c(60, 27, 4.4, U("a")) + c(58.8, 25.8, 1.4, "#fff"), 5, 3.4)
      + p("M60 58 L52.4 50 Q49 44 54.6 43.2 Q58 43.2 60 46.6 Q62 43.2 65.4 43.2 Q71 44 67.6 50Z", "#ff3b5c") + p("M60 58 L52.4 50 Q49 44 54.6 43.2 Q58 43.2 60 46.6 Q62 43.2 65.4 43.2 Q71 44 67.6 50Z", "#ff3b5c", `opacity=".7" ${BL}`)
      + r(104, 44, 5, 26, 1.6, "#fff6dc") + `<path d="M106.5 43 Q102.5 37 106.5 30 Q110.5 37 106.5 43Z" fill="url(#f)">${an("d", "M106.5 43 Q102.5 37 106.5 30 Q110.5 37 106.5 43Z;M106.5 43 Q103.5 36 107.5 31 Q110 38 106.5 43Z;M106.5 43 Q102.5 37 106.5 30 Q110.5 37 106.5 43Z", .8)}</path>` + c(106.5, 38, 7, "#ffc83d", `opacity=".4" ${BL}`)
      + r(10, 44, 5, 26, 1.6, "#fff6dc") + `<path d="M12.5 43 Q8.5 37 12.5 30 Q16.5 37 12.5 43Z" fill="url(#f)">${an("d", "M12.5 43 Q8.5 37 12.5 30 Q16.5 37 12.5 43Z;M12.5 43 Q9.5 36 11.5 31 Q16 38 12.5 43Z;M12.5 43 Q8.5 37 12.5 30 Q16.5 37 12.5 43Z", .9)}</path>` + c(12.5, 38, 7, "#ffc83d", `opacity=".4" ${BL}`),
    kizHediye: () => lg("a", KF() ? "#8fc4ff,#2b6bd6,#12307a" : "#ff9ac2,#f0428a,#a81860") + lg("g", "#fff3b0,#ffc83d,#c98a12") + floor(KF() ? "#5aa8ff" : "#ff6fa0", 40) + body("M26 42 H94 V74 Q94 78 90 78 H30 Q26 78 26 74Z", U("a"), {dy:70}) + r(54, 42, 12, 36, 0, U("g"))
      + bob(body("M20 30 Q20 26 24 26 H96 Q100 26 100 30 V42 H20Z", U("a"), {dark:0, beg:.6}) + r(54, 26, 12, 16, 0, U("g")) + e(48, 19, 11, 6.4, U("g"), 'transform="rotate(-24 48 19)"') + e(72, 19, 11, 6.4, U("g"), 'transform="rotate(24 72 19)"') + e(48, 19, 5.6, 2.6, "#a86a0a", 'opacity=".5" transform="rotate(-24 48 19)"') + e(72, 19, 5.6, 2.6, "#a86a0a", 'opacity=".5" transform="rotate(24 72 19)"') + c(60, 22, 5, U("g")), 2.4, 2.2)
      + [34, 44, 76, 86].map((x, i) => c(x, 56 + (i % 2)*8, 2, "#fff", 'opacity=".5"')).join("") + tw(104, 20, 6, 0, "#ffd0e4") + tw(14, 40, 5, .9, "#fff3b0") + tw(100, 60, 4, 1.7),
    kizTatil: () => lg("sk", "#ff9a5c,#ff4d8a,#7b3ad6") + lg("sd", "#ffe9a6,#ffb86a") + r(8, 6, 104, 62, 10, U("sk"), 'opacity=".9"') + c(60, 50, 16, "#fff3b0") + c(60, 50, 22, "#fff3b0", `opacity=".4" ${BL}`) + r(8, 50, 104, 18, 0, "#2b6bff", 'opacity=".75"')
      + [54, 58, 62].map((y, i) => `<rect x="${44 + i*3}" y="${y}" width="${32 - i*6}" height="1.6" rx=".8" fill="#fff3b0" opacity=".8">${an("opacity", ".3;.9;.3", 2, i*.3)}</rect>`).join("") + body("M4 78 Q30 58 60 66 Q90 58 116 78Z", U("sd"), {dark:0})
      + ln("M22 70 Q20 44 28 26", "#5a3214", 3) + `<g>${at("rotate", "-3 28 26;3 28 26;-3 28 26", 4)}${p("M28 26 Q16 18 8 26 Q18 23 28 26 Q22 10 12 12 Q25 14 28 26 Q32 10 44 14 Q35 16 28 26 Q40 20 46 30 Q38 25 28 26Z", "#1f6b4a")}</g>`
      + ln("M98 72 Q100 48 92 30", "#5a3214", 3) + `<g>${at("rotate", "3 92 30;-3 92 30;3 92 30", 4.4)}${p("M92 30 Q104 22 112 30 Q102 27 92 30 Q98 14 108 16 Q95 18 92 30 Q88 14 76 18 Q85 20 92 30 Q80 24 74 34 Q82 29 92 30Z", "#1f6b4a")}</g>` + ln("M28 52 Q60 66 92 54", "#fff", 1.6) + p("M44 58 Q60 68 78 59 L76 63 Q60 71 46 62Z", "#ff4d6a"),
    /* 12 Ara 2026 (kullanıcı: "pırlanta kolye alınca yerine başka bir mücevher gelsin"): altı mücevher, sıradaki çizilir */
    kizKolye: () => (KF() ? JWM : JW)[typeof jewelIx === "function" ? jewelIx() : 0](),
    anneCicek: () => lg("a", "#ffe9d0,#f0b88a") + lg("pk", "#ffb3d1,#ff5c9a") + floor("#ff6fa0", 34) + ln("M52 44 L57 62 M68 44 L63 62 M60 40 V62", "#3db85a", 2.2) + p("M34 46 Q26 38 34 28 Q44 34 44 46Z", "#3db85a") + p("M86 46 Q94 38 86 28 Q76 34 76 46Z", "#3db85a")
      + [[44, 32, U("pk"), 0], [76, 32, U("pk"), .5], [60, 22, "#ffd76a", 1], [52, 40, "#fff", 1.5], [68, 40, "#c9a8ff", 2]].map(([x, y, f, b]) => `<g>${at("rotate", `-4 ${x} ${y + 30};4 ${x} ${y + 30};-4 ${x} ${y + 30}`, 3.4, b)}${[0, 72, 144, 216, 288].map(a => `<ellipse cx="${x}" cy="${y - 6}" rx="4.6" ry="6.4" fill="${f}" transform="rotate(${a} ${x} ${y})"/>`).join("")}${c(x, y, 3.6, "#ff9a1a")}${c(x - 1, y - 1, 1.2, "#fff3b0")}</g>`).join("")
      + body("M34 48 H86 L68 82 H52Z", U("a"), {dy:74, dk:.12}) + ln("M60 48 V82 M34 48 L52 82 M86 48 L68 82", "#c98a5a", .8, 'opacity=".5"') + bowR(60, 62, "#ff3b5c") + tw(98, 20, 5, .2, "#ffd0e4") + tw(22, 20, 4, 1.4, "#fff3b0"),
    aileTatil: () => lg("a", "#3af0d0,#0c9c9c,#075a66") + floor("#3af0d0", 40) + ln("M48 26 V14 Q48 10 52 10 H68 Q72 10 72 14 V26", U("ch"), 3.4) + body("M22 34 Q22 26 30 26 H90 Q98 26 98 34 V66 Q98 74 90 74 H30 Q22 74 22 66Z", U("a"), {dy:66})
      + r(34, 26, 7, 48, 0, "#06383f", 'opacity=".55"') + r(79, 26, 7, 48, 0, "#06383f", 'opacity=".55"') + r(36, 46, 3, 8, 1, "#ffc83d") + r(81, 46, 3, 8, 1, "#ffc83d") + ln("M26 32 Q28 29 32 29 H60", "#fff", 1.4, 'opacity=".55"')
      + c(60, 44, 9, "#ffc83d") + [0, 45, 90, 135, 180, 225, 270, 315].map(a => ln(`M${(60 + Math.cos(a*Math.PI/180)*11.4).toFixed(1)} ${(44 + Math.sin(a*Math.PI/180)*11.4).toFixed(1)} L${(60 + Math.cos(a*Math.PI/180)*14).toFixed(1)} ${(44 + Math.sin(a*Math.PI/180)*14).toFixed(1)}`, "#ffc83d", 1.8)).join("")
      + p("M48 62 h12 l-1.6 7 h-8.8z", "#ff4d6a") + e(70, 65, 6, 4, "#fff") + ln("M66 65 h8", "#2b6bff", 1.2) + c(32, 77, 3.6, "#12183a") + c(88, 77, 3.6, "#12183a")
      + `<g>${at("translate", "0 0;6 -5;0 0", 3)}${p("M92 14 L112 6 L104 22 L101 16Z", "#fff")}${p("M101 16 L112 6 L99 13Z", "#cfd6ff")}</g>` + ln("M70 22 Q80 22 90 16", "#fff", 1, 'stroke-dasharray="2 3" opacity=".7"'),
    aileAraba: () => lg("a", "#8fc8ff,#2b6bff,#0d2f8a") + car({glow:"#5aa8ff", body:"M12 66 V46 Q13 40 20 38 L30 24 Q33 20 38 20 H80 Q85 20 88 24 L98 38 L104 40 Q110 42 110 48 V66Z", win:"M34 25 H52 V38 H26Z M56 25 H78 Q81 25 83 28 L90 38 H56Z",
      hl:"M22 42 Q60 40 104 44", w:[34, 88, 66, 10], lt:[109, 49], tl:[11, 47], rim:"#fff", in:ln("M54 40 V62", "#0d2f8a", 1), over:bob(bowR(58, 13, "#ff3b5c") + ln("M58 17 V20", "#ff3b5c", 3), 1.4, 2)}) + tw(20, 22, 5, .3, "#ffd0d8") + tw(102, 20, 4, 1.4),
    aileEv: () => lg("a", "#fff6dc,#e8cf9a") + lg("rf", "#3af0d0,#0c9c9c") + floor("#ffc83d", 46) + body("M26 78 V40 H94 V78Z", U("a"), {dy:72, dk:.12}) + p("M16 44 L60 10 L104 44 L98 49 L60 20 L22 49Z", U("rf")) + p("M26 44 L60 18 L94 44Z", U("a")) + ln("M22 44 L60 14", "#fff", 1.2, 'opacity=".5"')
      + p("M60 40 L53.6 33.4 Q50.6 28.4 55.6 27.6 Q58.6 27.6 60 30.6 Q61.4 27.6 64.4 27.6 Q69.4 28.4 66.4 33.4Z", "#ff3b5c") + r(53, 58, 14, 20, 2, "#8a5a2b") + c(64, 68, 1.1, "#ffc83d") + win(32, 52, 14, 12, .4) + win(74, 52, 14, 12, 1.4)
      + r(26, 60, 68, 5, 0, "#ff3b5c", 'opacity=".92"') + r(56, 40, 8, 38, 0, "#ff3b5c", 'opacity=".0"') + bob(bowR(60, 61, "#ff3b5c"), 1, 2) + c(14, 74, 6, "#2a8f62") + c(106, 75, 5, "#2a8f62") + tw(100, 20, 5, .3, "#fff3b0"),
    dostYemek: () => rg("a", "#ffe08a,#ffb030", .5, .5, .6) + lg("bx", "#f0d2a0,#c98a4b") + floor("#ff9a1a", 44) + body("M14 26 L24 8 H96 L106 26 V34 H14Z", U("bx"), {dark:0}) + ln("M26 12 H94", "#8a5a2b", 1, 'opacity=".5"') + star5(60, 20, 6, "#ff4d4d")
      + body("M10 40 H110 V70 Q110 76 104 76 H16 Q10 76 10 70Z", U("bx"), {dy:70, dk:.14}) + e(60, 46, 44, 12, "#c98a4b") + e(60, 45, 40, 10, U("a")) + [[38, 44], [54, 40], [70, 46], [84, 43], [48, 49], [64, 51], [78, 50]].map(([x, y]) => e(x, y, 3.8, 2.6, "#e03131")).join("")
      + [[46, 43], [62, 45], [76, 41], [56, 50]].map(([x, y]) => e(x, y, 2.6, 1.2, "#3db85a", `transform="rotate(-24 ${x} ${y})"`)).join("") + ln("M60 35.4 V55 M22 45 H98 M32 38 L88 52 M88 38 L32 52", "#c98a4b", .8, 'opacity=".7"')
      + [[40, 0], [60, .8], [80, 1.6]].map(([x, b]) => `<path d="M${x} 32 q4 -5 0 -10 q-4 -5 0 -10" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" opacity="0">${an("opacity", "0;.6;0", 2.4, b)}</path>`).join(""),
    dostParti: () => rg("a", "#ffffff,#b9c3e6,#5a6390", .35, .3, .8) + floor("#ff4dd2", 44) + ln("M60 0 V16", U("ch"), 1.6) + [["#ff4dd2", -34], ["#19e0ff", 34], ["#ffc83d", -12], ["#2ee59d", 14]].map(([col, a], i) => `<path d="M60 42 L${60 + a*1.9} 90 L${60 + a*1.9 + 22} 90Z" fill="${col}" opacity=".0">${an("opacity", ".08;.42;.08", 1.6, i*.4)}</path>`).join("")
      + `<g>${at("rotate", "0 60 42;360 60 42", 9)}${body("M60 16 A26 26 0 1 1 59.99 16Z", U("a"), {dark:0, so:.5, dur:2.4})}${ln("M34 42 H86 M37 29 H83 M37 55 H83 M60 16 V68 M47 19.5 Q40 42 47 64.5 M73 19.5 Q80 42 73 64.5", "#3a4266", .9)}</g>` + e(51, 31, 8, 5, "#fff", 'opacity=".55" transform="rotate(-32 51 31)"')
      + [[20, 24, "#ffc83d", 0], [100, 30, "#19e0ff", .5], [14, 58, "#ff4dd2", 1], [104, 62, "#2ee59d", 1.5], [28, 76, "#19e0ff", .8], [92, 78, "#ffc83d", 1.8]].map(([x, y, col, b]) => `<rect x="${x - 2.6}" y="${y - 1.4}" width="5.2" height="2.8" rx="1" fill="${col}">${at("rotate", `0 ${x} ${y};360 ${x} ${y}`, 2.4, b)}</rect>`).join("") + tw(86, 16, 6, .2) + tw(30, 44, 5, 1.2),
    dostForma: () => lg("a", "#ffb04a,#ff6a1a,#b83a00") + lg("b2", "#5aa8ff,#2b6bff") + floor("#ff7a1a", 40) + p("M52 22 H62 Q70 30 78 22 H88 L104 34 L96 44 L89 39 V74 H52Z", U("b2"), 'opacity=".9"') + ln("M62 22 Q70 30 78 22", "#fff", 2.4)
      + bob(body("M30 16 H42 Q51 26 60 16 H72 L90 29 L81 41 L73 35 V76 H30 V35 L22 41 L13 29Z", U("a"), {dy:68}) + ln("M42 16 Q51 26 60 16", "#fff", 3) + ln("M15.5 31 L23.4 39.4 M87.5 31 L79.6 39.4", "#fff", 2.2) + r(30, 68, 43, 3.4, 0, "#fff")
        + `<text x="51.5" y="58" font-family="Arial" font-weight="900" font-size="24" fill="#fff" text-anchor="middle" stroke="#b83a00" stroke-width="1">7</text>`, 1.6, 2.8) + tw(100, 16, 6, .2, "#ffe0b8") + tw(14, 60, 4, 1.3),

    /* ===== AKSESUAR (sade modeller) ===== */
    ayakkabi: () => lg("a", "#ff7a6b,#e02b2b,#8a0f0f") + lg("so", "#ffffff,#cfd6f0") + floor("#ff4d4d", 46) + bob(body("M18 64 V26 Q19 20 26 20 H42 L47 38 Q64 46 88 51 Q106 54 107 64Z", U("a"), {dy:58}) + p("M82 50 Q104 53 107 64 H76Z", U("so")) + c(31, 36, 7, U("so")) + star5(31, 36.4, 4.6, "#e02b2b")
      + ln("M48 40 l-6 6 M56 44 l-6 6 M64 47 l-6 6 M72 49.5 l-6 6", "#fff", 2.6) + ln("M22 28 Q23 23 28 23 H40", "#fff", 1.4, 'opacity=".6"') + body("M12 64 H108 Q112 76 102 76 H18 Q8 76 12 64Z", U("so"), {dark:0, beg:.8}) + ln("M15 69.6 H108", "#e02b2b", 2), 2, 2.6) + tw(100, 24, 6, .2, "#ffd0d0"),
    bandana: () => lg("a", "#7cc0ff,#2b6bff,#0d2f8a") + floor("#5aa8ff", 44) + body("M8 38 Q56 14 100 38 V56 Q56 32 8 56Z", U("a"), {dy:50, dk:.16}) + ln("M10 47 Q56 23 98 47", "#fff", 3) + [28, 46, 64, 82].map((x, i) => star5(x, 37 - Math.sin((x - 8)/92*Math.PI)*10 + 8.6, 3, "#ffc83d")).join("") + tw(20, 22, 5, .5, "#d6e4ff"),
    bileklik: () => lg("a", "#ffffff,#dfe4f8,#aab3d8", 1, 0) + floor("#8fb4ff", 38) + body("M26 24 Q26 18 60 18 Q94 18 94 24 V66 Q94 74 60 74 Q26 74 26 66Z", U("a"), {dy:68, dk:.12}) + e(60, 24, 34, 9, "#cfd6f0") + e(60, 25.4, 26, 5.4, "#5a6390")
      + ln("M26 42 Q60 54 94 42", "#ff4d6a", 4.4) + ln("M26 50 Q60 62 94 50", "#2b6bff", 4.4) + [34, 44, 54, 66, 76, 86].map((x, i) => ln(`M${x} ${33 + (i % 2)*1.4} v4`, "#aab3d8", 1.6)).join("") + star5(60, 66.6, 3.6, "#ffc83d") + tw(100, 30, 6, .3, "#d6e4ff") + tw(18, 60, 4, 1.4),
    corap: () => { const s = (dx, f, beg) => `<g transform="translate(${dx} 0)">${body("M34 6 H54 V46 Q54 52 60 54 L72 60 Q80 64 76 73 Q72 80 60 77 L42 70 Q33 66 33 56Z", f, {dy:70, dk:.12, beg})}${ln("M34 14 H54", "#ff4d6a", 3.6)}${ln("M34 21 H54", "#2b6bff", 3.6)}${p("M64 56 L72 60 Q80 64 76 73 Q74 76.6 69 77.6 Q68 66 64 56Z", "#c3cdf0")}${p("M36 60 Q36 52 44 52 L46 62 Q40 66 36 60Z", "#c3cdf0", 'opacity=".8"')}</g>`;
      return lg("a", "#ffffff,#e3e8fb") + lg("a2", "#e3e8fb,#b9c3e6") + floor("#8fb4ff", 42) + s(24, U("a2"), .7) + s(-6, U("a"), 0) + tw(104, 18, 5, .4, "#d6e4ff"); },

    /* ===== KOLEKSİYON: RÜYA GARAJI ===== */
    g_yildirim: () => lg("a", "#7dfff0,#19b8ff,#1a3ad6") + car({glow:"#19e0ff", body:"M6 66 L9 58 Q30 52 44 42 Q58 33 76 35 Q94 38 102 50 Q113 52 116 60 V66Z", in:p("M58 44 L50 55 H57 L53 64 L66 51 H59 L64 44Z", "#fff6a0") + ln("M12 62 H112", "#eaffff", 1.2),
      win:"M50 44 Q60 38 74 39 Q82 41 86 48 L54 50Z", hl:"M44 44 Q58 35 78 37", w:[30, 92, 66, 10.5], lt:[114, 59], tl:[8, 58], rim:"#7dfff0", back:pulse(60, 70, 30, "#19e0ff", 1.6)}) + tw(18, 30, 6, 0, "#c8fbff") + tw(102, 28, 5, 1.2, "#c8fbff"),
    g_kum: () => lg("a", "#fff0b0,#f0b030,#a86a0a") + floor("#ffc83d", 48) + ln("M40 46 L52 20 H86 L96 46 M52 20 L60 46 M70 20 V46", "#1c2147", 3.4) + ln("M52 20 H86", U("ch"), 3.4) + [56, 66, 76].map((x, i) => pulse(x, 15, 3, "#fff6c0", 1.4, i*.2) + c(x, 15, 2, "#fff")).join("")
      + body("M14 62 L20 46 H100 L108 52 V62Z", U("a"), {dy:56}) + p("M20 46 H44 L40 54 H17Z", "#12183a", 'opacity=".5"') + r(62, 34, 12, 12, 3, "#12183a") + ln("M24 49 H96", "#fff", 1.2, 'opacity=".6"') + pulse(107, 54, 3, "#fff6c0", 2) + c(107, 54, 1.8, "#fff")
      + r(10, 40, 6, 16, 2.6, "#12183a") + wheel(32, 64, 14, "#ffc83d") + wheel(90, 64, 14, "#ffc83d") + [[12, 74, 0], [4, 70, .3], [8, 66, .6]].map(([x, y, b]) => `<circle cx="${x}" cy="${y}" r="3" fill="#f0d090" opacity="0">${an("opacity", "0;.7;0", 1.2, b)}${an("cx", `${x};${x - 8}`, 1.2, b)}</circle>`).join(""),
    g_buzul: () => lg("a", "#ffffff,#c8f4ff,#5ab8f0") + car({glow:"#bfeaff", body:"M8 66 Q8 54 26 50 Q44 30 70 30 Q94 31 104 50 Q114 54 114 66Z", in:p("M26 50 L44 60 L30 66 Z M70 54 L88 44 L96 62 Z M50 52 L62 62 L44 64Z", "#fff", 'opacity=".4"') + ln("M12 62 H110", "#fff", 1.2),
      win:"M44 46 Q54 34 70 34 Q86 35 94 48 Q70 44 44 46Z", hl:"M40 42 Q54 30 72 31", w:[32, 90, 66, 10.5], lt:[112, 60], tl:[8, 60], rim:"#dff6ff"}) + [[20, 26, 5, 0], [100, 24, 6, .8], [60, 16, 4, 1.6]].map(([x, y, s, b]) => tw(x, y, s, b, "#eaffff")).join(""),
    g_gece: () => lg("a", "#3a3f5c,#14172c,#05060f") + car({glow:"#b46bff", body:"M8 66 V54 Q10 48 28 46 L42 34 Q46 31 56 31 H82 Q88 32 94 44 L108 47 Q113 49 113 56 V66Z", in:ln("M14 52 H110 M14 55 H110", "#b46bff", 1) + p("M96 50 H110 V54 H96Z", "#0b0e20"),
      win:"M46 36 H62 V45 H38Z M66 36 H82 Q86 37 90 45 H66Z", hl:"M44 35 Q60 31 84 33", w:[32, 90, 66, 11], lt:[112, 56], tl:[7, 54], rim:"#b46bff", back:pulse(60, 71, 34, "#b46bff", 1.8), over:p("M92 44 L104 46.4 L103 43 Q98 40.6 93 41Z", "#0b0e20") + ln("M94 42.6 L102 44.4", "#b46bff", 1)}) + tw(22, 26, 5, .4, "#e9c8ff"),

    /* ===== KOLEKSİYON: ZAMAN KASASI ===== */
    z_okyanus: () => lg("s", "#2b6bff,#0d2f8a") + lg("a", "#ffffff,#b9c3e6,#5a6390") + rg("d", "#7df0ff,#1a6fd6,#06206a") + watch({glow:"#19b8ff", sec:"#ffc83d", tw:"#c8fbff", dial:`<g opacity=".6">${at("translate", "0 0;-6 0;0 0", 3)}${ln("M44 50 q4 -3 8 0 t8 0 t8 0 t8 0", "#fff", 1)}${ln("M44 55 q4 -3 8 0 t8 0 t8 0 t8 0", "#fff", .8)}</g>`}),
    z_lav: () => lg("s", "#3a3f5c,#0b0e20") + lg("a", "#ffb04a,#e03a1a,#6e0d00") + rg("d", "#ffc83d,#ff5a1f,#3a0600") + watch({glow:"#ff5a1f", mk:"#fff3b0", sec:"#fff", tw:"#ffd0a8", dial:`<path d="M46 52 Q52 44 56 50 Q60 40 66 48 Q70 44 74 52 Q60 62 46 52Z" fill="#fff3b0" opacity=".5">${an("opacity", ".25;.7;.25", 1.6)}</path>`}),
    z_galaksi: () => lg("s", "#7b5cff,#2a1466") + lg("a", "#e9c8ff,#8a35f0,#2a0d6e") + rg("d", "#3a1a8a,#12063a,#04020f") + watch({glow:"#b46bff", mk:"#e9c8ff", sec:"#7df0ff", tw:"#e9c8ff", dial:`<g>${at("rotate", "0 60 45;360 60 45", 14)}${e(60, 45, 13, 5, "none", 'stroke="#ff4dd2" stroke-width="1" opacity=".7" transform="rotate(-24 60 45)"')}${c(71, 40, 1.6, "#7df0ff")}${c(50, 50, 1.2, "#ffc83d")}${c(55, 36, .9, "#fff")}${c(66, 54, .9, "#fff")}</g>`}),
    z_saray: () => lg("s", "#fff3b0,#ffc83d,#a86a0a") + lg("a", "#fffbe0,#ffc83d,#8a5a00") + rg("d", "#ffffff,#fff0c0,#e0b040") + watch({glow:"#ffc83d", mk:"#8a5a00", sec:"#e03131", tw:"#fff3b0", dial:p("M52 46 L54 38 L57.4 42 L60 36 L62.6 42 L66 38 L68 46Z", "#c98a12") + r(52, 46.6, 16, 2.4, 1, "#c98a12")})
      .replace(/stroke="#fff" stroke-width="2"/, 'stroke="#5a3a00" stroke-width="2"').replace(/stroke="#fff" stroke-width="1.6"/, 'stroke="#5a3a00" stroke-width="1.6"'),

    /* ===== KOLEKSİYON: ŞAMPİYON VİTRİNİ ===== */
    s_yuzuk: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + lg("dm", "#eaffff,#7df0ff,#2b8fe0") + floor("#ffc83d", 34) + bob(e(60, 58, 26, 20, "none", 'stroke="url(#a)" stroke-width="9"') + e(60, 58, 26, 20, "none", 'stroke="#fff" stroke-width="1.2" opacity=".5" stroke-dasharray="20 120"')
      + body("M38 40 L44 24 H76 L82 40 L60 50Z", U("a"), {dark:0}) + body("M46 30 L52 22 H68 L74 30 L60 44Z", U("dm"), {dark:0, so:.7, dur:2.2}) + ln("M46 30 H74 M52 22 L56 30 L60 44 L64 30 L68 22", "#fff", .9, 'opacity=".8"')
      + [40, 80].map(x => c(x, 44, 2.4, U("dm"))).join("") + `<text x="60" y="72" font-family="Arial" font-weight="900" font-size="7" fill="#7a4d00" text-anchor="middle">MVP</text>`, 2, 3) + tw(88, 20, 7, 0, "#eaffff") + tw(30, 26, 5, .9, "#fff3b0") + tw(96, 60, 4, 1.7),
    s_top: () => rg("a", "#fffbe0,#ffc83d,#8a5a00", .35, .3, .85) + lg("st", "#3a4266,#12183a") + floor("#ffc83d", 36) + body("M38 70 H82 L88 80 H32Z", U("st"), {dark:0}) + r(44, 64, 32, 7, 2, U("st")) + r(50, 72.6, 20, 4, 1, "#ffc83d")
      + bob(`<g>${body("M60 10 A26 26 0 1 1 59.99 10Z", U("a"), {dark:0, so:.6, dur:2.6})}${ln("M60 10 V62 M34 36 H86 M41.6 17.6 Q56 36 41.6 54.4 M78.4 17.6 Q64 36 78.4 54.4", "#8a5a00", 1.8)}</g>` + e(50, 24, 9, 5, "#fff", 'opacity=".6" transform="rotate(-32 50 24)"'), 2.4, 3)
      + c(60, 36, 34, "#ffc83d", `opacity=".22" ${BL}`) + tw(96, 18, 7, 0, "#fff3b0") + tw(22, 30, 5, .8, "#fff3b0") + tw(98, 58, 4, 1.6),
    s_kupa: () => lg("a", "#ffffff,#bfeaff,#5ab8f0") + lg("g", "#fff3b0,#ffc83d,#a86a0a") + lg("st", "#3a4266,#12183a") + floor("#7df0ff", 36) + body("M40 70 H80 L86 80 H34Z", U("st"), {dark:0}) + r(47, 73, 26, 4, 1, U("g"))
      + bob(ln("M40 20 Q22 20 24 34 Q26 46 44 46 M80 20 Q98 20 96 34 Q94 46 76 46", U("a"), 4) + body("M36 10 H84 Q84 50 60 54 Q36 50 36 10Z", U("a"), {dark:0, so:.6, dur:2.4}) + ln("M42 14 Q42 40 56 48", "#fff", 2, 'opacity=".8"') + p("M36 10 H84 V15 H36Z", U("g"))
        + star5(60, 31, 10, U("g")) + r(56, 53, 8, 12, 0, U("a")) + r(50, 63, 20, 8, 2, U("g")), 2, 3) + c(60, 30, 30, "#7df0ff", `opacity=".2" ${BL}`) + tw(98, 14, 7, 0, "#eaffff") + tw(20, 54, 5, 1, "#eaffff") + tw(92, 66, 4, 1.8, "#fff3b0"),
    s_forma: () => lg("a", "#fff3b0,#ffc83d,#a86a0a") + lg("j", "#ffffff,#dfe4f8") + lg("bk", "#2a1466,#12183a") + floor("#ffc83d", 44) + p("M60 0 L14 80 H106Z", "#fff6c0", 'opacity=".1"') + body("M16 8 H104 V78 H16Z", U("a"), {dark:0}) + r(22, 14, 76, 58, 1, U("bk"))
      + body("M44 22 H52 Q60 30 68 22 H76 L90 32 L83 42 L77 37 V66 H43 V37 L37 42 L30 32Z", U("j"), {dy:60, dk:.1, beg:.8}) + ln("M52 22 Q60 30 68 22", "#ff4d6a", 2.4) + ln("M32 33.6 L38.6 40.4 M88 33.6 L81.4 40.4", "#ff4d6a", 2)
      + `<text x="60" y="56" font-family="Arial" font-weight="900" font-size="18" fill="#2b6bff" text-anchor="middle">23</text>` + ln("M46 62 q3 -4 6 -1 t6 -1 t6 -2 t8 1", "#12183a", 1.2) + r(48, 73.4, 24, 3.4, 1, "#7a4d00") + tw(96, 20, 6, .2, "#fff3b0") + tw(26, 60, 4, 1.3),
  };
  const ARTC = {};
  const artKey = id => id === "kizKolye" && typeof jewelIx === "function" ? id + jewelIx() : id;
  const artUrl = (id, k) => (k = artKey(id), ARTC[k]) || (SID = 0, ARTC[k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><defs>${DEFS}</defs>${A[id]()}</svg>`));
  const artImg = (id, cls) => `<img class="mz-art ${cls || ""}" src="${artUrl(id)}" alt="" draggable="false">`;
  /* sekme simgeleri: kalın konturlu, küçük boyda okunur */
  const TK = `stroke="#1b2550" stroke-width="5" stroke-linejoin="round"`;
  const T_ART = {
    perf: () => lg("a", "#ffe45e,#ff9a1a") + p("M70 6 L30 50 H55 L46 84 L90 38 H64Z", U("a"), TK) + ln("M62 18 L42 42", "#fff", 4, 'opacity=".7"'),
    acc: () => lg("a", "#ff7a6b,#d92b2b") + p("M18 66 V26 Q19 20 26 20 H42 L47 38 Q64 46 88 51 Q106 54 107 66Z", U("a"), TK) + c(31, 36, 6, "#fff") + ln("M50 41 l-6 6 M60 46 l-6 6 M70 49 l-6 6", "#fff", 3.6) + p("M12 66 H108 Q112 78 102 78 H18 Q8 78 12 66Z", "#fff", TK),
    kendine: () => lg("a", "#fff3b0,#ffc83d,#e08a00") + p("M14 68 L22 30 L42 48 L60 18 L78 48 L98 30 L106 68Z", U("a"), TK) + r(14, 66, 92, 12, 4, U("a"), TK) + c(60, 18, 6, "#ff4d6a", 'stroke="#1b2550" stroke-width="3"') + c(22, 30, 5, "#7df0ff", 'stroke="#1b2550" stroke-width="3"') + c(98, 30, 5, "#7df0ff", 'stroke="#1b2550" stroke-width="3"') + c(60, 72, 3, "#ff4d6a"),
    family: () => lg("a", "#ff7a8c,#e0264a") + p("M60 80 L24 44 Q10 22 32 14 Q50 9 60 30 Q70 9 88 14 Q110 22 96 44Z", U("a"), TK) + ln("M30 32 Q30 22 40 21", "#fff", 5, 'opacity=".75"'),
    gem: () => lg("a", "#c4fbff,#2f9bff") + p("M22 34 L40 12 H80 L98 34 L60 82Z", U("a"), TK) + ln("M22 34 H98 M40 12 L51 34 L60 82 L69 34 L80 12", "#1b2550", 3) + p("M40 12 L51 34 H22Z", "#eaffff", 'opacity=".55"'),
  };
  const tabUrl = k => ARTC["t_" + k] || (ARTC["t_" + k] = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90"><defs>${DEFS}</defs>${T_ART[k]()}</svg>`));

  /* ---------- stil ---------- */
  const css = document.createElement("style");
  css.textContent = `
  #vShop .stab img.mz-tab{width:36px;height:27px;margin-bottom:-1px}
  .mz-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
  .mz-card{position:relative;display:flex;flex-direction:column;min-width:0;text-align:center}
  .mz-card[data-accopen],.mz-card[data-act]{cursor:pointer}
  .mz-stage{position:relative;display:grid;place-items:center;height:98px;margin:-4px -4px 7px;border-radius:12px;overflow:hidden;
    background:radial-gradient(120% 95% at 50% 0,var(--mzc,#31408f) 0,#171d49 52%,#0a0e28 100%);box-shadow:inset 0 0 0 2px rgba(170,195,255,.22),inset 0 -14px 18px rgba(0,0,0,.35)}
  .mz-stage::after{content:"";position:absolute;left:8%;right:8%;top:0;height:42%;border-radius:0 0 60% 60%;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,0));pointer-events:none}
  .mz-stage img.mz-art{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:contain;display:block}
  .mz-stage img:not(.mz-art),.mz-stage svg{width:64px;height:64px;object-fit:contain}
  .t-perf{--mzc:#0f6f86}.t-lux{--mzc:#6a5220}.t-soc{--mzc:#7a2a66}.t-acc{--mzc:#2a4fb0}.t-col{--mzc:#4a2a96}
  .mz-card.lock .mz-stage img{filter:grayscale(.9) brightness(.6)}
  .mz-flag{position:absolute;left:6px;top:6px;z-index:2;display:inline-flex;align-items:center;gap:3px;padding:2px 7px 2px 5px;border-radius:8px;background:rgba(10,14,40,.82);color:#fff;font:800 10px/1.3 var(--ui);letter-spacing:.4px;text-transform:uppercase;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.18)}
  .mz-flag img{width:11px!important;height:11px!important;filter:none!important}
  .mz-flag.ok{background:#12915e}
  .mz-cnt{position:absolute;right:6px;top:6px;z-index:2;padding:1px 7px;border-radius:8px;background:#fff;color:#16204a;font:800 12px/1.4 var(--ui)}
  .mz-card>b{display:block;font:800 13.5px/1.12 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:var(--ink)}
  .mz-card>small{display:block;margin-top:3px;font:600 11px/1.25 var(--ui);color:var(--ink2)}
  .mz-ch{display:flex;flex-wrap:wrap;justify-content:center;gap:3px;margin-top:4px}
  .mz-ch span{display:inline-flex;align-items:center;gap:2px;padding:1px 6px;border-radius:7px;background:#e3e9ff;color:#1b2550;font:800 11px/1.35 'Barlow Condensed',var(--ui);letter-spacing:.2px;max-width:100%;box-sizing:border-box}
  .mz-ch span.neg{background:#ffe9e0;color:#b93a0c}
  .mz-ch span img{width:11px;height:11px}
  .mz-act{margin-top:auto;padding-top:8px}
  .mz-act .btn{width:100%;font-size:16px;white-space:nowrap}
  .mz-ok{display:inline-flex;align-items:center;justify-content:center;gap:4px;min-height:36px;font:800 12px/1.1 var(--ui);letter-spacing:.3px;color:#12915e;text-transform:uppercase}
  .mz-ok img{width:18px;height:18px;flex:none}
  .mz-lk{display:inline-flex;align-items:center;gap:3px;margin:8px 0 6px;padding:3px 8px 3px 6px;border-radius:8px;background:#1b2550;color:#fff;font:800 10.5px/1.25 'Barlow Condensed',var(--ui);letter-spacing:.4px;text-transform:uppercase}
  .mz-lk img{width:12px;height:12px;flex:none}
  .mz-need>i{display:block;height:5px;margin:5px 2px 0;border-radius:3px;background:#dfe4f6;overflow:hidden}
  .mz-need>i>u{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#ffb020,#ffd95e)}
  .mz-tg{display:inline-block;padding:1px 7px;border-radius:7px;background:#19b877;color:#fff;font:800 10.5px/1.4 var(--ui);letter-spacing:.4px;text-transform:uppercase;vertical-align:1px;margin-right:5px}
  /* İçecek Dolabı */
  #mzPerf{margin-top:16px} #mzPerf > p:first-of-type{display:none}
  .mz-ph{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:0 2px 8px;font-family:var(--ui);color:#fff}
  .mz-ph b{font:800 italic 20px/1 var(--display,var(--ui));letter-spacing:.8px} .mz-ph small{font:700 11.5px/1 var(--ui);color:#aeb8ee!important}
  .mz-cool{position:relative;margin-top:6px;padding:10px 9px 11px;border-radius:18px;overflow:hidden;font-family:var(--ui);
    background:radial-gradient(120% 70% at 50% 0,rgba(110,200,255,.30),rgba(110,200,255,0) 60%),linear-gradient(180deg,#16306e,#0d1a45 70%,#0a1338);
    box-shadow:inset 0 0 0 2px rgba(160,215,255,.38),inset 0 -8px 0 rgba(0,0,0,.22),0 6px 0 #070d28}
  .mz-cool::before{content:"";position:absolute;left:8px;right:8px;top:6px;height:34%;border-radius:14px 14px 60% 60%;background:linear-gradient(180deg,rgba(255,255,255,.13),rgba(255,255,255,0));pointer-events:none}
  .mz-cool header{position:relative;display:flex;align-items:baseline;justify-content:space-between;gap:8px;padding:0 4px 7px}
  .mz-cool header>b{font:800 15px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .mz-cool header>span{font:700 12px/1.2 var(--ui);color:#a9c8ff;text-align:right}
  .mz-cool header>span b{color:#fff}
  .mz-drs{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:8px}
  .mz-dr{display:flex;flex-direction:column;min-width:0;padding:7px 7px 8px;border-radius:14px;background:rgba(6,12,40,.42);box-shadow:inset 0 0 0 2px rgba(255,255,255,.09)}
  .mz-dr.sup{background:linear-gradient(180deg,rgba(120,50,220,.30),rgba(6,12,40,.45));box-shadow:inset 0 0 0 2px rgba(214,160,255,.32)}
  .mz-dh{display:flex;align-items:center;gap:5px;min-height:54px}
  .mz-can{position:relative;flex:none;width:44px;height:51px}
  .mz-can canvas{width:44px;height:51px;display:block}
  .mz-can>i{position:absolute;left:-4px;top:-3px;padding:0 5px;border-radius:8px;background:#fff;color:#16204a;font:800 11px/1.45 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mz-dh b{display:block;font:800 13.5px/1.05 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:#fff}
  .mz-dh p{margin:3px 0 0;font:700 10.5px/1.2 var(--ui);color:#b9cdfa}
  .mz-dr.sup .mz-dh p{color:#e2c8ff}
  .mz-db{position:relative;width:100%;margin-top:5px}
  .mz-db .btn{display:flex;align-items:center;justify-content:space-between;gap:4px;width:100%;box-sizing:border-box;border-width:7px 10px 11px;border-image-width:8px 10px 11px;padding:0 3px;font-size:14px;white-space:nowrap}
  .mz-db .btn>span{font-size:11px;letter-spacing:.3px;opacity:.95}
  .mz-db>em{position:absolute;right:-5px;top:-7px;z-index:2;padding:0 5px;border-radius:7px;background:#ff4d6a;color:#fff;font:800 10px/1.5 var(--ui);font-style:normal;box-shadow:0 2px 0 rgba(0,0,0,.25);transform:rotate(4deg)}
  .mz-db .mz-need>i{background:rgba(255,255,255,.14)}
  .mz-db .mz-ok{color:#7df0bd;padding:6px 0}
  /* 12 Ara 2026 (kullanıcı: "içecekler biraz daha büyük gözüksün, dikey insin aşağı"; sonra: "içecekler yan yana olsun alt alta değil"):
     iki içecek yan yana iki sütun; her sütunda büyük kutu üstte ortada, altında ad ve etki, en altta seçenekler alt alta */
  #career #vShop .mz-drs{grid-template-columns:1fr 1fr;gap:8px}
  #career #vShop .mz-dr{padding:10px 8px 9px}
  #career #vShop .mz-dh{flex-direction:column;gap:4px;min-height:0;margin-bottom:2px;text-align:center}
  #career #vShop .mz-can{width:84px;height:97px}
  #career #vShop .mz-can canvas{width:84px;height:97px}
  #career #vShop .mz-can>i{left:-8px;top:-2px;padding:0 7px;font-size:14px}
  #career #vShop .mz-dh b{font-size:15px} #career #vShop .mz-dh p{font-size:11px}
  #career #vShop .mz-opts{display:flex;flex-direction:column;gap:0}
  #career #vShop .mz-opts .mz-db .btn{flex-direction:row;justify-content:space-between;gap:4px;padding:2px 4px;font-size:15px}
  .mz-db .btn>span{font-size:10px}

  /* Aksesuar: üstündekiler */
  .mz-style{display:flex;align-items:stretch;gap:12px;margin-top:6px;padding:10px;border-radius:20px;font-family:var(--ui);
    background:linear-gradient(135deg,#243a8f,#141d4f 62%,#0e1438);box-shadow:inset 0 0 0 2px rgba(157,186,255,.35),0 6px 0 #070d28}
  .mz-style canvas{flex:none;width:112px;height:123px;border-radius:14px;box-shadow:0 0 0 2px rgba(255,255,255,.14)}
  .mz-style>div{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}
  .mz-style small{font:800 11.5px/1 var(--ui);letter-spacing:1px;color:#9fb6ff}
  .mz-style>div>b{margin-top:3px;font:800 25px/1 var(--display,var(--ui));color:#ffe08a;text-shadow:0 2px 0 rgba(0,0,0,.3)}
  .mz-style>div>b span{font:800 13px/1 var(--ui);color:#fff;letter-spacing:.3px}
  .mz-style p{margin:6px 0 8px;font:600 12px/1.3 var(--ui);color:#c3ccf5}
  .mz-dots{display:flex;gap:5px}
  .mz-dots span{flex:1;display:grid;place-items:center;height:30px;border-radius:9px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-dots span img{width:22px;height:22px;object-fit:contain;opacity:.35;filter:grayscale(1)}
  .mz-dots span.on{background:rgba(46,229,157,.16);box-shadow:inset 0 0 0 2px rgba(46,229,157,.6)}
  .mz-dots span.on img{opacity:1;filter:none}
  .mz-tier{display:flex;align-items:center;gap:8px;margin:16px 2px 0;padding-bottom:6px;border-bottom:2px solid var(--tc)}
  .mz-tier i{flex:none;width:12px;height:12px;transform:rotate(45deg);background:var(--tc);box-shadow:0 0 10px var(--tc)}
  .mz-tier b{font:800 italic 17px/1 var(--display,var(--ui));letter-spacing:1px;color:var(--tc)}
  .mz-tier small{margin-left:auto;font:700 11.5px/1 var(--ui);color:#aebcf2}
  .mz-sets{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
  .mz-set{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px 9px;border:0;cursor:pointer;font-family:var(--ui);color:#fff;background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 22%,#141a44),#0d1330);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tc) 70%,#0d1330)}
  .mz-set img{width:108px;height:72px;filter:drop-shadow(0 4px 4px rgba(0,0,0,.5))}
  .mz-set b{font:800 15px/1.1 var(--display,var(--ui));letter-spacing:.4px}
  .mz-set small{font:700 11px/1.2 var(--ui);color:#aebcf2}
  .mz-set em{margin-top:5px;padding:4px 10px;font:800 12.5px/1 var(--ui);font-style:normal;color:#0d1330;background:var(--tc);display:inline-flex;align-items:center;gap:3px}
  .mz-set em img{width:14px;height:14px;filter:none}
  .mz-set.full{box-shadow:inset 0 0 0 2px var(--tc),0 0 12px color-mix(in srgb,var(--tc) 55%,transparent)} .mz-set.full small{color:#8dffc4}
  .mz-ea{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin-top:12px;padding:10px 12px;border:0;border-radius:18px;text-align:left;cursor:pointer;font-family:var(--ui);color:#fff;
    background:radial-gradient(90% 140% at 0 50%,rgba(143,243,255,.26),rgba(143,243,255,0) 60%),linear-gradient(120deg,#2a1466,#161046 55%,#0c1238);
    box-shadow:inset 0 0 0 2px rgba(190,170,255,.5),0 5px 0 #070d28}
  .mz-vit{margin:0 0 12px;padding:10px 0 10px 12px;border-radius:18px;background:linear-gradient(135deg,#2a1c6e,#3b2aa8 55%,#1d4fd6);box-shadow:inset 0 0 0 2px rgba(190,170,255,.45),0 6px 0 rgba(0,0,0,.25)}
  .mz-vit header{display:flex;align-items:center;justify-content:space-between;padding-right:12px;margin-bottom:8px}
  .mz-vit header b{display:flex;align-items:center;gap:6px;font:800 italic 18px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff}
  .mz-vit header b img{width:20px;height:20px}
  .mz-vit header button{border:0;border-radius:10px;padding:6px 10px;background:rgba(255,255,255,.16);color:#fff;font:800 12px/1 var(--ui);cursor:pointer}
  .mz-vrow{display:flex;gap:8px;overflow-x:auto;padding:2px 12px 4px 0;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;scrollbar-width:none}
  .mz-vrow::-webkit-scrollbar{display:none}
  .mz-vc{flex:none;width:132px;scroll-snap-align:start;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 6px 8px;border:0;border-radius:14px;cursor:pointer;font-family:var(--ui);color:#fff;
    background:linear-gradient(180deg,color-mix(in srgb,var(--tc) 26%,#141a44),#0f1438);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tc) 75%,#1b2550)}
  .mz-vc i{align-self:flex-start;font:800 9.5px/1 var(--ui);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:var(--tc)}
  .mz-vc img{width:118px;height:79px;filter:drop-shadow(0 5px 4px rgba(0,0,0,.55))}
  .mz-vc b{font:800 14px/1.1 var(--ui)}
  .mz-vc em{display:flex;align-items:center;gap:3px;font:800 12px/1 var(--ui);font-style:normal;padding:4px 8px;border-radius:8px;background:rgba(0,0,0,.35)}
  .mz-vc em img{width:13px;height:13px;filter:none}
  .mz-ea .mz-th{flex:none;display:flex}
  .mz-ea .mz-th img{width:66px;height:44px;margin-right:-24px;filter:drop-shadow(0 3px 3px rgba(0,0,0,.5))}
  .mz-ea .mz-th img:last-child{margin-right:0}
  .mz-ea>span{flex:1;min-width:0;font:600 12px/1.3 var(--ui);color:#cfc6ff}
  .mz-ea>span b{display:block;font:800 16px/1.1 var(--display,var(--ui));letter-spacing:.5px;color:#fff}
  .mz-ea>i{font:800 22px/1 var(--ui);font-style:normal;color:#b9a8ff}

  .mz-dots span img.mz-art{width:36px;height:27px}
  /* Lüks: özet, bölüm seçici, merdiven, koleksiyon */
  .mz-sum{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px;font-family:var(--ui)}
  .mz-sum div{padding:8px 4px 7px;border-radius:14px;text-align:center;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-sum small{display:block;font:800 10.5px/1.1 var(--ui);letter-spacing:.6px;color:#9fb6ff;text-transform:uppercase}
  .mz-sum b{display:inline-flex;align-items:center;gap:3px;margin-top:4px;font:800 19px/1 var(--display,var(--ui));color:#fff}
  .mz-sum b.pos{color:#7df0bd}.mz-sum b.neg{color:#ffb199}
  .mz-sum b img{width:15px;height:15px}
  #vShop .stabs.mz-t3{grid-template-columns:repeat(3,1fr)}
  #vShop .stabs.mz-t2{grid-template-columns:1fr 1fr}
  .topbar .wal[data-act]{cursor:pointer}
  .mz-card.mz-sende{opacity:.93} .mz-card.mz-sende .mz-stage{box-shadow:inset 0 0 0 2px rgba(46,229,157,.7)} .mz-card.mz-sende .mz-ok{font-weight:900;letter-spacing:.5px}
  .mz-own{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px;padding:8px 9px;border-radius:12px;background:rgba(6,12,40,.42);box-shadow:inset 0 0 0 2px rgba(255,255,255,.09)}
  .mz-own>small{flex:0 0 100%;font:800 10.5px/1 var(--ui);letter-spacing:.6px;text-transform:uppercase;color:#aebcf2}
  .mz-own>span{display:inline-flex;align-items:center;gap:5px;padding:3px 8px 3px 4px;border-radius:10px;background:rgba(45,226,230,.1);box-shadow:inset 0 0 0 1.5px rgba(45,226,230,.45)}
  .mz-own>span>img:first-child{width:30px;height:22px;object-fit:contain}.mz-own>span>b{font:800 11.5px/1 var(--ui);color:#fff}.mz-own .ck{width:13px;height:13px}
  .mz-seg{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin-top:10px;padding:3px;border-radius:14px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-seg button{border:0;border-radius:11px;padding:8px 2px 7px;background:none;color:#b9c3ee;font:800 12.5px/1 var(--ui);letter-spacing:.4px;text-transform:uppercase;cursor:pointer}
  .mz-seg button.on{background:linear-gradient(180deg,#ffd95e,#f0a400);color:#3a2600;box-shadow:0 2px 0 #a86a0a}
  .mz-lad{margin-top:10px}
  .mz-lh{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
  .mz-lh b{font:800 15px/1 var(--display,var(--ui));letter-spacing:.8px;color:var(--ink)}
  .mz-lh span{padding:1px 8px;border-radius:8px;background:#e3e9ff;font:800 12px/1.5 var(--ui);color:#3a4680}
  .mz-lad .mz-stage{height:128px;margin:0 -4px 6px}
  .mz-steps{display:flex;gap:5px}
  .mz-stp{position:relative;flex:1;min-width:0;border-radius:10px;overflow:hidden;background:radial-gradient(120% 95% at 50% 0,#31408f 0,#171d49 55%,#0a0e28 100%);box-shadow:inset 0 0 0 2px rgba(170,195,255,.18)}
  .mz-stp img.mz-art{display:block;width:100%;height:42px;object-fit:contain}
  .mz-stp small{display:block;padding:0 2px 4px;font:800 9.5px/1.1 var(--ui);letter-spacing:.2px;text-transform:uppercase;color:#c3ccf5;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .mz-stp>i{position:absolute;right:3px;top:3px;width:14px;height:14px}
  .mz-stp>i img{width:14px;height:14px;display:block}
  .mz-stp.own{box-shadow:inset 0 0 0 2px #2ee59d}
  .mz-stp.nx{box-shadow:inset 0 0 0 2px #ffc83d,0 0 10px rgba(255,200,61,.45)}
  .mz-stp.lk img.mz-art{filter:grayscale(.9) brightness(.55)}
  .mz-ln{display:flex;align-items:center;gap:10px;margin-top:8px}
  .mz-ln>div:first-child{flex:1;min-width:0;text-align:left}
  .mz-ln b{display:block;font:800 14.5px/1.12 var(--ui);text-transform:uppercase;color:var(--ink)}
  .mz-ln .mz-ch{justify-content:flex-start}
  .mz-ln small{display:block;margin-top:3px;font:600 11.5px/1.25 var(--ui);color:var(--ink2)}
  .mz-ln .mz-act{flex:none;width:112px;margin:0;padding:0;text-align:center}
  .mz-col{margin-top:12px;padding:10px 10px 12px;border-radius:20px;font-family:var(--ui);
    background:radial-gradient(110% 60% at 50% 0,color-mix(in srgb,var(--cc) 34%,transparent),transparent 62%),linear-gradient(180deg,#1b1f52,#0d1136 70%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--cc) 55%,transparent),0 6px 0 #070d28}
  .mz-col header{display:flex;align-items:flex-end;justify-content:space-between;gap:8px;padding:2px 4px 2px}
  .mz-col header b{display:block;font:800 19px/1 var(--display,var(--ui));letter-spacing:.8px;color:#fff;text-shadow:0 2px 0 rgba(0,0,0,.35)}
  .mz-col header small{display:block;margin-top:4px;font:600 12px/1.25 var(--ui);color:#c3ccf5}
  .mz-col header>span{flex:none;padding:2px 9px;border-radius:9px;background:var(--cc);color:#0b0e20;font:800 13px/1.5 var(--ui)}
  .mz-col .mz-bn{margin:8px 4px 0;font:700 11.5px/1.3 var(--ui);color:#ffe08a}
  .mz-col .mz-bn.done{color:#7df0bd}
  .mz-col .mz-grid{gap:8px}
  .mz-ccard{display:flex;flex-direction:column;min-width:0;padding:5px 5px 8px;border-radius:14px;text-align:center;background:rgba(255,255,255,.06);box-shadow:inset 0 0 0 2px rgba(255,255,255,.1)}
  .mz-ccard .mz-stage{margin:0 0 6px;height:92px}
  .mz-ccard>b{font:800 13.5px/1.1 var(--ui);letter-spacing:.3px;text-transform:uppercase;color:#fff}
  .mz-ccard>small{margin-top:2px;font:700 11.5px/1.2 var(--ui);color:#ffe08a}
  .mz-ccard .mz-ok{color:#7df0bd}
  .mz-ccard .btn.arm{animation:mzarm .7s ease-in-out infinite alternate}
  @keyframes mzarm{from{filter:brightness(1)}to{filter:brightness(1.25)}}
  `;
  document.head.appendChild(css);

  /* ---------- ortak parçalar ---------- */
  const oldIcon = it => it.img ? shopImg(it.img) : it.em ? im(it.em, "") : emo(it.ic, "");
  const art = id => A[id] ? artImg(id) : null;
  function state(it){
    const have = it.use ? (S.items[it.pack ? it.pack.id : it.id] || 0) : owns(it.id), price = priceOf(it);
    const can = it.gem ? (S.gems || 0) >= it.gem : S.money >= price, owned = !it.use && have && !(typeof seqMore === "function" && seqMore(it));
    const lockBy = !owned && it.need && !owns(it.need) ? item(it.need) : null;
    return {have, price, can, owned, lockBy, up:owned && SHOP.some(x => x.need === it.id && owns(x.id)), full:bagFull(it), used:giftUsed(it)};
  }
  const ok = t => `<span class="mz-ok"><img src="assets/ui/check-on.png" alt="">${t}</span>`;
  function act(it, s, lab){
    lab = lab || "";
    if(s.up) return ok(T("YÜKSELTİLDİ", "UPGRADED"));
    if(s.owned) return ok(it.gift ? T("VERİLDİ", "GIVEN") : T("SAHİPSİN", "OWNED"));
    if(s.used) return ok(it.gift.done ? it.gift.done : it.gift.cool === "week" ? T("BU HAFTA VERDİN", "GIVEN THIS WEEK") : T("BU SEZON GİTTİLER", "DONE THIS SEASON"));
    if(s.lockBy) return `<span class="mz-lk"><img src="assets/em/lock.png" alt="">${T(`Önce ${s.lockBy.nm}`, `${s.lockBy.nm} first`)}</span>`;
    if(s.full) return ok(T("ÇANTA DOLU", "BAG FULL"));
    if(it.gem) return s.can ? `<button class="btn green sm" data-buy="${it.id}">${lab}<b>${gemTx(it.gem)}</b></button>` : `<button class="btn primary sm" data-act="gems">${lab}<b>${gemTx(it.gem)}</b></button>`;
    if(s.can) return `<button class="btn green sm" data-buy="${it.id}">${lab}<b>${fmt(s.price)}</b></button>`;
    return `<div class="mz-need"><button class="btn grey sm" disabled>${lab}<b>${fmt(s.price)}</b></button><i><u style="width:${Math.round(Math.min(1, S.money/s.price)*100)}%"></u></i></div>`;
  }
  /* Açıklama kısa parçalardan oluşuyorsa etiketlere bölünür; uzun cümleyse düz yazı kalır. */
  function fx(it){
    const d = String(it.desc), parts = d.split(/,\s+|\s+·\s+/).map(x => x.trim()).filter(Boolean);
    const up = UPKEEP[it.id] ? `<span class="neg">−${fmt(UPKEEP[it.id])}${T(" /hafta", " /week")}</span>` : "";
    if(parts.every(p => p.length <= 25)) return `<div class="mz-ch">${parts.map(p => `<span>${p}</span>`).join("")}${up}</div>`;
    return `<small>${d}</small>${up ? `<div class="mz-ch">${up}</div>` : ""}`;
  }
  const stage = (id, tone, extra, fallback) => `<div class="mz-stage ${tone}">${extra || ""}${art(id) || fallback || ""}</div>`;
  function card(id, tone, sende){
    const it = item(id); if(!it) return ""; const s = state(it);
    if(sende && (s.owned || s.up)) return `<div class="pn white mz-card mz-sende">${stage(id, tone, `<span class="mz-flag ok"><img src="assets/ui/check-on.png" alt="">${T("SENDE", "OWNED")}</span>`, oldIcon(it))}<b>${it.nm}</b>${fx(it)}<div class="mz-act">${ok(T("SENDE", "OWNED"))}</div></div>`;
    const flag = s.owned || s.up ? `<span class="mz-flag ok"><img src="assets/ui/check-on.png" alt="">${T("Senin", "Yours")}</span>` : s.lockBy ? `<span class="mz-flag"><img src="assets/em/lock.png" alt="">${T("Kilitli", "Locked")}</span>` : "";
    return `<div class="pn white mz-card${s.lockBy ? " lock" : ""}">${stage(id, tone, flag, oldIcon(it))}<b>${it.nm}</b>${fx(it)}<div class="mz-act">${act(it, s)}</div></div>`;
  }
  const grid = (ids, tone) => `<div class="mz-grid">${ids.map(id => card(id, tone)).join("")}</div>`;
  const sec = t => `<div class="sec"><span class="tag royal">${t}</span></div>`;
  const hint = t => `<p class="hint">${t}</p>`;

  /* ---------- İçecek Dolabı ---------- */
  function canArt(cv, kind){
    const g = cv.getContext("2d"), W = cv.width, H = cv.height, sup = kind === "sup";
    g.clearRect(0, 0, W, H);
    const C = sup ? {d:"#2a0a5c", m:"#8a35f0", l:"#e6b8ff", band:"#ffcf40", bolt:["#fff3a8", "#ffb400"], halo:"rgba(190,120,255,.55)"}
                  : {d:"#0a1f70", m:"#2b67ff", l:"#a8cbff", band:"#ffffff", bolt:["#fff7b0", "#ffc21a"], halo:"rgba(110,190,255,.45)"};
    const x0 = 58, x1 = 142, y0 = 36, y1 = 204, cx = 100;
    const halo = g.createRadialGradient(cx, 120, 10, cx, 120, 105); halo.addColorStop(0, C.halo); halo.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = halo; g.fillRect(0, 0, W, H);
    g.fillStyle = "rgba(0,0,0,.4)"; g.beginPath(); g.ellipse(cx, y1 + 9, 50, 8, 0, 0, Math.PI*2); g.fill();
    // gövde: silindir gölgelendirme
    const body = () => { g.beginPath(); g.moveTo(x0, y0 + 6); g.lineTo(x0, y1 - 8); g.quadraticCurveTo(x0, y1 + 4, x0 + 12, y1 + 5); g.lineTo(x1 - 12, y1 + 5); g.quadraticCurveTo(x1, y1 + 4, x1, y1 - 8); g.lineTo(x1, y0 + 6); g.closePath(); };
    const sh = g.createLinearGradient(x0, 0, x1, 0); sh.addColorStop(0, C.d); sh.addColorStop(.22, C.m); sh.addColorStop(.4, C.l); sh.addColorStop(.58, C.m); sh.addColorStop(1, C.d);
    body(); g.fillStyle = sh; g.fill();
    g.save(); body(); g.clip();
    // çapraz şeritler ve bant
    g.globalAlpha = .16; g.fillStyle = "#fff"; for(let i = -2; i < 8; i++){ g.beginPath(); g.moveTo(x0 + i*26, y1 + 10); g.lineTo(x0 + i*26 + 10, y1 + 10); g.lineTo(x0 + i*26 + 70, y0); g.lineTo(x0 + i*26 + 60, y0); g.fill(); }
    g.globalAlpha = 1;
    g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(x0, y1 - 30, x1 - x0, 40);
    g.fillStyle = C.band; g.globalAlpha = sup ? .95 : .85; g.fillRect(x0, y1 - 33, x1 - x0, 4); g.fillRect(x0, y0 + 16, x1 - x0, 3); g.globalAlpha = 1;
    if(sup){ g.fillStyle = "#ffe27a"; [[70, 70, 4], [128, 92, 3], [74, 150, 3], [130, 160, 4], [120, 58, 2.5]].forEach(([sx, sy, r]) => { g.beginPath(); for(let k = 0; k < 8; k++){ const a = k*Math.PI/4, rr = k % 2 ? r*.38 : r; g.lineTo(sx + Math.cos(a)*rr, sy + Math.sin(a)*rr); } g.fill(); }); }
    g.restore();
    // şimşek
    g.save(); g.translate(cx, 112); if(sup){ g.shadowColor = "#ffd84a"; g.shadowBlur = 16; }
    const bg = g.createLinearGradient(0, -34, 0, 34); bg.addColorStop(0, C.bolt[0]); bg.addColorStop(1, C.bolt[1]);
    g.beginPath(); g.moveTo(8, -36); g.lineTo(-17, 6); g.lineTo(-3, 6); g.lineTo(-9, 36); g.lineTo(17, -8); g.lineTo(3, -8); g.closePath();
    g.fillStyle = bg; g.fill(); g.shadowBlur = 0; g.lineWidth = 3; g.lineJoin = "round"; g.strokeStyle = sup ? "#5a1f00" : "#0a1a5c"; g.stroke(); g.restore();
    // parlama
    g.fillStyle = "rgba(255,255,255,.28)"; g.beginPath(); g.moveTo(x0 + 9, y0 + 14); g.lineTo(x0 + 17, y0 + 14); g.lineTo(x0 + 17, y1 - 14); g.lineTo(x0 + 9, y1 - 14); g.closePath(); g.fill();
    // kapak
    const lid = g.createLinearGradient(x0, 0, x1, 0); lid.addColorStop(0, "#7f8aa8"); lid.addColorStop(.35, "#f4f7ff"); lid.addColorStop(.7, "#b9c2dc"); lid.addColorStop(1, "#6d7896");
    g.fillStyle = lid; g.beginPath(); g.moveTo(x0, y0 + 8); g.lineTo(x0 + 7, y0 - 4); g.lineTo(x1 - 7, y0 - 4); g.lineTo(x1, y0 + 8); g.closePath(); g.fill();
    g.fillStyle = "#dfe5f7"; g.beginPath(); g.ellipse(cx, y0 - 4, 35, 7, 0, 0, Math.PI*2); g.fill();
    g.fillStyle = "#98a3c2"; g.beginPath(); g.ellipse(cx, y0 - 3, 28, 4.6, 0, 0, Math.PI*2); g.fill();
    g.fillStyle = "#eef2ff"; g.beginPath(); g.ellipse(cx + 4, y0 - 4, 10, 3, -.1, 0, Math.PI*2); g.fill();
    g.fillStyle = "#5f6a8c"; g.beginPath(); g.ellipse(cx + 7, y0 - 4, 3.4, 1.4, 0, 0, Math.PI*2); g.fill();
    // buğu damlaları
    g.fillStyle = "rgba(255,255,255,.5)"; [[68, 96, 2.2], [134, 128, 2], [66, 172, 1.8], [128, 74, 1.6], [136, 184, 2.3], [72, 132, 1.5]].forEach(([dx, dy, r]) => { g.beginPath(); g.ellipse(dx, dy, r, r*1.35, 0, 0, Math.PI*2); g.fill(); });
  }
  function cooler(){
    const e1 = item("icecek"), e4 = item("icecek4"), e4g = item("icecek4g"), s1 = item("super"), s4 = item("super4"), s10 = item("super10"); if(!e1 || !s1) return "";
    const nE = S.items.icecek || 0, nS = S.items.super || 0, lab = t => `<span>${t}</span>`;
    const one = T("1 ADET", "SINGLE"), four = T("4'LÜ", "4-PACK"), ten = T("10'LU", "10-PACK");
    const off = e4 ? Math.round((1 - priceOf(e4)/(4*priceOf(e1)))*100) : 0, offS = s4 ? Math.round((1 - s4.gem/(4*s1.gem))*100) : 0, offT = s10 ? Math.round((1 - s10.gem/(10*s1.gem))*100) : 0;
    const b = (it, t, tag) => it ? `<div class="mz-db">${tag > 0 ? `<em>−%${tag}</em>` : ""}${act(it, state(it), lab(t))}</div>` : "";
    const col = (k, nm, eff, n, btns) => `<div class="mz-dr ${k}"><div class="mz-dh"><div class="mz-can"><canvas data-can="${k}" width="200" height="230"></canvas>${n ? `<i>×${n}</i>` : ""}</div><div><b>${nm}</b><p>${eff}</p></div></div><div class="mz-opts">${btns}</div></div>`;
    return `<section class="mz-cool"><header><b>${T("İÇECEK DOLABI", "DRINK FRIDGE")}</b><span>${T(`Çantanda <b>${nE}</b> enerji · <b>${nS}</b> süper`, `Bag: <b>${nE}</b> energy · <b>${nS}</b> super`)}</span></header>
      <div class="mz-drs">${col("ene", T("Enerji İçeceği", "Energy Drink"), T(`+${DRINK_E} enerji · gün harcamaz`, `+${DRINK_E} energy · no day used`), nE, b(e1, one) + b(e4, four, off) + b(e4g, four))}
      ${col("sup", T("Süper İçecek", "Super Drink"), T("Enerji tam dolar · +5 moral", "Full energy · +5 morale"), nS, b(s1, one) + b(s4, four, offS) + b(s10, ten, offT))}</div></section>`;
  }

  /* ---------- sekmeler ---------- */
  function perf(){
    return hint(T("Enerji, antrenman ve sağlık: maça hazır çık.", "Energy, training and health: be ready for game day.")) + cooler()
      /* 12 Ara 2026 (kullanıcı: "aldıklarım listeden kayboluyor"): alınanlar yerinde kalır, "SENDE" işaretli, tekrar alınamaz */
      + PERF.map(([t, ids]) => sec(t()) + `<div class="mz-grid">${ids.map(id => card(id, "t-perf", true)).join("")}</div>`).join("");
  }
  function ladder(title, ids){
    const its = ids.map(item).filter(Boolean); if(!its.length) return "";
    const top = its.reduce((a, x, i) => owns(x.id) ? i : a, -1), nx = its[top + 1], cur = nx || its[top];
    const mark = i => i <= top ? `<i><img src="assets/ui/check-on.png" alt=""></i>` : i > top + 1 ? `<i><img src="assets/em/lock.png" alt=""></i>` : "";
    const flag = nx ? `<span class="mz-flag">${T("Sıradaki", "Next")}</span>` : `<span class="mz-flag ok"><img src="assets/ui/check-on.png" alt="">${T("En üst seviye", "Top level")}</span>`;
    return `<section class="pn white mz-lad"><div class="mz-lh"><b>${title}</b><span>${top + 1}/${its.length}</span></div>${stage(cur.id, "t-lux", flag)}
      <div class="mz-steps">${its.map((x, i) => `<div class="mz-stp ${i <= top ? "own" : i === top + 1 ? "nx" : "lk"}">${artImg(x.id)}${mark(i)}<small>${x.nm}</small></div>`).join("")}</div>
      <div class="mz-ln"><div><b>${cur.nm}</b>${fx(cur)}</div><div class="mz-act">${nx ? act(cur, state(cur)) : ok(T("SAHİPSİN", "OWNED"))}</div></div></section>`;
  }
  let SEG = "var", ARM = null;
  function colPanel(C){
    const n = C.items.filter(x => owns(x[0])).length, done = n === C.items.length;
    const cards = C.items.map(([id, gem]) => { const it = item(id), own = owns(id), can = (S.gems || 0) >= gem;
      const b = own ? ok(T("SENİN", "YOURS")) : !can ? `<button class="btn primary sm" data-act="gems">${gemTx(gem)}</button>`
        : ARM === id ? `<button class="btn green sm arm" data-mzbuy="${id}">${T("ONAYLA", "CONFIRM")} ${gemTx(gem)}</button>` : `<button class="btn green sm" data-mzbuy="${id}">${gemTx(gem)}</button>`;
      return `<div class="mz-ccard">${stage(id, "t-col", own ? `<span class="mz-flag ok"><img src="assets/ui/check-on.png" alt="">${T("Senin", "Yours")}</span>` : "")}<b>${it.nm}</b><small>${it.desc}</small><div class="mz-act">${b}</div></div>`; }).join("");
    return `<section class="mz-col" style="--cc:${C.col}"><header><div><b>${T(C.tr[0], C.en[0]).toLocaleUpperCase(LANG === "en" ? "en" : "tr")}</b><small>${T(C.tr[1], C.en[1])}</small></div><span>${n}/${C.items.length}</span></header>
      <p class="mz-bn${done ? " done" : ""}">${done ? T(`Koleksiyon tamam: +${C.bonus} taraftar ödülü alındı.`, `Collection complete: +${C.bonus} fan reward claimed.`) : T(`Dördünü tamamla: bir kez +${C.bonus} taraftar ödülü.`, `Complete all four: a one-time +${C.bonus} fan reward.`)}</p>
      <div class="mz-grid">${cards}</div></section>`;
  }
  /* 12 Ara 2026 (kullanıcı: "elmaslı koleksiyon yerine normal serinin devamı olsa olur mu" → "önerini uygula"): ayrı "Elmas Koleksiyonu" penceresi afişi kalktı.
     Tarz sekmesi tek liste: SIRADAN (altınla) → NADİR → EPİK → MİTİK → EŞSİZ (elmasla). Takım kartına dokununca o takımın vitrini açılır. */
  const TR0 = {get nm(){ return T("SIRADAN", "COMMON"); }, c:"#3b85f2"};
  function tierHead(t, n, got){ const R = t ? window.EA.TIERS[t] : TR0;
    return `<div class="mz-tier" style="--tc:${R.c}"><i></i><b>${R.nm}</b><small>${t ? T(`${got}/${n} parça senin · elmasla`, `${got}/${n} pieces owned · gems`) : T("Altınla alınır", "Bought with coins")}</small></div>`; }
  function tierList(){
    if(!(window.EA && window.EA.pOwns && typeof window.showGemShoes === "function")) return "";
    const E = window.EA, ids = E.gemIds(), own = i => E.ALLP.filter(p => E.pOwns(p, SHOES[i].fx)).length;
    return [1, 2, 3, 4, 5].map(t => { const l = ids.filter(i => (SHOES[i].tier || 1) === t); if(!l.length) return "";
      return tierHead(t, l.length*4, l.reduce((a, i) => a + own(i), 0)) + `<div class="mz-sets">${l.map(i => { const s = SHOES[i], n = own(i);
        return `<button class="mz-set${n === 4 ? " full" : ""}" data-mzset="${i}" style="--tc:${E.TIERS[t].c}"><img src="${E.shoeThumb(i)}" alt=""><b>${s.nm}</b><small>${n === 4 ? T("✓ Takım tamam", "✓ Set complete") : n ? T(`${n}/4 parça`, `${n}/4 pieces`) : T("4 parçalı takım", "4-piece set")}</small><em>${n === 4 ? T("GİY", "WEAR") : gemTx(s.gem)}</em></button>`; }).join("")}</div>`; }).join("");
  }
  /* 12 Ara 2026 (kullanıcı: "ayakkabılar daha göz önünde olsa, o elmas vitrini dediğim şey"): Tarz sekmesinin en üstünde
     yana kayan ELMAS VİTRİNİ. En nadir ayakkabılar başta; karta dokununca takımı, TÜMÜ'ne dokununca bütün seri açılır. */
  function vitrin(){
    const E = window.EA; if(!(E && typeof window.showGemShoes === "function")) return "";
    const ids = E.gemIds().slice().sort((a, b) => (SHOES[b].tier || 1) - (SHOES[a].tier || 1) || SHOES[b].gem - SHOES[a].gem), full = i => !!(E.pOwns && E.ALLP && E.ALLP.every(p => E.pOwns(p, SHOES[i].fx)));
    return `<section class="mz-vit"><header><b><img src="assets/em/gem.png" alt="">${T("ELMAS VİTRİNİ", "GEM SHOWCASE")}</b><button data-mz="ea">${T("TÜMÜ", "ALL")} ›</button></header>
      <div class="mz-vrow">${ids.map(i => { const s = SHOES[i], R = E.TIERS[s.tier || 1] || E.TIERS[1];
        return `<button class="mz-vc" data-mzset="${i}" style="--tc:${R.c}"><i>${R.nm}</i><img src="${E.shoeThumb(i)}" alt=""><b>${s.nm}</b><em>${full(i) ? T("✓ SENİN", "✓ YOURS") : gemTx(s.gem)}</em></button>`; }).join("")}</div></section>`;
  }
  function eaBanner(){
    if(!(window.EA && typeof window.showGemShoes === "function")) return "";
    const ids = window.EA.gemIds(), pick = [ids[ids.length - 1], ids[Math.floor(ids.length/2)], ids[0]].filter(x => x != null);
    return `<button class="mz-ea" data-mz="ea"><span class="mz-th">${pick.map(i => `<img src="${window.EA.shoeThumb(i)}" alt="">`).join("")}</span>
      <span><b>${T("ELMAS SERİSİ", "GEM SERIES")}</b>${T(`${ids.length} tema · ayakkabı, bandana, bileklik, çorap`, `${ids.length} themes · shoes, headband, wristbands, socks`)}</span><i>›</i></button>`;
  }
  function lux(){
    const all = LADS.reduce((a, x) => a.concat(x[1]), []).concat(TOYS, DAILY, COLS.reduce((a, C) => a.concat(C.items.map(x => x[0])), []));
    const n = all.filter(owns).length, wm = weeklyMorale(), up = SHOP.reduce((t, x) => t + (typeof upkeepOf === "function" ? upkeepOf(x.id) : 0), 0), old = GONE.filter(owns);
    const segs = [["var", T("Varlıklar", "Assets")], ["gun", T("Günlük", "Everyday")], ["kol", T("Koleksiyon", "Collections")]];
    const body = SEG === "kol" ? hint(T("Yalnızca elmasla alınır; taraftar getirir. Parçaya iki kez dokunarak al.", "Gems only; they bring fans. Tap a piece twice to buy.")) + COLS.map(colPanel).join("") + eaBanner()
      : SEG === "gun" ? grid(DAILY, "t-lux") + (old.length ? sec(T("ESKİ KOLEKSİYON", "LEGACY")) + hint(T("Artık satılmıyor; sende kalır, etkisi sürer.", "No longer sold; yours to keep, still in effect.")) + grid(old, "t-lux") : "")
      : LADS.map(([t, ids]) => ladder(t(), ids)).join("") + sec(T("BÜYÜK OYUNCAKLAR", "BIG TOYS")) + grid(TOYS, "t-lux");
    return `<section class="mz-sum"><div><small>${T("Koleksiyon", "Collection")}</small><b>${n}/${all.length}</b></div><div><small>${T("Haftalık moral", "Weekly morale")}</small><b class="${wm ? "pos" : ""}">+${wm}</b></div><div><small>${T("Haftalık masraf", "Weekly upkeep")}</small><b class="${up ? "neg" : ""}">${up ? "−" : ""}${fmt(up)}</b></div></section>
      <div class="mz-seg">${segs.map(([k, t]) => `<button class="${SEG === k ? "on" : ""}" data-mzseg="${k}">${t}</button>`).join("")}</div>${body}`;
  }
  function acc(){
    const on = a => typeof accOn === "function" ? accOn(a.id) : !!(S.acc[a.id] && S.acc[a.id].on), pct = Math.round(accFans()*100);
    const cards = ACC.map(a => { const st = S.acc[a.id], owned = a.shoes ? true : !!st;
      const sub = a.shoes ? T(`${(st && st.own || []).length + 1}/${SHOES.length + 1} model`, `${(st && st.own || []).length + 1}/${SHOES.length + 1} models`)
        : a.models ? T(`${a.models.length} model · ${ACC_COLS.length} renk`, `${a.models.length} styles · ${ACC_COLS.length} colors`) : T(`${ACC_COLS.length} renk`, `${ACC_COLS.length} colors`);
      return `<div class="pn white mz-card" data-accopen="${a.id}" role="button" tabindex="0">${stage(a.id, "t-acc", on(a) ? `<span class="mz-flag ok">${T("Takılı", "On")}</span>` : "")}<b>${a.nm}</b><small>${sub}</small>
        <div class="mz-act"><span class="btn ${owned ? "primary" : "green"} sm">${owned ? T("DOLABI AÇ", "OPEN") : fmt(a.price)}</span></div></div>`; });
    { const si = ACC.findIndex(a => a.shoes); if(si > 0) cards.unshift(cards.splice(si, 1)[0]); }   // 12 Ara 2026 (kullanıcı: "ayakkabılar daha göz önünde olsa"): ayakkabı ilk kart
    const dunk = window.SMAC ? `<div class="pn white mz-card" data-dkopen="1" role="button" tabindex="0"><div class="mz-stage t-acc">${window.SMAC.thumb("spin", 84)}</div><b>${T("Smaç Türleri", "Dunk Styles")}</b><small>${window.SMAC.own()}/${window.SMAC.LIST.length} ${T("açık", "unlocked")}</small>
      <div class="mz-act"><span class="btn primary sm">${T("SEÇ", "PICK")}</span></div></div>` : "";
    const ball = `<div class="pn white mz-card" data-act="balls" role="button" tabindex="0"><div class="mz-stage t-acc">${ballSvg(ballSkin(), 64)}</div><b>${T("Top Deseni", "Ball Skin")}</b><small>${S.balls.own.length}/${BALLS.length} ${T("açık", "unlocked")}</small>
      <div class="mz-act"><span class="btn primary sm">${T("SEÇ", "PICK")}</span></div></div>`;
    return `${vitrin()}<section class="mz-style"><canvas id="mzPv" width="300" height="330"></canvas><div><small>${T("TARZIN", "YOUR STYLE")}</small><b>+%${pct} <span>${T("taraftar", "fans")}</span></b>
      <p>${T("Üstündekiler maç sonu taraftar kazancını artırır ve maçta oyuncunda görünür.", "What you wear adds to the fans you win after a game and shows on your player.")}</p>
      <div class="mz-dots">${ACC.map(a => `<span class="${on(a) ? "on" : ""}">${artImg(a.id)}</span>`).join("")}</div></div></section>
      ${tierHead(0)}<div class="mz-grid">${cards.join("")}${ball}${dunk}</div>${tierList()}`;   // 12 Ara 2026 (kullanıcı: "elmas serisi yazan bir şey vardı mağazada, onu geri getirelim")
  }
  /* Sosyal: moral kartı ve ilişki metinleri oyunun çizdiğinden alınır (sevgili durumu, kavga uyarısı oradadır); kartlar vitrine çevrilir. */
  function social(v){
    const mo = v.querySelector(".shop-mo"), secs = [...v.querySelectorAll(".sec")];
    let h = mo ? mo.outerHTML : "";
    secs.forEach((s, i) => { const hn = s.nextElementSibling, isH = hn && hn.matches(".hint"), gr = isH ? hn.nextElementSibling : hn;
      h += s.outerHTML + (isH ? hn.outerHTML : "") + (gr && gr.matches(".sgrid") && SOC[i] && SHOP_CAT[SOC[i]] ? grid(SHOP_CAT[SOC[i]], "t-soc") : ""); });
    return secs.length ? h : null;
  }

  /* ---------- boyama ---------- */
  /* 12 Ara 2026 (kullanıcı: "mağaza ve yaşamda neyin nerede olduğu ergonomik değil"; onaylanan yeni yerleşim): Mağaza üç sekme (Performans, Tarz, Elmas).
     Lüks → Yaşam › Varlıklar ve Evim; Sosyal → Yaşam › İlişkiler. Eski bağlantılar (SHOP_TAB = "kendine" / "family") Yaşam'a yönlenir. */
  function trimTabs(v){ const st = v.querySelector(".stabs"); if(!st) return;
    st.querySelectorAll('[data-stab="kendine"], [data-stab="family"], [data-stab="perf"], [data-stab="gem"]').forEach(b => b.remove()); st.classList.add("mz-t2");   // 12 Ara 2026 (kullanıcı: "performans sekmesini antrenmana alabilir miyiz"): Performans artık Antrenman ekranında
    const a = st.querySelector('[data-stab="acc"]'); if(a){ const t = [...a.querySelectorAll("*")].find(x => !x.children.length && x.textContent.trim()); if(t) t.textContent = T("Mağaza", "Shop"); }
    const go = v.querySelector(".gs-go"); if(go) go.remove();
    v.querySelectorAll('.gs-row[data-g="balls"], .gs-row[data-g="drinks"], .gs-row[data-g="shoe"]').forEach(r => r.remove()); }
  /* 12 Ara 2026 (kullanıcı: "Elmas sekmesinde Reklamsız'ın altındaki emojileri değiştirelim"): emoji resimleri yerine oyunun çizim dilinde simgeler */
  const GI = (() => {
    const W = b => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs>
      <linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7fe9ff"/><stop offset="1" stop-color="#2a7be0"/></linearGradient>
      <linearGradient id="o" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd76a"/><stop offset="1" stop-color="#f08a1d"/></linearGradient>
      <linearGradient id="n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b3a86"/><stop offset="1" stop-color="#121a4a"/></linearGradient>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8dffc4"/><stop offset="1" stop-color="#16a868"/></linearGradient>
      </defs><ellipse cx="32" cy="57" rx="20" ry="4" fill="#000" opacity=".22"/>${b}</svg>`;
    const gem = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-10-4l5-7h10l5 7-10 13z" fill="url(#a)" stroke="#0d1b55" stroke-width="2" stroke-linejoin="round"/><path d="M-10-4h20M-5-11l5 7 5-7M0-4v13" stroke="#fff" stroke-opacity=".55" stroke-width="1.2" fill="none"/></g>`;
    const tv = `<rect x="8" y="12" width="48" height="34" rx="7" fill="url(#n)" stroke="#0a0f33" stroke-width="3"/><rect x="13" y="17" width="38" height="24" rx="4" fill="url(#a)"/><path d="M13 21c10-5 26-5 38 0v-1a3 3 0 0 0-3-3H16a3 3 0 0 0-3 3z" fill="#fff" opacity=".35"/><path d="M24 50h16l3 5H21z" fill="#0a0f33"/>`;
    return {
      noads: W(`${tv}<path d="M27 23v12l11-6z" fill="#fff"/><circle cx="46" cy="42" r="13" fill="#ff4a5e" stroke="#0a0f33" stroke-width="3"/><path d="M38 34l16 16" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M12 8l1.6 4.4L18 14l-4.4 1.6L12 20l-1.6-4.4L6 14l4.4-1.6z" fill="#ffe27a"/>`),
      ad: W(`${tv}<path d="M27 23v12l11-6z" fill="#fff"/>${gem(48, 44, 1.05)}`),
      xag: W(`<path d="M24 16v-4a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v4" fill="none" stroke="#0a0f33" stroke-width="4"/><rect x="7" y="16" width="50" height="34" rx="7" fill="url(#o)" stroke="#0a0f33" stroke-width="3"/><path d="M7 30c14 7 36 7 50 0" fill="none" stroke="#a8560e" stroke-width="3"/><rect x="26" y="26" width="12" height="10" rx="3" fill="url(#n)" stroke="#0a0f33" stroke-width="2"/><path d="M10 20c12-3 32-3 44 0" stroke="#fff" stroke-opacity=".5" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M50 4l2 5.4 5.4 2-5.4 2-2 5.4-2-5.4-5.4-2 5.4-2z" fill="#fff3b0" stroke="#0a0f33" stroke-width="1.6" stroke-linejoin="round"/>`),
      xtr: W(`<rect x="27" y="3" width="10" height="8" rx="2.5" fill="url(#o)" stroke="#0a0f33" stroke-width="2.5"/><path d="M47 13l5 5" stroke="#0a0f33" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="33" r="22" fill="url(#g)" stroke="#0a0f33" stroke-width="3"/><circle cx="32" cy="33" r="15.5" fill="#f4fff9" stroke="#0a0f33" stroke-width="2"/><path d="M32 21v3M32 42v3M20 33h3M41 33h3" stroke="#0a0f33" stroke-width="2" stroke-linecap="round"/><path d="M32 33l7-9" stroke="#ff4a5e" stroke-width="3.2" stroke-linecap="round"/><circle cx="32" cy="33" r="2.6" fill="#0a0f33"/><path d="M15 24c4-8 12-12 20-11" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" fill="none"/>`),
      energy: W(`<rect x="26" y="5" width="12" height="6" rx="2" fill="#0a0f33"/><rect x="15" y="9" width="34" height="46" rx="8" fill="url(#n)" stroke="#0a0f33" stroke-width="3"/><rect x="20" y="14" width="24" height="36" rx="5" fill="url(#g)"/><path d="M35 17L24 34h7l-3 14 12-18h-7z" fill="#fff8c8" stroke="#0a0f33" stroke-width="2" stroke-linejoin="round"/>`),
      t3: W(`<rect x="24" y="27" width="16" height="8" fill="#9aa6d6" stroke="#0a0f33" stroke-width="2.5"/><rect x="12" y="16" width="10" height="30" rx="4" fill="url(#o)" stroke="#0a0f33" stroke-width="3"/><rect x="42" y="16" width="10" height="30" rx="4" fill="url(#o)" stroke="#0a0f33" stroke-width="3"/><rect x="5" y="22" width="7" height="18" rx="3" fill="url(#n)" stroke="#0a0f33" stroke-width="2.5"/><rect x="52" y="22" width="7" height="18" rx="3" fill="url(#n)" stroke="#0a0f33" stroke-width="2.5"/><circle cx="47" cy="14" r="10" fill="#ff4a5e" stroke="#0a0f33" stroke-width="2.5"/><text x="47" y="19" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="14" fill="#fff">3</text>`)
    }; })();
  const giUrl = k => "data:image/svg+xml," + encodeURIComponent(GI[k]);
  function gemIcons(v){ [["buy:noads", "noads"], ["ad", "ad"], ["xag", "xag"], ["xtr", "xtr"], ["energy", "energy"], ["t3", "t3"]].forEach(([g, k]) => {
    const r = v.querySelector(`.gs-row[data-g="${g}"]`), i = r && r.querySelector(":scope > img"); if(i && !i.dataset.gi){ i.src = giUrl(k); i.dataset.gi = 1; } }); }
  function tabIcons(v){ trimTabs(v); gemIcons(v); v.querySelectorAll(".stabs .stab").forEach(b => { const k = b.dataset.stab, i = b.querySelector("img"); if(T_ART[k] && i){ i.src = tabUrl(k); i.classList.add("mz-tab"); } }); }
  function paint(){
    const v = document.getElementById("vShop"); if(!v || !S) return;
    if(SHOP_TAB === "kendine" || SHOP_TAB === "family"){ const to = SHOP_TAB === "family" ? "ilis" : "var"; SHOP_TAB = "perf";
      if(window.YZ && YZ.seg){ YZ.seg(to); setTab("vLife"); renderShop(); return; } }
    if(SHOP_TAB === "gem"){ SHOP_TAB = "acc"; renderShop(); if(typeof showGemShop === "function") showGemShop(); return; }   // 12 Ara 2026 (kullanıcı): Elmas sekmesi kalktı, üstteki elmas göstergesinden açılır
    if(SHOP_TAB === "perf"){ SHOP_TAB = "acc"; setTab("vTrain"); try{ renderTrain(); }catch(_){} renderShop();
      setTimeout(() => { const p = document.getElementById("mzPerf"); if(p) p.scrollIntoView({block:"start", behavior:"smooth"}); }, 80); return; }
    const tab = SHOP_TAB;
    if(tab === "gem"){ tabIcons(v); return; }
    const tabs = v.querySelector(".stabs"), go = v.querySelector(".gs-go");
    const body = tab === "acc" || tab === "dolap" ? (window.M2 ? window.M2.html() : acc()) : perf();   // 12 Ara 2026: Tarz ve Dolabım yeni mağaza ekranı (magaza2.js)
    if(body == null || !tabs) return;
    v.innerHTML = `${tabs.outerHTML}<div class="mz">${body}</div>`;
    tabIcons(v);
    v.querySelectorAll("canvas[data-can]").forEach(c => canArt(c, c.dataset.can));
    const pv = document.getElementById("mzPv"); if(pv && typeof drawPreview === "function") drawPreview(pv, S.acc);
  }
  /* 12 Ara 2026 (kullanıcı: "performans sekmesini mesela antrenmana alabilir miyiz"): içecek dolabı, antrenman ve sağlık ürünleri Antrenman ekranının altında */
  function trainPerf(){
    const v = document.getElementById("vTrain"); if(!v || !S || !v.children.length) return;
    let p = document.getElementById("mzPerf"); if(!p){ p = document.createElement("div"); p.id = "mzPerf"; p.className = "mz"; v.appendChild(p); }
    /* 12 Ara 2026 (kullanıcı: "performans başlığı performanslar başlarken onların başında olsun"): başlık içecek dolabının altında, ürünlerin üstünde */
    p.innerHTML = perf();
    { const ph = `<div class="mz-ph" style="margin-top:14px"><b>${T("PERFORMANS", "BOOSTS")}</b><small>${T("Antrenman ve sağlık", "Training and health")}</small></div>`, cool = p.querySelector(".mz-cool"), hint = p.querySelector("p.hint");
      if(hint) hint.remove(); if(cool) cool.insertAdjacentHTML("afterend", ph); else p.insertAdjacentHTML("afterbegin", ph); }
    p.querySelectorAll("canvas[data-can]").forEach(c => canArt(c, c.dataset.can));
  }
  /* içeceği olmayan kutuya dokununca aşağıdaki içecek dolabına iner */
  document.addEventListener("click", ev => { const b = ev.target.closest("[data-godrink]"); if(!b) return; try{ SFX.tap(); }catch(_){} const c = document.querySelector("#mzPerf .mz-cool") || document.getElementById("mzPerf"); if(c) c.scrollIntoView({behavior:"smooth", block:"center"}); });
  { const oT = window.renderTrain; if(typeof oT === "function") window.renderTrain = function(){ const r = oT.apply(this, arguments); try{ trainPerf(); }catch(e){ console.error("[magaza] perf", e); } return r; }; }
  { const oG = window.showGemShop; if(typeof oG === "function") window.showGemShop = function(){ const r = oG.apply(this, arguments);
      try{ const el = document.getElementById("gemshop"); if(el){ const fix = () => { el.querySelectorAll('.gs-row[data-g="balls"], .gs-row[data-g="drinks"], .gs-row[data-g="shoe"]').forEach(x => x.remove()); gemIcons(el); };
        fix(); new MutationObserver(fix).observe(el, {childList:true}); } }catch(e){ console.error("[magaza] elmas", e); } return r; }; }
  const orig = window.renderShop;
  window.renderShop = function(){
    const r = orig.apply(this, arguments);
    try{ paint(); }catch(e){ console.error("[magaza]", e); }
    try{ if(document.getElementById("mzPerf")) trainPerf(); }catch(e){}
    return r;
  };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-mz], [data-mzseg], [data-mzbuy], [data-mzset]"), tap = () => { try{ SFX.tap(); }catch(_){} };
    if(!b){ if(ARM && e.target.closest("#vShop, #mzPerf")){ ARM = null; renderShop(); } return; }
    if(b.dataset.mzset != null){ if(typeof window.showGemShoes === "function"){ tap(); window.showGemShoes(+b.dataset.mzset); } return; }
    if(b.dataset.mz === "ea"){ if(typeof window.showGemShoes === "function"){ tap(); window.showGemShoes(); } }
    else if(b.dataset.mzseg){ if(SEG !== b.dataset.mzseg){ tap(); SEG = b.dataset.mzseg; ARM = null; renderShop(); } }
    else if(b.dataset.mzbuy){ const id = b.dataset.mzbuy;
      if(ARM !== id){ tap(); ARM = id; renderShop(); }
      else { ARM = null; window.doBuy(id, b.getBoundingClientRect()); } }
  });

  /* Elmas Mağazası: "Elmasla lüks" satırı koleksiyonlara götürür (eski elmaslı lüksler satıştan kalktı). */
  if(typeof window.gemShopHtml === "function"){ const og = window.gemShopHtml;
    window.gemShopHtml = function(){ let h = og.apply(this, arguments);
      try{ const d = document.createElement("div"); d.innerHTML = h; const r = d.querySelector('[data-g="lux"]'); if(r){ r.remove(); h = d.innerHTML; } }catch(e){}
      return h; }; }

  /* Yaşam sekmesi (yasam.js) aynı çizim dilini kullanır: kit = çizim yardımcıları; sprite = bir çizimi başka bir SVG'nin içine yerleştirir (kimlikler ön ekle ayrılır). */
  const sprite = (id, pre, x, y, w) => { FLAT = true; SID = 0; let f; try{ f = `<defs>${DEFS}</defs>${A[id]()}`; }finally{ FLAT = false; }
    return `<svg x="${x}" y="${y}" width="${w}" height="${w*.75}" viewBox="0 0 120 90">${f.replace(/id="(\w+)"/g, `id="${pre}$1"`).replace(/url\(#(\w+)\)/g, `url(#${pre}$1)`)}</svg>`; };
  const kit = {lg, rg, U, p, c, e, r, ln, an, at, tw, floor, bob, pulse, body, wheel, win, waves, star5, bowR, BL, BL1, DEFS, sprite, artImg, ok, add:(id, fn) => { A[id] = fn; }};
  /* 12 Ara 2026 (kullanıcı: "enerji içeceği hâlâ eski gözüküyor"): Antrenman sekmesi, sandık ödülü gibi yerlerde kalan eski kutu çizimleri
     (assets/shop/drink.svg, superdrink.svg) mağazadaki yeni kutu çizimiyle değiştirilir; kutu kareye kırpılır ki küçük boyda da okunaklı olsun. */
  (function(){ try {
    const one = kind => { const a = document.createElement("canvas"); a.width = 200; a.height = 230; canArt(a, kind);
      const b = document.createElement("canvas"); b.width = b.height = 190; b.getContext("2d").drawImage(a, 5, 28, 190, 190, 0, 0, 190, 190); return b.toDataURL("image/png"); };
    const st = document.createElement("style"); st.id = "mzCanCss";
    st.textContent = `img[src$="assets/em/drink.png"],img[src$="assets/shop/drink.svg"]{content:url("${one("ene")}")} img[src$="assets/shop/superdrink.svg"]{content:url("${one("sup")}")}`;
    document.head.appendChild(st);
  } catch(e){} })();
  window.MZ = {paint, canArt, GONE, A, artUrl, tabUrl, T_ART, NEW, COLS, kit, seg:k => { SEG = k; },
    ui:{ladder, grid, card, sec, hint, colPanel, state, item, gemTx, LADS, TOYS, DAILY}};   // 12 Ara 2026: Yaşam sekmeleri aynı kartları kullanır
})();
