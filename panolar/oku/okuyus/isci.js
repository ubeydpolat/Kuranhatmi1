/* Okuyuş kontrolü – arka plan (2026-12-29): kaydı telefonun içinde dinler, hiçbir yere göndermez. okuyus.js başlatır.
   Dinleyici: HisnLabs Tajweed v2 (Apache-2.0), obadx/quran-muaalem'den türetilmiş (Quran Muaalem License). Çalıştıran: onnxruntime-web (MIT).
   Gelen: { x: 16 kHz tek kanal ses, ay: [{ v, k }] } · Giden: { in: 0-1 iniyor } · { ol: 0-1 dinleniyor } · { son: sonuç } · { hata } */
importScripts("ort.js?v=1", "cekirdek.js?v=20261229b");
var C = self.HPOkuyus, otr = null;
function al(ad, boy, bas, pay) {   /* büyük dosyalar bir kez iner, telefonda durur */
  var kap = self.caches ? caches.open("hp-okuyus").catch(function () { return null; }) : Promise.resolve(null);
  return kap.then(function (c) { return (c ? c.match(ad) : Promise.resolve()).then(function (y) {
    if (y) return y.arrayBuffer();
    return fetch(ad).then(function (r) {
      if (!r.ok) throw new Error("inmedi");
      if (!r.body) return r.arrayBuffer();
      var o = r.body.getReader(), P = [], n = 0;
      return (function dahasi() { return o.read().then(function (z) { if (z.done) return new Blob(P).arrayBuffer(); P.push(z.value); n += z.value.length; postMessage({ in: bas + pay * Math.min(1, n / boy) }); return dahasi(); }); })();
    }).then(function (b) { return (c ? c.put(ad, new Response(b.slice(0))).catch(function () {}) : Promise.resolve()).then(function () { return b; }); });
  }); });
}
function ac() {
  if (otr) return otr;
  var w = self.ort.env.wasm; w.numThreads = 1; w.wasmPaths = new URL("./", self.location.href).href;
  otr = al("ort-wasm-simd-threaded.wasm?v=1", 14848852, 0, .4).then(function (b) { w.wasmBinary = b; return al("dinleyici.onnx?v=2", 23173931, .4, .6); })
    .then(function (b) { return self.ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ["wasm"] }); });
  otr.catch(function () { otr = null; }); return otr;
}
onmessage = function (e) {
  var x = e.data.x;
  ac().then(function (s) {
    var L = C.parcala(x), O = [], i = 0; if (!L.length) return postMessage({ hata: "ses" });
    postMessage({ ol: 0 });
    return (function sira() {
      if (i >= L.length) { postMessage({ son: C.karsilastir(e.data.ay, O) }); return; }
      var p = L[i], m = C.mel(C.hazirla(x, p));
      return s.run({ mel: new self.ort.Tensor("float32", m.v, [1, 80, m.n]), riwaya: new self.ort.Tensor("int64", BigInt64Array.from([BigInt(0)]), [1]) }).then(function (y) {
        var o = y.logprobs; O.push({ d: C.coz(o.data, o.dims[1]), lp: o.data, T: o.dims[1], bas: p.a / 16000, bitisik: p.bitisik });
        i++; postMessage({ ol: i / L.length }); return sira();
      });
    })();
  }).catch(function (h) { postMessage({ hata: String(h && h.message || h) }); });
};
