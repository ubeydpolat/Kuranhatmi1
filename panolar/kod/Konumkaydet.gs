/**
 * KONUM KAYDET – Okuma uygulamasının (kuran-oku) seçtiği namaz vakti il/ilçesini saklar,
 * böylece "Namaz Vakti" ev ekranı widget'ı aynı yeri otomatik kullanabilir.
 * Okuma uygulaması konum seçilince/bulununca buraya kaydeder (POST); widget her yenilemede
 * buradan okur (GET). Hiçbir kişisel/hassas veri tutulmaz: yalnızca il/ilçe id'si ve adı.
 *
 * KURULUM (bir kez):
 *  1. script.google.com → Yeni proje. Adını "Konum Kaydet" yapın.
 *  2. Kod.gs'nin içindekileri silip bu dosyanın tamamını yapıştırın, kaydedin.
 *  3. Dağıt → Yeni dağıtım → türü: Web uygulaması.
 *     Yürütme: Ben · Erişimi olanlar: Herkes → Dağıt → izinleri onaylayın.
 *  4. Çıkan "Web uygulaması URL"sini (…/exec) Claude'a gönderin; okuma uygulamasına ve
 *     widget'a bu adres işlenecek.
 */
function doGet() {
  var p = PropertiesService.getScriptProperties();
  var id = p.getProperty('yerId'), ad = p.getProperty('yerAd'), guncelleme = p.getProperty('guncelleme');
  var cevap = id ? { ok: true, id: id, ad: ad, guncelleme: guncelleme } : { ok: false };
  return ContentService.createTextOutput(JSON.stringify(cevap)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var cevap;
  try {
    var b = JSON.parse(e.postData.contents || '{}');
    if (!b.id || !b.ad) throw new Error('id/ad eksik.');
    var p = PropertiesService.getScriptProperties();
    p.setProperties({ yerId: String(b.id), yerAd: String(b.ad), guncelleme: new Date().toISOString() });
    cevap = { ok: true };
  } catch (err) {
    cevap = { ok: false, hata: String(err && err.message || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(cevap)).setMimeType(ContentService.MimeType.JSON);
}
