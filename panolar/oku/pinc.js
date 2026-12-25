/* İki parmakla yazı büyütüp küçültme (Kur'an ve Risale okuma sayfaları ortak).
   HPPinc: parmaklar hareket ederken okunan sayfanın bir kopyası, asıl kitabın üstünde o anki boyla yeniden dizilir: satırlar ekrana
     hep sığar, tutulan harfin satırı yerinde kalır. Kitabın kendisine parmaklar kalkınca bir kez dokunulur; kopya yeni görünüme
     yumuşakça oturup kalkar.
   HPBoyYay: uzun kitapta yeni boy önce okunan yerin çevresine verilir, uzak sayfalara boş zamanda azar azar yayılır; hepsi birden
     dizilince telefon birkaç saniye donuyordu. */
window.HPPinc = (function () {
  var acik = null;
  function harfKutu(n, o) {
    var r = document.createRange(), L = n.length; if (!L) return null; o = Math.min(o, L - 1);
    r.setStart(n, o); r.setEnd(n, o + 1); return r.getClientRects()[0] || r.getBoundingClientRect();
  }
  /* o: { kap, sayfa, yer: {n, o, t} ya da {el, oran, ust}, ad: "--yazi", boy, temiz(kopya), sonra(kopyalar), serit: üstte duran öge } */
  function ac(o) {
    if (acik) acik.kapat();
    var K = document.createElement("div"), I = document.createElement("div"), b = o.kap.getBoundingClientRect(), cs = getComputedStyle(o.kap), sol = parseFloat(cs.paddingLeft), hedef = null, is = 0, simdi = o.boy, bitti = false;
    K.setAttribute("aria-hidden", "true"); K.className = "pincK";
    K.style.cssText = "position:fixed;inset:0;z-index:6;overflow:hidden;pointer-events:none;background:var(--bg);-webkit-user-select:none;user-select:none";
    if (window.HPArk) HPArk.parca(K, 0, 0);
    I.style.cssText = "position:absolute;top:0;left:" + (b.left + sol) + "px;width:" + (b.width - sol - parseFloat(cs.paddingRight)) + "px";
    function kopya(e) {
      var c = e.cloneNode(true); c.removeAttribute("id"); [].forEach.call(c.querySelectorAll("[id]"), function (x) { x.removeAttribute("id"); });
      return c;
    }
    /* tutulan harf kopyada da aynı sırayla bulunur; temizlik sonra yapılır */
    var c0 = kopya(o.sayfa), n0 = null, ilk = o.sayfa, son = o.sayfa, t = o.yer.t, h0 = o.yer.o;
    if (o.yer.n && o.sayfa.contains(o.yer.n)) {
      var yol = [], x = o.yer.n; while (x !== o.sayfa) { yol.push([].indexOf.call(x.parentNode.childNodes, x)); x = x.parentNode; }
      n0 = c0; while (yol.length && n0) n0 = n0.childNodes[yol.pop()];
    }
    o.temiz(c0); I.appendChild(c0); K.appendChild(I); if (o.serit) K.appendChild(o.serit);
    I.style.setProperty(o.ad, simdi + "px"); document.body.appendChild(K);
    function kayma() {   /* tutulan yerin kopyadaki yüksekliği */
      var u = I.getBoundingClientRect().top, k = n0 && harfKutu(n0, h0); if (k) return k.top - u;
      var r = c0.getBoundingClientRect(); return r.top - u + oran * r.height;
    }
    var r0 = o.sayfa.getBoundingClientRect(), oran = 0; if (t == null) { t = o.yer.ust || 0; oran = r0.height ? (t - r0.top) / r0.height : 0; }
    function yeniYer() {   /* aynı yerin, boyu değişen asıl sayfadaki yüksekliği */
      var k = n0 && harfKutu(o.yer.n, h0); if (k) return k.top;
      var r = o.sayfa.getBoundingClientRect(); return r.top + oran * r.height;
    }
    function ciz(boy) {
      simdi = boy; I.style.setProperty(o.ad, boy.toFixed(2) + "px");
      var y = t - kayma(), alt = y + I.offsetHeight, e;
      while (alt < innerHeight && (e = son.nextElementSibling)) { son = e; e = kopya(e); o.temiz(e); I.appendChild(e); alt = y + I.offsetHeight; }
      while (y > 0 && (e = ilk.previousElementSibling)) { ilk = e; e = kopya(e); o.temiz(e); I.insertBefore(e, I.firstChild); y = t - kayma(); }
      I.style.transform = "translateY(" + Math.round(y * devicePixelRatio) / devicePixelRatio + "px)";
      if (o.sonra) o.sonra(I);
    }
    ciz(simdi);
    var ben = {
      boy: function (v) { hedef = v; if (!is) is = requestAnimationFrame(function () { is = 0; if (!bitti && Math.abs(hedef - simdi) >= .05) ciz(hedef); }); },
      /* s: { boy, satir, satirAd }: asıl sayfanın yeni hâli */
      bitir: function (s) {
        cancelAnimationFrame(is); is = 0;
        var b0 = simdi, y0 = t, s0 = s.satirAd && parseFloat(getComputedStyle(I).getPropertyValue(s.satirAd)), t0 = performance.now(), sure = 180;
        s.t = yeniYer();
        if (matchMedia("(prefers-reduced-motion: reduce)").matches || Math.abs(s.boy - b0) < .15 && Math.abs(s.t - t) < 1) return ben.kapat();
        is = requestAnimationFrame(function adim(z) {
          if (bitti) return;
          var k = Math.max(0, Math.min(1, (z - t0) / sure)); k = 1 - Math.pow(1 - k, 3);
          t = y0 + (s.t - y0) * k; if (s0 && s.satir) I.style.setProperty(s.satirAd, s0 + (s.satir - s0) * k);
          ciz(b0 + (s.boy - b0) * k);
          is = requestAnimationFrame(k < 1 ? adim : ben.kapat);
        });
      },
      kapat: function () { bitti = true; cancelAnimationFrame(is); K.remove(); if (acik === ben) acik = null; },
      satir: function (ad, v) { I.style.setProperty(ad, v); ciz(simdi); }
    };
    return acik = ben;
  }
  return { ac: ac };
})();

/* ad: yazı boyunun CSS değişkeni; bekle(): şimdi yayılmasın (geçiş, açık pencere vb.); dur(): bu görünümde yayılma gerekmez; kaydi(): sayfalar kaydı */
window.HPBoyYay = function (ad, o) {
  var kok = document.documentElement, D = [], z = 0, adet = 4, sonKay = 0, dokun = false, benim = -1, is = 0;
  function sayfalar() { return document.querySelectorAll("#icerik > .sayfa"); }
  function coz(e) { if (e._eskiB) { e.style.removeProperty(ad); e._eskiB = 0; return true; } return false; }
  function ekrandaki() {
    var L = sayfalar(), a = 0, b = L.length - 1; if (b < 0) return null;
    while (a < b) { var m = (a + b) >> 1; if (L[m].getBoundingClientRect().bottom > 60) b = m; else a = m + 1; }
    return L[a];
  }
  /* e'nin iki yanında P piksellik yer yeni boya geçer */
  function cevre(e, P) {
    var d = coz(e);
    ["nextElementSibling", "previousElementSibling"].forEach(function (y) { for (var x = e[y], h = 0; x && h < P; x = x[y]) { h += x.offsetHeight; if (coz(x)) d = true; } });
    return d;
  }
  /* degistir() sırasında ekrandaki yer kıpırdamaz */
  function sabit(e, degistir) {
    var t = e.getBoundingClientRect().top; degistir();
    var f = e.getBoundingClientRect().top - t; if (Math.abs(f) > .5) { scrollTo(0, scrollY + f); benim = scrollY; if (o.kaydi) o.kaydi(); }
  }
  function kur(ms) { clearTimeout(z); if (D.length) z = setTimeout(yay, ms); }
  function yay() {
    if (o.dur()) return;   /* tam sayfada her sayfa sırası gelince zaten ayrı ölçülür; çıkılınca surdur() çağrılır */
    if (dokun || document.hidden || Date.now() - sonKay < 300 || o.bekle()) return kur(300);
    var t0 = performance.now(), e = ekrandaki(); if (!e) { D = []; return; }
    sabit(e, function () { for (var n = 0; n < adet && D.length; ) if (coz(D.shift())) n++; });
    var g = performance.now() - t0; adet = Math.max(1, Math.min(24, g > 14 ? Math.floor(adet * .6) : g < 7 ? adet + 2 : adet));
    if (D.length) kur(12); else kok.style.overflowAnchor = "";
  }
  addEventListener("touchstart", function () { dokun = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(function (t) { addEventListener(t, function (e) { dokun = e.touches.length > 0; sonKay = Date.now(); }, { passive: true }); });
  addEventListener("scroll", function () {
    if (!D.length) return; if (Math.abs(scrollY - benim) > 1) sonKay = Date.now(); benim = -1;
    if (!is) is = requestAnimationFrame(function () { is = 0; yakin(); });
  }, { passive: true });
  function yakin() { if (!D.length || o.dur()) return; var e = ekrandaki(); if (e) sabit(e, function () { cevre(e, 2 * innerHeight); }); }
  return {
    /* yeni boy köke yazılır; e: okunan sayfa */
    koy: function (deger, e) {
      var eski = kok.style.getPropertyValue(ad), L = e ? [].slice.call(sayfalar()) : [], i = L.indexOf(e);
      if (i >= 0 && eski && L.length > 12) {
        L.forEach(function (x) { if (!x.style.getPropertyValue(ad)) { x.style.setProperty(ad, eski); x._eskiB = 1; } });
        kok.style.setProperty(ad, deger); kok.style.overflowAnchor = "none";
        if (!o.dur()) cevre(e, 4 * innerHeight);
        D = L.map(function (x, j) { return [Math.abs(j - i), x]; }).sort(function (a, b) { return a[0] - b[0]; }).map(function (x) { return x[1]; }).filter(function (x) { return x._eskiB; });
        kur(700);
      } else { L.forEach(coz); D = []; kok.style.setProperty(ad, deger); }
    },
    surdur: function () { yakin(); kur(300); }
  };
};
