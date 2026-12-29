/* Hoca kaydı: bir ayetin ham sesini (Float32) olduğu gibi mp3'e çevirir. Ses eğitiminde kullanılacağı için temizleme, ton ve
   yükseltme YAPILMAZ (okuyucuların kaydı öyle değil: oku/seskayit-mp3.js). Her ayet kendi başına bir mp3'tür, uç uca eklenebilir. */
importScripts("../oku/lame.js?v=20261229a");
onmessage = function (e) {
  var f = e.data.f, k = new lamejs.Mp3Encoder(1, e.data.hz, 192), B = [], boy = 0, N = 1152;
  var ekle = function (x) { if (x.length) { B.push(new Uint8Array(x)); boy += x.length; } };
  for (var i = 0; i < f.length; i += N) {
    var s = new Int16Array(N); for (var j = 0; j < N && i + j < f.length; j++) s[j] = Math.max(-1, Math.min(1, f[i + j])) * 32767;
    ekle(k.encodeBuffer(s));
  }
  ekle(k.flush()); var u = new Uint8Array(boy), y = 0; B.forEach(function (x) { u.set(x, y); y += x.length; });
  postMessage({ m: u.buffer }, [u.buffer]);
};
