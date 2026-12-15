/* Hatim Panoları – okuma uygulaması: bildirimler, internetsiz okuma, okuma durumu.
   Okuma yerleri ana ekranı (oku/) ve okuma sayfası (kuran-oku/) birlikte kullanır.

   Bildirim: Gün başı (varsayılan 11:00) ve gün sonu (varsayılan 23:00). Yalnız o günün okunacak yerlerinden
   "Okudum" denmemiş olan varsa çıkar. Ayarlar okuma yerleri ana ekranındaki ⚙ Ayarlar'dan değiştirilir.
   Uygulama açıkken (arka planda bile) saat gelince bildirim gösterilir; kapalıyken Chrome'un "arka plan eşitleme"
   izniyle (ana ekrana yüklü uygulamada) telefon uygun gördüğü zamanlarda kontrol eder.

   İnternetsiz okuma: okuma sayfası, yazı tipleri, 30 cüzün metni ve Hizbü'l-Hakaik metni bir kez telefona indirilir;
   internet yokken de okunur. Haftada bir (internet varken) yenilenir. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return location.href.replace(/(panolar\/).*$/, "$1"); } })();
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var VARS = { basA: true, bas: "11:00", sonA: true, son: "23:00" };
  function ayar() { var o = {}; try { o = JSON.parse(LSg("hp_bild") || "{}") || {}; } catch (e) {} var a = {}; for (var k in VARS) a[k] = o[k] == null ? VARS[k] : o[k]; return a; }

  /* Okuma durumu: ana ekrandaki yerlerin anahtarları (hp_oku_yerler) + okuma sayfasının bıraktığı özet (ko_tk_ozet) */
  function durum() {
    var K = []; try { K = JSON.parse(LSg("hp_oku_yerler") || "[]") || []; } catch (e) {}
    var O = {}; try { O = JSON.parse(LSg("ko_tk_ozet") || "{}") || {}; } catch (e) {}
    var g = bugun();
    var Y = K.map(function (k) { var o = O[k]; return { ok: o && o.ok ? 1 : 0, e: o ? (o.e != null ? o.e : o.g) : 0 }; });
    return { g: g, Y: Y, okunmadi: Y.filter(function (y) { return !(y.ok && y.e >= g); }).length, toplam: Y.length, ayar: ayar(), ad: LSg("hp_oku_ad") || "" };
  }
  function durumYaz() {
    var d = durum();
    try { if (window.caches) caches.open("hp-durum").then(function (c) { return c.put(new Request(TABAN + "hp-durum.json"), new Response(JSON.stringify(d), { headers: { "Content-Type": "application/json" } })); }).catch(function () {}); } catch (e) {}
    return d;
  }
  /* Saat geldiyse ve okunmamış yer varsa bildirim (uygulama açıkken / arka plandayken) */
  function dk(s) { var m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : -1; }
  function kontrol() {
    var d = durumYaz(), a = d.ayar; if (!d.toplam || !d.okunmadi) return;
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    var n = new Date(), su = n.getHours() * 60 + n.getMinutes(), gitti = {}; try { gitti = JSON.parse(LSg("hp_bild_son") || "{}") || {}; } catch (e) {}
    [["bas", a.basA, a.bas], ["son", a.sonA, a.son]].forEach(function (x) {
      var t = dk(x[2]); if (!x[1] || t < 0 || su < t || gitti[x[0]] === d.g) return;
      if (x[0] === "bas" && a.sonA && su >= dk(a.son)) return;   /* gün sonu geçtiyse gün başı ayrıca gösterilmez */
      gitti[x[0]] = d.g; LSs("hp_bild_son", JSON.stringify(gitti));
      try { caches.open("hp-durum").then(function (c) { return c.put(new Request(TABAN + "hp-bild-son.json"), new Response(JSON.stringify(gitti))); }).catch(function () {}); } catch (e) {}
      goster(x[0], d.okunmadi);
    });
  }
  function goster(tur, n) {
    var bas = tur === "bas" ? "📖 Bugünkü okumanız bekliyor" : "🌙 Gün bitmeden okumanız bekliyor";
    var govde = (n > 1 ? n + " yeriniz" : "Yeriniz") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın.";
    var se = { body: govde, icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", tag: "hp-oku-" + tur, data: { url: TABAN + "oku/" } };
    if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { return r.showNotification(bas, se); }).catch(function () { try { new Notification(bas, se); } catch (e) {} });
    else try { new Notification(bas, se); } catch (e) {}
  }
  function arkaPlanKaydet() {
    if (!navigator.serviceWorker) return;
    navigator.serviceWorker.ready.then(function (r) {
      if (!r.periodicSync) return;
      return navigator.permissions.query({ name: "periodic-background-sync" }).then(function (s) {
        if (s.state === "granted") return r.periodicSync.register("hp-hatirlat", { minInterval: 60 * 60 * 1000 });
      });
    }).catch(function () {});
  }

  /* İnternetsiz okuma için dosyaların indirilmesi (haftada bir, internet varken, sessizce) */
  var INDIR_V = "2";
  function indir(zorla) {
    if (!window.caches || !navigator.onLine) return Promise.resolve(false);
    var son = +LSg("hp_indir_t") || 0;
    if (!zorla && LSg("hp_indir_v") === INDIR_V && Date.now() - son < 7 * 864e5) return Promise.resolve(true);
    var L = ["kuran-oku/", "oku/", "oku/manifest.webmanifest", "oku/bildirim.js", "oku/kitap.js", "ikon/okuma-192.png", "ikon/kitap-kuran.jpg", "ikon/kitap-hizb.jpg", "kuran-oku/veri/sure-bilgi.json",
      "kuran-oku/osman-taha-nur.woff2", "kuran-oku/osman-taha.woff2", "kuran-oku/scheherazade.woff2",
      "kuran-oku/veri/sureler.json", "evrad/hizb/metin.json?v=4"];
    for (var i = 1; i <= 30; i++) L.push("kuran-oku/veri/" + (i < 10 ? "0" : "") + i + ".json");
    return caches.open("hp-v1").then(function (c) {
      var hata = 0;
      return L.reduce(function (p, u) {
        return p.then(function () { return fetch(TABAN + u, { cache: "no-cache" }).then(function (r) { if (r.ok) return c.put(TABAN + u, r); hata++; }).catch(function () { hata++; }); });
      }, Promise.resolve()).then(function () { if (!hata) { LSs("hp_indir_v", INDIR_V); LSs("hp_indir_t", String(Date.now())); } return !hata; });
    }).catch(function () { return false; });
  }

  /* ⚙ Ayarlar penceresi (okuma yerleri ana ekranı) */
  function ayarPanel() {
    var a = ayar(), izin = "Notification" in window ? Notification.permission : "yok";
    var d = document.createElement("div"); d.className = "hpAyar";
    d.innerHTML = '<div class="hpAyarK" role="dialog" aria-modal="true"><h2>⚙ Ayarlar</h2>' +
      '<h3>🔔 Okuma hatırlatması</h3><p class="not">Yalnız o günün yerlerinden “Okudum” denmemiş olan varsa bildirim gelir.</p>' +
      '<label class="sat"><input type="checkbox" id="bBasA"' + (a.basA ? " checked" : "") + '><span>Gün başı</span><input type="time" id="bBas" value="' + a.bas + '"></label>' +
      '<label class="sat"><input type="checkbox" id="bSonA"' + (a.sonA ? " checked" : "") + '><span>Gün sonu</span><input type="time" id="bSon" value="' + a.son + '"></label>' +
      '<p class="not" id="bIzin">' + (izin === "granted" ? "✓ Bildirim izni verildi." : izin === "denied" ? "⚠ Bu telefonda bildirimler engellenmiş. Chrome ayarlarından bu site için bildirime izin verin." : izin === "yok" ? "⚠ Bu tarayıcı bildirim göstermiyor." : "Kaydet'e dokununca bildirim izni sorulur; “İzin ver” deyin.") + '</p>' +
      '<p class="not">Uygulama kapalıyken bildirimin gelmesi için okuma uygulaması ana ekrana yüklü olmalı. Telefon kontrolü kendi uygun gördüğü zamanlarda yaptığı için bildirim birkaç dakika gecikebilir.</p>' +
      '<h3>📥 İnternetsiz okuma</h3><p class="not" id="bIndir">' + (LSg("hp_indir_v") === INDIR_V ? "✓ Okuma yerleriniz telefona indirildi; internet yokken de okunur." : "Okuma yerleriniz internet varken kendiliğinden telefona indirilir.") + '</p>' +
      '<button type="button" id="bIndirB" class="ikinci">Şimdi yeniden indir</button>' +
      '<div class="dg"><button type="button" id="bKaydet">Kaydet</button><button type="button" id="bKapat" class="ikinci">Kapat</button></div></div>';
    document.body.appendChild(d);
    var kapa = function () { d.remove(); };
    d.addEventListener("click", function (e) { if (e.target === d) kapa(); });
    d.querySelector("#bKapat").onclick = kapa;
    d.querySelector("#bIndirB").onclick = function () {
      var p = d.querySelector("#bIndir"); p.textContent = "İndiriliyor…";
      indir(true).then(function (ok) { p.textContent = ok ? "✓ İndirildi; internet yokken de okunur." : "⚠ İndirilemedi. İnternet bağlantınızı kontrol edin."; });
    };
    d.querySelector("#bKaydet").onclick = function () {
      var o = { basA: d.querySelector("#bBasA").checked, bas: d.querySelector("#bBas").value || VARS.bas, sonA: d.querySelector("#bSonA").checked, son: d.querySelector("#bSon").value || VARS.son };
      LSs("hp_bild", JSON.stringify(o)); LSs("hp_bild_son", null); durumYaz();
      var bitir = function () { arkaPlanKaydet(); kapa(); var t = document.createElement("div"); t.className = "hpTost"; t.textContent = "✓ Ayarlar kaydedildi"; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200); };
      if ((o.basA || o.sonA) && "Notification" in window && Notification.permission === "default") Notification.requestPermission().then(bitir, bitir);
      else bitir();
    };
  }
  var css = document.createElement("style");
  css.textContent = ".hpAyar{position:fixed;inset:0;z-index:80;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center}" +
    ".hpAyarK{background:var(--kart,#fff8ee);color:var(--ink,#1d2a24);width:100%;max-width:520px;border-radius:22px 22px 0 0;padding:16px 16px calc(16px + env(safe-area-inset-bottom));max-height:88vh;overflow:auto;font:16px/1.45 system-ui,sans-serif}" +
    ".hpAyarK h2{margin:0 0 6px;font-size:1.15rem;text-align:center}.hpAyarK h3{margin:14px 0 4px;font-size:1rem}" +
    ".hpAyarK .not{color:var(--soft,#6b5b45);font-size:.85rem;margin:4px 0}" +
    ".hpAyarK .sat{display:flex;align-items:center;gap:10px;padding:10px 4px;border-bottom:1px solid var(--cizgi,#e7cfa9);font-weight:650}" +
    ".hpAyarK .sat span{flex:1}.hpAyarK input[type=checkbox]{width:22px;height:22px}.hpAyarK input[type=time]{font:inherit;padding:6px 8px;border-radius:10px;border:1px solid var(--cizgi,#e7cfa9);background:var(--bg,#FCE8CF);color:inherit}" +
    ".hpAyarK button{font:inherit;font-weight:700;padding:12px;border-radius:12px;border:0;background:var(--yesil,#0f3d2e);color:#fff;cursor:pointer}" +
    ".hpAyarK button.ikinci{background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK #bIndirB{width:100%;margin-top:4px}.hpAyarK .dg{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}" +
    ".hpTost{position:fixed;left:50%;bottom:calc(30px + env(safe-area-inset-bottom));transform:translateX(-50%);background:rgba(201,162,74,.92);color:#2a1d06;padding:8px 16px;border-radius:999px;font:700 .9rem system-ui,sans-serif;z-index:90}";
  document.head.appendChild(css);

  window.HPBild = { durum: durum, durumYaz: durumYaz, kontrol: kontrol, indir: indir, ayarPanel: ayarPanel, arkaPlanKaydet: arkaPlanKaydet };
  window.hpDurumYaz = durumYaz;
  /* Açılışta ve dakikada bir */
  setTimeout(function () { kontrol(); arkaPlanKaydet(); }, 2500);
  setInterval(kontrol, 60000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kontrol(); });
  /* internetsiz okuma için arka planda indirme (açılıştan biraz sonra) */
  setTimeout(function () { if (LSg("hp_oku_ad") || LSg("hp_oku_link")) indir(false); }, 6000);
  addEventListener("online", function () { setTimeout(function () { indir(false); }, 3000); });
})();
