/* Bölüm ve sayfa seçme penceresi: kenardaki şeffaf düğmeyle açılır (01.01.2027, kullanıcı istedi; ⇅ kaydırma çubuğunun yerini tuttu).
   Ayrı ayrı ittirilen üç sıra: üstte ana bölüm (söz, cüz, sûre), ortada bölüm içi (makam, hizip), altta sayfa. Üsttekini değiştirince alttakiler yenilenir;
   sayfa sırasında yalnız seçili bölümün sayfaları durur. Sayfa ancak "git" düğmesine ya da ortadaki sayfaya dokununca açılır.
   Risale (risale-oku) ile Kur'an (kuran-oku) ortak kullanır.
   HPSec.dugme(ac) → düğmeyi koyar; HPSec.goster() birkaç saniye gösterir, HPSec.gizle() saklar. ac: dokununca çağrılır.
   HPSec.ac({ B: [{ ad, kisa, im }], b, ver }) → pencere. B: en üstteki kitap sırası (harf sırasıyla), b: açılışta seçili olan (okunan kitap);
     on(sayfa, bölüm) → altta görünen ilk cümle (yazı ya da Promise; isteğe bağlı);
     ver(sıra) → o kitabın { K, k, S, v, git, on } listesi ya da bunu getiren Promise. Kitap sırasının listeleri: bolumkitap.js
     K: üstte seçilen listeler (birden çoksa "Cüz / Sûre" gibi düğmeler çıkar), k: açılışta seçili olan (sıra)
     L: [{ a: başladığı yer, ad, alt: [{ a, ad }] }] (boş olabilir: yalnız sayfalar); S: sayfalar [{ a, ad }]; hepsi a'ya göre sıralı;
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
    ".bsecP{--bsecA:#0a4230;--bsecB:#734c04;--bsecC:#12382c}:root[data-theme=dark] .bsecP{--bsecA:#f3d68a;--bsecB:#9fe3c0;--bsecC:#dfe9e4}" +
    ".perde.bsecP{align-items:center;justify-content:center;padding:calc(10px + env(safe-area-inset-top)) 14px calc(10px + env(safe-area-inset-bottom));box-sizing:border-box}.perde.bsecP .kutu{border-radius:22px;border:1.5px solid #d9ad3f;display:flex;flex-direction:column;overflow:hidden;padding:10px 14px 12px;max-height:100%;max-width:460px;box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".bsecU{display:flex;gap:10px;align-items:stretch;margin-top:10px;flex:none}.bsecU .bsecX{flex:none;width:58px;border:2px solid #d9ad3f;border-radius:16px;background:transparent;color:inherit;font-size:1.3rem;cursor:pointer}" +
    ".bsecM{position:absolute;left:8px;top:0;bottom:0;width:66px;display:flex;flex-direction:column;justify-content:center;gap:8px;z-index:2}.bsecT.iki>i{left:82px}.bsecT.iki .bsecL,.bsecT.iki>u{left:76px}.bsecM[hidden]{display:none}.bsecM button{min-height:40px;padding:0 4px;border-radius:12px;border:1.5px solid var(--line,#e8dcc2);background:transparent;color:inherit;font:800 1rem/1 inherit;font-family:inherit;cursor:pointer}.bsecM button[aria-pressed=true]{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}:root[data-theme=dark] .bsecM button[aria-pressed=true]{background:rgba(217,173,63,.16);color:#f3d68a}" +
    ".bsecV{position:relative;flex:none;margin:0 0 10px;border-radius:16px;overflow:hidden}.bsecV,.bsecT{background:rgba(36,94,74,.1)}:root[data-theme=dark] .bsecV,:root[data-theme=dark] .bsecT{background:rgba(255,255,255,.05)}.bsecV>i{position:absolute;left:50%;top:5px;bottom:5px;transform:translateX(-50%);box-sizing:border-box;border:3px solid #d9ad3f;border-radius:16px;background:rgba(217,173,63,.14);pointer-events:none}" +
    ".bsecK{position:absolute;inset:0;z-index:1;display:flex;overflow-x:auto;overscroll-behavior:contain;scroll-snap-type:x mandatory;scrollbar-width:none}.bsecK::-webkit-scrollbar{display:none}" +
    ".bsecK button{flex:none;height:100%;box-sizing:border-box;padding:11px 3px 10px;border:0;background:transparent;color:inherit;scroll-snap-align:center;font-family:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}.bsecK b{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between}.bsecK img{object-fit:contain;display:block;max-width:100%}.bsecK span{font-size:16px;font-weight:800;line-height:20px;text-align:center;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "body:has(.bsecP)>.ipucu{display:none}" +
    ".bsecG{display:flex;flex-direction:column;gap:10px;min-height:0}" +
    ".bsecT{position:relative;flex:none;border-radius:16px;overflow:hidden;transition:height .2s,opacity .2s}.bsecT>u{position:absolute;inset:0;display:none;place-items:center;text-align:center;text-decoration:none;font-size:16px;font-weight:600;opacity:.85;padding:0 12px}.bsecT.bosS>u{display:grid}.bsecT.bosS>i{border-style:dashed;opacity:.35;background:none;box-shadow:none}" +
    ".bsecT>i{position:absolute;left:6px;right:6px;top:50%;transform:translateY(-50%);box-sizing:border-box;border:2px solid #d9ad3f;border-radius:14px;background:rgba(217,173,63,.14);pointer-events:none}" +
    ".bsecT.a>i{border-width:3px;box-shadow:0 0 0 3px rgba(217,173,63,.2)}" +
    ".bsecL{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-mask-image:linear-gradient(rgba(0,0,0,.45),#000 22%,#000 78%,rgba(0,0,0,.45));mask-image:linear-gradient(rgba(0,0,0,.45),#000 22%,#000 78%,rgba(0,0,0,.45))}.bsecL::-webkit-scrollbar{display:none}" +
    ".bsecL button{display:block;width:100%;box-sizing:border-box;margin:0;padding:0 14px;border:0;background:transparent;scroll-snap-align:center;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit;cursor:pointer;transform:scale(.6);opacity:.76;will-change:transform,opacity;-webkit-tap-highlight-color:transparent}" +
    ".bsecT.a .bsecL button{font-size:33px;font-weight:900;color:var(--bsecA)}.bsecT.b .bsecL button{font-size:22px;font-weight:700;color:var(--bsecB)}.bsecT.c .bsecL button{font-size:21px;font-weight:700;color:var(--bsecC);font-variant-numeric:tabular-nums}" +
    ".bsecT .bsecL button.uz{font-size:17px;white-space:normal;line-height:1.15}.bsecT.a .bsecL button.uz{font-size:21px}" +
    ".bsecY{flex:none;box-sizing:border-box;height:54px;margin:10px 0 0;padding:0 4px;overflow:hidden;font-size:16.5px;line-height:27px;font-weight:500;text-align:center;transition:opacity .15s}.bsecY.bek{opacity:.35}.bsecY.ar{font-family:KuranYazi,NurYazi,serif;font-size:20px;line-height:27px}" +
    ".bsecO{flex:1;min-width:0;min-height:54px;border:2px solid #d9ad3f;border-radius:16px;background:#245e4a;color:#fff;font:800 1.12rem/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;cursor:pointer}" +
    "@media (max-height:520px){.bsecG{flex-direction:row}.bsecT{flex:1}.bsecO{min-height:42px}.bsecY{height:22px;line-height:22px;margin-top:5px;white-space:nowrap;text-overflow:ellipsis}.bsecY.ar{font-size:17px;line-height:22px}.bsecU{margin-top:6px}.bsecV{margin-bottom:6px}.bsecK span{font-size:14px;line-height:17px}.bsecT.a.iki .bsecL button{font-size:22px}.perde.bsecP .kutu{max-width:640px}}";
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
  function Sira(sinif, h, sec, dokun) {
    var t = this; t.k = el("div", "bsecT " + sinif); t.kut = el("div", "bsecL"); t.h = h; t.L = []; t.i = 0; t.kare = 0;
    var c = el("i"); c.style.height = h + "px"; t.bos = el("u"); t.k.appendChild(t.bos); t.k.appendChild(t.kut); t.k.appendChild(c);
    t.kut.addEventListener("scroll", function () { if (!t.kare) t.kare = requestAnimationFrame(function () { t.kare = 0; if (!t.L.length) return; t.boya(); var i = t.orta(); if (i !== t.i) { t.i = i; sec(t); } }); }, { passive: true });
    t.kut.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i; if (i === t.orta()) { if (dokun) dokun(); } else t.kut.scrollTo({ top: i * t.h, behavior: "smooth" }); });
  }
  Sira.prototype.orta = function () { return Math.max(0, Math.min(this.L.length - 1, Math.round(this.kut.scrollTop / this.h))); };
  Sira.prototype.boya = function () {
    var t = this, c = t.kut.scrollTop / t.h, B = t.kut.children, a = Math.max(0, Math.floor(c) - 4), b = Math.min(B.length - 1, Math.ceil(c) + 4);
    for (var i = a; i <= b; i++) { var u = Math.min(3, Math.abs(i - c)); B[i].style.transform = "scale(" + (1 / (1 + .5 * u)).toFixed(3) + ")"; B[i].style.opacity = Math.max(.7, 1 - .12 * u).toFixed(2); }
  };
  Sira.prototype.koy = function (L, i) {
    var t = this, f = d.createDocumentFragment(); t.L = L; t.i = i; t.k.classList.toggle("bosS", !L.length); if (!L.length) { t.kut.textContent = ""; return; }
    L.forEach(function (x, n) { var b = el("button", x.ad.length > (t.h > 50 ? (x.ad === x.ad.toLocaleUpperCase("tr") ? 13 : 16) : 26) ? "uz" : "", x.ad); b.dataset.i = n; b.style.height = t.h + "px"; f.appendChild(b); });
    t.kut.textContent = ""; t.kut.appendChild(f); t.otur();
  };
  Sira.prototype.otur = function () { var p = Math.max(0, (this.k.clientHeight - this.h) / 2); this.kut.style.scrollPadding = "0"; if (this.kut.firstChild) { this.kut.firstChild.style.marginTop = p + "px"; this.kut.lastChild.style.marginBottom = p + "px"; } this.kut.scrollTop = this.i * this.h; this.boya(); };

  function bul(L, v) { var j = -1; L.forEach(function (x, i) { if (x.a <= v && (j < 0 || x.a >= L[j].a)) j = i; }); return j; }
  /* [bas, son) arasına düşen sayfalar; bölüm sayfanın ortasında başlıyorsa o sayfa iki bölümde de görünür */
  function sayfalar(S, bas, son) { return S.filter(function (x, i) { var n = S[i + 1]; return x.a < son && (!n || n.a > bas); }); }

  function ac(o) {
    var P = el("div", "perde bsecP"), K = el("div", "kutu"), U = el("div", "bsecU"), G = el("div", "bsecG"), O = el("button", "bsecO"), M = el("div", "bsecM"), k = 0, X = null, kit = o.b, sec = 0;
    K.setAttribute("role", "dialog"); K.setAttribute("aria-label", "Kitap, bölüm ve sayfa seç");
    var A = new Sira("a", 54, function () { titre(18); altKoy(0); }), B = new Sira("b", 42, function () { titre(9); sayfaKoy(0); }), C = new Sira("c", 42, function () { titre(6); yaz(); }, git);
    function ana() { return A.L[A.i]; }
    function altlar(x, son) {   /* ilk alt bölümden önceki sayfalar "Başı" diye ayrı durur */
      var L = (x && x.alt || []).filter(function (y) { return y.a < son; }); if (!L.length) return [];
      return L[0].a > x.a + .02 ? [{ a: x.a, ad: "Başı", ust: x }].concat(L) : L;
    }
    function bit(L, i, son) { return L[i].b || (i + 1 < L.length ? L[i + 1].a : son); }
    function anaBit() { return A.L.length ? bit(A.L, A.i, Infinity) : Infinity; }
    function altKoy(i) { B.koy(altlar(ana(), anaBit()), i); sayfaKoy(0); }
    function sayfaKoy(i) {
      var b = B.L[B.i], x = b || ana(); C.koy(x ? sayfalar(X.S, x.a, b ? bit(B.L, B.i, anaBit()) : anaBit()) : X.S, i); yaz();
    }
    function yaz() { var s = C.L[C.i]; O.textContent = !X ? "Hazırlanıyor…" : s ? s.ad + " · Git" : "Kitabı aç"; O.disabled = !X; onYaz(); }
    /* seçilen yerin ilk cümlesi: sıralar durunca yazılır, kutunun boyu değişmez (01.01.2027, kullanıcı istedi: yerin ne anlattığı açmadan bilinsin) */
    var Y = el("p", "bsecY"), yz = 0, yn = 0;
    function bas(s) { var b = B.L[B.i], x = b ? b.ust || b : ana(); return s && C.i === 0 && x ? x : null; }   /* o bölümün başladığı sayfa seçiliyse bölüm */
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
      k = n; var L = X.K[k] ? X.K[k].L : []; A.koy(L, Math.max(0, bul(L, v)));
      A.bos.textContent = "Bu kitap bölümlere ayrılmamış"; B.bos.textContent = A.L.length ? "Bunun alt bölümü yok" : ""; B.koy(altlar(ana(), anaBit()), 0); var j = Math.max(0, bul(B.L, v)); if (B.L.length) { B.i = j; B.otur(); }
      sayfaKoy(0); C.i = Math.max(0, bul(C.L, v)); if (C.L.length) C.otur(); yaz();
      [].forEach.call(M.children, function (b, i) { b.setAttribute("aria-pressed", i === k); });
    }
    function boy() {
      var yan = innerHeight <= 520, y;
      VH = yan ? 100 : Math.round(Math.max(116, Math.min(190, innerHeight * .226))); IH = VH - (yan ? 39 : 42); EN = Math.max(110, Math.round(IH * .74) + 16); y = innerHeight - VH - (yan ? 142 : 206);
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
      for (var i = a; i <= b; i++) { var f = i - c, u = Math.min(1, Math.abs(f)); B[i].firstChild.style.transform = "translateX(" + (-.1 * EN * f).toFixed(1) + "px) scale(" + (1 - .14 * u).toFixed(3) + ")"; }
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
