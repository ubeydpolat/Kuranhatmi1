/* Hatim Panoları – okuma sayfaları (kuran-oku, risale-oku): yazıya iki kez dokununca tam sayfa açılmadan önceki soru.
   Yanlışlıkla iki kez dokunanın sayfası kendiliğinden değişmesin diye sorulur; tam sayfadan çıkarken sorulmaz.
   Kutucuk işaretlenirse verilen cevap bu cihazda kalır (hp_tam_sor: "ac" sormadan açar, "yok" hiç açmaz; kayıt yoksa sorar).
   Seçim oku/ayarlar.js → Sayfa geçişi penceresinden değiştirilir. */
window.HPTamSor = (function () {
  "use strict";
  var AN = "hp_tam_sor";
  var st = document.createElement("style");
  st.textContent = "body .perde.tsP{z-index:45;align-items:center;padding:16px}body .perde.tsP .kutu{max-width:400px;border-radius:22px;border:1.5px solid var(--altin,#d9ad3f);padding:18px 16px 14px;text-align:center}" +
    ".perde.tsP h3{margin:0 0 8px;font-size:1.25rem}.tsP p{margin:0 0 14px;font-size:1rem;line-height:1.45}.perde.tsP .yonA{grid-template-columns:1fr 1fr;margin:0}" +
    ".tsP label{display:flex;align-items:center;justify-content:center;gap:10px;min-height:48px;margin-top:8px;font-size:1rem;cursor:pointer}.tsP input{width:22px;height:22px;margin:0;flex:none;accent-color:#b8862b}" +
    ".tsP small{display:block;font-size:.85rem;line-height:1.4;opacity:.8}.tsP small[hidden]{display:none}";
  document.head.appendChild(st);
  return function (ac) {
    var v = null; try { v = localStorage.getItem(AN); } catch (e) {}
    if (v === "ac") return ac();
    if (v === "yok" || document.querySelector(".tsP")) return;
    var p = document.createElement("div"), z = Date.now(); p.className = "perde tsP";
    p.innerHTML = '<div class="kutu" role="dialog" aria-modal="true" aria-label="Tam sayfa açılsın mı?"><h3>Tam sayfa açılsın mı?</h3><p>Yazıya iki kez dokundunuz. Tam sayfada kitaptaki sayfanın tamamı ekrana sığar; çıkmak için yine iki kez dokunursunuz.</p>' +
      '<div class="yonA"><button type="button" data-c="yok">Hayır</button><button type="button" class="su" data-c="ac">Evet</button></div>' +
      '<label><input type="checkbox">Bu uyarıyı bir daha gösterme</label><small hidden>Verdiğiniz cevap hatırlanır. ☰ Menü → Ayarlar → Sayfa geçişi\'nden değiştirebilirsiniz.</small></div>';
    var k = p.querySelector("input"); k.onchange = function () { p.querySelector("small").hidden = !k.checked; };
    p.addEventListener("click", function (e) {
      e.stopPropagation(); if (Date.now() - z < 400) { e.preventDefault(); return; }   /* art arda dokunuşun devamı cevap sayılmasın */
      var b = e.target.closest("button[data-c]"); if (!b && e.target !== p) return;
      if (b && k.checked) try { localStorage.setItem(AN, b.dataset.c); } catch (x) {}
      p.remove(); if (b && b.dataset.c === "ac") ac();
    });
    document.body.appendChild(p);
  };
})();
