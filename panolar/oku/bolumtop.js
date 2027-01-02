/* Gezinme penceresinin (bolumsec.js) toplu görünüşü: ana bölümlerin yazılı olduğu dönen tekerlek, altında bölümün içi, en altta parmakla çevrilen top (02.01.2027, kullanıcı istedi; varsayılan budur).
   Öbür görünüş (üç sıra) durur; Ayarlar → Gezinme penceresi: localStorage hp_gezinme "sira" ise o açılır.
   Top yukarı aşağı çevrilince ana bölümler, sağa sola çevrilince bölümün içi döner; ikisi de döngülüdür (sondan sonra başa, baştan geriye sona). Topa dokunmak "Git" ile aynıdır. Tekerlek ve alttaki kutu elle de çevrilir.
   Bölümün içi: alt bölümleri; alt bölümü yoksa sayfaları.
   HPTop.acik() → bu görünüş mü; HPTop.sira(eleman) → ekranda durmayan sıra (bolumsec.js'teki Sira'nın yerine: L, i, koy, tasi);
   HPTop.kur({ A, B, C, sec(u, b, c), git, titre, sade, bit(L, i), bul }) → { k: [tekerlek, kutu, top], yerles(), boy(h, yan), sayfa(), renk(R) } */
(function () {
  "use strict";
  if (window.HPTop) return;
  var d = document, st = d.createElement("style"), AR = /[\u0600-\u06FF]/;
  st.textContent =
    ".bsecP.bsecTp{--bsecSb:#a81f22;--btY:#33280f;--btGy:#0f3d2b}:root[data-theme=dark] .bsecP.bsecTp{--bsecSb:#ffab8c;--btY:#d5dcea;--btGy:#101b33}" +
    /* en alt satır tek parçadır: yeşil "Git" boydan boya, çarpı onun içinde daire (02.01.2027, kullanıcı istedi) */
    ".bsecTp .bsecU{position:relative}.bsecTp .bsecO{padding:0 62px;min-height:60px}.bsecTp .bsecU .bsecX{position:absolute;right:8px;top:50%;width:46px;height:46px;margin-top:-23px;box-sizing:border-box;border:2px solid var(--bsecAl);box-shadow:0 1px 4px rgba(0,0,0,.45)}.bsecTp .bsecX svg{width:22px;height:22px}@media (max-height:700px){.bsecTp .bsecO{min-height:52px}.bsecTp .bsecU .bsecX{width:40px;height:40px;margin-top:-20px;right:7px}}@media (max-height:520px){.bsecTp .bsecO{min-height:42px}.bsecTp .bsecU .bsecX{width:32px;height:32px;margin-top:-16px;right:6px}.bsecTp .bsecX svg{width:17px;height:17px}}" +
    ".btT{position:relative;flex:1 1 auto;min-height:0;overflow:hidden;touch-action:none;cursor:grab;filter:drop-shadow(0 6px 8px rgba(50,36,8,.4))}.btK{position:absolute;inset:0}.btT canvas{position:absolute;left:0;top:0}" +
    ".btT b{position:absolute;left:34px;right:34px;top:50%;height:40px;margin-top:-20px;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:26px;line-height:1.05;color:var(--btY);will-change:transform}" +
    ".btT b.uz{font-size:17px}.btT b.cok{font-size:14.5px}.btT b.ar{direction:rtl;font-family:KuranYazi,NurYazi,serif;font-weight:700;font-size:28px;line-height:1.1}.btT b.ar.uz{font-size:19px}.btT b.ar.cok{font-size:16px}" +
    ".btT .btG{position:absolute;left:0;right:0;top:50%;bottom:auto;height:50px;margin-top:-25px;box-sizing:border-box;overflow:hidden;border-radius:10px;border:3px solid #d9a63f;box-shadow:0 2px 7px rgba(40,26,4,.5),inset 0 0 0 1px rgba(122,82,16,.55)}.btT .btG b{left:31px;right:31px;color:var(--btGy)}" +
    ".btG:before,.btG:after{content:'';position:absolute;z-index:1;top:50%;margin-top:-8px;border:8px solid transparent}.btG:before{left:5px;border-left:12px solid #c48a22;border-right:0}.btG:after{right:5px;border-right:12px solid #c48a22;border-left:0}" +
    ".bsecTp .bsecV.cs .bsecR{display:none}.bsecTp .bsecM{left:50%;right:auto;top:auto;bottom:0;transform:translateX(-50%);z-index:3;width:auto;height:var(--bsecR);box-sizing:border-box;flex-direction:row;gap:0;border:1.5px solid var(--bsecAl);border-radius:20px;overflow:hidden;background:var(--bsecX)}.bsecTp .bsecM[hidden]{display:none}.bsecTp .bsecM button{min-width:104px;min-height:0;padding:0 14px;border:0;border-radius:0;color:var(--bsecSa);font-size:16px}.bsecTp .bsecM button[aria-pressed=true]{background:linear-gradient(#1c6a48,#0f4a32);color:#fbe3a6}.btT.kis .btG{height:40px;margin-top:-20px}.btT.kis b{font-size:22px}.btT.kis b.uz{font-size:16px}.btT.kis b.cok{font-size:13.5px}.btT.kis b.ar{font-size:24px}.btT.kis b.ar.uz{font-size:17px}" +
    ".btI{position:relative;flex:none;box-sizing:border-box;touch-action:none;display:flex;flex-direction:column;overflow:hidden;padding:9px 18px 8px;border:2.5px solid var(--bsecAl);border-radius:26px;background:var(--bsecG);box-shadow:0 5px 11px rgba(50,36,8,.3)}" +
    ".btZ{position:relative;flex:none;height:14px;margin-bottom:5px}.btZ i{position:absolute;top:50%;width:6px;height:6px;margin:-3px;border-radius:50%;background:var(--bsecAl);opacity:.55}.btZ i.g{opacity:1}.btZ.duz:before{content:'';position:absolute;inset:6px 0;border-radius:2px;background:var(--bsecAl);opacity:.45}" +
    ".btZ s{position:absolute;top:50%;left:0;width:16px;height:16px;margin:-8px;box-sizing:border-box;border-radius:50%;background:radial-gradient(circle at 35% 30%,#3c9a73,#0c4430);border:1.5px solid var(--bsecAl)}" +
    ".btI .bsecY{position:static;transform:none;display:block;min-height:0}.btI .bsecY>p{text-align:start;font-size:16px;line-height:22px}.btI .bsecY b{font-size:18px}.btI .bsecY.ar>p{font-size:20px;line-height:30px}.btI .bsecY b.ay{font-size:22px}" +
    ".btA{position:relative;flex:none;display:flex;justify-content:center;align-items:center}.btY{position:relative;touch-action:none;cursor:grab;border-radius:50%;outline:none}.btY:active,.btT:active{cursor:grabbing}.btY:focus-visible{box-shadow:0 0 0 3px var(--bsecAl)}.btY canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".btA>span{position:absolute;top:50%;transform:translateY(-50%);font-size:13.5px;line-height:1.2;font-weight:600;color:var(--bsecSa);pointer-events:none}.btA>span:before{content:'‹';display:block;font-size:24px;line-height:1}.btA>span:first-child{left:0}.btA>span:last-child{right:0;text-align:right;max-width:70px}.btA>span:last-child:before{content:'›'}.btA.os>span{font-size:0}.btA.tek>span{visibility:hidden}" +
    "@media (max-width:379px){.bsecTp .bsecO{padding-left:58px;padding-right:58px;gap:8px}.bsecTp .bsecO,.bsecTp .bsecO *{font-size:18px}}" +
    "@media (max-height:520px){.btT,.btI{flex:1 1 0}.btA>span{display:none}.bsecTp .bsecM{left:auto;right:22px;transform:none}.bsecTp .bsecM button{min-width:84px;font-size:14px}.btI .bsecY>p{font-size:14.5px;line-height:19px}}";
  d.head.appendChild(st);
  function el(t, s) { var e = d.createElement(t); if (s) e.className = s; return e; }
  function tur(v, m) { return ((v % m) + m) % m; }
  function acik() { try { return localStorage.getItem("hp_gezinme") !== "sira"; } catch (e) { return true; } }
  function sira(k) {
    return { k: k, bos: el("u"), L: [], i: 0, koy: function (L, i) { this.L = L; this.i = i; }, tasi: function (i) { if (!this.L.length || i < 0 || i === this.i) return false; this.i = i; return true; }, otur: function () {}, boyla: function () {} };
  }

  /* ---------- topun ağı: ikosahedronun bölünmüş kenarları (altın teller) ve köşeleri (yıldızlar) ---------- */
  var AG = null;
  function ag() {
    if (AG) return AG;
    var f = (1 + Math.sqrt(5)) / 2, n = function (p) { var l = Math.sqrt(p[0] * p[0] + p[1] * p[1] + p[2] * p[2]); return p.map(function (x) { return x / l; }); }, o = {}, E = {}, K = [];
    var U = [[-1, f, 0], [1, f, 0], [-1, -f, 0], [1, -f, 0], [0, -1, f], [0, 1, f], [0, -1, -f], [0, 1, -f], [f, 0, -1], [f, 0, 1], [-f, 0, -1], [-f, 0, 1]].map(n);
    var ad = function (i, j) { return Math.min(i, j) + "-" + Math.max(i, j); }, orta = function (i, j) { var k = ad(i, j); if (!(k in o)) { U.push(n(U[i].map(function (x, t) { return x + U[j][t]; }))); o[k] = U.length - 1; } return o[k]; };
    [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]].forEach(function (y) {
      var p = y[0], q = y[1], r = y[2], a = orta(p, q), b = orta(q, r), c = orta(r, p);
      [[p, a], [a, q], [q, b], [b, r], [r, c], [c, p], [a, b], [b, c], [c, a]].forEach(function (k) { E[ad(k[0], k[1])] = k; });
    });
    Object.keys(E).forEach(function (k) { var a = U[E[k][0]], b = U[E[k][1]], T = []; for (var t = 0; t <= 4; t++) T.push(n(a.map(function (x, m) { return x + (b[m] - x) * t / 4; }))); K.push(T); });
    return AG = { V: U, K: K };
  }

  function kur(o) {
    var A = o.A, B = o.B, C = o.C, TK = A.k, KU = B.k, a = 0, b = 0, ha = 0, hb = 0, L = [], grup = {}, memo = {}, ia = -1, ib = -1, R = null;
    var ADA = 44, ADB = 46, ACI = .62, KAT = el("div", "btK"), CT = el("canvas"), GO = el("div", "btG"), IZ = el("div", "btZ"), TA = el("div", "btA"), SOL = el("span"), SAG = el("span"), TOP = el("div", "btY"), CY = el("canvas");
    TK.className = "btT"; KU.className = "btI"; KAT.appendChild(CT); var YZ = KAT.appendChild(el("div")); YZ.style.cssText = "position:absolute;inset:0"; KAT.appendChild(GO); TK.appendChild(KAT); KU.appendChild(IZ);
    var KATLAR = [YZ, GO].map(function (k) { var H = []; for (var i = 0; i < 7; i++) H.push(k.appendChild(el("b"))); return H; });
    KAT.setAttribute("aria-hidden", "true"); IZ.setAttribute("aria-hidden", "true"); SOL.textContent = "Geri"; TOP.appendChild(CY); [SOL, TOP, SAG].forEach(function (x) { TA.appendChild(x); });
    TOP.tabIndex = 0; TOP.setAttribute("role", "application"); TOP.setAttribute("aria-label", "Gezinme topu. Yukarı aşağı: ana bölümler. Sağa sola: bölümün içi. Dokununca gider.");
    var tg = CT.getContext("2d"), g = CY.getContext("2d"), TW = 0, TH = 0, W = 0, r = 1, M = [1, 0, 0, 0, 1, 0, 0, 0, 1];

    /* ---------- bölümün içindeki yerler: [{ b: alt bölüm sırası, c: sayfa sırası, s: sayfa mı }] ---------- */
    function yerler(u) {
      if (memo[u]) return memo[u]; var x = L[u], G = grup[u] || [], Y = [], c, c0, son; if (!x) return [{ b: -1, c: -1 }];
      if (!A.L.length) return memo[u] = [{ b: -1, c: u }];   /* bölümlere ayrılmamış kitap: tekerlekte sayfalar */
      if (G.length > 1) Y = G.map(function (i) { return { b: i, c: Math.max(0, o.bul(C.L, B.L[i].a)) }; });
      else {
        c0 = Math.max(0, o.bul(C.L, x.a)); son = o.bit(A.L, u); Y = [{ b: G.length ? G[0] : -1, c: c0 }];
        for (c = c0 + 1; c < C.L.length && C.L[c].a < son; c++) Y.push({ b: G.length ? G[0] : -1, c: c, s: true });
      }
      return memo[u] = Y;
    }
    function no() { return tur(Math.round(a), L.length || 1); }
    function yn() { return tur(Math.round(b), yerler(no()).length); }
    function yerles() {   /* sıralara yeni kitap ya da liste konunca: onların olduğu yere gelir */
      P = null; L = A.L.length ? A.L : C.L; grup = {}; memo = {}; B.L.forEach(function (x, i) { (grup[x.u] = grup[x.u] || []).push(i); });
      a = ha = A.L.length ? A.i : C.i; b = 0; var Y = yerler(no()), j = 0; Y.forEach(function (y, i) { if (y.s || Y[1] && Y[1].s ? y.c <= C.i : y.b === B.i) j = i; }); b = hb = j; ia = no(); ib = yn();
      TA.classList.toggle("os", !!L[0] && AR.test(L[0].ad)); izKoy(); cizTeker(); cizIz();
    }
    function degisti() {
      var i = no(), Y = yerler(i), j = yn(), y; if (i === ia && j === ib || !L.length) return;
      var ana = i !== ia; ia = i; ib = j; if (ana) izKoy(); o.titre(ana ? 18 : 9); y = Y[j]; isaret(); o.sec(A.L.length ? i : 0, y.b, y.c);
    }
    function isaret() {
      var n = yerler(ia).length, j = ib; [].forEach.call(IZ.querySelectorAll("i"), function (e, t) { e.classList.toggle("g", t <= j); });
      TA.classList.toggle("tek", n < 2); SAG.textContent = j ? "İlerle" : "Bölümü aç";
    }
    function izKoy() {
      var n = L.length ? yerler(no()).length : 1, t, e; IZ.textContent = ""; IZ.classList.toggle("duz", n > 43);
      if (n < 44) for (t = 0; t < n; t++) { e = el("i"); e.style.left = (n > 1 ? t / (n - 1) * 100 : 0) + "%"; IZ.appendChild(e); }
      IZ.appendChild(el("s")); isaret();
    }
    function cizIz() { var n = yerler(no()).length, x = tur(b, n); IZ.lastChild.style.left = (n < 2 || x > n - .5 ? 0 : Math.min(1, x / (n - 1)) * 100) + "%"; }

    /* ---------- tekerlek: adlar üstünde yazılıdır, hepsi birlikte döner. Göstergenin içindeki yazı ayrı renkte ikinci kattır: çizgiyi geçtiği yerde rengi değişir ---------- */
    function kutu(c, x, y, w, h, q) { c.beginPath(); c.moveTo(x + q, y); c.arcTo(x + w, y, x + w, y + h, q); c.arcTo(x + w, y + h, x, y + h, q); c.arcTo(x, y + h, x, y, q); c.arcTo(x, y, x + w, y, q); c.closePath(); }
    var YOL = [0, .2, .36, .5];
    function dus(K) { var q = tg.createLinearGradient(0, 0, 0, TH); YOL.forEach(function (t, i) { q.addColorStop(t, K[i]); q.addColorStop(1 - t, K[i]); }); return q; }
    function cizTeker() {
      if (!TW || !R) return; var c = TH / 2, q0 = c - 1, KE = 26, f0 = a - Math.round(a), i, q, y, k, n = Math.round(a), N = L.length;
      tg.clearRect(0, 0, TW, TH); kutu(tg, KE - 6, 2, TW - 2 * KE + 12, TH - 4, 10); tg.fillStyle = dus(R.g); tg.fill();
      for (i = -3; i <= 3; i++) { q = (i + .5 - f0) * ACI; if (Math.abs(q) > 1.5) continue; y = c + q0 * Math.sin(q); k = Math.cos(q); tg.fillStyle = R.gece ? "rgba(0,0,0,.55)" : "rgba(84,62,20,.5)"; tg.fillRect(KE, y - 1.2 * k, TW - 2 * KE, 2.2 * k); tg.fillStyle = R.gece ? "rgba(190,210,245,.2)" : "rgba(255,255,255,.65)"; tg.fillRect(KE, y + 1.1 * k, TW - 2 * KE, 1.5 * k); }
      [0, TW - KE].forEach(function (x) {   /* iki yandaki dişli altın çemberler */
        kutu(tg, x, 0, KE, TH, 9); tg.fillStyle = dus(R.gece ? ["#4d3a14", "#4d3a14", "#c9a14a", "#f0d48a"] : ["#6b4a12", "#6b4a12", "#c8922f", "#f8dd95"]); tg.fill();
        for (i = -24; i <= 24; i++) { q = (i / 7 - f0) * ACI; if (Math.abs(q) > 1.45) continue; y = c + q0 * Math.sin(q); k = Math.cos(q); tg.fillStyle = "rgba(60,36,0,.55)"; tg.fillRect(x + 4, y - 1.3 * k, KE - 8, 2.4 * k); tg.fillStyle = "rgba(255,246,210,.6)"; tg.fillRect(x + 4, y + 1.1 * k, KE - 8, 1.1 * k); }
        kutu(tg, x + .5, .5, KE - 1, TH - 1, 9); tg.strokeStyle = "rgba(40,26,4,.5)"; tg.lineWidth = 1; tg.stroke();
      });
      KATLAR.forEach(function (H, kt) { H.forEach(function (e, t) {
        var i = n - 3 + t, x = N > 2 ? L[tur(i, N)] : N > 1 ? (Math.abs(i - n) < 2 ? L[tur(i, N)] : null) : i === n ? L[0] : null, q = (i - a) * ACI, k = Math.cos(q), ad;
        if (!x || Math.abs(q) > 1.45 || kt && Math.abs(i - a) > 1.6) { e.style.display = "none"; return; }
        e.style.display = ""; ad = x.ad;
        if (e.ad !== ad) { e.ad = ad; e.textContent = ad.replace(/-(?=\S)/g, "-\u2060"); var ar = AR.test(ad), z = ad === ad.toLocaleUpperCase("tr") && !ar ? 1.25 : 1; e.className = (ar ? "ar " : "") + (ad.length * z > 44 ? "cok" : ad.length * z > (TW < 300 ? 13 : ar ? 22 : 17) ? "uz" : ""); }
        e.style.transform = "translateY(" + (q0 * Math.sin(q)).toFixed(1) + "px) scale(" + (.8 + .2 * k).toFixed(3) + "," + k.toFixed(3) + ")"; if (!kt) e.style.opacity = Math.min(1, k * 1.15).toFixed(2);
      }); });
    }

    /* ---------- top ---------- */
    function cevir(dx, dy) {   /* radyan, parmağın yönünde */
      var t = Math.sqrt(dx * dx + dy * dy); if (!t) return;
      var x = -dy / t, y = dx / t, c = Math.cos(t), s = Math.sin(t), e = 1 - c, Q = [c + x * x * e, x * y * e, y * s, x * y * e, c + y * y * e, -x * s, -y * s, x * s, c], N = [], i, j;
      for (i = 0; i < 3; i++) for (j = 0; j < 3; j++) N.push(Q[i * 3] * M[j] + Q[i * 3 + 1] * M[3 + j] + Q[i * 3 + 2] * M[6 + j]); M = N;
    }
    cevir(.5, .35);
    function don(p) { return [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[3] * p[0] + M[4] * p[1] + M[5] * p[2], M[6] * p[0] + M[7] * p[1] + M[8] * p[2]]; }
    function daire(q, s) { g.beginPath(); g.arc(W / 2, W / 2, q, 0, 7); g.fillStyle = s; g.fill(); }
    function isik(x, y, q0, x1, y1, q1, K) { var h = g.createRadialGradient(x, y, q0, x1, y1, q1); K.forEach(function (k) { h.addColorStop(k[0], k[1]); }); return h; }
    function cizTop() {
      if (!W) return; var c = W / 2, h = g.createLinearGradient(0, 0, W, W), i; g.clearRect(0, 0, W, W);
      h.addColorStop(0, "#f6dd94"); h.addColorStop(.45, "#a87820"); h.addColorStop(1, "#ecc768"); daire(W * .485, h); daire(W * .462, isik(c, c, r * .9, c, c, W * .46, [[0, "#03140d"], [1, "#0d3b2a"]]));
      daire(r, isik(c - r * .38, c - r * .45, r * .05, c, c, r * 1.05, [[0, "#3fa57c"], [.4, "#16694b"], [1, "#052519"]])); g.save(); g.beginPath(); g.arc(c, c, r, 0, 7); g.clip(); g.lineCap = "round";
      ag().K.forEach(function (T) { var Q = T.map(don), z = Q[2][2]; if (z < 0) return; g.beginPath(); Q.forEach(function (q, i) { g[i ? "lineTo" : "moveTo"](c + q[0] * r, c + q[1] * r); }); g.strokeStyle = "rgba(240,205,120," + (.12 + .5 * z).toFixed(2) + ")"; g.lineWidth = .6 + 1.1 * z; g.stroke(); });
      ag().V.forEach(function (v) {   /* sekiz köşeli yıldız, kürenin üstünde yatar */
        var q = don(v), u, l, e, w, t, k, p; if (q[2] < .05) return; u = Math.abs(v[1]) < .9 ? [v[2], 0, -v[0]] : [0, v[2], -v[1]]; l = Math.sqrt(u[0] * u[0] + u[1] * u[1] + u[2] * u[2]); e = u.map(function (x) { return x / l; }); w = [v[1] * e[2] - v[2] * e[1], v[2] * e[0] - v[0] * e[2], v[0] * e[1] - v[1] * e[0]];
        g.beginPath(); for (i = 0; i < 16; i++) { t = i * Math.PI / 8; k = i % 2 ? .075 : .125; p = don(v.map(function (x, m) { return x + (e[m] * Math.cos(t) + w[m] * Math.sin(t)) * k; })); g[i ? "lineTo" : "moveTo"](c + p[0] * r, c + p[1] * r); }
        g.closePath(); g.fillStyle = "rgba(248,218,140," + (.25 + .75 * q[2]).toFixed(2) + ")"; g.fill();
      });
      daire(r, isik(c, c, r * .55, c, c, r, [[0, "rgba(0,20,12,0)"], [1, "rgba(0,16,10,.72)"]])); daire(r, isik(c - r * .36, c - r * .5, 0, c - r * .36, c - r * .5, r * .5, [[0, "rgba(255,255,255,.5)"], [1, "rgba(255,255,255,0)"]])); g.restore();
      g.fillStyle = "#fbeecb"; for (i = 0; i < 4; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 2); g.translate(0, -W * .427); g.beginPath(); g.moveTo(0, -5); g.lineTo(7, 4); g.lineTo(-7, 4); g.fill(); g.restore(); }
    }

    /* ---------- parmak: iki yönün değeri kesirli yürür (a: ana bölüm, b: bölümün içi), top ve tekerlek aynı miktarda döner; bırakınca hedefe oturur ---------- */
    var P = null, kare = 0, sade = !!(o.sade && o.sade.matches);
    function koy(k, v) {
      if (k === "a") { var e = Math.round(a); cevir(0, -(v - a) * ADA / r); a = v; if (Math.round(a) !== e) b = hb = 0; } else { cevir((v - b) * ADB / r, 0); b = v; }
      cizTop(); if (k === "a") cizTeker(); degisti(); cizIz();
    }
    function otur() {
      kare = 0; if (P || !TA.isConnected) return; var s = 0, d = ha - a; if (d) { s = 1; koy("a", sade || Math.abs(d) < .004 ? ha : a + d * .14); }
      d = hb - b; if (d) { s = 1; koy("b", sade || Math.abs(d) < .004 ? hb : b + d * .14); } if (s) kare = requestAnimationFrame(otur);
    }
    function yuru() { if (!kare) kare = requestAnimationFrame(otur); }
    [[TOP, null], [KAT, "a"], [KU, "b"]].forEach(function (z) {
      var kut = z[0], tek = z[1];
      kut.addEventListener("pointerdown", function (e) { if (P || !L.length) return; try { kut.setPointerCapture(e.pointerId); } catch (x) {} P = { id: e.pointerId, x: e.clientX, y: e.clientY, k: null, hx: 0, hy: 0, t: e.timeStamp, yol: 0, v: 0, n: 0, top: !tek }; });
      kut.addEventListener("pointermove", function (e) {
        if (!P || e.pointerId !== P.id) return;
        var dx = e.clientX - P.x, dy = e.clientY - P.y, dt = Math.max(1, e.timeStamp - P.t), ax, ay, y, q; P.x = e.clientX; P.y = e.clientY; P.t = e.timeStamp;
        P.hx = P.hx * .8 + dx; P.hy = P.hy * .8 + dy; P.yol += Math.sqrt(dx * dx + dy * dy); if (P.yol < 7) return; ax = Math.abs(P.hx); ay = Math.abs(P.hy);
        y = tek || (!P.k ? (ax > ay ? "b" : "a") : P.k === "a" && ax > ay * 2 + 4 ? "b" : P.k === "b" && ay > ax * 2 + 4 ? "a" : P.k);   /* yön kilitlenir; parmak açıkça öbür yöne dönerse değişir */
        if (y !== P.k) { P.k = y; P.v = 0; a = ha = Math.round(a); b = hb = Math.round(b); P.n = y === "a" ? a : b; cizTeker(); }
        q = y === "a" ? -dy / ADA : tek && ay > ax ? -dy / ADB : dx / ADB; P.n += q; P.v = P.v * .7 + q / dt * .3; koy(y, y === "a" || yerler(no()).length > 1 ? P.n : Math.max(-.3, Math.min(.3, P.n * .3)));
      });
      ["pointerup", "pointercancel"].forEach(function (x) { kut.addEventListener(x, function (e) {
        if (!P || e.pointerId !== P.id) return; var p = P, v = e.timeStamp - p.t > 80 ? 0 : p.v, it = Math.abs(v) > .004 ? v * 260 * (p.k === "a" ? 1 + Math.min(4, L.length / 60) : 1) : 0; P = null;   /* fırlatınca döner; bölümü çok kitapta daha uzağa */
        ha = Math.round(a + (p.k === "a" ? it : 0)); hb = yerler(no()).length > 1 ? Math.round(b + (p.k === "b" ? it : 0)) : 0; if (!p.k && p.top && x === "pointerup") o.git(); else yuru();
      }); });
      kut.addEventListener("wheel", function (e) { if (!L.length) return; var y = Math.sign(e.deltaY || e.deltaX), t = Date.now(); e.preventDefault(); if (!y || t - (kut.son || 0) < 60) return; kut.son = t; if (tek === "b" || e.shiftKey) { if (yerler(no()).length > 1) hb = Math.round(hb) + y; } else ha = Math.round(ha) + y; yuru(); }, { passive: false });
    });
    TOP.addEventListener("keydown", function (e) {
      var k = e.key; if (!/^Arrow|^Enter$/.test(k) || !L.length) return; e.preventDefault(); if (k === "Enter") return o.git();
      if (k === "ArrowDown" || k === "ArrowUp") ha = Math.round(ha) + (k === "ArrowDown" ? 1 : -1); else if (yerler(no()).length > 1) hb = Math.round(hb) + (k === "ArrowRight" ? 1 : -1); yuru();
    });
    function tuval(c, x, w, h) { var k = Math.min(3, window.devicePixelRatio || 1); c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.width = w + "px"; c.style.height = h + "px"; x.setTransform(k, 0, 0, k, 0, 0); }
    /* h: tekerlek, kutu ve topa kalan boy (aralarındaki boşluk çıkmış); yan: telefon yan dururken üçü yan yana */
    function boy(h, yan) {
      var t = yan ? Math.max(90, Math.min(200, h)) : Math.round(Math.max(104, Math.min(236, h * .39))), ku = yan ? h : Math.round(Math.max(94, Math.min(150, h * .28))), te = yan ? h : Math.min(200, h - t - ku), n = Math.max(2, Math.floor((ku - 43) / (yan ? 19 : 22)));
      TK.style.height = te + "px"; TK.style.flex = yan ? "" : "none"; KU.style.height = ku + "px"; TOP.style.width = TOP.style.height = t + "px"; TK.classList.toggle("kis", te < 130); W = t; r = t * .39; tuval(CY, g, t, t);
      KU.style.setProperty("--bsecN", n); KU.style.setProperty("--bsecNa", Math.max(1, Math.floor((ku - 40) / 30))); olc(); cizTop();
    }
    function olc() { TW = KAT.clientWidth; TH = KAT.clientHeight; if (TW && TH) tuval(CT, tg, TW, TH);
      if (R) GO.style.background = "linear-gradient(" + YOL.map(function (t, i) { return R.g[i] + " " + t * 100 + "%"; }).concat(YOL.slice(0, 3).reverse().map(function (t, i) { return R.g[2 - i] + " " + (1 - t) * 100 + "%"; })).join() + ") 50% 50%/100% " + TH + "px padding-box"; cizTeker(); }   /* çerçevenin içi tekerin kendi renginin devamıdır */
    return { k: [TK, KU, TA], yerles: yerles, olc: olc, boy: boy, renk: function (x) { R = x; }, sayfa: function () { var y = L.length && yerler(no())[yn()]; return !!(y && y.s); } };
  }
  window.HPTop = { acik: acik, sira: sira, kur: kur };
})();
