/* Hatim Panoları – okuma uygulaması: ☰ Menü → ⚙️ Ayarlar.
   Yalnız kısayolla (basılı tutarak) açılan okuma ayarları burada da durur; kısayollar yerinde kalır. Seçimler okuma sayfalarıyla aynı kayıttır.
   Her ayarın kendi penceresinde yalnız o ayarın kısayolunu söyleyen tek cümlelik bilgi vardır (toplu kısayol listesi yok).
   Sayfa geçişi seçenekleri kuran-oku ve risale-oku'daki kutuyla (gecisAc) aynıdır; orada değişirse burada da değiştirilir. */
window.HPAyarlar = (function () {
  "use strict";
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var GECIS = [["kart", "Üst üste kart"], ["kalkar", "Kalkar, gider"], ["takvim", "Takvim yaprağı"], ["kivrim", "Kıvrılan sayfa"], ["kitap", "Kitap yaprağı"], ["duz", "Efektsiz"]];
  var ILK_GECIS = "kivrim", ILK_YAN = true;   /* hiç seçilmemişse okuma sayfalarındaki başlangıç ayarı */
  var SATIR = ["Dar", "Orta", "Geniş"], HIZ_EN = 7;
  var gecis = function () { var v = al("hp_gecis"); return GECIS.some(function (g) { return g[0] === v; }) ? v : ILK_GECIS; };
  var hiz = function () { var v = Math.round(+al("hp_gecis_hiz")); return v >= 1 && v <= HIZ_EN ? v : 5; };
  var yan = function () { var v = al("hp_cevir_yan"); return v === "1" || (v !== "0" && ILK_YAN); };
  var satKay = function () { return al("hp_satir_kay") !== "0"; };   /* yukarı-aşağı çekince satır satır kayma */
  var tam = function () { return al("hp_tam_sayfa") === "1"; };
  var tamR = function () { return al("hp_tam_sayfa_r") === "1"; };   /* Risale: tam ekran sayfa */
  /* ad açılır / kapanır; _ara: okurken çift dokunuşla çıkıldığının kaydı, ayar değişince silinir */
  var tamKoy = function (ad, ac) { koy(ad, ac ? "1" : "0"); try { localStorage.removeItem(ad + "_ara"); } catch (e) {} };
  /* satır arası kitap türüne göre ayrı kayıtta; o tür hiç seçilmemişse eski ortak kayıt (hp_satir) geçerlidir */
  var SATIR_TUR = [["kuran", "Kur'an"], ["latin", "Latince kitaplar"], ["osm", "Osmanlıca kitaplar"]];
  var satirNe = function (tur) { var v = al("hp_satir_" + tur) || al("hp_satir"); return v === "0" || v === "2" ? +v : 1; };
  /* tam sayfa görünümünün satır arası ayrı kayıttadır (hp_satir_tam_…) ve dar başlar; o görünüm açık olan türlerde o da seçilir */
  var satirTamNe = function (tur) { var v = al("hp_satir_tam_" + tur) || al("hp_satir_tam"); return v === "1" || v === "2" ? +v : 0; };
  var satirTam = function (tur) { return tur === "kuran" ? tam() : tamR(); };
  var satirOzet = function () {
    var L = SATIR_TUR.map(function (t) { return SATIR[satirTam(t[0]) ? satirTamNe(t[0]) : satirNe(t[0])]; });
    return L[0] === L[1] && L[1] === L[2] ? L[0] : "Kur'an " + L[0] + " · Latince " + L[1] + " · Osmanlıca " + L[2];
  };

  /* renkli satır: Risale'de satırların arkasındaki renkli şerit (risale-oku, rkRenkSatir); Kur'an'da hep vardır */
  var RENK_TUR = SATIR_TUR.slice(1), renkNe = function (tur) { return al("hp_renk_satir_" + tur) === "1" ? 1 : 0; };
  var renkOzet = function () { return RENK_TUR.map(function (t) { return t[1].split(" ")[0] + " " + (renkNe(t[0]) ? "Açık" : "Kapalı"); }).join(" · "); };

  /* satır hizalama: Risale'de düz yazının yaslanması (risale-oku, rkHiza; liste orada da aynıdır) */
  var HIZA = [["", "Ortala"], ["dol", "İki yana doldur"], ["sol", "Sola yasla"], ["sag", "Sağa yasla"]];
  var hizaNe = function (tur) { var v = al("hp_hiza_" + tur); return HIZA.filter(function (h) { return h[0] === v; })[0] || HIZA[0]; };
  var hizaOzet = function () { return RENK_TUR.map(function (t) { return t[1].split(" ")[0] + " " + hizaNe(t[0])[1]; }).join(" · "); };

  /* Osmanlıca kitapların yazısı (risale-oku, rkOsmYazi; liste orada da aynıdır) */
  var OSM = [["nesih", "Nesih"], ["acik", "Açık nesih"], ["rika", "Rika"], ["taha", "Osman Taha"]];
  var osmYazi = function () { var v = al("hp_osm_yazi"); return OSM.filter(function (y) { return y[0] === v; })[0] || OSM[0]; };

  /* Latin harfli kitapların yazı tipi (risale-oku, rkYazi; liste orada da aynıdır) */
  var LATIN = [["", "Şimdiki yazı"], ["literata", "Literata"], ["notoserif", "Noto Serif"], ["bitter", "Bitter"], ["atkinson", "Atkinson"]];
  var latinYazi = function () { var v = al("hp_latin_yazi"); return LATIN.filter(function (y) { return y[0] === v; })[0] || LATIN[0]; };

  /* tek ayarın kısayol bilgisi: solda dokunulacak yerin küçük resmi, sağda tek cümle */
  function bilgi(resim, yazi) { return '<div class="ayKis"><span class="ayR">' + resim + '</span><span><b>Kısayolu</b>' + yazi + "</span></div>"; }
  function sec(kutu, ad, v) { [].forEach.call(kutu.querySelectorAll("button[data-" + ad + "]"), function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-" + ad) === String(v)); }); }

  function gecisPanel(A, bitti) {
    var P = A.pencere("Sayfa geçişi", 1), ic = P.ic;
    ic.innerHTML = '<div class="aySec">' + GECIS.map(function (g) { return '<button type="button" data-g="' + g[0] + '">' + g[1] + "</button>"; }).join("") + "</div>" +
      '<div class="ayHiz"><span>Hız</span><button type="button" data-h="-1" aria-label="Yavaşlat">−</button><b aria-live="polite"></b><button type="button" data-h="1" aria-label="Hızlandır">+</button></div>' +
      '<div class="aySec"><button type="button" data-y="0">↕ Yukarı-aşağı çevir</button><button type="button" data-y="1">↔ Sağa-sola çevir</button></div>' +
      '<div class="aySec tek"><button type="button" data-k="1">↕ Satır satır kaydırma: <span></span></button></div>' +
      '<div class="aySec tek"><button type="button" data-t="1">Kur\'an\'da tam mushaf sayfası: <span></span></button><button type="button" data-r="1">Risale\'de tam sayfa: <span></span></button></div>' +
      bilgi("5 / 20", '<span class="ayT"></span>');
    var yaz = function () {
      sec(ic, "g", gecis()); sec(ic, "y", yan() ? 1 : 0); sec(ic, "k", satKay() ? 1 : 0); sec(ic, "t", tam() ? 1 : 0); sec(ic, "r", tamR() ? 1 : 0);
      ic.querySelector("[data-k] span").textContent = satKay() ? "Açık" : "Kapalı";
      ic.querySelector("[data-t] span").textContent = tam() ? "Açık" : "Kapalı";
      ic.querySelector("[data-r] span").textContent = tamR() ? "Açık" : "Kapalı";
      ic.querySelector(".ayT").textContent = tam() || tamR() ? "Okurken ekrana dokunun, en üstte çıkan sayfa numarasına basılı tutun." : "Okurken en üstteki sayfa numarasına basılı tutun.";
      ic.querySelector(".ayT").textContent += " Tam sayfa açıksa yazıya iki kez dokunup o görünümden çıkar, yine dokunup dönersiniz; kapalıysa iki kez dokunmak bir şey yapmaz.";
      ic.querySelector(".ayHiz b").textContent = hiz(); ic.querySelector(".ayHiz").style.visibility = gecis() === "duz" ? "hidden" : "";
      bitti();
    };
    ic.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.dataset.g) koy("hp_gecis", b.dataset.g);
      else if (b.dataset.h) koy("hp_gecis_hiz", Math.max(1, Math.min(HIZ_EN, hiz() + +b.dataset.h)));
      else if (b.dataset.y) koy("hp_cevir_yan", b.dataset.y);
      else if (b.dataset.k) koy("hp_satir_kay", satKay() ? "0" : "1");
      else if (b.dataset.t) tamKoy("hp_tam_sayfa", !tam());
      else if (b.dataset.r) tamKoy("hp_tam_sayfa_r", !tamR());
      yaz();
    };
    yaz();
  }
  function satirPanel(A, bitti) {
    var P = A.pencere("Satır arası", 1), ic = P.ic;
    var kutu = function (ad, tur, t) {
      return '<div class="ayAlt">' + ad + '</div><div class="aySec uc" role="group" aria-label="' + ad + '" data-tur="' + tur + '"' + (t ? ' data-tam="1"' : "") + ">" + SATIR.map(function (s, i) { return '<button type="button" data-s="' + i + '">' + s + "</button>"; }).join("") + "</div>"; };
    ic.innerHTML = SATIR_TUR.map(function (t) { return satirTam(t[0]) ? kutu(t[1] + " · tam sayfada", t[0], 1) + kutu(t[1] + " · tam sayfa kapalıyken", t[0]) : kutu(t[1], t[0]); }).join("") +
      bilgi("☰", "Risale'de kitap açıkken ☰ Menü'den “Satır arası”na dokunun; yalnız açık olan kitabın türünü değiştirir.");
    var yaz = function () { [].forEach.call(ic.querySelectorAll("[data-tur]"), function (k) { sec(k, "s", (k.dataset.tam ? satirTamNe : satirNe)(k.dataset.tur)); }); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-s]"), k = b && b.parentNode; if (b) { koy((k.dataset.tam ? "hp_satir_tam_" : "hp_satir_") + k.dataset.tur, b.dataset.s); yaz(); } };
    yaz();
  }

  function renkPanel(A, bitti) {
    var P = A.pencere("Renkli satır", 1), ic = P.ic;
    ic.innerHTML = RENK_TUR.map(function (t) {
      return '<div class="ayAlt">' + t[1] + '</div><div class="aySec" role="group" aria-label="' + t[1] + '" data-tur="' + t[0] + '"><button type="button" data-s="1">Açık</button><button type="button" data-s="0">Kapalı</button></div>'; }).join("") +
      bilgi("☰", "Kitap açıkken ☰ Menü'den “Renkli satır”a dokunun; yalnız açık olan kitabın türünü değiştirir.");
    var yaz = function () { [].forEach.call(ic.querySelectorAll("[data-tur]"), function (k) { sec(k, "s", renkNe(k.dataset.tur)); }); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-s]"); if (b) { koy("hp_renk_satir_" + b.parentNode.dataset.tur, b.dataset.s); yaz(); } };
    yaz();
  }

  function hizaPanel(A, bitti) {
    var P = A.pencere("Satır hizalama", 1), ic = P.ic;
    ic.innerHTML = RENK_TUR.map(function (t) {
      return '<div class="ayAlt">' + t[1] + '</div><div class="aySec" role="group" aria-label="' + t[1] + '" data-tur="' + t[0] + '">' + HIZA.map(function (h) { return '<button type="button" data-s="' + h[0] + '">' + h[1] + "</button>"; }).join("") + "</div>"; }).join("") +
      bilgi("☰", "Kitap açıkken ☰ Menü'den “Satır hizalama”ya dokunun; yalnız açık olan kitabın türünü değiştirir. Başlıklar, ayetler ve şiirler ortada kalır.");
    var yaz = function () { [].forEach.call(ic.querySelectorAll("[data-tur]"), function (k) { sec(k, "s", hizaNe(k.dataset.tur)[0]); }); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-s]"); if (b) { koy("hp_hiza_" + b.parentNode.dataset.tur, b.dataset.s); yaz(); } };
    yaz();
  }

  function yaziPanel(A, bitti) {
    var P = A.pencere("Yazı tipi", 1), ic = P.ic;
    ic.innerHTML = '<div class="ayAlt">Latince kitaplar</div><div class="aySec tek" role="group" aria-label="Latince kitaplar">' + LATIN.map(function (y) { return '<button type="button" data-l="' + y[0] + '"' + (y[0] ? ' style="font-family:L' + y[0] + ',system-ui;font-size:1.1rem;font-weight:500"' : "") + ">" + y[1] + "</button>"; }).join("") + "</div>" +
      '<div class="ayAlt">Osmanlıca kitaplar</div><div class="aySec" role="group" aria-label="Osmanlıca kitaplar">' + OSM.map(function (y) { return '<button type="button" data-w="' + y[0] + '">' + y[1] + "</button>"; }).join("") + "</div>" +
      bilgi("☰", "Kitap açıkken ☰ Menü'den “Yazı tipi”ne dokunun; yalnız açık olan kitabın türünü değiştirir. Ayetler ve Arapça ibareler değişmez.");
    var yaz = function () { sec(ic, "w", osmYazi()[0]); sec(ic, "l", latinYazi()[0]); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-w],button[data-l]"); if (!b) return; if (b.dataset.w) koy("hp_osm_yazi", b.dataset.w); else koy("hp_latin_yazi", b.dataset.l); yaz(); };
    yaz();
  }

  /* hafız modunun okuyuşu (ezber.js: USUL; liste orada da aynıdır). Boşsa tertil. */
  var USUL = [["t", "Tertil"], ["s", "Seri (hadr)"], ["m", "Sade okuyuş"]];
  var usul = function () { var v = al("hp_ezber_usul"); return USUL.filter(function (u) { return u[0] === v; })[0] || USUL[0]; };
  var SURE = [2, 3, 5, 8, 0], sureAl = function () { var n = al("hp_ezber_sus"); return n === null ? 5 : +n || 0; };   /* durunca kaç saniyede hatırlatılsın (ezber.js: SURE), 0 kapalı */
  function hafizPanel(A, bitti) {
    var P = A.pencere("Ezber dinlet", 1), ic = P.ic;
    ic.innerHTML = '<div class="aySec uc" role="group" aria-label="Okuyuş">' + USUL.map(function (u) { return '<button type="button" data-u="' + u[0] + '">' + u[1] + "</button>"; }).join("") + "</div>" +
      '<p><b>Tertil:</b> Tane tane okuyuş. Mahreç, uzatma ve tecvid hatasında da bip çalar; isterseniz bunlar okuma bitince gösterilir.</p><p><b>Seri (hadr):</b> Ezber için hızlı okuyuş. Kısa uzatma, idgam ve tecvid hata sayılmaz.</p><p><b>Sade okuyuş:</b> Tecvid bilmeyenler için. Kısa uzatma ve tecvid hata sayılmaz, mahreçte yalnız belirgin hatalar çıkar.</p>' +
      '<div class="ayAlt">Tertil\'de tecvid hataları</div><div class="aySec" role="group" aria-label="Tertil\'de tecvid hataları"><button type="button" data-c="">Okurken bip çalsın</button><button type="button" data-c="son">Sonra göster</button></div>' +
      '<div class="ayAlt">Durunca hatırlat</div><div class="aySec uc" role="group" aria-label="Durunca hatırlat">' + SURE.map(function (n) { return '<button type="button" data-s="' + n + '">' + (n ? n + " saniye" : "Kapalı") + "</button>"; }).join("") + "</div>" +
      bilgi("🎙", "Kur'an'da mikrofona dokunup “Ezber dinlet”i seçin; okuyuşu orada da seçebilirsiniz.");
    var yaz = function () { sec(ic, "u", usul()[0]); sec(ic, "s", String(sureAl())); sec(ic, "c", al("hp_ezber_tecvid") === "son" ? "son" : ""); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-u],button[data-s],button[data-c]"); if (!b) return; if (b.dataset.c) koy("hp_ezber_tecvid", b.dataset.c); else if (b.dataset.c === "") try { localStorage.removeItem("hp_ezber_tecvid"); } catch (x) {} else if (b.dataset.s) koy("hp_ezber_sus", b.dataset.s); else if (b.dataset.u) koy("hp_ezber_usul", b.dataset.u); else try { localStorage.removeItem("hp_ezber_usul"); } catch (x) {} yaz(); };
    yaz();
  }

  /* Kitapta bölüm, sayfa seçme penceresinin görünüşü (bolumtop.js: acik). Boşsa toplu (02.01.2027, kullanıcı istedi) */
  var GEZ = [["top", "Toplu"], ["sira", "Sıralı"]], gezNe = function () { return GEZ[al("hp_gezinme") === "sira" ? 1 : 0]; };
  function gezinmePanel(A, bitti) {
    var P = A.pencere("Gezinme penceresi", 1), ic = P.ic;
    ic.innerHTML = '<div class="aySec" role="group" aria-label="Gezinme penceresi">' + GEZ.map(function (x) { return '<button type="button" data-g="' + x[0] + '">' + x[1] + "</button>"; }).join("") + "</div>" +
      "<p><b>Toplu:</b> Topu yukarı aşağı çevirince ana bölümler, sağa sola çevirince bölümün içi değişir.</p><p><b>Sıralı:</b> Bölüm, alt bölüm ve sayfa ayrı ayrı sıralarda çevrilir.</p>" +
      bilgi("🧭", "Kitap açıkken ekrana dokunun, sağ kenarda çıkan yuvarlak düğme bu pencereyi açar.");
    var yaz = function () { sec(ic, "g", gezNe()[0]); bitti(); };
    ic.onclick = function (e) { var b = e.target.closest("button[data-g]"); if (b) { koy("hp_gezinme", b.dataset.g); yaz(); } };
    yaz();
  }

  /* A: bildirim.js'in pencere ve satir yardımcıları; ek: aynı pencerenin altına gelen öbür satırlar (internetsiz okuma, izinler) */
  function ac(A, ek) {
    var P = A.pencere("⚙️ Ayarlar", 1), alt = function (r, f) { var s = r.querySelector("small"); return function () { s.textContent = f(); }; };
    P.ic.appendChild(A.satir("🎨", "Renk tonu ve arka plan", null, function () { if (window.HPTonPencere) HPTonPencere(bilgi("🌙", "Üstteki gece/gündüz düğmesine basılı tutun.")); }, "Gündüz ve gece rengi, eskitme kâğıt, kendi resminiz"));
    var g = A.satir("📖", "Sayfa geçişi", null, function () { gecisPanel(A, gYaz); }, "-"), gYaz = alt(g, function () {
      return GECIS.filter(function (x) { return x[0] === gecis(); })[0][1] + " · " + (yan() ? "sağa-sola" : "yukarı-aşağı") + (satKay() ? "" : " · satır kaymaz"); });
    var gz = A.satir("🧭", "Gezinme penceresi", null, function () { gezinmePanel(A, gzYaz); }, "-"), gzYaz = alt(gz, function () { return "Kitapta bölüm ve sayfa seçme · " + gezNe()[1]; });
    var s = A.satir("↕", "Satır arası", null, function () { satirPanel(A, sYaz); }, "-"), sYaz = alt(s, function () { return satirOzet(); });
    var h = A.satir("☰", "Satır hizalama", null, function () { hizaPanel(A, hYaz); }, "-"), hYaz = alt(h, hizaOzet);
    var n = A.satir("▤", "Renkli satır", null, function () { renkPanel(A, nYaz); }, "-"), nYaz = alt(n, renkOzet);
    var o = A.satir("Aa", "Yazı tipi", null, function () { yaziPanel(A, oYaz); }, "-"), oYaz = alt(o, function () { return "Latince " + latinYazi()[1].replace(" yazı", "") + " · Osmanlıca " + osmYazi()[1]; });
    gYaz(); sYaz(); hYaz(); nYaz(); oYaz(); gzYaz(); P.ic.appendChild(g); P.ic.appendChild(gz); P.ic.appendChild(s); P.ic.appendChild(h); P.ic.appendChild(n); P.ic.appendChild(o);
    if (window.HPBol && HPBol.yerler().length) { var gb = A.satir("📅", "Günlere böl", null, function () { HPBol.panel(null, bYaz); }, "-"), bYaz = alt(gb, HPBol.ozet); bYaz(); P.ic.appendChild(gb); }   /* gunbol.js: haftalık/aylık cüz her gün birkaç sayfa */
    var hf = A.satir("🎙", "Ezber dinlet", null, function () { hafizPanel(A, hfYaz); }, "-"), hfYaz = alt(hf, function () { return "Okuyuş: " + usul()[1] + " · " + (sureAl() ? "Durunca " + sureAl() + " sn" : "Hatırlatma kapalı"); }); hfYaz(); P.ic.appendChild(hf);
    if (window.HPSure) P.ic.appendChild(A.satir("⏱", "Okuma süresi", null, HPSure.panel, "Günlük hedef, okurken gösterme"));
    if (window.HPTitre) {   /* titre.js; titreşimi olmayan telefonda satır çıkmaz */
      var tAc = function () { return al("titresim") !== "0"; }, t = A.satir("📳", "Düğme titreşimi", "-", function () { koy("titresim", tAc() ? "0" : "1"); tYaz(); HPTitre(); }, "Düğmeye dokununca hafif titreşim"), tB = t.querySelector(".sd");
      var tYaz = function () { tB.textContent = tAc() ? "Açık" : "Kapalı"; tB.setAttribute("aria-pressed", String(tAc())); tB.setAttribute("aria-label", "Düğme titreşimi: " + tB.textContent); };
      tYaz(); P.ic.appendChild(t);
    }
    if (window.HPAcilis) {   /* acilis.js */
      var ef = A.satir("✨", "Açılış efekti", "-", function () { koy("hp_acilis_efekt", HPAcilis.acik() ? "0" : "1"); efYaz(); }, "Kitap dokunulan yerden büyüyerek açılır"), efB = ef.querySelector(".sd");
      var efYaz = function () { efB.textContent = HPAcilis.acik() ? "Açık" : "Kapalı"; efB.setAttribute("aria-pressed", String(HPAcilis.acik())); efB.setAttribute("aria-label", "Açılış efekti: " + efB.textContent); };
      efYaz(); P.ic.appendChild(ef);
    }
    if (window.HPYedek) { var y = A.satir("☁️", "Yedekleme", null, function () { HPYedek.panel(A, yYaz); }, "-"), yYaz = alt(y, HPYedek.durum); yYaz(); P.ic.appendChild(y); }   /* yedek.js */
    ek.forEach(function (r) { P.ic.appendChild(r); });
  }

  var st = document.createElement("style");
  st.textContent = LATIN.slice(1).map(function (y) { return "@font-face{font-family:L" + y[0] + ";src:url(../risale-oku/yazi/" + y[0] + ".woff2) format('woff2');font-weight:400 800;font-display:swap}"; }).join("") +
    ".aySec{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.aySec.uc{grid-template-columns:repeat(3,1fr)}.aySec.tek{grid-template-columns:1fr}" +
    ".hpAyarK .aySec button{min-height:48px;padding:6px 8px;font-size:.95rem;font-weight:600;background:transparent;color:var(--ink,#1d2a24);border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".hpAyarK .aySec button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f;box-shadow:0 0 0 1px #d9ad3f;font-weight:700}" +
    ".ayAlt{margin:14px 0 -4px;text-align:center;font-weight:600;font-size:.95rem}.ayHiz{display:flex;align-items:center;justify-content:center;gap:14px;font-weight:600}.hpAyarK .ayHiz button{width:52px;height:44px;padding:0;font-size:1.4rem;line-height:1}.ayHiz b{min-width:1.2em;text-align:center;font-size:1.3rem}" +
    ".ayKis{display:flex;align-items:center;gap:12px;margin:14px 0 6px;padding:10px 12px;border:1.5px dashed #d9ad3f;border-radius:12px;font:.93rem/1.4 system-ui,sans-serif;text-align:left}.ayKis b{display:block;font-size:.82rem;color:var(--soft,#6b5b45)}" +
    ".ayKis .ayR{flex:none;min-width:44px;box-sizing:border-box;padding:7px 9px;border:1.5px solid #d9ad3f;border-radius:10px;text-align:center;font-weight:700;white-space:nowrap}";
  document.head.appendChild(st);
  /* tek ayarın penceresi (ara.js) */
  function panel(tur, A) { ({ gecis: gecisPanel, satir: satirPanel, renk: renkPanel, hiza: hizaPanel, yazi: yaziPanel, hafiz: hafizPanel, gezinme: gezinmePanel })[tur](A, function () {}); }
  return { ac: ac, panel: panel };
})();
