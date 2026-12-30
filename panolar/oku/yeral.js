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
  var adlar = function () { ["kuran", "kuran30", "kuranhf", "sahsi", "ucaylar", "cevsen", "hizbk"].forEach(function (p) { BILGI[p] = T("bilgi_" + p); AD[p] = T("hatim_" + p); }); };
  adlar();
  var IK = { kuran: "📖", kuran30: "🗓", kuranhf: "📅", sahsi: "📗", ucaylar: "🌙", cevsen: "📿", hizbk: "📘", mubarek: "🕌" };
  var KURANLI = function (p) { return p === "kuran" || p === "kuran30" || p === "kuranhf"; };

  /* ---------- sunucu: aynı projenin dağıtımlarından yeni işlemleri bilen ilk cevap verir ---------- */
  /* yönetici, yetkili yardımcı ya da grup sorumlusu cihazı: "Başkası için"de kayıtlı isimler önerilir, seçilen isim kendi kaydına yazılır */
  function YETKI() { var k = LSg("hp_key"), y = LSg("hp_yrd_k"), s = LSg("hp_sor_k"); return k ? { k: k } : y ? { yk: y } : s ? { sk: s } : {}; }
  function isimOner(a, tel) {
    var Y = YETKI(); if (!a || !(Y.k || Y.yk || Y.sk)) return;
    var N = [], nrm = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u").trim(); }, O = document.createElement("div"); O.className = "isO"; a.after(O);
    try { N = JSON.parse(LSg("hp_isimler_tum") || "[]") || []; } catch (e) {}
    var yaz = function () { var q = nrm(a.value), W = q.split(/\s+/), L = q.length < 2 || document.activeElement !== a ? [] : N.filter(function (n) { var P = nrm(n).split(/[\s()]+/); return nrm(n) !== q && W.every(function (w) { return P.some(function (p) { return p.indexOf(w) === 0; }); }); }).slice(0, 8); O.innerHTML = L.map(function (n) { return '<button type="button">' + esc(n) + "</button>"; }).join(""); };
    a.addEventListener("input", yaz);
    O.onclick = function (e) { var b = e.target.closest("button"); if (b) { a.value = b.textContent; O.innerHTML = ""; if (tel) tel.value = ""; } };
    cagir("isimler", Y).then(function (j) { if (j && Array.isArray(j.liste)) { N = j.liste; LSs("hp_isimler_tum", JSON.stringify(N)); yaz(); } }, function () {});
  }
  window.HPIsimOner = isimOner;   /* sorumlu.js "Kişi ekle" de kullanır */
  function cagir(op, govde) {
    var L = (window.HP_APILER || []).slice(), i = 0, son = null; try { son = localStorage.getItem("hp_yeral_api"); } catch (e) {}
    /* bu işlemleri bilen son dağıtım önce denenir (eski dağıtımları sırayla beklemeden) */
    if (son && L.indexOf(son) > 0) { L.splice(L.indexOf(son), 1); L.unshift(son); }
    /* yer alan kayıtlı kişinin kendi adı (bazı kişilerin kayıtları belirli bir hatme yazılır, ör. Ahmet Dedeoluk → 10. Hatim) */
    var ben = /^yer(Durum|Teklif|Al)$/.test(op) && LSg("hp_oku_ad") && !LSg("hp_oku_kayitsiz") ? { ben: LSg("hp_oku_ad"), benA: LSg("hp_oku_a") || "" } : {};
    var body = JSON.stringify(Object.assign({ op: op }, ben, op === "yerAl" ? YETKI() : {}, govde || {}));
    var dene = function () {
      if (i >= L.length) return Promise.reject(new Error("guncel"));
      var u = L[i++];
      return fetch(u, { method: "POST", body: body, redirect: "follow" })
        .then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (j && (j.error === "auth" || /Bilinmeyen/.test(j.error || ""))) return dene(); try { localStorage.setItem("hp_yeral_api", u); } catch (e) {} return j; }, function () { return dene(); });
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
    "#yeral .sekme button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
    "#yeral .isO,.sorS .isO{display:flex;flex-direction:column;gap:6px;margin-top:6px}#yeral .isO:empty,.sorS .isO:empty{display:none}#yeral .isO button,.sorS .isO button{border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);border-radius:10px;padding:10px 12px;font:600 .95rem/1.2 system-ui,sans-serif;text-align:left;cursor:pointer}" +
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
    "#yeral .dg{border-radius:999px;padding:9px 12px;font:650 .9rem/1 system-ui,sans-serif;cursor:pointer;white-space:nowrap;border:1px solid var(--altin);background:transparent;color:var(--ink)}" +
    "#yeral .dg.ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
    "#yeral .dg[aria-expanded=true]{background:rgba(184,137,45,.16)}" +
    "#yeral .bilgi{margin:10px 0 2px;padding:10px 12px;border-radius:12px;background:rgba(184,137,45,.14);font-size:.95rem}" +
    "#yeral .alt{margin-top:12px}" +
    "#yeral .alt[hidden],#yeral .bilgi[hidden]{display:none}" +
    "#yeral .uc{display:flex;gap:8px;flex-wrap:wrap}" +
    "#yeral .uc .dg{flex:1}" +
    "#yeral .izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:8px;margin-top:10px}" +
    /* önerilen boş cüzler: yazının altında tek sırada yan yana (en fazla 5), çerçeve bir tık belirgin */
    "#yeral .oneri{display:block;width:auto;padding:0;border:0;background:none;text-align:left}#yeral .oneri:active{background:none}" +   /* isim önerisi (.oneri) görünümü buraya karışmasın: yazı üstte, cüzler altta */
    "#yeral .oneri .izgara{grid-template-columns:repeat(3,1fr);gap:6px}" +
    "#yeral .oneri .izgara button{padding:11px 2px;white-space:nowrap;font-size:.9rem;border-color:#cfae7c;border-color:color-mix(in srgb,var(--cizgi),var(--ink) 22%)}" +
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
    "#yaSoru .d button{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink)}" +
    "#yaSoru .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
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
    "#yeral .kayit p.ac{margin:0 0 12px;color:var(--soft)}#yeral .kayit .tm{width:100%;margin-top:4px;padding:14px;border:2px solid #d9ad3f;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-weight:700;cursor:pointer}" +
    "#yeral .kayit .vz{width:100%;margin-top:10px;padding:13px;border:1.5px solid var(--cizgi,#ccc);border-radius:12px;background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}" +
    "#yeral .kayit .hata{color:#b3261e;font-weight:650;min-height:1.2em;margin:4px 2px 8px}[data-theme=dark] #yeral .kayit .hata{color:#ffb4ab}" +
    /* Ana ekranda mübarek gün hatimleri ve ortak okumalar */
    ".anaBlok{margin:4px 0 14px}.anaBlok h3{margin:6px 4px 8px;font-size:.92rem;font-weight:800;color:var(--soft)}" +
    ".anaBlok .yer small i{font-style:normal;font-weight:800;color:var(--ink)}" +
    ".anaBlok .cubuk{display:block;height:6px;border-radius:99px;background:rgba(184,137,45,.22);overflow:hidden;margin-top:6px}.anaBlok .cubuk i{display:block;height:100%;background:#d9ad3f}";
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
  /* Giriş bildirimi: uygulamayı açan kişi günde bir kez panoların bilgi ekranına (Hareketler) yazılır */
  /* Uygulama nasıl açılıyor: p Android uygulaması telefonda yüklü (v: sürümü), a ana ekrana eklenmiş, t yalnız tarayıcı. Yönetici Bugün → "Uygulamayı kullananlar"da görür */
  var ANDROID = "io.github.ubeydpolat.okuma";
  function acilis() {
    var tam = navigator.standalone === true || ["fullscreen", "standalone", "minimal-ui"].some(function (m) { return matchMedia("(display-mode: " + m + ")").matches; });
    try { if (document.referrer.indexOf("android-app://" + ANDROID) === 0) sessionStorage.setItem("hp_android", "1"); } catch (e) {}
    var twa = false; try { twa = sessionStorage.getItem("hp_android") === "1"; } catch (e) {}
    var yok = { y: twa ? "p" : tam ? "a" : "t", v: "" };
    if (!navigator.getInstalledRelatedApps) return Promise.resolve(yok);
    return Promise.race([navigator.getInstalledRelatedApps(), new Promise(function (c) { setTimeout(c, 3000); })]).then(function (A) {
      var u = (A || []).filter(function (x) { return x.platform === "play" && x.id === ANDROID; })[0];
      if (u) return { y: "p", v: u.version || "" };
      return yok.y === "t" && (A || []).some(function (x) { return x.platform === "webapp"; }) ? { y: "a", v: "" } : yok;
    }).catch(function () { return yok; });
  }
  function girisBildir(yeni, tel) {
    if (window.HPMetin && HPMetin.ONIZLEME) return;
    var ad = kayitli() ? LSg("hp_oku_ad") : (kayitsizKim && kayitsizKim.ad) || "";
    if (!ad) return;
    var d = new Date(), gun = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    /* açılış biçimi de işarete yazılır: aynı gün önce tarayıcıdan (ya da bu bilgiyi göndermeyen eski programla) girip sonra Android uygulamasını açan kişi o gün yeniden bildirilir */
    acilis().then(function (A) {
      var im = gun + "|" + ad + "|" + A.y + A.v;
      if (!yeni && LSg("hp_gr_son") === im) return;
      return cagir("talepGiris", { ad: ad, yeni: yeni ? 1 : 0, tel: yeni ? tel || "" : "", kayitsiz: kayitli() ? 0 : 1, y: A.y, v: A.v }).then(function (j) { if (j && j.ok && !yeni) LSs("hp_gr_son", im); });
    }).catch(function () {});
  }
  window.HPGirisBildir = function () { girisBildir(false); };
  setTimeout(function () { girisBildir(false); }, 2500);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) girisBildir(false); });
  /* Oturum takibi: giriş-çıkış saatleri ve geçirilen süre (yönetici "Bugün" sayfasında isme dokununca görünür).
     Uygulama görünür olduğu sürece arada bir (ve arka plana geçince/kapanınca) sunucuya bildirilir. */
  var otB = 0, otAralik = null;
  function otAdi() { return kayitli() ? LSg("hp_oku_ad") : (kayitsizKim && kayitsizKim.ad) || ""; }
  function otGonder(kapanis) {
    if (window.HPMetin && HPMetin.ONIZLEME) return;
    var ad = otAdi(); if (!ad || !otB) return;
    var veri = { op: "talepOturum", ad: ad, b: otB, s: Date.now() };
    if (kapanis && navigator.sendBeacon) {
      try {
        var u = null; try { u = localStorage.getItem("hp_yeral_api"); } catch (e) {}
        if (!u) u = (window.HP_APILER || [])[0];
        if (u && navigator.sendBeacon(u, new Blob([JSON.stringify(veri)], { type: "text/plain;charset=UTF-8" }))) return;
      } catch (e) {}
    }
    cagir("talepOturum", { ad: ad, b: otB, s: Date.now() }).then(function () {}, function () {});
  }
  function otBaslat() {
    if (otB || (window.HPMetin && HPMetin.ONIZLEME) || !otAdi()) return;
    otB = Date.now();
    clearInterval(otAralik); otAralik = setInterval(function () { if (!document.hidden) otGonder(false); }, 60000);
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { otGonder(true); otB = 0; } else otBaslat(); });
  addEventListener("pagehide", function () { otGonder(true); });
  setTimeout(otBaslat, 2600);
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
  var soruSonra = null;   /* pencere kapanınca (Sonra, dışarı dokunma, geri tuşu) yapılacak iş */
  function soruAc(html) { soruSonra = null; soru.firstElementChild.innerHTML = html; soru.hidden = false; var x = soru.querySelector("[data-x]"); if (x) x.onclick = soruKapa; }
  function soruKapa() { soru.hidden = true; var f = soruSonra; soruSonra = null; if (f) f(); }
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
      if (j && j.ok) return basarili(pano, j, k, govde);
      if (j && j.degisti && j.teklif) return onay(pano, AD[pano], j.teklif.etiket, "Az önce teklif edilen yer başkası tarafından alındı. Şu an boş olan ilk yer bu.", KURANLI(pano) ? { c: j.teklif.c, r: j.teklif.r } : { g: j.teklif.g, s: j.teklif.s });
      if (j && j.dolu) return hata("Bu yer az önce başkası tarafından alındı. Lütfen başka bir yer seçin.");
      hata((j && j.error) || "Kaydedilemedi.");
    }, function (e) { hata(hataYaz(e)); });
  }
  /* Alınan yer okuma ana ekranında hangi karttır: { pano, q, ya } (ana ekran hp_simdi_oku ile onu açar; ya: Üç Aylar'da yeni yerin başı) */
  function alinanYer(pano, j, govde) {
    if (pano === "hizbk") return j.hk ? { pano: pano, g: j.hk.g, s: j.hk.s } : null;
    var E = (Array.isArray(j.L) ? j.L : []).filter(function (e) {
      if (e.pano !== (KURANLI(pano) ? "kuran" : pano)) return false;
      if (!KURANLI(pano)) return true;
      var tur = /(^|&)ay=1(&|$)/.test(e.q) ? "kuran30" : /(^|&)hf=1(&|$)/.test(e.q) ? "kuranhf" : "kuran";
      return tur === pano && (pano !== "kuran" || [e.ek, e.ek.replace(/\s*\([^)]*\)$/, "")].some(function (x) { return x && j.yer.indexOf(x + ",") === 0; }));
    }), e = E[E.length - 1], r = pano === "ucaylar" && govde && govde.r && govde.r[0];
    if (!e) return null;
    return { pano: pano, q: e.q, ya: !r ? "" : r.tur === "sure" ? "s" + r.sure : "p" + (20 * (r.cuz - 1) + (+r.bas || 1)) };
  }
  function basarili(pano, j, k, govde) {
    var kendi = !kayitli() || k.kendi, link = "";
    if (!kendi && j.t && k.tel) link = location.origin + location.pathname + "?t=" + j.t;
    soruAc("<h3>" + esc(T("kayit_baslik")) + '</h3><p class="yer">' + esc(AD[pano]) + ": " + esc(j.yer) + "</p>" +
      "<p>" + (kendi ? esc(T("kayit_kendi")) : esc(T("kayit_baska", { ad: j.a ? j.a + " (" + j.ad + ")" : j.ad }))) + "</p>" +
      '<div class="d">' + (link ? '<button type="button" data-wa>📤 Okuma uygulaması linkini gönder</button>' : "") +
      (kendi ? '<button type="button" data-x>' + esc(T("kayit_sonra")) + '</button><button type="button" class="ana" data-ok>' + esc(T("kayit_oku")) + '</button>' : '<button type="button" class="ana" data-x>Tamam</button>') + "</div>");
    var w = soru.querySelector("[data-wa]");
    if (w) w.onclick = function () {
      var d = telHane(k.tel), m = T("kayit_link_mesaj", { hatim: AD[pano], yer: j.yer, link: link });
      location.href = "https://wa.me/90" + d + "?text=" + encodeURIComponent(m);
    };
    var ok = soru.querySelector("[data-ok]");
    /* Hizbü'l-Kur'an: kart bu telefonda hemen görünsün. Başka hatimde yeri yoksa okuyucu adı yazılmaz
       (okuma yerleri listesi boş kalır); kayıtlı-yersiz ekranda kart görünür. */
    var sadeceHk = pano === "hizbk" && !(Array.isArray(j.L) && j.L.length);
    if (pano === "hizbk" && kendi && j.hk && window.HPHizbk) HPHizbk.ekle(j.hk, j.ad, j.a);
    var git = function () {
      /* kendisi için: okuyucu bu telefonda kayıtlı olur, normal okuma sayfası (okuma yerleri) güncel yerlerle açılır */
      if (!kayitli() && !sadeceHk) { LSs("hp_oku_ad", j.ad); LSs("hp_oku_a", j.a || ""); if (j.t) LSs("hp_oku_t", j.t); }
      if (sadeceHk && !kayitli() && !LSg("hp_ya_kim") && k.tel) LSs("hp_ya_kim", JSON.stringify({ ad: k.ad, tel: k.tel }));
      LSs("hp_oku_kayitsiz", null); LSs("hp_ky_kal", null);
      try { sessionStorage.removeItem("hp_ky_oturum"); } catch (e) {}
      /* sunucu kişinin yerlerini de verdiyse liste hemen açılır (okuma dizini gecikse de) */
      LSs("hp_oku_link", Array.isArray(j.L) && j.L.length ? linkYap(j.ad, j.L) : null);
      location.replace(location.pathname);
    };
    /* Sonra (ya da pencereyi kapatmak): ana ekran · Şimdi oku: ana ekran üzerinden alınan yer doğrudan açılır */
    if (kendi) soruSonra = git;
    if (ok) ok.onclick = function () { var y = alinanYer(pano, j, govde); if (y) try { sessionStorage.setItem("hp_simdi_oku", JSON.stringify(y)); } catch (e) {} soruKapa(); };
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
    var sira = window.HPMetin ? HPMetin.gorunen("yeral") : ["kuran", "kuran30", "kuranhf", "ucaylar", "cevsen", "hizbk", "mubarek", "sahsi"];
    sira.forEach(function (p) {
      if (p === "sahsi") { h += sahsiSatir(); return; }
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
        '<p class="bilgi" hidden>' + esc(BILGI[p]) + "</p>" + (p === "ucaylar" || p === "hizbk" || KURANLI(p) ? '<div class="alt" hidden></div>' : "") + "</div>";
    });
    ic.innerHTML = h;
    var bt = ic.querySelector("#yaBTel"); if (bt) { telBicim(bt); isimOner(ic.querySelector("#yaBAd"), bt); }
    ic.querySelectorAll("[data-m]").forEach(function (b) { b.onclick = function () { var a = ic.querySelector("#yaBAd"), t = ic.querySelector("#yaBTel"); if (a) { baskaAd = a.value; baskaTel = t.value; } mod = b.getAttribute("data-m"); ciz(); if (mod === "baska") ic.querySelector("#yaBAd").focus(); }; });
    ic.querySelectorAll(".hatim[data-p]").forEach(function (d) {
      var p = d.getAttribute("data-p"), bi = d.querySelector("[data-bilgi]"), bp = d.querySelector(".bilgi");
      bi.onclick = function () { bp.hidden = !bp.hidden; bi.setAttribute("aria-expanded", String(!bp.hidden)); };
      d.querySelector("[data-al]").onclick = function () { duyuru(p, function () { kimHazir(function () { yerAl(p, d); }); }); };
    });
    sahsiBagla();
    ic.querySelectorAll("[data-mh]").forEach(function (b) {
      b.onclick = function () {
        /* Mübarek gün hatmi sayfası açılır; isim kutusu bu telefondaki isimle dolu gelir */
        var k = kim(); if (k && !k.kendi && k.ad) LSs("mh_ad", k.ad); else if (LSg("hp_oku_ad")) LSs("mh_ad", LSg("hp_oku_ad"));
        location.href = "../mubarek/?h=" + encodeURIComponent(b.getAttribute("data-mh"));
      };
    });
    doluYaz();
    if (window.HPYon) HPYon.yeral(ic);   /* yönetici cihazı: hatim sayfası, mübarek aç/kapat (yonetici.js) */
  }
  /* Hiç boş yeri kalmayan hatimde "Yer al" yerine "Dolu" yazar */
  function doluYaz() {
    var u = durum && durum.ucaylar, D = { ucaylar: u && u.bosCuz && u.kismiCuz && !u.bosCuz.length && !u.kismiCuz.length };
    ["ucaylar"].forEach(function (p) {
      var b = D[p] && ic.querySelector('.hatim[data-p="' + p + '"] [data-al]'); if (b) { b.textContent = "Dolu"; b.disabled = true; b.classList.remove("ana"); b.style.opacity = ".6"; }
    });
  }
  /* Şahsî Kur'an Hatmi (sahsi.js): panoya gitmez, isim/telefon istenmez; "Oluştur" ayar penceresini açar,
     oluşturulunca bu sayfa kapanır ve kart ana ekranda görünür. Oluşturulmuşsa düğme "Ayarlar" olur. */
  function sahsiSatir() {
    if (!window.HPSahsi) return "";
    return '<div class="hatim" data-sh><div class="satir"><span class="ik">' + IK.sahsi + '</span><span class="ad">' + esc(AD.sahsi) + '</span>' +
      '<button type="button" class="dg" data-bilgi aria-expanded="false">' + esc(T("dugme_bilgi")) + '</button><button type="button" class="dg ana" data-sha>' + (HPSahsi.var() ? "Ayarlar" : "Oluştur") + '</button></div>' +
      '<p class="bilgi" hidden>' + esc(BILGI.sahsi) + "</p></div>";
  }
  function sahsiBagla() {
    var d = ic.querySelector("[data-sh]"); if (!d) return;
    var bi = d.querySelector("[data-bilgi]"), bp = d.querySelector(".bilgi");
    bi.onclick = function () { bp.hidden = !bp.hidden; bi.setAttribute("aria-expanded", String(!bp.hidden)); };
    d.querySelector("[data-sha]").onclick = function () {
      if (window.HPMetin && HPMetin.ONIZLEME) return hata("Önizlemede kayıt yapılmaz.");
      /* oluşturulunca bu sayfa kapanır; geçmişteki adımı da (geri tuşu için) biraz sonra geri alınır */
      HPSahsi.kur(function () { kapa(); menuKaldir(); setTimeout(function () { if (history.state && history.state.yeral) history.back(); }, 450); });
    };
  }
  /* Kayıt duyurusu: 25 Aralık 2026 Cuma akşamına kadar 30 Gün ve Haftalık hatimde "Yer al"a her dokunuşta gösterilir */
  function duyuru(p, devam) {
    var m = (p === "kuran30" || p === "kuranhf") && Date.now() < new Date(2026, 11, 26).getTime() ? T("duyuru_" + p) : "";
    if (!m || m === "duyuru_" + p) return devam();
    soruAc("<h3>📌 " + esc(AD[p]) + "</h3><p>" + esc(m) + '</p><div class="d"><button type="button" class="ana" data-ok>Tamam</button></div>');
    soru.querySelector("[data-ok]").onclick = function () { soruKapa(); devam(); };
  }
  function durumAl() { return cagir("yerDurum").then(function (j) { durum = j || {}; return durum; }); }
  function yerAlKuran() { yerAl("kuran"); }   /* "Herhangi bir cüzü al": ilk boş cüz teklif edilir */
  function yerAl(p, d) {
    if (p === "ucaylar") return ucAc(d);
    if (p === "hizbk" && d) {   /* Herhangi bir bölümü al / İstediğim bölümü al */
      var ah = d.querySelector(".alt");
      if (!ah.hidden) { ah.hidden = true; return; }
      ah.hidden = false; return hkSec(ah);
    }
    if (KURANLI(p) && d) {   /* Dönerli Kur'an, 30 Gün ve Haftalık Kur'an Hatmi: Herhangi bir cüzü al / İstediğim cüzü al */
      var alt = d.querySelector(".alt");
      if (!alt.hidden) { alt.hidden = true; return; }
      alt.hidden = false; return ucCuz(alt, p);
    }
    bekle("Boş yer aranıyor…");
    durumAl().then(function (j) {
      if (p === "kuranhf") {
        if (!j.kuranhf) return hata("Haftalık Kur'an Hatmi bilgisi alınamadı.");
        if (j.kuranhf.dolu) return hata("Haftalık Kur'an Hatmi'nde şu an boş yer yok.");
        onay("kuranhf", AD.kuranhf, j.kuranhf.etiket, esc(T("kuranhf_teklif_not")), { r: j.kuranhf.r });
      } else if (p === "kuran30") {
        if (!j.kuran30) return hata("Aylık Kur'an Hatmi bilgisi alınamadı.");
        if (j.kuran30.dolu) return hata("Aylık Kur'an Hatmi'nde şu an boş yer yok.");
        onay("kuran30", AD.kuran30, j.kuran30.etiket, esc(T("kuran30_teklif_not")), { r: j.kuran30.r });
      } else if (p === "kuran") {
        if (!j.kuran) return hata("Kur'an hatmi bilgisi alınamadı.");
        onay("kuran", AD.kuran, j.kuran.etiket, esc(T("kuran_teklif_not")) + (j.kuran.yeni ? " (Bütün hatimler dolu olduğu için yeni bir hatim açılır.)" : ""), { c: j.kuran.c, r: j.kuran.r });
      } else if (p === "hizbk") {
        if (!j.hizbk) return hata("Hizbü'l-Kur'an Hatmi bilgisi alınamadı.");
        onay("hizbk", AD.hizbk, j.hizbk.etiket, esc(T("hizbk_teklif_not")) + (j.hizbk.yeni ? " (Bütün gruplar dolu olduğu için yeni bir grup açılır.)" : ""), { g: j.hizbk.g, s: j.hizbk.s });
      } else {
        if (!j.cevsen) return hata("Cevşen hatmi bilgisi alınamadı.");
        onay("cevsen", AD.cevsen, j.cevsen.etiket, j.cevsen.yeni ? "Bütün gruplar dolu olduğu için yeni bir grup açılır." : "", { g: j.cevsen.g, s: j.cevsen.s });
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
  /* Cüz al: iki seçenek. "Herhangi bir cüzü al" → ilk boş cüz teklif edilir.
     "İstediğim cüzü al" → yazılan cüz boşsa verilir; boş değilse ona en yakın 3 boş cüz önerilir, seçilen verilir. */
  function ucCuz(ici, pano) {
    pano = pano || "ucaylar";
    ici.innerHTML = '<div class="uc"' + (KURANLI(pano) ? "" : ' style="margin-top:10px"') + '><button type="button" class="dg" data-k="her">Herhangi bir cüzü al</button><button type="button" class="dg" data-k="iste">İstediğim cüzü al</button>' + (KURANLI(pano) ? '<button type="button" class="dg" data-k="yarim">Yarım cüz al</button>' : "") + '</div><div class="ici"></div>';
    var ic2 = ici.querySelector(".ici");
    ici.querySelectorAll("[data-k]").forEach(function (b) {
      b.onclick = function () {
        ici.querySelectorAll("[data-k]").forEach(function (x) { x.classList.toggle("ana", x === b); });
        if (b.getAttribute("data-k") === "her") { ic2.innerHTML = ""; return KURANLI(pano) ? yerAl(pano) : cuzHerhangi(ic2); }
        if (b.getAttribute("data-k") === "yarim") {   /* yarısı boş kalan cüz; yoksa boş bir cüzün ilk yarısı */
          ic2.innerHTML = ""; bekle("Boş yer aranıyor…");
          return cagir("yerTeklif", { pano: pano, tur: "yarim" }).then(function (t) { if (t && t.teklif) yarimOnay(pano, t.teklif, "Cüzün bu yarısını siz, öteki yarısını başka biri okur."); else hata((t && t.error) || "Teklif alınamadı."); }, function (e) { hata(hataYaz(e)); });
        }
        ic2.innerHTML = '<div class="sira"><input id="yaCuz" type="number" inputmode="numeric" min="1" max="30" placeholder="Kaçıncı cüz?"><button type="button" class="dg ana" data-b>Al</button></div><div class="oneri"></div>';
        var inp = ic2.querySelector("#yaCuz"), on = ic2.querySelector(".oneri"); setTimeout(function () { inp.focus(); }, 60);
        var al = function () { var c = Math.floor(+inp.value); if (!(c >= 1 && c <= 30)) { inp.focus(); return; } try { inp.blur(); } catch (e) {} cuzIste(c, on, pano); };
        ic2.querySelector("[data-b]").onclick = al;
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") al(); });
      };
    });
  }
  /* Hizbü'l-Kur'an: "Herhangi bir bölümü al" → ilk boş sıra; "İstediğim bölümü al" → bugün o bölümü okuyacak boş sıra */
  function hkSec(ici) {
    var t = new Date(), P = Math.min(30, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate());
    ici.innerHTML = '<div class="uc"><button type="button" class="dg" data-k="her">Herhangi bir bölümü al</button><button type="button" class="dg" data-k="iste">İstediğim bölümü al</button></div><div class="ici"></div>';
    var ic2 = ici.querySelector(".ici");
    ici.querySelectorAll("[data-k]").forEach(function (b) {
      b.onclick = function () {
        ici.querySelectorAll("[data-k]").forEach(function (x) { x.classList.toggle("ana", x === b); });
        if (b.getAttribute("data-k") === "her") { ic2.innerHTML = ""; return yerAl("hizbk"); }
        ic2.innerHTML = '<div class="sira"><input id="yaBol" type="number" inputmode="numeric" min="1" max="' + P + '" placeholder="Bugün kaçıncı bölüm?"><button type="button" class="dg ana" data-b>Al</button></div>';
        var inp = ic2.querySelector("#yaBol"); setTimeout(function () { inp.focus(); }, 60);
        var al = function () {
          var n = Math.floor(+inp.value); if (!(n >= 1 && n <= P)) { inp.focus(); return; } try { inp.blur(); } catch (e) {}
          bekle();
          cagir("yerTeklif", { pano: "hizbk", bolum: n }).then(function (j) {
            if (j && j.teklif) return onay("hizbk", AD.hizbk, j.teklif.etiket, esc(T("hizbk_teklif_not")) + (j.teklif.yeni ? " (Bu bölüm bütün gruplarda dolu olduğu için yeni bir grup açılır.)" : ""), { g: j.teklif.g, s: j.teklif.s, iste: 1 });
            hata((j && j.error) || "Teklif alınamadı.");
          }, function (e) { hata(hataYaz(e)); });
        };
        ic2.querySelector("[data-b]").onclick = al;
        inp.addEventListener("keydown", function (e) { if (e.key === "Enter") al(); });
      };
    });
  }
  /* boş cüz listesi (tamamen boş kalmadıysa içinde boş yer olan cüzler) */
  function bosCuzler(j) { var L = (j.ucaylar && j.ucaylar.bosCuz) || []; return L.length ? L : (j.ucaylar && j.ucaylar.kismiCuz) || []; }
  function cuzTeklif(c, doluYaz, pano) {
    bekle(); pano = pano || "ucaylar";
    return cagir("yerTeklif", { pano: pano, tur: "cuz", cuz: c }).then(function (t) {
      if (t && t.teklif && t.yarim) { yarimOnay(pano, t.yarim, "İstediğiniz cüzün bu yarısı boş. Tam cüz isterseniz yeni hatimden verilir.");
        var hy = soru.querySelector("[data-x]"); hy.textContent = "Tam cüz al"; hy.onclick = function () { onay(pano, AD[pano], t.teklif.etiket, "", { c: t.teklif.c, r: t.teklif.r, iste: 1 }); }; return true; }
      if (t && t.teklif) { onay(pano, AD[pano], t.teklif.etiket, "", KURANLI(pano) ? { c: t.teklif.c, r: t.teklif.r, iste: 1 } : { r: t.teklif.r }); return true; }
      if (t && t.dolu && doluYaz) { soruKapa(); return t; }
      hata(t && t.dolu ? "Bu cüz az önce alındı. Başka bir cüz seçin." : (t && t.error) || "Teklif alınamadı.");
    }, function (e) { hata(hataYaz(e)); });
  }
  function yarimOnay(pano, t, ek) { onay(pano, AD[pano], t.etiket, esc(ek), { c: t.c, r: t.r, yarim: t.yarim }); }
  function cuzHerhangi(ic2) {
    ic2.innerHTML = ""; bekle("Boş cüz aranıyor…");
    durumAl().then(function (j) {
      var L = bosCuzler(j);
      if (!L.length) return hata("Şu an boş cüz yok. Sure ya da sayfa alabilirsiniz.");
      cuzTeklif(L[0]);
    }, function (e) { hata(hataYaz(e)); });
  }
  function cuzIste(c, on, pano) {
    on.innerHTML = "";
    cuzTeklif(c, true, pano).then(function (t) {
      if (!t || t === true) return;
      if (t.yarim) yarimOnay(pano, t.yarim, "İstediğiniz cüzün yalnız bu yarısı boş.");
      (t.oneri ? Promise.resolve({ ucaylar: { bosCuz: t.oneri } }) : durumAl()).then(function (j) {
        var L = bosCuzler(j).filter(function (n) { return n !== c; }).sort(function (a, b) { return Math.abs(a - c) - Math.abs(b - c) || a - b; }).slice(0, 3).sort(function (a, b) { return a - b; });
        if (!L.length) { on.innerHTML = '<p class="msj">İstediğiniz cüz (' + c + '. cüz) dolu. Şu an boş cüz yok' + (KURANLI(pano) ? "." : "; sure ya da sayfa alabilirsiniz.") + '</p>'; return; }
        on.innerHTML = '<p class="msj">İstediğiniz cüz (' + c + '. cüz) dolu. Boş cüzlerden birini seçebilirsiniz:</p><div class="izgara">' + L.map(function (n) { return '<button type="button" data-c="' + n + '">' + n + ". cüz</button>"; }).join("") + "</div>";
        on.querySelectorAll("[data-c]").forEach(function (b) { b.onclick = function () { cuzTeklif(+b.getAttribute("data-c"), false, pano); }; });
      }, function (e) { on.innerHTML = '<p class="msj">' + esc(hataYaz(e)) + "</p>"; });
    });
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
      if (t && t.bos) return onay("ucaylar", AD.ucaylar, t.teklif.etiket, "Bu sureyi alabilirsiniz (" + t.teklif.boy + " sayfa).", { r: t.teklif.r });
      if (t && t.oneriler) {
        var h = "<h3>" + esc(t.sure) + (t.kismen ? " suresinin bir kısmı alınmış" : " suresi dolu") + "</h3><p>" + (t.parca ? "Boş sure kalmadı. Bu sure uzunluğunda (" + esc(t.boy) + " sayfa) şu yerler boş; birini seçebilirsiniz:" : "Uzunluğu yakın şu yerleri alabilirsiniz; birini seçin:") + "</p><div class=\"liste\" style=\"display:flex;flex-direction:column;gap:6px\">" +
          t.oneriler.map(function (o, i) { return '<button type="button" data-o="' + i + '" style="border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);border-radius:12px;padding:11px;font:inherit;font-weight:650;text-align:left;cursor:pointer">' + esc(o.etiket) + ' <small style="color:var(--soft)">· ' + esc(o.boy) + " sayfa</small></button>"; }).join("") +
          '</div><div class="d"><button type="button" data-x>Kapat</button></div>';
        if (!t.oneriler.length) h = "<h3>" + esc(t.sure) + ' suresi dolu</h3><p>Hatimde boş yer kalmadı.</p><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>';
        soruAc(h);
        soru.querySelectorAll("[data-o]").forEach(function (b) { b.onclick = function () { var o = t.oneriler[+b.getAttribute("data-o")]; onay("ucaylar", AD.ucaylar, o.etiket, (t.parca ? "Bu yer boş, alabilirsiniz (" : o.r[0].tur === "sure" ? "Bu sureyi alabilirsiniz (" : "Bu sayfayı alabilirsiniz (") + o.boy + " sayfa).", { r: o.r }); }; });
        return;
      }
      hata((t && t.error) || "Teklif alınamadı.");
    }, function (e) { hata(hataYaz(e)); });
  }
  /* Bitişik olmayan sayfalar: başlık, "Ayrı yerlerde N adet sayfa var.", her sayfa kendi çerçevesinde (dokununca o alınır),
     altında "İkisini de al" ve "Vazgeçtim" — hepsi alt alta */
  function ayriSec(tk) {
    var r = tk.r, E = String(tk.etiket).split(" + "), st = "width:100%;border-radius:12px;padding:13px;font:inherit;cursor:pointer;";
    soruAc("<h3>" + esc(AD.ucaylar) + "</h3><p>Ayrı yerlerde " + (tk.adet || r.length) + " adet sayfa var.</p>" +
      '<div style="display:flex;flex-direction:column;gap:8px">' +
      r.map(function (x, i) { return '<button type="button" data-i="' + i + '" style="' + st + 'font-weight:800;font-size:1.05rem;text-align:left;border:1px solid rgba(184,137,45,.5);background:rgba(184,137,45,.16);color:var(--ink)">' + esc(E[i] || "") + "</button>"; }).join("") +
      '<button type="button" data-i="h" style="' + st + 'font-weight:800;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)">' + (r.length === 2 ? "İkisini de al" : "Hepsini al") + "</button>" +
      '<button type="button" data-x style="' + st + 'font-weight:650;border:1px solid var(--altin);background:transparent;color:var(--ink)">Vazgeçtim</button></div>');
    soru.querySelectorAll("[data-i]").forEach(function (e) { e.onclick = function () { var i = e.getAttribute("data-i"); kaydet("ucaylar", { r: i === "h" ? r : [r[+i]] }); }; });
  }
  function ucSayfa(ici) {
    ici.innerHTML = '<label for="yaSay" style="margin-top:12px">İstediğiniz sayfa miktarı</label><div class="sira"><input id="yaSay" type="number" inputmode="numeric" min="1" max="20" placeholder="Kaç sayfa?"><button type="button" class="dg ana" data-b>Yer bul</button></div>' +
      '<p class="not" style="margin-top:8px">Boş sayfası kalan cüzlerden, tamamlanmaya en yakın olandan verilir.</p>';
    var inp = ici.querySelector("#yaSay"); setTimeout(function () { inp.focus(); }, 60);
    var bul = function () {
      var n = Math.floor(+inp.value); if (!(n >= 1 && n <= 20)) { inp.focus(); return; }
      bekle("Boş sayfa aranıyor…");
      cagir("yerTeklif", { pano: "ucaylar", tur: "sayfa", n: n }).then(function (t) {
        if (t && t.teklif && t.teklif.dagit && t.teklif.r.length > 1) return ayriSec(t.teklif);
        if (t && t.teklif) return onay("ucaylar", AD.ucaylar, t.teklif.etiket, t.teklif.tamamlar ? "Bu sayfalar o cüzü tamamlıyor." : t.teklif.dagit ? "Bitişik boş sayfa kalmadığı için boşluğu kalan sayfalar tam olarak verildi" + (t.teklif.adet < n ? " (hatimde " + t.teklif.adet + " sayfa kaldı)." : ".") : t.teklif.kismi ? "Tam boş sayfa kalmadığı için sayfa ortasından başlayan boş yer verildi." : "", { r: t.teklif.r });
        if (t && t.yok) return hata(t.enFazla ? "İstediğiniz miktarda bitişik boş sayfa kalmadı. Şu an en fazla " + t.enFazla + " sayfa verilebilir." : "Üç Aylar hatminde boş sayfa kalmadı. Sure almayı deneyebilirsiniz.");
        hata((t && t.error) || "Teklif alınamadı.");
      }, function (e) { hata(hataYaz(e)); });
    };
    ici.querySelector("[data-b]").onclick = bul;
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") bul(); });
  }

  /* ---------- aç / kapa (telefonun geri tuşu sayfayı kapatır) ---------- */
  /* hpG: altta açık kalan ☰ Menü'nün geri adımı (geri.js) */
  function adim() { return { yeral: 1, hpG: (history.state && history.state.hpG) || 0 }; }
  function menuKaldir() { [].forEach.call(document.querySelectorAll(".hpAyar"), function (e) { e.remove(); }); }
  function ac(sec) {
    adlar(); pen.querySelector(".ust b").textContent = T("yeral_baslik");
    mod = "kendi";
    if (!(sec && sec.kayit)) kimTamam = false;
    var acikti = !pen.hidden;
    pen.hidden = false; document.documentElement.style.overflow = "hidden"; ciz(); pen.scrollTop = 0;
    if (!acikti) try { history.pushState(adim(), ""); } catch (e) {}
    durumAl().then(function () { if (!pen.hidden) doluYaz(); }, function () {});
    cagir("acikListe").then(function (j) { if (j && Array.isArray(j.liste)) { mubarek = j.liste.filter(function (e) { return !e.kapali; }); if (!pen.hidden && mubarek.length && !pen.querySelector(".kayit")) ciz(); } }, function () {});
  }
  /* "Kayıt Ol": isim ve telefon istenir; Tamam'a basınca doğrudan okuma ana ekranı açılır
     (araya bilgi ekranı girmez; hatim yeri ana ekrandaki "Hatim al" ya da ☰ Menü'den alınır). */
  function kayitSonrasi() {
    try { history.replaceState({ ky: 1 }, ""); } catch (e) {}
    if (window.HPKayitsizGir) HPKayitsizGir(true);
    /* kişi değişti: ortak okumalar bu kişinin yerleriyle yeniden alınır */
    anaIstek = null; blokYenile(); anaVeriAl();
  }
  /* (eski akış: Tamam'a basınca hatim alma sayfası açılırdı) */
  function kayit() {
    if (kayitli()) return ac();
    pen.querySelector(".ust b").textContent = T("kayit_ol_baslik");
    pen.hidden = false; document.documentElement.style.overflow = "hidden"; pen.scrollTop = 0;
    try { history.pushState(adim(), ""); } catch (e) {}
    ic.innerHTML = '<form class="kutu kayit" novalidate>' + (T("kayit_ol_aciklama") ? '<p class="ac">' + esc(T("kayit_ol_aciklama")) + '</p>' : '') +
      '<label for="kyAd">İsminiz ve soyadınız</label><input id="kyAd" autocomplete="name" autocapitalize="words" enterkeyhint="next" value="' + esc(kayitsizKim ? kayitsizKim.ad : "") + '">' +
      '<label for="kyTel">Telefon numaranız</label><input id="kyTel" type="tel" inputmode="numeric" autocomplete="tel" enterkeyhint="done" placeholder="05xx xxx xx xx" value="' + esc(kayitsizKim ? kayitsizKim.tel : "") + '">' +
      '<p class="hata" id="kyH"></p><button type="submit" class="tm">' + esc(T("kayit_ol_tamam")) + '</button>' +
      '<button type="button" class="vz" data-vz>' + esc(T("kayit_ol_vazgec")) + '</button></form>' +
      (window.HPSahsi && (!window.HPMetin || HPMetin.goster("sahsi")) ? '<p class="not" style="margin:16px 4px 8px">Kayıt gerektirmeyen:</p>' + sahsiSatir() : "");
    sahsiBagla();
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
        kayitsizKim = { ad: ad, tel: tel }; LSs("hp_ya_kim", JSON.stringify(kayitsizKim)); kimTamam = true;
        girisBildir(true, tel);
        kapa(); menuKaldir(); kayitSonrasi();
      };
      /* aynı isim ve telefonla kaydı olan kişi: yeni kayıt açılmaz, kendi sayfasına girer */
      if (!window.HPKayitliMi || (window.HPMetin && HPMetin.KISITLI)) return yeni();
      btn.disabled = true; btn.textContent = "Kontrol ediliyor…";
      HPKayitliMi(ad, tel).then(function (girdi) {
        if (girdi) { btn.textContent = "Kaydınız bulundu, yerleriniz açılıyor…"; return; }
        btn.disabled = false; btn.textContent = T("kayit_ol_tamam"); yeni();
      }, function () { btn.disabled = false; btn.textContent = T("kayit_ol_tamam"); yeni(); });
    };
  }
  function kapa() { soruKapa(); pen.hidden = true; document.documentElement.style.overflow = ""; }
  pen.querySelector(".ust button").onclick = function () { if (history.state && history.state.yeral) history.back(); else kapa(); };
  window.addEventListener("popstate", function () { if (!pen.hidden && !(history.state && history.state.yeral)) kapa(); });   /* üstünde açılan yönetici sayfası kapanınca (geri: yine bu sayfanın adımı) açık kalır; üstündeki soruları geri.js kapatır */

  /* ---------- ⚙ Ayarlar → "Hatim al, bırak" ----------
     Hatim al: yer alma sayfası. Hatim bırak (kayıtlı okuyucu): panodaki yerleri sıralanır, her birinin yanında "Bırak";
     "Emin misiniz?" sorusuna Evet denirse kayıt panodan silinir, yöneticiye bildirim (e-posta) gider. */
  function ayarBolum(kutu, ayarKapa, satir) {
    /* ara başlık yok: Hatim al satırı kendini anlatır */
    /* Hatim al: menünün en belirgin satırı (altın çerçeveli kart, altında hatim türleri) */
    var ha = satir("➕", esc(T("ayar_hatim_al")), null, function () { /* menü altta açık kalır: geri deyince menüye dönülür */ if (kayitli()) ac(); else if (kayitsizKim && kayitsizKim.ad && kayitsizKim.tel) { kimTamam = true; ac({ kayit: 1 }); } else kayit(); }, esc(T("ayar_hatim_al_alt")));
    ha.classList.add("srAna"); kutu.appendChild(ha);
    if (!document.getElementById("srAnaSt")) { var st = document.createElement("style"); st.id = "srAnaSt";
      /* başlık gibi değil, dokunulacak bir kart gibi: açık altın zemin + altın çerçeve */
      st.textContent = ".sr.srAna{background:var(--dB,#fbf0d6)!important;border:2px solid #d9ad3f!important;border-radius:14px;margin:6px 0 12px;padding:12px!important}" +
        ".sr.srAna .sy{font-size:1.05rem;font-weight:800;color:var(--dY,#245e4a)}.sr.srAna .sy small{display:block;font-size:.8rem;font-weight:500;color:var(--soft,#667);margin-top:2px}" +
        ".sr.srAna .ok{opacity:1;font-weight:800}";
      document.head.appendChild(st); }
    /* yalnız Hizbü'l-Kur'an'da yeri olan okuyucu da hatmini bırakabilir */
    var hkVar = false; try { var hh = JSON.parse(LSg("hp_hk") || "null"); hkVar = !!(hh && hh.ad && hh.yerler && hh.yerler.length); } catch (e) {}
    if (!kayitli() && !hkVar) return;
    var L = document.createElement("div"); L.className = "byL"; L.hidden = true;
    var r = satir("🚪", esc(T("ayar_hatim_birak")), null, function () { L.hidden = !L.hidden; if (!L.hidden) yerlerim(L); });
    kutu.appendChild(r); kutu.appendChild(L);
    if (kayitli()) telSatir(kutu, satir);
  }
  /* ☰ Menü → "Telefonumu ekle": panolarda telefonu kayıtlı olmayan okuyucuya görünür; yazılan numara panolara kaydedilir */
  function telSatir(kutu, satir) {
    var ad = LSg("hp_oku_ad") || "", a = LSg("hp_oku_a") || "", im = ad + "|" + a;
    if (!ad || LSg("hp_tel_var") === im || (window.HPMetin && (HPMetin.ONIZLEME || HPMetin.KISITLI))) return;
    var r = satir("📱", "Telefonumu ekle", null, function () { telSor(r, im); }); r.hidden = true; kutu.appendChild(r);
    cagir("telDurum", { ad: ad, a: a }).then(function (j) {
      if (j && j.var) LSs("hp_tel_var", im);
      else if (j && j.var === false) r.hidden = false;
    }, function () {});
  }
  function telSor(r, im) {
    soruAc('<h3>📱 Telefonumu ekle</h3><label for="teTel">Telefon numaranız</label><input id="teTel" type="tel" inputmode="numeric" autocomplete="tel" enterkeyhint="done" placeholder="05xx xxx xx xx">' +
      '<p class="hata" id="teH"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-ok>Kaydet</button></div>');
    var t = soru.querySelector("#teTel"), h = soru.querySelector("#teH"); telBicim(t); setTimeout(function () { t.focus(); }, 80);
    var kaydet = function () {
      var d = telHane(t.value);
      if (d.length !== 10 || d.charAt(0) !== "5") { h.textContent = "Telefon numarası 05 ile başlayan 11 hane olmalı."; t.focus(); return; }
      try { document.activeElement.blur(); } catch (x) {}
      bekle("Kaydediliyor…");
      cagir("telEkle", { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "", tel: t.value.trim() }).then(function (j) {
        if (j && (j.ok || j.var)) {
          if (j.t) LSs("hp_oku_t", j.t);
          LSs("hp_tel_var", im); r.remove();
          return soruAc("<h3>✓ " + (j.ok ? "Telefonunuz kaydedildi" : "Telefonunuz zaten kayıtlı") + '</h3><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>');
        }
        hata((j && j.error) || "Olmadı. Tekrar deneyin.");
      }, function (e) { hata(hataYaz(e)); });
    };
    soru.querySelector("[data-ok]").onclick = kaydet;
    t.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); kaydet(); } });
  }
  var benKim = function () {
    if (LSg("hp_oku_ad")) return { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "", t: LSg("hp_oku_t") || "" };
    /* yalnız Hizbü'l-Kur'an'da yeri olan okuyucu: yer alırken saklanan ad */
    try { var h = JSON.parse(LSg("hp_hk") || "null"); if (h && h.ad) return { ad: h.ad, a: h.a || "", t: "" }; } catch (e) {}
    return { ad: "", a: "", t: "" };
  };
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
      var g = Object.assign({ kim: benKim(), pano: y.pano }, KURANLI(y.pano) ? { c: y.c, r: y.r } : y.pano === "cevsen" || y.pano === "hizbk" ? { g: y.g, s: y.s } : { id: y.id });
      gonder(g);
    };
    function gonder(g) {
      cagir("yerBirak", g).then(function (j) {
        if (j && j.ok) {
          if (y.pano === "hizbk" && window.HPHizbk) HPHizbk.cikar(y);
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
    }
  }

  /* ---------- Ana ekran: mübarek gün hatimleri ve ortak okumalar ----------
     Giriş ekranı dışında (kayıtsız bölüm ve okuma yerleri) herkes görür. Mübarek gün hatimleri panodaki
     "Mübarek Gün Hatimleri"nde açık (kapatılmamış) olanlardır; ortak okumalar yönetici "Okuma Uygulaması" panosundan açılır. */
  var ORTAK_HZ = { sekine: 8, tefriciye: 6, tahmidiye: 11 };
  (function () { var st = document.createElement("style"); st.textContent =
    ".anaBlok .obas{display:flex;align-items:center;justify-content:space-between;gap:8px}" +
    ".anaBlok .rz{flex:none;font-size:.78rem;font-weight:800;padding:4px 10px;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:1.5px solid #d9ad3f;white-space:nowrap}" +
    ".anaBlok .rz.rzD{background:transparent;color:var(--soft);border-color:var(--cizgi)}" +
 ".anaBlok .ybB{display:inline-block;margin-top:6px;padding:7px 14px;border-radius:999px;border:1.5px solid #d9ad3f;color:var(--dY,#245e4a);font-weight:800;font-size:.85rem;background:transparent}" +
    ".anaBlok .rzD2{color:var(--soft);font-weight:700}" +
    ".anaBlok .yer{padding:10px 12px;margin-bottom:8px}.anaBlok .yer small{margin-top:1px}" +
    "#yaSoru .opd{display:flex;flex-direction:column;gap:8px;margin-top:4px}#yaSoru .opd button{width:100%;padding:13px;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;border:0}" +
    "#yaSoru .oAl{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f!important}#yaSoru .oBr{background:transparent;border:1.5px solid #a3341f!important;color:#a3341f}[data-theme=dark] #yaSoru .oBr{border-color:#ffb4ab!important;color:#ffb4ab}#yaSoru .oYb{background:transparent;border:1.5px solid var(--altin)!important;color:var(--dY,#245e4a)}#yaSoru .oYb.on{background:var(--dB,#fbf0d6);border:2px solid #d9ad3f!important}" +
    "#yaSoru .oVz{background:transparent;border:1.5px solid var(--cizgi,#ccc)!important;color:var(--ink)}" +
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
  function ortakOkumaAc(o, yersiz) {
    /* sayfadan çıkarken "Kaydınız yapıldı" penceresi kapanır; okumadan dönünce (tarayıcı sayfayı olduğu gibi açar) altta açık kalmasın */
    addEventListener("pagehide", soruKapa, { once: true });
    var hz = ORTAK_HZ[o.tur] || 8, geri = location.origin + location.pathname;
    location.href = "../kuran-oku/?hz=" + hz + "&tum=1&tkr=" + encodeURIComponent(o.tur) + "&ortak=" + encodeURIComponent(o.id) + "&oad=" + encodeURIComponent(o.ad) + (yersiz ? "&yersiz=1" : "") + "&iz=serbest&kk=" + kisiKod() + "&kad=" + encodeURIComponent((kimBilgi() || {}).ad || "") + "&geri=" + encodeURIComponent(geri);
  }
  function ortakBenYaz(o, ben) {
    o.ben = ben; if (!anaVeri) return;
    (anaVeri.o || []).forEach(function (x) { if (x.id === o.id && x !== o) Object.assign(x, o); });   /* liste bu arada tazelenmişse */
    anaSakla();
  }
  /* Ön alım yalnız Tahmidiye'de: herkes bir yer (bir okuma) alır, alınan toplam hedefi geçemez.
     Tefriciye'de yer alınmaz: karta dokunan okur, okuduğu adedi kaydeder. */
  function ortakDurumYaz(o, j) { ["alinan", "ben", "benN", "benO", "say"].forEach(function (k) { if (j[k] != null) o[k] = j[k]; }); ortakBenYaz(o, o.ben); }
  var tl = function (x) { return (+x || 0).toLocaleString("tr"); };
  var blokYenile = function () { var e = document.getElementById("anaBlok"); if (e) e.remove(); anaYerlestir(); };
  /* Yer alınınca: "✓ Kaydınız yapıldı" → Sonra (ana ekranda kalır) / Şimdi oku (o ortak okuma açılır) */
  function ortakAlindi(o, n, v) {
    soruAc("<h3>" + esc(T("kayit_baslik")) + '</h3><p class="yer">' + esc(o.ad) + "</p><p>" + esc(T("kayit_ortak")) + "</p>" +
      '<div class="d"><button type="button" data-x>' + esc(T("kayit_sonra")) + '</button><button type="button" class="ana" data-ok>' + esc(T("kayit_oku")) + "</button></div>");
    soru.querySelector("[data-ok]").onclick = function () { ortakOkumaAc(o); };
  }
  /* "Yer al/bırak" penceresi (Tahmidiye; Tefriciye'de yalnız tamamlandı bilgisi):
     yeşil "Yer al" / "İlave yer al" (boş yer varsa) · altında kırmızı "Yerimi bırak" (okunmamış yeri varsa) ·
     Vazgeç. "↻ Yeniden başlat" pencerede değil, yerler dolunca kartın sağında (rozet) çıkar. */
  function ortakPencere(o) {
    if (!kisiKod()) return;
    var kalan = Math.max(0, (o.hedef || 0) - (o.alinan || 0)), tek = !o.adet, kal = Math.max(0, (o.benN || 0) - (o.benO || 0));
    var alabilir = kalan > 0 && !o.tamamlandi, birakabilir = o.ben === 1 && kal > 0 && !o.tamamlandi;
    var bilgi = o.tamamlandi ? "✓ Bu ortak okuma tamamlandı. Allah kabul etsin."
      : (o.ben ? (tek ? (o.benN > 1 ? "Alınan: " + tl(o.benN) + " · Okunan: " + tl(o.benO) : (o.ben === 2 ? "✓ Okudunuz" : "✓ Yer aldınız"))
          : "Alınan: " + tl(o.benN) + " · Okunan: " + tl(o.benO)) + " · " : "") + (kalan ? "Boş: " + tl(kalan) : "Yerler doldu");
    /* "Boş: 4.442 adet" gibi her parça bölünmeden aynı satırda kalır; sığmazsa parça bütün olarak alt satıra geçer */
    bilgi = bilgi.split(" · ").map(function (x) { return '<span style="white-space:nowrap">' + x + "</span>"; }).join(" · ");
    var h = "<h3>👥 " + esc(o.ad) + '</h3><p class="yer"><span style="flex:1;min-width:0">' + bilgi + "</span></p>";
    h += '<div class="opd">' +
      (alabilir ? '<button type="button" class="oAl" data-al>＋ ' + (o.ben ? "İlave yer al" : "Yer al") + "</button>" : "") +
      (birakabilir ? '<button type="button" class="oBr" data-br>✕ ' + (tek && kal === 1 ? "Yerimi bırak" : "Okunmamış " + tl(kal) + (tek ? " yeri" : " adedi") + " bırak") + "</button>" : "") +
      '<button type="button" class="oVz" data-x>Vazgeç</button></div>';
    soruAc(h);
    var is = function (b, m, op, govde) {
      b.disabled = true; b.textContent = m;
      return cagir(op, Object.assign({ id: o.id, c: kisiKod(), c2: LSg("hp_cihaz") || "", ad: (kimBilgi() || {}).ad || "" }, govde || {}));
    };
    var al = soru.querySelector("[data-al]");
    if (al) al.onclick = function () {
      var n = 1;
      is(al, "Alınıyor…", "ortakAl", { adet: n }).then(function (j) {
        if (j && j.ok) { ortakDurumYaz(o, j); blokYenile(); return ortakAlindi(o, n, j.verilen || n); }
        if (j && j.dolu) { ortakDurumYaz(o, j); blokYenile(); return hata("Bu ortak okumanın bütün yerleri alındı. Allah kabul etsin."); }
        hata((j && j.error) || "Olmadı. Tekrar deneyin.");
      }, function (e) { hata(hataYaz(e)); });
    };
    var br = soru.querySelector("[data-br]");
    if (br) br.onclick = function () {
      is(br, "Bırakılıyor…", "ortakBirak").then(function (j) {
        if (!j || !j.ok) return hata((j && j.error) || "Olmadı. Tekrar deneyin.");
        ortakDurumYaz(o, j); soruKapa(); blokYenile();
      }, function (e) { hata(hataYaz(e)); });
    };
  }
  /* Kartın sağındaki "↻ Yeniden başlat": onay penceresi → Evet → bütün yerler boşalır, yeni tur başlar */
  function ortakYenidenSor(o) {
    if (!kisiKod()) return;
    soruAc("<h3>↻ " + esc(o.ad) + '</h3><p class="yer">Bütün yerler boşalır ve yeni tur başlar. Emin misiniz?</p>' +
      '<div class="opd"><button type="button" class="oYb on" data-ev>↻ Evet, yeniden başlat</button><button type="button" class="oVz" data-x>Vazgeç</button></div>');
    var y = soru.querySelector("[data-ev]");
    y.onclick = function () {
      y.disabled = true; y.textContent = "Başlatılıyor…";
      cagir("ortakYeniden", { id: o.id, c: kisiKod(), c2: LSg("hp_cihaz") || "", ad: (kimBilgi() || {}).ad || "" }).then(function (j) {
        if (!j || !j.ok) return hata((j && j.error) || "Olmadı. Tekrar deneyin.");
        ["say", "alinan", "ben", "benN", "benO", "tamamlandi"].forEach(function (k) { if (j[k] != null) o[k] = j[k]; });
        ortakBenYaz(o, o.ben); soruKapa(); blokYenile();
      }, function (e) { hata(hataYaz(e)); });
    };
  }
  var anaVeri = null, anaIstek = null;
  /* Okuma sayfasından telefonun geri tuşuyla çıkılınca gönderilemeyen ortak okuma sayıları (tkr_ortak_bekle_<kimlik>)
     ana ekranda gönderilir; yoksa "Okudum" ve okunan sayı ancak okuma yeniden açılınca görünürdü. */
  function ortakBekleyenGonder() {
    var c = kisiKod(), K = []; if (!c) return Promise.resolve();
    try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf("tkr_ortak_bekle_") === 0 && (+localStorage.getItem(k) || 0) !== 0) K.push(k); } } catch (e) {}
    return Promise.all(K.map(function (k) {
      var id = k.slice(16), n = Math.max(-1000, Math.min(1000, Math.floor(+LSg(k) || 0)));
      return cagir("ortakSay", { id: id, ekle: n, c: c, c2: LSg("hp_cihaz") || "", ad: (kimBilgi() || {}).ad || "" }).then(function (j) {
        if (j && (j.say != null || j.yok)) LSs(k, String(Math.floor(+LSg(k) || 0) - n));   /* eksi: −1 ile geri alınan okuma */
      }, function () {});
    }));
  }
  /* Son görülen liste telefonda saklanır (k: kimin için): açılışta kartlar hemen çizilir, sunucu cevabı gelince tazelenir.
     Ortak okumalar ve mübarek gün hatimleri birbirini beklemez; bağlantı yoksa eski liste kalır. */
  var anaK = null, anaSira = 0, anaTaze = false;
  function anaSakla() { LSs("hp_ana_blok", JSON.stringify(Object.assign({ z: Date.now() }, anaVeri))); }
  function anaParca(x) {
    var y = Object.assign({ m: [], o: [], k: null }, anaVeri, x), ayni = anaVeri && JSON.stringify([y.m, y.o, y.k]) === JSON.stringify([anaVeri.m, anaVeri.o, anaVeri.k]);
    anaVeri = y; anaSakla(); if (!ayni) blokYenile();
  }
  function anaVeriAl() {
    if (anaIstek) return anaIstek;
    var k = anaK = kisiKod(), sira = ++anaSira, son = function () { return sira === anaSira; };
    anaTaze = false;
    anaIstek = Promise.all([
      cagir("acikListe").then(function (j) { if (son() && j && j.liste) anaParca({ m: j.liste.filter(function (e) { return !e.kapali; }) }); }, function () {}),
      !k ? 0 : ortakBekleyenGonder().then(function () { return cagir("ortakListe", { c: k, c2: LSg("hp_cihaz") || "" }); }).then(function (j) { if (son() && j && j.liste) { anaTaze = true; anaParca({ o: j.liste, k: k }); } }, function () {})
    ]).then(function () { return anaVeri; });
    return anaIstek;
  }
  try { anaVeri = JSON.parse(LSg("hp_ana_blok") || "null"); if (anaVeri && !(Date.now() - anaVeri.z < 3 * 864e5)) anaVeri = null; } catch (e) {}
  var ortakVeri = function () { return anaVeri && anaVeri.k && anaVeri.k === kisiKod() ? anaVeri.o || [] : []; };   /* yalnız bu kişinin listesi */
  /* ---------- Ana ekran: ortak okumalar ve mübarek gün hatimleri ----------
     Kart iki satır: başlık + sağda rozet; altında doluluk ve durum (Yer var / Doldu / ✓ Yer aldınız …). */
  function anaBlok() {
    var M = window.HPMetin, goster = function (k) { return !M || M.goster(k); }, h = "";
    var Mb = goster("mubarek_ana") ? (anaVeri && anaVeri.m) || [] : [], Ob = goster("ortak_ana") ? ortakVeri() : [];   /* kayıtsız girişte ortak okumalar görünmez */
    if (Ob.length) {
      h += "<h3>" + esc(T("ortak_baslik")) + "</h3>";
      Ob.forEach(function (o) {
        var rz = "", alt = "";
        if (o.kisi) {
          var tek = !o.adet, bosY = Math.max(0, (o.hedef || 0) - ((tek ? o.alinan : o.say) || 0));
          rz = o.yb && (o.tamamlandi || !bosY) ? '<span class="rz rzT" data-ybr>↻ Yeniden başlat</span>'
            : o.tamamlandi ? '<span class="rz rzT">✓ Tamamlandı</span>' : '<span class="rz">' + (tek ? "Yer al/bırak" : "Oku") + "</span>";
          var durum = o.tamamlandi ? (o.ben ? "✓ Okudunuz" : "")
            : o.ben === 2 ? '<span class="rzY">✓ Okudunuz</span>'
            : o.ben === 1 ? '<span class="rzY">✓ Yer aldınız' + (tek ? (o.benN > 1 ? " (" + tl(o.benN) + ")" : "") : ": " + tl(o.benN) + " (" + tl(o.benO) + " okundu)") + "</span>"
            : bosY ? '<span class="rzY">Yer var</span>' : '<span class="rzD2">Doldu</span>';
          alt = tek ? tl(o.alinan) + "/" + tl(o.hedef) + (durum ? " · " + durum : "")
            : "Okunan: <i>" + tl(o.say) + "</i> · Kalan: " + tl(bosY) + (o.benO ? '<br><span class="rzY">Siz: ' + tl(o.benO) + "</span>" : "");
        } else alt = "<i>" + tl(o.say) + "</i> / " + tl(o.hedef) + (o.tur_say ? " · " + o.tur_say + ". tur" : "");
        if (o.not) alt += " · " + esc(o.not);
        h += '<button type="button" class="yer" data-ortak="' + esc(o.id) + '"><span class="ik">👥</span><span style="flex:1;min-width:0"><b class="obas"><span>' + esc(o.ad) + "</span>" + rz + "</b><small>" + alt + '</small></span><span class="ok">›</span></button>';
      });
    }
    if (Mb.length) {
      h += "<h3>" + esc(T("mubarek_baslik")) + "</h3>";
      Mb.forEach(function (e) {
        var kalan = Math.max(0, (e.toplam || 0) - (e.alinan || 0)), son = String(e.son || "").replace(/^(\d{2}\.\d{2})\.\d{4}$/, "$1");
        h += '<button type="button" class="yer" data-mh="' + esc(e.id) + '"><span class="ik">🕌</span><span style="flex:1;min-width:0"><b class="obas"><span>' + esc(e.ad) + "</span>" +
          (kalan ? '<span class="rz">Cüz al</span>' : '<span class="rz rzD">Doldu</span>') + "</b><small>" + (son ? esc(son) + " · " : "") + (kalan ? kalan + " boş cüz" : "Bütün cüzler alındı") + '</small></span><span class="ok">›</span></button>';
      });
    }
    if (!h) return null;
    var d = document.createElement("div"); d.className = "anaBlok"; d.id = "anaBlok"; d.innerHTML = h;
    d.querySelectorAll("[data-ortak]").forEach(function (b) {
      b.onclick = function (ev) {
        var o = Ob.filter(function (x) { return x.id === b.getAttribute("data-ortak"); })[0]; if (!o) return;
        if (!o.kisi) return ortakOkumaAc(o);
        var rozet = ev.target && ev.target.closest && ev.target.closest(".rz");
        if (rozet && rozet.hasAttribute("data-ybr")) return ortakYenidenSor(o);
        /* Tefriciye: yer alınmaz; karta ya da "Oku"ya dokununca okunur, okunan adet "Kaydet" ile eklenir */
        if (o.adet && !o.tamamlandi) return ortakOkumaAc(o, true);
        /* kart: okunacak yeri varsa okumaya; rozet ya da yeri yoksa Yer al/bırak penceresi */
        if (!rozet && o.ben === 1 && !o.tamamlandi) return ortakOkumaAc(o);
        if (!rozet && !o.adet && o.tamamlandi && o.ben && !o.yb) return ortakOkumaAc(o);
        ortakPencere(o);
      };
    });
    d.querySelectorAll("[data-mh]").forEach(function (b) {
      b.onclick = function () { if (LSg("hp_oku_ad")) LSs("mh_ad", LSg("hp_oku_ad")); else if (kayitsizKim) LSs("mh_ad", kayitsizKim.ad); location.href = "../mubarek/?h=" + encodeURIComponent(b.getAttribute("data-mh")); };
    });
    return d;
  }
  var anaYerlesiyor = false, anaTazele = function () {};
  function anaYerlestir() {
    var ana = document.getElementById("liste"); if (!ana || anaYerlesiyor) return;
    var eski = document.getElementById("anaBlok"), ekr = ana.getAttribute("data-ekran");
    if (ekr === "giris" || (ana.querySelector(".bos") && /açılıyor/.test(ana.textContent)) || (window.HPMetin && HPMetin.KISITLI && ekr !== "kayitsiz")) { if (eski) eski.remove(); return; }
    if (kisiKod() && anaK !== null && anaK !== kisiKod()) setTimeout(anaTazele, 0);   /* başka isimle girildi: onun listesi alınır */
    if (eski) return;
    var d = anaBlok(); if (!d) return;
    anaYerlesiyor = true;
    var hedef = ana.querySelector(".hatimAlt") || ana.querySelector(".son") || ana.querySelector(".kayitli");   /* "Allah kabul etsin" daima en sonda kalır */
    if (hedef && hedef.parentNode === ana) ana.insertBefore(d, hedef); else ana.appendChild(d);
    anaYerlesiyor = false;
  }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(anaYerlestir, 0); }).observe(ana, { childList: true });
    setTimeout(anaYerlestir, 0);
    var tazele = function () { anaIstek = null; anaVeriAl(); };
    anaTazele = tazele;
    if (!(window.HPMetin && HPMetin.KISITLI)) {
      setTimeout(tazele, 300);
      /* okumadan geri dönülünce (sayfa telefonun hafızasından açılır, yeniden yüklenmez) ortak okuma sayıları yenilenir */
      addEventListener("pageshow", function (e) { if (e.persisted) tazele(); });
    }
  })();

  /* kayıt olmuş (yeri olmayan) kişi: okuma ekranındaki "Hatim al" düğmesi doğrudan hatim alma sayfasını açar */
  function hatimAl() { if (kayitli()) return ac(); if (kayitsizKim && kayitsizKim.ad && kayitsizKim.tel) { kimTamam = true; return ac({ kayit: 1 }); } kayit(); }
  /* İrtibat (giriş ekranının altı ve menü): Ara / WhatsApp'a dokununca önce onay sorulur */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("#irtibat a, .irtB a"); if (!a) return;
    var h = a.getAttribute("href") || ""; if (h === "#") return;
    var tel = h.indexOf("tel:") === 0;
    e.preventDefault(); e.stopPropagation();
    soruAc("<p>" + (tel ? "Telefon etmek istiyor musunuz?" : "Mesaj göndermek istiyor musunuz?") + "</p>" +
      '<div class="d"><button type="button" data-x>Hayır</button><button type="button" class="ana" data-ok>Evet</button></div>');
    soru.querySelector("[data-ok]").onclick = function () { soruKapa(); if (tel) location.href = h; else { var w = window.open(h, "_blank"); if (w) w.opener = null; else location.href = h; } };
  }, true);
  window.HPYerAl = { ac: ac, kayit: kayit, hatimAl: hatimAl, ayarBolum: ayarBolum, anaTazele: function () { anaTazele(); } };
  /* günlük bildirim kartı (gunluk.js): ortak okumalar */
  window.HPOrtak = { veri: function () { return kisiKod() ? anaVeriAl().then(ortakVeri) : Promise.resolve([]); },
    hazir: function () { return kisiKod() && anaTaze ? ortakVeri() : null; }, ac: function (o) { if (o.kisi && !o.adet) ortakPencere(o); else ortakOkumaAc(o, !!o.adet); } };
})();
