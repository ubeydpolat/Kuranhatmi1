/* Okuyuş kontrolü – arka plan (2026-12-29): kaydı telefonun içinde dinler, hiçbir yere göndermez. okuyus.js başlatır.
   Dinleyici: HisnLabs Tajweed v2 (Apache-2.0), obadx/quran-muaalem'den türetilmiş (Quran Muaalem License). Çalıştıran: onnxruntime-web (MIT).
   Gelen: { x: 16 kHz tek kanal ses, ay: [{ v, k }] } · Giden: { in: 0-1 iniyor } · { ol: 0-1 dinleniyor } · { son: sonuç } · { hata }
   Kontrol modu (30.12.2026, kullanıcı istedi): okurken dinler. Gelen: { canli: 1, p: ses kapısı } başla · { ayc: sayfaların ayetleri } · { dur: 1 } bırak.
   Kapıdan: 16 kHz ses parçaları (seskayit-mp3.js, kaydın kendisiyle aynı saat) · { son: 1 } kayıt duraklatıldı.
   Giden: { cn: { k: { "2:17/3": [bölümler] } okunan kelimeler ve hataları, h: { "2:17/3": [hatalar] }, a, b: ilk ve son ayet, g: kaç saniye geride } }.
   Kayıt durunca { kis: ekrandaki işaretlerin sonucu }: ekran son nefesi beklemeden açılır, { son } gelince tamamlanır (01.01.2027, kullanıcı sonucun çabuk çıkmasını istedi).
   Biten nefesler (KB) saklanır; kayıt bitince asıl kontrol { x, ay, on: 1 } onları yeniden dinlemez, onun için hemen çıkar. */
importScripts("ort.js?v=1", "cekirdek.js?v=20270103j");
/* zel yerine ze okunmasını ayıran ek (zel.js, 02.01.2027): şimdilik yalnız yönetici (okuyus.js: ZEL) */
if (/[?&]zel=1/.test(self.location.search)) try { importScripts("zel.js?v=20270103j"); } catch (h) {}
/* Yeni dinleyici (ikinci.js, 02.01.2027): yalnız yönetici açtıysa. Açık değilken ikinci() sonucu olduğu gibi geri verir */
var IKI = null, KUL = false;   /* KUL: karar yeni dinleyicide mi. Okurken üstteki Eski / Yeni düğmesiyle değişir (kullanıcı istedi, 02.01.2027); "Eski" seçilince yeni dinleyici karşılaştırma için dinlemeyi sürdürür, karar vermez */
function yeniMi() { return KUL && !!IKI && IKI.acik(); }
function ikAc(n0, ayni) { if (!IKI) try { importScripts("yargi.js?v=" + SUR, "ikinci.js?v=" + SUR); IKI = self.HPIkinci; } catch (h) {} if (IKI) IKI.ac(n0, ayni); }
function kopya(z) { return Object.assign({}, z, { hata: z.hata.map(function (h) { return Object.assign({}, h); }) }); }
/* aynı okunuşta iki dinleyicinin okurken vereceği uyarılar yan yana (L: yeni karar verilen kelimeler). Ses gitmez; sonuç ekranında sayılır */
function kars(L, e, y) {
  if (!y.ik) return; var al = function (z, k) { return z.hata.filter(function (h) { return h.v === k.v && h.i === k.i && h.em !== 3; }).map(function (h) { return { sv: h.sv, tur: h.tur, ol: h.ol, du: h.du, kat: h.kat, f: h.f, em: h.em, bag: h.bag, kk: h.kk, yd: h.yd }; }); };
  var O = L.filter(function (k) { return y.ik[k.v + "/" + k.i]; }).map(function (k) { return { q: k.v + "/" + k.i, e: al(e, k), y: al(y, k) }; }); if (O.length) postMessage({ kars: O });
}
/* Seri okuyuşta yalnız iki dinleyicinin birden uyardığı kelime uyarılır (02.01.2027): çok hızlı okuyuşta biri "kısa" ya da "eksik" derken öbürü doğru duyuyordu (kullanıcının iki karşılaştırması: 179 kelimede eski 38, yeni 21, ikisi birden 12).
   Birinin duyduğu okurken çıkmaz, sonuçta "emin değilim" diye gri durur (em: 3). Tecvide, zel/ze ayrımına (zel.js), atlanan ve fazla söze yeni dinleyici bakmaz, onlar olduğu gibi kalır; Seri'de zaten gösterilmeyen kısa uzatma (kat: 1,2 ve üstü) ikinci ses sayılmaz. z: karar verenin sonucu, d: öbürününki, ik: yeni dinleyicinin dinlediği kelimeler */
var US = "";
function seri() { return US === "s" && !!IKI && IKI.acik(); }
function ortak(z, d, ik) {
  if (!seri() || !d || !ik) return z; var S = {}, harf = function (h) { return h.sv < 4 && h.tur !== "atla" && h.tur !== "fazla" || !!h.kk; };
  d.hata.forEach(function (h) { if (!h.em && !(h.tur === "kisa" && h.kat >= 1.2) && (harf(h) || h.tur === "kalkale")) S[h.v + "/" + h.i] = 1; });
  z.hata.forEach(function (h) { var q = h.v + "/" + h.i; if (!h.em && !h.zz && harf(h) && ik[q] && !S[q]) h.em = 3; }); return z;
}
/* karar bugünkü dinleyicideyken yeninin ne dediği de sorulur */
function ortakE(z, ay, S, ham, ms) { return seri() && z.hata.length ? IKI.bak(C, kopya(z), ay, S, ham || z.hata, ms).then(function (y) { return ortak(z, C.emin(C.topla(y)), y.ik); }) : Promise.resolve(z); }
function ikinci(z, ay, S, ham, ms) { return yeniMi() ? IKI.bak(C, z, ay, S, ham, ms) : { then: function (f) { return Promise.resolve(f(z)); } }; }
var C = self.HPOkuyus, otr = null, SUR = "20270103j";   /* SUR: okuyus.js, isci.js ve cekirdek.js aynı sürüm olmalı; değişiklik yeni açılmışken birinin eskisi gelebiliyor */
/* kayıt durunca ekranda duran işaretler. Son dinleyiş sayfayla eşleşmezse ya da okunan yerlerin beşte birinden fazlasını bulamazsa (araya konuşma girmiş, sayfalar sırasız okunmuş) sonuç bunlardır: görülen işaretler silinmez (kullanıcı bildirdi, 02.01.2027) */
var EKR = null, SAY = [];   /* SAY: sonucu hazırlanan kaydın ayetleri */
function eksik(z) { if (!(z.uyum >= .6 && z.kelime.length)) return true; var S = {}; z.kelime.forEach(function (k) { if (k.t0 != null) S[k.v + "/" + k.i] = 1; }); return EKR.kelime.filter(function (k) { return !S[k.v + "/" + k.i]; }).length > EKR.kelime.length * .2; }
function bitir(z, O, ham) { if (EKR && eksik(z)) z = EKR; yeniYr = null; YR.forEach(function (y) { y.kapat(); }); YR = [];   /* bellek boşalsın */ z.dz = Object.keys(DUZ).map(function (q) { return DUZ[q]; }); if (O && !(z.uyum >= .6)) z.duy = O.map(function (p) { return p.d.map(function (y) { return y[0]; }).join(""); }).join(" ").slice(0, 160); var zE = seri() && yeniMi() ? C.emin(C.topla(kopya(z))) : null; (yeniMi() ? ikinci(z, SAY, null, ham || null, 4000) : z === EKR ? Promise.resolve(z) : ortakE(z, SAY, null, null, 4000)).then(function (z) { if (yeniMi()) { C.topla(z); if (ham || zE) C.emin(z); ortak(z, zE, z.ik); } postMessage({ son: z, s: C.S === SUR ? SUR : "" }); }); }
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
/* model aynı anda tek iş yapar: istekler sıraya girer */
var sira = Promise.resolve();
/* Yardımcılar (31.12.2026, kullanıcı sonucun çabuk çıkmasını istedi): aynı dinleyici ayrı işlemcide. Okurken biten nefesleri inceler, kayıt bitince kalan nefesler paylaşılır. Sonuç birebir aynıdır.
   Yalnız çekirdeği ve belleği yeten telefonda açılır; açılmaz ya da cevap vermezse iş burada yapılır */
var YR = [], yeniYr = null;   /* yeniYr: sonuç hazırlanırken açılan yardımcı da işe katılır */
function yardimcilar(uzun) {
  var n = self.navigator || {}, c = n.hardwareConcurrency || 0, m = n.deviceMemory, kac = c < 6 || m < 4 ? 0 : c >= 8 && m >= 6 ? 2 : 1;
  if (IKI && IKI.acik()) kac = uzun ? Math.min(kac, 1) : 0;   /* okurken telefon iki dinleyiciyi birden çalıştırıyor; kayıt bitince uzun okuyuşta bir yardımcı açılır */
  while (YR.length < kac) try { YR.push(yardimci()); } catch (e) { break; }
}
function yardimci() {
  var w = new Worker(self.location.href), B = {}, no = 0, y = { hazir: false, is: 0 }, olmadi = function () { y.hazir = false; try { w.terminate(); } catch (e) {} YR = YR.filter(function (q) { return q !== y; }); Object.keys(B).forEach(function (i) { B[i][1](new Error("yardimci")); }); B = {}; };
  w.onerror = function (e) { if (e && e.preventDefault) e.preventDefault(); olmadi(); };
  w.onmessage = function (e) { var d = e.data; if (d.yrh) { y.hazir = true; if (yeniYr) yeniYr(y); else if (cn) sonra(cn); return; } if (d.hata) return olmadi(); var b = B[d.yr]; if (!b) return; delete B[d.yr]; y.is--; clearTimeout(b[2]); b[0](d.o); };
  y.dinle = function (x, p) {
    return new Promise(function (ok, yok) { var i = ++no, v = x.slice(p.a, p.b); y.is++; B[i] = [ok, yok, setTimeout(olmadi, 45000)]; w.postMessage({ yr: i, x: v, bitisik: p.bitisik }, [v.buffer]); }).then(function (o) { o.bas = p.a / 16000; return o; });
  };
  y.kapat = function () { y.hazir = false; Object.keys(B).forEach(function (i) { clearTimeout(B[i][2]); }); w.terminate(); };
  w.postMessage({ yra: 1 }); return y;
}
function dinle(s, x, p) {
  if (s.yr) return s.yr.dinle(x, p);
  var is = sira.then(function () {
    var m = C.mel(C.hazirla(x, p));
    return s.run({ mel: new self.ort.Tensor("float32", m.v, [1, 80, m.n]), riwaya: new self.ort.Tensor("int64", BigInt64Array.from([BigInt(0)]), [1]) }).then(function (y) {
      var o = y.logprobs; return { d: self.HPZel ? self.HPZel.bak(m, C.coz(o.data, o.dims[1]), o.data) : C.coz(o.data, o.dims[1]), lp: o.data, T: o.dims[1], bas: p.a / 16000, bitisik: p.bitisik, e: C.duzey(x, p) };
    });
  });
  sira = is.catch(function () {}); return is;
}
function agirDinle(s, x, p) {   /* aynı yer biraz ağırlaştırılıp bir daha dinlenir */
  var r = 1 / C.AGIR, a = Math.floor(p.a * r), o = Math.floor(Math.max(0, p.a - 1600) / 93) * 93, y = C.agir(x.subarray(o, Math.min(x.length, p.b + 1600))), k = Math.round(o * r);   /* 93'ün katı: örnekler bütün ses ağırlaştırılınca çıkanla birebir aynı olsun (AGIR .93) */
 
  return dinle(s, y, { a: a - k, b: Math.min(y.length, Math.floor(p.b * r) - k), bitisik: p.bitisik }).then(function (z) { z.bas = a / 16000; return z; });
}

/* ---------- Kontrol modu ---------- */
var SINIR = 2400 * 16000;   /* ilk 40 dakika (okuyus.js: ENCOK ile aynı). 10 dakikaydı: okuyan farkına varmadan boşa okuyordu (kullanıcı bildirdi, 02.01.2027) */
var KB = [], cn = null, DUZ = {};   /* KB: dinlenmiş nefesler { a, b, bitisik, o, o2 } */
function bul(p) { return KB.filter(function (k) { return !!k.bitisik === !!p.bitisik && Math.abs(k.a - p.a) < 2400 && Math.abs(k.b - p.b) < 2400; })[0] || null; }
/* n0: "Devam et"te önceki kaydın boyu; yeni ses onun arkasına yazılır. ayni: aynı kaydın dinlenmiş nefesleri burada duruyor, sonuçta yeniden dinlenmez */
function canliAc(kapi, n0, ayni) {
  n0 = n0 || 0; KB = n0 && ayni ? KB.filter(function (k) { return k.b <= n0; }) : []; KB.forEach(function (k) { k.es = 1; k.yer = -1; k.bek = 0; });
  var c = cn = { x: new Float32Array(16000 * 60 + n0), n0: Math.ceil(n0 / 160) * 160, n: n0, ay: [], son: n0, kes: n0, yer: -1, onb: n0, hiz: 400, ara: 0, is: false, kel: {}, kz: {}, kil: {}, sz: {}, dz: {}, tmz: {}, ses: {} }; DUZ = {};   /* kz: işaretin ait olduğu okunuşun anı; kil: nefesi bitmiş, kesinleşmiş; sz: ekrandaki kelimeler ve tam hataları */
  if (kapi) kapiTak(c, kapi);
}
function kapiTak(c, kapi) {
  kapi.onmessage = function (e) {
    if (c !== cn) return; var v = e.data; if (v.son) { c.kes = c.n; try { kisim(c); } catch (h) {} dongu(c); return; }
    if (c.n >= SINIR) { if (!c.dol) { c.dol = 1; postMessage({ dol: 1 }); } return; }
    if (c.n + v.length > c.x.length) { var y = new Float32Array(Math.max(c.n + v.length, Math.min(SINIR + 16000, c.x.length * 2))); y.set(c.x.subarray(0, c.n)); c.x = y; }
    c.x.set(v, c.n); c.n += v.length; takip(c, v); if (IKI && IKI.acik()) postMessage({ v4s: v }, [v.buffer]); sonra(c);
  };
}
/* ses geliyor ama on dört saniyedir yeni bir kelime bulunamıyorsa ekranda söylenir, sessiz kalınmaz (kullanıcı bildirdi, 02.01.2027: "tepki verilmez oldu"); yer de bütün sayfalarda yeniden aranır. Kelime bulununca yazı kendiliğinden kalkar */
function takip(c, v) {
  if (!otr || !c.hz || !c.ay.length) return; var t = 0, i; for (i = 0; i < v.length; i += 4) t += v[i] * v[i]; if (Math.sqrt(t * 4 / v.length) > .006) c.bos = (c.bos || 0) + v.length;
  if (c.bos > 224000 + 16 * c.hiz) { c.bos = 0; c.yer = -1; c.kayip = 1; postMessage({ kayip: 1 }); }
}
function bulundu(c, z) { var t = -1; z.kelime.forEach(function (k) { if (k.t0 != null && k.t0 > t) t = k.t0; }); if (!(t > (c.sonT == null ? -1 : c.sonT))) return; c.sonT = t; c.bos = 0; if (c.kayip) { c.kayip = 0; postMessage({ kayip: 0 }); } }
/* dinleme sürerken gelen ses sırada bekler; önce hepsi alınsın, sonra dinlensin: yoksa her seferinde eski yerden dinlenir, işaretler geride kalır (30.12.2026) */
var bek = 0;
function sonra(c) { clearTimeout(bek); bek = setTimeout(function () { dongu(c); }, 12); }
/* kayıt durunca ekranda o an duran işaretler sonuç olarak hemen verilir: kişi zaten görüyordur, beklemesin (01.01.2027: tek nefeste seri okuyunca kesinleşmiş nefes yoktu, yine bekliyordu).
   Canlı işaretler ikinci dinlemeden geçmiştir; asıl kontrol arkada sürer, { son } gelince liste kesinleşir. Son iki kelime sonraki söze bağlıdır, uyarısı yazılmaz */
function kisim(c) {
  if (!c || !c.ay.length) return; var z = { hata: [], kelime: [], uyum: 1 }, U = {};
  c.ay.forEach(function (a) { for (var i = 0; i < a.k.length; i++) { var w = c.sz[a.v + "/" + i]; if (w) { z.kelime.push(w.k); z.hata = z.hata.concat(w.h); } } }); if (z.kelime.length < 6) return;
  z.kelime.slice(-2).forEach(function (k) { U[k.v + "/" + k.i] = 1; }); z.hata = z.hata.filter(function (h) { return !U[h.v + "/" + h.i] && !(h.bag && U[h.v + "/" + (h.i + h.bag)]); });
  EKR = c.n0 ? null : z;   /* "Devam et"te yalnız sonradan okunan kısımdır: hemen gösterilir, öncekinin yerine geçmez (02.01.2027, kullanıcı: "sonuç uzun sürdü") */ postMessage({ kis: z, s: C.S === SUR ? SUR : "" });
}
function yeniler(L) { return L.filter(function (k) { return !k.es; }); }
/* biten ilk nefes, yoksa okunmakta olan */
function siradaki(c) {
  var o = Math.max(c.n0, c.son - 320000); o -= o % 160; if (c.n - c.son < 6400) return null;
  var L = C.parcala(c.x.subarray(o, c.n)).map(function (p) { return { a: p.a + o, b: p.b + o, bitisik: p.bitisik }; }).filter(function (p) { return p.b > c.son + 4000; });
  for (var i = 0; i < L.length; i++) {
    var p = L[i], so = i === L.length - 1; p.a = Math.max(p.a, c.son); if (p.b - p.a < 2880) continue;
    if (p.bitisik && i + 2 === L.length && L[i + 1].b - p.a < 402000 && c.kes < L[i + 1].b) return { a: p.a, b: L[i + 1].b, ac: 1 };   /* uzun nefesin bölüneceği yer henüz kesinleşmedi. Arkasında üçüncü parça varsa kesinleşmiştir: burada beklenince aynı yer durmadan yeniden dinleniyor, okuyanın sonrası hiç duyulmuyordu (nefes arası belli olmayan uzun okuyuş; 116-117. sayfalar, kullanıcı bildirdi, 02.01.2027) */
    if (so && c.n - p.b < 3400 && c.kes < p.b - 2400) p.ac = 1; return p;
  }
  return null;
}
/* son okunan yerin çevresindeki ayetler; yer bilinmiyorsa hepsi */
/* geriye en az 24 kelime: kısa ayetlerde iki ayet geri dönülünce ilerideki benzeri seçiliyordu (36:14 yerine 36:16; kullanıcı bildirdi, 02.01.2027) */
function cevre(c, i) { if (i < 0) return c.ay; var a = Math.max(0, i - 1), b = i, n = 0, g = 0; for (var x = a; x < i; x++) g += c.ay[x].k.length; while (a > 0 && g < 24) g += c.ay[--a].k.length; while (b < c.ay.length && (n < 160 || b < i + 4)) n += c.ay[b++].k.length; return c.ay.slice(a, b); }
function sirasi(c, v) { for (var i = 0; i < c.ay.length; i++) if (c.ay[i].v === v) return i; return -1; }
/* k'den hemen önce, hiç işaretlenmemiş kelime kaldı mı (son iki kelime okunmuş yerin arasında) */
function bosluk(c, k) {
  var y = sirasi(c, k.v), i = k.i, n = 0, bos = false; if (y < 0) return false;
  while (n++ < 6) { if (--i < 0) { if (--y < 0) return false; i = c.ay[y].k.length - 1; } if (!c.ay[y].k[i]) continue; if (c.kel[c.ay[y].v + "/" + i]) return bos; bos = true; } return false;
}
function hazirYr() { return YR.filter(function (y) { return y.hazir; })[0] || null; }
/* biten nefeslerin ince dinlemesi yardımcıda: asıl dinleyici okuyanın peşinden gider */
/* ikinci yardımcı sıradaki nefesleri önden dinler, sonra birincisi ya da asıl kontrol hazır bulur */
function onden(c) {
  YR.filter(function (y) { return y.hazir && !y.is; }).slice(c.arka ? 0 : 1).forEach(function (y) {
    var s = { yr: y }, son = function () { if (c === cn) sonra(c); }, k = KB.filter(function (k) { return k.bek && !k.o && !k.oP; })[0];
    if (k) { k.oP = dinle(s, c.x, k); k.oP.then(function (o) { k.o = o; k.oP = null; }, function () { k.oP = null; }).then(son); return; }
    k = KB.filter(function (k) { return k.bek && k.o && k.sp && !k.o2 && !k.o2P; })[0]; if (!k) return;
    k.o2P = agirDinle(s, c.x.subarray(0, c.n), k); k.o2P.then(function (o) { k.o2 = o; k.o2P = null; }, function () { k.o2P = null; }).then(son);
  });
}
function arkada(c) {
  var y = hazirYr(), bk; if (!y || c.arka) return; bk = KB.filter(function (k) { return k.bek; }); bk = bk.filter(function (k) { return k.acele; })[0] || bk[0]; if (!bk) return;
  c.arka = true; bk.bek = 0; var s = { yr: y }, j = KB.indexOf(bk), son = function () { c.arka = false; if (c === cn) sonra(c); };
  (bk.o ? Promise.resolve(bk.o) : bk.oP || (bk.oP = dinle(s, c.x, bk))).then(function (o) { bk.o = o; bk.oP = null; if (c === cn) return bitti(s, c, yeniler(KB.slice(Math.max(0, j - 2), j + 1)).filter(function (k) { return k.o; }), bk); }).then(son, function () { bk.oP = null; if (!bk.o) bk.bek = 1; son(); });
}
function dongu(c) {
  if (c !== cn || !c.ay.length) return; arkada(c); onden(c); if (c.is || Date.now() < c.ara) return; var p = siradaki(c), bk = null, is;
  bk = hazirYr() ? [] : KB.filter(function (k) { return k.bek; }); bk = bk.filter(function (k) { return k.acele; })[0] || bk[0] || null;   /* biten nefesin ince dinlemesi: okuyan durunca, yeri bulunamadıysa ya da çok beklediyse hemen */
  if (bk && !(bk.acele || c.n - bk.b > 1e9 || !p && (c.kes >= c.n || c.n - c.son > (c.hiz < 500 ? 6400 : 9600)))) bk = null;
  /* okuma sürerken uzun sürecek ince dinleme bekler: yardımcısı olmayan telefonda on on beş saniye hiçbir yanlış görünmüyordu (02.01.2027) */
  if (bk && p && c.kes < c.n && c.sh) { var us = bk.o ? 0 : bk.b - bk.a; if (!yeniMi()) KB.slice(Math.max(0, KB.indexOf(bk) - 2), KB.indexOf(bk) + 1).forEach(function (k) { if (!k.o2 && !k.es) us += k.b - k.a; }); if (us / 16000 * c.sh > 2500) bk = null; }
  if (!bk && (!p || p.ac && c.n < c.onb + 6400)) return;
  c.is = true;
  ac().then(function (s) {
    if (c !== cn) return; if (!bk) return okunan(s, c, p); bk.bek = 0; var j = KB.indexOf(bk);
    return (bk.o ? Promise.resolve(bk.o) : bk.oP || dinle(s, c.x, bk)).then(function (o) { bk.o = o; if (c === cn) return bitti(s, c, yeniler(KB.slice(Math.max(0, j - 2), j + 1)).filter(function (k) { return k.o; }), bk); });
  }).then(function () { c.is = false; if (c === cn) sonra(c); }, function (h) { c.is = false; c.ara = Date.now() + 6000; if (c === cn) postMessage({ chata: String(h && h.message || h) }); });
}
/* okunmakta olan ya da yeni biten nefes (kullanıcı nefesi beklemeden işaretlensin, okuyana yetişsin istedi, 30.12.2026): yalnız son birkaç saniyesi dinlenir.
   Tek dinleyiş, tek karar (kullanıcı istedi, 02.01.2027: "bir defada tespit etmesi lazım"): kelime bittikten PAY saniye sonra karar bir kere verilir; o okunuş için sonra ne eklenir ne değişir, uyarılar okunuş sırasıyla çıkar. Ölçü KAT kadar sıkıdır. İkinci dinleyiş yalnız "Bitir"den sonraki sonuç içindir, boş kalınca yapılır.
   Ölçü (arac: deneme/canli), iki dinleyişe göre: yersiz uyarı üçte bir azaldı, %90'ı 2,6 yerine 1,5 saniyede, en geç 2,2 saniyede çıkıyor, sıra hiç bozulmuyor */
var PAY = .55, KAT = 1.2;
function okunan(s, c, p) {
  var t0 = Date.now(), A = 160, son = p.b, bas = p.a, B = Math.max(48000, Math.min(176000, p.b - c.onb + 40000)), bit = !p.ac; c.onb = Math.min(c.n, p.b + (bit ? 0 : 3400));
  if (p.b - p.a > B + 16000 && !(bit && c.kes >= c.n)) {   /* kayıt durduysa son nefes bütün dinlenir: asıl kontrol yeniden dinlemesin */ var en = 1e9, i, j; for (i = p.b - B - 16000; i < p.b - B + 8000; i += A) { var t = 0; for (j = 0; j < 480; j++) t += c.x[i + j] * c.x[i + j]; if (t < en) { en = t; bas = i + 240; } } }   /* en sessiz yerden kesilir */
  var tam = bit && bas === p.a, q = { a: bas, b: son, bitisik: tam ? p.bitisik : 1 }, ilk = bas > p.a ? bas / 16000 + .6 : 0, sinir = bit ? 1e9 : son / 16000 - PAY, temiz = sinir;
  var k0 = yeniler(KB).pop(), y = bit ? { a: p.a, b: p.b, bitisik: p.bitisik, o: null, t: null, o2: null, yer: -1, bek: 0 } : null, od = dinle(s, c.x, q);
  if (y) { KB.push(y); if (tam) y.oP = od; }
  return od.then(function (o) {
    c.sh = (Date.now() - t0) / Math.max(1, (q.b - q.a) / 16000); c.hz = 1;   /* bir saniyelik sesi kaç ms'de dinliyor; hz: dinleyici açıldı */
    if (y) { y.oP = null; y.t = o; if (tam) y.o = o; } if (c !== cn) return; var yer = c.yer >= 0 ? c.yer : -1, z = esle(c, ilk || !k0 ? [o] : [k0.o || k0.t, o], yer);
    if (bit) { y.bek = 1; c.son = p.b; }
    var bitir = function () { c.hiz = Date.now() - t0; }; if (z && !bit && atlama(c, z)) { bitir(); return; } if (!z) { if (y) y.acele = 1; bitir(); return; } bulundu(c, z); if (y) yerler(c, z, [y], y);
    var H = {}, uy = z.kelime.filter(function (k) { return k.t0 != null && k.t0 >= (ilk || p.a / 16000 - .3) && k.t1 < temiz; }), K = {}, S = {}, var_ = false; if (!uy.length) { bitir(); return; }
    var YN = {}; z.hata.forEach(function (h) { YN[h.v + "/" + h.i] = 1; }); uy = uy.filter(function (k) { return k.t1 < sinir || !YN[k.v + "/" + k.i]; }); if (!uy.length) { bitir(); return; }   /* sonu yeni duyulan kelime yalnız temizse hemen, yanlışsa biraz sonra */
    /* sonundaki mim ya da nun sonraki kelimeye katılan kelimenin kararı o kelime duyulunca verilir: "lehumâ meselen"de fazladan hareke ancak ikinci mim gelince anlaşılıyor (02.01.2027) */
    if (!bit) uy = uy.filter(function (k) { var A = c.ay[sirasi(c, k.v)], w = A && A.k[k.i], n = A && A.k[k.i + 1]; if (!w || !n || !/([نم])\1$/.test(w) || w.slice(-1) !== n.charAt(0) || YN[k.v + "/" + k.i]) return true; var t = z.kelime.some(function (q) { return q.v === k.v && q.i === k.i + 1 && q.t0 != null && q.t1 < temiz; }); if (!t) c.tmz[k.v + "/" + k.i] = k.t0; return t; }); if (!uy.length) { bitir(); return; }
    uy.forEach(function (k) { S[k.v + "/" + k.i] = 1; });
    var aday = function (z) { return z.hata.filter(function (h) { var t = c.tmz[h.v + "/" + h.i]; if (t != null && h.t0 != null && Math.abs(h.t0 - t) < 2 && !(h.tur === "hareke+" && h.cz)) return false; return S[h.v + "/" + h.i] && (h.tur !== "fazla" || h.ara) && (h.t1 == null || h.t1 < sinir + .2); }); };
    var L = aday(z); L = L.filter(function (h) { return h.t0 != null; }); if (y && L.length) y.sp = 1;
    var ham = z.hata, iki = !!IKI && IKI.acik(), bu = yeniMi(); if (bu) bitir(); C.tekli(z, KAT); var KL = iki && uy.filter(function (k) { return !(ayniSes(c, k) && c.kel[k.v + "/" + k.i]); }), zE = iki && C.emin(C.topla(kopya(z))); var zY = null, yP = iki && !bu && KL.length ? IKI.bak(C, kopya(z), c.ay, S, ham).then(function (y) { zY = C.emin(C.topla(y)); kars(KL, zE, zY); }) : null;
    return (bu ? IKI.bak(C, z, c.ay, S, ham) : yP && seri() ? yP.then(function () { return z; }) : Promise.resolve(z)).then(function (z) {
      z = C.emin(C.topla(z)); bitir(); if (bu && KL.length) kars(KL, zE, z); if (bu) ortak(z, zE, z.ik); else if (zY) ortak(z, zY, zY.ik); if (c !== cn) return;
      aday(z).forEach(function (h) { var k = h.v + "/" + h.i; if (h.em === 3) return; H[k] = H[k] || []; if (H[k].indexOf(h.sv) < 0) H[k].push(h.sv); });
      uy.forEach(function (k) { var y = k.v + "/" + k.i, e = c.kel[y], h = H[y] || []; if (e && e.join() === h.join() && (!h.length || ayniSes(c, k)) || benzer(c, uy, k)) return;
        if (ayniSes(c, k) && e) return;   /* aynı ses: görünen işaret geri alınmaz, yazısı da değişmez (kullanıcı: "curcuna", 02.01.2027) */
        var dm = duzelmedi(c, z, k, h); if (dm === 1) { c.kz[y] = k.t0; c.kil[y] = 0; return; } if (dm) { c.ses[y] = 1; h = []; }
        K[y] = c.kel[y] = h; c.kz[y] = k.t0; c.kil[y] = 0; var_ = true; });
      if (bosluk(c, uy[0])) KB.slice(-2).forEach(function (k) { if (k.bek) k.acele = 1; });
      c.yer = sirasi(c, uy[uy.length - 1].v); if (var_) yolla(c, K, z);
    });
  }, function (h) { if (y) KB.splice(KB.indexOf(y), 1); throw h; });
}
function yerler(c, z, P, y) {
  z.kelime.forEach(function (k) { if (k.t0 != null) P.forEach(function (n) { if (k.t0 < n.b / 16000 && k.t1 > n.a / 16000 && n.yer < 0) n.yer = sirasi(c, k.v); }); });
  if (y === KB[KB.length - 1]) c.yer = sirasi(c, z.kelime[z.kelime.length - 1].v);
}
/* kelimenin işareti bu okunuşundan mı kalma? Değilse yeniden okunmuştur, işareti yenilenir */
/* okuyanın kısa harekesi (ks) nefesin başında daha ölçülemez: az önceki kullanılır; tk: cekirdek.js */
function hizi(c, z) { if (z.ks) c.ks = z.ks; z.hata.forEach(function (h) { if (h.ts != null && h.tk == null && c.ks) h.tk = h.ts / c.ks; }); return z; }
/* bu okuyuşta (us: t, s, m) ekranda görünen bir uyarısı var mı; okuyus.js: gor ile aynı. Görünmeyen tecvid uyarısı, arkasından bulunan harf yanlışını kapatmasın */
function gorunur(c, q) { var e = c.sz[q]; return !e || c.us === "t" || !c.us || e.h.some(function (h) { return !h.em && !(h.tur === "gunne" && !(c.us === "s" && h.tk < 1.65) || h.tur === "med" || h.tur === "kisa" && !(h.kat < 1.2) || c.us === "m" && (h.sv === 4 || h.sv === 2 && h.tur === "harf" && h.f < 12)); }); }
function kacinci(c, q) { var x = q.split("/"), n = 0, i; for (i = 0; i < c.ay.length && c.ay[i].v !== x[0]; i++) n += c.ay[i].k.length; return n + +x[1]; }
/* en son okunan kelimenin sırası */
function sonSira(c) { var t = -1, y = ""; Object.keys(c.kz).forEach(function (q) { if (c.kz[q] != null && c.kz[q] > t) { t = c.kz[q]; y = q; } }); return y ? kacinci(c, y) : -1; }
/* uzaktaki tek tük kelimeye atlama: iki üç harf benzeyince sayfanın başka yerinde işaret çıkıyordu. Yeri bilinmiyorken ya da sekiz kelimeden çok atlarken en az üç kelime uymalı (02.01.2027) */
function atlama(c, z) { var D = z.kelime.filter(function (k) { return k.t0 != null; }), s = sonSira(c); return D.length > 0 && D.length < 3 && (s < 0 || Math.abs(kacinci(c, D[0].v + "/" + D[0].i) - s) > 8); }
function ayniSes(c, k) { var t = c.kz[k.v + "/" + k.i]; return t != null && k.t0 != null && Math.abs(t - k.t0) < .5; }
/* tekrar eden söz (1:1 ile 1:3, Kâfirûn) önceki ayetin yeniden okunması sanılmasın: geride kalan ayette o sesi daha ilerideki bir kelime almışsa ya da üç kelimeden az dönülmüşse işarete dokunulmaz */
function benzer(c, L, k) {
  var y = sirasi(c, k.v); if (c.kz[k.v + "/" + k.i] == null || k.t0 == null || ayniSes(c, k) || y >= c.yer) return false;
  if (L.filter(function (w) { return w.v === k.v && w.t0 != null && !ayniSes(c, w); }).length < 3) return true;
  return Object.keys(c.kz).some(function (q) { return c.kz[q] != null && Math.abs(c.kz[q] - k.t0) < .3 && sirasi(c, q.split("/")[0]) > y; });
}
/* biten nefes: hatalar ikinci kez dinlenip kesinleşir, okunan kelimelerin işareti tamamlanır */
function bitti(s, c, P, y) {
  return isle(s, c, P).then(function (z) {
    if (c !== cn || !z) return; var H = {}, K = {}, EK = {}; z.hata.forEach(function (h) { if (h.em === 3) return; var k = h.v + "/" + h.i; H[k] = H[k] || []; if (H[k].indexOf(h.sv) < 0) H[k].push(h.sv); });
    var sonAn = Math.max.apply(null, [-1].concat(Object.keys(c.kz).map(function (q) { return c.kz[q] == null ? -1 : c.kz[q]; })));
    z.kelime.forEach(function (k) { var q = k.v + "/" + k.i; if (c.kil[q] && ayniSes(c, k) || benzer(c, z.kelime, k)) return;
      if (c.kz[q] != null && k.t0 != null && c.kz[q] > k.t0 + .5) return;   /* bu arada yeniden okunmuş: eski okuyuşun geç gelen sonucu yenisinin üstüne yazılmaz (02.01.2027) */
      var ek = k.t0 != null && (ayniSes(c, k) && c.kel[q] || H[q] && sonAn > k.t0 + .01);   /* kararı verilmiş kelime değişmez; ilerisi işaretlenmişse geride kalana yeni uyarı çıkmaz. İkisi de sonuçta yazar */
      if (ek) { c.sz[q] = { k: k, h: z.hata.filter(function (h) { return h.v === k.v && h.i === k.i; }) }; if (!c.kel[q]) { K[q] = c.kel[q] = []; EK[q] = c.sz[q]; } c.kz[q] = k.t0; c.kil[q] = 1; return; }
      if (ayniSes(c, k) && !H[q] && c.kel[q] && c.kel[q].length) { c.sz[q] = { k: k, h: [] }; c.kil[q] = 1; return; }   /* okurken görünen renk, orası yeniden okunmadıkça kalkmaz (kullanıcı: "bir gözüküyor bir kayboluyor", 01.01.2027); sonuçta çıkmaz */
      var dm = duzelmedi(c, z, k, H[q] || []); if (dm === 1) { c.kz[q] = k.t0; c.kil[q] = 1; return; } if (dm) { c.ses[q] = 1; H[q] = []; }
      K[q] = c.kel[q] = H[q] || []; c.kz[q] = k.t0; c.kil[q] = k.t0 != null && k.t1 <= y.b / 16000 && k.t0 >= y.a / 16000 - .3 ? 1 : 0; }); yerler(c, z, P, y); yolla(c, K, z); Object.keys(EK).forEach(function (q) { c.sz[q] = EK[q]; });
  });
}
/* okurken yanlışı görünen, sonra dönülüp temiz okunan kelime raporda ayrıca yazılır (kullanıcı istedi, 02.01.2027); dz: ilk yanlış okunuşu. Aynı okunuşta kalkan işaret (yersiz uyarı) düzeltme değildir */
/* Yeniden okunuşta uyarı çıkmadı; ama yanlış bulunan harf bu defa da doğru duyulmadıysa düzelmiş sayılmaz ("litunzira" yerine ikinci defa "yunzira" okunmuştu, "Doğru" denmişti; kullanıcı bildirdi, 02.01.2027).
   1: uyarı durur. 2: harekede dinleyicinin kendisi yanılıyor olabilir (ötreyi üstün duyar), işaret kalkar ama "Doğru" denmez. 0: düzelmiş */
function duzelmedi(c, z, k, h) {
  var q = k.v + "/" + k.i, e = c.sz[q], L, yn = z.ik && z.ik[q], bu = z.hata.filter(function (x) { return x.v === k.v && x.i === k.i; }), bl = h.length > 0 && bu.length > 0 && bu.every(function (x) { return x.tur === "belirsiz" || x.em === 3; }); if (h.length && !bl || !e || !c.kel[q] || !c.kel[q].length || ayniSes(c, k)) return 0;
  /* yn: yeni dinleyicinin burada zayıf da olsa duydukları. Hiçbiri eski yanlış değilse ona göre düzelmiştir; bugünkü dinleyici o harfi yine duymadıysa işaret kalkar ama "Doğru" denmez */
  var tm = yn && !bu.length && !e.h.some(function (x) { return x.zz || yn.some(function (b) { return b.tur === x.tur && b.y === x.y; }); });
  L = e.h.filter(function (x) { return !x.em && x.y != null && /^(harf-?|hareke-?|sedde|kisa)$/.test(x.tur) && (k.dy || []).indexOf(x.y) < 0; }); if (!L.length) return bl ? 2 : 0; if (tm) return 2;
  return L.every(function (x) { return x.tur === "hareke" && x.ol.charAt(0) === "ُ" && x.du.charAt(0) === "َ" || /^hareke/.test(x.tur) && bu.some(function (b) { return b.em === 3 && b.y === x.y && z.ik && z.ik[q]; }); }) ? 2 : 1;
}
function duzeldi(c, q, k, h) { var e = c.sz[q]; if (e && e.h.length && !h.length && e.k.t0 != null && k.t0 != null && k.t0 - e.k.t0 >= .5 && !c.dz[q]) c.dz[q] = e; }
/* h: hataların harfleri (sayfada yalnız o harf renklenir) */
function yolla(c, K, z) { var D = {}, T = {}; z.kelime.forEach(function (k) { var q = k.v + "/" + k.i; if (K[q]) { T[q] = k.t0; if (!c.ses[q]) duzeldi(c, q, k, K[q]); } if (K[q]) c.sz[q] = { k: k, h: z.hata.filter(function (h) { return h.v === k.v && h.i === k.i && K[q].indexOf(h.sv) >= 0; }) }; }); z.hata.forEach(function (h) { var k = h.v + "/" + h.i; if (K[k] && K[k].indexOf(h.sv) >= 0) (D[k] = D[k] || []).push({ sv: h.sv, tur: h.tur, y: h.y, du: h.du, ol: h.ol, kat: h.kat, tk: h.tk, f: h.f, bag: h.bag, sonra: h.sonra, cz: h.cz, ara: h.ara, em: h.em }); }); var SS = {}; Object.keys(c.ses).forEach(function (q) { if (K[q]) SS[q] = 1; }); c.ses = {}; postMessage({ cn: { k: K, h: D, t: T, s: SS, a: z.kelime[0].v, b: z.kelime[z.kelime.length - 1].v, g: (c.n - c.son) / 16000 } }); }
/* son nefesler çevredeki ayetlerle; uymazsa yalnız sonuncusu bütün ayetlerle (başka yere geçilmiş) */
function esle(c, O, yer) {
  var A = cevre(c, yer), z = hizi(c, C.karsilastir(A, O)); if (z.uyum >= .6 && z.kelime.length) { z.A = A; z.O = O; return z; }
  if (A.length === c.ay.length && O.length === 1) return null;
  O = O.slice(-1); A = c.ay; z = hizi(c, C.karsilastir(A, O)); if (z.uyum >= .6 && z.kelime.length) { z.A = A; z.O = O; return z; } return null;
}
function isle(s, c, P) {
  var z = esle(c, P.map(function (k) { return k.o; }), P[0].yer); if (!z) return Promise.resolve(null); if (yeniMi()) { var ham = z.hata, zE; C.tekli(z, KAT); zE = seri() ? C.emin(C.topla(kopya(z))) : null; return ikinci(z, c.ay, null, ham).then(function (z) { return ortak(C.emin(C.topla(z)), zE, z.ik); }); }
  P = P.slice(-z.O.length); var S = P.map(function (k) { return C.supheli(z, k); }); if (S.indexOf(true) < 0) return Promise.resolve(z);
  return P.reduce(function (so, k, i) { return so.then(function () { if (!S[i] || k.o2) return; return (k.o2P = k.o2P || agirDinle(s, c.x.subarray(0, c.n), k)).then(function (o) { k.o2 = o; k.o2P = null; }, function (h) { k.o2P = null; throw h; }); }); }, Promise.resolve())
    .then(function () { return ortakE(C.emin(C.topla(C.dogrula(z, z.A, P.map(function (k, i) { return S[i] ? k.o2 : k.o; })))), c.ay, null, null); });
}

/* kaydın kendi başına karşılaştırılan parçaları: "Devam et"e basılan yerler (KE), 10 dakikadan uzun kayıtta ayrıca beş dakikada bir nefes arası. Uzun okuyuş tek seferde karşılaştırılınca telefonun belleğine sığmıyor (bellek, sürenin karesiyle artar) */
function bolum(L, KE, boy) {
  var g = 0, ke = 0, bas = 0; return L.map(function (p, i) {
    var k = KE.filter(function (k) { return p.a >= k - 2400; }).length; if (k !== ke || boy > 96e5 && i && !L[i - 1].bitisik && p.a - bas > 48e5 && boy - p.a > 96e4) { g++; ke = k; bas = p.a; } return g; });
}
onmessage = function (e) {
  var x = e.data.x;
  if (e.data.yra) { ac().then(function () { postMessage({ yrh: 1 }); }, function () { postMessage({ hata: 1 }); }); return; }   /* yardımcı olarak açıldı */
  if (e.data.yr) { ac().then(function (s) { return dinle(s, x, { a: 0, b: x.length, bitisik: e.data.bitisik }); }).then(function (o) { postMessage({ yr: e.data.yr, o: o }); }, function () { postMessage({ hata: 1 }); }); return; }
  if (e.data.v4) { if (IKI) IKI.mesaj(e.data.v4); return; }
  if (e.data.kul != null) { KUL = !!e.data.kul; if (e.data.kapat && IKI) IKI.kapat(); if (KUL && cn && !(IKI && IKI.acik())) ikAc(cn.n); return; }
  if (e.data.canli) KUL = !!e.data.ikinci; if (e.data.canli && e.data.ikinci) ikAc(e.data.n0, e.data.ayni); else if (e.data.canli && IKI) IKI.kapat();
  if (e.data.canli) { canliAc(e.data.p, e.data.n0, e.data.ayni); cn.us = US = e.data.us; ac().then(yardimcilar).catch(function (h) { postMessage({ chata: String(h && h.message || h) }); }); return; }
  if (e.data.canlip) { if (cn) kapiTak(cn, e.data.canlip); return; }   /* mikrofon kesilip yeniden açıldı */
  if (e.data.ayc) { if (cn) { var v0 = cn.yer >= 0 ? cn.ay[cn.yer].v : ""; KB.forEach(function (k) { k.v0 = k.yer >= 0 ? cn.ay[k.yer].v : ""; }); cn.ay = e.data.ayc; cn.yer = v0 ? sirasi(cn, v0) : -1; KB.forEach(function (k) { k.yer = k.v0 ? sirasi(cn, k.v0) : -1; }); dongu(cn); } return; }
  if (e.data.dur) { cn = null; if (IKI && IKI.acik()) { IKI.kapat(); postMessage({ v4dur: 1 }); } return; }
  if (!x) return; SAY = e.data.ay; if (IKI && IKI.acik()) { if (e.data.on) postMessage({ v4bit: 1 }); else IKI.kapat(); } EKR = null; if (e.data.on) try { if (cn) DUZ = cn.dz; kisim(cn); } catch (h) {} cn = null; var on = e.data.on;   /* on: az önce kontrol modunda dinlenen kayıt */
  ac().then(function (s) {
    var L = C.parcala(x), top = L.length; if (!top) return postMessage({ hata: "ses" }); if (top > 2) yardimcilar(x.length > 64e4);
    /* is(i, s): i. nefesi s dinleyicisiyle dinler. Nefesler dinleyicilere dağıtılır; sonda yardımcı gecikirse asıl dinleyici onunkini de dinler, hangisi önce biterse. var(i): zaten bitmiş ya da dinlenmekte olan */
    var ON = [], ilkTur = true, cok = KB.filter(function (k) { return k.o2; }).length >= KB.length * .4, onBul = function () {   /* okurken nefeslerin çoğunda uyarı çıktıysa kalanların ikinci dinlemesi, birincisi sürerken boştaki dinleyicide başlar; gerekmezse kullanılmaz */
      if (!ilkTur || !on || !cok) return -1; for (var i = top - 1; i >= 0; i--) { var k = bul(L[i]); if (!ON[i] && !(k && (k.o2 || k.o2P)) && !(k && k.o && !k.bek)) return i; } return -1;
    }, onYap = function (i, s) { ON[i] = agirDinle(s, x, L[i]); ON[i].catch(function () { ON[i] = null; }); return ON[i]; };
    var hepsi = function (n, is, bas, pay, var_) {
      return new Promise(function (ok, yok) {
        var O = [], D = [], kal = n, i, koy = function (i, o) { if (D[i] === 2) return; D[i] = 2; O[i] = o; kal--; postMessage({ ol: bas + pay * (n - kal) / n }); if (!kal) ok(O); };
        for (i = 0; i < n; i++) (function (i) { var v = var_(i); if (v && v.then) { D[i] = 1; v.then(function (o) { koy(i, o); }, function () { if (D[i] === 1) { D[i] = 0; asil(); } }); } else if (v) koy(i, v); })(i);
        var bul = function (d) { for (var i = 0; i < n; i++) if (D[i] === d || !d && !D[i]) return i; return -1; }, mesgul = false;
        function asil() { if (mesgul || !kal) return; var i = bul(0), o; if (i < 0 && YR.length && (o = onBul()) >= 0) { mesgul = true; var bos = function () { mesgul = false; asil(); }; onYap(o, s).then(bos, bos); return; } if (i < 0) i = bul(1); if (i < 0) return; mesgul = true; D[i] = 1; is(i, s).then(function (o) { mesgul = false; koy(i, o); asil(); }, yok); }
        function yan(y) { var i = bul(0), o; if (!y.hazir || !kal) return; if (i < 0) { if ((o = onBul()) >= 0) onYap(o, { yr: y }).then(function () { yan(y); }, function () {}); return; } D[i] = 1; is(i, { yr: y }).then(function (o) { koy(i, o); yan(y); }, function () { if (D[i] === 1) { D[i] = 0; asil(); } }); }
        if (!kal) return ok(O); asil(); YR.forEach(yan); yeniYr = yan;
      });
    };
    /* kes: "Devam et"e basılan yerler. Her parça kendi başına karşılaştırılır: baştan bir daha okununca bütünü sayfayla eşleşmiyordu. İki kez okunan kelimede sonraki okuyuş geçerlidir */
    var KE = e.data.kes || [], G = bolum(L, KE, x.length), ayri = function (f) {
      var B = []; G.forEach(function (g, i) { if (!B.length || B[B.length - 1].g !== g) B.push({ g: g, i: [] }); B[B.length - 1].i.push(i); }); return B.map(f);
    }, birlestir = function (Z) {
      var iyi = Z.filter(function (z) { return z.uyum >= .6 && z.kelime.length; }); if (Z.length < 2 || !iyi.length) return Z[0];
      return iyi.reduce(function (t, z) { var S = {}, eski = function (k) { return !S[k.v + "/" + k.i]; }; z.kelime.forEach(function (k) { S[k.v + "/" + k.i] = 1; }); return { hata: t.hata.filter(eski).concat(z.hata), kelime: t.kelime.filter(eski).concat(z.kelime), uyum: Math.max(t.uyum, z.uyum) }; });
    };
    postMessage({ ol: 0 });
    return Promise.resolve(hepsi(top, function (i, s) { return dinle(s, x, L[i]); }, 0, .55, function (i) { var k = on && bul(L[i]); return k && (k.o || k.oP); })).then(function (O) {
      ilkTur = false;
      if (e.data.tek) return bitir(C.topla(C.karsilastir(e.data.ay, O, { tek: 1 })));   /* yeniden okunan tek kelime: şüphede "doğru" denmez */
      var S = [], Z = ayri(function (b) { var P = b.i.map(function (i) { return O[i]; }), A = x.length > 96e5 ? C.yerBul(e.data.ay, P) : e.data.ay, z = C.karsilastir(A, P, null); z.AY = A; b.i.forEach(function (i) { S[i] = C.supheli(z, L[i]); }); z.B = b.i; return z; });
      if (S.indexOf(true) < 0) return bitir(birlestir(Z), O);
      /* yeni dinleyici bu yerleri dinlediyse karar onundur, kayıt ikinci kez dinlenmez; tecvidde okurkenki tek karar geçer (isle ile aynı) */
      if (yeniMi() && L.every(function (p, i) { return !S[i] || IKI.dinledi(p.a / 16000, p.b / 16000); })) { var HM = []; Z.forEach(function (z) { HM = HM.concat(z.hata); C.tekli(z, KAT); }); return bitir(birlestir(Z), O, HM); }
      return Promise.resolve(hepsi(top, function (i, s) { return agirDinle(s, x, L[i]); }, .55, .45, function (i) { if (!S[i]) return O[i]; var k = on && bul(L[i]); return k && (k.o2 || k.o2P) || ON[i]; })).then(function (O2) { bitir(birlestir(Z.map(function (z) { var B = z.B; return B.some(function (i) { return S[i]; }) ? C.emin(C.topla(C.dogrula(z, z.AY, B.map(function (i) { return O2[i]; })))) : z; })), O); });   /* uyarı çıkan yerler bir kez daha dinlenir */
    });
  }).catch(function (h) { postMessage({ hata: String(h && h.message || h) }); });
};
