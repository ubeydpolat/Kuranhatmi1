/* Kaydırma çubuğu (⇅) sürüklenirken bölüm isimleri: ana bölümler büyük ve yeşil, alt bölümler daha küçük ve altın renginde akar;
   gelen bölüm büyüyerek ortaya gelir, geçen küçülerek uzaklaşır. Risale (risale-oku) ile Kur'an (kuran-oku) ortak kullanır.
   HPSerit.goster({ L, v, sayfa, ust, tek }) → liste yoksa false (sayfa eski balonu gösterir) · HPSerit.gizle()
   L: [{ a: başladığı yer, ad, alt: [{ a, ad }] }], a'ya göre sıralı; v: bulunulan yer (aynı ölçüde); ust: şeridin altından başlanacak yer (px); tek: arkadaki yazı hiç görünmesin (gezilen yer değilse).
   Bölüm değişince hafif titrer (Ayarlar → Düğme titreşimi kapalıysa titremez). */
(function () {
  "use strict";
  if (window.HPSerit) return;
  var st = document.createElement("style");
  st.textContent =
    "#bSerit{--bsA:#0f5a40;--bsB:#96660a;--bsZ:rgba(36,94,74,.09);--bsY:rgba(217,173,63,.17);position:fixed;left:0;right:0;bottom:0;z-index:15;overflow:hidden;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .22s,visibility 0s .22s;background:color-mix(in srgb,var(--bg,#FFF7EE) 97%,transparent);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;}" +
    "@supports not (background:color-mix(in srgb,red 50%,blue)){#bSerit{background:var(--bg,#FFF7EE);}}" +
    "#bSerit.tek{background:var(--bg,#FFF7EE);}" +
    "#bSerit.ac{opacity:1;visibility:visible;transition:opacity .12s;}" +
    ":root[data-theme=dark] #bSerit{--bsA:#f3d68a;--bsB:#9fe3c0;--bsZ:rgba(243,214,138,.10);--bsY:rgba(159,227,192,.10);}" +
    "#bSerit .bsK{position:absolute;left:0;top:0;width:0;height:0;}" +
    "#bSerit .bsK>i{position:absolute;transform:translateY(-50%);border-radius:18px;}" +
    "#bSerit .bsA>i{height:72px;background:var(--bsZ);}#bSerit .bsB>i{height:50px;background:var(--bsY);transition:opacity .2s;}" +
    "#bSerit .bsK span{position:absolute;left:0;top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;will-change:transform,opacity;opacity:0;}" +
    "#bSerit .bsA span{font-size:42px;font-weight:900;letter-spacing:-.01em;color:var(--bsA);}" +
    "#bSerit .bsB span{font-size:26px;font-weight:700;color:var(--bsB);}" +
    "#bSerit .bsS{position:absolute;transform:translate(-50%,-50%);white-space:nowrap;background:var(--ust2,#245e4a);color:#fff;border:1.5px solid #d9ad3f;border-radius:999px;padding:5px 16px;font-size:1.02rem;font-weight:800;font-variant-numeric:tabular-nums;}";
  /* isimler akarken ışık çubuğu ve alttaki kısa haberler araya girmesin */
  st.textContent += "body:has(#bSerit.ac) :is(#isik,#okuHaber,.ipucu,#hizipler){opacity:0!important;}";
  document.head.appendChild(st);

  var kok, say, A, B, D = null, kare = 0, son = 0, sakin = false;
  try { sakin = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* teker: yazıları döner sırayla kullanılan 9 satır; c: ortadaki yer (kesirli) */
  function Teker(sinif, adim, bukum) {
    var k = document.createElement("div"), zemin = document.createElement("i"); k.className = "bsK " + sinif; k.appendChild(zemin); kok.appendChild(k);
    this.k = k; this.zemin = zemin; this.adim = adim; this.bukum = bukum; this.c = 0; this.h = 0; this.L = []; this.S = [];
    for (var i = 0; i < 9; i++) { var e = document.createElement("span"); k.appendChild(e); this.S.push({ e: e, i: -1, f: 1, w: 0, y: 0 }); }
  }
  Teker.prototype.liste = function (L) { if (this.L === L) return false; this.L = L; this.S.forEach(function (s) { s.i = -1; }); return true; };
  Teker.prototype.yer = function (x, y, en) {
    if (this.en !== en) this.S.forEach(function (s) { s.i = -1; });
    this.x = x; this.y = y; this.en = en; this.zemin.style.cssText = "left:" + (x - en / 2 - 6) + "px;width:" + (en + 12) + "px;top:" + y + "px";
  };
  Teker.prototype.ciz = function () {
    var t = this, orta = Math.round(t.c), gor = {}, yeni = [];
    for (var i = orta - 4; i <= orta + 4; i++) {
      var s = t.S[((i % 9) + 9) % 9]; gor[i] = s;
      if (s.i === i) continue;
      s.i = i; s.e.textContent = t.L[i] ? t.L[i].ad : ""; s.e.style.maxWidth = Math.round(t.en / .5) + "px"; if (t.L[i]) yeni.push(s);
    }
    yeni.forEach(function (s) { s.w = s.e.offsetWidth; s.y = s.e.offsetHeight; s.f = Math.min(1, t.en / (s.w || 1)); });   /* uzun isim ekrana sığacak kadar küçülür */
    for (i = orta - 4; i <= orta + 4; i++) {
      s = gor[i]; var d = i - t.c, u = Math.abs(d);
      if (!t.L[i] || u > 3.4) { s.e.style.opacity = 0; continue; }
      var b = s.f + (Math.min(s.f, .9) / (1 + .8 * u) - s.f) * Math.min(1, u * 2), y = (d < 0 ? -1 : 1) * (t.adim * u - t.bukum * u * u);
      s.e.style.opacity = Math.max(0, 1 - .27 * u).toFixed(3);
      s.e.style.transform = "translate(" + (t.x - s.w / 2).toFixed(1) + "px," + (t.y + y - s.y / 2).toFixed(1) + "px) scale(" + b.toFixed(3) + ")";
    }
  };
  /* v'nin listedeki yeri: bölümün ortalarında o bölüm tam ortada durur, sınırına gelince öbürüne kayar */
  function yeri(L, v, bit, bas) {
    var j = -1; while (j + 1 < L.length && L[j + 1].a <= v) j++;
    var a = j < 0 ? bas : L[j].a, b = j + 1 < L.length ? L[j + 1].a : bit, t = b > a ? Math.max(0, Math.min(1, (v - a) / (b - a))) - .5 : 0;
    var c = j + 4 * t * t * t;
    return { j: j, c: Math.min(L.length - 1, j < 0 ? Math.max(-1, c) : Math.max(0, c)) };
  }
  function kur() {
    kok = document.createElement("div"); kok.id = "bSerit"; kok.setAttribute("aria-hidden", "true"); document.body.appendChild(kok);
    A = new Teker("bsA", 74, 9); B = new Teker("bsB", 48, 5);
    say = document.createElement("div"); say.className = "bsS"; kok.appendChild(say);
  }
  function yerlestir() {
    var W = kok.clientWidth, H = kok.clientHeight, sag = 56, en = W - sag - 16, altVar = D.L.some(function (x) { return x.alt && x.alt.length; });
    var yan = H < 430 && altVar, sx;   /* yan çevrilmiş telefonda iki sıra yan yana */
    if (yan) { var e2 = (en - 30) / 2; A.yer(14 + e2 / 2, H * .44, e2 - 8); B.yer(14 + e2 * 1.5 + 30, H * .44, e2 - 8); sx = 8 + en / 2; say.style.top = H - 26 + "px"; }
    else { sx = 8 + en / 2; A.yer(sx, H * (altVar ? .31 : .42), en - 20); B.yer(sx, H * .75, en - 20); say.style.top = H * (altVar ? .54 : .72) + "px"; }
    say.style.left = sx + "px";
  }
  var tSon = 0;
  function titre(ms, ara) {
    if (Date.now() - tSon < ara || !navigator.vibrate) return;
    try { if (localStorage.getItem("titresim") === "0") return; } catch (e) {}
    tSon = Date.now(); try { navigator.vibrate(ms); } catch (e) {}
  }
  function yaklas(t, dt) {
    var f = t.h - t.c; if (Math.abs(f) > 4) t.c = t.h - (f > 0 ? 4 : -4);   /* uzağa atlayınca arada kalan isimler tek tek dönmesin */
    t.c += (t.h - t.c) * (sakin ? 1 : 1 - Math.exp(-dt / 75)); if (Math.abs(t.h - t.c) < .002) t.c = t.h;
    t.ciz(); return t.c !== t.h;
  }
  function don(z) {
    var dt = Math.min(60, z - son || 16); son = z;
    var a = yaklas(A, dt), b = yaklas(B, dt); kare = a || b ? requestAnimationFrame(don) : 0;
  }
  var BOS = [];
  window.HPSerit = {
    goster: function (d) {
      if (!d || !d.L || !d.L.length || d.v == null) return false;
      if (!kok) kur();
      var ilk = !D, eskiA = D ? D.ja : -1, eskiB = D ? D.jb : -1, olcu = d.ust + "|" + innerWidth + "|" + innerHeight, ayni = D && D.olcu === olcu && D.L === d.L;
      D = d; d.olcu = olcu;
      if (!ayni) { kok.style.top = d.ust + "px"; yerlestir(); }
      A.liste(d.L);
      var y = yeri(d.L, d.v, d.bit || d.v + 1, d.L[0].a - 1), ana = d.L[Math.max(0, y.j)], son2 = d.L[y.j + 1];
      d.ja = y.j; A.h = Math.max(0, y.c);
      var alt = y.j >= 0 && ana.alt || BOS, x = yeri(alt, d.v, son2 ? son2.a : d.bit || d.v + 1, ana.a), yeni = B.liste(alt);
      d.jb = x.j; B.h = x.c; B.zemin.style.opacity = alt.length && x.j >= 0 ? 1 : 0;
      if (ilk) { A.c = A.h; B.c = B.h; } else if (yeni) B.c = B.h + (d.ja < eskiA ? .9 : -.9);
      if (say.textContent !== d.sayfa) say.textContent = d.sayfa;
      /* ana bölümde belirgin, alt bölümde çok kısa; hızlı geçişte aralıksız titremesin */
      if (!ilk) { if (d.ja !== eskiA) titre(22, 110); else if (d.jb !== eskiB) titre(9, 140); }
      kok.classList.toggle("tek", !!d.tek); kok.classList.add("ac"); if (!kare) { son = 0; kare = requestAnimationFrame(don); }
      return true;
    },
    gizle: function () { if (kok) kok.classList.remove("ac"); D = null; }
  };
})();
