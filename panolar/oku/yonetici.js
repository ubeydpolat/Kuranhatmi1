/* Hatim Panoları – okuma uygulaması: YÖNETİCİ BÖLÜMÜ
 * Yalnız yönetici cihazında (panoların şifresi kayıtlı: hp_key) yüklenir; okuyucuların uygulaması ağırlaşmaz.
 *  - ☰ Menü: 👥 Kişiler ve 💬 Mesajlar (panodaki ortak sayfanın aynısı, uygulamanın içinde açılır)
 *  - Hatim al listesi: hatmin adına dokununca o hatmin sayfası (doluluk, kişiler ve telefonları, son "Okudum",
 *    isme dokununca kişinin kartı, boş yere ya da "Yer ver"e dokununca pano)
 *  - Mübarek gün hatimleri: her birinin yanında aç/kapat düğmesi (kapalılar da listelenir); ana ekran kartında "Kapat"
 */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  if (!LSg("hp_key")) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var API = function () { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; };
  function post(body) {
    return fetch(API(), { method: "POST", body: JSON.stringify(body), redirect: "follow" })
      .then(function (r) { if (!r.ok) throw new Error("ag"); return r.json(); });
  }
  var PANO_URL = { kuran: "../kuran/", kuran30: "../kuran/", kuranhf: "../kuran/", ucaylar: "../ucaylar/", cevsen: "../cevsen/" };

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    ".yonK{position:fixed;inset:0;z-index:95;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}" +
    ".yonK>.ust{flex:none;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    ".yonK>.ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    ".yonK>.ust b{font-size:1.12rem;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    ".yonK>.gv{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}" +
    ".yonK iframe{display:block;width:100%;height:100%;border:0}" +
    ".yonK .ic{max-width:520px;margin:0 auto;padding:14px 14px 60px}" +
    ".yonK .oz{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}" +
    ".yonK .oz span{background:var(--kart);border:1px solid var(--cizgi);border-radius:999px;padding:6px 11px;font-weight:700;font-size:.88rem}" +
    ".yonK .oz span i{font-style:normal;color:var(--soft);font-weight:600}" +
    ".yonK .ara{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:10px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);margin:2px 0 10px}" +
    ".yonK h4{margin:14px 4px 6px;font-size:.9rem;color:var(--soft)}" +
    ".yonK .ls{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;overflow:hidden}" +
    ".yonK .ks{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;text-align:left;padding:10px 12px;cursor:pointer}" +
    ".yonK .ks:last-child{border-bottom:0}" +
    ".yonK .ks .y{flex:none;width:86px;font-size:.8rem;color:var(--soft);font-weight:600}" +
    ".yonK .ks .n{flex:1;min-width:0;font-weight:700}.yonK .ks .n small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    ".yonK .ks.yb .n{font-weight:500;color:var(--soft);font-style:italic}" +
    ".yonK .ks .o{flex:none;font-size:.8rem;color:var(--soft);font-weight:700}.yonK .ks .o.bg{color:#2e7d32}[data-theme=dark] .yonK .ks .o.bg{color:#8fd694}" +
    ".yonK .dg{display:flex;gap:8px;margin-top:14px}" +
    ".yonK .dg button{flex:1;border-radius:999px;padding:12px;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--yesil);background:transparent;color:var(--ink)}" +
    ".yonK .dg button.ana{background:var(--yesil);color:#fff}" +
    ".yonK .msj{text-align:center;color:var(--soft);margin:30px 8px}" +
    /* Hatim al listesinde hatim adı (yalnız yönetici) */
    "#yeral .satir .ad.yonA{cursor:pointer}#yeral .satir .ad.yonA:not(.yonM):after{content:'\\00a0›';color:var(--soft);font-weight:600}" +
    /* mübarek gün hatmi aç/kapat düğmesi */
    ".yonSw{flex:none;position:relative;width:44px;height:26px;border-radius:99px;border:0;background:#b9b2a6;cursor:pointer;padding:0}" +
    ".yonSw:after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}" +
    ".yonSw[aria-checked=true]{background:var(--yesil)}.yonSw[aria-checked=true]:after{left:21px}" +
    "#yeral .hatim.yonKapali .ad{opacity:.55}" +
    ".anaBlok .rz.yonKp{border-color:#a3341f;color:#a3341f;background:transparent;margin-left:6px}[data-theme=dark] .anaBlok .rz.yonKp{border-color:#ffb4ab;color:#ffb4ab}" +
    ".yonSoru{position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    ".yonSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom)}" +
    ".yonSoru p{margin:0 0 12px}.yonSoru .d{display:flex;gap:8px;justify-content:flex-end}" +
    ".yonSoru .d button{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--yesil);background:transparent;color:var(--ink)}.yonSoru .d .ana{background:var(--yesil);color:#fff}";
  document.head.appendChild(css);

  /* ---------- katmanlar (telefonun geri tuşu en üsttekini kapatır) ---------- */
  var yigin = [];
  function katman(baslik) {
    var d = document.createElement("div"); d.className = "yonK"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b></b></div><div class="gv"></div>';
    d.querySelector(".ust b").textContent = baslik;
    d.querySelector(".ust button").onclick = kapat;
    yigin.push(d);
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    delete s.hpG;   /* geri.js koruma adımı kopyalanmaz (yoksa menü kapanınca katman da kapanırdı) */
    s.yon = yigin.length; try { history.pushState(s, ""); } catch (e) {}
    document.documentElement.style.overflow = "hidden";
    return d;
  }
  function ustuKaldir() {
    var d = yigin.pop(); if (d) d.remove();
    if (!yigin.length && !(document.getElementById("yeral") && !document.getElementById("yeral").hidden)) document.documentElement.style.overflow = "";
  }
  function kapat() { if (!yigin.length) return; if (history.state && history.state.yon === yigin.length) history.back(); else ustuKaldir(); }
  /* önce çalışır (yakalama): katman açıksa yalnız o kapanır, Hatim al sayfası ve diğer pencereler yerinde kalır */
  addEventListener("popstate", function (e) {
    if (!yigin.length) return;
    var n = (history.state && history.state.yon) || 0;
    if (n >= yigin.length) return;
    while (yigin.length > n) ustuKaldir();
    e.stopImmediatePropagation();
  }, true);
  /* panonun sayfası uygulamanın içinde açılır (Kişiler, Mesajlar, kişi kartı, pano) */
  function cerceve(url, baslik) {
    var d = katman(baslik), f = document.createElement("iframe");
    f.src = url; f.title = baslik; f.setAttribute("allow", "clipboard-read; clipboard-write; web-share; geolocation; fullscreen");
    d.querySelector(".gv").appendChild(f); document.body.appendChild(d);
  }
  function soru(metin, evet, f) {
    var s = document.createElement("div"); s.className = "yonSoru";
    s.innerHTML = '<div><p>' + esc(metin) + '</p><div class="d"><button type="button" data-h>Vazgeç</button><button type="button" class="ana" data-e>' + esc(evet) + "</button></div></div>";
    s.onclick = function (e) { if (e.target === s || e.target.hasAttribute("data-h")) s.remove(); else if (e.target.hasAttribute("data-e")) { s.remove(); f(); } };
    document.body.appendChild(s);
  }

  /* ---------- ☰ Menü: Kişiler ve Mesajlar ---------- */
  function menu(ic, menuKapa, satir) {
    ic.appendChild(satir("👥", "Kişiler", null, function () { menuKapa(); setTimeout(function () { cerceve("../ortak/#kisiler", "Kişiler"); }, 0); }));
    ic.appendChild(satir("💬", "Mesajlar", null, function () { menuKapa(); setTimeout(function () { cerceve("../ortak/#mesajlar", "Mesajlar"); }, 0); }));
    var h = document.createElement("hr"); h.className = "mAy"; ic.appendChild(h);
  }
  function kisiKarti(ad) { cerceve("../ortak/#kisi=" + encodeURIComponent(ad), ad); }

  /* ---------- Hatim sayfası ---------- */
  var tarih = function (t) { var d = new Date(t); return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2); };
  var gunu = function (t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  function hatimSayfa(p, baslik) {
    var d = katman(baslik), gv = d.querySelector(".gv");
    gv.innerHTML = '<div class="ic"><p class="msj">Yükleniyor…</p></div>';
    document.body.appendChild(d);
    var ic = gv.firstChild;
    post({ op: "hatimBilgi", pano: p, k: LSg("hp_key") }).then(function (j) {
      if (!j || j.error) { ic.innerHTML = '<p class="msj">' + esc(j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Bilgi alınamadı.") + "</p>"; return; }
      ciz(ic, p, j);
    }, function () { ic.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }
  function ciz(ic, p, j) {
    var G = j.gruplar || [], bugun = j.bugun || gunu(Date.now()), kisi = 0, okudu = 0, h = '<div class="oz">';
    G.forEach(function (g) { g.yerler.forEach(function (y) { if (y.ad) { kisi++; if (y.son && gunu(y.son) === bugun) okudu++; } }); });
    if (j.ozet) h += "<span>" + j.ozet.tamCuz + " <i>dolu cüz</i></span><span>" + j.ozet.kismiCuz.length + " <i>kısmen</i></span><span>" + j.ozet.bosCuz.length + " <i>boş</i></span>";
    else G.forEach(function (g) { h += "<span>" + (G.length > 1 ? esc(g.baslik) + " " : "") + g.dolu + "/" + g.toplam + "</span>"; });
    h += "<span>✓ " + okudu + "/" + kisi + " <i>bugün okudu</i></span></div>";
    if (j.ozet && j.ozet.bosCuz.length) h += '<div class="oz"><span><i>Boş cüzler:</i> ' + j.ozet.bosCuz.join(", ") + "</span></div>";
    h += '<input class="ara" type="search" placeholder="🔍 İsim ara" autocomplete="off"><div class="lsW"></div>' +
      (PANO_URL[p] ? '<div class="dg"><button type="button" data-ok>📊 Okuma özeti</button><button type="button" class="ana" data-yv>➕ Yer ver</button></div>' : "");   /* Hizbü'l-Kur'an'ın ayrı panosu yok */
    ic.innerHTML = h;
    var W = ic.querySelector(".lsW"), A = ic.querySelector(".ara");
    var liste = function () {
      var q = fold(A.value), o = "";
      G.forEach(function (g, gi) {
        var L = g.yerler.map(function (y, i) { return { y: y, i: i }; }).filter(function (x) { return !q || (x.y.ad && fold(x.y.ad).indexOf(q) >= 0); });
        if (!L.length) return;
        if (g.baslik && (G.length > 1 || !q)) o += "<h4>" + esc(g.baslik) + "</h4>";
        o += '<div class="ls">' + L.map(function (x) {
          var y = x.y; if (!y.ad) return '<button type="button" class="ks yb" data-bos><span class="y">' + esc(y.yer) + '</span><span class="n">Boş</span></button>';
          var bg = y.son && gunu(y.son) === bugun, ok = bg ? "✓ bugün" : y.son ? tarih(y.son) : "–";
          return '<button type="button" class="ks" data-g="' + gi + '" data-i="' + x.i + '"><span class="y">' + esc(y.yer) + '</span><span class="n">' + esc(y.ad) + (y.tel ? "<small>" + esc(y.tel) + "</small>" : "") +
            '</span><span class="o' + (bg ? " bg" : "") + '" title="Son Okudum">' + ok + "</span></button>";
        }).join("") + "</div>";
      });
      W.innerHTML = o || '<p class="msj">' + (q ? "Eşleşen isim yok." : "Bu hatimde kayıt yok.") + "</p>";
    };
    liste();
    A.addEventListener("input", liste);
    W.onclick = function (e) {
      var b = e.target.closest(".ks"); if (!b) return;
      if (b.hasAttribute("data-bos")) return PANO_URL[p] ? cerceve(PANO_URL[p], j.ad) : null;
      var y = G[+b.getAttribute("data-g")].yerler[+b.getAttribute("data-i")]; if (y) kisiKarti(y.ad);
    };
    if (!PANO_URL[p]) return;
    ic.querySelector("[data-yv]").onclick = function () { cerceve(PANO_URL[p], j.ad); };
    ic.querySelector("[data-ok]").onclick = function () { cerceve(PANO_URL[p] + "?bolum=okuozet", "Okuma özeti"); };
  }

  /* ---------- Mübarek gün hatimleri: aç / kapat ---------- */
  var MB = null;   /* yönetici listesi (kapalılar dahil) */
  function mhSifre(sor) {
    var s = LSg("mh_sifre");
    if (!s && sor) { s = (prompt("Mübarek gün hatimlerinin yönetim şifresi:") || "").trim(); if (s) LSs("mh_sifre", s); }
    return s || "";
  }
  function mbListe() {
    var s = mhSifre(false); if (!s) return Promise.resolve(null);
    return post({ op: "liste", s: s }).then(function (j) { if (j && Array.isArray(j.liste)) { MB = j.liste; return MB; } if (j && j.error === "auth") LSs("mh_sifre", null); return null; }, function () { return null; });
  }
  function mbDegis(id, kapali, sonra) {
    var s = mhSifre(true); if (!s) return;
    post({ op: "guncelle", id: id, kapali: kapali, s: s }).then(function (j) {
      if (j && j.error === "auth") { LSs("mh_sifre", null); alert("Şifre kabul edilmedi."); return sonra(false); }
      if (!j || j.error) { alert((j && j.error) || "Kaydedilemedi."); return sonra(false); }
      if (MB) MB.forEach(function (e) { if (e.id === id) e.kapali = kapali; });
      try { sessionStorage.removeItem("hp_ana_blok"); } catch (e) {}
      if (window.HPYerAl && HPYerAl.anaTazele) HPYerAl.anaTazele();
      sonra(true);
    }, function () { alert("Bağlantı kurulamadı."); sonra(false); });
  }
  function anahtar(id, acik) {
    var b = document.createElement("button"); b.type = "button"; b.className = "yonSw"; b.setAttribute("role", "switch");
    b.setAttribute("aria-checked", String(acik)); b.setAttribute("aria-label", "Hatmi açık tut / kapat"); b.title = acik ? "Açık (dokununca kapanır)" : "Kapalı (dokununca açılır)";
    b.onclick = function (e) {
      e.stopPropagation(); var yeni = b.getAttribute("aria-checked") !== "true";
      b.disabled = true; b.setAttribute("aria-checked", String(yeni));
      mbDegis(id, !yeni, function (ok) {
        b.disabled = false; if (!ok) yeni = !yeni;
        b.setAttribute("aria-checked", String(yeni)); b.title = yeni ? "Açık (dokununca kapanır)" : "Kapalı (dokununca açılır)";
        var h = b.closest(".hatim"); if (h) { h.classList.toggle("yonKapali", !yeni); var c = h.querySelector("[data-mh]"); if (c) c.hidden = !yeni; }
      });
    };
    return b;
  }
  function mubarekDuzen(ic) {
    /* açık hatimlerin satırlarına aç/kapat; kapalı olanlar (yalnız yöneticide) sona eklenir */
    var gor = {};
    ic.querySelectorAll("[data-mh]").forEach(function (b) {
      var id = b.getAttribute("data-mh"), s = b.closest(".satir"); gor[id] = 1;
      if (s && !s.querySelector(".yonSw")) s.insertBefore(anahtar(id, true), b);
      var ad = s && s.querySelector(".ad"); if (ad && !ad.classList.contains("yonA")) { ad.classList.add("yonA", "yonM"); ad.onclick = function () { cerceve("../mubarek/", "Mübarek Gün Hatimleri"); }; }
    });
    var K = (MB || []).filter(function (e) { return e.kapali && !gor[e.id]; });
    if (!K.length || ic.querySelector(".yonKapaliB")) return;
    var w = document.createElement("div"); w.className = "yonKapaliB";
    if (!ic.querySelector("[data-mh]")) w.innerHTML = '<p style="color:var(--soft);font-weight:650;margin:18px 4px 8px">' + esc(window.HPMetin ? HPMetin.T("mubarek_baslik") : "Mübarek gün hatimleri") + "</p>";
    K.forEach(function (e) {
      var h = document.createElement("div"); h.className = "hatim yonKapali";
      h.innerHTML = '<div class="satir"><span class="ik">🕌</span><span class="ad yonA yonM">' + esc(e.ad) + "<small>" + (e.son ? esc(e.son) + " · " : "") + "kapalı</small></span></div>";
      h.querySelector(".ad").onclick = function () { cerceve("../mubarek/", "Mübarek Gün Hatimleri"); };
      h.querySelector(".satir").appendChild(anahtar(e.id, false));
      w.appendChild(h);
    });
    var son = [].slice.call(ic.querySelectorAll("[data-mh]")).pop(), hedef = son && son.closest(".hatim");
    if (hedef && hedef.parentNode === ic) ic.insertBefore(w, hedef.nextSibling); else ic.appendChild(w);
  }

  /* ---------- Hatim al listesi (yeral.js her çizişte çağırır) ---------- */
  function yeral(ic) {
    ic.querySelectorAll(".hatim[data-p]").forEach(function (d) {
      var p = d.getAttribute("data-p"), ad = d.querySelector(".satir .ad"); if (!ad || ad.classList.contains("yonA")) return;
      ad.classList.add("yonA"); ad.setAttribute("role", "button"); ad.tabIndex = 0;
      ad.onclick = function () { hatimSayfa(p, ad.textContent); };
    });
    mubarekDuzen(ic);
    if (MB === null) { MB = []; mbListe().then(function (L) { if (L) { var y = document.getElementById("yeral"); if (y && !y.hidden) mubarekDuzen(y.querySelector(".ic")); } }); }
  }

  /* ---------- Ana ekran: mübarek gün hatmi kartında "Kapat" ---------- */
  function anaKart() {
    var b = document.getElementById("anaBlok"); if (!b) return;
    b.querySelectorAll("[data-mh]").forEach(function (k) {
      if (k.querySelector(".yonKp")) return;
      var o = k.querySelector(".obas"); if (!o) return;
      var x = document.createElement("span"); x.className = "rz yonKp"; x.textContent = "Kapat"; x.setAttribute("role", "button");
      x.onclick = function (e) {
        e.stopPropagation(); e.preventDefault();
        var id = k.getAttribute("data-mh"), ad = (o.querySelector("span") || o).textContent;
        soru("“" + ad + "” kapatılsın mı? Okuyuculardan kalkar; Hatim al listesinden yeniden açabilirsiniz.", "Kapat", function () {
          mbDegis(id, true, function (ok) { if (ok) k.remove(); });
        });
      };
      o.appendChild(x);
    });
  }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(anaKart, 0); }).observe(ana, { childList: true });
    setTimeout(anaKart, 0);
  })();

  window.HPYon = { menu: menu, yeral: yeral, cerceve: cerceve, kapat: kapat };
  /* Hatim al sayfası bu dosya gelmeden açıldıysa */
  var y0 = document.getElementById("yeral"); if (y0 && !y0.hidden) yeral(y0.querySelector(".ic"));
})();
