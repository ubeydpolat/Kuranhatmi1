/* Hatim Panoları – okuma uygulaması: gençlerin okunmayan Üç Aylar yerlerini yöneticinin tekrarlı okuması
   Yalnız yönetici cihazında (hp_key) yüklenir. Yerler ana ekranda hatim yerlerinin altında "Tekrarlı okumalar" satırında durur; her birinin sayacı var:
   sayaca ya da okuma sayfasındaki "Okudum"a (kuran-oku ?tl=) her dokunuş bir okuma sayar. Gencin kaydına ve hatimdeki yerine dokunulmaz.
   Gençler → kişi kartındaki ekleme düğmeleri ve ertesi gün sorusu 29.12.2026'da kaldırıldı; yalnız önceden eklenmiş okumalar durur.
   hp_telafi: { L: [{ i: kimlik, k: katlanmış ad, ad, p: kuran-oku yeri, yer, sy, n: hedef, s: okunan, t: son okunan gün }] } (eski kayıtlarda sor, id, gun da bulunur; kullanılmaz) */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var ana = document.getElementById("liste");
  if (!LSg("hp_key") || !ana || window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search)) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var kat = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/ı/g, "i").replace(/ş/g, "s").replace(/ç/g, "c").replace(/ğ/g, "g").replace(/ö/g, "o").replace(/ü/g, "u").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  var tamlayan = function (ad) { var h = ad.toLocaleLowerCase("tr"), u = (h.match(/[aeıioöuüâîû]/g) || ["i"]).pop(); return ad + "'" + (/[aeıioöuüâîû]$/.test(h) ? "n" : "") + (/[aıâ]/.test(u) ? "ı" : /[ouû]/.test(u) ? "u" : /[öü]/.test(u) ? "ü" : "i") + "n"; };
  function oku() { var V = null; try { V = JSON.parse(LSg("hp_telafi") || "null"); } catch (e) {} V = V && typeof V === "object" ? V : {}; V.L = Array.isArray(V.L) ? V.L : []; return V; }
  function yaz(V) { try { localStorage.setItem("hp_telafi", JSON.stringify(V)); } catch (e) {} }
  var sayfaY = function (n) { return !n ? "" : n < 1 ? "1 sayfadan az" : String(n < 10 ? Math.round(n * 10) / 10 : Math.round(n)).replace(".", ",") + " sayfa"; };
  /* tamamlananlar ertesi güne kadar ✓ ile durur, sonra kalkar */
  function duran(V) { var g = bugun(); return V.L.filter(function (x) { return x.s < x.n || x.t === g; }); }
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
    "#telafi .tlN{flex:none;min-width:84px;min-height:44px;padding:0 12px;border:2px solid #d9ad3f;border-radius:999px;background:#fbf0d6;color:#245e4a;font:800 1rem/1 system-ui,sans-serif;cursor:pointer}#telafi .tlN[disabled]{background:transparent;color:inherit;border-color:var(--cizgi);cursor:default}";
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

  window.HPTelafi = {
    cikar: function (ad) { var V = oku(), a = kat(ad); V.L = V.L.filter(function (x) { return x.k !== a && kat(x.ad) !== a; }); if (V.sor) delete V.sor[a]; yaz(V); ciz(); },   /* kişi bütünüyle çıkar: yeri artık yöneticide (yonetici.js acikIslem) */
  };
  new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] });
  addEventListener("pageshow", ciz); ciz();
})();
