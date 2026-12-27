#!/usr/bin/env node
/* Gece hata kontrolü: depodaki sayfaları telefon ölçüsünde açar, düğmelere basar, çıkan hataları yazar.
 *   node panolar/kod/denetim.js            (depo kökünde; Playwright ve Chromium kurulu olmalı)
 * Hiçbir istek dışarı çıkmaz: yalnız bu bilgisayardaki kopya denenir, sunucuya ve kayıtlara dokunulmaz.
 * Sunucu cevap vermediği için "internet yok" hâli denenir; sunucudan gelen veriyle çizilen ekranlar denenmez.
 * Kitap, Kur'an, resim ve ses dosyalarının denetimi: icerik.js. İnternetteki hâlin denetimi ayrıdır: canli.js.
 * Çıktının son satırı "SONUÇ: TEMİZ" ya da "SONUÇ: n sorun". Sorun varsa çıkış kodu 1. */
"use strict";
const fs = require("fs"), path = require("path"), http = require("http"), { execFileSync } = require("child_process");
const KOK = path.resolve(__dirname, "../.."), PAN = path.join(KOK, "panolar"), SORUN = [];
const sorun = (yer, m) => { const s = yer + " | " + m; if (SORUN.indexOf(s) < 0) SORUN.push(s); };

/* 1. Dosyalar: bozuk JSON, yazım hatası olan program, karışmış birleştirme işareti */
const dosyalar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(x => x.name === "node_modules" ? [] : x.isDirectory() ? dosyalar(path.join(d, x.name)) : [path.join(d, x.name)]);
function dosyaBak() {
  const gecici = fs.mkdtempSync(path.join(require("os").tmpdir(), "denetim-"));
  dosyalar(PAN).forEach(f => {
    const ad = path.relative(KOK, f); if (!/\.(json|webmanifest|js|gs|html|css)$/.test(f)) return;
    const s = fs.readFileSync(f, "utf8");
    if (/^(<{7} |>{7} )/m.test(s)) sorun(ad, "birleştirme işareti kalmış (<<<<<<<)");
    if (/\.(json|webmanifest)$/.test(f)) { try { JSON.parse(s); } catch (e) { sorun(ad, "bozuk JSON: " + e.message.slice(0, 120)); } }
    /* iOS 16.4 öncesi (?<=…) ve (?<!…) tanımaz, sayfanın bütün programı durur; yönetici panoları (kuran, ucaylar, cevsen) hariç */
    if (/\.(js|html)$/.test(f) && !/^(kod|kuran|ucaylar|cevsen)\//.test(path.relative(PAN, f).split(path.sep).join("/")) && /\(\?<[=!][^…]/.test(s)) sorun(ad, "eski iPhone'larda açılmaz: (?<= ya da (?<! kullanılmış");
    if (/\.(js|gs)$/.test(f)) {
      let y = f; if (/\.gs$/.test(f)) { y = path.join(gecici, path.basename(f) + ".js"); fs.writeFileSync(y, s); }
      try { execFileSync(process.execPath, ["--check", y], { stdio: "pipe" }); } catch (e) { sorun(ad, "yazım hatası: " + String(e.stderr).split("\n").filter(l => /Error/.test(l))[0]); }
    }
  });
  fs.rmSync(gecici, { recursive: true, force: true });
  if (!require("./konu.js").guncel()) sorun("oku/konu.json", "arama çubuğunun konu listesi eskimiş: node panolar/kod/konu.js");
  /* konu fihristi paragraf sırasıyla açar: metin değişip paragraf kaydıysa vurgulanacak uzunluk tutmaz */
  const oku = y => JSON.parse(fs.readFileSync(path.join(PAN, y), "utf8")), fh = oku("oku/fihrist.json"), adlar = new Set(fh.konu.map(k => k.k)), gecen = new Set();
  fh.kitap.forEach(([kod]) => {
    const ad = "oku/fihrist/" + kod + ".json", f = oku(ad), Y = Object.values(f).flat(), sf = {}; oku("risale-oku/veri/" + kod + ".json").sayfalar.forEach(s => { sf[s.s] = s.m; });
    const bilinmeyen = Object.keys(f).filter(k => !adlar.has(k)); Object.keys(f).forEach(k => gecen.add(k));
    if (bilinmeyen.length) sorun(ad, "oku/fihrist.json'da adı olmayan konular: " + bilinmeyen.slice(0, 20).join(", "));
    const kay = Y.filter(y => { const p = (sf[y[0]] || [])[y[1]]; return !p || y[2] !== (p.length <= 70 ? p.length : p.lastIndexOf(" ", 69)); }).map(y => y[0] + "." + y[1]);
    if (kay.length) sorun(ad, "konu fihristinde yeri kaymış olabilecek kayıtlar (sayfa.paragraf): " + kay.slice(0, 20).join(", "));
    /* fihristteki alıntılar kitapta aynen geçmeli: harfler karşılaştırılır, noktalama ve atlanan yeri gösteren "…" sayılmaz */
    const par = [], parYer = {}; Object.keys(sf).sort((a, b) => a - b).forEach(s => sf[s].forEach((t, i) => { parYer[s + "." + i] = par.length; par.push(t); }));
    const harf = t => t.replace(/[^\p{Script=Latin}\d]+/gu, "");
    const uym = Y.filter(y => { const b = parYer[y[0] + "." + y[1]], m = harf(par.slice(b, b + 12).join(" ")); return !y[6] || y[6].split("…").map(harf).some(p => !m.includes(p)); }).map(y => y[0] + "." + y[1]);
    if (uym.length) sorun(ad, "kitap metnine uymayan alıntılar (sayfa.paragraf): " + uym.slice(0, 20).join(", "));
  });
  const bos = fh.konu.filter(k => !gecen.has(k.k) || !fh.grup.includes(k.g)).map(k => k.k); if (bos.length) sorun("oku/fihrist.json", "yeri ya da bölümü olmayan konular: " + bos.join(", "));
}

/* 2. Sayfalar */
const TUR = { html: "text/html; charset=utf-8", js: "text/javascript", json: "application/json", css: "text/css", png: "image/png", jpg: "image/jpeg", webp: "image/webp", woff2: "font/woff2", ttf: "font/ttf", webmanifest: "application/manifest+json", mp3: "audio/mpeg", svg: "image/svg+xml" };
const sunucu = http.createServer((q, r) => {
  let p = path.join(KOK, decodeURIComponent(q.url.split("?")[0]).replace(/^\/Kuranhatmi1/, "")); if (!p.startsWith(KOK)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, "index.html");
  if (!fs.existsSync(p)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TUR[path.extname(p).slice(1)] || "application/octet-stream" }); fs.createReadStream(p).pipe(r);
});
const kitaplar = fs.readdirSync(path.join(PAN, "risale-oku/veri")).filter(f => /^[a-z]+\.json$/.test(f)).map(f => "risale-oku/?k=" + f.slice(0, -5));
const AC = ["", "oku/", "vakit/", "uygulama/", "gizlilik/", "hesaplar/", "evrad/", "evrad/hizb/", "evrad/tesbihat/", "evrad/cevsen/", "risale-oku/"].concat(["yasin", "sabah", "ogle", "ikindi", "aksam", "yatsi", "dualar"].map(t => "kuran-oku/?iz=serbest&ts=" + t)).concat(kitaplar, Array.from({ length: 30 }, (_, i) => "kuran-oku/?c=" + (i + 1)));
const PANO = ["", "kuran/", "ucaylar/", "cevsen/", "ortak/", "mubarek/"];   /* yönetici panoları: anahtar varmış gibi açılır, veri gelmez */
const BAS = ["oku/", "risale-oku/?k=sozler", "kuran-oku/?c=1", "evrad/", "evrad/hizb/", "kuran-oku/?iz=serbest&ts=sabah", "evrad/cevsen/"];
const AGDAN = /Failed to fetch|Load failed|NetworkError|ERR_FAILED|ServiceWorker/i;

async function sayfa(b, dev, adres, o) {
  o = o || {};
  const c = await b.newContext(Object.assign({}, dev, { serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul" })), yer = (o.pano ? "pano:" : "") + (adres || "(giriş)");
  if (o.pano) await c.addInitScript(() => { try { localStorage.setItem("hp_key", "denetim"); } catch (e) {} });
  await c.route("**/*", r => /^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
  const g = await c.newPage(); let son = "";
  g.on("dialog", d => d.dismiss().catch(() => {}));
  g.on("pageerror", e => { if (!AGDAN.test(e.message)) sorun(yer + (son ? " → “" + son + "” düğmesi" : ""), "program hatası: " + e.message.slice(0, 160) + " " + ((/\/([^/\s]*:\d+):\d+/.exec(e.stack || "") || [])[1] || "")); });
  g.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) sorun(yer, "bulunamayan dosya: " + r.url().replace(/^.*Kuranhatmi1\//, "")); });
  try {
    await g.goto(TABAN + adres, { waitUntil: "load", timeout: 40000 }); await g.waitForTimeout(o.bekle || 1500);
    const d = await g.evaluate(() => ({ n: document.body.innerText.trim().length, w: document.documentElement.scrollWidth - innerWidth }));
    if (d.n < 10) sorun(yer, "sayfa boş açıldı"); if (d.w > 4) sorun(yer, "sayfa yana taşıyor (" + d.w + " piksel)");
    if (/risale-oku\/\?k=|kuran-oku/.test(adres) && d.n < 3000) sorun(yer, "kitabın yazısı gelmedi (" + d.n + " harf)");
    if (o.bas) {
      const url = g.url(), gor = {}; let n = 0; const bitis = Date.now() + 45000;
      while (n < 40 && Date.now() < bitis) {
        const h = await g.evaluateHandle(gor => {
          const ad = e => (e.id || "") + "|" + (e.textContent || e.title || "").trim().slice(0, 30);
          return [...document.querySelectorAll("button,[role=button],summary")].slice(0, 1500).find(e => { if (gor[ad(e)] || e.disabled) return false; const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.top < 0 || r.left < 0 || r.bottom > innerHeight || r.right > innerWidth) return false; const u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return u && e.contains(u); }) || null;
        }, gor);
        const e = h.asElement();
        if (!e) { if (o.yenile) break; o.yenile = 1; await g.goto(url, { waitUntil: "load" }); await g.waitForTimeout(1000); continue; }
        const ad = await e.evaluate(e => (e.id || "") + "|" + (e.textContent || e.title || "").trim().slice(0, 30));
        gor[ad] = 1; n++; o.yenile = 0; son = ad.replace(/^\|/, "").replace("|", " ");
        await e.click({ timeout: 1500 }).catch(() => {}); await g.waitForTimeout(200);
        if (g.url().split("?")[0] !== url.split("?")[0]) { await g.goto(url, { waitUntil: "load" }); await g.waitForTimeout(1000); }
      }
      console.log("  " + yer + ": " + n + " düğmeye basıldı");
    }
  } catch (e) { sorun(yer, "açılamadı: " + e.message.split("\n")[0].slice(0, 160)); }
  await c.close();
}
let TABAN = "";
(async () => {
  dosyaBak(); require("./icerik.js").icerikBak(sorun, m => console.log("NOT " + m));
  await new Promise(r => sunucu.listen(0, "127.0.0.1", r)); TABAN = "http://127.0.0.1:" + sunucu.address().port + "/Kuranhatmi1/panolar/";
  const { chromium, devices } = require("playwright"), b = await chromium.launch(), dev = devices["Pixel 7"];
  const IS = BAS.map(a => [a, { bas: 1 }]).concat(AC.map(a => [a, {}]), PANO.map(a => [a, { pano: 1 }])), top = IS.length;
  await Promise.all([1, 2, 3].map(async () => { while (IS.length) { const x = IS.shift(); await sayfa(b, dev, x[0], x[1]); } }));
  await b.close(); sunucu.close();
  SORUN.forEach(s => console.log("SORUN " + s));
  console.log(top + " açılış denendi.\nSONUÇ: " + (SORUN.length ? SORUN.length + " sorun" : "TEMİZ")); process.exit(SORUN.length ? 1 : 0);
})();
