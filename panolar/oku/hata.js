/* Hatim Panoları – okuma uygulaması: "Aksaklık bildir" için telefonda tutulan küçük kayıtlar.
 * hp_hata: son 5 program hatası · hp_son_sayfa: en son açılan okuma sayfası (başlık + adres, zaman).
 * Bunlar yalnız okuyucu ☰ Menü → Aksaklık bildir ile gönderirse bildirime eklenir. */
(function () {
  "use strict";
  var yaz = function (m) {
    try {
      var L = JSON.parse(localStorage.getItem("hp_hata") || "[]");
      L.unshift({ t: Date.now(), m: String(m || "").slice(0, 200), s: location.pathname.split("/").filter(Boolean).slice(-1)[0] || "" });
      localStorage.setItem("hp_hata", JSON.stringify(L.slice(0, 5)));
    } catch (e) {}
  };
  addEventListener("error", function (e) {
    if (e && e.message) yaz(e.message + (e.lineno ? " @" + String(e.filename || "").split("/").pop().split("?")[0] + ":" + e.lineno : ""));
  });
  addEventListener("unhandledrejection", function (e) { var r = e && e.reason; if (r) yaz("Promise: " + (r.message || r)); });
  if (/kuran-oku/.test(location.pathname)) {
    var son = function () {
      try {
        var h = document.querySelector("header h1, h1");
        localStorage.setItem("hp_son_sayfa", JSON.stringify({ t: Date.now(), b: ((h && h.textContent) || document.title || "").trim().slice(0, 80), q: location.search.slice(0, 160) }));
      } catch (e) {}
    };
    addEventListener("load", son);
    addEventListener("pagehide", son);
    document.addEventListener("visibilitychange", function () { if (document.hidden) son(); });
  }
})();
