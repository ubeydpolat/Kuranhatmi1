/* Yer işareti ekranlarının ufak pencereleri (kitap menüsü, Kur'an ve Risale-i Nur okuma sayfaları ortak).
   HPSilSor(ad, sil, yer): silme onayı. yer: pencerenin konacağı eleman (yoksa sayfa); o kapanınca pencere de gider.
   HPIsaretSor(baslik, ad, kaydet, ornek, not): işaret adı sorup kaydeder; kaydet(yazılan ad) çalışır, boş olabilir.
   Vazgeç, pencerenin dışı ya da Esc kapatır. */
(function () {
  "use strict";
  var s = document.createElement("style");
  s.textContent = ".silS{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.4)}" +
    ".silS>div{width:100%;max-width:290px;box-sizing:border-box;padding:14px;border-radius:16px;border:1.5px solid #d9ad3f;background:var(--kart,var(--card,#fffdf6));color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
    ".silS b{display:block;font-size:1.05rem;font-weight:800;overflow-wrap:anywhere}.silS p{margin:3px 0 12px;font-size:.98rem}" +
    ".silS b svg{width:15px;height:18px;margin-right:8px;vertical-align:-3px;color:var(--dY,#245e4a)}" +
    ".silS input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:8px 12px;border-radius:11px;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));background:var(--sayfa,transparent);color:var(--ink);font:inherit}.silS input:focus{outline:none;border-color:#d9ad3f}" +
    ".silS small{display:block;margin:-2px 0 10px;font-size:.85rem;opacity:.8}" +
    ".silS span{display:flex;gap:8px}.silS button{flex:1;min-height:40px;padding:0 8px;border-radius:11px;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}" +
    ".silS button.k{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:800}.silS button.s{background:#a3341f;border-color:#a3341f;color:#fff;font-weight:800}";
  document.head.appendChild(s);
  var ISARET = '<svg viewBox="4.500 1.500 15 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>';
  function ac(ic, etiket, tamam, yer) {
    var d = document.createElement("div"), vv = window.visualViewport, basildi = false;
    d.className = "silS"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", etiket);
    d.innerHTML = "<div>" + ic + "</div>";
    var klavye = function () { d.style.paddingBottom = 20 + Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"; };   /* klavye açılınca pencere üstünde kalır */
    var tus = function (e) { if (e.key === "Escape") kapa(); };
    var kapa = function () { d.remove(); document.removeEventListener("keydown", tus); if (vv) vv.removeEventListener("resize", klavye); };
    var bitir = function () { kapa(); tamam(d); };
    /* uzun basıştan parmak kalkınca tarayıcının ürettiği tık sayılmaz: dokunuş pencerede başlamış olmalı (klavyeyle basışta detail 0) */
    d.addEventListener("pointerdown", function () { basildi = true; });
    d.addEventListener("mousedown", function (e) { if (!basildi) e.preventDefault(); });   /* aynı tık ad kutusuna düşüp klavyeyi açmasın */
    d.onclick = function (e) {
      e.stopPropagation(); if (!basildi && e.detail) return;
      var b = e.target.closest("button"); if (b && b.dataset.t) bitir(); else if (b || e.target === d) kapa();
    };
    d.onkeydown = function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); bitir(); } };
    document.addEventListener("keydown", tus); if (vv) vv.addEventListener("resize", klavye);
    (yer || document.body).appendChild(d); return d;
  }
  window.HPSilSor = function (ad, sil, yer) {
    var d = ac('<b></b><p>İşaret silinsin mi?</p><span><button type="button">Vazgeç</button><button type="button" class="s" data-t="1">Sil</button></span>', "İşaret silinsin mi?", sil, yer);
    d.querySelector("b").textContent = ad; d.querySelector("button").focus({ preventScroll: true });
  };
  window.HPIsaretSor = function (baslik, ad, kaydet, ornek, not) {
    var d = ac("<b>" + ISARET + "<i style=\"font-style:normal\"></i></b><input maxlength=\"30\" enterkeyhint=\"done\" aria-label=\"İşaret adı\">" + (not ? "<small></small>" : "") +
      '<span><button type="button">Vazgeç</button><button type="button" class="k" data-t="1">Kaydet</button></span>', "İşaret ekle", function () { kaydet(inp.value.trim()); });
    var inp = d.querySelector("input"); inp.value = ad || ""; inp.placeholder = ornek || "İşaret adı"; d.querySelector("i").textContent = baslik;
    if (not) d.querySelector("small").textContent = not;
  };
  /* sayfa başındaki "işaretli" yazısı gibi yerler için aynı çizim */
  window.HPIsaretSim = ISARET;
})();
