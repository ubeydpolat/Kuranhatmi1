/* Hatim Panoları – sesli okuma sayfadan sayfaya sürer (kitaptan çıkınca, başka bölüm açılınca durmaz).
   Her bölüm ayrı sayfa olduğu için ses sayfa değişirken kesilir; kaldığı yer yazılır, açılan sayfa oradan çalmaya devam eder.
   Kayıt sekmeye aittir (sessionStorage: hp_ses), uygulama kapanınca silinir:
     { k: kitap kodu, ad, s: sayfa, y: 1 ise s kitabın değil kaydın sayfasıdır (gösterilmez), b: kayıt klasörü, v: sürüm eki, g: kitabın geri adresi, t: saniye, c: çalıyor mu, z: yazıldığı an }
   Dinlenen yer ayrıca kitap başına telefonda kalır (localStorage rk_dinle_yer_<kitap>: { k: kitap kodu (Osmanlıcada "os"lu), s: kayıt, t: saniye, b: devam edilecek saniye, d: süre, z, o });
   dinleme kapatılsa da kitapta yeniden "Dinle" denince oradan sürer (dinle.js: sonYer).
   Kitabın kendi sayfasında sesi risale-oku/dinle.js yönetir (sahip); öbür sayfalarda sol kenarda yarı şeffaf küçük düğme çıkar:
   dokununca durdur / devam et, kitaba dön, kapat. Yukarı aşağı sürüklenir (hp_ses_yer).
   Telefon sesi dokunmadan başlatmazsa (iPhone) ilk dokunuşta devam eder.
   Ekran kapalıyken telefon interneti kesebilir: çalarken sonraki kayıtlar önceden indirilir (hazirla), yine de ses
   kesilirse oynatıcı kaldığı yerden kendiliğinden yeniden denenir (kopus). Hataya düşen oynatıcı play() ile düzelmez,
   kaydın yeniden yüklenmesi gerekir (tazele).
   10 dakikadan uzun aradan sonra ses tam kaldığı yerden değil, mana bölünmesin diye yakındaki (25 sn, beş satır kadar) paragraf
   ya da başlık başından, yakında yoksa cümle başından sürer (yakin). Son çaldığı an kayıtlarda o alanıdır.
   Telefona indirilen kayıtlar (oku/sesindir.js, Cache "hp-ses") internetten istenmeden oradan çalınır.
   Sayfa değişince ses sarsılmasın (2026-12-29): çalan kaydın kendisi Cache "hp-ses-gecis"te durur (yalnız bir kayıt, gecisYaz), açılan
   sayfa internete sormadan oradan sürdürür (gecisAl); hece tekrar edilmez, ses yumuşakça girer (yumusak). */
(function () {
  "use strict";
  if (window.top !== window || window.HPSes) return;
  var AD = "hp_ses", KOK = new URL("../", document.currentScript.src).href;   /* panolar/ */
  var oku = function () { try { var d = JSON.parse(sessionStorage.getItem(AD)); return d && d.k && d.s && d.b ? d : null; } catch (e) { return null; } };
  var LSg = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var d = null, a = null, sahip = false, giden = false, dug = null, kapanZ = 0, sonYaz = 0, bekleyen = false, liste = null;

  function yaz() {
    if (giden || !d || !a) return;
    var c = !a.paused || !!gecis; d.z = sonYaz = Date.now(); if (c || d.c) d.o = d.z;
    d.t = a.currentTime || 0; d.c = c;
    try { sessionStorage.setItem(AD, JSON.stringify(d)); } catch (e) {}
    yerYaz();
  }
  /* kitabın dinlenen son yeri. İlk 3 saniyede yazılmaz: yanlışlıkla açılan sayfa eski yeri silmesin */
  function yerYaz() {
    var t = d.t; if (t < 3 || a.error) return;
    var c = sahip && HPSes.cumle ? HPSes.cumle(t) : -1;   /* cümlenin başı (dinle.js bilir); uzaksa ya da bilinmiyorsa birkaç saniye geriden */
    try { localStorage.setItem("rk_dinle_yer_" + d.k.replace(/^os/, ""), JSON.stringify({ k: d.k, s: d.s, t: t, b: c >= 0 && t - c < 15 ? c : t - 3, d: a.duration || 0, z: d.z, o: d.o || d.z })); } catch (e) {}
  }
  function al() {
    if (a) return a;
    a = new Audio(); a.preload = "auto"; a.preservesPitch = true;
    ["play", "pause"].forEach(function (o) { a.addEventListener(o, function () { yaz(); ciz(); }); });
    a.addEventListener("timeupdate", function () { if (Date.now() - sonYaz > 1000) yaz(); if (dug && dug.classList.contains("acik") || HPSes.izle) ciz(); });
    a.addEventListener("timeupdate", function () { if (!a.paused && a.currentTime > 5 && Date.now() - hazZ > 15000) { hazZ = Date.now(); hazirla(); } });
    a.addEventListener("ended", function () { if (!sahip) sonraki(); });
    a.addEventListener("error", function () { if (d && a.error && !a.paused) kopus(); });
    a.addEventListener("waiting", function () { clearTimeout(takZ); takZ = setTimeout(function () { if (d && !a.paused && a.readyState < 3) kopus(); }, 20000); });   /* hata vermeden takılan bağlantı */
    a.addEventListener("playing", function () { clearTimeout(takZ); kopBitir(); gecisYaz(); });
    a.addEventListener("pause", function () { if (a.paused) { clearTimeout(takZ); kopBitir(); if (d && !giden && !a.ended) yakinHazir(d.k, d.s, d.v); } });
    return a;
  }
  function adres(x, n) { return x.b + (n || x.s) + ".mp3" + x.v; }

  /* ---- önceden indirilen kayıtlar: {adres: blob adresi} ---- */
  /* telefona indirilmiş kaydın dosyası; yoksa null. Kayıt sonradan yenilendiyse internet varken eskisi kullanılmaz */
  function sakli(u) {
    if (!window.caches || LSg("hp_ses_ind") !== "1") return Promise.resolve(null);
    var y = u.split("?"), m = /([a-z]+)\/(\d+)\.mp3$/.exec(y[0]);
    return caches.open("hp-ses").then(function (c) {
      return Promise.all([c.match(y[0]), c.match(KOK + "__ses/dizin.json").then(function (r) { return r ? r.json() : {}; })]);
    }).then(function (x) {
      var k = (x[1][m[1]] || {})[m[2]]; return x[0] && (!navigator.onLine || k && k[2] === "?" + y[1]) ? x[0].blob() : null;
    }).catch(function () { return null; });
  }
  /* ---- uzun aradan sonra paragraf başından ---- */
  var ARA = 6e5, YAKIN = 25, BASLIK = 8, YK = {}, SURER = null;   /* YK: {"kitap/kayıt": [kelime zamanları, önceki kayıt ya da 0, onun kelime zamanları]} */
  /* kelime zamanları; Osmanlıca kitap da Latincesinden (kayıt ortaktır). İnternet yoksa telefona indirilmiş olandan */
  function kelimeler(k, s, v) {
    var u = KOK + "risale-oku/ses/" + k + "/" + s + ".json";
    return getir(u + v).then(function (r) { if (!r.ok) throw 0; return r; }).catch(function () { return caches.open("hp-ses").then(function (c) { return c.match(u); }); })
      .then(function (r) { return r.json(); }).then(function (j) { return (j.k || []).filter(function (x) { return x.length < 7; }); });
  }
  /* yakin() dokunuş anında beklemeden cevap versin diye yerin kelime zamanlarını önceden alır (ses durunca, kitap ve Dinle penceresi açılınca) */
  function yakinHazir(k, s, v) {
    k = k.replace(/^os/, ""); var ad = k + "/" + s; if (YK[ad]) return Promise.resolve();
    return Promise.all([kelimeler(k, s, v), listeAl(), SURER || getir(KOK + "risale-oku/ses/surer.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return SURER = j; })]).then(function (x) {
      var o = (x[2][k] || []).indexOf(s) < 0 ? 0 : (x[1][k] || []).filter(function (n) { return n < s; }).pop() || 0;
      if (o && s - o > 2) o = 0;   /* aradaki sayfaların kaydı yok */
      return (o ? kelimeler(k, o, v) : Promise.resolve([])).then(function (e) { YK[ad] = [x[0], o, e]; });
    }).catch(function () {});
  }
  /* k kitabının s kaydında t. saniyede, en son o anında dinlendi. Ara uzunsa sürdürülecek yer {s, t}; kısaysa ya da veri inmediyse null */
  function yakin(k, s, t, o) {
    k = k.replace(/^os/, ""); var y = YK[k + "/" + s]; if (!y || !o || Date.now() - o < ARA) return null;
    var onceki = function (K, z) { var i = K.length - 1; while (i > 0 && K[i][3] > z + .01) i--; return i; };
    /* K'de i. kelimeden geriye, en çok sn saniye uzaktaki paragraf başı; ondan hemen önceki kısa satır (başlık, besmele) da alınır. Yoksa -1 */
    var bas = function (K, i, z, sn, yarim) {
      var g = {}, P = [], n = -1; K.forEach(function (x, j) { if (!g[x[0]]) { g[x[0]] = 1; if (j || !yarim) P.push(j); } });
      P = P.filter(function (j) { return j <= i && z - K[j][3] <= sn; });
      while (P.length) { var j = P.pop(); if (n >= 0 && K[n - 1][4] - K[j][3] > BASLIK) break; n = j; }
      return n;
    };
    var cumle = function (K, i) { while (i > 0 && K[i - 1][5] === K[i][5]) i--; return i; };
    var K = y[0]; if (!K.length) return null;
    var i = onceki(K, t), j = bas(K, i, t, YAKIN, y[1]); if (j >= 0) return { s: s, t: K[j][3] };
    var c = cumle(K, i), E = y[2];
    if (y[1] && E.length && t < YAKIN) {   /* sayfa, öncekinin cümlesiyle başlıyor */
      var son = E.length - 1, z = E[son][4]; j = bas(E, son, z, YAKIN - t, (SURER[k] || []).indexOf(y[1]) >= 0);
      if (j < 0 && !c && z - E[cumle(E, son)][3] <= YAKIN - t) j = cumle(E, son);
      if (j >= 0) return { s: y[1], t: E[j][3] };
    }
    return { s: s, t: t - K[c][3] <= YAKIN ? K[c][3] : t };
  }

  /* ---- sayfa değişirken ---- */
  var GEC = "hp-ses-gecis", gecis = null, gecYaz = "", sesZ = 0;   /* gecis: açılan sayfada kaydın telefondaki kopyası aranıyor */
  /* çalan kaydı sonraki sayfa için telefona koyar; telefona indirilmiş kitapta gerekmez */
  function gecisYaz() {
    if (!window.caches || !d) return; var u = adres(d); if (gecYaz === u) return; gecYaz = u;
    var bizde = !!HZ[u], olmadi = function () { if (gecYaz === u) gecYaz = ""; };
    caches.open(GEC).then(function (c) {
      return c.match(u).then(function (r) {
        if (r) return;
        return sakli(u).then(function (b) {
          if (b || !bizde && navigator.connection && navigator.connection.saveData) return;
          return getir(HZ[u] || u).then(function (y) { if (!y.ok) throw 0; return y.blob(); }).then(function (b) {
            if (gecYaz !== u) return;
            return c.put(u, new Response(b, { headers: { "Content-Type": "audio/mpeg" } })).then(function () { return c.keys(); }).then(function (L) { L.forEach(function (q) { if (q.url !== u && q.url !== gecYaz) c.delete(q); }); });
          });
        });
      });
    }).catch(olmadi);
  }
  function gecisAl(u) {
    if (!window.caches) return Promise.resolve(null);
    return caches.open(GEC).then(function (c) { return c.match(u); }).then(function (r) { return r ? r.blob() : sakli(u); }).catch(function () { return null; });
  }
  /* ses birden değil, onda bir saniyede açılır (iPhone ses düzeyini değiştirtmez, orada etkisizdir) */
  function yumusak() {
    var ac = function () { var b = Date.now(); clearInterval(sesZ); sesZ = setInterval(function () { var v = Math.min(1, (Date.now() - b) / 100); a.volume = v; if (v === 1) clearInterval(sesZ); }, 15); };
    a.volume = 0; a.addEventListener("playing", ac, { once: true });
  }
  function indirici() {
    return window.HPSesInd ? Promise.resolve(HPSesInd) : new Promise(function (ok, yok) {
      var s = document.createElement("script"); s.src = KOK + "oku/sesindir.js?v=20261227a"; s.onload = function () { ok(HPSesInd); }; s.onerror = yok; document.head.appendChild(s);
    });
  }
  if (LSg("hp_ses_ind") === "1") setTimeout(function () { indirici().catch(function () {}); }, 2500);
  var HZ = {}, ILERI = 3, hedef = 0, hazZ = 0, iniyor = false, takZ = 0;
  /* cevapsız kalan bağlantı sıradaki indirmeleri tutmasın */
  function getir(u) { var k = new AbortController(); setTimeout(function () { k.abort(); }, 90000); return fetch(u, { signal: k.signal }); }   /* biten isteğe etkisi yoktur */
  function listeAl() {
    return liste ? Promise.resolve(liste) : getir(KOK + "risale-oku/ses/liste.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return liste = j; });
  }
  function hazirla() {
    if (iniyor || !d) return; iniyor = true;
    var x = d, n = d.s, az = navigator.connection && navigator.connection.saveData;
    listeAl().then(function (j) {
      var L = j[x.k] || [], U = []; for (var i = 0, m = n; i < (az ? 1 : ILERI) && (m = sonrasi(L, m)); i++) U.push(adres(x, m));
      Object.keys(HZ).forEach(function (u) { if (U.indexOf(u) < 0 && HZ[u] !== a.src && !(d && u === adres(d))) { URL.revokeObjectURL(HZ[u]); delete HZ[u]; } });
      return U.reduce(function (p, u) {
        return p.then(function () {
          if (HZ[u] || d !== x) return;
          return sakli(u).then(function (b) { return b || getir(u).then(function (r) { if (!r.ok) throw 0; return r.blob(); }); }).then(function (b) { HZ[u] = URL.createObjectURL(b); });
        });
      }, Promise.resolve());
    }).catch(function () {}).then(function () { iniyor = false; });
  }
  /* kaydı oynatıcıya koyar: önceden indiyse telefondaki kopya, yoksa internetten. t: başlayacağı saniye */
  function yukle(u, t) {
    gecis = null; clearInterval(sesZ); a.volume = 1;
    a.src = HZ[u] || u;
    /* telefona indirilmişse bir an sonra oradakine geçilir (dokunuş beklemeden değerlendirilsin diye önce adres konur) */
    if (!HZ[u]) sakli(u).then(function (b) {
      if (!b || a.src !== u || !d) return;
      if (!HZ[u]) HZ[u] = URL.createObjectURL(b);
      var c = !a.paused; yukle(u, a.currentTime || t || 0); if (c) baslat().catch(function () {});
    });
    if (!t) return;
    var k = a.src; hedef = a.currentTime = t;
    a.addEventListener("loadedmetadata", function () { if (a.src === k && a.currentTime < hedef - 1) a.currentTime = hedef; }, { once: true });
  }
  function tazele() { yukle(adres(d), a.currentTime || 0); }

  /* ---- internet kesilince ---- */
  var kop = null, BEKLE = [1, 3, 6, 12, 20, 30];   /* saniye; sonrası hep 30, en çok 15 dakika */
  function kopus() {
    if (!kop) kop = { n: 0, z: 0, ilk: Date.now() }; else if (kop.n === 1 && HPSes.haber) HPSes.haber("kop");   /* ilk denemede telefondaki kopya bulunabilir, hemen haber verilmez */
    clearTimeout(kop.z);
    if (Date.now() - kop.ilk > 9e5) { a.pause(); kopBitir(); return; }
    kop.z = setTimeout(dene, 1000 * BEKLE[Math.min(kop.n++, BEKLE.length - 1)]); ciz();
  }
  function dene() { if (!kop || !d || a.paused) return; clearTimeout(kop.z); tazele(); baslat().catch(function () {}); }
  function kopBitir() { if (!kop) return; clearTimeout(kop.z); kop = null; ciz(); }
  addEventListener("online", dene);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) dene(); });

  function baslat() {
    if (a.error && d) tazele();
    if (d && a.paused && a.currentTime) {
      var y = yakin(d.k, d.s, a.currentTime, d.o); d.o = Date.now();
      if (y && y.s === d.s) hedef = a.currentTime = y.t;
      else if (y && sahip) { if (HPSes.gec) { HPSes.gec(y.s, y.t); return Promise.resolve(); } }   /* öbür kaydı dinle.js koyar ve başlatır */
      else if (y) { d.s = y.s; yukle(adres(d), y.t); kilitEkrani(); }
    }
    a.playbackRate = +LSg("rk_ses_hiz") || 1;
    return a.play() || Promise.resolve();
  }
  function cal() {
    if (gecis) return;   /* birazdan kendiliğinden başlayacak */
    var p = baslat(); if (p) p.then(function () { bekleyen = false; }, function (e) { if (e && e.name === "NotAllowedError") bekleyen = true; ciz(); });
  }
  /* n'den sonra çalınacak kayıt; bazı kitaplarda bir iki sayfa numarası atlanır (Asâ-yı Mûsâ'da 8, 10, 98; Emirdağ'da 289-290, 375-376) */
  function sonrasi(L, n) { for (var i = 1; i < 4; i++) if (L.indexOf(n + i) >= 0) return n + i; return 0; }
  /* sayfa bitince kitabın sesi olan sonraki sayfası; yoksa dinleme biter */
  function sonraki() {
    var x = d;
    listeAl().then(function (j) {
      if (sahip || d !== x) return;
      var n = sonrasi(j[d.k] || [], d.s);
      if (!n) { bitir(); return; }
      var e = ((j.ek || {})[d.k.replace(/^os/, "")] || {})[n], bas = e && Math.abs((a.duration || 0) - e[0]) < 1 ? e[1] : 0;   /* cümlenin devamı önceki kaydın sonunda okundu (dinle.js: ekBas) */
      d.s = n; yukle(adres(d), bas); cal(); kilitEkrani(); ciz();
    }).catch(function () { ciz(); });
  }
  function kilitEkrani() {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    try {
      var m = navigator.mediaSession; m.metadata = new MediaMetadata({ title: d.ad + (d.y ? "" : " · Sayfa " + d.s), artist: "Sesli okuma (yapay ses)" });
      m.setActionHandler("play", cal); m.setActionHandler("pause", function () { a.pause(); });
      m.setActionHandler("previoustrack", null); m.setActionHandler("nexttrack", null);
    } catch (e) {}
  }
  function bitir() {
    if (d && a && a.currentTime) yaz();   /* bırakılan yer hatırlansın (yerYaz) */
    d = null; gecis = null; bekleyen = false; clearTimeout(takZ); kopBitir(); try { sessionStorage.removeItem(AD); } catch (e) {}
    if (a) { a.pause(); a.removeAttribute("src"); a.load(); }
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (e) {}
    ciz();
  }

  function kitaba() { if (!d) return; window.rkGidiyor = window.hpGidiyor = true; location.href = KOK + "risale-oku/?k=" + encodeURIComponent(d.k) + (d.y ? "" : "&s=" + d.s) + "&dn=1&geri=" + encodeURIComponent(d.g || KOK + "oku/"); }
  /* ---- kenardaki düğme ---- */
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var KULAK = S('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14.5h3v5.5H5.5A1.5 1.5 0 0 1 4 18.5zM20 14.5h-3V20h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>'), OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1);
  var dk = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
  function kur() {
    var st = document.createElement("style");
    st.textContent = "#hpSes{--z:#fbf0d6;--y:#245e4a;color:var(--y);position:fixed;left:0;bottom:26%;z-index:9999;height:56px;display:flex;align-items:center;font:600 14px/1.25 system-ui,sans-serif;direction:ltr;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}#hpSes[hidden]{display:none}:root[data-theme=dark] #hpSes{--z:#3f4648;--y:#f3d68a}" +
      "#hpSes button{flex:none;display:grid;place-items:center;margin:0;padding:0;border:0;background:none;color:inherit;cursor:pointer}" +
      "#hpSes .tt{width:36px;height:56px;justify-items:start;opacity:.55}#hpSes .tt i{display:grid;place-items:center;box-sizing:border-box;width:28px;height:46px;border-radius:0 14px 14px 0;border:1.5px solid #d9ad3f;border-left:0;background:var(--z)}#hpSes.cal .tt i{background:#d9ad3f;color:#1d2a24}#hpSes .tt:focus-visible{opacity:1}" +
      "#hpSes .pn{display:none;align-items:center;gap:2px;max-width:calc(100vw - 16px);box-sizing:border-box;padding:5px 4px 5px 6px;border-radius:0 28px 28px 0;border:1.5px solid #d9ad3f;border-left:0;background:var(--z);box-shadow:0 3px 14px rgba(0,0,0,.35)}#hpSes.acik .pn{display:flex}#hpSes.acik .tt{display:none}" +
      "#hpSes .pn button{width:44px;height:44px;border-radius:50%}#hpSes .pn .oy{background:#c9a24a;color:#1d2a24}#hpSes .yz{min-width:0;padding:0 8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#hpSes .yz small{display:block;font-weight:500;font-size:12px;opacity:.85;font-variant-numeric:tabular-nums}" +
      "@media(max-height:500px){#hpSes{bottom:12px!important}}@media print{#hpSes{display:none}}";
    document.head.appendChild(st);
    dug = document.createElement("div"); dug.id = "hpSes"; dug.hidden = true; dug.setAttribute("role", "group"); dug.setAttribute("aria-label", "Sesli okuma");
    dug.innerHTML = '<button type="button" class="tt" aria-label="Sesli okuma: aç"><i>' + KULAK + '</i></button><div class="pn"><button type="button" class="oy"></button><div class="yz"><span></span><small></small></div><button type="button" class="kt" aria-label="Kitaba dön">' +
      S('<path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.5 0 6.5.5 8.5 2 2-1.5 5-2 8.5-2V4.5C17 4.5 14 5 12 6.5zM12 6.5V20"/>') + '</button><button type="button" class="kp" aria-label="Dinlemeyi kapat">' + S('<path d="M6 6l12 12M18 6 6 18"/>') + "</button></div>";
    var yer = parseFloat(LSg("hp_ses_yer")); if (yer >= 6 && yer <= 85) dug.style.bottom = yer + "%";
    var y0 = null, alt0 = 0, surdu = false;
    dug.addEventListener("pointerdown", function (e) { y0 = e.clientY; alt0 = innerHeight - dug.getBoundingClientRect().bottom; surdu = false; });
    addEventListener("pointermove", function (e) {
      if (y0 === null || !surdu && Math.abs(e.clientY - y0) < 8) return; surdu = true;
      dug.style.bottom = Math.max(6, Math.min(85, 100 * (alt0 + y0 - e.clientY) / innerHeight)) + "%";
    }, true);
    ["pointerup", "pointercancel"].forEach(function (o) { addEventListener(o, function () {
      if (y0 !== null && surdu) try { localStorage.setItem("hp_ses_yer", String(parseFloat(dug.style.bottom))); } catch (e) {}
      y0 = null;
    }, true); });
    dug.addEventListener("click", function (e) {
      e.stopPropagation(); if (surdu) { surdu = false; return; }
      var b = e.target.closest("button"); ac(true); if (!b || !d) return;
      if (b.className === "oy") { if (a.paused) cal(); else a.pause(); }
      else if (b.className === "kp") bitir();
      else if (b.className === "kt") kitaba();
    });
    /* düğmeye dokunmak sayfayı çevirmesin, kaydırmasın */
    ["touchstart", "touchmove", "touchend", "pointerdown", "mousedown"].forEach(function (o) { dug.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(dug); ciz();
  }
  function ac(v) { dug.classList.toggle("acik", v); clearTimeout(kapanZ); if (v) kapanZ = setTimeout(function () { ac(false); }, 6000); ciz(); }
  var buKitap = function () { return d && /\/risale-oku\//.test(location.pathname) && new URLSearchParams(location.search).get("k") === d.k; }, acilis = Date.now();
  function ciz() {
    if (HPSes.izle) HPSes.izle();
    if (!dug) return;
    dug.hidden = !d || sahip || buKitap() && Date.now() - acilis < 8000;   /* kitabın kendi sayfası açılıyorsa çubuğu birazdan dinle.js çıkarır */
    if (dug.hidden) { if (!d || sahip) dug.classList.remove("acik"); return; }
    var c = !a.paused || !!gecis, o = dug.querySelector(".oy"); dug.classList.toggle("cal", c);
    if (dug._c !== c) { dug._c = c; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : "Devam et"); }
    dug.querySelector(".yz span").textContent = d.ad + (d.y ? "" : " · s. " + d.s);
    dug.querySelector(".yz small").textContent = kop ? "İnternet bekleniyor" : dk(a.currentTime) + (a.duration ? " / " + dk(a.duration) : "");
  }

  /* ---- açılan sayfada kaldığı yerden ---- */
  function devam() {
    var x = oku(); acilis = Date.now(); sahip = false;
    if (!x) { d = null; if (a) { a.pause(); a.removeAttribute("src"); a.load(); } if (HPSes.donus) HPSes.donus(null); ciz(); return; }
    d = x; al(); var t = Math.max(0, (x.t || 0) - (x.c ? .1 : 0)), u = adres(x), hazir = !a.error && a.src && (a.src === u || a.src === HZ[u]);
    var surer = x.c && Date.now() - (x.z || 0) < 9e5;   /* 15 dakikadan uzun ara verildiyse kendiliğinden başlamaz */
    if (!surer) { x.c = false; yakinHazir(x.k, x.s, x.v); }
    kilitEkrani();
    if (hazir || HZ[u] || !surer) {
      if (hazir) a.currentTime = t; else yukle(u, t);
      if (surer) { yumusak(); cal(); }
    } else {
      /* önce telefondaki kopya aranır (çok kısa sürer); yoksa ya da gecikirse internetten */
      var g = gecis = {}, basla = function (b) {
        if (gecis !== g || d !== x) return;
        if (b && !HZ[u]) HZ[u] = URL.createObjectURL(b);
        yukle(u, t); yumusak(); cal(); ciz();
      };
      a.currentTime = t; gecisAl(u).then(basla); setTimeout(basla, 1500);
    }
    if (HPSes.donus) HPSes.donus(d);
    ciz(); setTimeout(ciz, 8100);
  }
  window.HPSes = {
    al: al,
    yukle: yukle,     /* dinle.js kaydı bununla koyar, */
    baslat: baslat,   /* bununla başlatır (play() sözünü döndürür) */
    indirici: indirici,   /* oku/sesindir.js (gerekince yüklenir) */
    cumle: null,      /* saniye → o an okunan cümlenin başladığı saniye, bilinmiyorsa -1 (dinle.js koyar) */
    gec: null,        /* (kayıt, saniye): uzun aradan sonra önceki kayda dönülecek (dinle.js koyar) */
    yakin: yakin, yakinHazir: yakinHazir,
    yerSecildi: function () { if (d) d.o = Date.now(); },   /* ses dururken okuyucu yer seçti: geriye alınmaz */
    haber: null,      /* "kop": internet kesildi, kendiliğinden yeniden denenecek (dinle.js koyar) */
    /* dinle.js: ses artık kitabın çubuğundan yönetilir. x: { k, ad, s, b, v, g } (verilmezse süren kayıt devralınır) */
    sahiplen: function (x) { sahip = true; bekleyen = false; if (x) { d = x; yaz(); } ciz(); },
    durum: function () { return d; },
    bekler: function () { return bekleyen || !!gecis; },   /* telefon sesi engelledi, ilk dokunuşta sürecek */
    bitir: bitir,
    /* ana ekrandaki Dinle penceresi (oku/dinlesec.js): kitap açılmadan çalar. x: { k, ad, s, y, b, v, g }, t: saniye */
    dinlet: function (x, t) { if (d && a) yaz(); al(); kopBitir(); sahip = false; d = x; d.t = t; yukle(adres(d), t); cal(); kilitEkrani(); ciz(); },
    cevir: function () { if (d) { if (a.paused) cal(); else a.pause(); } },
    kitaba: kitaba,
    sonrasi: sonrasi,
    kopuk: function () { return !!kop; },
    izle: null,   /* ses başlayınca, durunca, ilerleyince çağrılır (dinlesec.js koyar) */
    donus: null   /* geri tuşuyla önbellekten açılan kitap sayfasında çağrılır (dinle.js koyar) */
  };
  addEventListener("pagehide", function () {
    if (d && a && a.paused && !a.currentTime && !bekleyen && !gecis) { d = null; try { sessionStorage.removeItem(AD); } catch (e) {} }   /* kayıt sonuna kadar dinlenmiş */
    yaz(); giden = true; if (a) a.pause();
  });
  addEventListener("pageshow", function (e) { giden = false; if (e.persisted) devam(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden && !giden && a && !sahip && LSg("rk_ses_arka") === "0") a.pause(); });
  addEventListener("click", function (e) { if (bekleyen && d && a.paused && !(e.target.closest && e.target.closest("#hpSes,#dinle"))) { bekleyen = false; cal(); } }, true);
  if (oku()) devam();
  if (document.body) kur(); else document.addEventListener("DOMContentLoaded", kur);
})();
