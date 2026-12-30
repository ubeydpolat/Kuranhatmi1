/* Hatim Panoları – haftalık ve aylık Kur'an yerini günlere bölme (2026-12-31, kullanıcı istedi: uzun sürede okunacak yer istenirse her gün belli sayfaları göstersin).
   Okuyucu kendi yeri için açar (☰ Menü → Ayarlar → "Günlere böl" ya da ana ekrandaki okundu dairesinin penceresi); baştan kapalıdır, ayar yalnız bu telefondadır.
   Kalan sayfalar kalan günlere bölünür: okunmayan gün sonraki günlere yayılır, "okunmadı" diye ayrıca sorulmaz. Yer son gününe kadar biter.
   Son sayfalar da okununca cüzün kendisi "okundu" olarak işaretlenir (ko_tk); arada sunucuya bir şey gitmez. Bölme sonraki cüzlerde de sürer.
   Günlük okunan yerde (Ramazan) ve cüz okunmayan bayram haftasında bölme yoktur.
   hp_gunbol: { "<isim>|kr<h|a><hatim no>y<yarı>": { p: "dönemin son günü.cüz", pos: okunan son sayfa, g: gün, b: o günün başında okunmuş son sayfa } }
   Ana ekran (index.html, okudum.js, bildirim.js) ve okuma sayfası (kuran-oku: TK) ortak kullanır. Dönem hesabı okudum.js "yer" ve index.html "sonGunler" ile aynıdır. */
(function () {
  "use strict";
  var AN = "hp_gunbol";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k) { try { return JSON.parse(LSg(k) || "{}") || {}; } catch (e) { return {}; } };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

  /* bir günden uzun süren yerin bu dönemi → { k: ayarın anahtarı, p, c, a, b: ilk ve son sayfa, e: son okuma günü, ok: cüz okundu işaretli } ya da null */
  function donem(ns, q) {
    var c = parseInt(q.get("c") || "", 10), tm = /^(\d{4})(\d{2})(\d{2})$/.exec(q.get("t") || ""), K = q.get("k"), G = bugun(); if (!(c >= 1 && c <= 30) || !tm || !K || q.get("aile")) return null;
    var ay = q.get("ay") === "1" || q.get("ayl") === "1", h = +q.get("h"), Y = h === 1 || h === 2 ? h : 0, g = Math.round(Date.UTC(+tm[1], tm[2] - 1, +tm[3]) / 864e5), ilk = 1, D = null; if (g > G) return null;
    K.split(".").some(function (x) {
      var m = x.split("*"), u = +m[0], n = +(m[1] || 1); if (!(u > 0) || !(n > 0)) return true;
      for (; n--; g += u, c = c % 30 + 1, ilk = 0) if (g + u > G) { D = { s: g, e: g + u - 1, c: c, gl: u === 1 && !ay && !(ilk && g % 7 === 0 && !n) }; return true; }
    });
    if (!D || D.gl) return null;
    var son = ay ? D.e : Math.min(D.s - (D.s % 7 + 6) % 7 + 6, D.e); if (son < G) return null;
    var n = D.c < 30 ? 20 : 24, a = 20 * (D.c - 1) + 1, b = a + n - 1; if (Y === 1) b = a + n / 2 - 1; else if (Y === 2) a += n / 2;
    /* cüz okundu mu: işaret dönemin son gününe göre tanınır (kuran-oku: isaretler) */
    var V = LSj("ko_tk"), M = V.m || {}, E = V.e || {}, ok = false, ek = "." + D.c + (Y ? "y" + Y : ""), geri = D.e - D.s > 13 || ay ? 30 : 13;
    for (var d = D.e - 30; d <= D.e; d++) { var id = ns + "k" + d + ek; if (M[id] && (E[id] ? E[id] === D.e : d >= D.e - geri)) ok = true; }
    return { k: ns + "kr" + (q.get("hf") === "1" ? "h" : ay ? "a" : "") + (q.get("tk") || q.get("ta") || "") + "y" + Y, p: D.e + "." + D.c, c: D.c, y: Y, a: a, b: b, e: son, ok: ok };
  }
  /* saklanan ilerleme; dönem ya da gün değiştiyse yenisine geçirilmiş hâli (yazılmaz) */
  function kayit(P) {
    var s = LSj(AN)[P.k]; if (!s) return null;
    var G = bugun(), r = s.p === P.p ? { p: s.p, pos: Math.max(P.a - 1, Math.min(P.b, +s.pos || 0)), b: Math.max(P.a - 1, Math.min(P.b, +s.b || 0)), g: s.g } : { p: P.p, pos: P.a - 1, b: P.a - 1, g: G };
    if (r.pos >= P.b && !P.ok) { r.pos = r.b < P.b ? r.b : P.a - 1; }   /* cüzün işareti başka yerden kaldırılmış */
    if (r.g !== G) { r.b = r.pos; r.g = G; }
    if (r.b > r.pos) r.b = r.pos;
    return r;
  }
  function yaz(P, r) { var O = LSj(AN); if (r) O[P.k] = r; else delete O[P.k]; LSs(AN, JSON.stringify(O)); }
  var pay = function (n, gun) { return Math.ceil(n / Math.max(1, gun)); };
  var ad = function (a, b) { return "s. " + (a === b ? a : a + "–" + b); };
  /* bölünmüş yerin bugünkü hâli: { P, a, b: bugünkü sayfalar, ok, pos, sonra: [a, b] sıradaki sayfalar } ; bölünmemişse ya da cüz okunmuşsa null */
  function hal(P) {
    if (!P || P.ok) return null; var r = kayit(P); if (!r) return null;
    var kal = P.e - bugun() + 1, b = Math.min(P.b, r.b + pay(P.b - r.b, kal));
    return { P: P, a: r.b + 1, b: b, ok: r.pos >= b, pos: r.pos, yazi: ad(r.b + 1, b), sonra: [r.pos + 1, Math.min(P.b, r.pos + pay(P.b - r.pos, kal - 1))] };
  }
  var nsYap = function (x) { return String(x || "").slice(0, 60).toLocaleLowerCase("tr").replace(/\s+/g, " ").trim() + "|"; };
  var hrefP = function (u) { var q = new URLSearchParams(String(u).split("?")[1] || ""); return donem(nsYap(q.get("ad")), q); };
  var keyP = function (k) { var i = String(k).indexOf("|"); return i < 0 ? null : donem(k.slice(0, i + 1), new URLSearchParams(k.slice(i + 1))); };
  var dene = function (f) { return function (x) { try { return hal(f(x)); } catch (e) { return null; } }; };
  /* son: buraya kadar okundu → true: yerin tamamı bitti (çağıran cüzü de okundu diye işaretler) */
  function okundu(P, son) { var r = kayit(P); if (!r) return false; if (son > r.pos) r.pos = Math.min(P.b, son); yaz(P, r); return r.pos >= P.b; }
  /* "Okumadım": son: buraya kadar okunmuş sayılır (verilmezse o günün başı). cuz: cüzün tamamının işareti kaldırılıyor;
     ilerleme yalnız son sayfalar da bölünerek okunmuşsa geri alınır */
  function geriAl(P, cuz, son) {
    var s = LSj(AN)[P.k]; if (!s || s.p !== P.p || (cuz && s.pos < P.b)) return;
    s.pos = son != null ? son : s.b < P.b ? s.b : P.a - 1; if (s.b > s.pos) s.b = s.pos; yaz(P, s);
  }

  /* ---------- ana ekrandaki kart: sağda bugünkü sayfalar, adın altında cüz ve son gün ---------- */
  function kart(a) {
    var s = a.querySelector(".sag"), t = s && s.firstChild, e = a.querySelector(".sg"); if (!t || t.nodeType !== 3) return;
    if (!a._gb) a._gb = { t: t.nodeValue, e: e ? e.textContent : "" };
    var H = api.href(a.href); t.nodeValue = H ? H.yazi : a._gb.t; if (e) e.textContent = H ? a._gb.t + " · " + a._gb.e : a._gb.e;
  }
  /* ana ekranda bölünebilecek yerler: [{ a: kart, ad, P }] */
  function yerler() { return (window.hpYerler ? hpYerler() : []).map(function (a) { var b = a.querySelector(".ad b"); return { a: a, ad: b ? b.textContent.trim() : "", P: hrefP(a.href) }; }).filter(function (x) { return x.P; }); }
  function acikMi(P) { return !!LSj(AN)[P.k]; }
  function ozet() { var L = yerler(), n = L.filter(function (x) { return acikMi(x.P); }).length; return !n ? "Haftalık ya da aylık cüzünüz her gün birkaç sayfa" : L.length === 1 ? "Açık" : n + " yer bölündü"; }

  /* ---------- ayar penceresi ---------- */
  function panel(kartA, bitti) {
    var L = yerler(), d = document.createElement("div"); d.className = "gbP"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.innerHTML = "<div></div>"; document.body.appendChild(d);
    var ic = d.firstChild, tus = function (e) { if (e.key === "Escape") kapa(); }, kapa = function () { d.remove(); document.removeEventListener("keydown", tus); };
    var dg = function (t, cls, f) { var b = document.createElement("button"); b.type = "button"; b.className = cls; b.innerHTML = t; b.onclick = f; ic.appendChild(b); return b; };
    var yenile = function () { if (window.hpDurumCiz) hpDurumCiz(); if (bitti) bitti(); };
    document.addEventListener("keydown", tus); d.onclick = function (e) { if (e.target === d) kapa(); };
    var cuzAd = function (P) { return P.c + ". cüz" + (P.y ? "ün " + (P.y === 1 ? "ilk" : "ikinci") + " yarısı" : ""); };
    function liste() {
      ic.innerHTML = "<h3>📅 Günlere böl</h3><p>" + (L.length ? "Hangi yeriniz günlere bölünsün?" : "Şu an haftalık ya da aylık okuduğunuz bir Kur'an yeriniz yok.") + "</p>";
      L.forEach(function (x) { dg("<span><b>" + esc(x.ad) + "</b><small>" + cuzAd(x.P) + "</small></span><i>" + (acikMi(x.P) ? "Açık" : "Kapalı") + "</i>", "yr", function () { ayar(x); }); });
      dg("Kapat", "x", kapa);
    }
    function ayar(x) {
      var P = x.P, acik = acikMi(P), r = kayit(P), sy;
      if (r && !P.ok) sy = r.pos + 1; else { sy = parseInt(LSg("ko_son_" + P.c) || "", 10); if (!(sy >= P.a && sy <= P.b)) sy = P.a; }
      ic.innerHTML = "<h3>📅 Günlere böl</h3><p><b>" + esc(x.ad) + "</b><br>" + cuzAd(P) + " · sayfa " + P.a + "–" + P.b + "</p>" +
        (P.ok ? '<p class="oz">Bu cüzü okudunuz. ' + (acik ? "Bölme açık; sıradaki cüzünüz de" : "Bölme, sıradaki cüzünüzde başlar;") + " her gün birkaç sayfa olarak gösterilir.</p>"
          : '<div class="sy"><span>Kaldığınız sayfa</span><button type="button" data-n="-1" aria-label="Azalt">−</button><b aria-live="polite"></b><button type="button" data-n="1" aria-label="Artır">+</button></div><p class="oz"></p>');
      var ciz = function () {
        if (P.ok) return; ic.querySelector(".sy b").textContent = sy;
        var n = P.b - sy + 1, kal = P.e - bugun() + 1, ilk = pay(n, kal), gun = 0, k = n; while (k > 0) { k -= pay(k, kal - gun); gun++; }
        ic.querySelector(".oz").innerHTML = "Bugün <b>" + ad(sy, sy + ilk - 1) + "</b> gösterilir.<br>" + (ilk > 1 && ilk * gun > n ? "Günde en çok " : "Günde ") + ilk + " sayfa ile " + gun + " günde biter.<br><small>Okuyamadığınız günün sayfaları kalan günlere yayılır.</small>";
      };
      [].forEach.call(ic.querySelectorAll("[data-n]"), function (b) { b.onclick = function () { sy = Math.max(P.a, Math.min(P.b, sy + +b.dataset.n)); ciz(); }; }); ciz();
      if (!(acik && P.ok)) dg(acik ? "Kaydet" : "✓ Günlere böl", "e", function () {
        if (P.ok) yaz(P, { p: "", pos: 0, b: 0, g: 0 });
        else if (!acik || !r || sy !== r.pos + 1) yaz(P, { p: P.p, pos: sy - 1, b: sy - 1, g: bugun() });
        kapa(); yenile();
      });
      if (acik) dg("Bölmeyi kapat, cüzü bütün göster", "x", function () {
        if (!P.ok && r && r.pos >= P.a) { LSs("ko_son_" + P.c, String(r.pos + 1)); ["", "_ad", "_t", "_o", "_b"].forEach(function (z) { LSs("ko_yer_c" + P.c + z, null); }); }   /* bütün cüz kaldığı sayfadan sürsün */
        yaz(P, null); kapa(); yenile();
      });
      dg("Vazgeç", "x", kapa);
    }
    var bu = kartA && L.filter(function (x) { return x.a === kartA; })[0]; if (bu) ayar(bu); else if (L.length === 1) ayar(L[0]); else liste();
    ic.querySelector("button.e, button.x").focus({ preventScroll: true });
  }

  var st = document.createElement("style");
  st.textContent = ".gbP{position:fixed;top:0;right:0;bottom:0;left:0;z-index:120;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}" +
    ".gbP>div{width:100%;max-width:360px;max-height:88vh;overflow:auto;box-sizing:border-box;padding:18px 16px 16px;border-radius:18px;border:2px solid #d9ad3f;background:var(--kart,#fff);color:var(--ink,#1d2a24);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
    ".gbP h3{margin:0 0 8px;font-size:1.2rem}.gbP p{margin:0 0 12px;line-height:1.45}.gbP .sy{display:flex;align-items:center;gap:10px;margin:0 0 12px;font-weight:650}.gbP .sy span{flex:1;text-align:left}.gbP .sy b{min-width:2.4em;font-size:1.25rem}" +
    ".gbP .sy button{width:48px;height:44px;border-radius:12px;border:1.5px solid #d9ad3f;background:transparent;color:inherit;font:700 1.4rem/1 system-ui,sans-serif;cursor:pointer}.gbP .oz{padding:10px 12px;border-radius:12px;background:rgba(184,137,45,.14)}.gbP .oz small{opacity:.8}" +
    ".gbP .e,.gbP .x,.gbP .yr{display:block;width:100%;min-height:48px;margin-top:8px;padding:8px 12px;border-radius:12px;border:1.5px solid var(--cizgi,#e7cfa9);background:transparent;color:inherit;font:inherit;font-weight:700;cursor:pointer}.gbP .e{border:2px solid #d9ad3f;background:#245e4a;color:#fff;font-weight:800}" +
    ".gbP .yr{display:flex;align-items:center;gap:10px;text-align:left;border-color:#d9ad3f}.gbP .yr span{flex:1}.gbP .yr small{display:block;font-weight:500;opacity:.8}.gbP .yr i{font-style:normal;font-size:.95rem}";
  document.head.appendChild(st);

  var api = window.HPBol = {
    href: dene(hrefP), key: dene(keyP), hrefP: hrefP, hal: hal, okundu: okundu, geriAl: geriAl, ad: ad, kart: kart, yerler: yerler, ozet: ozet, panel: panel,
    /* ana ekran özetindeki (ko_tk_ozet) karşılığı: bölünmüş yer günlük yer gibi sayılır */
    oz: function (k, o) { var H = api.key(k), G = bugun(); return H ? { g: G, n: o && o.g === G ? o.n : 0, ok: H.ok ? 1 : 0, e: H.ok ? G : G - 1 } : o; }
  };
})();
