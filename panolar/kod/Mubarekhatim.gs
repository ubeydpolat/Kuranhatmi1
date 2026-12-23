/* Mübarek Gün Hatimleri – Apps Script arka ucu
 * Yeni bir Apps Script projesine (script.google.com → Yeni proje) bu dosyanın tamamını yapıştırın,
 * Dağıt → Yeni dağıtım → Web uygulaması → "Erişimi olan: Herkes" seçip dağıtın.
 * Veriler bu projenin kendi depolamasında (sizin Google hesabınızda) durur.
 * Yönetim şifresi: yönetim sayfasında ilk girdiğiniz şifre kaydedilir.
 * Hızlı açılış: editörde üstten "mubarekKur" fonksiyonunu seçip bir kez Çalıştır'a basın (izin isterse verin).
 *   Sunucu 5 dakikada bir uyandırılır, linki açan kişi "Yükleniyor"da beklemez.
 */

var CUZ = 30, AD_MAX = 40;
var P = PropertiesService.getScriptProperties();

function mubarekDoGet() { return out({ ok: true, ad: "Mübarek Gün Hatimleri" }); }

function mubarekDoPost(e) {
  var q;
  try { q = JSON.parse(e.postData.contents); } catch (x) { return out({ error: "İstek okunamadı" }); }
  /* Okuma uygulamasındaki "Hatimden yer al" (Hatimyeral dosyası): Kur'an, Üç Aylar ve Cevşen panolarına kayıt */
  if (q && typeof HatimYerAl !== "undefined" && HatimYerAl.ISLEMLER.indexOf(q.op) >= 0) {
    try { return out(HatimYerAl.islem(q)); } catch (x) { return out({ error: String(x && x.message || x) }); }
  }
  var lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (x) { return out({ error: "Sunucu meşgul, tekrar deneyin" }); }
  try { return out(isle(q || {})); }
  catch (x) { return out({ error: String(x && x.message || x) }); }
  finally { lock.releaseLock(); }
}

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

function isle(q) {
  var op = q.op;
  /* ---- Herkese açık işlemler (link sahibi katılımcılar) ---- */
  if (op === "goster") { var e = oku(q.id); return { etkinlik: acik(e) }; }
  /* Okuma uygulamasındaki "Hatimden yer al" sayfası: açık (kapatılmamış) hatimlerin listesi */
  if (op === "acikListe") {
    var l = [];
    liste().forEach(function (id) { try { var e = oku(id); if (!e.kapali) l.push(ozet(e)); } catch (x) {} });
    return { liste: l };
  }
  if (op === "al") {
    var e = oku(q.id), ad = temizAd(q.ad);
    if (e.kapali) throw new Error("Bu hatim kapatılmış");
    if (!ad) throw new Error("Adınızı yazın");
    var y = yer(e, q.h, q.c);
    if (y.v) return { dolu: true, etkinlik: acik(e) };
    var tok = rid(10);
    e.hatimler[q.h].c[q.c - 1] = { ad: ad, t: Date.now(), ok: 0, tok: tok };
    otoHatim(e); yaz(e);
    /* Yöneticiye bildirim: okuma uygulaması 🔔 */
    try { HatimYerAl.bildir("📖 " + e.ad + ": " + q.c + ". cüz alındı – " + ad,
      "Mübarek gün hatminden cüz alındı.\n\nHatim: " + e.ad + "\nCüz: " + (e.hatimler.length > 1 ? (Number(q.h) + 1) + ". hatim, " : "") + q.c + ". cüz\nİsim: " + ad +
      "\nZaman: " + Utilities.formatDate(new Date(), "Europe/Istanbul", "dd.MM.yyyy HH:mm"),
      { tur: "kayit", pano: "", isim: ad, yer: e.ad + " · " + q.c + ". cüz" }); } catch (x) {}
    return { tok: tok, etkinlik: acik(e) };
  }
  if (op === "okudum" || op === "birak") {
    var e = oku(q.id), y = yer(e, q.h, q.c);
    if (!y.v || !q.tok || y.v.tok !== q.tok) throw new Error("Bu cüz bu cihazdan alınmamış");
    if (op === "okudum") y.v.ok = q.ok === 0 ? 0 : 1;
    else { if (y.v.ok) throw new Error("Okundu işaretli cüz bırakılamaz"); e.hatimler[q.h].c[q.c - 1] = null; }
    yaz(e);
    return { etkinlik: acik(e) };
  }

  /* ---- Yönetim işlemleri (şifreli) ---- */
  sifreKontrol(q.s);
  if (op === "giris") return { ok: true };
  if (op === "liste") {
    var ids = liste(), l = [];
    ids.forEach(function (id) { try { var e = oku(id); l.push(ozet(e)); } catch (x) {} });
    return { liste: l };
  }
  if (op === "olustur") {
    var e = { id: rid(10), ad: temizAd(q.ad, 80) || "Hatim", not: String(q.not || "").slice(0, 400), son: String(q.son || "").slice(0, 40),
              olus: Date.now(), oto: q.oto !== false, kapali: false, hatimler: [{ c: bos() }] };
    var ids = liste(); ids.unshift(e.id); P.setProperty("liste", JSON.stringify(ids));
    yaz(e); return { etkinlik: e };
  }
  var e = oku(q.id);
  if (op === "yonet") return { etkinlik: e };
  if (op === "guncelle") {
    if (q.ad != null) e.ad = temizAd(q.ad, 80) || e.ad;
    if (q.not != null) e.not = String(q.not).slice(0, 400);
    if (q.son != null) e.son = String(q.son).slice(0, 40);
    if (q.oto != null) e.oto = !!q.oto;
    if (q.kapali != null) e.kapali = !!q.kapali;
    yaz(e); return { etkinlik: e };
  }
  if (op === "ver") {
    var y = yer(e, q.h, q.c), ad = temizAd(q.ad);
    if (!ad) e.hatimler[q.h].c[q.c - 1] = null;
    else e.hatimler[q.h].c[q.c - 1] = { ad: ad, t: Date.now(), ok: y.v && y.v.ad === ad ? y.v.ok : 0, tok: y.v && y.v.ad === ad ? y.v.tok : "" };
    otoHatim(e); yaz(e); return { etkinlik: e };
  }
  if (op === "isaret") {
    var y = yer(e, q.h, q.c); if (!y.v) throw new Error("Cüz boş");
    y.v.ok = q.ok ? 1 : 0; yaz(e); return { etkinlik: e };
  }
  if (op === "hatimEkle") { e.hatimler.push({ c: bos() }); yaz(e); return { etkinlik: e }; }
  if (op === "hatimSil") {
    var h = e.hatimler[q.h]; if (!h || e.hatimler.length < 2) throw new Error("Bu hatim silinemez");
    if (h.c.some(function (v) { return v; })) throw new Error("İçinde isim olan hatim silinemez");
    e.hatimler.splice(q.h, 1); yaz(e); return { etkinlik: e };
  }
  if (op === "sil") {
    mhSil(e);
    P.setProperty("liste", JSON.stringify(liste().filter(function (x) { return x !== e.id; })));
    return { ok: true };
  }
  throw new Error("Bilinmeyen işlem: " + op);
}

/* ---- yardımcılar ---- */
function liste() { try { return JSON.parse(P.getProperty("liste") || "[]"); } catch (x) { return []; } }
function oku(id) {
  if (!id || !/^[a-z0-9]{6,20}$/.test(id)) throw new Error("Hatim bulunamadı");
  var s = P.getProperty("e_" + id); if (!s) throw new Error("Hatim bulunamadı");
  var e = JSON.parse(s), n = e.n || 1; e.hatimler = [];
  for (var i = 0; i < n; i++) { var h = P.getProperty("e_" + id + "_" + i); e.hatimler.push(h ? JSON.parse(h) : { c: bos() }); }
  delete e.n; return e;
}
/* Her hatim ayrı kayıtta tutulur (bir kayıt en çok ~9 KB olabildiği için) */
function yaz(e) {
  e.rev = (e.rev || 0) + 1;
  var m = {}, props = {};
  Object.keys(e).forEach(function (k) { if (k !== "hatimler") m[k] = e[k]; });
  var eski = 0; try { eski = JSON.parse(P.getProperty("e_" + e.id) || "{}").n || 0; } catch (x) {}
  m.n = e.hatimler.length;
  props["e_" + e.id] = JSON.stringify(m);
  e.hatimler.forEach(function (h, i) { props["e_" + e.id + "_" + i] = JSON.stringify(h); });
  P.setProperties(props);
  for (var i = m.n; i < eski; i++) P.deleteProperty("e_" + e.id + "_" + i);
}
function mhSil(e) {
  for (var i = 0; i < e.hatimler.length; i++) P.deleteProperty("e_" + e.id + "_" + i);
  P.deleteProperty("e_" + e.id);
}
function yer(e, h, c) {
  h = Number(h); c = Number(c);
  if (!e.hatimler[h] || !(c >= 1 && c <= CUZ)) throw new Error("Geçersiz cüz");
  return { v: e.hatimler[h].c[c - 1] };
}
function bos() { var a = []; for (var i = 0; i < CUZ; i++) a.push(null); return a; }
function otoHatim(e) {
  if (e.oto === false) return;
  var hepsiDolu = e.hatimler.every(function (h) { return h.c.every(function (v) { return v; }); });
  if (hepsiDolu) e.hatimler.push({ c: bos() });
}
function acik(e) {
  return { id: e.id, ad: e.ad, not: e.not, son: e.son, kapali: e.kapali, rev: e.rev,
    hatimler: e.hatimler.map(function (h) { return { c: h.c.map(function (v) { return v ? { ad: v.ad, ok: v.ok } : null; }) }; }) };
}
function ozet(e) {
  var al = 0, ok = 0, top = 0;
  e.hatimler.forEach(function (h) { h.c.forEach(function (v) { top++; if (v) { al++; if (v.ok) ok++; } }); });
  return { id: e.id, ad: e.ad, son: e.son, olus: e.olus, kapali: e.kapali, hatim: e.hatimler.length, alinan: al, okunan: ok, toplam: top };
}
function temizAd(s, n) { return String(s == null ? "" : s).replace(/[<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n || AD_MAX); }
function rid(n) { var c = "abcdefghijkmnpqrstuvwxyz23456789", s = ""; for (var i = 0; i < n; i++) s += c.charAt(Math.floor(Math.random() * c.length)); return s; }
function ozetle(s) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, "mh:" + s, Utilities.Charset.UTF_8)); }
function sifreKontrol(s) {
  s = String(s || "");
  var kayitli = P.getProperty("sifre");
  if (!kayitli) { if (s.length < 4) throw new Error("auth"); P.setProperty("sifre", ozetle(s)); return; }
  if (ozetle(s) !== kayitli) throw new Error("auth");
}
/* Şifreyi unutursanız: bu fonksiyonu editörde bir kez çalıştırın, yönetim sayfasında girdiğiniz ilk şifre yeni şifre olur. */
function sifreyiSifirla() { P.deleteProperty("sifre"); }

/* ---- Mübarek geceler: otomatik aç / kapat (2026-12-23) ----
 * Guncelleyici.gs (otomatikGuncelle) 10 dakikada bir mubarekOtoKontrol()'ü çağırır; kendisi yalnız
 * kandilin GÜNÜNDE (aşağıdaki tarih; Diyanet'in yayımladığı, gecenin akşamı) bir kerelik iş yapar.
 * O gün: aynı adı taşıyan eski hatim varsa (dolmamış olsa bile) silinir, yerine 30 boş cüzlü yeni bir
 * hatim aynı adla açılır. Eskisinde alınmamış (boş) cüz kalmışsa yöneticiye bildirim gider
 * ("okunan yerler yeni hatme aktarılsın mı?" diye sorar; aktarım istenirse elle/Claude'a söylenerek yapılır).
 * Açılan kandil hatimleri: 30/30 dolunca ya da açıldıktan 5 gün geçince kendiliğinden kapanır.
 * TARİHLER her yıl eklenmeli (bildirim.js / Claudehatimoto.gs'teki DINI_T ile aynı kaynak: Diyanet). */
var KANDIL_TARIH_ = {
  1448: { reg: "2026-12-10", mir: "2027-01-04", ber: "2027-01-22", kad: "2027-03-05" },
  1449: { mev: "2027-08-13", reg: "2027-12-02", mir: "2027-12-24" }
};
var KANDIL_AD_ = { reg: "Regaip Kandili", mir: "Miraç Kandili", ber: "Berat Kandili", kad: "Kadir Gecesi", mev: "Mevlid Kandili" };
var KANDIL_KAPANMA_GUN_ = 5;

function mubarekOtoKontrol() {
  try { mubarekKandilAc_(); } catch (x) { try { HatimYerAl.bildir("⚠️ Mübarek gün hatmi açılamadı", String(x && x.message || x), { tur: "aksaklik", isim: "Sistem" }); } catch (e) {} }
  try { mubarekKandilKapat_(); } catch (x) {}
}
function mubarekKandilAc_() {
  var bugun = Utilities.formatDate(new Date(), "Europe/Istanbul", "yyyy-MM-dd"), bk = null;
  Object.keys(KANDIL_TARIH_).forEach(function (yil) {
    var T = KANDIL_TARIH_[yil];
    Object.keys(T).forEach(function (kod) { if (T[kod] === bugun) bk = { kod: kod, yil: yil }; });
  });
  if (!bk || P.getProperty("mhOto_" + bk.kod + "_" + bk.yil) === "1") return;
  var ad = KANDIL_AD_[bk.kod], ids = liste(), eskiId = null;
  ids.forEach(function (id) { try { if (oku(id).ad === ad) eskiId = id; } catch (x) {} });
  if (eskiId) {
    var eski = oku(eskiId), oz = ozet(eski);
    if (oz.alinan < oz.toplam) {
      try { HatimYerAl.bildir("📌 " + ad, "Geçen " + ad + "'nde " + (oz.toplam - oz.alinan) + " boş cüz kalmıştı; yeni hatim açılırken eski kayıt silindi. Okunan yerleri yeni hatme aktarmamı isterseniz buradan söyleyin.", { tur: "gorev", isim: "" }); } catch (x) {}
    }
    mhSil(eski);
    ids = ids.filter(function (id) { return id !== eskiId; });
  }
  var e = { id: rid(10), ad: ad, not: "", son: "", olus: Date.now(), oto: false, kapali: false, hatimler: [{ c: bos() }] };
  ids.unshift(e.id); P.setProperty("liste", JSON.stringify(ids));
  yaz(e);
  P.setProperty("mhOto_" + bk.kod + "_" + bk.yil, "1");
  try { HatimYerAl.bildir("🕌 " + ad + " hatmi açıldı", ad + " hatmi okuma uygulamasında açıldı. Kandiliniz mübarek olsun.", { tur: "gorev", isim: "", yer: ad }); } catch (x) {}
}
function mubarekKandilKapat_() {
  var simdi = Date.now(), sinir = KANDIL_KAPANMA_GUN_ * 864e5, adlar = {};
  Object.keys(KANDIL_AD_).forEach(function (k) { adlar[KANDIL_AD_[k]] = 1; });
  liste().forEach(function (id) {
    try {
      var e = oku(id); if (e.kapali || !adlar[e.ad]) return;
      var oz = ozet(e), dolu = oz.toplam > 0 && oz.alinan >= oz.toplam;
      if (dolu || simdi - (e.olus || 0) >= sinir) { e.kapali = true; yaz(e); }
    } catch (x) {}
  });
}

/* ---- Hızlı açılış: sunucuyu uyanık tut ----
 * Google, bir süre kullanılmayan web uygulamasını uyutur; ilk açılış 3-8 sn sürer.
 * "mubarekKur" bir kez çalıştırılınca "uyandir" 5 dakikada bir sayfayı yoklar.
 * Gece 01:00-06:00 arası (Türkiye saati) yoklamaz, kotadan tasarruf olsun.
 */
var WEB_URL = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
function uyandir() {
  var saat = Number(Utilities.formatDate(new Date(), "Europe/Istanbul", "H"));
  if (saat >= 1 && saat < 6) return;
  try { UrlFetchApp.fetch(WEB_URL, { muteHttpExceptions: true, followRedirects: true }); } catch (x) {}
}
function mubarekKur() {
  kaldir();
  ScriptApp.newTrigger("uyandir").timeBased().everyMinutes(5).create();
  uyandir();
  Logger.log("Tamam: sunucu 5 dakikada bir uyandırılacak.");
}
/* Uyandırmayı durdurmak isterseniz bunu bir kez çalıştırın */
function kaldir() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === "uyandir") ScriptApp.deleteTrigger(t); });
}