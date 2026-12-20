/* Hatim Panoları – okuma uygulaması: telefonun geri tuşu.
   Uygulamadan yalnız ana ekrandayken çıkılır. Kendi geçmiş kaydını tutmayan pencereler (☰ Menü ve alt pencereleri,
   renk tonu, günlük kartlar, ortak okuma penceresi, kullanma talimatı sorusu, resim büyüteci) açılınca geçmişe bir
   "koruma" adımı eklenir: geri tuşu önce en üstteki pencereyi kapatır. Pencere kendi düğmesiyle kapanırsa koruma adımı
   geri alınır; böylece ana ekranda fazladan geri basmak gerekmez.
   (Kitap menüleri kitap.js, Hatim al / Kayıt Ol sayfası yeral.js kendi geçmiş kayıtlarını tutar.) */
(function () {
  "use strict";
  var SEC = ".hpAyar,.hpSoru,.hpBuy,.tonP,#gKart,#yaSoru,#shSoru";
  function gorunur(e) { return e.isConnected && !e.hidden && getComputedStyle(e).display !== "none"; }
  function aciklar() {
    var yeral = document.getElementById("yeral"), yeralAcik = yeral && gorunur(yeral);
    return [].filter.call(document.querySelectorAll(SEC), function (e) {
      if (e.id === "yaSoru" && yeralAcik) return false;   /* Hatim al sayfası içindeki soru: yeral.js yönetir */
      return gorunur(e);
    });
  }
  function enUst(L) {
    var z = function (e) { return parseInt(getComputedStyle(e).zIndex, 10) || 0; };
    return L.reduce(function (a, e) { return !a || z(e) >= z(a) ? e : a; }, null);
  }
  function kapat(e) {
    var b;
    if (e.id === "gKart") { b = e.querySelector(".k .kp") || e.querySelectorAll(".k .b")[1]; if (b) b.click(); else e.remove(); return; }
    if (e.id === "yaSoru" || e.id === "shSoru") { e.hidden = true; return; }
    if (e.classList.contains("hpSoru")) { b = e.querySelector(".hy"); if (b) b.click(); else e.remove(); return; }
    b = e.querySelector(".bas .x") || e.querySelector(":scope > .x") || e.querySelector(".x");
    if (b) b.click(); else e.remove();
  }
  var korumada = function () { return !!(history.state && history.state.hpG); };
  function koru() {
    if (korumada()) return;
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    s.hpG = 1; try { history.pushState(s, ""); } catch (e) {}
  }
  /* sayfa başka bir adrese geçiyorsa (okuma sayfası, WhatsApp…) koruma adımı geri alınmaz: geçiş bozulmasın */
  var gidiyor = 0;
  try { if (window.navigation) navigation.addEventListener("navigate", function (e) { if (e.navigationType !== "traverse" && !(e.destination && e.destination.sameDocument)) gidiyor = Date.now(); }); } catch (e) {}
  addEventListener("pageshow", function () { gidiyor = 0; });
  var yoksay = 0, bekle = 0;
  function geriAl() {   /* kapanmış pencerenin koruma adımı */
    if (!korumada() || aciklar().length || document.hidden || (gidiyor && Date.now() - gidiyor < 3000)) return;
    yoksay++; history.back();
  }
  function bak() {
    if (aciklar().length) { clearTimeout(bekle); koru(); return; }
    if (korumada()) { clearTimeout(bekle); bekle = setTimeout(geriAl, 250); }
  }
  new MutationObserver(bak).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  addEventListener("popstate", function () {
    if (yoksay) { yoksay--; return; }
    if (korumada()) {   /* koruma adımına inildi: açık pencere kalmadıysa bir adım daha geri (fazladan basmak gerekmesin) */
      setTimeout(function () { if (korumada() && !aciklar().length && !gorunurId("yeral") && !document.querySelector(".kpanel")) { yoksay++; history.back(); } }, 0);
      return;
    }
    var L = aciklar(); if (!L.length) return;
    kapat(enUst(L));
    setTimeout(bak, 0);
  });
  function gorunurId(id) { var e = document.getElementById(id); return !!(e && gorunur(e)); }
  /* sayfa önbellekten değil yeniden yüklendiyse ve koruma adımında açıldıysa */
  addEventListener("load", function () { setTimeout(function () { if (korumada() && !aciklar().length) { yoksay++; history.back(); } }, 300); });
})();
