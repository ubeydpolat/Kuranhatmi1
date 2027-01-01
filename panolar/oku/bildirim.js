/* Hatim Panoları – okuma uygulaması: ⚙ Ayarlar (bildirimler, takvim, senelik çizelge, internetsiz okuma, kullanma talimatı).
   Okuma yerleri ana ekranı (oku/) ve okuma sayfası (kuran-oku/) birlikte kullanır.

   ⚙ Ayarlar: her özellik tek satır. 🔔 Bildirimler satırı ayrı pencere açar.
   🔔 Okuma hatırlatmaları: "＋ Bildirim ekle" ile istenen kadar; saate ya da namaz vaktine göre (Diyanet), haftanın
     seçilen günlerinde (her gün = günlük, tek gün = haftalık); isteğe bağlı yalnız o günün yeri okunmadıysa.
   Hatim duyuruları dahilidir, ayarlanmaz (saat 10:00): Cuma yeni cüz, cüz okunmayacak Cumalar, Ramazan 29 gün çekince
     bir gün erken başlama uyarısı (Kur'an hatmi okuyanlara); kandil ve mübarek geceler, bayram tebriği (herkese).
   Deneme bildirimi yalnız yönetici telefonunda (panoları düzenleyen cihaz).
   Bildirimler önceden hesaplanır (30 günlük plan); uygulama açıkken sayfa, kapalıyken servis çalışanı (arka plan eşitleme,
   ana ekrana yüklü uygulamada) zamanı gelenleri gösterir. Her bildirim sesli/titreşimli gelir (renotify).
   📅 Takvime ekle: Kur'an hatmi cüzleri KUR'AN HATİMİ takvimine, Cevşen hatmi bölümleri CEVŞEN takvimine abonelikle (kendiliğinden güncellenir).
   🗓 Senelik hatim çizelgesi: cüz takip listesi resim olarak (göster, indir, paylaş; yalnız Kur'an hatmi).
   📥 İnternetsiz okuma: okuma sayfası, yazı tipleri, 30 cüz ve Hizbü'l-Hakaik telefona indirilir; haftada bir yenilenir. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return location.href.replace(/(panolar\/).*$/, "$1"); } })();
  var G = 864e5;
  var gunOf = function (d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / G); };
  var bugun = function () { return gunOf(new Date()); };
  var isoGun = function (s) { var m = String(s || "").match(/^(\d{4})-?(\d{2})-?(\d{2})$/); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / G) : NaN; };
  var hg = function (g) { return (new Date(g * G).getUTCDay() + 6) % 7; };          /* 0 = Pazartesi … 6 = Pazar */
  var cuma = function (g) { return new Date(g * G).getUTCDay() === 5; };
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var GUNLER = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  var GK = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];
  var trTarih = function (g) { var x = new Date(g * G); return x.getUTCDate() + " " + AYLAR[x.getUTCMonth()] + " " + GUNLER[hg(g)]; };
  var dk = function (s) { var m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : -1; };
  var anOf = function (g, dakika) { var x = new Date(g * G); return new Date(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate(), 0, dakika, 0, 0).getTime(); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var YONETICI = function () { return !!LSg("hp_key"); };   /* panoları düzenleyen (yönetici) cihaz */

  /* ===================== Ayarlar ===================== */
  var VAKIT = [["imsak", "İmsak", "İmsaktan"], ["gunes", "Güneş", "Güneşten"], ["ogle", "Öğle", "Öğleden"], ["ikindi", "İkindi", "İkindiden"], ["aksam", "Akşam", "Akşamdan"], ["yatsi", "Yatsı", "Yatsıdan"]];
  var FARK = [[-30, "30 dk önce"], [-15, "15 dk önce"], [0, "vaktinde"], [15, "15 dk sonra"], [30, "30 dk sonra"], [45, "45 dk sonra"], [60, "1 saat sonra"], [90, "1,5 saat sonra"], [120, "2 saat sonra"]];
  var HEPSI = [1, 1, 1, 1, 1, 1, 1];
  var yeniId = function () { return "b" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); };
  var NVONCE = [[0, "Önce yok"], [5, "5 dk önce"], [10, "10 dk önce"], [15, "15 dk önce"], [20, "20 dk önce"], [30, "30 dk önce"], [45, "45 dk önce"], [60, "60 dk önce"]];
  function namazVarsayilan() { var o = {}; VAKIT.forEach(function (v) { o[v[0]] = { ac: false, once: 0 }; }); return o; }
  function varsayilan() {
    var e = LSj("hp_bild", {}) || {};                               /* eski ayar (gün başı / gün sonu) taşınır */
    return {
      okuma: [
        { id: "bas", acik: e.basA !== false, tip: "saat", saat: e.bas || "11:00", vakit: "ogle", fark: 0, gun: HEPSI.slice(), kosul: 1 },
        { id: "son", acik: e.sonA !== false, tip: "saat", saat: e.son || "23:00", vakit: "yatsi", fark: 30, gun: HEPSI.slice(), kosul: 1 }
      ],
      namaz: namazVarsayilan()
    };
  }
  function ayar() {
    var a = LSj("hp_bild2", null); if (!a || !Array.isArray(a.okuma)) a = varsayilan();
    a.okuma.forEach(function (o) { if (!Array.isArray(o.gun) || o.gun.length !== 7) o.gun = HEPSI.slice(); if (!o.id) o.id = yeniId(); });
    if (!a.namaz || typeof a.namaz !== "object") a.namaz = namazVarsayilan();
    else VAKIT.forEach(function (v) { var n = a.namaz[v[0]]; a.namaz[v[0]] = n && typeof n === "object" ? { ac: !!n.ac, once: +n.once || 0 } : { ac: false, once: 0 }; });
    return a;
  }
  function ayarKaydet(a) { LSs("hp_bild2", JSON.stringify(a)); }

  /* ===================== Namaz vakitleri (Diyanet; okuma sayfasıyla aynı kayıt) ===================== */
  var VAPI = "https://ezanvakti.emushaf.net/";
  var vYer = function () { return LSj("ko_dyer", null); };
  function vakitDk(g, i) {
    var x = new Date(g * G), k = ("0" + x.getUTCDate()).slice(-2) + "." + ("0" + (x.getUTCMonth() + 1)).slice(-2) + "." + x.getUTCFullYear();
    var L = LSj("ko_dvakit", {}) || {}, y = vYer(); if (!y || LSj("ko_dvakitYer", null) !== y.id || !L[k]) return -1;
    return dk(L[k][i]);
  }
  var vGetiriliyor = false;
  function vakitYenile() {
    var y = vYer(); if (!y || vGetiriliyor || !navigator.onLine) return Promise.resolve(false);
    var L = LSj("ko_dvakit", {}) || {}, ileri = bugun() + 10;
    if (LSj("ko_dvakitYer", null) === y.id && vakitDk(ileri, 0) >= 0) return Promise.resolve(true);
    vGetiriliyor = true;
    return fetch(VAPI + "vakitler/" + y.id).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var M = {}; j.forEach(function (x) { M[x.MiladiTarihKisa] = ["Imsak", "Gunes", "Ogle", "Ikindi", "Aksam", "Yatsi"].map(function (v) { return String(x[v]).slice(0, 5); }); });
      if (!Object.keys(M).length) throw 0;
      LSs("ko_dvakit", JSON.stringify(M)); LSs("ko_dvakitYer", JSON.stringify(y.id)); return true;
    }).catch(function () { return false; }).then(function (ok) { vGetiriliyor = false; return ok; });
  }

  /* ===================== Dini günler (Diyanet) ===================== */
  /* Diyanet'in yayımladığı tarihler (kandiller gecesinin akşamı). Tabloda olmayan yıllar hicri takvimden hesaplanır. */
  var DINI_T = {
    1448: { reg: "2026-12-10", mir: "2027-01-04", ber: "2027-01-22", ram: "2027-02-08", kad: "2027-03-05", sev: "2027-03-09", kur: "2027-05-16" },
    1449: { muh: "2027-06-06", asu: "2027-06-15", mev: "2027-08-13", reg: "2027-12-02", mir: "2027-12-24" }
  };
  var HICRI = { muh: [1, 1], asu: [10, 1], mev: [11, 3], reg: [1, 7], mir: [26, 7], ber: [14, 8], ram: [1, 9], kad: [26, 9], sev: [1, 10], kur: [10, 12] };
  var DINI_AD = { muh: "Hicri Yılbaşı", asu: "Aşure Günü", mev: "Mevlid Kandili", reg: "Regaip Kandili", mir: "Miraç Kandili", ber: "Berat Kandili",
    kad: "Kadir Gecesi", sev: "Ramazan Bayramı", kur: "Kurban Bayramı", ram: "Ramazan" };
  var hicriOf = (function () {
    try {
      var f = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
      var t = function (g) { var o = {}; f.formatToParts(new Date(g * G + 432e5)).forEach(function (x) { o[x.type] = x.value; }); return { d: +o.day, m: +o.month, y: parseInt(o.year, 10) }; };
      var s = t(isoGun("2027-02-08")); if (!(s.y === 1448 && s.m === 9 && s.d === 1)) return null;
      return t;
    } catch (e) { return null; }
  })();
  function hToG(y, m, d) {
    if (!hicriOf) return NaN;
    var tah = Math.round(d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 + Math.floor((3 + 11 * y) / 30) + 1948439.5 - 1 - 2440587.5);
    for (var i = 0; i <= 8; i++) for (var s = -1; s <= 1; s += 2) { var g = tah + i * s, h = hicriOf(g); if (h.y === y && h.m === m && h.d === d) return g; }
    return NaN;
  }
  var diniOnb = {};
  function diniGunler(g1, g2) {
    var anahtar = g1 + "-" + g2; if (diniOnb[anahtar]) return diniOnb[anahtar];
    var hy = hicriOf ? hicriOf(g1).y : 1448, out = [];
    for (var y = hy - 1; y <= hy + 2; y++) Object.keys(HICRI).forEach(function (kod) {
      var g = DINI_T[y] && DINI_T[y][kod] ? isoGun(DINI_T[y][kod]) : NaN;
      if (isNaN(g)) {
        g = hToG(y, HICRI[kod][1], HICRI[kod][0]);
        if (!isNaN(g) && kod === "reg") { while (!cuma(g)) g++; g--; }                 /* Recep'in ilk Cuma gecesi (Perşembe akşamı) */
      }
      if (!isNaN(g) && g >= g1 && g <= g2) out.push({ kod: kod, g: g, y: y });
    });
    out.sort(function (a, b) { return a.g - b.g; });
    return (diniOnb[anahtar] = out);
  }
  /* Ramazan 29 gün mü (günlük okuma bir gün önce başlar)? → { ram, sev } */
  function ramazanlar(g1, g2) {
    var D = diniGunler(g1 - 40, g2 + 40), R = [];
    D.forEach(function (x) { if (x.kod !== "ram") return; var s = D.filter(function (z) { return z.kod === "sev" && z.y === x.y; })[0]; if (s) R.push({ ram: x.g, sev: s.g, r29: s.g - x.g === 29 }); });
    return R;
  }

  /* ===================== Kur'an hatmi programı (okuma uygulaması linkindeki c, t, k'dan) ===================== */
  /* l = "Etiket|okuma sayfası sorgusu"; Kur'an hatmi sorgusu: c=cüz&t=YYYYMMDD&k=gün aralıkları (cuma; Ramazan'da her gün) */
  function kuranYerleri(link) {   /* link: başka birinin yerleri (yardimci.js); yoksa bu telefondaki okuyucunun */
    var q; try { q = new URLSearchParams(link || LSg("hp_oku_link") || ""); } catch (e) { return []; }
    var ad0 = q.get("ad") || LSg("hp_oku_ad") || "", R = [];
    q.getAll("l").forEach(function (x) {
      var j = x.indexOf("|"); if (j < 0) return;
      var u = new URLSearchParams(x.slice(j + 1)), c = parseInt(u.get("c") || u.get("cuz") || "", 10), t = isoGun(u.get("t")), k = u.get("k");
      if (!(c >= 1 && c <= 30) || isNaN(t) || !k) return;
      var P = [{ s: t, c: c }], g = t, cc = c, ls = k.split(".");
      for (var i = 0; i < ls.length; i++) {
        var m = ls[i].split("*"), d = +m[0], n = +(m[1] || 1); if (!(d > 0) || !(n > 0)) break;
        for (var z = 0; z < n; z++) { g += d; cc = cc % 30 + 1; P.push({ s: g, c: cc }); }
      }
      var et = x.slice(0, j).split(" – "); et.shift();
      var ay = u.get("ay") === "1";   /* 30 Gün Hatmi: her ayın 1'inde bir sonraki cüz, ara yok */
      var hf = u.get("hf") === "1";   /* Haftalık Kur'an Hatmi: Ramazan dahil her Cuma bir sonraki cüz (bayram Cumasında ara) */
      R.push({ etiket: et.join(" – "), ad: (u.get("ad") || ad0).slice(0, 60), h: +u.get("h") === 1 || +u.get("h") === 2 ? +u.get("h") : 0, tk: parseInt(u.get("tk") || "", 10) || 0,
        ay: ay, hf: hf, ta: ay || hf ? parseInt(u.get("ta") || "", 10) || 0 : 0, t: t, c: c, D: ay ? ayDonemler(P) : donemler(P),
        d: u.get("d") === "1" /* hesap sahibinin kendi yeri değil, maiyetindeki birinin yeri: yalnız Ayarlar'daki Takvime ekle/Senelik çizelge listesinde isimle gösterilir */ });
    });
    return R;
  }
  /* Cevşen hatmi takvimleri (Cevsenhatmi/t.html?N, 14 takvim; 28.11.2026'da N. takvim (N+2). bölümü okur).
     Linkteki hr = a.d.y: d gününde a. bölüm, her gün y kadar ilerler; yalnız günde bir ilerleyen (y = 1) yere takvim eşleşir. */
  function cevsenTakvimleri() {
    var q; try { q = new URLSearchParams(LSg("hp_oku_link") || ""); } catch (e) { return []; }
    var T0 = isoGun("2026-11-28"), R = [];
    q.getAll("l").forEach(function (x) {
      var j = x.indexOf("|"); if (j < 0) return;
      var hm = String(new URLSearchParams(x.slice(j + 1)).get("hr") || "").split("."), a = +hm[0], d = +hm[1], y = +hm[2] || 1;
      if (!(a >= 1 && a <= 14 && d > 0) || y !== 1) return;
      R.push({ etiket: x.slice(0, j), n: ((a - 3 - d + T0) % 14 + 14) % 14 + 1 });
    });
    return R;
  }
  /* 30 Gün Hatmi dönemleri: her biri bir sonraki geçişe (ayın 1'i) kadar sürer */
  function ayDonemler(P) {
    var D = []; for (var i = 0; i + 1 < P.length; i++) D.push({ s: P[i].s, son: P[i + 1].s - 1, c: P[i].c, g: false, ay: 1 }); return D;
  }
  /* Dönemler: { s, son (son okuma günü), c, g (günlük mü) } ve aralar { bos, a, b, sonraki } (cüz okunmayan günler) */
  function donemler(P) {
    var D = [];
    /* İlk nokta linkin oluşturulduğu gündür (hafta ortası olabilir): sonraki geçiş haftalıksa o hafta cumadan başlamış sayılır;
       yoksa Perşembe→Cuma gibi 1 günlük fark yanlışlıkla “günlük (Ramazan)” sanılır */
    if (P.length > 2 && P[1].s - P[0].s < 7 && P[2].s - P[1].s > 1) P = [{ s: P[1].s - 7, c: P[0].c }].concat(P.slice(1));
    for (var i = 0; i < P.length; i++) {
      var p = P[i], n = P[i + 1]; if (!n) break;                      /* son geçişin bitişi bilinmez: listeye alınmaz */
      var gl = n.s - p.s === 1 || (i > 0 && p.s - P[i - 1].s === 1);
      var son = gl ? p.s : Math.min(p.s + 6, n.s - 1);
      D.push({ s: p.s, son: son, c: p.c, g: gl });
      if (n.s - 1 > son) D.push({ bos: 1, a: son + 1, b: n.s - 1, sonraki: { s: n.s, c: n.c, g: !!(P[i + 2] && P[i + 2].s - n.s === 1) } });
    }
    return D;
  }
  var cuzAd = function (c, h) { return c + ". cüz" + (h ? "ün " + (h === 1 ? "ilk" : "ikinci") + " yarısı" : ""); };
  /* Kur'an hatmi takvim numarası (KUR'AN HATİMİ N = N. cüzden başlayanlar; 27.11.2026 Cuma N. cüz okundu) */
  function takvimNo(e) {
    if (e.ay || e.hf) return 0;
    if (e.tk >= 1 && e.tk <= 30) return e.tk;
    var A = isoGun("2026-11-27"), son = isoGun("2027-02-05");
    if (e.t >= A && e.t < son) return ((e.c - 1 - Math.floor((e.t - A) / 7)) % 30 + 30) % 30 + 1;
    return 0;
  }

  /* ===================== Namaz uyarısı telefonun alarmıyla (Android uygulaması 1.0.12'den beri) =====================
     Uygulama kapalıyken telefon sayfayı geç uyandırabildiği için namaz uyarısını Android uygulaması kendi alarmıyla verir.
     Android ana ekranı açarken kurulu ayarı adrese yazar (#nz=…; index.html hp_nz'ye saklar), "0": kurulu değil. Ayar buradan
     okumanamaz:// bağlantısıyla geçer (NamazAyar.java). Kurulu ayar buradakiyle aynıysa sayfa namaz uyarısı göstermez. */
  function alarmOzet(a) {   /* "9676-101111-0.20.0.0.0.0": yer no, vaktinde mi (altı vakit), kaç dakika önce; NamazPlan.java ile aynı biçim */
    var y = vYer(), ac = "", once = []; if (!y || !/^\d{1,6}$/.test(y.id)) return "0";
    VAKIT.forEach(function (v) { var n = (a.namaz && a.namaz[v[0]]) || {}; ac += n.ac && v[0] !== "gunes" ? "1" : "0"; once.push(+n.once || 0); });
    return /1/.test(ac) || once.some(Boolean) ? y.id + "-" + ac + "-" + once.join(".") : "0";
  }
  /* Android'in son bildirdiği ayar; on gündür uygulamadan girilmediyse (kaldırılmış olabilir) sayılmaz → null */
  function alarmKurulu() { var z = LSj("hp_nz", null); return z && typeof z.o === "string" && Date.now() - z.t < 10 * G ? z.o : null; }
  function alarmVeriyor(a) { var k = alarmKurulu(); return !!k && k !== "0" && k === alarmOzet(a || ayar()); }
  function alarmFarkli() { var k = alarmKurulu(); return k !== null && k !== alarmOzet(ayar()); }
  /* Dokunuşun ardından çağrılır. Android'in penceresi açılınca sayfa geride kalır: ayarın geçtiği bundan anlaşılır */
  function alarmGonder(bitti) {
    var o = alarmOzet(ayar()), oldu = false;
    var gecti = function () { if (oldu) return; oldu = true; birak(); LSs("hp_nz", JSON.stringify({ o: o, t: Date.now() })); durumYaz(); if (bitti) bitti(); };
    var gizli = function () { if (document.hidden) gecti(); };
    var birak = function () { window.removeEventListener("blur", gecti); document.removeEventListener("visibilitychange", gizli); };
    window.addEventListener("blur", gecti); document.addEventListener("visibilitychange", gizli); setTimeout(birak, 3000);
    location.href = "intent://ayar?o=" + o + "#Intent;scheme=okumanamaz;package=io.github.ubeydpolat.okuma;end";
  }
  /* Ana ekranda: Android'deki ayar buradakinden farklıysa tek dokunuşla geçirilir */
  function alarmKutu() {
    var L = document.getElementById("liste"), e = document.getElementById("namazAlarm");
    var ac = L && L.parentNode && alarmFarkli() && !(window.HPMetin && HPMetin.KISITLI) && !/[?&]onizleme=/.test(location.search) && !(+LSg("hp_nz_sonra") > Date.now());
    if (!ac) { if (e) e.remove(); return; }
    if (e) return;
    e = document.createElement("section"); e.id = "namazAlarm"; e.setAttribute("aria-label", "Namaz uyarısı");
    e.style.cssText = "box-sizing:border-box;max-width:488px;margin:14px auto 0;width:calc(100% - 32px);padding:12px 14px;border:2px solid #d9ad3f;border-radius:14px;background:var(--kart);color:var(--ink);text-align:center";
    var b = "min-height:46px;border-radius:12px;font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer;";
    e.innerHTML = '<b style="display:block;margin-bottom:10px;font-size:1.02rem">🕌 ' + (alarmKurulu() === "0" ? "Namaz uyarısı tam vaktinde gelsin" : "Namaz uyarısı ayarınız değişti") + '</b><div style="display:flex;gap:10px"><button type="button" class="s" style="' + b + 'flex:0 0 32%;background:transparent;color:inherit;border:1.5px solid var(--altin)">Sonra</button>' +
      '<button type="button" class="g" style="' + b + 'flex:1;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)">' + (alarmKurulu() === "0" ? "Kur" : "Uygula") + "</button></div>";
    e.querySelector(".s").onclick = function () { LSs("hp_nz_sonra", String(Date.now() + 3 * G)); e.remove(); };
    e.querySelector(".g").onclick = function () { alarmGonder(alarmKutu); };
    L.parentNode.insertBefore(e, L);
  }

  /* ===================== Bildirim planı ===================== */
  var UFUK = 30, DUYURU = 600;   /* hatim duyuruları sabit: saat 10:00 */
  function okumaOzet(o) {
    var z = o.tip === "vakit" ? (function () {
      var v = VAKIT.filter(function (x) { return x[0] === o.vakit; })[0] || VAKIT[2], f = +o.fark || 0;
      return f === 0 ? v[1] + " vaktinde" : v[2] + " " + (FARK.filter(function (x) { return x[0] === f; })[0] || [0, Math.abs(f) + " dk " + (f > 0 ? "sonra" : "önce")])[1];
    })() : o.saat;
    var n = o.gun.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0), gz;
    if (n === 7) gz = "Her gün"; else if (n === 5 && o.gun.slice(0, 5).every(Boolean)) gz = "Hafta içi"; else if (n === 2 && o.gun[5] && o.gun[6]) gz = "Hafta sonu";
    else if (n === 1) gz = "Her " + GUNLER[o.gun.indexOf(1) >= 0 ? o.gun.indexOf(1) : o.gun.indexOf(true)]; else gz = GK.filter(function (x, i) { return o.gun[i]; }).join(", ");
    return { zaman: z, gun: gz };
  }
  function plan() {
    var a = ayar(), B = bugun(), out = [], ds = DUYURU;
    var ekle = function (o) { if (o.t && !isNaN(o.t)) out.push(o); };
    /* Okuma hatırlatmaları */
    a.okuma.forEach(function (o) {
      if (!o.acik) return;
      for (var g = B - 1; g <= B + UFUK; g++) {
        if (!o.gun[hg(g)]) continue;
        var m = o.tip === "vakit" ? (function () { var i = VAKIT.map(function (x) { return x[0]; }).indexOf(o.vakit), v = vakitDk(g, i < 0 ? 2 : i); return v < 0 ? -1 : v + (+o.fark || 0); })() : dk(o.saat);
        if (m < 0) continue;
        ekle({ id: "o:" + o.id + ":" + g + ":" + m, tur: "o", g: g, t: anOf(g, m), k: o.kosul ? 1 : 0 });
      }
    });
    /* Namaz vakti bildirimleri (vaktinde ve/ya da kaç dakika önce; kullanıcının kendi ayarı).
       Güneş namaz vakti değil (namaz kılınmaz): "vaktinde" bildirimi hiç üretilmez; "X dakika önce" seçilirse
       bu, Sabah namazının vaktinin çıkmasına kalan süre uyarısı olarak gönderilir (metni ona göre). */
    if (!alarmVeriyor(a)) VAKIT.forEach(function (v, i) {
      var n = a.namaz && a.namaz[v[0]]; if (!n || (!n.ac && !(n.once > 0))) return;
      var gunes = v[0] === "gunes";
      for (var g = B - 1; g <= B + UFUK; g++) {
        var m = vakitDk(g, i); if (m < 0) continue;
        var mS = i < VAKIT.length - 1 ? vakitDk(g, i + 1) : 1440;   /* b: bildirimin geçerli olduğu son an (bkz. namazMetni) */
        if (n.ac && !gunes) ekle({ id: "nv:" + v[0] + ":" + g, tur: "nv", g: g, t: anOf(g, m), vk: v[0], b: anOf(g, mS > m ? mS : m + 60),
          baslik: "🕌 " + v[1] + " vakti girdi", govde: "" });
        if (n.once > 0) ekle({ id: "nv:" + v[0] + ":on:" + g, tur: "nv", g: g, t: anOf(g, m - n.once), vk: v[0], on: 1, b: anOf(g, m),
          baslik: gunes ? "🕌 Sabah namazı vaktinin çıkmasına " + n.once + " dakika kaldı" : "🕌 " + v[1] + " vaktine " + n.once + " dakika kaldı",
          govde: gunes ? "Sabah namazı vakti " + n.once + " dakika sonra çıkıyor (Diyanet)." : v[1] + " vakti " + n.once + " dakika sonra giriyor (Diyanet)." });
      }
    });
    var K = kuranYerleri().filter(function (e) { return !e.d; }), R = ramazanlar(B - 2, B + UFUK + 2), bitis = B + UFUK;
    var r29Of = function (g) { var r = R.filter(function (x) { return x.r29 && x.ram - 1 === g; })[0]; return r || null; };
    /* Kur'an hatmi duyuruları (birden çok yeri olan tek bildirimde) */
    if (K.length) {
      var CU = {}, OK = {};
      var AYD = {}, HFD = {}, HOK = {};
      K.forEach(function (e) {
        /* 30 Gün Hatmi: ayın 1'inde yeni cüz duyurusu (haftalık duyurulara karışmaz) */
        if (e.ay) { e.D.forEach(function (d) { if (d.s > e.t && d.s >= B - 1 && d.s <= bitis) (AYD[d.s] = AYD[d.s] || []).push({ d: d, e: e }); }); return; }
        /* Haftalık Kur'an Hatmi: Cuma yeni cüz ve bayram Cumasında ara duyurusu (dönerli hatimin günlük/Ramazan duyurularına karışmaz) */
        if (e.hf) { e.D.forEach(function (d, i) {
          if (d.bos) { for (var f = d.a; f <= d.b; f++) if (cuma(f) && f >= B - 1 && f <= bitis) (HOK[f] = HOK[f] || []).push(d); return; }
          if (d.s < B - 1 || d.s > bitis || !cuma(d.s)) return;
          var onc = e.D[i - 1]; (HFD[d.s] = HFD[d.s] || []).push({ d: d, e: e, sonrasi: onc && onc.bos ? onc : null }); }); return; }
        e.D.forEach(function (d, i) {
          if (d.bos) {
            for (var f = d.a; f <= d.b; f++) if (cuma(f) && f >= B - 1 && f <= bitis) (OK[f] = OK[f] || []).push(d);
            return;
          }
          if (d.s < B - 1 || d.s > bitis) return;
          var onceki = e.D[i - 1], ilkGunluk = d.g && !(onceki && !onceki.bos && onceki.g);
          if (d.g && !ilkGunluk) return;                                     /* Ramazan'da her gün ayrıca bildirilmez */
          if (!d.g && !cuma(d.s)) return;                                    /* linkin açıldığı ilk (yarım) hafta */
          (CU[d.s] = CU[d.s] || []).push({ d: d, e: e, sonrasi: onceki && onceki.bos ? onceki : null });
        });
      });
      Object.keys(CU).forEach(function (g) {
        g = +g; var L = CU[g], d0 = L[0].d, adlar = L.map(function (x) { return cuzAd(x.d.c, x.e.h); }).join(", ");
        var t, b;
        if (d0.g) {
          var r = r29Of(g);
          t = "🌙 Ramazan hatmi bugün başlıyor";
          b = (r ? "Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz. " : "") + "Her gün bir cüz okunacak. Bugün " + adlar + ". Allah kabul etsin.";
        } else {
          t = "📖 Bu haftaki cüzünüz: " + adlar;
          b = (L[0].sonrasi ? "Hatmimize bugün devam ediyoruz. " : "") + "Bu hafta " + adlar + " okunacak; son gün " + trTarih(d0.son) + ". Allah kabul etsin.";
        }
        ekle({ id: "c:" + g, tur: "c", g: g, t: anOf(g, ds), baslik: t, govde: b });
      });
      Object.keys(AYD).forEach(function (g) {
        g = +g; var L = AYD[g], adlar = L.map(function (x) { return cuzAd(x.d.c, x.e.h); }).join(", ");
        ekle({ id: "a:" + g, tur: "c", g: g, t: anOf(g, ds), baslik: "📖 Bu ayki cüzünüz: " + adlar,
          govde: "Aylık Kur'an Hatmi'nde bu ay " + adlar + " okunacak; son gün " + trTarih(L[0].d.son) + ". Allah kabul etsin." });
      });
      Object.keys(HFD).forEach(function (g) {
        g = +g; var L = HFD[g], adlar = L.map(function (x) { return cuzAd(x.d.c, x.e.h); }).join(", ");
        ekle({ id: "hf:" + g, tur: "c", g: g, t: anOf(g, ds), baslik: "📖 Haftalık hatim, bu haftaki cüzünüz: " + adlar,
          govde: (L[0].sonrasi ? "Hatmimize bugün devam ediyoruz. " : "") + "Haftalık Kur'an Hatmi'nde bu hafta " + adlar + " okunacak; son gün " + trTarih(L[0].d.son) + ". Allah kabul etsin." });
      });
      Object.keys(HOK).forEach(function (g) {
        g = +g; var d = HOK[g][0];
        ekle({ id: "yh:" + g, tur: "y", g: g, t: anOf(g, ds), baslik: "📕 Haftalık hatim: bu Cuma cüz okunmayacak",
          govde: "Bu hafta bayram nedeniyle cüz okunmayacak; " + trTarih(d.sonraki.s) + " günü devam edilecek." });
      });
      Object.keys(OK).forEach(function (g) {
        g = +g; var d = OK[g][0], n = d.sonraki, b;
        if (n.g) {
          var r = r29Of(n.s);
          b = r ? "Bu haftanın cüzü " + trTarih(n.s) + " günü okunacak. Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz."
                : "Bu haftanın cüzü Ramazan'ın birinde (" + trTarih(n.s) + ") okunacak.";
        } else b = "Bu hafta bayram nedeniyle cüz okunmayacak; " + trTarih(n.s) + " günü devam edilecek.";
        ekle({ id: "y:" + g, tur: "y", g: g, t: anOf(g, ds), baslik: "📕 Bu Cuma cüz okunmayacak", govde: b });
      });
      R.forEach(function (r) {
        if (!r.r29 || !K.some(function (e) { return !e.ay && !e.hf; })) return; var b0 = r.ram - 1;
        var cz = K.map(function (e) { var d = e.D.filter(function (x) { return !x.bos && x.s === b0; })[0]; return d ? cuzAd(d.c, e.h) : ""; }).filter(Boolean).join(", ");
        [3, 1].forEach(function (once) {
          var g = b0 - once; if (g < B - 1 || g > bitis) return;
          ekle({ id: "r:" + b0 + ":" + once, tur: "r", g: g, t: anOf(g, ds), baslik: "🌙 Ramazan 29 gün: hatme bir gün erken başlıyoruz",
            govde: "Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce, " + (once === 1 ? "yarın (" + trTarih(b0) + ")" : trTarih(b0) + " günü") + " başlıyoruz." + (cz ? " O gün " + cz + " okunacak." : "") });
        });
      });
    }
    /* Kandil, mübarek geceler ve bayram tebriği (herkese) */
    diniGunler(B - 1, bitis).forEach(function (x) {
      if (x.kod === "ram") return;
      var bay = x.kod === "sev" || x.kod === "kur";
      var t, b;
      if (bay) {
        t = "🎉 " + DINI_AD[x.kod] + "nız mübarek olsun";
        b = "Bayramınızı tebrik eder, hayırlara vesile olmasını dilerim.";
        if (K.length) {
          var dv = K.map(function (e) { return e.ay || e.hf ? null : e.D.filter(function (d) { return !d.bos && !d.g && d.s > x.g; })[0]; }).filter(Boolean)[0];
          if (dv && dv.s - x.g <= 10) b += " Hatmimize " + trTarih(dv.s) + " günü devam edeceğiz.";
        }
      } else if (x.kod === "muh" || x.kod === "asu") { t = "🌙 " + DINI_AD[x.kod] + (x.kod === "muh" ? "nız" : "nüz") + " mübarek olsun"; b = "Hayırlara vesile olmasını dilerim. Dualarınızı beklerim."; }
      else { t = x.kod === "kad" ? "🌙 Kadir Gecesi bu gece" : "🌙 Bu gece " + DINI_AD[x.kod]; b = (x.kod === "kad" ? "Kadir Geceniz" : DINI_AD[x.kod] + "niz") + " mübarek olsun. Dualarınızı beklerim."; }
      ekle({ id: "d:" + x.kod + ":" + x.g, tur: "d", g: x.g, t: anOf(x.g, ds), baslik: t, govde: b });
    });
    out.sort(function (p, q) { return p.t - q.t; });
    return out;
  }

  /* ===================== Okuma durumu ===================== */
  /* Kur'an hatmi yerinin (anahtar: "isim|c=..&t=..&k=..") bir günden uzun süren dönemleri; günlük okunanlar (Ramazan) girmez */
  function uzunlar(anahtar, g) {
    var u = new URLSearchParams(String(anahtar || "").split("|").slice(1).join("|")), c = parseInt(u.get("c") || "", 10), t = isoGun(u.get("t")), k = u.get("k"), h = +u.get("h");
    if (!(c >= 1 && c <= 30) || isNaN(t) || !k) return [];
    var P = [{ s: t, c: c }], ay = u.get("ayl") === "1" || u.get("ay") === "1" || u.has("a"), U = [];   /* aylık: ana ekran "ay=1"i "ayl=1" yapar (eski kayıtlarda "a=" kalmıştı) */
    k.split(".").forEach(function (x) { var m = x.split("*"), d = +m[0], n = +(m[1] || 1); for (var z = 0; d > 0 && z < n && t <= g + 60; z++) { t += d; c = c % 30 + 1; P.push({ s: t, c: c }); } });
    for (var i = 0; i + 1 < P.length; i++) {
      var p = P[i], e = P[i + 1].s - 1; if (e < g || p.s > g + 40) continue;
      /* ilk nokta linkin oluşturulduğu gündür: tek günlük görünse de sonraki geçiş uzunsa haftanın/ayın son günüdür */
      if (i ? e === p.s || p.s - P[i - 1].s === 1 : e === p.s && !(P[2] && P[2].s - P[1].s > 1)) continue;
      U.push({ s: p.s, b: ay ? e : Math.min(e, p.s - (p.s % 7 + 6) % 7 + 6), e: e, c: p.c, ad: cuzAd(p.c, h === 1 || h === 2 ? h : 0) });
    }
    return U;
  }
  /* Cüzden kalan sayfa: okuma sayfasının sakladığı kaldığı yerden (ko_son_CÜZ) */
  function kalanSayfa(c, h) {
    var n = c < 30 ? 20 : 24, a = 20 * (c - 1) + 1, b = a + n - 1, y = Math.floor(n / 2);
    if (+h === 1) b = a + y - 1; else if (+h === 2) a += y;
    var s = parseInt(LSg("ko_son_" + c) || "", 10); return b - (s >= a && s <= b ? s : a) + 1;
  }
  /* Haftalık/aylık okunan yer (Y.U: { s, b: son okuma günü, e, ad }) son gününe kadar "okunmadı" sayılmaz; kalan gün ve sayfa bildirilir.
     → { okunmadi: uyarılacak yer sayısı, bilgi: ["11. cüz · 4 gün, 12 sayfa kaldı"], son: ["11. cüz"] (bugün son günü olanlar) } — sw.js'te de aynısı */
  function ayir(Y, g) {
    var R = { okunmadi: 0, bilgi: [], son: [] };
    Y.forEach(function (y) {
      if (y.ok && y.e >= g) return;
      var u = (y.U || []).filter(function (x) { return x.s <= g && g <= x.e; })[0];
      if (u && u.b > g) { R.bilgi.push(u.ad + " · " + (u.b - g + 1) + " gün" + (y.kl && y.ks === u.s ? ", " + y.kl + " sayfa" : "") + " kaldı"); return; }
      if (u && u.b < g) return;   /* bayram arası: okunacak cüz yok, "okunmadı" denmez */
      R.okunmadi++; if (u && u.b === g) R.son.push(u.ad);
    });
    return R;
  }
  /* ana ekrandaki yerlerin anahtarları (hp_oku_yerler) + okuma sayfasının bıraktığı özet (ko_tk_ozet) */
  function durum() {
    var K = LSj("hp_oku_yerler", []) || [], O = LSj("ko_tk_ozet", {}) || {}, g = bugun();
    var Y = K.map(function (k) {
      var o = window.hpOzBul ? hpOzBul(O, k) : O[k], y = { ok: o && o.ok ? 1 : 0, e: o ? (o.e != null ? o.e : o.g) : 0 }, U = [];
      try { U = uzunlar(k, g); } catch (e) {}
      if (U.length) { y.U = U; if (U[0].s <= g) { y.ks = U[0].s; y.kl = kalanSayfa(U[0].c, (/[|&]h=([12])/.exec(k) || [])[1]); } }
      /* günlere bölünmüş yer (gunbol.js) son gününe kadar günlük yer gibi hatırlatılır */
      var gb = window.HPBol && HPBol.key(k); if (gb && y.U && gb.P.e > g) { y.U = U.filter(function (x) { return x.s > g; }); delete y.ks; delete y.kl; }
      return y;
    });
    /* Şahsî Kur'an Hatmi: onun yeri de sayılır; okuma günü değilse U ile sessiz geçilir (sahsi.js) */
    try { var sy = window.HPSahsi && HPSahsi.bildirimY(); if (sy) Y.push(sy); } catch (e) {}
    /* Hizbü'l-Kur'an Hatmi: bugünkü bölüm(ler) (hizbk.js) */
    try { if (window.HPHizbk) Y = Y.concat(HPHizbk.bildirimY()); } catch (e) {}
    var P = []; try { P = plan(); } catch (e) {}
    var A = ayir(Y, g);
    return { g: g, Y: Y, okunmadi: A.okunmadi, bilgi: A.bilgi, son: A.son, toplam: Y.length, plan: P, ad: LSg("hp_oku_ad") || "" };
  }
  var durumC = function (ad, v) { try { if (window.caches) return caches.open("hp-durum").then(function (c) { return c.put(new Request(TABAN + ad), new Response(JSON.stringify(v), { headers: { "Content-Type": "application/json" } })); }).catch(function () {}); } catch (e) {} return Promise.resolve(); };
  function durumYaz() { var d = durum(); durumC("hp-durum.json", d); return d; }

  /* Okuma hatırlatmasının metni (gösterildiği anda okunmamış yer sayısına göre) */
  function okumaMetni(x, n, m) {
    if (x.k && !n && m && m.bilgi.length) return { baslik: "📖 Okumanız devam ediyor", govde: m.bilgi.join("\n") };
    if (x.k && m && m.son.length && m.son.length === n) return { baslik: "⏳ Bugün son gün", govde: m.son.join(", ") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın." };
    if (x.k) return { baslik: new Date(x.t).getHours() >= 18 ? "🌙 Gün bitmeden okumanız bekliyor" : "📖 Bugünkü okumanız bekliyor",
      govde: (n > 1 ? n + " yeriniz" : "Yeriniz") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın." };
    return { baslik: "📖 Okuma vakti", govde: "Bugünkü okumanızı yapmayı unutmayın. Allah kabul etsin." };
  }
  /* Telefon uygulamayı geç uyandırabilir: vakti geçmiş namaz bildirimi gösterilmez (null); geciken, o anda kalan dakikayı
     ya da vaktin girdiği saati söyler. b yoksa (eski plan) süre yazıdan, "vakti girdi"de bir saat sayılır. sw.js ile bildirim.js'te aynısı */
  function namazMetni(x, now) {
    var b = x.b || x.t + (x.on ? parseInt((/(\d+) dakika/.exec(x.baslik) || [0, 0])[1], 10) : 60) * 60000;
    if (now >= b) return null;
    if (x.on) { var kal = Math.ceil((b - now) / 60000) + " dakika"; return { baslik: x.baslik.replace(/\d+ dakika/, kal), govde: x.govde.replace(/\d+ dakika/, kal) }; }
    var d = new Date(x.t), iki = function (n) { return (n < 10 ? "0" : "") + n; };
    return { baslik: x.baslik, govde: now - x.t > 300000 ? "Giriş saati " + iki(d.getHours()) + ":" + iki(d.getMinutes()) + " (Diyanet)." : x.govde };
  }
  /* Zamanı gelmiş bildirimlerden gösterilecekler (servis çalışanında da aynı kural): yalnız bugünün bildirimleri;
     aynı anda birden çok okuma hatırlatması birikmişse yalnız sonuncusu */
  function secim(P, gitti, now, d) {
    var sec = [], isaret = [], son = null;
    P.forEach(function (x) {
      if (x.g !== d.g || x.t > now || gitti[x.id]) return;
      isaret.push(x.id);
      if (x.tur === "o") { if (!d.toplam || (x.k && !d.okunmadi && !(d.bilgi.length && new Date(x.t).getHours() < 18))) return; if (!son || x.t > son.t) son = x; return; }
      if (x.tur === "nv") { var m = namazMetni(x, now); if (!m) return; x = { tur: "nv", g: x.g, baslik: m.baslik, govde: m.govde }; }
      sec.push(x);
    });
    if (son) sec.push(son);
    return { sec: sec, isaret: isaret };
  }
  var cacheOku = function (ad) { try { return caches.open("hp-durum").then(function (c) { return c.match(TABAN + ad); }).then(function (y) { return y ? y.json() : null; }).catch(function () { return null; }); } catch (e) { return Promise.resolve(null); } };
  function goster(baslik, govde, tag, okd) {   /* okd: "✓ Okudum" düğmesi (sw.js: notificationclick) */
    var se = { renotify: true, vibrate: [200, 100, 200], body: govde, icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", tag: tag || "hp-oku", data: { url: TABAN + "oku/" } };
    if (okd && navigator.serviceWorker) se.actions = [{ action: "okudum", title: "✓ Okudum" }];
    if (navigator.serviceWorker && navigator.serviceWorker.ready) return navigator.serviceWorker.ready.then(function (r) { return r.showNotification(baslik, se); }).catch(function () { try { new Notification(baslik, se); } catch (e) {} });
    try { new Notification(baslik, se); } catch (e) {} return Promise.resolve();
  }
  var kontrolEdiliyor = false;
  function kontrol() {
    var d = durumYaz();
    if (kontrolEdiliyor || !("Notification" in window) || Notification.permission !== "granted" || !window.caches) return;
    kontrolEdiliyor = true;
    cacheOku("hp-bild-son.json").then(function (gitti) {
      gitti = gitti && typeof gitti === "object" ? gitti : {};
      Object.keys(gitti).forEach(function (k) { if (!(gitti[k] >= d.g - 3)) delete gitti[k]; });
      var s = secim(d.plan, gitti, Date.now(), d); if (!s.isaret.length) return;
      s.isaret.forEach(function (id) { gitti[id] = d.g; });
      return durumC("hp-bild-son.json", gitti).then(function () {
        /* nv (namaz vakti) etiketi sw.js'teki gibi yalnız gün numarasına göre: aynı günün yeni vakit bildirimi,
           o günün önceki (artık geçmiş) vakit bildirimini otomatik kaldırır; yeni bildirim engellenmez */
        s.sec.forEach(function (x) { var m = x.tur === "o" ? okumaMetni(x, d.okunmadi, d) : x; goster(m.baslik, m.govde, "hp-" + x.tur + (x.tur === "o" ? "" : ":" + x.g), x.tur === "o" && d.okunmadi); });
      });
    }).catch(function () {}).then(function () { kontrolEdiliyor = false; });
  }
  function arkaPlanKaydet() {
    if (!navigator.serviceWorker) return;
    navigator.serviceWorker.ready.then(function (r) {
      if (!r.periodicSync) return;
      return navigator.permissions.query({ name: "periodic-background-sync" }).then(function (s) {
        if (s.state === "granted") return r.periodicSync.register("hp-hatirlat", { minInterval: 15 * 60 * 1000 });
      });
    }).catch(function () {});
  }

  /* ===================== İnternetsiz okuma ===================== */
  var INDIR_V = "29";   /* listeye dosya eklenince artır: telefonda olmayanlar iner; hepsi haftada bir yenilenir */
  var RISALE_KOD = ["asa", "barla", "emirdag", "icaz", "imankufur", "kastamonu", "lemalar", "mektubat", "mesnevi", "muhakemat", "oslemalar", "ossualar", "osmesnevi", "osicaz", "osasa", "ostarihce", "osbarla", "oskastamonu", "osemirdag", "ossikke", "osimankufur", "osmuhakemat", "osmektubat", "ossozler", "sikke", "sozler", "sualar", "tarihce"];
  function indir(zorla) {
    if (!window.caches || !navigator.onLine) return Promise.resolve(false);
    var son = +LSg("hp_indir_t") || 0, eksik = !zorla && !!LSg("hp_indir_v") && Date.now() - son < 7 * G;   /* eksik: hepsi yakında indi, yalnız listeye yeni eklenenler alınır */
    if (eksik && LSg("hp_indir_v") === INDIR_V) return Promise.resolve(true);
    var L = ["kuran-oku/", "oku/", "oku/manifest.webmanifest", "oku/bildirim.js", "oku/ayarlar.js", "oku/titre.js", "oku/rapor.js", "oku/degerlendirme.js", "oku/sabit.js", "oku/silsor.js", "oku/sira.js", "oku/bolum.js", "oku/mesaj.js", "oku/pinc.js", "oku/kitap.js", "oku/dinlesec.js", "oku/ara.js", "oku/konu.json", "oku/fihrist.json", "oku/fihrist/sozler.json", "oku/fihrist/mektubat.json", "oku/fihrist/lemalar.json", "oku/fihrist/sualar.json", "oku/fihrist/mesnevi.json", "oku/fihrist/icaz.json", "oku/fihrist/muhakemat.json", "oku/fihrist/barla.json", "oku/fihrist/kastamonu.json", "oku/fihrist/emirdag.json", "oku/fihrist/tarihce.json", "oku/fihrist/asa.json", "oku/fihrist/sikke.json", "oku/fihrist/imankufur.json", "risale-oku/lugat.js", "risale-oku/lugat/kelime.json", "risale-oku/lugat/terkip.json", "oku/sure.js", "oku/yeral.js", "oku/gunyaz.js", "oku/sahsi.js", "oku/hizbk.js", "oku/gunluk.js", "oku/hata.js", "oku/ses.js", "oku/geri.js", "oku/guncel.js", "oku/metin.js", "ikon/okuma-192.png", "ikon/kagit-eskitme.webp", "ikon/kitap-evrad.webp", "ikon/kitap-risale-ana.webp?v=2", "ikon/kitap-kuran-capraz.webp", "ikon/kitap-hizb-capraz.webp", "ikon/kitap-hizbk-capraz.webp", "ikon/kitap-tesbihat-capraz.webp", "kuran-oku/veri/sure-bilgi.json",
      "kuran-oku/osman-taha-harfler.ttf", "kuran-oku/osman-taha-harekeler.ttf", "kuran-oku/osman-taha.woff2", "kuran-oku/scheherazade.woff2",
      "kuran-oku/veri/sureler.json", "kuran-oku/veri/hizbk.json?v=1", "evrad/hizb/metin.json?v=6", "evrad/tesbihat/", "evrad/tesbihat/metin.json?v=5", "risale-oku/", "risale-oku/baslik.js", "risale-oku/yer.js", "risale-oku/resim.js", "risale-oku/dinle.js", "risale-oku/ses/liste.json", "risale-oku/lugat/meal.json", "risale-oku/lugat/osmanlica.json", "risale-oku/rika.woff2", "risale-oku/rika-kalin.woff2",
      "oku/arka.js", "oku/oniz.js", "oku/aile.js", "oku/takip.js", "oku/buyukvakit.js", "oku/yedek.js", "oku/surum.js", "oku/gunoz.js", "oku/ton.js", "evrad/hizb/"];
    ["acik-nesih", "literata", "notoserif", "bitter", "atkinson"].forEach(function (x) { L.push("risale-oku/yazi/" + x + ".woff2"); });
    ["106-1", "106-2", "112", "116", "117", "118", "125", "148", "153", "167", "170", "171", "214", "281", "321", "322", "454", "50", "552", "569", "650", "672-1", "672-2", "677", "679", "683", "684", "706", "709", "714", "723", "724", "739"].forEach(function (x) { L.push("risale-oku/resim/tarihce-" + x + ".webp"); });
    for (var i = 1; i <= 30; i++) L.push("kuran-oku/veri/" + (i < 10 ? "0" : "") + i + ".json");
    RISALE_KOD.forEach(function (kod) { L.push("risale-oku/veri/" + kod + ".json", "risale-oku/kapak/" + kod + ".webp?v=3"); });
    return caches.open("hp-v1").then(function (c) {
      var hata = 0;
      return L.reduce(function (p, u) {
        return p.then(function () { return eksik ? c.match(TABAN + u) : null; }).then(function (v) { return v ? 0 : fetch(TABAN + u, { cache: "no-cache" }).then(function (r) { if (r.ok) return c.put(TABAN + u, r); hata++; }).catch(function () { hata++; }); });
      }, Promise.resolve()).then(function () { if (!hata) { LSs("hp_indir_v", INDIR_V); if (!eksik) LSs("hp_indir_t", String(Date.now())); } return !hata; });
    }).catch(function () { return false; });
  }

  /* ===================== Dosya indirme ===================== */
  function indirDosya(blob, ad) {
    var u = URL.createObjectURL(blob), a = document.createElement("a"); a.href = u; a.download = ad; document.body.appendChild(a); a.click();
    setTimeout(function () { a.remove(); URL.revokeObjectURL(u); }, 4000);
  }
  var dosyaAd = function (s) { return String(s || "").replace(/[^\p{L}\p{N} ._-]/gu, "").replace(/\s+/g, " ").trim() || "Okuyucu"; };

  /* ===================== Senelik hatim çizelgesi (resim; panodaki cüz tablosuyla aynı görünüm) ===================== */
  function cizelgeHucreler(e) {
    var B = bugun(), A3 = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
    if (e.ay) {   /* 30 Gün Hatmi: bu aydan itibaren 24 ay, her ayın cüzü */
      var W = e.D.filter(function (d) { return d.son >= B; }).slice(0, 24);
      return { S: { pre: [], ram: [], wk: W.map(function (d) { var x = new Date(d.s * G); return { lbl: A3[x.getUTCMonth()] + " " + x.getUTCFullYear(), c: d.c }; }) },
        ilk: W.length ? W[0].s : B, son: W.length ? W[W.length - 1].son : B, r29: false };
    }
    var fmt = function (g) { var x = new Date(g * G); return ("0" + x.getUTCDate()).slice(-2) + "/" + A3[x.getUTCMonth()]; };
    if (e.hf) {   /* Haftalık Kur'an Hatmi: bu haftadan itibaren 50 hafta; bayram haftası * ile ara */
      var HW = [], i0 = null, s0 = B;
      e.D.forEach(function (d) {
        if (HW.length >= 50) return; var gs = d.bos ? d.b : d.son; if (gs < B) return;
        if (i0 == null) i0 = d.bos ? d.a : d.s; s0 = gs;
        HW.push(d.bos ? { yok: 1, lbl: fmt(Math.max(d.a, B)) } : { lbl: fmt(gs), c: d.c });
      });
      return { S: { pre: [], ram: [], wk: HW }, ilk: i0 == null ? B : i0, son: s0, r29: false };
    }
    var ara = function (a, b) { var x = new Date(a * G), y = new Date(b * G); return a === b ? fmt(a) : x.getUTCMonth() === y.getUTCMonth() ? ("0" + x.getUTCDate()).slice(-2) + "-" + ("0" + y.getUTCDate()).slice(-2) + "/" + A3[y.getUTCMonth()] : fmt(a) + "-" + fmt(b); };
    /* KURAL: önümüzdeki Ramazan'a 4 aydan az kaldıysa çizelge bir sonraki Ramazan'a kadar,
       daha fazla varsa önümüzdeki Ramazan'ın sonuna kadar gösterilir */
    var x0 = new Date(B * G), dort = Math.round(Date.UTC(x0.getUTCFullYear(), x0.getUTCMonth() + 4, x0.getUTCDate()) / 864e5);
    var R0 = ramazanlar(B, B + 400).filter(function (x) { return x.sev > B; })[0], kisa = !!(R0 && R0.ram > dort);
    var S = { pre: [], ram: [], wk: [] }, bolum = "pre", ramGordu = false, bitti = false, ilk = null, sonG = null;
    e.D.forEach(function (d) {
      if (bitti) return;
      var gs = d.bos ? d.b : d.g ? d.s : d.son; if (gs < B) return;
      if (!d.bos) {
        if (d.g && !ramGordu) { ramGordu = true; bolum = "ram"; }
        else if (d.g && bolum === "wk") { bitti = true; return; }                     /* bir sonraki Ramazan: çizelge biter */
        else if (!d.g && bolum === "ram") { if (kisa) { bitti = true; return; } bolum = "wk"; }
      } else if (bolum === "ram" && !d.sonraki.g) { if (kisa) { bitti = true; return; } bolum = "wk"; }
      if (d.bos) S[bolum].push({ yok: 1, lbl: ara(Math.max(d.a, B), d.b) });
      else S[bolum].push({ lbl: fmt(gs), c: d.c });
      if (ilk == null) ilk = d.bos ? d.a : d.s; sonG = gs;
    });
    if (!ramGordu) { S.wk = S.pre; S.pre = []; }
    var r = ramazanlar(B, sonG || B).filter(function (x) { return x.r29; })[0];
    return { S: S, ilk: ilk, son: sonG, r29: !!(r && e.D.some(function (d) { return !d.bos && d.g && d.s === r.ram - 1; })) };
  }
  function cizelgeCiz(e) {
    var H0 = cizelgeHucreler(e), S = H0.S; if (!S.pre.length && !S.ram.length && !S.wk.length) return null;
    var K = 2, W = 980, F = '"DejaVu Sans", Roboto, Arial, sans-serif', HH = 48, BH = 56, SIDE = 34;
    var pb = Math.ceil(S.pre.length / 10), rb = Math.ceil(S.ram.length / 10), wb = Math.ceil(S.wk.length / 10), PS = pb ? 30 : 0, PH = PS + pb * BH;
    var NOT = e.hf ? [["Listedeki tarihler cüzün son okuma gününü gösterir. Her Cuma bir sonraki cüze geçilir. 30. cüzü okuyanlar hatim duasını da okusun.", "#d0302a", "700 16px " + F],
      ["Ramazan'da da haftalık devam eder. *İşaretli haftalarda (bayram) cüz okunmaz, ara verilir.", "#333", "600 15px " + F]] : e.ay ? [["Her ayın 1'inde bir sonraki cüze geçilir; cüz o ayın sonuna kadar okunur. 30. cüzü okuyanlar hatim duasını da okusun.", "#d0302a", "700 16px " + F],
      ["Ramazan'da da aynı düzen devam eder.", "#333", "600 15px " + F]] :
      [["Listedeki tarihler cüzün son okuma gününü gösterir. 30. cüzü okuyanlar hatim duasını da okusun.", "#d0302a", "700 16px " + F],
      ["*İşaretli günlerde (Ramazan öncesi ve bayram) cüz okunmaz, ara verilir.", "#333", "600 15px " + F]];
    if (H0.r29) NOT.push(["Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz.", "#1f5fa8", "700 15px " + F]);
    var mg = document.createElement("canvas").getContext("2d"), NL = [];
    NOT.forEach(function (n) { mg.font = n[2]; var line = ""; n[0].split(" ").forEach(function (w) { var x = line ? line + " " + w : w; if (mg.measureText(x).width > W - 20 && line) { NL.push([line, n[1], n[2]]); line = w; } else line = x; }); NL.push([line, n[1], n[2]]); });
    var NHH = 12 + NL.length * 22, H = HH + PH + (rb + wb) * BH + NHH, cw = (W - SIDE) / 10;
    var cv = document.createElement("canvas"); cv.width = W * K; cv.height = H * K;
    var g = cv.getContext("2d"); g.scale(K, K); g.textAlign = "center"; g.textBaseline = "middle";
    var BLUE = "#1f5fa8", RED = "#d0302a", GR = "#5f7f55";
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H);
    var ad = e.ad || "", y1 = new Date(H0.ilk * G).getUTCFullYear(), y2 = new Date(H0.son * G).getUTCFullYear();
    g.font = "700 21px " + F; g.fillStyle = "#111"; g.textAlign = "left";
    var nw = Math.min(g.measureText(ad).width, 360); g.fillText(ad, 14, HH / 2, 360);
    g.fillStyle = BLUE; if (ad) g.fillRect(14 + nw + 14, 10, 2, HH - 20);
    g.textAlign = "center";
    g.fillText((e.ay ? "AYLIK KUR'AN HATMİ" : e.hf ? "HAFTALIK KUR'AN HATMİ" : (y1 === y2 ? y1 : y1 + "-" + y2) + " KUR'AN HATMİ") + " – CÜZ TAKİP LİSTESİ" + (e.h ? " (" + (e.h === 1 ? "İLK" : "İKİNCİ") + " YARI)" : ""), (14 + (ad ? nw + 30 : 0) + W) / 2, HH / 2, W - (ad ? nw + 60 : 30));
    var sect = function (list, y0, nb, bg, dc, side) {
      g.fillStyle = bg; g.fillRect(0, y0, W, nb * BH);
      g.fillStyle = BLUE; g.font = "800 15px " + F;
      var L = side.split(""), step = nb * BH / (L.length + 1);
      L.forEach(function (ch, k) { g.fillText(ch, SIDE / 2, y0 + step * (k + 1)); });
      g.strokeStyle = GR; g.lineWidth = 2;
      for (var b = 1; b < nb; b++) { g.beginPath(); g.moveTo(SIDE, y0 + b * BH); g.lineTo(W, y0 + b * BH); g.stroke(); }
      for (var c = 1; c < 10; c++) { g.beginPath(); g.moveTo(SIDE + c * cw, y0); g.lineTo(SIDE + c * cw, y0 + nb * BH); g.stroke(); }
      var reds = [];
      list.forEach(function (it, k) {
        var x = SIDE + (k % 10) * cw + cw / 2, y = y0 + Math.floor(k / 10) * BH;
        if (it.yok) { g.fillStyle = "#c0241d"; g.font = "700 13px " + F; g.fillText(it.lbl, x, y + 17, cw - 6); g.font = "700 24px " + F; g.fillText("*", x, y + 44); reds.push([SIDE + (k % 10) * cw, y]); }
        else { g.font = "700 17px " + F; g.fillStyle = dc; g.fillText(it.lbl, x, y + 17, cw - 6); g.fillStyle = "#111"; g.fillText(it.c + ".Cüz", x, y + 40, cw - 6); }
      });
      g.strokeStyle = RED; g.lineWidth = 3; reds.forEach(function (r) { g.strokeRect(r[0] + 1.5, r[1] + 1.5, cw - 3, BH - 3); });
    };
    var line = function (a) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(a[2], a[3]); g.stroke(); };
    if (pb) {
      g.fillStyle = "#f3e3b8"; g.fillRect(0, HH, W, PS);
      g.fillStyle = "#7a4b00"; g.font = "800 15px " + F; g.textAlign = "center";
      g.fillText("RAMAZAN'A KADAR – HAFTALIK", W / 2, HH + PS / 2, W - 20);
      sect(S.pre, HH + PS, pb, "#fbf1d9", RED, "");
      g.strokeStyle = BLUE; g.lineWidth = 2; [[0, HH, W, HH], [0, HH + PS, W, HH + PS], [SIDE, HH + PS, SIDE, HH + PH]].forEach(line);
    }
    var ya = HH + PH, yb = ya + rb * BH;
    if (rb) sect(S.ram, ya, rb, "#f6dfe6", BLUE, "RAMAZAN");
    if (wb) sect(S.wk, yb, wb, "#dcefc8", RED, e.ay ? "AYLIK" : "HAFTALIK");
    g.strokeStyle = BLUE; g.lineWidth = 2; [[0, ya, W, ya], [SIDE, ya, SIDE, yb + wb * BH], [0, yb + wb * BH, W, yb + wb * BH]].forEach(line);
    if (rb && wb) { g.lineWidth = 3; line([0, yb, W, yb]); }
    g.textAlign = "left"; NL.forEach(function (n, k) { g.fillStyle = n[1]; g.font = n[2]; g.fillText(n[0], 10, H - NHH + 6 + 11 + k * 22, W - 20); });
    g.strokeStyle = BLUE; g.lineWidth = 4; g.strokeRect(0, 0, W, H);
    return { cv: cv, ad: dosyaAd(ad) + (e.ay ? " 30 Gun Hatmi" : e.hf ? " Haftalik Kuran Hatmi" : " Kuran Hatmi " + (y1 === y2 ? y1 : y1 + "-" + String(y2).slice(-2))) + (e.h ? " " + e.h + ". yari" : "") + ".png" };
  }
  /* Tam ekran resim görüntüleyici: iki parmakla büyütme/küçültme, tek parmakla kaydırma, çift dokunuşla büyüt/sığdır */
  function buyutec(src) {
    var v = document.createElement("div"); v.className = "hpBuy";
    v.innerHTML = '<img alt="Cüz takip listesi" draggable="false"><button type="button" class="x" aria-label="Kapat">✕</button>';
    document.body.appendChild(v);
    var im = v.querySelector("img"), s = 1, x = 0, y = 0, min = 1, P = {}, bas = null, sonDok = 0, hareket = false;
    var uygula = function () { im.style.transform = "translate(" + x + "px," + y + "px) scale(" + s + ")"; };
    var sinirla = function () {
      var W = innerWidth, H = innerHeight, w = im.naturalWidth * s, h = im.naturalHeight * s;
      x = w <= W ? (W - w) / 2 : Math.min(0, Math.max(W - w, x));
      y = h <= H ? (H - h) / 2 : Math.min(0, Math.max(H - h, y));
    };
    var sigdir = function () { min = Math.min(innerWidth / im.naturalWidth, innerHeight / im.naturalHeight); s = min; sinirla(); uygula(); };
    var olcek = function (yeni, cx, cy) { yeni = Math.max(min, Math.min(min * 6, yeni)); x = cx - (cx - x) * yeni / s; y = cy - (cy - y) * yeni / s; s = yeni; sinirla(); uygula(); };
    im.onload = sigdir; im.src = src;
    var kapa = function () { v.remove(); removeEventListener("resize", sigdir); };
    v.querySelector(".x").onclick = kapa;
    addEventListener("resize", sigdir);
    var noktalar = function () { return Object.keys(P).map(function (k) { return P[k]; }); };
    v.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".x")) return;
      try { v.setPointerCapture(e.pointerId); } catch (x) {} P[e.pointerId] = { x: e.clientX, y: e.clientY }; hareket = false;
      var N = noktalar();
      if (N.length === 2) bas = { d: Math.hypot(N[0].x - N[1].x, N[0].y - N[1].y), s: s };
      else bas = null;
    });
    v.addEventListener("pointermove", function (e) {
      var o = P[e.pointerId]; if (!o) return;
      var dx = e.clientX - o.x, dy = e.clientY - o.y; if (Math.abs(dx) + Math.abs(dy) > 3) hareket = true;
      o.x = e.clientX; o.y = e.clientY;
      var N = noktalar();
      if (N.length === 2 && bas) { var d = Math.hypot(N[0].x - N[1].x, N[0].y - N[1].y); olcek(bas.s * d / bas.d, (N[0].x + N[1].x) / 2, (N[0].y + N[1].y) / 2); }
      else if (N.length === 1) { x += dx; y += dy; sinirla(); uygula(); }
    });
    var birak = function (e) {
      if (!P[e.pointerId]) return; delete P[e.pointerId];
      if (noktalar().length < 2) bas = null;
      if (e.type === "pointerup" && !hareket && !noktalar().length) {
        var t = Date.now();
        if (t - sonDok < 320) { if (s > min * 1.05) sigdir(); else olcek(min * 2.5, e.clientX, e.clientY); sonDok = 0; } else sonDok = t;
      }
    };
    v.addEventListener("pointerup", birak); v.addEventListener("pointercancel", birak);
    v.addEventListener("wheel", function (e) { e.preventDefault(); olcek(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, { passive: false });
  }
  function cizelgeAc(e) {
    var r = cizelgeCiz(e);
    if (!r) { tost("Çizelge için yeterli program bilgisi yok"); return; }
    var p = document.createElement("div"); p.className = "hpAyar hpCiz";
    p.innerHTML = '<div class="hpAyarK"><h2>🗓 Senelik hatim çizelgesi</h2><div class="hpCizR"></div>' +
      '<div class="dg"><button type="button" class="cI">⬇ İndir</button><button type="button" class="cP">📤 Paylaş</button></div>' +
      '<button type="button" class="ikinci cK" style="width:100%;margin-top:10px">Kapat</button></div>';
    var img = new Image(); img.alt = "Cüz takip listesi"; img.src = r.cv.toDataURL("image/png"); img.style.cssText = "width:100%;border-radius:8px;border:1px solid var(--cizgi,#e7cfa9);";
    img.style.cursor = "zoom-in"; img.onclick = function () { buyutec(img.src); };
    p.querySelector(".hpCizR").appendChild(img);
    p.querySelector(".hpCizR").insertAdjacentHTML("beforeend", '<p class="not" style="text-align:center">Büyütmek için resme dokunun</p>');
    document.body.appendChild(p);
    var kapa = function () { p.remove(); };
    p.addEventListener("click", function (ev) { if (ev.target === p) kapa(); });
    p.querySelector(".cK").onclick = kapa;
    var blob = function () { return new Promise(function (ok) { r.cv.toBlob(ok, "image/png"); }); };
    p.querySelector(".cI").onclick = function () { blob().then(function (b) { indirDosya(b, r.ad); tost("✓ Çizelge indirildi"); }); };
    var pb = p.querySelector(".cP");
    pb.onclick = function () {
      blob().then(function (b) {
        var f = new File([b], r.ad, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], title: "Kur'an hatmi cüz takip listesi" }).catch(function () {});
        else { indirDosya(b, r.ad); tost("Paylaşma desteklenmiyor; resim indirildi"); }
      });
    };
  }

  /* ===================== Ortak arayüz parçaları ===================== */
  function tost(m) { var t = document.createElement("div"); t.className = "hpTost"; t.textContent = m; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2400); }
  /* Maiyetindeki birinin takvim linki: açma + WhatsApp/SMS ile paylaşma + linki kopyalama (isimle, kime ait olduğu belli) */
  function linkKopyala(metin) {
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(metin) : Promise.reject()).then(function () { tost("✓ Link kopyalandı"); }, function () {
      try {
        var ta = document.createElement("textarea"); ta.value = metin; ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta); ta.focus(); ta.select(); document.execCommand("copy"); ta.remove(); tost("✓ Link kopyalandı");
      } catch (e) { tost("Kopyalanamadı"); }
    });
  }
  function linkPaylas(baslik, ad, url) {
    var P = pencere(baslik, 1), metin = ad + " için takvim linki:\n" + url;
    P.ic.innerHTML = '<p class="not" style="text-align:center">' + esc(ad) + "</p>" +
      '<div class="dg" style="flex-direction:column;gap:8px">' +
      '<button type="button" class="lpA" style="width:100%">🔗 Aç</button>' +
      '<button type="button" class="lpW" style="width:100%">💬 WhatsApp ile paylaş</button>' +
      '<button type="button" class="lpS" style="width:100%">✉️ SMS ile paylaş</button>' +
      '<button type="button" class="ikinci lpK" style="width:100%">📋 Linki kopyala</button></div>';
    P.ic.querySelector(".lpA").onclick = function () { window.open(url, "_blank", "noopener"); };
    P.ic.querySelector(".lpW").onclick = function () { window.open("https://wa.me/?text=" + encodeURIComponent(metin), "_blank", "noopener"); };
    P.ic.querySelector(".lpS").onclick = function () { window.open("sms:?body=" + encodeURIComponent(metin)); };
    P.ic.querySelector(".lpK").onclick = function () { linkKopyala(url); };
  }
  function izinIste() {
    if (!("Notification" in window)) return Promise.resolve("yok");
    if (Notification.permission !== "default") return Promise.resolve(Notification.permission);
    /* soru hiç görünmeden hemen dönerse Chrome sessizce engellemiştir (birkaç kez kapatılınca): reddedilmiş sayılır */
    var t0 = Date.now();
    return Notification.requestPermission().catch(function () { return Notification.permission; }).then(function (iz) { return iz === "default" && Date.now() - t0 < 700 ? "denied" : iz; });
  }
  /* Namaz vakitleri için il / ilçe seçimi (okuma sayfasındaki seçimle aynı kayıt) */
  function yerSec(bitti) {
    var p = document.createElement("div"); p.className = "hpAyar"; p.style.zIndex = "85";
    p.innerHTML = '<div class="hpAyarK"><h2>📍 Namaz vakitleri · yer</h2><p class="not" style="text-align:center">Diyanet İşleri Başkanlığı vakitleri</p>' +
      '<select class="sIl"><option>İller yükleniyor…</option></select><select class="sIlce" disabled><option>Önce il seçin</option></select>' +
      '<div class="dg"><button type="button" class="sT" disabled>Kaydet</button><button type="button" class="ikinci sK">Vazgeç</button></div></div>';
    document.body.appendChild(p);
    var il = p.querySelector(".sIl"), ilce = p.querySelector(".sIlce"), tm = p.querySelector(".sT"), kapa = function () { p.remove(); };
    p.querySelector(".sK").onclick = kapa; p.addEventListener("click", function (e) { if (e.target === p) kapa(); });
    var get = function (j) { return fetch(VAPI + j).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
    var sec = function (s, L, a, i, b) { s.innerHTML = '<option value="">' + b + "</option>" + L.map(function (x) { return '<option value="' + esc(x[i]) + '">' + esc(x[a]) + "</option>"; }).join(""); };
    get("sehirler/2").then(function (L) { sec(il, L, "SehirAdi", "SehirID", "İl seçin"); }).catch(function () { il.innerHTML = "<option>İnternet bağlantısı yok</option>"; });
    il.onchange = function () {
      ilce.disabled = true; tm.disabled = true; if (!il.value) return; ilce.innerHTML = "<option>İlçeler yükleniyor…</option>";
      get("ilceler/" + il.value).then(function (L) {
        sec(ilce, L, "IlceAdi", "IlceID", "İlçe seçin"); ilce.disabled = false;
        var ia = il.options[il.selectedIndex].text; [].forEach.call(ilce.options, function (o) { if (o.text === ia) { o.selected = true; tm.disabled = false; } });
      }).catch(function () { ilce.innerHTML = "<option>Alınamadı</option>"; });
    };
    ilce.onchange = function () { tm.disabled = !ilce.value; };
    tm.onclick = function () {
      var a = ilce.options[ilce.selectedIndex].text, ia = il.options[il.selectedIndex].text;
      LSs("ko_dyer", JSON.stringify({ id: ilce.value, ad: a === ia ? a : ia + " / " + a, kaynak: "elle" }));
      tm.textContent = "Vakitler alınıyor…"; tm.disabled = true;
      vakitYenile().then(function () { kapa(); if (bitti) bitti(); });
    };
  }

  /* ===================== ⚙ Ayarlar penceresi =====================
     Ana pencere: her özellik tek satır (yazı + düğme). 🔔 Bildirimler satırına dokununca bildirim ayarları ayrı pencerede açılır.
     Hatim duyuruları (Cuma yeni cüz, okunmayacak Cumalar, Ramazan 29 gün, kandil, bayram) dahilidir, ayarlanmaz. */
  function pencere(baslik, ust) {
    var d = document.createElement("div"); d.className = "hpAyar" + (ust ? " ust" : "");
    d.innerHTML = '<div class="hpAyarK" role="dialog" aria-modal="true" aria-label="' + esc(baslik) + '"><div class="bas"><h2>' + baslik + '</h2><button type="button" class="x" aria-label="Kapat">✕</button></div><div class="ic"></div></div>';
    document.body.appendChild(d);
    var kapa = function () { d.remove(); };
    d.addEventListener("click", function (e) { if (e.target === d && !d.classList.contains("yzT")) kapa();   /* tam ekran sayfanın dışı yok */ });
    d.querySelector(".x").onclick = kapa;
    return { d: d, ic: d.querySelector(".ic"), kapa: kapa };
  }
  var MSIM = {"🎓": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M12 5C9.500 3.200 6 3 2.500 3.800v8.700C6 11.700 9.500 11.900 12 13.700c2.500-1.800 6-2 9.500-1.200V3.800C18 3 14.500 3.200 12 5zM12 5v8.700\"/><path d=\"M5.500 21.500 14 16M18.500 21.500 10 16\"/></g></svg>", "📳": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"8\" y=\"3.5\" width=\"8\" height=\"17\" rx=\"1.8\"/><path d=\"M4.5 8.5v7M19.5 8.5v7M1.5 10.5v3M22.5 10.5v3\"/></g></svg>", "👨‍👩‍👧": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"8.5\" cy=\"7\" r=\"3.5\"/><path d=\"M2 20.5c0-4.3 2.6-7 6.5-7 1.7 0 3.2.5 4.3 1.5M13 21c0-2.7 1.8-4.3 4.5-4.3S22 18.3 22 21\"/><circle cx=\"17.5\" cy=\"13\" r=\"2.5\"/></g></svg>", "⚙️": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M3 7h9M18 7h3M3 17h3M12 17h9\"/><circle cx=\"15\" cy=\"7\" r=\"3\"/><circle cx=\"9\" cy=\"17\" r=\"3\"/></g></svg>", "🎨": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 3a9 9 0 0 1 0 18z\" fill=\"#d9ad3f\"/></g></svg>", "📖": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M4 3h11l5 5v13H4z\"/><path d=\"M15 3v5h5\"/></g></svg>", "Aa": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M5 19 12 4l7 15M7.5 14h9\" fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>", "▤": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"M4 5h16M4 12h16M4 19h16\" fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"4\" stroke-linecap=\"round\"/></svg>", "↕": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M11 5h10M11 12h10M11 19h10M5 4v16M2.5 6.5 5 4l2.5 2.5M2.5 17.5 5 20l2.5-2.5\"/></g></svg>", "➕": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 22 22\" aria-hidden=\"true\"><path d=\"M8 2h6v6h6v6h-6v6H8v-6H2V8h6z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></svg>", "🗂": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><g fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"><rect x=\"1.5\" y=\"1.5\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"11\" y=\"1.5\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"1.5\" y=\"11\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/><rect x=\"11\" y=\"11\" width=\"7.5\" height=\"7.5\" rx=\"1.5\"/></g></svg>", "🔔": "<svg width=\"18\" height=\"20\" viewBox=\"0 0 20 22\" aria-hidden=\"true\"><path d=\"M10 1.5a6 6 0 0 0-6 6v4.5L1.5 16h17L16 12V7.5a6 6 0 0 0-6-6z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"10\" cy=\"18.6\" r=\"2.3\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></svg>", "🎙": "<svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><g fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3\"/></g></svg>", "📊": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><g fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"><rect x=\"1.5\" y=\"10\" width=\"4.5\" height=\"8.5\" rx=\"1\"/><rect x=\"7.75\" y=\"5\" width=\"4.5\" height=\"13.5\" rx=\"1\"/><rect x=\"14\" y=\"1.5\" width=\"4.5\" height=\"17\" rx=\"1\"/></g></svg>", "📅": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><rect x=\"1.5\" y=\"3\" width=\"17\" height=\"15.5\" rx=\"2\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M1.5 8h17\" stroke=\"#245e4a\" stroke-width=\"1.6\"/><path d=\"M6 1v4M14 1v4\" stroke=\"#f3e3b5\" stroke-width=\"2\" stroke-linecap=\"round\"/><g fill=\"#245e4a\"><rect x=\"5\" y=\"11\" width=\"3\" height=\"2.5\"/><rect x=\"11\" y=\"11\" width=\"3\" height=\"2.5\"/></g></svg>", "🗓": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><rect x=\"1.5\" y=\"1.5\" width=\"17\" height=\"17\" rx=\"2\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M1.5 7h17M1.5 12.5h17M7.2 1.5v17M12.8 1.5v17\" stroke=\"#245e4a\" stroke-width=\"1.2\"/></svg>", "📥": "<svg width=\"18\" height=\"20\" viewBox=\"0 0 20 22\" aria-hidden=\"true\"><path d=\"M7 1.5h6v7h4.5L10 16 2.5 8.5H7z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><rect x=\"1.5\" y=\"17.5\" width=\"17\" height=\"3\" rx=\"1.5\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></svg>", "🔐": "<svg width=\"16\" height=\"20\" viewBox=\"0 0 18 22\" aria-hidden=\"true\"><path d=\"M4.5 9V6.5a4.5 4.5 0 0 1 9 0V9\" fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2.4\"/><rect x=\"1.5\" y=\"9\" width=\"15\" height=\"11.5\" rx=\"2\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"9\" cy=\"14.5\" r=\"1.6\" fill=\"#245e4a\"/></svg>", "📘": "<svg width=\"20\" height=\"18\" viewBox=\"0 0 24 20\" aria-hidden=\"true\"><path d=\"M12 4C9 1.6 5 1.4 1.5 2.4v15c3.5-1 7.5-.8 10.5 1.6 3-2.4 7-2.6 10.5-1.6v-15C19 1.4 15 1.6 12 4z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M12 4v15\" stroke=\"#245e4a\" stroke-width=\"1.3\"/></svg>", "👤": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><circle cx=\"10\" cy=\"6\" r=\"4.5\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M1.5 19a8.5 7 0 0 1 17 0z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></svg>", "⚠️": "<svg width=\"20\" height=\"18\" viewBox=\"0 0 22 20\" aria-hidden=\"true\"><path d=\"M11 1.5 20.5 18.5h-19z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M11 7v5.5\" stroke=\"#245e4a\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><circle cx=\"11\" cy=\"15.3\" r=\"1.3\" fill=\"#245e4a\"/></svg>", "📍": "<svg width=\"18\" height=\"20\" viewBox=\"0 0 20 22\" aria-hidden=\"true\"><path d=\"M10 21s7-7.2 7-12.5A7 7 0 0 0 3 8.5C3 13.8 10 21 10 21z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"10\" cy=\"8.5\" r=\"2.6\" fill=\"#245e4a\"/></svg>", "💾": "<svg width=\"18\" height=\"18\" viewBox=\"0 0 20 20\" aria-hidden=\"true\"><path d=\"M1.5 1.5h13l4 4v13h-17z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><rect x=\"5\" y=\"1.5\" width=\"8\" height=\"5\" fill=\"#245e4a\"/><rect x=\"4.5\" y=\"11\" width=\"11\" height=\"7.5\" fill=\"#f3e3b5\"/></svg>", "📲": "<svg width=\"14\" height=\"20\" viewBox=\"0 0 16 22\" aria-hidden=\"true\"><rect x=\"1.5\" y=\"1.5\" width=\"13\" height=\"19\" rx=\"2.5\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"17\" r=\"1.3\" fill=\"#245e4a\"/></svg>", "👥": "<svg width=\"22\" height=\"18\" viewBox=\"0 0 24 20\" aria-hidden=\"true\"><circle cx=\"16\" cy=\"6\" r=\"3.8\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M9.5 18.5a6.5 6 0 0 1 13 0z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"6.5\" r=\"4.2\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M1 19a7 6.5 0 0 1 14 0z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/></svg>", "🚪": "<svg width=\"16\" height=\"20\" viewBox=\"0 0 18 22\" aria-hidden=\"true\"><path d=\"M2 20.5V2.5L12 1v20z\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><path d=\"M12 2.5h4.5v18H12\" fill=\"none\" stroke=\"#d9ad3f\" stroke-width=\"2\"/><circle cx=\"9\" cy=\"11.5\" r=\"1.3\" fill=\"#245e4a\"/></svg>", "📱": "<svg width=\"14\" height=\"20\" viewBox=\"0 0 16 22\" aria-hidden=\"true\"><rect x=\"1.5\" y=\"1.5\" width=\"13\" height=\"19\" rx=\"2.5\" fill=\"#d9ad3f\" stroke=\"#f3e3b5\" stroke-width=\"1.2\" stroke-linejoin=\"round\"/><circle cx=\"8\" cy=\"17\" r=\"1.3\" fill=\"#245e4a\"/></svg>"};
  /* ortak simge: açık altın, altın çerçeveli kare içinde koyu yeşil çizim (gece altın). MSIM'de ya da CIZ'de olmayan işaret olduğu gibi yazılır; yeni bölümler de bunu kullanır */
  var CIZ = {
    "👋": '<path d="M9 3h9v18H9"/><path d="M2 12h10M8.5 8l4 4-4 4"/>', "✓": '<path d="M4 12.5l5.5 5.5L20 6.5"/>', "⏰": '<circle cx="12" cy="13" r="8"/><path d="M12 8.5V13l3 2M4 4 2 6M20 4l2 2"/>',
    "✉️": '<path d="M3 5.5h18v13H3z"/><path d="M3.5 6l8.5 7 8.5-7"/>', "🌱": '<path d="M12 21v-9"/><path d="M12 13c0-4.5-3-7-8.5-7 0 5 3 7.5 8.5 7zM12 11c0-4 2.8-6.5 8.5-6.5 0 5-3 7-8.5 6.5z"/>', "🆕": '<path d="M12 4v16M4 12h16"/>',
    "🌐": '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18M12 3c-5 5-5 13 0 18"/>',
    "📚": '<path d="M4 4h4v16H4zM10 4h4v16h-4zM16.5 5l3.5-.8 2 15-3.5.8z"/>', "💤": '<path d="M5 5h9L5 15h9M15 12h5l-5 7h5"/>', "📵": '<path d="M7 2.500h10v19H7zM3 3l18 18"/>',
    "🙋": '<path d="M3 4h18v12h-9l-5 4.500V16H3z"/>', "📌": '<path d="M8 3h8M9.5 3v7L6 14h12l-3.5-4V3M12 14v7"/>', "🛠️": '<path d="M4 20 14 10M20 7a5 5 0 0 1-6.5 4A5 5 0 0 1 17 4l-1 3.5 1.5 1z"/>',
    "✨": '<path d="M12 3l2.200 6.800L21 12l-6.800 2.200L12 21l-2.200-6.800L3 12l6.800-2.200z"/>',
    "🔄": '<path d="M20 11a8 8 0 1 0-2 6.500M20 4v7h-7"/>', "⏳": '<path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9"/>' };
  window.HPSimge = function (im) {
    var s = MSIM[im] || (CIZ[im] && '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + CIZ[im] + "</svg>");
    return s ? '<span class="hpSg">' + s + "</span>" : im;
  };
  function satir(ikon, yazi, dugme, f, ek) {
    var r = document.createElement(dugme ? "div" : "button"); r.className = "sr";
    if (!dugme) { r.type = "button"; r.onclick = f; }
    var sg = MSIM[ikon];   /* menü simgeleri: yeşil yuvarlak içinde altın çizim */
    r.innerHTML = '<span class="si' + (sg ? " sg" : "") + '">' + (sg || ikon) + '</span><span class="sy">' + yazi + (ek ? "<small>" + ek + "</small>" : "") + "</span>" + (dugme ? '<button type="button" class="sd">' + dugme + "</button>" : '<span class="ok">›</span>');
    if (dugme) r.querySelector(".sd").onclick = f;
    return r;
  }
  /* Ayarlar penceresinin altındaki satırlar. Düğme durumu gösterir: İndir → … → ✓ (indirilmişse ✓; dokununca yeniden indirir) */
  function ayarEk() {
    var iS = satir("📥", "İnternetsiz okuma", LSg("hp_indir_v") === INDIR_V ? "✓" : "İndir", function () {
      var b = iS.querySelector(".sd"); b.textContent = "…";
      indir(true).then(function (ok) { b.textContent = ok ? "✓" : "⚠ Tekrar"; });
    });
    return [iS, satir("🔐", "İzinler", null, izinPanel)];
  }
  function ayarPanel() {
    var K = kuranYerleri(), C = cevsenTakvimleri(), P = pencere("☰ Menü"), ic = P.ic;
    /* Hatim al, bırak (yeral.js): Hatim al → yer alma sayfası; Hatim bırak → alınmış yerler, her birinde "Bırak" */
    if (window.HPYerAl && HPYerAl.ayarBolum) {
      HPYerAl.ayarBolum(ic, P.kapa, satir);
      var ah = document.createElement("hr"); ah.className = "mAy"; ic.appendChild(ah);   /* ara başlık yerine ince çizgi */
    }
    if (window.HPYon) HPYon.menu(ic, P.kapa, satir);
    if (window.HPYrd) HPYrd.menu(ic, P.kapa, satir);   /* yetkili yardımcı cihazı (yardimci.js) */
    if (window.HPSor) HPSor.menu(ic, P.kapa, satir);   /* grup sorumlusu cihazı: kendi hatmi (sorumlu.js) */   /* yönetici cihazı: 🗂 Panolar (yonetici.js) */
    ic.appendChild(satir("🔔", "Bildirimler", null, bildirimPanel));
    ic.appendChild(satir("📊", "Okuma geçmişi", null, gecmisPanel));
    if (window.HPRapor) ic.appendChild(satir("🎙", "Okuyuşum", null, HPRapor.ac, "Okuyuş ve ezber raporlarınız"));   /* rapor.js */
    if (window.HPSinif) HPSinif.menu(ic, satir);   /* 🎓 hoca ve talebe (sinif.js) */
    if (window.HPAile) HPAile.menu(ic, satir);   /* 👨‍👩‍👧 ebeveynin çocuğunun okumasını görmesi (aile.js) */
    /* Takvim ve çizelge birer satır: tek hatim varsa doğrudan açılır, birden çoksa hatim seçtirilir.
       Hesaplarından başkalarına (maiyetindekilere) yer verenlerde, o kişilerin çizelge/takvimi de aynı listelerde
       kendi isimleriyle, kendi yerlerinin altında gösterilir; dokununca açma/WhatsApp/SMS/kopyalama ile paylaşılabilir. */
    var tabanU = function (u) { return "https://ubeydpolat.github.io/" + u; };
    var ac = function (u) { return function () { window.open(tabanU(u), "_blank", "noopener"); }; }, TK = [], CZ = [];
    var hAd = function (e) { var M = window.HPMetin, a = M ? M.T(e.ay ? "hatim_kuran30" : e.hf ? "hatim_kuranhf" : "hatim_kuran") : "Kur'an Hatmi"; return a + " · " + cuzAd(e.D.length ? (e.D.filter(function (d) { return !d.bos && d.son >= bugun(); })[0] || e).c : e.c, e.h); };
    K.filter(function (e) { return !e.d; }).concat(K.filter(function (e) { return e.d; })).forEach(function (e) {
      var lbl = e.d ? e.ad + " – " + hAd(e) : hAd(e);
      var n = takvimNo(e), u = n ? "Kuranhatmi1/t.html?" + n : (e.ay || e.hf) && e.ta >= 1 && e.ta <= 30 ? "Kuranhatmi1/t.html?" + (e.hf ? "h" : "a") + e.ta : "";
      if (u) TK.push([lbl, e.d ? function () { linkPaylas("📅 Takvime ekle", e.ad, tabanU(u)); } : ac(u)]);
      CZ.push([lbl, function () { cizelgeAc(e); }]);
    });
    C.forEach(function (e) { TK.push([e.etiket, ac("Cevsenhatmi/t.html?" + e.n)]); });
    var tekSatir = function (ikon, yazi, dugme, S) {
      if (S.length) ic.appendChild(satir(ikon, yazi, dugme, S.length === 1 ? S[0][1] : function () {
        var P2 = pencere(ikon + " " + yazi, 1); S.forEach(function (x) { P2.ic.appendChild(satir(ikon, esc(x[0]), null, function () { P2.kapa(); x[1](); })); });
      }));
    };
    tekSatir("📅", "Takvime ekle", "Ekle", TK); tekSatir("🗓", "Senelik hatim çizelgesi", "Göster", CZ);
    var ek = ayarEk();
    if (window.HPAyarlar) ic.appendChild(satir("⚙️", "Ayarlar", null, function () { HPAyarlar.ac({ pencere: pencere, satir: satir }, ek); }, "Renk, sayfa geçişi, satır arası"));   /* ayarlar.js */
    else ek.forEach(function (r) { ic.appendChild(r); });
    ic.appendChild(satir("📘", "Kullanma talimatı", null, talimat));
    /* başka isimle açma (eskiden okuma yerleri listesinin sonundaydı) */
    if (LSg("hp_oku_ad") && window.okuIsimDegistir) ic.appendChild(satir("👤", "Başka isimle aç", null, function () { P.kapa(); window.okuIsimDegistir(); }));
    /* Yöneticiye ulaş: uygulamadan yazma (mesaj ya da aksaklık), WhatsApp, arama (numara yönetici panosundan, İrtibat) */
    var M = window.HPMetin, tel = String(M ? M.T("irtibat_tel") : "05449268021").replace(/\D/g, "");
    var ib = document.createElement("div"), ih = document.createElement("h4"); ib.className = "irtB"; ih.textContent = "Yöneticiye ulaş"; ih.style.margin = "14px 4px 0";
    ib.innerHTML = '<button type="button" class="yaz"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 17.2V21h3.8L17.9 9.9l-3.8-3.8zM20.7 7a1 1 0 0 0 0-1.4l-2.3-2.3a1 1 0 0 0-1.4 0l-1.8 1.8L19 8.9z"/></svg>Yaz</button>';
    ib.firstChild.onclick = function () { yazPanel(); }; ic.appendChild(ih); ic.appendChild(ib);
    /* Kayıtsız Giriş bu telefonda hatırlanır (index.html: hp_ky_kal); isimle girmek isteyen buradan giriş ekranını açar */
    if (!LSg("hp_oku_ad") && LSg("hp_ky_kal") && window.okuGirisEkrani) ic.insertBefore(satir("👤", "İsimle gir", null, function () { P.kapa(); window.okuGirisEkrani(); }, "Size verilen okuma yerlerini açmak için"), ih);
    /* sürüm: Android uygulamasının sürümü (surum.js ya da Chrome söyler) ve sayfaların güncellendiği an */
    var sv = document.createElement("p"); sv.className = "srm"; ic.appendChild(sv);
    var svYaz = function () {
      var sm = Date.parse(document.lastModified), d = sm ? new Date(sm) : null, p2 = function (x) { return String(x).padStart(2, "0"); };
      sv.textContent = [window.HPSurum ? "Uygulama sürümü " + window.HPSurum : "", d ? "Güncelleme " + p2(d.getDate()) + "." + p2(d.getMonth() + 1) + "." + d.getFullYear() + " " + p2(d.getHours()) + ":" + p2(d.getMinutes()) : ""].filter(Boolean).join(" · ");
    };
    svYaz();
    if (!window.HPSurum && navigator.getInstalledRelatedApps) navigator.getInstalledRelatedApps().then(function (A) {
      var u = (A || []).filter(function (x) { return x.platform === "play" && x.id === "io.github.ubeydpolat.okuma" && x.version; })[0];
      if (u) { window.HPSurum = u.version; svYaz(); }
    }).catch(function () {});
    if (tel.length >= 10) {
      var wa = tel.charAt(0) === "0" ? "9" + tel : (tel.length === 10 ? "90" + tel : tel);
      ib.insertAdjacentHTML("beforeend", '<a class="wa" href="https://wa.me/' + wa + '" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.3-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.2z"/></svg>WhatsApp</a>' +
        '<a class="ara" href="tel:+' + wa + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1z"/></svg>Ara</a>');
    }
  }
  /* --- ⚠️ Aksaklık bildir: okuyucu kısaca yazar; ekran, son okunan yer, cihaz, sürüm ve son hatalar kendiliğinden eklenir.
     Sunucuya (Hatimyeral: talepAksaklik) gider → e-posta + giriş sayfasındaki Hareketler. Gönderilemezse WhatsApp ile gönderme yolu çıkar. --- */
  function aksaklikBilgi() {
    var u = navigator.userAgent || "", L = [], z = function (t) { var d = new Date(t), p = function (x) { return String(x).padStart(2, "0"); }; return p(d.getDate()) + "." + p(d.getMonth() + 1) + " " + p(d.getHours()) + ":" + p(d.getMinutes()); };
    var ek = document.getElementById("liste"), e = ek && ek.getAttribute("data-ekran");
    var ekr = /kuran-oku/.test(location.pathname) ? "okuma sayfası" : e === "giris" ? "giriş ekranı" : e === "kayitsiz" ? "kayıtsız ekran" : "okuma ana ekranı";
    L.push("Ekran: " + ekr);
    try { var s = JSON.parse(LSg("hp_son_sayfa") || "null"); if (s && s.t) L.push("Son açılan okuma: " + (s.b || "") + (s.q ? " (" + s.q + ")" : "") + " · " + z(s.t)); } catch (x) {}
    var os = (/Android [\d.]+/.exec(u) || /(iPhone|iPad)[^;)]*OS [\d_]+/.exec(u) || /Windows NT [\d.]+|Mac OS X [\d_]+/.exec(u) || [""])[0].replace(/_/g, ".");
    var tr = (/SamsungBrowser\/[\d.]+|EdgA?\/[\d.]+|OPR\/[\d.]+|CriOS\/[\d.]+|Chrome\/[\d.]+|Version\/[\d.]+ (?:Mobile\/\S+ )?Safari|Firefox\/[\d.]+/.exec(u) || [""])[0];
    var yk = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone ? "yüklü uygulama" : /; wv\)|WhatsApp|FBAN|Instagram/.test(u) ? "uygulama içi tarayıcı" : "tarayıcı";
    L.push("Cihaz: " + [os, tr, yk, innerWidth + "×" + innerHeight, navigator.onLine === false ? "internet yok" : ""].filter(Boolean).join(" · "));
    /* sürüm: bu sayfanın sunucuya konduğu an (GitHub Pages her yayında yeniler; İstanbul saati: 20261228.1253). Kendiliğinden artar, elle tutulmaz. Yanında yüklü dosyaların en yenisi */
    var sm = Date.parse(document.lastModified), sr = sm ? new Date(sm + 108e5).toISOString().replace(/[-:]/g, "").replace("T", ".").slice(0, 13) : "";
    var v = [].map.call(document.querySelectorAll('script[src*="?v="]'), function (s) { return (/[?&]v=([^&]+)/.exec(s.src) || [])[1] || ""; }).sort().pop();
    if (sr || v) L.push("Sürüm: " + [sr, v && "dosya " + v].filter(Boolean).join(" · "));
    if (window.HPSurum) L.push("Android uygulaması: " + window.HPSurum);
    try { var H = JSON.parse(LSg("hp_hata") || "[]").slice(0, 3); if (H.length) L.push("Son hatalar:\n" + H.map(function (h) { return "· " + z(h.t) + " " + h.s + ": " + h.m; }).join("\n")); } catch (x) {}
    return { ekran: ekr, metin: L.join("\n") };
  }
  /* --- ✏️ Yöneticiye yaz: "Mesaj" (içi mesaj.js: yazGovde) ya da "Aksaklık"; sek: ilk açılan --- */
  function yazPanel(sek) {
    if (!window.HPMesaj || !HPMesaj.yazGovde) return aksaklikGovde(pencere("⚠️ Aksaklık bildir", 1));
    var P = pencere("Yöneticiye yaz", 1), x = P.d.querySelector(".x"), s = document.createElement("div"), g = document.createElement("div"), D = [["mesaj", "💬 Mesaj"], ["aksaklik", "⚠️ Aksaklık"]];
    P.d.classList.add("yzT"); x.textContent = "‹"; x.setAttribute("aria-label", "Geri"); x.parentNode.insertBefore(x, x.parentNode.firstChild);   /* tam ekran sayfa: tek çıkış ‹ ve telefonun geri tuşu */
    s.className = "yzS"; s.innerHTML = D.map(function (x) { return '<button type="button" data-s="' + x[0] + '">' + x[1] + "</button>"; }).join(""); P.ic.appendChild(s); P.ic.appendChild(g);
    function sec(k) { [].forEach.call(s.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-s") === k); }); g.className = k === "mesaj" ? "yzI" : "yzI yzF"; if (k === "mesaj") HPMesaj.yazGovde(g, P.d); else aksaklikGovde({ d: P.d, ic: g, kapa: P.kapa }); }
    s.onclick = function (e) { var b = e.target.closest("button"); if (b && b.getAttribute("aria-pressed") !== "true") sec(b.getAttribute("data-s")); };
    sec(sek || "mesaj");
  }
  function aksaklikPanel() { yazPanel("aksaklik"); }
  function aksaklikGovde(P) {
    var d = P.d;
    P.ic.innerHTML = '<textarea class="akM" rows="4" maxlength="600" placeholder="Uygulamada ne aksadı? Kısaca yazın" style="width:100%;box-sizing:border-box;font:inherit;font-size:1.02rem;padding:10px;border-radius:12px;border:1px solid var(--cizgi,#e7cfa9);color:var(--ink,#1d2a24);resize:vertical"></textarea>' +
      '<p class="not akN" hidden></p><div class="dg"><button type="button" class="akG">Gönder</button><button type="button" class="ikinci akX">Vazgeç</button></div>';
    var $ = function (q) { return d.querySelector(q); }, m = $(".akM"), n = $(".akN"), g = $(".akG");
    $(".akX").onclick = P.kapa;
    setTimeout(function () { try { m.focus(); } catch (x) {} }, 60);
    g.onclick = function () {
      var y = m.value.trim(); if (y.length < 2) { m.focus(); return; }
      var B = aksaklikBilgi(), ad = LSg("hp_oku_ad") || "", ar = LSg("hp_oku_a") || "";
      var govde = JSON.stringify({ op: "talepAksaklik", m: y, ad: ar && ar !== ad ? ar + " (" + ad + ")" : ad, c: LSg("hp_oku_t") || "", yer: B.ekran, ek: B.metin });
      var A = (window.HP_APILER || []).slice(), i = 0; if (!A.length) A = ["https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"];
      g.disabled = true; g.textContent = "…"; n.hidden = true;
      var dene = function () {
        if (i >= A.length) return Promise.reject(0);
        return fetch(A[i++], { method: "POST", body: govde, redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
          .then(function (j) { if (j && (j.error === "auth" || /Bilinmeyen/.test(j.error || ""))) return dene(); return j; }, function () { return dene(); });
      };
      dene().then(function (j) {
        if (j && j.ok) { P.kapa(); tost("✓ Bildiriminiz iletildi, teşekkürler"); return; }
        throw (j && j.error) || 0;
      }).catch(function (h) {
        g.disabled = false; g.textContent = "Tekrar dene"; n.hidden = false;
        var M = window.HPMetin, t = String(M ? M.T("irtibat_tel") : "05449268021").replace(/\D/g, ""), wa = t.charAt(0) === "0" ? "9" + t : (t.length === 10 ? "90" + t : t);
        n.innerHTML = esc(typeof h === "string" ? h : "Gönderilemedi. İnternetinizi kontrol edip tekrar deneyin.") +
          (t.length >= 10 ? ' <a href="https://wa.me/' + wa + "?text=" + encodeURIComponent("Aksaklık bildirimi" + (ad ? " – " + ad : "") + ":\n" + y + "\n\n" + B.metin) + '" target="_blank" rel="noopener" style="color:var(--yesil,#1f5a43);font-weight:700">WhatsApp ile gönder</a>' : "");
      });
    };
  }
  /* --- 🔔 Bildirimler penceresi --- */
  function bildirimPanel() {
    var A = ayar(), duzen = null, P = pencere("🔔 Bildirimler", 1), d = P.d;
    P.ic.innerHTML = '<h4>🕌 Namaz vakti bildirimleri</h4><p class="not">Vaktinde ya da kaç dakika önce; Diyanet vakitlerine göre, sesli/titreşimli gelir.</p>' +
      '<p class="not nvY"></p><div class="nvL"></div>' +
      '<h4>🔔 Okuma hatırlatmaları</h4>' +
      '<div class="bL"></div><div class="bF"></div><button type="button" class="ikinci bEkle">＋ Bildirim ekle</button><p class="not bIzin"></p>' +
      (YONETICI() ? '<div class="sir yon"><select class="dTur"><option value="o">Okuma hatırlatması</option><option value="c">Cuma: yeni cüz</option><option value="y">Cüz okunmayacak Cuma</option><option value="r">Ramazan 29 gün</option><option value="d">Kandil</option><option value="b">Bayram tebriği</option><option value="g">Günlük kart</option><option value="s">Sayaç notu (yeniden göster)</option></select><button type="button" class="dGon">🛠 Dene</button></div>' : "") +
      '<div class="dg alt"><button type="button" class="bKaydet">Kaydet</button><button type="button" class="ikinci bKapat">Kapat</button></div>';
    var $ = function (s) { return d.querySelector(s); };
    $(".bKapat").onclick = P.kapa;
    var izinYaz = function () {
      var iz = "Notification" in window ? Notification.permission : "yok";
      $(".bIzin").innerHTML = iz === "denied" ? '⚠ Bildirimler engellenmiş. <button type="button" class="ince">Nasıl açılır?</button>' : iz === "yok" ? "⚠ Bu tarayıcı bildirim göstermiyor." : "";
      if (iz === "denied") $(".bIzin button").onclick = function () { izinRehber("bil", izinYaz); };
    };
    izinYaz();
    var nvCiz = function () {
      var vy = $(".nvY"), y = vYer();
      vy.innerHTML = (y ? "📍 " + esc(y.ad) : "⚠ Önce yer seçin") + ' <button type="button" class="ince nvYS">' + (y ? "Değiştir" : "📍 Yer seç") + "</button>";
      vy.querySelector(".nvYS").onclick = function () { yerSec(nvCiz); };
      var L = $(".nvL"); L.innerHTML = "";
      VAKIT.forEach(function (v) {
        var n = A.namaz[v[0]], r = document.createElement("div"); r.className = "bR nvR"; var gunes = v[0] === "gunes";
        /* Güneş namaz vakti değil: "vaktinde" kutusu gösterilmez (yeri boş bırakılır, diğer satırlarla hizalı kalsın diye görünmez tutulur), yalnız "X dakika önce" kalır */
        r.innerHTML = '<input type="checkbox" aria-label="' + v[1] + '"' + (n.ac && !gunes ? " checked" : "") + (gunes ? ' style="visibility:hidden" tabindex="-1"' : "") + '><span class="bT">' + v[1] + '</span><select aria-label="' + v[1] + ' öncesi">' +
          NVONCE.map(function (o) { return '<option value="' + o[0] + '"' + (n.once === o[0] ? " selected" : "") + '>' + o[1] + "</option>"; }).join("") + "</select>";
        var c = r.querySelector("input"), s = r.querySelector("select");
        if (gunes) { n.ac = false; c.disabled = true; } else c.onchange = function () { if (c.checked && !vYer()) { c.checked = false; tost("Önce yer seçin"); yerSec(nvCiz); return; } n.ac = c.checked; };
        s.onchange = function () { if (+s.value && !vYer()) { s.value = "0"; tost("Önce yer seçin"); yerSec(nvCiz); return; } n.once = +s.value || 0; };
        L.appendChild(r);
      });
    };
    nvCiz();
    var liste = function () {
      var L = $(".bL"); L.innerHTML = "";
      A.okuma.forEach(function (o, i) {
        var z = okumaOzet(o), r = document.createElement("div"); r.className = "bR" + (o.acik ? "" : " kapali");
        r.innerHTML = '<input type="checkbox" aria-label="Açık"' + (o.acik ? " checked" : "") + '><span class="bT"><b>' + esc(z.zaman) + "</b> · " + esc(z.gun) + "<small>" + (o.kosul ? "Okumadıysam" : "Her zaman") + '</small></span><button type="button" class="ic" aria-label="Düzenle">✎</button><button type="button" class="ic" aria-label="Sil">🗑</button>';
        var b = r.querySelectorAll("button"), c = r.querySelector("input");
        c.onchange = function () { o.acik = c.checked; r.classList.toggle("kapali", !o.acik); };
        b[0].onclick = function () { form(i); };
        b[1].onclick = function () { A.okuma.splice(i, 1); if (duzen === i) form(null); liste(); };
        L.appendChild(r);
      });
    };
    /* Bildirim ekle / düzenle: saat (ya da vakit) ve yanında haftanın 7 günü */
    var form = function (i) {
      var F = $(".bF"); F.innerHTML = ""; duzen = i; $(".bEkle").hidden = i !== null;
      if (i === null) return;
      var o = i >= 0 ? JSON.parse(JSON.stringify(A.okuma[i])) : { id: yeniId(), acik: true, tip: "saat", saat: "20:00", vakit: "yatsi", fark: 30, gun: HEPSI.slice(), kosul: 1 };
      F.innerHTML = '<div class="bForm"><div class="seg"><button type="button" data-t="saat">🕐 Saate göre</button><button type="button" data-t="vakit">🕌 Vakte göre</button></div>' +
        '<div class="vS"><select class="fV">' + VAKIT.map(function (v) { return '<option value="' + v[0] + '">' + v[1] + "</option>"; }).join("") + '</select><select class="fF">' + FARK.map(function (f) { return '<option value="' + f[0] + '">' + f[1] + "</option>"; }).join("") + '</select></div>' +
        '<p class="not vY"></p>' +
        '<div class="sir gS"><input type="time" class="fS"><div class="gunler">' + GK.map(function (g, k) { return '<label title="' + GUNLER[k] + '"><input type="checkbox" data-g="' + k + '"><span>' + g + "</span></label>"; }).join("") + '</div></div>' +
        '<div class="hz"><button type="button" data-h="her">Her gün</button><button type="button" data-h="ici">Hafta içi</button><button type="button" data-h="cuma">Cuma</button></div>' +
        '<label class="sat ince"><input type="checkbox" class="fK"><span>Yalnız okunmadıysa</span></label>' +
        '<div class="dg"><button type="button" class="fT">' + (i >= 0 ? "Tamam" : "Ekle") + '</button><button type="button" class="ikinci fX">Vazgeç</button></div></div>';
      var q = function (s) { return F.querySelector(s); }, gK = F.querySelectorAll("[data-g]");
      var ciz = function () {
        [].forEach.call(F.querySelectorAll(".seg button"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-t") === o.tip); });
        var v = o.tip === "vakit"; q(".vS").hidden = !v; q(".fS").hidden = v; q(".fS").value = o.saat; q(".fV").value = o.vakit; q(".fF").value = String(o.fark || 0);
        [].forEach.call(gK, function (c) { c.checked = !!o.gun[+c.getAttribute("data-g")]; }); q(".fK").checked = !!o.kosul;
        var vy = q(".vY"); vy.innerHTML = ""; vy.hidden = !v;
        if (v) {
          var y = vYer();
          vy.innerHTML = (y ? "📍 " + esc(y.ad) : "⚠ Yer seçilmedi") + ' <button type="button" class="ince yS">' + (y ? "Değiştir" : "📍 Yer seç") + "</button>";
          vy.querySelector(".yS").onclick = function () { yerSec(ciz); };
        }
      };
      [].forEach.call(F.querySelectorAll(".seg button"), function (b) { b.onclick = function () { o.tip = b.getAttribute("data-t"); ciz(); }; });
      q(".fS").onchange = function () { o.saat = this.value; }; q(".fV").onchange = function () { o.vakit = this.value; }; q(".fF").onchange = function () { o.fark = +this.value; };
      [].forEach.call(gK, function (c) { c.onchange = function () { o.gun[+c.getAttribute("data-g")] = c.checked ? 1 : 0; }; });
      q(".fK").onchange = function () { o.kosul = this.checked ? 1 : 0; };
      [].forEach.call(F.querySelectorAll(".hz button"), function (b) { b.onclick = function () { var h = b.getAttribute("data-h"); o.gun = h === "her" ? HEPSI.slice() : h === "ici" ? [1, 1, 1, 1, 1, 0, 0] : [0, 0, 0, 0, 1, 0, 0]; ciz(); }; });
      q(".fX").onclick = function () { form(null); };
      q(".fT").onclick = function () {
        if (o.tip === "saat") { o.saat = q(".fS").value; if (dk(o.saat) < 0) { q(".fS").focus(); return; } }
        if (!o.gun.some(Boolean)) { tost("En az bir gün seçin"); return; }
        if (o.tip === "vakit" && !vYer()) { tost("Önce yer seçin"); return; }
        o.gun = o.gun.map(function (x) { return x ? 1 : 0; });
        if (i >= 0) A.okuma[i] = o; else A.okuma.push(o);
        form(null); liste();
      };
      ciz();
      setTimeout(function () { try { F.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (e) {} }, 50);
    };
    $(".bEkle").onclick = function () { form(-1); };
    liste();
    /* Deneme bildirimi (yalnız yönetici cihazında) */
    if ($(".dGon")) $(".dGon").onclick = function () {
      if ($(".dTur").value === "s") { ["hp_tkr_ipucu_yok", "hp_tkr_ipucu_say", "hp_tkr_ipucu_sek_yok", "hp_tkr_ipucu_sek_say"].forEach(function (k) { try { localStorage.removeItem(k); } catch (e) {} }); tost("✓ Sayaç notu yeniden 5 girişte çıkacak"); return; }
      if ($(".dTur").value === "g") { var pk = document.querySelector(".hpAyar"); while (pk) { pk.remove(); pk = document.querySelector(".hpAyar"); } if (window.HPGunluk) HPGunluk.dene(); return; }
      var tur = $(".dTur").value, x = plan().filter(function (z) { return tur === "b" ? z.tur === "d" && /Bayram/.test(z.baslik) : tur === "d" ? z.tur === "d" && !/Bayram/.test(z.baslik) : z.tur === tur; })[0];
      var ornek = { o: okumaMetni({ k: 1, t: Date.now() }, 1), c: { baslik: "📖 Bu haftaki cüzünüz: 5. cüz", govde: "Bu hafta 5. cüz okunacak; son gün 24 Aralık Perşembe. Allah kabul etsin." },
        y: { baslik: "📕 Bu Cuma cüz okunmayacak", govde: "Bu haftanın cüzü Ramazan'ın birinde okunacak." },
        r: { baslik: "🌙 Ramazan 29 gün: hatme bir gün erken başlıyoruz", govde: "Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz." },
        d: { baslik: "🌙 Bu gece Miraç Kandili", govde: "Miraç Kandiliniz mübarek olsun. Dualarınızı beklerim." },
        b: { baslik: "🎉 Ramazan Bayramınız mübarek olsun", govde: "Bayramınızı tebrik eder, hayırlara vesile olmasını dilerim." } }[tur];
      var m = tur === "o" ? ornek : x || ornek;
      izinIste().then(function (iz) {
        izinYaz(); if (iz !== "granted") { izinRehber("bil", izinYaz); return; }
        tost("5 saniye sonra gelecek");
        setTimeout(function () { goster("🛠 " + m.baslik, m.govde, "hp-deneme-" + Date.now()); }, 5000);
      });
    };
    $(".bKaydet").onclick = function () {
      if (duzen !== null) { var ft = d.querySelector(".bF .fT"); if (ft) ft.click(); if (duzen !== null) return; }
      ayarKaydet(A);
      var bitir = function (iz) { izinYaz(); durumYaz(); arkaPlanKaydet(); P.kapa(); tost("✓ Bildirimler kaydedildi"); setTimeout(kontrol, 1500); if (alarmFarkli()) setTimeout(function () { alarmGonder(alarmKutu); alarmKutu(); }, 500); if (iz === "denied" && A.okuma.some(function (o) { return o.acik; })) izinRehber("bil"); };
      izinIste().then(bitir, bitir);
    };
  }
  /* ===================== 🔐 İzinler (ilk girişte bir kez; sonra ⚙ Ayarlar → İzinler) =====================
     Bildirim, konum (namaz vakitleri için Diyanet il/ilçesi), kalıcı depolama (internetsiz okuma silinmesin),
     arka planda kontrol (yüklü uygulamada) ve uygulamayı yükleme tek pencerede. "Hepsine izin ver" sırayla sorar. */
  var trB = function (x) { return String(x || "").toLocaleUpperCase("tr").replace(/\s*\(.*?\)\s*/g, "").replace(/ (İLÇESİ|MERKEZ|İLİ)$/, "").trim(); };
  function konumdanYer() {
    return new Promise(function (ok) {
      if (!navigator.geolocation) { ok({ hata: "Bu telefon konum vermiyor" }); return; }
      navigator.geolocation.getCurrentPosition(function (p) {
        var k = { lat: p.coords.latitude, lng: p.coords.longitude };
        var get = function (j) { return fetch(VAPI + j).then(function (r) { if (!r.ok) throw 0; return r.json(); }); };
        fetch("https://nominatim.openstreetmap.org/reverse?format=json&zoom=12&accept-language=tr&lat=" + k.lat + "&lon=" + k.lng).then(function (r) { return r.json(); }).then(function (j) {
          var A = j.address || {}, D = Object.keys(A).map(function (x) { return trB(A[x]); });
          return get("sehirler/2").then(function (L) {
            var il = L.filter(function (x) { return D.indexOf(trB(x.SehirAdi)) >= 0; })[0]; if (!il) throw 0;
            return get("ilceler/" + il.SehirID).then(function (I) {
              var ia = trB(il.SehirAdi), ic = I.filter(function (x) { var a = trB(x.IlceAdi); return a !== ia && D.indexOf(a) >= 0; })[0] || I.filter(function (x) { return trB(x.IlceAdi) === ia; })[0] || I[0];
              var ad = trB(ic.IlceAdi) === ia ? ic.IlceAdi : il.SehirAdi + " / " + ic.IlceAdi;
              LSs("ko_dgps", JSON.stringify({ lat: k.lat, lng: k.lng, id: ic.IlceID, ad: ad }));
              LSs("ko_dyer", JSON.stringify({ id: ic.IlceID, ad: ad, kaynak: "gps" }));
              return vakitYenile().then(function () { ok({ ad: ad }); });
            });
          });
        }).catch(function () { ok({ hata: "Konumdan il/ilçe bulunamadı" }); });
      }, function (e) { ok(e && e.code === 1 ? { hata: "Konum izni verilmedi", red: 1 } : { hata: "Konum alınamadı (GPS açık mı?)" }); }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 30 * 60000 });
    });
  }
  var izinDurum = function (ad) { try { return navigator.permissions.query({ name: ad }).then(function (s) { return s.state; }, function () { return "?"; }); } catch (e) { return Promise.resolve("?"); } };
  var yuklu = function () { return navigator.standalone === true || ["standalone", "fullscreen", "minimal-ui"].some(function (m) { try { return matchMedia("(display-mode: " + m + ")").matches; } catch (e) { return false; } }); };
  /* Bir kez "İzin verme" denince ya da soru birkaç kez kapatılınca Chrome bir daha SORMAZ (düğme sessizce boşa düşer).
     En kısa yol: Chrome'da ⚙ → "İzinleri sıfırla", dönüp "Tekrar sor". Konum için bu pencere açılmaz: il/ilçe seçilir. */
  function izinRehber(tur, sonra) {
    if (tur === "kon") { yerSec(sonra); return; }
    var P = pencere("🔔 Bildirim izni", 1), y = yuklu();
    P.ic.innerHTML = '<div class="tal"><p>Daha önce “İzin verme” dendiği için telefon artık sormuyor. Düzeltmesi kolay:</p>' +
      "<p><b>1.</b> " + (y ? "“🌐 Chrome'da aç”a dokunun; Chrome'da a" : "A") + "dres çubuğunun solundaki ⚙ simgesine dokunun → <b>İzinleri sıfırla</b>.</p>" +
      "<p><b>2.</b> Buraya dönüp <b>Tekrar sor</b> → <b>İzin ver</b>.</p>" +
      (y ? '<p class="not">Olmazsa: uygulama simgesine basılı tutun → ⓘ Uygulama bilgileri → Bildirimler → açın.</p>' : "") + "</div>" +
      (y ? '<a class="ikinci" style="display:block;text-align:center;text-decoration:none;margin:8px 0" href="intent://' + esc(location.host + location.pathname + location.search) + '#Intent;scheme=https;package=com.android.chrome;end">🌐 Chrome\'da aç</a>' : "") +
      '<div class="dg alt"><button type="button" class="ts">Tekrar sor</button><button type="button" class="ikinci tm">Kapat</button></div>';
    var kapat = function () { document.removeEventListener("visibilitychange", bak); P.kapa(); if (sonra) sonra(); };
    var bak = function () { if (!document.hidden && "Notification" in window && Notification.permission === "granted") { tost("✓ Bildirim izni açıldı"); kapat(); } };
    document.addEventListener("visibilitychange", bak);
    P.ic.querySelector(".ts").onclick = function () { izinIste().then(function (iz) { if (iz === "granted") { tost("✓ Bildirim izni açıldı"); arkaPlanKaydet(); kapat(); } else tost("Hâlâ kapalı: önce 1. adım"); }); };
    P.ic.querySelector(".tm").onclick = kapat; P.d.querySelector(".x").onclick = kapat;
  }
  function izinPanel() {
    var P = pencere("🔐 İzinler", 1), ic = P.ic;
    ic.innerHTML = '<button type="button" class="hep">✓ Hepsine izin ver</button><div class="iL"></div>' +
      '<p class="not">Bildirim ekranın üstünde çıkmıyorsa: telefon Ayarlar → Bildirimler → Okuma (ya da Chrome) → “Açılır pencere”yi açın.</p>' +
      '<p class="not">Chrome bir bildirimde “spam olabilir” derse: Göster → “Her zaman izin ver”e dokunun.</p>' +
      '<div class="dg alt" style="grid-template-columns:1fr"><button type="button" class="tm">Tamam</button></div>';
    var L = ic.querySelector(".iL");
    var R = {
      bil: satir("🔔", "Bildirimler", "İzin ver", function () { return izinIste().then(function (iz) { arkaPlanKaydet(); ciz(); if (iz === "denied") izinRehber("bil", ciz); }); }, "Okuma vaktini hatırlatır"),
      kon: satir("📍", "Konum", "İzin ver", function () { var s = R.kon.querySelector("small") || R.kon.querySelector(".sy").appendChild(document.createElement("small")); s.textContent = "Konum alınıyor…"; return konumdanYer().then(function (r) { ciz(r.hata); if (r.red) yerSec(ciz); }); }, "Namaz vakitleri için · <u class=\"elle\">il / ilçe seç</u>"),
      dep: satir("💾", "Kalıcı depolama", "İzin ver", function () { return (navigator.storage && navigator.storage.persist ? navigator.storage.persist() : Promise.resolve(false)).then(function () { indir(false); ciz(); }); }, "İnternetsiz okuma silinmesin"),
      yuk: satir("📲", "Uygulamayı yükle", "Yükle", function () { var b = document.getElementById("yukle"); P.kapa(); LSs("hp_kurulum", "1"); if (b) b.click(); }, "Ana ekrandan açılsın")
    };
    Object.keys(R).forEach(function (k) { L.appendChild(R[k]); });
    R.kon.querySelector(".elle").onclick = function (e) { e.stopPropagation(); yerSec(ciz); };
    var tamam = function (r, yazi) { var b = r.querySelector(".sd"); b.hidden = true; var s = r.querySelector("small") || r.querySelector(".sy").appendChild(document.createElement("small")); s.textContent = yazi; r.classList.add("tm1"); hepDurum(); };
    /* bütün izinler verildiyse üstteki düğme "✓ İzinler alındı" olur */
    var hepDurum = function () { var h = ic.querySelector(".hep"); if (!h || h.getAttribute("data-soruluyor")) return;
      var tum = [R.bil, R.kon, R.dep].every(function (r) { return r.hidden || r.classList.contains("tm1"); });
      h.textContent = tum ? "✓ İzinler alındı" : "✓ Hepsine izin ver"; h.disabled = tum; };
    /* reddedilmiş izin: düğme kalır, dokununca ayardan açma adımları gelir */
    var reddi = function (r, tur) { var b = r.querySelector(".sd"); b.hidden = false; b.textContent = "Nasıl açılır?"; b.onclick = function () { izinRehber(tur, ciz); };
      (r.querySelector("small") || r.querySelector(".sy").appendChild(document.createElement("small"))).textContent = "⚠ Daha önce reddedilmiş"; };
    var reddiKon = function () { var b = R.kon.querySelector(".sd"); b.hidden = false; b.textContent = "İl / ilçe"; b.onclick = function () { yerSec(ciz); };
      R.kon.querySelector("small").textContent = y0() ? "📍 " + y0().ad : "Konum kapalı; il / ilçeyi seçin"; };
    var y0 = function () { return vYer(); };
    var ciz = function (konHata) {
      var nz = "Notification" in window ? Notification.permission : "yok";
      if (nz === "granted") tamam(R.bil, "✓ İzin verildi"); else if (nz === "denied") reddi(R.bil, "bil");
      else if (nz === "yok") R.bil.hidden = true;
      var y = vYer();
      izinDurum("geolocation").then(function (st) {
        var s = R.kon.querySelector("small");
        if (konHata) s.textContent = "⚠ " + konHata + (y ? " · " + y.ad : "");
        else if (st === "granted" && y) tamam(R.kon, "✓ " + y.ad);
        else if (st === "denied") { if (y) tamam(R.kon, "✓ " + y.ad); else reddiKon(); }
      });
      if (navigator.storage && navigator.storage.persisted) navigator.storage.persisted().then(function (p) { if (p) tamam(R.dep, "✓ Telefonda kalıcı"); }); else R.dep.hidden = true;
      R.yuk.hidden = yuklu() || !document.getElementById("yukle");
    };
    ciz();
    ic.querySelector(".hep").onclick = function () {
      var b = this; b.disabled = true; b.textContent = "İzinler soruluyor…"; b.setAttribute("data-soruluyor", "1");
      var biz; izinIste().then(function (iz) { biz = iz; arkaPlanKaydet(); ciz(); return navigator.storage && navigator.storage.persist ? navigator.storage.persist() : null; })
        .then(function () { ciz(); return izinDurum("geolocation"); })
        .then(function (st) { if (st === "denied") return; var s = R.kon.querySelector("small"); if (s) s.textContent = "Konum alınıyor…"; return konumdanYer().then(function (r) { ciz(r.hata); }); })
        .catch(function () {}).then(function () { b.removeAttribute("data-soruluyor"); b.disabled = false; b.textContent = "✓ Hepsine izin ver"; hepDurum(); indir(false);
          izinDurum("geolocation").then(function (st) { if (biz === "denied") izinRehber("bil", ciz); else if (st === "denied" && !vYer()) yerSec(ciz); }); });
    };
    var don = function () { if (!document.hidden && P.d.isConnected) ciz(); else if (!P.d.isConnected) document.removeEventListener("visibilitychange", don); };
    document.addEventListener("visibilitychange", don);
    var son = function () { LSs("hp_kurulum", String(Date.now())); LSs("hp_kurulum_n", String((+LSg("hp_kurulum_n") || 0) + 1)); };
    ic.querySelector(".tm").onclick = function () { son(); P.kapa(); };
    P.d.querySelector(".x").addEventListener("click", son);
  }
  /* İlk girişte (okuma yerleri ya da isim girildikten sonra) bir kez: ekranı kaplamayan küçük pencere
     "Kullanma talimatını okumak ister misiniz?" [Oku] [Hayır]. Hangisine dokunulursa dokunulsun, eksik izinler
     (bildirim, kalıcı depolama, konum) telefonun kendi kısa sorusuyla istenir; büyük İzinler penceresi açılmaz
     (⚙ Ayarlar → İzinler'de durur). */
  function ilkGiris() {
    if (/[?&]onizleme=/.test(location.search) && !window.HP_PANO_ONIZ) return;   /* yönetici panosundaki eski önizleme */
    /* her açılışta bir kez sorulur; "Bir daha gösterme" işaretlenirse bir daha çıkmaz */
    var SS = function (k, v) { try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch (e) { return null; } };
    if (LSg("hp_talimat_gosterme") || SS("hp_talimat_soruldu")) return;
    /* yalnız okuma ekranında (kayıtlı ya da kayıtsız) sorulur; giriş ekranında, açık pencere ya da kart varken beklenir */
    var li = document.getElementById("liste"); if (!li) return;   /* okuma sayfasında (kuran-oku) sorulmaz */
    var ek = li.getAttribute("data-ekran") || "";
    var okumaEkrani = ek === "kayitsiz" || (ek !== "giris" && !!li.firstElementChild && !li.querySelector(":scope > p.bos:only-child") && !!(LSg("hp_oku_ad") || LSg("hp_oku_link") || LSg("hp_oku_t")));
    if (!okumaEkrani || li.offsetParent === null || [].some.call(document.querySelectorAll(".hpAyar,#yeral,#kayitBilgi"), function (e) { return !e.hidden && getComputedStyle(e).display !== "none"; }) || document.getElementById("f") || document.getElementById("gKart")) { setTimeout(ilkGiris, 2000); return; }
    var kur = document.getElementById("kurtarif"); if (kur && !kur.hidden) return;   /* tam ekran yükleme ekranı açıkken sorulmaz (uygulamada sorulur) */
    SS("hp_talimat_soruldu", "1"); var izinSor = !LSg("hp_kurulum");
    /* uygulamaya ilk kez giren (kayıtlı okuma ekranında) bir defa "Hoş geldiniz" mesajını görür, sonra talimat sorusu gelir */
    var hosgel = ek !== "kayitsiz" && izinSor && !LSg("hp_hosgeldin"); LSs("hp_kurulum", "1");
    if (hosgel) {
      var h = document.createElement("div"); h.className = "hpSoru";
      h.innerHTML = '<div class="hpSoruK hosg" role="dialog" aria-modal="true"><p>Hoş geldiniz.</p>' +
        '<div class="hm">Daha önce hatimden yer almışsanız mevcut hatimleriniz sayfada gözükür. Gözükmüyorsa iletişime geçin. Hatim al\'dan alacağınız yeni hatimleriniz de bu sayfada gözükecektir.</div>' +
        '<button type="button" class="hy">Tamam</button></div>';
      document.body.appendChild(h);
      h.querySelector(".hy").onclick = function () { LSs("hp_hosgeldin", "1"); h.remove(); soru(); };
    } else soru();
    function soru() {
    var d = document.createElement("div"); d.className = "hpSoru";
    d.innerHTML = '<div class="hpSoruK" role="dialog" aria-modal="true"><p>📘 Kullanma talimatını okumak ister misiniz?</p>' +
      '<div class="dg"><button type="button" class="ev">Oku</button><button type="button" class="ikinci hy">Hayır</button></div>' +
      '<label class="gos"><input type="checkbox"><span>Bir daha gösterme</span></label></div>';
    document.body.appendChild(d);
    var izinler = function () {
      izinIste().then(function () { arkaPlanKaydet(); return navigator.storage && navigator.storage.persist ? navigator.storage.persist() : null; })
        .catch(function () {}).then(function () { indir(false); if (!vYer()) izinDurum("geolocation").then(function (st) { if (st !== "denied") konumdanYer(); }); });
    };
    var kapa = function (oku) { if (d.querySelector(".gos input").checked) LSs("hp_talimat_gosterme", "1"); d.remove(); if (oku) talimat(); if (izinSor) izinler(); };
    d.querySelector(".ev").onclick = function () { kapa(true); };
    d.querySelector(".hy").onclick = function () { kapa(false); };
    }
  }
  /* --- 📊 Okuma geçmişi: okuma sayfasının kendiliğinden yazdığı oturumlar (hp_gecmis) ---
     Zaman aralığı ve kitap seçilir; Tablo (her okuma), Toplam (kitaba göre), Günlük (güne göre). */
  function gecmisPanel() {
    var P = pencere("📊 Okuma geçmişi", 1), ic = P.ic;
    var L = [], al = function () { try { L = JSON.parse(LSg("hp_gecmis") || "[]") || []; } catch (e) {} }; al();
    addEventListener("hpgecmis", function f() { if (ic.isConnected) { al(); ciz(); } else removeEventListener("hpgecmis", f); });   /* bir günün sayfa sayısı silindi (sure.js) */
    var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"], GN = ["Pz", "Pzt", "Sa", "Çr", "Pr", "Cu", "Ct"];
    var sure = function (s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? h + " sa " + m + " dk" : m ? m + " dk" : s + " sn"; };
    var gun = function (t) { var d = new Date(t); return d.getDate() + " " + AY[d.getMonth()] + " " + GN[d.getDay()]; };
    var saat = function (t) { var d = new Date(t); return ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2); };
    var K = []; L.forEach(function (g) { if (K.indexOf(g.k) < 0) K.push(g.k); });
    /* Risale, Kur'an, Cevşen, Hizbü'l-Kur'an, tesbihat ayrımı (sure.js) */
    var tur = window.HPSure ? HPSure.tur : function () { return ""; }, TR = (window.HPSure ? HPSure.TUR : []).filter(function (x) { return L.some(function (g) { return tur(g) === x[0]; }); });
    ic.innerHTML = '<div class="gcU"><select data-a><option value="1">Bugün</option><option value="7">Son 7 gün</option><option value="30" selected>Son 30 gün</option><option value="365">Son 1 yıl</option><option value="0">Tümü</option></select>' +
      '<select data-k><option value="">Hepsi</option>' + TR.map(function (x) { return '<option value="tur:' + x[0] + '">' + esc(x[1]) + "</option>"; }).join("") + K.filter(function (k) { return !TR.some(function (x) { return x[1] === k; }); }).map(function (k) { return '<option value="' + esc(k) + '">' + esc(k) + "</option>"; }).join("") + "</select></div>" +
      '<div class="gcS"><button type="button" data-t="t" aria-pressed="true">Tablo</button><button type="button" data-t="o" aria-pressed="false">Toplam</button><button type="button" data-t="g" aria-pressed="false">Günlük</button></div><div class="gcI"></div>' +
      (window.HPSure ? '<button type="button" class="sr gcSu"><span class="si">⏱</span><span class="sy">Günlük süre ve hedef</span><span class="ok">›</span></button>' : "");
    if (window.HPSure) ic.querySelector(".gcSu").onclick = HPSure.panel;
    var sek = "t", I = ic.querySelector(".gcI");
    var ciz = function () {
      var a = +ic.querySelector("[data-a]").value, k = ic.querySelector("[data-k]").value, T = new Date(); T.setHours(0, 0, 0, 0);
      var bas = a ? T.getTime() - (a - 1) * 864e5 : 0;
      var X = L.filter(function (g) { return g.t >= bas && (!k || (k.indexOf("tur:") ? g.k === k : tur(g) === k.slice(4))); }).sort(function (x, y) { return y.t - x.t; });
      /* Tahmidiye, Tefriciye ve istiğfar adetleri (hp_zikir, okuma sayfası yazar); kitap seçilince gösterilmez */
      var ZK = {}, zk = "", g0 = a ? bugun() - a + 1 : 0; try { ZK = JSON.parse(LSg("hp_zikir") || "{}") || {}; } catch (e) {}
      if (!k) zk = [["tahmidiye", "Tahmidiye"], ["tefriciye", "Tefriciye"], ["istigfar", "İstiğfar"]].map(function (x) {
        var t = 0; Object.keys(ZK).forEach(function (g) { if (+g >= g0) t += +ZK[g][x[0]] || 0; }); return t ? x[1] + ": <b>" + t.toLocaleString("tr") + "</b>" : ""; }).filter(Boolean).join(" · ");
      if (zk) zk = '<p class="gcT">' + zk + "</p>";
      if (!X.length && zk) { I.innerHTML = zk; return; }
      if (!X.length) { I.innerHTML = '<p class="not" style="text-align:center;margin:18px 0">Bu aralıkta kayıt yok. Okudukça burada kendiliğinden görünür.</p>'; return; }
      var tn = 0, ts = 0; X.forEach(function (g) { tn += g.n || 0; ts += g.s || 0; });
      var h = "";
      if (sek === "t") h = "<table><tr><th>Tarih</th><th>Okuma</th><th>Sayfalar</th><th>Sh.</th><th>Süre</th></tr>" + X.map(function (g) {
          return "<tr><td>" + gun(g.t) + "<small>" + saat(g.t) + "</small></td><td>" + esc(g.k) + (g.y && g.y !== g.k ? "<small>" + esc(g.y) + "</small>" : "") + "</td><td>" + (g.n ? (g.a === g.b ? g.a : g.a + "–" + g.b) : "–") + "</td><td>" + (g.n || 0) + "</td><td>" + sure(g.s) + "</td></tr>";
        }).join("") + "</table>";
      else {
        var G = {}, S = [];
        X.forEach(function (g) { var d = new Date(g.t); d.setHours(0, 0, 0, 0); var key = sek === "o" ? g.k : String(d.getTime()); if (!G[key]) { G[key] = { k: key, n: 0, s: 0, c: 0 }; S.push(G[key]); } G[key].n += g.n || 0; G[key].s += g.s || 0; G[key].c++; });
        h = "<table><tr><th>" + (sek === "o" ? "Kitap" : "Gün") + "</th><th>Okuma</th><th>Sh.</th><th>Süre</th></tr>" + S.map(function (x) {
          return "<tr><td>" + (sek === "o" ? esc(x.k) : gun(+x.k)) + "</td><td>" + x.c + "</td><td>" + x.n + "</td><td>" + sure(x.s) + "</td></tr>";
        }).join("") + "</table>";
      }
      I.innerHTML = h + '<p class="gcT">Toplam: <b>' + tn + " sh.</b> · <b>" + sure(ts) + "</b></p>" + zk;
    };
    [].forEach.call(ic.querySelectorAll("select"), function (x) { x.onchange = ciz; });
    [].forEach.call(ic.querySelectorAll("[data-t]"), function (b) { b.onclick = function () { sek = b.getAttribute("data-t"); [].forEach.call(ic.querySelectorAll("[data-t]"), function (y) { y.setAttribute("aria-pressed", String(y === b)); }); ciz(); }; });
    ciz();
  }
  /* --- 📘 Kullanma talimatı --- */
  function talimat() {
    var P = pencere("📘 Kullanma talimatı", 1);
    P.ic.innerHTML = '<div class="tal">' +
      "<h4>📖 Okuma yerleriniz</h4><p>Ana ekranda size verilen yerler (Kur'an, Üç Aylar, Cevşen hatmi) listelenir. Okumak istediğiniz yere dokunun; o gün okunacak cüz ya da bölüm açılır. Okunduğu işaretlenen yerin yanında “✓ Okundu” görünür. Sırasını değiştirmek için yere basılı tutun, kart kalkınca parmağınızı kaldırmadan yukarı ya da aşağı sürükleyin. Sürüklemeden bırakırsanız yeri ana ekrandan kaldırabilirsiniz; alttaki “Kaldırılan yerler”den geri konur.</p>" +
      "<h4>✓ Okudum</h4><p>Okumayı bitirince sayfanın sonundaki “✓ Okudum” düğmesine dokunun. Kitaptan okuduysanız yerinizi açmadan, ana ekranda yerin sağındaki boş daireye dokunup onaylayın; yanlış işareti yine oradan kaldırabilirsiniz. Önceki günlerden işaretlenmemiş yer varsa sayfanın üstünde hatırlatılır; oradan açıp okuyabilirsiniz. Ana ekranda tek tik (✓) bugünkü yerinizin, çift tik (✓✓) sonraki yerinizin de okunduğunu gösterir.</p>" +
      "<h4>" + '<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>' + " İşaret ve kaldığınız yer</h4><p>Bir ayete parmağınızı basılı tutarak işaret koyarsınız. Uygulama kaldığınız yeri kendisi hatırlar; yeniden açınca oradan devam edersiniz.</p>" +
      "<h4>🎧 Dinle</h4><p>Ana ekranın üstündeki kulaklık düğmesiyle Risale-i Nur'u dinlersiniz. Kaldığınız yer en üsttedir; altından başka kitap ve bölüm seçilir.</p>" +
      "<h4>🔍 Yazı büyüklüğü</h4><p>İki parmakla ekranı açıp kapatarak yazıyı büyütüp küçültün.</p>" +
      "<h4>⛶ Tam ekran ve 🌙 gece modu</h4><p>Okurken üstteki başlık kendiliğinden gizlenir; ekrana dokununca geri gelir. Gece modu 🌙 düğmesiyle açılıp kapanır; düğmeye basılı tutunca renk tonu seçilir ya da “Kendi resmim” ile arka plana resim konur. Aynı ayarlar ☰ Menü → Ayarlar'da da vardır.</p>" +
      "<h4>🕌 Namaz vakitleri</h4><p>Üstteki şeritte saat, sıradaki namaz vakti ve kalan süre görünür (Diyanet vakitleri). Vakte dokununca altı vakit gösterilir; yeri oradan değiştirebilirsiniz. ☰ Menü → 🔔 Bildirimler'de her vakit ayrı ayrı açılıp kapatılabilir; isterseniz vaktinden birkaç dakika önce de haber verilir.</p>" +
      "<h4>📝 Giriş, Kayıt Ol, Kayıtsız Giriş</h4><p>Hatimde yeriniz varsa isminizle girin. Kaydınız yoksa “Kayıt Ol”a dokunup isminizi ve telefonunuzu yazın; hatim alma sayfası açılır, hatim alınca okuma sayfanız gelir. Yalnız Kur'an ve Cevşen okumak için “Kayıtsız Giriş”e dokunun.</p>" +
      "<h4>➕ Hatim al, bırak</h4><p>☰ Menü → Hatim al: Dönerli Kur'an, Aylık Kur'an, Haftalık Kur'an, Üç Aylar, Cevşen ve mübarek gün hatimlerinden yer alırsınız. Hatim bırak: aldığınız yerler sıralanır; bırakmak istediğinizin yanındaki “Bırak”a dokunup “Evet” derseniz kaydınız panodan silinir.</p>" +
      "<h4>👥 Ortak okumalar</h4><p>Ana ekranda açılan Sekine, Tefriciye ve Tahmidiye ortak okumalarına dokunarak okuyun; her okumanız ortak sayaca eklenir. Tefriciye'de yer alınmaz: okuyup üstteki “Kaydet”e dokunun. Tesbihle okuduklarınızı önce “Sayı gir”den ekleyin.</p>" +
      "<h4>📚 Hatim dışında okuma</h4><p>Ana ekrandaki Kur'an ve Evrad düğmesinde Kur'an-ı Kerîm, Hizbü'l-Hakaik (Büyük Cevşen) ve Hizbü'l-Kur'an, yanındaki düğmede Risale-i Nur vardır. Kaldığınız yerden ya da istediğiniz bölümden okuyabilirsiniz. “Kaldığınız yer”in yanındaki “Ana ekran”a dokunursanız o yer ana ekrandan tek dokunuşla açılır. Çok kullandığınız işaretleri de böyle seçebilirsiniz: biri ana ekrana doğrudan konur; başkasını eklerken ayrı mı dursun, “İşaretlerim” kutusunda mı toplansın diye sorulur.</p>" +
      "<h4>🔔 Bildirimler</h4><p>☰ Menü → Bildirimler'de “＋ Bildirim ekle” ile saate ya da namaz vaktine göre (ör. yatsıdan 30 dk sonra) hatırlatma kurulur. Yanındaki günlerden hepsini seçerseniz her gün, tek gün seçerseniz haftada bir gelir. “Yalnız okunmadıysa” işaretliyse o günün yeri okunduysa gelmez. ✎ ile düzenler, 🗑 ile silersiniz. Kaydet'e dokunduktan sonra bildirim izni sorulursa “İzin ver” deyin.</p>" +
      "<p>Hatim duyuruları kendiliğinden gelir: Cuma yeni cüzünüz, cüz okunmayacak Cumalar, Ramazan 29 gün çekince bir gün erken başlama uyarısı, kandil ve mübarek geceler, bayram tebriği.</p>" +
      "<p>Bildirimin ekranın üstünde açılır pencere olarak çıkması ve sesli gelmesi için: telefonun Ayarlar → Uygulamalar → Okuma (ya da Chrome) → Bildirimler bölümünde bu sitenin bildirimlerini “Varsayılan / Sesli” ve “Açılır pencere” olarak açın. Uygulama kapalıyken bildirimler telefonun uygun gördüğü anda, birkaç dakika gecikmeyle gelebilir.</p>" +
      "<h4>👨‍👩‍👧 Aile takibi</h4><p>Anne ya da baba, çocuğunun okumasını kendi telefonundan görebilir. Çocuğun telefonunda ☰ Menü → Aile takibi → “Okumamı ailemle paylaş” bir kod verir; ebeveyn kendi telefonunda aynı yerden “Ben ebeveynim”e dokunup kodu yazar. Bağlantı iki telefondan da silinebilir.</p>" +
      "<h4>🔐 İzinler</h4><p>Uygulamaya ilk girişte telefon bildirim ve konum izni sorar: “İzin ver” deyin. Sonradan ☰ Menü → Ayarlar → İzinler'den bakabilirsiniz.</p>" +
      "<h4>📅 Takvime ekle</h4><p>Kur'an hatminde okuyacağınız cüzler, Cevşen hatminde okuyacağınız bölümler telefonunuzun takvimine eklenir ve kendiliğinden güncellenir.</p>" +
      "<h4>🗓 Senelik hatim çizelgesi</h4><p>Hangi tarihte hangi cüzü okuyacağınızı gösterir. Ramazan'a 4 aydan az kaldıysa bir sonraki Ramazan'a kadar, daha fazla varsa Ramazan'ın sonuna kadar gösterir. Resim olarak indirip paylaşabilirsiniz.</p>" +
      "<h4>📥 İnternetsiz okuma</h4><p>Okuma metinleri internet varken telefona kendiliğinden indirilir; internet yokken de okunur. “İndir” ile hemen yeniden indirebilirsiniz.</p>" +
      "<h4>🔑 Giriş</h4><p>Size gönderilen kişiye özel linkle girerseniz hiçbir şey sorulmaz. Genel linkle girerseniz telefon numaranızı (05xx xxx xx xx; nasıl yazarsanız yazın tanınır) ya da adınızı yazın. Bu telefon sizi hatırlar.</p>" +
      "<h4>📲 Uygulamayı yükleme</h4><p>Linki Chrome'da açıp “📲 Uygulamayı yükle”ye dokunun. iPhone'da Safari'de alttaki ⋯ (üç nokta) → Paylaş → Ana Ekrana Ekle → Ekle (eski iPhone'larda doğrudan Paylaş □↑). Uygulama ana ekrana gelir ve her açılışta isim sormadan yerlerinizi gösterir.</p>" +
      "<h4>🤝 Hatmi bırakma</h4><p>Her yerin sonundaki “Hatmi bırakmak isterseniz…” yazısına dokunursanız önce “Emin misiniz?” diye sorulur; isteğinizi hatim sorumlusuna uygulamadan ya da WhatsApp'tan bildirirsiniz.</p>" +
      "<h4>📚 Kaynaklar</h4><p style=\"font-size:.85rem\">Âyet metinleri: Diyanet İşleri Başkanlığı mushafı (sayfa numaraları basılı mushafla aynıdır). Veri: <a href=\"https://github.com/alperenugus/Kuran\" target=\"_blank\" rel=\"noopener\">alperenugus/Kuran</a> (CC BY 4.0). Yazı: KFGQPC Uthmanic Hafs (Osman Taha hattı, Kral Fahd Mushaf Matbaası).</p>" +
      "</div>";
  }
  var css = document.createElement("style");
  css.textContent = ".hpAyar{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}" +
    ".hpAyarK{background:var(--kart,#fff8ee);color:var(--ink,#1d2a24);width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:90vh;overflow:auto;font:16px/1.45 system-ui,sans-serif}" +
    ".hpAyarK h2{margin:0 0 6px;font-size:1.15rem;text-align:center}.hpAyarK h3{margin:18px 0 4px;font-size:1.05rem;padding-top:10px;border-top:1px solid var(--cizgi,#e7cfa9)}.hpAyarK h4{margin:12px 0 4px;font-size:.95rem;color:var(--soft,#6b5b45)}.hpAyarK h4 small{font-weight:500}" +
    ".hpAyarK .not{color:var(--soft,#6b5b45);font-size:.85rem;margin:4px 0}" +
    ".hpAyarK .sat{display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--cizgi,#e7cfa9);font-weight:650}" +
    ".hpAyarK .sat span{flex:1}.hpAyarK .sat small{display:block;font-weight:500;color:var(--soft,#6b5b45);font-size:.8rem}.hpAyarK .sat.ince{border:0;font-weight:600;font-size:.92rem}" +
    ".hpAyarK input[type=checkbox]{width:22px;height:22px;flex:none;accent-color:var(--altin,#b8892d)}" +
    ".hpAyarK input[type=time],.hpAyarK select{font:inherit;padding:6px 8px;border-radius:10px;border:1px solid var(--cizgi,#e7cfa9);background:var(--bg,#FCE8CF);color:inherit}" +
    ".hpAyarK select{width:100%;min-height:44px;margin-bottom:8px}" +
    ".hpAyarK button,.hpAyarK a.bt{font:inherit;font-weight:700;padding:12px;border-radius:12px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);cursor:pointer;text-align:center;text-decoration:none;display:block}" +
    ".hpAyarK button.ikinci{background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK button.ince{display:inline-block;padding:4px 10px;font-size:.85rem;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK .bIndirB,.hpAyarK .bEkle{width:100%;margin-top:6px}.hpAyarK .dg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}" +
    ".hpAyarK .dg.alt{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom));background:var(--kart,#fff8ee);padding:10px 0 calc(6px + env(safe-area-inset-bottom));margin-bottom:calc(-16px - env(safe-area-inset-bottom))}" +
    ".hpAyarK .bR{display:flex;align-items:center;gap:8px;padding:8px 2px;border-bottom:1px solid var(--cizgi,#e7cfa9)}.hpAyarK .bR.kapali .bT{opacity:.5}" +
    ".hpAyarK .nvR select{width:auto;flex:none;min-height:36px;margin:0;font-size:.82rem;padding:4px 6px}.hpAyarK .nvY{display:flex;align-items:center;gap:8px;flex-wrap:wrap}" +
    ".hpAyarK .bT{flex:1;font-size:.95rem}.hpAyarK .bT small{display:block;color:var(--soft,#6b5b45);font-size:.78rem}" +
    ".hpAyarK .bR .ic{display:inline-grid;place-items:center;width:38px;height:38px;padding:0;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9);font-size:1rem}" +
    ".hpAyarK .bForm{margin:8px 0;padding:12px;border:1.5px solid var(--altin,#b8892d);border-radius:14px;background:var(--bg,#FCE8CF)}" +
    ".hpAyarK .seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px}.hpAyarK .seg button{padding:9px;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9);font-size:.92rem}" +
    ".hpAyarK .seg button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}" +
    ".hpAyarK .vS{display:grid;grid-template-columns:1fr 1fr;gap:6px}.hpAyarK .vS select{margin:0 0 4px}.hpAyarK [hidden]{display:none!important}" +
    ".hpAyarK .sir{display:flex;align-items:center;gap:6px;margin:6px 0}.hpAyarK .gS input[type=time]{flex:none;width:106px;padding:6px 4px}" +
    ".hpAyarK .gunler{flex:1;display:grid;grid-template-columns:repeat(7,1fr);gap:3px;min-width:0}" +
    ".hpAyarK .gunler label{display:flex;flex-direction:column;align-items:center;gap:1px;font-size:.72rem;font-weight:700;cursor:pointer}" +
    ".hpAyarK .gunler input{width:20px;height:20px;margin:0}" +
    ".hpAyarK .hz{display:flex;gap:6px;margin:6px 0}.hpAyarK .hz button{flex:1;padding:6px;font-size:.82rem;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK .yon{margin-top:10px;padding:10px;border:1.5px dashed var(--altin,#b8892d);border-radius:12px}.hpAyarK .yon h4{margin-top:0}.hpAyarK .yon select{margin:0}.hpAyarK .yon .sir button{flex:none;padding:10px 14px}" +
    ".hpAyarK .tR{display:flex;flex-direction:column;gap:8px;margin:6px 0}" +
    ".hpCiz .hpAyarK{max-width:760px}" +
    ".hpAyarK .hep{width:100%;margin:4px 0 6px}.hpAyarK .sr.tm1 .sy small{color:var(--yesil,#0f3d2e);font-weight:700}[data-theme=dark] .hpAyarK .sr.tm1 .sy small{color:#9fd3b0}.hpAyarK .sr[hidden],.hpAyarK .sd[hidden]{display:none!important}" +
    ".hpBuy{position:fixed;inset:0;z-index:99;background:#111;overflow:hidden;touch-action:none;user-select:none}" +
    ".hpBuy img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;will-change:transform}" +
    ".hpBuy .x{position:absolute;right:12px;top:calc(12px + env(safe-area-inset-top));width:44px;height:44px;border-radius:50%;border:0;background:rgba(255,255,255,.9);color:#111;font:700 1.2rem system-ui;cursor:pointer}" +
    ".hpAyar.ust{z-index:82}.hpAyarK .bas{display:flex;align-items:center;gap:8px;margin-bottom:6px}.hpAyarK .bas h2{flex:1;margin:0;text-align:left}" +
    ".hpAyarK .bas .x{display:grid;place-items:center;width:40px;height:40px;padding:0;border-radius:50%;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK .irtB{display:flex;gap:10px;padding:8px 4px 12px}.hpAyarK .srm{margin:0 4px 6px;text-align:center;font-size:.86rem;color:var(--soft,#7a6a55)}.hpAyarK .akM{background:#fff}[data-theme=dark] .hpAyarK .akM{background:rgba(255,255,255,.07)}.hpAyar.yzT{background:var(--bg,#f3e3c3)}.yzT .hpAyarK{display:flex;flex-direction:column;box-sizing:border-box;max-width:none;height:100%;max-height:none;padding:0;border-radius:0;overflow:hidden}.yzT .bas{flex:none;position:static;display:flex;align-items:center;justify-content:flex-start;gap:10px;margin:0;padding:calc(12px + env(safe-area-inset-top)) 12px 12px;background:var(--yesil,#1f5a43);color:#fff;border:0}.yzT .bas h2{margin:0;color:#fff;font-size:1.12rem;text-align:left}.yzT .bas .x{position:static;flex:none;width:38px;height:38px;margin:0;padding:0;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.14);color:#fff;font-size:1.3rem;line-height:1}.yzT .ic{flex:1;min-height:0;display:flex;flex-direction:column}.yzT .yzI{flex:1;min-height:0}.yzT .yzF{box-sizing:border-box;width:100%;max-width:620px;margin:0 auto;padding:14px;overflow:auto}.yzT .yzF .dg{grid-template-columns:1fr}.yzT .akX{display:none}.hpAyarK .yzS{flex:none;display:flex;gap:8px;box-sizing:border-box;width:100%;max-width:620px;margin:0 auto;padding:10px 12px}.hpAyarK .yzS button{flex:1;padding:10px;border-radius:999px;border:1.5px solid var(--cizgi,#e7cfa9);background:transparent;color:inherit;font:inherit;font-weight:600;cursor:pointer}.hpAyarK .yzS button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}.hpAyarK .irtB button{font:inherit;cursor:pointer}.hpAyarK .irtB a,.hpAyarK .irtB button{flex:1 1 auto;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:7px;padding:12px 8px;border-radius:999px;font-weight:700;text-decoration:none;color:var(--dY,#245e4a);background:var(--dB,#fbf0d6);border:2px solid #d9ad3f}.hpAyarK .irtB a.wa{background:#1f9d55;color:#fff;border-color:#1f9d55}.hpAyarK .irtB svg{width:20px;height:20px;fill:currentColor}" +
    ".hpAyarK hr.mAy{border:0;border-top:2px solid var(--cizgi,#e7cfa9);margin:6px 0}" +
    ".gcU{display:flex;gap:8px}.gcU select{flex:1;min-width:0}.gcS{display:flex;gap:6px;margin:2px 0 10px}.gcS button{flex:1;min-height:42px;border-radius:10px;border:1px solid var(--cizgi,#e7cfa9);background:transparent;color:inherit;font:inherit;font-weight:700}.gcS button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}" +
    ".gcI table{width:100%;border-collapse:collapse;font-size:.86rem}.gcI th{text-align:left;font-size:.78rem;color:var(--soft,#6b5b45);padding:4px;border-bottom:1px solid var(--cizgi,#e7cfa9)}.gcI td{padding:6px 4px;border-bottom:1px solid var(--cizgi,#e7cfa9);vertical-align:top}.gcI td small{display:block;color:var(--soft,#6b5b45);font-size:.76rem}.gcT{text-align:right;margin:10px 2px 0;font-size:.95rem}" +
    ".hpAyarK .sr{display:flex;align-items:center;gap:12px;width:100%;padding:12px 4px;border:0;border-bottom:1px solid var(--cizgi,#e7cfa9);border-radius:0;background:transparent;color:var(--ink,#1d2a24);font:inherit;text-align:left}" +
    ".hpAyarK .sr .si{font-size:1.3rem;width:28px;text-align:center}.hpAyarK .sr .si.sg{flex:none;width:36px;height:36px;border-radius:10px;background:#fbf0d6;border:1.5px solid #d9ad3f;box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center}.hpAyarK .sr .si.sg [fill='#d9ad3f']{fill:#245e4a}.hpAyarK .sr .si.sg [stroke='#f3e3b5'],.hpAyarK .sr .si.sg [stroke='#d9ad3f']{stroke:#245e4a}.hpAyarK .sr .si.sg [fill='#245e4a']{fill:#fbf0d6}.hpAyarK .sr .si.sg [stroke='#245e4a']{stroke:#fbf0d6}[data-theme=dark] .hpAyarK .sr .si.sg{background:rgba(217,173,63,.16)}[data-theme=dark] .hpAyarK .sr .si.sg [fill='#d9ad3f']{fill:#f3d68a}[data-theme=dark] .hpAyarK .sr .si.sg [stroke='#f3e3b5'],[data-theme=dark] .hpAyarK .sr .si.sg [stroke='#d9ad3f']{stroke:#f3d68a}.hpAyarK .sr .ok{color:#b8860b}.hpAyarK .sr.srAna .si.sg{width:42px;height:42px;border-radius:12px}[data-theme=dark] .sr.srAna .si.sg{background:rgba(217,173,63,.16)}.hpAyarK .sr.srAna .si.sg svg{width:22px;height:22px}.hpAyarK .sr.srAna .ok{color:#b8860b}.hpAyarK .sr .sy{flex:1;font-weight:700}.hpAyarK .sr .sy small{display:block;font-weight:500;color:var(--soft,#6b5b45);font-size:.8rem}" +
    ".hpAyarK .sr .sd{display:inline-block;padding:8px 16px;font-size:.92rem}.hpAyarK .sr .ok{font-size:1.4rem;color:var(--altin,#b8892d)}" +
    ".hpAyarK .yon{margin-top:10px}.hpAyarK .yon select{flex:1;margin:0}.hpAyarK .bIzin:empty{display:none}" +
    ".hpAyarK .tal h4{margin:14px 0 2px;color:var(--ink,#1d2a24);font-size:1rem}.hpAyarK .tal p{margin:2px 0 6px;font-size:.92rem}" +
    ".hpSoru{position:fixed;inset:0;z-index:81;display:flex;align-items:center;justify-content:center;padding:24px;background:rgba(0,0,0,.3)}" +
    ".hpSoruK{background:var(--kart,#fff8ee);color:var(--ink,#1d2a24);width:100%;max-width:340px;border-radius:18px;padding:18px 16px 16px;font:16px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.25)}" +
    ".hpSoruK p{margin:0 0 4px;font-weight:700;text-align:center}.hpSoruK .dg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}" +
    ".hpSoruK button{font:inherit;font-weight:700;padding:11px;border-radius:12px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);cursor:pointer}" +
    ".hpSoruK .gos{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:12px;font-size:.9rem;color:var(--soft,#6b5b45);cursor:pointer}.hpSoruK .gos input{width:20px;height:20px;margin:0;accent-color:var(--altin,#b8892d)}" +
    ".hpSoruK.hosg .hm{margin:6px 0 14px;text-align:center}.hpSoruK.hosg button{width:100%}" +
    ".hpSoruK button.ikinci{background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpTost{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(201,162,74,.95);color:#2a1d06;padding:8px 16px;border-radius:999px;font:700 .9rem system-ui,sans-serif;z-index:95;max-width:90vw;text-align:center}";
  css.textContent += ".hpSg{flex:none;display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;box-sizing:border-box;border:1.5px solid #d9ad3f;border-radius:10px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}.hpSg [fill='#d9ad3f']{fill:currentColor}.hpSg [stroke='#f3e3b5'],.hpSg [stroke='#d9ad3f']{stroke:currentColor}.hpSg [fill='#245e4a']{fill:var(--kart,#fbf0d6)}.hpSg [stroke='#245e4a']{stroke:var(--kart,#fbf0d6)}";
  document.head.appendChild(css);

  window.HPBild = { pencere: pencere, satir: satir, ayarEk: ayarEk, bildirimPanel: bildirimPanel, gecmisPanel: gecmisPanel, talimat: talimat, aksaklikPanel: aksaklikPanel, yazPanel: yazPanel, ayir: ayir, izinPanel: izinPanel, durum: durum, durumYaz: durumYaz, kontrol: kontrol, indir: indir, ayarPanel: ayarPanel, arkaPlanKaydet: arkaPlanKaydet, plan: plan, kuranYerleri: kuranYerleri, diniGunler: diniGunler, cizelgeCiz: cizelgeCiz };
  window.hpDurumYaz = durumYaz;
  /* Açılışta ve dakikada bir */
  setTimeout(function () { vakitYenile().then(function () { kontrol(); }); arkaPlanKaydet(); }, 2500);
  setTimeout(ilkGiris, 2000);
  setInterval(kontrol, 60000);
  setTimeout(alarmKutu, 1500);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { kontrol(); alarmKutu(); } });
  /* internetsiz okuma için arka planda indirme (açılıştan biraz sonra) */
  setTimeout(function () { if (LSg("hp_oku_ad") || LSg("hp_oku_link")) indir(false); }, 6000);
  addEventListener("online", function () { setTimeout(function () { indir(false); }, 3000); });
})();
