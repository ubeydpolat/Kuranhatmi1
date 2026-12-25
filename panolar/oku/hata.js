/* Hatim Panoları – okuma uygulaması: "Aksaklık bildir" için telefonda tutulan küçük kayıtlar.
 * hp_hata: son 5 program hatası · hp_son_sayfa: en son açılan okuma sayfası (başlık + adres, zaman).
 * Bunlar yalnız okuyucu ☰ Menü → Aksaklık bildir ile gönderirse bildirime eklenir.
 * Ayrıca hatanın kendisi (yazısı, sayfası, kod satırı, tarayıcı sürümü) isimsiz olarak sunucuya gider (talepHata): gece kontrolü
 * bakar. Aynı hata telefondan günde bir, toplam günde en çok 5 kez gönderilir. İnternet kesilmesinden doğanlar gönderilmez. */
(function () {
  "use strict";
  var yaz = function (m) {
    try {
      var L = JSON.parse(localStorage.getItem("hp_hata") || "[]");
      L.unshift({ t: Date.now(), m: String(m || "").slice(0, 200), s: location.pathname.split("/").filter(Boolean).slice(-1)[0] || "" });
      localStorage.setItem("hp_hata", JSON.stringify(L.slice(0, 5)));
    } catch (e) {}
  };
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  /* isim, telefon geçmesin: tırnak içi, adresin ? sonrası ve uzun sayılar silinir (sunucu da aynısını yapar) */
  var temiz = function (m) {
    return String(m || "").replace(/[\r\n\t]+/g, " ").replace(/"[^"]*("|$)/g, '"…"').replace(/'([^']*)('|$)/g, function (z, i) { return /^[\w$.\-]{1,40}$/.test(i) ? "'" + i + "'" : "'…'"; })
      .replace(/[?#][^\s)]*/g, "").replace(/\+?\d[\d ()\-]{6,}/g, "…").trim().slice(0, 200);
  };
  var gonder = function (m, y) {
    try {
      if (location.hostname !== "ubeydpolat.github.io" || !window.fetch || navigator.onLine === false) return;
      m = temiz(m);
      if (m.length < 3 || /^Script error|Failed to fetch|Load failed|NetworkError|network connection|AbortError|aborted|ResizeObserver|dynamically imported/i.test(m)) return;
      var s = location.pathname.replace(/^.*?\/(panolar|pano)\//, "").replace(/index\.html$/, "") || "panolar", kt = /risale-oku/.test(s) && /[?&]k=([a-z]{2,20})(&|$)/.exec(location.search);
      if (kt) s += kt[1];
      var g = new Date().toDateString(), D = JSON.parse(localStorage.getItem("hp_hata_g") || "{}"), k = (s + "|" + m).slice(0, 120);
      if (D.g !== g) D = { g: g, L: [] };
      if (D.L.length >= 5 || D.L.indexOf(k) >= 0) return;
      D.L.push(k); localStorage.setItem("hp_hata_g", JSON.stringify(D));
      var u = navigator.userAgent, v = (/(Chrome|Firefox)\/\d+/.exec(u) || /Version\/\d+/.exec(u) || [""])[0].replace("/", " ") + (/Android/.test(u) ? " Android" : /iPhone|iPad/.test(u) ? " iOS" : "");
      fetch(API, { method: "POST", body: JSON.stringify({ op: "talepHata", m: m, s: s, y: y || "", v: v }), redirect: "follow", keepalive: true }).catch(function () {});
    } catch (e) {}
  };
  addEventListener("error", function (e) {
    if (e && e.message && (!e.filename || e.filename.indexOf(location.origin) === 0)) gonder(e.message, e.lineno ? String(e.filename || "").split("?")[0].split("/").slice(-2).join("-").replace(/-$/, "") + ":" + e.lineno : "");
    if (e && e.message) yaz(e.message + (e.lineno ? " @" + String(e.filename || "").split("/").pop().split("?")[0] + ":" + e.lineno : ""));
  });
  addEventListener("unhandledrejection", function (e) { var r = e && e.reason; if (r) { yaz("Promise: " + (r.message || r)); if (r instanceof Error) gonder("Promise: " + r.message); } });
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
