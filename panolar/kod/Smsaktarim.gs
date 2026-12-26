/**
 * 26.12.2026'dan beri KULLANILMIYOR: bu iş Hatimyeral.gs içindeki smsGecit_'e taşındı, ayrı kurulum gerekmez.
 *
 * SMS AKTARIM – Hatim panolarından SMS Gateway for Android (SMSGate) uygulamasına SMS iletir.
 * Panolar SMSGate'e doğrudan bağlanamaz (tarayıcı izin vermez); istek bu küçük web uygulaması üzerinden gider.
 * Kullanıcı adı ve şifre burada saklanmaz: panodaki "⚙ Otomatik SMS ayarı"ndan her istekle gelir.
 *
 * KURULUM (bir kez):
 *  1. script.google.com → Yeni proje. Adını "SMS Aktarım" yapın.
 *  2. Kod.gs'nin içindekileri silip bu dosyanın tamamını yapıştırın, kaydedin.
 *  3. Dağıt → Yeni dağıtım → türü: Web uygulaması.
 *     Yürütme: Ben · Erişimi olanlar: Herkes → Dağıt → izinleri onaylayın.
 *  4. Çıkan "Web uygulaması URL"sini (…/exec) kopyalayıp panoda "⚙ Otomatik SMS ayarı"ndaki
 *     Aktarım adresi kutusuna yapıştırın.
 */
var SMSGATE = 'https://api.sms-gate.app/3rdparty/v1';

function doPost(e) {
  var cevap;
  try {
    var b = JSON.parse(e.postData.contents || '{}');
    if (!b.u || !b.p) throw new Error('Kullanıcı adı ve şifre eksik.');
    var yetki = 'Basic ' + Utilities.base64Encode(String(b.u) + ':' + String(b.p), Utilities.Charset.UTF_8);
    if (b.op === 'dene') cevap = dene_(yetki);
    else if (b.op === 'gonder') cevap = gonder_(yetki, b.m || []);
    else if (b.op === 'iptal') cevap = iptal_(yetki);
    else if (b.op === 'durum') cevap = durum_(yetki, b.since, b.tels || []);
    else throw new Error('Bilinmeyen istek.');
  } catch (err) {
    cevap = { ok: false, hata: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(cevap)).setMimeType(ContentService.MimeType.JSON);
}

/* SMSGate'in cevabından anlaşılır hata (kodu ve kısa açıklamasıyla) */
function hata_(r) {
  var kod = r.getResponseCode(), ic = String(r.getContentText() || '').replace(/\s+/g, ' ').slice(0, 120);
  if (kod === 401) return 'Kullanıcı adı ya da şifre yanlış (401). Uygulamadaki Cloud server bilgilerini harfi harfine girin.';
  if (kod === 403) return 'SMSGate isteği reddetti (403): ' + ic;
  return 'SMSGate cevap vermedi (' + kod + '): ' + ic;
}

function doGet() {
  return ContentService.createTextOutput('SMS aktarım çalışıyor.');
}

/* Kullanıcı adı/şifre doğru mu, telefon bağlı mı */
function dene_(yetki) {
  var r = UrlFetchApp.fetch(SMSGATE + '/devices', { headers: { Authorization: yetki }, muteHttpExceptions: true });
  var kod = r.getResponseCode();
  if (kod >= 300) return { ok: false, hata: hata_(r) };
  var L = []; try { L = JSON.parse(r.getContentText()) || []; } catch (x) {}
  if (!L.length) return { ok: false, hata: 'Hesaba bağlı telefon yok. Uygulamada Cloud server açık ve servis başlatılmış olmalı.' };
  return { ok: true, cihaz: L[0].name || '' };
}

/* Son gönderilen SMS'lerin durumu: numara → son durum (Sent/Delivered = gitti, Failed = gitmedi, Pending/Processed = sırada).
 * SMSGate, iletilen mesajlarda numarayı gizler (SHA-256 özetinin ilk 16 harfi). Bu yüzden panonun gönderdiği
 * numaraların özetleri de hesaplanır ve gizli numaralar bunlarla eşleştirilir. */
function ozet_(t) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)
    .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 16);
}
function durum_(yetki, since, tels) {
  var bas = since ? new Date(since) : new Date(Date.now() - 2 * 864e5);
  if (isNaN(bas)) bas = new Date(Date.now() - 2 * 864e5);
  var esle = {};
  (tels || []).forEach(function (t) {
    t = String(t || '').replace(/\D/g, ''); if (!t) return;
    var yerel = /^90\d{10}$/.test(t) ? '0' + t.slice(2) : t;
    ['+' + t, t, yerel].forEach(function (v) { esle[ozet_(v)] = t; esle[ozet_(v).toUpperCase()] = t; });
  });
  var d = {};
  for (var ofs = 0; ofs < 1000; ofs += 100) {
    var r = UrlFetchApp.fetch(SMSGATE + '/messages?limit=100&offset=' + ofs + '&sort=created_at&from=' + encodeURIComponent(bas.toISOString()),
      { headers: { Authorization: yetki }, muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) { if (ofs) break; return { ok: false, hata: hata_(r) }; }
    var L = []; try { L = JSON.parse(r.getContentText()) || []; } catch (x) {}
    L.forEach(function (m) {
      (m.recipients || []).forEach(function (k) {
        var ham = String(k.phoneNumber || ''), tel = esle[ham] || ham.replace(/\D/g, '');
        if (tel) d[tel] = { s: k.state || m.state, e: k.error || '' };
      });
    });
    if (L.length < 100) break;
  }
  return { ok: true, d: d };
}

/* Henüz telefona geçmemiş (Pending) SMS'leri iptal eder. Telefonun sırasına almış olduğu mesajlar burada iptal edilemez. */
function iptal_(yetki) {
  var bas = new Date(Date.now() - 2 * 864e5), idler = [];
  for (var ofs = 0; ofs < 2000; ofs += 100) {
    var r = UrlFetchApp.fetch(SMSGATE + '/messages?state=Pending&limit=100&offset=' + ofs + '&from=' + encodeURIComponent(bas.toISOString()),
      { headers: { Authorization: yetki }, muteHttpExceptions: true });
    if (r.getResponseCode() >= 300) { if (ofs) break; return { ok: false, hata: hata_(r) }; }
    var L = []; try { L = JSON.parse(r.getContentText()) || []; } catch (x) {}
    L.forEach(function (m) { if (m.id) idler.push(m.id); });
    if (L.length < 100) break;
  }
  var iptal = 0, olmadi = 0;
  idler.forEach(function (id) {
    var r = UrlFetchApp.fetch(SMSGATE + '/messages/' + encodeURIComponent(id), { method: 'delete', headers: { Authorization: yetki }, muteHttpExceptions: true });
    if (r.getResponseCode() < 300) iptal++; else olmadi++;
  });
  return { ok: true, iptal: iptal, olmadi: olmadi };
}

/* Her kişiye ayrı SMS: m = [{ tel: "905xxxxxxxxx", t: "metin" }] (en çok 50) */
function gonder_(yetki, m) {
  if (!Array.isArray(m) || !m.length) throw new Error('Gönderilecek mesaj yok.');
  var sonuc = [];
  m.slice(0, 50).forEach(function (x, i) {
    var tel = String(x && x.tel || '').replace(/\D/g, '');
    if (tel.length < 10 || !x.t) { sonuc.push({ ok: false }); return; }
    if (i) Utilities.sleep(300);
    var r = UrlFetchApp.fetch(SMSGATE + '/messages', {
      method: 'post', contentType: 'application/json', muteHttpExceptions: true,
      headers: { Authorization: yetki },
      payload: JSON.stringify({ textMessage: { text: String(x.t) }, phoneNumbers: ['+' + tel] })
    });
    var kod = r.getResponseCode();
    if (kod === 401 || kod === 403) throw new Error(hata_(r));
    sonuc.push({ ok: kod >= 200 && kod < 300, kod: kod });
  });
  return { ok: true, sonuc: sonuc };
}
