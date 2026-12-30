/* Hatim Panoları – okuma sayfaları: namaz vakitlerini iri yazıyla tam ekran gösterme (gözü iyi görmeyenler için).
   Vakit kartındaki vakitlere ya da "Büyük yazıyla göster" düğmesine dokununca vakit/ sayfası okumanın üstünde açılır;
   okunan yer yerinde kalır. Kapat düğmesi ya da telefonun geri tuşu okumaya döndürür.
   ac(true): sayfa .perde pencerelerinin geri tuşunu kendi yönetiyor (risale-oku); yoksa geçmiş adımını burası tutar. */
window.HPBuyukVakit = (function () {
  "use strict";
  var p = null, adim = false, yoksay = false;
  function kaldir() { if (p) { p.remove(); p = null; } }
  function kapat() {
    var geri = p && adim; kaldir();
    if (geri) { adim = false; yoksay = true; history.back(); }   /* eklediğimiz geçmiş adımı geri alınır */
  }
  function ac(sayfaYonetir) {
    if (p && p.isConnected) return;
    p = document.createElement("div"); p.className = "perde"; p.kendiGeri = !sayfaYonetir;   /* kuran-oku bu pencereye ayrıca adım eklemesin */
    p.style.cssText = "z-index:95;display:block;background:#000;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)";
    var f = document.createElement("iframe"); f.src = "../vakit/"; f.title = "Namaz vakitleri, büyük yazı";
    f.style.cssText = "display:block;width:100%;height:100%;border:0;background:var(--bg,#FFF7EE)";
    p.appendChild(f); document.body.appendChild(p);
    adim = false;
    if (sayfaYonetir) return;
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    s.vkB = 1; try { history.pushState(s, ""); adim = true; } catch (e) {}
  }
  /* Sayfanın kendi geri tuşu işleri (tam ekrandan çıkma gibi) bu pencere kapanırken çalışmasın.
     Dinleyiciler eklenme sırasıyla çalışır: bu dosya sayfanın kendi betiğinden önce yüklenmelidir */
  addEventListener("popstate", function (e) {
    if (yoksay) { yoksay = false; e.stopImmediatePropagation(); return; }
    if (p && adim) { adim = false; kaldir(); e.stopImmediatePropagation(); }
  });
  /* Karttaki vakitler ve düğme */
  function bagla(kart, once, sayfaYonetir) {
    [].forEach.call(kart.querySelectorAll(".vs, .byk"), function (x) { x.onclick = function (e) { e.stopPropagation(); once(); ac(sayfaYonetir); }; });
  }
  return { ac: ac, kapat: kapat, bagla: bagla };
})();
