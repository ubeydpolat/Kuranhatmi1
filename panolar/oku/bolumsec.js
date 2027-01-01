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
  var KOK = new URL("../", document.currentScript.src).href, d = document, st = d.createElement("style");
  st.textContent =
    "#bsecD{position:fixed;right:calc(6px + env(safe-area-inset-right));top:40%;z-index:16;width:48px;height:48px;padding:0;border-radius:50%;border:1.5px solid rgba(15,61,46,.45);background:rgba(252,246,232,.62);color:rgba(15,61,46,.9);display:grid;place-items:center;opacity:0;visibility:hidden;transition:opacity .25s,visibility 0s .25s;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    "#bsecD.ac{opacity:1;visibility:visible;transition:opacity .25s}#bsecD svg{width:28px;height:28px;display:block}" +
    ":root[data-theme=dark] #bsecD{background:rgba(255,255,255,.12);border-color:rgba(255,255,255,.4);color:rgba(255,255,255,.9)}" +
    "@media (max-height:430px){#bsecD{top:30%}}" +
    /* 02.01.2027, kullanıcı üç örnekten "D"yi seçti: yeşil zemin, rafta ciltler, fildişi silindirler; seçili satır altın çerçeveli camın altında */
    "@font-face{font-family:BsecYazi;src:url(\"" + KOK + "risale-oku/yazi/literata.woff2\") format(\"woff2\");font-weight:400 800;font-display:swap}" +
    ".bsecP{--bsecY:#1b5a43;--bsecYk:#0c3526;--bsecYa:#3b8a6b;--bsecSb:#8a1512;--bsecSa:#0f3d2b;--bsecSc:#4f472f;--bsecA:#ffe9bb;--bsecAl:#e2b755}" +
    ":root[data-theme=dark] .bsecP{--bsecSb:#ffd98a;--bsecSa:#fff6e0;--bsecSc:#c9cfcc;--bsecA:#f3e3bd;--bsecAl:#bd9642}" +
    ".perde.bsecP{align-items:center;justify-content:center;padding:0;box-sizing:border-box}" +
    ".perde.bsecP .kutu{position:relative;width:100%;max-width:480px;height:100%;max-height:1000px;margin:0;border:0;border-radius:0;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;padding:0 14px calc(12px + env(safe-area-inset-bottom));color:var(--bsecA);font-family:BsecYazi,Georgia,serif;background:radial-gradient(90% 35% at 50% 16%,var(--bsecYa),transparent),linear-gradient(var(--bsecY),var(--bsecYk))}" +
    "@media (min-width:500px) and (min-height:521px){.perde.bsecP .kutu{border-radius:22px;border:1.5px solid var(--bsecAl)}}" +
    "body:has(.bsecP)>.ipucu{display:none}" +
    ".bsecV{position:relative;flex:none;margin:0 -14px 8px;overflow:hidden}.bsecV:before{content:'';position:absolute;left:0;right:0;bottom:33px;height:7px;background:linear-gradient(#f3d58c,#a87a24);box-shadow:0 5px 9px rgba(0,0,0,.4)}" +
    ".bsecV>i{position:absolute;left:12px;right:12px;bottom:0;height:30px;font:700 20px/30px BsecYazi,Georgia,serif;color:var(--bsecA);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}" +
    ".bsecK{position:absolute;inset:0;z-index:1;display:flex;overflow-x:auto;overscroll-behavior:contain;scroll-snap-type:x mandatory;scrollbar-width:none}.bsecK::-webkit-scrollbar{display:none}" +
    ".bsecK button{flex:none;height:100%;box-sizing:border-box;padding:0 2px 40px;border:0;background:transparent;scroll-snap-align:center;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".bsecK b{height:100%;display:flex;align-items:flex-end;justify-content:center;transform-origin:50% 100%}" +
    ".bsecK img{object-fit:contain;object-position:50% 100%;display:block;max-width:100%;filter:drop-shadow(0 5px 5px rgba(0,0,0,.4))}" +
    ".bsecG{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0;justify-content:space-between}" +
    ".bsecT{position:relative;flex:none}" +
    ".bsecT:before{content:'';position:absolute;inset:0 12px;border-radius:40px;background:var(--bsecH);box-shadow:0 7px 14px rgba(0,0,0,.4);pointer-events:none}" +
    ".bsecT.a{--bsecM:12px}.bsecT.b{--bsecM:10px}.bsecT.c{--bsecM:8px}" +
    ".bsecT>i{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);box-sizing:content-box;margin:0 -2px;padding:calc(var(--bsecM)/2) 0;border:3px solid var(--bsecAl);border-radius:40px;background:var(--bsecG);box-shadow:0 5px 11px rgba(0,0,0,.36),inset 0 2px 3px rgba(255,255,255,.55);pointer-events:none}" +
    ".bsecT>u{position:absolute;inset:0;display:none;place-items:center;text-align:center;text-decoration:none;font-size:16px;font-weight:600;opacity:.85;padding:0 30px;color:var(--bsecSc)}.bsecT.bosS>u{display:grid}.bsecT.bosS>i{display:none}" +
    ".bsecM{position:absolute;left:24px;top:0;bottom:0;width:66px;display:flex;flex-direction:column;justify-content:center;gap:8px;z-index:2}.bsecT.iki>i{left:100px}.bsecT.iki .bsecL,.bsecT.iki>u{left:100px}.bsecM[hidden]{display:none}" +
    ".bsecM button{min-height:40px;padding:0 4px;border-radius:20px;border:1.5px solid var(--bsecAl);background:transparent;color:var(--bsecSc);font:700 1rem/1 BsecYazi,Georgia,serif;cursor:pointer}.bsecM button[aria-pressed=true]{background:#1d5542;color:#fff3d6}" +
    ".bsecL{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none}.bsecL::-webkit-scrollbar{display:none}" +
    ".bsecL div{position:relative}.bsecL s{display:block;scroll-snap-align:center}" +
    ".bsecL button{position:absolute;left:0;top:0;contain:strict;backface-visibility:hidden;width:100%;box-sizing:border-box;margin:0;padding:0 30px;border:0;background:transparent;color:var(--bsecSc);text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}" +
    ".bsecT.a .bsecL button{font-size:34px;font-weight:800}.bsecT.b .bsecL button{font-size:21px;font-weight:700}.bsecT.c .bsecL button{font-size:25px;font-weight:700;font-variant-numeric:tabular-nums}" +
    ".bsecT .bsecL button.uz{white-space:normal;line-height:1.2}.bsecT.a .bsecL button.uz{font-size:20px}.bsecT.b .bsecL button.uz{font-size:18.5px}.bsecT.c .bsecL button.uz{font-size:17px}" +
    ".bsecT .bsecL button.on{color:var(--bsecSa)}" +
    ".bsecT .bsecL button.ar{direction:rtl;white-space:nowrap;font:400 22px/1.5 KuranYazi,NurYazi,serif}" +
    ".bsecY{position:absolute;left:24px;right:24px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;pointer-events:none;color:var(--bsecSa);transition:opacity .15s}.bsecY.bek,.bsecT.kay .bsecY{opacity:0;transition:none}" +
    ".bsecY>p{margin:0;max-height:100%;overflow:hidden;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:var(--bsecN,4);font-size:17px;line-height:23px;font-weight:500;text-align:center}.bsecY b{unicode-bidi:isolate;direction:ltr;font-size:20px;font-weight:800;color:var(--bsecSb)}.bsecT.b.acik:not(.kay) .bsecL button.on{color:transparent}" +
    ".bsecY.ar>p{font-size:21px;line-height:31px;-webkit-line-clamp:var(--bsecNa,3)}.bsecY .ay{font-family:KuranYazi,NurYazi,serif;font-size:21px}" +
    ".bsecU{display:flex;gap:12px;align-items:stretch;margin-top:11px;flex:none}" +
    ".bsecO{flex:1;min-width:0;min-height:56px;display:flex;align-items:center;justify-content:center;gap:12px;padding:0 14px;border:2px solid #f3d48a;border-radius:30px;background:linear-gradient(#f3d184,#dca544 55%,#c98f31);box-shadow:0 3px 9px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.5);color:#0f3326;font:700 1.2rem/1.15 BsecYazi,Georgia,serif;cursor:pointer}" +
    ".bsecU .bsecX{flex:none;width:56px;height:56px;padding:0;display:grid;place-items:center;border:0;border-radius:50%;background:var(--bsecX);box-shadow:0 3px 9px rgba(0,0,0,.35);color:var(--bsecSa);cursor:pointer}.bsecX svg{width:26px;height:26px}" +
    "@media (max-height:700px){.bsecG{gap:9px}.bsecO{min-height:48px}.bsecU{margin-top:8px}.bsecU .bsecX{width:48px;height:48px}.bsecT.a .bsecL button{font-size:28px}.bsecT.a{--bsecM:6px}.bsecT.b,.bsecT.c{--bsecM:4px}}" +
    "@media (max-height:520px){.perde.bsecP .kutu{max-width:760px;padding-bottom:8px}.bsecG{flex-direction:row;gap:14px}.bsecT{flex:1}.bsecV{margin-bottom:6px}.bsecV:before{bottom:21px;height:4px}.bsecV>i{height:20px;line-height:20px;font-size:15px}.bsecK button{padding-bottom:25px}.bsecO{min-height:42px}.bsecU .bsecX{width:42px;height:42px}.bsecY{left:20px;right:20px}.bsecY>p{font-size:14px;line-height:18px}.bsecY b{font-size:15.5px}.bsecY.ar>p{line-height:25px}.bsecU{margin-top:6px}.bsecT.a .bsecL button{font-size:24px}.bsecT.a.iki .bsecL button{font-size:20px}.bsecT .bsecL button.uz,.bsecT.b .bsecL button.uz{font-size:14px}}";
  d.head.appendChild(st);

  /* ---------- renkler ve çizimler ---------- */
  /* Krem, kullanıcının seçtiği tonun satır şeridinden; gece zemin de o tonun sayfasından türetilir */
  function karis(a, b, o) { return a.map(function (x, i) { return Math.round(x + (b[i] - x) * o); }); }
  function rgb(x) { return "rgb(" + x.join(",") + ")"; }
  function boya1(P) {
    var c = getComputedStyle(d.documentElement), t = d.createElement("canvas"), g, oku = function (L) { g.clearRect(0, 0, 1, 1); L.forEach(function (x) { if (x) { g.fillStyle = x; g.fillRect(0, 0, 1, 1); } }); return [].slice.call(g.getImageData(0, 0, 1, 1).data, 0, 3); };
    t.width = t.height = 1; g = t.getContext("2d", { willReadFrequently: true });
    var gece = d.documentElement.getAttribute("data-theme") === "dark", sf = c.getPropertyValue("--sayfa").trim(), S = oku(["#FFF7EE", sf, c.getPropertyValue("--serit").trim() || "#FCE8CF"]), Z = gece ? karis(oku(["#1d4538", sf]), [0, 0, 0], .2) : [27, 90, 67];
    var B = [0, 0, 0], W = [255, 255, 255], F = gece ? karis(S, W, .05) : karis(S, [245, 234, 208], .6), k = function (n, v) { P.style.setProperty("--" + n, v); };
    k("bsecY", rgb(Z)); k("bsecYk", rgb(karis(Z, B, .42))); k("bsecYa", rgb(karis(Z, gece ? W : [110, 200, 160], gece ? .12 : .36)));
    /* silindir: ortası aydınlık, kenarları geriye döndüğü için koyu */
    var u = rgb(karis(F, gece ? B : [70, 58, 28], gece ? .62 : .6)), v = rgb(karis(F, gece ? B : [120, 98, 48], gece ? .32 : .3)), o = rgb(karis(F, W, gece ? .1 : .75));
    k("bsecH", "linear-gradient(" + u + "," + v + " 16%," + rgb(F) + " 36%," + o + " 50%," + rgb(F) + " 64%," + v + " 84%," + u + ")");
    k("bsecG", "linear-gradient(rgba(255,255,255," + (gece ? .16 : .45) + "),rgba(255,255,255,0) 22%,rgba(226,183,85,.14))"); k("bsecX", "linear-gradient(" + o + "," + v + ")");
  }
  var CARPI = '<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round" aria-hidden="true"><path d="M5 5l16 16M21 5L5 21"/></svg>';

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
    var t = this; t.buyuk = sinif === "a"; t.k = el("div", "bsecT " + sinif); t.kut = el("div", "bsecL"); t.h = h; t.L = []; t.i = 0; t.kare = 0;
    var c = t.cam = el("i"); c.style.height = h + "px"; t.bos = el("u"); t.k.appendChild(c); t.k.appendChild(t.bos); t.k.appendChild(t.kut);   /* çerçeve yazının altında: üstünde durunca yazıyı soldurur */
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
  function tekerde(i, c, h, R, ch) {
    var f = i - c, u = Math.abs(f), k = 1 / (1 + .3 * Math.min(3, u));
    if (SADE && SADE.matches) return "translateY(" + i * h + "px) scale(" + (1 / (1 + .5 * Math.min(3, u))).toFixed(3) + ")";
    if (ch) R = ch * .5 / .717 + 26;   /* büyük camlı sıra: komşu satırlar camın hemen üstünde ve altında */
    var q = Math.max(-1.6, Math.min(1.6, (ch ? f * .8 : f * h / R)));
    return "translateY(" + (c * h + R * Math.sin(q)).toFixed(1) + "px) perspective(420px) translateZ(" + (R * (Math.cos(q) - 1)).toFixed(1) + "px) rotateX(" + (-q * 57.3).toFixed(1) + "deg) scale(" + k.toFixed(3) + ")" + (Math.abs(q) >= 1.55 ? " scale(0)" : "");
  }
  Sira.prototype.boya = function () {
    var t = this, c = t.kut.scrollTop / t.h, a = Math.max(0, Math.floor(c) - 4), b = Math.min(t.L.length - 1, Math.ceil(c) + 4);
    if (a < t.z0 + 120 && t.z0 > 0 || b > t.z1 - 120 && t.z1 < t.L.length) t.ser(Math.round(c));
    for (var i = a; i <= b; i++) {
      var e = t.H[i % HAVUZ], ad, sn;
      if (e.sira !== i) { ad = t.L[i].ad; e.sira = i; e.dataset.i = i; e.textContent = ad.replace(/-(?=\S)/g, "-\u2060"); e.sn = ad.length > (t.buyuk ? (ad === ad.toLocaleUpperCase("tr") ? 13 : 16) : 26) ? "uz" : ""; if (/[\u0600-\u06FF]/.test(ad)) e.sn += " ar"; if (e.style.display) e.style.display = ""; }
      if (e.sira === i && i === t.i) t.k.classList.toggle("kay", Math.abs(i - c) * t.h > 3);
      sn = e.sn + (Math.abs(i - c) < .5 ? " on" : ""); if (e.className !== sn) e.className = sn;   /* kutunun içindeki yazı koyu */
      var q = Math.abs(i - c) * t.h / t.R; e.style.opacity = q < .95 ? 1 : Math.max(0, (1.2 - q) * 4).toFixed(2);   /* silindirin kenarında kaybolur */
      e.style.transform = "translateY(" + t.p + "px) " + tekerde(i, c, t.h, t.R, t.ch);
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
  Sira.prototype.boyla = function (h) { var t = this; if (h === t.ch) return; t.ch = h; t.cam.style.height = h + "px"; if (t.L.length) t.boya(); };   /* camın boyu ekrana göre; parmağın bir satır için gittiği yol (h) değişmez */
  Sira.prototype.otur = function () {
    var t = this; if (!t.L.length) return; t.p = Math.max(0, (t.k.clientHeight - t.h) / 2); t.iz.style.padding = t.p + "px 0"; t.R = Math.max(t.k.clientHeight * .53, t.h * .85); t.ser(t.i);
    t.H.forEach(function (e) { e.sira = -1; }); t.kut.scrollTop = t.i * t.h; t.boya();
  };

  function bul(L, v) { var j = -1; L.forEach(function (x, i) { if (x.a <= v && (j < 0 || x.a >= L[j].a)) j = i; }); return j; }
  function ac(o) {
    var P = el("div", "perde bsecP"), K = el("div", "kutu"), U = el("div", "bsecU"), G = el("div", "bsecG"), O = el("button", "bsecO"), M = el("div", "bsecM"), k = 0, X = null, kit = o.b, sec = 0;
    K.setAttribute("role", "dialog"); K.setAttribute("aria-label", "Kitap, bölüm ve sayfa seç");
    var ort = { sur: null, an: 0 }, OY = el("span"); O.appendChild(OY); boya1(P);
    var A = new Sira("a", 54, function () { titre(18); B.tasi(ilkAlt(A.i)); sayfaya(ana()); yaz(); }, null, ort);
    var B = new Sira("b", 54, function () { var x = B.L[B.i]; titre(A.tasi(x.u) ? 18 : 9); sayfaya(x); yaz(); }, null, ort);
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
    function yaz() { var s = C.L[C.i], b = B.L[B.i]; OY.textContent = !X ? "Hazırlanıyor…" : s ? (b && b.tam || s.ad) + " · Git" : "Kitabı aç"; O.disabled = !X; onYaz(); }
    /* seçilen yerin ilk cümleleri: sıralar durunca alt bölüm camının içinde, kalın yazılan adın devamında; alt bölüm varsa sayfanın değil onun başı (02.01.2027, kullanıcı istedi: ayrı kutuda olunca göz bir oraya bir buraya gidiyordu) */
    var Y = el("div", "bsecY"), YP = el("p"), yz = 0, yn = 0;
    function bas(s) { var b = B.L[B.i], x = b ? b.ust || b.asil : ana(); return s && x && bul(C.L, x.a) === C.i ? x : null; }   /* o bölümün başladığı sayfa seçiliyse bölüm */
    function onYaz() {
      var n = ++yn; clearTimeout(yz); Y.classList.add("bek"); B.k.classList.remove("acik"); if (!X || !X.on) { YP.textContent = ""; return; }
      yz = setTimeout(function () {
        var s = C.L[C.i], x = B.L[B.i], k = function (t) {
          if (n !== yn) return; t = t || ""; var duz = function (y) { return y.toLocaleLowerCase("tr").replace(/[^a-zçğıöşüâîû\u0620-\u064A]/g, ""); }, A1 = /[\u0600-\u06FF]/, LT = /[a-zçğıöşü]/i, ar = A1.test(t) && !LT.test(t);
          var ad = x ? x.tam ? x.ad : x.ad.replace(/^.* · (?=[^·]+$)/, function (m) { return x.ad.length > 34 ? "" : m; }) : "", ic = x && x.ust && x.ust.bas, son = duz(ad);
          if (ic || son.length > 12 && duz(t).indexOf(son) === 0) ad = "";   /* adı zaten yazının ilk sözleriyse iki kere yazılmaz */
          YP.textContent = ""; if (ad) { YP.appendChild(el("b", "", ad)); if (t) YP.appendChild(d.createTextNode(ar ? " " : /[.:?!…]$/.test(ad) ? " " : ": ")); }
          if (t) YP.appendChild(ar && ad ? el("span", "ay", t) : d.createTextNode(t));
          YP.dir = ar ? "rtl" : "ltr"; Y.classList.toggle("ar", ar); Y.classList.remove("bek"); B.k.classList.toggle("acik", !!(ad || t)); B.bos.textContent = t || !X || !X.K.length ? "" : B.bos.textContent;
        };
        try { Promise.resolve(s ? X.on(x ? C.L[Math.max(0, bul(C.L, (x.ust || x.asil || x).a))] : s, x ? x.ust || x.asil || x : bas(s)) : "").then(k, function () { k(""); }); } catch (e) { k(""); }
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
      VH = yan ? 104 : Math.round(Math.max(138, Math.min(270, innerHeight * .275))); IH = VH - (yan ? 32 : Math.round(VH * .1) + 40); EN = yan ? 92 : Math.max(104, Math.min(150, Math.round(Math.min(480, innerWidth) * .335)));
      y = Math.min(1000, innerHeight) - VH - (yan ? 67 : innerHeight <= 700 ? 94 : 119);   /* üç sıraya kalan boy */
      V.style.height = VH + "px"; [].forEach.call(VL.children, function (b) { b.style.width = EN + "px"; var m = b.querySelector("img"); m.style.height = IH + "px"; if (/kapak\//.test(m.src)) m.style.marginBottom = -Math.round(IH * .055) + "px"; });   /* Risale kapaklarının altında boş pay var: rafa otursun */
      var bh = yan ? Math.max(54, Math.min(108, y - 60)) : Math.round(Math.max(72, Math.min(132, y * .47 - 78))); B.boyla(bh);
      P.style.setProperty("--bsecN", Math.floor((bh + 6) / (yan ? 18 : 23))); P.style.setProperty("--bsecNa", Math.floor((bh + 6) / (yan ? 25 : 31)));
      [[A, .3, 30, 176], [B, .47, 50, 250], [C, .23, 28, 132]].forEach(function (x) { x[0].k.style.height = (yan ? Math.max(84, y) : Math.round(Math.max(x[0].h + x[2], Math.min(x[3], y * x[1])))) + "px"; });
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
      var b = el("button"), c = el("b"), im = el("img"), n = kt * N + i; im.src = x.im; im.alt = ""; im.decoding = "async"; c.appendChild(im); b.appendChild(c); b.setAttribute("aria-label", x.ad);
      if (kt !== KAT >> 1) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
      b.onclick = function () { VL.scrollTo({ left: n * EN, behavior: "smooth" }); }; VL.appendChild(b);
    });
    V.appendChild(VL); V.appendChild(VC); function etiket(i) { VC.textContent = o.B[i].ad; } etiket(kit);
    /* küçülme düğmenin içindekine verilir: düğmenin kendisi kayarsa sıranın duracağı yer de kayar */
    function vBoya() {
      var c = VL.scrollLeft / EN, B = VL.children, a = Math.max(0, Math.floor(c) - 4), b = Math.min(B.length - 1, Math.ceil(c) + 4);
      for (var i = a; i <= b; i++) { var f = i - c, u = Math.min(1, Math.abs(f)); B[i].firstChild.style.transform = "translateY(" + (-5 * u).toFixed(1) + "px) " + (SADE && SADE.matches ? "" : "perspective(420px) rotateY(" + (26 * Math.max(-1.6, Math.min(1.6, f))).toFixed(1) + "deg) ") + "scale(" + (1 - .2 * u).toFixed(3) + ")"; }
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
      var s = ++sec, x; kit = orta = i; etiket(i); x = o.ver(i);
      if (x && x.then) { X = null; M.hidden = true; A.k.classList.remove("iki"); [A, B, C].forEach(function (t) { t.koy([], 0); t.bos.textContent = ""; }); yaz(); x.then(function (y) { if (s === sec && P.isConnected) koy(y); }); } else koy(x);
    }
    VL.addEventListener("scroll", function () {
      if (!kare) kare = requestAnimationFrame(function () {
        kare = 0; vBoya(); var i = vKit();
        if (i !== orta) { orta = i; etiket(i); titre(18); } vDur();
      });
    }, { passive: true });
    var KP = el("button", "bsecX"); KP.innerHTML = CARPI; KP.setAttribute("aria-label", "Kapat"); KP.onclick = function () { P.remove(); };
    U.appendChild(O); U.appendChild(KP); A.k.appendChild(M); [A, B, C].forEach(function (t) { G.appendChild(t.k); });
    Y.appendChild(YP); B.k.appendChild(Y); [V, G, U].forEach(function (x) { K.appendChild(x); }); P.appendChild(K);
    O.onclick = git; P.addEventListener("click", function (e) { if (e.target === P) P.remove(); });
    d.body.appendChild(P); boy(); vYer(); kitapKoy(kit);
    var don = function () { if (!P.isConnected) { removeEventListener("resize", don); return; } boy(); vYer(); [A, B, C].forEach(function (t) { if (t.L.length) t.otur(); }); };
    addEventListener("resize", don);
    return P;
  }
  window.HPSec = { dugme: dugme, goster: goster, gizle: gizle, ac: ac, semboller: SEM };
})();
