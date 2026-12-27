/* Hatim Panoları – okuma uygulaması: yöneticinin gönderdiği mesajlar (okuyucu tarafı).
   1) Bildirime izin vermiş ve isimle girilmiş telefon, uygulama kapalıyken de mesaj alabilmek için sunucuya kaydolur (Hatimyeral: duyuruKayit).
      Yeni izin istenmez; izni bildirim.js sorar. İsim ya da telefonun bildirim adresi değişince kayıt yenilenir, isim silinince kayıt da silinir.
      hp_msj_kayit: { k: "adres|isim|aracı", tok, t }; servis çalışanı için aynı anahtar "hp-okur.json"da (sw.js: okurMesaj).
   2) Bildirime dokununca (#mesaj=id ya da hpMesaj iletisi) mesaj bütün ekranda, büyük yazıyla açılır.
      Dokunmayan, mesajı uygulamayı açınca günlük kartlarda görür (gunluk.js); burada açılan orada yeniden çıkmaz.
   Gönderme sayfası: mesajgonder.js (yalnız yönetici cihazı). */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k) { try { return JSON.parse(LSg(k) || "null"); } catch (e) { return null; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  if ((window.HPMetin && HPMetin.KISITLI) || /[?&]onizleme=/.test(location.search)) return;   /* yönetici panosundaki önizleme */
  var TABAN = new URL("../", location.href).href, API = function () { return (window.HP_APILER || [])[0]; };
  function post(g) { return fetch(API(), { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }

  /* ---------- telefonun kaydı ---------- */
  var KY = "hp_msj_kayit", DEPO = TABAN + "hp-okur.json", surer = null;
  var olur = function () { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window && window.caches && !!API(); };
  function bayt(s) { s = atob(s.replace(/-/g, "+").replace(/_/g, "/")); var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function sil() {
    var y = LSj(KY); LSs(KY, null);
    caches.open("hp-durum").then(function (c) { c.delete(DEPO); c.delete(TABAN + "hp-okur-son.json"); }).catch(function () {});
    if (y && y.tok) post({ op: "duyuruSil", tok: y.tok }).catch(function () {});
  }
  /* → true: bu telefon mesaj bildirimi alabilir. zorla: yönetici "önce bana gönder" dedi, son denemenin saatine bakılmaz */
  function kaydol(zorla) {
    if (surer) return surer;
    if (!olur()) return Promise.resolve(false);
    var ad = LSg("hp_oku_ad"), a = LSg("hp_oku_a") || "", y = LSj(KY);
    if (!ad) { if (y) sil(); return Promise.resolve(false); }
    if (Notification.permission !== "granted") return Promise.resolve(false);
    if (!zorla && Date.now() - (+LSg("hp_msj_dene") || 0) < 36e5) return Promise.resolve(!!y);   /* sunucuya ulaşılamadıysa saatte bir denenir */
    surer = navigator.serviceWorker.ready.then(function (r) {
      return r.pushManager.getSubscription().then(function (s) {
        return s || post({ op: "duyuruAnahtar" }).then(function (j) { if (!j || !j.a) throw 0; return r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: bayt(j.a) }); });
      });
    }).then(function (s) {
      var k = s.endpoint + "|" + ad + "|" + a;
      if (y && y.k === k && Date.now() - y.t < 30 * 864e5) return true;   /* ayda bir tazelenir */
      LSs("hp_msj_dene", String(Date.now()));
      return post({ op: "duyuruKayit", e: s.endpoint, ad: ad, a: a }).then(function (j) {
        if (!j || !j.tok) throw 0;
        return caches.open("hp-durum").then(function (c) { return c.put(DEPO, new Response(JSON.stringify({ api: API(), tok: j.tok }), { headers: { "Content-Type": "application/json" } })); })
          .then(function () { LSs(KY, JSON.stringify({ k: k, tok: j.tok, t: Date.now() })); LSs("hp_msj_dene", null); return true; });
      });
    }).catch(function () { LSs("hp_msj_dene", String(Date.now())); return false; }).then(function (v) { surer = null; return v; });
    return surer;
  }
  setTimeout(kaydol, 9000);   /* açılışı ağırlaştırmasın; yöneticinin kendi bildirim kaydı (yonetici.js) önce bitsin */
  document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(kaydol, 5000); });

  /* ---------- mesajın bütün ekranda açılması ---------- */
  var st = document.createElement("style");
  st.textContent = "#mKart{position:fixed;inset:0;z-index:98;display:flex;flex-direction:column;background:var(--bg,#fbf4e6);color:var(--ink,#1d2a24);animation:mkA .2s ease-out}@keyframes mkA{from{opacity:0}to{opacity:1}}" +
    "#mKart .b{flex:none;padding:calc(20px + env(safe-area-inset-top)) 20px 14px;text-align:center;font:800 1.2rem/1.3 system-ui,sans-serif;border-bottom:2px solid #d9ad3f}#mKart .b small{display:block;margin-top:3px;font-weight:500;font-size:.88rem;color:var(--soft,#6b5b45)}" +
    "#mKart .m{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;display:flex}#mKart .m>div{box-sizing:border-box;width:100%;max-width:620px;margin:auto;padding:22px;font-size:1.5rem;line-height:1.55;white-space:pre-line;overflow-wrap:anywhere}" +
    "#mKart .m a{display:inline-block;margin:6px 0 2px;padding:9px 18px;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:700;font-size:1.15rem;text-decoration:none;border:2px solid #d9ad3f}" +
    "#mKart .d{flex:none;display:flex;gap:10px;box-sizing:border-box;width:100%;max-width:620px;margin:0 auto;padding:12px 18px calc(18px + env(safe-area-inset-bottom))}#mKart .d button{flex:1;min-height:54px;border-radius:999px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:700 1.1rem/1.2 system-ui,sans-serif;cursor:pointer}#mKart .d button.v{background:transparent;color:inherit;border:1.5px solid var(--altin,#b8892d)}";
  document.head.appendChild(st);
  /* m: { m: yazı, t: gönderildiği an }; o (gönderme sayfasındaki ön izleme): { alt, git: düğme adı, f } */
  function goster(m, o) {
    var e = document.getElementById("mKart"), t = new Date(m.t || NaN), L = window.HPMesajKart && HPMesajKart.linkli; if (e) e.remove();
    e = document.createElement("div"); e.id = "mKart"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Mesaj");
    e.innerHTML = '<div class="b">✉️ Mesajınız var<small>' + esc(o ? o.alt : isNaN(t) ? "" : t.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) + '</small></div><div class="m"><div>' + (L ? L(m.m) : esc(m.m)) + '</div></div><div class="d"><button type="button" class="x' + (o ? " v" : "") + '">' + (o ? "Geri" : "Kapat") + "</button>" + (o ? '<button type="button" class="g">' + esc(o.git) + "</button>" : "") + "</div>";
    e.querySelector(".x").onclick = function () { e.remove(); if (!o) try { sessionStorage.removeItem("hp_mesaj_ac"); } catch (x) {} };
    if (o) e.querySelector(".g").onclick = function () { e.remove(); o.f(); };
    document.body.appendChild(e); return e;
  }
  /* yöneticinin Gönderilenler sayfasında "Okudu" görünsün */
  function okundu(id) { var ad = LSg("hp_oku_ad"); if (ad && API()) post({ op: "duyuruGor", id: id, ad: ad, a: LSg("hp_oku_a") || "" }).catch(function () {}); }
  /* kendi: okuyucu dokunmadan açıldı; okundu bilgisi ancak Kapat'a basınca gider. id: "son" ise en yenisi. Yazı önce telefondan (sw.js bıraktı), yoksa sunucudan alınır */
  function ac(id, kendi) {
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(id || "")) return;
    var bul = function (L) { L = Array.isArray(L) ? L : []; return L.filter(function (x) { return x.id === id; })[0] || (id === "son" && L[L.length - 1]) || null; };
    var e = goster({ m: "Mesaj açılıyor…" });
    (window.caches && id !== "son" ? caches.open("hp-durum").then(function (c) { return c.match(TABAN + "hp-okur-son.json"); }).then(function (y) { return y ? y.json() : null; }).then(function (j) { return bul(j && j.L); }).catch(function () { return null; }) : Promise.resolve(null))
      .then(function (m) { return m || (LSg("hp_oku_ad") && API() ? post({ op: "duyuruListe", ad: LSg("hp_oku_ad"), a: LSg("hp_oku_a") || "" }).then(function (j) { return bul(j && j.liste); }) : null); })
      .then(function (m) {
        if (!e.isConnected) return;   /* beklerken kapatıldı: mesaj günlük kartta çıkar */
        if (!m) return goster({ m: "Bu mesaj artık yok." });
        var k = goster(m); if (kendi) k.addEventListener("click", function (y) { if (y.target.closest(".x")) okundu(m.id); }); else okundu(m.id);
        if (window.HPMesajKart) HPMesajKart.gor(m.id);
        if (navigator.serviceWorker) navigator.serviceWorker.ready.then(function (r) { return r.getNotifications({ tag: "hp-mesaj:" + m.id }); }).then(function (L) { L.forEach(function (n) { n.close(); }); }).catch(function () {});   /* okunan mesaj bildirim çubuğunda kalmasın */
      }, function () { if (e.isConnected) goster({ m: "Mesaj alınamadı. İnternetinizi kontrol edip uygulamayı yeniden açın." }); });
  }
  function adresten() {
    var h = /^#mesaj=(.+)$/.exec(location.hash), id = h && h[1];
    /* açılışta sayfa kişinin yerlerine yönlenirken adresin sonu silinir: kimlik index.html'in başında sessionStorage'a alınır, mesaj kapatılınca silinir */
    try { if (h) history.replaceState(history.state, "", location.pathname + location.search); id = id || sessionStorage.getItem("hp_mesaj_ac"); } catch (e) {}
    if (id) ac(id);
  }
  adresten(); addEventListener("hashchange", adresten);
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) { 
    if (e.data && e.data.hpMesaj) ac(e.data.hpMesaj);
    var g = e.data && e.data.hpMesajGeldi, y = document.activeElement;   /* uygulama açıkken gelen mesaj; yazı yazılıyorsa araya girilmez, bildirimi durur */
    if (g && !document.hidden && !(y && /^(INPUT|TEXTAREA)$/.test(y.tagName)) && !document.getElementById("mKart")) ac(g, true);
  });
  window.HPMesaj = { goster: goster, ac: ac, okundu: okundu, kaydol: kaydol };
})();
