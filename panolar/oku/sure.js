/* Hatim Panoları – okuma uygulaması: ana ekranda bugünkü okuma süresi ve isteğe bağlı günlük hedef.
   Süre, okuma sayfalarının telefona yazdığı okuma geçmişinden (hp_gecmis) hesaplanır; hiçbir yere gönderilmez.
   Uygulamayı yalnız yer takibi için kullanana satır çıkmaz: bugün EN_AZ dakika okunmuşsa ya da hedef seçilmişse görünür.
   "0 dk" ya da "hedefe ulaşılmadı" yazılmaz. Hedef: hp_sure_hedef (dakika).
   Okurken (kuran-oku, risale-oku) aynı süre üst şeritte durur ve ilerler: bugün 1 dakika dolunca çıkar, dokununca aynı pencere açılır.
   Tam mushaf sayfasında şerit gizliyken sayfanın üst satırındaki adın yanında yazar. İstemeyen kapatır (hp_sure_oku_yok).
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
    ".sureC{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:600}.sureC input{width:22px;height:22px;margin:0;accent-color:#b8892d}.kutu .not{font-size:.88rem;opacity:.8;margin:8px 0 0}" +
    /* okuma sayfası: vakit · süre · sayfa · kalan */
    "#ustBant.sureV .sat{display:flex;justify-content:space-between}#ustBant.sureV .sat>*{flex:0 0 auto}#ustBant.sureV #vakit{flex:0 1 auto;min-width:0}" +
    /* görünüşü sayfa kutusuyla (.syfK) aynı; yer darsa .dar simgesiz, .dar2 ayrıca küçük rakam ve dar kenar */
    "#sureB{margin:0;min-height:0;gap:4px;cursor:pointer}#sureB[hidden]{display:none}#sureB svg{flex:none}#sureB b{margin-right:0}#sureB i{font-style:normal;opacity:.75}#sureB.dar svg,#sureB.dar2 svg{display:none}#ustBant #sureB.dar2{padding:0 5px;gap:2px}#sureB.dar2 b{font-size:inherit}" +
    "html.tamS.sureY .sayfa .sbas>span:first-child{white-space:nowrap}html.tamS.sureY .sayfa .sbas>span:first-child::after{content:' · ' var(--sureM)}html.tamS.sureY .tamN>span:last-child::before{content:var(--sureM) ' · '}" +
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
    var k = document.getElementById("kitaplar"); if (k && k.parentNode === ana) ana.insertBefore(b, k.nextSibling); else ana.insertBefore(b, ana.querySelector("a.yer,.hkKart,#shKart") || ana.firstChild);
  }

  /* okuma sayfasının üst şeridindeki süre; sığmazsa önce simge, sonra büyük rakam, en son hedef bırakılır */
  function serit() {
    var bant = document.getElementById("ustBant"), sy = document.getElementById("sayfaB"), r = document.documentElement; if (!bant || !sy) return;
    var M = window.HPMetin, h = hedef(), dk = gunler(1)[0].dk, gor = dk > 0 && !LSg("hp_sure_oku_yok") && (!M || M.goster("sure_satir")), b = document.getElementById("sureB");
    if (!b) { b = document.createElement("button"); b.id = "sureB"; b.className = "syfK"; b.type = "button"; b.setAttribute("aria-label", "Bugünkü okuma süreniz"); b.onclick = function (e) { e.stopPropagation(); panel(); }; sy.parentNode.insertBefore(b, sy); }
    b.hidden = !gor; bant.classList.toggle("sureV", gor); r.classList.toggle("sureY", gor); if (!gor) return;
    var kisa = "<b>" + dk + "</b> dk" + (h && dk >= h ? " ✓" : ""), uzun = h && dk < h ? "<b>" + dk + "</b><i>/"  + h + "</i> dk" : kisa;
    var koy = function (x) { b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>' + x; };
    var sat = b.parentNode, v = document.getElementById("vakit"), dolu = function () { return sat.scrollWidth > sat.clientWidth || (v && v.scrollWidth > v.clientWidth); };
[[uzun, ""], [uzun, "dar"], [uzun, "dar2"], [kisa, "dar"], [kisa, "dar2"], [kisa.replace(" ✓", ""), "dar2"]].some(function (x) { b.className = "syfK " + x[1]; koy(x[0]); return !dolu(); });
    r.style.setProperty("--sureM", '"' + kisa.replace(/<[^>]*>/g, "") + '"');
  }

  function pencere(baslik) {
    if (!document.getElementById("ustBant")) return window.HPBild && HPBild.pencere ? HPBild.pencere(baslik, 1) : null;
    var d = document.createElement("div"); d.className = "perde"; d.style.zIndex = 45;
    d.innerHTML = '<div class="kutu"><h3>' + baslik + '</h3><div></div></div>'; d.onclick = function (e) { if (e.target === d) d.remove(); };
    document.body.appendChild(d); return { ic: d.querySelector(".kutu > div") };
  }
  function panel() {
    var P = pencere("⏱ Okuma süreniz"), ic = P && P.ic; if (!ic) return;
    var doldur = function () {
      var G = gunler(7), h = hedef(), en = Math.max(h, 1), top = 0;
      G.forEach(function (g) { top += g.dk; en = Math.max(en, g.dk); });
      ic.innerHTML = '<div class="sureG">' + G.map(function (g, i) {
        return "<span>" + (i ? GN[g.d.getDay()] : "Bugün") + '</span><span class="sureB"><b style="width:' + Math.round(100 * g.dk / en) + '%"></b></span><em>' + (g.dk ? yaz(g.dk) + (h && g.dk >= h ? " ✓" : "") : "–") + "</em>";
      }).join("") + "</div>" + (top ? '<p class="sureT">Son 7 gün: <b>' + yaz(top) + "</b></p>" : "") +
        '<p class="sureP">Günlük hedef</p><div class="sureH">' + HEDEF.map(function (x) { return '<button type="button" data-h="' + x + '" aria-pressed="' + (x === h) + '">' + (x ? x + " dk" : "Yok") + "</button>"; }).join("") + "</div>" +
        '<label class="sureC"><input type="checkbox"' + (LSg("hp_sure_oku_yok") ? "" : " checked") + '>Okurken en üstte göster</label>' +
        '<p class="not">Uygulamadan okuduğunuz süredir; ekrana 5 dakika dokunulmazsa sayım durur.</p>';
      [].forEach.call(ic.querySelectorAll("[data-h]"), function (b) { b.onclick = function () { LSs("hp_sure_hedef", +b.getAttribute("data-h") ? b.getAttribute("data-h") : ""); doldur(); ciz(); serit(); }; });
      ic.querySelector(".sureC input").onchange = function () { LSs("hp_sure_oku_yok", this.checked ? "" : "1"); serit(); };
    };
    doldur();
  }

  var ana = document.getElementById("liste");
  if (ana) { new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] }); setTimeout(ciz, 0); }
  addEventListener("pageshow", ciz); document.addEventListener("visibilitychange", function () { if (!document.hidden) ciz(); });
  if (document.getElementById("ustBant")) {
    setTimeout(serit, 0); setInterval(function () { if (!document.hidden) serit(); }, 15000); addEventListener("resize", serit);
    addEventListener("pageshow", serit); document.addEventListener("visibilitychange", function () { if (!document.hidden) serit(); });
    /* vakit ya da sayfa yazısı değişince yer yeniden ölçülür */
    ["kalan", "sayfaB"].forEach(function (k) { var x = document.getElementById(k); if (x) new MutationObserver(serit).observe(x, { childList: true, characterData: true, subtree: true }); });
  }
  window.HPSure = { panel: panel };
})();
