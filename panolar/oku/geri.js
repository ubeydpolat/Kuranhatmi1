/* Hatim Panoları – okuma uygulaması: telefonun geri tuşu.
   Uygulamadan yalnız ana ekrandayken çıkılır. Kendi geçmiş kaydını tutmayan pencereler (☰ Menü ve alt pencereleri,
   renk tonu, günlük kartlar, ortak okuma penceresi, kullanma talimatı sorusu, resim büyüteci) açılınca geçmişe bir
   "koruma" adımı eklenir: geri tuşu önce en üstteki pencereyi kapatır. Pencere kendi düğmesiyle kapanırsa koruma adımı
   geri alınır; böylece ana ekranda fazladan geri basmak gerekmez.
   (Kitap menüleri kitap.js, Hatim al / Kayıt Ol sayfası yeral.js kendi geçmiş kayıtlarını tutar.) */
(function () {
  "use strict";
  var SEC = ".hpAyar,.hpSoru,.hpBuy,.tonP,#gKart,#mKart,#yaSoru,#shSoru,.okS,.rpP";
  function gorunur(e) { return e.isConnected && !e.hidden && getComputedStyle(e).display !== "none"; }
  function aciklar() {
    return [].filter.call(document.querySelectorAll(SEC), gorunur);
  }
  function enUst(L) {
    var z = function (e) { return parseInt(getComputedStyle(e).zIndex, 10) || 0; };
    return L.reduce(function (a, e) { return !a || z(e) >= z(a) ? e : a; }, null);
  }
  function kapat(e) {
    var b;
    if (e.id === "gKart") { b = e.querySelector(".k .kp") || e.querySelectorAll(".k .b")[1]; if (b) b.click(); else e.remove(); return; }
    if (e.id === "yaSoru") { e.click(); return; }   /* dışına dokunmuş gibi */
    if (e.id === "shSoru") { e.hidden = true; return; }
    if (e.classList.contains("hpSoru")) { b = e.querySelector(".hy"); if (b) b.click(); else e.remove(); return; }
    b = e.querySelector(".bas .x") || e.querySelector(":scope > .x") || e.querySelector(".x");
    if (b) b.click(); else e.remove();
  }
  /* Her açık pencerenin geçmişte kendi adımı vardır (hpG = açık pencere sayısı). Adım, pencere dokunmayla açılırken eklenir;
     geri tuşu sırasında yeni adım eklenmez: Chrome dokunmadan eklenen adımı atlar ve sonraki geri uygulamadan çıkarırdı. */
  var derinlik = function () { return +(history.state && history.state.hpG) || 0; };
  function koru(n) {
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    s.kor = 1;   /* bu adım bir pencerenin (tam sayfanın değil) */
    for (var i = derinlik() + 1; i <= n; i++) { s.hpG = i; try { history.pushState(s, ""); } catch (e) {} }
  }
  /* sayfa başka bir adrese geçiyorsa (okuma sayfası, WhatsApp…) koruma adımı geri alınmaz: geçiş bozulmasın */
  var gidiyor = 0;
  try { if (window.navigation) navigation.addEventListener("navigate", function (e) { if (e.navigationType !== "traverse" && !(e.destination && e.destination.sameDocument)) gidiyor = Date.now(); }); } catch (e) {}
  addEventListener("pageshow", function (e) { gidiyor = 0; if (e.persisted) setTimeout(bak, 300); });   /* çıkarken kapanan pencerenin adımı geri alınır */
  var yoksay = 0, bekle = 0;
  function geriAl() {   /* kapanmış pencerenin koruma adımı */
    if (!(history.state && history.state.kor) || derinlik() <= aciklar().length || document.hidden || (gidiyor && Date.now() - gidiyor < 3000)) return;
    yoksay++; history.back();
  }
  function bak() {
    var n = aciklar().length, d = derinlik(); clearTimeout(bekle);
    if (n > d) koru(n); else if (n < d) bekle = setTimeout(geriAl, 250);
  }
  new MutationObserver(bak).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
  addEventListener("popstate", function () {
    if (yoksay) yoksay--;
    else for (var L = aciklar(), n = L.length - derinlik(); n > 0; n--) { var e = enUst(L); L.splice(L.indexOf(e), 1); kapat(e); }
    setTimeout(bak, 0);   /* pencere kalmadıysa kalan adımlar da geri alınır */
  });
  /* sayfa önbellekten değil yeniden yüklendiyse ve koruma adımında açıldıysa */
  addEventListener("load", function () { setTimeout(bak, 300); });
})();
