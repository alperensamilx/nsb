/* NSB · ELMAS KOLEKSİYONU (12 Aralık 2026; kullanıcı: "NSB için elmasla satılacak değerli ayakkabı tasarımları")
   Elmasla satılan 9 özel ayakkabı tasarımı. Bu dosya oyunun iki <script> bloğundan SONRA yüklenir ve kendini bağlar:
     <script src="assets/elmas_ayakkabi.js"></script>      (index.html'de </body>'den hemen önce)
   Ne yapar:
     1) SHOES listesinin sonuna 9 yeni model ekler (dizin 9-17). Eski modellere (Altın, Elmas, Efsane, Kristal dahil) dokunmaz.
        Kayıtlarda modelin DİZİNİ saklanır: sıra değişmez, yeni model hep en sona eklenir, bu dosya bir kez yayınlandıktan sonra kaldırılmaz.
     2) Bu modelleri kendi çizimiyle çizer: saha, dolap önizlemesi ve vitrin aynı çizimi kullanır (gemShoe).
     3) Dolapta ayakkabıları iki gruba ayırır (Mağaza / Elmas Koleksiyonu); koleksiyon modeli iki dokunuşla alınır.
     4) Elmas Mağazası'na "Elmas Koleksiyonu" satırı ekler; satır koleksiyon vitrinini açar (showGemShoes).
     5) Her ayakkabının aynı temada bandanası, bilekliği ve çorabı vardır (bölüm 2b): dokuz takım. Parçalar tek tek ya da
        "Takımı tamamla" ile (kalanlar %15 indirimli) alınır; dolapta bu üç sekmede de Mağaza / Elmas Koleksiyonu grubu bulunur.
   Kural değişmedi: elmas yalnızca süs satar. Takım parçaları sade aksesuarla aynı taraftarı getirir (+%6). Bu modeller hız ya da beceri vermez; taraftar etkisi Efsane ile aynıdır
   (accFans'taki Math.min(6, m) bunu kendiliğinden sağlar).
   Oyun olmadan da yüklenebilir (onizleme.html): o zaman yalnızca çizim fonksiyonları kurulur. */
(function(){
  "use strict";
  if(typeof SHOES === "undefined" || window.EA) return;
  const L = (tr, en) => typeof Lg === "function" ? Lg(tr, en) : tr;

  /* ---------- 1) MODELLER ---------- */
  /* 16 Ara 2026 (kullanıcı: "ender turuncu", "destansı mor", "efsanevi sarı", "eşsiz çok renkli gökkuşağı"): adlar yenilendi; eşsizin gökkuşağı nadirlik.js'te */
  const TIERS = [null,
    {get nm(){ return L("ENDER", "RARE"); }, c:"#ff8a2a"},
    {get nm(){ return L("DESTANSI", "EPIC"); }, c:"#a22ae3"},
    {get nm(){ return L("GİZEMLİ", "MYTHIC"); }, c:"#ea3431"},
    {get nm(){ return L("EFSANEVİ", "LEGENDARY"); }, c:"#fcf157"},
    {get nm(){ return L("EŞSİZ", "UNIQUE"); }, c:"#ff5a8a"}];
  /* 16 Ara 2026 (kullanıcı: "gizemli kırmızı"; İngilizce sıra "common rare epic mythic legendary"; eşsiz = UNIQUE): 6 kademe.
     Eski mitikler ikiye bölündü: 1.200 elmasa kadar olanlar GİZEMLİ (3), üstü EFSANEVİ (4); eşsiz 4 → 5. Fiyatlar aynı;
     gizemli ve efsanevi eski mitik gibi davranır (efekt, parça fiyatı, kutu yinelemesi); eşsiz efektleri tier >= 5. */
  // [çizim, ad TR, ad EN, elmas, kademe, [iz/toz renkleri], tanıtım TR, tanıtım EN]
  // Fiyat: elmaslı sade modellerin (Altın 120, Elmas 200, Kristal 250, Efsane 350) üstünden başlar. Değiştirmek için yalnızca buradaki sayı değişir.
  const DEFS = [
    ["buz", "Buz", "Ice", 400, 1, ["#dff6ff", "#58b8ff"], "Kırağı tutmuş saya, topukta buz kristalleri", "Frosted upper, ice crystals at the heel"],
    ["lav", "Lav", "Lava", 450, 1, ["#ff7a1f", "#ffd23d"], "Obsidyen saya, çatlaklarından kor sızar", "Obsidian upper, embers glow through the cracks"],
    ["yakut", "Yakut", "Ruby", 550, 2, ["#ff5a7a", "#ffd86b"], "Kesme yakut saya, altın taban ve topuk", "Cut-ruby upper, gold sole and heel"],
    ["galaksi", "Galaksi", "Galaxy", 650, 2, ["#b678ff", "#ff5ad6"], "Bulutsu saya, çevresinde dönen yıldız", "Nebula upper with a star in orbit"],
    ["prizma", "Prizma", "Prism", 750, 2, ["#8ff3ff", "#ff7ad9"], "Işıkla renk değiştiren hologram saya", "Hologram upper that shifts with the light"],
    ["ejder", "Ejder", "Dragon", 900, 3, ["#2ee59d", "#ffd86b"], "Zümrüt pullar, altın dikenler, canlı göz", "Emerald scales, gold spikes, a living eye"],
    ["kanat", "Altın Kanat", "Gold Wing", 1100, 3, ["#ffffff", "#ffc83d"], "Sıçrayınca çırpan altın kanatlar", "Golden wings that beat when you jump"],
    ["kraliyet", "Kraliyet", "Royal", 1300, 4, ["#c77dff", "#ffd86b"], "Mor kadife, kürk yaka, yakut ve taç", "Purple velvet, fur collar, ruby and crown"],
    ["karaelmas", "Kara Elmas", "Black Diamond", 2000, 5, ["#bff6ff", "#ffffff"], "Kesme siyah saya, pırlanta dizili, ışıklı taban", "Faceted black upper set with diamonds, lit sole"],
    // 12 Ara 2026 (kullanıcı: "elmas koleksiyonuna yeni şeyler ekleyelim"): dört yeni takım. Sona eklenir: kayıtlar ayakkabıyı dizinle tuttuğu için sıra değişmez.
    ["okyanus", "Okyanus", "Ocean", 500, 1, ["#8ff5e6", "#1f8fd6"], "Dalgalanan turkuaz saya, yükselen kabarcıklar", "Rolling turquoise upper, rising bubbles"],
    ["simsek", "Şimşek", "Thunder", 600, 2, ["#ffe84a", "#7fd4ff"], "Gece laciverti saya, üstünde çakan şimşek", "Midnight upper with a flashing bolt"],
    ["sakura", "Sakura", "Sakura", 700, 2, ["#ffd3e4", "#ff7fb0"], "Açan kiraz dalı, süzülen yapraklar", "A cherry branch in bloom, drifting petals"],
    ["neon", "Neon Gece", "Neon Night", 1000, 3, ["#ff3df0", "#3df5ff"], "Siyah saya, yanıp sönen pembe ve mavi neon", "Black upper, pulsing pink and cyan neon"],
  ];
  // 12 Ara 2026 (kullanıcı: "normal sıradan olarak da bir şeyler ekleyelim"): parayla alınan sıradan desenli modeller. [çizim, ad TR, ad EN, para, [renkler], tanıtım]
  // fm: taraftar kademesi (Neon ile aynı: 3). Işıltı, iz ve parlama yok.
  const STD_DEFS = [
    ["kot", "Kot", "Denim", 500, ["#3f6fb5", "#ffb347"], "Kot kumaş, turuncu dikiş, beyaz burun", "Denim cloth, orange stitching, white toe"],
    ["kamuflaj", "Kamuflaj", "Camo", 600, ["#5d6b3f", "#b5a878"], "Yeşil ve kum rengi kamuflaj", "Green and sand camouflage"],
    ["damali", "Damalı", "Checker", 700, ["#ffffff", "#17181f"], "Siyah beyaz dama, kırmızı topuk", "Black and white checks, red heel"],
    ["grafiti", "Grafiti", "Graffiti", 800, ["#ffffff", "#ff4d6a"], "Beyaz saya üstünde renkli boya sıçramaları", "Paint splashes on a white upper"],
  ];
  const FIRST = 9;   // yeni modellerin ilk dizini
  if(SHOES.length !== FIRST && !SHOES.some(s => s.fx)) console.warn("elmas ayakkabı: SHOES uzunluğu beklenenden farklı (" + SHOES.length + "); yeni modeller dizin " + SHOES.length + " ve sonrasına eklendi");
  DEFS.forEach(([fx, tr, en, gem, tier, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price:0, gem, c, fx, tier, get ds(){ return L(dtr, den); }}); });
  STD_DEFS.forEach(([fx, tr, en, price, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price, c, fx, std:true, fm:3, get ds(){ return L(dtr, den); }}); });
  /* 12 Ara 2026 (kullanıcı: "yeni eşsiz, mitik, nadir, epik, sıradan aksesuarlar tasarla; çok detaylı, animasyonlu; ayakkabılar en önemli şeyimiz"):
     dokuz yeni takım ve iki sıradan model. Kayıtlar ayakkabıyı dizinle tuttuğu için eski listelerin SONUNA eklenir (sıra değişmez). */
  const DEFS2 = [
    ["safak", "Şafak", "Daybreak", 420, 1, ["#ffd36b", "#f0608a"], "Gün doğumu göğü, dönen ışınlar, süzülen bulutlar, ışıldayan deniz", "A sunrise sky, turning rays, drifting clouds, a glittering sea"],
    ["bulut", "Bulut", "Cloud", 480, 1, ["#ffffff", "#7cc4ff"], "Kabarık bulutlar, gökkuşağı, topuktan savrulan bulut izi", "Fluffy clouds, a rainbow, a cloud trail off the heel"],
    ["plazma", "Plazma", "Plasma", 700, 2, ["#ff5af0", "#9fd0ff"], "Cam küreden sayaya atlayan plazma yayları, sıçrayınca yere inen şimşek", "Plasma arcs leaping from a glass orb, lightning to the floor when you jump"],
    ["girdap", "Girdap", "Vortex", 800, 2, ["#3dffe0", "#a07aff"], "Dönen girdap, içine çekilen ışıklar, çevresinde akım halkaları", "A turning vortex, lights pulled in, rings of current around it"],
    ["run", "Rün", "Rune", 1200, 3, ["#9fe8ff", "#3d8bff"], "Yontma taş, sırayla tutuşan rünler, çevresinde dönen rün taşları, mavi alev", "Carved stone, runes lighting in turn, orbiting rune stones, blue fire"],
    ["aurora", "Kutup Işığı", "Aurora", 620, 2, ["#3dffb0", "#b678ff"], "Gece göğünde dalgalanan kutup ışıkları, karlı dağlar", "Northern lights rippling over snowy peaks"],
    ["anka", "Anka", "Phoenix", 950, 3, ["#ffe066", "#ff5a1f"], "Alev tüyleri, topukta yanan kuyruk, yakada ateş", "Flame feathers, a burning tail, fire at the collar"],
    ["hayalet", "Hayalet", "Phantom", 1400, 4, ["#ffffff", "#9fe8ff"], "Sise dönüşen saya, göz kırpan yüz, süzülen ruh alevleri", "An upper that fades to mist, a blinking face, drifting spirit flames"],
    ["supernova", "Süpernova", "Supernova", 2500, 5, ["#ff5ad6", "#5b8cff"], "Patlayan yıldız çekirdeği, şok halkaları, yörüngede gezegenler", "An exploding star core, shock rings, planets in orbit"],
  ];
  const STD_DEFS2 = [
    ["blok", "Renk Blok", "Colour Block", 1000, ["#ffffff", "#7fd8c0"], "Krem saya, nane topuk, şeftali burun, lila yaka", "Cream upper, mint heel, peach toe, lilac collar"],
    ["retro", "Retro Şerit", "Retro Stripes", 900, ["#fff6e0", "#d94a3a"], "Krem deri, üç renkli yan şerit, bal rengi taban", "Cream leather, three side stripes, gum sole"],
  ];
  DEFS2.forEach(([fx, tr, en, gem, tier, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price:0, gem, c, fx, tier, get ds(){ return L(dtr, den); }}); });
  STD_DEFS2.forEach(([fx, tr, en, price, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price, c, fx, std:true, fm:3, get ds(){ return L(dtr, den); }}); });
  /* 12 Ara 2026 (kullanıcı: "eşsiz 2 tane daha, mor siyah bir şey; her enderliğe 2'şer tane daha çok detaylı güzel ayakkabı"): sekiz yeni takım, yine listenin SONUNA */
  const DEFS3 = [
    ["orman", "Orman", "Forest", 440, 1, ["#a6e06a", "#2f7a3c"], "Üst üste yapraklar, sayayı dolanan sarmaşık, yakada filiz, ateşböcekleri", "Layered leaves, a vine around the upper, a sprout at the collar, fireflies"],
    ["seker", "Şeker", "Candy", 520, 1, ["#ff9cc8", "#7fe8d0"], "Yakadan sarkan krema, renkli serpinti, dönen lolipop, kiraz", "Cream dripping from the collar, sprinkles, a spinning lollipop, a cherry"],
    ["zehir", "Zehir", "Venom", 680, 2, ["#9dff2a", "#f2ffb8"], "Yılan pulları, atan zehir damarları, damlayan zehir, kaynayan iksir", "Snake scales, pulsing venom veins, dripping poison, a bubbling potion"],
    ["cark", "Çark", "Clockwork", 780, 2, ["#f4d48a", "#b8742a"], "Cam ardında dönen dişliler, çalışan saat, kurma anahtarı, buhar", "Gears turning behind glass, a working clock, a winding key, steam"],
    ["ay", "Ay Işığı", "Moonlight", 1150, 3, ["#eef2ff", "#8f9cc8"], "Topukta dolunay, sırayla parlayan ay evreleri, kayan yıldız, gece kelebekleri", "A full moon at the heel, moon phases lighting in turn, a shooting star, moths"],
    ["siber", "Siber", "Cyber", 1350, 4, ["#22e0ff", "#ff3d9a"], "Devrelerde koşan veri, tarama çizgisi, hologram paneller, itki alevi", "Data racing through circuits, a scanline, hologram panels, thruster flames"],
    ["hiclik", "Hiçlik", "Void", 3200, 5, ["#b45cff", "#f0dcff"], "Mor-siyah saya, kara delik, ametist kristaller, kara alev, mor şimşek", "Purple-black upper, a black hole, amethyst crystals, dark fire, violet lightning"],
    ["goksel", "Göksel", "Celestial", 2800, 5, ["#fff3b8", "#ffc83d"], "Fildişi ve altın telkâri, süzülen hale, yörüngede güneşler, ışık sütunları", "Ivory and gold filigree, a floating halo, orbiting suns, pillars of light"],
  ];
  DEFS3.forEach(([fx, tr, en, gem, tier, c, dtr, den]) => { if(SHOES.some(s => s.fx === fx)) return;
    SHOES.push({get nm(){ return L(tr, en); }, price:0, gem, c, fx, tier, get ds(){ return L(dtr, den); }}); });
  /* 12 Ara 2026 (kullanıcı: "ayakkabılar hız falan gibi bonus versin"): dolapta seçili modelin maç bonusu yazar (hesap oyunun shoeBonOf işlevinde) */
  const bonLine = tail => typeof shoeBonTx === "function" ? `<b style="color:#2de2e6">${typeof DOL !== "undefined" && DOL ? shoeBonTx(DOL.m) : ""}</b> · ${tail}` : tail;
  const isCol = s => !!(s && s.fx && !s.std);   // koleksiyon modeli (elmaslı); std: parayla alınan desenli sıradan model
  /* 12 Ara 2026 (kullanıcı: "elmas koleksiyonda nadirlik sırasına göre olsun sıralama" · "sakura serisini kaldıralım"):
     liste nadirliğe, sonra fiyata göre dizilir (kayıttaki dizinler değişmez). Kaldırılan seri (GONE) vitrinde, dolapta ve kutularda çıkmaz;
     daha önce bir parçasını almış olan oyuncuda o seri görünmeye devam eder, aldığı kaybolmaz. */
  const GONE = ["sakura"];
  const goneHas = fx => { try { const a = S && S.acc; if(!a) return false; const sh = a.ayakkabi, i = SHOES.findIndex(x => x.fx === fx);
    if(sh && sh.own && sh.own.includes(i)) return true; return ["bandana", "bileklik", "corap"].some(k => a[k] && ((a[k].sets && a[k].sets.includes(fx)) || kitOf(a[k]) === fx)); } catch(e){ return false; } };
  const gemIds = () => SHOES.map((s, i) => s.gem && s.fx && !(GONE.includes(s.fx) && !goneHas(s.fx)) ? i : -1).filter(i => i >= 0)
    .sort((a, b) => (SHOES[a].tier - SHOES[b].tier) || (SHOES[a].gem - SHOES[b].gem));
  // maç içi ışıltı (ana betikteki shoeSparkle): yeni modeller de koşarken ve sıçrarken kendi renginde ışıltı saçar
  if(typeof SHOE_FX === "object" && SHOE_FX) SHOES.forEach((s, i) => { if(s.fx && !s.std && !SHOE_FX[i]) SHOE_FX[i] = [s.c[0], s.c[1], "#ffffff"]; });

  /* ---------- 2) ÇİZİM ----------
     Koordinatlar ayak bileğine göredir (çağıran fx, fy'ye taşır); burun +x yönünde, zemin y ≈ +5,6. Bir birim sahada yaklaşık bir pikseldir.
     o.big: vitrin ölçeğinde ince ayrıntılar (dikiş, doku) açılır. */
  const TW = (t, p) => { const s = Math.sin(t*2.4 + p*2.1); return s > 0 ? s*s*s : 0; };   // kıvılcım: ara ara parlar
  const path = (c, pts) => { c.beginPath(); for(let i = 0; i < pts.length; i++) i ? c.lineTo(pts[i][0], pts[i][1]) : c.moveTo(pts[i][0], pts[i][1]); };
  const poly = (c, pts, fill) => { path(c, pts); c.closePath(); c.fillStyle = fill; c.fill(); };
  const line = (c, pts, col, w) => { path(c, pts); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
  const grad = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => g.addColorStop(i/(st.length - 1), s)); return g; };
  const halo = (c, x, y, r, c0, c1) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); c.fillStyle = g; c.fillRect(x - r, y - r, r*2, r*2); };
  const dot = (c, x, y, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill(); };
  const mote = (c, x, y, r, rgb, a) => { halo(c, x, y, r*2.6, `rgba(${rgb},${0.55*a})`, `rgba(${rgb},0)`); dot(c, x, y, r*0.55, `rgba(255,255,255,${0.9*a})`); };   // yumuşak parçacık
  function spark(c, x, y, r, col){   // dört kollu ışıltı
    if(r < 0.08) return; const k = r*0.2; c.fillStyle = col; c.beginPath();
    c.moveTo(x, y - r); c.lineTo(x + k, y - k); c.lineTo(x + r, y); c.lineTo(x + k, y + k); c.lineTo(x, y + r); c.lineTo(x - k, y + k); c.lineTo(x - r, y); c.lineTo(x - k, y - k); c.closePath(); c.fill(); }
  function star5(c, x, y, r, col){ c.fillStyle = col; c.beginPath(); for(let i = 0; i < 10; i++){ const a = -Math.PI/2 + i*Math.PI/5, rr = i % 2 ? r*0.44 : r; c.lineTo(x + Math.cos(a)*rr, y + Math.sin(a)*rr); } c.closePath(); c.fill(); }
  function blossom(c, x, y, r, rot, pet, mid){   // beş yapraklı çiçek
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = pet;
    for(let k = 0; k < 5; k++){ c.rotate(Math.PI*2/5); c.beginPath(); c.ellipse(0, -r*0.56, r*0.36, r*0.52, 0, 0, Math.PI*2); c.fill(); }
    c.restore(); dot(c, x, y, r*0.26, mid); }
  const glowLine = (c, pts, col, w, a) => { c.globalAlpha = a*0.4; line(c, pts, col, w*3.2); c.globalAlpha = a; line(c, pts, col, w*1.5); line(c, pts, "rgba(255,255,255,.92)", w*0.55); c.globalAlpha = 1; };
  function stone(c, x, y, r, body, table){   // kesme taş: üstte tabla, altta sivri uç
    poly(c, [[x - r, y - r*0.2], [x - r*0.55, y - r*0.78], [x + r*0.55, y - r*0.78], [x + r, y - r*0.2], [x, y + r]], body);
    poly(c, [[x - r*0.55, y - r*0.78], [x + r*0.55, y - r*0.78], [x + r*0.32, y - r*0.2], [x - r*0.32, y - r*0.2]], table);
    poly(c, [[x - r*0.32, y - r*0.2], [x + r*0.32, y - r*0.2], [x, y + r]], "rgba(255,255,255,.5)");
    poly(c, [[x + r*0.32, y - r*0.2], [x + r, y - r*0.2], [x, y + r]], "rgba(0,0,0,.14)"); }
  const GOLD = c => grad(c, 0, -6, 0, 2.4, ["#fff3b8", "#ffc83d", "#b8801a"]);
  // gövde parçaları
  /* 13 Ara 2026 AYAKKABI TÜRLERİ: TP = çizilen ayakkabının türü (oyuncu.js SHOE_TIP). d: bilek yüksekliği farkı (+ aşağı), ds: taban kalınlığı farkı. */
  let TP = null;
  const upper = c => { const d = TP ? TP.d : 0; c.beginPath(); c.moveTo(-7.2, 1.8); c.bezierCurveTo(-7.9, -3, -6.7, -7.4 + d*.5, -6.5, -10.3 + d); c.quadraticCurveTo(-6.4, -11.8 + d, -5.3, -11.7 + d); c.quadraticCurveTo(-4.3, -11.6 + d, -4.1, -10.5 + d);
    c.quadraticCurveTo(-1.4, -9.3 + d, 1.3, -10.7 + d); c.lineTo(2.9, -11.1 + d); c.quadraticCurveTo(4.3, -10.4 + d, 4.1, -8.9 + d*.6);
    c.bezierCurveTo(5.4, -5.3 + d*.2, 9.4, -3.7, 13.2, -2.5); c.bezierCurveTo(16.2, -1.6, 17.5, 0.1, 16.7, 1.8); c.closePath(); };
  const mids = c => { const e = TP ? TP.ds : 0; c.beginPath(); c.moveTo(-7.9, 1.1); c.lineTo(16.9, 1.1); c.quadraticCurveTo(18, 2.5 + e*.5, 16.6, 4.2 + e); c.lineTo(-7.2, 4.4 + e); c.quadraticCurveTo(-8.7, 2.9 + e*.5, -7.9, 1.1); c.closePath(); };
  const outs = c => { const e = TP ? TP.ds : 0; c.beginPath(); c.moveTo(-7.6, 3.9 + e); c.lineTo(17, 3.8 + e); c.quadraticCurveTo(17.1, 5.3 + e, 15.8, 5.5 + e); c.lineTo(-6.6, 5.6 + e); c.quadraticCurveTo(-7.8, 5.3 + e, -7.6, 3.9 + e); c.closePath(); };
  const heelP = c => { c.beginPath(); c.moveTo(-9, -5.6); c.quadraticCurveTo(-3.4, -5.4, -2.6, 2.4); c.lineTo(-9, 2.4); c.closePath(); };
  const toeP = c => { c.beginPath(); c.moveTo(11.3, -4.4); c.quadraticCurveTo(10.1, -0.8, 11.5, 2.4); c.lineTo(18.6, 2.4); c.lineTo(18.6, -4.4); c.closePath(); };
  const LACES = [[4.68, -7.69], [5.92, -6.16], [7.71, -4.8], [9.59, -3.83]];   // bağcıkların boğaz kenarındaki uçları

  const STARS = [[-5, -7.4], [-3.2, -1.2], [-0.6, -6.2], [1.8, -0.4], [3.4, -8.8], [6.8, -1.2], [8.4, -3.7], [11.6, -0.3], [13.6, -1.5], [-5.6, 0.6], [1.4, -3.4], [10, -2.2]];
  const STUDS = [[-5.8, -8.6], [-3.4, -8.9], [-1.2, -8.1], [1, -8.8], [5.9, -4.3], [8.2, -3.1], [10.6, -2.3], [13, -1.4], [15, -0.2]];
  function orbit(c, t, li, front){   // Galaksi: ayakkabının çevresinde dönen kuyruklu yıldız (arka yarı sayanın arkasında kalır)
    for(let k = 4; k >= 0; k--){ const a = t*2.6 + li*Math.PI - k*0.17; if((Math.sin(a) >= 0) !== front) continue;
      const ox = Math.cos(a)*14.5, oy = Math.sin(a)*4.4, x = 4.5 + ox*0.976 + oy*0.218, y = -3 - ox*0.218 + oy*0.976;
      if(k) mote(c, x, y, 0.62 - k*0.09, "190,160,255", 0.85 - k*0.17); else { halo(c, x, y, 2.6, "rgba(255,255,255,.55)", "rgba(160,120,255,0)"); spark(c, x, y, 1.5, "#ffffff"); } } }
  function feather(c, len, w, cols, big){   // +x yönünde uzanan tek tüy: yuvarlak uçlu damla
    c.beginPath(); c.moveTo(0, -0.3); c.bezierCurveTo(len*0.3, -w, len*0.82, -w*0.95, len, 0); c.bezierCurveTo(len*0.84, w*0.62, len*0.32, w*0.55, 0, 0.6); c.closePath();
    c.fillStyle = grad(c, 0, 0, len, 0, cols); c.fill(); c.strokeStyle = "rgba(140,90,5,.75)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke();
    if(big) line(c, [[0.8, 0.1], [len*0.92, 0]], "rgba(150,100,10,.5)", 0.14); }
  function wing(c, t, li, air, big){   // Altın Kanat: topuktan geriye açılan iki katlı kanat; havadayken çırpar
    const flap = air > 4 ? Math.sin(t*17 + li*0.6)*0.36 - 0.06 : Math.sin(t*2.1 + li*0.9)*0.06, rad = Math.PI/180;
    c.save(); c.translate(-5.2, -6.2); c.rotate(flap);
    [[53, 14.4, 1.75], [41, 13.8, 1.8], [29, 12.4, 1.8], [17, 10.4, 1.7], [5, 8, 1.55]].forEach(([deg, len, w]) => { c.save(); c.rotate(Math.PI + deg*rad); feather(c, len, w, ["#fff6d6", "#ffd96b", "#f0a81f"], big); c.restore(); });
    [[48, 7.6, 1.5], [35, 7.1, 1.5], [22, 6.3, 1.45], [9, 5.2, 1.35]].forEach(([deg, len, w]) => { c.save(); c.rotate(Math.PI + deg*rad); feather(c, len, w, ["#ffffff", "#fff3c4", "#ffe08a"], big); c.restore(); });
    c.fillStyle = grad(c, -3.2, -3, 0.8, 1, ["#ffffff", "#ffd96b"]); c.beginPath(); c.ellipse(-1.3, -1.1, 2.5, 1.6, 0.6, 0, Math.PI*2); c.fill();   // omuz
    c.strokeStyle = "rgba(140,90,5,.65)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke();
    c.restore(); }

  const FX = {
    yakut: { shd:"70,0,20", lin:"rgba(255,216,107,.8)", stitch:"rgba(255,224,138,.7)", gl:"#ff3d6a", tr:["#ffd0da", "#e0113a"], out:"#8a5a12", lace:"#ffd86b", heel:GOLD, toe:"rgba(255,255,255,.16)",
      up: c => grad(c, 0, -11, 0, 2, ["#ff7d98", "#e0113a", "#8a0020"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff3b8", "#e0a92e"]),
      pat(c, t, li, big){   // kesme taş yüzeyleri ve üstünden geçen ışık
        const A = [[-8, -12.5], [-0.5, -4.6], [-8, 2.4]], B = [[-0.5, -4.6], [7.5, -3.8], [3, 2.4], [-3.5, 2.4]], C = [[7.5, -3.8], [13.5, -2.4], [10.5, 2.4], [3, 2.4]], D = [[-0.5, -4.6], [5, -12.5], [7.5, -3.8]], E = [[13.5, -2.4], [18, 2.4], [10.5, 2.4]];
        poly(c, A, "rgba(255,255,255,.14)"); poly(c, B, "rgba(255,255,255,.3)"); poly(c, C, "rgba(90,0,20,.3)"); poly(c, D, "rgba(255,255,255,.2)"); poly(c, E, "rgba(255,255,255,.16)");
        [A, B, C, D, E].forEach(p => { path(c, p); c.closePath(); c.strokeStyle = "rgba(255,205,215,.8)"; c.lineWidth = big ? 0.2 : 0.32; c.stroke(); });
        const x0 = -20 + ((t*0.45 + li*0.35) % 2)*22; poly(c, [[x0, 2.6], [x0 + 2, 2.6], [x0 + 10.8, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.3)"); },
      midFx(c){ c.fillStyle = "#e0113a"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      emb(c){ dot(c, 4.5, -2.2, 2.75, "#b8801a"); dot(c, 4.5, -2.2, 2.4, "#ffe08a"); stone(c, 4.5, -2, 1.95, "#e0113a", "#ffb3c2"); },   // altın yuvada yakut
      front(c, t, li){ [[-3.5, -8.2, 0], [9.5, -4.6, 1.3], [14.6, -0.6, 2.6], [2.4, -2, 3.7]].forEach(([x, y, p]) => spark(c, x, y, 2.6*TW(t, p + li), "#fff0f3")); } },

    buz: { shd:"20,80,170", lin:"rgba(34,112,214,.55)", gl:"#8fe0ff", tr:["#ffffff", "#58b8ff"], out:"#2f7fd0", lace:"#ffffff", heel:"rgba(34,112,214,.78)", toe:"rgba(255,255,255,.62)",
      up: c => grad(c, 0, -11, 0, 2, ["#f6fdff", "#a9e2ff", "#4aa8f0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#bfeaff"]),
      pat(c, t, li, big){   // kırağı damarları
        const w = big ? 0.26 : 0.42, col = "rgba(255,255,255,.9)";
        [[[-2.2, 0.8], [0.2, -1.6], [3.2, -1.2], [5.6, -3.2]], [[0.2, -1.6], [-0.6, -4.4], [1.2, -6.4]], [[3.2, -1.2], [4.2, 1]], [[6.8, 1.2], [8.6, -1], [10.8, -1]], [[8.6, -1], [8.2, -2.6]], [[-0.6, -4.4], [-2.6, -5.2]]].forEach(p => line(c, p, col, w));
        if(big) [[-1.4, -7.4], [2.4, -3.2], [6.4, -0.4], [9.6, -2.4], [0.8, 0.6], [-1.8, -2.6]].forEach(([x, y], i) => spark(c, x, y, 0.55 + (i % 2)*0.25, "rgba(255,255,255,.95)")); },
      midFx(c){ [[[-3, 1.1], [-2.1, 2.7], [-3.1, 4.4]], [[5.6, 1.1], [6.7, 2.5], [5.9, 4.4]], [[12.4, 1.1], [13.1, 3], [12.5, 4.4]]].forEach(p => line(c, p, "rgba(70,160,235,.75)", 0.3)); },
      back(c, t, li, air, big){   // topukta buz kristalleri
        [[[-6.3, -9.4], [-9.7, -14], [-5.3, -11.1]], [[-6.7, -8], [-12, -9.7], [-7.1, -5.2]], [[-7.3, -4.6], [-11.6, -3.5], [-7.5, -1.6]]].forEach((p, i) => {
          poly(c, p, grad(c, p[0][0], p[0][1], p[1][0], p[1][1], ["#7fcfff", "#f4fdff"]));
          line(c, [p[1], [(p[0][0] + p[2][0])/2, (p[0][1] + p[2][1])/2]], "rgba(255,255,255,.85)", big ? 0.2 : 0.3);
          spark(c, p[1][0], p[1][1], 1.9*TW(t, i*1.9 + li), "#ffffff"); }); },
      emb(c, t, big){ c.strokeStyle = "#ffffff"; c.lineWidth = big ? 0.34 : 0.5; c.beginPath();
        for(let k = 0; k < 3; k++){ const a = k*Math.PI/3 + Math.PI/6, dx = Math.cos(a)*2.2, dy = Math.sin(a)*2.2; c.moveTo(4.5 - dx, -2.1 - dy); c.lineTo(4.5 + dx, -2.1 + dy);
          if(big) [-1, 1].forEach(s => { const bx = 4.5 + dx*0.62*s, by = -2.1 + dy*0.62*s; [-0.9, 0.9].forEach(q => { c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + q)*0.7*s, by + Math.sin(a + q)*0.7*s); }); }); }
        c.stroke(); },
      front(c, t, li){   // süzülen kar taneleri
        for(let k = 0; k < 3; k++){ const q = (t*0.34 + k/3 + li*0.17) % 1, x = -8 + ((k*9.7 + li*4.3) % 24) + Math.sin(t*1.5 + k*2)*1.5, y = -15 + q*19;
          mote(c, x, y, 0.6, "215,242,255", Math.sin(q*Math.PI)); } } },

    lav: { hl:0.2, stitch:"rgba(255,150,50,.55)", gl:"#ff5a1f", tr:["#ffe066", "#ff3d00"], out:"#170a08", lace:"#ff9a1f", midGlow:1, heel:"rgba(0,0,0,.3)",
      up: c => grad(c, 0, -11, 0, 2, ["#36221d", "#1a0d0b", "#0e0605"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe066", "#ff8a1f", "#ff3d00"]),
      pat(c, t, li){   // obsidyen çatlakları: içinden kor görünür, nefes alır gibi parlar
        c.fillStyle = grad(c, 0, -4.5, 0, 2.2, ["rgba(255,80,20,0)", "rgba(255,80,20,.55)"]); c.fillRect(-9, -4.5, 28, 7);
        const P = [[[-6.8, -7.5], [-4, -5.6], [-4.6, -2.8], [-1.6, -0.6], [-2.2, 2.2]], [[0.8, -10.8], [2.6, -7.4], [1.6, -5], [5, -3.2], [5.6, -0.8], [8.6, 2.2]], [[5, -3.2], [8, -3.5]],
          [[9.6, -3.6], [11.6, -2.2], [11.2, -0.4], [14.4, 0.4], [15.6, 2.2]], [[-4.6, -2.8], [-7.6, -2]], [[1.6, -5], [-0.8, -4.4]]];
        c.globalAlpha = 0.68 + 0.32*Math.sin(t*3 + li*1.7); P.forEach(p => line(c, p, "#ff4a12", 1.1)); c.globalAlpha = 1; P.forEach(p => line(c, p, "#ffd23d", 0.42)); },
      midFx(c, t, li){ for(let k = 0; k < 3; k++){ const x = -8 + ((t*5 + k*9 + li*4) % 27); c.fillStyle = "rgba(255,250,190,.85)"; c.beginPath(); c.ellipse(x, 2.3 + (k % 2)*0.9, 1.7, 0.5, 0, 0, Math.PI*2); c.fill(); } },
      emb(c){ c.fillStyle = grad(c, 0, -5, 0, 0.4, ["#ff3d00", "#ff9a1f"]); c.beginPath(); c.moveTo(4.5, -5); c.bezierCurveTo(6.9, -3, 6.9, -0.9, 5.4, 0); c.bezierCurveTo(4.2, 0.6, 2.5, -0.2, 2.7, -1.8);
        c.bezierCurveTo(2.8, -2.6, 3.5, -2.9, 3.5, -3.7); c.bezierCurveTo(4.1, -3.3, 4.3, -4.1, 4.5, -5); c.closePath(); c.fill();
        c.fillStyle = "#ffe066"; c.beginPath(); c.ellipse(4.6, -1.3, 0.95, 1.35, 0, 0, Math.PI*2); c.fill(); },
      front(c, t, li){   // yükselen korlar
        for(let k = 0; k < 3; k++){ const q = (t*0.6 + k/3 + li*0.21) % 1, x = -5 + ((k*8.3 + li*3.1) % 20) + Math.sin(t*2 + k*2)*1.2;
          mote(c, x, -3 - q*14, 0.7*(1 - q) + 0.3, `255,${Math.round(190 - q*110)},50`, 1 - q); } } },

    galaksi: { hl:0.3, lin:"rgba(143,243,255,.4)", gl:"#a06bff", tr:["#ff5ad6", "#5b2bd6"], out:"#1c0e52", lace:"#8ff3ff", heel:"rgba(6,4,40,.5)",
      up: c => grad(c, -7, -11, 17, 2, ["#0b0a33", "#35209a", "#9a3bd6", "#ff5ad6"]),
      mid: c => grad(c, -8, 0, 17, 0, ["#ffffff", "#d6c8ff", "#ffffff"]),
      pat(c, t, li, big){   // bulutsu ve göz kırpan yıldızlar
        halo(c, 0.5, -3.5, 5.6, "rgba(90,225,255,.6)", "rgba(90,225,255,0)"); halo(c, 10.5, -0.6, 4.6, "rgba(255,180,240,.55)", "rgba(255,180,240,0)");
        STARS.forEach(([x, y], i) => { const a = 0.4 + 0.6*Math.abs(Math.sin(t*1.7 + i*1.9 + li));
          if(big && i % 4 === 0) spark(c, x, y, 0.95*a + 0.25, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.3 : 0.44)*(big ? 1 : 1.25), `rgba(255,255,255,${a})`); }); },
      midFx(c, t, li){ c.fillStyle = "#8ff3ff"; c.beginPath(); c.roundRect(-5.9, 2, 5.2, 1.5, 0.7); c.fill(); c.fillStyle = "rgba(160,107,255,.8)"; c.fillRect(0.5, 2.5, 16, 0.5); },
      back(c, t, li){ orbit(c, t, li, false); },
      emb(c){ star5(c, 4.5, -2.1, 2.3, "#fff3b0"); star5(c, 4.5, -2.1, 1.1, "#ffffff"); },
      front(c, t, li){ orbit(c, t, li, true); } },

    prizma: { shd:"50,0,110", lin:"rgba(255,255,255,.4)", gl:(t, li) => `hsl(${Math.round(t*70 + li*50) % 360},100%,70%)`, tr:["#ff4d6a", "#ffd23d", "#2ee59d", "#58b8ff", "#b678ff"], out:"#dfe5f2", lace:"#ffffff", heel:"rgba(255,255,255,.3)", toe:"rgba(255,255,255,.28)",
      up(c, t, li){ const h = t*70 + li*50, g = c.createLinearGradient(-8, -10, 17, 3); for(let i = 0; i < 6; i++) g.addColorStop(i/5, `hsl(${Math.round(h + i*52) % 360},92%,${i % 2 ? 66 : 58}%)`); return g; },
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#e6eaf6"]),
      pat(c, t, li, big){   // folyo dokusu ve üstünden geçen ışık
        if(big){ c.strokeStyle = "rgba(255,255,255,.17)"; c.lineWidth = 0.16; c.beginPath(); for(let x = -22; x < 20; x += 1.1){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.5); } c.stroke(); }
        const x0 = -18 + ((t*0.5 + li*0.3) % 1.7)*24;
        poly(c, [[x0, 2.6], [x0 + 2.8, 2.6], [x0 + 11.6, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.5)"); poly(c, [[x0 - 3.4, 2.6], [x0 - 2.4, 2.6], [x0 + 6.4, -12.6], [x0 + 5.4, -12.6]], "rgba(255,255,255,.36)"); },
      midFx(c, t, li){ const h = t*70 + li*50, g = c.createLinearGradient(-8, 0, 17, 0); for(let i = 0; i < 6; i++) g.addColorStop(i/5, `hsl(${Math.round(h + 180 + i*60) % 360},95%,62%)`); c.fillStyle = g; c.fillRect(-8.5, 2.6, 27, 0.75); },
      emb(c, t, big){   // yanardöner altıgen taş: her yüzü ayrı renk
        const P = []; for(let i = 0; i < 6; i++){ const a = -Math.PI/2 + i*Math.PI/3; P.push([4.5 + Math.cos(a)*2.4, -2.1 + Math.sin(a)*2.4]); }
        for(let i = 0; i < 6; i++) poly(c, [[4.5, -2.1], P[i], P[(i + 1) % 6]], `hsl(${Math.round(t*70 + i*60) % 360},95%,${i % 2 ? 78 : 66}%)`);
        path(c, P); c.closePath(); c.strokeStyle = "#ffffff"; c.lineWidth = big ? 0.32 : 0.5; c.stroke(); dot(c, 4.5, -2.1, 0.7, "rgba(255,255,255,.9)"); },
      front(c, t, li){ [[-3, -7.6, 0.4], [12.6, -1.6, 2.2]].forEach(([x, y, p], i) => spark(c, x, y, 2.5*TW(t, p + li), `hsl(${Math.round(t*70 + i*140) % 360},100%,88%)`)); } },

    ejder: { hl:0.3, stitch:"rgba(255,224,138,.6)", gl:"#2ee59d", tr:["#c9ffd9", "#19b06a"], out:"#06301f", lace:"#ffd86b", heel:"rgba(2,48,30,.62)",
      up: c => grad(c, 0, -11, 0, 2, ["#25cf7e", "#0f8a55", "#064a31"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe9a6", "#c8901e"]),
      pat(c, t, li, big){   // pullar ve altın karın
        c.lineWidth = big ? 0.26 : 0.4;
        for(let r = 0; r < 6; r++) for(let x = -8 + (r % 2)*1.3; x < 18; x += 2.6){ const y = -10.4 + r*2.1;
          c.strokeStyle = "rgba(2,40,24,.62)"; c.beginPath(); c.arc(x, y, 1.3, 0.2, Math.PI - 0.2); c.stroke();
          if(big){ c.strokeStyle = "rgba(190,255,205,.3)"; c.beginPath(); c.arc(x, y + 0.42, 1.3, 0.6, Math.PI - 0.6); c.stroke(); } }
        c.fillStyle = grad(c, 0, -0.8, 0, 2.2, ["#fff0b0", "#d8a52e"]); c.beginPath(); c.moveTo(-2.6, 2.4); c.quadraticCurveTo(6, -1.3, 17.2, 0.7); c.lineTo(17.2, 2.4); c.closePath(); c.fill();
        c.strokeStyle = "rgba(110,70,0,.5)"; c.lineWidth = big ? 0.2 : 0.3; c.beginPath(); for(let x = -0.6; x < 16; x += 1.7){ c.moveTo(x, 2.4); c.lineTo(x + 0.5, -0.9); } c.stroke(); },
      midFx(c){ c.strokeStyle = "rgba(110,70,0,.55)"; c.lineWidth = 0.3; c.beginPath(); for(let x = -6; x < 17; x += 2.3){ c.moveTo(x, 4.6); c.lineTo(x + 0.9, 3); } c.stroke(); },
      back(c, t, li, air, big){   // sırt dikenleri ve burun pençesi
        [[[-5.6, -11], [-9.6, -13.4], [-6.6, -8.9]], [[-6.6, -8.4], [-11, -9.4], [-7.1, -6]], [[-7.1, -5.4], [-11.2, -5.5], [-7.5, -3]], [[-7.5, -2.4], [-10.6, -1.8], [-7.5, -0.2]]].forEach(p => {
          poly(c, p, grad(c, p[0][0], p[0][1], p[1][0], p[1][1], ["#b8801a", "#fff0b0"])); path(c, p); c.closePath(); c.strokeStyle = "rgba(90,55,0,.6)"; c.lineWidth = big ? 0.18 : 0.26; c.stroke(); });
        poly(c, [[15.4, -1.6], [19.8, 1], [16.2, 1.7]], "#fff3cf"); line(c, [[15.4, -1.6], [19.8, 1]], "rgba(150,100,10,.7)", big ? 0.2 : 0.3); },
      emb(c, t){ const bl = ((t + 1.3) % 4.2) < 0.16 ? 0.12 : 1;   // göz: ara ara kırpar
        halo(c, 4.5, -2.2, 3.4, "rgba(255,210,61,.45)", "rgba(255,210,61,0)");
        c.fillStyle = grad(c, 0, -3.6, 0, -0.8, ["#fff3a0", "#ff9a1f"]); c.beginPath(); c.ellipse(4.5, -2.2, 2.3, 1.4*bl, 0, 0, Math.PI*2); c.fill(); c.strokeStyle = "rgba(20,30,10,.7)"; c.lineWidth = 0.3; c.stroke();
        c.fillStyle = "#160a00"; c.beginPath(); c.ellipse(4.5, -2.2, 0.45, 1.25*bl, 0, 0, Math.PI*2); c.fill(); if(bl > 0.5) dot(c, 3.8, -2.8, 0.33, "#ffffff"); },
      front(c, t, li){   // dikenlerden yükselen yeşil alev
        for(let k = 0; k < 2; k++){ const q = (t*0.55 + k/2 + li*0.3) % 1; mote(c, -9.4 - q*4 + Math.sin(t*3 + k*2)*0.8, -6 - q*9, 0.8*(1 - q) + 0.3, "120,255,170", 1 - q); } } },

    kanat: { shd:"130,90,10", lin:"rgba(205,150,35,.75)", gl:"#ffd86b", tr:["#ffffff", "#ffc83d"], out:"#b8861a", lace:"#ffc83d", heel:GOLD, toe:GOLD,
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#f7f1e1", "#e2d4b0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#f1ead6"]),
      pat(c, t, li, big){   // altın biye ve tüy işlemesi
        c.strokeStyle = "#e0a92e"; c.lineWidth = big ? 0.4 : 0.6; c.beginPath(); c.moveTo(-2.4, -4.8); c.bezierCurveTo(1.6, -2.6, 6.6, -1.4, 11.4, -1.3); c.stroke();
        if(big){ c.strokeStyle = "rgba(200,145,30,.6)"; c.lineWidth = 0.2; [[-1.6, -0.4, 2.6], [1.4, 0.4, 2.2], [7.6, 0.6, 2]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y + r, r, -2.2, -0.9); c.stroke(); }); } },
      midFx(c){ c.fillStyle = "#e0a92e"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      back(c, t, li, air, big){ wing(c, t, li, air, big); },
      emb(c, t, big){ c.save(); c.translate(4.4, -1.9); c.rotate(-0.72);   // altın tüy
        c.beginPath(); c.moveTo(-2.4, 0); c.quadraticCurveTo(0, -1.5, 2.6, 0); c.quadraticCurveTo(0, 1.5, -2.4, 0); c.closePath(); c.fillStyle = grad(c, -2.4, 0, 2.6, 0, ["#ffe9a6", "#d8961e"]); c.fill();
        line(c, [[-2.9, 0], [2.4, 0]], "rgba(130,85,5,.8)", big ? 0.2 : 0.3); c.restore(); },
      front(c, t, li){ [[10.2, -3.8, 0.7], [-1.8, -6.6, 2.4]].forEach(([x, y, p]) => spark(c, x, y, 2.4*TW(t, p + li), "#fffbe6")); } },

    kraliyet: { gl:"#c77dff", tr:["#ffd86b", "#7b2cbf"], out:"#240a44", lace:"#ffd86b", heel:GOLD, toe:GOLD, fur:1, stitch:"rgba(120,70,0,.7)",
      up: c => grad(c, 0, -11, 0, 2, ["#8f3ade", "#5a189a", "#370a63"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffe9a6", "#d8a52e"]),
      pat(c, t, li, big){   // kapitone kadife: çapraz altın iplik
        c.strokeStyle = "rgba(255,216,107,.36)"; c.lineWidth = big ? 0.2 : 0.3; c.beginPath();
        for(let x = -24; x < 22; x += 2.6){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.5); c.moveTo(x + 14, 2.4); c.lineTo(x + 5, -12.5); } c.stroke(); },
      midFx(c){ c.fillStyle = "#7b2cbf"; c.fillRect(-8.5, 2.7, 27, 0.6); },
      emb(c, t, big){   // taç
        path(c, [[2.3, -0.7], [2, -3.7], [3.5, -2.3], [4.5, -4.6], [5.5, -2.3], [7, -3.7], [6.7, -0.7]]); c.closePath(); c.fillStyle = grad(c, 0, -4.6, 0, -0.7, ["#fff3b8", "#ffb81f"]); c.fill();
        c.strokeStyle = "rgba(110,65,0,.85)"; c.lineWidth = big ? 0.22 : 0.32; c.stroke();
        dot(c, 4.5, -1.5, 0.48, "#ff3d5a"); if(big){ dot(c, 3.1, -1.4, 0.3, "#58b8ff"); dot(c, 5.9, -1.4, 0.3, "#58b8ff"); [[2, -3.7], [4.5, -4.6], [7, -3.7]].forEach(([x, y]) => dot(c, x, y, 0.34, "#ffffff")); } },
      front(c, t, li, air, big){   // kakım kürkü yaka, topukta yakut
        const fy = x => -10.5 + 0.95*Math.max(0, 1 - Math.abs(x + 1.4)/3), band = (dy, col, w) => { c.beginPath(); for(let x = -6.5; x <= 3; x += 0.5) c.lineTo(x, fy(x) + dy); c.strokeStyle = col; c.lineWidth = w; c.stroke(); };
        band(0.5, "rgba(40,10,70,.3)", 2.3); band(0, "#fbf6ea", 2.3);
        for(let i = 0; i <= 12; i++){ const x = -6.5 + i*0.79; dot(c, x, fy(x) - 0.75 - (i % 2)*0.2, 0.62, "#ffffff"); dot(c, x + 0.3, fy(x) + 0.85, 0.5, "#f1e8d6"); }   // tüy kabarıklığı
        [-5.2, -2.6, -0.2, 2.1].forEach((x, i) => { c.fillStyle = "#1c1024"; c.beginPath(); c.ellipse(x, fy(x) + 0.1 + (i % 2)*0.25, 0.17, 0.42, 0.35, 0, Math.PI*2); c.fill(); });   // kakım benekleri
        stone(c, -4.9, -2.1, 1.55, "#ff3d5a", "#ffc2cc"); spark(c, -4.9, -2.9, 2.3*TW(t, 0.9 + li), "#ffffff"); spark(c, 13.8, -1.6, 2.1*TW(t, 2.6 + li), "#fffbe6"); } },

    karaelmas: { hl:0.28, gl:"#bff6ff", tr:["#ffffff", "#8ff3ff", "#b678ff"], out:"#bff6ff", lace:"#e6edf7", midGlow:1, toe:"rgba(255,255,255,.08)", stitch:"rgba(191,246,255,.6)",
      up: c => grad(c, 0, -11, 0, 2, ["#30303f", "#16161f", "#08080c"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#a9b7cc"]),
      pat(c, t, li, big){   // kesme siyah taş yüzeyleri
        const A = [[-8, -12.5], [-1, -5], [-8, 2.4]], B = [[-1, -5], [7, -4.2], [2.5, 2.4], [-3.4, 2.4]], C = [[7, -4.2], [13.2, -2.4], [10, 2.4], [2.5, 2.4]], D = [[-1, -5], [5, -12.5], [7, -4.2]], E = [[13.2, -2.4], [18, 2.4], [10, 2.4]];
        poly(c, A, "rgba(255,255,255,.07)"); poly(c, B, "rgba(255,255,255,.15)"); poly(c, C, "rgba(255,255,255,.05)"); poly(c, D, "rgba(255,255,255,.1)"); poly(c, E, "rgba(255,255,255,.12)");
        [A, B, C, D, E].forEach(p => { path(c, p); c.closePath(); c.strokeStyle = "rgba(190,240,255,.42)"; c.lineWidth = big ? 0.18 : 0.28; c.stroke(); });
        const x0 = -20 + ((t*0.4 + li*0.35) % 2.2)*22; poly(c, [[x0, 2.6], [x0 + 1.6, 2.6], [x0 + 10.4, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,255,.2)"); },
      midFx(c, t, li){ c.fillStyle = "#8ff3ff"; c.fillRect(-8.5, 2.45, 27, 0.75); const x = -9 + ((t*9 + li*7) % 32); halo(c, x, 2.8, 3, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); },
      back(c, t, li, air, big){   // pırlanta ışığı
        halo(c, 4.5, -3, 15.5, `rgba(170,238,255,${0.2 + 0.1*Math.sin(t*2.2 + li)})`, "rgba(170,238,255,0)");
        if(big){ c.save(); c.translate(4.5, -3); c.rotate(t*0.25); c.fillStyle = "rgba(255,255,255,.07)"; for(let k = 0; k < 6; k++){ c.rotate(Math.PI/3); c.beginPath(); c.moveTo(0, 0); c.lineTo(19, -1.5); c.lineTo(19, 1.5); c.closePath(); c.fill(); } c.restore(); } },
      emb(c){ stone(c, 4.5, -2.1, 2.3, "#8ff3ff", "#ffffff"); },
      front(c, t, li, air, big){   // topukta iri taş, sayada pırlanta dizisi, havada elmas tozu
        stone(c, -5, -3, 1.75, "#bff6ff", "#ffffff");
        STUDS.forEach(([x, y], i) => { dot(c, x, y, big ? 0.34 : 0.42, "#eafcff"); spark(c, x, y, 2.5*TW(t*1.15, i*1.7 + li*2), i % 3 ? "#ffffff" : `hsl(${(i*70 + Math.round(t*40)) % 360},100%,86%)`); });
        spark(c, -5, -3.6, 3*TW(t, 4.1 + li), "#ffffff");
        for(let k = 0; k < 3; k++){ const q = (t*0.3 + k/3 + li*0.2) % 1; mote(c, -6 + ((k*9.1 + li*5) % 22), -4 - q*12, 0.45, "190,245,255", Math.sin(q*Math.PI)); } } },

    okyanus: { shd:"0,60,90", lin:"rgba(10,90,130,.55)", gl:"#5fe0e6", tr:["#e0fffb", "#1fa7d6"], out:"#0c5c86", lace:"#ffffff", heel:"rgba(8,84,140,.8)", toe:"rgba(255,255,255,.55)",
      up: c => grad(c, 0, -11, 0, 2, ["#9af7ea", "#2bb7d9", "#0d6fb0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#c8f4f0"]),
      pat(c, t, li, big){   // sayada yürüyen dalgalar, köpük noktaları
        for(let r = 0; r < 5; r++){ c.beginPath(); for(let x = -9; x <= 19; x += 0.8){ const y = -9.6 + r*2.7 + Math.sin(x*0.78 + t*2 + r*1.3 + li)*0.72; x === -9 ? c.moveTo(x, y) : c.lineTo(x, y); }
          c.strokeStyle = `rgba(255,255,255,${0.9 - r*0.13})`; c.lineWidth = big ? 0.26 : 0.42; c.stroke(); }
        [[-3, -6.4], [2.2, -3.2], [7, -0.4], [11, -2], [-1, 1], [14, 0.6]].forEach(([x, y], i) => dot(c, x + Math.sin(t*1.4 + i)*0.4, y, big ? 0.24 : 0.32, "rgba(255,255,255,.9)")); },
      midFx(c, t, li){ c.beginPath(); for(let x = -8.5; x <= 18; x += 0.8){ const y = 2.9 + Math.sin(x*1.1 + t*3 + li)*0.36; x === -8.5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.strokeStyle = "#2bb7d9"; c.lineWidth = 0.5; c.stroke(); },
      emb(c, t, big){ dot(c, 4.5, -2.1, 2.5, "#0d6fb0"); dot(c, 4.5, -2.1, 2.15, "#ffffff");
        c.strokeStyle = "#1f8fd6"; c.lineWidth = big ? 0.5 : 0.62; c.beginPath(); c.moveTo(2.8, -1.5); c.quadraticCurveTo(3.7, -3.6, 4.7, -2); c.quadraticCurveTo(5.4, -0.9, 6.2, -2.3); c.stroke(); },
      front(c, t, li){   // yükselen kabarcıklar
        for(let k = 0; k < 4; k++){ const q = (t*0.4 + k/4 + li*0.2) % 1, x = -6 + ((k*7.3 + li*4) % 22) + Math.sin(t*2 + k)*0.8, y = 3 - q*17, a = Math.sin(q*Math.PI);
          c.strokeStyle = `rgba(255,255,255,${0.85*a})`; c.lineWidth = 0.3; c.beginPath(); c.arc(x, y, 0.55 + (k % 2)*0.35, 0, Math.PI*2); c.stroke(); dot(c, x - 0.2, y - 0.2, 0.16, `rgba(255,255,255,${a})`); } } },

    simsek: { shd:"0,0,30", lin:"rgba(255,232,74,.6)", gl:(t, li) => Math.sin(t*9 + li*3) > 0.55 ? "#ffffff" : "#ffe84a", tr:["#fff9c4", "#ffd21f"], out:"#0b0e2a", lace:"#ffe84a", heel:"#ffd21f", toe:"rgba(255,255,255,.1)", hl:0.3,
      up: c => grad(c, 0, -11, 0, 2, ["#3f4f96", "#1a2152", "#0b0e2a"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff6a8", "#ffd21f"]),
      pat(c, t, li, big){   // sayada çakan iki şimşek
        const a = 0.5 + 0.5*(Math.sin(t*11 + li*2) > 0.1 ? 1 : 0.35), w = big ? 0.3 : 0.44;
        glowLine(c, [[-3, -9.4], [0.6, -5.6], [-1.2, -4.7], [3.4, -1.2], [2, -0.7], [6.6, 2.2]], "#8fd8ff", w, a);
        glowLine(c, [[6.2, -5], [8.7, -2.8], [7.6, -2.4], [11.6, 0.8]], "#ffe84a", w*0.85, 0.5 + 0.5*(Math.sin(t*13 + li*3 + 2) > 0.2 ? 1 : 0.3)); },
      midFx(c, t, li){ c.fillStyle = "#1a2152"; c.fillRect(-8.5, 2.5, 27, 0.6); const x = -9 + ((t*14 + li*7) % 32); halo(c, x, 2.8, 3.2, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); },
      back(c, t, li, air, big){ halo(c, 4.5, -3, 14.5, `rgba(120,200,255,${0.16 + 0.1*Math.sin(t*3 + li)})`, "rgba(120,200,255,0)");
        if(TW(t*1.9, li*2 + 0.7) > 0.4) glowLine(c, [[-7, -6.4], [-9.6, -8.2], [-8.6, -9.3], [-11.6, -11.8]], "#8fd8ff", 0.3, 0.9);
        if(TW(t*1.6, li*2 + 2.9) > 0.5) glowLine(c, [[14.5, -1.5], [17.2, -3.4], [16.4, -4.4], [19, -6.4]], "#ffe84a", 0.28, 0.9); },
      emb(c){ dot(c, 4.5, -2.1, 2.6, "#ffd21f"); dot(c, 4.5, -2.1, 2.2, "#0b0e2a"); poly(c, [[5.2, -4.1], [3.3, -1.8], [4.4, -1.8], [3.8, 0], [5.8, -2.6], [4.7, -2.6]], "#ffe84a"); },
      front(c, t, li){ [[-4.6, -8.6, 0], [10, -4.4, 1.4], [15, -0.6, 2.7], [1.6, -1.6, 3.9]].forEach(([x, y, p], i) => spark(c, x, y, 2.5*TW(t*1.5, p + li), i % 2 ? "#ffffff" : "#fff3a0")); } },

    sakura: { shd:"120,20,60", lin:"rgba(190,60,110,.5)", gl:"#ffb3d1", tr:["#ffffff", "#ff8fba"], out:"#b8456f", lace:"#ffffff", heel:"rgba(214,84,138,.85)", toe:"rgba(255,255,255,.6)",
      up: c => grad(c, 0, -11, 0, 2, ["#fff5f9", "#ffc6dc", "#ff8fba"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#ffe3ee"]),
      pat(c, t, li, big){   // kiraz dalı ve çiçekler
        const w = big ? 0.42 : 0.6; line(c, [[-7.4, 0.6], [-2.4, -2.8], [3.4, -2.2], [8.6, -0.8], [13.6, -1.2]], "#7a4a3a", w); line(c, [[-2.4, -2.8], [-1, -6.2], [1.2, -7.8]], "#7a4a3a", w*0.8); line(c, [[3.4, -2.2], [5.6, 0.4]], "#7a4a3a", w*0.7);
        [[-4.6, -1.4, 1.5, 0.3], [1.2, -7.8, 1.7, 0.9], [-1.2, -5, 1.2, 0.2], [6.2, -1.6, 1.6, 1.4], [11.4, -1.2, 1.35, 0.6], [5.6, 0.7, 1.1, 0.1], [13.8, -0.4, 1, 1.1]].forEach(([x, y, r, ro]) => blossom(c, x, y, r, ro, "#ffffff", "#ff5c98"));
        if(big) [[-6, -6.4], [8.4, -3.2], [0.4, 0.8]].forEach(([x, y]) => dot(c, x, y, 0.3, "rgba(255,255,255,.85)")); },
      midFx(c){ c.fillStyle = "#ff8fba"; c.fillRect(-8.5, 2.7, 27, 0.55); },
      emb(c){ dot(c, 4.5, -2.1, 2.55, "#d6548a"); blossom(c, 4.5, -2.1, 2.3, 0.3, "#fff5f9", "#ffc83d"); },
      front(c, t, li){   // süzülen yapraklar
        for(let k = 0; k < 4; k++){ const q = (t*0.26 + k/4 + li*0.21) % 1, x = -9 + ((k*8.3 + li*5) % 26) + Math.sin(t*1.6 + k*2)*2, y = -16 + q*21, a = Math.sin(q*Math.PI);
          c.save(); c.translate(x, y); c.rotate(t*1.8 + k*1.7); c.fillStyle = `rgba(255,${170 + k*12},${205 + k*8},${0.95*a})`; c.beginPath(); c.ellipse(0, 0, 1.05, 0.55, 0, 0, Math.PI*2); c.fill(); c.restore(); } } },

    neon: { shd:"0,0,0", lin:"rgba(61,245,255,.7)", gl:(t, li) => Math.sin(t*3 + li) > 0 ? "#ff3df0" : "#3df5ff", midGlow:1, tr:["#ff3df0", "#3df5ff"], out:"#050508", lace:"#3df5ff", heel:"rgba(255,61,240,.16)", toe:"rgba(61,245,255,.13)", hl:0.22,
      up: c => grad(c, 0, -11, 0, 2, ["#2c2c3e", "#15151f", "#08080d"]),
      mid: c => grad(c, -8, 0, 17, 0, ["#ff3df0", "#b678ff", "#3df5ff"]),
      pat(c, t, li, big){   // neon tüpler: topuk çerçevesi, boğaz çizgisi, yanda üç ok
        const w = big ? 0.3 : 0.42, p = 0.72 + 0.28*Math.sin(t*4 + li), q = 0.72 + 0.28*Math.sin(t*4 + li + 2.2);
        glowLine(c, [[-7, -4.8], [-2.6, -4.8], [-1.8, 1.4]], "#ff3df0", w, p);
        glowLine(c, [[3.6, -7.6], [5.3, -4.5], [9, -2.9], [12.8, -1.7]], "#3df5ff", w, q);
        for(let k = 0; k < 3; k++){ const on = Math.floor(t*3 + li) % 3 === k ? 1 : 0.45; glowLine(c, [[0.4 + k*3.1, 0.3], [2 + k*3.1, -1.5], [0.4 + k*3.1, -3.3]], k % 2 ? "#ff3df0" : "#3df5ff", w*0.85, on); } },
      midFx(c, t, li){ const x = -9 + ((t*11 + li*7) % 32); halo(c, x, 2.8, 3.4, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); },
      back(c, t, li){ halo(c, -1, 4.6, 11, `rgba(255,61,240,${0.24 + 0.08*Math.sin(t*4 + li)})`, "rgba(255,61,240,0)"); halo(c, 11, 4.6, 11, `rgba(61,245,255,${0.24 + 0.08*Math.sin(t*4 + li + 2)})`, "rgba(61,245,255,0)"); },
      emb(c, t, big){ dot(c, 4.5, -2.1, 2.6, "#08080d"); c.lineJoin = "round"; glowLine(c, [[4.5, -4.1], [6.3, -0.9], [2.7, -0.9], [4.5, -4.1]], "#3df5ff", big ? 0.22 : 0.3, 1); dot(c, 4.5, -1.9, 0.5, "#ff3df0"); },
      front(c, t, li){ [[-5.4, -9.2, 0, "#ff9af7"], [15.4, -0.4, 1.7, "#b8fbff"], [8.6, -4.6, 3.1, "#ffffff"]].forEach(([x, y, p, col]) => spark(c, x, y, 2.4*TW(t*1.3, p + li), col)); } },

    /* sıradan desenli modeller: ışıltı ve parlama yok */
    kot: { plain:1, shd:"10,20,60", lin:"rgba(255,255,255,.5)", gl:"rgba(0,0,0,0)", tr:["#ffffff", "#3f6fb5"], out:"#1f3562", lace:"#ffffff", heel:"rgba(31,53,98,.55)", toe:"rgba(255,255,255,.9)", stitch:"rgba(255,179,71,.9)",
      up: c => grad(c, 0, -11, 0, 2, ["#7aa6de", "#3f6fb5", "#2b4f8c"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#dfe5f2"]),
      pat(c, t, li, big){   // kot dokusu, turuncu dikiş, perçinler
        c.strokeStyle = "rgba(255,255,255,.13)"; c.lineWidth = big ? 0.16 : 0.26; c.beginPath(); for(let x = -24; x < 20; x += big ? 0.8 : 1.3){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.6); } c.stroke();
        c.setLineDash(big ? [0.6, 0.45] : [0.9, 0.7]); c.strokeStyle = "#ffb347"; c.lineWidth = big ? 0.24 : 0.36;
        c.beginPath(); c.moveTo(-7.2, -5.2); c.quadraticCurveTo(-3, -5, -2.2, 1.7); c.moveTo(3.4, -8.1); c.bezierCurveTo(4.8, -4.4, 8.8, -2.9, 12.6, -1.7); c.moveTo(-1.2, 0.9); c.lineTo(9.6, 0.9); c.stroke(); c.setLineDash([]);
        [[-4.6, -6.4], [1.2, -0.6]].forEach(([x, y]) => { dot(c, x, y, 0.5, "#c9793a"); dot(c, x - 0.12, y - 0.12, 0.2, "#ffd9a8"); }); },
      emb(c){ c.fillStyle = "#c9793a"; c.beginPath(); c.roundRect(3, -3.3, 3.1, 2.3, 0.3); c.fill(); c.fillStyle = "#ffe2bd"; c.fillRect(3.5, -2.5, 2.1, 0.3); c.fillRect(3.5, -1.9, 1.4, 0.3); } },

    kamuflaj: { plain:1, shd:"20,30,0", lin:"rgba(0,0,0,.3)", gl:"rgba(0,0,0,0)", tr:["#b5a878", "#5d6b3f"], out:"#3a3324", lace:"#f1ead6", heel:"rgba(47,58,31,.8)", toe:"rgba(0,0,0,.12)", hl:0.3,
      up: c => grad(c, 0, -11, 0, 2, ["#8b9a66", "#5d6b3f", "#46522e"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#f1ead6", "#cfc5a5"]),
      pat(c){   // kamuflaj lekeleri
        [[-4, -7.4, 2.7, 1.5, 0.4, "#2f3a1f"], [2.2, -3.2, 3.1, 1.6, -0.3, "#2f3a1f"], [9.4, -1.4, 2.7, 1.2, 0.2, "#2f3a1f"], [-5.4, 0.4, 2.4, 1.3, 0.1, "#2f3a1f"], [14.6, 0.8, 2, 1, -0.2, "#2f3a1f"],
         [-1.6, -0.8, 2.2, 1.3, 0.6, "#b5a878"], [6.2, -4.6, 1.9, 1.1, -0.5, "#b5a878"], [12.4, -1.6, 1.7, 0.9, 0.3, "#b5a878"], [-6, -4, 1.4, 2.1, 0, "#b5a878"], [4.6, 0.9, 2.1, 0.9, 0.1, "#b5a878"],
         [0.4, -6.2, 1.5, 0.9, 0.9, "#73603f"], [8, 0.6, 1.5, 0.8, -0.4, "#73603f"], [-3.2, -3.6, 1.2, 0.8, 0.2, "#73603f"]].forEach(([x, y, a, b, r, col]) => { c.fillStyle = col; c.beginPath(); c.ellipse(x, y, a, b, r, 0, Math.PI*2); c.ellipse(x + a*0.55, y + b*0.5, a*0.55, b*0.7, r + 0.8, 0, Math.PI*2); c.fill(); }); },
      emb(c){ star5(c, 4.5, -2.1, 1.9, "#f1ead6"); } },

    damali: { plain:1, shd:"0,0,0", lin:"rgba(0,0,0,.35)", gl:"rgba(0,0,0,0)", tr:["#ffffff", "#17181f"], out:"#17181f", lace:"#17181f", heel:"#e63946", toe:"rgba(255,255,255,.96)", hl:0.35,
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#eef0f6", "#d9dde8"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#dfe3ee"]),
      pat(c){ const s = 2.15; c.fillStyle = "#17181f"; for(let i = -5; i < 13; i++) for(let j = -7; j < 2; j++) if((i + j) & 1) c.fillRect(i*s, j*s + 0.3, s, s); },
      midFx(c){ c.fillStyle = "#e63946"; c.fillRect(-8.5, 2.6, 27, 0.6); },
      emb(c){ dot(c, 4.5, -2.1, 2.3, "#e63946"); dot(c, 4.5, -2.1, 1.5, "#ffffff"); } },

    grafiti: { plain:1, shd:"0,0,0", lin:"rgba(0,0,0,.28)", gl:"rgba(0,0,0,0)", tr:["#ffffff", "#ff4d6a"], out:"#17181f", lace:"#17181f", heel:"rgba(61,165,255,.92)", toe:"rgba(255,200,61,.95)", hl:0.4,
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#f4f4f8", "#e2e2ec"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#e4e4ee"]),
      pat(c, t, li, big){   // boya sıçramaları ve akan damlalar
        [[-3.2, -6.6, 1.9, "#ff4d6a", 2.6], [3, -2.4, 2.3, "#2ee59d", 3], [8.6, -0.8, 1.6, "#b678ff", 1.6], [-5.4, -1, 1.5, "#ffc83d", 1.8], [0.4, 0.2, 1.2, "#3da5ff", 1.2], [6, -4.6, 1.1, "#ff4d6a", 0]].forEach(([x, y, r, col, dr], i) => {
          c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.fill();
          for(let k = 0; k < 6; k++){ const a = k*1.05 + i, d = r*(1.25 + rnd(i*7 + k)*0.7); dot(c, x + Math.cos(a)*d, y + Math.sin(a)*d, r*(0.12 + rnd(i*3 + k)*0.2), col); }
          if(dr){ c.beginPath(); c.roundRect(x - r*0.22, y, r*0.44, r + dr, r*0.22); c.fill(); }
          dot(c, x - r*0.3, y - r*0.35, r*0.22, "rgba(255,255,255,.55)"); }); },
      midFx(c){ ["#ff4d6a", "#ffc83d", "#2ee59d", "#3da5ff", "#b678ff"].forEach((col, i) => { c.fillStyle = col; c.fillRect(-8.5 + i*5.4, 2.6, 5.4, 0.6); }); },
      emb(c){ dot(c, 4.5, -2.1, 2.3, "#17181f"); star5(c, 4.5, -2.1, 1.7, "#ffc83d"); } },
  };

  /* ---------- 12 Ara 2026: dokuz yeni takım + iki sıradan model (çizimler) ---------- */
  function flame(c, x, y, h, w, c0, c1){ c.beginPath(); c.moveTo(x, y - h); c.bezierCurveTo(x + w*1.15, y - h*0.45, x + w, y, x, y); c.bezierCurveTo(x - w, y, x - w*1.15, y - h*0.45, x, y - h); c.fillStyle = grad(c, 0, y - h, 0, y, [c0, c1]); c.fill(); }
  function ring(c, t, front, rx, ry, tilt, col, sp, pc){   // Süpernova: eğik yörünge halkası (arka yarı sayanın arkasında) ve üstünde dönen gezegen
    c.save(); c.translate(4.5, -3); c.rotate(tilt); c.strokeStyle = col; c.lineWidth = 0.42; c.beginPath(); c.ellipse(0, 0, rx, ry, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI*2); c.stroke();
    for(let k = 3; k >= 0; k--){ const a = t*sp - k*0.16; if((Math.sin(a) >= 0) !== front) continue; const x = Math.cos(a)*rx, y = Math.sin(a)*ry;
      if(k) mote(c, x, y, 0.55 - k*0.1, pc, 0.8 - k*0.2); else { halo(c, x, y, 2.4, `rgba(${pc},.7)`, `rgba(${pc},0)`); dot(c, x, y, 0.85, "#ffffff"); } }
    c.restore(); }
  /* 12 Ara 2026 (kullanıcı: "Retro Şerit, Hayalet, Süpernova, Anka, Kutup Işığı kalsın, diğerlerini beğenmedim, yeni tasarımlar yap"): ışıklı, çevresine taşan beş yeni takımın yardımcıları */
  function cloud(c, x, y, s, col, sh){ if(sh){ c.fillStyle = sh; c.beginPath(); c.ellipse(x, y + 0.5*s, 2*s, 0.55*s, 0, 0, Math.PI*2); c.fill(); }
    c.fillStyle = col; c.beginPath(); c.arc(x - 1.15*s, y + 0.1*s, 0.8*s, 0, Math.PI*2); c.arc(x - 0.1*s, y - 0.4*s, 1.1*s, 0, Math.PI*2); c.arc(x + 1.1*s, y + 0.05*s, 0.85*s, 0, Math.PI*2); c.rect(x - 1.5*s, y - 0.1*s, 3*s, 0.75*s); c.fill(); }
  function bolt(c, x0, y0, x1, y1, seed, n, amp, col, w, a){ const P = []; for(let k = 0; k <= n; k++){ const u = k/n, j = k && k < n ? amp : 0; P.push([x0 + (x1 - x0)*u + (rnd(seed + k*3.1) - 0.5)*j, y0 + (y1 - y0)*u + (rnd(seed + k*7.7 + 2) - 0.5)*j]); } glowLine(c, P, col, w, a); return P; }
  const GLY = [[[[-0.5, -1], [-0.5, 1]], [[-0.5, -1], [0.5, -0.3], [-0.5, 0.3]]], [[[0, -1], [0, 1]], [[-0.6, -0.4], [0, -1], [0.6, -0.4]]], [[[-0.6, -1], [0.6, 1]], [[0.6, -1], [-0.6, 1]]],
    [[[-0.5, -1], [-0.5, 1]], [[-0.5, -1], [0.5, -0.4]], [[-0.5, -0.3], [0.5, 0.3]]], [[[0, -1], [0.6, 0], [0, 1], [-0.6, 0], [0, -1]]], [[[-0.6, 1], [0, -1], [0.6, 1]], [[-0.3, 0.2], [0.3, 0.2]]]];
  function glyph(c, i, x, y, s, col, w, a, carve){ GLY[i % GLY.length].forEach(p => { const q = p.map(([u, v]) => [x + u*s*0.62, y + v*s]); if(carve) line(c, q, "rgba(0,0,0,.5)", w*1.6); if(a > 0.02) glowLine(c, q, col, w, a); }); }
  function swirl(c, x, y, R, sq, rot, cols, w){ cols.forEach((col, k) => { const P = []; for(let s = 0; s <= 1.001; s += 0.05){ const r = 0.5 + s*R, a = rot + k*Math.PI*2/cols.length + s*4.4; P.push([x + Math.cos(a)*r, y + Math.sin(a)*r*sq]); }
    c.globalAlpha = 0.3; line(c, P, col, w*3); c.globalAlpha = 1; line(c, P, col, w); line(c, P.slice(0, 9), "rgba(255,255,255,.85)", w*0.5); }); }
  const hsl = (h, s, l, a) => `hsla(${((Math.round(h) % 360) + 360) % 360},${s}%,${l}%,${a == null ? 1 : a})`;
  Object.assign(FX, {
    aurora: { hl:0.3, shd:"0,0,20", lin:"rgba(61,255,176,.5)", stitch:"rgba(190,255,235,.55)", gl:(t, li) => hsl(150 + 45*Math.sin(t*0.8 + li), 100, 65), midGlow:1, tr:["#3dffb0", "#3dd6ff", "#b678ff"], out:"#060a1c", lace:"#baffea", heel:"rgba(4,8,30,.45)",
      up: c => grad(c, 0, -11, 0, 2, ["#17367a", "#0a1636", "#050818"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#f2fdff", "#a8dcff"]),
      pat(c, t, li, big){   // yıldızlı gece, üç katlı dalgalanan ışık perdesi, karlı dağ silueti
        STARS.forEach(([x, y], i) => dot(c, x, y, (i % 3 ? 0.22 : 0.34)*(big ? 0.8 : 1.2), `rgba(255,255,255,${0.3 + 0.7*Math.abs(Math.sin(t*1.6 + i*1.9))})`));
        [["61,255,176", -10.2, 0], ["61,214,255", -7.6, 1.7], ["182,120,255", -5.4, 3.1]].forEach(([rgb, y0, p]) => { const top = [];
          for(let x = -9; x <= 19; x += 1.4) top.push([x, y0 + Math.sin(x*0.42 + t*1.1 + p + li)*1.5 + Math.sin(x*0.9 - t*0.7 + p)*0.5]);
          c.beginPath(); top.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); for(let i = top.length - 1; i >= 0; i--) c.lineTo(top[i][0] - 0.8, top[i][1] + 5.4); c.closePath();
          c.fillStyle = grad(c, 0, y0 - 2, 0, y0 + 6, [`rgba(${rgb},.9)`, `rgba(${rgb},.3)`, `rgba(${rgb},0)`]); c.fill(); line(c, top, "rgba(255,255,255,.6)", big ? 0.16 : 0.26);
          if(big){ c.strokeStyle = `rgba(${rgb},.35)`; c.lineWidth = 0.14; c.beginPath(); top.forEach(([x, y], i) => { if(i % 2){ c.moveTo(x, y); c.lineTo(x - 0.6, y + 4.2); } }); c.stroke(); } });
        poly(c, [[-9, 2.6], [-9, 0.6], [-5.2, -2], [-2.8, 0.4], [1, -3], [4.6, 0.6], [7, -1], [10.4, 1.2], [13, -0.2], [19, 2.6]], "rgba(3,8,30,.9)");
        poly(c, [[-6.2, -1.3], [-5.2, -2], [-4.3, -1.1], [-5, -0.7], [-5.5, -1.1]], "#eafcff"); poly(c, [[-0.1, -2], [1, -3], [2.1, -1.9], [1.3, -1.5], [0.8, -2], [0.3, -1.6]], "#eafcff"); poly(c, [[6.3, -0.5], [7, -1], [7.8, -0.4], [7, -0.2]], "#eafcff"); },
      midFx(c, t, li){ halo(c, -9 + ((t*6 + li*5) % 30), 2.8, 4, "rgba(61,255,176,.85)", "rgba(61,255,176,0)"); halo(c, 19 - ((t*4 + li*3) % 30), 2.8, 3.4, "rgba(182,120,255,.7)", "rgba(182,120,255,0)"); },
      emb(c, t){ halo(c, 4.5, -2.1, 3.6, "rgba(190,255,235,.6)", "rgba(190,255,235,0)"); spark(c, 4.5, -2.1, 2.9, "#ffffff"); c.save(); c.translate(4.5, -2.1); c.rotate(Math.PI/4); spark(c, 0, 0, 1.5, "#baffea"); c.restore(); },
      front(c, t, li){ [[-4, -9.4, 0], [8.4, -5.2, 1.4], [14.4, -1, 2.7], [1, -1.6, 3.9]].forEach(([x, y, p]) => spark(c, x, y, 2.3*TW(t, p + li), "#eafff8"));
        for(let k = 0; k < 2; k++){ const q = (t*0.3 + k/2 + li*0.2) % 1; mote(c, -5 + k*13 + Math.sin(t + k)*1.5, -12 - q*7, 0.55, k ? "182,120,255" : "61,255,176", Math.sin(q*Math.PI)); } } },

    anka: { shd:"120,20,0", lin:"rgba(140,30,0,.6)", stitch:"rgba(255,240,170,.75)", gl:"#ff7a1f", midGlow:1, tr:["#fff3b8", "#ff7a1f", "#c2130c"], out:"#7a1505", lace:"#fff3b8", heel:GOLD, toe:GOLD, box:[-23, -22.5, 20.5, 7.5],
      up: c => grad(c, 0, -11, 0, 2, ["#ffe36b", "#ff7a1f", "#c2130c"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff8d6", "#ffc04a", "#e0531a"]),
      pat(c, t, li, big){   // üst üste binen alev tüyleri, üstünden geçen sıcak ışık
        c.lineWidth = big ? 0.18 : 0.3;
        for(let r = 0, y = -11; y < 3.6; y += 2.1, r++) for(let x = -9.5 + (r % 2)*1.5; x < 19.5; x += 3){ c.beginPath(); c.moveTo(x - 1.5, y - 1.4); c.quadraticCurveTo(x - 1.55, y + 1.3, x, y + 1.7); c.quadraticCurveTo(x + 1.55, y + 1.3, x + 1.5, y - 1.4); c.closePath();
          c.fillStyle = `rgba(255,${Math.max(70, 236 - r*26)},${Math.max(20, 110 - r*16)},.42)`; c.fill(); c.strokeStyle = "rgba(140,30,0,.5)"; c.stroke();
          if(big){ line(c, [[x, y - 1.1], [x, y + 1.4]], "rgba(255,244,190,.6)", 0.13); line(c, [[x, y - 0.2], [x - 0.8, y + 0.7]], "rgba(255,244,190,.35)", 0.1); line(c, [[x, y - 0.2], [x + 0.8, y + 0.7]], "rgba(255,244,190,.35)", 0.1); } }
        const x0 = -20 + ((t*0.5 + li*0.35) % 2)*22; poly(c, [[x0, 2.6], [x0 + 2.2, 2.6], [x0 + 11, -12.6], [x0 + 8.8, -12.6]], "rgba(255,255,225,.3)"); },
      midFx(c, t, li){ for(let k = 0; k < 7; k++) flame(c, -7 + k*4, 4.5, 2.4 + Math.sin(t*7 + k*1.7 + li)*0.8, 1, "#fff3b8", "#ff5a1f"); },
      back(c, t, li, air, big){   // topukta üç alev tüyünden kuyruk; havada dalgalanır
        halo(c, 3, -3, 15, `rgba(255,130,40,${0.2 + 0.07*Math.sin(t*3 + li)})`, "rgba(255,130,40,0)");
        [[50, 17.5, 3.6], [27, 15.5, 3.3], [5, 12.5, 2.9]].forEach(([deg, len, w], i) => { c.save(); c.translate(-5.6, -6.4); c.rotate(Math.PI + deg*Math.PI/180 + Math.sin(t*(air > 4 ? 15 : 2.6) + i*1.3 + li)*(air > 4 ? 0.16 : 0.07));
          const cu = Math.sin(t*3.2 + i)*1.2; c.beginPath(); c.moveTo(0, -0.6); c.bezierCurveTo(len*0.3, -w, len*0.72, -w*1.15 + cu, len, cu*1.6); c.bezierCurveTo(len*0.72, w*0.5 + cu, len*0.3, w*0.7, 0, 0.7); c.closePath();
          c.fillStyle = grad(c, 0, 0, len, 0, ["#fff3b8", "#ffb52e", "#ff5a1f", "#c2130c"]); c.fill(); c.strokeStyle = "rgba(122,21,5,.55)"; c.lineWidth = big ? 0.16 : 0.26; c.stroke();
          c.beginPath(); c.moveTo(len*0.1, -0.2); c.bezierCurveTo(len*0.35, -w*0.5, len*0.6, -w*0.55 + cu*0.7, len*0.82, cu*1.2); c.bezierCurveTo(len*0.6, w*0.2 + cu*0.7, len*0.35, w*0.3, len*0.1, 0.3); c.closePath(); c.fillStyle = "rgba(255,246,190,.55)"; c.fill();
          line(c, [[0.6, 0], [len*0.5, -w*0.12 + cu*0.3], [len*0.9, cu*1.3]], "rgba(255,250,215,.9)", big ? 0.16 : 0.26);
          if(big) for(let k = 1; k < 7; k++){ const u = len*k/8; line(c, [[u, cu*0.3*k/7], [u + len*0.07, -w*0.7 + cu*0.3*k/7]], "rgba(255,250,215,.45)", 0.1); line(c, [[u, cu*0.3*k/7], [u + len*0.07, w*0.45 + cu*0.3*k/7]], "rgba(160,30,0,.4)", 0.1); }
          dot(c, len*0.74, cu*0.75 - w*0.1, w*0.52, "#ffe066"); dot(c, len*0.74, cu*0.75 - w*0.1, w*0.3, "#c2130c"); dot(c, len*0.76, cu*0.75 - w*0.18, w*0.11, "#ffffff"); c.restore(); }); },
      emb(c){ dot(c, 4.5, -2.1, 2.75, "#b8801a"); dot(c, 4.5, -2.1, 2.4, "#fff3b8"); flame(c, 4.5, 0, 4.2, 1.6, "#ffb52e", "#c2130c"); flame(c, 4.5, 0, 2.4, 0.9, "#fff3b8", "#ffb52e"); },
      front(c, t, li, air){   // yakada alevler, yükselen korlar
        for(let k = 0; k < 6; k++) flame(c, -6 + k*1.5, -10.4 + (k > 3 ? 0.5 : 0), 2.4 + Math.sin(t*8 + k*2.1 + li)*1 + (air > 4 ? 1.6 : 0), 0.85, "rgba(255,243,184,.95)", "rgba(255,90,31,.85)");
        for(let k = 0; k < 4; k++){ const q = (t*0.6 + k/4 + li*0.21) % 1; mote(c, -6 + ((k*7.3 + li*3.1) % 22) + Math.sin(t*2 + k*2)*1.2, -4 - q*15, 0.7*(1 - q) + 0.3, `255,${Math.round(210 - q*130)},60`, 1 - q); } } },

    hayalet: { hl:0.6, shd:"20,40,140", lin:"rgba(40,70,180,.45)", stitch:"rgba(255,255,255,.75)", gl:"#9fe8ff", midGlow:1, tr:["#ffffff", "#9fe8ff", "rgba(120,160,255,.4)"], out:"rgba(150,215,255,.5)", lace:"#ffffff", heel:"rgba(60,90,210,.3)", toe:"rgba(255,255,255,.35)", box:[-18.5, -21, 20.5, 8.5],
      up: c => grad(c, 0, -11, 0, 2, ["#f6feff", "#a4e4ff", "#4d77e0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["rgba(255,255,255,.96)", "rgba(170,225,255,.78)"]),
      pat(c, t, li, big){   // içinde dolaşan sis, tabana doğru çözülen saya
        for(let k = 0; k < 5; k++){ c.beginPath(); for(let x = -9; x <= 19; x += 1.2){ const y = -10.4 + k*2.9 + Math.sin(x*0.5 + t*1.4 + k*1.9 + li)*1.15; x === -9 ? c.moveTo(x, y) : c.lineTo(x, y); }
          c.strokeStyle = k % 2 ? "rgba(255,255,255,.55)" : "rgba(40,80,200,.3)"; c.lineWidth = k % 2 ? 1 : 1.3; c.stroke(); }
        if(big) [[-4.6, -5.4, 1.5], [9.6, -1.2, 1.2]].forEach(([x, y, r], i) => { c.strokeStyle = "rgba(255,255,255,.6)"; c.lineWidth = 0.2; c.beginPath(); for(let a = 0; a < 9; a += 0.3){ const rr = r*a/9, b = a + t*1.2*(i ? -1 : 1); a ? c.lineTo(x + Math.cos(b)*rr, y + Math.sin(b)*rr) : c.moveTo(x, y); } c.stroke(); });
        c.fillStyle = grad(c, 0, -2.4, 0, 2.6, ["rgba(240,252,255,0)", "rgba(240,252,255,.82)"]); c.fillRect(-9, -2.4, 28, 5); },
      midFx(c, t, li){ halo(c, -9 + ((t*5 + li*5) % 30), 2.8, 3.6, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); },
      back(c, t, li, air, big){   // arkada ruh ışığı ve topuktan savrulan sis
        halo(c, 4.5, -3, 16, `rgba(150,220,255,${0.22 + 0.1*Math.sin(t*2 + li)})`, "rgba(150,220,255,0)");
        for(let k = 0; k < 5; k++){ const q = (t*0.5 + k/5 + li*0.13) % 1, x = -6.6 - q*9.5, y = -5.5 + (k % 3)*2.6 - q*6 + Math.sin(t*2 + k)*0.8, s = (1 - q)*2.4 + 0.4;
          c.fillStyle = `rgba(175,232,255,${0.5*(1 - q)})`; c.beginPath(); c.moveTo(x + s, y + s*0.5); c.bezierCurveTo(x + s*0.4, y - s, x - s*0.9, y - s*0.7, x - s*1.5, y - s*1.5); c.bezierCurveTo(x - s*0.8, y - s*0.1, x - s*0.2, y + s*0.9, x + s, y + s*0.5); c.fill(); } },
      emb(c, t){ const bl = ((t || 0) % 3.4) < 0.14 ? 0.12 : 1;   // göz kırpan yüz
        halo(c, 4.5, -2.2, 3.6, "rgba(255,255,255,.75)", "rgba(255,255,255,0)");
        [3.3, 5.7].forEach(x => { c.fillStyle = "#12205c"; c.beginPath(); c.ellipse(x, -2.6, 0.72, 1.05*bl, 0, 0, Math.PI*2); c.fill(); if(bl === 1) dot(c, x + 0.2, -2.95, 0.24, "#ffffff"); });
        c.fillStyle = "#12205c"; c.beginPath(); c.ellipse(4.5, -0.55, 0.55, 0.42 + 0.14*Math.sin((t || 0)*2), 0, 0, Math.PI*2); c.fill(); },
      front(c, t, li){   // yakadan yükselen ruh alevleri, tabanı saran sis
        for(let k = 0; k < 5; k++) flame(c, -5.8 + k*1.7, -10.4 + (k > 2 ? 0.5 : 0), 3.2 + Math.sin(t*5 + k*2.3 + li)*1.3, 0.9, "rgba(255,255,255,0)", "rgba(175,232,255,.78)");
        for(let k = 0; k < 4; k++) halo(c, -7 + ((t*2.2 + k*7 + li*3) % 26), 5.1 + Math.sin(t*1.7 + k)*0.5, 2.8, "rgba(238,250,255,.6)", "rgba(238,250,255,0)");
        [[-2, -7, 0.6], [12.4, -1.4, 2.4]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#ffffff")); } },

    supernova: { hl:0.35, shd:"0,0,0", lin:"rgba(255,255,255,.35)", stitch:"rgba(255,255,255,.55)", gl:(t, li) => hsl(t*90 + li*60, 100, 70), midGlow:1, tr:["#ffffff", "#ff5ad6", "#5b8cff", "#3dffb0"], out:"#05030f", lace:"#ffffff", heel:"rgba(0,0,0,.3)", toe:"rgba(255,255,255,.1)", box:[-16.5, -18.5, 24.5, 9.5],
      up: c => grad(c, 0, -11, 0, 2, ["#2c1670", "#0d0728", "#020108"]),
      mid: (c, t, li) => { const g = c.createLinearGradient(-8, 0, 18, 0); for(let i = 0; i < 5; i++) g.addColorStop(i/4, hsl(t*90 + li*40 + i*70, 100, 68)); return g; },
      pat(c, t, li, big){   // bulutsu, göz kırpan yıldızlar, atan çekirdek, büyüyen şok halkaları, dönen ışınlar
        halo(c, -3.4, -6.4, 7.6, "rgba(255,90,214,.6)", "rgba(255,90,214,0)"); halo(c, 11.4, -0.8, 7.2, "rgba(70,140,255,.65)", "rgba(70,140,255,0)"); halo(c, 1.6, 1.4, 6, "rgba(61,255,176,.32)", "rgba(61,255,176,0)");
        STARS.forEach(([x, y], i) => { const a = 0.3 + 0.7*Math.abs(Math.sin(t*1.8 + i*1.9)); if(big && i % 4 === 0) spark(c, x, y, 0.9*a, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.22 : 0.34)*(big ? 0.8 : 1.2), `rgba(255,255,255,${a})`); });
        c.save(); c.translate(2.4, -1.3); c.rotate(t*0.5 + li); c.fillStyle = "rgba(255,255,255,.17)"; for(let k = 0; k < 8; k++){ c.rotate(Math.PI/4); c.beginPath(); c.moveTo(0, 0); c.lineTo(16, k % 2 ? -0.6 : -1.1); c.lineTo(16, k % 2 ? 0.6 : 1.1); c.closePath(); c.fill(); } c.restore();
        for(let k = 0; k < 2; k++){ const q = (t*0.45 + k*0.5 + li*0.2) % 1; c.strokeStyle = hsl(t*90 + k*120, 100, 78, (1 - q)*0.95); c.lineWidth = big ? 0.3 : 0.5; c.beginPath(); c.ellipse(2.4, -1.3, 1.5 + q*13, 0.9 + q*7.4, -0.2, 0, Math.PI*2); c.stroke(); }
        const p = 0.85 + 0.15*Math.sin(t*5 + li); halo(c, 2.4, -1.3, 6.8*p, "rgba(255,255,255,.98)", "rgba(255,170,90,0)"); },
      midFx(c, t, li){ halo(c, -9 + ((t*11 + li*7) % 34), 2.8, 3.2, "rgba(255,255,255,1)", "rgba(255,255,255,0)"); halo(c, -9 + ((t*11 + li*7 + 17) % 34), 2.8, 2.2, "rgba(255,255,255,.8)", "rgba(255,255,255,0)"); },
      back(c, t, li){ halo(c, 4.5, -3, 18, hsl(t*90 + li*60, 100, 70, 0.24), hsl(t*90 + li*60, 100, 70, 0));
        ring(c, t + li, false, 17, 5, -0.24, hsl(t*90, 100, 80, 0.85), 2.2, "255,200,120"); ring(c, t*0.8 + li + 2, false, 13.5, 3.4, 0.3, hsl(t*90 + 150, 100, 80, 0.75), -3, "140,220,255"); },
      emb(c, t){ const h = (t || 0)*90; c.strokeStyle = hsl(h, 100, 75); c.lineWidth = 0.3; c.beginPath(); c.arc(4.5, -2.1, 2.5, 0, Math.PI*2); c.stroke();
        spark(c, 4.5, -2.1, 3.1, "#ffffff"); c.save(); c.translate(4.5, -2.1); c.rotate(Math.PI/4 + (t || 0)*0.6); spark(c, 0, 0, 2, hsl(h + 180, 100, 85)); c.restore(); dot(c, 4.5, -2.1, 0.7, "#ffffff"); },
      front(c, t, li){   // halkaların ön yarısı, gezegenler, renk değiştiren ışıltılar
        ring(c, t + li, true, 17, 5, -0.24, hsl(t*90, 100, 80, 0.85), 2.2, "255,200,120"); ring(c, t*0.8 + li + 2, true, 13.5, 3.4, 0.3, hsl(t*90 + 150, 100, 80, 0.75), -3, "140,220,255");
        STUDS.forEach(([x, y], i) => spark(c, x, y, 2.4*TW(t*1.2, i*1.7 + li*2), hsl(i*50 + t*60, 100, 86)));
        for(let k = 0; k < 3; k++){ const q = (t*0.35 + k/3 + li*0.2) % 1; mote(c, -6 + ((k*9.1 + li*5) % 22), -4 - q*13, 0.5, k % 2 ? "255,140,230" : "150,200,255", Math.sin(q*Math.PI)); } } },

    safak: { shd:"70,20,90", lin:"rgba(90,40,130,.55)", stitch:"rgba(255,240,200,.7)", gl:"#ff9a5a", midGlow:1, tr:["#fff1cf", "#ff8a4a", "#c9418e"], out:"#5a2a6a", lace:"#fff1cf", heel:"rgba(60,30,120,.32)", toe:"rgba(255,255,255,.16)", box:[-14.5, -19, 21.5, 7.5],
      up: c => grad(c, 0, -11.5, 0, 2, ["#3b2a80", "#a23d9a", "#f0608a", "#ff9a55", "#ffd36b"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff6dc", "#ffc27a", "#f08a5a"]),
      pat(c, t, li, big){   // gün doğumu: dönen ışınlar, süzülen bulutlar, ufukta ışıldayan deniz
        c.save(); c.translate(2.4, 0.2); c.rotate(t*0.18 + li); c.fillStyle = "rgba(255,244,200,.2)"; for(let k = 0; k < 12; k++){ c.rotate(Math.PI/6); c.beginPath(); c.moveTo(0, 0); c.lineTo(22, -1.6); c.lineTo(22, 1.6); c.closePath(); c.fill(); } c.restore();
        halo(c, 2.4, 0.2, 9.5, "rgba(255,246,200,.95)", "rgba(255,170,90,0)");
        [[-6, -9.2, 1.05, 0.5], [3, -7.2, 0.8, 0.8], [9, -3.6, 0.7, 0.65], [-3, -4.6, 0.6, 1]].forEach(([x0, y, s, sp], i) => { const x = -11 + ((x0 + 11 + t*sp + li*3) % 31); cloud(c, x, y, s, i % 2 ? "rgba(255,225,235,.75)" : "rgba(255,255,255,.85)", "rgba(120,50,130,.25)"); });
        c.fillStyle = grad(c, 0, 0.2, 0, 2.6, ["#7a3a9a", "#3b2a80"]); c.fillRect(-9, 0.2, 28, 2.6); c.fillStyle = "rgba(255,240,190,.9)"; c.fillRect(-9, 0.2, 28, 0.22);
        for(let k = 0; k < 5; k++){ const wv = 5 - k*0.8 + Math.sin(t*2.4 + k*1.3 + li)*0.9; c.fillStyle = `rgba(255,${226 - k*14},${150 + k*8},${0.9 - k*0.13})`; c.fillRect(2.4 - wv/2, 0.62 + k*0.42, wv, 0.2); }
        if(big) [[-6.5, 1], [-3.4, 1.6], [8.6, 1.2], [12, 1.8], [15, 1]].forEach(([x, y], i) => { c.fillStyle = `rgba(255,220,240,${0.35 + 0.3*Math.sin(t*2 + i)})`; c.fillRect(x, y, 1.4, 0.12); }); },
      midFx(c, t, li){ halo(c, -9 + ((t*5 + li*5) % 30), 2.8, 3.8, "rgba(255,255,255,.9)", "rgba(255,255,255,0)"); },
      back(c, t, li){ halo(c, 4.5, -3, 16, `rgba(255,150,90,${0.2 + 0.06*Math.sin(t*2 + li)})`, "rgba(255,150,90,0)"); },
      emb(c, t){ const tt = t || 0; c.save(); c.translate(4.5, -2.1); c.rotate(tt*0.5); c.strokeStyle = "#fff3b8"; c.lineWidth = 0.42; for(let k = 0; k < 10; k++){ c.rotate(Math.PI/5); c.beginPath(); c.moveTo(0, -2.2); c.lineTo(0, k % 2 ? -3 : -3.5); c.stroke(); } c.restore();
        dot(c, 4.5, -2.1, 1.85, "#ffb347"); dot(c, 4.5, -2.1, 1.5, "#fff3b8"); dot(c, 3.9, -2.7, 0.42, "#ffffff"); },
      front(c, t, li){   // gökte süzülen kuşlar, ışıltılar
        for(let k = 0; k < 2; k++){ const q = (t*0.12 + k*0.5 + li*0.2) % 1, x = -12 + q*34, y = -14.5 - k*2.2 + Math.sin(t*1.3 + k)*0.6, f = Math.sin(t*9 + k*2)*0.5; line(c, [[x - 1.1, y - 0.3 - f], [x, y], [x + 1.1, y - 0.3 - f]], "rgba(60,30,110,.9)", 0.3); }
        [[-4.2, -8.4, 0], [12.4, -1.4, 1.9], [2.4, 0.9, 3.4], [7.2, -5.2, 4.6]].forEach(([x, y, p]) => spark(c, x, y, 2.4*TW(t, p + li), "#fffbe8")); } },

    bulut: { hl:0.7, shd:"30,70,160", lin:"rgba(60,110,200,.45)", stitch:"rgba(255,255,255,.85)", gl:"#bfe9ff", tr:["#ffffff", "#bfe9ff", "#7cc4ff"], out:"#3a6fc4", lace:"#ffffff", heel:"rgba(255,255,255,.4)", toe:"rgba(255,255,255,.55)", box:[-19, -19, 20.5, 9],
      up: c => grad(c, 0, -11, 0, 2, ["#d4f1ff", "#84c9ff", "#4a8fe8"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#dcefff"]),
      pat(c, t, li, big){   // gökyüzü: süzülen kabarık bulutlar, burunda gökkuşağı, uzakta güneş
        halo(c, 13.5, -8.5, 7, "rgba(255,244,190,.85)", "rgba(255,244,190,0)");
        ["#ff6b6b", "#ffb347", "#ffe66b", "#6be08a", "#6bb8ff", "#b68cff"].forEach((col, k) => { c.strokeStyle = col; c.globalAlpha = 0.85; c.lineWidth = 0.48; c.beginPath(); c.arc(13.2, 2.6, 6.6 - k*0.48, Math.PI, Math.PI*1.72); c.stroke(); }); c.globalAlpha = 1;
        [[-7, -8.6, 1.25, 0.4], [1.5, -5.6, 1.05, 0.6], [8.5, -1.2, 0.95, 0.5], [-3.5, -0.6, 1.15, 0.75], [4.6, -9.4, 0.7, 0.9]].forEach(([x0, y, s, sp], i) => { const x = -12 + ((x0 + 12 + t*sp + li*3) % 33); cloud(c, x, y + Math.sin(t*1.1 + i)*0.25, s, "#ffffff", "rgba(40,90,190,.28)"); if(big){ dot(c, x - 0.5*s, y - 0.75*s, 0.3*s, "rgba(255,255,255,.9)"); } }); },
      midFx(c, t, li){ c.fillStyle = "rgba(120,180,255,.5)"; for(let x = -8; x < 18; x += 2.1){ c.beginPath(); c.arc(x + Math.sin(t*1.5 + x)*0.15, 3.9, 1.25, Math.PI, 0); c.fill(); } },
      back(c, t, li, air, big){   // topuktan geriye savrulan bulut izi; sıçrayınca altında bulut
        for(let k = 0; k < 5; k++){ const q = (t*0.42 + k/5 + li*0.13) % 1; c.globalAlpha = 0.85*(1 - q); cloud(c, -8 - q*9.5, -1.5 + (k % 3)*1.5 - q*3.5 + Math.sin(t*2 + k)*0.5, 1.5 - q*0.9, "#ffffff", "rgba(90,150,235,.3)"); } c.globalAlpha = 1;
        if(air > 4){ c.globalAlpha = 0.9; cloud(c, 4.5, 7.2, 2.6 + Math.sin(t*6)*0.2, "#ffffff", "rgba(90,150,235,.35)"); c.globalAlpha = 1; } },
      emb(c, t){ halo(c, 5.8, -3.4, 2.6, "rgba(255,225,120,.95)", "rgba(255,225,120,0)"); dot(c, 5.8, -3.4, 1.25, "#ffd45e"); cloud(c, 4.3, -1.5, 1.3, "#ffffff", "rgba(40,90,190,.3)"); dot(c, 3.7, -2.4, 0.36, "rgba(255,255,255,.95)"); },
      front(c, t, li){   // yakayı saran pamuk bulut, parlayan damlalar
        [[-6.4, -10.6, 1], [-4.2, -11.5, 1.2], [-1.6, -10.7, 1.05], [0.9, -11.2, 1.1], [3.1, -10.3, 0.85]].forEach(([x, y, s], i) => { cloud(c, x, y + Math.sin(t*1.8 + i*1.4 + li)*0.3, s*0.8, "#ffffff", 0); });
        [[-2.4, -6, 0.3], [10.6, -2.6, 2], [15, 0.2, 3.5]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#ffffff")); } },

    plazma: { hl:0.25, shd:"0,0,0", lin:"rgba(255,90,240,.5)", stitch:"rgba(255,160,250,.55)", gl:(t, li) => Math.sin(t*13 + li*4) > 0.5 ? "#ffffff" : "#ff5af0", midGlow:1, tr:["#ffffff", "#ff5af0", "#7a3cff"], out:"#0a0416", lace:"#ff9af5", heel:"rgba(0,0,0,.35)", toe:"rgba(255,255,255,.07)", box:[-14.5, -19.5, 21, 9.5],
      up: c => grad(c, 0, -11, 0, 2, ["#34125c", "#160830", "#070312"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffb0f8", "#c048ff", "#5a1fd0"]),
      pat(c, t, li, big){   // cam küreden sayanın kenarlarına atlayan plazma yayları (her an yeniden çizilir)
        halo(c, 2.4, -1.3, 9, "rgba(200,90,255,.5)", "rgba(200,90,255,0)");
        if(big){ c.strokeStyle = "rgba(255,255,255,.06)"; c.lineWidth = 0.12; c.beginPath(); for(let k = 1; k < 5; k++) c.ellipse(2.4, -1.3, k*3.4, k*2.5, 0, 0, Math.PI*2); c.stroke(); }
        const sd = Math.floor(t*14) + li*5, E = [[-7.6, -11.4], [-8, -3], [-6, 2.2], [2.6, -11], [6.6, 2.2], [11.6, -3.4], [17, 0.8], [13.4, 2.2]];
        E.forEach(([x, y], i) => { const a = 0.35 + 0.65*rnd(sd*1.7 + i*9.1); if(a < 0.5 && !big) return; const col = i % 3 === 0 ? "#9fd0ff" : i % 3 === 1 ? "#ff5af0" : "#c07aff";
          const P = bolt(c, 2.4, -1.3, x, y, sd + i*13, 5, 2.2, col, big ? 0.2 : 0.32, a); if(i % 2) bolt(c, P[3][0], P[3][1], P[3][0] + (rnd(sd + i)*2 - 1)*3.4, P[3][1] + (rnd(sd + i + 5)*2 - 1)*3, sd + i*29, 3, 1.2, col, big ? 0.14 : 0.24, a*0.8);
          halo(c, x, y, 1.6, `rgba(255,255,255,${0.7*a})`, "rgba(255,255,255,0)"); }); },
      midFx(c, t, li){ const sd = Math.floor(t*14) + li*3, P = []; for(let x = -8.5; x <= 18.5; x += 1.5) P.push([x, 2.8 + (rnd(sd + x*3.3) - 0.5)*1.5]); glowLine(c, P, "#ffffff", 0.22, 0.95); },
      back(c, t, li, air){   // mor ışıma; sıçrayınca tabandan yere şimşek iner
        halo(c, 4.5, -3, 17, `rgba(210,90,255,${0.2 + 0.1*Math.sin(t*6 + li)})`, "rgba(210,90,255,0)");
        if(air > 4){ const sd = Math.floor(t*16) + li*7; [[-3, 5.4], [5, 5.6], [13, 5.4]].forEach(([x, y], i) => bolt(c, x, y, x + (rnd(sd + i)*2 - 1)*3, y + Math.min(26, air*0.5), sd + i*11, 4, 2.4, i % 2 ? "#ff5af0" : "#9fd0ff", 0.3, 0.9)); } },
      emb(c, t){ const p = 0.8 + 0.2*Math.sin((t || 0)*9); dot(c, 4.5, -2.1, 2.75, "#0a0416"); halo(c, 4.5, -2.1, 2.7, "rgba(255,255,255,1)", "rgba(210,90,255,.25)"); dot(c, 4.5, -2.1, 0.9*p, "#ffffff");
        c.strokeStyle = "rgba(255,190,255,.9)"; c.lineWidth = 0.24; c.beginPath(); c.arc(4.5, -2.1, 2.6, 0, Math.PI*2); c.stroke(); c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.3; c.beginPath(); c.arc(4.5, -2.1, 2.05, -2.6, -1.5); c.stroke(); },
      front(c, t, li){   // yakadan ve burundan dışarı kaçan yaylar, kıvılcımlar
        const sd = Math.floor(t*10) + li*3; [[-2.4, -11, -5 + rnd(sd)*8, -18], [14.6, -1.6, 20, -6 + rnd(sd + 2)*4], [-7.2, -4, -13, -7 + rnd(sd + 4)*5]].forEach(([x0, y0, x1, y1], i) => { if(rnd(sd*1.3 + i*4.7) > 0.45) bolt(c, x0, y0, x1, y1, sd + i*17, 4, 2, i % 2 ? "#9fd0ff" : "#ff7af4", 0.26, 0.9); });
        [[-5, -8, 0], [9.6, -4.4, 1.6], [15.2, -0.6, 3.1]].forEach(([x, y, p]) => spark(c, x, y, 2.6*TW(t*1.6, p + li), "#ffe0ff")); } },

    girdap: { hl:0.3, shd:"0,10,30", lin:"rgba(61,255,224,.5)", stitch:"rgba(186,255,238,.55)", gl:"#3dffe0", midGlow:1, tr:["#baffee", "#3dd6c0", "#7a5cff"], out:"#04101c", lace:"#baffee", heel:"rgba(2,10,26,.4)", toe:"rgba(255,255,255,.07)", box:[-14.5, -18, 23, 8.5],
      up: c => grad(c, 0, -11, 0, 2, ["#12486e", "#0a2244", "#050a1e"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#d0fff4", "#3dd6c0", "#1a6a8a"]),
      pat(c, t, li, big){   // dönen üç kollu girdap, içine çekilen ışık taneleri
        halo(c, 2.4, -1.3, 10, "rgba(61,255,224,.42)", "rgba(61,255,224,0)");
        swirl(c, 2.4, -1.3, 15, 0.66, -t*1.5 - li, ["#3dffe0", "#5ab8ff", "#a07aff"], big ? 0.34 : 0.55);
        for(let k = 0; k < 9; k++){ const q = (t*0.33 + k/9 + li*0.1) % 1, r = (1 - q)*15 + 0.6, a = k*2.4 + q*6.5 - t*0.4; mote(c, 2.4 + Math.cos(a)*r, -1.3 + Math.sin(a)*r*0.66, 0.34 + q*0.3, k % 2 ? "190,255,240" : "190,170,255", 0.35 + q*0.65); }
        halo(c, 2.4, -1.3, 3.4, "rgba(255,255,255,.95)", "rgba(61,255,224,0)"); },
      midFx(c, t, li){ c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 0.3; c.beginPath(); for(let x = -8.5; x <= 18.5; x += 0.8){ const y = 2.8 + Math.sin(x*0.9 - t*5 + li)*0.6; x === -8.5 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); },
      back(c, t, li, air){   // ayakkabıyı saran dönen akım halkaları
        halo(c, 4.5, -3, 16.5, `rgba(61,230,224,${0.18 + 0.07*Math.sin(t*2.4 + li)})`, "rgba(61,230,224,0)");
        [[16.5, 9.4, "#3dffe0", 1.7, 0], [14, 7.6, "#a07aff", -2.3, 2]].forEach(([rx, ry, col, sp, p]) => { for(let k = 0; k < 3; k++){ const a0 = t*sp*(air > 4 ? 2.2 : 1) + p + k*Math.PI*2/3; c.strokeStyle = col; c.lineCap = "round";
          for(let j = 0; j < 6; j++){ c.globalAlpha = (j + 1)/7*0.8; c.lineWidth = 0.2 + j*0.09; c.beginPath(); c.ellipse(4.5, -4.2, rx, ry, 0, a0 + j*0.13, a0 + j*0.13 + 0.15); c.stroke(); } } }); c.globalAlpha = 1; },
      emb(c, t){ dot(c, 4.5, -2.1, 2.75, "#04101c"); swirl(c, 4.5, -2.1, 2.5, 1, -(t || 0)*2.4, ["#3dffe0", "#a07aff"], 0.3); dot(c, 4.5, -2.1, 0.6, "#ffffff"); c.strokeStyle = "#baffee"; c.lineWidth = 0.24; c.beginPath(); c.arc(4.5, -2.1, 2.7, 0, Math.PI*2); c.stroke(); },
      front(c, t, li){   // dışarıdan girdaba akan ışıklar
        for(let k = 0; k < 5; k++){ const q = (t*0.4 + k/5 + li*0.17) % 1, r = (1 - q)*17 + 3, a = k*1.9 + q*3.4 - t*0.5; mote(c, 4.5 + Math.cos(a)*r, -4.2 + Math.sin(a)*r*0.58, 0.55, k % 2 ? "150,255,235" : "180,150,255", Math.sin(q*Math.PI)); }
        [[-5.4, -8.6, 0.7], [13.6, -1.2, 2.5]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#eafffa")); } },

    run: { hl:0.22, shd:"0,0,0", lin:"rgba(90,184,255,.5)", stitch:"rgba(159,232,255,.5)", gl:"#5ab8ff", midGlow:1, tr:["#ffffff", "#9fe8ff", "#3d8bff"], out:"#0b0e16", lace:"#9fe8ff", heel:"rgba(8,12,22,.4)", toe:"rgba(255,255,255,.07)", box:[-16, -21.5, 22, 8.5],
      up: c => grad(c, 0, -11, 0, 2, ["#465066", "#252c3c", "#10141d"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#c8f2ff", "#3d8bff", "#1a3fb0"]),
      pat(c, t, li, big){   // yontma taş levhalar, sırayla tutuşan oyma rünler, arması çevresinde dönen mühür
        [[[-8, -12.6], [-1.6, -12.6], [-2.6, -4.2], [-8, -3.4]], [[-2.6, -4.2], [5.4, -3.4], [4.6, 2.4], [-3.6, 2.4]], [[5.4, -3.4], [12.2, -2.6], [11, 2.4], [4.6, 2.4]], [[-1.6, -12.6], [6, -12.6], [5.4, -3.4], [-2.6, -4.2]]].forEach((p, i) => { poly(c, p, `rgba(255,255,255,${[0.07, 0.03, 0.09, 0.05][i]})`); path(c, p); c.closePath(); c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = big ? 0.24 : 0.38; c.stroke(); });
        if(big) for(let i = 0; i < 26; i++) dot(c, -8 + rnd(i + 2)*26, -12 + rnd(i + 31)*14, 0.12 + rnd(i + 7)*0.12, i % 2 ? "rgba(255,255,255,.14)" : "rgba(0,0,0,.25)");
        [[-5.6, -8.6, 1.5], [-5.4, -1, 1.25], [-0.4, -8.2, 1.4], [7.6, -1.2, 1.15], [10.2, 0.2, 1.05], [14, 0.6, 0.95]].forEach(([x, y, s], i) => glyph(c, i, x, y, s, "#7fd0ff", big ? 0.2 : 0.32, Math.max(0, Math.sin(t*1.7 - i*1.05 + li))**2, true));
        c.save(); c.translate(2.4, -1.3); c.rotate(t*0.6 + li); c.strokeStyle = "rgba(127,208,255,.85)"; c.lineWidth = big ? 0.18 : 0.3; c.beginPath(); c.arc(0, 0, 4.1, 0, Math.PI*2); c.stroke(); c.setLineDash([0.5, 1.64]); c.lineWidth = big ? 0.5 : 0.7; c.beginPath(); c.arc(0, 0, 4.7, 0, Math.PI*2); c.stroke(); c.setLineDash([]); c.restore();
        halo(c, 2.4, -1.3, 6.4, `rgba(90,184,255,${0.4 + 0.15*Math.sin(t*3 + li)})`, "rgba(90,184,255,0)"); },
      midFx(c, t, li){ for(let i = 0; i < 9; i++){ const a = Math.max(0, Math.sin(t*3 - i*0.8 + li)); c.fillStyle = `rgba(255,255,255,${0.2 + 0.8*a})`; c.fillRect(-7.2 + i*2.9, 2.5, 0.35, 0.9); c.fillRect(-6.5 + i*2.9, 2.5, 1.2, 0.3); } },
      back(c, t, li, air){   // mavi ışıma; çevresinde dönen rün taşlarının arka yarısı
        halo(c, 4.5, -3, 17, `rgba(90,170,255,${0.2 + 0.08*Math.sin(t*2.2 + li)})`, "rgba(90,170,255,0)");
        for(let k = 0; k < 4; k++){ const a = t*(air > 4 ? 2.6 : 1.1) + k*Math.PI/2 + li; if(Math.sin(a) < 0) glyph(c, k + 1, 4.5 + Math.cos(a)*15.5, -5 + Math.sin(a)*3.6 + Math.sin(t*2 + k)*0.5, 1.15, "#7fd0ff", 0.26, 0.55, false); } },
      emb(c, t){ const tt = t || 0; dot(c, 4.5, -2.1, 2.75, "#0b0e16"); c.strokeStyle = "#7fd0ff"; c.lineWidth = 0.26; c.beginPath(); c.arc(4.5, -2.1, 2.55, 0, Math.PI*2); c.stroke();
        c.save(); c.translate(4.5, -2.1); c.rotate(-tt*0.8); glowLine(c, [[0, -2.1], [1.82, 1.05], [-1.82, 1.05], [0, -2.1]], "#7fd0ff", 0.18, 0.95); c.restore();
        halo(c, 4.5, -2.1, 1.7, "rgba(255,255,255,.95)", "rgba(127,208,255,0)"); c.fillStyle = "#0b0e16"; c.beginPath(); c.ellipse(4.5, -2.1, 0.3, 0.7, 0, 0, Math.PI*2); c.fill(); },
      front(c, t, li, air){   // yakada mavi alev, öndeki rün taşları, yükselen ışık taneleri
        for(let k = 0; k < 6; k++) flame(c, -6 + k*1.5, -10.4 + (k > 3 ? 0.5 : 0), 2.6 + Math.sin(t*7 + k*2.1 + li)*1.1 + (air > 4 ? 1.8 : 0), 0.85, "rgba(255,255,255,.95)", "rgba(61,139,255,.8)");
        for(let k = 0; k < 4; k++){ const a = t*(air > 4 ? 2.6 : 1.1) + k*Math.PI/2 + li; if(Math.sin(a) >= 0){ const x = 4.5 + Math.cos(a)*15.5, y = -5 + Math.sin(a)*3.6 + Math.sin(t*2 + k)*0.5; halo(c, x, y, 2.6, "rgba(127,208,255,.5)", "rgba(127,208,255,0)"); glyph(c, k + 1, x, y, 1.5, "#bfe8ff", 0.3, 1, false); } }
        for(let k = 0; k < 3; k++){ const q = (t*0.4 + k/3 + li*0.2) % 1; mote(c, -6 + ((k*8.3 + li*4) % 22), -4 - q*14, 0.55, "150,215,255", Math.sin(q*Math.PI)); } } },

    blok: { plain:1, shd:"40,30,20", lin:"rgba(60,50,40,.35)", gl:"rgba(0,0,0,0)", tr:["#ffffff", "#7fd8c0"], out:"#e3a05c", lace:"#2a2a33", heel:"#7fd8c0", toe:"#ffb59a", stitch:"rgba(42,42,51,.55)",
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#f6f3ec", "#e4dfd2"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#ece8de"]),
      pat(c, t, li, big){   // renk blokları: lila yaka, sarı yan şerit, kenar dikişleri
        poly(c, [[-9, -12.6], [6.4, -12.6], [4.9, -8.3], [1.4, -7.4], [-2.4, -7.6], [-9, -6.6]], "#b9a6ff");
        poly(c, [[-0.2, 2.4], [2.5, 2.4], [6.5, -5.6], [3.8, -5.6]], "#ffd45e"); dot(c, 8.6, 0.2, 1.15, "#ffd45e");
        [[[-9, -6.6], [-2.4, -7.6], [1.4, -7.4], [4.9, -8.3]], [[-0.2, 2.4], [3.8, -5.6]], [[2.5, 2.4], [6.5, -5.6]]].forEach(p => line(c, p, "rgba(42,42,51,.75)", big ? 0.2 : 0.32));
        if(big){ c.strokeStyle = "rgba(0,0,0,.05)"; c.lineWidth = 0.1; c.beginPath(); for(let x = -24; x < 20; x += 0.8){ c.moveTo(x, 2.4); c.lineTo(x + 9, -12.6); } c.stroke(); } },
      midFx(c){ c.fillStyle = "#7fd8c0"; c.fillRect(-8.5, 2.5, 13, 0.55); c.fillStyle = "#ffb59a"; c.fillRect(4.5, 2.5, 14, 0.55); } },

    retro: { plain:1, shd:"60,40,10", lin:"rgba(120,80,30,.4)", gl:"rgba(0,0,0,0)", tr:["#fff6e0", "#d94a3a"], out:"#b9722e", lace:"#fffaf0", heel:"#1f3a7a", toe:"rgba(255,255,255,.6)", stitch:"rgba(120,80,30,.6)",
      up: c => grad(c, 0, -11, 0, 2, ["#fffaf0", "#f3e6c8", "#dcc9a0"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fffdf6", "#efe2c4"]),
      pat(c, t, li, big){   // üç renkli yan şerit, burunda havalandırma delikleri, topukta yıldız
        [[0.6, "#d94a3a"], [2.6, "#1f3a7a"], [4.6, "#e8a92b"]].forEach(([x, col]) => { poly(c, [[x, 2.4], [x + 1.35, 2.4], [x + 5.4, -6.2], [x + 4.05, -6.2]], col); line(c, [[x + 0.1, 2.4], [x + 4.15, -6.2]], "rgba(0,0,0,.18)", big ? 0.12 : 0.2); });
        for(let i = 0; i < 9; i++) dot(c, 12.2 + (i % 3)*1.25 + Math.floor(i/3)*0.4, -1.6 + Math.floor(i/3)*1, big ? 0.2 : 0.28, "rgba(120,80,30,.55)");
        },
      midFx(c){ c.fillStyle = "#d94a3a"; c.fillRect(-8.5, 2.55, 27, 0.5); },
      front(c){ star5(c, -5.3, -1.3, 1.45, "#fffaf0"); } },

  });

  /* ---------- 12 Ara 2026 (kullanıcı: "eşsiz 2 tane daha ayakkabı yapalım, mor siyah bir şey; çok detaylı, en ince detayına kadar;
     her enderliğe 2'şer tane daha çok detaylı güzel ayakkabı" · "her segment atladığında yeni detaylar gelsin"): sekiz yeni takım.
     Nadir: Orman, Şeker · Epik: Zehir, Çark · Mitik: Ay Işığı, Siber · Eşsiz: Hiçlik (mor-siyah), Göksel. ---------- */
  function leaf(c, x, y, len, rot, col, vein){ c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len*0.5, -len*0.42, len, 0); c.quadraticCurveTo(len*0.5, len*0.42, 0, 0); c.fillStyle = col; c.fill(); if(vein) line(c, [[0.1*len, 0], [0.9*len, 0]], vein, len*0.06); c.restore(); }
  function ell(c, x, y, rx, ry, rot, col){ c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI*2); c.fill(); }
  function gear(c, x, y, r, n, rot, col, edge, w){ c.save(); c.translate(x, y); c.rotate(rot); c.beginPath();
    for(let i = 0; i < n; i++){ const a = i*Math.PI*2/n, d = Math.PI/n; [[a - d*0.5, r], [a - d*0.3, r*1.24], [a + d*0.3, r*1.24], [a + d*0.5, r]].forEach(([b, q], k) => { const X = Math.cos(b)*q, Y = Math.sin(b)*q; i || k ? c.lineTo(X, Y) : c.moveTo(X, Y); }); }
    c.closePath(); c.fillStyle = col; c.fill(); if(edge){ c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
    dot(c, 0, 0, r*0.62, "rgba(0,0,0,.3)"); for(let i = 0; i < 3; i++){ const a = i*Math.PI/3; line(c, [[Math.cos(a)*r*0.6, Math.sin(a)*r*0.6], [-Math.cos(a)*r*0.6, -Math.sin(a)*r*0.6]], col, r*0.16); }
    dot(c, 0, 0, r*0.26, col); dot(c, 0, 0, r*0.1, "rgba(0,0,0,.55)"); c.restore(); }
  function crescent(c, x, y, r, rot, col){ c.save(); c.translate(x, y); c.rotate(rot); c.beginPath(); c.arc(0, 0, r, Math.PI*0.5, Math.PI*1.5); c.bezierCurveTo(-r*0.75, -r*0.45, -r*0.75, r*0.45, 0, r); c.closePath(); c.fillStyle = col; c.fill(); c.restore(); }
  function phase(c, x, y, r, p, col){ dot(c, x, y, r, "#1a2250"); c.fillStyle = col; c.beginPath();   // ay evresi: 0 hilal, 1 yarım, 2 dolunay, 3 yarım, 4 hilal
    if(p === 2) c.arc(x, y, r, 0, Math.PI*2);
    else { const s = p > 2 ? -1 : 1; c.moveTo(x, y - r); c.bezierCurveTo(x + s*r*1.33, y - r, x + s*r*1.33, y + r, x, y + r); if(p === 0 || p === 4) c.bezierCurveTo(x + s*r*0.6, y + r*0.5, x + s*r*0.6, y - r*0.5, x, y - r); else c.closePath(); }
    c.fill(); }
  function shard(c, x, y, w, h, rot, gl){ c.save(); c.translate(x, y); c.rotate(rot); poly(c, [[-w, 0], [-w*0.55, -h*0.72], [0, -h], [0, 0]], "#b06cff"); poly(c, [[0, 0], [0, -h], [w*0.6, -h*0.66], [w, 0]], "#5a1fb0");
    poly(c, [[-w*0.55, -h*0.72], [0, -h], [0, -h*0.5]], `rgba(255,255,255,${0.35 + 0.5*gl})`); line(c, [[0, 0], [0, -h]], "rgba(240,220,255,.7)", Math.min(0.2, w*0.16)); c.restore(); }
  function voidOrbit(c, t, li, front, air){ for(let k = 0; k < 5; k++){ const a = t*(air > 4 ? 2.4 : 1) + k*Math.PI*2/5 + li; if((Math.sin(a) >= 0) !== front) continue;
      const x = 4.5 + Math.cos(a)*17, y = -4 + Math.sin(a)*4.6 + Math.sin(t*2 + k)*0.5; halo(c, x, y, 2.4, "rgba(190,110,255,.5)", "rgba(190,110,255,0)");
      c.save(); c.translate(x, y); c.rotate(a*1.7 + k); poly(c, [[0, -1.5], [0.7, 0], [0, 1.5], [-0.7, 0]], "#b06cff"); poly(c, [[0, -1.5], [0.7, 0], [0, 0]], "#f0dcff"); poly(c, [[0, 1.5], [-0.7, 0], [0, 0]], "#4a148c"); c.restore(); } }
  function sunOrbit(c, t, li, front, air){ for(let k = 0; k < 3; k++){ const a = -t*(air > 4 ? 2.2 : 0.9) + k*Math.PI*2/3 + li; if((Math.sin(a) >= 0) !== front) continue;
      const x = 4.5 + Math.cos(a)*16.5, y = -4.5 + Math.sin(a)*4.2; halo(c, x, y, 3, "rgba(255,236,150,.75)", "rgba(255,236,150,0)");
      c.save(); c.translate(x, y); c.rotate(t*1.5 + k); spark(c, 0, 0, 1.9, "#fff3b8"); c.rotate(Math.PI/4); spark(c, 0, 0, 1.2, "#ffffff"); c.restore(); dot(c, x, y, 0.5, "#ffffff"); } }
  Object.assign(FX, {
    orman: { hl:0.4, shd:"10,40,10", lin:"rgba(20,60,25,.6)", stitch:"rgba(233,245,200,.7)", gl:"#9be86a", tr:["#eaffc0", "#7fd45a", "#2f7a3c"], out:"#3a2412", lace:"#e9f5c8", heel:"rgba(70,45,20,.55)", toe:"rgba(233,245,200,.2)", box:[-15, -20, 21.5, 8],
      up: c => grad(c, 0, -11, 0, 2, ["#6cc060", "#2f7a3c", "#134a26"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#f0e6c8", "#c9a56a", "#8a6234"]),
      pat(c, t, li, big){   // üst üste binen yapraklar, sayayı dolanan sarmaşık, çiçekler, gezinen güneş lekeleri
        for(let r = 0; r < 5; r++) for(let i = 0; i < 9; i++){ const x = -8.5 + i*3.1 + (r % 2)*1.5, y = -11 + r*3.1, sw = Math.sin(t*1.6 + i*0.9 + r*1.7 + li)*0.12; leaf(c, x, y, 3.3, 0.5 + sw + (i % 2)*0.25, ["#3f9a48", "#2c7d3a", "#58b356", "#236b33"][(i + r*3) % 4], big ? "rgba(210,245,170,.5)" : 0); }
        for(let k = 0; k < 3; k++) halo(c, -6 + ((k*9 + t*0.8 + li*3) % 26), -8 + k*3.4 + Math.sin(t + k)*0.6, 3.4, "rgba(240,255,170,.4)", "rgba(240,255,170,0)");
        const V = []; for(let x = -8; x <= 17; x += 1) V.push([x, -1.6 + Math.sin(x*0.55 + 1)*1.5 - (x < 2 ? (2 - x)*0.45 : 0)]);
        line(c, V, "#5a3a1a", big ? 0.5 : 0.7); line(c, V, "rgba(190,150,90,.6)", big ? 0.16 : 0.24);
        V.forEach(([x, y], i) => { if(i % 3 === 1){ leaf(c, x, y, 1.9, -1.1 + Math.sin(t*2 + i)*0.2, "#a6e06a", big ? "rgba(40,90,30,.6)" : 0); leaf(c, x, y, 1.6, 1 + Math.sin(t*2 + i + 1)*0.2, "#8fd058", 0); } if(i % 6 === 4) blossom(c, x, y - 0.3, 0.75, t*0.3 + i, "#fff6c8", "#ffb347"); });
        if(big) [[-4.6, 0.6], [11.8, 0.9]].forEach(([x, y]) => { c.fillStyle = "#f4ead0"; c.fillRect(x - 0.2, y - 0.2, 0.4, 1.2); c.fillStyle = "#e0503a"; c.beginPath(); c.arc(x, y - 0.1, 0.8, Math.PI, 0); c.fill(); dot(c, x - 0.3, y - 0.45, 0.14, "#fff"); dot(c, x + 0.3, y - 0.35, 0.12, "#fff"); }); },
      midFx(c, t, li, big){ c.strokeStyle = "rgba(90,55,20,.5)"; c.lineWidth = 0.18; c.beginPath(); for(let k = 0; k < 3; k++){ c.moveTo(-8.5, 2 + k*0.7); c.bezierCurveTo(0, 1.6 + k*0.7, 8, 2.6 + k*0.7, 18.5, 2.1 + k*0.7); } c.stroke();
        c.fillStyle = "#58b356"; for(let x = -8; x < 18; x += 1.7){ c.beginPath(); c.arc(x + 0.4, 1.2, 0.75 + rnd(x + 5)*0.35, 0, Math.PI); c.fill(); } },
      back(c, t, li){ halo(c, 4.5, -3, 15.5, `rgba(150,235,110,${0.2 + 0.07*Math.sin(t*2 + li)})`, "rgba(150,235,110,0)"); },
      emb(c, t){ const tt = t || 0; dot(c, 4.5, -2.1, 2.7, "#134a26"); c.strokeStyle = "#d8f5a0"; c.lineWidth = 0.24; c.beginPath(); c.arc(4.5, -2.1, 2.6, 0, Math.PI*2); c.stroke();
        leaf(c, 2.9, -0.7, 3.9, -0.72 + Math.sin(tt*1.5)*0.06, "#a6e06a", "#2f7a3c"); dot(c, 5.3, -3.1, 0.34, "rgba(255,255,255,.9)"); },
      front(c, t, li, air){   // yakada filiz, çevrede ateşböcekleri; sıçrayınca dökülen yapraklar
        c.save(); c.translate(-5.4, -11.4); c.rotate(Math.sin(t*2.2 + li)*0.18); line(c, [[0, 0], [-0.3, -2.6]], "#3f9a48", 0.36); leaf(c, -0.3, -2.6, 2.4, -0.5, "#a6e06a", "#2f7a3c"); leaf(c, -0.2, -1.6, 2, -2.5, "#7fd45a", "#2f7a3c"); c.restore();
        for(let k = 0; k < 4; k++){ const a = t*0.7 + k*1.7 + li*2; mote(c, 4.5 + Math.cos(a)*(11 + k*1.5), -6 + Math.sin(a*1.3 + k)*6, 0.6, "230,255,140", 0.35 + 0.65*Math.abs(Math.sin(t*3.2 + k*1.9))); }
        if(air > 4) for(let k = 0; k < 3; k++){ const q = (t*0.9 + k/3) % 1; leaf(c, -4 + k*7 + Math.sin(t*3 + k)*1.5, 6 + q*10, 1.8, t*3 + k*2, `rgba(166,224,106,${1 - q})`, 0); }
        [[10.6, -3, 0.4], [-2, -6.5, 2.3]].forEach(([x, y, p]) => spark(c, x, y, 1.8*TW(t, p + li), "#f4ffd0")); } },

    seker: { hl:0.75, shd:"160,30,90", lin:"rgba(200,53,110,.5)", stitch:"rgba(255,255,255,.9)", gl:"#ff9cc8", tr:["#ffffff", "#ff9cc8", "#7fe8d0"], out:"#c8356e", lace:"#ffffff", heel:"rgba(127,232,208,.75)", toe:"rgba(255,255,255,.5)", box:[-15, -20.5, 22.5, 8],
      up: c => grad(c, 0, -11, 0, 2, ["#ffe0ef", "#ff9cc8", "#f0609c"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#e8fff6"]),
      pat(c, t, li, big){   // renkli şeker serpintisi, yakadan sarkan krema
        const SP = ["#ffe066", "#7fe8d0", "#ffffff", "#b68cff", "#ff5a7a", "#6bb8ff"];
        for(let i = 0; i < 34; i++){ const x = -8 + rnd(i + 3)*25, y = -6 + rnd(i + 57)*8, a = rnd(i + 11)*3.1 + Math.sin(t*1.4 + i)*0.25; line(c, [[x - Math.cos(a)*0.55, y - Math.sin(a)*0.55], [x + Math.cos(a)*0.55, y + Math.sin(a)*0.55]], SP[i % 6], big ? 0.3 : 0.42); }
        const D = [[6.2, 1.2], [4.2, 3.2], [2.2, 1.6], [0.2, 4.2], [-1.8, 2.2], [-3.8, 3.6], [-5.8, 1.4], [-7.6, 2.8]], LN = i => D[i][1] + Math.sin(t*1.3 + i*1.7 + li)*0.45, Y0 = x => -8.2 + (x > 3 ? (x - 3)*0.5 : 0);
        c.fillStyle = "#fffaf2"; c.beginPath(); c.moveTo(-9, -13); c.lineTo(8, -13); c.lineTo(8, -5.6);
        D.forEach(([x], i) => { const y0 = Y0(x), len = LN(i); c.lineTo(x + 0.9, y0); c.lineTo(x + 0.62, y0 + len); c.arc(x, y0 + len, 0.62, 0, Math.PI); c.lineTo(x - 0.9, y0); }); c.lineTo(-9, -8.2); c.closePath(); c.fill();
        c.strokeStyle = "rgba(240,150,180,.5)"; c.lineWidth = big ? 0.16 : 0.26; D.forEach(([x], i) => { c.beginPath(); c.arc(x, Y0(x) + LN(i), 0.36, 0.3, 1.4); c.stroke(); }); },
      midFx(c, t, li){ c.fillStyle = "#ff5a7a"; const o = (t*1.6 + li) % 2.4; for(let x = -12 + o; x < 20; x += 2.4){ c.beginPath(); c.moveTo(x, 4.5); c.lineTo(x + 1.2, 4.5); c.lineTo(x + 2.6, 1.1); c.lineTo(x + 1.4, 1.1); c.closePath(); c.fill(); } },
      back(c, t, li){ halo(c, 4.5, -3, 15.5, `rgba(255,160,205,${0.22 + 0.07*Math.sin(t*2 + li)})`, "rgba(255,160,205,0)"); },
      emb(c, t){ const tt = t || 0; line(c, [[4.5, -2.1], [3.2, 1.1]], "#fffaf2", 0.42); dot(c, 4.5, -2.1, 2.5, "#ffffff"); swirl(c, 4.5, -2.1, 1.85, 1, tt*1.6, ["#ff5a7a", "#7fe8d0"], 0.42);
        c.strokeStyle = "#ff9cc8"; c.lineWidth = 0.2; c.beginPath(); c.arc(4.5, -2.1, 2.5, 0, Math.PI*2); c.stroke(); dot(c, 3.7, -2.9, 0.4, "rgba(255,255,255,.9)"); },
      front(c, t, li, air){   // yakada kiraz, çevrede dönen şekerler
        line(c, [[-1.4, -11.2], [-0.6, -13.6], [0.6, -14.2]], "#3f9a48", 0.3); dot(c, -1.4, -10.9, 1.25, "#e0113a"); dot(c, -1.8, -11.3, 0.36, "rgba(255,255,255,.85)");
        for(let k = 0; k < 3; k++){ const a = t*0.8 + k*2.1 + li*1.5, col = ["#ff5a7a", "#7fe8d0", "#ffe066"][k]; c.save(); c.translate(4.5 + Math.cos(a)*15.5, -6.5 + Math.sin(a)*4 + Math.sin(t*2 + k)*0.6); c.rotate(a*1.5);
          poly(c, [[-1, 0], [-2, -0.8], [-2, 0.8]], col); poly(c, [[1, 0], [2, -0.8], [2, 0.8]], col); ell(c, 0, 0, 1.1, 0.85, 0, col); line(c, [[-0.3, -0.75], [-0.3, 0.75]], "rgba(255,255,255,.85)", 0.26); line(c, [[0.4, -0.7], [0.4, 0.7]], "rgba(255,255,255,.85)", 0.26); c.restore(); }
        if(air > 4) for(let k = 0; k < 6; k++){ const q = (t*1.1 + k/6) % 1; dot(c, -5 + k*3.6, 6 + q*11, 0.4, ["#ffe066", "#7fe8d0", "#ff5a7a"][k % 3]); }
        [[-4.6, -7, 0.2], [12.6, -1.6, 1.8], [7, -5.4, 3.3]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#ffffff")); } },

    zehir: { hl:0.3, shd:"0,0,0", lin:"rgba(157,255,42,.45)", stitch:"rgba(200,255,120,.55)", gl:"#9dff2a", midGlow:1, tr:["#f2ffb8", "#9dff2a", "#2a7a10"], out:"#060a04", lace:"#c8ff78", heel:"rgba(0,0,0,.35)", toe:"rgba(255,255,255,.06)", box:[-15, -22, 21.5, 11],
      up: c => grad(c, 0, -11, 0, 2, ["#34481f", "#162012", "#070a06"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#f2ffb8", "#9dff2a", "#2f8a10"]),
      pat(c, t, li, big){   // yılan pulları, atan zehir damarları, yakadan süzülen ve damlayan zehir
        c.lineWidth = big ? 0.2 : 0.32; for(let r = 0; r < 8; r++) for(let x = -9 + (r % 2)*1.25; x < 18; x += 2.5){ const y = -11.4 + r*1.85; c.strokeStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.arc(x, y, 1.25, 0.15, Math.PI - 0.15); c.stroke();
          if(big){ c.strokeStyle = "rgba(190,255,120,.16)"; c.beginPath(); c.arc(x, y + 0.35, 1.25, 0.7, Math.PI - 0.7); c.stroke(); } }
        const pu = 0.6 + 0.4*Math.sin(t*2.6 + li);
        [[[-7.5, -7], [-5.6, -3.4], [-3, -1], [-3.4, 2]], [[2, -9.6], [3.4, -6.2], [6.2, -4.4], [7, -1.4], [9.6, 1.8]], [[6.2, -4.4], [9.4, -3], [12.6, -1.4], [15.6, 0.6]], [[7, -1.4], [5.6, 0.8]], [[12.6, -1.4], [12, 1.6]]].forEach(p => glowLine(c, p, "#9dff2a", big ? 0.2 : 0.32, pu));
        c.fillStyle = grad(c, 0, -12, 0, -3, ["#e6ff7a", "#7de01a"]); c.beginPath(); c.moveTo(-9, -13); c.lineTo(8, -13); c.lineTo(8, -6.4);
        [[5, 2.4], [2.6, 5.2], [0.4, 2], [-2, 6.4], [-4.4, 3], [-6.8, 4.4]].forEach(([x, l], i) => { const len = l*(0.7 + 0.3*Math.sin(t*1.1 + i*2.1 + li)), y0 = -9 + (x > 3 ? (x - 3)*0.5 : 0); c.lineTo(x + 1.1, y0); c.quadraticCurveTo(x + 0.4, y0 + 0.6, x + 0.5, y0 + len); c.arc(x, y0 + len, 0.5, 0, Math.PI); c.quadraticCurveTo(x - 0.4, y0 + 0.6, x - 1.1, y0); });
        c.lineTo(-9, -9); c.closePath(); c.fill();
        for(let k = 0; k < 3; k++){ const q = (t*0.6 + k/3 + li*0.2) % 1; ell(c, [2.6, -2, -6.8][k], -3 + q*6, 0.4, 0.62, 0, `rgba(190,255,90,${1 - q})`); }
        if(big) [[4.2, -10.8], [-0.6, -10.4], [-5.4, -10.9]].forEach(([x, y]) => dot(c, x, y, 0.3, "rgba(255,255,255,.7)")); },
      midFx(c, t, li){ for(let k = 0; k < 7; k++){ const q = (t*0.5 + k*0.37 + li*0.2) % 1, x = -8 + ((k*4.1 + li*3) % 26); c.strokeStyle = `rgba(255,255,255,${0.9*(1 - q)})`; c.lineWidth = 0.18; c.beginPath(); c.arc(x, 4.2 - q*3, 0.3 + q*0.4, 0, Math.PI*2); c.stroke(); } },
      back(c, t, li){   // yeşil ışıma, yükselen zehir buharı
        halo(c, 4.5, -3, 16.5, `rgba(157,255,42,${0.2 + 0.08*Math.sin(t*2.4 + li)})`, "rgba(157,255,42,0)");
        for(let k = 0; k < 4; k++){ const q = (t*0.35 + k/4 + li*0.13) % 1, x = 6 + k*3.4 + Math.sin(t*1.5 + k*2)*1.6*q, y = -6 - q*10 + k*1.2, s = 1 + q*2.2; c.fillStyle = `rgba(170,255,90,${0.34*(1 - q)})`; c.beginPath(); c.arc(x, y, s, 0, Math.PI*2); c.arc(x + s*0.8, y - s*0.5, s*0.7, 0, Math.PI*2); c.fill(); } },
      emb(c, t){ const tt = t || 0; dot(c, 4.5, -2.1, 2.75, "#060a04"); c.strokeStyle = "#c8ff78"; c.lineWidth = 0.24; c.beginPath(); c.arc(4.5, -2.1, 2.65, 0, Math.PI*2); c.stroke();   // kaynayan iksir şişesi
        c.beginPath(); c.moveTo(4, -4); c.lineTo(5, -4); c.lineTo(5, -2.9); c.lineTo(6.3, -0.7); c.quadraticCurveTo(6.4, -0.2, 5.9, -0.2); c.lineTo(3.1, -0.2); c.quadraticCurveTo(2.6, -0.2, 2.7, -0.7); c.lineTo(4, -2.9); c.closePath(); c.fillStyle = "rgba(255,255,255,.14)"; c.fill(); c.strokeStyle = "#e8ffd0"; c.lineWidth = 0.2; c.stroke();
        c.beginPath(); c.moveTo(3.35, -1.8); c.lineTo(5.65, -1.8); c.lineTo(6.3, -0.7); c.quadraticCurveTo(6.4, -0.2, 5.9, -0.2); c.lineTo(3.1, -0.2); c.quadraticCurveTo(2.6, -0.2, 2.7, -0.7); c.closePath(); c.fillStyle = "#9dff2a"; c.fill();
        for(let k = 0; k < 2; k++){ const q = (tt*0.9 + k*0.5) % 1; dot(c, 4.1 + k*0.8, -0.6 - q*1.2, 0.2 + q*0.12, `rgba(255,255,255,${1 - q})`); } line(c, [[3.8, -4.1], [5.2, -4.1]], "#e8ffd0", 0.3); },
      front(c, t, li, air){   // tabandan damlayan zehir, yükselen kabarcıklar
        for(let k = 0; k < 4; k++){ const q = (t*0.55 + k/4 + li*0.21) % 1, x = -5 + k*5.6, y = 5.6 + q*q*(air > 4 ? 16 : 4.5); c.fillStyle = `rgba(170,255,60,${0.95*(1 - q*q)})`; c.beginPath(); c.moveTo(x, y - 1.3); c.quadraticCurveTo(x + 0.75, y + 0.2, x, y + 0.6); c.quadraticCurveTo(x - 0.75, y + 0.2, x, y - 1.3); c.fill(); }
        for(let k = 0; k < 4; k++){ const q = (t*0.4 + k/4 + li*0.17) % 1, x = 6 + ((k*4.3 + li*4) % 13) + Math.sin(t*2 + k)*0.8, y = -5 - q*13, r = 0.5 + q*0.7, a = Math.sin(q*Math.PI); c.strokeStyle = `rgba(200,255,120,${a})`; c.lineWidth = 0.22; c.beginPath(); c.arc(x, y, r, 0, Math.PI*2); c.stroke(); dot(c, x - r*0.3, y - r*0.3, r*0.2, `rgba(255,255,255,${a})`); }
        [[-4.4, -5, 0.5], [11.4, -2, 2.2]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#eaffb0")); } },

    cark: { hl:0.55, shd:"50,20,0", lin:"rgba(60,30,8,.6)", stitch:"rgba(255,226,160,.7)", gl:"#ffb347", tr:["#fff0c8", "#e0a04a", "#7a4a1a"], out:"#2c1a0a", lace:"#f4d48a", heel:0, toe:c => grad(c, 11, -4, 18, 2, ["#f4d48a", "#a8742a"]), box:[-20.5, -21.5, 21.5, 8],
      up: c => grad(c, 0, -11, 0, 2, ["#e0aa62", "#9a6226", "#4a2a10"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#f4d48a", "#c08a3a", "#6a441a"]),
      pat(c, t, li, big){   // perçinli levhalar, cam ardında birbirini çeviren dişliler, boru, titreyen basınç göstergesi
        [[[-8, -12.6], [-1, -12.6], [-1.6, -5.6], [-8, -5]], [[-1, -12.6], [6, -12.6], [5, -6.4], [-1.6, -5.6]], [[5, -6.4], [12.4, -3.4], [12, 2.4], [6.4, 2.4]]].forEach((p, i) => { poly(c, p, `rgba(255,236,190,${[0.1, 0.03, 0.08][i]})`); path(c, p); c.closePath(); c.strokeStyle = "rgba(40,20,5,.55)"; c.lineWidth = big ? 0.22 : 0.36; c.stroke(); });
        const sp = t*1.4 + li, ew = big ? 0.16 : 0.26;
        c.save(); c.beginPath(); c.roundRect(-7, -4.8, 6.5, 6.6, 1.1); c.fillStyle = "#1c1008"; c.fill(); c.clip();
        gear(c, -4.4, -1.6, 2, 10, sp, "#e0a04a", "rgba(60,30,8,.8)", ew); gear(c, -1.8, -3.5, 1.1, 6, -sp*10/6 + 0.3, "#c9ccd6", "rgba(40,44,54,.8)", ew); gear(c, -1.7, 0.4, 1.2, 6, -sp*10/6, "#f4d48a", "rgba(60,30,8,.8)", ew);
        c.fillStyle = "rgba(255,255,255,.1)"; c.beginPath(); c.moveTo(-7, -4.8); c.lineTo(-4, -4.8); c.lineTo(-7, 0); c.closePath(); c.fill(); c.restore();
        c.strokeStyle = "#f4d48a"; c.lineWidth = big ? 0.34 : 0.5; c.beginPath(); c.roundRect(-7, -4.8, 6.5, 6.6, 1.1); c.stroke();
        line(c, [[-2, -4.8], [-2, -7.2], [3, -7.2]], "#5a3a16", big ? 0.9 : 1.1); line(c, [[-2.2, -4.8], [-2.2, -7.4], [3, -7.4]], "rgba(255,226,160,.6)", 0.2);
        [[-4.6, -11.4], [2.6, -11.4], [-6.6, -6.2], [4.2, -5.4], [8.6, -3.6], [6.6, 1.6], [11.6, 1.6]].forEach(([x, y]) => { dot(c, x, y, big ? 0.36 : 0.46, "#f4d48a"); dot(c, x - 0.1, y - 0.1, 0.16, "rgba(255,255,255,.8)"); });
        dot(c, 9.2, -0.7, 1.75, "#f4d48a"); dot(c, 9.2, -0.7, 1.4, "#fffaf0"); if(big) for(let k = 0; k < 7; k++){ const a = Math.PI + k*Math.PI/6; line(c, [[9.2 + Math.cos(a)*1.05, -0.7 + Math.sin(a)*1.05], [9.2 + Math.cos(a)*1.3, -0.7 + Math.sin(a)*1.3]], "#4a2a10", 0.1); }
        const na = Math.PI*1.5 + Math.sin(t*2.2 + li)*0.9 + Math.sin(t*9)*0.08; line(c, [[9.2, -0.7], [9.2 + Math.cos(na)*1.15, -0.7 + Math.sin(na)*1.15]], "#d0241a", 0.2); dot(c, 9.2, -0.7, 0.22, "#4a2a10"); },
      midFx(c, t, li){ for(let i = 0; i < 10; i++){ dot(c, -7.4 + i*2.75, 2.8, 0.36, "#fff0c8"); dot(c, -7.4 + i*2.75, 2.8, 0.16, "#6a441a"); } c.fillStyle = "rgba(255,255,255,.55)"; c.fillRect(-6 + ((t*6 + li*4) % 22), 3.5, 2.6, 0.4); },
      back(c, t, li, air, big){   // topuğun arkasında dönen büyük dişli, egzozdan çıkan buhar
        halo(c, 4.5, -3, 15.5, `rgba(255,170,70,${0.18 + 0.06*Math.sin(t*2 + li)})`, "rgba(255,170,70,0)");
        gear(c, -9.4, -5.4, 4.2, 12, -t*(air > 4 ? 3 : 0.9) - li, "#b8742a", "rgba(60,30,8,.85)", big ? 0.2 : 0.32);
        c.fillStyle = "#6a6f7a"; c.fillRect(-10.6, 0.6, 3.4, 1.5); c.fillStyle = "#3a3f4a"; c.fillRect(-11.2, 0.3, 0.9, 2.1);
        for(let k = 0; k < 4; k++){ const q = (t*0.6 + k/4 + li*0.13) % 1; c.globalAlpha = 0.6*(1 - q); cloud(c, -12 - q*7, 1.2 - q*5 + Math.sin(t*2 + k)*0.4, 0.6 + q*1.1, "#fff6e6", 0); } c.globalAlpha = 1; },
      emb(c, t){ const tt = t || 0; dot(c, 4.5, -2.1, 2.75, "#4a2a10"); dot(c, 4.5, -2.1, 2.4, "#fffaf0"); c.strokeStyle = "#f4d48a"; c.lineWidth = 0.3; c.beginPath(); c.arc(4.5, -2.1, 2.6, 0, Math.PI*2); c.stroke();   // çalışan saat
        for(let k = 0; k < 12; k++){ const a = k*Math.PI/6; line(c, [[4.5 + Math.cos(a)*1.9, -2.1 + Math.sin(a)*1.9], [4.5 + Math.cos(a)*2.2, -2.1 + Math.sin(a)*2.2]], "#4a2a10", k % 3 ? 0.1 : 0.2); }
        const H = (a, r, col, w) => line(c, [[4.5, -2.1], [4.5 + Math.sin(a)*r, -2.1 - Math.cos(a)*r]], col, w); H(tt*0.1, 1.1, "#4a2a10", 0.3); H(tt*1.2, 1.75, "#4a2a10", 0.2); H(tt*6, 1.9, "#d0241a", 0.1); dot(c, 4.5, -2.1, 0.26, "#d0241a"); },
      front(c, t, li){   // topukta dönen kurma anahtarı, yakadan tüten buhar
        c.save(); c.translate(-6.6, -11.6); c.rotate(-0.5); const kw = Math.cos(t*3 + li), rx = Math.abs(kw) + 0.12; line(c, [[0, 0], [0, -2.4]], "#f4d48a", 0.5); c.strokeStyle = "#f4d48a"; c.lineWidth = 0.42;
        [-1, 1].forEach(s => { c.beginPath(); c.ellipse(s*1.1*kw, -3.3, rx, 1, 0, 0, Math.PI*2); c.stroke(); }); c.restore();
        for(let k = 0; k < 2; k++){ const q = (t*0.5 + k*0.5 + li*0.2) % 1; c.globalAlpha = 0.55*(1 - q); cloud(c, 5.5 + k*2 + Math.sin(t + k)*0.5, -9.4 - q*6, 0.5 + q*0.9, "#fff6e6", 0); } c.globalAlpha = 1;
        [[13.4, -1.4, 0.3], [-3.6, -8.6, 2], [9.2, -0.9, 3.6]].forEach(([x, y, p]) => spark(c, x, y, 2*TW(t, p + li), "#fff3c8")); } },

    ay: { hl:0.4, shd:"0,0,20", lin:"rgba(207,216,240,.4)", stitch:"rgba(220,230,255,.6)", gl:"#cfe0ff", midGlow:1, tr:["#ffffff", "#cfd8f0", "#5a6ac8"], out:"#04060f", lace:"#eef2ff", heel:"rgba(4,6,20,.4)", toe:"rgba(255,255,255,.08)", box:[-20, -24, 22, 10], snd:"ay",
      up: c => grad(c, 0, -11, 0, 2, ["#2c3c7c", "#131b44", "#060918"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#ffffff", "#cfd8f0", "#8f9cc8"]),
      pat(c, t, li, big){   // göz kırpan yıldızlar, ay ışığı huzmesi, tepeler, süzülen bulutlar, sırayla parlayan ay evreleri
        STARS.forEach(([x, y], i) => { const a = 0.3 + 0.7*Math.abs(Math.sin(t*1.5 + i*1.9)); if(big && i % 4 === 0) spark(c, x, y, 0.8*a, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.2 : 0.32)*(big ? 0.8 : 1.2), `rgba(235,240,255,${a})`); });
        c.fillStyle = grad(c, -8, -12, 8, 2, ["rgba(220,230,255,.28)", "rgba(220,230,255,0)"]); c.beginPath(); c.moveTo(-9, -13); c.lineTo(-3, -13); c.lineTo(12, 2.4); c.lineTo(1, 2.4); c.closePath(); c.fill();
        c.fillStyle = "rgba(4,6,18,.6)"; c.beginPath(); c.moveTo(-9, 2.4); c.lineTo(-9, -0.4); c.quadraticCurveTo(-5, -2.6, -1.5, -0.2); c.quadraticCurveTo(3, 1.4, 7, -0.6); c.quadraticCurveTo(12, -2.4, 18, 0.6); c.lineTo(18, 2.4); c.closePath(); c.fill();
        [[-6, -9, 0.8, 0.35], [6, -3.4, 0.7, 0.5]].forEach(([x0, y, s, sp]) => cloud(c, -11 + ((x0 + 11 + t*sp + li*3) % 31), y, s, "rgba(120,135,200,.55)", 0));
        const cur = Math.floor(t*0.8 + li) % 5; for(let i = 0; i < 5; i++){ const x = -6.4 + i*1.8, y = -6.2 + Math.abs(i - 2)*0.3, on = i === cur; if(on) halo(c, x, y, 2.4, "rgba(230,238,255,.85)", "rgba(230,238,255,0)"); phase(c, x, y, 0.74, i, on ? "#ffffff" : "#aab6e0"); }
        if(big){ c.strokeStyle = "rgba(207,216,240,.4)"; c.lineWidth = 0.14; [[10.5, -1.2], [13.8, 0.2]].forEach(([x, y]) => { c.beginPath(); for(let a = 0; a < 7; a += 0.3){ const r = 0.2 + a*0.16; a ? c.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r) : c.moveTo(x, y); } c.stroke(); }); } },
      midFx(c, t, li){ halo(c, -9 + ((t*4 + li*5) % 30), 2.8, 3.6, "rgba(255,255,255,.95)", "rgba(255,255,255,0)"); for(let i = 0; i < 6; i++) dot(c, -6.5 + i*4.4, 3.2, 0.26, `rgba(40,50,110,${0.5 + 0.4*Math.sin(t*2 + i)})`); },
      back(c, t, li){   // topuğun arkasında dolunay, ara sıra kayan yıldız
        halo(c, -13, -11, 10, "rgba(200,215,255,.45)", "rgba(200,215,255,0)"); dot(c, -13, -11, 4.6, "#eef2ff"); [[-14.6, -12.4, 1], [-11.8, -9.6, 0.8], [-11.4, -12.8, 0.5], [-14.8, -9.2, 0.45]].forEach(([x, y, r]) => dot(c, x, y, r, "rgba(170,182,224,.7)"));
        halo(c, 4.5, -3, 16, `rgba(170,190,255,${0.18 + 0.07*Math.sin(t*2 + li)})`, "rgba(170,190,255,0)");
        const q = (t*0.22 + li*0.4) % 1; if(q < 0.35){ const u = q/0.35, x = 20 - u*30, y = -22 + u*9; c.strokeStyle = grad(c, x, y, x + 6, y - 1.8, ["rgba(255,255,255,.95)", "rgba(255,255,255,0)"]); c.lineWidth = 0.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 6, y - 1.8); c.stroke(); spark(c, x, y, 1.2, "#ffffff"); } },
      emb(c, t){ const tt = t || 0; dot(c, 4.5, -2.1, 2.75, "#0a1030"); c.strokeStyle = "#cfd8f0"; c.lineWidth = 0.22; c.beginPath(); c.arc(4.5, -2.1, 2.65, 0, Math.PI*2); c.stroke(); halo(c, 4.5, -2.1, 2.6, "rgba(220,230,255,.5)", "rgba(220,230,255,0)");
        crescent(c, 4.8, -2.1, 1.9, -0.35, "#ffffff"); spark(c, 5.3, -2.5, 0.9 + 0.3*Math.sin(tt*3), "#fff3b8"); },
      front(c, t, li, air){   // süzülen gümüş toz, ışıldayan gece kelebekleri; sıçrayınca ay ışığı sütunu
        for(let k = 0; k < 5; k++){ const q = (t*0.3 + k/5 + li*0.17) % 1; mote(c, 5 + ((k*3.7 + li*4) % 15) + Math.sin(t*1.4 + k)*1.2, -16 + q*20, 0.42, "225,232,255", Math.sin(q*Math.PI)*0.9); }
        for(let k = 0; k < 3; k++){ const a = t*0.6 + k*2.1 + li*2, x = 11 + Math.cos(a)*(7 - k), y = -11 + Math.sin(a*1.4)*4; c.save(); c.translate(x, y); c.rotate(t*0.8 + k); spark(c, 0, 0, 1 + 0.5*Math.sin(t*4 + k*2), k % 2 ? "#fff3b8" : "#ffffff"); c.restore(); }
        if(air > 4){ const h = Math.min(30, air*0.5); c.fillStyle = grad(c, 0, 5.6, 0, 5.6 + h, ["rgba(220,230,255,.5)", "rgba(220,230,255,0)"]); c.beginPath(); c.moveTo(-4, 5.6); c.lineTo(13, 5.6); c.lineTo(17, 5.6 + h); c.lineTo(-8, 5.6 + h); c.closePath(); c.fill(); }
        [[-4.8, -8.6, 0.6], [12.8, -1.4, 2.4], [6.6, -5.6, 4]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t, p + li), "#ffffff")); } },

    siber: { hl:0.3, shd:"0,0,0", lin:"rgba(34,224,255,.45)", stitch:"rgba(160,240,255,.5)", gl:(t, li) => Math.sin(t*17 + li*3) > 0.93 ? "#ff3d9a" : "#22e0ff", midGlow:1, tr:["#ffffff", "#22e0ff", "#0a4ad0"], out:"#020408", lace:"#22e0ff", heel:"rgba(0,0,0,.3)", toe:"rgba(255,255,255,.05)", box:[-19.5, -21, 23, 12], snd:"siber",
      up: c => grad(c, 0, -11, 0, 2, ["#232d3c", "#0e141c", "#04060a"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#e8fbff", "#22e0ff", "#0a6ad0"]),
      pat(c, t, li, big){   // altıgen ızgara, devre yolları, yollarda koşan veri darbeleri, tarama çizgisi, akan veri satırları
        if(big){ c.strokeStyle = "rgba(34,224,255,.1)"; c.lineWidth = 0.1; c.beginPath(); for(let r = 0; r < 12; r++) for(let x = -9 + (r % 2)*0.9; x < 18; x += 1.8){ const y = -12.4 + r*1.3; c.moveTo(x, y); c.lineTo(x + 0.9, y + 0.45); c.lineTo(x + 0.9, y + 1.3); c.moveTo(x, y); c.lineTo(x - 0.9, y + 0.45); } c.stroke(); }
        [[[-8, -12.6], [-3.4, -12.6], [-2.4, -8.4], [-8, -7.6]], [[11.6, -3.2], [18, -1], [18, 2.4], [12.4, 2.4]]].forEach(p => { poly(c, p, "rgba(34,224,255,.07)"); path(c, p); c.closePath(); c.strokeStyle = "rgba(34,224,255,.35)"; c.lineWidth = big ? 0.14 : 0.24; c.stroke(); });
        [[[-8, -5.6], [-5.6, -5.6], [-4.4, -4.4], [-1.2, -4.4]], [[-8, -2], [-6, -2], [-5, -1], [-1.4, -1]], [[-8, 1.2], [-4.4, 1.2], [-3.6, 0.4], [-0.6, 0.4]], [[5.4, -1.4], [7.6, -1.4], [8.6, -0.4], [11.6, -0.4], [12.6, 0.6], [16.4, 0.6]], [[5.2, -3], [6.6, -4.4], [9, -4.4]], [[4.6, 0.6], [6, 1.6], [10.4, 1.6]], [[-0.6, -8.6], [1.2, -8.6], [2.2, -7.6], [2.2, -4.6]], [[-5, -8.8], [-5, -7.4], [-3.6, -6.4]]].forEach((p, i) => {
          line(c, p, "rgba(34,224,255,.5)", big ? 0.16 : 0.26); const e = p[p.length - 1]; dot(c, e[0], e[1], big ? 0.3 : 0.4, "#22e0ff"); dot(c, e[0], e[1], 0.14, "#04060a");
          const q = (t*0.9 + i*0.37 + li*0.3) % 1.4; if(q < 1){ const S = []; let L = 0; for(let k = 1; k < p.length; k++){ const d = Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]); S.push(d); L += d; }
            let d = q*L, k = 0; while(k < S.length - 1 && d > S[k]){ d -= S[k]; k++; } const u = Math.min(1, d/S[k]); mote(c, p[k][0] + (p[k + 1][0] - p[k][0])*u, p[k][1] + (p[k + 1][1] - p[k][1])*u, 0.5, i % 3 ? "120,235,255" : "255,90,170", 1); } });
        const sy = -12.5 + ((t*5 + li*3) % 20); c.fillStyle = "rgba(160,240,255,.22)"; c.fillRect(-9, sy, 28, 0.5); c.fillStyle = "rgba(160,240,255,.07)"; c.fillRect(-9, sy - 2, 28, 2);
        if(big) for(let i = 0; i < 5; i++){ c.fillStyle = `rgba(34,224,255,${0.25 + 0.5*rnd(Math.floor(t*6) + i*3)})`; c.fillRect(-7.2, -11.6 + i*0.7, 1 + rnd(Math.floor(t*3) + i)*2.2, 0.28); } },
      midFx(c, t, li){ for(let i = 0; i < 13; i++){ c.fillStyle = `rgba(255,255,255,${0.25 + 0.75*Math.max(0, Math.sin(t*6 - i*0.7 + li))})`; c.fillRect(-7.6 + i*2, 2.2, 1.4, 0.9); } c.fillStyle = "rgba(255,61,154,.9)"; c.fillRect(-8.5, 3.6, 27, 0.3); },
      back(c, t, li, air){   // dönen kesik hologram halkaları; sıçrayınca tabandan itki alevi
        halo(c, 4.5, -3, 17, `rgba(34,200,255,${0.18 + 0.07*Math.sin(t*3 + li)})`, "rgba(34,200,255,0)");
        c.save(); c.translate(4.5, -3.6); c.strokeStyle = "rgba(34,224,255,.7)"; c.lineWidth = 0.3; c.setLineDash([2.2, 1.6]); c.beginPath(); c.ellipse(0, 0, 16.5, 9.6, 0, t*0.8 + li, t*0.8 + li + Math.PI*1.5); c.stroke();
        c.strokeStyle = "rgba(255,61,154,.6)"; c.setLineDash([0.6, 1.2]); c.beginPath(); c.ellipse(0, 0, 14.2, 8, 0, -t*1.1, -t*1.1 + Math.PI*1.2); c.stroke(); c.setLineDash([]); c.restore();
        if(air > 4) [[-3.5, 5.4], [4.5, 5.6], [12.5, 5.4]].forEach(([x, y], i) => { c.save(); c.translate(x, y); c.scale(1, -1); flame(c, 0, 0, 5 + Math.sin(t*30 + i*2)*1.5, 1.3, "rgba(34,224,255,0)", "rgba(220,250,255,.95)"); c.restore(); }); },
      emb(c, t){ const tt = t || 0; c.fillStyle = "#04060a"; c.fillRect(2.3, -4.3, 4.4, 4.4); c.strokeStyle = "#22e0ff"; c.lineWidth = 0.22; c.strokeRect(2.3, -4.3, 4.4, 4.4);   // işlemci çipi
        for(let k = 0; k < 3; k++) [[2.3, -3.3 + k*1.2, -0.6, 0], [6.7, -3.3 + k*1.2, 0.6, 0], [3.3 + k*1.2, -4.3, 0, -0.6], [3.3 + k*1.2, 0.1, 0, 0.6]].forEach(([x, y, dx, dy]) => line(c, [[x, y], [x + dx, y + dy]], "#22e0ff", 0.2));
        const D = [[0, -1.5], [1.5, 0], [0, 1.5], [-1.5, 0]]; c.save(); c.translate(4.5, -2.1); c.rotate(tt*1.2); poly(c, D, "rgba(34,224,255,.35)"); path(c, D); c.closePath(); c.strokeStyle = "#e8fbff"; c.lineWidth = 0.18; c.stroke(); c.restore(); dot(c, 4.5, -2.1, 0.5, Math.sin(tt*8) > 0 ? "#ffffff" : "#ff3d9a"); },
      front(c, t, li){   // havada asılı hologram panelleri, yükselen pikseller
        [[-13.5, -9, 5, 3.4, 0], [16.2, -8.5, 4.6, 3, 1.7]].forEach(([x, y, w, h, p], i) => { const by = y + Math.sin(t*1.6 + p)*0.6; c.globalAlpha = Math.sin(t*23 + p) > -0.9 ? 0.85 : 0.25; c.fillStyle = "rgba(34,224,255,.14)"; c.fillRect(x, by, w, h); c.strokeStyle = i ? "#ff3d9a" : "#22e0ff"; c.lineWidth = 0.2; c.strokeRect(x, by, w, h);
          for(let k = 0; k < 4; k++){ const bh = (0.3 + 0.7*Math.abs(Math.sin(t*3 + k*1.3 + p)))*(h - 1); c.fillStyle = i ? "#ff7ab8" : "#8ff0ff"; c.fillRect(x + 0.5 + k*(w - 1)/4, by + h - 0.4 - bh, (w - 1)/4 - 0.3, bh); }
          line(c, [[x + (i ? 0 : w), by + h], [i ? 13.5 : -7, i ? -2 : -6]], "rgba(34,224,255,.3)", 0.12); c.globalAlpha = 1; });
        for(let k = 0; k < 6; k++){ const q = (t*0.5 + k/6 + li*0.2) % 1; c.fillStyle = `rgba(${k % 3 ? "120,235,255" : "255,90,170"},${Math.sin(q*Math.PI)})`; c.fillRect(5 + ((k*3.3 + li*4) % 14), -4 - q*14, 0.55, 0.55); }
        [[-5, -8, 0.4], [14.4, -0.6, 2.3]].forEach(([x, y, p]) => spark(c, x, y, 2.2*TW(t*1.4, p + li), "#e8fbff")); } },

    hiclik: { hl:0.3, shd:"0,0,0", lin:"rgba(190,110,255,.5)", stitch:"rgba(217,179,255,.55)", gl:(t, li) => hsl(272 + Math.sin(t*2.4 + li)*18, 100, 66), midGlow:1, tr:["#ffffff", "#b45cff", "#3a0a7a", "#050208"], out:"#020104", lace:"#d9b3ff", heel:"rgba(0,0,0,.4)", toe:"rgba(190,110,255,.1)", box:[-20.5, -23.5, 24.5, 12], snd:"hiclik",
      up: c => grad(c, 0, -11, 0, 2, ["#40177a", "#170830", "#030106"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#e9d2ff", "#9a3cff", "#2a0a5a"]),
      pat(c, t, li, big){   // kara delik: içine uzayan yıldızlar, atan mor çatlaklar, dönen sarmal kollar, parlak yığılma diski, burunda ametist kristaller
        const cx = 2.4, cy = -1.3, pu = 0.55 + 0.45*Math.sin(t*3 + li);
        halo(c, -4.5, -7.5, 7, "rgba(170,70,255,.5)", "rgba(170,70,255,0)"); halo(c, 12.5, -0.5, 6.5, "rgba(255,70,200,.38)", "rgba(255,70,200,0)");
        STARS.forEach(([x, y], i) => { const q = (t*0.25 + i*0.083 + li*0.1) % 1, dx = x - cx, dy = y - cy, k0 = 1 - q*0.85, k1 = Math.max(0.05, k0 - 0.1 - q*0.18); line(c, [[cx + dx*k0, cy + dy*k0], [cx + dx*k1, cy + dy*k1]], `rgba(235,215,255,${0.25 + 0.75*q})`, big ? 0.14 : 0.24); });
        [[[-7.6, -10.6], [-5.4, -8.2], [-5.8, -5.6], [-3.4, -3.6]], [[-5.4, -8.2], [-2.6, -8.6]], [[-8, -1], [-5.6, -1.6], [-3.6, 0.4], [-4, 2.2]], [[8, -4.4], [9.4, -2.2], [12.2, -1.8], [13.6, 0.4], [16.4, 0.8]], [[9.4, -2.2], [8.6, 0.4], [10, 2.2]], [[1.4, -10.4], [2.6, -7.8], [1.6, -6]]].forEach((p, i) => glowLine(c, p, i % 2 ? "#ff5ad6" : "#b45cff", big ? 0.18 : 0.3, i % 3 === 0 ? pu : 1.15 - pu*0.6));
        swirl(c, cx, cy, 9.5, 0.62, -t*1.9 - li, ["rgba(180,92,255,.9)", "rgba(255,90,214,.8)", "rgba(120,80,255,.9)"], big ? 0.26 : 0.42);
        c.save(); c.translate(cx, cy); c.rotate(-0.28); for(let k = 2; k >= 0; k--){ c.strokeStyle = ["rgba(255,255,255,.95)", "rgba(220,150,255,.8)", "rgba(150,70,255,.55)"][k]; c.lineWidth = (big ? 0.34 : 0.5) + k*0.2; c.beginPath(); c.ellipse(0, 0, 4.4 + k*0.9, 1.5 + k*0.36, 0, 0, Math.PI*2); c.stroke(); }
        halo(c, Math.cos(t*3.2 + li)*4.6, Math.sin(t*3.2 + li)*1.6, 2.2, "rgba(255,255,255,.9)", "rgba(255,160,255,0)"); c.restore();
        halo(c, cx, cy, 4.6, "rgba(0,0,0,.95)", "rgba(20,0,40,0)");
        [[13.4, 2.4, 1.3, 3.4, -0.5], [15.4, 2.4, 1, 2.6, -0.2], [11.6, 2.4, 0.9, 2.2, -0.75]].forEach(([x, y, w, h, r], i) => shard(c, x, y, w, h, r, 0.6 + 0.4*Math.sin(t*2 + i))); },
      midFx(c, t, li){ const sd = Math.floor(t*12) + li*3, P = []; for(let x = -8.5; x <= 18.5; x += 1.6) P.push([x, 2.8 + (rnd(sd + x*3.3) - 0.5)*1.4]); glowLine(c, P, "#f0dcff", 0.2, 0.9); halo(c, -9 + ((t*9 + li*7) % 34), 2.8, 3, "rgba(255,255,255,.9)", "rgba(255,255,255,0)"); },
      back(c, t, li, air){   // karanlık hale, yükselen gölge dumanı, topuktan fışkıran kristaller, yörüngedeki parçaların arka yarısı
        halo(c, 4.5, -3, 19, `rgba(150,60,255,${0.28 + 0.1*Math.sin(t*2.4 + li)})`, "rgba(150,60,255,0)"); halo(c, 4.5, -3, 12, "rgba(10,0,25,.55)", "rgba(10,0,25,0)");
        for(let k = 0; k < 6; k++){ const q = (t*0.4 + k/6 + li*0.13) % 1, x = -6 + k*4.6 + Math.sin(t*1.7 + k*2.2)*2*q, y = -9 - q*10, r = 2 + q*3; halo(c, x, y, r, `rgba(120,50,220,${0.5*(1 - q)})`, "rgba(120,50,220,0)"); halo(c, x, y, r*0.6, `rgba(8,0,20,${0.6*(1 - q)})`, "rgba(8,0,20,0)"); }
        [[-7.2, -2, 1.5, 5.4, -1.25], [-7, -5.6, 1.2, 4.2, -0.95], [-7.4, 1.2, 1.1, 3.4, -1.5]].forEach(([x, y, w, h, r], i) => shard(c, x, y, w, h, r, 0.5 + 0.5*Math.sin(t*2.2 + i*1.4)));
        voidOrbit(c, t, li, false, air); },
      emb(c, t){ const tt = t || 0; halo(c, 4.5, -2.1, 3.4, "rgba(190,110,255,.7)", "rgba(190,110,255,0)"); dot(c, 4.5, -2.1, 2.2, "#020104");   // olay ufku
        c.strokeStyle = "#f0dcff"; c.lineWidth = 0.3; c.beginPath(); c.arc(4.5, -2.1, 2.2, 0, Math.PI*2); c.stroke(); c.strokeStyle = "#b45cff"; c.lineWidth = 0.22; c.beginPath(); c.ellipse(4.5, -2.1, 3.1, 0.9, -0.3, 0, Math.PI*2); c.stroke();
        dot(c, 4.5 + Math.cos(tt*3)*2.2, -2.1 + Math.sin(tt*3)*2.2, 0.42, "#ffffff"); dot(c, 4.5, -2.1, 0.3 + 0.12*Math.sin(tt*5), "#b45cff"); },
      front(c, t, li, air){   // yakada mor kenarlı kara alev, öndeki kristaller, içeri çekilen ışıklar, mor şimşek; sıçrayınca altında açılan yarık
        for(let k = 0; k < 7; k++){ const h = 3 + Math.sin(t*6 + k*2.1 + li)*1.3 + (air > 4 ? 2 : 0), x = -6.2 + k*1.45, y = -10.3 + (k > 4 ? 0.5 : 0); flame(c, x, y, h, 0.95, "rgba(255,160,255,0)", "rgba(170,70,255,.9)"); flame(c, x, y, h*0.55, 0.5, "rgba(10,0,25,0)", "rgba(10,0,25,.95)"); }
        voidOrbit(c, t, li, true, air);
        for(let k = 0; k < 7; k++){ const q = (t*0.45 + k/7 + li*0.15) % 1, r = (1 - q)*18 + 2.5, a = k*1.9 + q*4.2 - t*0.6; mote(c, 2.4 + Math.cos(a)*r, -1.3 + Math.sin(a)*r*0.6, 0.5*(1 - q*0.5), k % 2 ? "210,150,255" : "255,120,230", Math.sin(q*Math.PI)); }
        const sd = Math.floor(t*9) + li*5; [[-7.4, -3, -15, -8 + rnd(sd)*8], [15.6, -0.8, 22, -7 + rnd(sd + 3)*6], [9, -4.6, 12 + rnd(sd + 6)*8, -17]].forEach(([x0, y0, x1, y1], i) => { if(rnd(sd*1.3 + i*4.7) > 0.62) bolt(c, x0, y0, x1, y1, sd + i*17, 4, 2.4, i % 2 ? "#ff7ae6" : "#c48cff", 0.26, 0.95); });
        if(air > 4){ const w = Math.min(15, air*0.25), y = 5.8 + Math.min(34, air*0.55); c.fillStyle = "rgba(4,0,12,.85)"; c.beginPath(); c.ellipse(4.5, y, w, w*0.22, 0, 0, Math.PI*2); c.fill(); c.strokeStyle = "#b45cff"; c.lineWidth = 0.4; c.stroke(); for(let k = 0; k < 4; k++){ const q = (t*1.2 + k/4) % 1; mote(c, -2 + k*4.4, y - q*(y - 6), 0.5, "200,130,255", 1 - q); } }
        [[-4.6, -7.4, 0.4], [12.8, -1.4, 2.1], [7.6, -5, 3.7], [-0.6, 0.6, 5]].forEach(([x, y, p]) => spark(c, x, y, 2.6*TW(t*1.2, p + li), "#f0dcff")); } },

    goksel: { hl:0.85, shd:"140,90,10", lin:"rgba(184,128,26,.5)", stitch:"rgba(184,128,26,.75)", gl:"#ffe9a8", midGlow:1, tr:["#ffffff", "#fff3b8", "#ffc83d"], out:"#b8801a", lace:"#ffffff", heel:GOLD, toe:GOLD, box:[-17.5, -25, 22, 12], snd:"goksel",
      up: c => grad(c, 0, -11, 0, 2, ["#ffffff", "#fff6dc", "#f2d590"]),
      mid: c => grad(c, 0, 1, 0, 4.4, ["#fff8d8", "#ffc83d", "#b8801a"]),
      pat(c, t, li, big){   // armadan yayılan dönen ışınlar, altın telkâri kıvrımlar, inci dizisi, süzülen parıltı
        const cx = 2.4, cy = -1.3;
        c.save(); c.translate(cx, cy); c.rotate(t*0.15 + li); for(let k = 0; k < 24; k++){ c.rotate(Math.PI/12); c.fillStyle = k % 2 ? "rgba(255,200,61,.24)" : "rgba(255,255,255,.5)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(20, -1.1); c.lineTo(20, 1.1); c.closePath(); c.fill(); } c.restore();
        halo(c, cx, cy, 7.5, "rgba(255,255,255,.95)", "rgba(255,236,170,0)");
        c.strokeStyle = "#c8912a"; c.lineWidth = big ? 0.2 : 0.34;
        [[-5.4, -7.2, 1.5, 1], [-4.6, -2.2, 1.3, -1], [9.2, -2.2, 1.2, 1], [12.6, -0.4, 1, -1], [-1.2, -8.2, 1, -1], [7.4, 0.6, 0.9, 1]].forEach(([x, y, s, d]) => { c.beginPath(); for(let a = 0; a <= 8.2; a += 0.3){ const r = s*(1 - a/9.4), X = x + Math.cos(a*d)*r*1.25, Y = y + Math.sin(a*d)*r; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); if(big) dot(c, x + s*1.25, y, 0.22, "#c8912a"); });
        line(c, [[-8, -4.6], [-6, -5], [-3.6, -4.2], [-1.2, -4.9]], "#c8912a", big ? 0.18 : 0.3); line(c, [[5.8, -3.2], [8.4, -4], [11, -3]], "#c8912a", big ? 0.18 : 0.3);
        for(let i = 0; i < 9; i++){ const u = i/8, x = -7.4 + u*24.2, y = 1.6 - Math.sin(u*Math.PI)*0.5; dot(c, x, y, big ? 0.42 : 0.5, "#fffdf4"); dot(c, x - 0.12, y - 0.12, 0.15, "#ffffff"); if(big){ c.strokeStyle = "rgba(184,128,26,.6)"; c.lineWidth = 0.08; c.beginPath(); c.arc(x, y, 0.42, 0, Math.PI*2); c.stroke(); } }
        const sx = -14 + ((t*7 + li*5) % 44); poly(c, [[sx, 2.4], [sx + 2.4, 2.4], [sx + 9, -12.6], [sx + 6.6, -12.6]], "rgba(255,255,255,.55)"); },
      midFx(c, t, li){ c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 0.22; c.beginPath(); for(let x = -8; x < 18.5; x += 2.2){ c.moveTo(x, 4); c.quadraticCurveTo(x + 1.1, 1.6, x + 2.2, 4); } c.stroke(); halo(c, -9 + ((t*6 + li*5) % 32), 2.8, 3.4, "rgba(255,255,255,1)", "rgba(255,255,255,0)"); },
      back(c, t, li, air){   // göğe yükselen ışık sütunları, arkada dönen ışın çelengi, yörüngedeki güneşlerin arka yarısı
        [[-11, 5.5, 0], [9.5, 6, 1.3], [16, 5, 2.6]].forEach(([x, w, p]) => { c.fillStyle = grad(c, 0, -24, 0, 2, ["rgba(255,244,200,0)", `rgba(255,226,140,${0.16 + 0.1*Math.sin(t*1.7 + p + li)})`]); c.beginPath(); c.moveTo(x - w*0.12, 2); c.lineTo(x + w*0.12, 2); c.lineTo(x + w*0.3, -24); c.lineTo(x - w*0.3, -24); c.closePath(); c.fill(); });
        halo(c, 4.5, -3, 18, `rgba(255,226,140,${0.3 + 0.08*Math.sin(t*2 + li)})`, "rgba(255,226,140,0)");
        c.save(); c.translate(4.5, -4); c.rotate(-t*0.25 - li); c.fillStyle = "rgba(255,214,110,.3)"; for(let k = 0; k < 16; k++){ c.rotate(Math.PI/8); c.beginPath(); c.moveTo(0, 0); c.lineTo(k % 2 ? 19 : 15, -0.9); c.lineTo(k % 2 ? 19 : 15, 0.9); c.closePath(); c.fill(); } c.restore();
        sunOrbit(c, t, li, false, air); },
      emb(c, t){ const tt = t || 0; halo(c, 4.5, -2.1, 3.6, "rgba(255,240,180,.9)", "rgba(255,240,180,0)"); c.save(); c.translate(4.5, -2.1); c.rotate(tt*0.5); c.fillStyle = "#ffc83d";   // dönen ışınlı güneş
        for(let k = 0; k < 8; k++){ c.rotate(Math.PI/4); c.beginPath(); c.moveTo(-0.5, -1.2); c.lineTo(0, k % 2 ? -2.5 : -3.1); c.lineTo(0.5, -1.2); c.closePath(); c.fill(); } c.restore();
        dot(c, 4.5, -2.1, 1.7, "#b8801a"); dot(c, 4.5, -2.1, 1.45, "#ffe9a8"); dot(c, 4.5, -2.1, 0.8 + 0.12*Math.sin(tt*4), "#ffffff"); },
      front(c, t, li, air){   // topukta safir, burnun üstünde süzülen hale, yörüngede küçük güneşler, dökülen altın yapraklar; sıçrayınca ışık sütunu
        stone(c, -5.5, -1.7, 1.25, "#3d8bff", "#d0e8ff"); c.strokeStyle = "#fff3b8"; c.lineWidth = 0.22; c.beginPath(); c.arc(-5.5, -1.75, 1.6, 0, Math.PI*2); c.stroke();
        const hy = -8.6 + Math.sin(t*1.8 + li)*0.5; halo(c, 11, hy, 6, "rgba(255,240,170,.45)", "rgba(255,240,170,0)");
        [["rgba(255,200,61,.5)", 1.5], ["#fff3b8", 0.6], ["#ffffff", 0.2]].forEach(([col, w]) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(11, hy, 4.4, 1.25, -0.12, 0, Math.PI*2); c.stroke(); });
        spark(c, 11 + Math.cos(t*2.2)*4.4, hy + Math.sin(t*2.2)*1.25, 1.5, "#ffffff");
        sunOrbit(c, t, li, true, air);
        for(let k = 0; k < 6; k++){ const q = (t*0.28 + k/6 + li*0.17) % 1; c.save(); c.translate(5 + ((k*3.7 + li*4) % 15) + Math.sin(t*1.6 + k*2)*1.3, -20 + q*24); c.rotate(t*2 + k*1.4); c.globalAlpha = Math.sin(q*Math.PI); ell(c, 0, 0, 0.75, 0.28*Math.abs(Math.cos(t*3 + k)) + 0.08, 0, k % 2 ? "#ffd86b" : "#fff6d6"); c.restore(); }
        if(air > 4){ const h = Math.min(34, air*0.55); c.fillStyle = grad(c, 0, 5.6, 0, 5.6 + h, ["rgba(255,244,200,.7)", "rgba(255,244,200,0)"]); c.beginPath(); c.moveTo(-5, 5.6); c.lineTo(14, 5.6); c.lineTo(18, 5.6 + h); c.lineTo(-9, 5.6 + h); c.closePath(); c.fill(); }
        [[-4.4, -8.6, 0.2], [13, -1.2, 1.7], [6.8, -5.6, 3.1], [0.4, 0.8, 4.4], [15.6, 0.4, 5.6]].forEach(([x, y, p]) => spark(c, x, y, 2.8*TW(t*1.1, p + li), "#ffffff")); } },
  });

  /* 12 Ara 2026 (kullanıcı: "ayakkabılar unique olsun, mitikten sonrasında ses, animasyon falan da olsun; her segment atladığında yeni detaylar gelsin"):
     kademe basamakları. Nadir: desen ve ışıltı · Epik: çevresine taşan hareketli efekt · Mitik: + sıçrayışta kendi sesi ve yerden yükselen ışık halkası ·
     Eşsiz: + yere inişte şok dalgası ve gümbürtü. Sesler kodla üretilir (dosya yok); oyunun ses ayarına (soundOn) uyar. */
  let AC = null, sndAt = 0; const AIRS = {};
  const acx = () => { try{ if(typeof soundOn !== "undefined" && !soundOn) return null; if(!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if(AC.state === "suspended") AC.resume(); return AC; }catch(e){ return null; } };
  function tn(f, d, type, v, sl, dl){ const a = acx(); if(!a) return; const t0 = a.currentTime + (dl || 0), o = a.createOscillator(), g = a.createGain(); o.type = type || "sine"; o.frequency.setValueAtTime(f, t0);
    if(sl) o.frequency.exponentialRampToValueAtTime(Math.max(30, f*sl), t0 + d); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + d + 0.03); }
  const SND = {
    _3(){ tn(660, 0.22, "triangle", 0.07); tn(990, 0.3, "sine", 0.06, 0, 0.07); },
    _4(){ tn(392, 0.3, "triangle", 0.07); tn(587, 0.32, "sine", 0.06, 0, 0.06); tn(880, 0.4, "sine", 0.06, 0, 0.12); tn(70, 0.35, "sine", 0.12, 0.6); },
    ay(){ tn(880, 0.6, "sine", 0.08); tn(1318, 0.7, "sine", 0.05, 0, 0.09); tn(1760, 0.8, "sine", 0.03, 0, 0.18); },
    siber(){ [440, 660, 990].forEach((f, i) => tn(f, 0.07, "square", 0.04, 0, i*0.055)); tn(1800, 0.16, "sawtooth", 0.03, 0.3, 0.17); },
    neon(){ tn(520, 0.08, "square", 0.04); tn(1040, 0.14, "square", 0.035, 0, 0.07); },
    anka(){ tn(300, 0.35, "sawtooth", 0.05, 2.4); tn(900, 0.3, "sine", 0.04, 1.5, 0.1); },
    ejder(){ tn(110, 0.4, "sawtooth", 0.07, 0.6); tn(220, 0.3, "triangle", 0.04, 0.7, 0.05); },
    hayalet(){ tn(700, 0.6, "sine", 0.06, 1.6); tn(705, 0.6, "sine", 0.05, 0.6); },
    hiclik(){ tn(150, 0.55, "sine", 0.16, 0.3); tn(74, 0.5, "sawtooth", 0.05, 0.6); tn(1400, 0.35, "sine", 0.035, 0.25, 0.05); },
    goksel(){ [523, 659, 784, 1046].forEach((f, i) => tn(f, 0.7 - i*0.05, "sine", 0.055, 0, i*0.06)); tn(2093, 0.5, "sine", 0.025, 0, 0.26); },
    supernova(){ tn(200, 0.4, "sawtooth", 0.05, 4); tn(1200, 0.5, "sine", 0.05, 0.4, 0.12); tn(60, 0.4, "sine", 0.12, 0.7, 0.1); },
    karaelmas(){ [1568, 2093, 2637].forEach((f, i) => tn(f, 0.35, "sine", 0.045, 0, i*0.05)); },
  };
  function shoeSnd(fx, tier, land){ const n = performance.now(); if(n - sndAt < 320) return; sndAt = n;
    if(land){ tn(96, 0.3, "sine", 0.2, 0.4); tn(190, 0.12, "triangle", 0.05, 0.5); return; } (SND[fx] || SND[tier >= 5 ? "_4" : "_3"])(); }
  function tierFx(c, sh, F, t, li, air){   // sıçrayış ve iniş efektleri (mitik ve eşsiz)
    const tier = sh.tier || 0; if(tier < 3) return; const st = AIRS[li] || (AIRS[li] = {a:0, mx:0, up:-9, land:-9});
    if(Math.abs(t - (st.t || 0)) > 1.5){ st.a = air; st.mx = 0; st.up = st.land = -9; } st.t = t;
    if(air > 8 && st.a <= 8){ st.up = t; if(!li) shoeSnd(sh.fx, tier, 0); }
    if(air < 2 && st.a >= 2 && st.mx > 14){ st.land = t; if(tier >= 5 && !li) shoeSnd(sh.fx, tier, 1); }
    st.mx = air < 2 ? 0 : Math.max(st.mx, air); st.a = air;
    const col = F.tr[1] || "#ffffff", u = (t - st.up)/0.45, v = (t - st.land)/0.55;
    if(u >= 0 && u < 1){ c.save(); c.globalAlpha = 1 - u; c.strokeStyle = col; c.lineWidth = 0.9*(1 - u) + 0.2; c.beginPath(); c.ellipse(4.5, 5.8 + air, 5 + u*14, 1.2 + u*3.2, 0, 0, Math.PI*2); c.stroke();
      for(let k = 0; k < 6; k++){ const a = k*Math.PI/3 + li; spark(c, 4.5 + Math.cos(a)*(6 + u*13), 5.8 + air + Math.sin(a)*(1.4 + u*3) - u*6, 1.6*(1 - u), "#ffffff"); } c.restore(); }
    if(tier >= 5 && v >= 0 && v < 1){ c.save(); [0, 0.28].forEach(d => { const q = v - d; if(q < 0) return; c.globalAlpha = (1 - q)*0.95; c.strokeStyle = d ? "#ffffff" : col; c.lineWidth = 1.3*(1 - q) + 0.2; c.beginPath(); c.ellipse(4.5, 5.8, 6 + q*24, 1.4 + q*5.2, 0, 0, Math.PI*2); c.stroke(); });
      c.globalAlpha = (1 - v)*0.5; c.fillStyle = col; c.beginPath(); c.ellipse(4.5, 5.8, 8 + v*12, 1.6 + v*2, 0, 0, Math.PI*2); c.fill();
      for(let k = 0; k < 8; k++){ const a = k*Math.PI/4; c.globalAlpha = 1 - v; spark(c, 4.5 + Math.cos(a)*(7 + v*20), 5.2 - Math.abs(Math.sin(a))*v*9, 2*(1 - v), k % 2 ? "#ffffff" : col); } c.restore(); }
  }

  /* ---------- 13 Ara 2026 (kullanıcı: "Hiçlik, Hayalet, Ay Işığı, Altın Kanat, Anka, Ejder, Galaksi, Plazma, Şimşek, Bulut, Şeker, Buz, Okyanus: çizimlerinin detaylarına in, animasyonlarını güçlendir"):
     EK KATMAN. Her modelin kendi çiziminin arkasına (back) ve önüne (front) eklenen ayrıntı ve hareket. Havadayken (air > 4) güçlenir.
     Koordinat: topuk x≈-8, burun x≈16.5, yaka y≈-12, taban altı y≈5. n: vitrinde (big) tam, sahada yarı sayıda parçacık. ---------- */
  const fr = x => x - Math.floor(x), PI2 = Math.PI*2;
  const cyc = (t, sp, ph) => fr(t*sp + ph);   // 0→1 yinelenen
  const sweep = (c, t, sp, col) => { const u = cyc(t, sp, 0); if(u > 0.45) return; const x = -12 + u/0.45*34; c.save(); upper(c); c.clip(); c.globalAlpha = Math.sin(u/0.45*Math.PI)*0.55; poly(c, [[x, 3], [x + 2.2, 3], [x + 7.2, -13], [x + 5, -13]], col); c.restore(); };   // sayadan geçen ışık şeridi
  const PLUS = {
    buz: {
      back(c, t, li, air, big){ const n = big ? 6 : 3; for(let k = 0; k < n; k++){ const u = cyc(t, 0.16, k/n + li*0.3), x = -10 + rnd(k + 3)*26 - u*5, y = 5.4 - u*3.2; halo(c, x, y, 3.2 + u*3, `rgba(200,240,255,${0.34*(1 - u)})`, "rgba(200,240,255,0)"); } },
      front(c, t, li, air, big){ sweep(c, t + li*0.7, 0.3, "#ffffff");
        c.fillStyle = "rgba(225,247,255,.95)"; for(let k = 0; k < 7; k++){ const x = -6.4 + k*3.3, h = 1.1 + rnd(k + 9)*1.7; c.beginPath(); c.moveTo(x - 0.75, 4.75); c.lineTo(x + 0.75, 4.75); c.lineTo(x + 0.1, 4.75 + h); c.closePath(); c.fill(); }   // tabandan sarkan buz sarkıtları
        const m = cyc(t, 0.5, li*0.4); if(m < 0.5){ const k = Math.floor(t*0.5 + li*0.4) % 7; dot(c, -6.3 + k*3.3, 6.4 + m*7, 0.38*(1 - m), "rgba(190,235,255,.95)"); }   // eriyen damla
        const n = big ? 9 : 5; for(let k = 0; k < n; k++){ const u = cyc(t, 0.22 + rnd(k)*0.12, rnd(k + 5)), x = -11 + rnd(k + 1)*30 + Math.sin(t*1.6 + k)*1.4, y = -15 + u*21, r = 0.55 + rnd(k + 2)*0.6;
          c.save(); c.translate(x, y); c.rotate(t*0.9 + k); c.globalAlpha = Math.sin(u*Math.PI); c.strokeStyle = "#ffffff"; c.lineWidth = 0.22; c.beginPath(); for(let q = 0; q < 3; q++){ const a = q*Math.PI/3; c.moveTo(-Math.cos(a)*r, -Math.sin(a)*r); c.lineTo(Math.cos(a)*r, Math.sin(a)*r); } c.stroke(); c.restore(); }   // kar taneleri
        if(air > 4){ for(let k = 0; k < 5; k++){ const a = t*5 + k*1.26; spark(c, 4.5 + Math.cos(a)*11, -3 + Math.sin(a)*8, 1.1, "#dff6ff"); } } } },
    okyanus: {
      back(c, t, li, air, big){ const e = air > 4 ? 1.7 : 1; for(let k = 0; k < 3; k++){ const u = cyc(t, 0.55, k/3 + li*0.2), x = -8.5 - u*5*e, y = 3 - Math.sin(u*Math.PI)*6.5*e; c.globalAlpha = 1 - u; dot(c, x, y, 0.75 - u*0.3, "#bff6ff"); dot(c, x + 1.3, y + 1.1, 0.4, "#ffffff"); } c.globalAlpha = 1;   // topuktan sıçrayan su
        halo(c, 4.5, 6, 13, "rgba(60,200,230,.28)", "rgba(60,200,230,0)"); },
      front(c, t, li, air, big){ sweep(c, t + li, 0.24, "#d8fffb");
        c.save(); mids(c); c.clip(); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 0.5; c.beginPath(); for(let x = -9; x <= 19; x += 0.8){ const y = 2.3 + Math.sin(x*0.9 - t*3.4 + li)*0.55; x === -9 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); c.restore();   // taban boyunca akan köpük
        const n = big ? 8 : 4; for(let k = 0; k < n; k++){ const u = cyc(t, 0.3 + rnd(k)*0.2, rnd(k + 4)), x = -7 + rnd(k + 2)*23 + Math.sin(t*2.4 + k*1.7)*0.9, y = 3 - u*17, r = 0.35 + rnd(k + 6)*0.55; c.globalAlpha = (1 - u)*0.9; c.strokeStyle = "#e8fffd"; c.lineWidth = 0.2; c.beginPath(); c.arc(x, y, r, 0, PI2); c.stroke(); dot(c, x - r*0.35, y - r*0.35, r*0.22, "#ffffff"); } c.globalAlpha = 1;
        const j = cyc(t, 0.2, li*0.5); if(j < 0.34){ const u = j/0.34, x = 9 + u*9, y = -4 - Math.sin(u*Math.PI)*7; c.save(); c.translate(x, y); c.rotate(-1 + u*2); c.fillStyle = "#ffd36b"; c.beginPath(); c.ellipse(0, 0, 1.25, 0.55, 0, 0, PI2); c.fill(); poly(c, [[-1.1, 0], [-2, -0.7], [-2, 0.7]], "#ff9a3d"); dot(c, 0.65, -0.15, 0.14, "#1a2250"); c.restore();   // burnun üstünden atlayan balık
          if(u > 0.85) for(let q = 0; q < 3; q++) dot(c, 18 + q*0.9 - 0.9, -3 - q*0.7, 0.3, "#e8fffd"); } } },
    seker: {
      back(c, t, li, air, big){ halo(c, 4.5, -3, 15 + (air > 4 ? 4 : 0), `rgba(255,156,200,${0.2 + Math.sin(t*2.6 + li)*0.07})`, "rgba(255,156,200,0)"); },
      front(c, t, li, air, big){ sweep(c, t + li*0.5, 0.26, "#ffffff");
        const cols = ["#ff5a9a", "#7fe8d0", "#ffd84a", "#9a7bff", "#ffffff"], n = big ? 12 : 6; for(let k = 0; k < n; k++){ const u = cyc(t, 0.2 + rnd(k)*0.15, rnd(k + 7)), x = -11 + rnd(k + 1)*30 + Math.sin(t*1.3 + k)*1.2, y = -16 + u*23;
          c.save(); c.translate(x, y); c.rotate(t*2.2 + k*1.9); c.globalAlpha = Math.sin(u*Math.PI); c.fillStyle = cols[k % 5]; c.beginPath(); c.roundRect(-0.85, -0.24, 1.7, 0.48, 0.24); c.fill(); c.restore(); }   // yağan serpinti
        for(let k = 0; k < 5; k++){ const s = TW(t, k*1.7 + li); if(s > 0.05) spark(c, -5 + rnd(k + 11)*19, -9 + rnd(k + 12)*9, 1.5*s, "#ffffff"); }   // şeker pırıltısı
        const d = cyc(t, 0.45, li*0.3); c.globalAlpha = 1 - d; dot(c, -2.2 + (Math.floor(t*0.45 + li*0.3) % 4)*3.1, -7.4 + d*6.5, 0.55 - d*0.2, "#fff6fb"); c.globalAlpha = 1;   // yakadan damlayan krema
        if(air > 4) for(let k = 0; k < 6; k++){ const a = t*4 + k*1.05; star5(c, 4.5 + Math.cos(a)*12, -3 + Math.sin(a)*8.5, 0.9, cols[k % 4]); } } },
    bulut: {
      back(c, t, li, air, big){ halo(c, 11, -9.5, 6.5 + Math.sin(t*2.4)*1.2, "rgba(255,240,170,.55)", "rgba(255,240,170,0)");   // güneş ışınları
        for(let k = 0; k < 2; k++){ const u = cyc(t, 0.07, k*0.5 + li*0.2); c.globalAlpha = Math.sin(u*Math.PI)*0.8; cloud(c, -16 + u*38, -13 + k*3.4, 1.15 - k*0.25, "#ffffff", null); } c.globalAlpha = 1; },   // arkadan süzülen bulutlar
      front(c, t, li, air, big){ sweep(c, t + li*0.6, 0.22, "#ffffff");
        const n = big ? 9 : 5; c.strokeStyle = "rgba(150,210,255,.95)"; c.lineWidth = 0.28; for(let k = 0; k < n; k++){ const u = cyc(t, 0.9 + rnd(k)*0.5, rnd(k + 3)), x = -7 + rnd(k + 1)*23, y = 5.2 + u*5.5; c.globalAlpha = 1 - u; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 0.35, y + 1.2); c.stroke(); } c.globalAlpha = 1;   // tabandan yağan yağmur
        const f = cyc(t, 0.23, li*0.5); if(f < 0.09){ c.globalAlpha = 1 - f/0.09; glowLine(c, [[2, 5.2], [3.2, 7.4], [1.8, 7.6], [3.4, 10.4]], "#fff6a0", 0.3, 1); c.globalAlpha = 1; }   // ara sıra çakan küçük şimşek
        const b = cyc(t, 0.12, 0.3 + li*0.4), bx = -14 + b*36, by = -15 + Math.sin(b*9)*1.2, w = Math.sin(t*11)*0.8; c.strokeStyle = "#31406e"; c.lineWidth = 0.28; c.beginPath(); c.moveTo(bx - 1.1, by - w); c.quadraticCurveTo(bx - 0.5, by - 0.5, bx, by); c.quadraticCurveTo(bx + 0.5, by - 0.5, bx + 1.1, by - w); c.stroke();   // uçan kuş
        if(air > 4){ for(let k = 0; k < 3; k++) cloud(c, -6 + k*9 + Math.sin(t*3 + k)*1.5, 7.5 + k % 2, 1.2, "rgba(255,255,255,.85)", null); } } },
    simsek: {
      back(c, t, li, air, big){ const p = Math.pow(Math.max(0, Math.sin(t*5.2 + li)), 6); halo(c, 4.5, -3, 17, `rgba(120,200,255,${0.16 + p*0.34})`, "rgba(120,200,255,0)"); },
      front(c, t, li, air, big){ const u = cyc(t, air > 4 ? 1.1 : 0.42, li*0.37), sd = Math.floor(t*(air > 4 ? 1.1 : 0.42) + li*0.37);
        if(u < 0.2){ const a = 1 - u/0.2, x0 = 1 + rnd(sd)*10; c.save(); c.globalAlpha = a; bolt(c, x0 - 3, -19, x0, -8.5, sd*3.3, 5, 3, "#fff6a0", 0.34, 1); c.restore();   // yukarıdan düşen yıldırım
          halo(c, x0, -8.5, 4.5*a, `rgba(255,250,200,${0.8*a})`, "rgba(255,250,200,0)"); c.save(); upper(c); c.clip(); c.fillStyle = `rgba(255,255,255,${0.3*a})`; c.fillRect(-10, -14, 30, 20); c.restore(); }
        c.save(); mids(c); c.clip(); const q = cyc(t, 1.3, li*0.5), X = -9 + q*28, P = []; for(let k = 0; k < 7; k++) P.push([X + k*1.05, 3.1 + (k % 2 ? -0.75 : 0.75)]); glowLine(c, P, "#bfe9ff", 0.26, 1); c.restore();   // tabanda koşan akım
        const n = big ? 6 : 3; for(let k = 0; k < n; k++){ const s = TW(t*1.8, k*2.3 + li); if(s > 0.1){ const x = -8 + rnd(k + sd)*25, y = -11 + rnd(k + 4 + sd)*15; line(c, [[x - 0.9*s, y], [x, y - 0.5*s], [x + 0.3*s, y + 0.4*s], [x + 1.1*s, y - 0.2*s]], "#ffffff", 0.2); } }   // küçük kıvılcımlar
        if(air > 4){ c.save(); c.globalAlpha = 0.9; bolt(c, 0, 5.5, -3, 5.5 + Math.min(24, air*0.5), sd*1.7 + Math.floor(t*14), 4, 2.6, "#bfe9ff", 0.3, 1); bolt(c, 9, 5.5, 12, 5.5 + Math.min(24, air*0.5), sd*2.9 + Math.floor(t*14), 4, 2.6, "#fff6a0", 0.3, 1); c.restore(); } } },
    plazma: {
      back(c, t, li, air, big){ const u = cyc(t, 0.6, li*0.5); c.save(); c.globalAlpha = (1 - u)*0.55; c.strokeStyle = "#ff8af5"; c.lineWidth = 0.5*(1 - u) + 0.1; c.beginPath(); c.ellipse(4.5, -3, 6 + u*13, 4.5 + u*9, 0, 0, PI2); c.stroke(); c.restore();   // genişleyen iyon halkası
        halo(c, 4.5, -3, 15, `rgba(255,90,240,${0.16 + Math.sin(t*6 + li)*0.06})`, "rgba(255,90,240,0)"); },
      front(c, t, li, air, big){ const sd = Math.floor(t*(air > 4 ? 16 : 9)), n = air > 4 ? 5 : 3, ox = 3.2, oy = -1.6;
        c.save(); upper(c); c.clip(); for(let k = 0; k < n; k++){ const a = rnd(sd + k*5.1)*PI2, R = 7 + rnd(sd + k)*5; bolt(c, ox, oy, ox + Math.cos(a)*R, oy + Math.sin(a)*R*0.75, sd + k*9.7, 5, 1.7, k % 2 ? "#9fd0ff" : "#ff8af5", 0.2, 0.9); } c.restore();   // küreden sayaya atlayan yaylar
        halo(c, ox, oy, 2.6 + Math.sin(t*12)*0.5, "rgba(255,255,255,.8)", "rgba(255,120,245,0)");
        const m = big ? 7 : 4; for(let k = 0; k < m; k++){ const a = t*(1.2 + rnd(k)*1.4) + k*2.1, R = 11 + Math.sin(t*2 + k)*2; mote(c, 4.5 + Math.cos(a)*R, -3 + Math.sin(a)*R*0.62, 0.5, k % 2 ? "159,208,255" : "255,90,240", 0.9); }   // çevrede dolanan yüklü parçacıklar
        c.save(); mids(c); c.clip(); const q = cyc(t, 0.9, li*0.3), X = -9 + q*28; halo(c, X, 3, 3.4, "rgba(255,160,250,.95)", "rgba(255,160,250,0)"); c.restore(); } },
    galaksi: {
      back(c, t, li, air, big){ c.save(); c.translate(4.5, -3); c.scale(1, 0.55); const n = big ? 34 : 16; for(let k = 0; k < n; k++){ const s = k/n, a = s*7.4 + t*(0.5 + (air > 4 ? 0.9 : 0)) + (k % 2)*Math.PI, R = 3 + s*14; c.globalAlpha = (1 - s)*0.85; dot(c, Math.cos(a)*R, Math.sin(a)*R, 0.22 + (1 - s)*0.34, k % 3 ? "#d9c2ff" : "#ff9ae6"); } c.restore(); },   // arkada dönen sarmal yıldız tozu
      front(c, t, li, air, big){ const u = cyc(t, 0.3, li*0.45); if(u < 0.3){ const q = u/0.3, x = -9 + q*27, y = -13 + q*9; c.save(); upper(c); c.clip(); c.globalAlpha = Math.sin(q*Math.PI); c.strokeStyle = grad(c, x - 6, y - 2, x, y, ["rgba(255,255,255,0)", "#ffffff"]); c.lineWidth = 0.35; c.beginPath(); c.moveTo(x - 6, y - 2); c.lineTo(x, y); c.stroke(); spark(c, x, y, 1.1, "#ffffff"); c.restore(); }   // sayadan geçen kayan yıldız
        const n = big ? 10 : 5; for(let k = 0; k < n; k++){ const s = TW(t*1.3, k*1.9 + li*2); if(s > 0.06) spark(c, -8 + rnd(k + 21)*25, -11.5 + rnd(k + 22)*14, 0.5 + s*0.9, k % 3 ? "#ffffff" : "#ffd6f6"); }   // göz kırpan yıldızlar
        const a = -t*1.1 + li, front = Math.sin(a) > 0; if(front){ const x = 4.5 + Math.cos(a)*14, y = -3 + Math.sin(a)*4.2; c.save(); c.translate(x, y); c.rotate(-0.4); c.strokeStyle = "rgba(255,214,246,.9)"; c.lineWidth = 0.22; c.beginPath(); c.ellipse(0, 0, 1.9, 0.55, 0, 0, PI2); c.stroke(); dot(c, 0, 0, 0.95, "#7b5cff"); dot(c, -0.3, -0.3, 0.35, "#c9b8ff"); c.restore(); } } },   // halkalı ikinci gezegen
    ejder: {
      back(c, t, li, air, big){ halo(c, 4.5, -2, 15, `rgba(46,229,157,${0.14 + Math.sin(t*3 + li)*0.05})`, "rgba(46,229,157,0)");
        const u = cyc(t, 0.26, li*0.5), on = u < 0.36 || air > 4; if(on){ const q = air > 4 ? 0.5 + Math.sin(t*20)*0.15 : Math.sin(u/0.36*Math.PI), L = 11*q; c.save(); c.translate(17.5, -1.4); c.rotate(Math.PI/2 - 0.12);   // burundan ileri püsküren ateş
          flame(c, 0, 0, L, 2.3*q + 0.4, "rgba(255,90,20,0)", "#ff7a1f"); flame(c, 0, 0, L*0.68, 1.5*q + 0.3, "rgba(255,210,61,0)", "#ffe36b"); flame(c, 0, 0, L*0.36, 0.8*q + 0.2, "rgba(255,255,255,0)", "#ffffff"); c.restore(); } },
      front(c, t, li, air, big){ sweep(c, t + li*0.8, 0.2, "#c9ffd9");
        for(let k = 0; k < 3; k++){ const u = cyc(t, 0.4, k/3 + li*0.2), x = 15.5 + u*2.5 + Math.sin(t*2 + k)*0.6, y = -3.6 - u*7.5; halo(c, x, y, 1 + u*2.2, `rgba(210,220,215,${0.36*(1 - u)})`, "rgba(210,220,215,0)"); }   // burun deliğinden tüten duman
        const p = 0.5 + Math.sin(t*3.2 + li)*0.5; halo(c, 6.2, -3.3, 2.2 + p*1.8, `rgba(255,214,90,${0.25 + p*0.4})`, "rgba(255,214,90,0)");   // gözde atan ışık
        const n = big ? 7 : 4; for(let k = 0; k < n; k++){ const u = cyc(t, 0.34 + rnd(k)*0.2, rnd(k + 8)), x = -8 + rnd(k + 2)*25 + Math.sin(t*2 + k)*1, y = 4 - u*17; c.globalAlpha = 1 - u; dot(c, x, y, 0.3 + (1 - u)*0.25, k % 2 ? "#ffd86b" : "#ff8a3d"); } c.globalAlpha = 1; } },   // yükselen korlar
    anka: {
      back(c, t, li, air, big){ const e = air > 4 ? 1.6 : 1; halo(c, 3, -5, 17*e, "rgba(255,120,30,.3)", "rgba(255,120,30,0)");
        for(let k = 0; k < 6; k++){ const x = -9 + k*4.6, h = (6 + Math.sin(t*7 + k*1.7 + li)*2.2 + rnd(k)*3)*e; flame(c, x + Math.sin(t*5 + k)*0.7, -7.5 + (k % 2)*3, h, 1.9, "rgba(255,90,20,0)", "rgba(255,150,40,.75)"); flame(c, x + Math.sin(t*5 + k)*0.7, -7.5 + (k % 2)*3, h*0.55, 1.1, "rgba(255,230,120,0)", "rgba(255,236,150,.85)"); } },   // arkadan yükselen alev perdesi
      front(c, t, li, air, big){ sweep(c, t + li*0.4, 0.28, "#fff3b0");
        for(let k = 0; k < 9; k++){ const x = -7.6 + k*2.9, h = 1.5 + Math.abs(Math.sin(t*8 + k*1.3 + li))*1.9; flame(c, x, 5, h, 0.85, "rgba(255,120,20,0)", "#ffb347"); }   // tabanı yalayan alev dilleri
        const n = big ? 12 : 6; for(let k = 0; k < n; k++){ const u = cyc(t, 0.3 + rnd(k)*0.25, rnd(k + 4)), x = -10 + rnd(k + 1)*28 + Math.sin(t*2.6 + k*1.4)*1.4, y = 3 - u*20; c.globalAlpha = (1 - u); dot(c, x, y, 0.2 + (1 - u)*0.32, k % 3 ? "#ffd86b" : "#ffffff"); } c.globalAlpha = 1;   // yükselen kıvılcımlar
        const f = cyc(t, 0.16, li*0.5), fx = -10 - f*7, fy = -6 + f*11 + Math.sin(f*10)*1.2; c.save(); c.translate(fx, fy); c.rotate(Math.sin(f*10)*0.8 + 2.4); c.globalAlpha = Math.sin(f*Math.PI); feather(c, 3.4, 1, ["#ffe066", "#ff7a1f"], false); c.restore(); } },   // süzülerek düşen ateş tüyü
    kanat: {
      back(c, t, li, air, big){ const u = cyc(t, 0.5, li*0.5); c.save(); c.globalAlpha = (1 - u)*0.6; c.strokeStyle = "#ffe9a6"; c.lineWidth = 0.45*(1 - u) + 0.1; c.beginPath(); c.ellipse(4.5, -2, 8 + u*11, 5 + u*7, 0, 0, PI2); c.stroke(); c.restore();   // genişleyen altın hale
        halo(c, -11, -11, 9, `rgba(255,216,107,${0.26 + Math.sin(t*2.2 + li)*0.1})`, "rgba(255,216,107,0)"); },
      front(c, t, li, air, big){ sweep(c, t + li*0.6, 0.34, "#fffbe0");
        const n = big ? 12 : 6; for(let k = 0; k < n; k++){ const u = cyc(t, 0.24 + rnd(k)*0.2, rnd(k + 6)), x = -17 + rnd(k + 1)*12 + Math.sin(t*1.8 + k)*0.8, y = -15 + u*20; const s = Math.sin(u*Math.PI); spark(c, x, y, 0.5 + s*0.8, k % 2 ? "#ffe9a6" : "#ffffff"); }   // kanattan dökülen altın tozu
        for(let k = 0; k < 4; k++){ const s = TW(t*1.4, k*2.1 + li); if(s > 0.05) spark(c, -4 + rnd(k + 31)*19, -9 + rnd(k + 32)*11, 1.9*s, "#ffffff"); }
        const f = cyc(t, 0.14, li*0.5), fx = -13 - f*5 + Math.sin(f*9)*2, fy = -10 + f*16; c.save(); c.translate(fx, fy); c.rotate(Math.sin(f*9)*0.9 + 2.2); c.globalAlpha = Math.sin(f*Math.PI); feather(c, 3.6, 1, ["#ffffff", "#ffd86b"], false); c.restore(); } },   // süzülen altın tüy
    ay: {
      back(c, t, li, air, big){ const p = 0.5 + Math.sin(t*1.6 + li)*0.5; halo(c, -8.2, -13, 7 + p*2.5, `rgba(220,230,255,${0.3 + p*0.18})`, "rgba(220,230,255,0)");
        c.save(); c.globalAlpha = 0.4 + p*0.3; c.strokeStyle = "#eef2ff"; c.lineWidth = 0.18; c.beginPath(); c.arc(-8.2, -13, 5.2 + p*0.8, 0, PI2); c.stroke(); c.restore();   // ayın çevresinde hale
        c.save(); for(let k = 0; k < 3; k++){ const g = grad(c, 0, -19, 0, -9, ["rgba(140,160,255,0)", `rgba(${k % 2 ? "170,255,220" : "170,150,255"},.22)`, "rgba(140,160,255,0)"]); c.fillStyle = g; c.beginPath(); for(let x = -12; x <= 20; x += 2){ const y = -15 + k*1.6 + Math.sin(x*0.35 + t*0.9 + k*2)*1.5; x === -12 ? c.moveTo(x, y) : c.lineTo(x, y); } for(let x = 20; x >= -12; x -= 2) c.lineTo(x, -11 + k*1.6 + Math.sin(x*0.35 + t*0.9 + k*2 + 0.6)*1.5); c.closePath(); c.fill(); } c.restore(); },   // arkada dalgalanan gece ışığı
      front(c, t, li, air, big){ const P = [[-3, -6.5], [0.5, -8.2], [3.6, -5.4], [7.2, -6.4], [9.4, -3.2]], lit = Math.floor(t*1.6 + li) % (P.length + 2);   // sırayla yanan takımyıldız
        c.save(); upper(c); c.clip(); c.strokeStyle = "rgba(220,230,255,.45)"; c.lineWidth = 0.14; c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); P.forEach((p, i) => spark(c, p[0], p[1], i === lit ? 1.5 : 0.6, i === lit ? "#ffffff" : "#cfd8f0")); c.restore();
        const u = cyc(t, 0.22, li*0.4); if(u < 0.22){ const q = u/0.22, x = 19 - q*26, y = -17 + q*7; c.globalAlpha = Math.sin(q*Math.PI); line(c, [[x + 5.5, y - 1.5], [x, y]], "rgba(255,255,255,.8)", 0.3); spark(c, x, y, 1.2, "#ffffff"); c.globalAlpha = 1; }   // kayan yıldız
        const n = big ? 10 : 5; for(let k = 0; k < n; k++){ const v = cyc(t, 0.12 + rnd(k)*0.1, rnd(k + 5)), x = -10 + rnd(k + 2)*28, y = -14 + v*19; c.globalAlpha = Math.sin(v*Math.PI)*0.9; dot(c, x + Math.sin(t + k)*0.8, y, 0.2 + rnd(k + 9)*0.2, "#eef2ff"); } c.globalAlpha = 1;   // süzülen ay tozu
        if(air > 4) for(let k = 0; k < 5; k++){ const a = t*3 + k*1.26; crescent(c, 4.5 + Math.cos(a)*12, -3 + Math.sin(a)*8, 0.9, a, "#eef2ff"); } } },
    hayalet: {
      back(c, t, li, air, big){ const e = air > 4 ? 1.6 : 1; for(let k = 0; k < 4; k++){ c.save(); c.globalAlpha = 0.34 - k*0.06; c.strokeStyle = k % 2 ? "#9fe8ff" : "#ffffff"; c.lineWidth = 1.5 - k*0.25; c.beginPath(); for(let s = 0; s <= 1.001; s += 0.1){ const x = -7 - s*13*e, y = -9 + k*3.6 + Math.sin(s*5 - t*3 + k*1.4 + li)*1.5*s; s ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }   // topuktan geriye dalgalanan sis şeritleri
        halo(c, 4.5, -3, 15, `rgba(170,225,255,${0.16 + Math.sin(t*2.2 + li)*0.07})`, "rgba(170,225,255,0)"); },
      front(c, t, li, air, big){ for(let k = 0; k < 3; k++){ const a = t*(0.9 + k*0.25) + k*2.1 + li, x = 4.5 + Math.cos(a)*13, y = -4 + Math.sin(a)*6.5, fl = 0.75 + Math.sin(t*9 + k)*0.25;   // çevrede dolanan ruh alevleri
          if(Math.sin(a) < -0.2) continue; flame(c, x, y + 1.3, 3*fl, 0.95, "rgba(159,232,255,0)", "rgba(159,232,255,.9)"); flame(c, x, y + 1.3, 1.7*fl, 0.5, "rgba(255,255,255,0)", "#ffffff"); halo(c, x, y, 2.6, "rgba(159,232,255,.4)", "rgba(159,232,255,0)"); }
        const n = big ? 8 : 4; for(let k = 0; k < n; k++){ const u = cyc(t, 0.2 + rnd(k)*0.14, rnd(k + 3)), x = -9 + rnd(k + 1)*27 + Math.sin(t*1.4 + k)*1.6, y = 4 - u*18; halo(c, x, y, 1.1 + u*1.6, `rgba(235,250,255,${0.42*Math.sin(u*Math.PI)})`, "rgba(235,250,255,0)"); }   // yükselen sis tanecikleri
        const f = cyc(t, 0.17, li*0.5); if(f > 0.9){ c.save(); upper(c); c.clip(); c.fillStyle = `rgba(255,255,255,${(1 - Math.abs(f - 0.95)/0.05)*0.4})`; c.fillRect(-10, -14, 30, 20); c.restore(); }   // ara sıra titreyen beliriş
        sweep(c, t + li*0.9, 0.18, "#ffffff"); } },
    hiclik: {
      back(c, t, li, air, big){ const e = air > 4 ? 2 : 1; c.save(); c.translate(4.5, -3); c.rotate(-0.28); c.scale(1, 0.42); const n = big ? 44 : 20; for(let k = 0; k < n; k++){ const s = rnd(k + 1), a = k*2.4 + t*(1.5 - s)*e, R = 9.5 + s*8.5; c.globalAlpha = 0.25 + (1 - s)*0.6; dot(c, Math.cos(a)*R, Math.sin(a)*R, 0.22 + (1 - s)*0.36, k % 4 ? "#b45cff" : "#f0dcff"); }
        c.globalAlpha = 0.55; c.strokeStyle = "#7a2bd6"; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 0, 11.5, 0, PI2); c.stroke(); c.restore();   // çevrede dönen birikim diski
        halo(c, 4.5, -3, 18, `rgba(150,60,255,${0.2 + Math.sin(t*3 + li)*0.07})`, "rgba(150,60,255,0)"); },
      front(c, t, li, air, big){ for(let k = 0; k < 3; k++){ const u = cyc(t, 0.5, k/3 + li*0.2); c.save(); c.globalAlpha = u*0.5; c.strokeStyle = "#e3c4ff"; c.lineWidth = 0.22; c.beginPath(); c.ellipse(4.5, -3, 15*(1 - u) + 1.5, 9.5*(1 - u) + 1, 0, 0, PI2); c.stroke(); c.restore(); }   // içe çekilen çekim halkaları
        const sd = Math.floor(t*(air > 4 ? 3 : 1.1) + li*0.4), u = fr(t*(air > 4 ? 3 : 1.1) + li*0.4); if(u < 0.3){ const a = rnd(sd*1.7)*PI2; c.save(); c.globalAlpha = 1 - u/0.3; bolt(c, 4.5 + Math.cos(a)*16, -3 + Math.sin(a)*10, 4.5 + Math.cos(a)*4, -3 + Math.sin(a)*2.5, sd*4.1, 5, 2.6, "#d9a8ff", 0.3, 1); c.restore(); }   // karadeliğe çakan mor şimşek
        for(let k = 0; k < 4; k++){ const a = -t*0.8 + k*PI2/4 + li; if(Math.sin(a) < 0) continue; const x = 4.5 + Math.cos(a)*14.5, y = -3 + Math.sin(a)*5; c.save(); c.translate(x, y + Math.sin(t*2 + k)*0.6); c.rotate(t*1.1 + k); poly(c, [[0, -1.5], [0.8, 0], [0, 1.5], [-0.8, 0]], "#b06cff"); poly(c, [[0, -1.5], [0.8, 0], [0, 0]], "#f0dcff"); c.restore(); }   // yörüngede dönen ametist kırıkları
        for(let k = 0; k < 8; k++){ const x = -7.4 + k*3.2, h = 1.6 + Math.abs(Math.sin(t*6 + k*1.9 + li))*2.3; flame(c, x, 5, h, 0.8, "rgba(60,0,110,0)", "rgba(170,90,255,.9)"); }   // tabandan yükselen kara alev
        const n = big ? 8 : 4; for(let k = 0; k < n; k++){ const v = cyc(t, 0.3 + rnd(k)*0.2, rnd(k + 7)), a = rnd(k + 2)*PI2, R = 16*(1 - v); c.globalAlpha = v; dot(c, 4.5 + Math.cos(a + v*2)*R, -3 + Math.sin(a + v*2)*R*0.6, 0.3, "#f0dcff"); } c.globalAlpha = 1; } },   // içeri emilen ışık tanecikleri
  };

  /* Bir ayakkabıyı çizer. ctx bilek noktasına taşınmış (gerekirse çevrilmiş) olmalıdır.
     o = {t: saniye, li: ayak sırası (iki ayak eşzamanlı parlamasın), air: yerden yükseklik, role, big} */
  function gemShoe(m, o){
    const sh = SHOES[m], F = sh && FX[sh.fx]; if(!F) return;
    const c = ctx, t = o.t || 0, li = o.li || 0, air = o.air || 0, big = !!o.big, gl = typeof F.gl === "function" ? F.gl(t, li) : F.gl, fill = v => typeof v === "function" ? v(c) : v;
    const tk = o.tip || (window.shoeTipOf ? window.shoeTipOf(m) : null), P0 = window.SHOE_TIP && window.SHOE_TIP[tk], has = k => !!P0 && P0.f.includes(k);
    TP = P0 ? {d:P0.top + 11.7, ds:P0.sole - 3.3} : null; const td = TP ? TP.d : 0, te = TP ? TP.ds : 0;
    c.save(); c.lineJoin = "round"; c.lineCap = "round"; c.translate(0, -Math.max(0, te));
    if(o.role !== "pose" && !big && !F.plain) tierFx(c, sh, F, t, li, air);
    const PX = PLUS[sh.fx]; if(PX && PX.back){ c.save(); try{ PX.back(c, t, li, air, big); }catch(e){} c.restore(); }
    if(F.back) F.back(c, t, li, air, big);
    if(air > 18 && o.role !== "pose" && !big && !F.plain){ const h = Math.min(70, air*0.45);   // sıçrayış izi
      c.save(); c.globalAlpha = 0.6; c.fillStyle = grad(c, 0, 0, 0, h, F.tr.concat("rgba(0,0,0,0)")); c.fillRect(-5, 0, 14, h); c.restore(); }
    outs(c); c.fillStyle = F.out; c.fill();
    c.save(); if(F.midGlow && !big){ c.shadowColor = gl; c.shadowBlur = 5 + Math.sin(t*4 + li)*2; } mids(c); c.fillStyle = F.mid(c, t, li); c.fill(); c.restore();
    c.save(); mids(c); c.clip();
    if(F.midFx) F.midFx(c, t, li, big);
    c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-8.5, 1.1, 27, 0.45);
    if(big){ c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 0.18; c.beginPath(); for(let x = -6.4; x < 17; x += 1.15){ c.moveTo(x, 3.75); c.lineTo(x, 4.5); } c.stroke(); }
    c.restore();
    if(P0){ const by = 4.3 + te;   // türe göre taban ayrıntıları
      if(has("air")){ c.fillStyle = "rgba(150,230,255,.85)"; c.beginPath(); c.roundRect(-6.2, 2.1, 9.4, 2.6, 1.2); c.fill(); c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(-5.2, 2.6, 4, .5); }
      if(has("cup")){ c.strokeStyle = "rgba(0,0,0,.2)"; c.lineWidth = .3; c.beginPath(); for(let x = -6.4; x < 16.6; x += 2){ c.moveTo(x, 2.4); c.lineTo(x, by - .4); } c.stroke(); }
      if(has("cut")){ c.fillStyle = "rgba(10,12,20,.8)"; [[0.2, 0], [7.8, 0]].forEach(([x]) => { c.beginPath(); c.moveTo(x, by + 1.4); c.lineTo(x + .7, 1.9); c.lineTo(x + 1.4, by + 1.4); c.closePath(); c.fill(); }); }
      if(has("lug")){ c.fillStyle = F.out; for(let k = 0; k < 8; k++) c.fillRect(-6.8 + k*3, by + 1, 2, 1.3); }
      if(has("herring")){ c.strokeStyle = "rgba(255,255,255,.55)"; c.lineWidth = .4; c.beginPath(); for(let k = 0; k < 12; k++){ const x = -7 + k*2; c.moveTo(x, by - .3); c.lineTo(x + 1, by + 1); c.lineTo(x + 2, by - .3); } c.stroke(); }
      if(has("pivot")){ c.fillStyle = "rgba(255,255,255,.7)"; c.beginPath(); c.arc(11, by + .5, 1, 0, 6.3); c.fill(); } }
    c.save(); if(!big && !F.plain){ c.shadowColor = gl; c.shadowBlur = 8 + Math.sin(t*5 + li)*3; } upper(c); c.fillStyle = F.up(c, t, li); c.fill(); c.restore();   // saya
    c.save(); upper(c); c.clip();
    F.pat(c, t, li, big);
    if(F.heel){ heelP(c); c.fillStyle = fill(F.heel); c.fill(); }
    if(F.toe){ toeP(c); c.fillStyle = fill(F.toe); c.fill(); }
    if(P0){   // türe göre saya ayrıntıları
      if(has("knit")){ c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = .35; c.beginPath(); for(let k = -4; k < 14; k++){ c.moveTo(-8 + k*2, 2); c.lineTo(-3 + k*2, -15); } c.stroke(); }
      if(has("mesh")){ c.fillStyle = "rgba(0,0,0,.2)"; for(let r = 0; r < 4; r++) for(let k = 0; k < 9; k++){ c.beginPath(); c.arc(-4 + k*2.1 + (r % 2), -5.6 + r*1.7, .4, 0, 6.3); c.fill(); } }
      if(has("strapTop")){ c.fillStyle = F.out; c.fillRect(-8, -7.6 + td, 12.4, 2.4); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(1.6, -7.1 + td, 1.6, 1.4); }
      if(has("strapMid")){ c.fillStyle = F.out; c.beginPath(); c.moveTo(-.6, 2); c.lineTo(2.2, -6.6); c.lineTo(6.4, -5.2); c.lineTo(4.8, 2); c.closePath(); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(2.9, -5.2, 2, 1.2); }
      if(has("tab")){ c.fillStyle = F.out; c.fillRect(-8.4, -12 + td, 2.2, 3.6); } }
    c.save(); c.translate(0, td);
    if(!F.fur){ c.beginPath(); c.moveTo(-6.7, -10.5); c.lineTo(-4.1, -10.6); c.quadraticCurveTo(-1.4, -9.4, 1.3, -10.8); c.lineTo(1.7, -9.5); c.quadraticCurveTo(-1.4, -8, -4.3, -9.2); c.lineTo(-6.6, -9); c.closePath();   // yaka astarı
      c.fillStyle = F.lin || "rgba(0,0,0,.3)"; c.fill(); }
    c.restore();
    c.fillStyle = grad(c, 0, -3.4, 0, 2.2, [`rgba(${F.shd || "0,0,0"},0)`, `rgba(${F.shd || "0,0,0"},.2)`]); c.fillRect(-9, -3.4, 28, 6);   // hacim: tabana doğru gölge
    c.fillStyle = grad(c, 0, -11.6, 0, -7, ["rgba(255,255,255,.22)", "rgba(255,255,255,0)"]); c.fillRect(-9, -11.8, 28, 5);
    if(big){ c.setLineDash([0.55, 0.5]); c.lineWidth = 0.2; c.strokeStyle = F.stitch || "rgba(255,255,255,.6)";   // dikişler
      if(F.heel){ c.beginPath(); c.moveTo(-7.4, -5); c.quadraticCurveTo(-3, -4.9, -2.15, 1.7); c.stroke(); }
      if(F.toe){ c.beginPath(); c.moveTo(10.95, -3.1); c.quadraticCurveTo(9.7, -0.7, 11.05, 1.7); c.stroke(); }
      c.beginPath(); c.moveTo(3.5, -7.9); c.bezierCurveTo(4.8, -4.4, 8.8, -2.8, 12.4, -1.7); c.stroke(); c.setLineDash([]); }
    c.restore();
    if(F.emb){ c.save(); c.translate(-2.1, 0.8); F.emb(c, t, big); c.restore(); }   // amblem: yan panelin ortası (bağcık deliklerinden uzak)
    c.strokeStyle = F.lace; c.lineWidth = big ? 0.55 : 0.9;   // bağcıklar
    if(!has("sock")) LACES.forEach(([x, y], i) => { const ly = y + td*(1 - i/3)*.6; c.beginPath(); c.moveTo(x - 0.15, ly + 0.2); c.lineTo(x - 1.75, ly + 1.55); c.stroke(); if(big) dot(c, x - 1.95, ly + 1.72, 0.3, "rgba(0,0,0,.4)"); });
    c.strokeStyle = `rgba(255,255,255,${F.hl == null ? 0.5 : F.hl})`; c.lineWidth = big ? 0.45 : 0.7; c.beginPath(); c.moveTo(10.4, -3); c.quadraticCurveTo(14.6, -1.9, 15.7, -0.3); c.stroke();   // burun ve topuk parlaması
    c.beginPath(); c.moveTo(-6, -7.6); c.quadraticCurveTo(-6.5, -4.5, -6.6, -1.6); c.stroke();
    if(F.front) F.front(c, t, li, air, big);
    if(PX && PX.front){ c.save(); try{ PX.front(c, t, li, air, big); }catch(e){ if(!PX.err){ PX.err = 1; console.error("ayakkabı ek katman", sh.fx, e); } } c.restore(); }
    c.restore(); TP = null;
  }

  /* Vitrin çizimi: tek ayakkabı, büyük, hafif eğik, altında gölge. Zemin saydamdır (arka planı CSS verir). */
  function shoeArt(cv, m, o){
    o = o || {}; const g = cv.getContext("2d"), w = cv.width, h = cv.height, old = ctx;
    const B = (FX[SHOES[m].fx] || {}).box || (SHOES[m].fx === "kanat" ? [-17.5, -18.5, 20, 7.5] : [-13.5, -15.5, 20.5, 7.5]);   // çizimin kapladığı kutu: sol, üst, sağ, alt
    const k = Math.min(w/(B[2] - B[0] + 2), h/(B[3] - B[1]))*(o.zoom || 1), cx = w/2 - (B[0] + B[2])/2*k, cy = h/2 - (B[1] + B[3])/2*k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
    g.fillStyle = "rgba(0,0,0,.34)"; g.beginPath(); g.ellipse(cx + 4.6*k, cy + 6.3*k, 13*k, 1.25*k, 0, 0, Math.PI*2); g.fill();
    ctx = g; try{ g.translate(cx, cy); g.scale(k, k); g.rotate(-0.05); gemShoe(m, {t:o.t == null ? performance.now()/1000 : o.t, li:0, air:o.air || 0, role:"pose", big:k >= 5}); }
    finally{ ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  }
  const THUMBS = {};
  function shoeThumb(m){   // sabit küçük resim (dolap çipi, vitrin ızgarası, Elmas Mağazası satırı)
    const key = m + "|" + (window.shoeTipOf ? window.shoeTipOf(m) : "");   // tür değişince küçük resim de değişir
    if(!THUMBS[key]){ const cv = document.createElement("canvas"); cv.width = 180; cv.height = 120; shoeArt(cv, m, {t:0.62}); THUMBS[key] = cv.toDataURL("image/png"); }
    return THUMBS[key];
  }
  /* ---------- 2b) TAKIM PARÇALARI: bandana, bileklik, çorap (12 Aralık 2026; kullanıcı: "aynısını bileklik, çorap ve bandanaya da yap, takım olsun") ----------
     Her ayakkabının aynı temada üç parçası daha vardır. Kayıtta renk alanı "ea:<tema>" olur (S.acc.bandana.c = "ea:buz");
     ACC_COLS'a aynı adla bir taban rengi eklenir, böylece ana çizim parçayı o renkte çizer, bu dosya üstüne dokuyu ve armayı işler.
     Alınan temalar S.acc[parça].sets dizisinde durur. */
  const PIECES = ["bandana", "bileklik", "corap"];
  const PPRICE = [null, [150, 100, 120], [220, 150, 180], [350, 250, 300], [350, 250, 300], [600, 400, 500]];   // kademeye göre: bandana, bileklik, çorap
  // b: taban rengi (ana çizim bu renkle boyar; bileklik bu renkten tanınır, bu yüzden hiçbir yerde kullanılmayan tonlar), a: şerit, g: kumaş geçişi, tr: kenar
  const KIT = {
    buz: {b:"#a8e1fe", a:"#ffffff", g:["#f2fcff", "#a8e1fe", "#4aa8f0"], tr:"#2f7fd0", ds:["Kırağı deseni, kar tanesi arması", "Frost veins, snowflake crest"]},
    lav: {b:"#1b0e0c", a:"#ff8a1e", g:["#3a241e", "#1b0e0c", "#0e0605"], tr:"#ff8a1e", ds:["Obsidyen kumaş, kor çatlakları, alev arması", "Obsidian cloth, ember cracks, flame crest"]},
    yakut: {b:"#e1123b", a:"#ffd86a", g:["#ff7d98", "#e1123b", "#8a0020"], tr:"#ffd86a", ds:["Kesme yakut yüzeyler, altın kenar", "Cut-ruby facets, gold trim"]},
    galaksi: {b:"#36219b", a:"#ff5ad5", g:["#0b0a33", "#36219b", "#9a3bd6"], tr:"#8ff3ff", ds:["Bulutsu kumaş, göz kırpan yıldızlar", "Nebula cloth, twinkling stars"]},
    prizma: {b:"#b779fe", a:"#fffffe", g:["#8ff3ff", "#b779fe", "#ff7ad9"], tr:"#ffffff", ds:["Işıkla renk değiştiren hologram kumaş", "Hologram cloth that shifts with the light"]},
    ejder: {b:"#10895a", a:"#ffd86c", g:["#25cf7e", "#10895a", "#064a31"], tr:"#ffd86c", ds:["Zümrüt pullar, altın kenar, ejder gözü", "Emerald scales, gold trim, dragon eye"]},
    kanat: {b:"#f6f0e0", a:"#ffc83e", g:["#ffffff", "#f6f0e0", "#e2d4b0"], tr:"#e0a92e", ds:["Krem kumaş, altın biye, tüy arması", "Cream cloth, gold piping, feather crest"]},
    kraliyet: {b:"#5b199b", a:"#ffd86d", g:["#8f3ade", "#5b199b", "#370a63"], tr:"#ffd86d", fur:1, ds:["Mor kadife, kürk kenar, taç arması", "Purple velvet, fur trim, crown crest"]},
    karaelmas: {b:"#17171e", a:"#bff6fe", g:["#30303f", "#17171e", "#08080c"], tr:"#8ff3ff", ds:["Kesme siyah kumaş, pırlanta dizisi", "Faceted black cloth, a row of diamonds"]},
    okyanus: {b:"#2bb6d8", a:"#fffffc", g:["#9af7ea", "#2bb6d8", "#0d6fb0"], tr:"#fffffc", ds:["Dalga deseni, köpük kenar, dalga arması", "Wave pattern, foam trim, wave crest"]},
    simsek: {b:"#1b2254", a:"#ffe84b", g:["#3f4f96", "#1b2254", "#0b0e2a"], tr:"#ffe84b", ds:["Gece laciverti kumaş, çakan şimşekler", "Midnight cloth with flashing bolts"]},
    sakura: {b:"#ffc5db", a:"#fffffd", g:["#fff5f9", "#ffc5db", "#ff8fba"], tr:"#d6548a", ds:["Açan kiraz çiçekleri, çiçek arması", "Cherry blossoms in bloom, blossom crest"]},
    neon: {b:"#16161f", a:"#ff3df1", g:["#2c2c3e", "#16161f", "#08080d"], tr:"#3df5fe", ds:["Siyah kumaş, pembe ve mavi neon şeritler", "Black cloth, pink and cyan neon stripes"]},
  };
  Object.assign(KIT, {   // 12 Ara 2026: yeni takımların kumaşları
    aurora: {b:"#0b1838", a:"#3dffb1", g:["#17367a", "#0b1838", "#050818"], tr:"#3dffb1", ds:["Gece laciverti kumaş, dalgalanan kutup ışıkları", "Midnight cloth with rippling northern lights"]},
    anka: {b:"#ff7b20", a:"#fff3b9", g:["#ffe36b", "#ff7b20", "#c2130c"], tr:"#ffd86e", ds:["Alev tüyleri, altın kenar, ateş arması", "Flame feathers, gold trim, fire crest"]},
    hayalet: {b:"#a3e3fe", a:"#fffffb", g:["#f6feff", "#a3e3fe", "#4d77e0"], tr:"#fffffb", ds:["Sis gibi kumaş, göz kırpan yüz", "Mist-like cloth with a blinking face"]},
    safak: {b:"#e8588a", a:"#ffd36c", g:["#4a2f8a", "#e8588a", "#ffb05a"], tr:"#ffd36c", ds:["Gün doğumu renkleri, süzülen bulutlar, güneş arması", "Sunrise colours, drifting clouds, sun crest"]},
    bulut: {b:"#7dc5fe", a:"#fffffc", g:["#d4f1ff", "#7dc5fe", "#4a8fe8"], tr:"#fffffc", ds:["Gök mavisi kumaş, kabarık bulutlar, gökkuşağı", "Sky-blue cloth, fluffy clouds, a rainbow"]},
    plazma: {b:"#15092d", a:"#ff5af1", g:["#34125c", "#15092d", "#070312"], tr:"#ff5af1", ds:["Koyu mor kumaş, üstünde çakan plazma yayları", "Deep violet cloth with crackling plasma arcs"]},
    girdap: {b:"#0b2141", a:"#3dffe1", g:["#12486e", "#0b2141", "#050a1e"], tr:"#3dffe1", ds:["Dönen girdap, içine akan ışık taneleri", "A turning vortex pulling in specks of light"]},
    run: {b:"#242b39", a:"#5ab8fe", g:["#465066", "#242b39", "#10141d"], tr:"#5ab8fe", ds:["Yontma taş dokusu, sırayla tutuşan rünler", "Carved stone with runes that light in turn"]},
    supernova: {b:"#0e0729", a:"#ff5ad7", g:["#2c1670", "#0e0729", "#020108"], tr:"#fffffa", ds:["Bulutsu kumaş, şok halkaları, renk değiştiren ışık", "Nebula cloth, shock rings, colour-shifting light"]},
  });
  if(typeof ACC_COLS === "object" && ACC_COLS) Object.keys(KIT).forEach(fx => { ACC_COLS["ea:" + fx] = KIT[fx].b; });   // dizi uzunluğu değişmez: renk seçicide görünmez
  const kitOf = st => st && typeof st.c === "string" && st.c.indexOf("ea:") === 0 && KIT[st.c.slice(3)] ? st.c.slice(3) : null;
  const rnd = i => { const v = Math.sin(i*12.9898 + 4.1)*43758.5453; return v - Math.floor(v); };
  const hueG = (c, x0, y0, x1, y1, t) => { const g = c.createLinearGradient(x0, y0, x1, y1); for(let i = 0; i < 6; i++) g.addColorStop(i/5, `hsl(${Math.round(t*70 + i*52) % 360},92%,${i % 2 ? 66 : 58}%)`); return g; };
  const shine = (c, w, h, t, a, sp) => { const sx = -h - 3 + ((t*(sp || 0.45)) % 2)*(w + h + 6); poly(c, [[sx, h], [sx + 1.7, h], [sx + 1.7 + h*0.6, 0], [sx + h*0.6, 0]], `rgba(255,255,255,${a})`); };
  function facets(c, w, h, a, edge, big){   // kesme taş yüzeyleri: uzun kenar boyunca kareler, her biri dört üçgen
    const hz = w >= h, s = Math.min(w, h), n = Math.max(1, Math.round(Math.max(w, h)/s)), d = Math.max(w, h)/n;
    for(let i = 0; i < n; i++){ const P = hz ? [[i*d, 0], [i*d + d, 0], [i*d + d, h], [i*d, h]] : [[0, i*d], [w, i*d], [w, i*d + d], [0, i*d + d]];
      const m = [(P[0][0] + P[2][0])/2 + (rnd(i) - 0.5)*s*0.34, (P[0][1] + P[2][1])/2 + (rnd(i + 9) - 0.5)*s*0.34];
      for(let k = 0; k < 4; k++) poly(c, [P[k], P[(k + 1) % 4], m], `rgba(${(k + i) % 2 ? "255,255,255" : "0,0,0"},${a*(0.45 + rnd(i*4 + k))})`);
      c.strokeStyle = edge; c.lineWidth = big ? 0.16 : 0.28; c.beginPath(); for(let k = 0; k < 4; k++){ c.moveTo(P[k][0], P[k][1]); c.lineTo(m[0], m[1]); } c.moveTo(P[1][0], P[1][1]); c.lineTo(P[2][0], P[2][1]); c.stroke(); } }
  // kumaş dokuları: (0,0)-(w,h) dikdörtgenine çizilir; birim sahadaki pikseldir
  const KP = {
    buz(c, w, h, t, big){ const n = Math.ceil(w*h/15); c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = big ? 0.2 : 0.34; c.beginPath();
      for(let i = 0; i < n; i++){ const x = (i + 0.5)/n*w + (rnd(i) - 0.5)*1.4, y = 1 + rnd(i + 31)*(h - 2), r = 0.9 + rnd(i + 7)*0.7;
        for(let k = 0; k < 3; k++){ const a = k*Math.PI/3 + rnd(i)*1.2; c.moveTo(x - Math.cos(a)*r, y - Math.sin(a)*r); c.lineTo(x + Math.cos(a)*r, y + Math.sin(a)*r); } }
      c.stroke(); if(big) for(let i = 0; i < n; i += 2) spark(c, (i + 0.5)/n*w, 1 + rnd(i + 60)*(h - 2), 0.5 + 0.5*TW(t, i), "#ffffff"); },
    lav(c, w, h, t){ const hz = w >= h, n = Math.max(2, Math.ceil(Math.max(w, h)/5.5)), P = [];
      c.fillStyle = hz ? grad(c, 0, h*0.35, 0, h, ["rgba(255,80,20,0)", "rgba(255,80,20,.5)"]) : grad(c, 0, 0, w, 0, ["rgba(255,80,20,.4)", "rgba(255,80,20,0)"]); c.fillRect(0, 0, w, h);
      for(let i = 0; i < n; i++){ const u = (i + 0.3 + rnd(i)*0.5)/n*Math.max(w, h), s = Math.min(w, h), j = k => (rnd(i*5 + k) - 0.5)*2.4;
        P.push(hz ? [[u + j(0), 0], [u + j(1), s*0.38], [u + j(2), s*0.7], [u + j(3), s]] : [[0, u + j(0)], [s*0.38, u + j(1)], [s*0.7, u + j(2)], [s, u + j(3)]]);
        if(i % 2) P.push(hz ? [[u + j(1), s*0.38], [u + j(1) + 2.6, s*0.5]] : [[s*0.38, u + j(1)], [s*0.5, u + j(1) + 2.6]]); }
      c.globalAlpha = 0.68 + 0.32*Math.sin(t*3); P.forEach(p => line(c, p, "#ff4a12", 0.95)); c.globalAlpha = 1; P.forEach(p => line(c, p, "#ffd23d", 0.36)); },
    yakut(c, w, h, t, big){ facets(c, w, h, 0.2, "rgba(255,205,215,.7)", big); shine(c, w, h, t, 0.3); },
    galaksi(c, w, h, t, big){ const r = Math.min(w, h); halo(c, w*0.28, h*0.42, r*0.95, "rgba(90,225,255,.6)", "rgba(90,225,255,0)"); halo(c, w*0.74, h*0.6, r*0.9, "rgba(255,150,235,.6)", "rgba(255,150,235,0)");
      const n = Math.ceil(w*h/8); for(let i = 0; i < n; i++){ const x = rnd(i)*w, y = rnd(i + 40)*h, a = 0.4 + 0.6*Math.abs(Math.sin(t*1.7 + i*1.9));
        if(big && i % 5 === 0) spark(c, x, y, 0.7*a + 0.2, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.26 : 0.4)*(big ? 0.8 : 1.1), `rgba(255,255,255,${a})`); } },
    prizma(c, w, h, t, big){ if(big){ c.strokeStyle = "rgba(255,255,255,.17)"; c.lineWidth = 0.14; c.beginPath(); for(let x = -h; x < w; x += 0.9){ c.moveTo(x, h); c.lineTo(x + h*0.6, 0); } c.stroke(); }
      shine(c, w, h, t, 0.5, 0.5); shine(c, w, h, t + 0.5, 0.3, 0.5); },
    ejder(c, w, h, t, big){ c.lineWidth = big ? 0.22 : 0.36;
      for(let r = 0; r*2.05 < h + 2; r++) for(let x = (r % 2)*1.3 - 1; x < w + 1.4; x += 2.6){ const y = r*2.05 - 0.6;
        c.strokeStyle = "rgba(2,40,24,.62)"; c.beginPath(); c.arc(x, y, 1.3, 0.2, Math.PI - 0.2); c.stroke();
        if(big){ c.strokeStyle = "rgba(190,255,205,.3)"; c.beginPath(); c.arc(x, y + 0.4, 1.3, 0.6, Math.PI - 0.6); c.stroke(); } } },
    kanat(c, w, h, t, big){ const hz = w >= h; c.strokeStyle = "#e0a92e"; c.lineWidth = big ? 0.42 : 0.62; c.beginPath();
      if(hz){ c.moveTo(0, h*0.66); c.bezierCurveTo(w*0.3, h*0.3, w*0.7, h*0.7, w, h*0.36); } else { c.moveTo(w*0.66, 0); c.bezierCurveTo(w*0.3, h*0.3, w*0.7, h*0.7, w*0.36, h); } c.stroke();
      c.strokeStyle = "rgba(200,145,30,.55)"; c.lineWidth = big ? 0.18 : 0.26; const n = Math.ceil(Math.max(w, h)/4.2);
      for(let i = 0; i < n; i++){ const u = (i + 0.5)/n*Math.max(w, h), v = Math.min(w, h)*(i % 2 ? 0.26 : 0.76); c.beginPath(); c.arc(hz ? u : v, (hz ? v : u) + 1.5, 1.5, -2.3, -0.8); c.stroke(); }
      shine(c, w, h, t, 0.35, 0.3); },
    kraliyet(c, w, h, t, big){ c.strokeStyle = "rgba(255,216,107,.4)"; c.lineWidth = big ? 0.18 : 0.28; c.beginPath();
      for(let x = -h; x < w + h; x += 2.4){ c.moveTo(x, h); c.lineTo(x + h*0.72, 0); c.moveTo(x, 0); c.lineTo(x + h*0.72, h); } c.stroke(); },
    karaelmas(c, w, h, t, big){ facets(c, w, h, 0.11, "rgba(190,240,255,.4)", big); shine(c, w, h, t, 0.2, 0.4);
      const hz = w >= h, n = Math.max(1, Math.floor(Math.max(w, h)/2.7)); for(let i = 0; i < n; i++){ const u = (i + 0.5)/n*Math.max(w, h), x = hz ? u : w*0.5, y = hz ? h*0.5 : u;
        dot(c, x, y, big ? 0.34 : 0.42, "#eafcff"); spark(c, x, y, 1.9*TW(t*1.15, i*1.7), i % 3 ? "#ffffff" : `hsl(${(i*70 + Math.round(t*40)) % 360},100%,86%)`); } },
  };
  KP.okyanus = (c, w, h, t, big) => { const hz = w >= h, L0 = hz ? w : h, S0 = hz ? h : w;
    for(let r = 0; (r + 0.5)*2.5 < S0 + 1; r++){ c.beginPath(); for(let u = 0; u <= L0; u += 0.7){ const v = 1.1 + r*2.5 + Math.sin(u*0.8 + t*2 + r*1.3)*0.6; const x = hz ? u : v, y = hz ? v : u; u ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = `rgba(255,255,255,${0.9 - r*0.14})`; c.lineWidth = big ? 0.24 : 0.4; c.stroke(); }
    const n = Math.ceil(w*h/26); for(let i = 0; i < n; i++) dot(c, rnd(i + 3)*w, rnd(i + 51)*h, big ? 0.22 : 0.3, "rgba(255,255,255,.85)"); };
  KP.simsek = (c, w, h, t, big) => { const hz = w >= h, L0 = hz ? w : h, S0 = hz ? h : w, n = Math.max(1, Math.round(L0/7));
    for(let i = 0; i < n; i++){ const u = (i + 0.5)/n*L0, a = 0.45 + 0.55*(Math.sin(t*11 + i*2.4) > 0.1 ? 1 : 0.3), j = k => (rnd(i*5 + k) - 0.5)*1.6;
      const P = [[u - 1.4 + j(0), 0], [u + 0.6 + j(1), S0*0.4], [u - 0.7 + j(2), S0*0.52], [u + 1.5 + j(3), S0]].map(([a0, b0]) => hz ? [a0, b0] : [b0, a0]);
      glowLine(c, P, i % 2 ? "#ffe84a" : "#8fd8ff", big ? 0.24 : 0.36, a); } };
  KP.sakura = (c, w, h, t, big) => { const n = Math.max(2, Math.ceil(w*h/20));
    for(let i = 0; i < n; i++){ const x = (i + 0.5)/n*w + (rnd(i) - 0.5)*1.6, y = 1.3 + rnd(i + 23)*(h - 2.6); blossom(c, x, y, 1 + rnd(i + 8)*0.5, rnd(i + 5)*3, "#ffffff", "#ff5c98"); }
    for(let i = 0; i < n; i++) dot(c, rnd(i + 70)*w, rnd(i + 90)*h, big ? 0.2 : 0.28, "rgba(255,255,255,.8)"); };
  KP.neon = (c, w, h, t, big) => { const hz = w >= h, L0 = hz ? w : h, S0 = hz ? h : w, lw = big ? 0.26 : 0.38;
    const ln = (v, col, a) => glowLine(c, hz ? [[0, v], [L0, v]] : [[v, 0], [v, L0]], col, lw, a);
    ln(S0*0.3, "#ff3df0", 0.72 + 0.28*Math.sin(t*4)); ln(S0*0.7, "#3df5ff", 0.72 + 0.28*Math.sin(t*4 + 2.2));
    const u = ((t*0.5) % 1.3)*L0; halo(c, hz ? u : S0*0.5, hz ? S0*0.5 : u, S0*0.7, "rgba(255,255,255,.55)", "rgba(255,255,255,0)"); };
  /* 12 Ara 2026: yeni takımların kumaş dokuları */
  const AX = (w, h) => { const hz = w >= h; return {hz, L0:hz ? w : h, S0:hz ? h : w, P:(u, v) => hz ? [u, v] : [v, u]}; };
  KP.aurora = (c, w, h, t, big) => { const A = AX(w, h), n = Math.ceil(w*h/9);
    for(let i = 0; i < n; i++) dot(c, rnd(i)*w, rnd(i + 40)*h, (i % 3 ? 0.22 : 0.34)*(big ? 0.8 : 1.1), `rgba(255,255,255,${0.3 + 0.7*Math.abs(Math.sin(t*1.6 + i*1.9))})`);
    [["61,255,176", 0.14, 0], ["61,214,255", 0.4, 1.7], ["182,120,255", 0.62, 3.1]].forEach(([rgb, f, p]) => { const top = [], th = A.S0*0.42;
      for(let u = 0; u <= A.L0 + 0.1; u += 1.2) top.push([u, A.S0*f + Math.sin(u*0.5 + t*1.1 + p)*A.S0*0.1]);
      c.beginPath(); top.forEach(([u, v], i) => { const [x, y] = A.P(u, v); i ? c.lineTo(x, y) : c.moveTo(x, y); }); for(let i = top.length - 1; i >= 0; i--){ const [x, y] = A.P(top[i][0], top[i][1] + th); c.lineTo(x, y); } c.closePath();
      c.fillStyle = A.hz ? grad(c, 0, A.S0*f - 1, 0, A.S0*f + th, [`rgba(${rgb},.9)`, `rgba(${rgb},.3)`, `rgba(${rgb},0)`]) : grad(c, A.S0*f - 1, 0, A.S0*f + th, 0, [`rgba(${rgb},.9)`, `rgba(${rgb},.3)`, `rgba(${rgb},0)`]); c.fill();
      line(c, top.map(([u, v]) => A.P(u, v)), "rgba(255,255,255,.6)", big ? 0.15 : 0.24); }); };
  KP.anka = (c, w, h, t, big) => { c.lineWidth = big ? 0.16 : 0.28;
    for(let r = 0, y = 0.4; y < h + 2; y += 1.9, r++) for(let x = (r % 2)*1.35; x < w + 1.5; x += 2.7){ c.beginPath(); c.moveTo(x - 1.35, y - 1.3); c.quadraticCurveTo(x - 1.4, y + 1.1, x, y + 1.5); c.quadraticCurveTo(x + 1.4, y + 1.1, x + 1.35, y - 1.3); c.closePath();
      c.fillStyle = `rgba(255,${Math.max(70, 236 - r*30)},${Math.max(20, 110 - r*18)},.42)`; c.fill(); c.strokeStyle = "rgba(140,30,0,.5)"; c.stroke(); if(big) line(c, [[x, y - 1], [x, y + 1.2]], "rgba(255,244,190,.6)", 0.12); }
    shine(c, w, h, t, 0.3, 0.5); };
  KP.safak = (c, w, h, t, big) => { const A = AX(w, h), s = Math.min(w, h), m = A.P(A.L0*0.5, A.S0*0.62);
    c.save(); c.translate(m[0], m[1]); c.rotate(t*0.18); c.fillStyle = "rgba(255,244,200,.2)"; for(let k = 0; k < 12; k++){ c.rotate(Math.PI/6); c.beginPath(); c.moveTo(0, 0); c.lineTo(30, -1.8); c.lineTo(30, 1.8); c.closePath(); c.fill(); } c.restore();
    halo(c, m[0], m[1], s*0.9, "rgba(255,246,200,.9)", "rgba(255,170,90,0)");
    const n = Math.max(2, Math.round(A.L0/7)); for(let i = 0; i < n; i++){ const u = ((i + 0.5)/n*A.L0 + t*(0.5 + (i % 2)*0.3)) % (A.L0 + 4) - 2, p = A.P(u, A.S0*(0.22 + (i % 3)*0.2)); cloud(c, p[0], p[1], 0.62 + (i % 2)*0.2, i % 2 ? "rgba(255,225,235,.8)" : "rgba(255,255,255,.88)", "rgba(120,50,130,.25)"); } };
  KP.bulut = (c, w, h, t, big) => { const A = AX(w, h), n = Math.max(2, Math.round(A.L0/4.6));
    for(let i = 0; i < n; i++){ const u = ((i + 0.5)/n*A.L0 + t*(0.4 + (i % 2)*0.25)) % (A.L0 + 4) - 2, p = A.P(u, A.S0*(0.3 + (i % 2)*0.36)); cloud(c, p[0], p[1] + Math.sin(t*1.1 + i)*0.2, 0.8 + (i % 3)*0.14, "#ffffff", "rgba(40,90,190,.28)"); } };
  KP.plazma = (c, w, h, t, big) => { const A = AX(w, h), sd = Math.floor(t*14), n = Math.max(2, Math.round(A.L0/4.5)), m = A.P(A.L0*0.5, A.S0*0.5);
    halo(c, m[0], m[1], Math.min(w, h)*1.1, "rgba(200,90,255,.5)", "rgba(200,90,255,0)");
    for(let i = 0; i < n; i++){ const a = 0.35 + 0.65*rnd(sd*1.7 + i*9.1), e = A.P((i + 0.5)/n*A.L0, i % 2 ? 0 : A.S0); bolt(c, m[0], m[1], e[0], e[1], sd + i*13, 4, 1.7, i % 3 === 0 ? "#9fd0ff" : i % 3 === 1 ? "#ff5af0" : "#c07aff", big ? 0.18 : 0.3, a); } };
  KP.girdap = (c, w, h, t, big) => { const A = AX(w, h), n = Math.max(1, Math.round(A.L0/(A.S0*1.5)));
    for(let i = 0; i < n; i++){ const m = A.P((i + 0.5)/n*A.L0, A.S0*0.5); halo(c, m[0], m[1], A.S0*0.8, "rgba(61,255,224,.45)", "rgba(61,255,224,0)"); swirl(c, m[0], m[1], A.S0*0.85, 1, -t*1.5 + i*1.3, ["#3dffe0", "#5ab8ff", "#a07aff"], big ? 0.26 : 0.4); dot(c, m[0], m[1], A.S0*0.07, "#ffffff"); } };
  KP.run = (c, w, h, t, big) => { const A = AX(w, h), n = Math.max(2, Math.round(A.L0/3.6));
    for(let i = 1; i < n; i++){ const u = i/n*A.L0; line(c, [A.P(u, 0), A.P(u + (rnd(i + 3) - 0.5)*1.4, A.S0)], "rgba(0,0,0,.4)", big ? 0.22 : 0.34); }
    for(let i = 0; i < n; i++){ const p = A.P((i + 0.5)/n*A.L0, A.S0*0.5); glyph(c, i, p[0], p[1], Math.min(1.5, A.S0*0.26), "#7fd0ff", big ? 0.2 : 0.3, Math.max(0, Math.sin(t*1.7 - i*1.05))**2, true); } };
  KP.hayalet = (c, w, h, t, big) => { const A = AX(w, h); for(let k = 0; (k + 0.5)*2.3 < A.S0 + 1; k++){ c.beginPath(); for(let u = 0; u <= A.L0 + 0.1; u += 0.9){ const [x, y] = A.P(u, 1 + k*2.3 + Math.sin(u*0.6 + t*1.4 + k*1.9)*0.75); u ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.strokeStyle = k % 2 ? "rgba(255,255,255,.6)" : "rgba(40,80,200,.3)"; c.lineWidth = k % 2 ? 0.8 : 1; c.stroke(); }
    const s = A.P(((t*0.3) % 1.3)*A.L0, A.S0*0.5); halo(c, s[0], s[1], A.S0*0.8, "rgba(255,255,255,.7)", "rgba(255,255,255,0)"); };
  KP.supernova = (c, w, h, t, big) => { const r = Math.min(w, h), n = Math.ceil(w*h/8);
    halo(c, w*0.2, h*0.35, r*1.05, "rgba(255,90,214,.62)", "rgba(255,90,214,0)"); halo(c, w*0.8, h*0.65, r, "rgba(70,140,255,.66)", "rgba(70,140,255,0)");
    for(let i = 0; i < n; i++){ const x = rnd(i)*w, y = rnd(i + 40)*h, a = 0.3 + 0.7*Math.abs(Math.sin(t*1.8 + i*1.9)); if(big && i % 5 === 0) spark(c, x, y, 0.7*a + 0.2, "#ffffff"); else dot(c, x, y, (i % 3 ? 0.24 : 0.38)*(big ? 0.8 : 1.1), `rgba(255,255,255,${a})`); }
    for(let k = 0; k < 2; k++){ const q = (t*0.45 + k*0.5) % 1; c.strokeStyle = hsl(t*90 + k*120, 100, 78, (1 - q)*0.9); c.lineWidth = big ? 0.24 : 0.4; c.beginPath(); c.ellipse(w/2, h/2, 0.6 + q*Math.max(w, h)*0.7, 0.4 + q*Math.max(w, h)*0.45, 0, 0, Math.PI*2); c.stroke(); }
    halo(c, w/2, h/2, r*0.55*(0.85 + 0.15*Math.sin(t*5)), "rgba(255,255,255,.9)", "rgba(255,170,90,0)"); };
  /* 12 Ara 2026: sekiz yeni takımın kumaşları ve dokuları (Orman, Şeker, Zehir, Çark, Ay Işığı, Siber, Hiçlik, Göksel) */
  Object.assign(KIT, {
    orman: {b:"#2f7b3d", a:"#eaffc1", g:["#6cc060", "#2f7b3d", "#134a26"], tr:"#c9a56b", ds:["Yaprak deseni, ahşap kenar, yaprak arması", "Leaf pattern, wooden trim, leaf crest"]},
    seker: {b:"#ff9dc9", a:"#ffffff", g:["#ffe0ef", "#ff9dc9", "#f0609c"], tr:"#7fe8d1", ds:["Pembe kumaş, renkli şeker serpintisi, lolipop arması", "Pink cloth, candy sprinkles, lollipop crest"]},
    zehir: {b:"#172113", a:"#9dff2b", g:["#34481f", "#172113", "#070a06"], tr:"#9dff2b", ds:["Yılan pulları, atan zehir damarları", "Snake scales with pulsing venom veins"]},
    cark: {b:"#9b6327", a:"#f4d48b", g:["#e0aa62", "#9b6327", "#4a2a10"], tr:"#f4d48b", ds:["Bronz kumaş, dönen dişliler, perçinler", "Bronze cloth, turning gears, rivets"]},
    ay: {b:"#141c45", a:"#eef2fe", g:["#2c3c7c", "#141c45", "#060918"], tr:"#cfd8f1", ds:["Gece göğü, sırayla parlayan ay evreleri", "Night sky with moon phases lighting in turn"]},
    siber: {b:"#0f151d", a:"#22e0fe", g:["#232d3c", "#0f151d", "#04060a"], tr:"#22e0fe", ds:["Devre yolları, tarama çizgisi, koşan veri", "Circuit traces, a scanline, running data"]},
    hiclik: {b:"#180931", a:"#b45cfe", g:["#40177a", "#180931", "#030106"], tr:"#b45cfe", ds:["Mor-siyah kumaş, kara delik, atan çatlaklar", "Purple-black cloth, a black hole, pulsing cracks"]},
    goksel: {b:"#fff5dd", a:"#ffc83f", g:["#ffffff", "#fff5dd", "#f2d590"], tr:"#c8912b", ds:["Fildişi kumaş, altın telkâri, dönen ışınlar", "Ivory cloth, gold filigree, turning rays"]},
  });
  ["orman", "seker", "zehir", "cark", "ay", "siber", "hiclik", "goksel"].forEach(fx => { if(typeof ACC_COLS === "object" && ACC_COLS) ACC_COLS["ea:" + fx] = KIT[fx].b; });
  KP.orman = (c, w, h, t, big) => { for(let r = 0, y = 0.6; y < h + 1.5; y += 2.3, r++) for(let x = (r % 2)*1.4 - 1, i = 0; x < w + 1; x += 2.8, i++) leaf(c, x, y, 2.9, 0.5 + Math.sin(t*1.6 + i + r)*0.1, ["#3f9a48", "#2c7d3a", "#58b356"][(i + r) % 3], big ? "rgba(210,245,170,.5)" : 0); };
  KP.seker = (c, w, h, t, big) => { const SP = ["#ffe066", "#7fe8d0", "#ffffff", "#b68cff", "#ff5a7a", "#6bb8ff"], n = Math.ceil(w*h/5);
    for(let i = 0; i < n; i++){ const x = rnd(i + 3)*w, y = rnd(i + 57)*h, a = rnd(i + 11)*3.1; line(c, [[x - Math.cos(a)*0.55, y - Math.sin(a)*0.55], [x + Math.cos(a)*0.55, y + Math.sin(a)*0.55]], SP[i % 6], big ? 0.3 : 0.42); } shine(c, w, h, t, 0.3, 0.4); };
  KP.zehir = (c, w, h, t, big) => { const A = AX(w, h); c.lineWidth = big ? 0.2 : 0.32; c.strokeStyle = "rgba(0,0,0,.5)"; for(let r = 0; r*1.85 < h + 2; r++) for(let x = (r % 2)*1.25 - 1; x < w + 1.4; x += 2.5){ c.beginPath(); c.arc(x, r*1.85 - 0.4, 1.25, 0.15, Math.PI - 0.15); c.stroke(); }
    const n = Math.max(2, Math.round(A.L0/5)); for(let i = 0; i < n; i++){ const u = (i + 0.5)/n*A.L0, j = k => (rnd(i*5 + k) - 0.5)*1.8; glowLine(c, [A.P(u + j(0), 0), A.P(u + j(1), A.S0*0.4), A.P(u + j(2), A.S0*0.7), A.P(u + j(3), A.S0)], "#9dff2a", big ? 0.2 : 0.3, 0.6 + 0.4*Math.sin(t*2.6 + i)); } };
  KP.cark = (c, w, h, t, big) => { const A = AX(w, h), n = Math.max(1, Math.round(A.L0/(A.S0*1.1)));
    for(let i = 0; i < n; i++){ const m = A.P((i + 0.5)/n*A.L0, A.S0*0.5); gear(c, m[0], m[1], A.S0*0.3, 8, (i % 2 ? -1 : 1)*t*1.4 + i, i % 2 ? "#c9ccd6" : "#f4d48a", "rgba(60,30,8,.8)", big ? 0.14 : 0.24); }
    for(let i = 0; i <= n; i++) [0.14, 0.86].forEach(v => { const p = A.P(i/n*A.L0, A.S0*v); dot(c, p[0], p[1], 0.36, "#f4d48a"); }); };
  KP.ay = (c, w, h, t, big) => { const A = AX(w, h), n = Math.ceil(w*h/9); for(let i = 0; i < n; i++) dot(c, rnd(i)*w, rnd(i + 40)*h, (i % 3 ? 0.2 : 0.32)*(big ? 0.8 : 1.1), `rgba(235,240,255,${0.3 + 0.7*Math.abs(Math.sin(t*1.5 + i*1.9))})`);
    const m = Math.max(3, Math.round(A.L0/4)), cur = Math.floor(t*0.8) % m; for(let i = 0; i < m; i++){ const p = A.P((i + 0.5)/m*A.L0, A.S0*0.5), on = i === cur; if(on) halo(c, p[0], p[1], A.S0*0.5, "rgba(230,238,255,.8)", "rgba(230,238,255,0)"); phase(c, p[0], p[1], Math.min(1.5, A.S0*0.2), i % 5, on ? "#ffffff" : "#aab6e0"); } };
  KP.siber = (c, w, h, t, big) => { const A = AX(w, h), n = Math.max(2, Math.round(A.L0/4)), d = A.L0/n;
    for(let i = 0; i < n; i++){ const u = (i + 0.2)*d, v = A.S0*(0.25 + (i % 3)*0.2), P = [A.P(u, v), A.P(u + d*0.45, v), A.P(u + d*0.6, v + A.S0*0.14), A.P(u + d*0.9, v + A.S0*0.14)]; line(c, P, "rgba(34,224,255,.6)", big ? 0.16 : 0.26); dot(c, P[3][0], P[3][1], big ? 0.3 : 0.4, "#22e0ff"); }
    const s = ((t*0.45) % 1.2)*A.L0; line(c, [A.P(s, 0), A.P(s, A.S0)], "rgba(200,248,255,.7)", 0.4); const q = A.P(((t*0.7) % 1.3)*A.L0, A.S0*0.5); mote(c, q[0], q[1], 0.6, "255,90,170", 1); };
  KP.hiclik = (c, w, h, t, big) => { const A = AX(w, h), r = Math.min(w, h), n = Math.ceil(w*h/10), m = A.P(A.L0*0.5, A.S0*0.5), k = Math.max(2, Math.round(A.L0/7));
    halo(c, w*0.2, h*0.3, r, "rgba(170,70,255,.55)", "rgba(170,70,255,0)"); halo(c, w*0.82, h*0.7, r*0.9, "rgba(255,70,200,.4)", "rgba(255,70,200,0)");
    for(let i = 0; i < n; i++) dot(c, rnd(i)*w, rnd(i + 40)*h, (i % 3 ? 0.2 : 0.32)*(big ? 0.8 : 1.1), `rgba(235,215,255,${0.3 + 0.7*Math.abs(Math.sin(t*1.8 + i*1.9))})`);
    for(let i = 0; i < k; i++){ if(Math.abs((i + 0.5)/k - 0.5) < 0.15) continue; const u = (i + 0.5)/k*A.L0, j = q => (rnd(i*5 + q) - 0.5)*1.6; glowLine(c, [A.P(u + j(0), 0), A.P(u + j(1), A.S0*0.45), A.P(u + j(2), A.S0)], i % 2 ? "#ff5ad6" : "#b45cff", big ? 0.18 : 0.28, 0.55 + 0.45*Math.sin(t*3 + i)); }
    swirl(c, m[0], m[1], r*0.9, 1, -t*1.9, ["rgba(180,92,255,.9)", "rgba(255,90,214,.8)"], big ? 0.24 : 0.38); halo(c, m[0], m[1], r*0.42, "rgba(0,0,0,.95)", "rgba(20,0,40,0)"); };
  KP.goksel = (c, w, h, t, big) => { const A = AX(w, h), m = A.P(A.L0*0.5, A.S0*0.5), n = Math.max(2, Math.round(A.L0/5));
    c.save(); c.translate(m[0], m[1]); c.rotate(t*0.15); for(let k = 0; k < 24; k++){ c.rotate(Math.PI/12); c.fillStyle = k % 2 ? "rgba(255,200,61,.24)" : "rgba(255,255,255,.5)"; c.beginPath(); c.moveTo(0, 0); c.lineTo(40, -2); c.lineTo(40, 2); c.closePath(); c.fill(); } c.restore();
    c.strokeStyle = "#c8912a"; c.lineWidth = big ? 0.2 : 0.32; for(let i = 0; i < n; i++){ const p = A.P((i + 0.5)/n*A.L0, A.S0*(i % 2 ? 0.32 : 0.68)), s = Math.min(1.4, A.S0*0.2), d = i % 2 ? 1 : -1; c.beginPath(); for(let a = 0; a <= 8.2; a += 0.3){ const rr = s*(1 - a/9.4), X = p[0] + Math.cos(a*d)*rr*1.25, Y = p[1] + Math.sin(a*d)*rr; a ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.stroke(); }
    shine(c, w, h, t, 0.55, 0.5); };
  // kumaş: geçerli kırpma bölgesine tema rengini ve dokusunu doldurur
  function cloth(c, fx, x, y, w, h, t, big){ const K = KIT[fx];
    c.fillStyle = fx === "prizma" ? hueG(c, x, y, x + w, y + h, t) : grad(c, 0, y, 0, y + h, K.g); c.fillRect(x, y, w, h);
    c.save(); c.translate(x, y); c.lineCap = "round"; c.lineJoin = "round"; KP[fx](c, w, h, t, big); c.restore(); }
  function trim(c, fx, x, y, w, h, big){ const K = KIT[fx];   // kenar şeridi; Kraliyet'te kakım kürkü
    if(!K.fur){ c.fillStyle = K.tr; c.fillRect(x, y, w, h); c.fillStyle = "rgba(255,255,255,.3)"; c.fillRect(x, y, w, Math.min(h, 0.3)); return; }
    c.fillStyle = "#fbf6ea"; c.fillRect(x, y, w, h); const hz = w >= h, n = Math.max(2, Math.round(Math.max(w, h)/(big ? 2.2 : 2.6)));
    for(let i = 0; i < n; i++){ const u = (i + 0.5)/n; c.fillStyle = "#1c1024"; c.beginPath(); c.ellipse(hz ? x + u*w : x + w*(i % 2 ? 0.35 : 0.65), hz ? y + h*(i % 2 ? 0.35 : 0.65) : y + u*h, big ? 0.16 : 0.22, big ? 0.38 : 0.45, hz ? 0.3 : 1.87, 0, Math.PI*2); c.fill(); } }
  function kitEmb(c, fx, x, y, s, t, big){ const F = FX[fx]; if(!F || !F.emb) return; c.save(); c.translate(x - 4.5*s, y + 2.1*s); c.scale(s, s); c.lineCap = "round"; c.lineJoin = "round"; F.emb(c, t, big); c.restore(); }

  /* Sahadaki parçalar: ana çizimin (drawPerson) üstüne işlenir. */
  function kitSock(c, fx, l, t, li){   // l = [x0, y0, x1, y1] bacak; çorap bacağın 0,56-0,99 arası
    const ax = l[0] + (l[2] - l[0])*0.56, ay = l[1] + (l[3] - l[1])*0.56, bx = l[0] + (l[2] - l[0])*0.99, by = l[1] + (l[3] - l[1])*0.99, len = Math.hypot(bx - ax, by - ay), ang = Math.atan2(by - ay, bx - ax);
    c.save(); c.translate(ax, ay); c.rotate(ang); c.beginPath(); c.roundRect(-1.3, -3.9, len + 1.3, 7.8, [1.7, 0, 0, 1.7]); c.clip();
    cloth(c, fx, -1.3, -3.9, len + 1.3, 7.8, t + li*0.4, false); trim(c, fx, -1.3, -3.9, 2.9, 7.8, false);
    c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(1.6, -3.9, 0.45, 7.8);
    c.fillStyle = "rgba(0,0,0,.17)"; c.fillRect(-1.3, 2.3, len + 1.3, 1.6); c.fillStyle = "rgba(255,255,255,.2)"; c.fillRect(-1.3, -3.7, len + 1.3, 1);   // bacağın yuvarlaklığı
    c.restore();
    c.save(); c.translate(ax + (bx - ax)*0.52, ay + (by - ay)*0.52); kitEmb(c, fx, 0, 0, 0.58, t, false); c.restore(); }
  function kitWrist(c, fx, s, w, t){   // s = [x0, y0, x1, y1] bilekliğin kol üstündeki parçası
    const L = Math.hypot(s[2] - s[0], s[3] - s[1]) + 4.6, K = KIT[fx];
    c.save(); c.translate((s[0] + s[2])/2, (s[1] + s[3])/2); c.rotate(Math.atan2(s[3] - s[1], s[2] - s[0])); c.beginPath(); c.roundRect(-L/2, -w/2, L, w, 2.2); c.clip();
    cloth(c, fx, -L/2, -w/2, L, w, t, false); trim(c, fx, -L/2, -w/2, 1.25, w, false); trim(c, fx, L/2 - 1.25, -w/2, 1.25, w, false);
    if(!K.fur){ dot(c, 0, 0, 1.15, K.a); dot(c, -0.3, -0.3, 0.42, "rgba(255,255,255,.85)"); }
    c.fillStyle = "rgba(0,0,0,.2)"; c.fillRect(-L/2, w/2 - 1.6, L, 1.6); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(-L/2, -w/2 + 0.3, L, 1.1);
    c.restore(); }
  function kitBandana(c, fx, x, y, t){   // x, y: oyuncunun (koşu sarsıntısı eklenmiş) konumu; bant ana çizimdekiyle aynı eğri
    const K = KIT[fx];
    c.save(); c.beginPath(); c.moveTo(x - 10.6, y - 114); c.quadraticCurveTo(x, y - 116.5, x + 10.6, y - 114); c.lineTo(x + 10.4, y - 108.6); c.quadraticCurveTo(x, y - 111, x - 10.4, y - 108.6); c.closePath(); c.clip();
    cloth(c, fx, x - 10.7, y - 116.6, 21.4, 8.1, t, false);
    c.lineWidth = K.fur ? 1.1 : 0.75; c.strokeStyle = K.fur ? "#fbf6ea" : K.tr;
    c.beginPath(); c.moveTo(x - 10.6, y - 113.7); c.quadraticCurveTo(x, y - 116.2, x + 10.6, y - 113.7); c.moveTo(x - 10.4, y - 108.9); c.quadraticCurveTo(x, y - 111.3, x + 10.4, y - 108.9); c.stroke();
    c.fillStyle = "rgba(0,0,0,.16)"; c.fillRect(x - 10.7, y - 110.4, 21.4, 2);
    c.restore();
    kitEmb(c, fx, x + 2.4, y - 112.5, 0.6, t, false); spark(c, x + 8.4, y - 114.2, 1.9*TW(t, 1.3), "#ffffff"); }

  /* Vitrin çizimleri: parçanın büyük hâli. Birim sahadaki pikseldir; artPiece ölçekler. */
  function bigSock(c, fx, t){
    c.save(); c.beginPath(); c.moveTo(-3.6, -13); c.lineTo(3.6, -13); c.lineTo(3.6, 3); c.quadraticCurveTo(4, 5.6, 8.4, 6); c.quadraticCurveTo(12.6, 6.6, 12.4, 9.4); c.quadraticCurveTo(12.1, 11.7, 8, 11.7);
    c.lineTo(-0.8, 11.7); c.quadraticCurveTo(-4.4, 11.5, -3.9, 7.4); c.closePath(); c.clip();
    cloth(c, fx, -4.6, -13.2, 17.4, 25.2, t, true);
    c.fillStyle = grad(c, -3.6, 0, 3.6, 0, ["rgba(255,255,255,.2)", "rgba(255,255,255,0)", "rgba(0,0,0,0)", "rgba(0,0,0,.28)"]); c.fillRect(-3.6, -13, 7.2, 17.5);
    c.fillStyle = "rgba(0,0,0,.2)"; c.beginPath(); c.ellipse(-2.6, 10.2, 3.2, 3, 0, 0, Math.PI*2); c.fill(); c.beginPath(); c.ellipse(11.2, 9.4, 2.6, 2.7, 0, 0, Math.PI*2); c.fill();   // topuk ve burun yaması
    c.fillStyle = "rgba(0,0,0,.14)"; c.fillRect(-4.6, 10, 17.4, 2);
    trim(c, fx, -3.6, -13, 7.2, 3.3, true); c.strokeStyle = "rgba(0,0,0,.16)"; c.lineWidth = 0.16; c.beginPath(); for(let x = -3; x < 3.6; x += 0.75){ c.moveTo(x, -12.8); c.lineTo(x, -9.9); } c.stroke();
    c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(-3.6, -9.7, 7.2, 0.35);
    c.restore(); kitEmb(c, fx, 0, -3.4, 1.02, t, true); }
  function bigWrist(c, fx, t){
    const K = KIT[fx];
    c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(0.3, 5.4, 5.6, 0.9, 0, 0, Math.PI*2); c.fill();
    c.save(); c.beginPath(); c.roundRect(-5.2, -4.6, 10.4, 9.2, 1.9); c.clip();
    cloth(c, fx, -5.2, -4.6, 10.4, 9.2, t, true); trim(c, fx, -5.2, -4.6, 10.4, 1.25, true); trim(c, fx, -5.2, 3.35, 10.4, 1.25, true);
    c.fillStyle = grad(c, -5.2, 0, 5.2, 0, ["rgba(255,255,255,.24)", "rgba(255,255,255,0)", "rgba(0,0,0,0)", "rgba(0,0,0,.3)"]); c.fillRect(-5.2, -4.6, 10.4, 9.2);
    c.restore(); kitEmb(c, fx, 0, 0.05, 0.98, t, true);
    if(!K.fur) [-1, 1].forEach(s => spark(c, s*3.9, -2.4*s, 1.3*TW(t, 2 + s), "#ffffff")); }
  function bigBandana(c, fx, t){
    const K = KIT[fx], wv = Math.sin(t*2.2)*0.9, fill = () => fx === "prizma" ? hueG(c, -24, 0, -10, 14, t) : grad(c, 0, -1, 0, 14, K.g), edge = () => { c.strokeStyle = K.fur ? "#fbf6ea" : K.tr; c.lineWidth = 0.34; c.stroke(); };
    c.save(); c.beginPath(); c.moveTo(-13.2, -0.9); c.quadraticCurveTo(0, -4.6, 13.2, -0.9); c.lineTo(12.8, 4.7); c.quadraticCurveTo(0, 1.2, -12.8, 4.7); c.closePath(); c.clip();
    cloth(c, fx, -13.3, -4.7, 26.6, 9.5, t, true);
    c.fillStyle = grad(c, 0, -4, 0, 5, ["rgba(255,255,255,.22)", "rgba(255,255,255,0)", "rgba(0,0,0,.24)"]); c.fillRect(-13.3, -4.7, 26.6, 9.5);
    c.lineWidth = K.fur ? 1.5 : 0.9; c.strokeStyle = K.fur ? "#fbf6ea" : K.tr;
    c.beginPath(); c.moveTo(-13.2, -0.5); c.quadraticCurveTo(0, -4.2, 13.2, -0.5); c.moveTo(-12.8, 4.3); c.quadraticCurveTo(0, 0.8, 12.8, 4.3); c.stroke();
    if(K.fur) for(let i = 0; i < 11; i++){ const u = (i + 0.5)/11, x = -12.6 + u*25.2, q = 4*u*(1 - u); [[-0.6 - 3.6*q, 0.3], [4.2 - 3.4*q, 1.87]].forEach(([y, r], k) => { if((i + k) % 2) return; c.fillStyle = "#1c1024"; c.beginPath(); c.ellipse(x, y, 0.15, 0.36, r, 0, Math.PI*2); c.fill(); }); }
    c.restore();
    kitEmb(c, fx, 0, -0.35, 1.08, t, true); spark(c, 8.6, -2.6, 1.7*TW(t, 0.6), "#ffffff"); spark(c, -6.4, 2.2, 1.4*TW(t, 2.9), "#ffffff"); }
  // parçanın çizim kutusu: [sol, üst, sağ, alt]
  const PBOX = {bandana:[-15.5, -8.5, 15.5, 8.5], bileklik:[-13.8, -6.6, 13.8, 7], corap:[-12.5, -14.6, 20.5, 13.6]};
  function artPiece(cv, piece, fx, o){
    o = o || {}; const g = cv.getContext("2d"), w = cv.width, h = cv.height, B = PBOX[piece], t = o.t == null ? performance.now()/1000 : o.t;
    const k = Math.min(w/(B[2] - B[0] + 3), h/(B[3] - B[1] + 2.5))*(o.zoom || 1), cx = w/2 - (B[0] + B[2])/2*k, cy = h/2 - (B[1] + B[3])/2*k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.save(); g.translate(cx, cy); g.scale(k, k); g.lineCap = "round"; g.lineJoin = "round";
    if(piece === "bandana"){ g.fillStyle = "rgba(0,0,0,.26)"; g.beginPath(); g.ellipse(-3, 15.2, 15, 0.9, 0, 0, Math.PI*2); g.fill(); bigBandana(g, fx, t); }
    else if(piece === "bileklik"){ [[-7.3, 0.4, -0.1], [7.3, -0.3, 0.1]].forEach(([x, y, r], i) => { g.save(); g.translate(x, y); g.rotate(r); bigWrist(g, fx, t + i*0.7); g.restore(); }); }
    else { g.fillStyle = "rgba(0,0,0,.28)"; g.beginPath(); g.ellipse(4, 13, 14.5, 1, 0, 0, Math.PI*2); g.fill();
      [[8, -1.3], [-7.6, 0.9]].forEach(([x, y], i) => { g.save(); g.translate(x, y); bigSock(g, fx, t + i*0.7); g.restore(); }); }
    g.restore(); g.setTransform(1, 0, 0, 1, 0, 0);
  }
  function pieceThumb(piece, fx){ const key = piece + ":" + fx;
    if(!THUMBS[key]){ const cv = document.createElement("canvas"); cv.width = 180; cv.height = 120; artPiece(cv, piece, fx, {t:0.62}); THUMBS[key] = cv.toDataURL("image/png"); }
    return THUMBS[key]; }
  window.EA = {shoeSnd, TIERS, FX, KIT, PIECES, gemIds, gemShoe, shoeArt, shoeThumb, artPiece, pieceThumb, kitSock, kitWrist, kitBandana};
  if(typeof drawShoes !== "function" || typeof renderDolap !== "function") return;   // oyun yok (önizleme sayfası): yalnızca çizim

  /* ---------- 3) OYUNA BAĞLANMA ---------- */
  const css = document.createElement("style");
  css.textContent = `
  #dolap .ea-grp{display:grid;grid-template-columns:1fr 1.6fr;gap:6px;margin:2px 0 8px}
  #dolap .ea-grp button{display:flex;align-items:center;justify-content:center;gap:4px;padding:8px 4px;border-radius:11px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12);color:#cfd6ff;font:800 12.5px/1 var(--ui,inherit);letter-spacing:.3px}
  #dolap .ea-grp button.on{background:rgba(255,200,61,.16);box-shadow:inset 0 0 0 2px #ffc83d;color:#fff}
  #dolap .ea-grp button[data-eag="gem"].on{background:rgba(143,243,255,.15);box-shadow:inset 0 0 0 2px #8ff3ff}
  #dolap .ea-grp img{width:15px;height:15px;margin:0}
  #dolap.ea-std .dol-pv{width:170px;height:187px}
  #dolap .dol-ch.ea-gem{display:flex;flex-wrap:nowrap;justify-content:flex-start;gap:6px;overflow-x:auto;overflow-y:hidden;padding:3px 2px 7px;margin:0 -2px 6px;-webkit-overflow-scrolling:touch;scrollbar-width:none}
  #dolap .dol-ch.ea-gem::-webkit-scrollbar{display:none}
  #dolap .dol-ch.ea-gem button{flex:0 0 78px;min-width:0;padding:5px 2px 5px;gap:1px;box-shadow:inset 0 0 0 1.5px var(--tc);background:linear-gradient(180deg,rgba(255,255,255,.11),rgba(255,255,255,.03));white-space:nowrap}
  #dolap .dol-ch.ea-gem button.on{box-shadow:inset 0 0 0 2.5px #ffc83d,0 0 10px var(--tc);background:rgba(255,200,61,.14)}
  #dolap .dol-ch:not(.ea-gem) i.ea-th{width:46px;height:31px;border-radius:0;background:center/contain no-repeat}
  #dolap .dol-ch.ea-gem i.ea-th{width:66px;height:44px;border-radius:0;background:center/contain no-repeat}
  #dolap .dol-ch.ea-gem em{color:var(--tc);letter-spacing:.5px}
  #dolap .ea-bal{margin:-2px 0 7px;text-align:center;font:700 12px/1.2 var(--ui,inherit);color:#b9c3ee}
  #dolap .ea-vit{display:block;margin:0 auto 8px;padding:4px 12px;border-radius:9px;background:rgba(143,243,255,.12);color:#bff6ff;font:800 12px/1.2 var(--ui,inherit);letter-spacing:.3px}
  #dolap .btn.ea-ask,#eashoes .btn.ea-ask{animation:eaPulse .7s ease-in-out infinite alternate}
  @keyframes eaPulse{from{filter:brightness(1)}to{filter:brightness(1.25)}}
  .gs-row>img.ea-gsi{width:48px;height:32px;margin:0 -7px}
  #eashoes .ea-hero{position:relative;margin:4px 0 6px;border-radius:16px;overflow:hidden;background:radial-gradient(ellipse at 50% 58%,color-mix(in srgb,var(--tc) 46%,#141a38) 0%,#141a38 72%);box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--tc) 70%,transparent)}
  #eashoes .ea-hc{display:block;width:100%;aspect-ratio:560/330}
  #eashoes .ea-tier{position:absolute;left:9px;bottom:8px;padding:3px 9px;border-radius:8px;background:var(--tc);color:#10142c;font:800 11.5px/1.2 var(--ui,inherit);letter-spacing:.8px}
  #eashoes .ea-own{position:absolute;right:9px;bottom:8px;padding:3px 9px;border-radius:8px;background:rgba(47,211,138,.2);color:#5ff0ad;font:800 11.5px/1.2 var(--ui,inherit)}
  #eashoes .ea-own.n{background:rgba(255,255,255,.14);color:#fff}
  #eashoes .ea-parts{display:grid;grid-template-columns:repeat(5,1fr);gap:4px;margin:0 0 8px}
  #eashoes .ea-parts button{display:flex;flex-direction:column;align-items:center;gap:2px;min-width:0;padding:6px 1px 5px;border-radius:10px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.12);color:#cfd6ff}
  #eashoes .ea-parts button.on{background:rgba(255,200,61,.16);box-shadow:inset 0 0 0 2px #ffc83d;color:#fff}
  #eashoes .ea-parts b{font:800 11.5px/1.1 var(--ui,inherit);white-space:nowrap}
  #eashoes .ea-parts small{display:flex;align-items:center;gap:2px;font:700 11px/1.1 var(--ui,inherit);color:#b9c3ee}
  #eashoes .ea-parts small.o{color:#5ff0ad}
  #eashoes .ea-parts img.cn{width:11px;height:11px}
  #eashoes .ea-act.one{grid-template-columns:1fr}
  #eashoes .ea-nm{margin:0 0 7px;text-align:center}
  #eashoes .ea-nm b{display:block;font:800 22px/1.1 var(--display,var(--ui,inherit));letter-spacing:.4px;color:#fff}
  #eashoes .ea-nm small{display:block;margin-top:2px;font:600 12.5px/1.25 var(--ui,inherit);color:#b9c3ee}
  #eashoes .ea-act{display:grid;grid-template-columns:1.25fr 1fr;gap:7px;margin:0 0 9px}
  #eashoes .ea-act .btn{width:100%;font-size:14px;letter-spacing:0;white-space:nowrap;padding-left:0;padding-right:0;border-left-width:6px;border-right-width:6px}
  #eashoes .ea-act .btn img.cn{width:15px;height:15px}
  #eashoes .ea-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
  #eashoes .ea-grid button{display:flex;flex-direction:column;align-items:center;gap:1px;min-width:0;padding:4px 2px 6px;border-radius:12px;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03));box-shadow:inset 0 0 0 1.5px var(--tc);color:#fff}
  #eashoes .ea-grid button.on{box-shadow:inset 0 0 0 2.5px #ffc83d,0 0 10px var(--tc);background:rgba(255,200,61,.14)}
  #eashoes .ea-grid img{width:72px;height:48px;object-fit:contain}
  #eashoes .ea-grid img.cn{width:13px;height:13px}
  #eashoes .ea-grid b{font:800 13px/1.15 var(--ui,inherit);white-space:nowrap}
  #eashoes .ea-grid small{display:flex;align-items:center;gap:2px;font:700 11.5px/1.2 var(--ui,inherit);color:#b9c3ee}
  #eashoes .ea-grid small.o{color:#5ff0ad}`;
  document.head.appendChild(css);

  const st = () => S.acc.ayakkabi, owns = i => !!(st() && st().own && st().own.includes(i)), worn = i => !!(st() && st().on && st().m === i);
  const emoH = h => typeof emoHtml === "function" ? emoHtml(h) : h;
  const noGems = () => toast(L("Yeterli elmasın yok.", "Not enough gems."), "bad");

  /* Saha ve önizleme: çizimi olan modelde drawShoes yerine gemShoe. Çevirme (savunma), alev ve ışıltı ana çizimle aynı sırada. */
  const drawShoes0 = window.drawShoes;
  let CUR = null, LEGS = null;   // drawPerson sarmalayıcısı çizdiği oyuncunun takım parçalarını buraya yazar
  window.drawShoes = function(legs, m, air, role, cols){
    if(CUR){ LEGS = legs; if(CUR.ks) legs.forEach((l, li) => kitSock(ctx, CUR.ks, l, CUR.t, li)); }
    const sh = SHOES[m]; if(!sh || !sh.fx || !FX[sh.fx]) return drawShoes0.apply(this, arguments);
    const dScene = !!(M && (M.type === "defend" || M.type === "block")), left = role === "def" ? !dScene : role === "me" && dScene;
    const t = role === "pose" || !M ? performance.now()/1000 : (M.at || M.t || 0);
    legs.forEach((l, li) => { const fx = l[2], fy = l[3] + 1;
      ctx.save(); if(left){ ctx.translate(fx, 0); ctx.scale(-1, 1); ctx.translate(-fx, 0); }
      if(role === "me" && M && M.fire && typeof shoeFlame === "function") shoeFlame(fx, fy, li);
      if(role === "me" && M && M.ball && typeof shoeSparkle === "function") shoeSparkle(fx, fy, m, air);
      ctx.translate(fx, fy); gemShoe(m, {t, li, air, role});
      ctx.restore(); });
  };

  /* Elmaslı modeli satın al: öder, dolaba ekler, giydirir. */
  /* Takım parçaları sahada: drawPerson önce ana çizimi yapar (parça taban renginde çıkar), bu sarmalayıcı üstüne dokuyu işler.
     Çorap: drawShoes'a gelen bacaklardan (ayakkabıdan önce). Bandana: ana çizim bitince, aynı bacaklardan bulunan gövde konumuna.
     Bileklik: kolların yeri yalnızca ana çizimin içinde bilindiğinden, o çizim sürerken taban rengiyle atılan fırça yakalanır. */
  const drawPerson0 = window.drawPerson;
  window.drawPerson = function(x, y, jersey, skin, role, num, shorts, acc, ground, pose){
    const nat = !!(M && M.nat && !M.drill && acc && S && acc === S.acc), kk = id => !nat && acc && acc[id] && acc[id].on ? kitOf(acc[id]) : null;
    const kb = kk("bandana"), kw = kk("bileklik"), ks = kk("corap");
    if(!kb && !kw && !ks) return drawPerson0.apply(this, arguments);
    const c = ctx, t = role === "pose" || !M ? performance.now()/1000 : (M.at || M.t || 0), prev = CUR; let unhook = null;
    CUR = {ks, t}; LEGS = null;
    if(kw){ const P = Object.getPrototypeOf(c), col = KIT[kw].b; let segs = [], done = false;
      c.beginPath = function(){ segs = []; return P.beginPath.call(this); };
      c.moveTo = function(a, b){ segs.push([a, b]); return P.moveTo.call(this, a, b); };
      c.lineTo = function(a, b){ const q = segs[segs.length - 1]; if(q && q.length === 2) q.push(a, b); return P.lineTo.call(this, a, b); };
      c.stroke = function(){ P.stroke.apply(this, arguments); if(done || this.strokeStyle !== col || Math.abs(this.lineWidth - 7.4) > 0.05) return;
        const sg = segs.filter(q => q.length === 4), w = this.lineWidth; if(!sg.length) return; done = true; sg.forEach(q => kitWrist(this, kw, q, w, t)); };
      unhook = () => { delete c.beginPath; delete c.moveTo; delete c.lineTo; delete c.stroke; }; }
    try{ drawPerson0.apply(this, arguments); } finally { CUR = prev; if(unhook) unhook(); }
    if(kb && LEGS){ const bx = LEGS.hip ? LEGS.hip[0] : LEGS[0][0] + 5, by = LEGS.hip ? LEGS.hip[1] : LEGS[0][1] + 48; c.save();
      if(pose && pose.rot){ const px = x + 20, py = y - 124; c.translate(px, py); c.rotate(pose.rot); c.translate(-px, -py); }
      if(pose && pose.sx != null){ c.translate(x, 0); c.scale(Math.sign(pose.sx || 1)*Math.max(0.12, Math.abs(pose.sx)), 1); c.translate(-x, 0); }
      kitBandana(c, kb, bx, by, t); c.restore(); }
  };

  /* Takım: bir tema = ayakkabı + bandana + bileklik + çorap. Parçalar tek tek alınır; kalanların hepsi birden alınırsa %15 indirim. */
  const ALLP = ["ayakkabi"].concat(PIECES);
  const PNM = {ayakkabi:() => L("Ayakkabı", "Sneakers"), bandana:() => L("Bandana", "Headband"), bileklik:() => L("Bileklik", "Wristbands"), corap:() => L("Çorap", "Socks")};
  const idxOf = fx => SHOES.findIndex(s => s.fx === fx), fxNm = fx => SHOES[idxOf(fx)].nm, fxTier = fx => SHOES[idxOf(fx)].tier || 1;
  const kitFx = () => gemIds().map(i => SHOES[i].fx).filter(fx => KIT[fx]);
  const pOwns = (p, fx) => p === "ayakkabi" ? owns(idxOf(fx)) : !!(S.acc[p] && S.acc[p].sets && S.acc[p].sets.includes(fx));
  const pWorn = (p, fx) => p === "ayakkabi" ? worn(idxOf(fx)) : !!(S.acc[p] && S.acc[p].on && kitOf(S.acc[p]) === fx);
  const pPrice = (p, fx) => p === "ayakkabi" ? SHOES[idxOf(fx)].gem : PPRICE[fxTier(fx)][PIECES.indexOf(p)];
  const pThumb = (p, fx) => p === "ayakkabi" ? shoeThumb(idxOf(fx)) : pieceThumb(p, fx);
  const pName = (p, fx) => p === "ayakkabi" ? fxNm(fx) : `${fxNm(fx)} ${PNM[p]()}`;
  function pWear(p, fx){
    if(p === "ayakkabi"){ Object.assign(st(), {on:true, m:idxOf(fx)}); return; }
    const a = S.acc[p]; if(!kitOf(a) && a.c != null) a.pc = {c:a.c, m:a.m || 0, tc:a.tc};   // önceki sade renk saklanır: geri dönmek ücretsiz
    Object.assign(a, {on:true, c:"ea:" + fx, m:0, tc:KIT[fx].a}); }
  function pGrant(p, fx){
    if(p === "ayakkabi"){ const m = idxOf(fx), a = S.acc.ayakkabi = S.acc.ayakkabi || {own:[]}; a.own = [...new Set([...(a.own || []), m])]; }
    else { const a = S.acc[p] = S.acc[p] || {}; a.sets = [...new Set([...(a.sets || []), fx])]; }
    pWear(p, fx); }
  const bought = (ic, msg) => { save(); renderCareer(); SFX.buy(); if(typeof buzz === "function") buzz(15); confetti(90); toast(`${ic} ${msg}`, "good"); };
  function pBuy(p, fx){
    if(pOwns(p, fx) || !gemSpend(pPrice(p, fx))) return false;
    pGrant(p, fx); const nm = pName(p, fx), shoe = p === "ayakkabi";
    addNews("👟", () => shoe ? Lg(`${nm} ayakkabısını aldın. Tarzın taraftarın gözünden kaçmayacak.`, `You bought the ${nm} sneakers. The fans will notice your style.`)
      : Lg(`${nm} aldın.${setLeft(fx).length ? "" : ` ${fxNm(fx)} takımı tamamlandı!`}`, `You bought the ${nm}.${setLeft(fx).length ? "" : ` The ${fxNm(fx)} set is complete!`}`));
    bought("👟", L(`<b>${nm}</b> artık senin!`, `<b>${nm}</b> is yours!`)); return true; }
  const buyGemShoe = m => pBuy("ayakkabi", SHOES[m].fx);
  const setLeft = fx => ALLP.filter(p => !pOwns(p, fx));
  const setPrice = fx => { const l = setLeft(fx), sum = l.reduce((a, p) => a + pPrice(p, fx), 0); return {n:l.length, sum, pr:l.length >= 2 ? Math.round(sum*0.85/10)*10 : sum}; };
  function buySet(fx){
    const l = setLeft(fx), {pr} = setPrice(fx); if(!l.length || !gemSpend(pr)) return false;
    l.forEach(p => pGrant(p, fx)); ALLP.forEach(p => pWear(p, fx));
    addNews("👑", () => Lg(`${fxNm(fx)} takımını tamamladın: ayakkabı, bandana, bileklik ve çorap aynı tasarımda.`, `You completed the ${fxNm(fx)} set: sneakers, headband, wristbands and socks in one design.`));
    bought("👑", L(`<b>${fxNm(fx)} takımı</b> tamam!`, `<b>${fxNm(fx)} set</b> complete!`)); return true; }
  function setArt(cv, fx){   // vitrin: oyuncu takımın tamamını giymiş
    const g = cv.getContext("2d"), old = ctx, [tc, tc2] = teamColors(S.team), k = cv.height/131, acc = {ayakkabi:{on:true, m:idxOf(fx)}};
    PIECES.forEach(p => { acc[p] = {on:true, c:"ea:" + fx, m:0, tc:KIT[fx].a}; });
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    ctx = g; try{ g.setTransform(k, 0, 0, k, 0, 0); drawPerson(cv.width/k/2, 126, tc, S.skin, "pose", String(S.num), tc2, acc, 126); } finally { ctx = old; g.setTransform(1, 0, 0, 1, 0, 0); }
  }

  /* Dolap. Ayakkabı sekmesi iki grup: Mağaza (eski ızgara) ve Elmas Koleksiyonu (kaydırılan şerit, küçük resimli çipler).
     Bandana, bileklik ve çorap sekmelerinde de aynı iki grup vardır: Mağaza'da model ve renk, koleksiyonda dokuz temanın o parçası. */
  let raf = 0;
  function animPv(el){   // önizlemede koleksiyon parçası varsa canlı çizilir (kıvılcım, kanat, yörünge)
    cancelAnimationFrame(raf);
    const step = () => { const cv = el.querySelector(".dol-pv"); if(!cv || !cv.isConnected || !DOL) return; const a = dolapAcc(), s = a.ayakkabi;
      if(!(s && s.on && SHOES[s.m] && SHOES[s.m].fx) && !PIECES.some(p => a[p] && a[p].on && kitOf(a[p]))) return; drawPreview(cv, a); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  const grpHtml = gem => emoH(`<div class="ea-grp"><button data-eag="std" class="${gem ? "" : "on"}">${L("SIRADAN", "COMMON")}</button><button data-eag="gem" class="${gem ? "on" : ""}">${im("gem", "")}${L("NADİR VE ÜSTÜ", "RARE AND UP")}</button></div>`);
  function strip(ch){   // şerit: seçili çip ortaya gelir, kaydırma yeri korunur
    const on = ch.querySelector("button.on"); if(DOL.sx != null) ch.scrollLeft = DOL.sx;
    if(on){ const to = Math.max(0, on.offsetLeft - ch.offsetLeft - (ch.clientWidth - on.offsetWidth)/2); if(DOL.sx == null) ch.scrollLeft = to; else ch.scrollTo({left:to, behavior:"smooth"}); }
    ch.addEventListener("scroll", () => { DOL.sx = ch.scrollLeft; }, {passive:true}); DOL.sx = ch.scrollLeft; }
  const balHtml = (pr, ask) => emoH(`<div class="ea-bal">${L("Elmasın", "Your gems")}: ${gemTx(S.gems || 0)}${ask ? ` → ${gemTx((S.gems || 0) - pr)}` : ""}</div>`);
  const vitHtml = () => `<button class="ea-vit" data-eav="1">${L("VİTRİNDE YAKINDAN GÖR ›", "SEE IT UP CLOSE ›")}</button>`;
  function dolapKit(el){   // bandana, bileklik, çorap
    const id = DOL.id, a = S.acc[id], cols = el.querySelector(".acc-cols"), ch0 = el.querySelector(".dol-ch"), act = el.querySelector(".dol-act"); if(!cols || !act) return;
    let fx = kitOf({c:DOL.c});
    if(!DOL.g || (fx && DOL.g !== "gem")) DOL.g = fx ? "gem" : "std";
    const gem = DOL.g === "gem";
    (ch0 || cols).insertAdjacentHTML("beforebegin", grpHtml(gem));
    if(!gem){   // koleksiyon parçası takılıyken eski sade rengine dönmek ücretsiz
      if(a && kitOf(a) && a.pc && DOL.c === a.pc.c) act.innerHTML = `<button class="btn primary" data-eaact="back">${L("TAK", "WEAR")}</button>`;
      return; }
    if(!fx){ fx = kitFx()[0]; DOL.c = "ea:" + fx; }
    if(ch0) ch0.style.display = "none"; cols.style.display = "none";
    const own = pOwns(id, fx), on = pWorn(id, fx) && !DOL.off, pr = pPrice(id, fx), ask = DOL.ask === fx;
    cols.insertAdjacentHTML("afterend", emoH(`<div class="dol-ch ea-gem">${kitFx().map(f => { const T = TIERS[fxTier(f)];
      return `<button class="${f === fx ? "on" : ""}" data-eak="${f}" style="--tc:${T.c}"><i class="ea-th" style="background-image:url(${pThumb(id, f)})"></i>${fxNm(f)}<small>${pOwns(id, f) ? L("Senin", "Owned") : gemTx(pPrice(id, f))}</small><em>${T.nm}</em></button>`; }).join("")}</div>${vitHtml()}${own ? "" : balHtml(pr, ask)}`));
    strip(el.querySelector(".dol-ch.ea-gem"));
    const dst = el.querySelector(".y-dst"); if(dst && !on) dst.remove();   // "Üstünde" yalnızca seçili tema takılıyken
    const sub = el.querySelector(".m-sub"); if(sub) sub.textContent = L("Takım parçaları: sade olanla aynı taraftarı getirir (+%6), beceri vermez.", "Set pieces: same fans as the plain one (+6%), no skill boost.");
    act.innerHTML = emoH(own ? (on ? `<button class="btn y-off" data-dact="off">${L("ÇIKAR", "TAKE OFF")}</button>` : `<button class="btn primary" data-eaact="wear">${L("TAK", "WEAR")}</button>`)
      : (S.gems || 0) >= pr ? `<button class="btn green ${ask ? "ea-ask" : ""}" data-eaact="buy">${ask ? L("ONAYLA", "CONFIRM") : L("SATIN AL", "BUY")} · ${gemTx(pr)}</button>`
      : `<button class="btn primary" data-eaact="gems">${L("ELMAS GEREKİYOR", "NEED GEMS")} · ${gemTx(pr)}</button>`);
  }
  function dolapShoes(el){
    const ch = el.querySelector(".dol-ch"); if(!ch) return;
    const cur = SHOES[DOL.m], inGem = isCol(cur);
    if(!DOL.g || (DOL.m >= 0 && inGem !== (DOL.g === "gem"))) DOL.g = inGem ? "gem" : "std";   // seçili model öbür gruptaysa grup onu izler; Sokak (-1) iki grupta da durur
    const gem = DOL.g === "gem";
    el.classList.toggle("ea-std", !gem);
    ch.insertAdjacentHTML("beforebegin", grpHtml(gem));
    ch.classList.toggle("ea-gem", gem); ch.classList.toggle("y-sh", !gem);
    [...ch.querySelectorAll("button")].forEach(b => { const i = +b.dataset.dm, sh = i >= 0 ? SHOES[i] : null, col = isCol(sh);   // koleksiyon: kendi çizimi olan elmaslı modeller
      if(col !== gem){ b.remove(); return; }
      if(!col){ if(sh && sh.gem && !owns(i) && DOL.m !== i) b.remove(); else if(sh && sh.std){ const ic = b.querySelector("i"); if(ic){ ic.className = "ea-th"; ic.style.cssText = `background-image:url(${shoeThumb(i)})`; } }
        else if((i < 0 || i <= 3) && window.AZ && AZ.ordShoe){ const ic = b.querySelector("i"); if(ic){ ic.className = "ea-th"; ic.style.cssText = `background-image:url("${i < 0 ? AZ.streetShoe() : AZ.ordShoe(i)}")`; } }   // 12 Ara 2026: Sokak ve dört temel model de yeni çizimiyle görünür (renk şeridi yerine)
        return; }   // 12 Ara 2026 (kullanıcı: "mağazadaki ayakkabılar sıradan olsun, parıldayanları çıkaralım"): elmaslı parlak modeller (Altın, Elmas, Efsane, Kristal) artık satılmaz; alan oyuncuda kalır
      const ic = b.querySelector("i"), em = b.querySelector("em"), T = TIERS[sh.tier || 1];
      if(ic){ ic.className = "ea-th"; ic.style.cssText = `background-image:url(${shoeThumb(i)})`; }
      if(em) em.textContent = T.nm; else b.insertAdjacentHTML("beforeend", `<em>${T.nm}</em>`);
      b.style.setProperty("--tc", T.c); });
    const sub = el.querySelector(".m-sub");
    if(!gem){ if(sub) sub.innerHTML = bonLine(L("Nadir modeller daha çok bonus verir.", "Rarer models give bigger bonuses.")); return; }
    if(sub) sub.innerHTML = bonLine(L("Nadirlik arttıkça bonus artar.", "The rarer, the bigger the bonus."));
    strip(ch);
    const act = el.querySelector(".dol-act"), buy = el.querySelector('[data-dact="buy"]');
    if(act && !inGem) act.innerHTML = `<button class="btn grey" disabled>${L("BİR MODEL SEÇ", "PICK A MODEL")}</button>`;   // çıkarınca seçim boşalır: Sokak'ın düğmesi burada anlamsız
    if(act && isCol(cur) && !owns(DOL.m)){
      if(buy && DOL.ask === DOL.m){ buy.classList.add("ea-ask"); buy.innerHTML = emoH(`${L("ONAYLA", "CONFIRM")} · ${gemTx(cur.gem)}`); }
      act.insertAdjacentHTML("beforebegin", balHtml(cur.gem, buy && DOL.ask === DOL.m)); }
    ch.insertAdjacentHTML("afterend", vitHtml());
  }
  function dolapEA(el){
    animPv(el);
    el.classList.remove("ea-std");
    if(!DOL) return;
    if(DOL.id === "ayakkabi") dolapShoes(el); else if(PIECES.includes(DOL.id)) dolapKit(el);
    if(el.dataset.ea) return;
    el.dataset.ea = 1; el.addEventListener("click", e => {   // yakalama aşaması: grup, vitrin ve iki dokunuşla satın alma
      if(!DOL) return;
      const q = s => e.target.closest(s), gb = q("[data-eag]"), vb = q("[data-eav]"), stop = () => { e.stopPropagation(); };
      if(DOL.id === "ayakkabi"){ const bb = q('[data-dact="buy"]'), sh = SHOES[DOL.m];
        if(gb){ stop(); const g = gb.dataset.eag, a = st(), ids = gemIds(), w = a && a.on ? a.m : -1;   // grup değişince seçim de o gruba geçer: giyili olan, yoksa ilk alınmamış
          if(g !== DOL.g){ DOL.g = g; DOL.m = g === "gem" ? (ids.includes(w) ? w : ids.find(i => !owns(i)) ?? ids[0]) : (ids.includes(w) ? -1 : w); DOL.off = false; }
          DOL.ask = -1; DOL.sx = null; SFX.tap(); renderDolap(el); }
        else if(vb){ stop(); SFX.tap(); closeModalNow(); showGemShoes(DOL.m); }
        else if(bb && isCol(sh)){ stop();
          if(DOL.ask !== DOL.m){ DOL.ask = DOL.m; SFX.tap(); } else { DOL.ask = -1; if(!buyGemShoe(DOL.m)) noGems(); }
          renderDolap(el); }
        else if(q("[data-dm]")) DOL.ask = -1;
        return; }
      if(!PIECES.includes(DOL.id)) return;
      const id = DOL.id, a = S.acc[id], kb = q("[data-eak]"), ab = q("[data-eaact]"), fx = kitOf({c:DOL.c});
      if(gb){ stop(); const g = gb.dataset.eag;
        if(g !== DOL.g){ DOL.g = g; DOL.off = false;
          if(g === "gem"){ const w = a && a.on ? kitOf(a) : null; DOL.c = "ea:" + (w || kitFx().find(f => !pOwns(id, f)) || kitFx()[0]); DOL.m = 0; }
          else { const b = a && !kitOf(a) ? a : (a && a.pc) || {}; DOL.c = b.c ?? 2; DOL.m = b.m || 0; } }
        DOL.ask = null; DOL.sx = null; SFX.tap(); renderDolap(el); }
      else if(vb){ stop(); SFX.tap(); closeModalNow(); showGemShoes(idxOf(fx), id); }
      else if(kb){ stop(); DOL.c = "ea:" + kb.dataset.eak; DOL.m = 0; DOL.off = false; DOL.ask = null; SFX.tap(); renderDolap(el); }
      else if(ab){ stop(); const k = ab.dataset.eaact;
        if(k === "buy"){ if(DOL.ask !== fx){ DOL.ask = fx; SFX.tap(); } else { DOL.ask = null; if(!pBuy(id, fx)) noGems(); } }
        else if(k === "wear"){ pWear(id, fx); DOL.off = false; save(); renderCareer(); SFX.tap(); }
        else if(k === "back"){ Object.assign(a, {on:true, c:a.pc.c, m:DOL.m, tc:a.pc.tc}); DOL.off = false; save(); renderCareer(); SFX.tap(); }
        else if(k === "gems"){ SFX.tap(); closeModalNow(); showGemShop(); return; }
        renderDolap(el); }
    }, true);
  }
  const renderDolap0 = window.renderDolap;
  window.renderDolap = function(el){ const r = renderDolap0.apply(this, arguments); try{ dolapEA(el); }catch(e){ console.error("elmas koleksiyonu: dolap", e); } return r; };

  /* Vitrin: dokuz tema. Üstte seçili temanın seçili parçası büyük ve canlı; altında parça seçimi (Takım, Ayakkabı, Bandana, Bileklik, Çorap).
     Buradan alınır, takılır ya da dolapta denenir. "Takım" görünümünde oyuncu dört parçayı birden giyer; eksikler tek dokunuşla tamamlanır. */
  function showGemShoes(first, part0){
    if(!S) return;
    const ids = gemIds(); let sel = ids.includes(first) ? first : st() && st().on && ids.includes(st().m) ? st().m : ids[0], part = ALLP.includes(part0) || part0 === "set" ? part0 : "ayakkabi", ask = "", raf2 = 0;
    const html = () => { const sh = SHOES[sel], fx = sh.fx, T = TIERS[sh.tier || 1], set = part === "set", sp = setPrice(fx), cnt = 4 - sp.n;
      const o = set ? !sp.n : pOwns(part, fx), w = set ? ALLP.every(p => pWorn(p, fx)) : pWorn(part, fx), pr = set ? sp.pr : pPrice(part, fx), can = (S.gems || 0) >= pr, key = part + ":" + fx;
      const btn = w ? `<button class="btn grey" disabled>✓ ${set ? L("TAKIM ÜSTÜNDE", "SET IS ON") : L("GİYİLİ", "WEARING")}</button>`
        : o ? `<button class="btn primary" data-ea="wear">${set ? L("TAKIMI GİY", "WEAR THE SET") : part === "ayakkabi" ? L("GİY", "WEAR") : L("TAK", "WEAR")}</button>`
        : can ? `<button class="btn green ${ask === key ? "ea-ask" : ""}" data-ea="buy">${ask === key ? L("ONAYLA", "CONFIRM") : set ? L("TAKIMI TAMAMLA", "COMPLETE THE SET") : L("SATIN AL", "BUY")} · ${gemTx(pr)}</button>`
        : `<button class="btn primary" data-ea="gems">${L("ELMAS AL", "GET GEMS")} · ${gemTx(pr)}</button>`;
      const ds = set ? (sp.n ? (sp.n >= 2 ? L(`Kalan ${sp.n} parça birlikte: ${fmtG(sp.sum)} yerine ${fmtG(sp.pr)} elmas (%15 indirim)`, `The ${sp.n} missing pieces together: ${fmtG(sp.pr)} gems instead of ${fmtG(sp.sum)} (15% off)`) : L("Son parça kaldı", "One piece to go")) : L("Takım tamam: dört parça da senin", "Set complete: all four pieces are yours"))
        : part === "ayakkabi" ? sh.ds : L(KIT[fx].ds[0], KIT[fx].ds[1]);
      return `<div class="ea-hero" style="--tc:${T.c}"><canvas class="ea-hc" width="560" height="330"></canvas><span class="ea-tier">${T.nm}</span>${o ? `<span class="ea-own">✓ ${set ? L("Takım tamam", "Set complete") : L("Senin", "Owned")}</span>` : set ? `<span class="ea-own n">${cnt}/4</span>` : ""}</div>
        <div class="ea-parts">${["set"].concat(ALLP).map(p => `<button class="${p === part ? "on" : ""}" data-eap="${p}"><b>${p === "set" ? L("Takım", "Set") : PNM[p]()}</b><small class="${p === "set" ? (sp.n ? "" : "o") : pOwns(p, fx) ? "o" : ""}">${p === "set" ? `${cnt}/4` : pOwns(p, fx) ? "✓" : gemTx(pPrice(p, fx))}</small></button>`).join("")}</div>
        <div class="ea-nm"><b>${set ? L(`${sh.nm} Takımı`, `${sh.nm} Set`) : pName(part, fx)}</b><small>${ds}</small></div>
        <div class="ea-act ${set ? "one" : ""}">${btn}${set ? "" : `<button class="btn ghost" data-ea="try">${L("DOLAPTA DENE", "TRY IT ON")}</button>`}</div>
        <div class="ea-grid">${ids.map(i => { const s = SHOES[i], n = 4 - setLeft(s.fx).length; return `<button class="${i === sel ? "on" : ""}" data-eas="${i}" style="--tc:${TIERS[s.tier || 1].c}"><img src="${shoeThumb(i)}" alt=""><b>${s.nm}</b><small class="${n === 4 ? "o" : ""}">${n ? `${n}/4 ${L("parça", "pieces")}` : gemTx(s.gem)}</small></button>`; }).join("")}</div>`; };
    showSheet(`<h3>${L("TAKIM VİTRİNİ", "SET SHOWCASE")}</h3><div class="m-sub">${L(`${gemIds().length} takım: ayakkabı, bandana, bileklik, çorap · elmasın`, `${gemIds().length} sets: sneakers, headband, wristbands, socks · your gems`)}: <span id="eabal"></span></div><div id="eashoes"></div>`,
      [{t:L("KAPAT", "CLOSE"), cls:"ghost"}], {cls:"dolap ea", top:`<span class="tag yellow">${L("VİTRİN", "SHOWCASE")}</span>`, onShow: box => {
        const el = box.querySelector("#eashoes"), bal = box.querySelector("#eabal");
        const draw = () => { el.innerHTML = emoH(html()); bal.innerHTML = emoH(gemTx(S.gems || 0)); cancelAnimationFrame(raf2);
          const cv = el.querySelector(".ea-hc"), fx = SHOES[sel].fx, step = () => { if(!cv.isConnected) return;
            if(part === "ayakkabi") shoeArt(cv, sel); else if(part === "set") setArt(cv, fx); else artPiece(cv, part, fx, {zoom:0.86});
            raf2 = requestAnimationFrame(step); }; step(); };
        draw();
        el.addEventListener("click", e => { const b = e.target.closest("button"); if(!b || b.disabled) return; const fx = SHOES[sel].fx;
          if(b.dataset.eas != null){ sel = +b.dataset.eas; ask = ""; SFX.tap(); if((SHOES[sel].tier || 0) >= 3) shoeSnd(SHOES[sel].fx, SHOES[sel].tier, 0); draw(); el.scrollIntoView({block:"start"}); return; }
          if(b.dataset.eap){ part = b.dataset.eap; ask = ""; SFX.tap(); draw(); return; }
          const k = b.dataset.ea, key = part + ":" + fx;
          if(k === "buy"){ if(ask !== key){ ask = key; SFX.tap(); } else { ask = ""; if(!(part === "set" ? buySet(fx) : pBuy(part, fx))) noGems(); } draw(); }
          else if(k === "wear"){ (part === "set" ? ALLP : [part]).forEach(p => pWear(p, fx)); save(); renderCareer(); SFX.tap(); draw(); }
          else if(k === "try"){ SFX.tap(); closeModalNow(); openDolap(part); DOL.g = "gem"; DOL.off = false; if(part === "ayakkabi") DOL.m = sel; else { DOL.c = "ea:" + fx; DOL.m = 0; }
            const d = document.getElementById("dolap"); if(d) renderDolap(d); }
          else if(k === "gems"){ SFX.tap(); closeModalNow(); showGemShop(); } }); }});
  }
  window.showGemShoes = showGemShoes;
  Object.assign(window.EA, {pGrant, pOwns, pName, pPrice, pThumb, fxTier, kitFx, ALLP, pBuy, pWear, pWorn, buySet, setPrice});   // 12 Ara 2026: sandıklar (arayuz.js) parça verirken kullanır

  /* Elmas Mağazası: "Parlak ayakkabılar" satırının yerine "Elmas Koleksiyonu" satırı geçer (parlak modeller artık satılmıyor); dokununca vitrin açılır.
     Asıl yol gemShopHtml / gemShopClick'i sarmaktır (pencere ve Mağaza'daki Elmas sekmesi aynı içeriği kullanır).
     Bu fonksiyonlar yoksa satır, pencere her açıldığında DOM'a eklenir. Hiçbiri tutmazsa koleksiyona yine dolaptan ulaşılır. */
  const rowHtml = () => { const ids = gemIds(), n = ids.filter(owns).length, ic = `<img class="ea-gsi" src="${shoeThumb(ids[ids.length - 1])}" alt="">`,
    all = ids.length*4, got = ids.reduce((a, i) => a + 4 - setLeft(SHOES[i].fx).length, 0),
    t = L("Nadir takımlar", "Rare sets"), sub = L(`${ids.length} takım: ayakkabı, bandana, bileklik, çorap · ${got}/${all} senin`, `${ids.length} sets: sneakers, headband, wristbands, socks · ${got}/${all} owned`);
    return `<button class="gs-row" data-g="ea-shoes">${ic}<div><b>${t}</b><small>${sub}</small></div><em class="p">›</em></button>`; };
  const SHOE_ROW = /<button class="gs-row[^"]*" data-g="shoe">[\s\S]*?<\/button>/;
  if(typeof gemShopHtml === "function" && typeof gemShopClick === "function"){
    const html0 = window.gemShopHtml, click0 = window.gemShopClick;
    window.gemShopHtml = function(){ const h = html0.apply(this, arguments); try{ return SHOE_ROW.test(h) ? h.replace(SHOE_ROW, () => rowHtml()) : h; }catch(e){ console.error("elmas ayakkabı: mağaza", e); return h; } };
    window.gemShopClick = function(e, re, inSheet){ const b = e.target.closest("[data-g]");
      if(b && b.dataset.g === "ea-shoes"){ SFX.tap(); if(inSheet) closeModalNow(); showGemShoes(); return; }
      return click0.apply(this, arguments); };
  } else {
    const addRow = () => { document.querySelectorAll('[data-g="shoe"]').forEach(r => { if(r.nextElementSibling && r.nextElementSibling.dataset.g === "ea-shoes") return;
      r.style.display = "none"; r.insertAdjacentHTML("afterend", emoH(rowHtml())); r.nextElementSibling.addEventListener("click", e => { e.stopPropagation(); SFX.tap(); if(e.currentTarget.closest("#modal")) closeModalNow(); showGemShoes(); }); }); };
    ["nextModal", "showGemShopRe", "renderShop"].forEach(name => { const f = window[name]; if(typeof f !== "function") return;
      window[name] = function(){ const r = f.apply(this, arguments); try{ addRow(); }catch(e){ console.error("elmas ayakkabı: mağaza", e); } return r; }; });
  }
})();
