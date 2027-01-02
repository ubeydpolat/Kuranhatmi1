/* Bölüm penceresinde (oku/bolumsec.js) Osmanlıca seçilince bölüm adları da Osmanlıca çıkar (02.01.2027, kullanıcı istedi). Adlar çevrilmez: iki nüshanın metni kelime kelime
 * hizalanır, Latince adın geçtiği kelimelerin Osmanlıca nüshadaki karşılığı aynen alınır. Çıktı: oku/osad/<kod>.json = { A: [ad | 0], B: [ilk sözler | 0] }
 *   A: bolum-liste.json'daki os<kod> listesinin bölümleri, her biri hemen ardından alt bölümleriyle; B: oku/bas/os<kod>.json ile aynı sırada. 0: karşılığı bulunamadı, Latince kalır.
 * Başlığı kitabın metninde geçmeyen adlar (içindekilere sonradan konmuş) kelime kelime yazılır: her kelimenin bütün Osmanlıca kitaplardaki en çok geçen yazılışı (l: aynı paragrafın Latincesi).
 * Metin ya da listeler değişince bolum-liste.js'ten sonra çalıştırılır:  node panolar/kod/bolum-osad.js */
"use strict";
const fs = require("fs"), path = require("path"), PAN = path.resolve(__dirname, ".."), CIK = path.join(PAN, "oku/osad");
const oku = y => JSON.parse(fs.readFileSync(path.join(PAN, y), "utf8"));
const BIR = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"], ON = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const INCI = ["", "birinci", "ikinci", "üçüncü", "dördüncü", "beşinci", "altıncı", "yedinci", "sekizinci", "dokuzuncu"], ONUNCU = ["", "onuncu", "yirminci", "otuzuncu", "kırkıncı", "ellinci", "altmışıncı", "yetmişinci", "sekseninci", "doksanıncı"];
const sira = n => n % 10 ? ON[Math.floor(n / 10)] + INCI[n % 10] : ONUNCU[n / 10];
const ARAP = /[\u0600-\u06FF]/, kucuk = w => w.toLocaleLowerCase("tr").replace(/[’‘`´]/g, "'").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u").replace(/^[^\p{L}\d]+|[^\p{L}\d]+$/gu, "");
/* ünsüz iskeleti: iki harfte de aynı çıkar */
const LH = { b: "b", p: "b", t: "d", d: "d", s: "s", c: "c", ç: "c", h: "h", z: "z", r: "r", ş: "ş", g: "k", ğ: "k", k: "k", f: "f", l: "l", m: "m", n: "n", j: "j" };
const OH = {}; [["b", "بپ"], ["d", "تطدض"], ["s", "سصث"], ["c", "جچ"], ["h", "حخه"], ["z", "زظذ"], ["r", "ر"], ["ş", "ش"], ["k", "غقكگک"], ["f", "ف"], ["l", "ل"], ["m", "م"], ["n", "نڭ"], ["j", "ژ"]].forEach(([k, v]) => [...v].forEach(c => { OH[c] = k; }));
const iske = w => ARAP.test(w) ? [...w].map(c => OH[c] || "").join("") : [...kucuk(w).replace(/yirmi/, "yigirmi")].map(c => LH[c] || "").join("");
function kelimeler(j) { const R = []; j.sayfalar.forEach(p => (p.m || []).forEach((m, ix) => { let o = 0; String(m).split(" ").forEach(w => { if (w.trim()) R.push({ s: p.s, ix, o, w, i: iske(w), k: ARAP.test(w) ? "" : kucuk(w) }); o += w.length + 1; }); })); return R; }
function benzer(a, b) { const x = a.i, y = b.i; if (x === y) return x.length > 1 ? 3 : 1.2; if (!x || !y) return -.4; let n = 0; while (n < x.length && n < y.length && x[n] === y[n]) n++; return n > 1 ? 2 : n ? .6 : x[x.length - 1] === y[y.length - 1] ? .1 : -.5; }
/* genel hizalama (şerit içinde): dönen, Latince kelimenin Osmanlıca kelimesi ya da -1 */
function hizala(A, B) {
  const n = A.length, m = B.length, Y = 420, G = 2 * Y + 1, yon = new Uint8Array((n + 1) * G), X = -1e9; let D = new Float32Array(G).fill(X), E;
  const orta = i => Math.round(i * m / n); for (let b = 0; b < G; b++) { const j = b - Y; if (j >= 0 && j <= m) { D[b] = -.5 * j; yon[b] = 2; } }
  for (let i = 1; i <= n; i++) {
    E = new Float32Array(G).fill(X); const k = orta(i), kay = k - orta(i - 1), t = i * G;
    for (let b = 0; b < G; b++) {
      const j = k + b - Y; if (j < 0 || j > m) continue; const u = b + kay; let e = X, y = 0;
      if (j && u >= 1 && u - 1 < G && D[u - 1] > X) { e = D[u - 1] + benzer(A[i - 1], B[j - 1]); y = 0; }
      if (u >= 0 && u < G && D[u] - .5 > e) { e = D[u] - .5; y = 1; }
      if (b && E[b - 1] - .5 > e) { e = E[b - 1] - .5; y = 2; }
      E[b] = e; yon[t + b] = y;
    }
    D = E;
  }
  const R = new Int32Array(n).fill(-1); let i = n, j = m;
  while (i > 0) { const y = yon[i * G + j - orta(i) + Y]; if (y === 0) { R[--i] = --j; } else if (y === 1) i--; else j--; }
  return R;
}
const sus = t => (t.includes("(") || t.includes("[") ? t : t.replace(/[)\]]/g, "")).replace(/[\uE000-\uF8FF\u2063]/g, "").replace(/\s+/g, m => m.includes("\u00a0") ? "\u00a0" : " ").replace(/^[\s:.,،؛=\-–—"“”«»'()\[\]!?؟…۞]+/, "").replace(/[\s,،؛;:.\-–—=("“«\[]+$/, "");
/* ek: Latincedeki "-in, -nin" eki Osmanlıcada ڭ, نڭ olarak bitişiktir; ad yalın yazılır */
function yalin(os, kalan) { const m = /^'?(n?)[ıiuü]n$/.exec(kalan); if (!m) return kalan ? null : os; const e = new RegExp((m[1] ? "ن" : "") + "ڭ$"); return e.test(os) ? os.replace(e, "").replace(/\u200c$/, "") : null; }
function ara(A, H, B, bas, ad, enc, tam) {   /* ad: Latince söz; A'da bas'tan sonra aranır → Osmanlıcası */
  const uc = /…$/.test(ad), K = ad.replace(/^…|…$/g, "").replace(/(^| )(\d+)\. (?=\p{L})/gu, (m, b, n) => b + sira(+n) + " ").split(/\s+/).map(kucuk).filter(Boolean); if (!K.length) return null;
  const son = Math.min(A.length, bas + enc);
  for (let i = Math.max(0, bas - 6); i < son; i++) {
    if (!A[i].k || A[i].k !== K[0] && !(K.length === 1 && A[i].k.startsWith(K[0]))) continue;
    let n = 0, j = i, L = []; for (; j < A.length && n < K.length && j < i + K.length + 60; j++) { if (!A[j].k) continue; const w = A[j].k; if (w === K[n] || n === K.length - 1 && w.startsWith(K[n])) { L.push(j); n++; } else break; }
    if (n < K.length) continue;
    const ek = A[L[n - 1]].k.slice(K[n - 1].length); let O = L.map(x => H[x]); if (O.some(x => x < 0) && O.filter(x => x < 0).length > Math.floor(O.length / 4)) continue;
    const q = O.filter(x => x >= 0), T = [], hareke = w => (w.match(/[\u064B-\u0652\u0670]/g) || []).length;   /* araya giren âyet ve ibare Latince adda da geçilir: yarım âyet yazılmaz */
     let t; if (q[0] == null) continue;
    for (let x = q[0]; x <= q[q.length - 1]; x++) { if (q.includes(x) ? hareke(B[x].w) < 3 || benzer(A[L[O.indexOf(x)]], B[x]) > .5 : !/[\u064E\u064F\u0652]/.test(B[x].w) && x - q[0] < q.length + 2) T.push(sus(B[x].w) ? B[x].w : ""); } t = T.filter(Boolean);
    if (t.length > n + 3) t = t.slice(0, n + 1);
    if (ek && !uc) { const y = yalin(sus(t[t.length - 1]), ek); if (y == null) { if (tam) continue; } else t[t.length - 1] = y; }
    /* güven: eşleşen kelimelerin çoğu aynı iskeleti taşısın */
    const iyi = L.filter(x => H[x] >= 0 && benzer(A[x], B[H[x]]) > .5).length; if (iyi < Math.max(1, Math.ceil(n * .55))) continue;
    const y = sus(t.join(" ")); return y ? (/^…/.test(ad) ? "…" : "") + y + (uc ? "…" : "") : null;
  }
  return null;
}
function kitap(k, O) {
  const A = kelimeler(oku("risale-oku/veri/" + k + ".json")), oj = oku("risale-oku/veri/os" + k + ".json"), B = kelimeler(oj), H = hizala(A, B), ters = new Int32Array(B.length).fill(-1); H.forEach((j, i) => { if (j >= 0) ters[j] = i; });
  for (let j = 0, s = 0; j < B.length; j++) { if (ters[j] < 0) ters[j] = s; else s = ters[j]; }
  const say = {}; oj.sayfalar.forEach(p => { say[p.s] = p.m; }); const yer = {}; B.forEach((x, n) => { const y = x.s + "/" + x.ix; if (!(y in yer)) yer[y] = n; });
  const bas = x => { const s = Math.floor(x[0]); for (const q of [s, s - 1, s + 1]) { let n = yer[q + "/" + (x[3] || 0)]; if (n != null) { while (x[4] && n + 1 < B.length && B[n + 1].ix === B[n].ix && B[n].o + B[n].w.length <= x[4]) n++; return ters[n]; } } return 0; };
  const ADA = [], ust = {}, bul = (x, tek) => {
    const P = x[1].split(" · "), b = bas(x); let s = P[P.length - 1], t, on = "";
    if (P.length > 1) { if (/^İ'lem$/.test(P[0])) on = "إعلم"; else on = tek[P[0]] || ara(A, H, B, b, P[0], 60) || ""; }
    t = ara(A, H, B, b, s, 420, 1) || (s.indexOf(" ") > 0 ? ara(A, H, B, b, s, 420) : null) || (/^\d+\. /.test(s) ? null : ara(A, H, B, Math.max(0, b - 30), s, 900)); if (!t && x[5] > 3) {   /* içindekilerin başlığı Osmanlıca metinde işaretlidir: adın bütün kelimeleri orada varsa o başlık */
      const q = [0, -1, 1].map(z => (say[Math.floor(x[0]) + z] || [])[x[3]]).filter(z => z != null).map(z => String(z).slice(x[4], x[4] + x[5])), ks = s.replace(/(^| )(\d+)\. (?=\p{L})/gu, (m, b, n) => b + sira(+n) + " ").split(" ").map(iske).filter(z => z.length > 1);
      t = ks.length && q.map(z => { const i = iske(z); return ks.every(w => i.includes(w)) ? sus(z) : ""; }).filter(Boolean)[0];
    } if (!t) return 0; if (P.length === 1) tek[s] = t; else tek[s] = tek[s] || t;
    return on ? on + " · " + t : t;
  };
  O["os" + k].L.forEach(x => { ADA.push(bul(x, {})); const tek = {}; (x[2] || []).forEach(y => ADA.push(bul(y, tek))); });
  const bs = oku("oku/bas/os" + k + ".json"), BA = bs.map((t, i) => t ? ara(A, H, B, bas(O["os" + k].L[i]), t, 1500) || 0 : 0);
  const adlar = []; O["os" + k].L.forEach(x => { adlar.push(x[1]); (x[2] || []).forEach(y => adlar.push(y[1])); }); let kel = 0;
  ADA.forEach((t, i) => { if (!t && (ADA[i] = kelimeyle(adlar[i]) || 0)) kel++; }); bs.forEach((t, i) => { if (t && !BA[i] && (BA[i] = kelimeyle(t) || 0)) kel++; });
  return { A: ADA, B: BA, _b: bs.filter(Boolean).length, _k: kel };
}
/* metinde hiç geçmeyen ya da orada harfi düşmüş birkaç kelime */
const ELLE = { "seb'-a": "سبعۀِ", "zeyl-ul": "ذيل", "zeyl-uz": "ذيل", "rehberi'nden": "رهبرندن", "mühürlenen": "مهرلنن", "nüket-i": "نكتِ" };
let SOZ = null;
function sozluk() {
  if (SOZ) return SOZ; const D = new Map(); SOZ = new Map();
  kodlar().forEach(k => oku("risale-oku/veri/os" + k + ".json").sayfalar.forEach(p => (p.m || []).forEach((m, i) => {
    const a = String((p.l || [])[i] || "").split(" "), b = String(m).split(" "); if (a.length !== b.length) return;
    a.forEach((w, n) => { const x = kucuk(w), y = sus(b[n]).replace(/[^\u0620-\u06d3\u064b-\u0652\u0670\u06c0-\u06ff\u200c\u00a0]+$/, ""); if (!x || !ARAP.test(y)) return; if (!D.has(x)) D.set(x, new Map()); const e = D.get(x); e.set(y, (e.get(y) || 0) + 1); });
  })));
  D.forEach((e, x) => SOZ.set(x, [...e].sort((p, q) => q[1] - p[1])[0][0])); return SOZ;
}
function kelimeyle(ad) {
  const S = sozluk(), uc = /…$/.test(ad), P = ad.replace(/…/g, "").replace(/(^| )(\d+)\. (?=\p{L})/gu, (m, b, n) => b + sira(+n) + " ").split(" · ").map(p => p.split(/\s+/).filter(w => kucuk(w)).map(w => { if (ARAP.test(w)) return w; const k = kucuk(w); if (/^\d+$/.test(k)) return k.replace(/\d/g, r => "٠١٢٣٤٥٦٧٨٩"[r]); const o = ELLE[k] || S.get(k) || (/^şua'ın$/.test(k) ? "شعاعڭ" : null), im = /[:,;!?.]+["”»)]*$/.exec(w); return o && o.replace(/'/g, "") + (im ? { ",": "،", ";": "؛", "?": "؟" }[im[0][0]] || im[0][0] : ""); }));
  return P.some(p => p.includes(null)) ? null : P.map(p => p.join(" ")).join(" · ").replace(/^ذيل (حبّه|ذيل)$/, "ذيل ال$1") + (uc ? "…" : "");
}
const kodlar = () => fs.readdirSync(path.join(PAN, "risale-oku/veri")).filter(f => /^os[a-z]+\.json$/.test(f)).map(f => f.slice(2, -5)).sort();
const yaz = r => '{"A":[' + r.A.map(x => JSON.stringify(x)).join(",\n") + '],\n"B":[' + r.B.map(x => JSON.stringify(x)).join(",\n") + "]}\n";
module.exports = { kitap, kodlar };
if (require.main === module) {
  const O = oku("oku/bolum-liste.json"), bir = process.argv[2]; fs.mkdirSync(CIK, { recursive: true });
  (bir ? [bir] : kodlar()).forEach(k => { const r = kitap(k, O), y = r.A.filter(x => !x).length; fs.writeFileSync(path.join(CIK, "os" + k + ".json"), yaz(r)); console.log(k, r.A.length, "ad, bulunamayan", y, "· ilk söz", r._b, "bulunamayan", r._b - r.B.filter(Boolean).length, "· kelime kelime yazılan", r._k); });
}
