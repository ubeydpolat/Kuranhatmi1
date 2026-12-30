/* Hatim Panoları – okuma ölçümü ("Gençler" sayfası, yonetici.js)
 * Yalnız yöneticinin Gençler listesine eklediği kişide çalışır: sunucuya "bu kişi listede mi" diye sorulur (en çok 3 saatte bir),
 * listede değilse hiçbir şey ölçülmez ve gönderilmez. Listedekiler için bir yer okunurken yalnız şunlar tutulur:
 *   etkin süre, hareketsiz süre (HAREKET sn dokunulmazsa gerisi; ses kaydı sürerken sayılmaz), sayfadan çıkıp dönme sayısı ve dışarıda geçen süre,
 *   her sayfada kalınan süre, sona varıldı mı, "Okudum" işareti. Çıkınca hangi uygulamaya geçildiği bilinemez.
 * Aynı ölçüm aile takibi açık olan telefonda da çalışır (oku/aile.js: HPAile.olcum); o kişi Gençler listesinde değilse gencOlcum gönderilmez.
 * Kullanım: HPTakip(function () { return { pano, y (yer kimliği), yer (adı), gs, ge (dönemin ilk ve son günü), ok } | null }, sayfaOgeleri, linkteki ad) */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var API0 = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var HAREKET = 180, HARF_SN = 6.07;   /* HARF_SN: bir mushaf sayfası (ort. 546 harf) 90 saniye */
  var YENI = 30 * 60, KISA = 4;        /* 30 dakikadan uzun ayrılık yeni okuma sayılır; 4 saniyeden kısa ayrılık sayılmaz */
  var BK = "hp_genc_bekle";
  function post(b) {
    return fetch(LSg("hp_yeral_api") || API0, { method: "POST", body: JSON.stringify(b), redirect: "follow", keepalive: !!document.hidden })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }
  function kuyruk() { try { var Q = JSON.parse(LSg(BK) || "[]"); return Array.isArray(Q) ? Q : []; } catch (e) { return []; } }
  /* önce telefona yazılır, sunucu alınca silinir (arada yenisi yazıldıysa yenisi kalır) */
  function gonder(b) {
    LSs(BK, JSON.stringify(kuyruk().filter(function (x) { return x.id !== b.id; }).concat([b]).slice(-20)));
    return post(b).then(function (j) { if (j && j.ok) LSs(BK, JSON.stringify(kuyruk().filter(function (x) { return !(x.id === b.id && x.s <= b.s); }))); }).catch(function () {});
  }
  function listedeMi(ad, a) {
    var im = ad + "|" + a, o = null; try { o = JSON.parse(LSg("hp_genc") || "null"); } catch (e) {}
    if (o && o.im === im && Date.now() - o.z < 3 * 3600e3) return Promise.resolve(!!o.t);
    return post({ op: "gencMi", ad: ad, a: a }).then(function (j) {
      if (!j || j.error) throw 0;
      LSs("hp_genc", JSON.stringify({ im: im, t: j.t ? 1 : 0, z: Date.now() })); return !!j.t;
    }).catch(function () { return !!(o && o.im === im && o.t); });
  }
  function harf(el) {
    var n = 0; el.querySelectorAll(".ay:not(.ek)").forEach(function (x) { if (!x.closest(".hk")) n += (x.textContent.match(/[\u0621-\u064a\u0671\u06cc\u06a9]/g) || []).length; });
    if (!n) { var k = el.cloneNode(true); k.querySelectorAll(".hk").forEach(function (x) { x.remove(); }); n = (k.textContent.match(/[\u0621-\u064a\u0671\u06cc\u06a9]/g) || []).length; }
    return n;
  }
  function sayfaSn(el) { return Math.max(3, Math.round(harf(el) / HARF_SN)); }
  window.HPTakip = function (bilgi, sayfaOgeleri, linkAd) {
    try { if (window.HP_PANO_ONIZ || LSg("hp_key")) return; } catch (e) { return; }   /* yöneticinin telefonu ve pano denemesi ölçülmez */
    var ad0 = linkAd || (LSg("hp_oku_kayitsiz") ? "" : LSg("hp_oku_ad")) || "", a0 = LSg("hp_oku_a") || "", genc = false, basladi = false, aile = function () { return window.HPAile && HPAile.acik(); };
    /* gelen linkteki ad telefondaki adla aynı değilse aracı bilgisi ona ait değildir */
    if (LSg("hp_oku_ad") && LSg("hp_oku_ad") !== ad0) a0 = "";
    if (aile()) basla();
    if (ad0) listedeMi(ad0, a0).then(function (evet) { if (!evet) return; genc = true; kuyruk().forEach(function (b) { gonder(b); }); basla(); });
    function basla() {
      if (basladi) return; basladi = true;
      var O = null, son = Date.now(), tik = Date.now(), gizli = document.hidden ? Date.now() : 0, gon = Date.now(), H = new Map();
      function ac(x) {
        O = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), x: x, b: Date.now(), a: 0, h: 0, c: 0, d: 0, pg: {}, son: 0, ok0: x.ok ? 1 : 0 };   /* ok0: açıldığında zaten işaretliydi */
        son = tik = Date.now();
      }
      function oku(el) { if (!H.has(el)) H.set(el, sayfaSn(el)); return H.get(el); }
      function sayfa(x) { return x.serbest ? [] : sayfaOgeleri().filter(function (s) { return !x.dahil || x.dahil(s); }).map(function (s) { return s.el; }); }
      /* okunan sayfa: ekranın üst üçte birinden geçen; iki sayfanın arasına denk gelirse yukarıdaki */
      function okunan(S) { var u = innerHeight / 3, n = 0; for (var i = 0; i < S.length; i++) if (S[i].getBoundingClientRect().top < u) n = i; return n; }
      function yolla() {
        if (!O || (O.a + O.h < 5 && (O.ok0 || !O.x.ok))) return;   /* 5 saniyeden kısa açılış, orada "Okudum" denmediyse yazılmaz */
        var S = sayfa(O.x), pg = S.slice(0, 120).map(function (el, i) { return [Math.round(O.pg[i] || 0), oku(el)]; }), x = O.x;
        /* cüz günlere bölünmüşse (gunbol.js) sayfada yalnız bugünkü sayfalar vardır: ölçü cüzün bütün sayfalarına göre yazılır */
        if (x.bol) { for (var P = [], n = 0; n < x.bol.n; n++) P.push(pg[n - x.bol.i] || [0, 90]); pg = P; }
        gon = Date.now();
        if (aile()) HPAile.olcum({ id: O.id, pano: x.pano, y: x.y, yer: x.yer, gs: x.gs, ge: x.ge, e: Math.round(O.a), pg: pg, ok: x.ok && !O.ok0 ? 1 : 0 });
        if (!genc) return;
        return gonder({ op: "gencOlcum", ad: ad0, a: a0, id: O.id, pano: x.pano, y: x.y, yer: x.yer, gs: x.gs, ge: x.ge, b: O.b, s: Date.now(), e: Math.round(O.a), h: Math.round(O.h), c: O.c, d: Math.round(O.d), pg: pg, son: O.son, ok: x.ok && !O.ok0 ? 1 : 0 });
      }
      function say() {
        var simdi = Date.now(), dt = (simdi - tik) / 1000; tik = simdi;
        if (document.hidden || dt <= 0) return;
        if (dt > 15) dt = 1;   /* telefon uyuduysa aradaki süre sayılmaz */
        var x = bilgi(); if (!x) { if (O) { yolla(); O = null; } return; }
        if (!O || O.x.y !== x.y || O.x.pano !== x.pano) { if (O) yolla(); ac(x); }
        O.x = x;
        if (window.HPSure && HPSure.okunuyor && !HPSure.okunuyor()) return;   /* açık pencere, mesaj yazma: okuma da hareketsizlik de sayılmaz */
        if (window.HPSesKayit && HPSesKayit.kay()) son = simdi;   /* sesini kaydederek okuyor: dokunmasa da okuma sayılır */
        if ((simdi - son) / 1000 > HAREKET) { O.h += dt; return; }
        O.a += dt;
        var S = sayfa(x); if (!S.length) return;
        var i = okunan(S); O.pg[i] = (O.pg[i] || 0) + dt;
        if (!O.son && !(x.bol && !x.bol.son) && S[S.length - 1].getBoundingClientRect().bottom < innerHeight + 40) O.son = 1;
      }
      ["touchstart", "touchmove", "pointerdown", "wheel", "keydown", "scroll"].forEach(function (t) { addEventListener(t, function () { son = Date.now(); }, { passive: true, capture: true }); });
      setInterval(function () { say(); if (!document.hidden && Date.now() - gon > 120000) yolla(); }, 1000);
      function git() { if (gizli) return; tik = Math.min(tik, Date.now()); gizli = Date.now(); yolla(); }
      function don() {
        if (!gizli) return; var sn = (Date.now() - gizli) / 1000; gizli = 0; son = tik = Date.now();
        if (!O || sn < KISA) return;
        if (sn > YENI) { O = null; return; }
        O.c++; O.d += sn;
      }
      document.addEventListener("visibilitychange", function () { if (document.hidden) git(); else don(); });
      addEventListener("pagehide", git); addEventListener("pageshow", function (e) { if (e.persisted) don(); });
      /* "Okudum"a dokununca hemen bildirilsin */
      document.addEventListener("click", function (e) { if (e.target.closest && e.target.closest(".okd, #okdYuzen, .tkrOnay .ev")) setTimeout(function () { say(); yolla(); }, 300); }, true);
      if (!document.hidden) say();
    }
  };
  HPTakip.sayfaSn = sayfaSn;   /* sayfanın okunma süresi (sn): çıkarken sorulan “Okumanızı bitirdiniz mi?” de bununla ölçer (kuran-oku: okudumKur) */
})();
