/* Kur'an: Mahmûd Halîl el-Husarî'nin sesinden dinleme (2026-12-29, kullanıcı istedi).
   Cüz okuma, kitap olarak okuma, kişinin hatim yerleri ve şahsî hatimde çıkar (index.html: koAyet varsa); Hizbü'l-Hakaik, Tesbihat ve Hizbü'l-Kur'an'da yoktur.
   Ses Quran Foundation'ın adresinden doğrudan çalınır. Şartları (api-docs.quran.foundation/legal/developer-terms): kayıt bizde saklanmaz,
   başka yere konmaz, yapay zekâ eğitiminde ve ölçümünde kullanılmaz; kurumun ve hafızın adı yazılır.
   Her ayet ayrı kayıttır (sûre 3 hane + ayet 3 hane .mp3). Çalan ayetin .ay parçası (data-v = sûre*1000 + ayet) renklenir;
   besmele satırı (…0.5) Fâtiha'nın ilk ayetinin kaydıyla okunur.
   Seçilen okuyuş: localStorage ko_hafiz ("tertil" | "muallim"). Kur'an sayfasından çıkınca ses durur. */
(function () {
  "use strict";
  var A = window.koAyet; if (!A || window.top !== window && !document.body) return;
  var KOK = "https://mirrors.quranicaudio.com/everyayah/", API = "https://api.quran.com/api/v4/recitations/";
  var OKUYUS = {
    tertil: { kl: "Husary_64kbps/", id: 6, ad: "Tertil", ac: "Hatim okuyuşu" },
    muallim: { kl: "Husary_Muallim_128kbps/", id: 12, ad: "Muallim", ac: "Öğretmek için okunmuş kayıt" }
  };
  var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var okuyus = function () { return OKUYUS[al("ko_hafiz")] || OKUYUS.tertil; };
  var a = null, on = null, cub = null, simdi = null, elle = 0, bek = 0, kare = 0, denendi = "";   /* simdi: çalan ayetin .ay parçası; denendi: adresi API'den yeniden sorulan kayıt */
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1);

  var st = document.createElement("style");
  st.textContent = "#okKon .dnB{display:inline-flex;align-items:center;gap:4px;padding:8px 11px 8px 9px;background:#c9a24a;color:#1d2a24}#okKon .dnB svg{width:18px;height:18px}#okKon.akar .dnB{display:none}@media (max-width:359px){#okKon .dnB span{display:none}#okKon .dnB{padding:8px 10px}}" +
    ".ay.hfz{background:rgba(217,173,63,.34);border-radius:6px;-webkit-box-decoration-break:clone;box-decoration-break:clone}.hk .hfz{background:none}:root[data-theme=dark] .ay.hfz{background:rgba(233,190,84,.3)}:root[data-theme=dark] .hk .hfz{background:none}" +
    "#dinle{--z:#fbf0d6;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;box-sizing:border-box;width:min(400px,calc(100vw - 20px));overflow:hidden;border-radius:18px;border:1.5px solid #d9ad3f;background:var(--z);color:var(--dY,#245e4a);box-shadow:0 4px 16px rgba(0,0,0,.35);touch-action:none;-webkit-user-select:none;user-select:none;direction:ltr}" +
    ":root[data-theme=dark] #dinle{--z:#36493a}#dinle .sr{display:flex;align-items:center;gap:0;padding:5px 5px}#dinle button{flex:none;display:grid;place-items:center;width:40px;height:42px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}#dinle button:active{background:rgba(217,173,63,.3)}" +
    "#dinle .oy{width:42px;background:#c9a24a;color:#1d2a24}#dinle .oy.bek{opacity:.55}#dinle .bl{flex:1;min-width:0;text-align:center;font:700 .92rem/1.25 system-ui,sans-serif;cursor:pointer}#dinle .bl span,#dinle .bl small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}#dinle .bl small{font-weight:500;font-size:.7rem;opacity:.85}" +
    /* ekran sadeleşince (üst başlık gizlenince) yalnız durdur düğmesi kalır */
    "html.oto #dinle.cal{width:44px;left:auto;right:calc(12px + env(safe-area-inset-right));transform:none;border-radius:50%;opacity:.8}html.oto #dinle.cal .gz{display:none}html.oto #dinle.cal .sr{padding:4px}html.oto #dinle.cal .oy{width:36px;height:36px}" +
    "html.sesA #okKon,html.skA #okKon .dnB{display:none}html.sesA .ipucu{bottom:calc(80px + env(safe-area-inset-bottom))}@media print{#dinle{display:none}}";
  document.head.appendChild(st);

  /* ---------- ayetler ---------- */
  function liste() { return [].filter.call(document.querySelectorAll("#icerik > .sayfa .ay[data-v]"), function (e) { return +e.dataset.v % 1000 && !e.classList.contains("ek"); }); }
  /* sıradaki (y > 0) ya da önceki ayet; e sayfadan kaldırıldıysa numarasına göre */
  function komsu(e, y) {
    var L = liste(), i = L.indexOf(e), v = +e.dataset.v; if (i >= 0) return L[i + y] || null;
    L = L.filter(function (x) { return y > 0 ? +x.dataset.v > v : +x.dataset.v < v; }); return (y > 0 ? L[0] : L[L.length - 1]) || null;
  }
  function dosya(v) { var u = function (n) { return ("00" + n).slice(-3); }; return v % 1 ? "001001" : u(Math.floor(v / 1000)) + u(v % 1000); }
  function adres(v) { return KOK + okuyus().kl + dosya(v) + ".mp3"; }
  function ekrandaki() {
    var ust = window.koUst ? koUst() : 100, L = liste();
    for (var i = 0; i < L.length; i++) if (L[i].getBoundingClientRect().bottom > ust + 12) return L[i];
    return null;
  }

  /* ---------- ekranda takip ---------- */
  function isaretle(e) { [].forEach.call(document.querySelectorAll(".ay.hfz"), function (x) { if (x !== e) x.classList.remove("hfz"); }); if (e) e.classList.add("hfz"); }
  /* Okunan satır ekrandan çıkınca sayfa kayar. Uzun ayette satır, geçen süreden tahmin edilir. Okuyucu kendisi gezinirken 6 sn beklenir */
  function goster() {
    if (!simdi || !simdi.isConnected || Date.now() - elle < 6000 || document.querySelector(".perde, .silS, .tkrMod") || window.koBos && !koBos()) return;
    var R = [].filter.call(simdi.getClientRects(), function (r) { return r.width > 2; }); if (!R.length) return;
    var top = 0, gec = a.duration ? a.currentTime / a.duration : 0, r = R[0]; R.forEach(function (x) { top += x.width; });
    for (var i = 0, t = 0; i < R.length; i++) { t += R[i].width; r = R[i]; if (t >= gec * top) break; }
    var ust = window.koUst ? koUst() : 100, tam = document.documentElement.classList.contains("tamS"), sf = simdi.closest(".sayfa");
    if (tam) {
      if (r.top >= 0 && r.bottom <= innerHeight + 2) return;
      scrollTo(0, Math.max(0, scrollY + (sf.offsetHeight <= innerHeight + 2 ? sf.getBoundingClientRect().top : r.top - ust))); if (window.koOturt) koOturt(true);
    } else if (r.top < ust - 4 || r.bottom > innerHeight - 84)
      scrollTo({ top: Math.max(0, scrollY + r.top - ust - 12), behavior: document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  ["touchmove", "wheel"].forEach(function (o) { addEventListener(o, function () { elle = Date.now(); }, { passive: true }); });

  /* ---------- çubuk ---------- */
  function cubuk() {
    if (cub) return;
    cub = document.createElement("div"); cub.id = "dinle"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Kur'an dinleme");
    cub.innerHTML = '<div class="sr"><button type="button" class="gz" data-d="ay" aria-label="Okuyuş seç">' + S('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>') +
      '</button><button type="button" class="gz" data-d="-1" aria-label="Önceki ayet">' + S('<path d="M18 5v14L8 12zM5 5h2v14H5z"/>', 1) + '</button><button type="button" class="oy" data-d="oy"></button><button type="button" class="gz" data-d="1" aria-label="Sonraki ayet">' + S('<path d="M6 5v14l10-7zM17 5h2v14h-2z"/>', 1) +
      '</button><div class="bl gz"><span></span><small>Husarî · quran.com</small></div><button type="button" class="gz" data-d="x" aria-label="Dinlemeyi kapat">' + S('<path d="M6 6l12 12M18 6 6 18"/>') + "</button></div>";
    cub.onclick = function (e) {
      e.stopPropagation(); var b = e.target.closest("button"), d = b && b.dataset.d;
      if (!b) { if (e.target.closest(".bl")) { elle = 0; goster(); } }
      else if (d === "oy") { if (a.paused) { elle = 0; surdur(); goster(); } else dur(); }
      else if (d === "x") kapat(); else if (d === "ay") ayar(); else atla(+d);
    };
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { cub.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });   /* çubuğa dokunmak sayfayı çevirmesin */
    document.body.appendChild(cub); document.documentElement.classList.add("sesA"); yaz();
  }
  function yaz() {
    if (!cub) return; var c = !a.paused || !!bek, o = cub.querySelector(".oy");
    if (cub._c !== c) { cub._c = c; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : "Devam et"); cub.classList.toggle("cal", c); }
    if (simdi) cub.querySelector(".bl span").textContent = +simdi.dataset.v % 1 ? "Besmele" : A.ad(+simdi.dataset.v);
  }
  function ayar() {
    var d = document.createElement("div"), s = okuyus(); d.className = "perde";
    d.innerHTML = '<div class="kutu imenu"><h3>Husarî\'nin okuyuşu</h3>' + Object.keys(OKUYUS).map(function (k) { var o = OKUYUS[k]; return '<button class="d' + (o === s ? "" : " acik") + '" type="button" data-o="' + k + '" aria-pressed="' + (o === s) + '">' + (o === s ? "✓ " : "") + o.ad + '<br><small style="font-weight:500">' + o.ac + "</small></button>"; }).join("") +
      '<p style="text-align:center;margin:8px 0 0;color:var(--soft);font-size:.86rem">Okuyan: Mahmûd Halîl el-Husarî<br>Kaynak: Quran Foundation (quran.com)</p></div>';
    d.onclick = function (e) {
      var b = e.target.closest("button"); if (e.target === d) return d.remove(); if (!b) return; d.remove();
      if (OKUYUS[b.dataset.o] === s) return; koy("ko_hafiz", b.dataset.o); if (simdi) ayet(simdi, a.paused && !bek);
    };
    document.body.appendChild(d);
  }

  /* ---------- çalma ---------- */
  function kur() {
    if (a) return;
    a = new Audio(); on = new Audio(); a.preload = on.preload = "auto";
    ["play", "pause"].forEach(function (o) { a.addEventListener(o, yaz); });
    a.addEventListener("waiting", function () { if (cub) cub.querySelector(".oy").classList.add("bek"); });
    ["playing", "pause"].forEach(function (o) { a.addEventListener(o, function () { if (cub) cub.querySelector(".oy").classList.remove("bek"); }); });
    a.addEventListener("timeupdate", function () { if (!a.paused && Date.now() - kare > 700) { kare = Date.now(); goster(); } });
    a.addEventListener("ended", function () { ilerle(0); });
    a.addEventListener("error", function () { if (cub && a.getAttribute("src")) bozuk(); });
    addEventListener("pagehide", function () { if (cub) dur(); });
    /* ses kaydı başlayınca hafızın sesi kayda karışmasın */
    new MutationObserver(function () { if (cub && document.documentElement.classList.contains("skA") && (!a.paused || bek)) dur(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  }
  /* kaydın adresi değişmiş olabilir: bir kez kaynağa sorulur, yine olmazsa haber verilir */
  function bozuk() {
    var v = +simdi.dataset.v, u = a.src, d = dosya(v), oy = okuyus();
    var yok = function () { dur(); if (window.koIpucu) koIpucu("Ses açılamadı. İnternet bağlantınızı denetleyin."); };
    if (denendi === u || !navigator.onLine) { yok(); return; } denendi = u;
    fetch(API + oy.id + "/by_ayah/" + +d.slice(0, 3) + ":" + +d.slice(3)).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) {
      if (a.src !== u || !cub) return;
      var y = String(j.audio_files[0].url); y = y.indexOf("//") === 0 ? "https:" + y : /^https:/.test(y) ? y : "https://verses.quran.com/" + y;
      a.src = denendi = y; oynat();
    }).catch(function () { if (a.src === u && cub) yok(); });
  }
  function oynat() { var p = a.play(); if (p) p.catch(function (e) { if (e && e.name === "NotAllowedError" && window.koIpucu) koIpucu("Başlatmak için ▶ düğmesine dokunun"); yaz(); }); }
  function surdur() { if (kayitta()) return; if (a.error) ayet(simdi); else oynat(); }
  function dur() { clearTimeout(bek); bek = 0; a.pause(); yaz(); }
  function kayitta() { if (!document.documentElement.classList.contains("skA")) return false; if (window.koIpucu) koIpucu("Önce ses kaydını bitirin"); return true; }
  /* e ayetini çalar; dursun: yalnız yer değişir */
  function ayet(e, dursun) {
    clearTimeout(bek); bek = 0; simdi = e; isaretle(e); a.src = adres(+e.dataset.v); if (!dursun) oynat();
    var s = komsu(e, 1); if (s) on.src = adres(+s.dataset.v);   /* sıradaki ayet önceden iner */
    yaz(); goster(); kilitEkrani(); if (A.ekle && !s) A.ekle();
  }
  function atla(y) { elle = 0; var e = !(y < 0 && a.currentTime > 2) && komsu(simdi, y); if (e) ayet(e, a.paused && !bek); else if (y < 0) { a.currentTime = 0; goster(); } else ilerle(0, a.paused); }
  /* sıradaki ayete geçer; kitap okumasında sonraki cüz henüz eklenmediyse biraz beklenir */
  function ilerle(n, dursun) {
    bek = 0; var e = komsu(simdi, 1); if (e) { ayet(e, dursun); return; }
    if (A.ekle && n < 25 && A.ekle()) { bek = setTimeout(function () { ilerle(n + 1, dursun); }, 400); yaz(); return; }
    yaz(); if (window.koIpucu) koIpucu("Dinleme bitti");
  }
  function kilitEkrani() {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    try {
      var m = navigator.mediaSession, v = +simdi.dataset.v; m.metadata = new MediaMetadata({ title: v % 1 ? "Besmele" : A.ad(v), artist: "Mahmûd Halîl el-Husarî", album: "Kur'an-ı Kerîm · quran.com" });
      m.setActionHandler("play", surdur); m.setActionHandler("pause", dur);
      m.setActionHandler("previoustrack", function () { atla(-1); }); m.setActionHandler("nexttrack", function () { atla(1); });
    } catch (e) {}
  }
  function kapat() {
    dur(); a.removeAttribute("src"); a.load(); on.removeAttribute("src"); on.load(); isaretle(null); simdi = null;
    if (cub) { cub.remove(); cub = null; } document.documentElement.classList.remove("sesA");
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (e) {}
  }
  /* e verilmezse ekranın başındaki ayetten */
  function basla(e) {
    if (kayitta()) return; e = e || ekrandaki(); if (!e) return;
    if (window.HPSes && HPSes.durum()) HPSes.bitir();   /* süren Risale dinlemesi kapanır, yeri hatırlanır */
    var o = document.querySelector("#okKon.akar .oyna"); if (o) o.click();
    kur(); elle = 0; cubuk(); ayet(e);
  }
  window.koDinle = { basla: basla, kapat: function () { if (cub) kapat(); } };

  var kon = document.getElementById("okKon"), dug = document.createElement("button");
  dug.type = "button"; dug.className = "dnB"; dug.setAttribute("aria-label", "Dinle"); dug.innerHTML = S('<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><path d="M4 14.5h3v5.5H5.5A1.5 1.5 0 0 1 4 18.5zM20 14.5h-3V20h1.5a1.5 1.5 0 0 0 1.5-1.5z"/>') + "<span>Dinle</span>";
  dug.onclick = function (e) { e.stopPropagation(); basla(); };
  if (kon) kon.insertBefore(dug, kon.firstChild);
})();
