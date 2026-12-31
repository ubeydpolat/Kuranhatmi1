/* Kur'an: ayete basılı tutunca "Okuma modları" (31.12.2026, kullanıcı istedi): Hafız, Ezber, Kontrol modu ve Sade kayıt, basılan ayetten başlar.
   Modların kendisi: Hafız ezber.js (HPEzber.basla), Ezber ezberle.js (koEzberle.ac), Kontrol ve Sade kayıt seskayit.js (HPSesKayit.bas, sade). Kutunun biçimi ezber.js'teki .ezP.
   HPOkumaMod: { var(ayet no): seçilecek mod var mı, ac(ayet parçası, ayet adı) }. Mikrofona dokununca çıkan seçim ayrıdır (ezber.js: sec); adlar ve açıklamalar aynı kalsın. */
(function () {
  "use strict";
  if (window.HPOkumaMod) return;
  var S = function (y) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + y + "</svg>"; };
  function ipucu(t) { if (window.koIpucu) koIpucu(t); }
  function dinler() { return !!(window.HPEzber && HPEzber.sec); }
  var M = [
    { ad: "Hafız modu", alt: "Ezberden: yazı kapalı, yanlışta bip çalar", s: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/>', v: dinler, ac: function (a) { HPEzber.basla(a); } },
    { ad: "Ezber modu", alt: "Hoca tekrar tekrar okur, siz de okursunuz", s: '<path d="M17 2.500l3.500 3.500L17 9.500M20 6H8a4.500 4.500 0 0 0-4.500 4.500V12M7 21.500L3.500 18 7 14.500M4 18h12a4.500 4.500 0 0 0 4.500-4.500V12"/>', v: function (n) { return !!window.koEzberle && koEzberle.var(n); }, ac: function (a) { koEzberle.ac(a); } },
    { ad: "Kontrol modu", alt: "Yazıya bakarak: yanlışlar sayfada işaretlenir", s: '<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20"/>', v: function () { return dinler() && !!window.HPSesKayit && !!(window.koAyet || window.koEv); }, ac: kontrol },
    { ad: "Sade kayıt", alt: "Yalnız sesinizi kaydeder, bitince gönderirsiniz", s: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/>', v: function () { return !!window.HPSesKayit && !!HPSesKayit.sade; }, ac: function (a) { yukari(a); HPSesKayit.sade(a); } }
  ];
  /* kontrol modu okunan yeri kendisi bulur; ayet altta kalmışsa yukarı alınır ki alttaki kutunun arkasında kalmasın */
  function yukari(a) {
    var r = a.getBoundingClientRect(), y;
    if (r.top > innerHeight * .5) { y = Math.max(0, scrollY + r.top - (window.koUst ? koUst() : 60) - 12); if (window.koUstHiza) y = koUstHiza(y); scrollTo({ top: y, behavior: "instant" }); }
  }
  function kontrol(a) { yukari(a); HPSesKayit.bas(1); }
  window.HPOkumaMod = {
    var: function (v) { return v % 1000 >= 1 && M.some(function (m) { return m.v(v); }); },
    ac: function (a, ad) {
      if (window.HPSesKayit && HPSesKayit.acik()) return ipucu("Önce süren kaydı bitirin");
      var p = document.createElement("div"), hazir = false; p.className = "perde ezP omP";
      p.innerHTML = '<div class="kutu" role="dialog" aria-label="Okuma modları"><button type="button" class="kp" aria-label="Kapat">✕</button><h3>Okuma modları</h3><p></p>' +
        M.map(function (m, i) { return m.v(+a.dataset.v) ? '<button type="button" class="an ok" data-m="' + i + '">' + S(m.s) + "<span>" + m.ad + "<small>" + m.alt + "</small></span></button>" : ""; }).join("") + "</div>";
      p.querySelector("p").textContent = ad + " · buradan başlar";
      p.addEventListener("pointerdown", function () { hazir = true; });
      p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p && hazir || e.target.closest(".kp")) return p.remove(); var b = e.target.closest("[data-m]"); if (b) { p.remove(); M[+b.dataset.m].ac(a); } });
      document.body.appendChild(p);
    }
  };
})();
