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
    /* iOS 16.4 öncesi (?<=…) ve (?<!…) tanımaz, sayfanın bütün programı durur */
    if (/\.(js|html)$/.test(f) && !/^kod\//.test(path.relative(PAN, f).split(path.sep).join("/")) && /\(\?<[=!][^…]/.test(s)) sorun(ad, "eski iPhone'larda açılmaz: (?<= ya da (?<! kullanılmış");
    if (/\.(js|gs)$/.test(f)) {
      let y = f; if (/\.gs$/.test(f)) { y = path.join(gecici, path.basename(f) + ".js"); fs.writeFileSync(y, s); }
      try { execFileSync(process.execPath, ["--check", y], { stdio: "pipe" }); } catch (e) { sorun(ad, "yazım hatası: " + String(e.stderr).split("\n").filter(l => /Error/.test(l))[0]); }
    }
  });
  fs.rmSync(gecici, { recursive: true, force: true });
  /* okuyucuya çıkan yenilik kartının açıklaması kısa olsun (CLAUDE.md) */
  JSON.parse(fs.readFileSync(path.join(PAN, "oku/yenilik.json"), "utf8")).forEach(x => { if (x.alt.length > 90) sorun("oku/yenilik.json", x.id + ": açıklaması uzun (" + x.alt.length + " harf, en çok 90)"); });
  /* "Oraya git" yerleri: git.js tanıyor mu, açtığı sayfa ve kitap var mı */
  const gw = { location: { pathname: "/x/", search: "", hash: "" }, document: { currentScript: { src: "https://ornek/panolar/oku/git.js" } } }; gw.top = gw;
  new Function("window", "document", "location", fs.readFileSync(path.join(PAN, "oku/git.js"), "utf8"))(gw, gw.document, gw.location);
  ["oku/degisiklik.json", "oku/yenilik.json"].forEach(f => JSON.parse(fs.readFileSync(path.join(PAN, f), "utf8")).filter(x => x.git !== undefined).forEach(x => {
    const [y, q] = String(x.git).split("#")[0].split("?"), k = new URLSearchParams(q || "").get("k");
    if (!gw.HPGit.olur(x.git) || !fs.existsSync(path.join(PAN, y, "index.html")) || /^risale-oku/.test(y) && k && !fs.existsSync(path.join(PAN, "risale-oku/veri", k + ".json"))) sorun(f, "“Oraya git” yeri açılmaz: " + x.git);
  }));
  require("./okuyus-deneme.js").dene(require("../oku/okuyus/cekirdek.js")).R.forEach(m => sorun("oku/okuyus/cekirdek.js", m));   /* okuyuş kontrolü yersiz uyarı veriyor mu */
  if (!require("./konu.js").guncel()) sorun("oku/konu.json", "arama çubuğunun konu listesi eskimiş: node panolar/kod/konu.js");
  if (!require("./bolum-parca.js").guncel()) sorun("oku/parca", "mektup ve İ'lem listesi eskimiş: node panolar/kod/bolum-parca.js && node panolar/kod/bolum-liste.js");
  else if (!require("./bolum-liste.js").guncel()) sorun("oku/bolum-liste.json", "bölüm seçme penceresinin listesi eskimiş: node panolar/kod/bolum-liste.js");
  if (!require("./sayfa-ayet.js").guncel()) sorun("kuran-oku/veri/sayfa-ayet.json", "sayfaların ilk ayetleri eskimiş: node panolar/kod/sayfa-ayet.js");
  if (!require("./surer.js").guncel()) sorun("risale-oku/ses/surer.json", "sayfa başları listesi eskimiş: node panolar/kod/surer.js");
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
const AC = ["", "oku/", "vakit/", "uygulama/", "gizlilik/", "hoca-kayit/", "kendi-sesim/", "kendi-sesim/deneme/", "sinif/", "hesaplar/", "evrad/", "evrad/hizb/", "evrad/tesbihat/", "evrad/cevsen/", "risale-oku/"].concat(["yasin", "sabah", "ogle", "ikindi", "aksam", "yatsi", "dualar"].map(t => "kuran-oku/?iz=serbest&ts=" + t)).concat("kuran-oku/?iz=serbest&hk=2", kitaplar, Array.from({ length: 30 }, (_, i) => "kuran-oku/?c=" + (i + 1)));
const PANO = ["", "kuran/", "ucaylar/", "cevsen/", "ortak/", "mubarek/"];   /* yönetici panoları: önce veri gelmeden, sonra ornek.js'in uydurma verisiyle dolu açılır */
const YONETICI = ["risale-oku/?k=sozler", "risale-oku/?k=ossozler", "kuran-oku/?c=1", "kuran-oku/?iz=serbest&ts=sabah", "evrad/hizb/"];   /* yönetici olarak açılan kitap sayfaları: Mesajlar ve Claude penceresi (yonetDene) */
const BAS = ["oku/", "risale-oku/?k=sozler", "kuran-oku/?c=1", "evrad/", "evrad/hizb/", "kuran-oku/?iz=serbest&ts=sabah", "evrad/cevsen/", "kuran-oku/?iz=serbest&hz=3"];
const AGDAN = /Failed to fetch|Load failed|NetworkError|ERR_FAILED|ServiceWorker/i;

/* Dolu panoda: önce komut kutusuna örnek komutlar, sonra bütün sayfayı kaydırarak düğmeler (aynı türden en çok 3 tane; açılan pencerenin düğmeleri önce) */
const KOMUT = ["yardım", "boş yerler", "Ali Örnek nerede", "Ayşe Örnek yerine Bekir Örnek yaz", "3. cüz kimde", "Ali Örnek'e 5 sayfa ver", "Yasin suresini Elif Deneme'ye ver", "bana 12. cüzden iki sayfa ver", "yarım cüzler", "yarın 1. grupta Sekine'yi kim okuyor", "bugün kim okuyor", "Cemile Örnek sil", "2. hatimden bir boş cüz ver", "son işlemi geri al"];
async function panoDene(g, adres, yer, neresi) {
  const url = g.url(), gor = {}, bitis = Date.now() + 50000; let n = 0, tazele = 0, kacti = 0;
  const git = async () => { await g.goto(url, { waitUntil: "load" }).catch(async e => { if (!/interrupted by another navigation/.test(e.message)) throw e; await g.waitForTimeout(700); await g.goto(url, { waitUntil: "load" }); }); await g.waitForTimeout(900); };   /* basılan düğmenin geçişi henüz sürüyorsa bitmesi beklenir */
  if (await g.$("#cmd, #cmdInput")) for (const k of KOMUT) {
    neresi("komut: " + k); await g.evaluate(k => { const t = document.querySelector("textarea#cmd, #cmdInput"); if (!t) return; t.value = k; t.dispatchEvent(new Event("input", { bubbles: true })); const d = document.querySelector("#cmdSend, #send") || [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Gönder"); if (d) d.click(); }, k);
    await g.waitForTimeout(k.length > 25 ? 400 : 250); if (g.url() !== url) await git();
    if (await g.evaluate(() => /verilemiyor|kullanılamıyor/.test((document.querySelector("#cmdOut,#log") || {}).innerText || "") && [...document.querySelectorAll("button")].some(b => b.textContent.trim() === "Uygula" && b.getClientRects().length)).catch(() => 0)) sorun(yer + " → “" + k + "” komutu", "anlaşılmayan komutta önceki komutun “Uygula” düğmesi duruyor");
  }
  neresi(""); await git();
  while (n < 150 && Date.now() < bitis) try {
    const h = await g.evaluateHandle(gor => {
      const tur = window.dnTur = e => (e.id || (e.className + "|" + (e.closest("[id]") || {}).id + "|" + (e.children.length || e.className ? "" : e.textContent.trim().slice(0, 20)))).replace(/\d+/g, "#");
      const L = [...document.querySelectorAll("body *")].filter(e => (/^(BUTTON|SUMMARY)$/.test(e.tagName) || getComputedStyle(e).cursor === "pointer" && getComputedStyle(e.parentElement).cursor !== "pointer" && !/^(SELECT|OPTION|LABEL)$/.test(e.tagName) && !/^(http|tel|sms|mailto)/.test(e.getAttribute("href") || "")) && !e.disabled && (gor[tur(e)] || 0) < (e.id && !/\d/.test(e.id) ? 1 : 3) && e.getClientRects().length && !e.dataset.dn && getComputedStyle(e).visibility !== "hidden");
      const ustte = e => { const r = e.getBoundingClientRect(), u = document.elementFromPoint(r.left + Math.min(r.width / 2, 20), r.top + r.height / 2); return u && e.contains(u); };
      return L.find(ustte) || L.find(e => { e.scrollIntoView({ block: "center" }); return ustte(e); }) || null;
    }, gor);
    const e = h.asElement();
    if (!e) { if (tazele) break; tazele = 1; await git(); continue; }
    const [t, ad] = await e.evaluate(e => { e.dataset.dn = 1; return [dnTur(e), ((e.id || "") + " " + (e.textContent || e.title || "").trim().slice(0, 30)).trim()]; });
    await g.evaluate(() => { document.querySelectorAll("dialog input:not([type]),dialog input[type=text],[role=dialog] input[type=text],dialog textarea").forEach(i => { if (!i.value && !i.readOnly && i.getClientRects().length) { i.value = "Ali Örnek"; i.dispatchEvent(new Event("input", { bubbles: true })); } }); });
    gor[t] = (gor[t] || 0) + 1; n++; tazele = 0; neresi(ad);
    await e.click({ timeout: 1000 }).catch(() => {}); await g.waitForTimeout(120);
    if (g.url().split(/[?#]/)[0] !== url.split(/[?#]/)[0]) await git();
    const w = await g.evaluate(() => document.documentElement.scrollWidth - innerWidth).catch(() => 0); if (w > 4) { sorun(yer + " → “" + ad + "”", "sayfa yana taşıyor (" + w + " piksel)"); await git(); }
  } catch (e) { if (!/context was destroyed|navigat/i.test(e.message) || ++kacti > 9) throw e; await git(); }   /* düğme başka sayfaya götürdü: dön, sürdür */
  if (process.env.RESIM) await git().then(() => g.waitForTimeout(1500)).then(() => g.screenshot({ path: process.env.RESIM }));
  console.log("  " + yer + ": " + n + " düğmeye basıldı" + (process.env.AYRINTI ? "\n    " + Object.keys(gor).join("\n    ") : ""));
}
/* Kitap açıkken yönetici: kenardaki Mesajlar düğmesi → Claude penceresi (soru düğmeleriyle duruyor mu, listeler, yazma) → okuyucular → yeni mesaj */
async function yonetDene(g, yer, neresi) {
  const bas = async (kutu, ad, bekle) => {   /* penceredeki düğmeye yazısından basar */
    neresi(ad); const e = (await g.evaluateHandle(([k, a]) => [...document.querySelectorAll(k + " button")].find(b => b.textContent.trim().startsWith(a) && b.getClientRects().length) || null, [kutu, ad])).asElement();
    if (!e) { sorun(yer, "“" + ad + "” düğmesi yok (" + kutu + ")"); return false; } await e.click({ timeout: 2000 }).catch(x => sorun(yer, "“" + ad + "” düğmesine basılamadı")); await g.waitForTimeout(bekle || 400); return true;
  }, ac = async () => { neresi("Mesajlar"); await g.click("#hpTl", { timeout: 4000 }); await g.waitForSelector("#hpTlP, #hpMs", { timeout: 6000 }); };
  try {
    await g.waitForSelector("#hpTl.cvp", { timeout: 8000 }).catch(() => sorun(yer, "Mesajlar düğmesi Claude'un sorusunu haber vermiyor"));
    await ac();
    if (!(await g.evaluate(() => { const k = [...document.querySelectorAll("#hpTlP .cv")].find(x => /Örnek değişiklik yapılsın mı/.test(x.textContent)); return !!k && k.querySelectorAll(".dg button").length === 2; }))) sorun(yer, "Claude penceresinde soru, Evet / Hayır düğmeleriyle çıkmıyor");
    if (!(await g.evaluate(() => [...document.querySelectorAll("#hpTlP .cv")].some(x => /Örnek hatırlatma/.test(x.textContent) && x.querySelector(".hpGitB"))))) sorun(yer, "Claude'un haberinde “Oraya git” düğmesi çıkmıyor");
    if (!(await g.evaluate(() => /Yapılıyor[^]*Örnek talimat iki/.test((document.querySelector("#hpTlP .tlD") || {}).innerText || "") && [...document.querySelectorAll("#hpTlP .cv")].some(x => /Yazdığınız: “Örnek yazdığım”/.test(x.textContent))))) sorun(yer, "Claude penceresinde yazılan talimat ya da hâli görünmüyor");
    if (await bas("#hpTlP", "Yazdıklarım", 700)) {   /* cevabın devamı aynı işe yazılır (sahte sunucu iletmez, pencere açık kalıp sebebini yazar) */
      if (!(await g.evaluate(() => /Cevap geldi/.test((document.querySelector("#hpTlP .lst") || {}).innerText || "")))) sorun(yer, "Yazdıklarım listesi eksik");
      if (await bas("#hpTlP .lst", "Devamını yaz")) { await g.fill("#hpTlP textarea", "Örnek devam"); await bas("#hpTlP", "Gönder", 1200); if (!(await g.evaluate(() => /kurulu değil/.test((document.querySelector("#hpTlP") || {}).innerText || "")))) sorun(yer, "cevabın devamı gönderilemiyor"); await bas("#hpTlP", "Vazgeç"); } await ac();
    }
    for (const a of ["Eski cevaplar", "Değişiklikler"]) if (await bas("#hpTlP", a, 700)) await bas("#hpTlP", "‹ Geri");
    if (!(await g.evaluate(() => { const k = [...document.querySelectorAll("#hpTlP .cv")].find(x => /Örnek mana/.test(x.textContent)), y = k ? k.innerText : ""; return /Dinle/.test(y) && /Sözler, sayfa 32/.test(y) && /Sorduğum yere dön/.test(y) && !/Evet/.test([...k.querySelectorAll(".dg button")].map(b => b.textContent).join()); }))) sorun(yer, "kitaptan sorulan mananın cevabı eksik çıkıyor (ses, kaynak ya da yer)");
    if (await bas("#hpTlP", "Sorduklarım", 700)) { if (!(await g.evaluate(() => /Örnek mana/.test((document.querySelector("#hpTlP ol") || {}).innerText || "") || [...document.querySelectorAll("#hpTlP ol")].some(o => /Örnek mana/.test(o.innerText))))) sorun(yer, "Sorduklarım listesi boş"); await bas("#hpTlP", "‹ Geri"); }
    const [cl] = await Promise.all([g.waitForEvent("popup", { timeout: 4000 }).catch(() => null), bas("#hpTlP", "Claude'da konuş")]);   /* Claude projesi yeni sekmede; dışarı istek çıkmaz */
    if (!cl) sorun(yer, "“Claude'da konuş” Claude'u açmıyor"); else await cl.close();
    const bosalt = async (k) => {   /* kutudaki çarpı yazıyı siler, "Geri al" geri getirir */
      neresi("Yazıyı boşalt"); const v = () => g.inputValue(k + " textarea"); await g.fill(k + " textarea", "Silinecek yazı"); await g.click(k + " .hpBs", { timeout: 2000 }); const a = await v(), gor = await g.isVisible(k + " .hpBs");
      await bas(k, "Geri al"); if (a || gor || (await v()) !== "Silinecek yazı") sorun(yer, "yazı kutusunun boşaltma çarpısı çalışmıyor (" + k + ")");
    };
    await bosalt("#hpTlP"); await g.fill("#hpTlP textarea", "Örnek talimat"); await bas("#hpTlP", "Listeye ekle"); await ac();
    if (await bas("#hpTlP", "Okuyucular", 1500)) {
      await bas("#hpMs", "＋ Yeni mesaj", 1500); neresi("Yeni mesaj: kişi"); await g.fill("#hpMs .ar input", "Ali Örnek"); await g.waitForTimeout(300); await bas("#hpMs .gv", "Ali Örnek", 900);
      await bosalt("#hpMs"); await g.fill("#hpMs textarea", "Örnek mesaj"); await bas("#hpMs", "Gönder", 1500);
      if (!(await g.evaluate(() => /Örnek mesaj/.test((document.querySelector("#hpMs .gv") || {}).innerText || "")))) sorun(yer, "yazılan mesaj yazışmada görünmüyor");
      /* üstteki aramadan birden fazla kişi ilave edip gönderme */
      neresi("Mesajlar: isim ara"); for (let i = 0; i < 2; i++) await g.click("#hpMs .bs .gr"); await g.fill("#hpMs .ar input", "Örnek"); await g.waitForTimeout(1200);
      const ek = async () => { await g.click("#hpMs .sr:not(.s) .ek", { timeout: 3000 }); await g.waitForTimeout(300); }; await ek(); await ek();
      if (await g.locator("#hpMs .ar .cp button").count() !== 2) sorun(yer, "Mesajlar'da ＋ ile iki kişi ilave edilemiyor");
      if (await bas("#hpMs", "2 kişiye yaz")) { await g.fill("#hpMs textarea", "Örnek toplu mesaj"); await bas("#hpMs", "Gönder", 1500); if (!(await g.evaluate(() => /Mesaj gönderildi[^]*2 kişi[^]*Örnek toplu mesaj/.test((document.querySelector("#hpMs") || {}).innerText || "")))) sorun(yer, "ilave edilen kişilere mesaj gönderilemiyor"); }
      await bas("#hpMs", "Kapat"); if (await g.$("#hpMs, #hpTlP")) sorun(yer, "Mesajlar penceresi kapanmıyor");
    }
    if (/^yönetici:risale-oku/.test(yer)) {   /* kelimeye basılı tut → Claude'a sor → gönder (sahte sunucu Claude'a iletmez, pencere açık kalıp sebebini yazar) */
      neresi("Claude'a sor"); await g.evaluate(() => { const t = [...document.querySelectorAll("button")].find(b => b.textContent.trim() === "Tekrar gösterme" && b.getClientRects().length); if (t) t.click(); }); await g.waitForTimeout(600); const n = await g.evaluate(() => { const p = [...document.querySelectorAll(".sayfa .metinD p")].find(p => { const r = p.getBoundingClientRect(); return r.top > 150 && r.top < innerHeight - 200 && p.textContent.length > 60; }), r = p.getBoundingClientRect(); return [r.left + r.width / 2, r.top + 14]; });
      await g.mouse.move(n[0], n[1]); await g.mouse.down(); await g.waitForTimeout(750); await g.mouse.up(); await g.waitForTimeout(500);
      if (await bas(".aracKutu", "Claude'a sor")) { await bas("#hpTlP", "Sor", 1200); if (!(await g.evaluate(() => /kurulu değil/.test((document.querySelector("#hpTlP") || {}).innerText || "")))) sorun(yer, "Claude'a sor gönderilemiyor"); await bas("#hpTlP", "Vazgeç"); }
      /* dinlerken kelimeye basılı tut → "Okunuşu düzelt" → tarif yaz → kaydet; dinleme sürer, düzeltme telefonda bekler */
      neresi("Okunuşu düzelt"); await g.evaluate(() => rkDinle.menu(27)); await g.waitForSelector("#dinle", { timeout: 4000 }); await g.evaluate(() => { HPSes.al().pause(); const e = document.getElementById("s27"); if (window.rkSayfaAc) rkSayfaAc(e); e.scrollIntoView(); }); await g.waitForTimeout(1200);
      const w = await g.evaluate(() => { for (const p of document.querySelectorAll(".sayfa .metinD p")) { const r = document.createRange(); r.selectNodeContents(p); const k = [...r.getClientRects()].find(k => k.top > 150 && k.bottom < innerHeight - 200 && k.width > 60); if (k) return [k.left + k.width / 2, k.top + k.height / 2]; } return null; });
      if (!w) sorun(yer, "dinlenen sayfada basılacak kelime yok"); else {
        await g.mouse.move(w[0], w[1]); await g.mouse.down(); await g.waitForTimeout(750); await g.mouse.up(); await g.waitForTimeout(600);
        if (!(await g.$(".oknP .kl .s"))) sorun(yer, "dinlerken kelimeye basılı tutunca “Okunuşu düzelt” açılmıyor"); else { await g.fill(".oknP textarea", "Örnek tarif"); await bas(".oknP", "Kaydet", 700); if (await g.$(".oknP") || !(await g.$("#dinle"))) sorun(yer, "okunuş düzeltmesi kaydedilemiyor"); }
      }
      /* düzeltilen kelimenin yeni okunuşu: numune gelir, İyi denir, sahte sunucu Claude'a iletemediği için pencere açık kalıp sebebini yazar */
      neresi("Yeni okunuşlar"); await g.evaluate(() => rkOkunus.yeni()); await g.waitForSelector(".oknP .nu", { timeout: 5000 }).catch(() => sorun(yer, "yeni okunuş numunesi gelmiyor"));
      /* "Doğrusunu yeniden söyle": kaydedince liste işaretiyle yerinde kalır */
      const soy = g.locator(".oknP .nu button:visible", { hasText: "Doğrusunu yeniden söyle" }).first(); if (await g.$(".oknP .nu")) await bas(".oknP", "Olmadı");
      if (await soy.count()) { await soy.click(); const u = g.locator(".oknP").last(); await u.locator("textarea[aria-label='Yazıyla tarif']").fill("Örnek tarif", { timeout: 3000 }); await u.locator("button", { hasText: "Kaydet" }).click(); await g.waitForTimeout(700); if (await g.locator(".oknP").count() !== 1 || !(await g.$(".oknP .nu .ol[aria-pressed=true]"))) sorun(yer, "düzeltme kaydedilince “Yeni okunuşlar” listesi kapanıyor"); } else if (/k=sozler/.test(yer) && await g.$(".oknP .nu")) sorun(yer, "“Doğrusunu yeniden söyle” düğmesi çıkmıyor");
      if (await g.$(".oknP .nu")) { await bas(".oknP", "İyi"); await bas(".oknP", "Gönder", 1200); if (!(await g.evaluate(() => /kurulu değil/.test((document.querySelector(".oknP .du") || {}).textContent || "")))) sorun(yer, "yeni okunuşun cevabı gönderilemiyor"); await g.click(".oknP .kp"); if (await g.$(".oknP")) await g.click(".oknP .kp"); }
    }
  } catch (e) { sorun(yer, "Mesajlar penceresi denenemedi: " + e.message.split("\n")[0].slice(0, 160)); }
  console.log("  " + yer + ": Mesajlar ve Claude penceresi denendi");
}
/* sesli okuma kaydı yerine kısa sessizlik: ses dosyası internetten istenmez */
const SESSIZ = (() => { const n = 8000, b = Buffer.alloc(44 + n, 128); b.write("RIFF", 0); b.writeUInt32LE(36 + n, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(8000, 24); b.writeUInt32LE(8000, 28); b.writeUInt16LE(1, 32); b.writeUInt16LE(8, 34); b.write("data", 36); b.writeUInt32LE(n, 40); return b; })();
async function sayfa(b, dev, adres, o) {
  o = o || {};
  const c = await b.newContext(Object.assign({}, dev, { serviceWorkers: "block", locale: "tr-TR", timezoneId: "Europe/Istanbul" })), yer = (o.yonet ? "yönetici:" : o.veri ? "dolu pano:" : o.pano ? "pano:" : "") + (adres || "(giriş)");
  if (o.pano) await c.addInitScript(() => { try { localStorage.setItem("hp_key", "denetim"); localStorage.setItem("mh_sifre", "denetim"); localStorage.setItem("hp_oku_ad", "Halil Örnek"); localStorage.setItem("hp_oku_yuklu", "1"); sessionStorage.setItem("hp_kur_gec", "1"); } catch (e) {} });
  await c.route("**/*", r => /^(http:\/\/127\.0\.0\.1|data:|blob:)/.test(r.request().url()) ? r.continue() : r.abort());
  await c.route(/^https:\/\/(okuma-ses\.[^/]+|mirrors\.quranicaudio\.com)\/.*\.mp3/, r => r.fulfill({ status: 200, contentType: "audio/wav", headers: { "access-control-allow-origin": "*" }, body: SESSIZ }));
  if (o.veri) { const s = ornek.sunucuKur(process.env.ORNEK_YER);   /* her sayfaya kendi uydurma verisi: düğmeler bir şeyi silse de ötekiler etkilenmez */
    await c.route("https://script.google.com/**", r => { let j; try { j = s.cevap(r.request().postData() || "{}"); } catch (e) { j = { error: "HATA " + e.message }; }
      if (/^HATA|^auth$|Bilinmeyen işlem|is not |of undefined|of null/.test(j && j.error || "")) sorun(yer + (son ? " → “" + son + "” düğmesi" : ""), "sunucu hatası (" + ((/"op":"(\w+)"/.exec(r.request().postData()) || [])[1] || "") + "): " + j.error.slice(0, 160));
      return r.fulfill({ status: 200, contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: JSON.stringify(j) }); }); }
  const g = await c.newPage(); let son = "";
  g.on("dialog", d => (o.veri ? d.accept() : d.dismiss()).catch(() => {}));
  g.on("pageerror", e => { if (!AGDAN.test(e.message)) sorun(yer + (son ? " → “" + son + "” düğmesi" : ""), "program hatası: " + e.message.slice(0, 160) + " " + ((/\/([^/\s]*:\d+):\d+/.exec(e.stack || "") || [])[1] || "")); });
  g.on("response", r => { if (r.status() >= 400 && !/favicon/.test(r.url())) sorun(yer, "bulunamayan dosya: " + r.url().replace(/^.*Kuranhatmi1\//, "")); });
  try {
    if (o.veri && adres === "oku/") for (const a of ["kuran/", "ucaylar/", "cevsen/"]) { await g.goto(TABAN + a, { waitUntil: "load" }); await g.waitForTimeout(2500); }   /* panolar okuma dizinini yazar, okuyucu ekranı ondan dolar */
    await g.goto(TABAN + adres, { waitUntil: "load", timeout: 40000 }); await g.waitForTimeout(o.bekle || 1500);
    const d = await g.evaluate(() => ({ n: document.body.innerText.trim().length, w: document.documentElement.scrollWidth - innerWidth }));
    if (d.n < 10) sorun(yer, "sayfa boş açıldı"); if (d.w > 4) sorun(yer, "sayfa yana taşıyor (" + d.w + " piksel)");
    if (/[?&]hk=/.test(adres) && !(await g.evaluate(() => !!(window.koDinle && document.querySelector("#okKon .dnB"))))) sorun(yer, "Hizbü'l-Kur'an'da Dinle düğmesi yok");
    if (/risale-oku\/\?k=|kuran-oku/.test(adres) && d.n < 3000) sorun(yer, "kitabın yazısı gelmedi (" + d.n + " harf)");
    if (/risale-oku\/\?k=(os)?sozler$/.test(adres) && !o.pano) {   /* Renkli satır açılınca şerit gerçekten görünüyor mu (28.12.2026: "açıldı" yazıyor, şeridin eni 0 kalıyordu) */
      await g.evaluate(() => rkRenkSatir.cevir()); await g.waitForTimeout(1000);
      if (!(await g.evaluate(() => [...document.querySelectorAll("#icerik > .sayfa:not(.kapak) .metinD")].some(m => { const c = getComputedStyle(m, "::before"); return m.style.getPropertyValue("--rs") && parseFloat(c.width) >= m.offsetWidth && parseFloat(c.height) > 20; })))) sorun(yer, "Renkli satır açılınca satırların arkasında renk çıkmıyor");
      await g.evaluate(() => rkRenkSatir.cevir());
    }
    if (o.veri && !o.yonet && adres && !(await g.evaluate(() => /Örnek|Deneme|%[1-9]/.test(document.body.innerText)))) sorun(yer, "gelen veri ekranda görünmüyor");
    if (o.veri && !o.yonet && adres === "oku/") {   /* Gençler özeti Bildirimler'e düşüyor, açılıyor, gencin yazışması açılıyor mu */
      son = "Gençler özeti"; await g.waitForFunction(() => window.HPYon && window.HPGunOz, null, { timeout: 8000 }); await g.evaluate(() => HPYon.bildirimler());
      const r = g.locator(".bl", { hasText: "Gençler özeti" }).last();   /* akşam 9'dan sonra bugünün özeti de vardır; örnek ölçümler dünündür */
      if (!(await r.waitFor({ timeout: 10000 }).then(() => 1, () => 0))) sorun(yer, "Gençler özeti Bildirimler'e düşmüyor");
      else { await r.click(); await g.locator("[data-gm]").first().waitFor({ timeout: 4000 }).catch(() => {});
        const sira = await g.evaluate(() => [...document.querySelectorAll(".yonK .ic h4")].map(x => x.textContent).join(" ")); if (!/tahmin edilenler \(1\).*Okudum” diyenler \(1\).*Hareketsiz olanlar \(1\)/.test(sira)) sorun(yer, "Gençler özetinin sırası bozuk: " + sira);
        if (process.env.RESIM_GENC) await g.screenshot({ path: process.env.RESIM_GENC, fullPage: false });
        await g.locator("[data-gm]").first().click({ timeout: 4000 }).catch(() => sorun(yer, "Gençler özetinde Mesaj düğmesi yok")); if (!(await g.waitForSelector("#hpMs textarea", { timeout: 8000 }).catch(() => null))) sorun(yer, "Gençler özetinden yazışma açılmıyor"); }
      son = ""; await g.goto(TABAN + adres, { waitUntil: "load" }); await g.waitForTimeout(1500);
    }
    if (o.yonet) await yonetDene(g, yer, x => { son = x; });
    else if (o.veri) await panoDene(g, adres, yer, x => { son = x; });
    else if (o.bas) {
      if (adres === "kuran-oku/?iz=serbest&ts=sabah" || adres === "kuran-oku/?iz=serbest&hz=3") {   /* Ezber modu dualarda: Nur Penceresi kaydının yerleri yazıyla tutuyor mu */
        son = "Ezber modu"; await g.evaluate(() => { document.querySelectorAll(".perde").forEach(x => x.remove()); koEzberle.ac(document.querySelector('#icerik .ay[data-v="' + koEv.yerler()[2].no + '"]')); }); if (!(await g.waitForSelector(".emP [data-i=bas]", { timeout: 4000 }).catch(() => null))) sorun(yer, "Ezber modu açılmıyor");
        else { await g.click(".emP [data-v=sayfa]"); const y = await g.textContent(".emP .yr"); if (!/^Sayfa \d+, .*cümle/.test(y)) sorun(yer, "Ezber modunda sayfanın cümleleri çıkmıyor: " + y); }
        son = ""; await g.goto(TABAN + adres, { waitUntil: "load" }); await g.waitForTimeout(1000);
      }
      if (adres === "kuran-oku/?c=1") {   /* Ezber modu: bir ayet, hoca (sahte ses) okur, okuyanın sırası beklenir, bitince pencere çıkar */
        son = "Okuma modları"; const md = await g.evaluate(() => { const a = document.querySelector('#icerik .ay[data-v="1002"]'); HPOkumaMod.ac(a, ""); const n = document.querySelectorAll(".omP .an[data-i]").length; document.querySelectorAll(".perde").forEach(x => x.remove()); return n; }); if (md !== 4) sorun(yer, "Okuma modları penceresinde 4 yerine " + md + " mod var");
        son = "Ezber modu"; await g.evaluate(() => { document.querySelectorAll(".perde").forEach(x => x.remove()); localStorage.setItem("ko_ezberle", JSON.stringify({ t: 1, g: 1, s: "b" })); koEzberle.ac(null); }); await g.waitForSelector(".emP [data-i=bas]", { timeout: 4000 });
        await g.click(".emP [data-v=ayet]"); await g.click(".emP [data-i=bas]"); if (!(await g.waitForSelector(".emP [data-i=bir]", { timeout: 15000 }).catch(() => null))) sorun(yer, "Ezber modu bir ayeti bitiremiyor: " + await g.evaluate(() => (document.querySelector("#ezK .yz") || {}).textContent || "kutu yok"));
        son = ""; await g.goto(TABAN + adres, { waitUntil: "load" }); await g.waitForTimeout(1000);
      }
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
let TABAN = ""; const ornek = require("./ornek.js");
(async () => {
  if (!/^(pano|yonetici)$/.test(process.argv[2])) { dosyaBak(); require("./icerik.js").icerikBak(sorun, m => console.log("NOT " + m)); }
  await new Promise(r => sunucu.listen(0, "127.0.0.1", r)); TABAN = "http://127.0.0.1:" + sunucu.address().port + "/Kuranhatmi1/panolar/";
  const { chromium, devices } = require("playwright"), b = await chromium.launch({ args: ["--no-proxy-server", "--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"] }),   /* yakalanmayan istek olsa da dışarı çıkamaz */
     dev = devices["Pixel 7"];
  const TEK = process.argv[2], IS = BAS.map(a => [a, { bas: 1 }]).concat(AC.map(a => [a, {}]), PANO.map(a => [a, { pano: 1 }]), PANO.concat("oku/", "kendi-sesim/", "kendi-sesim/?tur=1").map(a => [a, { pano: 1, veri: 1, bas: 1 }]), YONETICI.map(a => [a, { pano: 1, veri: 1, yonet: 1 }])).filter(x => TEK === "yonetici" ? x[1].yonet : TEK !== "pano" || x[1].veri && !x[1].yonet && (!process.argv[3] || x[0] === process.argv[3])), top = IS.length;
  await Promise.all([1, 2, 3].map(async () => { while (IS.length) { const x = IS.shift(); await sayfa(b, dev, x[0], x[1]); } }));
  await b.close(); sunucu.close();
  SORUN.forEach(s => console.log("SORUN " + s));
  console.log(top + " açılış denendi.\nSONUÇ: " + (SORUN.length ? SORUN.length + " sorun" : "TEMİZ")); process.exit(SORUN.length ? 1 : 0);
})();
