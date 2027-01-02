/* Hatim Panoları – okurken kendi sesini kaydetme (2026-12-29, kullanıcı istedi: okuyanlar seslerini kaydedip WhatsApp'tan ona göndersin).
   Risale (risale-oku) ve Kur'an, Hizb, Tesbihat (kuran-oku) sayfalarında, ekrana dokununca alttan çıkan şeritteki mikrofon düğmesi.
   Kayıt sürerken sayfa çevrilir, kaydırılır; altta ekran boyunca bir şerit (süre, duraklat / devam et, bitir) durur. Bitince:
   "Yöneticiye gönder" (yalnız yöneticinin Gençler listesindekiler görür: gencMi): uygulamanın içinden, parça parça sunucuya yüklenir (Hatimyeral: duyuruSes_), yönetici Mesajlar'da dinler (yazismalar.js); önce bunun söylendiği onay ekranı çıkar.
   "Paylaş" (herkes): telefonun paylaşma ekranı açılır, uygulama ve kişi orada seçilir (web sayfası dosyayı belli bir kişiye kendisi gönderemez).
   Kişi göndermeden ses hiçbir yere gitmez: yalnız bu telefonda (IndexedDB "hp-ses-kayit") durur. Saniye saniye yazıldığı için sayfa kapansa da
   kaybolmaz; sonraki okuma sayfasında duraklatılmış olarak çıkar. Mp3 seçildi: her telefonda çalar, parçaları uç uca eklenir.
   hp_ses_kayit: { sn, ad: kitap, a, b: ilk ve son sayfa, z: son an, bitti, g: gönderildi, gy: yöneticiye ulaştı (düğme "Gönderildi" olur), yu: yarım kalan gönderme { id, s, i: sıradaki parça, by, t }, kp: kitabın resmi, hz: örnek hızı, w: çizgi için ses yükseklikleri (0-99), wn: kaç ölçüm bir çizgi }.
   Önceki kayıtlar (30.12.2026, kullanıcı istedi: yeni kayıt için eskisini silmek gerekmesin): yeni kayıt başlayınca bitmiş kayıt silinmez, IndexedDB "hp-ses-eski"ye geçer (en çok 5 kayıt, 150 MB, 30 gün); listesi hp_ses_eski: [{ i: anahtar, ad, a, b, sn, z, by }]. Listeden açılan, yeniden elde duran kayıt olur.
   hp_ses_kayit_m: { sayfa: yazısı } — Hizb, Cevşen ve Tesbihat kaydında okuyuş kontrolü için okunan sayfaların yazısı (kuran-oku: koMetin).
   Hafız ve Ezber modundaki okuyuş da kaydedilir (31.12.2026, kullanıcı istedi: "okuma modunda okunan kayıtlar gönderilebilsin"): yan(). Mikrofonu ezber.js açar, buraya verir; yalnız kişi okurken yazılır, hocanın sesi yazılmaz. Kayıtta mod: "Hafız modu" | "Ezber modu".
   Sade kayıt (31.12.2026, kullanıcı istedi: "okuma moduna bir de sade kayıt"): sade(ayet parçası | yok), okuma modlarının dördüncüsü; okurken kontrol, uyarı, yazı kapatma yoktur, bitince gönderme penceresi çıkar; isteyen oradan "Okuyuşumu kontrol et" der (01.01.2027, kullanıcı istedi). Kayıtta sade: 1; "Devam et" ve "Yeni kayıt" da sade sürer.
   HPSesKayit: { eskiler(): önceki kayıtların listesi, eskiVar(): duran kayıt var mı, sade(ayet parçası | yok) (tarayıcı kaydedemiyorsa null), yan({ ctx, akis, mod }) → { no, ac(yazılsın mı), bit(ilk sayfa, son sayfa, sakla) → Promise: gönderilebilecek kayıt var mı }, goster(no): o kaydın gönderme penceresi, bas(), acik(): kayıt sürüyor mu (guncel.js bu sırada sayfayı yenilemez), kay(): şu anda kaydediyor mu, duraklatılmış değil (süre sayaçları: ekrana dokunulmasa da okunuyor sayılır) } */
(function () {
  "use strict";
  if (window.top !== window || window.HPSesKayit) return;
  var KOK = new URL("./", document.currentScript.src).href, AD = "hp_ses_kayit", ENCOK = 3900;   /* 65 dakika, 47 MB: tarayıcı 50 MB'tan büyük dosya paylaşmaz */
  var destek = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioContext && window.AudioWorkletNode && window.Worker && window.indexedDB);
  var oku = function () { try { return JSON.parse(localStorage.getItem(AD)); } catch (e) { return null; } };
  var koy = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var dk = function (t) { t = Math.max(0, Math.floor(t || 0)); var s = Math.floor(t / 3600), d = Math.floor(t / 60) % 60; return (s ? s + ":" + ("0" + d).slice(-2) : d) + ":" + ("0" + t % 60).slice(-2); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var MIK = S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>'), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1), BITIR = S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), YENI = S('<path d="M20 12a8 8 0 1 1-2.4-5.7M20 3.5v4h-4"/>'), COP = S('<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5h9l1-12.5M10.5 11v5M13.5 11v5"/>'), OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1),
    PAY = S('<path d="M12 15V3.500M8 7l4-4 4 4M7 11H5.500v9.500h13V11H17"/>'), GON = S('<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>'), KAPA = S('<path d="M6 6l12 12M18 6 6 18"/>');
  var d = null, durum = "", cub = null, dug = null, ctx = null, akis = null, isci = null, dugum = null, taban = 0, enV = 0, uyari = false, haberZ = 0, kapanan = null, yazma = Promise.resolve(), yedek = [], gidiyor = false;   /* durum: "" yok · "ac" açılıyor · "kay" kaydediyor · "dur" duraklatıldı */

  /* ---------- telefondaki kayıt ---------- */
  var vt = null;
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var i = indexedDB.open("hp-ses-kayit", 1); i.onupgradeneeded = function () { i.result.createObjectStore("p", { autoIncrement: true }); }; i.onsuccess = function () { ok(i.result); }; i.onerror = function () { yok(i.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("p", tur), r = f(t.objectStore("p")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  function ekle(b) { yazma = yazma.then(function () { return depo("readwrite", function (s) { return s.add(b); }); }).catch(function () { yedek.push(b); }); }   /* telefona yazılamazsa (yer yok, gizli pencere) sayfa açık kaldıkça bellekte */
  function parcalar() { return yazma.then(function () { return depo("readonly", function (s) { return s.getAll(); }); }).catch(function () { return []; }).then(function (L) { return (L || []).concat(yedek); }); }
  function sil() { d = null; metinSon = 0; yedek = []; koy(AD, null); koy(AD + "_m", null); yazma = yazma.then(function () { return depo("readwrite", function (s) { return s.clear(); }); }).catch(function () {}); return yazma; }
  function yaz() { if (d) { d.z = Date.now(); koy(AD, JSON.stringify(d)); } }

  /* ---------- önceki kayıtlar ---------- */
  var ed = null, EN = 5, ENBOY = 157286400;
  function eDepo(tur, f) {
    if (!ed) ed = new Promise(function (ok, yok) { var i = indexedDB.open("hp-ses-eski", 1); i.onupgradeneeded = function () { i.result.createObjectStore("k"); }; i.onsuccess = function () { ok(i.result); }; i.onerror = function () { ed = null; yok(i.error); }; });
    return ed.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("k", tur), r = f(t.objectStore("k")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  function eski() { try { var L = JSON.parse(al("hp_ses_eski")); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function eskiSil(i) { koy("hp_ses_eski", JSON.stringify(eski().filter(function (x) { return x.i !== i; }))); return eDepo("readwrite", function (s) { return s.delete(i); }).catch(function () {}); }
  function eskiEle() {   /* süresi dolan, sığmayan ve listede olmayan silinir */
    var t = 0, say = [0, 0], L = eski().filter(function (x, n) { t += x.by || 0; return say[x.mod ? 1 : 0]++ < EN && (!n || t <= ENBOY) && Date.now() - x.z < 30 * 864e5; }), I = L.map(function (x) { return x.i; }); koy("hp_ses_eski", JSON.stringify(L));
    return eDepo("readonly", function (s) { return s.getAllKeys(); }).then(function (K) { K = K.filter(function (k) { return I.indexOf(k) < 0; }); return K.length ? eDepo("readwrite", function (s) { K.forEach(function (k) { s.delete(k); }); }) : null; }).catch(function () {});
  }
  function arsivle() {   /* elde duran bitmiş kaydı önceki kayıtlara geçirir; hemen döner, yazma sırasını yeni kaydın sesi bekler */
    var k = d, m = metin(), Y = yedek; if (!k) return; if (!(k.sn >= 4)) { sil(); return; }
    d = null; metinSon = 0; yedek = []; koy(AD, null); koy(AD + "_m", null); k.yu = null;
    var i = "k" + Date.now(), koyE = function (v) { return eDepo("readwrite", function (s) { return s.put(v, i); }); };
    yazma = yazma.then(function () { return depo("readonly", function (s) { return s.getAll(); }); }).catch(function () { return []; }).then(function (L) { return new Blob((L || []).concat(Y)).arrayBuffer(); }).then(function (b) {
      if (!b.byteLength) return; var v = { d: k, m: m, b: b };
      return koyE(v).catch(function () { var L = eski(); if (!L.length) throw 0; return eskiSil(L[L.length - 1].i).then(function () { return koyE(v); }); }).then(function () {   /* yer yoksa en eskisi gider */
        koy("hp_ses_eski", JSON.stringify([{ i: i, ad: k.ad, a: k.a, b: k.b, sn: k.sn, z: k.z || Date.now(), by: b.byteLength, mod: k.mod }].concat(eski()))); return eskiEle();
      }, function () { haber("Telefonda yer kalmadığı için önceki kaydınız saklanamadı.", 8); });
    }).catch(function () {}).then(function () { return depo("readwrite", function (s) { return s.clear(); }); }).catch(function () {});
  }
  function getir(i) {   /* önceki kaydı yeniden ele alır */
    return yazma.then(function () { return eDepo("readonly", function (s) { return s.get(i); }); }).then(function (v) {
      if (!v || !v.b) { eskiSil(i); throw 0; } if (d) arsivle();
      yazma = yazma.then(function () { return depo("readwrite", function (s) { s.clear(); return s.add(v.b); }); });
      return yazma.then(function () { d = v.d; metinSon = 0; koy(AD, JSON.stringify(d)); koy(AD + "_m", v.m ? JSON.stringify(v.m) : null); return eskiSil(i); });
    });
  }
  function eskiler() {
    var L = (d && d.bitti ? [{ i: "", ad: d.ad, a: d.a, b: d.b, sn: d.sn, z: d.z || Date.now(), mod: d.mod }] : []).concat(eski());
    var p = perde('<h3>Önceki kayıtlar</h3><ul class="es">' + L.map(function (x) {
      var a = Math.min(x.a, x.b), b = Math.max(x.a, x.b), z = new Date(x.z);
      return '<li><button type="button" data-a="' + esc(x.i) + '"><b>' + esc(x.ad || "Okuma") + (a ? " · Sayfa " + (a === b ? a : a + "-" + b) : "") + "</b><small>" + z.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " " + z.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) + " · " + dk(x.sn) + (x.mod ? " · " + esc(MA(x.mod)) : "") + '</small></button><button type="button" class="si" data-s="' + esc(x.i) + '" aria-label="Sil">' + COP + "</button></li>";
    }).join("") + '</ul><p class="nt" role="status">' + (L.length ? "Son kayıtlar 30 gün telefonunuzda durur." : "Duran kayıt yok.") + "</p>");
    var son = 0;   /* silme sormaz (kullanıcı istedi, 31.12.2026); üst üste dokunuş, yerine kayan sonraki kaydı silmesin */
    p.querySelector(".es").onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; var i = b.dataset.a, s = b.dataset.s;
      if (s != null) { if (Date.now() - son < 500) return; son = Date.now(); var li = b.parentNode, bit = function () { li.remove(); if (!p.querySelector(".es li")) p.kapat(); }; if (s) eskiSil(s).then(bit); else { sil(); bit(); } return; }
      if (!i) { p.kapat(); pencere(); return; }
      getir(i).then(function () { p.kapat(); pencere(); }, function () { p.querySelector(".nt").textContent = "Bu kayıt açılamadı."; });
    };
  }
  function kacEski() { return eski().length + (d && d.bitti && d.sn >= 4 ? 1 : 0); }
  /* Kayıt sürerken şeritte yalnız kayıt durur, öncekilerden söz edilmez (01.01.2027, kullanıcı istedi: "ikisinin bir arada olması ne kadar kullanışlı").
     Öncekiler: Kur'an'da mikrofonun seçim penceresi (ezber.js: sec), Risale'de ☰ Menü "Ses kayıtlarım", ikisinde de biten kaydın penceresi. */

  /* ---------- nerede okunuyor ---------- */
  var Q = new URLSearchParams(location.search), RIS = /\/risale-oku\//.test(location.pathname);
  function resim() { return RIS ? "risale-oku/kapak/" + (Q.get("k") || "").replace(/[^a-z]/g, "") + ".webp?v=3" : "ikon/kitap-" + (Q.get("hz") || Q.get("hr") ? "hizb" : Q.get("hk") ? "hizbk" : Q.get("ts") ? "tesbihat" : "kuran") + ".webp"; }
  function yer() {
    var L = document.querySelectorAll("#icerik .sayfa"), orta = innerHeight / 2, n = 0, uz = 1e9, b = document.getElementById("bas");
    for (var i = 0; i < L.length; i++) { var r = L[i].getBoundingClientRect(); if (!r.height) continue; var q = Math.max(r.top - orta, orta - r.bottom, 0); if (q < uz) { uz = q; n = +L[i].dataset.p || +(/^s(\d+)$/.exec(L[i].id) || [])[1] || 0; } if (!q) break; }   /* ekranın ortası iki sayfanın arasına gelirse yakın olanı (yoksa kontrol ve hafız modu açılmıyordu) */
    if (RIS) return { ad: document.title.trim(), n: n };   /* Osmanlıca kitapta başlık Osmanlıca yazılıdır; dosya adında Latincesi durur */
    return { ad: b ? b.textContent.replace(/[▾▼⌄]/g, "").replace(/\s+/g, " ").trim() : "", n: n };
  }
  var metinSon = 0;
  function yerYaz() {
    if (!d) return; var y = yer(); if (!d.ad) { d.ad = y.ad; d.kp = resim(); }
    if (y.n && y.ad === d.ad) { if (!d.a) d.a = y.n; d.b = y.n; metinYaz(); }
  }
  function metin() { try { return JSON.parse(al(AD + "_m")); } catch (e) { return null; } }
  function metinYaz() {   /* okunan sayfaların yazısı; kontrol en çok 40 dakika dinlediği için 60 sayfa yeter */
    if (!window.koMetin) return; var M = null, yeni = false;
    for (var p = Math.min(d.a, d.b), n = 0; p <= Math.max(d.a, d.b) && n < 60; p++, n++) { if (p === metinSon) continue; M = M || metin() || {}; if (M[p]) continue; var L = koMetin(p); if (L.length) { M[p] = L; yeni = true; } }
    metinSon = d.b; if (yeni) koy(AD + "_m", JSON.stringify(M));
  }
  function baslik() { var a = Math.min(d.a, d.b), b = Math.max(d.a, d.b); return (d.ad || "Okuma") + (d.a ? " s. " + (a === b ? a : a + "-" + b) : "") + (d.mod ? " · " + MA(d.mod) : ""); }

  function haber(t, sn) { if (!cub) { ipucu(t); return; } var e = cub.querySelector(".yz"); e.textContent = t; e.hidden = false; clearTimeout(haberZ); haberZ = setTimeout(function () { e.hidden = true; }, (sn || 5) * 1000); }
  function ipucu(t) {
    var e = document.getElementById("skIp"); if (e) e.remove(); e = document.createElement("div"); e.id = "skIp"; e.setAttribute("role", "status"); e.textContent = t; document.body.appendChild(e);
    setTimeout(function () { e.remove(); }, 6000);
  }

  /* ---------- kayıt ---------- */
  function hata(e) {
    birak(); durum = d && d.sn ? "dur" : ""; if (!durum) { konBit(); d = null; koy(AD, null); } ciz();
    var a = e && e.name;
    haber(a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından bu uygulamaya (ya da Chrome'a) mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "Kayıt başlatılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.", 8);
  }
  function birak() {
    if (akis) akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    if (ctx) { ctx.onstatechange = null; ctx.close().catch(function () {}); }
    if (isci) isci.terminate(); akis = ctx = isci = dugum = null;
  }
  /* ---------- kontrol modu (30.12.2026, kullanıcı istedi): Kur'an'da mikrofona dokununca kayıtla birlikte kontrol de başlar, okuyanın peşinden dinler (okuyus.js: canli); "Bitir" deyince doğrudan sonuç açılır ---------- */
  var SUR = "20270103l", kon = null;   /* kon: { h: HPOkuyus2.canli'nin verdiği } */
  var SIMD = function () { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } };   /* okuyus.js: calisir */
  function KUR() { return !RIS && (window.koEv || !Q.get("hz") && !Q.get("hr") && !Q.get("hk") && !Q.get("ts")) && SIMD() && !!yer().n; }   /* koEv: Hizbü'l-Kur'an, Cevşen, Tesbihat (31.12.2026) */
  function BURA() { return !!d && (d.kp || "") === resim() && (!window.koEv || d.ad === yer().ad); }   /* eldeki kayıt bu kitabın (Kur'an'dan başkasında bu bölümün) mü */
  /* değişiklik yeni açılmışken sunucu birkaç dakika eski dosyayı verebiliyor; o zaman bir kez daha istenir (30.12.2026). Yine tutmuyorsa bu sayfa açıkken yeni sürüm açılmıştır: gelen kullanılır, okuyan sayfayı yenilemek zorunda kalmaz (02.01.2027) → hata: söylenecek yazı */
  function okuyusAl() {
    if (window.HPOkuyus2) return Promise.resolve();
    return new Promise(function (ok, yok) {
      var indir = function (ek) {
        var x = document.createElement("script"); x.src = KOK + "okuyus.js?v=" + SUR + ek; x.onerror = function () { x.remove(); yok("Kontrol açılamadı. İnternet bağlantınızı denetleyin."); };
        x.onload = function () { if (window.HPOkuyus2 && HPOkuyus2.V === SUR) { ok(); return; } var Y = window.HPOkuyus2; window.HPOkuyus2 = null; x.remove(); if (!ek) indir("&t=" + Date.now()); else if (Y && Y.canli) { window.HPOkuyus2 = Y; ok(); } else yok("Kontrol şu an yenileniyor. Beş on dakika sonra yeniden deneyin."); }; document.head.appendChild(x);
      }; indir("");
    });
  }
  function kontrol(dv) {   /* kayıt hemen başlar; dinleyici inene kadar ses kapıda bekler. dv: bitmiş kayda devam */
    if (durum && !dv) return; if (!dv && d && d.bitti) arsivle(); kon = { no: dv && d.kno || Date.now(), dv: dv }; if (dv && isci) kapiVer(); kaydet(); var k = kon;
    Promise.all([okuyusAl(), dv && dv.boy]).then(function () { if (kon !== k || !durum) return; k.h = HPOkuyus2.canli({ kapi: k.p, no: k.no, devam: dv, hal: function () { return durum; }, dol: function () { haber("Kontrol bir kaydın ilk 40 dakikasını dinler. Devamını da dinletmek için “Bitir”e dokunup yeni okuyuş başlatın.", 15); }, bekle: function () { duraklat(); }, surdur: function () { if (kon === k && durum === "dur") kaydet(); }, yer: function () { return yer().n; } }); k.p = null; }, function (t) { if (kon === k) { kon = null; haber(t + " Ses kaydınız sürüyor.", 8); } });
  }
  /* "Devam et" (bitmiş ya da yarım kalan kayıt): Kur'an'da kontrol modu yine açılır, önceki işaretler durur (kullanıcı istedi, 30.12.2026) */
  function devam() {
    if (kon || !KUR() || !d || d.sade || !d.sn || !BURA() || !al("hp_kontrol_bil")) { kaydet(); return; }
    if (d.sn > 2390) { kaydet(); haber("Kontrol bir kaydın ilk 40 dakikasını dinler. Devamını da kontrol ettirmek için yeni kayıt başlatın.", 9); return; }
    var a = Math.min(d.a, d.b), b = Math.max(d.a, d.b), dv = { a: a, b: b, n: 0, kim: "" }, sn = d.sn, hz = d.hz;
    dv.boy = parcalar().then(function (L) {   /* yeni ses eklenmeden okunur */
      var n = L.reduce(function (t, x) { return t + (x.byteLength || x.size || 0); }, 0); dv.n = Math.round(hz === 48000 ? n / 288 * 384 : sn * 16000); if (dv.n && d) { d.kes = (d.kes || []).concat(dv.n); yaz(); } dv.kim = a + "-" + b + "-" + Math.round(sn) + "-" + n + (window.koEv ? "-s" : "");
    }); kontrol(dv);
  }
  function kapiVer() {   /* yeni açılan ses işleyicisine */
    if (!kon) return; var c = new MessageChannel(); isci.postMessage({ c: c.port1 }, [c.port1]); if (kon.h) kon.h.kapi(c.port2); else kon.p = c.port2;
  }
  function konBit() {   /* → sonucu gösterecek başlıklar; hiç ayet duyulmadıysa null */
    var k = kon; kon = null; if (!k || !k.h) return null; var s = k.h.sayfa(), v = k.dv; if (v && v.a) s = s ? [Math.min(s[0], v.a), Math.max(s[1], v.b)] : [v.a, v.b]; if (!s || !d) { k.h.kapat(); return null; }
    d.a = s[0]; d.b = s[1]; d.kno = k.no; k.h.dv = v; if (!k.h.boyar) { k.h.kapat(); return { dv: v }; } k.h.dinleme(); return k.h;
  }
  function yeniKaydet() { if (d && d.bitti) arsivle(); kaydet(); }
  function kaydet() {
    if (durum === "ac" || durum === "kay") return;
    if (window.HPSes && HPSes.durum()) { try { HPSes.al().pause(); } catch (e) {} }   /* dinlenen ses kayda karışmasın */
    if (ctx && akis && akis.active && Date.now() - durAn < 4000) { surdur(); return; }   /* uzun duraklamadan sonra aynı mikrofon ses vermiyor (Chrome), yeniden açılır */
    birak(); durum = "ac"; ciz();
    try { ctx = new AudioContext({ sampleRate: 48000 }); } catch (e) { ctx = new AudioContext(); }   /* dokunuşla aynı anda açılmalı (iPhone) */
    var c = ctx, kapi = URL.createObjectURL(new Blob(["registerProcessor('hp-kayit',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0;this.port.onmessage=e=>{this.p=e.data}}process(g){const x=g[0][0];if(x&&this.p){this.b.set(x,this.n);this.n+=x.length;if(this.n>=4096){this.p.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(4096);this.n=0}}return true}})"], { type: "text/javascript" }));
    /* telefonun ses işlemesi kapalı istenir: sesi bozuyordu; temizleme seskayit-mp3.js'te */
    Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), c.audioWorklet.addModule(kapi)]).then(function (x) {
      if (c !== ctx) { x[0].getTracks().forEach(function (t) { t.stop(); }); return; }
      akis = x[0]; isci = new Worker(KOK + "seskayit-mp3.js?v=20261230a"); isci.onmessage = geldi; isci.onerror = function () { hata(); };
      try { dugum = new AudioWorkletNode(c, "hp-kayit", { numberOfInputs: 1, numberOfOutputs: 1 }); c.createMediaStreamSource(akis).connect(dugum); dugum.connect(c.destination); } catch (e) { hata(e); return; }   /* çıkışa bağlanmazsa bazı telefonlarda çalışmaz; çıkışı sessizdir */
      var k = new MessageChannel(); isci.postMessage({ b: c.sampleRate, p: k.port1 }, [k.port1]); kapiVer(); dugum.port.postMessage(k.port2, [k.port2]);
      akis.getAudioTracks()[0].onended = function () { duraklat("Mikrofon kesildi, kayıt duraklatıldı."); birak(); };
      c.onstatechange = function () { if (durum === "kay" && c === ctx && c.state !== "running") duraklat("Kayıt duraklatıldı."); };   /* telefon geldi, başka uygulama mikrofonu aldı */
      surdur();
    }).catch(function (e) { if (c === ctx) hata(e); }).then(function () { URL.revokeObjectURL(kapi); });
  }
  function surdur() {
    var c = ctx; akis.getAudioTracks()[0].enabled = true; durum = "ac";
    if (!d) d = { sn: 0, ad: "", a: 0, b: 0 }; if (!d.hz && !d.sn) d.hz = ctx.sampleRate; d.bitti = d.g = d.gy = d.gh = 0; if (!d.od && window.HPSinif) d.od = HPSinif.odev(yer().n); taban = d.sn; enV = 0; uyari = false; yerYaz();
    setTimeout(function () { if (c === ctx && durum === "ac") { birak(); durum = d && d.sn ? "dur" : ""; ciz(); haber("Mikrofon açılamadı. Yeniden dokunun.", 8); } }, 5000);
    c.resume().then(function () { if (c !== ctx || durum !== "ac") return; durum = "kay"; bekciKur(); ciz(); if (document.hidden) return gizlen(); if (cub) cub.querySelector(".yz").hidden = true; if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} }, hata);
  }
  /* duraklatıp "Devam et" deyince mikrofon açık göründüğü hâlde bazen hiç ses gelmiyordu, okuyan boşa okuyordu (kullanıcı bildirdi, 02.01.2027; tarayıcıda da tekrarlandı). Ses akmıyorsa mikrofon bir kez kendiliğinden yeniden açılır;
     yine gelmezse kayıt duraklatılır ve söylenir. sessiz: arka arkaya ses gelmeden geçen yarım saniyeler */
  var durAn = 0, durSoz = null, bekci = 0, sessiz = 0, acildi = false;
  function bekciKur() {
    clearInterval(bekci); sessiz = 0; bekci = setInterval(function () {
      if (durum !== "kay") { clearInterval(bekci); return; } if (document.hidden || ++sessiz < 3) return; clearInterval(bekci); yenidenAc();
    }, 500);
  }
  function yenidenAc() {
      if (acildi) { acildi = false; duraklat(); birak(); haber("Mikrofondan ses gelmiyor. “Devam et”e yeniden dokunun.", 9); return; }
      acildi = true; if (isci) isci.onmessage = null; durum = "dur"; birak(); kaydet();
  }
  /* telefon yetişemeyince mikrofondan gelen parçalar kaybolur, heceler kısalmış gibi duyulur: geçen süre ile gelen sesin süresi karşılaştırılır (d.kc: kaçan saniye). Geç gelen ileti kayıp sayılmasın diye son beş saniyenin en küçük farkına bakılır (02.01.2027) */
  var KC = null;
  function kacan(t) {
    var f = Date.now() / 1000 - t; if (!KC || t < KC.t) KC = { t: t, en: f, L: [], on: d.kc || 0 }; KC.t = t; KC.L.push(f); if (KC.L.length > 60) KC.L.shift(); if (t < 5) { KC.en = Math.min(KC.en, f); return; }
    d.kc = +(KC.on + Math.max(0, Math.min.apply(null, KC.L) - KC.en)).toFixed(1);
  }
  function geldi(e) {
    var x = e.data; if (x.t) { sessiz = 0; if (x.t > 2 && enV > 1e-5) acildi = false; }
    if (x.m) { ekle(x.m); yerYaz(); yaz(); }
    if (x.k && kapanan) { var f = kapanan; kapanan = null; f(); }
    if (x.t && d) {
      d.sn = taban + x.t; if (x.h > enV) enV = x.h; dalga(x.v); kacan(x.t);
      if (cub) { cub.querySelector("time").textContent = dk(d.sn); cub.style.setProperty("--v", Math.min(1, Math.sqrt(x.v) * 1.2).toFixed(2)); }
      if (!uyari && x.t > 6 && enV < .0008) { uyari = true; haber("Sesiniz duyulmuyor. Mikrofonun kapalı olmadığına bakın.", 8); }
      if (durum === "kay" && !acildi && x.t > 1.5 && enV < 1e-5) { clearInterval(bekci); yenidenAc(); return; }   /* mikrofon açık ama bomboş: başka uygulama tutuyor olabilir */
      if (d.sn >= ENCOK && durum === "kay") bitir();
    }
  }
  /* ses çizgisi: uzun kayıtta komşu çizgiler birleştirilir, en çok 192 sayı saklanır */
  var olc = 0, olcV = 0;
  function dalga(v) {
    if (!d.w) { d.w = []; d.wn = 2; } if (v > olcV) olcV = v; if (++olc < d.wn) return;
    d.w.push(Math.round(Math.min(1, olcV) * 99)); olc = olcV = 0;
    if (d.w.length >= 192) { d.w = d.w.reduce(function (L, x, i) { if (i % 2) L[L.length - 1] = Math.max(L[L.length - 1], x); else L.push(x); return L; }, []); d.wn *= 2; }
  }
  function cizgiler() {
    var N = 44, W = d.w || [], en = Math.max.apply(null, W.concat(8)), h = "";
    for (var i = 0; i < N; i++) { var v = 0; for (var j = Math.floor(i * W.length / N); j < Math.max(Math.floor(i * W.length / N) + 1, (i + 1) * W.length / N); j++) v = Math.max(v, W[j] || 0); h += '<i style="height:' + Math.round(W.length ? 10 + 90 * v / en : 34) + '%"></i>'; }
    return h;
  }
  /* parçayı kapatır; kalan ses de yazıldıktan sonra tamamlanır */
  function parcaKapat() {
    if (!isci || durum !== "kay") return Promise.resolve();
    if (akis) akis.getAudioTracks()[0].enabled = false;
    if (ctx) ctx.suspend().catch(function () {});
    return new Promise(function (ok) { var z = setTimeout(ok, 8000); kapanan = function () { clearTimeout(z); ok(); }; isci.postMessage({ d: 1 }); });
  }
  function duraklat(t) { if (durum !== "kay") return Promise.resolve(); var p = parcaKapat(); durum = "dur"; durAn = Date.now(); ciz(); if (t) haber(t); return durSoz = p.then(yaz); }
  /* başka uygulamaya geçince kayıt duraklar, mikrofon bırakılır; dönünce "Devam et" (01.01.2027, kullanıcı istedi). Ekran okurken kararmaz, sayfa açık tutar (kilitAl) */
  var gizlendi = false;
  function gizlen() {
    if (durum === "dur" && ctx) { var c = ctx; Promise.resolve(durSoz).then(function () { if (durum === "dur" && c === ctx) birak(); }); return; }   /* telefon kaydı önceden duraklatmışsa mikrofon açık kalıyor, dönünce ses vermiyordu (kullanıcı bildirdi, 02.01.2027) */
    if (durum !== "kay") return; gizlendi = true; duraklat().then(function () { if (durum === "dur") birak(); }); }
  function bitir() {
    var p = durum === "kay" ? parcaKapat() : Promise.resolve(); durum = ""; ciz();
    p.then(function () { birak(); var oldu = konBit(); if (!d) return; d.bitti = 1; if (d.sade && !RIS && window.HPRapor && d.sn >= 20) { if (!d.rp) d.rp = "s" + Date.now().toString(36); HPRapor.ekle({ i: d.rp, m: "s", a: d.a, b: d.b, sn: d.sn }); } yaz(); if (oldu) sonuc(oldu); else pencere(); });
  }

  /* ---------- kayıt sürerken alttaki çubuk ---------- */
  function ciz() {
    var var_ = !!durum; document.documentElement.classList.toggle("skA", var_);
    if (kon && kon.h && kon.h.hal && (durum === "kay" || durum === "dur")) kon.h.hal();
    if (!var_) { if (cub) { cub.remove(); cub = null; altOlc(); } return; }
    if (!cub) {
      cub = document.createElement("div"); cub.id = "sesKay"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Ses kaydı");
      cub.innerHTML = '<div class="yz" role="status" hidden></div><div class="sr"><i></i><div class="sz"><time>0:00</time><span></span></div><button type="button" class="du"></button><button type="button" class="bi" aria-label="Kaydı bitir">' + BITIR + "<b>Bitir</b></button></div>";
      cub.querySelector(".du").onclick = function () { if (durum === "kay") duraklat(); else if (durum === "dur") devam(); };
      cub.querySelector(".bi").onclick = function () { if (durum !== "ac") bitir(); };
      /* çubuğa dokunmak sayfayı çevirmesin */
      ["click", "touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { cub.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
      document.body.appendChild(cub);
    }
    var k = durum === "kay", b = cub.querySelector(".du"); cub.className = durum + (d && d.sade ? " sd" : "");
    cub.querySelector("time").textContent = dk(d ? d.sn : 0); cub.querySelector("span").textContent = k ? "" : durum === "ac" ? "Açılıyor…" : "Duraklatıldı";
    b.innerHTML = durum === "dur" ? MIK + "<b>Devam et</b>" : DUR + "<b>Duraklat</b>"; b.setAttribute("aria-label", durum === "dur" ? "Kayda devam et" : "Duraklat");
    altOlc();
  }
  /* Şerit ekranın altını boydan boya kaplar; arkasında yazı kalmasın (01.01.2027, kullanıcı istedi: "satır yazılarını kapatıyor").
     Kaplanan boy (px) okuma sayfasına alt() ile verilir: satırlar, sayfa çevirme ve tam sayfa ona göre ölçülür (ekB, koAltDegis).
     Üstte birkaç saniye çıkan kısa bilgi (haber) sayılmaz. */
  var altB = 0, altE = null;
  function altOlc() {
    var h = cub ? Math.ceil(cub.querySelector(".sr").getBoundingClientRect().height) + 2 : 0, kok = document.documentElement; if (h === altB) return; altB = h;
    kok.classList.toggle("skB", h > 0); kok.style.setProperty("--skB", h + "px");
    if (!altE) { altE = document.createElement("div"); altE.style.cssText = "height:var(--skB);pointer-events:none"; document.body.appendChild(altE); }   /* metnin sonu da şeridin üstüne çıkabilsin */
    altE.style.display = h ? "" : "none"; if (window.koAltDegis) koAltDegis();
  }
  addEventListener("resize", altOlc);

  /* ---------- pencereler ---------- */
  function perde(ic) {
    var p = document.createElement("div"), hazir = false; p.className = "perde skP"; p.innerHTML = '<div class="kutu" role="dialog" aria-label="Ses kaydı"><button type="button" class="kp" aria-label="Kapat">' + KAPA + "</button>" + ic + "</div>";
    p.addEventListener("pointerdown", function () { hazir = true; });
    p.kapat = function () { if (p.biten) p.biten(); p.remove(); ciz(); };
    p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p && hazir || e.target.closest(".kp")) p.kapat(); });
    document.body.appendChild(p); return p;
  }
  function ilk(f) {
    var p = perde("<div class='md'>" + MIK + "</div><h3>Sesinizi kaydedin</h3><p>Kayıt başlayınca okumaya devam edin; sayfa çevirebilirsiniz. Bitince kaydı dinler, isterseniz paylaşırsınız.</p><p>Ses yalnız sizin telefonunuzda durur, siz göndermeden kimse dinleyemez. Telefon mikrofon izni sorarsa izin verin.</p>" +
      '<button type="button" class="an">' + MIK + "Kayda başla</button>");
    p.querySelector(".an").onclick = function () { koy("hp_ses_kayit_bil", "1"); p.kapat(); (f || yeniKaydet)(); };
  }
  /* okuyuş kontrolü (okuyus.js): bütün okuyucularda, Kur'an'da, Hizbü'l-Kur'an'da, Hizbü'l-Hakaik (Cevşen) ve Tesbihat'ta (son ikisi 31.12.2026'da Nur Penceresi okuyuşlarıyla ölçülünce açıldı) */
  function KONTROL() { var k = d && d.kp || ""; return !!(d && !d.mod && (/kitap-kuran\./.test(k) ? d.a || yer().n : /kitap-(hizbk|hizb|tesbihat)\./.test(k) && d.a && metin())); }
  /* ---------- uygulamanın içinden yöneticiye gönderme ---------- */
  var API = function () { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; }, PARCA = 1499904;   /* 288 baytlık mp3 karelerinin katı */
  function BEN() { var a = al("hp_oku_ad"), k = null; if (a) return { ad: a, a: al("hp_oku_a") || "" }; try { k = JSON.parse(al("hp_ya_kim")); } catch (e) {} return { ad: k && k.ad ? String(k.ad) : "", a: "" }; }   /* mesaj.js ile aynı */
  /* Yöneticinin Gençler listesinde mi → { t: son bilinen, s: sunucunun cevabı }. Cevap takip.js ile aynı yerde durur (hp_genc) */
  function gencMi() {
    var B = BEN(), im = B.ad + "|" + B.a, o = null; if (!B.ad) return { t: false, s: Promise.resolve(false) }; try { o = JSON.parse(al("hp_genc")); } catch (e) {}
    var t = !!(o && o.im === im && o.t);
    return { t: t, s: post({ op: "gencMi", ad: B.ad, a: B.a }).then(function (j) { if (!j || j.error) return t; koy("hp_genc", JSON.stringify({ im: im, t: j.t ? 1 : 0, z: Date.now() })); return !!j.t; }, function () { return t; }) };
  }
  function post(g) {
    var k = window.AbortController ? new AbortController() : null, z = k && setTimeout(function () { k.abort(); }, 120000);
    return fetch(API(), { method: "POST", body: JSON.stringify(g), redirect: "follow", signal: k ? k.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { clearTimeout(z); return j; }, function (e) { clearTimeout(z); throw e; });
  }
  /* f: dosya, kim: { ad, a }, il(0-1): ilerleme, dur(): vazgeçildi mi. Yarım kalırsa d.yu'dan sürer. Hata yazı olarak döner */
  /* T: başka alıcı (oku/sinif.js: ödev hocaya) { kim: anahtarı, bas(n, boy), parca(y, i, v), bit(y), yok: yazı } */
  function gonder(f, kim, il, dur, T) {
    var KM = T ? T.kim : kim.ad;
    var N = Math.ceil(f.size / PARCA), bekle = function (ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }, bas = 0;
    function dene(g, n) { if (dur()) return Promise.reject("dur"); return post(g).catch(function () { if (n >= 4) throw "İnternet bağlantısı koptu. Yeniden dokunursanız kaldığı yerden sürer."; return bekle(1500 * n).then(function () { return dene(g, n + 1); }); }); }
    function yazi(j) { return j && j.error && !/^auth$|işlem|istek/i.test(j.error) ? j.error : "Kayıt şu an gönderilemiyor. Biraz sonra yeniden deneyin ya da “Paylaş”a dokunun."; }
    function b64(b) { return new Promise(function (ok, yok) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = function () { yok("Kayıt okunamadı."); }; r.readAsDataURL(b); }); }
    function basla() {
      var y = d.yu; if (y && y.by === f.size && y.kim === KM && Date.now() - y.t < 5 * 36e5) return Promise.resolve(y);
      if (++bas > 2) return Promise.reject(yazi());
      return dene(T ? T.bas(N, f.size) : { op: "duyuruSesBas", ad: kim.ad, a: kim.a, b: baslik(), sn: Math.round(d.sn), n: N, by: f.size }, 1).then(function (j) { if (T && j && j.yok) throw T.yok; if (!j || !j.id) throw yazi(j); d.yu = { id: j.id, s: j.s, i: 0, by: f.size, kim: KM, t: Date.now() }; yaz(); return d.yu; });
    }
    function yeniden() { d.yu = null; yaz(); return basla().then(parca); }
    function parca(y) {
      il(y.i / (N + .3)); if (y.i >= N) return bit(y);
      return b64(f.slice(y.i * PARCA, (y.i + 1) * PARCA)).then(function (v) { return dene(T ? T.parca(y, y.i, v) : { op: "duyuruSesParca", id: y.id, s: y.s, i: y.i, v: v }, 1); }).then(function (j) {
        if (j && j.yok) return yeniden(); if (!j || !j.ok) throw yazi(j); y.i++; yaz(); return parca(y);
      });
    }
    function bit(y) {
      return dene(T ? T.bit(y) : { op: "duyuruSesBit", id: y.id, s: y.s }, 1).then(function (j) {
        if (j && (j.yok || j.eksik)) return yeniden(); if (!j || !j.ok) throw yazi(j); if (T) { il(1); return; }
        /* okuyucunun kendi yazışmasında da görünsün, oradan silinebilsin (mesaj.js: hp_msj_giden) */
        try { var G = JSON.parse(al("hp_msj_giden")) || []; if (!G.some(function (x) { return x.id === y.id; })) koy("hp_msj_giden", JSON.stringify(G.concat({ k: kim.ad + "|" + kim.a, t: new Date().toISOString(), m: j.m || "🎙 Ses kaydı: " + baslik(), id: y.id, s: y.s }).slice(-60))); } catch (e) {}
        il(1);
      });
    }
    return basla().then(parca);
  }
  /* ---------- açık kalan sonuç (01.01.2027, kullanıcı bildirdi: uygulamadan çıkıp dönünce yanlışları gösteren sayfa kayboluyordu) ----------
     Telefon arka plandaki sayfayı kapatabilir. Uygulamadan çıkılırken açık sonucun yeri yazılır; aynı kitabın o sayfası 3 saat içinde yeniden açılınca sonuç kaldığı kelimeden gelir, yeniden dinlenmez. Kişi kendisi kapattıysa gelmez */
  var IZ = "hp_okuyus_acik", izli = false;
  function izYaz() {
    var p = document.querySelector(".okyY.perde"), S, i, r, y = null; if (!p || !p.yer || !d) { if (izli) { izli = false; koy(IZ, null); } return; }
    S = document.querySelectorAll("#icerik .sayfa[data-p]"); for (i = 0; i < S.length; i++) { r = S[i].getBoundingClientRect(); if (r.height && r.top <= innerHeight / 2 && r.bottom > innerHeight / 2) { y = [S[i].dataset.p, (innerHeight / 2 - r.top) / r.height]; break; } }
    izli = true; koy(IZ, JSON.stringify({ z: Date.now(), ad: location.pathname, a: d.a, b: d.b, sn: d.sn, y: y, on: p.on, d: p.yer() }));
  }
  function izAc() {
    var z = null; try { z = JSON.parse(al(IZ)); } catch (e) {} if (!z || z.ad !== location.pathname) return;
    if (!d || !d.bitti || d.sn !== z.sn || d.a !== z.a || d.b !== z.b || !(Date.now() - z.z < 108e5)) { koy(IZ, null); return; } izli = true;
    var n = 0, t = setInterval(function () {
      if (++n > 60 || durum || !d || d.sn !== z.sn) { clearInterval(t); return; } if (!KUR() || document.querySelector("body > .perde")) return;
      var bul = function (s) { return document.querySelector('#icerik .sayfa[data-p="' + s + '"]'); }; if (!bul(z.a) && !bul(z.b) || !BURA()) return; clearInterval(t);
      Promise.all([okuyusAl(), parcalar()]).then(function (x) {
        if (durum || !d || !x[1].length || document.querySelector("body > .perde")) return; var h = HPOkuyus2.canli({}); if (!h.boyar) { h.kapat(); return; } h.dinleme();
        var e = z.y && bul(z.y[0]), r = e && e.getBoundingClientRect(); if (r) scrollTo({ top: scrollY + r.top + z.y[1] * r.height - innerHeight / 2, behavior: "instant" });
        sonucAc(new File(x[1], "kayit.mp3", { type: "audio/mpeg" }), h, { on: z.on, don: z.d });
      }).catch(function () {});
    }, 500);
  }
  function sonucAc(f, ust, ek) {
    HPOkuyus2.ac(Object.assign({ ses: f, a: Math.min(d.a, d.b), b: Math.max(d.a, d.b), sn: d.sn, kc: d.kc, ad: d.ad, mt: null, sor: post, kim: BEN(), on: 1, kes: d.kes, rpS: d.sade && d.rp, ust: ust, hoca: ODV() && !d.gh ? hocaya : null, yeni: function () { kontrol(); }, pay: pencere }, ek)); izYaz();
  }
  /* kontrol modu bitti: sonuç doğrudan açılır, kayıt telefonda durur */
  function sonuc(ust) {
    parcalar().then(function (L) {
      if (!L.length || !d) { if (ust.kapat) ust.kapat(); pencere(); return; } var f = new File(L, "kayit.mp3", { type: "audio/mpeg" });
      sonucAc(f, ust.kapat ? ust : null, { devam: ust.dv });
    });
  }
  /* ---------- ödev okuyuşu (oku/sinif.js, 31.12.2026): kayıt ödev açıkken yapıldıysa hocaya gönderilir; giden: ses, programın bulduğu yerler ve kelimelerin sesteki anları ---------- */
  function ODL() {   /* ödevse tek alıcı; değilse talebenin her hocası (yalnız Kur'an sayfaları) */
    if (!d || !window.HPSinif) return []; var O = d.od && HPSinif.bul(d.od); if (O) return [O]; if (!d.a || !/kitap-kuran\./.test(d.kp || "") || !HPSinif.serbest) return [];
    var a = Math.min(d.a, d.b), b = Math.max(d.a, d.b), sb = function (n) { var s = document.querySelector('#icerik .sayfa[data-p="' + n + '"] .sbas span'); return s ? s.textContent.trim().split(" · ") : []; }, A = sb(a).concat(b > a ? sb(b) : []), ad = !A.length ? "" : A[0] === A[A.length - 1] ? A[0] : A[0] + " - " + A[A.length - 1]; return HPSinif.serbest(a, b, "Sayfa " + (b > a ? a + "-" + b : a) + (ad ? " (" + ad + ")" : ""));
  }
  function ODV() { return ODL()[0] || null; }
  function hocaya() {
    var OL = ODL(), O = OL[0]; if (!O || !d) return; var iptal = false, git = false;
    var p = perde("<h3>Hocanıza gönderin</h3><p><b>" + esc(O.y) + "</b><br>Hocanız: " + (OL.length > 1 ? '<select class="hcs" aria-label="Hocanız" style="font:inherit;padding:8px;max-width:60%">' + OL.map(function (x, i) { return '<option value="' + i + '">' + esc(x.hoca) + "</option>"; }).join("") + "</select>" : esc(O.hoca)) + " · Kaydınız " + dk(d.sn) + '</p><p>Ses kaydınız ve varsa programın renklendirdiği yerler internet üzerinden hocanıza gider. Uygulamada yalnız hocanız ve siz dinleyebilirsiniz.</p><div class="ck" hidden><i></i></div><button type="button" class="an yo">' + GON + '<span>Gönder</span></button><button type="button" class="vz">Vazgeç</button><p class="nt" role="status"></p>');
    var b = p.querySelector(".yo"), v = p.querySelector(".vz"), ck = p.querySelector(".ck"), nt = p.querySelector(".nt"); p.biten = function () { iptal = true; }; var hcs = p.querySelector(".hcs"); if (hcs) hcs.onchange = function () { O = OL[hcs.value]; };
    v.onclick = function () { p.kapat(); if (!d.gh) pencere(); };
    b.onclick = function () {
      if (gidiyor) return; if (git) { p.kapat(); if (O.o) HPSinif.don(); return; } if (hcs) hcs.disabled = true; var kil = null; gidiyor = true; iptal = false; b.disabled = true; ck.hidden = false; nt.textContent = "Bitene kadar bu ekranda kalın."; v.textContent = "Durdur";
      try { navigator.wakeLock.request("screen").then(function (x) { kil = x; if (!gidiyor) x.release(); }, function () {}); } catch (x) {}
      parcalar().then(function (L) {
        if (!L.length) throw "Kayıtta ses bulunamadı. Yeni kayıt yapın."; var f = new File(L, "kayit.mp3", { type: "audio/mpeg" });
        return okuyusAl().then(function () { return HPOkuyus2.bul ? HPOkuyus2.bul(Math.min(d.a, d.b), Math.max(d.a, d.b), d.sn, f.size) : null; }, function () { return null; }).then(function (z) {
          return gonder(f, null, function (o) { ck.firstChild.style.width = Math.max(3, o * 100) + "%"; b.querySelector("span").textContent = "Gönderiliyor… %" + Math.round(o * 100); }, function () { return iptal; }, HPSinif.yol(O, d.sn, z)); });
      }).then(function () { if (d) { d.g = d.gh = 1; d.yu = null; yaz(); } git = true; ck.hidden = true; b.classList.add("gt"); b.innerHTML = BITIR + "<span>Gönderildi" + (O.o ? " · Ödevlerime dön" : "") + "</span>"; v.textContent = "Kapat"; nt.textContent = "Hocanız dinleyince sonucu “Hafızlık”ta görürsünüz."; HPSinif.gitti(O); if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) {} },
        function (h) { ck.hidden = true; b.querySelector("span").textContent = "Yeniden gönder"; v.textContent = "Vazgeç"; nt.textContent = h === "dur" ? "Gönderme durduruldu. Yeniden dokunursanız kaldığı yerden sürer." : "⚠ " + (typeof h === "string" ? h : "Gönderilemedi. Yeniden deneyin."); }).then(function () { gidiyor = false; b.disabled = false; if (kil) kil.release().catch(function () {}); });
    };
  }
  var NOT = "Kime ve hangi uygulamadan gideceğini siz seçersiniz.", NOTG = "Yöneticiye uygulamanın içinden gider. “Paylaş”ta kişiyi siz seçersiniz.";
  function pencere() {
    if (!d.ad || /[\u0600-\u06ff]/.test(d.ad)) d.ad = yer().ad; if (!d.kp) d.kp = resim();   /* ilk sürümün kaydı */
    if (!d.a && KONTROL()) d.a = d.b = yer().n; var sf = Math.min(d.a, d.b), ss = Math.max(d.a, d.b);
    var p = perde('<h3>Ses kaydınız hazır</h3><div class="kt"><div class="us"><img src="' + esc(new URL("../" + d.kp.replace(/(kitap-[a-z]+)\.webp$/, "$1-capraz.webp"), KOK).href) + '" alt=""><div><b>' + esc(d.ad || "Okuma") + "</b><small>" + (d.a ? "Sayfa " + (sf === ss ? sf : sf + "-" + ss) + " · " : "") + new Date(d.z || Date.now()).toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + (d.mod ? " · " + esc(MA(d.mod)) : "") + "</small></div></div>" +
      '<div class="cl"><button type="button" class="oy" aria-label="Dinle" disabled>' + OYNAT + '</button><div class="dl"><div class="cg" aria-hidden="true">' + cizgiler() + '</div><input type="range" min="0" max="1000" value="0" aria-label="Kaydın neresi"></div><time>' + dk(d.sn) + '</time></div></div><audio preload="metadata"></audio>' +
      (ODV() ? '<button type="button" class="an hcy' + (d.gh ? " gt" : "") + '"' + (d.gh ? " disabled>" + BITIR + "Hocanıza gönderildi" : ">" + GON + "Hocama gönder") + "</button>" : "") + '<div class="yg"><button type="button" class="an yo" disabled hidden>' + GON + 'Yöneticiye gönder</button><button type="button" class="an wa" disabled>' + PAY + 'Paylaş</button></div><p class="nt" role="status">' + NOT + '</p>' +
      (KONTROL() ? '<button type="button" class="an ko" disabled>Okuyuşumu kontrol et</button>' : "") +
      '<div class="ik">' + (d.mod ? "" : '<button type="button" data-k="devam">' + MIK + '<span>Devam et</span></button><button type="button" data-k="yeni">' + YENI + '<span>Yeni kayıt</span></button>') + '<button type="button" data-k="sil">' + COP + '<span>Sil</span></button></div>' + (eski().length ? '<button type="button" class="vz esk">Önceki kayıtlar (' + eski().length + ")</button>" : ""));
    var hcy = p.querySelector(".hcy"); if (hcy) hcy.onclick = function () { p.kapat(); hocaya(); };
    var esk = p.querySelector(".esk"); if (esk) esk.onclick = function () { p.kapat(); eskiler(); };
    var g = p.querySelector(".wa"), nt = p.querySelector(".nt"), url = "", f = null, a = p.querySelector("audio");
    p.biten = function () { a.pause(); if (url) setTimeout(function () { URL.revokeObjectURL(url); }, 60000); };
    /* dinleme: çizgiye dokunup sürükleyerek ileri geri gidilir */
    var oy = p.querySelector(".oy"), cu = p.querySelector("input"), C = p.querySelectorAll(".cg i"), za = p.querySelector("time");
    var sure = function () { return isFinite(a.duration) && a.duration || d && d.sn || 1; };
    var goster = function () {
      var o = a.currentTime / sure(); cu.value = Math.round(o * 1000); za.textContent = dk(a.paused && !a.currentTime ? sure() : a.currentTime);
      [].forEach.call(C, function (x, i) { x.classList.toggle("o", o > 0 && (i + .5) / C.length <= o); });
    };
    oy.onclick = function () { if (a.paused) a.play().catch(function () { nt.textContent = "Kayıt çalınamadı, yine de gönderebilirsiniz."; }); else a.pause(); };
    cu.oninput = function () { a.currentTime = cu.value / 1000 * sure(); goster(); };
    ["play", "pause", "ended"].forEach(function (o) { a.addEventListener(o, function () { if (o === "ended") a.currentTime = 0; oy.innerHTML = a.paused ? OYNAT : DUR; oy.setAttribute("aria-label", a.paused ? "Dinle" : "Durdur"); goster(); }); });
    a.addEventListener("timeupdate", goster); p.querySelector("img").onerror = function () { this.remove(); };
    parcalar().then(function (L) {
      if (!L.length) { nt.textContent = "Kayıtta ses bulunamadı. Yeni kayıt yapın."; return; }
      f = new File(L, (baslik() + " (" + new Date(d.z || Date.now()).toLocaleDateString("tr-TR") + ")").replace(/[\\/:*?"<>|]+/g, " ") + ".mp3", { type: "audio/mpeg" });
      url = URL.createObjectURL(f); a.src = url; g.disabled = oy.disabled = false; yo.disabled = !!(d && d.gy); if (ko) ko.disabled = false;
    });
    var ko = p.querySelector(".ko");
    if (ko) ko.onclick = function () {
      a.pause(); var git = function () { HPOkuyus2.ac({ ses: f, a: sf, b: ss, sn: d ? d.sn : 0, ad: d ? d.ad : "", mt: /kitap-kuran\./.test(d && d.kp || "") ? null : metin(), kes: d && d.kes, rpS: d && d.sade && d.rp, sor: post, kim: BEN() }); };
      /* okunan sayfa ekrandaysa (aynı cüz) sonuç ayrı pencerede değil sayfanın üstünde */
      var el = KUR() && BURA() && al("hp_okuyus_bil") && document.querySelector('#icerik .sayfa[data-p="' + sf + '"]');
      if (el) git = function () { var h = HPOkuyus2.canli({}); if (!h.boyar) { h.kapat(); el = null; } if (el) { p.kapat(); h.dinleme(); var r = el.getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 200) el.scrollIntoView(); } HPOkuyus2.ac({ ses: f, a: sf, b: ss, sn: d.sn, ad: d.ad, mt: null, kes: d.kes, rpS: d.sade && d.rp, sor: post, kim: BEN(), ust: el ? h : null, hoca: ODV() && !d.gh ? hocaya : null, yeni: function () { if (d && d.sade) sade(); else basla(); }, pay: pencere }); izYaz(); }; okuyusAl().then(git, function (t) { nt.textContent = t; });
    };
    var yo = p.querySelector(".yo"), yg = p.querySelector(".yg"), ik = p.querySelector(".ik"), iptal = false;
    var G = gencMi(), yetki = function (t) { if (gidiyor || !p.isConnected) return; if (p.querySelector(".yn")) return; yo.hidden = !t; if (nt.textContent === NOT || nt.textContent === NOTG) nt.textContent = t ? NOTG : NOT; };
    yetki(G.t); G.s.then(yetki);
    /* ulaşınca aynı düğme yeniden "gönder" diye çıkmasın: gönderen gitmedi sanıyordu (30.12.2026) */
    var ulasti = function () { if (!d || !d.gy) return; yo.innerHTML = BITIR + "Gönderildi"; yo.classList.add("gt"); yo.disabled = true; };
    ulasti(); p.ilk = p.biten; p.biten = function () { iptal = true; p.ilk(); };
    yo.onclick = function () {
      a.pause(); var B = BEN(), e = document.createElement("div"), not0 = nt.textContent; e.className = "yn";
      e.innerHTML = "<p><b>Kaydınız yöneticiye gidecek.</b> İnternet üzerinden yüklenir, onu yalnız yönetici dinleyebilir. 30 gün sonra kaldırılır.</p><p>Gönderen: <b>" + esc(B.a && B.a !== B.ad ? B.a + " (" + B.ad + ")" : B.ad) + "</b></p>" +
        '<div class="ck" hidden><i></i></div><button type="button" class="an yo">' + GON + '<span>Gönder</span></button><button type="button" class="vz">Vazgeç</button>';
      var b = e.querySelector(".yo"), v = e.querySelector(".vz"), ck = e.querySelector(".ck");
      yg.hidden = ik.hidden = true; if (ko) ko.hidden = true; nt.textContent = ""; yg.parentNode.insertBefore(e, yg);
      var don = function (t) { e.remove(); yg.hidden = ik.hidden = false; if (ko) ko.hidden = false; nt.textContent = t; };
      v.onclick = function () { if (gidiyor) { iptal = true; v.disabled = true; v.textContent = "Durduruluyor…"; } else don(not0); };
      b.onclick = function () {
        var kil = null; if (gidiyor) return;
        gidiyor = true; iptal = false; b.disabled = true; ck.hidden = false; v.textContent = "Durdur"; nt.textContent = "Bitene kadar bu ekranda kalın.";
        try { navigator.wakeLock.request("screen").then(function (x) { kil = x; if (!gidiyor) x.release(); }, function () {}); } catch (x) {}   /* ekran kararmasın */
        gonder(f, B, function (o) { ck.firstChild.style.width = Math.max(3, o * 100) + "%"; b.querySelector("span").textContent = "Gönderiliyor… %" + Math.round(o * 100); }, function () { return iptal; }).then(function () {
          if (d) { d.g = d.gy = 1; d.yu = null; yaz(); } ulasti(); don("Kaydınız yöneticiye ulaştı, uygulamayı açınca görecek. Bu kayıt 30 gün telefonunuzda da durur."); if (navigator.vibrate) try { navigator.vibrate(25); } catch (x) {}
        }, function (h) { don(h === "dur" ? "Gönderme durduruldu. Yeniden dokunursanız kaldığı yerden sürer." : "⚠ " + (typeof h === "string" ? h : "Gönderilemedi. Yeniden deneyin.")); }).then(function () { gidiyor = false; if (kil) kil.release().catch(function () {}); });
      };
    };
    var indir = function () { var x = document.createElement("a"); x.href = url; x.download = f.name; x.click(); nt.textContent = "Bu telefonda doğrudan paylaşılamıyor. Kayıt indirildi: WhatsApp'ta yazışmayı açıp ataş işaretinden “Belge” ya da “Ses” deyip bu dosyayı seçebilirsiniz."; };
    g.onclick = function () {
      a.pause(); if (!(navigator.canShare && navigator.canShare({ files: [f] }))) { indir(); return; }
      navigator.share({ files: [f] }).then(function () { if (d) { d.g = 1; yaz(); } nt.textContent = "Paylaşma ekranı açıldı. Gitmediyse yeniden dokunun. Bu kayıt 30 gün telefonunuzda durur."; }, function (e) { if (!e || e.name !== "AbortError") indir(); });
    };
    p.querySelector(".ik").onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; var k = b.dataset.k;
      if (k === "devam") { if (!d.hz) { nt.textContent = "Bu kayıt uygulamanın önceki sürümüyle yapılmış, üstüne eklenemiyor. Bunu gönderip yeni kayıt başlatın."; return; } if (d.sn >= ENCOK) { nt.textContent = "Kayıt en uzun süresine ulaştı. Bunu gönderip yeni kayıt başlatın."; return; } p.kapat(); devam(); return; }
      /* "Yeni kayıt" da "Sil" de hiç sormaz, pencere hemen kapanır (kullanıcı istedi, 30 ve 31.12.2026) */
      if (k === "yeni") { var sd = d && d.sade; p.kapat(); if (sd) sade(); else basla(); return; } sil(); p.kapat();
    };
  }

  function ilkK() {
    var p = perde("<div class='md'>" + MIK + "</div><h3>Okuyuşu düzelt</h3><p>Siz okurken telefon peşinizden dinler; bakılacak yerler sayfada renklenir, sayıları üstteki dört başlıkta görünür. <b>Bitir</b> deyince yanlışları tek tek dinler, düzeltirsiniz. Tecvid kapalı gelir, üstteki başlığına dokununca açılır.</p><p>Dinleyen bir yapay zekâdır, yanılabilir; icazetli bir hocanın yerini tutmaz.</p><p lang='ar' dir='rtl' style='font:400 1.1rem/1.7 KuranYazi,serif'>هذا المعلّم القرآني نموذج ذكاء اصطناعي قد يخطئ؛ فهو للإعانة فقط ولا يُعتمد عليه، وليس بديلاً عن معلّمٍ مُتقِنٍ مُجاز؛ لأنّ القرآن لا يُؤخذ إلا بالمشافهة.</p>" +
      "<p>Ses, siz göndermedikçe telefonunuzdan çıkmaz. " + (al("hp_okuyus_bil") ? "" : "İlk kullanımda 38 MB iner. ") + '</p><button type="button" class="an">' + MIK + 'Okumaya başla</button><button type="button" class="vz">Ses kaydet</button>');
    p.querySelector(".an").onclick = function () { ["hp_ses_kayit_bil", "hp_kontrol_bil", "hp_okuyus_bil"].forEach(function (k) { koy(k, "1"); }); p.kapat(); kontrol(); };
    p.querySelector(".vz").onclick = function () { koy("hp_ses_kayit_bil", "1"); p.kapat(); sade(); };
  }
  function basla() { if (KUR()) { if (al("hp_kontrol_bil")) kontrol(); else ilkK(); } else if (!al("hp_ses_kayit_bil")) ilk(); else yeniKaydet(); }

  function MA(m) { return { "Hafız modu": "Ezber dinlet", "Ezber modu": "Ezber yap" }[m] || m; }   /* kayıttaki mod adının ekrandaki ismi (01.01.2027); kayıtta eski ad durur */
  function sade(a) {   /* a: basılan ayet; kaydın ilk sayfası onunkidir */
    if (durum || window.HPEzber && HPEzber.acik()) return; d = d || oku();
    if (!al("hp_ses_kayit_bil")) { ilk(function () { sade(a); }); return; }
    if (window.HPEzber && HPEzber.temizle) HPEzber.temizle(); [].forEach.call(document.querySelectorAll(".okyY"), function (x) { if (x.kapat) x.kapat(); });   /* önceki okuyuşun işaretleri kalkar */
    if (d) arsivle(); var s = a && a.closest && a.closest(".sayfa"), n = s ? +s.dataset.p || +(/^s(\d+)$/.exec(s.id) || [])[1] || 0 : 0;
    d = { sn: 0, ad: "", a: n, b: n, sade: 1 }; kaydet();
  }

  /* ---------- Hafız ve Ezber modunda okuyuşun kaydı: mikrofon ve dinleyici ezber.js'tedir, burada yalnız mp3'e çevrilip telefona yazılır ---------- */
  function yan(o) {
    if (durum || !destek) return null; d = d || oku();
    var no = "y" + Date.now().toString(36), sn = 0, B = [], ben = null, dug = null, kay = null, w = null, bagli = false, iste = false, bitti = false, bek = null;
    var kes = function () { if (bagli) { bagli = false; try { kay.disconnect(dug); } catch (e) {} } }, ayar = function () { if (!dug || bitti) return; if (!iste) return kes(); if (!bagli && kay) { bagli = true; kay.connect(dug); } };
    var olmadi = function () { kes(); bitti = true; if (w) w.terminate(); w = null; if (bek) bek(); };
    /* birkaç saniyelik denemede eldeki kayda dokunulmaz */
    var basla = function () { if (d) { d.bitti = 1; arsivle(); } var y = yer(); ben = d = { sn: 0, ad: y.ad, kp: resim(), a: y.n, b: y.n, hz: o.ctx.sampleRate, bitti: 1, g: 0, gy: 0, mod: o.mod, no: no }; B.forEach(ekle); B = []; };
    var kapi = URL.createObjectURL(new Blob(["registerProcessor('hp-yan',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0;this.port.onmessage=e=>{this.p=e.data}}process(g){const x=g[0][0];if(x&&this.p){this.b.set(x,this.n);this.n+=x.length;if(this.n>=4096){this.p.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(4096);this.n=0}}return true}})"], { type: "text/javascript" }));
    o.ctx.audioWorklet.addModule(kapi).then(function () {
      if (bitti) return; w = new Worker(KOK + "seskayit-mp3.js?v=20261230a"); w.onerror = olmadi;
      w.onmessage = function (e) {
        var x = e.data; if (x.t) { sn = x.t; if (ben && d === ben) { d.sn = sn; dalga(x.v); } if (sn >= ENCOK) { iste = false; kes(); } }
        if (x.m) { if (ben) { if (d === ben) { ekle(x.m); yaz(); } } else { B.push(x.m); if (sn >= 4) basla(); } }
        if (x.k && bek) bek();
      };
      if (o.akis.active) kay = o.ctx.createMediaStreamSource(o.akis); dug = new AudioWorkletNode(o.ctx, "hp-yan", { numberOfInputs: 1, numberOfOutputs: 1 }); dug.connect(o.ctx.destination);
      var k = new MessageChannel(); w.postMessage({ b: o.ctx.sampleRate, p: k.port1 }, [k.port1]); dug.port.postMessage(k.port2, [k.port2]); ayar();
    }).catch(olmadi).then(function () { URL.revokeObjectURL(kapi); });
    return { no: no, mik: function (a) { kes(); o.akis = a; kay = bitti ? null : o.ctx.createMediaStreamSource(a); ayar(); },   /* mikrofon yeniden açıldı */
      ac: function (a) { iste = a && sn < ENCOK; ayar(); },
      bit: function (a, b, sakla) {
        kes(); var p = bitti || !w ? Promise.resolve() : new Promise(function (ok) { var z = setTimeout(ok, 8000); bek = function () { clearTimeout(z); ok(); }; w.postMessage({ d: 1 }); });
        return p.then(function () { bitti = true; bek = null; if (w) w.terminate(); w = null; if (!ben || d !== ben) return false; if (!sakla) { sil(); return false; } if (a) { d.a = a; d.b = b; } if (window.HPSinif && HPSinif.odev) d.od = HPSinif.odev(d.a) || undefined; yaz(); return yazma.then(function () { return true; }); });
      } };
  }
  function goster(no) { d = d || oku(); if (d && d.bitti && d.no === no) pencere(); else eskiler(); }

  /* mikrofon düğmesi */
  function bas(kontrolle) {
    if (durum || window.HPEzber && HPEzber.acik()) return;
    if (kontrolle !== 1 && window.HPEzber && HPEzber.sec && KUR()) { HPEzber.sec(function () { bas(1); }, kacEski() ? eskiler : null, destek ? function () { sade(); } : null); return; }   /* hafız modu (ezber.js) */
    if (!destek) { ipucu("Bu tarayıcıda ses kaydedilemiyor. Uygulamayı Chrome ya da Safari ile açın."); return; }
    d = d || oku();
    basla();   /* bitmiş kayıt araya girmez, önceki kayıtlara geçer (kullanıcı istedi, 30.12.2026) */
  }
  function kur() {
    var st = document.createElement("style");
    st.textContent = "@media(max-width:379px){#okKon .dnB:not([hidden])~button{padding-left:6px;padding-right:6px}}@media(max-width:359px){#okKon .dnB:not([hidden])~button.skB{width:30px;min-width:30px}}#okKon button.skB{flex:none;display:grid;place-items:center;padding:0!important;width:38px;min-width:34px;position:relative}#okKon .skB svg{width:20px;height:20px}#okKon.akar button.skB,html.skA #okKon button.skB{display:none}" +
      "#sesKay{--z:#fbf0d6;position:fixed;left:0;right:0;bottom:0;z-index:19;box-sizing:border-box;border-top:2px solid #d9ad3f;background:var(--z);color:#245e4a;box-shadow:0 -3px 12px rgba(0,0,0,.2);font:700 1rem/1.3 system-ui,sans-serif;direction:ltr}:root[data-theme=dark] #sesKay{--z:#36493a;color:#f3e3b5}" +
      /* alttaki öbür düğmeler şeridin üstüne çıkar */
      "html.skB #okKon,html.skB #dinle,html.skB #hizipler,html.skB #okdYuzen,html.skB #ezL{bottom:calc(var(--skB) + 10px)}html.skB #okKon.acik~#ezL{bottom:calc(var(--skB) + 66px)}html.skB #odG{bottom:calc(var(--skB) + 12px)}html.skB #okKon.acik~#odG,html.skB #okuHaber,html.skB body>.devam,html.skB #skIp{bottom:calc(var(--skB) + 66px)}html.skA .ipucu{bottom:calc(128px + env(safe-area-inset-bottom))}html.skA.skB .ipucu{bottom:calc(var(--skB) + 72px)}" +
      "#sesKay .sr{display:flex;align-items:center;gap:8px;max-width:560px;margin:0 auto;padding:5px calc(10px + env(safe-area-inset-right)) calc(5px + env(safe-area-inset-bottom)) calc(18px + env(safe-area-inset-left))}#sesKay i{flex:none;width:13px;height:13px;border-radius:50%;background:#9a9a8c}#sesKay.kay i{background:#d23b30;box-shadow:0 0 0 calc(var(--v,0)*7px) rgba(210,59,48,.28)}#sesKay .sz{flex:1;min-width:0;line-height:1.15}#sesKay time{display:block;font-variant-numeric:tabular-nums}#sesKay span{display:block;font-weight:600;font-size:.76rem;white-space:nowrap}#sesKay span:empty{display:none}" +
      "#sesKay button{flex:none;display:flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box;height:44px;min-width:44px;padding:0 14px 0 10px;border:2px solid #245e4a;border-radius:14px;background:#fff;color:#245e4a;font:inherit;font-size:.96rem;white-space:nowrap;cursor:pointer;box-shadow:0 2px 0 rgba(36,94,74,.45)}#sesKay button:active{transform:translateY(2px);box-shadow:none}:root[data-theme=dark] #sesKay button{border-color:#d9ad3f;background:#22332a;color:#f3e3b5}#sesKay.dur .du{background:#245e4a!important;color:#fff!important}#sesKay .bi{background:#c9a24a!important;border-color:#a9802a!important;color:#1d2a24!important;box-shadow:0 2px 0 rgba(120,86,20,.55)}#sesKay.ac button{opacity:.5}#sesKay svg{flex:none}@media(max-width:339px){#sesKay button svg{display:none}#sesKay button{padding:0 10px}}" +
      "#sesKay .yz{max-width:560px;box-sizing:border-box;margin:0 auto;padding:9px 16px 3px;font-weight:600;font-size:.88rem;text-align:center}" +
      ".skP .esk{margin-top:10px!important}.skP .es{list-style:none;margin:0 0 10px;padding:0}.skP .es li{display:flex;gap:7px;margin:0 0 8px}.skP .es button{min-height:58px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--dB);color:var(--dY);cursor:pointer;font:700 1rem/1.3 system-ui,sans-serif}.skP .es [data-a]{flex:1;min-width:0;padding:8px 13px;text-align:left}.skP .es small{display:block;margin-top:2px;font-weight:600;font-size:.84rem;opacity:.85}.skP .es .si{flex:0 0 58px;display:grid;place-items:center;padding:0}@media print{#sesKay{display:none}}" +
      "#skIp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:31;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:12px 16px;border-radius:16px;background:#fbf0d6;color:#245e4a;border:1.5px solid #d9ad3f;font:600 .95rem/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.28)}" +
      ".skP .kutu{position:relative;font-family:system-ui,sans-serif;border-top:2px solid #d9ad3f}.skP h3{margin:4px 44px 12px;font-weight:800;text-align:center}.skP p{margin:0 4px 10px;line-height:1.45;text-align:center}.skP .kp{position:absolute;top:10px;right:10px;display:grid;place-items:center;width:42px;height:42px;padding:0;border:1.5px solid var(--line);border-radius:50%;background:var(--card);color:inherit;cursor:pointer}.skP .kp svg{width:18px;height:18px}.skP audio{display:none}" +
      ".skP .md{display:grid;place-items:center;width:68px;height:68px;margin:6px auto 12px;border:2px solid #d9ad3f;border-radius:50%;background:var(--dB);color:var(--dY)}.skP .md svg{width:32px;height:32px}" +
      ".skP .kt{margin:0 0 14px;padding:12px;border:1.5px solid #d9ad3f;border-radius:18px;background:var(--dB);color:var(--dY)}.skP .us{display:flex;align-items:center;gap:12px}.skP .us img{flex:none;width:52px;height:auto}.skP .us div{min-width:0}.skP .us b{display:block;font-size:1.14rem;line-height:1.25;font-weight:800;overflow-wrap:anywhere}.skP .us small{display:block;margin-top:3px;font-size:.92rem;font-weight:600;opacity:.9}" +
      ".skP .cl{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid rgba(217,173,63,.5);direction:ltr}.skP .oy{flex:none;display:grid;place-items:center;width:54px;height:54px;padding:0;border:0;border-radius:50%;background:#c9a24a;color:#1d2a24;cursor:pointer}.skP .oy:disabled{opacity:.5}.skP .oy svg{width:26px;height:26px}.skP .cl time{flex:none;min-width:2.5em;text-align:right;font-weight:700;font-variant-numeric:tabular-nums}" +
      ".skP .dl{position:relative;flex:1;min-width:0;height:44px}.skP .cg{display:flex;align-items:center;gap:2px;height:100%}.skP .cg i{flex:1;min-width:1px;border-radius:2px;background:currentColor;opacity:.32}.skP .cg i.o{background:#c8860a;opacity:1}:root[data-theme=dark] .skP .cg i.o{background:#e9be54}.skP .dl input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer;touch-action:none}.skP .dl:focus-within{outline:2px solid #d9ad3f;outline-offset:3px;border-radius:6px}" +
      ".skP .an{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:54px;margin:0 0 10px;border:2px solid #d9ad3f;border-radius:16px;background:#c9a24a;color:#1d2a24;font:800 1.08rem/1.2 system-ui,sans-serif;cursor:pointer}.skP .wa{background:#1f7a4d;color:#fff;border-color:#1f7a4d}.skP .wa svg{width:26px;height:26px}.skP .an:disabled{opacity:.5}.skP .an.gt:disabled{opacity:1;background:transparent;color:inherit;border-color:#1f7a4d}.skP .gt svg{color:#1f7a4d}.skP [hidden]{display:none!important}.skP .ck{height:10px;margin:0 0 12px;border:1.5px solid #d9ad3f;border-radius:6px;overflow:hidden}.skP .ck i{display:block;height:100%;width:3%;background:#c9a24a;transition:width .4s}.skP .vz{display:block;width:100%;min-height:48px;border:1.5px solid var(--line);border-radius:14px;background:transparent;color:inherit;font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer}.skP .nt{font-size:.92rem;color:var(--soft)}" +
      ".skP .ik{display:flex;flex-wrap:wrap;gap:8px}.skP .ik button{flex:1 1 28%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;min-height:66px;padding:8px 6px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--dB);color:var(--dY);font:700 .92rem/1.2 system-ui,sans-serif;cursor:pointer}";
    document.head.appendChild(st);
    var kon = document.getElementById("okKon"); d = oku();
    if (d && Date.now() - (d.z || 0) > 30 * 864e5) sil(); if (eski().length) eskiEle();   /* bir ay durur */
    if (kon) { dug = document.createElement("button"); dug.type = "button"; dug.className = "skB"; dug.setAttribute("aria-label", "Sesimi kaydet"); dug.innerHTML = MIK; dug.onclick = function (e) { e.stopPropagation(); bas(); }; kon.appendChild(dug); }
    if (d && !d.bitti && destek) { if (!d.sn) sil(); else if (d.hz) durum = "dur"; else { d.bitti = 1; yaz(); } }   /* yarım kalan kayıt */
    ciz(); izAc(); if (durum === "dur") haber("Yarım kalan ses kaydınız duruyor. Devam edebilir ya da bitirebilirsiniz.", 7);
    if (window.HPSes && destek) HPSes.al().addEventListener("play", function () { if (durum === "kay") duraklat("Sesli okuma başladı, kaydınız duraklatıldı."); });
  }
  /* okuyuş sürerken ya da sonucu açıkken uygulamadan çıkıldı: telefon sayfayı arkada kapatırsa uygulama ana ekrandan açılır, oradan yarım saat içinde bu sayfaya dönülür (oku/index.html; kullanıcı bildirdi, 02.01.2027).
     Uygulamanın içinde başka sayfaya geçerken yazılmaz: o zaman pagehide, gizlenmeden önce gelir */
  var DON = "hp_okuma_don", gidis = false; function donYaz() { koy(DON, !gidis && document.hidden && window.top === window && (durum || izli) ? JSON.stringify({ z: Date.now(), u: location.href }) : null); }
  addEventListener("pageshow", function () { gidis = false; if (!document.hidden) koy(DON, null); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { izYaz(); donYaz(); gizlen(); } else if (koy(DON, null), gizlendi) { gizlendi = false; if (durum === "dur") haber("Başka yere geçtiğiniz için kaydınız duraklatıldı. Okuduğunuz kısım duruyor.", 8); } });
  addEventListener("pagehide", function () { if (!document.hidden) gidis = true; izYaz(); if (durum === "kay") duraklat(); });
  window.HPSesKayit = { sor: post, kim: BEN, sade: destek ? sade : null, yan: yan, goster: goster, bas: bas, kay: function () { return durum === "kay"; }, alt: function () { return altB; }, eskiler: function () { if (!durum) eskiler(); }, eskiVar: function () { return !durum && kacEski() > 0; }, acik: function () { return !!durum || gidiyor || !!(window.HPEzber && HPEzber.acik()); } };
  if (document.getElementById("okKon")) kur(); else document.addEventListener("DOMContentLoaded", kur);
})();
