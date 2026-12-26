/* Kur'an: hafız sesiyle dinleme (DENEME; yalnız adreste hafiz=<ad> varsa çalışır, okuyucuya görünmez).
   Ses doğrudan Quran Foundation'ın adresinden çalınır; kopyası bizde tutulmaz (şartları: en çok 1 hafta, kaynak ve hafız adı yazılır).
   Her ayet ayrı kayıttır: çalan ayetin .ay parçası (data-v = sûre*1000 + âyet) renklenir. */
(function () {
  "use strict";
  var H = window.KO_HAFIZ || {}, ad = new URLSearchParams(location.search).get("hafiz"), h = H[ad];
  if (!h) return;
  var L = [], i = -1, a = new Audio(), sonra = new Audio(), cub, son = null;
  a.preload = sonra.preload = "auto";
  var uc = function (n) { return ("00" + n).slice(-3); };
  /* besmele satırı (…0.5) Fâtiha'nın ilk ayetinin kaydıyla okunur */
  var adres = function (v) { var s = Math.floor(v / 1000), y = v % 1000; return h.kok + (y === 0.5 ? "001001" : uc(s) + uc(y)) + ".mp3"; };
  var st = document.createElement("style");
  st.textContent = ".ay.hfz{background:rgba(201,162,74,.38);border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}.hk .ay.hfz{background:none}" +
    "#hfz{position:fixed;left:8px;right:8px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:31;display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:18px;background:#0f3d2e;color:#fff;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 3px 14px rgba(0,0,0,.35)}" +
    "#hfz button{flex:none;width:44px;height:44px;border:0;border-radius:50%;background:#c9a24a;color:#1d2a24;font-size:18px}#hfz small{display:block;font-weight:500;opacity:.85}#okKon{display:none!important}";
  function isaretle(v) {
    if (son !== null) document.querySelectorAll(".ay.hfz").forEach(function (e) { e.classList.remove("hfz"); });
    son = v; if (v === null) return;
    var E = document.querySelectorAll('.ay[data-v="' + v + '"]'); E.forEach(function (e) { e.classList.add("hfz"); });
    if (!E.length) return;
    var r = E[0].getBoundingClientRect();
    if (r.top < 130 || r.bottom > innerHeight - 90) scrollBy({ top: r.top - innerHeight * 0.3, behavior: "smooth" });
  }
  function yaz() {
    cub.querySelector("button").textContent = a.paused ? "▶" : "⏸";
    cub.querySelector("button").setAttribute("aria-label", a.paused ? "Dinle" : "Durdur");
  }
  function cal(n) {
    if (n >= L.length) { i = -1; isaretle(null); yaz(); return; }
    i = n; a.src = adres(L[i]); isaretle(L[i]); a.play().catch(function () { yaz(); });
    if (L[i + 1]) sonra.src = adres(L[i + 1]);   /* sıradaki ayet önceden iner: araya boşluk girmesin */
  }
  a.addEventListener("ended", function () { cal(i + 1); });
  a.addEventListener("play", yaz); a.addEventListener("pause", yaz);
  /* ekranın başındaki mushaf sayfasının ayetleri, besmele dahil */
  function topla() {
    var S = [].slice.call(document.querySelectorAll("#icerik .sayfa")), g = S.find(function (x) { return x.getBoundingClientRect().bottom > 200; });
    if (!g) return [];
    var p = g.dataset.p, V = [];
    (p ? S.filter(function (x) { return x.dataset.p === p; }) : [g]).forEach(function (x) {
      x.querySelectorAll(".ay[data-v]").forEach(function (e) { var v = +e.dataset.v; if (v % 1000 && !e.closest(".hk") && V.indexOf(v) < 0) V.push(v); });
    });
    return V;
  }
  addEventListener("DOMContentLoaded", function () {
    document.head.appendChild(st);
    cub = document.createElement("div"); cub.id = "hfz";
    cub.innerHTML = "<button type='button'></button><span></span>";
    cub.querySelector("span").innerHTML = "<small></small>"; cub.querySelector("span").prepend(h.ad); cub.querySelector("small").textContent = "Kaynak: " + (h.kaynak || "Quran Foundation (quran.com)");
    cub.querySelector("button").onclick = function () { if (i >= 0) { a.paused ? a.play() : a.pause(); return; } L = topla(); if (L.length) cal(0); };
    document.body.appendChild(cub); yaz();
  });
  window.koHafiz = { topla: topla, isaretle: isaretle };
})();
