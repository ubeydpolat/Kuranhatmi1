/* Risale-i Nur lügati ve Arapça ibarelerin meali.
   Veri: lugat/kelime.json [kelime, mana, (varsa) ek alınca değişen kökü], lugat/terkip.json [terkip, mana], lugat/meal.json [Arapça, meal, kaynak].
   lugat/osmanlica.json {kelime:{kelime: yazılış}, terkip:{terkip: yazılış}}: Osmanlıca yazılışlar; iki manası ayrı yazılan
   kelimede yazılış dizidir. Yalnız teyit edilenler durur; olmayan kelimede yazılış gösterilmez.
   Kelimeler sözlükte yalın hâliyle durur; metindeki ekli hâli ("mevcudatın", "Rahmetten") burada ekleri
   ayrılarak bulunur. Arapça ibareler harekesiz ve elifsiz iskeletiyle karşılaştırılır; böylece aynı ayetin
   farklı imlâları (السَّمَاوَات / السَّمٰوَات) tek kayıtla eşleşir. */
(function () {
  "use strict";
  var KEL = {}, KELF = {}, TER = {}, MEAL = [], HAM = { kelime: [], terkip: [], meal: [] }, hazir = null, OSM = { kelime: {}, terkip: {} };

  function kucuk(s) { return String(s == null ? "" : s).replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase().replace(/[’‘`´]/g, "'"); }
  function sade(s) { return s.replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u"); }
  function tirnaksiz(s) { return s.replace(/'/g, ""); }

  /* ---------- kelime kökü ---------- */
  var EK = ("lar ler ı i u ü sı si su sü yı yi yu yü nı ni nu nü a e ya ye na ne da de ta te nda nde dan den tan ten ndan nden " +
    "ın in un ün nın nin nun nün la le yla yle dır dir dur dür tır tir tur tür ım im um üm m ımız imiz umuz ümüz mız miz muz müz " +
    "ınız iniz unuz ünüz ki ca ce ça çe nca nce lı li lu lü lık lik luk lük lığ liğ luğ lüğ sız siz suz süz dı di du dü tı ti tu tü ydı ydi ydu ydü").split(" ");
  /* ek ayırınca yanlış köke düşen kelimeler: lügatte karşılık aranmaz */
  var HARIC = {};
  ("celâleddin'in celaleddin'i ali'ye aliye nefe mahtumane mahtumanesi kasîm'de lâlesinin âdem âdem'in âdem'e ali hakkında hakkındaki hatta hattâ asla aşağı nasıl acaba ayrı bazı arası altı olmaz haydi kafiye tabi " +
    "asamm tahta tahtası lütfi lütfü ref'etmek ref'etmeye âzade azade hasan hasan'ın hasan'a hasan'ı sırtıma sırtına sırtında sırtımda " +
    "ziraatı ziraati bâride bâridi bârideye galiba nehru havlusu bastı bastılar cariyeyi melekiyedir melekiyeden racîmden bîdâd sa'deddin sâdeddin kibritiyle kibritine kibritini hazeratının hazeratına tarhana tarhanası sezai settare settareli itfaiye îmalı akdam mihri mihri'nin azada necati tevessümü " +
    "rüşdü rüşdü'nün rüşdü'sü rüşdünün zühdü zühdü'nün zühdü'yü zühdü'nündür zühdü'dür zühdü'ye " +
    "fazla fazlasıyla fazlaca fazlalığından fazlalaşmakta fazladır fazlalaştı fazlacadır fazlalıkta fazlalaştırılması fazlasına fazlasını fazlalığı fazlalaşacağını fazlası fazlalaşır fazlaya fazlalık fazlasiyle fazlalaşmış").split(" ").forEach(function (x) { HARIC[x] = 1; });
  /* şapkasız yazılışı başka bir kelime olanlar (hâlî = boş, "hali" = durumu): yalnız şapkalı yazılınca eşleşir */
  var SAPKALI = {};
  "hâlî elîm âlî azîm âdi alîm âdil hazîn îfa îma âl hafîz âmm kavî câh âtıl âdât vâhî pâk maâlî vâkıf dâll şâfî halâs hafî cûd hâme dâî sâdır nakî ferdâ âzad âhirîn evvelîn zîr râh çâr pây cebîn sâî yârân rengîn zevâlî sıfatî".split(" ").forEach(function (x) { SAPKALI[x] = 1; });
  /* ekli hâli başka bir kelimeye benzeyenler (ziyan / ziya'nın → "ziyanın", risalen / "risalenin"): yalnız yalın hâliyle eşleşir */
  var YALIN = {};
  "risalen fenniyen ilmiyen diniyen mahsusan mahzan mukaddemen müteferrikan amelen âtiyen âhiren iftiras ziyan hakkan külliyen mazlumen muntazıran âşıkan ekserîn tekvin enfüs bedih hanif tefrîi ta'lil".split(" ").forEach(function (x) { YALIN[x] = 1; });
  function bak(t) { return KEL[t] || KELF[sade(t)] || null; }
  function bakEkli(t) { var r = bak(t); return r && YALIN[kucuk(r[0])] ? null : r; }
  function yumusak(t) {   /* çift ünsüz (hakk → hak) ve yumuşama (muhtac → muhtaç) */
    var n = t.length, son = t[n - 1], r;
    if (n < 4) return null;
    if (son === t[n - 2] && (r = bakEkli(t.slice(0, -1)))) return r;
    var sert = { "ğ": "k", b: "p", d: "t", c: "ç" }[son];
    return sert ? bakEkli(t.slice(0, -1) + sert) : null;
  }
  function kokAra(t) {
    var r = bak(t); if (r) return r;
    var hepsi = [t], kat = [t], gor = {};
    for (var d = 0; d < 4 && kat.length; d++) {
      var yeni = [];
      kat.forEach(function (x) {
        EK.forEach(function (e) {
          if (x.length - e.length < 3 || x.slice(-e.length) !== e) return;
          var y = x.slice(0, -e.length); if (!gor[y]) { gor[y] = 1; yeni.push(y); }
        });
      });
      yeni.sort(function (a, b) { return b.length - a.length; });
      for (var i = 0; i < yeni.length; i++) { r = bakEkli(yeni[i]); if (r) return r; }
      hepsi = hepsi.concat(yeni); kat = yeni;
    }
    for (var j = 0; j < hepsi.length; j++) { r = yumusak(hepsi[j]); if (r) return r; }
    return null;
  }
  /* kesmesiz yazılışı başka kelimelere benzeyenler (sa'y / sayı, va'd / vâdi): yalnız kesmeyle yazılınca eşleşir */
  var KESMELI = { "sa'y": 1, "va'd": 1, "şe'n": 1, "a'mal": 1, "tab'": 1, "tab'an": 1, "bu'd": 1, "ye's": 1, "fer'î": 1, "iş'ar": 1, "bede'": 1, "sun'": 1, "a'lâ": 1, "memnu'": 1, "ihtira'": 1, "a'dâ": 1, "me'va": 1, "a'raz": 1, "a'mâ": 1, "na'y": 1, "i'lâ": 1, "sa'b": 1, "i'dad": 1, "şa'r": 1 };
  function kelime(tok) { var r = kelimeAra(tok); return r && KESMELI[r[0]] && !/['’‘`´]/.test(tok) ? null : r; }
  function kelimeAra(tok) {
    var t = kucuk(tok).replace(/^'+|'+$/g, ""); if (t.length < 2 || HARIC[t]) return null;
    var bas = t.lastIndexOf("'");
    return kokAra(tirnaksiz(t)) || (bas > 2 ? kokAra(tirnaksiz(t.slice(0, bas))) : null);
  }

  /* ---------- metni parçalara ayırma: tire ve boşluk ayırır, izafet eki (-i, -ı, -ü, -yı…) "i" sayılır ---------- */
  var PARCA = /[A-Za-zÀ-ɏ]+(?:['’‘`´][A-Za-zÀ-ɏ]+)*/g;
  function parcala(m) {
    var L = [], x; PARCA.lastIndex = 0;
    while ((x = PARCA.exec(m))) {
      var k = kucuk(x[0]), once = L[L.length - 1], ara = once ? m.slice(once.b, x.index) : "";
      L.push({ a: x.index, b: x.index + x[0].length, t: k, ham: x[0], baglac: /^y?[iıuü]$/.test(k) && /-/.test(ara), kesik: /[.!?:;,()"“”]/.test(ara) });
    }
    return L;
  }
  function duz(s) { return sade(tirnaksiz(s)).replace(/ı/g, "i"); }   /* terkiplerde ı/i imlâ farkı da önemsenmez */
  function anahtar(p) { return p.baglac ? "i" : duz(p.t); }
  function terkipSon(p) {   /* terkibin son kelimesi ek almış olabilir: olası yalın hâlleri */
    var t = p.t, bas = t.lastIndexOf("'"), S = [duz(t)];
    if (bas > 0) S.push(duz(t.slice(0, bas)));
    var kat = S.slice();
    for (var d = 0; d < 3; d++) {
      var yeni = [];
      kat.forEach(function (x) { EK.forEach(function (e) { if (x.length - e.length >= 2 && x.slice(-e.length) === e) { var y = x.slice(0, -e.length); if (S.indexOf(y) < 0) { S.push(y); yeni.push(y); } } }); });
      kat = yeni;
    }
    S.slice().forEach(function (x) { var n = x.length; if (n > 2 && x[n - 1] === x[n - 2]) S.push(x.slice(0, -1)); });
    return S;
  }
  function terkipBul(L, i, enUzun) {   /* i. parçadan başlayan en uzun terkip */
    var on = "", bul = null;
    for (var j = i; j < L.length && j < i + (enUzun || 10); j++) {
      if (j > i && L[j].kesik) break;
      if (j > i && !L[j].baglac) {
        var S = terkipSon(L[j]);
        for (var k = 0; k < S.length; k++) if (TER[on + S[k]]) { bul = { i: i, j: j, kayit: TER[on + S[k]] }; break; }
      }
      on += anahtar(L[j]) + " ";
    }
    return bul;
  }

  function osmanlica(tur, ad) { var y = (OSM[tur] || {})[ad]; return y ? [].concat(y) : []; }
  function kayit(tur, x) { return { tur: tur, ad: x[0], mana: x[1], osm: osmanlica(tur, x[0]).join(" / ") }; }
  /* Osmanlıca yazıyla arama: hareke, hemze ve harf çeşidi farkları (ڭ گ ك, ە ة ه) önemsenmez */
  function osmDuz(s) {
    return s.replace(/[\u064B-\u065F\u0670\u0640\u200C\u200D]/g, "").replace(/[آأإٱ]/g, "ا").replace(/ؤ/g, "و").replace(/[ئىیې]/g, "ي").replace(/[ڭگک]/g, "ك")
      .replace(/[ەةۀھہ]/g, "ه").replace(/ء/g, "").replace(/\s+/g, " ").trim();
  }

  /* Paragraf metninde [off, off+len) aralığına denk gelen terkip ve kelimeler */
  /* Yalnız basılan kelimenin manası; kelime bir terkibin parçasıysa o terkibin manası.
     Seçim bir kelimeyi ya da terkibi aşıp genişletildiyse mana verilmez. */
  function turkce(metin, off, len) {
    var L = parcala(metin), i, sec = [], son = off + len;
    for (i = 0; i < L.length; i++) if (L[i].b > off && L[i].a < son) sec.push(i);
    if (!sec.length) return [];
    var bas = sec[0], bit = sec[sec.length - 1], enIyi = null;
    for (i = Math.max(0, bas - 9); i <= bas; i++) {
      var t = terkipBul(L, i);
      if (t && t.j >= bit && (!enIyi || t.j - t.i > enIyi.j - enIyi.i)) enIyi = t;
    }
    if (enIyi) return [kayit("terkip", enIyi.kayit)];
    sec = sec.filter(function (n) { return !L[n].baglac; });
    if (sec.length !== 1) return [];
    var k = kelime(L[sec[0]].ham);
    return k ? [kayit("kelime", k)] : [];
  }

  /* ---------- Arapça ---------- */
  var ARH = /[\u0621-\u064A\u0671-\u06D3\uFB50-\uFDFF\uFE70-\uFEFC]/;
  function iskelet(m, a, b) {   /* harekesiz, elifsiz, boşluksuz harf dizisi + her harfin metindeki yeri */
    var s = "", yer = [], kb = [], yeni = true;
    for (var i = a; i < b; i++) {
      var c = m[i];
      if (/\s/.test(c)) { yeni = true; continue; }
      if (!ARH.test(c)) continue;
      if (/[اأإآٱء\u0672\u0673]/.test(c)) { if (yeni) { yeni = false; kb.push(s.length); } continue; }
      c = c === "ؤ" ? "و" : /[ئىیې]/.test(c) ? "ي" : c === "ک" ? "ك" : /[ہھە]/.test(c) ? "ه" : c;
      if (yeni) { yeni = false; kb.push(s.length); }
      s += c; yer.push(i);
    }
    return { s: s, yer: yer, kb: kb };
  }
  /* üç harften kısa iskelet başka kelimelere karışır (قل / قال): bunlar harfi harfine karşılaştırılır */
  var KISA = { "قال": "Dedi ki:", "وقال": "Dedi ki:", "قل": "De ki:", "قالوا": "Dediler ki:", "قلنا": "Dedik ki:", "ثم": "Sonra.", "امين": "Âmin.", "نجنا": "Bizi kurtar.", "اجرنا": "Bizi koru.", "نحو": "Meselâ:", "نخو": "Meselâ:", "الذي": "O ki...", "يحيي": "Diriltir.",
    "وحده": "O birdir.", "اللهم": "Allah'ım!", "الانهار": "Irmaklar (akar).", "صراط": "(O) yola.", "اهدنا": "Bizi ulaştır.", "سبحان": "Her türlü noksandan uzaktır.", "كفار": "Çok nankördür.", "قالتا": "İkisi dediler ki:", "التي": "O ki...",
    "تعالي": "Yücedir.", "شافي": "Ey şifa veren!", "الموتي": "Ölüleri.", "الخ": "(Devamı var.)" };
  /* İbarenin (Latin harfe kadar olan Arapça parçanın) tamamı tek dokunuşta açılır: kayıtlardan ibareyi en çok örten
     ve en az parçalı dizi seçilir, mealleri okunuş sırasıyla verilir. Hiçbir kayda girmeyen kelime kalırsa eksik: true. */
  function arapca(metin, off, len) {
    var a = off, b = off + len, dur = /[A-Za-zÀ-ɏ0-9\u2063]/;
    while (a > 0 && !dur.test(metin[a - 1])) a--;
    while (b < metin.length && !dur.test(metin[b])) b++;
    var I = iskelet(metin, a, b), n = I.s.length, x0 = -1, i;
    for (i = 0; i < n; i++) if (I.yer[i] >= off && I.yer[i] < off + len) { x0 = i; break; }
    if (x0 < 0) return [];
    var kb = {}; I.kb.forEach(function (x) { kb[x] = 1; });
    var basMi = function (p) { return kb[p] || ((I.s[p - 1] === "و" || I.s[p - 1] === "ف") && kb[p - 1]); };
    var sonMu = function (q) { return q === n || kb[q]; };
    var P = [], kismi = null;
    MEAL.forEach(function (m) {
      var p = -1, u = m.s.length;
      while ((p = I.s.indexOf(m.s, p + 1)) >= 0) if (basMi(p) && sonMu(p + u) && (u > 3 || (p === 0 && u === n))) P.push({ a: p, b: p + u, k: m.k });
      if (n >= 7 && u > n && m.s.indexOf(I.s) >= 0 && (!kismi || u < kismi.s.length)) kismi = m;
    });
    I.kb.forEach(function (p, j) {
      var q = j + 1 < I.kb.length ? I.kb[j + 1] : n; if (q <= p || q - p > 4) return;
      var u = I.yer[p], v = I.yer[q - 1]; while (u > a && !/\s/.test(metin[u - 1])) u--; while (v < b && !/\s/.test(metin[v])) v++;
      var t = metin.slice(u, v).replace(/[^\u0621-\u064A\u06CC]/g, "").replace(/[أإآٱ]/g, "ا").replace(/[ىی]/g, "ي");
      if (KISA[t]) P.push({ a: p, b: q, k: [t, KISA[t], ""] });
    });
    /* her parça bir puan, üst üste binen harf bir puan götürür */
    P.sort(function (x, y) { return x.b - y.b || x.a - y.a; });
    var son = null;
    P.forEach(function (x, j) {
      x.puan = x.b - x.a - 1; x.once = null; x.dolu = x.b - x.a;
      for (var h = 0; h < j; h++) {
        var y = P[h]; if (y.b >= x.b || y.a >= x.a) continue;
        var bin = Math.max(0, y.b - x.a), t = y.puan + x.b - x.a - 2 * bin - 1;
        if (t > x.puan) { x.puan = t; x.once = y; x.dolu = y.dolu + x.b - x.a - bin; }
      }
      if (!son || x.puan > son.puan) son = x;
    });
    var ad = metin.slice(a, b).replace(/^[^\u0621-\u06D3]+/, "").replace(/[\s"“”'’‘()\[\].,:;!?…*«»-]+$/, "").replace(/\s+/g, " ");
    var tek = function (k, bitmemis) { return [{ tur: "meal", ad: k[0], mana: k[1], kaynak: k[2], kismi: bitmemis }]; };
    if (kismi && (!son || (son.dolu < n && kismi.s.length <= 3 * n))) return tek(kismi.k, true);
    if (!son) return [];
    var L = [], eksik = n - son.dolu > Math.max(2, n * .06);
    for (var z = son; z; z = z.once) L.unshift(z);
    if (L.length === 1 && !eksik) return tek(L[0].k, false);
    return [{ tur: "meal", ad: ad, mana: L.map(function (x) { return x.k[1]; }).join(" "), kaynak: L.map(function (x) { return x.k[2]; }).filter(function (x, j, T) { return x && T.indexOf(x) === j; }).join(" · "), kismi: false, eksik: eksik, sayi: L.length }];
  }

  function al(ad) { return fetch("lugat/" + ad + ".json").then(function (r) { if (!r.ok) throw new Error(ad); return r.json(); }); }
  function yukle() {
    if (hazir) return hazir;
    hazir = Promise.all([al("kelime"), al("terkip"), al("meal"), al("osmanlica").catch(function () { return null; })]).then(function (v) {
      kur(v[0], v[1], v[2], v[3]);
    }).catch(function (e) { hazir = null; throw e; });
    return hazir;
  }
  function kur(k, t, m, o) {
    if (o) OSM = o;
    HAM = { kelime: k, terkip: t, meal: m };
    /* "kalbî" gibi sıfatlar şapkasız "kalbi"yi (kalb + i) kapmasın: kökü lügatte varsa yalnız şapkalı yazılınca eşleşir */
    var kokler = {};
    k.forEach(function (x) { kokler[tirnaksiz(kucuk(x[0]))] = 1; if (x[2]) kokler[x[2]] = 1; });
    k.forEach(function (x) { var a = tirnaksiz(kucuk(x[0])); var y = a.slice(0, -1); if (/î$/.test(a) && kokler[y] && !YALIN[y]) SAPKALI[a] = 1; });
    k.forEach(function (x) { var a = tirnaksiz(kucuk(x[0])); [a].concat(x[2] ? [x[2]] : []).forEach(function (b) { KEL[b] = x; if (!SAPKALI[a] && !KELF[sade(b)]) KELF[sade(b)] = x; }); });
    t.forEach(function (x) {
      var an = parcala(x[0]).map(anahtar).join(" "), bi;
      TER[an] = x;
      /* aynı terkibin öbür yazılışı: Vâcib-ül Vücud / Vâcibü'l-Vücud */
      bi = an.replace(/ ([uüi][lnrsşztd]) (?=\S)/g, "$1 ");
      if (bi !== an) [bi, bi.replace(/ü([lnrsşztd]) /g, "u$1 "), bi.replace(/u([lnrsşztd]) /g, "ü$1 ")].forEach(function (b) { if (!TER[b]) TER[b] = x; });
    });
    MEAL = m.map(function (x) { return { s: iskelet(x[0], 0, x[0].length).s, k: x }; });
  }
  function bul(metin, off, len) {
    var sec = metin.substr(off, len);
    if (!/[\u0621-\u064A]/.test(sec)) return turkce(metin, off, len);
    return /[A-Za-zÀ-ɏ]/.test(sec) ? [] : arapca(metin, off, len);
  }
  function ara(soru, tur) {
    if (tur === "meal") {
      var ar = iskelet(soru, 0, soru.length).s, q2 = sade(kucuk(soru.trim()));
      return HAM.meal.filter(function (x, i) { return !q2 || (ar ? MEAL[i].s.indexOf(ar) >= 0 : sade(kucuk(x[1] + " " + x[2])).indexOf(q2) >= 0); })
        .map(function (x) { return { tur: "meal", ad: x[0], mana: x[1], kaynak: x[2] }; });
    }
    var os = osmDuz(soru);
    if (/[\u0621-\u064A]/.test(os)) {
      var O = [];
      if (os.length > 1) ["kelime", "terkip"].forEach(function (tr) {
        HAM[tr].forEach(function (x) {
          var p = -1, boy = 0;
          osmanlica(tr, x[0]).forEach(function (y) { var d = osmDuz(y), n = d === os ? 0 : d.indexOf(os) + 1; if ((d === os || n > 0) && (p < 0 || n < p)) { p = n; boy = d.length; } });
          if (p >= 0) { var r = kayit(tr, x); r.p = p; r.boy = boy; O.push(r); }
        });
      });
      return O.sort(function (a, b) { return a.p - b.p || a.boy - b.boy; }).slice(0, 80);
    }
    var q = sade(tirnaksiz(kucuk(soru.trim()))).replace(/-/g, " "); if (q.length < 2) return [];
    var L = [], ekle = function (x, tr) { var a = sade(tirnaksiz(kucuk(x[0]))).replace(/-/g, " "), p = a.indexOf(q); if (p >= 0) { var r = kayit(tr, x); r.p = a === q ? -1 : p; L.push(r); } };
    HAM.kelime.forEach(function (x) { ekle(x, "kelime"); }); HAM.terkip.forEach(function (x) { ekle(x, "terkip"); });
    if (!L.length) { var k = kelime(soru.trim()); if (k) L.push(kayit("kelime", k)); }
    return L.sort(function (a, b) { return a.p - b.p || a.ad.length - b.ad.length; }).slice(0, 80);
  }
  var api = { yukle: yukle, kur: kur, bul: bul, ara: ara, kelime: kelime };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else window.RKLugat = api;
})();
