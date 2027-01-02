/* Okuyuş kontrolü – çekirdek (2026-12-29): kişinin Kur'an okuyuşunu ayetin yazısıyla karşılaştırır. Ses telefondan çıkmaz.
   isci.js (arka plan) kullanır; node'da da denenebilir. Sıra:
     parcala(ses)      nefes aralarından parçalara ayırır (16 kHz, tek kanal)
     mel(parça)        Whisper'ın ses haritası (80 bant, 10 ms)
     coz(olasılık)     dinleyicinin duyduğu harfler: [harf, kare]
     karsilastir(...)  duyulanı ayetlerin beklenen sesleriyle (<cüz>.json, "kelime|kelime") hizalar, farkları seviyesiyle verir
   Seviye: 1 temel (kelime, hareke, harf) · 2 karışan harfler ve şedde · 3 uzatma · 4 tecvid (gunne, ihfa, iklab, izhar, kalkale).
   Dinleyici yanılabilir: her fark, sesin o yerinde "doğrusu okunmuş olabilir mi" diye bir daha tartılır (tart), kararsız kalan gösterilmez.
   Beklenen sesler tek başına durulan hâle göredir; ayet ortasında durma, ayetleri bitiştirme, geri dönüp tekrar okuma hata sayılmaz; dönüp okunan yerin yalnız son okunuşuna bakılır (geri). */
(function (G) {
  "use strict";
  var HZ = 16000, H = "ءبتثجحخدذرزسشصضطظعغفقكلمنهوياۦۥَُِ۪ـٲڇں۾ؙۜ", SUZ = [[1,[0.0248626]],[1,[0.0019908,0.0228718]],[2,[0.0039816,0.020881]],[3,[0.0059725,0.0188901]],[4,[0.0079633,0.0168993]],[5,[0.0099541,0.0149085]],[6,[0.0119449,0.0129177]],[7,[0.0139358,0.0109268]],[8,[0.0159266,0.008936]],[9,[0.0179174,0.0069452]],[10,[0.0199082,0.0049544]],[11,[0.021899,0.0029636]],[12,[0.0238899,0.0009727]],[13,[0.0258807]],[14,[0.0258353]],[14,[0.0010181,0.0238445]],[15,[0.0030089,0.0218537]],[16,[0.0049997,0.0198629]],[17,[0.0069906,0.017872]],[18,[0.0089814,0.0158812]],[19,[0.0109722,0.0138904]],[20,[0.012963,0.0118996]],[21,[0.0149538,0.0099088]],[22,[0.0169447,0.0079179]],[23,[0.0189355,0.0059271]],[24,[0.020874,0.0040404]],[25,[0.0221142,0.0033186]],[26,[0.0217367,0.003611]],[27,[0.0204977,0.0047622]],[28,[0.0184867,0.0065926]],[29,[0.015856,0.0089628]],[30,[0.0127388,0.0117513]],[31,[0.0092504,0.0148531]],[32,[0.0054908,0.0181775,0.0028155]],[33,[0.0015464,0.0163295,0.0074202]],[35,[0.0111811,0.0120189]],[36,[0.0060654,0.0165613,0.0043609]],[37,[0.0010298,0.0127705,0.0097072]],[39,[0.0069864,0.0148543,0.0043912]],[40,[0.001418,0.0114869,0.0100897,0.0004002]],[42,[0.0054111,0.0147356,0.0065182]],[44,[0.0082784,0.0122776,0.0039678]],[45,[0.0021878,0.0101845,0.0099819,0.0022865]],[47,[0.0038694,0.0112749,0.0084662,0.0013398]],[49,[0.0048203,0.0116783,0.0076087,0.0010091]],[51,[0.005157,0.0115079,0.0073018,0.0011902]],[53,[0.0049821,0.0108635,0.0074512,0.0017914]],[55,[0.0043859,0.0098325,0.007974,0.0027326]],[57,[0.0034475,0.0084913,0.0087977,0.0039438]],[59,[0.0022358,0.0069068,0.0098592,0.0053642,0.0008692]],[61,[0.000811,0.0051367,0.0094623,0.0069411,0.0027784]],[64,[0.0032312,0.007237,0.0086288,0.0047739,0.000919]],[66,[0.0012336,0.0049433,0.008653,0.0068185,0.0032486]],[69,[0.0026164,0.0060519,0.0088805,0.0055745,0.0022685]],[71,[0.0002864,0.0034678,0.0066492,0.0078715,0.0048099,0.0017483]],[74,[0.0009246,0.0038708,0.006817,0.0072833,0.0044481,0.0016129]],[77,[0.0011703,0.0038987,0.0066271,0.0070473,0.0044217,0.0017961]],[80,[0.0010893,0.003616,0.0061427,0.0071029,0.0046714,0.00224]],[83,[0.0007392,0.0030791,0.005419,0.0073972,0.0051455,0.0028937,0.000642]],[86,[0.0001707,0.0023376,0.0045045,0.0066713,0.0057985,0.0037132,0.001628]],[90,[0.0014345,0.0034412,0.0054479,0.0065911,0.00466,0.0027289,0.0007978]],[93,[0.0004075,0.0022658,0.0041242,0.0059825,0.0057008,0.0039125,0.0021242,0.0003359]],[97,[0.0010099,0.0027308,0.0044518,0.0061727,0.0051509,0.0034948,0.0018387,0.0001826]],[101,[0.0012944,0.0028881,0.0044818,0.0060755,0.0048867,0.003353,0.0018193,0.0002857]],[105,[0.0013131,0.002789,0.0042649,0.0057408,0.00486,0.0034397,0.0020194,0.0005992]],[109,[0.0011122,0.0024789,0.0038457,0.0052125,0.0050286,0.0037134,0.0023981,0.0010828]],[113,[0.0007318,0.0019975,0.0032632,0.0045289,0.0053557,0.0041377,0.0029196,0.0017016,0.0004836]],[117,[0.0002071,0.0013793,0.0025514,0.0037236,0.0048957,0.0046809,0.0035529,0.0024249,0.001297,0.000169]],[122,[0.0006545,0.00174,0.0028255,0.003911,0.0049964,0.004271,0.0032264,0.0021818,0.0011372,9.26e-05]],[127,[0.0008546,0.0018599,0.0028651,0.0038703,0.0048755,0.0040831,0.0031158,0.0021484,0.0011811,0.0002137]],[132,[0.0008483,0.0017792,0.0027102,0.0036411,0.004572,0.0040797,0.0031839,0.0022881,0.0013922,0.0004964]],[137,[0.0006716,0.0015337,0.0023958,0.0032579,0.00412,0.0042277,0.0033981,0.0025685,0.0017389,0.0009093,7.97e-05]],[142,[0.000356,0.0011543,0.0019527,0.002751,0.0035494,0.0043477,0.00373,0.0029617,0.0021934,0.0014252,0.0006569]],[148,[0.0006683,0.0014076,0.0021469,0.0028863,0.0036256,0.0041546,0.0034431,0.0027316,0.0020202,0.0013087,0.0005972]],[153,[9.93e-05,0.0007839,0.0014686,0.0021533,0.0028379,0.0035226,0.0039915,0.0033326,0.0026738,0.0020149,0.001356,0.0006972,3.83e-05]],[159,[0.0001018,0.0007359,0.0013699,0.0020039,0.002638,0.003272,0.0039061,0.0033683,0.0027581,0.0021479,0.0015378,0.0009276,0.0003175]],[166,[0.000553,0.0011402,0.0017274,0.0023145,0.0029017,0.0034889,0.0035233,0.0029583,0.0023932,0.0018282,0.0012632,0.0006981,0.0001331]],[172,[0.0002608,0.0008046,0.0013484,0.0018921,0.0024359,0.0029796,0.0035234,0.0032514,0.0027281,0.0022048,0.0016816,0.0011583,0.000635,0.0001117]],[179,[0.000385,0.0008885,0.0013921,0.0018957,0.0023992,0.0029028,0.0034063,0.0031328,0.0026482,0.0021636,0.001679,0.0011944,0.0007098,0.0002253]],[186,[0.0003667,0.0008331,0.0012994,0.0017657,0.0022321,0.0026984,0.0031647,0.0031413,0.0026926,0.0022438,0.001795,0.0013463,0.0008975,0.0004488]]];
  /* ---------- ses haritası ---------- */
  var cs = null, sn, pn;
  function mel(x) {
    var N = 400, A = 160, i, j, k; if (!cs) { cs = new Float32Array(N); sn = new Float32Array(N); pn = new Float32Array(N); for (i = 0; i < N; i++) { cs[i] = Math.cos(2 * Math.PI * i / N); sn[i] = Math.sin(2 * Math.PI * i / N); pn[i] = .5 - .5 * cs[i]; } }
    var n = Math.floor(x.length / A) & ~1, o = new Float32Array(80 * n), g = new Float32Array(N), P = new Float32Array(201), en = -1e9, E = new Float32Array(200), T = new Float32Array(200);
    for (var t = 0; t < n; t++) {
      for (i = 0; i < N; i++) { j = t * A - 200 + i; if (j < 0) j = -j; if (j >= x.length) j = 2 * x.length - 2 - j; g[i] = (x[j] || 0) * pn[i]; }
      for (i = 0; i < 200; i++) { E[i] = g[i] + g[i + 200]; T[i] = g[i] - g[i + 200]; }   /* çift ve tek tonlar ayrı: iş yarıya iner */
      for (k = 0; k <= 200; k++) { var a = 0, b = 0, q = 0, K = k & 1 ? T : E; for (i = 0; i < 200; i++) { a += K[i] * cs[q]; b += K[i] * sn[q]; q += k; if (q >= N) q -= N; } P[k] = a * a + b * b; }
      for (i = 0; i < 80; i++) { var f = SUZ[i], s = 0; for (j = 0; j < f[1].length; j++) s += f[1][j] * P[f[0] + j]; s = Math.log10(Math.max(s, 1e-10)); if (s > en) en = s; o[i * n + t] = s; }
    }
    for (i = 0; i < o.length; i++) o[i] = (Math.max(o[i], en - 8) + 4) / 4;
    return { v: o, n: n };
  }
  /* ---------- nefes araları ----------  (en düşük ölçü sesin kendi düzeyine göre: telefon sesi yükseltmediği için kısık okuyuşun çoğu sessizlik sanılıyordu, 30.12.2026) */
  function parcala(x) {
    var A = 160, n = Math.floor(x.length / A), e = new Float32Array(n), i, j;
    for (i = 0; i < n; i++) { var s = 0; for (j = 0; j < A; j++) { var v = x[i * A + j]; s += v * v; } e[i] = Math.sqrt(s / A); }
    var L = Float32Array.from(e).sort(), es = Math.max(.0002, Math.min(.0015, L[Math.floor(n * .9)] * .06), Math.min(L[Math.floor(n * .9)] * .09, L[Math.floor(n * .05)] * 3 + L[Math.floor(n * .9)] * .03)), o = [], b = -1, son = -1;
    for (i = 0; i < n; i++) if (e[i] > es) { if (b < 0) b = i; else if (i - son > 30) { o.push([b, son]); b = i; } son = i; }
    if (b >= 0) o.push([b, son]);
    o = o.filter(function (p) { return p[1] - p[0] > 18; });
    /* 24 saniyeden uzun parça en sessiz yerinden bölünür; orası durak sayılmaz */
    for (i = 0; i < o.length; i++) if (o[i][1] - o[i][0] > 2400) { var en = 9, y = 0; for (j = o[i][0] + 800; j < Math.min(o[i][1] - 300, o[i][0] + 2200); j++) if (e[j] < en) { en = e[j]; y = j; } o.splice(i, 1, [o[i][0], y, 1], [y, o[i][1], o[i][2]]); }
    return o.map(function (p) { return { a: Math.max(0, (p[0] - 12) * A), b: Math.min(x.length, (p[1] + 14) * A), bitisik: !!p[2] }; });
  }
  function hazirla(x, p) {   /* düzeyi eşitle, iki ucuna 0,4 sn sessizlik */
    var y = x.subarray(p.a, p.b), t = 0, i, o = new Float32Array(y.length + 12800); for (i = 0; i < y.length; i++) t = Math.max(t, Math.abs(y[i]));
    for (i = 0; i < y.length; i++) o[i + 6400] = y[i] * .8 / (t || 1); return o;
  }
  /* 10 ms'lik ses düzeyi: durak işaretinde gerçekten durulmuş mu, buradan anlaşılır */
  function duzey(x, p) { var n = Math.floor((p.b - p.a) / 160), e = new Float32Array(n); for (var i = 0; i < n; i++) { var s = 0; for (var j = 0; j < 160; j++) { var v = x[p.a + i * 160 + j]; s += v * v; } e[i] = Math.sqrt(s / 160); } return e; }
  /* iki ses arasında en az 70 ms susulmuş mu (düzey bilinmiyorsa susulmuş sayılır) */
  function sustu(p, t0, t1) {
    if (!p.e) return true; var a = Math.max(0, t0 * 2 - 40), b = Math.min(p.e.length, t1 * 2 - 36), en = 0, i, n = 0; for (i = Math.max(0, a - 15); i < Math.min(p.e.length, b + 15); i++) en = Math.max(en, p.e[i]);
    for (i = a; i < b; i++) { n = p.e[i] < en * .15 ? n + 1 : 0; if (n >= 7) return true; } return false;
  }
  function coz(lp, T) {
    var o = [], p = 0; for (var t = 0; t < T; t++) { var k = 0; for (var i = 1; i < 43; i++) if (lp[t * 43 + i] > lp[t * 43 + k]) k = i; if (k && k !== p) o.push([H[k - 1], t]); p = k; }
    return o;
  }
  /* ---------- sesler: ünlü { h: hareke, n: uzunluk } · ünsüz { h: harf, n: kaç kere, g: "ں" ihfa / "۾" iklab, q: kalkale } ---------- */
  var UZ = { "َ": "ا", "ُ": "ۥ", "ِ": "ۦ" };
  function birim(L) {   /* L: [harf, yer] */
    var o = [];
    L.forEach(function (x, i) {
      var c = x[0], s = o[o.length - 1];
      if (c === "ڇ") { if (s) { s.q = 1; s.s = i + 1; } return; }
      if ("۪ـٲؙۜ".indexOf(c) >= 0) return;
      if (UZ[c]) { o.push({ u: 1, h: c, n: 0, i: i, s: i + 1, w: x[1], w1: x[1] }); return; }
      if ("اۥۦ".indexOf(c) >= 0) { var h = c === "ا" ? "َ" : c === "ۥ" ? "ُ" : "ِ"; if (s && s.u && s.h === h) { s.n++; s.s = i + 1; } else o.push({ u: 1, h: h, n: 1, i: i, s: i + 1, w: x[1], w1: x[1] }); return; }
      var g = c === "ں" || c === "۾" ? c : "", b = g === "ں" ? "ن" : g ? "م" : c;
      if (s && !s.u && s.h === b && (s.g || "") === g) { s.n++; s.s = i + 1; s.w1 = x[1]; if (x[2] > s.zz) s.zz = x[2]; } else { s = { h: b, g: g, n: 1, i: i, s: i + 1, w: x[1], w1: x[1] }; if (x[2] != null) s.zz = x[2]; o.push(s); }   /* zz: zel ze'ye ne kadar benziyor (zel.js) */
    });
    return o;
  }
  var YAK = {}; "سص تط دض زظ ذظ ذز ثس هح كق ءع حخ ثت ذد ضظ غق سز".split(" ").forEach(function (p) { YAK[p] = YAK[p[1] + p[0]] = 1; });
  var KLK = { "دت": 1, "طت": 1, "قك": 1, "بف": 1, "جش": 1, "جت": 1 };   /* kalkale harfi ve sıçratılmayınca duyulan sert eşi */
  var BNZ = {}, bnz = 0; "ضت دت ضز طد قخ".split(" ").forEach(function (p) { BNZ[p] = BNZ[p[1] + p[0]] = 1; });
  function bedel(a, b) { if (!a.u !== !b.u) return 9; if (a.h === b.h) return a.u && Math.abs((a.n > 1) - (b.n > 1)) ? .2 : 0; return a.u ? .8 : YAK[a.h + b.h] || bnz && BNZ[a.h + b.h] ? .7 : 1.1; }
  /* yerel hizalama: R'nin başı ve sonu serbest */
  /* iki sözün sessiz harfleri sırasıyla ne kadar ortak (0-1); yakın mahreçli harf aynı sayılır. Aynı kelimenin bozuk duyulanı ile başka kelimeyi ayırır */
  function benzer(a, b, ic) {   /* ic: a, b'nin içinde geçiyor mu */
    var t = function (s) { return s.replace(/[َُِۥۦاںڇ۾]/g, "").replace(/(.)\1+/g, "$1"); }, o = [], i, j, q, e; a = t(a); b = t(b); if (!a || !b) return 0;
    for (i = 0; i < a.length; i++) { q = 0; for (j = 0; j < b.length; j++) { e = o[j] || 0; o[j] = a[i] === b[j] || YAK[a[i] + b[j]] ? q + 1 : Math.max(e, o[j - 1] || 0); q = e; } }
    return o[b.length - 1] / (ic ? a.length : Math.max(a.length, b.length));
  }
  /* bedel()'in hazır tablosu: uzun okuyuşta aynı harf çiftleri milyonlarca kez soruluyor (02.01.2027). Sonuç birebir aynıdır → { r, d: harflerin numaraları, t: bedeller, k: tablonun eni } */
  function bedelT(R, D) {
    var N = {}, S = [], no = function (b) { var q = (b.u ? "u" : "s") + (b.n > 1 ? 2 : 1) + b.h; if (N[q] == null) { N[q] = S.length; S.push(b); } return N[q]; }, r = Int32Array.from(R, no), d = Int32Array.from(D, no), k = S.length, t = new Float64Array(k * k);
    for (var i = 0; i < k; i++) for (var j = 0; j < k; j++) t[i * k + j] = bedel(S[i], S[j]); return { r: r, d: d, t: t, k: k };
  }
  function hizala(R, D) {
    var T = bedelT(R, D), Tt = T.t, Td = T.d;
    var n = R.length, m = D.length, W = m + 1, yol = new Uint8Array((n + 1) * W), o = new Float32Array(W), y = new Float32Array(W), en = 1e9, ei = 0, i, j;
    for (j = 1; j <= m; j++) { o[j] = j * .9; yol[j] = 2; }
    if (o[m] < en) { en = o[m]; ei = 0; }
    for (i = 1; i <= n; i++) {
      y[0] = 0; yol[i * W] = 3; var Tr = T.r[i - 1] * T.k;
      for (j = 1; j <= m; j++) { var a = o[j - 1] + Tt[Tr + Td[j - 1]], b = o[j] + .85, c = y[j - 1] + .9; if (a <= b && a <= c) { y[j] = a; yol[i * W + j] = 0; } else if (b <= c) { y[j] = b; yol[i * W + j] = 1; } else { y[j] = c; yol[i * W + j] = 2; } }
      if (y[m] < en) { en = y[m]; ei = i; } var g = o; o = y; y = g;
    }
    var L = []; i = ei; j = m;
    while (j > 0 || i > 0) { var k = yol[i * W + j]; if (k === 3) break; if (k === 0) { i--; j--; L.push([i, j]); } else if (k === 1) { i--; L.push([i, -1]); } else { j--; L.push([-1, j]); } }
    return { ucret: en, L: L.reverse() };
  }
  /* harfin yerine ona benzeyen bir harf duyulunca o harf yanındakine yapışıyordu: "ba'duhüm"de dad te duyulmuş, "Dad eksik" çıkmış; "yehdî"de dal te duyulmuş, "Te fazla" çıkmıştı (kullanıcı bildirdi, 02.01.2027).
     Yalnız böyle yerlerde (duyulmamış bir harf ile ona benzeyen, yerini bulamamış bir harf yan yana) yakın harfler eşleştirilerek yeniden hizalanır; sözün kalanı aynı kalır */
  function esle(R, D, z) {
    bnz = 1; var y = hizala(R, D).L, O = [], K = {}, i = 0, j = 0, a, b; bnz = 0;
    y.forEach(function (x, k) { if (x[0] >= 0 && x[1] >= 0) K[x[0] + "," + x[1]] = k + 1; });
    for (a = 0; a <= z.length; a++) {
      b = a < z.length ? z[a][0] >= 0 && z[a][1] >= 0 && K[z[a].join()] : y.length + 1; if (!b) continue;
      var P = z.slice(i, a), Q = y.slice(j, b - 1);
      O = O.concat(P.length && P.length < 11 && P.some(function (p) { return p[0] >= 0 && p[1] < 0 && !R[p[0]].u && P.some(function (q) {
        var d = q[1] >= 0 ? D[q[1]] : null, r = q[0] >= 0 ? R[q[0]] : null; return d && !d.u && (YAK[R[p[0]].h + d.h] || BNZ[R[p[0]].h + d.h]) && !(r && (r.h === d.h || YAK[r.h + d.h])); }); }) ? Q : P);
      if (a < z.length) O.push(z[a]); i = a + 1; j = b;
    }
    return O;
  }
  /* dönüp yeniden okunan yer (2026-12-30, kullanıcı istedi: "hatasını dönüp düzeltince hata sayılmasın"): hizalama geriye de atlayabilir;
     aynı yer kaç kere okunduysa yalnız son okunuşu kalır, öncekiler hiç okunmamış gibi çıkarılır. Dönüş yoksa null.
     Düzeltme sayılması için bırakılan okuyuş yerine gelene benzemeli (en az yarısı aynı ses); yoksa fazladan sözdür, uyarısı durur. Yeniden okunan da ayete iyice uymalı: karışık okunmuş bir yer dönüş sanılıp yanlışı gizlemesin. */
  function geri(R, D, PR) {
    var n = R.length, m = D.length, W = n + 1, i, j, J = new Float32Array(m + 1), bas = R.map(function (r, i) { return !i || R[i - 1].w1 !== r.w1 ? 0 : .4; });
    for (j = 1; j < m; j++) { var a = D[j - 1], b = D[j]; J[j] = a.p !== b.p ? .6 : sustu(PR[a.p], PR[a.p].d[a.s - 1][1], PR[b.p].d[b.i][1]) ? 1 : 4; } J[0] = J[m] = 1e9;
    var duz = null, T = bedelT(D, R), Tt = T.t, Ti = T.d;
    for (var tur = 0; tur < 12; tur++) {
      /* yol: 0-1. bit A katı (0 eşle, 1 ayetten atla, 2 fazla ses, 3 baş) · 2-3. bit B katı (0 A'dan, 1 ayetten atla, 2 geri dön) · 4. bit: dönüşün çıktığı yer burası */
      var yol = new Uint8Array((m + 1) * W).fill(3), B = new Float32Array(W), A = new Float32Array(W), Y = new Float32Array(W);
      for (j = 1; j <= m; j++) {
        A[0] = B[0] + .9; yol[j * W] = 2; var Tr = T.r[j - 1] * T.k;
        for (i = 1; i <= n; i++) { var x = B[i - 1] + Tt[Tr + Ti[i - 1]], y = A[i - 1] + .85, f = B[i] + .9; if (x <= y && x <= f) { A[i] = x; yol[j * W + i] = 0; } else if (y <= f) { A[i] = y; yol[j * W + i] = 1; } else { A[i] = f; yol[j * W + i] = 2; } }
        var S = 1e9; for (i = n; i >= 0; i--) { Y[i] = A[i]; var g = S + J[j] + (bas[i] || 0); if (g < A[i]) { Y[i] = g; yol[j * W + i] |= 8; } if (A[i] <= S) { S = A[i]; yol[j * W + i] |= 16; } }
        for (i = 1; i <= n; i++) if (Y[i - 1] + .85 < Y[i]) { Y[i] = Y[i - 1] + .85; yol[j * W + i] = yol[j * W + i] & 19 | 4; }
        var q = B; B = Y; Y = q;
      }
      var ei = 0; for (i = 1; i <= n; i++) if (B[i] < B[ei]) ei = i;
      /* geriye doğru iz: P = okuyuş parçaları, her biri [ayet sırası ya da -1, ses sırası] */
      var P = [[]], don = [], kat = 1, atl = 0; i = ei; j = m;
      while (j > 0) {
        var k = yol[j * W + i];
        if (kat) { var v = k >> 2 & 3; if (v === 1) { i--; if (++atl === 3) P.push([]); continue; } if (v === 2) { don.push(j); P.push([]); atl = 0; for (i++; !(yol[j * W + i] & 16); i++); } kat = 0; continue; }
        k &= 3; if (k === 1) { i--; if (++atl === 3) P.push([]); continue; }
        j--; if (k === 0) { i--; atl = 0; P[P.length - 1].push([i, j]); } else P[P.length - 1].push([-1, j]); kat = 1;
      }
      if (!don.length) return null;
      /* sondan başa: sonraki okuyuşun kapladığı yer öncekinden düşer */
      var dolu = new Uint8Array(n + 1), kal = [], at = [], yeni = {}, uzak = -1;
      /* dönüşten sonra okunan, dönülen yere düz hizalamadakinden ne kadar çok uyuyor */
      var ayni = function (r, j) { if (r < 0) return 0; var c = bedel(R[r], D[j]); return c < .3 ? 1 : c < .75 ? .5 : 0; }, fazlasi = function (d) {
        var d1 = don.reduce(function (a, q) { return q > d && q < a ? q : a; }, m), t = 0; duz = duz || hizala(R, D).L;
        P.forEach(function (p) { p.forEach(function (x) { if (x[1] >= d && x[1] < d1) t += ayni(x[0], x[1]); }); }); duz.forEach(function (x) { if (x[0] >= 0 && x[1] >= d && x[1] < d1) t -= ayni(x[0], x[1]); }); return t;
      };
      /* düz okumada dönüş yerinde kelime, sonrasında da harf atlanmış görünüyorsa o harfler de dönüşü gösterir: "kâlû rabbunâ"dan "innâ ileyküm murselûn"a (36:14) dönen, 36:16'da "ya'lemu"yu ve "le-murselûn"un lâmını atlamış sayılıyordu (kullanıcı bildirdi, 02.01.2027) */
      var eksik = function (d) {
        var d1 = don.reduce(function (a, q) { return q > d && q < a ? q : a; }, m), ic = function (L) { var o = -1, t = 0, at = 0; L.forEach(function (x) { if (x[0] < 0 || x[1] < 0) return; if (x[1] >= d && x[1] < d1 && o >= 0) { var g = x[0] - o - 1; if (g > 2) at = 1; else if (g > 0) t += g; } o = x[0]; }); return [at, t]; };
        duz = duz || hizala(R, D).L; var a = ic(duz), b = 0; P.forEach(function (p) { b += ic(p.slice().sort(function (x, y) { return x[1] - y[1]; }))[1]; }); return a[0] ? a[1] - b : 0;
      };
      /* dönüş daha yeni başladıysa bırakılan yerin sonu henüz yeniden okunmamıştır: düzgün ve uzunca okunmuş bir yerden yakına dönülüyorsa dönüştür. Yoksa "vallâhu yesmeu"ya dönen, ilerideki "innallâhe semî'un"a geçmiş sayılıyordu (58:1, kullanıcı bildirdi, 02.01.2027) */
      var surer = function (p) {
        var q = p.filter(function (x) { return x[0] >= 0 && bedel(R[x[0]], D[x[1]]) < .3; }).length, son = p[p.length - 1], d = son[1] + 1, e = null;
        P.forEach(function (t) { t.forEach(function (x) { if (x[0] >= 0 && x[1] >= d && (!e || x[1] < e[1])) e = x; }); });
        return q >= 10 && q >= p.length * .9 && e && son[0] > e[0] && son[0] - e[0] < 240 && fazlasi(d) + eksik(d) >= 2;
      };
      P.forEach(function (p) {
        p.reverse(); var lo = n, hi = -1, son = -1; p.forEach(function (x) { if (x[0] >= 0) { lo = Math.min(lo, x[0]); hi = Math.max(hi, x[0]); } });
        /* dönüşten önce okunan, sonra yeniden okunmadıysa bu dönüş değildir: kelime atlayanın ilk sözü ilerideki benzerine bağlanmış (01.01.2027) */
        if (p.length && don.indexOf(p[p.length - 1][1] + 1) >= 0) { if (hi >= 0 && !p.slice(-6).some(function (x) { return x[0] >= 0 && dolu[x[0]]; }) && !surer(p)) uzak = p[p.length - 1][1] + 1; }
        p.forEach(function (x) { var r = x[0] >= 0 ? son = x[0] : son >= 0 ? son : hi >= 0 ? lo : -1; if (r >= 0 && dolu[r]) at.push([x[0], x[1]]); else kal.push([r, x[1]]); });
        for (var c = lo; c <= hi; c++) dolu[c] = 1;
      });
      if (uzak > 0) { J[uzak] = 1e9; continue; }
      var kotu = false, esi = new Int32Array(m).fill(-1);
      P.forEach(function (p) { p.forEach(function (x) { esi[x[1]] = x[0]; }); });
      don.sort(function (a, b) { return a - b; }).forEach(function (d, k) { var s = Math.min(don[k + 1] || m, d + 14), t = 0, c; for (c = d; c < s; c++) t += ayni(esi[c], c); if (t < (s - d) * (s - d < 7 ? .85 : .7)) { J[d] = 1e9; kotu = true; } });
      if (kotu) continue;
      /* bırakılan her kesintisiz okuyuş yerine gelene benziyor mu */
      at.sort(function (a, b) { return a[1] - b[1]; });
      for (var s = 0; s < at.length;) {
        var e = s, es = 0; do { es += ayni(at[e][0], at[e][1]); e++; } while (e < at.length && at[e][1] === at[e - 1][1] + 1 && don.indexOf(at[e][1]) < 0);
        if (es < (e - s) * .5) { var u = don.filter(function (d) { return d > at[s][1]; }).pop(); if (u) { J[u] = 1e9; kotu = true; } } s = e;
      }
      if (kotu) continue;
      /* dönüş, düz hizalamada okunmuş görünen bir yeri okunmamış bırakmamalı ("lem yelid ve lem yûled" gibi benzer sözler dönüş sanılmasın) */
      /* ama yalnız gerçekten okunmuşsa: bırakılan okuyuşun sesleri düz hizalamada önceki ayetin orasına burasına gevşekçe dağılıyor, ayetin başında geri dönenin dönüşü bu yüzden sayılmıyordu (01.01.2027) */
      var bos = [], yp = null, yok = function () { if (yp && yp.L.length > 5 && yp.u >= .7 * Math.max(yp.r1 - yp.r0 + 1, yp.L[yp.L.length - 1] - yp.L[0] + 1)) bos = bos.concat(yp.L); yp = null; }; duz = duz || hizala(R, D).L;
      duz.forEach(function (x) { if (x[0] < 0 || x[1] < 0) return; if (dolu[x[0]]) return yok(); if (!yp || x[0] - yp.r1 > 3) { yok(); yp = { L: [], u: 0, r0: x[0] }; } yp.L.push(x[1]); yp.r1 = x[0]; yp.u += ayni(x[0], x[1]); }); yok();
      /* dönülen yere açıkça daha çok uyuyorsa ilerideki benzeri esas alınmaz ("leallehum ya'rifûnehâ", ilerideki "leallehum yerciûn" değil, 12:62) */
      if (bos.length) { var o0 = bos[bos.length >> 1], d0 = don.reduce(function (a, d) { return Math.abs(d - o0) < Math.abs(a - o0) ? d : a; }); if (o0 >= d0 && fazlasi(d0) >= 2) bos = []; }
      if (bos.length) { var o1 = bos[bos.length >> 1]; J[don.reduce(function (a, d) { return Math.abs(d - o1) < Math.abs(a - o1) ? d : a; })] = 1e9; continue; }
      /* kalanlar ayet sırasına dizilir; sesi bitişik olmayan yerde nefes alınmış sayılır */
      kal.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); var PY = [], DY = [];
      /* "lehum meselen" yerine "lehumâ meselen" (kullanıcı bildirdi, 02.01.2027): mimi hareke ayırınca "ma-meselen" diye kelimeye yeniden başlanmış sanılıyordu. Yeniden başlayan önceki kelimenin mimini de okumuş olurdu: tutulmuş ya da iki mim duyulur. Kısa mim ve hareke (ya da iki mim ve uzun hareke): önceki kelimenin sonuna hareke verilmiştir */
      var cezimsiz = function (o, j) {
        if (j !== o + 3) return; var q = D[o + 1], h = D[o + 2], b = D[j]; if (q.u) { q = h; h = b; b = D[j + 1]; }   /* "lehumu meselen": bırakılan "u m", tutulan ikinci "u" */
        if (b && !q.u && h.u && q.h === b.h && /[نم]/.test(q.h) && q.n < (h.n > 1 ? 3 : 2) && D[o].p === b.p && q.p === b.p && !D[o].sonu && !q.ilk && !h.sonu && !b.ilk) b.cz = h;
      };
      kal.forEach(function (x, k) { var b = D[x[1]], o = k && D[kal[k - 1][1]], kop = k && x[1] !== kal[k - 1][1] + 1; if (kop) { cezimsiz(kal[k - 1][1], x[1]); o.sonu = true; b.ilk = true; o.dk = b.dk = 1; } if (!k || kop || yeni.p !== b.p) { PY.push(PR[b.p]); yeni.p = b.p; } DY.push([b, PY.length - 1]); });
      return { D: DY.map(function (x) { x[0].p = x[1]; return x[0]; }), PR: PY };
    }
    return null;
  }
  /* sesin bu yerinde bu harfler okunmuş olabilir mi (CTC) */
  function puan(lp, a, b, s) {
    var n = s.length * 2 + 1, o = new Float64Array(n).fill(-1e9), y, t, i, top = function (p, q) { return p < q ? q + Math.log1p(Math.exp(p - q)) : p + Math.log1p(Math.exp(q - p)); };
    for (t = a; t < b; t++) {
      y = new Float64Array(n).fill(-1e9);
      for (i = 0; i < n; i++) {
        var v = t === a ? (i < 2 ? 0 : -1e9) : o[i]; if (t > a) { if (i) v = top(v, o[i - 1]); if (i > 1 && i & 1 && s[i >> 1] !== s[(i >> 1) - 1]) v = top(v, o[i - 2]); }
        y[i] = v + lp[t * 43 + (i & 1 ? s[i >> 1] : 0)];
      }
      o = y;
    }
    return n > 1 ? top(o[n - 1], o[n - 2]) : o[0];
  }
  var kod = function (t) { return [].map.call(t, function (c) { return H.indexOf(c) + 1; }); };
  /* parça p'de duyulan [i, s) harfleri yerine "dogru" konsa puan ne kadar düşer; küçükse kararsız */
  function tart(p, i, s, dogru) {
    var D = p.d, a = Math.max(0, i - 4), b = Math.min(D.length, s + 4), t0 = a ? D[a][1] - 1 : 0, t1 = b < D.length ? D[b][1] : p.T, on = D.slice(a, i).map(function (x) { return x[0]; }).join(""), ar = D.slice(s, b).map(function (x) { return x[0]; }).join("");
    var du = D.slice(i, s).map(function (x) { return x[0]; }).join("");
    return puan(p.lp, Math.max(0, t0), t1, kod(on + du + ar)) - puan(p.lp, Math.max(0, t0), t1, kod(on + dogru + ar));
  }
  /* hata cinsine göre en az puan farkı: dinleyenlerin "doğru" dediği gönüllü okuyuşlarda (RetaSy) çıkan boş uyarılara göre ayarlandı */
  var ESIK = { harf: 9, harf2: 8, "harf-": 9, "harf+": 9, hareke: 6, "hareke-": 16, "hareke+": 12, kisa: 8, uzun: 8, med: 8, sedde: 8, "sedde+": 10, gunne: 8, ihfa: 8, iklab: 8, idgam: 8, kalkale: 6, izhar: 3 };
  function esik(sv, tur, a, b, son) {
    var c = tur === "harf" ? CIFT[a.charAt(0) + b.charAt(0)] : tur === "harf+" && b === "ء" ? 18 : tur === "harf+" && !son && /^[نم]$/.test(b) ? 5.5 : tur === "harf-" && (a === "ه" || a === "و") ? 20 : tur === "hareke+" && son ? 5 : /^i(hfa|klab)$/.test(tur) && !b ? 18 : tur === "hareke" && son && a.charAt(0) === "ِ" && b.charAt(0) === "َ" ? 16 : null;   /* son: "küm", "hüm" sonundaki sakin mime hareke verilmiş; doğru okuyuşlarda hiç çıkmadı · fazladan nun ya da mim: yanında başka nun, mim yoksa (son) düşük ölçü yeter, doğru okuyuşlarda çıkmadı · hiç duyulmayan nun: iyi gizlenmiş ihfa da böyle duyulur, yalnız kesinse uyarılır · ayn'ın yanındaki esre üstüne kaçar ("ferci'i") */
    return c != null ? c : ESIK[tur === "harf" && sv === 2 ? "harf2" : tur] || 8;
  }
  /* dal'ı te, vav'ı be duyması dinleyicinin sık yanılması; ha'yı hı ya da he duyması ise 160 doğru ha'da hiç çıkmadı */
  var CIFT = { "دت": 20, "وب": 99, "ضت": 14, "ضف": 20, "يج": 18, "يد": 16, "ثت": 14, "خح": 2, "حخ": 0, "حه": 4, "ءع": 5, "كق": 5, "قك": 5, "مب": 20, "وم": 20, "وف": 99, "ول": 20, "وذ": 20, "رج": 18, "ثف": 99, "فث": 99, "صس": 6.5 };   /* و: dinleyici Türk ağzındaki vavı ("v") fe, be, bazen lâm ya da zel gibi duyuyor; hoca kaydında beş ayette altı yerde (31.12.2026). Vavı fe okuyan yoktur, uyarı yazılmaz. ثف: peltek se ile fe telefon mikrofonunda ayrılmıyor, kullanıcının doğru "es-semerâti"si üç okuyuşun ikisinde fe duyuldu (2:22, ekran kaydı, 01.01.2027); se yerine sin yine yakalanır. صس: sin gibi okunan sad kaçmıştı ("el-masîr" 6,6); doğru okunan 38 sadın biri 6,5 ile 9 arasında (31.12.2026); ثف: peltek se fe gibi duyuluyor ("selâsetin", 31.12.2026) */   /* ضف, يج, يد: "mağdûb"un dadı fe, "seyyidinâ"nın yesi cim, "yevm"in yesi dal gibi duyuldu; böyle okuyan yoktur (kullanıcı işaretledi, 01.01.2027) */   /* رج: uzatmadan sonraki ra cim gibi duyuluyor ("yusâriûn", kullanıcı işaretledi, 31.12.2026) */
  /* ha ile hı: dinleyici "ha" dese bile hı'ya bu kadar yakınsa uyarılır. İki dinleyişin ortalamasına bakılır; 164 doğru ha'da en yakını -4,6 */
  var ZZ = 1.9;   /* zel yerine ze uyarısının ölçüsü: doğru zellerin %3'ünde geçiliyor, ze okunanların yarıdan çoğu yakalanıyor */
  var HAHI = -3.5, HAHI0 = -7, hahi = function (h) { return h.tur === "harf" && h.ol.charAt(0) === "ح" && h.du.charAt(0) === "خ"; };
  var EMIN = 1.5;   /* dönüş yerinde bu kat ölçünün altında kalan uyarı "emin değilim" olur */
  /* ikinci dinleyiş: aynı ses biraz ağırlaştırılıp yeniden dinletilir, orada da çıkmayan fark tesadüftür */
  var AGIR = .93;
  function agir(x, g) { g = g || AGIR; var y = new Float32Array(Math.max(0, Math.floor(x.length / g) - 2)); for (var i = 0; i < y.length; i++) { var p = i * g, a = Math.floor(p), f = p - a; y[i] = x[a] * (1 - f) + x[a + 1] * f; } return y; }
  function supheli(z, p) { var a = p.a / HZ - .5, b = p.b / HZ + .5; return z.hata.some(function (h) { return h.t0 != null && h.t0 < b && h.t1 > a; }); }
  function dogrula(z, AY, PR) {
    var k = karsilastir(AY, PR, { esik: { 1: 0, 2: 0, 3: 0, 4: 0 } }), kok = function (t) { return t.replace(/[+-]$/, ""); }; if (k.uyum < .5) { z.hata = z.hata.filter(function (h) { return !hahi(h) || h.f >= 0; }); return z; }
    var once = z.hata, KL = {}; z.kelime.forEach(function (w) { KL[w.v + "/" + w.i] = w; });
    /* izhar yerinde gizlenen nunu bir dinleyiş izhar, öbürü yalnız hareke yanlışı diye duyabilir: aynı yanlıştır, adı izhardır */
    var iz = {}; k.hata.forEach(function (g) { if (g.tur === "izhar") iz[g.v + "/" + g.i] = g; });
    z.hata = z.hata.map(function (h) { var g = iz[h.v + "/" + h.i]; return g && g.f >= 3 && /^hareke-?$/.test(h.tur) && g.y - h.y === 1 && !z.hata.some(function (x) { return x.tur === "izhar" && x.v === h.v && x.i === h.i; }) ? Object.assign({}, g, { dk: h.dk, em: h.em }) : h; });
    z.hata = z.hata.filter(function (h) { if (h.tur === "izhar" && k.hata.some(function (g) { return g.v === h.v && g.i === h.i && /^hareke-?$/.test(g.tur) && h.y - g.y === 1; })) return true; if (hahi(h)) return k.hata.some(function (g) { return g.v === h.v && g.i === h.i && hahi(g) && (g.f + h.f) / 2 >= HAHI; }); if (h.tur === "atla" && h.du) return k.hata.some(function (g) { return g.v === h.v && g.i === h.i && g.tur === "atla"; }) || k.hata.filter(function (g) { return g.v === h.v && g.i === h.i && /^(harf|hareke)/.test(g.tur); }).length > 2; if (h.ara && !k.hata.some(function (g) { return g.v === h.v && Math.abs(g.i - h.i) < 2 && /^(fazla|harf\+)$/.test(g.tur); })) h.em = 1; return h.tur === "fazla" || h.tur === "atla" || k.hata.some(function (g) { return g.v === h.v && g.i === h.i && kok(g.tur) === kok(h.tur) && g.f >= .3 * Math.min(h.f, esik(h.sv, h.tur, h.ol, h.du)) && (!h.dk || g.f >= EMIN * esik(h.sv, h.tur, h.ol, h.du) || (h.em = 1)); }); });
    once.forEach(function (h) { var w = KL[h.v + "/" + h.i]; if (w && z.hata.indexOf(h) < 0) (w.ya = w.ya || []).unshift("2. dinleyişte çıkmadı: " + h.tur + " " + h.ol + ">" + h.du + " " + h.f); });   /* işaretle gider: kaçırılan hata burada mı elendi */
    return z;
  }

  /* dışarıdan karışan ses (31.12.2026, kullanıcı bildirdi: telefon sesi fazla kelime sanılmıştı). Okuyanın kendi sesinden çok kısıksa (yarısından az; okuyanın kendi yerlerinin %2'si bu kadar iner) başka yerden gelmiştir.
     İki üç harflik kısa parçada ayrıca dinleyicinin emin olması aranır. Zil, titreşim, bildirim sesini dinleyici zaten harf saymıyor (arac/gurultu.js) */
  function ustu(L, o) { L.sort(function (a, b) { return a - b; }); return L.length ? L[Math.min(L.length - 1, Math.floor(L.length * o))] : 0; }
  function disSes(PR, A) {
    var p = PR[A[0].p], d = p.d, s = A[A.length - 1], q = A.filter(function (b) { return b.p === A[0].p; }).pop(), a = d[A[0].i][1], b = d[q.s] ? d[q.s][1] : d[q.s - 1][1] + 6, H = [], W = p.lp.length / p.T;
    if (p.e) { PR.forEach(function (x) { if (x.e) for (var i = 0; i < x.e.length; i++) H.push(x.e[i]); }); var us = ustu(H, .9) * .08, ref = ustu(H.filter(function (v) { return v > us; }), .6), yer = []; for (var i = Math.max(0, a * 2 - 42); i < Math.min(p.e.length, b * 2 - 38); i++) yer.push(p.e[i]); if (ustu(yer, .75) < .45 * ref) return true; }
    return A.length < 4 && s.p === A[0].p && d.slice(A[0].i, s.s).some(function (x) { var m = -99; for (var t = x[1]; t < Math.min(p.T, x[1] + 2); t++) for (var c = 1; c < W; c++) m = Math.max(m, p.lp[t * W + c]); return m < -.16; });   /* .85 */
  }

  /* bir kelimede üç ve fazla harf birden tutmuyorsa dinleyici orayı kaçırmıştır: tek tek hata yazılmaz, "anlaşılamadı" denir */
  function topla(z) {
    var S = {}, B = {}, ad = function (h) { return h.v + "/" + h.i; };
    z.hata.forEach(function (h) { if (h.sv === 1 && /^(harf|hareke)/.test(h.tur)) S[ad(h)] = (S[ad(h)] || 0) + 1; });
    z.hata = z.hata.filter(function (h) {
      if (!(S[ad(h)] >= 3)) return true; var b = B[ad(h)];
      if (b) { if (h.t0 != null) { b.t0 = b.t0 == null ? h.t0 : Math.min(b.t0, h.t0); b.t1 = Math.max(b.t1 || 0, h.t1); } return false; }
      B[ad(h)] = h; h.sv = 1; h.tur = "belirsiz"; h.y = null; h.ol = h.du = ""; return true;
    });
    return z;
  }
  /* kesin olmayan uyarı susar (kullanıcı istedi, 02.01.2027: "çok sıkıntı var sanki"): okurken hiç çıkmaz, sonuçta gri durur, sayılmaz (em: 3). Ölçü: kullanıcının "doğru uyarı" / "yanlış uyarı" işaretleri (okuyus-isaret.json), hocanın
     doğru okuyuşu, bile bile bozulmuş yerler. Birbirine benzeyen harfler, kısa uzatma ve gunne uyarıları işaretlerde hep doğru çıkmıştı, onlara dokunulmaz. Benzemeyen harf ("gayn" yerine "sad") ve ötreyi üstün duyma çoğunlukla dinleyicinin yanılmasıdır, daha büyük fark ister */
  function kesinlik(h) {
    var a = h.ol.charAt(0), b = h.du.charAt(0), c = a + b;
    if (h.bs) return 12;   /* okumaya başlanan kelimenin ilk harfi: 96 doğru okuyuşta hiç çıkmadı, gerçekten değişince fark çoğunlukla 12-25 */
    if (h.tur === "harf") return c === "دض" ? 12 : YAK[c] ? 0 :   /* dal yerine dad: "yud'â" (kullanıcı "yanlış uyarı" dedi, fark 8.9, 02.01.2027) */ c === "رل" || c === "لر" ? 13 : BNZ[c] ? a === "د" ? 28 : 16 : h.ol.length > 2 ? 28 : 20;   /* önceki tenvine karışan harf geniz sesiyle okunur, dinleyici başka harf sanabiliyor ("baîden ve yuhazzir", kullanıcı işaretledi, 02.01.2027) */
    /* kelimenin son harekesi (ks): ötre ile esrede ölçü daha düşük. "ya'lemu innâ" yerine "ya'lemi innâ" susuluyordu (kullanıcı bildirdi, 02.01.2027); doğru okuyuşlarda fark en çok 10 */
    if (h.sc) return 99;   /* harekesi "sıçratma" diye duyulmuş ("tecidu" yerine "tecdu"; kullanıcı "yanlış uyarı" dedi, 02.01.2027): bir ses vardır, hareke yutulmuş denemez */
    if (h.tur === "sedde+") return 12;   /* "tüzillü": yersizde 11, gerçekten şeddelenende 17 (kullanıcının işaretleri, 02.01.2027) */
    if (h.tur === "kisa" && !h.du) return 24;   /* aşağıda çevrilmiş "hareke-" */
    if (h.tur === "hareke") return a === "ُ" && b === "َ" ? 26 : h.ks && a !== "َ" ? 11 : 14;
    /* hızlı okuyuşta gunnesi çok kısa kalan şeddeli nun ve mim tek harf sanılabiliyor ("cennâtin", kullanıcı şeddeli okuduğunu söyledi, 02.01.2027): doğru okuyuşlarda fark 24'e çıkıyor, mimi tek okunan yerde 39 */
    if (h.tur === "sedde" && /^[نم]/.test(a)) return 26;
    return { "hareke-": 24, "harf-": 14, "harf+": 13, sedde: 13 }[h.tur] || 0;
  }
  /* tek dinleyiş (kullanıcı istedi, 02.01.2027: "bir defada tespit etmesi lazım"): okurken ikinci kez dinlenmez, onun yerine ölçü sıkı tutulur. Atlanan ve fazla kelime ölçüyle değil, hizalamayla bulunur */
  function tekli(z, kat) { z.hata = z.hata.filter(function (h) { return h.tur === "atla" || h.tur === "fazla" || h.f >= kat * (hahi(h) ? HAHI : esik(h.sv, h.tur, h.ol, h.du)); }); return z; }
  function emin(z) {
    z.hata.forEach(function (h) {
      if (!h.em && h.f < kesinlik(h)) h.em = 3;
      /* uzatılacak yerde hareke hiç duyulmamışsa da uzatma hatasıdır ("vesâriû": kullanıcı yazdı, 02.01.2027: "ötreyi okudum ama yeterince uzatmadım, uzatma hatası olmalı"). En sonda çevrilir: iki dinleyiş cinsine göre karşılaştırılıyor */
      if (h.tur === "hareke-" && h.ol.length > 1) { h.tur = "kisa"; h.sv = 3; h.kat = 1; }
    }); return z;
  }
  /* dualarda: A sesleri yakında yazılı bir yerin (U) bir ya da çok kez tekrarı mı. Uzun olan parça parça bakılır (33 kere "sübhânallah") */
  function tekrarMi(U, A) {
    for (var i = 0, uy = 0; i < A.length; i += 25) { var son = A.length - i < 34, P = A.slice(i, son ? A.length : i + 25); uy += hizala(U, P).L.filter(function (x) { return x[0] >= 0 && x[1] >= 0 && U[x[0]].h === P[x[1]].h; }).length; if (son) break; }
    return uy >= A.length * .7;
  }
  /* dualarda: bir nefeste okunan parça, yazıda geçtiğinden çok kez okunmuşsa (sayılan zikir) fazlası hizalamadan önce ayrılır; yoksa komşu benzer cümlelere yapışır */
  function fazlaTekrar(R, D) {
    var P = {}, G = [], at = {}, n = 0, uy = function (U, A) { var L = hizala(U, A).L, k = 0, b = -1; L.forEach(function (x) { if (x[0] >= 0 && x[1] >= 0 && U[x[0]].h === A[x[1]].h) { k++; if (b < 0) b = x[0]; } }); return [k / A.length, b]; };
    D.forEach(function (b) { (P[b.p] = P[b.p] || []).push(b); });
    Object.keys(P).map(Number).sort(function (a, b) { return a - b; }).forEach(function (p) {
      var A = P[p]; if (A.length < 6) return;
      var g = G.filter(function (g) { return Math.abs(g.A.length - A.length) <= Math.max(2, A.length * .15) && uy(g.A, A)[0] >= .8; })[0]; if (!g) { G.push({ A: A, n: 1, y: null, d: D.indexOf(A[0]) }); return; }
      if (!g.y) { g.y = []; var son = -99; for (var i = 0; i < R.length; i += 10) { var z = uy(R.slice(i, i + A.length + 20), g.A); if (z[0] >= .8 && i + z[1] > son + 5) g.y.push(son = i + z[1]); } }
      var x = D.indexOf(A[0]), ara = x - g.d; g.d = x;   /* yazıdaki sonraki yeri, arada okunandan çok ilerideyse bu da tekrardır */
      if (g.n < g.y.length && g.y[g.n] - g.y[g.n - 1] <= ara * 1.5 + 40) g.n++; else { at[p] = 1; n += A.length; }
    });
    return { D: n ? D.filter(function (b) { return !at[b.p]; }) : D, n: n };
  }
  /* uzun kaydın bir parçası (PR) hangi ayetlerde okunmuş: yaklaşık her bir dakikası bütün yazıda aranır, bulunanların başından sonuna (ikişer ayet fazlasıyla) olan kısım verilir. Karşılaştırma bütün cüzle yapılınca dakikalar sürüyordu (02.01.2027) */
  function yerBul(AY, PR) {
    if (AY.length < 12 || AY.some(function (a) { return a.dua; })) return AY; var R = [], a = 1e9, b = -1, K = [], i;
    AY.forEach(function (ay, ai) { var L = []; ay.k.forEach(function (s, w) { [].forEach.call(s, function (c) { L.push([c, w]); }); }); birim(L).forEach(function (r) { r.ay = ai; R.push(r); }); });
    var bak = function () {
      if (K.length < 20) return; var n = 0, x0 = 1e9, x1 = -1, don = 1e9; hizala(R, K).L.forEach(function (x) { if (x[0] < 0 || x[1] < 0 || R[x[0]].h !== K[x[1]].h) return; n++; var y = R[x[0]].ay; x0 = Math.min(x0, y); x1 = Math.max(x1, y); });
      if (n >= K.length * .5) { a = Math.min(a, x0); b = Math.max(b, x1); } else zor = true; K = [];
    }, zor = false;
    PR.forEach(function (p) { K = K.concat(birim(p.d)); if (K.length > 400) bak(); }); bak();
    return b < 0 || zor ? AY : AY.slice(Math.max(0, a - 2), b + 3);
  }
  /* AY: [{ v: "sure:ayet", k: ["ses", …], dua: 1 ayet değil, dua · s: 1 okunmasa da olur }] okunabilecek ayetler sırayla · PR: [{ d: coz(), lp, T, bas: saniye, bitisik }] */
  function karsilastir(AY, PR, ayar) {
    var DUA = AY.some(function (a) { return a.dua; }), tkr = 0, es = ayar && ayar.esik, L = [], ham = [], KE = [];
    AY.forEach(function (ay, ai) { ay.k.forEach(function (s, wi) { var w = KE.length; KE.push({ bas: L.length, v: ay.v, i: wi, ay: ai, son: wi === ay.k.length - 1, dr: !!(ay.d && ay.d.indexOf(wi) >= 0) }); [].forEach.call(s, function (c) { L.push([c, w]); ham.push(c); }); }); });
    /* ayet sınırında aynı harf birleşmesin diye her ayet ayrı çevrilir */
    var R = [], bas = 0; for (var i = 1; i <= L.length; i++) if (i === L.length || KE[L[i][1]].ay !== KE[L[i - 1][1]].ay) { birim(L.slice(bas, i)).forEach(function (b) { b.i += bas; b.s += bas; R.push(b); }); bas = i; }
    var D = []; PR.forEach(function (p, pi) { var B = birim(p.d); B.forEach(function (b, k) { b.p = pi; b.ilk = !k && !(pi && PR[pi - 1].bitisik); b.sonu = k === B.length - 1 && !p.bitisik; D.push(b); }); });
    /* peltek senin başı fe gibi duyulup ikiye bölünmüş ("effsemerâti"): tek harftir, şeddesi eksik sayılmaz. Kur'an'da seden hemen önce fe gelmez */
    D = D.filter(function (b, k) { var a = D[k + 1]; if (b.h !== "ف") return true; if (a && a.h === "ث" && a.p === b.p) { a.i = b.i; a.n += b.n; a.ilk = b.ilk; return false; } return true; });
    var say = { eklenen: 0 };
    /* baştaki eûzü ve besmele ayetten sayılmaz */
    ["ءَعُۥۥذُبِللَااهِمِنَششَيطَاانِررَجِۦۦم", "بِسمِللَااهِررَحمَاانِررَحِۦۦم"].forEach(function (t, k) {
      if (k && AY[0] && AY.some(function (a) { return /^(1:1|27:30)$/.test(a.v); })) return;
      var E = birim([].map.call(t, function (c) { return [c, 0]; })), u = E.length; if (D.length < u * .8) return;
      var en = 9, ny = 0; for (var q = Math.floor(u * .8); q <= Math.min(D.length, u + 3); q++) { var top = 0, h = hizala(E, D.slice(0, q)), g = 0; h.L.forEach(function (x) { if (x[0] >= 0) g++; }); top = (h.ucret + (u - g) * .85) / u; if (top < en) { en = top; ny = q; } }
      if (en < .3) { while (ny < D.length && !D[ny].ilk && D[ny - 1].p === D[ny].p && ny < u + 3 && D[ny].u) ny++; D = D.slice(ny); }
    });
    if (!D.length || !R.length) return { hata: [], kelime: [], uyum: 0 };
    if (DUA) D = fazlaTekrar(R, D).D;
    /* dualarda dönüş aranmaz: Cevşen'in birbirine benzeyen kısımları ("yâ men lâ …") dönüş sanılıp doğru okuyuş siliniyordu */
    var gd = AY.filter(function (a) { return a.dua; }).length * 2 > AY.length ? null : geri(R, D, PR); if (gd) { D = gd.D; PR = gd.PR; }
    /* ayete hiç uymayan parça (öksürük, konuşma, fazladan söz) ayrılır */
    var z = hizala(R, D).L, UY = {}, YB = []; z.forEach(function (x) { if (x[1] < 0) return; var b = D[x[1]], u = UY[b.p] = UY[b.p] || { t: 0, e: 0, L: [], r: 0 }; u.t++; u.L.push(b); if (x[0] >= 0 && R[x[0]].h === b.h) u.e++; });
    Object.keys(UY).forEach(function (p) { if (UY[p].e < UY[p].t * (UY[p].t < 9 ? .65 : .5)) YB.push(+p); });
    if (YB.length) { D = D.filter(function (b) { return YB.indexOf(b.p) < 0; }); if (!D.length) return { hata: [], kelime: [], uyum: 0 }; z = hizala(R, D).L; }
    z = esle(R, D, z);
    var H0 = [], ay0, ay1;
    var ilk = z.findIndex(function (x) { return x[0] >= 0 && x[1] >= 0; }), son = z.length - 1; while (son >= 0 && !(z[son][0] >= 0 && z[son][1] >= 0)) son--;
    if (ilk < 0) return { hata: [], kelime: [], uyum: 0 };
    /* okumaya başlanan kelimenin ilk harfi başka okunmuş ("tenzîle" yerine "yazîle"; kullanıcı bildirdi, 02.01.2027): hizalama o harfi yazının dışında, boşta bırakıyordu, uyarı çıkmıyordu */
    /* başındaki "li, bi, ve, fe" okunmadan başlanan kelimede de bakılır ("litunzira" yerine "yunzira", 36:6; kullanıcı bildirdi, 02.01.2027) */
    var bsl = null; (function () {
      var m = z[ilk][0], j = z[ilk][1], r0 = R[m - 1], r1 = R[m], d0 = D[j - 1], d1 = D[j]; if (!r0 || !d0 || r0.u || r0.g || r0.n > 1 || !r1.u || d0.u || d0.n > 1 || r1.h !== d1.h || r0.w1 !== r1.w || r0.i !== KE[r0.w1].bas && !(r0.i === KE[r0.w1].bas + 2 && /^[لبوفكس]$/.test(ham[KE[r0.w1].bas])) || d0.p !== d1.p || D[j - 2] && D[j - 2].p === d0.p || "ءل".indexOf(r0.h) >= 0 || d0.h === r0.h) return;
      for (var q = m - 2; q >= 0 && R[q].w1 >= r0.w1 - 1; q--) if (R[q].h === d0.h) return;   /* önceki kelimenin duyulan son parçası olabilir ("mâliki yevmi"de mim) */
      z = z.filter(function (x) { return !(x[0] < 0 && x[1] === j - 1 || x[1] < 0 && x[0] === m - 1); }); ilk = z.findIndex(function (x) { return x[0] === m; }); z.splice(ilk, 0, [m - 1, j - 1]); bsl = d0;
    })();
    var dn = 0, dg = 0, KS = {}; z.forEach(function (x) { if (x[0] >= 0) { var w = R[x[0]].w1, k = KS[w] = KS[w] || { t: 0, d: 0, y: [] }; k.t++; if (R[x[0]].g && x[1] < 0) k.g = 1; if (x[1] >= 0) { k.d++; k.y.push(D[x[1]]); dn++; if (R[x[0]].h === D[x[1]].h) dg++; } } });
    var uyum = dg / Math.max(1, D.length + YB.reduce(function (t, p) { return t + UY[p].t; }, 0));
    /* uzun okuyuşta araya giren konuşma bütün sonucu düşürmesin: sayfaya uyan kısım yeterince uzunsa ölçü yalnız odur (02.01.2027: 5 sayfalık okuyuşun sonucu "sayfayla eşleşmedi" diye silinmişti) */
    if (dg >= 80) uyum = Math.max(uyum, dg / Math.max(1, D.length));
    if (DUA) YB = YB.filter(function (p) { if (!tekrarMi(R, UY[p].L)) return true; tkr += UY[p].t; return false; });   /* tekrar okunan zikir fazlalık değildir */
    var sn = function (b, k) { var p = PR[b.p], x = p.d[Math.min(p.d.length - 1, k ? b.s : b.i)]; return p.bas + (x ? x[1] : 0) * .02 - .4; };
    /* durak işaretinde durmadan geçilmiş mi: yalnız arada susulması belli olan harflerde (vav, ye, mim, nun, lam, ra) bakılır */
    var gecti = function () {
      var x = z[i][1], q = r || ref(i, 1), b = D[x], a = D[x - 1]; if (!b || !a || !q || "يومنلر".indexOf(q.h) < 0 || a.p !== b.p) return false; if (!r && D[x + 1] && D[x + 1].p === b.p) b = D[x + 1];
      var P = PR[b.p]; return !sustu(P, P.d[a.i][1], P.d[b.i][1]);
    };
    /* durak işareti olan kelimede kısa bir duruş tek nefes sanılabilir: son ses düşer, sonraki kelimeye idgam yapılmaz */
    var durak = function (w, tur) {
      var k = KE[w], sn = KE[w + 1] ? KE[w + 1].bas : L.length;
      if (k.i && KE[w - 1].dr && r && r.i <= k.bas && r.n > 1 && (tur === "sedde" || tur === "gunne" || tur === "idgam")) return !gecti();
      if (tur === "idgam" && k.dr && !r) return !gecti();
      if (!k.dr && !k.son) return false;
      if (/[+]$/.test(tur) && tur !== "sedde+") { var o = ref(i, -1); return !o || o.s >= sn - 2; }
      return !!r && k.dr && r.s >= sn - 2 && /^(hareke|harf)-$|^(uzun|kisa|sedde|gunne|ihfa|iklab|izhar)$/.test(tur);
    };
    /* durak işaretinde durunca yuvarlak te, harekesi ve tenviniyle, ince he okunur ("mağlûleh", kullanıcı bildirdi, 31.12.2026): duruş kısa olup nefes bölünmese de doğrudur */
    var YT = {}, yuvarlakTe = function (w, r) {
      var k = KE[w], y = YT[w]; if (!k.dr) return false;
      if (y === undefined) { var sn = KE[w + 1] ? KE[w + 1].bas : L.length, m = /ت[َُِ][^َُِ]{0,3}$/.exec(ham.slice(k.bas, sn).join("")); y = YT[w] = m && z.some(function (x) { return x[0] >= 0 && x[1] >= 0 && R[x[0]].w1 === w && R[x[0]].i >= k.bas + m.index && D[x[1]].h === "ه"; }) ? k.bas + m.index : -1; }
      return y >= 0 && r.i >= y;
    };
    var YA = {};   /* uyarı olmayan küçük farklar: "Hatayı kaçırdı" işaretiyle gider, ölçü bunlarla ayarlanır */
    /* kaide iki kelimenin arasındaysa öbür kelime (kullanıcı istedi, 31.12.2026: ikisi tek hata sayılsın, birlikte gösterilip okunsun) */
    var komsu = function (w, tur, b) {
      var q = null; if (tur === "idgam" && b === "ن") { q = ref(i, 1); q = q && q.w1 > w ? q.w1 : null; } else if (r && /^(idgam|sedde|gunne)$/.test(tur)) q = r.w !== r.w1 ? r.w : null; else if (r && /^(ihfa|iklab|izhar)$/.test(tur)) { q = ref(i, 1); q = q && q.w1 > w ? q.w1 : null; }
      return q !== null && q !== w && KE[q].ay === KE[w].ay ? q : null;
    };
    var IK = {};   /* aynı kelimede iki harf birden az farkla başka duyulmuşsa (biri uzak bir harf) uyarılır: "fütûr" yerine "kutûr" kaçmıştı (kullanıcı işaretledi, 31.12.2026) */
    var ekle = function (w, sv, tur, a, b, fark, d0, d1, son, en, hc) { if (!es && fark < (en || 0) || fark < (hahi({ tur: tur, ol: a, du: b }) ? (ayar && ayar.tek ? HAHI : HAHI0) : es ? es[sv] : esik(sv, tur, a, b, son)) || durak(w, tur)) { if (fark > -12) (YA[w] = YA[w] || []).push(tur + " " + a + ">" + b + " " + fark.toFixed(1)); if (!es && tur === "harf" && !en && CIFT[a.charAt(0) + b.charAt(0)] == null && fark >= 4 && !durak(w, tur)) (IK[w] = IK[w] || []).push({ zi: i, f: fark, p: [w, sv, tur, a, b, fark, d0, d1, son] }); return; } var rb = r || ref(i, -1); H0.push({ w: w, zi: i, hece: hc, sonra: tur === "harf+" && rb && (!ref(i, 1) || ref(i, 1).w > w) ? 1 : undefined, bw: komsu(w, tur, b), y: rb ? Math.max(rb.i, KE[w].bas) - KE[w].bas : null, sv: sv, tur: tur, ol: a, du: b, ks: tur === "hareke" && r && r.n < 2 && KE[w + 1] && r.i === KE[w + 1].bas - 1 && !KE[w].son ? 1 : undefined, kk: tur === "harf" && r && r.q && d0 && !d0.q && KLK[a.charAt(0) + b.charAt(0)] ? sv : undefined, kat: tur === "kisa" && orta && sure(z[i][1]) != null ? +(sure(z[i][1]) / orta).toFixed(2) : undefined, f: +fark.toFixed(1), t0: d0 ? sn(d0) : null, t1: d1 || d0 ? sn(d1 || d0, 1) : null }); };
    var duy = function (x) { return x ? D[x[1]] : null; };
    var onc = function (i, y) { for (i += y; i >= 0 && i < z.length; i += y) if (z[i][1] >= 0) return D[z[i][1]]; return null; };
    var ref = function (i, y) { for (i += y; i >= 0 && i < z.length; i += y) if (z[i][0] >= 0) return R[z[i][0]]; return null; };
    var rs = function (r) { return ham.slice(r.i, r.s).join(""); };
    /* fazlalık nefesin ortasında mı, iki yanı da o nefeste yazıya uyuyor mu: yarım kalmış, yeniden başlanmış okuyuşta uymaz. Okurken yalnız bunlar söylenir ("ara"; 02.01.2027) */
    var aynN = function (i, j, A) { var a = onc(i, -1), b = onc(j, 1), p = A[0].p; return a && b && a.p === p && b.p === p && !a.sonu && !b.ilk && A.every(function (x) { return x.p === p; }); };
    /* 1. bütünüyle atlanan kelimeler ve fazladan okunan yerler */
    var atla = {}; Object.keys(KS).forEach(function (w) { var k = KS[w]; if (k.t > 2 && k.d <= k.t * .34 && !(k.g && k.d && k.t < 4)) atla[w] = 1; });
    for (i = 0; i < z.length; i++) if (z[i][0] < 0) {
      var j = i; while (j + 1 < z.length && z[j + 1][0] < 0) j++;
      var A = z.slice(i, j + 1).map(duy);
      if (A.length >= 3) {
        A.forEach(function (b) { b.fz = 1; });
        /* geri dönüp tekrar: hemen önce ya da sonra okunan yere uyuyorsa hata değil */
        var rr = ref(i, -1), k0 = rr ? R.indexOf(rr) + 1 : 0, U = R.slice(Math.max(0, k0 - 60), k0 + 25), hh = hizala(U, A), uy = hh.L.filter(function (x) { return x[0] >= 0 && x[1] >= 0 && U[x[0]].h === A[x[1]].h; }).length;
        if (DUA && uy < A.length * .7 && tekrarMi(R.slice(Math.max(0, k0 - 400), k0 + 40), A)) { uy = A.length; tkr += A.length; }
        var ara = aynN(i, j, A), yak = ara ? 0 : uy;   /* ortadaki fazlalıkta benzerlik bitişik aranır: uzun metinden dağınık harfler toplanınca her kelime tekrara benziyordu (02.01.2027) */
        if (ara) for (var o1 = 0; o1 < U.length; o1++) yak = Math.max(yak, hizala(U.slice(o1, o1 + A.length + 1), A).L.filter(function (x) { return x[0] >= 0 && x[1] >= 0 && U[o1 + x[0]].h === A[x[1]].h; }).length); if (ara && !DUA) uy = yak;
        if (uy < A.length * .7 && !disSes(PR, A)) { var rw = rr ? rr.w1 : R[z[ilk][0]].w; H0.push({ w: rw, sv: 1, tur: "fazla", ol: "", du: A.map(function (b) { return PR[b.p].d.slice(b.i, b.s).map(function (x) { return x[0]; }).join(""); }).join(""), f: 9, t0: sn(A[0]), t1: sn(A[A.length - 1], 1), son: i > son, ara: ara ? 1 : undefined, em: yak > A.length * .5 || !ara && yak >= A.length * .5 ? 1 : undefined }); }   /* em: çevresine yarı yarıya benziyor, tekrar da olabilir */
      }
      i = j;
    }
    Object.keys(atla).forEach(function (w) { w = +w; if (DUA && AY[KE[w].ay].s && KE.every(function (k, x) { return k.ay !== KE[w].ay || atla[x]; })) return; var i0 = z.findIndex(function (x) { return x[0] >= 0 && R[x[0]].w1 === w; }); if (i0 < ilk || i0 > son) return; var a = onc(i0, -1), b = onc(i0, 1); H0.push({ w: w, sv: 1, tur: "atla", ol: "", du: "", f: 9, t0: a ? sn(a) : null, t1: b ? sn(b, 1) : null }); });
    YB.forEach(function (p) {
      var u = UY[p], q = z.filter(function (x) { return x[0] >= 0 && x[1] >= 0 && D[x[1]].p < p; }).pop(); if (u.t < 3 || disSes(PR, u.L)) return;
      H0.push({ w: q ? R[q[0]].w1 : R[z[ilk][0]].w, sv: 1, tur: "fazla", ol: "", du: u.L.map(function (b) { return PR[p].d.slice(b.i, b.s).map(function (x) { return x[0]; }).join(""); }).join(""), f: 9, t0: sn(u.L[0]), t1: sn(u.L[u.t - 1], 1), son: !q || q[0] === z[son][0] });
    });
    /* seri okuyuş (01.01.2027, kullanıcı istedi): kısa duyulan uzatma okuyanın kendi kısa harekesinin kaç katı sürmüş. Süre: önceki harfin sonundan sonraki harfin başına */
    var sure = function (x) { var b = D[x], a = D[x - 1], c = D[x + 1]; return b && a && c && b.u && !a.u && !c.u && a.p === b.p && c.p === b.p ? PR[b.p].d[c.i][1] - PR[b.p].d[a.i + Math.max(0, a.n - 1)][1] : null; }, KSA = [];
    z.forEach(function (x) { if (x[0] < 0 || x[1] < 0) return; var q = R[x[0]], b = D[x[1]], v = q.u && q.n < 2 && b.n < 2 ? sure(x[1]) : null; if (v != null && D[x[1] - 1].n < 2 && D[x[1] + 1].n < 2 && !D[x[1] + 1].g) KSA.push(v); }); KSA.sort(function (a, b) { return a - b; });
    var orta = KSA.length > 5 ? KSA[KSA.length >> 1] : 0;
    /* tk: şeddeli nun ve mim okuyanın kendi kısa harekesinin kaç katı tutulmuş (02.01.2027, kullanıcı: Seri'de tutmadan okuduğu "innemâ"nın nunu söylenmedi). Ölçü (13 yer, 1-2,2 kat hız): tutulan hep 2,3 ve üstü, tutulmayan 1,6'dan az */
    var tutus = function (x) { var b = D[x], a = D[x - 1], c = D[x + 1]; return b && a && c && a.p === b.p && c.p === b.p ? PR[b.p].d[c.i][1] - PR[b.p].d[a.i + Math.max(0, a.n - 1)][1] : null; };
    /* "hüve" durakta "hû" okunur: vav ile harekesi aranmaz (kullanıcı işaretledi, 2:255, 01.01.2027) */
    var huDur = function (r) {
      var w = r.w1, k = KE[w], so = KE[w + 1] ? KE[w + 1].bas : L.length, v; if (!(k.dr || AY[k.ay].dua) || !(r.h === "و" && r.n === 1 && r.s === so - 1 || r.h === "َ" && r.n === 1 && r.s === so)) return false;
      v = r.h === "و" ? i : i - 1; while (v > ilk && !(z[v][0] >= 0 && R[z[v][0]].h === "و")) v--;
      for (v--; v >= ilk; v--) if (z[v][0] >= 0) return R[z[v][0]].h === "ُ" && R[z[v][0]].w1 === w && z[v][1] >= 0 && D[z[v][1]].h === "ُ" && D[z[v][1]].n >= 2; return false;
    };
    /* dönüp yeniden okunan yerin iki yanındaki kelimeler: orada az farkla çıkan uyarı kesin değildir, "em" (emin değilim) diye işaretlenir (01.01.2027, kullanıcı istedi) */
    var DK = {}; z.forEach(function (x) { if (x[0] >= 0 && x[1] >= 0 && D[x[1]].dk) DK[R[x[0]].w1] = DK[R[x[0]].w] = 1; });
    /* nefes alıp sonraki kelimenin vasıl hemzesiyle devam etme ("en-nâs, u'budû"; 01.01.2027): son hareke düşer, hemze kendi harekesiyle okunur. Hemzeden önceki ses sakin harfse durulmuştur; hareke de okunmuşsa (en-nâsu u'budû) fazla hemze yanlıştır, bakılır */
    var vasl = function (i) {
      var r = z[i] && z[i][0] >= 0 ? R[z[i][0]] : null, n = ref(i, 1), m = ref(i + 1, 1), h = z[i - 1], g, d = r && z[i][1] >= 0 ? D[z[i][1]] : null, o; if (!r || !r.u || r.n > 1 || !d || !d.u || !h || h[0] >= 0 || D[h[1]].h !== "ء") return false;
      if (!n || n.w1 === r.w1 || n.u || n.i > KE[n.w1].bas || !(n.n > 1 || m && !m.u)) return false; g = z[i - 2]; o = g && g[1] >= 0 ? D[g[1]] : null; return !!o && !o.u && g[0] >= 0 && R[g[0]].w1 === r.w1;
    };
    /* 2. harf harf farklar */
    var idg = {};
    /* izhar: boğaz harfinden (hemze, he, ayn, ha, gayn, hı) önceki sakin nun ya da tenvin açık okunur. Gizlenir ya da genizden tutulursa dinleyici önündeki harekeyi de başka duyuyordu, "esreli oku" çıkıyordu (Mâide 54 "ezilletin ale", kullanıcı bildirdi, 02.01.2027).
       Aynı yere gizlenmiş nun konunca puan ne kadar artıyor: 241 doğru izharda en çok -2,8, ihfâ yapılmış okuyuşta 3 ile 48 arası. Yanındaki hareke de tutmuyorsa -1 yeter; o hareke ayrıca yazılmaz, tek yanlıştır */
    var IZH = {}, IZS = {};
    for (i = ilk; i <= son; i++) {
      var nr = z[i][0] >= 0 ? R[z[i][0]] : null, ns = nr && nr.h === "ن" && !nr.g && nr.n === 1 ? ref(i, 1) : null; if (!ns || "ءهعحغخ".indexOf(ns.h) < 0 || KE[ns.w1].ay !== KE[nr.w1].ay) continue;
      var i0 = i - 1, i1 = i + 1; while (i0 >= ilk && z[i0][0] < 0) i0--; while (i1 <= son && z[i1][0] < 0) i1++;
      var nu = i0 >= ilk ? R[z[i0][0]] : null, na = onc(i0 + 1, -1), nb = onc(i1 - 1, 1); if (!nu || !nu.u || !na || !nb || na.p !== nb.p || na.sonu || nb.ilk) continue;
      var np = PR[na.p], nt = function (t) { return tart(np, na.s, nb.i, t); }, nn = nt("ن"), ng = nn - Math.min(nt("ں"), nt("ںں"), nt("ںںں"), nt("۾۾۾")), nh = z[i0][1] < 0 || D[z[i0][1]].h !== nu.h;
      if (ng < (es ? 0 : 3) && !(nh && ng >= -1)) continue;
      IZH[i] = { f: Math.max(3, ng), a: na, b: nb, du: np.d.slice(na.s, nb.i).map(function (x) { return x[0]; }).join("") }; for (var ni = i0; ni < i1; ni++) if (ni !== i) IZS[ni] = 1;
    }
    for (i = ilk; i <= son; i++) {
      var r = z[i][0] >= 0 ? R[z[i][0]] : null, d = z[i][1] >= 0 ? D[z[i][1]] : null, w, a1 = onc(i, -1), b1 = onc(i, 1), kr;
      if (r && atla[r.w1] || d && d.fz) continue;
      if (IZS[i]) continue; if (IZH[i]) { ekle(r.w1, 4, "izhar", rs(r), IZH[i].du, IZH[i].f, d || IZH[i].a, d || IZH[i].b); continue; }
      var rn = ref(i, 1), ro = ref(i, -1);
      if (r && yuvarlakTe(r.w1, r)) continue;
      if (r && huDur(r)) continue;
      if (vasl(i) || !r && vasl(i + 1)) continue;
      if (r && !d) {
        w = r.w1; kr = KE[w]; if (!a1 || !b1 || a1.p !== b1.p && !(a1.sonu && b1.ilk)) continue;
        var sonda = !rn || rn.w1 !== w || (rn.h === "ن" && !r.u === false && !(ref(i + 1, 1) && ref(i + 1, 1).w1 === w)) || r.h === "ن" || KE[rn.w1].ay !== kr.ay;
        if (a1.sonu && b1.ilk && sonda) continue;                                              /* durunca son hareke, tenvin düşer */
        if (r.w !== w || (ro && ro.w1 !== w && KE[ro.w1].ay !== kr.ay)) { if (r.u || r.h === "ء") continue; }   /* ayetleri bitiştirince baştaki hemze düşer */
        if (ro && ro.h === "ء" && KE[ro.w1].i === 0 && r.u && (!ref(z.indexOf(z[i]) - 1, -1) || true) && z[i - 1] && z[i - 1][1] < 0) continue;
        if (a1.p !== b1.p) continue;
        /* ihfâ tutulunca nun geniz sesine dönüşür; dinleyici onu ayrı ses değil, önündeki harekenin uzaması diye duyabiliyor ("entüm" yerine "ââtüm", "ecrin kerîm"; kullanıcı "yanlış uyarı" dedi, 02.01.2027): hareke uzamışsa ihfâ yapılmıştır */
        if (r.g === "ں" && ro && ro.u && ro.n < 2 && a1.u && a1.n >= 2) continue;
        /* duada istenen yerde durulur: tenvinli son harekesiyle birlikte hiç duyulmadıysa orada durulmuştur, ihfa ya da tenvin aranmaz ("Muhammedin" yerine "Muhammed", kullanıcı işaretledi, 31.12.2026) */
        if (AY[kr.ay].dua) { var tn = r.u ? rn : r, tu = r.u ? r : ro, yan_ = z[r.u ? i + 1 : i - 1]; if (tn && tu && tu.u && tu.n < 2 && (tn.h === "ن" || tn.g) && yan_ && yan_[0] >= 0 && yan_[1] < 0 && tn.w1 === w && tn.s >= (KE[w + 1] ? KE[w + 1].bas : L.length)) continue; }
        var ayn = r.h === "ِ" && (rn && rn.h === "ع" || ro && ro.h === "ع");   /* ayn'ın yanındaki kısa esre zor duyulur ("tuti'i"); dal ile nun arasındaki de ("seyyidinâ") */
        var hs = H0.length; ekle(w, r.g ? 4 : 1, r.u ? "hareke-" : r.g ? r.g === "ں" ? "ihfa" : "iklab" : "harf-", rs(r), "", tart(PR[a1.p], a1.s, a1.s, rs(r)), a1, b1, false, ayn || r.h === "ِ" && ro && ro.h === "د" && rn && rn.h === "ن" ? 24 : r.h === "ء" && r.i <= kr.bas ? 20 : r.h === "ع" && ro && ro.q ? 13 : r.u && r.n < 2 && ro && "قطبجد".indexOf(ro.h) >= 0 && a1.q && (!rn || rn.w1 !== w) ? 24 : 0); if (H0.length > hs && r.u && r.n < 2 && ro && ro.w1 === w && !ro.q && a1.q && a1.h === ro.h) H0[hs].sc = 1; continue;   /* sondaki kalkale harfi sıçratılmışsa orada durulmuştur, hareke düşer ("na'büdü", 01.01.2027) */   /* kalkaleden sonraki ayn zor duyulur ("seb'a semâvât", kullanıcı işaretledi, 31.12.2026) */   /* kelime başındaki hemze: önceki ses harekeyle bitince doğru okuyanda da duyulmuyor ("süfehâu elâ", kullanıcı işaretledi, 31.12.2026) */
      }
      if (!r) {
        if (d.ilk || (d.u && a1 && a1.ilk && a1.h === "ء")) continue;                           /* duruştan sonra elif-lâm hemzesi */
        if (!ro || !rn) continue; w = ro.w1;
        if (KE[ro.w1].ay !== KE[rn.w1].ay) continue;                                            /* ayetleri bitiştirme */
        if (d.sonu || d.u && ro.q) continue;                                                    /* kalkaleden sonra duyulan kısa ses kalkalenin kendisidir */
        /* "men yekûlü": sonraki harfe katılması gereken nun açık okunmuş; fazladan harf değil, idgam hatasıdır. Mim gibi duyulsa da öyledir ("en yü'minû", 31.12.2026) */
        var hc = !d.u && [z[i - 1], z[i + 1]].some(function (x) { return x && x[0] < 0 && D[x[1]].u && D[x[1]].p === d.p; }) ? 1 : undefined;
        if (!hc && (d.h === "ن" || d.h === "م" && rn.h !== "م" && rn.w !== rn.w1) && rn.i <= KE[rn.w1].bas && (rn.w1 !== w || rn.w !== rn.w1) && rn.n > 1 && "يومنلر".indexOf(rn.h) >= 0 && b1 && b1.p === d.p) { ekle(w, 4, "idgam", rs(rn), "ن", tart(PR[d.p], d.i, b1.s, rs(rn)), d, d); idg[rn.w1] = 1; continue; }
        if (d.u || d.h === "ء") if (ro.w1 !== rn.w && rn.h !== d.h && ham[rn.i] === "ل" && d.h === "ء") continue;
        var ikiz = d.u && !hc && (a1 && a1.u && a1.p === d.p || b1 && b1.u && b1.p === d.p) ? 24 : 0;   /* harekenin hemen yanında duyulan ikinci hareke: arada harf yok, kelimeden kelimeye geçerken dinleyicinin yanılmasıdır ("el-kitâbe min", kullanıcı işaretledi, 31.12.2026) */
        var hn = H0.length; ekle(w, 1, d.u ? "hareke+" : "harf+", "", PR[d.p].d.slice(d.i, d.s).map(function (x) { return x[0]; }).join(""), tart(PR[d.p], d.i, d.s, ""), d, d, d.u ? ro.h === "م" && !ro.g && ro.n < 2 && rn.w1 !== ro.w1 : /[نم]/.test(ro.h + rn.h) || [ref(i - 1, -1), ref(i + 1, 1)].some(function (q) { return q && /[نم]/.test(q.h); }), ikiz, hc); 
        /* hece iki kez söylenmiş ("ve me-men"): kelimeye yeniden başlanmıştır ya da nun mime benzetilmiştir; "mim fazla" kesin değildir (Mâide 51, kullanıcı sordu, 02.01.2027) */
        if (hc && H0.length > hn && [1, -1].some(function (y) { var v = z[i + y], e1 = v && v[0] < 0 ? D[v[1]] : null, q = [ro, ref(i - 1, -1), rn, ref(i + 1, 1)]; return e1 && e1.u && q.some(function (c, n) { if (!c || c.u || c.g || c.h !== d.h || c.w1 !== w && c.w1 !== rn.w1) return false; var u1 = R[R.indexOf(c) + 1]; return u1 && u1.u && u1.h === e1.h; }); })) H0[hn].em = 1;
        continue;
      }
      w = r.w1; kr = KE[w]; var du = PR[d.p].d.slice(d.i, d.s).map(function (x) { return x[0]; }).join(""), ay = kr.son && (!rn || KE[rn.w1].ay !== kr.ay), dur = d.sonu || ay || (b1 && b1.sonu && rn && rn.w1 !== undefined && d.u && !(ref(i + 1, 1) && ref(i + 1, 1).w1 === w));
      if (r.h !== d.h) {
        if ((r.h === "ت" && d.h === "ه" || r.h === "ه" && d.h === "ت") && (d.sonu || ay)) continue;
        if (r.g && d.h !== r.h && "نم".indexOf(d.h) >= 0) { ekle(w, 4, r.g === "ں" ? "ihfa" : "iklab", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d); continue; }
        if (r.u && (r.w !== w || (ro && KE[ro.w1].ay !== kr.ay))) continue;
        /* "tuti'i": esre duyulmayınca tı, sakin dal gibi duyulur; aynı yanılmanın iki yüzü */
        var ayni = z[i + 1] && z[i + 1][1] < 0 && rn && rn.h === "ِ" && ref(i + 1, 1) && ref(i + 1, 1).h === "ع";
        var hb = H0.length; ekle(w, !r.u && YAK[r.h + d.h] ? 2 : 1, r.u ? "hareke" : "harf", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d, r.u && (ro && ro.h === "ع" || rn && rn.h === "ع"), r.h === "َ" && d.h === "ِ" && rn && rn.h === "ي" && rn.n > 1 ? ref(i + 1, 1) && ref(i + 1, 1).h === "ِ" ? 18 : 14 : r.h === "ُ" && d.h === "َ" && ro && ro.n > 2 && "نم".indexOf(ro.h) >= 0 ? 13 : r.h === "ط" && d.h === "د" && ayni ? 40 : r.h === "د" && d.h === "ت" && [ref(i - 1, -1), ref(i + 1, 1), ro, rn].some(function (q) { return q && q.h === "ت"; }) ? 30 : r.h === "ء" && d.h === "ه" && r.i <= kr.bas ? 14 : r.h === "ن" && d.h === "م" && r.n > 2 && d.n > 2 && ref(i + 1, 1) && ref(i + 1, 1).h === "م" && ref(i + 1, 1).w1 === w ? 26 : r.h === "ُ" && d.h === "َ" && ro && ro.h === "ن" && ro.n < 2 && ham[ro.i - 1] === "ۥ" && !(rn && rn.w1 === w) ? 20 : r.h === "ُ" && ro && ro.h === "ي" && a1 && a1.h === "ء" ? 18 : 0); if (d === bsl && H0.length > hb) H0[hb].bs = 1; continue;   /* "seyyi": üstün, ardındaki "yyi"den ötürü esre gibi ("es-seyyiât", "eyyühâ"); kelime başında: hemze he gibi ("gullet eydîhim"), ötreli ye "i" gibi ("yunfiku"), sondaki "ûnu" çok geçen "ûne" gibi ("yekûnu"), tutulan nun ardındaki mimden ötürü mim gibi ("cehennem") duyuluyor (31.12.2026) */   /* te'nin yanındaki dal te gibi duyuluyor ("yertedde", kullanıcı işaretledi, 31.12.2026) */
      }
      /* peltek zel yerine ze (kullanıcı bildirdi, 02.01.2027): dinleyici ikisine de zel diyor, ayrımı zel.js yapar */
      if (r.h === "ذ" && d.h === "ذ" && d.zz > (es ? ZZ - .7 : ZZ)) { var zb = H0.length; ekle(w, 2, "harf", rs(r), d.n > 1 ? "زز" : "ز", 12 + 3 * (d.zz - ZZ), d, d); if (H0.length > zb) H0[zb].zz = 1; continue; }
      if (r.h === "ح") { var hi = -tart(PR[d.p], d.i, d.s, d.n > 1 ? "خخ" : "خ"); if (hi >= HAHI0) { ekle(w, 2, "harf", rs(r), d.n > 1 ? "خخ" : "خ", hi, d, d); continue; } }
      if (r.h === "خ") { var ih = -tart(PR[d.p], d.i, d.s, d.n > 1 ? "حح" : "ح"); if (ih > -12) ekle(w, 2, "harf", rs(r), d.n > 1 ? "حح" : "ح", ih, d, d); }
      if (r.u) {
        if (r.n >= 2 && d.n < 2 && !(d.sonu && r.n === 2)) ekle(w, 3, "kisa", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d, false, AY[kr.ay].dua && ro && ro.h === "ع" ? 32 : 0);   /* duada "teâlâ" (kullanıcı işaretledi, 01.01.2027) */
        else if (r.n < 2 && d.n >= 2 && !d.sonu && !dur && !(rn && rn.g === "ں" && z[i + 1] && z[i + 1][1] < 0)) ekle(w, 3, "uzun", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d);
        else if (r.n >= 4 && d.n < 4 && !dur && rn && rn.w1 === w && (rn.h === "ء" || r.n === 6)) ekle(w, 3, "med", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d);
        continue;
      }
      if (a1 && a1.sonu && d.ilk && r.w !== w || d.sonu || d.ilk && !(ayar && ayar.tek) || ay) continue;   /* tek: yalnız bir kelime yeniden okunuyor, baştaki harf de ölçülür */
      if (r.g && !d.g) ekle(w, 4, r.g === "ں" ? "ihfa" : "iklab", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d);
      else if (!r.g && r.i <= kr.bas && r.n > 1 && idg[w]) ;
      else if (!r.g && r.n >= 3 && d.n < 2 && !d.g && r.i <= kr.bas && "يو".indexOf(r.h) >= 0) ekle(w, 4, "idgam", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d);   /* kelime başındaki ye ve vav yalnız idgamla katlanır */
      else if (!r.g && r.n >= 3 && d.n < 3 && !d.g) { var hn = H0.length; ekle(w, d.n < 2 ? 2 : 4, d.n < 2 ? "sedde" : "gunne", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d); if (H0.length > hn) { var ts = tutus(z[i][1]); if (ts != null) { H0[hn].ts = ts; if (KSA.length > 2) H0[hn].tk = ts / KSA[KSA.length >> 1]; } } }
      else if (!r.g && r.n === 2 && d.n < 2 && r.h === "د" && [z[i - 1], z[i + 1]].some(function (x) { return x && x[0] < 0 && x[1] >= 0 && D[x[1]].p === d.p && "تط".indexOf(D[x[1]].h) >= 0; })) ;   /* şeddeli dal "td" gibi duyulmuş: iki harf de var, şedde okunmuştur ("beddelû", kullanıcı işaretledi, 31.12.2026) */
      else if (!r.g && r.n === 2 && d.n < 2) ekle(w, 2, "sedde", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d);
      else if (!r.g && r.n === 1 && d.n === 2 && ro && ro.g && z[i - 1] && z[i - 1][0] >= 0 && z[i - 1][1] < 0) ;   /* gizlenen nun duyulmayıp bu harf uzun duyulmuş ("tezzîl", 36:5): tek olaydır, ihfa uyarısı yeter */
      else if (!r.g && r.n === 1 && d.n === 2 && "نموي".indexOf(r.h) < 0) ekle(w, 2, "sedde+", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d, false, ro && ro.g === "ں" ? 24 : 0);   /* ihfadan sonraki harf tutuk duyulur ("min zâlike", 31.12.2026) */
      if (r.q && !d.q) ekle(w, 4, "kalkale", rs(r), du, tart(PR[d.p], d.i, d.s, rs(r)), d, d, false, r.h === "د" && rn && rn.h === "و" ? 14 : 0);   /* "vel-udvân": vavın önünde sıçrama az duyulur (31.12.2026) */
    }
    Object.keys(IK).forEach(function (w) {
      var q = IK[w].filter(function (x) { return x.p[1] === 1 && x.f >= 7.2; }).sort(function (a, b) { return b.f - a.f; })[0], o = IK[w].filter(function (x) { return x !== q; })[0];
      if (!q || !o || q.f + o.f < 12 || H0.some(function (h) { return h.w === +w; })) return; i = q.zi; r = R[z[i][0]]; es = { 1: 0 }; ekle.apply(null, q.p); es = null;
    });
    r = null; var ks = {}; z.slice(ilk, son + 1).forEach(function (x) { if (x[0] < 0 || x[1] < 0) return; var q = R[x[0]].w1, b = D[x[1]], k = ks[q] = ks[q] || { t0: 1e9, t1: 0, du: "", dy: [] }, o = R[x[0]]; if (o.h === b.h && (o.n < 2) === (b.n < 2) && !(b.zz > ZZ - .3)) k.dy.push(o.i - KE[q].bas);   /* dy: yazıldığı gibi duyulan harfler */ k.du += PR[b.p].d.slice(b.i, b.s).map(function (y) { return y[0]; }).join(""); k.t0 = Math.min(k.t0, sn(b)); k.t1 = Math.max(k.t1, sn(b, 1)); });
    var w0 = R[z[ilk][0]].w, w1 = R[z[son][0]].w1, KL = []; for (i = w0; i <= w1; i++) KL.push({ v: KE[i].v, i: KE[i].i, t0: ks[i] ? ks[i].t0 : null, t1: ks[i] ? ks[i].t1 : null, du: ks[i] ? ks[i].du : "", dy: ks[i] ? ks[i].dy : null, ya: YA[i] || null });
    H0 = H0.filter(function (h) { return !(h.tur === "uzun" && KE[h.w].dr && H0.some(function (g) { return g.tur === "idgam" && g.w === h.w + 1; })); });   /* durakta durmadan geçilmiş: tek yanlış, idgamdır */
    if (tkr) uyum = dg / Math.max(1, dn + Math.max(0, D.length + YB.reduce(function (t, p) { return t + UY[p].t; }, 0) - dn - tkr));
    /* fazla harfin yanındaki fazla hareke ayrı hata değildir ("nekamû" sonuna "ne" eklenmiş: yalnız fazla nun; kullanıcı istedi, 31.12.2026) */
    /* harf harekesiyle birlikte yutulmuşsa tek yanlıştır, adı da "harf okunmadı"dır ("etfe'ehâ"nın hesi: hareke diye söylenmişti, kullanıcı bildirdi, 31.12.2026) */
    H0.forEach(function (h) {
      if (h.tur !== "hareke-") return; var q = [h.zi - 1, h.zi + 1].map(function (j) { var x = z[j]; return x && x[0] >= 0 && x[1] < 0 ? R[x[0]] : null; }).filter(function (q) { return q && !q.u && !q.g && q.w1 === h.w && !(q.h === "ء" && q.i <= KE[h.w].bas); })[0]; if (!q) return;
      var y = q.i - KE[h.w].bas; if (H0.some(function (g) { return g !== h && g.tur === "harf-" && g.w === h.w && g.y === y; })) { h.sil = 1; return; } h.tur = "harf-"; h.ol = rs(q); h.y = y;
    });
    H0 = H0.filter(function (h) { return !h.sil; });
    H0 = H0.filter(function (h) { return h.tur !== "hareke+" || !H0.some(function (g) { return g.tur === "harf+" && Math.abs(g.zi - h.zi) === 1; }); });
    /* yerine başka kelime okunmuşsa harf harf değil tek yanlıştır: "atla", du: duyulan (kullanıcı sordu, 02.01.2027). Ölçü: en az üç fark, sessiz harflerin yarısından azı uyuyor */
    var WH = {}; if (!ayar) H0.forEach(function (h) { if (h.sv <= 3 && h.tur !== "atla" && h.tur !== "fazla" && !h.em) (WH[h.w] = WH[h.w] || []).push(h); });
    Object.keys(WH).forEach(function (w) {
      w = +w; if (WH[w].filter(function (h) { return /^(harf|hareke)/.test(h.tur); }).length < 3) return; var n = 0, u = 0, du = "", a = null, b = null, ib = 0, ia = -1, yz = ham.slice(KE[w].bas, KE[w + 1] ? KE[w + 1].bas : ham.length).join("");
      z.slice(ilk, son + 1).forEach(function (x) { var q = x[0] >= 0 ? R[x[0]] : null, d = x[1] >= 0 ? D[x[1]] : null; if (!q || q.w1 !== w) return; if (!q.u && !q.g) { n++; if (d && d.h === q.h) u++; } if (d) { if (!a) { a = d; ia = x[1]; } b = d; ib = x[1]; } });
      if (n < 2 || u >= n * .5 || !a || a.p !== b.p || !a.sonu && b.sonu) return; PR[a.p].d.slice(a.i, b.s).forEach(function (x) { du += x[0]; }); if (benzer(yz, du) >= .4) return;
      /* kelimenin kendisi hemen önce ya da sonra okunmuşsa araya söz girmiştir: öndeki kelimenin "fazla"sı olur */
      for (var ss = "", j = ib + 1; j < D.length && D[j].p === b.p && !D[j].ilk && ss.length < yz.length + 4; j++) PR[b.p].d.slice(D[j].i, D[j].s).forEach(function (x) { ss += x[0]; });
      for (var so = "", jo = ia - 1; jo >= 0 && D[jo].p === a.p && so.length < yz.length + 4; jo--) so = PR[a.p].d.slice(D[jo].i, D[jo].s).map(function (x) { return x[0]; }).join("") + so;
      if (so.length > 2 && benzer(yz, so, 1) >= .7) {
        H0 = H0.filter(function (h) { return h.w !== w && !(h.w === w - 1 && h.t1 != null && h.t1 > sn(D[jo + 1]) - .12); }); H0.push({ w: w, sv: 1, tur: "fazla", ol: "", du: du, f: 9, t0: sn(a), t1: sn(b, 1), ara: 1 }); return;
      }
      if (w && KE[w - 1].ay === KE[w].ay && ss.length > 2 && benzer(yz, ss, 1) >= .7) {
        H0 = H0.filter(function (h) { return h.w !== w && !(h.w === w - 1 && h.t1 != null && h.t1 > sn(a) - .12); }); H0.push({ w: w - 1, sv: 1, tur: "fazla", ol: "", du: du, f: 9, t0: sn(a), t1: sn(b, 1), ara: 1 }); return;
      }
      H0 = H0.filter(function (h) { return h.w !== w; }); H0.push({ w: w, sv: 1, tur: "atla", ol: "", du: du, f: 9, t0: sn(a), t1: sn(b, 1) });
    });
    H0.forEach(function (h) { delete h.zi; });
    /* kalkale harfinin sert eşi onun yerine değil yanına düşmüşse ("lekad" yerine "lekat": "Te fazla" çıkmış, kaf ile dal birlikte boyanmıştı; 36:7, kullanıcı bildirdi, 02.01.2027): fazla harf yoktur, kalkale harfi yanlıştır */
    H0.slice().forEach(function (h) {
      if (h.tur !== "harf+" || h.y == null || H0.indexOf(h) < 0) return; var w = ham.slice(KE[h.w].bas, KE[h.w + 1] ? KE[h.w + 1].bas : ham.length), d = String(h.du).charAt(0), y = [h.y, h.y + 1, h.y + 2].filter(function (i) {
        return w[i + 1] === "ڇ" && KLK[w[i] + d] && (i < h.y + 2 || "َُِ".indexOf(w[i - 1]) >= 0 && !z.some(function (x) { return x[0] >= 0 && x[1] >= 0 && R[x[0]].w === h.w && R[x[0]].i === KE[h.w].bas + i; })); })[0]; if (y == null) return;
      H0 = H0.filter(function (g) { return g === h || g.w !== h.w || g.y !== y || !/^(harf-?|kalkale)$/.test(g.tur); }); h.tur = "harf"; h.ol = w[y] + "ڇ"; h.y = y; h.sv = YAK[w[y] + d] ? 2 : 1; h.kk = h.sv; delete h.sonra; delete h.bw;
    });
    /* bag: öbür kelimenin yeri (-1 önceki, 1 sonraki) · sy: iki kelimede duyulan, aradan bölünmüş · dg: olması gereken */
    H0.forEach(function (h) {
      if (h.bw == null) { delete h.bw; return; } var a = Math.min(h.w, h.bw), b = Math.max(h.w, h.bw), S = ["", ""], k = 0, ic = false; h.bag = KE[h.bw].i - KE[h.w].i; delete h.bw;
      for (var x = 0; x < z.length; x++) { var q = z[x][0] >= 0 ? R[z[x][0]] : null, d = z[x][1] >= 0 ? D[z[x][1]] : null; if (q) { if (q.w1 > b) break; ic = q.w1 >= a; if (q.w1 === b) k = 1; } if (ic && d) S[k] += PR[d.p].d.slice(d.i, d.s).map(function (y) { return y[0]; }).join(""); }
      h.sy = S; h.dg = ham.slice(KE[a].bas, KE[b + 1] ? KE[b + 1].bas : ham.length).join("");
    });
    H0.forEach(function (h) { if (DK[h.w] && h.tur !== "belirsiz") { h.dk = 1; if (h.tur === "fazla" || h.tur === "atla" || h.f < EMIN * esik(h.sv, h.tur, h.ol, h.du)) h.em = 1; } });
    z.forEach(function (x) {
      var r = x[0] >= 0 ? R[x[0]] : null, f, c, b; if (!r || r.u || r.w === r.w1 || !/[نم]/.test(r.h) || KE[r.w].ay !== KE[r.w1].ay) return;
      b = x[1] >= 0 ? D[x[1]] : null; c = b && b.h === r.h && b.cz;
      if (!c && R[x[0] - 2] && R[x[0] - 2].h !== r.h) {   /* dönüş sayılmadıysa: aynı nefeste "mim, hareke, mim" ve sonraki kelimenin harekesi */
        var y = z.find(function (q) { return q[0] === x[0] + 1; }), j = y && y[1] >= 0 ? y[1] : -1, q = D[j - 3]; b = D[j - 1];
        if (q && D[j - 4] && D[j - 4].p === q.p && q.h === r.h && q.n < (D[j - 2].n > 1 ? 3 : 2) && b.h === r.h && D[j - 2].u && q.p === D[j].p && !q.sonu && !D[j - 2].sonu) c = D[j - 2];
      }
      if (!c) return; f = tart(PR[b.p], c.i, c.s, ""); if (f < esik(1, "hareke+", "", c.h, 1)) return;
      H0 = H0.filter(function (h) { return !(h.w === r.w1 && h.bag === -1 || h.w === r.w && (h.y === r.i - KE[r.w].bas || h.tur === "harf+" || h.tur === "hareke+")); });
      H0.push({ w: r.w, sv: 1, tur: "hareke+", cz: 1, ol: "", du: PR[b.p].d.slice(c.i, c.s).map(function (y) { return y[0]; }).join(""), y: r.i - KE[r.w].bas, f: +f.toFixed(1), t0: sn(c), t1: sn(c, 1) });
    });
    /* yer kesinleşmeden yanlış yazılmaz: geriye dönenin ilk bir iki kelimesi, okunmamış devamına yanlış harflerle yapışıyordu ("biküm"den "kâlû innâ"ya dönünce "lein lem"de "Lâm oku"; 36:18, kullanıcı bildirdi, 02.01.2027).
       Son okunan en çok beş kelimede yanlış varsa ve aynı ses geride kalan bir yere açıkça daha iyi uyuyorsa o yanlışlar kesin değildir */
    if (!ayar && !DUA) (function () {
      var sonW = R[z[son][0]].w1, k, W = [], x, j0, c0, T, c1;
      for (k = son; k >= ilk && W.length < 5; k--) if (z[k][0] >= 0 && z[k][1] >= 0 && W.indexOf(R[z[k][0]].w1) < 0) W.push(R[z[k][0]].w1);
      W.some(function (w) {
        if (!H0.some(function (h) { return h.sv === 1 && !h.em && h.w >= w && h.w <= sonW; })) return false;
        for (k = ilk; k <= son && !(z[k][0] >= 0 && R[z[k][0]].w1 >= w); k++); for (j0 = -1, c0 = 0, x = k; x <= son; x++) { if (z[x][1] >= 0 && j0 < 0) j0 = z[x][1]; c0 += z[x][0] < 0 ? .9 : z[x][1] < 0 ? .85 : bedel(R[z[x][0]], D[z[x][1]]); }
        T = j0 < 0 ? [] : D.slice(j0); if (T.length < 5 || T.length > 40) return false; x = R.findIndex(function (r) { return r.w1 >= w; }); if (x < 5) return false; c1 = hizala(R.slice(0, x), T).ucret; if (c1 > T.length * .15 || c0 - c1 < 1.5) return false;
        H0.forEach(function (h) { if (h.w >= w) h.em = h.em || 1; }); return true;
      });
    })();
    H0.forEach(function (h) { h.v = KE[h.w].v; h.i = KE[h.w].i; delete h.w; }); H0.sort(function (a, b) { return (a.t0 || 0) - (b.t0 || 0); });
    return { hata: H0, kelime: KL, uyum: uyum, ks: orta };
  }
  var X = { S: "20270103m", HZ: HZ, mel: mel, parcala: parcala, hazirla: hazirla, coz: coz, duzey: duzey, karsilastir: karsilastir, yerBul: yerBul, agir: agir, AGIR: AGIR, supheli: supheli, dogrula: dogrula, emin: emin, tekli: tekli, topla: topla, birim: birim, YAK: YAK, KLK: KLK };
  if (typeof module !== "undefined" && module.exports) module.exports = X; else G.HPOkuyus = X;
})(typeof self !== "undefined" ? self : this);
