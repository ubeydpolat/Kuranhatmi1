/* Kitap metni düzeltilince okuyucunun işaret, renk, atıf, me'haz ve notları kelimesinde kalsın diye yerlerini yeni metne taşır.
   Kayıtlar {s: sayfa, ix: paragraf, off: harf, len} ile durur; paragraflar birleşip ayrılınca ix ile off değişir.
   Harita: veri/yer/<kod>-<sürüm>.json  { sayfa: [eski ix, eski off, yeni ix, yeni off, …] }; bir nokta, sonrakine kadar olan harfleri aynı miktarda kaydırır.
   Metin düzeltilip yeni harita konunca aşağıdaki SURUM artırılır. Bir cihazın hangi sürümde olduğu rk_yer'de durur (kod -> sürüm). */
window.HPYer = (function () {
  "use strict";
  var KOK = (document.currentScript && document.currentScript.src || "").replace(/yer\.js.*$/, "");   /* ana ekrandan da yüklenir (oku/yedek.js) */
  var SURUM = { asa: 2, barla: 2, emirdag: 2, icaz: 2, imankufur: 2, kastamonu: 2, lemalar: 2, mektubat: 2, mesnevi: 2, muhakemat: 2, sikke: 2, sozler: 2, sualar: 2, tarihce: 2,
    osasa: 2, osbarla: 1, osemirdag: 1, osicaz: 2, osimankufur: 1, oskastamonu: 1, oslemalar: 2, osmektubat: 2, osmesnevi: 2, osmuhakemat: 1, ossikke: 1, ossozler: 2, ossualar: 3, ostarihce: 1 };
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
  /* bir yeri tek haritayla taşır; yer iki paragrafa bölündüyse birden çok parça döner */
  function parcala(H, y) {
    var h = H[y.s]; if (!h) return [y];
    var out = [], son = y.off + (y.len || 0), k = -1, i;
    for (i = 0; i < h.length; i += 4) if (h[i] === y.ix && h[i + 1] <= y.off) k = i;
    if (k < 0) return [y];
    for (var a = y.off; ; ) {
      var ix = h[k + 2], yeniOff = h[k + 3] + a - h[k + 1], b = son, j = k + 4;
      /* aynı yeni paragrafta süren noktalar tek parçadır */
      while (j < h.length && h[j] === y.ix && h[j + 1] < son && h[j + 2] === ix && h[j + 3] >= yeniOff) { k = j; j += 4; }
      var bolundu = j < h.length && h[j] === y.ix && h[j + 1] < son;
      if (bolundu) b = h[j + 1];
      var p = {}; Object.keys(y).forEach(function (n) { p[n] = y[n]; });
      p.ix = ix; p.off = yeniOff; if (y.len != null) p.len = Math.max(y.len ? 1 : 0, h[k + 3] + b - h[k + 1] - yeniOff - (bolundu ? 1 : 0));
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
  function kitap(kod, adres) {
    var v = surum(kod), SONK = "rk_" + kod + "_son";
    if (!SURUM[kod] || v >= SURUM[kod]) return Promise.resolve([]);
    var son = oku(SONK, null);
    if (!varMi(kod) && !(son && son.ix != null)) { islendi(kod); return adres ? haritalar(kod, v).catch(function () { return []; }) : Promise.resolve([]); }
    return haritalar(kod, v).then(function (H) {
      var once = oku(YT, {})[kod] || 0;
      if (surum(kod) !== v) return H;
      [ISK, RNK, ATK].forEach(function (k) { var L = oku(k, []); if (L.length) yaz(k, listeTasi(L, H, kod, once, k)); });
      if (son && son.ix != null && !(once && son.t >= once)) { var p = tasi(H, { s: son.s, ix: son.ix, off: son.off || 0, len: 1 })[0]; son.ix = p.ix; son.off = p.off; yaz(SONK, son); }
      islendi(kod); return H;
    }).catch(function () {   /* harita inemedi: bundan sonra konan işaretler yeni metne göredir, sonra taşınmaz */
      var B = oku(YT, {}); if (!B[kod]) { B[kod] = Date.now(); yaz(YT, B); } return [];
    });
  }
  return {
    /* kitap açılmadan önce (adres: adreste harf yeri var mı): açılan kitap beklenir, öbürleri arkadan taşınır. Dönen: adreste gelen eski yeri taşıyan işlev */
    hazirla: function (kod, adres) {
      return kitap(kod, adres).then(function (H) {
        Object.keys(SURUM).forEach(function (k) { if (k !== kod && surum(k) < SURUM[k]) { if (varMi(k) || oku("rk_" + k + "_son", null)) kitap(k); else islendi(k); } });
        return function (y) { return H.length ? tasi(H, y)[0] : y; };
      });
    },
    /* bu telefondaki kayıtların tamamı şimdiki metne taşınır; dönen: hepsi taşındı mı */
    hepsi: function () { var A = Object.keys(SURUM); return Promise.all(A.map(function (k) { return kitap(k); })).then(function () { return A.every(function (k) { return surum(k) >= SURUM[k]; }); }); },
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
