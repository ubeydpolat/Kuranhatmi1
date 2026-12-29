#!/usr/bin/env node
/* Canlı işleyiş denetimi: uygulamanın internetteki hâli, sunucu, ses kayıtları ve namaz vakitleri çalışıyor mu?
 *   node panolar/kod/canli.js        (depo kökünde, güncel main; curl gerekir)
 * Yalnız okur: dosyaları ister, sunucuya da yalnız herkese açık ayarı ({"op":"okuAyar"}) sorar. Kayıt oluşturan hiçbir istek göndermez.
 * "ULAŞILAMADI": bu bilgisayarın ağı o adrese izin vermiyor demektir; uygulamanın bozuk olduğunu göstermez.
 * Son satır "SONUÇ: TEMİZ" ya da "SONUÇ: n sorun". Sorun varsa çıkış kodu 1. */
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), crypto = require("crypto"), { execFileSync, spawnSync } = require("child_process");
const KOK = path.resolve(__dirname, "../.."), PAN = path.join(KOK, "panolar"), SITE = "https://ubeydpolat.github.io/Kuranhatmi1/panolar/", GEC = fs.mkdtempSync(path.join(os.tmpdir(), "canli-")), SORUN = [], NOT = [];
const kisa = L => L.slice(0, 15).join(", ") + (L.length > 15 ? " … (toplam " + L.length + ")" : ""), oku = y => fs.readFileSync(path.join(PAN, y), "utf8");
/* İstekleri birlikte gönderir. L: [{ u: adres, d: dosya | yok, bas: 1 → yalnız başlık }] → { adres: { kod, boy } }; başarısız olan iki kez daha denenir */
function iste(L, ek) {
  const S = {}; let kalan = L;
  for (let i = 0; i < 3 && kalan.length; i++) {
    if (i) execFileSync("sleep", ["5"]);
    const c = path.join(GEC, "istek"); fs.writeFileSync(c, kalan.map(x => 'url = "' + x.u + '"\noutput = "' + (x.d || "/dev/null") + '"').join("\n"));
    const r = spawnSync("curl", ["-sL", "-Z", "--parallel-max", "12", "--compressed", "-m", "90", "-K", c, "-w", "%{http_code} %header{content-length} %{url}\n"].concat(ek || []), { encoding: "utf8", maxBuffer: 1 << 26 });
    (r.stdout || "").split("\n").forEach(s => { const m = /^(\d{3}) (\d*) (\S+)$/.exec(s); if (m) S[m[3]] = { kod: +m[1], boy: +m[2] || 0 }; });
    kalan = kalan.filter(x => !S[x.u] || S[x.u].kod !== 200);
  }
  return S;
}
/* 0: ağ izni yok ya da bağlantı kurulamadı */
const kopuk = (ad, kod) => { if (kod) return false; NOT.push("ULAŞILAMADI: " + ad); return true; };

/* 1. İnternetteki dosyalar depodakiyle aynı mı (son birleştirme 20 dakikadan yeniyse site daha tazelenmemiş olabilir) */
function site() {
  const git = (...a) => execFileSync("git", ["-C", KOK].concat(a), { encoding: "utf8" });
  if (Date.now() / 1000 - +git("log", "-1", "--format=%ct") < 1200) NOT.push("son değişiklik 20 dakikadan yeni: internetteki dosyalar daha tazelenmemiş olabilir");
  const D = git("ls-files", "-z", "panolar").split("\0").filter(f => f && !/^panolar\/(kod|risale-oku\/ses\/[a-z]+)\//.test(f)).map(f => f.slice(8));
  const L = D.map((y, i) => ({ y: y, u: SITE + y.split("/").map(encodeURIComponent).join("/"), d: path.join(GEC, "d" + i) })), S = iste(L), yok = [], fark = [];
  if (!L.some(x => S[x.u] && S[x.u].kod) && !kopuk("uygulamanın sitesi", 0)) return; if (NOT.some(n => /uygulamanın sitesi/.test(n))) return;
  const oz = f => crypto.createHash("sha1").update(fs.readFileSync(f)).digest("hex");
  L.forEach(x => { const s = S[x.u]; if (!s || s.kod !== 200) yok.push(x.y + " (" + (s ? s.kod : 0) + ")"); else if (oz(x.d) !== oz(path.join(PAN, x.y))) fark.push(x.y); });
  if (yok.length) SORUN.push("internette açılmayan dosyalar: " + kisa(yok)); if (fark.length) SORUN.push("internetteki hâli eski ya da farklı dosyalar: " + kisa(fark));
  console.log("  site: " + L.length + " dosya karşılaştırıldı");
}
/* 2. Sunucu (Apps Script): herkese açık ayar sorusuna cevap veriyor mu */
function sunucu() {
  const u = (/"(https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec)"/.exec(oku("kuran-oku/index.html")) || [])[1]; if (!u) return SORUN.push("sunucunun adresi kuran-oku/index.html içinde bulunamadı");
  let kod = 0, son = "", sn = 0;
  for (let i = 0; i < 3; i++) {
    if (i) execFileSync("sleep", ["10"]);
    const r = spawnSync("curl", ["-sL", "-m", "60", "-H", "Content-Type: text/plain;charset=utf-8", "-d", '{"op":"okuAyar"}', "-w", "\n%{http_code} %{time_total}", u], { encoding: "utf8" }), m = /^([\s\S]*)\n(\d{3}) ([\d.]+)$/.exec(r.stdout || "");
    if (!m) continue; kod = +m[2]; sn = +m[3]; son = m[1]; let j = null; try { j = JSON.parse(son); } catch (e) {}
    if (kod === 200 && j && !j.error && j.yn) { console.log("  sunucu: cevap " + sn.toFixed(1) + " sn"); if (sn > 20) SORUN.push("sunucu çok yavaş: " + sn.toFixed(0) + " sn"); return; }
  }
  if (!kopuk("sunucu (script.google.com)", kod)) SORUN.push("sunucu doğru cevap vermiyor (" + kod + "): " + son.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 160));
}
/* 3. Ses kayıtları: listedeki her sayfanın kaydı depoda, boyu kelime zamanlarının süresine uygun (64 kbit: saniyesi 8000 bayt) */
function ses() {
  const depo = (/DEPO = "(https:[^"]+)"/.exec(oku("risale-oku/dinle.js")) || [])[1], L = JSON.parse(oku("risale-oku/ses/liste.json")); if (!depo) return SORUN.push("ses deposunun adresi dinle.js içinde bulunamadı");
  const sur = (/ SUR = "(\?v=\d+)"/.exec(oku("risale-oku/dinle.js")) || ["", ""])[1];   /* yenilenen kayıt yalnız bu sayıyla gelir (dinle.js) */
  const X = Object.keys(L).filter(k => k !== "yer" && k !== "ek" && !/^os/.test(k)).flatMap(k => L[k].map(s => ({ k: k, s: s, u: depo + k + "/" + s + ".mp3" + sur }))), S = iste(X, ["-I"]), yok = [], kis = [];
  if (!X.some(x => S[x.u] && S[x.u].kod)) return kopuk("ses deposu", 0);
  X.forEach(x => {
    const c = S[x.u], ad = x.k + " " + x.s; if (!c || c.kod !== 200) return yok.push(ad + " (" + (c ? c.kod : 0) + ")");
    let sn = 0; try { JSON.parse(oku("risale-oku/ses/" + x.k + "/" + x.s + ".json")).k.forEach(z => { sn = Math.max(sn, z[4]); }); } catch (e) { return; }   /* eksik zaman dosyasını icerik.js yazar */
    if (c.boy < sn * 7800) kis.push(ad);
  });
  if (yok.length) SORUN.push("açılmayan ses kayıtları: " + kisa(yok)); if (kis.length) SORUN.push("yarım kalmış olabilecek ses kayıtları: " + kisa(kis));
  console.log("  ses: " + X.length + " kayıt soruldu");
}
/* 4. Namaz vakitleri: kaynağın İstanbul (9541) cevabında bugün var mı */
function vakit() {
  const u = "https://ezanvakti.emushaf.net/vakitler/9541", d = path.join(GEC, "vakit"), s = iste([{ u: u, d: d }])[u] || { kod: 0 }; if (kopuk("namaz vakitleri (ezanvakti.emushaf.net)", s.kod)) return;
  const p = new Intl.DateTimeFormat("tr-TR", { timeZone: "Europe/Istanbul", day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date()); let j = null; try { j = JSON.parse(fs.readFileSync(d, "utf8")); } catch (e) {}
  const b = Array.isArray(j) && j.find(x => x.MiladiTarihKisa === p);
  if (s.kod !== 200 || !b || !["Imsak", "Gunes", "Ogle", "Ikindi", "Aksam", "Yatsi"].every(k => /^\d\d:\d\d$/.test(b[k]))) SORUN.push("namaz vakitleri gelmiyor (" + s.kod + ", bugün: " + (b ? "var" : "yok") + ")"); else console.log("  vakit: bugünün vakitleri var");
}
[site, sunucu, ses, vakit].forEach(f => { try { f(); } catch (e) { SORUN.push(f.name + " denetimi yarıda kaldı: " + e.message.slice(0, 160)); } });
fs.rmSync(GEC, { recursive: true, force: true });
NOT.forEach(n => console.log("NOT " + n)); SORUN.forEach(s => console.log("SORUN " + s));
console.log("SONUÇ: " + (SORUN.length ? SORUN.length + " sorun" : "TEMİZ")); process.exit(SORUN.length ? 1 : 0);
