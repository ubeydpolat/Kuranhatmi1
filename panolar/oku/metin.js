/* Hatim Panoları – okuma uygulamasının yazıları ve bölümleri (yönetici "Okuma Uygulaması" panosundan değiştirilir).
 * Varsayılanlar burada durur; panodan yayınlanan değişiklikler sunucudan (okuAyar) gelir ve bu telefonda saklanır.
 * Kullanım: HPMetin.T("anahtar", { ad: "…" }) → yazı;  HPMetin.goster("bolum") → görünsün mü;  HPMetin.sira("grup") → sıra.
 * Önizleme (?onizleme=1): panodaki taslak (hp_oku_ayar_taslak) kullanılır, sunucuya gidilmez.
 * Düzenleme (?onizleme=…&duzenle=1): panoda uygulamanın kendisi açılır; yazılara basılı tutunca düzenleme menüsü çıkar (duzen.js). */
(function () {
  "use strict";
  /* g: panodaki grup, ad: panoda görünen etiket, v: varsayılan yazı. {ad} gibi yerler kendiliğinden doldurulur. */
  var M = [
    ["Giriş ekranı", "giris_baslik", "Başlık", "Okuma yerleriniz"],
    ["Giriş ekranı", "giris_alt", "Alt başlık", "Size verilen yerleri açmak için giriş yapın"],
    ["Giriş ekranı", "giris_ust", "Üstteki yazı", "Okuma yerlerinize girmek için:"],
    ["Giriş ekranı", "giris_isim", "İsim kutusunun başlığı", "👤 İsminizle girin"],
    ["Giriş ekranı", "giris_dugme", "Giriş düğmesi", "Yerlerimi aç"],
    ["Giriş ekranı", "giris_ipucu", "İsim kutusunun altındaki açıklama", "Yazarken altta benzer isimler çıkar; kendinizinkine dokunun. Bu telefon sizi hatırlar."],
    ["Giriş ekranı", "kayit_soru", "Kayıt Ol düğmesinin üstündeki yazı", "Kaydınız yoksa hatim alabilmek için:"],
    ["Giriş ekranı", "kayit_dugme", "Kayıt Ol düğmesi", "📝 Kayıt Ol"],
    ["Giriş ekranı", "kayitsiz_soru", "Kayıtsız Giriş düğmesinin üstündeki yazı", "Kur'an, Cevşen okumak için:"],
    ["Giriş ekranı", "kayitsiz_dugme", "Kayıtsız Giriş düğmesi", "📖 Kayıtsız Giriş"],
    ["Kayıtsız bölüm", "kayitsiz_baslik", "Başlık", "Okuma"],
    ["Kayıtsız bölüm", "kayitsiz_alt", "Alt başlık (boşsa gösterilmez)", ""],
    ["Kayıtsız bölüm", "kayitsiz_kayit_soru", "Kayıt Ol düğmesinin üstündeki yazı", "Hatim alabilmek için:"],
    ["Kayıtsız bölüm", "kayitsiz_hatim_soru", "Kayıt olmuş kişide Hatim al düğmesinin üstündeki yazı", "Hatim yeri almak için:"],
    ["Kayıt ol", "kayit_ol_baslik", "Sayfa başlığı", "Kayıt ol"],
    ["Kayıt ol", "kayit_ol_aciklama", "Üstteki açıklama", "Hatim alabilmek için isminizi ve telefon numaranızı yazın."],
    ["Kayıt ol", "kayit_ol_tamam", "Tamam düğmesi", "Tamam"],
    ["Kayıt ol", "kayit_ol_vazgec", "Vazgeç düğmesi", "Vazgeç"],
    ["Okuma yerleri ekranı", "liste_baslik", "Başlık ({ad} = okuyucunun adı)", "📖 {ad}"],
    ["Okuma yerleri ekranı", "liste_alt", "Alt başlık (boşsa gösterilmez)", ""],
    ["Okuma yerleri ekranı", "liste_son", "Listenin sonundaki dua", "Allah kabul etsin. 🌹"],
    ["Kitaplar", "kitap_evrad", "Kur'an ve Evrad düğmesinin adı", "Kur'an ve Evrad"],
    ["Kitaplar", "kitap_risale", "Risale-i Nur düğmesinin adı", "Risale-i Nur"],
    ["Kitaplar", "kitap_kuran", "Kur'an'ın adı", "Kur'an-ı Kerîm"],
    ["Kitaplar", "kitap_hizb", "Hizbü'l-Hakaik'ın adı", "Hizbü'l-Hakaik"],
    ["Kitaplar", "kitap_hizb_alt", "Hizbü'l-Hakaik'ın alt yazısı", "Büyük Cevşen"],
    ["Kitaplar", "kitap_hizbk", "Hizbü'l-Kur'an'ın adı", "Hizbü'l-Kur'an"],
    ["Kitaplar", "kitap_tesbihat", "Tesbihat'ın adı", "Tesbihat"],
    ["Kitaplar", "kitap_tesbihat_alt", "Tesbihat'ın alt yazısı (boşsa gösterilmez)", ""],
    ["Ayarlar: Hatim al, bırak", "ayar_hatim_baslik", "Başlık", "Hatim al, bırak"],
    ["Ayarlar: Hatim al, bırak", "ayar_hatim_al", "Hatim al satırı", "Hatim al"],
    ["Ayarlar: Hatim al, bırak", "ayar_hatim_al_alt", "Hatim al satırının alt yazısı", "Kur'an · Üç Aylar · Cevşen · Mübarek gün"],
    ["Ayarlar: Hatim al, bırak", "ayar_hatim_birak", "Hatim bırak satırı", "Hatim bırak"],
    ["Ayarlar: Hatim al, bırak", "birak_dugme", "Bırak düğmesi", "Bırak"],
    ["Ayarlar: Hatim al, bırak", "birak_yok", "Yer yoksa", "Hatimlerde adınıza kayıtlı yer yok."],
    ["Ayarlar: Hatim al, bırak", "birak_soru_baslik", "Soru başlığı", "Emin misiniz?"],
    ["Ayarlar: Hatim al, bırak", "birak_soru", "Soru", "Bu yeri bırakırsanız hatimden çıkarılırsınız ve kaydınız panodan silinir. Yanlışlıkla bastıysanız Hayır deyin."],
    ["Ayarlar: Hatim al, bırak", "birak_tamam_baslik", "Bıraktıktan sonra başlık", "Yer bırakıldı"],
    ["Ayarlar: Hatim al, bırak", "birak_tamam", "Bıraktıktan sonra yazı", "Kaydınız panodan silindi. Allah kabul etsin."],
    ["Ayarlar: Hatim al, bırak", "birak_talep_baslik", "Paylaşılan yer: başlık", "İsteğiniz iletildi"],
    ["Ayarlar: Hatim al, bırak", "birak_talep", "Paylaşılan yer: yazı", "Bu yer başka biriyle paylaşıldığı için bırakma isteğiniz hatim sorumlusuna iletildi."],
    ["Ana ekran", "ortak_baslik", "Ortak okumalar başlığı", "👥 Ortak okumalar"],
    ["Günlük bildirim kartı", "gk_imza", "Tebriklerin altındaki imza", "Dualarınızı beklerim."],
    ["Mesaj ekranı", "mesaj_imza", "Gönderdiğiniz mesajın altındaki isim", "Yönetici"],
    ["Mesaj ekranı", "hazir_yonetici", "Sizin hazır kısa cevaplarınız (aralarına | koyun)", "Allah razı olsun | Allah kabul etsin | Tamam | Âmin"],
    ["Mesaj ekranı", "hazir_okuyucu", "Okuyucuların hazır kısa cevapları (aralarına | koyun)", "Allah razı olsun | Okudum | Tamam | Âmin"],
    ["Günlük bildirim kartı", "gk_cuma", "Cuma tebriği", "Cumanız mübarek olsun"],
    ["Günlük bildirim kartı", "gk_tebrik", "Kandil, bayram tebriği ({ad} = Regaip Kandiliniz, Ramazan Bayramınız …)", "{ad} mübarek olsun"],
    ["Günlük bildirim kartı", "gk_kalan", "Önceki günlerden okunmamış yer", "Önceki günlerden okunmamış yeriniz var"],
    ["Günlük bildirim kartı", "gk_bugun", "Bugün okunacak yer ({yer})", "Bugün: {yer}"],
    ["Günlük bildirim kartı", "gk_ortak", "Yeni ortak okuma ({hedef} = sayı, {ad} = okuma)", "{hedef} {ad} okuması başladı"],
    ["Günlük bildirim kartı", "gk_ozet_hafta", "Haftalık okuma özeti: başlık", "Geçen haftaki okumanız"],
    ["Günlük bildirim kartı", "gk_ozet_ay", "Aylık okuma özeti: başlık ({ay} = Aralık …)", "{ay} ayındaki okumanız"],
    ["Günlük bildirim kartı", "gk_ozet_hergun", "Okuma özeti: haftanın her günü okuyana", "Haftanın her günü okudunuz, maşallah."],
    ["Günlük bildirim kartı", "gk_ozet_artis", "Okuma özeti: öncekinden çok okuyana ({once} = Önceki haftadan, {fark} = sayfa sayısı)", "{once} {fark} sayfa fazla, maşallah."],
    ["Günlük bildirim kartı", "gk_ozet_soz", "Okuma özetinin altındaki söz (boşsa gösterilmez)", "“Amellerin Allah'a en sevimli olanı, az da olsa devamlı olanıdır.”"],
    ["Günlük bildirim kartı", "gk_ozet_kaynak", "Sözün kaynağı", "Buhârî"],
    ["Günlük bildirim kartı", "gk_oku", "Okuma düğmesi", "Oku"],
    ["Günlük bildirim kartı", "gk_kapat", "Kapat düğmesi", "Kapat"],
    ["Hatimden yer al", "yeral_baslik", "Sayfa başlığı", "Hatimden yer al"],
    ["Hatimden yer al", "yeral_kendi", "Sekme: kendisi için", "Kendiniz için"],
    ["Hatimden yer al", "yeral_baska", "Sekme: başkası için", "Başkası için"],
    ["Hatimden yer al", "yeral_baska_not", "Başkası için açıklaması", "Telefon yazılırsa yer doğrudan o kişiye ait olur. Yalnız isim yazılırsa yer, panoda sizin isminizin yanında parantez içinde yazılır."],
    ["Hatimden yer al", "hatim_kuran", "Hatim adı: Kur'an", "Dönerli Kur'an Hatmi"],
    ["Hatimden yer al", "hatim_kuran30", "Hatim adı: Aylık Kur'an", "Aylık Kur'an Hatmi"],
    ["Hatimden yer al", "hatim_kuranhf", "Hatim adı: Haftalık Kur'an", "Haftalık Kur'an Hatmi"],
    ["Hatimden yer al", "hatim_sahsi", "Hatim adı: Şahsî Kur'an", "Şahsî Kur'an Hatmi"],
    ["Hatimden yer al", "hatim_ucaylar", "Hatim adı: Üç Aylar", "Üç Aylar Hatmi"],
    ["Hatimden yer al", "hatim_cevsen", "Hatim adı: Cevşen", "Cevşen Hatmi"],
    ["Hatimden yer al", "hatim_hizbk", "Hatim adı: Hizbü'l-Kur'an", "Hizbü'l-Kur'an Hatmi"],
    ["Hatimden yer al", "mubarek_baslik", "Mübarek gün hatimleri başlığı", "🕌 Mübarek gün hatimleri"],
    ["Hatimden yer al", "dugme_bilgi", "Bilgi düğmesi", "Bilgi al"],
    ["Hatimden yer al", "dugme_yeral", "Yer al düğmesi", "Yer al"],
    ["Hatimden yer al", "dugme_cuzal", "Mübarek gün: cüz al düğmesi", "Cüz al"],
    ["Bilgi metinleri", "bilgi_kuran", "Dönerli Kur'an Hatmi", "Ramazan'da günlük, Ramazan'dan sonra haftalık olarak Cuma'dan Cuma'ya, her seferinde bir sonraki cüz olarak dönerli okunur."],
    ["Bilgi metinleri", "bilgi_kuran30", "Aylık Kur'an Hatmi", "Aldığınız cüz bir ay boyunca okunur. Her ayın 1'inde bir sonraki cüze geçilir; Ramazan'da da aynı düzen devam eder."],
    ["Bilgi metinleri", "bilgi_kuranhf", "Haftalık Kur'an Hatmi", "Ramazan dahil bütün sene boyunca haftada bir cüz okunur; her Cuma bir sonraki cüze geçilir. Bayrama denk gelen Cuma haftasında ara verilir."],
    ["Bilgi metinleri", "bilgi_sahsi", "Şahsî Kur'an Hatmi", "Kendi şahsî takip edebileceğiniz hatim oluşturabilirsiniz."],
    ["Bilgi metinleri", "bilgi_ucaylar", "Üç Aylar Hatmi", "Recep, Şaban ve Ramazan ayları boyunca aldığınız cüz, sure ya da sayfalar her gün okunur."],
    ["Bilgi metinleri", "bilgi_cevsen", "Cevşen Hatmi", "Hizbü'l-Hakaik'ın 14 parçasından her gün bir diğer parçası dönerli okunarak 14 günde bir tamamlanır."],
    ["Bilgi metinleri", "bilgi_hizbk", "Hizbü'l-Kur'an Hatmi", "Hizbü'l-Kur'an 30 bölüme ayrılmıştır. Her gün bir sonraki bölüm dönerli okunur, ay içinde Hizbü'l-Kur'an bir defa tamamlanır. Her ayın 1'inde baştan başlanır."],
    ["Mesajlar", "onay_soru", "Yer teklifinde soru", "Almak istiyor musunuz?"],
    ["Mesajlar", "onay_evet", "Evet düğmesi", "Evet, alıyorum"],
    ["Mesajlar", "onay_hayir", "Hayır düğmesi", "Hayır"],
    ["Mesajlar", "kuran_teklif_not", "Kur'an teklifindeki açıklama", "Panoda boş olan ilk cüz size teklif ediliyor."],
    ["Mesajlar", "hizbk_teklif_not", "Hizbü'l-Kur'an teklifindeki açıklama", "Her gün bir sonraki bölümü okursunuz; bugünkü bölümünüz ana ekrandaki kartta görünür."],
    ["Mesajlar", "kuran30_teklif_not", "Aylık Kur'an teklifindeki açıklama", "Bu ay okuyacağınız cüz bu. Her ayın 1'inde bir sonraki cüze geçersiniz."],
    ["Mesajlar", "kuranhf_teklif_not", "Haftalık teklifindeki açıklama", "Bu hafta okuyacağınız cüz bu. Her Cuma bir sonraki cüze geçersiniz."],
    ["Mesajlar", "duyuru_kuran30", "Aylık Kur'an: Yer al duyurusu (25 Aralık'a kadar)", "25 Aralık Cuma'ya kadar, Şükrü abinin 30 günlük hatminde daha önce cüz alanlar bu ay hangi cüzü okuyorlarsa o cüzü alarak yerlerini kaydetsinler. Bu hatimden yeni yer almak isteyenler bu süre dolduktan sonra alsınlar."],
    ["Mesajlar", "duyuru_kuranhf", "Haftalık: Yer al duyurusu (25 Aralık'a kadar)", "25 Aralık Cuma'ya kadar, haftalık hatimde daha önce cüz alanlar bu hafta hangi cüzü okuyorlarsa o cüzü alarak yerlerini kaydetsinler. Bu hatimden yeni yer almak isteyenler bu süre dolduktan sonra alsınlar."],
    ["Mesajlar", "kayit_baslik", "Kayıttan sonra başlık", "✓ Kaydınız yapıldı"],
    ["Mesajlar", "kayit_kendi", "Kayıttan sonra (kendisi için)", "Yeriniz okuma listenize eklendi. Allah kabul etsin."],
    ["Mesajlar", "kayit_baska", "Kayıttan sonra (başkası için; {ad} = kişi)", "{ad} için yer alındı. Allah kabul etsin."],
    ["Mesajlar", "kayit_oku", "Şimdi oku düğmesi", "📖 Şimdi oku"],
    ["Mesajlar", "kayit_ortak", "Ortak okumadan yer aldıktan sonra", "Yeriniz ayrıldı. Allah kabul etsin."],
    ["Mesajlar", "kayit_sonra", "Sonra düğmesi", "Sonra"],
    ["Mesajlar", "kayit_link_mesaj", "Başkasına giden WhatsApp mesajı ({hatim}, {yer}, {link})", "Selamün aleyküm.\n{hatim} – size verilen yer: {yer}\nYerlerinizi bu linkten açıp okuyabilirsiniz:\n{link}\nAllah kabul etsin."],
    ["Mesajlar", "birak_yazi", "Okuma sayfasında hatmi bırakma yazısı", "Hatmi bırakmak isterseniz buradan iletişime geçebilirsiniz"],
    ["İrtibat", "irtibat_yazi", "İrtibat yazısı (menüde ve giriş ekranının altında)", "Görüş ve istekleriniz için"],
    ["İrtibat", "irtibat_tel", "İrtibat numarası (arama ve WhatsApp)", "0544 926 80 21"],
    ["Mesajlar", "birak_tel", "Hatmi bırakma mesajının gideceği numara", "0544 926 80 21"],
    ["Mesajlar", "birak_mesaj", "Hatmi bırakma mesajı ({ad}, {hatim}, {yer})", "Selamün aleyküm.\nHatmimi bırakmak istiyorum.\nİsim: {ad}\nHatim: {hatim}\nYerim: {yer}"]
  ];
  /* Bölümler: g = sıra grubu, gizlenebilir; aynı gruptakilerin sırası panodan değiştirilir */
  var B = [
    ["kitaplar", "kitap_evrad", "Kur'an ve Evrad düğmesi"],
    ["kitaplar", "kitap_risale", "Risale-i Nur Külliyatı düğmesi"],
    ["evrad", "kitap_kuran", "Kur'an-ı Kerîm"],
    ["evrad", "kitap_hizb", "Hizbü'l-Hakaik (Büyük Cevşen)"],
    ["evrad", "kitap_hizbk", "Hizbü'l-Kur'an"],
    ["evrad", "kitap_tesbihat", "Tesbihat"],
    ["yeral", "kuran", "Dönerli Kur'an Hatmi"],
    ["yeral", "kuran30", "Aylık Kur'an Hatmi"],
    ["yeral", "kuranhf", "Haftalık Kur'an Hatmi"],
    ["yeral", "ucaylar", "Üç Aylar Hatmi"],
    ["yeral", "cevsen", "Cevşen Hatmi"],
    ["yeral", "hizbk", "Hizbü'l-Kur'an Hatmi"],
    ["yeral", "mubarek", "Mübarek gün hatimleri"],
    ["yeral", "sahsi", "Şahsî Kur'an Hatmi"],
    ["ekran", "kayit_ol", "Giriş ve kayıtsız ekranda \"Kayıt Ol\""],
    ["ekran", "kayitsiz_giris", "Giriş ekranında \"Kayıtsız Giriş\""],
    ["ekran", "mubarek_ana", "Ana ekranda mübarek gün hatimleri"],
    ["ekran", "ortak_ana", "Ana ekranda ortak okumalar"],
    ["ekran", "sure_satir", "Ana ekranda bugünkü okuma süresi"],
    ["ekran", "aile_takip", "☰ Menü'de Aile takibi"],
    ["ekran", "gunluk_kart", "Günün ilk açılışında bildirim kartı"],
    ["ekran", "ozet_kart", "Uygulamadan okuyana haftalık ve aylık okuma özeti"],
    ["ekran", "gunluk_imza", "Bildirim kartında imza"],
    ["ekran", "kitaplar_liste", "Okuma yerleri ekranında kitap kartları"]
  ];
  var GRUP_AD = { kitaplar: "Kitap düğmeleri", evrad: "Kur'an ve Evrad içindeki kitaplar", yeral: "Hatimden yer al sayfasındaki hatimler", ekran: "Diğer bölümler" };
  var V = {}; M.forEach(function (x) { V[x[1]] = x[3]; });

  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var ONIZ = /[?&]onizleme=/.test(location.search), DUZ = ONIZ && /[?&]duzenle=1/.test(location.search);
  /* TAM: panoda uygulamanın bütünü çalışır (giriş, kayıt, okuma…); oniz.js kayıtları korur */
  var TAM = ONIZ && /[?&]onizleme=tam\b/.test(location.search) && !!window.HP_PANO_ONIZ;
  /* Düzenleme modunda her yazı görünmez işaretlerle sarılır; duzen.js bunları basılı tutulabilen parçalara çevirir.
     İşaret: \uE000 + kayıt no (\uE100…) + yazı + \uE001 */
  var REG = [], regI = 0;
  var sar = function (k, d, t) { if (!DUZ || t === "") return t; var i = regI++ % 5000; REG[i] = { k: k, d: d || null }; return "\uE000" + String.fromCharCode(0xE100 + i) + t + "\uE001"; };
  var A = { m: {}, gizli: {}, sira: {} };
  var yukle = function () {
    var s = LSg(ONIZ ? "hp_oku_ayar_taslak" : "hp_oku_ayar"), j = null;
    try { j = JSON.parse(s || "null"); } catch (e) {}
    A = { m: (j && j.m) || {}, gizli: (j && j.gizli) || {}, sira: (j && j.sira) || {}, s: (j && j.s) || 0 };
  };
  yukle();
  var doldur = function (t, d) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return d && d[k] != null ? d[k] : m; }); };
  var geldi, ayarGeldi = new Promise(function (r) { geldi = r; });   /* sunucudaki ayar alınınca (ya da alınamayınca) */
  var H = {
    ayarGeldi: ayarGeldi,
    T: function (k, d) { var v = A.m[k]; if (typeof v === "string" && !v.trim()) return DUZ ? sar(k, d, "(boş)") : ""; if (typeof v !== "string") v = V[k]; return sar(k, d, doldur(v == null ? k : v, d)); },
    ham: function (k) { var v = A.m[k]; return typeof v === "string" ? (v.trim() ? v : "") : V[k]; },
    doldur: doldur, REG: REG, DUZENLE: DUZ, TAM: TAM, KISITLI: ONIZ && !TAM,
    varsayilan: function (k) { return V[k]; },
    goster: function (k) { return DUZ || !A.gizli[k]; },   /* düzenlemede gizliler de soluk görünür */
    gizliMi: function (k) { return !!A.gizli[k]; },
    /* bir grubun sırası (gizliler dahil); panoda yeni eklenen bölümler sona eklenir */
    sira: function (g) {
      var hepsi = B.filter(function (x) { return x[0] === g; }).map(function (x) { return x[1]; }), s = (A.sira[g] || []).filter(function (k) { return hepsi.indexOf(k) >= 0; });
      /* yeni eklenen bölüm, kendinden önceki bölümün hemen arkasına girer (ör. 30 Gün Hatmi → Dönerli Kur'an'ın altı) */
      hepsi.forEach(function (k, i) { if (s.indexOf(k) >= 0) return; var o = i > 0 ? s.indexOf(hepsi[i - 1]) : -1; if (o >= 0) s.splice(o + 1, 0, k); else s.push(k); }); return s;
    },
    gorunen: function (g) { return H.sira(g).filter(H.goster); },
    METINLER: M, BOLUMLER: B, GRUP_AD: GRUP_AD, ONIZLEME: ONIZ,
    ayar: function () { return A; },
    yenidenYukle: yukle,
    /* Sunucudan güncel ayarı al; değiştiyse sakla. yenile: değişince sayfayı bir kez yeniden yükle */
    guncelle: function (secenek) {
      if (ONIZ) return;
      var L = (window.HP_APILER || []).slice(), i = 0, body = JSON.stringify({ op: "okuAyar" });
      var dene = function () {
        if (i >= L.length) return geldi();
        fetch(L[i++], { method: "POST", body: body, redirect: "follow" }).then(function (r) { return r.json(); }).then(function (j) {
          if (!j || j.error) return dene();
          LSs("hp_yn_acik", JSON.stringify(j.yn || {})); geldi();   /* yöneticinin gösterdiği yenilikler (gunluk.js) */
          var yeni = JSON.stringify(j.ayar || {}), eski = LSg("hp_oku_ayar") || "{}";
          if (yeni === eski) return;
          LSs("hp_oku_ayar", yeni); yukle();
          if (secenek && secenek.yenile) { var k = "hp_oku_ayar_yenilendi"; try { if (sessionStorage.getItem(k) !== yeni.length + ":" + (j.ayar && j.ayar.s)) { sessionStorage.setItem(k, yeni.length + ":" + (j.ayar && j.ayar.s)); location.reload(); } } catch (e) {} }
        }).catch(dene);
      };
      dene();
    }
  };
  window.HPMetin = H;
  if (DUZ) { var sc = document.createElement("script"); sc.src = String((document.currentScript || {}).src || "metin.js").replace(/metin\.js.*$/, "duzen.js?v=20261226ev1"); document.head.appendChild(sc); }
})();
