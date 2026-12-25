/* Hatim Panoları – okuma uygulaması: Şahsî Kur'an Hatmi
 * Kişinin yalnız kendisi için takip ettiği hatim. Panoya gitmez; bütün bilgisi bu telefonda (hp_sahsi) durur.
 * "Hatim al" sayfasından oluşturulur; oluşturulunca ana ekranda kartı görünür (kayıtlı ve kayıtsız girişte).
 * İki okuma şekli:
 *   – Süreye göre: "30 günde", "2 ayda"… → uygulama her okuma gününe düşen sayfaları kendisi hesaplar.
 *   – Miktara göre: "günde 5 sayfa", "haftada 1 cüz", "ayda 2 hizip"… → bitiş tarihi kendiliğinden çıkar.
 * Günlük okumada okuma günleri seçilir (ör. Cumartesi okumam).
 * Karta dokununca sıradaki sayfalar okuma sayfasında açılır (?p=…&sh=1&se=son sayfa); sondaki "✓ Okudum" ilerlemeyi yazar.
 * Geride kalınca kartta "N gün geride" görünür; dokununca "Kalan günlere yay" / "Bitişi ertele" sorulur.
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
           pos: okunan son sayfa, hb: hatmin başladığı gün, no: kaçıncı hatim, tamam: bittiği gün, gecmis: [{no, b, s}] } */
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
    return { bitti: pos >= SON_SAYFA, bugunTamam: pos >= hedef(S, kb), ileri: hedef(S, kb + 1) > hedef(S, kb) && pos >= hedef(S, kb + 1), bugunOkuma: okGunu(S, g), geride: geride, sira: siradaki(S) };
  }
  /* süreye göre: bitiş günü */
  var sureSon = function (bas, n, br) { return br === "gun" ? bas + n - 1 : br === "hafta" ? bas + 7 * n - 1 : ayEkle(bas, n) - 1; };
  /* plan bugünden, okunan yerden yeniden başlar (ayar değişince, geride kalınca) */
  var yenidenKur = function (S) { S.bas = bugun(); S.p0 = (S.pos || 0) + 1; };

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
    "#shKart .ek.gr{color:#a3341f}[data-theme=dark] #shKart .ek.gr{color:#ffb4ab}";
  document.head.appendChild(css);
  var soru = document.createElement("div"); soru.id = "shSoru"; soru.hidden = true; soru.innerHTML = "<div></div>"; document.body.appendChild(soru);
  soru.addEventListener("click", function (e) { if (e.target === soru) kapa(); });
  function ac(html) { soru.firstElementChild.innerHTML = html; soru.hidden = false; [].forEach.call(soru.querySelectorAll("[data-x]"), function (b) { b.onclick = kapa; }); }
  function kapa() { soru.hidden = true; }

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
    };
    /* kutulardan geçerli bir plan */
    var plan = function () {
      if (!(basS >= 1 && basS <= SON_SAYFA)) return "Başlangıç sayfası 1 ile 604 arasında olmalı.";
      var P = JSON.parse(JSON.stringify(S));
      P.mod = S.mod; P.pos = basS - 1; P.bas = bugun(); P.p0 = basS;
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
  function okumaAc(a, b) {
    var cs = []; for (var c = cuzOf(a); c <= cuzOf(b); c++) cs.push(c);
    Promise.all(cs.map(cuzVeri)).then(function (V) {
      var P = [];
      cs.forEach(function (c, i) {
        var R = V[i].filter(function (r) { return r[2] >= a && r[2] <= b; }); if (!R.length) return;
        var x = R[0][0] + "." + R[0][1], y = R[R.length - 1][0] + "." + R[R.length - 1][1];
        P.push(c + "_" + x + "_" + x + "_" + y + (P.length ? "_d" : ""));
      });
      if (!P.length) throw 0;
      location.href = TABAN + "kuran-oku/?p=" + P.join(",") + "&sh=1&se=" + b + "&hb=" + encodeURIComponent(AD()) + "&geri=" + encodeURIComponent(location.href.split("#")[0]);
    }).catch(function () {
      ac('<p class="hata">Sayfalar açılamadı. İnternetinizi kontrol edip tekrar deneyin.</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>');
    });
  }
  var aralik = function (r) { return r[0] === r[1] ? "s. " + r[0] : "s. " + r[0] + "–" + r[1]; };

  /* ---------- karta dokununca ---------- */
  function kartTik() {
    var S = oku(); if (!S) return;
    var d = durum(S);
    if (d.bitti) return bittiSor(S);
    if (d.geride) {
      var don = donemAd(S);
      ac('<h3 style="display:flex;align-items:center;gap:8px">' + (window.HPSimge ? HPSimge("📘") : "📘") + " " + esc(AD()) + "</h3><p>" + d.geride + " " + don + " geridesiniz. Sıradaki yeriniz: <b>" + aralik(d.sira) + "</b></p>" +
        '<div class="d"><button type="button" class="ana" data-o>📖 Okumaya devam</button>' +
        (S.mod === "sure" && S.son >= bugun() ? '<button type="button" data-y>Kalan günlere yay</button>' : "") +
        '<button type="button" data-e>Bitişi ertele</button><button type="button" data-a>⚙ Ayarlar</button><button type="button" data-x>Kapat</button></div>');
      soru.querySelector("[data-o]").onclick = function () { kapa(); okumaAc(d.sira[0], d.sira[1]); };
      var y = soru.querySelector("[data-y]");
      if (y) y.onclick = function () { yenidenKur(S); sakla(S); kapa(); kartYenile(); };   /* bitiş aynı kalır, sayfalar kalan günlere dağılır */
      soru.querySelector("[data-e]").onclick = function () {
        /* okuma hızı aynı kalır, bitiş geride kalınan kadar ileri gider */
        if (S.mod === "sure") { var eski = gunSay(S, S.bas, S.son), hiz = (SON_SAYFA - S.p0 + 1) / eski, gerek = Math.max(1, Math.ceil((SON_SAYFA - S.pos) / hiz)); yenidenKur(S); var n = 0, g = S.bas; for (; g < S.bas + 20000; g++) if (okGunu(S, g) && ++n >= gerek) break; S.son = g; }
        else yenidenKur(S);
        sakla(S); kapa(); kartYenile();
      };
      soru.querySelector("[data-a]").onclick = function () { kur(); };
      return;
    }
    okumaAc(d.sira[0], d.sira[1]);
  }
  function bittiSor(S) {
    if (!S.tamam) { S.tamam = bugun(); S.gecmis = (S.gecmis || []).concat([{ no: S.no || 1, b: S.hb || S.bas, s: S.tamam }]).slice(-50); sakla(S); }
    var G = S.gecmis || [];
    ac("<h3>🌹 Allah kabul etsin</h3><p>" + (S.no || 1) + ". şahsî hatminiz tamamlandı (" + tarih(S.hb || S.bas) + " – " + tarih(S.tamam) + ").</p>" +
      (G.length > 1 ? '<p style="color:var(--soft);font-size:.9rem">Önceki hatimleriniz: ' + G.slice(0, -1).reverse().slice(0, 5).map(function (x) { return x.no + ". (" + tarih(x.s) + ")"; }).join(" · ") + "</p>" : "") +
      '<div class="d"><button type="button" class="ana" data-r>Aynı ayarla yeniden başla</button><button type="button" data-a>⚙ Ayarları değiştir</button><button type="button" data-x>Kapat</button></div>');
    soru.querySelector("[data-r]").onclick = function () {
      S.no = (S.no || 1) + 1; S.pos = 0; S.hb = bugun(); delete S.tamam; yenidenKur(S);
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
    if (!d.bitti && d.geride) ek = '<span class="ek gr">' + d.geride + " " + donemAd(S) + " geride</span>";
    var b = document.createElement("button"); b.type = "button"; b.className = "yer hs"; b.id = "shKart";
    b.innerHTML = '<span class="ik">📗</span><span class="ad"><b>' + esc(AD()) + "</b>" + ek + '</span><span class="sag">' + sag + '</span><span class="ok">›</span>';
    b.onclick = kartTik;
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
  function kartYenile() { var e = document.getElementById("shKart"); if (e) e.remove(); yerlestir(); if (window.HPBild && HPBild.durumYaz) try { HPBild.durumYaz(); } catch (x) {} }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(yerlestir, 0); }).observe(ana, { childList: true });
    setTimeout(yerlestir, 0);
    /* okuma sayfasındaki "Sonraki sayfaları oku": sıradaki yer hemen açılır (önceden okunan sayfalar ilerleme olarak sayılır) */
    if (location.hash === "#shSonraki") {
      try { history.replaceState(history.state, "", location.href.split("#")[0]); } catch (e) {}
      var S0 = oku(); if (S0) { var d0 = durum(S0); if (!d0.bitti && d0.sira) okumaAc(d0.sira[0], d0.sira[1]); }
    }
    /* okumadan geri dönülünce (sayfa hafızadan açılır) kart güncellenir */
    addEventListener("pageshow", function (e) { if (e.persisted) kartYenile(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) kartYenile(); });
  })();

  window.HPSahsi = {
    var: function () { return !!oku(); },
    kur: kur,
    /* okuma hatırlatması için: bugünkü yeri okundu mu (bildirim.js) */
    bildirimY: function () { var S = oku(); if (!S || S.tamam) return null; var d = durum(S); if (d.bitti || !d.bugunOkuma) return null; return { ok: d.bugunTamam ? 1 : 0, e: d.bugunTamam ? bugun() : 0 }; }
  };
})();
