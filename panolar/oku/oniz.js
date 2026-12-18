/* Hatim Panoları – panodaki "Okuma Uygulaması" denemesi (yalnız panonun içinde, çerçevede açılınca çalışır).
 * Pano (uygulama/index.html) bu sekmede hp_pano_oniz=1 işaretini koyar; uygulama sayfaları çerçevede açılınca:
 *  - telefonun gerçek okuma uygulaması kayıtlarına dokunulmaz: localStorage yerine bu sekmeye ait geçici bir depo kullanılır
 *    (yalnız panonun taslağı ve yayındaki ayar ortaktır);
 *  - sunucudan yalnız okunur: isim arama, yerler, ortak okumalar… Kayıt yazan işlemler sunucuya gitmez;
 *  - WhatsApp, SMS gibi dış bağlantılar açılmaz (kısa bir uyarı çıkar);
 *  - okuma ana ekranı her zaman düzenleme modunda (?onizleme=tam&duzenle=1) açılır. */
(function () {
  "use strict";
  try { if (window === window.top || sessionStorage.getItem("hp_pano_oniz") !== "1") return; } catch (e) { return; }
  window.HP_PANO_ONIZ = true;

  /* okuma ana ekranı: uygulamanın kendi yönlendirmelerinde de düzenleme modu sürsün */
  if (/\/oku\/(index\.html)?$/.test(location.pathname) && !/[?&]onizleme=tam\b/.test(location.search)) {
    var q = new URLSearchParams(location.search); q.set("onizleme", "tam"); q.set("duzenle", "1");
    try { history.replaceState(history.state, "", location.pathname + "?" + q.toString() + location.hash); } catch (e) {}
  }

  /* ---------- geçici depo ---------- */
  var R = window.localStorage, SS = window.sessionStorage, ANAH = "hp_oniz_ls";
  var ORTAK = /^hp_oku_ayar(_taslak|_duzen)?$/;     /* panonun taslağı ve yayındaki ayar */
  var D = {}; try { D = JSON.parse(SS.getItem(ANAH) || "{}") || {}; } catch (e) { D = {}; }
  if (!("hp_tema" in D)) { try { var t = R.getItem("hp_tema"); if (t) D.hp_tema = t; } catch (e) {} }
  var yaz = function () { try { SS.setItem(ANAH, JSON.stringify(D)); } catch (e) {} };
  var has = function (k) { return Object.prototype.hasOwnProperty.call(D, k); };
  var S = {
    getItem: function (k) { k = String(k); if (ORTAK.test(k)) return R.getItem(k); return has(k) ? D[k] : null; },
    setItem: function (k, v) { k = String(k); if (ORTAK.test(k)) return R.setItem(k, v); D[k] = String(v); yaz(); },
    removeItem: function (k) { k = String(k); if (ORTAK.test(k)) return R.removeItem(k); delete D[k]; yaz(); },
    clear: function () { D = {}; yaz(); },
    key: function (i) { var a = Object.keys(D); return i < a.length ? a[i] : null; },
    get length() { return Object.keys(D).length; }
  };
  try { Object.defineProperty(window, "localStorage", { configurable: true, get: function () { return S; } }); } catch (e) {}

  /* ---------- panoya kısa uyarı ---------- */
  var tost = function (m) { try { parent.postMessage({ hpTost: m }, location.origin); } catch (e) {} };

  /* ---------- sunucu: yalnız okuma ---------- */
  var OKU = { okuBul: 1, okuOner: 1, okuAyar: 1, yerDurum: 1, yerTeklif: 1, acikListe: 1, ortakListe: 1, yerlerim: 1, liste: 1, goster: 1 };
  var cevap = function (j) { return new Response(JSON.stringify(j), { status: 200, headers: { "Content-Type": "application/json" } }); };
  var f0 = window.fetch && window.fetch.bind(window);
  if (f0) window.fetch = function (u, o) {
    if (o && /post/i.test(o.method || "") && typeof o.body === "string") {
      var b = null; try { b = JSON.parse(o.body); } catch (e) {}
      if (b && b.op) {
        /* sayaçlar: eklemeden yalnız güncel sayı sorulur */
        if (b.op === "sayac" || b.op === "ortakSay") { b.ekle = 0; o = Object.assign({}, o, { body: JSON.stringify(b), keepalive: false }); }
        else if (b.op === "okundu") return Promise.resolve(cevap({ ok: true }));
        else if (!OKU[b.op]) { tost("Panodaki denemede kayıt yapılmaz"); return Promise.resolve(cevap({ error: "Panodaki denemede kayıt yapılmaz." })); }
      }
    }
    return f0(u, o);
  };
  if (navigator.sendBeacon) navigator.sendBeacon = function () { return true; };

  /* ---------- dış bağlantılar ---------- */
  var disMi = function (u) { try { return new URL(u, location.href).origin !== location.origin; } catch (e) { return true; } };
  var DIS = "Panodaki denemede WhatsApp, SMS gibi dış bağlantılar açılmaz";
  var o0 = window.open;
  window.open = function (u) { if (u && disMi(u)) { tost(DIS); return null; } return o0.apply(window, arguments); };
  if (window.navigation && navigation.addEventListener) navigation.addEventListener("navigate", function (e) {
    try { if (e.cancelable && disMi(e.destination.url)) { e.preventDefault(); tost(DIS); } } catch (x) {}
  });
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest("a[href]");
    if (a && disMi(a.href)) { e.preventDefault(); tost(DIS); }
  }, true);
})();
