/* cinsiyet.js — 16 Ara 2026 (kullanıcı: "kizlarla erkekler ayni macta oynamasin kiz liginde kizlar erkek liginde erkekler")
   Kadın kariyerde maçtaki herkes kadın, erkek kariyerde herkes erkek.
   - Çizim: oyuncu.js kadın kariyerde bütün oyuncuları kadın saçıyla çizer; erkek kariyerde kız gibi duran iki saç kesimi (topuz, bağlı at kuyruğu) artık verilmez.
   - Adlar: kadrolar soyadlarıyla (cinsiyetsiz), Türkçe anlatım cinsiyetsiz ("o").
   - İngilizce: kadın kariyerde oyunculardan "he/his/him" diye söz eden metinler "she/her" olur. Sevgili, koç, gözlemci, baba, hakem geçen metinlere
     dokunulmaz (maç dışı kişiler; sevgili metinleri kadin.js'de ayrıca çevriliyor). */
(function(){
  "use strict";
  if(window.CINS || typeof window.LgF !== "function") return;
  const SKIP = /[Bb]oyfriend|BOYFRIEND|[Gg]irlfriend|[Cc]oach|COACH|[Ss]cout|SCOUT|\b[Dd]ad\b|DAD|[Ff]ather|[Rr]eferee|REFEREE|\b[Hh]usband|\b[Bb]rother/;
  const PR = [[/\bHe\b/g, "She"], [/\bhe\b/g, "she"], [/\bHE\b/g, "SHE"], [/\bHimself\b/g, "Herself"], [/\bhimself\b/g, "herself"], [/\bHis\b/g, "Her"], [/\bhis\b/g, "her"], [/\bHIS\b/g, "HER"], [/\bhim\b/g, "her"], [/\bHIM\b/g, "HER"]];
  const HAS = /\b(he|He|HE|his|His|HIS|him|HIM|himself|Himself)\b/;
  const lf = window.LgF;
  window.LgF = function(s){ s = lf.apply(this, arguments);
    try { if(typeof s === "string" && S && S.gender === "f" && LANG === "en" && HAS.test(s) && !SKIP.test(s)) PR.forEach(([a, b]) => { s = s.replace(a, b); }); } catch(e){}
    return s; };
  window.CINS = {v:1};
})();
