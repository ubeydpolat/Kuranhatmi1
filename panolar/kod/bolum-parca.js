/* Kitapların içindekiler listesinde bulunmayan parçaları (kullanıcı istedi, 01.01.2027): lâhikalardaki mektuplar, öbür kitaplardaki "İ'lem"ler
 * ve *** ile ayrılan yerler. Bölüm penceresinin sıralarında ilk sözleriyle çıkar. Kitap metni değişmez; yalnız oku/parca/<kod>.json yazılır:
 *   [[sayfa, paragraf, "ilk sözler", tür]]   tür: 0 mektup ya da *** ile ayrılan parça, 1 İ'lem, 2 içindeki madde (Evvelâ, İkinci Mes'ele...)
 * Osmanlıca nüshada parçalar aynı sıradadır; adı Latince nüshadan alınır. Metin değişince yeniden çalıştırılır, sonra bolum-liste.js:
 *   node panolar/kod/bolum-parca.js && node panolar/kod/bolum-liste.js */
"use strict";
const fs = require("fs"), path = require("path"), VERI = path.resolve(__dirname, "../risale-oku/veri"), CIK = path.resolve(__dirname, "../oku/parca");
const YIL = /(?:^|\n)\s*\*\s*\*\s*\*\s*$/, LAT = /[a-zçğıöşüâîû]/;
const SIRA = "Evvel[aâ]|S[aâ]niyen|S[aâ]lisen|R[aâ]bian|H[aâ]misen|S[aâ]disen|S[aâ]bian|S[aâ]minen".split("|"), SIRAOS = ["أوّلا", "ثانيً?ا", "ثالثً?ا", "رابعً?ا", "خامسً?ا", "سادسً?ا", "سابعً?ا", "ثامنً?ا"];
const NO = "Birinci İkinci Üçüncü Dördüncü Beşinci Altıncı Yedinci Sekizinci Dokuzuncu Onuncu".split(" "), NOOS = ["برنجى", "ايكنجى", "اوچنجى", "دردنجى", "بشنجى", "آلتنجى", "يدنجى", "سكزنجى", "طوقوزنجى", "اوننجى"];
const TUR = ["Mes'ele", "Nokta", "Nükte", "Hakikat", "Sual", "Esas", "İşaret", "Sebeb", "Vecih"], TUROS = ["مسئله", "نقطه", "نكته", "حقيقت", "سؤال", "أساس", "إشارت", "سبب", "وجه"];
/* maddenin kimliği iki harfte de aynı çıkar: "s0" = Evvelâ, "1/0" = İkinci Mes'ele */
function madde(t, os) {
  t = t.replace(/^[\s(\["“«]+/, ""); let i = (os ? SIRAOS : SIRA).findIndex(x => new RegExp("^" + x + "(?![a-zçğıöşü])").test(t)); if (i > -1) return "s" + i;
  i = (os ? NOOS : NO).findIndex(x => t.startsWith(x + " ")); if (i < 0) return "";
  const g = t.slice((os ? NOOS : NO)[i].length + 1), j = (os ? TUROS : TUR).findIndex(x => g.startsWith(x)); return j < 0 ? "" : i + "/" + j;
}
const ilem = (t, os) => (os ? /^[^\p{L}]*[اإ]ِ?عْ?لَ?مْ?/u : /^\W*İ'lem/).test(t);
function parcala(j, os) {   /* kitap → [{ P: [{ s, ix, t }], M: [maddeler], I: [İ'lem'ler] }] */
  const U = [[]]; j.sayfalar.forEach(s => (s.m || []).forEach((p, ix) => { p = String(p); const t = p.replace(YIL, "").trim(); if (t) U[U.length - 1].push({ s: s.s, ix, t }); if (YIL.test(p)) U.push([]); }));
  return U.filter(u => u.length).map(P => ({ P, n: P.reduce((n, x) => n + x.t.length, 0), I: P.filter(x => ilem(x.t, os)), M: P.map(x => ({ x, k: madde(x.t, os) })).filter(y => y.k) }));
}
const temiz = t => t.replace(/\((?:Haşiye|H\.)[^)]*\)\s*:?[^\u2063]*\u2063HBTS\u2063/g, " ").replace(/[\uE000-\uF8FF]+/g, "").replace(/[\u2063].*?[\u2063]/g, "").replace(/\((?:Haşiye|H\.)[^)]*\)\s*:?/g, "").replace(/\s+/g, " ").replace(/ ([:,])/g, "$1").trim();
const arapsiz = t => t.replace(/[«"“]?[\u0600-\u06FF\uFB50-\uFEFC][\u0600-\u06FF\uFB50-\uFEFC\s\d.,:;()«»"]*/g, " ").replace(/\s+/g, " ").trim();
function kes(t, n) { t = t.replace(/^[\s:.,;=\-–—"“”«»'()\[\]!?…]+/, ""); if (t.length > n) t = t.slice(0, n + 1).replace(/\s+\S*$/, "") + "…"; if (!/[(\[]/.test(t)) t = t.replace(/[)\]]+(…?)$/, "$1"); return t.replace(/[\s,;:.\-–—("“\[]+(…?)$/, "$1").replace(/^./, c => c.toLocaleUpperCase("tr")); }
const HITAP = /^[^.:;?]{0,110}?(kardeş|üstad|efendi|dost|ağabey|hazret|evlâd|oğlum|eyyühe|arkadaş|zât|kumandan|hocam)[^.:;?!]{0,60}!\s*/i;
const buyuk = t => { const h = t.replace(/[^\p{L}]/gu, ""); return h.length > 3 && !LAT.test(h); };
/* mektubun adı: varsa başlığı ya da yazanın adı, sonra (hitap, besmele ve selâm geçilerek) ilk sözleri */
function ad(u) {
  let yazan = "", soz = ""; const P = u.P.slice(0, 9).map(x => arapsiz(temiz(x.t))).filter(t => /\p{L}{2}/u.test(t));
  for (let i = 0; i < P.length && !soz; i++) {
    let t = P[i], m;
    if (!yazan && (m = /^[(\[]?([^()\[\]]{2,60}?)['’](?:n?[ıiuü]n)\s(?:[^()]{0,60}\s)?(?:fıkra|mektub)[^()]{0,60}[)\]]?[.:]?$/.exec(t))) { yazan = m[1].replace(/^.*\b(?:merhum|talebesi|kardeşimiz)\s+/, "").replace(/^(?:Keza|Şu fıkra)\s+/, ""); continue; }
    if (/^[ÂA]m[îi]n\W*$/i.test(t)) continue;
    if (!yazan && i + 1 < P.length && (m = /^\((?:Keza |Şu fıkra )?([^()]{3,26}?)['’]?[nd]?[ıiuü]n(?:d[ıiuü]r)?\)$/.exec(t))) { yazan = m[1]; continue; }
    if (buyuk(t) && t.length < 110 || i === 0 && t.length < 46 && !/[.!:,]$/.test(t) && P.length > 1) return kes(t, buyuk(t) ? 36 : 46);
    if (/^[(\[].*[)\]]\.?$/.test(t) && i + 1 < P.length) continue;
    t = t.replace(HITAP, ""); t = t.replace(HITAP, "").replace(/^(Evvel[aâ]|Elcevab)\s*:\s*/, ""); if (t.replace(/[^\p{L}]/gu, "").length > 11) soz = t;
  }
  if (!kes(soz, 46)) soz = P[0] && kes(P[0], 46) ? P[0] : temiz(u.P[0].t) || "Haşiye: " + u.P[0].t.replace(/^\(Haşiye\)\s*:?\s*/, "").replace(/[\uE000-\uF8FF]|\u2063(HBTS)?/g, "");   /* yalnız Arapça olan parça kendi sözüyle */
  return yazan && yazan.length < 26 ? yazan + " · " + kes(soz, 34) : kes(soz, 46);
}
function ilemAd(x, P) { let t = arapsiz(temiz(x.t)).replace(/^\W*İ'lem\s*((Eyyüh|ey )[^!:.]{0,60}!)?\s*[!:.,]*\s*/i, ""); if (t.length < 12) { const y = P[P.indexOf(x) + 1]; if (y) t = (t + " " + arapsiz(temiz(y.t))).trim(); } return "İ'lem · " + kes(t, 38); }
/* iki nüshanın parçaları aynı sayıda değilse (Sözler) uzunluklarına göre eşlenir */
function esle(A, B) {
  if (A.length === B.length) return B.map((_, i) => i);
  const n = A.length, m = B.length, D = [...Array(n + 1)].map(() => Array(m + 1).fill(1e9)), G = [...Array(n + 1)].map(() => Array(m + 1)); D[0][0] = 0;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) [[1, 1], [1, 0], [0, 1]].forEach(([a, b]) => { if (i < a || j < b) return; const c = D[i - a][j - b] + (a && b ? Math.abs(Math.log(A[i - 1].n / B[j - 1].n)) : 1.2); if (c < D[i][j]) { D[i][j] = c; G[i][j] = [a, b]; } });
  const R = Array(m).fill(-1); for (let i = n, j = m; i || j;) { const [a, b] = G[i][j]; if (a && b) R[j - 1] = i - 1; i -= a; j -= b; } return R;
}
function hesap(k) {
  const oku = y => JSON.parse(fs.readFileSync(path.join(VERI, y + ".json"), "utf8")), A = parcala(oku(k), false);
  const LA = A.map(u => ({ ad: ad(u), I: u.I.map(x => ilemAd(x, u.P)), M: u.M.map(y => { let t = arapsiz(temiz(y.x.t)); const s = u.P[u.P.indexOf(y.x) + 1]; if (t.length < 26 && s) t = t.replace(/[\s:.]*$/, ": ") + arapsiz(temiz(s.t)); return kes(t, 46); }) }));
  const cik = (U, E) => { const R = []; U.forEach((u, i) => { if (!i && /^(Risale-i Nur )?Külliyatından$/.test((LA[E[0]] || {}).ad)) return; const l = LA[E[i]], a = l && A[E[i]], koy = (x, t, tur) => R.push([x.s, x.ix, t, tur]); if (!l) return; if (A[E[i]].n < 12) return; koy(u.P[0], l.ad, 0); if (/^(fihrist|içindekiler)$/i.test(l.ad.toLocaleLowerCase("tr"))) return;
    if (a.I.length === u.I.length) u.I.forEach((x, n) => koy(x, l.I[n], 1));
    if (a.M.map(y => y.k).join() === u.M.map(y => y.k).join()) u.M.forEach((y, n) => koy(y.x, l.M[n], 2)); }); return R; };
  const B = parcala(oku("os" + k), true); return { [k]: cik(A, A.map((_, i) => i)), ["os" + k]: cik(B, esle(A, B)) };
}
const yaz = L => "[" + L.map(x => JSON.stringify(x)).join(",\n") + "]\n", kodlar = () => fs.readdirSync(VERI).filter(f => /^os[a-z]+\.json$/.test(f)).map(f => f.slice(2, -5));
function guncel() { try { return kodlar().every(k => { const r = hesap(k); return Object.keys(r).every(y => fs.readFileSync(path.join(CIK, y + ".json"), "utf8") === yaz(r[y])); }); } catch (e) { return false; } }
module.exports = { guncel, temiz, arapsiz, kes, HITAP, buyuk };
if (require.main === module) { fs.mkdirSync(CIK, { recursive: true }); kodlar().forEach(k => { const r = hesap(k); Object.keys(r).forEach(y => { fs.writeFileSync(path.join(CIK, y + ".json"), yaz(r[y])); console.log(y, [0, 1, 2].map(t => r[y].filter(x => x[3] === t).length).join(" / ")); }); }); }
