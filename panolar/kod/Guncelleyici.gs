/**
 * GÜNCELLEYİCİ – Hatim Tanzimi projesini GitHub'daki koddan kendiliğinden günceller.
 * Claude kodu GitHub'a (ubeydpolat/Kuranhatmi1 → panolar/kod) gönderir; bu dosya 10 dakikada bir bakar,
 * yeni kod varsa projeye yazar, yeni sürüm oluşturur ve tek web uygulaması dağıtımını o sürüme geçirir.
 * Böylece kodu elle yapıştırmak ve "Dağıtımları yönet → Yeni sürüm" yapmak gerekmez.
 *
 * Güvenlik:
 *  - Yalnız guncelle.json'daki listede olan VE projede aynı adla zaten bulunan dosyalar değişir.
 *    Projedeki diğer dosyalara (ana kod vb.) ve appsscript.json'a dokunulmaz, hiçbir dosya silinmez.
 *  - Gelen kod önce yazım hatasına karşı denetlenir; hatalıysa hiçbir şey değişmez, size e-posta gelir.
 *  - Dosyalar aynıysa yeni sürüm oluşturulmaz (Apps Script'te en fazla 200 sürüm olabilir).
 *
 * KURULUM (bir kez):
 *  1. https://script.google.com/home/usersettings → "Google Apps Script API" → Açık.
 *  2. Bu dosyayı projeye "Guncelleyici" adıyla ekleyin, kaydedin.
 *  3. appsscript.json'a script.projects, script.deployments, script.external_request ve
 *     script.scriptapp izinleri eklenmiş olmalı (Claude tam dosyayı verir).
 *  4. Üstten "kurGuncelleyici"yi seçip Çalıştır → izinleri onaylayın.
 *
 * Elle: "simdiGuncelle" hemen bakar ve günceller · "guncellemeDurumu" son durumu Yürütme günlüğüne yazar.
 */
var GN = {
  HAM: 'https://raw.githubusercontent.com/ubeydpolat/Kuranhatmi1/main/panolar/kod/',
  /* web uygulamasının tek dağıtımı (…/macros/s/BU_KIMLIK/exec) */
  DAGITIM: 'AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ',
  API: 'https://script.googleapis.com/v1/projects/'
};

function kurGuncelleyici() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'otomatikGuncelle') ScriptApp.deleteTrigger(t); });
  ScriptApp.newTrigger('otomatikGuncelle').timeBased().everyMinutes(10).create();
  var s = gnCalistir_(true);
  Logger.log('Kuruldu: 10 dakikada bir GitHub kontrol edilecek. ' + s);
}
function simdiGuncelle() { Logger.log(gnCalistir_(true)); }
function otomatikGuncelle() { gnCalistir_(false); try { if (typeof HatimYerAl !== 'undefined' && HatimYerAl.tekSeferlik) HatimYerAl.tekSeferlik(); } catch (e) {} try { if (typeof mubarekOtoKontrol === 'function') mubarekOtoKontrol(); } catch (e) {} }
/* Elle: bekleyen tek seferlik düzeltmeleri hemen çalıştırır */
function tekSeferlikCalistir() { HatimYerAl.tekSeferlik(); Logger.log('Tamam'); }
function guncellemeDurumu() { Logger.log(PropertiesService.getScriptProperties().getProperty('gn_durum') || 'Henüz çalışmadı.'); }

function gnIstek_(yontem, yol, govde) {
  var o = { method: yontem, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  if (govde) { o.contentType = 'application/json'; o.payload = JSON.stringify(govde); }
  var r = UrlFetchApp.fetch(GN.API + ScriptApp.getScriptId() + yol, o), k = r.getResponseCode(), t = r.getContentText();
  if (k >= 300) {
    if (/has not enabled the Apps Script API/i.test(t)) throw new Error('Apps Script API kapalı: https://script.google.com/home/usersettings adresinden açın (açtıysanız birkaç dakika bekleyin).');
    var m = t.match(/https:\/\/console\.(developers|cloud)\.google\.com\/[^\s"]+/);
    if (m) throw new Error('Google Cloud projesinde Apps Script API açılmalı: ' + m[0] + ' (' + k + ')');
    throw new Error(yontem + ' ' + yol + ' → ' + k + ': ' + t.slice(0, 300));
  }
  return t ? JSON.parse(t) : {};
}
function gnHam_(ad) {
  var r = UrlFetchApp.fetch(GN.HAM + ad + '?t=' + Date.now(), { muteHttpExceptions: true, headers: { 'Cache-Control': 'no-cache' } });
  if (r.getResponseCode() !== 200) throw new Error(ad + ' GitHub\'dan alınamadı (' + r.getResponseCode() + ')');
  return r.getContentText();
}

function gnCalistir_(elle) {
  var P = PropertiesService.getScriptProperties(), kilit = LockService.getScriptLock();
  if (!kilit.tryLock(5000)) return 'Başka bir güncelleme sürüyor.';
  var durum;
  try {
    var liste = JSON.parse(gnHam_('guncelle.json'));
    if (!elle && liste.surum && liste.surum === P.getProperty('gn_surum')) return 'Yeni sürüm yok.';
    var proje = gnIstek_('get', '/content'), D = proje.files || [], degisen = [], atlanan = [];
    (liste.dosyalar || []).forEach(function (ad) {
      var f = D.filter(function (x) { return x.name === ad && x.type === 'SERVER_JS'; })[0];
      if (!f) { atlanan.push(ad); return; }
      var yeni = gnHam_(ad + '.gs');
      if (yeni.replace(/\r/g, '') === String(f.source || '').replace(/\r/g, '')) return;
      try { new Function(yeni); } catch (e) { throw new Error(ad + ' dosyasında yazım hatası, güncelleme yapılmadı: ' + e.message); }
      f.source = yeni; degisen.push(ad);
    });
    /* dosyalar aynı olsa da bu GitHub sürümü henüz yayınlanmadıysa (kod elle yapıştırılmış ama yeni sürüm yapılmamışsa) yayınlanır */
    var yayinla = degisen.length || (liste.surum && P.getProperty('gn_yayin') !== liste.surum);
    if (yayinla) {
      if (degisen.length) gnIstek_('put', '/content', { files: D });
      var aciklama = 'GitHub ' + (liste.surum || '') + (degisen.length ? ': ' + degisen.join(', ') : '');
      var v = gnIstek_('post', '/versions', { description: aciklama.slice(0, 200) });
      gnIstek_('put', '/deployments/' + GN.DAGITIM, { deploymentConfig: { scriptId: ScriptApp.getScriptId(), versionNumber: v.versionNumber, manifestFileName: 'appsscript', description: aciklama.slice(0, 200) } });
      if (liste.surum) P.setProperty('gn_yayin', liste.surum);
      durum = '✓ ' + new Date().toLocaleString('tr-TR') + ' · Sürüm ' + v.versionNumber + ' yayında' + (degisen.length ? ' · Değişen: ' + degisen.join(', ') : '');
    } else durum = '✓ ' + new Date().toLocaleString('tr-TR') + ' · Kod zaten güncel';
    if (atlanan.length) durum += ' · Projede olmadığı için atlanan: ' + atlanan.join(', ');
    if (liste.surum) P.setProperty('gn_surum', liste.surum);
    P.deleteProperty('gn_hata');
  } catch (e) {
    durum = '⚠ ' + new Date().toLocaleString('tr-TR') + ' · ' + e.message;
    /* aynı hata için günde bir e-posta */
    var gun = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMdd');
    if (P.getProperty('gn_hata') !== gun + e.message.slice(0, 80)) {
      P.setProperty('gn_hata', gun + e.message.slice(0, 80));
      try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), '⚠ Hatim Tanzimi otomatik güncelleme yapılamadı', e.message + '\n\nElle: Apps Script → simdiGuncelle → Çalıştır.'); } catch (x) {}
    }
  } finally { kilit.releaseLock(); }
  P.setProperty('gn_durum', durum);
  return durum;
}
