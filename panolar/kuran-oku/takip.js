/* Tesbihat: sesli takip (2026-12-30, kullanıcı istedi). Şimdilik yalnız ikindi ve yalnız yönetici (deneme).
   Bölümün "ses" alanı varsa görüntüsüz, kendi ses dosyamızdan çalar: dosya ilk dinleyişte bir kez iner (hp-tesbihat), sonra internet istemez,
   ekran kapalıyken de sürer. Okuyuş Nur Penceresi kanalınındır; 31.12.2026'da kaynak belirtmek şartıyla izin verdiler: çubuktaki kaynak yazısını kaldırma.
   "ses" yoksa video YouTube'un kendi oynatıcısında, ekranın altında görünür hâlde çalar; sesi ve görüntüsü bizde saklanmaz (kanal: Nur Penceresi).
   O hâlde YouTube'a yalnız "Dinle"ye dokununca bağlanılır. Oynatıcı 200 pikselden küçültülmez, üstü örtülmez (YouTube şartı).
   Zamanlar: ../evrad/tesbihat/video.json {bölüm: {v: video, ses: ses dosyasının tam adresi, n: bölümdeki yer sayısı, z: [[data-v, kelimelerin başladığı saniyeler…], …]}};
   tekrarlanan zikirde her tekrar ayrı satırdır. Metin değişip yer sayısı tutmazsa düğme çıkmaz: zamanlar yeniden hizalanmalı.
   Okunan yer .hfz ile, okunan kelime (tarayıcı biliyorsa) CSS.highlights ile renklenir. */
(function () {
  "use strict";
  var ts = (/^[a-z]{3,10}$/.exec(new URLSearchParams(location.search).get("ts") || "") || [""])[0], kok = document.documentElement;
  if (!ts) return;
  try { if (!localStorage.getItem("hp_key")) return; } catch (e) { return; }   /* deneme: yalnız yöneticinin telefonunda çıkar */
  var B = null, P = null, cub = null, saat = 0, sira = -1, kelime = -1, elle = 0, bas = 0, hazir = false, KL = [], SESLER = [];
  var S = function (yol) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor">' + yol + "</svg>"; }, C = function (yol) { return S(yol).replace('fill="currentColor"', 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"'); };
  var OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>'), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>');
  var yazi = function (t) { if (window.koIpucu) koIpucu(t); };
  var yer = function (v) { return document.querySelector('#icerik > .sayfa .ay[data-v="' + v + '"]'); };

  function bicim() {
    var st = document.createElement("style");
    st.textContent = "#okKon .dnB{display:inline-flex;align-items:center;gap:4px;padding:8px 11px 8px 9px;background:#c9a24a;color:#1d2a24}#okKon .dnB svg{width:18px;height:18px}#okKon.akar .dnB{display:none}@media (max-width:359px){#okKon .dnB span{display:none}#okKon .dnB{padding:8px 10px}}" +
      ".ay.hfz{background:rgba(217,173,63,.26);border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}:root[data-theme=dark] .ay.hfz{background:rgba(233,190,84,.22)}::highlight(tskelime){background-color:rgba(217,150,30,.55)}" +
      "#takip{--z:#fbf0d6;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(8px + env(safe-area-inset-bottom));z-index:18;box-sizing:border-box;width:min(400px,calc(100vw - 16px));overflow:hidden;border-radius:16px;border:1.5px solid #d9ad3f;background:var(--z);color:var(--dY,#245e4a);box-shadow:0 4px 16px rgba(0,0,0,.35);direction:ltr}" +
      ":root[data-theme=dark] #takip{--z:#36493a}#takip .vd{height:max(200px,min(56.25vw,225px));background:#000}#takip .vd iframe{display:block;width:100%;height:100%;border:0}#takip .sr{display:flex;align-items:center;padding:2px 5px}#takip button{flex:none;display:grid;place-items:center;width:44px;height:42px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}#takip button:active{background:rgba(217,173,63,.3)}" +
      "#takip .bl{flex:1;min-width:0;text-align:center;font:700 .88rem/1.25 system-ui,sans-serif;cursor:pointer}#takip .bl small{display:block;font-weight:500;font-size:.7rem;opacity:.85}#takip .bl span,#takip .bl small{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
      "#takip .oy{width:42px;background:#c9a24a;color:#1d2a24}#takip.yalniz .sr{padding:5px}#takip.yalniz .bl{font-size:.8rem;padding:0 4px}#takip .bl span{display:block}html.sesA.tkY #icerik{padding-bottom:110px}html.sesA.tkY .ipucu{bottom:calc(80px + env(safe-area-inset-bottom))}" +
      "html.sesA #okKon,html.sesA #hpTl{display:none}html.sesA #icerik{padding-bottom:300px}html.sesA .ipucu{bottom:calc(275px + env(safe-area-inset-bottom))}@media print{#takip{display:none}}";
    document.head.appendChild(st);
  }

  /* yerin kelimeleri: [düğüm, başı, sonu] parçalarından oluşan aralıklar; âyet numarası ve işaretler sayılmaz */
  function kelimeler(e) {
    var w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), d, L = [], r = null, harf = false;
    var bitir = function () { if (r && harf) L.push(r); r = null; harf = false; };
    while ((d = w.nextNode())) {
      if (d.parentNode.closest(".no")) continue;
      for (var i = 0, t = d.data; i < t.length; i++) {
        if (/[\s*]/.test(t[i])) { bitir(); continue; }
        if (!r) { r = document.createRange(); r.setStart(d, i); } r.setEnd(d, i + 1);
        if (/[\u0621-\u064A\u0671-\u06D3]/.test(t[i])) harf = true;
      }
    }
    bitir(); return L;
  }
  function boya(r) { if (!window.CSS || !CSS.highlights || !window.Highlight) return; if (r) CSS.highlights.set("tskelime", new Highlight(r)); else CSS.highlights.delete("tskelime"); }
  function isaretle(e) { [].forEach.call(document.querySelectorAll(".ay.hfz"), function (x) { if (x !== e) x.classList.remove("hfz"); }); if (e) e.classList.add("hfz"); }

  /* okunan satır oynatıcının altında kalınca ya da ekrandan çıkınca sayfa kayar; okuyucu kendisi gezinirken 6 sn beklenir */
  function goster() {
    if (sira < 0 || !cub || Date.now() - elle < 6000 || document.querySelector(".perde, .silS, .tkrMod") || window.koBos && !koBos()) return;
    var e = yer(B.z[sira][0]), k = KL[Math.max(0, kelime)], r = k ? k.getClientRects()[0] : e && e.getClientRects()[0]; if (!r) return;
    var ust = window.koUst ? koUst() : 100, alt = cub.getBoundingClientRect().top;
    if (r.top < ust - 4 || r.bottom > alt - 10) scrollTo({ top: Math.max(0, scrollY + r.top - ust - 12), behavior: document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  ["touchmove", "wheel"].forEach(function (o) { addEventListener(o, function () { elle = Date.now(); }, { passive: true }); });

  function bak() {
    if (!hazir || !cub) return;
    var t = P.getCurrentTime() + .15, i = -1, k = -1, z; if (bas && Math.abs(t - bas) > 3) return; bas = 0;   /* istenen yere henüz atlanmadı */
    for (var a = 0, s = B.z.length - 1; a <= s;) { var o = (a + s) >> 1; if (B.z[o][1] <= t) { i = o; a = o + 1; } else s = o - 1; }
    if (i === B.z.length - 1 && t > B.z[i][B.z[i].length - 1] + 3) i = -1;   /* sondaki kısa dua metnimizde yok */
    if (i >= 0) for (z = B.z[i], k = 0; k + 2 < z.length && z[k + 2] <= t;) k++;
    if (i === sira && k === kelime) return;
    if (i !== sira) {
      var e = i >= 0 ? yer(B.z[i][0]) : null; sira = i; isaretle(e); KL = e ? kelimeler(e) : []; if (i >= 0 && KL.length !== B.z[i].length - 1) KL = [];
      cub.querySelector(".bl span").textContent = i < 0 ? "Sesli takip" : adi(i);
    }
    kelime = k; boya(KL[k] || null); goster();
  }
  function adi(i) {   /* yerin bağlı olduğu başlık; tekrarlanan zikirde kaçıncı olduğu */
    var v = B.z[i][0], n = 0, top = 0; B.z.forEach(function (z, j) { if (z[0] === v) { top++; if (j <= i) n++; } });
    var b = [].filter.call(document.querySelectorAll("#icerik .sure[data-v]"), function (x) { return +x.dataset.v < v; }).pop();
    return (b ? b.textContent.trim() : "İlk dualar") + (top > 1 ? " · " + n + " / " + top : "");
  }
  function git(i) { elle = 0; if (i < 0) i = 0; if (!hazir || i >= B.z.length) return; bas = B.z[i][1]; P.seekTo(Math.max(0, bas - .15), true); if (P.getPlayerState() !== 1) P.playVideo(); }
  function atla(y) {   /* tekrarlanan zikir tek yer sayılır */
    var v = sira < 0 ? 0 : B.z[sira][0], i; if (y > 0) i = B.z.findIndex(function (z) { return z[0] > v; });
    else { i = B.z.findIndex(function (z) { return z[0] === v; }); if (hazir && i >= 0 && P.getCurrentTime() - B.z[i][1] < 2) i = B.z.findIndex(function (z) { return z[0] === v - 1; }); }
    if (y < 0 || i >= 0) git(i);
  }

  function yukle() {
    if (window.YT && YT.Player) return Promise.resolve();
    return new Promise(function (tamam, ret) {
      var s = document.createElement("script"), sn = setTimeout(ret, 20000), on = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { clearTimeout(sn); if (on) on(); tamam(); };
      s.onerror = function () { clearTimeout(sn); s.remove(); ret(); }; s.src = "https://www.youtube.com/iframe_api"; document.head.appendChild(s);
    });
  }
  /* ses dosyası (yenilenince adresi değişir, eskisi telefondan silinir): önce telefondaki kopya; yoksa iner ve saklanır. YT.Player ile aynı adları taşır */
  function sesAl(ad, yuzde) {
    var depo = window.caches ? caches.open("hp-tesbihat").catch(function () { return null; }) : Promise.resolve(null);
    return depo.then(function (c) {
      return (c ? c.match(ad) : Promise.resolve()).then(function (y) {
        if (y) return y.blob();
        return fetch(ad).then(function (r) {
          if (!r.ok) throw 0; var top = +r.headers.get("content-length") || 0, tur = r.headers.get("content-type") || "audio/mpeg", al = 0, L = [];
          if (!r.body || !r.body.getReader) return r.blob();
          var o = r.body.getReader();
          return (function sira() { return o.read().then(function (x) { if (x.done) { if (top && al < top) throw 0; return new Blob(L, { type: tur }); } L.push(x.value); al += x.value.length; if (top) yuzde(Math.floor(al / top * 100)); return sira(); }); })();
        }).then(function (b) {
          if (c) c.put(ad, new Response(b, { headers: { "Content-Type": b.type } })).then(function () { return c.keys(); }).then(function (K) { K.forEach(function (k) { if (SESLER.indexOf(k.url) < 0) c.delete(k); }); }).catch(function () {});
          return b;
        });
      });
    });
  }
  function Ses(blob, bs, olay) {
    var a = new Audio(), u = URL.createObjectURL(blob), git = bs; a.preload = "auto"; a.src = u;
    a.addEventListener("loadedmetadata", function () { if (git) a.currentTime = git; git = 0; });
    ["play", "pause", "ended"].forEach(function (o) { a.addEventListener(o, olay.durum); }); a.addEventListener("error", function () { if (u) olay.hata(); });
    a.addEventListener("timeupdate", bak);   /* ekran kapalıyken saat yavaşlar, ses olayı sürer */
    this.getCurrentTime = function () { return git || a.currentTime; }; this.seekTo = function (t) { if (a.readyState) a.currentTime = t; else git = t; };
    this.getPlayerState = function () { return a.paused ? 2 : 1; }; this.pauseVideo = function () { a.pause(); };
    this.playVideo = function () { var p = a.play(); if (p) p.catch(function (e) { if (e && e.name === "NotAllowedError") yazi("Başlatmak için ▶ düğmesine dokunun"); }); };
    this.destroy = function () { a.pause(); var x = u; u = ""; a.removeAttribute("src"); a.load(); URL.revokeObjectURL(x); };
  }
  function kilitEkrani() {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    try {
      var m = navigator.mediaSession; m.metadata = new MediaMetadata({ title: document.title.split(" · ")[0], artist: B.kanal, album: "Namaz Tesbihatı" });
      m.setActionHandler("play", function () { if (hazir) P.playVideo(); }); m.setActionHandler("pause", function () { if (hazir) P.pauseVideo(); });
      m.setActionHandler("previoustrack", function () { atla(-1); }); m.setActionHandler("nexttrack", function () { atla(1); });
    } catch (e) {}
  }
  function kapat() {
    if (!cub) return; clearInterval(saat); saat = 0; try { if (P && P.destroy) P.destroy(); } catch (e) {}
    P = null; hazir = false; cub.remove(); cub = null; sira = kelime = -1; bas = 0; KL = []; isaretle(null); boya(null); kok.classList.remove("sesA", "tkY");
  }
  function ekrandaki() {
    var u = window.koUst ? koUst() : 100, L = document.querySelectorAll("#icerik > .sayfa .ay[data-v]");
    for (var i = 0; i < L.length; i++) if (+L[i].dataset.v % 1 === 0 && L[i].getBoundingClientRect().bottom > u + 12) return L[i];
    return null;
  }
  /* e verilmezse ekranın başındaki yerden */
  function basla(e) {
    if (kok.classList.contains("skA")) return yazi("Önce ses kaydını bitirin");
    e = e || ekrandaki(); if (!e) return; var v = Math.ceil(+e.dataset.v), i = B.z.findIndex(function (z) { return z[0] >= v; });
    if (i < 0) return;
    if (cub) return git(i);
    if (!B.ses && !navigator.onLine) return yazi("Dinlemek için internet gerekir");
    if (window.HPSes && HPSes.durum()) HPSes.bitir();
    var o = document.querySelector("#okKon.akar .oyna"); if (o) o.click();
    var kendi = cub = document.createElement("div"); cub.id = "takip"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Sesli takip");
    if (B.ses) { cub.className = "yalniz"; kok.classList.add("tkY"); }
    cub.innerHTML = (B.ses ? "" : '<div class="vd"><div></div></div>') + '<div class="sr"><button type="button" data-d="-1" aria-label="Önceki">' + S('<path d="M18 5v14L8 12zM5 5h2v14H5z"/>') + '</button>' + (B.ses ? '<button type="button" class="oy" data-d="oy" aria-label="Çal">' + OYNAT + "</button>" : "") + '<div class="bl"><span>' + (B.ses ? "Ses hazırlanıyor…" : "Video açılıyor…") + "</span><small>" + (B.ses ? "Kaynak: " : "YouTube · ") + B.kanal + '</small></div><button type="button" data-d="1" aria-label="Sonraki">' + S('<path d="M6 5v14l10-7zM17 5h2v14h-2z"/>') +
      '</button><button type="button" data-d="x" aria-label="Sesli takibi kapat">' + C('<path d="M6 6l12 12M18 6 6 18"/>') + "</button></div>";
    cub.onclick = function (ev) { ev.stopPropagation(); var b = ev.target.closest("button"); if (b) { if (b.dataset.d === "x") kapat(); else if (b.dataset.d === "oy") { if (hazir) { elle = 0; if (P.getPlayerState() === 1) P.pauseVideo(); else P.playVideo(); } } else atla(+b.dataset.d); } else if (ev.target.closest(".bl")) { elle = 0; goster(); } };
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (x) { cub.addEventListener(x, function (ev) { ev.stopPropagation(); }, { passive: true }); });   /* çubuğa dokunmak sayfayı çevirmesin */
    document.body.appendChild(cub); kok.classList.add("sesA"); elle = 0;
    var olmadi = function (t) { if (cub === kendi) { kapat(); yazi(t); } };
    var bs = i ? Math.max(0, B.z[i][1] - .15) : 0;
    if (B.ses) {
      sesAl(B.ses, function (y) { if (cub === kendi) cub.querySelector(".bl span").textContent = "Ses iniyor… %" + y; }).then(function (blob) {
        if (cub !== kendi) return;
        P = new Ses(blob, bs, { hata: function () { olmadi("Ses açılamadı"); }, durum: function () { if (cub !== kendi) return; var o = cub.querySelector(".oy"), c = hazir && P.getPlayerState() === 1; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : "Çal"); } });
        hazir = true; bas = i ? B.z[i][1] : 0; cub.querySelector(".bl span").textContent = "Sesli takip"; kilitEkrani(); if (!kok.classList.contains("skA")) P.playVideo(); saat = setInterval(bak, 150);
      }).catch(function () { olmadi("Ses inemedi. İnternet bağlantınızı denetleyin."); });
      return;
    }
    yukle().then(function () {
      if (cub !== kendi) return;
      bas = i ? B.z[i][1] : 0;
      P = new YT.Player(cub.querySelector(".vd > div"), {
        width: "100%", height: "100%", videoId: B.v, playerVars: { playsinline: 1, rel: 0, start: Math.floor(bs), hl: "tr" },
        events: {
          onReady: function () { if (cub !== kendi) return; hazir = true; cub.querySelector(".bl span").textContent = "Başlatmak için ▶ dokunun"; if (bs) P.seekTo(bs, true); P.playVideo(); saat = setInterval(bak, 150); },
          onError: function (x) { olmadi(x.data === 101 || x.data === 150 ? "Bu video artık burada açılmıyor" : "Video açılamadı. İnternet bağlantınızı denetleyin."); }
        }
      });
    }).catch(function () { olmadi("YouTube açılamadı. İnternet bağlantınızı denetleyin."); });
  }

  fetch("../evrad/tesbihat/video.json?v=1").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
    B = j[ts]; if (!B) return; SESLER = Object.keys(j).map(function (k) { return j[k].ses; }); var n = 0;
    (function kur() {   /* metin çizilince */
      var L = [].filter.call(document.querySelectorAll("#icerik > .sayfa .ay[data-v]"), function (x) { return +x.dataset.v % 1 === 0; });
      if (!L.length) { if (n++ < 60) setTimeout(kur, 300); return; } if (L.length !== B.n) return;
      bicim(); window.koDinle = { basla: basla, kapat: kapat };
      var kon = document.getElementById("okKon"), d = document.createElement("button"); d.type = "button"; d.className = "dnB"; d.setAttribute("aria-label", "Dinle");
      d.innerHTML = C('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14.5h3v5.5H5.5A1.5 1.5 0 0 1 4 18.5zM20 14.5h-3V20h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>') + "<span>Dinle</span>"; d.onclick = function (e) { e.stopPropagation(); basla(); };
      if (kon) kon.insertBefore(d, kon.firstChild);
      addEventListener("pagehide", kapat);
      new MutationObserver(function () { if (hazir && kok.classList.contains("skA")) P.pauseVideo(); }).observe(kok, { attributes: true, attributeFilter: ["class"] });   /* ses kaydına karışmasın */
    })();
  }).catch(function () {});
})();
