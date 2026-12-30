/* Ses kaydı: mikrofondan gelen ham sesi arka planda güzelleştirip mp3'e çevirir (seskayit.js başlatır).
   Telefonun kendi hışırtı azaltması ve ses yükseltmesi kapatılır (2026-12-29): biri sesi boğuk, robot gibi yapıyor, öbürü her
   duraklamada hışırtıyı yükseltiyordu. Onların yerine sırayla:
     1. 70 Hz altındaki uğultu ve masa titreşimi kesilir
     2. odanın yankısı azaltılır (yankiKes)
     3. RNNoise konuşmayı gürültüden ayırır; ses tabii kalsın diye ham sesin beşte biri (HAM) geri katılır
     4. ton: boğukluk biraz kısılır, netlik ve sıcaklık hafifçe açılır
     5. duraklamalardaki hışırtı azıcık kısılır, susturulmaz
     6. ses düzeyi yavaşça ortak düzeye getirilir (yalnız kişi okurken ölçülür), yüksek yerler hafifçe bastırılır
     7. tepeler yumuşakça sınırlanır, ses patlamaz
   Bu ayarı kullanıcı dinleyip seçti (7. numune, 2026-12-29); değiştirirken numune dinletilsin.
   Gelen: {b: örnek hızı, p: ses kapısı} başla · {d: 1} parçayı kapat (duraklatma, bitirme).
          {c: ses kapısı}: kontrol modu (okuyus/isci.js) da dinlesin; {c: null} bıraksın.
   Giden: {t: bu parçada geçen saniye, v: ses yüksekliği 0-1, h: gelen ham sesin yüksekliği} · {m: mp3 baytları} · {k: 1} parça kapandı. */
importScripts("lame.js?v=20261229a");
try { importScripts("seskayit-temiz.js?v=20261229a"); } catch (e) {}   /* gelmezse temizlemeden kaydeder */
var K = 480, HAM = .2, SUS = .85, HEDEF = .1, ENAZ = .5, ENCOK = 16, TEPE = .84, YANKI = 1.8, YTABAN = .3;   /* K: 10 ms (48 kHz) */
var kod = null, hiz = 48000, n = 0, B = [], boy = 0;

/* ---------- temizleme ---------- */
var R = null, yok = false;
function rn() {
  if (R || yok) return R;
  try {
    var s = atob(RNNOISE), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i);
    var bel, x = new WebAssembly.Instance(new WebAssembly.Module(u), { a: {
      b: function (a, b, c) { new Uint8Array(bel.buffer).copyWithin(a, b, b + c); },
      a: function (b) { try { bel.grow(Math.max(0, b - bel.buffer.byteLength + 65535 >>> 16)); return 1; } catch (e) { return 0; } } } }).exports;
    bel = x.c; x.d(); R = { x: x, bel: bel, yer: x.g(K * 4), d: 0 };
  } catch (e) { yok = true; }
  return R;
}
/* ikinci derece süzgeç (RBJ) */
function suzgec(b0, b1, b2, a0, a1, a2) { var x1 = 0, x2 = 0, y1 = 0, y2 = 0; return function (x) { var y = (b0 * x + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; }; }
function altKes(f) { var w = 2 * Math.PI * f / hiz, c = Math.cos(w), a = Math.sin(w) / 1.4142; return suzgec((1 + c) / 2, -1 - c, (1 + c) / 2, 1 + a, -2 * c, 1 - a); }
function tizAc(f, db) {
  var A = Math.pow(10, db / 40), w = 2 * Math.PI * f / hiz, c = Math.cos(w), k = 2 * Math.sqrt(A) * Math.sin(w) / 1.4142;
  return suzgec(A * (A + 1 + (A - 1) * c + k), -2 * A * (A - 1 + (A + 1) * c), A * (A + 1 + (A - 1) * c - k), A + 1 - (A - 1) * c + k, 2 * (A - 1 - (A + 1) * c), A + 1 - (A - 1) * c - k);
}
function tepeAc(f, q, db) { var A = Math.pow(10, db / 40), w = 2 * Math.PI * f / hiz, c = Math.cos(w), a = Math.sin(w) / 2 / q; return suzgec(1 + a * A, -2 * c, 1 - a * A, 1 + a / A, -2 * c, 1 - a / A); }
/* oda yankısı: her tonun 50 ms önceki gücünden arkada kalan yankı tahmin edilip çıkarılır; süren sese dokunmaz, sönen kuyruğu kısar. 20 ms pencere, 10 ms adım */
var FN = 1024, PEN = new Float32Array(2 * K), KC = new Float32Array(FN / 2), KS = new Float32Array(FN / 2), Y;
for (var pi = 0; pi < 2 * K; pi++) PEN[pi] = Math.sin(Math.PI * (pi + .5) / (2 * K));
for (pi = 0; pi < FN / 2; pi++) { KC[pi] = Math.cos(2 * Math.PI * pi / FN); KS[pi] = Math.sin(2 * Math.PI * pi / FN); }
function fft(r, m) {
  var COS = KC, SIN = KS, FN = 1024;
  for (var i = 1, j = 0; i < FN; i++) { var b = FN >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { var q = r[i]; r[i] = r[j]; r[j] = q; q = m[i]; m[i] = m[j]; m[j] = q; } }
  for (var L = 2; L <= FN; L <<= 1) for (var h = L >> 1, s = FN / L, a = 0; a < FN; a += L) for (var k = 0; k < h; k++) {
    var c = COS[k * s], d = -SIN[k * s], x = r[a + k + h] * c - m[a + k + h] * d, y = r[a + k + h] * d + m[a + k + h] * c;
    r[a + k + h] = r[a + k] - x; m[a + k + h] = m[a + k] - y; r[a + k] += x; m[a + k] += y; }
}
function yankiKur() { Y = { on: new Float32Array(K), art: new Float32Array(K), g: [], p: new Float32Array(FN / 2 + 1), k: new Float32Array(FN / 2 + 1).fill(1), n: 0 }; for (var i = 0; i < 6; i++) Y.g.push(new Float32Array(FN / 2 + 1)); }
function yankiKes(f) {
  var r = new Float32Array(FN), m = new Float32Array(FN), i, o = new Float32Array(K), H = FN / 2;
  for (i = 0; i < K; i++) { r[i] = Y.on[i] * PEN[i]; r[K + i] = f[i] * PEN[K + i]; } Y.on = f; fft(r, m);
  var esk = Y.g[(Y.n + 1) % 6], yer = Y.g[Y.n % 6]; Y.n++;   /* esk: 5 parça (50 ms) önceki güç */
  for (i = 0; i <= H; i++) {
    var w = r[i] * r[i] + m[i] * m[i]; Y.p[i] += (w - Y.p[i]) * .5; yer[i] = Y.p[i];
    var g = Math.sqrt(Math.max(YTABAN * YTABAN, 1 - YANKI * .25 * esk[i] / (Y.p[i] + 1e-12))); Y.k[i] += (g - Y.k[i]) * (g > Y.k[i] ? .7 : .35);
  }
  for (i = 0; i <= H; i++) { g = (Y.k[Math.max(0, i - 1)] + 2 * Y.k[i] + Y.k[Math.min(H, i + 1)]) / 4; r[i] *= g; m[i] *= g; if (i && i < H) { r[FN - i] = r[i]; m[FN - i] = -m[i]; } }
  for (i = 0; i < FN; i++) m[i] = -m[i]; fft(r, m);
  for (i = 0; i < K; i++) { o[i] = Y.art[i] + r[i] / FN * PEN[i]; Y.art[i] = r[K + i] / FN * PEN[K + i]; } return o;
}
var sicak, bogaz, onde, sik = 0;
var hp, tiz, gecen, gec, kaz = 0, sesli = 0, sinir = 1, once, bos = 0, kis = 1;   /* kaz: ses düzeyi kazancı; duraklatınca unutulmaz */
function kur() {
  yankiKur(); sicak = tepeAc(140, .8, 1.5); bogaz = tepeAc(320, .9, -3); onde = tepeAc(3200, .8, 3); sik = 0;
  hp = altKes(70); tiz = tizAc(4000, 1); gecen = new Float32Array(K); gec = new Float32Array(K); sinir = 1; kis = 1; bos = 0; once = kaz || 1;
  if (hiz === 48000 && rn()) { if (R.d) R.x.h(R.d); R.d = R.x.f(0); }
}
/* 10 ms'lik parça; çıkan ses 20 ms geridedir */
function temizle(f) {
  var i, v = 0, ses = 1, o = new Float32Array(K), g = 0;
  for (i = 0; i < K; i++) f[i] = hp(f[i]);
  f = yankiKes(f);
  if (R && R.d) {
    var H = new Float32Array(R.bel.buffer, R.yer, K); for (i = 0; i < K; i++) H[i] = f[i] * 32768;
    ses = R.x.j(R.d, R.yer, R.yer); H = new Float32Array(R.bel.buffer, R.yer, K);
    for (i = 0; i < K; i++) o[i] = H[i] / 32768 * (1 - HAM) + gecen[i] * HAM;   /* RNNoise bir parça geriden verir */
    gecen = f;
  } else o = f;
  for (i = 0; i < K; i++) { o[i] = tiz(onde(bogaz(sicak(o[i])))); g += o[i] * o[i]; } g = Math.sqrt(g / K);
  /* düzey: okunan yerlerin ortalaması HEDEF'e yavaşça yaklaşır; ilk saniyelerde daha çabuk */
  if (ses > .8 && g > .0008) {
    var ist = Math.max(ENAZ, Math.min(ENCOK, HEDEF / g)); if (!kaz) kaz = Math.min(ist, 6); sesli++;
    kaz *= Math.pow(ist / kaz, sesli < 200 ? .02 : .003);
  }
  /* duraklamada kalan hışırtı yavaşça biraz daha kısılır (en çok 1,5 dB); yalnız hem söz yok hem ses çok kısıkken, okuma başlayınca hemen açılır */
  if (ses > .3 || g * (kaz || 1) > .012) { bos = 0; kis += (1 - kis) * .6; } else if (++bos > 12) kis += (SUS - kis) * .06;
  /* yakından okunmuş gibi dolgun ses: yüksek yerler hafifçe bastırılır (2:1), bütünü yükselir */
  var d = 20 * Math.log10(g * (kaz || 1) + 1e-6) + 22, isk = d > 0 ? d / 2 : 0; sik += (isk - sik) * (isk > sik ? .5 : .08);
  var son = (kaz || 1) * kis * Math.pow(10, (2 - sik) / 20), c = new Float32Array(K);
  for (i = 0; i < K; i++) { o[i] *= once + (son - once) * i / K; var m = Math.abs(o[i]); if (m > v) v = m; } once = son;
  /* sınırlayıcı: gelecek parçanın tepesi önceden bilindiği için kazanç yumuşakça iner, çıkar */
  var ger = v > TEPE ? TEPE / v : 1, hed = Math.min(ger, sinirG), a = sinir; sinirG = ger;
  if (hed > a) hed = a + (hed - a) * .08;
  for (i = 0; i < K; i++) c[i] = gec[i] * (a + (hed - a) * i / K);
  sinir = hed; gec = o; return c;
}
var sinirG = 1, art = new Float32Array(K), artN = 0;

/* kontrol modu: temizlenmiş ses 16 kHz'e indirilip dinleyiciye de verilir. Saati mp3'ün çözülmüş hâliyle aynı tutulur (baştaki kodlama gecikmesi, sondaki dolgu):
   bitince aynı kayıt dosyadan okunurken dinlenmiş nefesler yerinde bulunsun */
var KP = null, GEC = 1105, SZ = new Float32Array(63), kx = new Float32Array(16384), kd = 0, kp = 31, kn = 0, kb = 0;
(function () { for (var i = 0, t = 0; i < 63; i++) { var x = i - 31; SZ[i] = (x ? Math.sin(Math.PI * .3 * x) / (Math.PI * x) : .3) * (.54 + .46 * Math.cos(Math.PI * x / 31.5)); t += SZ[i]; } for (i = 0; i < 63; i++) SZ[i] /= t; })();
function kBasla() { kx.fill(0); kd = 31 + GEC; kp = 31; kn = GEC; kb = 0; }
function kVer() {
  var r = hiz / 16000, o = new Float32Array(Math.max(0, Math.ceil((kd - 32 - kp) / r))), k = 0, j;
  for (; kp + 32 < kd && k < o.length; kp += r) { var i = Math.floor(kp), f = kp - i, a = 0, b = 0; for (j = 0; j < 63; j++) a += SZ[j] * kx[i + j - 31]; if (f > .001) { for (j = 0; j < 63; j++) b += SZ[j] * kx[i + j - 30]; a += (b - a) * f; } o[k++] = a; }
  var at = Math.floor(kp) - 31; kx.copyWithin(0, at, kd); kd -= at; kp -= at; if (k) { o = o.slice(0, k); KP.postMessage(o, [o.buffer]); }
}
function kAl(c) { if (!KP) return; kx.set(c, kd); kd += c.length; kn += c.length; if (kd > 5000) kVer(); }
function kKapat() {
  if (!KP) return; var top = hiz === 48000 ? kb / 288 * 1152 : kn, bos; while (kn < top) { bos = new Float32Array(Math.min(K, top - kn)); kAl(bos); }
  kx.fill(0, kd); kd += 33; kVer(); KP.postMessage({ son: 1 });
}
function yolla() {
  if (!boy) return; var u = new Uint8Array(boy), i = 0; B.forEach(function (x) { u.set(x, i); i += x.length; }); B = []; boy = 0;
  postMessage({ m: u.buffer }, [u.buffer]);
}
function ekle(x) { if (x.length) { kb += x.length; B.push(new Uint8Array(x)); boy += x.length; } }
function yaz(c) {
  var s = new Int16Array(K), v = 0;
  for (var i = 0; i < K; i++) { var x = Math.max(-1, Math.min(1, c[i])); if (Math.abs(x) > v) v = Math.abs(x); s[i] = x * 32767; }
  kAl(c); ekle(kod.encodeBuffer(s)); return v;
}
function ses(f) {
  if (!kod) { kod = new lamejs.Mp3Encoder(1, hiz, 96); kur(); kBasla(); }
  var h = 0, v = 0;
  for (var i = 0; i < f.length; i++) { if (Math.abs(f[i]) > h) h = Math.abs(f[i]); art[artN++] = f[i]; if (artN === K) { v = Math.max(v, yaz(temizle(art))); art = new Float32Array(K); artN = 0; } }
  n += f.length;
  postMessage({ t: n / hiz, v: v, h: h }); if (boy > 12000) yolla();   /* 96 kbit/sn: saniyede bir */
}
/* içeride bekleyen son sesler de yazılır */
function kapat() { if (kod) { for (var i = 0; i < 4; i++) { yaz(temizle(art)); art = new Float32Array(K); artN = 0; } ekle(kod.flush()); kKapat(); } kod = null; n = 0; }
onmessage = function (e) {
  var x = e.data;
  if (x.p) { hiz = x.b; x.p.onmessage = function (y) { ses(y.data); }; }
  if (x.c !== undefined) KP = x.c;
  if (x.d) { kapat(); yolla(); postMessage({ k: 1 }); }
};
