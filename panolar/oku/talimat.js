/* Hatim Panoları – yönetici: kenardaki "Mesajlar" düğmesi ve Claude'a talimat penceresi.
   Düğme (2026-12-28, kullanıcı istedi): üstündeki sayı Claude'dan gelenler + okuyucuların okunmamış mesajlarıdır. Dokununca Claude açılır, hemen yazılır (2026-12-28,
   kullanıcı istedi); öbür kişilere başlıktaki "Okuyucular"dan geçilir. Yalnız okunmamış okuyucu mesajı varken o yazışma, birden çoksa ya da
   Claude'dan da haber varsa "Mesajlar" listesi açılır (yazismalar.js). Basılı tutunca her zaman Claude açılır.
   Yeni mesajda iki kez yumuşakça yanıp söner, okumayı bölmez.
   Sağ kenardaki yarı şeffaf küçük düğme yalnız yöneticinin cihazında (hp_key) çıkar; yukarı aşağı sürüklenince yeri değişir (hp_tl_yer).
   Talimatın yanına bulunulan yer (kitap, sayfa, açık pencere, seçili metin) kendiliğinden eklenir.
   - "Listeye ekle": telefonda birikir (hp_tl_liste), okuma bölünmez.
   - "Gönder": birikenlerle yazılan talimat tek yazı olarak gider. Doğrudan gönderme kuruluysa (hp_tl_kur) sunucu Claude'a iletir
     (Hatimyeral.gs: claude_), okuma bölünmez; gidemezse liste durur. Anahtar yalnız sunucudadır, telefonda saklanmaz.
     Kurulu değilse yazı kopyalanır ve Claude projesi açılır; yönetici yapıştırıp gönderir (proje adresi yazıyı kendiliğinden dolduramıyor).
   Claude'dan gelen her şey yalnız buradadır (🔔 Bildirimler kişilerden gelenlere ayrıldı, 2026-12-25):
   - Cevap ve hatırlatma (📌, CLAUDE.md "Kullanıcıya haber ve hatırlatma"): görülmemiş varsa hangi sayfada olunursa olsun düğme altın
     renge döner, yanında kısa süre "Cevap geldi" yazar; dokununca pencerede okunur. Okunanlar "Eski cevaplar"da durur.
   - Onay sorusu (CLAUDE.md "Uygulamadan onay"): altında Hayır ve "Uygulamada aç" / Evet. Cevap ait olduğu işle gider; yayını sunucu, yöneticinin
     kendi GitHub anahtarıyla yapar (Hatimyeral.gs: onayla_). Anahtar telefonda saklanmaz.
   - Yenilik sorusu (yenilik.json, "Okuyuculara duyurulsun mu?": Hayır / Duyur): cevaplanana dek pencerede durur; düğmedeki sayıda yalnız görülene dek yer alır.
   - Değişiklikler (degisiklik.json): pencerede bağlantı; sayıya katılmaz. Ana ekranda ayrıntılı sayfası açılır (yonetici.js: HPYon).
   Ses ve titreşim: uygulama açıkken yeni haber gelince kısa bir zil sesi ve titreşim (HPHaberSes; 🔔 sayısı artınca yonetici.js de çağırır).
   Aynı haber sayfa değişince yeniden çalmaz (hp_tl_ses). Pencerenin altından kapatılır (hp_ses_kapali): web sayfası telefonun sessizde
   olduğunu bilemez. Uygulama kapalıyken gelen telefon bildiriminin sesi ayrıdır (sw.js: push), bundan etkilenmez.
   Sesli yazma (2026-12-28, kullanıcı istedi): yazı kutusunun köşesindeki mikrofon. Telefonun kendi konuşma tanıması yazıya çevirir (Chrome),
   ses sunucumuza gelmez; tarayıcıda bu özellik yoksa düğme çıkmaz. Yazı kendiliğinden gitmez, "Gönder"e basılır.
   HPSecili (risale-oku): araç çubuğuyla seçilmiş metin { s: sayfa, m: metin }. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var LSs = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch (e) { return false; } };
  if (!LSg("hp_key") || window.top !== window || window.HP_PANO_ONIZ || document.getElementById("hpTl")) return;
  var KOK = ((document.currentScript || {}).src || "").replace(/[^\/]*$/, "");   /* oku/ klasörü: json dosyaları buradan */
  if (!window.HPGit) { var gs = document.createElement("script"); gs.src = KOK + "git.js?v=20261228a"; document.head.appendChild(gs); }   /* mesajlardaki "Oraya git" düğmesi */
  var PROJE = "https://claude.ai/code/project/chan_01Me72JYtKRCrR1Y2HjKrJaQ";
  var liste = function () { try { var L = JSON.parse(LSg("hp_tl_liste")); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  var BALON = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4.500h16a1.500 1.500 0 0 1 1.500 1.500v9.500a1.500 1.500 0 0 1-1.500 1.500h-9L6 21v-4H4a1.500 1.500 0 0 1-1.500-1.500V6A1.500 1.500 0 0 1 4 4.500zM7.500 9.200h9M7.500 12.600h6"/></svg>';

  var MIK = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>',
    DUR = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>';

  var st = document.createElement("style");
  st.textContent =
    "#hpTl{position:fixed;right:0;bottom:26%;z-index:10000;width:30px;height:56px;margin:0;padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:flex-end;opacity:.65;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;transition:opacity .2s}" +
    "#hpTl i{position:relative;width:20px;height:44px;box-sizing:border-box;border-radius:12px 0 0 12px;border:1.5px solid #d9ad3f;border-right:0;background:#fbf0d6;color:#245e4a;display:grid;place-items:center}:root[data-theme=dark] #hpTl i{background:#3f4648;color:#f3d68a}" +
    "#hpTl b{position:absolute;left:-7px;top:-7px;min-width:17px;height:17px;box-sizing:border-box;padding:0 4px;border-radius:9px;background:#d9ad3f;color:#1d1408;font:800 11px/17px system-ui,sans-serif;text-align:center}" +
    "#hpTl.dolu{opacity:.62}#hpTl.tut,#hpTl:focus-visible{opacity:1}" +
    "#hpTl.cvp,#hpTl:has(span){opacity:1}#hpTl.cvp i,:root[data-theme=dark] #hpTl.cvp i{background:#d9ad3f;color:#1d1408}#hpTl.cvp b{background:#b3261e;color:#fff}" +
    "#hpTl.kip i{animation:hpTlK 1.1s ease-in-out 2}@keyframes hpTlK{50%{opacity:.25}}" +
    "#hpTl span{position:absolute;right:26px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:9px 13px;border-radius:14px;background:#d9ad3f;color:#1d1408;font:700 14px/1.2 system-ui,sans-serif;box-shadow:0 3px 12px rgba(0,0,0,.3)}" +
    "#hpTlP .lk{display:flex;gap:8px;margin-top:12px;border-top:1px solid var(--c);padding-top:10px}#hpTlP .lk button{flex:1;font-size:14px}#hpTlP .lk button[hidden]{display:none}#hpTlP li b{display:block}#hpTlP li p{margin:3px 0 0;white-space:pre-wrap}#hpTlP h4{margin:14px 0 0;font:700 14px/1.3 system-ui,sans-serif;color:var(--y)}" +
    "#hpTlP .cv{margin:8px 0 0;padding:10px 12px;border-radius:12px;border:1.5px solid #d9ad3f}#hpTlP .cv strong{display:block}#hpTlP .cv p{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}#hpTlP .cv .soru{margin-top:8px;font-weight:700}#hpTlP ol.adim li{display:block;border:0;padding:3px 0}#hpTlP button:disabled{opacity:.5}" +
    "#hpTl.cekil{opacity:0;pointer-events:none}" +
    "@media(max-height:500px){#hpTl{bottom:12px!important}}" +
    "#hpTlP{position:fixed;inset:0;margin:calc(env(safe-area-inset-top,0px) + 5vh) auto auto;box-sizing:border-box;width:min(430px,calc(100vw - 24px));max-height:82vh;max-height:82dvh;overflow-y:auto;overscroll-behavior:contain;scroll-padding-bottom:60px;padding:14px 16px 0;border-radius:18px;border:1px solid #d9ad3f;box-shadow:0 8px 32px rgba(0,0,0,.35);background:#fffdf8;color:#1f2a26;font:400 15px/1.4 system-ui,sans-serif;text-align:left;direction:ltr;--c:#e0d3b8;--s:#6a6a5c;--y:#245e4a}" +
    ':root[data-theme="dark"] #hpTlP{background:#22324a;color:#f1ece0;--c:rgba(255,255,255,.2);--s:#b9c0c6;--y:#f3d68a}' +
    "#hpTlP::backdrop{background:rgba(0,0,0,.4)}" +
    "#hpTlP h3{margin:-14px -16px 12px;padding:14px 16px;background:#d9ad3f;font:700 17px/1.3 system-ui,sans-serif;color:#1d1408}" +
    /* kapatma çarpısı altta, parmağın yetiştiği yerde; uzun pencere kaydırılırken de görünür kalır */
    "#hpTlP .kp{position:sticky;bottom:0;z-index:1;display:flex;justify-content:flex-end;margin:12px -16px 0;padding:4px 12px;background:inherit;border-top:1px solid var(--c)}#hpTlP .kp button.x{min-width:56px;font-size:20px}" +
    "#hpTlP button.ok{position:absolute;top:4px;right:8px;border:0;color:#1d1408;padding:8px}" +
    "#hpTlP button{font:700 15px/1.2 system-ui,sans-serif;min-height:44px;margin:0;border-radius:12px;border:1px solid var(--c);background:transparent;color:inherit;cursor:pointer;padding:8px 10px}" +
    "#hpTlP button.hpGitB{display:block;margin:8px 0 2px;padding:8px 14px;background:#fbf0d6;border:2px solid #d9ad3f;color:#245e4a}:root[data-theme=dark] #hpTlP button.hpGitB{background:rgba(217,173,63,.16);color:#f3d68a}" +
    "#hpTlP button.x{border:0;min-width:40px;padding:0;font-weight:600}" +
    "#hpTlP button.ana{background:#fbf0d6;border:2px solid #d9ad3f;color:#245e4a}:root[data-theme=dark] #hpTlP button.ana{background:rgba(217,173,63,.16);color:#f3d68a}" +
    "#hpTlP button.link{border:0;color:var(--y);text-decoration:underline;text-underline-offset:3px;padding:4px 0;font-weight:600;font-size:14px}" +
    "#hpTlP input{display:block;width:100%;box-sizing:border-box;min-height:44px;margin:8px 0 0;padding:8px 10px;border-radius:12px;border:1px solid var(--c);background:transparent;color:inherit;font:400 16px/1.3 system-ui,sans-serif}" +
    "#hpTlP textarea{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:10px;border-radius:12px;border:1px solid var(--c);background:transparent;color:inherit;font:400 16px/1.4 system-ui,sans-serif;resize:vertical}" +
    "#hpTlP .yk{position:relative}#hpTlP .yk.sv textarea{padding-right:60px}#hpTlP .yk button{position:absolute;right:7px;bottom:7px;width:46px;height:46px;padding:0;border-radius:50%;display:grid;place-items:center;background:#fbf0d6;border:2px solid #d9ad3f;color:#245e4a}:root[data-theme=dark] #hpTlP .yk button{background:#3f4648;color:#f3d68a}" +
    "#hpTlP .yk button.dn,:root[data-theme=dark] #hpTlP .yk button.dn{background:#b3261e;border-color:#b3261e;color:#fff;animation:hpTlD 1.6s ease-in-out infinite}@keyframes hpTlD{50%{box-shadow:0 0 0 7px rgba(179,38,30,.22)}}" +
    "#hpTlP .tlY,#hpTlP .tlN{color:var(--s);font-size:13.5px;margin:7px 0 0;overflow-wrap:anywhere}#hpTlP .tlN:empty{margin:0}" +
    "#hpTlP .tlN.tam{color:inherit;font-size:16px;padding:12px 14px;border-radius:12px;border:2px solid #d9ad3f}#hpTlP .tlN.tam strong{display:block;font-size:18px;margin-bottom:4px}" +
    "#hpTlP .dg{display:flex;gap:8px;margin-top:10px}#hpTlP .dg button{flex:1}" +
    "#hpTlP ol{list-style:none;margin:12px 0 0;padding:0}#hpTlP li{display:flex;align-items:center;gap:6px;border-top:1px solid var(--c);padding:6px 0}#hpTlP li div{flex:1;min-width:0;overflow-wrap:anywhere}#hpTlP li small{display:block;color:var(--s);font-size:12.5px}";
  document.head.appendChild(st);

  /* ---- bulunulan yer ---- */
  function kisalt(t, n) { t = String(t || "").replace(/\s+/g, " ").trim(); return t.length > n ? t.slice(0, n - 1) + "…" : t; }
  function gorunur(e) { var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; }
  function yer() {
    var h = document.getElementById("bas"), ana = /\/oku\/(index\.html)?$/.test(location.pathname), P = [ana ? "Ana ekran" : kisalt(h && h.textContent || document.title, 70)];
    var sec = window.HPSecili && window.HPSecili(), s = sec && sec.s, m = sec ? sec.m : String(getSelection() || "");
    if (!s) [].some.call(document.querySelectorAll(".sayfa"), function (e) {
      var r = e.getBoundingClientRect(), o = innerHeight / 2; if (!(r.height && r.top <= o && r.bottom > o && r.left < innerWidth / 2 && r.right > innerWidth / 2)) return false;
      s = e.getAttribute("data-s") || e.getAttribute("data-p"); return true;
    });
    if (s) P.push(window.HPBolum && /\/risale-oku\//.test(location.pathname) ? HPBolum.sayfa(new URLSearchParams(location.search).get("k"), s, "sayfa ") : "sayfa " + s);
    var K = [].filter.call(document.querySelectorAll(".kpanel,.yonK,.hpAyar,.perde,.tonP"), gorunur).pop();
    var b = K && [].filter.call(K.querySelectorAll("h1,h2,h3,.bas b,.bas"), gorunur)[0], bt = b && kisalt(b.textContent.replace(/[‹›✕×←]/g, ""), 60);
    if (bt) P.push("açık pencere: " + bt);
    return { y: P.filter(Boolean).join(" · "), m: kisalt(m, 300) };
  }
  function yazi(L) {
    return "Uygulamadan talimat:\n\n" + L.map(function (x, i) {
      return (L.length > 1 ? i + 1 + ". " : "") + x.t + (x.y ? "\n[Yer: " + x.y + "]" : "") + (x.m ? "\n[Seçili metin: “" + x.m + "”]" : "");
    }).join("\n\n") + "\n\nBitince ya da bana bir soru olunca sonucu uygulamaya da yaz.";   /* yolu: CLAUDE.md "Kullanıcıya haber ve hatırlatma" */
  }
  function kopyala(t, d) {
    var eski = function () {
      var a = document.createElement("textarea"), o = false; a.value = t; a.style.cssText = "position:fixed;opacity:0;height:1px"; d.appendChild(a); a.select();
      try { o = document.execCommand("copy"); } catch (e) {} a.remove(); if (!o) throw 0;
    };
    try { return navigator.clipboard.writeText(t).catch(eski); } catch (e) { return Promise.resolve().then(eski); }
  }
  function el(ad, sinif, y) { var e = document.createElement(ad); if (sinif) e.className = sinif; if (y != null) e.textContent = y; return e; }
  function dugmeYap(sinif, y, f) { var b = el("button", sinif, y); b.type = "button"; b.onclick = f; return b; }

  /* ---- haber sesi ve titreşim ---- */
  var sesSon = 0;
  function sesCal(hafif) {   /* hafif: gönderilen mesaj ulaştı (mesajgonder.js); tek, kısa ve kısık ses */
    if (LSg("hp_ses_kapali") || document.hidden || Date.now() - sesSon < 4000) return; sesSon = Date.now();   /* aynı anda gelen birkaç haber bir kez çalar */
    try { if (navigator.vibrate) navigator.vibrate(hafif ? 40 : [200, 100, 200]); } catch (e) {}
    try {
      var A = window.AudioContext || window.webkitAudioContext, c = new A(), kapat = function () { if (c.state !== "closed") c.close(); };
      (hafif ? [[1046.5, 0]] : [[880, 0], [1318.5, 0.16]]).forEach(function (n) {
        var o = c.createOscillator(), g = c.createGain(), t = c.currentTime + 0.05 + n[1];
        o.frequency.value = n[0]; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hafif ? 0.12 : 0.3, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + (hafif ? 0.3 : 0.7));
        o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.75);
      });
      setTimeout(kapat, 1500);   /* tarayıcı ekrana hiç dokunulmadan ses çalmaya izin vermezse sessizce kapanır */
    } catch (e) {}
  }
  function sesYeni(ids) {
    if (document.hidden) return;
    var E = []; try { E = JSON.parse(LSg("hp_tl_ses")) || []; } catch (e) {}
    var Y = ids.filter(function (i) { return E.indexOf(i) < 0; }); if (!Y.length) return;
    LSs("hp_tl_ses", JSON.stringify(E.concat(Y).slice(-60))); sesCal();
  }
  window.HPHaberSes = sesCal;

  /* ---- cevaplar: sunucudan yalnız yönetici şifresiyle okunur. Önce kısa sayı sorulur (say), değiştiyse liste alınır ---- */
  var CV = [], sonSayi = null, sonBak = 0, suruyor = false;
  function sor(o) {
    o.k = LSg("hp_key");
    return fetch(api(), { method: "POST", body: JSON.stringify(o), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j || j.error) throw 0; return j; });
  }
  function api() { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; }
  /* okuyucuların okunmamış mesajları: n sayı, L yazan kişiler. msDegis: sorulurken burada okunduysa gelen sayı eskidir */
  var MS = { n: 0, L: [] }, msDegis = 0, msSon = null;
  var gorulen = function () { try { return JSON.parse(LSg("hp_tl_gor")) || []; } catch (e) { return []; } };
  function cevapBak() {
    if (document.hidden || suruyor || navigator.onLine === false) return;
    suruyor = true; sonBak = Date.now(); var no = msDegis;
    sor({ op: "talepListe", say: 1 }).then(function (j) {
      if (typeof j.mesaj === "number" && no === msDegis) {
        MS = { n: j.mesaj, L: j.mesajK || [] }; say();
        if (j.mesaj && j.mesajSon !== msSon) { msSon = j.mesajSon; if (LSg("hp_tl_msj") !== msSon) { LSs("hp_tl_msj", msSon); kirp(); } sesYeni(["ms" + msSon]); }
      }
      var n = typeof j.gorev === "number" ? j.gorev : j.yeni;
      if (n === sonSayi && !CV.length) return;   /* bekleyen cevap varken liste hep alınır: başka yerde okunmuş olabilir */
      return sor({ op: "talepListe" }).then(function (h) {
        var G = gorulen(), eski = CV.map(function (x) { return x.id; });
        CV = (h.liste || []).filter(function (t) { return t.tur === "gorev" && !t.gor && G.indexOf(t.id) < 0; })
          .map(function (t) { return { id: t.id, y: String(t.konu || "").replace(/^📌\s*/, ""), a: String(t.metin || ""), g: t.git, o: t.onay && !t.onay.c ? t.onay : null }; });
        sonSayi = n; say();
        if (CV.some(function (x) { return eski.indexOf(x.id) < 0; })) haber();
        sesYeni(CV.map(function (x) { return x.id; }));
        var P = document.getElementById("hpTlP"); if (P && P.cevapCiz) P.cevapCiz();
      });
    }).catch(function () {}).then(function () { suruyor = false; });
    ynBak();
  }
  /* ---- yenilik soruları ve değişiklikler (herkese açık json dosyaları; en çok 5 dakikada bir) ---- */
  var YN = [], DG = [], ynSon = 0;
  function oku(ad) { return fetch(KOK + ad, { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function ynKarar() { try { return JSON.parse(LSg("hp_yn_acik")) || {}; } catch (e) { return {}; } }
  function ynYeni() { var g = LSg("hp_yn_son"); return YN.filter(function (x) { return x.t > g; }).length; }
  function dgYeni() { var g = LSg("hp_degis_son"); return DG.filter(function (x) { return x.t > g; }).length; }
  function pencereCiz() { var P = document.getElementById("hpTlP"); if (P && P.cevapCiz) P.cevapCiz(); }
  function ynAyikla(L) { var K = ynKarar(); return L.filter(function (x) { return !x.eski && !K[x.id]; }); }
  function ynBak() {
    if (Date.now() - ynSon < 290000) return; ynSon = Date.now();
    oku("degisiklik.json").then(function (L) { DG = L; pencereCiz(); }).catch(function () {});
    oku("yenilik.json").then(function (L) {
      if (!ynAyikla(L).length) return L;
      /* karar sohbetten verilmiş olabilir: sormadan önce sunucudaki kararlar alınır */
      return sor({ op: "okuAyar" }).then(function (j) { if (j.yn) LSs("hp_yn_acik", JSON.stringify(j.yn)); return L; });
    }).then(function (L) {
      var once = ynYeni(); YN = ynAyikla(L); say(); if (ynYeni() > once && !CV.length && !gidiyor) haber("Yenilik sorusu var"); if (ynYeni()) sesYeni(YN.filter(function (x) { return x.t > LSg("hp_yn_son"); }).map(function (x) { return x.id; })); pencereCiz();
    }).catch(function () { ynSon = 0; });
  }
  addEventListener("hp-yenilik", function () { YN = ynAyikla(YN); say(); pencereCiz(); });   /* Yenilikler sayfasında karar verilince */
  function cevapGor(id) {
    CV = CV.filter(function (x) { return x.id !== id; }); sonSayi = null; LSs("hp_tl_gor", JSON.stringify(gorulen().concat(id).slice(-40))); say();
    var e = b.querySelector("span"); if (e && !gidiyor) e.remove();
    sor({ op: "talepIsle", islem: "gor", id: id }).catch(function () {});
  }
  /* ---- doğrudan gönderme ---- */
  var gidiyor = false;
  function kimlik(t) { for (var h = 5381, i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return h.toString(36) + t.length.toString(36); }
  function kurBak() { return sor({ op: "talepClaude" }).then(function (j) { LSs("hp_tl_kur", j.kurulu ? "1" : ""); LSs("hp_tl_gh", j.yayin === undefined ? "" : String(j.yayin)); return !!j.kurulu; }); }
  function dogrudan() {
    var L = liste(); if (gidiyor || !L.length) return;
    gidiyor = true; haber("Gönderiliyor…", 60000);
    /* kimlik yazılış anlarını da içerir: aynı söz sonra yeniden yazılırsa yeni talimattır, gidemeyen aynı liste ise ikinci kez başlatılmaz */
    var t = yazi(L), gitti = L.map(function (x) { return JSON.stringify(x); });
    sor({ op: "talepClaude", m: t, i: kimlik(gitti.join()) }).then(function (j) {
      if (!j.gitti) { LSs("hp_tl_kur", j.kurulu ? "1" : ""); throw j.hata || "Doğrudan gönderme kurulu değil."; }
      LSs("hp_tl_son", t); LSs("hp_tl_saat", String(Date.now())); LSs("hp_tl_hata", "");
      var K = liste().filter(function (x) { return gitti.indexOf(JSON.stringify(x)) < 0; });
      LSs("hp_tl_liste", K.length ? JSON.stringify(K) : ""); haber("✓ Gönderildi", 3500);
    }).catch(function (h) {
      LSs("hp_tl_hata", typeof h === "string" ? h : "İnternet bağlantısı kurulamadı.");
      haber("Gönderilemedi, listede duruyor", 7000);
    }).then(function () { gidiyor = false; say(); });
  }
  function haber(yazi, sure) {   /* düğmenin yanında kısa süre görünen yazı */
    var e = b.querySelector("span"); if (e) e.remove();
    e = el("span", "", yazi || "Cevap geldi"); b.appendChild(e); setTimeout(function () { e.remove(); }, sure || 8000);
  }

  function kirp() { b.classList.remove("kip"); void b.offsetWidth; b.classList.add("kip"); setTimeout(function () { b.classList.remove("kip"); }, 2400); }

  /* ---- Mesajlar penceresi (yazismalar.js; gövdesi mesaj.js, ana ekranda zaten yüklü) ---- */
  var YER = null, yuk = null;   /* YER: Mesajlar'dan Claude'a geçilirse okunan yer, pencere açılmadan önceki hâliyle yazılsın */
  function yukle() {
    var al = function (ad) { return new Promise(function (t, h) { var s = el("script"); s.src = KOK + ad; s.onload = t; s.onerror = function () { s.remove(); h(); }; document.head.appendChild(s); }); };
    if (window.HPYazisma) return Promise.resolve();
    if (!yuk) yuk = (window.HPMesaj ? Promise.resolve() : (window.HPMesajYan = 1, al("mesaj.js?v=20261228n"))).then(function () { return window.HPEminSil ? 0 : al("silsor.js?v=20261228b"); }).then(function () { return al("yazismalar.js?v=20261228n"); }).catch(function () { yuk = null; throw 0; });
    return yuk;
  }
  function mesajAc(ad) {
    var P = document.getElementById("hpTlP"); if (P) P.close(); YER = yer();
    if (!window.HPYazisma) haber("Açılıyor…", 6000);
    yukle().then(function () { var e = b.querySelector("span"); if (e && !gidiyor) e.remove(); HPYazisma.ac(ad); }, function () { haber("Açılamadı. İnternetinizi kontrol edin.", 5000); });
  }
  function claudeAc() { YER = null; ac(); }
  function dokun() { if (!MS.n) claudeAc(); else mesajAc(!(CV.length + ynYeni()) && MS.L.length === 1 ? MS.L[0] : ""); }
  window.HPTalimat = {
    api: api, ac: ac, mesajAc: mesajAc,
    claude: function () { return { n: CV.length + ynYeni(), y: CV.length ? CV[0].y : ynYeni() ? "Okuyuculara duyurulsun mu?" : "" }; },
    mesajSay: function (L) { L = L.filter(function (y) { return y.yeni; }); msDegis++; MS = { n: L.reduce(function (t, y) { return t + y.yeni; }, 0), L: L.map(function (y) { return y.n; }) }; say(); }
  };
  setTimeout(function () { yukle().catch(function () {}); }, 7000);   /* ilk dokunuşta beklenmesin */

  var SORU = /\?(\s|["”’')]|$)|["“]?evet["”]?\s+(deyin|yazın|derseniz|deyiniz|yazmanız)/i;   /* cevap bekleyen haber */
  /* ---- sesli yazma ----
     Her duraklamada tanıma biter, konuşma sürüyorsa yeniden başlatılır; hiç söz duyulmazsa durur. Android'de aynı söz uzayarak birkaç ayrı
     sonuç hâlinde gelir: öncekinin devamı olan sonuç onun yerine geçer, yoksa kelimeler ikişer kez yazılırdı. */
  function sesliYaz(ta, kap, yaz) {
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition, r = null, g, bitir = false;
    function dur(y) { if (!r) return; var e = r; r = null; try { e.abort(); } catch (x) {} goster(); yaz(y || ""); }
    function goster() { g.classList.toggle("dn", !!r); g.innerHTML = r ? DUR : MIK; g.setAttribute("aria-label", r ? "Sesli yazmayı bitir" : "Sesli yaz"); }
    if (!SR) return { dur: function () {} };
    function basla() {
      var bu = new SR(), on = ta.value.replace(/\s+$/, ""), duydu = false, hata = ""; if (on) on += " ";
      bu.lang = "tr-TR"; bu.interimResults = true; bu.continuous = false;
      bu.onresult = function (e) {
        if (r !== bu) return; var P = [];
        for (var i = 0; i < e.results.length; i++) {
          var t = e.results[i][0].transcript.trim(), s = P[P.length - 1]; if (!t) continue;
          if (s && t.toLocaleLowerCase("tr").indexOf(s.toLocaleLowerCase("tr")) === 0) P[P.length - 1] = t; else P.push(t);
        }
        var y = P.join(" "); if (!y) return; duydu = true;
        if (!on || /[.?!…]\s$/.test(on)) y = y.charAt(0).toLocaleUpperCase("tr") + y.slice(1);
        ta.value = (on + y).slice(0, ta.maxLength); ta.scrollTop = ta.scrollHeight; LSs("hp_tl_taslak", ta.value);
      };
      bu.onerror = function (e) { hata = e.error; };
      bu.onend = function () {
        if (r !== bu) return;
        if (!bitir && duydu && (!hata || hata === "no-speech") && !document.hidden && ta.value.length < ta.maxLength) { try { basla(); return; } catch (x) {} }
        dur(hata === "not-allowed" ? "Mikrofon izni verilmemiş. Telefonun ayarlarından bu uygulamaya ve Chrome'a mikrofon izni verin."
          : hata === "network" ? "Sesli yazma için internet gerekiyor." : hata === "audio-capture" ? "Mikrofona ulaşılamadı. Başka bir uygulama kullanıyor olabilir."
          : hata === "service-not-allowed" || hata === "language-not-supported" ? "Bu telefonda sesli yazma açılamadı. Klavyedeki mikrofonu kullanabilirsiniz." : "");
      };
      bu.start(); r = bu;
    }
    g = dugmeYap("", "", function () {
      if (r) { var e = r; bitir = true; yaz("Yazılıyor…"); try { e.stop(); } catch (x) {} setTimeout(function () { if (r === e) dur(); }, 2500); return; }   /* son söz de yazılsın diye hemen kesilmez */
      bitir = false;
      try { basla(); } catch (x) { yaz("Sesli yazma başlatılamadı. Klavyedeki mikrofonu kullanabilirsiniz."); return; }
      ta.blur(); goster(); yaz("Dinliyorum, konuşun. Bitince kırmızı düğmeye dokunun.");   /* klavye kapanır, yazılan görünür */
    });
    kap.className += " sv"; goster(); kap.appendChild(g);
    return { dur: dur };
  }

  /* ---- pencere (dialog: telefonun geri tuşu da kapatır) ---- */
  function ac() {
    if (document.getElementById("hpTlP")) return;
    var Y = YER || yer(), onaySuruyor = false, yeniVar = CV.length + ynYeni() > 0, d = el("dialog"); d.id = "hpTlP"; d.setAttribute("aria-label", "Claude'a talimat");
    var tb = el("h3", "", "Claude'a talimat"), kp = el("div", "kp"), x = dugmeYap("x", "✕", function () { d.close(); }); x.setAttribute("aria-label", "Kapat");
    YER = null; kp.appendChild(x); d.appendChild(tb);
    d.appendChild(dugmeYap("ok", "Okuyucular ›", function () { d.close(); mesajAc(""); YER = Y; }));   /* üstte: klavye açıkken de görünür */
    var cv = el("div"); d.appendChild(cv);
    /* satırda yer varsa "Oraya git" (git.js); once: gitmeden önce */
    function gitD(g, once) { return window.HPGit && HPGit.dugme(g, function () { if (once) once(); d.close(); }); }
    d.cevapCiz = function () {
      if (cv.querySelector("input") || onaySuruyor) return;   /* anahtar yazılırken ya da yayın sürerken kart yerinde kalır */
      cv.textContent = "";
      CV.forEach(function (x) {
        var k = el("div", "cv"), g = el("div", "dg"); k.appendChild(el("strong", "", x.y)); if (x.a) k.appendChild(el("p", "", x.a));
        var soruMu = x.o || SORU.test(x.y + "\n" + x.a), gt = gitD(x.g, soruMu ? null : function () { cevapGor(x.id); });   /* gidilen haber okunmuş sayılır; soru cevaplanana dek durur */
        if (gt) k.appendChild(gt);
        if (x.o) { onayCiz(x, k, g); cv.appendChild(k); return; }
        if (soruMu) { soruCiz(x, k, g); cv.appendChild(k); return; }
        g.appendChild(dugmeYap("", "Claude'u aç", function () { projeAc(); })); g.appendChild(dugmeYap("ana", "Okudum", function () { cevapGor(x.id); d.cevapCiz(); }));
        k.appendChild(g); cv.appendChild(k);
      });
      YN.forEach(function (x) {
        var k = el("div", "cv"), g = el("div", "dg"), h = el("p", "tlN"); h.setAttribute("role", "status");
        k.appendChild(el("strong", "", "Okuyuculara duyurulsun mu?")); k.appendChild(el("p", "", (x.s ? x.s + " " : "") + x.y + "\n" + x.alt)); var yg = gitD(x.git); if (yg) k.appendChild(yg); k.appendChild(el("p", "tlY", "Bu özellik uygulamada zaten açık. “Duyur” derseniz okuyuculara bir kez bilgi kartı çıkar."));
        [["Hayır", 0], ["Duyur", 1]].forEach(function (y) {
          g.appendChild(dugmeYap(y[1] ? "ana" : "", y[0], function () {
            var B = g.querySelectorAll("button"); B[0].disabled = B[1].disabled = true; h.textContent = "Kaydediliyor…"; onaySuruyor = true;
            /* ilk: sohbette daha önce karar verildiyse o geçerlidir; is: sohbetteki aynı soru kapansın diye */
            sor({ op: "okuAyarYenilik", id: x.id, ac: y[1], ilk: 1, is: x.is }).then(function (j) {
              if (!j.ok) throw 0; LSs("hp_yn_acik", JSON.stringify(j.yn)); onaySuruyor = false;
              var v = j.yn[x.id]; if (!v || v[0] === y[1]) { dispatchEvent(new Event("hp-yenilik")); return; }
              YN = ynAyikla(YN); say(); k.textContent = ""; k.appendChild(el("strong", "", x.y));
              k.appendChild(el("p", "", "Bu soruya daha önce “" + (v[0] ? "Duyur" : "Duyurma") + "” demiştiniz, o karar geçerli. Değiştirmek için: Değişiklikler → Yenilikler."));
            }).catch(function () { onaySuruyor = false; B[0].disabled = B[1].disabled = false; h.textContent = "Kaydedilemedi, tekrar deneyin."; });
          }));
        });
        k.appendChild(g); k.appendChild(h);
        if (window.HPGunluk && HPGunluk.yenilik) k.appendChild(dugmeYap("link", "Nasıl görüneceğine bak", function () { d.close(); var o = HPGunluk.yenilik(x); if (o) o.style.zIndex = 97; }));
        cv.appendChild(k);
      });
      if (ynYeni()) { LSs("hp_yn_son", YN.reduce(function (a, x) { return x.t > a ? x.t : a; }, LSg("hp_yn_son"))); say(); }
      var n = dgYeni(); dgB.textContent = "Değişiklikler" + (n ? " (" + n + " yeni)" : "");
    };
    var lk = el("div", "lk"), dgB = dugmeYap("", "", function () {
      if (window.HPYon && HPYon.degisiklikler) { d.close(); HPYon.degisiklikler(); return; }
      listeAc("Değişiklikler", function () { return oku("degisiklik.json").then(function (L) {
        LSs("hp_degis_son", L.reduce(function (a, x) { return x.t > a ? x.t : a; }, LSg("hp_degis_son")));
        return L.slice().sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; }).slice(0, 60).map(function (x) { return { t: x.t, a: x.y, g: x.git }; });
      }); });
    });
    lk.appendChild(dugmeYap("", "Eski cevaplar", function () {
      listeAc("Eski cevaplar", function () { return sor({ op: "talepListe" }).then(function (h) {
        return (h.liste || []).filter(function (t) { return t.tur === "gorev"; }).slice(0, 60).map(function (t) { return { t: t.t, y: String(t.konu || "").replace(/^📌\s*/, ""), a: String(t.metin || ""), g: t.git }; });
      }); });
    })); lk.appendChild(dgB);
    /* aynı pencerede liste; "‹ Geri" talimat yazmaya döner (yazılan durur) */
    function listeAc(ad, al) {
      var K = [].slice.call(d.children, 1, -1), eski = tb.textContent, k = el("div"), o = el("ol"), m = el("p", "tlN", "Yükleniyor…");
      K.forEach(function (e) { e.style.display = "none"; }); tb.textContent = ad;
      k.appendChild(dugmeYap("link", "‹ Geri", function () { k.remove(); K.forEach(function (e) { e.style.display = ""; }); tb.textContent = eski; d.cevapCiz(); d.scrollTop = 0; }));
      m.setAttribute("role", "status"); k.appendChild(m); k.appendChild(o); d.insertBefore(k, kp); d.scrollTop = 0;
      al().then(function (L) {
        m.textContent = L.length ? "" : "Henüz bir şey yok.";
        L.forEach(function (x) {
          var li = el("li"), g = el("div"); if (x.y) g.appendChild(el("b", "", x.y)); if (x.a) g.appendChild(el("p", "", x.a));
          g.appendChild(el("small", "", new Date(x.t).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }))); var gb = gitD(x.g); if (gb) g.appendChild(gb); li.appendChild(g); o.appendChild(li);
        });
      }).catch(function () { m.textContent = "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin."; });
    }
    d.cevapCiz();
    d.appendChild(el("p", "tlY", "📍 " + Y.y + (Y.m ? " · “" + kisalt(Y.m, 90) + "”" : "")));
    var ta = el("textarea"); ta.rows = 4; ta.maxLength = 3000; ta.placeholder = "Ne değişsin?"; ta.setAttribute("aria-label", "Talimat"); ta.value = LSg("hp_tl_taslak");
    ta.oninput = function () { sv.dur(); LSs("hp_tl_taslak", ta.value); not.className = "tlN"; not.textContent = NOT; };
    var yk = el("div", "yk"), sv = sesliYaz(ta, yk, function (y) { not.className = "tlN"; not.textContent = y || NOT; }); yk.insertBefore(ta, yk.firstChild); d.appendChild(yk);
    var NOT = LSg("hp_tl_kur") ? LSg("hp_tl_hata") && liste().length ? "Son gönderme olmadı: " + LSg("hp_tl_hata") : ""
      : "Gönder'e basınca yazı kopyalanır ve Claude açılır. Mesaj kutusuna yapıştırıp gönderin.";
    var dg = el("div", "dg"), not = el("p", "tlN", NOT), ol = el("ol"), alt = el("div");
    not.setAttribute("role", "status");
    dg.appendChild(dugmeYap("", "Listeye ekle", function () {
      sv.dur();
      if (!ta.value.trim()) { ta.focus(); return; }
      if (!ekle()) return;
      d.close(); haber("✓ Listeye eklendi", 3000);
    }));
    dg.appendChild(dugmeYap("ana", "Gönder", function () {
      sv.dur();
      if (ta.value.trim() && !ekle()) return;
      var L = liste(); if (!L.length) { ta.focus(); return; }
      if (LSg("hp_tl_kur")) { d.close(); dogrudan(); return; }
      var t = yazi(L); LSs("hp_tl_son", t); LSs("hp_tl_saat", String(Date.now()));
      gonder(t, function () { LSs("hp_tl_liste", ""); ciz(); });
    }));
    d.appendChild(dg); d.appendChild(not); d.appendChild(ol); d.appendChild(alt); d.appendChild(lk);
    var sesB = dugmeYap("link", "", function () { var ac = !!LSg("hp_ses_kapali"); LSs("hp_ses_kapali", ac ? "" : "1"); sesYaz(); if (ac) { sesSon = 0; sesCal(); } });
    function sesYaz() { sesB.textContent = LSg("hp_ses_kapali") ? "Haber sesi ve titreşim kapalı · Aç" : "Haber sesi ve titreşim açık · Kapat"; }
    sesYaz(); d.appendChild(sesB); d.appendChild(kp);
    var acZ = 0;
    function projeAc(is) { clearTimeout(acZ); var a = el("a"); a.href = PROJE + (is && typeof is === "string" ? "?thread=" + is : ""); a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); a.click(); a.remove(); }
    function ekle() {
      var L = liste(); L.push({ t: ta.value.trim(), y: Y.y, m: Y.m, z: Date.now() });
      if (!LSs("hp_tl_liste", JSON.stringify(L))) { not.textContent = "Telefonun hafızası dolu, kaydedilemedi."; return false; }
      ta.value = ""; LSs("hp_tl_taslak", ""); ciz(); return true;
    }
    function gonder(t, bitti) {
      kopyala(t, d).then(function () {
        if (bitti) bitti();
        /* Claude hemen açılırsa bu yazı okunamıyordu: önce kısa süre gösterilir (Chrome dokunuştan sonra 5 saniye içinde açmaya izin verir) */
        not.textContent = ""; not.className = "tlN tam";
        not.appendChild(el("strong", "", "✓ Yazınız kopyalandı"));
        not.appendChild(el("span", "", "Şimdi Claude açılıyor. Mesaj kutusuna basılı tutun, “Yapıştır” deyin ve gönderin."));
        not.appendChild(dugmeYap("link", "Açılmadıysa buraya dokunun", projeAc));
        not.scrollIntoView({ block: "nearest" });
        clearTimeout(acZ); acZ = setTimeout(function () { if (d.isConnected) projeAc(); }, 2500);
      }, function () { not.className = "tlN"; not.textContent = "Kopyalanamadı. Talimatlarınız listede duruyor, tekrar deneyin."; });
    }
    function ciz() {
      var L = liste(), son = LSg("hp_tl_son"); ol.textContent = ""; alt.textContent = "";
      if (L.length) ol.appendChild(el("li", "", "Gönderilmeyi bekleyen: " + L.length));
      L.forEach(function (s, i) {
        var li = el("li"), k = el("div", "", s.t), sil = dugmeYap("x", "✕", function () { var M = liste(); M.splice(i, 1); LSs("hp_tl_liste", M.length ? JSON.stringify(M) : ""); ciz(); });
        k.appendChild(el("small", "", s.y)); sil.setAttribute("aria-label", "Listeden çıkar"); li.appendChild(k); li.appendChild(sil); ol.appendChild(li);
      });
      if (son && !L.length && !LSg("hp_tl_kur")) alt.appendChild(dugmeYap("link", "Son gönderileni yeniden kopyala ve aç", function () { gonder(son); }));
      if (LSg("hp_tl_kur")) { if (L.length && LSg("hp_tl_hata")) alt.appendChild(dugmeYap("link", "Kopyalayıp Claude'u açarak gönder", function () { var t = yazi(liste()); LSs("hp_tl_son", t); gonder(t, function () { LSs("hp_tl_liste", ""); LSs("hp_tl_hata", ""); ciz(); }); })); }
      else alt.appendChild(dugmeYap("link", "Claude açılmadan göndermeyi kur", kur));
      if (LSg("hp_tl_hata").indexOf("Anahtar") === 0 && LSg("hp_tl_kur")) alt.appendChild(dugmeYap("link", "Anahtarı yeniden gir", kur));
      if (LSg("hp_tl_kur") && LSg("hp_tl_gh") === "0") alt.appendChild(dugmeYap("link", "“Uygulamada aç” düğmesini kur", function () { ghKur(alt, function () { ciz(); not.className = "tlN"; not.textContent = "✓ Kuruldu. Değişiklikleri artık buradan uygulamada açabilirsiniz."; }); }));
      say();
    }
    /* düz yazılmış soru (işin kimliği yok): yine kendi Evet / Hayır'ı olur, cevap sorunun kendisiyle birlikte Claude'a gider */
    function soruCiz(x, k, g) {
      var n = el("p", "tlN"), B = []; n.setAttribute("role", "status");
      function ver(c) {
        B.forEach(function (e) { e.disabled = true; }); n.textContent = "Gönderiliyor…"; onaySuruyor = true;
        sor({ op: "talepClaude", i: "soru" + x.id + (c === "Evet" ? "e" : "h"), m: "Uygulamadan cevap\n\nİş: yazılmamış, aşağıdaki bildirimi bırakan iş\nBildirim: " + x.y + "\n" + x.a + "\n\nCevap: " + c }).then(function (j) {
          if (!j.gitti) throw j.hata || "Doğrudan gönderme kurulu değil.";
          k.textContent = ""; k.appendChild(el("strong", "", x.y)); k.appendChild(el("p", "", "✓ “" + c + "” cevabınız Claude'a iletildi.")); cevapGor(x.id); LSs("hp_tl_saat", String(Date.now()));
        }).catch(function (h) { B.forEach(function (e) { e.disabled = false; }); n.textContent = typeof h === "string" ? h : "Bağlantı kurulamadı. Tekrar deneyin."; }).then(function () { onaySuruyor = false; });
      }
      B = [dugmeYap("", "Hayır", function () { ver("Hayır"); }), dugmeYap("ana", "Evet", function () { ver("Evet"); })];
      B.forEach(function (e) { g.appendChild(e); }); k.appendChild(g); k.appendChild(n);
      k.appendChild(dugmeYap("link", "Cevap vermeden kapat", function () { cevapGor(x.id); d.cevapCiz(); }));
    }
    /* onay sorusu: cevap ait olduğu işle gider. Yayın sorusunda (o.pr) işi sunucu, yöneticinin kendi GitHub anahtarıyla yayınlar */
    function onayCiz(x, k, g) {
      var o = x.o, n = el("p", "tlN"), B = [], kutu = el("div"); n.setAttribute("role", "status");
      /* sözler sabittir: soruyu hangi iş bırakırsa bıraksın "uygulamada açmak" ile "okuyuculara duyurmak" karışmasın */
      k.appendChild(el("p", "soru", o.pr ? "Bu değişiklik uygulamada açılsın mı?" : o.s));
      if (o.pr) k.appendChild(el("p", "tlY", (o.ad ? "Değişiklik: " + o.ad + ". " : "") + "Okuyuculara duyuru gitmez; gerekirse o ayrıca sorulur."));
      function ver(c) {
        B.forEach(function (e) { e.disabled = true; }); n.textContent = c === "evet" && o.pr ? "Uygulamada açılıyor…" : "Gönderiliyor…"; kutu.textContent = ""; onaySuruyor = true;
        sor({ op: "talepOnay", id: x.id, c: c }).then(function (j) {
          if (j.ok || j.bitti) { k.textContent = ""; k.appendChild(el("strong", "", x.y)); k.appendChild(el("p", "", j.not || j.hata)); CV = CV.filter(function (y) { return y.id !== x.id; }); cevapGor(x.id); LSs("hp_tl_saat", String(Date.now())); return; }
          B.forEach(function (e) { e.disabled = false; }); n.textContent = j.hata || "";
          if (j.kur) { LSs("hp_tl_gh", "0"); ghKur(kutu, function () { ver("evet"); }); }
        }).catch(function () { B.forEach(function (e) { e.disabled = false; }); n.textContent = "Bağlantı kurulamadı. Tekrar deneyin; iki kez açılmaz."; }).then(function () { onaySuruyor = false; });
      }
      B = [dugmeYap("", "Hayır", function () { ver("hayir"); }), dugmeYap("ana", o.pr ? "Uygulamada aç" : "Evet", function () { ver("evet"); })];
      B.forEach(function (e) { g.appendChild(e); }); k.appendChild(g); k.appendChild(n); k.appendChild(kutu);
      k.appendChild(dugmeYap("link", "Claude'da bu işi aç", function () { projeAc(o.is); }));
    }
    /* GitHub anahtarı kutusu: yazılan yalnız sunucuya gider, telefonda saklanmaz */
    function ghKur(kap, bitti) {
      kap.textContent = "";
      var g = el("input"), n = el("p", "tlN"), k = el("div", "dg"), s = dugmeYap("ana", "Kaydet", function () {
        var a = g.value.trim(); if (!a) { g.focus(); return; }
        s.disabled = true; n.textContent = "Deneniyor…";
        sor({ op: "talepGithubKur", a: a }).then(function (j) { if (!j.yayin) throw j.hata; g.value = ""; LSs("hp_tl_gh", "1"); kap.textContent = ""; bitti(); })
          .catch(function (h) { s.disabled = false; n.textContent = typeof h === "string" ? h : "Kaydedilemedi. İnternetinizi kontrol edip yeniden deneyin."; });
      }), ad = el("ol", "adim");
      ["Aşağıdaki “GitHub'da anahtar oluştur”a dokunun.", "“Repository access” (Depo erişimi) altında “Only select repositories”i (Yalnızca seçili depolar), sonra Kuranhatmi1'i seçin. “Tüm depolar” seçili kalmasın.", "En alttaki “Generate token”a (Belirteç oluştur) basıp çıkan yazıyı kopyalayın.", "Buraya yapıştırıp Kaydet deyin."].forEach(function (t, i) { ad.appendChild(el("li", "", i + 1 + ". " + t)); });
      g.type = "password"; g.autocomplete = "off"; g.placeholder = "github_pat_…"; g.setAttribute("aria-label", "GitHub anahtarı"); n.setAttribute("role", "status");
      kap.appendChild(el("p", "tlN", "Değişikliği uygulamada açmak için bir kereye mahsus GitHub anahtarı gerekiyor. Yalnız sunucunuzda gizli durur."));
      kap.appendChild(ad); kap.appendChild(dugmeYap("link", "GitHub'da anahtar oluştur", function () {
        var a = el("a"); a.href = "https://github.com/settings/personal-access-tokens/new?name=Okuma+uygulamasi+yayin&expires_in=365&contents=write&pull_requests=read"; a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); a.click(); a.remove(); }));
      kap.appendChild(g); k.appendChild(dugmeYap("", "Vazgeç", function () { kap.textContent = ""; ciz(); })); k.appendChild(s); kap.appendChild(k); kap.appendChild(n); kap.scrollIntoView({ block: "nearest" });
    }
    /* anahtar kutusu: yazılan yalnız sunucuya gider, telefonda saklanmaz */
    function kur() {
      alt.textContent = "";
      var g = el("input"), n = el("p", "tlN", "Claude'un verdiği anahtarı buraya yapıştırın. Yalnız sunucunuzda gizli durur."), k = el("div", "dg"), s = dugmeYap("ana", "Kaydet", function () {
        var a = g.value.trim(); if (!a) { g.focus(); return; }
        s.disabled = true; n.textContent = "Kaydediliyor…";
        sor({ op: "talepClaudeKur", a: a }).then(function (j) {
          if (!j.kurulu) throw j.hata; g.value = ""; LSs("hp_tl_kur", "1"); LSs("hp_tl_hata", ""); NOT = "✓ Kuruldu. Artık Gönder'e basınca doğrudan Claude'a gider."; not.className = "tlN"; not.textContent = NOT; ciz();
        }).catch(function (h) { s.disabled = false; n.textContent = typeof h === "string" ? h : "Kaydedilemedi. İnternetinizi kontrol edip yeniden deneyin."; });
      });
      g.type = "password"; g.autocomplete = "off"; g.placeholder = "sk-ant-…"; g.setAttribute("aria-label", "Anahtar");
      k.appendChild(dugmeYap("", "Vazgeç", ciz)); k.appendChild(s); alt.appendChild(n); alt.appendChild(g); alt.appendChild(k); g.focus();
    }
    ciz();
    if (!LSg("hp_tl_kur") || LSg("hp_tl_gh") !== "1") kurBak().then(function (v) { if (v && d.isConnected && !alt.querySelector("input")) { NOT = ""; if (!not.classList.contains("tam")) not.textContent = NOT; ciz(); } }).catch(function () {});
    /* alttaki kitap sayfası çevrilmesin, seçim kapanmasın */
    ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "wheel", "keydown"].forEach(function (o) { d.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    d.addEventListener("close", function () { sv.dur(); d.remove(); });
    if (YN.length) { ynSon = 0; ynBak(); }   /* soru sohbette cevaplanmış olabilir: pencere açılınca yeniden bakılır */
    document.body.appendChild(d); d.showModal(); if (yeniVar) d.focus(); else ta.focus();   /* yeni cevap ya da soru varken klavye açılıp onu örtmesin; görülmüş soru yazmaya mani olmaz */
  }

  /* ---- düğme ---- */
  var b = el("button"); b.id = "hpTl"; b.type = "button"; b.setAttribute("aria-label", "Mesajlar"); b.innerHTML = "<i>" + BALON + "</i>";
  var oran = parseFloat(LSg("hp_tl_yer")); if (oran >= 0 && oran <= 88) b.style.bottom = oran + "%";
  function say() {
    var c = CV.length + ynYeni() + MS.n, i = b.firstChild, r = i.querySelector("b"); if (r) r.remove(); if (c) i.appendChild(el("b", "", c > 99 ? "99+" : c));   /* Claude'dan gelen cevap ve soru + okuyucuların okunmamış mesajları; gönderilmeyi bekleyenler pencerede yazar */
    b.classList.toggle("dolu", c > 0 || liste().length > 0); b.classList.toggle("cvp", c > 0); b.setAttribute("aria-label", c ? "Mesajlar, " + c + " yeni" : "Mesajlar"); dispatchEvent(new Event("hp-claude"));
  }
  var bas = null, tasindi = false, uzun = false, uzunZ = null;
  b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  b.addEventListener("pointerdown", function (e) { bas = { y: e.clientY, b: innerHeight - b.getBoundingClientRect().bottom }; tasindi = uzun = false; clearTimeout(uzunZ); uzunZ = setTimeout(function () { if (!bas || tasindi) return; uzun = true; try { if (navigator.vibrate) navigator.vibrate(15); } catch (x) {} claudeAc(); }, 550); b.classList.add("tut"); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener("pointermove", function (e) {
    if (!bas) return; var f = bas.y - e.clientY; if (!tasindi && Math.abs(f) < 8) return;
    tasindi = true; b.style.bottom = (oran = Math.max(0, Math.min(88, (bas.b + f) / innerHeight * 100))) + "%";
  });
  ["pointerup", "pointercancel"].forEach(function (o) { b.addEventListener(o, function () { clearTimeout(uzunZ); if (bas && tasindi) LSs("hp_tl_yer", oran.toFixed(1)); bas = null; b.classList.remove("tut"); }); });
  ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "mouseup"].forEach(function (o) { b.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
  /* window'da yakalanır: Risale'de kelime seçiliyken sayfa her tıklamayı kendi alır (seçimi genişletir ya da kapatır);
     düğmenin ve pencerenin tıklamaları ona ulaşmadan burada işlenir */
  addEventListener("click", function (e) {
    var d = document.getElementById("hpTlP");
    if (d && d.contains(e.target)) {
      e.stopImmediatePropagation();
      var t = e.target.closest("button"), r = d.getBoundingClientRect();
      if (t) t.onclick(e); else if (e.target === d && e.clientY && (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right)) d.close();   /* dışına dokunma */
      return;
    }
    var m = document.getElementById("hpMs");
    if (m && m.contains(e.target)) {
      e.stopImmediatePropagation(); if (e.target === m && e.clientY) { var q = m.getBoundingClientRect(); if (e.clientY < q.top || e.clientY > q.bottom || e.clientX < q.left || e.clientX > q.right) m.close(); return; }
      for (var h = e.target; h && h !== m; h = h.parentNode) if (h.onclick) { h.onclick(e); break; }
      return;
    }
    if (!b.contains(e.target)) return; e.stopImmediatePropagation(); e.preventDefault();
    if (tasindi || uzun) { tasindi = uzun = false; return; } dokun();
  }, true);
  addEventListener("storage", function (e) { if (e.key === "hp_tl_liste") say(); });
  addEventListener("pageshow", say);
  /* talimat gönderildikten sonraki 12 saat dakikada bir, yoksa 5 dakikada bir; uygulamaya dönülünce de bakılır */
  setTimeout(cevapBak, 2500);
  setInterval(function () { if (Date.now() - sonBak >= (Date.now() - (+LSg("hp_tl_saat") || 0) < 432e5 ? 60000 : 300000)) cevapBak(); }, 10000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden && Date.now() - sonBak > 15000) cevapBak(); });
  say(); document.body.appendChild(b);
  /* cevabın telefon bildirimine dokununca (sw.js) pencere açılır, cevap gelince içine yazılır */
  function cevapAc() { var m = document.getElementById("hpMs"); if (m) m.close(); sonBak = 0; cevapBak(); claudeAc(); }
  /* telefon bildirimine dokununca: #cevap Claude, #yazisma=isim okuyucuyla yazışma. Ana ekran açılırken kişinin yerlerine yönlenince adresin sonu
     silinir; index.html başta hp_tl_ac'a yazar, sayfa yerleşince (4 sn) silinir */
  var adr = location.hash;
  if (/\/oku\/(index\.html)?$/.test(location.pathname)) try { adr = /^#(yazisma=|cevap$)/.test(adr) ? adr : sessionStorage.getItem("hp_tl_ac") || ""; setTimeout(function () { sessionStorage.removeItem("hp_tl_ac"); }, 4000); } catch (e) {}
  if (/^#(yazisma=|cevap$)/.test(adr)) {
    var kisi = ""; try { if (location.hash === adr) history.replaceState(history.state, "", location.pathname + location.search); kisi = decodeURIComponent(adr.slice(9)); } catch (e) {}
    if (adr === "#cevap") cevapAc(); else mesajAc(kisi);
  }
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) { var m = e.data && e.data.hpBildirim; if (m === "cevap") cevapAc(); else if (m === "mesaj") mesajAc(e.data.kisi || ""); else if (m === "say") { sonBak = 0; cevapBak(); } });   /* say: telefona bildirim düştü, uygulama açıksa beklemeden bakılır */
  /* sayfa kaydırma tutamağı düğmenin üstüne gelince düğme çekilir, tutamak kullanılır */
  var hz = document.getElementById("hizli"), tk = hz && hz.querySelector(".tut");
  if (tk) new MutationObserver(function () {
    var a = tk.getBoundingClientRect(), r = b.getBoundingClientRect();
    b.classList.toggle("cekil", hz.classList.contains("acik") && a.bottom > r.top && a.top < r.bottom);
  }).observe(hz, { attributes: true, subtree: true, attributeFilter: ["class", "style"] });
})();
