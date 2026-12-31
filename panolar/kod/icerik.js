/* İçerik denetimi (denetim.js çağırır): kitap, Kur'an, resim ve ses dosyaları yerinde ve sağlam mı?
 * Kelimelerin doğruluğuna bakmaz. Kitaplardaki asıl boş sayfalar ve Osmanlıca kitapların ara sayfaları yüzünden numaralar
 * düz gitmez; bu yüzden kaybolan metin, dosyanın bir gün önceki hâliyle karşılaştırılarak bulunur (dun). */
"use strict";
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const KOK = path.resolve(__dirname, "../.."), PAN = path.join(KOK, "panolar");
const oku = y => JSON.parse(fs.readFileSync(path.join(PAN, y), "utf8")), var_ = y => fs.existsSync(path.join(PAN, y));
const kisa = L => L.slice(0, 20).join(", ") + (L.length > 20 ? " … (toplam " + L.length + ")" : "");
const harf = m => m.join("").normalize("NFD").replace(/[^\p{L}]+/gu, "");   /* yalnız harfler: boşluk, noktalama ve hareke sayılmaz */
const boy = m => m.join("").replace(/\s+/g, "").length;
const git = (...a) => execFileSync("git", ["-C", KOK].concat(a), { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });

/* Bir gün önceki kayıt; kopya sığ alındıysa birkaç günlük geçmiş indirilir. Bulunamazsa "" */
function dunBul() {
  const bak = () => { try { return git("rev-list", "-1", "--before=26 hours ago", "HEAD").trim(); } catch (e) { return ""; } };
  let c = bak(); if (!c) { try { git("fetch", "-q", "--shallow-since=4 days ago", "origin", "main"); } catch (e) {} c = bak(); }
  return c;
}
function icerikBak(sorun, not) {
  const kitaplar = fs.readdirSync(path.join(PAN, "risale-oku/veri")).filter(f => /^[a-z]+\.json$/.test(f)).map(f => f.slice(0, -5)), K = {}, dun = dunBul();
  if (!dun) not("bir gün önceki kayıt bulunamadı; kaybolan metin karşılaştırması YAPILMADI");
  const dunku = y => { try { return JSON.parse(git("show", dun + ":panolar/" + y)); } catch (e) { return null; } };
  const degisti = y => { try { return !!git("diff", "--name-only", dun, "--", "panolar/" + y).trim(); } catch (e) { return true; } };
  const kim = y => { try { return " | son değiştiren: " + git("log", "-1", "--format=%s", "--", "panolar/" + y).trim().slice(0, 90); } catch (e) { return ""; } };

  /* 1. Risale kitapları */
  kitaplar.forEach(k => {
    const y = "risale-oku/veri/" + k + ".json", j = K[k] = oku(y), S = j.sayfalar || [], sf = {}, bos = [], sira = [], tek = [];
    if (!S.length) return sorun(y, "kitapta hiç sayfa yok");
    S.forEach((s, i) => { if (sf[s.s]) tek.push(s.s); sf[s.s] = s; if (i && !(s.s > S[i - 1].s)) sira.push(s.s); if (!Array.isArray(s.m) || !boy(s.m)) bos.push(s.s); });
    if (tek.length) sorun(y, "iki kez geçen sayfalar: " + kisa(tek)); else if (sira.length) sorun(y, "sırası bozuk sayfalar: " + kisa(sira));
    if (bos.length) sorun(y, "yazısı boş sayfalar: " + kisa(bos));
    const bozuk = S.filter(s => Array.isArray(s.m) && /\uFFFD/.test(s.m.join(""))).map(s => s.s); if (bozuk.length) sorun(y, "bozuk harf (�) bulunan sayfalar: " + kisa(bozuk));
    const ic = [], gez = L => (L || []).forEach(x => { if (!sf[x.s] || (x.ix != null && x.ix >= sf[x.s].m.length)) ic.push(x.ad + " (" + x.s + ")"); gez(x.alt); }); gez(j.icindekiler);
    if (ic.length) sorun(y, "içindekilerde yeri olmayan başlıklar: " + kisa(ic));
    if (!var_("risale-oku/kapak/" + k + ".webp")) sorun(y, "kitabın kapağı yok");
    if (dun && degisti(y)) {
      /* Sayfa düzeni değişebilir: sayfalar değil, yazının kendisi aranır. Dünkü yazının her 200 harfinden 30'u bugünkünde aranır;
         art arda 3 parça (600 harf kadar) bulunamıyorsa oradaki yazı kaybolmuştur. Küçük tashihler takılmaz. */
      const e = dunku(y); if (!e) return; const b = S.map(s => harf(s.m || [])).join(""), D = []; let son = 0, ard = [];
      const bitir = () => { if (ard.length > 2) D.push(ard[0] + (ard[ard.length - 1] !== ard[0] ? "-" + ard[ard.length - 1] : "")); ard = []; };
      let t = ""; const bas = []; e.sayfalar.forEach(s => { bas.push([t.length, s.s]); t += harf(s.m || []); });
      for (let i = 0, p = 0; i + 30 <= t.length; i += 200) {
        while (p + 1 < bas.length && bas[p + 1][0] <= i) p++;
        const h = t.substr(i, 30); let n = b.slice(son, son + 4000).indexOf(h); n = n >= 0 ? son + n : b.indexOf(h);
        if (n >= 0) { son = n; bitir(); } else ard.push(bas[p][1]);
      }
      bitir(); if (D.length) sorun(y, "yazısı dünden beri kaybolan ya da baştan değişen yerler (dünkü sayfa no): " + kisa(D) + kim(y));
    }
  });
  if (dun) git("ls-tree", "--name-only", dun, "panolar/risale-oku/veri/").split("\n").forEach(f => { const m = /\/([a-z]+)\.json$/.exec(f); if (m && !K[m[1]]) sorun("risale-oku/veri/" + m[1] + ".json", "dün olan kitap bugün yok"); });

  /* 2. Resimler: resim.js listesi ile dosyalar, resim altı yazısının yeri, Osmanlıca nüshadaki yer */
  const m = /var RESIM = (\{[\s\S]*?\] \});/.exec(fs.readFileSync(path.join(PAN, "risale-oku/resim.js"), "utf8")), R = m && new Function("return " + m[1])();
  if (!R) sorun("risale-oku/resim.js", "resim listesi okunamadı");
  Object.keys(R || {}).forEach(k => {
    const os = K["os" + k], osAd = {}; if (os) os.sayfalar.forEach(s => Object.keys(s.rs || {}).forEach(a => { osAd[a] = s.rs[a] <= s.m.length; }));
    R[k].forEach(r => {
      const d = "risale-oku/resim/" + k + "-" + r[1] + ".webp", s = K[k] && K[k].sayfalar.find(x => x.s === r[0]);
      if (!var_(d)) sorun(d, "kitaptaki resmin dosyası yok");
      if (!s) sorun("risale-oku/resim.js", k + " " + r[1] + ": resmin sayfası (" + r[0] + ") kitapta yok"); else if (r[4] && !s.m.some(t => t.indexOf(r[4]) >= 0)) sorun("risale-oku/resim.js", k + " " + r[1] + ": resim altı yazısı sayfada bulunamadı");
      if (Object.keys(osAd).length && !osAd[r[1]]) sorun("risale-oku/veri/os" + k + ".json", "resmin yeri yok: " + r[1]);
    });
  });
  const gorsel = d => fs.readdirSync(path.join(PAN, d)).forEach(f => {
    const b = fs.readFileSync(path.join(PAN, d, f)), u = path.extname(f);
    if ((u === ".webp" && !(b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP" && b.readUInt32LE(4) + 8 <= b.length)) || (u === ".png" && !(b.readUInt32BE(0) === 0x89504e47 && b.includes("IEND")))) sorun(d + "/" + f, "resim dosyası bozuk ya da yarım");
  });
  gorsel("risale-oku/resim"); gorsel("risale-oku/kapak");

  /* 3. Kur'an: 114 sure, 6236 ayet, 604 sayfa; ayet metni hiç değişmemeli */
  const cuz = fs.readdirSync(path.join(PAN, "kuran-oku/veri")).filter(f => /^\d\d\.json$/.test(f)), A = {}, sayfa = new Set(), sure = {};
  cuz.forEach(f => oku("kuran-oku/veri/" + f).forEach(x => { const n = x[0] + ":" + x[1]; if (A[n] != null) sorun("kuran-oku/veri/" + f, "iki kez geçen ayet: " + n); A[n] = String(x[4] || ""); sayfa.add(x[2]); sure[x[0]] = (sure[x[0]] || 0) + 1; if (!A[n].trim()) sorun("kuran-oku/veri/" + f, "yazısı boş ayet: " + n); }));
  if (cuz.length !== 30) sorun("kuran-oku/veri", "30 cüz yerine " + cuz.length + " cüz var");
  oku("kuran-oku/veri/sure-bilgi.json").forEach(b => { if (sure[b[0]] !== b[3]) sorun("kuran-oku/veri", b[1] + " suresinde " + b[3] + " ayet yerine " + (sure[b[0]] || 0) + " var"); });
  if (Object.keys(sure).length !== 114 || Object.keys(A).length !== 6236) sorun("kuran-oku/veri", "114 sure 6236 ayet yerine " + Object.keys(sure).length + " sure " + Object.keys(A).length + " ayet var");
  const ys = []; for (let i = 1; i <= 604; i++) if (!sayfa.has(i)) ys.push(i); if (ys.length) sorun("kuran-oku/veri", "ayeti olmayan mushaf sayfaları: " + kisa(ys));
  if (dun) cuz.forEach(f => { const y = "kuran-oku/veri/" + f; if (!degisti(y)) return; const d = (dunku(y) || []).filter(x => A[x[0] + ":" + x[1]] !== x[4]).map(x => x[0] + ":" + x[1]); if (d.length) sorun(y, "yazısı dünden beri değişen ayetler: " + kisa(d) + kim(y)); });

  /* 4. Evrad metinleri: dünden beri kısalma */
  ["evrad/hizb/metin.json", "evrad/tesbihat/metin.json"].forEach(y => { const n = oku(y); if (!n.b || !n.b.length) return sorun(y, "metin boş"); if (!dun || !degisti(y)) return; const e = dunku(y); if (e && JSON.stringify(n).length < JSON.stringify(e).length * .98) sorun(y, "metin dünden beri kısaldı" + kim(y)); });
  /* Tesbihat'ın sesli takibi (kuran-oku/takip.js): metin değişince zamanlar kayar, yeniden hizalanmalı */
  { const y = "evrad/tesbihat/takip.json", V = oku(y), T = oku("evrad/tesbihat/metin.json").b; Object.keys(V).forEach(k => {
    const n = ((T.find(x => x.id === k) || {}).x || []).reduce((t, x) => t + (x[0] === "k" ? x[1].length : x[0] === "a" ? x[1].split(" * ").length : /^[bz]$/.test(x[0]) ? 1 : 0), 0);
    if (n !== V[k].n) sorun(y, k + ": metinde " + n + " yer var, zamanlar " + V[k].n + " yere göre"); }); }
  { const y = "evrad/hizb/takip.json", V = oku(y), B = oku("evrad/hizb/metin.json").b, n = B[1].x.concat(B[2].x).reduce((t, x) => t + (x[1] === "p" ? x[2].split(/\s+/).filter(w => /[\u0621-\u064a\u0671-\u06d3]/.test(w)).length : 0), 0);
    if (n !== V.n) sorun(y, "Cevşen metninde " + n + " kelime var, ses zamanları " + V.n + " kelimeye göre"); }

  /* 5. Ses: listedeki her sayfanın kelime zamanları var, sırası düzgün, kelimenin yeri sayfada */
  const L = oku("risale-oku/ses/liste.json"), yer = L.yer || [];
  Object.keys(L).filter(k => k !== "yer" && k !== "ek").forEach(k => {
    const yok = [], boz = [], kay = [], sf = {}; let Y = null; if (!K[k]) return sorun("risale-oku/ses/liste.json", k + ": böyle bir kitap yok"); K[k].sayfalar.forEach(s => { sf[s.s] = s.m; });
    if (yer.indexOf(k) >= 0) { Y = {}; try { const H = oku("risale-oku/ses/" + k + "/yer.json"); Object.keys(H).forEach(a => { Y[H[a][0]] = 1; }); } catch (e) { sorun("risale-oku/ses/" + k, "yer.json yok ya da bozuk"); } }
    L[k].forEach(s => {
      const y = "risale-oku/ses/" + k + "/" + s + ".json"; if (!var_(y)) { if (!Y || Y[s]) yok.push(s); return; }   /* kapak gibi Osmanlıcada karşılığı olmayan sayfa çalınmaz */
      let Z; try { Z = oku(y).k; } catch (e) {} if (!Array.isArray(Z) || !Z.length || Z.some((z, i) => !(z[4] >= z[3]) || (i && z[3] < Z[i - 1][3] - 1))) return boz.push(s);
      if (Z.some(z => { const p = (sf[z[6] || s] || [])[z[0]]; return p == null || z[1] + z[2] > p.length; })) kay.push(s);
    });
    if (yok.length) sorun("risale-oku/ses/" + k, "kelime zamanları dosyası olmayan sesli sayfalar: " + kisa(yok));
    if (boz.length) sorun("risale-oku/ses/" + k, "kelime zamanları bozuk sayfalar: " + kisa(boz));
    if (kay.length) sorun("risale-oku/ses/" + k, "sesle yazının yeri tutmayan sayfalar (metin değişmiş olabilir): " + kisa(kay));
  });
}
module.exports = { icerikBak };
if (require.main === module) { let n = 0; icerikBak((y, m) => { n++; console.log("SORUN " + y + " | " + m); }, m => console.log("NOT " + m)); console.log("SONUÇ: " + (n ? n + " sorun" : "TEMİZ")); }
