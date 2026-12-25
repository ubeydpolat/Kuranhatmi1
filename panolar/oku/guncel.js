/* Hatim Panoları – yayınlanan yenilik telefona çabuk gelsin.
   Uygulama arka planda açık kalınca sayfa yeniden açılmaz, eski sürüm günlerce ekranda durabilirdi. Uygulamaya dönülünce
   (yöneticide ekran açıkken dakikada bir de) sunucudaki sayfaya bakılır; değişmemişse sunucu kısa "aynı" cevabı verir.
   - Ana ekran (data-sayfa="ana"): açık pencere ve yazılan yazı yoksa kendiliğinden yenilenir.
   - Okuma sayfaları: okurken kendiliğinden YENİLENMEZ. Okuyucu yeni sürümü sonraki açılışta alır; yöneticiye
     (hp_key) dokununca yenileyen küçük bir düğme çıkar.
   - Zayıf bağlantıda telefondaki eski kopya açıldıysa ve henüz ekrana dokunulmadıysa bir kez yenilenir.
   - Panolar (data-sayfa="pano"): hiç kendiliğinden yenilenmez; yöneticiye yalnız düğme çıkar. Kayıt sürerken, bir yere
     yazı yazılmışken ya da kişi kartı açıkken düğme gizlidir.
   - Düğmenin yanındaki "Ne değişti?" yalnız yöneticide çıkar: degisiklik.json yönetici işlerini ve henüz "Göster"
     denmemiş yenilikleri de içerir, okuyucuya gösterilmez. Altında, karar bekleyen yenilik kartları (yenilik.json)
     "Göster / Gösterme" ile sorulur; Bildirimler → Bekleyenler'deki sorunun aynısıdır, karar aynı yere yazılır.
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

  var cek = window.fetch.bind(window);   /* bu dosyanın kendi istekleri "süren kayıt" sayılmaz */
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
  /* Ne değişti?: sayfa açıldığında listede olmayan satırlar. Açılıştaki liste alınamadıysa sayfanın yayın saatinden sonrakiler */
  var LISTE = ben && ben.src ? new URL("degisiklik.json", ben.src).href : "", bilinen = null;
  function listeAl() { return al(LISTE).then(function (r) { return r.json(); }); }
  function anahtar(s) { return s.t + "|" + s.y; }
  function yeniler() {
    return listeAl().then(function (L) {
      return L.filter(function (s) { return bilinen ? !bilinen[anahtar(s)] : Date.parse(s.t + ":00+03:00") > sayfaSaat; });
    });
  }
  /* Okuyuculara gösterilsin mi? (yonetici.js: ynBekleyen, ynYaz ile aynı kayıt) */
  function sunucu(b) {
    return cek((window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec",
      { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { return r.json(); });
  }
  function kararSakla(yn) { try { localStorage.setItem("hp_yn_acik", JSON.stringify(yn)); } catch (e) {} }
  function bekleyenler() {
    return Promise.all([al(new URL("yenilik.json", LISTE).href).then(function (r) { return r.json(); }), sunucu({ op: "okuAyar" })]).then(function (s) {
      if (!s[1] || !s[1].yn) throw 0;
      kararSakla(s[1].yn);
      return s[0].filter(function (x) { return !x.eski && !s[1].yn[x.id]; }).reverse();
    });
  }
  var kararS = 0;   /* sunucuya yazılmakta olan karar */
  function kararSor(x) {
    var w = document.createElement("div"), b = document.createElement("b"), a = document.createElement("div"), r = document.createElement("div"), m = document.createElement("div");
    b.textContent = (x.s ? x.s + " " : "") + x.y; a.textContent = x.alt || ""; a.style.opacity = ".85";
    r.style.cssText = "display:flex;gap:8px;margin-top:8px"; m.style.cssText = "margin-top:6px;color:#f3d68a"; m.setAttribute("role", "status");
    var D = [["Göster", 1], ["Gösterme", 0]].map(function (y) {
      var g = document.createElement("button"); g.type = "button"; g.textContent = y[0]; g.setAttribute("aria-label", x.y + ": " + y[0]);
      g.style.cssText = "flex:1;min-height:44px;margin:0;border-radius:12px;border:1px solid #d9ad3f;font:600 15px/1.2 system-ui,sans-serif;cursor:pointer;" + (y[1] ? "background:#f3d68a;color:#173a31" : "background:transparent;color:#fff");
      g.onclick = function () {
        D.forEach(function (z) { z.disabled = true; }); m.textContent = "Kaydediliyor…"; kararS++;
        var hata = function (h) { m.textContent = h; D.forEach(function (z) { z.disabled = false; }); }, k = ""; try { k = localStorage.getItem("hp_key"); } catch (e) {}
        sunucu({ op: "okuAyarYenilik", id: x.id, ac: y[1], k: k }).then(function (j) {
          if (!j || !j.ok) return hata(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : "Kaydedilemedi, tekrar deneyin.");
          kararSakla(j.yn); r.remove(); m.textContent = y[1] ? "✓ Okuyuculara gösterilecek" : "✓ Gösterilmeyecek";
          dispatchEvent(new Event("hp-yenilik"));   /* Bildirimler açıksa oradaki soru da kalkar */
        }).catch(function () { hata("Bağlantı kurulamadı, tekrar deneyin."); }).then(function () { kararS--; });
      };
      r.appendChild(g); return g;
    });
    w.appendChild(b); w.appendChild(a); w.appendChild(r); w.appendChild(m); w.style.cssText = "padding:10px 0;white-space:normal;overflow-wrap:anywhere"; return w;
  }
  function dugme(iz) {
    if (!YON || document.getElementById("hpGuncel")) return;
    var d = document.createElement("div"), y = document.createElement("button"), x = document.createElement("button"),
      n = document.createElement("button"), sr = document.createElement("div"), ls = document.createElement("div"), acik = false;
    d.id = "hpGuncel";
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;box-sizing:border-box;max-width:calc(100vw - 16px);background:#245e4a;color:#fff;border:1px solid #d9ad3f;border-radius:24px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:400 15px/1.45 system-ui,sans-serif;text-align:left";
    sr.style.cssText = "display:flex;align-items:center;justify-content:center;white-space:nowrap";
    ls.style.cssText = "display:none;max-height:45vh;overflow-y:auto;overscroll-behavior:contain;padding:14px 18px 10px;border-bottom:1px solid rgba(217,173,63,.6)";
    y.type = x.type = n.type = "button";
    y.style.cssText = x.style.cssText = n.style.cssText = "border:0;background:transparent;color:#fff;font:600 14px/1.2 system-ui,sans-serif;padding:14px 8px 14px 14px;cursor:pointer";
    n.style.padding = "14px 8px"; n.style.color = "#f3d68a"; n.style.textDecoration = "underline"; n.style.textUnderlineOffset = "3px"; x.style.padding = "14px 14px 14px 8px";
    y.textContent = "🔄 Yenilik geldi, yenile"; n.textContent = "Ne değişti?"; x.textContent = "✕"; x.setAttribute("aria-label", "Kapat"); n.setAttribute("aria-expanded", "false");
    y.onclick = function () { if (kararS) return; if (kayitVar()) return uy(); yerSakla(); yenile(iz); }; x.onclick = function () { d.remove(); };
    var satir = function (m, soluk) { var p = document.createElement("div"); p.textContent = m; p.style.cssText = "padding:7px 0;white-space:normal;overflow-wrap:anywhere" + (soluk ? ";opacity:.85" : ""); ls.appendChild(p); return p; };
    var CIZGI = "1px solid rgba(255,255,255,.18)";
    n.onclick = function () {
      acik = !acik; ls.style.display = acik ? "block" : "none"; d.style.width = acik ? "min(420px, calc(100vw - 16px))" : "";
      n.textContent = acik ? "Gizle" : "Ne değişti?"; n.setAttribute("aria-expanded", String(acik));
      if (!acik) return;
      ls.textContent = ""; satir("Bakılıyor…", 1);
      var sira = {}; ls._sira = sira;   /* kapatılıp yeniden açılırsa eski cevap yazılmaz */
      yeniler().then(function (L) {
        if (ls._sira !== sira) return;
        ls.textContent = "";
        if (!L.length) satir("Bu yenilik için açıklama yazılmamış.", 1);
        L.forEach(function (s, i) { var p = satir(s.y); if (i) p.style.borderTop = CIZGI; });
        return bekleyenler().then(function (B) {
          if (ls._sira !== sira || !B.length) return;
          var h = satir("Okuyuculara gösterilsin mi?"); h.style.cssText += ";margin-top:8px;padding-top:12px;border-top:1px solid rgba(217,173,63,.6);font-weight:700;color:#f3d68a";
          B.forEach(function (x, i) { var w = kararSor(x); if (i) w.style.borderTop = CIZGI; ls.appendChild(w); });
        }, function () { if (ls._sira === sira) satir("Okuyuculara gösterme soruları alınamadı; Bildirimler → Bekleyenler'den bakabilirsiniz.", 1); });
      }).catch(function () { if (ls._sira !== sira) return; ls.textContent = ""; satir("Liste alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin.", 1); });
    };
    sr.appendChild(y); sr.appendChild(n); sr.appendChild(x); d.appendChild(ls); d.appendChild(sr);
    /* liste kaydırılırken alttaki kitap sayfası çevrilmesin */
    ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "wheel", "click"].forEach(function (o) { d.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    /* küçük pencerelerin düğmelerini örtmesin; tam sayfa açılan Bildirimler, kitap menüsü gibi yerlerde görünür */
    var uy = function () { d.style.display = acik && !kayitVar() ? "block" : mesgul() && !document.querySelector(".yonK,.kpanel") || document.querySelector(".yonSoru,.hpSoru") ? "none" : "block"; };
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
      if (YON && !bilinen && LISTE) listeAl().then(function (L) { var B = {}; L.forEach(function (s) { B[anahtar(s)] = 1; }); bilinen = B; }).catch(function () {});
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
