/* Hatim Panoları – okuma uygulaması: kitap açılış efekti (2027-01-01, kullanıcı istedi: dokunulan kitap ya da okuma yeri büyüyerek açılsın).
   Dokunulan yerden o kitabın kapağı büyüyerek ortaya gelir, kapak açılır, sayfa ekranı kaplarken yapraklar çevrilir ve
   son yaprağın altından okunacak yer çıkar (yaprak çevrilmesini de kullanıcı istedi; yapraklar uygulamadaki sayfaların resmidir, zemini saydam: ikon/yaprak,
   üreten araç proje klasöründe acilis-efekti/arac).
   Ana ekran ile okuma sayfası ayrı sayfalardır: efekt ana ekranda başlar, sayfa değişirken kaldığı andan okuma sayfasında sürer
   (sessionStorage hp_acilis). Okuma sayfası efekti beklemez, arkasında yüklenir; yükleme ekranı da görünmemiş olur.
   - Ana ekranda yüklenir (kitap.js'ten önce) ve kuran-oku ile risale-oku'nun başında.
   - Ayarlar → Açılış efekti (ayarlar.js): localStorage hp_acilis_efekt "0" kapalı, "1" açık. Seçilmemişse açıktır; sayfa geçişini "Efektsiz"
     seçmiş olanda kapalıdır. Telefonunda hareketi azaltmış olanda hiç çalışmaz.
   - Kendiliğinden yönlenmede (bildirim, link) çıkmaz: yalnız ekrana dokunulup sayfa açılınca. */
window.HPAcilis = (function () {
  "use strict";
  var R = document.documentElement, K = "hp_acilis", SURE = 620, YAP = 6, YBAS = 300, YARA = 95, YSUR = 380, TUR = YAP * YARA, ANA = /\/oku\/(index\.html)?$/.test(location.pathname), SS = null, kok = null, dok = null;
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
    if (m[1] === "risale-oku") { var k = (q.get("k") || "").replace(/[^a-z]/g, ""); return k ? { r: "risale-oku/kapak/" + k + ".webp", sag: /^os/.test(k), y: /^os/.test(k) ? "osm" : "latin", z: "#8e1b22", ris: 1 } : null; }
    var t = q.has("hz") ? ["hizb", "#7d1712"] : q.has("hk") ? ["hizbk", "#7d1712"] : q.has("ts") ? ["tesbihat", "#7d1712"] : ["kuran", "#1c3b38"];
    return { r: "ikon/kitap-" + t[0] + ".webp", sag: true, y: t[0] === "hizbk" ? "kuran" : t[0], z: t[1] };
  }
  function yapAd(y, n, g) { return "ikon/yaprak/" + y + "-" + n + g + ".webp"; }
  function yaz(e, t) { var d = document.createElement("div"); d.textContent = t; d.style.cssText = e; return d; }

  /* v: { k: kitap(), q: [sol, üst, en, boy] başlangıç yeri, t: başladığı an }; gecen: kaçıncı andan sürecek */
  function ciz(v, gecen) {
    var W = innerWidth, H = innerHeight, c = kagit(), o = document.createElement("div"), s = v.k.sag ? 1 : -1, TUM = "position:absolute;inset:0;";
    o.className = "hpAcilis"; o.setAttribute("aria-hidden", "true");
    o.style.cssText = "position:fixed;left:0;top:0;width:" + W + "px;height:" + H + "px;z-index:2147483000;overflow:hidden;pointer-events:none;perspective:1600px";
    var zem = yaz(TUM + "background:" + c[0], ""), kit = yaz(TUM + "transform-origin:0 0;transform-style:preserve-3d", ""), say = yaprak(1);
    function yaprak(n) {
      var y = yaz(TUM + "overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;transform-origin:" + (v.k.sag ? "100%" : "0") + " 50%;background:" + c[0], ""), r = new Image();
      if (c[2] && !v.k.ris) { var m = "url(" + TABAN + yapAd(v.k.y, n, "-s") + ") 0 0/100% auto no-repeat"; y.appendChild(yaz(TUM + "background:" + c[2] + ";-webkit-mask:" + m + ";mask:" + m, "")); }   /* satır şeridi temanın renginde */
      r.decoding = "sync"; r.alt = ""; r.onerror = function () { r.remove(); }; r.src = TABAN + yapAd(v.k.y, n, c[1]); r.style.cssText = "position:absolute;left:0;top:0;width:100%;max-width:none;height:auto"; y.appendChild(r);
      y.appendChild(yaz(TUM + "background:linear-gradient(" + (v.k.sag ? 270 : 90) + "deg,rgba(60,35,5,.28),rgba(60,35,5,0) 16%,rgba(60,35,5,0) 90%,rgba(60,35,5,.16))", ""));
      return y;
    }
    var kap = yaz(TUM + "transform-origin:" + (v.k.sag ? "100%" : "0") + " 50%;transform-style:preserve-3d", ""), on = yaz(TUM + "backface-visibility:hidden;-webkit-backface-visibility:hidden;background:" + v.k.z, ""), arka = yaz(TUM + "backface-visibility:hidden;-webkit-backface-visibility:hidden;transform:rotateY(180deg);background:" + c[0], "");
    var im = new Image(); im.decoding = "sync"; im.alt = ""; im.src = TABAN + v.k.r;
    /* Risale kapaklarının çevresinde resmin içinde boşluk ve gölge vardır: dışarı taşırılıp kırpılır */
    im.style.cssText = "position:absolute;max-width:none;" + (v.k.ris ? "left:-3%;top:-3.5%;width:110%;height:110%" : "left:0;top:0;width:100%;height:100%");
    im.onerror = function () { im.remove(); }; on.style.overflow = "hidden"; on.appendChild(im);
    kap.appendChild(arka); kap.appendChild(on); say.style.boxShadow = "0 0 30px rgba(0,0,0,.35)"; kit.appendChild(say);   /* gölge yalnız tabanda: üst üste binince kararıyor */
    var Y = []; for (var i = YAP - 1; i >= 0; i--) kit.appendChild(Y[i] = yaprak(i % 2 ? 1 : 2));   /* ilk çevrilecek en üstte */
    kit.appendChild(kap);
    o.appendChild(zem); o.appendChild(kit); R.appendChild(o);
    /* ortadaki kitabın boyu */
    var kw = Math.min(W * .66, H * .46, 340), kh = Math.min(kw * 1.42, H * .8), yer = function (x, y, w, h) { return "translate3d(" + x + "px," + y + "px,0) scale(" + w / W + "," + h / H + ")"; };
    var an = [
      zem.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 1 }], { duration: SURE, fill: "both" }),
      kit.animate([{ transform: yer(v.q[0], v.q[1], v.q[2], v.q[3]), easing: "cubic-bezier(.2,.7,.3,1)" }, { transform: yer((W - kw) / 2, (H - kh) / 2, kw, kh), offset: .5, easing: "cubic-bezier(.5,0,.25,1)" }, { transform: yer(0, 0, W, H) }], { duration: SURE, fill: "both" }),
      kap.animate([{ transform: "translateZ(8px) rotateY(0deg)" }, { transform: "translateZ(8px) rotateY(0deg)", offset: .3, easing: "cubic-bezier(.45,0,.4,1)" }, { transform: "translateZ(8px) rotateY(" + s * 176 + "deg)", offset: .84 }, { transform: "translateZ(8px) rotateY(" + s * 176 + "deg)" }], { duration: SURE, fill: "both" })
    ];
    an.push(o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 75, fill: "both" }));   /* kitabın kendisine verilmez: saydamlık derinliği düzleştirir */
    /* yapraklar sırayla çevrilir; çevrilen en alta dönüp yeniden sıraya girer, sayfa hazır olana dek sürer (6 yaprak yeter, telefon yorulmaz) */
    Y.forEach(function (y, i) {
      y.style.transform = "translateZ(" + (YAP - i + 1) * .5 + "px)"; var o1 = YSUR / TUR, ust = "translateZ(4px) rotateY(";
      an.push(y.animate([{ transform: ust + "0deg)", easing: "cubic-bezier(.45,.05,.5,.95)" }, { transform: ust + s * 176 + "deg)", offset: o1, easing: "linear" }, { transform: "translateZ(0) rotateY(0deg)", offset: o1 }, { transform: "translateZ(.45px) rotateY(0deg)" }], { duration: TUR, delay: YBAS + i * YARA, iterations: Infinity }));
    });
    if (gecen) an.forEach(function (a) { a.currentTime = gecen; });
    return { o: o, an: an[1], zem: zem, say: say, Y: Y, ya: an.slice(4), s: s };
  }
  function kaldir() { if (kok) { kok.o.remove(); kok = null; } }

  /* dokunulan yer: kitap ana ekranda buradan büyür */
  addEventListener("pointerdown", function (e) { dok = { e: e.target, x: e.clientX, y: e.clientY, t: 0 }; }, true);
  addEventListener("click", function (e) { if (e.isTrusted && dok) dok.t = Date.now(); }, true);
  function yeni(ms) { return dok && dok.t && Date.now() - dok.t < ms ? dok : null; }
  function yazi(e) { return e ? e.textContent.replace(/\s+/g, " ").trim() : ""; }

  /* ana ekranda başlatır; aynı geçiş için ikinci kez çağrılması bir şey yapmaz */
  function basla(u) {
    if (kok || !ANA || !olur()) return;
    var d = yeni(2500), k = d && kitap(u); if (!k) return;
    var e = d.e.closest && d.e.closest("a,button") || d.e, im = e.querySelector && e.querySelector("img,.ik,.i"), r = (im || e).getBoundingClientRect(), q;
    if (im && r.width) { var h = Math.max(r.height, 40), w = Math.min(r.width, h / 1.42); q = [r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h]; }
    else q = [d.x - 17, d.y - 24, 34, 48];
    var v = { k: k, q: q, t: Date.now() };
    try { SS.setItem(K, JSON.stringify(v)); } catch (x) { return; }
    kok = ciz(v, 0); var bu = kok;
    setTimeout(function () { if (kok === bu) { kaldir(); try { SS.removeItem(K); } catch (x) {} } }, 8000);   /* sayfa açılamadıysa ekran kapalı kalmasın */
  }

  /* okuma sayfasında kaldığı andan sürdürür, okunacak yer hazır olunca açılır */
  function surdur() {
    var v = null; try { v = JSON.parse(SS.getItem(K) || "null"); SS.removeItem(K); } catch (e) {}
    if (!v || !olur() || Date.now() - v.t > 8000) return;
    var n = performance.getEntriesByType && performance.getEntriesByType("navigation")[0], gec = n && performance.timeOrigin ? performance.timeOrigin + n.responseStart - v.t : Date.now() - v.t;
    kok = ciz(v, Math.max(1, gec)); var bas = Date.now(), bu = kok;
    var z = setInterval(function () {
      var ic = document.getElementById("icerik"), hazir = ic && ic.firstElementChild && !ic.querySelector(":scope > .yuk"), g = Date.now() - bas;
      if (kok !== bu) { clearInterval(z); return; }
      if (g < 3000 && !(+bu.an.currentTime >= SURE && (hazir || g > 2000))) return;   /* gecikirse yükleme yazısı görünsün */
      clearInterval(z);
      /* sırada bekleyen yapraklar kalkar, çevrilmekte olanlar tamamlanır, en alttaki de çevrilir: altından okunacak yer çıkar */
      bu.Y.forEach(function (y, i) {
        var t = bu.ya[i].currentTime - YBAS - i * YARA; if (t < 0 || t % TUR >= YSUR - 20) { y.remove(); return; }
        bu.ya[i].effect.updateTiming({ iterations: Math.floor(t / TUR) + (YSUR - 1) / TUR, fill: "forwards" });
      });
      bu.zem.remove();
      bu.say.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(" + bu.s * 176 + "deg)" }], { duration: 460, delay: 60, fill: "both", easing: "cubic-bezier(.45,.05,.5,.95)" }).onfinish = function () { if (kok === bu) kaldir(); };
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
      if (!olur()) return; var g = kagit()[1], L = ["ikon/kitap-kuran.webp", "ikon/kitap-hizb.webp", yapAd("kuran", 1, g), yapAd("kuran", 2, g), yapAd("kuran", 1, "-s"), yapAd("kuran", 2, "-s")];
      try { var x = JSON.parse(al("rk_serbest_sonyer") || "null"); if (x && /^[a-z]+$/.test(x.kod)) { var y = /^os/.test(x.kod) ? "osm" : "latin"; L.push("risale-oku/kapak/" + x.kod + ".webp", yapAd(y, 1, g), yapAd(y, 2, g)); } } catch (e) {}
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
