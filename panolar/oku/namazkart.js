/* Uygulama açıkken namaz vakti uyarısı ekranda kart olarak çıkar (01.01.2027, kullanıcı istedi).
   Yalnız 🔔 Bildirimler'de açık olan vakitler (hp_bild2), telefonda kayıtlı Diyanet vakitleriyle (ko_dvakit); hesap bildirim.js plan() ile aynıdır.
   Plandan değil ayardan hesaplanır: uyarıyı Android'in alarmı verse de, kitap sayfasında bildirim.js olmasa da kart çıkar.
   Ses ve titreşim telefon bildiriminden gelir, kart sessizdir. "… dakika kaldı" kartı vakit girene, "vakti girdi" kartı 10 dakika geçene dek
   ya da ✕'e basılana dek durur; kapatılan başka sayfada yeniden çıkmaz (hp_nkart) ve telefondaki bildirimi de kalkar. */
(function () {
  "use strict";
  if (window.top !== window || window.HPNamazKart || /[?&]onizleme=/.test(location.search)) return;
  var V = [["imsak", "İmsak"], ["gunes", "Güneş"], ["ogle", "Öğle"], ["ikindi", "İkindi"], ["aksam", "Akşam"], ["yatsi", "Yatsı"]], DK = 60000, SURE = 10 * DK;
  var oku = function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  var iki = function (n) { return (n < 10 ? "0" : "") + n; };
  var kart = null, acik = "";

  /* şu anda gösterilecek uyarı; birden çoksa en son geleni */
  function simdiki(now) {
    var a = oku("hp_bild2"), y = oku("ko_dyer"), L = oku("ko_dvakit"), son = null; if (!a || !a.namaz || !y || !L || oku("ko_dvakitYer") !== y.id) return null;
    var kapali = oku("hp_nkart") || {};
    [0, 1].forEach(function (ileri) {   /* yarın: gece yarısından hemen sonraki vaktin "kaldı" uyarısı bu akşama düşebilir */
      var d = new Date(now); d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + ileri);
      var g = iki(d.getDate()) + "." + iki(d.getMonth() + 1) + "." + d.getFullYear(), S = L[g]; if (!S) return;
      V.forEach(function (v, i) {
        var n = a.namaz[v[0]], m = /^(\d{1,2}):(\d{2})/.exec(S[i] || ""); if (!n || !m) return;
        var t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), +m[1], +m[2]).getTime(), once = (+n.once || 0) * DK, gunes = v[0] === "gunes", saat = iki(+m[1]) + ":" + m[2];
        var ekle = function (id, bas, bit, yazi, alt) { if (now >= bas && now < bit && !kapali[id] && (!son || bas > son.bas)) son = { id: id, bas: bas, yazi: yazi, alt: alt, etiket: "hp-nv:" + Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) }; };
        if (n.ac && !gunes) ekle(v[0] + g, t, t + SURE, v[1] + " vakti girdi", "Saat " + saat);
        if (once > 0) { var kal = Math.ceil((t - now) / DK) + " dakika kaldı"; ekle(v[0] + "on" + g, t - once, t, gunes ? "Sabah namazının çıkmasına " + kal : v[1] + " vaktine " + kal, (gunes ? "Güneş " : "Vakit ") + saat); }
      });
    });
    return son;
  }
  function kapat(x) {
    var K = oku("hp_nkart") || {}, Y = {}, s = Date.now(); Object.keys(K).forEach(function (k) { if (s - K[k] < 2 * 864e5) Y[k] = K[k]; }); Y[x.id] = s;
    try { localStorage.setItem("hp_nkart", JSON.stringify(Y)); } catch (e) {}
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) {
      return r && r.getNotifications && r.getNotifications({ tag: x.etiket }).then(function (B) { B.forEach(function (b) { b.close(); }); });
    }).catch(function () {});
    bak();
  }
  function bak() {
    if (document.hidden || !document.body) return;
    var x = simdiki(Date.now());
    if (!x) { if (kart) kart.remove(); kart = null; acik = ""; return; }
    var k = document.documentElement.getAttribute("data-theme") === "dark";
    if (!kart || acik !== x.id) {
      if (kart) kart.remove();
      kart = document.createElement("div"); kart.id = "hpNamazKart"; kart.setAttribute("role", "status"); acik = x.id;
      kart.innerHTML = '<span aria-hidden="true" style="font-size:26px;line-height:1">🕌</span><span style="flex:1;min-width:0"><b style="display:block;font-size:16px"></b><small style="display:block;font-size:13px;opacity:.75"></small></span>' +
        '<button type="button" aria-label="Kapat" style="flex:none;width:44px;height:44px;margin:0;padding:0;border:0;background:transparent;color:inherit;font:400 20px/1 system-ui,sans-serif;cursor:pointer">✕</button>';
      /* karta dokununca alttaki kitap sayfası çevrilmesin */
      ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "click", "dblclick"].forEach(function (o) { kart.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
      document.body.appendChild(kart);
    }
    kart.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(10px + env(safe-area-inset-top,0px));z-index:9998;box-sizing:border-box;width:min(420px,calc(100vw - 20px));display:flex;align-items:center;gap:12px;padding:8px 4px 8px 14px;border:2px solid #d9ad3f;border-radius:16px;box-shadow:0 6px 22px rgba(0,0,0,.32);font:400 15px/1.3 system-ui,sans-serif;text-align:left;" + (k ? "background:#22324a;color:#f1ece0" : "background:#fffdf8;color:#1f2a26");
    var b = kart.querySelector("b"), s = kart.querySelector("small"); if (b.textContent !== x.yazi) b.textContent = x.yazi; if (s.textContent !== x.alt) s.textContent = x.alt;
    kart.querySelector("button").onclick = function () { kapat(x); };
  }
  window.HPNamazKart = { bak: bak };
  if (document.body) bak(); else document.addEventListener("DOMContentLoaded", bak);
  setInterval(bak, 5000);
  document.addEventListener("visibilitychange", bak);
})();
