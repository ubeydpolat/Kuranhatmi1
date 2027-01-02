/* Hatim Panoları – okuyuş kontrolü (2026-12-29, kullanıcı istedi; 30.12.2026'da bütün okuyuculara. İşaretleme ve Claude'a yazma yalnız yöneticide, hp_key: YON. Yöneticinin yetki verdiği kişi de (HAK) işaretler; onunkiler Claude'a değil isimle yöneticiye gider, yönetici Mesajlar'da kabul ederse Claude'a iletilir): "Ses kaydınız hazır" penceresindeki
   "Okuyuşumu kontrol et". Kur'an kaydını (30.12.2026: Hizbü'l-Kur'an, Hizbü'l-Hakaik ve Tesbihat da; duaların sesleri okuyus/sesle.js ile yazıdan çıkarılır, onlarda hoca sesi yoktur) telefonun içinde dinler (okuyus/isci.js), sayfadaki ayetlerle karşılaştırır, bakılacak kelimeleri renklendirir;
   dokununca ne duyulduğu yazar, kişinin kendi sesinden o yer çalınır. Ses hiçbir yere gönderilmez.
   Bölüm (hp_okuyus_sv, kullanıcı istedi): 1 temel · 2 harfler · 3 uzatmalar · 4 tecvid; her birinde yalnız kendi hataları görünür, her hata cinsi ayrı renktir (CINS). Bölüm değişince yeniden dinlenmez.
   Pencere tam ekrandır; dokunulan kelimenin bilgisi altta ayrı durur, yazının üstüne binmez (kullanıcı istedi).
   Sonuç "yanlış" demez, "bir daha bakın" der: program yanılabilir. Dinleyicinin lisansı bu uyarının Türkçe ve Arapça, ilk kullanımdan önce ve sonra
   hep görünür olmasını, uygulamada reklam bulunmamasını ister; UYARI silinmesin.
   Geliştirme (2026-12-29, kullanıcı istedi): her uyarı "Doğru uyarı / Yanlış uyarı", uyarısız kelime "Hatayı kaçırdı" diye işaretlenir (hp_okuyus_geri);
   "İşaretleri Claude'a gönder" bunları yazı olarak talimat yoluyla iletir (HPTalimat.yolla), ses gitmez. "Gidişatım" (hp_okuyus_gidis, son 60 kayıt):
   en çok takılınan harfler ve her kayıtta 100 kelimede kaç yere bakılacağı; yanlış uyarı denenler sayılmaz.
   "Hocadan dinle" (kullanıcı istedi, aynı gün): Husarî'nin Muallim (öğretici, ağır) okuyuşu (30.12.2026'dan beri; açılmazsa Minşâvî), Quran Foundation'dan doğrudan çalınır; kelime anları da dokununca oradan sorulur.
   Şartları: kayıt ve anlar depoya/R2'ye konmaz, hoca ve kurum adı görünür, yapay zekâ eğitiminde ve ölçümünde kullanılmaz.
   Nokta nokta (kullanıcı istedi, aynı gün): yalnız o kelimenin sesi çalınır; kelimede tam o harf boyanır (harfYeri), altında nasıl okunacağı yazar (NASIL).
   "Doğrusunu dinle" (kullanıcı istedi, aynı gün: hem hafız hem yapay ses, karşılaştırılsın): gunneli kelimeyi Risale'yi okuyan yapay ses okur;
   okuyus/ses/liste.json { ses dizisi: dosya sırası }. Yalnız dinleyicinin beklenen gibi duyduğu kelimeler konmuştur (araç: okuyus-kontrolu/arac/toplu.py).
   HPOkuyus2.ac({ ses: Blob, a, b: ilk ve son sayfa, sn, ad: kitap, mt: { sayfa: yazısı } (kuran-oku: koMetin), Kur'an'da yok, on: 1 az önce kontrol modunda dinlenen kayıt, yeni(), pay(): sonuçtaki düğmeler,
   ust: kontrol modunun başlıkları (canli'nin verdiği): sonuç ayrı pencerede değil Kur'an sayfasının üstünde gösterilir, düğmeler alttaki küçük kutudadır (kullanıcı istedi, 30.12.2026). Kelime listesi yine kurulur ama görünmez; sayfadaki kelimeye dokununca oradaki düğmesine basılmış olur })
   HPOkuyus2.canli({ kapi, yer(): ekrandaki sayfa }): kontrol modu (30.12.2026, kullanıcı istedi). Kişi Kur'an sayfasından okurken arkasından dinler; okunan kelimeler ve
   bakılacak yerler sayfanın üstünde renklenir (CSS.highlights, metne dokunulmaz), üstte yalnız "Dinliyorum" şeridi durur; cinslerin sayısı bitince sonuç penceresinde tek satırdır.
   Canlı sonuç geçicidir: bitince asıl kontrol (dinlenmiş nefesler hazır olduğu için hemen) çıkar, saklanan odur. */
(function () {
  "use strict";
  if (window.HPOkuyus2) return;
  var KOK = new URL("./", document.currentScript.src).href, V = "20270103l", SS = "20270101zg", VS = "20261229b", VA = "20270102a", IS = "cmsg_01Me72JYtKRCrR1Y2HjKrJaQPFvv61f6gYb46amX2fbKRQ", ENCOK = 2400, ISK = "";   /* ENCOK: ilk 40 dakika (isci.js: SINIR) · ISK: isci yeniden istenince eki · SS: kontrolün kendisi (cekirdek, isci) değişince artar, eski sonuçta "Yeniden kontrol et" çıkar */
  var SV = [["Temel", "Atlanan, fazla ya da değişen kelime, harf ve hareke"], ["Harfler", "Birbirine karışan harfler (sin ile sad gibi) ve şedde"], ["Uzatmalar", "Çekilmeyen ya da gereksiz çekilen yerler"], ["Tecvid", "Gunne, ihfa, iklab, izhar, idgam ve kalkale"]];
  /* her bölümde hata cinsleri: [ad, renk (r1..r5), türler] */
  var CINS = [[["Harf değişmiş", 1, "harf"], ["Hareke değişmiş", 2, "hareke"], ["Yutulmuş", 3, "harf- hareke-"], ["Fazladan", 4, "harf+ hareke+ fazla"], ["Atlanmış", 5, "atla"], ["Anlaşılamayan", 4, "belirsiz"]],
    [["Karışan harf", 1, "harf"], ["Şedde eksik", 2, "sedde"], ["Şedde fazla", 3, "sedde+"]], [["Kısa kalmış", 1, "kisa"], ["Fazla uzamış", 2, "uzun"], ["Med eksik", 3, "med"]],
    [["Gunne", 5, "gunne"], ["İhfa", 2, "ihfa"], ["İklab", 4, "iklab"], ["İzhar", 2, "izhar"], ["İdgam", 1, "idgam"], ["Kalkale", 3, "kalkale"]]];
  function cins(h) { return CINS[h.sv - 1].filter(function (c) { return c[2].split(" ").indexOf(h.tur) >= 0; })[0] || CINS[0][0]; }
  var UYARI = "Bu kontrolü yapan bir yapay zekâdır, yanılabilir. Yalnız yardımcıdır, ona güvenip hüküm verilmez. Ehil ve icazetli bir hocanın yerini tutmaz; çünkü Kur'an ancak hocanın ağzından dinleyerek (müşafehe ile) öğrenilir.";
  var UYARI_AR = "هذا المعلّم القرآني نموذج ذكاء اصطناعي قد يخطئ؛ فهو للإعانة فقط ولا يُعتمد عليه، وليس بديلاً عن معلّمٍ مُتقِنٍ مُجاز؛ لأنّ القرآن لا يُؤخذ إلا بالمشافهة.";
  var AD = { "ء": "hemze", "ب": "be", "ت": "te", "ث": "peltek se", "ج": "cim", "ح": "ha (ح)", "خ": "hı", "د": "dal", "ذ": "zel", "ر": "ra", "ز": "ze", "س": "sin", "ش": "şın", "ص": "sad", "ض": "dad", "ط": "tı", "ظ": "zı", "ع": "ayn", "غ": "gayn", "ف": "fe", "ق": "kaf", "ك": "kef", "ل": "lâm", "م": "mim", "ن": "nun", "ه": "he (ه)", "و": "vav", "ي": "ye", "َ": "üstün", "ِ": "esre", "ُ": "ötre" };
  var LAT = { "ء": "'", "ب": "b", "ت": "t", "ث": "s", "ج": "c", "ح": "h", "خ": "h", "د": "d", "ذ": "z", "ر": "r", "ز": "z", "س": "s", "ش": "ş", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "'", "غ": "ğ", "ف": "f", "ق": "k", "ك": "k", "ل": "l", "م": "m", "ن": "n", "ں": "n", "۾": "m", "ه": "h", "و": "v", "ي": "y", "َ": "e", "ِ": "i", "ُ": "u" };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var YON = !!al("hp_key"), ZEL = YON ? "&zel=1" : "", HAK = false, SOR = null, BEN = null;   /* SOR, BEN: sunucuya soran ve okuyucunun adı (seskayit.js verir) */
  /* işaretleme yetkisi: son cevap telefonda durur (hp_okuyus_hak), her açılışta yeniden sorulur → değiştiyse true */
  function hakSor() {
    if (YON || !SOR || !BEN || !BEN.ad) { HAK = false; return Promise.resolve(false); }
    var im = BEN.ad + "|" + BEN.a, o = jal("hp_okuyus_hak", {}), e = HAK = o.im === im && !!o.h;
    return SOR({ op: "duyuruIsaretHak", ad: BEN.ad, a: BEN.a }).then(function (j) { if (!j || j.h === undefined) return false; HAK = !!j.h; koy("hp_okuyus_hak", JSON.stringify({ im: im, h: HAK ? 1 : 0 })); return HAK !== e; }, function () { return false; });
  }
  /* dinleyici SIMD ister (Chrome 91, iOS 16.4 ve sonrası); yoksa 38 MB boşuna inmesin */
  function calisir() { try { return !!window.Worker && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
  function ilk(s) { return (s || "").replace(/ں/g, "ن").replace(/۾/g, "م").charAt(0); }
  function latin(s) { return (s || "").replace(/َا+/g, "â").replace(/ِۦ+/g, "î").replace(/ُۥ+/g, "û").replace(/(.)\1{2,}/g, "$1$1").replace(/./g, function (c) { return LAT[c] || (/[âîû]/.test(c) ? c : ""); }); }
  /* yanlış sayılan uyarı: anlaşılamayan yer ve dönüp yeniden okunan yerde az farkla çıkan ("em", cekirdek.js; kullanıcı istedi, 01.01.2027) sayıya, rapora girmez; sayfada gri ve noktalı durur */
  function kesin(h) { return h.tur !== "belirsiz" && !h.em; }
  /* yalnız ne yapılacağı, tek kısa söz (kullanıcı istedi, 01.01.2027: "üstün okuyun", "kaf olarak okuyun"); uzun tarif sonuçta (acikla). Hafız ve Ezber modunda da bu yazar (ezber.js: konAc) */
  /* hepsi ne yapılacağını söyler, "oku" ile biter, kısadır (kullanıcı istedi, 02.01.2027: "nasıl okumam gerektiğini söylemesi lazım", "ötre oku değil ötreli oku"). r: kelimede renklenen yer; fazladan harekede doğrusunun cezim mi şedde mi olduğu oradan bilinir */
  /* fazlada, eksikte ne olduğunu söyler: "Nun fazla", "Hüm fazla", "Nun eksik", "Fazla kelime", "Başka kelime" (kullanıcı, 02.01.2027: "yazılanı oku" anlaşılmıyordu). En çok üç sesli fazlalık adıyla yazılır: ek de olsa ayrı kelime de olsa doğrudur */
  /* gizlenen nunun (ihfâ, iklâb) yerinde başka harf duyulduysa söz yine kaidedir: "Nun oku" nunu açık okutur, yanlış olur (36:5 "tenzîl", kullanıcı bildirdi, 02.01.2027). Sade'de kaide aranmaz */
  function kaideli(h) { var k = h && /^harf-?$/.test(h.tur) && tcv() && /^[ں۾]/.exec(h.ol || ""); return k ? Object.assign({}, h, { tur: k[0] === "ں" ? "ihfa" : "iklab" }) : h; }
  function buyukBas(s) { return s.charAt(0).toLocaleUpperCase("tr") + s.slice(1); }
  /* şeddeli nun ve mim ("innemâ", "summe") tutulmamış: bizim tecvidimizde adı idgam-ı misleyn mea'l-gunnedir (kullanıcı, 02.01.2027: "idgam yapmam lazım demesi gerekirdi"). Tecvide bakılmayan Sade'de şedde denir */
  function idgamli(h) { return /^([نم])\1\1/.test(h.ol || "") && tcv(); }
  function kisaSoz(h, r) { h = kaideli(h);
    var H = { "َ": "Üstünlü", "ِ": "Esreli", "ُ": "Ötreli" }, x = ilk(h.ol), a = H[x] || AD[x] || ""; a = a ? buyukBas(a) : "Yazılanı"; var b = AD[ilk(h.du)], n = (h.du || "").replace(/(.)\1+/g, "$1").replace(/َا/g, "َ").replace(/ِۦ/g, "ِ").replace(/ُۥ/g, "ُ").length; r = r ? r.textContent : "";
    switch (h.tur) {
      case "harf-": if (a !== "Yazılanı") return a + " eksik"; case "harf": case "hareke": case "hareke-": return a + " oku";
      case "hareke+": return /ّ/.test(r) ? "Şeddeli oku" : h.sonra || h.cz && !/[ًٌٍ]/.test(r) || /[ْۡ]/.test(r) ? "Cezimli oku" : b ? buyukBas(b) + " fazla" : "Fazla okundu"; case "harf+": return b ? buyukBas(b) + " fazla" : "Fazla okundu";
      case "fazla": return n > 3 ? "Fazla kelime" : n ? buyukBas(/[صضطظقغخ]/.test(h.du) ? latin(h.du) : latin(h.du).replace(/u/g, "ü").replace(/û/g, "ü")) + " fazla" : "Fazla okundu"; case "atla": return h.du ? "Başka kelime" : "Kelime atlandı";
      case "sedde": return idgamli(h) ? "İdgam yap, " + (x === "ن" ? "nunu" : "mimi") + " tut" : "Şeddeli oku"; case "sedde+": return "Şeddesiz oku"; case "kisa": return "Uzun oku"; case "uzun": return "Kısa oku"; case "med": return "Daha uzun oku";
      case "gunne": return idgamli(h) ? "İdgam yap, " + (x === "ن" ? "nunu" : "mimi") + " tut" : "Gunneli oku"; case "ihfa": return "İhfâ yap"; case "iklab": return "İklâb yap"; case "izhar": return "İzhar yap"; case "idgam": return "İdgam yap"; case "kalkale": return "Kalkale yap";   /* kaidenin adı (kullanıcı onayladı, 02.01.2027) */
    } return "Yeniden oku";
  }
  /* kutusu kapanan yanlışın üstünde kalan tek kelimelik küçük yazı; kutuda ne yazıyorsa onun kısası (kullanıcı istedi, 02.01.2027: "ikisini beraber kullanamaz mıyız", "ötre, cezim gibi daha da kısaltılabilir") */
  function etiket(h, r) { h = kaideli(h);
    var t = kisaSoz(h, r); switch (h.tur) {
      case "harf": case "harf-": t = AD[ilk(h.ol)] ? buyukBas(AD[ilk(h.ol)]) : "Yanlış"; return t.replace(/ \(.*/, "");
      case "hareke": case "hareke-": return buyukBas(AD[ilk(h.ol)] || "yanlış");
      case "sedde+": return "Şeddesiz"; case "sedde": case "gunne": return idgamli(h) ? "İdgam" : h.tur === "sedde" ? "Şedde" : "Gunne"; case "kisa": case "med": return "Uzun"; case "uzun": return "Kısa";
      case "atla": return h.du ? "Başka" : "Atlandı"; case "fazla": case "harf+": return "Fazla";
      case "hareke+": return /^Cezim/.test(t) ? "Cezim" : /^Şedde/.test(t) ? "Şedde" : "Fazla"; case "": return "Yanlış";
    } return t.replace(/ .*/, "");
  }
  /* küçük yazıların katı. L: [{ k, r: kelimenin aralığı, m: ortası (verilmezse renkli harfin üstü), h, w: kelimenin yazısı, a: sesleri }], kutu: açık kutu; altında kalan yazı gizlenir. Aynı satırdakiler üst üste binmez */
  function etiketlik(dokun) {
    var K = null, E = {}, im = "";
    return {
      ciz: function (L, kutu) {
        if (!L.length) { if (K) { K.remove(); K = null; E = {}; } return; }
        if (!K) { K = document.createElement("div"); K.id = "kmEtk"; K.setAttribute("aria-hidden", "true"); document.body.appendChild(K); }
        var o = K.getBoundingClientRect(), en = document.documentElement.clientWidth, V = {}, S = {}, kq = null; if (kutu && !kutu.hidden) { kq = kutu.getBoundingClientRect(); var kg = kutu.offsetWidth / 2, ko = (kq.left + kq.right) / 2; kq = { left: ko - kg, right: ko + kg, top: kq.bottom - kutu.offsetHeight, bottom: kq.bottom }; }   /* kutu açılırken küçükten büyür, tam boyuna bakılır */
        L.forEach(function (x) {
          var q = x.r.getBoundingClientRect(); if (!q.width) return; var id = x.h.sv + x.h.tur + x.h.y, e = E[x.k];
          if (!e || e.im !== id) { if (e) e.e.remove(); var d = document.createElement("div"), b = document.createElement("button"); if (x.w) d.innerHTML = harfHtmlU(x.w, x.a, [x.h], function () { return 1; }); b.type = "button"; b.tabIndex = -1; b.className = "r" + x.h.sv; b.textContent = etiket(x.h, d.querySelector(".rk")); if (dokun) b.onclick = function (o) { o.stopPropagation(); dokun(x.k); }; else b.style.pointerEvents = "none"; K.appendChild(b); e = E[x.k] = { e: b, im: id, w: b.offsetWidth }; }
          V[x.k] = 1; var m = x.m; if (m == null) { var A = x.h.sonra || x.h.tur === "fazla" ? null : x.a && harfAralik(x.r, x.a, [x.h]); if (A && A.length) { var c = A[0].getBoundingClientRect(); m = c.left + c.width / 2; } else m = x.h.sonra || x.h.tur === "fazla" ? q.left : q.left + q.width / 2; }   /* fazlalık kelimeden sonradır: iki kelimenin arası */
          e.m = m; e.x = m - e.w / 2; e.y = q.top - 15; var s = Math.round(q.top / 6); s = S[s - 1] ? s - 1 : S[s + 1] ? s + 1 : s; (S[s] = S[s] || []).push(e);
        });
        Object.keys(E).forEach(function (k) { if (!V[k]) { E[k].e.remove(); delete E[k]; } });
        Object.keys(S).forEach(function (s) {
          var G = S[s].sort(function (a, b) { return a.x - b.x; }), i, t; for (t = 0; t < 30; t++) { var d, oy = 0; G.forEach(function (e) { e.x = Math.max(3, Math.min(en - 3 - e.w, e.x)); }); for (i = 1; i < G.length; i++) { d = G[i - 1].x + G[i - 1].w + 3 - G[i].x; if (d > .5) { G[i - 1].x -= d / 2; G[i].x += d / 2; oy = 1; } } if (!oy) break; }
          G.forEach(function (e) { var b = e.e.style; b.left = e.x - o.left + "px"; b.top = e.y - o.top + "px"; b.setProperty("--k", Math.max(7, Math.min(e.w - 7, e.m - e.x)) + "px"); b.visibility = kq && e.x < kq.right + 2 && e.x + e.w > kq.left - 2 && e.y < kq.bottom + 8 && e.y + 20 > kq.top ? "hidden" : ""; });
        });
      },
      sil: function () { if (K) K.remove(); K = null; E = {}; }
    };
  }
  /* okurken çıkan kutunun yeri: hep kelimenin üstünde, okunmuş satırların üzerinde; yer azsa üstteki şeridin üstüne taşar, okunacak satırı hiç örtmez (kullanıcı istedi, 01.01.2027: "okumayı devam ettirmeye mani oluyor" / "hata çeşitlerinin üstüne de uzanabilir"). q: kelimenin yeri, us: başlığın boyu, kon.o: kutunun sıfır noktası */
  function kutuYer(kon, q, us) {
    var e = kon.e; e.hidden = !(q && q.width && q.bottom > us + 4); if (e.hidden) return;
    var en = document.documentElement.clientWidth, w = e.offsetWidth, m = q.left + q.width / 2, x = Math.max(8, Math.min(en - 8 - w, m - w / 2)), y = Math.max(2, q.top - e.offsetHeight - 9);
    if (!kon.o) { e.style.animation = "none"; var c = e.getBoundingClientRect(); kon.o = [c.left + scrollX, c.top + scrollY]; e.style.animation = ""; }
    e.style.left = x + scrollX - kon.o[0] + "px"; e.style.top = y + scrollY - kon.o[1] + "px"; e.querySelector(":scope > i").style.left = Math.max(16, Math.min(w - 20, m - x - 2)) + "px";
  }
  function acikla(h) { return h.em ? "<b>Emin değilim.</b> " + (h.em === 2 ? "Hızlı okurken kısalmış olabilir" : h.em === 3 ? "Burası tam anlaşılmadı" : "Burayı dönüp yeniden okumuşsunuz gibi duyuldu") + ", yanlış sayılmadı. " + acikla1(h) : acikla1(h); }
  function acikla1(h) { h = kaideli(h);
    var a = AD[ilk(h.ol)] || "", b = AD[ilk(h.du)] || "";
    switch (h.tur) {
      case "belirsiz": return "Burası iyi anlaşılamadı; bildirim sesi gibi bir ses karışmış olabilir. Yanlış sayılmadı. İsterseniz kelimeyi bir daha okuyun.";
      case "atla": return h.du ? "Bu kelimenin yerinde başka bir söz duyuldu: “" + latin(h.du) + "”." : "Bu kelime duyulmadı, atlanmış olabilir.";
      case "fazla": return "Bu kelimeden sonra yazıda olmayan bir söz duyuldu: “" + latin(h.du) + "”. Dışarıdan bir ses karıştıysa dikkate almayın.";
      case "harf": case "hareke": return "Burada <b>" + a + "</b> olmalı, <b>" + b + "</b> gibi duyuldu." + (h.tur === "harf" && NASIL[ilk(h.ol)] ? " " + NASIL[ilk(h.ol)] : "");
      case "harf-": case "hareke-": return "<b>" + a + "</b> duyulmadı, yutulmuş olabilir.";
      case "harf+": case "hareke+": return h.sonra ? "Kelimenin sonunda <b>" + b + "</b> duyuldu; yazıda yok." : "Fazladan <b>" + b + "</b> duyuldu.";
      case "sedde": return "<b>" + a + "</b> şeddeli; tek harf gibi duyuldu." + (/[نم]/.test(ilk(h.ol)) ? " Genizden, iki hareke kadar tutun" + (idgamli(h) ? " (idgam-ı misleyn mea’l-gunne)." : ".") : " Üstünde durup iki harf gibi okuyun.");
      case "sedde+": return "<b>" + a + "</b> şeddesiz; şeddeli gibi duyuldu.";
      case "kisa": return "Burası uzatılır, kısa duyuldu. İki hareke (bir elif) kadar çekin.";
      case "uzun": return "Burası uzatılmaz, uzun duyuldu.";
      case "med": return "Burada med var; daha uzun çekilmeli.";
      case "ihfa": return "Nun açık okunmaz, genizden gizlenerek iki hareke kadar tutulur.";
      case "izhar": return "Nun burada gizlenmez ve genizden tutulmaz; açık okunur, sonra boğaz harfine geçilir.";
      case "iklab": return "Nun, “m”ye çevrilip gunneyle iki hareke kadar tutulur.";
      case "idgam": return ilk(h.du) === "ن" ? "Nun ayrıca okunmaz, sonraki kelimenin başındaki <b>" + a + "</b> harfine katılır" + (/[لر]/.test(ilk(h.ol)) ? "." : "; genizden, iki hareke kadar tutulur.") : "<b>" + a + "</b> burada önceki nunu içine alır; genizden, iki hareke kadar tutulur, kısa duyuldu.";
      case "gunne": return "<b>" + a + "</b> genizden, iki hareke kadar tutularak okunur; kısa duyuldu.";
      case "kalkale": return "<b>" + a + "</b> sakin; hafifçe sarsılarak okunur.";
    } return "";
  }

  /* iki kelime arasındaki idgam ve iklab: duyulan ve doğrusu yan yana (ihfada ikisi de "n" yazılır, sesle gösterilir) */
  function siz(h) {
    if (!h.sy || !/^(idgam|iklab)$/.test(h.tur) && !/^(sedde|gunne)$/.test(h.tur)) return ""; var y = function (t) { return latin(t).replace(/^'/, ""); }, a = (y(h.sy[0]) + " " + y(h.sy[1])).trim(), b = y(h.dg); if (a.replace(" ", "") === b) return "";
    return '<p class="siz">Sizin okuyuşunuz: <b>' + esc(a) + "</b><br>Doğrusu: <b>" + esc(b) + "</b></p>";
  }

  var jal = function (k, y) { try { var v = JSON.parse(al(k)); return v && typeof v === "object" ? v : y; } catch (e) { return y; } };
  /* ---------- geri bildirim: { kayıt|sure:ayet/kelime : { c: "d" doğru uyarı | "y" yanlış uyarı | "k" kaçırdı, m: yazı, g: gönderildi } } ---------- */
  function geri(k, x) {
    var G = jal("hp_okuyus_geri", {}); var e = k.split("#")[0]; if (x === undefined) return G[k] || G[e]; rapIsr(k, x && x.c === "y" ? "y" : ""); delete G[e]; if (x) G[k] = x; else delete G[k];
    var A = Object.keys(G); if (A.length > 400) A.slice(0, A.length - 400).forEach(function (a) { delete G[a]; }); koy("hp_okuyus_geri", JSON.stringify(G));
  }
  function rapIsr(k, d) { var q = k.split(/[|#]/); if (window.HPRapor && q[2]) HPRapor.isaret(q[0], q[1], +q[2], d); }   /* okuyuş raporu (rapor.js) */
  function ekli(v, ek) { if (!YON && ek) { var e = ek(); v.w = e.w; v.a = e.a; } return v; }
  function bekleyen() { var G = jal("hp_okuyus_geri", {}); return Object.keys(G).filter(function (k) { return !G[k].g; }); }
  var gidiyor = false, KIME = function () { return YON ? "Claude'a" : "yöneticiye"; }, GITTI = function () { return YON ? "Claude'a iletiliyor. Ses gönderilmedi." : "✓ İsminizle yöneticiye gönderildi. Ses gönderilmedi."; };
  /* → true gitti, false gidemedi, yazı: sunucunun cevabı */
  function yolla() {
    var G = jal("hp_okuyus_geri", {}), K = bekleyen(), S = { d: "doğru uyarı", y: "yanlış uyarı", k: "hatayı kaçırdı" };
    if (!K.length) return Promise.resolve(false);
    if (!YON) {   /* yetkili okuyucu: en çok 60 işaret bir seferde, isimle yöneticiye */
      if (!HAK || !SOR || gidiyor) return Promise.resolve(false); K = K.slice(0, 60); gidiyor = true; var E = K.map(function (k) { return JSON.stringify(G[k]); });
      return SOR({ op: "duyuruYaz", ad: BEN.ad, a: BEN.a, isr: K.map(function (k) { var v = G[k]; return { y: k.split("|")[1], c: v.c, w: v.w || "", a: v.a || "", m: v.m, n: v.n || "" }; }) }).then(function (j) {
        if (!j || !j.ok) return j && j.error || false; var S = jal("hp_okuyus_geri", {}); K.forEach(function (k, i) { if (JSON.stringify(S[k]) === E[i]) S[k].g = 1; }); koy("hp_okuyus_geri", JSON.stringify(S)); return true;   /* giderken değiştirilen işaret bekler */
      }, function () { return false; }).then(function (r) { gidiyor = false; return r; });
    }
    if (!window.HPTalimat || !HPTalimat.yolla) return Promise.resolve(false);
    if (!HPTalimat.yolla("Okuyuş kontrolü işaretleri\nİş: " + IS + "\n" + K.map(function (k) { return "- " + k.split("|")[1] + " " + (S[G[k].c] || "yazı") + ": " + G[k].m + (G[k].n ? " · Yazdığı: " + G[k].n : ""); }).join("\n"), "Okuyuş kontrolü")) return Promise.resolve(false);
    K.forEach(function (k) { G[k].g = 1; }); koy("hp_okuyus_geri", JSON.stringify(G)); return Promise.resolve(true);
  }
  /* tekrar okuyunca doğru çıkan kelimeler */
  function duz(k, y) { var D = jal("hp_okuyus_duz", []); if (!Array.isArray(D)) D = []; if (y) rapIsr(k, "d"); if (y && D.indexOf(k) < 0) { D.push(k); koy("hp_okuyus_duz", JSON.stringify(D.slice(-300))); } return D.indexOf(k) >= 0; }
  /* ---------- gidişat ---------- */
  /* bitmiş kontrolün sonucu telefonda durur (son 3 kayıt): aynı ses yeniden açılınca bir daha dinlenmez */
  function sakla(kim, z) {
    var L = jal("hp_okuyus_son", []); if (!Array.isArray(L)) L = []; if (!z) { var b = L.filter(function (x) { return x && x.k === kim && x.z && Array.isArray(x.z.hata) && Array.isArray(x.z.kelime); })[0]; if (b) b.z.eski = b.s !== SS; return b ? b.z : null; }
    L = [{ k: kim, z: Object.assign({}, z, { hata: z.ham || z.hata, ham: undefined }), s: SS }].concat(L.filter(function (x) { return x && x.k !== kim; })).slice(0, 3);
    while (L.length) { try { localStorage.setItem("hp_okuyus_son", JSON.stringify(L)); break; } catch (e) { L.pop(); } } return z;
  }
  function gidisYaz(kim, sonuc) {
    var L = jal("hp_okuyus_gidis", []).filter(function (x) { return x.k !== kim; });
    L.push({ k: kim, z: Date.now(), n: sonuc.kelime.length, h: sonuc.hata.filter(kesin).map(function (h) { return [h.sv, h.tur, ilk(h.ol || h.du), h.v + "/" + h.i]; }) }); koy("hp_okuyus_gidis", JSON.stringify(L.slice(-60)));
  }
  function gidis(sv) {
    var L = jal("hp_okuyus_gidis", []), G = jal("hp_okuyus_geri", {}), T = {}, S = []; if (!L.length) return "";
    L.forEach(function (x) {
      var Y = {}; x.h.forEach(function (h) { var g = G[x.k + "|" + h[3] + "#" + sv] || G[x.k + "|" + h[3]]; if (h[0] !== sv || g && g.c === "y") return; Y[h[3]] = 1; if (AD[h[2]] && h[1] !== "fazla" && h[1] !== "atla") T[h[2]] = (T[h[2]] || 0) + 1; });
      S.push([x.z, x.n, Object.keys(Y).length]);
    });
    var A = Object.keys(T).sort(function (a, b) { return T[b] - T[a]; }).slice(0, 5);
    return "<details class='gd'><summary>Gidişatım: " + SV[sv - 1][0] + "</summary>" + (A.length ? "<p>En çok bakılacak yer çıkanlar: " + A.map(function (h) { return "<b>" + AD[h] + "</b> (" + T[h] + ")"; }).join(", ") + ".</p>" : "") +
      "<ul>" + S.slice(-6).reverse().map(function (x) { return "<li>" + new Date(x[0]).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + ": " + x[1] + " kelimede " + x[2] + " yer" + (x[1] >= 20 ? " (100 kelimede " + Math.round(x[2] / x[1] * 100) + ")" : "") + "</li>"; }).join("") + "</ul></details>";
  }

  /* ---------- harfin kelimedeki yeri: beklenen sesin (k) her karakteri yazıda (w) hangi harfe düşer; -1 bulunamadı, bütün kelime boyanır ---------- */
  var HK = /[ء-غف-يٱ-ۓ]/, SES = "َُِ", UZN = "اۥۦ";
  var NRM = { "ں": "ن", "۾": "م", "ی": "ي", "ى": "ي", "ک": "ك", "ھ": "ه", "ہ": "ه" };
  function kume(w) { var o = []; [].forEach.call(w, function (c) { if (HK.test(c) && !/[ۖ-ۭ]/.test(c) || !o.length) o.push(c); else o[o.length - 1] += c; }); return o; }
  /* ---------- Osman Taha yazısı: Kur'an sayfasıyla aynı (kuran-oku: uyarla, yeh, vakf). Harfler altta, harekeler üstteki katmanda ---------- */
  var VK = { "\u0615": "ط", "\u0617": "ز", "\u08d5": "ص", "\u08d6": "ع", "\u08d7": "ق", "\u08de": "قف", "\u06d8": "م", "\u06dc": "س" };
  function osman(w) {
    return w.replace(/[\u08d1\u08d2]/g, "").replace(/\u0640\u0654/g, "\u0626").replace(/\u06dc([\u064b-\u0652]*\u0627)/g, "$1\u06dc")
      .replace(/\u06cc(?=[\u064b-\u065f\u0670\u06d6-\u06ed\u08d0-\u08ff]*[\u0620-\u064a\u066e-\u06d3\u06fa-\u06fc])/g, "\u064a").replace(/\u06cc/g, "\u0649").replace(/\u06eb/g, "\u06ec");
  }
  function harfHtml(c) {   /* bir harf ve işaretleri; durak işaretleri kırmızı, ayrı kutuda */
    var a = /\u08d9/.test(c); c = esc(c).replace(/\u08d9/g, ""); if (a) c = c.replace(/^[^\u0615\u0617\u06d6-\u06dc\u08d5-\u08de]+/, function (h) { return '<span class="alti' + (/\u064d/.test(h) ? " es" : "") + '">' + h + "</span>"; });
    return c.replace(/([\u06d9\u06da](?=[\u06d9\u06db]))?([\u0615\u0617\u06d8-\u06dc\u08d5-\u08d7\u08de])(?=([\u0615\u0617\u08d5-\u08d7\u08de\u06d8])?)/g, function (m, o, h, k) {
      var K = function (n, x) { return '<span class="drk' + n + '"><i>' + x + "</i></span>"; }, V = VK[h] && '<span class="vakf">' + VK[h] + "</span>";
      return (o ? K("", o) : "") + (h === "\u06d8" ? K(" mm", V) : h === "\u06dc" ? K(k ? " sk" : "", V) : V || K(o ? " iki" : "", h));
    });
  }
  function ikiKat(h) { return '<span class="ot">' + h + '<span class="ov" aria-hidden="true">' + h + "</span></span>"; }
  function uyar(t, c, i) {   /* 0 = uyuyor */
    var b = NRM[c[0]] || c[0];
    if (t.uz) return t.c === "ا" ? (b === "ا" || b === "آ" || b === "ٱ" ? 0 : /[ٰٓ]/.test(c) ? /[ويىـئ]/.test(b) ? .1 : 2 : b === "ي" || b === "و" ? .3 : 9) : t.c === "ۥ" ? (b === "و" ? 0 : 9) : b === "ي" ? 0 : 9;
    if (b === t.c) return t.iki && !/ّ/.test(c) ? .35 : 0;   /* şeddeli ses şeddeli harfin yeridir: "Allah"ta iki lâmdan ikincisi (kullanıcı bildirdi, 02.01.2027) */
    if (t.c === "ء") return "أإؤئآ".indexOf(b) >= 0 ? 0 : b === "ا" || b === "ٱ" ? .1 : /[ٕٔ]/.test(c) ? .1 : 9;
    if (b === "ة" && (t.c === "ت" || t.c === "ه")) return 0;
    if (t.c === "م" && t.g && b === "ن") return 0;
    if (t.sn && b === "ن") return .3;   /* idgam: nun sonraki harfe dönmüş */
    if ((t.c === "ن" || t.g) && /[ً-ٍ]/.test(c)) return .2;
    return 9;
  }
  function nunYeri(C) { for (var i = C.length - 1; i >= 0; i--) if (/[نً-ٍ]/.test(C[i])) return i; return -1; }   /* idgamda okunmayan nun ya da tenvin */
  function harfYeri(k, w) {   /* k: kelimenin beklenen sesi; dönen: k'nin her karakteri için küme sırası */
    var C = kume(w), T = [], i, j, Y = [];
    for (i = 0; i < k.length; i++) { var c = k[i], n = NRM[c] || c, s = T[T.length - 1]; if (SES.indexOf(c) >= 0 || !/[ء-يں۾ۥۦ]/.test(c)) { if (s) s.b = i; continue; } if (s && s.c === n && k[i - 1] === c) { s.b = i; if (!s.uz && !s.g) s.iki = 1; continue; } T.push({ c: n, son: c, g: c === "۾" ? 1 : 0, uz: UZN.indexOf(c) >= 0, a: i, b: i }); }
    if (T.length && SES.indexOf(k[k.length - 1]) < 0) T[T.length - 1].sn = 1;
    var n1 = T.length, m = C.length, M = [], N = [];
    for (i = 0; i <= n1; i++) { M[i] = []; N[i] = []; for (j = 0; j <= m; j++) { if (!i && !j) { M[0][0] = 0; continue; } var e = 1e9, y = 0, v;
      if (i && j && (v = M[i - 1][j - 1] + uyar(T[i - 1], C[j - 1])) < e) { e = v; y = 1; }
      if (j && (v = M[i][j - 1] + .3) < e) { e = v; y = 2; }
      if (i && (v = M[i - 1][j] + (T[i - 1].uz ? .5 : j && /[ً-ٍ]/.test(C[j - 1]) && (T[i - 1].c === "ن" || T[i - 1].g || T[i - 1].sn) ? .2 : 1.2)) < e) { e = v; y = 3; }
      M[i][j] = e; N[i][j] = y; } }
    var kotu = 0; i = n1; j = m; while (i || j) { var q = N[i][j]; if (q === 2) { j--; continue; } T[i - 1].k = Math.max(0, j - 1); if (q === 3 && !T[i - 1].uz && !/[ً-ٍ]/.test(C[j - 1] || "")) { kotu++; T[i - 1].k = -1; } i--; if (q === 1) j--; }
    T.forEach(function (t) { for (var x = t.a; x <= t.b; x++) Y[x] = t.k; }); return { C: C, Y: Y, kotu: kotu };
  }
  /* iki kelime arasındaki kaidede öbür kelimenin harfi: sakin nun ya da tenvin (yoksa son harf), sonraki kelimede ilk harf */
  function esi(h) { return { sv: h.sv, tur: h.tur, ol: h.ol, du: h.du, f: h.f, v: h.v, i: h.i + h.bag, yer: h.bag > 0 ? "ilk" : "son" }; }
  function sonHarf(C) { var n = nunYeri(C), i = C.length - 1; while (i > 0 && !HARF.test(C[i])) i--; return n >= i - 1 && n >= 0 ? n : i; }
  /* hataların kelimedeki harfleri: { küme sırası: hata }; hiçbirinin yeri belli değilse null, bütün kelime işaretlenir */
  function yerler(w, k, L) {
    var E = harfYeri(k || "", w), S = {};
    L.forEach(function (h) { var y = h.sonra ? -1 : h.yer ? h.yer === "ilk" ? 0 : sonHarf(E.C) : h.tur === "idgam" && ilk(h.du) === "ن" ? nunYeri(E.C) : h.y == null || h.tur === "atla" || h.tur === "fazla" ? -1 : E.Y[h.y]; if (y >= 0 && !S[y]) S[y] = h; });
    return Object.keys(S).length ? S : null;
  }
  /* aynısı sayfadaki kelimede (kelimeler()'in verdiği aralık r): yalnız o harflerin aralıkları ya da null */
  function harfAralik(r, k, L) {
    var kap = r.commonAncestorContainer, t = "", Y = [], d = kap.nodeType === 3 ? kap : null, w = d ? null : document.createTreeWalker(kap, NodeFilter.SHOW_TEXT);
    while (d || w && (d = w.nextNode())) { if (r.intersectsNode(d) && !d.parentNode.closest(".no,.drk,.vakf")) for (var i = d === r.startContainer ? r.startOffset : 0, n = d === r.endContainer ? r.endOffset : d.data.length; i < n; i++) { t += d.data[i]; Y.push([d, i]); } if (!w) break; d = null; }
    var o = [], b = 0, e = r.endContainer, n1 = r.endOffset, son = L.some(function (h) { return h.sonra; }) && e.nodeType === 3 && /^\s/.test(e.data.slice(n1)); if (son) { var bs = document.createRange(); bs.setStart(e, n1); bs.setEnd(e, n1 + 1); o.push(bs); }   /* fazla harf kelimenin sonundaysa oradaki boşluk işaretlenir (kullanıcı istedi, 31.12.2026) */
    var S = yerler(t, k, L.some(function (h) { return h.sonra; }) && !son ? L.map(function (h) { return h.sonra ? { tur: h.tur, sv: h.sv, y: h.y } : h; }) : L); if (!S) return o.length ? o : null;
    kume(t).forEach(function (c, x) { if (S[x]) { var q = document.createRange(), a = Y[b], z = Y[b + c.length - 1]; q.setStart(a[0], a[1]); q.setEnd(z[0], z[1] + 1); o.push(q); } b += c.length; }); return o;
  }
  /* yazıda (hafız modu): hatalı harf <u> içinde, yeri belli değilse bütün kelime; sondaki durak işareti dışarıda kalır */
  function harfU(w, k, L) {
    var S = L && L.length ? yerler(w, k, L) : null; if (!S) return "<u>" + esc(w) + "</u>";
    return kume(w).map(function (c, x) { if (!S[x]) return esc(c); var m = /^([^]*?)([\u0615\u0617\u06d6-\u06dc\u08d5-\u08de]*)$/.exec(c); return '<u class="hf">' + esc(m[1]) + "</u>" + esc(m[2]); }).join("");
  }
  /* Osman Taha yazısıyla kelime; hatalı harf renkli <i> içinde, yeri bulunamazsa bütün kelime. renk(h): 1-5 */
  /* lâm-elif Kur'an sayfasındaki gibi tek şekil kalır (01.01.2027, kullanıcı istedi). Şeklin içindeki tek harf yazı tipiyle boyanamaz: üstüne renkli ikizi konur, o harfin kolu dışında kalan yeri kesilir (.lk; kesim yerleri bicim()'de). h1, h2: lâmın ve elifin hatası; bag: önceki harfe bitişik mi */
  function lamElif(a, b, bag, h1, h2, renk) {
    var m = /^([^\u0615\u0617\u06d6-\u06dc\u08d5-\u08de]*)([^]*)$/.exec(b), iz = function (c) { return c.slice(1).replace(/[^\u064b-\u065f\u0670]/g, ""); }, ikiz = esc((bag ? "\u200d" : "") + a.replace(/[\u0615\u0617\u06d6-\u06dc\u08d5-\u08de]/g, "") + m[1]), i1 = iz(a), i2 = iz(m[1]);
    var kat = function (h, n) { if (!h) return ""; var c = ' class="rk r' + renk(h); return '<span class="lk k' + n + (bag ? " bg" : "") + (i1 && i2 ? "" : (n === 1 ? i1 : i2) ? " hp" : " yk") + '" aria-hidden="true"><span><i' + c + ' zm"></i><i' + c + ' hr">' + ikiz + "</i></span></span>"; };
    return '<span class="la">' + harfHtml(a) + harfHtml(m[1]) + kat(h1, 1) + kat(h2, 2) + "</span>" + harfHtml(m[2]);
  }
  function harfHtmlU(w, k, L, renk) {
    w = osman(w); return harfHtmlS(w, L && L.length ? yerler(w, k, L) : {}, (L || []).filter(function (h) { return h.sonra; })[0], L, renk);
  }
  function harfHtmlS(w, S, bos, L, renk) {   /* w: osman() yazısı, S: { harf kümesinin sırası: hata } */
    var A = kume(w), ic = function (h, t) { return '<i class="rk r' + renk(h) + '">' + t + "</i>"; };
    return ikiKat((!S && !bos ? ic(L[0], A.map(harfHtml).join("")) : A.map(function (c, x) {
      if (c[0] === "ل" && !(x && A[x - 1][0] === "ك") && A[x + 1] && /^[اأإآٱ]/.test(A[x + 1])) return lamElif(c, A[x + 1], x > 0 && !/^[اأإآٱدذرزوؤةىء]/.test(A[x - 1]), S && S[x], S && S[x + 1], renk);
      if (x && A[x - 1][0] === "ل" && !(x > 1 && A[x - 2][0] === "ك") && /^[اأإآٱ]/.test(c)) return "";
      return S && S[x] ? ic(S[x], harfHtml(c)) : harfHtml(c); }).join("")) + (bos ? ic(bos, "\u00a0\u00a0") : ""));
  }
  /* okuyuş raporu (rapor.js; 01.01.2027, kullanıcı istedi: rapordaki kelimeler aynı yazıyla, yanlış harf renkli, istenirse dinlensin). Raporda kelimenin yeri ve sesi bilinmez, gereken burada çıkarılıp saklanır:
     { s: yanlış harfin sırası (-2: kelimeden sonra), b: kaide komşu kelimeyleyse ±1, w: o kelime, e: ondaki harf, a: açıklama, h: hocada [ayet, ilk, son kelime, ayetin kelime sayısı], t: kişinin kaydında [baş, son] saniye } */
  function rapEk(h, a, W, t) {
    var x = { a: acikla(h).replace(/<[^>]+>/g, "") }, w = W[h.i], S = w ? yerler(osman(w), a.k[h.i], [h]) : null, j = h.i + (h.bag || 0), E, q = a.dua && !a.of ? null : a.of ? [a.of.a, a.of.n] : [a, 0], n = function (i) { return q[1] + a.k.slice(0, i).filter(Boolean).length; };
    if (S) x.s = +Object.keys(S)[0]; else if (h.sonra || h.tur === "fazla") x.s = -2;
    if (h.bag && W[j]) { x.b = h.bag; x.w = W[j]; E = yerler(osman(W[j]), a.k[j], [esi(h)]); if (E) x.e = +Object.keys(E)[0]; } else j = h.i;
    if (q) x.h = [q[0].ay || q[0].v, n(Math.min(h.i, j)), n(Math.max(h.i, j)), q[0].k.filter(Boolean).length]; if (t) x.t = [Math.round(t[0] * 100) / 100, Math.round(t[1] * 100) / 100]; return x;
  }
  /* rapordaki kelime: kaide iki kelime arasındaysa ikisi yan yana. x yoksa boyasız */
  function rapHtml(w, x, sv) {
    var h = { sv: sv || 3 }, r = function () { return h.sv; }, bir = function (w, s) { var S = {}; if (s >= 0) S[s] = h; return harfHtmlS(osman(w), s === undefined ? null : S, s === -2 ? h : null, [h], r); };
    if (!x) return bir(w, -1); var a = bir(w, x.s === undefined && x.w && x.e !== undefined ? -1 : x.s); if (!x.w) return a; var b = bir(x.w, x.e === undefined ? -1 : x.e); return x.b < 0 ? b + " " + a : a + " " + b;
  }
  /* mahreç tarifleri kısa ve sade; ayrıntısı hocadan alınır */
  var NASIL = { "ض": "Dilin yan kenarı üst azı dişlerine değer, ses kalındır.", "ظ": "Dil ucu üst ön dişlerin ucuna değer, ses kalındır.", "ذ": "Dil ucu üst ön dişlerin ucuna değer, ses incedir.", "ث": "Dil ucu üst ön dişlerin ucuna değer, ses ince ve üflemelidir.", "ص": "Sin gibi çıkar ama kalındır, dilin arkası yükselir.", "س": "İnce ve ıslıklıdır.", "ز": "Sin gibi çıkar ama titreşimlidir, incedir.", "ط": "Dil ucu üst ön dişlerin köküne değer, ses kalındır.", "ت": "Dil ucu üst ön dişlerin köküne değer, ses incedir.", "د": "Dil ucu üst ön dişlerin köküne değer, ses incedir.", "ع": "Boğazın ortasından, sıkılarak çıkar.", "ح": "Boğazın ortasından, hışırtısız ve nefesli çıkar.", "ه": "Göğse yakın, boğazın dibinden hafifçe çıkar.", "ء": "Boğazın dibinden, sesi kesip bırakarak çıkar.", "غ": "Boğazın ağza yakın yerinden, titreşimli ve kalın çıkar.", "خ": "Boğazın ağza yakın yerinden, hırıltılı ve kalın çıkar.", "ق": "Dilin en dibi üst damağa değer, ses kalındır.", "ك": "Kafın biraz önünden çıkar, ses incedir.", "م": "Dudaklar kapanarak çıkar.", "ب": "Dudaklar kapanıp açılarak çıkar.", "ف": "Üst ön dişler alt dudağın içine değer.", "و": "Dudaklar yuvarlanarak çıkar, birbirine değmez.", "ن": "Dil ucu üst diş etine değer, ses genizden gelir.", "ل": "Dil ucu üst diş etine değer.", "ر": "Dil ucu üst diş etine değip titrer." };

  /* ---------- yapay sesin okuyuşu: kelimenin tek başına okunuşu aranır (say.py: norm ile aynı kural) ---------- */
  var YS = null;
  function yapayListe() { return YS || (YS = fetch(KOK + "okuyus/ses/liste.json?v=" + VS).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function () { YS = null; return {}; })); }
  function tekBasina(k, w) {
    k = (k || "").replace(/[\u0687\u06EA\u0640\u0672\u0619\u06DC]/g, ""); if (!/^[اٱ]/.test(w)) k = k.replace(/^([نميولر])\1+/, "$1");
    k = k.replace(/([اۥۦ])\1+$/, "$1$1").replace(/[ں۾]+$/, "ن").replace(/([اۥۦ])\1+([ب-ي])$/, "$1$1$2"); return /([ء-ي])\1$/.test(k) && !/[اۥۦ]$/.test(k) ? "" : k;
  }

  /* ---------- tekrar okuma: tek kelimede beklenen ses. Komşusuna bağlı kaide (ihfa, idgam, kelimeler arası med, vasıl) tek başına duyulmaz, o zaman komşu kelimeyle birlikte okutulur ---------- */
  function tekrarYeri(a, i, once) {   /* a: { k: sesler, W: yazılar }, once: bir önceki kelimeyle birlikte (hafız modu) → { W: okunacak yazılar, k: sesler, h: aranan kelimenin sırası, e: başa eklenen ses sayısı } */
    var k = a.k[i], w = a.W[i], x = i, y = i, e = 0, vasil = /^[اٱ](?![َُِٓ])/.test(w) && !/^ء/.test(k), al = vasil && /^[اٱ]ل/.test(w);
    if (vasil && !al || !vasil && (/^([ب-ي])\1/.test(k) || i && a.k[i - 1] && (/([ب-ي])\1$/.exec(a.k[i - 1]) || [])[1] === k.charAt(0))) { x = i - 1; while (x > 0 && !a.k[x]) x--; if (x < 0 || !a.k[x]) x = i; }
    if (once) {   /* baştaki kelime de tek başına başlanabilir olsun: vasıl hemzesi ya da önceki nundan gelen idgamla başlıyorsa bir kelime daha geriden */
      var geri = function (j) { do j--; while (j > 0 && !a.k[j]); return j >= 0 && a.k[j] ? j : -1; }, vs = function (j) { return /^[اٱ](?![َُِٓ])/.test(a.W[j]) && !/^ء/.test(a.k[j]); }, j = x === i ? geri(i) : x, n = 0; if (j >= 0) x = j;
      while (n++ < 2 && (vs(x) ? !/^[اٱ]ل/.test(a.W[x]) : /^([ب-ي])\1/.test(a.k[x])) && (j = geri(x)) >= 0) x = j;
      vasil = vs(x); al = vasil && /^[اٱ]ل/.test(a.W[x]);
    }
    if (i < a.k.length - 1 && (/([نً-ٍ])[ْۙۚۖۗۜ]?$/.test(w) && /^([يومنلر])\1/.test(a.k[i + 1] || "") || /(([اۥۦنم])\2\2|[ں۾]|([ب-ي])\3)$/.test(k))) { y = i + 1; while (y < a.k.length - 1 && !a.k[y]) y++; }
    var K = a.k.slice(x, y + 1); if ((once || x === i) && vasil) { K[0] = (al ? "ءَ" : "ءِ") + K[0]; e = 2; }
    if (y < a.k.length - 1) K[K.length - 1] = K[K.length - 1].replace(/([اۥۦ])\1+$/, "$1$1");   /* durunca sondaki uzun harf iki hareke */
    return { W: a.W.slice(x, y + 1), k: K, h: i - x, e: e };
  }
  /* mikrofon: konuşma bitince (1,2 sn sessizlik) ya da 9 saniyede kendiliğinden durur → { son: Promise(blob | null), dur(), birak() } */
  function dinleyen() {
    var akis = null, kayit = null, ctx = null, z = 0, P = [], bitti = false, coz, yok, son = new Promise(function (a, b) { coz = a; yok = b; });
    function kapat() { clearInterval(z); if (akis) akis.getTracks().forEach(function (t) { t.stop(); }); if (ctx) ctx.close().catch(function () {}); akis = ctx = null; }
    function dur() { if (bitti) return; bitti = true; if (kayit && kayit.state !== "inactive") kayit.stop(); else { kapat(); coz(null); } }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {}
    navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (a) {
      akis = a; if (bitti) { kapat(); return; }
      kayit = new MediaRecorder(a); kayit.ondataavailable = function (e) { if (e.data && e.data.size) P.push(e.data); };
      kayit.onstop = function () { kapat(); coz(P.length ? new Blob(P, { type: kayit.mimeType || "" }) : null); }; kayit.start();
      var t0 = Date.now(), ses = 0, sus = 0, en = 0; if (!ctx) { setTimeout(dur, 5000); return; } ctx.resume().catch(function () {});
      var n = ctx.createAnalyser(), v = new Float32Array(n.fftSize = 2048), dip = 1; ctx.createMediaStreamSource(a).connect(n);
      z = setInterval(function () {
        n.getFloatTimeDomainData(v); var t = 0; for (var i = 0; i < v.length; i++) t += v[i] * v[i]; t = Math.sqrt(t / v.length); if (Date.now() - t0 > 150) dip = Math.min(dip, t); en = Math.max(en, t);
        if (t > Math.max(.004, dip * 4, en * .12)) { ses += 50; sus = 0; } else sus += 50;
        if (ses >= 200 && sus >= 1200 || Date.now() - t0 > 9000) dur();
      }, 50);
    }).catch(function (e) { kapat(); bitti = true; yok(e); });
    return { son: son, dur: dur, birak: function () { P = []; bitti = true; if (kayit && kayit.state !== "inactive") { kayit.onstop = null; kayit.stop(); } kapat(); coz(null); } };
  }

  /* ---------- sesli anlatma: her cümle ayrı ses (okuyus/anlat, yapay ses); anahtarlar cum.py ile aynı: o- olmalı, d- gibi duyuldu, n- mahreci, y- yutulmuş, f- fazladan, s- p- şedde, g- gunne, q- kalkale ---------- */
  var AS = null;
  function anlatListe() { return AS || (AS = fetch(KOK + "okuyus/anlat/liste.json?v=" + VA).then(function (r) { if (!r.ok) throw 0; return r.json(); }).catch(function (e) { AS = null; throw e; })); }
  function cumleler(h) { h = kaideli(h);
    var a = ilk(h.ol), b = ilk(h.du); if (h.em) return ["anlasilmadi"];
    switch (h.tur) {
      case "harf": return ["o-" + a, "d-" + b, "n-" + a];
      case "hareke": return ["o-" + a, "d-" + b];
      case "harf-": case "hareke-": return ["y-" + a];
      case "harf+": case "hareke+": return ["f-" + b];
      case "sedde": return ["s-" + a]; case "sedde+": return ["p-" + a];
      case "gunne": return ["g-" + a]; case "kalkale": return ["q-" + a]; case "belirsiz": return ["anlasilmadi"];
    } return [h.tur];   /* atla fazla kisa uzun med ihfa iklab izhar idgam */
  }

  /* ---------- hocanın okuyuşu: { url, S: [[baş, son] ms …] | null }. "يا" bizde ayrı kelime (sesi boş), onlarda sonrakine bitişik ---------- */
  var HOCA = {}, HI = 0, HOCALAR = [[12, "Mahmûd Halîl el-Husarî (öğretici okuyuş)"], [9, "Muhammed Sıddîk el-Minşâvî"]];
  function hocaVar(a) { return !a.dua || !!a.of || !!(EV && EV.ses); }   /* duanın sesi yalnız Nur Penceresi kaydı olan bölümlerde var */
  function hoca(a) {
    if (a.dua && !a.of) return EV && EV.ses ? nur(a) : Promise.reject(new Error("yok"));
    if (a.of) return hoca(a.of.a).then(function (h) { return { url: h.url, S: h.S.slice(a.of.n) }; });   /* ayetin bir parçası */
    if (a.ay) return hoca({ v: a.ay, k: a.k });
    if (HOCA[a.v]) return HOCA[a.v];
    HOCA[a.v] = fetch("https://api.quran.com/api/v4/verses/by_key/" + a.v + "?words=true&audio=" + HOCALAR[HI][0]).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var u = j.verse.audio.url, n = j.verse.words.filter(function (w) { return w.char_type_name === "word"; }).length, S = [], D = a.k.filter(Boolean).length;
      (j.verse.audio.segments || []).forEach(function (x) { if (x.length > 3 && x[3] - x[2] >= 150) S[+x[0]] = [+x[2], +x[3]]; });
      return { url: u.indexOf("//") === 0 ? "https:" + u : "https://verses.quran.com/" + u, S: D === n ? S : [] };
    }).catch(function (e) { delete HOCA[a.v]; throw e; });
    return HOCA[a.v];
  }

  /* ---------- Hizbü'l-Kur'an, Hizbü'l-Hakaik (Cevşen), Tesbihat sayfalarında (kuran-oku: koEv; 31.12.2026) ----------
     Orada sonuç da takip de ekrandaki yerlerle (.ay) çalışır: v = data-v'nin adı ("0:12"), ay: ayetse "sure:ayet". Kayıttan sonra pencerede açılan kontrol ise sayfanın yazısıyla (metinden) */
  var EV = window.koEv || null;
  /* Nur Penceresi'nin okuyuşu (kaynak yazmak şartıyla izinli, 31.12.2026: adını kaldırma). Kelimelerin başladığı saniyeler takip.js ile aynı dosyada; telefonda inmişse oradan, yoksa kaynağından yalnız o yer çalınır */
  var NUR = null, NURB = {};
  function nur(a) {
    NUR = NUR || fetch(EV.ses.url).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var B = EV.ses.bol ? j[EV.ses.bol] : j, T = {}; B.z.forEach(function (z, i) { if (!T[z[0]]) T[z[0]] = { z: z, s: B.z[i + 1] ? B.z[i + 1][1] : 1e9 }; });
      return (window.caches ? caches.open(EV.ses.bol ? "hp-tesbihat" : "hp-cevsen").then(function (c) { return c.match(B.ses); }).then(function (y) { return y && y.blob(); }).catch(function () {}) : Promise.resolve()).then(function (b) { return { T: T, url: b ? URL.createObjectURL(b) : B.ses }; });
    }).catch(function (e) { NUR = null; throw e; });
    return NUR.then(function (n) {
      if (NURB[a.v]) return NURB[a.v]; var q = n.T[EV.ses.bol ? a.no : koHzYer(a.no)], S = [], bas = null; if (!q || q.z.length - 1 !== a.k.length) return { url: n.url, S: [], akis: 1 };   /* okunmayan ya da kelime sayısı tutmayan yer */
      a.k.forEach(function (k, i) { var t = q.z[i + 1], s = q.z[i + 2] || q.s; if (bas === null) bas = t; if (!k) return; S.push([bas * 1000, Math.min(s - .06, t + (i === a.k.length - 1 ? 3 : 6)) * 1000]); bas = null; });
      return NURB[a.v] = { url: n.url, S: S, akis: 1 };
    });
  }
  function yalin(t) { return t.replace(/[^\u0621-\u064a\u0671-\u06d3]/g, "").replace(/\u0640/g, "").replace(/[أإآٱ]/g, "ا").replace(/[یى]/g, "ي").replace(/ک/g, "ك"); }
  /* ekrandaki yerler: dua yazısı kuran-oku'daki kmDua gibi cümlelere ayrılır, cümle birkaç yere yayılsa da bütün olarak sese çevrilip kelimeleri yerlerine dağıtılır.
     { v, no, p, k: sesler, y, dua, ay, of: { a: ayetin bütünü, n: atlanan kelime }, n: numarası, z: sayılan zikir, d: içinde durulabilecek kelimeler } */
  function evYer(a, b) {
    var L = EV.yerler(), i0 = L.findIndex(function (u) { return u.p >= a; }), i1 = i0, C = {}, Y = {}, iste = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("inmedi"); return r.json(); }); };
    if (i0 < 0) return Promise.resolve([]); while (i1 < L.length && L[i1].p <= b) i1++; var dua = function (i) { return L[i] && !L[i].v && !L[i].bit; }, j0 = i0, j1 = i1; while (dua(j0 - 1)) j0--; while (dua(j1 - 1) && L[j1]) j1++;
    L = L.slice(j0, j1); L.forEach(function (u) { if (u.v && u.p >= a && u.p <= b) u.c.forEach(function (c) { C[c] = 1; }); });
    return Promise.all([sesleAl()].concat(Object.keys(C).map(function (c) { var n = ("0" + c).slice(-2); return Promise.all([iste(KOK + "../kuran-oku/veri/" + n + ".json"), iste(KOK + "okuyus/" + n + ".json?v=" + V)]).then(function (z) { z[0].forEach(function (s) { var v = s[0] + ":" + s[1], k = z[1][v]; if (k) Y[v] = { v: v, k: k.split("|"), y: s[4] }; }); }); }))).then(function () {
      var O = [], cum = [], kapa = function () {   /* cümle bitti: sesi bulunur, kelimelere dağılır */
        if (!cum.length) return; var ok = !cum.some(function (x) { return x.s; }), k = ok ? HPSesle(cum.map(function (x) { return x.w; }).join(" ")) : []; if (ok && k.length !== cum.length) k = [];
        cum.forEach(function (x, i) { x.o.k[x.i] = k[i] || ""; }); var s = cum[cum.length - 1]; s.o.d.push(s.i); cum = [];
      };
      L.forEach(function (u) {
        var o = { v: Math.floor(u.no / 1000) + ":" + u.no % 1000, no: u.no, p: u.p, k: [], n: u.n || 0, z: u.z, d: [] };
        if (u.v && !u.yp) { var q = Y[u.v]; if (q) { o.k = q.k; o.y = q.y; o.ay = u.v; o.d = durakli(q.y, q.k); O.push(o); } return; }
        var W = []; o.dua = 1; if (u.v) { o.n = +u.v.split(":")[1]; }
        (u.yp || u.y).split(/([،۝\uE001\uE002\uE005﴾]| \*)/).forEach(function (t, x) {
          if (x % 2) return kapa(); var s = /\uE004/.test(t);
          t.replace(/[{}\u200c\u0640](?!\u0654)/g, "").replace(/[^\u0621-\u065f\u0670-\u06d3\u0615\u0617\u06d6-\u06ed\u08d1-\u08de]+/g, " ").trim().split(" ").forEach(function (w) { if (!HARF.test(w)) return; cum.push({ o: o, i: W.length, w: w, s: s }); W.push(w); o.k.push(""); });
        }); if (u.bit || u.yp) kapa(); o.y = W.join(" "); if (!W.length) return;
        if (u.yp && (q = Y[u.v])) { var A = q.y.split(" ").filter(function (w) { return HARF.test(w); }).map(yalin), B = W.map(yalin); for (var i = 0; i + B.length <= A.length; i++) if (B.every(function (w, n) { return w === A[i + n]; })) { o.of = { a: q, n: q.k.slice(0, i).filter(Boolean).length }; break; } }
        O.push(o);
      }); kapa();
      O.forEach(function (o) { if (o.dua) o.d = o.d.filter(function (i) { return i < o.k.length - 1; }); }); return O.filter(function (o) { return o.p >= a && o.p <= b && o.k.some(Boolean); });
    });
  }

  /* ---------- sayfalardaki ayetler ---------- */
  var HARF = /[\u0621-\u064a\u0671-\u06d3]/;
  function ayetler(a, b) {
    if (EV) return evYer(a, b);
    var c0 = Math.max(1, Math.floor((Math.max(1, a) - 1) / 20)), c1 = Math.min(30, Math.floor((b - 1) / 20) + 2), J = [], c;   /* cüz sınırı sayfaya tam uymaz: komşu cüzlere de bakılır */
    var iste = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("inmedi"); return r.json(); }); };
    for (c = c0; c <= c1; c++) { var n = ("0" + c).slice(-2); J.push(Promise.all([iste(KOK + "../kuran-oku/veri/" + n + ".json"), iste(KOK + "okuyus/" + n + ".json?v=" + V)])); }
    return Promise.all(J).then(function (L) {
      var o = [];
      L.forEach(function (z) { z[0].forEach(function (s) { if (s[2] < a || s[2] > b) return; var v = s[0] + ":" + s[1], k = z[1][v]; if (k) o.push({ v: v, k: k.split("|"), y: s[4], p: s[2] }); }); });
      return o;
    });
  }
  /* Hizb, Cevşen, Tesbihat: sayfaların yazısı kayıtla birlikte gelir; ayetler hazır listeden, dualar yazıdan sese çevrilir */
  var SY = null;
  function sesleAl() { return window.HPSesle ? Promise.resolve() : SY || (SY = new Promise(function (ok, yok) { var x = document.createElement("script"); x.src = KOK + "okuyus/sesle.js?v=20261230a"; x.onload = ok; x.onerror = function () { x.remove(); SY = null; yok(new Error("inmedi")); }; document.head.appendChild(x); })); }
  function metinden(M, a, b) {
    var S = Object.keys(M).map(Number).filter(function (p) { return p >= a && p <= b; }).sort(function (x, y) { return x - y; }), C = {}, Y = {};
    S.forEach(function (p) { M[p].forEach(function (u) { if (u.v) u.c.forEach(function (c) { C[c] = 1; }); }); });
    var iste = function (u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("inmedi"); return r.json(); }); };
    return Promise.all([sesleAl()].concat(Object.keys(C).map(function (c) { var n = ("0" + c).slice(-2); return Promise.all([iste(KOK + "../kuran-oku/veri/" + n + ".json"), iste(KOK + "okuyus/" + n + ".json?v=" + V)]).then(function (z) { z[0].forEach(function (s) { var v = s[0] + ":" + s[1], k = z[1][v]; if (k) Y[v] = { v: v, k: k.split("|"), y: s[4] }; }); }); }))).then(function () {
      var o = [], V0 = {};
      S.forEach(function (p) { M[p].forEach(function (u, i) {
        if (u.v && Y[u.v] && !V0[u.v]) { V0[u.v] = 1; o.push(Y[u.v]); return; } var y = u.v ? Y[u.v] && Y[u.v].y : u.y; if (!y) return;
        var k = HPSesle(y); if (k.length) o.push({ v: "d:" + p + "." + i, k: k, y: y, dua: 1, s: u.s, n: u.n || 0 });
      }); }); return o;
    });
  }
  /* durak işareti taşıyan kelimelerin sırası: orada durulmuş olabilir */
  function durakli(y, k) { var i = -1, o = /([اۥۦ])\1{5}/.test(k[0] || "") ? [0] : [];   /* baştaki kesik harflerden (elif lâm râ) sonra da durulur */
    y.split(" ").forEach(function (w) { if (HARF.test(w)) i++; if (i >= 0 && /[\u0615\u0617\u06d6-\u06dc]$/.test(w) && o.indexOf(i) < 0) o.push(i); }); return o; }
  /* kaydın [a, b] saniyeleri, kendi başına küçük ses dosyası (wav adresi). iPhone uzun kaydın içinden birkaç yerde sessiz çalıyordu (kullanıcı bildirdi, 31.12.2026): artık yalnız o parça kesilip, anlatan sesin çaldığı öğeden çalınır.
     Kayıt sabit hızlı mp3'tür (seskayit-mp3.js): yeri bayttan bulunur, bütün kayıt açılmaz. Kısık okuyuş yükseltilir */
  function mp3Boy(d, i) {   /* i'de başlayan karenin [boyu, bayt/sn] ya da null */
    if (i + 4 > d.length || d[i] !== 255 || (d[i + 1] & 0xe6) !== 0xe2 || (d[i + 1] >> 3 & 3) === 1) return null; var m1 = (d[i + 1] >> 3 & 3) === 3, bi = d[i + 2] >> 4, si = d[i + 2] >> 2 & 3; if (!bi || bi > 14 || si > 2) return null;
    var hz = [44100, 48000, 32000][si] / (m1 ? 1 : (d[i + 1] >> 3 & 3) === 2 ? 2 : 4), kb = (m1 ? [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320] : [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160])[bi]; return [Math.floor((m1 ? 144000 : 72000) * kb / hz) + (d[i + 2] >> 1 & 1), kb * 125];
  }
  function parcaUrl(blob, a, b) {
    var ac = function (B) { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c; try { c = new O(1, 1, 32000); } catch (e) { c = new O(1, 1, 44100); } return new Promise(function (ok, yok) { var p = c.decodeAudioData(B, ok, yok); if (p && p.then) p.then(ok, yok); }); };
    a = Math.max(0, a); return blob.slice(0, 4).arrayBuffer().then(function (h) {
      var k = mp3Boy(new Uint8Array(h), 0); if (!k) return blob.arrayBuffer().then(ac).then(function (t) { return [t, a]; });
      var i0 = Math.max(0, Math.floor((a - .3) * k[1])); return blob.slice(i0, Math.ceil((b + .2) * k[1])).arrayBuffer().then(function (B) {
        var d = new Uint8Array(B), i = 0, q, n; for (; i < d.length; i++) if ((q = mp3Boy(d, i)) && q[1] === k[1] && (n = mp3Boy(d, i + q[0])) && n[1] === k[1]) break; if (i >= d.length) throw 0;
        return ac(B.slice(i)).then(function (t) { return [t, a - (i0 + i) / k[1]]; });
      });
    }).then(function (z) {
      var t = z[0], hz = t.sampleRate, x = t.getChannelData(0).subarray(Math.floor(z[1] * hz), Math.ceil((z[1] + b - a) * hz)), n = x.length, S = new Int16Array(n), e = 0, u = 0, i, g; if (n < hz * .05) throw 0;
      for (i = 0; i < n; i++) { e += x[i] * x[i]; u = Math.max(u, Math.abs(x[i])); } g = Math.max(1, Math.min(8, .12 / (Math.sqrt(e / n) || 1), .95 / (u || 1))); for (i = 0; i < n; i++) S[i] = Math.max(-1, Math.min(1, x[i] * g * Math.min(1, i / 160, (n - 1 - i) / 160))) * 32767;
      var w = new DataView(new ArrayBuffer(44)); [[0, 0x52494646], [8, 0x57415645], [12, 0x666d7420], [36, 0x64617461]].forEach(function (y) { w.setUint32(y[0], y[1]); }); [[4, 36 + n * 2], [16, 16], [24, hz], [28, hz * 2], [40, n * 2]].forEach(function (y) { w.setUint32(y[0], y[1], true); }); [[20, 1], [22, 1], [32, 2], [34, 16]].forEach(function (y) { w.setUint16(y[0], y[1], true); });
      return URL.createObjectURL(new Blob([w, S], { type: "audio/wav" }));
    });
  }
  function cozSes(blob) {
    var sinir = blob.size > 3e7 ? blob.slice(0, 3e7) : blob;
    return sinir.arrayBuffer().then(function (b) { var O = window.OfflineAudioContext || window.webkitOfflineAudioContext, c; try { c = new O(1, 16000, 16000); } catch (e) { c = new O(1, 44100, 44100); } return new Promise(function (ok, yok) { var p = c.decodeAudioData(b, ok, yok); if (p && p.then) p.then(ok, yok); }); }).then(function (t) {
      if (t.sampleRate === 16000 && t.numberOfChannels === 1 && t.length <= ENCOK * 16000) return t.getChannelData(0).slice();
      var x = new Float32Array(Math.min(t.length, ENCOK * t.sampleRate)), k; for (k = 0; k < t.numberOfChannels; k++) { var y = t.getChannelData(k); for (var i = 0; i < x.length; i++) x[i] += y[i] / t.numberOfChannels; }
      if (t.sampleRate === 16000) return x;
      var r = t.sampleRate / 16000, z = new Float32Array(Math.floor(x.length / r)); for (i = 0; i < z.length; i++) { var q = i * r, j = q | 0; z[i] = x[j] + (x[Math.min(x.length - 1, j + 1)] - x[j]) * (q - j); } return z;
    });
  }

  var isci = null;
  function bicim() {
    if (document.getElementById("okyS")) return; var s = document.createElement("style"); s.id = "okyS";
    var yz = function (ad, d, b) { return "@font-face{font-family:" + ad + ";src:url(" + KOK + "../kuran-oku/" + d + ") format('" + b + "');font-display:block}"; };
    s.textContent = yz("OkNur", "osman-taha-harfler.ttf", "truetype") + yz("OkHareke", "osman-taha-harekeler.ttf", "truetype") + yz("OkMushaf", "osman-taha.woff2", "woff2") + ".okyP{z-index:10001;padding:0!important}.okyP .kutu{position:relative;font-family:system-ui,sans-serif;display:flex;flex-direction:column;box-sizing:border-box;height:100%;max-height:none;max-width:720px;border-radius:0;overflow:hidden;padding:calc(10px + env(safe-area-inset-top)) 12px calc(10px + env(safe-area-inset-bottom))}.okyP .kutu>*{flex:none}.okyP .ic{flex:1 1 0!important;min-height:0;display:flex;flex-direction:column;overflow:auto}.okyP .ic>*{flex:none}.okyP .ka{flex:1 1 0!important;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}.okyP .r1{--r:#b3190d;--z:rgba(226,60,46,.2)}.okyP .r2{--r:#1455b3;--z:rgba(45,120,230,.2)}.okyP .r3{--r:#9a4d00;--z:rgba(245,150,30,.28)}.okyP .r4{--r:#7a1fa0;--z:rgba(165,70,205,.2)}.okyP .r5{--r:#0a6b4c;--z:rgba(20,165,115,.22)}:root[data-theme=dark] .okyP .r1{--r:#ff9d8f}:root[data-theme=dark] .okyP .r2{--r:#93c2ff}:root[data-theme=dark] .okyP .r3{--r:#ffb964}:root[data-theme=dark] .okyP .r4{--r:#dfaaf7}:root[data-theme=dark] .okyP .r5{--r:#7fdcb5}.okyP .rn{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin:0 0 10px}.okyP .rn span,.okyP .ci{color:var(--r);background:var(--z);border-radius:9px;padding:3px 9px;font-weight:700;font-size:.9rem}.okyP h3{margin:8px 48px 14px;font-weight:800;text-align:center}.okyP p{margin:0 4px 10px;line-height:1.45}.okyP .kp{position:absolute;top:calc(8px + env(safe-area-inset-top));right:10px;width:42px;height:42px;padding:0;border:1.5px solid var(--line);border-radius:50%;background:var(--card);color:inherit;font:700 18px/1 system-ui;cursor:pointer}" +
      ".okyP .sv{display:flex;gap:6px;margin:0 0 8px}.okyP .sv button{flex:1 1 0;min-width:0;min-height:48px;padding:4px 2px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--dB);color:var(--dY);font:700 .86rem/1.15 system-ui,sans-serif;cursor:pointer}.okyP .sv b{display:block;font-weight:800}.okyP .sv b:empty{display:none}.okyP .sv button[aria-pressed=true]{background:#c9a24a;color:#1d2a24}.okyP .sa{font-size:.92rem;color:var(--soft);text-align:center}" +
      ".okyP .an{display:block;width:100%;min-height:52px;margin:4px 0 10px;border:2px solid #d9ad3f;border-radius:16px;background:#c9a24a;color:#1d2a24;font:800 1.05rem/1.2 system-ui,sans-serif;cursor:pointer}.okyP .okh i{font-style:normal}.okyP .bk{display:block;width:100%;min-height:44px;margin:0 0 8px;padding:6px 10px;border:1.5px solid #d9ad3f;border-radius:12px;background:transparent;color:inherit;font:700 .92rem/1.25 system-ui,sans-serif;text-align:left;cursor:pointer}.okyP .an.yy{background:transparent;color:inherit;min-height:44px;font-size:.92rem;font-weight:700}.okyP .uy{padding:10px 12px;border:1.5px solid var(--line);border-radius:14px;font-size:1rem;line-height:1.45}.okyP .uy p{margin:0 0 6px}.okyP .uy p:last-child{margin:0;direction:rtl;font-family:KuranYazi,serif;font-size:1.15rem;line-height:1.7}" +
      ".okyP .cb{height:12px;margin:14px 4px;border-radius:6px;background:var(--line);overflow:hidden}.okyP .cb i{display:block;height:100%;width:0;background:#c9a24a;transition:width .3s}" +
      ".okyP .oz{text-align:center;font-weight:700}.okyP .mt{direction:rtl;text-align:center;font-family:OkNur,KuranYazi,'Scheherazade New',serif;font-size:1.9rem;line-height:2.1;word-spacing:-.06em;color:var(--yazirenk);padding:4px 6px;border:1.5px solid #d9ad3f;border-radius:16px;background:var(--sayfa);margin:0 0 10px}.okyP .ot{position:relative;display:inline-block;white-space:nowrap}.okyP .ov{position:absolute;top:0;right:0;bottom:0;left:0;font-family:OkHareke,KuranYazi,serif;pointer-events:none;-webkit-user-select:none;user-select:none}.okyP .bag{white-space:nowrap}.okyP .no{font-family:OkMushaf,serif;font-weight:700;color:var(--ayet,#6b4708)}.okyP .vakf{display:inline-block;font-size:.5em;line-height:1;vertical-align:1.05em;margin:0 .02em 0 -.05em}.okyP .vakf,.okyP .drk{color:var(--sad,#c4161c)}.okyP .drk{position:relative}.okyP .drk i{position:absolute;top:0;right:0;line-height:normal;font-style:normal;margin:-.17em 0 0}.okyP .drk.mm i{margin:-.24em -.1em 0 0}.okyP .drk.iki i{margin-right:.2em}.okyP .drk.sk i{margin:-.5em -.48em 0 0}.okyP .alti{position:relative}.okyP .alti::after{content:'نِ';position:absolute;left:50%;transform:translateX(-50%);font-family:KuranYazi,serif;font-size:.45em;line-height:1;bottom:.05em}.okyP .alti.es::after{bottom:-.42em}.okyP .ov .alti::after{visibility:hidden}" +
      ".okyP .mt button{font:inherit;line-height:1.5;color:inherit;background:transparent;border:0;border-bottom:3px solid transparent;border-radius:8px;padding:0 1px;margin:0;cursor:pointer}.okyP .mt button.uy1{border-bottom-color:var(--r)}.okyP .rk{font-style:normal;color:var(--r);background:var(--z);border-radius:7px}.okyP .ov .rk{background:none!important}.okyP .ot i{font-style:normal}.okyP .bt{position:absolute;top:0;right:0;bottom:0;left:0;pointer-events:none;-webkit-user-select:none;user-select:none}.okyP .bt .zm{position:absolute;height:1.685em}.okyP .bt .hb{background:none!important}.okyP .lk{display:inline-block;width:0;direction:ltr;white-space:nowrap;line-height:1.5}.okyP .lk>span{display:inline-block;position:relative;direction:rtl}.okyP .lk .hr{display:inline-block;background:none!important;clip-path:polygon(-0.033em 0.270em,0.337em 0.270em,0.433em 0.810em,0.457em 0.843em,0.510em 0.937em,0.503em 0.997em,0.470em 0.977em,0.413em 0.860em,0.000em 0.603em)}.okyP .lk.k1 .hr{clip-path:polygon(0.353em 0.137em,0.637em 0.137em,0.637em 0.810em,0.457em 0.843em,0.510em 0.937em,0.503em 0.997em,0.517em 1.087em,0.237em 1.087em,0.237em 0.937em,0.413em 0.860em,0.433em 0.810em)}.okyP .lk.bg .hr{clip-path:polygon(-0.033em 0.270em,0.450em 0.270em,0.460em 0.737em,0.437em 0.857em,0.420em 0.877em,-0.033em 0.670em)}.okyP .lk.bg.k1 .hr{clip-path:polygon(0.450em 0.137em,0.767em 0.137em,0.767em 1.170em,0.000em 1.170em,0.000em 0.937em,0.420em 0.877em,0.437em 0.857em,0.460em 0.737em)}.okyP .lk .zm{position:absolute;top:0;bottom:0;left:0;width:66%}.okyP .lk.k1 .zm{left:46%;width:54%}.okyP .ov .lk .hr{clip-path:inset(-1em 40% -1em -1em)}.okyP .ov .lk.k1 .hr{clip-path:inset(-1em -1em -1em 60%)}.okyP .ov .lk.hp .hr{clip-path:none}.okyP .ov .lk.yk{display:none}.okyP .mt button.yn .rk{color:inherit!important;background:none}.okyP .mt button.yn{color:inherit!important;background:transparent;border-bottom:3px dotted #9a9a8c}.okyP .mt button.kc{border-bottom:3px dashed #b07a00}.okyP .mt button.par{animation:okyYan .9s ease-in-out infinite}@keyframes okyYan{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.okyP .mt button.par{animation:none;outline:3px solid var(--r)}}.okyP .mt button.dz{border-bottom-color:#1f8a5b}.okyP .mt button.dz .rk{color:#1f8a5b;background:rgba(31,138,91,.16)}:root[data-theme=dark] .okyP .mt button.dz .rk{color:#7fdcae}.okyP .okT{margin:8px 0}.okyP .okT button{display:block;width:100%;min-height:50px;border:1.5px solid #245e4a;border-radius:12px;background:#245e4a;color:#fff;font:800 1.02rem system-ui,sans-serif;cursor:pointer}.okyP .okT button[hidden]{display:none}.okyP .okT button:disabled{opacity:.6}.okyP .okT .to.ky{background:#b3190d;border-color:#b3190d;animation:okyNef 1.4s ease-in-out infinite}@keyframes okyNef{50%{box-shadow:0 0 0 5px rgba(179,25,13,.28)}}.okyP .okT .td{margin-top:6px;min-height:44px;background:transparent;color:inherit;font-weight:700;font-size:.92rem;border-color:#d9ad3f}.okyP .okT p{margin:6px 4px;text-align:center}.okyP .okT p:empty{display:none}.okyP .okT p b[lang=ar]{display:block;direction:rtl;font:400 1.6rem/1.7 KuranYazi,serif}.okyP .okT .iyi{font-weight:800;color:#1f7a4d}:root[data-theme=dark] .okyP .okT .iyi{color:#7fdcae}.okyP .yk1{margin:8px 0 4px}.okyP .yk1 textarea{display:block;box-sizing:border-box;width:100%;min-height:58px;padding:10px 12px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--card);color:inherit;font:500 1rem/1.4 system-ui,sans-serif;resize:none}.okyP .yk1 textarea::placeholder{color:var(--soft);opacity:1}.okyP .yk1 button{display:block;width:100%;min-height:46px;margin-top:8px;border:1.5px solid #245e4a;border-radius:12px;background:#245e4a;color:#fff;font:700 .98rem system-ui,sans-serif;cursor:pointer}.okyP .yk1 button[hidden],.okyP .gy button{display:none}.okyP .sa1{min-height:46px;margin:2px 0 8px}.okyP .sa1.dv{position:sticky;top:0;z-index:2;background:#245e4a;color:#fff}.okyP .mt button.se{box-shadow:0 0 0 2.5px #d9ad3f;background:rgba(217,173,63,.18)}" +
      ".okyP .ac{position:relative;max-height:62%;overflow:auto;padding:8px 10px 10px;border:1.5px solid #d9ad3f;border-radius:16px;background:var(--dB);color:var(--dY);margin:8px 0 0}.okyP .ac b.kl{display:block;direction:rtl;text-align:center;font:400 2rem/1.8 OkNur,KuranYazi,serif}.okyP .ac .di{display:flex;gap:8px}.okyP .ac .di button{flex:1;min-height:48px;border:1.5px solid #d9ad3f;border-radius:12px;background:#c9a24a;color:#1d2a24;font:700 .98rem system-ui,sans-serif;cursor:pointer}.okyP .ac .gb{margin-top:8px}.okyP .ac .gb button{background:transparent;color:inherit;font-size:.92rem;min-height:44px}.okyP .ac .gb button[aria-pressed=true]{background:#245e4a;color:#fff}.okyP .di+.di{margin-top:8px}.okyP .di{flex-wrap:wrap}.okyP .ac .di button{flex-basis:28%;min-height:46px;padding:4px;font-size:.92rem}.okyP .ac .di button[hidden]{display:none}.okyP .ac button>svg{width:1.05em;height:1.05em;fill:currentColor;vertical-align:-.16em;margin-right:.3em}.okyY .ac .di.uc{flex-wrap:nowrap}.okyY .ac .di.uc button{flex:1 1 0;min-width:0;font-size:.9rem}.okyY .okT .iki button,.okyY .okT .iki .ha{flex:1 1 0;min-width:0;min-height:50px;padding:4px;font-size:.9rem;line-height:1.15;display:flex;align-items:center;justify-content:center}.okyY .okT .iki .ha{flex-grow:1.35}.okyY .okT .iki .tf{background:#c9a24a;border:1.5px solid #d9ad3f;border-radius:12px;color:#1d2a24;font-weight:700;cursor:pointer}.okyY .okT .iki svg{flex:none}.okyY .okT .iki span{text-wrap:balance}.okyP .ac .di.uc button:not([hidden]){display:flex;align-items:center;justify-content:center;min-height:50px;line-height:1.15}.okyP .ac .di.uc span{width:min-content}.okyP .ac .di button>svg{flex:none}.okyP .ac .di button.cl,.okyP .ac .okT button.cl{background:#7a1f14;border-color:#7a1f14;color:#fff}.okyP .siz{margin:4px 0 6px;line-height:1.6}.okyP .hy{margin:8px 4px 0;font-size:.92rem}.okyP .hy:empty{display:none}.okyP .okh{margin:8px 4px 0;font-size:.8rem;opacity:.75}.okyP .gd ul{margin:0 0 10px;padding:0 0 0 20px;line-height:1.6}.okyP .ac .ik{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:1.1rem;cursor:pointer}.okyP .gz{display:flex;gap:8px;align-items:center;margin:0 0 8px}.okyP .gz button{flex:1;min-height:48px;border:1.5px solid #245e4a;border-radius:12px;background:#245e4a;color:#fff;padding:0 4px;white-space:nowrap;font:800 clamp(.84rem,4vw,1rem) system-ui,sans-serif;cursor:pointer}.okyP .gz button:disabled{background:transparent;color:inherit;opacity:.4;cursor:default}.okyP .gz span{min-width:44px;text-align:center;font-weight:700;white-space:nowrap}.okyP .gz span:empty{display:none}.okyP .okT .iki{display:flex;gap:8px}.okyP .okT .iki button{flex:1;width:auto}.okyP .okT .iki .ha{font-size:.95rem;font-weight:700;padding:4px;background:#c9a24a;border-color:#d9ad3f;color:#1d2a24}.okyP details{margin:0 0 6px;color:var(--soft);font-size:.92rem}.okyP summary{min-height:40px;display:flex;align-items:center;cursor:pointer;font-weight:700}.okyP [hidden]{display:none!important}.okyP .isl{display:flex;gap:8px;margin:0 0 10px}.okyP .isl button{flex:1;min-height:48px;border:1.5px solid #245e4a;border-radius:12px;background:#245e4a;color:#fff;font:700 .98rem system-ui,sans-serif;cursor:pointer}.okyP .isl button+button{background:transparent;color:inherit;border-color:#d9ad3f}" +
      /* kontrol modu */
      "#kmUst{--z:#fbf0d6;position:fixed;left:0;right:0;top:0;z-index:21;box-sizing:border-box;padding:calc(6px + env(safe-area-inset-top)) 8px 5px;background:var(--z);color:#245e4a;border-bottom:1.5px solid #d9ad3f;box-shadow:0 2px 10px rgba(0,0,0,.25);font-family:system-ui,sans-serif;direction:ltr}:root[data-theme=dark] #kmUst{--z:#2b3a2f;color:#f3e3b5}#kmUst>div{max-width:720px;margin:0 auto}" +
      "#kmUst [hidden],.okyP .sv [hidden]{display:none!important}" +
      "#kmUst p{text-align:center;font-size:.95rem;line-height:1.25;font-weight:700}#kmUst p::before{content:\"\";display:inline-block;width:9px;height:9px;margin-right:8px;border-radius:50%;background:#2e8b57;animation:snD 1.6s ease-in-out infinite}@media(prefers-reduced-motion:reduce){#kmUst p::before{animation:none}}" +
      ".snK{margin:-2px 6px 10px!important;text-align:center;font-size:1rem;font-weight:700;line-height:1.35}.snK b{white-space:nowrap}.snK .r1{color:#b3190d}.snK .r2{color:#1455b3}.snK .r3{color:#9a4d00}.snK .r4{color:#7a1fa0}:root[data-theme=dark] .snK .r1{color:#ff9d8f}:root[data-theme=dark] .snK .r2{color:#93c2ff}:root[data-theme=dark] .snK .r3{color:#ffb964}:root[data-theme=dark] .snK .r4{color:#dfaaf7}" +
      ".okyY{background:none!important;pointer-events:none;z-index:20!important}.okyY .kutu{justify-content:flex-end;max-width:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important}.okyY .kutu>:not(.ic),.okyY .ka{display:none!important}.okyY .ic{pointer-events:auto;box-sizing:border-box;flex:none!important;width:100%;max-width:560px;max-height:46vh;margin:0 auto;padding:10px 12px calc(10px + env(safe-area-inset-bottom));background:var(--card);color:var(--ink);border:1.5px solid #d9ad3f;border-bottom:0;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(0,0,0,.28)}" +
      ".okyY .ac{max-height:none;margin:0;padding:0;border:0;border-radius:0;background:none;color:inherit;overflow:visible}.okyY .yAlt.ac2:not(.hc),.okyY .yAlt.ac2>:not(.hcG),.okyY .yAlt.ac1>:not(.sa1):not(.hcG){display:none}.okyY .hcG{margin:0 0 8px}.okyY .yAlt{position:relative}.okyY .yAlt .kp{display:grid;place-items:center;top:-4px;right:-4px}.okyY .yAlt .oz{margin:0 44px 8px 4px;min-height:36px;text-align:left;font-weight:600}.okyY .yAlt.ac1 .sa1{margin:0 0 8px}.okyY .yAlt.ac1~.ac .gz{margin-right:0}.okyY .yAlt.ac1~.ac .ik,.okyY .yAlt.ac1~.ac .di:not(.gb),.okyY .yAlt.ac1~.ac .okT,.okyY .yAlt.ac1~.ac .yk1,.okyY .yAlt.ac1~.ac .hy,.okyY .yAlt.ac1~.ac .bk{display:none!important}#kmCer{position:absolute;z-index:5;pointer-events:none;box-sizing:border-box;border:3px solid #e0a81e;border-radius:12px;box-shadow:0 0 0 2px rgba(255,236,170,.75),0 0 16px 3px rgba(224,168,30,.6);animation:kmCer .55s ease-in-out 4}@keyframes kmCer{50%{opacity:.1}}#kmByk{position:absolute;z-index:19;pointer-events:none;box-sizing:border-box;border:3px solid #e0a81e;border-radius:18px;background:var(--sayfa,var(--card));color:var(--yazirenk,var(--ink));box-shadow:0 8px 34px rgba(0,0,0,.42);transform:var(--bk);opacity:0;transition:transform .3s ease-in,opacity .3s ease-in}#kmByk.ac{transform:none;opacity:1;transition:transform .5s cubic-bezier(.2,.9,.3,1.1),opacity .2s}#kmByk b{display:block;direction:rtl;white-space:nowrap;text-align:center;font-family:OkNur,KuranYazi,serif;font-weight:400;font-size:1em;line-height:1.75;padding:0 .22em}#kmByk .rk{border-radius:.12em}@media(prefers-reduced-motion:reduce){#kmCer{animation:none}#kmByk,#kmByk.ac{transition:none}}.okyY .sa1.dv{position:static}.okyY .isl{margin:0}.okyY .uyk{margin:2px 0 0}.okyY .uyk summary{min-height:32px;font-weight:600;font-size:.84rem}.okyY .ac b.kl{font-size:1.6rem;line-height:1.7;margin:0 44px}.okyY .gz{margin:0 40px 6px 0}.okyY .ac .ik{top:0;right:-8px}.okyY .ac{min-height:44px}.okyY .gz button{display:flex;align-items:center;justify-content:center;gap:4px;min-height:52px;color:#fff3cf;font-size:1rem}.okyY .gz button:disabled{background:#245e4a;color:#fff3cf;opacity:.28}.okyY .gz svg{flex:none;width:24px;height:24px;fill:none;stroke:#ffd766;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}:root[data-theme=dark] .okyY .gz button{background:#e3bd57;border-color:#e3bd57;color:#1d2a24}:root[data-theme=dark] .okyY .gz svg{stroke:#1d2a24}.okyY .gz small{display:block;font-size:.72rem;line-height:1}.okyY .gz span{line-height:1.15}.okyY .ac p{margin:0 4px 8px}.okyY .ac .okT p{margin:4px}" +
      ".okyY .yAlt:not(.ac1) .sa1,.okyY .yAlt.ac1.ac3 .sa1{display:none!important}.okyP .ikB{display:flex;gap:8px;margin:0 0 8px}.okyP .ikB button{flex:1 1 0;min-width:0;min-height:76px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:7px 4px;border:1.5px solid #d9ad3f;border-radius:16px;background:transparent;color:inherit;font:800 1.02rem/1.2 system-ui,sans-serif;cursor:pointer}.okyP .ikB [data-y=s],.okyP .ikS [aria-pressed=true]{background:#245e4a;color:#fff}.okyP .ikB small{font-size:.82rem;font-weight:500}.okyP .ikB svg{width:26px;height:26px}.okyP .mb{margin:0 0 8px;text-align:center;font-weight:800;color:var(--dY)}.okyP svg.cz{fill:none!important;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.okyP .ikS{display:flex;margin:0 48px 8px 0;border:1.5px solid #d9ad3f;border-radius:14px;overflow:hidden}.okyY .ac1~.ac .ikS{margin-right:0}.okyP .ikS button{flex:1 1 0;min-width:0;min-height:46px;display:flex;align-items:center;justify-content:center;gap:5px;padding:4px;border:0;background:transparent;color:inherit;font:700 .95rem/1.15 system-ui,sans-serif;cursor:pointer}.okyP .ikS svg{flex:none;width:20px!important;height:20px!important;margin:0!important}.okyY .ikS~.gz{margin-right:0!important}.okyY .ac .gb{margin:8px 0}.okyY .sc3,.okyY .kcB{display:none}.okyY.okS3 .yAlt>:not(.sc3):not(.uyk),.okyY.okKck .ic>:not(.kcB){display:none!important}.okyY.okS3 .sc3{display:block}.okyY .sc3 .oz{margin:2px 4px 10px!important;min-height:0!important;text-align:center!important}.okyY .sc3 .an{margin:0 0 8px}.okyP .an.iki{background:transparent;color:inherit;border:1.5px solid #d9ad3f}" +
      /* sonuç penceresinin ilk ekranı */
      ".okyY.okS3 .ic{--sZ:#fbf0d6;--sY:#1d3a2f;--sS:#4d5a4c;max-height:calc(100vh - 170px);max-height:calc(100dvh - 170px);padding-top:14px;background:linear-gradient(#fffaf0,var(--sZ) 45%);color:var(--sY);border:2px solid #d9ad3f;border-bottom:0;border-radius:24px 24px 0 0;box-shadow:0 -6px 24px rgba(60,40,0,.28)}:root[data-theme=dark] .okyY.okS3 .ic{--sZ:#1d3028;--sY:#f6ead0;--sS:#d6cfb4;background:linear-gradient(#2b4438,var(--sZ) 45%)}" +
      ".okyY .snU{display:flex;align-items:center;justify-content:center;gap:14px;margin:0 2px 10px}.okyY .snN{flex:none;display:grid;place-items:center;min-width:58px;height:58px;box-sizing:border-box;padding:0 8px;border:2.5px solid #c9a24a;border-radius:29px;background:#245e4a;color:#fff;box-shadow:inset 0 0 0 3px #245e4a,inset 0 0 0 4px rgba(244,214,130,.75);font:800 1.7rem/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}.okyY .sc3 .snU .oz{margin:0!important;text-align:left!important;font-weight:400}.okyY .snU .oz b{display:block;font-size:1.22rem;line-height:1.25;font-weight:800}.okyY .snU .oz small{display:block;margin-top:2px;font-size:.92rem;line-height:1.3;color:var(--sS)}.okyY .snG{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}" +
      ".okyY .snD{display:flex;align-items:center;justify-content:center;gap:8px;width:fit-content;margin:0 auto 8px;padding:5px 14px;border-radius:16px;background:rgba(201,162,74,.24);font-size:.88rem;font-weight:600;line-height:1.3}.okyY .snD i{flex:none;width:9px;height:9px;border-radius:50%;background:#c98a12;animation:snD 1.2s ease-in-out infinite}@keyframes snD{50%{opacity:.25}}@media(prefers-reduced-motion:reduce){.okyY .snD i{animation:none}}.okyY .sc3 .sa{margin:0 6px 10px;color:var(--sS);font-size:.9rem;line-height:1.35;text-wrap:balance}" +
      ".okyY .sc3 .ikB{margin:0 0 10px}.okyY .sc3 .ikB button{border:2px solid #d9ad3f;box-shadow:0 2px 0 rgba(150,110,20,.35)}.okyY .sc3 .ikB [data-y=k]{background:#fffaf0;color:#1d3a2f}:root[data-theme=dark] .okyY .sc3 .ikB [data-y=k]{background:#36503f;color:#f6ead0}" +
      ".okyY .snE{display:flex;gap:8px;margin:0 0 8px}.okyY .snE button{flex:1 1 0;min-width:0;min-height:46px;display:flex;align-items:center;justify-content:center;gap:7px;padding:4px 8px;border:1.5px solid #d9ad3f;border-radius:14px;background:rgba(255,255,255,.45);color:inherit;font:700 .98rem/1.15 system-ui,sans-serif;cursor:pointer}:root[data-theme=dark] .okyY .snE button{background:rgba(255,255,255,.07)}.okyY .snE svg{flex:none;width:20px;height:20px}" +
      ".olm p{margin:4px 6px 14px;text-align:center;font-size:1rem;line-height:1.4;text-wrap:balance}.olm p>b:first-child{display:block;margin-bottom:4px;font-size:1.25rem;line-height:1.25}.olm small{color:var(--sS)}" +
      ".okyY .snA{position:sticky;bottom:calc(-10px - env(safe-area-inset-bottom));z-index:3;margin:0 -12px;padding:4px 12px 8px;background:var(--sZ)}.okyY .snA button{display:block;width:100%;min-height:48px;border:2px solid #a97f22;border-radius:14px;background:#c9a24a;color:#1d2a24;font:800 1.02rem/1.2 system-ui,sans-serif;cursor:pointer}.okyY.okS3 .uyk{margin:0;color:var(--sS)}.okyY.okS3 .uyk summary{justify-content:center}" +
      ".okyY.okKck .kcB{display:flex;gap:8px;align-items:center}.okyY .kcB .an{margin:0;flex:1;min-height:44px}.okyY .kpt{flex:none;width:48px;height:48px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.2rem}" +
      "html.kmS #okKon,html.kmS #hpTl{display:none!important}html.kmS #icerik{padding-bottom:50vh}" +
      "#kmUst .dnl{display:flex;flex:none;border:1.5px solid #d9ad3f;border-radius:12px;overflow:hidden}html.kmS #kmUst .dnl{display:none}#kmUst .dnl button{min-width:56px;min-height:44px;padding:2px 8px;border:0;background:transparent;color:inherit;font:700 .95rem/1.1 system-ui,sans-serif;cursor:pointer}#kmUst .dnl button[aria-pressed=true]{background:#c9a24a;color:#1d2a24}.krs{margin:0 0 12px;padding:10px 12px;border:1.5px solid #d9ad3f;border-radius:14px;text-align:center}.krs p{margin:0 0 8px;line-height:1.4}.krs button{min-height:44px;padding:0 14px;border:1.5px solid #d9ad3f;border-radius:12px;background:transparent;color:inherit;font:700 .95rem/1.2 system-ui,sans-serif;cursor:pointer}" +
      "html:not(.kmS) #kmUst .usl,html:not(.kmS) #kmUst .tcv{display:none}.tcv{flex:none;min-width:66px;min-height:43px;padding:2px 8px;border:1.5px solid #d9ad3f;border-radius:12px;background:transparent;color:inherit;font:700 .92rem/1.15 system-ui,sans-serif;cursor:pointer}.tcv[hidden]{display:none}.tcv small{display:block;font-size:.76rem;font-weight:600}.tcv[aria-pressed=true]{background:#7b1fa2;border-color:#7b1fa2;color:#fff}.okyP .tcv{margin:0 0 8px}#kmUst .kmAl{display:flex;align-items:center;gap:8px;min-height:46px}html:not(.kmS) #kmUst .kmAl{min-height:58px}#kmUst .kmAl p{flex:1;margin:0}#kmUst .kmAl p[hidden]{display:none}.usl{display:flex;gap:0;flex:none;border:1.5px solid #d9ad3f;border-radius:12px;overflow:hidden}#kmUst .usl button,.okyP .usl button{flex:1 1 0;display:block;min-width:74px;min-height:40px;padding:2px 4px;border:0;border-radius:0;background:transparent;color:inherit;font:700 .92rem/1.1 system-ui,sans-serif;cursor:pointer}#kmUst .usl button[aria-pressed=true],.okyP .usl button[aria-pressed=true]{background:#c9a24a;color:#1d2a24}#kmUst .kmAl p[hidden]+.usl{flex:1}.okyP .usl{margin:0 0 8px}.okyY .usl,.okyY .tcv{display:none}" +
      "" +
      "#kmEtk{position:absolute;left:0;top:0;z-index:6;width:0;height:0;direction:ltr}#kmEtk button{position:absolute;margin:0;height:20px;min-height:0;padding:0 7px;border:0;border-radius:10px;font:800 13px/20px system-ui,sans-serif;color:#fff;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.35);cursor:pointer}#kmEtk button::before{content:'';position:absolute;left:0;right:0;top:-8px;bottom:-6px}#kmEtk button::after{content:'';position:absolute;left:var(--k);bottom:-4px;margin-left:-4px;border:4px solid transparent;border-bottom:0;border-top-color:var(--z)}#kmEtk button{background:var(--z)}#kmEtk .r1{--z:#b3190d}#kmEtk .r2{--z:#1455b3}#kmEtk .r3{--z:#9a4d00}#kmEtk .r4{--z:#7a1fa0}" +
      "#kmKon{position:absolute;left:0;top:0;z-index:22;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:0 12px;width:max-content;max-width:calc(100vw - 16px);padding:0 12px!important;border:2px solid #e0a81e;border-radius:14px;background:var(--sayfa,var(--card));color:var(--yazirenk,var(--ink));box-shadow:0 3px 12px rgba(0,0,0,.3);text-align:center;font-family:system-ui,sans-serif;direction:rtl;cursor:pointer;transform-origin:50% 100%;animation:kmKon .2s ease-out}#kmKon[hidden]{display:none}@keyframes kmKon{from{opacity:0;transform:scale(.6)}}#kmKon>b{direction:rtl;white-space:nowrap;font-family:OkNur,KuranYazi,serif;font-weight:400;line-height:1.55;overflow:hidden}#kmKon p{margin:0;direction:ltr;font-size:1.05rem;font-weight:700;line-height:1.25;min-height:0}#kmKon>i{position:absolute;bottom:-8px;width:12px;height:12px;margin-left:-6px;box-sizing:border-box;transform:rotate(45deg);background:inherit;border:solid #e0a81e;border-width:0 2px 2px 0}#kmKon button{display:grid;place-items:center;flex:none;width:44px;height:44px;margin:2px 0 2px -6px;padding:0;border:0;border-radius:50%;background:#245e4a;color:#fff;cursor:pointer}#kmKon button svg{width:22px;height:22px;fill:currentColor}#kmKon small{display:none;flex:none;width:0;min-width:100%;direction:ltr;padding-bottom:4px;font-size:.72rem;line-height:1.2;opacity:.85}#kmKon.cal small{display:block}#kmKon.ok button,#kmKon.ok small{display:none}#kmKon.ok,#kmKon.ok>i{border-color:#2e8b57}#kmKon .rk{animation:kmYan .8s ease-in-out infinite}@keyframes kmYan{50%{opacity:.15}}#kmKon.hrk .bt{display:none}#kmKon.hrk .ot>.rk:not(.zm):not(.hr){color:inherit;background:none;animation:none}@media(prefers-reduced-motion:reduce){#kmKon,#kmKon .rk{animation:none}}" +
      "html.kmA #icerik .lafz{color:inherit}html.kmA header,html.kmA #ustBant{visibility:hidden!important}@media print{#kmUst{display:none}}";
    /* tanınmayan seçici bütün satırı düşürmesin diye ayrı ayrı */
    [["", ["#b3190d", "226,60,46,.2"], ["#1455b3", "45,120,230,.2"], ["#9a4d00", "245,150,30,.28"], ["#7a1fa0", "165,70,205,.2"]], [":root[data-theme=dark]", ["#ff9d8f", "226,60,46,.26"], ["#93c2ff", "45,120,230,.26"], ["#ffb964", "245,150,30,.26"], ["#dfaaf7", "165,70,205,.28"]]].forEach(function (T) {
      s.textContent += T[0] + " ::highlight(ke){color:" + (T[0] ? "#c9c9c9" : "#555") + ";background-color:rgba(128,128,128,.2);text-decoration:underline dotted 2px}"; for (var i = 1; i < 5; i++) s.textContent += T[0] + " ::highlight(km" + i + "){color:" + T[i][0] + ";background-color:rgba(" + T[i][1] + ")}" + T[0] + " ::highlight(kh" + i + "){color:" + T[i][0] + "}" + T[0] + " ::highlight(kn" + i + "){color:" + T[i][0] + ";background-color:rgba(" + T[i][1].replace(/[.]\d+$/, ".42") + ")}"; 
    });
    document.head.appendChild(s);
  }
  function ac(o) {
    bicim(); var sv = Math.min(4, Math.max(1, +al("hp_okuyus_sv") || 1)), sonuc = null, AY = null, PU = {}, dur = 0, bitti = false;
    var p = document.createElement("div"); p.className = "perde okyP" + (o.ust ? " okyY" : ""); var UST = o.ust || null;
    var AYT = function () { return o.mt ? metinden(o.mt, o.a, o.b) : ayetler(o.a, o.b); };
    var KIM = o.a + "-" + o.b + "-" + Math.round(o.sn || 0) + "-" + o.ses.size + (EV && !o.mt ? "-s" : "");   /* -s: yerler ekrandaki gibi adlandırılmış */
    var uy = '<div class="uy"><p>' + UYARI + '</p><p lang="ar">' + UYARI_AR + "</p></div>";
    p.innerHTML = '<div class="kutu" role="dialog" aria-label="Okuyuş kontrolü"><button type="button" class="kp" aria-label="Kapat">✕</button><h3>Okuyuş kontrolü</h3><div class="sv" role="group" aria-label="Bölüm">' + SV.map(function (s, i) { return '<button type="button" data-s="' + (i + 1) + '">' + s[0] + "<b></b></button>"; }).join("") + "</div>" + usulHtml() + '<p class="sa"></p><div class="ic"></div></div>';
    var ic = p.querySelector(".ic");
    function kapat() { bitti = true; if (isci && !sonuc) { isci.terminate(); isci = null; } sus(); Object.keys(PU).forEach(function (k) { PU[k].then(URL.revokeObjectURL, function () {}); }); PU = {}; if (tekUrl) URL.revokeObjectURL(tekUrl); p.remove(); if (UST) UST.kapat(); }
    /* uygulamadan çıkılırken açık olan yer (seskayit.js: izYaz); dönünce o.don ile aynı yerden açılır */
    p.on = o.on; p.yer = function () { var k = ic.querySelector(".ac"), h = k && !k.hidden && adim; return { e: ev, h: h ? [h.v, h.i, h.sv, h.tur, h.y] : null }; };
    p.kapat = kapat;   /* geri tuşu da bununla kapatır: ses ve mikrofon açık kalmasın */
    p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target.closest(".kp")) kapat(); });
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { p.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    function seviye() { [].forEach.call(p.querySelectorAll(".sv button"), function (b) { b.setAttribute("aria-pressed", +b.dataset.s === sv); b.hidden = !acik(+b.dataset.s); }); usulCiz(p); p.querySelector(".sa").textContent = SV[sv - 1][1]; }
    p.querySelector(".sv").onclick = function (e) { var b = e.target.closest("button"); if (!b) return; sv = +b.dataset.s; koy("hp_okuyus_sv", sv); seviye(); if (sonuc) { var y = anlatan; sus(); goster(); if (y) anlatBas(); } };   /* anlatırken bölüme dokunulursa oradan sürer */
    /* Tertil / Seri değişince aynı sonuç yeniden süzülür */
    function usulDeg() { if (!acik(sv)) sv = 1; seviye(); if (!sonuc) return; sus(); if (UST) evre(ev); suz(sonuc); goster(); if (UST) UST.sec(""); }   /* rapor değişmez: okunan usulle kalır, üç usulün sonucu da içindedir (01.01.2027) */
    var OKUS = usul(), ev = "";   /* OKUS: okurken seçili olan usul; sonuçta başka usule bakılsa da değişmez */
    p.querySelector(".usl").onclick = function (e) { var b = e.target.closest("button"); if (!b || b.dataset.u === usul()) return; koy("hp_okuyus_usul", b.dataset.u); usulDeg(); };
    p.querySelector(".tcv").onclick = function () { tcvDeg(); usulDeg(); };
    /* kontrol modundan gelince: kayıt penceresine geçiş ve hemen yeni okuyuş */
    if (!acik(sv)) sv = 1;
    var ISL = o.yeni ? '<div class="isl"><button type="button" data-i="yeni">🎤 Yeni okuyuş</button><button type="button" data-i="pay">Kaydımı gönder</button></div>' : "";
    if (ISL && o.hoca) ISL = '<button type="button" class="an hcG">Hocama gönder</button>' + ISL;   /* ödev okuyuşu (oku/sinif.js) */
    p.addEventListener("click", function (e) { if (e.target.closest(".hcG")) { kapat(); o.hoca(); return; } var b = e.target.closest(".isl button"); if (!b) return; kapat(); o[b.dataset.i](); });
    function olmadi(t) { ic.innerHTML = '<div class="olm"><p>' + t + '</p><button type="button" class="an">Yeniden dene</button>' + ISL + "</div>"; if (UST) { evre("okS3"); var ya = document.querySelector("#kmUst p"); if (ya) ya.textContent = "Okuyuş bitti"; } ic.querySelector(".an").onclick = basla; }
    /* son nefes dinlenirken ekran açıktır (sonuc.kis); asıl sonuç gelince anlatma bitince, açık kelime kapanmadan yerine konur */
    var tamZ = 0;
    function kaydet(z) { z.us = z.us || OKUS; suz(z); if (z.uyum >= .6 && z.kelime.length) { if (o.devam) tasi(o.devam, KIM, z); gidisYaz(KIM, z); sakla(KIM, z); raporla(z); if (o.devam && window.HPRapor && o.devam.kim !== KIM) HPRapor.sil(o.devam.kim); } }
    function erken(z) { if (!o.on || bitti || !AY || !AY.length || sonuc && !sonuc.kis) return; var es = o.devam && sakla(o.devam.kim), on = sakla(KIM), vr = {}; if (es) { z.kelime.forEach(function (k) { vr[k.v + "/" + k.i] = 1; }); var es_ = function (k) { return !vr[k.v + "/" + k.i]; }; z.kelime = es.kelime.filter(es_).concat(z.kelime); z.hata = es.hata.filter(es_).concat(z.hata); } if (!o.devam && (!on || on.gec)) sakla(KIM, Object.assign({}, z, { us: OKUS, gec: 1 })); z.kis = 1; koyZ(z); }   /* son dinleyiş bitmeden uygulama kapanırsa dönüşte bu açılır, yeniden dinlenmez (kullanıcı bildirdi, 02.01.2027) */
    function koyZ(z) {
      var E = {}, ad = function (h) { return [h.v, h.i, h.sv, h.tur, h.y].join(); }; if (sonuc) (sonuc.ham || sonuc.hata).forEach(function (h) { E[ad(h)] = h; });
      z.ham = (z.ham || z.hata).map(function (h) { var q = E[ad(h)]; if (!q) return h; delete E[ad(h)]; return Object.assign(q, h); }); suz(z); var ilk = !sonuc; sonuc = z; clearInterval(tamZ); if (ilk) return goster();
      var yap = function () {
        if (bitti) { clearInterval(tamZ); return true; } if (anlatan || mik || hs && !hs.paused || /TEXTAREA|INPUT/.test((document.activeElement || {}).tagName)) return false; clearInterval(tamZ);
        var b = ic.querySelector(".mt button.se"), k = b && !(ic.querySelector(".ac") || {}).hidden && b.dataset.k, bu = adim, x; tut = kend && !!k; goster(); tut = false; x = kend && k ? sirali().findIndex(function (q) { return q[2] === bu; }) : -1; if (x >= 0) { bakTek(x); return true; } if (UST) UST.buyut(""); b = k && ic.querySelector('.mt button[data-k="' + k + '"]'); if (b) b.click(); return true;
      };
      if (!yap()) tamZ = setInterval(yap, 500);
    }
    /* d.s: isci.js ile çekirdeği birbirini tutuyor mu. Okurken yeni sürüm açıldıysa isci bu sayfadan yeni olabilir, sonucu yine geçerlidir; ikisi birbirini tutmuyorsa kendiliğinden yeniden istenir (kullanıcı bildirdi, 02.01.2027: okuyuş bitince "Kontrol şu an yenileniyor" çıkıyordu) */
    var yenile = 0;
    function basla(e, eski) { var e0 = e;
      if (eski) {   /* sonuç var: yalnız ayetler açılır */
        ic.innerHTML = '<p class="oz" role="status">Önceki kontrolün sonucu açılıyor…</p>';
        AYT().then(function (A) { if (bitti) return; AY = A; if (!AY.length) { olmadi("Bu sayfada okunacak yazı bulunamadı."); return; } if (eski.gec) { delete eski.gec; kaydet(eski); } sonuc = suz(eski); goster(); }).catch(function () { if (!bitti) { olmadi("Sayfa açılamadı. İnternet bağlantınızı denetleyip yeniden deneyin."); ic.querySelector(".an").onclick = function () { basla(null, eski); }; } });
        return;
      }
      ic.innerHTML = '<p class="oz" role="status">Hazırlanıyor…</p><div class="cb"><i></i></div><p class="sa">Ses, siz göndermedikçe telefonunuzdan çıkmaz.</p>';
      var y = ic.querySelector(".oz"), c = ic.querySelector("i"); sonuc = null;
      var cno = CNO; KISB = o.on && !e ? function (k) { AYT().then(function (A) { if (!AY) AY = A; erken(k); }).catch(function () {}); } : null; if (KISB && KIS) KISB(KIS); KIS = null;
      Promise.all([AYT(), cozSes(o.ses)]).then(function (z) {
        if (bitti && !(sonuc && sonuc.kis && cno === CNO)) return; AY = z[0]; if (!AY.length) { olmadi("Bu sayfada okunacak yazı bulunamadı."); return; }
        if (isci && isci.mes) { isci.terminate(); isci = null; }
        if (!isci) isci = new Worker(KOK + "okuyus/isci.js?v=" + V + ISK + ZEL);
        isci.onerror = function () { isci = null; if (!bitti) olmadi("Kontrol bu telefonda başlatılamadı. İnternet bağlantınızı denetleyip yeniden deneyin."); };
        isci.onmessage = function (e) {
          var d = e.data; if (d.kis && d.s) return erken(d.kis); if (d.son || d.hata) this.mes = 0;
          /* ekranda sonuç varken son dinleyiş bozuk gelirse eldeki sonuç kesinleşir, görülen işaretler silinmez (kullanıcı bildirdi, 02.01.2027) */
          if (sonuc && sonuc.kis && (d.hata || d.son && (!d.s || !(d.son.uyum >= .6 && d.son.kelime.length)))) d = { s: V, son: { hata: sonuc.ham || sonuc.hata, kelime: sonuc.kelime, uyum: 1 } };
          if (bitti) { if (d.son && d.s && sonuc && sonuc.kis) { sonuc = d.son; kaydet(sonuc); } return; }
          if (sonuc && sonuc.kis && !d.son && !d.hata) return;
          if (d.in != null) { y.textContent = "Dinleyici bir kereliğine iniyor (38 MB)…"; c.style.width = d.in * 100 + "%"; }
          if (d.ol != null) { y.textContent = o.on ? "Sonuç hazırlanıyor…" : d.ol > .55 ? "Uyarı çıkan yerler bir daha dinleniyor…" : "Okuyuşunuz dinleniyor…"; c.style.width = d.ol * 100 + "%"; }
          if (d.hata) olmadi(d.hata === "ses" ? "Kayıtta okuma sesi bulunamadı." : "Kontrol tamamlanamadı. İnternet bağlantınızı denetleyip yeniden deneyin.");
          if (d.son && !d.s) { isci.terminate(); isci = null; ISK = "&t=" + Date.now(); if (yenile++ < 3) { y.textContent = "Sonuç hazırlanıyor…"; setTimeout(function () { if (!bitti) basla(e0); }, yenile * 4000 - 3900); return; } yenile = 0; olmadi("Kontrol şu an yenileniyor. Beş on dakika sonra yeniden deneyin."); return; }
          if (d.son) { kaydet(d.son); koyZ(d.son); }
        };
        isci.mes = 1;
        isci.postMessage({ x: z[1], ay: AY.map(function (a) { return { v: a.v, k: a.k, d: a.d || (a.dua ? [] : durakli(a.y, a.k)), dua: a.dua, s: a.s }; }), on: o.on, kes: o.kes }, [z[1].buffer]);
      }).catch(function () { if (!bitti) olmadi("Kayıt ya da sayfa açılamadı. İnternet bağlantınızı denetleyip yeniden deneyin."); });
    }
    /* okuyuşun raporu (rapor.js); düğme yalnız rapor.js olan sayfalarda çıkar */
    function raporla(z) {
      z = z || sonuc; if (!window.HPRapor || !AY || !z) return; var W = {}; AY.forEach(function (a) { W[a.v] = a.y.split(" ").filter(function (w) { return HARF.test(w); }); });
      var ayt = function (v) { return AY.filter(function (a) { return a.v === v; })[0]; }, ekli = function (h, K) { K = K || z.kelime; var a = ayt(h.v), k = K.filter(function (k) { return k.v === h.v && k.i === h.i; })[0]; try { return a ? rapEk(h, a, W[h.v], k && aralikB(k, [h], K)) : 0; } catch (e) { return 0; } }, dz = [];
      /* okurken dönüp düzelttikleri: yalnız okuduğu usulde ekranda uyarısı çıkmış olanlar */
      (z.dz || []).forEach(function (x) { x.h.filter(kesin).forEach(function (h) { var u = usuller(h); if (h.tur !== "fazla" && u.indexOf(z.us || OKUS) >= 0) dz.push([h.sv, h.tur, ilk(h.ol || h.du), h.v + "/" + h.i, (W[h.v] || [])[h.i] || "", "", u, ekli(h, [x.k])]); }); });
      HPRapor.ekle({ i: KIM, m: "k", us: z.us || OKUS, dz: dz, on: o.devam && { i: o.devam.kim, yeni: z.kelime.filter(function (k) { return k.t0 != null && k.t0 * 16000 >= o.devam.n; }).map(function (k) { return k.v + "/" + k.i; }) }, a: o.a, b: o.b, sn: o.sn, kel: z.kelime.map(function (k) { return [k.v, k.i]; }), h: (z.ham || z.hata).filter(kesin).map(function (h) { var k = h.v + "/" + h.i, q = KIM + "|" + k + "#" + h.sv, g = geri(q); return [h.sv, h.tur, ilk(h.ol || h.du), k, (W[h.v] || [])[h.i] || "", g && g.c === "y" ? "y" : duz(q) ? "d" : "", usuller(h), ekli(h)]; }) }); if (o.rpS && HPRapor.sil) HPRapor.sil(o.rpS);   /* sade kaydın yalnız süreli raporu: aynı okuyuş iki kez sayılmaz */
    }
    function raporAc() { sus(); if (sonuc && sonuc.kis || !HPRapor.usullu(KIM)) raporla();   /* son dinleyiş bitmeden de açılır, bitince kendiliğinden yenilenir (kullanıcı, 02.01.2027: "rapor menüsünü göremedim") */
      HPRapor.goster(KIM); }
    var hs = null, bek = 0, hn = 0, anlatan = 0, anlatNo = 0, anlatIc = false, kend = false, tut = false, anlatBas = function () {}, bakBas = function () {}, anlatCiz = function () {}, kilit = null, mik = null, tekUrl = "";
    /* sesli anlatma: p.anlat sırayla çalar; her dokunuş (sus) onu durdurur */
    function anlatDur() { if (!anlatan) return; anlatan = 0; anlatNo++; if (UST && !tut) UST.buyut(""); if (kilit) kilit.release().catch(function () {}); kilit = null; anlatCiz(); }
    var cd = null, cz = 0, OYN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>', SESI = '<svg viewBox="0 0 24 24" aria-hidden="true" class="cz"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.3a8 8 0 0 1 0 11.4"/></svg>', KITI = '<svg viewBox="0 0 24 24" aria-hidden="true" class="cz"><path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.500-.3 6.500.2 8.500 1.800 2-1.600 5-2.100 8.500-1.800V4.800C17 4.500 14 5 12 6.500zM12 6.500V20"/></svg>', OK1 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4 7.5 12l8 8"/></svg>', OK2 = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 4l8 8-8 8"/></svg>', KES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 5.500h13v13h-13z"/></svg>';
    /* sesin [a, b] arasını çalar, bitince sonuç: çalındı mı */
    function parcaCal(el, src, a, b, no) {
      return new Promise(function (ok) {
        if (no !== anlatNo) return ok(false); var z = 0, son = -1, dn = 0, bit = false, bitir = function (t) { if (bit) return; bit = true; clearInterval(z); el.onloadedmetadata = null; if (no === anlatNo) el.pause(); ok(t); };
        var cal = function () { if (bit) return; if (a) el.currentTime = a; el.play().catch(function () { bitir(false); }); };
        el.onerror = function () { bitir(false); }; if (src && el.src !== src) el.src = src; else if (!a && el.readyState) el.currentTime = 0;
        if (el.readyState >= 1) cal(); else { el.onloadedmetadata = function () { el.onloadedmetadata = null; cal(); }; if (src) el.load(); }
        z = setInterval(function () { if (no !== anlatNo) return bitir(false); if (el.ended || b && el.currentTime >= b) return bitir(true); if (el.currentTime !== son) { son = el.currentTime; dn = 0; } else if (++dn > 400) bitir(false); }, 25);   /* 10 sn ilerlemezse geçilir */
      });
    }
    function sus() { if (!anlatIc) anlatDur(); if (mik) { var m = mik; mik = null; m.birak(); } clearTimeout(dur); hn++; clearInterval(bek); if (hs) hs.pause(); calan(null); }
    /* dinleme düğmesi (31.12.2026, kullanıcı istedi: uzun ayette okuma kesilebilsin): üstünde ▶, çalarken ■ Durdur; yeniden dokununca susar, ses bitince ya da kesilince eski hâline döner */
    function dinleD(d, ad, cal, temiz) { d._ad = ad; d._t = temiz; d.innerHTML = OYN + "<span>" + ad + "</span>"; d.onclick = function () { if (cd === d) { sus(); temiz(); return; } cal(); calan(d); }; }
    function calan(d) {
      clearInterval(cz); if (cd) { cd.classList.remove("cl"); cd.innerHTML = OYN + "<span>" + cd._ad + "</span>"; } cd = d; if (!d) return; d.classList.add("cl"); d.innerHTML = KES + "<span>Durdur</span>";
      var basladi = false; cz = setInterval(function () { if (hs && !hs.paused) basladi = true; else if (basladi) { calan(null); d._t(); } }, 100);
    }
    function yapayCal(n, yaz) {
      sus(); var no = hn; if (!hs) hs = new Audio(); hs.onloadedmetadata = null; hs.onerror = null; hs.src = KOK + "okuyus/ses/" + n + ".mp3?v=" + VS;
      hs.play().then(function () { if (no === hn) yaz(""); }).catch(function () { if (no === hn) { calan(null); yaz("Ses açılamadı. İnternetinizi kontrol edin."); } });
    }
    /* i < 0: bütün ayet; o kelimenin anı bilinmiyorsa da bütün ayet okunur. Ses dokunuşta hemen başlatılamaz (adres sorulur), o yüzden öğe dokunuşta hazırlanır */
    function hocaCal(v, i, yaz, i2) {   /* i2: kaide iki kelime arasındaysa son kelime */
      sus(); var no = hn, a = AY.filter(function (x) { return x.v === v; })[0]; if (!hs) hs = new Audio(); yaz("Açılıyor…");
      hoca(a).then(function (h) {
        if (no !== hn) return; var yr = function (n) { return h.S[a.k.slice(0, n).filter(Boolean).length]; }, j = i < 0 ? null : yr(i), j2 = j && i2 > i ? yr(i2) : j, c = function () { if (no === hn) { hs.pause(); clearInterval(bek); yaz(""); } };
        if (hs.src !== h.url) hs.src = h.url;
        if (!j && a.dua) { calan(null); yaz("Bu yerin sesi yok."); return; } var git = function () { if (no !== hn) return; hs.currentTime = j ? Math.max(0, j[0] / 1000 - .06) : 0; hs.play().then(function () { if (no !== hn) return; yaz(i >= 0 && !j ? "Bu kelime ayrı çalınamıyor, ayetin tamamı okunuyor." : ""); if (j) bek = setInterval(function () { if (hs.currentTime >= (j2 || j)[1] / 1000 + .08) c(); }, 25); }).catch(function () { if (no === hn) { calan(null); yaz("Ses başlamadı, bir daha dokunun."); } }); };
        hs.onerror = function () { if (no !== hn) return; if (!HI) { HI = 1; HOCA = {}; var d = cd; hocaCal(v, i, yaz, i2); calan(d); var ad = p.querySelector(".okh i"); if (ad) ad.textContent = HOCALAR[HI][1]; return; } calan(null); yaz("Hocanın sesi açılamadı. İnternetinizi kontrol edin."); };   /* Husarî'nin kaydı açılmazsa Minşâvî */
        if (hs.readyState >= 1) git(); else { hs.onloadedmetadata = function () { hs.onloadedmetadata = null; git(); }; hs.load(); }
      }).catch(function () { if (no === hn) { calan(null); yaz("Hocanın sesi açılamadı. İnternetinizi kontrol edin."); } });
    }
    /* yalnız o kelime: iki ucunda azıcık pay kalır */
    function aralik(k, L, K) {
      K = K || sonuc.kelime; var x = K.indexOf(k), on = K[x - 1], so = K[x + 1], a = k.t0, b = k.t1;
      L.forEach(function (h) { if (h.tur === "fazla") { a = h.t0; b = h.t1; } });
      if (a == null) { a = on && on.t1 != null ? on.t0 : null; b = so && so.t1 != null ? so.t1 : null; if (a == null) a = b == null ? null : b - 2; if (b == null && a != null) b = a + 2; return a == null ? null : [Math.max(0, a), b]; }
      /* Bitişik okuyuşta arada boşluk yoktur: pay bırakılmazsa kelimenin son (ya da ilk) harfi kesiliyordu (kullanıcı bildirdi, 1.1.2027). Yanlış hangi uçtaysa orada pay daha geniş, komşu kelimenin ucu duyulabilir */
      var ayt = AY.filter(function (q) { return q.v === k.v; })[0], n = ayt && ayt.k[k.i] ? ayt.k[k.i].length : 0, uc = function (s) { return (L || []).some(function (h) { return h.tur !== "fazla" && (h.y == null || !n || (s ? h.sonra || h.y >= n * .5 : h.y <= n * .4)); }); }, ba = on && on.t1 != null ? Math.max(0, a - on.t1) : .3, bo = so && so.t0 != null ? Math.max(0, so.t0 - b) : .3;
      return [Math.max(0, a - (uc(0) ? Math.min(.5, ba + .18) : Math.min(.2, ba + .1))), b + (uc(1) ? Math.min(.6, bo + .35) : Math.min(.35, bo + .2))];
    }
    /* kaide iki kelime arasındaysa ikisi birden: { a, b: kelimelerin sırası, h } ya da null */
    function ikili(ad, L) { var h = (L || []).filter(function (h) { return h.bag; })[0], i = +ad.split("/")[1]; return h ? { a: Math.min(i, i + h.bag), b: Math.max(i, i + h.bag), h: h } : null; }
    function aralikB(k, L, K) {
      K = K || sonuc.kelime; var q = ikili(k.v + "/" + k.i, L), bul = function (i) { return K.filter(function (x) { return x.v === k.v && x.i === i; })[0]; }, x, y; if (!q || !(x = bul(q.a)) || !(y = bul(q.b)) || !(x = aralik(x, [], K)) || !(y = aralik(y, [], K))) return aralik(k, L, K); return [Math.min(x[0], y[0]), Math.max(x[1], y[1])];
    }
    function parca(t) { var k = t[0].toFixed(2) + "-" + t[1].toFixed(2); if (!PU[k]) { PU[k] = parcaUrl(o.ses, t[0], t[1]); PU[k].catch(function () { delete PU[k]; }); } return PU[k]; }
    function cal(t, yaz) {
      sus(); var no = hn; if (!hs) hs = new Audio(); parca(t).then(function (u) { if (no !== hn) return; hs.onloadedmetadata = hs.onerror = null; hs.src = u; return hs.play(); }).catch(function () { if (no === hn) { calan(null); yaz("Ses başlamadı, bir daha dokunun."); } });
    }
    /* hatalı harf <i> içine alınır; yeri bulunamazsa bütün kelime */
    function noktala(w, k, L) { return harfHtmlU(w, k, L, function (h) { return UST ? h.sv : cins(h)[1]; }); }   /* sayfanın üstündeyken renk bölümün rengidir */
    /* sonuç Kur'an sayfasının üstünde: işaretler sayfaya, düğmeler alttaki kutuya */
    function boyaY() {
      if (UST && sonuc) UST.koy(isaretler(KIM, sonuc), harfleri(sonuc), AY);
    }
    var ilkY = false, adim = null, anlatBir = false, anlatL = [], anlatX = 0, anlatIlk = -1;
    /* sayfadaki yanlışlar, bölümlerine bakmadan okunan yerin başından sonuna (kullanıcı istedi, 30.12.2026): [kelime, bölüm, hata]. Her adım tek yanlıştır: kelimede birden çoksa harf sırasıyla, ayrı ayrı gösterilir (kullanıcı istedi, 31.12.2026). anl: "Yanlış uyarı" denen ve sonradan doğru okunan anlatılmaz */
    function sirali(anl) {
      var S = {}, L = []; sonuc.kelime.forEach(function (k, i) { S[k.v + "/" + k.i] = i; });
      sonuc.hata.forEach(function (h) { var k = h.v + "/" + h.i, a = k + "#" + h.sv, g; if (S[k] == null || !acik(h.sv)) return; g = geri(KIM + "|" + a); if (anl && (g && g.c === "y" || duz(KIM + "|" + a))) return; L.push([k, h.sv, h]); });
      var yr = function (h) { return h.sonra ? 1e3 : h.tur === "idgam" && h.bag > 0 ? 999 : h.y == null ? -1 : h.y; }; return L.sort(function (x, y) { return S[x[0]] - S[y[0]] || yr(x[2]) - yr(y[2]) || x[1] - y[1]; });
    }
    /* ağır ölçüde çok yer çıktıysa ve çoğu seri okumaktansa, üstteki seçim hatırlatılır */
    function usulNot() {
      var x = sonuc.ham || sonuc.hata, az = usul() !== "t" ? 0 : x.filter(function (h) { return h.tur === "kisa" && h.kat >= 1.2 || h.tur === "med"; }).length, c = function (t) { return '<p class="sa">' + t + "</p>"; }; if (usul() === "t") return az > 2 ? c("Seri okuduysanız en üstten “Seri (hadr)”ı seçin; kısa tutulan uzatmalar sayılmaz.") : "";
      /* üstte "Uzatmalar 3" yazarken "kısa uzatma sayılmadı" demek çelişki gibi okunuyordu: kalanların ne olduğu yazılır */
      var say = function (t) { return sonuc.hata.filter(function (h) { return h.tur === t && acik(h.sv) && kesin(h); }).length; }, hic = say("kisa"), cok = say("uzun"), y = (hic ? hic + " yer hiç uzatılmamış" : "") + (hic && cok ? ", " : "") + (cok ? cok + " yer gereksiz uzatılmış" : "");
      return c((seri() ? "Seri okuyuşta" : "Sade okuyuşta") + " kısa tutulan uzatma" + (seri() ? " ve gunne" : "") + " yanlış sayılmaz." + (y ? " Gösterilen " + y + " gibi duyuldu." : ""));
    }
    function evre(c) { ev = c; p.classList.toggle("okS3", c === "okS3"); p.classList.toggle("okKck", c === "okKck"); }
    function yerinde() {
      var a = document.createElement("div"), ka = ic.querySelector(".ka"), n = {}; a.className = "yAlt" + (o.hoca ? " hc" : ""); sonuc.hata.forEach(function (h) { if (acik(h.sv)) n[h.v + "/" + h.i] = 1; }); n = Object.keys(n).length; var ny = sirali().filter(function (x) { return kesin(x[2]); }).length, nb = {}; sonuc.hata.forEach(function (h) { var k = h.v + "/" + h.i; if (n && acik(h.sv)) nb[k] = nb[k] === 0 || kesin(h) ? 0 : 1; }); nb = Object.keys(nb).filter(function (k) { return nb[k]; }).length; var nk = n - nb;   /* nk: kesin yerler. Emin olunmayan (gri) sayıya girmez, ayrıca yazılır (kullanıcı bildirdi, 02.01.2027: 125 yer çıkmıştı) */
      a.innerHTML = '<button type="button" class="kp" aria-label="Kontrolü kapat">✕</button><p class="oz" role="status">' + (n ? (nk ? "<b>" + nk + " yere</b> bir daha bakın" + (ny > nk ? " (" + ny + " yanlış)" : "") + ". " : "") + (nb ? nb + " yerde emin değilim, gri renkli, yanlış sayılmadı. " : "") + "Renkli yere dokunun." : sonuc.kis ? "Okuyuşunuz bir daha dinleniyor…" : "Bakılacak bir yer çıkmadı, mâşâallah.") + '</p>';
      ic.insertBefore(a, ic.firstChild); ka.querySelector(".oz").className = ""; ["sa1", "yv", "hcG", "isl", "gn"].forEach(function (c) { var e = ka.querySelector("." + c); if (e) a.appendChild(e); }); if (n) { var iy = document.createElement("div"); iy.className = "ikK"; iy.innerHTML = ikiHtml(); a.insertBefore(iy, a.querySelector(".sa1")); iy.onclick = function (e) { var b = e.target.closest("[data-y]"); if (b) yolSec(b.dataset.y); }; }
      var u = document.createElement("details"); u.className = "uyk"; u.innerHTML = "<summary>Dinleyen bir yapay zekâdır, yanılabilir</summary>" + uy; a.appendChild(u);
      UST.bagla({ sec: function (k) { evre(""); k = asil(k, function (h) { return acik(h.sv); }); var L = sonuc.hata.filter(function (h) { return acik(h.sv) && h.v + "/" + h.i === k; }).map(function (h) { return h.sv; }), s = L.length ? Math.min.apply(null, L) : sv; var A = sirali(), x = A.findIndex(function (q) { return q[0] === k; }); if (x >= 0) return kend ? bakTek(x, A) : anlatTek(x, A); sus(); if (s !== sv) { sv = s; seviye(); goster(); } [].forEach.call(ic.querySelectorAll(".mt button"), function (b) { if (b.dataset.k === k) b.click(); }); var d = ic.querySelector(".ac:not([hidden]) .dn:not([hidden])"); if (d) d.click(); },   /* yanlışsız kelimeye dokununca okuyanın kendi sesi hemen çalar (kullanıcı istedi, 1.1.2027) */
        usul: usulDeg });
      /* Bitir'den sonra yanlışlara kendiliğinden geçilmez, üç seçenek çıkar (kullanıcı istedi, 31.12.2026 15:15; öncesinde ilk yanlış hemen anlatılıyordu). Sayfaya dönünce kutu tek satıra iner, renkler kalır; renkli yere dokununca anlatılır.
         Kayıt penceresinden "Okuyuşumu kontrol et" denince yanlışlar zaten istenmiştir, sorulmaz */
      if (o.on) {
        /* üstteki Temel / Harfler / Uzatmalar / Tecvid kutuları kalktı, cinsi merak eden sayıyı burada görür (kullanıcı istedi, 02.01.2027: "onlara çok bakmaz oldum") */
        var cinsler = function () { var c = [0, 0, 0, 0]; sirali().forEach(function (x) { if (kesin(x[2])) c[x[1] - 1]++; }); c = c.map(function (q, i) { return q ? '<b class="r' + (i + 1) + '">' + q + " " + ["temel", "harf", "uzatma", "tecvid"][i] + "</b>" : ""; }).filter(Boolean); return c.length ? '<p class="snK">' + c.join(", ") + "</p>" : ""; };
        var s3 = document.createElement("div"), kb = document.createElement("div"); s3.className = "sc3"; kb.className = "kcB";
        /* görünüş 02.01.2027 (kullanıcı istedi: "bembeyaz, çok sade; alttaki düğme gözükmüyor"): krem zemin, sayı altın halkada, düğmeler önem sırasıyla, "Sayfaya dön" hep altta görünür */
        var im = function (d) { return '<svg viewBox="0 0 24 24" aria-hidden="true" class="cz"><path d="' + d + '"/></svg>'; }, yk = function (e, d, t) { return '<button type="button" data-e="' + e + '">' + im(d) + "<span>" + t + "</span></button>"; },
          ek = (window.HPRapor ? yk("rapor", "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6", "Rapor") : "") + (o.hoca ? yk("hoca", "M21 3L10 14M21 3l-7 18-4-7-7-4z", "Hocama gönder") : o.pay ? yk("pay", "M12 15V4M8 7.500L12 3.500l4 4M5 12v8h14v-8", "Paylaş") : "");
        s3.innerHTML = '<div class="snU"><span class="snN' + (nk ? "" : " iyi") + '" aria-hidden="true">' + (nk || (sonuc.kis ? "…" : "✓")) + '</span><p class="oz" role="status"><b>' + (nk ? '<span class="snG">' + nk + " </span>Bakılacak yer" : sonuc.kis ? "Okuyuşunuz bitti" : "Mâşâallah") + "</b><small>" + (nk ? "Okuyuşunuz bitti" + (ny > nk ? " · " + ny + " muhtemel yanlış" : "") : sonuc.kis ? "Sonuç birazdan çıkar" : "Yanlış bir yer çıkmadı") + (nb ? "<br>" + nb + " yerde emin değilim, gri; sayılmadı" : "") + "</small></p></div>" + cinsler() + (sonuc.kis ? '<p class="snD"><i></i>Bir daha dinleniyor, birazdan kesinleşir</p>' : "") + (o.kc > Math.max(1.5, o.sn * .015) ? '<p class="snK">Telefon yetişemediği için yaklaşık ' + Math.round(o.kc) + " saniyelik ses kayda girmedi; oralarda yersiz uyarı çıkabilir.</p>" : "") + usulNot() + (sonuc.kis ? "" : krsHtml()) + (n ? ikiHtml() : "") + (ek ? '<div class="snE">' + ek + "</div>" : "") + '<div class="snA"><button type="button" data-e="don">Sayfaya dön</button></div>';
        kb.innerHTML = '<button type="button" class="an" data-e="ac">' + (nk ? "Yanlışlarım (" + nk + ")" : "Bakılacak yer (" + n + ")") + '</button>' + (window.HPRapor ? '<button type="button" class="an iki" data-e="rapor">Rapor</button>' : "") + '<button type="button" class="kpt" data-e="kapat" aria-label="Kontrolü kapat">✕</button>'; a.insertBefore(s3, a.firstChild); ic.insertBefore(kb, ic.firstChild);
        s3.onclick = kb.onclick = function (e) {
          var b = e.target.closest("[data-e],[data-y]"), t = b && (b.dataset.e || b.dataset.y); if (!t) return; if (b.dataset.y) return yolSec(t);
          if (t === "kars") krsYolla(b); else if (t === "rapor") raporAc(); else if (t === "ac") evre(""); else if (t === "don" && (n || sonuc.kis)) evre("okKck"); else { kapat(); if (t === "hoca" || t === "pay") o[t](); }
        };
      }
      boyaY(); if (!ilkY) { ilkY = true; if (o.don) setTimeout(donY, 0); else if (o.on) evre("okS3"); else if (sirali()[0]) setTimeout(function () { if (!bitti && UST && !anlatan && (ic.querySelector(".ac") || {}).hidden) anlatTek(0); }, 500); }
    }
    /* yarıda kalan sonuca dönüş: açık kelimenin kutusu açılır, ses kendiliğinden başlamaz */
    function donY() {
      var D = o.don; if (bitti) return; evre(D.e || ""); if (!D.h) return; var h = sonuc.hata.filter(function (h) { return acik(h.sv) && [h.v, h.i, h.sv, h.tur, h.y].join() === D.h.join(); })[0]; if (!h) return;
      var A = sirali(), x = A.findIndex(function (q) { return q[2] === h; }); if (x >= 0) bakTek(x, A);   /* kaldığı kelimeyi sessizce, büyütülmüş açar */
    }
    /* öbür kelimeye dokunulduysa hatanın yazıldığı kelime */
    function asil(k, sec) { var A = sonuc.hata.filter(sec); if (A.some(function (h) { return h.v + "/" + h.i === k; })) return k; var h = A.filter(function (h) { return h.bag && h.v + "/" + (h.i + h.bag) === k; })[0]; return h ? h.v + "/" + h.i : k; }
    /* "Sesli anlat": yanlışları sırayla kendisi gezer. "Kendim bakayım" (kend): ses çalmaz, kelime büyük durur, tarif okunur, okla ilerlenir (kullanıcı istedi, 1.1.2027). Seçilen, pencere kapanana dek sürer; bulunulan kelimeden öbürüne geçilir */
    function ikiHtml(seg) { return '<div class="' + (seg ? "ikS" : "ikB") + '" role="group" aria-label="Muhtemel yanlışlarım"><button type="button" data-y="s">' + SESI + "<span>Sesli anlat</span>" + (seg ? "" : "<small>Sırayla kendisi anlatır</small>") + '</button><button type="button" data-y="k">' + KITI + "<span>Kendim bakayım</span>" + (seg ? "" : "<small>Yazıyla okurum</small>") + "</button></div>"; }
    function ikiCiz() { var e = ic.querySelector(".ikS"); if (!e) return; [].forEach.call(e.children, function (b) { var s = b.dataset.y === "s"; b.setAttribute("aria-pressed", s ? !!anlatan : !anlatan); if (s) b.innerHTML = anlatan ? KES + "<span>Durdur</span>" : SESI + "<span>Sesli anlat</span>"; }); }
    function yolSec(y, buradan) {   /* buradan: açık duran yanlıştan sür */
      var A = sirali(), x = buradan ? Math.max(0, A.findIndex(function (q) { return q[2] === adim; })) : 0; if (y === "k" || anlatan) return bakTek(x, A);
      kend = false; evre(""); anlatBir = false; if (!buradan) { ic.querySelector(".ac").hidden = true; adim = null; [].forEach.call(ic.querySelectorAll(".mt button.se"), function (b) { b.classList.remove("se"); }); return anlatBas(); }
      tut = true; sus(); tut = false; if (!hs) hs = new Audio(); var D = sirali(1); x = D.findIndex(function (q) { return q[2] === adim; }); anlatL = x < 0 ? A : D; anlatX = anlatIlk = x < 0 ? Math.max(0, A.findIndex(function (q) { return q[2] === adim; })) : x; anlatBas(++anlatNo);
    }
    function bakTek(x, A) { kend = true; evre(""); A = A || sirali(); if (!A[x]) return; tut = true; sus(); bakBas(A[x]); tut = false; }
    /* tek yanlış: kelime büyür, anlatılır, yerine döner; sonrakine okla geçilir */
    function anlatTek(x, A) {
      sus(); evre(""); anlatL = A || sirali(); if (!anlatL[x]) return; anlatX = anlatIlk = x; anlatBir = true; if (!hs) hs = new Audio();
      anlatBas(++anlatNo);
    }
    function altY() { var a = ic.querySelector(".yAlt"), k = ic.querySelector(".ac"); if (a && k) { a.classList.toggle("ac2", !k.hidden && !anlatan); a.classList.toggle("ac3", !k.hidden); } ikiCiz(); }
    function goster() {
      if (UST && !tut && !anlatan) UST.buyut("");
      if (sonuc.uyum < .6 || !sonuc.kelime.length) { olmadi("<b>Okunan yer bulunamadı</b>Sayfa " + o.a + (o.b > o.a ? "-" + o.b : "") + " açıkken, sessiz bir yerde yeniden okuyun." + (YON && sonuc.duy ? '<br><small>Dinleyicinin duyduğu:</small><br><b lang="ar" dir="rtl" style="display:block;font:400 1.15rem/1.8 KuranYazi,serif;overflow-wrap:anywhere">' + esc(sonuc.duy) + "</b>" : "")); return; }
      var H = {}, ES = {}, n = 0, G = [], ay = {}; sonuc.hata.forEach(function (h) { if (h.sv !== sv) return; var k = h.v + "/" + h.i; if (!H[k]) { H[k] = []; n++; } H[k].push(h); if (h.bag) { var e = esi(h); k = e.v + "/" + e.i; (ES[k] = ES[k] || []).push(e); } });
      /* bölüm düğmelerinde yer sayısı, altında renklerin anlamı */
      [].forEach.call(p.querySelectorAll(".sv button"), function (b) { var Y = {}; sonuc.hata.forEach(function (h) { if (h.sv === +b.dataset.s) Y[h.v + "/" + h.i] = 1; }); b.querySelector("b").textContent = Object.keys(Y).length || ""; });
      var RN = CINS[sv - 1].map(function (c) { var x = sonuc.hata.filter(function (h) { return h.sv === sv && cins(h) === c; }).length; return x ? '<span class="r' + c[1] + '">' + c[0] + " " + x + "</span>" : ""; }).join("");
      sonuc.kelime.forEach(function (k) { ay[k.v] = ay[k.v] || {}; ay[k.v][k.i] = k; });
      /* bu bölümde anlatılacak yer kaldı mı ("Yanlış uyarı" denen ve sonradan doğru okunan anlatılmaz) */
      function kalan(s) { return acik(s) && sonuc.hata.some(function (h) { var k = KIM + "|" + h.v + "/" + h.i + "#" + s, g; if (h.sv !== s) return false; g = geri(k); return !(g && g.c === "y") && !duz(k); }); }
      var html = AY.filter(function (a) { return ay[a.v]; }).map(function (a) {
        var i = -1, s = a.y.split(" ").map(function (w) { if (HARF.test(w)) i++; else return ikiKat(harfHtml(osman(w))); var k = a.v + "/" + i; if (!ay[a.v][i]) return ""; G.push([k, w, ay[a.v][i], a.k[i]]); var g = geri(KIM + "|" + k + "#" + sv); return '<button type="button" data-k="' + k + '" data-n="' + (G.length - 1) + '" class="' + (H[k] ? "uy1 r" + cins(H[k][0])[1] + (g && g.c === "y" ? " yn" : "") + (duz(KIM + "|" + k + "#" + sv) ? " dz" : "") : g ? "kc" : "") + '">' + noktala(w, a.k[i], (H[k] || []).concat(ES[k] || [])) + "</button>"; });
        /* ayet gülü son kelimeden ayrılıp satır başına düşmez */
        var gul = '<span class="no">' + (a.dua ? a.n ? String(a.n) : "۝" : (a.ay || a.v).split(":")[1]).replace(/\d/g, function (n) { return "٠١٢٣٤٥٦٧٨٩"[n]; }) + "</span>", sn = s.length - 1; while (sn > 0 && !s[sn]) sn--;
        s[sn] = '<span class="bag">' + s[sn] + "\u00a0" + gul + "</span>"; return s.join(" ");
      }).join(" ");
      ic.innerHTML = '<div class="ka">' + (sonuc.eski ? '<div class="yv"><p class="sa">Kontrol, bu sonuçtan sonra geliştirildi. Yeni hâlini görmek için kaydı bir daha dinletin.</p><button type="button" class="an yy">Yeniden kontrol et</button></div>' : "") + '<p class="oz" role="status">' + (n ? sonuc.kelime.length + " kelime dinlendi, " + n + " yere bir daha bakın." : sonuc.kelime.length + " kelime dinlendi. Bu bölümde bakılacak bir yer çıkmadı, mâşâallah.") + "</p>" + (RN ? '<div class="rn">' + RN + "</div>" : "") + ([1, 2, 3, 4].some(kalan) ? '<button type="button" class="an sa1"></button>' : "") +
        '<div class="mt">' + html + "</div>" + ISL + '<p class="sa">' + (n ? "Renkli kelimeye dokunup dinleyin. " : "") + (YON || HAK ? "Kontrol bir hatayı kaçırdıysa o kelimeye dokunup bildirin." : n ? "" : "Dinlemek istediğiniz kelimeye dokunun.") + '</p><div class="gy"></div><div class="gn"></div>' + (window.HPRapor ? '<button type="button" class="an yy rpB">Raporu görüntüle</button>' : gidis(sv)) + (o.sn > ENCOK ? '<p class="sa">Kaydın ilk 10 dakikası dinlendi.</p>' : "") + (sonuc.eski ? "" : '<button type="button" class="an yy">Bu kaydı yeniden kontrol et</button>') + "<details><summary>Bu kontrol ne kadar güvenilir?</summary>" + (AY.some(function (a) { return a.dua; }) ? "<p>Dinleyici Kur'an okuyuşuyla yetiştirildi. Dualarda boş uyarı daha çok çıkabilir.</p>" : "") + uy + '</details></div><div class="ac" hidden></div>';
      var kt = ic.querySelector(".ac");
      function gonderCiz(t) {
        var e = ic.querySelector(".gn"), n = bekleyen().length; e.innerHTML = t ? '<p class="oz" role="status">' + t + "</p>" : n && (YON ? window.HPTalimat && HPTalimat.yolla : HAK) ? '<button type="button" class="an">İşaret ve yazıları ' + KIME() + ' gönder (' + n + ")</button>" : "";
        var x = e.querySelector("button"); if (x) x.onclick = function () { x.disabled = true; if (!YON) x.textContent = "Gönderiliyor…"; yolla().then(function (r) { if (e.isConnected) gonderCiz(r === true ? GITTI() : r || "Gönderilemedi, telefonunuzda duruyor."); if (r !== true && e.isConnected) setTimeout(function () { if (e.isConnected) gonderCiz(); }, 4000); }); };
      }
      var BASKA = function (ad) { return [1, 2, 3, 4].filter(function (v) { return v !== sv && acik(v) && sonuc.hata.some(function (h) { return h.sv === v && h.v + "/" + h.i === ad; }); }); };
      gonderCiz(); if (ic.querySelector(".rpB")) ic.querySelector(".rpB").onclick = raporAc; ic.querySelector(".yy:not(.rpB)").onclick = function () { sus(); basla(); }; if (sonuc.kis) [].forEach.call(ic.querySelectorAll(".yy"), function (x) { x.hidden = true; });
      /* yanlış kelimeyi yeniden okuma: yalnız o kelime dinlenir; sonuç bu bölümün hatalarına bakar */
      function tekrarKur(b, g, L) {
        var P = g[0].split("/"), i = +P[1], a = AY.filter(function (x) { return x.v === P[0]; })[0], T = tekrarYeri({ k: a.k, W: a.y.split(" ").filter(function (w) { return HARF.test(w); }) }, i), to = kt.querySelector(".to"), ts = kt.querySelector(".ts"), td = kt.querySelector(".td"), ark = KIM + "|" + g[0] + "#" + sv, mesgul = false;
        var ad = function () { to.classList.remove("ky"); to.disabled = false; to.textContent = "🎤 Tekrar oku"; };
        var soyle = function (K) { var no = ++anlatNo; anlatan = 0; if (!hs) hs = new Audio(); anlatListe().then(function (A) { return K.reduce(function (s, k) { return s.then(function () { if (no === anlatNo && A[k] != null) return parcaCal(hs, KOK + "okuyus/anlat/" + A[k] + ".mp3?v=" + VA, 0, 0, no); }); }, Promise.resolve()); }).catch(function () {}); };
        var yaz = function (h, c) { ts.className = "ts" + (c ? " " + c : ""); ts.innerHTML = h; };
        ad(); if (T.W.length > 1) yaz("Kaidesi komşu kelimeye bağlı, şöyle okuyun: <b lang='ar'>" + esc(T.W.join(" ")) + "</b>"); if (duz(ark)) yaz("✓ Bu kelimeyi sonradan doğru okudunuz.", "iyi");
        to.onclick = function () {
          if (mik) { mik.dur(); return; } if (mesgul) return; if (isci && isci.mes) { yaz("Okuyuşunuzun sonu hâlâ dinleniyor, birkaç saniye sonra deneyin."); return; } sus();
          if (hs) { hs.muted = true; var q = hs.play(); if (q) q.then(function () { hs.pause(); hs.muted = false; }, function () { hs.muted = false; }); }   /* sonuç dokunmadan söylenebilsin */
          var m = mik = dinleyen(); to.classList.add("ky"); to.textContent = "■ Dinliyorum, bitince dokunun"; yaz(T.W.length > 1 ? "Şimdi okuyun: <b lang='ar'>" + esc(T.W.join(" ")) + "</b>" : "Şimdi yalnız bu kelimeyi okuyun."); td.hidden = true;
          m.son.then(function (blob) {
            var benim = mik === m; if (benim) mik = null; if (!to.isConnected) return; ad(); if (!benim || !blob) { if (benim) yaz("Ses alınamadı, bir daha deneyin."); return; }
            if (tekUrl) URL.revokeObjectURL(tekUrl); tekUrl = URL.createObjectURL(blob); td.hidden = false; to.disabled = mesgul = true; yaz("Kontrol ediliyor…");
            return cozSes(blob).then(function (x) { return new Promise(function (ok, yok) {
              if (bitti) return; if (!isci) isci = new Worker(KOK + "okuyus/isci.js?v=" + V + ISK + ZEL); isci.onerror = function () { isci = null; yok(); };
              isci.onmessage = function (e) { if (e.data.hata === "ses") ok(null); else if (e.data.hata) yok(); else if (e.data.son) ok(e.data.son); };
              isci.postMessage({ x: x, ay: [{ v: a.v, k: T.k }], tek: 1 }, [x.buffer]);
            }); }).then(function (z) {
              mesgul = false; if (!to.isConnected) return; ad(); suz(z, 1);
              if (!z || z.uyum < .6 || !z.kelime.some(function (k) { return k.i === T.h; }) || z.hata.some(function (h) { return h.i === T.h && h.tur === "belirsiz"; })) { yaz("Kelime anlaşılamadı. Sessiz bir yerde, telefona yakın bir daha okuyun."); soyle(["anlasilmadi"]); return; }
              var H = z.hata.filter(function (h) { return (h.i === T.h || h.bag && h.i + h.bag === T.h) && acik(h.sv) && (h.sv === sv || h.y != null && L.some(function (l) { return l.y != null && l.y === h.y - T.e; })); });   /* aynı harf başka cinsten yanlışsa (gunne yerine şeddesiz) yine olmamıştır */
              /* yanlış bulunan harf bu defa açıkça doğru duyulmadıysa "doğru" denmez (kullanıcı bildirdi, 02.01.2027: "tunzira" yerine ikinci defa da "yunzira" okudu, kabul edildi) */
              var kd = z.kelime.filter(function (k) { return k.i === T.h; })[0].dy || []; if (!H.length && L.some(function (l) { return l.y != null && /^(harf-?|hareke-?|sedde|kisa)$/.test(l.tur) && kd.indexOf(l.y + T.e) < 0; })) { yaz("O harf açıkça duyulmadı. Kelimeyi baştan, tane tane bir daha okuyun."); soyle(["anlasilmadi"]); return; }
              if (!H.length) { duz(ark, 1); b.classList.add("dz"); boyaY(); yaz("✓ Bu defa doğru okudunuz, mâşâallah.", "iyi"); soyle(["dogru"]); if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} return; }
              yaz("Henüz olmadı. " + H.map(acikla).join(" "), "kotu"); soyle(H.reduce(function (o, h) { cumleler(h).forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); }); return o; }, ["olmadi"]));
            });
          }).catch(function (e) { mesgul = false; if (mik === m) mik = null; if (!to.isConnected) return; ad(); yaz(e && /NotAllowed|Security/.test(e.name) ? "Mikrofon izni verilmedi. Telefonun ayarlarından izin verin." : "Kontrol tamamlanamadı, bir daha deneyin."); });
        };
        dinleD(td, "Yeni okuyuşumu dinle", function () { sus(); var no = hn; if (!hs) hs = new Audio(); hs.onloadedmetadata = hs.onerror = null; hs.src = tekUrl; hs.play().catch(function () { if (no === hn) calan(null); }); }, function () {});
      }
      /* yönetici yanlış hakkında kendi sözüyle yazar; yazdıkça telefonda saklanır, işaretlerle birlikte gider */
      function yaziKutusu(kap, k, m, ad, ek) {   /* ek(): yöneticiye gidecek işarette kelime ve açıklaması */
        if (!YON && !HAK) return;
        var v = geri(k), e = document.createElement("div"); e.className = "yk1"; e.innerHTML = '<textarea rows="2" maxlength="600" aria-label="' + ad + '" placeholder="' + ad + '"></textarea><button type="button" hidden>' + (YON ? "Claude'a" : "Yöneticiye") + ' gönder</button><p class="hy" role="status"></p>'; kap.appendChild(e);
        var t = e.querySelector("textarea"), b = e.querySelector("button"), h = e.querySelector("p"), boy = function () { t.style.height = "auto"; t.style.height = Math.min(180, t.scrollHeight + 4) + "px"; };
        t.value = v && v.n || ""; b.hidden = !t.value || !!(v && v.g); if (v && v.n && v.g) h.textContent = "Bu yazı gönderildi. Değiştirirseniz yeniden gönderebilirsiniz."; if (t.value) boy();
        t.onfocus = function () { sus(); if (UST) UST.buyut(""); setTimeout(function () { t.scrollIntoView({ block: "center" }); }, 350); };
        t.oninput = function () { var y = t.value.replace(/\s+/g, " ").trim(), w = geri(k); geri(k, y || w && w.c ? ekli({ c: w && w.c || "", m: m(), n: y }, ek) : null); b.hidden = !y; h.textContent = ""; boy(); gonderCiz(); };
        b.onclick = function () { b.disabled = true; if (!YON) h.textContent = "Gönderiliyor…"; yolla().then(function (r) { b.disabled = false; h.textContent = r === true ? GITTI() : r || "Gönderilemedi, yazınız telefonunuzda duruyor."; b.hidden = r === true; if (e.isConnected) gonderCiz(); }); };
      }
      yaziKutusu(ic.querySelector(".gy"), KIM + "|genel#" + sv, function () { return SV[sv - 1][0] + ", sayfa " + o.a + (o.b > o.a ? "-" + o.b : ""); }, "Bu okuyuş hakkında " + (YON ? "Claude'a" : "yöneticiye") + " yazın…");
      var ab = ic.querySelector(".sa1"), bekle = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); };
      anlatCiz = function () { if (ab) ab.classList.toggle("dv", !!anlatan); if (UST && ab && ab.closest(".yAlt")) ab.closest(".yAlt").classList.toggle("ac1", !!anlatan); if (ab) ab.textContent = anlatan ? "■ Anlatmayı durdur" : "🔊 Yanlışları sesli anlat"; [].forEach.call(ic.querySelectorAll(".mt button.par"), function (x) { x.classList.remove("par"); }); if (UST) altY(); }; anlatCiz();
      /* kelime seçiliyse oradan, değilse baştan: Temel, Harfler, Uzatmalar, Tecvid */
      if (UST) yerinde();
      function bolum(s) { if (s === sv) return; sv = s; seviye(); goster(); }
      if (ab) ab.onclick = function () { if (anlatan) return sus(); anlatBir = false; if (!UST && !ic.querySelector(".mt button.uy1.se:not(.yn):not(.dz)")) bolum([1, 2, 3, 4].filter(kalan)[0]); anlatBas(); };
      function buyuk(g, L) { var P = g[0].split("/"), iki = ikili(g[0], L); return iki ? G.filter(function (y) { return y[0] === P[0] + "/" + iki.a || y[0] === P[0] + "/" + iki.b; }).map(function (y) { return noktala(y[1], y[3], y[0] === g[0] ? L : L.filter(function (h) { return h.bag; }).map(esi)); }).join(" ") : noktala(g[1], g[3], L); }
      bakBas = function (q) {
        if (q[1] !== sv) { bolum(q[1]); return bakBas(q); } var b = [].filter.call(ic.querySelectorAll(".mt button.uy1"), function (y) { return y.dataset.k === q[0]; })[0]; if (!b) return;
        adim = q[2]; b.click(); UST.buyut(q[0], buyuk(G[+b.dataset.n], [q[2]]));
      };
      anlatBas = function (suren) {   /* suren: önceki bölümden devam eden anlatmanın numarası */
        if (!suren) { sus(); if (UST) { anlatL = sirali(1); var s0 = ic.querySelector(".mt button.se"); anlatX = s0 ? Math.max(0, anlatL.findIndex(function (q) { return q[2] === adim; }), 0) : 0; } } if (!hs) hs = new Audio();
        if (!suren) { hs.onloadedmetadata = null; hs.src = KOK + "okuyus/anlat/" + (UST && anlatL.length ? 0 : kalan(sv) ? 228 + sv : 5) + ".mp3?v=" + VA; hs.play().catch(function () {}); }   /* 229-232: bölümün adı */
        anlatan = 1; var no = suren || ++anlatNo; anlatCiz(); if (!kilit) try { navigator.wakeLock.request("screen").then(function (k) { if (no === anlatNo) kilit = k; else k.release(); }, function () {}); } catch (e) {}
        var B = [].slice.call(ic.querySelectorAll(".mt button.uy1:not(.yn):not(.dz)")), sec = B.filter(function (x) { return x.classList.contains("se"); })[0]; if (sec) B = B.slice(B.indexOf(sec));
        Promise.all([anlatListe(), yapayListe()]).then(function (z) {
          var A = z[0], Y = z[1], say = function (k) { return A[k] == null ? Promise.resolve(false) : parcaCal(hs, KOK + "okuyus/anlat/" + A[k] + ".mp3?v=" + VA, 0, 0, no); }, dur = function () { return no !== anlatNo; };
          function yer(x) {
            if (dur()) return; if (UST) { anlatX = x; var q = anlatL[x], ayni = !anlatBir && q && anlatL[x + 1] && anlatL[x + 1][0] === q[0]; if (q && q[1] !== sv) { bolum(q[1]); return anlatBas(no); } }
            if (x >= (UST ? anlatL : B).length) { var so = !UST && B.length ? [1, 2, 3, 4].filter(function (s) { return s > sv && kalan(s); })[0] : 0; return ((UST ? sirali() : B).length && !so ? say("son") : Promise.resolve()).then(function () { return so ? bekle(500) : null; }).then(function () { if (dur()) return; if (so) { bolum(so); anlatBas(no); return; } sus(); kt.hidden = true; if (UST) { altY(); UST.sec(""); } [].forEach.call(ic.querySelectorAll(".mt button.se"), function (q) { q.classList.remove("se"); }); }); }
            var b = UST ? [].filter.call(ic.querySelectorAll(".mt button.uy1"), function (y) { return y.dataset.k === q[0]; })[0] : B[x]; if (!b) return yer(x + 1); var g = G[+b.dataset.n], L = UST ? [q[2]] : H[g[0]], P = g[0].split("/"), t = aralikB(g[2], L), iki = ikili(g[0], L), ayt = AY.filter(function (q) { return q.v === P[0]; })[0], K = [], yn = Y[tekBasina(g[3], g[1])];
            anlatIc = true; adim = UST ? q[2] : null; b.click(); anlatIc = false; if (UST) UST.buyut(g[0], buyuk(g, L)); [].forEach.call(ic.querySelectorAll(".mt button.par"), function (q) { q.classList.remove("par"); }); b.classList.add("par");
            L.forEach(function (h) { cumleler(h).forEach(function (k) { if (K.indexOf(k) < 0) K.push(k); }); });
            /* doğrusu Husarî'den (kullanıcı istedi, 30.12.2026); kaide komşu kelimeye bağlıysa ikisi birden. Açılmazsa ya da duaysa yapay ses */
            var pu = t ? parca(t).catch(function () { return null; }) : null, T = tekrarYeri({ k: ayt.k, W: ayt.y.split(" ").filter(function (w) { return HARF.test(w); }) }, +P[1]), x0 = +P[1] - T.h, x1 = x0 + T.W.length - 1, sira = function (i) { return ayt.k.slice(0, i).filter(Boolean).length; };
            if (iki) { x0 = Math.min(x0, iki.a); x1 = Math.max(x1, iki.b); } var yapay = yn != null && !iki ? [KOK + "okuyus/ses/" + yn + ".mp3?v=" + VS, 0, 0] : null, dogru = !hocaVar(ayt) ? Promise.resolve(null) : hoca(ayt).then(function (h) { var a = h.S[sira(x0)], b = h.S[sira(x1)]; if (!a || !b) a = b = h.S[sira(+P[1])]; return a ? [h.url, Math.max(0, a[0] / 1000 - .06), b[1] / 1000 + .08] : null; }).catch(function () { return null; });
            return (!x || UST && (anlatIlk === x || anlatL[x - 1][0] === q[0]) ? bekle(UST ? 700 : 0) : say("sirada")).then(function () { return K.reduce(function (s, k) { return s.then(function (t) { if (!dur()) return say(k).then(function (c) { return t || c; }); }); }, Promise.resolve(false)); }).then(function (c) { if (!c && anlatBir && !dur()) return bekle(4000); })   /* ses açılmazsa da büyük kelime görülsün */
              
              /* aynı kelimede başka bölümden de yanlış varsa önce hepsi söylenir, okunuşlar bir kez dinletilir */
              .then(function () { if (!dur() && !(UST && ayni) && t && !L.some(function (h) { return h.tur === "atla" && !h.du; })) return say("siz").then(function () { return pu; }).then(function (u) { return u ? parcaCal(hs, u, 0, 0, no) : null; }).then(function () { return bekle(250); }); })
              .then(function () { return dur() || UST && ayni ? null : Promise.race([dogru, bekle(6000)]); }).then(function (q) { if ((q || yapay) && !dur() && !(UST && ayni)) return say("boyle").then(function () { return q ? parcaCal(hs, q[0], q[1], q[2], no) : false; }).then(function (c) { if (!c && yapay && !dur()) return parcaCal(hs, yapay[0], 0, 0, no); }); })
              .then(function () { return dur() || !UST || ayni || anlatBir && kend ? null : UST.buyut(""); }).then(function () { return bekle(anlatBir ? 0 : 500); }).then(function () { if (!anlatBir) return yer(x + 1); if (!dur()) { tut = kend; sus(); tut = false; } });   /* kelime yerine döner, sonra sayfa öbürüne kayar */
          }
          var bas = new Promise(function (ok) { var i = setInterval(function () { if (dur() || hs.ended || hs.error) { clearInterval(i); clearTimeout(zz); ok(); } }, 40), zz = setTimeout(function () { clearInterval(i); ok(); }, 6000); });
          if (UST) { if (!suren) anlatIlk = anlatX; return (suren ? Promise.resolve() : bas).then(function () { return yer(anlatX); }); }
          return (suren ? say("g" + sv) : bas).then(function () { return yer(0); });
        }).catch(function () { if (no !== anlatNo) return; sus(); var e = ic.querySelector(".oz"); if (e) e.textContent = "Sesli anlatma açılamadı. İnternetinizi kontrol edin."; });
      };
      ic.querySelector(".mt").onclick = function (e) {
        var b = e.target.closest("button"); if (!b) return; if (UST && !anlatIc && !tut) UST.buyut(""); if (!H[b.dataset.k] && ES[b.dataset.k]) { var as = asil(b.dataset.k, function (h) { return h.sv === sv; }); b = [].filter.call(ic.querySelectorAll(".mt button"), function (x) { return x.dataset.k === as; })[0] || b; } var g = G[+b.dataset.n], L = H[g[0]] || [], gk = KIM + "|" + g[0] + "#" + sv;
        [].forEach.call(ic.querySelectorAll(".mt button"), function (x) { x.classList.toggle("se", x === b); });
        /* uyarılar arasında gezme: kelimenin hemen altında, hep aynı yerde */
        var UY = [].slice.call(ic.querySelectorAll(".mt button.uy1")), kac = UY.indexOf(b), onceki = UY.filter(function (x) { return +x.dataset.n < +b.dataset.n; }).pop(), sonraki = UY.filter(function (x) { return +x.dataset.n > +b.dataset.n; })[0], tekrarli = L.length && navigator.mediaDevices && window.MediaRecorder;
        if (UST && L.length) { if (L.indexOf(adim) < 0) adim = (sirali().filter(function (q) { return q[0] === g[0] && q[1] === sv; })[0] || [0, 0, L[0]])[2]; L = [adim]; } else adim = null;
        if (UST) {   /* sayfadaki sırayla, bölümden bölüme; anlatırken basılırsa anlatma o yerden sürer */
          var sr = function (k) { return sonuc.kelime.findIndex(function (w) { return w.v + "/" + w.i === k; }); }, SL = anlatan ? anlatL : sirali(), ys = SL.findIndex(function (q) { return q[2] === adim; });
          var gec = function (y) { return SL[y] && { click: function () { if (anlatan && !anlatBir) { sus(); anlatX = anlatIlk = y; anlatBas(++anlatNo); return; } if (kend) bakTek(y, SL); else anlatTek(y, SL); } }; };
          sonraki = ys < 0 ? gec(SL.findIndex(function (q) { return sr(q[0]) > sr(g[0]); })) : gec(ys + 1); onceki = ys < 0 ? null : gec(ys - 1);
        }
        var gez = (UST ? onceki || sonraki : UY.length > (kac < 0 ? 0 : 1)) ? '<div class="gz"><button type="button" class="oy"' + (onceki ? "" : " disabled") + '>' + (UST ? OK1 + "Önceki" : "‹ Önceki yer") + '</button><span>' + (UST ? ys < 0 ? L.length ? "" : "<small>" + (sonuc.hata.some(function (h) { return acik(h.sv) && h.v + "/" + h.i === g[0]; }) ? "Bu bölümde yanlış yok" : "Yanlış çıkmadı") + "</small>" : "<small>" + SV[sv - 1][0] + "</small> " + (ys + 1) + " / " + SL.length : kac < 0 ? "" : (kac + 1) + " / " + UY.length) + '</span><button type="button" class="sy"' + (sonraki ? "" : " disabled") + ">" + (UST ? "Sonraki" + OK2 : "Sonraki yer ›") + "</button></div>" : "";
        var TO = tekrarli ? '<button type="button" class="to"></button>' : "";   /* sayfada iki sıra, üçer düğme (kullanıcı istedi, 31.12.2026) */
        var GB = (YON || HAK ? '<div class="di gb">' +
          (L.length ? '<button type="button" data-c="d">✓ Doğru uyarı</button><button type="button" data-c="y">✗ Yanlış uyarı</button>' : '<button type="button" data-c="k">Burada hatam vardı, kaçırdı</button>') + "</div>" : "");
        kt.innerHTML = (UST && L.length ? ikiHtml(1) : "") + '<button type="button" class="ik" aria-label="Kapat">✕</button>' + (UST ? "" : '<b class="kl">' + noktala(g[1], g[3], H[g[0]]) + "</b>") + gez + (L.length ? L.map(function (h) { return '<p><span class="ci r' + (UST ? h.sv : cins(h)[1]) + '">' + cins(h)[0] + "</span> " + acikla(h) + "</p>" + siz(h); }).join("") : UST ? gez ? "" : "<p style='min-height:36px;margin:2px 48px 6px 2px'>Bu kelimede yanlış çıkmadı.</p>" : "<p>Bu bölümde bu kelimede bakılacak bir şey çıkmadı.</p>") + (UST && L.length ? GB : "") + (UST ? [] : BASKA(g[0])).map(function (v) { return '<button type="button" class="bk" data-s="' + v + '">Bu kelimede “' + SV[v - 1][0] + "” bölümünde uyarı var ›</button>"; }).join("") + '<div class="di uc">' + '<button type="button" class="dn">Kendi sesim</button><button type="button" class="hd">Hocadan dinle</button><button type="button" class="yd" hidden>Yapay ses</button></div><div class="okT"><div class="iki">' + (UST ? L.length ? '<button type="button" class="tf"></button>' : "" : TO) + '<button type="button" class="ha">Ayeti hocadan dinle</button>' + (UST ? TO : "") + '</div>' + (tekrarli ? '<p class="ts" role="status"></p><button type="button" class="td" hidden>Yeni okuyuşumu dinle</button>' : "") + '</div><p class="hy" role="status"></p>' + (UST && L.length ? "" : GB); kt.hidden = false; kt.scrollTop = 0;
        if (!UST) ayir(kt); var ayB = AY.filter(function (a) { return a.v === g[0].split("/")[0]; })[0] || {}, okh = document.createElement("p"); okh.className = "okh"; okh.innerHTML = ayB.dua && !ayB.of ? "Okuyan: Nur Penceresi" : "Hoca: <i>" + HOCALAR[HI][1] + "</i> · Quran Foundation";   /* kaynağın yazılması kullanım şartı; en altta durur (kullanıcı istedi, 30.12.2026) */
        var t = aralikB(g[2], L), iki = ikili(g[0], L), dua = !!ayB.dua, ev = dua || !!ayB.ay; if (!t) kt.querySelector(".dn").hidden = true;
        if (dua) { kt.querySelector(".ha").hidden = true; if (!hocaVar(ayB)) kt.querySelector(".hd").hidden = okh.hidden = true; }   /* duaların çoğunda hoca kaydı yok */
        [[".oy", onceki], [".sy", sonraki]].forEach(function (x) { var d = kt.querySelector(x[0]); if (d && x[1]) d.onclick = function () { x[1].click(); }; });
        var ozet = function () { return (ev && o.ad ? o.ad + " · " : "") + g[1] + (L.length ? " · " + L.map(function (h) { return h.sv + " " + h.tur + " " + (h.ol || "-") + ">" + (h.du || "-") + " " + h.f; }).join("; ") : "") + (g[2].du ? " · duyduğu: " + g[2].du + (g[2].ya ? " · küçük farklar: " + g[2].ya.slice(0, 6).join(", ") : "") : "") + (L.some(function (h) { return h.yd != null; }) ? " · yeni dinleyici: " + L.map(function (h) { return h.yd == null ? "-" : h.yd; }).join("; ") : "") + (sonuc.eski ? " · eski sonuç" : " · " + V); };
        var kime = YON ? "Claude'a" : "yöneticiye", ek = function () { return { w: g[1], a: L.map(function (h) { return acikla(h).replace(/<[^>]+>/g, ""); }).join(" ") }; };
        yaziKutusu(kt, gk, ozet, L.length ? "Bu yanlış hakkında " + kime + " yazın…" : "Bu kelime hakkında " + kime + " yazın…", ek); kt.appendChild(okh);
        var isle = function () { var v = geri(gk); [].forEach.call(kt.querySelectorAll(".gb button"), function (x) { x.setAttribute("aria-pressed", !!v && v.c === x.dataset.c); }); b.classList.toggle("yn", !!v && v.c === "y"); b.classList.toggle("kc", !!v && v.c === "k"); gonderCiz(); boyaY(); };
        if (kt.querySelector(".ikS")) kt.querySelector(".ikS").onclick = function (e) { var x = e.target.closest("[data-y]"); if (x) yolSec(x.dataset.y, 1); };
        if (kt.querySelector(".gb")) kt.querySelector(".gb").onclick = function (e) {
          var x = e.target.closest("button"); if (!x) return; var v = geri(gk), c = x.dataset.c;
          var not = v && v.n || "", ayni = v && v.c === c; geri(gk, ayni && !not ? null : ekli({ c: ayni ? "" : c, m: ozet(), n: not }, ek)); isle();
        };
         kt.querySelector(".ik").onclick = function () { kt.hidden = true; b.classList.remove("se"); sus(); if (UST) { UST.buyut(""); altY(); UST.sec(""); } }; isle();
        [].forEach.call(kt.querySelectorAll(".bk"), function (x) { x.onclick = function () { sus(); sv = +x.dataset.s; koy("hp_okuyus_sv", sv); seviye(); goster(); var y = [].filter.call(ic.querySelectorAll(".mt button"), function (q) { return q.dataset.k === g[0]; })[0]; if (y) y.click(); }; });
        if (tekrarli) tekrarKur(b, g, L);
        var hy = kt.querySelector(".hy"), yaz = function (y) { hy.textContent = y; }, bosalt = function () { yaz(""); }, P = g[0].split("/"); sus();
        yapayListe().then(function (Y) { var n = Y[tekBasina(g[3], g[1])], d = kt.querySelector(".yd"); if (n == null || iki || !d || !b.classList.contains("se")) return; d.hidden = false; dinleD(d, "Yapay ses", function () { yapayCal(n, yaz); }, bosalt); });
        var tf = kt.querySelector(".tf"); if (tf) { tf.innerHTML = OYN + "<span>Tarifi dinle</span>"; tf.onclick = function () { anlatTek(ys, SL); }; } dinleD(kt.querySelector(".dn"), "Kendi sesim", function () { bosalt(); cal(t, yaz); }, bosalt); dinleD(kt.querySelector(".hd"), "Hocadan dinle", function () { if (iki) hocaCal(P[0], iki.a, yaz, iki.b); else hocaCal(P[0], +P[1], yaz); }, bosalt); dinleD(kt.querySelector(".ha"), "Ayeti hocadan dinle", function () { hocaCal(P[0], -1, yaz); }, bosalt);
        if (UST) { altY(); UST.sec(g[0], L.length, L[0]); return; }
        var ka = ic.querySelector(".ka"), kb = b.getBoundingClientRect(), kk = ka.getBoundingClientRect(); ka.scrollTop += kb.top - kk.top - (kk.height - kb.height) / 2;   /* yalnız yazı kayar, kelime panelin üstünde kalır */
      };
    }
    SOR = o.sor || null; BEN = o.kim || null; hakSor().then(function (d) { var k = ic.querySelector(".ac"); if (d && !bitti && sonuc && !anlatan && k && k.hidden) goster(); });   /* yetki sonradan öğrenildiyse düğmeler hemen çıksın */
    seviye(); document.body.appendChild(p);
    if (!calisir()) ic.innerHTML = "<p>Bu kontrol, telefonunuzdaki tarayıcının eski sürümünde çalışmıyor. Tarayıcınızı ya da telefonunuzu güncelleyince kullanabilirsiniz. Kaydınız duruyor.</p>";
    else if (al("hp_okuyus_bil")) basla(null, sakla(KIM));
    else { ic.innerHTML = uy + '<p style="margin-top:12px">Bakılacak bölümü seçin, sonra başlatın. İlk kullanımda 38 MB iner. Ses, siz göndermedikçe telefonunuzdan çıkmaz.</p><button type="button" class="an">Anladım, kontrol et</button>'; ic.querySelector(".an").onclick = function () { koy("hp_okuyus_bil", "1"); basla(); }; }
  }

  /* büyüyen kelime (31.12.2026, kullanıcı istedi: anlatılan kelime yerinden büyüsün, tarif bitince küçülüp yerine dönsün, sonra sayfa öbürüne kaysın).
     Hafız modu da kullanır. s.ust(), s.alt(): kelimenin sığacağı yerin ekrandaki sınırları.
     ac(k, html, aralik): k kelimenin adı (aynısı gelirse yalnız yazısı değişir), aralik() sayfadaki yeri; sayfa kayması durunca büyür. ac ve kapat hareket bitince biten söz (Promise) döner */
  function yaziTipi() { try { return Promise.all([document.fonts.load("20px OkNur", "\u0628"), document.fonts.load("20px OkHareke", "\u0628\u064e")]).catch(function () {}); } catch (e) { return Promise.resolve(); } }
  /* Osman Taha yazı tipi bazı harfleri (لله، لب، ين، شر …; kelimelerin dörtte birinde) tek şekil çizer; şeklin içindeki tek harf yazı tipiyle boyanamaz. Önce böyle kelimede birleşik şekiller kapatılıyordu, yazı bozuk ve başka hat gibi görünüyordu (kullanıcı bildirdi, 02.01.2027). Şimdi yazıya dokunulmaz: üstüne bütün kelimenin renkli ikizi konur, yalnız o harfin yeri açık bırakılır.
     SEKIL: harflerin benzeri (ت ث ئ: ب …) -> [şeklin eni (eksi: önceki harfe bitişik olanı), sağdan sola her iki harfin sınırı (yukarıdan aşağı x,y; tek kalan x dik iner), sağdaki harfin ayrı duran noktasının kutuları]; birim yazı tipinin 1/2048'i, başlangıç şeklin sol ucu, y yukarı */
  var SEKIL = {"لا":[[1426,[921,1500,942,600,895,354,860,313,-70,737]]],"بر":[[1246,[620,540,715,500,715]]],"بن":[[1567,[900,700,1120,620,1120,-20,1000]]],"بى":[[-1507,[700,480,960,380,960,170,1300,0,1600,-20],[950,-530,1600,-1100,1100,-450,1600,-1100]],[1289,[650,480,980,400,1020,300,1100,250,1600,250],[740,-410,1600,-900]],[1279,[650,480,980,400,1020,300,1100,250,1600,250],[1000,-270,1600,-900]]],"فى":[[-1585,[1040,260,1130,190,1190,60,1300,-40,1700,-40]],[1265,[650,420,1000,370,1020,260,1600,250]]],"لى":[[1256,[700,450,980,370,1020,260,1600,250]],[-1261,[700,-20,880,-60,1000,-80,1600,-40]]],"هى":[[1822,[1030,520,1110,470,1250,420,2100,200]],[-1782,[1060,470,1120,420,1280,370,1300,-50,2100,-50]]],"مى":[[1445,[1060,300,1700,300]],[-1716,[1120,20,1300,-60,2000,-60]]],"حى":[[1943,[750,590,1100,560,1250,540,1250,300,2200,300]],[-1922,[750,470,1100,440,1250,420,1280,150,1300,-60,2200,-60]]],"سى":[[2187,[960,300,1250,200,2500,200]],[-2355,[960,100,1280,0,2600,-30]]],"عى":[[1849,[940,480,1060,440,1200,360,2200,300]],[-1599,[930,260,1150,230,1240,130,1270,-60,1800,-60]]],"صى":[[2335,[960,330,1260,170,2600,170]],[-2341,[960,80,1270,-30,1285,-100,2600,-100]]],"طى":[[2013,[1030,470,1100,440,1200,380,2300,300]]],"كى":[[1266,[450,600,960,400,1010,270,1900,240]],[1300,[450,600,960,400,1010,270,1900,240]],[-1653,[450,400,960,180,1020,60,1250,-40,2000,-40]]],"كا":[[1153,[130,1350,195,800,225,300,330,140,330]],[1251,[130,1400,195,830,225,300,330,140,330]],[829,[160,1350,225,800,255,300,360,140,360]]],"كل":[[1244,[215,1350,258,850,300,300,380,140,380]],[1321,[215,1350,258,850,300,300,380,140,380]],[974,[215,1350,258,850,300,300,380,140,380]],[1696,[760,1300,825,830,905,270,915,100,930,-50,960]],[1475,[760,1300,825,830,905,270,915,100,930,-50,960]],[1814,[750,1230,820,760,905,190,925,30,940,-100,960]]],"كلا":[[1937,[985,1350,1008,850,975,440,975],[900,600,860,330,790,285,-200,285]],[2061,[1000,1350,1028,850,992,440,992],[915,600,875,330,805,285,-200,285]],[1738,[985,1350,1012,850,980,440,980],[900,600,860,330,790,285,-200,285]]],"كلى":[[1678,[800,1500,875,1000,915,550,935,300,2400,300],[700,230,860,215,920,190,2400,190]],[1822,[775,1150,855,680,900,200,940,0,950,-50,2400,-50],[700,-100,860,-115,920,-135,2400,-135]]],"بح":[[1290,[560,560,1700,560],[650,60,1700,-900]]],"مح":[[1356,[640,560,1700,560]]],"لح":[[1272,[370,580,500,560,600,470,1700,470]]],"حم":[[1500,[350,650,650,630,850,600,850,350,760,300,760]]],"سر":[[1934,[940]],[1984,[940]]],"صر":[[2122,[940]]],"لب":[[1037,[590]],[1074,[590]],[997,[590]]],"له":[[1051,[620,400,520,200,520]]],"لد":[[1182,[680,500,640,300,640]],[1307,[680,500,640,300,640]]],"عا":[[1314,[330,400,460,200,460]]],"لله":[[1634,[1120,500,1040,300,1020],[700,500,560,250,540]]],"فلله":[[2240,[1640,400,1520,200,1510],[1120,500,1040,250,1020],[700,500,560,200,540]]],"للهم":[[2407,[1960,500,1860,250,1850],[1480],[780]]]};
  function benzer(c, son) { return NRM[c] === "ي" || c === "ي" ? son ? "ى" : "ب" : c === "ن" ? son ? "ن" : "ب" : /[تثئ]/.test(c) ? "ب" : /[جخ]/.test(c) ? "ح" : c === "ش" ? "س" : c === "ض" ? "ص" : c === "ظ" ? "ط" : c === "غ" ? "ع" : c === "ق" ? "ف" : c === "ذ" ? "د" : c === "ز" ? "ر" : c; }
  function sekilBul(H, j, yer) {   /* H: kelimenin harfleri, j: boyanacak harf, yer(s, n): o n harfin sayfadaki yeri { en, sol }. Dönen: { s: sıra, n: harf sayısı, k: kesim } ya da null */
    for (var n = 4; n > 1; n--) for (var s = Math.max(0, j - n + 1); s <= j && s + n <= H.length; s++) {
      var a = SEKIL[H.slice(s, s + n).map(function (c, i) { var d = H[s + i + 1]; return benzer(c, !d || d === "ء"); }).join("")], bag = s > 0 && !/[اأإآٱدذرزوؤةىء]/.test(H[s - 1]), y, L; if (!a) continue; y = yer(s, n);
      if (a.some(function (x) { return x[0] < 0; })) a = a.filter(function (x) { return x[0] < 0 === bag; });
      L = a.map(function (x) { return [Math.abs(x[0])].concat(x.slice(1)); }).filter(function (x) { return Math.abs(x[0] - y.en) < Math.max(26, x[0] * .017); }).sort(function (x, z) { return Math.abs(x[0] - y.en) - Math.abs(z[0] - y.en); }); if (L[0]) return { s: s, n: n, k: L[0], j: j - s, sol: y.sol, sl: /[رز]/.test(H[s + n - 1]) ? 200 : 12, ust: H[s] === "ك" && /[ورز]/.test(H[s - 1] || "") ? 450 : 60 };
    }
    return null;
  }
  /* ilk harfi öncekiyle aynı şekildeyse ("lahm": lâm ile ha) bu ikisi ayrı şekil değildir, enleri rastlantıyla tutmuştur */
  function sekil(H, j, yer) { var s = sekilBul(H, j, yer), o = s && s.s && sekilBul(H, s.s - 1, yer); return o && o.s + o.n > s.s || s && s.n === 2 && H[s.s + 1] === "ل" && H[s.s + 2] === "ا" && (o = sekilBul(H, s.s + 2, yer)) && o.s === s.s + 1 ? null : s; }
  function sinir(c, sag, en, ust) {   /* sınır çizgisinin sağını ya da solunu çevreleyen köşeler; yandaki harflere taşmaz. ust: şeklin dışına taşan ucun payı (sağda kefin üst kolu önceki alçak harfin üstüne uzanır, solda re harfinin kuyruğu) */
    var U = 2600, A = -1500, S = en + 30, P = [[c[0], U]], i, z; for (i = 0; i < c.length; i += 2) P.push([Math.min(c[i], S), i + 1 < c.length ? c[i + 1] : A]); z = P[P.length - 1];
    if (sag) { if (z[0] < 0) P.push([z[0], A]); if (z[0] < 0 || z[1] <= A) P.push([S, A]); P.push([S, 650], [S + ust, 650], [S + ust, U]); }
    else { if (z[1] > A && z[0] >= 0) P.push([z[0], A]); if (z[0] >= 0) P.push([-ust, A]); P.push([-ust, U]); } return P;
  }
  function ayir(kap) {
    var L = [].filter.call(kap.querySelectorAll(".ot"), function (o) { return !o.dataset.ay && [].some.call(o.children, function (x) { return x.classList.contains("rk"); }); }); if (!L.length) return;
    try { if (!document.fonts.check("20px OkNur", "\u0628")) { yaziTipi().then(function () { if (kap.isConnected && document.fonts.check("20px OkNur", "\u0628")) ayir(kap); }); return; } } catch (e) {}
    var IS = /[\u064b-\u065f\u0670\u06d6-\u06ed\u08d0-\u08ff]/g, V = L.map(function (o) {
      var ov = o.querySelector(".ov"), H = [], N = [], R = [], son, gez = function (d, r) { if (d === ov) return; if (d.nodeType === 3) { [].forEach.call(d.data, function (c, i) { son = [d, i + 1]; if (HK.test(c)) { H.push(c); N.push([d, i]); if (r) r.h.push(H.length - 1); } }); return; }
        if (/\b(vakf|drk|lk)\b/.test(d.className)) return; var b = d.parentNode === o && d.classList.contains("rk") ? { e: d, h: [] } : r; if (b && b !== r) R.push(b); [].forEach.call(d.childNodes, function (x) { gez(x, b); }); };
      [].forEach.call(o.childNodes, function (x) { gez(x, null); }); N.push(son); var q = o.getBoundingClientRect();
      var em = parseFloat(getComputedStyle(o).fontSize) * (o.offsetWidth ? q.width / o.offsetWidth : 1), yer = function (s, n) { var g = document.createRange(), b; g.setStart(N[s][0], N[s][1]); g.setEnd(N[s + n][0], N[s + n][1]); b = g.getBoundingClientRect(); return { en: b.width / em * 2048, sol: (b.left - q.left) / em }; };
      R.forEach(function (r) { r.s = em && r.h.length === 1 ? sekil(H, r.h[0], yer) : null; }); return { o: o, ov: ov, R: R, em: em };
    });
    V = V.filter(function (v) { v.o.dataset.ay = 1; return v.ov && v.em && v.R.some(function (r) { return r.s; }); });
    V.forEach(function (v) { v.p = document.createElement("span"); v.p.style.cssText = "display:inline-block;width:0;height:0"; v.o.insertBefore(v.p, v.ov); });   /* yazının oturduğu çizginin yeri */
    V.forEach(function (v) { v.tb = (v.p.getBoundingClientRect().bottom - v.o.getBoundingClientRect().top) / v.em; });
    V.forEach(function (v) {
      v.o.removeChild(v.p); var O = [].filter.call(v.ov.children, function (x) { return x.classList.contains("rk"); }), ic = v.o.cloneNode(true), iv, B = [];
      v.R.forEach(function (r, x) { var s = r.s; if (s) { s.r = r; s.x = x; B.push(s); } });
      ic.removeChild(ic.querySelector(".ov")); [].forEach.call(ic.querySelectorAll(".rk"), function (x) { x.className = ""; }); [].forEach.call(ic.querySelectorAll(".lk"), function (x) { x.parentNode.removeChild(x); }); iv = ic.innerHTML;
      B.forEach(function (s) {
        var r = s.r, c = r.e.className, sol = s.sol, N = function (p) { return (sol + p[0] / 2048).toFixed(3) + "em " + (v.tb - p[1] / 2048).toFixed(3) + "em"; }, k = s.k, ek = k[s.n] || [], i, b = document.createElement("span"), x1 = 0, x2 = k[0];
        var Cl = function (P) { return "-webkit-clip-path:polygon(" + P + ");clip-path:polygon(" + P + ")"; }, yz = function (P) { var z = P.slice(0, 1); return P.concat(z); }, P = s.j < s.n - 1 ? sinir(k[s.j + 1], 1, k[0], s.ust) : sinir(k[s.j], 0, k[0], s.sl), kutu = [];
        if (s.j < s.n - 1) x1 = Math.max(0, k[s.j + 1][0] - 60); if (s.j > 0) x2 = Math.min(x2, Math.max.apply(null, k[s.j].filter(function (y, i) { return i % 2 === 0 && y < k[0]; })) + 60);
        for (i = 0; i < ek.length; i += 4) { var e2 = Math.min(ek[i + 2], k[0] + 30); kutu.push([[ek[i], ek[i + 1]], [e2, ek[i + 1]], [e2, ek[i + 3]], [ek[i], ek[i + 3]]]); }
        /* ayrı kutular aynı çokgene gidip gelen çizgiyle eklenir; soldaki harfte o kutular ters yönde dolaşılıp oyulur */
        P = yz(P); kutu.forEach(function (q) { P = P.concat(s.j ? yz(q.slice().reverse()) : yz(q), [P[0]]); });
        var yazi = '<i class="' + c + ' hb">' + iv + "</i>"; if (s.j > 0 && s.j < s.n - 1) yazi = '<span class="bt" style="' + Cl(yz(sinir(k[s.j], 0, k[0], s.sl)).map(N).join(",")) + '">' + yazi + "</span>";
        b.className = "bt"; b.setAttribute("aria-hidden", "true"); b.innerHTML = '<i class="' + c + ' zm" style="left:' + (sol + x1 / 2048).toFixed(3) + "em;width:" + ((x2 - x1) / 2048).toFixed(3) + "em;top:" + (v.tb - 1.123).toFixed(3) + 'em"></i><span class="bt" style="' + Cl((s.j && kutu.length ? "evenodd," : "") + P.map(N).join(",")) + '">' + yazi + "</span>"; v.o.insertBefore(b, v.ov); r.e.className = "";
        s.c = c; s.o = O[s.x];
      });
      /* harekeler ayrı yazı tipindedir ve şeklin parçası sayılır: boyanacak harfinkiler alttan alınır, yalnız onların bulunduğu ikinci bir katman konur */
      var tum = v.ov.cloneNode(true), K = [].filter.call(v.ov.children, function (x) { return x.classList.contains("rk"); }), sil = function (d) { if (d.nodeType === 3) { d.data = d.data.replace(IS, ""); return; } if (/\b(vakf|drk|lk)\b/.test(d.className)) { d.style.visibility = "hidden"; return; } [].forEach.call(d.childNodes, sil); };
      B.forEach(function (s) { if (!s.o) return; var d1, y = tum.cloneNode(true), C = [].filter.call(y.children, function (x) { return x.classList.contains("rk"); }), e = C[s.x]; [].forEach.call(y.childNodes, function (d) { if (d !== e) sil(d); }); C.forEach(function (x) { x.className = ""; }); [].forEach.call(e.querySelectorAll(".vakf,.drk"), function (x) { x.style.visibility = "hidden"; }); d1 = document.createElement("i"); d1.className = s.c; while (y.firstChild) d1.appendChild(y.firstChild); y.appendChild(d1); v.o.appendChild(y); });
      B.forEach(function (s) { var d = s.o && K[s.x]; if (d) { [].forEach.call(d.childNodes, function (x) { if (x.nodeType === 3 || !/\b(vakf|drk)\b/.test(x.className)) sil(x); }); d.className = ""; } });
    });
  }
  function buyutec(s) {
    var A = null, kpn = Promise.resolve();   /* kpn: yerine dönmekte olan kelime */
    function yer() {
      var b = A, r = b && b.r(), q = r && r.getBoundingClientRect(); if (!b) return; if (!q || !q.width) { b.ok(); return; }
      if ((b.son === null || Math.abs(b.son - q.top) > .5) && b.kac++ < 30) { b.son = q.top; clearTimeout(b.z); b.z = setTimeout(yer, 60); return; }
      var e = b.e; if (!e.isConnected) document.body.appendChild(e); ayir(e); var us = s.ust(), al = s.alt(), en = document.documentElement.clientWidth - 16, f = parseFloat(getComputedStyle(r.startContainer.parentNode).fontSize) * 3.2;
      e.style.fontSize = f + "px"; f *= Math.min(1, en / e.offsetWidth, Math.max(80, al - us) / e.offsetHeight); e.style.fontSize = f + "px";
      var w = e.offsetWidth, h = e.offsetHeight, ox = q.left + q.width / 2, oy = q.top + q.height / 2, x = Math.max(8, Math.min(8 + en - w, ox - w / 2)), y = Math.max(us, Math.min(al - h, oy - h / 2));
      e.style.left = e.style.top = "0px"; e.style.transition = "none"; e.style.transform = "none"; var c = e.getBoundingClientRect(); e.style.left = x - c.left + "px"; e.style.top = y - c.top + "px";
      e.style.transform = ""; e.style.setProperty("--bk", "translate(" + (ox - x - w / 2) + "px," + (oy - y - h / 2) + "px) scale(" + q.width / w + ")"); void e.offsetWidth; e.style.transition = ""; e.classList.add("ac"); setTimeout(b.ok, 500);
    }
    return {
      ac: function (k, html, aralik) {
        if (A && A.k === k) { A.e.firstChild.innerHTML = html; if (A.e.isConnected) ayir(A.e); return A.soz; } this.kapat(); bicim();
        var e = document.createElement("div"), b = A = { k: k, e: e, r: aralik, son: null, kac: 0 }; b.soz = new Promise(function (ok) { b.ok = ok; }); e.id = "kmByk"; e.className = "okyP"; e.setAttribute("aria-hidden", "true"); e.innerHTML = "<b></b>"; e.firstChild.innerHTML = html;
        Promise.all([kpn, Promise.race([yaziTipi(), new Promise(function (ok) { setTimeout(ok, 800); })])]).then(function () { if (A === b) b.z = setTimeout(yer, 160); }); return b.soz;
      },
      kapat: function () { var b = A; A = null; if (!b) return kpn; clearTimeout(b.z); b.ok(); b.e.classList.remove("ac"); return kpn = new Promise(function (ok) { setTimeout(function () { b.e.remove(); ok(); }, b.e.isConnected ? 320 : 0); }); },
      yer: function () { if (A && A.e.isConnected) yer(); }, k: function () { return A ? A.k : ""; }
    };
  }

  /* ---------- kontrol modu ---------- */
  function kelimeler(e) {   /* ayetin kelimeleri: aralıklar; ayet numarası ve ayrı duran işaretler sayılmaz (durakli ile aynı sayım) */
    var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), d, L = [], r = null, harf = false, bit = function () { if (r && harf) L.push(r); r = null; harf = false; };
    while ((d = w.nextNode())) { if (d.parentNode.closest(".no")) continue; var dr = d.parentNode.closest(".drk,.vakf"); for (var i = 0, t = d.data; i < t.length; i++) { if (/\s/.test(t[i])) { bit(); continue; } if (dr) continue; if (!r) { r = document.createRange(); r.setStart(d, i); } r.setEnd(d, i + 1); if (HARF.test(t[i])) harf = true; } }
    bit(); return L;
  }
  /* Tecvid isteğe bağlı (kullanıcı istedi, 30.12.2026: "birçok insan tecvid kaidelerini bilmiyor"): okuyuş seçimine bağlıdır, sade okuyuşta bakılmaz. Bakılmazken sayılmaz, renklenmez, anlatılmaz; sonuç yine bütün hataları saklar */
  function acik(s) { return s !== 4 || tcv(); }
  /* üstteki "Tecvid" düğmesi, Tertil ve Seri'de (kullanıcı istedi, 02.01.2027: "o tecvid kısmı da orada olması lazım"). Kapatılınca tecvid uyarıları sayılmaz, renklenmez; yeniden dinlenmez. hp_okuyus_tcv: "0" kapalı. Rapor (USG) düğmeye bakmaz */
  function tcv() { return usul() !== "m" && (!!USG || al("hp_okuyus_tcv") !== "0"); }
  function tcvDeg() { koy("hp_okuyus_tcv", tcv() ? "0" : "1"); }
  /* okuyuş: "t" tertil (tecvid de) | "s" seri | "m" tecvidsiz (01.01.2027, kullanıcı istedi; Hafız modundakiyle aynı süzülür). Tecvid başlığı sade okuyuşta çıkmaz. Seçilmemişse tecvidsiz; hp_okuyus_tecvid: önceden tecvidi açmış olan tertilde başlar (ezber.js: kusul aynı) */
  var USG = "";   /* usuller: uyarı hangi okuyuşlarda gösterilir ("t", "s", "m"); ölçü gor ile aynıdır, rapor.js bunu saklar */
  function usuller(h) { try { return ["t", "s", "m"].filter(function (u) { USG = u; kalk(h); return gor(h) && acik(h.sv) && !hizdan(h); }).join(""); } finally { USG = ""; kalk(h); } }
  function usul() { if (USG) return USG; var u = al("hp_okuyus_usul"); return u === "s" || u === "m" || u === "t" ? u : al("hp_okuyus_tecvid") === "1" ? "t" : "m"; }
  var UAD = { t: "Tertil", s: "Seri (hadr)", m: "Sade okuyuş" };
  /* Seri okuyuş (01.01.2027, kullanıcı istedi: günlük okumada uzatmalar kısa geçilir, idgam ve ihfa tam tutulmaz; "dünya kadar yanlış çıkıyor"). Adı Hafız modundakiyle aynı. Harf, hareke, şedde yanlışı ve HİÇ uzatılmayan uzatma kalır: kat, uzatmanın okuyanın kendi kısa harekesine göre boyu (cekirdek.js). Dinleme değişmez, yalnız gösterilen süzülür; z.ham bütün hatalardır, seçim değişince yeniden dinlenmez */
  function seri() { return usul() === "s"; }
  /* Üç basamak (kullanıcı onayladı, 1.1.2027): tertil her şeye bakar; seri kısa uzatmayı ve kısa gunneyi saymaz; sade, serinin hoşgörüsünün üstüne tecvidi ve küçük mahreç farkını da saymaz */
  function gor(h, tek) { var u = usul(), mm = /^([يومنلر])\1\1/.test(h.ol || "") && /^ن+$/.test(h.du || ""); if (u === "t") return true; if (h.tur === "kisa") return h.kat == null ? !!tek : h.kat < 1.2;
    if (u === "s") return !(h.tur === "gunne" && !(h.tk < 1.65) || h.tur === "med" && !/^[َُِ][اۥۦ]{5}/.test(h.ol || ""));
    return !(h.sv === 4 || h.tur === "med" || h.tur === "sedde" && h.bag || h.tur === "harf" && mm || h.sv === 2 && h.tur === "harf" && h.f < 12); }
  /* Seride tecvid (kullanıcı istedi, 01.01.2027: "hadr'da da tecvid kaideleri olması gerekmez mi"): hadr'da kaideler kalkmaz, ölçüler kısalır (tabiî, munfasıl, ârız, lîn 1 elif, muttasıl 2, lâzım 3; ihfâ, iklâb, gunneli idgam her usulde tutulur). Hiç yapılmayan kaide gösterilir; kısalmış gunne ve med gösterilmez (lâzım bir elifte kalmışsa gösterilir).
     Sesi hiç duyulmayan ihfâ / iklâb ile gunnesi duyulmayan idgam hızdan da olabilir: gri, sayılmaz (em: 2) */
  function hizdan(h) { return usul() === "s" && (/^i(hfa|klab)$/.test(h.tur) && !h.du || h.tur === "idgam" && !/^[نم]/.test(h.du || "") || h.tur === "sedde" && !!h.bag); }
  /* kalkalesi yapılmayan sakin harf sert eşi gibi duyulur ("yud'â"da dal yerine te): kalkaleye bakılan okuyuşta adı "Kalkale yap"tır, Sade'de harfin adı kalır (kullanıcı sordu, 02.01.2027). kk: cekirdek.js, harf yanlışının bölümü */
  function kalk(h) { if (!h.kk) return h; var k = tcv(); h.tur = k ? "kalkale" : "harf"; h.sv = k ? 4 : h.kk; return h; }
  function olc(L, tek) { L.forEach(kalk); return L.filter(function (h) { return gor(h, tek); }).map(function (h) { return !h.em && hizdan(h) ? Object.assign({}, h, { em: 2 }) : h; }); }
  function suz(z, tek) { if (!z) return z; z.ham = z.ham || z.hata; z.hata = olc(z.ham, tek); return z; }
  function usulHtml() { return '<div class="usl" role="group" aria-label="Okuyuşunuz"><button type="button" data-u="t">Tertil</button><button type="button" data-u="s">Seri (hadr)</button><button type="button" data-u="m">Sade okuyuş</button></div><button type="button" class="tcv" data-tc="1">Tecvid<small></small></button>'; }
  function usulCiz(e) { [].forEach.call(e.querySelectorAll(".usl button"), function (b) { b.setAttribute("aria-pressed", b.dataset.u === usul()); }); var t = e.querySelector(".tcv"); if (t) { t.hidden = usul() === "m"; t.setAttribute("aria-pressed", tcv()); t.lastChild.textContent = tcv() ? "açık" : "kapalı"; } }
  var KIS = null, KISB = null, CNO = 0;   /* KIS: kayıt durunca kesinleşmiş kısmın sonucu (isci.js kisim), KISB: onu bekleyen ekran; CNO: kaçıncı canlı dinleme */
  /* yeni dinleyici (yalnız yönetici, kendi açtıysa; okuyus/ikinci-sayfa.js, 02.01.2027) */
  var IKI = null, IKS = null, ikAcik = function () { return YON && !!al("hp_ql") && !!al("hp_ql_ac"); };
  function ikYuk() { if (!IKS) { IKS = new Promise(function (ok) { var s = document.createElement("script"); s.src = KOK + "okuyus/ikinci-sayfa.js?v=" + V; s.onload = ok; s.onerror = function () { IKS = null; s.remove(); }; document.head.appendChild(s); }); } return IKS; }
  if (ikAcik()) ikYuk();
  /* betik inene kadar arka planın gönderdikleri birikir */
  function ikBagla(isci) {
    var q = [], L = [], b = null, bit = false, al_ = function (e) { q.push(e.data); }; isci.addEventListener("message", al_);
    ikYuk().then(function () { isci.removeEventListener("message", al_); if (bit) return; b = HPIkinciS.bagla(isci, q); b.ay(L); });
    return { ay: function (x) { L = x; if (b) b.ay(x); }, hazir: function () { return !!b && b.hazir(); }, olmadi: function () { return !!b && !!b.olmadi; }, birak: function () { bit = true; q = []; isci.removeEventListener("message", al_); if (b) b.birak(); } };
  }
  /* okurken üstte Eski / Yeni geçişi (yalnız yönetici, yeni dinleyicinin anahtarı varsa; kullanıcı istedi, 02.01.2027: "arasında geçişim daha kolay olur") */
  function dnlHtml() { return YON && al("hp_ql") ? '<div class="dnl" role="group" aria-label="Dinleyici"><button type="button" data-dn="0">Eski</button><button type="button" data-dn="1">Yeni</button></div>' : ""; }
  function dnlCiz(e) { [].forEach.call(e.querySelectorAll(".dnl button"), function (b) { b.setAttribute("aria-pressed", (b.dataset.dn === "1") === ikAcik()); }); }
  /* KRS: aynı okuyuşta iki dinleyicinin uyarıları { q: kelime, e: eski, y: yeni, w: yazısı } (isci.js: kars) */
  var KRS = [];
  function krsSay() { var g = function (L) { return L.map(function (h) { return kalk(Object.assign({}, h)); }).filter(function (h) { return gor(h) && !h.em && !hizdan(h) && h.tur !== "belirsiz"; }); }, o = { n: KRS.length, e: 0, y: 0, L: [] }; KRS.forEach(function (x) { var e = g(x.e), y = g(x.y); if (e.length) o.e++; if (y.length) o.y++; if (e.length || y.length) o.L.push({ q: x.q, w: x.w, e: e, y: y }); }); return o; }
  function krsHtml() { var s = YON && KRS.length >= 5 ? krsSay() : null; return s ? '<div class="krs"><p>Okurken ikisinin de dinlediği ' + s.n + " kelimede: <b>eski " + s.e + "</b>, <b>yeni " + s.y + '</b> kelimede uyardı.</p><button type="button" data-e="kars">Karşılaştırmayı Claude\'a gönder</button></div>' : ""; }
  function krsYolla(b) {
    var s = krsSay(), c = function (L) { return L.length ? L.map(function (h) { return h.tur + " " + (h.ol || "") + ">" + (h.du || "") + (h.kat ? " k" + (+h.kat).toFixed(2) : "") + (h.yd ? " p" + h.yd : " f" + Math.round(h.f || 0)); }).join(", ") : "yok"; };
    var t = "Uygulamadan cevap\n\nİş: cmsg_01Me72JYtKRCrR1Y2HjKrJaQ18MuCJaj3Nd7rMqjkvbpnV\nİki dinleyicinin karşılaştırması (" + UAD[usul()] + ", sonda seçili: " + (ikAcik() ? "yeni" : "eski") + "): " + s.n + " kelime, eski " + s.e + ", yeni " + s.y + " kelimede uyardı.\n" + s.L.slice(0, 60).map(function (x) { return "- " + x.q + " " + latin(x.w) + " | eski: " + c(x.e) + " | yeni: " + c(x.y); }).join("\n");
    var ol = !!window.HPTalimat && !!HPTalimat.yolla && HPTalimat.yolla(t, "Dinleyici karşılaştırması"); b.textContent = ol ? "✓ Gönderildi, ses gitmedi" : "Gönderilemedi, yeniden dokunun"; b.disabled = !!ol;
  }
  var KNO = 0;   /* arka planda nefesleri duran kaydın numarası */
  /* sonuçtaki kelimeler ve gösterilecek işaretleri: "Yanlış uyarı" denen ve sonradan doğru okunan çıkmaz */
  function isaretler(kim, z) {
    var W = {}; z.kelime.forEach(function (k) { W[k.v + "/" + k.i] = []; });
    z.hata.forEach(function (h) { var k = h.v + "/" + h.i, a = kim + "|" + k + "#" + h.sv, g = geri(a); if (W[k] && W[k].indexOf(h.sv) < 0 && !(g && g.c === "y") && !duz(a)) W[k].push(h.sv); }); return W;
  }
  /* kelime kelime hatalar: sayfada yalnız yanlış harf renklensin (kullanıcı istedi, 30.12.2026) */
  function harfleri(z) { var D = {}; z.hata.forEach(function (h) { var k = h.v + "/" + h.i; (D[k] = D[k] || []).push(h); }); return D; }
  /* kayda devam edilince sonucun adı değişir: önceki okuyuştaki kelimelere verilen cevaplar yeni sonuca da geçer */
  function tasi(eski, kim, z) {
    var G = jal("hp_okuyus_geri", {}), var_ = false;
    z.kelime.forEach(function (k) { if (k.t0 == null || k.t0 * 16000 >= eski.n) return; [1, 2, 3, 4].forEach(function (s) { var q = "|" + k.v + "/" + k.i + "#" + s; if (G[eski.kim + q] && !G[kim + q]) { G[kim + q] = G[eski.kim + q]; delete G[eski.kim + q]; var_ = true; } if (duz(eski.kim + q)) duz(kim + q, 1); }); });
    if (var_) koy("hp_okuyus_geri", JSON.stringify(G)); koy("hp_okuyus_gidis", JSON.stringify(jal("hp_okuyus_gidis", []).filter(function (x) { return x.k !== eski.kim; })));
  }
  function canli(o) {
    bicim(); var AY = [], W = {}, D = {}, HRF = window.WeakMap ? new WeakMap() : null, cer = null, byk = buyutec({ ust: function () { return u.offsetHeight + 8; }, alt: function () { var kt = document.querySelector(".okyY .ic"); return (kt ? kt.getBoundingClientRect().top : innerHeight) - 8; } }), KEL = window.WeakMap ? new WeakMap() : null, bitti = false, ist = false, u = document.createElement("div"), kok = document.documentElement, tam = false, ilkS = 0, sonS = 0, SY = {}, boyar = !!(window.CSS && CSS.highlights && window.Highlight);
    u.id = "kmUst"; u.setAttribute("role", "group"); u.setAttribute("aria-label", "Okuyuş kontrolü");
    u.innerHTML = '<div><div class="kmAl"><p role="status">Okumaya başlayın, dinliyorum</p>' + dnlHtml() + usulHtml() + "</div></div>";
    ["click", "touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { u.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    var yz = u.querySelector("p"), HW = {}, HD = {}, sonY = "", yaz = function (t) { sonY = t; if (o.hal && o.hal() === "dur" && !isciBirak && !/^(Kontrol|Sonuç)/.test(t)) t = "Duraklatıldı"; if (t === "Dinliyorum") t = UAD[usul()] + " · " + t + (IKI && ikAcik() && !IKI.hazir() ? IKI.olmadi() ? " (yeni açılamadı, eskisi dinliyor)" : " (yeni açılıyor)" : ""); if (yz.textContent !== t) yz.textContent = t; };   /* kayıt durunca üstte de "Duraklatıldı" yazar (kullanıcı bildirdi, 02.01.2027) */
    u.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.dn) { var yn = b.dataset.dn === "1"; if (yn === ikAcik() || isciBirak || !isci) return; koy("hp_ql_ac", yn ? "1" : ""); dnlCiz(u); if (yn && (!IKI || IKI.olmadi())) { if (IKI) { IKI.birak(); isci.postMessage({ kul: 0, kapat: 1 }); } IKI = ikBagla(isci); IKI.ay(AY.map(function (x) { return x.v; })); } isci.postMessage({ kul: yn ? 1 : 0 }); yaz(sonY); return; }   /* okuyuş kesilmez; yeni dinleyici açılana kadar eskisi karar verir */
      if (b.dataset.tc) { tcvDeg(); usulCiz(u); if (bag) bag.usul(); return; }
      if (b.dataset.u) { if (b.dataset.u === usul()) return; koy("hp_okuyus_usul", b.dataset.u); usulCiz(u); if (bag) bag.usul(); } });   /* okurken değişmez, başlamadan seçilir (01.01.2027, kullanıcı istedi; ezber.js: kareler) */
    /* başlıklar okunan satırı örtmesin: sayfa, üstteki yer ne kadar büyüdüyse o kadar aşağı alınır, bitince geri */
    var ust0 = window.koUst ? koUst() : 0, kay = 0; document.body.appendChild(u); kok.classList.add("kmA");
    if (kok.classList.contains("tamS") && window.koTamCevir) { tam = true; koTamCevir(); } else if (ust0) { var y0 = scrollY, y1 = Math.max(0, y0 - Math.max(0, koUst() - ust0)); if (window.koUstHiza) y1 = koUstHiza(y1); if (y1 !== y0) scrollTo({ top: y1, behavior: "instant" }); kay = y0 - scrollY; if (window.koOrtu) koOrtu(); }   /* tam sayfada üst satırın yeri yok; bitince geri dönülür */
    var dol = false, bag = null, secili = "", tekH = null, CIK = {};
    /* sonuç bekleyen kelimeye dokunma: kelimenin sayfadaki yeri aranır */
    function dokun(e) {
      if (bitti || !bag && (isciBirak || !boyar) || e.target.closest("button,a") && !e.target.closest(".ay")) return; var a = e.target.closest("#icerik .ay"); if (!a) return;
      var no = +a.dataset.v, v = Math.floor(no / 1000) + ":" + no % 1000, L = aralik(a), i = L.findIndex(function (r) { return [].some.call(r.getClientRects(), function (q) { return e.clientX >= q.left - 3 && e.clientX <= q.right + 3 && e.clientY >= q.top && e.clientY <= q.bottom; }); });
      var k = v + "/" + i; if (i < 0 || !W[k]) return;
      if (!bag) { var L = gorunen(k); if (!L.length) return; e.preventDefault(); e.stopPropagation(); if (kon && kon.k === k) konKapat(); else konAc(k, L, 1); boya(); return; }   /* okurken: renkli kelimenin kutusu yeniden açılır */
      e.preventDefault(); e.stopPropagation(); bag.sec(k);
    }
    function canSuz(k) { var h = HD[k]; if (!h) { W[k] = HW[k]; D[k] = h; return; } D[k] = olc(h); W[k] = HW[k].filter(function (s) { return D[k].some(function (x) { return x.sv === s; }) || !h.some(function (x) { return x.sv === s; }); }); }
    /* kelimenin bu bölümlerdeki uyarılarının hepsi "emin değilim" mi */
    function gri(k, S) { var h = (D[k] || []).filter(function (x) { return S.indexOf(x.sv) >= 0; }); return h.length > 0 && h.every(function (x) { return x.em; }); }
    CIK = {
      bagla: function (x) { konKapat(1); bag = x; ETK.sil(); kok.classList.add("kmS"); if (!yz.hidden) { yz.hidden = true; if (window.koUstHiza) scrollTo({ top: koUstHiza(scrollY), behavior: "instant" }); } },
      koy: function (y, d, A) { W = y; D = d; A.forEach(function (a) { if (!SY[a.v]) SY[a.v] = a; }); boya(); },
      sec: function (k, orta, h) {   /* h: o anda anlatılan yanlış; kelimede yalnız o işaretli kalır */   /* seçilen kelime altındaki kutunun üstünde kalan yerin ortasına gelir, altın çerçeve alır */
        if (cer) { cer.remove(); cer = null; } secili = k; tekH = k && h || null; boya(); (byk.k() === k ? Promise.resolve() : byk.kapat()).then(function () { if (secili === k) CIK.gor(k, orta); }); },
      /* anlatılan kelime yerinden büyür, anlatma geçince yerine döner (kullanıcı istedi, 31.12.2026: "yanlış okunan yeri net görülse") */
      buyut: function (k, html) { return k ? byk.ac(k, html, function () { return kelime(k); }) : byk.kapat(); },
      gor: function (k, orta) { if (!k) return; var r = kelime(k); if (!r) return;
        setTimeout(function () { var q = r.getBoundingClientRect(), kt = document.querySelector(".okyY .ic"), us = u.offsetHeight + 6, al = kt ? kt.getBoundingClientRect().top - 6 : innerHeight; if (orta || q.top < us || q.bottom > al) { var hd = Math.max(0, scrollY + q.top - us - Math.max(0, (al - us - q.height) / 2)); if (window.koUstHiza) hd = koUstHiza(hd, scrollY + q.bottom, al); scrollTo({ top: hd, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } }, 60);
      },
      dinleme: function () { konKapat(1); yaz("Sonuç hazırlanıyor…"); isciBirak = true; ETK.sil(); }
    };
    usulCiz(u); dnlCiz(u); var isciBirak = !o.yer;
    var DV = o.devam || null, ayni = !!(DV && isci && !isci.mes && o.no && KNO === o.no); if (!isciBirak) { KIS = KISB = null; CNO++; if (!o.devam) KRS = []; }   /* devam: { n: önceki kaydın örnek sayısı, kim: sonucunun adı } */
    if (!isciBirak) { if (isci && !ayni) { isci.terminate(); isci = null; } if (!isci) isci = new Worker(KOK + "okuyus/isci.js?v=" + V + ISK + ZEL); if (IKI) IKI.birak(); IKI = ikAcik() ? ikBagla(isci) : null; isci.postMessage({ canli: 1, ikinci: IKI ? 1 : 0, us: usul(), p: o.kapi || null, n0: DV && DV.n, ayni: ayni }, o.kapi ? [o.kapi] : []); KNO = o.no;
    if (DV) { var es = sakla(DV.kim); if (es) { HW = isaretler(DV.kim, es); HD = harfleri(es); Object.keys(HW).forEach(canSuz); } }   /* önceki okuyuşun işaretleri durur */
    isci.onerror = function () { isci = null; yaz("Kontrol başlatılamadı, ses kaydınız sürüyor"); };
    isci.onmessage = function (e) {
      var d = e.data; if (d.kis && d.s) { KIS = d.kis; if (KISB) KISB(KIS); } if (d.kars) d.kars.forEach(function (x) { var q = x.q.split("/"), a = SY[q[0]]; x.w = a && a.k[q[1]] || ""; if (KRS.length < 3000) KRS.push(x); }); if (bitti || isciBirak) return;
      if (d.in != null) yaz(d.in < 1 ? "Dinleyici bir kereliğine iniyor: %" + Math.floor(d.in * 100) + ". Okumaya devam edin" : "Dinliyorum");
      if (d.dol) { yaz("Kontrol 40 dakikada durdu, ses kaydınız sürüyor"); dol = true; if (o.dol) o.dol(); }
      if (d.chata) { try { console.warn("kontrol: " + d.chata); } catch (x) {} } if (d.chata) yaz("Kontrol şu an çalışmıyor, ses kaydınız sürüyor");
      if (d.kayip != null && !dol) yaz(d.kayip ? "Okuduğunuz yeri bulamadım, ayet başından alın" : "Dinliyorum");
      if (!d.cn) return; var E = {}; Object.keys(d.cn.k).forEach(function (k) { if (gorunen(k).length) E[k] = 1; HW[k] = d.cn.k[k]; HD[k] = (d.cn.h || {})[k]; canSuz(k); });
      [d.cn.a, d.cn.b].forEach(function (v) { var a = SY[v]; if (!a) return; ilkS = ilkS ? Math.min(ilkS, a.p) : a.p; sonS = Math.max(sonS, a.p); });
      if (!dol) yaz(d.cn.g > 25 ? "Telefon biraz geriden dinliyor (" + Math.round(d.cn.g) + " sn)" : "Dinliyorum"); konBak(d.cn.k, E, d.cn.t, d.cn.s); boya();
    }; }
    /* okurken son yanlışın doğrusu büyük görünür, okuyan geriden alıp düzeltebilsin (kullanıcı istedi, 01.01.2027). Ses çalmaz (mikrofona karışır); emin olunmayan, çok geride kalmış yanlışta çıkmaz. Hep çıkar; kapatma kutucuğu kaldırıldı (kullanıcı istedi, 02.01.2027) */
    var kon = null, KT = {}, ke = null, sonO = 0, OYN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.500v15l12.500-7.500z"/></svg>', KES = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.500 5.500h13v13h-13z"/></svg>';   /* KT: kelimede yanlışın en son okunduğu an { t }; ke: hocanın sesi */
    function gorunen(k) { return (D[k] || []).filter(function (h) { return acik(h.sv) && !h.em && h.tur !== "belirsiz" && (h.tur !== "fazla" || h.ara) && (W[k] || []).indexOf(h.sv) >= 0; }).sort(function (a, b) { return a.sv - b.sv; }); }
    function sirada(k) { var x = k.split("/"), n = 0, i; for (i = 0; i < AY.length && AY[i].v !== x[0]; i++) n += AY[i].k.length; return n + +x[1]; }
    function konKapat(bit) { if (!kon) return; konSus(!bit); clearTimeout(kon.z); kon.e.remove(); kon = null; if (!bag) { secili = ""; if (cer) { cer.remove(); cer = null; } } }
    function konYer() { if (!kon) return; var r = kelime(kon.k); kutuYer(kon, r && r.getBoundingClientRect(), u.offsetHeight); etCiz(); }
    /* "Hocadan dinle" okurken kendiliğinden çıkmaz, yalnız renkli kelimeye dokununca gelir (kullanıcı istedi, 01.01.2027: "gereksiz yere açılıyor"; önce ikinci yanılmada çıkıyordu). Kayıt duraklar, hoca kelimeyi okur, kayıt sürer. Kaynağın yazılması kullanım şartı */
    function konHoca() {
      var x = kon.k.split("/"), a = SY[x[0]]; if (kon.hc || !o.bekle || !hocaVar(a)) return; hoca(a).catch(function () {}); var b = kon.hc = document.createElement("button"), s = document.createElement("small"); b.type = "button"; b.innerHTML = OYN; b.setAttribute("aria-label", "Hocadan dinle"); s.textContent = kon.kay = a.dua && !a.of ? "Nur Penceresi" : HOCALAR[HI][1].replace(/ \(.*/, "") + " · Quran Foundation";
      kon.e.appendChild(b); kon.e.appendChild(s); b.onclick = function (e) { e.stopPropagation(); if (kon.cal) { konSus(true); return; } konCal(a, +x[1]); };
    }
    function konCal(a, i) {
      var n = kon.cal = {}, b = kon.hc, v = function () { return kon && kon.cal === n; }, olmadi = function () { if (!v()) return; konSus(true); kon.e.lastChild.textContent = "Ses açılamadı"; kon.e.classList.add("cal"); konYer(); }; n.dur = o.hal() === "kay"; if (n.dur) o.bekle(); clearTimeout(kon.z); b.innerHTML = KES; b.setAttribute("aria-label", "Durdur"); kon.e.lastChild.textContent = kon.kay; kon.e.classList.add("cal"); konYer(); if (!ke) ke = new Audio();
      n.y = setTimeout(olmadi, 12000);
      hoca(a).then(function (h) {
        if (!v()) return; var j = h.S[a.k.slice(0, i).filter(Boolean).length]; if (!j && a.dua) return olmadi(); ke.onerror = olmadi; if (ke.src !== h.url) ke.src = h.url;
        var git = function () { if (!v()) return; ke.currentTime = j ? Math.max(0, j[0] / 1000 - .06) : 0; ke.play().then(function () { if (!v()) { ke.pause(); return; } clearTimeout(n.y); n.z = setInterval(function () { if (ke.ended || ke.paused || o.hal() === "kay" || j && ke.currentTime >= j[1] / 1000 + .08) konSus(true); }, 25); }).catch(olmadi); };
        if (ke.readyState >= 1) git(); else { ke.onloadedmetadata = function () { ke.onloadedmetadata = null; git(); }; ke.load(); }
      }).catch(olmadi);
    }
    function konSus(sur) {   /* sur: kayıt kaldığı yerden sürsün */
      var n = kon && kon.cal; if (!n) return; kon.cal = null; clearTimeout(n.y); clearInterval(n.z); if (ke) ke.pause(); kon.hc.innerHTML = OYN; kon.hc.setAttribute("aria-label", "Hocadan dinle"); kon.e.classList.remove("cal"); konYer(); kon.z = setTimeout(function () { konKapat(); boya(); }, 15000); if (sur && n.dur) o.surdur();
    }
    function konYaz(h) {   /* kutudaki renk ile yazı hep aynı yanlışı gösterir; harekede yalnız hareke renklenir */
      var x = kon.k.split("/"), e = kon.e; kon.im = h.sv + h.tur + h.y; e.className = "okyP" + (/^hareke/.test(h.tur) && !h.sonra ? " hrk" : ""); e.firstChild.innerHTML = harfHtmlU(kon.w, SY[x[0]].k[+x[1]], [h], function (y) { return y.sv; }); e.children[1].innerHTML = kisaSoz(h, e.firstChild.querySelector(".rk"));
      var b = e.firstChild, r = kelime(kon.k), f = r ? parseFloat(getComputedStyle(r.startContainer.parentNode).fontSize) * 1.45 : 40; b.style.fontSize = f + "px"; var en = document.documentElement.clientWidth - 44; if (b.scrollWidth > en) b.style.fontSize = f * en / b.scrollWidth + "px"; ayir(e);
    }
    function konAc(k, L, el, sus) {   /* el: okuyan renkli kelimeye dokundu; ilerleyince de kapanmaz, titremez, hoca düğmesi hemen gelir */
      var x = k.split("/"), a = SY[x[0]], w = a && a.y.split(" ").filter(function (w) { return HARF.test(w); })[+x[1]]; if (!w) return; konKapat(); var e = document.createElement("div"); e.id = "kmKon"; e.setAttribute("role", "status"); e.innerHTML = '<b aria-hidden="true"></b><p></p><i></i>';
      ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { e.addEventListener(t, function (o) { o.stopPropagation(); }, { passive: true }); }); e.addEventListener("click", function (o) { o.stopPropagation(); konKapat(); boya(); });   /* dokununca kapanır */
      document.body.appendChild(e); kon = { k: k, e: e, w: w, z: setTimeout(function () { konKapat(); boya(); }, 15000) }; kon.el = el; kon.s = el ? 0 : sonO; konYaz(L[0]); if (el) konHoca(); secili = k; tekH = null; konYer();
      if (!el && !sus && navigator.vibrate && al("titresim") !== "0") try { navigator.vibrate(20); } catch (x) {}
    }
    /* K: yeni dinlenen kelimeler, E: öncekilerde görünen yanlışlar, T: okundukları an. Okuyan dönmeyip üç kelime daha okursa kutu kapanır, rengi sayfada kalır, dokununca yeniden açılır; bir satırdan (8 kelime) geride kalmış yanlışta hiç çıkmaz (kullanıcı istedi, 01.01.2027). sonO: okunan son kelimenin sırası */
    /* BAS: t okunan yerin anı, k kutusu en son çıkan yanlışın okunduğu an. Daha önce okunmuş yanlışın sonucu geç gelirse kutu geri dönmez, yalnız işareti konur; dönüp yeniden okursa yenidir, kutu çıkar */
    var BAS = { t: 0, k: 0 }, YNL = {};   /* YNL: kelimede en son görünen yanlış */
    function konBak(K, E, T, SS) {
      var L = Object.keys(K).sort(function (a, b) { return sirada(a) - sirada(b); }), YN = {}; if (!L.length) return;
      /* okunan yer, en son okunan kelimedir: gerideki nefesin sonucu geç gelirse yer geri çekilmez (kullanıcı bildirdi, 02.01.2027: "önceki hatayı sonrakinden sonra göstermeye başlıyor") */
      var an = function (k) { return T && T[k] != null ? T[k] : BAS.t; }, son = L[0]; L.forEach(function (k) { if (an(k) >= an(son)) son = k; }); if (an(son) >= BAS.t) { BAS.t = an(son); sonO = sirada(son); } var uzak = function (k) { return sonO - sirada(k) > 8; };
      L.forEach(function (k) { var t = T && T[k], q = KT[k]; if (t == null || !gorunen(k).length) return; if (!q) KT[k] = { t: t }; else if (Math.abs(q.t - t) > .5) { q.t = t; YN[k] = 1; } });
      if (!boyar || kon && kon.cal) return;
      var Y = L.filter(function (k) { return gorunen(k).length && (!E[k] || YN[k]) && !uzak(k) && an(k) >= BAS.k; }).sort(function (a, b) { return an(a) - an(b) || sirada(a) - sirada(b); }).pop(); if (Y) BAS.k = an(Y); if (!Y && kon && !kon.el && !K[kon.k] && (uzak(kon.k) || sonO - kon.s >= 3)) konKapat();
var g = kon && K[kon.k] && !kon.ok ? gorunen(kon.k) : null;
      if (Y) konAc(Y, gorunen(Y)); else if (g && g.length) { if (g[0].sv + g[0].tur + g[0].y !== kon.im) konYaz(g[0]); }
      else if (g && SS && SS[kon.k]) konKapat();   /* emin değil: "Doğru" denmez */
      else if (g) konDogru(); else if (!kon) { var dz = L.filter(function (k) { return YNL[k] && !gorunen(k).length && !(SS && SS[k]) && !uzak(k) && T && T[k] != null && KT[k] && Math.abs(T[k] - KT[k].t) > .5; }).pop(); if (dz) { konAc(dz, [YNL[dz]], 0, 1); if (kon) konDogru(); } }   /* kutusu kapanmış yanlış dönülüp doğru okununca da söylenir (kullanıcı, 02.01.2027: "diğeri sadece rengi kaldırıyor") */
      L.forEach(function (k) { var g = gorunen(k); if (g.length) YNL[k] = g[0]; else delete YNL[k]; }); konYer();
    }
    function konDogru() { kon.ok = 1; kon.e.className = "okyP ok"; kon.e.children[1].textContent = "✓ Doğru"; [].forEach.call(kon.e.querySelectorAll(".rk"), function (r) { r.className = ""; }); clearTimeout(kon.z); kon.z = setTimeout(function () { konKapat(); boya(); }, 1800);
    }
    function aralik(e) { var L = KEL && KEL.get(e); if (L && L.length && L[0].startContainer.isConnected) return L; L = kelimeler(e); if (KEL) KEL.set(e, L); return L; }
    /* kelimede işaretlenecek harfler: [[bölüm, aralıklar]]; hiçbirinin yeri belli değilse null, bütün kelime boyanır */
    function harfler(r, v, i, S) {
      var k = v + "/" + i, a = SY[v], L = (D[k] || []).filter(function (h) { return S.indexOf(h.sv) >= 0; }); if (!a || !L.length) return null;
      var im = L.map(function (h) { return h.sv + h.tur + h.y; }).join(), e = HRF && HRF.get(r); if (e && e.im === im) return e.N;
      var N = []; S.forEach(function (s) { var A = harfAralik(r, a.k[i], L.filter(function (h) { return h.sv === s; })); if (A && A.length) N.push([s, A]); }); if (!N.length) N = null; if (HRF) HRF.set(r, { im: im, N: N }); return N;
    }
    function kelime(k) { var x = k.split("/"), n = x[0].split(":"), e = document.querySelector("#icerik .ay[data-v='" + (+n[0] * 1000 + +n[1]) + "']"); return e && aralik(e)[+x[1]]; }
    function boyut() { boya(); byk.yer(); konYer(); }
    /* seçili kelimenin altın çerçevesi: birkaç kez yanıp söner, sonra seçim sürdükçe durur. Sayfayla birlikte kayar */
    function cerceve(r, o) {   /* o: kaide iki kelime arasındaysa öbürü; aynı satırdaysa ikisi tek çerçevede */
      var q = r && r.getBoundingClientRect(), w = o && o.getBoundingClientRect(); if (w && w.width && Math.abs(w.top - q.top) < q.height / 2) { var sl = Math.min(q.left, w.left), us = Math.min(q.top, w.top); q = { left: sl, top: us, width: Math.max(q.right, w.right) - sl, height: Math.max(q.bottom, w.bottom) - us }; } if (!q || !q.width) { if (cer) cer.hidden = true; return; }
      if (!cer) { cer = document.createElement("div"); cer.id = "kmCer"; cer.setAttribute("aria-hidden", "true"); cer.style.left = cer.style.top = "0px"; document.body.appendChild(cer); } cer.hidden = false;
      cer.style.width = q.width + 14 + "px"; cer.style.height = q.height + 4 + "px"; var c = cer.getBoundingClientRect(); cer.style.left = parseFloat(cer.style.left) + q.left - 7 - c.left + "px"; cer.style.top = parseFloat(cer.style.top) + q.top - 2 - c.top + "px";
    }
    function boya() {
      if (!boyar || bitti) return; var cr = null, co = null, H = { km1: [], km2: [], km3: [], km4: [], kh1: [], kh2: [], kh3: [], kh4: [], kn1: [], kn2: [], kn3: [], kn4: [], ke: [] }, A = {};
      Object.keys(W).forEach(function (k) { var x = k.split("/"); (A[x[0]] = A[x[0]] || []).push([+x[1], W[k]]); });
      Object.keys(A).forEach(function (v) {
        var n = v.split(":"), no = +n[0] * 1000 + +n[1], a = SY[v];
        [".ay[data-v='" + no + "']", ".kay[data-k='" + no + "']"].forEach(function (q, kat) { [].forEach.call(document.querySelectorAll("#icerik " + q), function (e) {
          var L = aralik(e); if (a && L.length !== a.k.length) return;
          A[v].forEach(function (x) { x = [x[0], x[1].filter(acik)]; var r = L[x[0]], s = x[1].length ? Math.min.apply(null, x[1]) : 0; if (!r) return; if (!kat && v + "/" + x[0] === secili) cr = r; var S = x[1], bu = tekH && v + "/" + x[0] === secili && S.length ? [tekH] : null; if (bu) { S = [s = tekH.sv]; } var hr = bu ? a && harfAralik(r, a.k[x[0]], bu) : S.length ? harfler(r, v, x[0], S) : null; if (bu) hr = hr && hr.length ? [[s, hr]] : null;
            if (S.length) (bu || D[v + "/" + x[0]] || []).forEach(function (h) { if (!h.bag || h.em || S.indexOf(h.sv) < 0) return; var o = L[x[0] + h.bag], q = o && a && harfAralik(o, a.k[x[0] + h.bag], [esi(h)]); if (q) q.forEach(function (z) { H[(kat ? "kh" : "kn") + h.sv].push(z); }); if (o && r === cr) co = o; });
            if (S.length && (bu ? tekH.em : gri(v + "/" + x[0], S))) { if (!kat) H.ke.push(r); return; }   /* emin olunmayan yer hiçbir katta renklenmez */
            if (hr) { hr.forEach(function (y) { y[1].forEach(function (z) { H[(kat ? "kh" : "kn") + y[0]].push(z); }); }); } else if (s) H[(kat ? "kh" : "km") + s].push(r); });
        }); });
      });
      Object.keys(H).forEach(function (k) { var h = new Highlight(); H[k].forEach(function (r) { h.add(r); }); h.priority = k[1] === "n" ? 9 - k[2] : 1; CSS.highlights.set(k, h); }); cerceve(cr, co); etCiz();
    }
    /* renkler ve kısa yazılar okurken de durur: "Bitir"e saklayan sakin görünüş denendi, kullanıcı eskisini istedi (02.01.2027) */
    var ETK = etiketlik(function (k) { var L = gorunen(k); if (L.length) { konAc(k, L, 1); boya(); } });
    function etCiz() {
      if (bag || bitti || isciBirak) return ETK.sil(); var L = [];
      Object.keys(W).forEach(function (k) { if (kon && kon.k === k || !W[k].length) return; var h = gorunen(k)[0], r = h && kelime(k); if (!r) return; var x = k.split("/"), a = SY[x[0]], m = null, q, o; if (!a) return;
        if (h.bag) { o = kelime(x[0] + "/" + (+x[1] + h.bag)); q = r.getBoundingClientRect(); o = o && o.getBoundingClientRect(); if (o && Math.abs(o.top - q.top) < q.height / 2) m = (Math.max(q.left, o.left) + Math.min(q.right, o.right)) / 2; }   /* kaide iki kelimenin arasındaysa birleştikleri yerin üstü */
        L.push({ k: k, r: r, m: m, h: h, w: a.y.split(" ").filter(function (w) { return HARF.test(w); })[+x[1]], a: a.k[+x[1]] }); });
      ETK.ciz(L, kon && kon.e);
    }
    /* ekrandaki sayfa ve sonrakilerin ayetleri dinleyiciye verilir; sayfa çevrildikçe eklenir */
    var SF = {}, SONS = EV ? EV.yerler().reduce(function (m, u) { return Math.max(m, u.p); }, 1) : 604;
    function sayfalar() {
      if (bitti || ist) return; var n = o.yer(); if (!n) return; var a = Math.max(1, n - 1), b = Math.min(SONS, n + 3); while (a <= b && SF[a]) a++; while (b >= a && SF[b]) b--; if (a > b || SF[n] && SF[Math.min(SONS, n + 1)] && a > n) return;
      ist = true; ayetler(a, b).then(function (L) {
        ist = false; if (bitti || !isci) return; for (var i = a; i <= b; i++) SF[i] = 1; L.forEach(function (x) { if (!SY[x.v]) { SY[x.v] = x; AY.push(x); } });
        AY.sort(function (x, y) { var p = x.v.split(":"), q = y.v.split(":"); return p[0] - q[0] || p[1] - q[1]; });
        if (IKI) IKI.ay(AY.map(function (x) { return x.v; })); isci.postMessage({ ayc: AY.map(function (x) { return { v: x.v, k: x.k, d: x.d || durakli(x.y, x.k), dua: x.dua }; }) });
      }).catch(function () { ist = false; yaz("Sayfanın bilgisi inemedi, internetinizi denetleyin"); });
    }
    document.addEventListener("click", dokun, true); var kay_ = function () { if (kon) requestAnimationFrame(konYer); }; addEventListener("scroll", kay_, { passive: true }); addEventListener("resize", boyut); if (!isciBirak) sayfalar(); var z = setInterval(function () { if (!isciBirak) sayfalar(); boya(); konYer(); }, 1500);   /* sayfa yeniden çizilirse renkler yerine konur */
    Object.assign(CIK, {
      hal: function () { if (!bitti && !isciBirak) yaz(sonY || yz.textContent); },
      boyar: boyar, kapi: function (k) { if (isci) isci.postMessage({ canlip: k }, [k]); },
      sayfa: function () { return ilkS ? [ilkS, sonS] : null; },
      kapat: function () { if (bitti) return; if (IKI && !isciBirak) { IKI.birak(); IKI = null; } konKapat(1); bitti = true; ETK.sil(); bag = null; document.removeEventListener("click", dokun, true); clearInterval(z); removeEventListener("resize", boyut); removeEventListener("scroll", kay_); if (cer) cer.remove(); byk.kapat(); u.remove(); kok.classList.remove("kmA", "kmS"); if (boyar) ["km1", "km2", "km3", "km4", "kh1", "kh2", "kh3", "kh4", "kn1", "kn2", "kn3", "kn4", "ke"].forEach(function (k) { CSS.highlights.delete(k); }); if (tam && !kok.classList.contains("tamS")) koTamCevir(); else if (kay && scrollY > 0) scrollBy({ top: kay, behavior: "instant" }); }
    }); return CIK;
  }
  window.HPOkuyus2 = { ac: ac, canli: canli, V: V, bul: function (a, b, sn, boy) { return sakla(a + "-" + b + "-" + Math.round(sn || 0) + "-" + boy); }, ez: { hak: function () { return HAK; }, hakSor: function (sor, kim) { SOR = sor; BEN = kim; return hakSor(); }, bicim: bicim, kelimeler: kelimeler, ayetler: ayetler, durakli: durakli, acikla: acikla, kisaSoz: kisaSoz, etiketlik: etiketlik, kutuYer: kutuYer, harfAralik: harfAralik, harfHtmlU: harfHtmlU, ayir: ayir, rapEk: rapEk, rapHtml: rapHtml, parcaUrl: parcaUrl, hocaDegis: function () { if (HI) return false; HI = 1; HOCA = {}; return true; }, buyutec: buyutec, harfU: harfU, cumleler: cumleler, tekrarYeri: tekrarYeri, dinleyen: dinleyen, cozSes: cozSes, hocaVar: hocaVar, isci: function () { return new Worker(KOK + "okuyus/isci.js?v=" + V + ISK + ZEL); }, hoca: hoca, hocaAd: function () { return HOCALAR[HI][1]; }, UYARI: UYARI, UYARI_AR: UYARI_AR } };   /* ez: hafız modu (ezber.js) */
})();
