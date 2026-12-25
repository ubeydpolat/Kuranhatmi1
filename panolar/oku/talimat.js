/* Hatim Panoları – yönetici: okurken ya da menülerde Claude'a değişiklik talimatı yazma.
   Sağ kenardaki yarı şeffaf küçük düğme yalnız yöneticinin cihazında (hp_key) çıkar; yukarı aşağı sürüklenince yeri değişir (hp_tl_yer).
   Talimatın yanına bulunulan yer (kitap, sayfa, açık pencere, seçili metin) kendiliğinden eklenir.
   - "Listeye ekle": telefonda birikir (hp_tl_liste), okuma bölünmez.
   - "Gönder": birikenlerle yazılan talimat tek yazı olarak kopyalanır ve Claude projesi açılır; yönetici yapıştırıp gönderir.
   Proje adresi yazıyı kendiliğinden doldurmayı desteklemiyor, onun için yapıştırma elledir. Hiçbir şey sunucuya yazılmaz:
   talimat, yöneticinin kendi Claude hesabından kendi mesajı olarak gider.
   HPSecili (risale-oku): araç çubuğuyla seçilmiş metin { s: sayfa, m: metin }. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var LSs = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); return true; } catch (e) { return false; } };
  if (!LSg("hp_key") || window.top !== window || window.HP_PANO_ONIZ || document.getElementById("hpTl")) return;
  var PROJE = "https://claude.ai/code/project/chan_01Me72JYtKRCrR1Y2HjKrJaQ";
  var liste = function () { try { var L = JSON.parse(LSg("hp_tl_liste")); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
  var KALEM = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4.5L16.5 4a2 2 0 0 1 3 0l.5.5a2 2 0 0 1 0 3L8.5 19z"/><path d="M14.5 6l3.5 3.5"/></svg>';

  var st = document.createElement("style");
  st.textContent =
    "#hpTl{position:fixed;right:0;bottom:26%;z-index:10000;width:30px;height:56px;margin:0;padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:flex-end;opacity:.42;cursor:pointer;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent;transition:opacity .2s}" +
    "#hpTl i{position:relative;width:20px;height:44px;box-sizing:border-box;border-radius:12px 0 0 12px;border:1px solid rgba(255,255,255,.55);border-right:0;background:#245e4a;color:#fff;display:grid;place-items:center}" +
    "#hpTl b{position:absolute;left:-7px;top:-7px;min-width:17px;height:17px;box-sizing:border-box;padding:0 4px;border-radius:9px;background:#d9ad3f;color:#1d1408;font:800 11px/17px system-ui,sans-serif;text-align:center}" +
    "#hpTl.dolu{opacity:.62}#hpTl.tut,#hpTl:focus-visible{opacity:1}" +
    "#hpTl.cekil{opacity:0;pointer-events:none}" +
    "@media(max-height:500px){#hpTl{bottom:12px!important}}" +
    "#hpTlP{position:fixed;inset:0;margin:calc(env(safe-area-inset-top,0px) + 5vh) auto auto;box-sizing:border-box;width:min(430px,calc(100vw - 24px));max-height:82vh;max-height:82dvh;overflow-y:auto;overscroll-behavior:contain;padding:14px 16px 16px;border-radius:18px;border:1px solid #d9ad3f;box-shadow:0 8px 32px rgba(0,0,0,.35);background:#fffdf8;color:#1f2a26;font:400 15px/1.4 system-ui,sans-serif;text-align:left;direction:ltr;--c:#e0d3b8;--s:#6a6a5c;--y:#245e4a}" +
    ':root[data-theme="dark"] #hpTlP{background:#22324a;color:#f1ece0;--c:rgba(255,255,255,.2);--s:#b9c0c6;--y:#f3d68a}' +
    "#hpTlP::backdrop{background:rgba(0,0,0,.4)}" +
    "#hpTlP h3{margin:0;font:700 17px/1.3 system-ui,sans-serif;color:inherit}" +
    "#hpTlP .tb{display:flex;align-items:center;justify-content:space-between}" +
    "#hpTlP button{font:700 15px/1.2 system-ui,sans-serif;min-height:44px;margin:0;border-radius:12px;border:1px solid var(--c);background:transparent;color:inherit;cursor:pointer;padding:8px 10px}" +
    "#hpTlP button.x{border:0;min-width:40px;padding:0;font-weight:600}" +
    "#hpTlP button.ana{background:#245e4a;border-color:#245e4a;color:#fff}" +
    "#hpTlP button.link{border:0;color:var(--y);text-decoration:underline;text-underline-offset:3px;padding:4px 0;font-weight:600;font-size:14px}" +
    "#hpTlP textarea{display:block;width:100%;box-sizing:border-box;margin:8px 0 0;padding:10px;border-radius:12px;border:1px solid var(--c);background:transparent;color:inherit;font:400 16px/1.4 system-ui,sans-serif;resize:vertical}" +
    "#hpTlP .tlY,#hpTlP .tlN{color:var(--s);font-size:13.5px;margin:7px 0 0;overflow-wrap:anywhere}" +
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
    if (s) P.push("sayfa " + s);
    var K = [].filter.call(document.querySelectorAll(".kpanel,.yonK,.hpAyar,.perde,.tonP"), gorunur).pop();
    var b = K && [].filter.call(K.querySelectorAll("h1,h2,h3,.bas b,.bas"), gorunur)[0], bt = b && kisalt(b.textContent.replace(/[‹›✕×←]/g, ""), 60);
    if (bt) P.push("açık pencere: " + bt);
    return { y: P.filter(Boolean).join(" · "), m: kisalt(m, 300) };
  }
  function yazi(L) {
    return "Uygulamadan talimat:\n\n" + L.map(function (x, i) {
      return (L.length > 1 ? i + 1 + ". " : "") + x.t + (x.y ? "\n[Yer: " + x.y + "]" : "") + (x.m ? "\n[Seçili metin: “" + x.m + "”]" : "");
    }).join("\n\n") + "\n\nBitince ya da bana bir soru olunca sonucu uygulamadaki 🔔 Bildirimler'e de yaz.";   /* yolu: CLAUDE.md "Kullanıcıya haber ve hatırlatma" */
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

  /* ---- pencere (dialog: telefonun geri tuşu da kapatır) ---- */
  function ac() {
    if (document.getElementById("hpTlP")) return;
    var Y = yer(), d = el("dialog"); d.id = "hpTlP"; d.setAttribute("aria-label", "Claude'a talimat");
    var tb = el("div", "tb"), x = dugmeYap("x", "✕", function () { d.close(); }); x.setAttribute("aria-label", "Kapat");
    tb.appendChild(el("h3", "", "Claude'a talimat")); tb.appendChild(x); d.appendChild(tb);
    d.appendChild(el("p", "tlY", "📍 " + Y.y + (Y.m ? " · “" + kisalt(Y.m, 90) + "”" : "")));
    var ta = el("textarea"); ta.rows = 4; ta.maxLength = 3000; ta.placeholder = "Ne değişsin?"; ta.setAttribute("aria-label", "Talimat"); ta.value = LSg("hp_tl_taslak");
    ta.oninput = function () { LSs("hp_tl_taslak", ta.value); not.textContent = NOT; }; d.appendChild(ta);
    var NOT = "Gönder'e basınca yazı kopyalanır ve Claude açılır. Mesaj kutusuna yapıştırıp gönderin.";
    var dg = el("div", "dg"), not = el("p", "tlN", NOT), ol = el("ol"), alt = el("div");
    not.setAttribute("role", "status");
    dg.appendChild(dugmeYap("", "Listeye ekle", function () {
      if (!ta.value.trim()) { ta.focus(); return; }
      if (!ekle()) return;
      d.close();
    }));
    dg.appendChild(dugmeYap("ana", "Gönder", function () {
      if (ta.value.trim() && !ekle()) return;
      var L = liste(); if (!L.length) { ta.focus(); return; }
      var t = yazi(L); LSs("hp_tl_son", t);
      gonder(t, function () { LSs("hp_tl_liste", ""); ciz(); });
    }));
    d.appendChild(dg); d.appendChild(not); d.appendChild(ol); d.appendChild(alt);
    function ekle() {
      var L = liste(); L.push({ t: ta.value.trim(), y: Y.y, m: Y.m });
      if (!LSs("hp_tl_liste", JSON.stringify(L))) { not.textContent = "Telefonun hafızası dolu, kaydedilemedi."; return false; }
      ta.value = ""; LSs("hp_tl_taslak", ""); ciz(); return true;
    }
    function gonder(t, bitti) {
      kopyala(t, d).then(function () {
        if (bitti) bitti();
        not.textContent = "✓ Kopyalandı. Claude'da mesaj kutusuna yapıştırıp gönderin.";
        var a = el("a"); a.href = PROJE; a.target = "_blank"; a.rel = "noopener"; d.appendChild(a); a.click(); a.remove();
      }, function () { not.textContent = "Kopyalanamadı. Talimatlarınız listede duruyor, tekrar deneyin."; });
    }
    function ciz() {
      var L = liste(), son = LSg("hp_tl_son"); ol.textContent = ""; alt.textContent = "";
      L.forEach(function (s, i) {
        var li = el("li"), k = el("div", "", s.t), sil = dugmeYap("x", "✕", function () { var M = liste(); M.splice(i, 1); LSs("hp_tl_liste", M.length ? JSON.stringify(M) : ""); ciz(); });
        k.appendChild(el("small", "", s.y)); sil.setAttribute("aria-label", "Listeden çıkar"); li.appendChild(k); li.appendChild(sil); ol.appendChild(li);
      });
      if (son && !L.length) alt.appendChild(dugmeYap("link", "Son gönderileni yeniden kopyala ve aç", function () { gonder(son); }));
      say();
    }
    ciz();
    /* alttaki kitap sayfası çevrilmesin, seçim kapanmasın */
    ["touchstart", "touchmove", "touchend", "pointerdown", "pointermove", "pointerup", "mousedown", "wheel", "keydown"].forEach(function (o) { d.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    d.addEventListener("close", function () { d.remove(); });
    document.body.appendChild(d); d.showModal(); ta.focus();
  }

  /* ---- düğme ---- */
  var b = el("button"); b.id = "hpTl"; b.type = "button"; b.setAttribute("aria-label", "Claude'a talimat yaz"); b.innerHTML = "<i>" + KALEM + "</i>";
  var oran = parseFloat(LSg("hp_tl_yer")); if (oran >= 0 && oran <= 88) b.style.bottom = oran + "%";
  function say() { var n = liste().length, i = b.firstChild, r = i.querySelector("b"); if (r) r.remove(); if (n) i.appendChild(el("b", "", n)); b.classList.toggle("dolu", n > 0); }
  var bas = null, tasindi = false;
  b.addEventListener("pointerdown", function (e) { bas = { y: e.clientY, b: innerHeight - b.getBoundingClientRect().bottom }; tasindi = false; b.classList.add("tut"); try { b.setPointerCapture(e.pointerId); } catch (x) {} });
  b.addEventListener("pointermove", function (e) {
    if (!bas) return; var f = bas.y - e.clientY; if (!tasindi && Math.abs(f) < 8) return;
    tasindi = true; b.style.bottom = (oran = Math.max(0, Math.min(88, (bas.b + f) / innerHeight * 100))) + "%";
  });
  ["pointerup", "pointercancel"].forEach(function (o) { b.addEventListener(o, function () { if (bas && tasindi) LSs("hp_tl_yer", oran.toFixed(1)); bas = null; b.classList.remove("tut"); }); });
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
    if (!b.contains(e.target)) return; e.stopImmediatePropagation(); e.preventDefault();
    if (tasindi) { tasindi = false; return; } ac();
  }, true);
  addEventListener("storage", function (e) { if (e.key === "hp_tl_liste") say(); });
  addEventListener("pageshow", say);
  say(); document.body.appendChild(b);
  /* sayfa kaydırma tutamağı düğmenin üstüne gelince düğme çekilir, tutamak kullanılır */
  var hz = document.getElementById("hizli"), tk = hz && hz.querySelector(".tut");
  if (tk) new MutationObserver(function () {
    var a = tk.getBoundingClientRect(), r = b.getBoundingClientRect();
    b.classList.toggle("cekil", hz.classList.contains("acik") && a.bottom > r.top && a.top < r.bottom);
  }).observe(hz, { attributes: true, subtree: true, attributeFilter: ["class", "style"] });
})();
