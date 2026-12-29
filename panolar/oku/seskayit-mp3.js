/* Ses kaydı: mikrofondan gelen sesi arka planda mp3'e çevirir (seskayit.js başlatır).
   Gelen: {b: örnek hızı, p: ses kapısı} başla · {d: 1} parçayı kapat (duraklatma, bitirme).
   Giden: {t: bu parçada geçen saniye, v: ses yüksekliği 0-1} · {m: mp3 baytları} · {k: 1} parça kapandı. */
importScripts("lame.js?v=20261229a");
var kod = null, hiz = 44100, n = 0, B = [], boy = 0;
function yolla() {
  if (!boy) return; var u = new Uint8Array(boy), i = 0; B.forEach(function (x) { u.set(x, i); i += x.length; }); B = []; boy = 0;
  postMessage({ m: u.buffer }, [u.buffer]);
}
function ekle(x) { if (x.length) { B.push(new Uint8Array(x)); boy += x.length; } }
function ses(f) {
  if (!kod) kod = new lamejs.Mp3Encoder(1, hiz, 64);
  var s = new Int16Array(f.length), v = 0;
  for (var i = 0; i < f.length; i++) { var x = Math.max(-1, Math.min(1, f[i])); if (x > v) v = x; else if (-x > v) v = -x; s[i] = x * 32767; }
  ekle(kod.encodeBuffer(s)); n += f.length;
  postMessage({ t: n / hiz, v: v }); if (boy > 8000) yolla();   /* 64 kbit/sn: saniyede bir */
}
onmessage = function (e) {
  var x = e.data;
  if (x.p) { hiz = x.b; x.p.onmessage = function (y) { ses(y.data); }; }
  if (x.d) { if (kod) ekle(kod.flush()); kod = null; n = 0; yolla(); postMessage({ k: 1 }); }
};
