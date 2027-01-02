/* Hatim Panoları – hoca ve talebe takibi (2026-12-31, kullanıcı istedi). Sayfası: panolar/sinif/ · sunucu: Hatimyeral.gs sinif_.
   Bu dosya iki yerde yüklenir:
   - ana ekran (oku/): sınıfı olan telefonda "Ödeviniz var" / "Dinlenmeyi bekleyen okuyuş" satırı ve ☰ Menü'de "Hafızlık" (1.1.2027'ye kadar "Hoca ve talebe"). Sınıfı olmayan hiçbir şey görmez
     (yöneticide menü satırı hep vardır; katılmak isteyen Aile takibi penceresinden de geçer).
   - Kur'an sayfası (?odev=<sınıf>.<ödev>): altta ödevin çubuğu; "Okumaya başla" kontrol modunu açar (seskayit.js). Ödevin dışındaki ayetler soluk durur,
     ezber ödevinde kayıt sürerken yazı kapanır. Kayıt bitince "Hocama gönder" çıkar; kişi basmadan ses telefondan çıkmaz.
   hp_sinif_ana: 1 bölüm ana ekranda hep dursun (1.1.2027, kullanıcı istedi; ☰ Menü'deki Hafızlık satırının düğmesi yazar). Aynı satırdır: bekleyen okuyuş ya da ödev varsa onu yazar, yoksa bölümün adını
   hp_sinif_h: hocalık [{ s, a: anahtar, ad: sınıf, hoca }] · hp_sinif_t: talebelik [{ s, n, a, ad, hoca, on }] · hp_sinif_o: { <sınıf>: { z, O: ödevler, G: gönderdiklerim, B: hocada bekleyen sayısı } } */
(function () {
  "use strict";
  if (window.HPSinif) return;
  var KOK = new URL("../", document.currentScript.src).href, ANA = document.getElementById("liste");
  var API0 = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, J = function (k, v) { try { return JSON.parse(LSg(k)) || v; } catch (e) { return v; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  function gunFark(g) { var p = String(g).split("-"), d = new Date(); return Math.round((Date.UTC(p[0], p[1] - 1, p[2]) - Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
  function gunYaz(g) { var f = gunFark(g), p = String(g).split("-"), d = new Date(p[0], p[1] - 1, p[2]); return f === 0 ? "bugün" : f === 1 ? "yarın" : f === -1 ? "dün" : f > 1 && f < 7 ? GN[d.getDay()] : d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }); }
  function post(b) { return fetch(LSg("hp_yeral_api") || API0, { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  /* ödevin hâli: "" okunmadı · "g" gönderildi, hoca dinlemedi · 1 tamam · 2 tekrar istendi */
  function hal(o, G) { var x = (G || []).filter(function (g) { return g.o === o.id; }).sort(function (a, b) { return b.t - a.t; })[0]; return !x ? "" : x.z ? x.r : "g"; }
  function talebeAl(t) {   /* talebenin ödevleri: sunucudan alınır, telefonda da durur */
    return post({ op: "sinifTalebe", s: t.s, n: t.n, a: t.a }).then(function (j) {
      if (j && j.yok) { LSs("hp_sinif_t", J("hp_sinif_t", []).filter(function (x) { return x.s !== t.s || x.n !== t.n; })); var S = J("hp_sinif_o", {}); delete S[t.s]; LSs("hp_sinif_o", S); return j; }
      if (!j || !j.ok) throw 0; LSs("hp_sinif_t", J("hp_sinif_t", []).map(function (x) { if (x.s === t.s && x.n === t.n) { x.on = j.on; x.ad = j.ad; x.hoca = j.hoca; } return x; }));
      if (j.on) { var O = J("hp_sinif_o", {}); O[t.s] = { z: Date.now(), O: j.O, G: j.G.map(function (g) { return { id: g.id, o: g.o, t: g.t, z: g.z, r: g.r }; }) }; LSs("hp_sinif_o", O); } return j;
    });
  }
  function bul(id) {
    var p = String(id || "").split("."), t = J("hp_sinif_t", []).filter(function (x) { return x.s === p[0]; })[0], S = J("hp_sinif_o", {})[p[0]], o = t && S && (S.O || []).filter(function (x) { return x.id === p[1]; })[0];
    return o ? Object.assign({}, o, { id: id, o: p[1], hoca: t.hoca, t: t }) : null;
  }
  /* ödevden ayrı okunan yer de hocaya gönderilebilir (31.12.2026, kullanıcı istedi: kontrol, hafız, ezber modlarında okunanlar): her sınıf için bir alıcı */
  function serbest(a, b, y) { return J("hp_sinif_t", []).filter(function (t) { return t.on; }).map(function (t) { return { id: "sb." + t.s, o: "", y: y, a: a, b: b, hoca: t.hoca, t: t }; }); }
  var ciz = function () {}, X = window.HPSinif = { bul: bul, serbest: serbest, post: post, talebeAl: talebeAl, hal: hal, gunYaz: gunYaz, gunFark: gunFark, odev: function () { return ""; }, don: function () {}, gitti: function () {},
    var_: function () { return !!(J("hp_sinif_t", []).length || J("hp_sinif_h", []).length); }, ac: function () { location.href = KOK + "sinif/"; },
    /* seskayit.js gonder(): sesin yolu */
    yol: function (O, sn, z) {
      var k = function (op, y) { return Object.assign({ op: op, s: O.t.s, n: O.t.n, a: O.t.a }, y); };
      return { kim: "odev:" + O.id + (O.o ? "" : O.a + "-" + O.b), yok: "Hocanızın sınıfında görünmüyorsunuz. Hocanıza sorun.", bas: function (n, by) { return k("sinifSesBas", Object.assign({ o: O.o, pn: n, by: by, sn: Math.round(sn) }, O.o ? {} : { sb: { y: O.y, a: O.a, b: O.b } })); }, parca: function (y, i, v) { return k("sinifSesParca", { id: y.id, x: y.s, i: i, v: v }); },
        bit: function (y) { return k("sinifSesBit", { id: y.id, x: y.s, H: z ? z.hata.filter(function (h) { return h.tur !== "belirsiz" && !h.em; }).map(function (h) { return [h.v, h.i, h.sv, h.tur, h.ol || "", h.du || "", h.t0 || 0, h.t1 || 0, h.y == null ? -1 : h.y, h.sonra ? 1 : 0, h.bag || 0]; }) : [], K: z ? z.kelime.map(function (w) { return [w.v, w.i, w.t0, w.t1]; }) : [] }); } };
    },
    /* ☰ Menü satırı: düğmesi ana ekrana ekler / kaldırır, satırın geri kalanı bölümü açar (2.1.2027, kullanıcı sordu) */
    menu: function (ic, satir) {
      if (!X.var_() && !LSg("hp_key")) return;
      if (!ANA) { ic.appendChild(satir("🎓", "Hafızlık", null, X.ac, "Hoca ve talebe")); return; }
      var r = satir("🎓", "Hafızlık", "…", function (e) { e.stopPropagation(); try { if (LSg("hp_sinif_ana") === "1") localStorage.removeItem("hp_sinif_ana"); else localStorage.setItem("hp_sinif_ana", "1"); } catch (h) {} yz(); ciz(); }, "Hoca ve talebe"), b = r.querySelector(".sd"), y = r.querySelector(".sy"),
        yz = function () { var v = LSg("hp_sinif_ana") === "1"; b.textContent = v ? "Kaldır" : "Ana ekrana ekle"; b.setAttribute("aria-label", v ? "Hafızlık'ı ana ekrandan kaldır" : "Hafızlık'ı ana ekrana ekle"); };
      yz(); r.style.cursor = "pointer"; r.onclick = X.ac; y.setAttribute("role", "button"); y.tabIndex = 0; y.onkeydown = function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); X.ac(); } }; ic.appendChild(r);
    } };

  /* ---------- ana ekran ---------- */
  if (ANA) {
    var st0 = document.createElement("style"); st0.textContent = "#sinifSat{display:flex;align-items:center;gap:10px;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px 14px;border:1.5px solid #d9ad3f;border-radius:16px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;text-align:left;cursor:pointer}#sinifSat span{flex:1;min-width:0}#sinifSat b,#sinifSat small{display:block;overflow-wrap:anywhere}#sinifSat small{font-size:.88rem}#sinifSat i{font-style:normal;opacity:.7}"; document.head.appendChild(st0);
    ciz = function () {
      var S = J("hp_sinif_o", {}), e = document.getElementById("sinifSat"), h = "";
      /* giriş ekranında da çıkar: bağlantıyla katılan talebe uygulamaya isimle girmemiş olabilir */
      var n = 0; J("hp_sinif_h", []).forEach(function (x) { n += (S[x.s] || {}).B || 0; }); if (n) h = "<b>" + n + " okuyuş sizi bekliyor</b><small>Dinleyip değerlendirin</small>";
      else { var L = []; J("hp_sinif_t", []).forEach(function (t) { var s = S[t.s] || {}; (s.O || []).forEach(function (o) { var k = hal(o, s.G); if ((k === "" || k === 2) && gunFark(o.g) >= -7) L.push([o, k]); }); }); L.sort(function (a, b) { return a[0].g < b[0].g ? -1 : 1; });
        if (L.length) h = "<b>" + (L.length > 1 ? L.length + " ödeviniz var" : L[0][1] === 2 ? "Ödevi yeniden okuyun" : "Ödeviniz var") + "</b><small>" + esc(L[0][0].y) + " · son gün " + gunYaz(L[0][0].g) + "</small>"; }
      if (!h && LSg("hp_sinif_ana") === "1" && (X.var_() || LSg("hp_key"))) { var hs = J("hp_sinif_h", [])[0], ts = J("hp_sinif_t", [])[0]; h = "<b>Hafızlık</b><small>" + (hs ? esc(hs.ad) + " · dersler ve çizelge" : ts ? esc(ts.ad) + " · ödevlerim" : "Hoca ve talebe") + "</small>"; }
      if (!h || window.HP_PANO_ONIZ) { if (e) e.remove(); return; } if (e && e._h === h && e.isConnected) return; if (e) e.remove();
      e = document.createElement("button"); e.id = "sinifSat"; e.type = "button"; e._h = h; e.innerHTML = '<span aria-hidden="true" style="flex:none;display:flex">' + (window.HPSimge ? HPSimge("🎓") : "") + '</span><span>' + h + "</span><i>›</i>"; e.onclick = X.ac; ANA.insertBefore(e, ANA.firstChild);
    };
    var bak = function () {
      ciz(); if (window.HP_PANO_ONIZ || !X.var_()) return; var S = J("hp_sinif_o", {}), eski = function (s) { return Date.now() - ((S[s] || {}).z || 0) > 6e5; };
      J("hp_sinif_t", []).forEach(function (t) { if (eski(t.s)) talebeAl(t).then(ciz, function () {}); });
      J("hp_sinif_h", []).forEach(function (t) { if (eski(t.s)) post({ op: "sinifHoca", s: t.s, a: t.a }).then(function (j) { if (!j || !j.ok) return; var O = J("hp_sinif_o", {}); O[t.s] = { z: Date.now(), B: j.G.filter(function (g) { return !g.z; }).length }; LSs("hp_sinif_o", O); ciz(); }, function () {}); });
    };
    setTimeout(bak, 1200); setInterval(ciz, 4000); document.addEventListener("visibilitychange", function () { if (!document.hidden) bak(); }); return;
  }

  /* ---------- Kur'an sayfası: ödev ---------- */
  var OD = bul(new URLSearchParams(location.search).get("odev")); if (!OD || !window.koAyet && !document.getElementById("okKon")) return;
  var kok = document.documentElement, st = document.createElement("style"), c = document.createElement("div"), goz = document.createElement("button"), bitti = false;
  st.textContent = ".ay.odD{opacity:.3}#odC{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:calc(100vw - 20px);max-width:520px;padding:7px 7px 7px 16px;border-radius:20px;border:1.5px solid #d9ad3f;background:#fbf0d6;color:#245e4a;box-shadow:0 4px 16px rgba(0,0,0,.28);font:600 .9rem/1.3 system-ui,sans-serif;direction:ltr;transition:bottom .25s}:root[data-theme=dark] #odC{background:#36493a;color:#f3e3b5}#odC span{flex:1;min-width:0;overflow-wrap:anywhere}#odC b{display:block;font-size:1rem}#odC button{flex:none;min-height:48px;padding:0 16px;border:0;border-radius:15px;background:#c9a24a;color:#1d2a24;font:800 1rem system-ui,sans-serif;cursor:pointer}#okKon.acik~#odC{bottom:calc(66px + env(safe-area-inset-bottom))}html.skA #odC,html.kmS #odC,html.ezA #odC,html.sesA #odC{display:none}body:has(>.perde) #odC{display:none}" +
    "html.odE.skA:not(.odG) #icerik .sayfa .ay:not(.sure),html.odE.skA:not(.odG) #icerik .sayfa .metin .hk{visibility:hidden}#odG{display:none;position:fixed;left:10px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:19;min-height:44px;padding:0 15px;border:1.5px solid #d9ad3f;border-radius:22px;background:#fbf0d6;color:#245e4a;font:700 .9rem system-ui,sans-serif;cursor:pointer}:root[data-theme=dark] #odG{background:#36493a;color:#f3e3b5}html.odE.skA #odG{display:block}@media print{#odC,#odG{display:none}}";
  document.head.appendChild(st); c.id = "odC"; goz.id = "odG"; goz.type = "button"; if (OD.ez) kok.classList.add("odE");
  var gozYaz = function () { goz.textContent = kok.classList.contains("odG") ? "Yazıyı kapat" : "Yazıyı göster"; }; gozYaz(); goz.onclick = function (e) { e.stopPropagation(); kok.classList.toggle("odG"); gozYaz(); };
  function cubuk() { c.innerHTML = "<span><b>" + (bitti ? "✓ Hocanıza gönderildi" : "Ödev: " + esc(OD.y)) + "</b>" + (bitti ? esc(OD.y) : (OD.ez ? "Ezberden, okurken yazı kapanır" : "Yüzünden") + " · son gün " + gunYaz(OD.g)) + '</span><button type="button">' + (bitti ? "Ödevlerim" : "Oku") + "</button>"; c.querySelector("button").onclick = function () { if (bitti) X.don(); else if (window.HPSesKayit) { kok.classList.remove("odG"); gozYaz(); HPSesKayit.bas(1); } }; }
  cubuk(); [c, goz].forEach(function (x) { ["click", "touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { x.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); }); });
  /* ödevin dışındaki ayetler soluk; sonradan eklenen sayfalarda da */
  var bz = 0; function soluk() { bz = 0; [].forEach.call(document.querySelectorAll("#icerik .ay[data-v]"), function (e) { var v = +e.dataset.v, ic = v >= OD.i && v <= OD.s || v % 1000 < 1 && Math.floor(v / 1000) === Math.floor(OD.i / 1000) && OD.i % 1000 === 1; if (e.classList.contains("odD") === ic) e.classList.toggle("odD", !ic); }); }
  function kur() { document.body.appendChild(c); document.body.appendChild(goz); soluk(); var k = document.getElementById("icerik"); if (k) new MutationObserver(function () { if (!bz) bz = setTimeout(soluk, 60); }).observe(k, { childList: true }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", kur); else kur();
  X.odev = function (p) { return p >= OD.a - 1 && p <= OD.b + 1 ? OD.id : ""; };
  X.don = function () { location.href = KOK + "sinif/"; };
  X.gitti = function (O) { if (O.id !== OD.id) return; bitti = true; cubuk(); var S = J("hp_sinif_o", {}), s = S[OD.t.s]; if (s) { s.G = (s.G || []).concat({ id: "yeni", o: OD.o, t: Date.now(), z: 0, r: 0 }); LSs("hp_sinif_o", S); } };
})();
