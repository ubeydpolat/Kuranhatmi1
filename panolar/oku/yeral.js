/* Hatim Panoları – okuma uygulaması: "Hatimden yer al" sayfası
 * Kayıtsız bölümün altında "Hatimden yer al", kayıtlı okuyucunun ekranında "Hatimden yeni yer al" düğmesi bu sayfayı açar.
 * Dönerli Kur'an Hatmi, Üç Aylar Hatmi, Cevşen Hatmi ve açık mübarek gün hatimleri; her birinde Bilgi al / Yer al.
 * Kayıtlar sunucuda (Apps Script, Hatimyeral dosyası) panoya yazılır ve yöneticiye e-posta gider.
 * Kayıtlı okuyucu: "Kendiniz için" ya da "Başkası için" (isim + telefon; yalnız isim yazılırsa yer, hesap sahibinin
 * adının yanında parantez içinde yazılır). Kayıtsız kişiden yer almadan önce isim ve telefon istenir. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var norm = function (t) {
    return String(t || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u")
      .replace(/[âàá]/g, "a").replace(/[îí]/g, "i").replace(/û/g, "u").replace(/['’`]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
  };
  /* Yazılar yönetici panosundan (Okuma Uygulaması) değiştirilir: metin.js */
  var T = function (k, d) { return window.HPMetin ? HPMetin.T(k, d) : k; };
  var BILGI = {}, AD = {};
  var adlar = function () { ["kuran", "ucaylar", "cevsen"].forEach(function (p) { BILGI[p] = T("bilgi_" + p); AD[p] = T("hatim_" + p); }); };
  adlar();
  var IK = { kuran: "📖", ucaylar: "🌙", cevsen: "📿", mubarek: "🕌" };

  /* ---------- sunucu: aynı projenin dağıtımlarından yeni işlemleri bilen ilk cevap verir ---------- */
  function cagir(op, govde) {
    var L = (window.HP_APILER || []).slice(), i = 0, body = JSON.stringify(Object.assign({ op: op }, govde || {}));
    var dene = function () {
      if (i >= L.length) return Promise.reject(new Error("guncel"));
      var u = L[i++];
      return fetch(u, { method: "POST", body: body, redirect: "follow" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (j && (j.error === "auth" || /Bilinmeyen/.test(j.error || ""))) return dene(); return j; }, function () { return dene(); });
    };
    return dene();
  }
  var hataYaz = function (e) { return e && e.message === "guncel" ? "Sunucu bağlantısı kurulamadı ya da sunucu henüz güncellenmemiş. Biraz sonra tekrar deneyin." : "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin."; };

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#yeral{position:fixed;inset:0;z-index:84;background:var(--bg);color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch}" +
    "#yeral[hidden]{display:none}" +
    "#yeral .ust{position:sticky;top:0;z-index:2;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    "#yeral .ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    "#yeral .ust b{font-size:1.12rem}" +
    "#yeral .ic{max-width:520px;margin:0 auto;padding:16px 16px 60px}" +
    "#yeral .sekme{display:flex;gap:6px;background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;padding:4px;margin-bottom:12px}" +
    "#yeral .sekme button{flex:1;border:0;border-radius:10px;padding:11px;font:inherit;font-weight:650;background:transparent;color:var(--ink);cursor:pointer}" +
    "#yeral .sekme button[aria-pressed=true]{background:var(--yesil);color:#fff}" +
    "#yeral .kutu{background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;padding:14px;margin-bottom:12px}" +
    "#yeral label{display:block;font-weight:650;margin:2px 0 6px}" +
    "#yeral input{width:100%;font:inherit;font-size:1.05rem;padding:11px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);margin-bottom:10px}" +
    "#yeral input::placeholder{color:var(--soft);opacity:.55}" +
    "#yeral .not{color:var(--soft);font-size:.86rem;margin:0}" +
    "#yeral .hatim{background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;padding:12px 14px;margin-bottom:12px}" +
    "#yeral .satir{display:flex;align-items:center;gap:10px}" +
    "#yeral .satir .ik{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;font-size:1.25rem;background:rgba(184,137,45,.16)}" +
    "#yeral .satir .ad{flex:1;min-width:0;font-weight:800;font-size:1.05rem}" +
    "#yeral .satir .ad small{display:block;font-weight:600;font-size:.82rem;color:var(--soft)}" +
    "#yeral .dg{border-radius:999px;padding:9px 12px;font:650 .9rem/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap;border:1px solid var(--yesil);background:transparent;color:var(--ink)}" +
    "#yeral .dg.ana{background:var(--yesil);color:#fff}" +
    "#yeral .dg[aria-expanded=true]{background:rgba(15,61,46,.12)}" +
    "#yeral .bilgi{margin:10px 0 2px;padding:10px 12px;border-radius:12px;background:rgba(184,137,45,.14);font-size:.95rem}" +
    "#yeral .alt{margin-top:12px}" +
    "#yeral .alt[hidden],#yeral .bilgi[hidden]{display:none}" +
    "#yeral .uc{display:flex;gap:8px;flex-wrap:wrap}" +
    "#yeral .uc .dg{flex:1}" +
    "#yeral .izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin-top:10px}" +
    "#yeral .izgara button,#yeral .liste button{border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);border-radius:12px;padding:11px 8px;font:inherit;font-weight:650;cursor:pointer;text-align:center}" +
    "#yeral .liste{display:flex;flex-direction:column;gap:6px;margin-top:8px}" +
    "#yeral .liste button{text-align:left;display:flex;align-items:center;gap:8px}" +
    "#yeral .liste button small{margin-left:auto;color:var(--soft);font-weight:600}" +
    "#yeral .msj{margin:10px 0 0;font-size:.95rem}" +
    "#yeral .sira{display:flex;gap:8px;margin-top:10px}" +
    "#yeral .sira input{margin:0}" +
    "#yaSoru{position:fixed;inset:0;z-index:92;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    "#yaSoru[hidden]{display:none}" +
    "#yaSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom);max-height:88vh;overflow:auto}" +
    "#yaSoru h3{margin:0 0 8px;font-size:1.08rem}" +
    "#yaSoru p{margin:0 0 10px}" +
    "#yaSoru .yer{font-weight:800;font-size:1.08rem;background:rgba(184,137,45,.16);border-radius:12px;padding:10px 12px}" +
    "#yaSoru label{display:block;font-weight:650;margin:4px 0 6px}" +
    "#yaSoru input{width:100%;font:inherit;font-size:1.05rem;padding:11px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);margin-bottom:10px}" +
    "#yaSoru .d{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:6px}" +
    "#yaSoru .d button{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--yesil);background:transparent;color:var(--ink)}" +
    "#yaSoru .d .ana{background:var(--yesil);color:#fff}" +
    "#yaSoru .hata{color:#b3261e;font-weight:650}" +
    "[data-theme=dark] #yaSoru .hata{color:#ffb4ab}" +
    /* ⚙ Ayarlar → Hatim al, bırak */
    ".hpAyarK .shb{margin:14px 4px 2px;font-size:.8rem;font-weight:800;letter-spacing:.02em;color:var(--soft,#6b5b45);text-transform:uppercase}" +
    ".hpAyarK .byL{padding:4px 0 8px}.hpAyarK .byL p{margin:8px 4px;color:var(--soft,#6b5b45);font-size:.92rem}" +
    ".hpAyarK .by{display:flex;align-items:center;gap:10px;padding:10px 4px 10px 38px;border-bottom:1px dashed var(--cizgi,#e7cfa9)}" +
    ".hpAyarK .by span{flex:1;min-width:0;font-weight:700}.hpAyarK .by small{display:block;font-weight:500;color:var(--soft,#6b5b45);font-size:.8rem}" +
    ".hpAyarK .by button{flex:none;border-radius:999px;padding:8px 14px;font:700 .88rem/1 system-ui,sans-serif;cursor:pointer;border:1.5px solid #a3341f;background:transparent;color:#a3341f}" +
    "[data-theme=dark] .hpAyarK .by button{border-color:#ffb4ab;color:#ffb4ab}" +
    /* Kayıt ol sayfası */
    "#yeral .kayit p.ac{margin:0 0 12px;color:var(--soft)}#yeral .kayit .tm{width:100%;margin-top:4px;padding:14px;border:0;border-radius:12px;background:var(--yesil);color:#fff;font:inherit;font-weight:700;cursor:pointer}" +
    "#yeral .kayit .vz{width:100%;margin-top:10px;padding:13px;border:1.5px solid var(--cizgi,#ccc);border-radius:12px;background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}" +
    "#yeral .kayit .hata{color:#b3261e;font-weight:650;min-height:1.2em;margin:4px 2px 8px}[data-theme=dark] #yeral .kayit .hata{color:#ffb4ab}" +
    /* Ana ekranda mübarek gün hatimleri ve ortak okumalar */
    ".anaBlok{margin:4px 0 14px}.anaBlok h3{margin:6px 4px 8px;font-size:.92rem;font-weight:800;color:var(--soft)}" +
    ".anaBlok .yer small i{font-style:normal;font-weight:800;color:var(--ink)}" +
    ".anaBlok .cubuk{display:block;height:6px;border-radius:99px;background:rgba(15,61,46,.12);overflow:hidden;margin-top:6px}.anaBlok .cubuk i{display:block;height:100%;background:linear-gradient(90deg,var(--yesil),var(--altin))}";
  document.head.appendChild(css);

  var pen = document.createElement("div"); pen.id = "yeral"; pen.hidden = true; pen.setAttribute("role", "dialog"); pen.setAttribute("aria-modal", "true");
  pen.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b></b></div><div class="ic"></div>';
  document.body.appendChild(pen);
  var ic = pen.querySelector(".ic");
  var soru = document.createElement("div"); soru.id = "yaSoru"; soru.hidden = true; soru.innerHTML = "<div></div>"; document.body.appendChild(soru);
  soru.addEventListener("click", function (e) { if (e.target === soru) soruKapa(); });

  /* ---------- kim için ---------- */
  var kayitli = function () { return !!LSg("hp_oku_ad") && !LSg("hp_oku_kayitsiz"); };
  var mod = "kendi", baskaAd = "", baskaTel = "", kayitsizKim = null, kimTamam = false;
  try { kayitsizKim = JSON.parse(LSg("hp_ya_kim") || "null"); } catch (e) {}
  var telHane = function (s) { var d = String(s || "").replace(/\D/g, ""); if (d.indexOf("0090") === 0) d = d.slice(4); else if (d.indexOf("90") === 0 && d.length >= 12) d = d.slice(2); if (d.charAt(0) === "0") d = d.slice(1); return d; };
  var telBicim = function (inp) {
    inp.addEventListener("input", function () {
      var ham = inp.value; if (/^\s*(\+|9)/.test(ham)) { inp.value = ham.replace(/[^\d+ ]/g, ""); return; }
      var d = ham.replace(/\D/g, ""); if (d.charAt(0) === "5") d = "0" + d; d = d.slice(0, 11);
      inp.value = [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(" ");
    });
  };
  /* Yer alacak kişinin bilgisi sunucuya böyle gider */
  function kim() {
    if (kayitli()) {
      if (mod === "kendi") return { kendi: 1, ad: LSg("hp_oku_ad"), a: LSg("hp_oku_a") || "", t: LSg("hp_oku_t") || "" };
      var hs = LSg("hp_oku_a") || LSg("hp_oku_ad");
      return baskaTel ? { ad: baskaAd, tel: baskaTel } : { ad: baskaAd, hesap: hs, t: LSg("hp_oku_t") || "" };
    }
    return kayitsizKim ? { ad: kayitsizKim.ad, tel: kayitsizKim.tel } : null;
  }
  /* Yer almadan önce: kayıtsız kişiden isim ve telefon; "başkası için"de isim yazılmış olmalı */
  function kimHazir(devam) {
    if (kayitli()) {
      if (mod === "baska") {
        var ai = ic.querySelector("#yaBAd"), ti = ic.querySelector("#yaBTel");
        baskaAd = (ai.value || "").replace(/\s+/g, " ").trim().split(" ").map(function (w) { return w ? w.charAt(0).toLocaleUpperCase("tr") + w.slice(1) : w; }).join(" "); baskaTel = (ti.value || "").trim();
        if (baskaAd.length < 3) { ai.focus(); uyar("Yer alınacak kişinin ismini yazın."); return; }
        if (baskaTel && telHane(baskaTel).length !== 10) { ti.focus(); uyar("Telefon numarası 05 ile başlayan 11 hane olmalı (ya da boş bırakın)."); return; }
      }
      return devam();
    }
    if (kimTamam && kayitsizKim) return devam();      /* bu açılışta bir kez sorulur */
    soruAc('<h3>Bilgileriniz</h3><p>Yer alabilmek için isminizi ve telefon numaranızı yazın.</p>' +
      '<label for="yaAd">İsminiz ve soyadınız</label><input id="yaAd" autocomplete="name" autocapitalize="words" value="' + esc(kayitsizKim ? kayitsizKim.ad : "") + '">' +
      '<label for="yaTel">Telefon numaranız</label><input id="yaTel" type="tel" inputmode="numeric" autocomplete="tel" placeholder="05xx xxx xx xx" value="' + esc(kayitsizKim ? kayitsizKim.tel : "") + '">' +
      '<p class="hata" id="yaH"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-ok>Tamam</button></div>');
    var a = soru.querySelector("#yaAd"), t = soru.querySelector("#yaTel"), h = soru.querySelector("#yaH");
    telBicim(t); setTimeout(function () { (a.value ? t : a).focus(); }, 60);
    soru.querySelector("[data-ok]").onclick = function () {
      var ad = a.value.replace(/\s+/g, " ").trim();
      if (ad.length < 3 || ad.indexOf(" ") < 0) { h.textContent = "İsminizi ve soyadınızı yazın."; a.focus(); return; }
      if (telHane(t.value).length !== 10 || telHane(t.value).charAt(0) !== "5") { h.textContent = "Telefon numarası 05 ile başlayan 11 hane olmalı."; t.focus(); return; }
      kayitsizKim = { ad: ad, tel: t.value.trim() }; LSs("hp_ya_kim", JSON.stringify(kayitsizKim)); kimTamam = true;
      soruKapa(); devam();
    };
  }
  var uyarZam = 0;
  function uyar(m) { var u = ic.querySelector("#yaUyari"); if (!u) return; u.textContent = m; u.hidden = !m; clearTimeout(uyarZam); if (m) { u.scrollIntoView({ block: "center", behavior: "smooth" }); uyarZam = setTimeout(function () { u.hidden = true; }, 6000); } }

  /* ---------- alt pencere (onay / sonuç) ---------- */
  function soruAc(html) { soru.firstElementChild.innerHTML = html; soru.hidden = false; var x = soru.querySelector("[data-x]"); if (x) x.onclick = soruKapa; }
  function soruKapa() { soru.hidden = true; }
  function bekle(m) { soruAc('<p style="text-align:center;margin:18px 0">' + esc(m || "Lütfen bekleyin…") + "</p>"); }
  function hata(m) { soruAc('<p class="hata">' + esc(m) + '</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>'); }
  var kimYazi = function () { var k = kim(); if (!k) return ""; if (k.kendi) return ""; return k.hesap ? " (" + k.ad + ", " + k.hesap + " hesabında)" : " – " + k.ad; };
  /* "Almak istiyor musunuz?" → Evet → kayıt */
  function onay(pano, baslik, yerYazi, ek, govde) {
    soruAc("<h3>" + esc(baslik) + "</h3><p class=\"yer\">" + esc(yerYazi) + "</p>" + (ek ? "<p>" + ek + "</p>" : "") +
      "<p>" + (kim() && !kim().kendi && kayitli() ? "<b>" + esc(kim().ad) + "</b> – " : "") + esc(T("onay_soru")) + "</p>" +
      '<div class="d"><button type="button" data-x>' + esc(T("onay_hayir")) + '</button><button type="button" class="ana" data-ok>' + esc(T("onay_evet")) + '</button></div>');
    soru.querySelector("[data-ok]").onclick = function () { kaydet(pano, govde); };
  }
  function kaydet(pano, govde) {
    if (window.HPMetin && HPMetin.ONIZLEME) return hata("Önizlemede kayıt yapılmaz.");
    var k = kim(); if (!k) return kimHazir(function () { kaydet(pano, govde); });
    bekle("Kaydediliyor…");
    cagir("yerAl", Object.assign({ pano: pano, kim: k }, govde)).then(function (j) {
      if (j && j.ok) return basarili(pano, j, k);
      if (j && j.degisti && j.teklif) return onay(pano, AD[pano], j.teklif.etiket, "Az önce teklif edilen yer başkası tarafından alındı. Şu an boş olan ilk yer bu.", pano === "kuran" ? { c: j.teklif.c, r: j.teklif.r } : { g: j.teklif.g, s: j.teklif.s });
      if (j && j.dolu) return hata("Bu yer az önce başkası tarafından alındı. Lütfen başka bir yer seçin.");
      hata((j && j.error) || "Kaydedilemedi.");
    }, function (e) { hata(hataYaz(e)); });
  }
  function basarili(pano, j, k) {
    var kendi = !kayitli() || k.kendi, link = "";
    if (!kendi && j.t && k.tel) link = location.origin + location.pathname + "?t=" + j.t;
    soruAc("<h3>" + esc(T("kayit_baslik")) + '</h3><p class="yer">' + esc(AD[pano]) + ": " + esc(j.yer) + "</p>" +
      "<p>" + (kendi ? esc(T("kayit_kendi")) : esc(T("kayit_baska", { ad: j.a ? j.a + " (" + j.ad + ")" : j.ad }))) + "</p>" +
      '<div class="d">' + (link ? '<button type="button" data-wa>📤 Okuma linkini gönder</button>' : "") +
      (kendi ? '<button type="button" class="ana" data-ok>' + esc(T("kayit_oku")) + '</button>' : '<button type="button" class="ana" data-x>Tamam</button>') + "</div>");
    var w = soru.querySelector("[data-wa]");
    if (w) w.onclick = function () {
      var d = telHane(k.tel), m = T("kayit_link_mesaj", { hatim: AD[pano], yer: j.yer, link: link });
      location.href = "https://wa.me/90" + d + "?text=" + encodeURIComponent(m);
    };
    var ok = soru.querySelector("[data-ok]");
    var git = function () {
      /* kendisi için: okuyucu bu telefonda kayıtlı olur, normal okuma sayfası (okuma yerleri) güncel yerlerle açılır */
      if (!kayitli()) { LSs("hp_oku_ad", j.ad); LSs("hp_oku_a", j.a || ""); if (j.t) LSs("hp_oku_t", j.t); }
      LSs("hp_oku_kayitsiz", null);
      try { sessionStorage.removeItem("hp_ky_oturum"); } catch (e) {}
      /* sunucu kişinin yerlerini de verdiyse liste hemen açılır (okuma dizini gecikse de) */
      LSs("hp_oku_link", Array.isArray(j.L) && j.L.length ? linkYap(j.ad, j.L) : null);
      location.replace(location.pathname);
    };
    if (ok) ok.onclick = git;
    /* Kayıt olup hatim alan kişi: kısa bir bekleyişten sonra okuma sayfası kendiliğinden açılır */
    if (ok && kayitAkisi) setTimeout(function () { if (!soru.hidden) git(); }, 2200);
  }
  var OKU_PANO = { kuran: "Kur'an Hatmi", ucaylar: "Üç Aylar Hatmi", cevsen: "Cevşen Hatmi" };
  var linkYap = function (ad, L) {
    return "?ad=" + encodeURIComponent(ad) + L.map(function (e) { return "&l=" + encodeURIComponent((OKU_PANO[e.pano] || "Okuma") + (e.ek ? " – " + e.ek : "") + "|" + e.q); }).join("") + "&n=1";
  };

  /* ---------- sayfa ---------- */
  var durum = null, mubarek = null;
  function ciz() {
    var h = "";
    if (kayitli()) {
      h += '<div class="sekme" role="group"><button type="button" data-m="kendi" aria-pressed="' + (mod === "kendi") + '">' + esc(T("yeral_kendi")) + '</button><button type="button" data-m="baska" aria-pressed="' + (mod === "baska") + '">' + esc(T("yeral_baska")) + '</button></div>';
      if (mod === "baska") h += '<div class="kutu"><label for="yaBAd">Yer alınacak kişinin ismi</label><input id="yaBAd" autocapitalize="words" value="' + esc(baskaAd) + '">' +
        '<label for="yaBTel">Telefon numarası</label><input id="yaBTel" type="tel" inputmode="numeric" placeholder="05xx xxx xx xx" value="' + esc(baskaTel) + '">' +
        '<p class="not">' + esc(T("yeral_baska_not")) + '</p></div>';
    }
    h += '<p id="yaUyari" class="hata kutu" hidden style="color:#b3261e;font-weight:650"></p>';
    /* hatimlerin sırası ve görünürlüğü yönetici panosundan değişir */
    var sira = window.HPMetin ? HPMetin.gorunen("yeral") : ["kuran", "ucaylar", "cevsen", "mubarek"];
    sira.forEach(function (p) {
      if (p === "mubarek") {
        if (!(mubarek && mubarek.length)) return;
        h += '<p style="color:var(--soft);font-weight:650;margin:18px 4px 8px">' + esc(T("mubarek_baslik")) + '</p>';
        mubarek.forEach(function (e) {
          var kalan = Math.max(0, (e.toplam || 0) - (e.alinan || 0));
          h += '<div class="hatim"><div class="satir"><span class="ik">' + IK.mubarek + '</span><span class="ad">' + esc(e.ad) +
            "<small>" + (e.son ? esc(e.son) + " · " : "") + kalan + " boş cüz</small></span>" +
            '<button type="button" class="dg ana" data-mh="' + esc(e.id) + '">' + esc(T("dugme_cuzal")) + '</button></div></div>';
        });
        return;
      }
      h += '<div class="hatim" data-p="' + p + '"><div class="satir"><span class="ik">' + IK[p] + '</span><span class="ad">' + esc(AD[p]) + '</span>' +
        '<button type="button" class="dg" data-bilgi aria-expanded="false">' + esc(T("dugme_bilgi")) + '</button><button type="button" class="dg ana" data-al>' + esc(T("dugme_yeral")) + '</button></div>' +
        '<p class="bilgi" hidden>' + esc(BILGI[p]) + "</p>" + (p === "ucaylar" ? '<div class="alt" hidden></div>' : "") + "</div>";
    });
    ic.innerHTML = h;
    var bt = ic.querySelector("#yaBTel"); if (bt) telBicim(bt);
    ic.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { var a = ic.querySelector("#yaBAd"), t = ic.querySelector("#yaBTel"); if (a) { baskaAd = a.value; baskaTel = t.value; } mod = b.getAttribute("data-m"); ciz(); if (mod === "baska") ic.querySelector("#yaBAd").focus(); }; });
    ic.querySelectorAll(".hatim[data-p]").forEach(function (d) {
      var p = d.getAttribute("data-p"), bi = d.querySelector("[data-bilgi]"), bp = d.querySelector(".bilgi");
      bi.onclick = function () { bp.hidden = !bp.hidden; bi.setAttribute("aria-expanded", String(!bp.hidden)); };
      d.querySelector("[data-al]").onclick = function () { kimHazir(function () { yerAl(p, d); }); };
    });
    ic.querySelectorAll("[data-mh]").forEach(function (b) {
      b.onclick = function () {
        /* Mübarek gün hatmi sayfası açılır; isim kutusu bu telefondaki isimle dolu gelir */
        var k = kim(); if (k && !k.kendi && k.ad) LSs("mh_ad", k.ad); else if (LSg("hp_oku_ad")) LSs("mh_ad", LSg("hp_oku_ad"));
        location.href = "../mubarek/?h=" + encodeURIComponent(b.getAttribute("data-mh"));
      };
    });
  }
  function durumAl() { return cagir("yerDurum").then(function (j) { durum = j || {}; return durum; }); }
  function yerAl(p, d) {
    if (p === "ucaylar") return ucAc(d);
    bekle("Boş yer aranıyor…");
    durumAl().then(function (j) {
      if (p === "kuran") {
        if (!j.kuran) return hata("Kur'an hatmi bilgisi alınamadı.");
        onay("kuran", AD.kuran, j.kuran.etiket, esc(T("kuran_teklif_not")) + (j.kuran.yeni ? " (Bütün hatimler dolu olduğu için yeni bir hatim açılır.)" : ""), { c: j.kuran.c, r: j.kuran.r });
      } else {
        if (!j.cevsen) return hata("Cevşen hatmi bilgisi alınamadı.");
        if (j.cevsen.dolu) return hata("Cevşen hatminde şu an boş yer yok.");
        onay("cevsen", AD.cevsen, j.cevsen.etiket, esc(T("cevsen_teklif_not")), { g: j.cevsen.g, s: j.cevsen.s });
      }
    }, function (e) { hata(hataYaz(e)); });
  }

  /* ---------- Üç Aylar: Cüz al / Sure al / Sayfa al ---------- */
  function ucAc(d) {
    var alt = d.querySelector(".alt");
    if (!alt.hidden && alt.querySelector(".uc")) { alt.hidden = true; return; }
    alt.hidden = false;
    alt.innerHTML = '<div class="uc"><button type="button" class="dg" data-t="cuz">Cüz al</button><button type="button" class="dg" data-t="sure">Sure al</button><button type="button" class="dg" data-t="sayfa">Sayfa al</button></div><div class="ici"></div>';
    var ici = alt.querySelector(".ici");
    alt.querySelectorAll("[data-t]").forEach(function (b) {
      b.onclick = function () {
        alt.querySelectorAll("[data-t]").forEach(function (x) { x.classList.toggle("ana", x === b); });
        var t = b.getAttribute("data-t");
        if (t === "cuz") ucCuz(ici); else if (t === "sure") ucSure(ici); else ucSayfa(ici);
      };
    });
  }
  function ucCuz(ici) {
    ici.innerHTML = '<p class="msj">Boş cüzler yükleniyor…</p>';
    durumAl().then(function (j) {
      var L = (j.ucaylar && j.ucaylar.bosCuz) || [];
      if (!L.length) { ici.innerHTML = '<p class="msj">Şu an tamamen boş cüz yok. Sure ya da sayfa alabilirsiniz.</p>'; return; }
      ici.innerHTML = '<p class="msj">Boş cüzler (birine dokunun):</p><div class="izgara">' + L.map(function (n) { return '<button type="button" data-c="' + n + '">' + n + ". cüz</button>"; }).join("") + "</div>";
      ici.querySelectorAll("[data-c]").forEach(function (b) {
        b.onclick = function () {
          var c = +b.getAttribute("data-c"); bekle();
          cagir("yerTeklif", { pano: "ucaylar", tur: "cuz", cuz: c }).then(function (t) {
            if (t && t.teklif) onay("ucaylar", AD.ucaylar, t.teklif.etiket, "", { r: t.teklif.r });
            else hata(t && t.dolu ? "Bu cüz az önce alındı. Başka bir cüz seçin." : (t && t.error) || "Teklif alınamadı.");
          }, function (e) { hata(hataYaz(e)); });
        };
      });
    }, function (e) { ici.innerHTML = '<p class="msj">' + esc(hataYaz(e)) + "</p>"; });
  }
  function ucSure(ici) {
    ici.innerHTML = '<label for="yaSure" style="margin-top:12px">Almak istediğiniz sure</label><input id="yaSure" autocomplete="off" placeholder="Sure adını yazın (ör. Yâsîn)"><div class="liste" id="yaSL"></div><p class="msj" id="yaSM"></p>';
    var inp = ici.querySelector("#yaSure"), L = ici.querySelector("#yaSL"), M = ici.querySelector("#yaSM");
    var sureler = function () { return (durum && durum.ucaylar && durum.ucaylar.sureler) || []; };
    if (!sureler().length) durumAl().catch(function () {});
    setTimeout(function () { inp.focus(); }, 60);
    inp.addEventListener("input", function () {
      var q = norm(inp.value).replace(/ (suresi|sure)$/, ""); L.innerHTML = ""; M.textContent = "";
      if (q.length < 2) return;
      var S = sureler(), B = (durum && durum.ucaylar && durum.ucaylar.boy) || [];
      var A = S.map(function (ad, i) { var n = norm(ad); return { i: i, ad: ad, p: n === q ? 0 : n.indexOf(q) === 0 ? 1 : n.replace(/ /g, "").indexOf(q.replace(/ /g, "")) >= 0 ? 2 : 9 }; })
        .filter(function (x) { return x.p < 9; }).sort(function (a, b) { return a.p - b.p || a.i - b.i; }).slice(0, 6);
      A.forEach(function (x) {
        var b = document.createElement("button"); b.type = "button";
        b.innerHTML = "<span>" + esc(x.ad) + " suresi</span><small>" + (B[x.i] != null ? String(B[x.i]).replace(".", ",") + " sayfa" : "") + "</small>";
        b.onclick = function () { inp.value = x.ad; L.innerHTML = ""; sureSor(x.i + 1, M); };
        L.appendChild(b);
      });
    });
  }
  function sureSor(s, M) {
    bekle("Sure kontrol ediliyor…");
    cagir("yerTeklif", { pano: "ucaylar", tur: "sure", sure: s }).then(function (t) {
      if (t && t.bos) return onay("ucaylar", AD.ucaylar, t.teklif.etiket, "Bu sure boş, alabilirsiniz (" + t.teklif.boy + " sayfa).", { r: t.teklif.r });
      if (t && t.oneriler) {
        var h = "<h3>" + esc(t.sure) + " suresi dolu</h3><p>Uzunluğu yakın şu sureler boş; birini seçebilirsiniz:</p><div class=\"liste\" style=\"display:flex;flex-direction:column;gap:6px\">" +
          t.oneriler.map(function (o, i) { return '<button type="button" data-o="' + i + '" style="border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);border-radius:12px;padding:11px;font:inherit;font-weight:650;text-align:left;cursor:pointer">' + esc(o.etiket) + ' <small style="color:var(--soft)">· ' + esc(o.boy) + " sayfa</small></button>"; }).join("") +
          '</div><div class="d"><button type="button" data-x>Kapat</button></div>';
        if (!t.oneriler.length) h = "<h3>" + esc(t.sure) + ' suresi dolu</h3><p>Uzunluğu yakın boş sure kalmadı. Sayfa almayı deneyebilirsiniz.</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>';
        soruAc(h);
        soru.querySelectorAll("[data-o]").forEach(function (b) { b.onclick = function () { var o = t.oneriler[+b.getAttribute("data-o")]; onay("ucaylar", AD.ucaylar, o.etiket, "Bu sure boş, alabilirsiniz (" + o.boy + " sayfa).", { r: o.r }); }; });
        return;
      }
      hata((t && t.error) || "Teklif alınamadı.");
    }, function (e) { hata(hataYaz(e)); });
  }
  function ucSayfa(ici) {
    ici.innerHTML = '<label for="yaSay" style="margin-top:12px">İstediğiniz sayfa miktarı</label><div class="sira"><input id="yaSay" type="number" inputmode="numeric" min="1" max="20" placeholder="Kaç sayfa?"><button type="button" class="dg ana" data-b>Yer bul</button></div>' +
      '<p class="not" style="margin-top:8px">Boş sayfası kalan cüzlerden, tamamlanmaya en yakın olandan verilir.</p>';
    var inp = ici.querySelector("#yaSay"); setTimeout(function () { inp.focus(); }, 60);
    var bul = function () {
      var n = Math.floor(+inp.value); if (!(n >= 1 && n <= 20)) { inp.focus(); return; }
      bekle("Boş sayfa aranıyor…");
      cagir("yerTeklif", { pano: "ucaylar", tur: "sayfa", n: n }).then(function (t) {
        if (t && t.teklif) return onay("ucaylar", AD.ucaylar, t.teklif.etiket, t.teklif.tamamlar ? "Bu sayfalar o cüzü tamamlıyor." : "", { r: t.teklif.r });
        if (t && t.yok) return hata(t.enFazla ? "İstediğiniz miktarda bitişik boş sayfa kalmadı. Şu an en fazla " + t.enFazla + " sayfa verilebilir." : "Üç Aylar hatminde boş sayfa kalmadı. Sure almayı deneyebilirsiniz.");
        hata((t && t.error) || "Teklif alınamadı.");
      }, function (e) { hata(hataYaz(e)); });
    };
    ici.querySelector("[data-b]").onclick = bul;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") bul(); });
  }

  /* ---------- aç / kapa (telefonun geri tuşu sayfayı kapatır) ---------- */
  var kayitAkisi = false;
  function ac(sec) {
    adlar(); pen.querySelector(".ust b").textContent = T("yeral_baslik");
    mod = "kendi";
    if (!(sec && sec.kayit)) { kimTamam = false; kayitAkisi = false; }
    var acikti = !pen.hidden;
    pen.hidden = false; document.documentElement.style.overflow = "hidden"; ciz(); pen.scrollTop = 0;
    if (!acikti) try { history.pushState({ yeral: 1 }, ""); } catch (e) {}
    durumAl().catch(function () {});
    cagir("acikListe").then(function (j) { if (j && Array.isArray(j.liste)) { mubarek = j.liste.filter(function (e) { return !e.kapali; }); if (!pen.hidden && mubarek.length && !pen.querySelector(".kayit")) ciz(); } }, function () {});
  }
  /* "Kayıt Ol": isim ve telefon istenir; Tamam'a basınca kısa bir bilgi ekranı (hatim yeri ☰ Menü'den alınır) çıkar,
     sonra okuma ana ekranı açılır. Hatim alma sayfası kendiliğinden açılmaz. */
  function kayitBilgi(ad) {
    var d = document.createElement("div"); d.id = "kayitBilgi";
    d.innerHTML = '<div class="kb"><div class="kbI">✓</div><h2>' + esc(T("kayit_bilgi_baslik").replace("{ad}", ad.split(" ")[0])) + '</h2><p>' + esc(T("kayit_bilgi")) + '</p>' +
      '<button type="button">Tamam</button><i class="kbS"></i></div>';
    var st = document.createElement("style");
    st.textContent = "#kayitBilgi{position:fixed;inset:0;z-index:95;background:var(--yesil,#1f5c45);color:#fff;display:flex;align-items:center;justify-content:center;padding:28px;animation:kbA .25s ease}" +
      "#kayitBilgi .kb{max-width:420px;text-align:center}#kayitBilgi .kbI{width:72px;height:72px;margin:0 auto 14px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-size:2.2rem;font-weight:900}" +
      "#kayitBilgi h2{margin:0 0 12px;font-size:1.45rem}#kayitBilgi p{margin:0 0 18px;line-height:1.55;font-size:1.05rem;opacity:.95}" +
      "#kayitBilgi .kbM{display:inline-block;padding:10px 18px;border-radius:999px;border:2px solid rgba(255,255,255,.85);font-weight:800;margin-bottom:22px}" +
      "#kayitBilgi button{display:block;width:100%;padding:14px;border:0;border-radius:12px;background:#fff;color:var(--yesil,#1f5c45);font:inherit;font-weight:800;cursor:pointer}" +
      "#kayitBilgi .kbS{display:block;height:3px;margin-top:14px;background:rgba(255,255,255,.7);border-radius:3px;animation:kbS 7s linear forwards}" +
      "@keyframes kbA{from{opacity:0}to{opacity:1}}@keyframes kbS{from{width:100%}to{width:0}}";
    d.appendChild(st); document.body.appendChild(d);
    var bitti = false, son = function () {
      if (bitti) return; bitti = true; d.remove();
      try { history.replaceState({ ky: 1 }, ""); } catch (e) {}
      if (window.HPKayitsizGir) HPKayitsizGir(true);
      /* kişi değişti: ortak okumalar bu kişinin yerleriyle yeniden alınır */
      anaIstek = null; anaVeriAl().then(function () { var e = document.getElementById("anaBlok"); if (e) e.remove(); anaYerlestir(); });
      setTimeout(function () { var m = document.getElementById("ayarBtn"); if (m && m.animate) m.animate([{ transform: "scale(1)" }, { transform: "scale(1.18)" }, { transform: "scale(1)" }], { duration: 650, iterations: 3 }); }, 400);
    };
    d.querySelector("button").onclick = son; setTimeout(son, 7000);
  }
  /* (eski akış: Tamam'a basınca hatim alma sayfası açılırdı) */
  function kayit() {
    if (kayitli()) return ac();
    pen.querySelector(".ust b").textContent = T("kayit_ol_baslik");
    pen.hidden = false; document.documentElement.style.overflow = "hidden"; pen.scrollTop = 0;
    try { history.pushState({ yeral: 1 }, ""); } catch (e) {}
    ic.innerHTML = '<form class="kutu kayit" novalidate><p class="ac">' + esc(T("kayit_ol_aciklama")) + '</p>' +
      '<label for="kyAd">İsminiz ve soyadınız</label><input id="kyAd" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="' + esc(kayitsizKim ? kayitsizKim.ad : "") + '">' +
      '<label for="kyTel">Telefon numaranız</label><input id="kyTel" type="tel" inputmode="numeric" autocomplete="tel" enterkeyhint="done" placeholder="05xx xxx xx xx" value="' + esc(kayitsizKim ? kayitsizKim.tel : "") + '">' +
      '<p class="hata" id="kyH"></p><button type="submit" class="tm">' + esc(T("kayit_ol_tamam")) + '</button>' +
      '<button type="button" class="vz" data-vz>' + esc(T("kayit_ol_vazgec")) + '</button></form>';
    ic.querySelector("[data-vz]").onclick = function () { if (history.state && history.state.yeral) history.back(); else kapa(); };   /* önceki ekrana döner */
    var a = ic.querySelector("#kyAd"), t = ic.querySelector("#kyTel"), h = ic.querySelector("#kyH");
    telBicim(t); setTimeout(function () { (a.value ? t : a).focus(); }, 80);
    a.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); t.focus(); } });
    ic.querySelector("form").onsubmit = function (e) {
      e.preventDefault();
      var ad = a.value.replace(/\s+/g, " ").trim().split(" ").map(function (w) { return w ? w.charAt(0).toLocaleUpperCase("tr") + w.slice(1) : w; }).join(" ");
      if (ad.length < 3 || ad.indexOf(" ") < 0) { h.textContent = "İsminizi ve soyadınızı yazın."; a.focus(); return; }
      if (telHane(t.value).length !== 10 || telHane(t.value).charAt(0) !== "5") { h.textContent = "Telefon numarası 05 ile başlayan 11 hane olmalı."; t.focus(); return; }
      try { document.activeElement.blur(); } catch (x) {}
      var tel = t.value.trim(), btn = ic.querySelector(".tm"), yeni = function () {
        kayitsizKim = { ad: ad, tel: tel }; LSs("hp_ya_kim", JSON.stringify(kayitsizKim)); kimTamam = true; kayitAkisi = true;
        kapa(); kayitBilgi(ad);
      };
      /* aynı isim ve telefonla kaydı olan kişi: yeni kayıt açılmaz, kendi sayfasına girer */
      if (!window.HPKayitliMi || (window.HPMetin && HPMetin.ONIZLEME)) return yeni();
      btn.disabled = true; btn.textContent = "Kontrol ediliyor…";
      HPKayitliMi(ad, tel).then(function (girdi) {
        if (girdi) { btn.textContent = "Kaydınız bulundu, yerleriniz açılıyor…"; return; }
        btn.disabled = false; btn.textContent = T("kayit_ol_tamam"); yeni();
      }, function () { btn.disabled = false; btn.textContent = T("kayit_ol_tamam"); yeni(); });
    };
  }
  function kapa() { soruKapa(); pen.hidden = true; document.documentElement.style.overflow = ""; }
  pen.querySelector(".ust button").onclick = function () { if (history.state && history.state.yeral) history.back(); else kapa(); };
  window.addEventListener("popstate", function () { if (!soru.hidden) { soruKapa(); try { history.pushState({ yeral: 1 }, ""); } catch (e) {} return; } if (!pen.hidden) kapa(); });

  /* ---------- ⚙ Ayarlar → "Hatim al, bırak" ----------
     Hatim al: yer alma sayfası. Hatim bırak (kayıtlı okuyucu): panodaki yerleri sıralanır, her birinin yanında "Bırak";
     "Emin misiniz?" sorusuna Evet denirse kayıt panodan silinir, yöneticiye bildirim (e-posta) gider. */
  function ayarBolum(kutu, ayarKapa, satir) {
    var h = document.createElement("div"); h.className = "shb"; h.textContent = T("ayar_hatim_baslik"); kutu.appendChild(h);
    /* Hatim al: menünün en belirgin satırı (yeşil zemin, büyük yazı, altında hatim türleri) */
    var ha = satir("➕", esc(T("ayar_hatim_al")), null, function () { ayarKapa(); if (kayitli()) ac(); else if (kayitsizKim && kayitsizKim.ad && kayitsizKim.tel) { kimTamam = true; kayitAkisi = true; ac({ kayit: 1 }); } else kayit(); }, esc(T("ayar_hatim_al_alt")));
    ha.classList.add("srAna"); kutu.appendChild(ha);
    if (!document.getElementById("srAnaSt")) { var st = document.createElement("style"); st.id = "srAnaSt";
      st.textContent = ".sr.srAna{background:var(--yesil,#1f5c45)!important;color:#fff!important;border:0!important;border-radius:14px;margin:6px 0 12px;padding:15px 14px!important;box-shadow:0 2px 8px rgba(0,0,0,.18)}" +
        ".sr.srAna .sy{font-size:1.12rem;font-weight:800;color:#fff}.sr.srAna .sy small{display:block;font-size:.8rem;font-weight:600;opacity:.9;color:#fff;margin-top:2px}" +
        ".sr.srAna .si{background:rgba(255,255,255,.2);border-radius:50%;width:36px;height:36px;display:inline-flex;align-items:center;justify-content:center}.sr.srAna .ok{color:#fff;opacity:1}";
      document.head.appendChild(st); }
    if (!kayitli()) return;
    var L = document.createElement("div"); L.className = "byL"; L.hidden = true;
    var r = satir("🚪", esc(T("ayar_hatim_birak")), null, function () { L.hidden = !L.hidden; if (!L.hidden) yerlerim(L); });
    kutu.appendChild(r); kutu.appendChild(L);
  }
  var benKim = function () { return { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "", t: LSg("hp_oku_t") || "" }; };
  function yerlerim(L) {
    L.innerHTML = "<p>Yerleriniz yükleniyor…</p>";
    cagir("yerlerim", { kim: benKim() }).then(function (j) {
      var Y = (j && j.yerler) || [];
      if (j && j.error) { L.innerHTML = "<p>" + esc(j.error) + "</p>"; return; }
      if (!Y.length) { L.innerHTML = "<p>" + esc(T("birak_yok")) + "</p>"; return; }
      L.innerHTML = "";
      Y.forEach(function (y) {
        var d = document.createElement("div"); d.className = "by";
        d.innerHTML = "<span>" + esc(y.etiket) + "<small>" + esc(AD[y.pano] || y.hatim || "") + "</small></span><button type=\"button\">" + esc(T("birak_dugme")) + "</button>";
        d.querySelector("button").onclick = function () { birakSor(y, d, L); };
        L.appendChild(d);
      });
    }, function (e) { L.innerHTML = "<p>" + esc(hataYaz(e)) + "</p>"; });
  }
  function birakSor(y, d, L) {
    soruAc("<h3>" + esc(T("birak_soru_baslik")) + '</h3><p class="yer">' + esc(AD[y.pano] || y.hatim) + ": " + esc(y.etiket) + "</p><p>" + esc(T("birak_soru")) + "</p>" +
      '<div class="d"><button type="button" data-x>Hayır</button><button type="button" class="ana" data-ok>Evet, bırakıyorum</button></div>');
    soru.querySelector("[data-ok]").onclick = function () {
      bekle("Kaydediliyor…");
      var g = Object.assign({ kim: benKim(), pano: y.pano }, y.pano === "kuran" ? { c: y.c, r: y.r } : y.pano === "cevsen" ? { g: y.g, s: y.s } : { id: y.id });
      cagir("yerBirak", g).then(function (j) {
        if (j && j.ok) {
          d.remove(); if (!L.querySelector(".by")) L.innerHTML = "<p>" + esc(T("birak_yok")) + "</p>";
          soruAc("<h3>✓ " + esc(T("birak_tamam_baslik")) + '</h3><p class="yer">' + esc(AD[y.pano] || y.hatim) + ": " + esc(j.yer || y.etiket) + "</p><p>" + esc(T("birak_tamam")) + '</p><div class="d"><button type="button" class="ana" data-ok>Tamam</button></div>');
          /* okuma listesi güncel yerlerle yeniden açılır */
          soru.querySelector("[data-ok]").onclick = function () { LSs("hp_oku_link", null); location.replace(location.pathname); };
          return;
        }
        if (j && j.talep) return soruAc("<h3>" + esc(T("birak_talep_baslik")) + "</h3><p>" + esc(T("birak_talep")) + '</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>');
        if (j && j.yok) { yerlerim(L); return hata("Bu yer artık sizin adınıza görünmüyor; liste yenilendi."); }
        hata((j && j.error) || "Olmadı. Tekrar deneyin.");
      }, function (e) { hata(hataYaz(e)); });
    };
  }

  /* ---------- Ana ekran: mübarek gün hatimleri ve ortak okumalar ----------
     Giriş ekranı dışında (kayıtsız bölüm ve okuma yerleri) herkes görür. Mübarek gün hatimleri panodaki
     "Mübarek Gün Hatimleri"nde açık (kapatılmamış) olanlardır; ortak okumalar yönetici "Okuma Uygulaması" panosundan açılır. */
  var ORTAK_HZ = { sekine: 8, tefriciye: 6, tahmidiye: 11 };
  (function () { var st = document.createElement("style"); st.textContent =
    ".anaBlok .obas{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".anaBlok .rz{flex:none;font-size:.78rem;font-weight:800;padding:4px 10px;border-radius:999px;background:#1f6b4f;color:#fff;white-space:nowrap}" +
    ".anaBlok .rz.rzD{background:#8a8a8a}.anaBlok .rz.rzT{background:#b8892b}" +
 ".anaBlok .ybB{display:inline-block;margin-top:6px;padding:7px 14px;border-radius:999px;border:1.5px solid #b8892b;color:#8a6516;font-weight:800;font-size:.85rem;background:transparent}" +
    ".anaBlok .rzK{flex:none;display:flex;flex-direction:column;align-items:flex-end;gap:3px}.anaBlok .obas{align-items:flex-start}" +
    ".anaBlok .brk{display:inline-block;font-size:.76rem;font-weight:700;color:#a3341f;text-decoration:underline;cursor:pointer}:root[data-theme=dark] .anaBlok .brk{color:#ffb4ab}" +
    ".anaBlok .rzY{font-weight:700;color:#1f6b4f}:root[data-theme=dark] .anaBlok .rzY{color:#7fd0a8}";
    document.head.appendChild(st); })();
  /* telefon kimliği: kişi başı bir okumalı ortak okumalarda (Tahmidiye) yer alan telefonu tanır */
  /* Ortak okumada yer, telefona değil KİŞİYE göre tutulur: aynı telefonda başka biri olarak girilince onun yerleri görünür.
     Kişi kodu: (aracı | isim) adından üretilir; kayıtsız (ismi bilinmeyen) kişinin kodu yoktur, ona ortak okumalar gösterilmez. */
  function kimBilgi() {
    if (kayitli()) return { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "" };
    if (kayitsizKim && kayitsizKim.ad && kayitsizKim.tel) return { ad: kayitsizKim.ad, a: "" };
    return null;
  }
  function kisiKod() {
    var k = kimBilgi(); if (!k || !k.ad) return "";
    var n = function (x) { return String(x || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); }, s = n(k.a) + "|" + n(k.ad);
    var h1 = 0x811c9dc5, h2 = 0x1b873593;
    for (var i = 0; i < s.length; i++) { var c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 ^ c, 2654435761); }
    return "k" + (h1 >>> 0).toString(36) + (h2 >>> 0).toString(36);
  }
  function ortakOkumaAc(o) {
    var hz = ORTAK_HZ[o.tur] || 8, geri = location.origin + location.pathname;
    location.href = "../kuran-oku/?hz=" + hz + "&tum=1&tkr=" + encodeURIComponent(o.tur) + "&ortak=" + encodeURIComponent(o.id) + "&oad=" + encodeURIComponent(o.ad) + "&iz=serbest&kk=" + kisiKod() + "&kad=" + encodeURIComponent((kimBilgi() || {}).ad || "") + "&geri=" + encodeURIComponent(geri);
  }
  function ortakBenYaz(o, ben) { o.ben = ben; try { sessionStorage.setItem("hp_ana_blok", JSON.stringify(anaVeri)); } catch (e) {} }
  /* Ön alım: Tahmidiye'de herkes bir yer (bir okuma) alır; Tefriciye'de istediği kadar adet pay alır, sonra ilave pay da alabilir.
     Alınan toplam hedefi geçemez; yer/pay yoksa okunmaz. */
  var inpSt = "width:100%;box-sizing:border-box;font:inherit;padding:11px;border-radius:10px;border:1px solid var(--line,#ccc);margin:6px 0 10px";
  function ortakDurumYaz(o, j) { ["alinan", "ben", "benN", "benO", "say"].forEach(function (k) { if (j[k] != null) o[k] = j[k]; }); ortakBenYaz(o, o.ben); }
  /* rozetIle: başlığın yanındaki "Yer al / İlave yer al" yazısına dokunuldu (karta dokununca yeri olan okumaya gider) */
  function ortakYerAl(o, rozetIle) {
    var kalan = Math.max(0, (o.hedef || 0) - (o.alinan || 0)), tr = function (n) { return (+n || 0).toLocaleString("tr"); };
    if (o.tamamlandi) { if (o.ben) return ortakOkumaAc(o); return hata("Bu ortak okuma tamamlandı. Allah kabul etsin."); }
    if (o.ben === 1 && (!rozetIle || !kalan)) return ortakOkumaAc(o);   /* okunacak yeri var: okumaya */
    if (!kalan) return hata("Bu ortak okumanın bütün yerleri alındı. Allah kabul etsin.");
    if (!kisiKod()) return;
    var ad = (kimBilgi() || {}).ad || "";   /* kişi belli: isim sorulmaz */
    var ilave = !!o.ben;
    var h = "<h3>👥 " + esc(o.ad) + "</h3>";
    if (!o.adet && ilave) h += "<p>Bir yer daha alınsın mı? (ör. aileniz için)</p>" + '<p class="yer">Boş yer: ' + tr(kalan) + "</p>";
    else if (!o.adet) h += "<p>Okumadan önce kendinize yer alın. Okuyunca sayfanın sağ altındaki “✓ Okudum”a dokunun.</p>" + '<p class="yer">Boş yer: ' + tr(kalan) + " (" + tr(o.hedef) + " kişiden)</p>";
    else if (ilave) h += '<p class="yer">Aldığınız: ' + tr(o.benN) + " adet<br>Okunan: " + tr(o.benO) + " · Kalan: " + tr(o.benN - o.benO) + "</p>" + (kalan ? "<p>İlave adet almak isterseniz sayısını yazın. Boş: " + tr(kalan) + " adet</p>" : "<p>Yerler doldu; ilave adet alınamıyor.</p>");
    else h += "<p>Kaç adet okuyacaksanız o kadar yer alın. Okudukça sayacınız ilerler.</p>" + '<p class="yer">Boş: ' + tr(kalan) + " adet (hedef " + tr(o.hedef) + ")</p>";
    if (o.adet && kalan) h += '<input id="oAlN" type="number" inputmode="numeric" min="1" max="' + kalan + '" placeholder="Adet (ör. ' + Math.min(100, kalan) + ')" style="' + inpSt + '">';
    h += '<div class="d"><button type="button" data-x>Vazgeç</button>' +
      (ilave && o.adet && o.ben === 1 ? '<button type="button" data-oku>Okumaya devam</button>' : "") +   /* Tahmidiye ilave penceresi: yalnız Vazgeç ve İlave yer al */
      (kalan ? '<button type="button" class="ana" data-al>' + (ilave ? (o.adet ? "İlave adet al" : "İlave yer al") : "Yer al ve oku") + "</button>" : "") + "</div>";
    soruAc(h);
    var ok = soru.querySelector("[data-oku]"); if (ok) ok.onclick = function () { soruKapa(); ortakOkumaAc(o); };
    var al = soru.querySelector("[data-al]"); if (!al) return;
    al.onclick = function () {
      var b = this, ai = soru.querySelector("#oAlAd"), ni = soru.querySelector("#oAlN");
      var a = ai ? (ai.value || "").replace(/\s+/g, " ").trim() : (LSg("hp_ortak_ad") || ad);
      if (ai && a.length < 2) { ai.focus(); return; }
      var n = ni ? Math.floor(+ni.value || 0) : 1;
      if (ni && n < 1) { ni.focus(); return; }
      if (ai) LSs("hp_ortak_ad", a);
      b.disabled = true; b.textContent = "Alınıyor…";
      cagir("ortakAl", { id: o.id, c: kisiKod(), c2: LSg("hp_cihaz") || "", ad: a, adet: n }).then(function (j) {
        if (j && j.ok) {
          ortakDurumYaz(o, j);
          if (o.adet && j.verilen && j.verilen < n) {
            soruAc("<h3>👥 " + esc(o.ad) + "</h3><p>Boşta " + tr(j.verilen) + " adet kalmıştı, hepsi size verildi. Aldığınız: " + tr(j.benN) + " adet.</p>" + '<div class="d"><button type="button" class="ana" data-oku>Okumaya başla</button></div>');
            soru.querySelector("[data-oku]").onclick = function () { soruKapa(); ortakOkumaAc(o); };
            return;
          }
          soruKapa(); ortakOkumaAc(o); return;
        }
        if (j && j.dolu) { ortakDurumYaz(o, j); return hata("Bu ortak okumanın bütün " + (o.adet ? "adetleri" : "yerleri") + " alındı. Allah kabul etsin."); }
        hata((j && j.error) || "Olmadı. Tekrar deneyin.");
      }, function (e) { hata(hataYaz(e)); });
    };
  }
  var anaVeri = null, anaIstek = null;
  function anaVeriAl() {
    if (anaIstek) return anaIstek;
    anaIstek = Promise.all([
      cagir("acikListe").then(function (j) { return (j && j.liste || []).filter(function (e) { return !e.kapali; }); }, function () { return []; }),
      cagir("ortakListe", { c: kisiKod(), c2: LSg("hp_cihaz") || "" }).then(function (j) { return (j && j.liste) || []; }, function () { return []; })
    ]).then(function (R) { anaVeri = { m: R[0], o: R[1] }; try { sessionStorage.setItem("hp_ana_blok", JSON.stringify(anaVeri)); } catch (e) {} return anaVeri; });
    return anaIstek;
  }
  try { anaVeri = JSON.parse(sessionStorage.getItem("hp_ana_blok") || "null"); } catch (e) {}
  function anaBlok() {
    var M = window.HPMetin, goster = function (k) { return !M || M.goster(k); }, h = "";
    var Mb = goster("mubarek_ana") ? (anaVeri && anaVeri.m) || [] : [], Ob = goster("ortak_ana") && kisiKod() ? (anaVeri && anaVeri.o) || [] : [];   /* kayıtsız girişte ortak okumalar görünmez */
    if (Ob.length) {
      h += "<h3>" + esc(T("ortak_baslik")) + "</h3>";
      Ob.forEach(function (o) {
        var yz = Math.min(100, o.hedef ? Math.round(100 * (o.say || 0) / o.hedef) : 0);
        /* Ön alımlı ortak okuma kartı: başlığın yanında durum (Yer al / Yerler doldu / Tamamlandı),
           altında alınan ve boş sayısı, onun altında kişinin kendi durumu */
        var tl = function (x) { return (+x || 0).toLocaleString("tr"); }, bosY = Math.max(0, (o.hedef || 0) - (o.alinan || 0)), sat = [], rz = "";
        if (o.kisi) {
          var tek = !o.adet;
          /* Tahmidiye ve Tefriciye aynı kural: Yer al → Yerler doldu → Tamamlandı */
          rz = o.tamamlandi ? '<span class="rz rzT">✓ Tamamlandı</span>' : !bosY ? '<span class="rz rzD">Yerler doldu</span>' : '<span class="rz" data-rz="' + esc(o.id) + '">' + (o.ben ? "İlave yer al" : "Yer al") + "</span>";
          /* Yerimi bırak: rozetin hemen altında (ayrı satır kaplamasın) */
          if (o.ben === 1 && !o.tamamlandi) rz = '<span class="rzK">' + rz + '<span class="brk" data-brk="' + esc(o.id) + '" role="button">Yerimi bırak</span></span>';
          sat.push("Alınan: " + tl(o.alinan) + " · Boş: " + tl(bosY) + (tek ? "" : " adet"));
          if (o.ben === 2) sat.push(tek ? (o.benN > 1 ? "✓ Aldığınız " + tl(o.benN) + " yeri okudunuz" : "✓ Okudunuz") : "✓ Aldığınız " + tl(o.benN) + " adedi okudunuz");
          if ((o.tamamlandi || !bosY) && o.yb) sat.push('<span class="ybB" data-yb="' + esc(o.id) + '" role="button">↻ Yeniden başlat</span>');
          if (o.ben === 1 && !o.tamamlandi) {
            sat.push('<span class="rzY">' + (tek ? (o.benN > 1 ? tl(o.benN) + " yer aldınız · " + tl(o.benO) + " okundu" : "Yer aldınız") : tl(o.benN) + " adet yer aldınız · " + tl(o.benO) + " okundu, " + tl(o.benN - o.benO) + " kaldı") + " · Okumak için dokunun</span>");
          }
        } else sat.push("<i>" + tl(o.say) + "</i> / " + tl(o.hedef));
        if (o.tur_say && !o.kisi) sat.push(o.tur_say + ". tur tamamlandı");
        if (o.not) sat.push(esc(o.not));
        h += '<button type="button" class="yer" data-ortak="' + esc(o.id) + '"><span class="ik">👥</span><span style="flex:1;min-width:0"><b class="obas"><span>' + esc(o.ad) + "</span>" + rz + "</b>" + sat.map(function (x) { return "<small>" + x + "</small>"; }).join("") +
          '<span class="cubuk"><i style="width:' + yz + '%"></i></span></span><span class="ok">›</span></button>';
      });
    }
    if (Mb.length) {
      h += "<h3>" + esc(T("mubarek_baslik")) + "</h3>";
      Mb.forEach(function (e) {
        var kalan = Math.max(0, (e.toplam || 0) - (e.alinan || 0));
        h += '<button type="button" class="yer" data-mh="' + esc(e.id) + '"><span class="ik">🕌</span><span><b>' + esc(e.ad) + "</b><small>" + (e.son ? esc(e.son) + " · " : "") + (kalan ? kalan + " boş cüz · Cüz almak için dokunun" : "Bütün cüzler alındı") + '</small></span><span class="ok">›</span></button>';
      });
    }
    if (!h) return null;
    var d = document.createElement("div"); d.className = "anaBlok"; d.id = "anaBlok"; d.innerHTML = h;
    d.querySelectorAll("[data-rz]").forEach(function (r) {
      r.onclick = function (ev) { ev.stopPropagation(); ev.preventDefault(); var o = Ob.filter(function (x) { return x.id === r.getAttribute("data-rz"); })[0]; if (o) ortakYerAl(o, true); };
    });
    d.querySelectorAll("[data-brk]").forEach(function (y) {
      y.onclick = function (ev) {
        ev.stopPropagation(); ev.preventDefault();
        var o = Ob.filter(function (x) { return x.id === y.getAttribute("data-brk"); })[0]; if (!o) return;
        var kal = Math.max(0, (o.benN || 0) - (o.benO || 0)), tl = function (x) { return (+x || 0).toLocaleString("tr"); };
        var ne = o.adet ? "Okumadığınız " + tl(kal) + " adet" : kal > 1 ? "Okumadığınız " + tl(kal) + " yer" : "Aldığınız yer";
        soruAc("<h3>👥 " + esc(o.ad) + "</h3><p>" + ne + " bırakılsın mı? Bırakılan yeri başkası alabilir." + (o.benO ? " Okuduklarınız sayılmaya devam eder." : "") + "</p>" +
          '<div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-ev>Bırak</button></div>');
        soru.querySelector("[data-ev]").onclick = function () {
          var bt = this; bt.disabled = true; bt.textContent = "Bırakılıyor…";
          cagir("ortakBirak", { id: o.id, c: kisiKod(), c2: LSg("hp_cihaz") || "" }).then(function (j) {
            if (!j || !j.ok) return hata((j && j.error) || "Olmadı. Tekrar deneyin.");
            ortakDurumYaz(o, j); soruKapa();
            var e = document.getElementById("anaBlok"); if (e) e.remove(); anaYerlestir();
          }, function (e) { hata(hataYaz(e)); });
        };
      };
    });
    d.querySelectorAll("[data-yb]").forEach(function (y) {
      y.onclick = function (ev) {
        ev.stopPropagation(); ev.preventDefault();
        var o = Ob.filter(function (x) { return x.id === y.getAttribute("data-yb"); })[0]; if (!o) return;
        soruAc("<h3>↻ " + esc(o.ad) + "</h3><p>" + (o.tamamlandi ? "Bu ortak okuma tamamlandı." : "Bütün yerler alındı.") + " Yeniden başlatılırsa yerler boşalır ve herkes yeniden yer alabilir." + (o.tamamlandi ? "" : " Henüz “Okudum” demeyenlerin işaretleri de silinir.") + "</p>" +
          '<div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-ev>Yeniden başlat</button></div>');
        soru.querySelector("[data-ev]").onclick = function () {
          var bt = this; bt.disabled = true; bt.textContent = "Başlatılıyor…";
          cagir("ortakYeniden", { id: o.id, c: kisiKod(), c2: LSg("hp_cihaz") || "", ad: (kimBilgi() || {}).ad || "" }).then(function (j) {
            if (!j || !j.ok) return hata((j && j.error) || "Olmadı. Tekrar deneyin.");
            ["say", "alinan", "ben", "benN", "benO", "tamamlandi"].forEach(function (k) { if (j[k] != null) o[k] = j[k]; });
            ortakBenYaz(o, o.ben); soruKapa();
            var e = document.getElementById("anaBlok"); if (e) e.remove(); anaYerlestir();
          }, function (e) { hata(hataYaz(e)); });
        };
      };
    });
    d.querySelectorAll("[data-ortak]").forEach(function (b) {
      b.onclick = function () {
        var o = Ob.filter(function (x) { return x.id === b.getAttribute("data-ortak"); })[0]; if (!o) return;
        if (o.kisi) return ortakYerAl(o, false);
        ortakOkumaAc(o);
      };
    });
    d.querySelectorAll("[data-mh]").forEach(function (b) {
      b.onclick = function () { if (LSg("hp_oku_ad")) LSs("mh_ad", LSg("hp_oku_ad")); else if (kayitsizKim) LSs("mh_ad", kayitsizKim.ad); location.href = "../mubarek/?h=" + encodeURIComponent(b.getAttribute("data-mh")); };
    });
    return d;
  }
  var anaYerlesiyor = false;
  function anaYerlestir() {
    var ana = document.getElementById("liste"); if (!ana || anaYerlesiyor) return;
    var eski = document.getElementById("anaBlok"), ekr = ana.getAttribute("data-ekran");
    if (ekr === "giris" || (ana.querySelector(".bos") && /açılıyor/.test(ana.textContent)) || (window.HPMetin && HPMetin.ONIZLEME && ekr !== "kayitsiz")) { if (eski) eski.remove(); return; }
    if (eski) return;
    var d = anaBlok(); if (!d) return;
    anaYerlesiyor = true;
    var hedef = ana.querySelector(".son") || ana.querySelector(".kayitli");
    if (hedef && hedef.parentNode === ana) ana.insertBefore(d, hedef); else ana.appendChild(d);
    anaYerlesiyor = false;
  }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(anaYerlestir, 0); }).observe(ana, { childList: true });
    setTimeout(anaYerlestir, 0);
    if (!(window.HPMetin && HPMetin.ONIZLEME)) setTimeout(function () {
      anaVeriAl().then(function () { var e = document.getElementById("anaBlok"); if (e) e.remove(); anaYerlestir(); });
    }, 300);
  })();

  /* kayıt olmuş (yeri olmayan) kişi: okuma ekranındaki "Hatim al" düğmesi doğrudan hatim alma sayfasını açar */
  function hatimAl() { if (kayitli()) return ac(); if (kayitsizKim && kayitsizKim.ad && kayitsizKim.tel) { kimTamam = true; kayitAkisi = true; return ac({ kayit: 1 }); } kayit(); }
  window.HPYerAl = { ac: ac, kayit: kayit, hatimAl: hatimAl, ayarBolum: ayarBolum };
})();
