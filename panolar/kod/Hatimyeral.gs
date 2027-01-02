/**
 * HATİMDEN YER AL – okuma uygulamasından herkese açık yer alma
 * (Dönerli Kur'an Hatmi, Üç Aylar Hatmi, Cevşen Hatmi, Hizbü'l-Kur'an Hatmi)
 *
 * Bu dosya Apps Script projesinde ayrı bir dosyadır (Hatimyeral). İstekler Mubarekhatim dosyasındaki
 * mubarekDoPost üzerinden buraya gelir (yerDurum / yerTeklif / yerAl). Panoların verileri, Hatimpsnolari
 * dosyasının kullandığı "Hatim Panoları Veri" klasöründeki dosyalardan okunur. Her kayıt okuma uygulamasındaki 🔔 Bildirimler'e düşer.
 * Kişi yer alınca o panoya yazılır, telefonu panonun rehberine eklenir ve okuma dizinine yazılır
 * (yerleri okuma uygulamasında hemen açılır).
 * Hatim bırak (yerlerim / yerBirak): kayıtlı okuyucu ⚙ Ayarlar → Hatim al, bırak'tan kendi yerini bırakır; kayıt panodan
 * silinir, Kur'an ve Cevşen'de boşluk sağdaki hatimlerden/gruplardan kaydırılarak doldurulur, size bildirim gider.
 * Ortak okumalar (ortakListe / ortakAl / ortakSay / ortakYonet): Sekine, Salât-ı Tefriciye ve Tahmidiye için panodan açılan ortak sayaçlar.
 * Bilgi ekranı (talepListe / talepIsle / talepGiris): yer alma, bırakma, yeni kayıt, ortak okuma (talepler.json), uygulamaya girenler
 *   (okuma-giris.json) ve Okudum işaretleri (okuma-kayit.json) giriş sayfasındaki Hareketler kutusunda birlikte görünür.
 * Ön alım (ortakAl): Tahmidiye'de herkes bir defa okur, Tefriciye'de herkes istediği kadar adet alır; alınan toplam hedefi geçemez.
 */
const HatimYerAl = (function () {
  // ===================== Kur'an düzeni (Üç Aylar panosuyla aynı tablolar) =====================
  const SN="Fâtiha,Bakara,Âl-i İmrân,Nisâ,Mâide,En'âm,A'râf,Enfâl,Tevbe,Yûnus,Hûd,Yûsuf,Ra'd,İbrâhim,Hicr,Nahl,İsrâ,Kehf,Meryem,Tâhâ,Enbiyâ,Hac,Mü'minûn,Nûr,Furkân,Şuarâ,Neml,Kasas,Ankebût,Rûm,Lokmân,Secde,Ahzâb,Sebe',Fâtır,Yâsîn,Sâffât,Sâd,Zümer,Mü'min,Fussilet,Şûrâ,Zuhruf,Duhân,Câsiye,Ahkâf,Muhammed,Fetih,Hucurât,Kâf,Zâriyât,Tûr,Necm,Kamer,Rahmân,Vâkıa,Hadîd,Mücâdele,Haşr,Mümtehine,Saf,Cum'a,Münâfikûn,Teğâbün,Talâk,Tahrîm,Mülk,Kalem,Hâkka,Meâric,Nûh,Cin,Müzzemmil,Müddessir,Kıyâme,İnsan,Mürselât,Nebe',Nâziât,Abese,Tekvîr,İnfitâr,Mutaffifîn,İnşikâk,Bürûc,Târık,A'lâ,Gâşiye,Fecr,Beled,Şems,Leyl,Duhâ,İnşirâh,Tîn,Alak,Kadr,Beyyine,Zilzâl,Âdiyât,Kâria,Tekâsür,Asr,Hümeze,Fîl,Kureyş,Mâûn,Kevser,Kâfirûn,Nasr,Tebbet,İhlâs,Felak,Nâs".split(",");
  const AC=[7,286,200,176,120,165,206,75,129,109,123,111,43,52,99,128,111,110,98,135,112,78,118,64,77,227,93,88,69,60,34,30,73,54,45,83,182,88,75,85,54,53,89,59,37,35,38,29,18,45,60,49,62,55,78,96,29,22,24,13,14,11,11,18,12,12,30,52,52,44,28,28,20,56,40,31,50,40,46,42,29,19,36,25,22,17,19,26,30,20,15,21,11,8,8,19,5,8,8,11,11,8,3,9,5,4,7,3,6,3,5,4,5,6];
  const PS=[0,7,12,23,31,36,44,55,64,68,76,83,90,95,100,108,112,119,126,133,141,148,152,160,170,176,183,188,193,197,203,209,217,222,226,231,237,240,244,252,255,259,263,266,271,276,281,288,289,293,302,308,315,322,330,338,345,354,363,370,376,384,393,401,408,414,425,433,441,446,450,458,466,473,479,487,493,499,504,507,512,516,519,526,530,537,544,552,558,567,572,579,584,587,594,598,606,614,620,627,633,640,647,655,663,668,671,674,678,682,686,692,700,705,710,714,719,726,733,739,745,751,758,764,772,777,782,789,797,807,816,824,833,841,848,857,862,870,879,883,890,899,907,913,920,926,931,935,940,946,954,965,976,984,991,997,1005,1011,1021,1027,1035,1041,1049,1058,1074,1084,1091,1097,1103,1109,1113,1117,1124,1132,1141,1149,1160,1168,1176,1185,1193,1200,1205,1212,1221,1229,1235,1241,1248,1255,1261,1266,1271,1275,1282,1289,1296,1303,1307,1314,1321,1328,1334,1341,1346,1352,1357,1364,1370,1378,1384,1389,1397,1406,1417,1425,1434,1442,1452,1461,1470,1478,1485,1492,1501,1510,1518,1526,1535,1544,1554,1561,1570,1581,1590,1600,1610,1618,1626,1633,1639,1648,1659,1665,1674,1682,1691,1699,1707,1712,1720,1725,1735,1741,1749,1755,1760,1768,1774,1783,1792,1802,1817,1833,1853,1872,1892,1907,1915,1927,1935,1943,1955,1965,1973,1980,1988,1994,2003,2011,2019,2029,2036,2046,2056,2067,2078,2087,2095,2104,2115,2125,2133,2144,2155,2160,2167,2174,2185,2193,2201,2214,2223,2237,2250,2261,2275,2288,2301,2314,2326,2345,2360,2385,2399,2412,2424,2435,2446,2461,2473,2483,2493,2507,2518,2527,2540,2555,2564,2573,2584,2595,2600,2610,2618,2625,2633,2641,2650,2659,2667,2673,2690,2700,2715,2732,2747,2762,2777,2791,2801,2811,2818,2822,2827,2834,2844,2849,2852,2857,2866,2875,2887,2898,2910,2922,2932,2951,2971,2992,3015,3043,3068,3091,3115,3138,3159,3172,3181,3194,3203,3214,3222,3235,3247,3257,3265,3273,3280,3287,3295,3302,3311,3322,3329,3336,3346,3354,3363,3370,3378,3385,3392,3403,3414,3424,3433,3441,3450,3459,3469,3480,3488,3497,3503,3514,3523,3533,3539,3548,3555,3563,3568,3576,3583,3587,3595,3606,3613,3620,3628,3637,3645,3654,3663,3671,3678,3690,3698,3704,3717,3732,3745,3759,3775,3788,3812,3839,3864,3890,3914,3941,3970,3986,3996,4012,4031,4053,4063,4068,4079,4089,4098,4105,4114,4125,4132,4140,4149,4158,4166,4173,4182,4191,4199,4210,4218,4229,4238,4247,4256,4264,4272,4282,4287,4294,4303,4316,4323,4335,4347,4358,4372,4385,4398,4414,4432,4453,4473,4486,4495,4505,4515,4524,4530,4538,4545,4556,4564,4574,4583,4592,4598,4606,4611,4616,4623,4630,4645,4665,4681,4705,4726,4749,4766,4784,4810,4828,4852,4873,4895,4917,4941,4968,4995,5029,5055,5078,5086,5093,5099,5104,5110,5115,5125,5129,5135,5142,5150,5155,5161,5168,5177,5185,5192,5199,5208,5217,5222,5229,5236,5241,5253,5267,5286,5313,5331,5357,5385,5414,5429,5447,5460,5475,5494,5512,5542,5570,5596,5616,5641,5672,5702,5727,5758,5800,5829,5854,5882,5909,5931,5963,5993,6016,6043,6072,6098,6125,6137,6155,6176,6193,6207,6221,6236];
  const SURE = SN;
  const OFF = [0]; AC.forEach(n => OFF.push(OFF[OFF.length - 1] + n));
  const gi = (s, a) => OFF[s - 1] + a - 1;
  const surahAt = i => { let lo = 1, hi = 114; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (OFF[m - 1] <= i) lo = m; else hi = m - 1; } return lo; };
  const mpage = i => { let lo = 1, hi = 604; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (PS[m - 1] <= i) lo = m; else hi = m - 1; } return lo; };
  const JS = [[1,1],[2,142],[2,253],[3,92],[4,24],[4,148],[5,83],[6,111],[7,88],[8,41],[9,94],[11,6],[12,53],[15,1],[17,1],[18,75],[21,1],[23,1],[25,21],[27,56],[29,46],[33,31],[36,28],[39,32],[41,47],[45,33],[51,31],[58,1],[67,1],[78,1]];
  const J = JS.map((x, i) => { const a = gi(x[0], x[1]), b = i < 29 ? gi(JS[i + 1][0], JS[i + 1][1]) - 1 : 6235, p1 = 20 * i + 1, p2 = i < 29 ? 20 * i + 20 : 604; return { n: i + 1, a: a, b: b, p1: p1, p2: p2, pages: p2 - p1 + 1 }; });
  const JP = J.map(j => j.p1);
  const DS = new Array(606); DS[0] = 0; DS[605] = 6236;
  J.forEach(j => {
    let st = []; for (let p = mpage(j.a); p <= mpage(j.b); p++) st.push(Math.max(PS[p - 1], j.a));
    if (j.n == 1) st = st.slice(1);
    else if (j.n == 25) st = st.slice(0, 20);
    else if (j.n == 30) st = [5672,5702,5726,5758,5791,5820,5848,5874,5897,5920,5948,5978,6007,6030,6058,6082,6103,6125,6138,6157,6176,6193,6207,6221];
    st.forEach((v, k) => { DS[j.p1 + k] = v; });
  });
  const pageOf = i => { let lo = 0, hi = 604; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (DS[m] <= i) lo = m; else hi = m - 1; } return lo; };
  const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
  function recSpan(r) {
    if (r.tur == 'cuz') return [J[r.cuz - 1].a, J[r.cuz - 1].b];
    if (r.tur == 'sayfa') { const p = JP[r.cuz - 1]; return [DS[p + r.bas - 1], DS[p + r.son] - 1]; }
    return [gi(r.sure, r.bas != null ? r.bas : 1), gi(r.sure, r.son != null ? r.son : AC[r.sure - 1])];
  }
  function merge(iv) { iv = iv.slice().sort((x, y) => x[0] - y[0]); const o = []; iv.forEach(v => { const l = o[o.length - 1]; if (l && v[0] <= l[1] + 1) l[1] = Math.max(l[1], v[1]); else o.push([v[0], v[1]]); }); return o; }
  const kesisir = (iv, a, b) => iv.some(v => v[0] <= b && v[1] >= a);
  /* Ayet aralığını kayıtlara çevirir: tam cüz → cüz, tam sayfalar → sayfa, gerisi sure/ayet (panodaki ivRecs) */
  function ivRecs(a, b, kisi) {
    const out = [];
    J.forEach(j => {
      const x = Math.max(a, j.a), y = Math.min(b, j.b); if (x > y) return;
      if (x == j.a && y == j.b) { out.push({ tur: 'cuz', cuz: j.n, kisi: kisi }); return; }
      const p1 = pageOf(x), p2 = pageOf(y);
      if (p1 >= 1 && p1 >= j.p1 && p2 <= j.p2 && x == DS[p1] && y + 1 == DS[p2 + 1]) { out.push({ tur: 'sayfa', cuz: j.n, bas: p1 - j.p1 + 1, son: p2 - j.p1 + 1, kisi: kisi }); return; }
      let i = x;
      while (i <= y) { const s = surahAt(i), e = Math.min(y, OFF[s] - 1); const r = { tur: 'sure', sure: s, kisi: kisi }; const ba = i - OFF[s - 1] + 1, so = e - OFF[s - 1] + 1; if (ba > 1 || so < AC[s - 1]) { r.bas = ba; r.son = so; } out.push(r); i = e + 1; }
    });
    return out;
  }
  /* Bir ayet aralığının mushaf sayfası cinsinden uzunluğu (kesirli) */
  function sayfaBoyu(a, b) {
    let t = 0;
    for (let p = pageOf(a); p <= pageOf(b); p++) { const x = Math.max(a, DS[p]), y = Math.min(b, DS[p + 1] - 1); if (x <= y) t += (y - x + 1) / (DS[p + 1] - DS[p]); }
    return t;
  }
  const sh = n => { const r = Math.round(n * 10) / 10; return String(r).replace('.', ','); };
  const sayfaYaz = (a, b) => { const p1 = pageOf(a), p2 = pageOf(b); return p2 == 0 ? 'Fâtiha sayfası' : p1 == p2 ? 's. ' + p1 : 's. ' + (p1 || 'Fâtiha') + '–' + p2; };
  function etiket(r) {
    const sp = recSpan(r);
    if (r.tur == 'cuz') return r.cuz + '. cüzün tamamı (s. ' + J[r.cuz - 1].p1 + '–' + J[r.cuz - 1].p2 + ')';
    if (r.tur == 'sayfa') { const x = JP[r.cuz - 1]; return r.cuz + '. cüz, ' + (r.bas == r.son ? 's. ' + (x + r.bas - 1) : 's. ' + (x + r.bas - 1) + '–' + (x + r.son - 1)) + ' (' + (r.son - r.bas + 1) + ' sayfa)'; }
    return SURE[r.sure - 1] + (r.bas ? ' ' + r.bas + '–' + r.son + '. ayetler' : ' suresi') + ' (' + sayfaYaz(sp[0], sp[1]) + ')';
  }

  // ===================== Yardımcılar =====================
  var HS_DEGIL = /^(hanım|hanımı|hanımım|hanımefendi|eş|eşi|eşim|kız|kızı|kızım|kızları|oğul|oğlu|oğlum|oğulları|çocuk|çocuğu|çocukları|anne|annesi|annem|baba|babası|babam|ana|anası|kayınpeder|kayınpederi|kayınpederim|kayınvalide|kayınvalidesi|kayınvalidem|kayınço|kayınçosu|kardeş|kardeşi|kardeşim|kızkardeş|kızkardeşi|abi|abisi|ağabey|ağabeyi|abla|ablası|gelin|gelini|damat|damadı|torun|torunu|dede|dedesi|nine|ninesi|babaanne|babaannesi|anneanne|anneannesi|amca|amcası|dayı|dayısı|teyze|teyzesi|hala|halası|yeğen|yeğeni|enişte|eniştesi|yenge|yengesi|bacanak|bacanağı|baldız|baldızı|görümce|görümcesi|elti|eltisi|hoca|hocası|hocam|bey|hacı|aile|ailesi|büyük|küçük|ortanca|ve|ile|ikinci|üçüncü|birinci)$/;
  const hsLow = s => String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  const hsTemiz = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim().replace(/\s*\(\d{1,2}\)$/, '').replace(/\s+\d{1,2}$/, '').trim();
  function hsParca(n) { const s = hsTemiz(n), m = s.match(/^(.+?)\s*\(([^()]+)\)$/); if (!m) return { tam: s, dis: s, ic: '' }; return { tam: s, dis: hsTemiz(m[1]), ic: hsTemiz(m[2]) }; }
  function hsIsimMi(ic) { const s = String(ic == null ? '' : ic).toLocaleLowerCase('tr').trim(); if (!s || /\d/.test(s)) return false; const t = s.split(/[^a-zçğıöşüâîû]+/).filter(Boolean); return t.length > 0 && !t.every(w => HS_DEGIL.test(w)); }
  const okuyucu = n => { const p = hsParca(n); return p.ic && hsIsimMi(p.ic) ? p.ic : p.tam; };
  const araci = n => { const p = hsParca(n); return p.ic && hsIsimMi(p.ic) ? p.dis : ''; };
  /* İsim: fazla boşluk/işaret temizlenir, kelime başları büyük harf olur (Türkçe) */
  function adTemiz(s) {
    s = String(s == null ? '' : s).replace(/[<>{}\[\]|#~"]/g, '').replace(/\s+/g, ' ').trim().slice(0, 50);
    return s.split(' ').map(w => w ? w.charAt(0).toLocaleUpperCase('tr') + w.slice(1) : w).join(' ');
  }
  /* Telefon: nasıl yazılırsa yazılsın son 10 hane; 5 ile başlamalı */
  function telHane(s) {
    let d = String(s || '').replace(/\D/g, '');
    if (d.indexOf('0090') === 0) d = d.slice(4); else if (d.indexOf('90') === 0 && d.length >= 12) d = d.slice(2);
    if (d.charAt(0) === '0') d = d.slice(1);
    return d;
  }
  const telYaz = d => '0' + d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6, 8) + ' ' + d.slice(8, 10);
  /* Panodaki kişiye özel link koduyla aynı kod (numara geri çözülemez) */
  function telKod(tel) {
    let d = String(tel || '').replace(/\D/g, ''); if (d.length < 10) return ''; d = d.slice(-10);
    const s = 'hp1:' + d; let h1 = 0xdeadbeef ^ 7, h2 = 0x41c6ce57 ^ 7;
    for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
  }
  const yeniId = () => 'k' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const bos = v => { v = String(v == null ? '' : v).trim(); return !v || v === 'Boş' || v.charAt(0) === '~'; };
  const PANO_AD = { kuran: "Dönerli Kur'an Hatmi", kuran30: "Aylık Kur'an Hatmi", kuranhf: "Haftalık Kur'an Hatmi", ucaylar: 'Üç Aylar Hatmi', cevsen: 'Cevşen Hatmi', hizbk: "Hizbü'l-Kur'an Hatmi" };

  // ===================== Kur'an (dönerli) =====================
  const kolAd = (d, c) => (d.basliklar || [])[c] || (c + 1) + '. Hatim';
  function sonrakiHatimAdi(d) { let m = 0; (d.hatimler || []).forEach((_, i) => { const x = /^\s*(\d+)\s*\.\s*Hatim\b/i.exec(kolAd(d, i)); if (x) m = Math.max(m, +x[1]); }); return (m + 1) + '. Hatim'; }
  /* İlk boş cüz: hatimler soldan sağa, her hatimde 1. cüzden 30. cüze; boş yoksa yeni hatimin 1. cüzü
     (30 Gün ve Haftalık Kur'an Hatmi sütunları dönerli hatimlere karışmaz) */
  function kuranIlk(d) {
    for (let c = 0; c < d.hatimler.length; c++) if (!ozMi(d, c) && !grupMi(d, c)) for (let r = 0; r < 30; r++) if (bos(d.hatimler[c][r])) return { c: c, r: r, baslik: kolAd(d, c), yeni: false };
    return { c: d.hatimler.length, r: 0, baslik: sonrakiHatimAdi(d), yeni: true };
  }
  /* Özel hedef: bazı kişilerin uygulamadan (kendisi ya da başkası için) aldığı Dönerli Kur'an yerleri belirli bir hatme yazılır.
     O hatim dolunca normal sıraya (ilk boş cüz) dönülür. */
  const HEDEF = [{ kim: /^ahmet\s+dedeo[gğ]?lu/, hatim: 10, sorumlu: 'Ahmet Dedeoluk', anahtar: '79e287263dfb9357304ddcde3256f29ce343f6055829833ad13f4e45dee32b3a' }];
  /* Grup hatimleri (ör. Ahmet Dedeoluk'un grubu): başkalarına ilk boş yer olarak verilmez, sıra kaydırmaya girmez.
     Sütun adı değiştirilmiş olabilir (ör. "Ahmet Dedeoluk"); önce sorumlunun adına, yoksa eski "N. Hatim" biçimine bakılır. */
  const grupNo_ = (d, c) => {
    const ad = String(kolAd(d, c) || '').trim();
    const byName = HEDEF.filter(h => h.sorumlu === ad)[0]; if (byName) return byName.hatim;
    const m = /^\s*(\d+)\s*\.\s*Hatim\b/i.exec(ad); return m && HEDEF.some(h => h.hatim === +m[1]) ? +m[1] : 0;
  };
  const grupMi = (d, c) => !!grupNo_(d, c);
  const kucuk_ = s => String(s == null ? '' : s).toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim();
  function hedefNo_(b) {
    const k = (b && b.kim) || {};
    const L = [b && b.ben, b && b.benA, k.hesap, k.kendi ? k.a : '', k.kendi ? k.ad : ''].map(kucuk_).filter(Boolean);
    for (const h of HEDEF) if (L.some(x => h.kim.test(x))) return h.hatim;
    return 0;
  }
  /* hedef hatim sütunu: varsa yeri; yoksa ve sıradaki yeni hatimse yeni açılır */
  function hedefKol_(d, no) {
    if (!no) return null; const re = new RegExp('^\\s*' + no + '\\s*\\.\\s*Hatim\\b', 'i');
    for (let c = 0; c < d.hatimler.length; c++) if (!ozMi(d, c) && re.test(kolAd(d, c))) return { c: c, yeni: false };
    return sonrakiHatimAdi(d) === no + '. Hatim' ? { c: d.hatimler.length, yeni: true } : null;
  }
  function kuranIlkB(d, no) {
    const h = hedefKol_(d, no);
    if (h && h.yeni) return { c: h.c, r: 0, baslik: no + '. Hatim', yeni: true };
    if (h) for (let r = 0; r < 30; r++) if (bos(d.hatimler[h.c][r])) return { c: h.c, r: r, baslik: kolAd(d, h.c), yeni: false };
    return kuranIlk(d);
  }
  const kuranEtiket = o => o.baslik + ', ' + (o.cz || o.r + 1) + '. cüz' + (o.yarim ? (o.yarim === 1 ? 'ün ilk yarısı' : 'ün ikinci yarısı') : '') + (o.yeni ? ' (yeni hatim)' : '');
  /* Kişinin bugün okuyacağı cüz: aynı satırdaki birinin okuma sorgusundan (c, t, k) bugüne ilerletilir */
  function kuranBugunCuz_(q) {
    const g = k => { const m = new RegExp('(?:^|&)' + k + '=([^&]*)').exec(q || ''); return m ? decodeURIComponent(m[1]) : ''; };
    let c = parseInt(g('c'), 10); if (!(c >= 1 && c <= 30)) return 0;
    const t = g('t').match(/^(\d{4})(\d{2})(\d{2})$/), K = g('k'); if (!t || !K) return c;
    const bg = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd').split('-'), bugun = Date.UTC(+bg[0], +bg[1] - 1, +bg[2]) / 864e5;
    let gun = Date.UTC(+t[1], +t[2] - 1, +t[3]) / 864e5;
    for (const x of K.split('.')) { const p = x.split('*'), a = +p[0], n = +(p[1] || 1); if (!(a > 0) || !(n > 0)) break; for (let z = 0; z < n; z++) { if (gun + a > bugun) return c; gun += a; c = c % 30 + 1; } }
    return c;
  }
  function kuranCz_(ic, d, o) { try { o.cz = kuranBugunCuz_(kuranQ_(dizinOku_(ic), d, o.r, 'x')) || 0; } catch (e) {} return o; }
  /* Her satırın (r) bugünkü cüzü; satırda kimse yoksa öteki satırların kaymasından bulunur */
  function kuranSatirCz_(ic, d) {
    let dz = {}; try { dz = dizinOku_(ic); } catch (e) {}
    const z = []; let kay = null;
    for (let r = 0; r < 30; r++) { let x = 0; try { x = kuranBugunCuz_(kuranQ_(dz, d, r, 'x')) || 0; } catch (e) {} z[r] = x; if (x && kay == null) kay = ((x - 1 - r) % 30 + 30) % 30; }
    for (let r = 0; r < 30; r++) if (!z[r]) z[r] = kay == null ? r + 1 : (r + kay) % 30 + 1;
    return z;
  }
  /* "İstediğim cüzü al": bugün N. cüzü okuyacak boş yer varsa o verilir; yoksa en yakın 3 boş cüz önerilir */
  function kuranIste_(ic, d, n, no) {
    const z = kuranSatirCz_(ic, d), r = z.indexOf(n);
    /* özel hedefli kişi: hedef hatim doluysa normal kurala geçilir */
    const h = hedefKol_(d, no);
    if (h && (h.yeni || d.hatimler[h.c].some(bos))) {
      const yapH = r2 => { const o = { c: h.c, r: r2, baslik: h.yeni ? no + '. Hatim' : kolAd(d, h.c), yeni: h.yeni, cz: z[r2] }; return Object.assign(o, { etiket: kuranEtiket(o) }); };
      if (r >= 0 && (h.yeni || bos(d.hatimler[h.c][r]))) return { teklif: yapH(r) };
      if (r < 0 && h.yeni) return { teklif: yapH(n - 1) };
      const L = []; for (let r2 = 0; r2 < 30; r2++) if (bos(d.hatimler[h.c][r2]) && L.indexOf(z[r2]) < 0) L.push(z[r2]);
      return { dolu: true, oneri: L.sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b).slice(0, 3).sort((a, b) => a - b) };
    }
    const bosC = r2 => { for (let c = 0; c < d.hatimler.length; c++) if (!ozMi(d, c) && !grupMi(d, c) && bos(d.hatimler[c][r2])) return c; return -1; };
    const yap = (c, r2, yeni) => { const o = { c: c, r: r2, baslik: yeni ? sonrakiHatimAdi(d) : kolAd(d, c), yeni: !!yeni, cz: z[r2] }; return Object.assign(o, { etiket: kuranEtiket(o) }); };
    if (kuranIlk(d).yeni) return { teklif: yap(d.hatimler.length, r >= 0 ? r : n - 1, true) };   /* bütün hatimler dolu: yeni hatim açılır */
    /* istenen cüz panodaki hatimlerin herhangi birinde boşsa o verilir (soldan ilk boş olan hatim) */
    const c = r >= 0 ? bosC(r) : -1; if (c >= 0) return { teklif: yap(c, r) };
    const L = []; for (let r2 = 0; r2 < 30; r2++) if (bosC(r2) >= 0 && L.indexOf(z[r2]) < 0) L.push(z[r2]);
    return { dolu: true, oneri: L.sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b).slice(0, 3).sort((a, b) => a - b) };
  }

  // ===================== 30 Gün Hatmi =====================
  /* Kur'an panosundaki "30 Gün Hatmi" sütunu: her ayın 1'inde bir sonraki cüze geçilir (Ramazan'da da).
     Aralık 2026'da n. sıradaki kişi n. cüzü okur (programdan önce okuyanlar Aralık'taki cüzleriyle girer); 1 Ocak'ta n+1'e geçer. */
  const AY_AD = "Aylık Kur'an Hatmi", AY_Y0 = 2026, AY_M0 = 12;
  function ayMi(d, c) { return /^\s*(30\s*g[üu]n|ayl[ıi]k)\b/i.test(kolAd(d, c)); }
  const ayKol = d => (d.hatimler || []).findIndex((_, c) => ayMi(d, c));
  const bugunStr_ = () => Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd');
  function ayIdx_(tg) { const a = String(tg).split('-').map(Number); return (((a[0] - AY_Y0) * 12 + a[1] - AY_M0) % 30 + 30) % 30; }
  function ayCuz_(r, tg) { return (r + ayIdx_(tg || bugunStr_())) % 30 + 1; }
  /* Sütun yoksa sona eklenir */
  function ayKolonu_(d) {
    let c = ayKol(d); if (c >= 0) return c;
    d.hatimler.push(Array(30).fill('Boş')); c = d.hatimler.length - 1;
    d.basliklar = d.hatimler.map((_, i) => kolAd(d, i)); d.basliklar[c] = AY_AD; return c;
  }
  /* Okuma uygulaması sorgusu (panodaki okuLinkAy ile aynı): c bugünkü cüz, k ayın 1'lerine kadar gün sayıları (5 yıl) */
  function ayQ_(r, ad, h) {
    const tg = bugunStr_(), a = tg.split('-').map(Number), g = [];
    let y = a[0], m = a[1], son = ayIdx_(tg), prev = Date.UTC(a[0], a[1] - 1, a[2]), n = 0;
    while (n < 60) {
      if (++m > 12) { m = 1; y++; }
      const t = Date.UTC(y, m - 1, 1), i = ayIdx_(y + '-' + m + '-1'); if (i === son) continue; son = i; n++;
      const dd = Math.round((t - prev) / 864e5); prev = t; const l = g[g.length - 1]; if (l && l[0] === dd) l[1]++; else g.push([dd, 1]);
    }
    return 'c=' + ayCuz_(r, tg) + '&t=' + tg.replace(/-/g, '') + '&k=' + g.map(x => x[1] > 1 ? x[0] + '*' + x[1] : '' + x[0]).join('.') + (h ? '&h=' + h : '') + '&ay=1&ta=' + (r + 1) + '&ad=' + encodeURIComponent(okuyucu(ad));
  }
  /* İlk boş yer: bu ay okunacak cüzü en küçük olan boş sıra (herkes 1. cüzden başlamış gibi düzenli dolsun) */
  function ayIlk(d) {
    const c = ayKol(d), tg = bugunStr_(), L = [];
    for (let r = 0; r < 30; r++) if (c < 0 || bos(d.hatimler[c][r])) L.push(r);
    if (!L.length) return null;
    L.sort((x, y) => ayCuz_(x, tg) - ayCuz_(y, tg));
    return { c: c, r: L[0], baslik: AY_AD, yeni: false, cz: ayCuz_(L[0], tg) };
  }
  /* "İstediğim cüzü al": bu ay N. cüzü okuyacak sıra boşsa verilir; değilse en yakın 3 boş cüz önerilir */
  function ayIste_(d, n) {
    const c = ayKol(d), tg = bugunStr_(), r = ((n - 1 - ayIdx_(tg)) % 30 + 30) % 30;
    const bosMu = r2 => c < 0 || bos(d.hatimler[c][r2]);
    if (bosMu(r)) { const o = { c: c, r: r, baslik: AY_AD, yeni: false, cz: n }; return { teklif: Object.assign(o, { etiket: kuranEtiket(o) }) }; }
    const L = []; for (let r2 = 0; r2 < 30; r2++) if (bosMu(r2)) L.push(ayCuz_(r2, tg));
    return { dolu: true, oneri: L.sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b).slice(0, 3).sort((a, b) => a - b) };
  }

  // ===================== Haftalık Kur'an Hatmi =====================
  /* Kur'an panosundaki "Haftalık Kur'an Hatmi" sütunu: her Cuma bir sonraki cüze geçilir; Ramazan'da da haftalık (günlüğe geçilmez).
     Bayram Cuma kaideleri dönerli hatimle aynı (panodaki CAL ile aynı tarihler): Ramazan Bayramı'na denk gelen Cuma okunmaz;
     Kurban kuralı olan yıllarda Kurban Bayramı'na denk gelen Cuma, bayram Cumaya denk gelmiyorsa bayramdan önceki son Cuma okunmaz (o hafta ara).
     18 Aralık 2026 Cuma haftasında n. sıradaki kişi n. cüzü okur. */
  const HF_AD = "Haftalık Kur'an Hatmi", HF0 = Date.UTC(2026, 11, 18), GUN = 864e5;
  const HF_CAL = {
    2026: { b1: '2026-03-20', k1: '2026-05-27', kk: false },
    2027: { b1: '2027-03-09', k1: '2027-05-16', kk: true },
    2028: { b1: '2028-02-26', k1: '2028-05-05', kk: true }
  };
  const hfU = s => { const a = String(s).split('-').map(Number); return Date.UTC(a[0], a[1] - 1, a[2]); };
  const hfCuma = t => new Date(t).getUTCDay() === 5;
  function hfMi(d, c) { return /^\s*haftal[ıi]k\b/i.test(kolAd(d, c)); }
  function ozMi(d, c) { return ayMi(d, c) || hfMi(d, c); }
  const hfKol = d => (d.hatimler || []).findIndex((_, c) => hfMi(d, c));
  function hfOkunur_(t) {
    if (!hfCuma(t)) return false;
    const cfg = HF_CAL[new Date(t).getUTCFullYear()]; if (!cfg) return true;
    const b1 = hfU(cfg.b1), k1 = hfU(cfg.k1);
    if (t >= b1 && t <= b1 + 2 * GUN) return false;
    const kd = [0, 1, 2, 3].map(i => k1 + i * GUN);
    if (kd.indexOf(t) >= 0) return !cfg.kk;
    if (cfg.kk && !kd.some(hfCuma)) { let f = k1 - GUN; while (!hfCuma(f)) f -= GUN; if (t === f) return false; }
    return true;
  }
  function hfIdx_(tg) { const b = hfU(tg || bugunStr_()); let n = 0; for (let t = HF0 + 7 * GUN; t <= b; t += 7 * GUN) if (hfOkunur_(t)) n++; return n; }
  function hfCuz_(r, tg) { return (r + hfIdx_(tg)) % 30 + 1; }
  /* tg'den sonraki okunan Cumalar: [{ t, cuz }] */
  function hfGecis_(r, tg, adet) {
    const out = []; let n = hfIdx_(tg), t = hfU(tg) + GUN;
    while (!hfCuma(t)) t += GUN;
    for (; out.length < adet; t += 7 * GUN) if (hfOkunur_(t)) { n++; out.push({ t: t, cuz: (r + n) % 30 + 1 }); }
    return out;
  }
  function hfKolonu_(d) {
    let c = hfKol(d); if (c >= 0) return c;
    d.hatimler.push(Array(30).fill('Boş')); c = d.hatimler.length - 1;
    d.basliklar = d.hatimler.map((_, i) => kolAd(d, i)); d.basliklar[c] = HF_AD; return c;
  }
  /* Okuma uygulaması sorgusu (panodaki okuLinkHf ile aynı) */
  function hfQ_(r, ad, h) {
    const tg = bugunStr_(), g = []; let prev = hfU(tg);
    hfGecis_(r, tg, 160).forEach(x => { const dd = Math.round((x.t - prev) / GUN); prev = x.t; const l = g[g.length - 1]; if (l && l[0] === dd) l[1]++; else g.push([dd, 1]); });
    return 'c=' + hfCuz_(r, tg) + '&t=' + tg.replace(/-/g, '') + '&k=' + g.map(x => x[1] > 1 ? x[0] + '*' + x[1] : '' + x[0]).join('.') + (h ? '&h=' + h : '') + '&hf=1&ta=' + (r + 1) + '&ad=' + encodeURIComponent(okuyucu(ad));
  }
  /* İlk boş yer: bu hafta okunacak cüzü en küçük olan boş sıra */
  function hfIlk(d) {
    const c = hfKol(d), tg = bugunStr_(), L = [];
    for (let r = 0; r < 30; r++) if (c < 0 || bos(d.hatimler[c][r])) L.push(r);
    if (!L.length) return null;
    L.sort((x, y) => hfCuz_(x, tg) - hfCuz_(y, tg));
    return { c: c, r: L[0], baslik: HF_AD, yeni: false, cz: hfCuz_(L[0], tg) };
  }
  /* "İstediğim cüzü al": bu hafta N. cüzü okuyacak sıra boşsa verilir; değilse en yakın 3 boş cüz önerilir */
  function hfIste_(d, n) {
    const c = hfKol(d), tg = bugunStr_(), r = ((n - 1 - hfIdx_(tg)) % 30 + 30) % 30;
    const bosMu = r2 => c < 0 || bos(d.hatimler[c][r2]);
    if (bosMu(r)) { const o = { c: c, r: r, baslik: HF_AD, yeni: false, cz: n }; return { teklif: Object.assign(o, { etiket: kuranEtiket(o) }) }; }
    const L = []; for (let r2 = 0; r2 < 30; r2++) if (bosMu(r2)) L.push(hfCuz_(r2, tg));
    return { dolu: true, oneri: L.sort((a, b) => Math.abs(a - n) - Math.abs(b - n) || a - b).slice(0, 3).sort((a, b) => a - b) };
  }

  // ===================== Yarım cüz (bir cüzü iki kişi okur) =====================
  /* Hücre "Ali - Veli": baştaki isim ilk yarıyı (h=1), ikinci isim ikinci yarıyı (h=2) okur; boş yarı "(yarısı boş)" yazılır (panoyla aynı). */
  const YB = '(yarısı boş)', yariBosMu = p => /^\(\s*yarısı boş\s*\)$/i.test(String(p || '').trim());
  const yariEk = h => h ? ' (' + (h === 1 ? 'ilk' : 'ikinci') + ' yarı)' : '';
  function yariParca_(v) { v = String(v == null ? '' : v).trim(); if (bos(v) || v.indexOf('#') >= 0) return null; const P = v.split(/\s*\/\s*|\s+[-–—]\s+/).map(x => x.trim()); return P.length === 2 && P[0] && P[1] ? P : null; }
  /* hücrenin boş yarısı: 1 | 2; yoksa 0 */
  function bosYari_(v) { const P = yariParca_(v); return !P ? 0 : yariBosMu(P[0]) && !yariBosMu(P[1]) ? 1 : yariBosMu(P[1]) && !yariBosMu(P[0]) ? 2 : 0; }
  /* yarım yer verilebilecek hatim sütunları (kişinin özel hatmi varsa önce o; grup hatimleri başkasına verilmez) */
  function yarimKol_(d, pano, no) {
    if (pano === 'kuran30') return [ayKol(d)].filter(c => c >= 0);
    if (pano === 'kuranhf') return [hfKol(d)].filter(c => c >= 0);
    const h = hedefKol_(d, no), L = h && !h.yeni ? [h.c] : [];
    d.hatimler.forEach((_, c) => { if (!ozMi(d, c) && !grupMi(d, c)) L.push(c); });
    return L;
  }
  function yarimYer_(ic, d, pano, c, r, h, yeni, baslik) {
    const o = { c: c, r: r, yarim: h, baslik: baslik || kolAd(d, c), yeni: !!yeni, cz: pano === 'kuran30' ? ayCuz_(r) : pano === 'kuranhf' ? hfCuz_(r) : kuranSatirCz_(ic, d)[r] };
    return Object.assign(o, { etiket: kuranEtiket(o) });
  }
  /* "Yarım cüz al": önce yarısı boş kalmış cüz; yoksa ilk boş cüzün ilk yarısı */
  function yarimTeklif_(ic, d, pano, no) {
    const K = yarimKol_(d, pano, no), S = Array.from({ length: 30 }, (_, r) => r);
    if (pano === 'kuran30') S.sort((a, b) => ayCuz_(a) - ayCuz_(b)); else if (pano === 'kuranhf') S.sort((a, b) => hfCuz_(a) - hfCuz_(b));
    for (const c of K) for (const r of S) { const h = bosYari_(d.hatimler[c][r]); if (h) return { teklif: yarimYer_(ic, d, pano, c, r, h) }; }
    const o = pano === 'kuran30' ? ayIlk(d) : pano === 'kuranhf' ? hfIlk(d) : kuranIlkB(d, no);
    return o ? { teklif: yarimYer_(ic, d, pano, o.c, o.r, 1, o.yeni, o.baslik) } : { error: PANO_AD[pano] + '\'nde boş yer kalmadı.' };
  }
  /* "İstediğim cüzü al" dolu çıkınca: istenen cüzün bir yarısı boşsa o da bildirilir */
  function yarimEkle_(ic, d, pano, n, no, t) {
    if (!t || !(t.dolu || (t.teklif && t.teklif.yeni))) return t;   /* yeni hatim açılacaksa da önce yarısı boş olan sorulur */
    const cz = pano === 'kuran30' ? r => ayCuz_(r) : pano === 'kuranhf' ? r => hfCuz_(r) : (z => r => z[r])(kuranSatirCz_(ic, d));
    for (const c of yarimKol_(d, pano, no)) for (let r = 0; r < 30; r++) { const h = cz(r) === n ? bosYari_(d.hatimler[c][r]) : 0; if (h) { t.yarim = yarimYer_(ic, d, pano, c, r, h); return t; } }
    return t;
  }
  /* Dönerli hatim için okuma sorgusu; satırda yalnız yarım okuyanlar varsa onların sorgusundan çıkarılır */
  function yarimQ_(ic, d, pano, r, ad, h) {
    if (pano === 'kuran30') return ayQ_(r, ad, h);
    if (pano === 'kuranhf') return hfQ_(r, ad, h);
    const dz = dizinOku_(ic), m = (dz.kuran && dz.kuran.m) || {}; let q = kuranQ_(dz, d, r, ad);
    for (let c = 0; !q && c < d.hatimler.length; c++) {
      const P = ozMi(d, c) ? null : yariParca_(d.hatimler[c][r]); if (!P) continue;
      P.forEach((p, i) => { const e = m[hsLow(hsTemiz(p))], x = !q && e && Array.isArray(e.L) ? e.L.filter(y => y && y.ek === kolAd(d, c) + yariEk(i + 1) && /(^|&)c=\d+/.test(y.q))[0] : null; if (x) q = x.q.replace(/&ad=[^&]*/, '').replace(/&h=[^&]*/, '') + '&ad=' + encodeURIComponent(okuyucu(ad)); });
    }
    return q && h ? q.replace(/&h=[^&]*/, '') + '&h=' + h : q;
  }
  function yarimAl_(ic, b, pano, k) {
    const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
    const d = JSON.parse(t), r = Math.floor(+b.r), h = +b.yarim, no = hedefNo_(b); let c = Math.floor(+b.c), yeni = false, baslik = '';
    if (!isInt(r, 0, 29) || (h !== 1 && h !== 2)) return { error: 'Geçersiz yer' };
    if (pano === 'kuran30') c = ayKolonu_(d); else if (pano === 'kuranhf') c = hfKolonu_(d);
    else if (c === d.hatimler.length) {   /* bütün hatimler dolu: yeni hatim açılır */
      const o = kuranIlkB(d, no); if (!o.yeni || o.c !== c) return { dolu: true };
      yeni = true; baslik = o.baslik; d.basliklar = d.hatimler.map((_, i) => kolAd(d, i)); d.hatimler.push(Array(30).fill('Boş')); d.basliklar[c] = baslik;
    } else if (yarimKol_(d, pano, no).indexOf(c) < 0) return { error: 'Geçersiz yer' };
    baslik = baslik || kolAd(d, c);
    const v = String(d.hatimler[c][r] || '').trim(); let P = [YB, YB], tam = false;
    if (!bos(v)) { if (bosYari_(v) !== h) return { dolu: true }; P = yariParca_(v); }
    const oteki = P[2 - h];
    if (hsLow(oteki) === hsLow(k.ad)) { tam = true; d.hatimler[c][r] = oteki; }   /* öteki yarı da onun: cüzün tamamı olur */
    else { P[h - 1] = k.ad; d.hatimler[c][r] = P.join(' - '); }
    const ad = tam ? oteki : k.ad;
    if (k.tel) { d.telefonlar = d.telefonlar || {}; if (!d.telefonlar[ad]) d.telefonlar[ad] = k.tel; }
    const m = alindi_() + ad + ' → ' + baslik + ', ' + (r + 1) + '. cüz' + (tam ? ' (öteki yarısını da aldı)' : yariEk(h)) + (yeni ? ' (yeni hatim açıldı)' : '');
    d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
    const yer = yarimYer_(ic, d, pano, c, r, tam ? 0 : h, yeni, baslik).etiket;
    ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
    try {
      const q = yarimQ_(ic, d, pano, r, ad, tam ? 0 : h), ek = baslik + (tam ? '' : yariEk(h)), at = tam ? baslik + yariEk(3 - h) : ek;
      if (q) dizinGuncelle_(ic, 'kuran', ad, e => { e.L = e.L.filter(x => x.ek !== ek && x.ek !== at).concat([{ ek: ek, q: tam ? q.replace(/&h=[^&]*/, '') : q }]); if (k.t) e.t = k.t; });
    } catch (e) {}
    return { ok: true, yer: yer };
  }
  /* Paylaşılan hücreden yalnız bir kişi çıkar (panodaki renameInCell ile aynı kural): öteki kişinin yeri değişmez. Döner: { v: yeni hücre, ek: çıkanın yer ekleri, kalan } */
  function paylasBirak_(v, ben) {
    const S = String(v).split(/\s*#\s*/), ek = [], kalan = [];
    const out = S.map((sd, k) => {
      const P = sd.split(/\s*\/\s*|\s+[-–—]\s+/).map(x => x.trim()).filter(Boolean), dn = S.length === 2 ? (k ? ' (Ramazan kısmı)' : ' (Ramazan dışı)') : '';
      const Y = P.map((p, i) => { if (ben(p)) { ek.push((P.length === 2 ? yariEk(i + 1) : '') + dn); return YB; } if (p.charAt(0) !== '(') kalan.push(p); return p; });
      return Y.every(p => p.charAt(0) === '(') ? (S.length === 2 ? (k ? '(Ramazan kısmı boş)' : '(Ramazan dışı boş)') : 'Boş') : Y.join(' - ');
    });
    return { v: kalan.length ? out.join(' # ') : 'Boş', ek: ek, kalan: kalan };
  }

  // ===================== Üç Aylar =====================
  function ucKayitlar(S) { return Object.keys(S.docs).filter(k => k.indexOf('verilen/') === 0).map(k => Object.assign({ id: k.slice(8) }, S.docs[k])).filter(r => r && r.tur); }
  function ucHavuz(S) { const h = S.docs['ayarlar/havuz']; return h && typeof h.kisi === 'string' ? h.kisi.trim() : ''; }
  /* Dolu aralıklar: boş yer hesabındaki (havuz) yerler boş sayılır */
  /* İsteyene açık yerler (ayarlar/isteyene: { L: [kayıt + kisi] }): yer sahibinde kalır ama başkasına da verilebilir.
     Başkası alınca onun kaydı yeri kaplar, bırakınca yer kendiliğinden yeniden açılır; bu listeye dokunulmaz.
     gecici: 1 → yer boşta sayılır, biri alana kadar sahibinde (yönetici) durur; alınan kısım sahibinden kendiliğinden çıkar. */
  function ucIsteyene(S) { const d = S.docs['ayarlar/isteyene']; return (d && Array.isArray(d.L) ? d.L : []).filter(x => x && x.kisi).map(x => { const t = ucTemizKayit(x); return t && { kisi: String(x.kisi), v: recSpan(t), r: t, gecici: x.gecici === 1 }; }).filter(Boolean); }
  function ucAcikSahip(S, kisi, iv) { const k = hsLow(kisi); return ucIsteyene(S).filter(x => hsLow(x.kisi) === k && x.v[0] <= iv[1] && x.v[1] >= iv[0]); }
  /* siki: isteyene açık yerler de dolu sayılır; kim: yeri alacak kişi (kendi açık yeri kendisine verilmez) */
  function ucDolu(S, siki, kim) {
    const hv = hsLow(ucHavuz(S)), A = siki ? [] : ucIsteyene(S).filter(x => !kim || hsLow(x.kisi) !== hsLow(kim)), D = [];
    ucKayitlar(S).filter(r => !hv || hsLow(r.kisi) !== hv || r.kendi === true).forEach(r => {
      const [a, b] = recSpan(r); let c = a;
      merge(A.filter(x => hsLow(x.kisi) === hsLow(r.kisi)).map(x => x.v)).forEach(v => { if (v[1] < c || v[0] > b) return; if (v[0] > c) D.push([c, v[0] - 1]); c = v[1] + 1; });
      if (c <= b) D.push([c, b]);
    });
    return merge(D);
  }
  /* İki aralık listesinin ortak kısmı / birincinin ikincide olmayan kısmı */
  const ivKes_ = (A, B) => { const o = []; A.forEach(x => B.forEach(y => { const a = Math.max(x[0], y[0]), b = Math.min(x[1], y[1]); if (a <= b) o.push([a, b]); })); return merge(o); };
  const ivCikar_ = (A, B) => { const o = []; merge(A).forEach(x => { let c = x[0]; merge(B).forEach(v => { if (v[1] < c || v[0] > x[1]) return; if (v[0] > c) o.push([c, v[0] - 1]); c = v[1] + 1; }); if (c <= x[1]) o.push([c, x[1]]); }); return o; };
  const ucBenMi_ = kim => { const ad = adTemiz(kim && kim.ad), f = ad.length > 1 ? benimMi_({ ad: ad, a: adTemiz(kim.a) }) : null; return v => !!f && !!f(v); };
  /* Bugün sayfası: isteyene açık yerler → { sayfa: açılan toplam sayfa, kalan: henüz başkasının almadığı, L: [{ ad: sahibi, yer, sayfa, kalan, alan: alan kişiler, iv: açılan aralık, ben: 1 yönetici de okuyor / 2 yer yöneticinin kendisinin, gecici: 1 biri alınca sahibinden çıkar }] }. Sahibinde artık olmayan yer sayılmaz. kim: yönetici { ad, a } */
  function ucAcikOzet_(S, kim) {
    const hv = hsLow(ucHavuz(S)), K = ucKayitlar(S).filter(r => r.kisi && (!hv || hsLow(r.kisi) !== hv || r.kendi === true)), D = ucDolu(S);
    const kes = ivKes_, ben = ucBenMi_(kim), BN = K.filter(r => ben(r.kisi)).map(recSpan);
    const boy = A => A.reduce((t, v) => t + sayfaBoyu(v[0], v[1]), 0), yuv = n => Math.round(n * 10) / 10, hepsi = [];
    const L = ucIsteyene(S).map(x => {
      const k = hsLow(x.kisi), A = kes([x.v], K.filter(r => hsLow(r.kisi) === k).map(recSpan)); if (!A.length) return null;
      hepsi.push.apply(hepsi, A);
      const al = kes(A, D), top = boy(A);
      return { v: A[0][0], ad: x.kisi, yer: A[0][0] === x.v[0] && A[0][1] === x.v[1] ? etiket(x.r) : [].concat.apply([], A.map(v => ivRecs(v[0], v[1], ''))).map(etiket).join(', '), sayfa: yuv(top), kalan: yuv(top - boy(al)),
        alan: K.filter(r => !r.vekil && hsLow(r.kisi) !== k && kes(al, [recSpan(r)]).length).map(r => r.kisi).filter((a, i, T) => T.indexOf(a) === i),
        iv: x.v, ben: ben(x.kisi) ? 2 : ivCikar_(A, BN).length ? 0 : 1, gecici: x.gecici ? 1 : 0 };
    }).filter(Boolean).sort((a, b) => a.v - b.v);
    L.forEach(x => { delete x.v; });
    const H = merge(hepsi), t = boy(H);
    return { sayfa: yuv(t), kalan: yuv(t - boy(kes(H, D))), L: L };
  }
  /* Bugün sayfasındaki "Başkalarının alımına açılan yerler" düğmeleri (yalnız yönetici): { ad: yer sahibi, iv: açılan aralık, kim: yönetici { ad, a }, islem }
     kapat: yer yalnız sahibinde kalır, kimseye önerilmez · bana: aynı yer yöneticinin yerlerine de yazılır, sahibinde de kalır
     devral: yer sahibinden çıkar, biri alana kadar yöneticinin yerlerinde durur (gecici), başkasına önerilmeye devam eder
     sil: açılan kısım sahibinden çıkar; başka kimsede yoksa boşa çıkar (boş yer hesabı varsa ona yazılır). Döner: güncel hatimBilgi */
  function acikYer_(ic, b) {
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    const h = ic.kilitle_(() => {
      const S = ic.storeOku_('ucaylar'); if (!S) return { error: 'Üç Aylar panosu bulunamadı.' };
      const k = hsLow(b.ad), iv = Array.isArray(b.iv) ? b.iv.map(Number) : [], x = ucIsteyene(S).filter(y => hsLow(y.kisi) === k && y.v[0] === iv[0] && y.v[1] === iv[1])[0];
      if (!x) return { error: 'Bu yer artık alıma açık değil. Liste yenilendi.' };
      const hv = ucHavuz(S), dolu = r => r.kisi && (!hv || hsLow(r.kisi) !== hsLow(hv) || r.kendi === true), sahip = ucKayitlar(S).filter(r => !r.vekil && dolu(r) && hsLow(r.kisi) === k), A = ivKes_([x.v], sahip.map(recSpan));
      const yaz = (V, kisi, ek) => [].concat.apply([], V.map(v => ivRecs(v[0], v[1], kisi))).map(r => Object.assign(r, ek)), ad = L => L.map(etiket).join(', '), idsiz = r => { const y = Object.assign({}, r); delete y.id; return y; };
      const kapa = () => { S.docs['ayarlar/isteyene'] = { L: S.docs['ayarlar/isteyene'].L.filter(y => { const t = y && ucTemizKayit(y), v = t && recSpan(t); return !(v && hsLow(y.kisi) === k && v[0] === x.v[0] && v[1] === x.v[1]); }) }; };
      const gecmis = (m, ekle, sil) => { S.docs['gecmis/' + yeniId()] = { t: new Date().toISOString(), kaynak: 'uygulama', baslik: m.slice(0, 120), ekle: ekle, sil: sil.map(idsiz) }; };
      const kaydet = () => { ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar'); };
      const dizin = kisi => { try { const q = ucOkumaQ(okuyucu(kisi), ucKisi_(S, kisi)); if (q) dizinGuncelle_(ic, 'ucaylar', kisi, e => { e.L = [{ ek: '', q: q }]; }); else dizinDuzenle_(ic, 'ucaylar', M => { delete M[hsLow(hsTemiz(kisi))]; }); } catch (e) {} };
      if (b.islem === 'kapat') { kapa(); kaydet(); return null; }
      if (b.islem === 'bana') {
        const kad = adTemiz(b.kim && b.kim.ad), ka = adTemiz(b.kim && b.kim.a), ben = ucBenMi_(b.kim); if (kad.length < 2) return { error: 'Önce okuma uygulamasında kendi adınızla giriş yapın.' };
        if (ben(x.kisi)) return { error: 'Bu yer zaten sizin.' };
        const N = ivCikar_(A, ucKayitlar(S).filter(r => dolu(r) && ben(r.kisi)).map(recSpan)); if (!N.length) return { error: A.length ? 'Bu yer zaten sizin yerlerinizde de var.' : 'Kişinin bu yeri artık yok.' };
        const kendi = hv && ben(hv), var_ = ucKayitlar(S).filter(r => dolu(r) && !r.vekil && ben(r.kisi))[0], isim = kendi ? hv : var_ ? var_.kisi : ka ? ka + ' (' + kad + ')' : kad;
        const ekle = yaz(N, isim, kendi ? { kendi: true } : {}); ekle.forEach(r => { S.docs['verilen/' + yeniId()] = r; });
        gecmis('Alıma açık yer size de eklendi: ' + x.kisi + ' → ' + ad(ekle), ekle, []); kaydet(); dizin(isim); return null;
      }
      if (b.islem === 'devral') {
        const kad = adTemiz(b.kim && b.kim.ad), ka = adTemiz(b.kim && b.kim.a), ben = ucBenMi_(b.kim); if (kad.length < 2) return { error: 'Önce okuma uygulamasında kendi adınızla giriş yapın.' };
        if (ben(x.kisi)) return { error: 'Bu yer zaten sizin.' };
        if (!A.length) return { error: 'Kişinin bu yeri artık yok.' };
        const T = ucKayitlar(S), kendi = hv && ben(hv), benim = T.filter(r => dolu(r) && !r.vekil && ben(r.kisi)), isim = kendi ? hv : benim[0] ? benim[0].kisi : ka ? ka + ' (' + kad + ')' : kad;
        /* yöneticideki vekil kaydı ("Yerini ben de okuyayım") da asıl yere döner; boş yer hesabındaki aynı yer düşülür */
        const sil = T.filter(r => (sahip.some(y => y.id === r.id) || (r.vekil && ben(r.kisi)) || (hv && hsLow(r.kisi) === hsLow(hv) && r.kendi !== true)) && kesisir(A, recSpan(r)[0], recSpan(r)[1])), ekle = [];
        sil.forEach(r => { ekle.push.apply(ekle, yaz(ivCikar_([recSpan(r)], A), r.kisi, r.vekil ? { vekil: r.vekil } : r.kendi === true ? { kendi: true } : {})); delete S.docs['verilen/' + r.id]; });
        ekle.push.apply(ekle, yaz(ivCikar_(A, benim.map(recSpan)), isim, kendi ? { kendi: true } : {}));
        ekle.forEach(r => { S.docs['verilen/' + yeniId()] = r; });
        kapa(); S.docs['ayarlar/isteyene'].L.push(Object.assign({}, x.r, { kisi: isim, gecici: 1 }));
        gecmis('Alıma açık yer biri alana kadar size geçti: ' + x.kisi + ' → ' + ad(yaz(A, '', {})), ekle, sil); kaydet(); dizin(x.kisi); dizin(isim); return null;
      }
      if (b.islem === 'sil') {
        const sil = sahip.filter(r => kesisir(A, recSpan(r)[0], recSpan(r)[1])); if (!sil.length) return { error: 'Kişinin bu yeri artık yok.' };
        const ekle = []; sil.forEach(r => { ekle.push.apply(ekle, yaz(ivCikar_([recSpan(r)], [x.v]), r.kisi, r.kendi === true ? { kendi: true } : {})); delete S.docs['verilen/' + r.id]; });
        ekle.forEach(r => { S.docs['verilen/' + yeniId()] = r; });
        if (hv) yaz(ivCikar_(A, ucKayitlar(S).map(recSpan)), hv, {}).forEach(r => { S.docs['verilen/' + yeniId()] = r; ekle.push(r); });
        kapa(); gecmis('Alıma açık yer sahibinden silindi: ' + x.kisi + ' → ' + ad(yaz(A, '', {})), ekle, sil); kaydet(); dizin(x.kisi); return null;
      }
      return { error: 'Geçersiz işlem' };
    });
    const j = hatimBilgi_(ic, { k: b.k, pano: 'ucaylar', kim: b.kim }); if (h) j.uyari = h.error; return j;
  }
  /* Veri klasörüne bırakılan "uc-isteyene-….json" ({ "kisi": "Ad Soyad", "cuz": 7, "bas": 11, "son": 20 }): kişinin bu yeri isteyene de açılır. Kişide olmayan yer açılmaz. */
  function isteyeneAl_(ic) {
    const ara = () => klasor_().searchFiles('title contains "uc-isteyene" and trashed = false'); if (!ara().hasNext()) return;
    let haber = null;
    ic.kilitle_(() => {
      const it = ara(); if (!it.hasNext()) return; const f = it.next(); if (!/^uc-isteyene-[a-z0-9-]{1,60}\.json$/.test(f.getName())) return;
      let j = null; try { if (f.getSize() < 5000) j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
      const S = ic.storeOku_('ucaylar'); if (!S) return; f.setTrashed(true);
      const r = j && ucTemizKayit(j.bas ? { tur: 'sayfa', cuz: j.cuz, bas: j.bas, son: j.son } : { tur: 'cuz', cuz: j.cuz }), v = r && recSpan(r), k = hsLow(j && j.kisi);
      const y = r && k && ucKayitlar(S).filter(x => hsLow(x.kisi) === k && !(recSpan(x)[0] > v[0] || recSpan(x)[1] < v[1]))[0];
      if (!y) { haber = ['📌 İsteyene açma yapılamadı', 'Kişinin Üç Aylar hatminde bu yeri bulunamadı.']; return; }
      const d = S.docs['ayarlar/isteyene'] || {}, L = (Array.isArray(d.L) ? d.L : []).filter(x => !(x && hsLow(x.kisi) === k && ucTemizKayit(x) && recSpan(ucTemizKayit(x))[0] <= v[1] && recSpan(ucTemizKayit(x))[1] >= v[0]));
      S.docs['ayarlar/isteyene'] = { L: L.concat([Object.assign({}, r, { kisi: y.kisi })]) };
      ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar');
      haber = ['📌 Üç Aylar: yer isteyene açıldı', y.kisi + ' → ' + etiket(r) + '\nYer kendisinde duruyor; isteyen olursa ona da verilir ve size haber gelir.'];
    });
    if (haber) bildir_(haber[0], haber[1], { tur: 'gorev' });
  }
  function ucBosCuzler(dolu) { return J.filter(j => !kesisir(dolu, j.a, j.b)).map(j => j.n); }
  function ucSureBoyu(s) { return sayfaBoyu(OFF[s - 1], OFF[s] - 1); }
  function ucSureTeklif(dolu, s) {
    const a = OFF[s - 1], b = OFF[s] - 1, boy = ucSureBoyu(s);
    /* Kural (2026-12-19): 1) tamamen boşsa verilir. 2) kısmen doluysa ve aynı büyüklükte tamamen boş sure varsa önce o önerilir.
       3) öyle bir sure yoksa: boşluğu varsa sure bütün olarak verilir (kesişme göz ardı); tamamen doluysa en yakın boşluklu yer önerilir. */
    const tek = { bos: true, teklif: { r: [{ tur: 'sure', sure: s }], etiket: etiket({ tur: 'sure', sure: s }), boy: sh(boy) } };
    if (!kesisir(dolu, a, b)) return tek;
    if (!kapsar(dolu, a, b)) {
      const E = [];
      for (let k = 1; k <= 114; k++) { if (k === s || kesisir(dolu, OFF[k - 1], OFF[k] - 1)) continue; const L = ucSureBoyu(k); if (Math.abs(L - boy) <= Math.max(1, boy / 2)) E.push({ k: k, L: L, f: Math.abs(L - boy) }); }
      if (!E.length) return tek;
      E.sort((x, y) => x.f - y.f);
      return { bos: false, kismen: true, sure: SURE[s - 1], boy: sh(boy), oneriler: E.slice(0, 6).map(x => ({ r: [{ tur: 'sure', sure: x.k }], etiket: etiket({ tur: 'sure', sure: x.k }), boy: sh(x.L) })) };
    }
    /* Dolu: uzunluğu en yakın sureler (kısa ya da uzun olabilir); önce tamamen boş olanlar, yoksa içinde boşluk olanlar */
    const A = [];
    for (let k = 1; k <= 114; k++) { if (k === s || kapsar(dolu, OFF[k - 1], OFF[k] - 1)) continue; const L = ucSureBoyu(k); A.push({ k: k, L: L, t: kesisir(dolu, OFF[k - 1], OFF[k] - 1) ? 1 : 0, f: Math.abs(L - boy) }); }
    A.sort((x, y) => x.t - y.t || x.f - y.f);
    /* Tamamen boş sure yoksa: boşluklu sureler ile boşluğun bulunduğu sayfa(lar) birlikte tartılır, uzunluğu istenen sureye en yakın olan önerilir
       (İhlâs isteyene Yâsîn'in tamamı değil, boşluğun bulunduğu 1 sayfa; sayfa bütün olarak verilir) */
    if (A.length && A[0].t) {
      const O = A.map(x => ({ r: [{ tur: 'sure', sure: x.k }], etiket: etiket({ tur: 'sure', sure: x.k }), boy: sh(x.L), f: x.f, p: 1 })), gor = {};
      ucBosKisimlar(dolu).forEach(v => {
        const j = J.filter(j => j.a <= v[0] && j.b >= v[0])[0]; if (!j) return;
        const p1 = Math.max(pageOf(v[0]), j.p1), p2 = Math.min(pageOf(v[1]), j.p2); if (gor[p1]) return; gor[p1] = 1;
        const r = { tur: 'sayfa', cuz: j.n, bas: p1 - j.p1 + 1, son: p2 - j.p1 + 1 }, L = p2 - p1 + 1;
        O.push({ r: [r], etiket: etiket(r), boy: sh(L), f: Math.abs(L - boy), p: 0 });
      });
      O.sort((x, y) => x.f - y.f || x.p - y.p);
      return { bos: false, sure: SURE[s - 1], boy: sh(boy), oneriler: O.slice(0, 6).map(x => ({ r: x.r, etiket: x.etiket, boy: x.boy })) };
    }
    /* Boş sure kalmadıysa: bu sure uzunluğunda boş yerler (küsuratlı olabilir) */
    if (!A.length) return { bos: false, sure: SURE[s - 1], boy: sh(boy), parca: true, oneriler: ucParcaTeklifleri(dolu, boy, 6) };
    return { bos: false, sure: SURE[s - 1], boy: sh(boy), oneriler: A.slice(0, 6).map(x => ({ r: [{ tur: 'sure', sure: x.k }], etiket: etiket({ tur: 'sure', sure: x.k }), boy: sh(x.L) })) };
  }
  /* Sayfa al: istenen sayfa miktarı, tamamlanmaya en yakın (en az boş sayfası kalan) cüzden verilir;
     o cüzde tam o kadar boş sayfa kaldıysa önceki cüzlerde daha çok boş olsa da oradan verilir.
     Kural (2026-12-19): bir kısmı başkasına verilmiş sayfa da (boş kısmı varsa) bütün olarak verilir; kesişme göz ardı
     edilir, kişiye tam sayfa yazılır (istatistikte okuduğu kadar görünür). Doluluk birleşik aralıkla hesaplandığından
     kesişen kısım iki kez sayılmaz. Böylece sayfa kenarlarında parça yer kalmaz. */
  const kapsar = (iv, a, b) => iv.some(v => v[0] <= a && v[1] >= b);
  const sayfaAra = (j, p) => [Math.max(DS[p], j.a), Math.min(DS[p + 1] - 1, j.b)];
  /* tam: yalnız tamamen boş sayfalar (önce bunlar denenir: hatim önce boş yerlerden dolsun); değilse boşluğu olan sayfalar */
  function ucSayfaTeklif(dolu, n, tam) {
    const adaylar = [];
    J.forEach(j => {
      const bosP = [];
      for (let p = j.p1; p <= j.p2; p++) { const [a, b] = sayfaAra(j, p); if (a <= b && (tam ? !kesisir(dolu, a, b) : !kapsar(dolu, a, b))) bosP.push(p); }
      if (bosP.length < n) return;
      const kosu = []; bosP.forEach(p => { const l = kosu[kosu.length - 1]; if (l && l[1] + 1 === p) l[1] = p; else kosu.push([p, p]); });
      adaylar.push({ j: j, bosSay: bosP.length, kosu: kosu, bosP: bosP, hepsi: !kesisir(dolu, j.a, j.b) });
    });
    const kismen = (j, p) => { const [a, b] = sayfaAra(j, p); return kesisir(dolu, a, b); };
    if (!adaylar.length) return null;
    /* önce kısmen verilmiş cüzler (tamamlanmaya en yakın), sonra tamamen boş cüzler */
    adaylar.sort((x, y) => (x.hepsi - y.hepsi) || (x.bosSay - y.bosSay) || (x.j.n - y.j.n));
    for (const ad of adaylar) {
      const j = ad.j;
      if (ad.bosSay === n) {   /* cüzü tamamlar: kalan boş sayfaların hepsi */
        const r = ad.kosu.map(k => ({ tur: 'sayfa', cuz: j.n, bas: k[0] - j.p1 + 1, son: k[1] - j.p1 + 1 }));
        return { r: r, etiket: r.map(etiket).join(' + '), tamamlar: true };
      }
      const uy = ad.kosu.filter(k => k[1] - k[0] + 1 >= n).sort((x, y) => (x[1] - x[0]) - (y[1] - y[0]))[0];
      if (!uy) continue;
      /* koşu içinde, kısmen verilmiş sayfaları en çok kapsayan pencere seçilir (parça yer kalmasın); eşitse koşunun başı/sonuna bitişik olan, sonra en öndeki */
      let bas = uy[0], enI = null;
      for (let x = uy[0]; x + n - 1 <= uy[1]; x++) {
        let k = 0; for (let p = x; p < x + n; p++) if (kismen(j, p)) k++;
        const f = -k * 10 + (x === uy[0] || x + n - 1 === uy[1] ? 0 : 1);
        if (enI === null || f < enI) { enI = f; bas = x; }
      }
      const r = [{ tur: 'sayfa', cuz: j.n, bas: bas - j.p1 + 1, son: bas - j.p1 + n }];
      return { r: r, etiket: etiket(r[0]), tamamlar: false };
    }
    return null;
  }
  /* Bitişik N sayfa yoksa: boşluğu kalan sayfalar (bitişik olmasa da, farklı cüzlerden de) tam sayfa olarak verilir;
     tamamlanmaya en yakın cüzden başlanır. Sayfa ortasından parça yer verilmez (kural 2026-12-19). */
  function ucSayfaDagit(dolu, n) {
    const C = [];
    J.forEach(j => { const P = []; for (let p = j.p1; p <= j.p2; p++) { const [a, b] = sayfaAra(j, p); if (a <= b && !kapsar(dolu, a, b)) P.push(p); } if (P.length) C.push({ j: j, P: P }); });
    if (!C.length) return null;
    C.sort((x, y) => (x.P.length - y.P.length) || (x.j.n - y.j.n));
    const r = []; let kalan = n;
    for (const c of C) {
      if (kalan <= 0) break;
      const al = c.P.slice(0, kalan); kalan -= al.length;
      al.forEach(p => { const l = r[r.length - 1], s = p - c.j.p1 + 1; if (l && l.cuz === c.j.n && l.son + 1 === s) l.son = s; else r.push({ tur: 'sayfa', cuz: c.j.n, bas: s, son: s }); });
    }
    r.sort((x, y) => (x.cuz - y.cuz) || (x.bas - y.bas));
    return { r: r, etiket: r.map(etiket).join(' + '), tamamlar: false, dagit: true, adet: n - kalan };
  }
  /* En çok kaç sayfa (bitişik) verilebilir */
  /* Boş kısımlardan yaklaşık N sayfalık yer önerileri (boş yer hesabındakiler dahil). Önerilen yer tam sayfa olmayabilir
     (0,7 · 2,5 sayfa gibi). Geride küsurat kalmasın diye: boş kısım ya tamamen verilir ya da bir sayfa başında kesilir;
     yarım sayfadan küçük artık bırakılmaz. */
  function ucBosKisimlar(dolu) {
    const bos = [];
    J.forEach(j => { let c = j.a; dolu.forEach(v => { if (v[1] < c || v[0] > j.b) return; if (v[0] > c) bos.push([c, v[0] - 1]); c = Math.max(c, v[1] + 1); }); if (c <= j.b) bos.push([c, j.b]); });
    return bos;
  }
  function ucParcaTeklifleri(dolu, n, adet) {
    const out = [];
    ucBosKisimlar(dolu).forEach(v => {
      const x = v[0], y = v[1], ends = [];
      for (let p = pageOf(x) + 1; p <= pageOf(y); p++) { const e = DS[p] - 1; if (e >= x && e < y) ends.push(e); }
      ends.push(y);
      let en = null;
      ends.forEach(e => { const c = sayfaBoyu(x, e), rest = e < y ? sayfaBoyu(e + 1, y) : 0; if (rest > 0 && rest < 0.5) return; const f = Math.abs(c - n) + (rest > 0 ? 0.1 : 0); if (!en || f < en.f) en = { a: x, b: e, s: c, f: f }; });
      if ((!en || en.f > 0.5) && sayfaBoyu(x, y) > n) {   /* sayfa başında uygun kesim yoksa ayet sonunda kesilir */
        let e = x; while (e < y && sayfaBoyu(x, e) < n - 0.05) e++;
        const c = sayfaBoyu(x, e), rest = e < y ? sayfaBoyu(e + 1, y) : 0;
        if (!(rest > 0 && rest < 0.5)) { const f = Math.abs(c - n) + 0.2; if (!en || f < en.f) en = { a: x, b: e, s: c, f: f }; }
      }
      if (!en) return;
      const r = ivRecs(en.a, en.b).map(o => { delete o.kisi; return o; });
      if (r.length > 4) return;
      out.push({ r: r, etiket: r.map(etiket).join(' + '), boy: sh(en.s), f: en.f, a: en.a });
    });
    out.sort((p, q) => p.f - q.f || p.a - q.a);
    return out.slice(0, adet).map(o => ({ r: o.r, etiket: o.etiket, boy: o.boy }));
  }
  function ucKismiTeklif(dolu, n) {
    const o = ucParcaTeklifleri(dolu, n, 1)[0]; if (!o) return null;
    return { r: o.r, etiket: o.etiket + ' (yaklaşık ' + o.boy + ' sayfa)', tamamlar: false, kismi: true };
  }
  function ucEnFazla(dolu) {
    let en = 0;
    J.forEach(j => { let k = 0; for (let p = j.p1; p <= j.p2; p++) { const [a, b] = sayfaAra(j, p); if (a <= b && !kapsar(dolu, a, b)) { k++; if (k > en) en = k; } else k = 0; } });
    return en;
  }
  function ucTemizKayit(r) {
    if (!r || typeof r !== 'object') return null;
    if (r.tur === 'cuz') return isInt(r.cuz, 1, 30) ? { tur: 'cuz', cuz: r.cuz } : null;
    if (r.tur === 'sayfa') { if (!isInt(r.cuz, 1, 30)) return null; const p = J[r.cuz - 1].pages; return isInt(r.bas, 1, p) && isInt(r.son, r.bas, p) ? { tur: 'sayfa', cuz: r.cuz, bas: r.bas, son: r.son } : null; }
    if (r.tur === 'sure') {
      if (!isInt(r.sure, 1, 114)) return null;
      if (r.bas == null && r.son == null) return { tur: 'sure', sure: r.sure };
      const n = AC[r.sure - 1]; return isInt(r.bas, 1, n) && isInt(r.son, r.bas, n) ? { tur: 'sure', sure: r.sure, bas: r.bas, son: r.son } : null;
    }
    return null;
  }
  /* Kişinin bütün Üç Aylar yerlerinin okuma sorgusu (panodaki readUrl ile aynı) */
  function ucOkumaQ(ad, kayitlar) { return ucAralikQ(ad, kayitlar.map(recSpan)); }
  /* Kişinin Üç Aylar kayıtları: sonundaki numara atılınca aynı isme düşenler (Ahmet 1, Ahmet 2) panolardaki gibi tek kişidir; boş yer hesabının boşta duran yerleri katılmaz */
  function ucKisi_(S, kisi) { const k = hsLow(hsTemiz(kisi)), hv = hsLow(ucHavuz(S)); return ucKayitlar(S).filter(r => hsLow(hsTemiz(r.kisi)) === k && (!hv || hsLow(r.kisi) !== hv || r.kendi === true)); }
  function ucAralikQ(ad, araliklar) {
    const iv = merge(araliklar); if (!iv.length) return '';
    const sa = i => { const s = surahAt(i); return s + '.' + (i - OFF[s - 1] + 1); }, parts = []; let prevEnd = -1;
    iv.forEach(v => J.forEach(j => {
      const x = Math.max(v[0], j.a), y = Math.min(v[1], j.b); if (x > y) return;
      const p = pageOf(x); let r = x;
      if (x != DS[p] && x - DS[p] <= (DS[p + 1] - DS[p]) / 2 && x != OFF[surahAt(x) - 1]) r = Math.max(DS[p], j.a, prevEnd + 1);
      parts.push(j.n + '_' + sa(r) + '_' + sa(x) + '_' + sa(y) + (x == prevEnd + 1 ? '_d' : '')); prevEnd = y;
    }));
    return 'p=' + parts.join(',') + '&ad=' + encodeURIComponent(ad) + '&y=1&g=1';
  }

  // ===================== Cevşen =====================
  /* İlk boş yer: gruplar soldan sağa, her grupta 1. sıradan sona; boş yoksa yeni bir grup açılır (Hizbü'l-Kur'an'daki gibi) */
  function cevIlk(L) {
    const G = L.gruplar || [], S = L.satirlar || [];
    for (let g = 0; g < G.length; g++) for (let s = 0; s < S.length; s++) if (!String((S[s].isimler || [])[g] || '').trim()) return { g: g, s: s, grup: G[g] || (g + 1) + '. Grup', yeni: false };
    return { g: G.length, s: 0, grup: (G.length + 1) + '. Grup', yeni: true };
  }
  /* Yer bilgisi: grup + bugün okunacak bölüm (liste her gün kaydığı için kayıt satırının bugünkü bölümü) */
  function cevEtiket(L, o) {
    const i = cevSira_(L, o.s), b = i ? ((L.satirlar || [])[i - 1] || {}).bolum : '';
    return b ? o.grup + ', bugün: ' + b : o.grup;
  }
  /* s. satırın bugünkü bölümünün sırası (1…); 0: bilinmiyor */
  function cevSira_(L, s) {
    const N = (L.satirlar || []).length, m = N && String(L.baslangic || '').match(/^(\d{1,2})[.\/-](\d{1,2})[.\/-](\d{2,4})$/); if (!m) return 0;
    const y = +m[3] < 100 ? +m[3] + 2000 : +m[3], bas = Date.UTC(y, +m[2] - 1, +m[1]) / 864e5;
    const bg = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyy-MM-dd').split('-'), bugun = Date.UTC(+bg[0], +bg[1] - 1, +bg[2]) / 864e5;
    const sh = (bugun - bas) * (+L.yon === -1 ? -1 : 1);
    return (((s + sh) % N) + N) % N + 1;
  }


  // ===================== Hizbü'l-Kur'an Hatmi =====================
  /* 30 kişilik gruplar; herkes bir sıra alır, her gün bir sonraki bölümü okur (Cevşen gibi dönerli).
     Ayın 1'ine bağlıdır: ayın 1'inde her sıra kendi numarasındaki bölümden başlar. Ay 30 günden kısaysa
     metin o ayın gün sayısı kadar bölüme ayrılır (28/29 bölümlük taksimat), 31'inde okuma yoktur.
     Veri "Hatim Panoları Veri" klasöründeki hizbulkuran.json dosyasındadır:
     { gruplar: ['1. Grup', …], isim: [[30 isim], …], tel: { isim: telefon }, gecmis: [{ t, m }] } */
  const HK_AD = PANO_AD.hizbk, HK_N = 30;
  function hkDosya_(olustur) {
    let f = dosya_('dosya_hizbk', 'hizbulkuran.json'); if (f || !olustur) return f;
    f = klasor_().createFile('hizbulkuran.json', JSON.stringify({ gruplar: ['1. Grup'], isim: [Array(HK_N).fill('')], tel: {}, gecmis: [] }), 'application/json');
    props_().setProperty('dosya_hizbk', f.getId()); return f;
  }
  function hkOku_() {
    const f = hkDosya_(false); let H = null;
    if (f) try { H = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
    H = H || {}; H.gruplar = H.gruplar || []; H.isim = H.isim || []; H.tel = H.tel || {}; H.gecmis = H.gecmis || [];
    if (!H.isim.length) { H.isim.push(Array(HK_N).fill('')); H.gruplar = ['1. Grup']; }
    return H;
  }
  function hkYaz_(H) { hkDosya_(true).setContent(JSON.stringify(H)); }
  const hkGrup = (H, g) => H.gruplar[g] || (g + 1) + '. Grup';
  /* bugünkü bölüm (0 = bugün okuma yok, ayın 31'i) */
  function hkBolum_(s, tg) {
    const a = String(tg || bugunStr_()).split('-').map(Number), gs = new Date(Date.UTC(a[0], a[1], 0)).getUTCDate(), P = Math.min(HK_N, gs);
    return a[2] > HK_N ? 0 : (s + a[2] - 1) % P + 1;
  }
  /* ilk boş sıra; bütün gruplar doluysa yeni grup açılır */
  function hkIlk(H) {
    for (let g = 0; g < H.isim.length; g++) for (let s = 0; s < HK_N; s++) if (bos((H.isim[g] || [])[s])) return { g: g, s: s, grup: hkGrup(H, g), yeni: false };
    return { g: H.isim.length, s: 0, grup: (H.isim.length + 1) + '. Grup', yeni: true };
  }
  /* "İstediğim bölümü al": bugün n. bölümü okuyacak sıra; boş olduğu ilk grup (yoksa yeni grup) */
  function hkIste_(H, n) {
    const a = bugunStr_().split('-').map(Number), P = Math.min(HK_N, new Date(Date.UTC(a[0], a[1], 0)).getUTCDate());
    if (!isInt(n, 1, P)) return { error: 'Bölüm 1 ile ' + P + ' arasında olmalı.' };
    const g0 = Math.min(a[2], HK_N), S = [];
    for (let s = ((n - g0) % P + P) % P; s < HK_N; s += P) S.push(s);
    for (let g = 0; g < H.isim.length; g++) for (const s of S) if (bos((H.isim[g] || [])[s])) return { teklif: { g: g, s: s, grup: hkGrup(H, g), yeni: false } };
    return { teklif: { g: H.isim.length, s: S[0], grup: (H.isim.length + 1) + '. Grup', yeni: true } };
  }
  function hkEtiket(o) { const b = hkBolum_(o.s); return o.grup + ', ' + (o.s + 1) + '. sıra' + (b ? ' (bugün ' + b + '. bölüm)' : ''); }
  /* bir sıra boşalınca aynı sıradaki sonraki gruplardan kaydırılır (Cevşen'deki gibi) */
  function hkKaydir_(H, s) {
    const V = H.isim.map(G => String((G || [])[s] || '').trim()), f = V.filter(v => !bos(v));
    H.isim.forEach((G, g) => { G[s] = g < f.length ? f[g] : ''; });
    return f.filter((v, i) => V[i] !== v);
  }

  // ===================== Okuma dizini =====================
  function dizinGuncelle_(ic, pano, ad, fn) {
    const f = ic.dizinDosyasi_(); if (!f) return;
    let j = {}; try { j = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) { j = {}; }
    const P = j[pano] = j[pano] || { t: Date.now(), m: {} }; P.m = P.m || {};
    const k = hsLow(hsTemiz(ad)), e = P.m[k] || { ad: okuyucu(ad), a: araci(ad), L: [] };
    if (fn(e, P.m) === false) return;
    if (!e.L.length) return;
    P.m[k] = e; f.setContent(JSON.stringify(j));
    CacheService.getScriptCache().remove('dizin');
  }
  /* Okuma sorgusunun bugünkü yeri: Kur'an → cüz, Cevşen → bölüm (0: bilinmiyor) */
  function yerNo_(q) {
    const m = /(?:^|&)hr=(\d+)\.(\d+)(?:\.(-?\d+))?/.exec(q || ''); if (!m) return kuranBugunCuz_(q);
    const b = hfU(bugunStr_()) / GUN; return (((+m[1] - 1 + (b - +m[2]) * (+m[3] || 1)) % 14) + 14) % 14 + 1;
  }
  /* Kişinin listesine yer ekler; aynı hatimdeki başka yeri korunur, yalnız aynı yerin eski kaydı yenilenir */
  const yerEkle_ = (e, ek, q) => { const n = yerNo_(q); e.L = e.L.filter(x => x.ek !== ek || yerNo_(x.q) !== n).concat([{ ek: ek, q: q }]); };
  function dizinOku_(ic) { const f = ic.dizinDosyasi_(); if (!f) return {}; try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) { return {}; } }
  /* Kur'an: aynı cüz sırasındaki (başka hatimdeki) bir kişinin okuma sorgusu kopyalanır, yalnız ad değişir */
  function kuranQ_(dz, d, r, ad) {
    const m = (dz.kuran && dz.kuran.m) || {};
    for (let c = 0; c < d.hatimler.length; c++) {
      if (ozMi(d, c)) continue;
      const v = String(d.hatimler[c][r] || '').trim(); if (bos(v)) continue;
      const e = m[hsLow(hsTemiz(v))]; if (!e || !Array.isArray(e.L)) continue;
      const x = e.L.filter(y => y && y.ek === kolAd(d, c) && /(^|&)c=\d+/.test(y.q) && !/(^|&)h=/.test(y.q))[0];
      if (x) return x.q.replace(/&ad=[^&]*/, '') + '&ad=' + encodeURIComponent(okuyucu(ad));
    }
    return '';
  }
  /* Cevşen: aynı satırdaki birinin sorgusu; yoksa başka satırdan bölüm numarası kaydırılarak */
  function cevsenQ_(dz, L, s) {
    const m = (dz.cevsen && dz.cevsen.m) || {}, S = L.satirlar || [], N = S.length || 14;
    for (let s0 = 0; s0 < S.length; s0++) {
      for (const v of (S[s0].isimler || [])) {
        if (!String(v || '').trim()) continue;
        const e = m[hsLow(hsTemiz(v))]; if (!e || !Array.isArray(e.L)) continue;
        const x = e.L.filter(y => y && /(^|&)hr=\d+\./.test(y.q))[0]; if (!x) continue;
        if (s0 === s) return x.q;
        return x.q.replace(/(^|&)hr=(\d+)\./, (t, a, h) => a + 'hr=' + ((((+h - 1 + s - s0) % N) + N) % N + 1) + '.');
      }
    }
    return '';
  }

  // ===================== Yönetici cihazına anlık bildirim (Web Push) =====================
  /* Yönetici okuma uygulamasında açar; uygulama kapalıyken de telefona sesli/titreşimli bildirim düşer.
     Gönderimde içerik yoktur: telefon bildirimi alınca kendi anahtarıyla (tok) son bildirimi buradan sorar (talepPushSon).
     İmza anahtarı ilk kullanımda üretilir, yalnız Script Properties'te durur. */
  /* Apps Script'e otomatik yükleme 0n, 1n yazımını kabul etmez (400 ParseError); bu sayılar adla durur */
  const B0 = BigInt(0), B1 = BigInt(1), B2 = BigInt(2), B3 = BigInt(3), B4 = BigInt(4), B8 = BigInt(8);
  const PH = h => BigInt('0x' + h), EP = PH('ffffffff00000001000000000000000000000000ffffffffffffffffffffffff'), EN = PH('ffffffff00000000ffffffffffffffffbce6faada7179e84f3b9cac2fc632551');
  const EG = [PH('6b17d1f2e12c4247f8bce6e563a440f277037d812deb33a0f4a13945d898c296'), PH('4fe342e2fe1a7f9b8ee7eb4a7c0f9e162bce33576b315ececbb6406837bf51f5')];
  const emod = (a, m) => { a %= m; return a < B0 ? a + m : a; };
  function eters(a, m) { let x = emod(a, m), y = m, u = B1, v = B0; while (x > B1) { const q = y / x; [y, x] = [x, y - q * x]; [v, u] = [u, v - q * u]; } return emod(u, m); }
  function eiki(P) { const X = P[0], Y = P[1], Z = P[2]; if (!Z) return P; const d = emod(Z * Z, EP), g = emod(Y * Y, EP), b = emod(X * g, EP), a = emod(B3 * (X - d) * (X + d), EP), X3 = emod(a * a - B8 * b, EP); return [X3, emod(a * (B4 * b - X3) - B8 * g * g, EP), emod((Y + Z) * (Y + Z) - g - d, EP)]; }
  function etop(P, Q) { if (!P[2]) return Q; if (!Q[2]) return P; const a = emod(P[2] * P[2], EP), b = emod(Q[2] * Q[2], EP), u1 = emod(P[0] * b, EP), u2 = emod(Q[0] * a, EP), s1 = emod(P[1] * Q[2] * b, EP), s2 = emod(Q[1] * P[2] * a, EP);
    if (u1 === u2) return s1 === s2 ? eiki(P) : [B1, B1, B0]; const h = emod(u2 - u1, EP), r = emod(s2 - s1, EP), h2 = emod(h * h, EP), h3 = emod(h * h2, EP), v = emod(u1 * h2, EP), X = emod(r * r - h3 - B2 * v, EP); return [X, emod(r * (v - X) - s1 * h3, EP), emod(h * P[2] * Q[2], EP)]; }
  function ecarp(k) { let R = [B1, B1, B0], A = [EG[0], EG[1], B1]; while (k) { if (k & B1) R = etop(R, A); A = eiki(A); k >>= B1; } const z = eters(R[2], EP), z2 = emod(z * z, EP); return [emod(R[0] * z2, EP), emod(R[1] * z2 * z, EP)]; }
  const hex64 = n => n.toString(16).padStart(64, '0');
  const ozetHex = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).map(b => ('0' + (b & 255).toString(16)).slice(-2)).join('');
  const rasgele = ek => emod(PH(ozetHex([Utilities.getUuid(), Utilities.getUuid(), Utilities.getUuid(), ek || ''].join('|'))), EN - B1) + B1;
  const b64u = h => Utilities.base64EncodeWebSafe(h.match(/../g).map(x => { const n = parseInt(x, 16); return n > 127 ? n - 256 : n; })).replace(/=+$/, '');
  const b64s = s => Utilities.base64EncodeWebSafe(s, Utilities.Charset.UTF_8).replace(/=+$/, '');
  function pushAnahtar_() {
    let d = props_().getProperty('push_gizli'), a = props_().getProperty('push_acik');
    if (!d || !a) { const k = rasgele(), Q = ecarp(k); d = hex64(k); a = b64u('04' + hex64(Q[0]) + hex64(Q[1])); props_().setProperty('push_gizli', d); props_().setProperty('push_acik', a); }
    return { d: d, a: a };
  }
  function pushImza_(kok) {
    const c = CacheService.getScriptCache(), ck = 'pushjwt_' + kok, x = c.get(ck); if (x) return x;
    const K = pushAnahtar_(), m = b64s(JSON.stringify({ typ: 'JWT', alg: 'ES256' })) + '.' + b64s(JSON.stringify({ aud: kok, exp: Math.floor(Date.now() / 1000) + 43200, sub: 'https://ubeydpolat.github.io/Kuranhatmi1/panolar/oku/' }));
    const z = PH(ozetHex(m)), k = rasgele(K.d + m), r = emod(ecarp(k)[0], EN), s = emod(eters(k, EN) * (z + r * PH(K.d)), EN);
    const j = 'vapid t=' + m + '.' + b64u(hex64(r) + hex64(s)) + ', k=' + K.a; c.put(ck, j, 21600); return j;
  }
  const pushListe_ = () => { try { const L = JSON.parse(props_().getProperty('push_abone') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  /* yalnız tarayıcıların bildirim sunucuları */
  const PUSH_SUNUCU = /^https:\/\/(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9.-]+\.notify\.windows\.com)\/[^\s]{10,700}$/;
  /* push-durum.json: son 40 gönderimin sonucu (saat, kayıtlı telefon sayısı, cevap kodu; 201 = ulaştı). Adres/anahtar yazılmaz. */
  function pushDurum_(n, kod, dene, cevap) {
    try {
      const f = dosya_('dosya_pushdurum', 'push-durum.json') || klasor_().createFile('push-durum.json', '[]', 'application/json'); props_().setProperty('dosya_pushdurum', f.getId());
      let D = []; try { D = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {} if (!Array.isArray(D)) D = [];
      D.unshift({ t: new Date().toISOString(), telefon: n, kod: kod, dene: !!dene, cevap: cevap || undefined }); f.setContent(JSON.stringify(D.slice(0, 40)));
    } catch (e) {}
  }
  function pushGonder_(yalniz) {
    const L = pushListe_(), T = yalniz ? L.filter(x => x.e === yalniz) : L; if (!T.length) { pushDurum_(L.length, [], yalniz); return []; }
    let cevap = '';
    const kod = T.map(x => { try { const y = UrlFetchApp.fetch(x.e, { method: 'post', payload: '', headers: { TTL: '86400', Urgency: 'high', Authorization: pushImza_(x.e.match(/^https:\/\/[^\/]+/)[0]) }, muteHttpExceptions: true }), c = y.getResponseCode(); if (c !== 201) cevap = y.getContentText().replace(/https?:\S+/g, '').slice(0, 160); return c; } catch (e) { cevap = String(e && e.message || e).replace(/https?:\S+/g, '').slice(0, 160); return 0; } });
    const olu = T.filter((x, i) => kod[i] === 404 || kod[i] === 410).map(x => x.e);
    if (olu.length && !yalniz) props_().setProperty('push_abone', JSON.stringify(pushListe_().filter(x => olu.indexOf(x.e) < 0)));
    pushDurum_(L.length, kod, yalniz, cevap);
    return kod;
  }
  function push_(b) {
    if (b.op === 'talepPushSon') {   /* telefon, bildirim gelince kendi anahtarıyla sorar */
      const tok = String(b.tok || ''); if (tok.length < 20 || !pushListe_().some(x => x.tok === tok)) return { error: 'auth' };
      const L = talepOku_().filter(t => !t.gor), t = L[0], AD = { kayit: 'yer aldı', birak: 'hatim bıraktı', talep: 'yerini bırakmak istiyor', ortak: 'ortak okuma', aksaklik: 'aksaklık bildirdi', mesaj: 'mesaj yazdı' };
      if (!t) return { n: 0 };
      return { n: L.length, id: t.id, tur: t.tur, kisi: t.tur === 'mesaj' ? t.isim : undefined, baslik: t.isim ? t.isim + ' ' + (t.tur === 'kayit' && !t.yer ? 'kayıt oldu' : AD[t.tur] || '') : t.konu, govde: (t.yer && PANO_AD[t.pano] && t.yer.indexOf(PANO_AD[t.pano]) < 0 ? PANO_AD[t.pano].replace(/ Hatmi$/, '') + ' · ' : '') + t.yer || (t.tur === 'aksaklik' || t.tur === 'gorev' || t.tur === 'mesaj' ? t.metin.slice(0, 120) : '') };
    }
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    if (b.op === 'talepPushAnahtar') return { a: IC.kilitle_(pushAnahtar_).a };
    const e = String(b.e || ''); if (!PUSH_SUNUCU.test(e)) return { error: 'Geçersiz bildirim adresi' };
    if (b.op === 'talepPushSil') { IC.kilitle_(() => props_().setProperty('push_abone', JSON.stringify(pushListe_().filter(x => x.e !== e)))); return { ok: true }; }
    const tok = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
    IC.kilitle_(() => props_().setProperty('push_abone', JSON.stringify([{ e: e, tok: tok }].concat(pushListe_().filter(x => x.e !== e)).slice(0, 6))));
    return { ok: true, tok: tok };
  }

  // ===================== Bildirim (okuma uygulaması 🔔 + anlık bildirim; e-posta yalnız kayıt yazılamazsa) =====================
  function bildir_(konu, metin, kayit) {
    if (SESSIZ) return;
    if (YRD) { metin = 'İşlemi yapan: ' + YRD + '\n\n' + metin; kayit = Object.assign({}, kayit, { yer: [kayit && kayit.yer, YRD].filter(Boolean).join(' · ') }); }
    try { IC.kilitle_(() => talepYaz_(konu, metin, kayit)); }
    catch (h) { try { MailApp.sendEmail(Session.getEffectiveUser().getEmail(), konu, metin); } catch (e) {} }   /* kayıt kaybolmasın */
    try { pushGonder_(); } catch (e) {}
  }

  /* Claude'un haber ve hatırlatmaları: zamanlanmış görevler veri klasörüne "bildirim-kuyruk-….json" ({ "baslik": "…", "metin": "…" }) bırakır;
     10 dakikada bir buradan alınır, okuma uygulamasında talimat düğmesinde çıkar ve telefona bildirim gider. Dosya önce çöpe atılır ki aynı haber iki kez düşmesin. */
  /* MALİYE fiyat kaydı: pano kapalıyken de Kuveyt Türk fiyatları hafta içi 08-20 arası 10 dakikada bir kaydedilir
     (maliye-fiyat.json, son 35 gün). Pano açılınca maliyeFiyat ile alır, kendi fiyat geçmişine ekler. Yalnız banka fiyatı tutulur. */
  const MF_URL = 'https://wandering-sea-02f0.ubeydpolat.workers.dev/', MF_AD = 'maliye-fiyat.json', MF_K = ['gram_altin', 'gram_gumus', 'dolar', 'euro'];
  function maliyeFiyatOku_() { const f = dosya_('dosya_maliyefiyat', MF_AD); if (!f) return { L: [] }; try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return { L: Array.isArray(j.L) ? j.L : [] }; } catch (e) { return { L: [] }; } }
  function maliyeFiyat_() {
    const z = new Date(), g = Number(Utilities.formatDate(z, 'Europe/Istanbul', 'u')), s = Number(Utilities.formatDate(z, 'Europe/Istanbul', 'H'));
    if (g > 5 || s < 8 || s >= 20) return;
    const P = props_(), son = Number(P.getProperty('mf_son') || 0); if (z.getTime() - son < 9 * 6e4) return;
    P.setProperty('mf_son', String(z.getTime()));
    const y = UrlFetchApp.fetch(MF_URL, { muteHttpExceptions: true }); if (y.getResponseCode() !== 200) return;
    const F = (JSON.parse(y.getContentText()) || {}).fiyatlar; if (!F) return;
    const f = {}; for (const k of MF_K) { const q = F[k]; if (q && q.a > 0 && q.s >= q.a) f[k] = [q.a, q.s]; }
    if (!Object.keys(f).length) return;
    let dos = dosya_('dosya_maliyefiyat', MF_AD); const L = maliyeFiyatOku_().L, o = L.length ? L[L.length - 1] : null;
    if (o && JSON.stringify(o.f) === JSON.stringify(f)) return;   /* değişmemiş fiyat yazılmaz */
    L.push({ t: z.getTime(), f: f }); const L2 = L.filter(x => x.t >= z.getTime() - 35 * 864e5), m = JSON.stringify({ L: L2 });
    if (dos) dos.setContent(m); else { dos = klasor_().createFile(MF_AD, m, 'application/json'); P.setProperty('dosya_maliyefiyat', dos.getId()); }
  }
  /* MALİYE fırsat kontrolü (31.12.2026'da Hatimpsnolari'den taşındı): 10 dakikada bir, panonun Drive'daki kaydında duran satış/alım hedeflerini
     güncel fiyatlarla karşılaştırır; YENİ fırsatta e-posta gönderir ve telefonu çaldırır (ntfy). Kurallar panodakiyle aynıdır: makas varlığın
     sınırından genişse, alımda düşüşün yarısından büyükse ya da kademede düşüş makasın 2 katından azsa beklenir.
     Zil metninde yalnız varlık adı ve fırsat türü olur. Kanal adı gizlidir, depoya yazılmaz: veri klasöründeki maliye-zil.json
     { "kanal": "…", "dene": "1" }; dene değişince bir kez deneme zili gider. Eski 15 dakikalık maliyeKontrol tetikleyicisi ilk başarılı çalışmada kaldırılır. */
  const MALIYE_SAYFA = 'https://ubeydpolat.github.io/Kuranhatmi1/Maliye-temiz.html';
  const maliyePosta_ = (konu, metin) => MailApp.sendEmail(Session.getEffectiveUser().getEmail(), konu, metin + '\n\n— Hatim Panoları (Apps Script)');
  function maliyeZilAt_(kanal, metin) {
    try { return UrlFetchApp.fetch('https://ntfy.sh/', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, payload: JSON.stringify({ topic: kanal, title: 'MALİYE', message: metin, priority: 5 }) }).getResponseCode(); } catch (e) { return 0; }
  }
  /* Gönderilemeyen zil saklanır, sonraki çalışmada yeniden denenir; 2 saati geçen bırakılır (e-posta zaten gitmiştir) */
  function maliyeZil_(yeniler) {
    const P = props_(); let B = [], A = {};
    try { B = JSON.parse(P.getProperty('maliye_zil') || '[]'); } catch (e) {}
    try { const f = dosya_('dosya_maliyezil', 'maliye-zil.json'); if (f) { A = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; P.setProperty('dosya_maliyezil', f.getId()); } } catch (e) {}
    const kanal = /^[A-Za-z0-9_-]{16,64}$/.test(String(A.kanal || '')) ? A.kanal : '', dene = String(A.dene || '');
    if (kanal && dene && dene !== P.getProperty('maliye_zil_dene')) { const k = maliyeZilAt_(kanal, 'Deneme: zil çalışıyor'); P.setProperty('maliye_zil_sonuc', new Date().toISOString() + ' ' + k); if (k === 200) P.setProperty('maliye_zil_dene', dene); }
    const L = B.filter(x => Date.now() - x.t < 72e5).concat(yeniler.map(m => ({ t: Date.now(), m: m })));
    if (L.length && kanal && maliyeZilAt_(kanal, L.map(x => x.m).join('\n')) === 200) L.length = 0;
    if (L.length) P.setProperty('maliye_zil', JSON.stringify(L)); else if (B.length) P.deleteProperty('maliye_zil');
  }
  function maliyeFirsat_() {
    let S = null; try { S = JSON.parse(dosya_('dosya_maliye', 'maliye.json').getBlob().getDataAsString('UTF-8')).docs['maliye/durum']; } catch (e) {}
    if (!S || !S.hedefler || !Array.isArray(S.hedefler.h)) { maliyeZil_([]); return; }
    const url = String(S.kurUrl || MF_URL), P = props_();
    let F = null;
    try { const r = UrlFetchApp.fetch(url, { muteHttpExceptions: true }); if (r.getResponseCode() === 200) F = JSON.parse(r.getContentText()).fiyatlar; } catch (e) {}
    if (!F) {   // fiyat servisi 1 saat (6 deneme) boyunca cevap vermezse bir kez haber ver
      const n = Number(P.getProperty('maliye_hata') || 0) + 1;
      P.setProperty('maliye_hata', String(n));
      if (n === 6) maliyePosta_('MALİYE: fiyatlar alınamıyor', 'Fiyat servisi bir saattir cevap vermiyor:\n' + url + '\n\nPano: ' + MALIYE_SAYFA);
      maliyeZil_([]);
      return;
    }
    P.setProperty('maliye_hata', '0');
    const f = (n, d) => Number(n).toLocaleString('tr-TR', { maximumFractionDigits: d == null ? 2 : d });
    let onceki = {}; try { onceki = JSON.parse(P.getProperty('maliye_son') || '{}'); } catch (e) {}
    const aktif = {}, yeni = [], zil = [], simdi = Date.now();
    let tepe = {}; try { tepe = JSON.parse(P.getProperty('maliye_tepe') || '{}'); } catch (e) {}
    const yeniTepe = {};
    S.hedefler.h.forEach(h => {
      const q = F[h.k];
      if (!q || !(q.a > 0) || !(q.s >= q.a)) return;
      const mk = (q.s / q.a - 1) * 100, genis = mk > (h.mk || 100), b = h.birim || '';
      // Panonun son kaydından bu yana görülen en yüksek fiyat (kademeli alımın tepe noktası için).
      const tp = tepe[h.k] && tepe[h.k].t === S.hedefler.t ? tepe[h.k].p : 0;
      yeniTepe[h.k] = { t: S.hedefler.t, p: Math.max(tp, q.s) };
      let oldu = false;
      if (h.sat > 0 && q.a >= h.sat) {
        if (genis) return;   // makas geniş: panodaki gibi beklenir
        const k = h.k + ':sat:' + h.sat; aktif[k] = 1; oldu = true;
        if (!onceki[k]) zil.push(h.ad + ': satış fırsatı'), yeni.push('SATIŞ · ' + h.ad + '\nBozdurma fiyatı ' + f(q.a) + ' ₺ (hedef ' + f(h.sat) + ' ₺).' +
          (h.q > 0 ? '\nÖnerilen: yaklaşık ' + f(h.q) + ' ' + b + ' ≈ ' + f(h.q * q.a, 0) + ' ₺.' : '') + '\nMakas %' + f(mk, 1) + '.');
      } else if (h.al > 0 && q.s <= h.al) {
        // Panodaki gibi: makas genişse ya da düşüş oranının yarısından büyükse beklenir.
        if (genis || (h.ref > 0 && mk > (1 - q.s / h.ref) * 100 * 0.5)) return;
        const k = h.k + ':al:' + h.al; aktif[k] = 1; oldu = true;
        if (!onceki[k]) zil.push(h.ad + ': alım fırsatı'), yeni.push('ALIM · ' + h.ad + '\nAlış fiyatı ' + f(q.s) + ' ₺ (hedef ' + f(h.al) + ' ₺, son işlem ' + f(h.ref) + ' ₺).' +
          (h.t > 0 ? '\nÖnerilen: ' + f(h.t, 0) + ' ₺ ≈ ' + f(h.t / q.s) + ' ' + b + '.' : '') + '\nMakas %' + f(mk, 1) + '.');
      }
      // Zaman kademesi: satıştan bu yana belirlenen süre dolduysa (karar adımı makasa bakmaz).
      if (!oldu && h.zk && simdi >= h.zk.z && (h.zk.karar || (!genis && h.zk.t > 0))) {
        const k = h.k + ':zk:' + h.zk.z; aktif[k] = 1; oldu = true;
        if (!onceki[k]) zil.push(h.ad + (h.zk.karar ? ': karar zamanı' : ': geri alım zamanı')), yeni.push(h.zk.karar
          ? 'KARAR ZAMANI · ' + h.ad + '\nSatıştan sonraki zaman kademeleri tamamlandı; kalan tutar için panoda karar ver.'
          : 'ZAMAN KADEMESİ ' + h.zk.asama + ' · ' + h.ad + '\nSatıştan bu yana belirlenen süre doldu. Önerilen: ' + f(h.zk.t, 0) + ' ₺ ≈ ' +
            f(h.zk.t / q.s) + ' ' + b + ' (alış ' + f(q.s) + ' ₺).\nMakas %' + f(mk, 1) + '.');
      }
      // Kademeli alım: tepe noktasından düşüş kademesi geldiyse (kademe düşüşü makasın en az 2 katı olmalı, panodaki gibi).
      if (!oldu && h.gk && Array.isArray(h.gk.d)) {
        const yeniZirve = yeniTepe[h.k].p > h.gk.p, n = yeniZirve ? 0 : h.gk.n, p = yeniZirve ? yeniTepe[h.k].p : h.gk.p;
        const d = h.gk.d[n], t = h.gk.t[n];
        if (d > 0 && t > 0 && q.s <= p * (1 - d / 100) && d >= mk * 2) {
          const k = h.k + ':gk:' + p + ':' + n; aktif[k] = 1;
          if (!onceki[k]) zil.push(h.ad + ': kademeli alım fırsatı'), yeni.push('KADEMELİ ALIM ' + (n + 1) + ' · ' + h.ad + '\nTepe ' + f(p) + ' ₺, şimdi ' + f(q.s) + ' ₺ (−%' + f(d, 1) + ' kademesi geldi).' +
            '\nÖnerilen: ' + f(t, 0) + ' ₺ ≈ ' + f(t / q.s) + ' ' + b + '.\nMakas %' + f(mk, 1) + '.');
        }
      }
    });
    P.setProperty('maliye_tepe', JSON.stringify(yeniTepe));
    P.setProperty('maliye_son', JSON.stringify(aktif));
    maliyeZil_(zil);
    if (yeni.length) maliyePosta_('MALİYE: ' + yeni.length + ' yeni fırsat', yeni.join('\n\n') +
      '\n\nAyrıntılar ve işlemi kaydetmek için pano: ' + MALIYE_SAYFA +
      '\n\nBu, kendi belirlediğin kurallara göre yapılan bir hesaptır; yatırım tavsiyesi değildir.');
    /* yeni kontrol baştan sona çalıştı: eski tetikleyici kalkar ki aynı fırsat iki kez yazılmasın */
    if (!P.getProperty('maliye_devir')) { ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'maliyeKontrol') ScriptApp.deleteTrigger(t); }); P.setProperty('maliye_devir', '1'); }
  }
  function kuyruk_() {
    const ara = () => klasor_().searchFiles('title contains "bildirim-kuyruk" and trashed = false');
    return ara().hasNext() ? IC.kilitle_(() => kuyrukAl_(ara())) : 0;   /* kilit: 10 dakikalık çalışma ile uygulamanın sorusu aynı dosyayı iki kez almasın */
  }
  /* Uygulama açıkken dakikada bir sorar (talepListe say): bekleyen haber 10 dakikalık sırayı beklemeden alınır */
  function kuyrukHemen_() {
    const c = CacheService.getScriptCache(); if (c.get('kuyruk_an')) return; c.put('kuyruk_an', '1', 12);
    try { kuyruk_(); } catch (e) {}
    try { yenilikKuyruk_(); } catch (e) {}
  }
  /* talepZil: Claude dosyayı bırakınca kapıyı çalar (kod/zil.sh), uygulama kapalı olsa da haber beklemeden alınır. Herkese açıktır, zararsızdır:
     hiçbir yazı almaz, yalnız veri klasöründe zaten duran dosyayı sırasından önce aldırır (no, is: talimatBasladi_); 5 saniyede birden sık çalınırsa bakılmaz. al: alınan dosya */
  function zil_(no, is) {
    if (no) return talimatBasladi_(no, is);
    const c = CacheService.getScriptCache(); if (c.get('kuyruk_zil')) return { ok: true, al: 0 }; c.put('kuyruk_zil', '1', 5);
    let n = 0; try { n = kuyruk_() || 0; } catch (e) {}
    try { yenilikKuyruk_(); } catch (e) {}
    return { ok: true, al: n };
  }
  /* Sohbetten yayınlanan ya da kapatılan işin uygulamada açık kalan sorusu kapanır (10 dakikada bir) */
  function onayTemizle_() {
    const a = props_().getProperty('github_yayin'), acik = t => t.onay && !t.onay.c && t.onay.pr; if (!a) return;
    const B = {}; talepOku_().filter(acik).slice(0, 10).forEach(t => { try { const g = gh_('/pulls/' + t.onay.pr, a); if (g.kod === 200 && g.j.state !== 'open') B[t.id] = 1; } catch (e) {} });
    if (Object.keys(B).length) IC.kilitle_(() => { const L = talepOku_(true); L.forEach(t => { if (B[t.id] && acik(t)) { t.onay.c = 'eski'; t.gor = true; } }); talepKaydet_(L); });
  }
  function kuyrukAl_(it) {
    let n = 0;
    while (it.hasNext() && n < 10) {
      const f = it.next(); if (!/^bildirim-kuyruk.*\.json$/.test(f.getName()) || f.isTrashed()) continue; n++;
      let j = null; try { j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
      try { f.setTrashed(true); } catch (e) { continue; }
      /* { "kapat": "<iş>" }: soru sohbette cevaplandı, uygulamadaki eşi kapanır ki aynı şey iki kez sorulmasın */
      const kp = String(j && j.kapat || '');
      if (/^cmsg_[A-Za-z0-9]{10,90}$/.test(kp)) try { IC.kilitle_(() => { const L = talepOku_(true); L.forEach(t => { if (t.onay && !t.onay.c && t.onay.is === kp) { t.onay.c = 'eski'; t.gor = true; } }); talepKaydet_(L); }); } catch (e) {}
      const konu = String(j && j.baslik || '').trim(); if (!konu) continue;
      const o = onayAl_(j); if (o && o.bitmis) continue;   /* sıra gelene dek sohbetten yayınlanmış: artık sorulmaz */
      /* aynı işin yeni sorusu gelince eskisi kapanır: eski kartla yeni iş onaylanamaz */
      if (o) try { IC.kilitle_(() => { const L = talepOku_(true); L.forEach(t => { if (t.onay && !t.onay.c && (t.onay.is === o.is || (o.pr && t.onay.pr === o.pr))) { t.onay.c = 'eski'; t.gor = true; } }); talepKaydet_(L); }); } catch (e) {}
      bildir_('📌 ' + konu, String(j.metin || ''), { tur: 'gorev', onay: o, git: o && o.pr ? '' : gitAl_(j.git), mana: manaAl_(j.mana), is: talimatIs_(j.is), ts: talimatCevap_(j.is) });   /* git: haberin altındaki "Oraya git" düğmesinin yeri (oku/git.js) */
    }
    return n;
  }

  /* Yenilik kartı kararı sohbetten: kullanıcı Claude'daki karar kartında "Göster" ya da "Gösterme" deyince veri klasörüne
     "yenilik-karar-….json" ({ "id": "n:…", "karar": "göster" | "gösterme" }) bırakılır; 10 dakikada bir buradan alınıp Bekleyenler'deki
     kararla aynı kayda (oku_yenilik) yazılır. Yalnız GitHub'daki yenilik.json'da olan ve daha karar verilmemiş kimlik kabul edilir:
     önce hangi taraftan karar verildiyse o geçerlidir. Başka her içerik yazılmadan çöpe atılır. */
  const YN_ADRES = 'https://raw.githubusercontent.com/ubeydpolat/Kuranhatmi1/main/panolar/oku/yenilik.json';
  function yenilikKuyruk_() {
    const it = klasor_().searchFiles('title contains "yenilik-karar" and trashed = false'), D = [];
    while (it.hasNext() && D.length < 20) { const f = it.next(); if (/^yenilik-karar-[a-z0-9-]{1,80}\.json$/.test(f.getName())) D.push(f); }
    if (!D.length) return;
    const r = UrlFetchApp.fetch(YN_ADRES + '?t=' + Date.now(), { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return;   /* liste alınamadı: dosyalar kalır, 10 dakika sonra yeniden bakılır */
    const bilinen = {}; JSON.parse(r.getContentText()).forEach(x => { if (!x.eski) bilinen[x.id] = 1; });
    D.forEach(f => {
      let j = null; try { if (f.getSize() < 1000) j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
      const id = j && typeof j.id === 'string' ? j.id : '', ac = j && { 'göster': 1, 'gösterme': 0 }[j.karar];
      if (/^n:[a-z0-9-]{3,60}$/.test(id) && bilinen[id] === 1 && (ac === 1 || ac === 0)) yenilikKarar_(id, ac, true);
      f.setTrashed(true);
    });
  }

  // ===================== Talepler (giriş sayfasındaki Talepler kutusu) =====================
  /* talepler.json: yöneticiye bildirilen her işlem (yeni kayıt, hatim bırakma, bırakma isteği, ortak okuma) burada da tutulur.
     Giriş sayfası şifreyle okur (talepListe) ve işaretler (talepIsle: gor | bitti | sil | hepsiGor). Hiçbir kayıt silinmez:
     dosya 600'ü geçince en eski 200 kayıt (görülmüş ve halledilmiş olanlar) talepler-arsiv-N.json dosyasına taşınır. */
  const TALEP_DOSYA = 'talepler.json';
  function talepDosyasi_(olustur) {
    let f = dosya_('dosya_talepler', TALEP_DOSYA);
    if (!f && olustur) f = klasor_().createFile(TALEP_DOSYA, '[]', 'application/json');
    if (f) props_().setProperty('dosya_talepler', f.getId());
    return f;
  }
  /* kesin: yazmadan önceki okuma; dosya okunamazsa hata verir ki eski kayıtların üstüne boş liste yazılmasın */
  function talepOku_(kesin) { const f = talepDosyasi_(false); if (!f) return []; try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8') || '[]'); if (!Array.isArray(j)) throw new Error('Bildirim dosyası bozuk'); return j; } catch (e) { if (kesin) throw e; return []; } }
  const arsivSay_ = () => +(props_().getProperty('talep_arsiv') || 0);
  const arsivAd_ = n => 'talepler-arsiv-' + n + '.json';
  function talepKaydet_(L) {
    if (L.length > 600) {
      try {
        const E = L.filter(t => t.gor && t.bitti).slice(-200);
        if (E.length === 200) { const n = arsivSay_() + 1; klasor_().createFile(arsivAd_(n), JSON.stringify(E), 'application/json'); props_().setProperty('talep_arsiv', String(n)); L = L.filter(t => E.indexOf(t) < 0); }
      } catch (e) {}   /* arşiv yazılamazsa kayıtlar yerinde kalır */
    }
    talepDosyasi_(true).setContent(JSON.stringify(L));
  }
  function talepYaz_(konu, metin, kayit) {
    kayit = kayit || {};
    const tur = kayit.tur || (/^🙋/.test(konu) ? 'talep' : /^🚪/.test(konu) ? 'birak' : /^👥/.test(konu) ? 'ortak' : 'kayit');
    const L = talepOku_(true);
    L.unshift({ id: 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: new Date().toISOString(), tur: tur,
      pano: kayit.pano || '', isim: String(kayit.isim || '').slice(0, 80), yer: String(kayit.yer || '').slice(0, 200),
      konu: String(konu || '').slice(0, 160), metin: String(metin || '').slice(0, kayit.mana ? 5000 : 1500), gor: false, bitti: !(tur === 'talep' || tur === 'aksaklik') });
    if (kayit.git) L[0].git = kayit.git; if (kayit.onay) L[0].onay = kayit.onay; if (kayit.mana) L[0].mana = kayit.mana; if (kayit.yz) L[0].yz = kayit.yz; if (kayit.is) L[0].is = kayit.is; if (kayit.ts) L[0].ts = kayit.ts;   /* yz: okuyucunun yazdığı mesajın numarası (silinince bildirimi de kalkar) · is: haberi bırakan iş, ts: cevapladığı talimat (TALIMAT_DOSYA) */
    talepKaydet_(L);
  }
  /* Hareket: yalnız bilgi ekranına yazılır (ortak okumada yer alma/bırakma, yeni kayıt) */
  function hareket_(konu, kayit, gor) {
    try {
      IC.kilitle_(() => {
        talepYaz_(konu, (kayit && kayit.metin) || '', kayit);
        if (gor) { const L = talepOku_(true); if (L[0]) { L[0].gor = true; talepKaydet_(L); } }
      });
      if (!gor) pushGonder_();
    } catch (e) {}
  }
  /* Girişler: okuma uygulamasını açan her kişi günde bir kez okuma-giris.json'a yazılır (ad → ilk, son, sayı) */
  const GIRIS_DOSYA = 'okuma-giris.json';
  function girisDosyasi_(olustur) {
    let f = dosya_('dosya_okugiris', GIRIS_DOSYA);
    if (!f && olustur) f = klasor_().createFile(GIRIS_DOSYA, '{}', 'application/json');
    if (f) props_().setProperty('dosya_okugiris', f.getId());
    return f;
  }
  function girisOku_() { const f = girisDosyasi_(false); if (!f) return {}; try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) { return {}; } }
  function giris_(b) {
    const ad = adTemiz(b.ad); if (!ad || ad.length < 2) return { ok: true };
    const yeni = !!b.yeni, kayitsiz = !!b.kayitsiz, k = hsLow(ad);
    const gun = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMdd'), c = CacheService.getScriptCache(), ck = 'gr_' + gun + '_' + Utilities.base64EncodeWebSafe(k).slice(0, 80) + (yeni ? '_y' : '');
    /* y: uygulama nasıl açılıyor (p: Android uygulaması yüklü, a: ana ekrana eklenmiş, t: tarayıcı), v: Android uygulamasının sürümü */
    const y = /^[pat]$/.test(String(b.y || '')) ? String(b.y) : '', v = y === 'p' && /^\d{1,4}(\.\d{1,4}){0,3}$/.test(String(b.v || '')) ? String(b.v) : '';
    const sayildi = !!c.get(ck), cy = ck + '_' + y;
    if (sayildi && (!y || c.get(cy))) return { ok: true };
    c.put(ck, '1', 21600); if (y) c.put(cy, '1', 21600);
    return IC.kilitle_(() => {
      const M = girisOku_(), now = new Date().toISOString(), x = M[k] || { ad: ad, ilk: now, n: 0 };
      x.ad = ad; x.son = now; if (!sayildi) x.n = (x.n || 0) + 1; if (y) { x.yk = x.yk || {}; x.yk[y] = v ? { t: now, v: v } : { t: now }; } x.ks = kayitsiz ? 1 : 0; M[k] = x;
      const sinir = Date.now() - 90 * 864e5;   /* 90 günden eski girişler silinir */
      Object.keys(M).forEach(y => { if (Date.parse(M[y].son) < sinir) delete M[y]; });
      girisDosyasi_(true).setContent(JSON.stringify(M));
      if (yeni) hareket_('🆕 Yeni kayıt – ' + ad, { tur: 'kayit', isim: ad, metin: 'Okuma uygulamasında Kayıt Ol ile kayıt oldu' + (b.tel ? ' (' + String(b.tel).replace(/[^0-9 +]/g, '').slice(0, 20) + ')' : '') + '. Henüz hatimden yer almadı.' });
      return { ok: true };
    });
  }
  /* Oturumlar: okuma uygulaması açıkken (yeral.js) belli aralıklarla, ve uygulama arka plana geçince gönderilir;
     her kişinin günlük og (oturumlar) dizisinde {b: başlangıç ms, s: son görülme ms} tutulur → giriş-çıkış saati ve geçirilen süre. */
  function oturum_(b) {
    const ad = adTemiz(b.ad); if (!ad || ad.length < 2) return { ok: true };
    const bas = +b.b, simdi = +b.s || Date.now();
    if (!(bas > 0) || !(simdi >= bas) || simdi - bas > 6 * 3600e3) return { ok: true };   /* saçma/çok uzun değer yok say */
    const k = hsLow(ad), gun = Utilities.formatDate(new Date(bas), 'Europe/Istanbul', 'yyyyMMdd');
    return IC.kilitle_(() => {
      const M = girisOku_(), now = new Date(simdi).toISOString(), x = M[k] || { ad: ad, ilk: now, n: 0 };
      x.ad = ad; x.son = now; M[k] = x;
      x.og = x.og || {};
      const G = x.og[gun] = x.og[gun] || [], onceki = G[G.length - 1];
      if (onceki && onceki.b === bas) onceki.s = simdi;   /* aynı oturumun devamı (heartbeat ya da kapanış) */
      else { G.push({ b: bas, s: simdi }); if (G.length > 40) G.splice(0, G.length - 40); }
      const gunler = Object.keys(x.og).sort(); if (gunler.length > 10) gunler.slice(0, gunler.length - 10).forEach(g => delete x.og[g]);
      girisDosyasi_(true).setContent(JSON.stringify(M));
      return { ok: true };
    });
  }
  /* Bugün → "Uygulamayı kullananlar": son 90 günde girenler [{ ad, y: p | a | t | '' (henüz bilinmiyor), v }]; birden çok telefonu olanda en ileri olan (p, a, t) sayılır */
  function kullanan_() {
    const M = girisOku_(), sinir = Date.now() - 90 * 864e5;
    return Object.keys(M).filter(k => Date.parse(M[k].son) >= sinir).map(k => {
      const Y = M[k].yk || {}, y = ['p', 'a', 't'].filter(z => Y[z] && Date.parse(Y[z].t) >= sinir)[0] || '';
      return { ad: M[k].ad, y: y, v: (y && Y[y].v) || '' };
    }).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
  }
  /* Bilgi ekranı listesi: talepler + son 3 günün girişleri (oturum varsa giriş-çıkış saati ve süresiyle) ve "Okudum" işaretleri, en yeni üstte */
  function bilgiListe_() {
    const L = talepOku_().filter(t => t.tur !== 'genc'), sinir = Date.now() - 3 * 864e5, PA = { kuran: "Kur'an", kuran30: 'Aylık', kuranhf: 'Haftalık', ucaylar: 'Üç Aylar', cevsen: 'Cevşen', hizbk: "Hizbü'l-Kur'an" };
    try {
      const M = girisOku_();
      Object.keys(M).forEach(k => {
        const x = M[k], og = x.og || {}; let varOg = false;
        Object.keys(og).forEach(g => (og[g] || []).forEach((o, i) => {
          if (!(o.s >= sinir)) return; varOg = true;
          const sn = Math.max(0, Math.round((o.s - o.b) / 1000));
          L.push({ id: 'g' + k + '_' + g + '_' + i, t: new Date(o.b).toISOString(), tur: 'giris', pano: '', isim: x.ad, yer: '', konu: '👋 ' + x.ad + ' uygulamaya girdi', metin: '', gor: true, bitti: true, cikis: new Date(o.s).toISOString(), sn: sn });
        }));
        if (!varOg) { const t = Date.parse(x.son); if (t >= sinir) L.push({ id: 'g' + k, t: x.son, tur: 'giris', pano: '', isim: x.ad, yer: '', konu: '👋 ' + x.ad + (x.ks ? ' (henüz yeri yok)' : '') + ' uygulamaya girdi', metin: 'İlk giriş: ' + x.ilk.slice(0, 10) + ' · Toplam ' + x.n + ' gün', gor: true, bitti: true }); }
      });
    } catch (e) {}
    try {
      const f = dosya_('dosya_okukayit_h', 'okuma-kayit.json');
      if (f) { props_().setProperty('dosya_okukayit_h', f.getId());
        const O = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {};
        Object.keys(O).forEach(k => { const x = O[k]; if (!x || !(x.t >= sinir)) return;
          L.push({ id: 'o' + k, t: new Date(x.t).toISOString(), tur: 'okudum', pano: x.pano || '', isim: x.ad || '', yer: (PA[x.pano] || '') + (x.yer ? ' · ' + x.yer : ''), konu: (x.ad || '') + ' okudu', gs: isaretBas_(k.split('|')[2], +x.e || 0), ge: +x.e || 0, metin: '', gor: true, bitti: true }); }); }
    } catch (e) {}
    L.sort((a, b) => String(b.t).localeCompare(String(a.t)));
    return L.filter((t, i) => i < 700 || !t.bitti);
  }
  /* Yöneticinin uygulamadan yazdığı talimat (oku/talimat.js) Claude projesindeki "Uygulamadan talimat" görevine iletilir; görev hemen
     yeni bir sohbette başlar. Göreve özel anahtarı yönetici uygulamadan bir kez girer: yalnız Script Properties'te durur, hiçbir cevapta
     geri verilmez. Buraya yalnız yönetici şifresi doğrulandıktan sonra gelinir (talep_).
     talepClaudeKur { a: anahtar } kaydeder ("" siler) · talepClaude { m: yazı, i: kimlik, kt + ky + is: kayıtta görünecek yazı, yeri, varsa işi } gönderir; m yoksa yalnız { kurulu } döner. */
  const CLAUDE_GOREV = 'https://api.anthropic.com/v1/claude_code/routines/trig_01VTs5HbjXTPrJXTrUTG4ySq/fire';
  function claudeGonder_(a, m) {
    return UrlFetchApp.fetch(CLAUDE_GOREV, { method: 'post', contentType: 'application/json', payload: JSON.stringify({ text: m }), muteHttpExceptions: true,
      headers: { Authorization: 'Bearer ' + a, 'anthropic-version': '2023-06-01', 'anthropic-beta': 'experimental-cc-routine-2026-04-01' } }).getResponseCode();
  }
  /* Gönderilen talimatların kaydı (2027-01-01, kullanıcı istedi: ulaştığını, yapılmaya başladığını ve ne yazdığını görsün). Her kayıt:
     { no, t, m: yazdığı, y: yeri, d: ulasti | basladi | cevap, dt: o hâlin anı, is: işi yapan sohbet }.
     talepClaude'da kt (görünecek yazı) varsa kaydedilir, yazının sonuna "[Talimat no: …]" eklenir; Claude işe başlayınca bu numarayla haber verir
     (kod/basladi.sh → talepZil { no, is }). Numara tahmin edilemez, yalnız hâli ve işi değiştirir, hiçbir yazı almaz ya da vermez.
     O işin haberi gelince (kuyrukAl_) talimat "cevap" olur ve yazısı haberin üstünde görünür. Son bir günün bitmemişleri ayrıca ayarda durur
     (talimat_acik): uygulama sık sorar, her seferinde dosya açılmasın. */
  const TALIMAT_DOSYA = 'talimatlar.json';
  const talimatIs_ = x => /^cmsg_[A-Za-z0-9]{10,90}$/.test(String(x || '')) ? String(x) : '';
  function talimatOku_() { const f = dosya_('dosya_talimat', TALIMAT_DOSYA); if (!f) return []; const j = JSON.parse(f.getBlob().getDataAsString('UTF-8') || '[]'); if (!Array.isArray(j)) throw new Error('Talimat dosyası bozuk'); return j; }
  function talimatYaz_(L) {
    let f = dosya_('dosya_talimat', TALIMAT_DOSYA); if (!f) f = klasor_().createFile(TALIMAT_DOSYA, '[]', 'application/json');
    props_().setProperty('dosya_talimat', f.getId()); L = L.slice(0, 150); f.setContent(JSON.stringify(L));
    props_().setProperty('talimat_acik', JSON.stringify(L.filter(x => x.d !== 'cevap').slice(0, 5).map(x => ({ t: x.t, m: x.m.slice(0, 160), d: x.d, dt: x.dt, is: x.is }))));
  }
  function talimatAcik_() { try { return (JSON.parse(props_().getProperty('talimat_acik')) || []).filter(x => Date.now() - Date.parse(x.t) < 864e5); } catch (e) { return []; } }
  function talimatEkle_(no, m, y, is) {
    const t = new Date().toISOString(), L = talimatOku_();
    L.unshift({ no: no, t: t, m: m.slice(0, 1500), y: String(y || '').trim().slice(0, 300), d: 'ulasti', dt: t, is: talimatIs_(is) }); talimatYaz_(L);
  }
  function talimatBasladi_(no, is) {
    no = String(no); if (!/^[0-9a-f]{32}$/.test(no)) return { ok: false };
    return IC.kilitle_(() => {
      const L = talimatOku_(), x = L.filter(y => y.no === no)[0]; if (!x || x.d !== 'ulasti') return { ok: !!x };
      x.d = 'basladi'; x.dt = new Date().toISOString(); x.is = talimatIs_(is) || x.is; talimatYaz_(L); return { ok: true };
    });
  }
  /* işin haberi geldi: bekleyen talimatları kapanır. Dönen: son talimatın yazısı (bir günden eskiyse boş: haber onunla ilgili olmayabilir) */
  function talimatCevap_(is) {
    is = talimatIs_(is); if (!is) return '';
    try { return IC.kilitle_(() => {
      const L = talimatOku_(), B = L.filter(x => x.is === is), A = B.filter(x => x.d !== 'cevap'), x = B[0]; if (!x) return '';
      if (A.length) { A.forEach(y => { y.d = 'cevap'; y.dt = new Date().toISOString(); }); talimatYaz_(L); }
      return Date.now() - Date.parse(x.t) < 864e5 ? x.m.slice(0, 300) : '';
    }); } catch (e) { return ''; }
  }
  function claude_(b) {
    const P = props_();
    if (b.op === 'talepClaudeKur') {
      const a = String(b.a || '').replace(/\s+/g, '');
      if (!a) { P.deleteProperty('claude_talimat'); return { kurulu: 0 }; }
      if (!/^sk-ant-[A-Za-z0-9_-]{20,400}$/.test(a)) return { hata: 'Bu yazı anahtara benzemiyor. Anahtar “sk-ant-” ile başlar.' };
      P.setProperty('claude_talimat', a); return { kurulu: 1 };
    }
    const a = P.getProperty('claude_talimat'), m = String(b.m || '').trim().slice(0, 20000);
    if (!m || !a) return { kurulu: a ? 1 : 0, yayin: P.getProperty('github_yayin') ? 1 : 0 };
    /* cevap telefona ulaşmayıp yeniden gönderilirse aynı talimat ikinci kez başlatılmaz */
    const c = CacheService.getScriptCache(), ck = 'cltl_' + String(b.i || '').replace(/[^a-z0-9]/gi, '').slice(0, 40);
    return IC.kilitle_(() => {
      if (c.get(ck)) return { kurulu: 1, gitti: 1, tl: talimatAcik_() };
      const kt = String(b.kt || '').trim(), no = kt ? Utilities.getUuid().replace(/-/g, '') : '';
      const kod = claudeGonder_(a, m + (no ? '\n\n[Talimat no: ' + no + ']' : ''));
      if (kod === 200) { c.put(ck, '1', 21600); if (no) try { talimatEkle_(no, kt, b.ky, b.is); } catch (e) {} return { kurulu: 1, gitti: 1, tl: talimatAcik_() }; }
      return { kurulu: 1, hata: kod === 401 ? 'Anahtar geçersiz, yeniden girilmesi gerekiyor.' : kod === 429 ? 'Claude kullanım sınırı doldu, biraz sonra yeniden deneyin.' : 'Claude şu an almadı (' + kod + '), biraz sonra yeniden deneyin.' };
    });
  }
  /* Yönetici kendi sesiyle okur (kendi-sesim/, 2026-12-30 kullanıcı istedi): yapay sesin yanlış okuduğu kelimeleri düzeltmek için.
     Okunacak liste veri klasöründeki KS_LISTE'dir, Claude yazar: { id, is: işin numarası, bilgi, L: [{ id, ar, tr, konu, not, ay }] }.
     talepKendiSes {} listeyi verir · { v: mp3 (base64), i: kimlik, l: liste, n: kaç okuyuş } kaydı aynı klasöre kendi-ses-<liste>-<kimlik>.mp3
     diye yazar, listeyi bırakan işe haber gider. t: 1 ile aynı işler "Dinle ve düzelt" turu içindir (KS_TUR; z: işaret ve notların yazısı). Buraya yalnız yönetici şifresi doğrulandıktan sonra gelinir (talep_). */
  const KS_LISTE = 'kendi-sesim-liste.json', KS_TUR = 'kendi-sesim-tur.json', KS_BOY = 15e6;
  /* "Okunuşu düzelt"in cevabı (31.12.2026, kullanıcı istedi: düzeltmeyi yapay ses nasıl okuyor, kitaba konmadan orada dinlesin). Seslendirme işi
     numuneleri veri klasörüne okunus-numune-<ad>.json diye bırakır: { id, is, L: [{ kod, s, ix, off, len, metin, sy, n, v, t0, t1, not, ses: mp3 base64 }] }
     (yapan araç proje klasöründe okunus-duzelt/numune.py). talepKendiSes { nu: 1 } hepsini verir · { nu: 1, id, c: [{ d: iyi | olmadı, n: not }] } cevabı işe
     (is) iletir, sonra dosyayı çöpe atar. Biçimi bozuk ya da iletilemeyen dosya yerinde kalır. */
  function numune_(b) {
    const L = [], it = klasor_().searchFiles('title contains "okunus-numune" and trashed = false'); let boy = 0;
    while (it.hasNext() && L.length < 10) {
      const f = it.next(); if (f.isTrashed() || !/^okunus-numune-[a-z0-9-]{1,60}\.json$/.test(f.getName()) || (boy += f.getSize()) > 12e6) continue;
      try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); if (/^[a-z0-9-]{1,60}$/.test(j.id || '') && /^cmsg_[A-Za-z0-9]{10,90}$/.test(j.is || '') && Array.isArray(j.L) && j.L.length) L.push([f, j]); } catch (e) {}
    }
    if (!b.id) return { ok: true, L: L.map(x => x[1]) };
    const x = L.filter(y => y[1].id === b.id)[0]; if (!x) return { ok: true, yok: 1 };   /* cevabı daha önce gitmiş */
    const C = Array.isArray(b.c) ? b.c : [], m = x[1].L.map((y, i) => { const c = C[i] || {}, d = c.d === 'iyi' ? 'iyi' : c.d === 'olmadı' ? 'olmadı' : 'işaretlenmedi', n = String(c.n || '').trim().slice(0, 500); return (i + 1) + '. ' + String(y.metin || '').slice(0, 200) + ' [' + y.kod + ' s=' + y.s + ', kayıt ' + y.n + ']: ' + d + (n ? ' (' + n + ')' : ''); }).join('\n');
    const h = claude_({ op: 'talepClaude', i: 'nu' + b.id, m: 'Uygulamadan cevap\n\nİş: ' + x[1].is + '\nKullanıcı düzelttiği okunuşların numunesini (' + b.id + ') dinledi:\n' + m });
    if (!h.gitti) return { error: h.hata || 'Doğrudan gönderme kurulu değil. Mesajlar düğmesinden kurabilirsiniz.' };
    try { x[0].setTrashed(true); } catch (e) {} return { ok: true };
  }
  function kendiSes_(b) {
    if (b.nu) return numune_(b);
    const t = !!b.t, f = dosya_(t ? 'dosya_kendisestur' : 'dosya_kendises', t ? KS_TUR : KS_LISTE); let L = null; try { if (f) L = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
    if (!b.v) return t ? { ok: true, tur: L } : { ok: true, liste: L };
    const tz = x => String(x || '').replace(/[^a-z0-9-]/g, '').slice(0, 40), i = tz(b.i), l = tz(b.l), v = String(b.v); if (!i || !l || v.length > KS_BOY * 4 / 3) return { error: 'Kayıt gönderilemeyecek kadar uzun.' };
    const y = Utilities.base64Decode(v); if (y.length < 30 || y[0] !== 73 || y[1] !== 68 || y[2] !== 51) return { error: 'Kayıt okunamadı.' };   /* "ID3" ile başlar */
    const ad = 'kendi-ses-' + l + '-' + i + '.mp3';
    IC.kilitle_(() => { if (!klasor_().getFilesByName(ad).hasNext()) klasor_().createFile(Utilities.newBlob(y, 'audio/mpeg', ad)); });   /* cevabı telefona ulaşmamış ikinci istek dosyayı çoğaltmaz */
    const z = t ? ' Tur: ' + l + '\n' + String(b.z || '').slice(0, 6000) : '';
    let h = {}; const is = L && L.id === l && /^cmsg_[A-Za-z0-9]{10,90}$/.test(L.is || '') ? L.is : '';
    if (is) try { h = claude_({ op: 'talepClaude', i: 'ks' + i, m: 'Uygulamadan cevap\n\nİş: ' + is + '\nKullanıcı "Sesimle düzelt" bölümünden ' + Math.max(0, Math.floor(+b.n) || 0) + ' okuyuş gönderdi.' + z + '\nDosya: ' + ad + ' (Drive, Hatim Panoları Veri)' }); } catch (e) {}
    return { ok: true, haber: h.gitti ? 1 : 0 };
  }
  /* Claude'un onay soruları (CLAUDE.md "Uygulamadan onay"): kuyruk dosyasındaki soru, ait olduğu işle (is) birlikte 📌 kaydına yazılır.
     Yayın sorusunda pr + sha da vardır: "Uygulamada aç"a basınca birleştirmeyi Claude değil, yöneticinin kendi GitHub anahtarıyla bu sunucu yapar;
     yalnız sorulan sürüm (sha) birleşir, iş sonradan değiştiyse yayınlanmaz. Yayın dışındaki cevap Claude'a yazı olarak iletilir.
     Anahtar yalnız Script Properties'te durur, hiçbir cevapta geri verilmez. Bir soru yalnız bir kez cevaplanır (onay.c: evet | hayir | eski). */
  const GH_DEPO = 'https://api.github.com/repos/ubeydpolat/kuranhatmi1';
  function gh_(yol, a, method, veri) {
    const o = { method: method || 'get', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + a, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' } };
    if (veri) { o.contentType = 'application/json'; o.payload = JSON.stringify(veri); }
    const y = UrlFetchApp.fetch(GH_DEPO + yol, o); let j = {}; try { j = JSON.parse(y.getContentText()) || {}; } catch (e) {}
    return { kod: y.getResponseCode(), j: j };
  }
  /* "Oraya git" yeri: panolar/ klasörüne göre adres; başka siteye gidemez. Geçersizse boş */
  function gitAl_(g) { g = String(g || ''); return g.length <= 200 && /^[a-z-]+\/[\w\-.\/?=&%#+]*$/.test(g) && !/\.\.|\/\//.test(g) ? g : ''; }
  /* Kitaptan sorulan mananın cevabı (CLAUDE.md "Kitaptan soru"): kuyruk dosyasındaki "mana" alanı sorunun kendisini, kaynak sayfaları ve cevabı
     okuyan yapay sesin dosya adını taşır. Ses veri klasöründedir, internette durmaz; yalnız yönetici şifresiyle verilir (talepManaSes { id }). */
  const MANA_SES = /^mana-ses-[a-z0-9-]{1,60}\.mp3$/;
  function manaAl_(m) {
    if (!m || typeof m !== 'object') return null;
    const y = (x, n) => String(x || '').trim().slice(0, n), o = { s: y(m.s, 1000), y: y(m.y, 160), m: y(m.m, 600) };
    if (MANA_SES.test(m.ses || '')) o.ses = m.ses;
    o.kay = (Array.isArray(m.kay) ? m.kay : []).slice(0, 8).map(k => ({ y: y(k && k.y, 80), git: gitAl_(k && k.git) })).filter(k => k.y && k.git);
    return o;
  }
  function manaSes_(b) {
    const t = talepOku_().filter(x => x.id === String(b.id || ''))[0], ad = t && t.mana && t.mana.ses; if (!MANA_SES.test(ad || '')) return { yok: 1 };
    const it = klasor_().getFilesByName(ad); while (it.hasNext()) { const f = it.next(); if (!f.isTrashed() && f.getSize() < 12e6) return { ok: true, v: Utilities.base64Encode(f.getBlob().getBytes()) }; }
    return { yok: 1 };
  }
  function onayAl_(j) {
    const s = String(j.soru || '').trim().slice(0, 300), is = String(j.is || '');
    if (!s || !/^cmsg_[A-Za-z0-9]{10,90}$/.test(is)) return null;
    if (j.pr === undefined && j.sha === undefined) return { s: s, is: is };
    const pr = Math.floor(+j.pr), sha = String(j.sha || '');
    if (!(pr > 0) || !/^[0-9a-f]{40}$/.test(sha)) return null;   /* eksik yayın sorusu düğmesiz, düz haber olarak kalır */
    const o = { s: s, is: is, pr: pr, sha: sha, dg: String(j.degisiklik || '').replace(/\s+/g, ' ').trim().slice(0, 300) }, a = props_().getProperty('github_yayin'), gt = gitAl_(j.git); if (gt) o.git = gt;
    if (a) try { const g = gh_('/pulls/' + pr, a); if (g.kod === 200) { o.ad = String(g.j.title || '').slice(0, 160); if (g.j.state !== 'open') o.bitmis = 1; } } catch (e) {}
    return o;
  }
  function githubKur_(b) {
    const P = props_(), a = String(b.a || '').replace(/\s+/g, '');
    if (!a) { P.deleteProperty('github_yayin'); return { yayin: 0 }; }
    if (!/^github_pat_[A-Za-z0-9_]{40,300}$/.test(a)) return { hata: 'Bu yazı anahtara benzemiyor. Anahtar “github_pat_” ile başlar.' };
    /* yazma izni, hiçbir dosyaya bağlanmayan boş bir parça yazılarak denenir (uygulamada bir şey değişmez) */
    const kod = gh_('/git/blobs', a, 'post', { content: 'anahtar denemesi', encoding: 'utf-8' }).kod;
    if (kod !== 201) return { hata: kod === 401 ? 'GitHub bu anahtarı tanımadı. Tamamını kopyaladığınızdan emin olun.' : kod === 403 || kod === 404 ? 'Anahtarın bu depoya yazma izni yok. Depo olarak Kuranhatmi1, izin olarak Contents: Read and write seçilmeli.' : 'GitHub şu an cevap vermedi (' + kod + '), biraz sonra yeniden deneyin.' };
    P.setProperty('github_yayin', a); return { yayin: 1 };
  }
  /* Değişiklik listesinin satırı yayından sonra buradan yazılır: dalda dursaydı her yayında listenin başı çakışır, iş yayınlanamazdı */
  function degisiklikYaz_(y, a, git) {
    const yol = '/contents/panolar/oku/degisiklik.json';
    for (let i = 0; i < 3; i++) try {
      const g = gh_(yol + '?ref=main', a); if (g.kod !== 200) continue;
      const eski = Utilities.newBlob(Utilities.base64Decode(String(g.j.content).replace(/\s/g, ''))).getDataAsString('UTF-8');
      const yeni = eski.replace(/^\s*\[\s*/, () => '[' + JSON.stringify({ t: Utilities.formatDate(new Date(), 'Europe/Istanbul', "yyyy-MM-dd'T'HH:mm"), y: y, git: git || undefined }) + ',\n');
      if (JSON.parse(yeni).length !== JSON.parse(eski).length + 1) return false;
      if (gh_(yol, a, 'put', { message: 'Değişiklik listesi: ' + y.slice(0, 80), content: Utilities.base64Encode(yeni, Utilities.Charset.UTF_8), sha: g.j.sha, branch: 'main' }).kod === 200) return true;
    } catch (e) {}
    return false;
  }
  function onayla_(b) {
    const c = b.c === 'evet' ? 'evet' : b.c === 'hayir' ? 'hayir' : '', id = String(b.id || '');
    if (!c) return { hata: 'Cevap anlaşılamadı.' };
    return IC.kilitle_(() => {
      const L = talepOku_(true), x = L.filter(t => t.id === id)[0], o = x && x.onay;
      if (!o) return { hata: 'Bu soru bulunamadı.' };
      if (o.c === 'eski') return { bitti: 1, hata: 'Bu soru artık geçerli değil, yerine yenisi gelir.' };
      if (o.c) return { ok: 1, c: o.c, not: 'Bu soru daha önce cevaplanmış: ' + (o.c === 'evet' ? 'Evet' : 'Hayır') + '.' };
      const kapat = d => { o.c = d; o.ct = new Date().toISOString(); x.gor = true; talepKaydet_(L); };
      const ilet = m => claude_({ op: 'talepClaude', i: 'onay' + id + c, m: 'Uygulamadan cevap\n\nİş: ' + o.is + (o.pr ? '\nPR: ' + o.pr : '') + '\nSoru: ' + o.s + '\n' + m });
      if (!o.pr || c === 'hayir') {
        const y = ilet('Cevap: ' + (c === 'evet' ? 'Evet' : 'Hayır')); if (!y.gitti) return { hata: y.hata || 'Claude\'a gönderme kurulu değil.' };
        kapat(c); return { ok: 1, c: c, not: '✓ Cevabınız Claude\'a iletildi.' };
      }
      const a = props_().getProperty('github_yayin'); if (!a) return { kur: 1 };
      const g = gh_('/pulls/' + o.pr, a);
      if (g.kod === 401) return { kur: 1, hata: 'GitHub anahtarının süresi dolmuş ya da iptal edilmiş, yeniden girilmesi gerekiyor.' };
      if (g.kod !== 200) return { hata: 'GitHub şu an cevap vermedi (' + g.kod + '), biraz sonra yeniden deneyin.' };
      if (g.j.merged) { kapat('evet'); return { ok: 1, c: 'evet', not: '✓ Bu değişiklik uygulamada zaten açılmış.' }; }
      if (g.j.state !== 'open') { kapat('eski'); return { bitti: 1, hata: 'Bu iş kapatılmış, açılacak bir şey kalmamış.' }; }
      const olmadi = n => { kapat('eski'); let y = {}; try { y = ilet('Kullanıcı "Uygulamada aç"a bastı ama yayınlanmadı: ' + n + ' Dalı güncelleyip denedikten sonra yeni onay sorusu bırakın.'); } catch (e) {}
        return { bitti: 1, hata: 'Uygulamada açılmadı: ' + n + (y.gitti ? ' Claude\'a haber verildi, düzeltip yeniden soracak.' : ' Claude\'a yazmanız gerekiyor.') }; };
      if (!g.j.head || g.j.head.sha !== o.sha || !g.j.base || g.j.base.ref !== 'main') return olmadi('İş bu sorudan sonra değişmiş.');
      let m = null;
      /* az önce başka bir değişiklik açıldıysa GitHub birleşebilirliği yeniden hesaplarken de 405 verir: çakışma kesinleşene dek yeniden denenir */
      for (let i = 0; i < 5; i++) {
        if (i) { Utilities.sleep(2500); const y = gh_('/pulls/' + o.pr, a); if (y.kod === 200 && (y.j.merged || y.j.mergeable === false)) { if (y.j.merged) m = { kod: 200 }; break; } }
        m = gh_('/pulls/' + o.pr + '/merge', a, 'put', { merge_method: 'squash', sha: o.sha });
        if (m.kod !== 405 && m.kod !== 409) break;
      }
      if (m.kod === 200) { kapat('evet'); if (o.dg) degisiklikYaz_(o.dg, a, o.git); return { ok: 1, c: 'evet', not: '✓ Uygulamada açıldı. Bir iki dakika içinde telefonunuza gelir.' }; }
      if (m.kod === 405 || m.kod === 409) return olmadi('Bu arada açılan başka bir değişiklikle çakışıyor.');
      if (m.kod === 401 || m.kod === 403 || m.kod === 404) return { kur: 1, hata: 'Anahtarın yazma izni yok, yeniden girilmesi gerekiyor.' };
      return { hata: 'GitHub şu an açamadı (' + m.kod + '), biraz sonra yeniden deneyin.' };
    });
  }
  function talep_(b) {
    if (b.op === 'talepGiris') return giris_(b);   /* herkese açık: okuma uygulaması açılınca */
    if (b.op === 'talepOturum') return oturum_(b);   /* herkese açık: okuma uygulaması açıkken aralıklarla ve kapanınca */
    if (b.op === 'talepAksaklik') return aksaklik_(b);   /* herkese açık: okuma uygulaması ☰ Menü → Aksaklık bildir */
    if (b.op === 'talepHata') return hataAl_(b);   /* herkese açık: sayfada çıkan program hatası, isimsiz (oku/hata.js) */
    if (b.op === 'talepKullanim') return kullanimAl_(b);   /* herkese açık: isimsiz günlük kullanım sayıları (oku/kullanim.js) */
    if (b.op === 'talepZil') return zil_(b.no, b.is);   /* herkese açık: bekleyen haberi hemen aldırır */
    if (/^talepPush/.test(b.op)) return b.op === 'talepPushDene' ? (sifreDogru_(b.k) ? { kod: pushGonder_(String(b.e || '-')) } : { error: 'auth' }) : push_(b);
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    if (b.op === 'talepClaude' || b.op === 'talepClaudeKur') return claude_(b);
    if (b.op === 'talepGithubKur') return githubKur_(b);
    if (b.op === 'talepKendiSes') return kendiSes_(b);
    if (b.op === 'talepManaSes') return manaSes_(b);
    if (b.op === 'talepOnay') return onayla_(b);
    if (b.op === 'talepListe' && b.say) { kuyrukHemen_(); const Y = talepOku_().filter(t => !t.gor), g = Y.filter(t => t.tur === 'gorev').length; const M = yaziOku_().filter(x => !x.g); return { tl: talimatAcik_(), yeni: Y.length, gorev: g, kisi: Y.length - g, bildirim: Y.filter(t => t.tur !== 'gorev' && t.tur !== 'mesaj').length, mesaj: M.length, mesajK: M.map(x => x.n).filter((x, i, L) => L.findIndex(y => hucreAnahtar_(y) === hucreAnahtar_(x)) === i).slice(0, 5), mesajSon: M.length ? M[M.length - 1].id : '', push: b.pe ? pushListe_().some(x => x.e === String(b.pe)) : undefined }; }   /* bildirim: 🔔 düğmesinin sayısı · mesaj: okuyucuların okunmamış mesajları, mesajK: yazanlar · gorev: talimat düğmesinin sayısı (Claude'dan gelen 📌) */
    if (b.op === 'talepListe' && b.arsiv) {   /* Daha eski bildirimler: 1 = en yeni arşiv */
      const n = arsivSay_() - Math.floor(+b.arsiv) + 1; if (!(n >= 1)) return { liste: [], eski: false };
      const f = dosya_('dosya_talep_arsiv_' + n, arsivAd_(n));
      return { liste: f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : [], eski: n > 1 };
    }
    if (b.op === 'talepListe' && b.talimat) return { tl: talimatOku_().map(x => ({ t: x.t, m: x.m, y: x.y, d: x.d, dt: x.dt, is: x.is })) };
    if (b.op === 'talepListe' && b.kullanan) return { kullanan: kullanan_() };
    if (b.op === 'talepListe') return { liste: bilgiListe_(), eski: arsivSay_() > 0 };
    return IC.kilitle_(() => {
      let L = talepOku_(true); const id = String(b.id || ''), x = L.filter(t => t.id === id)[0];
      if (b.islem === 'hepsiGor') L.forEach(t => { if ((!b.gorevsiz || t.tur !== 'gorev') && (!b.mesajsiz || t.tur !== 'mesaj')) t.gor = true; });   /* gorevsiz: 🔔 açılınca Claude'dan gelen 📌 okunmamış kalır */
      else if (x && b.islem === 'gor') x.gor = true;
      else if (x && b.islem === 'bitti') { x.bitti = true; x.gor = true; }
      else if (x && b.islem === 'geri') x.bitti = false;
      else if (x && b.islem === 'sil') L = L.filter(t => t !== x);
      talepKaydet_(L);
      return { ok: true, liste: bilgiListe_() };
    });
  }
  /* Aksaklık bildirimi: okuyucunun yazdığı kısa mesaj + uygulamanın kendiliğinden eklediği bilgiler (ekran, son okunan yer,
     cihaz, sürüm, son hatalar). Yöneticiye bildirim gider ve giriş sayfasındaki Hareketler'e "⚠️ Aksaklık" olarak (Halledildi'ye kadar açık) yazılır. */
  function aksaklik_(b) {
    const m = String(b.m || '').replace(/\s+$/, '').trim().slice(0, 600);
    if (m.length < 2) return { error: 'Lütfen ne olduğunu kısaca yazın.' };
    const ad = adTemiz(b.ad) || 'İsimsiz okuyucu';
    if (!sinir_('ak_' + hsLow(ad).slice(0, 40) + '_' + String(b.c || '').replace(/[^a-z0-9]/gi, '').slice(0, 16))) return { error: 'Kısa sürede çok bildirim gönderildi. Biraz sonra tekrar deneyin.' };
    const ek = String(b.ek || '').slice(0, 900), yer = String(b.yer || '').slice(0, 200);
    const id = IC.kilitle_(() => {
      bildir_('⚠️ Aksaklık – ' + ad, m + (ek ? '\n\n— Uygulamanın eklediği bilgiler —\n' + ek : ''), { tur: 'aksaklik', isim: ad, yer: yer });
      const t = talepOku_()[0]; return t && t.tur === 'aksaklik' && t.isim === ad ? t.id : '';
    });
    try { aksaklikHaber_(id); } catch (e) {}   /* haber gitmezse yazı yine kayıtlıdır, gece kontrolü alır */
    return { ok: true };
  }
  /* Gelen yazı hemen incelensin diye Claude'daki "Uygulamadan talimat" görevine haber verilir. O yol yönetici şifresiyle yazılanlar içindir;
     okuyucu yazısı ise herkesten gelebilir. Bu yüzden okuyucunun yazdığı, adı ya da başka bir bilgisi GÖNDERİLMEZ: yalnız kaydın sunucuda
     üretilen numarası gider, görev yazıyı talepler.json'dan okur. Günde en çok AK_GUNLUK haber (İstanbul günü); fazlası gece kontrolüne kalır. */
  const AK_GUNLUK = 5;
  function aksaklikHaber_(id) {
    const P = props_(), a = P.getProperty('claude_talimat'); if (!a || !/^t[a-z0-9]{6,20}$/.test(id || '')) return;
    const g = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMdd');
    const izin = IC.kilitle_(() => {
      const x = String(P.getProperty('aksaklik_haber') || '').split(':'), n = x[0] === g ? +x[1] || 0 : 0;
      if (n >= AK_GUNLUK) return false; P.setProperty('aksaklik_haber', g + ':' + (n + 1)); return true;
    });
    if (izin) claudeGonder_(a, 'Okuyucu yazısı: ' + id);
  }
  /* Program hataları: sayfalarda çıkan hatalar kişi bilgisi olmadan hata-kayit.json'da toplanır; gece kontrolü (kod/denetim.js) buradan okur.
     Aynı hata tek kayıttır: n kaç kez geldiği, ilk / son zamanı. En çok 100 kayıt, 30 gün. Saatte en çok 60 yazma. Kimseye bildirim gitmez. */
  const HATA_DOSYA = 'hata-kayit.json';
  /* Tırnak içindeki yazılar, adreslerin soru işaretinden sonrası ve uzun sayılar silinir: isim, telefon kayda geçmesin */
  function hataTemiz_(m, n) {
    return String(m || '').replace(/[\r\n\t]+/g, ' ').replace(/"[^"]*("|$)/g, '"…"').replace(/'([^']*)('|$)/g, (z, i) => /^[\w$.\-]{1,40}$/.test(i) ? "'" + i + "'" : "'…'")
      .replace(/[?#][^\s)]*/g, '').replace(/\+?\d[\d ()\-]{6,}/g, '…').trim().slice(0, n);
  }
  /* 30 gündür çıkmayan hatanın kaydı silinir (10 dakikalık çalışmada, 6 saatte bir bakılır) */
  function hataEski_() {
    const c = CacheService.getScriptCache(); if (c.get('hata_eski')) return; c.put('hata_eski', '1', 21600);
    IC.kilitle_(() => {
      const f = dosya_('dosya_hatakayit', HATA_DOSYA); if (!f) return;
      let L = null; try { L = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {} if (!Array.isArray(L)) return;
      const Y = L.filter(h => Date.now() - h.son < 30 * 864e5); if (Y.length < L.length) f.setContent(JSON.stringify(Y));
    });
  }
  function hataAl_(b) {
    const m = hataTemiz_(b.m, 200), s = String(b.s || '').replace(/[^a-z0-9/\-]/gi, '').slice(0, 40), y = String(b.y || '').replace(/[^\w.:\-]/g, '').slice(0, 60);
    const v = String(b.v || '').replace(/[^\w. ]/g, '').slice(0, 40); if (m.length < 3) return { ok: true };
    const c = CacheService.getScriptCache(), k = 'hata_' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMddHH'), n = +(c.get(k) || 0);
    if (n >= 60) return { ok: true }; c.put(k, String(n + 1), 3700);
    return IC.kilitle_(() => {
      let f = dosya_('dosya_hatakayit', HATA_DOSYA), L = [];
      if (f) { try { L = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {} if (!Array.isArray(L)) L = []; }
      const t = Date.now(), x = L.find(h => h.m === m && h.s === s && h.y === y);
      if (x) { x.n++; x.son = t; x.v = v; } else L.push({ m: m, s: s, y: y, v: v, n: 1, ilk: t, son: t });
      L = L.filter(h => t - h.son < 30 * 864e5).sort((p, q) => q.son - p.son).slice(0, 100);
      if (f) f.setContent(JSON.stringify(L)); else f = klasor_().createFile(HATA_DOSYA, JSON.stringify(L), 'application/json');
      props_().setProperty('dosya_hatakayit', f.getId());
      return { ok: true };
    });
  }
  /* İsimsiz kullanım sayıları (oku/kullanim.js): telefon, biten günün toplamını bir kez gönderir; isim, telefon, cihaz numarası gelmez ve yazılmaz.
     kullanim.json: { "2027-01-02": { _: gönderen telefon sayısı, "s.oku": [kaç telefon, kaç kez], … } }. 120 gün saklanır. Saatte en çok 200 gönderim alınır.
     Haftalık rapor buradan çıkar (kod/kullanim-rapor.py). */
  const KULLANIM_DOSYA = 'kullanim.json';
  function kullanimAl_(b) {
    const g = String(b.g || ''), V = b.v, simdi = Date.now(), t = /^\d{4}-\d{2}-\d{2}$/.test(g) ? Date.parse(g) : NaN;
    if (!(t > simdi - 9 * 864e5) || !(t < simdi + 864e5) || !V || typeof V !== 'object') return { ok: true };
    const A = Object.keys(V).filter(k => /^[sdkybt]\.[a-z][a-z-]{1,30}$/.test(k) && +V[k] > 0).slice(0, 80); if (!A.length) return { ok: true };
    const c = CacheService.getScriptCache(), ck = 'kul_' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMddHH'), n = +(c.get(ck) || 0);
    if (n >= 200) return { ok: true }; c.put(ck, String(n + 1), 3700);
    return IC.kilitle_(() => {
      let f = dosya_('dosya_kullanim', KULLANIM_DOSYA), M = {};
      if (f) { M = JSON.parse(f.getBlob().getDataAsString('UTF-8') || '{}'); if (!M || typeof M !== 'object' || Array.isArray(M)) throw new Error('Kullanım dosyası bozuk'); }   /* okunamazsa üstüne boş yazılmaz */
      const G = M[g] = M[g] || { _: 0 }; G._++;
      A.forEach(k => { const x = G[k] || [0, 0]; G[k] = [x[0] + 1, Math.round((x[1] + Math.min(+V[k], 1440)) * 10) / 10]; });
      Object.keys(M).forEach(x => { if (!(Date.parse(x) > simdi - 120 * 864e5)) delete M[x]; });
      if (f) f.setContent(JSON.stringify(M)); else f = klasor_().createFile(KULLANIM_DOSYA, JSON.stringify(M), 'application/json');
      props_().setProperty('dosya_kullanim', f.getId());
      return { ok: true };
    });
  }
  /* Kötüye kullanıma karşı: aynı kişi 6 saatte en çok 6, toplam saatte en çok 40 kayıt */
  function sinir_(anahtar) {
    if (YRD) return true;   /* yetkili yardımcı arka arkaya kayıt yapabilir */
    const c = CacheService.getScriptCache(), k1 = 'ya_k_' + anahtar, k2 = 'ya_s_' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMddHH');
    const a = +(c.get(k1) || 0), b = +(c.get(k2) || 0);
    if (a >= 6 || b >= 40) return false;
    c.put(k1, String(a + 1), 21600); c.put(k2, String(b + 1), 3700);
    return true;
  }

  // ===================== Kişi (kimin adına) =====================
  /* b.kim: { ad, tel } (kayıtsız ya da başkası için) veya { ad, a, t, kendi:1 } (kayıtlı, kendisi için) veya { ad, hesap, t } (başkası için, yalnız isim) */
  function kisi_(b) {
    const k = b.kim || {}, ad = adTemiz(k.ad);
    if (ad.length < 3 || !/[a-zçğıöşüâîû]/i.test(ad)) throw new Error('İsim en az 3 harf olmalı.');
    if (k.kendi) {   /* kayıtlı okuyucu: panodaki adıyla ("Aracı (Okuyucu)") */
      const a = adTemiz(k.a); return { ad: a ? a + ' (' + ad + ')' : ad, tel: '', t: String(k.t || '').replace(/[^a-z0-9]/g, '').slice(0, 20) };
    }
    if (k.tel) {
      const d = telHane(k.tel);
      if (d.length !== 10 || d.charAt(0) !== '5') throw new Error('Telefon numarası 05 ile başlayan 11 hane olmalı.');
      return { ad: ad, tel: telYaz(d), t: telKod(d) };
    }
    if (k.hesap) {   /* başkası için, yalnız isim: hesap sahibinin adının yanında parantez içinde */
      const h = adTemiz(k.hesap); if (h.length < 3) throw new Error('Hesap sahibi bulunamadı.');
      return { ad: h + ' (' + ad + ')', tel: '', t: String(k.t || '').replace(/[^a-z0-9]/g, '').slice(0, 20) };
    }
    throw new Error('Telefon numaranızı yazın.');
  }

  // ===================== Veri deposu (Hatimpsnolari ile aynı dosyalar ve ayarlar) =====================
  const VERI_KLASORU = 'Hatim Panoları Veri';
  const DOSYA = { kuran: 'kuran.json', ucaylar: 'ucaylar.json', cevsen: 'cevsen.json' };
  const props_ = () => PropertiesService.getScriptProperties();
  function klasor_() {
    const id = props_().getProperty('veri_klasoru');
    if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
    const it = DriveApp.getFoldersByName(VERI_KLASORU); while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) return x; }
    throw new Error('Veri klasörü bulunamadı');
  }
  function dosya_(anahtar, ad) {
    const id = props_().getProperty(anahtar);
    if (id) { try { const f = DriveApp.getFileById(id); if (!f.isTrashed()) return f; } catch (e) {} }
    const it = klasor_().getFilesByName(ad); while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) return x; }
    return null;
  }
  let kilitD = 0;   /* aynı çalışmada iç içe kilit: içteki, dıştakini erken bırakmasın */
  let YRD = '', SESSIZ = false;   /* işlemi yapan yetkili yardımcının adı (yrdIslem_); SESSIZ: ara adımda bildirim gitmez */
  const alindi_ = () => YRD ? YRD + ' ekledi: ' : 'Uygulamadan yer alındı: ', birakildi_ = () => YRD ? YRD + ' çıkardı: ' : 'Uygulamadan hatim bırakıldı: ';
  const IC = {
    storeOku_: pano => { const f = dosya_('dosya_' + pano, DOSYA[pano]); if (!f) return null; const t = f.getBlob().getDataAsString('UTF-8'); if (pano === 'kuran') return t && t.length > 2 ? t : null; try { const j = JSON.parse(t); if (!j.docs) j.docs = {}; return j; } catch (e) { return { docs: {} }; } },
    storeYaz_: (pano, v) => { const f = dosya_('dosya_' + pano, DOSYA[pano]); if (!f) throw new Error('Pano dosyası bulunamadı'); f.setContent(pano === 'kuran' ? v : JSON.stringify(v)); },
    revArttir_: pano => { const r = String(Date.now()); props_().setProperty('rev_' + pano, r); return r; },   /* panolar değişikliği bununla fark eder */
    kilitle_: fn => { if (kilitD) return fn(); const l = LockService.getScriptLock(); l.waitLock(30000); kilitD++; try { return fn(); } finally { kilitD--; l.releaseLock(); } },
    dizinDosyasi_: () => dosya_('dosya_dizin', 'okuma-dizini.json')
  };

  // ===================== İşlemler =====================
  function durum_(ic, b) {
    const out = {};
    try { const t = ic.storeOku_('kuran'); if (t) { const d = JSON.parse(t); const o = kuranCz_(ic, d, kuranIlkB(d, hedefNo_(b))); out.kuran = Object.assign(o, { etiket: kuranEtiket(o) });
      const a = ayIlk(d); out.kuran30 = a ? Object.assign(a, { etiket: kuranEtiket(a) }) : { dolu: true };
      const hf = hfIlk(d); out.kuranhf = hf ? Object.assign(hf, { etiket: kuranEtiket(hf) }) : { dolu: true }; } } catch (e) {}
    try { const S = ic.storeOku_('ucaylar'); if (S) { const dl = ucDolu(S); out.ucaylar = { bosCuz: ucBosCuzler(dl), kismiCuz: J.filter(j => kesisir(dl, j.a, j.b) && !kapsar(dl, j.a, j.b)).map(j => j.n), sureler: SURE, boy: AC.map((_, i) => Math.round(ucSureBoyu(i + 1) * 10) / 10) }; } } catch (e) {}
    try { const S = ic.storeOku_('cevsen'); const L = S && S.docs['liste/aktif']; if (L) { const o = cevIlk(L); out.cevsen = o ? Object.assign(o, { etiket: cevEtiket(L, o) }) : { dolu: true }; } } catch (e) {}
    try { const o = hkIlk(hkOku_()); out.hizbk = Object.assign(o, { etiket: hkEtiket(o) }); } catch (e) {}
    return out;
  }
  function teklif_(ic, b) {
    if (b.pano === 'hizbk') { const t = hkIste_(hkOku_(), Math.floor(+b.bolum)); if (t.teklif) t.teklif.etiket = hkEtiket(t.teklif); return t; }
    if (b.tur === 'yarim' && /^kuran(30|hf)?$/.test(b.pano)) {
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      return yarimTeklif_(ic, JSON.parse(t), b.pano, hedefNo_(b));
    }
    if (b.pano === 'kuranhf') {
      const n = Math.floor(+b.cuz); if (!isInt(n, 1, 30)) return { error: 'Geçersiz cüz' };
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t); return yarimEkle_(ic, d, 'kuranhf', n, 0, hfIste_(d, n));
    }
    if (b.pano === 'kuran30') {
      const n = Math.floor(+b.cuz); if (!isInt(n, 1, 30)) return { error: 'Geçersiz cüz' };
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t); return yarimEkle_(ic, d, 'kuran30', n, 0, ayIste_(d, n));
    }
    if (b.pano === 'kuran') {
      const n = Math.floor(+b.cuz); if (!isInt(n, 1, 30)) return { error: 'Geçersiz cüz' };
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t), no = hedefNo_(b); return yarimEkle_(ic, d, 'kuran', n, no, kuranIste_(ic, d, n, no));
    }
    if (b.pano !== 'ucaylar') return { error: 'Geçersiz istek' };
    const S = ic.storeOku_('ucaylar'); if (!S) return { error: 'Üç Aylar panosu bulunamadı' };
    const dl = ucDolu(S);
    if (b.tur === 'sure') { const s = Math.floor(+b.sure); if (!isInt(s, 1, 114)) return { error: 'Sure bulunamadı' }; 
      /* Yalnız isteyene açık yer kaldıysa surenin bütünü değil, açık kısımdan o uzunlukta yer önerilir (sahibinin öteki yeri verilmesin) */
      const sk = ucDolu(S, true), t = ucSureTeklif(kesisir(dl, OFF[s - 1], OFF[s] - 1) ? sk : dl, s);
      if (!t.teklif && !t.oneriler.length) { t.parca = true; t.oneriler = ucParcaTeklifleri(dl, ucSureBoyu(s), 6); } return t; }
    if (b.tur === 'sayfa') { const n = Math.floor(+b.n); if (!isInt(n, 1, 20)) return { error: 'Sayfa miktarı 1 ile 20 arasında olmalı.' }; const t = ucSayfaTeklif(dl, n, true) || ucSayfaTeklif(dl, n, false) || ucSayfaDagit(dl, n) || ucKismiTeklif(dl, n); return t ? { teklif: t } : { yok: true, enFazla: ucEnFazla(dl) }; }
    if (b.tur === 'cuz') {   /* tamamen boşsa verilir; tamamen boş cüz kalmadıysa boşluğu olan cüz bütün olarak verilir */
      const c = Math.floor(+b.cuz); if (!isInt(c, 1, 30)) return { error: 'Geçersiz cüz' }; const j = J[c - 1];
      if (kesisir(dl, j.a, j.b) && !kapsar(dl, j.a, j.b) && kapsar(ucDolu(S, true), j.a, j.b)) {   /* cüzün yalnız isteyene açık kısmı boş: yalnız o kısım verilir */
        const r = [].concat.apply([], ucBosKisimlar(dl).filter(v => v[0] >= j.a && v[1] <= j.b).map(v => ivRecs(v[0], v[1]))).slice(0, 4).map(x => { delete x.kisi; return x; });
        return { teklif: { r: r, etiket: r.map(etiket).join(' + ') } };
      }
      const ok = !kesisir(dl, j.a, j.b) || (!ucBosCuzler(dl).length && !kapsar(dl, j.a, j.b));
      return ok ? { teklif: { r: [{ tur: 'cuz', cuz: c }], etiket: etiket({ tur: 'cuz', cuz: c }) } } : { dolu: true };
    }
    return { error: 'Geçersiz istek' };
  }
  function al_(ic, b) {
    const pano = String(b.pano || '');
    if (!PANO_AD[pano]) return { error: 'Geçersiz hatim' };
    /* Kayıtlı okuyucunun aracısı bilinmiyorsa okuma dizininden bulunur ("Adnan Bozkaya (Fatma)" → Fatma'nın hesabı) */
    if (b.kim && b.kim.kendi && !b.kim.a) { try { const dz = dizinOku_(ic), n = hsLow(b.kim.ad), t = String(b.kim.t || ''); for (const p of ['kuran', 'ucaylar', 'cevsen']) { const m = (dz[p] && dz[p].m) || {}; const e = Object.keys(m).map(x => m[x]).filter(e => e && hsLow(e.ad) === n && e.a && (!t || !e.t || e.t === t))[0]; if (e) { b.kim.a = e.a; break; } } } catch (e) {} }
    let k; try { k = YRD && b.hazirKisi ? b.hazirKisi : kayitliKisi_(ic, b) || kisi_(b); } catch (e) { return { error: e.message }; }
    if (!sinir_(hsLow(k.ad).replace(/\s/g, '') + (k.tel || ''))) return { error: 'Çok sayıda kayıt yapıldı. Lütfen bir süre sonra tekrar deneyin.' };
    const sonuc = ic.kilitle_(() => {
      if (b.yarim && /^kuran(30|hf)?$/.test(pano)) return yarimAl_(ic, b, pano, k);
      if (pano === 'kuranhf') {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t), r = Math.floor(+b.r), c0 = hfKol(d); let o;
        if (b.iste) {   /* "İstediğim cüzü al": istenen sıra hâlâ boşsa verilir */
          if (!isInt(r, 0, 29)) return { error: 'Geçersiz yer' };
          if (c0 >= 0 && !bos(d.hatimler[c0][r])) return { dolu: true };
          o = { c: c0, r: r, baslik: HF_AD, yeni: false, cz: hfCuz_(r) };
        } else {
          o = hfIlk(d); if (!o) return { error: 'Haftalık Kur\'an Hatmi\'nde boş yer kalmadı.' };
          if (+b.r !== o.r) return { degisti: true, teklif: Object.assign(o, { etiket: kuranEtiket(o) }) };
        }
        const c = hfKolonu_(d); o.c = c;
        d.hatimler[c][o.r] = k.ad;
        if (k.tel) { d.telefonlar = d.telefonlar || {}; if (!d.telefonlar[k.ad]) d.telefonlar[k.ad] = k.tel; }
        const m = alindi_() + k.ad + ' → ' + HF_AD + ', ' + (o.r + 1) + '. cüz';
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try { const q = hfQ_(o.r, k.ad); dizinGuncelle_(ic, 'kuran', k.ad, e => { yerEkle_(e, HF_AD, q); if (k.t) e.t = k.t; }); } catch (e) {}
        return { ok: true, yer: kuranEtiket(o) };
      }
      if (pano === 'kuran30') {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t), r = Math.floor(+b.r), c0 = ayKol(d); let o;
        if (b.iste) {   /* "İstediğim cüzü al": istenen sıra hâlâ boşsa verilir */
          if (!isInt(r, 0, 29)) return { error: 'Geçersiz yer' };
          if (c0 >= 0 && !bos(d.hatimler[c0][r])) return { dolu: true };
          o = { c: c0, r: r, baslik: AY_AD, yeni: false, cz: ayCuz_(r) };
        } else {
          o = ayIlk(d); if (!o) return { error: 'Aylık Kur\'an Hatmi\'nde boş yer kalmadı.' };
          if (+b.r !== o.r) return { degisti: true, teklif: Object.assign(o, { etiket: kuranEtiket(o) }) };
        }
        const c = ayKolonu_(d); o.c = c;
        d.hatimler[c][o.r] = k.ad;
        if (k.tel) { d.telefonlar = d.telefonlar || {}; if (!d.telefonlar[k.ad]) d.telefonlar[k.ad] = k.tel; }
        const m = alindi_() + k.ad + ' → ' + AY_AD + ', ' + (o.r + 1) + '. cüz';
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try { const q = ayQ_(o.r, k.ad); dizinGuncelle_(ic, 'kuran', k.ad, e => { yerEkle_(e, AY_AD, q); if (k.t) e.t = k.t; }); } catch (e) {}
        return { ok: true, yer: kuranEtiket(o) };
      }
      if (pano === 'kuran') {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t); let o;
        if (b.iste) {   /* "İstediğim cüzü al": istenen yer hâlâ boşsa verilir */
          const c = Math.floor(+b.c), r = Math.floor(+b.r); if (!isInt(r, 0, 29)) return { error: 'Geçersiz yer' };
          const hk = hedefKol_(d, hedefNo_(b));
          if (c >= 0 && c < d.hatimler.length && !ozMi(d, c) && (!grupMi(d, c) || (hk && !hk.yeni && hk.c === c)) && bos(d.hatimler[c][r])) o = { c: c, r: r, baslik: kolAd(d, c), yeni: false };
          else if (c === d.hatimler.length && (kuranIlk(d).yeni || (hk && hk.yeni && hk.c === c))) o = { c: c, r: r, baslik: sonrakiHatimAdi(d), yeni: true };
          else return { dolu: true };
          o.cz = kuranSatirCz_(ic, d)[r];
        } else o = kuranCz_(ic, d, kuranIlkB(d, hedefNo_(b)));
        /* teklif edilen yer bu arada alındıysa yeni ilk boş yer teklif edilir */
        if (!b.iste && (+b.c !== o.c || +b.r !== o.r)) return { degisti: true, teklif: Object.assign(o, { etiket: kuranEtiket(o) }) };
        if (o.yeni) { while (d.hatimler.length <= o.c) d.hatimler.push(Array(30).fill('Boş')); d.basliklar = d.hatimler.map((_, i) => kolAd(d, i)); d.basliklar[o.c] = o.baslik; }
        d.hatimler[o.c][o.r] = k.ad;
        if (k.tel) { d.telefonlar = d.telefonlar || {}; if (!d.telefonlar[k.ad]) d.telefonlar[k.ad] = k.tel; }
        const m = alindi_() + k.ad + ' → ' + o.baslik + ', ' + (o.r + 1) + '. cüz' + (o.yeni ? ' (yeni hatim açıldı)' : '');
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try { const q = kuranQ_(dizinOku_(ic), d, o.r, k.ad); if (q) dizinGuncelle_(ic, 'kuran', k.ad, e => { yerEkle_(e, o.baslik, q); if (k.t) e.t = k.t; }); } catch (e) {}
        return { ok: true, yer: kuranEtiket(o) };
      }
      if (pano === 'hizbk') {
        const H = hkOku_(); let o;
        if (b.iste) {   /* "İstediğim bölümü al": teklif edilen sıra hâlâ boşsa verilir */
          const g = Math.floor(+b.g), s = Math.floor(+b.s);
          if (!isInt(s, 0, HK_N - 1) || !isInt(g, 0, H.isim.length)) return { error: 'Geçersiz yer' };
          if (g < H.isim.length && !bos(H.isim[g][s])) return { dolu: true };
          o = { g: g, s: s, grup: g < H.isim.length ? hkGrup(H, g) : (g + 1) + '. Grup', yeni: g === H.isim.length };
        } else {
          o = hkIlk(H);
          if (+b.g !== o.g || +b.s !== o.s) return { degisti: true, teklif: Object.assign(o, { etiket: hkEtiket(o) }) };
        }
        if (o.yeni) { H.isim.push(Array(HK_N).fill('')); H.gruplar[o.g] = o.grup; }
        H.isim[o.g][o.s] = k.ad;
        if (k.tel && !H.tel[k.ad]) H.tel[k.ad] = k.tel;
        H.gecmis = [{ t: new Date().toISOString(), m: alindi_() + k.ad + ' → ' + o.grup + ', ' + (o.s + 1) + '. sıra' + (o.yeni ? ' (yeni grup açıldı)' : '') }].concat(H.gecmis).slice(0, 300);
        hkYaz_(H);
        return { ok: true, yer: hkEtiket(o), hk: { g: o.g, s: o.s, grup: o.grup } };
      }
      if (pano === 'cevsen') {
        const S = ic.storeOku_('cevsen'); const L = S && S.docs['liste/aktif']; if (!L) return { error: 'Cevşen panosu bulunamadı' };
        let o = cevIlk(L);
        if (YRD && b.iste) {   /* yetkili yardımcı istediği boş yere kaydedebilir */
          const g = Math.floor(+b.g), s = Math.floor(+b.s), R = (L.satirlar || [])[s]; if (!R || !isInt(g, 0, Math.max((L.gruplar || []).length, 1) - 1)) return { error: 'Geçersiz yer' };
          if (String((R.isimler || [])[g] || '').trim()) return { dolu: true };
          o = { g: g, s: s, grup: (L.gruplar || [])[g] || (g + 1) + '. Grup', yeni: false };
        }
        if (+b.g !== o.g || +b.s !== o.s) return { degisti: true, teklif: Object.assign(o, { etiket: cevEtiket(L, o) }) };
        const onceki = JSON.parse(JSON.stringify(L));
        if (o.yeni) { L.gruplar = L.gruplar || []; L.gruplar[o.g] = o.grup; (L.satirlar || []).forEach(R => { R.isimler = R.isimler || []; while (R.isimler.length <= o.g) R.isimler.push(''); }); }
        L.satirlar[o.s].isimler = L.satirlar[o.s].isimler || []; L.satirlar[o.s].isimler[o.g] = k.ad;
        if (k.tel) { const R = S.docs['rehber/telefonlar'] = S.docs['rehber/telefonlar'] || { liste: {} }; R.liste = R.liste || {}; if (!R.liste[k.ad]) R.liste[k.ad] = k.tel; }
        S.docs['gecmis/' + Date.now()] = { t: new Date().toISOString(), baslik: (YRD || 'Uygulamadan') + ': ' + o.grup + ': boş → ' + k.ad + (o.yeni ? ' (yeni grup açıldı)' : ''), onceki: onceki };
        ic.storeYaz_('cevsen', S); ic.revArttir_('cevsen');
        try { const q = cevsenQ_(dizinOku_(ic), L, o.s); if (q) dizinGuncelle_(ic, 'cevsen', k.ad, e => { yerEkle_(e, e.L.some(x => yerNo_(x.q) !== yerNo_(q)) ? o.grup : '', q); if (k.t) e.t = k.t; }); } catch (e) {}
        return { ok: true, yer: cevEtiket(L, o) };
      }
      /* Üç Aylar */
      const S = ic.storeOku_('ucaylar'); if (!S) return { error: 'Üç Aylar panosu bulunamadı' };
      const R = (Array.isArray(b.r) ? b.r : []).map(ucTemizKayit);
      if (!R.length || R.length > 4 || R.some(x => !x)) return { error: 'Geçersiz yer' };
      const dl = ucDolu(S, false, k.ad), sk = ucDolu(S, true), yeniIv = merge(R.map(recSpan));
      /* sayfa kaydında: her sayfanın boş bir kısmı olmalı (kesişme serbest); diğerlerinde hiç kesişme olmamalı */
      const doluMu = x => {
        if (x.tur === 'sayfa') { const j = J[x.cuz - 1]; for (let p = j.p1 + x.bas - 1; p <= j.p1 + x.son - 1; p++) { const [a, b] = sayfaAra(j, p); if (a <= b && kapsar(dl, a, b)) return true; } return false; }
        const sp = recSpan(x); return ((x.tur === 'sure' && x.bas == null) || x.tur === 'cuz') && !kapsar(sk, sp[0], sp[1]) ? kapsar(dl, sp[0], sp[1]) : kesisir(dl, sp[0], sp[1]);
      };
      if (R.some(doluMu)) return { dolu: true };
      /* Boş yer hesabından (havuz) düşülür: çakışan havuz kayıtları silinir, kalan kısımları yeniden yazılır */
      const hv = ucHavuz(S), sil = [], ekleH = [];
      if (hv) ucKayitlar(S).forEach(r => {
        if (hsLow(r.kisi) !== hsLow(hv) || r.kendi === true) return; const sp = recSpan(r), ov = yeniIv.filter(v => v[0] <= sp[1] && v[1] >= sp[0]); if (!ov.length) return;
        sil.push(r); let c = sp[0]; ov.forEach(v => { if (v[0] > c) ekleH.push.apply(ekleH, ivRecs(c, v[0] - 1, r.kisi)); c = Math.max(c, v[1] + 1); }); if (c <= sp[1]) ekleH.push.apply(ekleH, ivRecs(c, sp[1], r.kisi));
      });
      sil.forEach(r => { delete S.docs['verilen/' + r.id]; });
      const ekle = R.map(x => Object.assign({}, x, { kisi: k.ad }, hv && hsLow(k.ad) === hsLow(hv) ? { kendi: true } : {})).concat(ekleH);
      ekle.forEach(r => { S.docs['verilen/' + yeniId()] = r; });
      if (k.tel) { const T = S.docs['rehber/telefonlar'] = S.docs['rehber/telefonlar'] || { liste: {} }; T.liste = T.liste || {}; if (!T.liste[k.ad]) T.liste[k.ad] = k.tel; }
      const yer = R.map(etiket).join(', ');
      /* isteyene açık yerden mi verildi: yöneticinin bildiriminde yazar */
      const acik = ucKayitlar(S).filter(r => hsLow(r.kisi) !== hsLow(k.ad) && yeniIv.some(v => { const sp = recSpan(r); return ucAcikSahip(S, r.kisi, v).some(x => Math.max(x.v[0], v[0], sp[0]) <= Math.min(x.v[1], v[1], sp[1])); })).map(r => r.kisi).filter((x, i, A) => A.indexOf(x) === i).join(', ');
      /* biri alana kadar yöneticide duran yer (gecici): alınan kısım ondan çıkar */
      const cikan = [];
      ucIsteyene(S).filter(x => x.gecici).forEach(x => {
        const ok = hsLow(x.kisi), kendisi = ok === hsLow(k.ad), al = ivKes_([x.v], yeniIv); if (!al.length) return;
        const onun = () => ucKayitlar(S).filter(r => !r.vekil && hsLow(r.kisi) === ok && (!hv || ok !== hsLow(hv) || r.kendi === true));
        if (!kendisi) onun().filter(r => kesisir(al, recSpan(r)[0], recSpan(r)[1])).forEach(r => {
          ivCikar_([recSpan(r)], al).forEach(v => ivRecs(v[0], v[1], r.kisi).forEach(y => { if (r.kendi === true) y.kendi = true; S.docs['verilen/' + yeniId()] = y; ekle.push(y); }));
          delete S.docs['verilen/' + r.id]; sil.push(r); if (cikan.indexOf(r.kisi) < 0) cikan.push(r.kisi);
        });
        /* sahibinde kalmadıysa ya da yeri kendisi aldıysa açık yer kaydı da kalkar */
        if (kendisi || !ivKes_([x.v], onun().map(recSpan)).length) S.docs['ayarlar/isteyene'] = { L: S.docs['ayarlar/isteyene'].L.filter(y => { const t = y && ucTemizKayit(y), v = t && recSpan(t); return !(v && y.gecici === 1 && hsLow(y.kisi) === ok && v[0] === x.v[0] && v[1] === x.v[1]); }) };
      });
      S.docs['gecmis/' + yeniId()] = { t: new Date().toISOString(), kaynak: 'uygulama', baslik: (alindi_() + k.ad + ' → ' + yer).slice(0, 120), ekle: ekle, sil: sil.map(r => { const x = Object.assign({}, r); delete x.id; return x; }) };
      ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar');
      try { const q = ucOkumaQ(okuyucu(k.ad), ucKisi_(S, k.ad)); if (q) dizinGuncelle_(ic, 'ucaylar', k.ad, e => { e.L = [{ ek: '', q: q }]; if (k.t) e.t = k.t; }); } catch (e) {}
      cikan.forEach(a => { try { const q = ucOkumaQ(okuyucu(a), ucKisi_(S, a)); if (q) dizinGuncelle_(ic, 'ucaylar', a, e => { e.L = [{ ek: '', q: q }]; }); else dizinDuzenle_(ic, 'ucaylar', M => { delete M[hsLow(hsTemiz(a))]; }); } catch (e) {} });
      return { ok: true, yer: yer, acik: acik, cikan: cikan.join(', ') };
    });
    if (sonuc && sonuc.ok) {
      const cikan = sonuc.cikan || '', acik = cikan ? '' : sonuc.acik || ''; delete sonuc.acik; delete sonuc.cikan;   /* yer sahibinin adı alan kişiye gitmez */
      const kendi = b.kim && b.kim.kendi, hesap = b.kim && b.kim.hesap;
      bildir_('📖 ' + PANO_AD[pano] + ': yeni kayıt – ' + k.ad,
        'Okuma uygulamasından hatime yer alındı.\n\n' +
        (acik ? 'Bu yer, ' + acik + ' kişisinin isteyene açık yerinden verildi; onda da duruyor.\n\n' : '') +
        (cikan ? 'Bu yer, biri alana kadar ' + cikan + ' üzerinde duruyordu; artık onun yerlerinden çıktı.\n\n' : '') +
        'Hatim: ' + PANO_AD[pano] + '\nYer: ' + sonuc.yer + '\nİsim: ' + k.ad + (k.tel ? '\nTelefon: ' + k.tel : '') +
        (kendi ? '\n(Kayıtlı okuyucu, kendisi için aldı)' : hesap ? '\n(' + adTemiz(hesap) + ' başkası için aldı)' : '') +
        '\nZaman: ' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm') +
        '\n\nKayıt panoya yazıldı; panonun Geçmiş bölümünden geri alınabilir.', { tur: 'kayit', pano: pano, isim: k.ad, yer: sonuc.yer + (acik ? ' · isteyene açık yer (' + acik + ')' : '') });
      sonuc.ad = okuyucu(k.ad); sonuc.a = araci(k.ad); sonuc.t = k.t || '';
      /* kişinin bütün okuma yerleri: uygulama kaydı hemen açabilsin */
      try { sonuc.L = dizinYerleri_(ic, k.ad); } catch (e) {}
    }
    return sonuc;
  }

  // ===================== Okuma uygulamasının yazıları (yönetici "Okuma Uygulaması" panosu) =====================
  /* okuma-ayar.json: { ayar: { m: {anahtar: yazı}, gizli: {bölüm: true}, sira: {grup: [..]}, s: sürüm, t }, gecmis: [önceki ayarlar] } */
  const AYAR_DOSYA = 'okuma-ayar.json';
  function ayarDosyasi_(olustur) {
    let f = dosya_('dosya_okuayar', AYAR_DOSYA);
    if (!f && olustur) f = klasor_().createFile(AYAR_DOSYA, '{}', 'application/json');
    if (f) props_().setProperty('dosya_okuayar', f.getId());
    return f;
  }
  function ayarOku_() { const f = ayarDosyasi_(false); if (!f) return { ayar: {}, gecmis: [] }; try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; return { ayar: j.ayar || {}, gecmis: j.gecmis || [] }; } catch (e) { return { ayar: {}, gecmis: [] }; } }
  /* Yönetici şifresi panolarınkiyle aynıdır: Hatimpsnolari dosyasına sorulur (şifre bu dosyada yazmaz) */
  function sifreDogru_(k) {
    try { const r = JSON.parse(HatimPanolari.doPost({ postData: { contents: JSON.stringify({ op: 'rev', pano: 'kuran', k: String(k || '') }) } }).getContent()); return !!r && !r.error; } catch (e) { return false; }
  }
  function ayarTemiz_(a) {
    a = a && typeof a === 'object' ? a : {};
    const o = { m: {}, gizli: {}, sira: {} };
    Object.keys(a.m || {}).slice(0, 300).forEach(k => { if (/^[a-z0-9_]{1,40}$/.test(k) && typeof a.m[k] === 'string') o.m[k] = a.m[k].replace(/<\/?script/gi, '').slice(0, 800); });
    Object.keys(a.gizli || {}).slice(0, 100).forEach(k => { if (/^[a-z0-9_]{1,40}$/.test(k) && a.gizli[k]) o.gizli[k] = true; });
    Object.keys(a.sira || {}).slice(0, 30).forEach(g => { if (/^[a-z0-9_]{1,40}$/.test(g) && Array.isArray(a.sira[g])) o.sira[g] = a.sira[g].filter(k => typeof k === 'string' && /^[a-z0-9_]{1,40}$/.test(k)).slice(0, 50); });
    return o;
  }
  /* Yönetici kararları: { yenilik kimliği (oku/yenilik.json): [1 göster | 0 gösterme, karar anı ms] } */
  function yenilikOku_() { try { return JSON.parse(props_().getProperty('oku_yenilik') || '{}') || {}; } catch (e) { return {}; } }
  /* ilk: yalnız daha karar verilmemişse yazılır */
  function yenilikKarar_(id, ac, ilk) {
    return IC.kilitle_(() => {
      const Y = yenilikOku_(); if (ilk && Y[id]) return Y;
      Y[id] = [ac, Date.now()];
      /* özellik en çok 9 KB tutar: taşarsa en eski kararlar düşer */
      Object.keys(Y).sort((x, y) => Y[y][1] - Y[x][1]).slice(120).forEach(k => { delete Y[k]; });
      props_().setProperty('oku_yenilik', JSON.stringify(Y));
      return Y;
    });
  }
  function okuAyar_(b) {
    if (b.op === 'okuAyar') {   /* herkese açık: uygulama açılırken */
      const c = CacheService.getScriptCache(), x = c.get('okuAyar');
      if (x) { try { return { ayar: JSON.parse(x), yn: yenilikOku_() }; } catch (e) {} }
      const a = ayarOku_().ayar; try { c.put('okuAyar', JSON.stringify(a), 21600); } catch (e) {}
      return { ayar: a, yn: yenilikOku_() };
    }
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    if (b.op === 'okuAyarYenilik') {   /* yönetici: yenilik okuyuculara gösterilsin (ac: 1) / gösterilmesin (0) */
      const id = String(b.id || ''); if (!/^n:[a-z0-9-]{3,60}$/.test(id)) return { error: 'Geçersiz yenilik' };
      /* ilk: talimat düğmesindeki soru. Sohbette verilip sırada bekleyen karar önce alınır; varsa o geçerlidir, üstüne yazılmaz */
      if (b.ilk) try { yenilikKuyruk_(); } catch (e) {}
      const once = yenilikOku_()[id], yn = yenilikKarar_(id, b.ac ? 1 : 0, !!b.ilk), is = String(b.is || '');
      /* ilk karar uygulamadan verildi: soruyu sohbette de açan işe haber gider ki oradaki kart kapansın. Gidemezse karar yine geçerlidir */
      if (!once && /^cmsg_[A-Za-z0-9]{10,90}$/.test(is)) try {
        claude_({ op: 'talepClaude', i: 'yn' + id, m: 'Uygulamadan cevap\n\nİş: ' + is + '\nSoru: Okuyuculara duyurulsun mu? (' + id + ')\nCevap: ' + (yn[id][0] ? 'Duyur' : 'Duyurma') +
          '\nKarar kaydedildi, başka yapılacak yok. Sohbette aynı sorunun kartı açıksa close_decision ile kapatın, yeniden sormayın.' });
      } catch (e) {}
      return { ok: true, yn: yn };
    }
    if (b.op === 'okuAyarYonet') { const d = ayarOku_(); return { ayar: d.ayar, gecmis: d.gecmis.map(g => ({ t: g.t, s: g.s })) }; }
    if (b.op === 'okuAyarYaz') {
      return IC.kilitle_(() => {
        const d = ayarOku_(), f = ayarDosyasi_(true);
        let yeni;
        if (b.geri != null) { const g = d.gecmis[+b.geri]; if (!g) return { error: 'Önceki yayın bulunamadı' }; yeni = ayarTemiz_(g); }
        else yeni = ayarTemiz_(b.ayar);
        yeni.s = (+d.ayar.s || 0) + 1; yeni.t = new Date().toISOString();
        const gecmis = (d.ayar && d.ayar.s ? [d.ayar] : []).concat(d.gecmis).slice(0, 20);
        f.setContent(JSON.stringify({ ayar: yeni, gecmis: gecmis }));
        CacheService.getScriptCache().remove('okuAyar');
        return { ok: true, ayar: yeni, gecmis: gecmis.map(g => ({ t: g.t, s: g.s })) };
      });
    }
    return { error: 'Bilinmeyen işlem' };
  }

  // ===================== Hatim bırak: okuyucunun kendi yerleri ve yer bırakma =====================
  /* Kayıtlı okuyucu: { ad: okuyucu adı, a: aracı (hesap sahibi) }. Panodaki "Aracı (Okuyucu)" ya da "Okuyucu" kayıtları onundur. */
  function benimMi_(kim) {
    const ad = hsLow(hsTemiz(kim && kim.ad)), a = hsLow(hsTemiz(kim && kim.a));
    if (!ad) return () => false;
    return v => { v = String(v == null ? '' : v).trim(); if (bos(v)) return false; return hsLow(okuyucu(v)) === ad && hsLow(araci(v)) === a; };
  }
  /* Bir hücrede iki kişi olabilir ("Ali / Veli", "Ali # Veli") */
  const parcalar = v => String(v == null ? '' : v).split(/\s*[\/#]\s*|\s+-\s+/).map(x => x.trim()).filter(Boolean);
  /* Kur'an satırında boşluklar sağdaki hatimlerden kaydırılarak doldurulur (panodaki "boşlukları doldur" ile aynı kural) */
  function kuranKaydir_(d, r) {   /* 30 Gün ve Haftalık Kur'an Hatmi sütunları kaydırmaya girmez */
    const isX = v => String(v || '').trim().charAt(0) === '~';
    const D = d.hatimler.map((_, c) => c).filter(c => !ozMi(d, c) && !grupMi(d, c));
    const vals = D.map(c => String(d.hatimler[c][r] || '').trim() || 'Boş'), idx = vals.map((_, c) => c);
    const keep = idx.filter(c => !bos(vals[c]) && !isX(vals[c])).concat(idx.filter(c => isX(vals[c])));
    const tasindi = [];
    keep.forEach((from, to) => { if (from !== to) { d.hatimler[D[to]][r] = vals[from]; if (!isX(vals[from])) tasindi.push({ v: vals[from], from: D[from], to: D[to] }); } });
    for (let c = keep.length; c < vals.length; c++) d.hatimler[D[c]][r] = 'Boş';
    return tasindi;
  }
  function cevsenKaydir_(L, s) {
    const R = L.satirlar[s]; if (!R) return [];
    const n = (L.gruplar || []).length || (R.isimler || []).length, eski = (R.isimler || []).slice();
    const f = eski.filter(x => x && String(x).trim());
    R.isimler = Array.from({ length: Math.max(n, eski.length) }, (_, c) => c < f.length ? f[c] : '');
    return f.filter((x, i) => eski[i] !== x);
  }
  /* Okuma dizininde bir panonun kayıtlarını düzenler; L'si boşalan kişi dizinden çıkar */
  function dizinDuzenle_(ic, pano, fn) {
    const f = ic.dizinDosyasi_(); if (!f) return;
    let j = {}; try { j = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) { j = {}; }
    const P = j[pano] = j[pano] || { t: Date.now(), m: {} }; P.m = P.m || {};
    fn(P.m);
    Object.keys(P.m).forEach(k => { if (!P.m[k] || !Array.isArray(P.m[k].L) || !P.m[k].L.length) delete P.m[k]; });
    f.setContent(JSON.stringify(j));
    CacheService.getScriptCache().remove('dizin');
  }
  /* Kişinin bütün panolardaki okuma yerleri (okuma uygulamasının listesi için) */
  function dizinYerleri_(ic, ad) {
    const dz = dizinOku_(ic), k = hsLow(hsTemiz(ad)), out = [];
    ['kuran', 'ucaylar', 'cevsen'].forEach(p => { const e = dz[p] && dz[p].m && dz[p].m[k]; if (e && Array.isArray(e.L)) e.L.forEach(x => { if (x && x.q) out.push({ pano: p, ek: x.ek || '', q: x.q }); }); });
    return out;
  }
  function yerlerim_(ic, b) {
    const ben = benimMi_(b.kim), out = [];
    if (!hsLow(b.kim && b.kim.ad)) return { error: 'İsim bulunamadı' };
    try {
      const t = ic.storeOku_('kuran');
      if (t) { const d = JSON.parse(t); d.hatimler.forEach((col, c) => col.forEach((v, r) => { const P = parcalar(v); if (P.some(ben)) out.push({ pano: ayMi(d, c) ? 'kuran30' : hfMi(d, c) ? 'kuranhf' : 'kuran', c: c, r: r, etiket: kolAd(d, c) + ', ' + (r + 1) + '. cüz' + (ayMi(d, c) && ayCuz_(r) !== r + 1 ? ' (bu ay ' + ayCuz_(r) + '. cüz)' : hfMi(d, c) && hfCuz_(r) !== r + 1 ? ' (bu hafta ' + hfCuz_(r) + '. cüz)' : '') + (P.length > 1 ? paylasBirak_(v, ben).ek.join(',') : ''), ortak: P.length > 1 }); })); }
    } catch (e) {}
    try {
      const S = ic.storeOku_('ucaylar');
      if (S) { const hv = hsLow(ucHavuz(S)); ucKayitlar(S).filter(r => ben(r.kisi) && (!hv || hsLow(r.kisi) !== hv || r.kendi === true)).sort((x, y) => recSpan(x)[0] - recSpan(y)[0]).forEach(r => out.push({ pano: 'ucaylar', id: r.id, etiket: etiket(r) })); }
    } catch (e) {}
    try {
      const S = ic.storeOku_('cevsen'), L = S && S.docs['liste/aktif'];
      if (L) (L.satirlar || []).forEach((R, s) => (R.isimler || []).forEach((v, g) => { if (ben(v)) out.push({ pano: 'cevsen', g: g, s: s, etiket: ((L.gruplar || [])[g] || (g + 1) + '. Grup') + ', ' + (s + 1) + '. sıra' }); }));
    } catch (e) {}
    try { const H = hkOku_(); H.isim.forEach((G, g) => (G || []).forEach((v, s) => { if (ben(v)) out.push({ pano: 'hizbk', g: g, s: s, etiket: hkGrup(H, g) + ', ' + (s + 1) + '. sıra' }); })); } catch (e) {}
    out.forEach(x => { x.hatim = PANO_AD[x.pano]; });
    return { yerler: out };
  }
  function birak_(ic, b) {
    const pano = String(b.pano || ''); if (!PANO_AD[pano]) return { error: 'Geçersiz hatim' };
    const ben = benimMi_(b.kim), kad = adTemiz(b.kim && b.kim.ad), ka = adTemiz(b.kim && b.kim.a), tam = ka ? ka + ' (' + kad + ')' : kad;
    if (kad.length < 2) return { error: 'İsim bulunamadı' };
    if (!sinir_('birak_' + hsLow(tam).replace(/\s/g, ''))) return { error: 'Çok sayıda işlem yapıldı. Lütfen bir süre sonra tekrar deneyin.' };
    const zaman = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm');
    const sonuc = ic.kilitle_(() => {
      if (pano === 'kuran' || pano === 'kuran30' || pano === 'kuranhf') {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t), c = Math.floor(+b.c), r = Math.floor(+b.r);
        if (!d.hatimler[c] || !isInt(r, 0, 29)) return { error: 'Yer bulunamadı' };
        const v = String(d.hatimler[c][r] || '').trim(), P = parcalar(v);
        if (!P.some(ben)) return { yok: true };
        const yer = kolAd(d, c) + ', ' + (r + 1) + '. cüz';
        const ekEski = kolAd(d, c);
        /* iki kişinin paylaştığı yer: yalnız bırakanın kısmı boşalır, ötekinin yeri değişmez (ikisi de boşsa aşağıda bütün cüz boşalır) */
        const pb = P.length > 1 ? paylasBirak_(v, ben) : null;
        if (pb && pb.kalan.length) {
          const yerY = yer + pb.ek.join(','), m = birakildi_() + P.filter(ben).join(', ') + ' → ' + yerY + ' boşaldı (kalan: ' + pb.kalan.join(', ') + ')';
          d.hatimler[c][r] = pb.v;
          d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
          d.geri = [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: new Date().toISOString(), m: m.slice(0, 160), cells: [[c, r, v]], cols: d.hatimler.length, basliklar: d.hatimler.map((_, i) => kolAd(d, i)) }].concat(d.geri || []).slice(0, 30);
          ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
          try { dizinDuzenle_(ic, 'kuran', M => P.filter(ben).forEach(p => { const e = M[hsLow(hsTemiz(p))]; if (e && Array.isArray(e.L)) e.L = e.L.filter(x => !pb.ek.some(z => x.ek === ekEski + z)); })); } catch (e) {}
          return { ok: true, yer: yerY, kalan: pb.kalan };
        }
        /* panodaki "Geri al" için önceki hâl (panonun geri kaydıyla aynı biçim) */
        const once = d.hatimler.map(x => x.slice()), basOnce = d.hatimler.map((_, i) => kolAd(d, i));
        /* aynı hatimde başka yeri de varsa yalnız bırakılan yer okuma listesinden çıkar */
        const bugunC = ayMi(d, c) ? ayCuz_(r) : hfMi(d, c) ? hfCuz_(r) : kuranSatirCz_(ic, d)[r], ayniYer = x => { const n = yerNo_(x.q); return !n || n === bugunC || !once[c].some((z, r2) => r2 !== r && parcalar(z).some(ben)); };
        d.hatimler[c][r] = 'Boş';
        const tas = ozMi(d, c) || grupMi(d, c) ? [] : kuranKaydir_(d, r);
        const m = birakildi_() + v + ' → ' + yer + ' boşaldı' + (tas.length ? ' (sağdan kaydırıldı: ' + tas.map(x => x.v + ' ' + kolAd(d, x.from) + ' → ' + kolAd(d, x.to)).join(', ') + ')' : '');
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        const cells = [];
        once.forEach((col, cc) => col.forEach((o, rr) => { if (o !== (d.hatimler[cc] || [])[rr]) cells.push([cc, rr, o]); }));
        if (cells.length) d.geri = [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: new Date().toISOString(), m: (birakildi_() + v + ' (' + yer + ')').slice(0, 160), cells: cells, cols: once.length, basliklar: basOnce }].concat(d.geri || []).slice(0, 30);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try {
          dizinDuzenle_(ic, 'kuran', M => {
            P.forEach(p => { const e = M[hsLow(hsTemiz(p))]; if (e && Array.isArray(e.L)) e.L = e.L.filter(x => !(x.ek === ekEski && ayniYer(x)) && !(P.length > 1 && String(x.ek).indexOf(ekEski + ' (') === 0)); });
            /* kayan kişilerin okuma yeri aynı (cüz sırası değişmez), yalnız hatim adı değişir */
            tas.forEach(x => { const a = kolAd(d, x.from); parcalar(x.v).forEach(p => { const e2 = M[hsLow(hsTemiz(p))]; if (e2 && Array.isArray(e2.L)) e2.L.forEach(y => { if (y.ek === a || String(y.ek).indexOf(a + ' (') === 0) y.ek = kolAd(d, x.to) + y.ek.slice(a.length); }); }); });
          });
        } catch (e) {}
        return { ok: true, yer: yer, kayan: tas.length };
      }
      if (pano === 'hizbk') {
        const H = hkOku_(), g = Math.floor(+b.g), s = Math.floor(+b.s);
        if (!H.isim[g] || !isInt(s, 0, HK_N - 1)) return { error: 'Yer bulunamadı' };
        const v = String(H.isim[g][s] || '').trim(); if (!ben(v)) return { yok: true };
        const yer = hkGrup(H, g) + ', ' + (s + 1) + '. sıra';
        H.isim[g][s] = '';
        const kayan = hkKaydir_(H, s);
        H.gecmis = [{ t: new Date().toISOString(), m: birakildi_() + v + ' (' + yer + ')' + (kayan.length ? ', boşluk sonraki gruptan kaydırıldı' : '') }].concat(H.gecmis).slice(0, 300);
        hkYaz_(H);
        return { ok: true, yer: yer, kayan: kayan.length };
      }
      if (pano === 'cevsen') {
        const S = ic.storeOku_('cevsen'), L = S && S.docs['liste/aktif']; if (!L) return { error: 'Cevşen panosu bulunamadı' };
        const g = Math.floor(+b.g), s = Math.floor(+b.s), R = (L.satirlar || [])[s];
        if (!R || !isInt(g, 0, 99)) return { error: 'Yer bulunamadı' };
        const v = String((R.isimler || [])[g] || '').trim(); if (!ben(v)) return { yok: true };
        const yer = ((L.gruplar || [])[g] || (g + 1) + '. Grup') + ', ' + (s + 1) + '. sıra';
        const onceki = JSON.parse(JSON.stringify(L));
        R.isimler[g] = '';
        const kayan = cevsenKaydir_(L, s);
        S.docs['gecmis/' + Date.now()] = { t: new Date().toISOString(), baslik: (birakildi_() + v + ' (' + yer + ')' + (kayan.length ? ', boşluk sağdan kaydırıldı' : '')).slice(0, 140), onceki: onceki };
        ic.storeYaz_('cevsen', S); ic.revArttir_('cevsen');
        /* başka Cevşen yeri kalmadıysa okuma dizininden çıkar */
        const kaldi = (L.satirlar || []).some(x => (x.isimler || []).some(y => hsLow(hsTemiz(y)) === hsLow(hsTemiz(v))));
        try { const bq = kaldi ? yerNo_(cevsenQ_(dizinOku_(ic), onceki, s)) : 0; dizinDuzenle_(ic, 'cevsen', M => { const k = hsLow(hsTemiz(v)); if (!kaldi) delete M[k]; else if (bq && M[k]) M[k].L = M[k].L.filter(x => yerNo_(x.q) !== bq); }); } catch (e) {}
        return { ok: true, yer: yer };
      }
      /* Üç Aylar: kayıt silinir; boş yer hesabı (havuz) varsa yer ona yazılır */
      const S = ic.storeOku_('ucaylar'); if (!S) return { error: 'Üç Aylar panosu bulunamadı' };
      const id = String(b.id || ''), r = S.docs['verilen/' + id];
      if (!r || !ben(r.kisi)) return { yok: true };
      const yer = etiket(r), hv = ucHavuz(S), eski = Object.assign({}, r), kisi = r.kisi;
      delete S.docs['verilen/' + id];
      const ekle = [];
      const sp = recSpan(eski), acikti = ucKayitlar(S).some(x => { const y = recSpan(x); return y[0] <= sp[0] && y[1] >= sp[1] && ucAcikSahip(S, x.kisi, sp).length; });   /* isteyene açık yer: sahibinde duruyor, boşa çıkmaz */
      if (hv && !acikti && !eski.vekil && (hsLow(hv) !== hsLow(kisi) || eski.kendi === true)) {   /* vekil: yer hâlâ gençte, boşalmaz */ const y = Object.assign({}, eski, { kisi: hv }); delete y.kendi; S.docs['verilen/' + yeniId()] = y; ekle.push(y); }
      S.docs['gecmis/' + yeniId()] = { t: new Date().toISOString(), kaynak: 'uygulama', baslik: (birakildi_() + kisi + ' → ' + yer + (hv && !acikti ? ' (boş yer hesabına geçti)' : '')).slice(0, 120), ekle: ekle, sil: [eski] };
      ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar');
      try {
        const q = ucOkumaQ(okuyucu(kisi), ucKisi_(S, kisi));
        dizinDuzenle_(ic, 'ucaylar', M => { const k = hsLow(hsTemiz(kisi)); if (!q) delete M[k]; else if (M[k]) M[k].L = [{ ek: '', q: q }]; });
      } catch (e) {}
      return { ok: true, yer: yer };
    });
    if (sonuc && (sonuc.ok || sonuc.talep)) {
      bildir_((sonuc.talep ? '🙋 ' : '🚪 ') + PANO_AD[pano] + ': hatim bırakma – ' + tam,
        (sonuc.talep ? 'Okuma uygulamasından hatmi bırakma isteği geldi. Bu yer iki kişi arasında paylaşıldığı için panoda değiştirilmedi; panodan elle düzenleyin.\n\nHücre: ' + sonuc.hucre
          : 'Okuma uygulamasından hatim bırakıldı; kayıt panodan silindi.') +
        '\n\nHatim: ' + PANO_AD[pano] + '\nYer: ' + sonuc.yer + '\nİsim: ' + tam + '\nZaman: ' + zaman +
        (sonuc.kalan ? '\n\nCüzün öteki kısmı değişmedi: ' + sonuc.kalan.join(', ') : '') +
        (sonuc.ok ? (sonuc.kayan ? '\n\nBoşluk, sağdaki hatimlerden kaydırılarak dolduruldu.' : '') + '\n\nİşlem panonun Geçmiş bölümünden geri alınabilir.' : ''),
        { tur: sonuc.talep ? 'talep' : 'birak', pano: pano, isim: tam, yer: sonuc.yer });
    }
    return sonuc;
  }

  // ===================== Ortak okumalar (Sekine, Salât-ı Tefriciye, Tahmidiye …) =====================
  /* Yönetici "Okuma Uygulaması" panosundan açılır; okuma uygulamasında herkes görür, okudukça ortak sayaç artar.
     { id, tur: 'sekine'|'tefriciye'|'tahmidiye', ad, hedef, not, say, tamam (tamamlanan tur), acik, t,
       alanlar: [{ c: telefon kimliği, ad, t, n: aldığı adet, o: okuduğu adet }] (ön alımlı türlerde) }
     Ön alım: kişi okumadan önce yer alır; alınan toplam hedefi geçemez, böylece fazla okunmaz.
       tahmidiye: her yer bir okumadır (hedef = yer sayısı); bir telefon ilave yer de alabilir (ör. ailesi için)
       tefriciye: yer alınmaz (2026-12-21); okuyan okuduğu adedi kaydeder, alanlar yalnız okunanları tutar (n = o)
     Hedefe ulaşınca okuma "tamamlandı" olarak kalır (yer alınmaz); yeni tur panodan "Sayacı sıfırla" ile ya da
     okuma uygulamasındaki "Yeniden başlat" düğmesiyle (ortakYeniden) başlar; düğme yerler dolunca açılır (tamamlanmayı
     beklemez, çünkü bazıları "Okudum" demeyi unutabilir). Düğme panodan kaldırılabilir (yb: false). */
  const ORTAK_TUR = { sekine: 'Sekine', tefriciye: 'Salât-ı Tefriciye', tahmidiye: 'Tahmidiye' };
  const KISI_TUR = { tahmidiye: 'tek', tefriciye: 'adet' };
  const cihazTemiz = c => { c = String(c || ''); return /^[a-z0-9]{6,30}$/.test(c) ? c : ''; };
  const alanBul = (o, c) => c ? (o.alanlar || []).filter(a => a.c === c)[0] : null;
  const aN = a => Math.max(1, +a.n || 1), aO = a => a.o != null ? +a.o || 0 : (a.ok ? 1 : 0);   /* eski kayıtlar: ok */
  const alinanTop = o => (o.alanlar || []).reduce((t, a) => t + aN(a), 0);
  const okunanTop = o => (o.alanlar || []).reduce((t, a) => t + Math.min(aN(a), aO(a)), 0);
  /* Ortak okumalar Drive'daki ortak-okuma.json dosyasında durur (Apps Script ayarına en çok 9 KB sığar, ~70 kişide dolardı).
     Dosya yoksa eski ayardaki kayıtlar okunur ve ilk yazışta dosyaya taşınır. Dosya okunamazsa hata verilir: üstüne boş liste yazılmasın. */
  const ORTAK_DOSYA = 'ortak-okuma.json';
  /* Tefriciye'de önden alınıp okunmamış adetler yok sayılır: yalnız okunan kadar yer tutulur */
  const ortakOku_ = () => {
    const L = ortakHam_();
    L.forEach(o => { if (KISI_TUR[o.tur] === 'adet') { o.alanlar = (o.alanlar || []).filter(a => aO(a) > 0); o.alanlar.forEach(a => { a.o = aO(a); a.n = a.o; delete a.ok; }); } });
    return L;
  };
  const ortakHam_ = () => {
    const f = dosya_('dosya_ortak', ORTAK_DOSYA);
    if (f) { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8') || '[]'); if (!Array.isArray(j)) throw new Error('Ortak okuma dosyası bozuk'); return j; }
    if (props_().getProperty('dosya_ortak')) throw new Error('Ortak okuma dosyası okunamadı');
    try { return JSON.parse(props_().getProperty('ortak_okuma') || '[]') || []; } catch (e) { return []; }
  };
  const ortakYaz_ = L => {
    const t = JSON.stringify(L.slice(0, 30)); let f = dosya_('dosya_ortak', ORTAK_DOSYA);
    if (f) f.setContent(t); else f = klasor_().createFile(ORTAK_DOSYA, t, 'application/json');
    if (props_().getProperty('dosya_ortak') !== f.getId()) props_().setProperty('dosya_ortak', f.getId());
  };
  const kisiDurum = (o, c) => {
    const a = alanBul(o, c), n = a ? aN(a) : 0, ok = a ? Math.min(n, aO(a)) : 0;
    return { say: o.say || 0, hedef: o.hedef, tur: o.tamam || 0, alinan: alinanTop(o), ben: a ? (ok >= n ? 2 : 1) : 0, benN: n, benO: ok, adet: KISI_TUR[o.tur] === 'adet', tamamlandi: !!o.tamamlandi, yb: o.yb !== false, acik: o.acik !== false };
  };
  const ortakDis = (o, c) => {
    const x = { id: o.id, tur: o.tur, ad: o.ad, hedef: o.hedef, not: o.not || '', say: o.say || 0, tur_say: o.tamam || 0, acik: o.acik !== false, t: o.t };
    if (KISI_TUR[o.tur]) { x.kisi = true; Object.assign(x, kisiDurum(o, c)); x.tur_say = o.tamam || 0; x.tur = o.tur; }
    return x;
  };
  /* yönetici listesi: yer alanların isimleri de */
  const ortakDisY = o => { const x = ortakDis(o); if (x.kisi) x.alanlar = (o.alanlar || []).map(a => ({ ad: a.ad, n: aN(a), o: Math.min(aN(a), aO(a)), ok: aO(a) >= aN(a), t: a.t })); return x; };
  function kisiTamam_(o) {
    o.say = okunanTop(o);
    if (o.hedef > 0 && o.say >= o.hedef && !o.tamamlandi) {
      o.tamam = (o.tamam || 0) + 1; o.tamamlandi = true;   /* yerler ve okuyanlar korunur; kart "Tamamlandı" gösterir */
      bildir_('👥 Ortak okuma tamamlandı: ' + o.ad, o.ad + ' ortak okuması ' + o.hedef + (KISI_TUR[o.tur] === 'tek' ? ' kişi tarafından okundu' : ' sayısına ulaştı') + ' (' + o.tamam + '. tur).\nAllah kabul etsin.');
      return true;
    }
    return false;
  }
  /* Eski düzende yer telefona göre tutuluyordu (c2: telefonun eski kimliği). Kişi kimliğiyle (c) gelince
     o telefonun eski yerleri bu kişiye taşınır; böylece önceden alınmış yerler kaybolmaz. */
  function ortakTasi_(b) {
    const c = cihazTemiz(b.c), c2 = cihazTemiz(b.c2);
    if (!c || !c2 || c === c2) return null;
    const L0 = ortakOku_();
    if (!L0.some(o => alanBul(o, c2) && !alanBul(o, c))) return L0;   /* liste isteğinde dosya ikinci defa okunmasın */
    IC.kilitle_(() => {
      const L = ortakOku_(); let d = false;
      L.forEach(o => { const a = alanBul(o, c2); if (a && !alanBul(o, c)) { a.c = c; d = true; } });
      if (d) ortakYaz_(L);
    });
  }
  function ortak_(b) {
    let L0 = null; if (b.op !== 'ortakYonet') try { L0 = ortakTasi_(b); } catch (e) {}
    if (b.op === 'ortakListe') { const c = cihazTemiz(b.c); return { liste: (L0 || ortakOku_()).filter(o => o.acik !== false).map(o => ortakDis(o, c)) }; }
    /* okuma uygulamasından yeniden başlat: yalnız tamamlanmış ve düğmesi açık okumalarda */
    if (b.op === 'ortakYeniden') {
      const id = String(b.id || ''), c = cihazTemiz(b.c);
      return IC.kilitle_(() => {
        const L = ortakOku_(), o = L.filter(x => x.id === id)[0];
        if (!o || o.acik === false) return { error: 'Bu ortak okuma kapatılmış.', yok: true };
        if (!KISI_TUR[o.tur]) return { error: 'Bu ortak okuma yeniden başlatılamaz.' };
        if (o.yb === false) return { error: 'Yeniden başlatma kapalı.' };
        if (!o.tamamlandi && alinanTop(o) < o.hedef) return Object.assign({ ok: true, zaten: true }, kisiDurum(o, c));   /* yerler dolmamış ya da başkası başlatmış */
        if (!o.tamamlandi) o.tamam = (o.tamam || 0) + 1;   /* dolmuş ama "Okudum" eksik kalmış tur da sayılır */
        o.say = 0; o.alanlar = []; o.tamamlandi = false; ortakYaz_(L);
        bildir_('👥 Ortak okuma yeniden başlatıldı: ' + o.ad, o.ad + ' ortak okuması okuma uygulamasından yeniden başlatıldı' + (b.ad ? ' (' + adTemiz(b.ad) + ')' : '') + '. Yeni tur: ' + ((o.tamam || 0) + 1) + '.');
        return Object.assign({ ok: true }, kisiDurum(o, c));
      });
    }
    /* yer al: alınan toplam hedefi geçemez; Tahmidiye'de bir telefon bir yer alır, Tefriciye'de payını artırabilir */
    if (b.op === 'ortakAl' || b.op === 'ortakBirak') {
      const id = String(b.id || ''), c = cihazTemiz(b.c);
      if (!c) return { error: 'Geçersiz istek' };
      return IC.kilitle_(() => {
        const L = ortakOku_(), o = L.filter(x => x.id === id)[0];
        if (!o || o.acik === false) return { error: 'Bu ortak okuma kapatılmış.', yok: true };
        const tip = KISI_TUR[o.tur]; if (!tip) return { error: 'Bu ortak okumada yer alınmaz.' };
        if (tip === 'adet' && b.op === 'ortakAl') return { error: 'Artık yer alınmıyor. Karta dokunup okuyabilir, okuduğunuz adedi kaydedebilirsiniz.' };
        o.alanlar = o.alanlar || [];
        const a = alanBul(o, c);
        if (b.op === 'ortakBirak') {   /* okunmamış payı bırakır */
          if (a) { if (aO(a) > 0) a.n = aO(a); else o.alanlar = o.alanlar.filter(x => x !== a); ortakYaz_(L);
            hareket_('👥 ' + (a.ad || adTemiz(b.ad) || 'İsimsiz') + ' – ' + o.ad + ' yerini bıraktı', { tur: 'ortak', isim: a.ad || adTemiz(b.ad) || '', yer: o.ad }, true); }
          return Object.assign({ ok: true }, kisiDurum(o, c));
        }
        if (o.tamamlandi) return Object.assign({ dolu: true }, kisiDurum(o, c));
        const kalan = o.hedef - alinanTop(o);
        if (kalan <= 0) return Object.assign({ dolu: true }, kisiDurum(o, c));
        let adet = Math.floor(+b.adet || 0) || (tip === 'tek' ? 1 : 0);
        if (!isInt(adet, 1, 10000000)) return { error: 'Adet yazın.' };
        adet = Math.min(adet, kalan);
        if (a) { a.n = aN(a) + adet; if (a.o == null) a.o = aO(a); delete a.ok; }
        else o.alanlar.push({ c: c, ad: adTemiz(b.ad) || 'İsimsiz', t: new Date().toISOString(), n: adet, o: 0 });
        ortakYaz_(L);
        hareket_('👥 ' + ((a && a.ad) || adTemiz(b.ad) || 'İsimsiz') + ' – ' + o.ad + (tip === 'tek' ? ' yer aldı' : ': ' + adet + ' adet aldı'), { tur: 'ortak', isim: (a && a.ad) || adTemiz(b.ad) || '', yer: o.ad }, true);
        return Object.assign({ ok: true, verilen: adet }, kisiDurum(o, c));
      });
    }
    if (b.op === 'ortakSay') {
      const id = String(b.id || ''), n = Math.floor(+b.ekle || 0);
      if (!isInt(n, -1000, b.yeni ? 10000 : 1000)) return { error: 'Geçersiz sayı' };
      return IC.kilitle_(() => {
        const L = ortakOku_(), o = L.filter(x => x.id === id)[0];
        if (!o) return { error: 'Ortak okuma bulunamadı', yok: true };
        const tip = KISI_TUR[o.tur];
        if (tip) {   /* ön alımlı: okumalar kişinin payına kadar sayılır */
          const c = cihazTemiz(b.c); o.alanlar = o.alanlar || [];
          /* Yer almadan okuma (yeni): "Kaydet" denilen sayının hepsi yazılır; hedefi biraz aşabilir.
             is: aynı onay iki kez gelirse (cevap yolda kaybolduysa) ikinci kez sayılmaz */
          if (b.yeni && tip === 'adet' && n > 0) {
            let a = alanBul(o, c); const no = String(b.is || '').slice(0, 24);
            if (a && no && a.is === no) return Object.assign({}, kisiDurum(o, c), { bitti: false, eklenen: a.isN || 0 });
            const v = c && o.acik !== false ? n : 0;
            if (!v) return Object.assign({}, kisiDurum(o, c), { bitti: false, eklenen: 0 });
            if (a) { const ok = aO(a); a.n = aN(a) + v; a.o = ok + v; delete a.ok; }
            else { a = { c: c, ad: adTemiz(b.ad) || 'İsimsiz', t: new Date().toISOString(), n: v, o: v }; o.alanlar.push(a); }
            a.okT = new Date().toISOString(); if (no) { a.is = no; a.isN = v; }
            const bitti = kisiTamam_(o); ortakYaz_(L);
            hareket_('👥 ' + (a.ad || 'İsimsiz') + ' – ' + o.ad + ': ' + v + ' adet okudu', { tur: 'ortak', isim: a.ad || '', yer: o.ad }, true);
            return Object.assign({}, kisiDurum(o, c), { bitti: bitti, eklenen: v });
          }
          /* −1: kişi yalnız kendi okuduğu kadarını geri alabilir; tur bu okumayla tamamlanmışsa yeniden açılır */
          if (n < 0 && tip === 'adet' && o.acik !== false) {
            const g = alanBul(o, c), geri = g ? Math.min(-n, aO(g)) : 0;
            if (geri) {
              g.o = aO(g) - geri; delete g.ok; o.say = okunanTop(o);
              if (o.tamamlandi && o.say < o.hedef) { o.tamamlandi = false; o.tamam = Math.max(0, (o.tamam || 0) - 1); }
              ortakYaz_(L);
            }
            return Object.assign({}, kisiDurum(o, c), { bitti: false });
          }
          if (!n || o.acik === false || o.tamamlandi) return Object.assign({}, kisiDurum(o, c), { bitti: false });
          let a = alanBul(o, c);
          if (n < 0) return Object.assign({}, kisiDurum(o, c), { bitti: false });
          if (!a) {   /* yer almadan okuduysa: boş yer varsa ona yazılır, yoksa sayılmaz */
            const kalan = o.hedef - alinanTop(o);
            if (!c || kalan <= 0) return Object.assign({}, kisiDurum(o, c), { bitti: false, fazla: true });
            a = { c: c, ad: adTemiz(b.ad) || 'İsimsiz', t: new Date().toISOString(), n: tip === 'tek' ? 1 : Math.min(n, kalan), o: 0 }; o.alanlar.push(a);
          }
          if (a.o == null) { a.o = aO(a); delete a.ok; }
          if (tip === 'adet') a.n = a.o + n;   /* eski sürümde açık kalmış sayaçlar */
          const ekle = Math.max(0, Math.min(n, aN(a) - a.o));
          if (!ekle) return Object.assign({}, kisiDurum(o, c), { bitti: false, zaten: tip === 'tek', fazla: tip !== 'tek' });
          a.o += ekle; a.okT = new Date().toISOString();
          const bitti = kisiTamam_(o); ortakYaz_(L);
          return Object.assign({}, kisiDurum(o, c), { bitti: bitti, fazla: ekle < n && tip !== 'tek' });
        }
        let bitti = false;
        if (n && o.acik !== false) { o.say = Math.max(0, (o.say || 0) + n); while (o.hedef > 0 && o.say >= o.hedef) { o.say -= o.hedef; o.tamam = (o.tamam || 0) + 1; bitti = true; } ortakYaz_(L); }
        if (bitti) bildir_('👥 Ortak okuma tamamlandı: ' + o.ad, o.ad + ' ortak okuması ' + o.hedef + ' sayısına ulaştı (' + o.tamam + '. tur).\nAllah kabul etsin.');
        return { say: o.say || 0, hedef: o.hedef, tur: o.tamam || 0, bitti: bitti, acik: o.acik !== false };
      });
    }
    /* yönetim (pano şifresiyle) */
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    return IC.kilitle_(() => {
      let L = ortakOku_();
      const id = String(b.id || ''), o = L.filter(x => x.id === id)[0];
      if (b.islem === 'ekle' || b.islem === 'duzenle') {
        const tur = ORTAK_TUR[b.tur] ? b.tur : (o ? o.tur : 'sekine'), hedef = Math.floor(+b.hedef || 0);
        if (!isInt(hedef, 1, 10000000)) return { error: 'Hedef sayı 1 ile 10.000.000 arasında olmalı.' };
        const ad = String(b.ad || '').replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60) || ORTAK_TUR[tur];
        const not = String(b.not || '').replace(/[<>]/g, '').trim().slice(0, 300);
        if (b.islem === 'ekle') L.unshift({ id: 'o' + Date.now().toString(36), tur: tur, ad: ad, hedef: hedef, not: not, say: 0, tamam: 0, acik: true, t: new Date().toISOString() });
        else if (o) { o.ad = ad; o.hedef = hedef; o.not = not; o.tur = tur; }
      } else if (o && b.islem === 'sil') L = L.filter(x => x !== o);
      else if (o && b.islem === 'sifirla') { o.say = 0; o.alanlar = []; o.tamamlandi = false; }   /* yeni tur: tamamlanan tur sayısı korunur */
      else if (o && b.islem === 'alanSil' && KISI_TUR[o.tur]) {   /* okunmamış payı boşaltır; hiç okumadıysa kişi listeden çıkar */
        const i = Math.floor(+b.ai), a = (o.alanlar || [])[i];
        if (a) { if (aO(a) > 0) { a.o = aO(a); a.n = a.o; delete a.ok; } else o.alanlar.splice(i, 1); o.say = okunanTop(o); if (o.say < o.hedef) o.tamamlandi = false; }
      }
      else if (o && b.islem === 'ybAc') o.yb = true;
      else if (o && b.islem === 'ybKapat') o.yb = false;
      else if (o && b.islem === 'ac') o.acik = true;
      else if (o && b.islem === 'kapat') o.acik = false;
      if (b.islem && b.islem !== 'liste') ortakYaz_(L);
      return { ok: true, liste: L.map(ortakDisY) };
    });
  }

  /* Okuma uygulaması giriş ekranı: isim yazılırken yakın isimler (okuBul çok kayıtta isim vermediği için).
     Yazılan her kelime, adın en çok benzeyen kelimesiyle karşılaştırılır; en benzer 8 kişi yerleriyle döner. */
  function okuOner_(b) {
    const nrm = t => String(t || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u')
      .replace(/[âàá]/g, 'a').replace(/[îí]/g, 'i').replace(/û/g, 'u').replace(/[.,;:'"()\-_/]+/g, ' ').replace(/\s+/g, ' ').trim();
    const lev = (a, c) => { const m = a.length, n = c.length; if (!m) return n; if (!n) return m; const d = []; for (let j = 0; j <= n; j++) d[j] = j;
      for (let i = 1; i <= m; i++) { let on = d[0]; d[0] = i; for (let j = 1; j <= n; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, on + (a[i - 1] === c[j - 1] ? 0 : 1)); on = t; } } return d[n]; };
    const T = nrm(b.ad).slice(0, 60).split(' ').filter(Boolean);
    if (!T.length || T.join('').length < 2) return { liste: [] };
    const puan = ad => { const W = nrm(ad).split(' ').filter(Boolean); if (!W.length) return 0; let top = 0;
      T.forEach(t => { let en = 0; W.forEach(w => { const v = w.indexOf(t) === 0 ? 1 : 1 - lev(t, w.slice(0, Math.max(t.length, Math.min(w.length, t.length + 2)))) / Math.max(t.length, w.length, 1); if (v > en) en = v; }); top += en; });
      return top / T.length; };
    const d = dizinOku_(IC), A = {};
    Object.keys(d).forEach(p => { const m = (d[p] && d[p].m) || {};
      Object.keys(m).forEach(k => { const e = m[k]; if (!e || !e.ad || !Array.isArray(e.L) || !e.L.length) return;
        const ak = nrm(e.ad) + '|' + nrm(e.a || ''); const a = A[ak] = A[ak] || { ad: e.ad, a: e.a || '', L: [] };
        e.L.forEach(x => { if (x && x.q) a.L.push({ pano: p, ek: String(x.ek || ''), q: String(x.q) }); }); }); });
    const L = Object.keys(A).map(k => A[k]).filter(a => a.L.length).map(a => (a.p = puan(a.ad), a)).filter(a => a.p >= 0.55)
      .sort((x, y) => y.p - x.p || String(x.ad).localeCompare(String(y.ad), 'tr')).slice(0, 8);
    return { liste: L.map(a => ({ ad: a.ad, a: a.a, L: a.L })) };
  }

  /* Okuma sayfasındaki "✓ Okudum" (kuran-oku) her işaretlemede buraya bildirir, okuma-kayit.json'a yazar:
     { "<pano>|<katılmış ad>|<id>": { ad, pano, yer, e (dönem/gün sonu), t (ms) } }. v:0 ise (eskiyen/iptal
     edilen işaret) kayıt silinir; v:1/yoksa yazılır ya da güncellenir. Bu kayıt olmadan okumaIsaret_ (yukarı
     bkz.) hep boş döner ve "başka telefondan/tarayıcıdan" okunan yerler hiç görünmez. 45 günden eski kayıtlar
     elenir (okumaIsaret_ zaten yalnız son 40 güne bakıyor). */
  function okundu_(b) {
    const ad = adTemiz(b.ad); if (!ad || ad.length < 2) return { ok: true };
    const pano = String(b.pano || '').slice(0, 20), id = String(b.id || '').slice(0, 60);
    if (!pano || !id) return { ok: true };
    const kat = s => hsLow(s).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
    const k = pano + '|' + kat(ad) + '|' + id;
    return IC.kilitle_(() => {
      let f = dosya_('dosya_okukayit_h', 'okuma-kayit.json');
      if (!f) f = klasor_().createFile('okuma-kayit.json', '{}', 'application/json');
      props_().setProperty('dosya_okukayit_h', f.getId());
      let O = {}; try { O = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) {}
      if (+b.v === 0) delete O[k];
      else O[k] = { ad: ad, pano: pano, yer: String(b.yer || '').slice(0, 200), e: +b.e || 0, t: Date.now() };
      const sinir = Math.floor(Date.now() / 864e5) - 45;
      Object.keys(O).forEach(kk => { if (!(O[kk] && O[kk].e >= sinir)) delete O[kk]; });
      f.setContent(JSON.stringify(O));
      return { ok: true };
    });
  }

  /* Kişinin son 40 günlük "Okudum" işaretleri: başka telefondan / tarayıcıdan girince de bilinsin (iPhone'da uygulama, Safari ve
     WhatsApp ayrı hafıza kullanır). Kayıtlarda aracı yazmaz: bir panoda aynı isimde iki ayrı kişi varsa (ör. iki Fatma) o pano gönderilmez.
     → { L: { kuran: [[id, dönem sonu]], cevsen: [...], ucaylar: [...] } } */
  function okumaIsaret_(ic, b) {
    const kat = s => hsLow(s).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
    const ad = kat(hsTemiz(b.ad)), L = {}; if (!ad) return { L: L };
    const f = dosya_('dosya_okukayit_h', 'okuma-kayit.json'); if (!f) return { L: L };
    const O = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}, dz = dizinOku_(ic), sinir = Math.floor(Date.now() / 864e5) - 40;
    ['kuran', 'cevsen', 'ucaylar'].forEach(p => {
      const M = (dz[p] && dz[p].m) || {}, A = {}; Object.keys(M).forEach(k => { if (M[k] && kat(M[k].ad) === ad) A[kat(M[k].a)] = 1; });
      if (Object.keys(A).length === 1) L[p] = [];
    });
    Object.keys(O).forEach(k => { const x = O[k], id = k.split('|')[2]; if (x && L[x.pano] && id && x.e >= sinir && kat(hsTemiz(x.ad)) === ad) L[x.pano].push([id, x.e]); });
    return { L: L };
  }

  // ===================== Gençler: okuma ölçümü (yönetici bölümü → Bugün → Gençler) =====================
  /* okuma-genc.json: { L: { <katlanmış okuyucu adı|aracı>: { ad, t (eklenme, ms), hiz (sayfa başına sn) } }, K: { <aynı anahtar>: [ölçüm] } }
     gencMi / gencOlcum herkese açık: okuma sayfası (oku/takip.js) sorar ve gönderir; listede olmayanın ölçümü YAZILMAZ.
     gencListe / gencYaz yalnız yönetici şifresiyle. Kişi listeden çıkarılınca ölçümleri de silinir; ölçümler 40 gün tutulur. */
  const GENC_DOSYA = 'okuma-genc.json';
  function gencOku_() { const f = dosya_('dosya_okugenc', GENC_DOSYA); let d = null; if (f) { props_().setProperty('dosya_okugenc', f.getId()); d = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } d = d && typeof d === 'object' ? d : {}; d.L = d.L || {}; d.K = d.K || {}; return d; }
  function gencSakla_(d) { const f = dosya_('dosya_okugenc', GENC_DOSYA) || klasor_().createFile(GENC_DOSYA, '{}', 'application/json'); props_().setProperty('dosya_okugenc', f.getId()); f.setContent(JSON.stringify(d)); }
  const gencKat_ = s => hsLow(hsTemiz(s)).replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/â/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
  /* okuyan kişi listede mi → anahtarı. Aynı isimde iki ayrı kişi (ör. iki Fatma) karışmasın: aracı bilinmiyorsa ve ad tek değilse yok sayılır */
  function gencBul_(ic, d, b) {
    const ad = gencKat_(b.ad), a = gencKat_(b.a); if (!ad) return '';
    if (d.L[ad + '|' + a]) return a || !gencCok_(ic, ad) ? ad + '|' + a : '';
    if (a) return '';
    const ks = Object.keys(d.L).filter(k => k.split('|')[0] === ad); return ks.length === 1 && !gencCok_(ic, ad) ? ks[0] : '';
  }
  function gencCok_(ic, ad) {
    const dz = dizinOku_(ic), A = {};
    ['kuran', 'cevsen', 'ucaylar'].forEach(p => { const M = (dz[p] && dz[p].m) || {}; Object.keys(M).forEach(k => { if (M[k] && gencKat_(M[k].ad) === ad) A[gencKat_(M[k].a)] = 1; }); });
    return Object.keys(A).length > 1;
  }
  /* "Ben okuyayım": gencin Üç Aylar yeri, geri alınana kadar yöneticinin yerlerine de yazılır; gencin kaydına dokunulmaz.
     Eklenen kayıtlar panoda "vekil: <gencin anahtarı>" işaretiyle durur; durum da geri alma da yalnız bu işaretten bulunur. */
  const vekilKay_ = (S, k) => ucKayitlar(S).filter(r => r.vekil && (!k || r.vekil === k)).sort((x, y) => recSpan(x)[0] - recSpan(y)[0]);
  function vekilListe_(ic) {   /* → { anahtar: [{ y: yer adı, o, e: ilk ve son ayet (sure * 1000 + ayet) }] } */
    const V = {}, no = i => { const s = surahAt(i); return s * 1000 + i - OFF[s - 1] + 1; };
    try { const S = ic.storeOku_('ucaylar'); if (S) vekilKay_(S).forEach(r => { const a = recSpan(r); (V[r.vekil] = V[r.vekil] || []).push({ y: etiket(r), o: no(a[0]), e: no(a[1]) }); }); } catch (e) {}
    return V;
  }
  function vekilYaz_(ic, k, ad, kim) {   /* kim: yönetici { ad, a }; verilmezse geri alınır */
    const S = ic.storeOku_('ucaylar'); if (!S) return kim ? { error: 'Üç Aylar panosu bulunamadı.' } : null;
    const hv = ucHavuz(S), eski = vekilKay_(S, k), sil = eski.map(r => { const x = Object.assign({}, r); delete x.id; return x; }), ekle = [];
    if (kim) {
      const kad = adTemiz(kim.ad), ka = adTemiz(kim.a), ben = benimMi_({ ad: kad, a: ka }); if (kad.length < 2) return { error: 'Önce okuma uygulamasında kendi adınızla giriş yapın.' };
      if (gencKat_(kad) + '|' + gencKat_(ka) === k) return { error: 'Bu cihazda okuma uygulaması bu kişinin adıyla açık. Kendi adınızla açıp tekrar deneyin.' };
      const Y = ucKayitlar(S).filter(r => !r.vekil && r.kisi && gencKat_(okuyucu(r.kisi)) + '|' + gencKat_(araci(r.kisi)) === k && (!hv || hsLow(r.kisi) !== hsLow(hv) || r.kendi === true));
      if (!Y.length) return { error: 'Bu kişinin Üç Aylar hatminde yeri yok.' };
      const kendi = hv && ben(hv), var_ = ucKayitlar(S).filter(r => !r.vekil && ben(r.kisi))[0], isim = kendi ? hv : var_ ? var_.kisi : ka ? ka + ' (' + kad + ')' : kad;
      Y.forEach(r => { const x = Object.assign({}, r, { kisi: isim, vekil: k }); delete x.id; delete x.kendi; if (kendi) x.kendi = true; ekle.push(x); });
    }
    if (!eski.length && !ekle.length) return null;
    eski.forEach(r => { delete S.docs['verilen/' + r.id]; }); ekle.forEach(r => { S.docs['verilen/' + yeniId()] = r; });
    S.docs['gecmis/' + yeniId()] = { t: new Date().toISOString(), kaynak: 'uygulama', baslik: ('Gençler: ' + ad + (kim ? ' yeri size de eklendi → ' : ' yeri sizden çıkarıldı → ') + (kim ? ekle : eski).map(etiket).join(', ')).slice(0, 120), ekle: ekle, sil: sil };
    ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar');
    /* okuma dizini: eldeki yerler korunur, yalnız bu yerler eklenir ya da düşülür */
    const kisi = (ekle[0] || eski[0]).kisi;
    try {
      const m = (dizinOku_(ic).ucaylar || {}).m || {}, d = m[hsLow(hsTemiz(kisi))], sn = t => { const x = String(t).split('.').map(Number); return gi(x[0], x[1]); };
      const benim = ucKisi_(S, kisi).map(recSpan);
      let iv = []; if (d) (d.L || []).forEach(x => ((/(?:^|&)p=([^&]*)/.exec(x.q) || [])[1] || '').split(',').filter(Boolean).forEach(p => { const y = p.split('_'); iv.push([sn(y[2]), sn(y[3])]); }));
      merge(eski.map(recSpan)).forEach(z => { const N = []; iv.forEach(v => { if (v[1] < z[0] || v[0] > z[1]) return N.push(v); if (v[0] < z[0]) N.push([v[0], z[0] - 1]); if (v[1] > z[1]) N.push([z[1] + 1, v[1]]); }); iv = N; });
      const q = ucAralikQ(okuyucu(kisi), iv.concat(benim));
      if (q) dizinGuncelle_(ic, 'ucaylar', kisi, e => { e.L = [{ ek: '', q: q }]; }); else dizinDuzenle_(ic, 'ucaylar', M => { delete M[hsLow(hsTemiz(kisi))]; });
    } catch (e) {}
    return null;
  }
  /* Tekrarlı okuma (oku/telafi.js): veri klasörüne bırakılan "telafi-liste-….json" ({ "kim": ["Ad Soyad"], "n": 5, "gun": "2026-12-26" }) yöneticinin uygulamasına
     hazır liste olarak gider: bu kişilerin Üç Aylar yerleri n okumayla eklenir, "gun"den sonraki okunmayan günleri sorulur. Uygulama aynı id'yi bir kez uygular.
     "vekilBirak": true → bu kişilerden "Yerini ben de okuyayım" ile yöneticiye eklenmiş olanlar geri alınır (aynı yer iki kez görünmesin). */
  function telafiAl_(ic) {
    const it = klasor_().searchFiles('title contains "telafi-liste" and trashed = false'); if (!it.hasNext()) return;
    IC.kilitle_(() => {
      const f = it.next(); if (!/^telafi-liste-[a-z0-9-]{1,60}\.json$/.test(f.getName())) return;
      let j = null; try { if (f.getSize() < 5000) j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } catch (e) {}
      const kim = (j && Array.isArray(j.kim) ? j.kim : []).slice(0, 30).map(gencKat_).filter(Boolean), n = Math.max(0, Math.min(30, Math.round(+(j && j.n)) || 0));
      if (kim.length) { const d = gencOku_(); d.tl = { id: f.getId().slice(0, 40), kim: kim, n: n, gun: /^\d{4}-\d{2}-\d{2}$/.test(String(j.gun)) ? hfU(j.gun) / GUN : 0 }; gencSakla_(d);
        if (j.vekilBirak === true) Object.keys(d.L).forEach(k => { if (kim.indexOf(k.split('|')[0]) >= 0 || kim.indexOf(gencKat_(d.L[k].ad)) >= 0) vekilYaz_(ic, k, d.L[k].ad); });
      }
      f.setTrashed(true);
    });
  }
  /* gencin Üç Aylar yeri: { p: okuma sayfasının p= değeri, y: adı, sy: sayfa sayısı } */
  function gencUc_(S, k) {
    const hv = ucHavuz(S), Y = ucKayitlar(S).filter(r => !r.vekil && r.kisi && gencKat_(okuyucu(r.kisi)) + '|' + gencKat_(araci(r.kisi)) === k && (!hv || hsLow(r.kisi) !== hsLow(hv) || r.kendi === true)).sort((x, y) => recSpan(x)[0] - recSpan(y)[0]);
    const m = Y.length && /^p=([^&]+)/.exec(ucAralikQ('', Y.map(recSpan))); if (!m) return null;
    return { p: m[1], y: Y.map(etiket).join(', ').slice(0, 160), sy: Math.round(Y.reduce((a, r) => a + sayfaBoyu(recSpan(r)[0], recSpan(r)[1]), 0) * 10) / 10 };
  }
  function genc_(ic, b) {
    if (b.op === 'gencMi') return { t: gencBul_(ic, gencOku_(), b) ? 1 : 0 };
    if (b.op === 'gencOlcum') {
      const say = (x, enCok) => Math.max(0, Math.min(enCok, Math.round(+x) || 0)), id = String(b.id || '').replace(/[^a-z0-9]/g, '').slice(0, 20), simdi = Date.now();
      if (!id || !(+b.b > simdi - 40 * 864e5) || !(+b.s >= +b.b) || !(+b.s < simdi + 864e5)) return { ok: true };
      return IC.kilitle_(() => {
        const d = gencOku_(), k = gencBul_(ic, d, b); if (!k) return { ok: true };
        const o = { id: id, pano: String(b.pano || '').replace(/[^a-z0-9]/g, '').slice(0, 12), y: String(b.y || '').slice(0, 60), yer: String(b.yer || '').replace(/[<>]/g, '').slice(0, 80), gs: say(b.gs, 99999), ge: say(b.ge, 99999), b: +b.b, s: +b.s,
          e: say(b.e, 43200), h: say(b.h, 43200), c: say(b.c, 999), d: say(b.d, 86400), son: b.son ? 1 : 0, ok: b.ok ? 1 : 0, pg: (Array.isArray(b.pg) ? b.pg : []).slice(0, 120).map(x => [say(x && x[0], 43200), say(x && x[1], 3600)]) };
        const eski = (d.K[k] || []).filter(x => x.id === id)[0]; if (eski && eski.s > o.s) return { ok: true };
        d.K[k] = (d.K[k] || []).filter(x => x.id !== id && x.s > simdi - 40 * 864e5).concat([o]).sort((x, y) => x.b - y.b).slice(-150);
        gencSakla_(d); return { ok: true };
      });
    }
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    if (b.op === 'gencYaz') {
      const r = IC.kilitle_(() => {
        const d = gencOku_(), ad = hsTemiz(b.ad).replace(/[<>]/g, '').slice(0, 80); if (!ad) return { error: 'İsim yok' };
        const k = gencKat_(okuyucu(ad)) + '|' + gencKat_(araci(ad));
        if (b.islem === 'ekle') { if (!d.L[k]) d.L[k] = { ad: ad, t: Date.now(), hiz: 90 }; }
        else if (b.islem === 'cikar') { const h = vekilYaz_(ic, k, ad); if (h) return h; delete d.L[k]; delete d.K[k]; }
        else if (b.islem === 'vekil' && d.L[k]) return vekilYaz_(ic, k, d.L[k].ad, b.kim || {});
        else if (b.islem === 'vekilBirak') return vekilYaz_(ic, k, ad);
        else if (b.islem === 'hiz' && d.L[k]) d.L[k].hiz = Math.max(20, Math.min(600, Math.round(+b.hiz) || 90));
        else return { error: 'Geçersiz işlem' };
        gencSakla_(d); return null;
      });
      if (r) return r;
    } else if (b.op === 'gencVekil') {   /* okuma sayfasındaki "… hatim yeri" notu: yalnız yöneticinin cihazı sorar */
      const V = vekilListe_(ic), L = gencOku_().L; return { ok: true, vekil: Object.keys(V).filter(k => L[k]).map(k => ({ ad: okuyucu(L[k].ad), Y: V[k] })) };
    } else if (b.op !== 'gencListe') return { error: 'Geçersiz işlem' };
    if (b.tl) try { telafiAl_(ic); } catch (e) {}
    let US = null; try { US = ic.storeOku_('ucaylar'); } catch (e) {}
    const d = gencOku_(), G = girisOku_(), GK = {}, VK = vekilListe_(ic), OK = {}, bg = hfU(bugunStr_()) / GUN, enAz = bg - 31, O = okumaKayit_();   /* geçmiş yerler de gider: günü geçen ya da henüz gelmeyen yerini okuyan görülsün (yonetici.js gencTelafi) */
    /* "Okudum" işaretleri: basıldığı an değil ait olduğu gün esastır (geçmiş günler sonradan işaretlenebilir, işaret internetsizken geç ulaşabilir) */
    Object.keys(O).forEach(k => { const x = O[k], id = k.split('|')[2] || '', m = /^(?:[kcu]|hk.*_)(\d+)/.exec(id); if (!x || !m || +m[1] > bg + 31 || !(x.e >= enAz)) return; const n = gencKat_(x.ad); (OK[n] = OK[n] || []).push({ pano: x.pano, id: id, e: +x.e, t: +x.t || 0, yer: String(x.yer || '').slice(0, 60) }); });
    Object.keys(G).forEach(k => { const n = gencKat_(G[k].ad); if (!GK[n] || GK[n].son < G[k].son) GK[n] = G[k]; });
    return { ok: true, dun: b.dun ? 1 : 0, tl: d.tl || null, liste: Object.keys(d.L).map(k => { const g = GK[k.split('|')[0]]; return { ad: d.L[k].ad, t: d.L[k].t, hiz: d.L[k].hiz || 90, giris: g ? Date.parse(g.son) || 0 : 0, K: d.K[k] || [], vk: VK[k] || [], okd: OK[k.split('|')[0]] || [], oku: okuyucu(d.L[k].ad), uc: US ? gencUc_(US, k) : null }; }) };
  }

  /* Okunmama uyarısı ("bir süredir okumuyor", tür 'genc') 28.12.2026'da kaldırıldı: aynı bilgi Bugün → Gençler'dedir.
     Eski uyarılar bir kez kapatılır; kayıtları durur, listede gösterilmez (bilgiListe_). */
  function gencKapat_() {
    const P = props_(); if (P.getProperty('tek_2026_12_28_genc')) return;
    IC.kilitle_(() => {
      const T = talepOku_(true), A = T.filter(t => t.tur === 'genc' && !(t.gor && t.bitti));
      A.forEach(t => { t.gor = t.bitti = true; }); if (A.length) talepKaydet_(T);
      P.setProperty('tek_2026_12_28_genc', '1');
    });
  }

  // ===================== Okuma kayıtlarının yedeği (oku/yedek.js) =====================
  /* "Okuma yedekleri" klasörü; her telefon için ayrı dosya: <ismin özeti>-<telefon numarasının özeti>.json = { z: an (ms), n: kayıt sayısı, c: telefon modeli, v: kayıtlar (yazı) }.
     Yedek isme bağlıdır: ismi yazan okuyabilir (kullanıcının kararı, 26.12.2026). Yazma ve silme yalnız o telefonun kendi dosyasına olur (d: telefonda duran, tahmin edilemez numara; hiçbir cevapta verilmez).
     Ortak kilit kullanılmaz: dosyalar ayrıdır, büyük yedekler öbür işlemleri bekletmesin. Bir isim için en yeni YEDEK_EN telefon tutulur. */
  const YEDEK_EN = 4, YEDEK_BOY = 1000000, YEDEK_GUN = 400;
  function yedekKlasor_(olustur) {
    const P = props_(), id = P.getProperty('yedek_klasoru');
    if (id) try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {}
    const bul = () => { const it = klasor_().getFoldersByName('Okuma yedekleri'); while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) return x; } return null; };
    const f = bul() || (olustur ? IC.kilitle_(() => bul() || klasor_().createFolder('Okuma yedekleri')) : null);
    if (f) P.setProperty('yedek_klasoru', f.getId()); return f;
  }
  const yedekOzet_ = t => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, 'yedek|' + t, Utilities.Charset.UTF_8).map(x => ('0' + ((x + 256) % 256).toString(16)).slice(-2)).join('');
  /* { ad, a } → dosya adlarının başındaki özet; isim yoksa '' */
  const yedekKisi_ = b => { const ad = hsLow(hsTemiz(String(b.ad || '').slice(0, 80))); return ad.length < 2 ? '' : yedekOzet_(ad + '|' + hsLow(hsTemiz(String(b.a || '').slice(0, 80)))).slice(0, 32); };
  const yedekDosyalar_ = ara => { const L = []; for (const it = ara; it.hasNext();) { const f = it.next(); if (!f.isTrashed()) L.push(f); } return L.sort((x, y) => y.getLastUpdated() - x.getLastUpdated()); };
  const yedekHepsi_ = (K, kisi) => yedekDosyalar_(K.searchFiles("title contains '" + kisi + "' and trashed = false")).filter(f => f.getName().indexOf(kisi + '-') === 0);
  /* Android'deki Okuma Yerim widget'i telefonun kayıtlarını göremez: ana ekrana konan Risale işaretlerini (an: 1, oku/kitap.js) yedekten alır.
     En son yedeklenen dolu telefon esastır; yedeğin geri kalanı verilmez. Sıra ana ekrandaki gibidir. */
  const RISALE_AD = { asa: ['Asâ-yı Mûsâ'], barla: ['Barla Lâhikası', 'Barla'], emirdag: ['Emirdağ Lâhikası', 'Emirdağ'], imankufur: ['İman ve Küfür Müvazenesi', 'İman ve Küfür'], icaz: ["İşârâtü'l-İ'câz"],
    kastamonu: ['Kastamonu Lâhikası', 'Kastamonu'], lemalar: ["Lem'alar"], mektubat: ['Mektubat'], mesnevi: ['Mesnevî-i Nuriye'], muhakemat: ['Muhâkemat'], sikke: ['Sikke-i Tasdik-i Gaybî', 'Sikke-i Tasdik'], sozler: ['Sözler'], sualar: ['Şualar'], tarihce: ['Tarihçe-i Hayat'],
    ossozler: ['Sözler (Osm.)'], osmektubat: ['Mektubat (Osm.)'], oslemalar: ["Lem'alar (Osm.)"], ossualar: ['Şualar (Osm.)'], osmesnevi: ['Mesnevî (Osm.)'], osicaz: ['İşârât (Osm.)'], osasa: ['Asâ-yı Mûsâ (Osm.)'], ostarihce: ['Tarihçe (Osm.)'],
    osbarla: ['Barla (Osm.)'], oskastamonu: ['Kastamonu (Osm.)'], osemirdag: ['Emirdağ (Osm.)'], ossikke: ['Sikke (Osm.)'], osimankufur: ['İman ve Küfür (Osm.)'], osmuhakemat: ['Muhâkemat (Osm.)'] };
  function anaIsaret_(b) {
    const kisi = yedekKisi_(b), K = kisi && yedekKlasor_(false); if (!kisi) return { error: 'Geçersiz işlem' }; if (!K) return { L: [] };
    let v = null;
    yedekHepsi_(K, kisi).slice(0, YEDEK_EN).some(f => { try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); if (j && j.v && j.n > 0) v = JSON.parse(j.v); } catch (e) {} return !!v; });
    let L = []; try { L = JSON.parse(v.L.rk_serbest_isaretler); } catch (e) {}
    const sayi = x => typeof x === 'number' && x >= 0 && x < 1e6 ? Math.floor(x) : null;
    return { L: (Array.isArray(L) ? L : []).filter(x => x && x.an && /^[a-z]{2,20}$/.test(x.kod) && sayi(x.s) != null).reverse().slice(0, 20).map(x => {
      const k = RISALE_AD[x.kod] || [String(x.kod)], ad = String(x.ad || '').slice(0, 60), o = { kod: x.kod, kitap: k[0], ad: ad === k[0] || ad === k[1] ? '' : ad, s: sayi(x.s) };
      if (k[1]) o.kisa = k[1];
      if (sayi(x.ix) != null && sayi(x.off) != null && sayi(x.len) != null) { o.ix = sayi(x.ix); o.off = sayi(x.off); o.len = sayi(x.len); }
      return o;
    }) };
  }
  function yedek_(b) {
    const kisi = yedekKisi_(b), d = String(b.d || '');
    if (!kisi || !/^[0-9a-f]{32}$/.test(d)) return { error: 'Geçersiz işlem' };
    const benim = kisi + '-' + yedekOzet_(d).slice(0, 16) + '.json';
    const K = yedekKlasor_(b.op === 'yedekYaz'); if (!K) return b.op === 'yedekOku' ? { L: [] } : { ok: true };
    const dosyalar = yedekDosyalar_, hepsi = () => yedekHepsi_(K, kisi);
    if (b.op === 'yedekYaz') {
      const v = String(b.v || ''); if (!/^\{"v":1,/.test(v) || v.length > YEDEK_BOY) return { error: 'Geçersiz yedek' };
      const m = JSON.stringify({ z: Date.now(), n: Math.max(0, Math.min(99999, Math.round(+b.n) || 0)), c: String(b.c || '').replace(/[<>]/g, '').slice(0, 40), v: v });
      const F = dosyalar(K.getFilesByName(benim));
      if (F.length) { F[0].setContent(m); F.slice(1).forEach(f => f.setTrashed(true)); return { ok: true }; }
      /* herkese açık adres: bir günde açılacak yeni yedek sayısı sınırlıdır, depo doldurulamaz */
      const C = CacheService.getScriptCache(), ck = 'yedek_' + bugunStr_(), s = +C.get(ck) || 0; if (s >= YEDEK_GUN) return { error: 'Bugünlük sınır doldu' };
      C.put(ck, String(s + 1), 21600);
      K.createFile(benim, m, 'application/json'); hepsi().slice(YEDEK_EN).forEach(f => { if (f.getName() !== benim) f.setTrashed(true); });
      return { ok: true };
    }
    if (b.op === 'yedekSil') { dosyalar(K.getFilesByName(benim)).forEach(f => f.setTrashed(true)); return { ok: true }; }
    if (b.op !== 'yedekOku') return { error: 'Geçersiz işlem' };
    const L = hepsi().slice(0, YEDEK_EN + 2).map(f => { try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return j && j.v ? { ben: f.getName() === benim ? 1 : 0, j: j } : null; } catch (e) { return null; } }).filter(Boolean).sort((x, y) => y.j.z - x.j.z);
    const sec = b.liste ? null : b.z ? L.filter(x => x.j.z === +b.z)[0] : L.filter(x => x.j.n > 0)[0] || L[0];   /* z yoksa en yeni dolu yedek */
    return { L: L.map(x => ({ z: x.j.z, n: x.j.n, c: x.j.c, ben: x.ben })), v: sec ? sec.j.v : '' };
  }

  // ===================== Şahsî hatim okuyanlar (oku/sahsi.js → yöneticinin "Bugün" sayfası) =====================
  /* okuma-sahsi.json: { K: { <katlanmış ad|aracı>: { ad, z: son haber (ms), D: [telefon numaralarının özeti], no, pos, hb, son, bit, tm } } }
     Telefon yalnız kişi izin verdiyse gönderir; izin kalkınca ya da hatim silinince o telefon kaydı siler. SAHSI_GUN gün haber gelmeyen silinir.
     sahsiListe yalnız yönetici şifresiyle. */
  const SAHSI_DOSYA = 'okuma-sahsi.json', SAHSI_GUN = 120, SAHSI_EN = 1000;
  function sahsiOku_() { const f = dosya_('dosya_okusahsi', SAHSI_DOSYA); let d = null; if (f) { props_().setProperty('dosya_okusahsi', f.getId()); d = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } d = d && typeof d === 'object' ? d : {}; d.K = d.K || {}; return d; }
  function sahsiSakla_(d) { const f = dosya_('dosya_okusahsi', SAHSI_DOSYA) || klasor_().createFile(SAHSI_DOSYA, '{}', 'application/json'); props_().setProperty('dosya_okusahsi', f.getId()); f.setContent(JSON.stringify(d)); }
  function sahsi_(b) {
    const taze = x => x.z > Date.now() - SAHSI_GUN * 864e5;
    if (b.op === 'sahsiListe') {
      if (!sifreDogru_(b.k)) return { error: 'auth' };
      const K = sahsiOku_().K; return { ok: true, L: Object.keys(K).map(k => K[k]).filter(taze).map(x => ({ ad: x.ad, no: x.no, pos: x.pos, hb: x.hb, son: x.son, bit: x.bit, tm: x.tm })) };
    }
    const temiz = x => hsTemiz(String(x || '').replace(/[<>]/g, '').slice(0, 80)), ad = temiz(b.ad), a = temiz(b.a), d = String(b.d || '');
    if (ad.length < 2 || !/^[0-9a-f]{32}$/.test(d)) return { error: 'Geçersiz işlem' };
    const k = gencKat_(ad) + '|' + gencKat_(a), o = yedekOzet_(d).slice(0, 16);
    return IC.kilitle_(() => {
      const S = sahsiOku_(), e = Object.prototype.hasOwnProperty.call(S.K, k) ? S.K[k] : null;
      if (b.op === 'sahsiSil') { if (e && e.D.indexOf(o) >= 0) { delete S.K[k]; sahsiSakla_(S); } return { ok: true }; }
      if (b.op !== 'sahsiYaz') return { error: 'Geçersiz işlem' };
      const v = b.v || {}, say = (x, enCok) => Math.max(0, Math.min(enCok, Math.round(+x) || 0));
      Object.keys(S.K).forEach(x => { if (!taze(S.K[x])) delete S.K[x]; });
      if (!e && Object.keys(S.K).length >= SAHSI_EN) return { error: 'Liste dolu' };
      S.K[k] = { ad: a ? a + ' (' + ad + ')' : ad, z: Date.now(), D: [o].concat(((e && e.D) || []).filter(x => x !== o)).slice(0, 4), no: Math.max(1, say(v.no, 999)), pos: say(v.pos, 604), hb: say(v.hb, 99999), son: say(v.son, 99999), bit: say(v.bit, 99999), tm: v.tm ? 1 : 0 };
      sahsiSakla_(S); return { ok: true };
    });
  }

  // ===================== Aile takibi: ebeveyn, çocuğunun okumasını görür (oku/aile.js) =====================
  /* okuma-aile.json: { B: { <bağlantı no>: { s: çocuğun telefonundaki anahtarın özeti, t: kuruluş (ms), son: son gönderim (ms),
       v: [{ h: ebeveynin anahtarının özeti, g: son baktığı gün }], G: { <gün no>: { o: [[kitap, bölüm, sn]], i: [[pano, yer, ilk gün, son gün, işaretli mi, beklenen sn, okunan sn (sayfa başına sınırlı), geçen sn, sayfa, bakılan sayfa, kaçıncı sn'de işaretlendi (-1: bilinmiyor)]] } } } } }
     L: [[hatim adı, okuma sayfasının sorgusu (isimsiz)]]: çocuğun yerleri; ebeveyn isterse kendi uygulamasında da açıp okur ("Ben okuyayım").
     v[].y: { hatim adı: 1 (çocukta da kalsın) | 2 (çocuktan kalksın) }. Panoya DOKUNULMAZ: 2'de yer yalnız çocuğun ekranından kalkar, panoda çocuğun adına durur;
       iade edilince ya da bağlantı herhangi bir sebeple silinince çocuğa kendiliğinden döner, sahipsiz kalmaz.
     M: 2'deki yerlerde ebeveynin "Okudum" işaretleri [[hatim adı, pano, id, yer, ilk gün, son gün, 1|0]]; çocuğun telefonu bunları çocuğun adıyla panoya bildirir (en çok 30 gün durur).
       1'deki yerlerde ebeveynin işareti hiçbir yere gitmez: yer iki kez okunmuş sayılmaz.
     Çocukların bilgisi olduğu için en azı tutulur: isim, telefon, cihaz bilgisi YAZILMAZ (çocuğun adını ebeveyn kendi telefonuna yazar);
     yalnız son AILE_GUN gün durur. Yetki isme değil, iki telefonda duran tahmin edilemez anahtarlara bağlıdır; burada yalnız özetleri vardır.
     Kod: çocuğun telefonunda çıkar, 15 dakika geçerlidir, bir kez kullanılır ve yalnız önbellekte durur; ebeveyn onaylayıp girmeden dosyaya hiçbir şey yazılmaz.
     Son ebeveyn bağlantısını silince, çocuğun telefonunda kapatılınca ya da ebeveyn AILE_BOS gün hiç bakmayınca kayıt bütünüyle silinir. */
  const AILE_DOSYA = 'okuma-aile.json', AILE_GUN = 7, AILE_BOS = 60, AILE_KOD_SN = 900, AILE_HARF = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  function aileOku_() { const f = dosya_('dosya_okuaile', AILE_DOSYA); let d = null; if (f) { props_().setProperty('dosya_okuaile', f.getId()); d = JSON.parse(f.getBlob().getDataAsString('UTF-8')); } d = d && typeof d === 'object' ? d : {}; d.B = d.B || {}; return d; }
  function aileSakla_(d) { const f = dosya_('dosya_okuaile', AILE_DOSYA) || klasor_().createFile(AILE_DOSYA, '{}', 'application/json'); props_().setProperty('dosya_okuaile', f.getId()); f.setContent(JSON.stringify(d)); }
  const aileBayt_ = t => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t).map(x => (x + 256) % 256);
  const aileOzet_ = t => aileBayt_('aile|' + t).map(x => ('0' + x.toString(16)).slice(-2)).join('');
  const aileAnahtar_ = () => (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
  const aileAnah_ = x => { const s = String(x || ''); return /^[0-9a-f]{64}$/.test(s) ? s : ''; };
  function aileKodUret_() { let k = ''; while (k.length < 8) aileBayt_(aileAnahtar_()).forEach(x => { if (k.length < 8 && x < 248) k += AILE_HARF.charAt(x % 31); }); return k; }   /* 248 = 31 × 8: her harf eşit ihtimalli */
  const aileKodTemiz_ = x => { const s = String(x || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return s.length === 8 ? s : ''; };
  const aileEski_ = (G, bugun) => { let n = 0; Object.keys(G).forEach(g => { if (!(+g > bugun - AILE_GUN && +g <= bugun + 1)) { delete G[g]; n++; } }); return n; };
  function aileGunler_(G, bugun) {   /* telefondan gelen günler: yalnız beklenen alanlar, sınırlı uzunlukta */
    const O = {}, yz = (x, n) => String(x == null ? '' : x).replace(/[<>]/g, '').slice(0, n), sy = (x, n) => Math.max(0, Math.min(n, Math.round(+x) || 0));
    Object.keys(G && typeof G === 'object' ? G : {}).slice(0, 20).forEach(g => { if (!/^\d{5}$/.test(g)) return;
      const x = G[g] || {}, o = (Array.isArray(x.o) ? x.o : []).slice(0, 12).filter(Array.isArray).map(y => [yz(y[0], 40), yz(y[1], 60), sy(y[2], 86400)]).filter(y => y[2] > 0);
      const i = (Array.isArray(x.i) ? x.i : []).slice(0, 12).filter(Array.isArray).map(y => [String(y[0]).replace(/[^a-z0-9]/g, '').slice(0, 12), yz(y[1], 60), sy(y[2], 99999), sy(y[3], 99999), y[4] ? 1 : 0].concat([5, 6, 7].map(n => sy(y[n], 999999)), sy(y[8], 999), sy(y[9], 999), y[10] >= 0 ? sy(y[10], 999999) : -1));
      if (o.length || i.length) O[g] = { o: o, i: i }; });
    aileEski_(O, bugun); return O;
  }
  function aile_(b) {
    const C = CacheService.getScriptCache(), bugun = hfU(bugunStr_()) / GUN, varMi = () => !!dosya_('dosya_okuaile', AILE_DOSYA);
    /* çocuğun telefonu: bağlantı no + anahtar */
    const cocuk = d => { const c = aileAnah_(b.c), s = aileAnah_(b.s), x = c && s && d.B[c]; return x && x.s === aileOzet_(s) ? x : null; };
    const ebeveyn = (d, t) => { t = aileAnah_(t); if (!t) return null; const h = aileOzet_(t); for (const k in d.B) { const v = d.B[k].v.filter(y => y.h === h)[0]; if (v) return { k: k, x: d.B[k], v: v }; } return null; };
    if (b.op === 'aileKod') {   /* c, s verilirse var olan bağlantıya ikinci ebeveyn; eski: yenilenen kod geçersiz olur */
      let c = '', s = '';
      if (b.c) { const x = varMi() && cocuk(aileOku_()); if (!x) return { yok: 1 }; if (x.v.length >= 4) return { error: 'En çok 4 kişi bağlanabilir.' }; c = b.c; s = b.s; }
      else { c = aileAnahtar_(); s = aileAnahtar_(); }
      const e = aileKodTemiz_(b.eski); if (e) C.remove('aile_' + e);
      const k = aileKodUret_(); C.put('aile_' + k, JSON.stringify({ c: c, s: aileOzet_(s) }), AILE_KOD_SN);
      return { ok: true, kod: k, sn: AILE_KOD_SN, c: c, s: s };
    }
    if (b.op === 'aileDurum') { const x = varMi() && cocuk(aileOku_()); return x ? { ok: true, n: x.v.length, t: x.t } : { yok: 1 }; }
    if (b.op === 'aileBagla') {
      const k = aileKodTemiz_(b.kod), YOK = { error: 'Kod yanlış ya da süresi dolmuş. Çocuğun telefonundan yeni kod alın.' };
      if (b.onay !== 1) return { error: 'Önce onay kutusunu işaretleyin.' };
      if (!k || !C.get('aile_' + k)) return YOK;
      return IC.kilitle_(() => {
        const z = JSON.parse(C.get('aile_' + k) || 'null'); if (!z) return YOK;
        const d = aileOku_(), t = aileAnahtar_(), x = d.B[z.c] || (d.B[z.c] = { s: z.s, t: Date.now(), son: 0, v: [], G: {} });
        if (x.s !== z.s) return YOK; if (x.v.length >= 4) return { error: 'En çok 4 kişi bağlanabilir.' };
        x.v.push({ h: aileOzet_(t), g: bugun }); aileSakla_(d); C.remove('aile_' + k);
        return { ok: true, t: t };
      });
    }
    if (b.op === 'aileOku') {   /* T: ebeveynin telefonundaki anahtarlar; yalnız kendi bağlantıları döner */
      const T = (Array.isArray(b.T) ? b.T : []).slice(0, 8), d = varMi() ? aileOku_() : { B: {} }; let bak = false;
      const L = T.map(t => { const e = ebeveyn(d, t); if (!e) return { yok: 1 }; if (e.v.g !== bugun) bak = true; const G = Object.assign({}, e.x.G); aileEski_(G, bugun); return { t: e.x.t, son: e.x.son, n: e.x.v.length, G: G, L: e.x.L || [], Y: e.v.y || {} }; });
      if (bak) try { IC.kilitle_(() => { const y = aileOku_(); T.forEach(t => { const e = ebeveyn(y, t); if (e) e.v.g = bugun; }); aileSakla_(y); }); } catch (e) {}
      return { ok: true, bugun: bugun, L: L };
    }
    if (['aileGonder', 'aileSil', 'aileKapat', 'aileYer', 'aileIsaret'].indexOf(b.op) < 0) return { error: 'Geçersiz işlem' };
    return IC.kilitle_(() => {
      if (!varMi()) return { yok: 1 };
      const d = aileOku_();
      if (b.op === 'aileSil') { const e = ebeveyn(d, b.t); if (!e) return { ok: true }; e.x.v = e.x.v.filter(v => v !== e.v); if (!e.x.v.length) delete d.B[e.k]; aileSakla_(d); return { ok: true }; }
      if (b.op === 'aileYer' || b.op === 'aileIsaret') {   /* ebeveyn: yalnız kendi bağlantısındaki çocuğun yerleri */
        const e = ebeveyn(d, b.t), y = String(b.y || ''); if (!e) return { yok: 1 };
        const V = e.v.y || (e.v.y = {});
        if (b.op === 'aileYer') {
          if (b.mod !== 0 && b.mod !== 1 && b.mod !== 2) return { error: 'Geçersiz işlem' };
          if (!b.mod) delete V[y]; else { if (!(e.x.L || []).some(z => z[0] === y)) return { error: 'Bu yer artık çocuğunuzda görünmüyor.' }; V[y] = b.mod; }
        } else {
          const p = Array.isArray(b.p) ? b.p : [], id = String(p[1] || ''), pano = String(p[0] || ''); if (V[y] !== 2) return { ok: true };
          if (!/^(kuran|cevsen|ucaylar)$/.test(pano) || !/^[kcu][0-9.y]{1,20}$/.test(id) || !(+p[3] <= +p[4]) || !(Math.abs(+p[4] - bugun) < 40)) return { ok: true };
          e.x.M = (e.x.M || []).filter(z => !(z[1] === pano && z[2] === id)).concat([[y, pano, id, String(p[2] || '').replace(/[<>]/g, '').slice(0, 60), +p[3], +p[4], b.v ? 1 : 0]]).slice(-60);
        }
        aileSakla_(d); return { ok: true };
      }
      const x = cocuk(d); if (!x) return { yok: 1 };
      if (b.op === 'aileKapat') { delete d.B[b.c]; aileSakla_(d); return { ok: true }; }
      if (+b.z < x.z) return { ok: true, n: x.v.length, eski: 1 };   /* geç ulaşan eski bilgi yenisini ezmesin */
      x.z = Math.min(+b.z || 0, Date.now() + 6e4); x.G = aileGunler_(b.G, bugun); x.son = Date.now();
      if (Array.isArray(b.L)) x.L = b.L.slice(0, 10).filter(z => Array.isArray(z) && z[0] && /^[\w=&.*%,\-]{3,4000}$/.test(String(z[1]))).map(z => [String(z[0]).replace(/[<>]/g, '').slice(0, 80), String(z[1]).replace(/(^|&)(ad|geri|hb|y|aile)=[^&]*/g, '')]);
      aileSakla_(d); const AL = {}; x.v.forEach(v => Object.keys(v.y || {}).forEach(y => { if (v.y[y] === 2) AL[y] = 1; }));
      return { ok: true, n: x.v.length, al: Object.keys(AL), M: x.M || [] };
    });
  }
  /* günde bir: süresi geçen günler ve ebeveyni uzun süredir bakmayan bağlantılar silinir */
  function aileTemizle_() {
    const P = props_(), g = bugunStr_(); if (P.getProperty('aile_temizlik') === g) return;
    if (dosya_('dosya_okuaile', AILE_DOSYA)) IC.kilitle_(() => { const d = aileOku_(), bugun = hfU(g) / GUN; let n = 0;
      Object.keys(d.B).forEach(k => { const x = d.B[k], v = x.v.filter(y => y.g > bugun - AILE_BOS); if (v.length !== x.v.length) { x.v = v; n++; } if (!v.length) delete d.B[k]; else { n += aileEski_(x.G, bugun); const M = (x.M || []).filter(m => m[5] > bugun - 30); if (M.length !== (x.M || []).length) { x.M = M; n++; } } });
      if (n) aileSakla_(d); });
    P.setProperty('aile_temizlik', g);
  }

  // ===================== Hoca ve talebe: hoca ödev verir, talebe okuyuşunu gönderir (panolar/sinif/, oku/sinif.js) =====================
  /* 2026-12-31, kullanıcı istedi. Her sınıf ayrı dosyadır: okuma-sinif-<sınıf>.json
       { ad, hoca: { ad, h: anahtarın özeti }, kt: katılma bağlantısının sonu, t,
         T: { <talebe>: { ad, h: anahtarın özeti, t, on: 1 kabul edildi | 0 bekliyor } },
         O: { <ödev>: { tur: 'sayfa'|'sure'|'ayet', y: adı, i, s: ilk ve son ayet (sûre * 1000 + ayet), a, b: ilk ve son sayfa, c: ilk ayetin cüzü, ez: 1 ezber, g: son gün, n: not, k: [talebeler] (boşsa hepsi), t } },
         G: { <gönderi>: { n: talebe, o: ödev, y: ödevin adı, t, sn, by, F: ses dosyaları, d: ayrıntı dosyası, hs: programın uyarı sayısı, ks: kelime sayısı,
                           z: değerlendirme anı, r: 1 tamam | 2 tekrar, nt: hocanın notu, h: hocanın onayladığı ya da kendi işaretlediği yanlışlar, x: boş çıkan uyarı sayısı } } }
     h: [[sûre:ayet, kelime, bölüm 1-4, tür, olması gereken, duyulan, 'p' programın bulduğu | 'h' hocanın işaretlediği, not]]: karne bundan çıkar (sinif/karne.js), ses silinince de kalır (SINIF_GUN).
     Yetki isme değil telefondaki tahmin edilemez anahtara bağlıdır, burada yalnız özeti vardır. Hoca yalnız kendi sınıfını açabilir (anahtarı başka sınıfın dosyasına uymaz);
     talebeye yalnız kendi gönderileri ve kendisine verilen ödevler döner, sınıf arkadaşlarının adı bile dönmez. Yönetici şifresiyle yalnız sınıfın adı, hocası ve talebe sayısı görünür.
     Hoca olmak yönetici davetiyledir (sinifDavet: bir kez, 7 gün). Talebe hocanın bağlantısıyla adını yazar, hoca kabul edince bağlanır.
     Ses ve ayrıntı (kelimelerin sesteki anları, programın uyarıları) SINIF_KLASOR'dedir: değerlendirilen 7, dinlenmeyen 30 gün sonra çöpe gider. */
  /* Karne (1.1.2027, kullanıcı istedi): G'de sf: okunan sayfa (x10, tahminî), i, s: okunan ilk ve son ayet, us: hocanın okuyuş tarzı notu [akıcılık, mahreç, tecvid, duraklar] (1 çalışmalı, 2 güzel, 3 çok güzel, 0 yok);
     T'de K: takdirler [{ h: haftanın pazartesisi, k: SINIF_TAKDIR, t }]; hd: sınıfın haftalık sayfa hedefi. Talebeye yalnız kendi karnesi ve sınıfın isimsiz toplamı döner. */
  /* Hafızlık çizelgesi (1.1.2027, hocanın isteği): talebeler yatılı olduğu için ses yoktur, dersi hoca dinleyip kendisi işaretler (panolar/sinif/ders.js).
     Talebeyi hoca yalnız isimle ekler (T'de h: '', o kayıtla kimse giremez). T'de yer: { g: hangi günden itibaren, c: cüz, d: dönüş, e: o cüzde önceden ezberlenmiş sayfa, q: bir derste ham (0: sınıfın düzeni) };
     D: { <gün>: { c, d, e, q, h: [durum, yanlış, telafi günü], s: [durum, yanlış, telafi günü], p: [hasta yanılınan sayfalar], i: 1 izinli (gelmedi ama mazeretli; sebebi bilerek yazılmaz, sağlık bilgisi olmasın), yk: 1 o gün yoktu, dersini sonra telafi etti (yoklamada yine gelmedi görünür) } }, durum: g geçti | k kaldı | t telafi | n gelmedi | '' işaretlenmedi; SINIF_GUN sonra silinir.
     C (sınıfın düzeni): { sr: 'son' | 'bas' ezber cüzün neresinden, q: bir derste ham sayfa, sn: has sayfa (0 hepsi), hm, hs: kaçıncı yanlışta kalır, il: 1 kalan da sıradaki cüze geçer | 0 aynı dersi verir, tt: ders olmayan günler (0 pazar … 6 cumartesi) }. X: { <gün>: sebebi ya da '' } hocanın bütün sınıf için ders yok dediği günler (acil tatil): sıra ilerlemez, eksik yazılmaz. Ham ve has 3. yanlışta kalır, pazar ders yoktur (hocanın cevabı, 1.1.2027). */
  const SINIF_DUZEN = { sr: 'son', q: 1, sn: 0, hm: 3, hs: 3, il: 1, tt: [0] };
  const sinifAra_ = (x, a, b, y) => { const n = Math.round(+x); return n >= a && n <= b ? n : y; };
  const sinifGun_ = g => { const s = String(g || ''), t = /^\d{4}-\d{2}-\d{2}$/.test(s) ? hfU(s) : NaN; return t === t && new Date(t).toISOString().slice(0, 10) === s ? s : ''; };
  const sinifGunE_ = n => new Date(hfU(bugunStr_()) + n * 864e5).toISOString().slice(0, 10);
  const sinifYer_ = x => { const y = x || {}, c = sinifAra_(y.c, 1, 30, 0), d = sinifAra_(y.d, 1, 99, 0), e = sinifAra_(y.e, 0, 20, -1); return c && d && e >= 0 ? { c: c, d: d, e: e, q: sinifAra_(y.q, 0, 5, 0) } : null; };
  function sinifDers_(x) {
    const y = sinifYer_(x), k = z => { const a = Array.isArray(z) ? z : [], u = ['g', 'k', 't', 'n'].indexOf(a[0]) > -1 ? a[0] : '', r = [u, sinifSayi_(a[1], 99)], t = u === 't' && sinifGun_(a[2]); return t ? r.concat(t) : r; }; if (!y) return null;
    y.h = k(x.h); y.s = k(x.s); const p = (Array.isArray(x.p) ? x.p : []).map(n => sinifAra_(n, 1, 20, 0)).filter((n, i, L) => n && L.indexOf(n) === i).slice(0, 20); if (p.length) y.p = p; if (x.yk && (y.h[0] === 't' || y.s[0] === 't')) y.yk = 1; if (x.i && (y.yk || y.h[0] === 'n' || y.s[0] === 'n')) y.i = 1; return y;
  }
  const SINIF_TAKDIR = ['ilerleyen', 'duzelten', 'duzenli', 'gayretli', 'temiz'];
  function sinifOlc_(g, o) {   /* okunan yer ve sayfa: programın duyduğu kelimelerden (sayfada ~128 kelime), yoksa ödevin boyundan; dakikada bir sayfadan çok olmaz */
    if (g.sf != null) return g; const ks = g.ks || 0, b = o && o.a ? o.b - o.a + 1 : g.sb ? g.sb[1] - g.sb[0] + 1 : 1;
    return { sf: Math.max(1, Math.round(ks ? ks / 12.8 : Math.min(b, (g.sn || 0) / 60) * 10)), i: o && o.i || 0, s: o && o.s || 0 };
  }
  const sinifUs_ = u => (Array.isArray(u) ? u : []).slice(0, 4).map(x => sinifSayi_(x, 3));
  const SINIF_KLASOR = 'Talebe ses kayıtları', SINIF_GUN = 365, SINIF_SN = 1800, SINIF_BOY = 3e7, SINIF_HEPSI = 3e9, SINIF_COK = 60, SINIF_SAYFA = 20;
  const sinifKim_ = x => { const s = String(x || ''); return /^[a-z0-9]{8,24}$/.test(s) ? s : ''; };
  const sinifNo_ = o => o + (Utilities.getUuid() + '').replace(/-/g, '').slice(0, 15);
  const sinifYazi_ = (x, n) => String(x == null ? '' : x).replace(/[<>]/g, '').trim().slice(0, n);
  const sinifSayi_ = (x, n) => Math.max(0, Math.min(n, Math.round(+x) || 0));
  const sinifAyet_ = n => { n = Math.floor(+n) || 0; const s = Math.floor(n / 1000), a = n % 1000; return s >= 1 && s <= 114 && a >= 1 && a <= 286 ? n : 0; };
  function sinifDosya_(s) { return dosya_('dosya_sinif_' + s, 'okuma-sinif-' + s + '.json'); }
  function sinifOku_(s) { s = sinifKim_(s); const f = s && sinifDosya_(s); if (!f) return null; const d = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return d && d.hoca ? d : null; }
  function sinifSakla_(s, d) { let f = sinifDosya_(s); if (!f) f = klasor_().createFile('okuma-sinif-' + s + '.json', '{}', 'application/json'); props_().setProperty('dosya_sinif_' + s, f.getId()); f.setContent(JSON.stringify(d)); }
  function sinifKlasor_(olustur) {
    const id = props_().getProperty('klasor_sinifses'); if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
    const bul = () => { const it = klasor_().getFoldersByName(SINIF_KLASOR); while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) return x; } return null; };
    const f = bul() || (olustur ? IC.kilitle_(() => bul() || klasor_().createFolder(SINIF_KLASOR)) : null); if (f) props_().setProperty('klasor_sinifses', f.getId()); return f;
  }
  const sinifCop_ = g => (g.F || []).concat(g.d || []).forEach(i => { try { DriveApp.getFileById(i).setTrashed(true); } catch (e) {} });
  const sinifParca_ = (kl, id, i) => { const it = kl.getFilesByName('ders-' + id + '-' + ('0' + i).slice(-2) + '.mp3'), L = []; while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) L.push(x); } return L; };
  /* yanlış satırları: yalnız beklenen alanlar */
  function sinifYanlis_(L, hoca) {
    return (Array.isArray(L) ? L : []).slice(0, 400).filter(x => Array.isArray(x) && /^\d{1,3}:\d{1,3}$/.test(String(x[0])) && /^[a-z]{2,10}[+-]?$/.test(String(x[3]))).map(x => {
      const y = [String(x[0]), sinifSayi_(x[1], 300), Math.max(1, sinifSayi_(x[2], 4)), String(x[3]), sinifYazi_(x[4], 40), sinifYazi_(x[5], 60)];
      return y.concat(hoca ? [x[6] === 'h' ? 'h' : 'p', sinifYazi_(x[7], 200)] : [sinifSayi_(x[6] * 100, 9e5) / 100, sinifSayi_(x[7] * 100, 9e5) / 100], x[8] == null || x[8] < 0 ? -1 : sinifSayi_(x[8], 99), x[9] ? 1 : 0, +x[10] === 1 ? 1 : +x[10] === -1 ? -1 : 0);   /* son üçü: harfin kelimedeki yeri (okuyus.js: yerler) */
    });
  }
  const sinifOzet_ = (id, g) => ({ id: id, n: g.n, o: g.o, y: g.y, t: g.t, sn: g.sn, ses: !!g.F, hs: g.hs, ks: g.ks, z: g.z || 0, r: g.r || 0, nt: g.nt || '', hn: (g.h || []).length, us: g.us || [] });
  const sinifBenim_ = (o, n) => !o.k || !o.k.length || o.k.indexOf(n) > -1;
  function sinif_(b) {
    const C = CacheService.getScriptCache(), P = props_(), YOK = { yok: 1 };
    const davetler = () => { let D = {}; try { D = JSON.parse(P.getProperty('sinif_davet') || '{}'); } catch (e) {} Object.keys(D).forEach(k => { if (Date.now() - D[k].t > 7 * 864e5) delete D[k]; }); return D; };
    /* ---- yönetici ---- */
    if (/^sinif(Davet|Liste|YonetSil)$/.test(b.op)) {
      if (!sifreDogru_(b.k)) return { error: 'auth' };
      const L = JSON.parse(P.getProperty('sinif_liste') || '[]');
      if (b.op === 'sinifListe') return { ok: true, L: L.map(s => { const d = sinifOku_(s); return d && { s: s, ad: d.ad, hoca: d.hoca.ad, n: Object.keys(d.T).filter(k => d.T[k].on).length, t: d.t }; }).filter(Boolean) };
      if (b.op === 'sinifYonetSil') return sinifKaldir_(sinifKim_(b.s));
      return IC.kilitle_(() => {   /* s: hocanın telefonu değişti, aynı sınıfa yeni bağlantı */
        const s = b.s ? sinifKim_(b.s) : ''; if (b.s && !sinifOku_(s)) return YOK;
        const D = davetler(), a = aileAnahtar_(); if (Object.keys(D).length >= 20) return { error: 'Kullanılmamış çok sayıda davet var. Birkaç gün sonra yeniden deneyin.' };
        D[aileOzet_(a)] = { t: Date.now(), s: s }; P.setProperty('sinif_davet', JSON.stringify(D)); return { ok: true, d: a };
      });
    }
    if (b.op === 'sinifKur') {
      const a = aileAnah_(b.d), ad = adTemiz(b.ad), sn = sinifYazi_(b.sinif, 40); if (!a || !davetler()[aileOzet_(a)]) return { error: 'Bu davet kullanılmış ya da süresi dolmuş. Yeni bağlantı isteyin.' };
      if (ad.length < 2) return { error: 'Adınızı yazın.' };
      return IC.kilitle_(() => {
        const D = davetler(), x = D[aileOzet_(a)]; if (!x) return { error: 'Bu davet kullanılmış. Yeni bağlantı isteyin.' };
        const y = aileAnahtar_(), s = x.s || sinifNo_('s'), d = x.s ? sinifOku_(s) : { ad: sn || ad + ' sınıfı', kt: aileAnahtar_().slice(0, 16), t: Date.now(), T: {}, O: {}, G: {} }; if (!d) return YOK;
        d.hoca = { ad: ad, h: aileOzet_(y) }; sinifSakla_(s, d);
        if (!x.s) P.setProperty('sinif_liste', JSON.stringify(JSON.parse(P.getProperty('sinif_liste') || '[]').concat(s)));
        delete D[aileOzet_(a)]; P.setProperty('sinif_davet', JSON.stringify(D)); return { ok: true, s: s, a: y };
      });
    }
    /* ---- katılma: kt = <sınıf>.<bağlantının sonu> ---- */
    if (b.op === 'sinifBak' || b.op === 'sinifKatil') {
      const m = /^(s[a-z0-9]{7,23})\.([a-f0-9]{16})$/.exec(String(b.kt || '')), KB = { error: 'Bu bağlantı artık geçerli değil. Hocanızdan yenisini isteyin.' }; if (!m) return KB;
      const d0 = sinifOku_(m[1]); if (!d0 || d0.kt !== m[2]) return KB; if (b.op === 'sinifBak') return { ok: true, ad: d0.ad, hoca: d0.hoca.ad };
      const ad = adTemiz(b.ad); if (ad.length < 2) return { error: 'Adınızı yazın.' }; if (b.onay !== 1) return { error: 'Önce onay kutusunu işaretleyin.' };
      const ck = 'snk_' + m[1], n0 = +(C.get(ck) || 0); if (n0 >= 80) return { error: 'Kısa sürede çok kişi katıldı. Bir saat sonra yeniden deneyin.' }; C.put(ck, String(n0 + 1), 3600);
      return IC.kilitle_(() => {
        const d = sinifOku_(m[1]); if (!d || d.kt !== m[2]) return KB; if (Object.keys(d.T).length >= SINIF_COK) return { error: 'Sınıf dolu. Hocanıza haber verin.' };
        const n = sinifNo_('t'), a = aileAnahtar_(); d.T[n] = { ad: ad, h: aileOzet_(a), t: Date.now(), on: 0 }; sinifSakla_(m[1], d); return { ok: true, s: m[1], n: n, a: a, ad: d.ad, hoca: d.hoca.ad };
      });
    }
    /* ---- buradan sonrası sınıfın hocası ya da kabul edilmiş talebesi ---- */
    const s = sinifKim_(b.s), anah = aileAnah_(b.a), oz = anah && aileOzet_(anah);
    const hoca = d => !!(d && oz && d.hoca.h === oz), talebe = d => { const n = sinifKim_(b.n), x = d && oz && n && Object.prototype.hasOwnProperty.call(d.T, n) && d.T[n]; return x && x.h === oz ? n : ''; };
    if (!s || !oz) return YOK; const d = sinifOku_(s), H = hoca(d), N = H ? '' : talebe(d); if (!H && !N) return YOK;
    const bak = (y, id) => { id = String(id || ''); return Object.prototype.hasOwnProperty.call(y.G, id) && (H || y.G[id].n === N) ? y.G[id] : null; };   /* talebe yalnız kendi gönderisini */
    const yaz = f => IC.kilitle_(() => { const y = sinifOku_(s); if (H ? !hoca(y) : !talebe(y)) return YOK; const r = f(y); if (r && r.ok) sinifSakla_(s, y); return r; });
    const YENI = Date.now() - 60 * 864e5;
    if (b.op === 'sinifAyril' && N) return yaz(y => { Object.keys(y.G).forEach(k => { if (y.G[k].n === N) { sinifCop_(y.G[k]); delete y.G[k]; } }); delete y.T[N]; return { ok: true }; });
    if (N && !d.T[N].on) return b.op === 'sinifTalebe' ? { ok: true, on: 0, ad: d.ad, hoca: d.hoca.ad } : { error: 'Hocanız sizi henüz kabul etmedi.' };
    if (b.op === 'sinifTalebe' && N) {
      const bugun = bugunStr_(), GL = Object.keys(d.G).filter(k => d.G[k].n === N && d.G[k].t > YENI), son = {}; GL.forEach(k => { son[d.G[k].o] = 1; });
      return { ok: true, on: 1, ad: d.ad, hoca: d.hoca.ad, ben: d.T[N].ad,
        O: Object.keys(d.O).filter(k => sinifBenim_(d.O[k], N) && (son[k] || d.O[k].g >= bugun || Date.now() - d.O[k].t < 30 * 864e5)).map(k => { const o = Object.assign({ id: k }, d.O[k]); delete o.k; return o; }),
        G: GL.map(k => Object.assign(sinifOzet_(k, d.G[k]), { h: d.G[k].h || [] })) };
    }
    if (b.op === 'sinifGonderi') {
      const g = bak(d, b.id); if (!g) return YOK; let y = { H: [], K: [] }; if (g.d) try { y = JSON.parse(DriveApp.getFileById(g.d).getBlob().getDataAsString('UTF-8')); } catch (e) {}
      const o = d.O[g.o]; return { ok: true, g: Object.assign(sinifOzet_(b.id, g), { h: g.h || [], pn: g.F ? g.F.length : 0 }), ad: d.T[g.n] ? d.T[g.n].ad : '', H: y.H, K: y.K, o: o ? { y: o.y, i: o.i, s: o.s, a: o.a, b: o.b, ez: o.ez } : g.sb ? { y: g.y, i: 0, s: 0, a: g.sb[0], b: g.sb[1], ez: 0 } : null };
    }
    if (b.op === 'sinifSesAl') { const g = bak(d, b.id), f = g && g.F && g.F[Math.floor(+b.i)]; if (!f) return { error: 'Bu kaydın sesi artık yok.' }; return { ok: true, v: Utilities.base64Encode(DriveApp.getFileById(f).getBlob().getBytes()) }; }
    if (b.op === 'sinifGonderiSil') return yaz(y => { const g = bak(y, b.id); if (!g) return { ok: true }; sinifCop_(g); if (g.z) { delete g.F; delete g.d; } else delete y.G[b.id]; return { ok: true }; });   /* değerlendirilmişse yalnız sesi gider */
    /* ---- talebe: ses gönderme (seskayit.js) ---- */
    if (/^sinifSes(Bas|Parca|Bit)$/.test(b.op)) {
      if (!N) return YOK;
      if (b.op === 'sinifSesBas') {
        const o = Object.prototype.hasOwnProperty.call(d.O, String(b.o)) && d.O[b.o], n = Math.floor(+b.pn), by = Math.floor(+b.by), sn = Math.round(+b.sn) || 0, sb = !b.o && b.sb || null; if (!sb && (!o || !sinifBenim_(o, N))) return { error: 'Bu ödev kaldırılmış.' };
        const ya = sb ? sinifSayi_(sb.a, 604) : 0, yb = sb ? sinifSayi_(sb.b, 604) : 0, yy = sb ? sinifYazi_(sb.y, 80) : ''; if (sb && (!ya || yb < ya || !yy)) return { error: 'Okuduğunuz yer anlaşılamadı.' };   /* sb: ödevden ayrı, talebenin kendi okuduğu yer (31.12.2026, kullanıcı istedi) */
        if (yb - ya >= SINIF_SAYFA) return { error: 'Bir seferde en çok ' + SINIF_SAYFA + ' sayfa gönderilebilir.' };
        if (sn > SINIF_SN || by > SINIF_BOY) return { error: 'Kayıt çok uzun. En çok 30 dakika gönderilebilir.' }; if (!(n >= 1 && n <= 30 && by > 200 && by <= n * SES_PARCA)) return { error: 'Kayıt gönderilemedi.' };
        const ck = 'sns_' + N, n1 = +(C.get(ck) || 0); if (n1 >= 12) return { error: 'Kısa sürede çok kayıt gönderildi. Bir saat sonra tekrar deneyin.' };
        if ((+P.getProperty('sinif_boy') || 0) + by > SINIF_HEPSI) return { error: 'Şu an yer kalmadı. Hocanıza haber verin.' }; C.put(ck, String(n1 + 1), 3600);
        const id = yeniId(), x = aileAnahtar_(); C.put('snf_' + id, JSON.stringify({ x: aileOzet_(x), s: s, n: N, o: sb ? '' : b.o, sb: sb ? { y: yy, a: ya, b: yb } : 0, pn: n, by: by, sn: Math.max(0, sn) }), 21600); return { ok: true, id: id, s: x };
      }
      const id = String(b.id || ''), z = /^k[a-z0-9]{6,20}$/.test(id) && JSON.parse(C.get('snf_' + id) || 'null');
      if (b.op === 'sinifSesBit' && bak(d, id)) return { ok: true };   /* cevabı telefona ulaşmamış ikinci istek */
      if (!z || z.s !== s || z.n !== N || z.x !== aileOzet_(aileAnah_(b.x))) return YOK;
      if (b.op === 'sinifSesParca') {
        const i = Math.floor(+b.i), v = String(b.v || ''); if (!(i >= 0 && i < z.pn) || v.length > SES_PARCA * 4 / 3 + 8) return { error: 'Geçersiz istek' };
        const y = Utilities.base64Decode(v); if (!y.length || (!i && !((y[0] & 255) === 255 && (y[1] & 224) === 224))) return { error: 'Geçersiz istek' };   /* yalnız mp3 */
        const kl = sinifKlasor_(true); sinifParca_(kl, id, i).forEach(f => f.setTrashed(true)); kl.createFile(Utilities.newBlob(y, 'audio/mpeg', 'ders-' + id + '-' + ('0' + i).slice(-2) + '.mp3')); return { ok: true };
      }
      const kl = sinifKlasor_(true), F = [], eksik = []; let boy = 0;
      for (let i = 0; i < z.pn; i++) { const f = sinifParca_(kl, id, i)[0]; if (f) { F.push(f.getId()); boy += f.getSize(); } else eksik.push(i); }
      if (eksik.length) return { eksik: eksik }; if (boy !== z.by) return YOK;
      const Y = sinifYanlis_(b.H, false), K = (Array.isArray(b.K) ? b.K : []).slice(0, 4000).filter(x => Array.isArray(x) && /^\d{1,3}:\d{1,3}$/.test(String(x[0]))).map(x => [String(x[0]), sinifSayi_(x[1], 300), x[2] == null ? -1 : sinifSayi_(x[2] * 100, 9e5) / 100, x[3] == null ? -1 : sinifSayi_(x[3] * 100, 9e5) / 100]);
      const df = kl.createFile('ders-' + id + '.json', JSON.stringify({ H: Y, K: K }), 'application/json').getId();
      const r = yaz(y => {
        if (y.G[id]) return { ok: true }; const o = z.sb || y.O[z.o]; if (!o) return { error: 'Bu ödev kaldırılmış.' };
        y.G[id] = { n: N, o: z.o, y: o.y, t: Date.now(), sn: z.sn, by: z.by, F: F, d: df, hs: Y.length, ks: K.length }; if (z.sb) y.G[id].sb = [z.sb.a, z.sb.b];
        const du = K.filter(x => x[2] >= 0), vn = du.map(x => { const p = x[0].split(':'); return p[0] * 1000 + +p[1]; }), g0 = y.G[id]; g0.ks = du.length; Object.assign(g0, sinifOlc_(g0, z.sb ? null : o)); if (vn.length) { g0.i = Math.min.apply(null, vn); g0.s = Math.max.apply(null, vn); }
        P.setProperty('sinif_boy', String((+P.getProperty('sinif_boy') || 0) + z.by)); return { ok: true };
      }); if (!r.ok) sinifCop_({ F: F, d: df }); return r;
    }
    /* ---- karne: hocaya bütün sınıf, talebeye yalnız kendisi ve sınıfın bu haftaki isimsiz toplamı ---- */
    if (b.op === 'sinifKarne') {
      const B12 = Date.now() - 91 * 864e5, GL = Object.keys(d.G).filter(k => d.G[k].t > B12), olc = k => sinifOlc_(d.G[k], d.O[d.G[k].o]), pzt = hfU(bugunStr_()) - ((new Date(hfU(bugunStr_())).getUTCDay() + 6) % 7) * 864e5 - 3 * 36e5;
      return { ok: true, ad: d.ad, hd: d.hd || 0, top: GL.filter(k => d.G[k].t >= pzt).reduce((n, k) => n + olc(k).sf, 0),
        T: Object.keys(d.T).filter(k => d.T[k].on && (H ? d.T[k].h : k === N)).map(k => ({ n: k, ad: d.T[k].ad, K: d.T[k].K || [] })),
        G: GL.filter(k => H || d.G[k].n === N).map(k => { const g = d.G[k], m = olc(k); return { id: k, n: g.n, y: g.y, t: g.t, z: g.z || 0, r: g.r || 0, sf: m.sf, i: m.i, s: m.s, us: g.us || [], h: (g.h || []).map(x => x.slice(0, 6)) }; }) };
    }
    if (!H) return { error: 'Geçersiz işlem' };
    /* ---- hoca ---- */
    /* hafızlık çizelgesi: bütün sınıfın son haftaları, tek talebede (t) bütün kaydı; verilen günlerden önceki son ders her zaman gelir (sıradaki ders ondan bulunur) */
    if (b.op === 'sinifDersler') {
      const g0 = sinifGun_(b.g) || sinifGunE_(-70), t = b.t ? sinifKim_(b.t) : '';
      return { ok: true, ad: d.ad, C: Object.assign({}, SINIF_DUZEN, d.C || {}), X: d.X || {}, g: g0, T: Object.keys(d.T).filter(k => d.T[k].on && (!b.t || k === t)).map(k => { const D = d.T[k].D || {}, A = Object.keys(D).sort(), on = A.filter(x => x < g0).pop(), y = {}; A.forEach(x => { if (t || x >= g0 || x === on) y[x] = D[x]; }); return { n: k, ad: d.T[k].ad, tel: d.T[k].h ? 1 : 0, yer: d.T[k].yer || null, D: y }; }) };
    }
    if (b.op === 'sinifEkle') {
      const L = (Array.isArray(b.L) ? b.L : []).slice(0, SINIF_COK).map(x => adTemiz(x)).filter(x => x.length > 1); if (!L.length) return { error: 'Talebenin adını yazın.' };
      return yaz(y => { const v = {}, N = []; Object.keys(y.T).forEach(k => { if (y.T[k].on) v[hsLow(y.T[k].ad)] = 1; }); const Y = L.filter(x => { const k = hsLow(x), z = v[k]; v[k] = 1; return !z; }); if (!Y.length) return { error: 'Bu isimde talebeniz var. Karışmasın diye soyadını da yazın.' };
        if (Object.keys(y.T).length + Y.length > SINIF_COK) return { error: 'Bir sınıfta en çok ' + SINIF_COK + ' talebe olabilir.' }; Y.forEach(x => { const n = sinifNo_('t'); y.T[n] = { ad: x, h: '', t: Date.now(), on: 1 }; N.push(n); }); return { ok: true, N: N, ayni: L.length - Y.length }; });
    }
    if (b.op === 'sinifDuzen') return yaz(y => { const c = b.C || {}, v = SINIF_DUZEN; y.C = { sr: c.sr === 'bas' ? 'bas' : 'son', q: sinifAra_(c.q, 1, 5, v.q), sn: sinifAra_(c.sn, 0, 20, v.sn), hm: sinifAra_(c.hm, 1, 20, v.hm), hs: sinifAra_(c.hs, 1, 20, v.hs), il: +c.il === 0 ? 0 : 1, tt: (Array.isArray(c.tt) ? c.tt : v.tt).map(n => sinifAra_(n, 0, 6, -1)).filter((n, i, L) => n >= 0 && L.indexOf(n) === i).slice(0, 6) }; return { ok: true, C: y.C }; });
    if (b.op === 'sinifTatil') return yaz(y => { const g = sinifGun_(b.g), X = y.X = y.X || {}; if (!g || g > sinifGunE_(60) || g < sinifGunE_(-SINIF_GUN)) return { error: 'Gün anlaşılamadı.' }; if (b.v) X[g] = sinifYazi_(b.y, 30); else delete X[g]; Object.keys(X).forEach(k => { if (k < sinifGunE_(-SINIF_GUN)) delete X[k]; }); return { ok: true, X: X }; });
    if (/^sinif(Ad|Yer)$/.test(b.op)) return yaz(y => {
      const n = sinifKim_(b.t), x = Object.prototype.hasOwnProperty.call(y.T, n) && y.T[n]; if (!x || !x.on) return { error: 'Talebe bulunamadı.' };
      if (b.op === 'sinifAd') { const ad = adTemiz(b.ad); if (ad.length < 2) return { error: 'Talebenin adını yazın.' }; x.ad = ad; return { ok: true }; }
      const r = sinifYer_(b.yer), g = sinifGun_(b.g); if (!r || !g || g > sinifGunE_(60)) return { error: 'Dersin yeri anlaşılamadı.' }; if (b.hepsi) Object.keys(y.T).forEach(k => { const z = y.T[k]; if (z.on && !z.yer && !z.D) z.yer = Object.assign({}, r, { g: g }); });   /* hepsi: sınıf birlikte gidiyorsa yeri yazılmamış talebeler de */ r.g = g; x.yer = r; const k = x.D && x.D[g]; if (k) { k.c = r.c; k.d = r.d; k.e = r.e; k.q = r.q; } return { ok: true, yer: r };
    });
    /* L: [{ t: talebe, g: gün, r: ders ya da null (işareti kaldır) }]: internet kesilince telefonda birikenler birlikte gelir; silinmiş talebeninki atlanır */
    if (b.op === 'sinifIsaret') return yaz(y => {
      const L = (Array.isArray(b.L) ? b.L : []).slice(0, 300), son = sinifGunE_(1), ilk = sinifGunE_(-SINIF_GUN); let n = 0;
      L.forEach(z => { const k = sinifKim_(z && z.t), x = k && Object.prototype.hasOwnProperty.call(y.T, k) && y.T[k], g = z && sinifGun_(z.g), r = z && z.r ? sinifDers_(z.r) : null; if (!x || !x.on || !g || g > son || g < ilk || (z.r && !r)) return; x.D = x.D || {}; if (r && (r.h[0] || r.s[0] || r.h[1] || r.s[1] || r.p)) x.D[g] = r; else delete x.D[g]; n++; });
      return { ok: true, n: n };
    });
    if (b.op === 'sinifHedef') return yaz(y => { y.hd = sinifSayi_(b.hd, 5000); return { ok: true }; });
    if (b.op === 'sinifTakdir') return yaz(y => {
      const n = sinifKim_(b.t), x = Object.prototype.hasOwnProperty.call(y.T, n) && y.T[n], h = String(b.h || ''); if (!x || !x.on) return { error: 'Talebe bulunamadı.' }; if (!/^\d{4}-\d{2}-\d{2}$/.test(h) || SINIF_TAKDIR.indexOf(b.kd) < 0) return { error: 'Geçersiz işlem' };
      x.K = (x.K || []).filter(k => k.h !== h || k.k !== b.kd); if (!b.kaldir) x.K = x.K.concat({ h: h, k: b.kd, t: Date.now() }).slice(-100); return { ok: true };
    });
    if (b.op === 'sinifHoca') return { ok: true, ad: d.ad, hoca: d.hoca.ad, kt: s + '.' + d.kt, T: Object.keys(d.T).map(k => ({ n: k, ad: d.T[k].ad, on: d.T[k].on, t: d.T[k].t, tel: d.T[k].h ? 1 : 0 })), O: Object.keys(d.O).map(k => Object.assign({ id: k }, d.O[k])), G: Object.keys(d.G).filter(k => d.G[k].t > YENI).map(k => sinifOzet_(k, d.G[k])) };
    if (b.op === 'sinifKapat') return sinifKaldir_(s);
    if (b.op === 'sinifLink') return yaz(y => { y.kt = aileAnahtar_().slice(0, 16); return { ok: true, kt: s + '.' + y.kt }; });
    if (b.op === 'sinifKabul') return yaz(y => {   /* yerine: telefonu değişen kayıtlı talebe; geçmişi onda kalır */
      const n = sinifKim_(b.t), x = Object.prototype.hasOwnProperty.call(y.T, n) && y.T[n], e = b.yerine ? sinifKim_(b.yerine) : ''; if (!x || x.on) return { ok: true }; if (!b.kabul) { delete y.T[n]; return { ok: true }; }
      if (e) { if (!Object.prototype.hasOwnProperty.call(y.T, e) || !y.T[e].on) return { error: 'Talebe bulunamadı.' }; x.on = 1; x.t = y.T[e].t; ['K', 'D', 'yer'].forEach(z => { if (y.T[e][z]) x[z] = y.T[e][z]; }); Object.keys(y.G).forEach(k => { if (y.G[k].n === e) y.G[k].n = n; }); Object.keys(y.O).forEach(k => { const o = y.O[k]; if (o.k) o.k = o.k.map(z => z === e ? n : z); }); delete y.T[e]; } else x.on = 1;
      return { ok: true };
    });
    if (b.op === 'sinifCikar') return yaz(y => { const n = sinifKim_(b.t); Object.keys(y.G).forEach(k => { if (y.G[k].n === n) { sinifCop_(y.G[k]); delete y.G[k]; } }); Object.keys(y.O).forEach(k => { const o = y.O[k]; if (o.k && o.k.indexOf(n) > -1) { o.k = o.k.filter(z => z !== n); if (!o.k.length) delete y.O[k]; } }); delete y.T[n]; return { ok: true }; });
    if (b.op === 'sinifOdev') {
      const o = b.o || {}, i = sinifAyet_(o.i), so = sinifAyet_(o.s), a = sinifSayi_(o.a, 604), c = sinifSayi_(o.b, 604), y = sinifYazi_(o.y, 80); if (!i || !so || i > so || !a || c < a || !y || ['sayfa', 'sure', 'ayet'].indexOf(o.tur) < 0) return { error: 'Ödevin yeri anlaşılamadı.' };
      if (c - a >= SINIF_SAYFA) return { error: 'Bir ödev en çok ' + SINIF_SAYFA + ' sayfa olabilir. Bölerek verin.' }; if (!/^\d{4}-\d{2}-\d{2}$/.test(String(o.g)) || o.g < bugunStr_()) return { error: 'Son gün bugünden önce olamaz.' };
      return yaz(z => {
        const k = (Array.isArray(o.k) ? o.k : []).map(sinifKim_).filter(n => n && z.T[n] && z.T[n].on); if (Array.isArray(o.k) && o.k.length && !k.length) return { error: 'Talebe seçin.' }; if (Object.keys(z.O).length >= 400) return { error: 'Çok sayıda ödev var. Eskileri silin.' };
        z.O[sinifNo_('o')] = { tur: o.tur, y: y, i: i, s: so, a: a, b: c, c: Math.max(1, sinifSayi_(o.c, 30)), ez: o.ez ? 1 : 0, g: o.g, n: sinifYazi_(o.n, 300), k: k, t: Date.now() }; return { ok: true };
      });
    }
    if (b.op === 'sinifOdevSil') return yaz(y => { delete y.O[String(b.o)]; return { ok: true }; });   /* gönderilenler durur */
    if (b.op === 'sinifDegerlendir') {
      const h = sinifYanlis_(b.H, true); if (b.r !== 1 && b.r !== 2) return { error: 'Geçersiz işlem' };
      return yaz(y => { const g = bak(y, b.id); if (!g) return YOK; g.z = Date.now(); g.r = b.r; g.nt = sinifYazi_(b.nt, 500); g.h = h; g.x = sinifSayi_(b.x, 400); g.us = sinifUs_(b.us); return { ok: true }; });
    }
    return { error: 'Geçersiz işlem' };
  }
  function sinifKaldir_(s) {
    return IC.kilitle_(() => {
      const P = props_(), d = sinifOku_(s), f = s && sinifDosya_(s); if (d) Object.keys(d.G).forEach(k => sinifCop_(d.G[k])); if (f) f.setTrashed(true);
      P.deleteProperty('dosya_sinif_' + s); P.setProperty('sinif_liste', JSON.stringify(JSON.parse(P.getProperty('sinif_liste') || '[]').filter(x => x !== s))); return { ok: true };
    });
  }
  /* günde bir: süresi dolan sesler çöpe, eski ödev ve gönderiler silinir, kaplanan yer yeniden sayılır */
  function sinifTemizle_() {
    const P = props_(), g = bugunStr_(), L = JSON.parse(P.getProperty('sinif_liste') || '[]'); if (!L.length || P.getProperty('sinif_temizlik') === g) return;
    IC.kilitle_(() => {
      let boy = 0; const sm = Date.now(), DUR = {};
      L.forEach(s => {
        const d = sinifOku_(s); if (!d) return; let n = 0;
        Object.keys(d.G).forEach(k => { const x = d.G[k]; if (x.F && (x.z ? sm - x.z > 7 * 864e5 : sm - x.t > 30 * 864e5)) { sinifCop_(x); delete x.F; delete x.d; n++; } if (sm - x.t > (x.z ? SINIF_GUN : 60) * 864e5) { delete d.G[k]; n++; } else if (x.F) { boy += x.by; x.F.concat(x.d).forEach(i => { DUR[i] = 1; }); } });
        Object.keys(d.O).forEach(k => { if (sm - Date.parse(d.O[k].g) > 60 * 864e5) { delete d.O[k]; n++; } });
        Object.keys(d.T).forEach(k => { if (!d.T[k].on && sm - d.T[k].t > 30 * 864e5) { delete d.T[k]; n++; } else if (d.T[k].D) Object.keys(d.T[k].D).forEach(g => { if (g < sinifGunE_(-SINIF_GUN)) { delete d.T[k].D[g]; n++; } }); });
        if (n) sinifSakla_(s, d);
      });
      const kl = sinifKlasor_(false); if (kl) { const it = kl.getFiles(); while (it.hasNext()) { const x = it.next(); if (/^ders-k/.test(x.getName()) && !DUR[x.getId()] && sm - x.getDateCreated().getTime() > 864e5) x.setTrashed(true); } }   /* yarım kalan yüklemeler */
      P.setProperty('sinif_boy', String(boy));
    });
    P.setProperty('sinif_temizlik', g);
  }

  // ===================== Uygulamaya mesaj (panodaki Mesajlar → 📲 Uygulamaya) =====================
  /* okuma-mesaj.json: [{ id, t, bil, L: [{ n: panodaki isim, m: o kişinin mesajı, b: 1 }] }] — 30 gün tutulur.
     bil: 1 telefonlara bildirim de gönderildi, 0 bildirimsiz (yoksa kaydı tutulmamış); b: 1 bildirim servisi bu kişinin telefonu için kabul etti.
     iz: 1 ulaştı / okudu bilgisi bu mesaj için tutuluyor; u: telefonun mesajı aldığı an, o: okuyucunun açtığı an (ms). Bilgiler önce duyuruIz_ ile ayrı ayrı yazılır, duyuruTopla_ dosyaya işler.
     Okuma uygulaması açılınca kendi adıyla sorar (duyuruListe); mesaj günlük kartlarda bir kez gösterilir. */
  const DUYURU_DOSYA = 'okuma-mesaj.json';
  function duyuruOku_() { const f = dosya_('dosya_okumesaj', DUYURU_DOSYA); if (!f) return []; props_().setProperty('dosya_okumesaj', f.getId()); try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
  /* Okuyucunun telefonuna bildirim: bildirime izin vermiş telefon kendi adıyla kaydolur (oku/mesaj.js: duyuruKayit) → okuma-abone.json [{ e: bildirim adresi, tok, ad, a, t }].
     Yönetici bildirimindeki gibi gönderimde içerik yoktur; telefon mesajı kendi anahtarıyla sorar (sw.js: duyuruPush). Geçersizleşen adres gönderirken silinir. */
  const ABONE_DOSYA = 'okuma-abone.json', ABONE_COK = 3000, ABONE_KISI = 6, MESAJ_TTL = 3 * 86400;
  function aboneDosya_(olustur) { let f = dosya_('dosya_okuabone', ABONE_DOSYA); if (!f && olustur) f = klasor_().createFile(ABONE_DOSYA, '[]', 'application/json'); if (f) props_().setProperty('dosya_okuabone', f.getId()); return f; }
  function aboneOku_() { const f = aboneDosya_(false); if (!f) return []; try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return Array.isArray(j) ? j : []; } catch (e) { return []; } }
  const aboneYaz_ = L => aboneDosya_(true).setContent(JSON.stringify(L));
  const kisiAnahtar_ = (ad, a) => hsLow(hsTemiz(ad)) + '|' + hsLow(hsTemiz(a)), hucreAnahtar_ = n => hsLow(okuyucu(n)) + '|' + hsLow(araci(n));
  /* L: gönderilen [{ n, m }] → { kişi anahtarı: 1 }: bildirimi kabul edilenler */
  /* konu: mesajın numarası; telefona henüz ulaşmamış bildirimin yerini aynı konudaki yenisi (geri alma) tutar */
  function mesajPush_(L, konu) {
    const K = {}; L.forEach(x => { K[hucreAnahtar_(x.n)] = 1; });
    const T = aboneOku_().filter(x => K[kisiAnahtar_(x.ad, x.a)]), ulasan = {}, olu = {};
    for (let i = 0; i < T.length; i += 50) {
      const P = T.slice(i, i + 50); let Y = [];
      try { Y = UrlFetchApp.fetchAll(P.map(x => ({ url: x.e, method: 'post', payload: '', headers: { TTL: String(MESAJ_TTL), Urgency: 'high', Topic: konu, Authorization: pushImza_(x.e.match(/^https:\/\/[^\/]+/)[0]) }, muteHttpExceptions: true }))); } catch (e) {}
      Y.forEach((y, k) => { const c = y.getResponseCode(); if (c === 201) ulasan[kisiAnahtar_(P[k].ad, P[k].a)] = 1; else if (c === 404 || c === 410) olu[P[k].e] = 1; });
    }
    if (Object.keys(olu).length) IC.kilitle_(() => aboneYaz_(aboneOku_().filter(x => !olu[x.e])));
    return ulasan;
  }
  /* Mesaj telefona ulaştı (v: 'u') ya da okundu ('o'). Çok telefon aynı anda haber verir: dosya ve kilit beklenmesin diye her haber ayrı ayar satırı olur */
  function duyuruIz_(v, id, k) { try { const P = props_(), a = 'di_' + v + '_' + id + '_' + ozetHex(k).slice(0, 12); if (!P.getProperty(a)) P.setProperty(a, String(Date.now())); } catch (e) {} }
  /* biriken haberleri mesaj dosyasına işler: yönetici Gönderilenler'i açınca ve 10 dakikada bir */
  function duyuruTopla_() {
    const P = props_(), H = P.getProperties(), A = Object.keys(H).filter(k => k.indexOf('di_') === 0); if (!A.length) return;
    IC.kilitle_(() => {
      const D = duyuruOku_(), f = dosya_('dosya_okumesaj', DUYURU_DOSYA); let n = 0; if (!f) return;
      D.forEach(d => d.L.forEach(x => { const s = '_' + d.id + '_' + ozetHex(hucreAnahtar_(x.n)).slice(0, 12); ['u', 'o'].forEach(v => { const z = H['di_' + v + s]; if (z && !x[v]) { x[v] = +z; n++; } }); }));
      if (n) f.setContent(JSON.stringify(D));
      A.forEach(k => P.deleteProperty(k));
    });
  }
  /* bu kişiden geri alınan mesajların numaraları */
  const duyuruAlinan_ = (k, sinir) => duyuruOku_().filter(d => Date.parse(d.t) >= sinir && (d.S || []).indexOf(k) > -1).map(d => d.id).slice(-20);
  function duyuruKisi_(ad, a, sinir) {
    const k = kisiAnahtar_(ad, a), L = [];
    duyuruOku_().forEach(d => { if (Date.parse(d.t) >= sinir) (d.L || []).forEach(x => { if (hucreAnahtar_(x.n) === k) { L.push({ id: d.id, t: d.t, m: x.m }); if (!x.u) duyuruIz_('u', d.id, k); } }); });
    return L;
  }
  function abone_(b) {
    if (b.op === 'duyuruAnahtar') return { a: props_().getProperty('push_acik') && props_().getProperty('push_gizli') ? pushAnahtar_().a : IC.kilitle_(pushAnahtar_).a };
    const tok = String(b.tok || '');
    if (b.op === 'duyuruPush') { const x = tok.length >= 40 && aboneOku_().filter(y => y.tok === tok)[0]; return x ? { liste: duyuruKisi_(x.ad, x.a, Date.now() - MESAJ_TTL * 1000).slice(-5), sil: duyuruAlinan_(kisiAnahtar_(x.ad, x.a), Date.now() - MESAJ_TTL * 1000) } : { error: 'auth' }; }
    if (b.op === 'duyuruSil') { if (tok.length >= 40) IC.kilitle_(() => { const L = aboneOku_(), Y = L.filter(x => x.tok !== tok); if (Y.length !== L.length) aboneYaz_(Y); }); return { ok: true }; }
    const e = String(b.e || ''), ad = adTemiz(b.ad), a = b.a ? adTemiz(b.a) : '';
    if (!PUSH_SUNUCU.test(e)) return { error: 'Geçersiz bildirim adresi' }; if (ad.length < 2) return { error: 'İsim bulunamadı' };
    const c = CacheService.getScriptCache(), ck = 'abn_' + ozetHex(kisiAnahtar_(ad, a)).slice(0, 24), n = +(c.get(ck) || 0); if (n >= 12) return { error: 'Çok sayıda işlem yapıldı.' }; c.put(ck, String(n + 1), 3600);
    const yeni = { e: e, tok: (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''), ad: ad, a: a, t: new Date().toISOString() }, k = kisiAnahtar_(ad, a);
    return IC.kilitle_(() => {
      let ay = 0; const L = [yeni].concat(aboneOku_().filter(x => x.e !== e)).filter(x => kisiAnahtar_(x.ad, x.a) !== k || ++ay <= ABONE_KISI);
      aboneYaz_(L.slice(0, ABONE_COK)); return { ok: true, tok: yeni.tok };
    });
  }
  /* Mesaj gönder sayfası: panolardaki isimler ve uygulamaya isimle girenler (kayıt olup henüz yer almamış olanlar da); d: 2 bildirim düşer, 1 uygulamayı açınca görür, 0 son 90 günde uygulamaya girmemiş */
  function duyuruKisiler_(ic) {
    const G = girisOku_(), A = {}, V = {}, L = []; aboneOku_().forEach(x => { A[kisiAnahtar_(x.ad, x.a)] = x; });
    const ekle = (n, giren) => { const k = hucreAnahtar_(n), o = k.split('|')[0]; if (!o || L.some(x => x.k === k)) return; V[o] = 1; L.push({ k: k, ad: n, d: A[k] ? 2 : giren || G[o] ? 1 : 0 }); };
    isimListe_(ic).forEach(n => ekle(n));
    Object.keys(A).forEach(k => { const x = A[k]; ekle(x.a ? x.a + ' (' + x.ad + ')' : x.ad, true); });
    Object.keys(G).forEach(k => { if (!V[k]) ekle(G[k].ad, true); });
    return { ok: true, liste: L.map(x => ({ ad: x.ad, d: x.d })).sort((x, y) => x.ad.localeCompare(y.ad, 'tr')) };
  }
  /* Mesaj gönder → Gönderilenler: son 30 günün mesajları, yenisi üstte. Herkese aynı yazı gittiyse yazı bir kez döner */
  function duyuruGiden_(sinir) {
    try { duyuruTopla_(); } catch (e) {}
    return { ok: true, liste: duyuruOku_().filter(d => Date.parse(d.t) >= sinir && (d.L || []).length).slice(-60).reverse().map(d => {
      const m = d.L[0].m, ayni = d.L.every(x => x.m === m);
      return { id: d.id, t: d.t, bil: d.bil, iz: d.iz, m: ayni ? m : '', L: d.L.map(x => { const y = { n: x.n }; ['b', 'u', 'o'].forEach(v => { if (x[v]) y[v] = x[v]; }); if (!ayni) y.m = x.m; return y; }) };
    }) };
  }
  /* Yönetici gönderdiği mesajı geri alır: n verilmişse yalnız o kişiden, yoksa herkesten. Kaydın S listesinde kimlerden alındığı kalır.
     Bildirimi gitmiş ama okumamış telefona haber verilir: oradaki bildirim "Bu mesaj silindi" olur (sw.js: okurMesaj), uygulama açılınca kalkar (oku/mesaj.js: eskiBildirim) */
  function duyuruGeriAl_(b) {
    const id = String(b.id || ''), k = b.n ? hucreAnahtar_(b.n) : '', H = []; let s = 0;
    try { duyuruTopla_(); } catch (e) {}
    IC.kilitle_(() => {
      const f = dosya_('dosya_okumesaj', DUYURU_DOSYA), D = duyuruOku_(); if (!f || !id) return;
      D.forEach(d => { if (d.id !== id) return;
        d.L = d.L.filter(x => { const y = hucreAnahtar_(x.n); if (k && y !== k) return true; (d.S = d.S || []).push(y); s++; if ((x.b || x.u) && !x.o) H.push(x); return false; }); });
      if (s) f.setContent(JSON.stringify(D));
    });
    if (H.length) try { mesajPush_(H, id); } catch (e) {}
    return { ok: true, n: s };
  }
  /* Yazışma ve Gönderilenler açıkken birkaç saniyede bir sorulur: numarası verilen mesajlar telefona ulaştı mı, okundu mu → { id: [{ n, u, o }] } */
  function duyuruHal_(b) {
    try { duyuruTopla_(); } catch (e) {}
    const I = (Array.isArray(b.ids) ? b.ids : []).slice(0, 20).map(String), H = {};
    duyuruOku_().forEach(d => { if (I.indexOf(d.id) > -1) H[d.id] = (d.L || []).map(x => ({ n: x.n, u: x.u || 0, o: x.o || 0 })); });
    return { ok: true, hal: H };
  }
  /* Okuyucunun yöneticiye yazdıkları (oku/mesaj.js: "Yöneticiye yaz", "Cevap yaz"): okuma-yazisma.json [{ id, t, n: isim (hücrelerdeki yazılışla), m, g: yönetici gördü, s: silme anahtarının özeti }], 30 gün.
     Silme: isim herkesçe yazılabildiği için yetmez; yazan telefona o mesaj için gizli bir anahtar verilir, yalnız onunla silinir (duyuruYazSil).
     İsimle soran herkese açık olduğu için yazılanlar okuyucuya geri VERİLMEZ (kendi yazdığı telefonunda durur); yalnız yönetici şifresiyle okunur.
     Yöneticiye haberi kenardaki Mesajlar düğmesine düşer (kaydı "mesaj" türüyle). "Aksaklık bildir" ayrı yoldur (aksaklik_). */
  const YAZI_DOSYA = 'okuma-yazisma.json', YAZI_COK = 1500;
  /* Okuyuş kontrolünde işaretleme yetkisi (30.12.2026, kullanıcı istedi: seçtiği kişi de "doğru / yanlış uyarı" diyebilsin, işaretleri önce kendisine gelsin).
     Kimlerde olduğu depoya değil veri klasöründeki okuma-isaret.json'a yazılır: { "L": ["isim", …] }; "hepsi": 1 olursa bütün okuyucular.
     İşaretler yazışmaya bir satır olur (isr: [{ y: yer, c: d | y | k | '', w: kelime, a: açıklama, m: ölçü, n: okuyucunun sözü }]), yönetici Mesajlar'da tek tek kabul eder. */
  function isaretHak_(b) {
    const ad = hsLow(hsTemiz(b.ad)); if (ad.length < 2) return false;
    try { const f = dosya_('dosya_okuisaret', 'okuma-isaret.json'); if (!f) return false; props_().setProperty('dosya_okuisaret', f.getId()); const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; return j.hepsi === 1 || (Array.isArray(j.L) && j.L.some(x => hsLow(hsTemiz(x)) === ad)); } catch (e) { return false; }
  }
  function isaretler_(L) {
    const y = (v, n) => String(v == null ? '' : v).replace(/[<>\s]+/g, ' ').trim().slice(0, n);
    return (Array.isArray(L) ? L : []).slice(0, 60).map(x => x && ({ y: y(x.y, 40), c: /^[dyk]$/.test(x.c) ? x.c : '', w: y(x.w, 60), a: y(x.a, 400), m: String(x.m == null ? '' : x.m).replace(/\s+/g, ' ').slice(0, 300), n: y(x.n, 600) })).filter(x => x && x.y && (x.c || x.n));
  }
  function yaziDosya_(olustur) { let f = dosya_('dosya_okuyazisma', YAZI_DOSYA); if (!f && olustur) f = klasor_().createFile(YAZI_DOSYA, '[]', 'application/json'); if (f) props_().setProperty('dosya_okuyazisma', f.getId()); return f; }
  function yaziOku_() { const f = yaziDosya_(false); if (!f) return []; try { const j = JSON.parse(f.getBlob().getDataAsString('UTF-8')); return Array.isArray(j) ? j.filter(x => Date.parse(x.t) >= Date.now() - 30 * 864e5) : []; } catch (e) { return []; } }
  const mesajKimlik_ = i => /^[a-z0-9]{12,60}$/.test(i || '') ? i : '';
  function duyuruYaz_(b) {
    const isr = b.isr ? isaretler_(b.isr) : null; if (isr && !isaretHak_(b)) return { error: 'İşaretleme yetkiniz yok.' }; if (isr && !isr.length) return { error: 'İşaret bulunamadı.' };
    const ad = adTemiz(b.ad), a = b.a ? adTemiz(b.a) : '', m = (isr ? '✍️ Okuyuş kontrolü: ' + isr.length + ' işaret' : String(b.m || '')).replace(/<\/?script/gi, '').trim().slice(0, 1000);
    if (ad.length < 2) return { error: 'Önce isminizle giriş yapın.' }; if (m.length < 2) return { error: 'Mesajınızı yazın.' };
    const n = a && hsLow(a) !== hsLow(ad) ? a + ' (' + ad + ')' : ad;
    /* aynı mesaj ikinci kez gelirse (cevap telefona ulaşmamış) yeniden yazılmaz; silme anahtarı yenilenir. i: telefonun verdiği kimlik */
    const s = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''), i = mesajKimlik_(b.i);
    if (i) { const o = IC.kilitle_(() => { const L = yaziOku_(), x = L.filter(y => y.i === i)[0]; if (!x) return null; x.s = ozetHex(s); yaziDosya_(true).setContent(JSON.stringify(L)); return { ok: true, id: x.id, s: s }; }); if (o) return o; }
    /* kişi başına saatte 40, toplam saatte 300 mesaj; bekle: telefon mesajı sırada tutar, sonra yeniden dener */
    const c = CacheService.getScriptCache(), k1 = 'yz_' + ozetHex(hucreAnahtar_(n)).slice(0, 24), k2 = 'yz_s_' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMddHH'), n1 = +(c.get(k1) || 0), n2 = +(c.get(k2) || 0);
    if (n1 >= 40 || n2 >= 300) return { bekle: 1, error: 'Kısa sürede çok mesaj gönderildi. Biraz sonra tekrar deneyin.' };
    c.put(k1, String(n1 + 1), 3600); c.put(k2, String(n2 + 1), 3700);
    const id = yeniId();
    IC.kilitle_(() => { const L = yaziOku_(); const x = { id: id, t: new Date().toISOString(), n: n, m: m, s: ozetHex(s) }; if (i) x.i = i; if (isr) x.isr = isr; L.push(x); yaziDosya_(true).setContent(JSON.stringify(L.slice(-YAZI_COK))); });
    try { bildir_('💬 Mesaj – ' + n, m, { tur: 'mesaj', isim: n, yz: id }); } catch (e) {}
    return { ok: true, id: id, s: s };
  }
  /* Ses kaydı (oku/seskayit.js: "Yöneticiye gönder", 2026-12-29 kullanıcı istedi): okuyucunun okuma kaydı uygulamanın içinden yöneticiye gelir.
     Parça parça yüklenir (duyuruSesBas → duyuruSesParca × n → duyuruSesBit), Drive'daki SES_KLASOR'e ses-<id>-<sıra>.mp3 diye yazılır; yalnız dosya sahibi açabilir.
     Hepsi gelince yazışmaya bir satır olur (ses: { sn, n, by, F: dosya numaraları }). Dinleme (duyuruSesAl) yalnız yönetici şifresiyle. Gönderen kendi telefonundan silebilir (duyuruYazSil). 30 gün sonra çöpe gider. */
  const SES_KLASOR = 'Okuyucu ses kayıtları', SES_PARCA = 2200000, SES_BOY = 60e6, SES_GUN = 600e6, SES_HEPSI = 4e9;
  /* Kur'an okuyuşu kaydı sayfası (hoca-kayit/, 2026-12-31 kullanıcı istedi: hoca WhatsApp'la uğraşmadan göndersin): Gençler listesinde olmayan hocanın kaydı,
     yalnız kullanıcının verdiği bağlantıdaki anahtarla (?g=…) kabul edilir. Depo herkese açık olduğundan burada anahtarın kendisi değil özeti durur; değişince eski bağlantı gönderemez. */
  const HOCA_KAPI = '7f1a029549c3c1ebb304b25a7f182668f18e2294b387f23492eee4d5bc5549d3';
  const hocaMi_ = b => typeof b.hk === 'string' && b.hk.length > 12 && b.hk.length < 60 && ozetHex('hoca|' + b.hk) === HOCA_KAPI;
  function sesKlasor_(olustur) {
    const id = props_().getProperty('klasor_okuses'); if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) {} }
    const bul = () => { const it = klasor_().getFoldersByName(SES_KLASOR); while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) return x; } return null; };
    const f = bul() || (olustur ? IC.kilitle_(() => bul() || klasor_().createFolder(SES_KLASOR)) : null); if (f) props_().setProperty('klasor_okuses', f.getId()); return f;
  }
  const sesAd_ = (id, i) => 'ses-' + id + '-' + ('0' + i).slice(-2) + '.mp3';
  function sesParcalar_(kl, id, i) { const it = kl.getFilesByName(sesAd_(id, i)), L = []; while (it.hasNext()) { const x = it.next(); if (!x.isTrashed()) L.push(x); } return L; }
  const sesCop_ = x => ((x && x.ses && x.ses.F) || []).forEach(i => { try { DriveApp.getFileById(i).setTrashed(true); } catch (e) {} });
  function duyuruSes_(b, ic) {
    const c = CacheService.getScriptCache();
    if (b.op === 'duyuruSesAl') {   /* yönetici dinler: i. parça */
      if (!sifreDogru_(b.k)) return { error: 'auth' };
      const x = yaziOku_().filter(y => y.id === String(b.id || '') && y.ses)[0], f = x && x.ses.F[Math.floor(+b.i)]; if (!f) return { error: 'Bu kayıt artık yok.' };
      return { ok: true, v: Utilities.base64Encode(DriveApp.getFileById(f).getBlob().getBytes()) };
    }
    if (b.op === 'duyuruSesSil') {   /* yönetici siler */
      if (!sifreDogru_(b.k)) return { error: 'auth' };
      return yaziSil_(x => x.id === String(b.id || '') && !!x.ses);
    }
    if (b.op === 'duyuruSesBas') {
      const ad = adTemiz(b.ad), a = b.a ? adTemiz(b.a) : '', n = Math.floor(+b.n), by = Math.floor(+b.by); if (ad.length < 2) return { error: 'İsminizi yazın.' };
      const hoca = hocaMi_(b); if (!hoca && !gencBul_(ic, gencOku_(), { ad: ad, a: a })) return { error: 'Bu kayıt buradan gönderilemiyor. “Paylaş”a dokunun.' };   /* yalnız Gençler listesindekiler (kullanıcı, 29.12.2026) */
      if (!(n >= 1 && n <= 45 && by > 200 && by <= SES_BOY && by <= n * SES_PARCA)) return { error: 'Kayıt gönderilemeyecek kadar uzun. “Paylaş”a dokunun.' };
      const kim = a && hsLow(a) !== hsLow(ad) ? a + ' (' + ad + ')' : ad, g = Utilities.formatDate(new Date(), 'Europe/Istanbul', 'yyyyMMdd');
      const k1 = 'ss_' + ozetHex(hucreAnahtar_(kim)).slice(0, 24), k2 = 'ss_g_' + g, n1 = +(c.get(k1) || 0), n2 = +(c.get(k2) || 0);
      if (n1 >= 10) return { error: 'Kısa sürede çok kayıt gönderildi. Bir saat sonra tekrar deneyin.' };
      if (n2 + by > SES_GUN || yaziOku_().reduce((s, x) => s + ((x.ses && x.ses.by) || 0), 0) + by > SES_HEPSI) return { error: 'Şu an yer kalmadı. “Paylaş”a dokunun.' };
      c.put(k1, String(n1 + 1), 3600); c.put(k2, String(n2 + by), 21600);
      const id = yeniId(), s = (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, '');
      c.put('ses_' + id, JSON.stringify({ s: ozetHex(s), n: n, by: by, hk: hoca ? 1 : 0, kim: hoca ? kim + ' (hoca kaydı)' : kim, sn: Math.max(0, Math.min(9999, Math.round(+b.sn) || 0)), b: String(b.b || '').replace(/[<>\n]/g, '').slice(0, 80) }), 21600);
      return { ok: true, id: id, s: s };
    }
    const id = String(b.id || ''), s = String(b.s || ''); if (!/^k[a-z0-9]{6,20}$/.test(id) || s.length < 40) return { error: 'Geçersiz istek' };
    const z = JSON.parse(c.get('ses_' + id) || 'null');
    if (b.op === 'duyuruSesBit' && yaziOku_().some(x => x.id === id && x.s === ozetHex(s))) return { ok: true };   /* cevabı telefona ulaşmamış ikinci istek */
    if (!z || z.s !== ozetHex(s)) return { yok: 1 };
    if (b.op === 'duyuruSesParca') {
      const i = Math.floor(+b.i), v = String(b.v || ''); if (!(i >= 0 && i < z.n) || v.length > SES_PARCA * 4 / 3 + 8) return { error: 'Geçersiz istek' };
      const y = Utilities.base64Decode(v); if (!y.length || (!i && !((y[0] & 255) === 255 && (y[1] & 224) === 224) && !(z.hk && y[0] === 73 && y[1] === 68 && y[2] === 51))) return { error: 'Geçersiz istek' };   /* yalnız mp3; hoca kaydının başında ID3 etiketi olur */
      const kl = sesKlasor_(true); sesParcalar_(kl, id, i).forEach(f => f.setTrashed(true));   /* yarıda kalıp yeniden gelen parça */
      kl.createFile(Utilities.newBlob(y, 'audio/mpeg', sesAd_(id, i))); return { ok: true };
    }
    if (b.op !== 'duyuruSesBit') return { error: 'Bilinmeyen işlem' };
    const kl = sesKlasor_(true), F = [], eksik = []; let boy = 0;
    for (let i = 0; i < z.n; i++) { const f = sesParcalar_(kl, id, i)[0]; if (f) { F.push(f.getId()); boy += f.getSize(); } else eksik.push(i); }
    if (eksik.length) return { eksik: eksik }; if (boy !== z.by) return { yok: 1 };
    const sure = Math.floor(z.sn / 60) + ':' + ('0' + z.sn % 60).slice(-2), m = '🎙 Ses kaydı: ' + (z.b || 'Okuma') + ' (' + sure + ')';
    const yeni = IC.kilitle_(() => { const L = yaziOku_(); if (L.some(x => x.id === id)) return false; L.push({ id: id, t: new Date().toISOString(), n: z.kim, m: m, s: z.s, ses: { sn: z.sn, n: z.n, by: z.by, F: F } }); yaziDosya_(true).setContent(JSON.stringify(L.slice(-YAZI_COK))); return true; });
    if (yeni) try { bildir_('🎙 Ses kaydı – ' + z.kim, m.replace(/^🎙 Ses kaydı: /, ''), { tur: 'mesaj', isim: z.kim, yz: id }); } catch (e) {}
    return { ok: true, m: m };
  }
  /* günde bir: 30 günü dolan ve yarım kalan kayıtlar çöpe */
  function sesTemizle_() {
    const P = props_(), g = bugunStr_(); if (P.getProperty('ses_temizlik') === g) return;
    const kl = sesKlasor_(false), f = yaziDosya_(false);
    if (kl) { const V = {}; if (f) JSON.parse(f.getBlob().getDataAsString('UTF-8')).forEach(x => { if (Date.parse(x.t) >= Date.now() - 30 * 864e5) V[x.id] = 1; });   /* okunamazsa hata verir, hiçbir şey silinmez */
      const it = kl.getFiles(); while (it.hasNext()) { const x = it.next(), m = /^ses-(k[a-z0-9]+)-\d+\.mp3$/.exec(x.getName()); if (m && !V[m[1]] && Date.now() - x.getDateCreated().getTime() > 864e5) x.setTrashed(true); } }
    P.setProperty('ses_temizlik', g);
  }
  function yaziSil_(uyar) {
    const D = yaziOku_().filter(uyar); if (!D.length) return { ok: true, n: 0 };
    IC.kilitle_(() => {
      yaziDosya_(true).setContent(JSON.stringify(yaziOku_().filter(x => !uyar(x))));
      const T = talepOku_(true), Y = T.filter(t => !D.some(x => x.id === t.yz)); if (Y.length !== T.length) talepKaydet_(Y);
    });
    D.forEach(sesCop_); return { ok: true, n: 1 };
  }
  function duyuruYazSil_(b) {
    const id = String(b.id || ''), s = String(b.s || ''); if (!id || s.length < 40) return { error: 'Mesaj bulunamadı.' };
    const z = ozetHex(s); return yaziSil_(x => x.id === id && x.s === z);
  }
  /* Kişi kişi yazışmalar, son yazan üstte: { n, yeni: görülmemiş sayısı, L: [{ g: 1 okuyucudan / 0 yöneticiden, id (yalnız yöneticinin mesajında), t, m, u, o }] } */
  function duyuruYazisma_(sinir) {
    try { duyuruTopla_(); } catch (e) {}
    const K = {};
    yaziOku_().forEach(x => { const k = hucreAnahtar_(x.n), y = K[k] = K[k] || { n: x.n, yeni: 0, son: '', L: [] }; y.L.push(x.ses ? { g: 1, t: x.t, m: x.m, ses: { id: x.id, sn: x.ses.sn, n: x.ses.n } } : x.isr ? { g: 1, t: x.t, m: x.m, isr: { id: x.id, L: x.isr } } : { g: 1, t: x.t, m: x.m }); if (!x.g) y.yeni++; if (x.t > y.son) y.son = x.t; });
    duyuruOku_().forEach(d => { if (Date.parse(d.t) >= sinir) (d.L || []).forEach(x => { const k = hucreAnahtar_(x.n); if (!K[k] && d.L.length === 1) K[k] = { n: x.n, yeni: 0, son: '', L: [] };   /* tek kişiye yazılan, henüz cevap vermemişse de listede durur */ const y = K[k]; if (y && d.t > y.son) y.son = d.t; if (y) y.L.push({ g: 0, id: d.id, i: d.i, t: d.t, m: x.m, u: x.u, o: x.o }); }); });
    return { ok: true, liste: Object.keys(K).map(k => { K[k].L.sort((x, y) => x.t < y.t ? -1 : 1); return K[k]; }).sort((x, y) => x.son < y.son ? 1 : -1) };
  }
  function duyuruYazGor_(b) {
    const k = hucreAnahtar_(b.n);
    IC.kilitle_(() => {
      const L = yaziOku_(); let n = 0; L.forEach(x => { if (!x.g && hucreAnahtar_(x.n) === k) { x.g = 1; n++; } }); if (!n) return; yaziDosya_(true).setContent(JSON.stringify(L));
      const T = talepOku_(true); T.forEach(t => { if (t.tur === 'mesaj' && hucreAnahtar_(t.isim) === k) t.gor = t.bitti = true; }); talepKaydet_(T);
    });
    return { ok: true };
  }
  function duyuru_(b, ic) {
    const sinir = Date.now() - 30 * 864e5;
    if (/^duyuruSes/.test(b.op)) return duyuruSes_(b, ic);
    if (/^duyuru(Anahtar|Kayit|Sil|Push)$/.test(b.op)) return abone_(b);   /* herkese açık: okuyucunun telefonu */
    if (b.op === 'duyuruListe') {   /* herkese açık: yalnız soranın kendi mesajları */
      const ad = hsLow(hsTemiz(b.ad)), a = hsLow(hsTemiz(b.a));
      if (!ad) return { liste: [] };
      const L = [];
      duyuruOku_().forEach(d => { if (!(Date.parse(d.t) >= sinir)) return;
        (d.L || []).forEach(x => { if (hsLow(okuyucu(x.n)) === ad && hsLow(araci(x.n)) === a) { L.push({ id: d.id, t: d.t, m: x.m }); if (!x.u) duyuruIz_('u', d.id, ad + '|' + a); } }); });
      const C = { liste: L.slice(b.cok ? -40 : -10), sil: duyuruAlinan_(ad + '|' + a, sinir) };
      /* Çözülen talepler (oku/cozum.json): sorulan bildirimlerden hangileri bu kişinin? Yalnız numaraları döner */
      if (Array.isArray(b.cz) && b.cz.length) try {
        const cz = b.cz.slice(0, 50).map(String);
        C.cz = talepOku_(true).filter(t => (t.tur === 'aksaklik' || t.tur === 'talep') && cz.indexOf(t.id) > -1 && hsLow(okuyucu(t.isim)) === ad && hsLow(araci(t.isim)) === a).map(t => t.id);
      } catch (e) {}
      return C;
    }
    if (b.op === 'duyuruYaz') return duyuruYaz_(b);   /* herkese açık: okuyucu yöneticiye yazar */
    if (b.op === 'duyuruIsaretHak') return { h: isaretHak_(b) ? 1 : 0 };   /* herkese açık: bu kişide işaretleme düğmeleri çıksın mı (oku/okuyus.js) */
    if (b.op === 'duyuruYazSil') return duyuruYazSil_(b);   /* herkese açık: yalnız mesajı yazan telefonun anahtarıyla */
    if (b.op === 'duyuruGor') {   /* herkese açık: okuyucu kendi mesajını açtı */
      const k = kisiAnahtar_(b.ad, b.a), id = String(b.id || '');
      if (duyuruOku_().some(d => d.id === id && d.L.some(x => !x.o && hucreAnahtar_(x.n) === k))) duyuruIz_('o', id, k);
      return { ok: true };
    }
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    if (b.op === 'duyuruKisiler') return duyuruKisiler_(ic || IC);
    if (b.op === 'duyuruGiden') return duyuruGiden_(sinir);
    if (b.op === 'duyuruYazisma') return duyuruYazisma_(sinir);
    if (b.op === 'duyuruGeriAl') return duyuruGeriAl_(b);
    if (b.op === 'duyuruHal') return duyuruHal_(b);
    if (b.op === 'duyuruYazGor') return duyuruYazGor_(b);
    if (b.op === 'duyuruGonder') {
      const L = (Array.isArray(b.L) ? b.L : []).slice(0, 500).map(x => ({ n: hsTemiz(x && x.n).slice(0, 80), m: String((x && x.m) || '').replace(/<\/?script/gi, '').slice(0, 3000) })).filter(x => x.n && x.m.trim());
      if (!L.length) return { error: 'Mesaj ya da kişi yok' };
      const s = IC.kilitle_(() => {
        let f = dosya_('dosya_okumesaj', DUYURU_DOSYA);
        if (!f) f = klasor_().createFile(DUYURU_DOSYA, '[]', 'application/json');
        props_().setProperty('dosya_okumesaj', f.getId());
        const D = duyuruOku_().filter(d => Date.parse(d.t) >= sinir);
        /* aynı gönderme ikinci kez gelirse (cevap telefona ulaşmamış) yeniden yazılmaz; bildirimi yarım kaldıysa o tamamlanır */
        const i = mesajKimlik_(b.i), es = i && D.filter(d => d.i === i)[0]; if (es) return { ok: true, n: es.L.length, id: es.id, es: !b.bil || es.bil === 1, bil: es.L.filter(x => x.b).length };
        const y = { id: yeniId(), t: new Date().toISOString(), iz: 1, L: L }; if (i) y.i = i; if (!b.bil) y.bil = 0; D.push(y);
        f.setContent(JSON.stringify(D.slice(-200)));
        return { ok: true, n: L.length, id: y.id };
      });
      if (s.es) return s;
      if (b.bil) {   /* bil: telefonlara bildirim de düşsün (oku/mesajgonder.js); kime gönderildiği kayda yazılır */
        let U = {}; try { U = mesajPush_(L, s.id); } catch (e) {} s.bil = Object.keys(U).length;
        try { IC.kilitle_(() => {
          const D = duyuruOku_(), d = D.filter(x => x.id === s.id)[0]; if (!d) return;
          d.bil = 1; d.L.forEach(x => { if (U[hucreAnahtar_(x.n)]) x.b = 1; }); dosya_('dosya_okumesaj', DUYURU_DOSYA).setContent(JSON.stringify(D));
        }); } catch (e) {}
      }
      return s;
    }
    return { error: 'Bilinmeyen işlem' };
  }

  // ===================== Telefonumu ekle (okuma uygulaması ☰ Menü) =====================
  /* Kişinin panolardaki adları (hücrelerde yazıldığı gibi) ve panoların verileri */
  function benimAdlar_(ic, kim) {
    const ben = benimMi_(kim), A = { kuran: [], ucaylar: [], cevsen: [] }, st = {};
    const ekle = (p, v) => { v = hsTemiz(v); if (v && A[p].map(hsLow).indexOf(hsLow(v)) < 0) A[p].push(v); };
    try { const t = ic.storeOku_('kuran'); if (t) { const d = JSON.parse(t); st.kuran = d; d.hatimler.forEach(col => col.forEach(v => parcalar(v).filter(ben).forEach(x => ekle('kuran', x)))); } } catch (e) {}
    try { const S = ic.storeOku_('ucaylar'); if (S) { st.ucaylar = S; ucKayitlar(S).forEach(r => { if (ben(r.kisi)) ekle('ucaylar', r.kisi); }); } } catch (e) {}
    try { const S = ic.storeOku_('cevsen'), L = S && S.docs['liste/aktif']; if (L) { st.cevsen = S; (L.satirlar || []).forEach(R => (R.isimler || []).forEach(v => { if (ben(v)) ekle('cevsen', v); })); } } catch (e) {}
    return { A: A, st: st, say: A.kuran.length + A.ucaylar.length + A.cevsen.length };
  }
  const telListe_ = (p, s) => p === 'kuran' ? (s.telefonlar || {}) : ((s.docs['rehber/telefonlar'] || {}).liste || {});
  /* Kişinin kendi kaydının herhangi bir panoda geçerli telefonu var mı; okuma dizininde telefon kodu var mı */
  function telVar_(ic, R, kim) {
    const n = hsLow(hsTemiz(kim.ad)), a = hsLow(hsTemiz(kim.a));
    for (const p of Object.keys(R.st)) {
      const T = telListe_(p, R.st[p]), ad = R.A[p].map(hsLow);
      /* panolar hesap sahibinin telefonunu üyenin kaydına da kopyalar: aracının numarasıyla aynıysa okuyucunun kendi telefonu sayılmaz */
      let aTel = '';
      if (a) for (const k of Object.keys(T)) { if (hsLow(hsTemiz(k)) === a) { aTel = telHane(T[k]); break; } }
      for (const k of Object.keys(T)) { const h = telHane(T[k]); if (h.length !== 10) continue; if (aTel && h === aTel) continue; if (ad.indexOf(hsLow(hsTemiz(k))) >= 0) return true; }
    }
    /* parantezli isimlerde (Adnan Bozkaya (Fatma)) yalnız okuyucunun kendi kaydına bakılır: aracının telefonu sayılmaz,
       dizindeki kod da aracının telefonundan olabileceği için sayılmaz */
    if (a) return false;
    try { const dz = dizinOku_(ic); for (const p of ['kuran', 'ucaylar', 'cevsen']) { const m = (dz[p] && dz[p].m) || {}; if (Object.keys(m).some(k => { const e = m[k]; return e && e.t && hsLow(e.ad) === n && hsLow(e.a || '') === a; })) return true; } } catch (e) {}
    return false;
  }
  function telDurum_(ic, b) {
    const kim = { ad: b.ad, a: b.a }; if (!hsLow(kim.ad)) return { error: 'İsim bulunamadı' };
    const R = benimAdlar_(ic, kim);
    if (!R.say) return { yok: true };
    return { var: telVar_(ic, R, kim) };
  }
  /* Telefon, kişinin yeri olan her panonun rehberine (adı panoda nasıl yazılıysa) eklenir; okuma dizinine telefon kodu yazılır */
  function telEkle_(ic, b) {
    const kim = { ad: adTemiz(b.ad), a: adTemiz(b.a) }, d = telHane(b.tel);
    if (kim.ad.length < 2) return { error: 'İsim bulunamadı' };
    if (d.length !== 10 || d.charAt(0) !== '5') return { error: 'Telefon numarası 05 ile başlayan 11 hane olmalı.' };
    if (!sinir_('tel_' + hsLow(kim.ad).replace(/\s/g, ''))) return { error: 'Çok sayıda işlem yapıldı. Lütfen bir süre sonra tekrar deneyin.' };
    const tel = telYaz(d), t = telKod(d);
    const sonuc = ic.kilitle_(() => {
      const R = benimAdlar_(ic, kim);
      if (!R.say) return { error: 'Panolarda adınıza kayıtlı yer bulunamadı.' };
      if (telVar_(ic, R, kim)) return { var: true };
      const adlar = [];
      Object.keys(R.st).forEach(p => {
        if (!R.A[p].length) return;
        const s = R.st[p]; let T;
        if (p === 'kuran') T = s.telefonlar = s.telefonlar || {};
        else { const X = s.docs['rehber/telefonlar'] = s.docs['rehber/telefonlar'] || { liste: {} }; T = X.liste = X.liste || {}; }
        R.A[p].forEach(n => { T[n] = tel; if (adlar.indexOf(n) < 0) adlar.push(n); });
        if (p === 'kuran') { s.gecmis = [{ t: new Date().toISOString(), m: 'Uygulamadan telefon eklendi: ' + R.A[p].join(', ') + ' → ' + tel }].concat(s.gecmis || []).slice(0, 300); ic.storeYaz_('kuran', JSON.stringify(s, null, 1)); }
        else ic.storeYaz_(p, s);
        ic.revArttir_(p);
        R.A[p].forEach(n => { try { dizinGuncelle_(ic, p, n, e => { e.t = t; }); } catch (e) {} });
      });
      return { ok: true, t: t, adlar: adlar };
    });
    if (sonuc && sonuc.ok) {
      const ad = kim.a ? kim.a + ' (' + kim.ad + ')' : kim.ad;
      bildir_('📱 Telefon eklendi – ' + ad,
        'Okuma uygulamasında ☰ Menü → Telefonumu ekle ile telefon kaydedildi.\n\nİsim: ' + ad + '\nTelefon: ' + tel +
        '\nPanolardaki adı: ' + sonuc.adlar.join(', ') + '\nZaman: ' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm'),
        { tur: 'kayit', pano: '', isim: ad, yer: '' });
      delete sonuc.adlar;
    }
    return sonuc;
  }

  // ===================== 30 Gün Hatmi takvimleri =====================
  /* 30 takvim: "30 GÜN HATMİ N" = Aralık 2026'da N. cüzü okuyanlar (panodaki N. sıra). Her ay için bütün ayı kaplayan bir etkinlik:
     "📖 30 Gün Hatmi: X. cüz". Herkese açık (abone linki t.html?aN). Takvimler ve etkinlikler 5 dakikada bir parça parça yazılır
     (6 dk sınırı ve Google'ın takvim açma sınırı yüzünden); bitince günde bir kez 24 ay ilerisi tamamlanır. Etkinlik kimliği
     takvim ve aydan üretilir, mükerrer yazılmaz. */
  const AYTK = { AD: "AYLIK KUR'AN HATMİ", UFUK: 24, AYLAR: ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'] };
  const ayTkIds_ = () => { try { return JSON.parse(props_().getProperty('ay_tk_ids') || '[]') || []; } catch (e) { return []; } };
  function ayTkTetik_(tur) {
    const P = props_(); if (P.getProperty('ay_tk_tetik') === tur) return;
    ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'ayTakvimDevam') ScriptApp.deleteTrigger(t); });
    if (tur === 'hizli') ScriptApp.newTrigger('ayTakvimDevam').timeBased().everyMinutes(5).create();
    else ScriptApp.newTrigger('ayTakvimDevam').timeBased().everyDays(1).atHour(4).create();
    P.setProperty('ay_tk_tetik', tur);
  }
  function ayTakvimCalis(ms) {
    ms = ms || 4.5 * 60 * 1000;
    const P = props_(), bas = Date.now(), sure = () => Date.now() - bas > ms, ids = ayTkIds_();
    /* 2026-12-20: başlangıç Ocak 2027'den Aralık 2026'ya alındı; eski hesapla yazılmış etkinlikler ("ah…") silinir, yenileri "ai…" */
    if (P.getProperty('ay_tk_son')) {
      let eski = {}; try { eski = JSON.parse(P.getProperty('ay_tk_son')) || {}; } catch (e) {}
      try {
        Object.keys(eski).forEach(n => { const id = ids[+n - 1]; if (!id) return;
          try { CalendarApp.getCalendarById(id).setDescription('Aralık 2026\'da ' + n + '. cüzü okuyanlar. Her ayın 1\'inde bir sonraki cüze geçilir.'); } catch (e) {}
          for (let yy = 2026, mm = 12; yy * 100 + mm <= eski[n]; ) { try { Calendar.Events.remove(id, 'ah' + (+n < 10 ? '0' : '') + n + (yy * 100 + mm)); } catch (e) {} if (++mm > 12) { mm = 1; yy++; } } });
        P.deleteProperty('ay_tk_son');
      } catch (e) {}
    }
    let son = {}; try { son = JSON.parse(P.getProperty('ay2_tk_son') || '{}') || {}; } catch (e) {}
    const a = bugunStr_().split('-').map(Number), H = []; let y = a[0], m = a[1];
    for (let i = 0; i < AYTK.UFUK; i++) { H.push([y, m]); if (++m > 12) { m = 1; y++; } }
    const sonKey = H[H.length - 1][0] * 100 + H[H.length - 1][1], z = n => (n < 10 ? '0' : '') + n;
    let sahip = null, hata = '';
    try {
      for (let n = 1; n <= 30 && !sure(); n++) {
        let id = ids[n - 1];
        if (!id) {
          if (!sahip) sahip = CalendarApp.getAllOwnedCalendars();
          const ad = AYTK.AD + ' ' + n, var0 = sahip.filter(c => c.getName() === ad)[0];
          const cal = var0 || CalendarApp.createCalendar(ad, { timeZone: 'Europe/Istanbul', summary: 'Aralık 2026\'da ' + n + '. cüzü okuyanlar. Her ayın 1\'inde bir sonraki cüze geçilir.' });
          id = cal.getId(); ids[n - 1] = id; P.setProperty('ay_tk_ids', JSON.stringify(ids));
          try { Calendar.Acl.insert({ role: 'reader', scope: { type: 'default' } }, id); } catch (e) {}
        }
        for (const [yy, mm] of H) {
          const key = yy * 100 + mm; if ((son[n] || 0) >= key) continue; if (sure()) break;
          const cz = ayCuz_(n - 1, yy + '-' + mm + '-1'), y2 = mm === 12 ? yy + 1 : yy, m2 = mm === 12 ? 1 : mm + 1;
          const ev = { id: 'ai' + z(n) + key, summary: "📖 Aylık Kur'an Hatmi: " + cz + '. cüz', transparency: 'transparent',
            description: AYTK.AYLAR[mm - 1] + ' ' + yy + ' boyunca ' + cz + '. cüz okunur. Her ayın 1\'inde bir sonraki cüze geçilir. Allah kabul etsin.',
            start: { date: yy + '-' + z(mm) + '-01' }, end: { date: y2 + '-' + z(m2) + '-01' } };
          try { Calendar.Events.insert(ev, id); } catch (e) { if (!/already|409|duplicate|exists/i.test(String(e && e.message || e))) throw e; try { Calendar.Events.patch({ summary: ev.summary, description: ev.description }, id, ev.id); } catch (x) {} }
          son[n] = key; P.setProperty('ay2_tk_son', JSON.stringify(son));
        }
      }
    } catch (e) { hata = String(e && e.message || e).slice(0, 300); }
    const tamam = ids.filter(Boolean).length === 30 && Array.from({ length: 30 }, (_, i) => son[i + 1] || 0).every(k => k >= sonKey);
    P.setProperty('ay_tk_durum', JSON.stringify({ t: new Date().toISOString(), tamam: tamam, hata: hata }));
    try { ayTkTetik_(tamam ? 'gunluk' : 'hizli'); } catch (e) {}
    return { tamam: tamam, hata: hata };
  }
  function ayTakvim_() {
    if (!props_().getProperty('ay_tk_tetik')) { try { ayTkTetik_('hizli'); } catch (e) {} }
    let d = {}; try { d = JSON.parse(props_().getProperty('ay_tk_durum') || '{}') || {}; } catch (e) {}
    return { ids: ayTkIds_(), tamam: !!d.tamam };
  }

  // ===================== Haftalık Kur'an Hatmi takvimleri =====================
  /* 30 takvim: "HAFTALIK KUR'AN HATMİ N" = 18 Aralık 2026 haftasında N. cüzü okuyanlar (panodaki N. sıra). Her hafta için Cuma–Perşembe
     etkinliği "📖 Haftalık Hatim: X. cüz"; bayram nedeniyle cüz okunmayan haftaya "📕 Bu hafta cüz okunmaz (bayram)". Herkese açık
     (abone linki t.html?hN). 30 Gün Hatmi takvimleri gibi 5 dakikada bir parça parça yazılır; bitince günde bir kez 60 hafta ilerisi tamamlanır. */
  const HFTK = { AD: 'HAFTALIK KUR\'AN HATMİ', UFUK: 60 };
  const hfTkIds_ = () => { try { return JSON.parse(props_().getProperty('hf_tk_ids') || '[]') || []; } catch (e) { return []; } };
  function hfTkTetik_(tur) {
    const P = props_(); if (P.getProperty('hf_tk_tetik') === tur) return;
    ScriptApp.getProjectTriggers().forEach(t => { if (t.getHandlerFunction() === 'hfTakvimDevam') ScriptApp.deleteTrigger(t); });
    if (tur === 'hizli') ScriptApp.newTrigger('hfTakvimDevam').timeBased().everyMinutes(5).create();
    else ScriptApp.newTrigger('hfTakvimDevam').timeBased().everyDays(1).atHour(4).create();
    P.setProperty('hf_tk_tetik', tur);
  }
  function hfTakvimCalis(ms) {
    ms = ms || 4.5 * 60 * 1000;
    const P = props_(), bas = Date.now(), sure = () => Date.now() - bas > ms, ids = hfTkIds_();
    let son = {}; try { son = JSON.parse(P.getProperty('hf_tk_son') || '{}') || {}; } catch (e) {}
    const z = n => (n < 10 ? '0' : '') + n, iso = t => new Date(t).toISOString().slice(0, 10);
    /* bu haftanın Cuması ve sonraki UFUK hafta */
    let f = hfU(bugunStr_()); while (!hfCuma(f)) f -= GUN;
    const H = []; for (let i = 0; i < HFTK.UFUK; i++) H.push(f + i * 7 * GUN);
    const key = t => +iso(t).replace(/-/g, ''), sonKey = key(H[H.length - 1]);
    const aciklama = n => '18 Aralık 2026 haftasında ' + n + '. cüzü okuyanlar. Her Cuma bir sonraki cüze geçilir; Ramazan\'da da haftalık devam eder. Bayram Cumasında ara verilir.';
    let sahip = null, hata = '';
    try {
      for (let n = 1; n <= 30 && !sure(); n++) {
        let id = ids[n - 1];
        if (!id) {
          if (!sahip) sahip = CalendarApp.getAllOwnedCalendars();
          const ad = HFTK.AD + ' ' + n, var0 = sahip.filter(c => c.getName() === ad)[0];
          const cal = var0 || CalendarApp.createCalendar(ad, { timeZone: 'Europe/Istanbul', summary: aciklama(n) });
          id = cal.getId(); ids[n - 1] = id; P.setProperty('hf_tk_ids', JSON.stringify(ids));
          try { Calendar.Acl.insert({ role: 'reader', scope: { type: 'default' } }, id); } catch (e) {}
        }
        for (const t of H) {
          const k = key(t); if ((son[n] || 0) >= k) continue; if (sure()) break;
          const okunur = t <= HF0 || hfOkunur_(t), cz = hfCuz_(n - 1, iso(t));
          const ev = okunur
            ? { id: 'hf' + z(n) + k, summary: '📖 Haftalık Hatim: ' + cz + '. cüz', transparency: 'transparent',
                description: 'Bu hafta ' + cz + '. cüz okunur. Her Cuma bir sonraki cüze geçilir.' + (cz === 30 ? ' 30. cüzü okuyan, hatim duasını da okuyacaktır.' : '') + ' Allah kabul etsin.',
                start: { date: iso(t) }, end: { date: iso(t + 7 * GUN) } }
            : { id: 'hf' + z(n) + k, summary: '📕 Bu hafta cüz okunmaz (bayram)', transparency: 'transparent',
                description: 'Bayram nedeniyle bu hafta cüz okunmaz, ara verilir. Gelecek Cuma bir sonraki cüzle devam edilir.',
                start: { date: iso(t) }, end: { date: iso(t + 7 * GUN) } };
          try { Calendar.Events.insert(ev, id); } catch (e) { if (!/already|409|duplicate|exists/i.test(String(e && e.message || e))) throw e; }
          son[n] = k; P.setProperty('hf_tk_son', JSON.stringify(son));
        }
      }
    } catch (e) { hata = String(e && e.message || e).slice(0, 300); }
    const tamam = ids.filter(Boolean).length === 30 && Array.from({ length: 30 }, (_, i) => son[i + 1] || 0).every(k => k >= sonKey);
    P.setProperty('hf_tk_durum', JSON.stringify({ t: new Date().toISOString(), tamam: tamam, hata: hata }));
    try { hfTkTetik_(tamam ? 'gunluk' : 'hizli'); } catch (e) {}
    return { tamam: tamam, hata: hata };
  }
  function hfTakvim_() {
    if (!props_().getProperty('hf_tk_tetik')) { try { hfTkTetik_('hizli'); } catch (e) {} }
    let d = {}; try { d = JSON.parse(props_().getProperty('hf_tk_durum') || '{}') || {}; } catch (e) {}
    return { ids: hfTkIds_(), tamam: !!d.tamam };
  }

  // ===================== SMS: panolardan ve Gençler sayfasından telefondaki SMS Gateway (SMSGate) uygulamasına =====================
  /* smsGecit yalnız yönetici şifresiyle çalışır; SMSGate kullanıcı adı ve şifresi her istekte gelir, burada saklanmaz.
     b: { is: dene | gonder | durum | iptal, u, p, m, since, tels }. Eskiden ayrı "SMS Aktarım" projesindeydi (Smsaktarim.gs). */
  const SMSGATE = 'https://api.sms-gate.app/3rdparty/v1';
  function smsGecit_(b) {
    if (!sifreDogru_(b.k)) return { ok: false, hata: 'Panoların şifresi kabul edilmedi.' };
    try {
      if (!b.u || !b.p) throw new Error('Kullanıcı adı ve şifre eksik.');
      const yetki = 'Basic ' + Utilities.base64Encode(String(b.u) + ':' + String(b.p), Utilities.Charset.UTF_8);
      if (b.is === 'dene') return smsDene_(yetki);
      if (b.is === 'gonder') return smsGonder_(yetki, b.m || []);
      if (b.is === 'durum') return smsDurum_(yetki, b.since, b.tels || []);
      if (b.is === 'iptal') return smsIptal_(yetki);
      throw new Error('Bilinmeyen istek.');
    } catch (e) { return { ok: false, hata: String((e && e.message) || e) }; }
  }
  /* SMSGate'in cevabından anlaşılır hata (kodu ve kısa açıklamasıyla) */
  function smsHata_(r) {
    var kod = r.getResponseCode(), ic = String(r.getContentText() || '').replace(/\s+/g, ' ').slice(0, 120);
    if (kod === 401) return 'Kullanıcı adı ya da şifre yanlış (401). Programdaki Cloud Server bilgilerini harfi harfine girin.';
    if (kod === 403) return 'SMSGate isteği reddetti (403): ' + ic;
    return 'SMSGate cevap vermedi (' + kod + '): ' + ic;
  }

  /* Kullanıcı adı/şifre doğru mu, telefon bağlı mı */
  function smsDene_(yetki) {
    var r = UrlFetchApp.fetch(SMSGATE + '/devices', { headers: { Authorization: yetki }, muteHttpExceptions: true });
    var kod = r.getResponseCode();
    if (kod >= 300) return { ok: false, hata: smsHata_(r) };
    var L = []; try { L = JSON.parse(r.getContentText()) || []; } catch (x) {}
    if (!L.length) return { ok: false, hata: 'Hesaba bağlı telefon yok. Programda Cloud Server açık olmalı, Start Service’e dokunulmuş olmalı.' };
    return { ok: true, cihaz: L[0].name || '' };
  }

  /* Son gönderilen SMS'lerin durumu: numara → son durum (Sent/Delivered = gitti, Failed = gitmedi, Pending/Processed = sırada).
   * SMSGate, iletilen mesajlarda numarayı gizler (SHA-256 özetinin ilk 16 harfi). Bu yüzden panonun gönderdiği
   * numaraların özetleri de hesaplanır ve gizli numaralar bunlarla eşleştirilir. */
  function smsOzet_(t) {
    return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8)
      .map(function (b) { return ('0' + (b & 255).toString(16)).slice(-2); }).join('').slice(0, 16);
  }
  function smsDurum_(yetki, since, tels) {
    var bas = since ? new Date(since) : new Date(Date.now() - 2 * 864e5);
    if (isNaN(bas)) bas = new Date(Date.now() - 2 * 864e5);
    var esle = {};
    (tels || []).forEach(function (t) {
      t = String(t || '').replace(/\D/g, ''); if (!t) return;
      var yerel = /^90\d{10}$/.test(t) ? '0' + t.slice(2) : t;
      ['+' + t, t, yerel].forEach(function (v) { esle[smsOzet_(v)] = t; esle[smsOzet_(v).toUpperCase()] = t; });
    });
    var d = {};
    for (var ofs = 0; ofs < 1000; ofs += 100) {
      var r = UrlFetchApp.fetch(SMSGATE + '/messages?limit=100&offset=' + ofs + '&sort=created_at&from=' + encodeURIComponent(bas.toISOString()),
        { headers: { Authorization: yetki }, muteHttpExceptions: true });
      if (r.getResponseCode() >= 300) { if (ofs) break; return { ok: false, hata: smsHata_(r) }; }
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
  function smsIptal_(yetki) {
    var bas = new Date(Date.now() - 2 * 864e5), idler = [];
    for (var ofs = 0; ofs < 2000; ofs += 100) {
      var r = UrlFetchApp.fetch(SMSGATE + '/messages?state=Pending&limit=100&offset=' + ofs + '&from=' + encodeURIComponent(bas.toISOString()),
        { headers: { Authorization: yetki }, muteHttpExceptions: true });
      if (r.getResponseCode() >= 300) { if (ofs) break; return { ok: false, hata: smsHata_(r) }; }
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
  function smsGonder_(yetki, m) {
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
      if (kod === 401 || kod === 403) throw new Error(smsHata_(r));
      sonuc.push({ ok: kod >= 200 && kod < 300, kod: kod });
    });
    return { ok: true, sonuc: sonuc };
  }

  const ISLEMLER = ['smsGecit', 'hkBen', 'hfTakvim', 'ayTakvim', 'telDurum', 'telEkle', 'yerDurum', 'yerTeklif', 'yerAl', 'yerlerim', 'yerBirak', 'ortakListe', 'ortakAl', 'ortakBirak', 'ortakYeniden', 'ortakSay', 'ortakYonet', 'okuAyar', 'okuAyarYonet', 'okuAyarYaz', 'okuAyarYenilik', 'talepListe', 'talepIsle', 'talepGiris', 'talepOturum', 'talepAksaklik', 'talepHata', 'talepKullanim', 'talepPushAnahtar', 'talepPushKayit', 'talepPushSil', 'talepPushSon', 'talepPushDene', 'talepClaude', 'talepKendiSes', 'talepManaSes', 'talepZil', 'talepGithubKur', 'talepOnay', 'talepClaudeKur', 'maliyeFiyat', 'okuOner', 'okumaIsaret', 'duyuruListe', 'duyuruGonder', 'duyuruAnahtar', 'duyuruKayit', 'duyuruSil', 'duyuruPush', 'duyuruGor', 'duyuruGiden', 'duyuruYaz', 'duyuruSesBas', 'duyuruSesParca', 'duyuruSesBit', 'duyuruSesAl', 'duyuruSesSil', 'duyuruYazisma', 'duyuruYazGor', 'duyuruYazSil', 'duyuruIsaretHak', 'duyuruGeriAl', 'duyuruHal', 'duyuruKisiler', 'gencMi', 'gencOlcum', 'gencListe', 'gencYaz', 'gencVekil', 'aileKod', 'aileDurum', 'aileBagla', 'aileOku', 'aileGonder', 'aileSil', 'aileKapat', 'aileYer', 'aileIsaret', 'sinifDavet', 'sinifListe', 'sinifYonetSil', 'sinifKur', 'sinifBak', 'sinifKatil', 'sinifTalebe', 'sinifAyril', 'sinifGonderi', 'sinifGonderiSil', 'sinifSesBas', 'sinifSesParca', 'sinifSesBit', 'sinifSesAl', 'sinifHoca', 'sinifKapat', 'sinifLink', 'sinifKabul', 'sinifCikar', 'sinifOdev', 'sinifOdevSil', 'sinifKarne', 'sinifDersler', 'sinifEkle', 'sinifAd', 'sinifYer', 'sinifDuzen', 'sinifTatil', 'sinifIsaret', 'sinifHedef', 'sinifTakdir', 'sinifDegerlendir', 'yedekYaz', 'yedekOku', 'yedekSil', 'sahsiYaz', 'sahsiSil', 'sahsiListe', 'anaIsaret', 'hatimBilgi', 'acikYer', 'sorBilgi', 'sorCikar', 'sorEkle', 'yrdHepsi', 'yrdYer', 'yrdEkle', 'yrdCikar', 'yrdTasi', 'yrdDegis', 'isimler', 'kisiTel', 'davet'];
  /* Tek seferlik düzeltme (2026-12-19, kullanıcı istedi): Üç Aylar'da kişi adı yazılmamış 10. cüz s. 181 kaydı silinir
     (o sayfa Yusuf Canbay'ın s. 181–191 yerinde zaten var). Yalnız o kimlikli kayıt kişisizse silinir; bir kez çalışır. */
  function tekSeferlik_(ic) {
    /* Düzeltme (2026-12-20, kullanıcı istedi): Ahmet Dedeoluk'un kaydettiği Mesud Güven, 10. Hatim ayarı devreye girmeden
       9. Hatim'e yazılmıştı; aynı satırla (aynı cüz) 10. Hatim'e taşınır, okuma dizini de güncellenir */
    try {
      const P = PropertiesService.getScriptProperties();
      if (!P.getProperty('tek_2026_12_20_mesud10')) {
        ic.kilitle_(() => { const t = ic.storeOku_('kuran'); if (!t) return; const d = JSON.parse(t), AD = 'Mesud Güven', r = 22;
          const c9 = hedefKol_(d, 9), c10 = hedefKol_(d, 10); if (!c9 || c9.yeni || !c10 || c10.yeni) return;
          if (String(d.hatimler[c9.c][r]).trim() !== AD || !bos(d.hatimler[c10.c][r])) return;
          const dz = dizinOku_(ic);
          d.hatimler[c10.c][r] = AD; d.hatimler[c9.c][r] = 'Boş';
          d.gecmis = [{ t: new Date().toISOString(), m: 'Taşındı: ' + AD + ' 9. Hatim → 10. Hatim, ' + (r + 1) + '. satır (Ahmet Dedeoluk kaydı)' }].concat(d.gecmis || []).slice(0, 300);
          ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
          try { const q = kuranQ_(dz, d, r, AD); dizinGuncelle_(ic, 'kuran', AD, e => { const eski = e.L.filter(x => x.ek === '9. Hatim')[0]; e.L = e.L.filter(x => x.ek !== '9. Hatim').concat([{ ek: '10. Hatim', q: q || (eski && eski.q) || '' }]).filter(x => x.q); }); } catch (e) {}
        });
        P.setProperty('tek_2026_12_20_mesud10', '1');
      }
    } catch (e) {}
    /* Haftalık Kur'an Hatmi (2026-12-20, kullanıcı istedi): Kur'an panosuna "Haftalık Kur'an Hatmi" sütunu bir kez eklenir; takvimleri hazırlanmaya başlar */
    try {
      const P = PropertiesService.getScriptProperties();
      if (!P.getProperty('tek_2026_12_20_hf')) {
        ic.kilitle_(() => { const t = ic.storeOku_('kuran'); if (!t) return; const d = JSON.parse(t); if (hfKol(d) >= 0) return;
          hfKolonu_(d); d.gecmis = [{ t: new Date().toISOString(), m: 'Yeni hatim eklendi: ' + HF_AD + ' (Ramazan dahil her Cuma bir sonraki cüz)' }].concat(d.gecmis || []).slice(0, 300);
          ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran'); });
        P.setProperty('tek_2026_12_20_hf', '1');
      }
      if (!P.getProperty('hf_tk_tetik')) hfTkTetik_('hizli');
    } catch (e) {}
    /* 30 Gün Hatmi (2026-12-20, kullanıcı istedi): Kur'an panosuna "30 Gün Hatmi" sütunu bir kez eklenir; takvimleri hazırlanmaya başlar */
    try {
      const P = PropertiesService.getScriptProperties();
      if (!P.getProperty('tek_2026_12_20_ay')) {
        ic.kilitle_(() => { const t = ic.storeOku_('kuran'); if (!t) return; const d = JSON.parse(t); if (ayKol(d) >= 0) return;
          ayKolonu_(d); d.gecmis = [{ t: new Date().toISOString(), m: 'Yeni hatim eklendi: ' + AY_AD + ' (her ayın 1\'inde bir sonraki cüz)' }].concat(d.gecmis || []).slice(0, 300);
          ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran'); });
        P.setProperty('tek_2026_12_20_ay', '1');
      }
      if (!P.getProperty('ay_tk_tetik')) ayTkTetik_('hizli');
    } catch (e) {}
    /* Ad değişikliği (2026-12-20, kullanıcı istedi): "30 Gün Hatmi" → "Aylık Kur'an Hatmi" — panodaki sütun adı, 30 takvimin adı
       ve takvimlerdeki etkinlik başlıkları bir kez yenilenir (takvimler aynı kalır, abonelikler bozulmaz) */
    try {
      const P = PropertiesService.getScriptProperties();
      if (!P.getProperty('tek_2026_12_20_aylik')) {
        ic.kilitle_(() => { const t = ic.storeOku_('kuran'); if (!t) return; const d = JSON.parse(t); let ch = false;
          (d.basliklar || []).forEach((b, i) => { if (/^\s*30\s*g[üu]n\b/i.test(b || '')) { d.basliklar[i] = AY_AD; ch = true; } });
          if (!ch) return;
          d.gecmis = [{ t: new Date().toISOString(), m: 'Hatim adı değişti: 30 Gün Hatmi → ' + AY_AD }].concat(d.gecmis || []).slice(0, 300);
          ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran'); });
        ayTkIds_().forEach((id, i) => { if (id) try { CalendarApp.getCalendarById(id).setName(AYTK.AD + ' ' + (i + 1)); } catch (e) {} });
        P.deleteProperty('ay2_tk_son'); P.deleteProperty('ay_tk_tetik'); ayTkTetik_('hizli');
        P.setProperty('tek_2026_12_20_aylik', '1');
      }
    } catch (e) {}
    try {
      const P = PropertiesService.getScriptProperties(); if (P.getProperty('tek_2026_12_19_kisisiz')) return;
      ic.kilitle_(() => {
        const S = ic.storeOku_('ucaylar'), id = 'kmx7uwd2llo0pg', r = S && S.docs['verilen/' + id];
        if (r && !String(r.kisi || '').trim() && r.tur === 'sayfa' && r.cuz === 10) {
          delete S.docs['verilen/' + id];
          S.docs['gecmis/' + yeniId()] = { t: new Date().toISOString(), kaynak: 'duzeltme', baslik: 'Kişisi yazılmamış kayıt silindi: 10. cüz, s. 181', ekle: [], sil: [Object.assign({}, r)] };
          ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar');
        }
      });
      P.setProperty('tek_2026_12_19_kisisiz', '1');
    } catch (e) {}
  }
  /* ===================== Yönetici: bir hatmin bilgileri (okuma uygulamasında yalnız yönetici cihazı) =====================
     Doluluk özeti, yerler ve kişiler (telefonuyla), her kişinin son "Okudum" zamanı. Şifre panolarınkiyle aynı. */
  // ===================== Grup sorumlusu (ör. Ahmet Dedeoluk → 10. Hatim) =====================
  /* Sorumlunun okuma uygulamasında kendi grup hatmi için: kişileri görme, çıkarma, ekleme. Yetki: kendisine gönderilen
     linkteki anahtar (sunucuda yalnız SHA-256 özeti durur). Yalnız kendi hatminin sütununa dokunabilir. */
  function sorumlu_(b) {
    const k = String(b.sk || ''); if (k.length < 8) return null;
    const hx = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, k, Utilities.Charset.UTF_8).map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
    return HEDEF.filter(h => h.anahtar && h.anahtar === hx)[0] || null;
  }
  const okumaKayit_ = () => { try { const f = dosya_('dosya_okukayit_h', 'okuma-kayit.json'); return f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {} : {}; } catch (e) { return {}; } };
  /* "Okudum" işaretinin ait olduğu dönemin ilk günü (id: k<gün>.<cüz>, c<gün>.<bölüm>, u<gün>, hk…_<gün>) */
  const isaretBas_ = (id, e) => { const m = /^(?:[kcu]|hk.*_)(\d+)/.exec(String(id || '')); return m ? Math.min(+m[1], e) : e; };
  /* → son(ad): son "Okudum"un basıldığı an; son.bu(ad): bugünü içine alan döneme ait işaret (günü gelmeden basılmış da olabilir), yoksa 0.
     Kur'an hatimleri kayıtta ayrılmaz: ay sonunda biten dönem aylık, öbürleri haftalık / dönerli sayılır (Perşembe'ye denk gelen ay sonu ikisine de) */
  function sonOkumalar_(pano, kayit) {
    const aile = p => /^kuran/.test(p) ? 'kuran' : p, SON = {}, BU = {}, bugun = hfU(bugunStr_()) / GUN;
    const uyar = (s, e) => { if (aile(pano) !== 'kuran') return true; const ay = new Date((e + 1) * GUN).getUTCDate() === 1; return pano === 'kuran30' ? ay : !ay || e === s || (e % 7 === 0 && e - s <= 6); };
    try {
      const O = kayit || okumaKayit_();
      Object.keys(O).forEach(k => { const x = O[k]; if (!x || !x.ad || aile(String(x.pano || '')) !== aile(pano)) return; const n = hsLow(x.ad); if (!(SON[n] >= x.t)) SON[n] = +x.t || 0;
        const e = +x.e || 0, s = isaretBas_(k.split('|')[2], e); if (s <= bugun && e >= bugun && uyar(s, e) && !(BU[n] >= x.t)) BU[n] = +x.t || 1; });
    } catch (e) {}
    const bak = M => ad => { const p = hsParca(ad); return M[hsLow(okuyucu(ad))] || M[hsLow(p.tam)] || 0; }, son = bak(SON); son.bu = bak(BU); return son;
  }
  function sorumluIslem_(ic, b) {
    const h = sorumlu_(b); if (!h) return { error: 'auth' };
    const baslik = h.sorumlu;   /* sütun artık sorumlunun adıyla anılıyor (eskiden "N. Hatim") */
    const kol = d => { for (let c = 0; c < d.hatimler.length; c++) if (grupNo_(d, c) === h.hatim) return c; return -1; };
    if (b.op === 'sorBilgi') {
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t), c = kol(d), T = d.telefonlar || {}, son = sonOkumalar_('kuran'), z = kuranSatirCz_(ic, d);
      const telBul = ad => { if (T[ad]) return T[ad]; const p = hsParca(ad); return T[p.tam] || (p.ic && hsIsimMi(p.ic) ? T[p.dis] || '' : ''); };
      const yerler = [];
      for (let r = 0; r < 30; r++) { const v = c >= 0 ? String(d.hatimler[c][r] == null ? '' : d.hatimler[c][r]).trim() : '';
        yerler.push(bos(v) ? { r: r, cz: z[r] } : { r: r, cz: z[r], ad: v, tel: telBul(v), son: son(v) }); }
      return { ok: true, baslik: baslik, sorumlu: h.sorumlu, bugun: bugunStr_(), yerler: yerler };
    }
    const r = Math.floor(+b.r); if (!isInt(r, 0, 29)) return { error: 'Geçersiz yer' };
    if (b.op === 'sorCikar') {
      const sonuc = ic.kilitle_(() => {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t), c = kol(d); if (c < 0) return { error: baslik + ' bulunamadı' };
        const v = String(d.hatimler[c][r] || '').trim(); if (bos(v) || v !== String(b.ad || '').trim()) return { degisti: true };
        const once = d.hatimler.map(x => x.slice()), basOnce = d.hatimler.map((_, i) => kolAd(d, i));
        d.hatimler[c][r] = 'Boş';
        const m = h.sorumlu + ' çıkardı: ' + v + ' → ' + baslik + ', ' + (r + 1) + '. cüz boşaldı';
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        d.geri = [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: new Date().toISOString(), m: m.slice(0, 160), cells: [[c, r, once[c][r]]], cols: once.length, basliklar: basOnce }].concat(d.geri || []).slice(0, 30);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try { dizinDuzenle_(ic, 'kuran', M => parcalar(v).forEach(p => { const e = M[hsLow(hsTemiz(p))]; if (e && Array.isArray(e.L)) e.L = e.L.filter(x => x.ek !== baslik && String(x.ek).indexOf(baslik + ' (') !== 0); })); } catch (e) {}
        return { ok: true, ad: v };
      });
      if (sonuc && sonuc.ok) bildir_('📖 ' + baslik + ': ' + h.sorumlu + ' bir kişiyi çıkardı – ' + sonuc.ad, h.sorumlu + ', okuma uygulamasından ' + sonuc.ad + ' adlı kişiyi ' + baslik + "'den çıkardı (" + (r + 1) + '. cüz).', { tur: 'birak', pano: 'kuran', isim: sonuc.ad, yer: baslik + ', ' + (r + 1) + '. cüz' });
      return sonuc;
    }
    if (b.op === 'sorEkle') {
      let k; try { const g = { sk: b.sk, kim: { ad: b.ad, tel: b.tel || '', hesap: b.tel ? '' : h.sorumlu } }; k = kayitliKisi_(ic, g) || kisi_(g); } catch (e) { return { error: e.message }; }
      const sonuc = ic.kilitle_(() => {
        const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
        const d = JSON.parse(t); let c = kol(d), yeni = false;
        if (c < 0) { c = d.hatimler.length; yeni = true; }   /* sütun hiç yoksa sorumlunun adıyla doğrudan açılır */
        if (!yeni && !bos(d.hatimler[c][r])) return { dolu: true };
        const dz = dizinOku_(ic);
        if (yeni) { d.hatimler.push(Array(30).fill('Boş')); d.basliklar = d.hatimler.map((_, i) => kolAd(d, i)); d.basliklar[c] = baslik; }
        d.hatimler[c][r] = k.ad;
        if (k.tel) { d.telefonlar = d.telefonlar || {}; if (!d.telefonlar[k.ad]) d.telefonlar[k.ad] = k.tel; }
        const m = h.sorumlu + ' ekledi: ' + k.ad + ' → ' + baslik + ', ' + (r + 1) + '. cüz';
        d.gecmis = [{ t: new Date().toISOString(), m: m }].concat(d.gecmis || []).slice(0, 300);
        ic.storeYaz_('kuran', JSON.stringify(d, null, 1)); ic.revArttir_('kuran');
        try { const q = kuranQ_(dz, d, r, k.ad); if (q) dizinGuncelle_(ic, 'kuran', k.ad, e => { yerEkle_(e, baslik, q); if (k.t) e.t = k.t; }); } catch (e) {}
        return { ok: true, ad: k.ad, tel: k.tel };
      });
      if (sonuc && sonuc.ok) bildir_('📖 ' + baslik + ': ' + h.sorumlu + ' kişi ekledi – ' + sonuc.ad, h.sorumlu + ', okuma uygulamasından ' + sonuc.ad + (sonuc.tel ? ' (' + sonuc.tel + ')' : '') + ' adlı kişiyi ' + baslik + "'e ekledi (" + (r + 1) + '. cüz).', { tur: 'kayit', pano: 'kuran', isim: sonuc.ad, yer: baslik + ', ' + (r + 1) + '. cüz' });
      return sonuc;
    }
    return { error: 'Geçersiz istek' };
  }
  /* Her tekSeferlik çağrısında (yaklaşık 10 dakikada bir): panolardaki her yer okuma uygulamasının listesinde
     (okuma dizini) var mı? Eksik olan, komşu bir kayıttan ("q") otomatik onarılır (pano açılması beklenmez).
     Onarılamayan (ör. o sıradaki hiçbir kayıt dizinde yoksa) olursa günde bir kez yöneticiye bildirilir. */
  function eksikYerler_(ic) {
    const dz = dizinOku_(ic), out = [], M = p => (dz[p] && dz[p].m) || {}, L = (p, v) => { const e = M(p)[hsLow(hsTemiz(v))]; return e && Array.isArray(e.L) ? e.L : []; };
    if (!Object.keys(dz).length) return out;
    const t = ic.storeOku_('kuran');
    if (t && dz.kuran) { const d = JSON.parse(t), z = kuranSatirCz_(ic, d);
      d.hatimler.forEach((col, c) => col.forEach((v, r) => { if (bos(v)) return;
        const n = ayMi(d, c) ? ayCuz_(r) : hfMi(d, c) ? hfCuz_(r) : z[r], ram = String(v).indexOf('#') >= 0;
        parcalar(v).forEach(p => { if (p.charAt(0) === '(') return; const ad = kolAd(d, c);
          if (L('kuran', p).some(x => (x.ek === ad || String(x.ek).indexOf(ad + ' (') === 0) && (ram || yerNo_(x.q) === n))) return;
          let tamam = false;
          try { const q = kuranQ_(dz, d, r, p); if (q) { dizinGuncelle_(ic, 'kuran', p, e => { yerEkle_(e, ad, q); }); tamam = true; } } catch (e) {}
          if (!tamam) out.push("Kur'an · " + p + ' · ' + ad + ', ' + n + '. cüz'); }); })); }
    const C = ic.storeOku_('cevsen'), A = C && C.docs['liste/aktif'];
    if (A && dz.cevsen) (A.satirlar || []).forEach((R, s) => { const q0 = cevsenQ_(dz, A, s), n = yerNo_(q0);
      (R.isimler || []).forEach((v, g) => { v = String(v || '').trim(); if (!v || L('cevsen', v).some(x => yerNo_(x.q) === n)) return;
        const grup = (A.gruplar || [])[g] || (g + 1) + '. Grup'; let tamam = false;
        try { if (q0) { dizinGuncelle_(ic, 'cevsen', v, e => { yerEkle_(e, e.L.some(x => yerNo_(x.q) !== yerNo_(q0)) ? grup : '', q0); }); tamam = true; } } catch (e) {}
        if (!tamam) out.push('Cevşen · ' + v + ' · ' + grup + ', ' + (s + 1) + '. sıra'); }); });
    const U = ic.storeOku_('ucaylar');
    if (U && dz.ucaylar) { const hv = hsLow(ucHavuz(U)), S = {};
      ucKayitlar(U).filter(r => String(r.kisi || '').trim() && (!hv || hsLow(r.kisi) !== hv || r.kendi === true)).forEach(r => { const k = hsLow(hsTemiz(r.kisi)); (S[k] = S[k] || []).push(r); });
      Object.keys(S).forEach(k => { const v = S[k][0].kisi, q = L('ucaylar', v).map(x => (/(?:^|&)p=([^&]*)/.exec(x.q) || [])[1] || '').join(',').split(',').filter(Boolean);
        const bas = q.map(x => (x.split('_')[2] || '').split('.').map(Number)).map(x => gi(x[0], x[1])), son = q.map(x => (x.split('_')[3] || '').split('.').map(Number)).map(x => gi(x[0], x[1]));
        const eksik = S[k].some(r => { const a = recSpan(r), iv = merge(bas.map((b, i) => [b, son[i]]).filter(x => x[0] <= x[1])); return !kapsar(iv, a[0], a[1]); });
        if (!eksik) return;
        let tamam = false;
        try { const qq = ucOkumaQ(v, S[k]); if (qq) { dizinGuncelle_(ic, 'ucaylar', v, e => { e.L = [{ ek: '', q: qq }]; }); tamam = true; } } catch (e) {}
        if (!tamam) S[k].forEach(r => { const a = recSpan(r), iv = merge(bas.map((b, i) => [b, son[i]]).filter(x => x[0] <= x[1])); if (!kapsar(iv, a[0], a[1])) out.push('Üç Aylar · ' + r.kisi + ' · ' + etiket(r)); }); }); }
    return out;
  }
  /* Açık "yer görünmüyor" bildirimlerini halledildi yapar (kisi bildirimlerine dokunmaz); kapanan sayısını döner */
  function eksikKapat_(not) {
    const acik = t => !t.bitti && t.tur === 'aksaklik' && !t.isim && t.yer === 'Okuma listesi';
    if (!talepOku_().some(acik)) return 0;
    return IC.kilitle_(() => {
      const L = talepOku_(true), A = L.filter(acik); if (!A.length) return 0;
      A.forEach(t => { t.bitti = true; t.gor = true; t.metin = '✅ ' + not + ' (' + Utilities.formatDate(new Date(), 'Europe/Istanbul', 'dd.MM.yyyy HH:mm') + ')\n\n' + (t.metin || ''); });
      talepKaydet_(L); return A.length;
    });
  }
  /* Üç panonun kaydı ve okuma dizini gerçekten okunabildi mi (okunamayınca eksik listesi de boş görünür, düzeldi sayılmasın) */
  function denetimTam_(ic) { const dz = dizinOku_(ic); return ['kuran', 'cevsen', 'ucaylar'].every(p => dz[p] && dz[p].m && ic.storeOku_(p)); }
  function denetim_(ic) {
    const E = eksikYerler_(ic);   /* onarım her çağrıda (≈10 dakikada bir) dener; bildirim günde bir kez */
    if (!E.length && denetimTam_(ic) && eksikKapat_('Düzeldi: bütün yerler okuma uygulamasında görünüyor')) props_().setProperty('denetim_son', '');   /* aynı eksik yine çıkarsa yeniden bildirilsin */
    const P = props_(), g = bugunStr_(); if (P.getProperty('denetim_gun') === g || +Utilities.formatDate(new Date(), 'Europe/Istanbul', 'HH') < 7) return;
    P.setProperty('denetim_gun', g);
    const im = String(E.length ? hx_(E.join('|')) : ''); if (im === (P.getProperty('denetim_son') || '')) return;   /* aynı eksikler yeniden bildirilmez */
    P.setProperty('denetim_son', im); if (!E.length) return;
    eksikKapat_('Güncel liste yeni bildirimde');   /* eskisi açık kalıp birikmesin */
    bildir_('⚠️ ' + E.length + ' yer okuma uygulamasında görünmüyor', 'Panoda kayıtlı, okuma uygulamasında eksik yerler (otomatik onarım denendi, düzelmedi):\n' + E.slice(0, 20).join('\n') + (E.length > 20 ? '\n… ve ' + (E.length - 20) + ' yer daha' : ''), { tur: 'aksaklik', isim: '', yer: 'Okuma listesi' });
  }
  const hx_ = s => Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8).slice(0, 8).map(x => ('0' + (x & 255).toString(16)).slice(-2)).join('');
  /* y (yetkili yardımcı, yrdHepsi_): grup hatimleri hariç; her yerin panodaki konumu (k) ve bugünkü cüzü/bölümü (cz, bl) de verilir */
  function hatimBilgi_(ic, b, y) {
    if (!y && !sifreDogru_(b.k)) return { error: 'auth' };
    const pano = String(b.pano || ''); if (!PANO_AD[pano]) return { error: 'Geçersiz hatim' };
    const aile = p => /^kuran/.test(p) ? 'kuran' : p;
    const son = sonOkumalar_(pano);   /* son Okudum: okuyucu adına göre */
    /* b.sy: yerin sayfa sayısı için bugün okunan cüz / bölüm (cz), yarım cüz (yr) ve Üç Aylar yerinin boyu (sy) da gider (oku/yonetici.js yerSay) */
    const ekle = (G, o, k, s) => { if (y) Object.assign(o, k); else if (b.sy && o.ad) Object.assign(o, { cz: k.cz }, s); G.yerler.push(o); };
    const telBul = (T, ad) => { T = T || {}; if (T[ad]) return T[ad]; const p = hsParca(ad); return T[p.tam] || (p.ic && hsIsimMi(p.ic) ? T[p.dis] || '' : ''); };
    const out = { ad: PANO_AD[pano], gruplar: [] };
    if (aile(pano) === 'kuran') {
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t), T = d.telefonlar || {}, z = (y || b.sy) && pano === 'kuran' ? kuranSatirCz_(ic, d) : null;
      d.hatimler.forEach((col, c) => {
        const tur = ayMi(d, c) ? 'kuran30' : hfMi(d, c) ? 'kuranhf' : 'kuran'; if (tur !== pano || (y && grupMi(d, c))) return;
        const G = { baslik: kolAd(d, c), dolu: 0, toplam: 30, yerler: [] };
        for (let r = 0; r < 30; r++) {
          const v = String(col[r] == null ? '' : col[r]).trim(), yer = (r + 1) + '. cüz' + (tur === 'kuran30' && ayCuz_(r) !== r + 1 ? ' (bu ay ' + ayCuz_(r) + ')' : tur === 'kuranhf' && hfCuz_(r) !== r + 1 ? ' (bu hafta ' + hfCuz_(r) + ')' : '');
          const K = { k: { c: c, r: r }, cz: tur === 'kuran30' ? ayCuz_(r) : tur === 'kuranhf' ? hfCuz_(r) : z ? z[r] : r + 1 };
          if (bos(v)) { ekle(G, { yer: yer, ad: '' }, K); continue; }
          const ps = parcalar(v).filter(p => p.charAt(0) !== '(');   /* "Ali / Veli": her kişinin kendi bilgisi (okuma uygulamasındaki Bugün sayfası) */
          G.dolu++; ekle(G, { yer: yer, ad: v, tel: telBul(T, v), son: son(v), bu: son.bu(v), p: ps.length && ps[0] !== v ? ps.map(p => ({ ad: p, tel: telBul(T, p), son: son(p), bu: son.bu(p) })) : undefined }, Object.assign(K, { yb: bosYari_(v) || undefined }), { yr: yariParca_(v) ? 1 : undefined });
        }
        out.gruplar.push(G);
      });
    } else if (pano === 'ucaylar') {
      const S = ic.storeOku_('ucaylar'); if (!S) return { error: 'Üç Aylar panosu bulunamadı' };
      const T = ((S.docs['rehber/telefonlar'] || {}).liste) || {}, hv = hsLow(ucHavuz(S)), dl = ucDolu(S);
      const bc = ucBosCuzler(dl), kc = J.filter(j => kesisir(dl, j.a, j.b) && !kapsar(dl, j.a, j.b)).map(j => j.n);
      out.ozet = { bosCuz: bc, kismiCuz: kc, tamCuz: 30 - bc.length - kc.length };
      if (!y) out.acik = ucAcikOzet_(S, b.kim);
      const G = { baslik: '', yerler: [] };
      ucKayitlar(S).filter(r => String(r.kisi || '').trim() && (!hv || hsLow(r.kisi) !== hv || r.kendi === true))
        .sort((x, y) => recSpan(x)[0] - recSpan(y)[0])
        .forEach(r => ekle(G, { yer: etiket(r), ad: r.kisi, tel: telBul(T, r.kisi), son: son(r.kisi), bu: son.bu(r.kisi) }, { k: { id: r.id } }, b.sy ? { sy: r.tur === 'cuz' ? J[r.cuz - 1].pages : Math.round(sayfaBoyu(recSpan(r)[0], recSpan(r)[1]) * 10) / 10 } : null));
      out.gruplar.push(G);
    } else if (pano === 'hizbk') {
      const H = hkOku_();
      H.isim.forEach((G, g) => {
        const X = { baslik: hkGrup(H, g), dolu: 0, toplam: HK_N, yerler: [] };
        for (let s = 0; s < HK_N; s++) { const v = String((G || [])[s] || '').trim(), yer = (s + 1) + '. sıra' + (hkBolum_(s) ? ' (bugün ' + hkBolum_(s) + '. bölüm)' : '');
          const K = { k: { g: g, s: s }, cz: hkBolum_(s) || s + 1 }; if (bos(v)) ekle(X, { yer: yer, ad: '' }, K); else { X.dolu++; ekle(X, { yer: yer, ad: v, tel: telBul(H.tel, v), son: son(v), bu: son.bu(v) }, K); } }
        out.gruplar.push(X);
      });
    } else {
      const S = ic.storeOku_('cevsen'), L = S && S.docs['liste/aktif']; if (!L) return { error: 'Cevşen panosu bulunamadı' };
      const T = ((S.docs['rehber/telefonlar'] || {}).liste) || {}, R = L.satirlar || [];
      const ng = Math.max((L.gruplar || []).length, ...R.map(x => (x.isimler || []).length), 0);
      for (let g = 0; g < ng; g++) {
        const G = { baslik: (L.gruplar || [])[g] || (g + 1) + '. Grup', dolu: 0, toplam: R.length, yerler: [] };
        R.forEach((x, s) => { const v = String((x.isimler || [])[g] || '').trim(), yer = (s + 1) + '. sıra';
          const K = { k: { g: g, s: s }, bl: y ? (cevEtiket(L, { grup: '', s: s }).split(', bugün: ')[1] || x.bolum || '') : undefined }; if (bos(v)) ekle(G, { yer: yer, ad: '' }, K); else { G.dolu++; ekle(G, { yer: yer, ad: v, tel: telBul(T, v), son: son(v), bu: son.bu(v) }, K, b.sy ? { cz: cevSira_(L, s) || undefined } : null); } });
        out.gruplar.push(G);
      }
    }
    out.bugun = bugunStr_();
    return out;
  }
  // ===================== Yetkili yardımcı: hatimleri kendi okuma uygulamasından yönetir =====================
  /* Yetki: kendisine gönderilen linkteki anahtar (…/oku/?yrd=ANAHTAR; burada yalnız SHA-256 özeti durur). Yetkiyi kaldırmak: satırı silmek.
     Yapabildikleri: kişileri ve yerleri görme, boş yere kişi ekleme, isim/telefon düzeltme, başka boş yere taşıma, çıkarma, cüz listesi.
     Grup hatimleri (10. Hatim) ona gösterilmez ve değiştirilemez. Her işlem panonun Geçmiş'ine adıyla yazılır, yöneticiye bildirim gider. */
  const YARDIMCI = [{ ad: 'Hüseyin Çınar', anahtar: '1d031bf40012530b2c46add160d13bcf1223d08a593208c4076b17fa052b4980' }];
  const yrdYerNo_ = b => ({ pano: b.pano, c: b.c, r: b.r, g: b.g, s: b.s, id: b.id });
  function yrdIslem_(ic, b) {
    const hx = String(b.yk || '').length < 16 ? '' : ozetHex(String(b.yk)), Y = hx && YARDIMCI.filter(y => y.anahtar === hx)[0];
    if (!Y) return { error: 'auth' };
    YRD = Y.ad;
    try {
      if (b.op === 'yrdHepsi') return yrdHepsi_(ic);
      if (b.op === 'yrdDegis') return yrdDegis_(ic, b);
      if (!PANO_AD[b.pano]) return { error: 'Geçersiz hatim' };
      if (b.op === 'yrdYer') return yrdYer_(ic, b);
      if (b.op === 'yrdEkle') return yrdEkle_(ic, b);
      if (b.op === 'yrdCikar') return ic.kilitle_(() => { const v = yrdHucre_(ic, b); return v.error || v.degisti ? v : birak_(ic, Object.assign(yrdYerNo_(b), { kim: { ad: okuyucu(b.ad), a: araci(b.ad) } })); });
      if (b.op === 'yrdTasi') return yrdTasi_(ic, b);
      return { error: 'Geçersiz istek' };
    } finally { YRD = ''; SESSIZ = false; }
  }
  /* Bütün hatimler tek cevapta (her pano dosyası bir kez okunur) */
  function yrdHepsi_(ic) {
    const O = {}, ic2 = Object.assign({}, ic, { storeOku_: p => p in O ? O[p] : (O[p] = ic.storeOku_(p)) }), y = { kayit: okumaKayit_() }, out = {};
    Object.keys(PANO_AD).forEach(p => { try { out[p] = hatimBilgi_(ic2, { pano: p }, y); } catch (e) { out[p] = { error: String(e && e.message || e) }; } });
    /* boş yer kalmadıysa eklenecek kişi için açılacak yeni hatim / grup */
    try { const d = JSON.parse(ic2.storeOku_('kuran')), i = kuranIlk(d); if (i.yeni && !out.kuran.error) { const z = kuranSatirCz_(ic, d); out.kuran.yeni = { baslik: i.baslik, dolu: 0, toplam: 30, yerler: z.map((n, r) => ({ yer: (r + 1) + '. cüz', ad: '', k: { c: i.c, r: r }, cz: n })) }; } } catch (e) {}
    try { const i = hkIlk(hkOku_()); if (i.yeni && !out.hizbk.error) out.hizbk.yeni = { baslik: i.grup, dolu: 0, toplam: HK_N, yerler: Array.from({ length: HK_N }, (_, s) => ({ yer: (s + 1) + '. sıra', ad: '', k: { g: i.g, s: s }, cz: hkBolum_(s) || s + 1 })) }; } catch (e) {}
    return { ok: true, ben: YRD, bugun: bugunStr_(), hatim: out, adlar: isimListe_(ic2) };
  }
  /* Ekranda görülen yer hâlâ aynı kişide mi, dokunulabilir mi? → { v: hücre } | { degisti } | { error } */
  function yrdHucre_(ic, b) {
    const ad = hsLow(b.ad); if (!ad) return { error: 'İsim bulunamadı' };
    let v = '';
    if (/^kuran/.test(b.pano)) {
      const t = ic.storeOku_('kuran'); if (!t) return { error: 'Kur\'an panosu bulunamadı' };
      const d = JSON.parse(t), c = Math.floor(+b.c), r = Math.floor(+b.r); if (!d.hatimler[c] || !isInt(r, 0, 29)) return { error: 'Geçersiz yer' };
      if (grupMi(d, c)) return { error: 'Bu hatim için yetkiniz yok.' };
      v = d.hatimler[c][r];
    } else if (b.pano === 'hizbk') v = (hkOku_().isim[Math.floor(+b.g)] || [])[Math.floor(+b.s)];
    else if (b.pano === 'cevsen') { const S = ic.storeOku_('cevsen'), L = S && S.docs['liste/aktif']; v = L && (((L.satirlar || [])[Math.floor(+b.s)] || {}).isimler || [])[Math.floor(+b.g)]; }
    else { const S = ic.storeOku_('ucaylar'), r = S && S.docs['verilen/' + b.id]; v = r && r.kisi; }
    v = String(v || '').trim();
    return !bos(v) && (hsLow(v) === ad || parcalar(v).some(p => hsLow(p) === ad)) ? { v: v } : { degisti: true };
  }
  /* Panolardaki bütün isimler ve telefon rehberleri */
  function yrdRehber_(ic) {
    const t = ic.storeOku_('kuran'), d = t ? JSON.parse(t) : null, U = ic.storeOku_('ucaylar'), C = ic.storeOku_('cevsen'), H = hkOku_(), N = {}, TL = [];
    const n = v => { v = String(v || '').trim(); if (v && !bos(v) && v.charAt(0) !== '(') { const x = hsTemiz(v); if (!N[hsLow(x)]) N[hsLow(x)] = x; } };
    if (d) { d.hatimler.forEach(col => col.forEach(v => { if (!bos(v)) parcalar(v).forEach(n); })); TL.push(d.telefonlar = d.telefonlar || {}); }
    if (U) { ucKayitlar(U).forEach(r => n(r.kisi)); }
    if (C) { ((C.docs['liste/aktif'] || {}).satirlar || []).forEach(R => (R.isimler || []).forEach(n)); }
    [U, C].forEach(S => { if (S) { const X = S.docs['rehber/telefonlar'] = S.docs['rehber/telefonlar'] || { liste: {} }; TL.push(X.liste = X.liste || {}); } });
    H.isim.forEach(G => (G || []).forEach(n)); TL.push(H.tel);
    const tel = ad => { const k = hsLow(hsTemiz(ad)); for (const T of TL) for (const x of Object.keys(T)) if (hsLow(hsTemiz(x)) === k && telHane(T[x]).length === 10) return telHane(T[x]); return ''; };
    return { d: d, U: U, C: C, H: H, N: N, TL: TL, tel: tel };
  }
  /* İsim yazarken öneri: bütün panolardaki bütün isimler (10. Hatim dahil; yalnız isim) */
  const isimListe_ = ic => { const N = yrdRehber_(ic).N; return Object.keys(N).map(k => N[k]).sort((a, b) => a.localeCompare(b, 'tr')); };
  const yetkili_ = b => (!!b.k && sifreDogru_(b.k)) || (String(b.yk || '').length >= 16 && YARDIMCI.some(y => y.anahtar === ozetHex(String(b.yk)))) || !!sorumlu_(b);   /* yönetici, yardımcı ya da grup sorumlusu */
  function isimler_(ic, b) { return yetkili_(b) ? { ok: true, liste: isimListe_(ic) } : { error: 'auth' }; }
  /* Bildirimlerdeki 📞 Ara / 💬 Mesaj: kişinin telefonu bütün panoların rehberinden (hatimde yeri olmasa da). Yalnız yönetici şifresiyle.
     Kendi numarası yoksa aracısınınki verilir (kimin: aracının adı) */
  function kisiTel_(ic, b) {
    if (!sifreDogru_(b.k)) return { error: 'auth' };
    const R = yrdRehber_(ic), h = R.tel(b.ad), a = h ? '' : araci(b.ad), h2 = a ? R.tel(a) : '';
    return { ok: true, tel: h || h2, kimin: h2 ? a : '' };
  }
  /* Bugün → "Uygulamaya hiç girmeyen" → Davet et: telefonu ve kendi yerini açan linkin kodu (numara ortaksa kod verilmez, genel link gider). Yalnız yönetici şifresiyle */
  function davet_(ic, b) {
    const x = kisiTel_(ic, b); if (x.error) return x;
    x.t = x.tel && !x.kimin ? yrdKod_(yrdRehber_(ic), b.ad) : ''; return x;
  }
  /* Yönetici ya da yardımcı "Başkası için"de kayıtlı bir ismi telefonsuz yazarsa yer o kişinin kendi adına yazılır ("Hesap (İsim)" diye ikinci kayıt açılmaz) */
  function kayitliKisi_(ic, b) {
    const k = b.kim || {}; if (!k.hesap || k.tel || k.kendi || !yetkili_(b)) return null;
    const R = yrdRehber_(ic), ad = R.N[hsLow(hsTemiz(adTemiz(k.ad)))]; if (!ad) return null;
    const h = R.tel(ad); return { ad: ad, tel: h ? telYaz(h) : '', t: h ? telKod(h) : '' };
  }
  /* Kişisel link kodu: numara yalnız bu kişiye aitse (aracının ya da ailenin ortak numarasıysa kod verilmez, genel link gönderilir) */
  function yrdKod_(R, ad) {
    const h = R.tel(ad), k = hsLow(hsTemiz(ad)); if (!h) return '';
    return R.TL.some(T => Object.keys(T).some(x => telHane(T[x]) === h && hsLow(hsTemiz(x)) !== k && R.N[hsLow(hsTemiz(x))])) ? '' : telKod(h);
  }
  function yrdYer_(ic, b) {
    const h = yrdHucre_(ic, b); if (!h.v) return h;
    const R = yrdRehber_(ic), out = { ok: true, t: yrdKod_(R, b.ad) };
    if (/^kuran/.test(b.pano)) {   /* cüz çizelgesinin programı (okuma linkindeki sorgu) */
      const r = Math.floor(+b.r), P = yariParca_(h.v), yr = P && hsLow(P[0]) !== hsLow(P[1]) ? (hsLow(P[0]) === hsLow(b.ad) ? 1 : 2) : 0;
      let q = b.pano === 'kuran30' ? ayQ_(r, b.ad, yr) : b.pano === 'kuranhf' ? hfQ_(r, b.ad, yr) : kuranQ_(dizinOku_(ic), R.d, r, b.ad);
      if (q && yr && !/(^|&)h=/.test(q)) q += '&h=' + yr;
      out.q = q;
    }
    return out;
  }
  /* İsim: "Ad Soyad" ya da "Aracı (Okuyucu)" */
  function yrdAd_(s) {
    const ad = adTemiz(s).slice(0, 60); if (hsLow(ad).length < 3 || !/[a-zçğıöşüâîû]/i.test(ad)) throw new Error('İsim en az 3 harf olmalı.');
    if (/\/|\s[-–—]\s/.test(ad) || (/[()]/.test(ad) && !/^[^()]+\([^()]+\)$/.test(ad))) throw new Error('İsimde / ve - işareti kullanmayın.');
    return ad.replace(/\(\s*(.)/, (m, x) => '(' + x.toLocaleUpperCase('tr'));
  }
  /* Eklenecek kişi: kayıtlıysa panodaki adı ve telefonuyla; yeni ve telefonsuzsa ekleyenin hesabında "Ekleyen (İsim)" */
  function yrdKisi_(ic, b) {
    const ad = yrdAd_(b.ad), R = yrdRehber_(ic), k = hsLow(hsTemiz(ad)), var_ = R.N[k], eski = R.tel(ad), d = telHane(b.tel);
    if (String(b.tel || '').trim() && (d.length !== 10 || d.charAt(0) !== '5')) throw new Error('Telefon 05 ile başlayan 11 hane olmalı.');
    if (d && eski && d !== eski) throw new Error('Bu isim başka bir telefonla kayıtlı. Aynı kişiyse telefonu boş bırakın; değilse ismi ayırt edecek şekilde yazın.');
    const h = d || eski;
    if (h || var_ || /\(/.test(ad) || k === hsLow(YRD)) return { ad: var_ || ad, tel: h ? telYaz(h) : '', t: h ? telKod(h) : '' };
    return { ad: YRD + ' (' + ad + ')', tel: '', t: '' };
  }
  function yrdEkle_(ic, b) {
    return ic.kilitle_(() => {
      let k; try { k = yrdKisi_(ic, b); } catch (e) { return { error: e.message }; }
      const j = al_(ic, Object.assign(yrdYerNo_(b), { iste: 1, hazirKisi: k, r: b.r }, +b.yarim ? { yarim: +b.yarim } : {}));
      if (j && j.ok) { j.tamAd = k.ad; j.tel = k.tel; delete j.L; j.t = yrdKod_(yrdRehber_(ic), k.ad); }
      return j;
    });
  }
  /* Aynı hatim türünde başka bir boş yere: önce yeni yer yazılır, sonra eskisi boşaltılır (sonraki kişiler kuralla kayar) */
  function yrdTasi_(ic, b) {
    if (b.pano === 'ucaylar') return { error: 'Üç Aylar\'da taşıma yok; çıkarıp yeniden ekleyin.' };
    const son = ic.kilitle_(() => {
      const h = yrdHucre_(ic, b); if (!h.v) return h;
      if (hsLow(h.v) !== hsLow(b.ad)) return { error: 'Paylaşılan cüz taşınamaz; kişiyi çıkarıp yeni yerine ekleyin.' };
      const n = b.yeni || {}, dz = dizinOku_(ic), aile = /^kuran/.test(b.pano) ? 'kuran' : b.pano, e = dz[aile] && dz[aile].m && dz[aile].m[hsLow(hsTemiz(h.v))];
      SESSIZ = true;
      try {
        const j = al_(ic, { pano: b.pano, c: n.c, r: n.r, g: n.g, s: n.s, iste: 1, hazirKisi: { ad: h.v, tel: '', t: (e && e.t) || '' } });
        if (!j || !j.ok) return j;
        const x = birak_(ic, Object.assign(yrdYerNo_(b), { kim: { ad: okuyucu(h.v), a: araci(h.v) } }));
        return x && x.ok ? { ok: true, eski: x.yer, yer: j.yer, ad: h.v } : { error: 'Yeni yer yazıldı ama eski yer boşaltılamadı. Eski yerden elle çıkarın.' };
      } finally { SESSIZ = false; }
    });
    if (son && son.ok) bildir_('🔀 ' + PANO_AD[b.pano] + ': yer değişti – ' + son.ad, 'Hatim: ' + PANO_AD[b.pano] + '\nİsim: ' + son.ad + '\nEski yer: ' + son.eski + '\nYeni yer: ' + son.yer, { tur: 'kayit', pano: b.pano, isim: son.ad, yer: son.eski + ' → ' + son.yer });
    return son;
  }
  /* İsim ve telefon düzeltme: kişinin bütün panolardaki kayıtlarında, rehberde ve okuma dizininde. Hesabındaki kişilerin ("Ad (Üye)") aracı adı da değişir. */
  function yrdDegis_(ic, b) {
    let yeni; try { yeni = yrdAd_(b.yeni); } catch (e) { return { error: e.message }; }
    const eski = hsTemiz(b.ad), o = hsLow(eski), d = telHane(b.tel), adDeg = yeni !== eski;
    if (!o) return { error: 'İsim bulunamadı' };
    if (String(b.tel || '').trim() && (d.length !== 10 || d.charAt(0) !== '5')) return { error: 'Telefon 05 ile başlayan 11 hane olmalı.' };
    const son = ic.kilitle_(() => {
      const R = yrdRehber_(ic); if (!R.N[o]) return { degisti: true };
      const eskiTel = R.tel(eski), telDeg = !!d && d !== eskiTel; if (!adDeg && !telDeg) return { ok: true, ayni: true, ad: eski };
      if (R.U && hsLow(ucHavuz(R.U)) === o) return { error: 'Bu kişinin bilgileri yalnız panodan değiştirilebilir.' };
      const es = v => { const s = String(v == null ? '' : v).replace(/\s+/g, ' ').trim(); if (!adDeg || !s) return v; const x = hsTemiz(s); if (hsLow(x) === o) return yeni + s.slice(x.length); const p = hsParca(s); return p.ic && hsLow(p.dis) === o ? yeni + ' (' + p.ic + ')' : v; };
      const hucre = v => bos(v) ? v : String(v).split(/(\s*[\/#]\s*|\s+-\s+)/).map((p, i) => i % 2 ? p : es(p)).join('');
      if (adDeg && hsLow(yeni) !== o && R.N[hsLow(yeni)]) return { error: '“' + R.N[hsLow(yeni)] + '” zaten kayıtlı. İki kişiyi birleştirmek için yöneticiye yazın.' };
      if (adDeg && R.d && R.d.hatimler.some((col, c) => grupMi(R.d, c) && col.some(v => hucre(v) !== v))) return { error: 'Bu kişi yetkiniz olmayan bir hatimde de kayıtlı; ismini yönetici değiştirebilir.' };
      const m = (YRD + ' düzeltti: ' + eski + (adDeg ? ' → ' + yeni : '') + (telDeg ? ' (telefon değişti)' : '')), t = new Date().toISOString();
      /* rehber: ismin anahtarı; telefon değiştiyse kişinin ve aynı numarayı kullanan hesabındakilerin numarası */
      const rehber = (T, varMi) => { let ch = false;
        Object.keys(T).forEach(k => { const benim = hsLow(hsTemiz(k)) === o, uye = hsLow(hsParca(k).dis) === o, y = es(k); let tl = T[k];
          if (telDeg && (benim || (uye && eskiTel && telHane(tl) === eskiTel))) tl = telYaz(d);
          if (y !== k) { delete T[k]; T[y] = tl; ch = true; } else if (tl !== T[k]) { T[k] = tl; ch = true; } });
        if (telDeg && varMi && !Object.keys(T).some(k => hsLow(hsTemiz(k)) === hsLow(hsTemiz(yeni)))) { T[yeni] = telYaz(d); ch = true; }
        return ch; };
      const gruplar = G => { let ch = false; (G || []).forEach(g => { if (g && Array.isArray(g.uyeler)) g.uyeler = g.uyeler.map(u => { const y = es(u); if (y !== u) ch = true; return y; }); }); return ch; };
      if (R.d) { const D = R.d, cells = []; let varMi = false;
        D.hatimler.forEach((col, c) => col.forEach((v, r) => { if (parcalar(v).some(p => hsLow(hsTemiz(p)) === o)) varMi = true; const y = hucre(v); if (y !== v) { cells.push([c, r, v]); col[r] = y; } }));
        const ch1 = rehber(D.telefonlar, varMi), ch2 = gruplar(D.kisiGruplari); if (D.gonderim && adDeg) Object.keys(D.gonderim).forEach(k => { const y = es(k); if (y !== k && !D.gonderim[y]) { D.gonderim[y] = D.gonderim[k]; delete D.gonderim[k]; } });
        if (cells.length || ch1 || ch2) {
          D.gecmis = [{ t: t, m: m }].concat(D.gecmis || []).slice(0, 300);
          if (cells.length) D.geri = [{ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 5), t: t, m: m.slice(0, 160), cells: cells, cols: D.hatimler.length, basliklar: D.hatimler.map((_, i) => kolAd(D, i)) }].concat(D.geri || []).slice(0, 30);
          ic.storeYaz_('kuran', JSON.stringify(D, null, 1)); ic.revArttir_('kuran'); } }
      if (R.U) { const S = R.U, sil = [], ekle = []; let varMi = false;
        ucKayitlar(S).forEach(r => { if (hsLow(hsTemiz(r.kisi)) === o) varMi = true; const y = es(r.kisi); if (y === r.kisi) return; const e = Object.assign({}, S.docs['verilen/' + r.id]); sil.push(e); S.docs['verilen/' + r.id] = Object.assign({}, e, { kisi: y }); ekle.push(S.docs['verilen/' + r.id]); });
        let ch = rehber(S.docs['rehber/telefonlar'].liste, varMi) || sil.length > 0;
        Object.keys(S.docs).forEach(k => { const x = S.docs[k]; if (gruplar([x])) ch = true; if (x && Array.isArray(x.liste) && gruplar(x.liste)) ch = true; if (/^kisiler\//.test(k) && x && es(x.ad) !== x.ad) { x.ad = es(x.ad); ch = true; } });
        if (ch) { S.docs['gecmis/' + yeniId()] = { t: t, kaynak: 'uygulama', baslik: m.slice(0, 120), ekle: ekle, sil: sil }; ic.storeYaz_('ucaylar', S); ic.revArttir_('ucaylar'); } }
      if (R.C) { const S = R.C, L = S.docs['liste/aktif'], onceki = L ? JSON.parse(JSON.stringify(L)) : null; let ad = false, varMi = false;
        ((L && L.satirlar) || []).forEach(x => { x.isimler = (x.isimler || []).map(v => { if (hsLow(hsTemiz(v)) === o) varMi = true; const y = es(v); if (y !== v) ad = true; return y; }); });
        let ch = rehber(S.docs['rehber/telefonlar'].liste, varMi) || ad;
        Object.keys(S.docs).forEach(k => { const x = S.docs[k]; if (gruplar([x])) ch = true; if (x && Array.isArray(x.liste) && gruplar(x.liste)) ch = true; });
        if (ch) { if (ad) S.docs['gecmis/' + Date.now()] = { t: t, baslik: m.slice(0, 140), onceki: onceki }; ic.storeYaz_('cevsen', S); ic.revArttir_('cevsen'); } }
      { const H = R.H; let varMi = false, ch = false;
        H.isim = H.isim.map(G => (G || []).map(v => { if (hsLow(hsTemiz(v)) === o) varMi = true; const y = es(v); if (y !== v) ch = true; return y; }));
        if (rehber(H.tel, varMi)) ch = true; if (ch) { H.gecmis = [{ t: t, m: m }].concat(H.gecmis).slice(0, 300); hkYaz_(H); } }
      /* okuma dizini: kişinin okuma yerleri yeni adıyla, telefon kodu yeni numarayla bulunur */
      ['kuran', 'ucaylar', 'cevsen'].forEach(p => { try { dizinDuzenle_(ic, p, M => { Object.keys(M).forEach(k => { const e = M[k]; if (!e) return; const tam = e.a ? e.a + ' (' + e.ad + ')' : e.ad, y = es(tam), benim = hsLow(hsTemiz(tam)) === o;
        if (telDeg && (benim || (eskiTel && e.t === telKod(eskiTel) && hsLow(hsParca(tam).dis) === o))) e.t = telKod(d);
        if (y === tam) return; e.ad = okuyucu(y); e.a = araci(y); (e.L || []).forEach(x => { if (x && x.q) x.q = x.q.replace(/(^|&)ad=[^&]*/, (z, i) => i + 'ad=' + encodeURIComponent(e.ad)); });
        delete M[k]; M[hsLow(hsTemiz(y))] = e; }); }); } catch (e) {} });
      return { ok: true, ad: yeni, m: m, telDeg: telDeg };
    });
    if (son && son.ok && !son.ayni) bildir_('✎ Kişi bilgisi düzeltildi – ' + yeni, (adDeg ? 'Eski isim: ' + eski + '\nYeni isim: ' + yeni : 'İsim: ' + yeni) + (son.telDeg ? '\nYeni telefon: ' + telYaz(d) : ''), { tur: 'kayit', pano: '', isim: yeni, yer: (adDeg ? 'isim' : '') + (adDeg && son.telDeg ? ' ve ' : '') + (son.telDeg ? 'telefon' : '') + ' düzeltildi' });
    return son;
  }
  /* Okuma uygulaması: kişinin Hizbü'l-Kur'an yerleri (ana ekrandaki kart için) */
  function hkBen_(b) {
    const ben = benimMi_(b.kim); if (!hsLow(b.kim && b.kim.ad)) return { yerler: [] };
    const H = hkOku_(), out = [];
    H.isim.forEach((G, g) => (G || []).forEach((v, s) => { if (ben(v)) out.push({ g: g, s: s, grup: hkGrup(H, g) }); }));
    return { yerler: out };
  }
  function islem(b, ic) {
    ic = ic || IC;
    tekSeferlik_(ic);
    if (/^okuAyar/.test(b.op)) return okuAyar_(b);
    if (/^ortak/.test(b.op)) return ortak_(b);
    if (/^talep/.test(b.op)) return talep_(b);
    if (/^duyuru/.test(b.op)) return duyuru_(b, ic);
    if (/^genc/.test(b.op)) return genc_(ic, b);
    if (b.op === 'smsGecit') return smsGecit_(b);
    if (/^aile/.test(b.op)) return aile_(b);
    if (/^sinif/.test(b.op)) return sinif_(b);
    if (/^yedek/.test(b.op)) return yedek_(b);
    if (/^sahsi/.test(b.op)) return sahsi_(b);
    if (b.op === 'anaIsaret') return anaIsaret_(b);
    if (b.op === 'okundu') return okundu_(b);
    if (b.op === 'okumaIsaret') return okumaIsaret_(ic, b);
    if (b.op === 'okuOner') return okuOner_(b);
    if (b.op === 'ayTakvim') return ayTakvim_();
    if (b.op === 'hfTakvim') return hfTakvim_();
    if (b.op === 'yerDurum') return durum_(ic, b);
    if (b.op === 'yerTeklif') return teklif_(ic, b);
    if (b.op === 'yerAl') return al_(ic, b);
    if (b.op === 'yerlerim') return yerlerim_(ic, b);
    if (b.op === 'yerBirak') return birak_(ic, b);
    if (b.op === 'telDurum') return telDurum_(ic, b);
    if (b.op === 'telEkle') return telEkle_(ic, b);
    if (b.op === 'hatimBilgi') return hatimBilgi_(ic, b);
    if (b.op === 'acikYer') return acikYer_(ic, b);
    if (/^sor(Bilgi|Cikar|Ekle)$/.test(b.op)) return sorumluIslem_(ic, b);
    if (/^yrd/.test(b.op)) return yrdIslem_(ic, b);
    if (b.op === 'isimler') return isimler_(ic, b);
    if (b.op === 'kisiTel') return kisiTel_(ic, b);
    if (b.op === 'davet') return davet_(ic, b);
    if (b.op === 'hkBen') return hkBen_(b);
    if (b.op === 'maliyeFiyat') return maliyeFiyatOku_();
    return { error: 'Bilinmeyen işlem' };
  }
  /* Mubarekhatim kendi kilidi içindeyken çağırır */
  function bildirKilitli(konu, metin, kayit) { kilitD++; try { bildir_(konu, metin, kayit); } finally { kilitD--; } }
  return { ISLEMLER: ISLEMLER, islem: islem, bildir: bildirKilitli, tekSeferlik: function () { tekSeferlik_(IC); try { kuyruk_(); } catch (e) {} try { isteyeneAl_(IC); } catch (e) {} try { onayTemizle_(); } catch (e) {} try { duyuruTopla_(); } catch (e) {} try { yenilikKuyruk_(); } catch (e) {} try { hataEski_(); } catch (e) {} try { maliyeFiyat_(); } catch (e) {} try { maliyeFirsat_(); } catch (e) {} try { denetim_(IC); } catch (e) {} try { gencKapat_(); } catch (e) {} try { aileTemizle_(); } catch (e) {} try { sesTemizle_(); } catch (e) {} try { sinifTemizle_(); } catch (e) {} }, ayTakvimCalis: ayTakvimCalis, hfTakvimCalis: hfTakvimCalis, _test: { kullanimAl_, maliyeFirsat_, yedek_, hataAl_, hataEski_, hataTemiz_, aile_, aileTemizle_, genc_, gencKapat_, okumaIsaret_, kuyruk_, yenilikKuyruk_, okuAyar_, pushAnahtar_, pushImza_, pushGonder_, push_, bildir_, al_, teklif_, sorumluIslem_, grupMi, hedefNo_, hedefKol_, kuranIlkB, kuranIste_, hfCuz_, hfGecis_, hfQ_, hfIlk, hfIste_, kuranIlk, ucDolu, isteyeneAl_, ucSayfaTeklif, ucSayfaDagit, ucSureTeklif, ucBosCuzler, ucOkumaQ, cevIlk, kuranQ_, cevsenQ_, telKod, etiket, adTemiz, kisi_, kuranKaydir_, cevsenKaydir_, benimMi_, yerlerim_, birak_, eksikYerler_, denetim_, yerNo_ } };
})();
/* 30 Gün Hatmi takvimlerini yazan zamanlayıcının çağırdığı fonksiyon (elle de çalıştırılabilir) */
function ayTakvimDevam() { Logger.log(JSON.stringify(HatimYerAl.ayTakvimCalis())); }
/* Haftalık Kur'an Hatmi takvimlerini yazan zamanlayıcının çağırdığı fonksiyon (elle de çalıştırılabilir) */
function hfTakvimDevam() { Logger.log(JSON.stringify(HatimYerAl.hfTakvimCalis())); }
