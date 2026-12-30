/* Hatim Panoları – okuma uygulaması: Şahsî Kur'an Hatmi
 * Kişinin yalnız kendisi için takip ettiği hatim. Panoya gitmez; planı bu telefonda (hp_sahsi) durur.
 * İsmiyle giren kişi izin verdiyse (S.gor: 1) yöneticinin "Bugün" sayfası için kısa özeti sunucuya gider (gonder → Hatimyeral.gs sahsi_).
 * "Hatim al" sayfasından oluşturulur; oluşturulunca ana ekranda kartı görünür (kayıtlı ve kayıtsız girişte).
 * İki okuma şekli:
 *   – Süreye göre: "30 günde", "2 ayda"… → uygulama her okuma gününe düşen sayfaları kendisi hesaplar.
 *   – Miktara göre: "günde 5 sayfa", "haftada 1 cüz", "ayda 2 hizip"… → bitiş tarihi kendiliğinden çıkar.
 * Günlük okumada okuma günleri seçilir (ör. Cumartesi okumam).
 * Karta dokununca sıradaki sayfalar okuma sayfasında açılır (?p=…&sh=1&se=son sayfa); sondaki "✓ Okudum" ilerlemeyi yazar.
 * Geride kalınca kartta "N gün geride" görünür; dokununca okunmamış günler sorulur (gecmisSor).
 * Önceki günlerden okunmamışlar (gecmis) ana ekrandaki şeritte ve "Bugün" kartlarında da sayılır (HPSahsi.kalan).
 * Hatim bitince "N. şahsî hatminiz tamamlandı" ve "Aynı ayarla yeniden başla". */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var T = function (k, d) { return window.HPMetin ? HPMetin.T(k) : d; };
  var AD = function () { return T("hatim_sahsi", "Şahsî Kur'an Hatmi"); };
  var ANAH = "hp_sahsi", SON_SAYFA = 604;
  var oku = function () { try { return JSON.parse(LSg(ANAH) || "null"); } catch (e) { return null; } };
  var sakla = function (S) { LSs(ANAH, S ? JSON.stringify(S) : null); };

  /* ---------- tarih (gün numarası: 1970'ten beri gün, yerel tarih) ---------- */
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var D = function (n) { return new Date(n * 864e5); };
  var iki = function (x) { return ("0" + x).slice(-2); };
  var tarih = function (n) { var x = D(n); return iki(x.getUTCDate()) + "." + iki(x.getUTCMonth() + 1) + "." + x.getUTCFullYear(); };
  var hg = function (n) { return (D(n).getUTCDay() + 6) % 7; };   /* 0 = Pazartesi */
  var ayNo = function (n) { var x = D(n); return x.getUTCFullYear() * 12 + x.getUTCMonth(); };
  var ayEkle = function (n, k) { var x = D(n); return Math.round(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + k, x.getUTCDate()) / 864e5); };
  var GUN = ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"];

  /* ---------- birimler: sayfa, hizip (cüzün dörtte biri, 5 sayfa), cüz (20 sayfa; 30. cüz 581–604) ---------- */
  var BR = {};
  function birimler(ol) {
    if (BR[ol]) return BR[ol];
    var L = [];
    if (ol === "sayfa") for (var p = 1; p <= SON_SAYFA; p++) L.push([p, p]);
    else for (var c = 1; c <= 30; c++) {
      var b = 20 * (c - 1) + 1, e = c < 30 ? 20 * c : SON_SAYFA;
      if (ol === "cuz") L.push([b, e]); else for (var i = 0; i < 4; i++) L.push([b + 5 * i, i < 3 ? b + 5 * i + 4 : e]);
    }
    return (BR[ol] = L);
  }
  /* pos: okunan son sayfa → n birim daha okununca varılacak son sayfa */
  function ilerle(pos, n, ol) {
    if (n <= 0 || pos >= SON_SAYFA) return Math.min(pos, SON_SAYFA);
    var L = birimler(ol), i = 0; while (i < L.length && L[i][1] < pos + 1) i++;
    return L[Math.min(L.length - 1, i + n - 1)][1];
  }
  var cuzOf = function (p) { return Math.min(30, Math.floor((p - 1) / 20) + 1); };

  /* ---------- plan ----------
     S = { mod: "sure"|"miktar", n, br: "gun"|"hafta"|"ay", ol: "sayfa"|"hizip"|"cuz", gun: [7 × 0/1],
           bas: planın başladığı gün, p0: planın başladığı sayfa, son: (süreye göre) bitiş günü,
           tm: 1 → cüzün ortasından başlanmışsa miktar sayfa olarak tam sayılır (eski planlarda yok; hesapları değişmesin),
           pos: okunan son sayfa, hb: hatmin başladığı gün, no: kaçıncı hatim, tamam: bittiği gün, atla: okunmadan geçilen yerler (gecmis), kg: okunmamışların en son sorulup geçildiği gün, okG: en son "Okudum" denen gün, gor: hatim düzenleyicisi görsün mü (1 | 0; yoksa henüz sorulmadı), gecmis: [{no, b, s}] } */
  var gunluk = function (S) { return S.mod === "sure" || S.br === "gun"; };
  var okGunu = function (S, d) { return !gunluk(S) || !!(S.gun || [])[hg(d)]; };
  function gunSay(S, a, b) { var n = 0; for (var d = a; d <= b; d++) if (okGunu(S, d)) n++; return n; }
  /* bugün kaçıncı dönemdeyiz (günlükte: kaçıncı okuma günü, bugün dahil) */
  function donem(S, g) {
    if (g < S.bas) return 0;
    if (gunluk(S)) return gunSay(S, S.bas, g);
    if (S.br === "hafta") return Math.floor((g - S.bas) / 7) + 1;
    return ayNo(g) - ayNo(S.bas) + 1;
  }
  /* k. dönemin sonunda varılmış olması gereken sayfa */
  function hedef(S, k) {
    if (k <= 0) return S.p0 - 1;
    if (S.mod === "sure") {
      var Dn = gunSay(S, S.bas, S.son), top = SON_SAYFA - S.p0 + 1;
      if (Dn <= 0) return SON_SAYFA;
      return Math.min(SON_SAYFA, S.p0 - 1 + Math.round(top * Math.min(k, Dn) / Dn));
    }
    /* cüzün / hizbin ortasından başlayan plan: yarım kalan birim tam sayılmaz, her dönem seçilen kadar sayfa verilir */
    if (S.tm && S.ol !== "sayfa" && !birimler(S.ol).some(function (u) { return u[0] === S.p0; })) return Math.min(SON_SAYFA, S.p0 - 1 + S.n * k * (S.ol === "cuz" ? 20 : 5));
    return ilerle(S.p0 - 1, S.n * k, S.ol);
  }
  /* sıradaki okuma: okunan yerden sonraki ilk hedefe kadar */
  function siradaki(S) {
    var pos = S.pos || 0; if (pos >= SON_SAYFA) return null;
    for (var k = 1; k < 3000; k++) { var h = hedef(S, k); if (h > pos) return [pos + 1, h]; if (h >= SON_SAYFA) break; }
    return [pos + 1, SON_SAYFA];
  }
  /* k. dönemin son günü */
  function donemSonu(S, k) {
    if (gunluk(S)) { var n = 0; for (var d = S.bas; d < S.bas + 20000; d++) if (okGunu(S, d) && ++n >= k) return d; return S.bas; }
    if (S.br === "hafta") return S.bas + 7 * k - 1;
    var x = D(S.bas); return Math.round(Date.UTC(x.getUTCFullYear(), x.getUTCMonth() + k, 1) / 864e5) - 1;
  }
  /* k. dönemin ilk günü */
  function donemBasi(S, k) {
    if (gunluk(S)) return donemSonu(S, k);
    return k <= 1 ? S.bas : donemSonu(S, k - 1) + 1;
  }
  /* önceki dönemlerden okunmamış yerler, en eskisi üstte: [{ s, e: günleri, a, b: sayfaları, at }].
     at: "Bugünden devam et" denip okunmadan geçilenler (S.atla); hatmin yeri (pos) onları geçmiştir, okununca listeden çıkarlar. */
  function gecmis(S) {
    var g = bugun(), pos = S.pos || 0, L = [];
    for (var k = donem(S, g) - (okGunu(S, g) ? 1 : 0); k >= 1 && hedef(S, k) > pos; k--) {
      var a = Math.max(pos, hedef(S, k - 1)) + 1, b = hedef(S, k);
      if (b >= a) L.unshift({ s: donemBasi(S, k), e: donemSonu(S, k), a: a, b: b });
    }
    return (S.atla || []).map(function (x) { return { s: x.s, e: x.e, a: x.a, b: x.b, at: 1 }; }).concat(L);
  }
  /* okunmamışlardan okunan(x) olanlar işaretlenir; kalanlar atla'ya geçer, hatim bugünkü yerden sürer. Bugün yeniden sorulmaz (kg). */
  function gecmisYaz(S, okunan) {
    var L = gecmis(S), kalan = L.filter(function (x) { return !okunan(x); });
    L.forEach(function (x) { if (!x.at) S.pos = Math.max(S.pos || 0, x.b); });
    S.atla = kalan.map(function (x) { return { s: x.s, e: x.e, a: x.a, b: x.b }; }); if (!kalan.length) delete S.atla;
    if (kalan.length < L.length) S.okG = bugun();
    S.kg = bugun(); sakla(S); kartYenile();
  }
  function bitis(S) {
    if (S.mod === "sure") return S.son;
    for (var k = 1; k < 3000; k++) if (hedef(S, k) >= SON_SAYFA) return donemSonu(S, k);
    return S.bas;
  }
  var donemAd = function (S) { return gunluk(S) ? "gün" : S.br === "hafta" ? "hafta" : "ay"; };
  function durum(S) {
    var g = bugun(), kb = donem(S, g), pos = S.pos || 0;
    var kOnce = gunluk(S) ? kb - (okGunu(S, g) ? 1 : 0) : kb - 1;
    var geride = 0; for (var j = kOnce; j >= 1 && hedef(S, j) > pos; j--) geride++;
    return { bitti: pos >= SON_SAYFA && !(S.atla || []).length, bugunTamam: pos >= hedef(S, kb), ileri: hedef(S, kb + 1) > hedef(S, kb) && pos >= hedef(S, kb + 1), bugunOkuma: okGunu(S, g), geride: geride, sira: siradaki(S) };
  }
  /* süreye göre: bitiş günü */
  var sureSon = function (bas, n, br) { return br === "gun" ? bas + n - 1 : br === "hafta" ? bas + 7 * n - 1 : ayEkle(bas, n) - 1; };
  /* plan bugünden, okunan yerden yeniden başlar (ayar değişince, geride kalınca) */
  var yenidenKur = function (S) { S.bas = bugun(); S.p0 = (S.pos || 0) + 1; S.tm = 1; };

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#shSoru{position:fixed;inset:0;z-index:93;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    "#shSoru[hidden]{display:none}" +
    "#shSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom);max-height:90vh;overflow:auto}" +
    "#shSoru h3{margin:0 0 10px;font-size:1.08rem}#shSoru p{margin:0 0 10px}" +
    "#shSoru .sr{display:flex;align-items:center;gap:8px;padding:9px 0;border-bottom:1px dashed var(--cizgi)}" +
    "#shSoru .sr>span{flex:1;min-width:0;font-weight:700}" +
    "#shSoru input,#shSoru select{font:inherit;font-size:1rem;padding:8px;border-radius:10px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink)}" +
    "#shSoru input{width:74px;text-align:center}" +
    "#shSoru .sek{display:flex;gap:4px;background:var(--bg);border:1px solid var(--cizgi);border-radius:12px;padding:3px;margin:4px 0 2px}" +
    "#shSoru .sek button{flex:1;border:0;border-radius:9px;padding:9px;font:inherit;font-weight:700;background:transparent;color:var(--ink);cursor:pointer}" +
    "#shSoru .sek button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
    "#shSoru .gn{display:flex;gap:4px}#shSoru .gn button{flex:1;min-width:0;padding:8px 0;border-radius:9px;border:1px solid var(--cizgi);background:transparent;color:var(--ink);font:700 .82rem/1 system-ui,sans-serif;cursor:pointer}" +
    "#shSoru .gn button[aria-pressed=true]{background:var(--dB,#fbf0d6);border-color:#d9ad3f;color:var(--dY,#245e4a)}" +
    "#shSoru .oz{margin:12px 0 4px;padding:10px 12px;border-radius:12px;background:rgba(184,137,45,.14);font-weight:650}" +
    "#shSoru .hata{color:#b3261e;font-weight:650;min-height:1.2em;margin:6px 0 0}[data-theme=dark] #shSoru .hata{color:#ffb4ab}" +
    "#shSoru .d{display:flex;flex-direction:column;gap:8px;margin-top:10px}" +
    "#shSoru .d button{width:100%;border-radius:12px;padding:13px;font:700 1rem/1.1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink)}" +
    "#shSoru .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}#shSoru .d .sil{border-color:#a3341f;color:#a3341f}[data-theme=dark] #shSoru .d .sil{border-color:#ffb4ab;color:#ffb4ab}" +
    "#shSoru .okt{text-align:center;font-weight:800;font-size:1.08rem;margin:0 0 6px}#shSoru .okt.iki{font-size:1rem;font-weight:700}#shSoru .oks{text-align:center}" +
    "#shSoru>div{position:relative}#shSoru .okx{position:absolute;top:4px;right:4px;width:44px;height:44px;padding:0;border:0;background:none;color:var(--soft);font-size:1.15rem;cursor:pointer}#shSoru .okt,#shSoru h3:has(~.okx){padding:0 30px}" +
    "#shSoru:has(.okt,.okl){align-items:center}" +   /* okundu / okunmamış yer penceresi sayfanın ortasında */
    "#shSoru .okl{border-top:1px solid var(--cizgi);max-height:38vh;overflow:auto}#shSoru .okl>*{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px dashed var(--cizgi)}" +
    "#shSoru .okl b{flex:1;min-width:0}#shSoru .okl small{color:var(--soft);font-size:.9rem}#shSoru .okl input{width:22px;height:22px;flex:none;accent-color:#245e4a}" +
    "#shSoru label.sr{cursor:pointer}#shSoru label.sr small{display:block;font-weight:500;color:var(--soft);font-size:.85rem}#shSoru label.sr input{width:22px;height:22px;flex:none;accent-color:#245e4a}" +
    "#shSoru .d button:disabled{opacity:.5}#shSoru .ince{display:block;margin:12px auto 0;border:0;background:none;color:var(--soft);font:inherit;font-size:.9rem;text-decoration:underline;cursor:pointer}" +
    "#shKart .ek.gr{color:#a3341f}[data-theme=dark] #shKart .ek.gr{color:#ffb4ab}";
  document.head.appendChild(css);
  var soru = document.createElement("div"); soru.id = "shSoru"; soru.hidden = true; soru.innerHTML = "<div></div>"; document.body.appendChild(soru);
  soru.addEventListener("click", function (e) { if (e.target === soru) kapa(); });
  function ac(html) { soru.firstElementChild.innerHTML = html; soru.hidden = false; [].forEach.call(soru.querySelectorAll("[data-x]"), function (b) { b.onclick = kapa; }); }
  function kapa() { soru.hidden = true; }

  /* ---------- hatim düzenleyicisine kısa özet ----------
     Yalnız isimle girilmişse ve kişi izin verdiyse gider: kaçıncı hatim, okunan son sayfa, başlama, son okuma ve tahminî bitiş günü. Plan ayrıntısı gitmez.
     İzin kaldırılınca ya da hatim silinince sunucudaki kayıt da silinir. hp_sahsi_gon: { k: isim, h: son gönderilen, z: ne zaman } */
  var GON = "hp_sahsi_gon", gonZ = 0, AYLIK = 30 * 864e5;
  var sahibi = function () { return window.HPYedek && HPYedek.sahibi ? HPYedek.sahibi() : null; };
  function gonder() {
    var b = sahibi(), S = oku(), G = null; if (!b || navigator.onLine === false) return;
    try { G = JSON.parse(LSg(GON) || "null"); } catch (e) {}
    var benim = G && G.k === b.k;
    if (!S || S.gor !== 1) {
      if (benim) HPYedek.post({ op: "sahsiSil", ad: b.ad, a: b.a, d: b.d }).then(function (j) { if (j.ok) LSs(GON, null); }).catch(function () {});
      return;
    }
    var v = { no: S.no || 1, pos: S.pos || 0, hb: S.hb || S.bas, son: S.okG || 0, bit: S.tamam || bitis(S), tm: S.tamam ? 1 : 0 }, h = JSON.stringify(v);
    if (benim && G.h === h && Date.now() - G.z < AYLIK) return;   /* değişmese de ayda bir yenilenir: sunucu uzun süre haber gelmeyeni siler */
    HPYedek.post({ op: "sahsiYaz", ad: b.ad, a: b.a, d: b.d, v: v }).then(function (j) { if (j.ok) LSs(GON, JSON.stringify({ k: b.k, h: h, z: Date.now() })); }).catch(function () {});
  }
  function gonderSonra() { clearTimeout(gonZ); gonZ = setTimeout(gonder, 1500); }
  /* önceden kurulmuş hatimde karta ilk dokunuşta bir kez sorulur; cevap verilmeden hiçbir şey gitmez */
  function gorSor(S, devam) {
    ac("<h3>" + esc(AD()) + '</h3><p>Hatim düzenleyicisi şahsî hatim okuduğunuzu, kaldığınız sayfayı, başlama, son okuma ve bitiş gününüzü görebilsin mi? Diğer okuyuculara gösterilmez; Ayarlar\'dan değiştirebilirsiniz.</p><div class="d">' + dg("data-g1", "Görebilir", "ana") + dg("data-g0", "Görmesin") + "</div>");
    [1, 0].forEach(function (n) { soru.querySelector("[data-g" + n + "]").onclick = function () { S.gor = n; sakla(S); kapa(); gonderSonra(); devam(); }; });
  }

  /* ---------- kurulum / ayar penceresi ---------- */
  function kur(bitince) {
    var E = oku(), yeni = !E || E.tamam;
    var S = E && !E.tamam ? JSON.parse(JSON.stringify(E)) : { mod: "sure", n: 30, br: "gun", ol: "sayfa", gun: [1, 1, 1, 1, 1, 1, 1], pos: 0, no: E ? (E.no || 1) + 1 : 1, gecmis: E ? E.gecmis || [] : [] };
    if (E && !E.tamam) { S.n = S.n || 30; }
    var miktarN = S.mod === "miktar" ? S.n : 5, sureN = S.mod === "sure" ? S.n : 30, sureBr = S.mod === "sure" ? S.br : "gun", mBr = S.mod === "miktar" ? S.br : "gun";
    var basS = (S.pos || 0) + 1;
    var sec = function (ad, L, v) { return '<select data-s="' + ad + '">' + L.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>"; };
    var ciz = function () {
      /* başlığın yanındaki ⓘ: dokununca örnek planlar açılır / kapanır */
      var h = '<h3 style="display:flex;align-items:center;gap:8px">' + (window.HPSimge ? HPSimge("📘") : "📘") + ' ' + esc(AD()) + (yeni ? "" : " · Ayarlar") + '<button type="button" data-bil aria-label="Örnek plan" style="flex:none;width:28px;height:28px;border-radius:50%;border:1.5px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:800 .95rem/1 system-ui,sans-serif;cursor:pointer">i</button></h3>' +
        '<div data-bk hidden style="margin:0 0 10px;padding:10px 12px;border-radius:12px;background:rgba(184,137,45,.14);font-size:.92rem">' +
        '<b>Süreye göre:</b> Bitiş süresine “30 günde” yazarsanız hatim 30 günde biter; her gün okuyacağınız sayfalar (yaklaşık 20 sayfa) kendiliğinden hesaplanır.<br><br>' +
        '<b>Miktara göre:</b> “Haftada 1 cüz” seçerseniz her hafta bir cüz okursunuz; hatim yaklaşık 30 haftada biter.</div>' +
        '<div class="sr"><span>Başlangıç sayfası</span><input data-i="bas" type="number" inputmode="numeric" min="1" max="604" value="' + basS + '"><small data-c style="width:54px;color:var(--soft)"></small></div>' +
        '<div class="sek" role="group"><button type="button" data-m="sure" aria-pressed="' + (S.mod === "sure") + '">Süreye göre</button><button type="button" data-m="miktar" aria-pressed="' + (S.mod === "miktar") + '">Miktara göre</button></div>';
      if (S.mod === "sure") h += '<div class="sr"><span>Bitiş süresi</span>' + '<input data-i="n" type="number" inputmode="numeric" min="1" max="999" value="' + sureN + '">' + sec("br", [["gun", "günde"], ["hafta", "haftada"], ["ay", "ayda"]], sureBr) + "</div>";
      else h += '<div class="sr"><span>Ne kadar</span>' + sec("br", [["gun", "günde"], ["hafta", "haftada"], ["ay", "ayda"]], mBr) + '<input data-i="n" type="number" inputmode="numeric" min="1" max="604" value="' + miktarN + '">' + sec("ol", [["sayfa", "sayfa"], ["hizip", "hizip"], ["cuz", "cüz"]], S.ol) + "</div>";
      if (S.mod === "sure" || mBr === "gun") h += '<div class="sr" style="display:block"><span style="display:block;margin-bottom:6px">Okuma günleri</span><div class="gn">' +
        GUN.map(function (g, i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + !!S.gun[i] + '">' + g + "</button>"; }).join("") + "</div></div>";
      if (sahibi()) h += '<label class="sr"><span>Hatim düzenleyicisi görebilsin<small>İsminiz, kaldığınız sayfa, başlama, son okuma ve bitiş günü; diğer okuyucular görmez</small></span><input data-gor type="checkbox"' + (S.gor === 0 ? "" : " checked") + "></label>";
      h += '<p class="oz" data-oz></p><p class="hata" data-h></p><div class="d"><button type="button" class="ana" data-ok>' + (yeni ? "Oluştur" : "Kaydet") + "</button>" +
        '<button type="button" data-x>Vazgeç</button>' + (yeni ? "" : '<button type="button" class="sil" data-sil>Hatmi sil</button>') + "</div>";
      ac(h);
      var q = function (s) { return soru.querySelector(s); };
      [].forEach.call(soru.querySelectorAll("[data-m]"), function (b) { b.onclick = function () { oku2(); S.mod = b.getAttribute("data-m"); ciz(); }; });
      [].forEach.call(soru.querySelectorAll("[data-g]"), function (b) { b.onclick = function () { var i = +b.getAttribute("data-g"); S.gun[i] = S.gun[i] ? 0 : 1; b.setAttribute("aria-pressed", String(!!S.gun[i])); ozet(); }; });
      [].forEach.call(soru.querySelectorAll("input,select"), function (x) { x.addEventListener("input", function () { oku2(); if (x.getAttribute("data-s") === "br" && S.mod === "miktar") { ciz(); return; } ozet(); }); });
      q("[data-bil]").onclick = function () { var k = q("[data-bk]"); k.hidden = !k.hidden; };
      q("[data-ok]").onclick = kaydet;
      var sl = q("[data-sil]"); if (sl) sl.onclick = silSor;
      ozet();
    };
    /* kutulardaki değerler S'ye */
    var oku2 = function () {
      var b = soru.querySelector('[data-i="bas"]'), n = soru.querySelector('[data-i="n"]'), br = soru.querySelector('[data-s="br"]'), ol = soru.querySelector('[data-s="ol"]');
      if (b) basS = Math.floor(+b.value) || 0;
      if (n) { if (S.mod === "sure") sureN = Math.floor(+n.value) || 0; else miktarN = Math.floor(+n.value) || 0; }
      if (br) { if (S.mod === "sure") sureBr = br.value; else mBr = br.value; }
      if (ol) S.ol = ol.value;
      var gr = soru.querySelector("[data-gor]"); if (gr) S.gor = gr.checked ? 1 : 0;
    };
    /* kutulardan geçerli bir plan */
    var plan = function () {
      if (!(basS >= 1 && basS <= SON_SAYFA)) return "Başlangıç sayfası 1 ile 604 arasında olmalı.";
      var P = JSON.parse(JSON.stringify(S));
      P.mod = S.mod; P.pos = basS - 1; P.bas = bugun(); P.p0 = basS; P.tm = 1; if (basS !== (S.pos || 0) + 1) delete P.atla;
      if (S.mod === "sure") { if (!(sureN >= 1)) return "Süreyi yazın."; P.n = sureN; P.br = sureBr; P.son = sureSon(P.bas, sureN, sureBr); }
      else { if (!(miktarN >= 1)) return "Miktarı yazın."; P.n = miktarN; P.br = mBr; delete P.son; }
      if (gunluk(P) && !P.gun.some(Boolean)) return "En az bir okuma günü seçin.";
      if (S.mod === "sure" && !gunSay(P, P.bas, P.son)) return "Bu sürede seçili okuma günü yok.";
      return P;
    };
    var ozet = function () {
      var c = soru.querySelector("[data-c]"); if (c) c.textContent = basS >= 1 && basS <= SON_SAYFA ? cuzOf(basS) + ". cüz" : "";
      var P = plan(), o = soru.querySelector("[data-oz]"), h = soru.querySelector("[data-h]");
      if (typeof P === "string") { o.hidden = true; h.textContent = P; return; }
      h.textContent = ""; o.hidden = false;
      var kalan = SON_SAYFA - P.p0 + 1;
      if (P.mod === "sure") { var g = gunSay(P, P.bas, P.son), ort = kalan / g; o.textContent = "Okuma günü başına " + (ort >= 10 ? Math.round(ort) : String(Math.round(ort * 10) / 10).replace(".", ",")) + " sayfa · bitiş " + tarih(P.son); }
      else o.textContent = "Tahmini bitiş: " + tarih(bitis(P)) + " · " + kalan + " sayfa";
    };
    var kaydet = function () {
      oku2(); var P = plan(); if (typeof P === "string") { soru.querySelector("[data-h]").textContent = P; return; }
      if (yeni) { P.hb = bugun(); delete P.tamam; }
      sakla(P); kapa(); kartYenile();
      if (bitince) bitince();
    };
    var silSor = function () {
      ac("<h3>Hatmi sil</h3><p>" + esc(AD()) + " ve bu telefondaki ilerlemesi silinir. Emin misiniz?</p>" +
        '<div class="d"><button type="button" class="sil" data-ev>Evet, sil</button><button type="button" data-x>Vazgeç</button></div>');
      soru.querySelector("[data-ev]").onclick = function () { sakla(null); kapa(); kartYenile(); };
    };
    ciz();
  }

  /* ---------- okuma sayfasını aç: [a, b] sayfaları (cüz sınırını aşarsa parçalar birleşir) ---------- */
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return location.href.replace(/(panolar\/).*$/, "$1"); } })();
  var VERI = {};
  var cuzVeri = function (c) { return VERI[c] ? Promise.resolve(VERI[c]) : fetch(TABAN + "kuran-oku/veri/" + (c < 10 ? "0" : "") + c + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { VERI[c] = j; return j; }); };
  function okumaAc(a, b, at, bas) {   /* bas: kaldığı yerden değil baştan */
    var cs = []; for (var c = cuzOf(a); c <= cuzOf(b); c++) cs.push(c);
    Promise.all(cs.map(cuzVeri)).then(function (V) {
      var P = [];
      cs.forEach(function (c, i) {
        var R = V[i].filter(function (r) { return r[2] >= a && r[2] <= b; }); if (!R.length) return;
        var x = R[0][0] + "." + R[0][1], y = R[R.length - 1][0] + "." + R[R.length - 1][1];
        P.push(c + "_" + x + "_" + x + "_" + y + (P.length ? "_d" : ""));
      });
      if (!P.length) throw 0;
      location.href = TABAN + "kuran-oku/?p=" + P.join(",") + "&sh=1&se=" + b + (at ? "&at=" + a : "") + (bas ? "&bas=1" : "") + "&hb=" + encodeURIComponent(AD()) + "&geri=" + encodeURIComponent(location.href.split("#")[0]);
    }).catch(function () {
      ac('<p class="hata">Sayfalar açılamadı. İnternetinizi kontrol edip tekrar deneyin.</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>');
    });
  }
  var aralik = function (r) { return r[0] === r[1] ? "s. " + r[0] : "s. " + r[0] + "–" + r[1]; };

  /* ---------- karta dokununca ----------
     önceki günlerden okunmamış yer varsa (günde bir kez, şeritten gelince her zaman) pencere; bugünkü okunmuşsa sıradaki teklif edilir */
  function kartTik(hep) {
    var S = oku(); if (!S) return;
    if (S.gor == null && sahibi()) return gorSor(S, function () { kartTik(hep); });
    var d = durum(S), L = gecmis(S);
    if (d.bitti) return bittiSor(S);
    if (L.length && (hep === true || S.kg !== bugun())) return gecmisSor(S, d, L);
    if (d.bugunTamam) return okunduSor(S, d);
    okumaAc(d.sira[0], d.sira[1]);
  }
  var dg = function (ad, yazi, cls) { return '<button type="button" ' + ad + (cls ? ' class="' + cls + '"' : "") + ">" + yazi + "</button>"; };
  var okYazi = function (d) { return d.bugunTamam && d.bugunOkuma ? '<p class="okt">✓ Bugünkü yerinizi okudunuz</p>' : ""; };
  /* bugünkü yer okunmuşsa: "Tekrar oku" onu baştan açar (işaret kalır), köşedeki ✕ kapatır */
  var KAPAT = '<button type="button" class="okx" data-x aria-label="Kapat">✕</button>';
  var tekrarAc = function (S) { var kb = donem(S, bugun()); okumaAc(hedef(S, kb - 1) + 1, hedef(S, kb), 0, 1); };
  var satir = function (x, i, sec) { return (sec ? '<label><input type="checkbox" value="' + i + '">' : "<div>") + "<b>" + aralik([x.a, x.b]) + "</b><small>" + HPGun.yaz(x.s, x.e) + "</small>" + (sec ? "</label>" : "</div>"); };
  var bugunAc = function () { var S = oku(), d = durum(S); if (!d.bugunTamam && d.sira) okumaAc(d.sira[0], d.sira[1]); };
  var gecmisAc = function (x) { okumaAc(x.a, x.b, x.at); };
  function gecmisSor(S, d, L) {
    ac(okYazi(d) + "<h3>🕊 Okunmamış " + (L.length > 1 ? "yerleriniz" : "yeriniz") + ' var</h3><div class="okl">' + L.map(function (x) { return satir(x); }).join("") + "</div>" +
      '<div class="d">' + dg("data-o", "📖 Şimdi okuyayım", "ana") + dg("data-ok", "✓ Okudum, işaretle") + (okYazi(d) ? dg("data-tk", "Tekrar oku") : d.bugunTamam ? "" : dg("data-dv", "Bugünden devam et")) + "</div>" + (d.bugunTamam ? KAPAT.replace("data-x", "data-dv") : "") + dg("data-pl", "Okuma planını değiştir", "ince"));
    var q = function (s) { return soru.querySelector(s); };
    q("[data-o]").onclick = function () { kapa(); gecmisAc(L[0]); };
    q("[data-ok]").onclick = function () { if (L.length > 1) return gecmisSec(S, d, L); kapa(); gecmisYaz(S, function () { return true; }); bugunAc(); };
    q("[data-dv]").onclick = function () { kapa(); gecmisYaz(S, function () { return false; }); bugunAc(); };
    if (q("[data-tk]")) q("[data-tk]").onclick = function () { kapa(); gecmisYaz(S, function () { return false; }); tekrarAc(S); };
    q("[data-pl]").onclick = function () { planSor(S, d); };
  }
  /* birden çok gün: hangilerini okuduğu seçilir */
  function gecmisSec(S, d, L) {
    ac('<h3>Hangilerini okudunuz?</h3><div class="okl">' + L.map(function (x, i) { return satir(x, i, 1); }).join("") + "</div>" +
      '<div class="d">' + dg("data-is", "✓ İşaretle", "ana") + dg("data-hp", "Hepsini seç") + dg("data-gr", "Geri") + "</div>");
    var q = function (s) { return soru.querySelector(s); }, K = [].slice.call(soru.querySelectorAll("input"));
    var bak = function () { q("[data-is]").disabled = !K.some(function (x) { return x.checked; }); }; bak();
    K.forEach(function (x) { x.onchange = bak; });
    q("[data-hp]").onclick = function () { K.forEach(function (x) { x.checked = true; }); bak(); };
    q("[data-gr]").onclick = function () { gecmisSor(S, d, L); };
    q("[data-is]").onclick = function () {
      var B = L.filter(function (x, i) { return K[i].checked; }).map(function (x) { return x.a; });
      kapa(); gecmisYaz(S, function (x) { return B.indexOf(x.a) >= 0; }); bugunAc();
    };
  }
  /* bugünkü yer okunmuş (ya da bugün okuma günü değil): önceden okunan günler ve sıradaki yer */
  function okunduSor(S, d) {
    var kb = donem(S, bugun()), k = kb + 1, L = [], yer = function (k) { return { ad: aralik([Math.max(S.pos, hedef(S, k - 1)) + 1, hedef(S, k)]), s: donemBasi(S, k), e: donemSonu(S, k) }; };
    for (; hedef(S, k) <= S.pos && S.pos < SON_SAYFA; k++) L.push({ ad: aralik([hedef(S, k - 1) + 1, hedef(S, k)]), s: donemBasi(S, k), e: donemSonu(S, k) });
    var I = HPGun.ileri(L, d.sira ? yer(k) : null);
    ac((okYazi(d) || '<p class="okt">Bugün okuma gününüz değil</p>') + (I.once ? '<p class="okt iki">✓ ' + esc(I.once) + "</p>" : "") + (I.sira ? '<p class="oks">' + esc(I.sira) + "</p>" : "") +
      '<div class="d">' + (d.sira ? dg("data-o", "📖 Sıradakini oku", "ana") : "") + (okYazi(d) ? dg("data-tk", "Tekrar oku") : "") + "</div>" + KAPAT);
    if (okYazi(d)) soru.querySelector("[data-tk]").onclick = function () { kapa(); tekrarAc(S); };
    if (d.sira) soru.querySelector("[data-o]").onclick = function () { kapa(); okumaAc(d.sira[0], d.sira[1]); };
  }
  /* geride kalınınca plan: kalan günlere yay / bitişi ertele / ayarlar */
  function planSor(S, d) {
    ac('<h3 style="display:flex;align-items:center;gap:8px">' + (window.HPSimge ? HPSimge("📘") : "📘") + " " + esc(AD()) + "</h3>" +
      '<div class="d">' + (d.geride && S.mod === "sure" && S.son >= bugun() ? dg("data-y", "Kalan günlere yay") : "") + (d.geride ? dg("data-e", "Bitişi ertele") : "") + dg("data-a", "⚙ Ayarlar") + dg("data-x", "Kapat") + "</div>");
    var y = soru.querySelector("[data-y]"), er = soru.querySelector("[data-e]");
    if (y) y.onclick = function () { yenidenKur(S); sakla(S); kapa(); kartYenile(); };   /* bitiş aynı kalır, sayfalar kalan günlere dağılır */
    if (er) er.onclick = function () {
      /* okuma hızı aynı kalır, bitiş geride kalınan kadar ileri gider */
      if (S.mod === "sure") { var eski = gunSay(S, S.bas, S.son), hiz = (SON_SAYFA - S.p0 + 1) / eski, gerek = Math.max(1, Math.ceil((SON_SAYFA - S.pos) / hiz)); yenidenKur(S); var n = 0, g = S.bas; for (; g < S.bas + 20000; g++) if (okGunu(S, g) && ++n >= gerek) break; S.son = g; }
      else yenidenKur(S);
      sakla(S); kapa(); kartYenile();
    };
    soru.querySelector("[data-a]").onclick = function () { kur(); };
  }
  function bittiSor(S) {
    if (!S.tamam) { S.tamam = bugun(); S.gecmis = (S.gecmis || []).concat([{ no: S.no || 1, b: S.hb || S.bas, s: S.tamam }]).slice(-50); sakla(S); }
    var G = S.gecmis || [];
    ac("<h3>🌹 Allah kabul etsin</h3><p>" + (S.no || 1) + ". şahsî hatminiz tamamlandı (" + tarih(S.hb || S.bas) + " – " + tarih(S.tamam) + ").</p>" +
      (G.length > 1 ? '<p style="color:var(--soft);font-size:.9rem">Önceki hatimleriniz: ' + G.slice(0, -1).reverse().slice(0, 5).map(function (x) { return x.no + ". (" + tarih(x.s) + ")"; }).join(" · ") + "</p>" : "") +
      '<div class="d"><button type="button" class="ana" data-r>Aynı ayarla yeniden başla</button><button type="button" data-a>⚙ Ayarları değiştir</button><button type="button" data-x>Kapat</button></div>');
    soru.querySelector("[data-r]").onclick = function () {
      S.no = (S.no || 1) + 1; S.pos = 0; S.hb = bugun(); delete S.tamam; delete S.atla; yenidenKur(S);
      if (S.mod === "sure") S.son = sureSon(S.bas, S.n, S.br);
      sakla(S); kapa(); kartYenile();
    };
    soru.querySelector("[data-a]").onclick = function () { kur(); };
  }

  /* ---------- ana ekrandaki kart ---------- */
  function kart() {
    var S = oku(); if (!S) return null;
    var d = durum(S), sag, ek = "";
    if (d.bitti) sag = '🌹 ' + (S.no || 1) + ". hatim tamam";
    else if (d.bugunTamam) sag = (d.bugunOkuma ? "" : "Bugün ara ") + hpTik(d.ileri);
    else sag = esc(aralik(d.sira));
    var gr = gecmis(S).length;
    if (!d.bitti && gr) ek = '<span class="ek gr">' + gr + " " + donemAd(S) + " geride</span>";
    var b = document.createElement("button"); b.type = "button"; b.className = "yer hs"; b.id = "shKart";
    b.innerHTML = '<span class="ik">📗</span><span class="ad"><b>' + esc(AD()) + "</b>" + ek + '</span><span class="sag">' + sag + '</span><span class="ok">›</span>';
    b.onclick = function () { kartTik(); };
    return b;
  }
  var yerlesiyor = false;
  function yerlestir() {
    var ana = document.getElementById("liste"); if (!ana || yerlesiyor) return;
    var eski = document.getElementById("shKart"), ekr = ana.getAttribute("data-ekran");
    if (ekr === "giris" || (ana.querySelector(".bos") && /açılıyor/.test(ana.textContent)) || (window.HPMetin && HPMetin.KISITLI)) { if (eski) eski.remove(); return; }
    if (eski) return;
    var k = kart(); if (!k) return;
    yerlesiyor = true;
    /* hatim yerlerinin altına; ortak okumalar, "Hatim al" ve "Allah kabul etsin" bunun altında kalır */
    var hedefE = ana.querySelector("#anaBlok") || ana.querySelector(".hatimAlt") || ana.querySelector(".secim.kayitli") || ana.querySelector(".son");
    if (hedefE && hedefE.parentNode === ana) ana.insertBefore(k, hedefE); else ana.appendChild(k);
    yerlesiyor = false;
  }
  function kartYenile() { var e = document.getElementById("shKart"), u = document.getElementById("kUyari"); if (u && (e || oku())) u.remove(); if (e) e.remove(); yerlestir(); gonderSonra(); if (window.HPBild && HPBild.durumYaz) try { HPBild.durumYaz(); } catch (x) {} }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(yerlestir, 0); }).observe(ana, { childList: true });
    setTimeout(yerlestir, 0); setTimeout(gonder, 5000);
    /* okuma sayfasındaki "Sonraki sayfaları oku": sıradaki yer hemen açılır (önceden okunan sayfalar ilerleme olarak sayılır) */
    if (location.hash === "#shOncekiler") {   /* "Sıradaki okunmamış yeri oku" */
      try { history.replaceState(history.state, "", location.href.split("#")[0]); } catch (e) {}
      var S1 = oku(), L1 = S1 ? gecmis(S1) : []; if (L1.length) gecmisAc(L1[0]);
    }
    if (location.hash === "#shSonraki") {
      try { history.replaceState(history.state, "", location.href.split("#")[0]); } catch (e) {}
      var S0 = oku(); if (S0) { var d0 = durum(S0); if (!d0.bitti && d0.sira) okumaAc(d0.sira[0], d0.sira[1]); }
    }
    /* okumadan geri dönülünce (sayfa hafızadan açılır) kart güncellenir */
    addEventListener("pageshow", function (e) { if (e.persisted) kartYenile(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) kartYenile(); });
  })();

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href="#shKalan"]'); if (a) { e.preventDefault(); kartTik(true); }
  }, true);

  window.HPSahsi = {
    var: function () { return !!oku(); },
    kur: kur,
    /* ana ekrandaki daire (okudum.js): kartta yazan sıradaki yer. geri: işaret bugün buradan konduysa önceki hâl; hatim o gün başka yolla ilerlediyse geri alma çıkmaz */
    okudum: function () {
      var S = oku(); if (!S || S.tamam) return null;
      var d = durum(S), r = d.sira, G = S.geri && S.geri.g === bugun() && S.geri.y === S.pos ? S.geri : null;
      if (!d.bugunTamam && r) return { ok: false, ad: aralik(r).replace("s. ", "Sayfa "), soru: "Bu yeri", yaz: function () {
        var x = oku(); x.geri = { g: bugun(), p: x.pos || 0, y: r[1], o: x.okG || 0 }; x.pos = Math.max(x.pos || 0, r[1]); x.okG = bugun(); sakla(x); kartYenile();
      } };
      if (!d.bugunTamam || (!d.bugunOkuma && !G) || (d.bitti && !G)) return null;
      return { ok: true, iki: d.ileri, ad: G ? aralik([G.p + 1, G.y]).replace("s. ", "Sayfa ") : "Bugünkü yeriniz", yaz: G && function () {
        var x = oku(); x.pos = G.p; if (G.o) x.okG = G.o; else delete x.okG; delete x.geri; sakla(x); kartYenile();
      } };
    },
    /* önceki günlerden okunmamış yerler (gunluk.js → HPKalan, şerit ve "Bugün" kartı); dokununca karttaki seçenekler açılır */
    kalan: function () {
      var S = oku(); if (!S || S.tamam) return [];
      return gecmis(S).slice(-7).map(function (x) { return { u: "#shKalan", ad: aralik([x.a, x.b]), h: AD(), s: x.s, t: HPGun.yaz(x.s, x.e) }; });
    },
    /* okuma hatırlatması için bugünkü yer (bildirim.js durum → ayir; uygulama kapalıyken sw.js). e: okunanın yettiği son gün.
       U: haftalık/aylıkta dönemler (son güne kadar "okunmadı" denmez, kalan gün ve sayfa yazılır);
       günlükte okuma günü olmayan günler (b < s: o günlerde hatırlatılmaz). */
    bildirimY: function () {
      var S = oku(); if (!S || S.tamam) return null;
      var g = bugun(), kb = donem(S, g), pos = S.pos || 0, k = kb, U = [], i; if (pos >= SON_SAYFA) return null;
      var y = { ok: pos >= hedef(S, kb) ? 1 : 0, e: 0 };
      if (y.ok) { while (hedef(S, k + 1) <= pos) k++; y.e = donemBasi(S, k + 1) - 1; }
      if (gunluk(S)) { for (i = g; i < g + 14; i++) if (!okGunu(S, i)) U.push({ s: i, e: i, b: i - 1, ad: "Şahsî hatim" }); }
      else {
        for (i = kb; i < kb + 4; i++) { var s = donemBasi(S, i), e = donemSonu(S, i); U.push({ s: s, e: e, b: e, ad: "Şahsî hatim" }); }
        y.ks = U[0].s; y.kl = Math.max(0, hedef(S, kb) - pos);
      }
      if (U.length) y.U = U;
      return y;
    }
  };
})();
