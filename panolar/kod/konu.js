#!/usr/bin/env node
/* Arama çubuğunun (oku/ara.js) konu listesi: panolar/oku/konu.json
 *   node panolar/kod/konu.js          → listeyi yeniden yazar
 *   node panolar/kod/konu.js --bak    → yazmadan bakar; liste eskiyse çıkış kodu 1 (denetim.js de bakar)
 * Risale metni, içindekiler ya da kitap.js'teki kitap / bölüm listeleri değişince yeniden çalıştırılır.
 * Biçim: { kitap: [{ k: kod, ad, kisa, osm?, a: ilk sayfa, z: son sayfa, yok: [aradaki olmayan sayfalar], b: başlıklar }], cevsen, hizbk, tesb }
 * Başlık: [ad, sayfa, paragraf, harf, uzunluk, tür (0 ana bölüm, 1 alt bölüm, 2 ara başlık), bağlı olduğu bölüm, bilinen adı, başlıkta geçen ama mevzu olmayan kelimeler (konu-mevzu.js)] */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), mevzu = require("./konu-mevzu.js");
const PAN = path.resolve(__dirname, ".."), CIKIS = path.join(PAN, "oku/konu.json");
/* bölümün kitapta yazmayan, herkesin bildiği adı */
const BILINEN = {
  sozler: { "Birinci Söz": "Besmele", "Dördüncü Söz": "Namaz", "Dokuzuncu Söz": "Namaz vakitleri", "Onuncu Söz": "Haşir Risalesi", "Ondokuzuncu Söz": "Risalet-i Ahmediye", "Yirminci Söz": "Mu'cizat-ı Enbiya", "Yirmibirinci Söz": "Namaz ve vesvese",
    "Yirmiikinci Söz": "Tevhid", "Yirmiüçüncü Söz": "İman ve insan", "Yirmibeşinci Söz": "Mu'cizat-ı Kur'aniye", "Yirmialtıncı Söz": "Kader Risalesi", "Yirmiyedinci Söz": "İçtihad Risalesi", "Yirmisekizinci Söz": "Cennet",
    "Yirmidokuzuncu Söz": "Melâike, beka-i ruh ve haşir", "Otuzuncu Söz": "Ene ve Zerre", "Otuzbirinci Söz": "Mi'rac Risalesi", "Otuzüçüncü Söz": "Otuzüç Pencere" },
  mektubat: { "Ondokuzuncu Mektub": "Mu'cizat-ı Ahmediye", "Yirminci Mektub": "Tevhid", "Yirmibirinci Mektub": "Valideyne hürmet", "Yirmiikinci Mektub": "Uhuvvet Risalesi" },
  lemalar: { "Birinci Lem'a": "Hazret-i Yunus'un münacatı", "İkinci Lem'a": "Hazret-i Eyyub'un münacatı", "Dördüncü Lem'a": "Minhac-üs Sünne", "Onbirinci Lem'a": "Mirkat-üs Sünne", "Onüçüncü Lem'a": "Hikmet-ül İstiaze", "Ondokuzuncu Lem'a": "İktisad Risalesi",
    "Yirminci Lem'a": "İhlas Risalesi", "Yirmibirinci Lem'a": "İhlas Risalesi", "Yirmiüçüncü Lem'a": "Tabiat Risalesi", "Yirmidördüncü Lem'a": "Tesettür Risalesi", "Yirmibeşinci Lem'a": "Hastalar Risalesi", "Yirmialtıncı Lem'a": "İhtiyarlar Risalesi", "Otuzuncu Lem'a": "İsm-i A'zam, Esma-i Sitte" },
  sualar: { "Üçüncü Şua": "Münacat Risalesi", "Dördüncü Şua": "Âyet-i Hasbiye Risalesi", "Beşinci Şua": "Deccal ve âhirzaman", "Yedinci Şua": "Âyet-ül Kübra", "Dokuzuncu Şua": "Haşir", "Onbirinci Şua": "Meyve Risalesi", "Onikinci Şua": "Denizli Müdafaası", "Ondördüncü Şua": "Afyon Müdafaası",
    "Onbeşinci Şua": "Elhüccet-üz Zehra", "Sekizinci Şua": "Keramet-i Aleviye" },
  asa: { "Birinci Kısım": "Meyve Risalesi" }
};
/* ara başlıkların bilinen adı: "sayfa|paragraf" */
const BILINEN_ARA = { mektubat: { "398|0": "Ramazan Risalesi", "412|0": "Hücumat-ı Sitte" } };
/* içindekilerde bulunmayan ana bölümler: [ad, sayfa, paragraf, harf, uzunluk]; sonraki ana bölüme kadar olan başlıklar buna bağlanır */
const EK_BOLUM = { sozler: [["Lemaat", 691, 0, 0, 6]] };
const oku = f => fs.readFileSync(path.join(PAN, f), "utf8");
const G = { console, URL }; G.window = G; vm.createContext(G);
["risale-oku/baslik.js", "oku/bolum.js"].forEach(f => vm.runInContext(oku(f), G, { filename: f }));
/* arama ile aynı sadeleştirme (oku/ara.js) */
G.document = { getElementById: () => null, currentScript: null }; G.location = { href: "https://x/panolar/oku/" }; vm.runInContext(oku("oku/ara.js"), G, { filename: "oku/ara.js" });
/* kitap.js'teki listeler: tek yerde dursun diye oradan alınır */
const kitapJs = oku("oku/kitap.js");
const liste = ad => { const m = new RegExp("\\n  var " + ad + " = (\\[[\\s\\S]*?\\]);\\n").exec(kitapJs); if (!m) throw new Error("kitap.js'te " + ad + " bulunamadı"); return JSON.parse(JSON.stringify(vm.runInContext("(" + m[1] + ")", G))); };
const temiz = t => t.replace(/[\u200e\u200f\u202a-\u202e]/g, "").replace(/\s+/g, " ").trim().replace(/^[(\["“]+(?=\S)/, "").replace(/[)\]"”:.]+$/, "").trim();
/* tamamı büyük harfle yazılmış başlık okunaklı olsun: "MOLLA SAİD KİMDİR" → "Molla Said Kimdir" */
const buyuk = t => { const B = (t.match(/[A-ZÇĞİÖŞÜÂÎÛ]/g) || []).length, k = (t.match(/[a-zçğıöşüâîû]/g) || []).length; return B > 3 * k; };
const guzel = t => !buyuk(t) ? t : t.toLocaleLowerCase("tr").replace(/(^|[\s("“\[/-])([a-zçğıöşüâîû])/g, (x, a, b) => a + b.toLocaleUpperCase("tr")).replace(/-(?:[İIÜU]|Yı|Yi|[ÜUİ][a-zçğış])(?= |$)/g, x => x.toLocaleLowerCase("tr")).replace(/ (?:Ve|İle|Veya) /g, x => x.toLocaleLowerCase("tr"));
function yap() {
  const O = { kitap: [], cevsen: liste("BOLUM"), hizbk: liste("HKB"), tesb: liste("TESB") };
  const osm = liste("RISALE_OSM"), basliklar = [];
  liste("RISALE").concat(osm).filter(b => b.hazir).forEach(b => {
    const v = JSON.parse(oku("risale-oku/veri/" + b.kod + ".json")), S = v.sayfalar.map(f => f.s), cilt = S.filter(s => s < 2000), k = { k: b.kod, ad: b.ad, kisa: b.kisa || b.ad, a: Math.min(...cilt), z: Math.floor(Math.max(...cilt)), yok: [], b: [] };
    for (let s = k.a; s <= k.z; s++) if (S.indexOf(s) < 0) k.yok.push(s);
    O.kitap.push(k); if (osm.indexOf(b) >= 0) { k.osm = 1; return; }   /* konular Latince nüshadan açılır */
    const Y = G.HPBaslik.yerler(v), gor = {}, B = BILINEN[b.kod] || {};
    (function gez(A, d, ust) {
      (A || []).forEach(n => {
        const y = Y.get(n) || { s: n.s, ix: 0, off: 0, son: 1 }, ad = guzel(n.ad.replace(/^(\d+)\.(?=\S)/, "$1. "));
        gor[y.s + "|" + y.ix] = 1;
        if (!/^(fihrist|içindekiler)/i.test(n.ad)) k.b.push([ad, y.s, y.ix, y.off, y.son - y.off, d ? 1 : 0, ust].concat(!d && B[n.ad] ? [B[n.ad]] : (BILINEN_ARA[b.kod] || {})[y.s + "|" + y.ix] || []));
        gez(n.alt, d + 1, ust ? ust : ad);
      });
    })(v.icindekiler, 0, "");
    const son = (v.icindekiler || []).filter(n => /^(fihrist|içindekiler)/i.test(n.ad)).map(n => n.s)[0] || 1e9;
    v.sayfalar.forEach(f => f.m.forEach((p, ix) => {
      if (f.kapak || f.s >= son || gor[f.s + "|" + ix]) return;
      const x = G.HPBaslik.bul(p); if (!x || !x.tam) return;
      const ad = guzel(temiz(p)); if (ad.length < 4) return;
      const ek = (EK_BOLUM[b.kod] || []).filter(e => e[1] <= f.s && !(v.icindekiler || []).some(n => n.s > e[1] && n.s <= f.s))[0], ust = ek ? ek[0] : G.HPBolum.ad(v, b.kod, f.s, ix), bil = (BILINEN_ARA[b.kod] || {})[f.s + "|" + ix];
      k.b.push([ad, f.s, ix, 0, x.n, 2, ust === v.ad ? "" : ust].concat(bil ? [bil] : []));
    }));
    (EK_BOLUM[b.kod] || []).forEach(e => k.b.push(e.concat([0, ""])));
    k.b.sort((x, y) => x[1] - y[1] || x[2] - y[2] || x[3] - y[3]);
    k.b.forEach(x => { const h = G.HPAra.hazirla(x[0]); basliklar.push(h.a); if (!x[5]) return; const y = mevzu(h.a, h.n); if (y) { x[7] = x[7] || ""; x[8] = y; } });
    Object.keys(BILINEN_ARA[b.kod] || {}).forEach(y => { if (!k.b.some(x => x[1] + "|" + x[2] === y && x[7])) throw new Error(b.kod + ": " + y + " başlık değil"); });
    Object.keys(B).forEach(ad => { if (!k.b.some(x => x[7] === B[ad])) throw new Error(b.kod + ": “" + ad + "” içindekilerde yok"); });
  });
  mevzu.YAN.forEach(y => { if (!basliklar.some(a => a.includes(y[0]))) console.warn("konu-mevzu.js: başlıklarda bulunamadı: " + y[0]); });
  return JSON.stringify(O).replace(/\{"k":/g, "\n$&") + "\n";
}
const guncel = () => { try { return fs.readFileSync(CIKIS, "utf8") === yap(); } catch (e) { return false; } };
module.exports = { yap, guncel };
if (require.main === module) {
  if (process.argv[2] === "--bak") { const g = guncel(); console.log(g ? "konu.json güncel" : "konu.json eskimiş: node panolar/kod/konu.js"); process.exit(g ? 0 : 1); }
  const y = yap(); fs.writeFileSync(CIKIS, y); console.log("konu.json yazıldı, " + Math.round(Buffer.byteLength(y) / 1024) + " KB");
}
