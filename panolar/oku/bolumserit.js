/* Kaydırma çubuğu (⇅) sürüklenirken akan isimler; Risale (risale-oku) ile Kur'an (kuran-oku) ortak kullanır. Hıza göre üç kademe:
   hızlı çekince yalnız ana bölümler (söz, cüz), yavaşlayınca altında alt bölümler (makam, hizip), daha da yavaşlayınca ya da durunca sayfalar.
   Ortadaki isim altın çerçevede büyür, geçen küçülür. Tutamak hep parmağın altındadır; yalnız yavaş çekişte sayfalar ağır ilerler ki tek tek seçilebilsin.
   HPSerit.goster({ L, S, v, sayfa, ust, boy, tek }) → liste yoksa false (sayfa eski balonu gösterir) · HPSerit.gizle()
   HPSerit.tut(y, pay, bas, boy): çubuk tutuldu (pay: parmağın tutamağın ortasına uzaklığı; bas, boy: tutamağın gezdiği yol, px)
   HPSerit.cek(y) → { t: tutamağın ortası, d: gösterilecek yerin çubuktaki karşılığı }
   L: [{ a: başladığı yer, ad, alt: [{ a, ad }] }] (boş olabilir: yalnız sayfalar akar); S: sayfalar [{ a, ad }]; hepsi a'ya göre sıralı.
   v: bulunulan yer (aynı ölçüde); ust: şeridin başlayacağı yer, boy: çubuğun yürüdüğü uzunluk (px); tek: arkadaki yazı hiç görünmesin.
   Bölüm değişince hafif titrer (Ayarlar → Düğme titreşimi kapalıysa titremez). */
(function () {
  "use strict";
  if (window.HPSerit) return;
  var st = document.createElement("style");
  st.textContent =
    "#bSerit{--bsA:#0f5a40;--bsB:#96660a;--bsC:#31524a;--bsZ:rgba(217,173,63,.13);position:fixed;left:0;right:0;bottom:0;z-index:15;overflow:hidden;pointer-events:none;opacity:0;visibility:hidden;transition:opacity .22s,visibility 0s .22s;background:color-mix(in srgb,var(--bg,#FFF7EE) 97%,transparent);font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;}" +
    "@supports not (background:color-mix(in srgb,red 50%,blue)){#bSerit{background:var(--bg,#FFF7EE);}}" +
    "#bSerit.tek{background:var(--bg,#FFF7EE);}" +
    "#bSerit.ac{opacity:1;visibility:visible;transition:opacity .12s;}" +
    ":root[data-theme=dark] #bSerit{--bsA:#f3d68a;--bsB:#9fe3c0;--bsC:#dfe9e4;--bsZ:rgba(217,173,63,.12);}" +
    "#bSerit .bsK{position:absolute;left:0;top:0;width:0;height:0;}" +
    "#bSerit .bsK>i{position:absolute;top:0;box-sizing:border-box;border:2px solid #d9ad3f;border-radius:16px;background:var(--bsZ);}" +
    "#bSerit .bsA>i{border-width:3px;border-radius:20px;box-shadow:0 0 0 3px rgba(217,173,63,.22),0 4px 16px rgba(150,110,20,.22);}" +
    "#bSerit .bsK span{position:absolute;left:0;top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.3;will-change:transform,opacity;opacity:0;}" +
    "#bSerit .bsA span{font-size:54px;font-weight:900;letter-spacing:-.01em;color:var(--bsA);}" +
    "#bSerit .bsB span{font-size:27px;font-weight:700;color:var(--bsB);}" +
    "#bSerit .bsC span{font-size:24px;font-weight:700;color:var(--bsC);font-variant-numeric:tabular-nums;}" +
    "#bSerit .bsS{position:absolute;transform:translate(-50%,-50%);transition:opacity .15s;white-space:nowrap;background:var(--ust2,#245e4a);color:#fff;border:1.5px solid #d9ad3f;border-radius:999px;padding:5px 16px;font-size:1.02rem;font-weight:800;font-variant-numeric:tabular-nums;}";
  /* isimler akarken ışık çubuğu ve alttaki kısa haberler araya girmesin */
  st.textContent += "body:has(#bSerit.ac) :is(#isik,#okuHaber,.ipucu,#hizipler){opacity:0!important;}";
  document.head.appendChild(st);

  var kok, say, A, B, C, D = null, kare = 0, son = 0, sakin = false;
  try { sakin = matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}

  /* ---------- hız ve kademe: 0 hızlı (ana bölüm), 1 orta (alt bölüm), 2 yavaş (sayfa) ---------- */
  var H = { y: 0, t: 0, hiz: 0, pay: 0, fark: 0, bas: 0, boy: 1, kad: 2, yav: 0 };   /* fark: yavaş çekişte yerin parmaktan geride kaldığı uzaklık */
  function kademe() {
    var z = performance.now(), h = z - H.t > 50 ? H.hiz * Math.exp(-(z - H.t - 50) / 90) : H.hiz;   /* parmak durunca yeni haber gelmez: hız söner */
    var k = h > (H.kad ? 230 : 150) ? 0 : h > (H.kad > 1 ? 95 : 60) ? 1 : 2;
    if (k <= H.kad) { H.kad = k; H.yav = 0; }
    else if (!H.yav) H.yav = z;
    else if (z - H.yav > 110) { H.kad++; H.yav = 0; }   /* kısa duraksamada alt kademe açılıp kapanmasın; kademe kademe inilir */
    return H.kad;
  }
  function tut(y, pay, bas, boy) { H = { y: y, t: performance.now(), hiz: 0, pay: pay, fark: 0, bas: bas, boy: boy, kad: 2, yav: 0 }; }
  function cek(y) {
    var z = performance.now(), dy = y - H.y, dt = z - H.t;
    if (dt > 0) { H.hiz += (Math.abs(dy) / Math.max(dt, 4) * 1000 - H.hiz) * (1 - Math.exp(-dt / 45)); H.t = z; }
    H.y = y;
    var oran = D && D.S.length ? Math.min(1, D.boy / D.S.length / 8) : 1;
    if (kademe() === 2) H.fark += dy * (1 - oran);
    else { var en = Math.abs(dy) * .35; H.fark -= Math.max(-en, Math.min(en, H.fark)); }   /* hızlanınca yer yeniden parmağa yetişir */
    var t = Math.max(H.bas, Math.min(H.bas + H.boy, y - H.pay)), uc = H.fark > 0 ? H.bas + H.boy - t : t - H.bas;
    return { t: t, d: t - H.fark * Math.max(0, Math.min(1, uc / 40)) };   /* çubuğun ucuna varınca kitabın da ucuna varılır */
  }

  /* teker: yazıları döner sırayla kullanılan 9 satır; c: ortadaki yer (kesirli), y / k / o: yeri, boyu, görünürlüğü (hedefleri hy, hk, ho) */
  function Teker(sinif, adim, bukum, cer) {
    var k = document.createElement("div"), zemin = document.createElement("i"); k.className = "bsK " + sinif; k.appendChild(zemin); kok.appendChild(k);
    this.zemin = zemin; this.adim = adim; this.bukum = bukum; this.cer = cer; this.c = this.h = 0; this.k = this.hk = 1; this.o = this.ho = 0; this.y = this.hy = 0; this.L = []; this.S = [];
    for (var i = 0; i < 9; i++) { var e = document.createElement("span"); k.appendChild(e); this.S.push({ e: e, i: -99, f: 1, w: 0, y: 0 }); }
  }
  Teker.prototype.liste = function (L) { if (this.L === L) return false; this.L = L; this.S.forEach(function (s) { s.i = -99; }); return true; };
  Teker.prototype.yer = function (x, en) {
    if (this.en !== en) this.S.forEach(function (s) { s.i = -99; });
    this.x = x; this.en = en; this.zemin.style.left = x - en / 2 - 6 + "px"; this.zemin.style.width = en + 12 + "px";
  };
  Teker.prototype.hedef = function (y, k, o) { this.hy = y; this.hk = k; this.ho = o; };
  Teker.prototype.ciz = function () {
    var t = this, orta = Math.round(t.c), gor = {}, yeni = [], i, s, K = t.k;
    for (i = orta - 4; i <= orta + 4; i++) {
      s = t.S[((i % 9) + 9) % 9]; gor[i] = s;
      if (s.i === i) continue;
      s.i = i; s.e.textContent = t.L[i] ? t.L[i].ad : ""; s.e.style.maxWidth = Math.round(t.en / .32) + "px"; if (t.L[i]) yeni.push(s);
    }
    yeni.forEach(function (s) { s.w = s.e.offsetWidth; s.y = s.e.offsetHeight; });
    for (i = orta - 4; i <= orta + 4; i++) {
      s = gor[i]; var d = i - t.c, u = Math.abs(d);
      if (!t.L[i] || u > 3.4 || t.o < .01) { s.e.style.opacity = 0; continue; }
      var f = Math.min(K, t.en / (s.w || 1)), b = f + (Math.min(f, .9 * K) / (1 + .8 * u) - f) * Math.min(1, u * 2), y = (d < 0 ? -1 : 1) * (t.adim * u - t.bukum * u * u) * K;   /* uzun isim ekrana sığacak kadar küçülür */
      s.e.style.opacity = (Math.max(0, 1 - .27 * u) * t.o).toFixed(3);
      s.e.style.transform = "translate(" + (t.x - s.w / 2).toFixed(1) + "px," + (t.y + y - s.y / 2).toFixed(1) + "px) scale(" + b.toFixed(3) + ")";
    }
    var h = t.cer * K; t.zemin.style.height = h.toFixed(1) + "px"; t.zemin.style.transform = "translateY(" + (t.y - h / 2).toFixed(1) + "px)"; t.zemin.style.opacity = (t.L.length ? t.o * Math.max(0, Math.min(1, 1 + t.c)) : 0).toFixed(3);
  };
  Teker.prototype.yaklas = function (dt, kad) {
    var t = this, n = sakin || !kad ? 1 : 1 - Math.exp(-dt / (kad > 1 ? 80 : 45)), m = sakin ? 1 : 1 - Math.exp(-dt / 80), f = t.h - t.c;
    if (Math.abs(f) > 3) t.c = t.h - (f > 0 ? 3 : -3);   /* uzağa atlayınca arada kalan isimler tek tek dönmesin */
    t.c += (t.h - t.c) * n; t.y += (t.hy - t.y) * m; t.k += (t.hk - t.k) * m; t.o += (t.ho - t.o) * m; t.ciz();
  };
  /* v'nin içinde olduğu madde: isim hep çerçevenin ortasında durur, madde değişince kayarak büyür */
  function yeri(L, v) { var j = -1; while (j + 1 < L.length && L[j + 1].a <= v) j++; return j; }
  function kur() {
    kok = document.createElement("div"); kok.id = "bSerit"; kok.setAttribute("aria-hidden", "true"); document.body.appendChild(kok);
    A = new Teker("bsA", 90, 11, 88); B = new Teker("bsB", 49, 5, 52); C = new Teker("bsC", 46, 5, 48);
    say = document.createElement("div"); say.className = "bsS"; kok.appendChild(say);
  }
  /* kademeye göre üç sıranın yeri; yan çevrilmiş telefonda sıralar yan yana */
  function diz(k) {
    var W = kok.clientWidth, Y = kok.clientHeight, en = W - 72, sx = 8 + en / 2, ana = D.L.length > 0, altVar = D.altVar, pill = 1, py;
    if (!ana) { A.hedef(0, 1, 0); B.hedef(0, 1, 0); C.yer(sx, en - 20); C.hedef(Y * .44, 1.35, 1); pill = 0; py = 0; }
    else if (Y < 430) {
      var e = (en - 40) / 3, ig = [e / 2 + 14, e * 1.5 + 34, e * 2.5 + 54], m = Y * .46;
      A.yer(ig[0], e - 8); B.yer(ig[1], e - 8); C.yer(ig[2], e - 8);
      A.hedef(m, .8, 1); B.hedef(m, .9, k > 0 ? 1 : 0); C.hedef(m, .9, k > 1 ? 1 : 0); pill = k > 1 ? 0 : 1; py = Y - 24;
    } else {
      [A, B, C].forEach(function (t) { t.yer(sx, en - 20); });
      if (k === 0) { A.hedef(Y * .4, 1.12, 1); B.hedef(Y * .72, .8, 0); C.hedef(Y * .85, .8, 0); py = Y * .76; }
      else if (k === 1) { A.hedef(Y * (altVar ? .29 : .36), .84, 1); B.hedef(Y * .73, 1, 1); C.hedef(Y * .88, .8, 0); py = Y * (altVar ? .535 : .68); }
      else { A.hedef(Y * (altVar ? .18 : .3), altVar ? .64 : .84, 1); B.hedef(Y * .475, .84, 1); C.hedef(Y * (altVar ? .78 : .72), 1, 1); py = Y * .63; pill = 0; }
    }
    say.style.left = sx + "px"; if (pill) say.style.top = py + "px"; say.style.opacity = pill;
  }
  var tSon = 0;
  function titre(ms, ara) {
    if (Date.now() - tSon < ara || !navigator.vibrate) return;
    try { if (localStorage.getItem("titresim") === "0") return; } catch (e) {}
    tSon = Date.now(); try { navigator.vibrate(ms); } catch (e) {}
  }
  function don(z) {
    if (!D) { kare = 0; return; }
    var dt = Math.min(60, z - son || 16), k = kademe(); son = z;
    if (k !== D.kad) { D.kad = k; diz(k); }
    A.yaklas(dt, k); B.yaklas(dt, k || 1); C.yaklas(dt, 2);   /* hızlıyken ana bölüm kaymadan, doğrudan çerçevenin içine gelir */
    kare = requestAnimationFrame(don);
  }
  var BOS = [];
  window.HPSerit = {
    tut: tut, cek: cek,
    goster: function (d) {
      if (!d || d.v == null || !d.S || !d.S.length) return false;
      if (!kok) kur();
      var e = D, olcu = d.ust + "|" + innerWidth + "|" + innerHeight, ayni = e && e.olcu === olcu && e.L === d.L;
      D = d; d.olcu = olcu; d.kad = e ? e.kad : kademe(); d.altVar = ayni ? e.altVar : d.L.some(function (x) { return x.alt && x.alt.length; });
      if (!ayni) { kok.style.top = d.ust + "px"; diz(d.kad); }
      A.liste(d.L); C.liste(d.S);
      var ja = yeri(d.L, d.v), alt = ja >= 0 && d.L[ja].alt || BOS, yeni = B.liste(alt);
      d.ja = ja; d.jb = B.h = yeri(alt, d.v); d.jc = yeri(d.S, d.v); A.h = Math.max(0, ja); C.h = Math.max(0, d.jc);
      if (!e) { A.c = A.h; B.c = B.h; C.c = C.h; [A, B, C].forEach(function (t) { t.y = t.hy; t.k = t.hk; t.o = t.ho; }); }
      else if (yeni) B.c = B.h + (d.ja < e.ja ? .9 : -.9);
      if (say.textContent !== d.sayfa) say.textContent = d.sayfa;
      /* ana bölümde belirgin, alt bölümde kısa, sayfada çok kısa; yalnız görünen kademe titrer, hızlı geçişte aralıksız titremez */
      if (e) { if (d.ja !== e.ja) titre(22, 110); else if (d.jb !== e.jb && d.kad > 0) titre(10, 120); else if (d.jc !== e.jc && (d.kad > 1 || !d.L.length)) titre(6, 90); }
      kok.classList.toggle("tek", !!d.tek); kok.classList.add("ac"); if (!kare) { son = 0; kare = requestAnimationFrame(don); }
      return true;
    },
    gizle: function () { if (kok) kok.classList.remove("ac"); D = null; }
  };
})();
