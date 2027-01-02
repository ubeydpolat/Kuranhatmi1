/* Hatim Panoları – okuma uygulaması: isimsiz kullanım sayıları (02.01.2027, kullanıcı istedi: haftalık rapor ve geliştirme tavsiyeleri buradan çıksın).
 * Telefonda günlük sayılır; gün bitince o günün toplamı BİR kez, isim, telefon ve cihaz numarası OLMADAN gider (talepKullanim → kullanim.json).
 * Sayılan yalnız şunlardır:
 *   s.<sayfa> açılış · d.<sayfa> ekranda kalan dakika · k.<sayfa> 10 saniyeden kısa kalınan açılış · y.<sayfa> 6 saniyeden geç yüklenen açılış
 *   b.<ad> aşağıdaki LİSTEDEKİ düğmelere dokunma · t.ara aramada sonuç çıkmaması (aranan kelime yazılmaz)
 * Listede olmayan düğmenin yazısı hiçbir yere yazılmaz (içinde isim olabilir). Yöneticinin telefonu (hp_key) ve denemeler sayılmaz.
 * ☰ Menü → Ayarlar → "Kullanım sayıları"ndan kapatılır (hp_kul_kapali); kapatınca bekleyen sayılar da silinir.
 * Raporu çıkaran: kod/kullanim-rapor.py */
window.HPKullanim = (function () {
  "use strict";
  var K = "hp_kul", KAPALI = "hp_kul_kapali", API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var acik = function () { return al(KAPALI) !== "1"; };
  var olcer = function () { return acik() && !al("hp_key") && !window.HP_PANO_ONIZ && !(window.HPMetin && HPMetin.ONIZLEME) && (location.hostname === "ubeydpolat.github.io" || window.HP_KUL_DENE); };
  /* düğmenin yazısı (ya da aria-label'ı) → sayılacağı ad. Yeni özellik eklenince buraya bir satır ekle */
  var AD = { "dinle": "dinle", "buradan dinle": "dinle", "sesli okuma": "dinle", "sesli takip": "dinle", "okuyuşu düzelt": "mod-duzelt", "ezber dinlet": "mod-ezber-dinlet", "ezber yap": "mod-ezber-yap", "ses kaydet": "ses-kaydet", "sesimi kaydet": "ses-kaydet",
    "okuma modları": "okuma-modlari", "raporu görüntüle": "okuyus-raporu", "okuyuşum": "okuyus-raporu", "ara": "ara", "menü": "menu", "ayarlar": "ayarlar", "mesajlar": "mesajlar", "işaretler": "isaretler", "buraya işaret koy": "isaret-koy", "işareti buraya taşı": "isaret-koy",
    "okudum": "okudum", "henüz değil": "henuz-degil", "tekrar dene": "yeniden-dene", "yeniden dene": "yeniden-dene", "okuma geçmişi": "okuma-gecmisi", "okuma süresi": "okuma-suresi", "internetsiz okuma": "internetsiz", "telefona indir": "ses-indir", "kullanma talimatı": "kullanma-talimati",
    "aile takibi": "aile-takibi", "hafızlık": "hafizlik", "günlere böl": "gunlere-bol", "renk tonu ve arka plan": "ayar-renk", "sayfa geçişi": "ayar-sayfa-gecisi", "satır arası": "ayar-satir-arasi", "satır hizalama": "ayar-hizalama", "renkli satır": "ayar-renkli-satir",
    "yazı tipi": "ayar-yazi-tipi", "açılış efekti": "ayar-acilis-efekti", "yedekleme": "ayar-yedekleme", "bildirimler": "bildirimler", "içindekiler": "icindekiler", "yer bul": "yer-al", "cüz al": "yer-al", "sure al": "yer-al", "sayfa al": "yer-al", "aksaklık bildir": "aksaklik-bildir" };
  var duz = function (y) { return String(y || "").replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû' ]/g, " ").replace(/\s+/g, " ").trim().toLocaleLowerCase("tr"); };
  var bugun = function () { var d = new Date(), i = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + i(d.getMonth() + 1) + "-" + i(d.getDate()); };
  var oku = function () { var o = null; try { o = JSON.parse(al(K)); } catch (e) {} return o && typeof o === "object" ? o : {}; };   /* { "2027-01-02": { "s.oku": 3, … } } */
  function say(ad, n) { if (!olcer()) return; var o = oku(), g = bugun(); o[g] = o[g] || {}; o[g][ad] = Math.round(((o[g][ad] || 0) + (n || 1)) * 100) / 100; koy(K, JSON.stringify(o)); }

  /* açık sayfanın adı: kitap kodu ya da okuma türü; adresteki isim ve yerler alınmaz */
  function sayfa() {
    var p = location.pathname, q = location.search, m;
    if (/\/risale-oku\//.test(p)) return "risale" + ((m = /[?&]k=([a-z]{2,20})(&|$)/.exec(q)) ? "-" + m[1] : "");
    if (/\/kuran-oku\//.test(p)) return /[?&]ts=/.test(q) ? "tesbihat" : /[?&]ortak=/.test(q) ? "ortak-okuma" : /[?&]hk=/.test(q) ? "hizbul-kuran" : /[?&](hr|hz)=/.test(q) ? "cevsen" : /[?&]iz=serbest/.test(q) ? "kuran-serbest" : "kuran-hatim";
    return (m = /\/(oku|vakit|sinif)\//.exec(p)) ? m[1] : "";
  }
  var S = "", bas = 0, top = 0, bitti = true;
  function ac() { S = sayfa(); if (!S) return; top = 0; bitti = false; bas = document.hidden ? 0 : Date.now(); say("s." + S); }
  function ara() { if (bas) { var d = Date.now() - bas; bas = 0; if (d > 0 && d < 3 * 3600e3) { top += d; say("d." + S, d / 6e4); } } }
  function kapat() { ara(); if (!bitti && S && S !== "oku" && S !== "vakit" && top < 1e4) say("k." + S); bitti = true; }

  /* geçmiş günler: önce telefondan silinir ki iki kez sayılmasın; gidemezse geri konur, 7 günden eskisi atılır */
  function gonder() {
    if (!olcer() || navigator.onLine === false) return;
    var o = oku(), g = bugun(), sinir = Date.now() - 7 * 864e5;
    Object.keys(o).filter(function (x) { return x !== g; }).forEach(function (x) {
      var V = o[x]; delete o[x]; koy(K, JSON.stringify(o));
      if (!(Date.parse(x) > sinir) || x > g) return;
      fetch(API, { method: "POST", body: JSON.stringify({ op: "talepKullanim", g: x, v: V }), redirect: "follow" }).catch(function () { if (!acik()) return; var y = oku(); y[x] = V; koy(K, JSON.stringify(y)); });
    });
  }
  ac();
  addEventListener("pageshow", function (e) { if (e.persisted) ac(); });
  addEventListener("pagehide", kapat);
  document.addEventListener("visibilitychange", function () { if (document.hidden) ara(); else if (!bitti && !bas) bas = Date.now(); });
  addEventListener("load", function () {
    setTimeout(function () { try { var n = performance.getEntriesByType("navigation")[0]; if (S && n && n.loadEventEnd > 6000) say("y." + S); } catch (e) {} }, 0);
    setTimeout(gonder, 8000);
  });
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest("button,a,[role=button]"); if (!b) return;
    /* ad, içteki yazının ilk parçasıdır; ardından gelen küçük açıklamalar alınmaz (menü satırı, okuma modu karesi) */
    var Y = [].map.call(b.querySelectorAll(".sy,b,span"), function (x) { return x.firstChild && x.firstChild.nodeType === 3 ? x.firstChild.data : ""; }), k;
    k = [b.getAttribute("aria-label"), b.textContent.length < 60 && b.textContent].concat(Y).map(duz).filter(function (x) { return Object.prototype.hasOwnProperty.call(AD, x); })[0];
    if (k) say("b." + AD[k]);
  }, true);
  /* aramada "Bulunamadı" yazısı yazarken harf harf çıkar: yazmayı bırakınca iki buçuk saniye duruyorsa bir kez sayılır. Aranan kelime kaydedilmez */
  var araZ = 0;
  document.addEventListener("input", function (e) { if (!e.target.closest || S !== "oku") return; clearTimeout(araZ); araZ = setTimeout(function () { var p = document.querySelector(".araN"); if (p && /^Bulunamadı/.test(p.textContent)) say("t.ara"); }, 2500); }, true);
  function degis() { if (acik()) { koy(KAPALI, "1"); koy(K, null); } else koy(KAPALI, null); }
  /* ☰ Menü → Ayarlar'daki satır: ayarlar.js'in "ek" satırlarının başına konur (o dosya sık değiştiği için buradan eklenir) */
  addEventListener("load", function () {
    if (!window.HPAyarlar) return;
    var ac0 = HPAyarlar.ac;
    HPAyarlar.ac = function (A, ek) {
      var r = A.satir("📊", "Kullanım sayıları", "-", function () { degis(); yaz(); }, "İsimsiz; uygulamayı geliştirmek için"), b = r.querySelector(".sd");
      var yaz = function () { b.textContent = acik() ? "Açık" : "Kapalı"; b.setAttribute("aria-pressed", String(acik())); b.setAttribute("aria-label", "Kullanım sayıları: " + b.textContent); };
      yaz(); return ac0.call(HPAyarlar, A, [r].concat(ek || []));
    };
  });
  return { say: say, acik: acik, degis: degis };
})();
