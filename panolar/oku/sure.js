/* Hatim Panoları – okuma uygulaması: ana ekranda bugünkü okuma süresi ve isteğe bağlı günlük hedef.
   Süre, okuma sayfalarının telefona yazdığı okuma geçmişinden (hp_gecmis) hesaplanır; hiçbir yere gönderilmez.
   Uygulamayı yalnız yer takibi için kullanana satır çıkmaz: bugün EN_AZ dakika okunmuşsa ya da hedef seçilmişse görünür.
   "0 dk" ya da "hedefe ulaşılmadı" yazılmaz. Hedef: hp_sure_hedef (dakika).
   Satıra dokununca son 7 gün ve hedef seçimi açılır (☰ Menü → Okuma geçmişi'nden de açılır). */
(function () {
  "use strict";
  var EN_AZ = 5, HEDEF = [0, 10, 20, 30, 40, 60];
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  var GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var yaz = function (dk) { var h = Math.floor(dk / 60); return h ? h + " sa" + (dk % 60 ? " " + dk % 60 + " dk" : "") : dk + " dk"; };
  var hedef = function () { return Math.max(0, +LSg("hp_sure_hedef") || 0); };
  /* son n günün dakikaları: [{ d: gün, dk }], bugün başta */
  function gunler(n) {
    var L = [], G = {}, R = []; try { L = JSON.parse(LSg("hp_gecmis") || "[]") || []; } catch (e) {}
    (Array.isArray(L) ? L : []).forEach(function (x) { if (x && x.t) { var k = new Date(x.t).toDateString(); G[k] = (G[k] || 0) + (+x.s || 0); } });
    for (var i = 0; i < n; i++) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); R.push({ d: d, dk: Math.floor((G[d.toDateString()] || 0) / 60) }); }
    return R;
  }

  var st = document.createElement("style");
  st.textContent =
    "#sureSat{display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px 12px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-size:.94rem;font-weight:700;text-align:left;cursor:pointer}" +
    "#sureSat svg{flex:none}#sureSat span{flex:1;min-width:0}#sureSat i{font-style:normal;opacity:.7}" +
    ".sureB{display:block;height:7px;border-radius:4px;background:var(--cizgi,#e7cfa9);overflow:hidden}.sureB b{display:block;height:100%;border-radius:4px;background:#d9ad3f}#sureSat .sureB{flex-basis:100%}" +
    ".sureG{display:grid;grid-template-columns:auto 1fr auto;gap:9px 10px;align-items:center;margin:4px 0 12px;font-size:.95rem}.sureG em{font-style:normal;font-weight:700;text-align:right;white-space:nowrap}" +
    ".sureH{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.sureH button{flex:1 0 28%;min-height:42px;border-radius:10px;border:1px solid var(--cizgi,#e7cfa9);background:transparent;color:inherit;font:inherit;font-weight:700}.sureH button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}" +
    ".sureT{margin:0 0 12px;text-align:center}.sureP{margin:12px 0 0;font-weight:700}";
  document.head.appendChild(st);

  function ciz() {
    var ana = document.getElementById("liste"), eski = document.getElementById("sureSat"), M = window.HPMetin;
    var ekr = ana && ana.getAttribute("data-ekran"), dk = gunler(1)[0].dk, h = hedef();
    var gor = ana && ekr !== "giris" && (ekr === "kayitsiz" || ana.querySelector("a.yer")) && (!M || M.goster("sure_satir")) && (h || dk >= EN_AZ);
    if (!gor) { if (eski) eski.remove(); return; }
    var y = !dk ? "Günlük hedefiniz " + yaz(h) : "Bugün " + yaz(dk) + " okudunuz" + (!h ? "" : dk >= h ? " · hedef tamam ✓" : " <i>· hedef " + yaz(h) + "</i>");
    var ic = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg><span>' + y + '</span><i>›</i>' +
      (h && dk ? '<span class="sureB"><b style="width:' + Math.min(100, Math.round(100 * dk / h)) + '%"></b></span>' : "");
    var b = eski || document.createElement("button");
    if (b._ic !== ic) { b.innerHTML = ic; b._ic = ic; }
    if (eski) return;
    b.id = "sureSat"; b.type = "button"; b.onclick = panel;
    var k = document.getElementById("kitaplar"); if (k && k.parentNode === ana) ana.insertBefore(b, k.nextSibling); else ana.insertBefore(b, ana.querySelector("a.yer") || ana.firstChild);
  }

  function panel() {
    if (!window.HPBild || !HPBild.pencere) return;
    var P = HPBild.pencere("⏱ Okuma süreniz", 1), ic = P.ic;
    var doldur = function () {
      var G = gunler(7), h = hedef(), en = Math.max(h, 1), top = 0;
      G.forEach(function (g) { top += g.dk; en = Math.max(en, g.dk); });
      ic.innerHTML = '<div class="sureG">' + G.map(function (g, i) {
        return "<span>" + (i ? GN[g.d.getDay()] : "Bugün") + '</span><span class="sureB"><b style="width:' + Math.round(100 * g.dk / en) + '%"></b></span><em>' + (g.dk ? yaz(g.dk) + (h && g.dk >= h ? " ✓" : "") : "–") + "</em>";
      }).join("") + "</div>" + (top ? '<p class="sureT">Son 7 gün: <b>' + yaz(top) + "</b></p>" : "") +
        '<p class="sureP">Günlük hedef</p><div class="sureH">' + HEDEF.map(function (x) { return '<button type="button" data-h="' + x + '" aria-pressed="' + (x === h) + '">' + (x ? x + " dk" : "Yok") + "</button>"; }).join("") + "</div>" +
        '<p class="not">Uygulamadan okuduğunuz süredir; ekrana 5 dakika dokunulmazsa sayım durur. Yalnız bu telefonda tutulur.</p>';
      [].forEach.call(ic.querySelectorAll("[data-h]"), function (b) { b.onclick = function () { LSs("hp_sure_hedef", +b.getAttribute("data-h") ? b.getAttribute("data-h") : ""); doldur(); ciz(); }; });
    };
    doldur();
  }

  var ana = document.getElementById("liste");
  if (ana) { new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] }); setTimeout(ciz, 0); }
  addEventListener("pageshow", ciz); document.addEventListener("visibilitychange", function () { if (!document.hidden) ciz(); });
  window.HPSure = { panel: panel };
})();
