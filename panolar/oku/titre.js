/* Hatim Panoları – okuma uygulaması: düğmelere dokununca çok kısa, hafif titreşim.
   Ayarlar → Düğme titreşimi (ayarlar.js) ile kapanır: localStorage "titresim" = "0" (yönetici panolarındaki titreşimle aynı kayıt; panoların kendi kodu vardır).
   - Yalnız dokunma tamamlanınca (click) titrer; kaydırma ve sayfa çevirme hareketi click üretmez.
   - Aynı dokunuşta başka bir titreşim olduysa (düğmeye basılı tutma, sıralama) ikinci kez titremez. Düğmenin kendi titreşimi bundan sonra
     gelirse (dinle.js, tekrar sayacı) telefon bunu keser, yalnız o duyulur.
   - Titreşimi desteklemeyen telefonda (iPhone) hiçbir şey yapmaz. */
(function () {
  "use strict";
  var n = navigator; if (!n.vibrate || window.HPTitre) return;
  var asil = n.vibrate.bind(n), son = 0, basildi = 0, MS = 12;
  /* sayfadaki öbür titreşimlerin zamanı buradan bilinir */
  try { n.vibrate = function (d) { son = Date.now(); return asil(d); }; } catch (e) {}
  var acik = function () { try { return localStorage.getItem("titresim") !== "0"; } catch (e) { return true; } };
  function titre() { if (acik()) try { son = Date.now(); asil(MS); } catch (e) {} }
  var DUGME = "button,a[href],summary,select,[role=button],input[type=checkbox],input[type=radio]";
  function dugmeMi(h) {
    if (!h || !h.closest) return false;
    var b = h.closest(DUGME); if (b) return b.getAttribute("aria-disabled") !== "true";
    return !h.closest(".ay") && getComputedStyle(h).cursor === "pointer";   /* düğme gibi çalışan kutular (zikir, vakit, etiket); okunan ayet (.ay) düğme değildir */
  }
  addEventListener("pointerdown", function () { basildi = Date.now(); }, true);
  addEventListener("click", function (e) {
    if (!e.isTrusted || son >= basildi && son || !dugmeMi(e.target)) return;   /* etikete dokununca kutusuna da click gelir: bir kez titrer */
    titre();
  }, true);
  window.HPTitre = titre;
})();
