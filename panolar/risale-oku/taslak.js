/* Taslak ses (31.12.2026, kullanıcı istedi: "hemen okuduğum an o da hızlıca yapsa"): düzelttiği kelimeyi kitapların yapay sesi telefonun içinde okur.
   okunus.js başlatır; arka planda çalışır, ses telefondan çıkmaz. Kitaba giren okunuş bu değildir.
   Ses her okuyuşta başka çıkar, kısa kelimede harf yutar ya da alakasız okur (31.12, kullanıcının şikâyeti). Onun için: kısa söz ağır okutulur, en çok dört kez okunur, dinleyici her birini
   beklenen harflerle karşılaştırır, en doğrusu verilir. Beklenen, söylenene yakınsa kitabın yazısıdır (dinleyici söyleneni de yanlış duyabiliyor), değilse söylenendir.
   Arapça: söylenen kelimeyi hafız modunun dinleyicisi (oku/okuyus/dinleyici.onnx) harflere çevirir, yapay ses okur, kısa kalan uzatmalar söylendiği kadar uzatılır.
   Türkçe: dinleyici Türkçe bilmez, okunduğu gibi yazılan yazı okunur.
   Ses: Supertonic 3 "M5" (OpenRAIL-M; taslak-lisans.txt), ağırlıkları 8 bite indirildi (102 MB; proje klasöründe okunus-duzelt/telefonda/q8.py). Dosyalar ses deposunda
   taslak/1-4.json adıyla durur (içi onnx; depo yalnız mp3 ve json adını verir), bir kez iner, Cache Storage "hp-taslak"ta kalır.
   Gelen: { indir: 1 } · { no, x: 16 kHz tek kanal ses, metin: kitaptaki yazı, tohum: kaçıncı istek } · { no, yazi, tohum } · Giden: { in: 0-1 } · { hazir: 1 } · { no, p: 0-1 } · { no, ses, hz: 44100, duy: söylenenden duyulan, oku: okunan yazı, puan: 0 en doğru } · { no, hata } */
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

/* ---------- kitabın yazısı: söylendiği gibi (seslendirme/arac/tecvid.py'nin kısası: vakıf, vasıl, şemsî lâm, lafza-i celâl, tenvin, idgam, mukattaa) ---------- */
var AD = {}; "ا أَلِفْ ل لَامْ م مِيمْ ر رَا ك كَافْ ه هَا ي يَا ع عَيْنْ ص صَادْ ح حَا س سِينْ ق قَافْ ط طَا ن نُونْ".split(" ").forEach(function (x, i, d) { if (i % 2) AD[d[i - 1]] = x; });
var SEM = "تثدذرزسشصضطظلن", U3 = /[\u064e-\u0650]/;
function kitap(t, vakif) {
  t = t.replace(/[\u0640\u200b-\u200f\u2060-\u2069\u06d6-\u06e2\u06de۞،.:]/g, function (c) { return /[\u06de۞،.:]/.test(c) ? " " : ""; }).replace(/ی/g, "ي").replace(/ک/g, "ك").replace(/ٱ/g, "ا").replace(/\s+/g, " ").trim();
  t = t.split(" ").map(function (w) { var b = w.replace(/[^\u0621-\u064a]/g, "").replace(/ى/g, "ي"); return /^(الم|الر|المص|المر|كهيعص|حم|حمعسق|عسق|طس|طسم|طه|يس|[صقن])$/.test(b) && !/[\u064b-\u0652]/.test(w.replace(/^اَ/, "")) ? b.split("").map(function (c) { return AD[c]; }).join(" ") : w; }).join(" ");
  t = t.replace(/[\u0653\u06e4\u06ec]/g, "").replace(/\u0656|\u06ea/g, "ِ").replace(/\u0657/g, "ُ").replace(/\u06e1/g, "ْ").replace(/ى(?=[\u064b-\u0651])|([\u0650]\u0651?)ى/g, "$1ي").replace(/لاَ/g, "لَا").replace(/\u0670و(?=[ةا])/g, "ٰ").replace(/و\u0670(?=[ةا])/g, "ٰ").replace(/\u0670[ىي](?=$| |[\u0621-\u064a])/g, "ٰ").replace(/ى\u0670?/g, "ٰ").replace(/\u064e?(\u0651?)\u064e?\u0670ا?/g, "$1َا").replace(/اَا|آ/g, "ءَا").replace(/([\u064b-\u0650])\u0651/g, "ّ$1");
  if (/^ال[^\u064b-\u0650]/.test(t)) t = "اَ" + t.slice(1);
  t = t.replace(/للّ?َ?ا?ه/g, "للَّاه").replace(/(^| )(اَ?)للَّاه/g, "$1$2للَّاه").replace(/لْ?للَّاه/g, "للَّاه").replace(/لِللَّاه/g, "لِلَّاه").replace(/اَللَّاه/g, "اَلَّاه").replace(/([^َ])اللَّاه/g, "$1الَّاه");
  if (vakif) t = t.replace(/ةً$/, "ة").replace(/ًا?$/, "َا").replace(/ة?[\u064c-\u0650]?$/, function (m) { return m[0] === "ة" ? "هْ" : m ? "ْ" : ""; });
  t = t.replace(/([\u064b-\u064d])ا?(?= |$)/g, function (m) { return "\u064e\u064f\u0650"["\u064b\u064c\u064d".indexOf(m[0])] + "نْ"; }).replace(/ة/g, "ت");
  t = t.replace(new RegExp("نْ? ([يرملون])", "g"), function (m, c, i, s) { return /[\u064e-\u0650]/.test(s[i - 1]) ? " " + c + "\u0001" : m; }).replace(/نْ (ب)/g, "مْ $1").replace(/([يرملون])\u0001ّ?/g, "$1ّ");
  t = t.replace(new RegExp("(^| |[وفبك][\u064e\u0650])(اَ?)لْ?([" + SEM + "])ّ?", "g"), function (m, a, e, c, i, s) { return e === "ا" || a !== "" ? (s[i + m.length] === "ّ" || /ّ$/.test(m)) ? a + e + c + "ّ" : m : /ّ$/.test(m) ? e + c + "ّ" : m; }).replace(/لِلْ?([تثدذرزسشصضطظن])ّ/g, "لِ$1ّ");
  t = t.replace(/اْ/g, "أْ").replace(/([\u064e-\u0650])[اوي]? اَ?(?=ل[ّْ])/g, "$1 ا").replace(/([\u064e-\u0650])[اوي]? ا(?=[^ل][ّْ])/g, "$1").replace(/ اَ(?=ل\u064e?ّ)/g, " ا").replace(/([\u064e-\u0650])[اوي]? ا(?=[^ ]\u064e?ّ)/g, "$1").replace(/نْ(?=ب)/g, "مْ").replace(/([\u064e-\u0650]ه)([\u064f\u0650])(?= [^ا ][\u064e-\u0650]| [أإء])/g, function (m, a, b) { return m + (b === "ُ" ? "و" : "ي"); }).replace(/ْ ا(?=.[ّْ])/g, "ِ").replace(/((?:^| )(?:[وف]\u064e|[بل]\u0650))ا(?=.\u064e?[ّْ])/g, "$1");
  return t.replace(/ا([\u064e\u064f])/g, "أ$1").replace(/اِ/g, "إِ").replace(/^ا(?=.[ْ])/, "إِ").replace(/ئ(?=[\u064e-\u0650])|ؤ(?=[\u064e-\u0650])/g, "ء");
}
/* okunacak yazıdan dinleyicinin duyması gereken harfler */
function harf(t) {
  var o = "", i, c, s; t = t.replace(/([\u064e-\u0650]) ا(?=لْ)/g, "$1").replace(/ /g, "").replace(/ى/g, "ا").replace(/ة/g, "ت").replace(/آ/g, "ءَا").replace(/[أإؤئ]/g, "ء").replace(/ا(?=[\u064e-\u0650])/g, "ء").replace(/([\u064e-\u0650])ّ/g, "ّ$1");
  for (i = 0; i < t.length; i++) { c = t[i]; s = t[i + 1] || ""; if (c === "ْ") continue; if (c === "ّ") { o += o.slice(-1); continue; } if (c === "ا" || (c === "و" && t[i - 1] === "ُ" || c === "ي" && t[i - 1] === "ِ") && !U3.test(s) && s !== "ّ") { o += c === "ا" ? "ا" : c === "و" ? "ۥ" : "ۦ"; continue; } o += c; }
  return o;
}
/* karşılaştırılacak birimler: { h: harf, n: şeddeli ya da uzun mu }; hareke ile uzatması bir birimdir */
function birle(d) {
  var o = [], H = { "ا": "َ", "ۥ": "ُ", "ۦ": "ِ" }; d = d.replace(/[ڇ۪ـٲؙۜ]/g, "").replace(/ں/g, "ن").replace(/۾/g, "م");
  Array.from(d).forEach(function (c) { var s = o[o.length - 1], u = H[c]; if (u) { if (s && s.h === u) s.n = 1; else o.push({ h: u, n: 1 }); } else if (s && s.h === c) s.n = /[نم]/.test(c) ? 0 : 1; else o.push({ h: c, n: 0 }); }); return o;
}
var YAK = {}; "سص تط دض دت زظ ذظ ذز ثس هح كق ءع حخ ثت ذد ضظ غق سز طق نم".split(" ").forEach(function (p) { YAK[p] = YAK[p[1] + p[0]] = 1; });
/* 0: aynı, 1: hiç benzemiyor; sondaki kısa hareke sayılmaz (dinleyici onu kaçırıyor) */
function fark(bek, duy) {
  var S = /[\u064e-\u0650]$/, A = birle(bek.replace(S, "")), C = birle(duy.replace(S, "")), n = A.length, m = C.length, i, j, p = [], q; if (!n) return 1; for (j = 0; j <= m; j++) p[j] = j;
  for (i = 1; i <= n; i++) { q = [i]; for (j = 1; j <= m; j++) { var a = A[i - 1], c = C[j - 1]; q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a.h === c.h ? a.n !== c.n ? .3 : 0 : YAK[a.h + c.h] ? .5 : 1)); } p = q; }
  return p[m] / n;
}
/* söylenene göre okunacak yazı ve beklenen harfler: kitabın yazısı durularak ya da geçilerek; ikisi de uzaksa söylenen */
function hedef(d, metin) {
  var y = yaziya(d), o = { y: y, b: d, f: metin ? .45 : -1 }; if (metin) [1, 0].forEach(function (v) { var k = kitap(metin, v), f = fark(harf(k), d) + (U3.test(k.slice(-1)) === U3.test(d.slice(-1)) ? 0 : .02); if (/^[\u0621-\u0652 ]+$/.test(k) && f < o.f) o = { y: k, b: harf(k), f: f }; }); return o;
}
var TR = {}; "a َ e َ â َا ı ِ i ِ î ِۦ o ُ ö ُ u ُ ü ُ û ُۥ b ب c ج ç ج d د f ف g ك ğ غ h ه j ز k ك l ل m م n ن p ب r ر s س ş ش t ت v و y ي z ز ' ء q ق x خ w و".split(" ").forEach(function (x, i, d) { if (i % 2) TR[d[i - 1]] = x; });
function trHarf(t) { return Array.from(t.toLocaleLowerCase("tr").normalize("NFC")).map(function (c) { return TR[c] || ""; }).join("").replace(/(^|[\u064e-\u0650اۥۦ])(?=[\u064e-\u0650])/g, "$1ء"); }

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

/* birkaç kez okur (dinleyicisi zayıf olduğu için Türkçeyi en çok iki kez), en doğrusunu verir: { w, L: duyulan, f: fark }. Doğru çıkınca durur; süre de sınırlı (yavaş telefon) */
var HIZ = [.7, .62, .78, .7], ENCOK = 4, SURE = 16000;
function sec(yazi, dil, bek, tur, il) {
  var iyi = null, t0 = Date.now(), kisa = birle(bek).length < 14;
  return (function dene(k) {
    return oku(yazi, dil, kisa ? HIZ[k] + (dil === "tr" ? .1 : 0) : .85 - .05 * (k % 2), tur * ENCOK + k, function (p) { il(Math.min(.98, (k + p) / (k + 1.5))); }).then(function (w) { return dinle(indir16(w)).then(function (L) {
      var f = fark(bek, L.map(function (q) { return q[0]; }).join("")); if (!iyi || f < iyi.f) iyi = { w: w, L: L, f: f };
      var gec = Date.now() - t0; return iyi.f < (k > 1 ? .2 : .07) || k + 1 >= (dil === "tr" ? 2 : ENCOK) || gec * (k + 2) / (k + 1) > SURE ? iyi : dene(k + 1);
    }); });
  })(0);
}

var sira = Promise.resolve();
onmessage = function (e) {
  var g = e.data;
  if (g.indir) { ac().then(function () { postMessage({ hazir: 1 }); }, function (h) { postMessage({ hata: String(h && h.message || h) }); }); return; }
  sira = sira.then(ac).then(function () {
    var il = function (p) { postMessage({ no: g.no, p: p }); }; il(0);
    if (!g.x) return sec(g.yazi, "tr", trHarf(g.yazi), g.tohum || 0, il).then(function (s) { return { w: s.w, duy: "", puan: s.f }; });
    return dinle(g.x).then(function (SL) {
      var d = SL.map(function (q) { return q[0]; }).join(""), h; if (yaziya(d).length < 2) throw new Error("duyulmadı"); h = hedef(d, g.metin);
      return sec(h.y, "ar", h.b, g.tohum || 0, il).then(function (s) { return { w: uzat(s.w, SL, s.L), duy: yaziya(d).replace(/([اوي])\1+/g, "$1"), oku: h.y, puan: s.f }; });
    });
  }).then(function (z) { postMessage({ no: g.no, ses: z.w, hz: HZ, duy: z.duy, oku: z.oku, puan: z.puan }, [z.w.buffer]); }, function (h) { postMessage({ no: g.no, hata: String(h && h.message || h) }); });
};
