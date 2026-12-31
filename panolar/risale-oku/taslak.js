/* Taslak ses (31.12.2026, kullanıcı istedi: "hemen okuduğum an o da hızlıca yapsa"): düzelttiği kelimeyi kitapların yapay sesi telefonun içinde okur.
   okunus.js başlatır; arka planda çalışır, ses telefondan çıkmaz. Kitaba giren okunuş bu değildir: burada bir kez, seçilmeden okunur.
   Arapça: söylenen kelimeyi hafız modunun dinleyicisi (oku/okuyus/dinleyici.onnx) harflere çevirir, yapay ses onu okur, kısa kalan uzatmalar söylendiği kadar uzatılır.
   Türkçe: dinleyici Türkçe bilmez, okunduğu gibi yazılan yazı okunur.
   Ses: Supertonic 3 "M5" (OpenRAIL-M; taslak-lisans.txt), ağırlıkları 8 bite indirildi (102 MB; proje klasöründe okunus-duzelt/telefonda/q8.py). Dosyalar ses deposunda
   taslak/1-4.json adıyla durur (içi onnx; depo yalnız mp3 ve json adını verir), bir kez iner, Cache Storage "hp-taslak"ta kalır.
   Gelen: { indir: 1 } · { no, x: 16 kHz tek kanal ses, tohum } · { no, yazi, tohum } · Giden: { in: 0-1 } · { hazir: 1 } · { no, p: 0-1 } · { no, ses, hz: 44100, duy } · { no, hata } */
importScripts("../oku/okuyus/ort.js?v=1", "../oku/okuyus/cekirdek.js?v=20261231g");
var K = self.HPOkuyus, OK = new URL("../oku/okuyus/", self.location.href).href, DEPO = "https://okuma-ses.ubeydpolat.workers.dev/taslak/", V = 1, HZ = 44100, KP = 3072, EN = 144, ADIM = 8;
/* kap, adres, boy */
var D = [["hp-okuyus", OK + "ort-wasm-simd-threaded.wasm?v=1", 14848852], ["hp-okuyus", OK + "dinleyici.onnx?v=2", 23173931], ["hp-taslak", DEPO + "1.json?m=" + V, 1.2e6], ["hp-taslak", DEPO + "2.json?m=" + V, 9.6e6], ["hp-taslak", DEPO + "3.json?m=" + V, 65.4e6], ["hp-taslak", DEPO + "4.json?m=" + V, 25.7e6]];
var TOP = D.reduce(function (t, d) { return t + d[2]; }, 0), otr = null, S = {}, B = null;

function al(d, bas) {
  return caches.open(d[0]).catch(function () { return null; }).then(function (c) { return (c ? c.match(d[1]) : Promise.resolve()).then(function (y) {
    if (y) return y.arrayBuffer();
    return fetch(d[1]).then(function (r) {
      if (!r.ok) throw new Error("inmedi"); if (!r.body) return r.arrayBuffer();
      var o = r.body.getReader(), P = [], n = 0;
      return (function dahasi() { return o.read().then(function (z) { if (z.done) return new Blob(P).arrayBuffer(); P.push(z.value); n += z.value.length; postMessage({ in: (bas + Math.min(n, d[2])) / TOP }); return dahasi(); }); })();
    }).then(function (b) { return (c ? c.put(d[1], new Response(b.slice(0))).catch(function () {}) : Promise.resolve()).then(function () { return b; }); });
  }); });
}
function ac() {
  if (otr) return otr; var w = self.ort.env.wasm, bas = 0, ad = ["", "duy", "sure", "yazi", "adim", "ses"]; w.numThreads = 1; w.wasmPaths = OK;
  otr = D.reduce(function (p, d, i) {
    return p.then(function () { return al(d, bas); }).then(function (b) { bas += d[2]; postMessage({ in: bas / TOP }); if (!i) { w.wasmBinary = b; return; } return self.ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ["wasm"] }).then(function (s) { S[ad[i]] = s; }); });
  }, fetch("taslak-ses.json?v=" + V).then(function (r) { if (!r.ok) throw new Error("inmedi"); return r.json(); }).then(function (j) { B = j; }));
  otr.catch(function () { otr = null; }); return otr;
}
var T = function (t, v, d) { return new self.ort.Tensor(t, v, d); }, F = function (v) { return T("float32", new Float32Array([v]), [1]); }, bir = function (n) { return T("float32", new Float32Array(n).fill(1), [1, 1, n]); }, ilk = function (o) { return o[Object.keys(o)[0]]; };

/* ---------- söyleneni harflere çevirme ---------- */
function dinle(x) {
  var m = K.mel(K.hazirla(x, { a: 0, b: x.length }));
  return S.duy.run({ mel: T("float32", m.v, [1, 80, m.n]), riwaya: T("int64", BigInt64Array.from([BigInt(0)]), [1]) }).then(function (y) { return K.coz(y.logprobs.data, y.logprobs.dims[1]).map(function (q) { return [q[0], q[1] * .02 - .4]; }); });   /* [harf, saniye] */
}
var UZ = "اۥۦ", HF = "ءبتثجحخدذرزسشصضطظعغفقكلمنهوي";
/* dinleyicinin işaretlerinden yapay sesin okuyacağı harekeli yazı; dört ve üstü uzatmada harf üç kez yazılır ki biraz uzasın */
function yaziya(d) {
  var h = "[" + HF + "]";
  return d.replace(/[ڇ۪ـٲؙۜ]/g, "").replace(/ں/g, "ن").replace(/۾/g, "م")
    .replace(/ا+|ۥ+|ۦ+/g, function (m) { return String.fromCharCode(UZ.indexOf(m[0]) + 1).repeat(m.length > 3 ? 3 : 1); })
    .replace(new RegExp("(" + h + ")\\1+", "g"), "$1ّ").replace(new RegExp(h + "(?=" + h + "|$)", "g"), "$&ْ")
    .replace(/\u0001/g, "ا").replace(/\u0002/g, "و").replace(/\u0003/g, "ي");
}

/* ---------- okutma ---------- */
function rasgele(t) { return function () { t = t + 0x6D2B79F5 | 0; var a = Math.imul(t ^ t >>> 15, 1 | t); a = a + Math.imul(a ^ a >>> 7, 61 | a) ^ a; return ((a ^ a >>> 14) >>> 0) / 4294967296; }; }
function oku(yazi, dil, hiz, tohum, ilerle) {
  var L = Array.from("<" + dil + ">" + yazi.normalize("NFKD").replace(/\s+/g, " ").trim().replace(/([^.!?])$/, "$1.") + "</" + dil + ">").map(function (c) { return B.i[c]; }).filter(function (k) { return k != null; });
  var n = L.length, id = T("int64", BigInt64Array.from(L.map(BigInt)), [1, n]), tm = bir(n), st = T("float32", Float32Array.from(B.t), [1, 50, 256]), r = rasgele(tohum + 1), em;
  return S.yazi.run({ text_ids: id, style_ttl: st, text_mask: tm }).then(function (y) { em = ilk(y); return S.sure.run({ text_ids: id, style_dp: T("float32", Float32Array.from(B.d), [1, 8, 16]), text_mask: tm }); }).then(function (y) {
    var u = Math.max(1, Math.floor((ilk(y).data[0] / hiz * HZ + KP - 1) / KP)), a = new Float32Array(EN * u), lm = bir(u); for (var i = 0; i < a.length; i++) a[i] = Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());
    return (function adim(k, xt) {
      ilerle(k / (ADIM + 1)); if (k === ADIM) return S.ses.run({ latent: xt });
      return S.adim.run({ noisy_latent: xt, text_emb: em, style_ttl: st, text_mask: tm, latent_mask: lm, current_step: F(k), total_step: F(ADIM) }).then(function (z) { return adim(k + 1, ilk(z)); });
    })(0, T("float32", a, [1, EN, u]));
  }).then(function (y) { return kirp(ilk(y).data); });
}
function kirp(w) {   /* baştaki ve sondaki sessizlik */
  var n = w.length, a = 0, b = n, h = 441, e = 0, i, g = function (p) { var s = 0; for (var j = p; j < p + h && j < n; j++) s += w[j] * w[j]; return Math.sqrt(s / h); }; for (i = 0; i < n; i += h) e = Math.max(e, g(i));
  while (a + h < b && g(a) < e * .02) a += h; while (b - h > a && g(b - h) < e * .02) b -= h; return w.slice(Math.max(0, a - 4 * h), Math.min(n, b + 8 * h));
}
/* 16 kHz'e indirme: komşuların ortalaması yeter, yalnız dinleyici içindir */
function indir16(w) { var o = new Float32Array(Math.floor(w.length * 16000 / HZ)), k = HZ / 16000; for (var i = 0; i < o.length; i++) { var a = Math.floor(i * k), b = Math.min(w.length, Math.ceil((i + 1) * k)), s = 0; for (var j = a; j < b; j++) s += w[j]; o[i] = s / (b - a); } return o; }

/* ---------- uzatma ---------- */
/* [{ h: ünsüz ya da hareke + uzunluk, a, b: saniye, u: uzatma mı, n }] */
function birimler(L, son) {
  var o = []; L.forEach(function (x) { var s = o[o.length - 1]; if (x[0] === "ڇ") return; if (s && s.h === x[0]) { s.n++; return; } o.push({ h: x[0], a: x[1], n: 1, u: UZ.indexOf(x[0]) >= 0 }); });
  o.forEach(function (x, i) { x.b = o[i + 1] ? o[i + 1].a : son; }); return o;
}
/* söylenen ile okunanın aynı uzatmaları: en uzun ortak dizi */
function esle(A, C) {
  var n = A.length, m = C.length, M = [], i, j, o = []; for (i = n; i >= 0; i--) { M[i] = []; for (j = m; j >= 0; j--) M[i][j] = i === n || j === m ? 0 : A[i].h === C[j].h ? M[i + 1][j + 1] + 1 : Math.max(M[i + 1][j], M[i][j + 1]); }
  for (i = j = 0; i < n && j < m;) if (A[i].h === C[j].h) { o.push([A[i++], C[j++]]); } else if (M[i + 1][j] >= M[i][j + 1]) i++; else j++; return o;
}
/* a-b arası (örnek) ek kadar uzar: 40 ms'lik parçalar, dalgası en iyi uyan yerden, yarı yarıya bindirilerek eklenir */
function esnet(w, a, b, ek) {
  var P = 1764, Y = P / 2, hed = b - a + ek, o = new Float32Array(hed + P), k = 0, i, t, on = null; if (b - a < P * 2) return w;
  for (k = 0; k * Y < hed; k++) {
    var ist = a + Math.round(k * Y * (b - a - P) / Math.max(1, hed - Y)), en = -Infinity, y = ist;
    if (on !== null) for (t = -Y / 2; t <= Y / 2; t += 3) { var q = ist + t, s = 0, e = 1e-9; if (q < a || q + P > b) continue; for (i = 0; i < Y; i += 4) { s += w[on + Y + i] * w[q + i]; e += w[q + i] * w[q + i]; } s /= Math.sqrt(e); if (s > en) { en = s; y = q; } }
    y = Math.max(a, Math.min(b - P, y));
    for (i = 0; i < P; i++) if (k * Y + i < o.length) o[k * Y + i] += w[y + i] * (k || i >= Y ? .5 - .5 * Math.cos(2 * Math.PI * (i + .5) / P) : 1);
    on = y;
  }
  var z = new Float32Array(w.length + ek), g = 441; z.set(w.subarray(0, a)); z.set(o.subarray(0, hed), a); z.set(w.subarray(b), a + hed);
  for (i = 0; i < g; i++) { var c = i / g; z[a + hed - g + i] = o[hed - g + i] * (1 - c) + w[b - g + i] * c; }
  return z;
}
function uzat(w, SL, OL) {
  var E = esle(birimler(SL, SL.length ? SL[SL.length - 1][1] + .3 : 0), birimler(OL, OL.length ? OL[OL.length - 1][1] + .3 : 0)).filter(function (e) { return e[0].u && e[0].n > 2; }).reverse();   /* sondan başa: öndeki yerler kaymasın */
  E.forEach(function (e) {
    var ist = Math.min(2.2, e[0].b - e[0].a), var_ = e[1].b - e[1].a, a = Math.round((e[1].a + .02) * HZ), b = Math.round((e[1].b - .05) * HZ), ek = Math.round((ist - var_) * HZ);
    if (ek > HZ * .08 && b - a > HZ * .08) w = esnet(w, Math.max(0, a), Math.min(w.length, b), Math.min(ek, (b - a) * 5));
  });
  return w;
}

var sira = Promise.resolve();
onmessage = function (e) {
  var g = e.data;
  if (g.indir) { ac().then(function () { postMessage({ hazir: 1 }); }, function (h) { postMessage({ hata: String(h && h.message || h) }); }); return; }
  sira = sira.then(ac).then(function () {
    var il = function (p) { postMessage({ no: g.no, p: p }); }; il(0);
    if (!g.x) return oku(g.yazi, "tr", .9, g.tohum || 0, il).then(function (w) { return { w: w, duy: "" }; });
    return dinle(g.x).then(function (SL) {
      var y = yaziya(SL.map(function (q) { return q[0]; }).join("")); if (y.length < 2) throw new Error("duyulmadı");
      return oku(y, "ar", .85, g.tohum || 0, il).then(function (w) { return dinle(indir16(w)).then(function (OL) { return { w: uzat(w, SL, OL), duy: y.replace(/([اوي])\1+/g, "$1") }; }); });
    });
  }).then(function (z) { postMessage({ no: g.no, ses: z.w, hz: HZ, duy: z.duy }, [z.w.buffer]); }, function (h) { postMessage({ no: g.no, hata: String(h && h.message || h) }); });
};
