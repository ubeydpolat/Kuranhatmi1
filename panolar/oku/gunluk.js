/* Hatim Panoları – okuma uygulaması: günlük bildirim kartı.
   Günün ilk açılışında tek kart: Cuma / kandil / bayram tebriği (altında imza), önceki günlerden okunmamış yer,
   bugün okunacak yer, yeni başlayan ortak okuma. 8 sn sonra kendiliğinden kapanır; ✕ ya da dışarıya dokunmak kapatır.
   Her satır o gün bir kez görünür (ortak okuma: her yeni turda bir kez). Gösterilecek bir şey yoksa kart açılmaz.
   Yazılar ve aç/kapa yönetici "Okuma Uygulaması" panosundan (Günlük bildirim kartı, Diğer bölümler). */
(function () {
  "use strict";
  var M = window.HPMetin; if (!M || M.ONIZLEME) return;
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var T = function (k, d) { return M.T(k, d); };
  var BUGUN = (function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); })();
  var CUMA = new Date(BUGUN * 864e5).getUTCDay() === 5;
  var TEBRIK = { reg: "Regaip Kandiliniz", mir: "Miraç Kandiliniz", ber: "Berat Kandiliniz", mev: "Mevlid Kandiliniz", kad: "Kadir Geceniz",
    sev: "Ramazan Bayramınız", kur: "Kurban Bayramınız", ram: "Ramazan-ı Şerifiniz", muh: "Hicri Yılbaşınız", asu: "Aşure Gününüz" };

  /* bugün görülenler (her gün sıfırlanır) ve görülmüş ortak okuma turları */
  var gor = LSj("hp_gk_gor", {}); if (gor.g !== BUGUN) gor = { g: BUGUN, i: {} };
  var ortGor = LSj("hp_gk_ortak", {});
  Object.keys(ortGor).forEach(function (k) { if (!(ortGor[k] >= BUGUN - 90)) delete ortGor[k]; });

  var st = document.createElement("style");
  st.textContent =
    "#gKart{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,20,16,.45);animation:gkA .25s ease-out}" +
    "#gKart .k{position:relative;width:100%;max-width:380px;background:var(--kart,#fff);color:var(--ink,#1d2a24);border-radius:18px;padding:18px 18px 16px;box-shadow:0 10px 36px rgba(0,0,0,.3);overflow:hidden}" +
    "#gKart .x{position:absolute;top:8px;right:8px;width:34px;height:34px;border:0;border-radius:50%;background:transparent;color:var(--soft,#667);font-size:1.15rem;cursor:pointer}" +
    "#gKart .tb{text-align:center;padding:4px 28px 0}#gKart .tb p{margin:0 0 4px;font-size:1.15rem;font-weight:800;color:var(--yesil,#1f6b4f)}" +
    ":root[data-theme=dark] #gKart .tb p{color:var(--altin,#d4a94a)}" +
    "#gKart .im{text-align:center;font-style:italic;color:var(--soft,#667);font-size:.92rem;margin:4px 0 2px}" +
    "#gKart .sr{display:flex;align-items:center;gap:10px;width:100%;text-align:left;font:inherit;color:inherit;background:transparent;border:0;border-top:1px solid var(--cizgi,#e3ddd0);padding:11px 2px;cursor:pointer}" +
    "#gKart .tb+.sr,#gKart .im+.sr{margin-top:10px}#gKart .sr.ilk{border-top:0;padding-top:4px}" +
    "#gKart .sr span{flex:1;font-weight:650}#gKart .sr i{font-style:normal;color:var(--soft,#667);font-size:1.2rem}" +
    "#gKart .sure{position:absolute;left:0;bottom:0;height:3px;background:var(--altin,#b8892b);animation:gkS 8s linear forwards}" +
    "@keyframes gkA{from{opacity:0}to{opacity:1}}@keyframes gkS{from{width:100%}to{width:0}}";
  document.head.appendChild(st);

  /* ---------- kartın satırları ---------- */
  function tebrikler() {
    var L = [];
    if (window.HPBild && HPBild.diniGunler) try {
      HPBild.diniGunler(BUGUN, BUGUN).forEach(function (x) { if (TEBRIK[x.kod]) L.push({ id: "t:" + x.kod, y: T("gk_tebrik", { ad: TEBRIK[x.kod] }) }); });
    } catch (e) {}
    if (CUMA) L.push({ id: "t:cuma", y: T("gk_cuma") });
    return L;
  }
  /* okuma yerleri ekranındaki kartlar + okuma sayfasının bıraktığı özet (ko_tk_ozet) */
  function yerler() {
    var ana = document.getElementById("liste"), A = ana ? ana.querySelectorAll("a.yer.hs") : [];
    if (!A.length) return [];
    var K = LSj("hp_oku_yerler", []) || [], OZ = LSj("ko_tk_ozet", {}) || {}, kalan = [], bugun = [];
    [].forEach.call(A, function (a, i) {
      var o = OZ[K[i]], kuran = /(^|[?&])c=\d/.test(a.getAttribute("href") || "");
      var sag = a.querySelector(".sag"), yer = sag && sag.firstChild && sag.firstChild.nodeType === 3 ? sag.firstChild.nodeValue.trim() : "";
      var ad = (a.querySelector(".ad b") || {}).textContent || "";
      var kal = !o ? false : o.g === BUGUN ? o.n > 0 : kuran ? (!o.ok && o.e < BUGUN) : !(o.ok && o.e >= BUGUN - 1);
      if (kal) kalan.push(a);
      if (!(o && o.ok && o.e >= BUGUN)) bugun.push({ a: a, y: yer || ad });
    });
    var L = [];
    if (kalan.length) L.push({ id: "y:kalan", s: "⏳", y: T("gk_kalan"), git: kalan[0].href });
    if (bugun.length) L.push({ id: "y:bugun", s: "📖", y: T("gk_bugun", { yer: bugun.map(function (x) { return x.y; }).join(", ") }), git: bugun.length === 1 ? bugun[0].a.href : "" });
    return L;
  }
  function ortaklar(O) {
    return (O || []).filter(function (o) { return !o.tamamlandi && !o.ben && (!o.kisi || (o.hedef || 0) > (o.alinan || 0)); }).map(function (o) {
      return { id: "o:" + o.id + ":" + (o.tur_say || 0), s: "👥", y: T("gk_ortak", { hedef: (+o.hedef || 0).toLocaleString("tr"), ad: o.ad }), o: o };
    });
  }

  /* ---------- kart ---------- */
  var acik = false;
  function goster(S, deneme) {
    var tb = S.filter(function (x) { return !x.s; }), sr = S.filter(function (x) { return x.s; });
    var h = '<div class="k" role="dialog" aria-modal="true"><button type="button" class="x" aria-label="Kapat">✕</button>';
    if (tb.length) {
      h += '<div class="tb">' + tb.map(function (x) { return "<p>" + esc(x.y) + "</p>"; }).join("") + "</div>";
      if (M.goster("gunluk_imza")) h += '<p class="im">' + esc(T("gk_imza")) + "</p>";
    }
    sr.forEach(function (x, i) { h += '<button type="button" class="sr' + (!tb.length && !i ? " ilk" : "") + '" data-i="' + i + '"><b>' + x.s + "</b><span>" + esc(x.y) + "</span>" + (x.git || x.o ? "<i>›</i>" : "") + "</button>"; });
    h += '<div class="sure"></div></div>';
    var d = document.createElement("div"); d.id = "gKart"; d.innerHTML = h; document.body.appendChild(d); acik = true;
    var kapa = function () { clearTimeout(z); if (d.parentNode) d.remove(); acik = false; };
    var z = setTimeout(kapa, 8000);
    d.addEventListener("click", function (e) { if (e.target === d) kapa(); });
    d.querySelector(".x").onclick = kapa;
    [].forEach.call(d.querySelectorAll(".sr"), function (b) {
      b.onclick = function () { var x = sr[+b.getAttribute("data-i")]; kapa(); if (x.o && window.HPOrtak) HPOrtak.ac(x.o); else if (x.git) location.href = x.git; };
    });
    if (deneme) return;
    S.forEach(function (x) { if (x.o) ortGor[x.id] = BUGUN; else gor.i[x.id] = 1; });
    LSs("hp_gk_gor", JSON.stringify(gor)); LSs("hp_gk_ortak", JSON.stringify(ortGor));
  }
  var yeni = function (x) { return x.o ? !ortGor[x.id] : !gor.i[x.id]; };

  /* ekran hazır olunca (yükleme ekranı, izinler ya da başka pencere açık değilken) */
  var deneme = 0, bitti = false;
  function bak() {
    if (bitti || acik) return;
    var ana = document.getElementById("liste"), ekr = ana ? ana.getAttribute("data-ekran") || "" : "giris";
    var liste = ana && ana.querySelector("a.yer.hs"), kayitsiz = ekr === "kayitsiz";
    var mesgul = (window.HPKurAcik && HPKurAcik()) || document.querySelector(".hpAyar") || (function () { var s = document.getElementById("yaSoru"); return s && !s.hidden; })();
    if (!M.goster("gunluk_kart") || ekr === "giris" || (!liste && !kayitsiz)) { if (++deneme < 30) setTimeout(bak, 1000); return; }
    if (mesgul) { if (++deneme < 60) setTimeout(bak, 1000); return; }
    bitti = true;
    var yerel = tebrikler().concat(liste ? yerler() : []);
    var O = window.HPOrtak ? HPOrtak.hazir() : null;
    var bitir = function (O) { var S = yerel.concat(ortaklar(O)).filter(yeni); if (S.length && !acik) goster(S); };
    if (O || !window.HPOrtak || kayitsiz) return bitir(O);
    /* ortak okumalar sunucudan en çok 3 sn beklenir */
    var oldu = false, zz = setTimeout(function () { if (!oldu) { oldu = true; bitir(null); } }, 3000);
    HPOrtak.veri().then(function (L) { if (oldu) return; oldu = true; clearTimeout(zz); bitir(L); }, function () {});
  }
  setTimeout(bak, 1200);

  /* yönetici denemesi: o günün satırlarıyla (görülmüş olsa da), yoksa örnekle */
  window.HPGunluk = { dene: function () {
    var S = tebrikler().concat(yerler()).concat(ortaklar(window.HPOrtak && HPOrtak.hazir()));
    if (!S.filter(function (x) { return !x.s; }).length) S.unshift({ id: "t:ornek", y: T("gk_tebrik", { ad: TEBRIK.reg }) });
    if (!S.filter(function (x) { return x.s; }).length) S.push({ id: "y:ornek", s: "📖", y: T("gk_bugun", { yer: "12. cüz" }) });
    goster(S, true);
  } };
})();
