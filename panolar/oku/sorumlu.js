/* Hatim Panoları – okuma uygulaması: GRUP SORUMLUSU BÖLÜMÜ
 * Yalnız sorumluya gönderilen linkle (…/oku/?sor=ANAHTAR) açılmış cihazda yüklenir (anahtar: hp_sor_k).
 * Ör. Ahmet Dedeoluk → 10. Hatim. ☰ Menü'de "👥 10. Hatim" satırı; sayfada:
 *  - hatimdeki kişiler (cüz, güncel cüz, isim, telefon, son "Okudum"), isim araması
 *  - kişiye dokununca: Ara, WhatsApp, Hatimden çıkar (onaylı)
 *  - boş yere ya da "➕ Kişi ekle"ye dokununca: isim + telefon (isteğe bağlı) → ekle (onaylı)
 * Sunucu yalnız sorumlunun kendi hatmine dokunur; her işlem panonun Geçmiş'ine yazılır, size bildirim gider. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var KEY = LSg("hp_sor_k"); if (!KEY) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  var API = function () { return (window.HP_APILER || [])[0] || "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec"; };
  function post(op, g) {
    var b = { op: op, sk: KEY }; for (var k in g || {}) b[k] = g[k];
    return fetch(API(), { method: "POST", body: JSON.stringify(b), redirect: "follow" }).then(function (r) { if (!r.ok) throw new Error("ag"); return r.json(); });
  }
  var BASLIK = LSg("hp_sor_b") || "Grup hatmi";
  var telHane = function (s) { var d = String(s || "").replace(/\D/g, ""); if (d.indexOf("90") === 0 && d.length >= 12) d = d.slice(2); if (d.charAt(0) === "0") d = d.slice(1); return d; };
  var gunu = function (t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var tarih = function (t) { var d = new Date(t); return ("0" + d.getDate()).slice(-2) + "." + ("0" + (d.getMonth() + 1)).slice(-2); };

  var css = document.createElement("style");
  css.textContent =
    ".sorK{position:fixed;inset:0;z-index:95;background:var(--bg);color:var(--ink);display:flex;flex-direction:column}" +
    ".sorK>.ust{flex:none;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    ".sorK>.ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    ".sorK>.ust b{font-size:1.12rem;flex:1}" +
    ".sorK>.gv{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch}" +
    ".sorK .ic{max-width:520px;margin:0 auto;padding:14px 14px 60px}" +
    ".sorK .oz{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}" +
    ".sorK .oz span{background:var(--kart);border:1px solid var(--cizgi);border-radius:999px;padding:6px 11px;font-weight:700;font-size:.88rem}.sorK .oz span i{font-style:normal;color:var(--soft);font-weight:600}" +
    ".sorK .ara{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:10px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);margin:2px 0 10px}" +
    ".sorK .ls{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;overflow:hidden}" +
    ".sorK .ks{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:1px solid var(--cizgi);background:transparent;color:var(--ink);font:inherit;text-align:left;padding:10px 12px;cursor:pointer}.sorK .ks:last-child{border-bottom:0}" +
    ".sorK .ks .y{flex:none;width:92px;font-size:.8rem;color:var(--soft);font-weight:600}.sorK .ks .y b{display:block;color:var(--ink);white-space:nowrap}" +
    ".sorK .ks .n{flex:1;min-width:0;font-weight:700}.sorK .ks .n small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    ".sorK .ks.yb .n{font-weight:500;color:var(--soft);font-style:italic}" +
    ".sorK .ks .o{flex:none;font-size:.8rem;color:var(--soft);font-weight:700}.sorK .ks .o.bg{color:#2e7d32}[data-theme=dark] .sorK .ks .o.bg{color:#8fd694}" +
    ".sorK .dg{display:flex;gap:8px;margin-top:14px}.sorK .dg button{flex:1;border-radius:999px;padding:12px;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
    ".sorK .msj{text-align:center;color:var(--soft);margin:30px 8px}" +
    ".sorS{position:fixed;inset:0;z-index:96;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}" +
    ".sorS>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom)}" +
    ".sorS h3{margin:0 0 4px;font-size:1.08rem}.sorS p{margin:0 0 12px;color:var(--soft)}.sorS .h{color:#a3341f;min-height:1em}[data-theme=dark] .sorS .h{color:#ffb4ab}" +
    ".sorS label{display:block;font-size:.85rem;color:var(--soft);font-weight:650;margin:8px 0 4px}" +
    ".sorS input{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;padding:11px 12px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink)}" +
    ".sorS .d{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:10px}" +
    ".sorS .d button,.sorS .d a{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink);text-decoration:none}" +
    ".sorS .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}.sorS .d .kr{border-color:#a3341f;color:#a3341f}[data-theme=dark] .sorS .d .kr{border-color:#ffb4ab;color:#ffb4ab}";
  document.head.appendChild(css);

  /* ---------- sayfa (telefonun geri tuşu kapatır) ---------- */
  var sayfa = null;
  function kapat() { if (!sayfa) return; if (history.state && history.state.sor) history.back(); else { sayfa.remove(); sayfa = null; document.documentElement.style.overflow = ""; } }
  addEventListener("popstate", function (e) {
    if (!sayfa || (history.state && history.state.sor)) return;
    var s = document.querySelector(".sorS"); if (s) s.remove();
    sayfa.remove(); sayfa = null; document.documentElement.style.overflow = ""; e.stopImmediatePropagation();
  }, true);
  function ac() {
    if (sayfa) return yukle();
    sayfa = document.createElement("div"); sayfa.className = "sorK"; sayfa.setAttribute("role", "dialog"); sayfa.setAttribute("aria-modal", "true");
    sayfa.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b></b></div><div class="gv"><div class="ic"></div></div>';
    sayfa.querySelector(".ust b").textContent = BASLIK;
    sayfa.querySelector(".ust button").onclick = kapat;
    document.body.appendChild(sayfa); document.documentElement.style.overflow = "hidden";
    var s = {}, o = history.state; if (o && typeof o === "object") for (var k in o) s[k] = o[k];
    delete s.kor; s.sor = 1; try { history.pushState(s, ""); } catch (e) {}
    yukle();
  }
  var J = null;
  function yukle() {
    var ic = sayfa.querySelector(".ic"); if (!J) ic.innerHTML = '<p class="msj">Yükleniyor…</p>';
    post("sorBilgi").then(function (j) {
      if (!sayfa) return;
      if (!j || j.error) { ic.innerHTML = '<p class="msj">' + esc(j && j.error === "auth" ? "Yetki linki geçersiz. Linki yeniden isteyin." : (j && j.error) || "Bilgi alınamadı.") + "</p>"; return; }
      J = j; BASLIK = j.baslik; try { localStorage.setItem("hp_sor_b", j.baslik); } catch (e) {}
      sayfa.querySelector(".ust b").textContent = j.baslik; ciz(ic);
    }, function () { if (sayfa) ic.innerHTML = '<p class="msj">Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.</p>'; });
  }
  function ciz(ic) {
    var Y = J.yerler || [], bugun = J.bugun || gunu(Date.now()), dolu = 0, okudu = 0;
    Y.forEach(function (y) { if (y.ad) { dolu++; if (y.son && gunu(y.son) === bugun) okudu++; } });
    var q0 = ic.querySelector(".ara") ? ic.querySelector(".ara").value : "";
    ic.innerHTML = '<div class="oz"><span>' + dolu + "/30 <i>dolu</i></span><span>✓ " + okudu + "/" + dolu + " <i>bugün okudu</i></span></div>" +
      '<input class="ara" type="search" placeholder="🔍 İsim ara" autocomplete="off"><div class="lsW"></div>' +
      (dolu < 30 ? '<div class="dg"><button type="button" data-ek>➕ Kişi ekle</button></div>' : "");
    var W = ic.querySelector(".lsW"), A = ic.querySelector(".ara"); A.value = q0;
    var liste = function () {
      var q = fold(A.value), L = Y.filter(function (y) { return !q || (y.ad && fold(y.ad).indexOf(q) >= 0); });
      W.innerHTML = L.length ? '<div class="ls">' + L.map(function (y) {
        var yer = (y.r + 1) + ". cüz" + (y.cz ? "<b>Güncel: " + y.cz + "</b>" : "");
        if (!y.ad) return '<button type="button" class="ks yb" data-r="' + y.r + '"><span class="y">' + yer + '</span><span class="n">Boş</span></button>';
        var bg = y.son && gunu(y.son) === bugun;
        return '<button type="button" class="ks" data-r="' + y.r + '"><span class="y">' + yer + '</span><span class="n">' + esc(y.ad) + (y.tel ? "<small>" + esc(y.tel) + "</small>" : "") +
          '</span><span class="o' + (bg ? " bg" : "") + '" title="Son Okudum">' + (bg ? "✓ bugün" : y.son ? tarih(y.son) : "–") + "</span></button>";
      }).join("") + "</div>" : '<p class="msj">Eşleşen isim yok.</p>';
    };
    liste(); A.addEventListener("input", liste);
    W.onclick = function (e) { var b = e.target.closest(".ks"); if (!b) return; var y = Y[+b.getAttribute("data-r")]; if (y) (y.ad ? kisi(y) : ekle(y.r)); };
    var eb = ic.querySelector("[data-ek]"); if (eb) eb.onclick = function () { var y = Y.filter(function (x) { return !x.ad; })[0]; if (y) ekle(y.r); };
  }

  /* ---------- alt pencere ---------- */
  function pencere(html) {
    var s = document.createElement("div"); s.className = "sorS"; s.innerHTML = "<div>" + html + "</div>";
    s.addEventListener("click", function (e) { if (e.target === s || (e.target.hasAttribute && e.target.hasAttribute("data-x"))) s.remove(); });
    document.body.appendChild(s); return s;
  }
  var guncel = function (y) { return y && y.cz ? " · Güncel: " + y.cz + ". cüz" : ""; };   /* bugün okunan cüz (sunucudan) */
  function kisi(y) {
    var t = telHane(y.tel), wa = t.length === 10 ? "https://wa.me/90" + t : "";
    var s = pencere("<h3>" + esc(y.ad) + "</h3><p>" + (y.r + 1) + ". cüz" + guncel(y) + (y.tel ? " · " + esc(y.tel) : "") + "</p>" +
      '<div class="d">' + (t.length === 10 ? '<a href="tel:0' + t + '">📞 Ara</a><a href="' + wa + '" target="_blank" rel="noopener">💬 WhatsApp</a>' : "") +
      (window.HPTalimat && HPTalimat.mesajAc ? '<button type="button" data-m>📲 Uygulama</button>' : "") +   /* yalnız yönetici cihazında: yazışma penceresi açılır */
      '<button type="button" class="kr" data-c>✕ Hatimden çıkar</button></div>');
    var mb = s.querySelector("[data-m]"); if (mb) mb.onclick = function () { s.remove(); HPTalimat.mesajAc(y.ad); };
    s.querySelector("[data-c]").onclick = function () {
      s.firstChild.innerHTML = "<h3>Hatimden çıkarılsın mı?</h3><p><b>" + esc(y.ad) + "</b>, " + esc(BASLIK) + " " + (y.r + 1) + ". cüzden çıkarılacak; yeri boş kalır.</p>" +
        '<p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="kr" data-e>Çıkar</button></div>';
      s.querySelector("[data-e]").onclick = function () {
        var h = s.querySelector(".h"), b = this; b.disabled = true; h.textContent = "Kaydediliyor…";
        post("sorCikar", { r: y.r, ad: y.ad }).then(function (j) {
          if (j && j.ok) { s.remove(); return yukle(); }
          b.disabled = false; h.textContent = j && j.degisti ? "Bu yer bu arada değişmiş; liste yenilendi." : (j && j.error === "auth" ? "Yetki linki geçersiz." : (j && j.error) || "Kaydedilemedi.");
          if (j && j.degisti) yukle();
        }, function () { b.disabled = false; h.textContent = "Bağlantı kurulamadı."; });
      };
    };
  }
  function ekle(r) {
    var s = pencere("<h3>Kişi ekle</h3><p>" + esc(BASLIK) + ", " + (r + 1) + ". cüz" + guncel(((J && J.yerler) || [])[r]) + "</p>" +
      '<label for="sorAd">İsim soyisim</label><input id="sorAd" autocomplete="off" autocapitalize="words">' +
      '<label for="sorTel">Telefon (isteğe bağlı)</label><input id="sorTel" type="tel" inputmode="numeric" placeholder="05xx xxx xx xx">' +
      '<p class="h"></p><div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-e>Ekle</button></div>');
    var a = s.querySelector("#sorAd"), t = s.querySelector("#sorTel"), h = s.querySelector(".h"); setTimeout(function () { a.focus(); }, 60);
    if (window.HPIsimOner) HPIsimOner(a, t);   /* bütün hatimlerdeki kayıtlı isimlerden öneri (yeral.js) */
    s.querySelector("[data-e]").onclick = function () {
      var ad = a.value.replace(/\s+/g, " ").trim().split(" ").map(function (w) { return w ? w.charAt(0).toLocaleUpperCase("tr") + w.slice(1) : w; }).join(" ");
      if (ad.length < 3) { h.textContent = "İsmi yazın."; a.focus(); return; }
      if (t.value.trim() && (telHane(t.value).length !== 10 || telHane(t.value).charAt(0) !== "5")) { h.textContent = "Telefon 05 ile başlayan 11 hane olmalı (ya da boş bırakın)."; t.focus(); return; }
      var b = this; b.disabled = true; h.textContent = "Kaydediliyor…";
      post("sorEkle", { r: r, ad: ad, tel: t.value.trim() }).then(function (j) {
        if (j && j.ok) { s.remove(); return yukle(); }
        b.disabled = false; h.textContent = j && j.dolu ? "Bu yer bu arada doldu; liste yenilendi." : (j && j.error === "auth" ? "Yetki linki geçersiz." : (j && j.error) || "Kaydedilemedi.");
        if (j && j.dolu) yukle();
      }, function () { b.disabled = false; h.textContent = "Bağlantı kurulamadı."; });
    };
  }

  /* ---------- ☰ Menü satırı ---------- */
  function menu(ic, menuKapa, satir) {
    ic.appendChild(satir("👥", esc(BASLIK), null, function () { ac(); }, "Kişileri gör, ekle, çıkar"));
  }
  window.HPSor = { menu: menu, ac: ac };
})();
