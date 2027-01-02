#!/usr/bin/env node
/* Okuyuş kontrolü denemesi (01.01.2027, kullanıcı istedi: "bu tarz hataların tespiti için bir kontrol mekanizması"):
 * oku/okuyus/cekirdek.js değişince yersiz uyarı geri gelmiş mi, doğru uyarı susmuş mu. Birkaç saniye sürer, ses gerekmez; denetim.js her gece çağırır.
 *   node panolar/kod/okuyus-deneme.js [başka-motor.js]
 *   node panolar/kod/okuyus-deneme.js ekle < yazi.txt     "Okuyuş kontrolü işaretleri" yazısındaki işaretleri okuyus-isaret.json'a ekler
 * İki kısım:
 *   1. Yazıdan kurulan okuyuşlar: kusursuz, kelimeyi tekrar, geri dönme, yarıda bırakıp baştan alma (uyarı çıkmamalı); atlama, başka harf, başka hareke, yanlışla biten tekrar (uyarı çıkmalı).
 *   2. Kullanıcının işaretleri (okuyus-isaret.json): "yanlış uyarı" denen yerde o uyarı çıkmamalı, "doğru uyarı" ve "kaçırdı" denende çıkmalı. Dinleyicinin duyduğu ve kararsızlığı işaretten kurulur.
 *      "a": 1 olan satır bilinen açıktır (bugünkü motor da tutturamıyor), sorun sayılmaz; tutturmaya başlayınca haber verilir, işareti kaldırın.
 * Gerçek sesle deneme ayrıdır: proje klasöründe okuyus-kontrolu/deneme/OKU.md */
"use strict";
const fs = require("fs"), path = require("path"), O = path.join(__dirname, "../oku/okuyus"), DOSYA = path.join(__dirname, "okuyus-isaret.json");
const E = {}; for (let i = 1; i < 31; i++) Object.assign(E, JSON.parse(fs.readFileSync(path.join(O, String(i).padStart(2, "0") + ".json"), "utf8")));
const AL = Object.keys(E), W = 43, cevre = v => { const s = v.split(":")[0], i = AL.indexOf(v); return AL.slice(Math.max(0, i - 1), i + 3).filter(x => x.split(":")[0] === s).map(x => ({ v: x, k: E[x].split("|") })); };
const ad = h => h.v + "/" + h.i + " " + h.tur + " " + (h.ol || "") + ">" + (h.du || "");

/* okuyuş kurar. N: nefesler, her biri [[duyulan, olması gereken (aynıysa boş), kararsızlık]] : dinleyici "duyulan"ı işitmiş, ama "kararsızlık" kadar farkla öbürü de olabilirmiş */
function kur(C, N) {
  const H = kur.H = kur.H || (() => { const h = {}; for (let c = 1; c < W; c++) { const lp = new Float32Array(W * 3).fill(-15); lp[0] = lp[W + c] = lp[2 * W] = 0; const r = C.coz(lp, 3); if (r.length) h[r[0][0]] = c; } return h; })(); let bas = 0;
  return N.map(n => {
    const K = [];   /* kare çiftleri: [duyulan ya da "", başka ihtimal ya da "", fark] */
    n.forEach(([du, ol, f]) => {
      if (ol == null) { for (const c of du) K.push([c, null, 0]); return; }
      let a = 0, z = 0; while (a < du.length && a < ol.length && du[a] === ol[a]) a++; while (z < du.length - a && z < ol.length - a && du[du.length - 1 - z] === ol[ol.length - 1 - z]) z++;
      const d = du.slice(a, du.length - z), o = ol.slice(a, ol.length - z), m = Math.max(d.length, o.length, 1); for (const c of du.slice(0, a)) K.push([c, null, 0]); for (let i = 0; i < m; i++) K.push([d[i] || "", o[i] || "", f / m]); for (const c of du.slice(du.length - z)) K.push([c, null, 0]);
    });
    const T = K.length * 3 + 6, lp = new Float32Array(W * T).fill(-60); for (let t = 0; t < T; t++) lp[t * W] = -.01;
    K.forEach(([c, o, f], i) => { const t = (3 + i * 3) * W; if (c) { lp[t] = -60; lp[t + H[c]] = -.01; } if (o) lp[t + H[o]] = -f; else if (o === "") lp[t] = c ? -f : -.01; });
    const p = { d: C.coz(lp, T), lp, T, bas }; bas += T * .02 + .5; return p;
  });
}
function bak(C, v, N) { return C.topla(C.karsilastir(cevre(v), kur(C, N), null)); }

/* ---------- 1. yazıdan kurulan okuyuşlar ---------- */
function kurma(C) {
  let sd = 7; const rnd = n => (sd = sd * 16807 % 2147483647) / 2147483647 * n | 0, S = {}, K = [], ORN = {};
  const V = AL.filter((v, i) => i % 17 === 3 && E[v].split("|").length >= 5 && E[v].split("|").length <= 22 && E[v].split("|").every(Boolean));
  const say = (t, v, iyi, not) => { const s = S[t] = S[t] || { n: 0, kotu: 0 }; s.n++; if (!iyi) { s.kotu++; (ORN[t] = ORN[t] || []).push(v + " " + not); } };
  V.forEach(v => {
    const w = E[v].split("|"), m = w.length, P = (a, b) => w.slice(a, b).map(x => [x]), i = 1 + rnd(m - 3), g = Math.max(0, i - 1 - rnd(2)), yar = w[i].slice(0, Math.max(2, Math.ceil(w[i].length * .5)));
    const temiz = (t, N) => { const H = bak(C, v, N).hata; say(t, v, !H.length, i + ": " + H.map(ad).join(" | ")); }, hatali = (t, N, k, tur) => { const H = bak(C, v, N).hata; say(t, v, H.some(h => Math.abs(h.i - k) <= (tur === "atla" ? 1 : 0) && h.v === v), k + ": " + (H.map(ad).join(" | ") || "uyarı yok")); };
    temiz("kusursuz", [P(0, m)]);
    temiz("kelimeyi tekrar, nefesle", [P(0, i + 1), P(i, m)]); temiz("kelimeyi tekrar, aralıksız", [[...P(0, i + 1), ...P(i, m)]]); temiz("kelimeyi üç kez", [P(0, i + 1), P(i, i + 1), P(i, m)]);
    temiz("geri dönme", [P(0, i + 1), P(g, m)]); temiz("yarım bırakıp baştan", [[...P(0, i), [yar]], P(i, m)]); temiz("nefes alma", [P(0, i + 1), P(i + 1, m)]);
    /* bir hareke değişmiş: düzeltince uyarı yok, düzeltmeden tekrarda ve yanlışla bitende var */
    const y = w.map((x, j) => j).find(j => j >= i && j < m - 1 && /[بتجدرسلفك][َُِ][بتجدرسلفك]/.test(w[j])); if (y == null) return;
    const q = /[بتجدرسلفك]([َُِ])[بتجدرسلفك]/.exec(w[y]).index + 1, yh = w[y].slice(0, q) + (w[y][q] === "ِ" ? "ُ" : "ِ") + w[y].slice(q + 1), Y = [[yh, w[y], 20]], r = w[y][q - 1], ys = w[y].slice(0, q - 1) + (r === "ف" || r === "ب" ? "ج" : "ف") + w[y].slice(q);
    temiz("yanlışını düzeltme", [[...P(0, y), ...Y], P(y, m)]);
    hatali("başka hareke", [[...P(0, y), ...Y, ...P(y + 1, m)]], y); hatali("başka harf", [[...P(0, y), [ys, w[y], 30], ...P(y + 1, m)]], y);
    hatali("yanlışı iki kez", [[...P(0, y), ...Y], [...Y, ...P(y + 1, m)]], y); hatali("doğrudan sonra yanlış", [P(0, y + 1), [...Y, ...P(y + 1, m)]], y);
    if (w[i].length > 5) hatali("kelime atlama", [[...P(0, i), ...P(i + 1, m)]], i, "atla");
  });
  /* düzeltmek için geri dönmüş, ileride benzer bir söz var ("vallâhu yesmeu" ile "innallâhe semî'un"; 58:1, kullanıcı bildirdi, 02.01.2027): daha okunmamış yere geçmiş sayılmamalı, uyarı da çıkmamalı. [ayet, dönülen kelime, okunan son kelimeden sonraki, yeniden okunan kelime sayısı] */
  [["58:1", 11, 14, 2], ["58:1", 11, 14, 3], ["12:62", 6, 12, 2], ["15:24", 1, 5, 2], ["21:100", 1, 4, 2], ["9:88", 8, 11, 3], ["34:9", 10, 15, 3], ["3:180", 6, 11, 3]].forEach(([v, i, j, m]) => [0, 1].forEach(ayri => {
    const w = E[v].split("|"), on = w.slice(Math.max(0, i - 4), j).map(x => [x]), ek = w.slice(i, i + m).map(x => [x]), z = bak(C, v, ayri ? [on, ek] : [[...on, ...ek]]), K = z.kelime.filter(k => k.t0 != null && (k.v !== v || k.i > j || k.i === j && !/وو$|يي$/.test(w[j - 1]))), H = z.hata.filter(h => !h.em && h.tur !== "belirsiz" && h.tur !== "kisa");
    say("geri dönünce ilerideki benzerine geçme", v, !K.length && !H.length, i + ": " + K.map(k => k.v + "/" + k.i).join(" ") + " " + H.map(ad).join(" | "));
  }));
  /* yanlış okunan kelime yeniden okununca: "yunzira" (36:6 "litunzira") doğru sayılmaz, yanlış harf "duyulan" listesinde (dy) olmaz; doğrusunda olur (kullanıcı bildirdi, 02.01.2027) */
  [["لِيُںںںذِرَ", 0], ["يُںںںذِرَ", 0], ["ُںںںذِرَ", 0], ["لِتُںںںذِرَ", 1], ["تُںںںذِرَ", 1]].forEach(([x, iyi]) => { const k = C.karsilastir([{ v: "36:6", k: [E["36:6"].split("|")[0]] }], kur(C, [[[x]]]), { tek: 1 }).kelime[0]; say("yeniden okunan yanlış harf", x, !!k && (k.dy.indexOf(2) >= 0) === !!iyi, k ? k.dy.join() : "kelime yok"); });
  /* zel yerine ze (zel.js puanı, 02.01.2027): puan yüksekse "Zel oku" çıkar, düşükse çıkmaz */
  [["36:11", 3, 1], ["36:11", 1, 0], ["1:7", 3, 1], ["1:7", -2, 0]].forEach(([v, p, hata]) => { const w = E[v].split("|"), P = kur(C, [w.map(x => [x])]); P.forEach(q => { const b = q.d.findIndex(y => y[0] === "ذ"); if (b >= 0) q.d[b][2] = p; }); const H = C.emin(C.tekli(C.karsilastir(cevre(v), P, null), 1.2)).hata; say("zel yerine ze", v + " " + p, hata ? H.length === 1 && H[0].ol[0] === "ذ" && H[0].du[0] === "ز" && H[0].zz && !H[0].em : !H.length, H.map(ad).join(" | ")); });
  /* kalkale harfi sert eşi gibi okununca ("lekad" yerine "lekat") "Te fazla" değil o harfin yanlışı çıkar; duyulan ses harfin yerine de, önüne de, arkasına da düşse (36:7, kullanıcı bildirdi, 02.01.2027) */
  const SERT = { "د": "ت", "ط": "ت", "ق": "ك", "ب": "ف", "ج": "ش" }, SAY = {};
  AL.forEach((v, n) => { if (n % 7) return; const w = E[v].split("|"); w.forEach((x, i) => { const m = /[دطقبج]ڇ/.exec(x); if (!m || i + 1 >= w.length || !w[i + 1] || x.length < 5 || m.index < 2 || /[دطقبجتكفش]/.test(x[m.index - 1] + x[m.index - 2] + (x[m.index + 2] || ""))) return; const son = m.index === x.length - 2 ? 1 : 0, a = m[0][0] + son; if ((SAY[a] = (SAY[a] || 0) + 1) > 6) return;
    [SERT[m[0][0]], SERT[m[0][0]] + m[0][0], SERT[m[0][0]] + "ه"].slice(0, son ? 3 : 2).forEach(e => { const H = bak(C, v, [[...w.slice(Math.max(0, i - 2), i).map(q => [q]), [x.slice(0, m.index) + e + x.slice(m.index + 2)], ...w.slice(i + 1, i + 3).map(q => [q])]]).hata.filter(h => h.i === i && h.v === v);
      say("kalkale harfi sert eşiyle", v, H.some(h => h.tur === "harf" && h.y === m.index) && !H.some(h => h.tur === "harf+" && h.du[0] === e[0]), x + " " + e + ": " + (H.map(h => ad(h) + " y" + h.y).join(" | ") || "uyarı yok")); }); }); });
  /* nefes arası belli olmayan uzun okuyuş: dinlenecek yer hep ilerlemeli. Aynı parçada bekleyip kalıyor, okuyanın sonrası hiç duyulmuyordu (116-117. sayfalar, kullanıcı bildirdi, 02.01.2027); isci.js: siradaki */
  { const is = fs.readFileSync(path.join(O, "isci.js"), "utf8"), i = is.indexOf("function siradaki(c)"), sira = new Function("C", is.slice(i, is.indexOf("\n}\n", i) + 2) + ";return siradaki")(C);
    for (let t = 0; t < 12; t++) { const n = 16000 * 150, x = new Float32Array(n); for (let j = 0, g = .1; j < n; j++) { if (j % 1600 === 0) g = .03 + rnd(100) / 700; x[j] = g * Math.sin(j * .2); }   /* düzeyi inip çıkan, hiç kesilmeyen ses */
      const c = { x, n0: 0, n: 0, son: 0, kes: 0 }; let en = 0, geri = 0; for (c.n = 16000; c.n <= n; c.n += 32000) { for (let q = 0, p; q < 3 && (p = sira(c)); q++) { en = Math.max(en, p.b); if (p.ac) break; c.son = p.b; } geri = Math.max(geri, c.n - en); } say("aralıksız uzun okuyuş", "deneme " + t, geri < 16000 * 8, "en çok " + (geri / 16000).toFixed(1) + " sn geride kaldı"); } }
  /* kelime sonundaki mim cezimsiz, sonraki kelime de mimle başlıyor ("lehumâ meselen", "tâirukümâ meaküm", "-kümâ minnâ"; kullanıcı bildirdi, 02.01.2027): yalnız "Cezimli oku" çıkar, doğru okuyuşta uyarı çıkmaz */
  [["36:13", 1], ["36:19", 1], ["36:18", 8]].forEach(([v, i]) => ["مَاا", "ممَاا", "مُ", "مَ", "ممم"].forEach(m => { const w = E[v].split("|"), H = C.emin(C.tekli(C.karsilastir(cevre(v), kur(C, [[[w.slice(0, i).join("") + w[i].slice(0, -2) + m + w[i + 1].replace(/^م+/, "م") + w.slice(i + 2).join("")]]]), null), 1.2)).hata; say("sonu cezimsiz mim", v + " " + m, m === "ممم" ? !H.length : H.length === 1 && H[0].i === i && H[0].tur === "hareke+" && !H[0].em, H.map(ad).join(" | ") || "uyarı yok"); }));
  /* ilerleyip iki ayet geriye dönen, ilerideki benzer söze geçmiş sayılmaz (36:14 "innâ ileyküm murselûn", 36:16 "innâ ileyküm le-murselûn"; kullanıcı bildirdi, 02.01.2027) */
  [["36:16", 2, 5], ["36:16", 2, 6], ["36:16", 2, 7], ["36:15", 5, 7]].forEach(([v, n, d]) => { const a = E["36:14"].split("|"), b = E["36:15"].split("|"), c = E["36:16"].split("|"), ilk = a.slice(0).join("") + (v === "36:16" ? b.join("") + c.slice(0, n).join("") : b.slice(0, n).join("")), z = C.emin(C.tekli(C.karsilastir(cevre("36:14").concat(cevre("36:17").slice(1)).filter((x, i, A) => A.findIndex(y => y.v === x.v) === i), kur(C, [[[ilk]], [[a.slice(d).join("")]]]), null), 1.2)); say("iki ayet geriye dönme", v + "/" + n + " → 36:14/" + d, !z.hata.some(h => h.sv === 1 && !h.em), z.hata.map(ad).join(" | ")); });
  /* okumaya başlanan kelimenin ilk harfi başka ("tenzîle" yerine "yazîle"; 02.01.2027): uyarı çıkmalı */
  [["36:5", "يَزِۦۦلَ"], ["36:6", "يُںںںذِرَ"], ["36:5", "يَںںںزِۦۦلَ"], ["67:1", "لَبَاارَكَ"]].forEach(([v, x]) => { const w = E[v].split("|"), H = C.emin(C.tekli(C.karsilastir(cevre(v), kur(C, [[[x], ...w.slice(1).map(s => [s])]]), null), 1.2)).hata; say("başlanan kelimenin ilk harfi yanlış", v, H.some(h => h.v === v && h.i === 0 && h.tur === "harf" && !h.em), H.map(ad).join(" | ") || "uyarı yok"); });
  /* tutulan ihfâ, önündeki hareke uzamış gibi duyulmuş ("ââtüm", kullanıcı "yanlış uyarı" dedi, 02.01.2027): uyarı çıkmaz; hareke kısa, nun hiç yoksa çıkar */
  [["36:15", 2, "ءَااتُم", 0], ["36:11", 10, "وَءَجڇرِۦۦ", 0], ["36:15", 2, "ءَتُم", 1], ["36:11", 10, "وَءَجڇرِ", 1]].forEach(([v, i, du, n]) => { const H = bak(C, v, [E[v].split("|").map((x, j) => [j === i ? du : x])]).hata; say("ihfâ uzayan hareke diye duyulunca", v, H.length === n && H.every(h => h.tur === "ihfa"), i + ": " + H.map(ad).join(" | ")); });
  /* kullanıcının 02.01.2027 işaretleri: uzatılacak ötre hiç duyulmamışsa uzatma hatası; "tecidu"nun esresi sıçratma diye duyulmuşsa kesin sayılmaz */
  [["3:133", 0, "وَسَاارِع", h => h.tur === "kisa" && h.sv === 3 && !h.em], ["3:30", 17, "وَبَينَه", h => h.tur === "kisa" && !h.em], ["3:30", 1, "تَجڇدُ", h => h.em === 3]].forEach(([v, i, du, f]) => { const H = C.emin(bak(C, v, [E[v].split("|").map((x, j) => [j === i ? du : x])])).hata; say("hareke yerine uzatma, sıçratma", v, H.length === 1 && f(H[0]), i + ": " + H.map(ad).join(" | ")); });
  /* gizlenen nun sonraki harfe karışmış gibi duyulmuş ("tezzîl", 36:5, kullanıcı bildirdi, 02.01.2027): "nun oku" ya da "şeddesiz oku" denmez, kaidedir */
  ["36:5", "2:23", "4:58", "5:54"].forEach(v => { const w = E[v].split("|"), i = w.findIndex(x => /[َُِ]ں{2,}[تثجدذزسشفك]/.test(x)); if (i < 0) return; const du = w[i].replace(/ں+(.)/, "$1$1");
    [12, 25].forEach(f => { const H = bak(C, v, [[...w.slice(0, i).map(x => [x]), [du, w[i], f], ...w.slice(i + 1).map(x => [x])]]).hata; say("gizlenen nun sonraki harfe karışınca", v, H.every(h => h.i === i && h.tur === "ihfa" && !h.du), i + ": " + H.map(ad).join(" | ")); }); });
  /* şeddeli nun ve mim (gunne; kullanıcı Seri'de tutmadan okuduğu "innemâ"yı bildirdi, 02.01.2027). tk: kısa harekeye göre ne kadar tutulmuş; okuyus.js Seri'de 1,65'ten azını gösterir */
  AL.filter((v, i) => i % 29 === 0).forEach(v => {
    const w = E[v].split("|"), i = w.length < 5 || w.length > 25 || !w.every(Boolean) ? -1 : w.findIndex((x, j) => j && j < w.length - 1 && /[َُِ](نننن|مممم)[َُِ]/.test(x)); if (i < 0) return;
    const g = /نننن|مممم/.exec(w[i])[0], P = (a, b) => w.slice(a, b).map(x => [x]), y = (b, sus_) => { const [x, z] = w[i].split(g), N = [[...P(0, i), [x], ...(sus_ ? [[b, g, 20]] : [[b]]), [z], ...P(i + 1, w.length)]], T = kur(C, N)[0]; return C.topla(C.karsilastir(cevre(v), [T], null)).hata.filter(h => h.v === v && h.i === i && /^(sedde|gunne)$/.test(h.tur)); };
    const uzun = y(g.slice(0, 2), 1); say("hızlı ama tutulan gunne Seri'de susar", v, !uzun.some(h => h.tur === "gunne" && h.tk < 1.65), i + ": " + uzun.map(h => h.tur + " " + h.tk).join());
    const iki = y(g.slice(0, 2)), tek = y(g[0]); if (!iki.some(h => h.tur === "gunne" && h.tk == null)) say("tutulmayan gunne Seri'de söylenir", v, iki.some(h => h.tur === "gunne" && h.tk < 1.65) && tek.some(h => h.tur === "sedde"), i + ": " + iki.concat(tek).map(h => h.tur + " " + h.tk).join());
  });
  /* nefes alıp vasıl hemzesiyle devam ("en-nâs, u'budû"; 2:21, 01.01.2027): uyarı yok; durmadan hemze katılırsa ("en-nâsu u'budû") var */
  AL.filter((v, i) => i % 9 === 0).forEach(v => {
    const w = E[v].split("|"), i = w.length < 4 || w.length > 25 || !w.every(Boolean) ? -1 : w.findIndex((x, j) => j && j < w.length - 2 && /[^َُِ][َُِ]$/.test(x) && /^[^َُِء]{2}/.test(w[j + 1]) && w[j + 1][0] !== w[j + 1][1]); if (i < 0) return;
    const P = (a, b) => w.slice(a, b).map(x => [x]), N = ["ء" + ((/[َُِ]/.exec(w[i + 1]) || "")[0] === "ُ" ? "ُ" : "ِ") + w[i + 1]], b = P(0, i), s = [w[i].slice(0, -1)], z = P(i + 2, w.length), t = (ad_, n, var_) => { const H = bak(C, v, n).hata; say(ad_, v, var_ ? H.length : !H.length, i + ": " + (H.map(ad).join(" | ") || "uyarı yok")); };
    t("nefesten sonra vasıl hemzesi", [[...b, s], [N, ...z]]); t("kısa duruştan sonra vasıl hemzesi", [[...b, s, N, ...z]]); t("durmadan hemze katma", [[...b, [w[i]], N, ...z]], 1);
  });
  /* boğaz harfinden önceki nun gizlenmiş (izhar yerinde ihfâ; Mâide 54, kullanıcı bildirdi, 02.01.2027): tek uyarı, adı izhar; önündeki hareke de başka duyulsa "esreli oku" çıkmaz. Altı harf, tenvin ve sakin nun, kelime içi ve iki kelime arası */
  for (const b of "ءهعحغخ") for (const ic of [0, 1]) {
    let c = 0; for (const v of AL) {
      if (c >= 4) break; const w = E[v].split("|"), m = w.length; if (m < 4 || m > 45 || !w.every(Boolean)) continue;
      const i = w.findIndex((x, j) => ic ? new RegExp("[َُِ]ن" + b + "(?!" + b + ")").test(x) : j < m - 1 && /[َُِ]ن$/.test(x) && w[j + 1][0] === b && w[j + 1][1] !== b); if (i < 0) continue; c++;
      const q = ic ? new RegExp("[َُِ]ن" + b).exec(w[i]).index : w[i].length - 2, N = (h, n) => [[...w.slice(0, i).map(x => [x]), [w[i].slice(0, q) + (h || w[i][q]) + n + w[i].slice(q + 2), w[i], 25], ...w.slice(i + 1).map(x => [x])]], t = (ad_, n) => { const H = bak(C, v, n).hata; say(ad_, v, H.length === 1 && H[0].tur === "izhar" && H[0].i === i, i + ": " + (H.map(ad).join(" | ") || "uyarı yok")); };
      t("izhar yerinde ihfâ", N("", "ںں")); t("izhar yerinde ihfâ, hareke de başka duyulmuş", N(w[i][q] === "َ" ? "ِ" : "َ", "ںں"));
    }
  }
  /* harfin yerine benzeri okunmuş (Mâide 51 "ba'duhüm", "yehdî", kullanıcı bildirdi, 02.01.2027): o harfin adı söylenir, "te fazla" ya da "dad eksik" çıkmaz; yanındaki harf de yutulmuş olsa böyledir. Gerçekten yutulan harf "eksik"tir. Hece iki kez söylenmişse ("ve me-men") kesin yanlış denmez */
  for (const p of ["ضد", "ضت", "ضظ", "ضز", "دت", "دط", "تد", "تط", "طت", "طد", "ظز", "ظذ", "ذز", "زذ", "ثس", "سص", "صس", "حه", "هح", "قك", "كق", "غخ", "خح", "عء"]) {
    let c = 0; for (const v of AL) {
      if (c >= 3) break; const w = E[v].split("|"), m = w.length; if (m < 4 || m > 30 || !w.every(Boolean)) continue;
      const re = new RegExp("[" + "بجرفلنمكسشعه".replace(p[0], "") + "]" + p[0] + "(?=[َُِ])(?!" + p[0] + ")"), i = w.findIndex((x, j) => j && j < m - 1 && x.length > 5 && re.test(x.slice(1, -1))); if (i < 0) continue; c++;
      const q = 1 + re.exec(w[i].slice(1, -1)).index + 1, N = x => [[...w.slice(0, i).map(y => [y]), [x, w[i], 40], ...w.slice(i + 1).map(y => [y])]], yaz = H => i + ": " + (H.map(ad).join(" | ") || "uyarı yok");
      let H = bak(C, v, N(w[i].slice(0, q) + p[1] + w[i].slice(q + 1))).hata; say("benzer harf okunmuş", v, H.every(h => h.tur === "harf" && h.i === i && h.ol[0] === p[0]) && H.length < 2, p + " " + yaz(H));
      H = bak(C, v, N(w[i].slice(0, q - 1) + p[1] + w[i].slice(q + 1))).hata; say("benzer harf okunmuş, yanındaki yutulmuş", v, !H.some(h => h.i === i && (h.tur === "harf+" && h.du[0] === p[1] || h.tur === "harf-" && h.ol[0] === p[0])), p + " " + yaz(H));
      if (!/[عهء]/.test(p[0])) { H = bak(C, v, N(w[i].slice(0, q) + w[i].slice(q + 1))).hata; say("harf yutulmuş", v, H.length === 1 && H[0].tur === "harf-" && H[0].i === i, p[0] + " " + yaz(H)); }
    }
  }
  for (const [i, x] of [[9, "بَعتُع"], [9, "ضَعتُهُم"], [20, "يَتَ"], [20, "يَتِلقُ"]]) { const w = E["5:51"].split("|"), H = bak(C, "5:51", [[...w.slice(0, i).map(y => [y]), [x, w[i], 25], ...w.slice(i + 1).map(y => [y])]]).hata; say("benzer harf okunmuş, yanındaki yutulmuş", "5:51", !H.some(h => h.i === i && (h.tur === "harf+" || h.tur === "harf-" && "ضد".includes(h.ol[0]))), x + ": " + H.map(ad).join(" | ")); }
  { let c = 0; for (const v of AL) { if (c >= 12) break; const w = E[v].split("|"), i = w.length > 30 || !w.every(Boolean) ? -1 : w.findIndex((x, j) => j && j < w.length - 1 && /^[وف]َ?مَي/.test(x)); if (i < 0) continue; c++;
    const H = bak(C, v, [[...w.slice(0, i).map(y => [y]), [w[i].replace("مَ", "مَمَ"), w[i], 25], ...w.slice(i + 1).map(y => [y])]]).hata; say("hece iki kez (\"ve me-men\")", v, H.every(h => h.em), i + ": " + H.map(ad).join(" | ")); } }
  /* uzun okuyuş: on ayet, arada beş altı kez dönülmüş; dönüşler birbirini bozmamalı */
  for (let t = 0; t < 14; t++) {
    const b = rnd(AL.length - 12), L = AL.slice(b, b + 10).filter(v => v.split(":")[0] === AL[b].split(":")[0] && E[v].length < 400), A = L.map(v => ({ v, k: E[v].split("|") })), w = A.flatMap(a => a.k.map(k => [k])), N = [[]]; if (w.length < 30) continue; let yer = [];
    for (let i = 0; i < w.length; i++) { N[N.length - 1].push(w[i]); if (i > 3 && rnd(w.length) < 6) { const g = Math.max(0, i - rnd(3)); yer.push(i); N.push(w.slice(g, i + 1).slice()); } else if (rnd(9) === 0) N.push([]); }
    const H = C.topla(C.karsilastir(A, kur(C, N.filter(n => n.length)), null)).hata; say("uzun okuyuşta dönüşler", L[0], !H.length, yer.join(",") + ": " + H.map(ad).join(" | "));
  }
  return { S, ORN };
}

/* ---------- 2. işaretler ---------- */
const TUR = { hareke: 1, "hareke-": 1, "hareke+": 1, harf: 1, "harf-": 1, "harf+": 1, kisa: 1, uzun: 1, med: 1, sedde: 1, "sedde+": 1, gunne: 1, ihfa: 1, iklab: 1, izhar: 1, idgam: 1, kalkale: 1 };
const HARFLI = /^[ءبتثجحخدذرزسشصضطظعغفقكلمنهوياۦۥَُِڇں۾]*$/;
function oku(t) {   /* "- 67:3/2#1 yanlış uyarı: سَبْعَ · 1 harf- ع>- 9.2 · duyduğu: سسَب · küçük farklar: … · 20261231f" */
  const L = []; t.split("\n").forEach(s => {
    const m = /^- (\d+:\d+)\/(\d+)(?:#\d)? (doğru uyarı|yanlış uyarı|hatayı kaçırdı): (.*)$/.exec(s.trim()); if (!m || !E[m[1]]) return;
    const k = E[m[1]].split("|")[+m[2]], P = m[4].split(" · "), du = (P.find(p => p.startsWith("duyduğu: ")) || "").slice(9), b = k && P.map(p => /^\d ([a-z]+[+-]?) (\S*?)>(\S*) (-?[\d.]+)$/.exec(p)).find(Boolean), sil = x => x === "-" ? "" : x;
    const c = { "doğru uyarı": "d", "yanlış uyarı": "y", "hatayı kaçırdı": "k" }[m[3]]; if (!k || !du) return;
    if (c === "k") { const q = P.find(p => p.startsWith("küçük farklar: ")); const F = q ? q.slice(15).split(", ").map(x => /^([a-z]+[+-]?) (\S*?)>(\S*) (-?[\d.]+)$/.exec(x)).filter(x => x && TUR[x[1]] && +x[4] > 0) : []; if (F.length) L.push({ v: m[1], i: +m[2], c, du, f: F.map(x => [x[1], x[2], x[3], +x[4]]) }); return; }
    if (b && TUR[b[1]] && HARFLI.test(sil(b[2]) + sil(b[3]))) L.push({ v: m[1], i: +m[2], c, du, f: [[b[1], sil(b[2]), sil(b[3]), +b[4]]] });
  }); return L;
}
/* kelimede duyulan, olması gereken ve aradaki fark: ol kelimede bir kez geçiyorsa yerine du konur */
function parcalar(x) {
  const k = E[x.v].split("|")[x.i]; let P = [[k]];
  for (const [tur, ol, du, f] of x.f) {
    const j = P.findIndex(p => p[1] == null && (ol ? p[0].includes(ol) : true)); if (j < 0) return null; const s = P[j][0], Y = []; let a = 0;
    if (ol) { for (let n = s.indexOf(ol); n >= 0; n = s.indexOf(ol, n + 1)) Y.push(n); } else for (let n = 1; n <= s.length; n++) Y.push(n);
    /* birden çok yer varsa dinleyicinin duyduğuna en çok uyan seçilir */
    const uy = n => { const t = s.slice(0, n) + (/\+$/.test(tur) && ol === "" ? "" : du) + s.slice(n + ol.length); let u = 0; for (let b = 0; b < Math.min(t.length, x.du.length); b++) u += (t[b] === x.du[b]) + (t[t.length - 1 - b] === x.du[x.du.length - 1 - b]); return u; };
    a = Y.reduce((e, n) => uy(n) >= uy(e) ? n : e, Y[0]); P.splice(j, 1, ...[[s.slice(0, a)], [du, ol, f], [s.slice(a + ol.length)]].filter(p => p[0] || p[1] != null));
  }
  return P;
}
function isaretBak(C, x) {
  const w = E[x.v].split("|"), P = parcalar(x); if (!P) return null; const n = [...w.slice(0, x.i).map(y => [y]), ...P, ...w.slice(x.i + 1).map(y => [y])].filter(p => p[0] || p[1]);
  const H = bak(C, x.v, [n]).hata.filter(h => h.v === x.v && h.i === x.i), ayni = H.some(h => x.f.some(f => f[0].replace(/[+-]$/, "") === h.tur.replace(/[+-]$/, ""))); return { iyi: x.c === "y" ? !ayni : x.c === "k" ? H.length > 0 : ayni, H };
}

function dene(C) {
  const R = [], NOT = [], k = kurma(C), IZ = { };
  for (const t in k.S) { const s = k.S[t]; NOT.push(t + ": " + s.n + " denemede " + s.kotu + " hata"); if (s.kotu > (ESIK[t] || 0)) R.push("okuyuş denemesi “" + t + "”: " + s.kotu + " hata (en çok " + (ESIK[t] || 0) + "). Örnek: " + k.ORN[t].slice(0, 3).join(" ; ")); }
  const L = JSON.parse(fs.readFileSync(DOSYA, "utf8")); let acik = 0, iyi = 0; L.forEach(x => { const r = isaretBak(C, x), a = x.v + "/" + x.i + " " + x.f.map(f => f[0] + " " + f[1] + ">" + f[2]).join(", "); if (r && r.iyi) { iyi++; if (x.a) NOT.push("artık tutuyor, \"a\" kaldırılabilir: " + a); } else if (x.a) acik++; else R.push("işaretlenmiş " + (x.c === "y" ? "yersiz uyarı geri gelmiş: " : "doğru uyarı susmuş: ") + a); });
  /* kesin olmayan uyarı susar (cekirdek.js: emin, 02.01.2027). Ölçü gevşer ya da sertleşirse haber verilir */
  if (C.emin) { const G = { d: [0, 0], y: [0, 0] }; L.filter(x => x.c !== "k").forEach(x => { const g = C.emin({ hata: x.f.map(f => ({ tur: f[0], ol: f[1] || "", du: f[2] || "", f: f[3] })) }).hata.some(h => !h.em), q = G[x.c]; q[1]++; if (g) q[0]++; });
    NOT.push("doğru uyarılardan okurken görünen: " + G.d.join(" / ") + ", yersizlerden: " + G.y.join(" / ")); if (G.d[0] < G.d[1] * .9) R.push("kullanıcının doğru dediği uyarıların çoğu susuyor: " + G.d.join(" / ")); if (G.y[0] > G.y[1] * .5) R.push("kullanıcının yersiz dediği uyarıların çoğu yine çıkıyor: " + G.y.join(" / ")); }
  NOT.push("işaret: " + L.length + ", tutan " + iyi + ", bilinen açık " + acik); return { R, NOT, ORN: k.ORN };
}
/* bilinen sınır: birbirine çok benzeyen ayetler (109:3 ile 5, 26:132) ve ayetin ilk kelimesinden hemen sonraki kelimenin atlanması. Sayı büyürse sorun yazılır; motor iyileşince küçültün */
const ESIK = { "nefesten sonra vasıl hemzesi": 2, "kısa duruştan sonra vasıl hemzesi": 5, "durmadan hemze katma": 3, "kelimeyi üç kez": 2, "geri dönme": 1, "yarım bırakıp baştan": 1, "kelime atlama": 11, "uzun okuyuşta dönüşler": 1 };
module.exports = { dene, E, kur, bak, ad, isaretBak };
if (require.main === module) {
  const a = process.argv[2], C = require(a && /\.js$/.test(a) ? path.resolve(a) : path.join(O, "cekirdek.js"));
  if (a === "ekle") {
    const L = fs.existsSync(DOSYA) ? JSON.parse(fs.readFileSync(DOSYA, "utf8")) : [], an = x => [x.v, x.i, x.c, JSON.stringify(x.f.map(f => f.slice(0, 3)))].join(), V = new Set(L.map(an)); let n = 0, ac = 0;
    oku(fs.readFileSync(0, "utf8")).forEach(x => { if (V.has(an(x))) return; V.add(an(x)); const r = isaretBak(C, x); if (!r || !r.iyi) { x.a = 1; ac++; } L.push(x); n++; });
    fs.writeFileSync(DOSYA, "[\n" + L.map(x => JSON.stringify(x)).join(",\n") + "\n]\n"); console.log(n + " işaret eklendi, toplam " + L.length + ". Motorun henüz tutturamadığı: " + ac);
  } else { const r = dene(C); r.NOT.forEach(x => console.log(x)); if (process.argv.includes("--ornek")) for (const t in r.ORN) console.log("##", t, "\n  " + r.ORN[t].slice(0, 40).join("\n  ")); r.R.forEach(x => console.log("SORUN", x)); console.log(r.R.length ? "SONUÇ: " + r.R.length + " sorun" : "SONUÇ: TEMİZ"); process.exitCode = r.R.length ? 1 : 0; }
}
