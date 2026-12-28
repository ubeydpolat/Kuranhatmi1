/* Hatim Panoları – okuma uygulaması: gençlerin okunmayan Üç Aylar yerlerini yöneticinin tekrarlı okuması
   Yalnız yönetici cihazında (hp_key) yüklenir. Yerler ana ekranda hatim yerlerinin altında "Tekrarlı okumalar" satırında durur; her birinin sayacı var:
   sayaca ya da okuma sayfasındaki "Okudum"a (kuran-oku ?tl=) her dokunuş bir okuma sayar. Gencin kaydına ve hatimdeki yerine dokunulmaz.
   Sorulması açık olan gencin (Gençler → kişi) dünkü yeri okunmamışsa ertesi gün sorulur; "Eklensin" denirse o yere bir okuma daha eklenir.
   hp_telafi: { L: [{ i: kimlik, k: katlanmış ad, ad, p: kuran-oku yeri, yer, sy, n: hedef, s: okunan, t: son okunan gün }],
     sor: { k: son sorulan gün }, id: uygulanan hazır liste (sunucu: gencListe tl), gun: bugünkü bakış bitti } */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var ana = document.getElementById("liste");
  if (!LSg("hp_key") || !ana || window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search)) return;
  var EN_COK = 5;   /* uygulama birkaç gün açılmadıysa en çok bu kadar gün geriye sorulur */
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var kat = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var tamlayan = function (ad) { var h = ad.toLocaleLowerCase("tr"), u = (h.match(/[aeıioöuüâîû]/g) || ["i"]).pop(); return ad + "'" + (/[aeıioöuüâîû]$/.test(h) ? "n" : "") + (/[aıâ]/.test(u) ? "ı" : /[ouû]/.test(u) ? "u" : /[öü]/.test(u) ? "ü" : "i") + "n"; };
  function oku() { var V = null; try { V = JSON.parse(LSg("hp_telafi") || "null"); } catch (e) {} V = V && typeof V === "object" ? V : {}; V.L = Array.isArray(V.L) ? V.L : []; V.sor = V.sor || {}; return V; }
  function yaz(V) { try { localStorage.setItem("hp_telafi", JSON.stringify(V)); } catch (e) {} }
  function kimlik(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  var sayfaY = function (n) { return !n ? "" : n < 1 ? "1 sayfadan az" : String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).replace(".", ",") + " sayfa"; };
  /* tamamlananlar ertesi güne kadar ✓ ile durur, sonra kalkar */
  function duran(V) { var g = bugun(); return V.L.filter(function (x) { return x.s < x.n || x.t === g; }); }
  function ekle(V, g, n) {   /* g: gencListe kişisi */
    if (!g.uc || !(n > 0)) return false;
    V.L = duran(V); var i = kimlik(kat(g.ad) + "|" + g.uc.p), x = V.L.filter(function (y) { return y.i === i; })[0];
    if (x) x.n += n; else V.L.push({ i: i, k: kat(g.ad), ad: g.oku || g.ad, p: g.uc.p, yer: g.uc.y, sy: g.uc.sy, n: n, s: 0 });
    return true;
  }
  function say(i, d) {
    var V = oku(), x = V.L.filter(function (y) { return y.i === i; })[0]; if (!x) return;
    x.s = Math.max(0, Math.min(x.n, x.s + d)); if (d > 0) x.t = bugun(); yaz(V); ciz();
  }

  /* ---------- ana ekran ---------- */
  var st = document.createElement("style");
  st.textContent = "#telafi{margin:0 0 8px}#telafi>.yer{margin:0;font:inherit}#telafi>.yer[aria-expanded=true]{border-radius:16px 16px 0 0}#telafi>.yer[aria-expanded=true] .ok{transform:rotate(90deg)}" +
    "#telafi .tlL{border:1px solid var(--cizgi);border-top:0;border-radius:0 0 16px 16px;background:var(--kart);color:var(--ink);padding:0 12px 6px}" +
    "#telafi .tlS{display:flex;align-items:center;gap:8px;padding:8px 0;border-top:1px solid var(--cizgi)}#telafi .tlS:first-child{border-top:0}" +
    "#telafi .tlA{flex:1;min-width:0;padding:4px 0;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}#telafi .tlA b{display:block;font-weight:800;font-size:1rem;overflow-wrap:anywhere}#telafi .tlA small{display:block;color:var(--soft);font-size:.85rem;font-weight:600}" +
    "#telafi .tlE{flex:none;width:38px;height:44px;border:0;background:transparent;color:var(--soft);font:700 1.3rem/1 system-ui,sans-serif;cursor:pointer}#telafi .tlE[disabled]{visibility:hidden}" +
    "#telafi .tlN{flex:none;min-width:84px;min-height:44px;padding:0 12px;border:2px solid #d9ad3f;border-radius:999px;background:#fbf0d6;color:#245e4a;font:800 1rem/1 system-ui,sans-serif;cursor:pointer}#telafi .tlN[disabled]{background:transparent;color:inherit;border-color:var(--cizgi);cursor:default}" +
    ".tlQ label{display:flex;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--cizgi)}.tlQ label:first-of-type{border-top:0}.tlQ input{flex:none;width:22px;height:22px;margin:0;accent-color:#b8892d}.tlQ small{display:block;color:var(--soft)}.tlQ .d{margin-top:12px}";
  document.head.appendChild(st);
  var acik = false;
  function ciz() {
    var e = document.getElementById("telafi"), V = oku(), L = duran(V);
    if (!L.length || ana.getAttribute("data-ekran") === "giris") { if (e) e.remove(); return; }
    var top = L.reduce(function (a, x) { return a + x.n; }, 0), ok = L.reduce(function (a, x) { return a + x.s; }, 0);
    var h = '<button type="button" class="yer hs" aria-expanded="' + acik + '"><span class="ik">🌙</span><span class="ad"><b>Tekrarlı okumalar</b><span class="ek sg">Gençlerin Üç Aylar yerleri</span></span><span class="sag">' + ok + "/" + top + '</span><span class="ok">›</span></button>' +
      (acik ? '<div class="tlL">' + L.map(function (x) {
        var bit = x.s >= x.n;
        return '<div class="tlS"><button type="button" class="tlA" data-ac="' + x.i + '"><b>' + esc(x.ad) + " ›</b><small>" + esc(x.yer) + (x.sy ? " · " + sayfaY(x.sy) : "") + "</small></button>" +
          '<button type="button" class="tlE" data-ek="' + x.i + '" aria-label="' + esc(tamlayan(x.ad)) + ' yerinden bir okumayı geri al"' + (x.s ? "" : " disabled") + ">−</button>" +
          '<button type="button" class="tlN" data-say="' + x.i + '" aria-label="' + esc(tamlayan(x.ad)) + " yeri, " + x.n + " okumadan " + x.s + ' okundu; bir okuma say"' + (bit ? " disabled" : "") + ">" + (bit ? "✓ " : "") + x.s + "/" + x.n + (bit ? "" : " ＋") + "</button></div>";
      }).join("") + "</div>" : "");
    if (e && e._h === h) return; if (e) e.innerHTML = h;
    else {
      e = document.createElement("div"); e.id = "telafi"; e.innerHTML = h; ana.insertBefore(e, ana.querySelector(":scope > .secim, :scope > .son, :scope > #aileSat"));
      e.onclick = function (o) {
        var b = o.target.closest("button"); if (!b) return;
        if (b.hasAttribute("data-say")) return say(b.getAttribute("data-say"), 1);
        if (b.hasAttribute("data-ek")) return say(b.getAttribute("data-ek"), -1);
        if (b.hasAttribute("data-ac")) { var x = oku().L.filter(function (y) { return y.i === b.getAttribute("data-ac"); })[0]; if (x) location.href = adres(x); return; }
        acik = !acik; ciz();
      };
    }
    e._h = h;
  }
  function adres(x) { return "../kuran-oku/?p=" + encodeURIComponent(x.p) + "&tl=" + x.i + "&hb=" + encodeURIComponent("Üç Aylar Hatmi") + "&y=1&geri=" + encodeURIComponent(location.origin + location.pathname); }

  /* ---------- ertesi gün sorusu ---------- */
  /* o gün okundu mu: "Okudum" işareti ya da yeterli süre ölçümü (yonetici.js gencOlc) */
  function okunmus(g, gun) {
    if ((g.okd || []).some(function (z) { return z.pano === "ucaylar" && z.e === gun; })) return true;
    var R = (g.K || []).filter(function (r) { return r.pano === "ucaylar" && r.gs <= gun && r.ge >= gun; });
    return !!(R.length && window.HPYon && HPYon.gencOlc && HPYon.gencOlc(R, g.hiz).yeter);
  }
  function hazir(V, j) {   /* sunucudan gelen hazır liste: bir kez uygulanır */
    var t = j.tl; if (!t || !t.id || t.id === V.id) return;
    V.id = t.id; j.liste.forEach(function (g) {
      if ((t.kim || []).indexOf(kat(g.ad)) < 0 && (t.kim || []).indexOf(kat(g.oku)) < 0) return;
      ekle(V, g, +t.n || 0); V.sor[kat(g.ad)] = Math.max(V.sor[kat(g.ad)] || 0, +t.gun || bugun() - 1);
    });
  }
  function bak(j) {
    var V = oku(), g0 = bugun(), S = []; hazir(V, j);
    Object.keys(V.sor).forEach(function (k) { if (!j.liste.some(function (g) { return kat(g.ad) === k; })) delete V.sor[k]; });   /* listeden çıkarılan */
    j.liste.forEach(function (g) {
      var s = V.sor[kat(g.ad)]; if (s == null || !g.uc || (g.vk || []).length) return;   /* yeri zaten her gün yöneticide olan sorulmaz */
      var G = []; for (var d = Math.max(s + 1, g0 - EN_COK); d < g0; d++) if (!okunmus(g, d)) G.push(d);
      if (G.length) S.push({ g: g, n: G.length, G: G });
    });
    if (!S.length) V.gun = g0;
    yaz(V); ciz(); if (S.length) sor(S);
  }
  var gunAd = function (d) { return new Date(d * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }); };
  function sor(S) {
    if (document.hidden || (window.HPKurAcik && HPKurAcik()) || document.querySelector(".yonK, .yonSoru, .hpAyar, .hpSoru, .perde, #gKart") || ana.getAttribute("data-ekran") === "giris") { setTimeout(function () { sor(S); }, 5000); return; }
    var g0 = bugun(), dun = S.every(function (x) { return x.n === 1 && x.G[0] === g0 - 1; }), d = document.createElement("div"); d.className = "yonSoru";
    d.innerHTML = '<div class="tlQ" role="dialog" aria-modal="true"><p><b>' + (dun ? "Dün okunmayan" : "Okunmayan") + " Üç Aylar yerleri sizin okumanıza eklensin mi?</b></p>" + S.map(function (x, i) {
      return '<label><input type="checkbox" checked value="' + i + '"><span><b>' + esc(x.g.oku || x.g.ad) + "</b><small>" + esc(x.g.uc.y) + (x.g.uc.sy ? " · " + sayfaY(x.g.uc.sy) : "") + (dun ? "" : " · " + x.G.map(gunAd).join(", ")) + "</small></span></label>"; }).join("") +
      '<div class="d"><button type="button" data-h>Eklenmesin</button><button type="button" class="ana" data-e>Eklensin</button></div></div>';
    var ac = d.querySelector("[data-e]");
    d.onchange = function () { ac.disabled = !d.querySelector("input:checked"); };
    d.onclick = function (e) {
      if (e.target === d) return d.remove();   /* cevapsız kapatılırsa sonraki açılışta yine sorulur */
      var evet = e.target.hasAttribute("data-e"); if (!evet && !e.target.hasAttribute("data-h")) return;
      var V = oku(); S.forEach(function (x, i) { if (evet && d.querySelector('input[value="' + i + '"]').checked) ekle(V, x.g, x.n); if (V.sor[kat(x.g.ad)] != null) V.sor[kat(x.g.ad)] = g0 - 1; });
      V.gun = g0; yaz(V); d.remove(); ciz();
    };
    document.body.appendChild(d);
  }
  var aliniyor = false;
  function al() {
    if (aliniyor || document.hidden || oku().gun === bugun() || ana.getAttribute("data-ekran") === "giris" || document.querySelector(".tlQ")) return; aliniyor = true;
    fetch((window.HP_APILER || [])[0], { method: "POST", body: JSON.stringify({ op: "gencListe", tl: 1, k: LSg("hp_key") }), redirect: "follow" }).then(function (r) { return r.json(); })
      .then(function (j) { if (j && j.liste && j.tl !== undefined) bak(j); }).catch(function () {}).then(function () { aliniyor = false; });   /* tl yoksa sunucu henüz eski: sonra yeniden bakılır */
  }

  /* ---------- Gençler sayfasındaki ayar (yonetici.js ayrinti) ---------- */
  window.HPTelafi = {
    html: function (g) {
      if (!g.uc) return ""; var V = oku(), k = kat(g.ad), T = V.L.filter(function (x) { return x.k === k && x.s < x.n; }), kl = T.reduce(function (a, x) { return a + x.n - x.s; }, 0);
      return "<h4>Üç Aylar yerini tekrarlı okumam</h4>" + (kl ? "<p><span>" + kl + " okuma kaldı</span></p>" : "") + '<div class="gH"><button type="button" data-tl="1">＋1 okuma</button><button type="button" data-tl="5">＋5 okuma</button>' + (kl ? '<button type="button" data-tl="0">Kalanı çıkar</button>' : "") + "</div>" +
        ((g.vk || []).length ? "" : '<h4>Okumadığı günün ertesinde bana sor</h4><div class="gH"><button type="button" data-tlsor="0" aria-pressed="' + (V.sor[k] == null) + '">Kapalı</button><button type="button" data-tlsor="1" aria-pressed="' + (V.sor[k] != null) + '">Açık</button></div>');
    },
    ekle: function (g, n) { var V = oku(), k = kat(g.ad); if (n) ekle(V, g, n); else V.L.forEach(function (x) { if (x.k === k) x.n = x.s; }); V.L = duran(V); yaz(V); ciz(); },
    cikar: function (ad) { var V = oku(), a = kat(ad); V.L = V.L.filter(function (x) { return x.k !== a && kat(x.ad) !== a; }); delete V.sor[a]; yaz(V); ciz(); },   /* kişi bütünüyle çıkar: yeri artık yöneticide (yonetici.js acikIslem) */
    sor: function (g, a) { var V = oku(), k = kat(g.ad); if (!a) delete V.sor[k]; else if (V.sor[k] == null) V.sor[k] = bugun() - 1; yaz(V); }
  };
  new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] });
  addEventListener("pageshow", ciz); ciz(); setTimeout(al, 4000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(al, 1500); });
})();
