/* Hatim Panoları – okuma uygulaması: YÖNETİCİ BÖLÜMÜ
 * Yalnız yönetici cihazında (panoların şifresi kayıtlı: hp_key) yüklenir; okuyucuların uygulaması ağırlaşmaz.
 *  - Ana ekran üst şerit: tek 🔔 düğmesi (index.html #panoBtn), üstünde görülmemiş bildirim sayısı. Dokununca Bildirimler ile Bugün (hatim ve kişi istatistikleri)
 *    aynı sayfada, üstteki geçiş düğmeleriyle açılır (29.12.2026); basılı tutunca panoların ana ekranı
 *  - Hatim al listesi: hatmin adına dokununca o hatmin sayfası (doluluk, kişiler ve telefonları, son "Okudum",
 *    isme dokununca kişinin kartı, boş yere ya da "Yer ver"e dokununca pano)
 *  - Mübarek gün hatimleri: her birinin yanında aç/kapat düğmesi (kapalılar da listelenir); ana ekran kartında "Kapat"
 */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  if (!LSg("hp_key")) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var API = function () { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; };
  function post(body) {
    return fetch(API(), { method: "POST", body: JSON.stringify(body), redirect: "follow" })
      .then(function (r) { if (!r.ok) throw new Error("ag"); return r.json(); });
  }
  var PANO_URL = { kuran: "../kuran/", kuran30: "../kuran/", kuranhf: "../kuran/", ucaylar: "../ucaylar/", cevsen: "../cevsen/" };

  /* ortak altın çerçeveli simge (bildirim.js) */
  function simge(im) { return window.HPSimge ? HPSimge(im) : im; }

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".yonK{position:fixed;inset:0;z-index:95;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}" +
    ".yonK>.ust{flex:none;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    ".yonK>.ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    ".yonK>.ust b{font-size:1.12rem;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".yonK>.gv,.yonK>.sk>.gv{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}" +
    ".yonK iframe{display:block;width:100%;height:100%;border:0}" +
    ".yonK .ic{max-width:520px;margin:0 auto;padding:14px 14px 60px}" +
    ".yonK .oz{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}" +
    ".yonK .oz span,.yonK .oz button{background:var(--kart);border:1px solid var(--cizgi);border-radius:999px;padding:6px 11px;font-weight:700;font-size:.88rem}" +
    ".yonK .oz button{font-family:inherit;line-height:inherit;color:inherit;cursor:pointer}.yonK .oz button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f;box-shadow:0 0 0 1px #d9ad3f}" +
    ".yonK .oz span i{font-style:normal;color:var(--soft);font-weight:600}" +
    ".yonK .ara{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:10px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);margin:2px 0 10px}" +
    ".yonK h4{margin:14px 4px 6px;font-size:.9rem;color:var(--soft)}" +
    ".yonK .ls{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;overflow:hidden}" +
    ".yonK .ks{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;text-align:left;padding:10px 12px;cursor:pointer}" +
    ".yonK .ks:last-child{border-bottom:0}" +
    ".yonK .hpGitB{display:block;margin:8px 0 2px;min-height:44px;padding:8px 14px;border-radius:12px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-weight:700;font-size:.95rem;cursor:pointer}[data-theme=dark] .yonK .hpGitB{background:rgba(217,173,63,.16);color:#f3d68a}" +
    ".yonK .ks .y{flex:none;width:86px;font-size:.8rem;color:var(--soft);font-weight:600}" +
    ".yonK .ks .n{flex:1;min-width:0;font-weight:700}.yonK .ks .n small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    ".yonK .ks.yb .n{font-weight:500;color:var(--soft);font-style:italic}" +
    ".yonK .ks .o{flex:none;font-size:.8rem;color:var(--soft);font-weight:700}.yonK .ks .o.bg{color:#2e7d32}[data-theme=dark] .yonK .ks .o.bg{color:#8fd694}" +
    ".yonK .dg{display:flex;gap:8px;margin-top:14px}" +
    ".yonK .dg button{flex:1;border-radius:999px;padding:12px;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink)}" +
    ".yonK .dg button.ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
    ".yonK .ust .yen{margin-left:auto;margin-right:6px;flex:none;width:20px;height:20px;box-sizing:border-box;border:2.5px solid rgba(243,227,181,.3);border-top-color:#d9ad3f;border-radius:50%;animation:yonDon .9s linear infinite}@keyframes yonDon{to{transform:rotate(360deg)}}" +
    ".yonK .msj{text-align:center;color:var(--soft);margin:30px 8px}" +
    /* Hatim al listesinde hatim adı (yalnız yönetici) */
    "#yeral .satir .ad.yonA{cursor:pointer}#yeral .satir .ad.yonA:not(.yonM):after{content:'\\00a0›';color:var(--soft);font-weight:600}" +
    /* mübarek gün hatmi aç/kapat düğmesi */
    ".yonSw{flex:none;position:relative;width:44px;height:26px;border-radius:99px;border:0;background:#b9b2a6;cursor:pointer;padding:0}" +
    ".yonSw:after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}" +
    ".yonSw[aria-checked=true]{background:#d9ad3f}.yonSw[aria-checked=true]:after{left:21px}" +
    "#yeral .hatim.yonKapali .ad{opacity:.55}" +
    ".anaBlok .rz.yonKp{border-color:#a3341f;color:#a3341f;background:transparent;margin-left:6px}[data-theme=dark] .anaBlok .rz.yonKp{border-color:#ffb4ab;color:#ffb4ab}" +
    ".yonSoru{position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    ".yonSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom)}" +
    ".yonSoru p{margin:0 0 12px}.yonSoru .d{display:flex;gap:8px;justify-content:flex-end}" +
    ".yonSoru .d button{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink)}.yonSoru .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}";
  css.textContent += "#panoBtn{position:relative}#panoBtn i{position:absolute;top:-6px;right:-6px;min-width:19px;height:19px;box-sizing:border-box;padding:0 5px;border-radius:99px;background:#d32f2f;color:#fff;font:800 .72rem/19px system-ui,sans-serif;text-align:center}#panoBtn i[hidden]{display:none}" +
    /* Bildirimler | Bugün: Risale'deki Latince | Osmanlıca düğmelerinin görünüşü (kitap.js: .rkYazi) */
    ".yonK>.sk{flex:1;min-height:0;display:flex;flex-direction:column}.yonK>.sk[hidden]{display:none}" +
    ".yonK .skD{flex:1;min-width:0;max-width:400px;display:flex;padding:3px;border-radius:999px;border:1.5px solid #d9ad3f;background:rgba(0,0,0,.18)}" +
    ".yonK>.ust .skD button{position:relative;flex:1 1 0;width:auto;height:38px;padding:0 6px;border:0;border-radius:999px;background:none;color:#f3e3b5;font:700 .98rem/1 system-ui,sans-serif;white-space:nowrap}.yonK>.ust .skD button.on{background:#f3d68a;color:#174534;font-weight:800}" +
    ".yonK .skD i{display:inline-block;min-width:20px;height:20px;box-sizing:border-box;margin:-4px 0 -4px 6px;padding:0 5px;border-radius:99px;background:#d32f2f;color:#fff;font:800 .74rem/20px system-ui,sans-serif;text-align:center}.yonK .skD i[hidden]{display:none}" +
    ".yonK .ust .skD .yen{position:absolute;right:8px;top:50%;width:14px;height:14px;margin:-7px 0 0;border-width:2px}.yonK .skD .on .yen{border-color:rgba(23,69,52,.25);border-top-color:#174534}" +
    ".yonK .bl .nk{flex:none;width:8px;height:8px;border-radius:50%}.yonK .bl.yeni .nk{background:#d9ad3f}.yonK .bl .sm{flex:none}" +
    ".yonK .blU{flex:none;padding:10px 14px 4px;border-bottom:1px solid var(--cizgi)}.yonK .blU .k{max-width:492px;margin:0 auto}.yonK .blU .ara{margin:0 0 8px}" +
    ".yonK .blU .c{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.yonK .blU .c button,.yonK .blU .c input{box-sizing:border-box;height:36px;padding:0 11px;border-radius:99px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);font:600 .86rem/1 system-ui,sans-serif;cursor:pointer}.yonK .blU .c button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}" +
    "@media(max-width:389px),(max-height:560px){.yonK .blU .c{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.yonK .blU .c>*{flex:none}}" +   /* dar ya da alçak ekranda düğmeler tek satırda yana kayar, listeye yer kalsın */
    ".yonK .nt{margin-top:14px;white-space:normal}.yonK .nt b,.yonK .nt small{display:block}.yonK .nt textarea{display:block;box-sizing:border-box;width:100%;margin:8px 0 4px;padding:10px 12px;border:1px solid var(--altin);border-radius:12px;background:var(--bg);color:var(--ink);font:inherit;font-size:1rem;resize:vertical}" +
    ".yonK .blA{padding:10px 14px;border-bottom:1px solid var(--cizgi);background:var(--bg);white-space:pre-wrap;font-size:.88rem;overflow-wrap:anywhere}" +
    ".yonK .blC{margin-bottom:10px;padding:8px 12px;border:1px solid #d9ad3f;border-radius:10px;background:var(--kart)}.yonK .blC b{display:block}" +
    ".yonK .isA{display:flex;flex-wrap:wrap;gap:6px;padding:10px 12px;border-bottom:1px solid var(--cizgi);background:var(--bg)}.yonK .isA[hidden]{display:none}.yonK .isA button{border:1px solid var(--cizgi);border-radius:99px;background:var(--kart);color:var(--ink);font:600 .86rem/1.2 system-ui,sans-serif;padding:8px 11px;cursor:pointer}.yonK .isA button small{color:var(--soft)}" +
    ".yonK .ks .sy{flex:none;font-weight:800;font-size:1.05rem}.yonK .ks[disabled]{cursor:default}.yonK .ks .cb{display:block;height:5px;margin-top:6px;border-radius:9px;background:var(--cizgi);overflow:hidden}.yonK .ks .cb i{display:block;height:100%;background:#d9ad3f}" +
    /* açılan bölüm ve kişi ayrıntısı: altın çerçeveli kart */
    ".yonK .ks.acik{position:relative;border:2px solid #d9ad3f;border-bottom:0;border-radius:14px 14px 0 0}.yonK .isA:not([hidden]){border:2px solid #d9ad3f;border-top:0;border-radius:0 0 14px 14px}.yonK .isA button[aria-expanded=true]{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
    ".yonK .htL{margin-top:14px}.yonK .htA{border:2px solid #d9ad3f;border-top:0;border-radius:0 0 14px 14px;background:var(--bg)}.yonK .htA[hidden]{display:none}" +
    ".yonK .isA button[data-k],.yonK .ks[data-g]{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}" +
    ".yonK .kD{box-sizing:border-box;flex:0 0 100%;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--kart);padding:4px 12px 8px}.yonK .ls>.kD{margin:8px 12px;width:auto}.yonK .kD .ad,.yonK .isA .kD .ad{display:flex;width:100%;border:0;border-radius:0;background:transparent;color:var(--ink);font:800 1rem/1.3 system-ui,sans-serif;text-align:left;padding:8px 0;cursor:pointer}.yonK .kD .ad span{flex:1;min-width:0;overflow-wrap:anywhere}.yonK .kD .bs{display:flex;align-items:center;gap:12px;padding:6px 0}.yonK .kD .bs .ad{flex:1;min-width:0;width:auto}.yonK .kD .pb,.yonK .isA .kD .pb{flex:none;border:2px solid #d9ad3f;border-radius:99px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:700 .86rem/1.2 system-ui,sans-serif;padding:10px 13px;cursor:pointer}" +
    ".yonK .kD p{display:flex;gap:10px;margin:0;padding:5px 0;border-top:1px solid var(--cizgi);font-size:.92rem;line-height:1.35}.yonK .kD p b{flex:none;min-width:44px;font-weight:700}.yonK .kD p span{flex:1;min-width:0;overflow-wrap:anywhere}.yonK .kD p small{flex:none;color:var(--soft);font-weight:700}";
  css.textContent += ".yonK .kD h4{margin:12px 0 4px}.yonK .kD p b{min-width:0}.yonK .gH{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.yonK .gH button{border:1px solid var(--cizgi);border-radius:99px;background:var(--kart);color:var(--ink);font:600 .86rem/1.2 system-ui,sans-serif;padding:9px 13px;cursor:pointer}.yonSoru .gH{display:flex;gap:6px;margin-bottom:8px}.yonK .gH a,.yonSoru .gH button{border:1px solid var(--cizgi);border-radius:99px;background:var(--kart);color:var(--ink);font:600 .86rem/1.2 system-ui,sans-serif;padding:9px 13px;cursor:pointer;text-decoration:none}.yonK .gA{margin:2px 0 10px}.yonK .blA .gA{margin:14px 0 0}.yonK .gA a,.yonK .gA button{flex:1;text-align:center;padding:11px 13px}.yonK .gA button[disabled]{opacity:.55;cursor:default}.yonSoru .gM{width:100%;box-sizing:border-box;font:inherit;padding:10px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);margin:0 0 12px;resize:vertical}.yonSoru p small{color:var(--soft)}.yonSoru .d a{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;border:1px solid var(--yesil);color:var(--ink);text-decoration:none}.yonSoru .gH button[aria-pressed=true],.yonK .gH button[aria-pressed=true]{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}";
  css.textContent += ".yonK .kD .gnU{display:flex;gap:10px;color:var(--ink)}.yonK .gnU span,.yonK .gnB .n{flex:1;min-width:0}.yonK .gnU em,.yonK .gnB em{flex:none;font-style:normal;font-weight:700}.yonK .gnB{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:6px 0 0;padding:10px 12px;border:1px solid var(--cizgi);border-radius:12px;background:var(--bg);color:var(--ink);font:700 .95rem/1.3 system-ui,sans-serif;text-align:left;cursor:pointer}.yonK .gnB small{display:block;margin-top:2px;font-weight:400;font-size:.86rem;color:var(--soft);overflow-wrap:anywhere}.yonK .gnB .o{flex:none;width:10px;text-align:center;transition:transform .15s}.yonK .gnB[aria-expanded=true]{border-color:#d9ad3f;border-radius:12px 12px 0 0}.yonK .gnB[aria-expanded=true] .o{transform:rotate(90deg)}.yonK .gnB[disabled]{cursor:default;opacity:.7}.yonK .gnD{border:1px solid #d9ad3f;border-top:0;border-radius:0 0 12px 12px;padding:2px 12px 4px}.yonK .gnD[hidden]{display:none}.yonK .gnD p:first-child{border-top:0}";
  css.textContent += ".yonK .tsN{margin:6px 4px 0;font-size:.84rem;color:var(--soft)}.yonK .tsN:empty{display:none}.yonK .tsN a{color:inherit}.yonK .tsK{flex:none;width:24px;height:24px;box-sizing:border-box;border:2px solid #d9ad3f;border-radius:7px;font:800 .95rem/20px system-ui,sans-serif;text-align:center}.yonK .ks[disabled] .tsK{opacity:.35}.yonK .dg button[disabled]{opacity:.5;cursor:default}.yonK textarea.gM{width:100%;box-sizing:border-box;resize:vertical}";
  css.textContent += ".yonK .tsU{margin:0 0 8px}.yonSoru .gH{flex-wrap:wrap}.yonSoru .mkD{display:grid;grid-template-columns:1fr 1fr}.yonSoru .mkD>*{text-align:center}.yonSoru>div{max-height:100%;overflow:auto;box-sizing:border-box}.tsU button{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.tsA .gH{margin:8px 0 0}.yonSoru .tsA{margin:-4px 0 14px}.yonSoru .tsA input.ara{font:inherit;font-size:1rem;padding:10px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink)}.tsA button[disabled]{opacity:.5;cursor:default}.tsA small{display:block;margin:6px 4px 0;font-size:.84rem;color:var(--soft)}.tsA small:empty{display:none}.tsA input.ara{width:100%;box-sizing:border-box;margin:8px 0 0}";
  document.head.appendChild(css);

  /* ---------- katmanlar (telefonun geri tuşu en üsttekini kapatır) ---------- */
  var yigin = [];
  function katman(baslik) {
    var d = document.createElement("div"); d.className = "yonK"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b></b></div><div class="gv"></div>';
    d.querySelector(".ust b").textContent = baslik;
    d.querySelector(".ust button").onclick = kapat;
    yigin.push(d);
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    delete s.kor; s.yon = yigin.length; try { history.pushState(s, ""); } catch (e) {}
    document.documentElement.style.overflow = "hidden";
    return d;
  }
  function ustuKaldir() {
    var d = yigin.pop(); if (d) d.remove();
    if (!yigin.length && !(document.getElementById("yeral") && !document.getElementById("yeral").hidden)) document.documentElement.style.overflow = "";
  }
  function kapat() { if (!yigin.length) return; if (history.state && history.state.yon === yigin.length) history.back(); else ustuKaldir(); }
  /* önce çalışır (yakalama): katman açıksa yalnız o kapanır, Hatim al sayfası ve diğer pencereler yerinde kalır */
  addEventListener("popstate", function (e) {
    if (!yigin.length) return;
    var n = (history.state && history.state.yon) || 0;
    if (n >= yigin.length) return;
    while (yigin.length > n) ustuKaldir();
    e.stopImmediatePropagation();
  }, true);
  /* panonun sayfası uygulamanın içinde açılır (panolar ana ekranı, kişi kartı, pano) */
  function cerceve(url, baslik) {
    var d = katman(baslik), f = document.createElement("iframe");
    f.src = url; f.title = baslik; f.setAttribute("allow", "clipboard-read; clipboard-write; web-share; geolocation; fullscreen");
    d.querySelector(".gv").appendChild(f); document.body.appendChild(d);
  }
  function soru(metin, evet, f) {
    var s = document.createElement("div"); s.className = "yonSoru";
    s.innerHTML = '<div><p>' + esc(metin) + '</p><div class="d"><button type="button" data-h>Vazgeç</button><button type="button" class="ana" data-e>' + esc(evet) + "</button></div></div>";
    s.onclick = function (e) { if (e.target === s || e.target.hasAttribute("data-h")) s.remove(); else if (e.target.hasAttribute("data-e")) { s.remove(); f(); } };
    document.body.appendChild(s);
  }

  /* ---------- ☰ Menü: Panolar düğmesi menüden kaldırıldı (2026-12-21); ana ekrandaki 🔔 basılı tutulunca açılır (index.html #panoBtn) ---------- */
  function menu() {}
  /* ---------- Kişi ayrıntısı: isme dokununca altta açılır, yine dokununca kapanır; kenardaki “Pano bilgileri” düğmesi ya da isme basılı tutmak kimlik kartını açar ---------- */
  function yerleri(V, ad) {   /* kişinin bütün hatimlerdeki yerleri (V: hp_istat biçimi); aracının hesabındaki okuyucu parantez içinden bulunur */
    var a = fold(ad), tam = [], ic = [];
    HTM.forEach(function (x) { (V[x[0]] || []).forEach(function (g) { g.y.forEach(function (k) {
      if (!k.yer) return; var m = /\(([^)]+)\)\s*$/.exec(k.ad), o = { h: x[1], yer: (g.b ? g.b + ", " : "") + k.yer, son: k.son, ad: k.ad, cz: k.cz, yr: k.yr, sy: k.sy };
      if (fold(k.ad) === a) tam.push(o); else if (m && fold(m[1]) === a) ic.push(o);
    }); }); });
    return tam.length ? tam : ic;
  }
  function yerSatir(Y) {
    return Y.map(function (y) { return "<p><span><b>" + esc(y.h) + "</b> · " + esc(y.yer) + '</span><small title="Son Okudum">' + (!y.son ? "–" : "✓ " + (gunu(y.son) === gunu(Date.now()) ? "bugün" : tarih(y.son))) + "</small></p>"; }).join("");
  }
  /* b: dokunulan düğme; kutu: içinde aynı anda tek ayrıntı açık kalan alan */
  function detayAc(kutu, b, ad, h) {
    var e = kutu.querySelector(".kD"), kapali = b.getAttribute("aria-expanded") === "true";
    if (e) e.remove(); kutu.querySelectorAll("[data-k][aria-expanded],[data-g][aria-expanded]").forEach(function (x) { x.removeAttribute("aria-expanded"); });
    if (kapali) return false;
    b.setAttribute("aria-expanded", "true");
    var son = b, ust = b.offsetTop, n; while ((n = son.nextElementSibling) && n.offsetTop === ust) son = n;   /* aynı sıradaki isimler bölünmesin */
    e = document.createElement("div"); e.className = "kD";
    e.innerHTML = '<div class="bs"><button type="button" class="ad" aria-label="' + esc(ad) + ', bilgileri kapat"><span>' + esc(ad) + '</span></button><button type="button" class="pb" data-kart="' + esc(ad) + '">Pano bilgileri ›</button></div>' + (h || "<p><span>Kayıt yok</span></p>");
    /* isim satırı da kapatır: kapatırken az aşağıya dokununca panoya geçilmesin */
    e.querySelector(".ad").onclick = function (x) { x.stopPropagation(); b.click(); };
    son.insertAdjacentElement("afterend", e);
    e.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return true;
  }
  /* basılı tutma: sec(öğe) isim döndürürse kart açılır, ardından gelen dokunma sayılmaz */
  function basiliTut(kutu, sec) {
    var z = 0, x0 = 0, y0 = 0, oldu = 0, birak = function () { clearTimeout(z); z = 0; };
    kutu.addEventListener("pointerdown", function (e) {
      birak(); oldu = 0; var ad = sec(e.target); if (!ad || e.button) return; x0 = e.clientX; y0 = e.clientY;
      z = setTimeout(function () { z = 0; oldu = 1; try { navigator.vibrate && navigator.vibrate(15); } catch (x) {} kisiKarti(ad); }, 550);
    });
    kutu.addEventListener("pointermove", function (e) { if (z && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) birak(); });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { kutu.addEventListener(t, birak); });
    kutu.addEventListener("contextmenu", function (e) { if (sec(e.target)) e.preventDefault(); });
    kutu.addEventListener("click", function (e) { if (oldu) { oldu = 0; e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  }
  function kisiKarti(ad) { cerceve("../ortak/#kisi=" + encodeURIComponent(ad), ad); }

  /* ---------- Hatim sayfası ---------- */
  var tarih = function (t) { var d = new Date(t); return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2); };
  var gunu = function (t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  function hatimSayfa(p, baslik) {
    var d = katman(baslik), gv = d.querySelector(".gv");
    gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>';
    document.body.appendChild(d);
    var ic = gv.firstChild;
    post({ op: "hatimBilgi", pano: p, k: LSg("hp_key") }).then(function (j) {
      if (!j || j.error) { ic.innerHTML = '<p class="msj">' + esc(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Bilgi alınamadı.") + "</p>"; return; }
      ciz(ic, p, j);
    }, function () { ic.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }
  function ciz(ic, p, j) {
    var G = j.gruplar || [], bugun = j.bugun || gunu(Date.now()), kisi = 0, okudu = 0, gunluk = sure(p)[1] === "bugün", h = '<div class="oz">';
    /* günlük yerlerde işaretin ait olduğu güne, haftalık ve aylıkta basıldığı güne bakılır */
    var okuduMu = function (y) { return gunluk && y.bu != null ? y.bu > 0 : !!y.son && gunu(y.son) === bugun; };
    G.forEach(function (g) { g.yerler.forEach(function (y) { if (y.ad) { kisi++; if (okuduMu(y)) okudu++; } }); });
    if (j.ozet) h += "<span>" + j.ozet.tamCuz + " <i>dolu cüz</i></span><span>" + j.ozet.kismiCuz.length + " <i>kısmen</i></span><span>" + j.ozet.bosCuz.length + " <i>boş</i></span>";
    else G.forEach(function (g, gi) { h += G.length > 1 ? '<button type="button" aria-pressed="false" data-hs="' + gi + '">' + esc(g.baslik) + " " + g.dolu + "/" + g.toplam + "</button>" : "<span>" + g.dolu + "/" + g.toplam + "</span>"; });
    h += "<span>✓ " + okudu + "/" + kisi + " <i>bugün okudu</i></span></div>";
    if (j.ozet && j.ozet.bosCuz.length) h += '<div class="oz"><span><i>Boş cüzler:</i> ' + j.ozet.bosCuz.join(", ") + "</span></div>";
    h += '<input class="ara" type="search" placeholder="🔍 İsim ara" autocomplete="off"><div class="lsW"></div>' +
      (PANO_URL[p] ? '<div class="dg"><button type="button" data-ok>📊 Okuma özeti</button><button type="button" class="ana" data-yv>➕ Yer ver</button></div>' : "");   /* Hizbü'l-Kur'an'ın ayrı panosu yok */
    ic.innerHTML = h;
    var W = ic.querySelector(".lsW"), A = ic.querySelector(".ara"), sec = -1;   /* sec: üstte dokunulan hatim (-1: hepsi); isim araması bütün hatimlerde yapılır */
    var liste = function () {
      var q = fold(A.value), o = "";
      G.forEach(function (g, gi) {
        if (!q && sec >= 0 && gi !== sec) return;
        var L = g.yerler.map(function (y, i) { return { y: y, i: i }; }).filter(function (x) { return !q || (x.y.ad && fold(x.y.ad).indexOf(q) >= 0); });
        if (!L.length) return;
        if (g.baslik && (G.length > 1 || !q)) o += "<h4>" + esc(g.baslik) + "</h4>";
        o += '<div class="ls">' + L.map(function (x) {
          var y = x.y; if (!y.ad) return '<button type="button" class="ks yb" data-bos><span class="y">' + esc(y.yer) + '</span><span class="n">Boş</span></button>';
          var bg = okuduMu(y), ok = bg ? (gunluk && y.bu > 1 && gunu(y.bu) !== bugun ? "✓ önceden" : "✓ bugün") : y.son ? tarih(y.son) : "–";
          return '<button type="button" class="ks" data-g="' + gi + '" data-i="' + x.i + '"><span class="y">' + esc(y.yer) + '</span><span class="n">' + esc(y.ad) + (y.tel ? "<small>" + esc(y.tel) + "</small>" : "") +
            '</span><span class="o' + (bg ? " bg" : "") + '" title="Son Okudum">' + ok + "</span></button>";
        }).join("") + "</div>";
      });
      W.innerHTML = o || '<p class="msj">' + (q ? "Eşleşen isim yok." : "Bu hatimde kayıt yok.") + "</p>";
    };
    liste();
    A.addEventListener("input", liste);
    ic.querySelectorAll("[data-hs]").forEach(function (b, i, B) {
      b.onclick = function () {
        sec = sec === i && !A.value ? -1 : i; A.value = "";
        B.forEach(function (x, n) { x.setAttribute("aria-pressed", String(n === sec)); });
        liste();
      };
    });
    var yerAd = function (b) { var y = G[+b.getAttribute("data-g")].yerler[+b.getAttribute("data-i")]; return y && y.ad; };
    basiliTut(W, function (t) { var b = t.closest(".ks[data-g]"); return b && yerAd(b); });
    W.onclick = function (e) {
      var kr = e.target.closest("[data-kart]"); if (kr) return kisiKarti(kr.getAttribute("data-kart"));
      var b = e.target.closest(".ks"); if (!b) return;
      if (b.hasAttribute("data-bos")) return PANO_URL[p] ? cerceve(PANO_URL[p], j.ad) : null;
      var y = G[+b.getAttribute("data-g")].yerler[+b.getAttribute("data-i")]; if (!y) return;
      /* kişinin bütün yerleri: bu hatim yeni bilgiden, ötekiler Bugün sayfasının son kayıtlarından */
      var V = {}; try { V = JSON.parse(LSg("hp_istat") || "{}") || {}; } catch (x) {} V[p] = ozetle(j);
      var Y = []; yerKisi(y).forEach(function (k, i, L) { yerleri(V, k.ad).forEach(function (o) { if (L.length > 1) o.h = k.ad + " · " + o.h; Y.push(o); }); });
      detayAc(W, b, y.ad, yerSatir(Y));
    };
    if (!PANO_URL[p]) return;
    ic.querySelector("[data-yv]").onclick = function () { cerceve(PANO_URL[p], j.ad); };
    ic.querySelector("[data-ok]").onclick = function () { cerceve(PANO_URL[p] + "?bolum=okuozet", "Okuma özeti"); };
  }

  /* ---------- Şahsî hatim okuyanlar: ismiyle girip görülmesine izin verenler (sahsi.js gonder → Hatimyeral.gs sahsi_) ----------
     L: [{ ad, no: kaçıncı hatim, pos: okunan son sayfa, hb: başlama, son: son Okudum, bit: (tahminî) bitiş, tm: tamamladı }]; günler 1970'ten beri gün sayısı */
  var gunNo = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var gunYazi = function (n) { var x = new Date(n * 864e5); return ("0" + x.getUTCDate()).slice(-2) + "." + ("0" + (x.getUTCMonth() + 1)).slice(-2) + "." + x.getUTCFullYear(); };
  var sahsiOkudu = function (x) { return x.son >= gunNo(); };
  function sahsiSayfa() {
    var d = katman("Şahsî Kur'an Hatmi"), gv = d.querySelector(".gv"); gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>'; document.body.appendChild(d);
    var ic = gv.firstChild, NOT = '<p class="msj">İsmiyle girip görülmesine izin verenler çıkar.</p>';
    post({ op: "sahsiListe", k: LSg("hp_key") }).then(function (j) {
      if (!j || !Array.isArray(j.L)) { ic.innerHTML = '<p class="msj">' + esc(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Bilgi alınamadı.") + "</p>"; return; }
      var L = j.L.sort(function (a, b) { return b.son - a.son || a.ad.localeCompare(b.ad, "tr"); });
      if (!L.length) { ic.innerHTML = '<p class="msj">Henüz kimse görünmüyor.</p>' + NOT; return; }
      ic.innerHTML = '<div class="oz"><span>' + L.length + " <i>kişi</i></span><span>✓ " + L.filter(sahsiOkudu).length + " <i>bugün okudu</i></span></div>" + '<div class="ls">' + L.map(function (x, i) {
        return '<button type="button" class="ks" data-g="' + i + '"><span class="n">' + esc(x.ad) + "<small>" + (x.tm ? x.no + ". hatmi tamamladı" : !x.pos ? "Yeni başladı" : x.pos + ". sayfa · " + Math.min(30, Math.floor((x.pos - 1) / 20) + 1) + ". cüz · %" + Math.floor(x.pos / 604 * 100)) +
          '</small></span><span class="o' + (sahsiOkudu(x) ? " bg" : "") + '" title="Son Okudum">' + (sahsiOkudu(x) ? "✓ bugün" : x.son ? gunYazi(x.son).slice(0, 5) : "–") + "</span></button>";
      }).join("") + "</div>" + NOT;
      var yer = function (b) { return b && L[+b.getAttribute("data-g")]; };
      basiliTut(ic, function (t) { var x = yer(t.closest(".ks[data-g]")); return x && x.ad; });
      ic.onclick = function (e) {
        var kr = e.target.closest("[data-kart]"); if (kr) return kisiKarti(kr.getAttribute("data-kart"));
        var b = e.target.closest(".ks[data-g]"), x = yer(b), V = {}; if (!x) return; try { V = JSON.parse(LSg("hp_istat") || "{}") || {}; } catch (z) {}
        detayAc(ic, b, x.ad, "<p><span>" + x.no + ". şahsî hatmi</span><small>" + (x.hb ? gunYazi(x.hb) + " başladı" : "") + "</small></p>" + (x.bit ? "<p><span>" + (x.tm ? "Tamamladığı gün" : "Tahminî bitiş") + "</span><small>" + gunYazi(x.bit) + "</small></p>" : "") + yerSatir(yerleri(V, x.ad)));
      };
    }, function () { ic.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }

  /* ---------- Mübarek gün hatimleri: aç / kapat ---------- */
  var MB = null;   /* yönetici listesi (kapalılar dahil) */
  function mhSifre(sor) {
    var s = LSg("mh_sifre");
    if (!s && sor) { s = (prompt("Mübarek gün hatimlerinin yönetim şifresi:") || "").trim(); if (s) LSs("mh_sifre", s); }
    return s || "";
  }
  function mbListe() {
    var s = mhSifre(false); if (!s) return Promise.resolve(null);
    return post({ op: "liste", s: s }).then(function (j) { if (j && Array.isArray(j.liste)) { MB = j.liste; return MB; } if (j && j.error === "auth") LSs("mh_sifre", null); return null; }, function () { return null; });
  }
  function mbDegis(id, kapali, sonra) {
    var s = mhSifre(true); if (!s) return;
    post({ op: "guncelle", id: id, kapali: kapali, s: s }).then(function (j) {
      if (j && j.error === "auth") { LSs("mh_sifre", null); alert("Şifre kabul edilmedi."); return sonra(false); }
      if (!j || j.error) { alert((j && j.error) || "Kaydedilemedi."); return sonra(false); }
      if (MB) MB.forEach(function (e) { if (e.id === id) e.kapali = kapali; });
      if (window.HPYerAl && HPYerAl.anaTazele) HPYerAl.anaTazele();
      sonra(true);
    }, function () { alert("Bağlantı kurulamadı."); sonra(false); });
  }
  function anahtar(id, acik) {
    var b = document.createElement("button"); b.type = "button"; b.className = "yonSw"; b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", String(acik)); b.setAttribute("aria-label", "Hatmi açık tut / kapat"); b.title = acik ? "Açık (dokununca kapanır)" : "Kapalı (dokununca açılır)";
    b.onclick = function (e) {
      e.stopPropagation(); var yeni = b.getAttribute("aria-checked") !== "true";
      b.disabled = true; b.setAttribute("aria-checked", String(yeni));
      mbDegis(id, !yeni, function (ok) {
        b.disabled = false; if (!ok) yeni = !yeni;
        b.setAttribute("aria-checked", String(yeni)); b.title = yeni ? "Açık (dokununca kapanır)" : "Kapalı (dokununca açılır)";
        var h = b.closest(".hatim"); if (h) { h.classList.toggle("yonKapali", !yeni); var c = h.querySelector("[data-mh]"); if (c) c.hidden = !yeni; }
      });
    };
    return b;
  }
  function mubarekDuzen(ic) {
    /* açık hatimlerin satırlarına aç/kapat; kapalı olanlar (yalnız yöneticide) sona eklenir */
    var gor = {};
    ic.querySelectorAll("[data-mh]").forEach(function (b) {
      var id = b.getAttribute("data-mh"), s = b.closest(".satir"); gor[id] = 1;
      if (s && !s.querySelector(".yonSw")) s.insertBefore(anahtar(id, true), b);
      var ad = s && s.querySelector(".ad"); if (ad && !ad.classList.contains("yonA")) { ad.classList.add("yonA", "yonM"); ad.onclick = function () { cerceve("../mubarek/", "Mübarek Gün Hatimleri"); }; }
    });
    var K = (MB || []).filter(function (e) { return e.kapali && !gor[e.id]; });
    if (!K.length || ic.querySelector(".yonKapaliB")) return;
    var w = document.createElement("div"); w.className = "yonKapaliB";
    if (!ic.querySelector("[data-mh]")) w.innerHTML = '<p style="color:var(--soft);font-weight:650;margin:18px 4px 8px">' + esc(window.HPMetin ? HPMetin.T("mubarek_baslik") : "Mübarek gün hatimleri") + "</p>";
    K.forEach(function (e) {
      var h = document.createElement("div"); h.className = "hatim yonKapali";
      h.innerHTML = '<div class="satir"><span class="ik">🕌</span><span class="ad yonA yonM">' + esc(e.ad) + "<small>" + (e.son ? esc(e.son) + " · " : "") + "kapalı</small></span></div>";
      h.querySelector(".ad").onclick = function () { cerceve("../mubarek/", "Mübarek Gün Hatimleri"); };
      h.querySelector(".satir").appendChild(anahtar(e.id, false));
      w.appendChild(h);
    });
    var son = [].slice.call(ic.querySelectorAll("[data-mh]")).pop(), hedef = son && son.closest(".hatim");
    if (hedef && hedef.parentNode === ic) ic.insertBefore(w, hedef.nextSibling); else ic.appendChild(w);
  }

  /* ---------- Hatim al listesi (yeral.js her çizişte çağırır) ---------- */
  function yeral(ic) {
    ic.querySelectorAll(".hatim[data-p]").forEach(function (d) {
      var p = d.getAttribute("data-p"), ad = d.querySelector(".satir .ad"); if (!ad || ad.classList.contains("yonA")) return;
      ad.classList.add("yonA"); ad.setAttribute("role", "button"); ad.tabIndex = 0;
      ad.onclick = function () { hatimSayfa(p, ad.textContent); };
    });
    var sh = ic.querySelector("[data-sh] .satir .ad"); if (sh && !sh.classList.contains("yonA")) { sh.classList.add("yonA"); sh.setAttribute("role", "button"); sh.tabIndex = 0; sh.onclick = sahsiSayfa; }
    mubarekDuzen(ic);
    if (MB === null) { MB = []; mbListe().then(function (L) { if (L) { var y = document.getElementById("yeral"); if (y && !y.hidden) mubarekDuzen(y.querySelector(".ic")); } }); }
  }

  /* ---------- Ana ekran: mübarek gün hatmi kartında "Kapat" ---------- */
  function anaKart() {
    var b = document.getElementById("anaBlok"); if (!b) return;
    b.querySelectorAll("[data-mh]").forEach(function (k) {
      if (k.querySelector(".yonKp")) return;
      var o = k.querySelector(".obas"); if (!o) return;
      var x = document.createElement("span"); x.className = "rz yonKp"; x.textContent = "Kapat"; x.setAttribute("role", "button");
      x.onclick = function (e) {
        e.stopPropagation(); e.preventDefault();
        var id = k.getAttribute("data-mh"), ad = (o.querySelector("span") || o).textContent;
        soru("“" + ad + "” kapatılsın mı? Okuyuculardan kalkar; Hatim al listesinden yeniden açabilirsiniz.", "Kapat", function () {
          mbDegis(id, true, function (ok) { if (ok) k.remove(); });
        });
      };
      o.appendChild(x);
    });
  }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(anaKart, 0); }).observe(ana, { childList: true });
    setTimeout(anaKart, 0);
  })();

  /* ---------- Ana ekran üst şerit: 🔔, üstünde görülmemiş bildirim sayısı ----------
     Dokununca Bildirimler / Bugün sayfası panoya gitmeden burada açılır (panolardaki Hareketler ile aynı kayıtlar; orada da görülmüş sayılır). */
  var zil = null, sayN = 0, sayT = 0, TUR = { kayit: ["🆕", "yer aldı"], birak: ["🚪", "hatim bıraktı"], talep: ["🙋", "bırakmak istiyor"], ortak: ["👥", "ortak okuma"], aksaklik: ["⚠️", "aksaklık bildirdi"] };   /* burada olmayan tür (gorev: Claude'dan gelen 📌, mesaj: okuyucunun yazdığı) listede çıkmaz, kenardaki Mesajlar düğmesindedir (talimat.js, yazismalar.js) */
  /* yerin önüne hatmin adı ("Hizbü'l-Kur'an · 1. Grup, 2. sıra"); yerde zaten geçiyorsa eklenmez */
  var HATIM = { kuran: "Dönerli Kur'an", kuran30: "Aylık Kur'an", kuranhf: "Haftalık Kur'an", ucaylar: "Üç Aylar", cevsen: "Cevşen", hizbk: "Hizbü'l-Kur'an" };
  function yeri(t) { var h = HATIM[t.pano]; return h && t.yer && t.yer.indexOf(h) < 0 ? h + " · " + t.yer : t.yer || ""; }
  function sayiYaz(n) {
    sayN = n; n += raporYeni();   /* görülmemiş Gençler özeti de sayılır */
    [].concat(zil ? zil.querySelector("i") : [], [].slice.call(document.querySelectorAll(".skD i"))).forEach(function (s) { s.hidden = !n; s.textContent = n > 99 ? "99+" : n; });
    if (zil) zil.setAttribute("aria-label", "Bildirimler ve Bugün" + (n ? ", " + n + " yeni bildirim" : "") + "; basılı tutunca panolar");
  }
  /* ---------- Bildirimler | Bugün: aynı sayfada iki bölüm, üstteki düğmelerle geçilir (29.12.2026, kullanıcı istedi) ----------
     Bölüm ilk açıldığında yüklenir, geçince kapanmaz: süzgeç, açık satırlar ve kaydırma yeri durur. Bildirimler ancak kendi bölümü açılınca görülmüş sayılır.
     Son bakılan bölüm hatırlanır (hp_bb_sek); yeni bildirim varken 🔔 hep Bildirimler'i açar.
     Döner: { k: katman, p: bölümün kutusu (.sk), t: bölümün düğmesi, yeni: ilk kez açılıyor } */
  var SEK = [["bildirim", "Bildirimler", function () { bildirimler(); }], ["bugun", "Bugün", function () { istatistik(); }]];
  function sekme(ad) {
    var k = yigin[yigin.length - 1];
    if (!k || !k.classList.contains("skK")) {
      k = katman(""); k.classList.add("skK"); k.setAttribute("aria-label", "Bildirimler ve Bugün"); k.querySelector(".gv").remove();
      var g = document.createElement("div"); g.className = "skD"; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Bölüm");
      k.querySelector(".ust b").replaceWith(g);
      SEK.forEach(function (x) {
        var b = document.createElement("button"), p = document.createElement("div"); b.type = "button"; b.setAttribute("data-sk", x[0]); b.innerHTML = x[1] + (x[0] === "bildirim" ? "<i hidden></i>" : ""); b.onclick = x[2]; g.appendChild(b);
        p.className = "sk"; p.setAttribute("data-sk", x[0]); p.innerHTML = '<div class="gv"></div>'; k.appendChild(p);
      });
      document.body.appendChild(k); sayiYaz(sayN);
    }
    var don = { k: k };
    [].forEach.call(k.querySelectorAll(".skD button"), function (b) { var v = b.getAttribute("data-sk") === ad; b.className = v ? "on" : ""; b.setAttribute("aria-pressed", String(v)); if (v) don.t = b; });
    [].forEach.call(k.querySelectorAll(".sk"), function (p) { p.hidden = p.getAttribute("data-sk") !== ad; if (!p.hidden) don.p = p; });
    don.yeni = !don.p.hasAttribute("data-dolu"); don.p.setAttribute("data-dolu", ""); LSs("hp_bb_sek", ad);
    return don;
  }
  function sekmeSaat(t) { var o = t.querySelector(".yen"), y = document.createElement("span"); if (o) o.remove(); y.className = "yen"; y.setAttribute("role", "status"); y.setAttribute("aria-label", "Yenileniyor"); t.appendChild(y); return y; }   /* yenilenirken bölümün düğmesinde dönen işaret */
  function zilAc() { if (!sayN && !raporYeni() && LSg("hp_bb_sek") === "bugun") istatistik(); else bildirimler(); }
  /* Son liste telefonda saklanır: Bildirimler dokununca hemen açılır, arkadan yenilenir */
  var onN = 0;
  function sakla(L, gor) { LSs("hp_bild_liste", JSON.stringify(L.filter(function (t, i) { return i < 80 || !t.bitti; }).map(function (t) { var y = {}; for (var k in t) y[k] = t[k]; if (gor) y.gor = true; return y; }))); }
  function saklanan() { try { var L = JSON.parse(LSg("hp_bild_liste") || "null"); return Array.isArray(L) && L.length ? L : null; } catch (e) { return null; } }
  function sayiAl() {
    if (!zil || document.hidden) return; sayT = Date.now();
    var pe = LSg("hp_push_ep");
    post({ op: "talepListe", say: 1, k: LSg("hp_key"), pe: pe || undefined }).then(function (j) {
      if (!j || j.error) return;
      if (pe && j.push === false && LSg("hp_push_ep") === pe) { LSs("hp_push_ep", null); pushKendi(); }   /* sunucuda kayıt düşmüşse yeniden kaydolur */
      var n = typeof j.bildirim === "number" ? j.bildirim : typeof j.kisi === "number" ? j.kisi : j.yeni || 0;
      sayiYaz(n);
      var ss = LSg("hp_zil_ses"); if (ss !== String(n)) { LSs("hp_zil_ses", String(n)); if (ss != null && n > +ss && window.HPHaberSes) HPHaberSes(); }   /* sayı artınca ses ve titreşim (talimat.js) */
      if (n && n !== onN && !document.querySelector(".sk[data-sk=bildirim]:not([hidden])")) { onN = n; post({ op: "talepListe", k: LSg("hp_key") }).then(function (j) { if (j && j.liste) sakla(j.liste); else onN = 0; }, function () { onN = 0; }); }   /* yeni bildirim varsa liste önceden alınır */
      if (!n) onN = 0;
    }, function () {});
  }
  /* Uygulama kapalıyken de gelen sesli/titreşimli bildirim (sw.js: push) */
  var pushVar = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  function anahtarBayt(s) { s = atob(s.replace(/-/g, "+").replace(/_/g, "/")); var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function bekle(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  /* Kaydolur ve deneme bildirimi gönderir. Telefonun verdiği kayıt bazen hemen geçersiz çıkar (404/410):
     önce biraz bekleyip aynı kayıt, sonra temiz bir kayıt denenir (en çok 3 kayıt). yaz: ekrana kısa durum yazısı */
  function pushAc(yaz) {
    var reg, k = LSg("hp_key"), anahtar;
    function dene(ep, n) {
      return post({ op: "talepPushDene", k: k, e: ep }).then(function (j) {
        var c = j && j.kod && j.kod[0]; if (c === 201) return 201;
        if (n || (c !== 404 && c !== 410)) return c || 0;
        return bekle(6000).then(function () { return dene(ep, 1); });
      });
    }
    function tur(i) {
      return reg.pushManager.getSubscription().then(function (s) { return s && s.unsubscribe().then(function () { return bekle(i ? 8000 : 2000); }); }).then(function () {
        return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: anahtar });
      }).then(function (y) {
        return post({ op: "talepPushKayit", k: k, e: y.endpoint }).then(function (j) {
          if (!j || !j.tok) throw new Error((j && j.error) || "kayit");
          return caches.open("hp-durum").then(function (c) { return c.put(new URL("../hp-push.json", location.href).href, new Response(JSON.stringify({ api: API(), tok: j.tok }), { headers: { "Content-Type": "application/json" } })); });
        }).then(function () { return dene(y.endpoint, 0); }).then(function (c) {
          if (c === 201) { LSs("hp_push_ep", y.endpoint); LSs("hp_push_t", null); return 201; }
          return post({ op: "talepPushSil", k: k, e: y.endpoint }).catch(function () {}).then(function () {
            if (i < 2 && (c === 404 || c === 410)) { if (yaz) yaz("Yeniden deneniyor…"); return tur(i + 1); }
            throw new Error("gönderim " + c);
          });
        });
      });
    }
    return navigator.serviceWorker.ready.then(function (r) { reg = r; return post({ op: "talepPushAnahtar", k: k }); }).then(function (j) {
      if (!j || !j.a) throw new Error((j && j.error) || "anahtar");
      anahtar = anahtarBayt(j.a); return tur(0);
    });
  }
  /* izin verilmişse ve elle kapatılmadıysa kendiliğinden açılır (açılışta ve uygulamaya her dönüşte) */
  var pushSur = false;
  function pushKendi() {
    if (!pushVar || pushSur || Notification.permission !== "granted" || LSg("hp_push_kapali") || LSg("hp_push_ep") || Date.now() - (+LSg("hp_push_t") || 0) < 36e5) return;   /* başarısızsa saatte bir */
    LSs("hp_push_t", String(Date.now()));
    pushSur = true; var b = function () { pushSur = false; }; pushAc().then(b, b);
  }
  function pushKapa() {
    LSs("hp_push_kapali", "1"); LSs("hp_push_ep", null);
    return navigator.serviceWorker.ready.then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) { if (s) { post({ op: "talepPushSil", k: LSg("hp_key"), e: s.endpoint }).catch(function () {}); return s.unsubscribe(); } });
  }
  /* Anahtarı Claude penceresinin altındadır (talimat.js: "Telefon bildirimi"); 29.12.2026'ya kadar Bildirimler'in üstündeki "Sesli" idi.
     degis(yaz): yaz(durum yazısı, bitti) */
  if (pushVar) window.HPTelBildirim = {
    acik: function () { return !!LSg("hp_push_ep") && Notification.permission === "granted"; },
    degis: function (yaz) {
      var bit = function (y) { yaz(y || "", true); };
      if (this.acik()) return pushKapa().then(function () { bit(); }, function () { bit(); });
      LSs("hp_push_kapali", null);
      Promise.resolve(Notification.requestPermission()).then(function (iz) {
        if (iz !== "granted") return bit("Telefonun ayarlarından bu uygulamaya bildirim izni verin.");
        if (pushSur) return bit("Açılıyor, bir dakika bekleyin.");
        pushSur = true; yaz("Açılıyor…");
        return pushAc(function (y) { yaz(y); }).then(function () { pushSur = false; bit("Deneme bildirimi gönderildi."); }, function (e) { pushSur = false; throw e; });
      }).catch(function (e) { bit("Açılamadı, 10 dakika sonra tekrar deneyin. (" + String((e && (e.name && e.name !== "Error" ? e.name + ": " : "") + e.message) || e).slice(0, 90) + ")"); });
    }
  };
  /* cozum.json: { bildirim id: { t: "gün.ay.yıl", z: "yayınlandığı an", y: "yapılan değişiklik" } } – bir talep yapılınca buraya yazılır (isim yazılmaz, dosya herkese açık);
     bildirimin içinde "✅ Yapılan değişiklik", talebi yazan kişinin ekranında "Talebiniz değerlendirildi" kartı olarak görünür (gunluk.js) ve talep kendiliğinden halledildi sayılır */
  function cozumler() { return fetch("cozum.json", { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); }
  /* cevaplanan talep listede cevaplandığı saate (cozum.json: z) taşınır; ilk yazıldığı saat t.ilk'te kalır */
  function one(L, CZ) {
    L.forEach(function (t) { var z = CZ[t.id] && CZ[t.id].z; if (z && !t.ilk && !isNaN(Date.parse(z)) && Date.parse(z) > Date.parse(t.t)) { t.ilk = t.t; t.t = z; } });
    return L.sort(function (a, b) { return Date.parse(b.t) - Date.parse(a.t); });
  }
  /* Bildirimler'in üstünde hep açık ve sabit duran arama (isim/yer) ile gün ve tür düğmeleri; liste altında kayar. degis: seçim değişince */
  var KAT = function (x) { return String(x || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ö/g, "o").replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u"); };
  function turu(t) { return t.tur === "kayit" && !t.yer ? "uye" : t.tur; }
  function filtreCubugu(S, degis) {
    var p = document.createElement("div"); p.className = "blU";
    p.innerHTML = '<div class="k"><input class="ara" type="search" placeholder="İsim veya yer" aria-label="İsim veya yer ara"><div class="c g"></div><div class="c t"></div></div>';
    var a = p.querySelector("input"), dun = gunu(Date.now() - 864e5), gk = p.querySelector(".g"), tk = p.querySelector(".t"), tar = document.createElement("input");
    tar.type = "date"; tar.max = gunu(Date.now()); tar.setAttribute("aria-label", "Gün seç");
    function cip(k, ad, v, alan) { var b = document.createElement("button"); b.type = "button"; b.textContent = ad; b.onclick = function () { S[alan] = v; ciz(); degis(); }; b._v = v; k.appendChild(b); }
    cip(gk, "Hepsi", "", "g"); cip(gk, "Bugün", gunu(Date.now()), "g"); cip(gk, "Dün", dun, "g"); gk.appendChild(tar);
    [["Hepsi", ""], ["Yer aldı", "kayit"], ["Bıraktı", "birak"], ["Alan ve bırakan", "yer"], ["Talep", "talep"], ["Aksaklık", "aksaklik"], ["Ortak okuma", "ortak"], ["Kayıt oldu", "uye"], ["Gençler özeti", "rapor"]].forEach(function (x) { cip(tk, x[0], x[1], "t"); });
    function ciz() {
      [].forEach.call(gk.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b._v === S.g); });
      [].forEach.call(tk.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", b._v === S.t); });
      tar.value = S.g;
    }
    var bek = 0; a.oninput = function () { clearTimeout(bek); bek = setTimeout(function () { S.a = KAT(a.value.trim()); ciz(); degis(); }, 200); };
    tar.onchange = function () { S.g = tar.value; ciz(); degis(); };
    ciz(); return p;
  }
  function gunBasligi(g) { return g === gunu(Date.now()) ? "Bugün" : g === gunu(Date.now() - 864e5) ? "Dün" : new Date(g + "T12:00:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }); }
  /* Değişiklikler, yenilik soruları ve Claude'un cevapları talimat düğmesindedir (talimat.js, 2026-12-25); 🔔 yalnız kişilerden gelenlerdir.
     Değişiklikler sayfası açılınca en yenisinin saati görüldü sayılır (hp_degis_son). */
  function degisGorundu(L) {
    var en = (L || []).reduce(function (a, x) { return !a || x.t > a ? x.t : a; }, null);
    if (en) LSs("hp_degis_son", en);
  }
  /* ---------- Yenilikler: okuyuculara bilgi kartı olarak çıkacak yeni özellikler (yenilik.json) ----------
     Yönetici "Duyur" demeden hiçbiri okuyucuya çıkmaz (gunluk.js). Karar bekleyenler talimat düğmesinin penceresinde sorulur (talimat.js);
     hepsi talimat düğmesi → Değişiklikler → Yenilikler sayfasında açılıp kapatılır. eski: 1 olanlar sorulmaz, yalnız sayfada durur.
     Kararlar sunucudan okuAyar ile gelir ve hp_yn_acik'te saklanır (metin.js): { id: [1|0, karar anı] } */
  function ynKarar() { try { return JSON.parse(LSg("hp_yn_acik") || "{}") || {}; } catch (e) { return {}; } }
  function ynBekleyen(L, K) { return (L || []).filter(function (x) { return !x.eski && !K[x.id]; }); }
  function ynListe() {
    return Promise.all([
      fetch("yenilik.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }),
      post({ op: "okuAyar" }).then(function (j) { if (j && j.yn) LSs("hp_yn_acik", JSON.stringify(j.yn)); }).catch(function () {})
    ]).then(function (s) { return s[0]; });
  }
  /* sonra(hata yazısı ya da boş) */
  function ynYaz(id, ac, sonra, is) {   /* is: soruyu sohbette de açan iş; ilk karar verilince oradaki kart kapanır */
    post({ op: "okuAyarYenilik", id: id, ac: ac ? 1 : 0, is: is, k: LSg("hp_key") }).then(function (j) {
      if (j && j.ok) { LSs("hp_yn_acik", JSON.stringify(j.yn)); dispatchEvent(new Event("hp-yenilik")); return sonra(""); }
      sonra(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : j && /işlem/i.test(j.error || "") ? "Sunucu henüz güncellenmedi; 10–15 dakika sonra tekrar deneyin." : "Kaydedilemedi, tekrar deneyin.");
    }, function () { sonra("Bağlantı kurulamadı, tekrar deneyin."); });
  }
  function ynOnizle(x) { var k = window.HPGunluk && HPGunluk.yenilik && HPGunluk.yenilik(x); if (k) k.style.zIndex = 97; }   /* yönetici sayfalarının üstünde */
  /* Duyur · Hayır · Önizle düğmeleri; bitti: karar kaydedilince */
  function ynDugmeler(x, bitti) {
    var w = document.createElement("div"), m = document.createElement("p"), D = [["Duyur", 1, "ana"], ["Hayır", 0, ""], ["Önizle", 2, ""]].map(function (y) {
      var b = document.createElement("button"); b.type = "button"; b.className = y[2]; b.textContent = y[0];
      b.onclick = function () {
        if (y[1] === 2) return ynOnizle(x);
        D.forEach(function (z) { z.disabled = true; }); m.textContent = "Kaydediliyor…";
        ynYaz(x.id, y[1], function (h) { if (!h) return bitti(); m.textContent = h; D.forEach(function (z) { z.disabled = false; }); }, x.is);
      };
      return b;
    });
    w.innerHTML = '<div class="dg"></div>'; D.forEach(function (b) { w.firstChild.appendChild(b); });
    m.setAttribute("role", "status"); m.style.margin = "6px 0 0"; w.appendChild(m); return w;
  }
  function yenilikler(degisti) {
    var d = katman("Yenilikler"), gv = d.querySelector(".gv"), ic; gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>'; ic = gv.firstChild; document.body.appendChild(d);
    ynListe().then(function (L) {
      function yaz() {
        var K = ynKarar(), ky = gv.scrollTop, B = ynBekleyen(L, K), ters = L.slice().reverse(); ic.innerHTML = '<p class="msj" style="margin:4px 8px 0" role="status">Bu özellikler uygulamada zaten açık. Duyurduğunuz, okuyuculara uygulamayı açınca bir kez bilgi kartı olarak çıkar.</p>';
        function bolum(ad, S, f) {
          if (!S.length) return; var h = document.createElement("h4"), ls = document.createElement("div"); h.textContent = ad; ls.className = "ls"; ic.appendChild(h); ic.appendChild(ls);
          S.forEach(function (x) {
            var s = document.createElement("div"), n = document.createElement("button"); s.className = "ks"; s.style.cursor = "default"; s.innerHTML = "<span>" + esc(x.s) + "</span>";
            n.type = "button"; n.className = "n"; n.style.cssText = "border:0;padding:0;background:transparent;color:inherit;font:inherit;font-weight:700;text-align:left;cursor:pointer"; n.setAttribute("aria-label", x.y + ", önizle"); n.innerHTML = esc(x.y) + "<small>" + esc(x.alt) + "</small>"; n.onclick = function () { ynOnizle(x); };
            s.appendChild(n); ls.appendChild(s); f(x, s, ls);
          });
        }
        function anahtarli(x, s) {
          var b = document.createElement("button"), a = !!(K[x.id] && K[x.id][0]); b.type = "button"; b.className = "yonSw"; b.setAttribute("role", "switch"); b.setAttribute("aria-checked", String(a)); b.setAttribute("aria-label", x.y + ": okuyuculara duyur");
          b.onclick = function () { b.disabled = true; b.setAttribute("aria-checked", String(!a)); ynYaz(x.id, !a, function (h) { if (!h) { yaz(); return degisti && degisti(L); } b.disabled = false; b.setAttribute("aria-checked", String(a)); ic.firstChild.textContent = h; gv.scrollTop = 0; }); };
          s.appendChild(b);
        }
        bolum("Onayınızı bekleyenler", B.slice().reverse(), function (x, s, ls) { var a = document.createElement("div"); a.className = "blA"; a.appendChild(ynDugmeler(x, function () { yaz(); if (degisti) degisti(L); })); ls.appendChild(a); });
        bolum("Gösterilenler", ters.filter(function (x) { return K[x.id] && K[x.id][0]; }), anahtarli);
        bolum("Gösterilmeyenler", ters.filter(function (x) { return B.indexOf(x) < 0 && !(K[x.id] && K[x.id][0]); }), anahtarli);
        gv.scrollTop = ky;
      }
      yaz();
    }).catch(function () { ic.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }
  /* Uygulamada yapılan değişiklikler (degisiklik.json: [{ t: "2026-12-21T09:46", y: "kısa başlık" }], en yenisi üstte; dosya herkese açık, isim yazılmaz) */
  function degisiklikler() {
    var d = katman("Değişiklikler"), gv = d.querySelector(".gv"); gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>'; document.body.appendChild(d);
    fetch("degisiklik.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (L) {
      var ic = gv.firstChild, son = "", ls, sv = document.createElement("div"); ic.innerHTML = ""; sv.className = "ls"; ic.appendChild(sv); var su = document.createElement("div"); su.style.borderBottom = "1px solid var(--cizgi)"; sv.appendChild(su);
      function surum(g) { su.innerHTML = '<div class="ks" style="cursor:default">' + simge(g == null ? "🔄" : g ? "✓" : "⏳") + '<span class="n">Uygulama sürümü<small>' + (g === undefined ? "Kontrol ediliyor…" : g == null ? "Kontrol edilemedi" : g ? "Güncel" : "Yeni bir değişiklik yayınlandı, birkaç dakika içinde yansıyacak") + "</small></span></div>"; }
      surum(); surumDenetle(surum);
      var yb = document.createElement("button"), ynOzet = function (Y) {
        var K = ynKarar(), a = Y ? Y.filter(function (x) { return K[x.id] && K[x.id][0]; }).length : 0, b = ynBekleyen(Y, K).length;
        yb.innerHTML = simge("✨") + '<span class="n">Yenilikler<small>' + (Y ? (b ? b + " tanesi onayınızı bekliyor · " : "") + (a ? a + " tanesi gösteriliyor" : "gösterilen yok") : "Kullanıcılara çıkan bilgi kartları") + '</small></span><span class="o">›</span>';
      };
      yb.type = "button"; yb.className = "ks"; yb.onclick = function () { yenilikler(ynOzet); }; ynOzet(); sv.appendChild(yb);
      ynListe().then(ynOzet, function () {});
      degisGorundu(L);
      L.slice().sort(function (a, b) { return a.t < b.t ? 1 : a.t > b.t ? -1 : 0; }).forEach(function (x) {
        var g = x.t.slice(0, 10);
        if (g !== son) { son = g; var h = document.createElement("h4"); h.textContent = gunBasligi(g); ls = document.createElement("div"); ls.className = "ls"; ic.appendChild(h); ic.appendChild(ls); }
        var s = document.createElement("div"); s.className = "ks"; s.style.cursor = "default"; s.innerHTML = '<span class="n" style="font-weight:600">' + esc(x.y) + '</span><span class="o">' + esc(x.t.slice(11, 16)) + "</span>"; ls.appendChild(s);
        var gb = window.HPGit && HPGit.dugme(x.git); if (gb) s.firstChild.appendChild(gb);
      });
    }).catch(function () { gv.firstChild.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }
  /* "✓ Halledildi" denince: kişiye kısa not gönderilsin mi? Not gittikten sonra kapatma aksarsa yeniden denemede not ikinci kez gitmez */
  function notKutusu(t, N, kapat, vazgec) {
    var d = document.createElement("div"); d.className = "nt";
    d.innerHTML = "<b>" + esc(t.isim) + ' için not</b><textarea rows="3" maxlength="600" aria-label="Kişiye not"></textarea><small>Uygulamayı açınca kart olarak görür.</small><small class="h" role="status"></small><div class="dg"><button type="button" class="ana">Gönder ve kapat</button><button type="button">Notsuz kapat</button></div><div class="dg"><button type="button">Vazgeç</button></div>';
    var a = d.querySelector("textarea"), B = d.querySelectorAll("button"), h = d.querySelector(".h");
    a.value = N.m; a.oninput = function () { N.m = a.value; };
    function kilit(x) { [].forEach.call(B, function (b) { b.disabled = x; }); a.disabled = x || !!N.gitti; if (N.gitti) B[1].hidden = B[2].hidden = true; }
    function kapa() { return kapat().catch(function () { kilit(false); h.textContent = (N.gitti ? "Not gönderildi ama kayıt" : "Kayıt") + " kapatılamadı. Tekrar deneyin."; }); }
    B[0].onclick = function () {
      var m = a.value.trim(); h.textContent = "";
      if (N.gitti) { kilit(true); return kapa(); }
      if (!m) { h.textContent = "Not boş. Yazın ya da “Notsuz kapat”a dokunun."; return; }
      kilit(true);
      post({ op: "duyuruGonder", k: LSg("hp_key"), L: [{ n: t.isim, m: m }] }).then(function (r) { if (!r || !r.ok) throw 0; N.gitti = 1; return kapa(); })
        .catch(function () { kilit(false); h.textContent = "Not gönderilemedi, kayıt açık duruyor. Tekrar deneyin."; });
    };
    B[1].onclick = function () { h.textContent = ""; kilit(true); kapa(); };
    B[2].onclick = vazgec;
    kilit(false);
    return d;
  }
  /* Halledilmemiş talep ve aksaklıklar en üstte "Bekleyenler" başlığında durur, halledilince kendi gününe iner.
     sec: açılışta seçili süzgeç ({ t: tür, g: gün }; Bugün'deki "Yer alan ve bırakan" satırından); yenile: açıksa da yeniden alınır (telefon bildirimine dokununca) */
  function bildirimler(sec, yenile) {
    var K = sekme("bildirim"), d = K.p, gv = d.querySelector(".gv"); if (!K.yeni && !sec && !yenile && !sayN && !raporYeni()) return;
    gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>';
    var ic = gv.firstChild, S = { a: "", g: (sec && sec.g) || "", t: (sec && sec.t) || "" }, HEP = null, CZ = {}, eskiKopya = false, eskiVar = false, sira = 0, yuk = false, RP = raporSatir(), NOT = {};   /* NOT: açık "kişiye not" kutuları { bildirim id: { m: yazı, gitti: 1 } }; liste yenilenince yazılan kaybolmaz */
    var eu = d.querySelector(".blU"); if (eu) eu.remove();
    d.insertBefore(filtreCubugu(S, function () { yaz(); gv.scrollTop = 0; }), gv);
    var iki = function (x) { return ("0" + x).slice(-2); };
    function uyar(t) { var u = turu(t); return (!S.t || u === S.t || (S.t === "yer" && (u === "kayit" || u === "birak"))) && (!S.g || gunu(t.t) === S.g) && (!S.a || KAT([t.isim, yeri(t), t.konu, t.metin].join(" ")).indexOf(S.a) >= 0); }
    function yaz() {
      if (!HEP) return;
      var acik = [].map.call(ic.querySelectorAll(".blA:not([hidden])"), function (a) { return a.getAttribute("data-id"); }), ky = gv.scrollTop, son = "", ls = null, L = HEP.filter(uyar);
      ic.innerHTML = "";
      L.forEach(function (t) { if (CZ[t.id] && !t.bitti) { t.bitti = true; if (!eskiKopya) post({ op: "talepIsle", id: t.id, islem: "bitti", k: LSg("hp_key") }).catch(function () {}); } });
      L = L.filter(function (t) { return !t.bitti; }).concat(L.filter(function (t) { return t.bitti; }).concat(RP.filter(uyar)).sort(function (a, b) { return Date.parse(b.t) - Date.parse(a.t); }));
      L.forEach(function (t) {
        var x = new Date(t.t), g = t.bitti ? gunu(t.t) : "bek", kd = null;
        if (g !== son) {
          son = g; var h = document.createElement("h4"); h.textContent = t.bitti ? gunBasligi(g) : "Bekleyenler";
          ls = document.createElement("div"); ls.className = "ls"; ic.appendChild(h); ic.appendChild(ls);
        }
        var b = document.createElement("button"); b.type = "button"; b.className = "ks bl" + (t.gor ? "" : " yeni");
        if (t.tur === "rapor") {
          b.innerHTML = '<span class="nk"></span><span class="sm">' + simge("🌱") + '</span><span class="n">' + esc(t.isim) + '<small style="white-space:normal">' + esc(t.alt) + '</small></span><span class="o">' + iki(x.getHours()) + ":" + iki(x.getMinutes()) + " ›</span>";
          b.onclick = function () { t.gor = true; b.classList.remove("yeni"); gunRapor(t.gun); }; ls.appendChild(b); return;
        }
        b.innerHTML = '<span class="nk"></span><span class="sm">' + simge(TUR[t.tur][0]) + '</span><span class="n">' + esc(t.isim || String(t.konu || "").replace(/^\p{Extended_Pictographic}\uFE0F?\s*/u, "")) + "<small>" + esc(!t.isim && t.yer ? yeri(t) : (t.yer ? yeri(t) + " · " : "") + (t.tur === "kayit" && !t.yer ? "kayıt oldu" : TUR[t.tur][1])) + '</small></span><span class="o">' + (t.bitti || gunu(t.t) === gunu(Date.now()) ? "" : x.toLocaleDateString("tr-TR", { day: "numeric", month: "short" }) + " ") + iki(x.getHours()) + ":" + iki(x.getMinutes()) + "</span>";
        var a = document.createElement("div"); a.className = "blA"; a.setAttribute("data-id", t.id); a.hidden = acik.indexOf(String(t.id)) < 0; a.textContent = t.metin || t.konu || "";
        var cz = CZ[t.id];
        if (cz) {
          var c = document.createElement("div"); c.className = "blC"; c.innerHTML = "<b>✅ Yapılan değişiklik" + (cz.t ? " · " + esc(cz.t) : "") + "</b>" + esc(cz.y); a.insertBefore(c, a.firstChild);
          if (t.ilk) { var it = new Date(t.ilk), sm = document.createElement("small"); sm.style.display = "block"; sm.textContent = "Talep: " + iki(it.getDate()) + "." + iki(it.getMonth() + 1) + " " + iki(it.getHours()) + ":" + iki(it.getMinutes()); a.insertBefore(sm, c.nextSibling); }
          b.querySelector("small").textContent += " · ✅ yapıldı";
        }
        if (!t.bitti) {
          var w = document.createElement("div"), k = document.createElement("button"); w.className = "dg"; k.type = "button"; k.className = "ana"; k.textContent = "✓ Halledildi"; w.appendChild(k); a.appendChild(w);
          var kapat = function () { return post({ op: "talepIsle", id: t.id, islem: "bitti", k: LSg("hp_key") }).then(function (r) { if (!r || !r.ok) throw 0; delete NOT[t.id]; HEP.forEach(function (y) { if (y.id === t.id) y.bitti = true; }); yaz(); }); };
          /* talep ya da aksaklık yazan kişiye haber: not okuma uygulamasında ✉️ kart olarak çıkar (duyuruGonder) */
          if ((t.tur === "talep" || t.tur === "aksaklik") && t.isim && t.isim !== "İsimsiz okuyucu") {
            k.onclick = function () { NOT[t.id] = { m: t.tur === "talep" ? "Talebiniz yerine getirildi. Allah kabul etsin." : "Bildirdiğiniz konu halledildi. Haber verdiğiniz için teşekkürler." }; w.replaceWith(notKutusu(t, NOT[t.id], kapat, function () { delete NOT[t.id]; yaz(); })); };
            if (NOT[t.id]) { w.replaceWith(notKutusu(t, NOT[t.id], kapat, function () { delete NOT[t.id]; yaz(); })); }
          } else k.onclick = function () { k.disabled = true; kapat().catch(function () { k.disabled = false; }); };
        }
        if ((t.tur === "talep" || t.tur === "aksaklik") && t.isim && t.isim !== "İsimsiz okuyucu") {
          kd = kisiDugmeleri(t); a.appendChild(kd); if (!a.hidden) kd.bul();
        }
        b.onclick = function () { a.hidden = !a.hidden; if (kd && !a.hidden) kd.bul(); };
        ls.appendChild(b); ls.appendChild(a);
      });
      /* arşivlenen eski bildirimler istenince 200'er gelir; seçilen gün eldekilerden eskiyse kendiliğinden */
      var ara = eskiVar && S.g && HEP.length && S.g <= gunu(HEP[HEP.length - 1].t);
      if (!L.length) ic.innerHTML = '<p class="msj">' + (!HEP.length ? "Henüz bildirim yok." : ara || (S.g && eskiKopya) ? "Yükleniyor…" : "Bu seçime uyan bildirim yok.") + "</p>";
      if (eskiVar) {
        var ew = document.createElement("div"), ek = document.createElement("button"); ew.className = "dg"; ek.type = "button"; ek.className = "ana"; ek.textContent = "Daha eski"; ek.disabled = yuk; ek.onclick = eskiAl; ew.appendChild(ek); ic.appendChild(ew);
        if (ara) eskiAl();
      }
      gv.scrollTop = ky;
    }
    function eskiAl() {
      if (yuk) return; yuk = true;
      var dg = ic.querySelector(":scope > .dg button"); if (dg) dg.disabled = true;
      post({ op: "talepListe", arsiv: sira + 1, k: LSg("hp_key") }).then(function (r) {
        yuk = false; if (!r || !r.liste) throw 0;
        sira++; eskiVar = !!r.eski; HEP = HEP.concat(r.liste.filter(function (t) { return TUR[t.tur]; })); yaz();
      }).catch(function () { yuk = false; var b = ic.querySelector(":scope > .dg button"), m = ic.querySelector(".msj"); if (b) b.disabled = false; if (m) m.textContent = "Eski bildirimler alınamadı."; });
    }
    var goster = function (s, kopya) {
      var j = s[0]; CZ = s[1] || {}; eskiKopya = !!kopya;
      if (!kopya && j && j.liste) sakla(j.liste, true);
      if (!j || !j.liste) { HEP = null; ic.innerHTML = '<p class="msj">' + esc(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Bilgi alınamadı.") + "</p>"; return; }
      HEP = one(j.liste.filter(function (t) { return TUR[t.tur]; }), CZ); eskiVar = !kopya && !!j.eski; yaz();
      if (!kopya && HEP.some(function (t) { return !t.gor; })) post({ op: "talepIsle", islem: "hepsiGor", gorevsiz: 1, mesajsiz: 1, k: LSg("hp_key") }).then(function (r) { if (r && r.ok) sayiYaz(0); }, function () {});
    };
    /* liste açılınca özetler görülmüş sayılır; bu açılışta yine koyu durur. Eksik olan arkadan alınır */
    raporGor(); raporTazele().then(function (d2) { if (!d2 || !d.isConnected) return; var ESK = {}; RP.forEach(function (x) { ESK[x.gun] = x.gor; }); RP = raporSatir(); RP.forEach(function (x) { if (x.gun in ESK) x.gor = ESK[x.gun]; }); raporGor(); yaz(); });
    var bitti = false, sk = saklanan(), cz = cozumler(), yn = sekmeSaat(K.t);
    if (sk) goster([{ liste: sk }, {}], true);
    if (sk) cz.then(function (c) { if (!bitti) goster([{ liste: saklanan() || sk }, c], true); });
    Promise.all([post({ op: "talepListe", k: LSg("hp_key") }), cz]).then(function (s) { bitti = true; if (yn) yn.remove(); goster(s); }, function () {
      bitti = true; if (yn) yn.remove(); var y = "Bağlantı kurulamadı. ";
      if (sk) ic.insertAdjacentHTML("afterbegin", '<p class="msj" style="margin:10px 8px 0">' + y + "Son kayıtlar gösteriliyor.</p>"); else ic.innerHTML = '<p class="msj">' + y + "İnternetinizi kontrol edip tekrar deneyin.</p>";
    });
  }
  (function () {
    var p = document.getElementById("panoBtn"); if (!p) return;
    zil = p; zil.insertAdjacentHTML("beforeend", "<i hidden></i>");   /* dokunma ve basılı tutma index.html'de: HPYon.zil */
    sayiYaz(0);
    sayiAl(); setInterval(sayiAl, 180000);
    /* telefon bildirimine dokununca: ana ekran açılırken kişinin yerlerine yönlenince adresin sonu silinir; index.html başta hp_bld_ac'a yazar, sayfa yerleşince (4 sn) silinir */
    var bld = location.hash === "#bildirim"; try { bld = bld || !!sessionStorage.getItem("hp_bld_ac"); setTimeout(function () { sessionStorage.removeItem("hp_bld_ac"); }, 4000); } catch (e) {}
    if (bld) { try { if (location.hash === "#bildirim") history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {} bildirimler(null, true); }
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) {
      var m = e.data && e.data.hpBildirim; if (m === "say") sayiAl(); else if (m === "ac") bildirimler(null, true);
    });
    setTimeout(pushKendi, 2500);
    document.addEventListener("visibilitychange", function () { if (document.hidden) return; pushKendi(); if (Date.now() - sayT > 30000) sayiAl(); });
  })();

  /* Yayınlanan bir değişikliğin bu cihazda fiilen aktif olup olmadığını gösterir: sayfanın telefonda saklanan
     kopyası (force-cache) ile sunucudaki en taze hâli (reload) karşılaştırılır; aynıysa güncel, farklıysa yeni
     bir sürüm henüz yansımamış demektir (GitHub Pages/servis çalışanı gecikmesi birkaç dakika sürebilir). */
  function surumDenetle(sonuc) {
    var u = location.href.split("#")[0];
    Promise.all([
      fetch(u, { cache: "force-cache" }).then(function (r) { return r.text(); }),
      fetch(u, { cache: "reload" }).then(function (r) { return r.ok ? r.text() : null; })
    ]).then(function (s) { sonuc(s[1] == null ? null : s[0] === s[1]); }).catch(function () { sonuc(null); });
  }
  /* ---------- uygulamaya davet ----------
     Yazı kişinin kendi yerlerini açan linkle hazır gelir (Hatimyeral: davet_); göndermek yöneticinin elindedir. Kime gönderildiği yalnız bu cihazda durur: hp_davet { isim: zaman } */
  function davetler() { try { return JSON.parse(LSg("hp_davet") || "{}") || {}; } catch (e) { return {}; } }
  /* "Aracı (Okuyucu)" yazılan yer okuyucunun kendi adıyla aranır */
  function davetAd(ad) { var m = /\(([^()]+)\)\s*$/.exec(ad || ""); return fold(m && m[1].trim().length > 2 ? m[1] : ad); }
  function davetEt(ad, bitti) {
    var yaz = function (t) { return "Selamün aleyküm.\nHatimdeki yerinizi artık telefonunuzdan açıp okuyabilir, elinizdeki Kur'an'dan okuduysanız “Okudum” diye işaretleyebilirsiniz.\n" + (t ? "Bu link doğrudan sizin yerinizi açar:\n" : "Bu linke dokunup adınızı yazmanız yeterli:\n") + location.origin + location.pathname + (t ? "?t=" + t : "") + "\nAllah kabul etsin."; };
    var tel = post({ op: "davet", ad: ad, k: LSg("hp_key") }).then(function (j) { if (!j || !j.ok) throw 0; return { tel: telNo(j.tel), kimin: j.kimin, metin: yaz(/^[\w-]{4,64}$/.test(j.t || "") ? j.t : "") }; }).catch(function () { return { tel: "", hata: 1 }; });
    mesajKutusu(ad, [["Davet", yaz("")]], 0, tel, 0, function () { var D = davetler(); D[fold(ad)] = Date.now(); LSs("hp_davet", JSON.stringify(D)); if (bitti) bitti(); });
  }
  /* ---------- "Bugün" bölümü: günün hareketleri, hatimlerin durumu, kişiler ----------
     Son bilgiler telefonda saklanır (hp_istat): sayfa hemen açılır, arkadan yenilenir. */
  var HTM = [["kuran", "Dönerli Kur'an"], ["kuran30", "Aylık Kur'an"], ["kuranhf", "Haftalık Kur'an"], ["ucaylar", "Üç Aylar"], ["cevsen", "Cevşen"], ["hizbk", "Hizbü'l-Kur'an"]];
  function ramazanda(t) {
    try { var n = t ? new Date(t) : new Date(), g = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5); var L = HPBild.diniGunler(g - 60, g).filter(function (x) { return x.kod === "ram" || x.kod === "sev"; }); return !!L.length && L[L.length - 1].kod === "ram"; } catch (e) { return false; }
  }
  /* hatmin okuma süresi: günlük / Cuma'dan Cuma'ya / ayın 1'inden → [başlangıç, adı] */
  function sure(p, t) {   /* t: başka bir günün hesabı (ms) */
    var d = t ? new Date(t) : new Date(); d.setHours(0, 0, 0, 0);
    if (p === "kuran30") { d.setDate(1); return [+d, "bu ay"]; }
    if (p === "kuranhf" || (p === "kuran" && !ramazanda(t))) { d.setDate(d.getDate() - (d.getDay() + 2) % 7); return [+d, "bu hafta"]; }
    return [+d, "bugün"];
  }
  /* bir yerdeki kişiler: "Ali / Veli" iki kişidir (sunucu ayrı ayrı verir: y.p) */
  function yerKisi(y) {
    if (!y.ad) return [];
    if (y.p) return y.p;
    var L = String(y.ad).split(/\s*[\/#]\s*|\s+-\s+/).map(function (x) { return x.trim(); }).filter(function (x) { return x && x.charAt(0) !== "("; });
    return L.map(function (a) { return { ad: a, tel: y.tel, son: y.son, bu: y.bu }; });
  }
  /* hatimBilgi → sayfanın kullandığı kısa biçim (telefon numarası değil, var/yok) */
  function ozetle(j) {
    return (j.gruplar || []).map(function (g) { var L = []; g.yerler.forEach(function (y) { yerKisi(y).forEach(function (k) { L.push({ ad: k.ad, tel: k.tel ? 1 : 0, son: k.son || 0, bu: k.bu, yer: y.yer, cz: y.cz, yr: y.yr, sy: y.sy }); }); });
      return { t: g.toplam, d: g.dolu, b: g.baslik || "", y: L, g: j.bugun }; });
  }
  function istatistik() {
    var SK = sekme("bugun"), d = SK.p, gv = d.querySelector(".gv"), ic; if (!SK.yeni) return;
    var V = {}, acik = "", htAcik = false, acKisi = "", acYer = "", acNot = "", acMesgul = false, hata = 0, kal = HTM.length + 3;
    try { V = JSON.parse(LSg("hp_istat") || "{}") || {}; } catch (e) {}
    if (!V.L) V.L = saklanan();
    gv.innerHTML = '<div class="ic"></div>'; ic = gv.firstChild;
    var yn = sekmeSaat(SK.t);
    function yaz() {
      var bg = gunu(Date.now()), h = "", K = {}, ky = gv.scrollTop;
      /* L: [isim, küçük ek]; dokununca bölüm kart gibi açılır (öteki kapanır), isme dokununca ayrıntısı altta görünür */
      function satir(id, im, ad, L, yazi) {
        h += '<button type="button" class="ks' + (acik === id && L.length ? " acik" : "") + '" data-s="' + id + '"' + (L.length ? ' aria-expanded="' + (acik === id) + '"' : " disabled") + '>' + simge(im) + '<span class="n">' + ad + (yazi ? "<small>" + yazi + "</small>" : "") + '</span><span class="sy">' + L.length + "</span></button>";
        if (L.length) h += '<div class="isA"' + (acik === id ? "" : " hidden") + ">" + L.map(function (x) { return '<button type="button" data-k="' + esc(x[0]) + '"' + (x[2] ? ' data-a="' + x[2] + '"' : "") + ">" + esc(x[0]) + (x[1] ? " <small>" + esc(x[1]) + "</small>" : "") + "</button>"; }).join("") + "</div>";
      }
      if (V.L) {
        var B = V.L.filter(function (t) { return gunu(t.t) === bg; }), gun = function (tur) {
          var G = {}, S = []; B.forEach(function (t) { if (turu(t) !== tur || !t.isim) return; var k = fold(t.isim); if (G[k]) { if (tur !== "giris") G[k].n++; } else S.push(G[k] = { ad: t.isim, n: 1, ne: baskaGun(t) }); });
          return S.map(function (x) { return [x.ad, x.n > 1 ? x.n + " yer" : x.ne]; });
        }, say = function (tur) { return B.filter(function (t) { return turu(t) === tur; }).length; }, alan = say("kayit"), birakan = say("birak");
        satir("giris", "👋", "Uygulamaya giren", gun("giris")); satir("okudum", "✓", "Okudum diyen", gun("okudum"));
        h += '<button type="button" class="ks" data-yer' + (alan + birakan ? "" : " disabled") + '>' + simge("🆕") + '<span class="n">Yer alan ve bırakan' + (alan + birakan ? "<small>" + [alan ? alan + " yer alındı" : "", birakan ? birakan + " yer bırakıldı" : ""].filter(Boolean).join(", ") + "</small>" : "") + '</span><span class="sy">' + (alan + birakan ? alan + birakan + " ›" : 0) + "</span></button>";
      }
      var HH = "", hs = 0;
      HTM.forEach(function (x) {
        var j = V[x[0]]; if (!j) return;
        var s = sure(x[0]), top = 0, dolu = 0, M = {}, n = 0, o = 0;
        j.forEach(function (g) { top += g.t || 0; dolu += g.d || 0; g.y.forEach(function (k) {
          var a = fold(k.ad); if (!a) return; 
          /* bu: işaretin ait olduğu güne göre (günü gelmeden basılan da sayılır); eski sunucuda ya da saklanan eski bilgide basıldığı ana bakılır */
          M[a] = M[a] || (k.bu != null && g.g === gunu(Date.now()) ? k.bu > 0 : (k.son || 0) >= s[0]);
          var e = K[a] = K[a] || { ad: k.ad, n: 0, son: 0, bek: [] }; e.n++; if (k.tel) e.tel = 1; e.son = Math.max(e.son, k.son || 0); }); });
        Object.keys(M).forEach(function (a) { n++; if (M[a]) o++; else K[a].bek.push(x[1]); });
        if (!n && !top) return;
        var yz = j[0] && j[0].oz ? j[0].oz : dolu + "/" + top + " dolu" + (top > dolu ? " · " + (top - dolu) + " boş" : "");
        hs++; HH += '<button type="button" class="ks" data-h="' + x[0] + '"><span class="n">' + esc(x[1]) + "<small>" + yz + " · " + n + ' kişi</small><span class="cb"><i style="width:' + (n ? Math.round(o / n * 100) : 0) + '%"></i></span></span><span class="o">✓ ' + o + "/" + n + "<br>" + s[1] + '</span><span class="sy">›</span></button>';
      });
      if (V.sahsi) { var so = V.sahsi.filter(sahsiOkudu).length, sn = V.sahsi.length;
        hs++; HH += '<button type="button" class="ks" data-sahsi><span class="n">Şahsî Kur\'an<small>' + (sn ? sn + " kişi" : "Henüz kimse görünmüyor") + '</small><span class="cb"><i style="width:' + (sn ? Math.round(so / sn * 100) : 0) + '%"></i></span></span><span class="o">✓ ' + so + "/" + sn + '<br>bugün</span><span class="sy">›</span></button>'; }
      /* Hatimler açılır düğmesi: ötekilerden ayrı açılıp kapanır (uzun liste kapanınca sayfa kaymasın) */
      if (HH) HH = '<div class="ls htL"><button type="button" class="ks' + (htAcik ? " acik" : "") + '" data-ht aria-expanded="' + htAcik + '">' + simge("📖") + '<span class="n">Hatimler<small>Dolu yerler ve okuma durumu</small></span><span class="sy">' + hs + '</span></button><div class="htA"' + (htAcik ? "" : " hidden") + ">" + HH + "</div></div>";
      /* yeri kendisinde dururken başkasına da verilebilen yerler (Üç Aylar panosu: "İsteyene de ver"); eski sunucu bu bilgiyi göndermez, bölüm çıkmaz */
      var AC = V.ucaylar && V.ucaylar[0] && V.ucaylar[0].ac;
      if (AC) {
        var gl = h, syf = function (n) { return String(n).replace(".", ",") + " sayfa"; }, durum = function (x) { return x.kalan >= x.sayfa ? "" : x.kalan > 0 ? syf(x.kalan) + " boşta" : "boşta yer kalmadı"; };
        h = '<div class="ls htL">';
        satir("acik", "🆕", "Başkalarının alımına açılan yerler", AC.L.map(function (x) { return [x.ad, x.yer + (x.yer.indexOf("sayfa)") < 0 ? ", " + syf(x.sayfa) : "") + (x.alan.length ? " · " + x.alan.join(", ") + " aldı" : "") + (x.kalan < x.sayfa && x.kalan > 0 ? ", " + durum(x) : ""), x.iv ? x.iv.join("-") : ""]; }), AC.L.length ? "Üç Aylar · toplam " + syf(AC.sayfa) + ", " + (durum(AC) || "hepsi boşta") : "Açılan yer yok");
        HH += h + (acNot ? '<p class="msj" role="status" style="margin:10px 12px">' + esc(acNot) + "</p>" : "") + "</div>"; h = gl;
      }
      var A = Object.keys(K).map(function (a) { return K[a]; }).sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
      var genc = '<button type="button" class="ks" data-genc>' + simge("🌱") + '<span class="n">Gençler<small>Tahminî okuma takibi</small></span><span class="sy">›</span></button>';
      /* üst kart: günün satırları tek listede; takip isteyen bilgi başta durur */
      var gunluk = h; h = '<div class="ls">';
      if (A.length) satir("bekle", "⏰", "Henüz Okudum demeyen", A.filter(function (e) { return e.bek.length; }).map(function (e) { return [e.ad, e.bek.join(", ")]; }), "Günlük, haftalık ya da aylık süresi içinde");
      h += gunluk + genc + "</div>" + HH;
      if (A.length) {
        h += '<h4>Hatimde yeri olanlar</h4><div class="ls">';
        satir("hepsi", "👥", "Yeri olan kişi", A.map(function (e) { return [e.ad]; }), "Hatimden yer alanlar; uygulamayı yüklememiş olabilir");
        satir("cok", "📚", "Birden çok yeri olan", A.filter(function (e) { return e.n > 1; }).sort(function (a, b) { return b.n - a.n; }).map(function (e) { return [e.ad, e.n + " yer"]; }));
        satir("hic", "💤", "Hiç Okudum kaydı olmayan", A.filter(function (e) { return !e.son; }).map(function (e) { return [e.ad]; }));
        satir("tel", "📵", "Telefonu kayıtlı olmayan", A.filter(function (e) { return !e.tel; }).map(function (e) { return [e.ad]; }));
        h += "</div>";
      }
      /* uygulamayı kimler, nasıl açıyor (Hatimyeral.gs: kullanan_); eski sunucu göndermez, bölüm çıkmaz */
      if (V.kul) {
        var kl = function (y) { return V.kul.filter(function (x) { return x.y === y; }).map(function (x) { return [x.ad, x.v ? "sürüm " + x.v : ""]; }); };
        h += '<h4>Uygulamayı kullananlar</h4><div class="ls">';
        satir("kulp", "📲", "Android uygulamasını yükleyen", kl("p"), "Son 90 günde girenler");
        satir("kula", "📌", "Ana ekranına ekleyen", kl("a"), "iPhone ya da Chrome ile eklenen simge");
        satir("kult", "🌐", "Yalnız tarayıcıdan giren", kl("t"));
        /* hatimde yeri olup son 90 günde uygulamaya hiç girmeyen: isme dokununca "Davet et"; davet edilen sona geçer */
        if (A.length && V.kul.length) {
          var GR = {}, DV = davetler(); V.kul.forEach(function (x) { GR[davetAd(x.ad)] = 1; });
          satir("girmez", "✉️", "Uygulamaya hiç girmeyen", A.filter(function (e) { return !GR[davetAd(e.ad)]; }).map(function (e) { var z = DV[fold(e.ad)]; return [e.ad, z ? "davet edildi, " + tarih(z) : "", "", z || 0]; }).sort(function (a, b) { return a[3] - b[3]; }), "Hatimde yeri var, son 90 günde girişi yok; isme dokunup davet edin");
        }
        if (kl("").length) satir("kulb", "⏳", "Henüz belli olmayan", kl(""), "Uygulamaya bir daha girince belli olur");
        h += "</div>";
      }
      if (!kal && hata) h = '<p class="msj" style="margin:0 8px 12px">' + (hata === 2 ? "Panoların şifresi kabul edilmedi." : "Bazı bilgiler alınamadı." + (h ? " Son kayıtlar gösteriliyor." : " İnternetinizi kontrol edip tekrar deneyin.")) + "</p>" + h;
      ic.innerHTML = (h || '<p class="msj">Yükleniyor…</p>');
      if (acKisi) { var kb = [].filter.call(ic.querySelectorAll(".isA:not([hidden]) [data-k]"), function (b) { return b.getAttribute("data-k") === acKisi && (b.getAttribute("data-a") || "") === acYer; })[0]; if (kb) detayAc(ic, kb, acKisi, ayrinti(acKisi)); else acKisi = ""; }
      gv.scrollTop = ky;
    }
    var saat = function (t) { var x = new Date(t); return ("0" + x.getHours()).slice(-2) + ":" + ("0" + x.getMinutes()).slice(-2); };
    /* açık bölüme göre: bugünkü hareketler (saat · yer); girenlerde ve kişi listelerinde bütün yerleri */
    function ayrinti(ad) {
      var h = "", a = fold(ad), bg = gunu(Date.now());
      if (/^(giris|okudum)$/.test(acik)) (V.L || []).forEach(function (t) {
        if (gunu(t.t) !== bg || turu(t) !== acik || !t.isim || fold(t.isim) !== a) return;
        var gy = acik === "giris" ? (t.cikis ? saat(t.t) + "–" + saat(t.cikis) : saat(t.t)) : saat(t.t);
        var sn = t.sn || 0, sure = sn >= 60 ? Math.round(sn / 60) + " dk" : (sn || 1) + " sn";
        var gs = acik === "giris" ? (t.cikis ? "Ana ekranda " + sure : "Uygulamaya girdi") : esc(t.yer || "") + (baskaGun(t) ? " · " + baskaGun(t) : "");
        h += "<p><b>" + gy + "</b><span>" + gs + "</span></p>";
      });
      if (acik === "girmez") h = '<div class="gH" style="margin-bottom:10px"><button type="button" data-davet="' + esc(ad) + '">✉️ ' + (davetler()[a] ? "Yeniden davet et" : "Davet et") + "</button></div>";
      return acik === "okudum" ? h : acikDugme(acikBul()) + h + yerSatir(yerleri(V, ad));
    }
    /* alıma açılan yerin düğmeleri (Hatimyeral.gs: acikYer_); aralığı göndermeyen eski sunucuda çıkmaz */
    function acikBul() { var A = acik === "acik" && V.ucaylar && V.ucaylar[0] && V.ucaylar[0].ac; return A && acYer ? A.L.filter(function (x) { return x.ad === acKisi && x.iv && x.iv.join("-") === acYer; })[0] : null; }
    function acikDugme(x) {
      if (!x) return "";
      var ds = acMesgul ? " disabled" : "";
      return '<h4>Alıma açılan yer: ' + esc(x.yer) + '</h4><div class="gH"><button type="button" data-ay="kapat"' + ds + ">Alımı iptal et</button>" +
        (x.ben === 2 ? "" : x.ben ? '<button type="button" disabled>✓ Sizin hesabınızda da var</button>' : '<button type="button" data-ay="bana"' + ds + ">Benim hesabıma da geçir</button>") +
        (x.ben === 2 || x.gecici == null ? "" : '<button type="button" data-ay="devral"' + ds + ">Biri alana kadar bende dursun</button>") +
        '<button type="button" data-ay="sil"' + ds + ">" + (x.ben === 2 ? "Hesabımdan sil" : "Onun hesabından sil") + "</button></div>" + (x.gecici ? "<p><span>Biri alana kadar sizin yerlerinizde duruyor; alan olunca kendiliğinden çıkar.</span></p>" : "") + "<h4>Bütün yerleri</h4>";
    }
    function acikIslem(is) {
      var x = acikBul(); if (!x || acMesgul) return;
      var kim = "“" + x.ad + "”", bn = ben();
      if ((is === "bana" || is === "devral") && !bn.ad) { acNot = "Önce okuma uygulamasında kendi adınızla giriş yapın."; return yaz(); }
      var S = {
        kapat: [x.yer + " artık başkasına verilmesin mi? Yer " + kim + " kişisinde kalır." + (x.alan.length ? " Daha önce alanların (" + x.alan.join(", ") + ") yeri değişmez." : ""), "Alımı iptal et", "✓ Alım iptal edildi: " + x.ad + ", " + x.yer],
        bana: [x.yer + ", “" + bn.ad + "” adıyla sizin Üç Aylar yerlerinize de eklensin mi? Yer " + kim + " kişisinde de kalır; siz aldığınız için başkasına önerilmez.", "Benim hesabıma da geçir", "✓ Sizin hesabınıza da eklendi: " + x.yer],
        devral: [x.yer + ", " + kim + " hesabından çıkıp sizin yerlerinize geçsin mi? Yer boşta sayılır, isteyene önerilir; biri alınca sizden kendiliğinden çıkar." + " Kendisine haber gitmez.", "Bende dursun", "✓ Biri alana kadar sizde: " + x.yer],
        sil: [x.yer + ", " + kim + " hesabından silinsin mi? Yer okuma uygulamasından kalkar, kendisine haber gitmez. " + (x.kalan > 0 ? "Bu yer" + (x.kalan < x.sayfa ? "in bir kısmı" : "") + " başka kimsede olmadığı için boşa çıkar" + (x.ben ? "." : "; kendiniz okuyacaksanız önce “Benim hesabıma da geçir”e dokunun.") : "Yer, alan kişide kalır."), "Sil", "✓ Hesabından silindi: " + x.ad + ", " + x.yer]
      }[is];
      soru(S[0], S[1], function () {
        acMesgul = true; acNot = "Kaydediliyor…"; yaz();
        post({ op: "acikYer", islem: is, ad: x.ad, iv: x.iv, kim: bn, k: LSg("hp_key") }).then(function (j) {
          if (!j || !j.gruplar) { acNot = j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Kaydedilemedi."; return; }
          hatimKoy("ucaylar", j); acNot = j.uyari || S[2]; istSakla();
        }, function () { acNot = "Bağlantı kurulamadı. Yapılıp yapılmadığını görmek için sayfayı yeniden açın."; }).then(function () { acMesgul = false; tazele(); });
      });
    }
    basiliTut(ic, function (t) { var b = t.closest("[data-k]"); return b && b.getAttribute("data-k"); });
    ic.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-kart")) return kisiKarti(b.getAttribute("data-kart"));
      if (b.hasAttribute("data-davet")) return davetEt(b.getAttribute("data-davet"), function () { acKisi = ""; tazele(); });
      if (b.hasAttribute("data-ay")) return acikIslem(b.getAttribute("data-ay"));
      if (b.hasAttribute("data-k")) { var ad = b.getAttribute("data-k"); acYer = b.getAttribute("data-a") || ""; if (acik === "acik") acKisi = ad; acKisi = detayAc(ic, b, ad, ayrinti(ad)) ? ad : ""; return; }
      if (b.hasAttribute("data-yer")) return bildirimler({ t: "yer", g: gunu(Date.now()) });
      if (b.hasAttribute("data-genc")) return gencler();
      if (b.hasAttribute("data-sahsi")) return sahsiSayfa();
      if (b.hasAttribute("data-ht")) { htAcik = !htAcik; yaz(); return; }
      var p = b.getAttribute("data-h"), s = b.getAttribute("data-s");
      if (p) return hatimSayfa(p, HTM.filter(function (x) { return x[0] === p; })[0][1] + " Hatmi");
      if (s && b.nextElementSibling) { acik = acik === s ? "" : s; acKisi = ""; acNot = ""; yaz(); }
    };
    function istSakla() { var y = {}; HTM.forEach(function (x) { if (V[x[0]]) y[x[0]] = V[x[0]]; }); if (V.sahsi) y.sahsi = V.sahsi; if (V.kul) y.kul = V.kul; LSs("hp_istat", JSON.stringify(y)); }
    function bitti() { if (--kal === 0) { yn.remove(); istSakla(); } tazele(); }
    /* parmak ekrandayken liste yeniden çizilmez (dokunulan satır silinip dokunma kaybolmasın); parmak kalkınca çizilir */
    var basili = false, bekleyen = false;
    function tazele() { if (basili) { bekleyen = true; return; } bekleyen = false; if (d.isConnected) yaz(); }
    ic.addEventListener("pointerdown", function () { basili = true; });
    ["pointerup", "pointercancel"].forEach(function (t) { SK.k.addEventListener(t, function () { setTimeout(function () { basili = false; if (bekleyen) tazele(); }, 60); }); });
    function al(govde, f) {
      govde.k = LSg("hp_key");
      post(govde).then(function (j) { if (!j || j.error) { hata = j && j.error === "auth" ? 2 : hata || 1; return; } f(j); }, function () { hata = hata || 1; }).then(bitti);
    }
    yaz();
    al({ op: "talepListe" }, function (j) { V.L = j.liste || []; });
    post({ op: "talepListe", kullanan: 1, k: LSg("hp_key") }).then(function (j) { if (j && Array.isArray(j.kullanan)) V.kul = j.kullanan; }, function () {}).then(bitti);   /* eski sunucu bu alanı göndermez */
    post({ op: "sahsiListe", k: LSg("hp_key") }).then(function (j) { if (j && Array.isArray(j.L)) V.sahsi = j.L; }, function () {}).then(bitti);   /* yeni sunucu gelene kadar satır çıkmaz, hata yazılmaz */
    HTM.forEach(function (x) { al({ op: "hatimBilgi", pano: x[0], kim: x[0] === "ucaylar" ? ben() : undefined }, function (j) { hatimKoy(x[0], j); }); });
    function ben() { return { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "" }; }
    function hatimKoy(p, j) {
      V[p] = ozetle(j);
      if (j.acik) V[p][0].ac = j.acik;
      if (j.ozet) V[p][0].oz = j.ozet.tamCuz + " dolu · " + j.ozet.kismiCuz.length + " kısmen · " + j.ozet.bosCuz.length + " boş cüz";
    }
  }

  /* ---------- Kişiye mesaj ve arama (Gençler ve Bildirimler) ---------- */
  function telNo(t) { var x = String(t || "").replace(/\D/g, ""); if (x.indexOf("0090") === 0) x = x.slice(4); else if (x.indexOf("90") === 0 && x.length >= 12) x = x.slice(2); if (x.charAt(0) === "0") x = x.slice(1); return x.length === 10 ? x : ""; }
  /* Takipteki kişilere yazılan mesajların taslakları: yönetici kendi yazısını adıyla saklar; tek kişilik kutuda da "Hepsine mesaj"da da çıkar. Yalnız bu cihazda durur.
     o: { H: hazır yazılar, n: seçili hazır yazı, yer: hazır yazılar değiştirilebiliyorsa sayfanın adı (hazirlar), al(): kutudaki yazı, koy(yazı) } → { ust: seçme düğmeleri, alt: saklama düğmeleri, degisti(): kutuya yazılınca } */
  var TSK = "hp_genc_taslak";
  function taslaklar() { try { var L = JSON.parse(LSg(TSK) || "[]"); return Array.isArray(L) ? L.filter(function (x) { return x && typeof x.ad === "string" && typeof x.m === "string"; }) : []; } catch (e) { return []; } }
  /* Yöneticinin değiştirip kaydettiği hazır yazılar: { "sayfa|düğme adı": yazı }. H: [[düğme adı, yazı, 1: değiştirilemez]] → aynı liste, kayıtlı yazılarla; [3] ilk hâli */
  var HZR = "hp_hazir_mesaj";
  function hazirKayit() { try { var K = JSON.parse(LSg(HZR) || "{}"); return K && typeof K === "object" ? K : {}; } catch (e) { return {}; } }
  function hazirlar(yer, H) { var K = hazirKayit(); return H.map(function (x) { var m = K[yer + "|" + x[0]]; return [x[0], !x[2] && typeof m === "string" ? m : x[1], x[2], x[1]]; }); }
  function taslakKutu(o) {
    var ust = document.createElement("div"), alt = document.createElement("div"), sec = o.n || 0, yeni = false, not = "";   /* sec: hazır yazının sırası ya da taslağın adı */
    ust.className = "gH tsU"; alt.className = "tsA";
    var bul = function (ad) { return taslaklar().filter(function (x) { return x.ad === ad; })[0]; };
    var koy = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { not = "⚠ Telefonun hafızası dolu, saklanamadı."; return false; } };
    var sakla = function (L) { return koy(TSK, L); };
    var hazir = function (i) { var x = o.yer && typeof i === "number" && o.H[i]; return x && !x[2] ? x : null; };   /* değiştirilebilen hazır yazı */
    var hazirSakla = function (x, m) { var K = hazirKayit(), a = o.yer + "|" + x[0]; if (m === x[3]) delete K[a]; else K[a] = m; if (!koy(HZR, K)) return false; x[1] = m; return true; };
    /* seçili yazının üstüne kaydeder */
    function kaydet() {
      var m = o.al(), h = hazir(sec), L = taslaklar();
      if (!h) L.forEach(function (x) { if (x.ad === sec) x.m = m; });
      if (h ? hazirSakla(h, m) : sakla(L)) { yeni = false; not = "✓ “" + (h ? h[0] : sec) + "” kaydedildi"; }
      ciz();
    }
    function ciz() {
      var T = taslaklar(), t = typeof sec === "string" && bul(sec), h = hazir(sec);
      ust.innerHTML = o.H.map(function (x, i) { return '<button type="button" data-m="' + i + '" aria-pressed="' + (sec === i) + '">' + esc(x[0]) + "</button>"; }).join("") + T.map(function (x) { return '<button type="button" data-t="' + esc(x.ad) + '" aria-pressed="' + (sec === x.ad) + '">📝 ' + esc(x.ad) + "</button>"; }).join("");
      alt.innerHTML = (yeni ? '<input class="ara" maxlength="40" placeholder="Taslağın adı" aria-label="Taslağın adı" autocomplete="off"><div class="gH"><button type="button" data-tamam aria-pressed="true">Sakla</button><button type="button" data-vaz>Vazgeç</button></div>' :
        '<div class="gH">' + (t || h ? '<button type="button" data-kaydet>💾 Kaydet</button>' : "") + '<button type="button" data-yeni>＋ ' + (t || h ? "Yeni taslak" : "Taslak olarak sakla") + "</button>" + (t ? '<button type="button" data-sil>🗑 Sil</button>' : h && h[1] !== h[3] ? '<button type="button" data-ilk>↺ İlk hâli</button>' : "") + "</div>") + '<small role="status"' + (/^✓/.test(not) ? ' class="ok"' : "") + ">" + esc(not) + "</small>";
      var i = alt.querySelector("input"); if (i) i.onkeydown = function (e) { if (e.key === "Enter") { e.preventDefault(); tamam(); } };
      durum();
    }
    /* saklanacak bir şey yoksa düğmeler sönük durur */
    function durum() {
      var m = o.al(), t = typeof sec === "string" && bul(sec), h = hazir(sec), k = alt.querySelector("[data-kaydet]"), y = alt.querySelector("[data-yeni]");
      if (k) k.disabled = !m.trim() || (h ? h[1] : t ? t.m : m) === m; if (y) y.disabled = !m.trim();
    }
    function tamam() {
      var ad = alt.querySelector("input").value.trim().replace(/\s+/g, " "), L = taslaklar(), n = alt.querySelector("small"), m = o.al();
      if (!ad) { n.textContent = "Taslağa bir ad yazın."; return; }
      if (!m.trim()) { n.textContent = "Mesaj boş."; return; }
      /* aynı adda yazı varsa onun yerine konur; hazır yazı kişiye göre hazırlanıyorsa ("yer" yok) değiştirilemez */
      var v = L.filter(function (x) { return fold(x.ad) === fold(ad); })[0], i = o.H.findIndex(function (x) { return fold(x[0]) === fold(ad); });
      if (!v && i > -1 && !hazir(i)) { n.textContent = "Bu ad hazır mesajın adı, başka bir ad yazın."; return; }
      if (v || i > -1) { return soru("“" + (v ? v.ad : o.H[i][0]) + "” adında bir mesaj var. Yerine bu yazı kaydedilsin mi?", "Kaydet", function () { sec = v ? v.ad : i; kaydet(); }); }
      if (L.length >= 30) { n.textContent = "En çok 30 taslak saklanabilir. Önce birini silin."; return; }
      L.push({ ad: ad, m: m }); if (sakla(L)) { sec = ad; yeni = false; not = "✓ Saklandı"; ciz(); } else n.textContent = not;
    }
    ust.onclick = function (e) {
      var b = e.target.closest("button"), t; if (!b) return; e.stopPropagation(); not = ""; yeni = false;
      if (b.hasAttribute("data-m")) { sec = +b.getAttribute("data-m"); o.koy(o.H[sec][1]); } else { t = bul(b.getAttribute("data-t")); if (t) { sec = t.ad; o.koy(t.m); } }
      ciz();
    };
    alt.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; e.stopPropagation(); not = "";
      if (b.hasAttribute("data-tamam")) return tamam();
      if (b.hasAttribute("data-yeni")) { yeni = true; ciz(); alt.querySelector("input").focus(); return; }
      if (b.hasAttribute("data-vaz")) yeni = false;
      if (b.hasAttribute("data-kaydet")) return kaydet();
      if (b.hasAttribute("data-ilk")) { var h = hazir(sec); return soru("“" + h[0] + "” mesajı ilk hâline dönsün mü?", "İlk hâli", function () { if (hazirSakla(h, h[3])) { not = "✓ İlk hâline döndü"; o.koy(h[1]); } ciz(); }); }
      if (b.hasAttribute("data-sil")) { var ad = sec; return soru("“" + ad + "” taslağı silinsin mi?", "Sil", function () { if (sakla(taslaklar().filter(function (x) { return x.ad !== ad; }))) { sec = -1; not = "Taslak silindi; yazı kutuda duruyor."; } ciz(); }); }
      ciz();
    };
    ciz();
    return { ust: ust, alt: alt, degisti: function () { var n = alt.querySelector("small"); if (not) n.textContent = not = ""; durum(); } };
  }
  /* Yazı kutusu: yazı WhatsApp'ta ya da SMS'te hazır açılır, 📲 Uygulama ise doğrudan kişinin okuma uygulamasına gönderir (uygmesaj.js). H: [[düğme adı, hazır yazı]], tel: { tel, kimin } ya da bunu veren Promise; tas: taslaklar da çıksın (takipteki kişiler) */
  /* tel'in metin'i varsa (davet linki sonradan gelir) kutudaki yazı değiştirilmemişse yerine konur; gonderildi: davette, WhatsApp ya da SMS açılınca (davet edilen uygulamada olmadığı için 📲 çıkmaz) */
  function mesajKutusu(ad, H, n, tel, tas, gonderildi) {
    var t = "", s = document.createElement("div");
    s.className = "yonSoru"; s.innerHTML = '<div role="dialog" aria-label="Mesaj"><p><b>' + esc(ad) + "</b><br><small></small></p>" + '<textarea class="ara gM" rows="7" aria-label="Mesaj"></textarea><div class="d mkD"><button type="button" data-h>Vazgeç</button><a data-s>SMS</a><a class="ana" data-w target="_blank" rel="noopener">WhatsApp</a></div></div>';
    var ta = s.querySelector("textarea"), w = s.querySelector("[data-w]"), k = s.querySelector("[data-s]"), b = s.querySelector("p small");
    var baglan = function () { var m = encodeURIComponent(ta.value); w.href = "https://wa.me/" + (t ? "90" + t : "") + "?text=" + m; k.href = "sms:" + (t ? "+90" + t : "") + "?&body=" + m; };
    ta.value = H[n || 0][1];
    var ub = !gonderildi && window.HPUyg && HPUyg.dugme(ad, function () { return ta.value; }, function () { setTimeout(function () { s.remove(); }, 2200); }, { sor: soru, yaz: function (m) { b.textContent = m; } });
    if (ub) { ub.className = "ana"; w.parentNode.appendChild(ub); }
    var tk = tas ? taslakKutu({ H: H, n: n || 0, al: function () { return ta.value; }, koy: function (m) { ta.value = m; baglan(); } }) : null;
    if (tk) { ta.parentNode.insertBefore(tk.ust, ta); ta.parentNode.insertBefore(tk.alt, ta.nextSibling); }
    /* x: { tel, kimin: numara aracıya aitse adı, hata } */
    var geldi = function (x) { t = x.tel || ""; if (x.metin && ta.value === H[n || 0][1]) ta.value = x.metin; b.textContent = t ? (x.kimin ? "Telefon " + x.kimin + " adına kayıtlı olabilir." : "") : (x.hata ? "Telefonu alınamadı" : "Telefonu kayıtlı değil") + "; kişiyi WhatsApp'ta ya da SMS'te kendiniz seçersiniz."; baglan(); };
    ta.oninput = function () { baglan(); if (tk) tk.degisti(); }; baglan();
    if (tel && tel.then) { b.textContent = "Telefonu aranıyor…"; tel.then(geldi); } else geldi(tel);
    s.onclick = function (e) { var x = e.target.closest("button,a"); if (e.target === s || (x && x.hasAttribute("data-h"))) return s.remove(); if (x && x.matches(".d a")) { if (gonderildi) gonderildi(); setTimeout(function () { s.remove(); }, 300); } };
    document.body.appendChild(s);
  }
  /* Kişinin telefonu panoların rehberinden sorulur (Hatimyeral: kisiTel); numaralar yalnız bellekte durur, saklanmaz → { tel, kimin, hata } */
  var REHBER = {};
  function telefonu(ad) {
    var a = fold(ad);
    return REHBER[a] || (REHBER[a] = post({ op: "kisiTel", ad: ad, k: LSg("hp_key") }).then(function (j) { if (!j || !j.ok) throw 0; if (!j.tel) delete REHBER[a]; return { tel: telNo(j.tel), kimin: j.kimin }; }).catch(function () { delete REHBER[a]; return { tel: "", hata: 1 }; }));
  }
  /* Bildirimdeki kişi için 📞 Ara ve 💬 Mesaj düğmeleri; bul(): telefon aranmaya başlar (kayıt açılınca) */
  function kisiDugmeleri(t) {
    var d = document.createElement("div"), tel = null; d.className = "gH gA"; d.innerHTML = '<button type="button" disabled>📞 Ara</button><button type="button">💬 Mesaj</button>';
    d.bul = function () {
      if (tel) return tel;
      d.firstChild.textContent = "📞 Aranıyor…";
      return tel = telefonu(t.isim).then(function (x) {
        if (!x.tel) { d.firstChild.textContent = x.hata ? "📞 Alınamadı" : "📞 Telefonu yok"; tel = null; return x; }
        var a = document.createElement("a"); a.href = "tel:+90" + x.tel; a.textContent = "📞 Ara"; d.replaceChild(a, d.firstChild); return x;
      });
    };
    d.lastChild.onclick = function () {
      var S = "Selamün aleyküm.\n";
      mesajKutusu(t.isim, [["Hatırlatma", S + (t.tur === "talep" ? "Okuma uygulamasından gönderdiğiniz taleple ilgili yazıyorum.\n" : "Okuma uygulamasından bildirdiğiniz konuyla ilgili yazıyorum.\n")]], 0, d.bul());
    };
    return d;
  }

  /* ---------- Gençler: hepsine mesaj (SMS ve uygulama birden, WhatsApp sırayla) ----------
     WhatsApp toplu göndermeye izin vermez: sıradaki kişinin sohbeti yazı hazır açılır, Gönder'e yönetici basar. Kime açıldığı 6 saat hatırlanır.
     Her kişiye ayrı SMS, yöneticinin telefonundaki SMS Gateway (SMSGate) uygulamasından gider; istek panoların sunucusundan geçer (Hatimyeral: smsGecit_).
     Ayar panolardakiyle ortaktır (mesajlar.js: hpm_smsgate) ve yalnız bu cihazda durur. */
  var SGK = "hpm_smsgate";
  function sgAyar() { try { var a = JSON.parse(LSg(SGK) || "null"); return a && a.u && a.p ? a : null; } catch (e) { return null; } }
  function sgIstek(a, g) {
    return post(Object.assign({}, g, { op: "smsGecit", is: g.op, u: a.u, p: a.p, k: LSg("hp_key") })).then(function (j) {
      return j && j.error ? { ok: false, hata: j.error === "auth" ? "Sunucu henüz yenilenmedi; 10 dakika sonra tekrar deneyin." : String(j.error) } : j; });
  }
  /* metnin kaç SMS tutacağı: Türkçeye özgü harf (ş, ğ, ı, İ, ç…) varsa 70, yoksa 160 harf */
  function smsSay(m) { var u = /[^\x00-\x7fÇÖÜöüéèùìòÅåÄäÑñàßÆæØøÉ]/.test(m), n = m.length; return !n ? 0 : u ? (n <= 70 ? 1 : Math.ceil(n / 67)) : (n <= 160 ? 1 : Math.ceil(n / 153)); }
  /* K: [{ ad, tel, kimin, eks: okuması eksik mi }], H: [[düğme adı, hazır yazı]] */
  function topluSms(K, H) {
    H = hazirlar("genc", H);
    var d = katman("Hepsine mesaj"), gv = d.querySelector(".gv"), ic, sec = {}, D = {}, metin = H[0][1], tk, not = "", mesgul = false, bas = 0, ayar = !sgAyar(), form = null, zam = 0;
    var VAR = K.filter(function (k) { return k.tel; });
    var WAK = "hp_genc_wa", W = null, wa = null;   /* W: { z, a: { ad: 1 } }, wa: WhatsApp sırasındaki isimler */
    try { W = JSON.parse(LSg(WAK) || "null"); } catch (e) {} if (!W || !W.a || !(Date.now() - W.z < 216e5)) W = { z: Date.now(), a: {} };
    K.forEach(function (k) { sec[k.ad] = 1; });   /* telefonu kayıtlı olmayana yalnız uygulamadan gider. D: { numara: { s, e } } gönderilenlerin durumu */
    gv.innerHTML = '<div class="ic"></div>'; ic = gv.firstChild; document.body.appendChild(d);
    var DY = { sira: "⏳ telefonda sırada", git: "✓ gitti", yok: "⚠ gitmedi", bil: "❔ sonucu belli değil" };
    /* aynı numara iki kişide kayıtlıysa o numaraya tek SMS gider */
    function secili() { var T = {}; return VAR.filter(function (k) { if (!sec[k.ad] || T[k.tel]) return false; return T[k.tel] = 1; }); }
    function yaz() {
      var ky = gv.scrollTop, L = secili(), U = K.filter(function (k) { return sec[k.ad]; }), a = sgAyar(), h = "", eks = K.filter(function (k) { return k.eks; });
      h += '<h4>Mesaj</h4><textarea class="ara gM" rows="6" aria-label="Mesaj"></textarea><p class="tsN" data-boy></p>';
      h += '<h4>Kimlere</h4><div class="gH" style="margin:0 0 8px"><button type="button" data-hep="1">Hepsi</button>' + (eks.length && eks.length < K.length ? '<button type="button" data-hep="2">Okuması eksik olanlar</button>' : "") + '<button type="button" data-hep="0">Hiçbiri</button></div><div class="ls">' + K.map(function (k) {
        var alt = !k.tel ? "📵 Telefonu kayıtlı değil, yalnız uygulamadan gider" : (W.a[k.ad] ? "💬 WhatsApp'ta açıldı · " : "") + (D[k.tel] ? DY[D[k.tel].s] + (D[k.tel].e ? ": " + D[k.tel].e : "") : k.kimin ? "Telefon " + k.kimin + " adına kayıtlı olabilir" : ""); alt = alt.replace(/ · $/, "");
        return '<button type="button" class="ks" role="checkbox" aria-checked="' + !!sec[k.ad] + '" data-k="' + esc(k.ad) + '"><span class="tsK">' + (sec[k.ad] ? "✓" : "") + '</span><span class="n">' + esc(k.ad) + (alt ? "<small>" + esc(alt) + "</small>" : "") + "</span></button>"; }).join("") + "</div>";
      h += '<p class="tsN" role="status">' + esc(not) + '</p><div class="dg"><button type="button" class="ana" data-git' + (mesgul || !L.length || !a ? " disabled" : "") + ">✉️ SMS (" + L.length + ")</button><button type=\"button\" class=\"ana\" data-wa" + (mesgul || !L.length ? " disabled" : "") + ">💬 WhatsApp (" + L.length + ")</button>" + (window.HPUyg ? '<button type="button" class="ana" data-uyg' + (mesgul || !U.length ? " disabled" : "") + ">📲 Uygulama (" + U.length + ")</button>" : "") + "</div>" + waKutu();
      if (Object.keys(D).length) h += '<div class="gH" style="justify-content:center"><button type="button" data-bak' + (mesgul ? " disabled" : "") + ">↻ Gitti mi, bak</button></div>";
      h += '<div data-ayar></div>';
      ic.innerHTML = h;
      var ta = ic.querySelector("textarea"); ta.value = metin; ta.parentNode.insertBefore(tk.ust, ta); ta.parentNode.insertBefore(tk.alt, ta.nextSibling); ta.oninput = function () { metin = ta.value; boy(); tk.degisti(); var w = ic.querySelector("[data-waac]"); if (w && wa) w.href = "https://wa.me/90" + kisi(wa[0]).tel + "?text=" + encodeURIComponent(metin); }; boy();
      ic.querySelector("[data-ayar]").appendChild(ayar ? form || (form = ayarKutu()) : dugme());
      gv.scrollTop = ky;
    }
    function kisi(ad) { return VAR.filter(function (k) { return k.ad === ad; })[0]; }
    function waKutu() {
      if (!wa) return "";
      var k = kisi(wa[0]); if (!k) return '<p class="tsN">✓ WhatsApp sırası bitti.</p>';
      return '<div class="blA" style="white-space:normal;margin-top:12px;border:1px solid #d9ad3f;border-radius:14px"><b>Sıradaki: ' + esc(k.ad) + "</b>" + (wa.length > 1 ? " <small>(" + (wa.length - 1) + " kişi daha)</small>" : "") + '<br><small>Yazı hazır açılır; WhatsApp\'ta Gönder\'e basıp buraya dönün.</small><div class="gH gA"><a data-waac style="background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f" target="_blank" rel="noopener" href="' + esc("https://wa.me/90" + k.tel + "?text=" + encodeURIComponent(metin)) + '">💬 Aç</a><button type="button" data-waatla>Atla</button><button type="button" data-wason>Bitir</button></div></div>';
    }
    function boy() { var n = smsSay(metin); ic.querySelector("[data-boy]").textContent = n ? "SMS ile giderse kişi başına " + n + " SMS sayılır, hattınızın hakkından düşer." : "Mesaj boş."; }
    function dugme() { var w = document.createElement("div"); w.className = "gH"; w.style.justifyContent = "center"; w.innerHTML = '<button type="button" data-ayarac>⚙ SMS ayarı</button>'; return w; }
    function ayarKutu() {
      var a = {}, w = document.createElement("div"); try { a = JSON.parse(LSg(SGK) || "{}") || {}; } catch (e) {}
      w.innerHTML = '<h4>⚙ SMS ayarı</h4><p class="tsN">WhatsApp için gerekmez. SMS\'leri telefonunuzdaki <a href="https://sms-gate.app" target="_blank" rel="noopener">SMS Gateway</a> uygulaması gönderir. Programda Cloud Server\'ı açıp Start Service\'e dokunun; orada yazan kullanıcı adı ve şifreyi buraya girin. Bilgiler yalnız bu cihazda durur.</p>' +
        [["u", "Kullanıcı adı", "text"], ["p", "Şifre", "password"]].map(function (x) { return '<input class="ara" style="margin:0 0 8px" data-f="' + x[0] + '" type="' + x[2] + '" placeholder="' + x[1] + '" aria-label="' + x[1] + '" autocomplete="off" autocapitalize="off" spellcheck="false">'; }).join("") +
        '<p class="tsN" role="status"></p><div class="gH"><button type="button" data-kay>Dene ve kaydet</button></div>';
      w.querySelectorAll("[data-f]").forEach(function (i) { i.value = a[i.getAttribute("data-f")] || ""; });
      w.querySelector("[data-kay]").onclick = function (e) {
        e.stopPropagation(); var v = {}, b = this, n = w.querySelector("[role=status]"); w.querySelectorAll("[data-f]").forEach(function (i) { v[i.getAttribute("data-f")] = i.value.trim(); });
        if (!v.u || !v.p) { n.textContent = "İki kutuyu da doldurun."; return; }
        b.disabled = true; n.textContent = "Bağlanıyor…";
        sgIstek(v, { op: "dene" }).then(function (j) {
          b.disabled = false; if (!j || !j.ok) { n.textContent = "⚠ " + ((j && j.hata) || "Bağlanamadı."); return; }
          try { localStorage.setItem(SGK, JSON.stringify(v)); } catch (x) {}
          ayar = false; form = null; not = "✓ Bağlandı" + (j.cihaz ? " (" + j.cihaz + ")" : ""); yaz();
        }, function () { b.disabled = false; n.textContent = "⚠ Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; });
      };
      return w;
    }
    function gonder(L) {
      var a = sgAyar(), i = 0, m = metin.trim(), hata = ""; if (!a || !m || mesgul) return;
      mesgul = true; if (!bas) bas = Date.now() - 6e4;
      (function adim() {
        if (i >= L.length || hata) {
          mesgul = false; var s = L.filter(function (k) { return D[k.tel] && D[k.tel].s === "sira"; }).length;
          L.forEach(function (k) { if (!D[k.tel] || D[k.tel].s === "yok") return; VAR.forEach(function (x) { if (x.tel === k.tel) delete sec[x.ad]; }); });   /* aynı kişiye yanlışlıkla ikinci kez gitmesin */
          not = (s ? s + " SMS telefonunuza verildi. " : "") + (hata ? "⚠ " + hata : ""); if (d.isConnected) yaz(); if (s) bakSonra(1); return;
        }
        var P = L.slice(i, i + 10); i += P.length; not = "Gönderiliyor… " + i + " / " + L.length; if (d.isConnected) yaz();
        sgIstek(a, { op: "gonder", m: P.map(function (k) { return { tel: "90" + k.tel, t: m }; }) }).then(function (j) {
          if (!j || !j.ok) { hata = (j && j.hata) || "SMS'ler verilemedi."; P.forEach(function (k) { D[k.tel] = { s: "bil" }; }); }
          else P.forEach(function (k, n) { D[k.tel] = { s: j.sonuc && j.sonuc[n] && j.sonuc[n].ok ? "sira" : "yok" }; });
        }, function () { hata = "Bağlantı koptu; bir kısmı gitmiş olabilir. Yeniden göndermeden önce “Gitti mi, bak”a dokunun."; P.forEach(function (k) { D[k.tel] = { s: "bil" }; }); }).then(adim);
      })();
    }
    function bakSonra(n) { clearTimeout(zam); if (n <= 6) zam = setTimeout(function () { if (d.isConnected && !mesgul) bak(n); }, n * 10000); }
    function bak(n) {
      var a = sgAyar(), T = Object.keys(D); if (!a || !T.length) return;
      sgIstek(a, { op: "durum", since: new Date(bas).toISOString(), tels: T.map(function (t) { return "90" + t; }) }).then(function (j) {
        if (!j || !j.ok) { not = "⚠ " + ((j && j.hata) || "Bakılamadı."); return; }
        var say = { git: 0, yok: 0, sira: 0, bil: 0 };
        T.forEach(function (t) { var x = (j.d || {})["90" + t], s = x && x.s; if (s) D[t] = s === "Failed" ? { s: "yok", e: String(x.e || "").slice(0, 80) } : s === "Sent" || s === "Delivered" ? { s: "git" } : /^Cancel/.test(s) ? { s: "yok", e: "iptal edildi" } : { s: "sira" }; say[D[t].s]++; });
        not = [say.git ? "✓ " + say.git + " gitti" : "", say.sira ? "⏳ " + say.sira + " sırada" : "", say.yok ? "⚠ " + say.yok + " gitmedi" : "", say.bil ? "❔ " + say.bil + " belli değil" : ""].filter(Boolean).join(" · ");
        if (say.sira && n) bakSonra(n + 1);
      }, function () { not = "⚠ Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; }).then(function () { if (d.isConnected && !mesgul) yaz(); });
    }
    ic.onclick = function (e) {
      var b = e.target.closest("button,a[data-waac]"), x; if (!b) return;
      if (b.hasAttribute("data-waac")) {   /* bağlantı açıldıktan sonra sıradakine geçilir */
        x = wa[0]; return setTimeout(function () { if (!wa || wa[0] !== x) return; W.a[x] = 1; W.z = Date.now(); try { localStorage.setItem(WAK, JSON.stringify(W)); } catch (z) {} var tl = kisi(x).tel; VAR.forEach(function (k) { if (k.tel === tl) delete sec[k.ad]; }); wa.shift(); if (d.isConnected) yaz(); }, 400);
      }
      if (b.hasAttribute("data-waatla")) { wa.shift(); return yaz(); }
      if (b.hasAttribute("data-wason")) { wa = null; return yaz(); }
      if (b.hasAttribute("data-wa")) { if (!metin.trim()) { not = "Önce mesajı yazın."; return yaz(); } not = ""; wa = secili().map(function (k) { return k.ad; }); yaz(); x = ic.querySelector("[data-waac]"); if (x) x.scrollIntoView({ block: "center" }); return; }
      if (b.hasAttribute("data-hep")) { x = b.getAttribute("data-hep"); sec = {}; if (x !== "0") K.forEach(function (k) { if (x === "1" || k.eks) sec[k.ad] = 1; }); return yaz(); }
      if (b.hasAttribute("data-k")) { x = b.getAttribute("data-k"); if (sec[x]) delete sec[x]; else sec[x] = 1; return yaz(); }
      if (b.hasAttribute("data-ayarac")) { ayar = true; return yaz(); }
      if (b.hasAttribute("data-bak")) { b.disabled = true; return bak(0); }
      if (b.hasAttribute("data-uyg")) {
        if (!metin.trim()) { not = "Önce mesajı yazın."; return yaz(); }
        x = K.filter(function (k) { return sec[k.ad]; });
        return HPUyg.bas(b, x.map(function (k) { return { n: k.ad, m: metin }; }), function () { x.forEach(function (k) { delete sec[k.ad]; }); if (d.isConnected) yaz(); }, { sor: soru, yaz: function (m) { not = m; if (d.isConnected) yaz(); } });
      }
      if (b.hasAttribute("data-git")) {
        if (!metin.trim()) { not = "Önce mesajı yazın."; return yaz(); }
        var L = secili(), tk = L.filter(function (k) { return D[k.tel] && D[k.tel].s !== "yok"; }).length;
        soru(L.length + " kişiye ayrı ayrı SMS gönderilsin mi? " + (L.length <= 8 ? L.map(function (k) { return k.ad; }).join(", ") + "." : "") + (tk ? " " + tk + " kişiye az önce de gönderilmişti." : ""), "Gönder", function () { gonder(L); });
      }
    };
    tk = taslakKutu({ H: H, yer: "genc", al: function () { return metin; }, koy: function (m) { metin = m; yaz(); } });
    yaz();
  }

  /* ---------- Gençler: tahminî okuma takibi (ölçüm: oku/takip.js, kayıt: Hatimyeral genc_) ----------
     Listeyi yönetici tutar. Bir yerin beklenen süresi yazının uzunluğundan gelir (ortalama mushaf sayfası = kişinin "sayfa başına" süresi);
     bunun 2/3'ü yeterli sayılır. Bir sayfada beklenenin 3 katından fazlası süreye eklenmez (tek sayfada oyalanma okuma sayılmasın). */
  var GD = { sus: ["❗", "Okudum dedi, süre çok kısa"], girmedi: ["⚪", "Uygulamaya girmedi"], acmadi: ["🟠", "Girdi, yerini açtığı görülmedi"], tlf: ["↩️", "Önceki yerini okudu, sıradaki henüz görülmedi"], ilr: ["⏭️", "Sonraki yerini okudu, bugünkü henüz görülmedi"], az: ["🟡", "Açtı, henüz yeterli değil"], yeni: ["⏳", "Takip yeni başladı"], onc: ["⏩", "Günü gelmeden “Okudum” demiş"], olc: ["☑️", "Okudum dedi, okuma süresi ölçülemedi"], ok: ["🟢", "Büyük ihtimalle okudu"], yok: ["➖", "Şu an yeri yok"] };
  var GSIRA = ["sus", "girmedi", "acmadi", "tlf", "ilr", "az", "yeni", "onc", "olc", "ok", "yok"];
  /* aynı yerin ölçümleri birleştirilir */
  function gencOlc(R, hiz) {
    var f = hiz / 90, o = { e: 0, h: 0, c: 0, d: 0, son: 0, ok: 0, n: 0, gor: 0, hizli: 0, gerek: 0, say: 0 }, P = [];
    R.forEach(function (r) { o.e += r.e; o.h += r.h; o.c += r.c; o.d += r.d; o.son |= r.son; o.ok |= r.ok; (r.pg || []).forEach(function (x, i) { P[i] = P[i] || [0, 0]; P[i][0] += x[0]; P[i][1] = Math.max(P[i][1], x[1]); }); });
    o.n = P.length; var enSon = -1; P.forEach(function (x, i) { if (x[0] >= 2) enSon = i; });
    P.forEach(function (x, i) { var g = x[1] * f; o.gerek += g * 2 / 3; o.say += Math.min(x[0], g * 3); if (x[0] >= 2) o.gor++; if (x[0] >= 2 && i < enSon && x[0] < g / 4) o.hizli++; });
    if (o.son && o.gor < o.n && enSon >= o.n - 3) o.gor += o.n - 1 - enSon;   /* son kısa sayfalar ekranın üstüne hiç gelmeyebilir */
    var top = o.e + o.h + o.d;
    o.dagin = (o.c > 2 && o.d > 120 && o.d > top / 3) || (o.h > 300 && o.h > top / 3) || (o.gor > 3 && o.hizli > o.gor / 2);
    o.yeter = o.n > 0 && o.say >= o.gerek;
    o.k = o.yeter && (o.son || o.ok) ? "ok" : o.ok ? "sus" : "az";
    return o;
  }
  var gunSay = function (t) { var d = t ? new Date(t) : new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  /* başka günün yerinin adı: "dünün yeri", "yarının yeri", "geçen haftanın yeri", "22 Aralık yeri"; s, e: yerin ilk ve son günü, gun: okunduğu gün */
  function gecmisYer(s, e, gun) {
    var u = e - s, bg = gun === gunSay(); if (s > gun && u > 0) return u > 20 ? "gelecek ayın yeri" : s - gun <= 7 ? "gelecek haftanın yeri" : "ileriki haftaların yeri"; if (s === gun + 1) return bg ? "yarının yeri" : "bir sonraki günün yeri";
    if (u > 20) return gun - e <= 31 ? "geçen ayın yeri" : "önceki ayların yeri"; if (u > 0) return gun - e <= 7 ? "geçen haftanın yeri" : "önceki haftaların yeri";
    return e === gun - 1 ? (bg ? "dünün yeri" : "bir önceki günün yeri") : new Date(e * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }) + " yeri";
  }
  var baskaGun = function (t) { var b = gunSay(); return t.ge && (t.ge < b || t.gs > b) ? gecmisYer(t.gs, t.ge, b) : ""; };   /* "Okudum" hareketi başka günün yerineyse adı */
  /* ölçüm ile "Okudum" işaretinin aynı yere ait olduğunu bulan anahtar; gencOkd → [{ z: işaret, s: yerin ilk günü, a: anahtar }] */
  var gencAnah = function (p, y) { return (/^kuran/.test(p) ? "kuran" : p) + "|" + (y.charAt(0) === "k" && /^kuran/.test(p) ? y.slice(1).split(".")[0] + y.slice(y.indexOf(".")) : y); };
  var gencOkd = function (g) { return (g.okd || []).map(function (z) { var m = /^(?:[kcu]|hk.*_)(\d+)/.exec(z.id); return { z: z, s: m ? Math.min(+m[1], z.e) : z.e, a: gencAnah(z.pano, /^k\d/.test(z.id) ? "k" + z.e + z.id.slice(z.id.indexOf(".")) : z.id) }; }); };
  /* o gün okunan ya da işaretlenen başka günün yerleri: süresi daha önce bitmiş (sonradan okuyan) ya da henüz başlamamış (ileri: önceden okuyan) → [{ p, h_, yer, ne, k, e, ileri }] */
  function gencTelafi(g, gun) {
    var AD = {}, M = {}, out = []; HTM.forEach(function (x) { AD[x[0]] = x[1]; });
    g.K.forEach(function (r) { if (r.pano !== "baska" && (r.ge < gun || r.gs > gun) && gunSay(r.b) <= gun) { var k = r.pano + "|" + r.y; (M[k] = M[k] || []).push(r); } });
    var OKD = gencOkd(g).filter(function (x) { return (x.z.e < gun || x.s > gun) && x.z.t; }), gor = {};
    Object.keys(M).forEach(function (k) {
      var R = M[k], B = R.filter(function (r) { return gunSay(r.b) === gun; }), sn = B.reduce(function (a, r) { return a + r.e; }, 0), r = R[0], a = gencAnah(r.pano, r.y); if (!B.length) return;
      var is = OKD.some(function (x) { return x.a === a; }), o = gencOlc(R, g.hiz), dedi = o.ok || is; if (sn < 30 && !dedi) return;
      gor[a] = 1; out.push({ p: r.pano, h_: AD[r.pano] || "Hatim", yer: r.yer, sy: o.n, ne: gecmisYer(r.gs, r.ge, gun), k: o.yeter && (o.son || dedi) ? "ok" : dedi ? "olc" : "az", e: sn, dedi: dedi, ileri: r.gs > gun });
    });
    OKD.forEach(function (x) {
      if (gor[x.a] || gunSay(x.z.t) !== gun) return; gor[x.a] = 1;
      var kr = x.z.pano === "kuran", ay = x.z.e - x.s > 20;
      out.push({ p: kr && ay ? "kuran30" : x.z.pano, kr: kr && !ay, h_: kr ? (ay ? AD.kuran30 : "Kur'an") : AD[x.z.pano] || "Hatim", yer: x.z.yer || "", sy: /^(kuran|cevsen)$/.test(x.z.pano) ? yerSay(x.z.pano, { cz: parseInt(x.z.yer, 10), yr: /yarı/.test(x.z.yer || "") }) : 0, ne: gecmisYer(x.s, x.z.e, gun), k: "olc", e: 0, dedi: true, ileri: x.s > gun });
    });
    return out;
  }
  var telafiY = function (o) { return (o.ileri ? "Sonraki" : "Önceki") + " yerini " + (o.k === "ok" ? "okudu" : o.k === "az" ? "açtı, henüz yeterli değil" : "“Okudum” diye işaretledi") + " (" + o.ne + ")"; };
  /* Yerin sayfa sayısı (0: bilinmiyor). k: { cz: bugünkü cüz ya da bölüm, yr: yarım cüz, sy: Üç Aylar yerinin boyu } (sunucu: hatimBilgi, sy: 1).
     CEVS: Cevşen hatminin 14 bölümünün sayfaları (../evrad/hizb/metin.json) */
  var CEVS = [28, 26, 28, 13, 12, 11, 10, 10, 21, 22, 22, 11, 9, 17];
  function yerSay(p, k) {
    if (p === "ucaylar") return k.sy || 0; if (!k.cz) return 0;
    if (/^kuran/.test(p)) return (k.cz === 30 ? 24 : 20) / (k.yr ? 2 : 1);
    if (p === "cevsen") return CEVS[k.cz - 1] || 0;
    var t = new Date(), m = t.getDate() < 31 && window.HPHizbk && HPHizbk._aralik(k.cz, Math.min(30, new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate())), s = m && /(\d+)(?:–(\d+))?$/.exec(m.s);
    return s ? (s[2] || s[1]) - s[1] + 1 : 0;
  }
  var yerSayT = function (p, L) { var t = 0; return L.every(function (k) { var n = yerSay(p, k); t += n; return n; }) ? t : 0; };
  var yerAdi = function (p, k) { return p === "ucaylar" ? k.yer : !k.cz ? "" : /^kuran/.test(p) ? k.cz + (k.yr ? ". cüzün yarısı" : ". cüz") : k.cz + ". bölüm"; };
  var sayfaY = function (n) { return !n ? "" : n < 1 ? "1 sayfadan az" : String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).replace(".", ",") + " sayfa"; };
  /* henüz açılmamış yerlerin adı: çoksa ilk üçü */
  function yerAdlari(p, L) { var A = L.map(function (k) { return yerAdi(p, k); }).filter(Boolean); return A.slice(0, 3).join(", ") + (A.length > 3 ? " ve " + (A.length - 3) + " yer daha" : ""); }
  /* yerin adı ve sayfa sayısı; adında "(5 sayfa)" zaten yazıyorsa tekrarlanmaz */
  var yerEk = function (o, on) { var y = o.yer || o.yad || "", s = /sayfa\)$/.test(y) && y.indexOf("), ") < 0 ? "" : o.sy ? (o.top ? "toplam " : "") + sayfaY(o.sy) : "", t = [y && esc(y), s && "<b>" + s + "</b>"].filter(Boolean).join(" · "); return t ? on + t : ""; };
  function gencDurum(g, V, gun) {   /* gun: günlük özette sorulan gün; verilmezse bugün */
    var bugun = gun || gunSay(), gunT = Date.now() - (gunSay() - bugun) * 864e5, Y = {}, out = [], TLF = gencTelafi(g, bugun).filter(function (o) { return o.k !== "az"; });
    HTM.forEach(function (x) { var o = {}; o[x[0]] = V[x[0]]; var L = yerleri(o, g.ad); if (L.length) Y[x[0]] = L; });
    var kurN = ["kuran", "kuran30", "kuranhf"].filter(function (p) { return Y[p]; }).length;
    HTM.forEach(function (x) {
      var p = x[0], L = Y[p]; if (!L) return;
      var s = sure(p, gunT), M = {}, S = [], R = g.K.filter(function (r) { return r.pano === p && r.gs <= bugun && r.ge >= bugun; });
      R.forEach(function (r) { (M[r.y] = M[r.y] || []).push(r); });
      /* bu döneme ait "Okudum" işaretleri (bugün basılsa da geçmiş günlere ait olanlar gelmez); ölçümün yeri aynı mı */
      var OKD = (g.okd || []).filter(function (z) { if (z.pano !== (/^kuran/.test(p) ? "kuran" : p)) return false; var m = /^(?:[kcu]|hk.*_)(\d+)/.exec(z.id); return z.e >= bugun && (!m || +m[1] <= bugun); });
      var ayni = function (y, z) { return y === z.id || (y.charAt(0) === "k" && z.pano === "kuran" && y.slice(y.indexOf(".")) === z.id.slice(z.id.indexOf(".")) && +y.slice(1).split(".")[0] === z.e); };
      Object.keys(M).forEach(function (y) { var o = gencOlc(M[y], g.hiz); o.yer = M[y][0].yer; o.sy = (p === "ucaylar" && yerSayT(p, L)) || o.n; o.sonra = M[y].every(function (r) { return gunSay(r.b) > bugun; }) ? Math.min.apply(null, M[y].map(function (r) { return r.b; })) : 0; o.once = M[y].every(function (r) { return gunSay(r.b) < r.gs; }) ? Math.max.apply(null, M[y].map(function (r) { return r.b; })) : 0;
        /* "Okudum"a ölçülen okumada değil başka bir açılışta basılmış: süre eksik ölçülmüş olabilir, "çok kısa" denmez */
        if (!o.ok && OKD.some(function (z) { return ayni(y, z); })) { o.dedi = 1; o.k = o.yeter ? "ok" : "olc"; }
        S.push(o); });
      var adet = p === "ucaylar" ? 1 : L.length;   /* Üç Aylar yerleri tek sayfada birlikte açılır */
      /* sunucudaki "Okudum" Kur'an hatimlerini ayırmaz: birden çok Kur'an hatmi varsa buna bakılmaz */
      var BK = !/^kuran/.test(p) || kurN < 2 ? OKD.filter(function (z) { return !Object.keys(M).some(function (y) { return ayni(y, z); }); }) : [], dedi = BK.length > 0;
      /* işaret sunucuya dönem başlamadan ulaşmışsa önceden basılmıştır */
      var onc = BK.map(function (z) { return z.t || 0; }).filter(function (t) { return t && t < s[0]; })[0] || 0;
      if (S.length < adet) S.push({ k: g.t > s[0] && !dedi && !S.length ? "yeni" : dedi ? (onc ? "onc" : "olc") : g.giris >= s[0] || S.length ? "acmadi" : "girmedi", bos: 1, onc: onc, kalan: adet - S.length });
      /* açılmamış yerin adı ve sayfası: ölçülen yerler numarasından ayrılır, sayı tutmazsa yazılmaz */
      var bs = S[S.length - 1]; if (bs && bs.bos) {
        var no = S.map(function (o) { return parseInt(o.yer, 10); }), KL = p === "ucaylar" ? L : L.filter(function (k) { var i = no.indexOf(k.cz); if (i < 0) return true; no.splice(i, 1); return false; });
        if (p === "ucaylar" || KL.length === bs.kalan) { bs.yad = yerAdlari(p, KL); bs.sy = yerSayT(p, KL); bs.top = KL.length > 1; }
      }
      /* sıradaki yerini açmamış ama bugün başka günün yerini okumuş: "girmedi / açmadı" denmez */
      var BG = TLF.filter(function (z) { return z.p === p || (z.kr && (p === "kuran" || p === "kuranhf")); });
      if (BG.length) S.forEach(function (o) { if (o.k === "acmadi" || o.k === "girmedi") o.k = BG.some(function (z) { return !z.ileri; }) ? "tlf" : "ilr"; });
      S.forEach(function (o) { o.p = p; o.bas = s[0]; o.h_ = x[1]; o.sure = s[1]; out.push(o); });
    });
    return out;
  }
  function gencler() {
    var d = katman("Gençler"), gv = d.querySelector(".gv"), us = d.querySelector(".ust"), ic, V = {}, G = null, TEL = {}, hata = 0, acKisi = "", acGun = {}, kal = HTM.length + 1;
    try { V = JSON.parse(LSg("hp_istat") || "{}") || {}; } catch (e) {}
    gv.innerHTML = '<div class="ic"></div>'; ic = gv.firstChild; document.body.appendChild(d);
    var yn = document.createElement("span"); yn.className = "yen"; yn.setAttribute("role", "status"); yn.setAttribute("aria-label", "Yenileniyor"); us.appendChild(yn);
    var dk = function (sn) { return sn < 60 ? Math.round(sn) + " sn" : Math.round(sn / 60) + " dk"; };
    var saat = function (t) { var x = new Date(t); return ("0" + x.getHours()).slice(-2) + ":" + ("0" + x.getMinutes()).slice(-2); };
    function dokum(o) {
      var L = []; if (o.c) L.push(o.c + " kez çıktı (" + dk(o.d) + ")"); if (o.h >= 60) L.push(dk(o.h) + " hareketsiz"); if (o.hizli) L.push(o.hizli + " sayfayı hızlı geçti");
      return L.join(" · ");
    }
    function satirY(o) {
      if (o.bos) return "<p><b>" + (o.k === "tlf" || o.k === "ilr" ? "⏳" : GD[o.k][0]) + "</b><span><b>" + esc(o.h_) + "</b> · " + (o.k === "tlf" || o.k === "ilr" ? "Sıradaki yeri henüz görülmedi" : GD[o.k][1]) + (o.k === "onc" ? " (" + tarih(o.onc) + ")" : "") + (o.kalan > 1 ? " (" + o.kalan + " yer)" : "") + yerEk(o, "<br>") + "</span><small>" + o.sure + "</small></p>";
      return "<p><b>" + GD[o.k][0] + (o.dagin ? "👀" : "") + "</b><span><b>" + esc(o.h_) + "</b>" + yerEk(o, " · ") + "<br>" + dk(o.e) + " okudu, beklenen en az " + dk(o.gerek) + " · " + o.gor + "/" + o.n + " sayfa" + (o.son ? ", sona vardı" : "") + (o.ok || o.dedi ? " · Okudum dedi" : "") + (o.k === "olc" ? " (süre eksik ölçülmüş olabilir)" : "") + (o.once ? "<br>Günü gelmeden okudu: " + tarih(o.once) : "") + (dokum(o) ? "<br>" + dokum(o) : "") + "</span><small>" + o.sure + "</small></p>";
    }
    /* Hazır mesaj (mesajKutusu). Takip bilgisi (süre, çıkış) mesaja konmaz */
    function mesaj(g) {
      var D = gencDurum(g, V), B = D.filter(function (o) { return o.k !== "ok" && o.k !== "sus" && o.k !== "olc" && o.k !== "onc"; }), Y = []; (B.length ? B : D).forEach(function (o) { var a = o.h_ + " Hatmi"; if (Y.indexOf(a) < 0) Y.push(a); });
      var M = {
        h: "Selamün aleyküm.\n" + (Y.length ? "Okuma yerinizi hatırlatmak isterim:\n" + Y.map(function (y) { return "• " + y; }).join("\n") + "\nMüsait olduğunuzda okuyabilirsiniz." : "Okumanızı hatırlatmak isterim.") + "\nAllah kabul etsin.",
        t: "Selamün aleyküm.\nOkumalarınız için teşekkür ederim. Az da olsa devam etmeniz çok kıymetli. Allah devamını nasip etsin.\nAllah kabul etsin."
      };
      mesajKutusu(g.ad, [["Hatırlatma", M.h], ["Teşvik", M.t]], B.length || !D.length ? 0 : 1, { tel: TEL[fold(g.ad)], kimin: (/^(.+?)\s*\([^)]+\)\s*$/.exec(g.ad) || [])[1] }, true);
    }
    /* Hepsine birden SMS: yazı herkese aynıdır, kişinin yeri ve takip bilgisi konmaz */
    function toplu() {
      var K = G.map(function (g) {
        var D = gencDurum(g, V); return { ad: g.ad, tel: TEL[fold(g.ad)] || "", kimin: (/^(.+?)\s*\([^)]+\)\s*$/.exec(g.ad) || [])[1], eks: D.some(function (o) { return o.k !== "ok" && o.k !== "sus" && o.k !== "olc" && o.k !== "onc"; }) };
      }).sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); });
      topluSms(K, [["Hatırlatma", "Selamün aleyküm.\nOkuma yerinizi hatırlatmak isterim. Müsait olduğunuzda okuyabilirsiniz.\nAllah kabul etsin."], ["Teşvik", "Selamün aleyküm.\nOkumalarınız için teşekkür ederim. Allah devamını nasip etsin.\nAllah kabul etsin."], ["Boş", "", 1]]);
    }
    /* ---- gün gün okumalar: bugün açık durur, geçmiş günler dokununca açılan düğmedir ----
       Okuma, okunduğu güne; "Okudum" işareti günlük yerde yerin kendi gününe, haftalık / aylık yerde işaretlendiği güne yazılır. */
    function gunIci(g, gun) {   /* → { sn: o günkü süre, yer: okuduğu yerler, h: ayrıntı } */
      var R = g.K.filter(function (r) { return gunSay(r.b) === gun; }).sort(function (a, b) { return b.b - a.b; }), sn = 0, AD = {}, M = {}, SI = [], h = "";
      HTM.forEach(function (x) { AD[x[0]] = x[1]; });
      var ucY = (g.uc && g.uc.y) || (V.ucaylar ? yerAdlari("ucaylar", yerleri({ ucaylar: V.ucaylar }, g.ad)) : "");   /* ölçümde "Üç Aylar yerleriniz" yazar: yerin kendi adı konur */
      var ad = function (p, y) { return p === "baska" ? "Hatim yeri dışında · " + y : (AD[p] || "Hatim") + (p === "ucaylar" ? (ucY ? " · " + ucY : "") : y ? " · " + y : ""); };
      var ekle = function (a, ne) { if (!M[a]) { M[a] = []; SI.push(a); } if (M[a].indexOf(ne) < 0) M[a].push(ne); };
      R.forEach(function (r) {
        var o = gencOlc([r], g.hiz), z = dokum(o), a = ad(r.pano, r.yer), ne = r.pano !== "baska" && (r.ge < gun || r.gs > gun) ? gecmisYer(r.gs, r.ge, gun) : ""; sn += r.e; ekle(a, ne);
        h += "<p><span><b>" + saat(r.b) + "–" + saat(r.s) + "</b> · " + esc(a) + (ne ? " · " + ne : "") + "<br>" + dk(r.e) + " okudu" + (o.n ? " · " + o.gor + "/" + o.n + " sayfa" : "") + (r.ok ? " · Okudum dedi" : "") + (z ? " · " + z : "") + "</span></p>";
      });
      if (gun !== gunSay()) gencOkd(g).forEach(function (x) {   /* bugünün işaretleri üstteki durum satırlarındadır */
        var tg = x.z.t ? gunSay(x.z.t) : 0; if ((x.s === x.z.e ? x.z.e : tg) !== gun || R.some(function (r) { return r.ok && gencAnah(r.pano, r.y) === x.a; })) return;
        var a = x.z.pano === "kuran" ? "Kur'an" + (x.z.yer ? " · " + x.z.yer : "") : ad(x.z.pano, x.z.yer || ""); if (!R.some(function (r) { return gencAnah(r.pano, r.y) === x.a; })) ekle(a, "");
        h += "<p><b>☑️</b><span>" + esc(a) + "<br>“Okudum” dedi" + (tg && tg !== gun ? " (" + tarih(x.z.t) + " günü işaretledi)" : "") + "</span></p>";
      });
      return { sn: sn, h: h, yer: SI.map(function (a) { var N = M[a].filter(Boolean); return esc(a) + (N.length ? N.length < M[a].length ? " + " + N.join(", ") : " (" + N.join(", ") + ")" : ""); }).join("<br>") };
    }
    function gunBas(g) { var sn = g.K.reduce(function (a, r) { return a + (gunSay(r.b) === gunSay() ? r.e : 0); }, 0); return '<h4 class="gnU"><span>Bugün</span>' + (sn ? "<em>" + dk(sn) + "</em>" : "") + "</h4>"; }
    function gunListe(g) {
      var b = gunSay(), ilk = Math.max(b - 40, g.K.reduce(function (a, r) { return Math.min(a, gunSay(r.b)); }, gunSay(g.t))), L = [], E = [], x, n;
      for (n = b - 1; n >= ilk; n--) { x = gunIci(g, n); if (b - n <= 7) L.push(satir(n, x)); else if (x.h) E.push(satir(n, x)); }   /* son 7 gün boş olsa da yazılır, daha eskilerden yalnız kaydı olanlar */
      function satir(n, x) {
        var ad = n === b - 1 ? "Dün" : new Date(n * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" }), ac = !!acGun[n];
        return '<button type="button" class="gnB" data-gun="' + n + '"' + (x.h ? ' aria-expanded="' + ac + '"' : " disabled") + '><span class="n">' + ad + "<small>" + (x.h ? x.yer : "Uygulamada okuduğu görülmedi") + "</small></span>" + (x.sn ? "<em>" + dk(x.sn) + "</em>" : x.h ? "<em>☑️</em>" : "") + '<span class="o">' + (x.h ? "›" : "") + "</span></button>" + (x.h ? '<div class="gnD"' + (ac ? "" : " hidden") + ">" + x.h + "</div>" : "");
      }
      if (!L.length) return "<p><span>Takip bugün başladı.</span></p>";
      return "<h4>Önceki günler</h4>" + L.join("") + (E.length ? (acGun.eski ? E.join("") : '<div class="gH"><button type="button" data-eski>Daha eski günler (' + E.length + ")</button></div>") : "");
    }
    function ayrinti(g) {
      var tel = TEL[fold(g.ad)], ust = '<div class="gH gA">' + (tel ? '<a href="tel:+90' + tel + '">📞 Ara</a>' : '<button type="button" disabled>📞 Telefonu yok</button>') + '<button type="button" data-mesaj>💬 Mesaj</button></div>', vk = g.vk || [], uc = V.ucaylar && yerleri({ ucaylar: V.ucaylar }, g.ad).length;
      /* Üç Aylar yeri yöneticinin yerlerine de eklenir (gençte de kalır); eski sunucu vk göndermez */
      if (vk.length) ust += '<div class="gH" style="margin-bottom:8px"><button type="button" data-vb>↩ Kendi yerlerimden çıkar</button></div><p><span>📖 Üç Aylar yeri sizde de görünüyor: ' + vk.map(function (y) { return esc(y.y); }).join(", ") + "</span></p>";
      else if (g.vk && uc) ust += '<div class="gH" style="margin-bottom:8px"><button type="button" data-vk>📖 Yerini ben de okuyayım</button></div>';
      var h = ust + gunBas(g) + gencDurum(g, V).map(satirY).join("") + gencTelafi(g, gunSay()).map(function (o) { return "<p><b>" + (o.ileri ? "⏭️" : "↩️") + "</b><span><b>" + esc(o.h_) + "</b>" + yerEk(o, " · ") + "<br>" + telafiY(o) + (o.e >= 30 ? " · " + dk(o.e) : "") + "</span><small>bugün</small></p>"; }).join("") + gunIci(g, gunSay()).h;
      h += gunListe(g);
      h += '<h4>Okuma hızı (sayfa başına)</h4><div class="gH">' + [[60, "1 dk"], [90, "1,5 dk"], [120, "2 dk"], [180, "3 dk"]].map(function (x) { return '<button type="button" data-hiz="' + x[0] + '" aria-pressed="' + (g.hiz === x[0]) + '">' + x[1] + "</button>"; }).join("") + "</div>";
      return h + '<div class="gH"><button type="button" data-cikar>Listeden çıkar</button></div>';
    }
    function yaz() {
      var ky = gv.scrollTop, h = hata ? '<p class="msj" style="margin:0 8px 12px">' + (typeof hata === "string" ? esc(hata) : hata === 2 ? "Panoların şifresi kabul edilmedi." : hata === 3 ? "Sunucu henüz güncellenmedi; 10–15 dakika sonra tekrar deneyin." : "Bilgiler alınamadı. İnternetinizi kontrol edip tekrar deneyin.") + "</p>" : "";
      if (!G) { ic.innerHTML = h || '<p class="msj">Yükleniyor…</p>'; return; }
      h += '<div class="dg" style="margin:0 0 12px"><button type="button" class="ana" data-ekle>＋ Kişi ekle</button>' + (G.length ? '<button type="button" data-toplu' + (kal > 0 ? " disabled" : "") + ">✉️ Hepsine mesaj</button>" : "") + '</div>';
      if (!G.length) h += '<p class="msj">Takip etmek istediğiniz kişileri ekleyin.<br>Yalnız eklediğiniz kişilerin okuması ölçülür.</p>';
      else h += '<div class="ls">' + G.map(function (g) { var D = gencDurum(g, V), k = D.length ? GSIRA.filter(function (x) { return D.some(function (o) { return o.k === x; }); })[0] : "yok";
        return { g: g, D: D, k: k }; }).sort(function (a, b) { return GSIRA.indexOf(a.k) - GSIRA.indexOf(b.k) || a.g.ad.localeCompare(b.g.ad, "tr"); }).map(function (x) {
        return '<button type="button" class="ks" data-g="' + esc(x.g.ad) + '"><span>' + GD[x.k][0] + '</span><span class="n">' + esc(x.g.ad) + "<small>" + (x.D.length > 1 ? x.D.map(function (o) { return GD[o.k][0] + " " + esc(o.h_) + (o.sy ? " (" + sayfaY(o.sy) + ")" : ""); }).join(" · ") : GD[x.k][1] + (x.D[0] && x.D[0].sy ? " · " + sayfaY(x.D[0].sy) : "")) + (x.D.some(function (o) { return o.dagin; }) ? " · 👀 dikkati dağılmış" : "") + ((x.g.vk || []).length ? " · 📖 sizde de" : "") + '</small></span><span class="o">›</span></button>'; }).join("") + "</div>";
      if (G.length && window.HPGunOz) h += '<h4>Günlük özet bildirimi</h4><div class="gH">' + [[0, "Kapalı"], [1, "Açık"]].map(function (x) { return '<button type="button" data-goz="' + x[0] + '" aria-pressed="' + (HPGunOz.acik("genc") === !!x[0]) + '">' + x[1] + "</button>"; }).join("") + '</div><p style="margin:8px 4px 0;font-size:.84rem;color:var(--soft)">' + HPGunOz.TARIF + " Son 14 günün özeti 🔔 Bildirimler’de de durur.</p>";
      if (G.length) h += '<p class="msj" style="margin:14px 8px;font-size:.84rem">Tahminîdir. Mushaftan okuyan okumamış görünebilir; ❗ kesin hüküm değildir.</p>';
      ic.innerHTML = h;
      if (acKisi) { var b = [].filter.call(ic.querySelectorAll("[data-g]"), function (x) { return x.getAttribute("data-g") === acKisi; })[0]; if (b) detayAc(ic, b, acKisi, ayrinti(bul(acKisi))); else acKisi = ""; }
      gv.scrollTop = ky;
    }
    function bul(ad) { return G.filter(function (g) { return g.ad === ad; })[0]; }
    function gelen(j) { if (!j || !j.liste) { hata = j && j.error === "auth" ? 2 : j && /işlem/i.test(j.error || "") ? 3 : j && j.error ? String(j.error) : 1; return false; } hata = 0; G = j.liste;
      try { localStorage.setItem("hp_vekil", JSON.stringify(G.filter(function (g) { return (g.vk || []).length; }).map(function (g) { return { ad: g.oku, Y: g.vk }; }))); } catch (e) {}   /* okuma sayfasındaki not */
      return true; }
    function gonder(govde) {
      govde.op = "gencYaz"; govde.k = LSg("hp_key"); us.appendChild(yn);
      post(govde).then(gelen, function () { hata = 1; }).then(function () { yn.remove(); if (d.isConnected) yaz(); });
    }
    function ekle() {
      var e = katman("Kişi ekle"), g2 = e.querySelector(".gv"), A = {}; g2.innerHTML = '<div class="ic"><input class="ara" type="search" placeholder="İsim ara" aria-label="İsim ara"><div class="ls"></div></div>';
      HTM.forEach(function (x) { (V[x[0]] || []).forEach(function (g) { g.y.forEach(function (k) { if (k.ad) A[fold(k.ad)] = k.ad; }); }); });
      var L = Object.keys(A).filter(function (k) { return !G.some(function (g) { return fold(g.ad) === k; }); }).sort(function (a, b) { return a.localeCompare(b, "tr"); }), ar = g2.querySelector(".ara"), ls = g2.querySelector(".ls");
      var ciz = function () { var f = fold(ar.value); ls.innerHTML = L.filter(function (k) { return k.indexOf(f) >= 0; }).map(function (k) { return '<button type="button" class="ks" data-n="' + esc(A[k]) + '"><span class="n">' + esc(A[k]) + '</span><span class="o">＋</span></button>'; }).join("") || '<p class="msj">Hatimlerde yeri olan böyle bir kişi yok.</p>'; };
      ar.oninput = ciz; ls.onclick = function (ev) { var b = ev.target.closest("[data-n]"); if (!b) return; kapat(); gonder({ islem: "ekle", ad: b.getAttribute("data-n") }); };
      ciz(); document.body.appendChild(e);
    }
    ic.onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-ekle")) return ekle();
      if (b.hasAttribute("data-toplu")) return toplu();
      if (b.hasAttribute("data-kart")) return kisiKarti(b.getAttribute("data-kart"));
      if (b.hasAttribute("data-gun")) { var gn = b.getAttribute("data-gun"), ga = b.getAttribute("aria-expanded") !== "true"; acGun[gn] = ga; b.setAttribute("aria-expanded", ga); b.nextElementSibling.hidden = !ga; return; }
      if (b.hasAttribute("data-eski")) { acGun.eski = 1; return yaz(); }
      if (b.hasAttribute("data-g")) { var ad = b.getAttribute("data-g"); acGun = {}; acKisi = detayAc(ic, b, ad, ayrinti(bul(ad))) ? ad : ""; return; }
      if (b.hasAttribute("data-mesaj")) return mesaj(bul(acKisi));
      if (b.hasAttribute("data-vk")) {
        var kk = acKisi, bn = { ad: LSg("hp_oku_ad") || "", a: LSg("hp_oku_a") || "" }; if (!bn.ad) { hata = "Önce okuma uygulamasında kendi adınızla giriş yapın."; return yaz(); }
        return soru("“" + kk + "” kişisinin Üç Aylar yeri, “" + bn.ad + "” adıyla sizin Üç Aylar yerlerinize de eklensin mi? Yer onda da kalır, uygulamasında değişiklik görmez. Siz geri alana kadar sürer.", "Ekle", function () { gonder({ islem: "vekil", ad: kk, kim: bn }); });
      }
      if (b.hasAttribute("data-vb")) return gonder({ islem: "vekilBirak", ad: acKisi });
      if (b.hasAttribute("data-goz")) { HPGunOz.sec("genc", b.getAttribute("data-goz") === "1"); return yaz(); }
      if (b.hasAttribute("data-hiz")) return gonder({ islem: "hiz", ad: acKisi, hiz: +b.getAttribute("data-hiz") });
      if (b.hasAttribute("data-cikar")) { var kim = acKisi; soru("“" + kim + "” takip listesinden çıkarılsın mı? Okuma ölçümleri silinir; hatimdeki yeri değişmez." + ((bul(kim).vk || []).length ? " Sizin yerlerinize eklenen Üç Aylar yeri sizden çıkar." : ""), "Çıkar", function () { acKisi = ""; gonder({ islem: "cikar", ad: kim }); }); }
    };
    function bitti() { if (--kal === 0) yn.remove(); if (d.isConnected) yaz(); }
    yaz();
    post({ op: "gencListe", k: LSg("hp_key") }).then(gelen, function () { hata = 1; }).then(bitti);
    HTM.forEach(function (x) { post({ op: "hatimBilgi", pano: x[0], sy: 1, k: LSg("hp_key") }).then(function (j) { if (!j || j.error) return; V[x[0]] = ozetle(j);
      (j.gruplar || []).forEach(function (g) { g.yerler.forEach(function (y) { yerKisi(y).forEach(function (k) { var t = telNo(k.tel); if (t) TEL[fold(k.ad)] = t; }); }); }); }, function () {}).then(bitti); });   /* telefonlar yalnız sayfa açıkken bellekte durur, saklanmaz */
  }

  /* ---------- Gençler: günlük özet (bildirim ve zaman: gunoz.js) → { alt: tek satır, h: içerik, git } ----------
     Sıra (30.12.2026, kullanıcı istedi): okuduğu tahmin edilenler, "Okudum" diyenler, hareketsiz olanlar, yeri olmayanlar.
     Kitaptan okuyan olabileceği için "okumadı" denmez. Haftalık / aylık yerin süresi bitmemişse ayrıca söylenir. */
  function gencOzet(gun) {
    var YOK = [], V = {}, C = {}, dun = gun < gunSay(), k = LSg("hp_key"); try { C = JSON.parse(LSg("hp_istat") || "{}") || {}; } catch (e) {}
    var P = HTM.map(function (x) { return post({ op: "hatimBilgi", pano: x[0], sy: !dun || x[0] === "ucaylar" ? 1 : 0, k: k }).then(function (j) { if (!j || j.error) throw 0; V[x[0]] = ozetle(j); }).catch(function () { if (C[x[0]]) V[x[0]] = C[x[0]]; else YOK.push(x[1]); }); });
    return post({ op: "gencListe", k: k, dun: dun ? 1 : 0 }).then(function (j) {
      if (!j || !j.liste || (dun && !j.dun)) throw 0;   /* eski sunucu dünün işaretlerini vermez */
      var G = j.liste.filter(function (g) { return gunSay(g.t) <= gun; }); if (!G.length) return null;
      return Promise.all(P).then(function () {
        if (YOK.length === HTM.length) throw 0;
        var o = gencOzetYaz(G, V, gun); if (YOK.length) o.h += '<p class="not">Şu hatimlerin bilgisi alınamadı: ' + YOK.join(", ") + "</p>";   /* biri alınamadı diye özet büsbütün kaybolmasın */
        return o;
      });
    });
  }
  function gencOzetYaz(G, V, gun) {
    var dk = function (sn) { return sn < 60 ? Math.round(sn) + " sn" : Math.round(sn / 60) + " dk"; }, A = [], A2 = [], O = [], B = [], Z = [];
    G.forEach(function (g) {
      var R = g.K.filter(function (r) { return gunSay(r.b) === gun; }), sn = R.reduce(function (a, r) { return a + r.e; }, 0), oku = sn >= 60, D = gencDurum(g, V, gun), tah = false, dedi = false;   /* tah: ölçüme göre okumuş, dedi: "Okudum" demiş */
      var h = D.map(function (o) {
        var gunluk = o.sure === "bugün", b = new Date(o.bas), son = gunluk ? gun : o.p === "kuran30" ? gunSay(+new Date(b.getFullYear(), b.getMonth() + 1, 0)) : gunSay(o.bas) + 6, im = GD[o.k][0], y = GD[o.k][1];
        if (/^(ok|olc|onc|sus)$/.test(o.k) && gunluk) oku = true;
        if (o.k === "ok" && (gunluk || R.some(function (r) { return r.pano === o.p; }))) tah = true;   /* haftalık / aylık yerini başka gün okuyan o gün okumuş sayılmaz */
        else if (/^(olc|onc|sus)$/.test(o.k) && gunluk) dedi = true;
        if (o.k === "az") y = son > gun ? "Okumaya başladı, süresi var" : "Okudu, süre kısa";
        else if (o.k === "acmadi" || o.k === "girmedi" || o.k === "tlf" || o.k === "ilr") { im = son > gun ? "⏳" : "⚪"; y = son > gun ? "Henüz okuduğu görülmedi, süresi var" : o.k === "tlf" || o.k === "ilr" ? "O günün yerini okuduğu görülmedi" : "Uygulamada okuduğu görülmedi"; }
        if (gunluk && o.sonra) y += " · sonradan, " + tarih(o.sonra);   /* günü geçtikten sonra okunmuş */
        if (o.once) y += " · önceden, " + tarih(o.once);
        return "<li><b>" + im + "</b><span><b>" + esc(o.h_) + "</b>" + yerEk(o, " · ") + "<br>" + y + (o.kalan > 1 ? " (" + o.kalan + " yer)" : "") + "</span></li>";
      });
      gencTelafi(g, gun).forEach(function (o) { if (o.k !== "az") oku = true; if (o.k === "ok") tah = true; else if (o.k === "olc") dedi = true; h.push("<li><b>" + (o.ileri ? "⏭️" : "↩️") + "</b><span><b>" + esc(o.h_) + "</b>" + yerEk(o, " · ") + "<br>" + telafiY(o) + "</span></li>"); });
      var S = {}; R.forEach(function (r) { if (r.pano === "baska") S[r.yer] = (S[r.yer] || 0) + r.e; });
      Object.keys(S).forEach(function (y) { if (S[y] >= 60) h.push("<li><b>📚</b><span><b>" + esc(y) + "</b><br>Hatim yeri dışında " + dk(S[y]) + "</span></li>"); });
      /* haftalık yerini o gün işaretlemiş olabilir */
      if ((g.okd || []).some(function (z) { return z.t && gunSay(z.t) === gun; }) || R.some(function (r) { return r.ok; })) oku = dedi = true;
      if (!tah) tah = R.some(function (r) { return r.pano !== "baska" && gencOlc([r], g.hiz).k === "ok"; });   /* okuduğu yer sonradan başkasına geçmiş olabilir */
      (tah ? A : dedi ? O : oku ? A2 : D.length ? B : Z).push('<div class="goK"><p><b>' + esc(g.ad) + "</b>" + (sn >= 60 ? "<em>" + dk(sn) + "</em>" : "") + "</p><ul>" + (h.join("") || "<li><span>O gün için hatim yeri yok</span></li>") + '</ul><div class="goM"><button type="button" data-gm="' + esc(g.oku || g.ad) + '">💬 Mesaj yaz</button><button type="button" data-gw="' + esc(g.ad) + '" data-oku="' + (oku ? 1 : 0) + '">WhatsApp / SMS</button></div></div>');
    });
    var bol = function (b, L) { return L.length ? "<h4>" + b + " (" + L.length + ")</h4>" + L.join("") : ""; };
    A = A.concat(A2);   /* süresi kısa kalan ya da yalnız başka kitap okuyan, yerini okuduğu tahmin edilenlerden sonra */
    return { alt: [A.length ? A.length + " kişinin okuduğu tahmin ediliyor" : "", O.length ? O.length + " kişi “Okudum” dedi" : "", B.length ? B.length + " kişi hareketsiz" : ""].filter(Boolean).join(", ") || "Hatimde yeri olan kimse yok",
      h: bol("Okuduğu tahmin edilenler", A) + bol("“Okudum” diyenler", O) + bol("Hareketsiz olanlar", B) + bol("Yeri olmayanlar", Z) + '<p class="not">Tahminîdir. “Okudum” diyenlerin okuma süresi ölçülemedi ya da kısa kaldı; kitaptan okumuş olabilirler. Kitaptan okuyup “Okudum” demeyen hareketsiz görünür.</p>', dugme: "Gençler sayfasını aç", git: gencler };
  }

  /* ---------- Gençler: özetler Bildirimler'de de durur (30.12.2026, kullanıcı istedi) ----------
     Alttaki küçük bildirim (gunoz.js) kapatılsa da özet listede kalır, yeniden açılır; her gencin altında Mesaj düğmesi vardır.
     hp_genc_rapor (yalnız bu telefonda, son 14 gün, yeni üstte): [{ g: gün, t: ilk alındığı an, z: son alındığı an, alt, h, gor, s: özetin biçimi (RAPS) }]
     Akşam 9'dan sonra bugünün, her zaman dünün özeti alınır; gün bitmeden alınmış özet ertesi gün bir kez tamamlanır. Günlük özet kapalıysa yenisi alınmaz. */
  var RAPK = "hp_genc_rapor", RAPS = 2, raporSur = null, raporHata = {};
  function raporlar() { try { var L = JSON.parse(LSg(RAPK) || "[]"); return Array.isArray(L) ? L : []; } catch (e) { return []; } }
  function raporBul(gun) { return raporlar().filter(function (x) { return x.g === gun; })[0] || null; }
  function raporYeni() { return raporlar().filter(function (x) { return !x.gor; }).length; }
  function raporGor(gun) { var L = raporlar(), n = 0; L.forEach(function (x) { if (!x.gor && (gun == null || x.g === gun)) { x.gor = 1; n++; } }); if (n) { LSs(RAPK, JSON.stringify(L)); sayiYaz(sayN); } }
  function raporGun(g) { return new Date(g * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long", timeZone: "UTC" }); }
  function raporTamam(x) { return gunSay(x.z) > x.g; }   /* gün bittikten sonra alınmış: artık değişmez (biçimi eskiyse dününki bir kez yeniden alınır) */
  /* Bildirimler listesinin satırları; arama kişilerin adını da bulsun diye metin özetin yazısıdır */
  function raporSatir() { return raporlar().map(function (x) { return { id: "rapor" + x.g, tur: "rapor", gun: x.g, t: new Date(x.t).toISOString(), isim: "Gençler özeti", alt: raporGun(x.g) + " · " + x.alt, metin: x.alt + " " + x.h.replace(/<[^>]+>/g, " "), gor: !!x.gor, bitti: true }; }); }
  function raporAl(gun) {
    return gencOzet(gun).then(function (o) {
      if (!o) return null;
      var L = raporlar(), e = L.filter(function (x) { return x.g === gun; })[0], n = Date.now();
      var ilk = L.reduce(function (m, x) { return x.g > gun ? Math.min(m, x.t - 1) : m; }, n);   /* sonradan alınan eski günün özeti listede yenisinin üstüne çıkmasın */
      L = L.filter(function (x) { return x !== e; }).concat({ g: gun, t: e ? e.t : ilk, z: n, alt: o.alt, h: o.h, gor: e ? e.gor : 0, s: RAPS }).sort(function (a, b) { return b.g - a.g; }).slice(0, 14);
      LSs(RAPK, JSON.stringify(L)); sayiYaz(sayN); return o;
    });
  }
  /* eksik ya da eskimiş olanları alır → bir şey değişti mi */
  function raporTazele() {
    if (!window.HPGunOz || !HPGunOz.acik("genc")) return Promise.resolve(false);
    if (raporSur) return raporSur;
    var b = gunSay(), n = Date.now(), I = [b - 1].concat(new Date().getHours() >= HPGunOz.AKSAM ? b : []).filter(function (g) { var x = raporBul(g); return (!x || x.s !== RAPS || (g === b ? n - x.z > 6e5 : !raporTamam(x))) && !(n - (raporHata[g] || 0) < 6e4); }), de = false;
    if (!I.length) return Promise.resolve(false);
    return raporSur = I.reduce(function (p, g) { return p.then(function () { return raporAl(g).then(function (o) { if (o) de = true; else raporHata[g] = Date.now(); }, function () { raporHata[g] = Date.now(); }); }); }, Promise.resolve()).then(function () { raporSur = null; return de; });
  }
  function gunRapor(gun) {
    var d = katman("Gençler özeti"), gv = d.querySelector(".gv"), ic; gv.innerHTML = '<div class="ic"></div>'; ic = gv.firstChild; document.body.appendChild(d); raporGor(gun);
    function yaz() {
      var x = raporBul(gun), ky = gv.scrollTop; if (!x) { ic.innerHTML = '<p class="msj">Bu özet artık yok.</p>'; return; }
      var s = new Date(x.z); ic.innerHTML = '<p class="msj" style="margin:4px 8px 8px"><b>' + raporGun(gun) + "</b>" + (raporTamam(x) ? "" : "<br>Saat " + ("0" + s.getHours()).slice(-2) + "." + ("0" + s.getMinutes()).slice(-2) + " itibarıyla") + "</p>" + x.h + '<div class="dg"><button type="button" class="ana" data-gs>Gençler sayfasını aç</button></div>';
      gv.scrollTop = ky;
    }
    ic.onclick = function (e) {
      var b = e.target.closest("button"), a; if (!b) return;
      if (b.hasAttribute("data-gs")) return gencler();
      if (b.hasAttribute("data-gm")) return HPTalimat.mesajAc(b.getAttribute("data-gm"));   /* uygulama içi yazışma: Mesajlar penceresi, özetin üstünde açılır */
      if (b.hasAttribute("data-gw")) {
        a = b.getAttribute("data-gw");
        mesajKutusu(a, [["Hatırlatma", "Selamün aleyküm.\nOkuma yerinizi hatırlatmak isterim. Müsait olduğunuzda okuyabilirsiniz.\nAllah kabul etsin."], ["Teşvik", "Selamün aleyküm.\nOkumalarınız için teşekkür ederim. Az da olsa devam etmeniz çok kıymetli. Allah devamını nasip etsin.\nAllah kabul etsin."]], +b.getAttribute("data-oku"), telefonu(a), true);
      }
    };
    yaz(); raporTazele().then(function (v) { if (v && d.isConnected) yaz(); });
  }

  window.HPYon = { gunRapor: gunRapor, ustte: function (d) { return yigin[yigin.length - 1] === d; }, degisiklikler: degisiklikler, gunOzet: raporAl, gencOlc: gencOlc, istatistik: istatistik, bildirimler: function () { bildirimler(); }, zil: zilAc, gencler: gencler, menu: menu, yeral: yeral, cerceve: cerceve, kapat: kapat, katman: katman, soru: soru, simge: simge, taslakKutu: taslakKutu, hazirlar: hazirlar };
  /* Hatim al sayfası bu dosya gelmeden açıldıysa */
  var y0 = document.getElementById("yeral"); if (y0 && !y0.hidden) yeral(y0.querySelector(".ic"));
})();
