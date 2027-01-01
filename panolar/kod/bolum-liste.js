/* Bölüm seçme penceresinde (oku/bolumsec.js, oku/bolumkitap.js) öbür kitapların bölüm ve sayfa listesi: oku/bolum-liste.json; Evrad sayfalarının ilk sözleri: oku/bolum-on.json.
 * Kitap sayfalarını tarayıcıda açıp kendi listelerini alır; kitabın içindekileri, sayfaları ya da bölümleri değişince yeniden çalıştırılır (bir dakika):
 *   node panolar/kod/bolum-liste.js
 * Denetim (denetim.js) yalnız guncel() ile kaynakların izine bakar. */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http"), crypto = require("crypto");
const PAN = path.resolve(__dirname, ".."), CIK = path.join(PAN, "oku/bolum-liste.json");
const ham = y => fs.readFileSync(path.join(PAN, y), "utf8"), iz = s => crypto.createHash("md5").update(s).digest("hex").slice(0, 10);
const risale = () => fs.readdirSync(path.join(PAN, "risale-oku/veri")).filter(f => /^[a-z]+\.json$/.test(f)).map(f => f.slice(0, -5)).sort();
function izler() {
  const I = { hizb: iz(ham("evrad/hizb/metin.json")), hizbk: iz(ham("kuran-oku/veri/hizbk.json")), tesbihat: iz(ham("evrad/tesbihat/metin.json")) };
  risale().forEach(k => { const j = JSON.parse(ham("risale-oku/veri/" + k + ".json")); I[k] = iz(JSON.stringify([j.icindekiler, j.sayfalar.map(s => s.s), ham("oku/parca/" + k + ".json")])); });
  return I;
}
function guncel() { try { const e = JSON.parse(ham("oku/bolum-liste.json")).iz, y = izler(); return Object.keys(y).every(k => e[k] === y[k]) && Object.keys(e).length === Object.keys(y).length; } catch (e) { return false; } }
const duz = s => s.toLocaleLowerCase("tr").normalize("NFD").replace(/[^a-zı]/g, "");
const yuv = n => Math.round(n * 100) / 100;
/* art arda giden sayfalar tek satır: [ilk, son, ön yazı ("" = "Sayfa "), fark] */
function aralik(S) {
  const R = []; S.forEach(x => {
    const m = /^(.*?)(\d+(?:\.\d+)?)$/.exec(x.ad), o = m[1] === "Sayfa " ? "" : m[1], f = Math.round(x.a - m[2]), s = R[R.length - 1];
    if (s && s[1] + 1 === x.a && s[2] === o && s[3] === f) s[1] = x.a; else R.push([x.a, x.a, o, f]);
  });
  return R.map(r => r[3] ? r : r[2] ? r.slice(0, 3) : r.slice(0, 2));
}
async function yap() {
  const { chromium } = require("playwright"), konu = JSON.parse(ham("oku/konu.json")), TIP = { html: "text/html", js: "text/javascript", json: "application/json" };
  const sv = http.createServer((q, r) => { let p = path.join(PAN, decodeURIComponent(q.url.split("?")[0])); if (p.endsWith("/")) p += "index.html"; fs.readFile(p, (e, b) => { r.writeHead(e ? 404 : 200, { "content-type": TIP[p.split(".").pop()] || "application/octet-stream" }); r.end(b); }); }).listen(0);
  const kok = "http://localhost:" + sv.address().port + "/", b = await chromium.launch(), IS = [], O = { iz: izler() };
  risale().forEach(k => IS.push({ k, u: "risale-oku/?k=" + k }));
  konu.cevsen.forEach((x, i) => IS.push({ k: "hizb", i, ad: x[1], q: "hz=" + x[0] + "&tum=1" }));
  konu.hizbk.forEach((x, i) => IS.push({ k: "hizbk", i, ad: (i + 1) + ". Bölüm · " + x[0], q: "hk=" + (i + 1) + "&hkp=30" }));
  konu.tesb.forEach((x, i) => IS.push({ k: "tesbihat", i, ad: x[1], q: "ts=" + x[0] }));
  const sira = IS.slice(), isci = async () => {
    for (let x; (x = sira.shift());) {
      const c = await b.newContext({ viewport: { width: 390, height: 800 } }), p = await c.newPage();
      await p.route(y => !y.href.startsWith(kok), r => r.abort());
      await p.goto(kok + (x.u || "kuran-oku/?iz=serbest&" + x.q));
      await p.waitForFunction(r => r ? window.rkSerit && document.querySelector("#icerik .sayfa") : window.koBolumler && document.querySelector("#icerik .sayfa[data-p]"), !!x.u, { timeout: 30000 });
      if (x.u) await p.evaluate(() => rkParca());
      x.v = await p.evaluate(r => {
        const y = r ? rkSerit() : koBolumler(), gez = n => { const g = n.n && rkBolumYeri(n.n); return [n.a, n.ad, (n.alt || []).map(gez)].concat(g ? [g.ix, g.off, g.son - g.off] : []); };
        /* Evrad: her sayfanın ve başlığın ilk sözleri (pencerenin altında görünür) */
        const on = {}, AY = r ? [] : [...document.querySelectorAll("#icerik .ay:not(.sure)")], ilk = i => {
          let t = ""; for (; i >= 0 && i < AY.length && t.length < 70; i++) { const c = AY[i].cloneNode(true); c.querySelectorAll(".no,.vakf,.drk,.hk,.cno,.cicek").forEach(x => x.remove()); const m = c.textContent.replace(/\s+/g, " ").trim(); if (!/^بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّح.{1,4}مِ$/.test(m)) t += (t ? " " : "") + m; }
          return t.length > 90 ? t.slice(0, 90).replace(/\s\S*$/, "") + "…" : t; };
        if (!r) { y.S.forEach(s => { const e = document.querySelector('#icerik .sayfa[data-p="' + s.a + '"]'); on[s.a] = ilk(AY.findIndex(a => e.contains(a) || e.compareDocumentPosition(a) & 4)); });
          y.L.forEach(n => { if (n.e) on[n.a] = ilk(AY.findIndex(a => n.e.compareDocumentPosition(a) & 4)); }); }
        return { L: y.L.map(gez), S: y.S, on };
      }, !!x.u);
      await c.close();
    }
  };
  await Promise.all([1, 2, 3, 4, 5].map(isci)); await b.close(); sv.close();
  const ON = {}, sade = n => { const r = [yuv(n[0]), n[1], n[2].length ? n[2].map(sade) : 0].concat(n.slice(3)); while (r.length > 2 && r.length < 4 && !r[r.length - 1]) r.pop(); return r; };
  IS.filter(x => x.u).forEach(x => { O[x.k] = { S: aralik(x.v.S), L: x.v.L.map(sade) }; });
  ["hizb", "hizbk", "tesbihat"].forEach(k => {   /* bölümler üst sıra, içlerindeki başlıklar alt sıra; tesbihatta her bölüm 1. sayfadan başladığı için sıra x 1000 eklenir */
    const B = IS.filter(x => x.k === k), S = [], o = O[k] = { L: [], P: [] }, on = ON[k] = {};
    B.forEach(x => {
      const f = k === "tesbihat" ? (x.i + 1) * 1000 : 0, bas = x.v.S[0].a + f;
      Object.keys(x.v.on).forEach(a => { const n = yuv(+a + f); if (!(n in on)) on[n] = x.v.on[a]; });
      x.v.S.forEach(s => { if (!S.some(y => y.a === s.a + f)) S.push({ a: s.a + f, ad: s.ad }); });
      let alt = x.v.L.map(n => [n[0] + f, n[1], []]).filter(n => duz(n[1]) !== duz(x.ad)); if (k === "hizb" && alt.length < 2) alt = []; o.L.push(sade([alt.length ? Math.min(bas + .99, Math.max(bas, k === "hizbk" ? alt[0][0] : bas)) : bas, x.ad, alt])); o.P.push([x.q, bas]);
    });
    o.S = aralik(S);
  });
  fs.writeFileSync(CIK, "{" + Object.keys(O).map(k => JSON.stringify(k) + ":" + JSON.stringify(O[k])).join(",\n") + "}\n");
  fs.writeFileSync(path.join(PAN, "oku/bolum-on.json"), "{" + Object.keys(ON).map(k => JSON.stringify(k) + ":" + JSON.stringify(ON[k])).join(",\n") + "}\n");
  return O;
}
module.exports = { guncel };
if (require.main === module) yap().then(O => console.log("bolum-liste.json yazıldı: " + (Object.keys(O).length - 1) + " kitap, " + Math.round(fs.statSync(CIK).size / 1024) + " KB")).catch(e => { console.error(e); process.exit(1); });
