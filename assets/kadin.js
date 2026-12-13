/* kadin.js — 12 Ara 2026 (kullanıcı: "kadın karakter olsun, girişte cinsiyet seçilsin; ona göre mağazada erkek arkadaş olsun, erkeklere alınan hediyeler olsun";
   "kadın seçince kadın ligi olsun, karakterler kadın olsun").
   S.gender = "m" | "f" (eski kayıtlar: erkek). Kadın kariyerde: oyuncular kadın saçlarıyla çizilir (oyuncu.js), lig adları "Kadınlar ...",
   Sosyal'de kız arkadaş yerine erkek arkadaş ve ona göre hediyeler (çizimler magaza.js JWM). Metinler index'teki Lg kancasından (window.LgF) geçer. */
(() => {
  "use strict";
  const $i = id => document.getElementById(id);
  const fem = () => { try { const cr = $i("create"); if(cr && cr.classList.contains("on") && C) return C.gender === "f"; return !!(S && S.gender === "f"); } catch(e){ return false; } };
  const en = () => LANG === "en";

  /* ---------- metinler ---------- */
  const TR = [[/Kız arkadaş/g, "Erkek arkadaş"], [/kız arkadaş/g, "erkek arkadaş"], [/KIZ ARKADAŞ/g, "ERKEK ARKADAŞ"], [/Çiçek ve hediye/g, "Parfüm ve hediye"], [/Gözleri parladı!/g, "Çok beğendi!"],
    [/Pırlanta Kolye/g, "Kol Saati"], [/Yakut Yüzük/g, "Parfüm Seti"], [/Zümrüt Bilezik/g, "Güneş Gözlüğü"], [/Safir Küpe/g, "Oyun Konsolu"], [/İnci Gerdanlık/g, "Altın Zincir"], [/Altın Taç/g, "Altın Saat"]];
  const EN = [[/girlfriend/g, "boyfriend"], [/Girlfriend/g, "Boyfriend"], [/GIRLFRIEND/g, "BOYFRIEND"], [/\bShe\b/g, "He"], [/\bshe\b/g, "he"], [/\bfor her\b/g, "for him"], [/Her eyes lit up!/g, "He loved it!"], [/Flowers and a gift/g, "Cologne and a gift"],
    [/Diamond Necklace/g, "Wristwatch"], [/Ruby Ring/g, "Cologne Set"], [/Emerald Bracelet/g, "Sunglasses"], [/Sapphire Earrings/g, "Game Console"], [/Pearl Choker/g, "Gold Chain"], [/Gold Tiara/g, "Gold Watch"]];
  const HIT = /ız arkadaş|IZ ARKADAŞ|irlfriend|IRLFRIEND|\b[Ss]he\b|for her\b|Her eyes|Çiçek ve|Flowers and|Gözleri|Kolye|Yüzük|Bilezik|Küpe|Gerdanlık|Altın Taç|Necklace|Ruby|Emerald|Sapphire|Pearl|Tiara/;
  window.LgF = s => { if(typeof s !== "string" || !S || S.gender !== "f" || !HIT.test(s)) return s;
    (en() ? EN : TR).forEach(([a, b]) => { s = s.replace(a, b); }); return s; };

  /* ---------- kadınlar ligi ---------- */
  try { LEAGUES.forEach(L => { const d = Object.getOwnPropertyDescriptor(L, "name"); if(!d || !d.get) return;
    Object.defineProperty(L, "name", {configurable:true, enumerable:true, get(){ const n = d.get.call(L); return S && S.gender === "f" ? (en() ? "Women's " + n : "Kadınlar " + n) : n; }}); }); } catch(e){ console.error("[kadin] lig", e); }

  /* ---------- portre: uzun saç ---------- */
  const av = window.avatar;
  /* 12 Ara 2026 (kullanıcı: "sadece saç eklenmesin, yüz hatları falan da biraz değişsin, karakterin sarı olsun saçları"): sarı uzun saç, ince kavisli kaş,
     kirpik, dolgun dudak, hafif allık, biraz daha ince yüz */
  const HB = "#e8bf45", HD = "#c2932a";
  if(typeof av === "function") window.avatar = function(){ let s = av.apply(this, arguments); if(!fem()) return s;
    const R = [
      /* 12 Ara 2026 (kullanıcı: "kız karakterin saçı çok garip duruyor, karakter seçerken sakal gibi duruyor"): saç omuzlara yayılıp çenenin altını dolduruyordu;
         artık yüzün iki yanından inen, omuza kadar uzanan iki tutam (çenenin altı ve boyun açık) */
      ['<ellipse cx="41" cy="54" rx="3.6" ry="6" fill="${skin}"/><ellipse cx="79" cy="54" rx="3.6" ry="6" fill="${skin}"/>'.replace(/\$\{skin\}/g, arguments[0]),
        `<path d="M38 48C38 30 47 23 60 23s22 7 22 25c1 11 6 22 3 35-5 3-10-1-10-8V56H47v22c0 7-5 11-10 8-3-13 2-24 1-38z" fill="${HB}"/><path d="M40 60c0 8-3 14-2 22M80 60c0 8 3 14 2 22M43.500 62v17M76.500 62v17" stroke="${HD}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`],   // kulaklar saçın altında kalır
      ['<ellipse cx="60" cy="51" rx="19" ry="22"', '<ellipse cx="60" cy="51" rx="18" ry="22"'],
      ['c0-13-9-19-19-19z" fill="#1a120d"/>', `c0-13-9-19-19-19z" fill="${HB}"/>`],
      ['<path d="M50.5 50q3.5-1.8 7 0M62.5 50q3.5-1.8 7 0" stroke="#1a120d" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
        `<path d="M50 49.6q3.6-2.8 7.4-.8M62.6 48.8q3.8-2 7.4.8" stroke="#8a6a24" stroke-width="1.5" fill="none" stroke-linecap="round"/>
         <path d="M51.8 53.4l-2.4-1.5M52.8 52.4l-1.3-2.1M68.2 53.4l2.4-1.5M67.2 52.4l1.3-2.1" stroke="#1a120d" stroke-width="1.1" fill="none" stroke-linecap="round"/>
         <ellipse cx="49.5" cy="60.5" rx="3.6" ry="2.2" fill="#ff6f91" opacity=".28"/><ellipse cx="70.5" cy="60.5" rx="3.6" ry="2.2" fill="#ff6f91" opacity=".28"/>`],
      ['<path d="M55.5 65.5q4.5 2.4 9 0" stroke="#000" stroke-opacity=".4" stroke-width="1.8" fill="none" stroke-linecap="round"/>',
        '<path d="M55.2 65.2c1.7-1.4 3.2-1.2 4.8-.3 1.6-.9 3.1-1.1 4.8.3-2.7 3.4-6.9 3.4-9.6 0z" fill="#d6557a"/><path d="M56.4 65.6q3.6 1 7.2 0" stroke="#a83a5c" stroke-width=".7" fill="none" stroke-linecap="round"/>'],
    ];
    R.forEach(([a, b]) => { if(s.includes(a)) s = s.replace(a, b); }); return s; };

  /* ---------- kariyer ---------- */
  const nc = window.newCareer;
  if(typeof nc === "function") window.newCareer = function(o){ const s = nc.apply(this, arguments); s.gender = o && o.gender === "f" ? "f" : "m";
    /* 12 Ara 2026 (kullanıcı: "yetenekler azalsın erkeğe göre"): kadın kariyer başlangıç yetenekleri %10 düşük */
    if(s.gender === "f" && s.skills) Object.keys(s.skills).forEach(k => { if(typeof s.skills[k] === "number") s.skills[k] = Math.max(1, Math.round(s.skills[k]*0.9)); });
    return s; };

  /* ---------- oyuncu oluşturma: cinsiyet seçimi ---------- */
  function field(){
    let f = $i("cGenField"); const sk = $i("cSkin"); if(!sk) return null;
    if(!f){ f = document.createElement("div"); f.className = "field"; f.id = "cGenField"; f.innerHTML = `<label></label><div class="kd-gen" id="cGen"><button data-gen="m"></button><button data-gen="f"></button></div>`;
      const host = $i("cNatField") || sk.closest(".field"); host.parentNode.insertBefore(f, host);   // 12 Ara 2026 (kullanıcı: "milliyetin üstünde olsun cinsiyet")
      f.addEventListener("click", e => { const b = e.target.closest("[data-gen]"); if(!b || !C) return; C.gender = b.dataset.gen; try { SFX.tap(); } catch(_){} renderCreate(); }); }
    f.querySelector("label").textContent = en() ? "GENDER" : "CİNSİYET";
    const ic = d => `<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;   // 12 Ara 2026 (kullanıcı: "cinsiyet logoları kayık olmuş"): yazı simgesi yerine ortalanmış çizim
    f.querySelector('[data-gen="m"]').innerHTML = `${ic('<circle cx="8" cy="12" r="5"/><path d="M11.8 8.2L17 3M12.6 3H17v4.4"/>')}<span>${en() ? "Male" : "Erkek"}</span>`;
    f.querySelector('[data-gen="f"]').innerHTML = `${ic('<circle cx="10" cy="7" r="5"/><path d="M10 12v7M6.8 15.8h6.4"/>')}<span>${en() ? "Female" : "Kadın"}</span>`;
    return f;
  }
  const oC = window.openCreate;
  if(typeof oC === "function") window.openCreate = function(mode){ const r = oC.apply(this, arguments);
    try { C.gender = mode === "edit" && S && S.gender === "f" ? "f" : "m"; field(); renderCreate(); } catch(e){ console.error("[kadin] kayıt", e); } return r; };
  const rC = window.renderCreate;
  const FN = ["Dilarasu", "Defne Ege", "Elif Kaya", "Zeynep Aksoy", "Ada Yıldız", "Ece Demir", "Nil Aydın", "Duru Çelik", "Selin Tunç"]; let fi = 0;   // kadın oyuncuya kadın ismi (varsayılan ve zar)
  if(typeof rC === "function") window.renderCreate = function(){
    try { if(C && createMode !== "edit"){ const male = C.name === DEFAULT_NAME || NAME_FAV.includes(C.name), femN = FN.includes(C.name);
      if(C.gender === "f" && male){ C.name = FN[0];   /* 13 Ara 2026 (kullanıcı): kız karaktere geçince varsayılan ad hep Dilarasu */ $i("cName").value = C.name; } else if(C.gender !== "f" && femN){ C.name = DEFAULT_NAME; $i("cName").value = C.name; } } } catch(e){}
    const r = rC.apply(this, arguments);
    try { document.querySelectorAll("#cGen button").forEach(b => b.classList.toggle("on", !!C && b.dataset.gen === (C.gender || "m"))); } catch(e){} return r; };
  const fC = window.finishCreate;
  if(typeof fC === "function") window.finishCreate = function(){ try { if(createMode === "edit" && S && C) S.gender = C.gender === "f" ? "f" : "m"; } catch(e){} return fC.apply(this, arguments); };

  const st = document.createElement("style"); st.id = "kdCss";
  st.textContent = `#cGenField{display:flex;align-items:center;gap:12px}#cGenField label{margin:0;flex:none}
    .kd-gen{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .kd-gen button{display:flex;align-items:center;justify-content:center;gap:8px;height:38px;border-radius:13px;border:2px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-weight:800;font-size:15px;letter-spacing:.3px}
    .kd-gen button svg{flex:none;display:block}.kd-gen button span{line-height:1}.kd-gen button[data-gen="m"] svg{color:#6fb6ff}.kd-gen button[data-gen="f"] svg{color:#ff8fc0}
    .kd-gen button.on{border-color:var(--orange,#ff7a1a);background:rgba(255,122,26,.2);box-shadow:0 0 0 2px rgba(255,122,26,.25)}
    @media (max-height:700px){.kd-gen button{height:32px}}`;
  document.head.appendChild(st);

  window.KADIN = {v:1, f:fem};
})();
