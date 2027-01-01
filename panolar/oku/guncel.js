/* Hatim Panoları – yayınlanan yenilik telefona çabuk gelsin.
   Uygulama arka planda açık kalınca sayfa yeniden açılmaz, eski sürüm günlerce ekranda durabilirdi. Uygulamaya dönülünce
   (yöneticide ekran açıkken dakikada bir de) sunucudaki sayfaya bakılır; değişmemişse sunucu kısa "aynı" cevabı verir.
   - Yenilik sorulmadan uygulanır (kullanıcının isteği, 2026-12-27: "Yenilik var · Şimdi uygula" bildirimi kaldırıldı). Okuyan ya da
     iş yapan kesilmesin diye uygun an beklenir; o an gelmezse sayfa bir sonraki açılışında zaten yenisiyle gelir:
     · Her sayfada: yeni açılmış ve henüz ekrana dokunulmamışsa.
     · Ana ekran (data-sayfa="ana"): uygulamaya dönülünce; yöneticide ayrıca ekran açıkken 15 saniye dokunulmamışsa.
     · Okuma sayfaları ve panolar (data-sayfa="pano"), yalnız yöneticide: uygulamadan en az 1 dakika ayrılıp dönülünce ve dönünce
       henüz dokunulmadıysa. Okuma sayfası aynı yerden açılır. Önde kesintisiz okurken yenilenmez.
     · Açık pencere, yazılan yazı, panoda süren kayıt, okuyanın ses kaydı (seskayit.js), sayfada duran okuyuş sonucu ve (yöneticide) çalan sesli okuma varken hiç yenilenmez.
   - Haber (yalnız yöneticide): uygulanan ve henüz görülmemiş satırlar "✓ 2 yenilik uygulandı · İçeriğini göster · ✕" diye çıkar;
     içeriği açılana ya da ✕ denene kadar her sayfada durur. Okuyucuya gösterilmez: degisiklik.json yönetici işlerini ve henüz
     duyurulmamış yenilikleri de içerir.
   - Açık kitabın metni yenilenmeden önce telefondaki kopyaya da yazılır; yazılmazsa sw.js eski kopyayı açıyor, yenilik ilk
     yenilenmede görünmüyordu (2026-12-27).
   HPGuncelEk: yöneticide ayrıca bakılan dosyanın adresi (Risale'de açık kitabın metni). HPGuncelEkIlk: açılan kopyanın yazısı.
     Yeni olup olmadığına yazısı karşılaştırılarak bakılır: sunucu her yayında bütün dosyaların saatini yeniler, saate bakılınca
     değişmemiş kitap da yenilik sanılıyordu (2026-12-27). */
(function () {
  "use strict";
  var ben = document.currentScript, TUR = (ben && ben.getAttribute("data-sayfa")) || "", ANA = TUR === "ana", PANO = TUR === "pano";
  if (!window.fetch || !window.DOMParser || window.HP_PANO_ONIZ) return;
  var YON = false; try { YON = !!localStorage.getItem("hp_key"); } catch (e) {}
  if (PANO && !YON) return;
  /* satırlardaki "Oraya git" düğmesi */
  if (YON && ben && ben.src && !ANA && !window.HPGit) { var gs = document.createElement("script"); gs.src = new URL("git.js?v=20270101r", ben.src).href; document.head.appendChild(gs); }
  var SAYFA = location.href.split(/[?#]/)[0], K = "hp_guncel_" + location.pathname;
  var temel = null, ekTemel = null, ekSaat = 0, sayfaSaat = Date.parse(document.lastModified) || 0, sonBak = 0, suruyor = false, sonraki = 0, dokundu = false, sonDokunma = 0, gizlendi = 0, dondu = 0, ayrilik = 0, hazir = false;
  ["touchstart", "pointerdown", "keydown", "wheel"].forEach(function (o) { addEventListener(o, function () { dokundu = true; sonDokunma = Date.now(); }, { passive: true, capture: true }); });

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
    if (kayitVar() || window.HPSesKayit && HPSesKayit.acik()) return true;
    if (document.querySelector(".okyP.perde, #ezL")) return true;   /* okuyuşun yanlışları sayfada işaretli (okuyus.js, ezber.js): kutu alttadır, ekranın ortasına bakınca görülmez. Yenilenince sonuç kayboluyordu (kullanıcı bildirdi, 01.01.2027) */
    var a = document.activeElement;
    if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
    for (var e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e && e !== document.documentElement; e = e.parentElement)
      if (getComputedStyle(e).position === "fixed") return true;   /* açık pencere ya da menü */
    return false;
  }
  /* sesli okuma çalıyor mu (oku/ses.js) */
  function calan() { try { return !!(window.HPSes && HPSes.durum() && !HPSes.al().paused); } catch (e) { return false; } }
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
  var LISTE = ben && ben.src ? new URL("degisiklik.json", ben.src).href : "";
  function listeAl() { return al(LISTE).then(function (r) { return r.json(); }); }
  function anahtar(s) { return s.t + "|" + s.y; }
  /* Yöneticinin gördüğü satırların özetleri. İlk açılışta liste sessizce kaydedilir; eski satırlar yenilik sayılmaz */
  var GORULEN = "hp_guncel_gorulen";
  function gorulen() { try { return JSON.parse(localStorage.getItem(GORULEN)); } catch (e) { return null; } }
  function goruldu(L) { try { localStorage.setItem(GORULEN, JSON.stringify(L.slice(0, 120).map(function (s) { return ozet(anahtar(s)); }))); } catch (e) {} }
  function gorulmeyen(L) { var G = gorulen(); return G ? L.slice(0, 60).filter(function (s) { return G.indexOf(ozet(anahtar(s))) < 0; }) : []; }
  /* Kendiliğinden uygulanan son yenilik: { t: saat, iz }; aynı kitap metni 15 dakika içinde ikinci kez uygulanmasın */
  var UYG = "hp_guncel_uyg", bekleyen = null, suruyorUyg = false;   /* bekleyen: uygulanmak için uygun anı bekleyen yeniliğin izi */
  function sonUygulanan() { try { var u = JSON.parse(sessionStorage.getItem(UYG)); return u && Date.now() - u.t < 900000 ? u.iz : null; } catch (e) { return null; } }
  /* açık kitabın yeni metni, sayfanın istediği sürümlü adresle telefondaki kopyaya yazılır */
  function ekTazele() {
    if (!window.HPGuncelEk || !window.caches) return Promise.resolve();
    var adres = new URL(window.HPGuncelEk, location.href).href;
    return Promise.all([al(adres), caches.open("hp-v1")]).then(function (x) {
      return x[1].keys(adres, { ignoreSearch: true }).then(function (Q) { return Promise.all(Q.map(function (q) { return x[1].put(q, x[0].clone()); })); });
    });
  }
  function uygunMu(neden) {
    if (document.hidden || mesgul()) return false;
    if (!YON) return (neden === "acilis" && !dokundu) || (ANA && neden === "donus");
    if (calan()) return false;
    if (!dokundu && neden === "acilis") return true;
    if (ANA) return neden === "donus" || Date.now() - Math.max(sonDokunma, dondu) > 15000;
    return neden === "donus" && ayrilik >= 60000 && sonDokunma < dondu;
  }
  function uygula(neden) {
    if (!bekleyen || suruyorUyg || !uygunMu(neden)) return;
    suruyorUyg = true;
    var iz = bekleyen, bitti = false, son = function () {
      if (bitti) return; bitti = true; suruyorUyg = false;
      if (!uygunMu(neden)) return;   /* metin alınırken dokunuldu, pencere açıldı ya da kayıt başladı: sonraki uygun ana kalır */
      try { sessionStorage.setItem(UYG, JSON.stringify({ t: Date.now(), iz: iz })); } catch (e) {}
      bekleyen = null; yerSakla(); yenile(iz);
    };
    setTimeout(son, 4000);   /* zayıf bağlantıda beklenmez */
    (YON ? ekTazele() : Promise.resolve()).then(son, son);
  }
  /* bildirim ve pencere üstünde kaydırırken alttaki kitap sayfası çevrilmesin */
  function yalit(e) { ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "wheel", "click"].forEach(function (o) { e.addEventListener(o, function (x) { x.stopPropagation(); }, { passive: true }); }); }
  function dugmeYap(yazi, stil, f) { var b = document.createElement("button"); b.type = "button"; b.textContent = yazi; b.style.cssText = "margin:0;border:0;background:transparent;cursor:pointer;min-height:44px;" + stil; b.onclick = f; return b; }
  /* Uygulanan satırları (L) gösteren pencere (dialog: telefonun geri tuşu da kapatır) */
  function icerik(L) {
    var k = document.documentElement.getAttribute("data-theme") === "dark", d = document.createElement("dialog"), h = document.createElement("div"), ls = document.createElement("div"), r = document.createElement("div");
    var cizgi = "1px solid " + (k ? "rgba(255,255,255,.14)" : "#e8dcc2"), yazi = "font:600 15px/1.2 system-ui,sans-serif;flex:1;border-radius:12px;";
    d.style.cssText = "position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(400px,calc(100vw - 32px));max-height:70vh;padding:0;overflow:hidden;border-radius:18px;border:1px solid #d9ad3f;box-shadow:0 8px 32px rgba(0,0,0,.35);font:400 15px/1.45 system-ui,sans-serif;text-align:left;" + (k ? "background:#22324a;color:#f1ece0" : "background:#fffdf8;color:#1f2a26");
    h.textContent = "Uygulanan yenilikler"; h.style.cssText = "padding:14px 18px 10px;font-weight:700;font-size:16px";
    ls.style.cssText = "max-height:calc(70vh - 118px);overflow-y:auto;overscroll-behavior:contain;padding:0 18px"; r.style.cssText = "display:flex;gap:8px;padding:12px 14px 14px";
    var satir = function (s) {
      var p = document.createElement("div"), g = window.HPGit && HPGit.dugme(s.git, function () { d.close(); }); p.textContent = s.y; p.style.cssText = "padding:9px 0;overflow-wrap:anywhere;border-top:" + cizgi; ls.appendChild(p);
      if (g) { g.style.cssText = "display:block;margin:6px 0 2px;min-height:44px;padding:8px 14px;border-radius:12px;border:2px solid #d9ad3f;cursor:pointer;font:700 15px/1.2 system-ui,sans-serif;" + (k ? "background:rgba(217,173,63,.16);color:#f3d68a" : "background:#fbf0d6;color:#245e4a"); p.appendChild(g); }
    };
    r.appendChild(dugmeYap("Kapat", yazi + "color:inherit;border:" + cizgi, function () { d.close(); }));
    d.setAttribute("aria-label", h.textContent); d.appendChild(h); d.appendChild(ls); d.appendChild(r); yalit(d);
    d.addEventListener("close", function () { d.remove(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });   /* dışına dokunma */
    L.forEach(satir);
    document.body.appendChild(d); d.showModal();
  }
  /* Alttaki şerit; D: düğmeler, kapatF: ✕, bitti(): başka sayfada kapatıldıysa true */
  function serit(yazi, D, kapatF, bitti) {
    var d = document.createElement("div"); d.id = "hpGuncel";
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;box-sizing:border-box;width:max-content;max-width:calc(100vw - 12px);align-items:center;justify-content:center;white-space:nowrap;padding:0 4px 0 14px;border:1px solid #d9ad3f;border-radius:23px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:600 13px/1.2 system-ui,sans-serif;background:#fffdf8;color:#245e4a";
    var n = document.createElement("span"), stil = "font:600 13px/1.2 system-ui,sans-serif;padding:0 7px;text-decoration:underline;text-underline-offset:3px;color:#8a5a00;";
    n.textContent = yazi; n.style.marginRight = "5px"; d.appendChild(n);
    D.forEach(function (x) { d.appendChild(dugmeYap(x[0], stil, x[1])); });
    var x = dugmeYap("✕", "font:600 15px/1 system-ui,sans-serif;color:inherit;min-width:36px;padding:0", function () { kapatF(); d.remove(); });
    x.setAttribute("aria-label", "Kapat"); d.appendChild(x); yalit(d);
    /* küçük pencerelerin düğmelerini örtmesin; tam sayfa açılan Bildirimler, kitap menüsü gibi yerlerde görünür */
    var uy = function () { d.style.display = mesgul() && !document.querySelector(".yonK,.kpanel") || document.querySelector(".yonSoru,.hpSoru") ? "none" : "flex"; };
    uy(); document.body.appendChild(d);
    var z = setInterval(function () {
      if (!d.isConnected) return clearInterval(z);
      if (bitti()) return d.remove();
      uy();
    }, 700);
    return d;
  }
  var uygulanan = null;
  function uygulandi(L) {
    var Y = gorulmeyen(L);
    if (!gorulen()) goruldu(L);
    if (!Y.length) return;
    if (uygulanan && uygulanan.isConnected) { if (uygulanan.sayi === Y.length) return; uygulanan.remove(); }
    var tamam = function () { goruldu(L); };
    var d = uygulanan = serit("✓ " + (Y.length > 1 ? Y.length + " yenilik" : "Yenilik") + " uygulandı", [["İçeriğini göster", function () { icerik(Y); tamam(); d.remove(); }]],
      tamam, function () { return !gorulmeyen(L).length; });
    d.sayi = Y.length;
  }
  /* neden: "acilis" | "donus" | "sure" */
  function yeniVar(iz, neden) {
    var denendi = null; try { denendi = sessionStorage.getItem(K); } catch (e) {}
    if (denendi === iz) return;
    bekleyen = iz; uygula(neden);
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
      return (ek ? al(ek).then(function (r) { if (saat(r) < ekSaat) throw 0; ekSaat = saat(r); return r.text(); }).then(function (m) {
        var o = ozet(m); if (ekTemel !== null) { if (o !== ekTemel) yeniVar(o, neden); return; }
        var ayni = sonUygulanan() === o;
        return Promise.resolve(window.HPGuncelEkIlk).then(function (a) {
          ekTemel = o; window.HPGuncelEkIlk = null;
          if (a && !ayni && ozet(a) !== o && ekSaat > (window.HPGuncelEkSaat || 0)) yeniVar(o, neden);   /* telefondaki eski kopya açılmış */
        });
      }).catch(function () {}) : Promise.resolve()).then(function () {   /* açıklama satırı yeniliğin kendisinden bir iki dakika sonra da gelebilir: liste her bakışta sorulur */
        if (YON && LISTE && !bekleyen) return listeAl().then(function (L) { uygulandi(L); });
      });
    }).catch(function () {}).then(function () { suruyor = false; });
  }
  yereDon();
  addEventListener("load", function () { setTimeout(function () { hazir = true; bak("acilis"); }, 4000); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { gizlendi = Date.now(); return; }
    dondu = Date.now(); ayrilik = gizlendi ? dondu - gizlendi : 0;
    if (hazir) { uygula("donus"); bak("donus"); }
  });
  addEventListener("pageshow", function (e) { if (e.persisted) bak("donus"); });
  if (YON) { setInterval(function () { bak("sure"); }, 60000); if (ANA) setInterval(function () { uygula("sure"); }, 3000); }
})();
