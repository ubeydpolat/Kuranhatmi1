/* Hatim Panoları – okuma uygulaması: ana ekrandaki yerlerin sırasını okuyucu değiştirir, istemediğini kaldırır (2026-12-26, 2026-12-30).
   Karta basılı tutunca kart kalkar; parmak kaldırılmadan yukarı aşağı sürüklenir, bırakılınca yeri saklanır. Sürüklemeden bırakılınca "Ana ekrandan kaldır" sorulur. Kısa dokunuş eskisi gibi yeri açar.
   Bir arada sıralananlar (GRUP): hatim yerleri (a.yer.hs), Hizbü'l-Kur'an (.hkKart), Şahsî Kur'an Hatmi (#shKart), kaldığınız yer ve işaretler (.anaIs), İşaretlerim kutusu (.anaKl);
   kutunun içindekiler, ortak okumalar ve mübarek gün hatimleri kendi aralarında.
   hp_yer_sira…: kartların adları, sırasıyla. Linkler her gün değiştiği için ad hatmin etiketinden gelir. Listede olmayan (yeni alınan) yer sona, işaretlerin üstüne gelir.
   Kaldırma: işaretin kendi "Ana ekran" seçimi kapanır (kart.hpKaldir, kitap.js). Öbür kartlar hp_yer_gizli'ye yazılır: yer kişide kalır, hatırlatması sürer, yalnız kart görünmez;
   altta "Kaldırılan yerler" satırından geri konur.
   Kartların ekrandaki sırası sunucudaki sırayla aynı olmayabilir: sırayla eşleştiren yerler hpYerler()'i (data-i sırası) kullanır. */
(function () {
  "use strict";
  var ana = document.getElementById("liste"), GZ = "hp_yer_gizli";
  var GRUP = [["hp_yer_sira", "#liste>a.yer.hs[data-y],#liste>.hkKart,#shKart,#liste>.anaIs,#liste>.anaKl"], ["hp_yer_sira_kutu", ".anaKi>.anaIs"], ["hp_yer_sira_ortak", "#anaBlok>[data-ortak]"], ["hp_yer_sira_mubarek", "#anaBlok>[data-mh]"]];
  var SEC = GRUP.map(function (g) { return g[1]; }).join(",");
  window.hpYerler = function () { return [].slice.call(ana ? ana.querySelectorAll("a.yer.hs") : []).sort(function (a, b) { return a.getAttribute("data-i") - b.getAttribute("data-i"); }); };
  if (!ana || !window.MutationObserver || /[?&]onizleme=/.test(location.search) || (window.HPMetin && (HPMetin.KISITLI || HPMetin.DUZENLE))) return;
  var oku = function (k) { try { var L = JSON.parse(localStorage.getItem(k)); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  var yaz = function (k, L) { try { if (L.length) localStorage.setItem(k, JSON.stringify(L.slice(0, 60))); else localStorage.removeItem(k); } catch (e) {} };
  var kartlar = function (g) { return [].slice.call(ana.querySelectorAll(g[1])); };
  var adi = function (x) { return x.getAttribute("data-y") || (x.hasAttribute("data-ortak") ? "ot:" + x.getAttribute("data-ortak") : x.hasAttribute("data-mh") ? "mh:" + x.getAttribute("data-mh") : x.id); };

  function diz(g, L) {   /* kartları L sırasıyla, ilk kartın yerinden başlayarak dizer */
    var kap = L[0].parentNode, once = kartlar(g)[0].previousSibling;
    L.slice().reverse().forEach(function (x) { kap.insertBefore(x, once ? once.nextSibling : kap.firstChild); });
  }
  function sirala(g) {
    var S = oku(g[0]), L = kartlar(g); if (L.length < 2) return;
    var no = function (x) { var i = S.indexOf(adi(x)); return i < 0 ? S.length + (x.matches(".anaIs,.anaKl") ? 1 : 0) : i; };
    var Y = L.map(function (x, i) { return { x: x, n: no(x), i: i }; }).sort(function (a, b) { return a.n - b.n || a.i - b.i; }).map(function (o) { return o.x; });
    if (Y.some(function (x, i) { return x !== L[i]; })) diz(g, Y);
  }
  function sakla(g, L) {   /* şu an ekranda olmayan yer (ör. henüz yüklenmemiş), eskiden önündeki yerin ardında kalır */
    var Y = L.map(adi), S = oku(g[0]);
    S.forEach(function (a, i) { if (Y.indexOf(a) < 0) Y.splice(i ? Y.indexOf(S[i - 1]) + 1 : 0, 0, a); });
    yaz(g[0], Y);
  }

  /* ---------- kaldırılan yerler ---------- */
  var acik = false;
  function gizle() {
    var G = oku(GZ), eski = document.getElementById("yerGizli"), L = [], imza;
    if (G.length && ana.querySelector("a.yer.hs[data-y]")) {   /* artık kişide olmayan hatim yeri listeden düşer: aynı yer ileride yeniden alınırsa gizli gelmesin */
      var V = kartlar(GRUP[0]).map(adi), Y = G.filter(function (a) { return /^(hk:|ot:|mh:|shKart$)/.test(a) || V.indexOf(a) >= 0; });
      if (Y.length !== G.length) yaz(GZ, G = Y);
    }
    [].forEach.call(ana.querySelectorAll(SEC), function (x) { x.hidden = !x.hpKaldir && G.indexOf(adi(x)) >= 0; if (x.hidden) L.push(x); });
    [].forEach.call(ana.querySelectorAll("#anaBlok>h3"), function (h) {   /* altındaki kartların hepsi gizliyse başlık da çıkmaz */
      var e = h.nextElementSibling, var_ = false; for (; e && e.tagName !== "H3"; e = e.nextElementSibling) if (!e.hidden) var_ = true; h.hidden = !var_;
    });
    imza = L.map(adi).join("\n"); if (eski && eski._i === imza && L.length) return;
    if (eski) eski.remove(); if (!L.length) { acik = false; return; }
    var d = document.createElement("div"), b = document.createElement("button"), ic = document.createElement("div"); d.id = "yerGizli"; d._i = imza;
    b.type = "button"; b.className = "bas"; b.innerHTML = "<span></span><i>›</i>"; b.firstChild.textContent = "Kaldırılan yerler (" + L.length + ")";
    var ciz = function () { ic.hidden = !acik; b.setAttribute("aria-expanded", acik); }; b.onclick = function () { acik = !acik; ciz(); };
    L.forEach(function (x) {
      var r = document.createElement("div"), k = document.createElement("button"); r.innerHTML = "<span></span>"; r.firstChild.textContent = yazi(x);
      k.type = "button"; k.textContent = "Geri koy"; k.setAttribute("aria-label", yazi(x) + ": ana ekrana geri koy");
      k.onclick = function () { yaz(GZ, oku(GZ).filter(function (a) { return a !== adi(x); })); gizle(); }; r.appendChild(k); ic.appendChild(r);
    });
    d.append(b, ic); ciz();
    var h = ana.querySelector(":scope>.hatimAlt") || ana.querySelector(":scope>.secim") || ana.querySelector(":scope>.son"); ana.insertBefore(d, h);
  }
  function yazi(x) {   /* kartın adı: "Kur'an Hatmi · 5. Cüz" */
    var b = x.querySelector(".obas>span") || x.querySelector("b"), e = x.querySelector(".ek:not(.sg):not(.gr)");
    return b.textContent.trim() + (e && !x.matches(".anaKl") && e.textContent.trim() ? " · " + e.textContent.trim() : "");
  }
  function kaldirSor(x) {
    if (!window.HPEminSil) return;
    HPEminSil({ b: yazi(x), d: "Kaldır", p: x.hpKaldir ? x.hpNot : "Ana ekrandan kaldırılsın mı? " + (x.matches("[data-ortak],[data-mh]") ? "" : "Yer sizde kalır. ") + "Alttaki “Kaldırılan yerler”den geri konur." }, function () {
      if (x.hpKaldir) x.hpKaldir(); else { var G = oku(GZ); if (G.indexOf(adi(x)) < 0) G.push(adi(x)); yaz(GZ, G); gizle(); }
    });
  }

  var st = document.createElement("style");
  st.textContent = "#liste>a.yer.hs,#liste>.hkKart,#shKart,.anaIs,.anaKl,#anaBlok>.yer{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    "#liste.sirala .siK{transition:transform .16s ease}#liste.sirala .siK.tasi{border-radius:16px;transition:none;position:relative;z-index:30;box-shadow:0 8px 22px rgba(0,0,0,.32);outline:2px solid #d9ad3f}" +
    "#liste .yer[hidden],#liste .anaKl[hidden],#anaBlok>h3[hidden],#yerGizli>div[hidden]{display:none}" +
    "#yerGizli{margin:2px 0 12px}#yerGizli button{border:0;background:transparent;color:var(--soft);font:inherit;font-weight:700;cursor:pointer}#yerGizli .bas{display:flex;align-items:center;gap:8px;min-height:40px;padding:4px 6px;font-size:.92rem}" +
    "#yerGizli .bas i{font-style:normal;color:#b8860b;font-weight:800;transform:rotate(90deg)}#yerGizli .bas[aria-expanded=true] i{transform:rotate(-90deg)}" +
    "#yerGizli>div>div{display:flex;align-items:center;gap:10px;padding:6px 6px 6px 14px;margin:0 0 6px;border:1px solid var(--cizgi);border-radius:12px;background:var(--kart);color:var(--ink)}#yerGizli div span{flex:1;min-width:0;font-weight:700}" +
    "#yerGizli div div button{flex:none;min-height:40px;padding:0 12px;border:1.5px solid #d9ad3f;border-radius:10px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-size:.9rem;font-weight:800}";
  document.head.appendChild(st);

  var zam = 0, bas = null, T = null, yut = 0;   /* bas: basılan kart; T: taşınan kart */
  function tut(x, X, Y) {
    birak(false); clearTimeout(zam); bas = { x: x, X: X, Y: Y };
    zam = setTimeout(kaldir, 450);
  }
  function vazgec() { clearTimeout(zam); bas = null; }
  function kaldir() {
    var b = bas, g = b && GRUP.filter(function (y) { return b.x.matches(y[1]); })[0], L = g ? kartlar(g).filter(function (x) { return !x.hidden; }) : [], i = b ? L.indexOf(b.x) : -1; bas = null; if (i < 0) return;
    var R = L.map(function (x) { var r = x.getBoundingClientRect(); return { u: r.top + scrollY, h: r.height }; });
    T = { g: g, kap: b.x.parentNode, x: b.x, L: L, R: R, i: i, j: i, y0: b.Y + scrollY, y: b.Y, ad: L.length < 2 ? 0 : i ? R[i].u - R[i - 1].u - R[i - 1].h : R[1].u - R[0].u - R[0].h, oyna: false, kare: 0 };
    ana.classList.add("sirala"); L.forEach(function (x) { x.classList.add("siK"); }); b.x.classList.add("tasi");
    if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
    ciz(); kaydir();
  }
  function ciz() {
    var R = T.R, i = T.i, n = R.length, k, r = R[i], d = T.y + scrollY - T.y0; if (Math.abs(d) > 10) T.oyna = true;
    d = Math.max(R[0].u - r.u - 12, Math.min(R[n - 1].u + R[n - 1].h - r.u - r.h + 12, d));   /* kart listenin dışına çıkmaz */
    T.x.style.transform = "translateY(" + d + "px) scale(1.02)";
    T.j = i;
    for (k = 0; k < n; k++) {
      if (k === i) continue;
      var orta = R[k].u + R[k].h / 2, s = k > i && r.u + d + r.h > orta ? -1 : k < i && r.u + d < orta ? 1 : 0;
      T.j -= s; T.L[k].style.transform = s ? "translateY(" + s * (r.h + T.ad) + "px)" : "";
    }
  }
  function kaydir() {   /* parmak ekranın kenarına gelince sayfa kayar */
    if (!T) return;
    var ust = 90, alt = innerHeight - 70, v = T.y < ust ? (T.y - ust) / 6 : T.y > alt ? (T.y - alt) / 6 : 0, r = T.x.getBoundingClientRect();
    if (v < 0 && r.top > ust || v > 0 && r.bottom < alt) v = 0;
    if (v) { var o = scrollY; scrollBy(0, Math.max(-12, Math.min(12, v))); if (scrollY !== o) ciz(); }
    T.kare = requestAnimationFrame(kaydir);
  }
  function birak(tamam) {
    vazgec(); if (!T) return false;
    var t = T, L = t.L.slice(); T = null; cancelAnimationFrame(t.kare); yut = Date.now() + 500;
    ana.classList.remove("sirala"); t.x.classList.remove("tasi"); L.forEach(function (x) { x.style.transform = ""; x.classList.remove("siK"); });
    if (!tamam || !yerinde(t)) return true;
    if (!t.oyna) kaldirSor(t.x);
    else if (t.j !== t.i) { L.splice(t.j, 0, L.splice(t.i, 1)[0]); diz(t.g, L); sakla(t.g, L); }
    return true;
  }
  var yerinde = function (t) { return ana.contains(t.kap) && t.L.every(function (x) { return x.parentNode === t.kap; }); };
  var kart = function (e) { return e.target.closest && e.target.closest(SEC); };
  var uzak = function (x, y) { return bas && (Math.abs(x - bas.X) > 10 || Math.abs(y - bas.Y) > 10); };

  ana.addEventListener("touchstart", function (e) {
    var x = kart(e), t = e.touches[0]; if (e.touches.length > 1) { birak(false); return; }
    if (x) tut(x, t.clientX, t.clientY);
  }, { passive: true });
  ana.addEventListener("touchmove", function (e) {
    var t = e.touches[0];
    if (T) { if (e.cancelable) e.preventDefault(); T.y = t.clientY; ciz(); } else if (uzak(t.clientX, t.clientY)) vazgec();
  }, { passive: false });
  ana.addEventListener("touchend", function (e) { if (birak(true) && e.cancelable) e.preventDefault(); });
  ana.addEventListener("touchcancel", function () { birak(false); });
  /* bilgisayarda fareyle */
  ana.addEventListener("mousedown", function (e) { var x = !e.button && kart(e); if (x && Date.now() > yut) tut(x, e.clientX, e.clientY); });
  document.addEventListener("mousemove", function (e) { if (T) { T.y = e.clientY; ciz(); } else if (uzak(e.clientX, e.clientY)) vazgec(); });
  document.addEventListener("mouseup", function () { birak(true); });
  ana.addEventListener("dragstart", function (e) { if (kart(e)) e.preventDefault(); });
  /* basılı tutunca telefonun link menüsü açılmasın; bırakınca yer açılmasın */
  ana.addEventListener("contextmenu", function (e) { if (T || (bas && kart(e))) e.preventDefault(); });
  ana.addEventListener("click", function (e) { if (Date.now() < yut) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.addEventListener("visibilitychange", function () { if (document.hidden) birak(false); });

  var duzelt = function () { if (T && !yerinde(T)) birak(false); if (!T) { GRUP.forEach(sirala); gizle(); } };
  new MutationObserver(duzelt).observe(ana, { childList: true });
  duzelt();
})();
