/* Risale: sesli okuma (Dinle). Ses telefonda üretilmez; hazır kayıt çalınır.
   ses/liste.json        {"kitap kodu":[sesi olan sayfalar]}
   DEPO/<kod>/<s>.mp3    sayfanın kaydı (yapay zekâ sesi); Cloudflare'deki depoda
                         yeniden okunan sayfa eskisinin üstüne yazılmaz: <s>.<SUR>.mp3 adıyla konur (sozler/116.12.mp3), depo ?v= sayısına göre verir
   ses/<kod>/<s>.json    {k:[[paragraf, harf sırası, uzunluk, başlangıç sn, bitiş sn, cümle no], …]}
   Osmanlıca kitap (kod başında "os") aynı kitabın Latince kaydını çalar; yalnız json'u ayrıdır.
   Sayfaları Latincesinden farklı olan Osmanlıca kitapta (Envâr tertibi; liste.json: yer) kayıt yine Latince sayfanındır: s kaydın
   numarasıdır, kelimenin durduğu kitap sayfası k satırının sonuna eklenir; ses/<kod>/yer.json: {kitap sayfası: [kayıt, başladığı sn]}
   Cümlesi sonraki sayfaya devam eden kayıt cümleyi bitirir: fazladan okunan kelimeler k'nin sonundadır, 7. alan durdukları sayfadır.
   liste.json: ek {kitap: {sonraki kayıt: [önceki kaydın süresi, o kelimelerin bittiği sn]}}; ardı ardına dinlenirken sonraki kayıt oradan başlar.
   Yer, kitap metnindeki harf sırasıyla kayıtlıdır: sesi olan sayfanın metni değişirse json da yenilenmeli.
   Kitaptan çıkınca ses oku/ses.js ile sürer; kitaba dönünce buradaki çubuk aynı sesi devralır.
   İleri / geri düğmeleri: dokununca cümle, basılı tutunca sayfa; kaydın sonunda ve başında komşu kayda geçer.
   Dinlenen son yer kitap başına saklanır (oku/ses.js: rk_dinle_yer_<kitap>). "Dinle" denince aynı sayfadaysa oradan sürer,
   başka sayfadaysa ekrandaki sayfa okunur; ikisinde de öbürüne geçen küçük bir düğme çıkar (oneri).
   10 dakikadan uzun aradan sonra yakındaki paragraf ya da başlık başından sürer (oku/ses.js: yakin).
   Okunan yer metne dokunmadan, üstteki ince bir katmanla (#dnKat) gösterilir. */
(function () {
  "use strict";
  var KOK = (function () { try { return new URL("ses/", document.currentScript.src).href; } catch (e) { return "ses/"; } })();
  var DEPO = "https://okuma-ses.ubeydpolat.workers.dev/";   /* mp3'ler GitHub'a sığmıyor (1 GB sınırı); Cloudflare R2'de durur */
  var SUR = "?v=51";   /* bir sayfanın kaydı yenilenince artır: ses ile kelime zamanları aynı anda yenilensin */
  var al = function (k, y) { try { var v = localStorage.getItem(k); return v === null ? y : v; } catch (e) { return y; } };
  var koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var HIZ = [0.8, 0.9, 1, 1.1, 1.2, 1.35, 1.5, 1.75, 2];
  var kod, kitap, M, SES = [], EK = {}, a = null, cub = null, kat = null, s = 0, K = [], simdi = -1, cizT = 0, kare = 0, elle = 0, istek = 0, dug = null, bakilan = 0, YER = null, takipte = true, varilan = 0;   /* varilan: kelime zamanları gelene kadar, gidilen kitap sayfası */
  var takip = function () { var v = al("rk_ses_takip", "kelime"); return v === "cumle" || v === "yok" ? v : "kelime"; };
  var arka = function () { return al("rk_ses_arka", "1") !== "0"; };
  var hiz = function () { var v = +al("rk_ses_hiz", 1); return HIZ.indexOf(v) >= 0 ? v : 1; };
  var ipucu = function (t) { if (window.rkIpucu) rkIpucu(t); };
  var dk = function (t) { t = Math.max(0, Math.floor(t || 0)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1);

  var st = document.createElement("style");
  st.textContent = "#okKon .dnB{display:inline-flex;align-items:center;gap:4px;padding:8px 11px 8px 9px;background:#c9a24a;color:#1d2a24}#okKon .dnB svg{width:18px;height:18px}#okKon .dnB[hidden],#okKon.akar .dnB{display:none}@media (max-width:359px){#okKon .dnB span{display:none}#okKon .dnB{padding:8px 10px}}" +
    "#dnKat{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:3;mix-blend-mode:multiply}:root[data-theme=dark] #dnKat{mix-blend-mode:normal}#dnKat div{position:absolute;border-radius:5px;background:rgba(217,173,63,.38)}#dnKat.cumle div{background:rgba(217,173,63,.24);border-radius:3px}" +
    ":root[data-theme=dark] #dnKat div{background:rgba(233,190,84,.36)}:root[data-theme=dark] #dnKat.cumle div{background:rgba(233,190,84,.24)}" +
    "#dinle{--z:#fbf0d6;--c:rgba(36,94,74,.22);position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;box-sizing:border-box;width:min(400px,calc(100vw - 20px));overflow:hidden;border-radius:18px;border:1.5px solid #d9ad3f;background:var(--z);color:var(--dY,#245e4a);box-shadow:0 4px 16px rgba(0,0,0,.35);touch-action:none;-webkit-user-select:none;user-select:none}" +
    ":root[data-theme=dark] #dinle{--z:#36493a;--c:rgba(255,255,255,.25)}#dinle .sr{display:flex;align-items:center;gap:2px;padding:5px 6px}#dinle button{flex:none;display:grid;place-items:center;width:42px;height:42px;padding:0;border:0;border-radius:50%;background:none;color:inherit;cursor:pointer}#dinle button:active{background:rgba(217,173,63,.3)}" +
    "#dinle .hzA{align-content:center;gap:1px}#dinle .hzA svg{width:19px;height:19px}#dinle .hzA i{font:700 .68rem/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}#dinle .oy{background:#c9a24a;color:#1d2a24}#dinle .oy.bek{opacity:.55}#dinle .bl{flex:1;min-width:0;text-align:center;font:700 .92rem/1.25 system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap}#dinle .bl small{display:block;font-weight:500;font-size:.74rem;opacity:.85}" +
    "#dinle .cz{height:14px;margin:0 16px -4px;display:flex;align-items:center;cursor:pointer}#dinle .cz i{display:block;flex:1;height:3px;border-radius:2px;background:var(--c)}#dinle .cz b{display:block;width:0;height:100%;border-radius:2px;background:#d9ad3f}" +
    /* ekran sadeleşince (üst başlık gizlenince) yalnız durdur düğmesi kalır */
    "html.oto #dinle.cal{width:44px;left:auto;right:calc(12px + env(safe-area-inset-right));transform:none;border-radius:50%;opacity:.8}html.oto #dinle.cal .gz{display:none}html.oto #dinle.cal .sr{padding:4px}html.oto #dinle.cal .oy{width:36px;height:36px}" +
    "#dnOn{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(86px + env(safe-area-inset-bottom));z-index:19;box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);display:flex;align-items:center;gap:10px;padding:5px 5px 5px 16px;border-radius:26px;background:#fffaf0;color:#2a1d06;border:1.5px solid #c9a24a;box-shadow:0 4px 16px rgba(0,0,0,.35);font:600 .92rem/1.25 system-ui,sans-serif;direction:ltr}#dnOn button{flex:none;min-height:44px;padding:0 16px;border:0;border-radius:22px;background:#c9a24a;color:#1d2a24;font:700 .92rem/1.2 system-ui,sans-serif;cursor:pointer}" +
    "html.sesA #okKon{display:none}html.sesA .ipucu{bottom:calc(92px + env(safe-area-inset-bottom))}" +
    ".dnP .kutu{position:relative}.dnP .kp{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;border-radius:50%;background:none;color:var(--ink);cursor:pointer}.dnP h4{margin:14px 2px 6px;font-size:.9rem;color:var(--soft)}.dnP .se{display:flex;gap:8px}.dnP .se button{flex:1;min-width:0;min-height:46px;padding:6px 4px;border:1.5px solid var(--line);border-radius:12px;background:var(--sayfa);color:var(--ink);font:600 .95rem/1.2 system-ui,sans-serif;cursor:pointer}" +
    ".dnP .se button[aria-pressed=true]{background:var(--dB);color:var(--dY);border-color:#d9ad3f;box-shadow:0 0 0 1px #d9ad3f;font-weight:800}.dnP .hz{align-items:center}.dnP .hz b{flex:1;text-align:center;font-size:1.1rem}.dnP .hz button{flex:0 0 64px;font-size:1.3rem}.dnP p{margin:14px 2px 2px;color:var(--soft);font-size:.86rem;line-height:1.45}";
  document.head.appendChild(st);

  /* ---------- metinde takip ---------- */
  function sil() { if (kat) kat.innerHTML = ""; }
  function yeri(i) { return K[i][6] || s; }   /* i. kelimenin durduğu kitap sayfası */
  /* okunan kitap sayfası */
  function okunan() {
    if (simdi >= 0 && K[simdi]) return yeri(simdi);
    if (!YER) return s;
    if (varilan) return varilan;
    return Object.keys(YER).filter(function (x) { return YER[x][0] === s; }).map(Number).sort(function (x, y) { return x - y; })[0] || 0;
  }
  function kutular(i) {
    var c = takip() === "cumle", L = c ? K.filter(function (x) { return x[5] === K[i][5]; }) : [K[i]], P = {}, R = [];
    L.forEach(function (x) { var n = (x[6] || s) + ":" + x[0], y = P[n] || (P[n] = [x[1], 0]); y[1] = x[1] + x[2]; });
    Object.keys(P).forEach(function (n) { var b = n.split(":"), p = M.paragraf(b[0], b[1]); if (p) R = R.concat(M.kutular(p, P[n][0], P[n][1] - P[n][0])); });
    return M.satirlar(R);   /* satırların zemini üst üste binmez */
  }
  function ciz(kaydir) {
    cizT = Date.now();
    if (simdi < 0 || takip() === "yok") { sil(); return; }
    if (!kat) { kat = document.createElement("div"); kat.id = "dnKat"; document.body.appendChild(kat); }
    var R = kutular(simdi), h = "", c = takip() === "cumle"; kat.className = c ? "cumle" : "";
    R.forEach(function (r) { h += '<div style="left:' + (r.left + scrollX - (c ? 0 : 2)).toFixed(1) + "px;top:" + (r.top + scrollY).toFixed(1) + "px;width:" + (r.width + (c ? 0 : 4)).toFixed(1) + "px;height:" + r.height.toFixed(1) + 'px"></div>'; });
    kat.innerHTML = h;
    if (kaydir && R.length) { var pr = M.paragraf(yeri(simdi), K[simdi][0]); goster(pr && M.kutular(pr, K[simdi][1], K[simdi][2])[0] || R[0]); }
  }
  /* okunan yer ekrandan çıkınca sayfa kayar; okuyucu kendisi gezinirken 6 sn beklenir */
  function goster(r) {
    if (!takipte || Date.now() - elle < 6000 || document.querySelector(".perde, .aracSar") || (window.rkPincte && rkPincte())) return;
    if (window.rkTam && rkTam.acik()) {
      if (r.top < 0 || r.bottom > innerHeight + 2) scrollTo(0, rkTam.ekran(r.top));
      return;
    }
    var ust = window.koUst ? koUst() : 90;
    if (r.top < ust - 4 || r.bottom > innerHeight - 96) scrollTo({ top: Math.max(0, scrollY + r.top - ust - 40), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function bul(t) {
    var i = -1, x = 0, y = K.length - 1, o;
    while (x <= y) { o = (x + y) >> 1; if (K[o][3] <= t + .01) { i = o; x = o + 1; } else y = o - 1; }
    return i < 0 ? (K.length ? 0 : -1) : i;
  }
  function don() {
    kare = 0; if (!a || !cub || a.paused || document.hidden) return;
    var i = bul(a.currentTime);
    if (i !== simdi) { simdi = i; ciz(true); } else if (Date.now() - cizT > 400) ciz(false);   /* harekeler dizilip satır kaymış olabilir */
    kare = requestAnimationFrame(don);
  }
  function donBasla() { if (!kare) kare = requestAnimationFrame(don); }

  /* ---------- çubuk ---------- */
  function cubuk() {
    if (cub) return;
    cub = document.createElement("div"); cub.id = "dinle"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Sesli okuma");
    cub.innerHTML = '<div class="cz gz"><i><b></b></i></div><div class="sr"><button type="button" class="gz hzA" data-d="ay" aria-label="Okuma hızı ve sesli okuma ayarları">' + S('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>') +
      '<i></i></button><button type="button" class="gz" data-d="-1" aria-label="Önceki cümle; basılı tutunca önceki sayfa">' + S('<path d="M18 5v14L8 12zM5 5h2v14H5z"/>', 1) + '</button><button type="button" class="oy" data-d="oy"></button><button type="button" class="gz" data-d="1" aria-label="Sonraki cümle; basılı tutunca sonraki sayfa">' + S('<path d="M6 5v14l10-7zM17 5h2v14h-2z"/>', 1) +
      '</button><div class="bl gz"><span></span><small>Yapay ses</small></div><button type="button" class="gz" data-d="x" aria-label="Dinlemeyi kapat">' + S('<path d="M6 6l12 12M18 6 6 18"/>') + "</button></div>";
    var basZ = 0, uzun = false;
    cub.addEventListener("pointerdown", function (e) {
      var b = e.target.closest('[data-d="-1"],[data-d="1"]'); clearTimeout(basZ); uzun = false; if (!b) return;
      basZ = setTimeout(function () { if (!cub) return; uzun = true; koy("rk_ses_tus", "1"); titre(35); sayfaGec(+b.dataset.d); }, 500);
    });
    ["pointerup", "pointercancel", "pointerleave"].forEach(function (o) { cub.addEventListener(o, function () { clearTimeout(basZ); }); });
    cub.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    cub.onclick = function (e) {
      e.stopPropagation(); if (uzun) { uzun = false; return; }   /* basılı tutma bitti, dokunma sayılmaz */
      var b = e.target.closest("button"), c = e.target.closest(".cz");
      if (c && a.duration) { var r = c.getBoundingClientRect(); git(a.duration * Math.max(0, Math.min(1, (e.clientX - r.left) / r.width))); return; }
      if (!b) { if (e.target.closest(".bl")) yereGit(); return; } var d = b.dataset.d;
      if (d === "oy") { if (a.paused) { cal(); yereGit(); } else a.pause(); } else if (d === "x") kapat(); else if (d === "ay") ayar(); else {
        titre(12); cumle(+d);
        if (al("rk_ses_tus", "") !== "1") {
          var yazi = "Dokun: cümle, basılı tut: sayfa"; ipucu(yazi);
          setTimeout(function () { var e = document.querySelector("#ipucu.gor"); if (e && e.textContent === yazi) koy("rk_ses_tus", "1"); }, 1600);   /* başka bir ipucu üstüne yazdıysa sonraki dokunuşta yine çıkar */
        }
      }
    };
    /* çubuğa dokunmak kitap sayfasını çevirmesin */
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { cub.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(cub); document.documentElement.classList.add("sesA"); yaz();
  }
  function yaz() {
    if (!cub) return; cub.querySelector(".hzA i").textContent = String(hiz()).replace(".", ",") + "×"; var c = !a.paused, o = cub.querySelector(".oy");
    if (cub._c !== c) { cub._c = c; o.innerHTML = c ? DUR : OYNAT; o.setAttribute("aria-label", c ? "Durdur" : "Devam et"); cub.classList.toggle("cal", c); }
    cub.querySelector(".bl span").textContent = dk(a.currentTime) + " / " + dk(a.duration || (K.length ? K[K.length - 1][4] : 0));
    cub.querySelector(".cz b").style.width = (a.duration ? 100 * a.currentTime / a.duration : 0) + "%";
  }
  /* okunan sayfaya git ve oradan takip et */
  function yereGit() {
    takipte = true; elle = 0; if (simdi < 0 && K.length) simdi = bul(a.currentTime);
    var n = okunan(), e = document.getElementById("s" + n);
    if (e && bakilan !== n) { if (window.rkSayfaAc) rkSayfaAc(e); e.scrollIntoView({ block: "start" }); }
    ciz(true);
  }
  function git(t) { a.currentTime = t; if (window.HPSes) HPSes.yerSecildi(); takipte = true; elle = 0; simdi = bul(t); ciz(true); yaz(); }
  function titre(ms) { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} }
  /* sıralı listede n'den önceki (y < 0) ya da sonraki; yoksa undefined */
  function komsu(L, n, y) { L = L.map(Number).filter(function (x) { return y > 0 ? x > n : x < n; }); return L.length ? Math[y > 0 ? "min" : "max"].apply(null, L) : undefined; }
  function cumleBasi(L, no) { return L.filter(function (x) { return x[5] === no; })[0][3]; }
  function cumle(y) {
    var i = bul(a.currentTime); if (i < 0) return;
    var c = K[i][5], bas = cumleBasi(K, c), n = komsu(SES, s, y);
    if (y > 0) {
      if (c < K[K.length - 1][5]) git(cumleBasi(K, c + 1));
      else if (n) kayit(n, ekBas(n), 0, a.paused);
      else ipucu("Sesli okumanın son cümlesi");
    } else if (a.currentTime - bas >= 1.5 || !c && !n) git(bas);   /* cümlenin ortasındaysa önce onun başına döner */
    else if (c) git(cumleBasi(K, c - 1));
    else {   /* önceki kaydın son cümlesi: yeri, kelime zamanları gelince belli olur */
      var no = istek, ac = function (t) { if (no === istek && cub) kayit(n, t, 0, a.paused); };
      zamanAl(n).then(function (k) { ac(k.length ? cumleBasi(k, k[k.length - 1][5]) : 0); }, function () { ac(0); });
    }
  }
  /* önceki / sonraki sayfanın başı. Sayfa, okuyucunun gördüğü kitap sayfasıdır */
  function sayfaGec(y) {
    var n = komsu(YER ? Object.keys(YER) : SES, okunan(), y);
    if (!n) { if (y > 0) ipucu("Sesli okumanın son sayfası"); else { git(0); yereGit(); } return; }
    var h = YER ? YER[n] : [n, 0];
    if (h[0] !== s) { kayit(h[0], h[1], n, a.paused); return; }
    varilan = n; git(h[1]); sayfaBasi(n);
  }
  /* yer.json'daki saniye, sayfanın ilk kelimesinden biraz öncedir; tam o kelimeye alınır ve sayfa gösterilir */
  function sayfaBasi(n) {
    var x = K.filter(function (x) { return (x[6] || s) === n; })[0];
    if (x && a.currentTime < x[3]) git(x[3]);
    yereGit();
  }

  /* ---------- kaldığı yer ---------- */
  /* {s: kayıt, t: saniye, sf: kitap sayfası, bs, bt, bf: çalmaya başlanacak kayıt, saniye, sayfa}; yoksa null. Kaydın sonunda kalındıysa sonraki kaydın başıdır */
  function sonYer() {
    var x = null; try { x = JSON.parse(al("rk_dinle_yer_" + kod.replace(/^os/, ""), "null")); } catch (e) {}
    if (!x || SES.indexOf(x.s) < 0) return null;
    var y = { s: x.s, t: Math.max(0, +x.b || 0) };
    if (x.d && x.d - x.t < 2) { y = { s: sonrasi(x.s), t: 0 }; if (!y.s) return null; }
    y.sf = sesSayfasi(y.s, y.t); if (!y.sf) return null;
    var g = window.HPSes && HPSes.yakin(kod, y.s, y.t, x.o || x.z), f = g && SES.indexOf(g.s) >= 0 && sesSayfasi(g.s, g.t); if (!f) g = y;
    y.bs = g.s; y.bt = g.t; y.bf = f || y.sf;
    return y;
  }
  function yerHazir() { var y = window.HPSes && sonYer(); if (y) HPSes.yakinHazir(kod, y.s, SUR); }
  /* n. kaydın t. saniyesinde okunan kitap sayfası */
  function sesSayfasi(n, t) {
    return !YER ? n : Object.keys(YER).map(Number).sort(function (p, q) { return p - q; }).filter(function (x) { return YER[x][0] < n || YER[x][0] === n && YER[x][1] <= t + .01; }).pop();
  }
  var onr = null, onrZ = 0;
  function oneriSil() { clearTimeout(onrZ); if (onr) { onr.remove(); onr = null; } }
  /* çubuğun üstünde bir süre duran tek düğmelik yazı */
  function oneri(yazi, dugme, is) {
    oneriSil(); onr = document.createElement("div"); onr.id = "dnOn"; onr.setAttribute("role", "status");
    onr.innerHTML = '<span></span><button type="button"></button>'; onr.firstChild.textContent = yazi; onr.lastChild.textContent = dugme;
    onr.lastChild.onclick = function () { oneriSil(); is(); };
    onr.addEventListener("click", function (e) { e.stopPropagation(); });
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { onr.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(onr); onrZ = setTimeout(oneriSil, 9000);
  }
  function yerAdi(n) { return window.HPBolum ? HPBolum.sayfa(kod, n) : "Sayfa " + n; }
  /* n. kaydın t. saniyesi, kitabın sf. sayfası; o kayıt zaten çalıyorsa (Osmanlıcada bir kayıt birkaç sayfadır) içinde oraya geçilir */
  function yerden(n, t, sf) {
    if (s === n && K.length) { varilan = sf; git(t); sayfaBasi(sf); cal(); } else kayit(n, t, sf);
  }
  /* "Dinle": ekrandaki sayfa. Dinleme bu sayfada bırakıldıysa kaldığı yerden */
  function dinle(sayfa) {
    if (s) { ac(sayfa); return; }   /* çubuk açık, ses zaten elde */
    var y = sonYer(); if (!y) { ac(sayfa); return; }
    if (y.sf !== sayfa) { ac(sayfa); oneri("Kaldığınız yer: " + yerAdi(y.sf), "Oradan dinle", function () { yerden(y.bs, y.bt, y.bf); }); return; }
    var bas = YER ? YER[sayfa] : [sayfa, 0];
    yerden(y.bs, y.bt, y.bf); if (y.bs !== bas[0] || y.bt - bas[1] > 3) oneri("Kaldığınız yerden sürüyor", "Sayfa başı", function () { yerden(bas[0], bas[1], sayfa); });
  }

  /* ---------- çalma ---------- */
  function cal() {
    a.playbackRate = hiz(); var p = window.HPSes ? HPSes.baslat() : a.play();
    if (p) p.catch(function (e) {
      if (e && e.name === "AbortError" || window.HPSes && a.error) { yaz(); return; }   /* kesilen interneti ses.js bekler ve yeniden dener */
      ipucu("Ses açılamadı. İnternet bağlantınızı denetleyin."); yaz();
    });
  }
  function kilitEkrani() {
    if (!navigator.mediaSession || !window.MediaMetadata) return;
    var m = navigator.mediaSession;
    try {
      m.metadata = new MediaMetadata({ title: kitap.ad + (YER ? "" : " · Sayfa " + s), artist: "Sesli okuma (yapay ses)" });
      m.setActionHandler("play", cal); m.setActionHandler("pause", function () { a.pause(); });
      m.setActionHandler("previoustrack", function () { cumle(-1); }); m.setActionHandler("nexttrack", function () { cumle(1); });
    } catch (e) {}
  }
  function bagla() {
    if (a) return;
    if (window.HPSes) { a = HPSes.al(); HPSes.haber = function () { if (cub) ipucu("İnternet kesildi. Bağlanınca kaldığı yerden devam edecek."); }; } else { a = new Audio(); a.preload = "auto"; a.preservesPitch = true; }
    if (window.HPSes) HPSes.gec = function (n, t) { if (SES.indexOf(n) >= 0) kayit(n, t, sesSayfasi(n, t)); else cal(); };
    if (window.HPSes) HPSes.cumle = function (t) { var i = K.length ? bul(t) : -1; return i < 0 ? -1 : cumleBasi(K, K[i][5]); };
    a.addEventListener("play", function () { yaz(); donBasla(); }); a.addEventListener("pause", yaz);
    a.addEventListener("timeupdate", yaz); a.addEventListener("loadedmetadata", yaz);
    a.addEventListener("waiting", function () { if (cub) cub.querySelector(".oy").classList.add("bek"); });
    a.addEventListener("playing", function () { if (!cub) return; cub.querySelector(".oy").classList.remove("bek"); if (!K.length) zamanlar(istek); });   /* internet yokken gelmeyen kelime zamanları */
    a.addEventListener("pause", function () { if (cub && a.paused) cub.querySelector(".oy").classList.remove("bek"); });
    a.addEventListener("timeupdate", function () {   /* sonraki kayıtların kelime zamanları da sesleri gibi önceden iner */
      if (!cub || a.paused || a.currentTime < 5 || Date.now() - onZ < 15000) return; onZ = Date.now();
      for (var i = 0, n = s; i < 3 && (n = sonrasi(n)); i++) zamanAl(n).catch(function () {});
    });
    a.addEventListener("ended", function () {
      if (!cub) return;   /* çubuk yokken sayfayı ses.js çevirir */
      var n = sonrasi(s); if (n) { kayit(n, ekBas(n)); return; }
      a.currentTime = 0; simdi = -1; varilan = 0; sil(); yaz(); ipucu("Bu sayfanın kaydı bitti");
    });
  }
  /* n'den sonra çalınacak kayıt; bazı kitaplarda bir iki sayfa numarası atlanır (Asâ-yı Mûsâ'da 8, 10, 98; Emirdağ'da 289-290, 375-376) */
  function sonrasi(n) { for (var i = 1; i < 4; i++) if (SES.indexOf(n + i) >= 0) return n + i; return 0; }
  /* s kaydından n'ye geçerken başlanacak saniye: n'nin başındaki cümle s'nin sonunda okunduysa ondan sonrası. Süre tutmuyorsa (telefonda eski kayıt) baştan */
  function ekBas(n) { var x = (EK[kod.replace(/^os/, "")] || {})[n]; return x && n === sonrasi(s) && a.duration && Math.abs(a.duration - x[0]) < 1 ? x[1] : 0; }
  function sesiVar(sayfa) { return YER ? !!YER[sayfa] : SES.indexOf(sayfa) >= 0; }
  function ac(sayfa) {
    if (!YER) { kayit(sayfa, 0); return; }
    var y = YER[sayfa]; if (!y) return;
    if (a && s === y[0] && K.length) { if (okunan() !== sayfa) git(y[1]); cal(); return; }
    kayit(y[0], y[1]);
  }
  /* n. kaydı bas. saniyeden çalar. sf: gidilen kitap sayfası (verilirse ekrana getirilir); dursun: yalnız yer değişir, ses başlamaz */
  function kayit(n, bas, sf, dursun) {
    if (a && s === n && K.length) { cal(); return; }
    bagla(); takipte = true;
    if (window.rkAkar && rkAkar()) { var o = document.querySelector("#okKon .oyna"); if (o) o.click(); }   /* kendiliğinden kaydırma ile birlikte çalışmaz */
    s = n; K = []; simdi = -1; varilan = sf || 0; sil(); elle = 0; var no = ++istek;
    var kl = DEPO + kod.replace(/^os/, "") + "/";
    var u = kl + s + ".mp3" + SUR; if (window.HPSes) HPSes.yukle(u, bas); else a.src = u; cubuk(); if (window.HPSes) HPSes.sahiplen({ k: kod, ad: kitap.ad, s: s, y: YER ? 1 : 0, b: kl, v: SUR, g: new URLSearchParams(location.search).get("geri") || "" });
    if (bas && !window.HPSes) { a.currentTime = bas; a.addEventListener("loadedmetadata", function () { if (no === istek && a.currentTime < bas - 1) a.currentTime = bas; }, { once: true }); }
    if (!dursun) cal(); kilitEkrani(); yaz();   /* dokunuşla aynı anda başlatılmalı, yoksa telefon sesi engeller */
    zamanlar(no);
  }
  var ZA = {}, onZ = 0;
  /* sesle birlikte telefona indirilmişse (oku/sesindir.js) oradan; eski sürümse ancak internet yokken */
  function zamanGetir(u) {
    var ag = function () { return fetch(u + SUR); };
    if (!window.caches || al("hp_ses_ind", "") !== "1") return ag();
    return caches.open("hp-ses").then(function (c) { return c.match(u); }).catch(function () {}).then(function (r) {
      return !r ? ag() : r.headers.get("x-v") === SUR ? r : ag().then(function (y) { return y.ok ? y : r; }, function () { return r; });
    });
  }
  function zamanAl(n) {
    return ZA[n] || (ZA[n] = zamanGetir(KOK + kod + "/" + n + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { return d.k || []; }).catch(function (e) { delete ZA[n]; throw e; }));
  }
  function zamanlar(no) {
    zamanAl(s).then(function (k) {
      if (no !== istek) return; K = k; donBasla();
      if (varilan) sayfaBasi(varilan); else if (a.paused && takipte) { simdi = bul(a.currentTime); ciz(true); }
    })
      .catch(function () { if (no === istek && cub && !a.paused && !a.error && a.readyState > 2) ipucu("Okunan yer gösterilemiyor, ses devam ediyor"); });
  }
  function topla() {
    istek++; K = []; s = 0; oneriSil(); simdi = -1; varilan = 0; sil();
    if (cub) { cub.remove(); cub = null; } document.documentElement.classList.remove("sesA");
  }
  /* bu kitabın sesi başka sayfadayken sürüyorsa çubuk onu devralır. d: ses.js'teki kayıt (yoksa çubuk kapanır) */
  function devral(d) {
    if (!d || d.k !== kod) { topla(); return; }
    bagla(); var ayni = s === d.s && K.length, q = new URLSearchParams(location.search), no = ++istek,
      izler = cub && takipte || q.get("dn") === "1";   /* geri tuşuyla önbellekten açılan sayfa ya da kenardaki düğmenin "kitaba dön"ü */
    s = d.s; simdi = -1; varilan = 0; elle = 0; cubuk(); HPSes.sahiplen(); yaz(); kilitEkrani();
    /* Ses ile kitap ayrı sayfada kalmasın: duran ses başka sayfadaysa çubuk kapanır, "Dinle" açık sayfadan başlar ve kaldığı yeri de sorar (dinle).
       Çalan seste kitap onun sayfasına gider; yalnız belli bir yerden (işaret, arama) açıldıysa orada kalır, oraya götüren düğme çıkar */
    takipte = false; setTimeout(function () {
      if (no !== istek) return;
      var n = sesSayfasi(s, a.currentTime), yer = +q.get("s") || q.get("ay") === "1", dur = a.paused && !HPSes.bekler();
      if (izler || !n || n === bakilan || !yer && !dur) { if (!elle) yereGit(); }
      else if (dur) kapat();
      else oneri("Dinlenen yer: " + yerAdi(n), "Oraya git", yereGit);
    }, 450);
    if (ayni) donBasla(); else { K = []; sil(); zamanlar(no); }
  }
  function kapat() {
    dispatchEvent(new Event("rk-dinle-kapandi"));   /* okunus.js bekleyen düzeltmeleri gönderir */
    if (window.HPSes) { HPSes.bitir(); topla(); yerHazir(); return; }   /* önce bitir: kalınan cümle K'den bulunur */
    topla();
    a.pause(); a.removeAttribute("src"); a.load();
    try { navigator.mediaSession.metadata = null; navigator.mediaSession.playbackState = "none"; } catch (e) {}
  }

  /* ---------- telefona indirme (oku/sesindir.js) ---------- */
  /* ekrandaki bölüm: {kod, ad, L: kayıtlar}. Bölümün son sayfası, sonrakinin başladığı sayfadır */
  function bolum() {
    var L = (kitap.icindekiler || []).filter(function (x) { return x.s; }), i = -1; L.forEach(function (x, j) { if (x.s <= bakilan) i = j; });
    if (i < 0) return null;
    var no = function (x) { if (!YER) return x; while (x <= 3000 && !YER[x]) x++; return YER[x] ? YER[x][0] : SES[SES.length - 1]; };   /* kitap sayfası → kayıt */
    var j = i + 1; while (L[j] && L[j].s <= L[i].s) j++;   /* aynı sayfada başlayan bölümler */
    var b = no(L[i].s), s = L[j] ? no(L[j].s) : SES[SES.length - 1];
    return { kod: kod.replace(/^os/, ""), ad: L[i].ad, L: SES.filter(function (x) { return x >= b && x <= s; }) };
  }
  function indirAc() {
    if (!window.HPSes || !window.caches) { ipucu("Bu tarayıcıda telefona indirilemiyor"); return; }
    HPSes.indirici().then(function (H) { H.surum(DEPO, SUR); H.pencere(bolum()); }, function () { ipucu("Açılamadı. İnternet bağlantınızı denetleyin."); });
  }

  /* ---------- ayarlar ---------- */
  function ayar() {
    var p = document.createElement("div"); p.className = "perde dnP";
    p.innerHTML = '<div class="kutu"><button type="button" class="kp" aria-label="Kapat">' + S('<path d="M6 6l12 12M18 6 6 18"/>') + '</button><h3>Sesli okuma</h3><h4>Okuma hızı</h4><div class="se hz"><button type="button" data-h="-1" aria-label="Yavaşlat">−</button><b aria-live="polite"></b><button type="button" data-h="1" aria-label="Hızlandır">+</button></div><h4>Okunan yeri göster</h4><div class="se"><button type="button" data-t="kelime">Kelime kelime</button><button type="button" data-t="cumle">Cümle cümle</button><button type="button" data-t="yok">Gösterme</button></div>' +
      '<h4>Ekran kapanınca ya da başka uygulamaya geçince</h4><div class="se"><button type="button" data-a="1">Çalmaya devam et</button><button type="button" data-a="0">Dursun</button></div>' +
      '<h4>İnternetsiz dinlemek için</h4><div class="se"><button type="button" data-in="1">Telefona indir</button></div>' +
      "<p>Bu kayıt insan sesi değildir, yapay zekâ ile seslendirilmiştir. Telaffuz hatası olabilir.</p></div>";
    var boya = function () {
      [].forEach.call(p.querySelectorAll("[data-t]"), function (b) { b.setAttribute("aria-pressed", b.dataset.t === takip()); });
      [].forEach.call(p.querySelectorAll("[data-a]"), function (b) { b.setAttribute("aria-pressed", (b.dataset.a === "1") === arka()); });
      p.querySelector(".hz b").textContent = hiz() === 1 ? "Normal" : String(hiz()).replace(".", ",") + " kat";
    };
    var hazir = false; p.addEventListener("pointerdown", function () { hazir = true; });
    p.onclick = function (e) {
      if (e.target === p) { if (hazir) p.remove(); return; }
      var b = e.target.closest("button"); if (!b) return;
      if (b.className === "kp") { p.remove(); return; }
      if (b.dataset.in) { p.remove(); indirAc(); return; }
      if (b.dataset.t) koy("rk_ses_takip", b.dataset.t); else if (b.dataset.a) koy("rk_ses_arka", b.dataset.a);
      else { koy("rk_ses_hiz", HIZ[Math.max(0, Math.min(HIZ.length - 1, HIZ.indexOf(hiz()) + +b.dataset.h))]); if (a) a.playbackRate = hiz(); yaz(); }
      boya(); ciz(false);
    };
    boya(); document.body.appendChild(p);
  }

  document.addEventListener("visibilitychange", function () { if (!a) return; if (document.hidden) { if (!arka()) a.pause(); } else if (!a.paused) { elle = 0; donBasla(); } });
  ["touchmove", "wheel"].forEach(function (t) { addEventListener(t, function () { elle = Date.now(); }, { passive: true }); });
  addEventListener("resize", function () { if (cub) ciz(false); });

  /* 5, 6, 7, 12: "5-7, 12" */
  function aralik(L) {
    var o = []; L.forEach(function (n) { var z = o[o.length - 1]; if (z && n - z[1] <= 1) z[1] = n; else o.push([n, n]); });
    return o.map(function (x) { return x[0] === x[1] ? x[0] : x[0] + "-" + x[1]; }).join(", ");
  }
  /* "Dinle", ekrana dokununca alttan çıkan kaydırma çubuğundadır; yalnız sesi olan sayfada görünür */
  function dugYaz() { if (dug) dug.hidden = !sesiVar(bakilan); }

  window.rkDinle = {
    depo: { b: DEPO, v: SUR },   /* oku/dinlesec.js: ana ekrandaki Dinle */
    /* ekrandaki sayfa değişince çağrılır */
    sayfa: function (n) { bakilan = n; if (s && n === okunan()) takipte = true; dugYaz(); },
    /* kitap yazılınca çağrılır. metin: {paragraf(s, ix), kutular(p, off, len), satirlar(kutular)} */
    kur: function (k, kt, metin) {
      kod = k; kitap = kt; M = metin;
      var os = /^os/.test(kod), bak = function () { if (window.HPSes) { HPSes.donus = devral; if (HPSes.durum()) devral(HPSes.durum()); } };
      if (!os) bak();
      fetch(KOK + "liste.json").then(function (r) { return r.ok ? r.json() : {}; }).then(function (L) {
        SES = L[kod] || []; EK = L.ek || {};
        if ((L.yer || []).indexOf(kod) < 0) return null;
        return fetch(KOK + kod + "/yer.json" + SUR + "." + SES.length).then(function (r) { if (!r.ok) throw 0; return r.json(); });
      }).then(function (y) { YER = y; }).catch(function () { SES = []; }).then(function () {
        if (os) bak();   /* süren ses, sayfa ile kaydın eşlemesi bilinince devralınır */
        var kon = document.getElementById("okKon"); if (!SES.length || !kon) return;
        if (window.HPSes && al("hp_ses_ind", "") === "1") HPSes.indirici().then(function (H) { H.surum(DEPO, SUR); }).catch(function () {});
        dug = document.createElement("button"); dug.type = "button"; dug.className = "dnB"; dug.setAttribute("aria-label", "Dinle"); dug.innerHTML = (window.rkSim ? rkSim("🔊", 1) : "") + "<span>Dinle</span>";
        dug.onclick = function (e) { e.stopPropagation(); dinle(bakilan); }; kon.insertBefore(dug, kon.firstChild); dugYaz();
        yerHazir();
      }).catch(function () {});
    },
    indir: indirAc,
    /* "Okunuşu düzelt" penceresi (okunus.js, yalnız yönetici) */
    acik: function () { return !!cub; },
    sesiVar: sesiVar,
    dur: function () { if (!cub || a.paused) return false; a.pause(); return true; },
    surdur: function () { if (cub && a.paused) cal(); },
    kelimeler: function (sf, ix, off, len) {
      /* cümlesi önceki sayfadan süren kelime önceki kayıtta okunmuş olabilir: önce çalan kayda bakılır */
      var n = YER ? (YER[sf] || [])[0] : SES.indexOf(sf) >= 0 ? sf : 0, D = [cub ? s : 0, n, n && sonrasi(n)].filter(function (x, i, L) { return x && L.indexOf(x) === i; }), ilk = null;
      return D.reduce(function (p, m) {
        return p.then(function (r) {
          return r || zamanAl(m).then(function (k) {
            var L = k.filter(function (x) { return (x[6] || m) === +sf && x[0] === +ix; }), i = L.findIndex(function (x) { return x[1] < off + len && x[1] + x[2] > off; }), o = { n: m, v: SUR, u: cub && m === s && a.currentSrc || DEPO + kod.replace(/^os/, "") + "/" + m + ".mp3" + SUR, K: L, i: i };
            if (i >= 0) return o; if (m === n) ilk = o; return null;
          }, function () { return null; });
        });
      }, Promise.resolve(null)).then(function (r) { return r || ilk; });
    },
    /* menüden: ekrandaki sayfa; sesi yoksa hangi sayfaların dinlenebildiği söylenir */
    menu: function (sayfa) {
      var L = YER ? Object.keys(YER).map(Number).sort(function (x, y) { return x - y; }) : SES;
      var y = !s && !sesiVar(sayfa) && sonYer();
      if (sesiVar(sayfa)) dinle(sayfa);
      else if (y) oneri("Kaldığınız yer: " + yerAdi(y.sf), "Oradan dinle", function () { yerden(y.bs, y.bt, y.bf); });
      else ipucu(L.length ? "Bu sayfanın kaydı yok. Şimdilik " + aralik(L) + ". sayfalar dinlenebiliyor." : "Bu kitap henüz seslendirilmedi");
    }
  };
})();
