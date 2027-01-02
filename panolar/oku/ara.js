/* Hatim Panoları – her şeyi bulan arama çubuğu. Ana ekranda en üstteki "Ara" çubuğundan (kitap.js: araPanel), Risale okurken ☰ Menü'den açılır.
   Yazdıkça başlıklar altında: Git (kitap, sayfa, sure, cüz, dua) · Konular (Risale başlıkları) · Konu fihristi · Kelime manası (lügat) · Kayıtlarım (işaret, renk, not, atıf) · Özellikler.
   Kayıtlar yalnız bu telefondan okunur, hiçbir yere gönderilmez; yazılan arama da telefonda kalır (hp_ara_son).
   Konular, kitap ve bölüm listeleri oku/konu.json'dan gelir (kod/konu.js yazar), sureler ve lügat kendi dosyalarından.
   Konu fihristi: hangi konu hangi kitabın neresinde işleniyor. Kitap, bölüm ve konu adları oku/fihrist.json'da, yerler kitap kitap oku/fihrist/<kod>.json'dadır; bir konunun bütün kitaplardaki yerleri birleştirilir. Ekranda kitaptan alıntı cümle görünür (y[6], denetim.js metinle karşılaştırır); bizim kısa açıklamamız (y[4]) gösterilmez, yalnız aramada yerin bulunmasına yarar.
     { kitap: kod, ad, grup: [bölümler], konu: [{ k: konu, g: bölümü, y: [[sayfa, paragraf, uzunluk, 1 asıl / 2 kısaca, cümle, bulunduğu yer]], b: [aynı konunun başka adları] }] }
     Kitabın metni değişip paragraflar kayarsa denetim.js bildirir.
   HPAra.kur(kutu, H) → H: { geri: okumadan dönülecek adres, git(adres), acik(düğme adı)?, menu: { kitap menüsü }?, yer(kod, s, yer)?: açık kitapta git, oz: { açık sayfanın kendi özellikleri }? } */
window.HPAra = (function () {
  "use strict";
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return location.href.replace(/(panolar\/).*$/, "$1"); } })();
  var ANA = !!document.getElementById("liste");
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var J = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- yazı karşılaştırma: şapka, kesme, tire, büyük küçük harf ve Türkçe harf farkı önemsenmez ---------- */
  var HRF = { "ı": "i", "ş": "s", "ç": "c", "ğ": "g", "ö": "o", "ü": "u", "â": "a", "à": "a", "á": "a", "î": "i", "í": "i", "û": "u", "ú": "u", "ê": "e", "ô": "o" };
  function sade(t) {
    return String(t == null ? "" : t).replace(/İ/g, "i").replace(/I/g, "ı").toLowerCase().replace(/[ışçğöüâàáîíûúêô]/g, function (c) { return HRF[c]; })
      .replace(/['’‘`´ʿʾ\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().replace(/\bmektup/g, "mektub").replace(/\bkitap/g, "kitab");
  }
  /* "yirmi beşinci söz", "Yirmibeşinci Söz", "25. söz" → "25 soz" */
  var ON = { on: 10, yirmi: 20, otuz: 30, kirk: 40 }, BIR = { birinci: 1, ikinci: 2, ucuncu: 3, dorduncu: 4, besinci: 5, altinci: 6, yedinci: 7, sekizinci: 8, dokuzuncu: 9 }, ONUNCU = { onuncu: 10, yirminci: 20, otuzuncu: 30, kirkinci: 40 };
  function sayili(t) {
    return t.replace(/\b(?:(on|yirmi|otuz|kirk) ?)?(birinci|ikinci|ucuncu|dorduncu|besinci|altinci|yedinci|sekizinci|dokuzuncu)\b/g, function (x, a, b) { return (ON[a] || 0) + BIR[b]; })
      .replace(/\b(onuncu|yirminci|otuzuncu|kirkinci)\b/g, function (x) { return ONUNCU[x]; });
  }
  function hazirla(ad) { var a = sade(ad); return { a: a, n: sayili(a), b: a.replace(/ /g, "") }; }
  /* küçük puan daha iyi; bulunmadıysa -1 */
  function tekPuan(t, q) {
    if (t === q) return 0;
    if (t.indexOf(q) === 0) return t[q.length] === " " ? 1 : /\d$/.test(q) && /\d/.test(t[q.length]) ? -1 : 2;
    var W = t.split(" ");
    return q.split(" ").every(function (k) { return W.some(function (w) { return /^\d+$/.test(k) ? w === k : w.indexOf(k) === 0; }); }) ? (" " + t).indexOf(" " + q) >= 0 ? 3 : 4 : -1;
  }
  /* "iktisat" ↔ "iktisad", "sebep" ↔ "sebeb": bulunamazsa son harfin öbür yazılışı da denenir */
  function puan(x, q) {
    var p = puanTek(x, q); if (p >= 0 || !/[a-z]{3}[pt]$/.test(q.a)) return p;
    if (!q.es) q.es = hazirla(q.a.slice(0, -1) + (q.a.slice(-1) === "p" ? "b" : "d"));
    return puanTek(x, q.es);
  }
  function puanTek(x, q) {
    var p = tekPuan(x.a, q.a), r; if (x.n !== x.a || q.n !== q.a) { r = tekPuan(x.n, q.n); if (r >= 0 && (p < 0 || r < p)) p = r; }
    if (p < 0 && q.b.length > 4 && x.b.indexOf(q.b) >= 0 && x.a.split(" ").some(function (w, i, W) { return W.slice(i).join("").indexOf(q.b) === 0; })) p = 5;   /* "ayetül kübra" ↔ "Âyet-ül Kübra" */
    return p;
  }

  /* ---------- veri ---------- */
  var KONU = null, FIH = null, SURE = null, LUG = null, soz = {}, lugBizden = false;
  function al(yol) { return fetch(TABAN + yol).then(function (r) { if (!r.ok) throw new Error(yol); return r.json(); }); }
  function bir(ad, f) { return soz[ad] || (soz[ad] = f().catch(function (e) { delete soz[ad]; throw e; })); }
  function konular() {
    return bir("konu", function () { return al("oku/konu.json").then(function (d) {
      d.kitap.forEach(function (k) {
        k.x = [hazirla(k.ad), hazirla(k.kisa)];
        k.B = k.b.map(function (b) { return { k: k, b: b, x: [hazirla(b[0])].concat(b[7] ? [hazirla(b[7])] : []), y: b[8] ? b[8].split(" ") : null, t: hazirla(b[0] + " " + b[6] + " " + k.ad + " " + (b[7] || "")) }; });
      });
      KONU = d;
    }); });
  }
  function fihrist() {
    return bir("fihrist", function () { return al("oku/fihrist.json").then(function (d) {
      return Promise.all(d.kitap.map(function (k) { return al("oku/fihrist/" + k[0] + ".json"); })).then(function (V) {
        d.konu.forEach(function (o) {
          o.x = [hazirla(o.k)].concat(o.b.map(hazirla)); o.y = []; o.K = [];   /* K: konunun geçtiği kitaplar */
          V.forEach(function (v, i) { var L = v[o.k]; if (!L) return; L.forEach(function (y) { y.kit = d.kitap[i]; o.y.push(y); }); o.K.push({ kod: d.kitap[i][0], ad: d.kitap[i][1], y: L }); });
          o.c = o.y.map(function (y) { return hazirla(y[4] + " " + (y[6] || "")); });
        });
        d.konu.sort(function (a, b) { return a.k.localeCompare(b.k, "tr"); }); FIH = d;
      });
    }); });
  }
  function sureler() { return bir("sure", function () { return al("kuran-oku/veri/sure-bilgi.json").then(function (d) { SURE = d.map(function (x) { return { s: x, x: hazirla(x[1]) }; }); }); }); }
  function lugat() {
    return bir("lugat", function () { return Promise.all([al("risale-oku/lugat/kelime.json"), al("risale-oku/lugat/terkip.json")]).then(function (v) {
      LUG = v[0].map(function (x) { return { k: x, x: hazirla(x[0]) }; }).concat(v[1].map(function (x) { return { k: x, x: hazirla(x[0]) }; }));
      /* ekli hâller ("mevcudatın") için lügatin kendi kök bulucusu */
      if (window.RKLugat) { if (lugBizden) RKLugat.kur(v[0], v[1], [], null); return; }
      lugBizden = true;
      return new Promise(function (bitti) { var s = document.createElement("script"); s.src = TABAN + "risale-oku/lugat.js?v=20261227a"; s.onload = function () { try { RKLugat.kur(v[0], v[1], [], null); } catch (e) {} bitti(); }; s.onerror = function () { lugBizden = false; bitti(); }; document.head.appendChild(s); });
    }); });
  }

  /* ---------- adresler ---------- */
  var H = null;
  function kuranA(q) { return TABAN + "kuran-oku/?" + q + "&iz=serbest&geri=" + encodeURIComponent(H.geri); }
  /* yn=1: yer şimdiki metne göredir (konu.json), eski metinden taşınmaz */
  /* bas=1: hemen üstündeki bölüm başlığı da ekranda görünsün. fih: konu fihristinden gidiliyor, geri deyince fihriste dönülür */
  function risaleGit(kod, s, y) {
    if (H.yer && H.yer(kod, s, y)) return;
    var geri = y && y.fih && H.don ? H.don() : H.geri;
    H.git(TABAN + "risale-oku/?k=" + kod + (s ? "&s=" + s : "") + (y ? "&ix=" + y.ix + "&off=" + y.off + "&len=" + y.len + (y.yn ? "&yn=1" : "") + (y.bas ? "&bas=1" : "") : "") + "&geri=" + encodeURIComponent(geri));
  }
  var acik = function (k) { return !H.acik || H.acik(k); };
  var sayfaYaz = function (kod, s) { return window.HPBolum ? HPBolum.sayfa(kod, s, "s. ") : "s. " + s; };
  var kitapAd = function (kod) { var k = KONU && KONU.kitap.filter(function (x) { return x.k === kod; })[0]; return k ? k.ad : kod; };

  /* ---------- Git ---------- */
  var cuzOf = function (p) { return p <= 20 ? 1 : Math.min(30, Math.floor((p - 1) / 20) + 1); }, cuzBas = function (c) { return c === 1 ? 1 : 20 * (c - 1) + 1; };
  var BASKA = { kuran: "Kur'an-ı Kerîm mushaf cüz sure", hizb: "Hizbü'l-Hakaik Büyük Cevşen", hizbk: "Hizbü'l-Kur'an", tesbihat: "Namaz Tesbihatı" };
  function sayfaBul(k, n) { while (n <= k.z && k.yok.indexOf(n) >= 0) n++; return n >= k.a && n <= k.z ? n : 0; }
  function gitBul(q, ham) {
    var L = [], ekle = function (p, ad, alt, sag, f) { L.push({ p: p, ad: ad, alt: alt, sag: sag, f: f }); };
    var kuran = acik("kitap_kuran"), risale = acik("kitap_risale"), m, n, t = q.a, yazi = t;
    var kuranSayfa = function (p, s) { ekle(p, "Kur'an-ı Kerîm", cuzOf(s) + ". cüz", "s. " + s, function () { H.git(kuranA("c=" + cuzOf(s) + "&s=" + s)); }); };
    var sure = function (p, o) { var x = o.s; ekle(p, x[1] + " Sûresi", x[3] + " ayet · " + x[5] + ". cüz", "s. " + x[4], function () { H.git(kuranA("c=" + x[5] + "&ay=" + x[0] * 1000)); }); };
    var cuz = function (p, c) { ekle(p, c + ". Cüz", "Kur'an-ı Kerîm", "s. " + cuzBas(c), function () { H.git(kuranA("c=" + c + "&s=" + cuzBas(c) + "&hzp=1")); }); };
    if (kuran && (m = /^(\d+) cuz$|^cuz (\d+)$/.exec(q.n)) && (n = +(m[1] || m[2])) >= 1 && n <= 30) { cuz(-1, n); return L; }
    if ((m = /^(?:(.*?) )?(\d{1,4})(?: (?:s|sf|sayfa))?$/.exec(t))) { n = +m[2]; yazi = (m[1] || "").replace(/(^| )(?:s|sf|sayfa|no)$/, "").trim(); } else n = 0;
    if (n && !yazi) {   /* yalnız sayı: Kur'an sayfası, okunmakta olan Risale, cüz, sure */
      if (kuran && n <= 604) kuranSayfa(0, n);
      var son = J("rk_serbest_sonyer", null), sk = risale && KONU && son && KONU.kitap.filter(function (x) { return x.k === son.kod; })[0], sy = sk && sayfaBul(sk, n);
      if (sy) ekle(0, sk.ad, "Okuduğunuz kitap", "s. " + sy, function () { risaleGit(sk.k, sy); });
      if (kuran && n <= 30 && !/sayfa|sf|s /.test(t)) cuz(1, n);
      if (kuran && SURE && SURE[n - 1] && !/sayfa|sf|s /.test(t)) sure(1, SURE[n - 1]);
      return L;
    }
    var Y = { a: yazi, n: sayili(yazi), b: yazi.replace(/ /g, "") }; if (!yazi) return L;
    if (kuran) {
      var kp = puan(hazirla(BASKA.kuran), Y);
      if (kp >= 0) { if (n && n <= 604) kuranSayfa(kp, n); else if (H.menu) ekle(kp, "Kur'an-ı Kerîm", "Sure, cüz ve sayfa seçin", "", H.menu.kuran); else ekle(kp, "Kur'an-ı Kerîm", "Kaldığınız yer", "", function () { var x = J("ko_iz_serbest_sonyer", null); H.git(kuranA(x && x.c ? "c=" + x.c + "&ay=" + x.v : "c=1&s=1")); }); }
      (SURE || []).forEach(function (o) { var p = puan(o.x, Y); if (p >= 0) sure(p, o); });
    }
    if (KONU) {
      if (risale && H.menu && (m = puan(hazirla("Risale-i Nur Külliyatı kitaplar"), Y)) >= 0) ekle(m, "Risale-i Nur", "Bütün kitaplar", "", H.menu.risale);
      if (risale) KONU.kitap.forEach(function (k) {
        var p = Math.min.apply(null, k.x.map(function (x) { var r = puan(x, Y); return r < 0 ? 9 : r; })); if (p > 8) return;
        var s = n && sayfaBul(k, n);
        ekle(p + (k.osm ? .5 : 0), k.ad, n && !s ? "Bu kitabın sayfaları " + k.a + "–" + k.z : s ? "" : "Kaldığınız yerden açılır", s ? "s. " + s : "", function () { risaleGit(k.k, s); });
      });
      var bolum = function (menu, liste, ad, adres) {
        if (!acik("kitap_" + menu)) return;
        var kp = puan(hazirla(BASKA[menu]), Y);
        if (kp >= 0 && menu === "hizbk" && n && n <= 146) { var i = 0; while (KONU.hizbk[i][2] < n) i++; ekle(kp, ad, (i + 1) + ". bölüm", "s. " + n, function () { H.git(kuranA("hk=" + (i + 1) + "&hkp=30&s=" + n)); }); }
        else if (kp >= 0 && H.menu) ekle(kp, ad, "Bölümler", "", H.menu[menu]);
        liste.forEach(function (b) { var p = puan(hazirla(b[1]), Y); if (p >= 0) ekle(p + .3, b[1], ad, typeof b[2] === "number" ? "s. " + b[2] : "", function () { H.git(kuranA(adres(b))); }); });
      };
      bolum("hizb", KONU.cevsen, "Hizbü'l-Hakaik", function (b) { return "hz=" + b[0] + "&tum=1&bas=1"; });
      bolum("hizbk", [], "Hizbü'l-Kur'an");
      bolum("tesbihat", KONU.tesb, "Tesbihat", function (b) { return "ts=" + b[0] + "&bas=1"; });
    }
    return L;
  }

  /* ---------- Konular ----------
     Kelimenin başlıkta geçmesi yetmez, bölümün mevzusu olmalı: b[8] başlıkta lafın gelişi geçen kelimelerdir (kod/konu-mevzu.js).
     Aranan sözlerin hepsi böyleyse bölüm çıkmaz; başlığın kendisi yazılıyorsa (üç kelime ve üstü) çıkar. */
  function mevzuMu(o, q) {
    if (!o.y || /\brisale i nur/.test(q.a)) return true;
    var W = o.x[0].a.split(" "), K = q.a.split(" ").filter(function (k) { return k.length > 1 || /\d/.test(k); });
    if (K.filter(function (k) { return k.length > 2; }).length > 2) return true;
    return K.some(function (k) {
      var G = W.filter(function (w) { return w.indexOf(k) === 0; });
      return !G.length ? K.length > 1 : G.some(function (w) { return !o.y.some(function (y) { return y.slice(-1) === "=" ? w.indexOf(y.slice(0, -1)) === 0 && k.length < y.length - 1 : w.indexOf(y) === 0; }); });
    });
  }
  function konuBul(q) {
    var L = []; if (!KONU || !acik("kitap_risale") || q.b.length < 2 || /^\d+$/.test(q.b)) return L;
    KONU.kitap.forEach(function (k) {
      k.B.forEach(function (o) {
        var p = -1, m = mevzuMu(o, q); o.x.forEach(function (x, i) { var r = i || m ? puan(x, q) : -1; if (r >= 0 && (p < 0 || r < p)) p = r; });
        if (p < 0 && m && q.a.indexOf(" ") > 0) { p = puan(o.t, q); if (p >= 0) p = 6; }   /* "onuncu söz hatime", "mektubat uhuvvet" */
        if (p < 0) return;
        var b = o.b;
        L.push({ p: p + b[5] * .3, ad: b[7] ? b[0] + " · " + b[7] : b[0], alt: k.ad + (b[6] ? " · " + b[6] : ""), sag: "s. " + b[1], f: function () { risaleGit(k.k, b[1], { ix: b[2], off: b[3], len: b[4], yn: 1 }); } });
      });
    });
    return L;
  }

  /* ---------- Konu fihristi ---------- */
  var FIHA = "hp_ara_fih", fihAcik = function (v) { try { if (v == null) return sessionStorage.getItem(FIHA) || ""; if (sessionStorage.getItem(FIHA) !== v) sessionStorage.removeItem(FIHA + "k"); sessionStorage.setItem(FIHA, v); } catch (e) {} return ""; };   /* açık duran konu: okumadan dönünce yine açık */
  function fihKit(kod, v) {   /* açık duran konunun içinde açılmış kitaplar; konu değişince unutulur */
    try { var L = (sessionStorage.getItem(FIHA + "k") || "").split(" "), i = L.indexOf(kod); if (v == null) return i >= 0; if (v && i < 0) L.push(kod); if (!v && i >= 0) L.splice(i, 1); sessionStorage.setItem(FIHA + "k", L.join(" ")); } catch (e) {} return false;
  }
  function fihPuan(o, q) { var p = -1; o.x.forEach(function (x, i) { var r = puan(x, q); if (r >= 0 && i) r += .2; if (r >= 0 && (p < 0 || r < p)) p = r; }); return p; }
  function fihBul(q) {
    if (!FIH || !acik("kitap_risale") || q.b.length < 2 || /^\d+$/.test(q.b)) return [];
    return FIH.konu.map(function (o) { return { p: fihPuan(o, q), konu: o }; }).filter(function (x) { return x.p >= 0; });
  }
  function fihYer(y, sec, yalin) {
    var alt = [yalin ? "" : y.kit[1], y[5] === y.kit[1] ? "" : y[5]].filter(Boolean).join(" · ");   /* lâhikaların bölümü yok: kitap adı iki kez yazılmasın */
    var b = document.createElement("button"); b.type = "button"; b.className = "fihY" + (y[3] === 1 ? "" : " az");
    b.innerHTML = "<i>" + y[0] + "</i><span>" + (y[6] ? "<q>" + esc(y[6].replace(/“/g, "‘").replace(/”/g, "’")) + "</q>" : esc(y[4])) + (alt ? "<small>" + esc(alt) + "</small>" : "") + "</span>";
    b.onclick = function () { if (sec) sec(); risaleGit(y.kit[0], y[0], { ix: y[1], off: 0, len: y[2], yn: 1, bas: 1, fih: 1 }); }; return b;
  }
  /* bir kitaptaki yerler: asıl işlendiği yerler önce, kısaca değinilenler sonra */
  function fihYerler(ic, L, sec, yalin) {
    var az = 0; L.forEach(function (y) { if (y[3] !== 1 && !az++) { var h = document.createElement("small"); h.textContent = "Kısaca değinilen yerler"; ic.appendChild(h); } ic.appendChild(fihYer(y, sec, yalin)); });
  }
  /* konu birden çok kitapta geçiyorsa her kitap ayrı başlıktır, dokununca açılır; yeri az olan konuda kitaplar açık gelir */
  function fihKitap(ic, k, acik, sec) {
    var b = document.createElement("button"), g = document.createElement("div"); b.type = "button"; b.className = "fihT"; b.innerHTML = "<b>" + esc(k.ad) + "</b><i>" + k.y.length + " yer</i>"; ic.append(b, g);
    var ayar = function (v) { b.setAttribute("aria-expanded", v ? "true" : "false"); g.textContent = ""; if (v) fihYerler(g, k.y, sec, true); };
    b.onclick = function () { var v = b.getAttribute("aria-expanded") !== "true"; fihKit(k.kod, v); ayar(v); }; ayar(acik || fihKit(k.kod));
  }
  /* konu satırı: dokununca yerleri altında açılır */
  function fihSatir(o, sec) {
    var d = document.createElement("div"), b = document.createElement("button"), ic = null, kp = null, bak = null; d.className = "fihK"; b.type = "button"; b.className = "araR";
    b.innerHTML = "<span><b>" + esc(o.k) + "</b>" + (o.b.length ? "<small>" + esc(o.b.join(", ")) + "</small>" : "") + "</span><i>" + o.y.length + " yer</i>"; d.appendChild(b);
    var ayar = function (v) {
      b.setAttribute("aria-expanded", v ? "true" : "false"); if (bak) { bak.disconnect(); bak = null; } if (ic) { ic.remove(); kp.remove(); ic = null; } if (!v) return;
      ic = document.createElement("div"); ic.className = "fihI";
      if (o.K.length === 1) fihYerler(ic, o.y, sec); else o.K.forEach(function (k) { fihKitap(ic, k, o.y.length <= 6, sec); });
      /* uzun konuda sağ alt köşede duran kapatma düğmesi; konu bitince onun altında kalır, kısa konuda çıkmaz */
      kp = document.createElement("button"); kp.type = "button"; kp.className = "fihX"; kp.setAttribute("aria-label", o.k + " konusunu kapat"); kp.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      kp.onclick = function () { fihAcik(""); ayar(false); b.scrollIntoView({ block: "start" }); b.focus({ preventScroll: true }); };
      d.append(ic, kp); var boy = function () { if (ic) kp.hidden = ic.offsetHeight < innerHeight * .6; }; boy();
      if (window.ResizeObserver) { bak = new ResizeObserver(boy); bak.observe(ic); }
    };
    b.onclick = function () { var v = !ic; fihAcik(v ? o.k : ""); ayar(v); }; ayar(fihAcik() === o.k); return d;
  }
  var FIHN = "Tırnak içindeki cümleler kitaptan alıntıdır; dokununca kitaptaki yeri açılır.";
  function fihNot() { var p = document.createElement("p"); p.className = "fihN"; p.textContent = FIHN; return p; }

  /* ---------- Kelime manası ---------- */
  function kelimeBul(q, ham) {
    var L = []; if (!LUG || q.b.length < 2 || /\d/.test(q.b)) return L;
    LUG.forEach(function (o) { var p = puan(o.x, q); if (p >= 0) L.push({ p: p + (o.x.a.indexOf(" ") > 0 ? .3 : 0), ad: o.k[0], mana: o.k[1] }); });
    if (!L.length && window.RKLugat) { var k = RKLugat.kelime(ham); if (k) L.push({ p: 1, ad: k[0], mana: k[1] }); }
    return L;
  }

  /* ---------- Kayıtlarım (yalnız bu telefonda) ---------- */
  function kayitlar() {
    var L = [], r = acik("kitap_risale"), kes = function (t) { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > 90 ? t.slice(0, 88) + "…" : t; };
    var ekle = function (tur, ad, yer, sag, t, f, ek) { L.push({ x: [hazirla(ad)], t: hazirla(tur + " " + ad + " " + yer + " " + (ek || "")), tur: hazirla(tur), z: t || 0, ad: kes(ad), alt: tur + " · " + yer, sag: sag, f: f }); };
    if (r) {
      J("rk_serbest_isaretler", []).forEach(function (x) { if (x && x.kod) ekle("İşaret", x.ad || kitapAd(x.kod), kitapAd(x.kod), sayfaYaz(x.kod, x.s), x.t, function () { risaleGit(x.kod, x.s, x.off != null ? x : null); }); });
      var gor = {};
      J("rk_serbest_renkler", []).forEach(function (x) { var y = x && x.yer; if (!y || gor[x.id]) return; gor[x.id] = 1; ekle("Renkli yer", y.metin || "", kitapAd(y.kod), sayfaYaz(y.kod, y.s), x.t, function () { risaleGit(y.kod, y.s, y); }); });
      J("rk_serbest_atiflar", []).forEach(function (x) {
        var y = x && x.yer; if (!y) return; var n = x.tur === "not";
        ekle(n ? "Not" : x.tur === "mehaz" ? "Me'haz" : "Atıf", (n ? x.not : x.konu) || y.metin || "", kitapAd(y.kod), sayfaYaz(y.kod, y.s), x.t, function () { risaleGit(y.kod, y.s, y); }, y.metin);
      });
    }
    if (acik("kitap_kuran")) J("ko_iz_serbest_isaretler", []).forEach(function (x) { if (x && x.c) ekle("İşaret", x.ad || x.yer, "Kur'an-ı Kerîm" + (x.ad !== x.yer ? " · " + x.yer : ""), "s. " + x.p, x.t, function () { H.git(kuranA("c=" + x.c + "&ay=" + x.v)); }); });
    [["hz_serbest_isaret", "hz", "kitap_hizb", "Hizbü'l-Hakaik", function (x) { return "hz=" + x.hz + (x.tum ? "&tum=1" : ""); }], ["hk_serbest_isaret", "hk", "kitap_hizbk", "Hizbü'l-Kur'an", function (x) { return "hk=" + x.hk + "&hkp=30"; }], ["ts_serbest_isaret", "ts", "kitap_tesbihat", "Tesbihat", function (x) { return "ts=" + x.ts; }]].forEach(function (d) {
      var x = J(d[0], null); if (x && x[d[1]] && acik(d[2])) ekle("İşaret", x.ad || d[3], d[3], "s. " + x.p, x.t, function () { H.git(kuranA(d[4](x) + "&ay=" + x.v)); });
    });
    return L;
  }
  function kayitBul(q) {
    if (q.b.length < 2 || /^\d+$/.test(q.b)) return [];
    return kayitlar().map(function (o) {
      var p = puan(o.x[0], q); if (p < 0 && tekPuan(o.tur.a, q.a) >= 0) p = 1; if (p < 0) { p = puan(o.t, q); if (p >= 0) p = 5; }   /* "işaret" yazınca bütün işaretler */
      o.p = p; return o;
    }).filter(function (o) { return o.p >= 0; }).sort(function (a, b) { return b.z - a.z; });
  }

  /* ---------- Özellikler: [kimlik, ad, açıklama, başka hangi sözlerle aranır, nerede (a: ana ekranda açılır, m: ☰ Menü görünen ekranlarda, r: Risale okuma sayfasında açılır)] ---------- */
  var OZ = [
    ["tema", "Gece / gündüz modu", "Dokununca değişir", "gece gündüz karanlık koyu aydınlık tema mod", ""],
    ["boy", "Yazı büyüklüğü", "Okurken iki parmakla büyütüp küçültün", "yazı boyu büyüt küçült büyük küçük harf punto font", "a"],
    ["ton", "Renk tonu ve arka plan", "Gündüz ve gece rengi, eskitme kâğıt, kendi resminiz", "renk ton arka plan zemin kâğıt resim tema gece gündüz", "a"],
    ["gecis", "Sayfa geçişi", "Kıvrılan sayfa, hız, yön", "sayfa çevirme efekt animasyon hız sağa sola yukarı aşağı satır kaydırma", "a"],
    ["gezinme", "Gezinme penceresi", "Bölüm seçme: toplu ya da sıralı", "gezinme top tekerlek bölüm sayfa seç kaydırma joystick", "a"],
    ["tam", "Tam sayfa görünümü", "Kitaptaki sayfanın tamamı ekrana sığar", "tam ekran sayfa mushaf büyüt", "a"],
    ["satir", "Satır arası", "Dar, orta, geniş", "satır aralığı boşluk geniş dar", "a"],
    ["hiza", "Satır hizalama", "Ortala, iki yana doldur, sola, sağa yasla", "satır hizala yasla ortala doldur sağa sola iki yana kenar", "a"],
    ["renk", "Renkli satır", "Satırların arkasındaki renkli şerit", "satır rengi şerit", "a"],
    ["yazi", "Yazı tipi", "Latince ve Osmanlıca kitapların yazısı", "font harf rika nesih osman taha literata yazı stili", "a"],
    ["sure", "Okuma süresi", "Bugünkü süre ve günlük hedef", "dakika saat hedef ne kadar okudum süre", "a"],
    ["hafiz", "Ezber dinlet okuyuşu", "Tertil, seri ya da sade; durunca hatırlatma", "durunca hatırlat süre saniye hafız modu ezber dinlet tertil seri sade tecvidsiz temel tecvid okuyuş", "a"],
    ["sesindir", "Sesleri telefona indir", "Risale'yi internetsiz dinleyin", "ses indir indirme sesli kitap internetsiz çevrimdışı dinle", "r"],
    ["dinle", "Sesli okuma", "Risale'yi dinleyin", "seslendirme dinle ses sesli kitap oku kulaklık", "r"],
    ["seskayit", "Sesimi kaydet", "Okurken kaydedip WhatsApp'tan gönderin", "ses kaydı kaydet mikrofon okumamı gönder whatsapp", "r"],
    ["kitapara", "Kitapların içinde ara", "Risale metinlerinde geçen kelime", "metin içinde ara cümle kelime bul", "r"],
    ["lugat", "Lügat", "Kelime manaları", "kelime mana sözlük lugat anlam", "r"],
    ["meal", "Arapça cümle manası", "Ayet, hadis ve ibarelerin meali", "meal arapça ibare ayet hadis tercüme", "r"],
    ["not", "Notlarım", "Risale'de yazdığınız notlar", "not yaz notlar", "r"],
    ["atif", "Atıf ve me'haz", "Konu konu bağladığınız yerler", "atıf mehaz kaynak konu", "r"],
    ["kitaplar", "Açık kitaplar arası geçiş", "Son okuduğunuz Risaleler", "açık kitap geçiş", "r"],
    ["vakit", "Namaz vakitleri", "Diyanet vakitleri", "namaz ezan vakit imsak öğle ikindi akşam yatsı", "a"],
    ["bildirim", "Bildirimler", "Hatırlatma ve vakit bildirimleri", "bildirim hatırlatma uyarı alarm zil", "am"],
    ["gecmis", "Okuma geçmişi", "Neyi ne zaman okudunuz", "geçmiş istatistik okuduklarım rapor", "am"],
    ["okuyusum", "Okuyuşum", "Okuyuş raporlarınız ve ilerlemeniz", "okuyuş rapor karne yanlış hata ilerleme gidişat kontrol hafız ezber", "am"],
    ["hatimal", "Hatim al", "Kur'an, Üç Aylar, Cevşen, mübarek gün", "hatim yer al cüz al kayıt üç aylar şahsî hatim", "am"],
    ["menu", "Hatim bırak, takvim ve çizelge", "☰ Menü'de", "hatim bırak takvime ekle senelik çizelge menü irtibat whatsapp", "am"],
    ["aile", "Aile takibi", "Çocuğunuzun okuması", "aile çocuk ebeveyn takip", "am"],
    ["titresim", "Düğme titreşimi", "Ayarlar’da açılır, kapanır", "titreşim titreme dokunma düğme", "am"],
    ["yedek", "Yedekleme", "İşaret, not ve ayarlarınızın yedeği", "yedek geri yükle kayıt sakla", "am"],
    ["indir", "İnternetsiz okuma", "Kitapları telefona indirir", "internetsiz çevrimdışı indir offline", "am"],
    ["izin", "İzinler", "Bildirim, konum, depolama", "izin konum bildirim izni", "am"],
    ["talimat", "Kullanma talimatı", "Uygulama nasıl kullanılır", "yardım nasıl kullanılır talimat kılavuz", "a"],
    ["aksaklik", "Aksaklık bildir", "Hata ya da isteğinizi yazın", "hata sorun şikâyet istek talep öneri bildir", "am"],
    ["yaz", "Yöneticiye mesaj", "Soru ya da isteğinizi yazın", "mesaj yaz yönetici iletişim irtibat ulaş cevap", "am"]
  ].map(function (o) { return { id: o[0], ad: o[1], alt: o[2], x: hazirla(o[1]), W: hazirla(o[3]), yer: o[4] }; });
  function ozVar(o) {
    if (H.oz && H.oz[o.id]) return true;
    if (o.id === "tema") return !!document.getElementById(ANA ? "temaBtn" : "tema");
    if (o.yer === "r") return acik("kitap_risale");
    var r = document.documentElement;
    if (/m/.test(o.yer) && ANA && r.classList.contains("girisEk") && !r.classList.contains("menuVar")) return false;   /* kayıtsız bölümde ☰ Menü yok */
    if (o.id === "titresim") return !!window.HPTitre;
    return o.id !== "aile" || !window.HPMetin || HPMetin.goster("aile_takip") || !!LSg("hp_aile") || !!LSg("hp_aile_ben");
  }
  function ozBul(q) {
    if (q.b.length < 2 || /^\d+$/.test(q.b)) return [];
    return OZ.map(function (o) { var p = puan(o.x, q), w; if (p < 0) { w = tekPuan(o.W.a, q.a); if (w >= 0) p = 3; } return { p: p, ad: o.ad, alt: o.alt, sag: "", f: function () { ozAc(o); }, o: o }; }).filter(function (o) { return o.p >= 0 && ozVar(o.o); });
  }
  function ozAc(o) {
    if (H.oz && H.oz[o.id]) { H.oz[o.id](); return; }
    if (o.id === "tema") { document.getElementById(ANA ? "temaBtn" : "tema").click(); return; }
    if (ANA && o.id === "dinle" && window.HPDinle) { HPDinle.ac(); return; }
    if (o.id === "vakit") { H.git(TABAN + "vakit/"); return; }
    if (o.yer === "r") { var s = J("rk_serbest_sonyer", null); H.git(TABAN + "risale-oku/?k=" + (s && s.kod || "sozler") + (s && s.kod ? "&s=" + s.s : "") + "&oz=" + o.id + "&geri=" + encodeURIComponent(H.geri)); return; }
    if (ANA) { anaOz(o.id); return; }
    try { sessionStorage.setItem("hp_ara_oz", o.id); } catch (e) {}   /* okuma sayfasından: ayar ana ekranda açılır, geri tuşu kitaba döner */
    H.git(TABAN + "oku/");
  }
  /* ana ekrandaki pencereler */
  function anaOz(id) {
    var B = window.HPBild; if (!B) return;
    var f = { ton: function () { HPTonPencere(); }, sure: function () { HPSure.panel(); }, bildirim: B.bildirimPanel, gecmis: B.gecmisPanel, okuyusum: function () { HPRapor.ac(); }, hatimal: function () { HPYerAl.hatimAl(); }, menu: B.ayarPanel, aile: function () { HPAile.panel(); },
      yedek: function () { HPYedek.panel(B, function () {}); }, indir: function () { HPAyarlar.ac(B, B.ayarEk()); }, titresim: function () { HPAyarlar.ac(B, B.ayarEk()); }, izin: B.izinPanel, talimat: B.talimat, aksaklik: B.aksaklikPanel, yaz: function () { B.yazPanel("mesaj"); },
      boy: function () { B.talimat(); var h = [].filter.call(document.querySelectorAll(".tal h4"), function (x) { return /Yazı büyüklüğü/.test(x.textContent); })[0]; if (h) h.scrollIntoView({ block: "center" }); } }[id];
    if (f) f(); else HPAyarlar.panel(id === "tam" ? "gecis" : id, B);
  }
  /* okuma sayfasından istenen ayar: ana ekran hazır olunca (kitap.js) */
  function bekleyen() { var id = null; try { id = sessionStorage.getItem("hp_ara_oz"); sessionStorage.removeItem("hp_ara_oz"); } catch (e) {} if (id && OZ.some(function (o) { return o.id === id; })) { anaOz(id); return true; } }

  /* ---------- ekran ---------- */
  var BASLIK = [["Git", gitBul, 4], ["Konu fihristi", fihBul, 3], ["Konular", konuBul, 5], ["Kelime manası", kelimeBul, 3], ["Kayıtlarım", kayitBul, 4], ["Özellikler", ozBul, 3]], SON = "hp_ara_son", YAZILAN = "hp_ara_q", ORNEK = ["Sözler 246", "Yâsîn", "5. cüz", "İhlas", "Hikmet", "Yazı tipi"];
  function sonEkle(t) { t = String(t || "").replace(/\s+/g, " ").trim().slice(0, 40); if (t.length < 2) return; var s = sade(t); LSs(SON, JSON.stringify([t].concat(J(SON, []).filter(function (x) { return sade(x) !== s; })).slice(0, 8))); }
  function kur(kutu, o) {
    H = o; stil();
    kutu.innerHTML = '<div class="araK"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">' + BUYUTEC + '</svg><input type="search" placeholder="Kitap, konu, kelime, ayar…" aria-label="Ara" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="60"></div><div class="araS" aria-live="polite"></div>';
    var inp = kutu.querySelector("input"), S = kutu.querySelector(".araS"), z = 0, hepsi = {}, hata = 0, inen = 4;
    var satir = function (x) {
      if (x.konu) return fihSatir(x.konu, function () { sonEkle(inp.value); inp.blur(); });
      if (x.mana) { var d = document.createElement("div"); d.className = "araM"; d.innerHTML = "<b>" + esc(x.ad) + "</b><span>" + esc(x.mana) + "</span>"; return d; }
      var b = document.createElement("button"); b.type = "button"; b.className = "araR"; b.innerHTML = "<span><b>" + esc(x.ad) + "</b>" + (x.alt ? "<small>" + esc(x.alt) + "</small>" : "") + "</span>" + (x.sag ? "<i>" + esc(x.sag) + "</i>" : "");
      b.onclick = function () { sonEkle(inp.value); inp.blur(); x.f(); }; return b;
    };
    var bas = function (t) { var h = document.createElement("div"); h.className = "araB"; h.textContent = t; return h; };
    var cipler = function (L) { var d = document.createElement("div"); d.className = "araC"; L.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = function () { inp.value = t; hepsi = {}; ciz(); }; d.appendChild(b); }); return d; };
    function ciz() {
      var ham = inp.value.trim(), q = hazirla(ham), son = J(SON, []); S.textContent = "";
      try { sessionStorage.setItem(YAZILAN, ham); } catch (e) {}
      if (!ham) {
        if (son.length) {
          var h = bas("Son aramalar"), t = document.createElement("button"); t.type = "button"; t.textContent = "Temizle"; t.onclick = function () { LSs(SON, null); ciz(); }; h.appendChild(t); S.append(h, cipler(son));
        } else S.append(bas("Şöyle arayabilirsiniz"), cipler(ORNEK));
        return;
      }
      var G = !q.b ? [] : BASLIK.map(function (g, i) {
        var L = g[1](q, ham).map(function (x, n) { return { x: x, n: n }; }).sort(function (a, b) { return a.x.p - b.x.p || a.n - b.n; }).map(function (o) { return o.x; });
        return { ad: g[0], L: L, en: g[2], p: L.length ? Math.floor(Math.max(0, L[0].p)) : 99, i: i };
      }).filter(function (g) { return g.L.length; }).sort(function (a, b) { return a.p - b.p || a.i - b.i; });   /* en iyi uyan başlık üstte */
      G.forEach(function (g) {
        var ac = hepsi[g.ad], k = document.createElement("section"); k.appendChild(bas(g.ad)); (ac ? g.L.slice(0, 60) : g.L.slice(0, g.en)).forEach(function (x) { k.appendChild(satir(x)); }); if (g.L[0].konu) k.appendChild(fihNot());
        if (!ac && g.L.length > g.en) { var b = document.createElement("button"); b.type = "button"; b.className = "araH"; b.textContent = "Devamı (" + Math.min(60, g.L.length) + ")"; b.onclick = function () { hepsi[g.ad] = 1; var y = kutu.closest(".kpIc,.kutu"), t = y && y.scrollTop; ciz(); if (y) y.scrollTop = t; }; k.appendChild(b); }
        S.appendChild(k);
      });
      if (inen || hata || !G.length) { var p = document.createElement("p"); p.className = "araN"; p.textContent = inen ? "Yükleniyor…" : hata ? "Listelerin bir kısmı yüklenemedi. İnternetinizi kontrol edin." : "Bulunamadı. Başka bir kelimeyle deneyin."; S.appendChild(p); }
    }
    inp.addEventListener("input", function () { hepsi = {}; fihAcik(""); clearTimeout(z); z = setTimeout(ciz, 90); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { sonEkle(inp.value); inp.blur(); } });
    if (!o.yazili) fihAcik(""); else try { inp.value = sessionStorage.getItem(YAZILAN) || ""; } catch (e) {}
    [konular, fihrist, sureler, lugat].forEach(function (f) { f().catch(function () { hata = 1; }).then(function () { inen--; if (kutu.isConnected && inp.value.trim()) ciz(); }); });
    ciz(); return inp;
  }
  var BUYUTEC = '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/></g>';
  function stil() {
    if (document.getElementById("araCss")) return; var st = document.createElement("style"); st.id = "araCss";
    st.textContent = ".araK,.araS{--aK:var(--kart,var(--card));--aC:var(--cizgi,var(--line))}.araK{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;margin:0 0 14px;padding:0 16px;border:3px solid #0f3d2e;border-radius:999px;background:#f2cc62;color:#123a2c;box-shadow:0 3px 10px rgba(0,0,0,.22)}.araK svg{flex:none;color:#0f3d2e}" +
      ".araK input{flex:1;min-width:0;height:50px;padding:0;border:0;outline:0;background:none;color:#123a2c;caret-color:#0f3d2e;font:600 1.12rem system-ui,sans-serif}.araK input::placeholder{color:#4a4212;opacity:1;font-weight:500}.araK input::-webkit-search-cancel-button{filter:brightness(0)}" +
      ".araS section{margin:0 0 7px}.araB{display:flex;align-items:center;justify-content:space-between;margin:0 4px 2px;font-size:.88rem;font-weight:800;line-height:1.25;color:var(--soft)}.araB button{padding:6px 4px;border:0;background:none;color:inherit;font:700 .88rem system-ui,sans-serif;text-decoration:underline;cursor:pointer}" +
      ".araR{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;box-sizing:border-box;margin:0 0 6px;padding:7px 12px;text-align:left;border:1px solid var(--aC);border-radius:12px;background:var(--aK);color:var(--ink);font:inherit;cursor:pointer}.araR:active{border-color:#d9ad3f}.araR span{flex:1;min-width:0}" +
      ".araR b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:1.03rem;font-weight:700;line-height:1.3}.araR small{display:block;margin-top:1px;font-size:.88rem;font-weight:500;color:var(--soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
      ".araR i{flex:none;padding:3px 9px;border:1px solid #d9ad3f;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-style:normal;font-size:.86rem;font-weight:700;white-space:nowrap}" +
      ".araM{margin:0 0 6px;padding:9px 12px;border-left:3px solid #d9ad3f;border-radius:4px 12px 12px 4px;background:var(--aK);line-height:1.4}.araM b{margin-right:8px;font-weight:800}.araM span{font-weight:500}" +
      ".araH{display:block;width:100%;min-height:34px;margin:-3px 0 -4px;padding:0;border:0;background:none;color:var(--ink);font:700 .92rem system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}.araC{display:flex;flex-wrap:wrap;gap:8px}.araC button{min-height:44px;padding:0 15px;border:1.5px solid #d9ad3f;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:600 .98rem system-ui,sans-serif;cursor:pointer}.araN{margin:14px 4px;text-align:center;color:var(--soft)}" +
      ".fihK .araR[aria-expanded=true]{border-color:#d9ad3f}.fihI{margin:-2px 0 10px 8px;border-left:3px solid #d9ad3f}.fihI>small{display:block;padding:8px 12px 2px;font-size:.88rem;font-weight:700;color:var(--soft)}.fihY{display:grid;grid-template-columns:40px minmax(0,1fr);gap:10px;width:100%;min-height:48px;padding:8px 6px;text-align:left;border:0;background:none;color:var(--ink);font:500 1rem/1.35 system-ui,sans-serif;cursor:pointer}.fihY:active{opacity:.6}" +
      ".fihY i{font-style:normal;font-weight:800;font-size:1.05rem;text-align:right;font-variant-numeric:tabular-nums}.fihY.az i{font-weight:500}.fihY q{font:500 1.06rem/1.45 Georgia,\"Times New Roman\",serif;quotes:\"“\" \"”\"}.fihY small{display:block;margin-top:3px;font-size:.88rem;color:var(--soft)}.fihN{margin:2px 4px 8px;font-size:.88rem;line-height:1.35;color:var(--soft)}.fihB{margin:16px 4px 6px;font-size:1rem}" +
      ".fihG{display:flex;align-items:center;gap:10px;width:100%;min-height:54px;box-sizing:border-box;margin:0 0 7px;padding:8px 14px;text-align:left;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;cursor:pointer}.fihG b{flex:1;min-width:0;font-size:1.06rem;font-weight:800;line-height:1.3}.fihG i{flex:none;font-style:normal;font-size:.88rem;font-weight:600}.fihG::after{content:\"\";flex:none;width:8px;height:8px;margin:-4px 2px 0 2px;border:solid currentColor;border-width:0 2.4px 2.4px 0;transform:rotate(45deg)}.fihG[aria-expanded=true]::after{margin-top:4px;transform:rotate(225deg)}.fihGi{padding:0 0 8px 10px}.fihGi[hidden]{display:none}" +
      ".fihK .araR{scroll-margin-top:88px}.fihX{position:sticky;bottom:calc(14px + env(safe-area-inset-bottom));z-index:1;display:flex;align-items:center;justify-content:center;width:38px;height:38px;margin:-2px 22px 12px auto;padding:0;border:1.5px solid #d9ad3f;border-radius:50%;background:#0f3d2e;color:#f0c75e;box-shadow:0 2px 8px rgba(0,0,0,.3);cursor:pointer}.fihX::after{content:\"\";position:absolute;inset:-6px}.fihX[hidden]{display:none}" +
      ".fihT{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:6px 10px 6px 14px;text-align:left;border:0;border-top:1px solid var(--aC);background:none;color:var(--ink);font:inherit;cursor:pointer}.fihT:first-child{border-top:0}.fihT b{flex:1;min-width:0;font-size:1.02rem;font-weight:700}.fihT i{flex:none;font-style:normal;font-size:.88rem;font-weight:600;color:var(--soft)}.fihT::after{content:\"\";flex:none;width:7px;height:7px;margin:-4px 3px 0 2px;border:solid currentColor;border-width:0 2.2px 2.2px 0;transform:rotate(45deg)}.fihT[aria-expanded=true]::after{margin-top:4px;transform:rotate(225deg)}.fihT + div>small{display:block;padding:8px 12px 2px;font-size:.88rem;font-weight:700;color:var(--soft)}" +
      ".fihD{display:flex;gap:8px;margin:0 0 4px}.fihD[hidden]{display:none}.fihD button{flex:1;min-height:44px;border:1.5px solid var(--cizgi,var(--line));border-radius:999px;background:none;color:var(--ink);font:600 .98rem system-ui,sans-serif;cursor:pointer}.fihD button[aria-pressed=true]{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
      "#araCubuk{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;box-sizing:border-box;margin:0 0 10px;padding:0 14px;border:3px solid #0f3d2e;border-radius:999px;background:#f2cc62;color:#123a2c;font:600 1rem system-ui,sans-serif;text-align:left;cursor:pointer}#araCubuk svg{flex:none;color:#0f3d2e}" +
      ".perde.araP{align-items:stretch}.perde.araP .kutu{max-width:560px;max-height:none;border-radius:0;padding:calc(12px + env(safe-area-inset-top)) 14px calc(24px + env(safe-area-inset-bottom));background:var(--bg)}.araP .araU{display:flex;align-items:center;gap:8px;margin:0 0 10px}.araP .araU h3{flex:1;margin:0;text-align:left}.araP .araU button{width:44px;height:44px;border:1.5px solid var(--line);border-radius:50%;background:none;color:var(--ink);font:700 1.05rem system-ui,sans-serif;cursor:pointer}";
    document.head.appendChild(st);
  }
  function cubuk(f) { stil(); var b = document.createElement("button"); b.type = "button"; b.id = "araCubuk"; b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">' + BUYUTEC + "</svg><span>Ara: kitap, konu, kelime, ayar…</span>"; b.setAttribute("aria-label", "Ara"); b.onclick = f; return b; }
  /* ---------- Konu fihristi penceresi (Risale ☰ Menü): üstte arama, altında bölümlere ya da harf sırasına göre bütün konular ---------- */
  var fihHarf = false, fihYeri = 0, fihBol = {};   /* fihBol: açık duran bölümler ve harfler */
  function fihPencere(o) {
    o.baslik = "Konu fihristi";
    pencereKur(o, function (w, kutu) {
      H = o; w.innerHTML = '<div class="araK"><svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">' + BUYUTEC + '</svg><input type="search" placeholder="Sabır, ölüm, rızık…" aria-label="Konu ara" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" maxlength="60"></div><div class="fihD"><button type="button">Bölümlere göre</button><button type="button">Harf sırasıyla</button></div><div class="araS"></div>';
      var inp = w.querySelector("input"), D = w.querySelectorAll(".fihD button"), S = w.querySelector(".araS");
      var bas = function (t) { var h = document.createElement("div"); h.className = "araB fihB"; h.textContent = t; S.appendChild(h); }, yaz = function (t) { var p = document.createElement("p"); p.className = "araN"; p.textContent = t; S.appendChild(p); };
      var koy = function (k) { S.appendChild(fihSatir(k, function () { fihYeri = kutu.scrollTop; })); };
      /* bölüm ya da harf başlığı: kapalı gelir, dokununca altında konuları açılır; içinde açık duran konu varsa başlığı da açıktır */
      function bolum(g, L) {
        var b = document.createElement("button"), ic = document.createElement("div"), a = fihAcik();
        b.type = "button"; b.className = "fihG"; b.innerHTML = "<b>" + esc(g) + "</b><i>" + L.length + " konu</i>"; ic.className = "fihGi"; S.append(b, ic);
        var ayar = function (v) { b.setAttribute("aria-expanded", v ? "true" : "false"); ic.hidden = !v; ic.textContent = ""; if (v) L.forEach(function (k) { ic.appendChild(fihSatir(k, function () { fihYeri = kutu.scrollTop; })); }); };
        b.onclick = function () { var v = ic.hidden; if (!v && L.some(function (k) { return k.k === fihAcik(); })) fihAcik(""); fihBol[g] = v; ayar(v); };
        if (a && L.some(function (k) { return k.k === a; })) fihBol[g] = true; ayar(!!fihBol[g]);
      }
      function ciz() {
        var q = hazirla(inp.value.trim()); S.textContent = ""; w.querySelector(".fihD").hidden = !!q.b;
        [].forEach.call(D, function (b, i) { b.setAttribute("aria-pressed", (i === 1) === fihHarf ? "true" : "false"); });
        if (!FIH) { yaz("Yükleniyor…"); return; }
        if (q.b) {
          var L = FIH.konu.map(function (k) { return { k: k, p: fihPuan(k, q) }; }).filter(function (x) { return x.p >= 0; }).sort(function (a, b) { return a.p - b.p; }), gor = {}, C = [], yeri = function (y) { return y.kit[0] + y[0] + "." + y[1]; };
          L.forEach(function (x) { koy(x.k); x.k.y.forEach(function (y) { gor[yeri(y)] = 1; }); });
          if (q.b.length > 2) FIH.konu.forEach(function (k) { k.y.forEach(function (y, i) { var n = yeri(y); if (!gor[n] && puan(k.c[i], q) >= 0) { gor[n] = 1; C.push(y); } }); });
          if (C.length) { bas("Alıntılarda geçen yerler"); C.sort(function (a, b) { return a.kit === b.kit ? a[0] - b[0] : FIH.kitap.indexOf(a.kit) - FIH.kitap.indexOf(b.kit); }).slice(0, 40).forEach(function (y) { S.appendChild(fihYer(y)); }); }
          if (!L.length && !C.length) { yaz("Bu konu bulunamadı. Başka bir kelimeyle deneyin."); return; }
        } else if (fihHarf) {
          var hrf = [], A = {}; FIH.konu.forEach(function (k) { var x = k.k.charAt(0).replace("Â", "A"); if (!A[x]) { A[x] = []; hrf.push(x); } A[x].push(k); });
          hrf.forEach(function (x) { bolum(x, A[x]); });
        } else FIH.grup.forEach(function (g) { bolum(g, FIH.konu.filter(function (k) { return k.g === g; })); });
        S.appendChild(fihNot());
      }
      [].forEach.call(D, function (b, i) { b.onclick = function () { fihHarf = i === 1; ciz(); }; });
      inp.addEventListener("input", function () { fihAcik(""); ciz(); kutu.scrollTop = 0; });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") inp.blur(); });
      ciz();
      if (FIH) kutu.scrollTop = fihYeri; else fihrist().then(ciz, function () { S.textContent = ""; yaz("Fihrist yüklenemedi. İnternetinizi kontrol edin."); });
    });
  }
  /* okuma sayfasında: tam ekran pencere; geri tuşu sayfanın kendi .perde düzeniyle kapatır */
  function pencere(o) { pencereKur(o, function (w) { var i = kur(w, o); if (!o.yazili) i.focus(); }); }
  function pencereKur(o, f) {
    var p = document.createElement("div"), g = o.git, y = o.yer, kapa = function () { p.remove(); }; stil();
    p.className = "perde araP"; p.innerHTML = '<div class="kutu" role="dialog" aria-label="' + (o.baslik || "Ara") + '"><div class="araU"><h3>' + (o.baslik || "Ara") + '</h3><button type="button" aria-label="Kapat">✕</button></div><div class="araW"></div></div>';
    p.querySelector(".araU button").onclick = kapa; p.onclick = function (e) { if (e.target === p) kapa(); };
    o.git = function (u) { kapa(); g(u); }; o.yer = function (k, s, x) { if (!y(k, s, x)) return false; kapa(); return true; };
    Object.keys(o.oz || {}).forEach(function (k) { var f = o.oz[k]; o.oz[k] = function () { kapa(); f(); }; });
    document.body.appendChild(p); f(p.querySelector(".araW"), p.querySelector(".kutu"));
  }
  return { hazirla: hazirla, kur: kur, cubuk: cubuk, pencere: pencere, fihrist: fihPencere, bekleyen: bekleyen, ozAc: anaOz };   /* ozAc: git.js */
})();
