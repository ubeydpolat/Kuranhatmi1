/* Kendi arka planı: 🌙/☀️ düğmesine basılı tutunca açılan pencereden telefondaki bir resim arka plan yapılır.
   Resim yalnız bu cihazda durur (hp_ark, küçültülmüş jpeg); hiçbir yere gönderilmez. Ana ekran ve okuma sayfası ortak kullanır.
   Yazı okunaklı kalsın diye resmin üstüne hafif perde gelir (gündüz açık, gece koyu); okuma sayfasında satır şeritleri doludur. */
/* Eskitme kâğıt: gündüzün 5. tonu (hp_ton_g = 4) seçiliyken arka plana kâğıt dokusu gelir; kendi resmi varsa silinmez, başka tona geçince yine görünür */
window.HPArk = (function () {
  var K = "hp_ark", r = document.documentElement, st = null;
  var al = function () { try { return localStorage.getItem(K) || ""; } catch (e) { return ""; } };
  var son = null, KAGIT = "../ikon/kagit-eskitme.webp";
  var kagitMi = function () { try { return r.getAttribute("data-theme") !== "dark" && localStorage.getItem("hp_ton_g") === "4"; } catch (e) { return false; } };
  /* kâğıt sakin olduğu için perde ve harf çevresi açıklığı yok; soluk yazılar biraz koyulaşır */
  var KCSS = 'html.ark.kagit{--arkP:transparent !important;--soft:#4a3b24;--baslik:#6b4708;--sad:#a81018}html.ark.kagit .sayfa{background:transparent}' +
    'html.ark.kagit :is(.metin,.besmele,.sure,.sbas,.salt,.kaynak){text-shadow:none}';
  function ciz() {
    var kg = kagitMi(), v = kg ? KAGIT : al(); if (!kg && !/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(v)) v = "";
    if (v === son) return; son = v;
    if (!st) { st = document.createElement("style"); document.head.appendChild(st); }
    r.classList.toggle("ark", !!v); r.classList.toggle("kagit", kg);
    st.textContent = v ? ':root{--arkP:rgba(255,247,238,.38)}:root[data-theme="dark"]{--arkP:rgba(10,16,22,.5)}' +
      'html.ark body::before,.arkK{content:"";left:0;top:0;width:100vw;height:100vh;height:100lvh;pointer-events:none;background:linear-gradient(var(--arkP),var(--arkP)),url("' + v + '") center/cover no-repeat}' +
      'html.ark body::before{position:fixed;z-index:-1}.arkK{position:absolute}' + (kg ? KCSS : "") : "";
  }
  /* resmi ekran boyuna küçültür; sığmazsa biraz daha küçültüp yeniden dener */
  function koy(dosya, bitti) {
    var u = URL.createObjectURL(dosya), im = new Image();
    im.onerror = function () { URL.revokeObjectURL(u); bitti("Bu dosya resim olarak açılamadı."); };
    im.onload = function () {
      URL.revokeObjectURL(u);
      var eski = al(), boy = 1600, kal = .82;
      for (var i = 0; i < 6; i++, boy *= .8, kal -= .05) {
        var o = Math.min(1, boy / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.max(1, Math.round(im.naturalWidth * o)); c.height = Math.max(1, Math.round(im.naturalHeight * o));
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
        var v = c.toDataURL("image/jpeg", kal); if (v.length > 700000) continue;
        try { localStorage.setItem(K, v); if (kagitMi()) { localStorage.setItem("hp_ton_g", "0"); r.setAttribute("data-theme", "light"); if (window.HPTon) HPTon.uygula(); if (window.HPTonA) HPTonA.uygula(); } ciz(); bitti(""); return; } catch (e) {}
      }
      try { if (eski) localStorage.setItem(K, eski); } catch (e) {}
      bitti("Resim kaydedilemedi, telefonda yer kalmamış olabilir.");
    };
    im.src = u;
  }
  /* renk tonu penceresinin altına satır ekler */
  function satir(kutu, kapat) {
    var w = document.createElement("div"); w.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px";
    var dg = "flex:1;min-height:46px;padding:6px 10px;border:1.5px solid var(--altin);border-radius:12px;background:transparent;color:var(--ink);font:600 .95rem/1.2 system-ui,-apple-system,sans-serif;cursor:pointer";
    w.innerHTML = '<input type="file" accept="image/*" hidden><button type="button" class="arkSec" style="' + dg + '">🖼 Kendi resmim</button>' + (al() ? '<button type="button" class="arkSil" style="' + dg + '">Resmi kaldır</button>' : "") + '<p aria-live="polite" style="flex-basis:100%;margin:0;text-align:center;font-size:.9rem"></p>';
    var f = w.querySelector("input"), sil = w.querySelector(".arkSil"), p = w.querySelector("p");
    w.querySelector(".arkSec").onclick = function () { f.click(); };
    f.onchange = function () { if (!f.files[0]) return; p.textContent = "Hazırlanıyor…"; koy(f.files[0], function (h) { f.value = ""; if (h) p.textContent = h; else { kapat(); bak(); } }); };
    if (sil) sil.onclick = function () { try { localStorage.removeItem(K); } catch (e) {} ciz(); kapat(); bak(); };
    kutu.appendChild(w);
  }
  function bak() { if (window.koOrtu) window.koOrtu(); }
  /* sayfa parçalarının (yarım satır örtüsü, geçiş kartı) altına resmin aynı yerini koyar */
  function parca(kap, sol, ust) {
    var a = kap.querySelector(":scope > .arkK"); if (!r.classList.contains("ark")) { if (a) a.remove(); return; }
    if (!a) { a = document.createElement("div"); a.className = "arkK"; kap.insertBefore(a, kap.firstChild); }
    a.style.left = -sol + "px"; a.style.top = -ust + "px";
  }
  /* ton ya da gece/gündüz değişince (ikisi de data-theme'i yeniden yazar) */
  new MutationObserver(function () { var o = son; ciz(); if (o !== son) bak(); }).observe(r, { attributes: true, attributeFilter: ["data-theme"] });
  ciz(); addEventListener("pageshow", function () { ciz(); bak(); });
  return { satir: satir, parca: parca };
})();
