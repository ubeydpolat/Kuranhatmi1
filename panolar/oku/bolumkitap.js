/* Bölüm seçme penceresinin (bolumsec.js) en üstündeki kitap sırası ve her kitabın bölüm, sayfa listesi (01.01.2027, kullanıcı istedi):
   okunan kitap seçili açılır; yana ittirince öbür kitapların bölümleri gelir, "Git" deyince o kitabın sayfası açılır. Kitaplar harf sırasıyladır.
   Listeler bolum-liste.json'dadır; kod/bolum-liste.js sayfaların kendisinden çıkarır. Kur'an'ınki ../kuran-oku/veri'den hesaplanır.
   HPKitap.ac({ kod, su, gec, don })
     kod: okunan kitap (Risale kodu; kuran, hizb, hizbk, tesbihat)
     su(veri) → okunan kitabın { K, S, v, git } listesi; veri: o kitabın hazır listesi (Kur'an ve Risale'de null)
     gec(adres): başka kitaba geçer; don: geri tuşunun döneceği adres */
(function () {
  "use strict";
  if (window.HPKitap) return;
  var T = new URL("../", document.currentScript.src).href, J = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null") || {}; } catch (e) { return {}; } };
  var EV = { kuran: ["Kur'an-ı Kerîm", "Kur'an"], hizb: ["Hizbü'l-Hakaik", "Hakaik"], hizbk: ["Hizbü'l-Kur'an", "H. Kur'an"], tesbihat: ["Namaz Tesbihatı", "Tesbihat"] };
  var RK = { asa: ["Asâ-yı Mûsâ"], barla: ["Barla Lâhikası", "Barla"], emirdag: ["Emirdağ Lâhikası", "Emirdağ"], icaz: ["İşârâtü'l-İ'câz", "İşârât"], imankufur: ["İman ve Küfür Müvazenesi", "İman Küfür"], kastamonu: ["Kastamonu Lâhikası", "Kastamonu"],
    lemalar: ["Lem'alar"], mektubat: ["Mektubat"], mesnevi: ["Mesnevî-i Nuriye", "Mesnevî"], muhakemat: ["Muhâkemat"], sikke: ["Sikke-i Tasdik-i Gaybî", "Sikke"], sozler: ["Sözler"], sualar: ["Şualar"], tarihce: ["Tarihçe-i Hayat", "Tarihçe"] };
  function kitaplar(osm) {
    return Object.keys(EV).map(function (k) { return { k: k, ad: EV[k][0], kisa: EV[k][1], im: T + "ikon/kitap-" + k + "-capraz.webp" }; })
      .concat(Object.keys(RK).map(function (k) { var o = (osm ? "os" : "") + k; return { k: o, ad: RK[k][0] + (osm ? " (Osmanlıca)" : ""), kisa: RK[k][1] || RK[k][0], im: T + "risale-oku/kapak/" + o + ".webp?v=3" }; }))
      .sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr", { ignorePunctuation: true }); });
  }
  var soz = {};
  function getir(y) { return soz[y] = soz[y] || fetch(T + y).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete soz[y]; throw e; }); }

  /* ---------- Kur'an: cüz ve sûre listesi ---------- */
  function kuran() {
    return Promise.all([getir("kuran-oku/veri/cuz-sayfa.json"), getir("kuran-oku/veri/sure-bilgi.json")]).then(function (v) {
      var say = {}, sira = {}; v[1].forEach(function (s) { say[s[4]] = (say[s[4]] || 0) + 1; });
      var S = v[1].map(function (s) { var i = sira[s[4]] || 0; sira[s[4]] = i + 1; return { a: s[4] + i / say[s[4]], ad: s[1], no: s[0], p: s[4] }; });
      /* sayfalar sûre adıyla; bir sayfada birkaç sûre başlıyorsa her biri ayrı satır. no: o sayfada başlayan sûre (gidince başlığı açılır) */
      var KS = [], ad = "", i = 0;
      for (var p = 1; p <= 604; p++) {
        if (!S[i] || S[i].p !== p) KS.push({ a: p, ad: "Sayfa " + p + " · " + ad });
        for (; S[i] && S[i].p === p; i++) { ad = S[i].ad; KS.push({ a: S[i].a, ad: "Sayfa " + p + " · " + ad, no: S[i].no }); }
      }
      var KL = v[0].map(function (c, i) { return { a: c[0], ad: (i + 1) + ". Cüz", alt: [0, 1, 2, 3].map(function (h) { return { a: c[0] + 5 * h, ad: (h + 1) + ". Hizip" }; }) }; });
      /* harf sırasıyla: kullanıcı istedi, aranan sûre adından kolay bulunur (b: bittiği yer) */
      var SL = S.map(function (s, i) { return { a: s.a, b: S[i + 1] ? S[i + 1].a : Infinity, ad: s.ad, no: s.no }; }).sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr", { ignorePunctuation: true }); });
      return { K: [{ ad: "Cüz", L: KL }, { ad: "Sûre", L: SL }], S: KS, cuz: function (p) { return KL.reduce(function (n, c, i) { return c.a <= p ? i + 1 : n; }, 1); } };
    });
  }
  /* ---------- öbür kitaplar: bolum-liste.json → { L: [[a, ad, alt, ix, off, len]], S: [[ilk, son, ön yazı, fark]], P: [[adres, başladığı a]] } ---------- */
  function ac1(L) { return L.map(function (x) { return { a: x[0], ad: x[1], alt: x[2] ? ac1(x[2]) : [], y: x.length > 3 ? { ix: x[3], off: x[4], len: x[5] } : null }; }); }
  function hazir(kod) {
    return getir("oku/bolum-liste.json?v=" + SURUM).then(function (j) {
      var x = j[kod], S = []; x.S.forEach(function (r) { for (var n = r[0]; n <= r[1]; n++) S.push({ a: n, ad: (r[2] || "Sayfa ") + +(n - (r[3] || 0)).toFixed(2) }); });
      return { K: [{ ad: "", L: ac1(x.L) }], S: S, P: x.P };
    });
  }
  /* ---------- ilk cümle ---------- */
  function kirp(t) {
    t = String(t || "").replace(/[\uE000-\uF8FF]/g, "").replace(/\s+/g, " ").trim(); if (t.length <= 130) return t;
    var c = /^.{40,130}?[.!?؟](?=\s)/.exec(t); return c ? c[0] : t.slice(0, 130).replace(/\s\S*$/, "") + "…";
  }
  /* Risale: sayfanın başı; bölümün başladığı sayfada başlıktan sonrası */
  function risaleOn(L, s, b) {
    var sf = L.filter(function (x) { return x.s === s.a; })[0], y = b && b.y, M; if (!sf || !sf.m) return "";
    M = sf.m.map(String); if (y) { M = M.slice(y.ix); if (M[0]) M[0] = M[0].slice(y.off + y.len).replace(/^[\s:.\-–—]+/, ""); }
    M = M.filter(function (x) { return x.trim(); });
    var tr = /[a-zçğıöşü]/, n = 0; while (n < M.length && !tr.test(M[n])) n++; if (n < M.length) M = M.slice(n);   /* Latince kitapta baştaki besmele, âyet ya da büyük harfli başlık geçilir: konuyu anlatan söz görünsün */
    var t = "";
    for (var i = 0; i < M.length && t.length < 60; i++) t += (t ? " " : "") + M[i];
    return (y || !/^[a-zçğıöşü]/.test(t) ? "" : "…") + kirp(t);
  }
  /* Kur'an: o sayfada (sûrenin başında) okunan ilk ayet */
  function kuranOn(x, s, b) {
    var p = Math.floor(s.a), no = s.no || b && b.no, c = x.cuz(p);
    return getir("kuran-oku/veri/" + (c < 10 ? "0" : "") + c + ".json").then(function (L) {
      var r = no && L.filter(function (a) { return a[0] === no && a[1] === 1; })[0] || L.filter(function (a) { return a[2] === p; })[0]; return r ? kirp(r[4]) : "";
    });
  }
  /* Hizbü'l-Hakaik, Hizbü'l-Kur'an, Tesbihat: bolum-on.json (kod/bolum-liste.js) */
  function evradOn(kod, s, b) { return getir("oku/bolum-on.json?v=" + SURUM).then(function (j) { return j[kod][b && j[kod][b.a] ? b.a : s.a] || ""; }); }
  var SURUM = "20270101a";
  function adres(kod, x, s, b, don) {
    var g = don ? "&geri=" + encodeURIComponent(don) : "", p = s && Math.floor(s.a);
    if (kod === "kuran") { var no = s && (s.no || b && b.no), c = s && x.cuz(p); return T + "kuran-oku/?iz=serbest" + (s ? "&c=" + c + (no ? "&ay=" + no * 1000 : "&s=" + p) : "") + g; }
    if (x && x.P) { var i = x.P.reduce(function (n, y, j) { return !s || y[1] <= p ? (s || !j ? j : n) : n; }, 0), t = kod === "tesbihat" ? Math.floor(x.P[i][1] / 1000) * 1000 : 0; return T + "kuran-oku/?iz=serbest&" + x.P[i][0] + (s ? "&s=" + (p - t) : "") + g; }
    if (EV[kod]) return T + "kuran-oku/?iz=serbest&" + { hizb: "hz=1&tum=1", hizbk: "hk=1&hkp=30", tesbihat: "ts=sabah" }[kod] + g;
    return T + "risale-oku/?k=" + kod + (s ? "&s=" + s.a + (b && b.y ? "&ix=" + b.y.ix + "&off=" + b.y.off + "&len=" + b.y.len + "&yn=1" : "") : "") + g;
  }
  /* öbür kitap, orada en son okunan yerle açılır */
  function yeri(kod, x) {
    var j;
    if (kod === "kuran") return J("ko_iz_serbest_sonyer").p || 1;
    if (kod === "hizb" || kod === "hizbk") return J((kod === "hizb" ? "hz" : "hk") + "_serbest_sonyer").p || x.S[0].a;
    if (kod === "tesbihat") { j = J("ts_serbest_sonyer"); return parca(x, "ts=" + j.ts, j.p); }
    return J("rk_" + kod + "_son").s || x.S[0].a;
  }
  /* tesbihatta her bölümün sayfaları 1'den başlar; listede bölüm sırası x 1000 eklenir */
  function parca(x, q, p) { var y = (x.P || []).filter(function (y) { return y[0] === q; })[0]; return y ? Math.floor(y[1] / 1000) * 1000 + (p || 1) : x.S[0].a; }
  function ac(o) {
    var osm = /^os/.test(o.kod), B = kitaplar(osm), ben = B.reduce(function (n, x, i) { return x.k === o.kod ? i : n; }, 0);
    return HPSec.ac({ B: B, b: ben, ver: function (i) {
      var k = B[i].k; if (i === ben && !EV[k]) return o.su(null);
      return (k === "kuran" ? kuran() : hazir(k)).then(function (x) {
        var on = k === "kuran" ? function (s, b) { return kuranOn(x, s, b); } : EV[k] ? function (s, b) { return evradOn(k, s, b); }
          : function (s, b) { return getir("risale-oku/veri/" + k + ".json").then(function (j) { return risaleOn(j.sayfalar, s, b); }); };   /* kitap böylece "Git"ten önce inmiş olur */
        var z = i === ben && o.su(x); if (z) { if (z.S === x.S || k === "kuran") z.on = on; return z; }
        return { on: on, K: x.K, S: x.S, v: yeri(k, x), git: function (s, b) { o.gec(adres(k, x, s, b, o.don)); } };
      }).catch(function () { return i === ben && o.su(null) || { K: [], S: [], v: 0, git: function () { o.gec(adres(k, null, null, null, o.don)); } }; });
    } });
  }
  window.HPKitap = { ac: ac, adres: adres, parca: parca, kitaplar: kitaplar, risaleOn: risaleOn };
})();
