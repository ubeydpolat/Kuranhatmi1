/* Kitaplardaki resimler. Kitap verisine (veri/*.json) dokunmaz: işaretlerin ve renklerin yeri harf sırasına bağlıdır.
   Satır: [sayfa, dosya eki, en, boy, resim altı yazısından bir parça]. Resim, o parçanın geçtiği paragrafın üstüne konur;
   parça yazılmamışsa sayfanın ilk paragrafının üstüne. Dosya: resim/<kitap>-<ek>.webp. Osmanlıca nüsha (os<kitap>) aynı resimleri kullanır;
   onun sayfaları ayrı olduğu için yeri kitap verisinde durur (rs: { dosya eki: üstüne geleceği paragraf }). */
window.HPResim = (function () {
  "use strict";
  var RESIM = { tarihce: [
    [50, "50", 289, 453],
    [106, "106-1", 366, 211, "temelini attığı"],
    [106, "106-2", 366, 227, "Erek Dağı"],
    [112, "112", 273, 369],
    [116, "116", 274, 364, "Almanlar taraf"],
    [117, "117", 300, 473],
    [118, "118", 299, 473],
    [125, "125", 276, 392],
    [148, "148", 417, 333, "tren bileti"],
    [153, "153", 269, 372],
    [167, "167", 294, 389],
    [170, "170", 315, 472],
    [171, "171", 318, 474],
    [214, "214", 319, 471],
    [281, "281", 524, 326, "göz hapsi altında"],
    [321, "321", 373, 468],
    [322, "322", 375, 465],
    [454, "454", 330, 472, "penceresinin görünüşü"],
    [552, "552", 288, 464],
    [569, "569", 265, 459],
    [650, "650", 317, 468],
    [672, "672-1", 196, 205, "bahçe kısmından"],
    [672, "672-2", 197, 268, "önden görünüş"],
    [677, "677", 556, 348],
    [679, "679", 314, 462],
    [683, "683", 637, 344],
    [684, "684", 326, 457],
    [706, "706", 544, 459],
    [709, "709", 319, 450],
    [714, "714", 576, 407],
    [723, "723", 422, 458],
    [724, "724", 462, 461],
    [739, "739", 630, 279]
  ] };
  /* sayfa: .sayfa öğesi; metin: paragrafların Latin harfli yazısı; rs: Osmanlıca sayfadaki resimlerin yeri (ayrı sayfalı kitapta, resimsiz sayfada {}) */
  function koy(kod, no, sayfa, metin, rs) {
    var kitap = kod.replace(/^os/, ""), L = (RESIM[kitap] || []).filter(function (r) { return rs ? rs[r[1]] != null : r[0] === no; }); if (!L.length) return;
    var m = sayfa.querySelector(".metinD"), P = m.querySelectorAll("p[data-ix]");
    metin.forEach(function (t, i) { if (t.trim() === "@" && P[i]) P[i].classList.add("resimYer"); });   /* programdan kalan resim yeri işareti: yazıda durur, görünmez */
    L.forEach(function (r) {
      var i = rs ? rs[r[1]] : r[4] ? metin.findIndex(function (t) { return t.indexOf(r[4]) >= 0; }) : 0, d = document.createElement("div"), g = new Image();
      d.className = "resim"; g.alt = ""; g.loading = "lazy"; g.decoding = "async"; g.draggable = false; g.width = r[2]; g.height = r[3];
      g.style.setProperty("--en", r[2]); g.style.setProperty("--oran", r[2] / r[3]);
      g.src = "resim/" + kitap + "-" + r[1] + ".webp"; d.appendChild(g); m.insertBefore(d, i < 0 ? null : P[i]);
    });
  }
  return { koy: koy };
})();
