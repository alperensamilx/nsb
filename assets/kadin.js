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
  if(typeof av === "function") window.avatar = function(){ const s = av.apply(this, arguments); if(!fem()) return s;
    return s.replace('<ellipse cx="41" cy="54"', '<path d="M38 52c0-20 9-28 22-28s22 8 22 28c0 13 3 24 8 33H30c5-9 8-20 8-33z" fill="#1a120d"/><ellipse cx="41" cy="54"')
      .replace('<path d="M50.5 50q3.5-1.8 7 0', '<path d="M41 50c1-13 8-19 19-19 7 0 13 2 17 8-8-2-17-1-24 3-5 3-9 6-12 8z" fill="#1a120d"/><path d="M50.5 50q3.5-1.8 7 0'); };

  /* ---------- kariyer ---------- */
  const nc = window.newCareer;
  if(typeof nc === "function") window.newCareer = function(o){ const s = nc.apply(this, arguments); s.gender = o && o.gender === "f" ? "f" : "m"; return s; };

  /* ---------- oyuncu oluşturma: cinsiyet seçimi ---------- */
  function field(){
    let f = $i("cGenField"); const sk = $i("cSkin"); if(!sk) return null;
    if(!f){ f = document.createElement("div"); f.className = "field"; f.id = "cGenField"; f.innerHTML = `<label></label><div class="kd-gen" id="cGen"><button data-gen="m"></button><button data-gen="f"></button></div>`;
      const host = sk.closest(".field"); host.parentNode.insertBefore(f, host);
      f.addEventListener("click", e => { const b = e.target.closest("[data-gen]"); if(!b || !C) return; C.gender = b.dataset.gen; try { SFX.tap(); } catch(_){} renderCreate(); }); }
    f.querySelector("label").textContent = en() ? "GENDER" : "CİNSİYET";
    f.querySelector('[data-gen="m"]').innerHTML = `<i>♂</i>${en() ? "Male" : "Erkek"}`; f.querySelector('[data-gen="f"]').innerHTML = `<i>♀</i>${en() ? "Female" : "Kadın"}`;
    return f;
  }
  const oC = window.openCreate;
  if(typeof oC === "function") window.openCreate = function(mode){ const r = oC.apply(this, arguments);
    try { C.gender = mode === "edit" && S && S.gender === "f" ? "f" : "m"; field(); renderCreate(); } catch(e){ console.error("[kadin] kayıt", e); } return r; };
  const rC = window.renderCreate;
  const FN = ["Defne Ege", "Elif Kaya", "Zeynep Aksoy", "Ada Yıldız", "Ece Demir", "Nil Aydın", "Duru Çelik", "Selin Tunç"]; let fi = 0;   // kadın oyuncuya kadın ismi (varsayılan ve zar)
  if(typeof rC === "function") window.renderCreate = function(){
    try { if(C && createMode !== "edit"){ const male = C.name === DEFAULT_NAME || NAME_FAV.includes(C.name), femN = FN.includes(C.name);
      if(C.gender === "f" && male){ C.name = FN[fi++ % FN.length]; $i("cName").value = C.name; } else if(C.gender !== "f" && femN){ C.name = DEFAULT_NAME; $i("cName").value = C.name; } } } catch(e){}
    const r = rC.apply(this, arguments);
    try { document.querySelectorAll("#cGen button").forEach(b => b.classList.toggle("on", !!C && b.dataset.gen === (C.gender || "m"))); } catch(e){} return r; };
  const fC = window.finishCreate;
  if(typeof fC === "function") window.finishCreate = function(){ try { if(createMode === "edit" && S && C) S.gender = C.gender === "f" ? "f" : "m"; } catch(e){} return fC.apply(this, arguments); };

  const st = document.createElement("style"); st.id = "kdCss";
  st.textContent = `#cGenField{display:flex;align-items:center;gap:12px}#cGenField label{margin:0;flex:none}
    .kd-gen{flex:1;display:grid;grid-template-columns:1fr 1fr;gap:10px}
    .kd-gen button{display:flex;align-items:center;justify-content:center;gap:8px;height:38px;border-radius:13px;border:2px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-weight:800;font-size:15px;letter-spacing:.3px}
    .kd-gen button i{font-style:normal;font-size:17px;line-height:1;opacity:.85}
    .kd-gen button.on{border-color:var(--orange,#ff7a1a);background:rgba(255,122,26,.2);box-shadow:0 0 0 2px rgba(255,122,26,.25)}
    @media (max-height:700px){.kd-gen button{height:32px}}`;
  document.head.appendChild(st);

  window.KADIN = {v:1, f:fem};
})();
