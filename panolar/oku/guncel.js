/* Hatim Panoları – yayınlanan yenilik telefona çabuk gelsin.
   Uygulama arka planda açık kalınca sayfa yeniden açılmaz, eski sürüm günlerce ekranda durabilirdi. Uygulamaya dönülünce
   (yöneticide ekran açıkken dakikada bir de) sunucudaki sayfaya bakılır; değişmemişse sunucu kısa "aynı" cevabı verir.
   - Ana ekran (data-sayfa="ana"): açık pencere ve yazılan yazı yoksa kendiliğinden yenilenir.
   - Okuma sayfaları: okurken kendiliğinden YENİLENMEZ. Okuyucu yeni sürümü sonraki açılışta alır; yöneticiye
     (hp_key) dokununca yenileyen küçük bir düğme çıkar.
   - Zayıf bağlantıda telefondaki eski kopya açıldıysa ve henüz ekrana dokunulmadıysa bir kez yenilenir.
   - Panolar (data-sayfa="pano"): hiç kendiliğinden yenilenmez; yöneticiye yalnız düğme çıkar. Kayıt sürerken, bir yere
     yazı yazılmışken ya da kişi kartı açıkken düğme gizlidir.
   - Bildirim: "Yenilik var · İçeriğini göster · Şimdi uygula · ✕". ✕ ile kapatılan yenilik bir daha bildirilmez (bütün
     sayfalarda); sayfa bir sonraki açılışında zaten yenisiyle gelir. Sonra yayınlanan başka yenilik yine bildirilir.
   - "İçeriğini göster" yalnız yöneticide çıkar: degisiklik.json yönetici işlerini ve henüz "Göster"
     denmemiş yenilikleri de içerir, okuyucuya gösterilmez.
   - Uygulandı haberi (yalnız yöneticide): yenilik kendiliğinden ya da başka bir yenilikle birlikte uygulanınca haber basılamadan
     siliniyor, kaybolmuş gibi geliyordu (2026-12-27). Uygulanan ve henüz görülmemiş satırlar "2 yenilik uygulandı · İçeriğini
     göster · ✕" diye çıkar; içeriği açılana ya da ✕ denene kadar her sayfada durur.
   - "Şimdi uygula"dan sonra (2026-12-27: "aynı yenilik mi, yenisi mi geldi" tereddüdü): basınca "Uygulanıyor…", açılınca açık renkli
     "✓ Uygulandı" çıkar; basarken listede olanlar için kendiliğinden kapanır. Hemen ardından gerçekten başka yenilik gelirse
     "Bir yenilik daha var" yazar. Açık kitabın metni yenilenmeden önce telefondaki kopyaya da yazılır; yazılmazsa sw.js eski
     kopyayı açıyor, aynı yenilik ikinci kez bildiriliyordu.
   HPGuncelEk: yöneticide ayrıca bakılan dosyanın adresi (Risale'de açık kitabın metni). HPGuncelEkIlk: açılan kopyanın yazısı.
     Yeni olup olmadığına yazısı karşılaştırılarak bakılır: sunucu her yayında bütün dosyaların saatini yeniler, saate bakılınca
     değişmemiş kitap için de "Yenilik var" çıkıyor, açıklaması bulunamıyordu (2026-12-27). */
(function () {
  "use strict";
  var ben = document.currentScript, TUR = (ben && ben.getAttribute("data-sayfa")) || "", ANA = TUR === "ana", PANO = TUR === "pano";
  if (!window.fetch || !window.DOMParser || window.HP_PANO_ONIZ) return;
  var YON = false; try { YON = !!localStorage.getItem("hp_key"); } catch (e) {}
  if (PANO && !YON) return;
  var SAYFA = location.href.split(/[?#]/)[0], K = "hp_guncel_" + location.pathname;
  var temel = null, ekTemel = null, ekSaat = 0, ekEski = 0, sayfaSaat = Date.parse(document.lastModified) || 0, sonBak = 0, suruyor = false, sonraki = 0, dokundu = false, hazir = false;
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
  /* Ne değişti?: sayfa açıldığında listede olmayan satırlar. Açılıştaki liste alınamadıysa sayfanın yayın saatinden sonrakiler */
  var LISTE = ben && ben.src ? new URL("degisiklik.json", ben.src).href : "", bilinen = null;
  function listeAl() { return al(LISTE).then(function (r) { return r.json(); }); }
  function anahtar(s) { return s.t + "|" + s.y; }
  /* L: yeni satırlar; son: hiç yoksa gösterilecek son değişiklikler. Kitabın metni telefondaki eski kopyadan açıldıysa o kopyadan sonrakiler de yenidir */
  function yeniler() {
    return listeAl().then(function (L) {
      return { son: L.slice(0, 3), L: L.filter(function (s) {
        var z = Date.parse(s.t + ":00+03:00");
        return bilinen ? !bilinen[anahtar(s)] || (ekEski && z > ekEski) : z > sayfaSaat;
      }) };
    });
  }
  /* Yöneticinin gördüğü satırların özetleri. İlk açılışta liste sessizce kaydedilir; eski satırlar yenilik sayılmaz */
  var GORULEN = "hp_guncel_gorulen";
  function gorulen() { try { return JSON.parse(localStorage.getItem(GORULEN)); } catch (e) { return null; } }
  function goruldu(L) { try { localStorage.setItem(GORULEN, JSON.stringify(L.slice(0, 120).map(function (s) { return ozet(anahtar(s)); }))); } catch (e) {} }
  function gorulmeyen(L) { var G = gorulen(); return G ? L.slice(0, 60).filter(function (s) { return G.indexOf(ozet(anahtar(s))) < 0; }) : []; }
  /* ✕ ile kapatılanlar: { t: kapatılan yayının saati, L: [sayfa + içerik özeti] }. Saat öteki sayfalar için, özet aynı içerik
     sonraki bir yayında yeniden gelirse diye */
  var KAPALI = "hp_guncel_kapali", gelen = null;   /* gelen: bildirilen son yenilik { iz, saat } */
  function kapali() { try { return JSON.parse(localStorage.getItem(KAPALI)) || {}; } catch (e) { return {}; } }
  function kapatildi(g) { var k = kapali(); return g.saat <= (k.t || 0) + 30000 || (k.L || []).indexOf(location.pathname + g.iz) >= 0; }
  function kapat(g) {
    var k = kapali(); k.t = Math.max(k.t || 0, g.saat); k.L = (k.L || []).concat(location.pathname + g.iz).slice(-40);
    try { localStorage.setItem(KAPALI, JSON.stringify(k)); } catch (e) {}
  }
  /* "Şimdi uygula"ya basıldığı an: { t: saat, iz: uygulanan, L: o an listede olan satırlar, g: "✓ Uygulandı" gösterildi }; 15 dakika geçerli */
  var UYG = "hp_guncel_uyg", basildi = false;
  function basilan() { try { var u = JSON.parse(sessionStorage.getItem(UYG)); return u && Date.now() - u.t < 900000 ? u : null; } catch (e) { return null; } }
  function basilanYaz(u) { try { sessionStorage.setItem(UYG, JSON.stringify(u)); } catch (e) {} }
  /* açık kitabın yeni metni, sayfanın istediği sürümlü adresle telefondaki kopyaya yazılır */
  function ekTazele() {
    if (!window.HPGuncelEk || !window.caches) return Promise.resolve();
    var adres = new URL(window.HPGuncelEk, location.href).href;
    return Promise.all([al(adres), caches.open("hp-v1")]).then(function (x) {
      return x[1].keys(adres, { ignoreSearch: true }).then(function (Q) { return Promise.all(Q.map(function (q) { return x[1].put(q, x[0].clone()); })); });
    });
  }
  function uygula() {
    if (basildi || kayitVar()) return;
    basildi = true;
    var d = document.getElementById("hpGuncel"), u = { t: Date.now(), iz: gelen.iz, L: [] }, bos = function () {};
    if (d) { d.textContent = "Uygulanıyor…"; d.style.padding = "14px 18px"; }
    var bitti = false, son = function () {
      if (bitti) return; bitti = true; basildi = false;
      if (kayitVar()) { if (d) d.remove(); return; }   /* beklerken panoda kayıt başladı: haber yeniden çıkar */
      basilanYaz(u); yerSakla(); yenile(u.iz);
    };
    setTimeout(son, 4000);   /* zayıf bağlantıda beklenmez */
    Promise.all([ekTazele().catch(bos), listeAl().then(function (L) { u.L = L.slice(0, 60).map(function (s) { return ozet(anahtar(s)); }); }).catch(bos)]).then(son);
  }
  /* bildirim ve pencere üstünde kaydırırken alttaki kitap sayfası çevrilmesin */
  function yalit(e) { ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "wheel", "click"].forEach(function (o) { e.addEventListener(o, function (x) { x.stopPropagation(); }, { passive: true }); }); }
  function dugmeYap(yazi, stil, f) { var b = document.createElement("button"); b.type = "button"; b.textContent = yazi; b.style.cssText = "margin:0;border:0;background:transparent;cursor:pointer;min-height:44px;" + stil; b.onclick = f; return b; }
  /* Neyin değiştiğini anlatan pencere (dialog: telefonun geri tuşu da kapatır) */
  function icerik(uyg) {   /* uyg: uygulanmış satırlar; verilmezse bekleyen yenilik */
    var k = document.documentElement.getAttribute("data-theme") === "dark", d = document.createElement("dialog"), h = document.createElement("div"), ls = document.createElement("div"), r = document.createElement("div");
    var cizgi = "1px solid " + (k ? "rgba(255,255,255,.14)" : "#e8dcc2"), yazi = "font:600 15px/1.2 system-ui,sans-serif;flex:1;border-radius:12px;";
    d.style.cssText = "position:fixed;inset:0;margin:auto;box-sizing:border-box;width:min(400px,calc(100vw - 32px));max-height:70vh;padding:0;overflow:hidden;border-radius:18px;border:1px solid #d9ad3f;box-shadow:0 8px 32px rgba(0,0,0,.35);font:400 15px/1.45 system-ui,sans-serif;text-align:left;" + (k ? "background:#22324a;color:#f1ece0" : "background:#fffdf8;color:#1f2a26");
    h.textContent = uyg ? "Uygulanan yenilikler" : "Neler değişti?"; h.style.cssText = "padding:14px 18px 10px;font-weight:700;font-size:16px";
    ls.style.cssText = "max-height:calc(70vh - 118px);overflow-y:auto;overscroll-behavior:contain;padding:0 18px"; r.style.cssText = "display:flex;gap:8px;padding:12px 14px 14px";
    var satir = function (m) { var p = document.createElement("div"); p.textContent = m; p.style.cssText = "padding:9px 0;overflow-wrap:anywhere;border-top:" + cizgi; ls.appendChild(p); };
    r.appendChild(dugmeYap("Kapat", yazi + "color:inherit;border:" + cizgi, function () { d.close(); }));
    if (!uyg) r.appendChild(dugmeYap("Şimdi uygula", yazi + "background:#245e4a;color:#fff", function () { d.close(); uygula(); }));
    d.setAttribute("aria-label", h.textContent); d.appendChild(h); d.appendChild(ls); d.appendChild(r); yalit(d);
    d.addEventListener("close", function () { d.remove(); });
    d.addEventListener("click", function (e) { if (e.target === d) d.close(); });   /* dışına dokunma */
    if (uyg) uyg.forEach(function (s) { satir(s.y); }); else satir("Bakılıyor…");
    document.body.appendChild(d); d.showModal();
    if (uyg) return;
    yeniler().then(function (c) { ls.textContent = ""; if (!c.L.length) satir("Bu yeniliğin açıklaması henüz yazılmamış. Son değişiklikler:"); (c.L.length ? c.L : c.son).forEach(function (s) { satir(s.y); }); })
      .catch(function () { ls.textContent = ""; satir("Liste alınamadı. İnternet bağlantınızı kontrol edip tekrar deneyin."); });
  }
  /* Alttaki şerit; D: düğmeler, bitti(): başka sayfada kapatıldıysa true, acik: uygulanmış yenilik (bekleyenden ayırt edilsin diye açık renk) */
  function serit(yazi, D, kapatYazi, kapatF, bitti, acik) {
    var d = document.createElement("div"); d.id = "hpGuncel";
    d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:calc(84px + env(safe-area-inset-bottom,0px));z-index:9999;box-sizing:border-box;width:max-content;max-width:calc(100vw - 12px);align-items:center;justify-content:center;white-space:nowrap;padding:0 4px 0 14px;border:1px solid #d9ad3f;border-radius:23px;box-shadow:0 4px 16px rgba(0,0,0,.3);font:600 13px/1.2 system-ui,sans-serif;" + (acik ? "background:#fffdf8;color:#245e4a" : "background:#245e4a;color:#fff");
    var n = document.createElement("span"), stil = "font:600 13px/1.2 system-ui,sans-serif;padding:0 7px;text-decoration:underline;text-underline-offset:3px;color:" + (acik ? "#8a5a00;" : "#f3d68a;");
    n.textContent = yazi; n.style.marginRight = "5px"; d.appendChild(n);
    D.forEach(function (x) { d.appendChild(dugmeYap(x[0], stil, x[1])); });
    var x = dugmeYap("✕", "font:600 15px/1 system-ui,sans-serif;color:inherit;min-width:36px;padding:0", function () { kapatF(); d.remove(); });
    x.setAttribute("aria-label", kapatYazi); d.appendChild(x); yalit(d);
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
  var uygulanan = null;   /* "uygulandı" şeridi; bekleyen yenilik gelirse yerini ona bırakır */
  function dugme(iz, saati) {
    if (!YON) return;
    var g = { iz: iz, saat: saati };
    if (kapatildi(g)) return;
    gelen = g;
    if (uygulanan) { uygulanan.remove(); uygulanan = null; }
    if (document.getElementById("hpGuncel")) return;
    serit(basilan() ? "Bir yenilik daha var" : "Yenilik var", [["İçeriğini göster", function () { icerik(); }], ["Şimdi uygula", uygula]], "Kapat, bu yeniliği bir daha bildirme",
      function () { kapat(gelen); listeAl().then(goruldu).catch(function () {}); }, function () { return kapatildi(gelen); });
  }
  function uygulandi(L) {
    var u = basilan(), ilk = !!u && !u.g, Y = gorulmeyen(L);
    if (!gorulen()) goruldu(L);
    if (!Y.length && !ilk) return;
    if (uygulanan && uygulanan.isConnected) { if (uygulanan.sayi === Y.length) return; uygulanan.remove(); }
    if (document.getElementById("hpGuncel")) return;   /* bekleyen yenilik */
    if (ilk) { u.g = 1; basilanYaz(u); }
    var tamam = function () { goruldu(L); }, bilir = ilk && Y.every(function (s) { return u.L.indexOf(ozet(anahtar(s))) >= 0; });
    /* açıklama satırı uygulandıktan sonra yazıldıysa: yeni bir yenilik değil, az önce uygulananın açıklaması */
    var gec = !!u && !ilk && Y.every(function (s) { return Date.parse(s.t + ":00+03:00") <= u.t; });
    var ad = gec ? "✓ Az önce uygulananın açıklaması" : "✓ " + (!Y.length ? "Uygulandı" : (Y.length > 1 ? Y.length + " yenilik" : "Yenilik") + " uygulandı");
    var d = uygulanan = serit(ad, Y.length ? [[gec ? "Göster" : "İçeriğini göster", function () { icerik(Y); tamam(); d.remove(); }]] : [],
      "Kapat", tamam, function () { return Y.length > 0 && !gorulmeyen(L).length; }, true);
    d.sayi = Y.length;
    if (bilir) setTimeout(function () { if (d.isConnected) { tamam(); d.remove(); } }, Y.length ? 10000 : 5000);   /* kendisi bastı, ne olduğunu biliyor */
  }
  /* neden: "acilis" | "donus" | "sure" */
  function yeniVar(iz, neden, saati) {
    var denendi = null; try { denendi = sessionStorage.getItem(K); } catch (e) {}
    if (denendi !== iz && !document.hidden && !PANO && ((neden === "acilis" && !dokundu) || (ANA && neden === "donus")) && !mesgul()) return yenile(iz);
    if (denendi !== iz) dugme(iz, saati);
  }
  function bak(neden) {
    if (suruyor || document.hidden || navigator.onLine === false) return;
    var kalan = sonBak + 20000 - Date.now();
    if (kalan > 0) { if (YON) { clearTimeout(sonraki); sonraki = setTimeout(function () { bak("sure"); }, kalan + 50); } return; }   /* yönetici az önce baktıysa: süre dolunca yine bakılır */
    suruyor = true; sonBak = Date.now();
    var kopya;
    al(SAYFA).then(function (r) { if (saat(r) < sayfaSaat) throw 0; kopya = r.clone(); return r.text(); }).then(function (t) {
      var ilk = temel === null, eski = ilk ? !ayniMi(t) : t !== temel;
      if (eski) return sakla(kopya).then(function () { yeniVar(ozet(t), neden, saat(kopya)); });
      temel = t; sayfaSaat = Math.max(sayfaSaat, saat(kopya));
      var ek = YON && window.HPGuncelEk;
      return (ek ? al(ek).then(function (r) { if (saat(r) < ekSaat) throw 0; ekSaat = saat(r); return r.text(); }).then(function (m) {
        var o = ozet(m); if (ekTemel !== null) { if (o !== ekTemel) dugme(o, ekSaat); return; }
        var u = basilan(), ayni = u && u.iz === o;   /* az önce uygulanan metin: bir daha bildirilmez */
        return Promise.resolve(window.HPGuncelEkIlk).then(function (a) {
          ekTemel = o; window.HPGuncelEkIlk = null;
          if (a && !ayni && ozet(a) !== o && ekSaat > (window.HPGuncelEkSaat || 0)) { ekEski = window.HPGuncelEkSaat || 0; dugme(o, ekSaat); }   /* telefondaki eski kopya açılmış */
        });
      }).catch(function () {}) : Promise.resolve()).then(function () {   /* açıklama satırı yeniliğin kendisinden bir iki dakika sonra da gelebilir: liste her bakışta sorulur */
        if (YON && LISTE) return listeAl().then(function (L) { if (!bilinen) { bilinen = {}; L.forEach(function (s) { bilinen[anahtar(s)] = 1; }); } uygulandi(L); });
      });
    }).catch(function () {}).then(function () { suruyor = false; });
  }
  yereDon();
  addEventListener("load", function () { setTimeout(function () { hazir = true; bak("acilis"); }, 4000); });
  document.addEventListener("visibilitychange", function () { if (!document.hidden && hazir) bak("donus"); });
  addEventListener("pageshow", function (e) { if (e.persisted) bak("donus"); });
  if (YON) setInterval(function () { bak("sure"); }, 60000);
})();
