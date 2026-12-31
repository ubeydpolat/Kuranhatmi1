/* Kur'an: Ezber modu (31.12.2026, kullanıcı istedi): seçilen yer hocanın sesinden tekrar tekrar okunur, her okuyuştan sonra sıra kişiye gelir.
   Yer: ayet, iki ayet arası, sayfa ya da sûre. Sayfa sayfa ilerler. Her ayet `t` kere; "ekleyerek" açıksa her yeni ayetten sonra baştan oraya kadar bir kere; sayfanın sonunda tamamı `g` kere;
   yer birkaç sayfaysa en sonda hepsi yine `g` kere (adimlar).
   Sıra sizde (s): "t" yazı kapanır, Hafız modu gibi takip eder: yanlışta uyarır, durunca hatırlatır (ezber.js: HPEzber.tur; aynı kod) · "b" yalnız okuyuşun boyu kadar susar (mikrofonsuz) · "k" kapalı, hoca ardı ardına okur.
   Hocanın sesi çalarken mikrofondan gelen dinlenmez.
   Hoca: dinle.js'teki okuyuşlar ve şartlar (Quran Foundation; ses kaynağından iner, yalnız bu okuma sürerken bellekte durur, bir yere kaydedilmez, ölçümde kullanılmaz). Belîle'de her sûre tek kayıttır.
   Ayarlar telefonda: ko_ezberle. Sonunda "Şimdi ezberden oku" aynı yeri Hafız modunda açar.
   koEzberle: { ac(ayet parçası | null), kapat(), acik() }. Adreste &ezberle=1 varsa seçim penceresi kendiliğinden açılır ("Oraya git"). */
(function () {
  "use strict";
  var A = window.koAyet, D = window.koDinle, E = window.HPEzber; if (!A || !D || window.koEzberle) return;
  var kok = document.documentElement, HARF = /[ء-يٱ-ۓ]/g, VAR = "ezbG";
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var S = function (y, d) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (d ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + y + "</svg>"; };
  var GON = S('<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>');
  var DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1), OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), BAS = S('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.500h4.500"/>'), GEC = S('<path d="M5 5v14l10-7zM17 5h2.200v14H17z"/>', 1),
    GOZ = S('<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'), BIT = S('<path d="M5 12.500l4.500 4.500L19 7.500"/>'), MIK = S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.500a7 7 0 0 0 14 0M12 18.500V22"/>');
  /* harf başına saniye: yalnız süre tahmini için (kayıtların boyundan, 31.12.2026) */
  var HIZ = { muallim: .55, tertil: .49, belile: .35 };
  var takipVar = !!(E && E.tur), Z = null;
  function ipucu(t) { if (window.koIpucu) koIpucu(t); }

  /* ---------- ayarlar ---------- */
  function ayar(d) {
    if (d) { koy("ko_ezberle", JSON.stringify(d)); return d; } var v = {}; try { v = JSON.parse(al("ko_ezberle")) || {}; } catch (e) {}
    var s = function (x, a, b, o) { return x >= a && x <= b ? Math.round(x) : o; }, bir = function (x, L, o) { return L.indexOf(x) >= 0 ? x : o; };
    v = { t: s(v.t, 1, 50, 5), g: s(v.g, 0, 50, 3), e: v.e === 0 ? 0 : 1, s: bir(v.s, ["t", "b", "k"], "t"), y: bir(v.y, ["k", "o", "a"], "k"), h: bir(v.h, Object.keys(D.OKUYUS), "muallim"), u: bir(v.u, ["t", "s", "m"], E && E.usul && E.usul() || "s") };
    if (v.s === "t" && !takipVar) v.s = "b"; return v;
  }

  /* ---------- yer: { no, p: sayfa, h: harf sayısı } ---------- */
  var CZ = {};
  function cuz(c) { return CZ[c] || (CZ[c] = fetch("veri/" + (c < 10 ? "0" : "") + c + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (L) { return L.map(function (a) { return { no: a[0] * 1000 + a[1], p: a[2], h: (a[4].match(HARF) || []).length }; }); }).catch(function (e) { delete CZ[c]; throw e; })); }
  function ayMi(v) { return v % 1 === 0 && v % 1000 >= 1; }
  function acikAy() { var g = {}, L = []; [].forEach.call(document.querySelectorAll("#icerik > .sayfa .ay[data-v]"), function (e) { var v = +e.dataset.v; if (!ayMi(v) || g[v] || e.closest(".hk")) return; g[v] = 1; L.push({ no: v, p: +e.closest(".sayfa").dataset.p, h: (e.textContent.match(HARF) || []).length }); }); return L; }
  function ayEl(v) { return document.querySelector('#icerik > .sayfa .ay[data-v="' + v + '"]'); }
  function ortadaki() { var o = innerHeight / 2, y = null, uz = 1e9; [].forEach.call(document.querySelectorAll("#icerik > .sayfa"), function (s) { var r = s.getBoundingClientRect(), q = Math.max(r.top - o, o - r.bottom, 0); if (r.height && q < uz) { uz = q; y = s; } }); return y; }
  /* seçilebilecek ayetler: ekrandakiler; kitap okumasında sûrenin sonu henüz eklenmemiş cüzdeyse oradan sürer (sayfaları okundukça eklenir) */
  function havuz(no) {
    var L = acikAy(), s = Math.floor(no / 1000), c = Math.ceil(L[L.length - 1].p / 20) || 1; if (!A.uzar()) return Promise.resolve(L); c = Math.min(30, c);
    var sur = function (c) { return cuz(c).then(function (Y) { var son = L[L.length - 1].no; Y.forEach(function (x) { if (x.no > son) L.push(x); }); var u = L[L.length - 1]; return Math.floor(u.no / 1000) === s && c < 30 ? sur(c + 1) : L; }); };
    return Math.floor(L[L.length - 1].no / 1000) > s ? Promise.resolve(L) : sur(c).catch(function () { return L; });
  }

  /* ---------- adımlar: { a, b: ilk ve son ayetin sırası, tur, n, N } ---------- */
  function adimlar(L, d) {
    var o = [], P = [], i, n; L.forEach(function (x, i) { if (!i || x.p !== L[i - 1].p) P.push([i, i]); else P[P.length - 1][1] = i; });
    P.forEach(function (q, s) {
      for (i = q[0]; i <= q[1]; i++) { for (n = 1; n <= d.t; n++) o.push({ a: i, b: i, tur: "tek", n: n, N: d.t }); if (d.e && i > q[0] && !(i === q[1] && d.g)) o.push({ a: q[0], b: i, tur: "bir", n: 1, N: 1 }); }
      if (q[1] > q[0]) for (n = 1; n <= d.g; n++) o.push({ a: q[0], b: q[1], tur: P.length > 1 ? "sayfa" : "tam", n: n, N: d.g });
    });
    if (P.length > 1) for (n = 1; n <= d.g; n++) P.forEach(function (q) { o.push({ a: q[0], b: q[1], tur: "hep", n: n, N: d.g }); });
    return o;
  }
  /* yazı bu adımda kapalı mı: "o" tekrarların ilk yarısında açık */
  function gizliMi(d, x) { var y = d.y === "k" && d.s === "k" ? "o" : d.y; return y === "k" || y === "o" && (x.N > 1 ? x.n > Math.ceil(x.N / 2) : x.tur !== "tek"); }
  function sure(L, W, d) { var h = 0; W.forEach(function (x) { for (var i = x.a; i <= x.b; i++) h += L[i].h; }); return h * HIZ[d.h] * (d.s === "k" ? 1 : 2.1) + W.length; }
  function sureYaz(s) { var m = Math.max(1, Math.round(s / 60)); return m < 60 ? m + " dakika" : Math.floor(m / 60) + " saat" + (m % 60 >= 5 ? " " + Math.round(m % 60 / 5) * 5 + " dakika" : ""); }
  function ara(L) { var a = L[0].no, b = L[L.length - 1].no; return A.ad(a) + (a === b ? "" : Math.floor(a / 1000) === Math.floor(b / 1000) ? "-" + b % 1000 : " – " + A.ad(b)); }

  /* ---------- seçim penceresi ---------- */
  function ac(e) {
    if (Z || E && E.acik && E.acik()) return; var sf = e ? e.closest(".sayfa") : ortadaki(), L = acikAy(); if (!sf || !L.length) return ipucu("Önce ezberleyeceğiniz sayfayı açın");
    var bas = e ? +e.dataset.v : 0; if (!bas) { var ilk = L.filter(function (x) { return x.p === +sf.dataset.p; })[0]; if (!ilk) return ipucu("Bu sayfada ayet yok"); bas = ilk.no; }
    havuz(bas).then(function (H) { pencere(H, bas, e ? "ayet" : "sayfa"); });
  }
  function pencere(H, bas, tur) {
    var d = ayar(), i0 = Math.max(0, H.findIndex(function (x) { return x.no === bas; })), su = Math.floor(bas / 1000), pg = H[i0].p, a = i0, b = i0;
    var yer = function () { return tur === "ayet" ? H.slice(i0, i0 + 1) : tur === "sayfa" ? H.filter(function (x) { return x.p === pg; }) : tur === "sure" ? H.filter(function (x) { return Math.floor(x.no / 1000) === su; }) : H.slice(a, b + 1); };
    var sec = function (ad, k, L, dg) { return '<div class="sg" role="group" aria-label="' + ad + '">' + L.map(function (x) { return '<button type="button" data-a="' + k + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === dg) + '">' + x[1] + "</button>"; }).join("") + "</div>"; };
    var say = function (ad, k, alt) { return '<div class="st"><span>' + ad + (alt ? "<small>" + alt + "</small>" : "") + '</span><div class="sy"><button type="button" data-n="' + k + '" data-y="-1" aria-label="Azalt">−</button><b data-b="' + k + '"></b><button type="button" data-n="' + k + '" data-y="1" aria-label="Artır">+</button></div></div>'; };
    var ayS = function (i, son) { var o = "", s = 0; H.forEach(function (x, n) { if (n < son) return; var q = Math.floor(x.no / 1000); if (q !== s) { o += (s ? "</optgroup>" : "") + '<optgroup label="' + (A.sure(q) || q + ". sûre") + '">'; s = q; } o += '<option value="' + n + '"' + (n === i ? " selected" : "") + ">" + A.ad(x.no) + "</option>"; }); return o + "</optgroup>"; };
    var p = document.createElement("div"), hazir = false; p.className = "perde ezP emP";
    p.innerHTML = '<div class="kutu" role="dialog" aria-label="Ezber modu"><button type="button" class="kp" aria-label="Kapat">✕</button><h3>Ezber modu</h3>' + sec("Ne okunsun", "tur", [["ayet", "Ayet"], ["ara", "Aralık"], ["sayfa", "Sayfa"], ["sure", "Sûre"]], tur) +
      '<p class="yr"></p><div class="ar" hidden><select aria-label="İlk ayet"></select><i>–</i><select aria-label="Son ayet"></select></div>' + say("Her ayet", "t") +
      '<div class="cok"><label class="st"><span>Ekleyerek ezber<small>Her yeni ayet, öncekilerle birlikte de okunur</small></span><input type="checkbox" data-e="1"' + (d.e ? " checked" : "") + "></label>" + say("Sonunda tamamı", "g") + "</div>" +
      '<h4>Hoca okuyunca</h4>' + sec("Hoca okuyunca", "s", (takipVar ? [["t", "Ben okuyayım"]] : []).concat([["b", "Yalnız sussun"], ["k", "Durmasın"]]), d.s) + '<p class="ne sa"></p>' +
      '<div class="tk1"><h4>Takip</h4>' + sec("Takip", "u", E && E.USUL ? E.USUL.map(function (u) { return [u[0], u[1]]; }) : [], d.u) + '<p class="ne ua"></p></div><h4 class="yb"></h4><div class="yk"></div><h4>Okuyan</h4>' +
      sec("Okuyan", "h", [["muallim", "Husarî<small>Öğretici</small>"], ["tertil", "Husarî<small>Hatim</small>"], ["belile", "Belîle<small>Hızlıca</small>"]], d.h) + '<p class="ne">Kaynak: Quran Foundation (quran.com). Ses internetten gelir.</p><div class="bs"><p class="oz" role="status"></p><button type="button" class="an" data-i="bas">' + OYNAT + "Başla</button></div></div>";
    var $ = function (q) { return p.querySelector(q); }, SL = p.querySelectorAll("select");
    var ciz = function () {
      [].forEach.call(p.querySelectorAll("[data-a]"), function (x) { x.setAttribute("aria-pressed", x.dataset.v === (x.dataset.a === "tur" ? tur : d[x.dataset.a])); });
      var L = yer(), W = adimlar(L, d), cok = L.length > 1; $(".yr").textContent = ara(L) + (cok ? " · " + L.length + " ayet" : ""); $(".ar").hidden = tur !== "ara"; $(".yr").hidden = tur === "ara"; $(".cok").hidden = !cok;
      $("[data-b=t]").textContent = d.t + " kere"; $("[data-b=g]").textContent = d.g ? d.g + " kere" : "Yok";
      $(".sa").textContent = { t: "Yazı kapanır, siz okursunuz. Hafız modundaki gibi yanlışta uyarır, durunca hatırlatır.", b: "Sizin tekrar etmeniz için okuyuşun boyu kadar bekler. Mikrofon açılmaz.", k: "Hoca ara vermeden okur, siz dinlersiniz." }[d.s];
      $(".tk1").hidden = d.s !== "t"; if (d.s === "t") $(".ua").textContent = E.USUL.filter(function (u) { return u[0] === d.u; })[0][3];
      $(".yb").textContent = d.s === "k" ? "Hoca okurken yazı" : "Siz okurken yazı"; $(".yk").innerHTML = sec("Yazı", "y", d.s === "k" ? [["a", "Açık"], ["o", "Son tekrarlarda kapalı"]] : [["k", "Kapalı"], ["o", "Önce açık, sonra kapalı"], ["a", "Açık"]], d.s === "k" && d.y === "k" ? "o" : d.y);
      $(".oz").textContent = "Yaklaşık " + sureYaz(sure(L, W, d)) + " sürer";
    };
    var arD = function () { SL[0].innerHTML = ayS(a, 0); SL[1].innerHTML = ayS(b, a); };
    SL[0].onchange = function () { a = +SL[0].value; if (b < a) b = a; arD(); ciz(); }; SL[1].onchange = function () { b = +SL[1].value; ciz(); };
    $("[data-e]").onchange = function () { d.e = this.checked ? 1 : 0; ayar(d); ciz(); };
    p.addEventListener("pointerdown", function () { hazir = true; });
    p.addEventListener("click", function (e) {
      e.stopPropagation(); if (e.target === p && hazir || e.target.closest(".kp")) return p.remove(); var x = e.target.closest("button"); if (!x) return;
      if (x.dataset.a) { if (x.dataset.a === "tur") { if (x.dataset.v === "ara" && tur !== "ara") { var L = yer(); a = H.indexOf(L[0]); b = tur === "ayet" ? Math.min(H.length - 1, a + 2) : H.indexOf(L[L.length - 1]); arD(); } tur = x.dataset.v; } else { d[x.dataset.a] = x.dataset.v; ayar(d); } ciz(); }
      else if (x.dataset.n) { var k = x.dataset.n; d[k] = Math.max(k === "t" ? 1 : 0, Math.min(50, d[k] + +x.dataset.y)); ayar(d); ciz(); }
      else if (x.dataset.i === "bas") { var Y = yer(); p.remove(); if (d.s === "t") E.izin(function () { basla(Y, d); }); else basla(Y, d); }
    });
    ciz(); document.body.appendChild(p);
  }

  /* ---------- okuma ---------- */
  function basla(L, d) {
    if (Z) return; if (D.kapat) D.kapat(); if (window.HPSes && HPSes.durum()) HPSes.bitir(); if (E && E.temizle) E.temizle();
    var P = {}; L.forEach(function (x) { P[x.no] = x.p; });
    var z = Z = { L: L, d: d, W: adimlar(L, d), P: P, i: 0, hal: "", no: 0, B: {}, bs: {}, a: new Audio(), s: new Audio(), dur: false, hz: d.s !== "t", mik: d.s !== "t", hata: 0 };
    cubuk(z); kok.classList.add("ezA"); [z.a, z.s].forEach(function (a) { a.preload = "auto"; a.muted = true; a.src = sus(.1); var p = a.play(); if (p) p.catch(function () {}); a.muted = false; });   /* sonra dokunmadan çalabilsin */
    z.a.addEventListener("timeupdate", function () { if (Z === z && z.hal === "hoca" && !z.dur) ilerle(z); });
    if (d.s !== "t" && kok.classList.contains("tamS") && window.koTamCevir) { z.tam = true; koTamCevir(); }
    yaz(z, "Hazırlanıyor…"); yazAdim(z);
    if (d.s === "t") {
      z.tk = E.tur({ c: z.c, us: d.u, L: L.map(function (x) { return x.no; }), P: P,
        basladi: function () { if (Z === z) { z.mik = true; adim(z); } }, hazir: function () { if (Z !== z) return; z.hz = true; if (z.hal === "bekle") sira(z); },
        iner: function (o) { if (Z === z && z.hal === "bekle") yaz(z, "Dinleyici bir kereliğine iniyor: %" + Math.floor(o * 100)); },
        bitti: function (iyi) { if (Z !== z || z.hal !== "siz") return; z.hal = "tamam"; z.tk.sus(); yaz(z, iyi ? "✓ Güzel okudunuz" : "✓ Tamam"); z.tk.ses(1); var no = z.no; setTimeout(function () { if (Z === z && no === z.no) gec(z, 1); }, 900); },
        durdu: function () { if (Z === z) duraklat(z, true); }, olmadi: function (t) { if (Z !== z) return; bitti(z, true); uyari(t, L, d); } });
      if (!z.tk) return bitti(z, true);
    } else { try { navigator.wakeLock.request("screen").then(function (w) { if (Z === z) z.kilit = w; else w.release(); }, function () {}); } catch (e) {} kilitEkrani(z); adim(z); }
  }
  function uyari(t, L, d) {   /* mikrofon açılamadı: mikrofonsuz sürdürme teklif edilir */
    var p = document.createElement("div"); p.className = "perde ezP"; p.innerHTML = '<div class="kutu" role="dialog" aria-label="Ezber modu"><button type="button" class="kp" aria-label="Kapat">✕</button><h3>Ezber modu</h3><p></p><button type="button" class="an">Mikrofonsuz başla</button></div>'; p.querySelector("p").textContent = t;
    p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p || e.target.closest(".kp")) return p.remove(); if (e.target.closest(".an")) { p.remove(); basla(L, Object.assign({}, d, { s: "b" })); } }); document.body.appendChild(p);
  }
  function adim(z) {   /* hocanın okuyuşu */
    var x = z.W[z.i]; if (!x) return son(z); var no = ++z.no; z.hal = "hoca"; if (z.tk) z.tk.sus(); z.s.pause(); z.dur = false; dugme(z); yazAdim(z); yaz(z, "Hoca okuyor"); gizle(z, z.d.s === "k" && gizliMi(z.d, x) ? x : null); ilerleme(z, 0);
    hoca(z, x, no).then(function (ok) {
      if (Z !== z || no !== z.no) return; isaretle(null);
      if (!ok) { duraklat(z, true); z.cal = null; return yaz(z, navigator.onLine === false ? "İnternet yok. Gelince ▶ düğmesine dokunun" : "Hocanın sesi açılamadı. ▶ ile yeniden deneyin", "kotu"); }
      if (z.d.s === "k") return gec(z, 1); setTimeout(function () { if (Z === z && no === z.no) sira(z); }, 250);
    });
  }
  function sira(z) {   /* sıra kişide */
    var x = z.W[z.i], no = ++z.no, gz = gizliMi(z.d, x); z.a.pause(); isaretle(null); z.dur = false; dugme(z);
    if (z.d.s === "t") {
      if (!z.hz) { z.hal = "bekle"; return yaz(z, "Dinleyici hazırlanıyor…"); }
      z.hal = "siz"; yaz(z, gz ? "Sıra sizde, ezberden okuyun" : "Sıra sizde, okuyun", "siz"); ilerleme(z, -1); D.goster(ayEl(z.L[x.a].no), 0, z.c.offsetHeight + 30); z.tk.ses();
      return new Promise(function (ok) { setTimeout(ok, 320); }).then(function () { if (Z === z && no === z.no) return z.tk.oku(z.L.slice(x.a, x.b + 1).map(function (y) { return y.no; }), gz); }).catch(function () { if (Z !== z || no !== z.no) return; duraklat(z, true); yaz(z, "Bu yer açılamadı. ▶ ile yeniden deneyin", "kotu"); });
    }
    z.hal = "siz"; yaz(z, gz ? "Sıra sizde, ezberden okuyun" : "Sıra sizde, okuyun", "siz"); gizle(z, gz ? x : null); D.goster(ayEl(z.L[x.a].no), 0, z.c.offsetHeight + 30);
    var sn = Math.max(2, z.sn * 1.12 + .6); z.s.onended = function () { if (Z === z && no === z.no) gec(z, 1); }; z.s.ontimeupdate = function () { if (Z === z && no === z.no) ilerleme(z, z.s.currentTime / sn); }; z.s.src = sus(sn); cal(z.s);
  }
  /* y: 1 sonraki adım, 0 aynı adım baştan. Yeni ayete geçerken az beklenir */
  function gec(z, y) { z.i += y; if (z.i >= z.W.length) return son(z); adim(z); }
  function cal(a) { var p = a.play(); return p ? p.then(function () { return true; }, function (e) { return e && e.name === "NotAllowedError" ? "izin" : true; }) : Promise.resolve(true); }
  /* sessiz kayıt: beklerken de bir ses çaldığı için telefonun ekranı kapanınca okuma durmaz */
  var SK = null;
  function sus(sn) { var n = Math.round(sn * 8000), b = new DataView(new ArrayBuffer(44)), y = function (i, t) { for (var j = 0; j < 4; j++) b.setUint8(i + j, t.charCodeAt(j)); }; y(0, "RIFF"); b.setUint32(4, 36 + n, true); y(8, "WAVE"); y(12, "fmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 8000, true); b.setUint32(28, 8000, true); b.setUint16(32, 1, true); b.setUint16(34, 8, true); y(36, "data"); b.setUint32(40, n, true); if (SK && sn > 1) URL.revokeObjectURL(SK); var u = URL.createObjectURL(new Blob([b, new Uint8Array(n).fill(128)], { type: "audio/wav" })); if (sn > 1) SK = u; return u; }

  /* ---------- hocanın sesi ---------- */
  /* bir adım parçalara ayrılır: ayet ayet kayıtta her ayet, sûre kaydında aynı sûrenin ardışık ayetleri */
  function hoca(z, x, no) {
    var o = D.OKUYUS[z.d.h], Q = [], i, v; z.sn = 0; z.cal = null;
    for (i = x.a; i <= x.b; i++) { v = z.L[i].no; if (o.sure) { if (Q.length && Math.floor(z.L[i - 1].no / 1000) === Math.floor(v / 1000)) Q[Q.length - 1].b = i; else Q.push({ a: i, b: i }); } else { if (v % 1000 === 1 && v !== 1001 && v !== 9001 && (x.tur !== "tek" || !z.i)) Q.push({ bes: v, a: i, b: i }); Q.push({ a: i, b: i }); } }   /* besmele: ezberin başında ve birlikte okuyuşlarda */
    return Q.reduce(function (s, q) { return s.then(function (c) { return c && Z === z && no === z.no ? (o.sure ? sureden : ayetten)(z, q, no) : false; }); }, Promise.resolve(true));
  }
  function indir(z, v) {   /* v'nin kaydı bellekte; tekrarlarda yeniden inmesin, internet kesilse de sürsün */
    if (z.B[v]) return z.B[v]; var u = D.adres(z.d.h, v), i = Math.floor(v), is = z.B[v] = fetch(u).then(function (r) { if (r.ok) return r; if (v % 1) throw 0;   /* kaydın adresi değişmiş olabilir */
      return fetch(D.API + "recitations/" + D.OKUYUS[z.d.h].id + "/by_ayah/" + Math.floor(i / 1000) + ":" + i % 1000).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { var y = String(j.audio_files[0].url); return fetch(y.indexOf("//") === 0 ? "https:" + y : /^https:/.test(y) ? y : "https://verses.quran.com/" + y); }).then(function (r) { if (!r.ok) throw 0; return r; }); })
      .then(function (r) { return r.blob(); }).then(function (b) { return bosluk(b).then(function (s) { if (Z !== z) throw 0; var u = URL.createObjectURL(b); z.bs[u] = s; return u; }); });
    is.catch(function () { if (z.B[v] === is) delete z.B[v]; }); return is;
  }
  /* kaydın sonundaki sessizliğin fazlası (saniye). Öğretici kayıtta her ayetten sonra dinleyenin tekrarı için uzun bir boşluk vardır; burada sıra zaten kişiye geldiği için beklenmez (31.12.2026, kullanıcı).
     Yalnız çalarken, telefonun içinde bakılır; bulunamazsa kayıt sonuna kadar çalar. PAY: son sesten sonra bırakılan pay */
  var PAY = .35;
  function bosluk(b) {
    var OC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OC) return Promise.resolve(0);
    return Promise.race([new Promise(function (ok) { setTimeout(ok, 1500, 0); }), b.slice(Math.max(0, b.size - 1e6)).arrayBuffer().then(function (y) { return new Promise(function (ok, no) { var p = new OC(1, 1, 8000).decodeAudioData(y, ok, no); if (p && p.catch) p.catch(no); }); }).then(function (s) {
      var c = s.getChannelData(0), n = Math.round(s.sampleRate / 50), G = [], en = 0, i, j, t; for (i = 0; i + n <= c.length; i += n) { for (t = 0, j = i; j < i + n; j++) t += c[j] * c[j]; G.push(t = Math.sqrt(t / n)); if (t > en) en = t; }
      for (i = G.length - 1; i > 0 && !(G[i] > en * .016 && G[i - 1] > en * .016); i--); return i > 0 ? Math.max(0, s.duration - (i + 1) * n / s.sampleRate - PAY) : 0;
    }).catch(function () { return 0; })]);
  }
  /* bu sayfanın ve sıradakinin ilk ayetleri önceden iner, geride kalan sayfanınki bırakılır */
  function onden(z, i) {
    if (D.OKUYUS[z.d.h].sure) return; var p = z.L[i].p, w = z.W[z.i], k = {}; z.L.forEach(function (x, n) { if (x.p === p || n > i && n < i + 4) k[x.no] = 1; }); var y = z.W[z.i + 1]; if (y) k[z.L[y.a].no] = 1;
    Object.keys(z.B).forEach(function (v) { if (+v % 1 || k[v] || w && z.L.slice(w.a, w.b + 1).some(function (x) { return x.no === +v; })) return; z.B[v].then(function (u) { URL.revokeObjectURL(u); }, function () {}); delete z.B[v]; });
    var S = Object.keys(k).map(Number).filter(function (v) { return !z.B[v]; }).sort(function (a, b) { return a - b; }); S = S.filter(function (v) { return v > z.L[i].no; }).concat(S.filter(function (v) { return v < z.L[i].no; }));
    if (S.length && !z.in1) { z.in1 = true; indir(z, S[0]).then(function () { z.in1 = false; if (Z === z) onden(z, i); }, function () { z.in1 = false; }); }
  }
  function sonuna(z, no, bitis) {   /* çalan sesin (ya da bölümünün) sonuna kadar bekler → çalındı mı */
    return new Promise(function (ok) {
      var a = z.a, sonra = 0, t0 = Date.now(), y = -1, bit = function (c) { clearInterval(iv); clearTimeout(sonra); a.removeEventListener("ended", e1); a.removeEventListener("error", e2); a.removeEventListener("timeupdate", bak); ok(c); }, e1 = function () { bit(true); }, e2 = function () { bit(false); };
      var bak = function () { if (Z !== z || no !== z.no) return bit(false); var bt = typeof bitis === "function" ? bitis() : bitis; if (!bt || a.paused || a.seeking) return; var k = bt - a.currentTime; clearTimeout(sonra); if (k <= .02) { a.pause(); bit(true); } else if (k < .5) sonra = setTimeout(bak, k * 1000); };
      var iv = setInterval(function () { if (Z !== z || no !== z.no) return bit(false); if (z.dur || a.currentTime !== y) { y = a.currentTime; t0 = Date.now(); } else if (Date.now() - t0 > 20000) bit(false); }, 250);
      a.addEventListener("ended", e1); a.addEventListener("error", e2); a.addEventListener("timeupdate", bak);
    });
  }
  function ayetten(z, q, no) {
    var v = q.bes ? q.bes - .5 : z.L[q.a].no, a = z.a; if (!q.bes) onden(z, q.a);
    return indir(z, v).catch(function () { return D.adres(z.d.h, v); }).then(function (u) {
      if (Z !== z || no !== z.no) return false; z.cal = { v: v, t0: 0 }; isaretle(v); if (a._u === u && !a.error) a.currentTime = 0; else { a.src = u; a._u = u; }
      var bt = function () { return z.bs[u] && isFinite(a.duration) ? Math.max(.5, a.duration - z.bs[u]) : 0; }, s = sonuna(z, no, z.cal.son = bt); if (z.dur) return s; cal(a).then(function (c) { if (c === "izin" && Z === z && no === z.no) { duraklat(z, true); yaz(z, "Başlatmak için ▶ düğmesine dokunun"); } }); return s.then(function (c) { if (c && isFinite(a.duration)) z.sn += bt() || a.duration; if (!c && a.error) a._u = ""; return c; });
    });
  }
  function sureden(z, q, no) {
    var a = z.a, b0 = z.L[q.a].no, b1 = z.L[q.b].no;
    return D.zaman(Math.floor(b0 / 1000), D.OKUYUS[z.d.h].id).then(function (t) {
      var T = t.T, x = T[b0 % 1000], y = T[b1 % 1000]; if (Z !== z || no !== z.no || !x || !y) return false; z.cal = { T: T, s: t.s }; z.sn += y[1] - x[0]; isaretle(b0);
      var git = function () { a.currentTime = x[0]; }; if (a._u !== t.u || a.error) { a.src = a._u = t.u; a.addEventListener("loadedmetadata", function () { if (no === z.no && Math.abs(a.currentTime - x[0]) > 1) git(); }, { once: true }); } git();
      var s = sonuna(z, no, T[b1 % 1000 + 1] ? y[1] : 0); if (!z.dur) cal(a).then(function (c) { if (c === "izin" && Z === z && no === z.no) { duraklat(z, true); yaz(z, "Başlatmak için ▶ düğmesine dokunun"); } }); return s;
    }).catch(function () { return false; });
  }
  /* çalarken: hangi ayette, yazıda takip */
  function ilerle(z) {
    var a = z.a, q = z.cal, x = z.W[z.i], g = 0; if (!q) return;
    if (q.T) { var v = 0, i; for (i = x.a; i <= x.b; i++) { var n = z.L[i].no, t = q.T[n % 1000]; if (Math.floor(n / 1000) === q.s && t && a.currentTime >= t[0] - .05) { v = n; g = Math.min(1, (a.currentTime - t[0]) / (t[1] - t[0])); } } if (v && v !== q.v) isaretle(q.v = v); }
    else g = a.duration ? Math.min(1, a.currentTime / (q.son && q.son() || a.duration)) : 0;
    var si = z.L.findIndex(function (y) { return y.no === Math.ceil(q.v); }); if (si >= 0) ilerleme(z, (si - x.a + g) / (x.b - x.a + 1));
    if (Date.now() - (z.kay || 0) > 700) { z.kay = Date.now(); var e = ayEl(q.v); if (e) D.goster(e, g, z.c.offsetHeight + 30); else if (A.ekle) A.ekle(); }
  }

  /* ---------- sayfada ---------- */
  function isaretle(v) { var e = v && document.querySelectorAll('#icerik > .sayfa .ay[data-v="' + v + '"]') || []; [].forEach.call(document.querySelectorAll(".ay.hfz"), function (x) { x.classList.remove("hfz"); }); [].forEach.call(e, function (x) { x.classList.add("hfz"); }); }
  /* mikrofonsuz okuyuşlarda yazıyı kapatma; mikrofonluda ezber.js kapatır, okundukça açar */
  function gizle(z, x) {
    if (!window.CSS || !CSS.highlights || !window.Highlight) return; z.gz = x; if (!x || z.goz) { CSS.highlights.delete(VAR); return; } var h = new Highlight(), k = {}; for (var i = x.a; i <= x.b; i++) k[z.L[i].no] = 1;
    [".ay[data-v]", ".kay[data-k]"].forEach(function (q, n) { [].forEach.call(document.querySelectorAll("#icerik > .sayfa " + q), function (e) { if (!k[n ? e.dataset.k : e.dataset.v]) return; var r = document.createRange(), g = e.querySelector(".no"); r.selectNodeContents(e); if (g) r.setEndBefore(g); h.add(r); }); }); h.priority = 3; CSS.highlights.set(VAR, h);
  }

  /* ---------- alttaki kutu (biçimi ezber.js'teki #ezK) ---------- */
  function yaz(z, t, c) { var e = z.c.querySelector(".yz"); e.textContent = t; e.className = "yz" + (c ? " " + c : ""); }
  function yazAdim(z) {
    var x = z.W[z.i], L = z.L.slice(x.a, x.b + 1), t = { tek: "", bir: " birlikte", tam: " tamamı", sayfa: " sayfanın tamamı", hep: " baştan sona" }[x.tur];
    z.c.querySelector(".yr").textContent = ara(L) + t + (x.N > 1 ? " · " + x.n + " / " + x.N : ""); z.c.querySelector(".pr").firstChild.style.width = 100 * z.i / z.W.length + "%";
  }
  function ilerleme(z, g) { var e = z.c.querySelector(".pg"); e.classList.toggle("yok", g < 0); e.firstChild.style.width = Math.max(0, Math.min(1, g)) * 100 + "%"; }
  function dugme(z) { var b = z.c.querySelector("[data-i=dur]"); b.innerHTML = (z.dur ? OYNAT : DUR) + "<b>" + (z.dur ? "Devam" : "Dur") + "</b>"; if (navigator.mediaSession) try { navigator.mediaSession.playbackState = z.dur ? "paused" : "playing"; } catch (e) {} }
  function cubuk(z) {
    var c = z.c = document.createElement("div"); c.id = "ezK"; c.className = "em"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Ezber modu"); var o = D.OKUYUS[z.d.h];
    c.innerHTML = '<div class="pr" aria-hidden="true"><i></i></div><p class="yr"></p><p class="yz" role="status"></p><div class="pg" aria-hidden="true"><i></i></div><p class="kl" lang="ar" dir="rtl" hidden></p><div class="sr"><button type="button" data-i="dur"></button><button type="button" data-i="bas">' + BAS + '<b>Yeniden</b></button><button type="button" data-i="gec">' + GEC + '<b>Geç</b></button><button type="button" data-i="goz" aria-pressed="false">' + GOZ + '<b>Göster</b></button><button type="button" class="bi" data-i="bit">' + BIT + "<b>Bitir</b></button></div><small>" + o.kisa + " · quran.com" + (z.d.s === "t" ? " · Yapay zekâ dinler, yanılabilir" : "") + "</small>";
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { c.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    c.addEventListener("click", function (e) {
      e.stopPropagation(); var b = e.target.closest("button"); if (!b || Z !== z) return; var i = b.dataset.i; D.serbest();
      if (i === "bit") return son(z, true); if (i === "goz") { z.goz = !z.goz; b.setAttribute("aria-pressed", z.goz); b.lastChild.textContent = z.goz ? "Gizle" : "Göster"; if (z.tk) z.tk.goz(z.goz); else gizle(z, z.gz); return; }
      if (!z.mik) return; if (i === "dur") return duraklat(z, !z.dur); if (i === "bas") { if (z.tk) z.tk.devam(); return adim(z); }
      if (i === "gec") { if (z.tk) z.tk.devam(); if (z.hal === "hoca" && z.d.s !== "k") { if (!z.sn || z.d.s === "b") z.sn = tahmin(z); z.s.pause(); sira(z); } else gec(z, 1); }
    });
    document.body.appendChild(c); dugme(z);
  }
  function tahmin(z) { var x = z.W[z.i], h = 0; for (var i = x.a; i <= x.b; i++) h += z.L[i].h; return h * HIZ[z.d.h]; }
  function duraklat(z, d) {
    if (z.dur === d) return; z.dur = d; dugme(z);
    if (d) { if (z.hal === "siz" && z.tk) { z.no++; z.tk.sus(); } else if (z.hal === "tamam") z.no++; z.a.pause(); z.s.pause(); yaz(z, "Duraklatıldı"); return; }
    if (z.tk) z.tk.devam(); if (z.hal === "tamam") return gec(z, 1); if (z.hal === "bekle" || z.hal === "siz" && z.tk) return sira(z);
    if (z.hal === "siz") { yaz(z, "Sıra sizde, okuyun", "siz"); cal(z.s); return; }
    if (z.a.error || !z.cal || z.a.ended || !z.a._u) return adim(z); yaz(z, "Hoca okuyor"); cal(z.a);
  }
  function kilitEkrani(z) {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    try { var m = navigator.mediaSession; m.metadata = new MediaMetadata({ title: "Ezber: " + ara(z.L), artist: D.OKUYUS[z.d.h].tam, album: "Kur'an-ı Kerîm · quran.com" }); m.setActionHandler("play", function () { if (Z === z) duraklat(z, false); }); m.setActionHandler("pause", function () { if (Z === z) duraklat(z, true); }); m.setActionHandler("previoustrack", function () { if (Z === z) adim(z); }); m.setActionHandler("nexttrack", function () { if (Z === z) gec(z, 1); }); } catch (e) {}
  }
  function bitti(z, sil) {   /* her şeyi bırakır → takılınan yer sayısı */
    z.no++; Z = null; [z.a, z.s].forEach(function (a) { a.pause(); a.removeAttribute("src"); a.load(); }); isaretle(null); gizle(z, null); Object.keys(z.B).forEach(function (v) { z.B[v].then(function (u) { URL.revokeObjectURL(u); }, function () {}); }); z.c.remove(); if (z.kilit) z.kilit.release().catch(function () {});
    kok.classList.remove("ezA"); if (z.tam && !kok.classList.contains("tamS") && window.koTamCevir) koTamCevir(); if (navigator.mediaSession) try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (e) {}
    if (!z.tk) return 0; if (sil) { z.tk.birak(); return 0; } return z.tk.bitir();
  }
  function son(z, erken) {
    if (erken && !z.i) { bitti(z, true); return ipucu("Ezber modu kapandı"); }
    var n = bitti(z), p = document.createElement("div"), ez = E && E.sec; p.className = "perde ezP emP";
    p.innerHTML = '<div class="kutu" role="dialog" aria-label="Ezber bitti"><button type="button" class="kp" aria-label="Kapat">✕</button><h3>' + (erken ? "Ezber durduruldu" : "Mâşâallah, bitti") + '</h3><p class="yr"></p>' + (ez ? '<button type="button" class="an" data-i="ezber">' + MIK + "Şimdi ezberden oku</button>" : "") + (n ? '<button type="button" class="an iki" data-i="hata">Takıldığınız yerler (' + n + ")</button>" : "") + (erken ? '<button type="button" class="an iki" data-i="surdur">' + OYNAT + "Kaldığım yerden sürdür</button>" : "") + '<button type="button" class="an iki ky" hidden>' + GON + 'Kaydımı gönder</button><button type="button" class="esk" data-i="bir">Baştan bir daha</button></div>';
    if (z.tk && z.tk.kayit) z.tk.kayit(p.querySelector(".ky"), function () { p.remove(); });
    p.querySelector(".yr").textContent = ara(z.L) + (z.L.length > 1 ? " · " + z.L.length + " ayet" : "");
    p.addEventListener("click", function (e) {
      e.stopPropagation(); if (e.target === p || e.target.closest(".kp")) return p.remove(); var b = e.target.closest("[data-i]"); if (!b) return; var i = b.dataset.i; p.remove();
      if (i === "hata") return E.hatalar(); if (i === "ezber") { var el = ayEl(z.L[0].no); if (!el) return ipucu("Önce ezberlediğiniz sayfayı açın"); D.serbest(); el.scrollIntoView({ block: "center", behavior: "instant" }); return E.basla(el, z.d.s === "t" ? z.d.u : ""); }
      basla(z.L, z.d); if (Z && i === "surdur") { Z.i = z.i; yazAdim(Z); if (Z.hal === "hoca") adim(Z); }
    });
    document.body.appendChild(p);
  }

  var st = document.createElement("style");
  st.textContent = "::highlight(ezbG){color:transparent;text-shadow:none;background-color:rgba(160,140,90,.13)}.emP{z-index:45}.emP h4{margin:14px 4px 6px;font-size:.95rem;font-weight:800}.emP .yr{font-weight:700;margin:10px 4px}.emP [hidden]{display:none!important}.emP .sg{display:flex;gap:6px}.emP .sg button{flex:1 1 0;min-width:0;min-height:46px;padding:5px 4px;border:1.5px solid #d9ad3f;border-radius:14px;background:transparent;color:inherit;font:700 .92rem/1.2 system-ui,sans-serif;cursor:pointer}.emP .sg small{display:block;font-weight:500;font-size:.78rem;margin-top:2px}.emP .sg [aria-pressed=true]{background:#245e4a;border-color:#245e4a;color:#fff}:root[data-theme=dark] .emP .sg [aria-pressed=true]{background:#ffd766;border-color:#ffd766;color:#12211a}.emP p.ne{margin:6px 4px 0;font-size:.88rem;color:inherit;opacity:.85}" +
    ".emP .st{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:52px;margin:0 4px;border-bottom:1px solid var(--line);font-weight:700;font-size:1rem;line-height:1.25}.emP .st small{display:block;font-weight:500;font-size:.84rem;margin-top:2px;opacity:.85}.emP .st input{flex:none;width:26px;height:26px;margin:0 8px;accent-color:#245e4a}.emP .sy{flex:none;display:flex;align-items:center}.emP .sy b{min-width:66px;text-align:center}.emP .sy button{width:44px;height:44px;border:1.5px solid #d9ad3f;border-radius:50%;background:transparent;color:inherit;font:700 1.3rem/1 system-ui,sans-serif;cursor:pointer}" +
    ".emP .ar{display:flex;align-items:center;gap:8px;margin:10px 0}.emP .ar i{font-style:normal}.emP select{flex:1 1 0;min-width:0;height:46px;padding:0 8px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--card);color:inherit;font:700 1rem/1 system-ui,sans-serif}.emP .bs{position:sticky;bottom:calc(-16px - env(safe-area-inset-bottom));margin:10px -14px calc(-16px - env(safe-area-inset-bottom));padding:8px 14px calc(12px + env(safe-area-inset-bottom));background:var(--card);border-top:1px solid var(--line)}.emP .oz{margin:0 0 8px;font-weight:600}.emP .bs .an{margin:0}" +
    "#ezK.em .pr,#ezK.em .pg{height:4px;border-radius:2px;background:rgba(36,94,74,.16);overflow:hidden}#ezK.em i{display:block;height:100%;width:0;background:#c9a24a}#ezK.em .pg{height:3px;margin:0 10px 8px;background:none}#ezK.em .pg i{background:#2c7a52}#ezK.em .pg.yok{visibility:hidden}#ezK.em .yr{margin:6px 6px 0;text-align:center;font-weight:600;font-size:.86rem}#ezK.em .yz{margin:1px 6px 5px}#ezK.em .yz.siz{color:#1f6b45;font-size:1.1rem}:root[data-theme=dark] #ezK.em .yz.siz{color:#ffd766}:root[data-theme=dark] #ezK.em .pr{background:rgba(255,255,255,.16)}:root[data-theme=dark] #ezK.em .pg i{background:#9fdcb8}#ezK.em button,#ezK.em [data-i=dur]{flex:1 1 0;flex-direction:column;gap:3px;height:52px;min-width:0;padding:0 2px;font-size:.74rem}#ezK.em button svg{display:block}";
  document.head.appendChild(st);
  document.addEventListener("visibilitychange", function () { if (document.hidden && Z && Z.tk) duraklat(Z, true); });
  addEventListener("pagehide", function () { if (Z) bitti(Z, true); });
  window.koEzberle = { ac: ac, kapat: function () { if (Z) bitti(Z, true); }, acik: function () { return !!Z; } };
  if (/[?&]ezberle=1/.test(location.search)) { var dn = 0, iv = setInterval(function () { if (++dn > 40) return clearInterval(iv); if (!document.querySelector("#icerik > .sayfa .ay[data-v]") || document.querySelector(".perde")) return; clearInterval(iv); setTimeout(function () { ac(null); }, 600); }, 300); }
})();
