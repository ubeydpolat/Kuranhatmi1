/* Risale-i Nur kitaplarında bölüm başlıkları. Kitap verisi başlıkları ayrıca işaretlemez; burada metinden tanınır, metin değişmez.
   HPBaslik.bul(paragraf)    → başlık değilse null; başlıksa { n: başlığın harf sayısı (paragrafın başından), tam: paragrafın tamamı mı, buyuk: "Birinci Söz" gibi ana bölüm mü }
   HPBaslik.hitab(paragraf)  → mektup başındaki hitab satırı mı (başlık renginde, kalın gösterilir)
   HPBaslik.yerler(kitap)    → içindekiler maddelerinin yerleri, Map: madde → { s: sayfa, ix: paragraf, off: harf } (metinde bulunamayan yok; maddede ix varsa yer odur) */
window.HPBaslik = (function () {
  "use strict";
  var BIR = ["", "birinci", "ikinci", "üçüncü", "dördüncü", "beşinci", "altıncı", "yedinci", "sekizinci", "dokuzuncu"], ON = ["", "on", "yirmi", "otuz", "kırk"], ONUNCU = ["", "onuncu", "yirminci", "otuzuncu", "kırkıncı"];
  function sira(n) { return n % 10 ? ON[Math.floor(n / 10)] + BIR[n % 10] : ONUNCU[n / 10]; }
  var kucuk = function (t) { return t.replace(/İ/g, "i").replace(/I/g, "ı").toLocaleLowerCase("tr"); };
  var DUZ = { "â": "a", "î": "i", "û": "u", "ê": "e", "ô": "o" };
  /* Yalnız harf ve rakam kalır (şapka, kesme, boşluk düşer); yer[i]: i. harfin asıl metindeki sırası */
  var HARF = {};   /* harf → sade hâli; bütün kitap harf harf dolaşıldığından bir kez hesaplanır */
  function harf(x) { var c = kucuk(x); c = DUZ[c] || c; return HARF[x] = /^[a-zçğıöşü0-9]$/.test(c) ? c : ""; }
  function sade(t) {
    var h = "", yer = [];
    for (var i = 0; i < t.length; i++) { var c = HARF[t[i]]; if (c === undefined) c = harf(t[i]); if (c) { h += c; yer.push(i); } }
    return { h: h, yer: yer };
  }
  /* "3.Pencere" → "üçüncü pencere" */
  function acik(ad) { return ad.replace(/^(\d+)\s*\.\s*/, function (t, n) { return +n > 0 && +n < 50 ? sira(+n) + " " : t; }); }

  var SIRA = "(?:(?:on|yirmi|otuz|kırk)?(?:birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu)|onuncu|yirminci|otuzuncu|kırkıncı)";
  var ANA = "(?:söz|mektub|lem['’‘]?a|şu['’‘]?[aâ])";
  var TUR = "(?:" + ANA + "|nükteli işaret|sualiniz|ikaz|nükte|nokta|işaret|remi?z|mes['’‘]?ele|kelime|pencere|reşha|şu['’‘]?le|şavk|ziya|katre|nota|rica|deva|sebeb|sır|suret|hakikat|makam|mevkıf|maksad|mebhas|mertebe|meyve|bürhan|hüccet(?:-i imaniye)?|vecih|dal|esas|menba['’‘]?|basamak|muhal|kısım|bab|âyet|su[aâ]l|hikmet|fıkra|mis[aâ]l|hasaret|şart|ışık|şehadet|kelâm|nevi|mahmil|hâtıra|madde|müşkül|temsil|levha|mukaddime|mukaddeme|makale|mes['’‘]?ele-i mühimme|zeyl|desise|hatve|telvih|cilve|şube|düstur|kaide|asıl|unsur|fasıl|risale|tenbih|delil|alâmet|derece|hâssa|hassa|ihtar|kapı|kuvvet|nev['’‘]i|parça|hâşiye|sahife|gaye|vazife|netice|fark|nur|hâdise|numune|nümune|emare|tabaka|medar|meziyet|cihet)";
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
  var R_FIKRA = /^\s*[(\[](?!mahkeme|aleyhimizde).*(?:fıkra(?!lar(?!ıdır))|mektub(?:dur|undandır|dan)(?=\))|zeyi?ldir|hakkındadır|âhiridir|tevafuktur|haşiyesidir|lâhikasıdır|makalesinin tercümesi|yazının suretidir|kerametidir|lâyihasından bir parçadır|müdafaas|mektubudur|hitabd|doktorundur|husrev'in\)|su[aâ]line .*ceva[bp][dt]ır|suale ceva[bp](?=\))|'n[ıiuü]n(?:d[ıiuü]r)?[)\]]).*[)\]]\.?\s*$/;
  var R_AD = /^\s*[^.,;:!?]{0,40}(?:risalesi|zeyli|zeyl|hâtimesi|dördüncü parçası|bir meyvesi|manzumesi|manzumesidir|bir mektubu|çiçeği|telvihat-ı tis'a|unsur-ul belâgat|ifade-i meram)\s*$/;
  var R_HAYAT = /^\s*(?:ilk|barla|eskişehir|kastamonu|denizli|emirdağ|afyon|isparta) hayatı(?![a-zçğıöşü])/;
  /* cümle gibi yazılmış başlık; devamı aynı paragraftaysa yalnız bu kısmı kendi satırına alınır (satir) */
  var R_SUAL = /^\s*(?:mahrem bir su[aâ]le ceva[bp][dt]ır\.?(?=\s|$)|emin'le feyzi'nin sordukları bir su[aâ]le üstad'dan aldıkları ceva[bp]\s*$)/;
  /* "Yedinci Mes'elenin Hâtimesidir", "Hâtime [...]", "İkinci Meslek Yani: ..." */
  var R_BAG = new RegExp("^\\s*(?:(?:" + SIRA + "\\s+[a-zçğıöşüâîû'’‘-]+['’‘]?n[ıiuü]n\\s+(?:" + SIRA + "\\s+)?(?:hâtimesi|tetimmesi|zeyli|makamı|kısmı|parçası)(?:d[ıi]r)?|" + TEK + ")(?=\\s*(?:[\\[(]|$))|" + SIRA + "\\s+[a-zçğıöşüâîû'’‘-]+['’‘]?n[ıiuü]n\\s+(?:hâtimesi|tetimmesi)dir(?![a-zçğıöşüâîû])|" + SIRA + "\\s+meslek(?=\\s+yani:))");
  /* paragrafın başında, devamıyla aynı satırda duran başlıklar; kuralla ayırt edilemedikleri için tek tek yazılı */
  var BASI = [
    "Ankara'da Nurları neşretmek nimet-i uzmasına nâil olmuş büyük bir âlim ve ehl-i kalb bir zâtın Üstad'a yazdığı bir mektubdur",
    "Mirkatü's-Sünneti ve Tiryaku Marazı'l-Bid'a",
    "Tarafgirane ve Risale–i Nur'a rakibane söylenen sözlere mukabildir",
    "Ondördüncüsü:",
    "Hüccetü'l-Kur'an Aleşşeytan ve Hizbihî",
    "Tabiat, bir san'at-ı İlahiyedir",
    "Bazen zıd, zıddını tazammun eder",
    "Bazen hayır, şerre vasıta olur",
    "Acz ve cez' bîçarelerin kârıdır",
    "Bazen küçük bir şey, büyük bir iş yapar",
    "Zaaf, hasmı teşci' eder. Allah abdini tecrübe eder. Abd Allah'ını tecrübe edemez",
    "Allah'ın rahmet ve gazabından fazla tahassüs hatadır",
    "Böyle zamanda tereffühte izn-i Şer'î bizi muhtar bırakmaz",
    "bizzât, hem âkıbet muraddır",
    "Onbir Hüccet-i İmaniyedir",
    "Altı İsm-i A'zamın Altı Nüktelerinin \"Allahü Ehad\"e Dair Yedinci Nükte-i A'zamıdır",
    "Ey Vâcibü'l-Vücud! Ey Vâhid-i Ehad",
    "Ey Rabbü'l-Berri Ve'l-Bahr",
    "Ey Rabbü'l-Enbiya Ve's-Sıddıkîn",
    "Emin ile Feyzi'nin üstadlarının garib vaziyetine ve Risale-i Nur'un acib ehemmiyetine delalet eden bir sualleri ve üstadlarının onlara ve emsallerine verdiği bir cevabdır",
    "MUKADDİME: Vaktâ",
    "Kendi kendime hasbihal namındaki parçaya lâhika olarak",
    "Maddî ve manevî bir sual münasebetiyle hatıra gelen bir cevabdır",
    "Risale-i Nur'dan Gençlik Rehberi'nin İstanbul Mahkemesinde beraeti münasebetiyle Bağdad'dan gelen tebrik telgrafı",
    "Bağdad'da çıkan \"Eddifa\" gazetesinin muharriri İsa Abdülkadir'in Arabî makalesinin tercümesi",
    "Mesleğimizin bir medar-ı şevki ve zevki olan tevafuk letaifinden üç-dört numune",
    "Hâtime Tabiat fikr-i küfrîsini terkeden ve imana gelen zât diyor ki",
    "Kur'ân'a büyük hizmet edecek olan Küçük Hâfız Zühdü'nün mektubudur",
    "Nur Risalelerine çok müştak ve onların mütalâasından intibaha gelen bir doktora yazılan mektubdur",
    "Eğirdir Müftüsüne son ihtar",
    "Üçüncü Mektub'un baş kısmı",
    "İKRAMI İZHAR MEKTUBUNUN TETİMMESİ",
    "Kısa bir tercümesidir",
    "Mesleğimizin bir medar-ı şevki ve zevki olan tevafuk letaifinden üç-dört nümune",
    "Doğu Üniversitesi hakkında, tahrifçi bir gazeteye cevabdır",
    "Demokratlara büyük bir hakikatı ihtar",
    "Hüseyin Avni ve Tahsin Tola ile bir hasbihaldir",
    "Tetimme Mezkûr âyetteki cümlelerin arasındaki irtibatın hülâsasına bir zeyildir",
    "En Temiz ve En Doğru Din Müslümanlıktır",
    "Kur'an serapa samimiyet ve hakkaniyetle doludur",
    "Kur'an Bütün Dinî Kitablara Faiktir",
    "Küçük Hüsrev Feyzi'nin bir istihracıdır",
    "Küçük Husrev Feyzi'nin bir istihracıdır",
    "Dört sualin muhtasar cevabıdır",
    "Ramazan-ı Şerife dairdir",
    "Altıncı Risale olan Altıncı Kısım",
    "Altıncı Risale olan Altıncı Mes'ele",
    "Lâsiyyemalar",
    "Risale-i Nur'dan parlak fıkralar ve bir kısım güzel mektublar",
    "Zeylin Üçüncü Parçası",
    "\"Şakk-ı Kamer\" mu'cizesine dairdir",
    "Arabî fıkranın tercümesi",
    "ALTI İSM-İ A'ZAMIN ALTI NÜKTELERİNİN e DAİR",
    "Güzel ve tam yerinde bir ta'ziyename",
    "Üçüncü Medrese-i Yusufiye'nin tek bir dersinin Üçüncü Kısmı",
    "EL-HUTBET-ÜŞ ŞÂMİYE namındaki Arabî dersin tercümesinin mukaddimesidir",
    "İki Mekteb-i Musibet Şehadetnamesi yahut Divan-ı Harb-i Örfî ve Said Nursî adlı eserden parçalar",
    "MUKADDEME: Vaktâ",
    "Ankara'daki hayatına dair Risale-i Nur'dan bir parça",
    "İddianâmeye karşı itiraznamenin tetimmesidir",
    "Meyve Risalesinden Yedinci Mes'ele (Denizli Hapsinde bir Cuma gününün mahsulüdür)",
    "Üstadın, Emirdağ'daki ikameti sırasında onun ve talebelerinin yazdığı mektublardan bir kısmı",
    "Kendi kendime hasb-ı Hal nâmındaki parçaya lâhika olarak",
    "Maddî ve mânevî bir sual münasebetiyle hâtıra gelen bir cevabtır",
    "Ankarada Nurları neşretmek nimet-i uzmasına nail olmuş büyük bir âlim ve ehl-i kalb bir zatın Üstada yazdığı bir mektubtur",
    "Üstadın müdafaası",
    "Bediüzzamanın İstanbul'a teşrifi münasebetiyle üniversiteli bir Nur talebesinin arkadaşına yazdığı mektub",
    "Konuşan Yalnız Hakikattır",
    "Sind Üniversitesinin kıymetli Dekanı Ali Ekber Şah'ın Ankara'daki bir Nur talebesine yazdığı mektub",
    "Pakistan İslâm Talebe Cemiyeti tarafından gönderilen mektub",
    "Pâkistan İslâm Talebe Cemiyeti Reisinden Üstad Bediüzzaman Hazretlerine gelen bir mektub",
    "M. Sabir'in Türkiyede İslâmi inkişaf münasebetiyle memnuniyetini izhar eden bir mektubu",
    "Medine-i Münevvere'de bulunan ve Nur'un hakikatını tam anlayan ve İslâmiyete hizmet eden bir zatın mektubudur",
    "Risale-i Nurdan Gençlik Rehberi'nin İstanbul Mahkemesinde beraeti münasebetiyle Bağdat'tan gelen tebrik telgrafı",
    "Bağdat'ta çıkan \"Eddifa\" gazetesinin muharriri İsa Abdülkadir'in Arabî makalesinin tercümesi",
    "İranlı bir Nur talebesinin Üstad Bediüzzaman Hazretlerine bir mektubu",
    "Suriyeli küçük bir Nur talebesinin, Üstad Bediüzzaman Hazretlerine gönderdiği mektub",
    "Sebeb sırf zahirîdir",
    "Vücud, âlem-i cismanîde münhasır değil",
    "Kalem-i kudrette ittihad, tevhidi ilân eder",
    "Bir şey, her şeysiz olmaz",
    "Güneşin hareketi cazibe içindir, cazibe istikrar-ı manzumesi içindir",
    "Küçük şeyler büyük şeylerle merbuttur",
    "Kâinatın nazmında büyük bir i'caz var",
    "Kudrete nisbet her şey müsavidir",
    "Kâinatı elinde tutamayan, zerreyi halkedemez",
    "İhya-yı nev', ihya-yı ferd gibidir",
    "Tabiat, bir san'at-ı İlâhiyyedir",
    "Vicdan, cezbesi ile Allah'ı tanır",
    "Fıtratın şehadeti sadıkadır",
    "Nübüvvet beşerde zaruriyedir",
    "Meleklerde Mi'rac, insanlarda Şakk-ı Kamer gibidir",
    "Kelime-i şehadetin bürhanı içindedir",
    "Ruh, vücud-u haricî giydirilmiş bir kanundur",
    "Hayatsız vücud, adem gibidir",
    "Hayat sebebiyle karınca küreden büyük olur",
    "Nasraniyet İslâmiyete teslim olacak",
    "Tebaî nazar, muhali mümkün görür",
    "Kur'an âyine ister, vekil istemez",
    "Mübtıl, bâtılı hak nazarıyla alır",
    "Kudretin âyineleri çoktur",
    "Temessülün aksamı muhtelifedir",
    "Müstaid, müçtehid olabilir; müşerri' olamaz",
    "Nur-u akıl, kalbden gelir",
    "Dimağda meratib-i ilim muhtelifedir, mültebise",
    "Hazmolmayan ilim telkin edilmemeli",
    "Tahrib esheldir; zaîf, tahribci olur",
    "Kuvvet hakka hizmetkâr olmalı",
    "Bazan zıd, zıddını tazammun eder",
    "Menfaatı esas tutan siyaset canavardır",
    "Kuva-yı insaniye tahdid edilmediğinden cinayeti büyük olur",
    "Bazan hayır, şerre vasıta olur",
    "Gaye-i hayal olmazsa, enaniyet kuvvetleşir",
    "Hayat-ı ihtilal; mevt-i zekat, hayat-ı ribadan çıkmış",
    "Beşer hayatını isterse, enva'-ı ribayı öldürmeli",
    "Beşer esirliği parçaladığı gibi, ecîrliği de parçalayacaktır",
    "Gayr-ı meşru tarîk, zıdd-ı maksuda gider",
    "Cebr ve İtizalde birer dane-i hakikat bulunur",
    "Acz ve ceza' bîçarelerin kârıdır",
    "Bazan küçük bir şey, büyük bir iş yapar",
    "Bazılara bir an, bir senedir",
    "Yalan, bir lafz-ı kâfirdir",
    "Bir meclis-i misâlîde Şeriatla medeniyet-i hazıra, deha-i fennî ile hüda-yı şer'î müvazeneleri",
    "Cehil, mecazı eline alsa hakikat yapar",
    "Mübalağa zemm-i zımnîdir",
    "Şöhret zalimedir",
    "Din ile hayat kabil-i tefrik olduğunu zannedenler felâkete sebebdirler",
    "Mevt, tevehhüm edildiği gibi dehşetli değil",
    "Siyaset, efkârın âleminde bir şeytandır; istiaze edilmeli",
    "Za'f, hasmı teşci' eder. Allah abdini tecrübe eder. Abd Allah'ını tecrübe edemez",
    "Beğendiğin şeyde ifrat etme",
    "İnadın gözü, meleği şeytan görür",
    "Hakkı bulduktan sonra ehak için ihtilafı çıkarma",
    "İslâmiyet, selm ve müsalemettir; dâhilde niza ve husumet istemez",
    "İcad ve cem'-i ezdadda büyük bir hikmet var. Kudret elinde şems ve zerre birdir",
    "Meziyetin varsa hafa türabında kalsın; tâ neşvünema bulsun",
    "Allah'ın rahmet ve gadabından fazla tahassüs hatadır",
    "İsraf sefahetin, sefahet sefaletin kapısıdır",
    "Zaika telgrafçıdır, telziz ile baştan çıkarma",
    "Niyet gibi, tarz-ı nazar dahi âdeti ibadete çevirir",
    "Böyle zamanda tereffühde izn-i Şer'î bizi muhtar bırakmaz",
    "Zaman olur ki, adem-i nimet nimettir",
    "Her musibette, bir cihet-i nimet var",
    "Büyük görünme küçülürsün",
    "Hasletlerin yerleri değişse, mahiyetleri değişir",
    "bizzât, hem akibet muraddır",
    "Bir kısım desatir-i içtimaiye",
    "Kadınlar yuvalarından çıkıp beşeri yoldan çıkarmış, yuvalarına dönmeli",
    "Tasarruf-u kudretin vüs'ati, vesait ve muinleri reddeder",
    "Melaike bir ümmettir; şeriat-ı fıtriye ile memurdur",
    "Madde rikkat peyda ettikçe, hayat şiddet peyda eder",
    "Maddiyyunluk, bir taun-u manevîdir",
    "Vücudda atalet yok. İşsiz adam, vücudda adem hesabına işler",
    "Riba, İslâm'a zarar-ı mutlaktır",
    "Kur'an, kendi kendini himaye edip hâkimiyetini idame eder",
    "Talim-i nazariyattan ziyade, tezkir-i müsellemata ihtiyaç var",
    "Dallar semeratı rahmet namına takdim ediyor",
    "Hakikî bütün elem dalalette, bütün lezzet imandadır. Hayal libasını giymiş muazzam bir hakikat"
  ].map(function (b) { return sade(b).h; });
  function basi(p) {
    var x = sade(p.slice(0, 260)), n = 0;
    BASI.forEach(function (b) {
      if (x.h.indexOf(b) !== 0) return;
      var son = x.yer[b.length - 1] + 1;
      if (son > n && !/^['’‘-]?[a-zçğıöşüâîû]/i.test(p.slice(son))) n = son;
    });
    return n && n + /^[.:!)\]"”]*/.exec(p.slice(n))[0].length;
  }
  /* Lemeat'taki gibi her kelimesi büyük harfle başlayan başlık */
  function adGibi(p) {
    var K = p.trim().split(/\s+/); if (K.filter(function (k) { return k.length > 2; }).length < 4 || p.length > 110 || /[.,;—"”\d]/.test(p) || /Nurs|Hâf|Talebe|Şakird|Şâkird|Kardeş|Çavuş|Bediüzzaman|Terzi|Bayram|Rahmet|Evet|Hâdimi|Mustafa|Avukat|Fakülte|^\s*İşte/.test(p)) return false;
    return K.every(function (k) { return k.length < 3 || /^[("'‘]?[A-ZÇĞİÖŞÜÂÎÛ]/.test(k); });
  }
  /* baskıdaki sayfa üstü yazısı ("ONUNCU SÖZ – ZEYL 113"): başlık değildir */
  function sayfaUstu(p) { p = p.replace(/[\u200e\u200f\u202a-\u202e]/g, ""); return p.length < 90 && /(^\W*[ıi]?\s*\.?\d{1,3}\s+\S.*|\D\s*\d{1,3}\s*)$/.test(p) && !/[a-zçğıöşü]{3}/.test(p.replace(/ŞUÂ?/g, "")); }
  /* yazılışından anlaşılmayan başlıklar (sade hâlleriyle) */
  var BELLI = /^(?:cennetsözüneküçükbirzeylcehennemedairdir|hayatbirçeşittecelliivahdettir|hadisderayetesanayetişmekmuhal|icazilebeyanicazıkuran|fatihanınahirindeişaretolunanüçyolunbeyanı|onyedincimektubyirmibeşincilemanınzeyli|kuranımucizülbeyandalafzaicelalintevafukatılatifesindendir|birihtarbudokuzbasamaklarınhakikatlarınınesasıvemadeni|mahkemeninreisveazalarındanehemmiyetlibirhakkımıtalebederim|adliyevekiliyleverisaleinurlaalakadarmahkemelerinhakimleriylebirhasbihaldir|umumdostlarımahususanziyaretçilerebirözrümübeyanetmeyemecburoldum|nükte|makamı|makamınınhaşiyesidir|ücüncümebhasınsonu|meseleimühimme|birmünacat|zeylulhubab)$/;
  function bul(p) {
    if (!p || p.length < 4 || (p.length < 90 && (sayfaUstu(p) || IMZA.test(sade(p).h)))) return null;
    if (p.length <= 170 && !ARAP.test(p) && BELLI.test(sade(p).h)) return { n: p.length, tam: true, buyuk: false };
    var k = kucuk(p.slice(0, 120)), m;
    if (p.length <= 90 && !ARAP.test(p)) {
      if (R_ANA.test(k)) return { n: p.length, tam: true, buyuk: true };
      if (R_TAM.test(k) || (/^\s*[A-ZÇĞİÖŞÜ]/.test(p) && ((R_TAMU.test(k) && !/ edilen /.test(k)) || R_AD.test(k) || R_HAYAT.test(k)))) return { n: p.length, tam: true, buyuk: false };
    }
    if ((m = R_SUAL.exec(k))) return { n: m[0].length, tam: !p.slice(m[0].length).trim(), buyuk: false, satir: true };
    if (/^\s*[A-ZÇĞİÖŞÜ]/.test(p) && (m = R_BAG.exec(k))) return { n: m[0].length, tam: !p.slice(m[0].length).trim(), buyuk: false, satir: true };
    if (!/—\s*\d/.test(p.slice(0, 120)) && (m = basi(p))) return { n: m, tam: !p.slice(m).trim(), buyuk: false, satir: true };
    if (p.length <= 170 && !ARAP.test(p) && (buyukHarfli(p) || adGibi(p) || (p.length <= 130 && R_FIKRA.test(kucuk(p))))) return { n: p.length, tam: true, buyuk: false };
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
    /* adı metinde aynen geçmeyen ya da yanlış yerde bulunan maddenin paragrafı veride yazılıdır (ix) */
    function belli(n) {
      var p = say[n.s][n.ix], b = bul(p), son = b ? b.n : p.length <= 90 && !ARAP.test(p) ? p.length : /^[^:\u0600-\u06FF]*/.exec(p.slice(0, 90))[0].length;
      if (!b) son = /^[(\[].*d[ıi]r[\s.;)\]]/.test(p) || son >= 90 ? 1 : p.slice(0, son).replace(/[\s:—-]*\d{1,3}\s*$/, "").length;   /* açıklama satırı başlık gibi gösterilmez; baskıdaki sayfa numarası başlığa girmez */
      return { s: n.s, ix: n.ix, off: 0, son: Math.max(1, son) };
    }
    (function gez(A) {
      (A || []).forEach(function (n) {
        var h = sade(ESAD[n.ad] || acik(n.ad)).h, y = null;
        if (n.ix != null && say[n.s] && say[n.s][n.ix] != null) y = belli(n);
        else if (h.length > 2) [n.s, n.s + 1, n.s - 1].some(function (s) { return say[s] && (y = ara(s, h)); });
        if (y) { son = y; M.set(n, { s: y.s, ix: y.ix, off: y.off, son: y.son }); }
        gez(n.alt);
      });
    })(kitap.icindekiler);
    return M;
  }
  /* mektup başındaki hitab satırı ("Kardeşlerim!", "Aziz, sıddık kardeşlerim!"): paragrafın tamamı hitabsa */
  var R_HITAB = /^\s*(?:Kardeş|[A-ZÇĞİÖŞÜ][a-zçğıöşüâîû]*,? (?:[a-zçğıöşüâîû]+,? ){0,12}[Kk]ardeş)(?:im|imiz|lerim|lerimiz)\s?[!,]\s*$/;
  function hitab(p) { return !!p && p.length < 120 && R_HITAB.test(p); }
  /* İçindekilerde "2. Sual", "Üçüncü Nokta" gibi yalnız sıra ve cins bildiren maddelerin konusu anlaşılsın diye altına
     yazılan söz: başlıktan hemen sonraki cümlenin başı, kitaptan aynen. Kısaltılan ibarenin ve kesilen yerin izi "…" olur. */
  var SIRALI = /^(?:\d+\s*\.|(?:on|yirmi|otuz|kırk)?(?:birinci|ikinci|üçüncü|dördüncü|beşinci|altıncı|yedinci|sekizinci|dokuzuncu)|onuncu|yirminci|otuzuncu|kırkıncı)(?:s[iıuü]$|\s*\S+(?:\s\S+){0,2}$)/;
  var CINS = /^(?:hatime(?:si)?|mukadd[ie]me|zeyl|küçük bir zeyl|sual|münacat|mühim bir sual|zeylin \S+ parçası|bir tetimme)$/;
  var AR = "[\\u0600-\\u06FF\\u0750-\\u077F\\uFB50-\\uFDFF\\uFE70-\\uFEFC]", ARAPCA = new RegExp(AR + "(?:[\\s\\d.,:;!?()«»*-]*" + AR + ")*", "g"), HAREKE = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g;
  /* mektup ve bölüm başlarındaki besmele, "Bismihî" ve selâm satırları konu bildirmez */
  var AR_BAS = /باسمه|بسم الله الرحمن الرحيم|السلام علي|سلام الله ورحمته/;
  function sirali(ad) { var k = kucuk(ad).replace(/â/g, "a").trim(); return SIRALI.test(k) || CINS.test(k); }
  /* satırda tuttuğu yer: Arapça harfler Latin harflerinden dardır */
  function boy(t) { return Math.round(t.replace(HAREKE, "").replace(ARAPCA, function (a) { return a.slice(0, Math.ceil(a.length * .65)); }).length); }
  /* ibare kısaysa bütün, değilse ilk âyeti ya da ilk dört kelimesi; "illâ"dan hemen sonra kesilmez */
  function ibareKisa(a) {
    var sade = function (t) { return t.replace(HAREKE, "").replace(/[إأآٱ]/g, "ا"); }, ilk = a.replace(/^[\s۞]+/, "").split("۞")[0].trim(), W;
    if (sade(a).length <= 44) return a.replace(/^[\s۞]+/, "");
    if (sade(ilk).length <= 44) return ilk + " … ";
    W = ilk.split(/\s+/); var n = 4; while (n < W.length - 1 && /^(?:الا|لا|و|من|في|فى)$/.test(sade(W[n - 1]))) n++;
    return W.slice(0, n).join(" ") + " … ";
  }
  function ozetTemiz(t) {
    return t.replace(/\(\s*H[aâ]şiye[^)]*\)\s*:?[^\u2063]*\u2063HBTS\u2063/gi, " ").replace(/\u2063HBTS\u2063/g, "").replace(/\(\s*H[aâ]şiye[^)]*\)/gi, "")
      .replace(ARAPCA, ibareKisa)
      .replace(/[\u200e\u200f\u202a-\u202e]/g, "").replace(/\*{2,}/g, "").replace(/\.{4,}/g, "…").replace(/\s+/g, " ").replace(/ ([:;,.!?])/g, "$1");
  }
  function ozetBasi(t) {
    for (var e = null; e !== t;) {
      e = t; t = t.replace(/^[\s:;,.!?…)\]*'’—–-]+/, "").replace(/^(?:Sual|S|Elcevap|Elcevab|Evvelâ|Sâniyen|Sâlisen|Râbian|İ'lem Eyyühel-Aziz|budur ki|ediyorsunuz|ki)\s*[:;!,]\s*/i, "").replace(/^(?:[A-ZÇĞİÖŞÜ' ]+: )?\d{1,3} (?=\S)/, "");   /* baskıdaki sayfa numarası */
    }
    return t;
  }
  /* paragrafın Latin harfli metni; Osmanlıca kitapta haşiyeler yalnız yerleriyle (h) bellidir, kelime sırasından bulunup çıkarılır */
  function ozetMetni(f, ix) {
    var h = f.l && f.h && f.h[ix]; if (!h || !h.length) return (f.l || f.m)[ix];
    var A = f.m[ix].split(" "), B = f.l[ix].split(" "), q = 0; if (A.length !== B.length) return f.l[ix];
    return B.filter(function (x, i) { var bas = q; q += A[i].length + 1; return !h.some(function (r) { return bas < r[1] && bas + A[i].length > r[0]; }); }).join(" ");
  }
  /* y: başlığın yeri { s, ix, son }; dur: { "s/ix": 1 } içindekilerdeki bütün maddelerin yeri (sonraki maddeye geçilmez) */
  function ozet(sayfalar, i, y, dur) {
    var EN = 90, t = "", ix = y.ix, f = sayfalar[i];
    /* başlığın kelimeye bitişik eki ("Sual|iniz:", "Mes'ele|-i Mühimme:") söze girmez */
    var p = ozetMetni(f, ix).slice(y.son).replace(/^['’]?[a-zçğıöşüâîûA-ZÇĞİÖŞÜÂÎÛ]+(?=[\s:])/, "").replace(/^\s*-[iıuüİIUÜ]\s+[^\s:]+(?=\s*:| şudur)/, "").replace(/^\s*meali(?=\s*:)/, "").replace(/^["”][dt][ıiuü]r\.?\s/, "").replace(/^\s*bitti,/, "\u2063");
    if (p[0] === "\u2063") return "";   /* "Mukaddime bitti, mes'elelere başlıyoruz" */
    for (var n = 0; n < 9; n++) {
      if (p.replace(ARAPCA, "").trim().length < 4 && AR_BAS.test(p.replace(HAREKE, "").replace(/ٱ/g, "ا"))) p = "";
      if (!t) p = p.replace(/^\s*/, "").replace(ARAPCA, function (a, o) { return !o && AR_BAS.test(a.replace(HAREKE, "").slice(0, 12)) ? "" : a; });
      p = ozetTemiz(p);
      if (!t) { p = ozetBasi(p); if (hitab(p) || /^aziz,? .{0,60}[!,]\s*$/i.test(p) || (p.length < 28 && /:\s*$/.test(p))) p = ""; }
      if (/[a-zçğıöşüâîû\u0600-\u06FF]/i.test(p)) t += (t ? " " : "") + p.trim();
      if (boy(t) > EN || (boy(t.replace(ARAPCA, "")) > 28 && /[.?"”)]$/.test(t))) break;
      if (++ix >= (f.l || f.m).length) { f = sayfalar[++i]; ix = 0; if (!f || f.kapak) break; }
      if (dur[f.s + "/" + ix]) break;
      p = ozetMetni(f, ix);
    }
    t = t.replace(/…(?:\s*…)+/g, "…").trim(); if (t.length < 6) return "";
    if (/^[a-zçğıöşüâîû]/.test(t)) t = "… " + t;
    var c = /[^\s.]{3}[)"”]?(\.|\?)["”)]?(?=\s)/g, m, o = "";
    while (!o && (m = c.exec(t))) { var b = m.index + m[0].length; if (boy(t.slice(0, b)) > EN + 15) break; if (b >= (m[1] === "?" ? 12 : 28)) o = t.slice(0, b); }
    if (!o && boy(t) <= EN + 15) o = /[.?!:"”)\]…]$/.test(t) || !/[a-zçğıöşüâîû]$/i.test(t) ? t : t + " …";
    if (!o) { var W = t.split(" "); while (W.length > 1 && boy(W.join(" ")) > EN) W.pop(); o = W.join(" ").replace(/[\s:;,.…("“-]+$/, "") + " …"; }
    if ((o.match(/"/g) || []).length % 2) o = o.replace(/ ?…?$/, " …\"");   /* sözün ortasında kesilen tırnak kapanır */
    if (o[0] === "[" && o.indexOf("]") < 0) o = o.slice(1);
    return o.replace(/ …("?)$/, "\u00a0…$1");   /* üç nokta tek başına alt satıra düşmesin */
  }
  /* yer: maddelerin yeri (yerler() ya da Osmanlıca kitabın hazır yerleri); döner: madde → söz */
  function ozetler(kitap, yer) {
    var S = (kitap.sayfalar || []), sira = {}, dur = {}, M = new Map();
    S.forEach(function (f, i) { if (!f.kapak) sira[f.s] = i; });
    yer.forEach(function (y) { dur[y.s + "/" + y.ix] = 1; });
    (function gez(A, d) {
      (A || []).forEach(function (n) {
        var y = yer.get(n), f = y && S[sira[y.s]], o;
        if (d && f && sirali(n.ad) && f.m[y.ix] != null) {
          /* Osmanlıcada başlığın sonu, aynı paragrafın Latin harfli metninde kelime sayısıyla bulunur */
          if (f.l && y.son > 1) y = { s: y.s, ix: y.ix, son: f.l[y.ix].split(" ").slice(0, f.m[y.ix].slice(0, y.son).trim().split(" ").length).join(" ").length };
          /* başlığı metinde yazmayan maddede (yeri paragrafın başı) söz de paragrafın başından alınır */
          if (y.son <= 1) { var b = bul((f.l || f.m)[y.ix]); y = { s: y.s, ix: y.ix, son: b && b.n < 60 ? b.n : 0 }; }
          if ((o = ozet(S, sira[y.s], y, dur))) M.set(n, o);
        }
        gez(n.alt, d + 1);
      });
    })(kitap.icindekiler, 0);
    return M;
  }
  return { bul: bul, yerler: yerler, hitab: hitab, ozetler: ozetler };
})();
