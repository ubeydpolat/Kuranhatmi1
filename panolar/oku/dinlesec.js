/* Hatim Panoları – ana ekrandaki "Dinle" düğmesi (gece/gündüz düğmesinin solunda, 2026-12-29).
   Dokununca pencere açılır: en üstte kaldığınız yer (tek dokunuşla sürer), altında sesi olan kitaplar; kitaba dokununca bölümleri.
   Ses kitap açılmadan ana ekranda çalar (oku/ses.js: HPSes.dinlet); pencere kapanınca kenardaki düğmeden yönetilir.
   Kitap ve bölümler: oku/konu.json · sesi olan sayfalar: risale-oku/ses/liste.json · kayıtların deposu ve sürümü: risale-oku/dinle.js (rkDinle.depo)
   Son dinlenen yerler: rk_dinle_yer_<kitap> (oku/ses.js). Basılı tutunca, yalnız yönetici cihazında: uygulamanın linkini paylaşma. */
window.HPDinle = (function () {
  "use strict";
  var b = document.getElementById("dinleBtn"); if (!b || !window.HPSes) return;
  var KOK = new URL("../", document.currentScript.src).href, SESK = KOK + "risale-oku/ses/";
  var LSg = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1), OK = S('<path d="M9 5l7 7-7 7"/>');
  var dk = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
  var SIRA = ["sozler", "mektubat", "lemalar", "sualar"];   /* önce dört ana kitap, sonra ötekiler */
  var K = null, L = null, P = null, istek = 0;

  var css = document.createElement("style");
  css.textContent = "#dinleBtn.cal{background:#d9ad3f!important}#dinleBtn.cal svg *{stroke:#1d2a24}html:has(.hpAyar.dnS) #hpSes{display:none}" +
    ".dnS .dnK{display:flex;align-items:center;gap:12px;padding:10px;border:1.5px solid #d9ad3f;border-radius:16px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}.dnS .dnK img{flex:none;width:52px;height:auto}.dnS .dnK .m{flex:1;min-width:0}.dnS .dnK small{display:block;font-size:.84rem;font-weight:600;opacity:.9;font-variant-numeric:tabular-nums}.dnS .dnK b{display:block;font-size:1.05rem;line-height:1.25;overflow-wrap:anywhere}" +
    ".dnS .dnK .oy{flex:none;display:grid;place-items:center;width:58px;height:58px;padding:0;border-radius:50%;border:0;background:#c9a24a;color:#1d2a24}" +
    ".dnS .ktp{width:100%;margin-top:8px;padding:10px}.dnS h3{border:0;padding:0;margin:16px 0 8px;font-size:1rem}" +
    ".dnS .kg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.dnS .kg button{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:5px 3px 9px;border:1.5px solid var(--cizgi,#e7cfa9);border-radius:14px;background:transparent;color:var(--ink,#1d2a24);font-size:.9rem;line-height:1.15}.dnS .kg img{width:78%;max-width:96px;height:auto;aspect-ratio:378/510}" +
    ".dnS .bs{display:flex;align-items:stretch;border-bottom:1px solid var(--cizgi,#e7cfa9)}.dnS .bs button{border:0;border-radius:0;background:transparent;color:var(--ink,#1d2a24)}.dnS .bs .g{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;padding:8px 2px;text-align:left}.dnS .bs .g>svg{flex:none;width:20px;height:20px;color:#b8860b}.dnS .bs .g span{flex:1;min-width:0;overflow-wrap:anywhere}.dnS .bs small{display:block;font-size:.82rem;font-weight:500;color:var(--soft,#6b5b45)}" +
    ".dnS .bs .a{flex:none;display:grid;place-items:center;width:48px;padding:0}.dnS .bs .a svg{width:20px;transition:transform .2s}.dnS .bs .a[aria-expanded=true] svg{transform:rotate(90deg)}.dnS .al{margin-left:12px;padding-left:10px;border-left:2px solid #d9ad3f}.dnS .al .bs .g{min-height:46px;font-weight:600;font-size:.95rem}.dnS .al[hidden]{display:none}" +
    ".dnS .kal .g{background:var(--dB,#fbf0d6)!important;color:var(--dY,#245e4a)!important;border-radius:12px!important;padding:8px 10px!important}.dnS .kal small{color:inherit!important}.dnS .kal{border:0;margin-bottom:6px}.dnS .not{text-align:center;margin-top:14px}" +
    ".hpAyarK .pyB{width:100%;margin-top:10px}";
  document.head.appendChild(css);

  /* ---------- veriler ---------- */
  function json(y) { return fetch(KOK + y).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function depo() {
    return window.rkDinle ? Promise.resolve() : new Promise(function (ok, yok) {
      var s = document.createElement("script"); s.src = KOK + "risale-oku/dinle.js"; s.onload = ok; s.onerror = yok; document.head.appendChild(s);
    });
  }
  function yukle() {
    return Promise.all([K || json("oku/konu.json"), json("risale-oku/ses/liste.json"), depo()]).then(function (x) {
      K = x[0].kitap || K; L = x[1];
    });
  }
  function kitap(kod) { return K.filter(function (k) { return k.k === kod; })[0]; }
  function sesli() {
    var yer = function (k) { var i = SIRA.indexOf(k.k); return i < 0 ? 9 : i; };
    return K.filter(function (k) { return !k.osm && (L[k.k] || []).length; }).map(function (k, i) { return [yer(k), i, k]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
  }
  /* bölümler: [{ad, bil, s, ix, off, alt: []}]. Ana bölümü az olan kitapta alt bölümler, hiç olmayanda (lâhikalar) ara başlıklar listelenir */
  function bolumler(k) {
    var A = k.b.filter(function (x) { return x[5] === 0; }), az = A.length < 5, R = [], son = null, ses = L[k.k];
    k.b.forEach(function (x) {
      if (ses.indexOf(x[1]) < 0) return;
      var y = { ad: x[0], bil: x[7] || "", s: x[1], ix: x[2], off: x[3], alt: [] };
      if (x[5] === 0 || az && x[5] === 1 || !A.length) { R.push(y); son = y; }
      else if (x[5] === 1 && son) son.alt.push(y);
    });
    if (!R.length || R[0].s > ses[0]) R.unshift({ ad: "Kitabın başı", bil: "", s: ses[0], ix: 0, off: 0, alt: [] });
    return R;
  }
  function bolumAdi(k, s) { var ad = ""; bolumler(k).forEach(function (x) { if (x.s <= s) ad = x.ad; }); return ad; }
  /* kitabın dinlenen son yeri; kaydın sonunda kalındıysa sonraki kaydın başı (dinle.js: sonYer ile aynı kural) */
  function sonYer(kod) {
    var x = null; try { x = JSON.parse(LSg("rk_dinle_yer_" + kod)); } catch (e) {}
    var ses = L[kod] || []; if (!x || ses.indexOf(x.s) < 0) return null;
    var y = { kod: x.k && L[x.k] ? x.k : kod, s: x.s, t: Math.max(0, +x.b || 0), z: +x.z || 0, o: x.o || x.z };
    if (x.d && x.d - x.t < 2) { y.s = HPSes.sonrasi(ses, x.s); y.t = 0; }
    return y.s ? y : null;
  }
  function enSon() { return sesli().map(function (k) { return sonYer(k.k); }).filter(Boolean).sort(function (x, y) { return y.z - x.z; })[0] || null; }

  /* ---------- çalma ---------- */
  function cal(kod, s, t) {
    istek++; var k = kitap(kod), D = rkDinle.depo;
    HPSes.dinlet({ k: kod, ad: k.ad, s: s, y: (L.yer || []).indexOf(kod) >= 0 ? 1 : 0, b: D.b + kod.replace(/^os/, "") + "/", v: D.v, g: location.origin + location.pathname }, t || 0);
    ciz();
  }
  /* kaldığı yerden; ara uzunsa yakındaki paragraf başından (oku/ses.js: yakin) */
  function surdur(y) { var g = HPSes.yakin(y.kod, y.s, y.t, y.o) || y; cal(y.kod, g.s, g.t); }
  function hazirla(y) { if (y) HPSes.yakinHazir(y.kod, y.s, rkDinle.depo.v); return y; }
  /* bölüm sayfanın ortasında başlıyorsa kayıt tam oradan çalar: saniyesi kelime zamanlarından bulunur */
  function bolumCal(kod, x) {
    if (!x.ix && !x.off) { cal(kod, x.s, 0); return; }
    var no = ++istek, bitti = false, u = SESK + kod + "/" + x.s + ".json";
    var git = function (t) { if (bitti || no !== istek) return; bitti = true; cal(kod, x.s, t); };
    setTimeout(function () { git(0); }, 2500);   /* bağlantı yavaşsa sayfanın başından */
    fetch(u + rkDinle.depo.v).then(function (r) { if (!r.ok) throw 0; return r; }).catch(function () { return caches.open("hp-ses").then(function (c) { return c.match(u); }); })
      .then(function (r) { return r.json(); }).then(function (j) {
        var y = (j.k || []).filter(function (w) { return w[0] > x.ix || w[0] === x.ix && w[1] + w[2] > x.off; })[0]; git(y ? Math.max(0, y[3] - .15) : 0);
      }).catch(function () { git(0); });
  }

  /* ---------- pencere ---------- */
  var kapak = function (kod) { return '<img src="' + KOK + "risale-oku/kapak/" + kod + '.webp?v=3" alt="">'; };
  function ciz() {
    var a = HPSes.durum() ? HPSes.al() : null, c = !!a && !a.paused; b.classList.toggle("cal", c);
    if (!P || !P.d.isConnected || !P.kart) return;
    var d = HPSes.durum(), y = d ? { kod: d.k, s: d.s } : enSon(), k;
    if (!y) { var i = sesli()[0]; if (!i) return; y = { kod: i.k, s: L[i.k][0], ilk: 1 }; }
    k = kitap(y.kod); var latin = kitap(y.kod.replace(/^os/, "")), bl = bolumAdi(latin, y.s);
    var ust = d ? (HPSes.kopuk() ? "İnternet bekleniyor" : (c ? "Dinleniyor" : "Duraklatıldı") + (a.currentTime ? " · " + dk(a.currentTime) + (a.duration ? " / " + dk(a.duration) : "") : "")) : y.ilk ? "Baştan başlayın" : "Kaldığınız yer";
    var h = kapak(y.kod) + '<div class="m"><small class="us"></small><b>' + esc(k.kisa && /\(Osm/.test(k.kisa) ? k.kisa : k.ad) + "</b><small>" + esc(bl + (y.kod === latin.k ? " · " + HPBolum.sayfa(y.kod, y.s) : "")) + '</small></div><button type="button" class="oy"></button>';
    if (P.h !== h) { P.h = h; P.kart.innerHTML = h; P.c = null; }
    P.kart.querySelector(".us").textContent = ust;
    var o = P.kart.querySelector(".oy"); if (P.c !== c) { P.c = c; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : d || !y.ilk ? "Kaldığınız yerden dinle" : "Dinle"); }
    o.onclick = function () { if (HPSes.durum()) HPSes.cevir(); else surdur(y); };
    P.ktp.hidden = !d;
  }
  function satir(ad, alt, f, cls) {
    var r = document.createElement("div"); r.className = "bs" + (cls ? " " + cls : "");
    r.innerHTML = '<button type="button" class="g">' + OYNAT + "<span>" + esc(ad) + (alt ? "<small>" + esc(alt) + "</small>" : "") + "</span></button>"; r.firstChild.onclick = f; return r;
  }
  function kitapAc(k) {
    var p = HPBild.pencere(esc(k.ad), true), y = hazirla(sonYer(k.k)); p.d.classList.add("dnS");
    var sec = function (f) { return function () { p.kapa(); f(); if (P) P.d.querySelector(".hpAyarK").scrollTop = 0; }; };
    var bilgi = function (x) { return (x.bil ? x.bil + " · " : "") + HPBolum.sayfa(k.k, x.s); };
    if (y) p.ic.appendChild(satir("Kaldığınız yer", bolumAdi(k, y.s) + " · " + HPBolum.sayfa(k.k, y.s), sec(function () { surdur(y); }), "kal"));
    bolumler(k).forEach(function (x) {
      var r = satir(x.ad, bilgi(x), sec(function () { bolumCal(k.k, x); })); p.ic.appendChild(r); if (!x.alt.length) return;
      var a = document.createElement("button"), al = document.createElement("div"); a.type = "button"; a.className = "a"; a.innerHTML = OK; a.setAttribute("aria-label", x.ad + ": alt bölümler"); a.setAttribute("aria-expanded", "false"); al.className = "al"; al.hidden = true;
      a.onclick = function () {
        if (!al.firstChild) x.alt.forEach(function (z) { al.appendChild(satir(z.ad, bilgi(z), sec(function () { bolumCal(k.k, z); }))); });
        al.hidden = !al.hidden; a.setAttribute("aria-expanded", String(!al.hidden));
      };
      r.appendChild(a); p.ic.appendChild(al);
    });
  }
  function ac() {
    if (!window.HPBild || P && P.d.isConnected) return;
    var p = P = HPBild.pencere("Dinle"); p.d.classList.add("dnS"); p.ic.innerHTML = '<p class="not">Yükleniyor…</p>';
    yukle().then(function () {
      if (P !== p || !p.d.isConnected) return; hazirla(enSon());
      p.ic.innerHTML = '<div class="dnK"></div><button type="button" class="ktp ikinci" hidden>Kitapta aç</button><h3>Başka kitap ya da bölüm</h3><div class="kg"></div><p class="not">Bu kayıtlar yapay zekâ sesiyle okunmuştur.</p>';
      p.kart = p.ic.querySelector(".dnK"); p.ktp = p.ic.querySelector(".ktp"); p.ktp.onclick = function () { HPSes.kitaba(); };
      var g = p.ic.querySelector(".kg");
      sesli().forEach(function (k) { var e = document.createElement("button"); e.type = "button"; e.innerHTML = kapak(k.k) + "<span>" + esc(k.kisa) + "</span>"; e.setAttribute("aria-label", k.ad); e.onclick = function () { kitapAc(k); }; g.appendChild(e); });
      ciz();
    }).catch(function () { if (P === p) p.ic.innerHTML = '<p class="not">Açılamadı. İnternet bağlantınızı denetleyin.</p>'; });
  }
  HPSes.izle = ciz;

  /* ---------- paylaşma (basılı tutunca, yalnız yönetici cihazında) ---------- */
  function paylas() {
    if (!window.HPBild) return;
    var p = HPBild.pencere("Uygulamayı paylaş"), u = location.origin + location.pathname;
    p.ic.innerHTML = '<p class="not">Uygulamanın herkese açık linki</p><button type="button" class="pyB py">Linki paylaş</button><button type="button" class="pyB ikinci kp" data-ok="✓ Kopyalandı">Linki kopyala</button>';
    var py = p.ic.querySelector(".py"); if (!navigator.share) py.remove(); else py.onclick = function () { navigator.share({ title: "Okuma uygulaması", text: "Hatim okuma uygulaması:", url: u }).then(p.kapa, function () {}); };
    HPKopya(p.ic.querySelector(".kp"), function () { return u; });
    var hazir = false; p.d.addEventListener("pointerdown", function () { hazir = true; });
    p.d.addEventListener("click", function (e) { if (!hazir) e.stopPropagation(); }, true);   /* açan basılı tutmanın bırakılması pencereyi kapatmasın */
  }
  var uzun = false, z = null, yon = !!LSg("hp_key");
  b.onclick = function () { if (uzun) { uzun = false; return; } ac(); };
  b.style.webkitUserSelect = b.style.userSelect = "none"; b.style.webkitTouchCallout = "none";
  if (yon) {
    b.title = "Dinle (basılı tutunca paylaş)";
    b.addEventListener("pointerdown", function () { uzun = false; clearTimeout(z); z = setTimeout(function () { uzun = true; try { if (navigator.vibrate) navigator.vibrate(15); } catch (e) {} paylas(); }, 500); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (e) { b.addEventListener(e, function () { clearTimeout(z); }); });
  }
  b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  /* giriş ekranında ve yönetici Risale-i Nur'u ana ekrandan gizlediyse düğme çıkmaz */
  var ana = document.getElementById("liste");
  function gorun() { b.hidden = ana.getAttribute("data-ekran") === "giris" || !!window.HPMetin && HPMetin.gorunen("kitaplar").indexOf("kitap_risale") < 0; }
  new MutationObserver(gorun).observe(ana, { attributes: true, attributeFilter: ["data-ekran"] });
  gorun(); setTimeout(gorun, 3000); addEventListener("pageshow", function () { gorun(); ciz(); });
  ciz();
  return { ac: ac };
})();
