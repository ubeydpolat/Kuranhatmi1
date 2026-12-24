/* Yer işareti silinirken çıkan ufak onay penceresi (kitap menüsü, Kur'an ve Risale-i Nur okuma sayfaları ortak).
   HPSilSor(ad, sil, yer): "Sil"e basılırsa sil() çalışır; Vazgeç, pencerenin dışı ya da Esc kapatır.
   yer: pencerenin konacağı eleman (yoksa sayfa); o eleman kapanınca pencere de gider. */
(function () {
  "use strict";
  var s = document.createElement("style");
  s.textContent = ".silS{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.4)}" +
    ".silS>div{width:100%;max-width:270px;box-sizing:border-box;padding:16px 14px 14px;border-radius:16px;border:1.5px solid #d9ad3f;background:var(--kart,var(--card,#fffdf6));color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
    ".silS b{display:block;font-size:1.08rem;font-weight:800;overflow-wrap:anywhere}.silS p{margin:3px 0 14px;font-size:.98rem}" +
    ".silS span{display:flex;gap:8px}.silS button{flex:1;min-height:42px;padding:0 8px;border-radius:12px;border:1.5px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-weight:800;cursor:pointer}" +
    ".silS button.s{background:#a3341f;border-color:#a3341f;color:#fff}";
  document.head.appendChild(s);
  window.HPSilSor = function (ad, sil, yer) {
    var d = document.createElement("div"); d.className = "silS"; d.setAttribute("role", "alertdialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "İşaret silinsin mi?");
    d.innerHTML = '<div><b></b><p>İşaret silinsin mi?</p><span><button type="button">Vazgeç</button><button type="button" class="s">Sil</button></span></div>';
    d.querySelector("b").textContent = ad;
    var tus = function (e) { if (e.key === "Escape") kapa(); };
    var kapa = function () { d.remove(); document.removeEventListener("keydown", tus); };
    d.onclick = function (e) {
      e.stopPropagation(); var b = e.target.closest("button"); if (e.target !== d && !b) return;
      kapa(); if (b && b.className === "s") sil();
    };
    document.addEventListener("keydown", tus);
    (yer || document.body).appendChild(d); d.querySelector("button").focus({ preventScroll: true });
  };
})();
