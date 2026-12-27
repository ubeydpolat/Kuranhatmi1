/* Hatim Panoları – gün numaralarının yazıyla gösterilmesi (okuma ana ekranı ve okuma sayfası; yer açılınca çıkan pencere).
 * Gün numarası: 1970'ten beri gün. */
(function () {
  "use strict";
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var EK = ["ın", "ın", "ın", "ın", "ın", "ın", "un", "un", "ün", "in", "ın", "ın"];
  var D = function (n) { return new Date(n * 864e5); };
  /* "24 Aralık", "14–20 Aralık", "28 Aralık – 3 Ocak" */
  function yaz(s, e) {
    var a = D(s), b = D(e), A = AY[a.getUTCMonth()], B = AY[b.getUTCMonth()];
    return s === e ? a.getUTCDate() + " " + A : A === B ? a.getUTCDate() + "–" + b.getUTCDate() + " " + B : a.getUTCDate() + " " + A + " – " + b.getUTCDate() + " " + B;
  }
  /* günler → "27 ve 28 Aralık'ın", "31 Aralık ve 1 Ocak'ın" */
  function in_(G) {
    var Y = G.map(function (g, i) { var x = D(g), n = G[i + 1]; return x.getUTCDate() + (n != null && D(n).getUTCMonth() === x.getUTCMonth() ? "" : " " + AY[x.getUTCMonth()]); }), son = Y.pop();
    return (Y.length ? Y.join(", ") + " ve " : "") + son + "'" + EK[D(G[G.length - 1]).getUTCMonth()];
  }
  /* Önceden okunan ve sıradaki yer: L ve sira = { ad, s, e }; sira.ad boşsa yalnız günü yazılır. → { once: "27 ve 28 Aralık'ın yerlerini de okudunuz", sira: "Sırada 29 Aralık'ın yeri var." } */
  function ileri(L, sira) {
    var tek = L.every(function (x) { return x.s === x.e; }), y = function (x) { return x.ad + " (" + yaz(x.s, x.e) + ")"; };
    return {
      once: !L.length ? "" : tek ? in_(L.map(function (x) { return x.s; })) + (L.length > 1 ? " yerlerini" : " yerini") + " de okudunuz" : "Önceden okuduklarınız: " + L.map(y).join(", "),
      sira: !sira ? "" : "Sırada " + (sira.s === sira.e ? in_([sira.s]) + " yeri var" + (sira.ad ? ": " + sira.ad : "") : y(sira) + " var") + "."
    };
  }
  window.HPGun = { yaz: yaz, ileri: ileri };
})();
