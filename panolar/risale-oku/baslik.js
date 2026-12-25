/* Risale-i Nur kitaplarında bölüm başlıkları. Kitap verisi başlıkları ayrıca işaretlemez; burada metinden tanınır, metin değişmez.
   HPBaslik.bul(paragraf)    → başlık değilse null; başlıksa { n: başlığın harf sayısı (paragrafın başından), tam: paragrafın tamamı mı, buyuk: "Birinci Söz" gibi ana bölüm mü }
   HPBaslik.yerler(kitap)    → içindekiler maddelerinin yerleri, Map: madde → { s: sayfa, ix: paragraf, off: harf } (metinde bulunamayan yok) */
window.HPBaslik = (function () {
  "use strict";
  var BIR = ["", "birinci", "ikinci", "üçüncü", "dördüncü", "beşinci", "altıncı", "yedinci", "sekizinci", "dokuzuncu"], ON = ["", "on", "yirmi", "otuz", "kırk"], ONUNCU = ["", "onuncu", "yirminci", "otuzuncu", "kırkıncı"];
  function sira(n) { return n % 10 ? ON[Math.floor(n / 10)] + BIR[n % 10] : ONUNCU[n / 10]; }
  var kucuk = function (t) { return t.replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr"); };
  var DUZ = { "â": "a", "î": "i", "û": "u", "ê": "e", "ô": "o" };
  /* Yalnız harf ve rakam kalır (şapka, kesme, boşluk düşer); yer[i]: i. harfin asıl metindeki sırası */
  function sade(t) {
    var h = "", yer = [];
    for (var i = 0; i < t.length; i++) { var c = kucuk(t[i]); c = DUZ[c] || c; if (/^[a-zçğıöşü0-9]$/.test(c)) { h += c; yer.push(i); } }
    return { h: h, yer: yer };
  }
  /* "3.Pencere" → "üçüncü pencere" */
  function acik(ad) { return ad.replace(/^(\d+)\s*\.\s*/, function (t, n) { return +n > 0 && +n < 50 ? sira(+n) + " " : t; }); }

  var SIRA = "(?:(?:on|yirmi|otuz|kırk)?(?:birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu)|onuncu|yirminci|otuzuncu|kırkıncı)";
  var ANA = "(?:söz|mektub|lem['’‘]?a|şu['’‘]?a)";
  var TUR = "(?:" + ANA + "|nükte|nokta|işaret|remi?z|mes['’‘]?ele|kelime|pencere|reşha|şu['’‘]?le|şavk|ziya|katre|nota|rica|deva|sebeb|sır|suret|hakikat|makam|mevkıf|maksad|mebhas|mertebe|meyve|bürhan|hüccet(?:-i imaniye)?|vecih|dal|esas|menba['’‘]?|basamak|kısım|bab|âyet|su[aâ]l|hikmet|fıkra|mis[aâ]l|hasaret|şart|ışık|şehadet|kelâm|nevi|mahmil|hâtıra|madde|müşkül|temsil|levha|mukaddime|mukaddeme|makale|mes['’‘]?ele-i mühimme|zeyl|desise|hatve|telvih|cilve|şube|düstur|kaide|asıl|unsur|fasıl|risale|tenbih|delil|alâmet|derece|hâssa|hassa|ihtar|kapı|kuvvet|nev['’‘]i|parça|hâşiye|sahife|gaye|vazife|netice|fark|nur|hâdise|numune|nümune|emare|tabaka|medar|meziyet|cihet)";
  var TEK = "(?:tenbih|ihtar|mukaddi?me|mukaddeme|hâtime|hatime|zeyl|lâhika|münacat|münâcât|önsöz|takdim|giriş|fihrist|itizar|i['’‘]tizar|ifade-i meram|bir ihtar|mühim bir ihtar|takriz)";
  var R_SIRA = new RegExp("^\\s*" + SIRA + "\\s+(" + TUR + ")(?![a-zçğıöşüâîû'’‘-])\\s*(:?)");
  var R_TAM = new RegExp("^\\s*(?:" + SIRA + "\\s+" + TUR + "|" + TEK + ")\\s*[:.]?\\s*$");
  var R_TAMU = new RegExp("^\\s*" + SIRA + "\\s+[a-zçğıöşüâîû'’‘-]+(?:\\s+[a-zçğıöşüâîû'’‘-]+){0,5}\\s*:?\\s*$");
  var R_ANA = new RegExp("^\\s*" + SIRA + "\\s+" + ANA + "\\s*:?\\s*$");
  var ARAP = /[\u0600-\u06FF]/;
  /* Büyük harfle yazılmış başlık satırı; imzalar, fihrist satırları ve manzum satırlar değildir */
  var IMZA = /^(?:hastasaidnursi|saidnursi|said|h[üu]srev|k[üu]ç[üu]kali|halilibrahim|hüseyin|hafızali(?:rahmetullahialeyh)?|ziyanur|hafızmustafarh|edwardmonte|rodwell|bismark|nihatyazar|cevatrifatatilhan|isaabdülkadir|bediüzzamansaidnursi|risaleinur|eddai|ikihaşiye|penceresi|derimkiyardımcım.*|seninkapındakul.*|sureifatiha17|işaratüli?caz)$/;
  function buyukHarfli(p) {
    var L = p.replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂÎÛâîû]/g, "");
    return L.length > 7 && p.length <= 170 && L === L.toLocaleUpperCase("tr") && /\S\s+\S/.test(p.trim()) && !/^["“]/.test(p) && !/…|—\s*\d|\d\s*-\s*\d|— —/.test(p);
  }
  /* mektup ve müdafaa başlıkları: "(Sabri'nin fıkrasıdır)", "[Hüsrev'in Müdafaasıdır]" */
  var R_FIKRA = /^\s*[(\[](?!mahkeme|aleyhimizde).*(?:fıkra(?!lar)|müdafaas|mektubudur|hitabd|doktorundur|husrev'in\)|su[aâ]line .*ceva[bp][dt]ır|suale ceva[bp](?=\))|'n[ıiuü]n(?:d[ıiuü]r)?[)\]]).*[)\]]\.?\s*$/;
  var R_AD = /^\s*[^.,;:!?]{0,40}(?:risalesi|zeyli|zeyl|hâtimesi|dördüncü parçası|bir meyvesi|manzumesi|manzumesidir|bir mektubu|çiçeği|telvihat-ı tis'a|unsur-ul belâgat|ifade-i meram)\s*$/;
  var R_HAYAT = /^\s*(?:ilk|barla|eskişehir|kastamonu|denizli|emirdağ|afyon|isparta) hayatı(?![a-zçğıöşü])/;
  /* cümle gibi yazılmış başlık; devamı aynı paragraftaysa yalnız bu kısmı kendi satırına alınır (satir) */
  var R_SUAL = /^\s*(?:mahrem bir su[aâ]le ceva[bp][dt]ır\.?(?=\s|$)|emin'le feyzi'nin sordukları bir su[aâ]le üstad'dan aldıkları ceva[bp]\s*$)/;
  /* Lemeat'taki gibi her kelimesi büyük harfle başlayan başlık */
  function adGibi(p) {
    var K = p.trim().split(/\s+/); if (K.filter(function (k) { return k.length > 2; }).length < 4 || p.length > 110 || /[.,;—"”\d]/.test(p) || /Nurs|Hâf|Talebe|Şakird|Şâkird|Kardeş|Çavuş|Bediüzzaman|Terzi|Bayram|Rahmet|Evet|Hâdimi|Mustafa|Avukat|Fakülte|^\s*İşte/.test(p)) return false;
    return K.every(function (k) { return k.length < 3 || /^[("'‘]?[A-ZÇĞİÖŞÜÂÎÛ]/.test(k); });
  }
  /* baskıdaki sayfa üstü yazısı ("ONUNCU SÖZ – ZEYL 113"): başlık değildir */
  function sayfaUstu(p) { p = p.replace(/[\u200e\u200f\u202a-\u202e]/g, ""); return p.length < 90 && /(^\W*[ıi]?\s*\.?\d{1,3}\s+\S.*|\D\s*\d{1,3}\s*)$/.test(p) && !/[a-zçğıöşü]{3}/.test(p.replace(/ŞUÂ?/g, "")); }
  /* yazılışından anlaşılmayan başlıklar (sade hâlleriyle) */
  var BELLI = /^(?:cennetsözüneküçükbirzeylcehennemedairdir|hayatbirçeşittecelliivahdettir|hadisderayetesanayetişmekmuhal|icazilebeyanicazıkuran|fatihanınahirindeişaretolunanüçyolunbeyanı|onyedincimektubyirmibeşincilemanınzeyli|kuranımucizülbeyandalafzaicelalintevafukatılatifesindendir|birihtarbudokuzbasamaklarınhakikatlarınınesasıvemadeni|mahkemeninreisveazalarındanehemmiyetlibirhakkımıtalebederim|adliyevekiliyleverisaleinurlaalakadarmahkemelerinhakimleriylebirhasbihaldir|umumdostlarımahususanziyaretçilerebirözrümübeyanetmeyemecburoldum)$/;
  function bul(p) {
    if (!p || p.length < 4 || (p.length < 90 && (sayfaUstu(p) || IMZA.test(sade(p).h)))) return null;
    if (p.length <= 170 && !ARAP.test(p) && BELLI.test(sade(p).h)) return { n: p.length, tam: true, buyuk: false };
    var k = kucuk(p.slice(0, 120)), m;
    if (p.length <= 90 && !ARAP.test(p)) {
      if (R_ANA.test(k)) return { n: p.length, tam: true, buyuk: true };
      if (R_TAM.test(k) || (/^\s*[A-ZÇĞİÖŞÜ]/.test(p) && ((R_TAMU.test(k) && !/ edilen /.test(k)) || R_AD.test(k) || R_HAYAT.test(k)))) return { n: p.length, tam: true, buyuk: false };
    }
    if ((m = R_SUAL.exec(k))) return { n: m[0].length, tam: !p.slice(m[0].length).trim(), buyuk: false, satir: true };
    if (p.length <= 170 && !ARAP.test(p) && (buyukHarfli(p) || adGibi(p) || (p.length <= 120 && R_FIKRA.test(kucuk(p))))) return { n: p.length, tam: true, buyuk: false };
    if ((m = R_SIRA.exec(k)) && m[2] && /^\s*[A-ZÇĞİÖŞÜ]/.test(p)) return { n: m[0].length, tam: !p.slice(m[0].length).trim(), buyuk: false };
    return null;
  }

  /* içindekilerdeki adı metindekinden farklı olanlar */
  var ESAD = { "Mu'cize-i Kübradan Ondördüncü Reşha": "Mu'cize-i Kübradan" };
  function yerler(kitap) {
    var say = {}, sad = {}, M = new Map(), son = { s: 0, ix: 0, off: -1 };
    (kitap.sayfalar || []).forEach(function (f) { if (!f.kapak) say[f.s] = f.m; });
    function hazir(s) { return sad[s] || (sad[s] = (say[s] || []).map(function (p) { var x = sade(p); x.ust = sayfaUstu(p); return x; })); }
    function sonra(y) { return y.s > son.s || (y.s === son.s && (y.ix > son.ix || (y.ix === son.ix && y.off > son.off))); }
    function ara(s, h) {
      var L = hazir(s), bas = [], ic = [];
      L.forEach(function (x, ix) {
        if (x.ust) return;
        for (var i = x.h.indexOf(h); i >= 0; i = x.h.indexOf(h, i + 1)) {
          var off = x.yer[i], bit = x.yer[i + h.length - 1] + 1, p = say[s][ix], y = { s: s, ix: ix, off: off, n: x.h.length - h.length, son: bit };
          if (i === 0) bas.push(y);
          /* paragrafın içinde: yalnız cümle başında ve kelime bitiyorsa */
          else if (/[.!?:»"”)\]*\n\u0600-\u06FF]\s*[("“\[]*$/.test(p.slice(0, off)) && /^[A-ZÇĞİÖŞÜÂÎÛ]/.test(p[off]) && !/^[a-zçğıöşüâîû'’]/.test(p[bit] || "")) ic.push(y);
        }
      });
      bas.sort(function (a, b) { return (sonra(b) - sonra(a)) || ((a.n > 60) - (b.n > 60)) || a.ix - b.ix; });
      return bas[0] || ic.filter(sonra)[0] || ic[0] || null;
    }
    (function gez(A) {
      (A || []).forEach(function (n) {
        var h = sade(ESAD[n.ad] || acik(n.ad)).h, y = null;
        if (h.length > 2) [n.s, n.s + 1, n.s - 1].some(function (s) { return say[s] && (y = ara(s, h)); });
        if (y) { son = y; M.set(n, { s: y.s, ix: y.ix, off: y.off, son: y.son }); }
        gez(n.alt);
      });
    })(kitap.icindekiler);
    return M;
  }
  return { bul: bul, yerler: yerler };
})();
