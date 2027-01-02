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
  /* Osmanlıca seçiliyken kitabın adı (kapaktaki ve kitapların metnindeki yazılışla) */
  var OA = { asa: "عصاىِ موسى", barla: "بارلا لاحقه‌سى", emirdag: "أميرطاغ لاحقه‌سى", icaz: "إشارات الإعجاز", imankufur: "ايمان و كفر موازنه‌لرى", kastamonu: "قسطمونى لاحقه‌سى", lemalar: "لمعه‌لر", mektubat: "مكتوبات", mesnevi: "مثنوئِ نوريه", muhakemat: "محاكمات", sikke: "سكّۀِ تصديقِ غيبى", sozler: "سوزلر", sualar: "شعاعلر", tarihce: "تاريخچۀِ حيات" };
  function kitaplar(osm) {
    return Object.keys(EV).map(function (k) { return { k: k, ad: EV[k][0], kisa: EV[k][1], im: T + "ikon/kitap-" + k + "-capraz.webp" }; })
      .concat(Object.keys(RK).map(function (k) { var o = (osm ? "os" : "") + k; return { k: o, ad: RK[k][0], os: osm ? OA[k] : "", kisa: RK[k][1] || RK[k][0], im: T + "risale-oku/kapak/" + o + ".webp?v=3" }; }))
      .sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr", { ignorePunctuation: true }); });
  }
  var soz = {};
  function getir(y) { return soz[y] = soz[y] || fetch(T + y).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { delete soz[y]; throw e; }); }

  /* ---------- Kur'an: cüz ve sûre listesi ---------- */
  function kuran() {
    return Promise.all([getir("kuran-oku/veri/cuz-sayfa.json"), getir("kuran-oku/veri/sure-bilgi.json"), getir("kuran-oku/veri/sayfa-ayet.json")]).then(function (v) {
      /* KS: sayfalar sûre adıyla; bir sayfada birkaç sûre varsa (öncekinin sonu, yeni başlayanlar) her biri ayrı satırdır ve sayfayı eşit bölüşür (a: 106, 106.5).
         no: o satırda başlayan sûre (gidince başlığı açılır). AY[sûre]: ayetleri; a'ları satırın içinde sırayla durur (kod/sayfa-ayet.js: her sayfanın ilk ayeti) */
      var KS = [], S = [], AY = [], B = v[1], F = v[2];
      F.forEach(function (f, i) {
        var p = i + 1, y = F[i + 1] || [115, 1], R = [], s, n;
        for (s = f[0], n = f[1]; s < y[0] || s === y[0] && n < y[1]; s++, n = 1) R.push([s, n, s === y[0] ? y[1] - 1 : B[s - 1][3]]);
        R.forEach(function (r, j) {
          var b = B[r[0] - 1], a = p + j / R.length, w = 1 / R.length / (r[2] - r[1] + 1), L = AY[r[0]] = AY[r[0]] || [];
          KS.push(r[1] === 1 ? { a: a, ad: "Sayfa " + p + " · " + b[1], no: r[0] } : { a: a, ad: "Sayfa " + p + " · " + b[1] });
          if (r[1] === 1) S.push({ a: a, ad: b[1], no: r[0] });
          for (n = r[1]; n <= r[2]; n++) L.push({ a: a + (n - r[1]) * w, ad: n + ". ayet", tam: b[1] + " " + n + ". ayet", no: r[0], ay: n, bas: !j && n === r[1] });   /* bas: sayfanın ilk ayeti */
        });
      });
      var KL = v[0].map(function (c, i) { return { a: c[0], ad: (i + 1) + ". Cüz", alt: [0, 1, 2, 3].map(function (h) { return { a: c[0] + 5 * h, ad: (h + 1) + ". Hizip" }; }) }; });
      /* harf sırasıyla: kullanıcı istedi, aranan sûre adından kolay bulunur (b: bittiği yer). Altında ayetleri (02.01.2027, kullanıcı istedi) */
      var SL = S.map(function (s, i) { return { a: s.a, b: S[i + 1] ? S[i + 1].a : Infinity, ad: s.ad, no: s.no, alt: AY[s.no] }; }).sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr", { ignorePunctuation: true }); });
      return { K: [{ ad: "Cüz", L: KL }, { ad: "Sûre", L: SL }], S: KS, yer: function (v) { var L = AY[Math.floor(v / 1000)], y = L && L[Math.max(1, Math.floor(v % 1000)) - 1]; return y && y.a; }, cuz: function (p) { return KL.reduce(function (n, c, i) { return c.a <= p ? i + 1 : n; }, 1); } };
    });
  }
  /* ---------- öbür kitaplar: bolum-liste.json → { L: [[a, ad, alt, ix, off, len]], S: [[ilk, son, ön yazı, fark]], P: [[adres, başladığı a]] } ---------- */
  function ac1(L) { return L.map(function (x) { return { a: x[0], ad: x[1], alt: x[2] ? ac1(x[2]) : [], y: x.length > 3 ? { ix: x[3], off: x[4], len: x[5] } : null }; }); }
  function hazir(kod) {
    return Promise.all([getir("oku/bolum-liste.json?v=" + SURUM), getir(EV[kod] ? "oku/bolum-on.json?v=" + SURUM : "oku/bas/" + kod + ".json?v=" + SURUM).catch(function () { return []; }), osad(kod)]).then(function (r) {
      var j = r[0], x = j[kod], S = [], L = ac1(x.L);
      baslar(L, EV[kod] ? L.map(function (y) { return ((r[1][kod] || {})[y.a] || "").replace(/^(.{20,44}\S*)\s.*$/, "$1…"); }) : r[1]); x.S.forEach(function (r) { for (var n = r[0]; n <= r[1]; n++) S.push({ a: n, ad: (r[2] || "Sayfa ") + +(n - (r[3] || 0)).toFixed(2) }); });
      osadlar(L, r[2]); if (/^os/.test(kod)) osSayfa(S); return { K: [{ ad: "", L: L }], S: S, P: x.P };
    });
  }
  /* bölümün, ilk alt bölümünden önceki ilk sözleri (oku/bas, kod/bolum-liste.js): ikinci sırada üsttekinin adı yerine yazılır (02.01.2027, kullanıcı istedi) */
  function baslar(L, B) { if (B && B.length === L.length) L.forEach(function (x, i) { if (B[i]) x.bas = B[i]; }); }
  /* Osmanlıca nüshada bölüm adları kitabın kendi metnindeki yazısıyla (oku/osad, kod/bolum-osad.js; 02.01.2027, kullanıcı istedi). lat: Latince adı; karşılığı bulunmayan Latince kalır */
  function osad(kod) { return /^os/.test(kod) ? getir("oku/osad/" + kod + ".json?v=" + SURUM).catch(function () { return null; }) : Promise.resolve(null); }
  function osadlar(L, r) {
    if (!r) return; var F = []; L.forEach(function (x) { F.push(x); (x.alt || []).forEach(function (y) { F.push(y); }); }); if (F.length !== r.A.length) return;
    F.forEach(function (x, i) { x.lat = x.ad; if (r.A[i]) x.ad = r.A[i]; }); L.forEach(function (x, i) { if (x.bas && r.B[i]) x.bas = r.B[i]; });
  }
  /* sayfa sırası da Osmanlıca: "صحيفه ٤٤٠" (02.01.2027, kullanıcı istedi). "Git" düğmesi lat'ı yazar */
  function osSayfa(S) { S.forEach(function (x) { x.lat = x.ad; x.ad = x.ad.replace("Emirdağ", "أميرطاغ").replace("Sayfa", "صحيفه").replace(/\d/g, function (n) { return "٠١٢٣٤٥٦٧٨٩"[n]; }); }); return S; }
  /* ---------- ilk cümle ---------- */
  function kirp(t) {
    t = String(t || "").replace(/[\uE000-\uF8FF]/g, "").replace(/\s+/g, " ").trim(); if (t.length <= 210) return t;
    var c = /^.{110,210}?[.!?؟](?=\s)/.exec(t); return c ? c[0] : t.slice(0, 210).replace(/\s\S*$/, "") + "…";
  }
  /* ust: üstteki sırada yazan, sözün ilk kelimeleriyle kurulmuş ad ("Hulusi Bey · Elimizde mevcud olan…"). Altta aynı sözler tekrar edilmez, yazı kaldığı yerden sürer (02.01.2027, kullanıcı istedi) */
  function devam(T, ust) {
    var H = function (y) { return y.toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâîû\u0620-\u064A]/g, ""); }, A, yer = [], N = "", i, j;
    if (!/…$/.test(ust || "")) return ""; A = H(ust.replace(/^.* · /, "")); if (A.length < 10) return "";
    for (i = 0; i < T.length; i++) { var h = H(T[i]); if (h.length === 1) { N += h; yer.push(i); } }
    j = N.indexOf(A); if (j < 0) return ""; i = yer[j + A.length - 1] + 1; while (i < T.length && !/\s/.test(T[i])) i++;
    T = T.slice(i).trim(); return H(T).length < 20 ? "" : "…" + kirp(T);
  }
  /* Risale: sayfanın başı; bölümün başladığı sayfada başlıktan sonrası */
  function risaleOn(L, s, b) {
    var sf = L.filter(function (x) { return x.s === s.a; })[0], y = b && b.y, M; if (!sf || !sf.m) return "";
    M = sf.m.map(String); if (y) { M = M.slice(y.ix); if (M[0]) { var k = M[0].slice(y.off + y.len); M[0] = y.len && /^[a-zçğıöşüâîûA-ZÇĞİÖŞÜ'’\u0620-\u065F\u066E-\u06D3]/.test(k) ? M[0].length < 90 ? "" : M[0] : k.replace(/^[\s:.\-–—]+/, ""); } }   /* başlık kelimenin içinde bitiyorsa ("İkinci Mes'elenin Hülâsası") söz ortasından başlamasın */
    M = M.filter(function (x) { return x.trim(); });
    var dv = b && b.ust && devam(M.join(" "), b.ust); if (dv) return dv;
    var tr = /[a-zçğıöşü]/, n = 0; while (n < M.length && !tr.test(M[n])) n++; if (n < M.length) M = M.slice(n);   /* Latince kitapta baştaki besmele, âyet ya da büyük harfli başlık geçilir: konuyu anlatan söz görünsün */
    if (b && b.bas && /[\u0600-\u06FF]/.test(b.bas)) {   /* Osmanlıca: bölümün başındaki ad, besmele ve âyet geçilir */
      var T = M.join(" "), j = T.indexOf(b.bas.replace(/^…|…$/g, "")); if (j > 0) return (/^…/.test(b.bas) ? "…" : "") + kirp(T.slice(j));
    }
    var t = "";
    for (var i = 0; i < M.length && t.length < 170; i++) t += (t ? " " : "") + M[i];
    return (y || !/^[a-zçğıöşü]/.test(t) ? "" : "…") + kirp(t);
  }
  /* Kur'an: o sayfada (sûrenin başında) okunan ilk ayet */
  function kuranOn(x, s, b) {
    var p = Math.floor(s.a), no = s.no || b && b.no, c = x.cuz(p);
    return getir("kuran-oku/veri/" + (c < 10 ? "0" : "") + c + ".json").then(function (L) {
      var r = b && b.ay && L.filter(function (a) { return a[0] === b.no && a[1] === b.ay; })[0] || no && L.filter(function (a) { return a[0] === no && a[1] === 1; })[0] || L.filter(function (a) { return a[2] === p; })[0]; return r ? kirp(r[4]) : "";
    });
  }
  /* Hizbü'l-Hakaik, Hizbü'l-Kur'an, Tesbihat: bolum-on.json (kod/bolum-liste.js) */
  function evradOn(kod, s, b) { return getir("oku/bolum-on.json?v=" + SURUM).then(function (j) { return j[kod][b && j[kod][b.a] ? b.a : s.a] || ""; }); }
  var SURUM = "20270102b";
  /* gidilecek ayet (sûre x 1000 + ayet; sûrenin başı: sûre x 1000); sayfanın başıysa 0 */
  function ayetYeri(s, b) { return b && b.ay > 1 ? b.bas ? 0 : b.no * 1000 + b.ay : (s.no || b && b.no || 0) * 1000; }
  function adres(kod, x, s, b, don) {
    var g = don ? "&geri=" + encodeURIComponent(don) : "", p = s && Math.floor(s.a);
    if (kod === "kuran") { var no = s && ayetYeri(s, b), c = s && x.cuz(p); return T + "kuran-oku/?iz=serbest" + (s ? "&c=" + c + (no ? "&ay=" + no : "&s=" + p) : "") + g; }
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
  /* ---------- Latince ↔ Osmanlıca: seçili sayfanın öbür nüshadaki sayfası ----------
     Sayfalar Envâr tertibinde ayrıdır: veri/yer/os<kod>-karsi.json { Latince sayfa: [ix, kelime, Osmanlıca sayfa, ix, kelime, …] } (risale-oku/yer.js: karsi). İki kitapta sayfalar aynıdır */
  var AYNI = { imankufur: 1, muhakemat: 1 };
  function karsi(kod, os, a, ix) {
    var p = Math.floor(a); if (AYNI[kod]) return Promise.resolve(p);
    return getir("risale-oku/veri/yer/os" + kod + "-karsi.json").then(function (H) {
      var en = 0, e1 = -1, e2 = -1;
      if (os) { for (var q = p; q > 0 && !H[q]; q--); var h = H[q] || [], i; en = h[2] || p; if (q < p) return h[h.length - 3] || p; for (i = 0; i < h.length; i += 5) if (h[i] <= ix) en = h[i + 2]; return en; }
      Object.keys(H).forEach(function (s) { var h = H[s]; for (var i = 0; i < h.length; i += 5) { var x = h[i + 2], y = h[i + 3]; if ((x < p || x === p && y <= ix) && (x > e1 || x === e1 && y >= e2)) { e1 = x; e2 = y; en = +s; } } });
      return en || p;
    }).catch(function () { return p; });
  }
  /* geçilen nüshada açılacak yer: seçili alt bölüm orada da varsa o (adı ve sırası aynıdır), yoksa karşılık gelen sayfa */
  function karsiYer(g, L) {
    var x = g.x, b = x && (x.ust || x.asil), A = b && (x.ust ? [L[x.u]] : (L[x.u] || {}).alt || []).filter(function (y) { return y && (y.lat || y.ad) === (b.lat || b.ad); }), n = g.sira;
    var y = A && (A[n] || A[0]); return g.bas && y ? y.a : y && Math.floor(y.a) === g.p ? y.a : g.p;
  }
  function osmAc(kod) {   /* okunan kitabın yazısı; Kur'an'dan açılınca en son okunan Risale'ninki */
    if (!EV[kod]) return /^os/.test(kod);
    return Object.keys(RK).reduce(function (e, k) { [k, "os" + k].forEach(function (x) { var t = +J("rk_" + x + "_son").t || 0; if (t > e[0]) e = [t, x !== k]; }); return e; }, [0, false])[1];
  }
  function ac(o) {
    var osm = osmAc(o.kod), ilk = osm, B = kitaplar(osm), ben = B.reduce(function (n, x, i) { return x.k === o.kod ? i : n; }, 0), gel = null, once = null;
    var harf = { ad: ["Latince", "Osmanlıca"], i: +osm, ilk: +osm, var: function (i) { return !EV[B[i].k]; },
      /* n: istenen yazı; s: seçili sayfa, x: seçili alt bölüm, bas: o sayfada başlayan bölüm */
      gec: function (n, i, s, x, bas) {
        var kod = B[i].k.replace(/^os/, ""), g = null, b = x && (x.ust || x.asil);
        if (s && once && once.kod === kod && once.a === s.a && once.ad === (b && (b.lat || b.ad))) g = { v: once.v };   /* hiç çevrilmeden geri dönülürse yer kaymaz */
        else if (s) g = { x: x, bas: !!bas, p: karsi(kod, !!n, s.a, bas && bas.y ? bas.y.ix : 0) };
        gel = { i: i, g: g, v: s && (bas ? bas.a : s.a), kod: kod }; osm = !!n; harf.i = +osm; kitaplar(osm).forEach(function (y, j) { B[j].k = y.k; B[j].im = y.im; B[j].os = y.os; });
      } };
    function yerinde(z, i) {   /* yazı değiştiyse kitap aynı yerde açılır */
      var h = gel; gel = null; if (!h || h.i !== i || !h.g) return z;
      return Promise.resolve(h.g.p).then(function (p) {
        h.g.p = p; var L = z.K[0].L, y = {}, v = h.g.v || karsiYer(h.g, L); Object.keys(z).forEach(function (k) { y[k] = z[k]; }); y.v = v;
        var s = z.S.reduce(function (e, q) { return q.a <= v ? q : e; }, z.S[0]), b = null; L.forEach(function (q) { [q].concat(q.alt).forEach(function (r) { if (r.a <= v && (!b || r.a >= b.a)) b = r; }); });
        once = { kod: h.kod, a: s && s.a, ad: b && (b.lat || b.ad), v: h.v }; return y;
      });
    }
    return HPSec.ac({ B: B, b: ben, harf: harf, ver: function (i) {
      var k = B[i].k, bu = k === o.kod; if (bu && !EV[k]) return yerinde(o.su(null), i);
      return (k === "kuran" ? kuran() : hazir(k)).then(function (x) {
        var on = k === "kuran" ? function (s, b) { return kuranOn(x, s, b); } : EV[k] ? function (s, b) { return evradOn(k, s, b); }
          : function (s, b, ust) { return getir("risale-oku/veri/" + k + ".json").then(function (j) { return risaleOn(j.sayfalar, s, b && Object.assign({}, b, { ust: ust })); }); };   /* kitap böylece "Git"ten önce inmiş olur */
        var z = bu && o.su(x); if (z) { if (z.S === x.S || k === "kuran") z.on = on; return z; }
        return yerinde({ on: on, K: x.K, S: x.S, v: yeri(k, x), git: function (s, b) { o.gec(adres(k, x, s, b, o.don)); } }, i);
      }).catch(function () { return bu && o.su(null) || { K: [], S: [], v: 0, git: function () { o.gec(adres(k, null, null, null, o.don)); } }; });
    } });
  }
  window.HPKitap = { ac: ac, ayetYeri: ayetYeri, adres: adres, parca: parca, kitaplar: kitaplar, baslar: baslar, osad: osad, osadlar: osadlar, osSayfa: osSayfa, risaleOn: risaleOn };
})();
