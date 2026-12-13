/* smackam.js — 16 Ara 2026 (kullanıcı: "Smaç kamera zoom oyuncu havalanınca başlasın"; örnek 270_smac_kamera_yaklasma_onerisi)
   Maç sahnesinde smaç sürüşü (M.phase "driveAnim", M.driveResult "dunk") sırasında oyuncu yerden kesildiği an (P.jump > 0) kamera yumuşakça yaklaşır:
   havalanınca ~1,2–1,3x, yükseldikçe artar, smaç anında (en yüksek nokta) ~2x. Odak oyuncunun gövdesi ile çember arası. Bitince ~0,5 sn'de normale döner.
   Koşu/sürüş sırasında yakınlaşma yok.
   Nasıl: index draw() içinde orta saha uzaklaşmasının (M.zoom) hemen ardından SMACKAM.apply() çağrılır (index_yamalar8), unzoom() önce SMACKAM.un() ile
   bu kamerayı geri alır, draw sonunda SMACKAM.off(). Böylece yalnızca dünya büyür; gösterge, uyarılar, uçan yazılar ("MÜKEMMEL!") ve modüllerin
   draw'dan sonra çizdiği her şey ekranda aynı boyda kalır. */
(function(){
  "use strict";
  let z = 1, fx = 0, fy = 0, last = 0, on = false;
  function target(){
    if(!M || M.phase !== "driveAnim" || M.driveResult !== "dunk" || !M.player || M.replay) return 1;
    const P = M.player, j = P.jump || 0; if(j <= 0) return 1;
    const k = Math.min(1, j/((typeof DK !== "undefined" && DK.jump) || 172));
    fx = (P.x + HOOP_CX)/2; fy = (FLOOR - j - 50 + RIM_Y)/2;   // dünya koordinatı (aynalama ve M.zoom bu noktadan önce uygulanmış)
    return 1.3 + 0.7*Math.pow(k, 1.6);
  }
  function apply(){
    const now = performance.now(), dt = Math.min(0.1, last ? (now - last)/1000 : 0.016); last = now;
    let zt = 1; try{ zt = target(); }catch(e){ zt = 1; }
    z += (zt - z)*Math.min(1, dt*(zt > z ? 9 : 6));   // yaklaşırken çabuk, dönüşte ~0,5 sn
    if(zt === 1 && Math.abs(z - 1) < 0.004) z = 1;
    if(z === 1){ on = false; return; }
    ctx.translate(fx, fy); ctx.scale(z, z); ctx.translate(-fx, -fy); on = true;
  }
  function un(){ if(!on) return; ctx.translate(fx, fy); ctx.scale(1/z, 1/z); ctx.translate(-fx, -fy); }
  // seyirci.js'deki eski smaç kamerası (smaç anında tüm ekranı %22 kırparak büyütür) bunun üstüne binmesin, yazıları da büyütmesin: kapat
  const sl0 = window.dunkSlam;
  if(typeof sl0 === "function") window.dunkSlam = function(){ const r = sl0.apply(this, arguments); try{ if(M) M.dcam = null; }catch(e){} return r; };
  window.SMACKAM = {apply, un, off(){ on = false; }, z: () => z};
})();
