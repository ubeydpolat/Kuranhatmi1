/* Hatim Panoları – yayınlanan yenilik telefona çabuk gelsin.
   Uygulama arka planda açık kalınca sayfa yeniden açılmaz, eski sürüm günlerce ekranda durabilirdi. Uygulamaya dönülünce
   (yöneticide ekran açıkken dakikada bir de) sunucudaki sayfaya bakılır; değişmemişse sunucu kısa "aynı" cevabı verir.
   - Ana ekran (data-sayfa="ana"): açık pencere ve yazılan yazı yoksa kendiliğinden yenilenir.
   - Okuma sayfaları: okurken kendiliğinden YENİLENMEZ. Okuyucu yeni sürümü sonraki açılışta alır; yöneticiye
     (hp_key) dokununca yenileyen küçük bir düğme çıkar.
   - Zayıf bağlantıda telefondaki eski kopya açıldıysa ve henüz ekrana dokunulmadıysa bir kez yenilenir.
   - Panolar (data-sayfa="pano"): hiç kendiliğinden yenilenmez; yöneticiye yalnız düğme çıkar. Kayıt sürerken, bir yere
     yazı yazılmışken ya da kişi kartı açıkken düğme gizlidir.
   HPGuncelEk: yöneticide ayrıca bakılan dosyanın adresi (Risale'de açık kitabın metni). */
(function () {
  "use strict";
  var ben = document.currentScript, TUR = (ben && ben.getAttribute("data-sayfa")) || "", ANA = TUR === "ana", PANO = TUR === "pano";
  if (!window.fetch || !window.DOMParser || window.HP_PANO_ONIZ) return;
  var YON = false; try { YON = !!localStorage.getItem("hp_key"); } catch (e) {}
  if (PANO && !YON) return;
  var SAYFA = location.href.split(/[?#]/)[0], K = "hp_guncel_" + location.pathname;
  var temel = null, ekTemel = null, ekSaat = 0, sayfaSaat = Date.parse(document.lastModified) || 0, sonBak = 0, suruyor = false, sonraki = 0, dokundu = false, hazir = false;
  ["touchstart", "pointerdown", "keydown", "wheel"].forEach(function (o) { addEventListener(o, function () { dokundu = true; }, { passive: true, capture: true }); });

  function ozet(s) { for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return s.length + ":" + h; }
  /* Açık sayfa sunucudakiyle aynı mı: sunucudaki sayfanın bütün program ve biçim parçaları açık sayfada da bulunmalı */
  function parcalar(d) { return [].map.call(d.querySelectorAll("script,style"), function (e) { return (e.getAttribute("src") || "") + "|" + e.textContent; }); }
  function ayniMi(html) {
    var var_ = {}; parcalar(document).forEach(function (p) { var_[p] = 1; });
    return parcalar(new DOMParser().parseFromString(html, "text/html")).every(function (p) { return var_[p]; });
  }
  /* Sunucudaki dosyanın yayın saati. Bağlantı koparsa sw.js telefondaki eski kopyayı verir; o "yeni" sanılmasın */
  function saat(r) { return Date.parse(r.headers.get("last-modified")) || 0; }
  function al(u) { return fetch(u, { cache: "no-cache" }).then(function (r) { if (!r.ok || r.redirected) throw 0; return r; }); }
  /* Yeni sayfa telefondaki kopyaya da yazılır: yenilenirken bağlantı zayıflarsa yine yenisi açılır */
  function sakla(r) { return window.caches ? caches.open("hp-v1").then(function (c) { return c.put(SAYFA, r); }).catch(function () {}) : Promise.resolve(); }

  /* Panolarda: süren kayıtlar ve elle yazılıp henüz kaydedilmemiş kutular */
  var suren = 0, yazilan = [];
  if (PANO) {
    var asil = window.fetch;
    window.fetch = function (u, o) {
      var p = asil.apply(window, arguments);
      if (o && /^post$/i.test(o.method || "")) { suren++; var b = function () { suren--; }; p.then(b, b); }
      return p;
    };
    addEventListener("input", function (e) { var t = e.target; if (t && yazilan.indexOf(t) < 0) yazilan.push(t); }, true);
  }
  function kayitVar() {
    if (!PANO) return false;
    yazilan = yazilan.filter(function (t) { return t.isConnected; });
    return suren > 0 || !!(window.HPKayitBekliyor && window.HPKayitBekliyor()) || !!(window.HPSayfaKayit && window.HPSayfaKayit()) ||
      yazilan.some(function (t) { return t.getClientRects().length && (t.isContentEditable || String(t.value || "").trim()); });
  }
  function mesgul() {
    if (kayitVar()) return true;
    var a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e && e !== document.documentElement; e = e.parentElement)
      if (getComputedStyle(e).position === "fixed") return true;   /* açık pencere ya da menü */
    return false;
  }
  function yenile(iz) { try { sessionStorage.setItem(K, iz); } catch (e) { return; } location.reload(); }
  /* Okuma sayfasında yenilenince aynı yerden devam: ekranın ortasındaki mushaf/kitap sayfası ve o sayfadaki oran */
  function yerSakla() {
    if (ANA || PANO) return;
    var L = document.querySelectorAll(".sayfa"), orta = innerHeight / 2;
    for (var i = 0; i < L.length; i++) { var b = L[i].getBoundingClientRect(); if (b.top <= orta && b.bottom > orta) { try { sessionStorage.setItem(K + "_yer", JSON.stringify([location.search, i, (orta - b.top) / b.height])); } catch (e) {} return; } }
  }
  function yereDon() {
    var y = null; try { y = JSON.parse(sessionStorage.getItem(K + "_yer")); sessionStorage.removeItem(K + "_yer"); } catch (e) {}
    if (!y || y[0] !== location.search) return;
    var bas = Date.now(), z = setInterval(function () {   /* metin ve yazı tipleri yerleşene kadar; dokunulursa bırakılır */
      if (dokundu || Date.now() - bas > 5000) { clearInterval(z); return; }
      var e = document.querySelectorAll(".sayfa")[y[1]]; if (!e) return;
      var b = e.getBoundingClientRect(), fark = b.top + y[2] * b.height - innerHeight / 2; if (Math.abs(fark) > 2) scrollTo(0, scrollY + fark);
    }, 200);
  }
  function dugme(iz) {
    if (!YON || document.getElementById("hpGuncel")) return;
    var d = document.createElement("div"), y = document.createElement("button"), x = document.createElement("button");
    d.id = "hpGuncel";
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;display:flex;align-items:center;background:#245e4a;border:1px solid #d9ad3f;border-radius:999px;box-shadow:0 4px 16px rgba(0,0,0,.3);white-space:nowrap";
    y.type = x.type = "button";
    y.style.cssText = x.style.cssText = "border:0;background:transparent;color:#fff;font:600 15px/1.2 system-ui,sans-serif;padding:12px 6px 12px 16px;cursor:pointer";
    x.style.padding = "12px 16px 12px 10px";
    y.textContent = "🔄 Yenilik geldi, yenile"; x.textContent = "✕"; x.setAttribute("aria-label", "Kapat");
    y.onclick = function () { if (kayitVar()) return uy(); yerSakla(); yenile(iz); }; x.onclick = function () { d.remove(); };
    d.appendChild(y); d.appendChild(x);
    /* küçük pencerelerin düğmelerini örtmesin; tam sayfa açılan Bildirimler, kitap menüsü gibi yerlerde görünür */
    var uy = function () { d.style.display = mesgul() && !document.querySelector(".yonK,.kpanel") || document.querySelector(".yonSoru,.hpSoru") ? "none" : "flex"; };
    uy(); document.body.appendChild(d);
    var z = setInterval(function () { if (d.isConnected) uy(); else clearInterval(z); }, 700);
  }
  /* neden: "acilis" | "donus" | "sure" */
  function yeniVar(iz, neden) {
    var denendi = null; try { denendi = sessionStorage.getItem(K); } catch (e) {}
    if (denendi !== iz && !document.hidden && !PANO && ((neden === "acilis" && !dokundu) || (ANA && neden === "donus")) && !mesgul()) return yenile(iz);
    if (denendi !== iz) dugme(iz);
  }
  function bak(neden) {
    if (suruyor || document.hidden || navigator.onLine === false) return;
    var kalan = sonBak + 20000 - Date.now();
    if (kalan > 0) { if (YON) { clearTimeout(sonraki); sonraki = setTimeout(function () { bak("sure"); }, kalan + 50); } return; }   /* yönetici az önce baktıysa: süre dolunca yine bakılır */
    suruyor = true; sonBak = Date.now();
    var kopya;
    al(SAYFA).then(function (r) { if (saat(r) < sayfaSaat) throw 0; kopya = r.clone(); return r.text(); }).then(function (t) {
      var ilk = temel === null, eski = ilk ? !ayniMi(t) : t !== temel;
      if (eski) return sakla(kopya).then(function () { yeniVar(ozet(t), neden); });
      temel = t; sayfaSaat = Math.max(sayfaSaat, saat(kopya));
      var ek = YON && window.HPGuncelEk;
      if (ek) return al(ek).then(function (r) { if (saat(r) < ekSaat) throw 0; ekSaat = saat(r); return r.text(); }).then(function (m) {
        var o = ozet(m); if (ekTemel === null) ekTemel = o; else if (o !== ekTemel) dugme(o);
      });
    }).catch(function () {}).then(function () { suruyor = false; });
  }
  yereDon();
  addEventListener("load", function () { setTimeout(function () { hazir = true; bak("acilis"); }, 4000); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && hazir) bak("donus"); });
  addEventListener("pageshow", function (e) { if (e.persisted) bak("donus"); });
  if (YON) setInterval(function () { bak("sure"); }, 60000);
})();
