/* Bölüm ve sayfa seçme penceresi: kenardaki şeffaf düğmeyle açılır (01.01.2027, kullanıcı istedi; ⇅ kaydırma çubuğunun yerini tuttu).
   Ayrı ayrı ittirilen üç sıra: üstte ana bölüm (söz, cüz, sûre), ortada bölüm içi (makam, hizip), altta sayfa. Üçü birbirine bağlıdır (01.01.2027, kullanıcı istedi):
   hangisi çevrilirse öbürleri oranın yerine gelir; bölüm içi ve sayfa sıraları bölümün sonunda durmaz, kitap boyunca sürer. Sayfa ancak "git" düğmesine ya da ortadaki sayfaya dokununca açılır.
   Risale (risale-oku) ile Kur'an (kuran-oku) ortak kullanır.
   HPSec.dugme(ac) → düğmeyi koyar; HPSec.goster() birkaç saniye gösterir, HPSec.gizle() saklar. ac: dokununca çağrılır.
   HPSec.ac({ B: [{ ad, kisa, im }], b, ver }) → pencere. B: en üstteki kitap sırası (harf sırasıyla), b: açılışta seçili olan (okunan kitap);
     on(sayfa, bölüm) → altta görünen ilk cümle (yazı ya da Promise; isteğe bağlı);
     ver(sıra) → o kitabın { K, k, S, v, git, on } listesi ya da bunu getiren Promise. Kitap sırasının listeleri: bolumkitap.js
     K: üstte seçilen listeler (birden çoksa "Cüz / Sûre" gibi düğmeler çıkar), k: açılışta seçili olan (sıra)
     L: [{ a: başladığı yer, ad, alt: [{ a, ad }] }] (boş olabilir: yalnız sayfalar); tam: "Git" düğmesinde yazacak ad (ayette); S: sayfalar [{ a, ad }]; hepsi a'ya göre sıralı; bas: bölümün ikinci sırada yazılacak ilk sözleri;
        başka sırada duran L'de (harf sırasıyla sûreler) her satırda b: bittiği yer
     v: bulunulan yer (a ile aynı ölçüde); git(sayfa, bölüm): bölüm yalnız o bölümün başladığı sayfa seçiliyse verilir, yoksa null */
(function () {
  "use strict";
  if (window.HPSec) return;
  var d = document, st = d.createElement("style");
  st.textContent =
    "#bsecD{position:fixed;right:calc(6px + env(safe-area-inset-right));top:40%;z-index:16;width:48px;height:48px;padding:0;border-radius:50%;border:1.5px solid rgba(15,61,46,.45);background:rgba(252,246,232,.62);color:rgba(15,61,46,.9);display:grid;place-items:center;opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    "#bsecD.ac{opacity:1;visibility:visible;transition:opacity .25s}#bsecD svg{width:28px;height:28px;display:block}" +
    ":root[data-theme=dark] #bsecD{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.4);color:rgba(255,255,255,.9)}" +
    "@media (max-height:430px){#bsecD{top:30%}}" +
    ".bsecP{--bsecZ:#1d5542;--bsecK:#123a2c;--bsecI:#276a53;--bsecA:#fffaea;--bsecB:#f6d581;--bsecC:#e4f3ea}:root[data-theme=dark] .bsecP{--bsecZ:#17463a;--bsecK:#0c2b22;--bsecI:#1f5a4a}" +
    /* seçili kutular ve alttaki muhteviyat, kitaptaki satır şeridinin renginde (02.01.2027, kullanıcı istedi); kullanıcının seçtiği tona uyar */
    ".bsecP{--bsecS:linear-gradient(var(--serit,#FCE8CF),var(--serit,#FCE8CF)),var(--sayfa,#FFF7EE);--bsecSa:#123a2c;--bsecSb:#77400a}:root[data-theme=dark] .bsecP{--bsecE:#2b7a62;--bsecSa:#fffaea;--bsecSb:#f6d581}" +
    ".perde.bsecP{align-items:center;justify-content:center;padding:calc(10px + env(safe-area-inset-top)) 14px calc(10px + env(safe-area-inset-bottom));box-sizing:border-box}.perde.bsecP .kutu{border-radius:22px;border:1.5px solid #d9ad3f;display:flex;flex-direction:column;overflow:hidden;padding:10px 14px 12px;max-height:100%;max-width:460px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".bsecU{display:flex;gap:10px;align-items:stretch;margin-top:10px;flex:none}.bsecU .bsecX{flex:none;width:58px;border:2px solid #d9ad3f;border-radius:16px;background:transparent;color:inherit;font-size:1.3rem;cursor:pointer}" +
    ".bsecM{position:absolute;left:8px;top:0;bottom:0;width:66px;display:flex;flex-direction:column;justify-content:center;gap:8px;z-index:2}.bsecT.iki>i{left:82px}.bsecT.iki .bsecL,.bsecT.iki>u{left:76px}.bsecM[hidden]{display:none}.bsecM button{min-height:40px;padding:0 4px;border-radius:12px;border:1.5px solid rgba(255,246,220,.45);background:transparent;color:inherit;font:800 1rem/1 inherit;font-family:inherit;cursor:pointer}.bsecM button[aria-pressed=true]{border-color:#d9ad3f;background:#f8e6b4;color:#173f31}" +
    ".bsecV{position:relative;flex:none;margin:0 0 10px;border-radius:16px;overflow:hidden}.bsecV,.bsecT{background:var(--bsecZ);color:#fff6dc}.bsecT{background:linear-gradient(var(--bsecK),var(--bsecZ) 30%,var(--bsecI) 50%,var(--bsecZ) 70%,var(--bsecK))}.bsecV{background:linear-gradient(90deg,var(--bsecK),var(--bsecZ) 28%,var(--bsecI) 50%,var(--bsecZ) 72%,var(--bsecK))}.bsecT:after,.bsecV:after{content:'';position:absolute;inset:0;z-index:1;border-radius:inherit;pointer-events:none;background:linear-gradient(rgba(3,20,14,.7),rgba(3,20,14,.14) 15%,transparent 30%,transparent 70%,rgba(3,20,14,.14) 85%,rgba(3,20,14,.7));box-shadow:inset 0 0 0 1px rgba(3,20,14,.35)}.bsecV:after{background:linear-gradient(90deg,rgba(3,20,14,.6),transparent 24%,transparent 76%,rgba(3,20,14,.6))}.bsecV>i{position:absolute;left:50%;top:5px;bottom:5px;transform:translateX(-50%);box-sizing:border-box;border:3px solid #d9ad3f;border-radius:16px;background:var(--bsecS);pointer-events:none}" +
    ".bsecK{position:absolute;inset:0;z-index:1;display:flex;overflow-x:auto;overscroll-behavior:contain;scroll-snap-type:x mandatory;scrollbar-width:none}.bsecK::-webkit-scrollbar{display:none}" +
    ".bsecK button{flex:none;height:100%;box-sizing:border-box;padding:11px 3px 10px;border:0;background:transparent;color:inherit;scroll-snap-align:center;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.bsecK b{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.bsecK img{object-fit:contain;display:block;max-width:100%}.bsecK span{font-size:16px;font-weight:800;line-height:20px;text-align:center;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "body:has(.bsecP)>.ipucu{display:none}" +
    ".bsecG{display:flex;flex-direction:column;gap:10px;min-height:0}" +
    ".bsecT{position:relative;flex:none;border-radius:16px;overflow:hidden;transition:height .2s,opacity .2s}.bsecT>u{position:absolute;inset:0;display:none;place-items:center;text-align:center;text-decoration:none;font-size:16px;font-weight:600;opacity:.85;padding:0 12px}.bsecT.bosS>u{display:grid}.bsecT.bosS>i{border-style:dashed;opacity:.35;background:none;box-shadow:none}" +
    ".bsecT>i{position:absolute;left:6px;right:6px;top:50%;transform:translateY(-50%);box-sizing:border-box;border:2px solid #d9ad3f;border-radius:14px;background:var(--bsecS);pointer-events:none}" +
    ".bsecT.a>i{border-width:3px;box-shadow:0 0 0 3px rgba(217,173,63,.2)}" +
    ".bsecL{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none}.bsecL::-webkit-scrollbar{display:none}" +
    ".bsecL div{position:relative}.bsecL s{display:block;scroll-snap-align:center}.bsecL button{position:absolute;left:0;top:0;contain:strict;backface-visibility:hidden;width:100%;box-sizing:border-box;margin:0;padding:0 14px;border:0;border-top:1px solid rgba(255,246,220,.13);background:transparent;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".bsecT.a .bsecL button{font-size:33px;font-weight:900;color:var(--bsecA)}.bsecT.b .bsecL button{font-size:22px;font-weight:700;color:var(--bsecB)}.bsecT.c .bsecL button{font-size:21px;font-weight:700;color:var(--bsecC);font-variant-numeric:tabular-nums}.bsecT.a .bsecL button.on,.bsecT.c .bsecL button.on,.bsecK button.on{color:var(--bsecSa)}.bsecT.b .bsecL button.on{color:var(--bsecSb)}.bsecL button.on{border-top-color:transparent}.bsecT .bsecL button.ar{direction:rtl;white-space:nowrap;font:400 22px/1.5 KuranYazi,NurYazi,serif}" +
    ".bsecT .bsecL button.uz{font-size:17px;white-space:normal;line-height:1.15}.bsecT.a .bsecL button.uz{font-size:21px}" +
    ".bsecY{flex:none;box-sizing:border-box;height:62px;margin:13px 3px 3px;padding:0 9px;border:solid transparent;border-width:4px 0;border-radius:13px;background:var(--bsecS) border-box;box-shadow:0 0 0 3px var(--bsecE,var(--bsecZ));color:var(--bsecSa);overflow:hidden;font-size:16.5px;line-height:27px;font-weight:500;text-align:center;transition:color .15s}.bsecY.bek{color:color-mix(in srgb,var(--bsecSa) 40%,transparent)}.bsecY.ar{font-family:KuranYazi,NurYazi,serif;font-size:20px;line-height:27px}" +
    ".bsecO{flex:1;min-width:0;min-height:54px;border:2px solid #d9ad3f;border-radius:16px;background:#f0cf74;color:#123a2c;font:800 1.12rem/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;cursor:pointer}" +
    "@media (max-height:520px){.bsecG{flex-direction:row}.bsecT{flex:1}.bsecO{min-height:42px}.bsecY{height:24px;line-height:22px;margin:7px 2px 2px;border-width:1px 0;box-shadow:0 0 0 2px var(--bsecE,var(--bsecZ));border-radius:8px;white-space:nowrap;text-overflow:ellipsis}.bsecY.ar{font-size:17px;line-height:22px}.bsecU{margin-top:6px}.bsecV{margin-bottom:6px}.bsecK span{font-size:14px;line-height:17px}.bsecT.a .bsecL button{font-size:25px}.bsecT.a.iki .bsecL button{font-size:22px}.bsecT.b .bsecL button.uz{font-size:14px}.perde.bsecP .kutu{max-width:640px}}";
  d.head.appendChild(st);

  /* ---------- kenardaki düğme ---------- */
  var SEM = {   /* düğmenin sembolü */
    teker: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.500h10M9 23.500h10"/><rect x="3.500" y="9" width="21" height="10" rx="3.500"/><path d="M8.500 14h11"/></svg>'
  };
  var dg = null, zam = 0;
  function dugme(ac, sembol) {
    dg = d.createElement("button"); dg.type = "button"; dg.id = "bsecD"; dg.setAttribute("aria-label", "Bölüm ve sayfa seç"); dg.innerHTML = SEM[sembol || "teker"]; d.body.appendChild(dg);
    dg.onclick = function (e) { e.stopPropagation(); gizle(); ac(); };
  }
  function goster(ms) { if (!dg) return; dg.classList.add("ac"); clearTimeout(zam); zam = setTimeout(gizle, ms || 4000); }
  function gizle() { clearTimeout(zam); if (dg) dg.classList.remove("ac"); }

  function titre(ms) {
    if (!navigator.vibrate) return;
    try { if (localStorage.getItem("titresim") === "0") return; } catch (e) {}
    try { navigator.vibrate(ms); } catch (e) {}
  }
  function el(t, s, y) { var e = d.createElement(t); if (s) e.className = s; if (y != null) e.textContent = y; if (t === "button") e.type = "button"; return e; }

  /* ---------- ittirilen sıra: telefonun kendi kaydırması (hızla savrulur, yavaşlayıp ortada durur) ---------- */
  /* Sıraların yeri ve boyu hiç değişmez: boş kalan sıra kapanmaz, yerinde soluk durur (01.01.2027, kullanıcı istedi: çevrilen yer kayınca elden kaçıyordu) */
  function Sira(sinif, h, sec, dokun, ort) {   /* ort: üç sıranın ortak kaydı { sur: kullanıcının çevirdiği sıra, an: öbürlerinin son taşındığı an } */
    var t = this; t.k = el("div", "bsecT " + sinif); t.kut = el("div", "bsecL"); t.h = h; t.L = []; t.i = 0; t.kare = 0;
    var c = el("i"); c.style.height = h + "px"; t.bos = el("u"); t.k.appendChild(c); t.k.appendChild(t.bos); t.k.appendChild(t.kut);   /* çerçeve yazının altında: üstünde durunca yazıyı soldurur */
    function el1() { ort.sur = t; }
    ["pointerdown", "touchstart", "wheel", "keydown"].forEach(function (x) { t.kut.addEventListener(x, el1, { passive: true }); });
    t.kut.addEventListener("scroll", function () {
      if (!t.kare) t.kare = requestAnimationFrame(function () {
        t.kare = 0; if (!t.L.length) return; t.boya(); var i = t.orta();
        if (ort.sur !== t) {   /* öbür sıranın taşıdığı sıra başkasını çevirmez; yolda kalırsa yerine oturur */
          if (Date.now() - ort.an < 700) { clearTimeout(t.zam); t.zam = setTimeout(function () { if (ort.sur !== t && t.L.length && t.orta() !== t.i) t.otur(); }, 200); return; }
          ort.sur = t;
        }
        if (i !== t.i) { t.i = i; sec(t); }
      });
    }, { passive: true });
    t.kut.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; el1(); var i = +b.dataset.i; if (i === t.orta()) { if (dokun) dokun(); } else t.kut.scrollTo({ top: i * t.h, behavior: "smooth" }); });
    /* öbür sıra çevrilince buraya gelir: bir adımsa kayarak, çoksa ya da arka arkayaysa hemen */
    t.tasi = function (i) {
      if (!t.L.length || i < 0 || i === t.i) return false; var yakin = Math.abs(i - t.i) === 1 && Date.now() - (t.son || 0) > 250;
      t.i = i; t.son = ort.an = Date.now(); if (i < t.z0 || i >= t.z1) t.ser(i);
      if (yakin) t.kut.scrollTo({ top: i * t.h, behavior: "smooth" }); else { t.kut.scrollTo({ top: i * t.h, behavior: "auto" }); t.boya(); }
      return true;
    };
  }
  Sira.prototype.orta = function () { return Math.max(0, Math.min(this.L.length - 1, Math.round(this.kut.scrollTop / this.h))); };
  /* Sıra kitap boyunca sürdüğü için satırı çoktur (Osmanlıca Sözler'de 1200 sayfa): yer tutan boş parçalar (s) dizilir, yazılı düğme yalnız görünen yerdedir, kaydıkça yenisine geçer */
  var HAVUZ = 11, SADE = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  /* Satırın dönen teker üstündeki yeri (02.01.2027, kullanıcı istedi: düz sayfa gibi durmasın, çevrildiği anlaşılsın): öndeki dik ve büyük, üsttekiler ve alttakiler geriye kıvrılır.
     R: tekerin yarıçapı. Telefonda "hareketi azalt" açıksa satırlar yalnız küçülür */
  function tekerde(i, c, h, R) {
    var f = i - c, u = Math.abs(f), k = 1 / (1 + .22 * Math.min(3, u));
    if (SADE && SADE.matches) return "translateY(" + i * h + "px) scale(" + (1 / (1 + .5 * Math.min(3, u))).toFixed(3) + ")";
    var q = Math.max(-1.6, Math.min(1.6, f * h / R));
    return "translateY(" + (c * h + R * Math.sin(q)).toFixed(1) + "px) perspective(420px) translateZ(" + (R * (Math.cos(q) - 1)).toFixed(1) + "px) rotateX(" + (-q * 57.3).toFixed(1) + "deg) scale(" + k.toFixed(3) + ")" + (Math.abs(q) >= 1.55 ? " scale(0)" : "");
  }
  Sira.prototype.boya = function () {
    var t = this, c = t.kut.scrollTop / t.h, a = Math.max(0, Math.floor(c) - 4), b = Math.min(t.L.length - 1, Math.ceil(c) + 4);
    if (a < t.z0 + 120 && t.z0 > 0 || b > t.z1 - 120 && t.z1 < t.L.length) t.ser(Math.round(c));
    for (var i = a; i <= b; i++) {
      var e = t.H[i % HAVUZ], ad, sn;
      if (e.sira !== i) { ad = t.L[i].ad; e.sira = i; e.dataset.i = i; e.textContent = ad; e.sn = ad.length > (t.h > 50 ? (ad === ad.toLocaleUpperCase("tr") ? 13 : 16) : 26) ? "uz" : ""; if (/[\u0600-\u06FF]/.test(ad)) e.sn += " ar"; if (e.style.display) e.style.display = ""; }
      sn = e.sn + (Math.abs(i - c) < .5 ? " on" : ""); if (e.className !== sn) e.className = sn;   /* kutunun içindeki yazı koyu */
      e.style.transform = "translateY(" + t.p + "px) " + tekerde(i, c, t.h, t.R);
    }
  };
  Sira.prototype.koy = function (L, i) {
    var t = this, z = el("div"), n; t.L = L; t.i = i; t.H = []; t.iz = z; t.kut.textContent = ""; t.k.classList.toggle("bosS", !L.length); if (!L.length) return;
    t.z0 = t.z1 = 0; t.yer = z.appendChild(el("div"));
    for (n = 0; n < HAVUZ; n++) { var b = el("button"); b.style.height = t.h + "px"; b.style.display = "none"; t.H.push(z.appendChild(b)); }
    t.kut.appendChild(z); t.otur();
  };
  /* durak yerleri: kısa sırada hepsi, uzunda (Kur'an'da 6236 ayet) yalnız yakın olanlar; yenisi uçlara eklenir ki duran satır yerinden oynamasın */
  Sira.prototype.ser = function (i) {
    var t = this, N = t.L.length, Y = 300, a = Math.max(0, i - Y), b = Math.min(N, i + Y), y = t.yer;
    function s() { var e = d.createElement("s"); e.style.height = t.h + "px"; return e; }
    if (N <= 1300) { a = 0; b = N; }
    if (a === t.z0 && b === t.z1) return;
    if (a >= t.z1 || b <= t.z0) { y.textContent = ""; t.z0 = t.z1 = a; }
    while (t.z0 < a) { y.removeChild(y.firstChild); t.z0++; }
    while (t.z1 > b) { y.removeChild(y.lastChild); t.z1--; }
    while (t.z0 > a) { y.insertBefore(s(), y.firstChild); t.z0--; }
    while (t.z1 < b) { y.appendChild(s()); t.z1++; }
    y.style.padding = a * t.h + "px 0 " + (N - b) * t.h + "px";
  };
  Sira.prototype.otur = function () {
    var t = this; if (!t.L.length) return; t.p = Math.max(0, (t.k.clientHeight - t.h) / 2); t.iz.style.padding = t.p + "px 0"; t.R = Math.max(t.k.clientHeight * .53, t.h * .85); t.ser(t.i);
    t.H.forEach(function (e) { e.sira = -1; }); t.kut.scrollTop = t.i * t.h; t.boya();
  };

  function bul(L, v) { var j = -1; L.forEach(function (x, i) { if (x.a <= v && (j < 0 || x.a >= L[j].a)) j = i; }); return j; }
  function ac(o) {
    var P = el("div", "perde bsecP"), K = el("div", "kutu"), U = el("div", "bsecU"), G = el("div", "bsecG"), O = el("button", "bsecO"), M = el("div", "bsecM"), k = 0, X = null, kit = o.b, sec = 0;
    K.setAttribute("role", "dialog"); K.setAttribute("aria-label", "Kitap, bölüm ve sayfa seç");
    var ort = { sur: null, an: 0 };
    var A = new Sira("a", 54, function () { titre(18); B.tasi(ilkAlt(A.i)); sayfaya(ana()); yaz(); }, null, ort);
    var B = new Sira("b", 42, function () { var x = B.L[B.i]; titre(A.tasi(x.u) ? 18 : 9); sayfaya(x); yaz(); }, null, ort);
    var C = new Sira("c", 42, function () { titre(bolume()); yaz(); }, git, ort);
    function ana() { return A.L[A.i]; }
    function bit(L, i) { return L[i].b || (i + 1 < L.length ? L[i + 1].a : Infinity); }
    /* bütün bölümlerin içi art arda; u: ait olduğu ana bölümün sırası. İlk alt bölümden önceki sayfalar ve alt bölümü olmayan bölüm, muhtevasının ilk sözleriyle (bas) durur; o yoksa "Başı" ya da kendi adı yazar */
    function altlar(L) {
      var H = []; if (!L.some(function (x) { return x.alt && x.alt.length; })) return H;
      L.forEach(function (x, u) {
        var son = bit(L, u), Y = (x.alt || []).filter(function (y) { return y.a < son; });
        if (!Y.length || Y[0].a > x.a + .02) H.push({ a: x.a, ad: x.bas || !Y.length && x.ad || (x.ad.length > 20 ? "Başı" : x.ad + " · Başı"), ust: x, u: u });
        Y.forEach(function (y) { var z = Object.create(y); z.u = u; z.ust = null; z.asil = y; H.push(z); });
      });
      return H.sort(function (x, y) { return x.a - y.a; });   /* sûreler harf sırasında dursa da ayetler Mushaf sırasıyla gider */
    }
    function ilkAlt(u) { for (var i = 0; i < B.L.length; i++) if (B.L[i].u === u) return i; return -1; }
    function sayfaya(x) { C.tasi(Math.max(0, bul(C.L, x.a))); }
    /* seçilen sayfanın bölümü: şimdiki bölüm o sayfada sürüyorsa değişmez; yoksa sayfanın başında (ilk üçte birinde) olan. Titreşim süresini verir */
    function bolume() {
      var s = C.L[C.i], n = C.i + 1 < C.L.length ? C.L[C.i + 1].a : s.a + 1, T = B.L.length ? B : A, x = T.L[T.i], v = s.a + (x && x.ay ? 1e-6 : .3 * Math.min(1, n - s.a)), i;   /* ayette: sayfanın ilk ayeti */
      if (!x || x.a < n && bit(T.L, T.i) > v) return 6;
      i = Math.max(0, bul(T.L, v)); if (T === A) return A.tasi(i) ? 18 : 6;
      var d = B.tasi(i); return A.tasi(B.L[i].u) ? 18 : d ? 9 : 6;
    }
    function yaz() { var s = C.L[C.i], b = B.L[B.i]; O.textContent = !X ? "Hazırlanıyor…" : s ? (b && b.tam || s.ad) + " · Git" : "Kitabı aç"; O.disabled = !X; onYaz(); }
    /* seçilen yerin ilk cümlesi: sıralar durunca yazılır, kutunun boyu değişmez (01.01.2027, kullanıcı istedi: yerin ne anlattığı açmadan bilinsin) */
    var Y = el("p", "bsecY"), yz = 0, yn = 0;
    function bas(s) { var b = B.L[B.i], x = b ? b.ust || b.asil : ana(); return s && x && bul(C.L, x.a) === C.i ? x : null; }   /* o bölümün başladığı sayfa seçiliyse bölüm */
    function onYaz() {
      var n = ++yn; clearTimeout(yz); Y.classList.add("bek"); if (!X || !X.on) { Y.textContent = ""; return; }
      yz = setTimeout(function () {
        var s = C.L[C.i], k = function (t) { if (n !== yn) return; Y.textContent = t || ""; var ar = /[\u0600-\u06FF]/.test(t || "") && !/[a-zçğıöşü]/i.test(t); Y.dir = ar ? "rtl" : "ltr"; Y.classList.toggle("ar", ar); Y.classList.remove("bek"); };
        try { Promise.resolve(s ? X.on(s, bas(s)) : "").then(k, function () { k(""); }); } catch (e) { k(""); }
      }, 160);
    }
    function git() {
      if (!X) return; var s = C.L[C.i];
      if (kit === o.b) P.remove();   /* başka kitaba geçerken pencere durur: geçmişteki adımını sayfa kendisi geri alır */
      X.git(s || null, bas(s));
    }
    function liste(n, v) {   /* v'nin olduğu yerle açılır */
      k = n; ort.sur = null; ort.an = Date.now(); var L = X.K[k] ? X.K[k].L : [], H = altlar(L), j = Math.max(0, bul(H, v));
      A.bos.textContent = "Bu kitap bölümlere ayrılmamış"; B.bos.textContent = L.length ? "Alt bölümü yok" : "";
      A.koy(L, H.length ? H[j].u : Math.max(0, bul(L, v))); B.koy(H, j); if (C.L !== X.S || !C.L.length) C.koy(X.S, Math.max(0, bul(X.S, v))); yaz();
      [].forEach.call(M.children, function (b, i) { b.setAttribute("aria-pressed", i === k); });
    }
    function boy() {
      var yan = innerHeight <= 520, y;
      VH = yan ? 100 : Math.round(Math.max(116, Math.min(190, innerHeight * .226))); IH = VH - (yan ? 39 : 42); EN = Math.max(110, Math.round(IH * .74) + 16); y = innerHeight - VH - (yan ? 148 : 220);
      V.style.height = VH + "px"; VC.style.width = EN + "px"; [].forEach.call(VL.children, function (b) { b.style.width = EN + "px"; b.querySelector("img").style.height = IH + "px"; });
      [[A, .38, 176], [B, .31, 132], [C, .31, 132]].forEach(function (x) { x[0].k.style.height = (yan ? Math.max(84, y) : Math.round(Math.max(x[0].h + 26, Math.min(x[2], y * x[1])))) + "px"; });
    }
    function koy(x) {
      X = x; M.textContent = ""; M.hidden = x.K.length < 2; A.k.classList.toggle("iki", !M.hidden);
      if (x.K.length > 1) x.K.forEach(function (y, i) { var b = el("button", "", y.ad); b.onclick = function () { if (i !== k) { var s = C.L[C.i]; liste(i, s ? s.a : x.v); } }; M.appendChild(b); });
      liste(x.k || 0, x.v);
    }
    /* ---------- en üstteki kitap sırası: yana ittirilir, ortada duran kitap seçilidir ---------- */
    /* Döngü (01.01.2027, kullanıcı istedi): kitaplar KAT kez art arda dizilir, sıra durunca görünmeden orta kata dönülür; iki yana da bitmez */
    var V = el("div", "bsecV"), VL = el("div", "bsecK"), VC = el("i"), EN = 0, VH = 0, IH = 0, kare = 0, dur = 0, orta = o.b, N = o.B.length, KAT = 5, el1 = false;
    for (var kt = 0; kt < KAT; kt++) o.B.forEach(function (x, i) {
      var b = el("button"), c = el("b"), im = el("img"), n = kt * N + i; im.src = x.im; im.alt = ""; im.decoding = "async"; c.appendChild(im); c.appendChild(el("span", "", x.kisa || x.ad)); b.appendChild(c); b.setAttribute("aria-label", x.ad);
      if (kt !== KAT >> 1) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
      b.onclick = function () { VL.scrollTo({ left: n * EN, behavior: "smooth" }); }; VL.appendChild(b);
    });
    V.appendChild(VL); V.appendChild(VC);
    /* küçülme düğmenin içindekine verilir: düğmenin kendisi kayarsa sıranın duracağı yer de kayar */
    function vBoya() {
      var c = VL.scrollLeft / EN, B = VL.children, a = Math.max(0, Math.floor(c) - 4), b = Math.min(B.length - 1, Math.ceil(c) + 4);
      for (var i = a; i <= b; i++) { var f = i - c, u = Math.min(1, Math.abs(f)); B[i].classList.toggle("on", u < .5); B[i].firstChild.style.transform = "translateX(" + (-.1 * EN * f).toFixed(1) + "px) " + (SADE && SADE.matches ? "" : "perspective(420px) rotateY(" + (34 * Math.max(-1.6, Math.min(1.6, f))).toFixed(1) + "deg) ") + "scale(" + (1 - .12 * u).toFixed(3) + ")"; }
    }
    function vKit() { return ((Math.round(VL.scrollLeft / EN) % N) + N) % N; }
    function vOrtala() { VL.scrollLeft = ((KAT >> 1) * N + kit) * EN; vBoya(); }
    function vYer() { VL.style.paddingInline = Math.max(0, (V.clientWidth - EN) / 2) + "px"; vOrtala(); }
    function vDur() {   /* kitap ortada durunca bölümleri gelir; parmak üstündeyken sıra orta kata alınmaz */
      clearTimeout(dur); dur = setTimeout(function () { var i = vKit(); if (i !== kit) kitapKoy(i); if (!el1 && Math.abs(VL.scrollLeft / EN - Math.round(VL.scrollLeft / EN)) < .02) vOrtala(); }, 130);
    }
    VL.addEventListener("touchstart", function () { el1 = true; }, { passive: true });
    ["touchend", "touchcancel"].forEach(function (x) { VL.addEventListener(x, function () { el1 = false; vDur(); }, { passive: true }); });
    function kitapKoy(i) {
      var s = ++sec, x; kit = orta = i; x = o.ver(i);
      if (x && x.then) { X = null; M.hidden = true; A.k.classList.remove("iki"); [A, B, C].forEach(function (t) { t.koy([], 0); t.bos.textContent = ""; }); yaz(); x.then(function (y) { if (s === sec && P.isConnected) koy(y); }); } else koy(x);
    }
    VL.addEventListener("scroll", function () {
      if (!kare) kare = requestAnimationFrame(function () {
        kare = 0; vBoya(); var i = vKit();
        if (i !== orta) { orta = i; titre(18); } vDur();
      });
    }, { passive: true });
    var KP = el("button", "bsecX", "✕"); KP.setAttribute("aria-label", "Kapat"); KP.onclick = function () { P.remove(); };
    U.appendChild(O); U.appendChild(KP); A.k.appendChild(M); [A, B, C].forEach(function (t) { G.appendChild(t.k); });
    [V, G, Y, U].forEach(function (x) { K.appendChild(x); }); P.appendChild(K);
    O.onclick = git; P.addEventListener("click", function (e) { if (e.target === P) P.remove(); });
    d.body.appendChild(P); boy(); vYer(); kitapKoy(kit);
    var don = function () { if (!P.isConnected) { removeEventListener("resize", don); return; } boy(); vYer(); [A, B, C].forEach(function (t) { if (t.L.length) t.otur(); }); };
    addEventListener("resize", don);
    return P;
  }
  window.HPSec = { dugme: dugme, goster: goster, gizle: gizle, ac: ac, semboller: SEM };
})();
