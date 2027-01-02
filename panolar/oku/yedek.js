/* Hatim Panoları – okuma uygulaması: okuma kayıtlarının kendiliğinden yedeği (sunucu: Hatimyeral.gs yedek_).
   Yer işaretleri, renkler, notlar, kalınan yerler, okuma geçmişi ve görünüm ayarları, giriş yapılan isimle sunucuya alınır.
   Uygulama yeniden yüklenip aynı isimle girilince geri gelir. Hiç soru sorulmaz; ☰ Menü → Ayarlar → Yedekleme'den kapatılır.
   Her telefonun yedeği ayrı dosyadır: bir telefon öbürünün yedeğini ezmez, aynı isimle giren başka telefon kayıtları bozmaz.
   Kendiliğinden geri gelme yalnız boş sayılan telefonda olur (bos); dolu telefonda Yedekleme penceresinden "Getir" denir, buradakiler silinmez.
   Alınmayanlar: kendi arka plan resmi (hp_ark), konum ve vakit yeri (ko_d*), telefon numarası, şifre, yetki, bildirim ve aile takibi anahtarları.
   Yeni bir ayar eklenince adı aşağıdaki AL'a uymuyorsa yedeğe girmez.
   Kayıtlar kişiye aittir: aynı telefonda başka isimle girilince öncekinin kayıtları kaldırılıp bu telefonda saklanır, yeni ismin kayıtları gelir;
   eski isme dönülünce onunkiler aynen geri konur (ayir). Başka isimle bakılırken ilk bir gün o isme yedek yazılmaz.
   hp_yedek: { d: bu telefonun numarası, s: telefondaki kayıtların sahibi, k: bağlı isim, z: son yedek (ms), h: son gönderilenin özeti, i: işaretlerin özeti,
     m: sonradan girilen isimse giriş anı, e: ondan önceki isim, kapali }
   hp_yedek_kisi: { <isim>: { L: kayıtlar, yer, bekle: rk_yer ve rk_yer_bekle, k, z, h, i, m } } */
window.HPYedek = (function () {
  "use strict";
  var K = "hp_yedek", ISK = "rk_serbest_isaretler", RNK = "rk_serbest_renkler", ATK = "rk_serbest_atiflar", KIS = "ko_iz_serbest_isaretler", YER = "rk_yer";
  var AL = /^(titresim$|rk_(?!yer$|yer_bekle$)|hz_(?!metin_v$|bolme)|hk_|ts_|evrad_|ko_(boy$|ses_hiz$|isik$|cuz$|son_|yer_k_|isaret_k_|hk_|iz_|tk$|tk_ozet$|serbest_)|hp_(tema|ton_g|ton_k|gecis|gecis_hiz|cevir_yan|osm_yazi|latin_yazi|sure_hedef|sure_oku_yok|gecmis|zikir|sahsi|gunbol|hk_ok|bild2|ses_yer|yer_sira(_kutu|_ortak|_mubarek)?|yer_gizli|telafi|talimat_gosterme|acilis_efekt|gezinme)$|hp_(tam_sayfa|satir|renk_satir|hiza_|kaydir|tkr_ipucu|yon_bilgi))/;
  /* görünüm ayarları: yeni ismin yedeği yoksa telefondaki ayar kalır; bunların dışındakiler kişinin kaydıdır */
  var AYAR = /^(titresim$|rk_(yazi|liste_yazi|renk_son|renk_tur|ses_.*|genis_bilgi|\w*ipucu)$|ko_(boy|isik)$|hp_(?!(gecmis|zikir|sahsi|gunbol|hk_ok|ses_yer|yer_sira(_kutu|_ortak|_mubarek)?|yer_gizli|telafi)$))/;
  var KISI = "hp_yedek_kisi", BEK = "rk_yer_bekle";
  var SIK = /^(hp_gecmis|hp_zikir|ko_tk|ko_tk_ozet|hp_gunbol|hz_son|ko_cuz)$|_son$|sonyer$|_son_|_yer_/;   /* okudukça değişenler: bunlar için sık yedek alınmaz */
  var EN_AZ = 3 * 36e5, ISLIK = 12e4, GUN = 864e5;
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
  var LSx = function (k) { try { localStorage.removeItem(k); } catch (e) {} };
  var J = function (s, d) { try { var v = JSON.parse(s); return v == null ? d : v; } catch (e) { return d; } };
  var liste = function (s) { var v = J(s, []); return Array.isArray(v) ? v : []; };
  var nesne = function (s) { var v = J(s, {}); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; };
  var kayit = function () { return nesne(LSg(K)); }, kaydet = function (o) { LSs(K, JSON.stringify(Object.assign(kayit(), o))); };
  var kapaliMi = function () { return !!kayit().kapali; };
  var deneme = function () { return !!window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search) || (window.HPMetin && (HPMetin.KISITLI || HPMetin.ONIZLEME)); };
  var kucuk = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); };
  function kim() {
    if (LSg("hp_oku_kayitsiz")) return null;
    var ad = LSg("hp_oku_ad"), a = LSg("hp_oku_a") || "", y = nesne(LSg("hp_ya_kim"));
    if (!ad && y.ad && y.tel) { ad = y.ad; a = ""; }   /* kayıt olmuş, henüz yeri olmayan okuyucu */
    return ad && kucuk(ad).length > 1 ? { ad: ad, a: a, k: kucuk(ad) + "|" + kucuk(a) } : null;
  }
  /* yedeğin sahibi: aracı ve sondaki sıra numarası (Ali Veli 2) kişiyi değiştirmez (sunucudaki hsTemiz gibi) */
  var sahip = function (k) { return String(k || "").split("|")[0].replace(/\s*\(\d{1,2}\)$/, "").replace(/\s+\d{1,2}$/, "").trim(); };
  function numara() {
    var d = kayit().d; if (d) return d;
    var b = new Uint8Array(16); crypto.getRandomValues(b); d = [].map.call(b, function (x) { return ("0" + x.toString(16)).slice(-2); }).join("");
    kaydet({ d: d }); return d;
  }
  function telefon() {
    var u = navigator.userAgent || "", m = /Android [\d.]+; ([^;)]+?)( Build|\)|;)/.exec(u);
    var ad = /iPhone/.test(u) ? "iPhone" : /iPad/.test(u) ? "iPad" : /Android/.test(u) ? "Android telefon" : "Bilgisayar";
    return m && m[1].length > 2 && !/^wv$/.test(m[1]) ? m[1].slice(0, 40) : ad;
  }
  function post(b) {
    var u = LSg("hp_yeral_api") || (window.HP_APILER || [])[0]; if (!u) return Promise.reject(0);
    return fetch(u, { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { if (!j || j.error) throw (j && j.error) || 0; return j; });
  }

  /* ---------- toplama ---------- */
  function ozet(s) { for (var h = 5381, i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36) + "." + s.length; }
  function topla() {
    var V = {}, A = []; try { for (var i = 0; i < localStorage.length; i++) A.push(localStorage.key(i)); } catch (e) {}
    A.sort().forEach(function (k) { if (AL.test(k)) { var v = LSg(k); if (v != null && v !== "") V[k] = v; } });
    return V;
  }
  var say = function (V) { return { isaret: liste(V[ISK]).length + liste(V[KIS]).length, renk: liste(V[RNK]).length, not: liste(V[ATK]).length }; };
  function bos() {
    var V = topla(), s = say(V), sn = liste(V.hp_gecmis).reduce(function (t, x) { return t + (x && +x.s || 0); }, 0);
    return !s.isaret && !s.renk && !s.not && !V.hp_sahsi && sn < 1800;
  }

  /* ---------- telefondaki kayıtları kişiye göre ayırma ---------- */
  var kisiler = function () { return nesne(LSg(KISI)); };
  var kayitVar = function (L) { return Object.keys(L || {}).some(function (k) { return !AYAR.test(k); }); };
  function koy(k, v) { if (v == null) LSx(k); else LSs(k, v); }
  function ayir() {
    var b = kim(); if (!b || deneme()) return;
    var o = kayit(), ad = sahip(b.k), s = o.s || sahip(o.k) || ad; if (s === ad) { if (o.s !== ad) kaydet({ s: ad }); return; }
    var D = kisiler(), G = D[ad], V = topla(), benim = sahip(o.k) === s;
    delete D[ad]; if (kayitVar(V)) D[s] = { L: V, yer: LSg(YER), bekle: LSg(BEK), k: benim ? o.k : "", z: benim ? o.z : 0, h: benim ? o.h : "", i: benim ? o.i : "", m: o.m || 0 };
    /* telefonda yer yoksa hiçbir şeye dokunulmaz: kayıtlar eski sahibinde kalır, yeni isme yedeklenmez */
    if (!LSs(KISI, JSON.stringify(D))) return;
    Object.keys(V).forEach(function (k) { if (G || !AYAR.test(k)) LSx(k); });
    LSx(BEK);
    if (G) { Object.keys(G.L || {}).forEach(function (k) { if (AL.test(k)) LSs(k, G.L[k]); }); koy(YER, G.yer); koy(BEK, G.bekle); }
    kaydet({ s: ad, e: s, k: G ? G.k : "", z: G ? G.z : 0, h: G ? G.h : "", i: G ? G.i : "", m: G ? G.m : Date.now() });
  }
  /* aynı kişi ismini başka türlü yazdıysa: öbür isimde duran kayıtlar bu isme alınır */
  function kisidenAl(ad) {
    var G = kisiler()[ad]; if (!G) return Promise.reject(0);
    return getir(JSON.stringify({ v: 1, yer: nesne(G.yer), L: G.L }), true).then(function (n) { var D = kisiler(); delete D[ad]; LSs(KISI, JSON.stringify(D)); kaydet({ m: 0, e: "" }); return n; });
  }
  var buyuk = function (s) { return s.replace(/(^|\s)(\S)/g, function (x, a, h) { return a + h.toLocaleUpperCase("tr"); }); };
  var benzer = function (a, b) { a = a.split(" "); return b.split(" ").some(function (x) { return x.length > 2 && a.indexOf(x) >= 0; }); };
  function kimSor(ad, yeni) {
    pencere("Bu kayıtlar sizin mi?", "Bu telefonda “" + buyuk(ad) + "” adıyla duran işaretler ve kayıtlar var. Siz aynı kişiyseniz “" + yeni + "” adına alınabilir.",
      [["Benim değil", function (d) { d.remove(); }], ["Benim, al", function (d) { d.remove(); kisidenAl(ad).then(haber, function () { pencere("Şimdi alınamadı", "İnternet varken ☰ Menü → Ayarlar → Yedekleme'den alabilirsiniz.", [["Tamam", function (x) { x.remove(); }]]); }); }]]);
  }

  /* ---------- yedek alma ---------- */
  var suren = null;
  function yedekle(zorla) {
    var o = kayit(), b = kim(); if (suren) return suren;
    if (!b || o.kapali || o.k !== b.k || o.s !== sahip(b.k) || (o.m && Date.now() - o.m < GUN) || deneme() || navigator.onLine === false) return Promise.resolve(false);
    var V = topla(), s = say(V), h = ozet(JSON.stringify(V)), i = ozet(JSON.stringify(Object.keys(V).filter(function (k) { return !SIK.test(k); }).map(function (k) { return [k, V[k]]; })));
    if (h === o.h || (!zorla && i === o.i && Date.now() - (o.z || 0) < EN_AZ)) return Promise.resolve(false);
    var v = JSON.stringify({ v: 1, yer: nesne(LSg(YER)), L: V });
    if (v.length > 8e5) { V.hp_gecmis = JSON.stringify(liste(V.hp_gecmis).slice(-500)); v = JSON.stringify({ v: 1, yer: nesne(LSg(YER)), L: V }); }
    suren = post({ op: "yedekYaz", ad: b.ad, a: b.a, d: numara(), c: telefon(), n: s.isaret + s.renk + s.not + liste(V.hp_gecmis).length, v: v }).then(function (j) {
      suren = null; if (!j.ok) throw 0; if (!kapaliMi()) kaydet({ z: Date.now(), h: h, i: i }); return true;
    }, function (e) { suren = null; throw e; });
    return suren;
  }

  /* ---------- geri getirme ---------- */
  function yerProgrami() {   /* kitap metni düzeltildikçe kayıtların yerini taşıyan program (risale-oku/yer.js) */
    if (window.HPYer) return Promise.resolve(HPYer);
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = "../risale-oku/yer.js?v=20261228a"; s.onload = function () { window.HPYer ? ok(HPYer) : no(0); }; s.onerror = function () { s.remove(); no(0); }; document.head.appendChild(s); });
  }
  var cakisir = function (x, y) { x = x.yer; y = y.yer; return x.kod === y.kod && x.s === y.s && x.ix === y.ix && y.off < x.off + x.len && y.off + y.len > x.off; };
  function ekle(k, L, ayni) {   /* buradakiler durur, yedekte olup burada olmayanlar eklenir */
    var B = liste(LSg(k)), E = L.filter(function (x) { return x && typeof x === "object" && !B.some(function (y) { return y && ayni(x, y); }); });
    if (!E.length) return 0;
    var H = B.concat(E).sort(function (x, y) { return (x.t || 0) - (y.t || 0); }); if (k === ISK || k === KIS) H = H.slice(-(window.HPIsaretSon || 20)); if (k === "hp_gecmis") H = H.slice(-2000);
    if (!LSs(k, JSON.stringify(H))) throw "Telefonda yer kalmamış.";
    return E.length;
  }
  /* bos telefonda yedekteki ayar geçerlidir; dolu telefonda buradaki ayar kalır */
  function getir(metin, ustun) {
    var Y = J(metin, null), L = Y && Y.L; if (!L || typeof L !== "object") return Promise.reject("Yedek okunamadı.");
    Object.keys(L).forEach(function (k) { if (!AL.test(k) || typeof L[k] !== "string") delete L[k]; });
    return yerProgrami().then(function (P) {
      return P.hepsi().then(function (tamam) {
        if (!tamam) throw 0;
        /* okunan yerler: yedekten sonra kitabın metni ya da sayfa numaraları değişmişse bugünküne taşınır */
        return Promise.all(Object.keys(L).map(function (k) {
          var m = /^rk_([a-z]+)_son$/.exec(k), x = (m || k === "rk_serbest_sonyer") && nesne(L[k]), kod = m ? m[1] : x && x.kod;
          return kod && x.s ? P.sonYer(kod, x, (Y.yer || {})[kod]).then(function (z) { L[k] = JSON.stringify(z); }) : 0;
        }));
      }).then(function () {
        var yerli = function (x) { return x && x.yer && x.yer.kod; };
        return Promise.all([P.yedek(liste(L[ISK]).filter(function (x) { return x && x.kod; }), Y.yer, "isaret"), P.yedek(liste(L[RNK]).filter(yerli), Y.yer, 1), P.yedek(liste(L[ATK]).filter(yerli), Y.yer)]);
      }).then(function (R) {
        var n = { isaret: 0, renk: 0, not: 0 };
        n.isaret = ekle(ISK, R[0], function (x, y) { return x.kod === y.kod && x.s === y.s && x.ix === y.ix && x.off === y.off; }) + ekle(KIS, liste(L[KIS]), function (x, y) { return x.v === y.v; });
        n.renk = ekle(RNK, R[1], function (x, y) { return y.yer && cakisir(x, y); });
        n.not = ekle(ATK, R[2], function (x, y) { return x.id === y.id; });
        ekle("hp_gecmis", liste(L.hp_gecmis), function (x, y) { return x.i === y.i; });
        [ISK, KIS, RNK, ATK, "hp_gecmis"].forEach(function (k) { delete L[k]; });
        Object.keys(L).forEach(function (k) {
          var v = L[k], b = LSg(k), x, z;
          if (k === "hp_zikir") { x = nesne(v); z = nesne(b); Object.keys(x).forEach(function (g) { z[g] = z[g] || {}; Object.keys(x[g] || {}).forEach(function (t) { z[g][t] = Math.max(+z[g][t] || 0, +x[g][t] || 0); }); }); LSs(k, JSON.stringify(z)); return; }
          if (k === "ko_tk") { x = nesne(v); z = nesne(b); Object.keys(x).forEach(function (g) { z[g] = Object.assign({}, x[g], z[g]); }); LSs(k, JSON.stringify(z)); return; }
          if (k === "ko_tk_ozet" || k === "hp_hk_ok") { LSs(k, JSON.stringify(Object.assign(nesne(v), nesne(b)))); return; }
          x = v.charAt(0) === "{" ? nesne(v) : null;
          if (b != null && x && x.t) { if (x.t > (nesne(b).t || 0)) LSs(k, v); return; }
          if (b == null || b === "" || ustun) LSs(k, v);
        });
        return n;
      });
    });
  }
  function soz(n) {
    var L = []; if (n.isaret) L.push(n.isaret + " yer işareti"); if (n.renk) L.push(n.renk + " renkli yer"); if (n.not) L.push(n.not + " not");
    return L.join(", ");
  }
  function pencere(bas, yazi, D) {   /* başka pencere açıksa kapanması beklenir */
    if (document.querySelector(".hpAyar,.hpSoru,#gKart,.yonSoru") || (window.HPKurAcik && HPKurAcik())) { setTimeout(function () { pencere(bas, yazi, D); }, 500); return; }
    var d = document.createElement("div"); d.className = "hpAyar"; d.id = "ydHaber";
    d.innerHTML = '<div class="hpAyarK" role="dialog" aria-modal="true"><div class="bas"><h2></h2></div><div class="ic"><p style="margin:4px 0 14px;text-align:center;line-height:1.5"></p><div class="dg"></div></div></div>';
    d.querySelector("h2").textContent = bas; d.firstChild.setAttribute("aria-label", bas); d.querySelector("p").textContent = yazi;
    D.forEach(function (x) { var g = document.createElement("button"); g.type = "button"; g.textContent = x[0]; if (D.length < 2) g.style.cssText = "grid-column:1/-1;flex:1"; g.onclick = function () { x[1](d); }; d.querySelector(".dg").appendChild(g); });
    document.body.appendChild(d); d.querySelector("button").focus({ preventScroll: true });
  }
  function haber(n) {   /* Tamam'a basınca sayfa yeni ayarlarla açılır */
    var s = soz(n);
    pencere("Kayıtlarınız geri geldi", (s ? s + ", " : "") + (s ? "kaldığınız yerler ve ayarlarınız bu telefona yüklendi." : "Kaldığınız yerler ve ayarlarınız bu telefona yüklendi."), [["Tamam", function () { location.reload(); }]]);
  }

  /* ---------- ana akış ---------- */
  var calisan = false;
  function bak() {
    var o = kayit(), b = kim(); if (calisan || !b || o.kapali || deneme() || navigator.onLine === false) return;
    if (!o.s) { ayir(); o = kayit(); }
    if (o.s !== sahip(b.k)) return;   /* isim bu sayfada değişti: kayıtlar sonraki açılışta ayrılır */
    if (o.k === b.k) { yedekle().catch(function () {}); return; }
    var bosTel = bos();
    var bagla = function () {
      var e = (o.k || "").split("|");   /* aynı ismin aracısı sonradan öğrenildiyse eski adla duran yedek artık kalmaz */
      if (o.k && e[0] === b.k.split("|")[0]) post({ op: "yedekSil", ad: e[0], a: e[1] || "", d: numara() }).catch(function () {});
      kaydet({ k: b.k, h: "", i: "", z: 0 });
    };
    if (!bosTel) { bagla(); yedekle().catch(function () {}); return; }
    calisan = true;
    post({ op: "yedekOku", ad: b.ad, a: b.a, d: numara() }).then(function (j) {
      if (!Array.isArray(j.L)) throw 0; var b2 = kim(); if (!b2 || b2.k !== b.k) throw 0;
      if (!j.v) { bagla(); if (o.m && o.e && kisiler()[o.e] && benzer(o.e, o.s)) kimSor(o.e, b.ad); return null; }
      return getir(j.v, true).then(function (n) { bagla(); if (o.m) kaydet({ h: ozet(JSON.stringify(topla())) }); haber(n); });   /* bakılan ismin yedeği, değişiklik olmadıkça yeniden yazılmaz */
    }).then(function () { calisan = false; return yedekle(); }).catch(function () { calisan = false; });   /* sorulamadıysa bağlanmaz: sonraki açılışta yeniden denenir */
  }

  /* ---------- ☰ Menü → Ayarlar → Yedekleme ---------- */
  function zaman(t) {
    var d = new Date(t), g = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(t).setHours(0, 0, 0, 0)) / GUN), iki = function (x) { return ("0" + x).slice(-2); };
    return (g === 0 ? "bugün" : g === 1 ? "dün" : iki(d.getDate()) + "." + iki(d.getMonth() + 1) + "." + d.getFullYear()) + " " + iki(d.getHours()) + "." + iki(d.getMinutes());
  }
  function durum() { var o = kayit(), b = kim(); return !b ? "İsimle girince kendiliğinden alınır" : o.kapali ? "Kapalı" : o.k === b.k && o.z ? "Son yedek: " + zaman(o.z) : "Kendiliğinden alınır"; }
  function panel(A, bitti) {
    var P = A.pencere("Yedekleme", 1), ic = P.ic, b = kim();
    ic.innerHTML = '<p style="margin:4px 0 12px;line-height:1.5">Yer işaretleriniz, renkleriniz, notlarınız, kaldığınız yerler ve ayarlarınız kendiliğinden yedeklenir. Uygulamayı yeniden yükleyip aynı isimle girince geri gelir.</p>' +
      '<div class="aySec"><button type="button" data-a="1">Açık</button><button type="button" data-a="0">Kapalı</button></div><p class="ydD" role="status" style="margin:6px 0 10px;text-align:center"></p><div class="ydL"></div>' +
      '<p class="not">Yedek isminizle saklanır; isminizle giren biri bu kayıtları görebilir. Kapatınca bu telefonun yedeği silinir, telefondaki kayıtlar kalır.</p>';
    var D = ic.querySelector(".ydD"), L = ic.querySelector(".ydL");
    var yaz = function (m) { [].forEach.call(ic.querySelectorAll("[data-a]"), function (x) { x.setAttribute("aria-pressed", String((x.dataset.a === "1") !== kapaliMi())); }); D.textContent = m || durum(); if (bitti) bitti(); };
    var obur = function () {
      if (!b || kapaliMi()) { L.innerHTML = ""; return; }
      post({ op: "yedekOku", ad: b.ad, a: b.a, d: numara(), liste: 1 }).then(function (j) {
        L.innerHTML = ""; if (kapaliMi()) return;
        (j.L || []).filter(function (x) { return !x.ben; }).forEach(function (x, i) {
          if (!i) L.insertAdjacentHTML("beforeend", '<div class="ayAlt" style="margin-bottom:6px">Öbür telefonunuzdaki yedek</div>');
          var r = A.satir("📱", "", "Getir", function () {
            var g = r.querySelector(".sd"); g.disabled = true; g.textContent = "…";
            post({ op: "yedekOku", ad: b.ad, a: b.a, d: numara(), z: x.z }).then(function (y) { if (!y.v) throw 0; return getir(y.v, false); })
              .then(function (n) { [].forEach.call(document.querySelectorAll(".hpAyar"), function (x) { x.remove(); }); haber(n); }, function (e) { g.disabled = false; g.textContent = "Getir"; yaz(typeof e === "string" && e ? e : "Şimdi getirilemedi, internet varken yeniden deneyin."); });
          });
          var y = r.querySelector(".sy"), s = document.createElement("small"); y.textContent = x.c || "Telefon"; s.textContent = zaman(x.z); y.appendChild(s); L.appendChild(r);
        });
      }).catch(function () {});
    };
    ic.querySelector(".aySec").onclick = function (e) {
      var t = e.target.closest("[data-a]"); if (!t || (t.dataset.a === "1") !== kapaliMi()) return;
      if (t.dataset.a === "1") { kaydet({ kapali: 0, h: "", i: "", z: 0 }); yaz(); bak(); obur(); setTimeout(function () { if (document.body.contains(D)) yaz(); }, 4000); return; }
      kaydet({ kapali: 1 }); yaz("Yedek siliniyor…"); L.innerHTML = "";
      var son = suren || Promise.resolve();   /* o an giden yedek varsa bitince silinir */
      son.catch(function () {}).then(function () { return b ? post({ op: "yedekSil", ad: b.ad, a: b.a, d: numara() }) : 0; }).then(function () { kaydet({ sil: 0 }); if (kapaliMi()) yaz("Kapalı, bu telefonun yedeği silindi."); }, function () { kaydet({ sil: 1 }); yaz("Kapalı. İnternet gelince bu telefonun yedeği silinecek."); });
    };
    if (b) Object.keys(kisiler()).forEach(function (ad, i) {   /* bu telefonda başka isimle duran kayıtlar */
      if (!i) ic.querySelector(".not").insertAdjacentHTML("beforebegin", '<div class="ydK"><div class="ayAlt" style="margin-bottom:6px">Bu telefonda başka isimle duranlar</div></div>');
      var r = A.satir("👤", "", "Bu isme al", function () {
        var g = r.querySelector(".sd"); g.disabled = true;
        kisidenAl(ad).then(function (n) { [].forEach.call(document.querySelectorAll(".hpAyar"), function (x) { x.remove(); }); haber(n); }, function (e) { g.disabled = false; yaz(typeof e === "string" && e ? e : "Şimdi alınamadı, internet varken yeniden deneyin."); });
      });
      r.querySelector(".sy").textContent = buyuk(ad); ic.querySelector(".ydK").appendChild(r);
    });
    yaz(); obur();
  }

  if (!deneme()) {
    ayir();   /* öbür programlar kayıtları okumadan önce */
    setTimeout(function () {
      var o = kayit(), b = kim();
      if (o.kapali && o.sil && b) { post({ op: "yedekSil", ad: b.ad, a: b.a, d: numara() }).then(function () { kaydet({ sil: 0 }); }, function () {}); return; }
      bak();
    }, 2500);
    setInterval(function () { if (!document.hidden) bak(); }, ISLIK);
    addEventListener("online", bak);
    document.addEventListener("visibilitychange", function () { bak(); });
    addEventListener("pageshow", function (e) { if (e.persisted) bak(); });   /* okumadan geri dönülünce */
  }
  /* telefondaki kayıtlar şu anki isme aitse { ad, a, k, d }; isim yeni değiştiyse ya da başka isimle bakılıyorsa null (oku/sahsi.js gonder) */
  function sahibi() { var o = kayit(), b = kim(); return b && !deneme() && o.s === sahip(b.k) && !(o.m && Date.now() - o.m < GUN) ? { ad: b.ad, a: b.a, k: b.k, d: numara() } : null; }
  return { durum: durum, panel: panel, sahibi: sahibi, post: post };
})();
