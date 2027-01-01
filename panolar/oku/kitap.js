/* Hatim Panoları – okuma yerleri ana ekranı: kitaplar.
   Hatim dışında okumak isteyenler için ekranın üstünde iki büyük düğme durur (isim yazmadan da açılır):
   solda Kur'an ve Evrad (içinde Kur'an-ı Kerîm, Hizbü'l-Hakaik, Hizbü'l-Kur'an, Tesbihat), sağda Risale-i Nur.
   – Kur'an-ı Kerîm: kaldığınız yer, işaretleriniz, sayfaya git, cüze git, sureye git.
   – Hizbü'l-Hakaik: kaldığınız yer, işaretiniz, 9 bölüm (ikiye bölünen yerler tek parça), tekrarlı okumalar.
   – Hizbü'l-Kur'an: kaldığınız yer, işaretiniz, 30 bölüm.
   – Tesbihat: kaldığınız yer, işaretiniz, Yâsîn Sûresi, beş vakit, diğer dualar.
   Kitap okumaları hatim takibine girmez; kaldığı yer ve işaretler hatim okumalarından ayrı saklanır (?iz=serbest).
   Ayrıca: gün başı / gün sonu saati geçmiş ve o günün yeri "Okudum" ile işaretlenmemişse üstte uyarı kartı. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var J = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return location.href.replace(/(panolar\/).*$/, "$1"); } })();
  var OKU = TABAN + "kuran-oku/";
  /* Okumadan geri dönülünce o kitabın ana menüsü açılır */
  var geri = function (k) { return location.origin + location.pathname + "?kitap=" + (k || "kuran"); };
  /* don: okumadan dönülecek adres (yoksa kitabın menüsü) */
  var link = function (q, don) { return OKU + "?" + q + "&iz=serbest&geri=" + encodeURIComponent(don || geri(/(^|&)hz=/.test(q) ? "hizb" : /(^|&)hk=/.test(q) ? "hizbk" : /(^|&)ts=/.test(q) ? "tesbihat" : "kuran")); };
  var cuzOf = function (p) { return p <= 20 ? 1 : Math.min(30, Math.floor((p - 1) / 20) + 1); };
  var cuzBas = function (c) { return c === 1 ? 1 : 20 * (c - 1) + 1; };
  var zaman = function (t) {
    if (!t) return ""; var d = new Date(t), n = new Date(), g = Math.round((new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5);
    var s = ("0" + d.getHours()).slice(-2) + ":" + ("0" + d.getMinutes()).slice(-2);
    return g === 0 ? "bugün " + s : g === 1 ? "dün " + s : ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2) + " " + s;
  };
  var norm = function (t) {
    return String(t || "").replace(/I/g, "ı").replace(/İ/g, "i").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u")
      .replace(/[âàá]/g, "a").replace(/[îí]/g, "i").replace(/û/g, "u").replace(/['’`ʿʾ\-.]/g, "").replace(/\s+/g, " ").trim();
  };

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#kitaplar{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}" +
    "#kitaplar button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:104px;padding:10px 8px;border-radius:16px;border:1.5px solid var(--altin);background:var(--kart);color:var(--ink);font:inherit;cursor:pointer;text-align:left}" +
    "#kitaplar img{flex:none;height:82px;width:auto}#kitaplar [data-k=risale] img{height:72px}@media(max-width:380px){#kitaplar button{gap:6px}#kitaplar [data-k=risale] img{height:64px}}@media(max-width:340px){#kitaplar button img{height:62px}#kitaplar [data-k=risale] img{height:50px}}#kitaplar b{min-width:0;font-size:1.12rem;font-weight:800;line-height:1.15}#kitaplar small{display:none}" +
    "#kitaplar button:active{transform:scale(.98)}" +
    ".kpanel{position:fixed;inset:0;z-index:60;background:var(--bg);display:flex;flex-direction:column;animation:kpGel .2s ease}" +
    "@keyframes kpGel{from{transform:translateX(30px);opacity:0}to{transform:none;opacity:1}}" +
    ".kpBas{display:flex;align-items:center;gap:10px;background:var(--yesil);color:#fff;padding:calc(10px + env(safe-area-inset-top)) 12px 10px}" +
    ".kpBas button{width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(255,255,255,.35);background:rgba(255,255,255,.1);color:#fff;font:700 1.1rem system-ui;cursor:pointer}" +
    ".kpBas b{font-size:1.1rem}.kpIc{flex:1;overflow:auto;padding:14px 14px calc(30px + env(safe-area-inset-bottom));max-width:560px;width:100%;margin:0 auto;box-sizing:border-box}" +
    ".kk{display:flex;align-items:center;gap:12px;width:100%;text-align:left;margin:0 0 10px;padding:14px;border-radius:14px;background:var(--kart);color:var(--ink);border:1px solid var(--cizgi);font:inherit;cursor:pointer;box-sizing:border-box}" +
    ".kk .i{flex:none;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:var(--yesil);color:#fff;font-size:1.15rem;font-weight:800}" +
    ".kk span.m{flex:1;min-width:0}.kk b{display:block;font-size:1.12rem;font-weight:800;color:var(--ink)}.kk small{display:block;color:var(--ink);opacity:.78;font-size:.95rem;font-weight:600;margin-top:2px}.kk .ok{color:#b8860b;font-size:1.6rem;font-weight:800}.kk .i{color:#f3d68a}.kk .i svg.krd{width:20px;height:24px}.kk .i .krd path{stroke:#f3e3b5}" +
    ".kpIc{font-size:17px}.kh{color:var(--ink)!important;opacity:.75;font-size:.95rem!important;font-weight:800}" +
    ".kisr{display:flex;align-items:stretch;gap:6px;margin:0 0 10px}.kisr .kk{margin:0;flex:1}" +
    ".kisr .ikS{flex:none;display:flex;flex-direction:column;gap:4px;width:48px}.kisr .ik{flex:1;display:grid;place-items:center;width:100%;height:auto;min-height:27px;padding:0;border-radius:9px;border:1.5px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);cursor:pointer}" +
    ".kisB small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kisB .ok{transform:rotate(90deg);transition:transform .2s}.kisB[aria-expanded=true] .ok{transform:rotate(-90deg)}.kisB[aria-expanded=true] small{display:none}" +
    ".kisL{margin:0 0 14px;padding-left:12px;border-left:2px solid #d9ad3f}.kisL[hidden]{display:none}.kisr{margin-bottom:7px}.kisr .kk{min-width:0;padding:6px 12px;gap:10px}.kisr .kk .i{width:34px;height:34px}.kisr .kk b,.kisr .kk small{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kisr .kk b{font-size:1.05rem;line-height:1.25}.kisr .kk small{font-size:.88rem;margin-top:0;line-height:1.3}" +
    ".kisr .ikA{flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;width:52px;padding:0;border-radius:9px;border:1.5px solid #d9ad3f;background:transparent;color:var(--ink);font:inherit;font-size:.68rem;font-weight:700;line-height:1.1;cursor:pointer}.kisr .kk.vurgu{margin:0}.kisr .ikA.on{background:var(--dY,#245e4a);color:var(--dB,#fbf0d6)}[data-theme=dark] .kisr .ikA.on{color:#174534}" +
    "#liste .anaIs .ad,.anaKl .ad{min-width:0}#liste .anaIs b,#liste .anaIs .ek{display:block;margin-left:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +   /* kitap adı üstte, "Kaldığınız yer · sure" altında; ikisi de tek satır */
    ".anaKl .kls .ok{transform:rotate(90deg);transition:transform .2s}.anaKl .kls[aria-expanded=true] .ok{transform:rotate(-90deg)}.anaKl .kls[aria-expanded=true] .ek{display:none}.anaKl .kls .ad{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kls+div{margin:0 0 10px;padding-left:12px;border-left:2px solid #d9ad3f}.kls+div[hidden]{display:none}.kls+div .yer.hs{padding:8px 12px;margin-bottom:6px}" +
    ".kisr .ik.sil{color:#a3341f}[data-theme=dark] .kisr .ik.sil{color:#f0a08f}.kduz{display:flex;gap:6px;margin:-4px 0 12px}.kduz input{flex:1;min-width:0;font:inherit;font-size:1.05rem;padding:10px 12px;border-radius:12px;border:2px solid #d9ad3f;background:var(--kart);color:var(--ink)}" +
    ".kduz button{border:2px solid #d9ad3f;border-radius:12px;padding:0 14px;font:inherit;font-weight:800;cursor:pointer;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}.kduz button.v{background:transparent;color:var(--ink);border:1.5px solid var(--cizgi)}" +
    /* "Kaldığınız yer" ve "İşaretleriniz" aynı boyda (işaretler açılıp alt yazı gizlenince de); "Kaldığınız yer"de yazı tek satırdır (kk içinde sığdırılır) */
    ".kk.vurgu,.kk.kisB{border-width:1.5px;padding:7px 14px;margin-bottom:8px;min-height:calc(2.4565rem + 17px)}.kk.vurgu{border-color:var(--altin)}.kk.vurgu .i,.kk.kisB .i{width:34px;height:34px}.kk.vurgu b,.kk.kisB b{font-size:1.05rem;line-height:1.25}.kk.vurgu small,.kk.kisB small{margin-top:0;font-size:.88rem;line-height:1.3;white-space:nowrap;overflow:hidden}.kk.vurgu small{display:flex}.kk.vurgu small u{text-decoration:none;min-width:0;overflow:hidden;text-overflow:ellipsis}.kk.vurgu small i{flex:none;font-style:normal;white-space:pre}.kk.sade{cursor:default}.kh{color:var(--soft);font-size:.85rem;font-weight:700;margin:16px 4px 6px}" +
    ".kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(76px,1fr));gap:10px}.kgrid button{aspect-ratio:1/1;min-height:70px;border-radius:16px;border:2px solid var(--cizgi);background:var(--kart);color:var(--ink);font:inherit;font-weight:900;font-size:1.6rem;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1}" +
    ".kgrid button small{font-size:.72rem;font-weight:700;opacity:.7;margin-top:2px}" +
    ".kgrid button.su{background:#fbf0d6;color:#245e4a;border:3px solid #d9ad3f}[data-theme=dark] .kgrid button.su{background:rgba(217,173,63,.16);color:#f3d68a}" +
    ".kinp{width:100%;box-sizing:border-box;font:inherit;font-size:1.3rem;padding:12px 14px;border-radius:14px;border:2px solid #d9ad3f;background:var(--kart);color:var(--ink)}" +
    ".kbtn{width:100%;margin-top:10px;padding:13px;border:2px solid #d9ad3f;border-radius:14px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-weight:700;cursor:pointer}" +
    ".ksg{margin-bottom:8px;padding:8px 8px 8px 12px;gap:8px}.ksg label{flex:1;min-width:0;cursor:pointer}.ksg b{white-space:nowrap;font-size:1.08rem}.ksg input{flex:none;width:84px;box-sizing:border-box;font:inherit;font-size:1.25rem;font-weight:800;text-align:center;padding:8px 4px;border-radius:12px;border:2px solid #d9ad3f;background:var(--bg);color:var(--ink)}.ksg input::placeholder{color:var(--soft);opacity:.8;font-weight:600;font-size:1.05rem}.ksg button{flex:none;min-height:46px;padding:0 14px;border-radius:12px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-weight:800;cursor:pointer}.ksgH:empty{display:none}.ksgH{margin:0 4px 8px}" +
    ".khata{color:#a3341f;font-size:.88rem;margin:6px 4px 0;min-height:1.2em}" +
    ".kcips{display:flex;flex-wrap:wrap;gap:6px}.kcips button{border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);border-radius:999px;padding:7px 12px;font:inherit;font-size:.9rem;cursor:pointer}" +
    ".ksira{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.ksira button{padding:9px;border-radius:12px;border:1.5px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}" +
    ".ksira button.on{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}" +
    ".ksure{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 12px;border:0;border-bottom:1px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;cursor:pointer}" +
    ".ksure .no{flex:none;width:34px;height:34px;border-radius:50%;border:1.5px solid var(--altin);display:grid;place-items:center;font-size:.85rem;font-weight:800}" +
    ".ksure .ad{flex:1;min-width:0}.ksure .ad b{display:block;font-size:1.08rem;font-weight:800}.ksure .ad small{color:var(--ink);opacity:.75;font-size:.88rem;font-weight:600}.ksure .ar{position:relative;font-family:'NurYazi','Scheherazade New',serif;font-size:1.4rem;direction:rtl;color:var(--ink)}.ksure .ar::after{content:attr(data-t);position:absolute;inset:0;font-family:'NurHareke','Scheherazade New',serif;pointer-events:none}" +
    ".kuyari{display:flex;align-items:center;gap:8px;border-radius:12px;padding:7px 8px 7px 12px;margin:0 0 10px;border:1.5px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:700;font-size:.94rem}" +
    ".kuyari span{flex:1;min-width:0}" +
    ".kuyari .a{flex:none;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f;border-radius:999px;padding:7px 16px;font:inherit;font-weight:800;cursor:pointer}" +
    ".kuyari .x{flex:none;background:none;border:0;font-size:1.05rem;color:inherit;opacity:.6;cursor:pointer;padding:4px 6px}" +
    ".kuyari{flex-wrap:wrap}.kuyari>span{cursor:pointer}.kuyari .kl{flex-basis:100%;display:flex;flex-direction:column;gap:4px;margin:2px 0 1px}" +
    ".kuyari .kl[hidden]{display:none}.kuyari .kl a{display:flex;gap:8px;align-items:baseline;text-decoration:none;color:inherit;font-weight:600;border-top:1px dashed currentColor;padding:6px 2px 1px}" +
    ".kuyari .kl a b{flex:1;min-width:0}.kuyari .kl a small{opacity:.75;font-weight:600}" +
    ".rkgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:0 0 14px}" +
    ".rkkut{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:100px;padding:8px 4px;border-radius:14px;border:1.5px solid var(--altin);background:var(--kart);color:var(--ink);font:inherit;cursor:pointer;text-align:center}" +
    ".rkkut .i{display:flex;justify-content:center;width:100%}.rkkut img{width:92%;max-width:120px;height:auto;aspect-ratio:240/368}.rkkut b{font-size:.92rem;font-weight:800;line-height:1.15}" +
    ".rkgrid .rkkut{gap:5px;padding:4px 3px 9px}.rkgrid .rkkut img{width:100%;max-width:128px;aspect-ratio:378/510}" +   /* Risale kapaklarının gölgesi resmin içindedir */
    ".rkkut{-webkit-tap-highlight-color:transparent}.rkkut:active{transform:scale(.97)}.rkkut.sade{opacity:.5;cursor:default;border-style:dashed}.rkkut small{margin-top:-4px;font-size:.8rem;font-weight:700;opacity:.75}" +
    ".evgrid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.evgrid .rkkut{justify-content:flex-start;gap:8px;min-height:0;padding:14px 8px 12px;border-radius:16px}.evgrid .rkkut img{width:auto;max-width:92%;height:172px;aspect-ratio:auto;filter:drop-shadow(0 3px 5px rgba(0,0,0,.3))}.evgrid .rkkut b{font-size:1.12rem}.evgrid .rkkut small{margin-top:-2px;font-size:.88rem}" +
    ".rkNot{margin:0 4px 14px;font-size:.92rem;font-weight:600;opacity:.8;text-align:center}.rkNot[hidden]{display:none}" +
    ".kpBas:has(.rkYazi) b{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kpBas .rkYazi{margin-left:auto;display:flex;flex:none;padding:3px;border-radius:999px;border:1.5px solid #d9ad3f;background:rgba(0,0,0,.18)}" +
    ".kpBas .rkYazi button{width:auto;white-space:nowrap;height:34px;padding:0 11px;border:0;border-radius:999px;background:none;color:#f3e3b5;font:700 .9rem system-ui}.kpBas .rkYazi button.on{background:#f3d68a;color:#174534;font-weight:800}";
  document.head.appendChild(css);
  var font = document.createElement("style");
  font.textContent = "@font-face{font-family:'NurYazi';src:url('" + OKU + "osman-taha-harfler.ttf') format('truetype');font-display:swap}" +
    "@font-face{font-family:'NurHareke';src:url('" + OKU + "osman-taha-harekeler.ttf') format('truetype');font-display:swap}";   /* harfler + üstte harekeler katmanı */
  document.head.appendChild(font);

  /* ---------- paneller (telefonun geri tuşu paneli kapatır) ---------- */
  var yigin = [];
  function panel(baslik, ic, yeniden) {
    var d = document.createElement("div"); d.className = "kpanel"; d.setAttribute("role", "dialog");
    d.innerHTML = '<div class="kpBas"><button type="button" aria-label="Geri"><svg viewBox="0 0 26 22" width="22" height="19" style="vertical-align:middle" aria-hidden="true"><path d="M1.5 11 11 2v5.5h13.5v7H11V20z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.4" stroke-linejoin="round"/></svg></button><b>' + esc(baslik) + '</b></div><div class="kpIc"></div>';
    if (yeniden) d.style.animation = "none";   /* okumadan dönüşte menü yeniden çizilirken kayarak gelmez (ekran sendelemesin) */
    var k = d.querySelector(".kpIc"); if (typeof ic === "string") k.innerHTML = ic; else if (ic) k.appendChild(ic);
    document.body.appendChild(d); yigin.push(d); if (!yeniden && window.HPAcilis) HPAcilis.buyut(d); document.documentElement.style.overflow = "hidden"; document.documentElement.classList.remove("kDon");
    if (!yeniden) {   /* alttaki ekranın bilgisi (ky: kayıtsız bölüm) korunur: okumadan dönünce ana ekran araya girmez */
      var s = {}, o = history.state; if (o && typeof o === "object") for (var n in o) s[n] = o[n];
      delete s.kor; s.kp = yigin.length; try { history.pushState(s, ""); } catch (e) {}
    }
    d.querySelector(".kpBas button").onclick = function () { history.back(); };
    return k;
  }
  function kapat() { var d = yigin.pop(); if (d && !(!bekleyen && window.HPAcilis && HPAcilis.kucult(d))) d.remove(); if (yigin.length < taban) { taban = yigin.length; aktif = taban ? yigin[taban - 1].ad || "evrad" : ""; } if (!yigin.length) document.documentElement.style.overflow = ""; }
  /* Okumaya geçerken alt paneller (cüz, sure, sayfa, işaretler) kapatılır: okumadan geri gelince kitabın ana menüsü görünür */
  var bekleyen = null;
  addEventListener("popstate", function () {
    var hedef = history.state && history.state.kp ? history.state.kp : 0;
    while (yigin.length > hedef) kapat();
    if (!hedef) { try { sessionStorage.removeItem("hp_kitap_ac"); } catch (e) {} document.documentElement.classList.remove("kDon"); }   /* menü açılmadan yine geri basıldı: menü sonradan açılmasın */
    if (bekleyen) { var u = bekleyen; bekleyen = null; location.href = u; }
  });
  var aktif = "", taban = 0;   /* taban: açık kitabın ana menüsü kaçıncı panel (Kur'an ve Evrad içindekilerde 2, Risale-i Nur'da 1) */
  var MENU = { kuran: function (yd) { kuranMenu(yd); }, hizb: function (yd) { hizbMenu(yd); }, hizbk: function (yd) { hizbkMenu(yd); }, tesbihat: function (yd) { tesbihatMenu(yd); }, risale: function (yd) { risaleMenu(yd); }, ara: function (yd) { araPanel(yd, true); } };
  addEventListener("pageshow", function (e) { if (e.persisted) { try { sessionStorage.removeItem("hp_kitap_ac"); } catch (x) {}
    /* okumadan geri gelince kitabın menüsü yeni kaldığı yerle yeniden çizilir (eski yer görünmesin) */
    if (yigin.length && yigin.length === taban && MENU[aktif] && aktif !== "ara") { var eski = yigin.pop(); MENU[aktif](true); if (eski) eski.remove(); } } });   /* yenisi eskisinin üstüne konup sonra eskisi kaldırılır: arada ana ekran görünmez */
  function git(u) {
    if (window.HPAcilis) HPAcilis.basla(u);   /* alt paneller kapanmadan, dokunulan yerden */
    /* sayfa önbellekten değil yeniden açılırsa da kitabın menüsü açılsın */
    if (aktif) try { sessionStorage.setItem("hp_kitap_ac", aktif); } catch (e) {}
    if (yigin.length > taban) { bekleyen = u; history.go(-(yigin.length - taban)); setTimeout(function () { if (bekleyen) { var x = bekleyen; bekleyen = null; while (yigin.length > taban) kapat(); location.href = x; } }, 600); return; }
    location.href = u;
  }
  function kk(ikon, bas, alt, f, cls) {
    var b = document.createElement("button"); b.type = "button"; b.className = "kk" + (cls ? " " + cls : "");
    b.innerHTML = '<span class="i">' + ikon + '</span><span class="m"><b>' + esc(bas) + "</b>" + (alt ? "<small>" + (alt.pop ? "<u>" + esc(alt[0]) + "</u><i>" + esc(" · " + alt.slice(1).join(" · ")) + "</i>" : esc(alt)) + "</small>" : "") + '</span><span class="ok">›</span>';
    /* tek satıra sığmayan yazı önce biraz küçülür; yine sığmazsa ilk parça kısalır */
    if (alt && alt.pop) requestAnimationFrame(function () {
      var k = b.querySelector("small"), u = k.firstChild, p = parseFloat(getComputedStyle(k).fontSize), en = Math.max(11.5, p * .7);
      while (u.scrollWidth > u.clientWidth && p > en) k.style.fontSize = (p -= .5) + "px";
    });
    if (f) b.onclick = f; return b;
  }
  function baslik(t) { var h = document.createElement("div"); h.className = "kh"; h.textContent = t; return h; }

  /* ---------- "Kaldığınız yer" satırı (beş kitap menüsünde ortak) ----------
     ls: son yerin kaydı, var: dolu sayılması için gereken alan, u: açılacak adres, kitap: yönetici panosundaki görünürlük adı.
     Yanındaki "Ana ekran" düğmesi satırı uygulamanın ana ekranına koyar / kaldırır (rk_ana_yer: { risale: 1, kuran: 1 }; adı rk_ ile başladığı için yedeğe girer). */
  var SONYER = {   /* ana ekrandaki sıra */
    risale: { ls: "rk_serbest_sonyer", var: "kod", kitap: "kitap_risale", u: function (x, g) { return rkLink(x.kod, x.s, g); } },
    kuran: { ls: "ko_iz_serbest_sonyer", var: "c", kitap: "kitap_kuran", u: function (x, g) { return link("c=" + x.c + "&ay=" + x.v, g); } },
    hizb: { ls: "hz_serbest_sonyer", var: "hz", kitap: "kitap_hizb", u: function (x, g) { return link("hz=" + x.hz + (x.tum ? "&tum=1" : ""), g); } },
    hizbk: { ls: "hk_serbest_sonyer", var: "hk", kitap: "kitap_hizbk", u: function (x, g) { return link("hk=" + x.hk + "&hkp=30", g); } },
    tesbihat: { ls: "ts_serbest_sonyer", var: "ts", kitap: "kitap_tesbihat", u: function (x, g) { return link("ts=" + x.ts, g); } }
  };
  var SONSIM = '<svg width="20" height="22" viewBox="0 0 20 22" aria-hidden="true"><path d="M10 21s7-7.2 7-12.5A7 7 0 0 0 3 8.5C3 13.8 10 21 10 21z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2" stroke-linejoin="round"/><circle cx="10" cy="8.5" r="2.6" fill="#245e4a"/></svg>';
  /* tek işareti olan kitaplar: kaydı, dolu sayılması için gereken alan, ana ekran kutusu için rk_ana_yer'deki adı, adresi */
  var TEKIS = {
    hizb: { ls: "hz_serbest_isaret", var: "hz", an: "isHz", u: function (x, g) { return link("hz=" + x.hz + (x.tum ? "&tum=1" : "") + "&ay=" + x.v, g); } },
    hizbk: { ls: "hk_serbest_isaret", var: "hk", an: "isHk", u: function (x, g) { return link("hk=" + x.hk + "&hkp=30&ay=" + x.v, g); } },
    tesbihat: { ls: "ts_serbest_isaret", var: "ts", an: "isTs", u: function (x, g) { return link("ts=" + x.ts + "&ay=" + x.v, g); } }
  };
  function tekIsaret(w, k) {
    var T = TEKIS[k], x = J(T.ls, null); if (!x || !x[T.var]) return;
    var r = document.createElement("div"); r.className = "kisr";
    r.append(kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', x.ad || "İşaretiniz", "Sayfa " + x.p, function () { git(T.u(x)); }), anaDugme(T.an, "İşareti", true)); w.appendChild(r);
  }
  function sonYer(k) { var x = J(SONYER[k].ls, null); return x && x[SONYER[k].var] ? x : null; }
  function sonSayfa(k, x) { return k === "risale" ? HPBolum.sayfa(x.kod, x.s, "s. ") : "s. " + x.p; }
  /* "Ana ekran" düğmesi: k rk_ana_yer'deki ad, ne: ekran okuyucuya söylenen ad */
  function anaVar(k) { return !!J("rk_ana_yer", {})[k]; }
  function anaDugme(k, ne, isaret) {   /* isaret: tek işaretli kitabın işareti (silsor.js: HPIsaretAna) */
    var ev = document.createElement("button"); ev.type = "button";
    var ciz = function () {
      var an = anaVar(k); ev.className = "ikA" + (an ? " on" : ""); ev.innerHTML = HPEvSim + "<span>Ana ekran</span>";
      ev.setAttribute("aria-pressed", an ? "true" : "false"); ev.setAttribute("aria-label", ne + (an ? " ana ekrandan kaldır" : " ana ekrana koy"));
    };
    ev.onclick = function () {
      if (isaret) { HPIsaretAna(k, "T", function () { ciz(); anaIsaretYenile(); }, ev.closest(".kpanel")); return; }
      var A = J("rk_ana_yer", {}); if (A[k]) delete A[k]; else A[k] = 1; LSs("rk_ana_yer", Object.keys(A).length ? JSON.stringify(A) : null); ciz(); anaIsaretYenile(); };
    ciz(); return ev;
  }
  /* tek işaretin "Ana ekran" düğmesi; tur: "R" Risale, "K" Kur'an */
  function isaretDugme(x, tur, yenile) {
    var an = !!x.an, ev = document.createElement("button"); ev.type = "button"; ev.className = "ikA" + (an ? " on" : ""); ev.innerHTML = HPEvSim + "<span>Ana ekran</span>";
    ev.setAttribute("aria-pressed", an ? "true" : "false"); ev.setAttribute("aria-label", an ? "Ana ekrandan kaldır" : "Ana ekrana koy");
    ev.onclick = function () { HPIsaretAna(x, tur, yenile, ev.closest(".kpanel")); }; return ev;
  }
  function sonSatir(k) {
    var x = sonYer(k), r = document.createElement("div"); r.className = "kisr";
    r.append(kk(SONSIM, "Kaldığınız yer", [k === "risale" ? rkKisa(x) : x.ad, sonSayfa(k, x), zaman(x.t)], function () { git(SONYER[k].u(sonYer(k) || x)); }, "vurgu"), anaDugme(k, "Kaldığınız yeri"));
    return r;
  }

  /* ================= Kur'an-ı Kerîm ================= */
  var SURE = null;
  function sureler() { return SURE ? Promise.resolve(SURE) : fetch(OKU + "veri/sure-bilgi.json").then(function (r) { return r.json(); }).then(function (j) { SURE = j; return j; }); }
  function kuranMenu(yd) { if (yd && yd.target) yd = false; aktif = "kuran";
    var w = document.createElement("div");
    var son = J("ko_iz_serbest_sonyer", null);
    if (sonYer("kuran")) w.appendChild(sonSatir("kuran"));
    var isK = document.createElement("div"); w.appendChild(isK);
    var isCiz = function () {
      var L = J("ko_iz_serbest_isaretler", []); isK.innerHTML = ""; anaIsaretYenile();
      if (L.length > 1) isaretAcilir(isK, L, isaretSatir, isCiz);
      else if (L.length === 1) isaretSatir(isK, L[0], isCiz);
      else if (son) isK.appendChild(kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', "İşaretleriniz", "Henüz yok. Okurken bir ayete basılı tutup “İşaret ekle” deyin.", null, "sade"));
    };
    isCiz();
    w.appendChild(baslik("Git"));
    w.appendChild(kk('<svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 1h10l4 4v16H2z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 9h8M5 12.5h8M5 16h6" stroke="#245e4a" stroke-width="1.4"/></svg>', "Sayfaya git", "1–604 arası sayfa numarası", sayfaPanel));
    w.appendChild(kk('<svg width="22" height="20" viewBox="0 0 22 20" aria-hidden="true"><g fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2" stroke-linejoin="round"><rect x="1.5" y="3" width="5" height="16" rx="1"/><rect x="8.5" y="1" width="5" height="18" rx="1"/><rect x="15.5" y="4" width="5" height="15" rx="1"/></g></svg>', "Cüze git", "30 cüz", cuzPanel));
    w.appendChild(kk('<svg width="24" height="20" viewBox="0 0 24 20" aria-hidden="true"><path d="M12 4C9 1.6 5 1.4 1.5 2.4v15c3.5-1 7.5-.8 10.5 1.6 3-2.4 7-2.6 10.5-1.6v-15C19 1.4 15 1.6 12 4z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2" stroke-linejoin="round"/><path d="M12 4v15" stroke="#245e4a" stroke-width="1.3"/></svg>', "Sureye git", "114 sure · adla ya da numarayla arayın", surePanel));
    panel("Kur'an-ı Kerîm", w, yd === true); taban = yigin.length;
  }
  /* Birden çok işaret: tek düğme; dokununca işaretler altında açılır, yeniden dokununca kapanır (Kur'an ve Risale-i Nur ortak) */
  function isaretAcilir(kap, L, satir, yenile) {
    var acik = kap.dataset.acik === "1";   /* ad değişince ya da silinince liste açık kalır */
    var l = document.createElement("div"); l.className = "kisL"; l.hidden = !acik;
    var b = kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', "İşaretleriniz (" + L.length + ")", L.slice().reverse().map(function (x) { return x.ad; }).join(" · "), function () {
      acik = !acik; kap.dataset.acik = acik ? "1" : ""; l.hidden = !acik; b.setAttribute("aria-expanded", acik);
    }, "kisB");
    b.setAttribute("aria-expanded", acik);
    L.slice().reverse().forEach(function (x) { satir(l, x, yenile); });
    kap.append(b, l);
  }
  var KALEM = '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>';
  var COP = KALEM.replace(/<path.*\/>/, '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>');
  /* İşaret satırı: dokununca o yere gider; kalem adını değiştirir, çöp kutusu siler */
  function isaretSatir(kap, x, yenile) {
    var r = document.createElement("div"); r.className = "kisr";
    r.appendChild(kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', x.ad, x.yer + " · Sayfa " + x.p, function () { git(link("c=" + x.c + "&ay=" + x.v)); }));
    var du = document.createElement("button"); du.type = "button"; du.className = "ik"; du.innerHTML = KALEM; du.setAttribute("aria-label", "Adını değiştir");
    var si = document.createElement("button"); si.type = "button"; si.className = "ik sil"; si.innerHTML = COP; si.setAttribute("aria-label", "Sil");
    var ds = document.createElement("div"); ds.className = "ikS"; ds.append(du, si); r.append(isaretDugme(x, "K", yenile), ds); kap.appendChild(r);   /* kalem ve çöp alt alta: satır ince kalır */
    var bul = function (L) { for (var i = 0; i < L.length; i++) if (L[i].c === x.c && L[i].v === x.v && L[i].t === x.t) return i; return -1; };
    var alt = function (html, f) {
      var e = r.nextSibling && r.nextSibling.className === "kduz" ? r.nextSibling : null; if (e) e.remove();
      var d = document.createElement("div"); d.className = "kduz"; d.innerHTML = html; r.parentNode.insertBefore(d, r.nextSibling); f(d);
    };
    du.onclick = function () {
      alt('<input maxlength="30" value="' + esc(x.ad) + '"><button type="button">Kaydet</button><button type="button" class="v">Vazgeç</button>', function (d) {
        var inp = d.querySelector("input"); inp.focus(); inp.select();
        var kaydet = function () { var L = J("ko_iz_serbest_isaretler", []), i = bul(L); if (i >= 0) { L[i].ad = inp.value.trim() || L[i].yer; LSs("ko_iz_serbest_isaretler", JSON.stringify(L)); } yenile(); };
        d.querySelector("button").onclick = kaydet; inp.addEventListener("keydown", function (e) { if (e.key === "Enter") kaydet(); });
        d.querySelector(".v").onclick = function () { d.remove(); };
      });
    };
    si.onclick = function () {   /* ufak onay penceresi: silsor.js */
      HPSilSor(x.ad, function () { var L = J("ko_iz_serbest_isaretler", []), i = bul(L); if (i >= 0) { L.splice(i, 1); LSs("ko_iz_serbest_isaretler", JSON.stringify(L)); } yenile(); }, r.closest(".kpanel"));
    };
  }
  function sayfaPanel() {
    var w = document.createElement("div");
    w.innerHTML = '<input class="kinp" id="kSf" type="number" inputmode="numeric" pattern="[0-9]*" min="1" max="604" placeholder="Sayfa numarası (1–604)" enterkeyhint="go">' +
      '<p class="khata" id="kSfH"></p><button type="button" class="kbtn" id="kSfG">Sayfayı aç</button>';
    var son = J("ko_serbest_sayfalar", []);
    if (son.length) { var h = baslik("Son açılan sayfalar"); w.appendChild(h); var c = document.createElement("div"); c.className = "kcips"; son.forEach(function (p) { var b = document.createElement("button"); b.type = "button"; b.textContent = "Sayfa " + p; b.onclick = function () { ac(p); }; c.appendChild(b); }); w.appendChild(c); }
    var inp = w.querySelector("#kSf"), hata = w.querySelector("#kSfH");
    function ac(p) {
      p = Math.floor(+p); if (!(p >= 1 && p <= 604)) { hata.textContent = "1 ile 604 arasında bir sayfa yazın."; inp.focus(); return; }
      LSs("ko_serbest_sayfalar", JSON.stringify([p].concat(son.filter(function (x) { return x !== p; })).slice(0, 3)));
      git(link("c=" + cuzOf(p) + "&s=" + p));
    }
    w.querySelector("#kSfG").onclick = function () { ac(inp.value); };
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") ac(inp.value); });
    inp.addEventListener("input", function () { hata.textContent = ""; });
    panel("Sayfaya git", w);
    inp.focus();   /* dokunuşun içinde: klavye hemen açılır */
  }
  function cuzPanel() {
    var son = J("ko_iz_serbest_sonyer", null), su = son && son.c, w = document.createElement("div"); w.className = "kgrid";
    for (var c = 1; c <= 30; c++) (function (c) {
      var b = document.createElement("button"); b.type = "button"; b.innerHTML = c + "<small>s. " + cuzBas(c) + "</small>"; if (c === su) b.className = "su";
      b.onclick = function () { git(link("c=" + c + "&s=" + cuzBas(c) + "&hzp=1")); }; w.appendChild(b);
    })(c);
    var k = panel("Cüze git", w);
    var n = document.createElement("p"); n.style.cssText = "color:var(--soft);font-size:.85rem;margin:12px 4px 0"; n.textContent = "Cüz ilk sayfasından açılır; altta kısa süre 4 hizip görünür, dokunduğunuz hizbin sayfasına gidersiniz." + (su ? " Renkli olan, kaldığınız cüz." : "");
    k.appendChild(n);
  }
  var SIK = [36, 48, 67, 78, 56, 18, 55];
  function surePanel() {
    var w = document.createElement("div"), sira = "kuran";
    w.innerHTML = '<input class="kinp" id="kSu" type="search" placeholder="Sure adı ya da numarası (Yâsîn, 36)" autocomplete="off">' +
      '<div class="ksira"><button type="button" data-s="kuran" class="on">Kur\'an sırası</button><button type="button" data-s="harf">Harf sırası</button></div>' +
      '<div id="kSik"></div><div id="kSuL"><p style="color:var(--soft);text-align:center">Yükleniyor…</p></div>';
    var inp = w.querySelector("#kSu"), L = w.querySelector("#kSuL"), sik = w.querySelector("#kSik");
    var satir = function (x) {
      var b = document.createElement("button"); b.type = "button"; b.className = "ksure";
      b.innerHTML = '<span class="no">' + x[0] + '</span><span class="ad"><b>' + esc(x[1]) + "</b><small>" + x[3] + " ayet · Sayfa " + x[4] + " · " + x[5] + '. cüz</small></span><span class="ar" data-t="' + esc(x[2]) + '">' + esc(x[2]) + "</span>";
      b.onclick = function () { git(link("c=" + x[5] + "&ay=" + x[0] * 1000)); }; return b;
    };
    var ciz = function () {
      if (!SURE) return; var t = norm(inp.value), A = SURE.slice();
      if (sira === "harf") A.sort(function (a, b) { return a[1].localeCompare(b[1], "tr"); });
      if (t) A = A.filter(function (x) { return /^\d+$/.test(t) ? String(x[0]).indexOf(t) === 0 : norm(x[1]).indexOf(t) >= 0; });
      sik.innerHTML = ""; L.innerHTML = "";
      if (!t) {
        sik.appendChild(baslik("Sık okunanlar")); var c = document.createElement("div"); c.className = "kcips";
        SIK.forEach(function (n) { var x = SURE[n - 1], b = document.createElement("button"); b.type = "button"; b.textContent = x[1]; b.onclick = function () { git(link("c=" + x[5] + "&ay=" + x[0] * 1000)); }; c.appendChild(b); });
        sik.appendChild(c); sik.appendChild(baslik(sira === "harf" ? "Bütün sureler · harf sırası" : "Bütün sureler · Kur'an sırası"));
      }
      if (!A.length) L.innerHTML = '<p style="color:var(--soft);text-align:center">Bu adla sure bulunamadı.</p>';
      A.forEach(function (x) { L.appendChild(satir(x)); });
    };
    [].forEach.call(w.querySelectorAll(".ksira button"), function (b) { b.onclick = function () { sira = b.dataset.s; [].forEach.call(w.querySelectorAll(".ksira button"), function (y) { y.classList.toggle("on", y === b); }); ciz(); }; });
    inp.addEventListener("input", ciz);
    panel("Sureye git", w);
    sureler().then(ciz, function () { L.innerHTML = '<p style="color:var(--soft);text-align:center">Sure listesi yüklenemedi. İnternetinizi kontrol edin.</p>'; });
  }

  /* ================= Hizbü'l-Hakaik ================= */
  var BOLUM = [[1, "İstiğfar ve Sureler", 3], [2, "Cevşen-ül Kebir", 33], [4, "Evrâd-ı Kudsiye", 87], [6, "Delâil-in Nur", 113], [8, "Sekine ve Dualar", 134],
    [9, "Münâcât-ül Kur'an", 145], [11, "Tahmidiye", 187], [12, "Hülâsat-ül Hülâsa", 209], [14, "Son Dualar", 228]];
  var TEKRAR = [["istigfar", "İstiğfar", 100, 1], ["sekine", "Sekine", 19, 8], ["delail3", "Delâil salavatı", 3, 6], ["tefriciye", "Salât-ı Tefriciye", 4444, 6]];
  var APILER = ["https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"];
  function ortak() {
    var L = APILER.slice(), iyi = LSg("hp_oku_api"); if (iyi && L.indexOf(iyi) > 0) { L.splice(L.indexOf(iyi), 1); L.unshift(iyi); }
    var i = 0, dene = function () { if (i >= L.length) return Promise.reject(0); var u = L[i++];
      return fetch(u, { method: "POST", body: JSON.stringify({ op: "sayac", id: "tefriciye" }), redirect: "follow" }).then(function (r) { return r.json(); }).then(function (j) { if (!j || j.say == null) return dene(); return j; }, dene); };
    return dene();
  }
  function hizbMenu(yd) { if (yd && yd.target) yd = false; aktif = "hizb";
    var w = document.createElement("div");
    var bl = function (hz) { return "hz=" + hz + "&tum=1"; };
    if (sonYer("hizb")) w.appendChild(sonSatir("hizb"));
    tekIsaret(w, "hizb");
    w.appendChild(baslik("Bölümler"));
    BOLUM.forEach(function (b, i) { w.appendChild(kk('<svg width="36" height="36" viewBox="-18 -18 36 36" aria-hidden="true"><g fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2"><rect x="-11" y="-11" width="22" height="22"/><rect x="-11" y="-11" width="22" height="22" transform="rotate(45)"/></g><circle r="9" fill="#d9ad3f"/><text y="6" text-anchor="middle" font-size="16.5" font-weight="900" fill="#1a4434" font-family="system-ui,sans-serif">' + (i + 1) + '</text></svg>', b[1], "Sayfa " + b[2], function () { git(link(bl(b[0]) + "&bas=1")); })); });
    panel("Hizbü'l-Hakaik", w, yd === true); taban = yigin.length;
  }

  /* ================= Hizbü'l-Kur'an ================= */
  /* Hatimdeki 30 bölüm (veri/hizbk.json, tk 30): başladığı sure, ilk ve son sayfa. Okuma ?hk=…&iz=serbest ile açılır; hatim takibine girmez. */
  var HKB = [["Fâtiha", 1, 6], ["Âl-i İmrân", 6, 11], ["Nisâ", 11, 15], ["En'âm", 15, 19], ["A'râf", 20, 24], ["Yûnus", 25, 29], ["Ra'd", 29, 34], ["Nahl", 35, 39], ["İsrâ", 40, 44], ["Tâhâ", 45, 50], ["Hac", 50, 55], ["Nûr", 55, 60], ["Neml", 60, 65], ["Ankebût", 65, 69], ["Lokmân", 70, 75],
    ["Ahzâb", 75, 80], ["Yâsîn", 80, 85], ["Zümer", 85, 90], ["Mü'min", 90, 95], ["Şûrâ", 95, 99], ["Câsiye", 99, 103], ["Fetih", 104, 108], ["Tûr", 108, 113], ["Kamer", 113, 118], ["Hadîd", 118, 122], ["Teğâbün", 123, 127], ["Meâric", 127, 132], ["İnsan", 132, 136], ["Abese", 136, 141], ["A'lâ", 141, 146]];
  function hizbkMenu(yd) { if (yd && yd.target) yd = false; aktif = "hizbk";
    var w = document.createElement("div"), son = J("hk_serbest_sonyer", null), bl = function (n) { return "hk=" + n + "&hkp=30"; };
    /* bir sayfa iki bölüme bölünmüşse sayfanın başının olduğu bölüm açılır */
    /* sayfa numarası doğrudan buraya yazılır: satırın neresine dokunulsa klavye açılır */
    var sg = document.createElement("form"); sg.className = "kk ksg"; sg.noValidate = true;
    sg.innerHTML = '<span class="i"><svg width="18" height="22" viewBox="0 0 18 22" aria-hidden="true"><path d="M2 1h10l4 4v16H2z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2" stroke-linejoin="round"/><path d="M5 9h8M5 12.5h8M5 16h6" stroke="#245e4a" stroke-width="1.4"/></svg></span><label class="m" for="hkSf"><b>Sayfaya git</b></label><input id="hkSf" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="3" placeholder="1–146" autocomplete="off" enterkeyhint="go" aria-label="Sayfa numarası, 1–146"><button type="submit" aria-label="Sayfayı aç">Aç</button>';
    var sgI = sg.querySelector("input"), sgH = document.createElement("p"); sgH.className = "khata ksgH"; sgH.setAttribute("role", "alert");
    sg.onclick = function (e) { if (!e.target.closest("button")) sgI.focus(); };
    sgI.oninput = function () { sgI.value = sgI.value.replace(/\D/g, ""); sgH.textContent = ""; };
    sg.onsubmit = function (e) {
      e.preventDefault(); var p = +sgI.value, i = 0;
      if (!(p >= 1 && p <= 146)) { sgH.textContent = "1 ile 146 arasında bir sayfa yazın."; sgI.focus(); return; }
      while (HKB[i][2] < p) i++;
      sgI.blur(); git(link(bl(i + 1) + "&s=" + p));
    };
    w.append(sg, sgH);
    if (sonYer("hizbk")) w.appendChild(sonSatir("hizbk"));
    tekIsaret(w, "hizbk");
    w.appendChild(baslik("Bölümler"));
    var g = document.createElement("div"); g.className = "kgrid"; g.style.gridTemplateColumns = "repeat(3,1fr)"; w.appendChild(g);
    HKB.forEach(function (b, i) {
      var d = document.createElement("button"); d.type = "button"; d.style.aspectRatio = "auto"; if (son && son.hk === i + 1) d.className = "su";
      d.innerHTML = (i + 1) + '<small style="font-size:.88rem;opacity:.9">' + esc(b[0]) + "</small><small>s. " + b[1] + "</small>"; d.setAttribute("aria-label", (i + 1) + ". bölüm, " + b[0] + ", sayfa " + b[1]);
      d.onclick = function () { git(link(bl(i + 1) + "&bas=1")); }; g.appendChild(d);
    });
    panel("Hizbü'l-Kur'an", w, yd === true); taban = yigin.length;
  }

  /* ================= Tesbihat ================= */
  /* Bölümler evrad/tesbihat/metin.json'daki kimliklerle; okuma ?ts=…&iz=serbest ile açılır */
  var TESB = [["yasin", "Yâsîn Sûresi", "83 âyet"], ["sabah", "Sabah", "Tercümân-ı İsm-i A'zam, Haşir Sûresi'nin sonu"], ["ogle", "Öğle", "İsm-i A'zam, Fetih Sûresi'nin sonu"], ["ikindi", "İkindi", "Tercümân-ı İsm-i A'zam, Nebe' Sûresi"],
    ["aksam", "Akşam", "İsm-i A'zam, Haşir Sûresi'nin sonu"], ["yatsi", "Yatsı", "İsm-i A'zam, Bakara Sûresi'nin sonu"], ["dualar", "Diğer dualar", "Sabahın sünnetiyle farzı arası, son teşehhüd, akşam ile yatsı arası"]];
  function tesbihatMenu(yd) { if (yd && yd.target) yd = false; aktif = "tesbihat";
    var w = document.createElement("div");
    if (sonYer("tesbihat")) w.appendChild(sonSatir("tesbihat"));
    tekIsaret(w, "tesbihat");
    if (w.firstChild) w.appendChild(baslik("Bölümler"));
    TESB.forEach(function (b, i) { w.appendChild(kk('<svg width="36" height="36" viewBox="-18 -18 36 36" aria-hidden="true"><g fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.2"><rect x="-11" y="-11" width="22" height="22"/><rect x="-11" y="-11" width="22" height="22" transform="rotate(45)"/></g><circle r="9" fill="#d9ad3f"/><text y="6" text-anchor="middle" font-size="16.5" font-weight="900" fill="#1a4434" font-family="system-ui,sans-serif">' + (i + 1) + "</text></svg>", b[1], b[2], function () { git(link("ts=" + b[0] + "&bas=1")); })); });
    panel(evT("kitap_tesbihat") || EV_AD.kitap_tesbihat, w, yd === true); taban = yigin.length;
  }

  /* ================= Kur'an ve Evrad (ana ekrandaki soldaki düğme) ================= */
  /* sırası, adları ve görünürlüğü yönetici panosundan değiştirilir (metin.js, "evrad" grubu). ac kitabın menüsünü, sayfa kendi sayfasını açar; ikisi de olmayan kitap soluk durur, açılmaz */
  var EVRAD = { kitap_kuran: { im: "kitap-kuran-capraz.webp", ac: "kuran" }, kitap_hizb: { im: "kitap-hizb-capraz.webp", ac: "hizb" }, kitap_hizbk: { im: "kitap-hizbk-capraz.webp", ac: "hizbk" }, kitap_tesbihat: { im: "kitap-tesbihat-capraz.webp", ac: "tesbihat" } };
  var EV_AD = { kitap_kuran: "Kur'an-ı Kerîm", kitap_hizb: "Hizbü'l-Hakaik", kitap_hizb_alt: "Büyük Cevşen", kitap_hizbk: "Hizbü'l-Kur'an", kitap_tesbihat: "Tesbihat", kitap_tesbihat_alt: "", kitap_evrad: "Kur'an ve Evrad", kitap_risale: "Risale-i Nur" };
  var evT = function (k) { return window.HPMetin ? HPMetin.T(k) : EV_AD[k] || ""; };
  var evSira = function () { return (window.HPMetin ? HPMetin.gorunen("evrad") : Object.keys(EVRAD)).filter(function (k) { return EVRAD[k]; }); };
  function evradMenu(yd) { if (yd && yd.target) yd = false; aktif = "evrad";
    var g = document.createElement("div"); g.className = "evgrid";
    evSira().forEach(function (k) {
      var x = EVRAD[k], b = document.createElement("button"), alt = k === "kitap_hizb" || k === "kitap_tesbihat" ? evT(k + "_alt") : ""; b.type = "button"; b.className = "rkkut" + (x.ac || x.sayfa ? "" : " sade"); b.dataset.k = k;
      b.innerHTML = '<span class="i"><img src="' + TABAN + "ikon/" + x.im + '" alt="" decoding="sync"></span><b>' + esc(evT(k)) + "</b>" + (alt ? "<small>" + esc(alt) + "</small>" : "");
      if (x.ac) b.onclick = function () { MENU[x.ac](); }; else if (x.sayfa) b.onclick = function () { git(TABAN + x.sayfa); }; else b.setAttribute("aria-disabled", "true");
      g.appendChild(b);
    });
    panel(window.HPMetin ? HPMetin.ham("kitap_evrad") || EV_AD.kitap_evrad : EV_AD.kitap_evrad, g, yd === true); taban = yigin.length;
  }

  /* ================= Risale-i Nur Külliyatı ================= */
  /* hazir: true olanların veri/<kod>.json'u var ve okunabilir; harf sırasına göre. kisa: kapak listesinde ve "Kaldığınız yer"de yazılan kısa ad */
  var RISALE = [
    { kod: "asa", ad: "Asâ-yı Mûsâ", kisa: "A.Musa", hazir: true },
    { kod: "barla", ad: "Barla Lâhikası", kisa: "Barla", hazir: true },
    { kod: "emirdag", ad: "Emirdağ Lâhikası", kisa: "Emirdağ", hazir: true },
    { kod: "imankufur", ad: "İman ve Küfür Müvazenesi", kisa: "İman Küfür", hazir: true },
    { kod: "icaz", ad: "İşârâtü'l-İ'câz", kisa: "İ.İcaz", hazir: true },
    { kod: "kastamonu", ad: "Kastamonu Lâhikası", kisa: "Kastamonu", hazir: true },
    { kod: "lemalar", ad: "Lem'alar", hazir: true },
    { kod: "mektubat", ad: "Mektubat", hazir: true },
    { kod: "mesnevi", ad: "Mesnevî-i Nuriye", kisa: "M.Nuriye", hazir: true },
    { kod: "muhakemat", ad: "Muhâkemat", hazir: true },
    { kod: "sikke", ad: "Sikke-i Tasdik-i Gaybî", kisa: "S.T.Gaybi", hazir: true },
    { kod: "sozler", ad: "Sözler", hazir: true },
    { kod: "sualar", ad: "Şualar", hazir: true },
    { kod: "tarihce", ad: "Tarihçe-i Hayat", kisa: "T.Hayat", hazir: true }
  ];
  /* Osmanlıca nüshalar: hazır oldukça eklenir. alt: ne kadarının hazır olduğu */
  var RISALE_OSM = [
    { kod: "ossozler", ad: "Sözler (Osmanlıca)", kisa: "Sözler (Osm.)", liste: "Sözler", hazir: true },
    { kod: "osmektubat", ad: "Mektubat (Osmanlıca)", kisa: "Mektubat (Osm.)", liste: "Mektubat", hazir: true },
    { kod: "oslemalar", ad: "Lem'alar (Osmanlıca)", kisa: "Lem'alar (Osm.)", liste: "Lem'alar", hazir: true },
    { kod: "ossualar", ad: "Şualar (Osmanlıca)", kisa: "Şualar (Osm.)", liste: "Şualar", hazir: true },
    { kod: "osmesnevi", ad: "Mesnevî-i Nuriye (Osmanlıca)", kisa: "Mesnevî (Osm.)", liste: "Mesnevî", hazir: true },
    { kod: "osicaz", ad: "İşârâtü'l-İ'câz (Osmanlıca)", kisa: "İşârât (Osm.)", liste: "İşârât", hazir: true },
    { kod: "osasa", ad: "Asâ-yı Mûsâ (Osmanlıca)", kisa: "Asâ-yı Mûsâ (Osm.)", liste: "Asâ-yı Mûsâ", hazir: true },
    { kod: "ostarihce", ad: "Tarihçe-i Hayat (Osmanlıca)", kisa: "Tarihçe (Osm.)", liste: "Tarihçe", hazir: true },
    { kod: "osbarla", ad: "Barla Lâhikası (Osmanlıca)", kisa: "Barla (Osm.)", liste: "Barla", hazir: true },
    { kod: "oskastamonu", ad: "Kastamonu Lâhikası (Osmanlıca)", kisa: "Kastamonu (Osm.)", liste: "Kastamonu", hazir: true },
    { kod: "osemirdag", ad: "Emirdağ Lâhikası (Osmanlıca)", kisa: "Emirdağ (Osm.)", liste: "Emirdağ", hazir: true },
    { kod: "ossikke", ad: "Sikke-i Tasdik-i Gaybî (Osmanlıca)", kisa: "Sikke (Osm.)", liste: "Sikke", hazir: true },
    { kod: "osimankufur", ad: "İman ve Küfür Müvazenesi (Osmanlıca)", kisa: "İman ve Küfür (Osm.)", liste: "İman ve Küfür", hazir: true },
    { kod: "osmuhakemat", ad: "Muhâkemat (Osmanlıca)", kisa: "Muhâkemat (Osm.)", liste: "Muhâkemat", hazir: true }
  ];
  var rkKisa = function (x) { var b = RISALE.concat(RISALE_OSM).filter(function (r) { return r.kod === x.kod; })[0]; return b ? b.kisa || b.ad : x.ad; };
  var rkKapak = function (kod) { return TABAN + "risale-oku/kapak/" + kod + ".webp?v=3"; };
  /* işaretin tam yeri: sayfanın başı değil, işaretli kelimenin satırı açılır (risale-oku: hedefIsaret) */
  var rkYer = function (x) { return x.off != null ? "&ix=" + x.ix + "&off=" + x.off + "&len=" + x.len : ""; };
  var rkLink = function (kod, s, don) { return TABAN + "risale-oku/?k=" + kod + (s ? "&s=" + s : "") + "&geri=" + encodeURIComponent(don || geri("risale")); };
  /* Kitap menüsü açılmadan önce kapak resimlerini tarayıcı önbelleğine alır: menü açılınca simgeler hemen görünür, sonradan yüklenmez */
  var rkOnYuklendi = null;   /* resimler elde tutulur: menü açılınca bellekten gelir */
  var rkKapakOnYukle = function () { if (rkOnYuklendi) return; rkOnYuklendi = RISALE.concat(RISALE_OSM).map(function (b) { var im = new Image(); im.src = rkKapak(b.kod); return im; }); };
  function risaleMenu(yd) { if (yd && yd.target) yd = false; aktif = "risale";
    var w = document.createElement("div");
    var son = J("rk_serbest_sonyer", null);
    if (sonYer("risale")) w.appendChild(sonSatir("risale"));
    var isK = document.createElement("div"); w.appendChild(isK);
    var isCiz = function () {
      var L = J("rk_serbest_isaretler", []); isK.innerHTML = ""; anaIsaretYenile();
      if (L.length > 1) isaretAcilir(isK, L, rkIsaretSatir, isCiz);
      else if (L.length === 1) rkIsaretSatir(isK, L[0], isCiz);
      else if (son) isK.appendChild(kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', "İşaretleriniz", "Henüz yok. Okurken bir sayfaya basılı tutup bekleyin.", null, "sade"));
    };
    isCiz(); rkIsaretAdla(isCiz);
    w.appendChild(baslik("Kitaplar"));
    var g = document.createElement("div"), not = document.createElement("p"); g.className = "rkgrid"; not.className = "rkNot"; not.textContent = "Diğer Osmanlıca kitaplar hazır oldukça buraya eklenecek.";
    var ciz = function (osm) { g.innerHTML = ""; not.hidden = !osm; (osm ? RISALE_OSM : RISALE).forEach(function (b) {
      var btn = document.createElement("button"); btn.type = "button"; btn.className = "rkkut" + (b.hazir ? "" : " sade");
      btn.innerHTML = '<span class="i"><img src="' + rkKapak(b.kod) + '" alt="" decoding="sync"></span><b>' + esc(b.liste || b.kisa || b.ad) + "</b>" + (b.alt ? "<small>" + esc(b.alt) + "</small>" : ""); btn.setAttribute("aria-label", b.ad);
      if (b.hazir) btn.onclick = function () { git(rkLink(b.kod)); };
      g.appendChild(btn);
    }); };
    w.appendChild(g); w.appendChild(not);
    /* yeşil şeritte Latince / Osmanlıca: aşağıdaki kitap listesini değiştirir, seçim hatırlanır */
    var sec = document.createElement("div"); sec.className = "rkYazi"; sec.setAttribute("role", "group"); sec.setAttribute("aria-label", "Kitapların yazısı");
    var yaziSec = function (osm) { ciz(osm); [].forEach.call(sec.children, function (d, i) { var v = i === (osm ? 1 : 0); d.className = v ? "on" : ""; d.setAttribute("aria-pressed", v ? "true" : "false"); }); };
    ["Latince", "Osmanlıca"].forEach(function (ad, i) {
      var d = document.createElement("button"); d.type = "button"; d.textContent = ad; sec.appendChild(d);
      d.onclick = function () { LSs("rk_liste_yazi", i ? "osm" : "latin"); yaziSec(i === 1); };
    });
    yaziSec((LSg("rk_liste_yazi") || LSg("rk_yazi")) === "osm");   /* rk_yazi: Risale okuma sayfasının yazı boyu; seçim eskiden yanlışlıkla oraya yazılıyordu */
    panel("Risale-i Nur", w, yd === true).parentNode.querySelector(".kpBas").appendChild(sec); taban = yigin.length;
  }
  /* Önceden konmuş, isim verilmemiş işaretlere bölüm (yoksa kitap) ismi verilir: bolum.js, her işaret için bir kez */
  function rkIsaretAdla(yenile) {
    var K = {}; J("rk_serbest_isaretler", []).forEach(function (x) { if (!x.bl) K[x.kod] = 1; });
    if (!window.HPBolum) return;
    Object.keys(K).forEach(function (kod) {
      fetch(TABAN + "risale-oku/veri/" + encodeURIComponent(kod) + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (kitap) {
        var L = J("rk_serbest_isaretler", []);
        L.forEach(function (x) { if (x.kod === kod && !x.bl) HPBolum.duzelt(kitap, x); });
        LSs("rk_serbest_isaretler", JSON.stringify(L));
        if (!document.querySelector(".kisr + .kduz")) yenile();   /* o sırada ad yazılıyorsa bozulmaz */
      }).catch(function () {});
    });
  }
  /* İşaret satırı: dokununca o kitapta işaretli kelimenin satırı açılır; kalem adını değiştirir, çöp kutusu siler (en çok 5, kitaplar arası ortak) */
  function rkIsaretSatir(kap, x, yenile) {
    var r = document.createElement("div"); r.className = "kisr";
    r.appendChild(kk('<svg class="krd" viewBox="0 0 22 26" width=".78em" height=".92em" style="vertical-align:-.14em" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#8a6410" stroke-width="1.4" stroke-linejoin="round"/></svg>', x.ad, HPBolum.sayfa(x.kod, x.s) + " · " + zaman(x.t), function () { git(rkLink(x.kod, x.s) + rkYer(x)); }));
    var du = document.createElement("button"); du.type = "button"; du.className = "ik"; du.innerHTML = KALEM; du.setAttribute("aria-label", "Adını değiştir");
    var si = document.createElement("button"); si.type = "button"; si.className = "ik sil"; si.innerHTML = COP; si.setAttribute("aria-label", "Sil");
    var ds = document.createElement("div"); ds.className = "ikS"; ds.append(du, si);
    r.append(isaretDugme(x, "R", yenile), ds); kap.appendChild(r);   /* kalem ve çöp alt alta: satır ince kalır */
    var bul = function (L) { for (var i = 0; i < L.length; i++) if (L[i].kod === x.kod && L[i].s === x.s && L[i].t === x.t) return i; return -1; };
    var alt = function (html, f) {
      var e = r.nextSibling && r.nextSibling.className === "kduz" ? r.nextSibling : null; if (e) e.remove();
      var d = document.createElement("div"); d.className = "kduz"; d.innerHTML = html; r.parentNode.insertBefore(d, r.nextSibling); f(d);
    };
    du.onclick = function () {
      alt('<input maxlength="30" value="' + esc(x.ad) + '"><button type="button">Kaydet</button><button type="button" class="v">Vazgeç</button>', function (d) {
        var inp = d.querySelector("input"); inp.focus(); inp.select();
        var kaydet = function () { var L = J("rk_serbest_isaretler", []), i = bul(L); if (i >= 0) { L[i].ad = inp.value.trim() || L[i].bl || L[i].ad; LSs("rk_serbest_isaretler", JSON.stringify(L)); } yenile(); };
        d.querySelector("button").onclick = kaydet; inp.addEventListener("keydown", function (e) { if (e.key === "Enter") kaydet(); });
        d.querySelector(".v").onclick = function () { d.remove(); };
      });
    };
    si.onclick = function () {   /* ufak onay penceresi: silsor.js */
      HPSilSor(x.ad, function () { var L = J("rk_serbest_isaretler", []), i = bul(L); if (i >= 0) { L.splice(i, 1); LSs("rk_serbest_isaretler", JSON.stringify(L)); } yenile(); }, r.closest(".kpanel"));
    };
  }

  /* ================= Ara (ana ekranın en üstündeki çubuk) ================= */
  /* arama ara.js'te; sonuçtan açılan okumadan geri dönülünce yazılan arama yerinde durur */
  function araPanel(yd, donus) { aktif = "ara";   /* donus: okumadan geri gelindi */
    var w = document.createElement("div"), M = window.HPMetin; panel("Ara", w, yd === true); taban = yigin.length; yigin[taban - 1].ad = "ara";
    var inp = HPAra.kur(w, { geri: geri("ara"), git: git, yazili: donus, menu: MENU,
      acik: function (k) { return !M || M.gorunen(k === "kitap_risale" ? "kitaplar" : "evrad").indexOf(k) >= 0 && (k === "kitap_risale" || M.gorunen("kitaplar").indexOf("kitap_evrad") >= 0); } });
    if (!donus) inp.focus();   /* dokunuşun içinde: klavye hemen açılır */
  }

  /* ================= ana ekrana yerleştirme ================= */
  /* Üstte "Kaldığınız yer" satırları (okudukça kendiliğinden ilerler), altında "Ana ekran" düğmesiyle seçilmiş işaretler: ayrı duranlar satır, kutudakiler "İşaretlerim" içinde (kayıtları silsor.js: HPIsaretAna).
     Hatim yerlerinin altında durur; satıra dokununca işaretli yer açılır, geri tuşu ana ekrana döner. İşaret taşınınca, adı değişince ya da silinince satır da değişir. */
  var anaKitap = function (x) { var k = RISALE.concat(RISALE_OSM).filter(function (r) { return r.kod === x.kod; })[0]; return k ? (k.liste ? k.kisa : k.ad) : x.kod; };
  function anaSatir(ad, ek, sag, f, simge) {
    var b = document.createElement("button"); b.type = "button"; b.className = "yer hs"; b.onclick = f;
    b.innerHTML = '<span class="ik ikG">' + simge + '</span><span class="ad"><b>' + esc(ad) + "</b>" + (ek ? '<span class="ek">' + esc(ek) + "</span>" : "") + '</span><span class="sag">' + esc(sag) + '</span><span class="ok">›</span>';
    return b;
  }
  /* yönetici panosundan gizlenen kitabın satırı da çıkmaz */
  function anaGorunur(k) {
    var M = window.HPMetin; if (!M) return true;
    return k === "risale" ? M.gorunen("kitaplar").indexOf("kitap_risale") >= 0 : M.gorunen("kitaplar").indexOf("kitap_evrad") >= 0 && M.gorunen("evrad").indexOf(SONYER[k].kitap) >= 0;
  }
  /* Ana ekrana girecek, "Ana ekran" düğmesiyle seçilmiş işaretler */
  function anaIsaretListe() {
    var O = [], secili = function (k) { return J(k, []).filter(function (x) { return x && x.an; }).reverse(); };
    if (anaGorunur("risale")) {
      var R = secili("rk_serbest_isaretler"), osm = function (x) { return RISALE_OSM.some(function (b) { return b.kod === x.kod; }); };
      R.filter(function (x) { return !osm(x); }).concat(R.filter(osm)).forEach(function (x) {   /* önce Latince, sonra Osmanlıca */
        var ayni = RISALE.concat(RISALE_OSM).some(function (b) { return b.kod === x.kod && (x.ad === b.ad || x.ad === b.kisa); });   /* bölümü olmayan işaretin adı zaten kitabın adıdır */
        O.push({ k: anaKitap(x), ad: ayni ? "" : x.ad, s: HPBolum.sayfa(x.kod, x.s, "s. "), an: x.an, x: x, tur: "R", u: function (g) { return rkLink(x.kod, x.s, g) + rkYer(x); } });
      });
    }
    if (anaGorunur("kuran")) secili("ko_iz_serbest_isaretler").forEach(function (x) {
      O.push({ k: evT("kitap_kuran"), ad: x.ad, s: "s. " + x.p, an: x.an, x: x, tur: "K", u: function (g) { return link("c=" + x.c + "&ay=" + x.v, g); } });
    });
    Object.keys(TEKIS).forEach(function (k) {
      var T = TEKIS[k], x = J(T.ls, null); if (!x || !x[T.var] || !anaVar(T.an) || !anaGorunur(k)) return;
      O.push({ k: evT(SONYER[k].kitap), ad: x.ad || "İşaretiniz", s: "s. " + x.p, an: J("rk_ana_yer", {})[T.an], x: T.an, tur: "T", u: function (g) { return T.u(x, g); } });
    });
    return O;
  }
  /* ana ekranın kartları (dizi). Sırası ve kaldırılması sira.js'te: data-y kartın adı (taşınan işarette no eskisi kalır), hpKaldir kaldırır, hpNot sorudaki açıklama */
  function anaIsaretler() {
    var L = anaIsaretListe(), Y = Object.keys(SONYER).filter(function (k) { return anaVar(k) && sonYer(k) && anaGorunur(k); }); var d = [], don = location.origin + location.pathname;
    var GERI = "Kitabın menüsündeki “Ana ekran” düğmesiyle geri konur.";
    Y.forEach(function (k) {
      var x = sonYer(k), b = anaSatir(k === "risale" ? anaKitap(x) : evT(SONYER[k].kitap), "Kaldığınız yer" + (k !== "risale" && x.ad ? " · " + x.ad : ""), sonSayfa(k, x), function () { location.href = SONYER[k].u(sonYer(k) || x, don); }, SONSIM);
      b.dataset.son = k; b.classList.add("anaIs"); b.dataset.y = "son:" + k; b.hpNot = "Ana ekrandan kaldırılsın mı? Kaldığınız yer silinmez. " + GERI;
      b.hpKaldir = function () { var A = J("rk_ana_yer", {}); delete A[k]; LSs("rk_ana_yer", Object.keys(A).length ? JSON.stringify(A) : null); anaIsaretYenile(); }; d.push(b);
    });
    var ISIM = '<svg viewBox="0 0 22 26" width="19" height="23" aria-hidden="true"><path d="M4 1h14v24l-7-6-7 6z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.4" stroke-linejoin="round"/></svg>';
    var K = L.filter(function (x) { return x.an !== 2; }), kaldir = function (X) { X.forEach(function (x) { HPIsaretAna(x.x, x.tur); }); anaIsaretYenile(); };
    var satir = function (x) {
      var b = anaSatir(x.k, x.ad, x.s, function () { location.href = x.u(don); }, ISIM); b.classList.add("anaIs"); b.dataset.y = "is:" + (x.tur === "T" ? x.x : x.tur + (x.x.no || x.x.t));
      b.hpNot = "Ana ekrandan kaldırılsın mı? İşaretiniz silinmez. " + GERI; b.hpKaldir = function () { kaldir([x]); }; return b;
    };
    L.forEach(function (x) { if (x.an === 2 || K.length === 1) d.push(satir(x)); });
    if (K.length < 2) return d;
    /* kutu: dokununca altında açılır, açık kaldığı hatırlanır */
    var acik = LSg("rk_ana_klasor") === "1", ic = document.createElement("div"), kap = document.createElement("div"); ic.className = "anaKi"; ic.hidden = !acik;
    var kl = anaSatir("İşaretlerim", K.map(function (x) { return x.ad || x.k; }).join(" · "), K.length, function () {
      acik = !acik; LSs("rk_ana_klasor", acik ? "1" : null); ic.hidden = !acik; kl.setAttribute("aria-expanded", acik);
    }, '<svg viewBox="0 0 26 22" width="24" height="20" aria-hidden="true"><path d="M2 4a2 2 0 0 1 2-2h6l3 3h9a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z" fill="#d9ad3f" stroke="#f3e3b5" stroke-width="1.4" stroke-linejoin="round"/><path d="M10 8.5h6v8l-3-2.5-3 2.5z" fill="#245e4a"/></svg>');
    kl.classList.add("kls"); kl.setAttribute("aria-expanded", acik); kap.className = "anaKl"; kap.dataset.y = "kutu"; kap.append(kl, ic); d.push(kap);
    kap.hpNot = "Kutu ve içindeki " + K.length + " işaret ana ekrandan kaldırılsın mı? İşaretleriniz silinmez. " + GERI; kap.hpKaldir = function () { kaldir(K); };
    K.forEach(function (x) { ic.appendChild(satir(x)); });
    return d;
  }
  function anaIsaretYerlestir() {
    var ana = document.getElementById("liste"); if (!ana) return;
    if (ana.getAttribute("data-ekran") === "giris" || (window.HPMetin && HPMetin.KISITLI)) { anaIsaretSil(); return; }
    if (ana.querySelector(".anaIs,.anaKl")) return;
    /* hatim yerlerinin altına; sonradan eklenen hatim yerini (şahsî hatim, Hizbü'l-Kur'an) sira.js işaretlerin üstüne alır */
    var h = ana.querySelector("#anaBlok") || ana.querySelector(".hatimAlt") || ana.querySelector(".secim") || ana.querySelector(".son");
    if (h && h.parentNode !== ana) h = null;
    anaIsaretler().forEach(function (x) { ana.insertBefore(x, h); });
  }
  function anaIsaretSil() { [].forEach.call(document.querySelectorAll("#liste>.anaIs,#liste>.anaKl"), function (x) { x.remove(); }); }
  function anaIsaretYenile() { anaIsaretSil(); yerlestir(); }
  addEventListener("pageshow", function (e) { if (e.persisted) anaIsaretYenile(); });   /* okurken taşınmış ya da silinmiş olabilir */
  function kartlar() {
    var d = document.createElement("div"); d.id = "kitaplar";
    /* adları, sırası ve görünürlüğü yönetici panosundan (Okuma Uygulaması) değiştirilir */
    var kart = function (k, ac, im) { return '<button type="button" data-k="' + ac + '"><img src="' + TABAN + "ikon/" + im + '" alt="" decoding="sync"><b>' + esc(evT(k)).replace(/-/g, "\u2011") + "</b></button>"; };   /* "Risale-i" satır sonunda bölünmesin */
    var KART = { kitap_evrad: evSira().length ? kart("kitap_evrad", "evrad", "kitap-evrad.webp") : "", kitap_risale: kart("kitap_risale", "risale", "kitap-risale-ana.webp?v=2") };
    var sira = (window.HPMetin ? HPMetin.gorunen("kitaplar") : ["kitap_evrad", "kitap_risale"]).filter(function (k) { return KART[k]; });
    rkKapakOnYukle(); evSira().forEach(function (k) { new Image().src = TABAN + "ikon/" + EVRAD[k].im; });
    d.innerHTML = sira.map(function (k) { return KART[k]; }).join("");
    d.style.gridTemplateColumns = "repeat(" + Math.max(1, sira.length) + ",minmax(0,1fr))";
    var a = d.querySelector('[data-k="evrad"]'), c = d.querySelector('[data-k="risale"]');
    if (a) a.onclick = function () { evradMenu(); };
    if (c) c.onclick = function () { risaleMenu(); };
    return d;
  }
  /* Sayfa içi uyarı: okuma hatırlatmasının saati geçmiş, o günün yeri işaretlenmemiş */
  function uyari() {
    if (!window.HPBild) return null;
    var d = HPBild.durum(), KL = []; try { KL = window.HPKalan ? HPKalan() : []; } catch (e) {}   /* KL: önceki günlerden okunmamış yerler */
    if (!(d.okunmadi || d.bilgi.length || KL.length)) return null;
    var bil = !d.okunmadi;   /* yalnız haftalık/aylık yer kaldıysa uyarı değil, kalan gün ve sayfa yazılır */
    /* bugünün saati geçmiş son okuma hatırlatması (⚙ Ayarlar → Bildirimler); akşam 18'den sonrakiler "gün sonu" */
    var s = (d.plan || []).filter(function (x) { return x.tur === "o" && x.g === d.g && x.t <= Date.now(); }).pop(); if (!s) return null;
    var tur = !bil && new Date(s.t).getHours() >= 18 ? "son" : "bas";
    var kp = J("hp_uyari_kapat", {}); if (kp[tur] === d.g) return null;
    var w = document.createElement("div"); w.className = "kuyari"; w.id = "kUyari";
    /* şerit: 🔔 Bugün N okunacak yeriniz var ▾ ✕; önceki günlerden kalan varsa altında N okunmamış yeriniz var (yazıya dokununca yerler sıralanır, ✕ = sonra) */
    var Z = [];
    if (d.okunmadi) Z.push((d.son.length && d.son.length === d.okunmadi ? "Bugün son gün, " : "Bugün ") + d.okunmadi + " okunacak yeriniz var");
    else if (d.bilgi.length) Z.push(esc(d.bilgi[0]) + (d.bilgi.length > 1 ? " (+" + (d.bilgi.length - 1) + ")" : ""));
    if (KL.length) Z.push("Geçmişten " + KL.length + " okunmamış yeriniz var");
    w.innerHTML = (bil && !KL.length ? "📖" : tur === "son" ? "🌙" : "🔔") + "<span>" + Z.join("<br>") + " ▾</span>" +
      '<button type="button" class="x" aria-label="Sonra" title="Sonra">✕</button>';
    var sonra = function () { kp[tur] = d.g; LSs("hp_uyari_kapat", JSON.stringify(kp)); w.remove(); };
    w.querySelector(".x").onclick = sonra;
    /* sayıya giren her yer listede de olsun: hatim yerleri, Şahsî Kur'an Hatmi (#shKart), Hizbü'l-Kur'an (.hkKart) */
    var okunmayan = function () {
      var sh = window.HPSahsi && HPSahsi.bildirimY && HPSahsi.bildirimY();
      return [].filter.call(document.querySelectorAll("#liste a.yer.hs, #shKart, #liste .hkKart"), function (a) {
        var i = a.tagName === "A" ? +a.getAttribute("data-i") : -1; if (a.querySelector(".dr.tm")) return false;
        if (a.id === "shKart") { var A = sh && HPBild.ayir([sh], d.g); return !!(A && (A.okunmadi || (bil && A.bilgi.length))); } if (i < 0) return !a.hasAttribute("data-ara");
        return bil || !!(d.Y[i] && HPBild.ayir([d.Y[i]], d.g).okunmadi);
      });
    };
    /* bildirim yazısına dokununca okunmayan yerler altında açılır / kapanır; birine dokununca o yer açılır */
    var kl = document.createElement("div"); kl.className = "kl"; kl.hidden = true; w.appendChild(kl);
    w.querySelector("span").onclick = function () {
      var L = kl.hidden && (d.okunmadi || d.bilgi.length) ? okunmayan() : [];
      if (kl.hidden) kl.innerHTML = L.map(function (a) {
        var b = a.querySelector(".ad b"), y = a.querySelector(".sag");
        return '<a href="' + esc(a.getAttribute("href") || "#") + '"><b>' + esc(b ? b.textContent : "") + '</b><small>' + esc(y ? y.textContent.replace(/[✓🕊]/g, "").trim() : "") + '</small></a>';
      }).join("") + KL.map(function (y) { return '<a href="' + esc(y.u) + '"><b>' + esc(y.h ? y.h + " · " + y.ad : y.ad) + "</b><small>" + esc(y.t) + "</small></a>"; }).join("");
      [].forEach.call(kl.children, function (x, i) { if (L[i] && L[i].tagName !== "A") x.onclick = function (e) { e.preventDefault(); L[i].click(); }; });
      kl.hidden = !kl.hidden;
    };
    return w;
  }
  function yerlestir() {
    var ana = document.getElementById("liste"); if (!ana) return;
    if (ana.querySelector(".bos") && /açılıyor/.test(ana.textContent)) return;   /* yükleniyor */
    /* Giriş ekranında (isim yazma / kişi seçme) Kur'an ve Cevşen kartları gösterilmez; kayıtsız girişte ve okuma yerlerinde gösterilir */
    if (ana.getAttribute("data-ekran") === "giris") { ["kitaplar", "araCubuk"].forEach(function (k) { var eski = document.getElementById(k); if (eski) eski.remove(); }); return; }
    var M = window.HPMetin, kartYok = M && (!M.gorunen("kitaplar").length || (ana.querySelector("a.yer") && !M.goster("kitaplar_liste")));
    if (!document.getElementById("kitaplar") && !kartYok) ana.insertBefore(kartlar(), ana.firstChild);
    anaIsaretYerlestir();
    if (!document.getElementById("kUyari") && ana.querySelector("a.yer,#shKart,.hkKart")) { var u = uyari(); if (u) ana.insertBefore(u, ana.firstChild); }
    if (window.HPAra && !(M && (M.KISITLI || M.DUZENLE))) {   /* arama çubuğu hep en üstte */
      var cb = document.getElementById("araCubuk") || HPAra.cubuk(function () { araPanel(); }); if (ana.firstChild !== cb) ana.insertBefore(cb, ana.firstChild);
      if (!yigin.length) HPAra.bekleyen();
    }
    var ac = null; try { ac = sessionStorage.getItem("hp_kitap_ac"); } catch (e) {}
    if (ac && !yigin.length) { try { sessionStorage.removeItem("hp_kitap_ac"); } catch (e) {} var yd = !!(history.state && history.state.kp); var nv = (performance.getEntriesByType && performance.getEntriesByType("navigation")[0]) || {}; if (!yd && nv.type === "back_forward") { document.documentElement.classList.remove("kDon"); return; }   /* geriyle ana ekrana inilmişse menü açılmaz */ if (ac === "risale") risaleMenu(yd); else if (ac === "ara") araPanel(yd, true); else { var kp = yd ? +history.state.kp : 0; evradMenu(kp > 0); yigin[0].style.animation = "none"; if (MENU[ac]) { MENU[ac](kp > 1); yigin[1].style.animation = "none"; } } }   /* kitabın menüsü, Kur'an ve Evrad sayfasının üstünde açılır */
  }
  var ana = document.getElementById("liste");
  if (ana) { new MutationObserver(function () { setTimeout(yerlestir, 0); }).observe(ana, { childList: true }); setTimeout(yerlestir, 0); setTimeout(yerlestir, 3000); }
  window.HPKitap = { kuran: kuranMenu, hizb: hizbMenu, hizbk: hizbkMenu, tesbihat: tesbihatMenu, evrad: evradMenu, risale: risaleMenu };
})();
