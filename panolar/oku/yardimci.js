/* Hatim Panoları – okuma uygulaması: YETKİLİ YARDIMCI BÖLÜMÜ
 * Yalnız yardımcıya gönderilen linkle (…/oku/?yrd=ANAHTAR) açılmış cihazda yüklenir (anahtar: hp_yrd_k).
 * ☰ Menü'de "👥 Hatim yönetimi": hatimler (dolu/boş) → kişiler ve boş yerler → kişi ekle, düzelt, taşı, çıkar;
 * yeri WhatsApp/SMS ile gönder; hatmin cüz listesini ve kişinin cüz çizelgesini resim olarak indir/paylaş.
 * Yetkiyi sunucu denetler (Hatimyeral.gs: yrdIslem_); grup hatimleri gelmez. Her işlem Geçmiş'e yazılır, yöneticiye bildirim gider. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var KEY = LSg("hp_yrd_k"); if (!KEY) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var API = function () { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; };
  function post(op, g) {
    var b = { op: op, yk: KEY }; for (var k in g || {}) b[k] = g[k];
    return fetch(API(), { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { if (!r.ok) throw new Error("ag"); return r.json(); });
  }
  var HTM = [["kuran", "Dönerli Kur'an Hatmi"], ["kuran30", "Aylık Kur'an Hatmi"], ["kuranhf", "Haftalık Kur'an Hatmi"], ["ucaylar", "Üç Aylar Hatmi"], ["cevsen", "Cevşen Hatmi"], ["hizbk", "Hizbü'l-Kur'an Hatmi"]];
  var AD = {}; HTM.forEach(function (x) { AD[x[0]] = x[1]; });
  var KURANLI = function (p) { return /^kuran/.test(p); };
  var telHane = function (s) { var d = String(s || "").replace(/\D/g, ""); if (d.indexOf("90") === 0 && d.length >= 12) d = d.slice(2); if (d.charAt(0) === "0") d = d.slice(1); return d; };
  var iki = function (n) { return ("0" + n).slice(-2); };
  var gunu = function (t) { var d = new Date(t); return d.getFullYear() + "-" + iki(d.getMonth() + 1) + "-" + iki(d.getDate()); };
  var tarih = function (t) { var d = new Date(t); return iki(d.getDate()) + "." + iki(d.getMonth() + 1); };
  var bugunY = function () { var d = new Date(); return tarih(d) + "." + d.getFullYear(); };

  var css = document.createElement("style");
  css.textContent =
    ".yrK{position:fixed;inset:0;z-index:95;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}" +
    ".yrK>.ust{flex:none;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    ".yrK>.ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    ".yrK>.ust b{font-size:1.12rem;flex:1}.yrK>.gv{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}" +
    ".yrK .ic{max-width:520px;margin:0 auto;padding:14px 14px 60px}" +
    ".yrK .cp{display:flex;gap:6px;overflow-x:auto;margin:0 -14px 10px;padding:0 14px;scrollbar-width:none}.yrK .cp button{flex:none;background:var(--kart);border:1px solid var(--cizgi);color:var(--ink);border-radius:999px;padding:8px 13px;font:650 .9rem/1 system-ui,sans-serif;cursor:pointer}" +
    ".yrK .cp button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f;padding:7px 12px}" +
    ".yrK .ara,.yrS input,.yrS select{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:11px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink)}.yrK .ara{margin:0 0 10px}" +
    ".yrK .ls{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;overflow:hidden}" +
    ".yrK .ks{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;text-align:left;padding:10px 12px;cursor:pointer}.yrK .ks:last-child{border-bottom:0}" +
    ".yrK .ks .y{flex:none;width:58px;font-size:.8rem;color:var(--soft);font-weight:600}.yrK .ks .n{flex:1;min-width:0;font-weight:700;overflow-wrap:anywhere}.yrK .ks .n small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    ".yrK .ks.yb .n{font-weight:500;color:var(--soft);font-style:italic}.yrK .ks .o{flex:none;font-size:.8rem;color:var(--soft);font-weight:700}.yrK .ks .o.bg{color:#2e7d32}[data-theme=dark] .yrK .ks .o.bg{color:#8fd694}" +
    ".yrK .dg{display:flex;gap:8px;margin:0 0 10px}.yrK .dg button{flex:1;border-radius:999px;padding:12px 8px;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
    ".yrK .msj{text-align:center;color:var(--soft);margin:30px 8px}.yrK .rs{display:block;width:100%;border-radius:8px;border:1px solid var(--cizgi);cursor:zoom-in}.yrK .rsK{overflow:auto}.yrK .rsK.by .rs{width:240%;cursor:zoom-out}" +
    ".yrS{position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    ".yrS>div{width:100%;max-width:480px;max-height:88vh;overflow:auto;box-sizing:border-box;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom)}" +
    ".yrS h3{margin:0 0 4px;font-size:1.08rem}.yrS p{margin:0 0 12px;color:var(--soft)}.yrS .h{color:#a3341f;min-height:1em;margin:10px 0 0}[data-theme=dark] .yrS .h{color:#ffb4ab}.yrS input,.yrS select{background:var(--bg)}" +
    ".yrS label{display:block;font-size:.85rem;color:var(--soft);font-weight:650;margin:8px 0 4px}" +
    ".yrS .d{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px}.yrS .iki{display:grid;grid-template-columns:1fr 1fr;gap:8px}" +
    ".yrS .d button,.yrS .iki button,.yrS .iki a{border-radius:999px;padding:12px 14px;font:650 .96rem/1.1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink);text-decoration:none;text-align:center}[data-theme=dark] .yrS .d button,[data-theme=dark] .yrS .iki button,[data-theme=dark] .yrS .iki a{border-color:var(--altin)}" +
    ".yrS .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}.yrS .kr,[data-theme=dark] .yrS .iki .kr{border-color:#a3341f!important;color:#a3341f!important}[data-theme=dark] .yrS .kr{border-color:#ffb4ab!important;color:#ffb4ab!important}" +
    ".yrS .on{display:flex;flex-direction:column;gap:6px;margin-top:6px}.yrS .on button{border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);border-radius:10px;padding:10px 12px;font:600 .95rem/1.2 system-ui,sans-serif;text-align:left;cursor:pointer}.yrS .on.kt{flex-direction:row;flex-wrap:wrap}";
  document.head.appendChild(css);

  /* ---------- katmanlar: her sayfanın ve pencerenin geçmişte bir adımı vardır; telefonun geri tuşu en üsttekini kapatır ---------- */
  var Y = [];
  var adim = function () { return +(history.state && history.state.yrd) || 0; };
  function koy(e) {
    document.body.appendChild(e); Y.push(e); e.style.zIndex = 94 + Y.length; document.documentElement.style.overflow = "hidden";
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    delete s.kor; s.yrd = Y.length; try { history.pushState(s, ""); } catch (x) {}
    return e;
  }
  function geri(n) { n = n || 1; if (adim() >= n) history.go(-n); else { while (n-- && Y.length) Y.pop().remove(); if (!Y.length) document.documentElement.style.overflow = ""; } }
  addEventListener("popstate", function (e) {
    var n = adim(), v = false; while (Y.length > n) { Y.pop().remove(); v = true; }
    if (v) { if (!Y.length) document.documentElement.style.overflow = ""; e.stopImmediatePropagation(); }
  }, true);
  function sayfa(baslik) {
    var s = document.createElement("div"); s.className = "yrK"; s.setAttribute("role", "dialog"); s.setAttribute("aria-modal", "true");
    s.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b>' + esc(baslik) + '</b></div><div class="gv"><div class="ic"></div></div>';
    s.querySelector("button").onclick = function () { geri(); }; koy(s); return s.querySelector(".ic");
  }
  /* pencere açıksa içi değişir, değilse yeni açılır */
  function pencere(html) {
    var s = Y[Y.length - 1]; if (!s || !s.classList.contains("yrS")) { s = document.createElement("div"); s.className = "yrS"; s.addEventListener("click", function (e) { if (e.target === s || (e.target.hasAttribute && e.target.hasAttribute("data-x"))) geri(); }); koy(s); }
    s.innerHTML = "<div>" + html + "</div>"; return s;
  }

  /* ---------- veri ---------- */
  var J = null, ana = null, hs = null;   /* ana: { ic }, hs: { ic, p, g, bos } */
  function al() {
    return post("yrdHepsi").then(function (j) { if (!j || j.error) throw new Error(j && j.error === "auth" ? "Yetki linki geçersiz. Linki yeniden isteyin." : (j && j.error) || "Bilgi alınamadı."); J = j; ciz(); });
  }
  var hataYaz = function (e) { return e && e.message && e.message !== "ag" && !/fetch|network|load failed|JSON/i.test(e.message) ? e.message : "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin."; };
  function ciz() { if (ana && ana.ic.isConnected) anaCiz(); if (hs && hs.ic.isConnected) hatimCiz(); }
  var sira = function (p, y) { return p === "cevsen" ? y.bl || y.yer : p === "hizbk" ? y.cz + ". bölüm" : p === "ucaylar" ? y.yer : y.cz + ". cüz"; };
  /* Bir hatimdeki satırlar: her kişi ve her boş yer ayrı (paylaşılan cüzde her yarı bir satır) */
  function satirlar(p, G) {
    var L = [];
    (G.yerler || []).forEach(function (y) {
      var o = function (x) { x.p = p; x.k = y.k; x.cz = y.cz; x.yer = y.yer; x.yaz = sira(p, y); x.grup = G.baslik; L.push(x); };
      if (!y.ad) return o({ ad: "" });
      if (!y.p) return o({ ad: y.ad, tel: y.tel, son: y.son });
      var ikiK = y.ad.indexOf("#") < 0 && (y.p.length === 2 || y.yb);
      y.p.forEach(function (z, i) { o({ ad: z.ad, tel: z.tel, son: z.son, ort: 1, yr: !ikiK ? 0 : y.yb ? 3 - y.yb : i + 1 }); });
      if (y.yb) o({ ad: "", yr: y.yb });
    });
    if (KURANLI(p) || p === "hizbk") L.sort(function (a, b) { return a.cz - b.cz || (a.yr || 0) - (b.yr || 0); });
    return L;
  }
  var YR = function (x) { return x.yr ? (x.yr === 1 ? " · ilk yarı" : " · ikinci yarı") : ""; };
  function hepsi() { var L = []; HTM.forEach(function (h) { var H = J.hatim[h[0]]; ((H && H.gruplar) || []).forEach(function (G) { L = L.concat(satirlar(h[0], G)); }); }); return L; }
  function isimler() { var S = {}, L = []; (J.adlar || []).concat(hepsi().map(function (x) { return x.ad; })).forEach(function (n) { if (n && !S[fold(n)]) { S[fold(n)] = 1; L.push(n); } }); return L.sort(function (a, b) { return a.localeCompare(b, "tr"); }); }
  var uyar = function (ad, q) { var P = fold(ad).split(/[^a-zçğıöşü0-9]+/); return fold(q).split(" ").every(function (w) { return P.some(function (z) { return z.indexOf(w) === 0; }); }); };
  var satirH = function (x, i, uzun) {
    var bg = x.son && gunu(x.son) === J.bugun, y = uzun ? "" : '<span class="y">' + esc(x.p === "ucaylar" ? "" : x.yaz) + "</span>";
    if (x.p === "ucaylar" || x.p === "cevsen") y = "";
    var alt = uzun ? AD[x.p] + (x.p === "kuran" || x.p === "cevsen" || x.p === "hizbk" ? " · " + x.grup : "") + " · " + x.yaz : x.p === "ucaylar" || x.p === "cevsen" ? x.yaz : "";
    if (!x.ad) return '<button type="button" class="ks yb" data-i="' + i + '">' + y + '<span class="n">Boş' + esc(YR(x)) + (alt ? "<small>" + esc(alt) + "</small>" : "") + '</span><span class="o">➕</span></button>';
    return '<button type="button" class="ks" data-i="' + i + '">' + y + '<span class="n">' + esc(x.ad) + "<small>" + esc(((alt ? alt : x.tel || "") + YR(x)).replace(/^ · /, "")) + '</small></span><span class="o' + (bg ? " bg" : "") + '" title="Son Okudum">' + (bg ? "✓ bugün" : x.son ? tarih(x.son) : "") + "</span></button>";
  };

  /* ---------- 1. sayfa: hatimler ve bütün hatimlerde isim arama ---------- */
  function ac() {
    if (Y.length) return;
    ana = { ic: sayfa("Hatim yönetimi"), q: "" }; ana.ic.innerHTML = '<p class="msj">Yükleniyor…</p>';
    if (J) anaCiz();
    al().catch(function (e) { if (!J && ana.ic.isConnected) ana.ic.innerHTML = '<p class="msj">' + esc(hataYaz(e)) + "</p>"; });
  }
  function anaCiz() {
    var ic = ana.ic, ax = ic.querySelector(".ara");
    if (!ax) { ic.innerHTML = '<input class="ara" type="search" placeholder="🔍 İsim ara" autocomplete="off"><div class="w"></div>'; ax = ic.querySelector(".ara"); ax.addEventListener("input", yaz); }
    var W = ic.querySelector(".w");
    function yaz() {
      var q = ax.value.trim();
      if (fold(q).length < 2) {
        W.innerHTML = '<div class="ls">' + HTM.map(function (h) {
          var H = J.hatim[h[0]] || {}, d = 0, t = 0, alt;
          (H.gruplar || []).forEach(function (G) { d += G.dolu || 0; t += G.toplam || 0; });
          alt = H.error ? H.error : H.ozet ? "Tam dolu " + H.ozet.tamCuz + " cüz · boşluğu olan " + H.ozet.kismiCuz.length + " · boş " + H.ozet.bosCuz.length : d + " dolu · " + (t - d) + " boş";
          return '<button type="button" class="ks" data-p="' + h[0] + '"><span class="n">' + esc(h[1]) + "<small>" + esc(alt) + '</small></span><span class="o">›</span></button>';
        }).join("") + "</div>";
        W.onclick = function (e) { var b = e.target.closest("[data-p]"); if (b && !(J.hatim[b.getAttribute("data-p")] || {}).error) hatimAc(b.getAttribute("data-p")); };
        return;
      }
      var L = hepsi().filter(function (x) { return x.ad && uyar(x.ad, q); }).slice(0, 80);
      W.innerHTML = L.length ? '<div class="ls">' + L.map(function (x, i) { return satirH(x, i, 1); }).join("") + "</div>" : '<p class="msj">Eşleşen isim yok.</p>';
      W.onclick = function (e) { var b = e.target.closest(".ks"); if (b) kisi(L[+b.getAttribute("data-i")]); };
    }
    yaz();
  }

  /* ---------- 2. sayfa: bir hatim ---------- */
  function hatimAc(p) { hs = { ic: sayfa(AD[p]), p: p, g: 0, bos: false, q: "" }; hatimCiz(); }
  function gruplar() { var H = J.hatim[hs.p]; return (H.gruplar || []).concat(H.yeni ? [H.yeni] : []); }
  function hatimCiz() {
    var ic = hs.ic, H = J.hatim[hs.p], GR = gruplar(), uc = hs.p === "ucaylar"; if (hs.g >= GR.length) hs.g = 0;
    var G = GR[hs.g] || { baslik: "", yerler: [] }, L = satirlar(hs.p, G), nb = L.filter(function (x) { return !x.ad; }).length, sol = ic.querySelector(".cp"), sx = sol ? sol.scrollLeft : 0;
    ic.innerHTML = (GR.length > 1 ? '<div class="cp gr">' + GR.map(function (g, i) { return '<button type="button" data-g="' + i + '" aria-pressed="' + (i === hs.g) + '">' + esc(g.baslik) + (g === H.yeni ? " (yeni)" : g.dolu < g.toplam ? " · " + (g.toplam - g.dolu) + " boş" : "") + "</button>"; }).join("") + "</div>" : "") +
      '<div class="dg">' + '<button type="button" data-ek>➕ Kişi ekle</button><button type="button" data-rs>🖼 ' + (KURANLI(hs.p) ? "Cüz listesi" : "Liste") + "</button></div>" +
      (uc ? "" : '<div class="cp"><button type="button" data-b="0" aria-pressed="' + !hs.bos + '">Hepsi ' + L.length + '</button><button type="button" data-b="1" aria-pressed="' + hs.bos + '">Boş ' + nb + "</button></div>") +
      '<input class="ara" type="search" placeholder="🔍 İsim ara" autocomplete="off"><div class="w"></div>';
    var c0 = ic.querySelector(".cp.gr"); if (c0) c0.scrollLeft = sx;
    var A = ic.querySelector(".ara"), W = ic.querySelector(".w"); A.value = hs.q;
    var yaz = function () { hs.q = A.value; var h = ""; L.forEach(function (x, i) { if ((hs.bos && x.ad) || (hs.q.trim() && !(x.ad && uyar(x.ad, hs.q)))) return; h += satirH(x, i); }); W.innerHTML = h ? '<div class="ls">' + h + "</div>" : '<p class="msj">' + (hs.bos ? "Boş yer yok." : uc && !hs.q ? "Henüz kayıt yok." : "Eşleşen isim yok.") + "</p>"; };
    A.addEventListener("input", yaz); yaz();
    ic.querySelectorAll("[data-g]").forEach(function (b) { b.onclick = function () { hs.g = +b.getAttribute("data-g"); hatimCiz(); }; });
    ic.querySelectorAll("[data-b]").forEach(function (b) { b.onclick = function () { hs.bos = b.getAttribute("data-b") === "1"; hatimCiz(); }; });
    W.onclick = function (e) { var b = e.target.closest(".ks"); if (!b) return; var x = L[+b.getAttribute("data-i")]; if (x.ad) kisi(x); else ekle(x); };
    ic.querySelector("[data-rs]").onclick = function () { resim(listeCiz(hs.p, G, L)); };
    ic.querySelector("[data-ek]").onclick = function () {
      if (uc) return ucYer();
      var B = null; [G].concat(GR).some(function (g) { B = satirlar(hs.p, g).filter(function (x) { return !x.ad && !x.yr; })[0] || satirlar(hs.p, g).filter(function (x) { return !x.ad; })[0]; return B; });
      if (B) ekle(B); else pencere('<h3>Boş yer kalmadı</h3><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>');
    };
  }

  /* ---------- mesaj: yer bilgisi ve okuma uygulaması linki ---------- */
  function mesaj(x, t) {
    var link = location.origin + location.pathname + (t ? "?t=" + t : "");
    return "Selamün aleyküm.\n" + (x.p === "ucaylar" ? "3 aylar Kur'an hatminde okumanız gereken yer:\n" : bugunY() + " tarihi itibariyle " + AD[x.p] + " yeriniz:\n") + x.yaz + (x.yr ? " (" + (x.yr === 1 ? "ilk" : "ikinci") + " yarı)" : "") +
      "\nSize verilen yerleri bu linkten açıp okuyabilirsiniz:\n" + link + "\nAllah kabul etsin. Dualarınızı beklerim.";
  }
  function gonderBag(s, x, t) {
    var d = telHane(x.tel), m = encodeURIComponent(mesaj(x, t)), w = s.querySelector("[data-wa]"), k = s.querySelector("[data-sms]");
    if (w) w.href = "https://wa.me/" + (d.length === 10 ? "90" + d : "") + "?text=" + m;
    if (k) k.href = "sms:" + (d.length === 10 ? "+90" + d : "") + "?&body=" + m;
    var e = s.querySelector("[data-uyg]"), u = window.HPUyg && HPUyg.dugme(x.ad, mesaj(x, t)); if (e) e.remove();   /* yalnız yönetici cihazında */
    if (k && u) { u.setAttribute("data-uyg", ""); k.after(u); }
  }
  var GND = '<a data-wa target="_blank" rel="noopener">💬 WhatsApp</a><a data-sms>✉️ SMS</a>';
  var yerG = function (x) { var o = { pano: x.p, ad: x.ad }; for (var k in x.k) o[k] = x.k[k]; return o; };
  var yerY = function (x) { return AD[x.p] + (x.p === "kuran" || x.p === "cevsen" || x.p === "hizbk" ? " · " + x.grup : "") + " · " + x.yaz + YR(x); };

  /* ---------- kişi penceresi ---------- */
  function kisi(x) {
    var s = pencere("<h3>" + esc(x.ad) + "</h3><p>" + esc(yerY(x)) + (x.tel ? '<br><a href="tel:0' + telHane(x.tel) + '" style="color:inherit">📞 ' + esc(x.tel) + "</a>" : "") + '</p><div class="iki">' + GND +
      (KURANLI(x.p) ? '<button type="button" data-cz disabled>🗓 Cüz çizelgesi</button>' : "") + '<button type="button" data-d>✎ Düzelt</button>' +
      (x.p !== "ucaylar" && !x.ort ? '<button type="button" data-t>🔀 Taşı</button>' : "") + '<button type="button" class="kr" data-c>✕ Hatimden çıkar</button></div>');
    var cz = s.querySelector("[data-cz]"); gonderBag(s, x, "");
    post("yrdYer", yerG(x)).then(function (j) {
      if (!cz || !cz.isConnected) { if (j && j.ok && s.querySelector("[data-d]")) gonderBag(s, x, j.t); return; }
      if (!j || !j.ok) return; gonderBag(s, x, j.t);
      cz.disabled = !j.q; if (!j.q) cz.style.opacity = .5;
      cz.onclick = function () {
        var e = window.HPBild && HPBild.kuranYerleri("?l=" + encodeURIComponent("Kur'an Hatmi – x|" + j.q))[0], r = e && HPBild.cizelgeCiz(e);
        if (r) resim(r); else { cz.disabled = true; cz.textContent = "Çizelge hazırlanamadı"; }
      };
    }, function () {});
    s.querySelector("[data-d]").onclick = function () { duzelt(x); };
    var t = s.querySelector("[data-t]"); if (t) t.onclick = function () { tasi(x); };
    s.querySelector("[data-c]").onclick = function () {
      var kay = x.p === "kuran" || x.p === "cevsen" || x.p === "hizbk";
      onay("Hatimden çıkarılsın mı?", "<b>" + esc(x.ad) + "</b><br>" + esc(yerY(x)) + (kay ? "<br><small>Boşalan yere aynı sıradaki sonraki kişi kendiliğinden kayar.</small>" : ""), "Çıkar", "yrdCikar", yerG(x), 1);
    };
  }
  /* onay penceresi → sunucu → liste yenilenir */
  function onay(b, m, ev, op, g, kr) {
    var s = pencere("<h3>" + b + "</h3><p>" + m + '</p><p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="' + (kr ? "kr" : "ana") + '" data-e>' + ev + "</button></div>");
    var e = s.querySelector("[data-e]"); e.onclick = function () { yap(s, e, op, g, function () { geri(); }); };
  }
  function yap(s, b, op, g, f) {
    var h = s.querySelector(".h"); b.disabled = true; h.textContent = "Kaydediliyor…";
    post(op, g).then(function (j) {
      if (j && j.ok) { al().catch(function () {}); return s.isConnected && f(j); }
      b.disabled = false; h.textContent = j && (j.degisti || j.dolu) ? (j.dolu ? "Bu yer bu arada doldu; liste yenilendi." : "Bu yer bu arada değişmiş; liste yenilendi.") : j && j.error === "auth" ? "Yetki linki geçersiz." : (j && j.error) || "Kaydedilemedi.";
      if (j && (j.degisti || j.dolu)) al().catch(function () {});
    }, function (e) { b.disabled = false; h.textContent = hataYaz(e); });
  }
  /* isim yazılırken bütün kayıtlı isimlerden öneri; dokununca yalnız isim yazılır */
  function oner(a, O, sec) {
    var N = isimler();
    a.addEventListener("input", function () { var q = a.value.trim(), L = fold(q).length < 2 ? [] : N.filter(function (n) { return uyar(n, q) && n !== q; }).slice(0, 8); O.innerHTML = L.map(function (n) { return '<button type="button">' + esc(n) + "</button>"; }).join(""); });
    O.onclick = function (e) { var z = e.target.closest("button"); if (z) { a.value = z.textContent; O.innerHTML = ""; if (sec) sec(); } };
  }
  function duzelt(x) {
    var s = pencere('<h3>Kişi bilgisini düzelt</h3><p>Bütün hatimlerdeki kayıtlarında değişir.</p><label for="yrAd">İsim soyisim</label><input id="yrAd" autocomplete="off" autocapitalize="words"><div class="on" data-on></div>' +
      '<label for="yrTel">Telefon</label><input id="yrTel" type="tel" inputmode="numeric" placeholder="05xx xxx xx xx"><p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-e>Kaydet</button></div>');
    var a = s.querySelector("#yrAd"), t = s.querySelector("#yrTel"), b = s.querySelector("[data-e]"); a.value = x.ad; t.value = x.tel || ""; oner(a, s.querySelector("[data-on]"));
    /* numara değişmediyse gönderilmez: aracının numarası kişinin kendi numarası gibi yazılmasın */
    b.onclick = function () { yap(s, b, "yrdDegis", { ad: x.ad, yeni: a.value, tel: telHane(t.value) === telHane(x.tel) ? "" : t.value }, function () { geri(); }); };
  }
  function tasi(x) {
    var H = J.hatim[x.p], L = []; (H.gruplar || []).concat(H.yeni ? [H.yeni] : []).forEach(function (G) { satirlar(x.p, G).forEach(function (y) { if (!y.ad && !y.yr) L.push(y); }); });
    var s = pencere("<h3>" + esc(x.ad) + "</h3><p>Hangi boş yere taşınsın?</p>" + (L.length ? '<div class="on">' + L.map(function (y, i) { return '<button type="button" data-i="' + i + '">' + esc(y.yaz) + (y.grup && y.grup !== AD[x.p] ? " · " + esc(y.grup) : "") + "</button>"; }).join("") + "</div>" : "<p>Boş yer yok.</p>") + '<div class="d"><button type="button" data-x>Vazgeç</button></div>');
    s.querySelectorAll("[data-i]").forEach(function (b) { b.onclick = function () { var y = L[+b.getAttribute("data-i")], g = yerG(x); g.yeni = y.k; onay("Taşınsın mı?", "<b>" + esc(x.ad) + "</b><br>" + esc(x.yaz + " · " + x.grup) + " → " + esc(y.yaz + " · " + y.grup), "Taşı", "yrdTasi", g); }; });
  }

  /* ---------- kişi ekle ---------- */
  function ekle(x) {
    var s = pencere("<h3>Kişi ekle</h3><p>" + esc(yerY(x)) + '</p><label for="yrAd">İsim soyisim</label><input id="yrAd" autocomplete="off" autocapitalize="words"><div class="on" data-on></div>' +
      '<label for="yrTel">Telefon</label><input id="yrTel" type="tel" inputmode="numeric" placeholder="05xx xxx xx xx"><p style="margin:6px 0 0;font-size:.85rem">Yeni kişinin telefonu yazılmazsa sizin hesabınıza kaydedilir: ' + esc(J.ben) + ' (İsim)</p><p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-e>Ekle</button></div>');
    var a = s.querySelector("#yrAd"), t = s.querySelector("#yrTel"), O = s.querySelector("[data-on]"), h = s.querySelector(".h"), b = s.querySelector("[data-e]"); setTimeout(function () { a.focus(); }, 60);
    oner(a, O, function () { t.value = ""; });
    b.onclick = function () {
      if (a.value.trim().length < 3) { h.textContent = "İsmi yazın."; a.focus(); return; }
      if (t.value.trim() && (telHane(t.value).length !== 10 || telHane(t.value).charAt(0) !== "5")) { h.textContent = "Telefon 05 ile başlayan 11 hane olmalı."; t.focus(); return; }
      var g = yerG(x); g.ad = a.value.trim(); g.tel = t.value.trim(); if (x.yr) g.yarim = x.yr; if (x.r) g.r = x.r;
      yap(s, b, "yrdEkle", g, function (j) {
        x.ad = j.tamAd; x.tel = j.tel;
        gonderBag(pencere("<h3>✓ Kaydedildi</h3><p><b>" + esc(j.tamAd) + "</b><br>" + esc(yerY(x)) + '</p><p>Yerini ve okuma uygulaması linkini gönderin:</p><div class="iki">' + GND + '</div><div class="d"><button type="button" class="ana" data-x>Tamam</button></div>'), x, j.t);
      });
    };
  }
  /* Üç Aylar: cüz, sure ya da sayfa miktarı → sunucunun verdiği yer(ler) */
  function ucYer() {
    var oz = J.hatim.ucaylar.ozet || { bosCuz: [] };
    var s = pencere('<h3>Kişi ekle</h3><p>Üç Aylar Hatmi: hangi yer verilsin?</p><div class="iki" style="grid-template-columns:1fr 1fr 1fr"><button type="button" data-v="cuz">Cüz</button><button type="button" data-v="sure">Sure</button><button type="button" data-v="sayfa">Sayfa</button></div><div data-al></div><p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button></div>');
    var A = s.querySelector("[data-al]"), h = s.querySelector(".h");
    var sec = function (T) { ekle({ p: "ucaylar", ad: "", k: {}, r: T.r, yaz: T.etiket, grup: "" }); };
    var sor = function (g) {
      h.textContent = "Bakılıyor…"; g.pano = "ucaylar";
      post("yerTeklif", g).then(function (j) {
        if (!s.isConnected) return; h.textContent = "";
        if (j && j.teklif) return sec(j.teklif);
        var L = (j && j.oneriler) || []; if (!L.length) { h.textContent = j && j.yok ? "Bu kadar boş sayfa yok." + (j.enFazla ? " En fazla " + j.enFazla + " sayfa verilebilir." : "") : j && j.dolu ? "Bu cüz dolu." : (j && j.error) || "Yer bulunamadı."; return; }
        A.innerHTML = "<label>" + (j.kismen ? "Bir kısmı dolu. " : "Dolu. ") + 'Yakın uzunlukta boş yerler:</label><div class="on">' + L.map(function (z, i) { return '<button type="button" data-i="' + i + '">' + esc(z.etiket) + "</button>"; }).join("") + "</div>";
        A.querySelectorAll("[data-i]").forEach(function (b) { b.onclick = function () { sec(L[+b.getAttribute("data-i")]); }; });
      }, function (e) { h.textContent = hataYaz(e); });
    };
    s.querySelectorAll("[data-v]").forEach(function (b) {
      b.onclick = function () {
        var v = b.getAttribute("data-v"); h.textContent = "";
        if (v === "cuz") {
          var L = oz.bosCuz.length ? oz.bosCuz : oz.kismiCuz || [];
          A.innerHTML = L.length ? "<label>" + (oz.bosCuz.length ? "Boş cüzler:" : "Boşluğu olan cüzler:") + '</label><div class="on kt">' + L.map(function (n) { return '<button type="button" data-n="' + n + '">' + n + ". cüz</button>"; }).join("") + "</div>" : "<label>Boş cüz yok.</label>";
          A.querySelectorAll("[data-n]").forEach(function (z) { z.onclick = function () { sor({ tur: "cuz", cuz: +z.getAttribute("data-n") }); }; }); return;
        }
        A.innerHTML = '<label for="yrN">' + (v === "sure" ? "Sure numarası (1-114)" : "Kaç sayfa? (1-20)") + '</label><input id="yrN" type="number" inputmode="numeric" min="1" max="' + (v === "sure" ? 114 : 20) + '"><div class="d"><button type="button" class="ana" data-bul>Yer bul</button></div>';
        var n = A.querySelector("#yrN"); n.focus();
        A.querySelector("[data-bul]").onclick = function () { sor(v === "sure" ? { tur: "sure", sure: +n.value } : { tur: "sayfa", n: +n.value }); };
      };
    });
  }

  /* ---------- hatmin listesi (resim): telefon numarası yazılmaz ---------- */
  function listeCiz(p, G, L) {
    var F = '"DejaVu Sans", Roboto, Arial, sans-serif', W = 980, HH = 78, RH = 40, n = L.length, yr = Math.max(1, Math.ceil(n / 2)), H = HH + yr * RH + 12, K = H > 4000 ? 1 : 2, cw = W / 2, yw = KURANLI(p) ? 92 : p === "hizbk" ? 118 : p === "cevsen" ? 215 : 235;
    var cv = document.createElement("canvas"); cv.width = W * K; cv.height = H * K; var g = cv.getContext("2d"); g.scale(K, K);
    g.fillStyle = "#fff"; g.fillRect(0, 0, W, H); g.textBaseline = "middle"; g.textAlign = "center";
    g.fillStyle = "#1f5fa8"; g.font = "700 23px " + F; g.fillText(AD[p].toLocaleUpperCase("tr") + (G.baslik && G.baslik !== AD[p] ? " – " + G.baslik : ""), W / 2, 28, W - 30);
    g.fillStyle = "#d0302a"; g.font = "700 16px " + F; g.fillText(bugunY() + (p === "ucaylar" ? "" : " itibariyle okunacak " + (KURANLI(p) ? "cüzler" : "bölümler")), W / 2, 57, W - 30);
    L.forEach(function (x, i) {
      var k = i < yr ? 0 : 1, X = k * cw, Yy = HH + (i % yr) * RH;
      g.fillStyle = (i % yr) % 2 ? "#fff" : "#eef6e4"; g.fillRect(X, Yy, cw, RH); g.textAlign = "left";
      g.fillStyle = "#1f5fa8"; g.font = "700 " + (p === "ucaylar" ? 14 : 16) + "px " + F; g.fillText(x.yaz, X + 14, Yy + RH / 2, yw - 8);
      g.fillStyle = x.ad ? "#111" : "#b3261e"; g.font = (x.ad ? "700 18px " : "italic 600 16px ") + F; g.fillText((x.ad || "Boş") + (x.yr ? " (" + x.yr + ". yarı)" : ""), X + 14 + yw, Yy + RH / 2, cw - yw - 24);
    });
    g.strokeStyle = "#5f7f55"; g.lineWidth = 2; g.beginPath(); g.moveTo(cw, HH); g.lineTo(cw, HH + yr * RH); g.moveTo(0, HH); g.lineTo(W, HH); g.stroke();
    g.strokeStyle = "#1f5fa8"; g.lineWidth = 4; g.strokeRect(0, 0, W, H);
    return { cv: cv, ad: (AD[p] + (G.baslik && G.baslik !== AD[p] ? " " + G.baslik : "") + " " + bugunY()).replace(/['’.]/g, " ").replace(/\s+/g, " ").trim() + ".png" };
  }
  function resim(r) {
    var ic = sayfa("Resim"), blob = function () { return new Promise(function (ok) { r.cv.toBlob(ok, "image/png"); }); };
    ic.innerHTML = '<div class="dg"><button type="button" data-in>⬇ İndir</button><button type="button" data-py>📤 Gönder</button></div><div class="rsK"><img class="rs" alt="' + esc(r.ad) + '"></div><p class="msj" style="margin:10px">Büyütmek için resme dokunun</p>';
    var K = ic.querySelector(".rsK"), not = ic.querySelector(".msj"); ic.querySelector("img").src = r.cv.toDataURL("image/png"); K.onclick = function () { K.classList.toggle("by"); };
    var indir = function (b) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = r.ad; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 20000); };
    ic.querySelector("[data-in]").onclick = function () { blob().then(function (b) { indir(b); not.textContent = "✓ İndirildi"; }); };
    ic.querySelector("[data-py]").onclick = function () {
      blob().then(function (b) {
        var f = new File([b], r.ad, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); else { indir(b); not.textContent = "Bu telefonda doğrudan gönderilemiyor; resim indirildi."; }
      });
    };
  }

  window.HPYrd = { ac: ac, menu: function (ic, menuKapa, satir) { ic.appendChild(satir("👥", "Hatim yönetimi", null, ac, "Kişiler, boş yerler, cüz listeleri")); } };
})();
