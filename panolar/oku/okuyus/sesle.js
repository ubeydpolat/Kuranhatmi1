/* Okuyuş kontrolü – yazıdan sese (30.12.2026, kullanıcı istedi: Hizbü'l-Kur'an, Cevşen ve Tesbihat da kontrol edilsin).
   Harekeli Arapça yazıyı dinleyicinin seslerine çevirir; Kur'an'da bu iş hazır listeden (<cüz>.json) yapılır, dualarda burada.
   HPSesle(yazı) → her Arapça kelime için bir ses dizisi (kelime sırası okuyus.js'teki HARF ile aynı); sonunda durulmuş sayılır.
   Biçim cüz dosyalarıyla aynıdır: ں ihfa, ۾ iklab, ڇ kalkale, "اا" iki hareke, "اااا" dört hareke uzatma; idgamda harf sonraki kelimeye katlanır.
   Ölçü: Kur'an'ın bütün ayetlerinde hazır listeyle karşılaştırılır (araç: okuyus-kontrolu/arac/sesle-olc.js). node'da da çalışır. */
(function (G) {
  "use strict";
  var HARF = /[\u0621-\u064a\u0671-\u06d3]/, UZ = { "َ": "ا", "ُ": "ۥ", "ِ": "ۦ" }, TEN = { "ً": "َ", "ٌ": "ُ", "ٍ": "ِ" };
  var AD = { "ا": "ءَلِف", "ل": "لَاااااام", "م": "مِۦۦۦۦۦۦم", "ص": "صَااااااد", "ر": "رَاا", "ك": "كَااااااف", "ه": "هَاا", "ي": "يَاا", "ع": "عَيييين", "ط": "طَاا", "س": "سِۦۦۦۦۦۦن", "ح": "حَاا", "ق": "قَااااااف", "ن": "نُۥۥۥۥۥۥن" };
  var kat = function (s, n) { return new Array(n + 1).join(s); };
  /* yazı → harfler: { c, h: hareke, s: şedde, u: uzun, m: med işareti, t: tenvin, k: sükûn, w: kelime } */
  function harfler(w, wi) {
    var L = [], x;
    w = w.replace(/\u0640(?=\u0654)/g, "ئ").replace(/ئ\u0654/g, "ئ").replace(/\u0622/g, "اٰ").replace(/[یى]/g, "ي").replace(/ی/g, "ي").replace(/ک/g, "ك").replace(/\u0671/g, "ا").replace(/([\u0627\u0648])\u0654/g, function (m, a) { return a === "ا" ? "أ" : "ؤ"; });
    for (var i = 0; i < w.length; i++) {
      var c = w[i];
      if (/[ء-غف-ي]/.test(c)) { L.push(x = { c: /[أإؤئ]/.test(c) ? "ء" : c, h: "", s: 0, u: 0, m: 0, t: 0, k: 0, w: wi }); continue; }
      if (!x) continue;
      if (UZ[c]) x.h = c; else if (TEN[c]) { x.h = TEN[c]; x.t = 1; } else if (c === "ّ") x.s = 1; else if (c === "ْ") x.k = 1;
      else if (c === "ٰ") { x.h = "َ"; x.u = 1; } else if (c === "ٖ") { x.h = "ِ"; x.u = 1; } else if (c === "ٗ") { x.h = "ُ"; x.u = 1; } else if (c === "ٓ") x.m = 1; else if (c === "\u08d1") x.z = 1;   /* okunmaz, uzatılmaz */ else if (c === "\u08d2") x.uz = 1;   /* uzatılır */
      else if (c === "\u0654" && x.c === "ي") x.c = "ء";
    }
    return L;
  }
  function sesle(yazi) {
    var W = yazi.split(/\s+/).filter(function (w) { return HARF.test(w); }), N = W.length, S = [], i, j;   /* S: { c, h, n uzunluk, k: kaç kere, w } */
    if (!N) return [];
    W.forEach(function (w, wi) {
      var L = harfler(w, wi), ilk = S.length;
      if (L.every(function (x) { return (!x.h || x.u && x.h === "َ") && !x.s && !x.k; }) && L.length < 6 && L.some(function (x) { return x.m; })) {   /* kesik harfler */
        [].forEach.call(L.map(function (x) { return AD[x.c] || ""; }).join("\n"), function (c) { if (c === "\n") return; var s = S[S.length - 1]; if (UZ[c]) s.h = c; else if ("اۥۦ".indexOf(c) >= 0) s.n++; else S.push({ c: c, h: "", n: 0, k: 1, w: wi, kes: 1 }); });
        return;
      }
      for (i = 0; i < L.length; i++) {
        var x = L[i], o = S.length > ilk ? S[S.length - 1] : null, y = L[i + 1];
        if (x.c === "ا") {
          if (x.h || x.k) { S.push({ c: "ء", h: x.h, n: x.u ? 2 : 0, k: 1, w: wi, m: x.m, t: x.t }); continue; }
          if (!i) { S.push({ c: "ء", h: "", n: 0, k: 1, w: wi, vasl: 1 }); continue; }
          if (y && !L[i - 1].m && /[وفبكلت]/.test(L[i - 1].c) && !L[i - 1].s && (i === 1 && (y.k || y.s) || y.c === "ل" && !y.h && L[i + 2])) continue;   /* ve'l-, bi'l-: vasl hemzesi */
          if (o && x.z) { o.n = 0; continue; }
          if (o && y && y.c === "ل" && !y.h && L[i - 1].c === "و" && !L[i - 1].h && L[i + 2]) { o.n = 0; continue; }   /* zü'l-fadl bitişik yazılmış */
          if (o && o.h === "َ" && !o.t) { if (!o.n) o.n = 2; if (x.m) o.m = 1; } continue;
        }
        if (x.z && !x.h) { if (o && x.c === "ا") o.n = 0; continue; }
        if (x.c === "و" && !x.h && !x.k && !x.s && o) { if (o.h === "ُ") { o.n = 2; o.m = o.m || x.m; } continue; }
        if (x.c === "ي" && !x.h && !x.k && !x.s && o) { if (o.h === "ِ" || o.h === "َ" && !o.t) { o.n = 2; o.m = o.m || x.m; } continue; }
        if (!x.h && !x.k && !x.s && y && y.s) continue;   /* okunmayan lâm ve idgamda yutulan harf */
        S.push({ c: x.c, h: x.h, n: x.u || x.uz ? 2 : 0, k: x.s ? 2 : 1, w: wi, m: x.m, t: x.t, z: x.z });
      }
    });
    /* zamir he'si iki harekeli arasında uzar */
    for (i = 1; i < S.length - 1; i++) { var a = S[i], b = S[i + 1], z = S[i - 1]; if (a.c === "ه" && a.w !== b.w && a.w === z.w && (a.h === "ُ" || a.h === "ِ") && !a.n && !a.z && !a.t && a.k < 2 && z.h && !z.n && b.h && b.k < 2 && !b.vasl) a.n = 2; }
    /* vasl: baştaysa hemzeyle okunur, ortadaysa düşer; öncesindeki uzun ses kısalır */
    for (i = 0; i < S.length; i++) if (S[i].vasl) {
      if (!i) { for (j = i + 1; j < S.length && !S[j].h; j++); S[i].h = S[i + 1] && S[i + 1].c === "ل" ? "َ" : S[j] && S[j].h === "ُ" ? "ُ" : "ِ"; continue; }
      var p = S[i - 1]; if (p.t) S.splice(i, 1, { c: "ن", h: "ِ", n: 0, k: 1, w: p.w }), p.t = 0; else { p.n = 0; S.splice(i--, 1); if (!p.h) p.h = "ِ"; }
    }
    /* tenvin nun olur */
    for (i = 0; i < S.length; i++) if (S[i].t) S.splice(i + 1, 0, { c: "ن", h: "", n: 0, k: 1, w: S[i].w, tn: 1 });
    /* sonda durulur */
    var s = S[S.length - 1]; if (s.tn) { S.pop(); s = S[S.length - 1]; if (s.h === "َ" && s.c !== "ة") s.n = 2; else s.h = ""; } else if (!s.n || s.c === "ه" && s.h !== "َ" && s.k < 2) { s.h = ""; s.n = 0; }
    if (s.c === "ة") { s.c = "ه"; s.h = ""; s.n = 0; } S.forEach(function (x) { if (x.c === "ة") x.c = "ت"; });
    var q = S[S.length - 2]; if (q && !s.h && s.k < 2 && !q.n && (s.c === "ي" && q.h === "ِ" || s.c === "و" && q.h === "ُ")) { S.pop(); s = q; s.n = 2; q = null; }
    if (!s.h && q && q.n) q.n = Math.max(q.n, s.k > 1 ? 6 : 4);
    if (!s.h && q && !q.h && /[وي]/.test(q.c) && S[S.length - 3] && S[S.length - 3].h === "َ") q.lin = 1;
    /* sesler yazılır */
    var O = W.map(function () { return ""; });
    for (i = 0; i < S.length; i++) {
      var x = S[i], y = S[i + 1], g = "", ay = y && y.w !== x.w;
      if (x.h || !y) g = kat(x.c, x.k > 1 && /[نم]/.test(x.c) ? 4 : x.k); else if (x.k > 1) g = kat(x.c, /[نم]/.test(x.c) ? 4 : 2);
      else if (x.c === "ن" && !(!ay && /[يونم]/.test(y.c) && y.c !== "ن" && y.c !== "م")) {
        if (y.c === "ب") g = "۾۾۾"; else if (/[تثجدذزسشصضطظفقك]/.test(y.c)) g = "ںںں";
        else if (/[لر]/.test(y.c)) { y.k = Math.max(2, y.k); }
        else if (/[نم]/.test(y.c)) { y.don = 1; g = ay ? y.c + y.c : ""; y.g = ay ? 2 : 4; } else if (/[وي]/.test(y.c)) { g = y.c + y.c; y.g = 1; } else g = "ن";
      } else if (x.c === "م" && y.c === "ب") g = "۾۾۾";
      else if (x.c === "م" && y.c === "م") { g = ay ? "مم" : ""; y.g = ay ? 2 : 4; }
      else if (x.c === y.c && !x.lin || /^(دت|تد|تط|ذظ|لر|قك|ثذ|بم|طت)$/.test(x.c + y.c)) { if (x.c + y.c === "بم") y.g = 4; else if (x.c + y.c === "طت") g = "ط"; else y.k = 2; }
      else g = x.c;
      if (x.g) g = kat(x.c, x.g) ;
      if (!x.h && g === x.c && /[قطبجد]/.test(x.c) && !(y && x.c === "ط" && y.c === "ت")) g += "ڇ"; else if (!x.h && !y && /[قطبجد]/.test(x.c)) g += "ڇ";
      if (x.lin) g = kat(x.c, 3);
      if (x.h) {
        g += x.h; var n = x.n;
        if (n) { if (y && y.k > 1 && !ay || y && !y.h && !ay && S[i + 2] && n < 4) n = x.n > 4 ? n : 6; else if (x.m || y && y.c === "ء" ) n = Math.max(n, 4); g += kat(UZ[x.h], n); }
      }
      O[x.w] += g;
    }
    return O;
  }
  G.HPSesle = sesle; if (typeof module !== "undefined") module.exports = sesle;
})(typeof self !== "undefined" ? self : this);
