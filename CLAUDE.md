# Okuyucu talepleri
Bir okuyucunun talebi / aksaklık bildirimi yapılınca `panolar/oku/cozum.json` dosyasına yaz:
`{ "<talepler.json'daki id>": { "t": "21.12.2026", "z": "2026-12-21T09:12:00+03:00", "y": "Kısa, sade açıklama" } }`
`z`: yayınlandığı an; bildirim listesinde talep bu saate göre üste çıkar.
Yazı hem yöneticinin bildiriminde hem talebi yazan kişinin ekranında ("Talebiniz değerlendirildi") çıkar. Kişinin kartına sondaki "Katkınız için teşekkürler." satırı kendiliğinden eklenir. Dosya herkese açık: isim, telefon yazma.
Yalnız değişiklik gerçekten yayınlandıktan sonra ekle.

# Değişiklik listesi
Uygulamada ya da panolarda görünen her değişiklik yayınlanırken `panolar/oku/degisiklik.json` listesinin başına bir satır ekle:
`{"t": "2026-12-21T09:46", "y": "Kısa, sade başlık"}` (İstanbul saati). Yöneticinin Bildirimler → Değişiklikler sayfasında çıkar.
Aynı işin ara adımlarını tek satırda topla. Dosya herkese açık: isim, telefon yazma. Rebase'de çakışırsa iki tarafın satırlarını da tut.

# Kullanıcıya haber ve hatırlatma
Kullanıcı, kendisine verilecek haber ve hatırlatmaların okuma uygulamasındaki 🔔 Bildirimler'e düşmesini istiyor.
Drive'daki "Hatim Panoları Veri" klasörüne `bildirim-kuyruk-<kısa-ad>-<tarih-saat>.json` adıyla (application/json, Google türüne dönüştürmeden) dosya bırak:
`{"baslik": "Kısa başlık", "metin": "Kısa ayrıntı"}`. Sunucu (Hatimyeral.gs: kuyruk_) 10 dakikada bir alır, 📌 ile listeye yazar, telefona bildirim gönderir ve dosyayı çöpe atar.

# Depo geçmişi yeniden yazıldı (22.12.2026)
Kişi telefonlarını silmek için geçmiş 22.12.2026 gecesi yeniden yazıldı; dosyaların son hâli değişmedi.
Bu tarihten önce alınmış bir kopyadan merge, rebase ya da push YAPMA (silinen geçmiş geri gelir). Depoyu yeniden klonla, yalnız kendi değişikliğini yeni kopyaya taşı.
Koda, commit mesajına ya da herkese açık dosyalara gerçek telefon numarası yazma.
