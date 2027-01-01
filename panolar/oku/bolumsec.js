/* Bölüm ve sayfa seçme penceresi: kenardaki şeffaf düğmeyle açılır (01.01.2027, kullanıcı istedi; ⇅ kaydırma çubuğunun yerini tuttu).
   Ayrı ayrı ittirilen üç sıra: üstte ana bölüm (söz, cüz, sûre), ortada bölüm içi (makam, hizip), altta sayfa. Üsttekini değiştirince alttakiler yenilenir;
   sayfa sırasında yalnız seçili bölümün sayfaları durur. Sayfa ancak "git" düğmesine ya da ortadaki sayfaya dokununca açılır.
   Risale (risale-oku) ile Kur'an (kuran-oku) ortak kullanır.
   HPSec.dugme(ac) → düğmeyi koyar; HPSec.goster() birkaç saniye gösterir, HPSec.gizle() saklar. ac: dokununca çağrılır.
   HPSec.ac({ K: [{ ad, L }], k, S, v, git }) → pencere
     K: üstte seçilen listeler (birden çoksa "Cüz / Sûre" gibi düğmeler çıkar), k: açılışta seçili olan (sıra)
     L: [{ a: başladığı yer, ad, alt: [{ a, ad }] }] (boş olabilir: yalnız sayfalar); S: sayfalar [{ a, ad }]; hepsi a'ya göre sıralı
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
    ".bsecP{--bsecA:#0f5a40;--bsecB:#96660a;--bsecC:#31524a}:root[data-theme=dark] .bsecP{--bsecA:#f3d68a;--bsecB:#9fe3c0;--bsecC:#dfe9e4}" +
    ".perde.bsecP .kutu{display:flex;flex-direction:column;overflow:hidden;padding:12px 14px calc(14px + env(safe-area-inset-bottom));max-height:calc(100dvh - 60px - env(safe-area-inset-top));box-sizing:border-box;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".bsecU{display:flex;align-items:center;gap:8px;margin-bottom:6px;min-height:44px}.bsecU b{flex:1;font-size:1.1rem}.bsecU .bsecX{width:44px;height:44px;border:0;border-radius:50%;background:transparent;color:inherit;font-size:1.3rem;cursor:pointer}" +
    ".bsecU .bsecM{flex:1;display:flex;gap:6px}.bsecU .bsecM button{flex:1;min-height:42px;border-radius:12px;border:1.5px solid var(--line,#e8dcc2);background:transparent;color:inherit;font:800 1rem/1 inherit;font-family:inherit;cursor:pointer}.bsecU .bsecM button[aria-pressed=true]{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}:root[data-theme=dark] .bsecU .bsecM button[aria-pressed=true]{background:rgba(217,173,63,.16);color:#f3d68a}" +
    ".bsecG{display:flex;flex-direction:column;gap:10px;min-height:0}" +
    ".bsecT{position:relative;flex:none;border-radius:16px;background:rgba(36,94,74,.05);overflow:hidden;transition:height .2s,opacity .2s}:root[data-theme=dark] .bsecT{background:rgba(255,255,255,.05)}.bsecT[hidden]{display:none}" +
    ".bsecT>i{position:absolute;left:6px;right:6px;top:50%;transform:translateY(-50%);box-sizing:border-box;border:2px solid #d9ad3f;border-radius:14px;background:rgba(217,173,63,.14);pointer-events:none}" +
    ".bsecT.a>i{border-width:3px;box-shadow:0 0 0 3px rgba(217,173,63,.2)}" +
    ".bsecL{position:absolute;inset:0;overflow-y:auto;overscroll-behavior:contain;scroll-snap-type:y mandatory;scrollbar-width:none;-webkit-mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent);mask-image:linear-gradient(transparent,#000 30%,#000 70%,transparent)}.bsecL::-webkit-scrollbar{display:none}" +
    ".bsecL button{display:block;width:100%;box-sizing:border-box;margin:0;padding:0 14px;border:0;background:transparent;scroll-snap-align:center;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-family:inherit;cursor:pointer;transform:scale(.6);opacity:.35;will-change:transform,opacity;-webkit-tap-highlight-color:transparent}" +
    ".bsecT.a button{font-size:33px;font-weight:900;color:var(--bsecA)}.bsecT.b button{font-size:22px;font-weight:700;color:var(--bsecB)}.bsecT.c button{font-size:21px;font-weight:700;color:var(--bsecC);font-variant-numeric:tabular-nums}" +
    ".bsecT button.uz{font-size:17px;white-space:normal;line-height:1.15}.bsecT.a button.uz{font-size:21px}" +
    ".bsecO{flex:none;margin-top:12px;min-height:54px;border:2px solid #d9ad3f;border-radius:16px;background:#245e4a;color:#fff;font:800 1.12rem/1.2 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;cursor:pointer}" +
    "@media (max-height:520px){.bsecG{flex-direction:row}.bsecT{flex:1}.bsecO{margin-top:8px;min-height:46px}.bsecU{margin-bottom:2px}}";
  d.head.appendChild(st);

  /* ---------- kenardaki düğme ---------- */
  var SEM = {   /* düğmenin sembolü */
    kitap: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6.5c3-1.3 5.4-1.1 7.5.6v14.4c-2.1-1.6-4.500-1.800-7.500-.6zM10.500 7.100c1.300-1 2.600-1.500 4-1.500M10.500 21.500c1.300-1 2.600-1.500 4-1.500"/><path d="M18.500 8h6.500M18.500 14h6.500M18.500 20h6.500"/></svg>',
    teker: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.500h10M9 23.500h10"/><rect x="3.500" y="9" width="21" height="10" rx="3.500"/><path d="M8.500 14h11"/></svg>',
    ara: '<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12.500h7M4 19h6"/><circle cx="18" cy="17" r="5"/><path d="M21.700 20.700l3.300 3.300"/></svg>'
  };
  var dg = null, zam = 0;
  function dugme(ac, sembol) {
    dg = d.createElement("button"); dg.type = "button"; dg.id = "bsecD"; dg.setAttribute("aria-label", "Bölüm ve sayfa seç"); dg.innerHTML = SEM[sembol || "kitap"]; d.body.appendChild(dg);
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
  function Sira(sinif, h, sec, dokun) {
    var t = this; t.k = el("div", "bsecT " + sinif); t.kut = el("div", "bsecL"); t.h = h; t.L = []; t.i = 0; t.kare = 0;
    var c = el("i"); c.style.height = h + "px"; t.k.appendChild(t.kut); t.k.appendChild(c);
    t.kut.addEventListener("scroll", function () { if (!t.kare) t.kare = requestAnimationFrame(function () { t.kare = 0; if (!t.L.length) return; t.boya(); var i = t.orta(); if (i !== t.i) { t.i = i; sec(t); } }); }, { passive: true });
    t.kut.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var i = +b.dataset.i; if (i === t.orta()) { if (dokun) dokun(); } else t.kut.scrollTo({ top: i * t.h, behavior: "smooth" }); });
  }
  Sira.prototype.orta = function () { return Math.max(0, Math.min(this.L.length - 1, Math.round(this.kut.scrollTop / this.h))); };
  Sira.prototype.boya = function () {
    var t = this, c = t.kut.scrollTop / t.h, B = t.kut.children, a = Math.max(0, Math.floor(c) - 4), b = Math.min(B.length - 1, Math.ceil(c) + 4);
    for (var i = a; i <= b; i++) { var u = Math.min(3, Math.abs(i - c)); B[i].style.transform = "scale(" + (1 / (1 + .5 * u)).toFixed(3) + ")"; B[i].style.opacity = Math.max(.15, 1 - .32 * u).toFixed(2); }
  };
  Sira.prototype.koy = function (L, i) {
    var t = this, f = d.createDocumentFragment(); t.L = L; t.i = i; t.k.hidden = !L.length; if (!L.length) { t.kut.textContent = ""; return; }
    L.forEach(function (x, n) { var b = el("button", x.ad.length > (t.h > 50 ? 16 : 26) ? "uz" : "", x.ad); b.dataset.i = n; b.style.height = t.h + "px"; f.appendChild(b); });
    t.kut.textContent = ""; t.kut.appendChild(f); t.otur();
  };
  Sira.prototype.otur = function () { var p = Math.max(0, (this.k.clientHeight - this.h) / 2); this.kut.style.scrollPadding = "0"; if (this.kut.firstChild) { this.kut.firstChild.style.marginTop = p + "px"; this.kut.lastChild.style.marginBottom = p + "px"; } this.kut.scrollTop = this.i * this.h; this.boya(); };

  function bul(L, v) { var j = -1; while (j + 1 < L.length && L[j + 1].a <= v) j++; return j; }
  /* [bas, son) arasına düşen sayfalar; bölüm sayfanın ortasında başlıyorsa o sayfa iki bölümde de görünür */
  function sayfalar(S, bas, son) { return S.filter(function (x, i) { var n = S[i + 1]; return x.a < son && (!n || n.a > bas); }); }

  function ac(o) {
    var P = el("div", "perde bsecP"), K = el("div", "kutu"), U = el("div", "bsecU"), G = el("div", "bsecG"), O = el("button", "bsecO"), k = o.k || 0;
    K.setAttribute("role", "dialog"); K.setAttribute("aria-label", "Bölüm ve sayfa seç");
    var A = new Sira("a", 58, function () { titre(18); altKoy(0); }), B = new Sira("b", 44, function () { titre(9); sayfaKoy(0); }), C = new Sira("c", 42, function () { titre(6); yaz(); }, git);
    function ana() { return A.L[A.i]; }
    function altlar(x, son) {   /* ilk alt bölümden önceki sayfalar "Başı" diye ayrı durur */
      var L = (x && x.alt || []).filter(function (y) { return y.a < son; }); if (!L.length) return [];
      return L[0].a > x.a + .02 ? [{ a: x.a, ad: "Başı", ust: x }].concat(L) : L;
    }
    function bit(L, i, son) { return i + 1 < L.length ? L[i + 1].a : son; }
    function anaBit() { return A.L.length ? bit(A.L, A.i, Infinity) : Infinity; }
    function altKoy(i) { B.koy(altlar(ana(), anaBit()), i); sayfaKoy(0); }
    function sayfaKoy(i) {
      var b = B.L[B.i], x = b || ana(); C.koy(x ? sayfalar(o.S, x.a, b ? bit(B.L, B.i, anaBit()) : anaBit()) : o.S, i); yaz();
    }
    function yaz() { var s = C.L[C.i]; O.textContent = s ? s.ad + " · Git" : ""; O.disabled = !s; }
    function git() {
      var s = C.L[C.i], b = B.L[B.i], x = b ? b.ust || b : ana(); if (!s) return;
      P.remove(); o.git(s, C.i === 0 && x ? x : null);
    }
    function liste(n, v) {   /* v'nin olduğu yerle açılır */
      k = n; var L = o.K[k] ? o.K[k].L : []; A.koy(L, Math.max(0, bul(L, v)));
      B.koy(altlar(ana(), anaBit()), 0); var j = Math.max(0, bul(B.L, v)); if (B.L.length) { B.i = j; B.otur(); }
      sayfaKoy(0); C.i = Math.max(0, bul(C.L, v)); C.otur(); yaz();
      [].forEach.call(U.querySelectorAll(".bsecM button"), function (b, i) { b.setAttribute("aria-pressed", i === k); });
    }
    function boy() {
      var yan = innerHeight <= 520, y = innerHeight - (yan ? 196 : 262), var3 = o.K.some(function (x) { return x.L.some(function (z) { return z.alt && z.alt.length; }); }), a = o.K.some(function (x) { return x.L.length; });
      [[A, .4, 240], [B, .29, 176], [C, .31, 176]].forEach(function (x) { x[0].k.style.height = (yan ? Math.max(130, y) : Math.round(Math.max(x[0].h + 40, Math.min(x[2], y * (a && var3 ? x[1] : .5))))) + "px"; });
    }
    if (o.K.length > 1) {
      var M = el("div", "bsecM"); o.K.forEach(function (x, i) { var b = el("button", "", x.ad); b.onclick = function () { if (i !== k) { var s = C.L[C.i]; liste(i, s ? s.a : o.v); } }; M.appendChild(b); }); U.appendChild(M);
    } else U.appendChild(el("b", "", "Nereye gidelim"));
    var X = el("button", "bsecX", "✕"); X.setAttribute("aria-label", "Kapat"); X.onclick = function () { P.remove(); }; U.appendChild(X);
    K.appendChild(U); [A, B, C].forEach(function (t) { G.appendChild(t.k); }); K.appendChild(G); K.appendChild(O); P.appendChild(K);
    O.onclick = git; P.addEventListener("click", function (e) { if (e.target === P) P.remove(); });
    d.body.appendChild(P); boy(); liste(k, o.v);
    var don = function () { if (!P.isConnected) { removeEventListener("resize", don); return; } boy(); [A, B, C].forEach(function (t) { if (t.L.length) t.otur(); }); };
    addEventListener("resize", don);
    return P;
  }
  window.HPSec = { dugme: dugme, goster: goster, gizle: gizle, ac: ac, semboller: SEM };
})();
