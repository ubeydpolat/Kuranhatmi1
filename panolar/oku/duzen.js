/* Hatim Panoları – okuma uygulamasının panoda düzenlenmesi (yalnız ?onizleme=…&duzenle=1 ile açılınca yüklenir).
 * metin.js düzenleme modunda her yazıyı görünmez işaretlerle sarar; burada bu işaretler basılı tutulabilen
 * parçalara (<span data-hk>) çevrilir. Basılı tutunca alttan menü açılır: yazıyı değiştir, varsayılana dön,
 * bölümü gizle / göster, sırasını değiştir. Değişiklik panonun taslağına yazılır (hp_oku_ayar_duzen ve
 * hp_oku_ayar_taslak) ve pano haberdar edilir; Yayınla'ya basılana kadar okuyucular görmez. */
(function () {
  "use strict";
  var M = window.HPMetin; if (!M || !M.DUZENLE) return;
  var BAS = "\uE000", SON = "\uE001", ISARET = /\uE000[\uE100-\uF4FF]?|\uE001/g, VAR = /[\uE000\uE001]/;

  /* yazı → bulunduğu bölüm (gizlenebilen / sırası değişen) */
  function bolumBul(k, el) {
    var B = {
      kitap_evrad: "kitap_evrad", kitap_risale: "kitap_risale", kitap_kuran: "kitap_kuran", kitap_hizb: "kitap_hizb", kitap_hizb_alt: "kitap_hizb", kitap_hizbk: "kitap_hizbk", kitap_tesbihat: "kitap_tesbihat", kitap_tesbihat_alt: "kitap_tesbihat",
      hatim_kuran: "kuran", bilgi_kuran: "kuran", hatim_kuran30: "kuran30", bilgi_kuran30: "kuran30", hatim_kuranhf: "kuranhf", bilgi_kuranhf: "kuranhf", hatim_ucaylar: "ucaylar", bilgi_ucaylar: "ucaylar", hatim_cevsen: "cevsen", bilgi_cevsen: "cevsen",
      kayit_soru: "kayit_ol", kayit_dugme: "kayit_ol", kayitsiz_kayit_soru: "kayit_ol",
      kayitsiz_soru: "kayitsiz_giris", kayitsiz_dugme: "kayitsiz_giris",
      ortak_baslik: "ortak_ana", gk_imza: "gunluk_imza"
    };
    if (k === "mubarek_baslik") return el && el.closest("h3") ? "mubarek_ana" : "mubarek";
    /* Hatimden yer al sayfasındaki düğmeler hangi hatmin satırındaysa o bölüm */
    if ((k === "dugme_bilgi" || k === "dugme_yeral") && el) { var h = el.closest(".hatim[data-p]"); if (h) return h.getAttribute("data-p"); }
    return B[k] || null;
  }
  var bolumGrup = function (b) { var x = M.BOLUMLER.filter(function (y) { return y[1] === b; })[0]; return x ? x[0] : null; };
  var bolumAd = function (b) { var x = M.BOLUMLER.filter(function (y) { return y[1] === b; })[0]; return x ? x[2] : b; };
  var etiket = function (k) { var x = M.METINLER.filter(function (y) { return y[1] === k; })[0]; return x ? x[0] + " · " + x[2] : k; };
  var kap = function (el) { return el.closest(".hatim, #kitaplar > button, .evgrid > button, .secim") || el; };

  /* ---------- işaretli yazıları parçalara çevir ---------- */
  function temizle(t) { return String(t).replace(ISARET, ""); }
  function metinDugumu(n) {
    var t = n.nodeValue; if (t.indexOf(BAS) < 0 && t.indexOf(SON) < 0) return;
    var p = n.parentNode; if (!p) return;
    if (/^(TITLE|SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.nodeName) || p.closest("[data-hk]")) { n.nodeValue = temizle(t); return; }
    var fr = document.createDocumentFragment(), i = 0;
    while (i < t.length) {
      var b = t.indexOf(BAS, i);
      if (b < 0) { fr.appendChild(document.createTextNode(temizle(t.slice(i)))); break; }
      if (b > i) fr.appendChild(document.createTextNode(temizle(t.slice(i, b))));
      /* eşini bul (iç içe işaretler atlanır) */
      var d = 0, j = b, e = -1;
      for (; j < t.length; j++) { var c = t.charAt(j); if (c === BAS) d++; else if (c === SON && --d === 0) { e = j; break; } }
      if (e < 0) { fr.appendChild(document.createTextNode(temizle(t.slice(b)))); break; }
      var r = M.REG[t.charCodeAt(b + 1) - 0xE100], s = document.createElement("span");
      s.textContent = temizle(t.slice(b + 2, e));
      if (r) { s.setAttribute("data-hk", r.k); if (r.d) s.setAttribute("data-hd", JSON.stringify(temizleNesne(r.d))); }
      fr.appendChild(s); i = e + 1;
    }
    p.replaceChild(fr, n);
  }
  function temizleNesne(d) { var o = {}; Object.keys(d).forEach(function (k) { o[k] = typeof d[k] === "string" ? temizle(d[k]) : d[k]; }); return o; }
  function nitelikler(el) {
    if (!el.attributes) return;
    for (var i = 0; i < el.attributes.length; i++) { var a = el.attributes[i]; if (VAR.test(a.value)) el.setAttribute(a.name, temizle(a.value)); }
    if ((el.nodeName === "INPUT" || el.nodeName === "TEXTAREA") && VAR.test(el.value)) el.value = temizle(el.value);
  }
  function tara(kok) {
    if (kok.nodeType === 3) { var p = kok.parentNode; metinDugumu(kok); if (p && p.querySelectorAll) isaretle(p); return; }
    if (kok.nodeType !== 1) return;
    nitelikler(kok);
    var w = document.createTreeWalker(kok, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), L = [], n;
    while ((n = w.nextNode())) L.push(n);
    L.forEach(function (x) { if (x.nodeType === 3) metinDugumu(x); else nitelikler(x); });
    isaretle(kok);
  }
  /* gizli bölümler soluk ve kesik çerçeveli görünür */
  function isaretle(kok) {
    (kok.querySelectorAll ? kok.querySelectorAll("[data-hk]") : []).forEach(function (s) {
      var b = bolumBul(s.getAttribute("data-hk"), s); if (!b) return;
      kap(s).classList.toggle("hpd-gizli", M.gizliMi(b));
    });
  }
  if (VAR.test(document.title)) document.title = temizle(document.title);
  try { if (sessionStorage.getItem("hp_oniz_yeral")) { sessionStorage.removeItem("hp_oniz_yeral"); setTimeout(function () { if (window.HPYerAl) HPYerAl.ac(); }, 400); } } catch (e) {}
  new MutationObserver(function (L) {
    L.forEach(function (m) {
      if (m.type === "characterData") tara(m.target);
      else if (m.type === "attributes") nitelikler(m.target);
      else m.addedNodes.forEach(tara);
    });
    if (VAR.test(document.title)) document.title = temizle(document.title);
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ["placeholder", "title", "aria-label", "value", "alt"] });
  if (document.body) tara(document.body); else document.addEventListener("DOMContentLoaded", function () { tara(document.body); });

  /* ---------- görünüm ---------- */
  var st = document.createElement("style");
  st.textContent =
    "body *:not(input):not(textarea){-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}" +
    ".hpd-gizli{opacity:.38;outline:2px dashed #c0392b;outline-offset:2px}" +
    ".hpd-sec{outline:2px solid #d9a520!important;outline-offset:2px;border-radius:4px}" +
    "#hpdM{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;background:var(--kart,var(--card,#fff8ee));color:var(--ink,#1f2a24);border-radius:18px 18px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.3);padding:12px 14px calc(14px + env(safe-area-inset-bottom));font:15px/1.4 system-ui,-apple-system,Roboto,sans-serif;max-height:75vh;overflow:auto}" +
    "#hpdM .e{font-size:.8rem;color:var(--soft,#5d6a62);font-weight:650;margin:0 0 6px}" +
    "#hpdM textarea{width:100%;box-sizing:border-box;font:inherit;padding:9px 10px;border-radius:10px;border:1px solid var(--cizgi,var(--line,#e7cfa9));background:var(--bg,#FCE8CF);color:inherit;resize:vertical}" +
    "#hpdM .r{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}" +
    "#hpdM button{font:inherit;font-weight:650;font-size:.9rem;padding:8px 12px;border-radius:999px;border:1px solid var(--altin,#b8892d);background:transparent;color:inherit;cursor:pointer}" +
    "#hpdM button.a{background:var(--dB,#fbf0d6);border:2px solid #d9ad3f;color:var(--dY,#245e4a)}#hpdM button:disabled{opacity:.35}" +
    "#hpdM .b{border-top:1px solid rgba(128,128,128,.3);margin-top:10px;padding-top:8px}#hpdM .b .e{margin-bottom:0}" +
    "#hpdM .g .r{margin-top:0}#hpdM .g button{flex:1}" +
    "#hpdT{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483001;background:rgba(20,20,20,.9);color:#fff;padding:9px 14px;border-radius:12px;font:14px system-ui,sans-serif;max-width:86vw;text-align:center}";
  document.head.appendChild(st);
  var tostZ = 0;
  function tost(t) { var d = document.getElementById("hpdT"); if (!d) { d = document.createElement("div"); d.id = "hpdT"; document.body.appendChild(d); } d.textContent = t; d.hidden = false; clearTimeout(tostZ); tostZ = setTimeout(function () { d.hidden = true; }, 2200); }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  /* ---------- taslak ---------- */
  function taslakAl() {
    var j = null; try { j = JSON.parse(localStorage.getItem("hp_oku_ayar_duzen") || localStorage.getItem("hp_oku_ayar_taslak") || "null"); } catch (e) {}
    j = j || {}; return { m: j.m || {}, gizli: j.gizli || {}, sira: j.sira || {} };
  }
  function taslakYaz(t, yeniden) {
    var s = JSON.stringify(t);
    try { localStorage.setItem("hp_oku_ayar_duzen", s); localStorage.setItem("hp_oku_ayar_taslak", s); } catch (e) {}
    M.yenidenYukle();
    try { parent.postMessage({ hpDuzen: 1 }, location.origin); } catch (e) {}
    if (yeniden) yenidenAc();
  }
  /* sıra ya da gizlilik değişince ekran yeniden çizilir (bulunulan ekranda kalınır) */
  function yenidenAc() {
    var q = new URLSearchParams(location.search), s = history.state || {};
    if (M.TAM) { try { if (s.yeral) sessionStorage.setItem("hp_oniz_yeral", "1"); } catch (e) {} location.reload(); return; }
    q.set("onizleme", s.yeral ? "yeral" : q.get("onizleme") || "kayitsiz");
    location.replace(location.pathname + "?" + q.toString());
  }

  /* ---------- menü ---------- */
  /* panodan gelen durum: yayınlanmamış değişiklik (d), geri alınacak adım (g) */
  var durum = { d: false, g: false };
  var panoya = function (x) { try { parent.postMessage(x, location.origin); } catch (e) {} };
  window.addEventListener("message", function (e) {
    if (e.origin !== location.origin || !e.data) return;
    if (e.data.hpDurum) { durum = e.data.hpDurum; var m = document.getElementById("hpdM"); if (m) genelDurum(m); }
    if (e.data.hpYenile) { M.yenidenYukle(); yenidenAc(); }
  });
  panoya({ hpHazir: 1 });
  function genelHtml() {
    return '<div class="b g"><div class="r"><button type="button" data-x="geri">↶ Geri al</button><button type="button" class="a" data-x="yayinla">Yayınla</button><button type="button" data-x="arac">⋯ Diğer</button></div></div>';
  }
  function genelDurum(d) {
    var g = d.querySelector('[data-x="geri"]'), y = d.querySelector('[data-x="yayinla"]');
    if (g) g.disabled = !durum.g; if (y) { y.disabled = !durum.d; y.textContent = durum.d ? "● Yayınla" : "✓ Yayında"; }
  }
  function genelTik(x) {
    if (x === "geri") { kapat(); panoya({ hpIs: "geri" }); return true; }
    if (x === "yayinla") { kapat(); panoya({ hpIs: "yayinla" }); return true; }
    if (x === "arac") { kapat(); panoya({ hpIs: "arac" }); return true; }
    return false;
  }
  /* düzenlenemeyen yere basılı tutunca yalnız genel satır */
  function genelMenu() {
    kapat();
    var d = document.createElement("div"); d.id = "hpdM";
    d.innerHTML = '<p class="e">Bu yazı panodan değiştirilemez</p>' + genelHtml();
    document.body.appendChild(d); genelDurum(d);
    d.addEventListener("click", function (e) { var x = e.target.closest("[data-x]"); if (x) genelTik(x.getAttribute("data-x")); });
  }

  /* klavye açılınca menü klavyenin üstüne çıkar (Kaydet / ✕ görünür kalır) */
  var klavyeBitir = null;
  function klavyeIzle(d) {
    var w = window, vv; try { w = window.top; vv = w.visualViewport; } catch (e) { w = window; vv = window.visualViewport; }
    if (!vv) return;
    var ayarla = function () {
      var alt = Math.max(0, w.innerHeight - vv.height - vv.offsetTop);
      d.style.bottom = alt + "px"; d.style.maxHeight = Math.max(160, vv.height * .75) + "px";
    };
    vv.addEventListener("resize", ayarla); vv.addEventListener("scroll", ayarla); ayarla();
    klavyeBitir = function () { vv.removeEventListener("resize", ayarla); vv.removeEventListener("scroll", ayarla); };
  }
  var secili = null;
  function kapat() { if (klavyeBitir) { klavyeBitir(); klavyeBitir = null; } var m = document.getElementById("hpdM"); if (m) m.remove(); if (secili) secili.classList.remove("hpd-sec"); secili = null; }
  function menu(s) {
    kapat(); secili = s; s.classList.add("hpd-sec");
    var k = s.getAttribute("data-hk"), t = taslakAl(), deger = M.ham(k), vs = M.varsayilan(k), degisik = deger !== vs;
    var b = bolumBul(k, s), g = b && bolumGrup(b), gz = b && !!t.gizli[b], sira = g ? M.sira(g) : [], yer = b ? sira.indexOf(b) : -1, siraliMi = g === "kitaplar" || g === "evrad" || g === "yeral";
    var d = document.createElement("div"); d.id = "hpdM";
    d.innerHTML = '<p class="e">' + esc(etiket(k)) + "</p>" +
      '<textarea rows="' + Math.min(6, Math.max(2, Math.ceil(deger.length / 34) + deger.split("\n").length - 1)) + '">' + esc(deger) + "</textarea>" +
      (/\{\w+\}/.test(vs) ? '<p class="e" style="margin:4px 0 0;font-weight:500">{…} yerlerine kendiliğinden bilgi yazılır; silmeyin.</p>' : "") +
      '<div class="r"><button type="button" class="a" data-x="kaydet">✓ Kaydet</button>' + (degisik ? '<button type="button" data-x="vars">↺ Varsayılan</button>' : "") + '<button type="button" data-x="kapat">✕</button></div>' +
      (b ? '<div class="b"><p class="e">Bölüm: ' + esc(bolumAd(b)) + (gz ? " (gizli)" : "") + '</p><div class="r"><button type="button" data-x="gizle">' + (gz ? "👁 Göster" : "🚫 Gizle") + "</button>" +
        (siraliMi ? '<button type="button" data-x="once"' + (yer <= 0 ? " disabled" : "") + ">⇡ Öne al</button>" + '<button type="button" data-x="sonra"' + (yer < 0 || yer >= sira.length - 1 ? " disabled" : "") + ">⇣ Arkaya al</button>" : "") + "</div></div>" : "") +
      genelHtml();
    document.body.appendChild(d); genelDurum(d);
    var ta = d.querySelector("textarea");
    klavyeIzle(d);
    d.addEventListener("click", function (e) {
      var x = e.target.closest("[data-x]"); if (!x) return; x = x.getAttribute("data-x");
      if (genelTik(x)) return;
      var t = taslakAl();
      if (x === "kapat") return kapat();
      if (x === "kaydet" || x === "vars") {
        var v = x === "vars" ? vs : ta.value;
        if (v === vs) delete t.m[k]; else t.m[k] = v.trim() ? v : "";
        taslakYaz(t);
        var yeni = M.ham(k);
        document.querySelectorAll('[data-hk="' + k + '"]').forEach(function (el) { var hd = null; try { hd = JSON.parse(el.getAttribute("data-hd") || "null"); } catch (er) {} el.textContent = yeni ? M.doldur(yeni, hd) : "(boş)"; });
        kapat(); tost(x === "vars" ? "↺ Varsayılana döndü" : yeni ? "✓ Kaydedildi (taslak)" : "✓ Yazı silindi (taslak)"); return;
      }
      if (x === "gizle") { if (t.gizli[b]) delete t.gizli[b]; else t.gizli[b] = true; kapat(); taslakYaz(t, true); return; }
      if (x === "once" || x === "sonra") {
        var s2 = M.sira(g), i = s2.indexOf(b), j = i + (x === "once" ? -1 : 1);
        if (i < 0 || j < 0 || j >= s2.length) return;
        var z = s2[i]; s2[i] = s2[j]; s2[j] = z; t.sira[g] = s2; kapat(); taslakYaz(t, true);
      }
    });
  }

  /* ---------- basılı tutma ---------- */
  var zam = 0, bx = 0, by = 0, yutBitis = 0, hedef = null;
  function ac(el) {
    var s = el && el.closest && el.closest("[data-hk]");
    if (el && el.closest && el.closest("#hpdM")) return false;
    yutBitis = Date.now() + 900;
    if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    if (s) menu(s); else genelMenu();
    return true;
  }
  document.addEventListener("touchstart", function (e) {
    if (e.touches.length !== 1) return; hedef = e.target; bx = e.touches[0].clientX; by = e.touches[0].clientY;
    clearTimeout(zam); zam = setTimeout(function () { zam = 0; ac(hedef); }, 550);
  }, { passive: true });
  document.addEventListener("touchmove", function (e) { if (zam && (Math.abs(e.touches[0].clientX - bx) > 10 || Math.abs(e.touches[0].clientY - by) > 10)) { clearTimeout(zam); zam = 0; } }, { passive: true });
  document.addEventListener("touchend", function () { clearTimeout(zam); zam = 0; }, { passive: true });
  /* bilgisayarda sağ tık; telefonda basılı tutma (zamanlayıcı zaten açtıysa tekrar açılmaz) */
  document.addEventListener("contextmenu", function (e) {
    if (e.target.closest && e.target.closest("#hpdM, input, textarea")) return;
    e.preventDefault(); if (Date.now() < yutBitis) return; ac(e.target);
  });
  /* basılı tutmanın ardından gelen dokunuş düğmeyi çalıştırmasın; menü dışına dokununca menü kapansın */
  document.addEventListener("click", function (e) {
    if (Date.now() < yutBitis && !(e.target.closest && e.target.closest("#hpdM"))) { e.preventDefault(); e.stopPropagation(); return; }
    if (document.getElementById("hpdM") && !e.target.closest("#hpdM")) { e.preventDefault(); e.stopPropagation(); kapat(); }
  }, true);
})();
