/* Örnek sunucu (denetim.js kullanır): yönetici panoları, gerçek veriye ve şifreye dokunmadan DOLU hâliyle denensin.
 * Buradaki bütün isimler ve telefonlar uydurmadır; bu dosyaya gerçek kişi bilgisi YAZMA (depo herkese açık).
 * Depodaki sunucu kodu (Hatimyeral.gs, Mubarekhatim.gs) bu bilgisayarda, sahte bir Drive ile çalıştırılır; dışarı istek çıkmaz.
 * Kodu depoda olmayan pano işlemleri (load, getFile, write, putFile, rev, rehber, drive, sayac, okumaOzet) burada taklit edilir. */
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm"), crypto = require("crypto");
const AN = "denetim", GUN = 864e5;
const ONAD = ["Ali", "Ayşe", "Bekir", "Cemile", "Davut", "Elif", "Fâtıma", "Halil", "İdris", "Işıl", "Kâzım", "Lâle", "Muhammed Emin", "Nurgül", "Ömer", "Şükrü", "Ümmügülsüm", "Yâsin", "Zeynep", "Çağrı"], SOY = ["Örnek", "Deneme", "Numune", "Misal", "Farazî"];
const KISI = []; SOY.forEach(s => ONAD.forEach(a => KISI.push(a + " " + s)));
const AD = i => KISI[((i % 100) + 100) % 100], TEL = i => "0500000" + String(1000 + i % 100), once = g => new Date(Date.now() - g * GUN).toISOString();
const tr = t => { const [y, a, g] = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(t).split("-"); return g + "." + a + "." + y; };

function veri() {
  const tel = {}; KISI.slice(0, 80).forEach((k, i) => { tel[k] = TEL(i); });
  /* Yer sahibi biçimleri: tek kişi, aracıyla, iki yarım, bir yarısı boş, boş */
  const hucre = i => i % 17 === 5 ? AD(i) + " (" + AD(i + 31) + ")" : i % 23 === 7 ? AD(i) + " / " + AD(i + 13) : i % 29 === 11 ? AD(i) + " / Boş" : AD(i);
  const kol = (n, dolu) => Array.from({ length: 30 }, (_, r) => r < dolu ? hucre(n * 30 + r) : "Boş");
  const basliklar = ["1. Hatim", "2. Hatim", "3. Hatim", "Aylık Kur'an Hatmi", "Haftalık Kur'an Hatmi", "Örnek Grubu", "4. Hatim"], hatimler = [30, 30, 28, 30, 22, 30, 9].map((d, c) => kol(c, d));
  const kuran = {
    basliklar: basliklar, hatimler: hatimler, hatirlatmalar: ["Örnek hatırlatma yazısı"], kurallar: ["Örnek kural, denetim içindir"], telefonlar: tel, digerIsimler: KISI.slice(85), silinenler: [{ tur: "kural", neden: "elle", veri: { metin: "Silinen örnek kural" }, t: once(3) }],
    yedekler: [{ t: once(2), ad: "Örnek yedek", basliklar: basliklar, hatimler: hatimler }], gecmis: Array.from({ length: 12 }, (_, i) => ({ t: once(i / 3), m: "1. Hatim " + (i + 1) + ". cüz: " + AD(i) + " → " + AD(i + 1) })),
    geri: Array.from({ length: 4 }, (_, i) => ({ id: "ornek" + i, t: once(i), m: "1. Hatim " + (i + 1) + ". cüz: " + AD(i + 1) + " → " + AD(i), cells: [[0, i, AD(i + 1)]].map(x => [i, x[2], AD(i)]), cols: basliklar.length, basliklar: basliklar })),
    dugmeler: { sira: { araclar: ["peopleBtn", "bulkBtn", "copyBtn", "backupBtn", "zipBtn", "logBtn"] }, dugme: { undoBtn: { boy: "s" } } }, limitli: [{ t: once(1), metin: "En az 10. Cüz" }], mesajSablonu: "Selâmün aleyküm.\n{cuzler} okuma yeriniz", mesajSablonu2: "Selâmün aleyküm. Örnek yazı",
    gonderim: { [AD(0)]: { tablo: once(2), mesaj: once(1) }, [AD(1)]: { takvim: once(5) } }, kisiGruplari: [{ ad: "Örnek", uyeler: [AD(0), AD(1), AD(2)] }], mesajTaslaklari: [{ ad: "Örnek taslak", metin: "Örnek yazı" }], mesajKaydi: { "Sabah yazısı (gün hatmi)": { [AD(0)]: once(1).slice(0, 16).replace("T", " ") } }
  };
  const U = { "ayarlar/mesaj": { sablon: "", s2: 1 }, "ayarlar/havuz": { kisi: "Örnek Havuz" }, "ayarlar/isteyene": { L: [{ tur: "sayfa", cuz: 7, bas: 11, son: 20, kisi: AD(7) }] }, "ayarlar/ortakMesaj": { genel: "Selâmün aleyküm.", taslaklar: [{ ad: "Örnek", metin: "Selâmün aleyküm.\n{yerler}" }], s: 1 }, "ayarlar/ortakKayit": { v: { "Sabah yazısı": { [AD(1)]: once(1).slice(0, 16).replace("T", " ") } } }, "ayarlar/ayriKisiler": { v: { [AD(3) + "\x01" + AD(23)]: 1 } },
    "rehber/telefonlar": { liste: tel, guncelleme: once(1) }, "rehber/digerIsimler": { liste: KISI.slice(85), guncelleme: once(1) }, "gruplar/ornek1": { ad: "Örnek", uyeler: KISI.slice(0, 12), t: once(9) }, "mesajlar/2026-12-11": { gonderilen: { [AD(0)]: once(1) } }, "notlar/ornek1": { metin: "Örnek not", t: once(2), u: once(2) },
    "kurallar/ornek1": { metin: "Örnek kural", t: once(8), u: once(8) }, "silinenler/ornek1": { neden: "elle", t: once(3), tur: "kural", veri: { metin: "Silinen kural" } } };
  let n = 0; const ver = o => { U["verilen/ornek" + (++n)] = o; };
  for (let c = 1; c <= 8; c++) ver({ tur: "cuz", cuz: c, kisi: AD(c) });
  [[9, 1, 10], [9, 11, 20], [10, 1, 7], [11, 5, 12], [12, 1, 20], [13, 1, 5]].forEach((x, i) => ver({ tur: "sayfa", cuz: x[0], bas: x[1], son: x[2], kisi: AD(40 + i) }));
  [36, 44, 48, 55, 56, 67, 78, 112].forEach((s, i) => ver(Object.assign({ tur: "sure", sure: s, kisi: AD(55 + i) }, i === 2 ? { kendi: true } : {})));
  for (let i = 0; i < 12; i++) U["gecmis/ornek" + i] = { baslik: AD(i) + " · yer verildi", ekle: [{ tur: "sayfa", cuz: 5, bas: 1, son: 10, kisi: AD(i) }], sil: [], kaynak: ["elle", "komut", "geri", "uygulama"][i % 4], t: once(i / 2) };
  U["arsiv/ornek1"] = { ad: "Örnek arşiv", tarih: once(20), kayitlar: [{ tur: "sure", sure: 36, kisi: AD(5) }, { tur: "cuz", cuz: 26, kisi: AD(6) }] };
  const BOL = ["İstiğfar Sureler", "Cevşen 1", "Cevşen 2", "E. kudsiye 1", "E. kudsiye 2", "D. Nur 1", "D. Nur 2", "Sekine", "M kuran 1", "M kuran 2", "Tahmidiye", "H. hülasa 1", "H. hülasa 2", "Örnek bölüm"], liste = d => ({ baslangic: tr(Date.now() - 40 * GUN), yon: 1, gruplar: ["1. Grup", "2. Grup", "3. Grup"], satirlar: BOL.map((b, s) => ({ bolum: b, isimler: [0, 1, 2].map(g => g === 2 && s > d ? "" : AD(g * 14 + s + 7)) })), bolme: { 3: [14, 15] } });
  const C = { "liste/aktif": liste(8), "komutlar/1796290571914": { islem: "Örnek işlem", soz: "Örnek", t: once(4) }, "ayarlar/genel": { onay: true }, "ayarlar/mesaj": { taslaklar: [{ ad: "Örnek", metin: "" }] }, "rehber/telefonlar": { liste: tel, guncelleme: once(1) }, "rehber/digerIsimler": { liste: KISI.slice(85), guncelleme: once(1) }, "mesajlar/2026-12-03": { gonderilen: { [AD(7)]: once(1) } } };
  for (let i = 1; i < 6; i++) C["gecmis/" + (1796290571914 + i)] = { baslik: "Değişti: 1. Grup · " + BOL[i] + ": " + AD(i), onceki: liste(i), t: once(i) };
  C["yedekler/1796290571914"] = { ad: "Örnek yedek", t: once(6), veri: liste(5) };
  const talep = [["aksaklik", "", "Örnek aksaklık yazısı\n\n— Uygulamanın eklediği bilgiler —\nEkran: okuma ana ekranı"], ["talep", "kuran", "Yerini bırakmak istiyor"], ["kayit", "ucaylar", "Yer aldı"], ["birak", "cevsen", "Bıraktı"], ["ortak", "", "Tahmidiye"], ["genc", "", "Bir süredir okumuyor"], ["gorev", "", "Örnek hatırlatma"]]
    .map((x, i) => ({ id: "tornek" + i, t: once(i / 5), tur: x[0], pano: x[1], isim: x[0] === "gorev" ? "" : AD(i), yer: "1. Hatim, " + (i + 1) + ". cüz", konu: x[0] === "gorev" ? "📌 Örnek" : AD(i), metin: x[2], gor: i > 2, bitti: i > 1 && x[0] !== "genc" }))
    .concat({ id: "tornekGit", t: once(.02), tur: "gorev", pano: "", isim: "", yer: "", konu: "📌 Örnek hatırlatma", metin: "Uydurma haber", git: "oku/#git=bugun", is: "cmsg_ornekornek1", ts: "Örnek yazdığım", gor: false, bitti: true })   /* altında "Oraya git" çıkmalı */
    .concat({ id: "tornekMana", t: once(.03), tur: "gorev", pano: "", isim: "", yer: "", konu: "📌 Örnek mana", metin: "Uydurma cevap. Soru işareti olsa da Evet / Hayır çıkmaz, değil mi?", git: "risale-oku/?k=sozler&s=6&ix=1&off=0&len=4&yn=1", gor: false, bitti: true, mana: { s: "Burada ne anlatılıyor?", y: "Sözler, sayfa 6", m: "Örnek seçim", ses: "mana-ses-ornek.mp3", kay: [{ y: "Sözler, sayfa 32", git: "risale-oku/?k=sozler&s=32" }] } })   /* kitaptan sorulan mananın cevabı */
    .concat({ id: "tornekSoru", t: once(.01), tur: "gorev", pano: "", isim: "", yer: "", konu: "📌 Örnek soru", metin: "Uydurma onay sorusu", gor: false, bitti: true, onay: { s: "Örnek değişiklik yapılsın mı?", is: "cmsg_ornek" } });   /* cevap bekleyen Claude sorusu: Mesajlar düğmesinde düğmeleriyle çıkmalı */
  const giris = {}, okundu = {}; for (let i = 0; i < 20; i++) { const g = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(Date.now() - 3600e3); giris[AD(i).toLowerCase()] = { ad: AD(i), ilk: once(9), son: once(.04), n: 5, yk: [{ p: { t: once(.04), v: "1.0.8" } }, { a: { t: once(.04) } }, { t: { t: once(.04) } }, undefined][i % 4], og: { [g]: [{ b: Date.now() - 36e5, s: Date.now() - 30e5 }] } }; okundu["kuran|" + AD(i).toLowerCase() + "|" + i] = { ad: AD(i), pano: "kuran", yer: (i + 1) + ". cüz", e: Math.floor(Date.now() / GUN), t: Date.now() - i * 6e5 }; }
  const kendiSes = { id: "ornek", is: "", bilgi: "Örnek bilgi", L: [{ id: "bir", ar: "مِنْ بَعْدِ", tr: "mim ba'di", konu: "İklab", not: "Örnek not", ay: "2:27" }, { id: "iki", ar: "قُلْ", tr: "kul", konu: "Örnek" }] };
  const kendiTur = { id: "ornektur", is: "", bilgi: "Örnek bilgi", L: [0, 1].map(i => ({ id: "ayet-" + i, yer: "Örnek yer " + (i + 1), ar: "وَجَٓاءَتْ سَكْرَةُ الْمَوْتِ بِالْحَقِّ ۜ ذٰلِكَ", not: "Örnek not", sesler: ["Önceki", "Yenisi"].map(a => ({ ad: a, v: "" })) })) };
  /* Gençler takibi: biri dün yerini okumuş, biri okumadan "Okudum" demiş, birinin okuduğu görülmemiş (günlük özet, Bildirimler'deki "Gençler özeti") */
  const gn = Math.floor((Date.now() + 108e5) / GUN) - 1, gk = i => AD(i).toLocaleLowerCase("tr").replace(/ö/g, "o").replace(/ş/g, "s").replace(/ı/g, "i") + "|";
  const olcum = (e, pg) => [{ id: "ornek", pano: "ucaylar", y: "u" + gn, yer: "Üç Aylar yerleriniz", gs: gn, ge: gn, b: gn * GUN + 36e6, s: gn * GUN + 36e6 + e * 1e3, e: e, h: 0, c: 0, d: 0, son: 1, ok: 1, pg: [[pg, 90], [pg, 90]] }];
  const genc = { L: Object.fromEntries([2, 4, 0].map(i => [gk(i), { ad: AD(i), t: Date.now() - 9 * GUN, hiz: 90 }])), K: { [gk(4)]: olcum(20, 10), [gk(0)]: olcum(600, 300) } };
  const numune = { id: "ornek", is: "cmsg_ornekornek1", L: [{ kod: "sozler", s: 27, ix: 0, off: 0, len: 4, metin: "Örnek kelime", sy: "Sözler, sayfa 27", n: 27, v: "?v=1", t0: 0.1, t1: 0.6, ses: "" }] };   /* "Okunuşu düzelt"in yeni okunuşu */
  const talimat = [["basladi", "Örnek talimat iki"], ["cevap", "Örnek yazdığım"]].map((x, i) => ({ no: String(i).repeat(32), t: once(i / 9), m: x[1], y: "Örnek yer", d: x[0], dt: once(i / 9), is: "cmsg_ornekornek1" }));   /* uygulamadan yazılanlar ("Yazdıklarım") */
  return { "talimatlar.json": talimat, "mana-ses-ornek.mp3": "ID3", "okunus-numune-ornek.json": numune, "okuma-genc.json": genc, "kendi-sesim-liste.json": kendiSes, "kendi-sesim-tur.json": kendiTur, "kuran.json": kuran, "ucaylar.json": { docs: U }, "cevsen.json": { docs: C }, "talepler.json": talep, "okuma-giris.json": giris, "okuma-kayit.json": okundu, "okuma-sahsi.json": { K: Object.fromEntries(KISI.slice(0, 6).map((ad, i) => [ad.toLowerCase() + "|", { ad: ad, z: Date.now() - i * 36e5, D: [], no: i % 3 + 1, pos: i === 5 ? 604 : i * 97, hb: Math.floor(Date.now() / GUN) - 20 + i, son: i === 4 ? 0 : Math.floor(Date.now() / GUN) - i, bit: Math.floor(Date.now() / GUN) + 10, tm: i === 5 ? 1 : 0 }])) }, "hizbulkuran.json": { gruplar: ["1. Grup"], isim: [KISI.slice(0, 20)], tel: tel, gecmis: [] },
    "ortak-okuma.json": [{ id: "oornek1", tur: "tefriciye", ad: "Salât-ı Tefriciye", hedef: 4444, not: "", say: 1200, tamam: 0, acik: true, t: once(5), alanlar: KISI.slice(0, 9).map((a, i) => ({ c: "cihaz" + i, ad: a, t: once(4), n: 47, o: i % 2 ? 47 : 10, okT: once(1) })) }] };
}

/* yer: verilirse uydurma veri yerine o klasördeki aynı adlı dosyalar kullanılır (yalnız elle deneme için, depoya konmaz) */
function sunucuKur(yer) {
  const D = {}, PR = { veri_klasoru: "k", talimat_acik: JSON.stringify([{ t: once(0), m: "Örnek talimat iki", d: "basladi", dt: once(0), is: "cmsg_ornekornek1" }]) }, CA = {}, rev = {}; let no = 0;
  const dosya = (ad, s) => D[ad] = { getId: () => ad, getName: () => ad, isTrashed: () => false, setTrashed: () => { delete D[ad]; }, getSize: () => s.length, setContent: x => { s = String(x); }, getBlob: () => ({ getDataAsString: () => s, getBytes: () => [...Buffer.from(s)] }), oku: () => s };
  const V = veri(); Object.keys(V).forEach(k => { const f = yer && path.join(yer, k); dosya(k, f && fs.existsSync(f) ? fs.readFileSync(f, "utf8") : typeof V[k] === "string" ? V[k] : JSON.stringify(V[k])); });
  /* okuyucu ses kaydının parçası (Hatimyeral: duyuruSes_) */
  const sesDosya = b => { const ad = b.getName(), id = ad + "#" + (++no), t = Date.now(); return D[id] = { getId: () => id, getName: () => ad, isTrashed: () => !D[id], setTrashed: () => { delete D[id]; }, getSize: () => b.getBytes().length, getBlob: () => b, getDateCreated: () => new Date(t) }; };
  const it = L => ({ hasNext: () => L.length > 0, next: () => L.shift() }), kl = { isTrashed: () => false, getId: () => "k", createFile: (a, s) => typeof a === "object" ? sesDosya(a) : dosya(a, String(s)), createFolder: () => kl, getFilesByName: a => it(Object.keys(D).filter(k => k === a || k.startsWith(a + "#")).map(k => D[k])), getFoldersByName: () => it([kl]), searchFiles: q => { const m = /title contains "([^"]+)"/.exec(q); return it(m ? Object.keys(D).filter(k => k.startsWith(m[1])).map(k => D[k]) : []); }, getFiles: () => it(Object.keys(D).filter(k => k.includes("#")).map(k => D[k])) };
  const cikti = s => ({ getContent: () => s, setMimeType() { return this; } });
  const bicim = (d, z, f) => { const p = {}; new Intl.DateTimeFormat("en-GB", { timeZone: z, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(new Date(d)).forEach(x => { p[x.type] = x.value; }); const u = new Date(Date.UTC(+p.year, p.month - 1, +p.day)).getUTCDay() || 7;
    return f.replace(/'([^']*)'|yyyy|yy|MM|dd|HH|mm|ss|M|d|H|u/g, (t, h) => h != null ? h : { yyyy: p.year, yy: p.year.slice(2), MM: p.month, dd: p.day, HH: p.hour, mm: p.minute, ss: p.second, M: String(+p.month), d: String(+p.day), H: String(+p.hour), u: String(u) }[t]); };
  const dizin = () => D["okuma-dizini.json"] ? JSON.parse(D["okuma-dizini.json"].oku()) : {};
  const pano = q => {   /* depoda olmayan pano sunucusunun taklidi */
    const P = ["kuran", "ucaylar", "cevsen"].includes(q.pano) ? q.pano : "kuran", r = rev[P] || (rev[P] = "1"), S = () => JSON.parse(D[P + ".json"].oku());
    if (q.op === "okuBul") {   /* okuyucu ekranı şifresiz sorar */
      const L = [], ara = String(q.ad || "").toLocaleLowerCase("tr"); let ad = "";
      ["kuran", "ucaylar", "cevsen"].forEach(p => { const m = (dizin()[p] || {}).m || {}; Object.keys(m).forEach(i => { const x = m[i]; if (q.t ? x.t === q.t : x.ad.toLocaleLowerCase("tr") === ara) { ad = x.ad; x.L.forEach(y => L.push({ pano: p, ek: y.ek, q: y.q })); } }); });
      return L.length ? { ad: ad, L: L } : { yok: 1 };
    }
    if (q.k !== AN) return { error: "auth" };
    if (q.op === "okuDizin") { const d = dizin(); d[q.pano] = { t: Date.now(), m: q.m }; dosya("okuma-dizini.json", JSON.stringify(d)); return { ok: true }; }
    if (q.op === "rev") return { rev: r }; if (q.op === "load") return { rev: r, docs: P === "kuran" ? {} : S().docs }; if (q.op === "getFile") return { rev: r, text: D["kuran.json"].oku() };
    if (q.op === "putFile") { JSON.parse(q.text); D["kuran.json"].setContent(q.text); return { rev: rev.kuran = String(++no + 1) }; }
    if (q.op === "write") { const s = S(); (q.ops || []).forEach(o => { if (o.t === "delete") delete s.docs[o.p]; else s.docs[o.p] = o.t === "update" ? Object.assign({}, s.docs[o.p], o.d) : o.d; }); D[P + ".json"].setContent(JSON.stringify(s)); return { rev: rev[P] = String(++no + 1) }; }
    if (q.op === "rehber") return { list: KISI.slice(0, 80).map((k, i) => ({ ad: k, tel: TEL(i) })) }; if (q.op === "drive") return { result: { files: [] } };
    if (q.op === "sayac") return { say: 1200, tur: 1 }; if (q.op === "okumaOzet") return { L: KISI.slice(0, 9).map((a, i) => ({ ad: a, yer: (i + 1) + ". cüz", t: Date.now() - i * 6e5 })) };
    return { error: "Bilinmeyen işlem: " + q.op };
  };
  const kutu = { console: { log() {}, error() {}, warn() {} }, Logger: { log() {} },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => k in PR ? PR[k] : null, setProperty: (k, v) => { PR[k] = String(v); }, setProperties: o => { Object.keys(o).forEach(k => { PR[k] = String(o[k]); }); }, deleteProperty: k => { delete PR[k]; }, getProperties: () => Object.assign({}, PR) }) },
    CacheService: { getScriptCache: () => ({ get: k => k in CA ? CA[k] : null, put: (k, v) => { CA[k] = String(v); }, remove: k => { delete CA[k]; } }) }, LockService: { getScriptLock: () => ({ waitLock() {}, tryLock: () => true, hasLock: () => true, releaseLock() {} }) },
    DriveApp: { getFolderById: () => kl, getFoldersByName: () => it([kl]), getFileById: i => { if (!D[i]) throw new Error("dosya yok"); return D[i]; } }, MimeType: { JSON: "application/json" },
    ContentService: { MimeType: { JSON: "json" }, createTextOutput: cikti }, HatimPanolari: { doPost: e => cikti(JSON.stringify(pano(JSON.parse(e.postData.contents)))) },
    Utilities: { formatDate: bicim, sleep() {}, getUuid: () => crypto.randomUUID(), base64Encode: b => Buffer.from(typeof b === "string" ? b : Uint8Array.from(b)).toString("base64"), base64EncodeWebSafe: b => Buffer.from(typeof b === "string" ? b : Uint8Array.from(b)).toString("base64url"), base64Decode: s => [...Buffer.from(s, "base64")], base64DecodeWebSafe: s => [...Buffer.from(s, "base64url")], newBlob: (s, tur, ad) => ({ getName: () => ad, getBytes: () => typeof s === "string" ? [...Buffer.from(s)] : s, getDataAsString: () => String(s) }), computeDigest: (a, s) => [...crypto.createHash("sha256").update(typeof s === "string" ? s : Uint8Array.from(s)).digest()].map(b => b > 127 ? b - 256 : b), DigestAlgorithm: { SHA_256: 1 }, Charset: { UTF_8: 1 } },
    UrlFetchApp: { fetch: () => { throw new Error("denetimde dışarı istek yok"); } }, MailApp: { sendEmail() {} }, GmailApp: { sendEmail() {} }, Session: { getEffectiveUser: () => ({ getEmail: () => "ornek@example.com" }), getScriptTimeZone: () => "Europe/Istanbul" }, ScriptApp: { getProjectTriggers: () => [], getService: () => ({ getUrl: () => "" }), newTrigger: () => { throw new Error("denetimde tetikleyici yok"); } } };
  vm.createContext(kutu); ["Hatimyeral.gs", "Mubarekhatim.gs"].forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f), "utf8"), kutu, { filename: f }));
  const PANO = /^(rev|load|getFile|putFile|write|rehber|drive|sayac|sayacSifirla|okumaOzet|okuDizin|okuBul)$/;
  const cevap = govde => { let q; try { q = JSON.parse(govde); } catch (e) { return { error: "İstek okunamadı" }; } return PANO.test(q.op) ? pano(q) : JSON.parse(kutu.mubarekDoPost({ postData: { contents: govde } }).getContent()); };
  const mh = o => cevap(JSON.stringify(Object.assign({ s: AN }, o))), e = mh({ op: "olustur", ad: "Örnek Kandil Hatmi", son: "", not: "Örnek" }).etkinlik;
  if (e) for (let c = 1; c <= 12; c++) { mh({ op: "ver", id: e.id, h: 0, c: c, ad: AD(c) }); if (c % 3 === 0) mh({ op: "isaret", id: e.id, h: 0, c: c, ok: 1 }); }
  return { cevap: cevap, dosya: dosya, mubarekId: e && e.id };
}
module.exports = { sunucuKur, ANAHTAR: AN };
