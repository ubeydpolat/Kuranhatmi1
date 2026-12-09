/**
 * KUR'AN HATİMİ TAKVİMİ OTOMASYONU - 30 takvim (N = 1...30 cüzden başlayanlar)
 * TEK DOSYA: ek servis, ek ayar dosyası yok.
 *
 * FONKSİYONLAR (üstteki menüden seçip Çalıştır):
 *   deneme()    : HİÇBİR ŞEYİ DEĞİŞTİRMEZ. Takvimlerin eşleşmesini ve kaç etkinliğin
 *                 yazılıp silineceğini Yürütme günlüğüne yazar.
 *   yenile()    : bir kez çalıştırılır. Önce yeni etkinlikleri yazar, sonra eski
 *                 (bu kodun yazmadığı) etkinlikleri siler. Haftalık tetikleyiciyi de kurar.
 *   kur()       : sadece sıfırdan (takvimler yokken) kurulumda: takvimleri açar,
 *                 programı yazar, haftalık tetikleyiciyi kurar.
 *   guncelle()  : haftalık tetikleyicinin çalıştırdığı fonksiyon. Sadece eksikleri
 *                 yazar, tarihi değişenleri düzeltir. Elle de çalıştırılabilir.
 *   adlandir()  : bir kez: 30 takvimi "KUR'AN HATİMİ 1" ... "KUR'AN HATİMİ 30" olarak adlandırır
 *                 (sayı = başlangıç cüzü). Abone linkleri bozulmaz.
 *   sifirla()   : kayıtlı kimlikleri ve önbelleği siler (takvimlere dokunmaz).
 *                 Sonraki çalışmada takvimler açıklamadaki cüz numarasından yeniden bulunur.
 *
 * TAKVİM EŞLEŞTİRME: Takvimler AYAR.TAKVIM_AD adını taşır, sonuna başlangıç cüzü
 * eklenebilir ("KUR'AN HATİMİ 5"); eski "KUR'AN HATMİ" adı da tanınır. Hangisinin kaçıncı cüz takvimi olduğu, takvim
 * ayarlarındaki AÇIKLAMADAKİ numaradan bulunur
 * (ör. "5. cüzden başlayanlar"). Açıklamada numarası bulunamayan veya aynı numarayı
 * taşıyan takvim varsa hiçbir şey yazılmaz/silinmez; sana e-posta gelir.
 * Takvim hiç yoksa (yeni hesap) adı ve açıklaması aynı biçimde yeni takvim açılır.
 *
 * DİNİ GÜNLER, sırayla: 1) aşağıdaki DINI_GUNLER tablosu, 2) Diyanet yöntemiyle
 * hesap (AlAdhan), 3) Google Takvim'in Türkiye tatil verisi (bayramlar),
 * 4) kendi hesabımız (tahmini, 1 gün sapabilir). Tahminle yazılan günler e-postayla
 * bildirilir. Her çalışmada tarihler yeniden kontrol edilir; kesin veri farklı
 * çıkarsa gelecekteki etkinlikler otomatik düzeltilir.
 *
 * MÜKERRER KAYIT YOK: her etkinliğin kimliği tarihten üretilir. Eksik olanlar
 * yazılır, olanlara dokunulmaz. Elle sildiğiniz etkinlik geri gelmez.
 * Süre dolarsa kendi kendine devam eder. Hata olursa en fazla 3 deneme yapıp durur
 * ve sana e-posta gönderir.
 */

const TZ = 'Europe/Istanbul';
const AYAR = {
  BASLANGIC: '2026-11-27', // 1. cüzden başlayanların ilk cüzü okuduğu Cuma
  ILK_CUZ: 1,
  SON_CUZ: 30,
  AY_ILERI: 12,
  HICRI_YIL: 1448,         // BASLANGIC'ın içinde bulunduğu hicri yıl (Kasım 2026 = 1448)
  ILK_OGE: 'reg',          // o yıl hangi günden başlasın (Regaip: Aralık 2026)
  TAKVIM_AD: "KUR'AN HATİMİ", // takvim adı: "KUR'AN HATİMİ 1" ... "KUR'AN HATİMİ 30" (sonuna başlangıç cüzü eklenir)
  ESKI_AD: "KUR'AN HATMİ",     // eski ad da tanınır (adlandir() çalışınca yeni ada çevrilir)
  GECMISI_ATLA: true,      // bitmiş etkinlikleri yazma (kota tasarrufu)
  ID_ONEKI: 'hatim6',      // sadece a-v ve 0-9; değiştirirsen eski kimlikli etkinlikler "yabancı" sayılır
  SURE_MS: 4 * 60 * 1000,  // 6 dk sınırından önce dur ve devam tetikleyicisi kur
  EN_FAZLA_DENEME: 3,
  GOOGLE_TATIL: 'tr.turkish#holiday@group.v.calendar.google.com'
};

// Elle doğrulanmış Diyanet tarihleri (hicri yıl: gün kodu → tarih). Boş
// kalanlar otomatik bulunur.
// reg=Regaip Kandili, mir=Miraç Kandili, ber=Berat Kandili, ram=Ramazan 1.
// gün, kad=Kadir Gecesi,
// sev=Ramazan Bayramı 1. gün, kur=Kurban Bayramı 1. gün, muh=Hicri Yılbaşı,
// asu=Aşure, mev=Mevlid Kandili
// Yeni yıl eklemek için Diyanet "Dini Günler" listesinden bir satır
// eklemeniz yeterli.
const DINI_GUNLER = {
  1448: { reg: '2026-12-10', mir: '2027-01-04', ber: '2027-01-22', ram: '2027-02-08', kad: '2027-03-05',
          sev: '2027-03-09', kur: '2027-05-16' },
  1449: { muh: '2027-06-06', asu: '2027-06-15', mev: '2027-08-13', reg: '2027-12-02', mir: '2027-12-24' }
};

const SIRA = ['muh', 'asu', 'mev', 'reg', 'mir', 'ber', 'ram', 'kad', 'sev', 'kur']; // yıl içindeki sıra
const AD = { // takvimde görünen başlıklar
  muh: 'Hicri Yılbaşınız mübarek olsun', asu: 'Aşure Gününüz mübarek olsun',
  mev: 'Mevlid Kandiliniz mübarek olsun', reg: 'Regaip Kandiliniz mübarek olsun',
  mir: 'Miraç Kandiliniz mübarek olsun', ber: 'Berat Kandiliniz mübarek olsun',
  kad: 'Kadir Geceniz mübarek olsun'
};
const ADI = { // e-postalardaki kısa adlar
  muh: 'Hicri Yılbaşı', asu: 'Aşure', mev: 'Mevlid Kandili', reg: 'Regaip Kandili',
  mir: 'Miraç Kandili', ber: 'Berat Kandili', ram: 'Ramazan başlangıcı', kad: 'Kadir Gecesi',
  sev: 'Ramazan Bayramı', kur: 'Kurban Bayramı'
};

// Otomatik hesap için hicri karşılıkları [gün, ay]. Kandiller Diyanet'te bir
// önceki akşam olarak yazılır.
const HICRI = {
  muh: [1, 1], asu: [10, 1], mev: [11, 3], reg: [1, 7], mir: [26, 7],
  ber: [14, 8], ram: [1, 9], kad: [26, 9], sev: [1, 10], kur: [10, 12]
};

const G = 864e5;
const GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const tarihYaz_ = ms => { const t = new Date(ms); return t.getUTCDate() + ' ' + AYLAR[t.getUTCMonth()] + ' ' + GUN[t.getUTCDay()]; };
const ms_ = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const iso_ = ms => new Date(ms).toISOString().slice(0, 10);
const uniq_ = a => a.filter((x, i) => a.indexOf(x) === i);
let uyarilar = [];
let aladhanAcik = true;

// ---- Dini günleri bul ----
function hicri_(gun, ay, yil) {
  if (!aladhanAcik) return null;
  const p = n => ('0' + n).slice(-2);
  const url = 'https://api.aladhan.com/v1/hToG/' + p(gun) + '-' + p(ay) + '-' + yil + '?calendarMethod=DIYANET';
  for (let i = 0; i < 3; i++) {
    try {
      const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
      const kod = r.getResponseCode();
      if (kod === 200) {
        const j = JSON.parse(r.getContentText());
        if (j.code === 200 && j.data && j.data.gregorian) {
          const [d, m, y] = j.data.gregorian.date.split('-');
          return y + '-' + m + '-' + d;
        }
        return null;
      }
      if (kod === 429 || kod >= 500) { Utilities.sleep(1000 * 2 ** i); continue; }
      return null; // 400 vb.: tarih Diyanet kapsamı dışında
    } catch (x) { Utilities.sleep(1000 * 2 ** i); }
  }
  aladhanAcik = false; // servis yanıt vermiyor: bu çalışmada tekrar denemeyelim
  return null;
}

// 1 Recep'ten sonraki ilk Cuma gecesi = Perşembe akşamı
function regaip_(ms) {
  let f = ms; while (new Date(f).getUTCDay() !== 5) f += G;
  return f - G;
}

// Kendi hesabımız: tablo esaslı (sivil) hicri takvim. Diyanet'ten 1-2 gün sapabilir.
function hicriTahmin_(gun, ay, yil) {
  const jd = gun + Math.ceil(29.5 * (ay - 1)) + (yil - 1) * 354 + Math.floor((3 + 11 * yil) / 30) + 1948439.5 - 1;
  return Math.round((jd - 2440587.5) * G);
}
function tahminMs_(y, kod) {
  const h = HICRI[kod], ms = hicriTahmin_(h[0], h[1], y);
  return kod === 'reg' ? regaip_(ms) : ms;
}

// Google Takvim'in Türkiye tatil verisinden bayramın 1. günü (bulunamazsa null)
function googleBayram_(kod, yaklasik) {
  try {
    const ad = kod === 'sev' ? /ramazan\s*bayram/i : /kurban\s*bayram/i;
    const r = api_('get', '/calendars/' + encodeURIComponent(AYAR.GOOGLE_TATIL) + '/events', null,
      'singleEvents=true&orderBy=startTime&fields=items(summary,start)' +
      '&timeMin=' + encodeURIComponent(new Date(yaklasik - 12 * G).toISOString()) +
      '&timeMax=' + encodeURIComponent(new Date(yaklasik + 12 * G).toISOString()));
    if (r.kod !== 200) return null;
    const t = (JSON.parse(r.metin).items || [])
      .filter(e => ad.test(e.summary || '') && !/arefe/i.test(e.summary || '') && e.start && e.start.date)
      .map(e => e.start.date).sort();
    return t.length ? t[0] : null;
  } catch (x) { return null; }
}

// Döner: { liste: [{tur,bas,bayram,bitis}] (program), gunler: [{kod,bas}] (kandil vb.), tahminler }
function donemler_(P, hedef, bugun, notlar) {
  const C = JSON.parse(P.getProperty('dini') || '{}');
  const bugunIso = iso_(bugun);
  const al = (y, kod) => { // { ms, k }  k: t=tablo, a=Diyanet, g=Google, h=tahmin
    if (DINI_GUNLER[y] && DINI_GUNLER[y][kod]) return { ms: ms_(DINI_GUNLER[y][kod]), k: 't' };
    const key = y + kod;
    let c = C[key];
    if (typeof c === 'string') c = { t: c, k: 'a' }; // eski kayıt biçimi
    if (!c || c.k !== 'a' || c.t >= bugunIso) { // eski kesin tarihler dışında her seferinde yeniden dene
      const h = HICRI[kod];
      let t = hicri_(h[0], h[1], y), k = 'a';
      if (t && kod === 'reg') t = iso_(regaip_(ms_(t)));
      if (!t && !(c && c.k === 'a') && (kod === 'sev' || kod === 'kur')) {
        t = googleBayram_(kod, c ? ms_(c.t) : hicriTahmin_(h[0], h[1], y)); k = 'g';
      }
      if (!t && c) { t = c.t; k = c.k; }               // hiçbiri çalışmazsa eskisini koru
      if (!t) { t = iso_(tahminMs_(y, kod)); k = 'h'; } // son çare: tahmin
      if (c && c.t !== t) notlar.push(ADI[kod] + ' (' + y + '): ' + c.t + ' → ' + t);
      c = C[key] = { t, k };
    }
    return { ms: ms_(c.t), k: c.k };
  };

  const liste = [], gunler = [], tahminler = [];
  const tah = (r, kod) => { if (r.k === 'h') tahminler.push(ADI[kod] + ' ' + iso_(r.ms)); };
  let bitti = false;

  for (let y = AYAR.HICRI_YIL; y < AYAR.HICRI_YIL + 12 && !bitti; y++) {
    const basla = y === AYAR.HICRI_YIL ? SIRA.indexOf(AYAR.ILK_OGE) : 0;
    let ram = null;
    for (let i = basla; i < SIRA.length; i++) {
      const kod = SIRA[i], r = al(y, kod), t = r.ms;
      if (kod !== 'sev' && t > hedef + 14 * G) { bitti = true; break; }
      if (kod === 'ram') { ram = r; continue; }
      if (kod === 'sev') {
        liste.push({ tur: 'R', bas: ram.ms, bayram: t, bitis: t + 2 * G });
        tah(ram, 'ram'); tah(r, 'sev'); continue;
      }
      if (kod === 'kur') {
        liste.push({ tur: 'K', bas: t, bitis: t + 3 * G });
        tah(r, 'kur'); continue;
      }
      gunler.push({ kod, bas: t });
      tah(r, kod);
    }
  }
  P.setProperty('dini', JSON.stringify(C));
  return { liste, gunler, tahminler };
}

// ---- Program üretimi: her çalışmada baştan, deterministik hesaplanır ----
function program_(cuz, ufuk, D) {
  const out = [];
  const ek = (tur, bas, bit, baslik, aciklama) => out.push({ tur, bas, bit, baslik, aciklama });
  const not = n => (n === 30 ? '30. cüzü okuyan, hatim duasını da okuyacaktır.' : '');
  const sonraki = n => (n % 30) + 1;
  let imlec = ms_(AYAR.BASLANGIC), n = cuz;

  // Dönemin okuma açısından başladığı gün. KURAL: Ramazan 29 gün çekiyorsa günlük okuma
  // Ramazan'dan bir gün önce (Şaban'ın son günü) başlar; böylece günlük okuma her yıl 30 gün sürer.
  const r29 = x => x.tur === 'R' && Math.round((x.bayram - x.bas) / G) === 29;
  const okBas = x => (r29(x) ? x.bas - G : x.bas);

  while (imlec <= ufuk) {
    const d = D.find(x => okBas(x) >= imlec && okBas(x) < imlec + 7 * G);
    if (!d) { // normal hafta: 1 cüz
      ek('a', imlec, imlec + 7 * G, `${n}. CÜZ`, not(n));
      n = sonraki(n); imlec += 7 * G; continue;
    }
    if (d.tur === 'R') { // Ramazan: günde 1 cüz
      // Cuma'dan günlük okumanın ilk gününe (Ramazan'ın 1'i; Ramazan 29 gün ise bir gün öncesi)
      // 5 günden fazla varsa o Cuma haftalık cüz okunur, yoksa okunmaz ve mesaj yazılır.
      const gBas = okBas(d); // günlük okumanın ilk günü
      const oku = (gBas - imlec) / G > 5;
      if (gBas > imlec) {
        if (oku) { // Cuma cüzü okunur, sayaç günlük okumanın ilk gününde bir artarak devam eder
          ek('a', imlec, gBas, `${n}. CÜZ`, not(n));
          n = sonraki(n);
        } else if (r29(d)) {
          ek('c', imlec, gBas, `Bu haftanın cüzü ${tarihYaz_(gBas)} günü okunacak. Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz.`);
        } else {
          ek('c', imlec, gBas, "Bu haftanın cüzü Ramazan'ın birinde okunacak.");
        }
      }
      for (let g = gBas; g < d.bayram; g += G) {
        const ilk = r29(d) && g === gBas;
        const acik = [ilk ? "Bu sene Ramazan 29 gün olduğu için hatmi tamamlamak üzere okumaya Ramazan'dan bir gün önce başlıyoruz." : '', not(n)].filter(Boolean).join(' ');
        ek('b', g, g + G, `${n}. CÜZ ${GUN[new Date(g).getUTCDay()]}`, acik);
        n = sonraki(n);
      }
      ek('c', d.bayram, d.bitis + G, 'Bayramınız mübarek olsun. Hatimimize Ramazan bayramından sonraki ilk cuma günü devam edeceğiz.');
    } else { // Kurban: bayramdan sonraki Cuma'ya kadar cüz yok
      // Bayram günleri (4 gün) içinde Cuma varsa bayramdan önceki Cuma cüz okunur,
      // yoksa okunmaz ve bayrama kadar mesaj yazılır. Bayramdan sonraki Cuma devam edilir.
      const bayramdaCuma = [0, 1, 2, 3].some(i => new Date(d.bas + i * G).getUTCDay() === 5);
      if (d.bas > imlec) {
        if (bayramdaCuma) {
          ek('a', imlec, d.bas, `${n}. CÜZ`, not(n));
          n = sonraki(n);
        } else {
          ek('c', imlec, d.bas, 'Bu hafta bayram nedeniyle cüz okunmayacak, bayramdan sonraki cuma devam edilecek.');
        }
      }
      ek('c', d.bas, d.bitis + G, "Bayramınız mübarek olsun. Hatimimize Kurban Bayramı'ndan sonraki ilk cuma günü devam edeceğiz.");
    }
    imlec = d.bitis + G; // bayramdan sonraki ilk Cuma
    while (new Date(imlec).getUTCDay() !== 5) imlec += G;
    if (d.tur === 'R') ek('d', imlec, imlec + G, 'Yeni hatim dönemimiz bugün başlıyor.');
  }
  return out;
}

// Kandil vb. günler: ayrı, tek günlük etkinlikler
function dini_(gunler) {
  return gunler.map(g => ({ tur: 'e' + g.kod, bas: g.bas, bit: g.bas + G, baslik: AD[g.kod], dini: true }));
}

// ---- Takvimleri bulma ----
const adNorm_ = s => String(s || '').replace(/[\u2018\u2019]/g, "'").trim();
// "KUR'AN HATİMİ", "KUR'AN HATİMİ 5" ve eski "KUR'AN HATMİ" biçimindeki adlar bu koda aittir
const adEsles_ = s => {
  const a = adNorm_(s);
  return [AYAR.TAKVIM_AD, AYAR.ESKI_AD].map(adNorm_).some(b =>
    a === b || (a.indexOf(b + ' ') === 0 && /^\d{1,2}$/.test(a.slice(b.length + 1).trim())));
};

// Açıklamadan cüz numarası: "5. cüzden başlayanlar" -> 5; "cüz" kelimesi yoksa tek bir sayı varsa o
function cuzNo_(aciklama) {
  const s = String(aciklama || '');
  let m = s.match(/(\d{1,2})\s*\.?\s*c[üu]z/i);
  if (m) return Number(m[1]);
  const hepsi = s.match(/\b\d{1,2}\b/g);
  return hepsi && hepsi.length === 1 ? Number(hepsi[0]) : null;
}

// Döner: { harita: {k: id}, sahipsiz: [...] }. kaydet=true ve sahipsiz yoksa kimlikleri kaydeder.
function eslestir_(P, kaydet) {
  const sahip = CalendarApp.getAllOwnedCalendars();
  const sahipId = new Set(sahip.map(c => c.getId()));
  const tum = sahip.filter(c => adEsles_(c.getName()));
  const harita = {}, kayitli = new Set(), yeni = {}, sahipsiz = [], eski = [];
  for (let k = AYAR.ILK_CUZ; k <= AYAR.SON_CUZ; k++) {
    const id = P.getProperty('cal' + k);
    if (!id) continue;
    if (sahipId.has(id)) { harita[k] = id; kayitli.add(id); }
    else { // kayıtlı takvim artık bu hesapta yok (silinmiş ya da başka hesaptan kalmış)
      eski.push(k + '. cüz (' + id.slice(0, 10) + '...)');
      if (kaydet) P.deleteProperty('cal' + k);
    }
  }
  tum.forEach(c => {
    const id = c.getId();
    if (kayitli.has(id)) return;
    const n = cuzNo_(c.getDescription());
    if (n >= 1 && n <= 30 && (n < AYAR.ILK_CUZ || n > AYAR.SON_CUZ)) return; // aralık dışı: yok say
    if (n && !harita[n] && !yeni[n]) yeni[n] = id;
    else sahipsiz.push({
      id, ad: c.getName(), aciklama: String(c.getDescription() || '').slice(0, 60), no: n,
      neden: n ? 'aynı numara (' + n + ') başka bir takvimde de var: ' + (harita[n] || yeni[n]).slice(0, 12) + '...'
               : 'açıklamada cüz numarası bulunamadı'
    });
  });
  // Eşleşenler her durumda haritada görünür; kimlikler sadece sorun yoksa kaydedilir
  Object.keys(yeni).forEach(n => { harita[n] = yeni[n]; if (kaydet && !sahipsiz.length) P.setProperty('cal' + n, yeni[n]); });
  return { harita, sahipsiz, yeni, eski };
}

function takvim_(k, P) {
  const id = P.getProperty('cal' + k);
  if (id) return id;
  const c = CalendarApp.createCalendar(AYAR.TAKVIM_AD + ' ' + k, { timeZone: TZ, summary: k + '. cüzden başlayanlar' });
  Utilities.sleep(2000);
  P.setProperty('cal' + k, c.getId());
  return c.getId();
}

// ---- Takvim ve etkinlik yazma ----
// Etkinlikler Takvim REST servisiyle yazılır (sabit kimlik ve "müsait"
// işareti için); ek servis gerekmez.
function api_(yontem, yol, govde, sorgu) {
  const url = 'https://www.googleapis.com/calendar/v3' + yol + (sorgu ? '?' + sorgu : '');
  const s = { method: yontem, muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() } };
  if (govde) { s.contentType = 'application/json'; s.payload = JSON.stringify(govde); }
  let son = '';
  for (let i = 0; i < 5; i++) {
    let r;
    try { r = UrlFetchApp.fetch(url, s); } catch (x) { son = String(x && x.message || x); Utilities.sleep(1000 * 2 ** i); continue; }
    const kod = r.getResponseCode(), m = r.getContentText();
    const sinir = kod === 403 && /rateLimitExceeded|userRateLimitExceeded|quotaExceeded|dailyLimitExceeded|calendarUsageLimitsExceeded/i.test(m);
    if (kod === 429 || kod >= 500 || sinir) { son = kod + ' ' + m.slice(0, 200); Utilities.sleep(1000 * 2 ** i); continue; }
    return { kod, metin: m };
  }
  throw new Error('Takvim servisi yanıt vermedi (kota/oran sınırı). Son yanıt: ' + son);
}

// Silinmiş kayıtlar dahil tüm etkinlikler: Map(id -> {iptal, bas, bit})
function mevcutlar_(calId) {
  const harita = new Map();
  const tarih = x => (x ? (x.date || (x.dateTime || '').slice(0, 10)) : '');
  let tok = '';
  do {
    let r;
    for (let i = 0; i < 4; i++) { // yeni açılan takvim birkaç saniye geç hazır olabilir
      r = api_('get', '/calendars/' + encodeURIComponent(calId) + '/events', null,
        'showDeleted=true&maxResults=2500&fields=nextPageToken,items(id,status,start,end,summary,description)' +
        (tok ? '&pageToken=' + encodeURIComponent(tok) : ''));
      if (r.kod !== 404) break;
      Utilities.sleep(2000);
    }
    if (r.kod === 403 && /accessNotConfigured|has not been used|is disabled/i.test(r.metin)) {
      const e = new Error("Google Calendar API bu projede kapalı. Apps Script'te soldan Hizmetler (+) > Google Calendar API > Ekle yapın, sonra tekrar çalıştırın.\n" + r.metin.slice(0, 300));
      e.kalici = true; throw e;
    }
    if (r.kod !== 200) throw new Error('Takvim okunamadı (' + calId.slice(0, 12) + '...): ' + r.kod + ' ' + r.metin.slice(0, 200));
    const j = JSON.parse(r.metin);
    (j.items || []).forEach(e => harita.set(e.id, { iptal: e.status === 'cancelled', bas: tarih(e.start), bit: tarih(e.end), ad: e.summary || '', acik: e.description || '' }));
    tok = j.nextPageToken || '';
  } while (tok);
  return harita;
}

const kimlik_ = e => AYAR.ID_ONEKI + iso_(e.bas).replace(/-/g, '') + e.tur; // sabit ID = mükerrer kaydı engeller

function kaynak_(e) {
  return {
    id: kimlik_(e),
    summary: e.baslik,
    description: e.aciklama || undefined,
    start: { date: iso_(e.bas) },
    end: { date: iso_(e.bit) },
    transparency: 'transparent',
    reminders: { useDefault: false, overrides: [] } // hiçbir etkinlikte alarm/hatırlatma yok
  };
}

// Var olan etkinliğin başlığı/açıklaması/tarihi programdan farklı mı? (elle silinenlere dokunulmaz)
function farkli_(m, e) {
  return !!m && !m.iptal && m.bas !== '' && (m.ad !== e.baslik || m.acik !== (e.aciklama || '') || m.bas !== iso_(e.bas) || m.bit !== iso_(e.bit));
}
// Program değişince (ör. Ramazan 29 gün kuralı) aynı kimlikli etkinliği düzeltir. Düzelttiyse true döner
function duzelt_(calId, mev, e) {
  const k = kaynak_(e), m = mev.get(k.id);
  if (!farkli_(m, e)) return false;
  const r = api_('patch', '/calendars/' + encodeURIComponent(calId) + '/events/' + encodeURIComponent(k.id), {
    summary: k.summary, description: e.aciklama || '', start: k.start, end: k.end
  });
  if (r.kod !== 200) throw new Error('Etkinlik düzeltilemedi: ' + r.kod + ' ' + r.metin.slice(0, 200));
  mev.set(k.id, { iptal: false, bas: iso_(e.bas), bit: iso_(e.bit), ad: e.baslik, acik: e.aciklama || '' });
  return true;
}

// Yazdıysa true döner
function ekle_(P, calId, mev, e) {
  const k = kaynak_(e);
  if (mev.has(k.id)) return false;
  const yol = '/calendars/' + encodeURIComponent(calId) + '/events';
  let r = api_('post', yol, k);
  if (r.kod === 409) { mev.set(k.id, { iptal: false, bas: '', bit: '', ad: '', acik: '' }); return false; } // zaten var
  if (r.kod !== 200) throw new Error('Etkinlik yazılamadı: ' + r.kod + ' ' + r.metin.slice(0, 200));
  mev.set(k.id, { iptal: false, bas: iso_(e.bas), bit: iso_(e.bit), ad: e.baslik, acik: e.aciklama || '' });
  return true;
}

// Silinecek etkinlikler: (1) bu kodun yazdığı ama artık gerekmeyenler (tarihi değişenler),
// (2) yenile modunda: bu kodun yazmadığı eski etkinliklerin hepsi.
function silinecekler_(mev, gerekli, temizle, bugun, ufuk) {
  const bug = iso_(bugun), uf = iso_(ufuk), out = [];
  mev.forEach((m, id) => {
    if (m.iptal || gerekli.has(id)) return;
    if (id.indexOf(AYAR.ID_ONEKI) !== 0) { if (temizle) out.push(id); return; }
    if (m.bas && m.bas <= uf && m.bit > bug) out.push(id);
  });
  return out;
}

// ---- E-posta ----
function mail_(P, konu, metin) {
  Logger.log(konu + '\n' + metin);
  if (P.getProperty('sonMail') === konu + metin) return; // aynı e-postayı tekrar gönderme
  P.setProperty('sonMail', konu + metin);
  try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), konu, metin); } catch (x) {}
}

function bitir_(P, ozet) {
  const s = [];
  if (ozet.e || ozet.s || ozet.d) s.push(ozet.e + ' etkinlik eklendi, ' + (ozet.d || 0) + ' etkinlik düzeltildi, ' + ozet.s + ' etkinlik silindi.');
  ozet.n.forEach(x => s.push('Tarih güncellendi: ' + x));
  ozet.u.forEach(x => s.push('Uyarı: ' + x));
  if (ozet.t.length) {
    s.push('Kesin tarihi henüz bulunamadığı için tahminle yazılan günler: ' + uniq_(ozet.t).join('; ') +
      '. Kesin tarih bulununca bir sonraki haftalık çalışmada kendiliğinden düzeltilir.');
  }
  P.deleteProperty('ozet');
  Logger.log('Tamamlandı. ' + (s.length ? s.join(' ') : 'Değişiklik yok.'));
  if (s.length) mail_(P, 'Hatim Takvimi bilgilendirme', s.join('\n'));
}

// ---- Ana akış ----
function bugunHedef_() {
  const bugun = ms_(Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd'));
  const u = new Date(bugun); u.setUTCMonth(u.getUTCMonth() + AYAR.AY_ILERI);
  return { bugun, hedef: u.getTime() };
}

function calistir_(temizle) {
  const kilit = LockService.getScriptLock();
  if (!kilit.tryLock(5000)) { Logger.log('Başka bir çalışma sürüyor, bu çalışma atlandı.'); return; }
  const t0 = Date.now(), P = PropertiesService.getScriptProperties();
  let k = Number(P.getProperty('devamK') || AYAR.ILK_CUZ);
  const ozet = Object.assign({ e: 0, s: 0, n: [], u: [], t: [] }, JSON.parse(P.getProperty('ozet') || '{}'));
  const kaydet = () => { ozet.u = uniq_(ozet.u.concat(uyarilar)); P.setProperty('ozet', JSON.stringify(ozet)); };
  uyarilar = []; aladhanAcik = true;
  devam_(8); // güvenlik: çalışma ansızın kesilirse 8 dk sonra kaldığı yerden devam eder
  try {
    const { bugun, hedef } = bugunHedef_();
    const { liste: DON, gunler, tahminler } = donemler_(P, hedef, bugun, ozet.n);
    const dini = dini_(gunler);
    ozet.t = tahminler;
    const es = eslestir_(P, true);
    if (es.sahipsiz.length) {
      const e = new Error('Şu takvimlerin açıklamasında cüz numarası bulunamadı veya aynı numara iki takvimde var, hiçbir şey yazılmadı/silinmedi:\n' +
        es.sahipsiz.map(x => '- ' + x.ad + ' | kimlik: ' + x.id + ' | açıklama: "' + x.aciklama + '" | neden: ' + x.neden).join('\n'));
      e.kalici = true; throw e;
    }
    if (es.eski.length) uyarilar.push('Kayıtlı takvim bulunamadı, açıklamadan yeniden eşleştirildi veya yeni açıldı: ' + es.eski.join(', '));
    const doldu = () => Date.now() - t0 > AYAR.SURE_MS;

    for (; k <= AYAR.SON_CUZ; k++) {
      P.setProperty('devamK', String(k));
      const liste = program_(k, hedef, DON).concat(dini)
        .filter(e => e.bas <= hedef && !(AYAR.GECMISI_ATLA && e.bit <= bugun));
      const cal = takvim_(k, P), mev = mevcutlar_(cal);
      // 1) önce yaz
      for (const e of liste) {
        if (doldu()) { kaydet(); P.setProperty('devamK', String(k)); return devam_(1); }
        if (ekle_(P, cal, mev, e)) ozet.e++;
        else if (duzelt_(cal, mev, e)) ozet.d = (ozet.d || 0) + 1;
      }
      // 2) sonra sil
      const gerekli = new Set(liste.map(kimlik_));
      for (const id of silinecekler_(mev, gerekli, temizle, bugun, hedef)) {
        if (doldu()) { kaydet(); P.setProperty('devamK', String(k)); return devam_(1); }
        const r = api_('delete', '/calendars/' + encodeURIComponent(cal) + '/events/' + encodeURIComponent(id));
        if (r.kod === 200 || r.kod === 204) ozet.s++;
        else if (r.kod !== 410 && r.kod !== 404) throw new Error('Etkinlik silinemedi: ' + r.kod + ' ' + r.metin.slice(0, 200));
      }
    }
    kaydet();
    sil_('devamEt');
    P.deleteProperty('devamK'); P.deleteProperty('mod'); P.setProperty('hata', '0');
    const son = JSON.parse(P.getProperty('ozet'));
    bitir_(P, son);
  } catch (err) {
    const say = err.kalici ? AYAR.EN_FAZLA_DENEME : Number(P.getProperty('hata') || 0) + 1;
    P.setProperty('hata', String(say));
    P.setProperty('devamK', String(k));
    if (say >= AYAR.EN_FAZLA_DENEME) {
      sil_('devamEt'); P.setProperty('hata', '0');
      mail_(P, 'Hatim Takvimi HATA', 'Güncelleme durduruldu' + (err.kalici ? '.' : ' (' + say + ' deneme).') + '\n\n' + err.message +
        '\n\nSorun giderilince ' + (P.getProperty('mod') === 'yenile' ? 'yenile' : 'guncelle') + ' fonksiyonunu elle çalıştırın.');
    } else {
      devam_(30);
    }
    throw err;
  } finally {
    kilit.releaseLock();
  }
}

function guncelle() { // haftalık tetikleyici ve elle çalıştırma
  const P = PropertiesService.getScriptProperties();
  sil_('devamEt'); P.deleteProperty('devamK'); P.deleteProperty('mod'); P.setProperty('hata', '0');
  calistir_(false);
}

function yenile() { // bir kez: yeni etkinlikleri yazar, eski etkinlikleri siler
  const P = PropertiesService.getScriptProperties();
  sil_('devamEt'); P.deleteProperty('devamK'); P.setProperty('hata', '0');
  P.setProperty('mod', 'yenile');
  tetikleyici_();
  calistir_(true);
}

function devamEt() {
  sil_('devamEt');
  calistir_(PropertiesService.getScriptProperties().getProperty('mod') === 'yenile');
}

// ---- Deneme: hiçbir şeyi değiştirmez, sadece günlüğe yazar ----
function deneme() {
  const P = PropertiesService.getScriptProperties();
  aladhanAcik = true;
  const { bugun, hedef } = bugunHedef_();
  const notlar = [];
  const { liste: DON, gunler, tahminler } = donemler_(P, hedef, bugun, notlar);
  const dini = dini_(gunler);
  const es = eslestir_(P, false);
  const satir = [];
  satir.push('Tahminle yazılacak günler: ' + (tahminler.length ? uniq_(tahminler).join('; ') : 'yok'));
  if (notlar.length) satir.push('Tarih değişiklikleri: ' + notlar.join('; '));
  if (es.eski.length) satir.push('Kayıtlı ama bulunamayan (silinmiş) takvimler, yeniden eşleştirilecek: ' + es.eski.join(', '));
  if (es.sahipsiz.length) {
    satir.push('SORUN - eşleşmeyen takvimler (bunlar çözülmeden hiçbir şey yazılmaz):');
    es.sahipsiz.forEach(x => satir.push('  ' + x.ad + ' | ' + x.id + ' | açıklama: "' + x.aciklama + '" | neden: ' + x.neden));
  }
  let yaz = 0, sil1 = 0, sil2 = 0, duz = 0;
  for (let k = AYAR.ILK_CUZ; k <= AYAR.SON_CUZ; k++) {
    const liste = program_(k, hedef, DON).concat(dini)
      .filter(e => e.bas <= hedef && !(AYAR.GECMISI_ATLA && e.bit <= bugun));
    const id = es.harita[k];
    if (!id) { satir.push(k + '. cüz: takvim YOK, yeni açılacak; ' + liste.length + ' etkinlik yazılacak'); yaz += liste.length; continue; }
    let mev;
    try { mev = mevcutlar_(id); } catch (x) { satir.push(k + '. cüz: HATA, takvim okunamadı (' + id + '): ' + String(x.message).split('\n')[0]); continue; }
    const gerekli = new Set(liste.map(kimlik_));
    const y = liste.filter(e => !mev.has(kimlik_(e))).length;
    const dz = liste.filter(e => farkli_(mev.get(kimlik_(e)), e)).length;
    duz += dz;
    const s1 = silinecekler_(mev, gerekli, false, bugun, hedef).length;
    const s2 = silinecekler_(mev, gerekli, true, bugun, hedef).length;
    let say = 0; mev.forEach(m => { if (!m.iptal) say++; });
    satir.push(k + '. cüz: takvim bulundu (' + id.slice(0, 12) + '...), mevcut etkinlik ' + say + ', yazılacak ' + y + ', düzeltilecek ' + dz + ', silinecek: yenile ile ' + s2 + ', haftalık ' + s1);
    yaz += y; sil1 += s1; sil2 += s2;
  }
  satir.push('TOPLAM: yazılacak ' + yaz + ', düzeltilecek ' + duz + ', silinecek (yenile) ' + sil2 + ', silinecek (haftalık) ' + sil1);
  Logger.log(satir.join('\n'));
}

// ---- Takvimleri numaralı adlandırma (bir kez çalıştırılır) ----
function adlandir() {
  const P = PropertiesService.getScriptProperties();
  const es = eslestir_(P, true);
  if (es.sahipsiz.length) {
    throw new Error('Eşleşmeyen takvim var, adlandırma yapılmadı:\n' +
      es.sahipsiz.map(x => '- ' + x.ad + ' | ' + x.id + ' | neden: ' + x.neden).join('\n'));
  }
  const satir = [];
  for (let k = AYAR.ILK_CUZ; k <= AYAR.SON_CUZ; k++) {
    const id = es.harita[k], ad = AYAR.TAKVIM_AD + ' ' + k;
    const c = id ? CalendarApp.getCalendarById(id) : null;
    if (!c) { satir.push(k + '. cüz: takvim bulunamadı, atlandı'); continue; }
    if (adNorm_(c.getName()) === ad) { satir.push(k + '. cüz: zaten "' + ad + '"'); continue; }
    c.setName(ad);
    satir.push(k + '. cüz: "' + ad + '" olarak adlandırıldı');
  }
  Logger.log(satir.join('\n'));
}

// ---- Tetikleyiciler ----
function sil_(ad) {
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === ad)
    .forEach(t => ScriptApp.deleteTrigger(t));
}
function devam_(dk) {
  sil_('devamEt');
  ScriptApp.newTrigger('devamEt').timeBased().after(dk * 60000).create();
}
function tetikleyici_() { // haftalık: her Pazartesi 03:00
  sil_('guncelle');
  ScriptApp.newTrigger('guncelle').timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(3).create();
}

function kur() {
  tetikleyici_();
  guncelle();
}

function sifirla() {
  PropertiesService.getScriptProperties().deleteAllProperties();
  sil_('devamEt');
}
