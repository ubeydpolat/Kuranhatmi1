/* Yer işaretinin kendiliğinden verilen adı: bölüm ismi ("3. Söz", "Katre"), bölüm yoksa kitap ismi.
   Risale-i Nur okuma sayfası ile kitap menüsü (kitap.js) ortak kullanır.
   HPBolum.ad(kitap, kod, s, ix) → ad · HPBolum.duzelt(kitap, isaret) → eski, isim verilmemiş işareti yeniler.
   HPBolum.sayfa(kod, s) → ekranda görünen sayfa adı ("Sayfa 45", iki ciltli kitapta "Emirdağ 2 · Sayfa 45").
   İşaretteki "bl": o yerin kendiliğinden adı (varsa işaret bir kez bakılmış demektir). */
(function () {
  "use strict";
  /* Kitap verisindeki içindekiler eksik ya da yanlış olanlar: [sayfa, ad, sayfadaki paragraf sırası (yoksa 0)]; ad boşsa kitap ismi */
  var EK = {
    tarihce: [[5, "Önsöz"], [21, "Giriş"], [30, "İlk Hayatı"], [150, "Barla Hayatı"], [215, "Eskişehir Hayatı"], [281, "Kastamonu Hayatı"], [399, "Denizli Hayatı"], [453, "Emirdağ Hayatı"],
      [541, "Afyon Hayatı"], [612, "Isparta Hayatı"], [680, "Bediüzzaman ve Risale-i Nur"], [710, "Hariç Memleketler"], [740, ""]],
    mesnevi: [[6, "İ'tizar"], [7, ""], [12, "Lem'alar", 2], [21, "Reşhalar"], [50, "Katre"], [76, "Katre'nin Zeyli"], [84, "Hubab"], [107, "Zeyl-ul Hubab"], [116, "Habbe"], [134, "Zeyl-ul Habbe"], [143, "Zeyl-uz Zeyl"],
      [149, "Zühre", 1], [180, "Zerre"], [192, "Şemme"], [204, "Onuncu Risale"], [230, "Ondördüncü Reşha"], [236, "Şu'le"], [243, "Şu'le'nin Zeyli"], [245, "Nokta"], [259, ""]],
    imankufur: [[5, ""], [13, "Birinci Söz"], [16, "İkinci Söz"], [19, "Üçüncü Söz"], [22, "Dördüncü Söz"], [25, "Beşinci Söz"], [28, "Altıncı Söz"], [34, "Yedinci Söz"], [40, "Sekizinci Söz"], [49, "Onikinci Söz"],
      [51, "Onüçüncü Söz"], [72, "Onyedinci Söz"], [93, "Yirmiüçüncü Söz"], [123, "Yirmidördüncü Söz"], [133, "Yirmibeşinci Söz"], [141, "Meyve Risalesi"], [144, "Yirmialtıncı Söz"], [149, "Otuzuncu Söz"],
      [166, "Otuzikinci Söz"], [176, "Birinci Lem'a", 4], [180, "Onyedinci Lem'a"], [190, "Yirmidördüncü Lem'a"], [197, "Birinci Mektub"], [200, "Dokuzuncu Mektub"], [204, "Yirmidokuzuncu Mektub"],
      [209, "Gençlik Rehberi"], [215, "Meyve Risalesi"], [236, "Elhüccetüzzehra"], [243, "Yirmidokuzuncu Lem'a"], [253, "Lemeat"], [269, ""]]
  };
  var DERIN = { asa: 1 };   /* Asâ-yı Mûsâ: "Birinci Kısım" yerine içindeki "6. Mes'ele" */
  var ON = { on: 10, yirmi: 20, otuz: 30 }, BIR = { birinci: 1, ikinci: 2, "üçüncü": 3, "dördüncü": 4, "beşinci": 5, "altıncı": 6, yedinci: 7, sekizinci: 8, dokuzuncu: 9, onuncu: 10, yirminci: 20, otuzuncu: 30 };
  var kucuk = function (t) { return String(t || "").toLocaleLowerCase("tr"); };
  /* "Yirmibeşinci Söz" → "25. Söz", "2.Makam" → "2. Makam" */
  function sayili(ad) {
    return String(ad).split(" ").map(function (k) {
      var t = kucuk(k), m;
      if (BIR[t]) return BIR[t] + ".";
      m = /^(on|yirmi|otuz)(.+)$/.exec(t);
      return m && BIR[m[2]] < 10 ? ON[m[1]] + BIR[m[2]] + "." : k;
    }).join(" ").replace(/^(\d+)\.(?=\S)/, "$1. ");
  }
  var harf = function (t) { return kucuk(t).replace(/[^a-zçğıöşüâîû0-9]/g, ""); };
  function maddeler(kitap, kod) {
    if (EK[kod]) return EK[kod].map(function (x) { return { s: x[0], ad: x[1], ix: x[2] || 0 }; });
    var L = [];
    (function gez(A, d) { (A || []).forEach(function (n) { L.push({ s: n.s, ad: n.ad, ix: n.ix }); if (d) gez(n.alt, d - 1); }); })(kitap.icindekiler, DERIN[kod] || 0);
    return L;
  }
  function ad(kitap, kod, s, ix) {
    var bul = null, sf = null;
    (kitap.sayfalar || []).some(function (p) { if (p.s === s) { sf = p; return true; } return false; });
    maddeler(kitap, kod).forEach(function (n) {
      if (n.s > s || (bul && n.s < bul.s)) return;
      if (n.s === s && ix != null && sf) {   /* bölüm sayfanın ortasında başlıyorsa, başlıktan önceki yer önceki bölümündür */
        var i = n.ix;
        if (i == null) { var h = harf(n.ad); i = 0; sf.m.some(function (p, k) { if (harf(p).indexOf(h) === 0) { i = k; return true; } return false; }); }
        if (i > ix) return;
      }
      bul = n;
    });
    return (bul && bul.ad && sayili(bul.ad) + (kitap.osm ? " (Osm.)" : "")) || kitap.ad;
  }
  /* Eskiden ad kutusu dokunulan kelimeyle (kelime yoksa paragrafın başıyla) doluydu: adı hâlâ öyleyse isim verilmemiştir */
  function isimsiz(kitap, x) {
    var sf = (kitap.sayfalar || []).filter(function (p) { return p.s === x.s; })[0], t = sf && sf.m[x.ix], a = String(x.ad || "").trim();
    if (!a || a === "Sayfa " + x.s) return true;
    if (!t) return false;
    if (t.trim().slice(0, 30).trim() === a) return true;
    if (/\s/.test(a)) return false;
    var re = /\S+/g, m; while ((m = re.exec(t))) if (m[0] === a && Math.abs(m.index - (x.off || 0)) < 80) return true;
    return false;
  }
  function duzelt(kitap, x) { x.bl = ad(kitap, x.kod, x.s, x.ix); if (isimsiz(kitap, x)) x.ad = x.bl; return x; }
  /* İki cildi tek kitapta duran kitaplar: her cilt kendi sayfa numarasını gösterir. Kayıtlarda ikinci cildin numarası 2000 fazladır (2045: Emirdağ 2, sayfa 45) */
  var CILT = { osemirdag: ["Emirdağ 1", "Emirdağ 2"] }, FARK = 2000;
  function cilt(kod, s) { return CILT[kod] ? +(+s > FARK) : -1; }
  function no(kod, s) { return cilt(kod, s) > 0 ? +(s - FARK).toFixed(3) : s; }
  /* on: "s. " dar yerler içindir ("2 · s. 45") */
  function sayfa(kod, s, on) { var c = cilt(kod, s); return (c < 0 ? "" : (on === "s. " ? c + 1 : CILT[kod][c]) + " · ") + (on || "Sayfa ") + no(kod, s); }
  window.HPBolum = { ad: ad, duzelt: duzelt, sayili: sayili, ciltler: CILT, FARK: FARK, cilt: cilt, no: no, sayfa: sayfa };
})();
