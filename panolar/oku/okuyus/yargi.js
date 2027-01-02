/* Yeni dinleyici (Quran Lab): duyulan sesi yazıyla karşılaştıran hesap. ikinci.js ("Okuyuşu düzelt") ve kendi-sesim/deneme/ kullanır.
   Beklenen ses dizisinin olasılığı (CTC), tek yeri değiştirilmiş dizilerin olasılığıyla karşılaştırılır; değişmiş hâl ne kadar ağır basıyorsa puan o
   kadar yüksektir. Ölçüler modelin kendi ayarından (calibration) okunur, koda yazılmaz.
   Değişiklik tek yerde olduğundan bütün dizi yeniden hesaplanmaz: öncesi ileri, sonrası geri hesaptan alınır (uzun hesapla karşılaştırılıp aynı bulundu). */
(function (K) {
  "use strict";
  var E = -1e30;
  function top(a, b) { if (a < b) { var c = a; a = b; b = c; } return b < a - 40 ? a : a + Math.log1p(Math.exp(b - a)); }
  /* v: kare × n log olasılık → ses başına sütun; w: kelime çizgisi boşluğa katılır */
  function hazir(v, T, n, bos, w) {
    var S = []; for (var k = 0; k < n; k++) { var s = S[k] = new Float64Array(T); for (var t = 0; t < T; t++) s[t] = v[t * n + k]; }
    if (w != null) for (t = 0; t < T; t++) { S[bos][t] = top(S[bos][t], S[w][t]); S[w][t] = E; }
    return S;
  }
  /* bir önceki sütunlardan (U: ses, B: boşluk; 0. hücre başlamadan öncesi) bir ses ilerletir */
  function adim(S, T, bos, x, U0, B0, ayni) {
    var U = new Float64Array(T + 1), B = new Float64Array(T + 1), N = new Float64Array(T + 1), e = S[x], b = S[bos]; U[0] = B[0] = N[0] = E;
    for (var t = 1; t <= T; t++) { var g = B0[t - 1]; if (!ayni) g = top(g, U0[t - 1]); N[t] = e[t - 1] + g; U[t] = top(e[t - 1] + U[t - 1], N[t]); B[t] = b[t - 1] + top(B[t - 1], U[t - 1]); }
    return [U, B, N];
  }
  /* fb, fs: dizi ilk fb karenin herhangi birinde başlayabilir, son fs karenin herhangi birinde bitebilir; dışarıda kalan ses sayılmaz (komşu kelimeler). Bunun için sütunlar duzle() ile düzlenmiş olmalı */
  function kur(S, T, bos, P, fb, fs) {
    var L = P.length, F = [], G = [], U = new Float64Array(T + 1).fill(E), B = new Float64Array(T + 1), b = S[bos], k, t; B[0] = 0; fb = fb || 0; fs = fs || 0;
    for (t = 1; t <= T; t++) B[t] = t <= fb ? 0 : B[t - 1] + b[t - 1];
    F[0] = [U, B]; for (k = 0; k < L; k++) F[k + 1] = adim(S, T, bos, P[k], F[k][0], F[k][1], k > 0 && P[k] === P[k - 1]);
    for (k = L - 1; k >= 0; k--) {   /* G[k]: k. sesteyken / ondan sonraki boşluktayken kalan karelerin olasılığı */
      var R = new Float64Array(T + 1), Q = new Float64Array(T + 1), e = S[P[k]], s = k + 1 < L, y = s && S[P[k + 1]], d = s && P[k + 1] !== P[k]; if (s) R[T] = Q[T] = E;
      for (t = T - 1; t >= 0; t--) { var z = b[t] + Q[t + 1], i = s ? y[t] + G[k + 1][0][t + 1] : E; Q[t] = top(z, i); R[t] = top(e[t] + R[t + 1], z); if (d) R[t] = top(R[t], i); if (!s && t >= T - fs) Q[t] = R[t] = 0; }
      G[k] = [R, Q];
    }
    return { S: S, T: T, bos: bos, P: P, F: F, G: G, fs: fs, lp: son(F[L], T, fs) };
  }
  /* dizi son fs kareden önce bitmiş ya da son sese o karelerde girilmiş (N: sese giriş) */
  function son(c, T, fs) { var r = top(c[0][T - fs], c[1][T - fs]); if (c[2]) for (var t = T - fs + 1; t <= T; t++) r = top(r, c[2][t]); return r; }
  /* her karede en güçlü ses 0 olur: dizinin dışında bırakılan kare bedelsiz kalır */
  function duzle(S, T) { for (var t = 0; t < T; t++) { var m = E, k; for (k = 0; k < S.length; k++) m = Math.max(m, S[k][t]); for (k = 0; k < S.length; k++) S[k][t] -= m; } return S; }
  /* P'nin [i, j) arası q ile değişince dizinin olasılığı */
  function degis(H, i, j, q) {
    var P = H.P, T = H.T, c = H.F[i], o = i ? P[i - 1] : -1;
    for (var k = 0; k < q.length; k++) { c = adim(H.S, T, H.bos, q[k], c[0], c[1], q[k] === o); o = q[k]; }
    if (j >= P.length) return son(c, T, H.fs);
    var e = H.S[P[j]], R = H.G[j][0], a = P[j] === o, r = E;
    for (var t = 1; t <= T; t++) r = top(r, (a ? c[1][t - 1] : top(c[1][t - 1], c[0][t - 1])) + e[t - 1] + R[t]);
    return r;
  }
  /* Sesler: 0 boş, 1 kelime çizgisi, 2-29 harfler, 31-33 kısa a i u, 34-36 uzun a i u */
  var harf = function (x) { return x > 1 && x < 30; }, kisa = function (x) { return x > 30 && x < 34; }, uzun = function (x) { return x > 33 && x < 37; };
  /* P: çizgisiz dizi, W: her sesin kelimesi → [{ c: cins, i, j, q }] */
  function adaylar(P, W, hangi) {   /* hangi: yalnız bu kelimelere bakılır */
    var A = [], k, x; function ek(c, i, j, q) { A.push({ c: c, i: i, j: j, q: q }); }
    P.forEach(function (p, i) {
      var s = P[i + 1]; if (hangi && !hangi[W[i]]) return;
      if (harf(p)) {
        for (x = 2; x < 30; x++) if (x !== p) ek("cons_sub", i, i + 1, [x]);
        ek("cons_del", i, i + 1, []);
        if (!(kisa(s) || uzun(s))) for (x = 31; x < 34; x++) ek("vowel_ins", i + 1, i + 1, [x]);
      } else if (kisa(p)) { for (x = 31; x < 34; x++) if (x !== p) ek("vowel_sub", i, i + 1, [x]); ek("short_to_long", i, i + 1, [p + 3]); ek("vowel_del", i, i + 1, []); }
      else if (uzun(p)) { ek("long_to_short", i, i + 1, [p - 3]); for (x = 34; x < 37; x++) if (x !== p) ek("vowel_sub", i, i + 1, [x]); }
      if (i === P.length - 1 || W[i + 1] !== W[i]) {   /* kelime sonu: kelimenin atlanması, sonuna hece eklenmesi */
        for (k = i; k > 0 && W[k - 1] === W[i]; k--); if (k || i < P.length - 1) ek("kelime", k, i + 1, []);
        for (x = 2; x < 30; x++) for (var v = 31; v < 34; v++) ek("insertion", i + 1, i + 1, [x, v]);
      }
    });
    return A;
  }
  /* A, B: iki çıktının hazir() sütunları. agir(cins): ilk çıktının payı. Dönen: her yer ve cinste en ağır basan değişiklik, puanı 0'dan büyük olanlar */
  function yargila(A, B, T, P, W, agir, fb, fs, hangi) {
    var a = kur(A, T, 0, P, fb, fs), b = kur(B, T, 0, P, fb, fs), En = {};
    adaylar(P, W, hangi).forEach(function (x) {
      var g = agir(x.c), p = Math.max(-30, Math.min(30, g * (degis(a, x.i, x.j, x.q) - a.lp) + (1 - g) * (degis(b, x.i, x.j, x.q) - b.lp))), k = x.c + x.i;
      if (p > 0 && (!En[k] || p > En[k].p)) { x.p = p; x.w = W[Math.min(x.i, P.length - 1)]; if (x.c === "insertion" || x.c === "vowel_ins") x.w = W[x.i - 1]; En[k] = x; }
    });
    return { lp: a.lp, L: Object.keys(En).map(function (k) { return En[k]; }).sort(function (x, y) { return x.i - y.i || y.p - x.p; }) };
  }
  K.HPYargi = { hazir: hazir, duzle: duzle, kur: kur, degis: degis, adaylar: adaylar, yargila: yargila };
})(typeof self !== "undefined" ? self : module.exports);
