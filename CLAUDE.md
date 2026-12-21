# Okuyucu talepleri
Bir okuyucunun talebi / aksaklık bildirimi yapılınca `panolar/oku/cozum.json` dosyasına yaz:
`{ "<talepler.json'daki id>": { "t": "21.12.2026", "z": "2026-12-21T09:12:00+03:00", "y": "Kısa, sade açıklama" } }`
`z`: yayınlandığı an; bildirim listesinde talep bu saate göre üste çıkar.
Yazı hem yöneticinin bildiriminde hem talebi yazan kişinin ekranında ("Talebiniz değerlendirildi") çıkar. Kişinin kartına sondaki "Katkınız için teşekkürler." satırı kendiliğinden eklenir. Dosya herkese açık: isim, telefon yazma.
Yalnız değişiklik gerçekten yayınlandıktan sonra ekle.
