/* Yeni dinleyici "Okuyuşu düzelt"te, arka plan tarafı (2027-01-02, kullanıcı istedi; yalnız yönetici, ayarı hp_ql_ac).
   Bugünkü dinleyici (isci.js) okunan yeri ve tecvidi bulmaya devam eder. Kelimenin harfine ve harekesine, akarak dinleyen yeni dinleyici karar verir:
   okunan() ya da sonuç bir kelimeye karar verecekken bak() çağrılır, o kelimelerin harf / hareke uyarıları yenileriyle değişir. Yeni dinleyici hazır değilse,
   gecikirse ya da kapanırsa hiçbir şey değişmez, bugünkü karar geçer.
   Dinleyici sayfada çalışır (ikinci-sayfa.js), çünkü gizli bir çerçeveden başka yerde açılmaz. Gidip gelen:
     buradan: { v4s: ses parçası } · { v4bit: 1 } kayıt bitti · { v4dur: 1 } bırakıldı
     sayfadan: { v4: { ad: seslerin adları, esik, agir } } · { v4: { ref: { "2:17": [[dizi, bas, son], …] kelime kelime } } } · { v4: { yeni: kaçıncı ses örneğinden başladığı } } · { v4: { n, a, b } } kareler · { v4: { son: 1 } } */
(function (K) {
  "use strict";
  var Y = K.HPYargi, KARE = .04, D = null, BEK = [];
  function bos(n0) { return { n0: n0 || 0, P: [], R: {}, ad: null, kar: {}, gec: {}, kac: 0, son: 0 }; }
  function ac(n0, ayni) { var e = D; D = bos(n0); if (e) { D.ad = e.ad; D.esik = e.esik; D.agir = e.agir; D.R = e.R; if (ayni) { D.P = e.P; D.kar = e.kar; D.gec = e.gec; } } }
  function kapsam() { var p = D.P[D.P.length - 1]; return p ? p.t0 + p.T * KARE : -1; }
  function uyan() { BEK = BEK.filter(function (b) { if (!D.son && kapsam() < b[0]) return true; clearTimeout(b[2]); b[1](); return false; }); }
  function bekle(t, ms) { return new Promise(function (ok) { if (D.son || kapsam() >= t) return ok(); var b = [t, ok, setTimeout(function () { BEK = BEK.filter(function (x) { return x !== b; }); ok(); }, ms)]; BEK.push(b); }); }
  function mesaj(m) {
    if (!D) return; if (m.ad) { D.ad = m.ad; D.esik = m.esik; D.agir = m.agir; } if (m.ref) Object.keys(m.ref).forEach(function (v) { D.R[v] = m.ref[v]; });
    if (m.yeni != null) { D.P.push({ t0: (D.n0 + m.yeni) / 16000, T: 0, L: [] }); D.son = 0; }
    if (m.n) { var p = D.P[D.P.length - 1]; if (p) { p.L.push([p.T, m.n, m.a, m.b]); p.T += m.n; D.kac = 0; } } if (m.son) D.son = 1; uyan();
  }
  /* [t0, t1) arasının kareleri, iki çıktı için sütun sütun */
  function kesit(t0, t1) {
    for (var i = D.P.length - 1; i >= 0; i--) {
      var p = D.P[i], a = Math.max(0, Math.round((t0 - p.t0) / KARE)), b = Math.min(p.T, Math.round((t1 - p.t0) / KARE)), n = D.ad.length, T = b - a; if (t0 < p.t0 - .5 || T < 3) continue;
      var x = new Float32Array(T * n), y = new Float32Array(T * n); p.L.forEach(function (q) { var s = Math.max(a, q[0]), e = Math.min(b, q[0] + q[1]); if (s < e) { x.set(q[2].subarray((s - q[0]) * n, (e - q[0]) * n), (s - a) * n); y.set(q[3].subarray((s - q[0]) * n, (e - q[0]) * n), (s - a) * n); } });
      var c = D.ad.indexOf("|"); return { T: T, t0: p.t0 + a * KARE, A: Y.duzle(Y.hazir(x, T, n, 0, c), T), B: Y.duzle(Y.hazir(y, T, n, 0, c), T) };
    }
    return null;
  }
  function duyulan(S, T) { var o = [], p = 0; for (var t = 0; t < T; t++) { var k = 0; for (var i = 1; i < S.length; i++) if (S[i][t] > S[k][t]) k = i; if (k && k !== p) o.push(k); p = k; } return o; }
  /* P, duyulanın içinde en az kaç farkla geçiyor */
  function uzak(P, G) { var o = new Array(G.length + 1).fill(0), i, j; for (i = 1; i <= P.length; i++) { var y = [i]; for (j = 1; j <= G.length; j++) y[j] = Math.min(o[j - 1] + (P[i - 1] === G[j - 1] ? 0 : 1), o[j] + 1, y[j - 1] + 1); o = y; } return Math.min.apply(null, o); }
  var SES = { a: "َ", i: "ِ", u: "ُ", aa: "َا", ii: "ِۦ", uu: "ُۥ" };
  function yazi(x) { var a = D.ad[x]; return SES[a] || a; }
  /* yeni dinleyicinin ses sırası → kelimenin bizdeki yazısında o sesin yeri (sayfada o harf renklensin) */
  function yerler(C, U, k) {
    var B = C.birim([].map.call(k, function (c) { return [c, 0]; })), n = U.length, m = B.length, M = [], i, j, ben = function (x, b) { var s = yazi(x), u = "َُِ".indexOf(s[0]) >= 0; return !u !== !b.u ? 3 : (s[0] === "ں" ? "ن" : s[0]) === b.h ? 0 : .9; };
    for (i = 0; i <= n; i++) { M[i] = []; for (j = 0; j <= m; j++) M[i][j] = !i ? j : !j ? i : Math.min(M[i - 1][j - 1] + ben(U[i - 1], B[j - 1]), M[i - 1][j] + 1, M[i][j - 1] + 1); }
    var o = []; i = n; j = m; while (i && j) { if (M[i][j] === M[i - 1][j - 1] + ben(U[i - 1], B[j - 1])) { o[--i] = B[--j]; } else if (M[i][j] === M[i - 1][j] + 1) i--; else j--; } return o;
  }
  /* kelimenin n. sesi yazımızda gizlenen nun mu ("ihfa", "iklab"), karşılığı olmayan son ses mi (1: idgam) */
  function kaide(C, w, n) { var M = w.y = w.y || yerler(C, w.u, w.a), r = M[n]; return r ? r.g === "ں" ? "ihfa" : r.g ? "iklab" : 0 : n === w.u.length - 1 ? 1 : 0; }
  /* kelimenin n. sesi kalkale harfi, duyulan da onun sıçratılmayınca çıkan sert eşi mi */
  function klk(C, w, p, q, n) { if (!(C.KLK || {})[D.ad[p] + D.ad[q]]) return false; var M = w.y = w.y || yerler(C, w.u, w.a), r = M[n]; return !!r && w.a.slice(r.i, r.s + 1).indexOf("ڇ") > 0; }
  var TUR = { cons_sub: "harf", cons_del: "harf-", insertion: "harf+", vowel_sub: "hareke", vowel_del: "hareke-", vowel_ins: "hareke+", short_to_long: "uzun", long_to_short: "kisa" }, HK = /^(harf|hareke)[+-]?$|^(kisa|uzun|belirsiz)$/;
  var soy = function (t) { return t === "kisa" || t === "uzun" ? "u" : t === "belirsiz" ? "b" : t.replace(/[+-]$/, ""); };
  function agir(c) { var g = typeof D.agir === "number" ? D.agir : (D.agir || {})[c]; return typeof g === "number" ? g : .5; }
  /* W: art arda okunmuş kelimeler [{ k, a: kelimenin yazısı, h: bakılacak mı, m: atlandı denmiş }] · HAM: bugünkü dinleyicinin o kelimelerdeki bütün adayları. Dönen: { "2:17/3": { t0, H: uyarılar } | atlanmamış: { oku: 1 } } */
  function tart(C, W, HAM) {
    var O = W.filter(function (w) { return !w.m; }), ilk = O[0].k, son = O[O.length - 1].k, x = kesit(ilk.t0 - .8, son.t1 + .5), o = {}; if (!x || x.t0 + x.T * KARE < son.t1 + .2) return o;
    var fb = Math.max(1, Math.round((ilk.t0 + .35 - x.t0) / KARE)), fs = Math.max(1, x.T - Math.round((son.t1 - .1 - x.t0) / KARE)), P = [], V = [], yer = function (i) { var a = V.indexOf(i), b = V.lastIndexOf(i) + 1; if (a < 0) { a = V.findIndex(function (v) { return v > i; }); b = a = a < 0 ? V.length : a; } return [a, b]; };   /* sesi komşusuna katılmış kelime boş olabilir */
    fb = Math.min(fb, x.T - 1); fs = Math.min(fs, x.T - 1);
    W.forEach(function (w, i) { w.u = w.r[0][0]; w.u.forEach(function (u) { P.push(u); V.push(i); }); });
    /* kelimenin o durumda doğru olan okunuşlarından (durak, geçiş, baştan başlama) duyulana en uyanı esas alınır */
    var H = Y.kur(x.A, x.T, 0, P, fb, fs);
    var koy = function (i, u) { var y = yer(i), B = []; u.forEach(function () { B.push(i); }); P = P.slice(0, y[0]).concat(u, P.slice(y[1])); V = V.slice(0, y[0]).concat(B, V.slice(y[1])); H = Y.kur(x.A, x.T, 0, P, fb, fs); W[i].u = u; };
    W.forEach(function (w, i) {
      var y = yer(i), on = W[i - 1], ar = W[i + 1], basla = !on || on.m || w.m || w.k.t0 - on.k.t1 > .2, dur = !ar || ar.m || w.m || ar.k.t0 - w.k.t1 > .2, en = H.lp, u = null;
      w.r.slice(1).forEach(function (f) { if (f[1] && !basla || f[2] && !dur) return; var p = Y.degis(H, y[0], y[1], f[0]); if (p > en + .01) { en = p; u = f[0]; } }); if (u) koy(i, u);
    });
    W.forEach(function (w, i) { if (!w.m || W.length < 3) return; var y = yer(i); if (H.lp - Y.degis(H, y[0], y[1], []) > 3) o[w.q] = { oku: 1 }; else koy(i, []); });
    if (H.lp < -4 * P.length) return o;   /* yazıya hiç uymuyor: yer yanlış ya da araya başka ses girmiş */
    var hangi = {}; W.forEach(function (w, i) { if (w.h) hangi[i] = 1; });
    var G = duyulan(x.A, x.T), d0 = uzak(P, G), Z = Y.yargila(x.A, x.B, x.T, P, V, agir, fb, fs, hangi), En = {}, yok = {}, ZA = [];   /* ZA: uyarı olmayacak kadar zayıf da olsa duyulan yanlışlar; dönülüp okununca "düzeldi" denmesin (isci.js: duzelmedi) */
    Z.L.forEach(function (h) { if (h.c === "kelime" && h.p > 3) yok[h.w] = 1; });
    /* kelimenin sonuna eklenmiş görünen sert eş ("lekad"da "te"): fazla hece değil, kalkale harfinin kendisi yanlıştır ("Fazla" değil "Dal oku", kullanıcı, 02.01.2027) */
    Z.L.forEach(function (h) { if (h.c === "insertion" && klk(C, W[h.w], P[h.i - 1], h.q[0], h.i - 1 - yer(h.w)[0])) { h.c = "cons_sub"; h.i--; h.q = [h.q[0]]; } });
    Z.L.forEach(function (h) {
      var w = W[h.w], t = TUR[h.c]; if (!t || yok[h.w]) return; var es = h.c === "insertion" ? 6 : D.esik[h.c]; if (typeof es !== "number") return; ZA.push(h); if (h.p <= es) return;
      var duy = uzak(P.slice(0, h.i).concat(h.q, P.slice(h.j)), G) < d0, baska = (HAM[w.q] || []).some(function (g) { var s = soy(g.tur); return s === soy(t) || s === "b"; });
      if (h.c === "insertion" && !duy || h.c === "vowel_ins" && "قطبجد".indexOf(D.ad[P[h.i - 1]]) >= 0 && !duy) return;   /* kalkale hareke sanılmasın */
      /* gizlenen nun (ihfâ, iklâb): harf değil kaide. "Nun oku" denmez, yanlış olur (36:5 "tenzîl", kullanıcı: "ihfâ yap demesi lazım", 02.01.2027); açık nun duyulduysa ya da hiç duyulmadıysa uyarı kaidenindir.
         İdgamda sonraki harfe dönen nunun yazımızda yeri yoktur: orada karar bugünkü dinleyicinindir */
      var kd = /^cons_(sub|del)$/.test(h.c) ? kaide(C, w, h.i - yer(h.w)[0]) : 0; if (kd === 1) return;
      if (kd) { var n = h.q.length ? yazi(h.q[0]) : ""; if (kd === "iklab" && n === "م" || D.ad[P[h.i]] !== "ں" && Y.degis(H, h.i, h.i + 1, [D.ad.indexOf("ں")]) > H.lp + 1) return; h.kd = kd; h.du = n === "ن" || n === "م" ? n : ""; baska = (HAM[w.q] || []).some(function (g) { return g.tur === kd; }); duy = false; }
      /* tek başına küçük bir puan yetmez: eski dinleyici de aynı şeyi duymuş, yazıda da orta bir puanla duyulmuş ya da puan yüksek olmalı. Kelime başındaki hemze doğru okuyanda da çok düşer, orada yazıda duyulması yetmez.
         Ölçü (telefonda 15 okuyuş, iki kez; kullanıcı gerçek okuyuşta "çok yersiz hata söylüyor" dedi, 02.01.2027): doğru okunan 146 kelimede en sıkı ölçünün 7 yersizinden hiçbiri, eski dinleyici de duymadıysa, kalmaz; 20 yanlıştan 3'ü kaçar (ikisi esre yerine üstün) */
      if (h.c === "cons_del" && D.ad[P[h.i]] === "ء" && h.i === yer(h.w)[0]) duy = false;
      if (!(baska || duy && h.p >= Math.max(3, 1.5 * es) || h.p >= Math.max(6, 3 * es))) return;
      /* ötre ya da esreyi üstün duyma çoğunlukla dinleyicinin yanılmasıdır: kullanıcının "yanlış uyarı" dedikleri (36:8 "mukmahûn", 36:14 "isneyni", 36:16 "ya'lemu"; 02.01.2027). Puanı çok yüksek değilse ve bugünkü dinleyici de aynı şeyi kesin duymadıysa okurken çıkmaz, sonuçta "emin değilim" diye durur */
      if (h.c === "vowel_sub" && D.ad[h.q[0]] === "a" && h.p < Math.max(6, 3 * es) && C.emin({ hata: (HAM[w.q] || []).filter(function (g) { return g.tur === "hareke" && /^َ/.test(g.du); }).map(function (g) { return Object.assign({}, g, { em: 0 }); }) }).hata.every(function (g) { return g.em; })) h.em = 3;
      var s = h.w + "/" + (h.c === "insertion" ? "s" : h.c === "vowel_ins" ? h.i - 1 : h.i); if (!En[s] || En[s].p < h.p) En[s] = h;
    });
    W.forEach(function (w, i) { if (w.h && !yok[i]) o[w.q] = { t0: w.k.t0, H: [], uc: i === W.length - 1 }; });   /* uc: arkasındaki kelime daha yok. Dizinin sonundan sonraki ses bedelsiz sayıldığı için sona eklenen hareke orada ölçülemez ("a'nâkihimu", 36:8, kullanıcı bildirdi, 02.01.2027): karar bugünkü dinleyicinindir */
    ZA.forEach(function (h) { var w = W[h.w], t = TUR[h.c], r; if (!o[w.q] || !o[w.q].H) return; w.y = w.y || yerler(C, w.u, w.a); r = w.y[(t.slice(-1) === "+" ? h.i - 1 : h.i) - yer(h.w)[0]]; (o[w.q].Z = o[w.q].Z || []).push({ tur: t, y: r ? r.i : null }); });
    Object.keys(En).forEach(function (s) {
      var h = En[s], w = W[h.w], a0 = yer(h.w)[0], M = w.y = w.y || yerler(C, w.u, w.a), t = h.kd || TUR[h.c], ek = t.slice(-1) === "+", r = M[(ek ? h.i - 1 : h.i) - a0], ol = ek ? "" : r ? w.a.slice(r.i, r.s) : yazi(P[h.i]), du = h.kd ? h.du : h.q.length ? yazi(h.q[0]) : "", e = (HAM[w.q] || []).filter(function (g) { return g.tur === t; })[0];
      o[w.q].H.push({ v: w.k.v, i: w.k.i, sv: t === "harf" && C.YAK[ol.charAt(0) + du.charAt(0)] ? 2 : t === "kisa" || t === "uzun" ? 3 : h.kd ? 4 : 1, tur: t, ol: ol, du: du, kk: t === "harf" && klk(C, w, P[h.i], h.q[0], h.i - a0) ? C.YAK[ol.charAt(0) + du.charAt(0)] ? 2 : 1 : undefined, y: r ? r.i : null, sonra: ek && h.i - a0 === w.u.length ? 1 : undefined, kat: t === "kisa" ? e && e.kat || 1 : undefined, f: 30, em: h.em, yd: +h.p.toFixed(1), t0: w.k.t0, t1: w.k.t1 });
    });
    /* baştaki ek ("li", "bi", "ve") yutulup harf de yanlış okununca üç yanlış birikip "belirsiz"e dönüyor, hiçbiri söylenmiyordu ("litunzira" yerine "yunzira", 36:6, kullanıcı bildirdi, 02.01.2027): asıl yanlış kalır */
    Object.keys(o).forEach(function (q) { var L = o[q].H, n = 0; if (!L || L.length < 3) return; L.sort(function (a, b) { return (a.y || 0) - (b.y || 0); }); while (n < L.length && /-$/.test(L[n].tur)) n++; if (n && n < L.length && L[0].y === 0) o[q].H = L.slice(n); });
    return o;
  }
  /* Aynı harekeyi ikinci okuyuşta da yanlış duyduysa: kişi dönüp bile bile okumuştur, yanılan çoğunlukla dinleyicidir (kalın harften önceki ötreyi üç okuyuşta da üstün duydu; 36:8 "mukmahûn",
     kullanıcı: "doğru okuyorum ama ısrar ediyor", 02.01.2027). Uyarı okurken kalkar, sonuçta "emin değilim" diye durur. Harf yanlışlarında ısrar sürer */
  function israr(q, o) {
    var G = D.gec[q] = (D.gec[q] || []).filter(function (g) { return Math.abs(g.t0 - o.t0) >= .5; }), ad = function (h) { return h.tur + "/" + h.y; };
    o.H.forEach(function (h) { if (/^hareke/.test(h.tur) && G.some(function (g) { return g.t0 < o.t0 && g.L.indexOf(ad(h)) >= 0; })) h.em = 3; }); G.push({ t0: o.t0, L: o.H.map(ad) });
  }
  /* z: karsilastir'ın sonucu · AY: ayetler · S: karar verilecek kelimeler (yoksa hepsi) · ham: ölçüden geçmemiş bütün adaylar */
  function bak(C, z, AY, S, ham, ms) {
    if (!D || !D.ad || !D.P.length || !z || !z.kelime.length || D.kac > 5) return Promise.resolve(z); var d = D, KL = z.kelime, A = {}, HAM = {}, ATL = {}, KR = {}, en = -1;
    AY.forEach(function (a) { A[a.v] = a; }); (ham || z.hata).forEach(function (h) { var q = h.v + "/" + h.i; (HAM[q] = HAM[q] || []).push(h); if (h.tur === "atla" && !h.du) ATL[q] = 1; });
    var W = KL.map(function (k) { var q = k.v + "/" + k.i, r = d.R[k.v], a = A[k.v], e = d.kar[q]; if (!r || !a || r.length !== a.k.length || !r[k.i] || !r[k.i].length || k.t0 == null && !ATL[q]) return null; var h = k.t0 != null && (!S || !!S[q]); if (h && !S && e && Math.abs(e.t0 - k.t0) < .5) { KR[q] = e; h = false; } if (h) en = Math.max(en, k.t1); return { k: k, q: q, r: r[k.i], a: a.k[k.i], h: h, m: k.t0 == null }; });
    return (en < 0 ? Promise.resolve() : bekle(en + .5, ms || 900)).then(function () {
      if (d !== D) return z; if (en >= 0 && !D.son && kapsam() < en + .2) D.kac++;
      var bagli = function (a, b) { return a && b && (a.m || b.m || b.k.t0 > a.k.t0 && b.k.t0 - a.k.t1 < .8); };
      for (var i = 0; i < W.length; i++) {
        if (!W[i] || !W[i].h) continue; var a = i, b = i, n = 1; while (b + 1 < W.length && n < 5 && bagli(W[b], W[b + 1])) { b++; n++; } while (b > i && !W[b].h && b > a && !W[b - 1].h) b--;
        for (n = 0; n < 2 && a > 0 && bagli(W[a - 1], W[a]); n++) a--; while (W[a].m) a++; while (W[b].m) b--; var G = W.slice(a, b + 1), o = tart(C, G, HAM); Object.keys(o).forEach(function (q) { KR[q] = o[q]; if (o[q].H) { israr(q, o[q]); D.kar[q] = o[q]; } });
        for (; i < b; i++) if (!W[i + 1].h) break;
      }
      z.ik = {}; Object.keys(KR).forEach(function (q) { z.ik[q] = KR[q].Z || []; });
      z.hata = z.hata.filter(function (h) { var q = h.v + "/" + h.i, r = KR[q]; if (!r) return true; if (h.tur === "atla") return !(r.oku || h.du && !r.H.length); return !r.H || !HK.test(h.tur) || !!h.kk || !!h.zz ||   /* zz: zel yerine ze, kararı zel.js verir */ r.uc && h.tur === "hareke+" && h.y != null && /^(.)\1*$/.test(A[h.v].k[h.i].slice(h.y)); });
      Object.keys(KR).forEach(function (q) { if (KR[q].H && !z.hata.some(function (h) { return h.tur === "atla" && h.v + "/" + h.i === q; })) z.hata = z.hata.concat(KR[q].H.filter(function (h) { return !z.hata.some(function (g) { return ((g.kk || g.zz) && g.y === h.y || g.tur === h.tur && /^i(hfa|klab)$/.test(h.tur)) && g.v === h.v && g.i === h.i; }); }).map(function (h) { return Object.assign({}, h); })); });
      z.hata.sort(function (a, b) { return (a.t0 || 0) - (b.t0 || 0); }); return z;
    }).catch(function (h) { if (K.console) console.warn("ikinci: " + (h && h.stack || h)); return z; });
  }
  K.HPIkinci = { ac: ac, mesaj: mesaj, bak: bak, acik: function () { return !!D; }, dinledi: function (a, b) { return !!D && !!D.ad && D.kac <= 5 && D.P.some(function (p) { return p.t0 <= a + .3 && p.t0 + p.T * KARE >= b - 1; }); }, kapat: function () { D = null; } };
})(typeof self !== "undefined" ? self : module.exports);
