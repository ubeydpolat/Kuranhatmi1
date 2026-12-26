/* Hatim Panoları – okuma uygulaması: ana ekrandaki hatim yerlerinin sırasını okuyucu değiştirir (2026-12-26).
   Karta basılı tutunca kart kalkar; parmak kaldırılmadan yukarı aşağı sürüklenir, bırakılınca yeri saklanır. Kısa dokunuş eskisi gibi yeri açar.
   Taşınanlar: hatim yerleri (a.yer.hs), Hizbü'l-Kur'an (.hkKart), Şahsî Kur'an Hatmi (#shKart). Kitaplar, işaretler ve ortak okumalar yerinde kalır.
   hp_yer_sira: kartların data-y adları, sırasıyla. Linkler her gün değiştiği için ad hatmin etiketinden gelir. Listede olmayan (yeni alınan) yer sona gelir.
   Kartların ekrandaki sırası sunucudaki sırayla aynı olmayabilir: sırayla eşleştiren yerler hpYerler()'i (data-i sırası) kullanır. */
(function () {
  "use strict";
  var ana = document.getElementById("liste"), K = "hp_yer_sira", SEC = "a.yer.hs[data-y],.hkKart,#shKart";
  window.hpYerler = function () { return [].slice.call(ana ? ana.querySelectorAll("a.yer.hs") : []).sort(function (a, b) { return a.getAttribute("data-i") - b.getAttribute("data-i"); }); };
  if (!ana || !window.MutationObserver || /[?&]onizleme=/.test(location.search) || (window.HPMetin && (HPMetin.KISITLI || HPMetin.DUZENLE))) return;
  var oku = function () { try { var L = JSON.parse(localStorage.getItem(K)); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  var kartlar = function () { return [].filter.call(ana.children, function (x) { return x.matches(SEC); }); };
  var adi = function (x) { return x.getAttribute("data-y") || x.id; };

  function diz(L) {   /* kartları L sırasıyla, ilk kartın yerinden başlayarak dizer */
    var once = kartlar()[0].previousSibling;
    L.slice().reverse().forEach(function (x) { ana.insertBefore(x, once ? once.nextSibling : ana.firstChild); });
  }
  function sirala() {
    var S = oku(), L = kartlar(); if (!S.length || L.length < 2) return;
    var no = function (x) { var i = S.indexOf(adi(x)); return i < 0 ? S.length : i; };
    var Y = L.map(function (x, i) { return { x: x, n: no(x), i: i }; }).sort(function (a, b) { return a.n - b.n || a.i - b.i; }).map(function (o) { return o.x; });
    if (Y.some(function (x, i) { return x !== L[i]; })) diz(Y);
  }
  function sakla(L) {   /* şu an ekranda olmayan yer (ör. henüz yüklenmemiş), eskiden önündeki yerin ardında kalır */
    var Y = L.map(adi), S = oku();
    S.forEach(function (a, i) { if (Y.indexOf(a) < 0) Y.splice(i ? Y.indexOf(S[i - 1]) + 1 : 0, 0, a); });
    try { localStorage.setItem(K, JSON.stringify(Y.slice(0, 60))); } catch (e) {}
  }

  var st = document.createElement("style");
  st.textContent = "#liste>a.yer.hs,#liste>.hkKart,#shKart{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    "#liste.sirala>.yer.hs{transition:transform .16s ease}#liste.sirala>.yer.tasi{transition:none;position:relative;z-index:30;box-shadow:0 8px 22px rgba(0,0,0,.32);outline:2px solid #d9ad3f}";
  document.head.appendChild(st);

  var zam = 0, bas = null, T = null, yut = 0;   /* bas: basılan kart; T: taşınan kart */
  function tut(x, X, Y) {
    birak(false); clearTimeout(zam); bas = { x: x, X: X, Y: Y };
    zam = setTimeout(kaldir, 450);
  }
  function vazgec() { clearTimeout(zam); bas = null; }
  function kaldir() {
    var b = bas, L = kartlar(), i = b ? L.indexOf(b.x) : -1; bas = null; if (i < 0 || L.length < 2) return;
    var R = L.map(function (x) { var r = x.getBoundingClientRect(); return { u: r.top + scrollY, h: r.height }; });
    T = { x: b.x, L: L, R: R, i: i, j: i, y0: b.Y + scrollY, y: b.Y, ad: i ? R[i].u - R[i - 1].u - R[i - 1].h : R[1].u - R[0].u - R[0].h, kare: 0 };
    ana.classList.add("sirala"); b.x.classList.add("tasi");
    if (navigator.vibrate) try { navigator.vibrate(20); } catch (e) {}
    ciz(); kaydir();
  }
  function ciz() {
    var R = T.R, i = T.i, n = R.length, k, r = R[i], d = T.y + scrollY - T.y0;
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
    ana.classList.remove("sirala"); t.x.classList.remove("tasi"); L.forEach(function (x) { x.style.transform = ""; });
    if (tamam && t.j !== t.i && L.every(function (x) { return x.parentNode === ana; })) { L.splice(t.j, 0, L.splice(t.i, 1)[0]); diz(L); sakla(L); }
    return true;
  }
  var kart = function (e) { var x = e.target.closest && e.target.closest(SEC); return x && x.parentNode === ana ? x : null; };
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

  new MutationObserver(function () { if (T && T.L.some(function (x) { return x.parentNode !== ana; })) birak(false); if (!T) sirala(); }).observe(ana, { childList: true });
  sirala();
})();
