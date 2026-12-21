/* Hatim Panoları – okuma uygulaması: günlük bildirim kartı.
   Günün ilk açılışında sırayla gelen ayrı kartlar: Cuma / kandil / bayram tebriği (altında imza), önceki günlerden
   okunmamış yer, bugün okunacak yer, yeni başlayan ortak okuma. Kartlar deste gibi üst üste durur; her biri 6 sn sonra
   (ya da Kapat / yana kaydırma ile) kapanıp sıradakine geçer. Dışarıya dokunmak kartı kapatmaz.
   Her satır o gün bir kez görünür (ortak okuma: her yeni turda bir kez). Gösterilecek bir şey yoksa kart açılmaz.
   Yazılar ve aç/kapa yönetici "Okuma Uygulaması" panosundan (Günlük bildirim kartı, Diğer bölümler). */
(function () {
  "use strict";
  var M = window.HPMetin; if (!M || M.KISITLI) return;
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

  var SURE = 6000;
  var st = document.createElement("style");
  st.textContent =
    "#gKart{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(10,20,16,.45);animation:gkA .25s ease-out}" +
    "#gKart .d{position:relative;width:100%;max-width:360px}" +
    "#gKart .k,#gKart .g{background:var(--kart,#fff);color:var(--ink,#1d2a24);border-radius:18px;box-shadow:0 10px 36px rgba(0,0,0,.3)}" +
    "#gKart .g{position:absolute;left:0;right:0;top:0;bottom:0;transition:transform .35s,opacity .35s}" +
    "#gKart .g1{transform:translateY(14px) scale(.94);filter:brightness(.9)}#gKart .g2{transform:translateY(27px) scale(.88);filter:brightness(.8)}" +
    "#gKart .k{position:relative;min-height:150px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:26px 22px 20px;overflow:hidden;touch-action:pan-y;animation:gkG .35s ease-out}" +
    "#gKart .k.cik{transition:transform .3s ease-in,opacity .3s;transform:translateX(-115%) rotate(-6deg);opacity:0}" +
    "#gKart .k.cikS{transition:transform .3s ease-in,opacity .3s;transform:translateX(115%) rotate(6deg);opacity:0}" +
    "#gKart .s{font-size:2rem;line-height:1;margin-bottom:10px}" +
    "#gKart .y{margin:0;font-size:1.2rem;font-weight:750;line-height:1.45}" +
    "#gKart .tb{font-size:1.2rem;font-weight:800;color:var(--yesil,#1f6b4f)}:root[data-theme=dark] #gKart .tb{color:var(--altin,#d4a94a)}" +
    "#gKart .a{margin:8px 0 0;color:var(--ink,#1d2a24);opacity:.85;font-size:1.08rem;line-height:1.5;font-weight:500}#gKart .im{font-style:italic}#gKart .y+.a.ms{margin-top:8px}" +
    "#gKart .a.ms{color:inherit;opacity:1;font-size:1.12rem;line-height:1.5;white-space:pre-line;max-height:55vh;overflow:auto;overflow-wrap:anywhere;margin:0}" +
    "#gKart .a.ms a{display:inline-block;margin:6px 0 2px;padding:7px 16px;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:700;text-decoration:none;white-space:nowrap;border:2px solid #d9ad3f}" +
    ":root[data-theme=dark] #gKart .a.ms a{background:var(--altin,#d4a94a);color:#1d2a24}" +
    "#gKart .b{margin-top:14px;font:inherit;font-weight:700;border:2px solid #d9ad3f;border-radius:999px;padding:9px 22px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);cursor:pointer}" +
    ":root[data-theme=dark] #gKart .b{background:var(--altin,#d4a94a);color:#1d2a24}" +
    "#gKart .b+.b{margin-left:10px}#gKart .b+.b,#gKart .b.kp{background:transparent;color:inherit;box-shadow:inset 0 0 0 1.5px currentColor}" +
    "#gKart .sure{position:absolute;left:0;bottom:0;height:3px;background:var(--altin,#b8892b);animation:gkS " + SURE / 1000 + "s linear forwards}" +
    "@keyframes gkA{from{opacity:0}to{opacity:1}}@keyframes gkS{from{width:100%}to{width:0}}" +
    "@keyframes gkG{from{transform:translateY(12px) scale(.95);opacity:.6}to{transform:none;opacity:1}}";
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
    var K = LSj("hp_oku_yerler", []) || [], OZ = LSj("ko_tk_ozet", {}) || {}, kalan = [], bugun = [], uzun = [], son = [], Y = [];
    try { Y = HPBild.durum().Y; } catch (e) {}
    [].forEach.call(A, function (a, i) {
      var o = OZ[K[i]], kuran = /(^|[?&])c=\d/.test(a.getAttribute("href") || "");
      var sag = a.querySelector(".sag"), yer = sag && sag.firstChild && sag.firstChild.nodeType === 3 ? sag.firstChild.nodeValue.trim() : "";
      var ad = (a.querySelector(".ad b") || {}).textContent || "";
      var kal = !o ? false : o.g === BUGUN ? o.n > 0 : kuran ? (!o.ok && o.e < BUGUN) : !(o.ok && o.e >= BUGUN - 1);
      if (kal) kalan.push({ a: a, y: yer || ad });
      var A = Y[i] ? HPBild.ayir([Y[i]], BUGUN) : { bilgi: [], son: [] };
      if (A.bilgi.length) { uzun.push({ a: a, y: A.bilgi[0] }); return; }   /* haftalık/aylık yer: son güne kadar kalan gün ve sayfa */
      son = son.concat(A.son);
      if (!(o && o.ok && o.e >= BUGUN)) bugun.push({ a: a, y: yer || ad });
    });
    var L = [];
    if (kalan.length) L.push({ id: "y:kalan", s: "⏳", y: T("gk_kalan"), alt: kalan.map(function (x) { return x.y; }).join(", "), git: kalan[0].a.href, b: T("gk_oku") });
    if (bugun.length) L.push({ id: "y:bugun", s: "📖", y: T("gk_bugun", { yer: bugun.map(function (x) { return x.y; }).join(", ") }), alt: son.length ? son.join(", ") + " için bugün son gün" : "", git: bugun.length === 1 ? bugun[0].a.href : "", b: bugun.length === 1 ? T("gk_oku") : "" });
    if (uzun.length) L.push({ id: "y:uzun", s: "📖", y: uzun.map(function (x) { return x.y; }).join(", "), git: uzun.length === 1 ? uzun[0].a.href : "", b: uzun.length === 1 ? T("gk_oku") : "" });
    return L;
  }
  function ortaklar(O) {
    return (O || []).filter(function (o) { return !o.tamamlandi && !o.ben && (!o.kisi || (o.hedef || 0) > (o.alinan || 0)); }).map(function (o) {
      return { id: "o:" + o.id + ":" + (o.tur_say || 0), s: "👥", y: T("gk_ortak", { hedef: (+o.hedef || 0).toLocaleString("tr"), ad: o.ad }), o: o };
    });
  }

  /* ---------- Yenilikler: uygulamaya eklenen yeni özellikler (hata düzeltmeleri değil), her cihazda bir kez (eklendiği günden 30 gün boyunca) gösterilir ----------
     Yeni bir değişiklik eklenince listeye yeni kimlikle (id) bir satır eklenir. g: eklendiği gün (yıl, ay, gün).
     k: konu. Aynı konudaki düzenlemelerden yalnız en sondaki (listede en altta olan) gösterilir; o görülünce konunun hepsi görülmüş sayılır.
     Bu yüzden aynı konuya yeni satır eklenince yazısı o özelliğin son hâlini bütün olarak anlatmalı. */
  var YENILIK = [
    { id: "n:20261220-hizbk", k: "hizbk", g: [2026, 12, 20], s: "📘", y: "Yenilik: Hizbü'l-Kur'an Hatmi", alt: "Hatim al'dan Hizbü'l-Kur'an Hatmi'ne yer alabilirsiniz. Her gün bir sonraki bölümü okursunuz, ay içinde Hizbü'l-Kur'an bir defa tamamlanır. Bugünkü bölümünüz ana ekrandaki kartta görünür." },
    { id: "n:20261219-hatim", g: [2026, 12, 19], s: "📥", y: "Yenilik: Hatimden yer almak", alt: "Ana ekranın en altındaki “Hatim al” düğmesiyle yer alabilirsiniz. Cüz alırken istediğiniz cüzü seçebilirsiniz; doluysa en yakın boş cüzler önerilir." },
    { id: "n:20261219-tekrar", k: "sayac", g: [2026, 12, 19], s: "📿", y: "Yenilik: Tekrarlı okumalarda sayaç", alt: "Sekine, Tahmidiye, Tefriciye gibi tekrarlı okumalarda sağ kenardaki kırmızı şeride dokunarak sayarsınız. Okunan sayı üstte görünür; yanlış sayınca yanındaki −1 ile geri alırsınız." },
    { id: "n:20261219-sayfa", g: [2026, 12, 19], s: "📄", y: "Yenilik: Sayfa göstergesi", alt: "Okurken sayfa çevirdikçe altta kaçıncı sayfada olduğunuz ve okuduğunuz yerin toplam sayfası kısa süre görünür (ör. Tahmidiye · 3 / 22)." },
    { id: "n:20261219-ton", k: "tema", g: [2026, 12, 19], s: "🎨", y: "Yenilik: Renk tonu seçimi", alt: "Okurken 🌙/☀️ düğmesine basılı tutun; gündüz ve gece için dörder renk tonundan istediğinizi seçebilirsiniz." },
    { id: "n:20261219-sekine", k: "sayac", g: [2026, 12, 19], s: "📿", y: "Yenilik: Tekrarlı okumalarda sayaç", alt: "İstiğfar, Tefriciye ve Delâil salavatında sağ kenardaki kırmızı şeride dokunarak sayarsınız; okunan sayı üstte görünür, yanlış sayınca yanındaki −1 ile geri alırsınız. Sekine'de yazının sonundaki yuvarlak düğmeye basarsınız; bir sayılır ve yazı başa döner." },
    { id: "n:20261219-gece", k: "tema", g: [2026, 12, 19], s: "🌙", y: "Yenilik: Gece / gündüz modu", alt: "Ana ekranda Menü'nün solundaki 🌙/☀️ düğmesiyle gece ve gündüz modu arasında geçebilirsiniz. Okurken bu düğmeye basılı tutarsanız gündüz ve gece için dörder renk tonundan istediğinizi seçebilirsiniz." },
    { id: "n:20261219-okunmayan", g: [2026, 12, 19], s: "🔔", y: "Yenilik: Okunmayan yerler", alt: "Ana ekrandaki “yeriniz okunmadı” bildiriminin yazısına dokununca okunmayan yerleriniz altında sıralanır; birine dokununca o yer açılır." },
    { id: "n:20261219-tel", g: [2026, 12, 19], s: "📱", y: "Yenilik: Telefonumu ekle", alt: "Telefon numaranız kayıtlı değilse ☰ Menü → “Telefonumu ekle” ile kaydedebilirsiniz." },
    { id: "n:20261220-haftalik", g: [2026, 12, 20], s: "📅", y: "Yenilik: Haftalık Kur'an Hatmi", alt: "Ramazan dahil bütün sene boyunca haftada bir cüz okunur; her Cuma bir sonraki cüze geçilir, bayram Cumasında ara verilir. Yer almak için ana ekranın altındaki “Hatim al” düğmesine dokunun." },
    { id: "n:20261220-aksaklik", g: [2026, 12, 20], s: "⚠️", y: "Yenilik: Aksaklık bildir", alt: "Programda bir aksaklık görürseniz ☰ Menü → “Aksaklık bildir” ile kısaca yazıp gönderebilirsiniz. Hangi ekranda olduğunuz gibi bilgiler kendiliğinden eklenir." },
    { id: "n:20261220-30gun", g: [2026, 12, 20], s: "🗓", y: "Yenilik: Aylık Kur'an Hatmi", alt: "Aldığınız cüzü bir ay boyunca okursunuz; her ayın 1'inde bir sonraki cüze geçilir. Yer almak için ana ekranın altındaki “Hatim al” düğmesine dokunun." },
    { id: "n:20261220-sahsi", g: [2026, 12, 20], s: "📗", y: "Yeni özellik eklendi.", alt: "Hatim al'dan yalnız kendinizin takip edeceğiniz şahsî hatim oluşturabilirsiniz." },
    { id: "n:20261220-hizbk-oku", k: "hizbk", g: [2026, 12, 20], s: "📘", y: "Yenilik: Hizbü\'l-Kur\'an Hatmi", alt: "Hizbü\'l-Kur\'an Hatmi konuldu. İsteyenler Hatim al\'dan yer alabilir." },
    { id: "n:20261221-gecmis", g: [2026, 12, 21], s: "📊", y: "Yenilik: Okuma geçmişi", alt: "☰ Menü → Okuma geçmişi'nde ne zaman, neyi, kaç sayfa ve ne kadar süre okuduğunuzu görebilirsiniz." },
    { id: "n:20261220-sonraki", g: [2026, 12, 20], s: "⏭", y: "Yenilik: Önceden okuma", alt: "Bugünkü yerinizi okuyunca sondaki “Sonrakini oku” ile ertesi günün yerini okuyabilirsiniz. İşaretlerseniz o gün okunmuş sayılır." },
    { id: "n:20261220-sayac2", k: "sayac", g: [2026, 12, 20], s: "📿", y: "Yenilik: Yeni sayaç", alt: "Tekrarlı okumalarda yazıya ya da alttaki +1 düğmesine dokunarak sayabilirsiniz. Sekine'de sayaç yazının sonundadır." },
    { id: "n:20261220-digeryer", g: [2026, 12, 20], s: "📚", y: "Yenilik: Diğer okuma yerleriniz", alt: "Bir yeri okuyup sonuna geldiğinizde, diğer hatimlerde bugün okunacak yeriniz varsa altta sıralanır; dokununca o yer açılır." },
    { id: "n:20261220-hatimduasi", g: [2026, 12, 20], s: "🤲", y: "Yenilik: Hatim Duası", alt: "Kur'an'ın sonunda, Nâs sûresinden sonra Hatim Duası okunabilir." },
    { id: "n:20261221-yarim", g: [2026, 12, 21], s: "➗", y: "Yenilik: Yarım cüz", alt: "Hatim al'dan Kur'an hatimlerinde yarım cüz alınabilir." },
  ];
  var ynGor = LSj("hp_yenilik", {});
  /* Uygulamayı bu cihazda ilk kez açan (yeni kuran) kişiye eski yenilikler gösterilmez: hepsi görülmüş sayılır.
     Önceden kullanmış sayılmak için: yenilik/günlük kart görmüş, isimle girmiş ya da bir şey okumuş olmak. */
  if (!LSg("hp_yenilik") && !LSg("hp_gk_gor") && !LSg("hp_oku_ad") && !LSg("hp_son_sayfa")) {
    YENILIK.forEach(function (x) { ynGor[x.id] = BUGUN; });
    LSs("hp_yenilik", JSON.stringify(ynGor));
  }

  /* ---------- Panodan gönderilen mesajlar (Mesajlar → 📲 Uygulamaya): her mesaj bu cihazda bir kez, Kapat'a basılana kadar ---------- */
  var msGor = LSj("hp_msj_gor", {});
  Object.keys(msGor).forEach(function (k) { if (!(msGor[k] >= BUGUN - 40)) delete msGor[k]; });
  /* mesajdaki linkler kısa adlı düğme olur (uzun adres yazılmaz) */
  function linkli(t) {
    var R = /https?:\/\/[^\s]+/g, out = "", i = 0, m;
    t = String(t || "").replace(/^\s+|\s+$/g, "");
    while ((m = R.exec(t))) {
      var u = m[0].replace(/[.,;:!?)]+$/, ""), ad = /Kuranhatmi1\/t\.html/i.test(u) ? "📅 Kur'an takvimine ekle" : /Cevsenhatmi\/t\.html/i.test(u) ? "📅 Cevşen takvimine ekle" : /\/oku\b/.test(u) ? "📖 Okuma uygulaması" : "🔗 Linki aç";
      out += esc(t.slice(i, m.index)) + '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + ad + "</a>"; i = m.index + u.length;
    }
    return out + esc(t.slice(i));
  }
  function mesajlar() {
    var ad = LSg("hp_oku_ad"), api = (window.HP_APILER || [])[0];
    if (!ad || !api) return Promise.resolve([]);
    /* cozum.json: yapılan talepler (isimsiz). Bu cihazda daha sorulmamış olanlar sunucuya sorulur; bu kişinin talebiyse kart olarak çıkar, değilse bir daha sorulmaz */
    var a = LSg("hp_oku_a") || "", CZ = {}, zid = function (id) { return "z:" + id + ":" + a + ":" + ad; };
    return fetch("cozum.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })
      .then(function (z) {
        CZ = z || {};
        var cz = Object.keys(CZ).filter(function (id) { var p = String(CZ[id].t || "").split("."); return !msGor[zid(id)] && BUGUN - Math.round(Date.UTC(+p[2], p[1] - 1, +p[0]) / 864e5) <= 30; });
        var g = { op: "duyuruListe", ad: ad, a: a }; if (cz.length) g.cz = cz;
        return fetch(api, { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { return r.json(); }).then(function (j) {
          var L = ((j && j.liste) || []).map(function (x) { return { id: "m:" + x.id, s: "✉️", y: "", alt: x.m, ms: 1 }; });
          if (j && j.cz) {
            cz.forEach(function (id) { if (j.cz.indexOf(id) > -1) L.unshift({ id: zid(id), s: "✅", y: "Talebiniz değerlendirildi", alt: CZ[id].y + "\n\nKatkınız için teşekkürler.", ms: 1 }); else msGor[zid(id)] = BUGUN; });
            LSs("hp_msj_gor", JSON.stringify(msGor));
          }
          return L;
        });
      })
      .catch(function () { return []; });
  }
  function yenilikler() {
    var L = YENILIK.filter(function (x) { return !ynGor[x.id] && BUGUN - Math.round(Date.UTC(x.g[0], x.g[1] - 1, x.g[2]) / 864e5) <= 30; });
    /* aynı konudan yalnız en sondaki */
    L = L.filter(function (x, i) { return !x.k || !L.slice(i + 1).some(function (y) { return y.k === x.k; }); });
    return L.map(function (x) { return { id: x.id, k: x.k, s: x.s, y: x.y, alt: x.alt, yn: 1 }; });
  }

  /* ---------- kartlar: sırayla, deste gibi ---------- */
  var acik = false;
  function goster(S, deneme) {
    var tb = S.filter(function (x) { return !x.s; }), sr = S.filter(function (x) { return x.s; });
    var imza = M.goster("gunluk_imza") ? T("gk_imza") : "";
    var Q = tb.map(function (x) { return { y: x.y, tb: 1, alt: imza }; }).concat(sr);
    var d = document.createElement("div"); d.id = "gKart"; d.innerHTML = '<div class="d"></div>';
    var D = d.firstChild, n = 0, z = 0, kapandi = false;
    document.body.appendChild(d); acik = true;
    function hepsi() { if (kapandi) return; kapandi = true; clearTimeout(z); if (d.parentNode) d.remove(); acik = false; }
    function ciz() {
      clearTimeout(z);
      if (n >= Q.length) return hepsi();
      var x = Q[n], kalan = Q.length - n - 1, h = "";
      if (kalan > 1) h += '<div class="g g2"></div>';
      if (kalan > 0) h += '<div class="g g1"></div>';
      h += '<div class="k" role="dialog" aria-modal="true">' +
        (x.s ? '<div class="s">' + x.s + "</div>" : "") +
        (x.y ? '<p class="y' + (x.tb ? " tb" : "") + '">' + esc(x.y) + "</p>" : "") +
        (x.alt ? '<p class="a' + (x.tb ? " im" : "") + (x.ms ? " ms" : "") + '">' + (x.ms ? linkli(x.alt) : esc(x.alt)) + "</p>" : "") +
        ('<div>' + (x.b && x.git ? '<button type="button" class="b">' + esc(x.b) + " ›</button>" : "") + '<button type="button" class="b kp">' + esc(T("gk_kapat")) + "</button></div>") +
        (x.o || x.yn || x.ms ? "" : '<div class="sure"></div>') + "</div>";
      D.innerHTML = h;
      var k = D.querySelector(".k");
      var b = k.querySelectorAll(".b:not(.kp)"), kp = k.querySelector(".kp");
      if (kp) kp.onclick = function () { sonraki(); };            /* Kapat: bu kart kapanır, sıradaki gelir */
      if (b[0]) b[0].onclick = function () { hepsi(); if (x.git) location.href = x.git; };
      /* yana kaydırınca sıradakine */
      var x0 = null;
      k.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      k.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) sonraki(dx > 0); }, { passive: true });
      if (!x.o && !x.yn && !x.ms) z = setTimeout(function () { sonraki(); }, SURE);   /* ortak okuma, yenilik ve mesaj kartı Kapat'a basılana kadar durur */
    }
    function sonraki(sag) {
      clearTimeout(z);
      var k = D.querySelector(".k"); if (!k || k.className.indexOf("cik") > -1) return;
      k.className += sag ? " cikS" : " cik"; n++;
      setTimeout(ciz, 280);
    }
    ciz();
    if (deneme) return;
    S.forEach(function (x) { if (x.o) ortGor[x.id] = BUGUN; else if (x.ms) msGor[x.id] = BUGUN; else if (x.yn) { ynGor[x.id] = BUGUN; if (x.k) YENILIK.forEach(function (y) { if (y.k === x.k) ynGor[y.id] = BUGUN; }); } else gor.i[x.id] = 1; });
    LSs("hp_yenilik", JSON.stringify(ynGor)); LSs("hp_msj_gor", JSON.stringify(msGor)); LSs("hp_gk_gor", JSON.stringify(gor)); LSs("hp_gk_ortak", JSON.stringify(ortGor));
  }
  var yeni = function (x) { return x.o ? !ortGor[x.id] : x.ms ? !msGor[x.id] : x.yn ? !ynGor[x.id] : !gor.i[x.id]; };

  /* ekran hazır olunca (yükleme ekranı, izinler ya da başka pencere açık değilken) */
  var bitti = false;
  function bak() {
    if (bitti || acik) return;
    var ana = document.getElementById("liste"), ekr = ana ? ana.getAttribute("data-ekran") || "" : "giris";
    var liste = ana && ana.querySelector("a.yer.hs"), kayitsiz = ekr === "kayitsiz";
    var gz = function (id) { var e = document.getElementById(id); return e && !e.hidden && getComputedStyle(e).display !== "none"; };
    var mesgul = (window.HPKurAcik && HPKurAcik()) || document.querySelector(".hpAyar,.hpSoru") || gz("yaSoru") || gz("yeral") || gz("kayitBilgi") || gz("kurtarif") || document.hidden;
    if (!M.goster("gunluk_kart")) return;
    /* giriş ekranında isim yazılırken ne kadar beklenirse beklensin: okuma ekranına geçilince kart açılır */
    if (ekr === "giris" || (!liste && !kayitsiz) || mesgul) { setTimeout(bak, 1000); return; }
    bitti = true;
    var yerel = tebrikler().concat(liste ? yerler() : []);
    var O = window.HPOrtak ? HPOrtak.hazir() : null, MS = [];
    var bitir = function (O) { var S = MS.concat(yerel).concat(ortaklar(O)).concat(yenilikler()).filter(yeni); if (S.length && !acik) goster(S); };
    /* mesajlar ve ortak okumalar sunucudan en çok 3 sn beklenir */
    var oldu = false, zz = setTimeout(function () { if (!oldu) { oldu = true; bitir(O); } }, 3000);
    var msP = liste ? mesajlar().then(function (L) { MS = L; }) : Promise.resolve();
    var orP = (O || !window.HPOrtak || kayitsiz) ? Promise.resolve(O) : HPOrtak.veri().then(function (L) { O = L; return L; }, function () { return O; });
    Promise.all([msP, orP]).then(function () { if (oldu) return; oldu = true; clearTimeout(zz); bitir(O); });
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
