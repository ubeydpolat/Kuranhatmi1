/* Hatim Panoları – okuma uygulaması: ana ekranda bugünkü okuma süresi ve isteğe bağlı günlük hedef.
   Süre, okuma sayfalarının telefona yazdığı okuma geçmişinden (hp_gecmis) hesaplanır; hiçbir yere gönderilmez.
   Uygulamayı yalnız yer takibi için kullanana satır çıkmaz: bugün EN_AZ dakika okunmuşsa ya da hedef seçilmişse görünür.
   "0 dk" ya da "hedefe ulaşılmadı" yazılmaz. Hedef yalnız Risale-i Nur okuma süresi içindir: hp_sure_hedef (dakika).
   Okurken (kuran-oku, risale-oku) süre üst şeritte durur ve ilerler (ne yazacağı seçilir): bugün 1 dakika dolunca çıkar, dokununca aynı pencere açılır. Yanında o sürede okunan sayfa sayısı yazar; en dar ekranda sığmazsa yalnız süre kalır.
   Kutuda ne yazacağı pencereden seçilir (ustteki): hp_sure_ne "o" bu oturuş, yoksa bugün; hp_sure_tur "t" yalnız okunan tür (Risale okurken Risale), "h" hepsi,
   seçilmemişse Risale'de hedef varken Risale, yoksa hepsi. Hedef yalnız "bugün, yalnız Risale" iken yazılır.
   Tam mushaf sayfasında şerit gizliyken sayfanın üst satırındaki adın yanında yazar. İstemeyen kapatır (hp_sure_oku_yok).
   Süre okunana göre ayrılır (TUR): kaydın g alanı okuma sayfasında yazılır, eski kayıtlarda isimden bulunur (tur).
   Pencerenin başında bugün okunan sayfa sayısı, altında kitabın bu açılışında okunan yazar; aynı kitabın aynı sayfası günde bir kez sayılır (sayfalar).
   "Kayıtları sil": seçilen günün yalnız sayfa sayısı sıfırlanır (gunSil); dakikalar, işaretler, hatim kayıtları ve Gençler takibi değişmez.
     Kayda sl (silme anı) yazılır: o kayıt açık bir okuma sayfasına aitse sayfa da saydıklarını bırakır, silinen sayı geri yazılmaz.
     "Bütün kayıtlar" seçilirse okuma geçmişi ve tesbih adetleri (hp_zikir) tümüyle silinir (hepsiSil); hp_gecmis_sil (silme anı) açık okuma sayfasının sayacını da baştan başlatır.
     İşaretler, kalınan yerler, "Okudum"lar, hedef ve Gençler takibi (ko_tk) durur. Aile takibinde ebeveynin gördüğü süreler buradan gittiği için onlar da silinir.
   Satıra dokununca son 7 gün ve hedef seçimi açılır (☰ Menü → Okuma geçmişi'nden de açılır). */
(function () {
  "use strict";
  var RISALE = /\/risale-oku\//.test(location.pathname), EN_AZ = 5, HEDEF = [0, 10, 20, 30, 40, 60];
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  var GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var yaz = function (dk) { var h = Math.floor(dk / 60); return h ? h + " sa" + (dk % 60 ? " " + dk % 60 + " dk" : "") : dk + " dk"; };
  var hedef = function () { return Math.max(0, +LSg("hp_sure_hedef") || 0); };
  var TUR = [["r", "Risale-i Nur", "Risale"], ["k", "Kur'an-ı Kerîm", "Kur'an"], ["c", "Cevşen", "Cevşen"], ["h", "Hizbü'l-Kur'an", "Hizbü'l-Kur'an"], ["t", "Tesbihat ve dualar", "Tesbihat"]];
  function tur(x) {
    if (x.g && TUR.some(function (y) { return y[0] === x.g; })) return x.g;
    var k = String(x.k || "").toLocaleLowerCase("tr").replace(/[’‘]/g, "'");
    return /risale/.test(k) ? "r" : /hizb.*kur/.test(k) ? "h" : /cevşen|hakaik/.test(k) ? "c" : /kur'?an|üç aylar|hatim|hatmi|cüz/.test(k) ? "k" : "t";
  }
  /* günün dakikası türlere bölünür; küsuratı en çok olandan tamamlanır ki parçaların toplamı günün toplamını tutsun */
  function bol(S, dk) {
    var R = {}, A = Object.keys(S), t = 0; A.forEach(function (k) { t += R[k] = Math.floor(S[k] / 60); });
    A.sort(function (a, b) { return S[b] % 60 - S[a] % 60; }).forEach(function (k) { if (t < dk) { R[k]++; t++; } });
    return R;
  }
  var oku = function () { var L = []; try { L = JSON.parse(LSg("hp_gecmis") || "[]") || []; } catch (e) {} return Array.isArray(L) ? L : []; };
  /* sayfanın okunmuş sayılması için ekranda kalması gereken saniye: olağan okuma süresinin üçte biri (hızlı okuyan da sayılsın).
     Kur'an ve evradda süre oku/takip.js'ten (dolu mushaf sayfası 90 sn); Risale'de saniyede 20 Latin, 14 Osmanlıca harf */
  function gerek(el) {
    if (!RISALE && window.HPTakip && HPTakip.sayfaSn) return Math.max(5, HPTakip.sayfaSn(el) / 3);
    var y = el.textContent, a = (y.match(/[\u0621-\u064a\u066e-\u06d3]/g) || []).length, l = (y.match(/[A-Za-z\u00c0-\u024f]/g) || []).length;
    return Math.max(5, (l / 20 + a / 14) / 3);
  }
  /* şu anda okunuyor mu: okuma sayfası açık, üstünde pencere yok ve yazı yazılmıyor. Kitap listesi, kapak, ayarlar, mesajlar ve Claude penceresi okuma sayılmaz.
     Okuma süresi (kuran-oku, risale-oku: HPGecmis) ve Gençler / Aile ölçümü (takip.js) aynı kuralı kullanır */
  function okunuyor() {
    var a = document.activeElement;
    if (a && a.matches && a.matches("textarea,[contenteditable=true],input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=button])") && a.getClientRects().length) return false;
    if (document.querySelector("dialog[open]")) return false;
    var tkr = document.querySelector(".tkrMod"); if (!tkr && !document.querySelector(RISALE ? "#icerik .sayfa:not(.kapak)" : "#icerik > :not(.yuk)")) return false;
    var el = document.elementFromPoint(innerWidth / 2, innerHeight / 2);   /* sayfaların arasındaki boşluk gövdeye denk gelir: okuma sürer */
    return !el || el === document.body || el === document.documentElement || !!el.closest(tkr ? ".tkrMod" : "#icerik") && !el.closest(".kapak");
  }
  /* kayıtlardaki ayrı sayfa sayısı: aynı yer yeniden açılınca kalınan sayfa ikinci kez sayılmaz.
     p: aradan sayfa atlanmışsa okunan sayfalar; p'siz eski kayıtta hangileri olduğu bilinmiyorsa sayısı eklenir */
  function sayfalar(L) {
    var S = {}, n = 0;
    L.forEach(function (x) {
      var P = Array.isArray(x.p) ? x.p : null, i; if (!P && x.n && x.n === x.b - x.a + 1) for (P = [], i = x.a; i <= x.b; i++) P.push(i);
      if (P) P.forEach(function (s) { S[x.k + "|" + x.y + "|" + s] = 1; }); else n += +x.n || 0;
    });
    return n + Object.keys(S).length;
  }
  /* sayfa sayısı olan günler, yeniden eskiye: [{ g: gün, n }] */
  function sayfaGun() {
    var G = {}; oku().forEach(function (x) { if (x && x.t && +x.n) { var k = new Date(x.t).toDateString(); (G[k] = G[k] || []).push(x); } });
    return Object.keys(G).map(function (k) { return { g: k, n: sayfalar(G[k]) }; }).sort(function (a, b) { return new Date(b.g) - new Date(a.g); });
  }
  function gunSil(g) {
    var L = oku(), z = Date.now();
    L.forEach(function (x) { if (x && x.t && new Date(x.t).toDateString() === g) { x.a = x.b = x.n = 0; delete x.p; x.sl = z; } });
    try { localStorage.setItem("hp_gecmis", JSON.stringify(L)); } catch (e) { return; }
    silindi();
  }
  function hepsiSil() {
    try { localStorage.setItem("hp_gecmis_sil", String(Date.now())); localStorage.setItem("hp_gecmis", "[]"); localStorage.removeItem("hp_zikir"); } catch (e) { return; }
    silindi();
  }
  function silindi() {
    /* yedekteki eski sayı beklemeden yenilensin (oku/yedek.js: i boşsa ilk bakışta gönderilir) */
    try { var Y = JSON.parse(LSg("hp_yedek") || "null"); if (Y && Y.i) { Y.i = ""; localStorage.setItem("hp_yedek", JSON.stringify(Y)); } } catch (e) {}
    dispatchEvent(new Event("hpgecmis"));   /* alttaki Okuma geçmişi penceresi yenilensin (bildirim.js) */
  }
  var bugunku = function () { var g = new Date().toDateString(); return oku().filter(function (x) { return x && x.t && new Date(x.t).toDateString() === g; }); };
  /* son n günün dakikaları: [{ d: gün, dk, T: { tür: dk } }], bugün başta */
  function gunler(n) {
    var G = {}, R = [];
    oku().forEach(function (x) { if (x && x.t) { var k = new Date(x.t).toDateString(); var g = G[k] = G[k] || { s: 0, T: {} }, r = tur(x), s = +x.s || 0; g.s += s; g.T[r] = (g.T[r] || 0) + s; } });
    for (var i = 0; i < n; i++) { var d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - i); var g = G[d.toDateString()] || { s: 0, T: {} }, dk = Math.floor(g.s / 60); R.push({ d: d, dk: dk, T: bol(g.T, dk) }); }
    return R;
  }

  var st = document.createElement("style");
  st.textContent =
    "#sureSat{display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:0 0 10px;padding:9px 12px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:inherit;font-size:.94rem;font-weight:700;text-align:left;cursor:pointer}" +
    "#sureSat svg{flex:none}#sureSat span{flex:1;min-width:0}#sureSat i{font-style:normal;opacity:.7}#sureSat small{display:block;font-size:.82rem;font-weight:600;opacity:.8;margin-top:2px}" +
    ".sureB{display:block;height:7px;border-radius:4px;background:var(--cizgi,#e7cfa9);overflow:hidden}.sureB b{display:block;height:100%;border-radius:4px;background:#d9ad3f}#sureSat .sureB{flex-basis:100%}" +
    ".sureG{display:grid;grid-template-columns:auto 1fr auto;gap:9px 10px;align-items:center;margin:4px 0 12px;font-size:.95rem}.sureG em{font-style:normal;font-weight:700;text-align:right;white-space:nowrap}" +
    ".sureH{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.sureH button{flex:1 0 28%;min-height:42px;border-radius:10px;border:1px solid var(--cizgi,#e7cfa9);background:transparent;color:inherit;font:inherit;font-weight:700}.sureH button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}" +
    ".sureC{display:flex;align-items:center;gap:10px;min-height:44px;font-weight:600}.sureC input{width:22px;height:22px;margin:0;accent-color:#b8892d}.kutu .not{font-size:.88rem;opacity:.8;margin:8px 0 0}" +
    /* okuma sayfası: vakit · süre · sayfa · kalan */
    "#ustBant.sureV .sat{display:flex;justify-content:space-between}#ustBant.sureV .sat>*{flex:0 0 auto}#ustBant.sureV #vakit{flex:0 1 auto;min-width:0}" +
    /* görünüşü sayfa kutusuyla (.syfK) aynı; yer darsa .dar simgesiz, .dar2 ayrıca küçük rakam ve dar kenar */
    "#sureB{margin:0;min-height:0;gap:4px;cursor:pointer}#sureB[hidden]{display:none}#sureB svg{flex:none}#sureB b{margin-right:0}#sureB i{font-style:normal;opacity:.75}#sureB.dar svg,#sureB.dar2 svg{display:none}#ustBant #sureB.dar2{padding:0 5px;gap:2px}#sureB.dar2 b{font-size:inherit}" +
    "html.tamS.sureY .sayfa .sbas>span:first-child{white-space:nowrap}html.tamS.sureY .sayfa .sbas>span:first-child::after{content:' · ' var(--sureM)}html.tamS.sureY .tamN>span:last-child::before{content:var(--sureM) ' · '}" +
    ".sureS{margin:0 0 14px;padding:10px 12px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);text-align:center;font-weight:700}.sureS b{font-size:1.5rem}.sureS small{display:block;font-size:.88rem;font-weight:600;opacity:.85;margin-top:2px}.sureK td small{font-size:.82rem;font-weight:600;opacity:.8}" +
    ".sureU{margin:0 0 14px;padding:4px 12px 10px;border:1px solid var(--cizgi,#e7cfa9);border-radius:12px}.sureU .sureH{margin:0 0 6px}.sureU .not{text-align:center}" +
    ".sureTm>.kutu,.sureTm>.hpAyarK{position:relative;box-sizing:border-box;max-width:none;height:100%;max-height:none;border-radius:0;padding:0 max(14px,calc(50% - 280px)) calc(10px + env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain}.perde.sureTm{z-index:45;padding:0}" +
    ".sureTm .bas{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;margin:0 0 6px;padding:calc(6px + env(safe-area-inset-top)) 0 6px;background:inherit}.sureTm .bas h2{flex:1;margin:0;font-size:1.2rem;text-align:left}.perde.sureTm .bas .x{width:42px;height:42px;padding:0;border:1px solid var(--cizgi,#e7cfa9);border-radius:50%;background:transparent;color:inherit;font:700 1.1rem/1 system-ui,sans-serif}.sureTm>.kutu .bas{background:var(--card)}.sureTm>.hpAyarK .bas{background:var(--kart,#fff8ee)}" +
    ".sureTm .sureS{margin:0 0 8px;padding:5px 10px 7px}.sureTm .sureU{margin:0 0 8px;padding:0 10px 6px}.sureTm .sureU .sureH{margin:0 0 5px}.sureTm .sureU .not{margin:0;line-height:1.3}.sureTm .sureC{min-height:40px}.sureTm .sureH button{min-height:38px;padding:0 4px}.sureTm .sureH.alti{flex-wrap:nowrap;margin:4px 0 6px}.sureTm .sureH.alti button{flex:1 1 0;min-width:0}" +
    ".sureTm .sureT{margin:0 0 3px;text-align:left}.sureT.sil{display:flex;align-items:center;justify-content:space-between;gap:8px}.sureTm .sureT button{flex:none;width:auto;position:relative;min-height:28px;margin:-5px 0 -3px auto;padding:0 8px;border:1px solid var(--cizgi,#e7cfa9);border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:.82rem;font-weight:700}.sureTm .sureT button::after{content:'';position:absolute;inset:-6px -4px}.sureT.sil span{white-space:nowrap}.sureTm .sureG{gap:1px 10px;margin:0 0 5px;font-size:.92rem;line-height:1.4}.sureTm .sureK{margin:0 0 6px;font-size:.92rem;line-height:1.3}.sureTm .sureK th,.sureTm .sureK td{padding:4px 2px}.sureTm .sureP{margin:0}.sureTm .sureP small{display:inline;margin-left:8px}.sureTm .not{font-size:.82rem;line-height:1.3;margin:0}" +
    ".sureOk{position:sticky;bottom:calc(-10px - env(safe-area-inset-bottom));height:0;visibility:hidden;text-align:center;pointer-events:none}.sureOk.var{visibility:visible}.sureOk::before{content:'⌄';position:absolute;left:50%;bottom:14px;width:36px;height:36px;margin-left:-18px;border-radius:50%;background:#d9ad3f;color:#1d2a24;font:800 1.4rem/1.05 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)}" +
    ".sureT{margin:0 0 12px;text-align:center}.sureK{width:100%;border-collapse:collapse;margin:0 0 14px;font-size:.95rem}.sureK th,.sureK td{padding:7px 2px;border-bottom:1px solid var(--cizgi,#e7cfa9);text-align:right;white-space:nowrap}.sureK th{font-size:.82rem;opacity:.8}.sureK td{font-weight:700}.sureK tr>:first-child{text-align:left;font-weight:600;white-space:normal}.sureP{margin:12px 0 0;font-weight:700}.sureP small{display:block;font-size:.88rem;font-weight:600;opacity:.8;margin-top:2px}";
  document.head.appendChild(st);

  function ciz() {
    var ana = document.getElementById("liste"), eski = document.getElementById("sureSat"), M = window.HPMetin;
    var ekr = ana && ana.getAttribute("data-ekran"), bu = gunler(1)[0], dk = bu.dk, h = hedef(), rs = bu.T.r || 0;
    var gor = ana && ekr !== "giris" && (ekr === "kayitsiz" || ana.querySelector("a.yer")) && (!M || M.goster("sure_satir")) && (h || dk >= EN_AZ);
    if (!gor) { if (eski) eski.remove(); return; }
    var y = !dk ? "Günlük Risale hedefiniz " + yaz(h) : "Bugün " + yaz(dk) + " okudunuz";
    var A = TUR.filter(function (x) { return bu.T[x[0]] > 0; }); if (A.length) y += "<small>" + (A.length > 1 ? A.map(function (x) { return x[2] + " " + yaz(bu.T[x[0]]); }).join(" · ") : A[0][1]) + "</small>";
    if (h && dk) y += "<small>" + (rs >= h ? "Risale hedefi tamam ✓" : "Risale hedefi " + yaz(h)) + "</small>";
    var ic = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg><span>' + y + '</span><i>›</i>' +
      (h && rs ? '<span class="sureB"><b style="width:' + Math.min(100, Math.round(100 * rs / h)) + '%"></b></span>' : "");
    var b = eski || document.createElement("button");
    if (b._ic !== ic) { b.innerHTML = ic; b._ic = ic; }
    if (eski) return;
    b.id = "sureSat"; b.type = "button"; b.onclick = panel;
    var k = document.getElementById("kitaplar"); if (k && k.parentNode === ana) ana.insertBefore(b, k.nextSibling); else ana.insertBefore(b, ana.querySelector("a.yer,.hkKart,#shKart,.anaIs,.anaKl") || ana.firstChild);
  }

  /* bu oturuş: en son okuma ve ondan önce yarım saatten az arayla gelenler (kitap değişse de sürer); yarım saattir okunmuyorsa boş */
  function oturus() {
    var ARA = 18e5, L = oku().filter(function (x) { return x && x.t; }).sort(function (a, b) { return b.t - a.t; }), bas = Date.now(), R = [];
    for (var i = 0; i < L.length; i++) { var x = L[i], bit = Math.max(+x.e || 0, x.t + (+x.s || 0) * 1000); if (bas - bit > ARA) break; R.push(x); bas = Math.min(bas, x.t); }
    return R;
  }
  /* üst şeritteki kutuda yazan: seçime göre süre, sayfa, hedef ve ne olduğu */
  function ustteki() {
    var g = window.HPGecmis && HPGecmis.tur ? HPGecmis.tur() : "r", o = LSg("hp_sure_ne") === "o", s = LSg("hp_sure_tur"), y = s ? s === "t" : g === "r" && hedef() > 0;
    var T = TUR.filter(function (x) { return x[0] === g; })[0], L = (o ? oturus() : bugunku()).filter(function (x) { return !y || tur(x) === g; });
    var dk = o ? Math.floor(L.reduce(function (t, x) { return t + (+x.s || 0); }, 0) / 60) : y ? gunler(1)[0].T[g] || 0 : gunler(1)[0].dk;
    return { o: o, y: y, tur: T[2], dk: dk, sf: sayfalar(L), h: !o && y && g === "r" ? hedef() : 0, ad: (o ? "Bu oturuşta" : "Bugün") + " okuduğunuz " + (y ? T[1] : "bütün kitaplar") };
  }

  /* okuma sayfasının üst şeridindeki süre; sığmazsa önce simge, sonra büyük rakam, en son hedef bırakılır */
  function serit() {
    var bant = document.getElementById("ustBant"), sy = document.getElementById("sayfaB"), r = document.documentElement; if (!bant || !sy) return;
    var M = window.HPMetin, U = ustteki(), h = U.h, dk = U.dk, sf = U.sf, gor = dk > 0 && !LSg("hp_sure_oku_yok") && (!M || M.goster("sure_satir")), b = document.getElementById("sureB");
    if (!b) { b = document.createElement("button"); b.id = "sureB"; b.className = "syfK"; b.type = "button"; b.onclick = function (e) { e.stopPropagation(); panel(); }; sy.parentNode.insertBefore(b, sy); }
    b.setAttribute("aria-label", U.ad + ": " + yaz(dk) + (sf ? ", " + sf + " sayfa" : "") + (h ? ". Hedef " + yaz(h) : "")); b.hidden = !gor; bant.classList.toggle("sureV", gor); r.classList.toggle("sureY", gor); if (!gor) return;
    var kisa = "<b>" + dk + "</b> dk" + (h && dk >= h ? " ✓" : ""), uzun = h && dk < h ? "<b>" + dk + "</b><i>/"  + h + "</i> dk" : kisa;
    var koy = function (x) { b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/></svg>' + x; };
    var sat = b.parentNode, v = document.getElementById("vakit"), dolu = function () { return sat.scrollWidth > sat.clientWidth || (v && v.scrollWidth > v.clientWidth); };
    var ek = sf ? " · <b>" + sf + "</b>" : "", sade = kisa.replace(" ✓", ""), A = sf ? [[uzun + ek + " sayfa", ""], [uzun + ek + " sayfa", "dar"], [uzun + ek + " sayfa", "dar2"], [uzun + ek + " s.", "dar"], [uzun + ek + " s.", "dar2"], [kisa + ek + " s.", "dar"], [kisa + ek + " s.", "dar2"], [sade + ek + " s.", "dar2"]] : [];
    A.concat([[uzun, ""], [uzun, "dar"], [uzun, "dar2"], [kisa, "dar"], [kisa, "dar2"], [sade, "dar2"]]).some(function (x) { b.className = "syfK " + x[1]; koy(x[0]); return !dolu(); });
    r.style.setProperty("--sureM", '"' + kisa.replace(/<[^>]*>/g, "") + '"');
  }

  /* ekranı kaplayan sayfa; sığmazsa kayar ve altta ⌄ görünür. Geri tuşu yalnız bunu kapatır: ana ekranda geri.js, Risale'de sayfanın kendisi
     (.perde), Kur'an sayfasında buradaki geçmiş adımı (sureP) ile */
  var acikP = null, yoksay = false, KURAN = /\/kuran-oku\//.test(location.pathname);
  function adimSil() { if (history.state && history.state.sureP) { yoksay = true; history.back(); } }
  /* Kur'an sayfasının popstate'i önce bunu sorar; true: geri tuşu bu pencere içindi */
  function geri() {
    if (yoksay) yoksay = false; else if (acikP && acikP.isConnected) { acikP.remove(); acikP = null; } else return false;
    adimSil(); return true;
  }
  function pencere(baslik) {
    var P, d, kay;
    if (!document.getElementById("ustBant")) {
      if (!window.HPBild || !HPBild.pencere) return null;
      P = HPBild.pencere(baslik, 1); d = P.d || P.ic.closest(".hpAyar");
    } else {
      if (acikP && acikP.isConnected) return null;
      d = document.createElement("div"); d.className = "perde"; P = { ic: null };
      d.innerHTML = '<div class="kutu" role="dialog" aria-modal="true" aria-label="Okuma süreniz"><div class="bas"><h2>' + baslik + '</h2><button type="button" class="x" aria-label="Kapat">✕</button></div><div class="ic"></div></div>';
      P.ic = d.querySelector(".ic"); d.querySelector(".x").onclick = function () { d.remove(); acikP = null; if (KURAN) adimSil(); };
      document.body.appendChild(d); acikP = d;
      if (KURAN) try { history.pushState(Object.assign({}, history.state, { sureP: 1 }), ""); } catch (e) {}
    }
    d.classList.add("sureTm"); kay = d.firstElementChild;
    var ok = document.createElement("div"); ok.className = "sureOk"; ok.setAttribute("aria-hidden", "true"); kay.appendChild(ok);
    P.bak = function () { ok.classList.toggle("var", kay.scrollHeight - kay.clientHeight - kay.scrollTop > 12); };
    kay.addEventListener("scroll", P.bak, { passive: true }); addEventListener("resize", function f() { if (d.isConnected) P.bak(); else removeEventListener("resize", f); });
    return P;
  }
  function panel() {
    if (window.HPGecmis) HPGecmis();
    var P = pencere("⏱ Okuma süreniz"), ic = P && P.ic; if (!ic) return;
    var doldur = function () {
      var G = gunler(7), h = hedef(), en = 1, top = 0, rs = G[0].T.r || 0, T7 = {};
      var B = bugunku(), sf = sayfalar(B), O = oturus(), os = Math.floor(O.reduce(function (t, x) { return t + (+x.s || 0); }, 0) / 60), on = sayfalar(O), U = ustteki(), acik = !LSg("hp_sure_oku_yok"), SG = window.HPSecSil ? sayfaGun() : [], SV = window.HPSecSil && (oku().length || LSg("hp_zikir"));
      var sec = function (k, d, bas, ad) { return '<button type="button" data-s="' + k + '" data-d="' + d + '" aria-pressed="' + bas + '">' + ad + "</button>"; };
      var TS = function (k) { var n = sayfalar(B.filter(function (x) { return tur(x) === k; })); return n ? "<small> · " + n + " sayfa</small>" : ""; };
      G.forEach(function (g) { Object.keys(g.T).forEach(function (k) { T7[k] = (T7[k] || 0) + g.T[k]; }); top += g.dk; en = Math.max(en, g.dk); });
      ic.innerHTML = (sf ? '<p class="sureS">Bugün <b>' + sf + "</b> sayfa okudunuz" + (on && O.length < B.length ? "<small>Bu oturuşunuzda " + on + " sayfa · " + yaz(os) + "</small>" : "") + "</p>" : "") +
        '<div class="sureU"><label class="sureC"><input type="checkbox"' + (acik ? " checked" : "") + ">Okurken en üstte göster</label>" + (acik ? '<div class="sureH">' + sec("hp_sure_ne", "", !U.o, "Bugün") + sec("hp_sure_ne", "o", U.o, "Bu oturuş") + '</div><div class="sureH">' + sec("hp_sure_tur", "t", U.y, "Yalnız " + U.tur) + sec("hp_sure_tur", "h", !U.y, "Hepsi") +
          '</div><p class="not">Üstte yazan: <b>' + yaz(U.dk) + (U.sf ? " · " + U.sf + " sayfa" : "") + "</b><br>" + U.ad + (U.h ? " (hedef " + yaz(U.h) + ")" : "") + ".</p>" : "") + "</div>" +
        (top || SV ? '<p class="sureT' + (SV ? " sil" : "") + '">' + (top ? "<span>Son 7 gün: <b>" + yaz(top) + "</b></span>" : "") + (SV ? '<button type="button" class="sureX">Kayıtları sil</button>' : "") + "</p>" : "") + '<div class="sureG">' + G.map(function (g, i) {
        return "<span>" + (i ? GN[g.d.getDay()] : "Bugün") + '</span><span class="sureB"><b style="width:' + Math.round(100 * g.dk / en) + '%"></b></span><em>' + (g.dk ? yaz(g.dk) : "–") + "</em>";
      }).join("") + "</div>" + (top ? '<table class="sureK"><tr><th>Ne okundu</th><th>Bugün</th><th>Son 7 gün</th></tr>' +
        TUR.filter(function (x) { return T7[x[0]] > 0; }).map(function (x) { return "<tr><td>" + x[1] + "</td><td>" + (G[0].T[x[0]] ? yaz(G[0].T[x[0]]) : "–") + TS(x[0]) + "</td><td>" + yaz(T7[x[0]]) + "</td></tr>"; }).join("") + "</table>" : "") +
        '<p class="sureP">Risale için günlük hedef (dakika)' + (h && rs ? '<small>' + (rs >= h ? "tamam ✓" : "bugün " + rs) + "</small>" : "") + '</p><div class="sureH alti">' + HEDEF.map(function (x) { return '<button type="button" data-h="' + x + '" aria-pressed="' + (x === h) + '">' + (x || "Yok") + "</button>"; }).join("") + "</div>" +
        '<p class="not">Uygulamadan okuduğunuzdur; hızlı geçilen sayfa, açık pencere ve mesaj yazma sayılmaz. 5 dakika dokunulmazsa durur, yarım saat arada yeni oturuş başlar.</p>';
      P.bak();
      [].forEach.call(ic.querySelectorAll("[data-h]"), function (b) { b.onclick = function () { LSs("hp_sure_hedef", +b.getAttribute("data-h") ? b.getAttribute("data-h") : ""); doldur(); ciz(); serit(); }; });
      if (SV) ic.querySelector(".sureX").onclick = function () {
        var bu = new Date().toDateString(), dn = new Date(); dn.setHours(12, 0, 0, 0); dn.setDate(dn.getDate() - 1); dn = dn.toDateString();
        HPSecSil({ baslik: "Hangi kayıt silinsin?", secili: SG.length && SG[0].g === bu ? 1 : -1, yer: ic.closest(".sureTm"),
          liste: [{ ad: "Bütün kayıtlar", alt: "süre ve sayfa", soru: "Bütün okuma kayıtlarınız silinsin mi?", not: "Geri alınamaz. Bugüne kadarki okuma süresi, sayfa sayısı, okuma geçmişi ve tesbih adetleri silinir. İşaretleriniz ve hatim kayıtlarınız kalır." }].concat(SG.map(function (x) {
            var d = new Date(x.g), o = { day: "numeric", month: "long", weekday: "short" }; if (d.getFullYear() !== new Date().getFullYear()) o.year = "numeric";
            var ad = x.g === bu ? "Bugün" : x.g === dn ? "Dün" : d.toLocaleDateString("tr-TR", o);
            return { ad: ad, alt: x.n + " sayfa", soru: ad + ": " + x.n + " sayfa silinsin mi?", not: "Geri alınamaz. Okuma süreniz ve işaretleriniz kalır." };
          })),
          sil: function (i) { if (i) gunSil(SG[i - 1].g); else hepsiSil(); doldur(); ciz(); serit(); } });
      };
      ic.querySelector(".sureC input").onchange = function () { LSs("hp_sure_oku_yok", this.checked ? "" : "1"); doldur(); serit(); };
      [].forEach.call(ic.querySelectorAll("[data-s]"), function (b) { b.onclick = function () { LSs(b.getAttribute("data-s"), b.getAttribute("data-d")); doldur(); serit(); }; });
    };
    doldur();
  }

  var ana = document.getElementById("liste");
  if (ana) { new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] }); setTimeout(ciz, 0); }
  addEventListener("pageshow", ciz); document.addEventListener("visibilitychange", function () { if (!document.hidden) ciz(); });
  if (document.getElementById("ustBant")) {
    setTimeout(serit, 0); setInterval(function () { if (!document.hidden) serit(); }, 15000); addEventListener("resize", serit);
    addEventListener("pageshow", serit); document.addEventListener("visibilitychange", function () { if (!document.hidden) serit(); });
    /* vakit ya da sayfa yazısı değişince yer yeniden ölçülür */
    ["kalan", "sayfaB"].forEach(function (k) { var x = document.getElementById(k); if (x) new MutationObserver(serit).observe(x, { childList: true, characterData: true, subtree: true }); });
  }
  window.HPSure = { gerek: gerek, okunuyor: okunuyor, panel: panel, geri: geri, TUR: TUR, tur: tur };
})();
