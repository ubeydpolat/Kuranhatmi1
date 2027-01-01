/* Hatim Panoları – okuma uygulaması: ana ekrandan "Okudum" (2026-12-30, kullanıcı istedi: çoğu kişi elindeki kitaptan okuyup yalnız işaretliyor).
   Kartın sağındaki daire: okunmamışsa boş, okunmuşsa ✓ (sonraki yer de okunmuşsa ✓✓). Boşa dokununca "… okudunuz mu?", ✓'ya dokununca "işaret kaldırılsın mı?" sorulur; onaysız işaret değişmez.
   Kartın kendisi eskisi gibi okumayı açar. Daire yalnız bugünkü / bu dönemki yer içindir; önceki günler (🕊) yer açılınca çıkan pencereden işaretlenir.
   Kur'an, Cevşen, Üç Aylar: işaret okuma sayfasındakiyle aynı kayda yazılır (ko_tk, ko_tk_ozet; kuran-oku TK.isaretle). Hizbü'l-Kur'an ve Şahsî hatim: HPHizbk.okudum, HPSahsi.okudum.
   Cüz sorusu (2027-01-02): haftalık ve aylık cüzün son iki gününde, okunmamışsa ana ekran açılınca günde bir kez "okudunuz mu?" sorulur; yeni dönemin ilk iki gününde önceki cüz sorulur.
   #okudum: bildirimdeki "✓ Okudum" düğmesi (sw.js, bildirim.js) ana ekranı böyle açar; bugünün okunmamış yerleri sırayla sorulur.
   HPOkundu(b): "okundu" haberini sunucuya gönderir; gidene kadar ko_okundu_bekle'de durur (okuma sayfası da oradan gönderir). */
(function () {
  "use strict";
  var ana = document.getElementById("liste"); if (!ana) return;
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var bugun = function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

  /* ---------- sunucuya haber ---------- */
  var BEK = "ko_okundu_bekle", yolda = {};
  var ayni = function (a, b) { return a.id === b.id && a.ad === b.ad && a.pano === b.pano; };
  function yolla(b) {
    var k = b.pano + "|" + b.ad + "|" + b.id; if (yolda[k] || !(window.HP_APILER || [])[0]) return; yolda[k] = 1;
    var son = function () { delete yolda[k]; };
    fetch(HP_APILER[0], { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { return r.json(); }).then(function (j) {
      son(); var Q = LSj(BEK, []), yeni = Q.filter(function (x) { return ayni(x, b); })[0];
      if (yeni && yeni.v !== b.v) return yolla(yeni);   /* giderken fikrini değiştirmiş: son hâli gönderilir */
      if (j && j.ok) LSs(BEK, JSON.stringify(Q.filter(function (x) { return !ayni(x, b); })));
    }).catch(son);
  }
  window.HPOkundu = function (b) { LSs(BEK, JSON.stringify(LSj(BEK, []).filter(function (x) { return !ayni(x, b); }).concat([b]).slice(-40))); yolla(b); };
  if (window.HPMetin && (HPMetin.KISITLI || HPMetin.ONIZLEME || HPMetin.DUZENLE)) return;
  var bekleyen = function () { LSj(BEK, []).forEach(yolla); };
  setTimeout(bekleyen, 4000); addEventListener("online", bekleyen);

  /* ---------- hatim yerinin bu dönemi (kuran-oku TK ile aynı hesap) ----------
     → { pano, id, s, e, ad, soru, c, ek, ns, ay, olc, sonra: bir sonraki dönem } ya da null */
  var HZAD = ["İstiğfar ve Sureler", "Cevşen 1", "Cevşen 2", "E. Kudsiye 1", "E. Kudsiye 2", "D. Nur 1", "D. Nur 2", "Sekine", "M. Kur'an 1", "M. Kur'an 2", "Tahmidiye", "H. Hülasa 1", "H. Hülasa 2", "Son Dualar"];
  function yer(href) {
    var q = new URLSearchParams(String(href).split("?")[1] || ""), G = bugun(), ad = (q.get("ad") || "").slice(0, 60), T = { kisi: ad, ns: ad.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim() + "|" };
    var c = parseInt(q.get("c") || "", 10), tm = /^(\d{4})(\d{2})(\d{2})$/.exec(q.get("t") || ""), K = q.get("k"), hm = String(q.get("hr") || "").split("."), a = +hm[0], d = +hm[1], y = +hm[2] || 1;
    if (c >= 1 && c <= 30 && tm && K) {
      var P = [], g = Math.round(Date.UTC(+tm[1], tm[2] - 1, +tm[3]) / 864e5), h = +q.get("h"), Y = h === 1 || h === 2 ? h : 0;
      K.split(".").some(function (x) { var z = x.split("*"), u = +z[0], n = +(z[1] || 1); if (!(u > 0) || !(n > 0)) return true; for (; n--; g += u, c = c % 30 + 1) { P.push({ s: g, e: g + u - 1, c: c }); if (g > G) return true; } });
      var i = P.length - 1; while (i >= 0 && P[i].s > G) i--; if (i < 0 || P[i].e < G) return null;
      T.pano = "kuran"; T.ek = Y ? "y" + Y : ""; T.ay = q.get("ay") === "1" || q.get("ayl") === "1"; T.s = P[i].s; T.e = P[i].e; T.c = P[i].c; T.sonra = P[i + 1];
      T.id = "k" + T.s + "." + T.c + T.ek; T.ad = T.c + ". cüz" + (Y ? "ün " + (Y === 1 ? "ilk" : "ikinci") + " yarısı" : ""); T.soru = T.c + ". cüz" + (Y ? "ün " + (Y === 1 ? "ilk" : "ikinci") + " yarısını" : "ü");
      T.olc = (q.get("hf") === "1" ? "kuranhf" : T.ay ? "kuran30" : "kuran") + "|k" + T.e + "." + T.c + T.ek; return T;
    }
    T.s = T.e = G; T.soru = "Bugünkü yerinizi";
    if (a >= 1 && a <= 14 && d > 0) { var b = ((a - 1 + (G - d) * y) % 14 + 14) % 14 + 1; T.pano = "cevsen"; T.id = "c" + G + "." + b; T.ad = HZAD[b - 1]; T.tahmid = b === 11; }
    else if (q.get("p") && q.get("g") === "1") { T.pano = "ucaylar"; T.id = "u" + G; T.ad = "Üç Aylar yerleriniz"; }
    else return null;
    T.olc = T.pano + "|" + T.id; return T;
  }
  /* yerin işaretleri: Kur'an linkinin ilk günü değiştiği için dönemin son gününe göre tanınır */
  function isaretler(T, V) {
    var m = V.m || {}, ve = V.e || {}, L = []; if (T.pano !== "kuran") return m[T.ns + T.id] ? [T.id] : L;
    for (var ge = T.e - T.s > 13 || T.ay ? 30 : 13, d = T.e - 30; d <= T.e; d++) { var id = "k" + d + "." + T.c + T.ek, x = T.ns + id; if (m[x] && (ve[x] ? ve[x] === T.e : d >= T.e - ge)) L.push(id); }
    return L;
  }
  /* gec: önceki dönemin yeri (T) işaretleniyor; ana ekranın özeti bugünkü yere göre yazılır */
  function isaretle(a, T, v, gec) {
    var V = LSj("ko_tk", {}), G = bugun(), eski = isaretler(T, V), S = v ? [T.id] : eski.indexOf(T.id) < 0 ? eski.concat([T.id]) : eski; ["m", "i", "s", "e"].forEach(function (x) { V[x] = V[x] || {}; });
    if (T.tahmid && !!eski.length !== !!v) zikir(v ? 1 : -1, v ? G : V.m[T.ns + T.id]);
    S.forEach(function (id) {
      var k = T.ns + id; if (v) { V.m[k] = G; if (T.pano === "kuran") V.e[k] = T.e; } else { delete V.m[k]; delete V.e[k]; }
      if (T.kisi) HPOkundu({ op: "okundu", pano: T.pano, ad: T.kisi, id: id, yer: T.ad, s: T.pano === "kuran" ? +id.slice(1).split(".")[0] : T.s, e: T.e, v: v ? 1 : 0 });
      if (window.HPAile) HPAile.isaret(T.pano, id, T.ad, T.s, T.e, v ? 1 : 0, T.olc);
    });
    LSs("ko_tk", JSON.stringify(V));
    if (T.pano === "kuran") {
      if (v) ["ko_yer_c" + T.c, "ko_yer_c" + T.c + "_ad", "ko_yer_c" + T.c + "_t", "ko_yer_c" + T.c + "_o", "ko_son_" + T.c].forEach(function (k) { LSs(k, null); });   /* okunan cüz yeniden açılınca ortadan değil baştan açılsın */
      /* ana ekranın özeti; Cevşen ve Üç Aylar'ınki doğrudan ko_tk'den hesaplanır (hpGunluk) */
      var k = (LSj("hp_oku_yerler", []) || [])[+a.getAttribute("data-i")], O = LSj("ko_tk_ozet", {}), n = k && hpOzNorm(k), so = T.sonra;
      if (k) {
        if (n) Object.keys(O).forEach(function (x) { if (hpOzNorm(x) === n) delete O[x]; });
        if (gec) { var B = yer(a.href), bo = B && isaretler(B, V).length; if (B) { T = B; so = B.sonra; v = bo ? 1 : 0; } }
        var e = v && so && isaretler({ pano: "kuran", ns: T.ns, s: so.s, e: so.e, c: so.c, ek: T.ek, ay: T.ay }, V).length ? so.e : T.e;
        O[k] = { g: G, n: window.HPKacan ? HPKacan(a.href).length : 0, ok: v ? 1 : 0, e: e }; LSs("ko_tk_ozet", JSON.stringify(O));
      }
    }
    if (window.hpDurumCiz) hpDurumCiz();
  }
  /* Cevşen hatmindeki Tahmidiye bölümü okuma özetindeki adede de girer (kuran-oku: zikirYaz) */
  function zikir(n, g) { var O = LSj("hp_zikir", {}), D = O[g] || (O[g] = {}); D.tahmidiye = Math.max(0, (+D.tahmidiye || 0) + n); LSs("hp_zikir", JSON.stringify(O)); }

  /* ---------- kartın o anki hâli: { ok, iki, ad, soru, yaz(v) } ya da null (daire çıkmaz) ---------- */
  function hal(x) {
    if (x.id === "shKart") return window.HPSahsi && HPSahsi.okudum ? HPSahsi.okudum() : null;
    if (x.matches(".hkKart")) return window.HPHizbk && HPHizbk.okudum ? HPHizbk.okudum(+x.id.slice(6)) : null;
    var B = window.HPBol && HPBol.href(x.href);   /* günlere bölünmüş haftalık / aylık yer: bugünkü sayfalar (gunbol.js) */
    if (B) return { ok: B.ok, ad: B.P.c + ". cüz · " + B.yazi, soru: "Bugünkü sayfalarınızı", bol: 1, yaz: function (v) {
      if (!v) HPBol.geriAl(B.P); else if (HPBol.okundu(B.P, B.b)) return isaretle(x, yer(x.href), 1);   /* son sayfalar: cüz de okundu */
      if (window.hpDurumCiz) hpDurumCiz();
    } };
    var T = yer(x.href), ok = T && isaretler(T, LSj("ko_tk", {})).length > 0; if (!T || (x.hasAttribute("data-ara") && !ok)) return null;
    return { ok: ok, iki: !!x.querySelector(".dr.cift"), ad: T.ad, soru: T.soru, bol: !!(window.HPBol && HPBol.hrefP(x.href)), yaz: function (v) { if (!v && window.HPBol) { var P = HPBol.hrefP(x.href); if (P) HPBol.geriAl(P, 1); } isaretle(x, T, v); } };
  }
  function ciz() {
    [].forEach.call(ana.querySelectorAll("a.yer.hs[data-i],#shKart,.hkKart"), function (x) {
      var d = x.querySelector(".okT"), H = hal(x), s = x.querySelector(".sag"); x.classList.toggle("okV", !!H);
      if (s) s.classList.toggle("okB", !!H && !s.textContent.replace(/[✓\s]/g, ""));
      if (!H) { if (d) d.remove(); return; }
      if (!d) { d = document.createElement("span"); d.className = "okT"; d.tabIndex = 0; d.setAttribute("role", "button"); x.appendChild(d); }
      var y = H.ok ? H.iki ? "✓✓" : "✓" : ""; if (d.textContent !== y) d.textContent = y;
      d.classList.toggle("var", H.ok); d.classList.toggle("iki", !!H.iki); d.setAttribute("aria-label", H.ad + (H.ok ? ": okundu, işareti kaldır" : ": okudum diye işaretle"));
    });
  }

  /* ---------- onay ---------- */
  function sor(x) {
    var H = hal(x); if (!H || document.querySelector(".okS")) return;
    if (!H.yaz) { x.click(); return; }   /* Şahsî hatimde önceden okunmuş yer: kartın kendi penceresi */
    var b = x.querySelector(".ad b").textContent.trim(), d = document.createElement("div"); d.className = "okS"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div><small></small><b></b><p></p><span><button type="button" class="x"></button><button type="button" class="e"></button></span></div>';
    var q = function (s) { return d.querySelector(s); }, tus = function (e) { if (e.key === "Escape") kapa(); }, kapa = function () { d.remove(); document.removeEventListener("keydown", tus); };
    q("small").textContent = b; q("b").textContent = H.ad; q("p").textContent = H.ok ? "Okundu işareti kaldırılsın mı?" : H.soru + " okudunuz mu?";
    q(".x").textContent = "Vazgeç"; q(".e").textContent = H.ok ? "İşareti kaldır" : "✓ Okudum"; if (H.ok) q(".e").classList.add("kal");
    if (H.bol) { var gb = document.createElement("button"); gb.type = "button"; gb.className = "gb"; gb.textContent = "📅 Günlere böl"; gb.onclick = function () { kapa(); HPBol.panel(x); }; d.firstChild.appendChild(gb); }
    q(".x").onclick = kapa; d.onclick = function (e) { if (e.target === d) kapa(); };
    q(".e").onclick = function () {
      H.yaz(H.ok ? 0 : 1); ciz(); if (H.ok) return kapa();
      q("p").textContent = "✓ İşaretlendi. Allah kabul etsin."; q("span").remove(); if (q(".gb")) q(".gb").remove(); setTimeout(kapa, 1600);
    };
    document.addEventListener("keydown", tus); document.body.appendChild(d); q(".x").focus({ preventScroll: true });
  }

  /* ---------- "okudunuz mu?" soruları ---------- */
  var kartlar = function () { return [].slice.call(ana.querySelectorAll("a.yer.hs[data-i],#shKart,.hkKart")); };
  function sirayla(L) {
    if (!L.length || document.querySelector(".okS")) return;
    var i = 0, d = document.createElement("div"), q = function (s) { return d.querySelector(s); }, kapa = function () { d.remove(); document.removeEventListener("keydown", tus); }, tus = function (e) { if (e.key === "Escape") kapa(); };
    d.className = "okS"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", "Okudunuz mu?");
    d.innerHTML = '<div><small></small><b></b><p></p><p class="n"></p><span><button type="button" class="x">Henüz değil</button><button type="button" class="e">✓ Okudum</button></span></div>';
    var yaz = function () { var s = L[i]; if (!s) return kapa(); q("small").textContent = s.ust + (L.length > 1 ? " · " + (i + 1) + " / " + L.length : ""); q("b").textContent = s.ad; q("p").textContent = s.soru; q(".n").textContent = s.not || ""; };
    q(".x").onclick = function () { i++; yaz(); };
    q(".e").onclick = function () { L[i].yaz(); ciz(); i++; if (L[i]) return yaz(); q("small").textContent = q(".n").textContent = ""; q("b").textContent = "✓ İşaretlendi"; q("p").textContent = "Allah kabul etsin."; q("span").remove(); setTimeout(kapa, 1600); };
    d.onclick = function (e) { if (e.target === d) kapa(); };
    yaz(); document.addEventListener("keydown", tus); document.body.appendChild(d); q(".x").focus({ preventScroll: true });
  }
  function bugunku() {   /* bildirimden gelince: bugün okunmamış bütün yerler */
    return kartlar().map(function (x) { var H = hal(x); return H && !H.ok && H.yaz ? { ust: x.querySelector(".ad b").textContent.trim(), ad: H.ad, soru: H.soru + " okudunuz mu?", yaz: function () { H.yaz(1); } } : null; }).filter(Boolean);
  }
  var NOT = "Elinizdeki mushaftan okuduysanız da işaretleyebilirsiniz.";
  function cuzler() {
    var G = bugun(), L = [];
    kartlar().forEach(function (x) {
      if (!x.href) return;
      var T = yer(x.href), ust = x.querySelector(".ad b").textContent.trim(), K = window.HPKacan ? HPKacan(x.href).filter(function (p) { return /^k/.test(p.id) && p.e - p.s > 4 && G - p.e <= 2; })[0] : null;
      if (K) { var m = /^k\d+\.(\d+)(y[12])?$/.exec(K.id); if (T && m) { var O = { pano: "kuran", kisi: T.kisi, ns: T.ns, ek: m[2] || "", ay: T.ay, s: K.s, e: K.e, c: +m[1], id: K.id, ad: K.ad, olc: T.olc.split("|")[0] + "|k" + K.e + "." + m[1] + (m[2] || "") }; L.push({ ust: ust, ad: K.ad, soru: (T.ay ? "Geçen ayki" : "Geçen haftaki") + " cüzünüzü okudunuz mu?", not: NOT, yaz: function () { isaretle(x, O, 1, 1); } }); } return; }
      if (!T || !T.kisi || T.pano !== "kuran" || !(T.ay || T.e - T.s > 4 || (T.sonra && T.sonra.e - T.sonra.s > 4)) || x.hasAttribute("data-ara") || (window.HPBol && HPBol.href(x.href)) || isaretler(T, LSj("ko_tk", {})).length) return;
      /* son okuma günü: aylıkta ayın sonu, haftalıkta Perşembe (bayram arasında dönem daha uzundur; bildirim.js uzunlar ile aynı) */
      var kal = (T.ay ? T.e : Math.min(T.e, T.s - (T.s % 7 + 6) % 7 + 6)) - G; if (kal > 1) return;
      L.push({ ust: ust, ad: T.ad, soru: (T.ay ? "Bu ayki" : "Bu haftaki") + " cüzünüzü okudunuz mu?", not: (kal === 0 ? "Bugün son gün. " : kal === 1 ? "Yarın son gün. " : "") + NOT, yaz: function () { isaretle(x, T, 1); } });
    });
    return L;
  }
  /* başka bir pencere (besmele, mesaj, giriş) açıkken beklenir; kapanmazsa bu açılışta sorulmaz */
  var mesgul = function () { return document.hidden || window.hpGidiyor || [].some.call(document.querySelectorAll('[role="dialog"],[aria-modal="true"],dialog[open]'), function (x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(x).visibility !== "hidden"; }); };
  function bosta(f, n) { if (!mesgul()) return f(); if (n > 0) setTimeout(function () { bosta(f, n - 1); }, 2000); }
  function cuzSor() {
    var G = bugun(); if (+LSg("hp_cuzsor") === G || !cuzler().length) return;
    bosta(function () { var L = cuzler(); if (!L.length || +LSg("hp_cuzsor") === G) return; LSs("hp_cuzsor", String(G)); sirayla(L); }, 60);
  }
  function bildirimden() { bosta(function () { var L = bugunku(); if (L.length) { LSs("hp_cuzsor", String(bugun())); sirayla(L); } }, 60); }
  var istek = location.hash === "#okudum"; try { istek = istek || !!sessionStorage.getItem("hp_okd_ac"); setTimeout(function () { sessionStorage.removeItem("hp_okd_ac"); }, 4000); if (location.hash === "#okudum") history.replaceState(history.state, "", location.pathname + location.search); } catch (e) {}
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.hpOkudum) bildirimden(); });
  /* başka telefondan gelen işaretler önce alınır (index.html: hpEsit) */
  Promise.race([Promise.resolve(window.hpEsit), new Promise(function (r) { setTimeout(r, 5000); })]).then(function () { setTimeout(istek ? bildirimden : cuzSor, istek ? 400 : 1500); });

  var daire = function (e) { return e.target.closest && e.target.closest(".okT"); };
  ana.addEventListener("click", function (e) { var d = daire(e); if (!d || e.defaultPrevented) return; e.preventDefault(); e.stopPropagation(); sor(d.closest(".yer")); }, true);
  ana.addEventListener("keydown", function (e) { var d = daire(e); if (!d || (e.key !== "Enter" && e.key !== " ")) return; e.preventDefault(); e.stopPropagation(); sor(d.closest(".yer")); }, true);

  var st = document.createElement("style");
  st.textContent = ".yer.hs.okV>.ok,.yer.hs.okV .sag .tm,.yer.hs .sag.okB{display:none}.yer.hs.okV{gap:10px}" +
    ".okT{flex:none;position:relative;box-sizing:border-box;width:30px;height:30px;border-radius:50%;border:2px solid #d9ad3f;background:var(--bg);color:#fff;display:flex;align-items:center;justify-content:center;font:800 1.05rem/1 system-ui,sans-serif;cursor:pointer}" +
    ".okT::before{content:'';position:absolute;top:-12px;bottom:-12px;left:-7px;right:-14px}.okT.var{background:#245e4a}.okT.iki{letter-spacing:-.42em;padding-right:.42em;font-size:.95rem}" +
    ".okS{position:fixed;top:0;right:0;bottom:0;left:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.45)}" +
    ".okS>div{width:100%;max-width:320px;box-sizing:border-box;padding:20px 16px 16px;border-radius:18px;border:2px solid #d9ad3f;background:var(--kart);color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
    ".okS small{display:block;color:var(--soft);font-size:.95rem;font-weight:650}.okS b{display:block;margin:2px 0 8px;font-size:1.25rem}.okS p{margin:0;font-size:1.08rem}.okS .n{margin-top:6px;color:var(--soft);font-size:.95rem}.okS .n:empty{display:none}.okS span{display:flex;gap:10px;margin-top:16px}" +
    ".okS button{flex:1;min-height:48px;padding:0 8px;border-radius:12px;border:1.5px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}.okS .e{border:2px solid #d9ad3f;background:#245e4a;color:#fff;font-weight:800}.okS .gb{flex:none;width:100%;margin-top:10px;border:0;min-height:40px;font-weight:650;text-decoration:underline;text-underline-offset:3px}.okS .e.kal{background:#a3341f;border-color:#a3341f}";
  document.head.appendChild(st);
  window.hpOkudumCiz = ciz;
  new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true });
  addEventListener("pageshow", function (e) { if (e.persisted) { if (window.hpDurumCiz) hpDurumCiz(); ciz(); } });
  document.addEventListener("visibilitychange", function () { if (!document.hidden) ciz(); });
  ciz(); setTimeout(ciz, 0);
})();
