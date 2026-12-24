/* Hatim Panoları – okuma uygulaması: günlük bildirim kartı.
   Günün ilk açılışında sırayla gelen ayrı kartlar: Cuma / kandil / bayram tebriği (altında imza), önceki günlerden
   okunmamış yer, bugün okunacak yer, geçen haftanın (ayın) okuma özeti, yeni başlayan ortak okuma. Kartlar deste gibi üst üste durur; her biri 6 sn sonra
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
    "#gKart .b{margin-top:14px;font:inherit;font-weight:700;border:2px solid #d9ad3f;border-radius:999px;padding:9px 22px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);cursor:pointer}" +
    "#gKart .b+.b{margin-left:10px}#gKart .b+.b,#gKart .b.kp{background:transparent;color:inherit;border:1.5px solid var(--altin,#b8892d)}" +
    "#gKart .kl{width:100%;max-height:46vh;overflow:auto;margin-top:12px}#gKart .kl[hidden]{display:none}#gKart .kl a{display:flex;align-items:center;gap:10px;padding:10px 12px;margin-top:6px;border:1.5px solid #d9ad3f;border-radius:12px;color:inherit;text-decoration:none;text-align:left}#gKart .kl span{flex:1;min-width:0}#gKart .kl small{display:block;opacity:.75}#gKart .kl i{flex:none;font-style:normal;font-weight:650;font-size:.92rem}" +
    "#gKart .oz{display:flex;justify-content:center;gap:8px;width:100%;margin-top:14px}#gKart .oz span{flex:1 1 auto;min-width:0;padding:10px 6px 9px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-size:.92rem;line-height:1.25}#gKart .oz b{display:block;font-size:1.4rem;line-height:1.2;white-space:nowrap}#gKart .oz b i{font-style:normal;font-size:.9rem;font-weight:650}" +
    "#gKart .og{display:flex;justify-content:center;gap:8px;margin-top:14px;font-size:.8rem}#gKart .og span{width:30px;opacity:.75}#gKart .og i{display:flex;align-items:center;justify-content:center;width:26px;height:26px;margin:0 auto 3px;border-radius:50%;border:1.5px solid var(--cizgi,#e7cfa9);font-style:normal;font-weight:800}#gKart .og .v{opacity:1;font-weight:700}#gKart .og .v i{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
    "#gKart .os{margin:14px 0 0;font-weight:700;line-height:1.4}#gKart .oh{margin:12px 0 0;font-size:1rem;line-height:1.45;font-style:italic}#gKart .oh small{display:block;font-style:normal;opacity:.75;margin-top:2px}" +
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
  /* Yerin önceki günlerden işaretlenmemişleri: [{ id, ad, s, e }] (okuma sayfasındaki "kazalar" ile aynı hesap; kayıt: ko_tk) */
  var HZAD = ["İstiğfar ve Sureler", "Cevşen 1", "Cevşen 2", "E. Kudsiye 1", "E. Kudsiye 2", "D. Nur 1", "D. Nur 2", "Sekine", "M. Kur'an 1", "M. Kur'an 2", "Tahmidiye", "H. Hülasa 1", "H. Hülasa 2", "Son Dualar"];
  function kacan(href) {
    var q = new URLSearchParams(String(href).split("?")[1] || ""), V = LSj("ko_tk", {}) || {}, m = V.m || {}, vi = V.i || {}, ve = V.e || {}, L = [], d;
    var NS = (q.get("ad") || "").slice(0, 60).toLocaleLowerCase("tr").replace(/\s+/g, " ").trim() + "|", c0 = parseInt(q.get("c") || q.get("cuz") || "", 10), tm = /^(\d{4})(\d{2})(\d{2})$/.exec(q.get("t") || ""), K = q.get("k"), hm = String(q.get("hr") || "").split(".");
    var h = +q.get("h"), Y = h === 1 || h === 2 ? h : 0, ay = q.get("ay") === "1" || q.get("ayl") === "1";
    if (c0 >= 1 && c0 <= 30 && tm && K) {
      var t0 = Math.round(Date.UTC(+tm[1], tm[2] - 1, +tm[3]) / 864e5), P = [], g = t0, c = c0, ls = K.split("."), m0 = ls[0].split("*");
      var x0 = new Date(t0 * 864e5), gl = +m0[0] === 1 && !ay && !(t0 % 7 === 0 && +(m0[1] || 1) === 1), bas = ay ? Date.UTC(x0.getUTCFullYear(), x0.getUTCMonth(), 1) / 864e5 : gl ? t0 : t0 - (t0 % 7 + 6) % 7;
      if (t0 <= BUGUN) P.push({ s: ay ? Date.UTC(x0.getUTCFullYear(), x0.getUTCMonth() - 1, 1) / 864e5 : bas - (gl ? 1 : 7), e: bas - 1, c: (c0 + 28) % 30 + 1, on: 1 });
      ls.some(function (x) { var y = x.split("*"), a = +y[0], n = +(y[1] || 1); if (!(a > 0) || !(n > 0)) return true; for (; n--; g += a) { P.push({ s: g, e: g + a - 1, c: c }); c = c % 30 + 1; if (g > BUGUN) return true; } });
      var slk = vi[NS + "kr" + (q.get("hf") === "1" ? "h" : ay ? "a" : "") + (q.get("tk") || q.get("ta") || "") + "y" + Y], ilk = vi[NS + "k" + Y];
      P.forEach(function (p) {
        var bs = p.on ? slk : ilk; if (!bs || p.e >= BUGUN || p.e < bs || p.e < BUGUN - 21) return;
        var ek = "." + p.c + (Y ? "y" + Y : ""), ge = p.e - p.s > 13 || ay ? 30 : 13;
        for (d = p.e - 30; d <= p.e; d++) { var k = NS + "k" + d + ek; if (m[k] && (ve[k] ? ve[k] === p.e : d >= p.e - ge)) return; }
        L.unshift({ id: "k" + p.s + ek, s: p.s, e: p.e, ad: p.c + ". cüz" + (Y ? "ün " + (Y === 1 ? "ilk" : "ikinci") + " yarısı" : "") });
      });
    } else {
      var a = +hm[0], hd = +hm[1], hy = +hm[2] || 1, cv = a >= 1 && a <= 14 && hd > 0; if (!cv && !(q.get("p") && q.get("g") === "1")) return L;
      var il = vi[NS + (cv ? "c" + (((a - 1 - hd * hy) % 14 + 14) % 14) + "." + hy : "u")]; if (!il) return L;
      for (d = BUGUN - 1; d >= Math.max(il, BUGUN - 7); d--) {
        var b = cv ? ((a - 1 + (d - hd) * hy) % 14 + 14) % 14 + 1 : 0, id = cv ? "c" + d + "." + b : "u" + d;
        if (!m[NS + id]) L.push({ id: id, s: d, e: d, ad: cv ? HZAD[b - 1] : "" });
      }
    }
    return L.slice(0, 7);
  }
  var trh = function (d) { var x = new Date(d * 864e5); return x.getUTCDate() + "." + ("0" + (x.getUTCMonth() + 1)).slice(-2); };
  /* okuma yerleri ekranındaki kartlar + okuma sayfasının bıraktığı özet (ko_tk_ozet) */
  function yerler() {
    var ana = document.getElementById("liste"), A = ana ? ana.querySelectorAll("a.yer.hs") : [];
    if (!A.length) return [];
    var K = LSj("hp_oku_yerler", []) || [], OZ = LSj("ko_tk_ozet", {}) || {}, kalan = [], bugun = [], uzun = [], son = [], Y = [];
    try { Y = HPBild.durum().Y; } catch (e) {}
    [].forEach.call(A, function (a, i) {
      var o = window.hpOzBul && K[i] ? hpOzBul(OZ, K[i]) : OZ[K[i]];
      var sag = a.querySelector(".sag"), yer = sag && sag.firstChild && sag.firstChild.nodeType === 3 ? sag.firstChild.nodeValue.trim() : "";
      var ad = (a.querySelector(".ad b") || {}).textContent || "";
      kacan(a.href).forEach(function (p) { kalan.push({ u: a.href + "&kz=" + encodeURIComponent(p.id), ad: p.ad || ad, h: p.ad ? ad : "", s: p.s, t: p.s === p.e ? trh(p.s) : trh(p.s) + " – " + trh(p.e) }); });
      var A = Y[i] ? HPBild.ayir([Y[i]], BUGUN) : { bilgi: [], son: [] };
      if (A.bilgi.length) { uzun.push({ a: a, y: A.bilgi[0] }); return; }   /* haftalık/aylık yer: son güne kadar kalan gün ve sayfa */
      son = son.concat(A.son);
      if (!(o && o.ok && o.e >= BUGUN) && !a.getAttribute("data-ara")) bugun.push({ a: a, y: yer || ad });
    });
    var L = [];
    if (kalan.length) L.push({ id: "y:kalan", s: "⏳", y: T("gk_kalan"), alt: kalan.length + " yer ▾", R: kalan.sort(function (a, b) { return b.s - a.s; }) });   /* karta dokununca yerler sıralanır */
    if (bugun.length) L.push({ id: "y:bugun", s: "📖", y: T("gk_bugun", { yer: bugun.map(function (x) { return x.y; }).join(", ") }), alt: son.length ? son.join(", ") + " için bugün son gün" : "", git: bugun.length === 1 ? bugun[0].a.href : "", b: bugun.length === 1 ? T("gk_oku") : "" });
    if (uzun.length) L.push({ id: "y:uzun", s: "📖", y: uzun.map(function (x) { return x.y; }).join(", "), git: uzun.length === 1 ? uzun[0].a.href : "", b: uzun.length === 1 ? T("gk_oku") : "" });
    return L;
  }
  /* üstteki şerit (kitap.js) için: önceki günlerin okunmamış yerleri, en yenisi üstte */
  window.HPKalan = function () { var x = yerler().filter(function (y) { return y.id === "y:kalan"; })[0]; return x ? x.R : []; };
  (function () { var ku = document.getElementById("kUyari"); if (ku) ku.remove(); })();   /* şerit bu dosyadan önce çizildiyse yenilenir */
  function ortaklar(O) {
    return (O || []).filter(function (o) { return !o.tamamlandi && !o.ben && (!o.kisi || (o.hedef || 0) > (o.alinan || 0)); }).map(function (o) {
      return { id: "o:" + o.id + ":" + (o.tur_say || 0), s: "👥", y: T("gk_ortak", { hedef: (+o.hedef || 0).toLocaleString("tr"), ad: o.ad }), o: o };
    });
  }

  /* ---------- Okuma özeti: uygulamadan okuyana geçen haftanın (Pazartesi – Pazar), ay başında geçen ayın özeti ----------
     Okuma sayfalarının telefona yazdığı okuma geçmişinden (hp_gecmis) hesaplanır; hiçbir yere gönderilmez.
     Kitaptan okuyup uygulamayı yalnız yer takibi için kullanana az ya da boş sayı gösterilmez: haftada 10, ayda 30 dakikanın altında kart çıkmaz.
     Az okunan gün ve önceki haftadan düşüş yazılmaz. Her dönem bir kez, günde en çok bir özet (hp_oz_gor: { h, a, g }). */
  var OZ_HAFTA = 600, OZ_AY = 1800;
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var ozGor = LSj("hp_oz_gor", {}) || {};
  function ozHesap(bas, son) {   /* gün numaraları, ikisi de dahil */
    var R = { n: 0, s: 0, G: {}, gun: 0 }, L = LSj("hp_gecmis", []);
    (Array.isArray(L) ? L : []).forEach(function (x) {
      if (!x || !x.t) return; var d = new Date(x.t), g = Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
      if (g < bas || g > son) return;
      R.n += x.n || 0; R.s += x.s || 0; if (!R.G[g]) { R.G[g] = 1; R.gun++; }
    });
    return R;
  }
  function ozKart(id, baslik, R, bas, once) {
    var dk = Math.round(R.s / 60), sa = Math.floor(dk / 60), kutu = function (b, y) { return "<span><b>" + b + "</b>" + y + "</span>"; };
    var h = '<div class="oz">' + (R.gun > 2 ? kutu(R.gun, "gün") : "") + (R.n ? kutu(R.n.toLocaleString("tr"), "sayfa") : "") +
      kutu(sa ? sa + " <i>sa</i>" + (dk % 60 ? " " + dk % 60 + " <i>dk</i>" : "") : dk + " <i>dk</i>", "okuma") + "</div>";
    if (bas != null && R.gun > 2) h += '<div class="og">' + ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(function (a, i) { var v = R.G[bas + i]; return "<span" + (v ? ' class="v"' : "") + "><i>" + (v ? "✓" : "") + "</i>" + a + "</span>"; }).join("") + "</div>";
    var iyi = bas != null && R.gun === 7 ? T("gk_ozet_hergun") : once && once.n && R.n > once.n ? T("gk_ozet_artis", { fark: (R.n - once.n).toLocaleString("tr"), once: bas != null ? "Önceki haftadan" : "Önceki aydan" }) : "";
    if (iyi) h += '<p class="os">' + esc(iyi) + "</p>";
    var soz = T("gk_ozet_soz"), kay = T("gk_ozet_kaynak");
    if (soz) h += '<p class="oh">' + esc(soz) + (kay ? "<small>" + esc(kay) + "</small>" : "") + "</p>";
    return { id: id, s: "📖", y: baslik, h: h, oz: 1 };
  }
  function ozet() {
    if (!M.goster("ozet_kart") || ozGor.g === BUGUN) return [];
    var d = new Date(BUGUN * 864e5), y = d.getUTCFullYear(), a = d.getUTCMonth(), gunNo = function (yy, aa) { return Date.UTC(yy, aa, 1) / 864e5; }, R, O;
    var ab = gunNo(y, a - 1), as = gunNo(y, a) - 1;
    if (d.getUTCDate() <= 10 && ozGor.a !== ab) {   /* geçen ay: ayın ilk 10 gününde */
      R = ozHesap(ab, as);
      if (R.s >= OZ_AY) { O = ozHesap(gunNo(y, a - 2), ab - 1); return [ozKart("oz:a:" + ab, T("gk_ozet_ay", { ay: AYLAR[(a + 11) % 12] }), R, null, O.s >= OZ_AY ? O : null)]; }
    }
    var hb = BUGUN - (BUGUN + 3) % 7 - 7;   /* geçen haftanın Pazartesi'si */
    if (ozGor.h === hb) return [];
    R = ozHesap(hb, hb + 6); if (R.s < OZ_HAFTA) return [];
    O = ozHesap(hb - 7, hb - 1);
    return [ozKart("oz:h:" + hb, T("gk_ozet_hafta"), R, hb, O.s >= OZ_HAFTA ? O : null)];
  }

  /* ---------- Yenilikler: uygulamaya eklenen yeni özellikler (hata düzeltmeleri değil), her cihazda bir kez (eklendiği günden 30 gün boyunca) gösterilir ----------
     Birden çok yenilik tek kartta alt alta yazılır (en yenisi üstte). Yazılar kısa ve sade olur.
     Yeni bir değişiklik eklenince listeye yeni kimlikle (id) bir satır eklenir. g: eklendiği gün (yıl, ay, gün).
     k: konu. Aynı konudaki düzenlemelerden yalnız en sondaki (listede en altta olan) gösterilir; o görülünce konunun hepsi görülmüş sayılır.
     Bu yüzden aynı konuya yeni satır eklenince yazısı o özelliğin son hâlini bütün olarak anlatmalı. */
  var YENILIK = [
    { id: "n:20261219-hatim", g: [2026, 12, 19], s: "📥", y: "Hatimden yer almak", alt: "Ana ekranın altındaki “Hatim al” ile yer alabilirsiniz." },
    { id: "n:20261219-gece", k: "tema", g: [2026, 12, 19], s: "🌙", y: "Gece ve gündüz", alt: "🌙/☀️ düğmesiyle değişir; basılı tutunca renk tonu seçilir." },
    { id: "n:20261219-okunmayan", g: [2026, 12, 19], s: "🔔", y: "Okunmayan yerler", alt: "“Okunmadı” yazısına dokununca okunmayan yerler açılır." },
    { id: "n:20261219-tel", g: [2026, 12, 19], s: "📱", y: "Telefonumu ekle", alt: "Numaranızı ☰ Menü'den kaydedebilirsiniz." },
    { id: "n:20261220-haftalik", g: [2026, 12, 20], s: "📅", y: "Haftalık Kur'an Hatmi", alt: "Haftada bir cüz okunur. İsteyenler Hatim al'dan yer alabilir." },
    { id: "n:20261220-30gun", g: [2026, 12, 20], s: "🗓", y: "Aylık Kur'an Hatmi", alt: "Ayda bir cüz okunur. İsteyenler Hatim al'dan yer alabilir." },
    { id: "n:20261220-aksaklik", g: [2026, 12, 20], s: "⚠️", y: "Aksaklık bildir", alt: "Gördüğünüz aksaklığı ☰ Menü'den yazabilirsiniz." },
    { id: "n:20261220-sahsi", g: [2026, 12, 20], s: "📗", y: "Şahsî Kur'an Hatmi", alt: "Hatim al'dan kendi hatminizi oluşturabilirsiniz." },
    { id: "n:20261220-hizbk-oku", k: "hizbk", g: [2026, 12, 20], s: "📘", y: "Hizbü'l-Kur'an Hatmi", alt: "Hizbü'l-Kur'an Hatmi konuldu. İsteyenler Hatim al'dan yer alabilir." },
    { id: "n:20261220-sonraki", g: [2026, 12, 20], s: "⏭", y: "Önceden okuma", alt: "“Sonrakini oku” ile ileriki yerinizi önceden okuyabilirsiniz." },
    { id: "n:20261220-sayac2", k: "sayac", g: [2026, 12, 20], s: "📿", y: "Yeni sayaç", alt: "Tekrarlı okumalarda yazıya ya da +1'e dokununca sayar." },
    { id: "n:20261220-digeryer", g: [2026, 12, 20], s: "📚", y: "Diğer yerleriniz", alt: "Okumanın sonunda diğer hatimlerdeki yerleriniz sıralanır." },
    { id: "n:20261220-hatimduasi", g: [2026, 12, 20], s: "🤲", y: "Hatim Duası", alt: "Kur'an'ın sonuna Hatim Duası konuldu." },
    { id: "n:20261221-gecmis", g: [2026, 12, 21], s: "📊", y: "Okuma geçmişi", alt: "Okuduklarınızı ☰ Menü → Okuma geçmişi'nde görebilirsiniz." },
    { id: "n:20261221-yarim", g: [2026, 12, 21], s: "➗", y: "Yarım cüz", alt: "Hatim al'dan yarım cüz alınabilir." },
    { id: "n:20261221-songun", g: [2026, 12, 21], s: "⏳", y: "Son okuma günü", alt: "Haftalık ve aylık cüzlerin son günü kartta yazar; “okunmadı” uyarısı yalnız son gün gelir." },
    { id: "n:20261221-otogizle", g: [2026, 12, 21], s: "⛶", y: "Otomatik tam ekran", alt: "Okurken üst bölüm kendiliğinden gizlenir; ekrana dokununca geri gelir." },
    { id: "n:20261221-ustcubuk", g: [2026, 12, 21], s: "📄", y: "Yeni üst çubuk", alt: "Okurken kaçıncı sayfada olduğunuz artık üstte görünür." },
    { id: "n:20261221-yatay", g: [2026, 12, 21], s: "📿", y: "Yatay sayaç", alt: "İstiğfar ve Tefriciye'de telefon yan dönünce sayaç sağa geçer." },
    { id: "n:20261221-tefriciye2", g: [2026, 12, 21], s: "👥", y: "Salât-ı Tefriciye", alt: "Artık yer alınmıyor. Okuyup “Kaydet”e dokunun; tesbihle okuyan önce “Sayı gir”den ekler." },
    { id: "n:20261221-hizbkgecis", g: [2026, 12, 21], s: "📘", y: "Hizbü'l-Kur'an'da geçiş", alt: "Başta önceki, sonda sonraki bölüme geçiş düğmesi konuldu." },
    { id: "n:20261221-kartgecis", k: "gecis", g: [2026, 12, 21], s: "📖", y: "Yeni sayfa geçişi", alt: "Parmakla fırlatınca yeni sayfa eskisinin üzerine kart gibi gelir." },
    { id: "n:20261221-gecissec", k: "gecis", g: [2026, 12, 21], s: "📖", y: "Sayfa geçiş efekti", alt: "Okurken üstteki sayfa numarasına basılı tutunca sayfa geçiş efekti ve hızı seçilir." },
    { id: "n:20261221-arka", k: "tema", g: [2026, 12, 21], s: "🖼", y: "Kendi arka planınız", alt: "🌙/☀️ düğmesine basılı tutunca renk tonu seçilir, kendi resminiz de konabilir." },
    { id: "n:20261222-gunes", g: [2026, 12, 22], s: "🕌", y: "Güneş vakti de kartta", alt: "Vakte dokununca açılan kartta artık Güneş de ayrı gösteriliyor (İmsak, Güneş, Öğle, İkindi, Akşam, Yatsı)." }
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
  /* ---------- Claude'un haber/hatırlatmaları (📌, bkz. CLAUDE.md "Kullanıcıya haber ve hatırlatma"): yalnız yönetici
     cihazında (hp_key saklıysa) görülür; dokununcaya kadar kartta kalır, kapatılınca sunucuda görülmüş işaretlenir. */
  function gorevler() {
    var k = LSg("hp_key"), api = (window.HP_APILER || [])[0];
    if (!k || !api) return Promise.resolve([]);
    return fetch(api, { method: "POST", body: JSON.stringify({ op: "talepListe", k: k }), redirect: "follow" }).then(function (r) { return r.json(); })
      .then(function (j) {
        return ((j && j.liste) || []).filter(function (t) { return t.tur === "gorev" && !t.gor; })
          .map(function (t) { return { id: "g:" + t.id, s: "📌", y: String(t.konu || "").replace(/^📌\s*/, ""), alt: t.metin, ms: 1, gv: t.id }; });
      })
      .catch(function () { return []; });
  }
  function gorevGor(id) {
    var k = LSg("hp_key"), api = (window.HP_APILER || [])[0]; if (!k || !api) return;
    fetch(api, { method: "POST", body: JSON.stringify({ op: "talepIsle", islem: "gor", id: id, k: k }), redirect: "follow" }).catch(function () {});
  }
  function yenilikler() {
    var L = YENILIK.filter(function (x) { return !ynGor[x.id] && BUGUN - Math.round(Date.UTC(x.g[0], x.g[1] - 1, x.g[2]) / 864e5) <= 30; });
    /* aynı konudan yalnız en sondaki */
    L = L.filter(function (x, i) { return !x.k || !L.slice(i + 1).some(function (y) { return y.k === x.k; }); });
    if (L.length < 2) return L.map(function (x) { return { id: x.id, k: x.k, s: x.s, y: "Yenilik: " + x.y, alt: x.alt, yn: 1 }; });
    /* çoksa tek kart: en yeni 6'sı yazılır, hepsi görülmüş sayılır */
    return [{ id: "n:toplu", L: L, s: "✨", y: "Yenilikler", alt: L.slice(-6).reverse().map(function (x) { return x.s + " " + x.alt; }).join("\n"), yn: 1, ms: 1 }];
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
        (x.h || "") +
        ('<div>' + (x.b && x.git ? '<button type="button" class="b">' + esc(x.b) + " ›</button>" : "") + '<button type="button" class="b kp">' + esc(T("gk_kapat")) + "</button></div>") +
        (x.o || x.yn || x.ms || x.oz ? "" : '<div class="sure"></div>') + "</div>";
      D.innerHTML = h;
      var k = D.querySelector(".k");
      var b = k.querySelectorAll(".b:not(.kp)"), kp = k.querySelector(".kp");
      if (kp) kp.onclick = function () { sonraki(); };            /* Kapat: bu kart kapanır, sıradaki gelir */
      if (b[0]) b[0].onclick = function () { hepsi(); if (x.git) location.href = x.git; };
      if (x.R) k.onclick = function (e) {
        if (e.target.closest("button,a")) return; clearTimeout(z); var su = k.querySelector(".sure"), kl = k.querySelector(".kl"); if (su) su.remove();
        if (kl) kl.hidden = !kl.hidden;
        else k.querySelector(".a").insertAdjacentHTML("afterend", '<div class="kl">' + x.R.map(function (y) { return '<a href="' + esc(y.u) + '"><span><b>' + esc(y.ad) + "</b>" + (y.h ? "<small>" + esc(y.h) + "</small>" : "") + "</span><i>" + y.t + " ›</i></a>"; }).join("") + "</div>");
      };
      /* yana kaydırınca sıradakine */
      var x0 = null;
      k.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      k.addEventListener("touchend", function (e) { if (x0 == null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) sonraki(dx > 0); }, { passive: true });
      if (!x.o && !x.yn && !x.ms && !x.oz) z = setTimeout(function () { sonraki(); }, SURE);   /* ortak okuma, özet, yenilik ve mesaj kartı Kapat'a basılana kadar durur */
    }
    function sonraki(sag) {
      clearTimeout(z);
      var k = D.querySelector(".k"); if (!k || k.className.indexOf("cik") > -1) return;
      k.className += sag ? " cikS" : " cik"; n++;
      setTimeout(ciz, 280);
    }
    ciz();
    if (deneme) return;
    S.forEach(function (x) { if (x.gv) gorevGor(x.gv); if (x.o) ortGor[x.id] = BUGUN; else if (x.oz) { var p = x.id.split(":"); ozGor[p[1]] = +p[2]; ozGor.g = BUGUN; LSs("hp_oz_gor", JSON.stringify(ozGor)); } else if (x.yn) (x.L || [x]).forEach(function (z) { ynGor[z.id] = BUGUN; }); else if (x.ms) msGor[x.id] = BUGUN; else gor.i[x.id] = 1; });
    LSs("hp_yenilik", JSON.stringify(ynGor)); LSs("hp_msj_gor", JSON.stringify(msGor)); LSs("hp_gk_gor", JSON.stringify(gor)); LSs("hp_gk_ortak", JSON.stringify(ortGor));
  }
  var yeni = function (x) { return x.oz ? true : x.o ? !ortGor[x.id] : x.yn ? !ynGor[x.id] : x.ms ? !msGor[x.id] : !gor.i[x.id]; };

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
    var O = window.HPOrtak ? HPOrtak.hazir() : null, MS = [];
    var bitir = function (O) { var yerel = tebrikler().concat(liste ? yerler() : []), S = MS.concat(yerel).concat(ozet()).concat(ortaklar(O)).concat(yenilikler()).filter(yeni); if (S.length && !acik) goster(S); };
    /* mesajlar ve ortak okumalar sunucudan en çok 3 sn beklenir */
    var oldu = false, zz = setTimeout(function () { if (!oldu) { oldu = true; bitir(O); } }, 3000);
    var msP = liste ? Promise.all([mesajlar(), gorevler()]).then(function (R) { MS = R[0].concat(R[1]); }) : Promise.resolve();
    var orP = (O || !window.HPOrtak || kayitsiz) ? Promise.resolve(O) : HPOrtak.veri().then(function (L) { O = L; return L; }, function () { return O; });
    Promise.all([msP, orP, liste ? window.hpEsit : 0]).then   /* hpEsit: sunucudaki "Okudum" işaretleri */
      (function () { if (oldu) return; oldu = true; clearTimeout(zz); bitir(O); });
  }
  setTimeout(bak, 1200);

  /* yönetici denemesi: o günün satırlarıyla (görülmüş olsa da), yoksa örnekle */
  window.HPGunluk = { dene: function () {
    var S = tebrikler().concat(yerler()).concat(ortaklar(window.HPOrtak && HPOrtak.hazir()));
    if (!S.filter(function (x) { return !x.s; }).length) S.unshift({ id: "t:ornek", y: T("gk_tebrik", { ad: TEBRIK.reg }) });
    if (!S.filter(function (x) { return x.s; }).length) S.push({ id: "y:ornek", s: "📖", y: T("gk_bugun", { yer: "12. cüz" }) });
    if (M.goster("ozet_kart")) S.push(ozKart("oz:ornek", T("gk_ozet_hafta"), { n: 46, s: 5520, gun: 5, G: { 0: 1, 1: 1, 3: 1, 4: 1, 6: 1 } }, 0, { n: 34 }));   /* örnek sayılar */
    goster(S, true);
  } };
})();
