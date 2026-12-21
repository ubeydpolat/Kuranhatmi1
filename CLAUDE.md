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
