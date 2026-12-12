/* NSB · Hediye bağlantısı (12 Ara 2026; kullanıcı: "3m altın 1m elmas da olsun webde de").
   Kayıt cihazda durduğu için dışarıdan verilemez: adresin sonuna ?hediye=KOD yazılınca o cihazdaki kayda bir kez uygulanır. */
(() => {
  "use strict";
  const CODES = {};   // 12 Ara 2026 (kullanıcı: "web linklerini kapatalım"): eski hediye kodu kapatıldı
  const MSG = "nsb_hediye_msg", say = t => { try { sessionStorage.setItem(MSG, t); } catch(e){} };
  const show = () => { let t = null; try { t = sessionStorage.getItem(MSG); sessionStorage.removeItem(MSG); } catch(e){} if(!t) return;
    const d = document.createElement("div"); d.textContent = t;
    d.style.cssText = "position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:99999;max-width:86vw;padding:10px 16px;background:#fff;color:#141b3c;border:3px solid #141b3c;box-shadow:0 4px 0 #141b3c;font:800 15px/1.3 system-ui,sans-serif;text-align:center";
    document.body.appendChild(d); setTimeout(() => d.remove(), 5000); };
  show();
  /* 12 Ara 2026 (kullanıcı: "girişte seçmelerin olmadığı ve 3m elmas 3m altın olan bir link atar mısın test için"): deneme modu.
     ?test=KOD bir kez açılınca o cihazda kalıcı olur (?test=kapat ile kapanır): yeni kariyerde seçmeler atlanır, altın ve elmas 3.000.000'un altına düşmez. */
  const TKEY = "nsb_test", TCODE = "ZQFR33UQX5", q0 = new URLSearchParams(location.search), tq = q0.get("test");
  if(tq){ try { if(tq === TCODE){ localStorage.setItem(TKEY, TCODE); say("Deneme modu açık: seçmeler yok, mağazadaki elmas ve altın paketleri ücretsiz."); } else { localStorage.removeItem(TKEY); say("Deneme modu kapandı."); } } catch(e){}
    q0.delete("test"); const s0 = q0.toString(); location.replace(location.pathname + (s0 ? "?" + s0 : "")); return; }
  let TEST = false; try { TEST = localStorage.getItem(TKEY) === TCODE; } catch(e){}
  /* 12 Ara 2026 (kullanıcı: "web sürümünü de öyle güncelleyelim aynı şekilde"): deneme modu artık hazır bakiye vermez; seçmeler atlanır ve
     aşağıdaki ücretsiz mağaza paketleri açılır (TestFlight'taki gibi). */
  if(TEST){
    window.tryIntro = function(){ if(typeof S === "undefined" || !S) return; S.tryWait = 0; S.tutAsked = 1; S.help = S.help || {}; ["shot", "three", "drive", "alley", "block"].forEach(k => { S.help[k] = Math.max(1, S.help[k] || 0); });
      try { save(); renderCareer(); } catch(e){} }; }
  /* 12 Ara 2026 (kullanıcı: "TestFlight'ta da 5m elmas 5m altın olsun ... ya da mağazadan sınırsız elmas alabilsinler"): uygulama kabuğu yalnızca
     TestFlight yapısında window.NSB_TESTFLIGHT verir (App Store sürümünde vermez). O zaman mağazadaki elmas ve altın paketleri ücretsizdir ve
     istenildiği kadar alınır; fiyatlar gerçek hâliyle görünür ama ödeme penceresi açılmaz, dokununca eklenir. Oyunun geri kalanı aynıdır. */
  if(window.NSB_TESTFLIGHT || TEST){ const H = window.HoopIAP || {};
    window.HoopIAP = { buy: (id, ok) => { try { ok && ok(); } catch(e){} }, price: () => "",   // 12 Ara 2026 (kullanıcı: "mağazada yine bizim koyduğumuz fiyatlar gözüksün ama tıklayınca alsın testerlar"): fiyat yazısı gerçek fiyat kalır
      owned: id => { try { return !!(H.owned && H.owned(id)); } catch(e){ return false; } }, restore: H.restore ? function(){ return H.restore.apply(H, arguments); } : undefined }; }
  const q = new URLSearchParams(location.search), code = q.get("hediye"); if(!code) return;
  const clean = () => { q.delete("hediye"); const s = q.toString(); location.replace(location.pathname + (s ? "?" + s : "")); };
  const g = CODES[code], KEY = "potaYildizi_v1", FLAG = "nsb_hediye_" + code;
  try {
    if(!g) return clean();
    /* 12 Ara 2026 (kullanıcı: "elmas ve altın yüklenmemiş hâlâ web'e"): hediye bir kez alındıktan sonra yeni kariyer başlatılınca bağlantı "zaten alındı" deyip
       hiçbir şey vermiyordu. Hediye bakiyeyi yalnızca tavana tamamladığı için (üstüne eklemez) tekrar kullanılabilir; "zaten alındı" engeli kalktı. */
    const raw = localStorage.getItem(KEY); if(!raw){ say("Önce bir kariyer başlat, sonra bu bağlantıyı yeniden aç."); return clean(); }
    const s = JSON.parse(raw); if((s.money || 0) >= g.money && (s.gems || 0) >= g.gems){ say("Altının ve elmasın zaten dolu."); return clean(); }
    s.money = Math.max(s.money || 0, g.money); s.gems = Math.max(s.gems || 0, g.gems);
    localStorage.setItem(KEY, JSON.stringify(s)); localStorage.setItem(FLAG, "1");
    say("Hediye eklendi: 3.000.000 altın ve 1.000.000 elmas."); clean();
  } catch(e){ say("Hediye eklenemedi."); show(); }
})();
