/* Hatim Panoları – yönetici: yenilik haberlerindeki "Oraya git" düğmesi (2026-12-28, kullanıcı istedi: değişikliğin yapıldığı yer mesajdan açılsın).
   Nerelerde çıkar: "Yenilik uygulandı" penceresi (guncel.js), Claude'un cevapları, eski cevaplar ve duyuru sorusu (talimat.js), Değişiklikler sayfası (yonetici.js).
   Yer, satırın "git" alanındadır (degisiklik.json, yenilik.json, bildirim-kuyruk dosyası; kullanımı CLAUDE.md "Oraya git"):
   - panolar/ klasörüne göre adres: "risale-oku/?k=lemalar&s=241", "kuran-oku/?iz=serbest&ts=sabah", "vakit/", "ucaylar/"
   - ana ekrandaki bir pencere: "oku/#git=<ad>"; adlar aşağıdaki PENCERE ile aramanın özellikleri (ara.js: OZ).
   Tanınmayan yer için düğme hiç çıkmaz. denetim.js bütün satırları denetler. */
(function () {
  "use strict";
  if (window.HPGit) return;
  var TABAN = new URL("../", document.currentScript.src).href, ANA = /\/oku\/(index\.html)?$/.test(location.pathname);
  /* [açan işlev, başka pencerelerin altında kalır mı (önce yönetici sayfaları kapatılır)] */
  var PENCERE = {
    bugun: [function () { HPYon.istatistik(); }], gencler: [function () { HPYon.gencler(); }], degisiklikler: [function () { HPYon.degisiklikler(); }],
    bildirimler: [function () { HPYon.bildirimler(); }], mesajgonder: [function () { HPMesajGonder(); }], mesajlar: [function () { HPTalimat.mesajAc(""); }], claude: [function () { setTimeout(HPTalimat.ac, 80); }],   /* aynı pencereden basıldıysa önce o kapanır */
    risale: [function () { HPKitap.risale(); }, 1], evrad: [function () { HPKitap.evrad(); }, 1], kuran: [function () { HPKitap.kuran(); }, 1], hizb: [function () { HPKitap.hizb(); }, 1],
    hizbk: [function () { HPKitap.hizbk(); }, 1], tesbihat: [function () { HPKitap.tesbihat(); }, 1], ara: [function () { document.getElementById("araCubuk").click(); }, 1], dinle: [function () { HPDinle.ac(); }, 1], gunbol: [function () { HPBol.panel(); }, 1], okuyusum: [function () { HPRapor.ac(); }, 1], ayarlar: [function () { HPAyarlar.ac(HPBild, HPBild.ayarEk()); }, 1]
  };
  var OZEL = "ton sure bildirim gecmis hatimal menu aile yedek indir titresim izin talimat aksaklik yaz boy gecis gezinme tam satir hiza renk yazi hafiz".split(" ");
  OZEL.forEach(function (k) { PENCERE[k] = [function () { HPAra.ozAc(k); }, 1]; });
  var KLASOR = /^(oku|kuran-oku|risale-oku|vakit|evrad|kuran|ucaylar|cevsen|ortak|mubarek|hesaplar|hoca-kayit|kendi-sesim|sinif)\/[\w\-.\/?=&%#+]*$/;
  function pencere(g) { var m = /^oku\/#git=([a-z]+)$/.exec(g); return m && Object.prototype.hasOwnProperty.call(PENCERE, m[1]) ? m[1] : ""; }
  function olur(g) { return typeof g === "string" && KLASOR.test(g) && g.indexOf("..") < 0 && g.indexOf("//") < 0 && (g.indexOf("#git=") < 0 || !!pencere(g)); }
  function hazir() { return document.readyState === "complete" && window.HPYon && window.HPKitap && window.HPAra && window.HPBild && window.HPTalimat && window.HPMesajGonder; }
  function pencereAc(ad) {
    var p = PENCERE[ad], n = 0;
    (function dene() {
      if (p[1] && document.querySelector(".yonK") && ++n < 12) { HPYon.kapat(); setTimeout(dene, 150); return; }   /* kapanış geri adımıyla olur, sırayla beklenir */
      try { p[0](); } catch (e) { if (window.console) console.warn("git: " + ad, e); }
    })();
  }
  function ac(g) {
    if (!olur(g)) return;
    try { if (window.top !== window && window.top.HPGit) { window.top.HPGit.ac(g); return; } } catch (e) {}   /* pano, ana ekranın içinde açık */
    var ad = pencere(g);
    if (ad && ANA && hazir()) { pencereAc(ad); return; }
    if (/^(risale-oku|kuran-oku)\/\?/.test(g) && !/[?&]geri=/.test(g)) g = g.replace(/(#|$)/, "&geri=" + encodeURIComponent(TABAN + "oku/") + "$1");
    if (ANA && window.HPYon && /^(kuran|ucaylar|cevsen|ortak|mubarek|hesaplar)\//.test(g)) { HPYon.cerceve("../" + g, "Hatim Panoları"); return; }   /* pano uygulamanın içinde açılır */
    window.rkGidiyor = 1; location.href = TABAN + g;
    if (ad && ANA) location.reload();   /* ana ekranda yalnız adresin sonu değişirse sayfa yeniden açılmaz */
  }
  /* satırda yer varsa düğmeyi yapar; once: gitmeden önce yapılacak (pencereyi kapatmak gibi) */
  function dugme(g, once) {
    if (!olur(g)) return null;
    var b = document.createElement("button"); b.type = "button"; b.textContent = "Oraya git ›"; b.className = "hpGitB";
    b.onclick = function (e) { if (e && e.stopPropagation) e.stopPropagation(); if (once) once(); ac(g); };
    return b;
  }
  window.HPGit = { olur: olur, ac: ac, dugme: dugme };
  /* başka sayfadan ana ekrandaki pencere istendi: index.html adresi en başta hp_git'e yazar; ana ekran kişinin yerlerine yönlenirse yeniden açılan
     sayfa da bulsun diye kayıt sayfa yerleşince (4 sn) silinir */
  if (ANA) {
    var bek = ""; try { bek = sessionStorage.getItem("hp_git") || ""; } catch (e) {}
    if (pencere(location.hash ? "oku/" + location.hash : "")) try { history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
    if (pencere("oku/#git=" + bek)) {
      var bas = Date.now(), z = setInterval(function () {
        if (Date.now() - bas > 15000) { clearInterval(z); return; }
        if (!hazir() || Date.now() - bas < 600) return;
        clearInterval(z); pencereAc(bek); setTimeout(function () { try { sessionStorage.removeItem("hp_git"); } catch (e) {} }, 4000);
      }, 150);
    }
  }
})();
