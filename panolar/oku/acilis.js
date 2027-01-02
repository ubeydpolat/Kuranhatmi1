/* Hatim Panoları – okuma uygulaması: kitap açılış efekti (2027-01-01, kullanıcı istedi: dokunulan kitap ya da okuma yeri büyüyerek açılsın).
   Dokunulan kapak yerinden kalkıp ortaya gelir, açılır, yapraklar kitabın içinde çevrilir; okunacak yer hazır olunca kitap ekranı kaplar ve
   son yaprağın altından orası çıkar. Yapraklar ekran boyundayken hızlı çevrilince titreme gibi görünüyordu (kullanıcının kaydı, 2027-01-01): çevirme kitap boyunda, ağır ağır olur.
   Yapraklar o kitabın kendi sayfalarının resmidir, zemini saydam (ikon/yaprak; üreten araç proje klasöründe acilis-efekti/arac).
   Kapak rafta görünenin AYNI adresidir (?v= dahil): sürümsüz adres telefonda eski kapağı gösteriyordu.
   Ana ekran ile okuma sayfası ayrı sayfalardır: efekt ana ekranda başlar, sayfa değişirken kaldığı andan okuma sayfasında sürer
   (sessionStorage hp_acilis). Okuma sayfası efekti beklemez, arkasında yüklenir; yükleme ekranı da görünmemiş olur.
   - Ana ekranda yüklenir (kitap.js'ten önce) ve kuran-oku ile risale-oku'nun başında.
   - Ayarlar → Açılış efekti (ayarlar.js): localStorage hp_acilis_efekt "0" kapalı, "1" açık. Seçilmemişse açıktır; sayfa geçişini "Efektsiz"
     seçmiş olanda kapalıdır. Telefonunda hareketi azaltmış olanda hiç çalışmaz.
   - Kendiliğinden yönlenmede (bildirim, link) çıkmaz: yalnız ekrana dokunulup sayfa açılınca. */
window.HPAcilis = (function () {
  "use strict";
  var R = document.documentElement, K = "hp_acilis", ORTA = 480, KBAS = 230, KSUR = 620, YAP = 4, YBAS = 520, YARA = 230, YSUR = 620, TUR = YAP * YARA, ENAZ = 900, ANA = /\/oku\/(index\.html)?$/.test(location.pathname), SS = null, kok = null, dok = null, gizli = null;
  var TABAN = (function () { try { return new URL("../", document.currentScript.src).href; } catch (e) { return ""; } })();
  try { SS = sessionStorage; } catch (e) {}
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  function acik() { var v = al("hp_acilis_efekt"); return v ? v === "1" : al("hp_gecis") !== "duz"; }
  function olur() { return !!(SS && TABAN && R.animate && acik() && !matchMedia("(prefers-reduced-motion: reduce)").matches); }
  /* seçili tonda okuma sayfasının [kâğıt rengi, gece eki, satır şeridi]; renkler kuran-oku ve risale-oku'daki HPTon ile aynıdır, orada değişirse burada da değiştirilir.
     Eskitme kâğıtta dokusu da gelir, Kur'an'da o tonda şerit yoktur (arka.js) */
  function kagit() {
    var k = R.getAttribute("data-theme") === "dark", L = k ? [["#1d4538", "#295343"], ["#22324a", "#2F405A"], ["#1a1a1a", "#282828"], ["#31271c", "#423526"]] :
      [["#FFF7EE", "#FCE8CF"], ["#FFFFFF", "#F0F2EE"], ["#EEF5EC", "#DBEAD4"], ["#F3E7CF", "#E8D5B0"], ["#DFCAA3 url(" + TABAN + "ikon/kagit-eskitme.webp) center/cover", ""]];
    var t = L[+(al(k ? "hp_ton_k" : "hp_ton_g") || (k ? 1 : 0))] || L[k ? 1 : 0]; return [t[0], k ? "-g" : "", t[1]];
  }
  /* adres → kitabın kapağı, yaprakları, kapağın sağdan mı açıldığı */
  function kitap(u) {
    var x; try { x = new URL(u, location.href); } catch (e) { return null; }
    var m = x.href.indexOf(TABAN) === 0 && /^(kuran-oku|risale-oku)\/(index\.html)?$/.exec(x.pathname.slice(new URL(TABAN).pathname.length)), q = x.searchParams; if (!m) return null;
    if (m[1] === "risale-oku") { var k = (q.get("k") || "").replace(/[^a-z]/g, ""); return k ? { r: "risale-oku/kapak/" + k + ".webp?v=3", sag: /^os/.test(k), y: k, ser: al("hp_renk_satir_" + (/^os/.test(k) ? "osm" : "latin")) === "1", z: "#a3262c",
      ic: k === "osmuhakemat" ? [.19, .239, .632, .712] : [.071, .072, .85, .863] } : null; }   /* kitap.js: rkKapak ile aynı adres; ic: kapağın resim içindeki yeri (çevresi gölge) */
    var t = q.has("hz") || q.has("hr") ? ["hizb", "#8a1a12"] : q.has("hk") ? ["hizbk", "#8a1a12"] : q.has("ts") ? ["tesbihat", "#8a1a12"] : ["kuran", "#1c3b38"];
    return { r: "ikon/kitap-" + t[0] + "-capraz.webp", sag: true, y: t[0] === "hizbk" ? "kuran" : t[0], ser: true, z: t[1], ic: [0, 0, 1, 1] };   /* kitap.js: EVRAD; hr: Cevşen hatminin günlük yeri */
  }
  function yapAd(y, n, g) { return "ikon/yaprak/" + y + "-" + n + g + ".webp"; }
  function yukle(k, L) { var g = kagit()[1]; L.push(k.r, yapAd(k.y, 1, g), yapAd(k.y, 2, g)); if (k.ser) L.push(yapAd(k.y, 1, "-s"), yapAd(k.y, 2, "-s")); }
  function yaz(e, t) { var d = document.createElement("div"); d.textContent = t; d.style.cssText = e; return d; }

  /* v: { k: kitap(), q: [sol, üst, en, boy] başlangıç yeri, a: kapağın tam kendisinden mi başlıyor, t: başladığı an }; gecen: kaçıncı andan sürecek.
     Hareketlerin hepsi transform ve opacity'dir: sayfa yüklenirken telefon meşgul olsa da takılmadan akar. */
  function ciz(v, gecen) {
    var W = innerWidth, H = innerHeight, c = kagit(), o = document.createElement("div"), s = v.k.sag ? 1 : -1, TUM = "position:absolute;inset:0;", ARK = "backface-visibility:hidden;-webkit-backface-visibility:hidden;", D3 = "transform-style:preserve-3d;",
      MEN = "transform-origin:" + (v.k.sag ? "100%" : "0") + " 50%;", yon = v.k.sag ? 270 : 90, ters = 360 - yon;
    o.className = "hpAcilis"; o.setAttribute("aria-hidden", "true");
    o.style.cssText = "position:fixed;left:0;top:0;width:" + W + "px;height:" + H + "px;z-index:2147483000;overflow:hidden;pointer-events:none;perspective:2400px";
    var zem = yaz(TUM + "background:" + c[0], ""), kit = yaz(TUM + "transform-origin:0 0;will-change:transform;" + D3, ""), an = [], oyna = function (e, k, a) { a.fill = "both"; var x = e.animate(k, a); an.push(x); return x; };
    function yuz(n) {
      var y = yaz(TUM + ARK + "overflow:hidden;background:" + c[0], ""), r = new Image();
      if (c[2] && v.k.ser) { var m = "url(" + TABAN + yapAd(v.k.y, n, "-s") + ") 0 0/100% auto no-repeat"; y.appendChild(yaz(TUM + "background:" + c[2] + ";-webkit-mask:" + m + ";mask:" + m, "")); }   /* satır şeridi temanın renginde */
      r.decoding = "sync"; r.alt = ""; r.onerror = function () { r.remove(); }; r.src = TABAN + yapAd(v.k.y, n, c[1]); r.style.cssText = "position:absolute;left:0;top:0;width:100%;max-width:none;height:auto"; y.appendChild(r);
      y.appendChild(yaz(TUM + "background:linear-gradient(" + yon + "deg,rgba(60,35,5,.26),rgba(60,35,5,0) 14%,rgba(60,35,5,0) 92%,rgba(60,35,5,.12))", ""));
      return y;
    }
    /* çevrilen yaprak: önünde yazı, arkasında düz kâğıt; çevrilince öbür yana yatar */
    function yaprak(n) {
      var y = yaz(TUM + MEN + D3, ""); y.appendChild(yuz(n));
      y.appendChild(yaz(TUM + ARK + "transform:rotateY(180deg);background:linear-gradient(" + ters + "deg,rgba(60,35,5,.3),rgba(60,35,5,.05) 22%,rgba(60,35,5,.1))," + c[0], "")); return y;
    }
    var say = yuz(1); say.style.transformOrigin = (v.k.sag ? "100%" : "0") + " 50%"; say.style.boxShadow = "0 6px 34px rgba(0,0,0,.3)"; kit.appendChild(say);   /* gölge yalnız tabanda: üst üste binince kararıyor */
    var Y = []; for (var i = YAP - 1; i >= 0; i--) kit.appendChild(Y[i] = yaprak(i % 2 ? 1 : 2));   /* ilk çevrilecek en üstte */
    var kap = yaz(TUM + MEN + D3, ""), on = yaz(TUM + ARK, ""), im = new Image(), ic = v.k.ic;
    im.decoding = "sync"; im.alt = ""; im.onerror = function () { im.remove(); on.style.background = v.k.z; }; im.src = v.d || v.r || TABAN + v.k.r;
    im.style.cssText = "position:absolute;max-width:none;left:" + -ic[0] / ic[2] * 100 + "%;top:" + -ic[1] / ic[3] * 100 + "%;width:" + 100 / ic[2] + "%;height:" + 100 / ic[3] + "%"; on.appendChild(im);
    kap.appendChild(yaz(TUM + ARK + "transform:rotateY(180deg);border-radius:3%/1.6%;background:linear-gradient(" + ters + "deg,rgba(0,0,0,.35),rgba(0,0,0,0) 20%)," + v.k.z, "")); kap.appendChild(on); kit.appendChild(kap);
    o.appendChild(zem); o.appendChild(kit); R.appendChild(o);
    /* ortadaki kitabın boyu: dokunulan kapağın oranında */
    var or = v.a ? v.q[3] / v.q[2] : 1.42, kw = Math.min(W * .68, H * .66 / or, 360), kh = kw * or, yer = function (x, y, w, h) { return "translate3d(" + x + "px," + y + "px,0) scale(" + w / W + "," + h / H + ")"; }, orta = yer((W - kw) / 2, (H - kh) / 2, kw, kh);
    oyna(zem, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: "ease-out" });
    oyna(kit, [{ transform: yer(v.q[0], v.q[1], v.q[2], v.q[3]) }, { transform: orta }], { duration: ORTA, easing: "cubic-bezier(.25,.8,.3,1)" });
    oyna(kap, [{ transform: "translateZ(6px) rotateY(0deg)" }, { transform: "translateZ(6px) rotateY(" + s * 180 + "deg)" }], { duration: KSUR, delay: KBAS, easing: "cubic-bezier(.45,.05,.35,1)" });
    /* kâğıtlar kapak aralanırken belirir: kapak resminin köşelerinden taşmasın */
    [say].concat(Y).forEach(function (e) { [].forEach.call(e === say ? [e] : e.children, function (x) { oyna(x, [{ opacity: 0 }, { opacity: 1 }], { duration: 80, delay: KBAS + 110 }); }); });
    if (!v.a) oyna(im, [{ opacity: 0 }, { opacity: 1 }], { duration: 110 });   /* küçük simgeden başlayınca yumuşak belirir */
    /* yapraklar sırayla çevrilir; öbür yana yatan, üstüne sonraki gelince alta dönüp yeniden sıraya girer, sayfa hazır olana dek sürer */
    var ya = Y.map(function (y, i) {
      y.style.transform = "translateZ(" + (YAP - i) * .6 + "px)"; var o1 = YSUR / TUR, o2 = Math.min(.985, (YSUR + YARA + 20) / TUR), ust = "translateZ(4px) rotateY(";
      var x = y.animate([{ transform: ust + "0deg)", easing: "cubic-bezier(.45,.05,.45,.95)" }, { transform: ust + s * 177 + "deg)", offset: o1, easing: "linear" }, { transform: ust + s * 179.5 + "deg)", offset: o2, easing: "steps(1,end)" }, { transform: "translateZ(.4px) rotateY(0deg)", offset: o2 }, { transform: "translateZ(.5px) rotateY(0deg)" }],
        { duration: TUR, delay: YBAS + i * YARA, iterations: Infinity }); an.push(x); return x;
    });
    if (gecen) an.forEach(function (a) { a.currentTime = gecen; });
    return { o: o, im: im, kit: kit, orta: orta, son: yer(0, 0, W, H), zem: zem, say: say, Y: Y, ya: ya, s: s };
  }
  function kaldir() { if (gizli) { gizli.style.visibility = ""; gizli = null; } if (kok) { kok.o.remove(); kok = null; } }

  /* dokunulan yer: kitap ana ekranda buradan büyür */
  addEventListener("pointerdown", function (e) { dok = { e: e.target, x: e.clientX, y: e.clientY, t: 0 }; }, true);
  addEventListener("click", function (e) { if (e.isTrusted && dok) dok.t = Date.now(); }, true);
  function yeni(ms) { return dok && dok.t && Date.now() - dok.t < ms ? dok : null; }
  function yazi(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }

  /* ana ekranda başlatır; aynı geçiş için ikinci kez çağrılması bir şey yapmaz */
  function basla(u) {
    if (kok || !ANA || !olur()) return;
    var d = yeni(2500), k = d && kitap(u); if (!k) return;
    var e = d.e.closest && d.e.closest("a,button") || d.e, im = e.querySelector && (e.querySelector("img") || e.querySelector(".ik,.i")), r = (im || e).getBoundingClientRect(), q;
    /* rafta ya da listede kitabın kendi kapağına dokunulduysa o resim yerinden kalkar; yoksa simgenin yerinden belirir */
    var ayni = im && im.tagName === "IMG" && r.width > 20 && im.complete && im.naturalWidth && im.src.split("?")[0] === TABAN + k.r.split("?")[0];
    if (ayni) q = [r.left + r.width * k.ic[0], r.top + r.height * k.ic[1], r.width * k.ic[2], r.height * k.ic[3]];
    else if (im && r.width) { var h = Math.max(r.height, 40), w = Math.min(r.width, h / 1.42); q = [r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h]; }
    else q = [d.x - 17, d.y - 24, 34, 48];
    var v = { k: k, q: q, a: ayni ? 1 : 0, r: ayni ? im.src : "", t: Date.now() };
    try { SS.setItem(K, JSON.stringify(v)); } catch (x) { return; }
    kok = ciz(v, 0); var bu = kok;
    /* kapağın resmi öbür sayfaya hazır taşınır: orada yeniden yüklenmesi beklenirken kitap bir an kaybolmasın */
    var tasi = function () { try { var c = document.createElement("canvas"); c.width = bu.im.naturalWidth; c.height = bu.im.naturalHeight; c.getContext("2d").drawImage(bu.im, 0, 0); v.d = c.toDataURL("image/webp", .85); if (kok === bu) SS.setItem(K, JSON.stringify(v)); } catch (x) {} };
    if (bu.im.complete && bu.im.naturalWidth) setTimeout(tasi, 0); else bu.im.onload = tasi; if (ayni) { gizli = im; im.style.visibility = "hidden"; }
    setTimeout(function () { if (kok === bu) { kaldir(); try { SS.removeItem(K); } catch (x) {} } }, 8000);   /* sayfa açılamadıysa ekran kapalı kalmasın */
  }

  /* okuma sayfasında kaldığı andan sürdürür, okunacak yer hazır olunca açılır */
  function surdur() {
    var v = null; try { v = JSON.parse(SS.getItem(K) || "null"); SS.removeItem(K); } catch (e) {}
    if (!v || !olur() || Date.now() - v.t > 8000) return;
    var n = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], gec = n && performance.timeOrigin ? performance.timeOrigin + n.responseStart - v.t : Date.now() - v.t;
    kok = ciz(v, Math.max(1, gec)); kok.zem.getAnimations().forEach(function (a) { a.finish(); }); var bas = Date.now(), bu = kok;
    var z = setInterval(function () {
      var ic = document.getElementById("icerik"), hazir = ic && ic.firstElementChild && !ic.querySelector(":scope > .yuk"), g = Date.now() - bas;
      if (kok !== bu) { clearInterval(z); return; }
      if (g < 3000 && !(+bu.ya[0].currentTime >= ENAZ && (hazir || g > 2000))) return;   /* gecikirse yükleme yazısı görünsün */
      clearInterval(z);
      /* kitap ekranı kaplar, arkadaki kâğıt zemin erir; sıradaki yapraklar kalkar, çevrilmekte olanlar tamamlanır, en son taban çevrilir: altından okunacak yer çıkar */
      bu.Y.forEach(function (y, i) {
        var t = bu.ya[i].currentTime - YBAS - i * YARA; if (t < 0 || t % TUR >= YSUR + YARA) { y.remove(); return; }
        bu.ya[i].effect.updateTiming({ iterations: Math.floor(t / TUR) + (YSUR + YARA) / TUR, fill: "forwards" });
      });
      var G = { duration: 620, fill: "both", easing: "cubic-bezier(.5,0,.2,1)" };
      bu.kit.animate([{ transform: bu.orta }, { transform: bu.son }], G);
      bu.zem.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 320, delay: 260, fill: "both", easing: "ease-in-out" });
      bu.say.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + bu.s * 100 + "deg)" }], { duration: 640, delay: 330, fill: "both", easing: "cubic-bezier(.45,.05,.55,.95)" }).onfinish = function () { if (kok === bu) kaldir(); };
    }, 40);
  }

  if (ANA) {
    try { SS.removeItem(K); } catch (e) {}
    if (window.navigation && navigation.addEventListener) {
      navigation.addEventListener("navigate", function (e) { if (e.navigationType !== "traverse" && e.navigationType !== "reload" && e.destination && !e.destination.sameDocument) basla(e.destination.url); });
      navigation.addEventListener("navigateerror", kaldir);
    } else addEventListener("click", function (e) { var a = !e.defaultPrevented && e.target.closest && e.target.closest("a[href]"); if (a && !a.target) basla(a.href); });   /* eski iPhone */
    /* kapaklar hazır beklesin: dokununca resimsiz kapak görünmesin */
    addEventListener("load", function () { setTimeout(function () {
      if (!olur()) return; var L = [], ekle = function (u) { var k = kitap(TABAN + u); if (k) yukle(k, L); };
      ekle("kuran-oku/"); try { var x = JSON.parse(al("rk_serbest_sonyer") || "null"); if (x && /^[a-z]+$/.test(x.kod)) ekle("risale-oku/?k=" + x.kod); } catch (e) {}
      L.forEach(function (r) { new Image().src = TABAN + r; });
    }, 1500); });
  } else surdur();
  addEventListener("pageshow", function (e) { if (e.persisted) kaldir(); });   /* okumadan geri dönülünce */

  /* kitap menüsü (kitap.js: panel): dokunulan kare büyüyüp ekranı kaplar, kitaplar o kareden çıkıp raftaki yerlerine dizilir; kapanınca kareye küçülür */
  function kirp(q, y) { return "inset(" + [q[1], innerWidth - q[0] - q[2], innerHeight - q[1] - q[3], q[0]].map(function (n) { return Math.max(0, n) + "px"; }).join(" ") + " round " + y + "px)"; }
  function kare(e) { var r = e.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight ? [r.left, r.top, r.width, r.height] : null; }
  function buyut(p) {
    var d = yeni(1000), e = d && d.e.closest && d.e.closest("button,a"), q = e && olur() && kare(e); if (!q) return;
    p.hpKare = q; p.style.animation = "none";
    p.animate([{ clipPath: kirp(q, 16), opacity: .4 }, { opacity: 1, offset: .25 }, { clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.3,.6,.2,1)" });
    var ox = q[0] + q[2] / 2, oy = q[1] + q[3] / 2, n = 0;
    [].forEach.call(p.querySelectorAll(".rkkut"), function (k) {
      var r = k.getBoundingClientRect(); if (r.top > innerHeight) return;   /* ekranda görünmeyen kitap beklemez */
      k.animate([{ transform: "translate(" + (ox - r.left - r.width / 2) + "px," + (oy - r.top - r.height / 2) + "px) scale(.3) rotate(" + (n % 2 ? 9 : -9) + "deg)", opacity: 0 }, { opacity: 1, offset: .4 }, { transform: "none", opacity: 1 }],
        { duration: 330, delay: 60 + Math.min(n++, 12) * 16, easing: "cubic-bezier(.2,.8,.3,1.12)", fill: "backwards" });
    });
  }
  /* true dönerse paneli kendisi kaldırır */
  function kucult(p) {
    if (kok || document.hidden || !olur()) return false;
    /* okumadan dönüşte yeniden çizilen menünün karesi: ana ekrandaki aynı adlı düğme */
    var ad = yazi(p.querySelector(".kpBas b")), b = [].filter.call(document.querySelectorAll("#kitaplar button"), function (x) { return yazi(x) === ad; })[0], q = b ? kare(b) : p.hpKare; if (!q) return false;
    p.style.pointerEvents = "none"; p.setAttribute("aria-hidden", "true");
    var bit = function () { p.remove(); };
    p.animate([{ clipPath: "inset(0px 0px 0px 0px round 0px)", opacity: 1 }, { opacity: 1, offset: .6 }, { clipPath: kirp(q, 16), opacity: 0 }], { duration: 240, easing: "cubic-bezier(.4,0,.3,1)", fill: "forwards" });
    setTimeout(bit, 240); return true;
  }
  return { basla: basla, buyut: buyut, kucult: kucult, acik: acik };
})();
