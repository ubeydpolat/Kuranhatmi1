/* Önde pencere açıkken arkadaki sayfa kaymaz (01.01.2027, kullanıcı istedi).
   Pencerenin sonuna gelince ya da kaymayan bir yerinden çekince telefon hareketi arkadaki sayfaya geçiriyordu.
   Pencere: dokunulan yerin, ekranın en az üçte birini kaplayan "position:fixed" kutusu. Yeni pencere için ayrıca bir şey yazmak gerekmez. */
(function () {
  "use strict";
  if (window.HPSabit) return; window.HPSabit = 1;
  var yol = null, x0 = 0, y0 = 0;   /* yol: dokunulan yerden pencereye kadar kayabilen kutular; null: pencere yok */
  function bul(h) {
    var L = [], A = innerWidth * innerHeight / 3;
    for (var e = h && h.nodeType === 1 ? h : h && h.parentElement; e && e !== document.body && e !== document.documentElement; e = e.parentElement) {
      var s = getComputedStyle(e), k = /auto|scroll/;
      var dik = k.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1, yan = k.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1;
      if (dik || yan) L.push({ e: e, dik: dik, yan: yan });
      if (s.position === "fixed" && e.offsetWidth * e.offsetHeight >= A) {
        /* en dıştaki kayan kutu: hızla savrulurken de (touchmove o an durdurulamaz) hareket dışarı geçmesin */
        for (var i = L.length - 1; i >= 0; i--) if (L[i].dik) { L[i].e.style.overscrollBehaviorY = "contain"; break; }
        return L;
      }
    }
    return null;
  }
  addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) { yol = null; return; }
    yol = bul(e.target); x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { capture: true, passive: true });
  addEventListener("touchmove", function (e) {
    if (!yol || !e.cancelable || e.touches.length !== 1) return;
    var dx = e.touches[0].clientX - x0, dy = e.touches[0].clientY - y0; if (!dx && !dy) return;
    var kayar = Math.abs(dx) > Math.abs(dy) ? yol.some(function (k) { return k.yan; })
      : yol.some(function (k) { return k.dik && (dy > 0 ? k.e.scrollTop > 0 : k.e.scrollTop + k.e.clientHeight < k.e.scrollHeight - 1); });
    if (!kayar) e.preventDefault();
  }, { capture: true, passive: false });
})();
