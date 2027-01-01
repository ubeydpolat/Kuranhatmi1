/* Kur'an: Mahmûd Halîl el-Husarî'nin ve Bender Belîle'nin sesinden dinleme (2026-12-29 ve 30, kullanıcı istedi).
   Cüz okuma, kitap olarak okuma, kişinin hatim yerleri ve şahsî hatimde çıkar (index.html: koAyet varsa); Hizbü'l-Hakaik ve Tesbihat'ta yoktur.
   Hizbü'l-Kur'an'da da vardır (2027-01-01, kullanıcı istedi): yalnız o bölümde yazılı ayetler okunur, aradakiler atlanır. Dört yerde ayetin bir parçası yazılıdır
   (PARCA): kelime zamanları API'den sorulup yalnız o parça çalınır, alınamazsa ayetin tamamı. Belîle'nin kelime zamanları olmadığı için bu dört parçayı orada da Husarî okur.
   Ses Quran Foundation'ın adresinden doğrudan çalınır. Şartları (api-docs.quran.foundation/legal/developer-terms): kayıt bizde saklanmaz,
   başka yere konmaz, yapay zekâ eğitiminde ve ölçümünde kullanılmaz; kurumun ve hafızın adı yazılır.
   Husarî'de her ayet ayrı kayıttır (sûre 3 hane + ayet 3 hane .mp3). Çalan ayetin .ay parçası (data-v = sûre*1000 + ayet) renklenir;
   besmele satırı (…0.5) Fâtiha'nın ilk ayetinin kaydıyla okunur.
   Belîle'de her sûre tek kayıttır (sure: 1): kaydın adresi ve ayetlerin başlayıp bittiği anlar API'den sorulur (zaman), yalnız sayfa açıkken bellekte durur.
   Besmele ilk ayetin süresinin içindedir; besmele satırı ayrı durak sayılmaz, ilk ayetle birlikte renklenir.
   Seçilen okuyuş: localStorage ko_hafiz ("tertil" | "muallim" | "belile"). Hız: ko_ses_hiz, kitaplarınkinden (rk_ses_hiz) ayrıdır (2027-01-01, kullanıcı istedi). Kur'an sayfasından çıkınca ses durur.
   Çubuktaki durdur: ayetin sonuna en çok YAKIN saniye kaldıysa ayet bitince durur, sıradaki ayette bekler; ikinci dokunuş hemen durdurur (2027-01-01, kullanıcı istedi).
   Kilit ekranındaki durdur hemen durur: kulaklık çıkınca telefon da onu çağırır, ses dışarıdan sürmesin. */
(function () {
  "use strict";
  var A = window.koAyet || (window.koEv && koEv.tur === "hizbk" ? { ad: koEv.ad } : null); if (!A && !window.koEv || window.top !== window && !document.body) return;
  var KOK = "https://mirrors.quranicaudio.com/everyayah/", API = "https://api.quran.com/api/v4/";
  var OKUYUS = {
    tertil: { kl: "Husary_64kbps/", id: 6, kisa: "Husarî", tam: "Mahmûd Halîl el-Husarî", ad: "Husarî · Tertil", ac: "Hatim okuyuşu" },
    muallim: { kl: "Husary_Muallim_128kbps/", id: 12, kisa: "Husarî", tam: "Mahmûd Halîl el-Husarî", ad: "Husarî · Muallim", ac: "Öğretmek için okunmuş kayıt" },
    belile: { sure: 1, id: 160, kisa: "Belîle", tam: "Bender Belîle", ad: "Bender Belîle", ac: "Mescid-i Haram imamı" }
  };
  var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var HIZ = [0.7, 0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.75, 2], hiz = function () { var v = +al("ko_ses_hiz"); return HIZ.indexOf(v) >= 0 ? v : 1; };
  /* defaultPlaybackRate: kayıt değişince (sıradaki ayet) telefon hızı ona döndürür */
  var hizla = function () { if (a) a.defaultPlaybackRate = a.playbackRate = hiz(); };
  var okuyus = function () { return OKUYUS[al("ko_hafiz")] || OKUYUS.tertil; };
  /* Hizbü'l-Kur'an'da yalnız bir parçası yazılı ayetler: [ilk, son kelime], 0: ayetin sonuna kadar (veri/hizbk.json'daki "F" satırları) */
  var PARCA = window.koEv ? { 3019: [1, 5], 5015: [17, 0], 39017: [11, 0], 41047: [1, 18] } : {};
  /* ayeti okuyan: Belîle'de parçalar Husarî'den */
  var okuyan = function (v) { var o = okuyus(); return o.sure && PARCA[v] ? OKUYUS.tertil : o; };
  var P = null;   /* çalan parçanın [başı, sonu]; sonu 0: kaydın sonu */
  var a = null, on = null, cub = null, simdi = null, elle = 0, bek = 0, kare = 0, denendi = "", biter = false, YAKIN = 10, Z = null, istek = 0, son = 0;   /* Z: çalan sûrenin zamanları (yalnız sûre kaydında), son: ayet bitince durup atlamak için kurulan saat; simdi: çalan ayetin .ay parçası; denendi: adresi API'den yeniden sorulan kayıt */
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1);

  var st = document.createElement("style");
  st.textContent = "#okKon .dnB{display:inline-flex;align-items:center;gap:4px;padding:8px 11px 8px 9px;background:#c9a24a;color:#1d2a24}#okKon .dnB svg{width:18px;height:18px}#okKon.akar .dnB{display:none}@media (max-width:359px){#okKon .dnB span{display:none}#okKon .dnB{padding:8px 10px}}" +
    ".ay.hfz{background:rgba(217,173,63,.34);border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}.hk .hfz{background:none}:root[data-theme=dark] .ay.hfz{background:rgba(233,190,84,.3)}:root[data-theme=dark] .hk .hfz{background:none}" +
    "#dinle{--z:#fbf0d6;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;box-sizing:border-box;width:min(400px,calc(100vw - 20px));overflow:hidden;border-radius:18px;border:1.5px solid #d9ad3f;background:var(--z);color:var(--dY,#245e4a);box-shadow:0 4px 16px rgba(0,0,0,.35);touch-action:none;-webkit-user-select:none;user-select:none;direction:ltr}" +
    ":root[data-theme=dark] #dinle{--z:#36493a}#dinle .sr{display:flex;align-items:center;gap:0;padding:5px 5px}#dinle button{flex:none;display:grid;place-items:center;width:40px;height:42px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}#dinle button:active{background:rgba(217,173,63,.3)}" +
    "#dinle .hzA{align-content:center;gap:1px}#dinle .hzA svg{width:19px;height:19px}#dinle .hzA i{font:700 .68rem/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}#dinle .oy{width:42px;background:#c9a24a;color:#1d2a24}#dinle .oy.bek{opacity:.55}#dinle .oy.bit{animation:dnBit 1.1s ease-in-out infinite}@keyframes dnBit{50%{opacity:.4}}#dinle .bl{flex:1;min-width:0;text-align:center;font:700 .92rem/1.25 system-ui,sans-serif;cursor:pointer}#dinle .bl span,#dinle .bl small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#dinle .bl small{font-weight:500;font-size:.7rem;opacity:.85}" +
    /* ekran sadeleşince (üst başlık gizlenince) yalnız durdur düğmesi kalır */
    "html.oto #dinle.cal{width:44px;left:auto;right:calc(12px + env(safe-area-inset-right));transform:none;border-radius:50%;opacity:.8}html.oto #dinle.cal .gz{display:none}html.oto #dinle.cal .sr{padding:4px}html.oto #dinle.cal .oy{width:36px;height:36px}" +
    ".dnH{display:flex;align-items:center;gap:8px;margin:0 0 16px}.dnH b{flex:1;text-align:center;font-size:1.1rem}.dnH button{flex:0 0 64px;min-height:46px;border:1.5px solid #c9a24a;border-radius:12px;background:none;color:inherit;font:700 1.3rem/1 system-ui,sans-serif;cursor:pointer}.dnH button:disabled{opacity:.35}" +
    "html.sesA #okKon,html.skA #okKon .dnB{display:none}html.sesA .ipucu{bottom:calc(80px + env(safe-area-inset-bottom))}@media print{#dinle{display:none}}";
  document.head.appendChild(st);

  /* ---------- ayetler ---------- */
  function liste() { return [].filter.call(document.querySelectorAll("#icerik > .sayfa .ay[data-v]"), function (e) { var v = +e.dataset.v % 1000; return v && !(v < 1 && okuyus().sure) && !e.classList.contains("ek"); }); }
  /* sıradaki (y > 0) ya da önceki ayet; e sayfadan kaldırıldıysa numarasına göre */
  function komsu(e, y) {
    var L = liste(), i = L.indexOf(e), v = +e.dataset.v; if (i >= 0) return L[i + y] || null;
    L = L.filter(function (x) { return y > 0 ? +x.dataset.v > v : +x.dataset.v < v; }); return (y > 0 ? L[0] : L[L.length - 1]) || null;
  }
  function dosya(v) { var u = function (n) { return ("00" + n).slice(-3); }; return v % 1 ? "001001" : u(Math.floor(v / 1000)) + u(v % 1000); }
  function adres(v) { return KOK + okuyan(v).kl + dosya(v) + ".mp3"; }
  function ekrandaki() {
    var ust = window.koUst ? koUst() : 100, L = liste();
    for (var i = 0; i < L.length; i++) if (L[i].getBoundingClientRect().bottom > ust + 12) return L[i];
    return null;
  }

  /* ---------- sûre kaydı ---------- */
  var ZM = {};
  function zaman(s, id) {
    var k = (id || okuyus().id) + "/" + s;
    return ZM[k] || (ZM[k] = fetch(API + "chapter_recitations/" + k + "?segments=true").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var T = {}; j.audio_file.timestamps.forEach(function (t) { T[+t.verse_key.split(":")[1]] = [t.timestamp_from / 1000, t.timestamp_to / 1000]; });
      return { s: s, u: j.audio_file.audio_url, T: T };
    }).catch(function (e) { delete ZM[k]; throw e; }));
  }
  /* ayetin yazılı parçasının kayıttaki [başı, sonu] */
  var PZ = {};
  function parca(v) {
    var o = okuyan(v), k = o.id + "/by_ayah/" + Math.floor(v / 1000) + ":" + v % 1000, w = PARCA[v];
    return PZ[k] || (PZ[k] = fetch(API + "recitations/" + k + "?fields=segments").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      var K = {}; j.audio_files[0].segments.forEach(function (g) { K[g[1]] = [g[2] / 1000, g[3] / 1000]; });
      var b = K[w[0]], s = K[w[1]], on = K[w[0] - 1], ar = K[w[1] + 1]; if (!b || w[1] && !(s && ar)) throw 0;
      return [on ? Math.max(on[1], b[0] - .3) : 0, w[1] ? Math.min(ar[0] - .1, s[1] + .5) : 0];   /* parçaların kesildiği yerde okuyan durur: araya sessizlik düşer */
    }).catch(function (e) { delete PZ[k]; throw e; }));
  }
  /* sûre kaydında çalan ayetin ya da çalan parçanın [başı, sonu]; ayet ayet kayıtta yoktur */
  function aralik() { if (P) return [P[0], P[1] || a.duration]; var v = simdi && +simdi.dataset.v; return Z && Math.floor(v / 1000) === Z.s && Z.T[v % 1000] || null; }
  function gecen() { var r = aralik(); return Math.max(0, a.currentTime - (r ? r[0] : 0)); }
  function oran() { var r = aralik(), d = r ? r[1] - r[0] : a.duration; return d ? Math.min(1, gecen() / d) : 0; }
  /* kayıt sıradaki ayete geçtiyse renk de geçer; sıradaki ayet bu okumada yoksa (yerin sonu) durulur ya da oradaki ayete atlanır */
  function sirala() {
    var r = aralik(); clearTimeout(son); if (!r || a.paused || a.seeking) return;
    var kalan = r[1] - a.currentTime, v = +simdi.dataset.v; if (P ? !P[1] : !Z.T[v % 1000 + 1]) return;   /* sûrenin son ayeti, ayetin son parçası: kayıt bitince geçilir */
    if (kalan > .02) { if (kalan < .5) son = setTimeout(sirala, kalan * 1000 / (a.playbackRate || 1)); return; }
    if (biter) { dur(); ilerle(0, true); return; }
    var e = komsu(simdi, 1);
    if (e && !P && +e.dataset.v === v + 1 && !PARCA[v + 1]) { simdi = e; elde(); sirala(); }
    else if (e) ayet(e); else if (!(A.ekle && A.ekle())) { dur(); ilerle(99); }
  }
  /* ---------- ekranda takip ---------- */
  function isaretle(e) {
    var b = e && okuyus().sure && +e.dataset.v % 1000 === 1 ? document.querySelector('#icerik > .sayfa .ay[data-v="' + (+e.dataset.v - .5) + '"]') : null;
    [].forEach.call(document.querySelectorAll(".ay.hfz"), function (x) { if (x !== e && x !== b) x.classList.remove("hfz"); }); [e, b].forEach(function (x) { if (x) x.classList.add("hfz"); });
  }
  /* Okunan satır ekrandan çıkınca sayfa kayar. Uzun ayette satır, geçen süreden tahmin edilir. Okuyucu kendisi gezinirken 6 sn beklenir */
  function goster(e, gec, alt) {   /* e, gec (0-1), alt (alttaki çubuğun boyu): Ezber modu (oku/ezberle.js) verir */
    e = e || simdi; if (!e || !e.isConnected || Date.now() - elle < 6000 || document.querySelector(".perde, .silS, .tkrMod") || window.koBos && !koBos()) return;
    var R = [].filter.call(e.getClientRects(), function (r) { return r.width > 2; }); if (!R.length) return;
    var top = 0, r = R[0]; if (gec == null) gec = oran(); R.forEach(function (x) { top += x.width; });
    for (var i = 0, t = 0; i < R.length; i++) { t += R[i].width; r = R[i]; if (t >= gec * top) break; }
    var ust = window.koUst ? koUst() : 100, tam = document.documentElement.classList.contains("tamS"), sf = e.closest(".sayfa");
    if (tam) {
      if (r.top >= 0 && r.bottom <= innerHeight + 2) return;
      scrollTo(0, Math.max(0, scrollY + (sf.offsetHeight <= innerHeight + 2 ? sf.getBoundingClientRect().top : r.top - ust))); if (window.koOturt) koOturt(true);
    } else if (r.top < ust - 4 || r.bottom > innerHeight - (alt || 84))
      scrollTo({ top: Math.max(0, scrollY + r.top - ust - 12), behavior: document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  ["touchmove", "wheel"].forEach(function (o) { addEventListener(o, function () { elle = Date.now(); }, { passive: true }); });

  /* ---------- çubuk ---------- */
  function cubuk() {
    if (cub) return;
    cub = document.createElement("div"); cub.id = "dinle"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Kur'an dinleme");
    cub.innerHTML = '<div class="sr"><button type="button" class="gz hzA" data-d="ay" aria-label="Okuma hızı ve okuyan">' + S('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>') +
      '<i></i></button><button type="button" class="gz" data-d="-1" aria-label="Önceki ayet">' + S('<path d="M18 5v14L8 12zM5 5h2v14H5z"/>', 1) + '</button><button type="button" class="oy" data-d="oy"></button><button type="button" class="gz" data-d="1" aria-label="Sonraki ayet">' + S('<path d="M6 5v14l10-7zM17 5h2v14h-2z"/>', 1) +
      '</button><div class="bl gz"><span></span><small></small></div><button type="button" class="gz" data-d="x" aria-label="Dinlemeyi kapat">' + S('<path d="M6 6l12 12M18 6 6 18"/>') + "</button></div>";
    cub.onclick = function (e) {
      e.stopPropagation(); var b = e.target.closest("button"), d = b && b.dataset.d;
      if (!b) { if (e.target.closest(".bl")) { elle = 0; goster(); } }
      else if (d === "oy") { if (a.paused) { elle = 0; surdur(); goster(); } else bitirDur(); }
      else if (d === "x") kapat(); else if (d === "ay") ayar(); else atla(+d);
    };
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { cub.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });   /* çubuğa dokunmak sayfayı çevirmesin */
    document.body.appendChild(cub); document.documentElement.classList.add("sesA"); yaz();
  }
  function yaz() {
    if (!cub) return; cub.querySelector(".hzA i").textContent = String(hiz()).replace(".", ",") + "×"; var c = !a.paused || !!bek, o = cub.querySelector(".oy");
    if (cub._c !== c) { cub._c = c; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : "Devam et"); cub.classList.toggle("cal", c); }
    o.classList.toggle("bit", biter); cub.querySelector(".bl small").textContent = biter ? "Ayet bitince duracak" : (simdi ? okuyan(+simdi.dataset.v) : okuyus()).kisa + " · quran.com";
    if (simdi) cub.querySelector(".bl span").textContent = +simdi.dataset.v % 1 ? "Besmele" : A.ad(+simdi.dataset.v);
  }
  function ayar() {
    var d = document.createElement("div"), s = okuyus(); d.className = "perde";
    d.innerHTML = '<div class="kutu imenu"><h3>Okuma hızı</h3><div class="dnH"><button type="button" data-h="-1" aria-label="Yavaşlat">−</button><b aria-live="polite"></b><button type="button" data-h="1" aria-label="Hızlandır">+</button></div><h3>Kimden dinlensin?</h3>' + Object.keys(OKUYUS).map(function (k) { var o = OKUYUS[k]; return '<button class="d' + (o === s ? "" : " acik") + '" type="button" data-o="' + k + '" aria-pressed="' + (o === s) + '">' + (o === s ? "✓ " : "") + o.ad + '<br><small style="font-weight:500">' + o.ac + "</small></button>"; }).join("") +
      '<p style="text-align:center;margin:8px 0 0;color:var(--soft);font-size:.86rem">Kaynak: Quran Foundation (quran.com)</p></div>';
    var boya = function () { var i = HIZ.indexOf(hiz()), B = d.querySelectorAll("[data-h]"); d.querySelector(".dnH b").textContent = hiz() === 1 ? "Normal" : String(hiz()).replace(".", ",") + " kat"; B[0].disabled = !i; B[1].disabled = i === HIZ.length - 1; };
    d.onclick = function (e) {
      var b = e.target.closest("button"); if (e.target === d) return d.remove(); if (!b) return;
      if (b.dataset.h) { koy("ko_ses_hiz", HIZ[Math.max(0, Math.min(HIZ.length - 1, HIZ.indexOf(hiz()) + +b.dataset.h))]); hizla(); boya(); yaz(); return; } d.remove();
      if (OKUYUS[b.dataset.o] === s) return; koy("ko_hafiz", b.dataset.o); Z = null; if (simdi) ayet(simdi, a.paused && !bek);
    };
    boya(); document.body.appendChild(d);
  }

  /* ---------- çalma ---------- */
  function kur() {
    if (a) return;
    a = new Audio(); on = new Audio(); a.preload = on.preload = "auto"; hizla();
    ["play", "pause"].forEach(function (o) { a.addEventListener(o, yaz); });
    a.addEventListener("waiting", function () { if (cub) cub.querySelector(".oy").classList.add("bek"); });
    ["playing", "pause"].forEach(function (o) { a.addEventListener(o, function () { if (cub) cub.querySelector(".oy").classList.remove("bek"); }); });
    a.addEventListener("timeupdate", function () { if (!a.paused && Date.now() - kare > 700) { kare = Date.now(); goster(); } sirala(); });
    a.addEventListener("ended", function () { var d = biter; biter = false; ilerle(0, d); });
    a.addEventListener("error", function () { if (cub && simdi && a.getAttribute("src")) bozuk(); });
    addEventListener("pagehide", function () { if (cub) dur(); });
    /* ses kaydı başlayınca hafızın sesi kayda karışmasın */
    new MutationObserver(function () { if (cub && document.documentElement.classList.contains("skA") && (!a.paused || bek)) dur(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  function yok() { dur(); if (window.koIpucu) koIpucu("Ses açılamadı. İnternet bağlantınızı denetleyin."); }
  /* kaydın adresi değişmiş olabilir: bir kez kaynağa sorulur, yine olmazsa haber verilir */
  function bozuk() {
    var v = +simdi.dataset.v, u = a.src, d = dosya(v), oy = okuyan(v);
    if (oy.sure || denendi === u || !navigator.onLine) { yok(); return; } denendi = u;
    fetch(API + "recitations/" + oy.id + "/by_ayah/" + +d.slice(0, 3) + ":" + +d.slice(3)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (a.src !== u || !cub) return;
      var y = String(j.audio_files[0].url); y = y.indexOf("//") === 0 ? "https:" + y : /^https:/.test(y) ? y : "https://verses.quran.com/" + y;
      a.src = denendi = y; oynat();
    }).catch(function () { if (a.src === u && cub) yok(); });
  }
  function oynat() { biter = false; hizla(); var p = a.play(); if (p) p.catch(function (e) { if (e && e.name === "NotAllowedError" && window.koIpucu) koIpucu("Başlatmak için ▶ düğmesine dokunun"); yaz(); }); }
  function surdur() { if (kayitta()) return; if (a.error || !a.getAttribute("src")) ayet(simdi); else oynat(); }
  /* ayetin sonu yakınsa bitince durur; değilse, ses beklemedeyse ya da yeniden dokunulduysa hemen */
  function bitirDur() {
    var r = aralik(), k = (r ? r[1] : a.duration) - a.currentTime;
    if (biter || bek || a.seeking || a.readyState < 3 || !(k <= YAKIN * hiz())) { dur(); return; }
    biter = true; yaz();
    if (!al("ko_bitir_ip") && window.koIpucu) { koy("ko_bitir_ip", "1"); koIpucu("Ayet bitince duracak. Hemen durması için yine dokunun."); }
  }
  function dur() { clearTimeout(bek); clearTimeout(son); bek = 0; biter = false; istek++; a.pause(); yaz(); }
  function kayitta() { if (!document.documentElement.classList.contains("skA")) return false; if (window.koIpucu) koIpucu("Önce ses kaydını bitirin"); return true; }
  /* e ayetini çalar; dursun: yalnız yer değişir */
  function ayet(e, dursun) {
    var v = +e.dataset.v, o = okuyan(v), no = ++istek; clearTimeout(bek); clearTimeout(son); bek = 0; biter = false; P = null;
    if (o.sure && v % 1) { v += .5; e = liste().filter(function (x) { return +x.dataset.v === v; })[0] || komsu(e, 1); if (!e) return; }
    simdi = e;
    if (!o.sure) {
      Z = null;
      if (!PARCA[v]) { a.src = adres(v); if (!dursun) oynat(); }
      else {
        a.pause(); a.removeAttribute("src"); if (!dursun) bek = setTimeout(function () { if (no === istek) yok(); }, 20000);
        parca(v).catch(function () { return null; }).then(function (r) {
          if (no !== istek || !cub) return; clearTimeout(bek); bek = 0; P = r; a.src = adres(v);
          if (r && r[0]) { a.currentTime = r[0]; a.addEventListener("loadedmetadata", function () { if (no === istek && a.currentTime < r[0] - .5) a.currentTime = r[0]; }, { once: true }); }
          if (!dursun) oynat(); yaz();
        });
      }
      var s = komsu(e, 1), sv = s && +s.dataset.v; if (s && !okuyan(sv).sure) { on.src = adres(sv); if (PARCA[sv]) parca(sv).catch(function () {}); }   /* sıradaki ayet önceden iner */
    } else {
      var su = Math.floor(v / 1000), hazir = Z && Z.s === su && !a.error && a.getAttribute("src") === Z.u, git = function () {
        var t = Z.T[v % 1000][0]; a.currentTime = t;
        if (!hazir) a.addEventListener("loadedmetadata", function () { if (no === istek && a.currentTime < t - 1) a.currentTime = t; }, { once: true });
        if (!dursun) oynat();
      };
      if (hazir) git(); else {
        a.pause(); if (!dursun) bek = setTimeout(function () { if (no === istek) yok(); }, 20000);   /* zamanlar gelene kadar düğme çalıyor görünür */
        zaman(su).then(function (z) { if (no !== istek || !cub) return; clearTimeout(bek); bek = 0; if (!z.T[v % 1000]) throw 0; Z = z; a.src = z.u; git(); yaz(); }).catch(function () { if (no === istek && cub) yok(); });
      }
      if (su < 114) zaman(su + 1).catch(function () {});
    }
    elde();
  }
  function elde() { isaretle(simdi); yaz(); goster(); kilitEkrani(); if (A.ekle && !komsu(simdi, 1)) A.ekle(); }
  function atla(y) { elle = 0; var e = !(y < 0 && gecen() > 2) && komsu(simdi, y); if (e) ayet(e, a.paused && !bek); else if (y < 0) { a.currentTime = aralik() ? aralik()[0] : 0; goster(); } else ilerle(0, a.paused); }
  /* sıradaki ayete geçer; kitap okumasında sonraki cüz henüz eklenmediyse biraz beklenir */
  function ilerle(n, dursun) {
    bek = 0; var e = komsu(simdi, 1); if (e) { ayet(e, dursun); return; }
    if (A.ekle && n < 25 && A.ekle()) { bek = setTimeout(function () { ilerle(n + 1, dursun); }, 400); yaz(); return; }
    yaz(); if (window.koIpucu) koIpucu("Dinleme bitti");
  }
  function kilitEkrani() {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    try {
      var m = navigator.mediaSession, v = +simdi.dataset.v; m.metadata = new MediaMetadata({ title: v % 1 ? "Besmele" : A.ad(v), artist: okuyan(v).tam, album: "Kur'an-ı Kerîm · quran.com" });
      m.setActionHandler("play", surdur); m.setActionHandler("pause", dur);
      m.setActionHandler("previoustrack", function () { atla(-1); }); m.setActionHandler("nexttrack", function () { atla(1); });
    } catch (e) {}
  }
  function kapat() {
    dur(); a.removeAttribute("src"); a.load(); on.removeAttribute("src"); on.load(); isaretle(null); simdi = Z = P = null;
    if (cub) { cub.remove(); cub = null; } document.documentElement.classList.remove("sesA");
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (e) {}
  }
  /* e verilmezse ekranın başındaki ayetten */
  function basla(e) {
    if (kayitta()) return; e = e || ekrandaki(); if (!e) return;
    if (window.koEzberle) koEzberle.kapat(); if (window.HPSes && HPSes.durum()) HPSes.bitir();   /* süren Risale dinlemesi kapanır, yeri hatırlanır */
    var o = document.querySelector("#okKon.akar .oyna"); if (o) o.click();
    kur(); elle = 0; cubuk(); ayet(e);
  }
  /* hocaların kayıtları ve sayfayı kaydırma: Ezber modu (oku/ezberle.js) kullanır; Cevşen ve Tesbihat'ta yalnız bu vardır, dinleme çubuğu orada takip.js'tedir */
  window.koHoca = { OKUYUS: OKUYUS, API: API, adres: function (k, v) { return KOK + OKUYUS[k].kl + dosya(v) + ".mp3"; }, zaman: zaman, goster: goster, serbest: function () { elle = 0; } };
  if (!A) return;
  window.koDinle = { basla: basla, kapat: function () { if (cub) kapat(); } };

  var kon = document.getElementById("okKon"), dug = document.createElement("button");
  dug.type = "button"; dug.className = "dnB"; dug.setAttribute("aria-label", "Dinle"); dug.innerHTML = S('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14.5h3v5.5H5.5A1.5 1.5 0 0 1 4 18.5zM20 14.5h-3V20h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>') + "<span>Dinle</span>";
  dug.onclick = function (e) { e.stopPropagation(); basla(); };
  /* sûre kaydında ilk dokunuşta beklenmesin (telefon, dokunuştan uzak başlayan sesi engelleyebilir) */
  setTimeout(function () { var e = ekrandaki(), v = e && +e.dataset.v; if (e && PARCA[v]) parca(v).catch(function () {}); else if (e && okuyus().sure) zaman(Math.floor(+e.dataset.v / 1000)).catch(function () {}); }, 2500);
  if (kon) kon.insertBefore(dug, kon.firstChild);
})();
