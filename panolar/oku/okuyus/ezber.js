/* Hafız modu – arka plan (2026-12-30, kullanıcı istedi): ezberden okuyanı kelime kelime takip eder; oku/ezber.js başlatır. Ses telefondan çıkmaz; yalnız takılınan yerlerin kısa sesi ekrana verilir (kesit).
   Aynı dinleyici ve ölçüler (cekirdek.js, dinleyici.onnx: isci.js ile aynı dosyalar, bir kez iner). Kontrol modundan farkı: yerini hep bilir, yalnız son 2-6 saniyeyi
   dinler; onun için yanlışı kelime biter bitmez söyler.
   Yanlış sayılan (bip): yanlış kelime, atlanan kelime ya da ayet, başka ayete geçme, bir harfi ya da harekesi değişmiş kelime (mana). Dönüp tekrar okumak, kelimenin ortasında durmak yanlış değildir.
   Öbür farklar (yakın sesli harfler, uzatma, tecvid) sessizce toplanır. Her karar, aynı yer biraz ağırlaştırılıp ikinci kez dinlenerek kesinleşir.
   Okuyuş (us, 31.12.2026, kullanıcı istedi): "t" tertil: mahreç, uzatma ve tecvid hatasında da bip çalar (kelimede bir kez) · "s" seri: uzatma, idgam ve öbür tecvid hiç söylenmez · "m" tecvidsiz: seri gibi, mahreçte de yalnız belirgin fark (1.1.2027, kullanıcı onayladı).
   ts (31.12.2026, kullanıcı istedi: "tecvid hatalarını sonra göster"): tertilde bu hatalar bip çalmaz, { tecvid: { yer: [farklar] }, ses } diye sessizce gelir; ölçüsü bipinkiyle aynıdır. { bit: 1 }: son okunan yere ve bekleyenlere de bakılır, sonra { bitti: 1 }
   Gelen: { kur: { us: okuyuş, p: ses kapısı, hz, sus: kaç saniye susunca hatırlatılsın (0 hiç), bas: "2:255" | "" ekrandan bul, ek: [ilk, son ayet] ekrandaki } } · { ayc: ayetler } · { dinle: 1 | 0 } uygulama ses çalarken 0 · { sus: sn }
          · { tur: { bas, us, ts, sus }, ayc } Ezber modu (oku/ezberle.js): yalnız verilen ayetler için takip baştan başlar, yer bellidir; hepsi okununca pos boş gelir
   Giden: { in } iniyor · { hazir } · { ok: ["2:255/0", …] okunan kelimeler, pos: sıradaki } · { yanlis: { k: kelime, tur: "yanlis" | "atla" | "harf", n: kaçıncı kez, son: atlananın sonu, h, H: o kelimenin bütün harf hataları, ses: kişinin okuduğu, 16 kHz Int16 | null } } · { hatirlat: { k, n } }
          · yanlis içinde cins: "" yanlış kelime | "kelime", "ayet" (kac tane) ya da "son" (ayetin sonu) atlandı | "gecis" başka yere geçildi (yer: kesinse "2:62"); bek: 1 ise cins az sonra { cins, kac, yer, k } diye gelir (02.01.2027)
          · { goster: [kelimeler] } yazısı açılsın, ayrıntısı daha dinleniyor · { gec: k } üç kez olmayan kelime geçilir · { sz: { k: kişinin o kelimeyi okuyuşu } } doğru okunan kelimeler · { sessiz: { k: [hata] }, ses: { k: kişinin okuduğu } } · { yok: 1 } okunan yer bulunamadı · { hata } */
if (typeof importScripts === "function") importScripts("ort.js?v=1", "cekirdek.js?v=20270102zy");
(function (G) {
  "use strict";
  var C = typeof module !== "undefined" && module.exports ? require("./cekirdek.js") : G.HPOkuyus, HZ = 16000, KR = 160;
  /* sesler: cekirdek.js'teki birim ile aynı */
  var UZ = { "َ": 1, "ُ": 1, "ِ": 1 };
  function birim(L) {
    var o = [];
    L.forEach(function (x) {
      var c = x[0], s = o[o.length - 1]; if (c === "ڇ" || "۪ـٲؙۜ".indexOf(c) >= 0) return;
      if (UZ[c]) { o.push({ u: 1, h: c, n: 0, w: x[1], s: x[1] }); return; }
      if ("اۥۦ".indexOf(c) >= 0) { var h = c === "ا" ? "َ" : c === "ۥ" ? "ُ" : "ِ"; if (s && s.u && s.h === h) { s.n++; s.s = x[1]; } else o.push({ u: 1, h: h, n: 1, w: x[1], s: x[1] }); return; }
      var g = c === "ں" || c === "۾" ? 1 : 0, b = c === "ں" ? "ن" : c === "۾" ? "م" : c;
      if (s && !s.u && s.h === b) { s.n++; s.s = x[1]; if (g) s.g = 1; } else o.push({ h: b, g: g, n: 1, w: x[1], s: x[1] });
    });
    return o;
  }
  var YAK = {}; "سص تط دض زظ ذظ ذز ثس هح كق ءع حخ ثت ذد ضظ غق سز دت بو بم نم".split(" ").forEach(function (p) { YAK[p] = YAK[p[1] + p[0]] = 1; });
  /* bip çalan harf ve hareke farkı (30.12.2026, kullanıcı: "lehum yerine lekum okuyorum, düzeltsin; mana değişebilir"): başka harf, başka hareke, baştaki ve/fe'nin eklenmesi ya da düşmesi.
     Üç dinleyişte de (olduğu gibi, 0,93 ve 0,8 ağır) en az bu ölçüde duyulmalı. Birbirine yakın sesler (YAK, YKN), uzatma ve tecvid bip çalmaz, sonda gösterilir.
     Ölçü: 191 doğru ayette (684 kelime) 6 boş bip; değişen harfin ve harekenin dörtte üçü bulunur (arac/mut3.js, mt4.py) */
  var YKN = {}; "غخ ثص ذث غع هء بق طد".split(" ").forEach(function (p) { YKN[p] = YKN[p[1] + p[0]] = 1; });
  var ZYF = /[ءعهوي]/;   /* uzatmadan sonra birbirine kayan zayıf sesler: "iktâlû alâ"da ayn vav gibi duyuluyor, daha kesin olmalı */
  /* "el" takısının hemzesi öncekine bağlanınca düşer ("uhdûdi'n-nâri"): orada başka harf duyulması yanlış sayılmaz */
  function vasil(A, h) { var a = A.filter(function (q) { return q.v === h.v; })[0], t = a && a.k[h.i] || ""; return /^ءَ(ل|([^ء])\2)/.test(t); }
  /* sondaki "hû/hî" kısa ya da silik söylenince dinleyici onu sonraki kelimenin başına katıyor: "fesenuyessiruhû lil'usrâ"da "hu" yerine "li" duyuluyor, he lâm'a, ötreler esreye dönmüş görünüyor
     (31.12.2026, kullanıcı işaretledi: "okundu ama yeterince uzatılmadı"). Harf yanlışı değildir, bip çalmaz; sonda kısa okunmuş diye yazılır. Dönen: he'nin kelimedeki yeri ya da -1 */
  function kelimeler(A, h) { var a = A.filter(function (q) { return q.v === h.v; })[0]; return [a && a.k[h.i] || "", a && a.k[h.i + 1] || ""]; }
  function zamir(A, H, h) {
    var t = kelimeler(A, h), m = /ه[ُِ][ۥۦ]*$/.exec(t[0]); if (!m || !t[1] || t[1].charAt(0) === "ه") return -1;
    return H.some(function (g) { return g.v === h.v && g.i === h.i && g.tur === "harf" && g.y === m.index && g.du.charAt(0) === t[1].charAt(0); }) ? m.index : -1;
  }
  /* ince üstün, arkasındaki hece esreyse ona kayar: "muhtelifûn"da "te", "ti" gibi duyuluyor (31.12.2026, kullanıcı işaretledi). Orada daha kesin olmalı (13): doğru kayıtlarda en çok 11,4; gerçekten değişenlerden 24'te 15 yerine 14'ü yakalanır (arac/hk2.py) */
  function esreye(A, h) { var t = kelimeler(A, h), m; if (h.ol !== "َ" || h.du.charAt(0) !== "ِ") return false; m = /[َُِ]/.exec((t[0] + t[1]).slice(h.y + 1)); return !!m && m[0] === "ِ"; }
  /* sonda yazılacak farklardan boş olanlar ayıklanır. Şeddeli ya da kalkaleli dal'ı te duymak dinleyicinin yanılmasıdır: doğru okuyuşlarda ölçü 27'ye çıkıyor, yanlışlarda 17'yi geçmiyor (kullanıcı "ve saddeka"da işaretledi) */
  function ayikla(A, L) {
    var o = [], yz = {}; L.forEach(function (h) {
      if (h.tur === "harf" && h.y === 0 && h.ol.charAt(0) === "ء" && vasil(A, h)) return; if (h.tur === "harf" && /^د[دڇ]/.test(h.ol) && h.du.charAt(0) === "ت" && h.f < 30) return; if (h.tur === "hareke" && h.f < 13 && esreye(A, h)) return;
      var z = zamir(A, L, h); if (z < 0 || h.y < z - 1 || !/^(harf|hareke|kisa)/.test(h.tur)) { o.push(h); return; }
      var ad = h.v + "/" + h.i, e = kelimeler(A, h)[0].slice(z + 1); if (yz[ad] || e.length < 2) return; yz[ad] = 1;
      var g = {}; Object.keys(h).forEach(function (k) { g[k] = h[k]; }); g.tur = "kisa"; g.sv = 3; g.y = z + 1; g.ol = e; g.du = e.charAt(0); o.push(g);
    }); return o;
  }
  /* HE: eklenen hecenin (harf + hareke) ölçüsü. 210 doğru okuyuşta boş bip artmadı; "ellezî" yazıp gerçek "ellezîne" dinletilince yakalama 40'ta 10'dan 25'e çıktı (arac/ekle.js, elz.js) */
  var HE = 5;
  /* eklenen hece bu dinleyişte de duyuluyor mu: kelimenin son üç sesinin hemen arkasında aynı harf ve bir hareke. Hizalama burada aldanabilir: "zîne hu"yu bazen "hum" kelimesinin yanlış okunuşu sayar */
  function ekli(A, o, h, ara) {   /* ara: harf belli değil, aranıyor; o zaman arkasından sonraki kelimenin ilk sesi de duyulmalı. Dönen: eklenen harfin yeri ya da -1 */
    var kl = kelimeler(A, h), bb = function (t) { return birim([].map.call(t, function (c) { return [c, 0]; })); }, K = bb(kl[0]), y = K.length && K[K.length - 1], D = birim(o.d), b = ara ? null : bb(h.du.charAt(0))[0], s = bb(kl[1])[0];
    if (ara && A[0].dua || K.length < 2 || ara && (!s || !y.u) || !ara && !b) return -1;   /* duada "yâ", "lâ", "illâ" yan yana çok geçer, öbürünün sesi eklenmiş hece sanılır: aranmaz */ K = K.slice(-3);
    /* aynı sesler yazının başka bir yerinde zaten geçiyorsa ("inneke lemine"de "lemine"nin "ine"si + "ke" + "l" = "inneke le") duyulan orasıdır, eklenmiş hece değildir (31.12.2026, kullanıcının videosu: doğru okuyuşta "sonunda kef duyuldu") */
    var Y = []; A.forEach(function (q) { Y = Y.concat(q.k); }); Y = bb(Y.join("")); var gec = function (h, u) { for (var i = K.length; i < Y.length - 1; i++) if (Y[i].h === h && !Y[i].u && Y[i + 1].u && (!u || Y[i + 2] && Y[i + 2].h === u) && K.every(function (k, j) { return Y[i - K.length + j].h === k.h; })) return true; return false; };
    for (var i = K.length; i < D.length - 1; i++) if (!D[i].u && D[i + 1].u && (ara ? D[i + 2] && D[i + 2].h === s.h && D[i].h !== s.h : D[i].h === b.h) && K.every(function (k, j) { return D[i - K.length + j].h === k.h; }) && !gec(D[i].h, ara ? s.h : "")) return i;
    return -1;
  }
  function mana(h) { var a = h.ol.charAt(0), b = h.du.charAt(0); return h.tur === "harf" ? h.sv === 1 && a !== b && !YAK[a + b] && !YKN[a + b] ? ZYF.test(a) && ZYF.test(b) ? 14 : 7 : 0 : h.tur === "hareke" ? 8 : h.tur === "harf-" && /[ء-ي]/.test(a) && a !== "ا" && h.ol.indexOf("ڇ") < 0 ? h.y < 2 && /[وف]/.test(a) ? 7 : ZYF.test(a) ? 16 : 12 : h.tur === "harf+" ? /[وف]/.test(b) ? 7 : h.hece ? HE : 0 : 0; }   /* harf-: kelimenin içinde yutulan harf (duruşta fısıltıya dönen kalkale hariç; 30.12.2026, kullanıcı: "harfleri atlıyor") */
  /* tertilde bip çalan mahreç, uzatma, tecvid farkı: üç dinleyişte de en az bu ölçüde. 207 doğru denen kayıtta (760 kelime) çıkanların hemen hepsi gerçekten kısa ya da gunnesiz okunmuştu (arac/tecvid-olcu.py) */
  function tecvid(h) {
    var a = h.ol.charAt(0), b = h.du.charAt(0); if (h.sv === 1) return 0; if (h.sv === 2) return h.tur === "harf" ? a === "ح" && b === "خ" ? .5 : a === "خ" && b === "ح" ? 4 : (a === "ض" || a === "ث") && b === "ت" ? 14 : 10 : 10;
    return /^i(hfa|klab)$/.test(h.tur) && !h.du ? 18 : 6;
  }
  /* bu okuyuşta sonda gösterilecek fark mı; bag: iki kelimenin arasındaki şedde idgamdır */
  function gorunur(h, us) { return h.sv === 1 || us === "t" || !(h.sv === 4 || h.tur === "sedde" && h.bag || h.sv === 3 || us === "m" && h.sv === 2 && h.tur === "harf" && h.f < 12); }
  function bedel(a, b) { if (!a.u !== !b.u) return 9; if (a.h === b.h) return a.u && (a.n > 1) !== (b.n > 1) ? .15 : 0; return a.u ? .6 : YAK[a.h + b.h] ? .5 : 1.1; }
  var EUZU = ["ءَعُۥۥذُ", "بِللَااهِ", "مِنَ", "ششَيطَاانِ", "ررَجِۦۦم"], BESM = ["بِسمِ", "للَااهِ", "ررَحمَاانِ", "ررَحِۦۦم"];

  var AGIR3 = .8;

  /* ---------- başka yere geçiş (02.01.2027, kullanıcı istedi: "tek kelime yanlışsa yanlış kelime, başka yere geçmişsem başka yere geçtiğim söylensin") ----------
     Yanlıştan sonra duyulanlar bütün Kur'an'da aranır: okunan başka bir yerde de tutuyorsa (benzer ayet) kişi oraya geçmiştir. Yer yalnız tek ise söylenir */
  var TUM = { U: [], W: [], KOD: {}, AL: [], D: null, n: 0, tam: false };   /* W: [ayet, kelimenin sırası, ayetin sırası] */
  function tumEkle(J) {   /* J: { "2:142": "kelime|kelime" } sırasıyla */
    var H = []; Object.keys(J).forEach(function (v) { TUM.n++; J[v].split("|").forEach(function (t, i) { var w = TUM.W.length; TUM.W.push([v, i, TUM.n]); [].forEach.call(t, function (c) { H.push([c, w]); }); }); });
    birim(H).forEach(function (u) { var a = (u.u ? "u" : "h") + u.h + (u.n > 1 ? 2 : 1), k = TUM.KOD[a]; if (k === undefined) { k = TUM.KOD[a] = TUM.AL.length; TUM.AL.push(u); } TUM.U.push(k, u.w); }); TUM.D = null;
  }
  function tumAra(D, esik) {   /* D'nin tamamı nerelerde tutuyor → [{ b, e, c }] ilk ve son ses, ücret; en iyiden başlayarak */
    if (!TUM.D) TUM.D = Int32Array.from(TUM.U); var T = TUM.D, N = T.length / 2, M = D.length, B = TUM.AL.map(function (u) { var y = new Float32Array(M); for (var j = 0; j < M; j++) y[j] = bedel(u, D[j]); return y; });
    var c = new Float32Array(M + 1), s = new Int32Array(M + 1), i, j, L = []; for (j = 1; j <= M; j++) c[j] = j * .9;
    for (i = 0; i < N; i++) {
      var y = B[T[2 * i]], ec = 0, es = i, yc = 0, ys = i + 1, q, t;
      for (j = 1; j <= M; j++) { var oc = c[j], os = s[j]; q = ec + y[j - 1]; t = es; if (oc + .85 < q) { q = oc + .85; t = os; } if (yc + .9 < q) { q = yc + .9; t = ys; } ec = oc; es = os; c[j] = yc = q; s[j] = ys = t; }
      if (yc <= esik) { var l = L[L.length - 1]; if (l && ys - l.b < 4 || l && i - l.e < 4) { if (yc < l.c) L[L.length - 1] = { b: ys, e: i, c: yc }; } else L.push({ b: ys, e: i, c: yc }); }
    }
    return L.sort(function (a, b) { return a.c - b.c; }).slice(0, 12);
  }
  /* R (metnin sesleri) ile D hizalanır: D'nin t'inci sesinden sonrası → { c: ücret, w0: ilk kelime, n: kaç kelime duyuldu } */
  function kuyruk(R, D, t) {
    var M = D.length, W = M + 1, y = [new Float32Array(W)], k = [new Uint8Array(W)], i, j; for (j = 1; j < W; j++) { y[0][j] = j * .9; k[0][j] = 2; }
    for (i = 1; i <= R.length; i++) { y[i] = new Float32Array(W); k[i] = new Uint8Array(W); y[i][0] = i * .85; k[i][0] = 1; for (j = 1; j < W; j++) { var a = y[i - 1][j - 1] + bedel(R[i - 1], D[j - 1]), z = 0; if (y[i - 1][j] + .85 < a) { a = y[i - 1][j] + .85; z = 1; } if (y[i][j - 1] + .9 < a) { a = y[i][j - 1] + .9; z = 2; } y[i][j] = a; k[i][j] = z; } }
    var S = {}, Y = {}, L = [], c = 0; i = R.length; j = M; while (j > t) { var q = k[i][j]; if (q === 0) { i--; j--; var b = bedel(R[i], D[j]), w = R[i].w; c += b; if (b < .3) { if (!S[w]) { S[w] = 0; L.unshift(w); } S[w]++; Y[w] = j; } } else if (q === 1) { i--; c += .85; } else { j--; c += .9; } }
    L = L.filter(function (w) { return S[w] > 1; }); return { c: c, w0: L.length ? L[0] : -1, n: L.length, t2: L.length > 1 ? Y[L[1]] : M };   /* t2: ikinci kelimenin başladığı ses */
  }
  /* D: son iyi iki üç kelime ve sonrası; t: yanlışın başladığı ses; R: beklenen metin (yanlış kelimeden başlayarak); v, i: o kelime. Dönen: null (geçiş değil) | { yer: "2:62" | "" } */
  function gecis(D, t, R, v, i, kesin) {
    var T = D.length - t, L = [], ay = {}, en, burada, ks = 1e9; if (!TUM.tam || T < 7) return null;
    var bekl = function (D) { var en = D.length * .9; [0, 1, 2].forEach(function (a) { var w = R.length ? R[0].w + a : 0, Q = R.filter(function (u) { return u.w >= w; }).slice(0, D.length + 6), y0 = [0], j; for (j = 1; j <= Q.length; j++) y0[j] = y0[j - 1] + .85; D.forEach(function (d) { var y = [y0[0] + .9]; for (j = 1; j <= Q.length; j++) y[j] = Math.min(y0[j - 1] + bedel(Q[j - 1], d), y0[j] + .9, y[j - 1] + .85); y0 = y; }); en = Math.min(en, Math.min.apply(null, y0)); }); return en; };   /* beklenen metne ne kadar uyuyor */
    burada = bekl(D.slice(t));
    var bak = function (D, t, kat, enaz) {
      var T = D.length - t; tumAra(D, D.length * kat + .6).forEach(function (q) {
        var R = []; for (var x = q.b; x <= q.e; x++) { var u = TUM.AL[TUM.D[2 * x]]; R.push({ u: u.u, h: u.h, n: u.n, w: TUM.D[2 * x + 1] }); } var k = kuyruk(R, D, t); if (k.n < enaz || k.c > T * kat) return; var W = TUM.W[k.w0];
        if (W[0] === v && W[1] >= i - 1 && W[1] < i + 4) return; if (D.length - k.t2 > 1 && bekl(D.slice(k.t2)) <= (D.length - k.t2) * .34) return;   /* bir kelime yanlış, arkası yine beklenen metin: geçiş değil */ L.push({ c: k.c, v: W[0], w: k.w0 });
      });
    };
    if (t > 2) bak(D, t, .25, 2); if (!L.length && T > 9) bak(D.slice(t), 0, T > 12 ? .32 : .2, T > 11 ? 2 : 3); if (!L.length) return null;
    en = L.reduce(function (m, q) { return Math.min(m, q.c); }, 1e9); if (en + (kesin ? 3 : 2) > burada) return null; L.forEach(function (q) { if (q.c < en + 1) ay[q.v] = 1; }); L.forEach(function (q) { if (q.c < en + 1) ks = Math.min(ks, TUM.W[q.w][1]); }); L = Object.keys(ay); if (kesin && (ay["1:1"] || ay["27:30"])) return null;   /* besmele */ return { yer: L.length === 1 ? L[0] : "", i: L.length === 1 ? ks : 0, ay: ay };
  }
  function Ezber(o) {   /* o: { dinle(x, p) → Promise(duyulan), agir(x, p) → Promise(duyulan), yolla(mesaj), sus, bas, ek } */
    var S = { K: [], R: [], AY: [] }, x = new Float32Array(HZ * 50), off = 0, n = 0, E = [], e0 = 0, art = 0, artN = 0;   /* n: gelen bütün ses; x[0] = off'uncu örnek; E: 10 ms düzeyler, E[0] = e0'ıncı */
    var a = 0, sonSes = 0, acik = 0, sonK = 0, is = false, kapali = false, adim = 4800, dip = .0004, tepe = .01;
    var acilan = {}, SON = [], pos = -1, basW = -1, uc = 0, benzer = [], emin = false, serbest = false, duz = {}, say = {}, hat = {}, olc = {}, ekb = {}, bos = 0, artik = 0, kal = [], ilk = o.bas || "", us = o.us || "t", bitis = null, durdu = false;
    var ad = function (w) { return S.K[w].v + "/" + S.K[w].i; };

    /* ---------- ayetler ---------- */
    function ayetler(AY) {
      var p = pos >= 0 && pos < S.K.length ? ad(pos) : pos >= 0 ? "son" : "", b = basW >= 0 && basW < S.K.length ? ad(basW) : "", son = S.K.length ? ad(S.K.length - 1) : "", L = [{ v: "e", k: EUZU, ps: 1 }];
      AY.forEach(function (y) { if (o.ev ? y.bs : /:1$/.test(y.v) && y.v !== "1:1" && y.v !== "9:1") L.push({ v: "b" + y.v, k: BESM, ps: 1 }); L.push(y); });
      S = { K: [], R: [], AY: AY };
      L.forEach(function (y, ai) {
        var H = []; y.k.forEach(function (s, i) { var w = S.K.length; S.K.push({ v: y.v, i: i, z: y.z, ps: !!y.ps, b: -1, n: 0, ab: !i, as: i === y.k.length - 1 }); [].forEach.call(s, function (c) { H.push([c, w]); }); });
        birim(H).forEach(function (u) { u.w = u.s; var k = S.K[u.w]; if (k.b < 0) k.b = S.R.length; k.n++; S.R.push(u); });
      });
      S.R.forEach(function (u, i) { var k = S.K[u.w]; u.bas = k.b === i; u.haf = i === k.b + k.n - 1 && (u.u || u.h === "ن") || i === k.b + k.n - 2 && u.u && S.R[i + 1].h === "ن"; });   /* haf: durunca düşen son hareke, tenvin */
      var bul = function (q) { for (var i = 0; i < S.K.length; i++) if (ad(i) === q) return i; return -1; };
      if (o.yerli && pos < 0) { pos = yer0(); atlaBos(); basW = uc = pos; emin = true; }
      if (p) { pos = p === "son" ? bul(son) + 1 : bul(p); if (b) basW = bul(b); uc = pos; atlaBos(); }
    }
    function atlaBos() { while (pos >= 0 && pos < S.K.length && (S.K[pos].ps || !S.K[pos].n)) pos++; }

    /* ---------- ses ---------- */
    function ekle(y) {
      if (kapali || durdu) return;
      if (n - off + y.length > x.length) { var at = Math.min(Math.max(0, a - off), n - off); at = Math.max(at - HZ, n - off - HZ * 30, 0); at -= at % KR; x.copyWithin(0, at, n - off); off += at; E = E.slice(at / KR); e0 += at / KR; }
      x.set(y, n - off);
      for (var i = 0; i < y.length; i++) { art += y[i] * y[i]; if (++artN === KR) { duzey(Math.sqrt(art / KR)); art = artN = 0; } } n += y.length; sonra();
    }
    /* sesli mi: odanın sessizliği (dip) ve okuyanın sesi (tepe) yavaşça öğrenilir */
    function duzey(e) {
      dip += (e - dip) * (e < dip ? .1 : .0012); if (e > tepe) tepe += (e - tepe) * .2; else tepe += (Math.max(e, .002) - tepe) * .0006;
      var s = e > Math.max(.0006, Math.min(dip * 3, tepe * .35), tepe * .07); E.push(s ? 1 : 0); if (s) sonSes = (e0 + E.length) * KR;
    }
    /* dinlenecek yer: { a, b, son: nefes bitti } */
    function siradaki() {
      var i = Math.max(0, Math.ceil(a / KR) - e0), f = -1, l = -1, sy = 0;
      for (; i < E.length; i++) { if (E[i]) { if (f < 0) f = i; l = i; sy++; } else if (f >= 0 && i - l >= 32) { if (sy > 12) return { a: Math.max(a, (e0 + f - 12) * KR), b: (e0 + l + 14) * KR, son: 1 }; a = (e0 + i) * KR; f = -1; sy = 0; } }
      return f < 0 || sy < 25 ? null : { a: Math.max(a, (e0 + f - 12) * KR), b: n, son: 0 };
    }
    /* model çalışırken gelen ses sırada birikir; biri alınır alınmaz yeniden dinlenirse her dinleyişte yalnız 0,3 sn ilerlenir, takip saniyelerce geride kalır
       (30.12.2026, kullanıcının telefonunda 10 sn). Onun için önce sıradaki sesin hepsi alınır (işçi: o.sonra), sonra dinlenir */
    function sonra() { if (o.sonra) o.sonra(bak); else bak(); }
    function bak() {
      if (is || !S.K.length) return; var p = kapali ? null : siradaki();
      if (!p && SON.length || SON.length > 8) { is = true; var f = function () { is = false; sonra(); }; SON.shift()().then(f, f); return; } if (!p && bitis) { var g = bitis; bitis = null; g(); return; } if (kapali) return;
      if (!p) { sustu(); return; } if (!p.son && n - sonK < adim) return;
      is = true; sonK = n; var t0 = n;
      isle(p).then(function () { var f = bekle; bekle = null; return f; }).then(function () { adim = Math.max(4800, Math.min(24000, Math.round(adim * .5 + (n - t0) * .55))); is = false; sonra(); }, function (h) { is = false; sonK = n + 48000; o.yolla({ hata: String(h && h.message || h) }); });
    }
    function sustu() {
      var g = n - Math.max(sonSes, acik), t = o.sus * HZ; if (!t) return; if (pos < 0) { if (g < t * 2 || !S.K.length) return; pos = yer0(); basW = pos; } if (pos >= S.K.length || !o.ev && /:1$/.test(S.K[pos].v) && S.K[pos].ab && S.K[pos].v !== ilk && Object.keys(duz).length) return;   /* sûre bitti: yenisi hatırlatılmaz */
      var k = ad(pos), s = hat[k] || 0; if (s > 2) return; if (g < (pos && S.K[pos].ab && S.K[pos - 1].z ? t * 3 : t)) return;   /* sayılan zikirden sonra: kişi içinden ya da parmağıyla sayıyor olabilir */
      hat[k] = s + 1; kapat(); o.yolla({ hatirlat: { k: k, n: s + 1 } });
    }
    function yer0() { var v = ilk || o.ek && o.ek[0]; for (var i = 0; i < S.K.length; i++) if (S.K[i].v === v && S.K[i].n) return i; for (i = 0; S.K[i] && (S.K[i].ps || !S.K[i].n);) i++; return i; }
    /* okuma bitti: son nefes de bitmiş sayılıp dinlenir, bekleyenler tamamlanınca f */
    function bit(f) { ekle(new Float32Array(16000)); durdu = true; bitis = f; sonra(); }
    function kapat() { kapali = true; if (SON.length) sonra(); }
    function ac() { if (!kapali) return; kapali = false; art = artN = 0; n += KR - n % KR; while (E.length + e0 < n / KR) E.push(0); if (n - off > x.length - 8000) { off = n; E = []; e0 = n / KR; } a = acik = sonK = n; basW = pos; serbest = true; }

    /* ---------- duyulanı yazıya oturtma: sırayla, geri dönerek ya da ileri atlayarak ---------- */
    function oturt(D, bul) {
      var lo = 0, hi = S.K.length, i, j; if (!bul) { lo = Math.max(0, Math.min(basW, pos) - 70); hi = Math.min(S.K.length, pos + 110); }
      while (lo < hi && !S.K[lo].n) lo++; if (lo >= hi) return null; var h = hi - 1; while (h > lo && !S.K[h].n) h--;
      var r0 = S.K[lo].b, N = S.K[h].b + S.K[h].n - r0, M = D.length, W = N + 1, yol = new Uint8Array((M + 1) * W), nr = new Int32Array((M + 1) * W), o1 = new Float32Array(W), y = new Float32Array(W), g1 = new Int32Array(W), g2 = new Int32Array(W);
      var ek = o.ek && !ilk, icinde = false, eks = [];
      if (bul && ek) for (i = lo; i <= h; i++) { if (S.K[i].v === o.ek[0]) icinde = true; if (icinde) eks[i] = 1; if (S.K[i].v === o.ek[1] && S.K[i].as) icinde = false; }
      for (i = 0; i <= N; i++) {
        var u = S.R[r0 + i], c = 9, w = u ? u.w : -1, k = S.K[w];
        if (u) { if (bul) c = k.ps ? .3 : ilk ? k.v === ilk ? k.ab ? 0 : 1.5 : 4 : (eks[w] ? 0 : 1.2) + (k.ab ? 0 : .8);
          else { c = w === basW || w === pos ? 0 : k.ps ? 1 : w < pos ? pos - w < 4 || k.ab ? .6 : 1.7 : serbest && w <= pos + 1 ? .3 : w <= pos + 2 ? artik > 1 ? 1 : 2.4 : 3.2; }   /* yakın yer öne alınır: "er-Rahmâni'r-Rahîm" gibi iki yerde geçen söz geriye dönüş sanılmasın */ if (!u.bas) c += 1.2; }
        o1[i] = c; yol[i] = 3; g1[i] = i;
      }
      for (j = 1; j <= M; j++) {
        var d = D[j - 1]; y[0] = o1[0] + .9; yol[j * W] = 2; g2[0] = g1[0];
        for (i = 1; i <= N; i++) { var m = o1[i - 1] + bedel(S.R[r0 + i - 1], d), f = o1[i] + .9; if (m <= f) { y[i] = m; yol[j * W + i] = 0; g2[i] = g1[i - 1]; } else { y[i] = f; yol[j * W + i] = 2; g2[i] = g1[i]; } }
        /* sıçrama: ileri 3,2 · geri 2 · eûzü ve besmeleden sonra serbest */
        var en = 1e9, ei = 0; for (i = 1; i < N; i++) { if (y[i - 1] < en) { en = y[i - 1]; ei = i - 1; } var q = S.R[r0 + i]; if (!q.bas) continue; var pv = S.R[r0 + ei] && ei ? S.K[S.R[r0 + ei - 1].w] : null, bd = pv && pv.ps && pv.as ? .2 : 3.2; if (en + bd < y[i]) { y[i] = en + bd; yol[j * W + i] = 4; nr[j * W + i] = ei; g2[i] = g2[ei]; } }
        en = 1e9; for (i = N; i >= 0; i--) { if (i < N && S.R[r0 + i].bas && en + 2 < y[i]) { y[i] = en + 2; yol[j * W + i] = 4; nr[j * W + i] = ei; g2[i] = g2[ei]; } else if (yol[j * W + i] !== 4 && y[i] < en) { en = y[i]; ei = i; } }
        for (i = 1; i <= N; i++) { var t = y[i - 1] + (S.R[r0 + i - 1].haf ? .35 : .85); if (t < y[i]) { y[i] = t; yol[j * W + i] = 1; g2[i] = g2[i - 1]; } }
        q = o1; o1 = y; y = q; q = g1; g1 = g2; g2 = q;
      }
      ei = 0; for (i = 1; i <= N; i++) if (o1[i] < o1[ei]) ei = i; var ucret = o1[ei], iki = 1e9, alt = null; alt = []; if (bul) for (i = 0; i <= N; i++) if (Math.abs(g1[i] - g1[ei]) > 2 && Math.abs(i - ei) > 4) { if (o1[i] < iki) iki = o1[i]; var gw = o1[i] < ucret + 1.5 && S.R[r0 + g1[i]] ? S.R[r0 + g1[i]].w : -1; if (gw >= 0 && S.K[gw].ab && !S.K[gw].ps && Math.abs(gw - S.R[r0 + g1[ei]].w) > 3 && alt.indexOf(gw) < 0) alt.push(gw); }
      var L = []; i = ei; j = M; while (true) { var z = yol[j * W + i]; if (z === 3) break; if (z === 4) { L.push({ s: nr[j * W + i] < i ? 1 : -1 }); i = nr[j * W + i]; continue; } if (z === 0) { i--; j--; L.push({ r: r0 + i, d: j }); } else if (z === 1) { i--; L.push({ r: r0 + i, d: -1 }); } else { j--; L.push({ r: -1, d: j, y: r0 + i - 1 }); } } L.reverse();
      /* kelime kelime: c ücret, m duyulan ses, e tutan ses, k sonda okunmamış kalan */
      var V = [], v = null, sic = 0; L.forEach(function (q) {
        if (q.s) { sic = q.s; return; } var w = q.r >= 0 ? S.R[q.r].w : v ? v.w : -1, u = q.r >= 0 ? S.R[q.r] : null; if (w < 0) { V.bas = (V.bas || 0) + 1; return; }
        if (!v || v.w !== w || sic) { v = { w: w, c: 0, m: 0, e: 0, y: 0, k: 0, t0: 0, t1: 0, sic: sic }; V.push(v); sic = 0; }
        if (q.d < 0) { v.k++; v.c += u.haf ? .1 : .85; return; } var b = u ? bedel(u, D[q.d]) : .9; v.c += b; v.m++; if (b < .3) v.e++; if (b < .6 && u && !u.u) v.y++; v.k = 0; if (!v.t0) { v.t0 = D[q.d].w; v.d0 = q.d; } v.d1 = q.d; v.t1 = D[q.d].s;
      });
      return { V: V, ucret: ucret, iki: iki, alt: alt, r: ucret / Math.max(1, M) };
    }

    /* tek kelime atlanmış görünüyor: iki komşusunun arasında o kelimeden bir ses kaldıysa hızlı okunurken yutulmuştur ("ellezîne ize'ktâlû" → "ellezînzektâlû"), atlanmamıştır */
    function hizli(D) { return D.length > 5 && D.length * HZ / Math.max(1, D[D.length - 1].s - D[0].w) > 9; }   /* saniyede 9 sesten çok */
    function sessizN(w) { var k = S.K[w], t = 0; for (var i = k.b; i < k.b + k.n; i++) if (!S.R[i].u) t++; return t; }
    function yutuldu(D, V, i, w) {
      var s = -1, t; for (t = w; t < V[i].w; t++) if (S.K[t].n && !S.K[t].ps) { if (s >= 0) return false; s = t; } if (s < 0) return false;
      var k = S.K[s], v = V[i], o = i ? V[i - 1] : null; if (o && o.w !== s - 1) o = null; if (v.d1 == null) return false;
      var P = D.slice(o && o.d0 != null ? o.d0 : 0, v.d1 + 1), al = function (w) { var k = S.K[w]; return S.R.slice(k.b, k.b + k.n); }, once = o ? al(o.w) : [], son = al(v.w).slice(0, Math.max(1, S.K[v.w].n - v.k));
      var uc = function (R) { var y0 = [0], i, j; for (i = 1; i <= R.length; i++) y0[i] = y0[i - 1] + .85; P.forEach(function (d) { var y = [y0[0] + .9]; for (i = 1; i <= R.length; i++) y[i] = Math.min(y0[i - 1] + bedel(R[i - 1], d), y0[i] + .9, y[i - 1] + .85); y0 = y; }); return y0[R.length]; };
      return uc(once.concat(son)) + k.n * .85 - uc(once.concat(al(s), son)) >= Math.max(1, k.n * .25);
    }
    /* sayılan zikir (33 kere "sübhânallah"): bulunulan ya da yeni biten yer z ise tekrarları duyulandan ayrılır; yoksa sonraki zikrin yanlış okunuşu sanılıyordu. Dönen: { D: kalan, kes: ayrılan son tekrarın bittiği örnek } */
    function zikir(D) {
      var w = pos, i, j, k, Z, n, L = [], gec = false, bos = { D: D, kes: 0 }; if (w < 1 || !D.length) return bos; if (w >= S.K.length || !S.K[w].z || S.K[w].ab) { if (w < S.K.length && !S.K[w].ab || !S.K[w - 1].z) { if (w >= S.K.length || !S.K[w].z) return bos; } else { gec = true; w--; } }
      var al = function (v) { return S.R.filter(function (r) { return S.K[r.w].v === v; }); }; Z = al(S.K[w].v); n = Z.length; if (n < 4) return bos;
      /* q'nun başı Z ile ne kadar tutuyor → [ücret, uzunluk]; yarim: Z'nin yalnız başı okunmuş olabilir (bütün q kullanılır) */
      var tut = function (q, yarim) { var m = Math.min(q.length, Math.ceil(n * 1.5)), y0 = [0], e = [1e9, 0], a, b; for (a = 1; a <= n; a++) y0[a] = y0[a - 1] + .85; for (b = 1; b <= m; b++) { var y = [b * .9]; for (a = 1; a <= n; a++) y[a] = Math.min(y0[a - 1] + bedel(Z[a - 1], q[b - 1]), y0[a] + .9, y[a - 1] + .85); y0 = y; if (!yarim && y[n] < e[0]) e = [y[n], b]; } return yarim ? [Math.min.apply(null, y0), m] : e; };
      var esik = Math.max(1.2, n * .34); for (j = 0; j < D.length;) { var t = tut(D.slice(j)); if (t[0] > esik) { j++; continue; } for (k = 1; k < 3; k++) { var t2 = tut(D.slice(j + k)); if (t2[0] < t[0] - .3) { j += k; t = t2; k = 0; } } L.push([j, j + t[1]]); j += t[1]; }
      var sonra = gec && pos < S.K.length ? al(S.K[pos].v) : [], ayni = sonra.length > n && tut(sonra)[0] <= esik, kal = [], kes = 0, x = 0;   /* ayni: sonraki söz de zikirle başlıyor ("lâ ilâhe illallah" → "lâ ilâhe illallâhu vahdehû") */
      if (!L.length && !gec) return bos; var son = L[L.length - 1];
      if (ayni && L.length && D.length - son[1] > 2 && tut(D.slice(son[1]), 1)[0] > (D.length - son[1]) * .4) L.pop();
      if (!gec) L.shift();
      L.forEach(function (q, i) { var ar = D.slice(x, q[0]); if (i || !gec || ar.length > n) kal = kal.concat(ar); x = q[1]; kes = D[x - 1].s; });   /* baştaki yarım tekrar da gider */
      var sn = D.slice(x), once = gec || L.length || son; if (once && sn.length && sn.length < n && x === (son ? son[1] : 0) && tut(sn, 1)[0] <= Math.max(.7, sn.length * .4)) sn = [];   /* yeni başlayan tekrar */
      return { D: kal.concat(sn), kes: gec ? kes : 0 };
    }
    /* düzeltmek için geri dönüp benzer bir söze yeniden başlamış olabilir ("vallâhu yesmeu" ile "innallâhe semî'un"; 02.01.2027, kullanıcı bildirdi). Oturtmada geri dönüş bedellidir, ilk sesler ilerideki söze yazılır.
       V[i]'den sonra duyulanlar, son 12 kelimeden birinin başından belirgin olarak (GD) daha iyi tutuyorsa orası daha okunmuş sayılmaz; birkaç ses sonra yeri belli olur */
    var GD = .6;
    function donus(D, V, i) {
      var v = V[i], w = v.w, d0 = v.d0, lo = w, k = 0, s; if (d0 == null || w < 1) return false; while (lo > 0 && k < 12 && S.K[lo - 1].v === S.K[w].v) { lo--; if (S.K[lo].n) k++; } if (lo === w) return false;
      var tut = function (b, P) { var R = S.R.slice(b, b + P.length + 6), y0 = [0], i, e = 1e9; for (i = 1; i <= R.length; i++) y0[i] = y0[i - 1] + .85; P.forEach(function (d) { var y = [y0[0] + .9]; for (i = 1; i <= R.length; i++) y[i] = Math.min(y0[i - 1] + bedel(R[i - 1], d), y0[i] + .9, y[i - 1] + .85); y0 = y; }); y0.forEach(function (c) { if (c < e) e = c; }); return e; };
      var o = V[i - 1], fz = o ? Math.min(3, Math.max(0, o.m - S.K[o.w].n)) : 0;   /* fz: önceki kelimenin sonuna yazılmış fazla sesler */
      for (s = d0; s >= Math.max(0, d0 - fz); s--) {
        var P = D.slice(s, s + 24); if (P.length < 3) continue; var duz = tut(S.K[w].b, P); if (duz < GD) continue;
        for (k = lo; k < w; k++) if (S.K[k].n) { var g = tut(S.K[k].b, P); if (g + GD <= duz && g <= P.length * .15) return true; }
      } return false;
    }
    /* ---------- karar: { ok: [okunan kelimeler], pos, h: yanlış | null, son: son iyi kelimenin başı } ---------- */
    function karar(D, son, bul) {
      if (!bul) D = zikir(D).D; if (!D.length) return null; var z = oturt(D, bul); if (!z || !z.V.length) return null; var V = z.V, p = pos, O = [], h = null, i, em = emin, J = null, AL = benzer, dn = 0;
      if (!bul && D.length < (son ? 3 : 4)) return null;
      if (bul) { if (D.length < 9 && !son || D.length < 6 || z.r > .34) return null; if (z.iki - z.ucret < 1.4) { if (!son) return null; em = false; AL = z.alt; } else em = true;
        for (i = 0; i < V.length && S.K[V[i].w].ps; i++); if (i === V.length) return { ps: 1, O: O }; p = V[i].w; if (S.K[p].i && V[i].e < V[i].m) p++; }
      var toplam = function (i) { var t = 0, c = 0; for (; i < V.length; i++) { t += V[i].e; c += V[i].c; } return t >= 7 && c < t * .45; };   /* buradan sonrası kesin tutuyor */
      for (i = 0; i < V.length && !h; i++) {
        var v = V[i], k = S.K[v.w], bit = i < V.length - 1 || son, or = v.c / Math.max(2, k.n), dy = v.m ? (v.c - v.k * .85) / v.m : 9; if (k.ps) continue;
        var iyi = or <= .4 && v.e >= k.n * .4; if (v.w >= p && !bul && donus(D, V, i)) {   /* oturtma dönüşü de gördüyse oradan sürer, görmediyse birkaç ses daha beklenir */
          for (q = i + 1; q < V.length && !(V[q].sic < 0 && V[q].w < p); q++); if (q < V.length && toplam(q)) { i = q - 1; continue; } if (q < V.length || D.length - v.d0 <= 16) { dn = 1; break; }
        }
        if (v.w < p) { if ((v.sic < 0 || !i && v.w < basW) && iyi && bit && toplam(i)) { p = v.w + 1; } else if (v.w === p - 1 && !iyi && i === V.length - 1 && v.m > k.n + 4 && v.m - v.e > 4) { h = { w: p, tur: "yanlis" }; } continue; }
        if (v.w > p) {
          var bos = true; for (var q = p; q < v.w; q++) if (S.K[q].n && !S.K[q].ps && !(serbest && q === pos)) bos = false;
          if (bos) p = v.w; else if (toplam(i)) { var nr = Math.max(p, uc); if (v.w <= nr || !em && AL.some(function (a) { return v.w >= a && v.w < a + 15; })) p = v.w; else if (yutuldu(D, V, i, nr)) { for (q = nr; q < v.w; q++) if (S.K[q].n && !S.K[q].ps) O.push(q); p = v.w; } else { h = { w: nr, tur: "atla", son: v.w - 1 }; break; } } else { if (i === V.length - 1 || son) J = 1; break; }
        }
        if (iyi && bit) { O.push(v.w); p = v.w + 1; if (v.e > 1) J = v; continue; }
        if (!bit) { if (v.m >= 5 && v.m - v.e >= 3 && dy > .5) h = { w: p, tur: "yanlis" }; break; }
        if (son && i === V.length - 1 && v.k && dy <= .35) break;   /* kelimenin ortasında durdu */
        if (or > .62 && v.m >= 3 && (i === V.length - 1 || toplam(i + 1))) { h = { w: v.w, tur: "yanlis" }; break; }
        if (or > .62 && (!v.e || i === V.length - 1)) break;
        /* kararsız: arkası da sırayla okunduysa okunmuş sayılır */
        var ar = V[i + 1]; if ((v.e >= k.n * .5 || son && ar && v.e > 1 && !toplam(i + 1)) && (ar ? ar.w === v.w + 1 && !ar.sic && (ar.e >= 3 || i + 2 < V.length) && ar.c <= S.K[ar.w].n * .4 : son && or <= .55)) { O.push(v.w); p = v.w + 1; continue; }
        if (k.n < 6 && ar && ar.w === v.w + 1 && toplam(i + 1) && v.y && v.y * 2 >= sessizN(v.w)) { O.push(v.w); p = v.w + 1; continue; }   /* hızlı okunurken kısalan küçük kelime: sessiz harflerinin yarısı duyulduysa okunmuştur */
        if ((or > .5 || v.e < k.n * .5) && toplam(i + 1) && ar) h = { w: v.w, tur: v.e < 2 ? "atla" : "yanlis", son: v.w }; break;
      }
      /* sonda kalan, hiçbir yere uymayan sesler */
      var sv = V[V.length - 1]; if (!h && !dn && sv.w === p - 1 && sv.m > S.K[sv.w].n + 4 && sv.m - sv.e >= 5) h = { w: p, tur: "yanlis" };
      if (h) { while (h.w < S.K.length && (S.K[h.w].ps || !S.K[h.w].n)) h.w++; if (h.w >= S.K.length) h = null; }
      return { O: O, pos: p, h: h, em: em, AL: AL, V: V, D: D };
    }
    function cevir(o1, sinir) {   /* dinleyicinin duyduğu → sesler; w: başı, s: sonu (örnek) */
      var D = birim(o1.d.map(function (q) { return [q[0], Math.round((o1.bas + q[1] * .02 - .4) * HZ)]; })); while (D.length && D[D.length - 1].s > sinir) D.pop(); return D;
    }
    /* yazı kelime biter bitmez açılsın (30.12.2026, kullanıcı: "olabildiğince okuyuşu yakalasın"): karar için sonraki kelimenin başlaması beklenir, yazı beklemez. Sırayla ve düzgün duyulan kelimeler, sonuncusunun da çoğu duyulduysa hemen açılır; doğru mu yanlış mı sonra belli olur */
    function onden(o1, p) {
      if (pos < 0 || serbest) return; var D = cevir(o1, p.son ? 1e12 : p.b - 1200); if (D.length < 4) return; var z = oturt(D), q = pos, Y = [], kotu = 0, i; if (!z) return;
      for (i = 0; i < z.V.length; i++) {
        var v = z.V[i], k = S.K[v.w], sonu = i === z.V.length - 1; if (k.ps || v.w < q) continue; while (q < v.w && (!S.K[q].n || S.K[q].ps)) q++; if (v.w !== q || v.sic || donus(D, z.V, i)) break;
        var ku = sonu ? v.k : 0; if (v.e < 2 || v.m - v.e > Math.max(1, k.n * .3) || v.c - ku * .85 > .3 * k.n || v.e < (k.n - ku) * .55 || ku > k.n * .34) {
          var s = z.V[i + 1], o1n = s && S.K[s.w].n; if (kotu || !s || s.w !== q + 1 || s.sic || s.e < 3 || s.c > .3 * o1n || v.e < 2) break; kotu = 1;   /* tek kelime kötü duyuldu, arkası düzgün: yazı orada takılıp kalmasın */
        } else kotu = 0; Y.push(ad(q)); q++;
      }
      Y = Y.filter(function (k) { return !acilan[k]; }); if (Y.length) { Y.forEach(function (k) { acilan[k] = 1; }); o.yolla({ goster: Y }); }
    }
    function isle(p) {
      var uz = p.b - p.a; if (uz > 104000 && !p.son) { a = p.a = p.b - 64000; basW = pos; serbest = true; }   /* hiçbir yere uymayan uzun söz */
      if (uz > 160000) p.a = p.b - 160000;
      var y = x.slice(p.a - off, p.b - off), bas = p.a, q = { a: 0, b: y.length, bitisik: !p.son };
      return o.dinle(y, q).then(function (o1) {
        if (kapali) return; o1.bas = bas / HZ; onden(o1, p); var D = cevir(o1, p.son ? 1e12 : p.b - 3600), bul = pos < 0; if (!D.length) { if (p.son) { a = p.b; } return; }
        if (!bul) { var zk = zikir(D); if (zk.kes) { if (!zk.D.length) { a = p.son ? p.b : Math.max(a, zk.kes - 800); return; } if (!p.son && zk.D[0].w >= zk.kes) a = Math.max(a, zk.kes - 800); } }
        var z = karar(D, p.son, bul), kc = !bul && (!z || !z.h && !z.ps) ? kacti(z, D, p) : null; if (kc) z = kc;
        if (!z) { if (p.son) { a = p.b; artik += D.length; kal = kal.concat(D); if (!bul && bilinmez()) return; if (bul && D.length > 7 && ++bos >= 2) { bos = 0; o.yolla({ yok: 1 }); } } return; }
        if (z.ps) { if (p.son) a = p.b; return; }
        /* yanlış: ikinci kez, biraz ağırlaştırılıp dinlenir */
        var agirD = function (o2, g) { var D2 = birim(o2.d.map(function (q) { return [q[0], Math.round((bas / HZ + (q[1] * .02 - .4) * g) * HZ)]; })); while (D2.length && !p.son && D2[D2.length - 1].s > p.b - 3600) D2.pop(); return D2; };
        var ik = null, ikinci = function () { return ik || (ik = o.agir(y, q).then(function (o2) { o2.bas = bas / HZ * 1 / C.AGIR; return o2; })); };
        var uc3 = null, ucuncu = function () { return uc3 || (uc3 = o.agir(y, q, AGIR3).then(function (o3) { o3.bas = 0; return o3; })); };
        var is1 = !z.h ? Promise.resolve(z) : ikinci().then(function (o2) {
          var D2 = agirD(o2, C.AGIR); if (z.h.gc) { var g2 = geciste(kal.concat(D2), z.h.w, true); if (!g2) z.h = null; else if (g2.yer !== z.h.gc.yer) z.h.gc.yer = ""; return z; }
          var z2 = karar(D2, p.son, bul); if (z2 && z2.h && z2.h.w === z.h.w) return z; if (z2 && !z2.ps && (!z2.h || z2.pos > z.pos)) { z2.h = null; return z2; } z.h = null; return z;
        }).then(function (z) {   /* tek kelimelik yanlış hızlı okuyuşta bir kez de daha ağır dinlenir: küçük kelimeler yutulmuş gibi duyuluyor, boş yere bip çalıyordu */
          if (!z.h || z.h.gc || z.h.tur === "atla" && z.h.son - z.h.w > 1 || !hizli(D)) return z;
          return ucuncu().then(function (o3) { var z3 = karar(agirD(o3, AGIR3), p.son, bul); if (z3 && z3.h && z3.h.w <= z.h.w + 1) return z; if (z3 && !z3.ps && (!z3.h || z3.pos > z.pos)) { z3.h = null; return z3; } z.h = null; return z; });
        });
        return is1.then(function (z) { if (kapali) return; if (z.O.length) o.yolla({ goster: z.O.filter(function (w) { return !z.h || w < z.h.w; }).map(ad) });   /* yazı hemen açılsın, ince dinleme beklenmesin */ return ayrinti(z, o1, ikinci, ucuncu, p, hizli(D)).then(function () { if (!kapali) uygula(z, p); }); });
      });
    }
    /* yanlışın olduğu yerde kişinin kendi okuyuşu (30.12.2026, kullanıcı istedi: "sen böyle okudun, doğrusu böyle"): hocanınki gibi bir önceki kelimeden başlar;
       atlananda sonraki kelimenin sonuna kadar. En çok 6 sn */
    function kesit(z, p) {
      var V = (z.V || []).filter(function (v) { return v.t0; }), D = z.D && z.D.length ? z.D : kal, h = z.h, s = h.son != null && h.tur === "atla" ? h.son : h.w, i, o = -1, ic = -1, ar = -1; if (!D.length) return null;
      for (i = 0; i < V.length; i++) { if (V[i].w >= h.w && V[i].w <= s) ic = i; }
      for (i = ic < 0 ? V.length - 1 : ic; i >= 0; i--) if (V[i].w < h.w) { o = i; break; }
      for (i = Math.max(ic, o) + 1; i < V.length; i++) if (V[i].w > s) { ar = i; break; }
      var b = o >= 0 ? V[o].t0 : ic >= 0 ? V[ic].t0 : D[0].w, e = h.tur === "atla" ? ar >= 0 ? V[ar].t1 : D[D.length - 1].s : ar >= 0 ? V[ar].t0 - 2400 : D[D.length - 1].s;   /* sonrakinin başı duyulmasın: harekesi ünsüzünden az önce başlar */
      if (ic >= 0) e = Math.max(e, V[ic].t1); b = Math.max(off, Math.round(b) - 2400); e = Math.min(n, Math.round(e) + 4000); if (e - b > 96000) { if (h.tur === "yanlis" && ar < 0) b = Math.max(b, e - 96000); else e = b + 96000; } return kirp(b, e);
    }
    function kirp(b, e) {
      if (e - b < 3200) return null; var i,
        y = x.subarray(b - off, e - off), t = .001, S = new Int16Array(y.length); for (i = 0; i < y.length; i++) t = Math.max(t, Math.abs(y[i])); t = Math.min(20, .85 / t); for (i = 0; i < y.length; i++) S[i] = y[i] * t * 32767; return S;
    }
    /* yanlışı olmayan kelimeye dokununca çalınacak kendi okuyuşu (Kontrol modundaki gibi; 01.01.2027, kullanıcı istedi) */
    var KSS = {};
    function kelSes(z) {
      var V = z.V, T = {}, var_ = false; V.forEach(function (v, i) {
        if (!v.t0 || z.O.indexOf(v.w) < 0 || z.h && v.w >= z.h.w) return; var k = ad(v.w), s = V[i + 1]; if (KSS[k] && Math.abs(KSS[k] - v.t0) < 3200) return;
        var b = Math.max(off, Math.round(v.t0) - 2400), e = Math.min(n, Math.round(Math.max(v.t1, s && s.t0 ? Math.min(s.t0 - 2400, v.t1 + 8000) : 0)) + 2400), S = kirp(b, Math.min(e, b + 64000)); if (S) { KSS[k] = v.t0; T[k] = S; var_ = true; }
      }); if (var_) o.yolla({ sz: T });
    }
    /* birkaç nefestir okunan hiçbir yere uymuyor: başka bir yere geçilmiştir */
    function bilinmez() {
      if (artik <= 9 || pos < 0 || pos >= S.K.length) return false; var i0 = pos, i, j; for (i = 0; i < 2 && i0 > 0; i0--) if (S.K[i0 - 1].n) i++;
      var r0 = S.K[i0].b, R = S.R.slice(r0, r0 + kal.length + 12), M = kal.length, o1 = new Float32Array(R.length + 1), y;
      for (j = 0; j < M; j++) { y = new Float32Array(R.length + 1); y[0] = o1[0] + .9; for (i = 1; i <= R.length; i++) y[i] = Math.min(o1[i - 1] + bedel(R[i - 1], kal[j]), o1[i] + .9, y[i - 1] + (R[i - 1].haf ? .35 : .85)); o1 = y; }
      var en = 1e9; for (i = 0; i <= R.length; i++) en = Math.min(en, o1[i]);
      if (en / M < .56) return false;   /* yalnız kötü duyulmuş ama yeri tutuyor */
      uygula({ O: [], pos: pos, h: { w: pos, tur: "yanlis" }, em: emin, AL: benzer, V: [] }, { a: a, b: a, son: 1 }); return true;
    }
    /* biten kelimelerin harf harf farkları (cekirdek.js'in ölçüleriyle) */
    function ayrinti(z, o1, ikinci, ucuncu, p, hiz) {   /* hızlı okuyuşta dinleyici daha çok yanılır: ölçü bir buçuk kat (kat) */
      var Y = z.O.filter(function (w) { return !olc[ad(w)]; }), son = Y[Y.length - 1]; if (!p.son && Y.length && z.V[z.V.length - 1].w <= son) Y.pop();
      /* kelimenin sonuna eklenen hece ("ellezî hum" yerine "ellezîne hum") sonraki kelimenin ilk sesleri duyulmadan ondan ayırt edilemez, "ne hu" önce "hu" sanılır: sonraki kelime belli olunca kelimenin sonuna bir daha bakılır (31.12.2026, kullanıcı bildirdi) */
      var EK = {}, ekn = 0; z.V.forEach(function (v, i) { var s = z.V[i + 1], q = ad(v.w); if (Y.indexOf(v.w) >= 0 || ekb[q] > 2 || z.O.indexOf(v.w) < 0 && !duz[q] || !(s ? s.w > v.w && !s.sic && (s.e > 2 || i + 2 < z.V.length) : p.son)) return; EK[q] = v.w; ekn++; });
      if (!Y.length && !ekn) return Promise.resolve();
      var ay = {}; z.V.forEach(function (v) { ay[S.K[v.w].v] = 1; }); var A = S.AY.filter(function (q) { return ay[q.v]; }); if (!A.length) return Promise.resolve();
      var k = C.karsilastir(A, [o1]); if (k.uyum < .6) return Promise.resolve(); var M = {}; Y.forEach(function (w) { M[ad(w)] = w; olc[ad(w)] = 1; });
      var YR = {}, H = function (k, g) { return k.hata.filter(function (h) { var q = h.v + "/" + h.i; return (M[q] !== undefined || EK[q] !== undefined && (h.hece || g && h.tur === "harf+")) && h.tur !== "atla" && h.tur !== "fazla" && gorunur(h, us); }); }, dua = A.some(function (q) { return q.dua; }), kat = (hiz ? 1.25 : 1) * (dua ? 1.4 : 1), HAM = { esik: { 1: 0, 2: 0, 3: 0, 4: 0 } }, kok = function (t) { return t.replace(/[+-]$/, ""); };
      Object.keys(EK).forEach(function (q) { YR[q] = EK[q]; ekb[q] = (ekb[q] || 0) + 1; }); Object.keys(M).forEach(function (q) { YR[q] = M[q]; });
      /* duada ölçü biraz gevşektir (dinleyici Kur'an okuyuşuyla yetişti; Nur Penceresi okuyuşlarında bakıldı, 31.12.2026): idgamsız "muhammedin ve" ve "seyyidinâ"nın şeddeli yesi bip çalmaz */
      var dual = function (h) { return dua && h.tur === "harf" && (h.du.charAt(0) === "ن" && /^([ويملر])\1/.test(h.ol) || h.ol.charAt(0) === "ي" && h.du.charAt(0) === "ج"); };
      var esk = function (h) { return dual(h) ? 0 : mana(h) || (us === "t" && !o.ts && !say[h.v + "/" + h.i] ? tecvid(h) : 0); };
      var AD = ayikla(A, H(C.karsilastir(A, [o1], HAM))).filter(function (h) { return esk(h) && h.f >= esk(h) * kat && !(h.y === 0 && h.ol.charAt(0) === "ء" && vasil(A, h)); }), kal = function (o) { if (!AD.length) return; var L = ayikla(A, H(C.karsilastir(A, [o], HAM), 1)); AD = AD.filter(function (h) { return h.hece && ekli(A, o, h) >= 0 || L.some(function (g) { return g.v === h.v && g.i === h.i && kok(g.tur) === kok(h.tur) && g.f >= esk(h) * kat; }); }); };
      /* hizalama eklenen heceyi sonraki kelimenin yanlışı saydıysa ("ellezîne en'amte"de "ne" ile "e" karışır) burada bulunur */
      Object.keys(EK).forEach(function (q) {
        var t = q.split("/"), h = { v: t[0], i: +t[1], sv: 1, tur: "harf+", ol: "", hece: 1, sonra: 1, f: 20 }; if (AD.some(function (g) { return g.v === h.v && g.i === h.i && g.hece; })) return; var y = ekli(A, o1, h, 1); if (y < 0) return;
        var D = birim(o1.d), kl = kelimeler(A, h)[0]; h.du = D[y].h; h.y = Math.max(0, kl.search(/[َُِ][اۥۦ]*$/)); h.t0 = o1.bas + D[y].w * .02 - .4; h.t1 = o1.bas + D[y + 1].s * .02 - .3; AD.push(h);
      });
      /* sonra gösterilecek tecvid hatası: bip çalacak olanla aynı üç dinleyiş ve aynı ölçü, yalnız nefes arasında */
      var tvO = function (h) { return dual(h) || mana(h) ? 0 : tecvid(h); }, TV = us === "t" && o.ts ? ayikla(A, H(C.karsilastir(A, [o1], HAM))).filter(function (h) { return tvO(h) && h.f >= tvO(h) * kat && !(h.y === 0 && h.ol.charAt(0) === "ء" && vasil(A, h)); }) : [];
      var tvEle = function (o) { var L = ayikla(A, H(C.karsilastir(A, [o], HAM))); TV = TV.filter(function (h) { return L.some(function (g) { return g.v === h.v && g.i === h.i && kok(g.tur) === kok(h.tur) && g.f >= tvO(h) * kat; }); }); };
      if (TV.length) SON.push(function () { return ikinci().then(function (o2) { tvEle(o2); return TV.length ? ucuncu().then(tvEle) : null; }).then(function () { var T = {}, X = {}; TV.forEach(function (h) { var q = h.v + "/" + h.i; (T[q] = T[q] || []).push(h); X[q] = KS[q] || null; }); if (TV.length) o.yolla({ sessiz: {}, tecvid: T, ses: X }); }); });
      k.hata = H(k); if (!k.hata.length && !AD.length && !TV.length) return Promise.resolve();
      var ag = {}; ayikla(A, k.hata).forEach(function (h) { if (h.sv === 1) ag[h.v + "/" + h.i] = (ag[h.v + "/" + h.i] || 0) + 1; });
      var KS = {}; k.hata.concat(TV).forEach(function (h) { var q = h.v + "/" + h.i; if (!(q in KS)) KS[q] = kesit({ V: z.V, D: z.D, h: { w: YR[q], tur: "harf" } }, p); });   /* şimdi kesilir: nefes arasına kalan dinleyişte o ses silinmiş olabilir */
      var yaz = function (L0) { var L = H(C.topla({ hata: ayikla(A, L0) })), T = {}; L.forEach(function (h) { var q = h.v + "/" + h.i; (T[q] = T[q] || []).push(h); }); var X = {}; Object.keys(T).forEach(function (q) { X[q] = KS[q] || null; }); if (L.length) o.yolla({ sessiz: T, ses: X }); };
      /* bip çalmayacak farklar (uzatma, tecvid) hemen dinlenmez, nefes arasına kalır: takip ikinci dinleyişi beklemesin */
      if (!AD.length && !Object.keys(ag).some(function (q) { return ag[q] > 2; })) { SON.push(function () { return ikinci().then(function (o2) { yaz(H(C.dogrula(k, A, [o2]))); }); }); return Promise.resolve(); }
      return ikinci().then(function (o2) { kal(o2); return AD.length ? ucuncu().then(function (o3) { kal(o3); return o2; }) : o2; }).then(function (o2) {
        var L0 = H(C.dogrula(k, A, [o2])), F = {}; ayikla(A, L0).forEach(function (h) { if (h.sv === 1) { var q = F[h.v + "/" + h.i] = F[h.v + "/" + h.i] || [0, 0]; q[0]++; q[1] += h.f; } });
        /* kelimenin birçok harfi iki dinleyişte de tutmuyorsa başka bir kelime okunmuştur (180 doğru okuyuşta hiç üç harf birden tutmadığı olmadı) */
        Object.keys(F).forEach(function (q) { var v = z.V.filter(function (v) { return v.w === YR[q]; })[0]; if (F[q][0] > 2 && F[q][1] >= 40 && v && v.e < S.K[v.w].n * .65 && (!z.h || YR[q] < z.h.w)) z.h = { w: YR[q], tur: "yanlis" }; });
        AD.forEach(function (h) { var w = YR[h.v + "/" + h.i]; if (!z.h || w < z.h.w) z.h = { w: w, tur: "harf", h: h, H: [h] }; else if (w === z.h.w && z.h.H) z.h.H.push(h); });
        yaz(L0);
      });
    }
    /* atlanan yerin cinsi: "kelime" (n kelime), "son" (ayetin sonu), "ayet" (n ayet), "gecis": uzağa ya da başka ayetin ortasına geçilmiş */
    function atlanan(h) {
      var n = 0, A = {}, i, y = h.son + 1, k; for (i = h.w; i <= h.son; i++) if (S.K[i].n && !S.K[i].ps) { n++; A[S.K[i].v] = 1; } while (y < S.K.length && (S.K[y].ps || !S.K[y].n)) y++; k = S.K[y]; A = Object.keys(A).length;
      var bs = k && k.ab; if (k && !bs && k.i < 3 && A > 1 && k.v !== S.K[h.w].v) { bs = true; A--; }   /* ayetin ilk bir iki kelimesi seçilememiş olabilir: yine ayetin başıdır */
      if (!k || k.v === S.K[h.w].v) return { cins: "kelime", n: n }; if (bs && S.K[h.w].ab) return A < 3 ? { cins: "ayet", n: A } : { cins: "gecis", n: n }; if (n < 4) return { cins: "kelime", n: n }; return bs && A === 1 ? { cins: "son", n: n } : { cins: "gecis", n: n };
    }
    /* geçiş aranacak sesler: son iyi kelimelerden duyulanın sonuna. t: yanlışın başladığı an */
    var bekle = null;
    function duyulan(z, p) {
      var D = (kal.length && z.D !== kal ? kal : []).concat(z.D || []); return D.length ? { D: D, a: p.a, y: p.a != null && n - p.b > 3200 ? x.slice(p.a - off, n - off) : null } : null;
    }
    function geciste(D, w, kesin) {
      var V = oturt(D), i, o = null, b = null, t = 0, R = [], K = S.K[w], g; V = V ? V.V : [];
      for (i = V.length - 1; i >= 0; i--) { var v = V[i], k = S.K[v.w]; if (v.w >= w || v.d0 == null || k.ps || v.w < w - 6 || v.c - v.k * .85 > k.n * .4 || v.e < k.n * .4) continue; if (!o) o = b = v; else if (v.w >= o.w - 2 && v.w < b.w && v.d0 < b.d0) b = v; else break; }
      if (o) { t = o.d1 + 1 - b.d0; D = D.slice(b.d0); } if (kesin && D.length - t < 9) return null; for (i = K.b; i < Math.min(S.R.length, K.b + 60); i++) R.push(S.R[i]);
      /* düzeltmek için bir iki kelime geri dönmüş olabilir: son kelimelerden birinin başından da tutuyorsa geçiş değildir */
      if (kesin) { var P = D.slice(t), j; for (i = w - 1, j = 0; i >= 0 && j < 14; i--) if (S.K[i].n) { j++; var Q = S.R.slice(S.K[i].b, S.K[i].b + P.length + 6), y0 = [0], q; for (q = 1; q <= Q.length; q++) y0[q] = y0[q - 1] + .85; P.forEach(function (d) { var y = [y0[0] + .9]; for (q = 1; q <= Q.length; q++) y[q] = Math.min(y0[q - 1] + bedel(Q[q - 1], d), y0[q] + .9, y[q - 1] + .85); y0 = y; }); if (Math.min.apply(null, y0) <= P.length * .4) return null; } }
      g = gecis(D, t, R, K.v, K.i, kesin); if (!g && D.length - t > 15) g = gecis(D.slice(t + 5), 0, R, K.v, K.i, kesin);
      if (g && kesin) for (i = 0; i < w; i++) if (g.ay[S.K[i].v]) return null;   /* geriye dönmüş: yanlış değildir */ return g;
    }
    /* okunan bulunduğu yere uymuyor ama bütün Kur'an'da başka bir yere iyi uyuyor: takip yerini kaybetmeden geçiş haber verilir */
    function kacti(z, D, p) {
      if (pos < 0 || o.ev || !TUM.tam || serbest && !p.son && D.length < 14) return null; var w = z ? z.pos : pos; while (w < S.K.length && (S.K[w].ps || !S.K[w].n)) w++; if (w >= S.K.length) return null;
      var g = geciste(kal.concat(D), w, true); return g ? { O: z ? z.O : [], pos: w, h: { w: w, tur: "yanlis", gc: g }, em: z ? z.em : emin, AL: benzer, V: z ? z.V : [], D: D } : null;
    }
    /* geçilen yer ekrandaysa ve hemen ilerideki ayetin başıysa geçiş değil, atlamadır */
    function gecisCinsi(g, w) {
      if (g && g.yer) for (var i = w + 1; i < S.K.length; i++) if (S.K[i].v === g.yer && S.K[i].n && S.K[i].i >= (g.i < 3 ? 0 : g.i)) { if (S.K[i].v === S.K[w].v) break; var c = atlanan({ w: w, son: i - 1 }); if (c.cins !== "gecis") return c; break; }
      return { cins: "gecis", n: 0 };
    }
    function gecti(d, k, h, cn) {
      /* karardan bu yana söylenenler de dinlenir: geçiş ancak iki kelime duyulunca belli olur */
      return (d.y ? o.dinle(d.y, { a: 0, b: d.y.length, bitisik: true }).then(function (o1) { o1.bas = d.a / HZ; var D2 = cevir(o1, n - 1600), ilk = d.D.filter(function (q) { return q.w < d.a; }); return ilk.concat(D2); }, function () { return d.D; }) : Promise.resolve(d.D)).then(function (D) {
        var g = geciste(D, h.w); var c = cn || (g ? gecisCinsi(g, h.w) : { cins: "", n: 0 }); o.yolla({ cins: c.cins, kac: c.n, k: k, yer: g && c.cins === "gecis" ? g.yer : "" });
      });
    }
    function uygula(z, p) {
      /* kelimeyi iki nefeste söylediyse parçaları tek tek tanınmaz (artik): hemen sonrasına geçince atlanmış sayılmaz */
      if (z.h && z.h.tur === "atla" && z.h.w === uc && artik > 1) { var kac = 0; for (var i0 = z.h.w; i0 <= z.h.son; i0++) kac += S.K[i0].n && !S.K[i0].ps ? 1 : 0; if (kac <= Math.ceil(artik / 3)) { for (i0 = z.h.w; i0 <= z.h.son; i0++) z.O.push(i0); z.pos = z.h.son + 1; z.h = null; } else do z.h.w++; while (!S.K[z.h.w].n || S.K[z.h.w].ps); }
      kelSes(z); emin = z.em || emin; benzer = z.AL; var Y = [], h = z.h; if (pos < 0) { basW = z.O.length ? z.O[0] : z.pos; }
      var once = pos; pos = z.pos; if (h && h.tur !== "harf") pos = Math.min(pos, h.w);
      z.O.forEach(function (w) { if (h && w >= h.w) { delete olc[ad(w)]; delete ekb[ad(w)]; return; } for (var q = w; q >= 0 && (q === w || !S.K[q].n && !S.K[q].ps); q--) if (!duz[ad(q)]) { duz[ad(q)] = 1; Y.push(ad(q)); } });
      if (Y.length) { artik = 0; kal = []; serbest = false; bos = 0; if (Object.keys(duz).length > 14) emin = true; }
      atlaBos(); uc = h && h.tur !== "atla" ? pos : Math.max(uc, pos); if (Y.length || once !== pos) o.yolla({ ok: Y, pos: pos < S.K.length ? ad(pos) : "" });
      if (h) {
        var k = ad(h.w); if (h.h && h.h.hece) { delete duz[k]; delete olc[k]; delete ekb[k]; } say[k] = (say[k] || 0) + 1; pos = uc = h.w;
        if (say[k] > 2) { pos = h.w + 1; atlaBos(); uc = pos; serbest = true; a = p.b; basW = pos; if (!duz[k]) duz[k] = 1; o.yolla({ gec: k, pos: pos < S.K.length ? ad(pos) : "" }); return; }
        var ks = kesit(z, p), cn = h.tur === "atla" ? atlanan(h) : h.gc ? gecisCinsi(h.gc, h.w) : null, dy = h.gc || cn && cn.cins !== "gecis" || h.tur === "harf" || o.ev || !TUM.tam ? null : duyulan(z, p); artik = 0; kal = []; kapat(); if (dy) bekle = gecti(dy, k, h, cn); o.yolla({ yanlis: { cins: cn ? cn.cins : "", yer: h.gc && cn.cins === "gecis" ? h.gc.yer : "", kac: cn ? cn.n : 0, bek: dy ? 1 : 0, ses: ks, k: k, tur: h.tur, n: say[k], son: h.son != null ? ad(h.son) : "", h: h.h || null, H: h.H || null, g: (n - p.b) / HZ } }); return;
      }
      if (p.son) { a = p.b; basW = pos; var sn = z.V[z.V.length - 1]; if (z.O.indexOf(sn.w) < 0) artik += sn.m; if (!Y.length) { kal = kal.concat(z.D || []); bilinmez(); } return; }
      /* pencere: son iki iyi kelimenin başından */
      var V = z.V, i = V.length - 1, t = 0; while (i >= 0 && (V[i].w >= z.pos || z.O.indexOf(V[i].w) < 0)) i--; if (i >= 0) i = Math.max(0, i - 1);
      if (i > 0 && V[i].t0 && z.O.indexOf(V[i].w) >= 0 && V[i].t0 - 800 > a) { a = V[i].t0 - 800; basW = V[i].w; }
    }
    this.ekle = ekle; this.bit = bit; this.ayetler = ayetler; this.kapat = kapat; this.ac = ac; this.sus = function (s) { o.sus = s; }; this.yer = function (e, b) { o.ek = e; ilk = o.bas = b || ""; }; this.durum = function () { return { pos: pos, n: n, a: a, is: is }; }; this.calis = bak; this.basi = function () { serbest = false; }; this.oda = function (v) { if (v) { dip = v[0]; tepe = v[1]; } return [dip, tepe]; };
  }
  if (typeof module !== "undefined" && module.exports) { module.exports = { Ezber: Ezber, tumEkle: tumEkle, gecis: gecis, TUM: TUM, birim: birim }; return; }

  /* ---------- işçi ---------- */
  var otr = null, EZ = null, ON = [], onN = 0;   /* ON: hazırlanırken gelen ses (en çok 10 sn); kişi beklemeden okumaya başlarsa başı kaybolmasın */
  function al(ad, boy, bas, pay) {   /* isci.js ile aynı depo: dinleyici bir kez iner */
    var kap = G.caches ? caches.open("hp-okuyus").catch(function () { return null; }) : Promise.resolve(null);
    return kap.then(function (c) { return (c ? c.match(ad) : Promise.resolve()).then(function (y) {
      if (y) return y.arrayBuffer();
      return fetch(ad).then(function (r) {
        if (!r.ok) throw new Error("inmedi"); if (!r.body) return r.arrayBuffer(); var o = r.body.getReader(), P = [], n = 0;
        return (function d() { return o.read().then(function (z) { if (z.done) return new Blob(P).arrayBuffer(); P.push(z.value); n += z.value.length; postMessage({ in: bas + pay * Math.min(1, n / boy) }); return d(); }); })();
      }).then(function (b) { return (c ? c.put(ad, new Response(b.slice(0))).catch(function () {}) : Promise.resolve()).then(function () { return b; }); });
    }); });
  }
  function hazirla() {
    if (otr) return otr; var w = G.ort.env.wasm; w.numThreads = 1; w.wasmPaths = new URL("./", G.location.href).href;
    otr = al("ort-wasm-simd-threaded.wasm?v=1", 14848852, 0, .4).then(function (b) { w.wasmBinary = b; return al("dinleyici.onnx?v=2", 23173931, .4, .6); }).then(function (b) { return G.ort.InferenceSession.create(new Uint8Array(b), { executionProviders: ["wasm"] }); });
    otr.catch(function () { otr = null; }); return otr;
  }
  var sirada = Promise.resolve();   /* Ezber modunda biten turun son dinleyişi yeni turunkiyle aynı ana gelebilir: model aynı anda tek iş yapar */
  function kos(s, y, p) { var f = function () { return kos1(s, y, p); }, r = sirada.then(f, f); sirada = r.catch(function () {}); return r; }
  function kos1(s, y, p) { var m = C.mel(C.hazirla(y, p)); return s.run({ mel: new G.ort.Tensor("float32", m.v, [1, 80, m.n]), riwaya: new G.ort.Tensor("int64", BigInt64Array.from([BigInt(0)]), [1]) }).then(function (r) { var o = r.logprobs; return { d: C.coz(o.data, o.dims[1]), lp: o.data, T: o.dims[1], bas: 0, bitisik: p.bitisik, e: C.duzey(y, p) }; }); }
  /* mikrofonun hızından 16 kHz'e (seskayit-mp3.js: kVer ile aynı süzgeç) */
  var SZ = new Float32Array(63), kx = new Float32Array(32768), kd = 31, kp = 31;
  (function () { for (var i = 0, t = 0; i < 63; i++) { var q = i - 31; SZ[i] = (q ? Math.sin(Math.PI * .3 * q) / (Math.PI * q) : .3) * (.54 + .46 * Math.cos(Math.PI * q / 31.5)); t += SZ[i]; } for (i = 0; i < 63; i++) SZ[i] /= t; })();
  function indir(v, hz) {
    kx.set(v, kd); kd += v.length; var r = hz / 16000, o = new Float32Array(Math.max(0, Math.ceil((kd - 32 - kp) / r))), k = 0, j;
    for (; kp + 32 < kd && k < o.length; kp += r) { var i = Math.floor(kp), f = kp - i, a = 0, b = 0; for (j = 0; j < 63; j++) a += SZ[j] * kx[i + j - 31]; if (f > .001) { for (j = 0; j < 63; j++) b += SZ[j] * kx[i + j - 30]; a += (b - a) * f; } o[k++] = a; }
    var at = Math.floor(kp) - 31; kx.copyWithin(0, at, kd); kd -= at; kp -= at; return o.subarray(0, k);
  }
  /* bütün Kur'an'ın sesleri, başka yere geçişi bulmak için: dinleyici hazır olduktan sonra cüz cüz, araya okuyanın sesi girebilsin */
  var tumu = 0;
  function tumIndir(no) { if (no > 30) return; fetch(("0" + no).slice(-2) + ".json?v=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { TMP.push(j); if (no === 30) return TMP.forEach(function (j, i) { setTimeout(function () { tumEkle(j); if (i === 29) { TUM.tam = true; TMP = []; } }, i * 150); }); tumIndir(no + 1); }).catch(function () { tumu = 0; TMP = []; }); }
  var TMP = [];
  function yeni(q) {   /* yerli: okunacak yer belli (Ezber modu). Eski takipten yalnız sonda kalan sessiz farklar geçer */
    var zmn = 0, z = new Ezber({ sonra: function (f) { clearTimeout(zmn); zmn = setTimeout(f, 12); }, sus: q.sus, ev: q.ev, us: q.us, ts: q.ts, bas: q.bas, ek: q.ek, yerli: q.yerli, yolla: function (m) { if (EZ === z || m.sessiz) postMessage(m); }, dinle: function (y, p) { return hazirla().then(function (s) { return kos(s, y, p); }); },
        agir: function (y, p, g) { return hazirla().then(function (s) { var z = C.agir(y, g); return kos(s, z, { a: 0, b: z.length, bitisik: p.bitisik }); }); } });
    return z;
  }
  G.onmessage = function (e) {
    var d = e.data;
    if (d.kur) {
      EZ = yeni(d.kur); EZ.kapat(); hazirla().then(function (s) { var y = new Float32Array(32000); return kos(s, y, { a: 0, b: y.length }); }).then(function () { postMessage({ hazir: 1 }); if (!d.kur.ev && !tumu) { tumu = 1; tumIndir(1); } }, function (h) { postMessage({ hata: "yuk", ne: String(h && h.message || h) }); });
    }
    if (d.kapi) { d.kapi.onmessage = function (v) { var y = indir(v.data, d.hz); if (!EZ) return; if (ON) { ON.push(y.slice()); onN += y.length; while (onN > 160000) onN -= ON.shift().length; } else EZ.ekle(y); }; }
    if (!EZ) return; if (d.tur) { var od = EZ.oda(); ON = null; d.tur.yerli = 1; EZ = yeni(d.tur); EZ.oda(od); EZ.kapat(); }   /* ON: hocanın sesi okuyuş sanılmasın */ if (d.ek) EZ.yer(d.ek, d.bas); if (d.ayc) { EZ.ayetler(d.ayc); } if (d.dinle === 1) { EZ.ac(); if (ON) { var L = ON; ON = null; L.forEach(function (y) { EZ.ekle(y); }); } } if (d.dinle === 1 && d.basi) EZ.basi(); if (d.dinle === 0) EZ.kapat(); if (d.sus != null) EZ.sus(d.sus); if (d.bit) EZ.bit(function () { postMessage({ bitti: 1 }); });
  };
})(typeof self !== "undefined" ? self : this);
