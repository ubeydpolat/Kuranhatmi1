/* Kitap metni düzeltilince okuyucunun işaret, renk, atıf, me'haz ve notları kelimesinde kalsın diye yerlerini yeni metne taşır.
   Kayıtlar {s: sayfa, ix: paragraf, off: harf, len} ile durur; paragraflar birleşip ayrılınca ix ile off değişir.
   Harita: veri/yer/<kod>-<sürüm>.json  { sayfa: [eski ix, eski off, yeni ix, yeni off, …] }; bir nokta, sonrakine kadar olan harfleri aynı miktarda kaydırır.
   Sayfa numaraları değişince (Osmanlıca kitaplar, Envâr tertibi) harita beşlidir: { _s: 1, sayfa: [eski ix, eski off, yeni sayfa, yeni ix, yeni off, …] };
   o sürüm SAYFA'ya da yazılır ve kitabın json'unda "sur" olarak durur: telefonda eski metin açılırsa (internet yok) yerler taşınmaz.
   Envâr baskısında bulunmayan uzun bölüm ara sayfadır (67.01, 67.02 …): sayfa numarası her zaman sayıdır, tam sayı olmayabilir.
   Metin düzeltilip yeni harita konunca aşağıdaki SURUM artırılır. Bir cihazın hangi sürümde olduğu rk_yer'de durur (kod -> sürüm). */
window.HPYer = (function () {
  "use strict";
  var KOK = (document.currentScript && document.currentScript.src || "").replace(/yer\.js.*$/, "");   /* ana ekrandan da yüklenir (oku/yedek.js) */
  var SURUM = { asa: 3, barla: 3, emirdag: 3, icaz: 3, imankufur: 4, kastamonu: 3, lemalar: 3, mektubat: 3, mesnevi: 3, muhakemat: 2, sikke: 3, sozler: 4, sualar: 4, tarihce: 3,
    osasa: 3, osbarla: 3, osemirdag: 3, osicaz: 4, osimankufur: 3, oskastamonu: 3, oslemalar: 4, osmektubat: 4, osmesnevi: 4, osmuhakemat: 1, ossikke: 3, ossozler: 5, ossualar: 6, ostarihce: 3 };
  var SAYFA = { osmektubat: 3, osmesnevi: 3, osbarla: 2, osasa: 3, oskastamonu: 2, ostarihce: 2, ossikke: 2, osicaz: 3, oslemalar: 3, ossualar: 4, osemirdag: 2, ossozler: 3 };
  var SONG = "rk_serbest_sonyer", ACILAN = {}, KARSI = {};
  var YK = "rk_yer", YT = "rk_yer_bekle", ISK = "rk_serbest_isaretler", RNK = "rk_serbest_renkler", ATK = "rk_serbest_atiflar", HARITA = {};
  function oku(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function indir(kod, n) {
    var a = kod + "-" + n;
    return HARITA[a] || (HARITA[a] = fetch(KOK + "veri/yer/" + a + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete HARITA[a]; throw e; }));
  }
  function haritalar(kod, bas) {
    var L = []; for (var n = bas + 1; n <= SURUM[kod]; n++) L.push(indir(kod, n));
    return Promise.all(L);
  }
  /* bir yeri tek haritayla taşır; yer iki paragrafa ya da iki sayfaya bölündüyse birden çok parça döner */
  function parcala(H, y) {
    var h = H[y.s]; if (!h) return [y];
    var n = H._s ? 5 : 4, S = function (i) { return H._s ? h[i + 2] : y.s; }, X = function (i) { return h[i + n - 2]; }, O = function (i) { return h[i + n - 1]; };
    var out = [], son = y.off + (y.len || 0), k = -1, i;
    for (i = 0; i < h.length; i += n) if (h[i] === y.ix && h[i + 1] <= y.off) k = i;
    if (k < 0) return [y];
    for (var a = y.off; ; ) {
      var s = S(k), ix = X(k), yeniOff = O(k) + a - h[k + 1], b = son, j = k + n;
      /* aynı yeni paragrafta süren noktalar tek parçadır */
      while (j < h.length && h[j] === y.ix && h[j + 1] < son && S(j) === s && X(j) === ix && O(j) >= yeniOff) { k = j; j += n; }
      var bolundu = j < h.length && h[j] === y.ix && h[j + 1] < son;
      if (bolundu) b = h[j + 1];
      var p = {}; Object.keys(y).forEach(function (n) { p[n] = y[n]; });
      p.s = s; p.ix = ix; p.off = yeniOff; if (y.len != null) p.len = Math.max(y.len ? 1 : 0, O(k) + b - h[k + 1] - yeniOff - (bolundu ? 1 : 0));
      out.push(p);
      if (!bolundu) return out;
      a = b; k = j;
    }
  }
  function tasi(H, y) { return H.reduce(function (L, h) { return L.reduce(function (o, x) { return o.concat(parcala(h, x)); }, []); }, [y]); }
  /* kayıt listesi: işarette yer kaydın kendisidir, öbürlerinde .yer; renkli yer bölünürse her parçası ayrı kayıt olur (aynı id) */
  function listeTasi(L, H, kod, once, tur) {
    var o = [];
    L.forEach(function (x) {
      var y = tur === ISK ? x : x.yer;
      if (!y || y.kod !== kod || (once && x.t >= once)) { o.push(x); return; }
      var P = tasi(H, y); if (tur !== RNK) P = P.slice(0, 1);
      P.forEach(function (p) { if (tur === ISK) { o.push(p); return; } var z = {}; Object.keys(x).forEach(function (n) { z[n] = x[n]; }); z.yer = p; o.push(z); });
    });
    return o;
  }
  function varMi(kod) { return [ISK, RNK, ATK].some(function (k) { return oku(k, []).some(function (x) { return (k === ISK ? x : x.yer || {}).kod === kod; }); }); }
  function surum(kod) { return oku(YK, {})[kod] || 0; }
  function islendi(kod) { var S = oku(YK, {}), B = oku(YT, {}); S[kod] = SURUM[kod]; yaz(YK, S); if (B[kod]) { delete B[kod]; yaz(YT, B); } }
  function sayfali(kod, v) { return (SAYFA[kod] || 0) > v; }
  /* okunan yer: satırı bilinmiyorsa sayfanın başı sayılır */
  function sonTasi(H, x) {
    var p = tasi(H, { s: x.s, ix: x.ix || 0, off: x.off || 0, len: 1 })[0];
    x.s = p.s; if (x.ix != null) { x.ix = p.ix; x.off = p.off; } return x;
  }
  function kitap(kod, adres) {
    var v = surum(kod), SONK = "rk_" + kod + "_son";
    if (!SURUM[kod] || v >= SURUM[kod]) return Promise.resolve([]);
    var son = oku(SONK, null);
    var ortak = oku(SONG, null), sy = sayfali(kod, v); if (!(ortak && ortak.kod === kod && ortak.s)) ortak = null;
    if (!varMi(kod) && !(son && (son.ix != null || sy && son.s)) && !(sy && ortak)) { islendi(kod); return adres ? haritalar(kod, v).catch(function () { return []; }) : Promise.resolve([]); }
    return haritalar(kod, v).then(function (H) {
      var once = oku(YT, {})[kod] || 0;
      if (surum(kod) !== v) return H;
      [ISK, RNK, ATK].forEach(function (k) { var L = oku(k, []); if (L.length) yaz(k, listeTasi(L, H, kod, once, k)); });
      if (son && (son.ix != null || sy && son.s) && !(once && son.t >= once)) yaz(SONK, sonTasi(H, son));
      if (sy && ortak && !(once && ortak.t >= once)) { ACILAN[kod] = ortak.s; yaz(SONG, sonTasi(H, ortak)); }
      islendi(kod); return H;
    }).catch(function () {   /* harita inemedi: bundan sonra konan işaretler yeni metne göredir, sonra taşınmaz */
      var B = oku(YT, {}); if (!B[kod]) { B[kod] = Date.now(); yaz(YT, B); } return [];
    });
  }
  return {
    /* kitap açılmadan önce (adres: adreste harf yeri var mı, sur: açılan metnin sayfa sürümü): açılan kitap beklenir, öbürleri arkadan taşınır.
       Dönen: adreste gelen eski yeri taşıyan işlev; harf yeri yoksa sayfa ancak "Kaldığınız yer"den gelmişse eskidir */
    hazirla: function (kod, adres, sur) {
      if ((SAYFA[kod] || 0) > (sur || 0)) return Promise.resolve(null);
      var os = kod.replace(/^(os)?/, "os");
      if (SAYFA[os] && !KARSI[os]) fetch(KOK + "veri/yer/" + os + "-karsi.json?v=" + SAYFA[os]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (H) { KARSI[os] = H; }).catch(function () {});
      return kitap(kod, adres).then(function (H) {
        Object.keys(SURUM).forEach(function (k) { if (k !== kod && surum(k) < SURUM[k]) { if (varMi(k) || oku("rk_" + k + "_son", null)) kitap(k); else islendi(k); } });
        return function (y) { return !H.length ? y : y.off != null ? tasi(H, y)[0] : y.s === ACILAN[kod] ? tasi(H, { s: y.s, ix: 0, off: 0, len: 1 })[0] : y; };
      });
    },
    /* bu telefondaki kayıtların tamamı şimdiki metne taşınır; dönen: hepsi taşındı mı */
    hepsi: function () { var A = Object.keys(SURUM); return Promise.all(A.map(function (k) { return kitap(k); })).then(function () { return A.every(function (k) { return surum(k) >= SURUM[k]; }); }); },
    /* yedekteki okunan yer (x: {s, ix, off}) bugünkü sayfa numarasına taşınır */
    sonYer: function (kod, x, v) {
      v = +v || 0; if (!x || !x.s || !SURUM[kod] || v >= SURUM[kod]) return Promise.resolve(x);
      return haritalar(kod, v).then(function (H) { return sonTasi(H, x); });
    },
    /* Latince ↔ Osmanlıca: açık kitaptaki yerin (y: {s, bas} ya da {s, ix, kel: kelime sırası}) hedef kitaptaki karşılığı.
       Sayfaları ayrı olan kitapta <kod>-karsi.json kullanılır: { Latince sayfa: [ix, kelime, Osmanlıca sayfa, ix, kelime, …] }; liste inmediyse null döner */
    karsi: function (hedef, y) {
      var os = hedef.replace(/^(os)?/, "os"), H = KARSI[os], ix = y.ix || 0, kel = y.kel || 0, e = null, h, i, o = {};
      if (!SAYFA[os]) return y; if (!H) return null;
      var geride = function (a, b) { return a < ix || a === ix && b <= kel; };
      if (hedef === os) { h = H[y.s] || []; for (i = 0; i < h.length; i += 5) if (geride(h[i], h[i + 1])) e = [h[i], h[i + 1], h[i + 2], h[i + 3], h[i + 4]]; }
      else Object.keys(H).forEach(function (s) { h = H[s]; for (var i = 0; i < h.length; i += 5) if (h[i + 2] === y.s && geride(h[i + 3], h[i + 4]) && (!e || h[i + 3] > e[0] || h[i + 3] === e[0] && h[i + 4] >= e[1])) e = [h[i + 3], h[i + 4], +s, h[i], h[i + 1]]; });
      if (!e) return null;
      Object.keys(y).forEach(function (k) { o[k] = y[k]; }); delete o.bas;
      o.s = e[2]; o.ix = e[3]; o.off = 0; o.kel = e[4] + (e[0] === ix ? kel - e[1] : 0);
      if (y.bas && !o.ix && !o.kel) { delete o.ix; delete o.off; delete o.kel; o.bas = 1; }
      return o;
    },
    /* kitabın metin sürümü: metin bu sayıyla istenir (sw.js) */
    metin: function (kod) { return SURUM[kod] || 0; },
    surumler: function () { return oku(YK, {}); },
    /* yedekten gelen kayıtlar: yedeğin alındığı sürümden bugüne taşınır */
    yedek: function (L, S, renk) {   /* renk: 1 renkli yerler, "isaret" yer işaretleri (yer, kaydın kendisidir) */
      var kod = {}, tur = renk === "isaret" ? ISK : renk ? RNK : ATK; L.forEach(function (x) { var y = tur === ISK ? x : x && x.yer; if (y && SURUM[y.kod]) kod[y.kod] = 1; });
      return Object.keys(kod).reduce(function (z, k) {
        var v = (S && +S[k]) || 0; if (v >= SURUM[k]) return z;
        return z.then(function (L2) { return haritalar(k, v).then(function (H) { return listeTasi(L2, H, k, 0, tur); }); });
      }, Promise.resolve(L));
    }
  };
})();
