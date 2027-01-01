/* Hatim Panoları – okuma uygulaması: yöneticinin gönderdiği mesajlar (okuyucu tarafı).
   1) Bildirime izin vermiş ve isimle girilmiş telefon, uygulama kapalıyken de mesaj alabilmek için sunucuya kaydolur (Hatimyeral: duyuruKayit).
      Yeni izin istenmez; izni bildirim.js sorar. İsim ya da telefonun bildirim adresi değişince kayıt yenilenir, isim silinince kayıt da silinir.
      hp_msj_kayit: { k: "adres|isim|aracı", tok, t }; servis çalışanı için aynı anahtar "hp-okur.json"da (sw.js: okurMesaj).
   2) Bildirime dokununca (#mesaj=id ya da hpMesaj iletisi) mesaj bütün ekranda, büyük yazıyla açılır.
      Dokunmayan, mesajı uygulamayı açınca günlük kartlarda görür (gunluk.js); burada açılan orada yeniden çıkmaz.
   3) "Cevap yaz" ve ☰ Menü → Yöneticiye ulaş → Yaz: okuyucu yöneticiye yazar (duyuruYaz). Yazdıkları yalnız bu telefonda (hp_msj_giden) ve yöneticide görünür;
      isimle soran herkese açık olduğu için sunucu geri vermez. Pencereyi bildirim.js açar (yazPanel), içi buradadır (yazGovde).
   4) Gönderme sırası (2027-01-01, kullanıcı istedi: beklemeden gönderilsin): yazılan hemen balon olur, sunucuya arkadan birer birer gider (sira).
      İnternet yoksa telefonda bekler (hp_msj_sira), gelince kendiliğinden gider. Her mesajın kimliği (i) vardır: aynı mesaj yeniden denenince sunucu ikinci kez yazmaz.
   5) Ana ekranın üstündeki 💬 düğmesi (mesajBtn) yazışmayı açar, üstünde okunmamış sayısı durur (sayi). Yöneticinin cihazında yoktur, orada kenardaki Mesajlar düğmesi vardır.
   6) Hazır kısa cevaplar (hazir): yazı kutusu boşken üstünde durur, dokununca hemen gider. Sözleri metin.js: hazir_okuyucu, hazir_yonetici.
   Gönderme sayfası: mesajgonder.js (yalnız yönetici cihazı). */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k) { try { return JSON.parse(LSg(k) || "null"); } catch (e) { return null; } };
  /* mesajın kişisi: okuma yerleri bu telefonda açık olan; yoksa kayıt olmuş ama henüz hatimden yer almamış kişi (hp_ya_kim, yeral.js) */
  var BEN = function () { var ad = LSg("hp_oku_ad"), k = ad ? null : LSj("hp_ya_kim"); return ad ? { ad: ad, a: LSg("hp_oku_a") || "" } : { ad: k && k.ad ? String(k.ad) : "", a: "" }; };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  if ((window.HPMetin && HPMetin.KISITLI) || /[?&]onizleme=/.test(location.search)) return;   /* yönetici panosundaki önizleme */
  var TABAN = new URL("../", location.href).href, API = function () { return (window.HP_APILER || [])[0] || (window.HPTalimat && HPTalimat.api()); /* okuma sayfasında adres talimat.js'tedir */ };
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
    var ad = BEN().ad, a = BEN().a, y = LSj(KY);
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
  /* YAN: okuma sayfasında yalnız yazışma gövdesi için yüklendi (talimat.js); kayıt, açılış ve gelen mesaj işleri ana ekrandadır */
  var YAN = !!window.HPMesajYan;
  if (!YAN) setTimeout(kaydol, 9000);   /* açılışı ağırlaştırmasın; yöneticinin kendi bildirim kaydı (yonetici.js) önce bitsin */
  if (!YAN) document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(kaydol, 5000); });

  /* ---------- mesajın bütün ekranda açılması ---------- */
  var st = document.createElement("style");
  st.textContent = "#mKart{position:fixed;inset:0;z-index:98;display:flex;flex-direction:column;background:var(--bg,#fbf4e6);color:var(--ink,#1d2a24);font-family:system-ui,sans-serif;animation:mkA .2s ease-out}@keyframes mkA{from{opacity:0}to{opacity:1}}" +
    "#mKart .m{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;display:flex;padding:calc(18px + env(safe-area-inset-top)) 18px 8px}#mKart .kg{position:relative;box-sizing:border-box;width:100%;max-width:560px;margin:auto;background:var(--kart,#fff8ee);text-align:center;box-shadow:0 10px 30px rgba(60,40,10,.22)}" +
    "#mKart .sl{margin:0 0 12px;font-size:1.6rem;font-weight:700;line-height:1.3;color:var(--dY,#245e4a)}#mKart .yz{font-size:1.4rem;font-weight:500;line-height:1.6;white-space:pre-line;overflow-wrap:anywhere}#mKart .im{margin:20px 0 0;font-size:1.12rem;font-weight:700;color:var(--dY,#245e4a)}#mKart .tr{color:var(--soft,#6b5b45);font-size:.92rem}" +
    "#mKart .m a{display:inline-block;margin:6px 0 2px;padding:9px 18px;border-radius:999px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:700;font-size:1.15rem;text-decoration:none;border:2px solid #d9ad3f}" +
    "#mKart .kg{padding:34px 26px 28px;border:2px solid #d9ad3f;border-radius:6px}#mKart .kg:before{content:'';position:absolute;inset:7px;border:1px solid #d9ad3f;border-radius:2px;pointer-events:none}#mKart .ks{position:absolute;width:30px;height:30px;fill:none;stroke:#d9ad3f;stroke-width:1.6;background:var(--kart,#fff8ee)}#mKart .ks:nth-of-type(1){left:3px;top:3px}#mKart .ks:nth-of-type(2){right:3px;top:3px;transform:scaleX(-1)}#mKart .ks:nth-of-type(3){left:3px;bottom:3px;transform:scaleY(-1)}#mKart .ks:nth-of-type(4){right:3px;bottom:3px;transform:scale(-1)}#mKart .ay{display:block;width:150px;height:20px;margin:12px auto 16px;fill:#d9ad3f;stroke:#d9ad3f}#mKart .bs{font-weight:700;font-size:1.05rem}" +
    "#mKart .d{flex:none;display:flex;gap:10px;box-sizing:border-box;width:100%;max-width:596px;margin:0 auto;padding:12px 18px calc(18px + env(safe-area-inset-bottom))}#mKart .d button{flex:1;min-height:54px;border-radius:999px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:700 1.1rem/1.2 system-ui,sans-serif;cursor:pointer}#mKart .d button.v{background:transparent;color:inherit;border:1.5px solid var(--altin,#b8892d)}";
  document.head.appendChild(st);
  /* m: { m: yazı, t: gönderildiği an }; o (gönderme sayfasındaki ön izleme): { alt, git: düğme adı, f } */
  function goster(m, o) {
    var e = document.getElementById("mKart"), t = new Date(m.t || NaN), L = window.HPMesajKart && HPMesajKart.linkli; if (e) e.remove();
    e = document.createElement("div"); e.id = "mKart"; e.setAttribute("role", "dialog"); e.setAttribute("aria-modal", "true"); e.setAttribute("aria-label", "Mesaj");
    /* ilk satır selamsa ayrı ve büyük yazılır */
    var y = String(m.m || "").replace(/^\s+|\s+$/g, ""), sl = /^((?:es)?sel[aâ]m[^\n]{0,40})\n+([^]+)$/i.exec(y), im = m.id || o ? (window.HPMetin ? HPMetin.T("mesaj_imza") : "Yönetici") : "", cv = !o && m.id && window.HPBild && HPBild.yazPanel;
    var kose = '<svg class="ks" viewBox="0 0 30 30" aria-hidden="true"><path d="M3 29V9c0-3 3-6 6-6h20M9 29V15c0-3 3-6 6-6h14M3 3l9 9"/></svg>';
    var ust = '<div class="bs">Mesajınız var</div><div class="tr">' + esc(o ? o.alt : isNaN(t) ? "" : t.toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })) + "</div>";
    e.innerHTML = '<div class="m"><div class="kg">' + kose + kose + kose + kose + ust + '<svg class="ay" viewBox="0 0 150 20" aria-hidden="true"><path d="M0 10h56M94 10h56" fill="none" stroke-width="1.2"/><path d="M75 2l8 8-8 8-8-8zM61 7l3 3-3 3-3-3zM89 7l3 3-3 3-3-3z" stroke="none"/></svg>' +
      (sl ? '<p class="sl">' + esc(sl[1]) + "</p>" : "") + '<div class="yz"' + (sl ? "" : ' style="margin-top:18px"') + ">" + (L ? L(sl ? sl[2] : y) : esc(sl ? sl[2] : y)) + "</div>" + (im ? '<p class="im">' + esc(im) + "</p>" : "") + '</div></div><div class="d"><button type="button" class="x' + (o || cv ? " v" : "") + '">' + (o ? "Geri" : "Kapat") + "</button>" + (o ? '<button type="button" class="g">' + esc(o.git) + "</button>" : cv ? '<button type="button" class="c">Cevap yaz</button>' : "") + "</div>";
    var c = e.querySelector(".c"); if (c) c.onclick = function () { e.querySelector(".x").click(); HPBild.yazPanel("mesaj"); };
    e.querySelector(".x").onclick = function () { e.remove(); if (!o) try { sessionStorage.removeItem("hp_mesaj_ac"); } catch (x) {} };
    if (o) e.querySelector(".g").onclick = function () { e.remove(); o.f(); };
    document.body.appendChild(e); return e;
  }
  /* yöneticinin Gönderilenler sayfasında "Okudu" görünsün */
  function okundu(id) { var ad = BEN().ad, E = LSj("hp_msj_okundu"); E = Array.isArray(E) ? E : []; if (id && E.indexOf(id) < 0) LSs("hp_msj_okundu", JSON.stringify(E.concat(id).slice(-60))); setTimeout(sayi, 60); if (ad && API()) post({ op: "duyuruGor", id: id, ad: ad, a: BEN().a }).catch(function () {}); }
  /* yöneticinin geri aldığı mesajlar: verilen numaralardan geri alınmış olanlar */
  function silinmis(I) {
    if (!BEN().ad || !API()) return Promise.resolve([]);
    return post({ op: "duyuruListe", ad: BEN().ad, a: BEN().a }).then(function (j) {
      return I.filter(function (i) { return j && Array.isArray(j.sil) && j.sil.indexOf(i) > -1; });
    }).catch(function () { return []; });
  }
  /* geri alınan mesajın bildirimi çubukta kaldıysa uygulama açılınca kalkar */
  function eskiBildirim() {
    if (!navigator.serviceWorker || document.hidden) return;
    navigator.serviceWorker.ready.then(function (r) { return r.getNotifications(); }).then(function (N) {
      N = N.filter(function (n) { return /^hp-mesaj:/.test(n.tag); }); if (!N.length) return;
      return silinmis(N.map(function (n) { return n.tag.slice(9); })).then(function (S) { N.forEach(function (n) { if (S.indexOf(n.tag.slice(9)) > -1) n.close(); }); });
    }).catch(function () {});
  }
  if (!YAN) setTimeout(eskiBildirim, 6000);
  /* kendi: okuyucu dokunmadan açıldı; okundu bilgisi ancak Kapat'a basınca gider. id: "son" ise en yenisi. Yazı önce telefondan (sw.js bıraktı), yoksa sunucudan alınır */
  function ac(id, kendi) {
    if (!/^[A-Za-z0-9_-]{1,60}$/.test(id || "")) return;
    var bul = function (L) { L = Array.isArray(L) ? L : []; return L.filter(function (x) { return x.id === id; })[0] || (id === "son" && L[L.length - 1]) || null; };
    var e = goster({ m: "Mesaj açılıyor…" });
    (window.caches && id !== "son" ? caches.open("hp-durum").then(function (c) { return c.match(TABAN + "hp-okur-son.json"); }).then(function (y) { return y ? y.json() : null; }).then(function (j) { return bul(j && j.L); }).catch(function () { return null; }) : Promise.resolve(null))
      .then(function (m) { return m || (BEN().ad && API() ? post({ op: "duyuruListe", ad: BEN().ad, a: BEN().a }).then(function (j) { return bul(j && j.liste); }) : null); })
      .then(function (m) {
        if (!e.isConnected) return;   /* beklerken kapatıldı: mesaj günlük kartta çıkar */
        if (!m) return goster({ m: "Bu mesaj artık yok." });
        var k = goster(m); if (kendi) k.addEventListener("click", function (y) { if (y.target.closest(".x")) okundu(m.id); }); else okundu(m.id);
        if (window.HPMesajKart) HPMesajKart.gor(m.id);
        silinmis([m.id]).then(function (S) { if (S.length && k.isConnected) goster({ m: "Bu mesaj silindi." }); });   /* yazı telefondaki kopyadan açılmış olabilir */
        if (navigator.serviceWorker) navigator.serviceWorker.ready.then(function (r) { return r.getNotifications({ tag: "hp-mesaj:" + m.id }); }).then(function (L) { L.forEach(function (n) { n.close(); }); }).catch(function () {});   /* okunan mesaj bildirim çubuğunda kalmasın */
      }, function () { if (e.isConnected) goster({ m: "Mesaj alınamadı. İnternetinizi kontrol edip uygulamayı yeniden açın." }); });
  }
  /* ---------- yöneticiye yazma ---------- */
  var GD = "hp_msj_giden", kim = function () { return (BEN().ad) + "|" + BEN().a; };
  function gidenler() { var L = LSj(GD); return (Array.isArray(L) ? L : []).filter(function (x) { return x && Date.now() - Date.parse(x.t) < 30 * 864e5; }); }
  function tik(x) {
    if (x.hata) return ' <span class="tk hta">⚠ Gitmedi, yeniden göndermek için dokunun</span>';
    if (x.q) return ' <span class="tk" role="img" aria-label="Gönderiliyor"><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><circle cx="6" cy="6" r="4.8"/><path d="M6 3.2V6l1.900 1.300"/></svg></span>';
    var c = x.u || x.o, y = x.o ? "Okudu" : c ? "Ulaştı" : "Gönderildi";
    return ' <span class="tk' + (x.o ? " o" : "") + (x.yn ? " yn" : "") + '" role="img" aria-label="' + y + '"><svg viewBox="0 0 ' + (c ? 22 : 16) + ' 12" width="' + (c ? 22 : 16) + '" height="12" aria-hidden="true"><path d="M1.5 6.500l4 4 8-9' + (c ? "M9.500 9l1.500 1.500 8-9" : "") + '"/></svg>' + (c ? " " + y.toLowerCase() : "") + "</span>";
  }
  /* kendi balonuna basılı tutunca (bilgisayarda sağ tık) f(sıra); kaydırınca vazgeçilir */
  function basili(l, f) {
    var z = null, x0, y0, birak = function () { clearTimeout(z); z = null; }, bul = function (e) { return e.target.closest(".bln.b[data-s]"); };
    var ac = function (b) { birak(); if (!l.isConnected || l.parentNode.querySelector(".silS")) return; if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {} f(+b.getAttribute("data-s")); };
    l.addEventListener("pointerdown", function (e) { var b = bul(e); birak(); if (!b || e.button || e.target.closest("a")) return; x0 = e.clientX; y0 = e.clientY; z = setTimeout(function () { ac(b); }, 550); });
    l.addEventListener("pointermove", function (e) { if (z && Math.abs(e.clientX - x0) + Math.abs(e.clientY - y0) > 12) birak(); });
    ["pointerup", "pointercancel", "scroll"].forEach(function (o) { l.addEventListener(o, birak); });
    l.addEventListener("contextmenu", function (e) { var b = bul(e); if (!b || e.target.closest("a")) return; e.preventDefault(); ac(b); });
  }
  /* ---------- gönderme sırası ----------
     hp_msj_sira: [{ i: kimlik, tur: "o" okuyucudan (k, ad, a) | "y" yöneticiden (n: kime), m, t, h: sunucunun kabul etmeme sebebi (dokununca yeniden denenir) }].
     Olanlar "hp-msj-sira" ile duyurulur: { x: mesaj, ol: "gitti" | "bekliyor" | "hata", j: sunucunun cevabı } */
  var sira = (function () {
    var K = "hp_msj_sira", M = null, giden = null, z = null, dene = 0;   /* M: telefona yazılamıyorsa bellekteki sıra */
    function oku() { if (M) return M; var L = LSj(K); return Array.isArray(L) ? L : []; }
    function yaz(L) { M = null; try { localStorage.setItem(K, JSON.stringify(L)); } catch (e) { M = L; } }
    function duyur(x, ol, j) { dispatchEvent(new CustomEvent("hp-msj-sira", { detail: { x: x, ol: ol, j: j } })); }
    function sil(i) { yaz(oku().filter(function (x) { return x.i !== i; })); }
    function yolla(x) {
      var c = window.AbortController ? new AbortController() : null, s = setTimeout(function () { if (c) c.abort(); }, 45000);
      var g = x.tur === "y" ? { op: "duyuruGonder", k: LSg("hp_key"), bil: 1, i: x.i, L: [{ n: x.n, m: x.m }] } : { op: "duyuruYaz", ad: x.ad, a: x.a, i: x.i, m: x.m };
      return fetch(API(), { method: "POST", body: JSON.stringify(g), redirect: "follow", signal: c ? c.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { clearTimeout(s); return j; }, function (e) { clearTimeout(s); throw e; });
    }
    function yurut() {
      clearTimeout(z); if (giden || !API()) return;
      var x = oku().filter(function (y) { return !y.h && (y.tur !== "y" || LSg("hp_key")); })[0]; if (!x) return;
      giden = x.i;
      var bekle = function () { giden = null; duyur(x, "bekliyor"); z = setTimeout(yurut, [4, 10, 30, 60][Math.min(dene++, 3)] * 1000); };
      yolla(x).then(function (j) {
        if (!j || j.bekle) return bekle();
        giden = null; dene = 0;
        if (!j.ok) {
          var h = String(j.error === "auth" ? "Panoların şifresi kabul edilmedi." : j.error || "Mesaj şu an gönderilemiyor.").slice(0, 200);
          yaz(oku().map(function (y) { if (y.i === x.i) y.h = h; return y; })); x.h = h; duyur(x, "hata", j);
        } else {
          if (x.tur === "o") LSs(GD, JSON.stringify(gidenler().filter(function (y) { return y.id !== j.id; }).concat({ k: x.k, t: x.t, m: x.m, id: j.id, s: j.s }).slice(-60)));
          sil(x.i); duyur(x, "gitti", j);
        }
        yurut();
      }, bekle);
    }
    function hemen() { if (!document.hidden) { dene = 0; yurut(); } }
    addEventListener("online", hemen); document.addEventListener("visibilitychange", hemen); setTimeout(yurut, 1500);
    return {
      ekle: function (x) { var u = new Uint8Array(12); (window.crypto || { getRandomValues: function (v) { for (var i = 0; i < v.length; i++) v[i] = Math.random() * 256; } }).getRandomValues(u); x.i = Date.now().toString(36) + [].map.call(u, function (b) { return ("0" + b.toString(16)).slice(-2); }).join(""); x.t = new Date().toISOString(); yaz(oku().concat(x)); dene = 0; yurut(); return x; },
      bekleyen: function (f) { return oku().filter(f); },
      yeniden: function (i) { yaz(oku().map(function (y) { if (y.i === i) delete y.h; return y; })); dene = 0; yurut(); },
      sil: function (i) { if (giden === i) return false; sil(i); return true; },   /* yoldaki mesaj geri alınamaz: gidince silinir */
      /* e sayfada durdukça f(olay) çağrılır */
      izle: function (e, f) { addEventListener("hp-msj-sira", function d(o) { if (!e.isConnected) return removeEventListener("hp-msj-sira", d); f(o.detail); }); }
    };
  })();
  function siraYazi(d, n) { n.textContent = d.ol === "bekliyor" ? "Gönderilemedi. Mesajınız burada bekliyor, internet gelince kendiliğinden gidecek." : d.ol === "hata" ? "⚠ " + d.x.h : d.x.tur === "y" && d.j ? (d.j.bil ? "✓ Gönderildi, telefonuna bildirim gitti." : "✓ Gönderildi, uygulamayı açınca görecek.") : ""; }
  function sirdanSil(q, n, dis) {
    if (window.HPEminSil) HPEminSil({ b: "Mesaj silinsin mi?", p: "Emin misiniz? Bu mesaj henüz gönderilmedi." }, function () {
      if (!sira.bekleyen(function (y) { return y.i === q.i; }).length || !sira.sil(q.i)) { n.textContent = "Mesaj şu an gönderiliyor. Gidince üzerine basılı tutup silebilirsiniz."; return; }
      n.textContent = "Mesaj silindi."; dispatchEvent(new CustomEvent("hp-msj-sira", { detail: { x: q, ol: "silindi" } })); n.textContent = "Mesaj silindi.";
    }, dis);
  }
  /* gitmeyen (hata) balona dokununca yeniden dener; al(sıra) → satır */
  function tekrarla(al) { return function (e) { var b = e.target.closest && e.target.closest(".bln.b[data-s]"), x = b && al(+b.getAttribute("data-s")); if (!x || !x.q || !x.q.h) return; sira.yeniden(x.q.i); dispatchEvent(new CustomEvent("hp-msj-sira", { detail: { x: x.q, ol: "yeniden" } })); }; }
  var HAZIR = { hazir_okuyucu: "Allah razı olsun | Okudum | Tamam | Âmin", hazir_yonetici: "Allah razı olsun | Allah kabul etsin | Tamam | Âmin" };
  function hazir(k) { return String(window.HPMetin ? HPMetin.T(k) : HAZIR[k]).split("|").map(function (t) { return t.trim().slice(0, 200); }).filter(function (t) { return t.length > 1; }).slice(0, 12); }
  /* yöneticiden gelenlerin telefondaki kopyası; başka isimle açılınca kullanılmaz */
  var GL = "hp_msj_gelen";
  function sonGelen(k) { var j = LSj(GL); return j && j.k === k && Array.isArray(j.L) ? j.L.filter(function (x) { return x && Date.now() - Date.parse(x.t) < 30 * 864e5; }) : []; }

  /* ---------- ana ekrandaki 💬 düğmesi ---------- */
  var MB = document.getElementById("mesajBtn"), SY = null, syT = 0;   /* SY: sunucudaki son mesajların numaraları (gunluk.js verir ya da burada sorulur) */
  function sayi(L) {
    if (Array.isArray(L)) { SY = L.map(function (x) { return x.id; }); syT = Date.now(); }
    if (!MB) return; MB.hidden = !BEN().ad || !!LSg("hp_key"); if (MB.parentNode) MB.parentNode.classList.toggle("dar", !MB.hidden && MB.parentNode.querySelectorAll("button:not([hidden])").length > 5); if (MB.hidden) return;
    var E = LSj("hp_msj_okundu"); E = Array.isArray(E) ? E : [];
    if (!LSg("hp_msj_say1")) {   /* düğme gelmeden önce kartta görülmüş mesajlar bir kez okunmuş sayılır */
      Object.keys(LSj("hp_msj_gor") || {}).forEach(function (a) { var i = a.slice(2); if (/^m:/.test(a) && E.indexOf(i) < 0) E.push(i); }); LSs("hp_msj_okundu", JSON.stringify(E.slice(-60))); LSs("hp_msj_say1", "1");
    }
    var n = (SY || []).filter(function (i) { return E.indexOf(i) < 0; }).length, r = MB.querySelector("b"); if (r) r.remove();
    if (n) { r = document.createElement("b"); r.textContent = n; MB.appendChild(r); } MB.setAttribute("aria-label", "Mesajlar" + (n ? ", " + n + " yeni mesaj" : ""));
  }
  function sayiAl() { if (!MB || MB.hidden || document.hidden || Date.now() - syT < 60000) return; syT = Date.now(); post({ op: "duyuruListe", ad: BEN().ad, a: BEN().a }).then(function (j) { if (j && j.liste) sayi(j.liste); }).catch(function () {}); }
  if (MB) {
    MB.onclick = function () { if (window.HPBild && HPBild.yazPanel) HPBild.yazPanel("mesaj"); };
    sayi(); setTimeout(sayi, 3000); setTimeout(sayiAl, 6000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) setTimeout(function () { sayi(); sayiAl(); }, 1500); });
    if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.hpMesajGeldi) { syT = 0; sayiAl(); } });
  }

  /* konuşma balonları; L: [{ g: 1 okuyucudan, 0 yöneticiden, t, m, u, o, yn: ulaştığı şimdi öğrenildi }], ben: bakan kişinin tarafı (g).
     Kendi balonunda ✓ gönderildi, yöneticide ayrıca ✓✓ ulaştı, renkli ✓✓ okudu; data-s: L'deki sırası. x.ses: okuyucunun ses kaydı; dinleme düğmesini yazismalar.js boş .sesB kutusuna, okuyuş kontrolü işaretlerini (x.isr) .isrB kutusuna koyar */
  function balonlar(L, ben) {
    var gun = "", h = "", F = window.HPMesajKart && HPMesajKart.linkli;
    L.forEach(function (x, i) {
      var z = new Date(x.t), g = z.toLocaleDateString("tr-TR", { day: "numeric", month: "long", weekday: "long" }), b = x.g === ben;
      if (g !== gun) { gun = g; h += '<p class="blG">' + esc(g) + "</p>"; }
      h += '<div class="bln' + (b ? " b" : "") + '"' + (b ? ' data-s="' + i + '"' : "") + ">" + (F ? F(x.m) : esc(x.m)) + (x.ses || x.isr ? '<div class="' + (x.ses ? "sesB" : "isrB") + '" data-i="' + i + '"></div>' : "") + "<small>" + z.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }) + (b ? tik(x) : "") + "</small></div>";
    });
    return h;
  }
  st.textContent += ".blG{width:fit-content;margin:14px auto 10px;padding:3px 12px;border-radius:999px;font-size:.82rem;background:var(--kart,#fff8ee);color:var(--soft,#6b5b45)}.bln{box-sizing:border-box;width:fit-content;max-width:84%;margin:0 auto 8px 0;padding:9px 13px;border-radius:16px 16px 16px 4px;border:1px solid var(--cizgi,#e7cfa9);background:var(--kart,#fff8ee);color:var(--ink,#1d2a24);white-space:pre-line;overflow-wrap:anywhere;font-size:1.05rem;line-height:1.45}.bln.b{margin:0 0 8px auto;border-radius:16px 16px 4px 16px;background:#245e4a;border-color:#245e4a;color:#fff}.bln.b a{color:#ffe3a1}.bln small{display:block;margin-top:3px;font-size:.76rem;color:var(--soft,#6b5b45);text-align:right}.bln.b small{color:#d5e6dc}.bln.b{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.tk{white-space:nowrap}.tk svg{vertical-align:-1px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}.tk.o{color:#ffd56b;font-weight:700}.tk.yn{display:inline-block;animation:tkY .7s ease-in-out 3}@keyframes tkY{50%{opacity:.15}}" +
    ".yzK{display:flex;flex-direction:column;box-sizing:border-box;height:100%;min-height:0;overflow:hidden!important;background:var(--bg,#f3e3c3)}.yzL{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column;padding:6px max(14px,calc(50% - 310px)) 6px}.yzL>:first-child{margin-top:auto}.yzL .yzB{padding:12px 4px;text-align:center;font-size:.92rem;line-height:1.45;color:var(--soft,#6b5b45)}" +
    ".yzA{flex:none;padding:8px max(12px,calc(50% - 310px)) calc(10px + env(safe-area-inset-bottom));background:var(--kart,#fff8ee);border-top:1px solid var(--cizgi,#e7cfa9)}.yzN{margin:0 4px 6px;font-size:.88rem;line-height:1.35;color:var(--soft,#6b5b45)}.yzN:empty{display:none}.yzH{display:flex;gap:8px;margin:0 -4px 8px;padding:0 4px;overflow-x:auto;overscroll-behavior:contain;scrollbar-width:none}.yzH::-webkit-scrollbar{display:none}.yzH[hidden]{display:none}.yzA .yzH button{flex:none;width:auto;min-height:40px;margin:0;padding:0 15px;border-radius:20px;border:1.5px solid #d9ad3f;background:transparent;color:var(--dY,#245e4a);font:650 .98rem/1.2 system-ui,sans-serif;white-space:nowrap;cursor:pointer}.bln .tk.hta{color:#ffd0c8;font-weight:700}.yzR{display:flex;align-items:flex-end;gap:8px}" +
    ".yzM{flex:1;min-width:0;box-sizing:border-box;height:48px;max-height:148px;margin:0;font:inherit;font-size:1.05rem;line-height:1.4;padding:11px 16px;border-radius:24px;border:1.5px solid var(--cizgi,#e7cfa9);background:#fff;color:var(--ink,#1d2a24);resize:none;overflow:auto}.yzM::placeholder,.akM::placeholder{color:var(--soft,#6b5b45);opacity:1}.yzM:focus{outline:0;border-color:#d9ad3f}[data-theme=dark] .yzM{background:rgba(255,255,255,.07)}.yzA .yzR .yzG{flex:none;width:auto;min-height:0;margin:0;height:48px;padding:0 20px;border-radius:24px;border:2px solid #d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font:700 1.05rem/1 system-ui,sans-serif;cursor:pointer}.yzA .yzR .yzG:disabled{opacity:.45}";
  /* yazışma sayfasının ortak gövdesi (okuyucu: yazGovde, yönetici: yazismalar.js): balonlar, altta yazdıkça büyüyen kutu ve Gönder.
     ic: bütün yüksekliği kaplayan kutu, dis: onu taşıyan tam ekran sayfa (klavye açılınca kısalır). → { l: balonlar, ta, n: durum yazısı, g: Gönder, ciz(html), boy() } */
  function sohbet(ic, dis, yer, cok, hz) {
    ic.classList.add("yzK");
    ic.innerHTML = '<div class="yzL"></div><div class="yzA"><p class="yzN" role="status"></p><div class="yzH" hidden></div><div class="yzR"><textarea class="yzM" rows="1" maxlength="' + cok + '" placeholder="' + yer + '" aria-label="' + yer + '"></textarea><button type="button" class="yzG" disabled>Gönder</button></div></div>';
    var l = ic.firstChild, ta = ic.querySelector("textarea"), son = function () { l.scrollTop = l.scrollHeight; };
    function boy() { ta.style.height = "48px"; if (ta.scrollHeight > 48) ta.style.height = Math.min(148, ta.scrollHeight + 3) + "px"; }
    ta.addEventListener("input", boy); klavye(dis, son);
    if (hz) {   /* hz: { L: hazır kısa cevaplar, f(yazı) }; yazı yazılırken çekilir */
      var h = ic.querySelector(".yzH"), gz = function () { h.hidden = !!ta.value || !hz.L.length; };
      hz.L.forEach(function (t) { var b = document.createElement("button"); b.type = "button"; b.textContent = t; b.addEventListener("mousedown", function (e) { e.preventDefault(); }); b.onclick = function () { hz.f(t); }; h.appendChild(b); });
      ta.addEventListener("input", gz); gz();
    }
    return { l: l, ta: ta, n: ic.querySelector(".yzN"), g: ic.querySelector(".yzG"), boy: boy, ciz: function (h) { l.innerHTML = h; son(); },
      /* ekran açıkken yenilenince: en alttaysa yeni mesaja iner, yukarıda eski mesaj okunuyorsa yerinde kalır (yeni: gelen mesaj var) */
      tazeCiz: function (f, yeni) { var a = l.scrollTop, dip = l.scrollHeight - a - l.clientHeight < 60; f(); if (!dip) { l.scrollTop = a; if (yeni) ic.querySelector(".yzN").textContent = "↓ Aşağıda yeni mesaj var."; } } };
  }
  /* yazışma sayfası (d) açıkken yeni mesajlar: bildirim düşünce ve ekrana dönünce hemen, ayrıca aralıklarla sorulur (son hareketten sonra 3 dakika 4 saniyede,
     15 dakikaya kadar 10 saniyede, sonra 30 saniyede bir; ekran kapalıyken sorulmaz). sor() → söz. Dönen: basla(), hareket oldu, aralığı yeniden sıklaştırır */
  function tazele(d, sor) {
    var son = Date.now(), z = null, suruyor = false, tekrar = false;
    function kur() { clearTimeout(z); var g = Date.now() - son; z = setTimeout(bak, g < 18e4 ? 4000 : g < 9e5 ? 10000 : 30000); }
    function bak() {
      clearTimeout(z); if (!d.isConnected) return birak(); if (document.hidden) return;
      if (suruyor) { tekrar = true; return; } suruyor = true;
      var bit = function () { suruyor = false; if (tekrar) { tekrar = false; bak(); } else kur(); };
      sor().then(bit, bit);
    }
    function don() { if (!document.hidden) { son = Date.now(); bak(); } }
    function haber(e) { var v = e.data; if (v && (v.hpMesajGeldi || v.hpBildirim === "say")) { son = Date.now(); bak(); } }
    function birak() { document.removeEventListener("visibilitychange", don); if (navigator.serviceWorker) navigator.serviceWorker.removeEventListener("message", haber); }
    document.addEventListener("visibilitychange", don); if (navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", haber);
    kur(); return function () { son = Date.now(); if (!suruyor) kur(); };
  }
  /* klavye sayfayı kısaltmaz, üstünü örter: tam ekran sayfa görünen alana sığdırılır (iki parmakla büyütülmüşken dokunulmaz) */
  function klavye(d, sonra) {
    var v = window.visualViewport; if (!v || d.hpKlv) { if (d.hpKlv) d.hpKlv = sonra; return; } d.hpKlv = sonra;
    function ayar() {
      if (!d.isConnected) { v.removeEventListener("resize", ayar); v.removeEventListener("scroll", ayar); return; }
      var ac = v.scale < 1.05 && innerHeight - v.height > 80;
      d.style.top = ac ? v.offsetTop + "px" : ""; d.style.bottom = ac ? "auto" : ""; d.style.height = ac ? v.height + "px" : ""; d.hpKlv();
    }
    v.addEventListener("resize", ayar); v.addEventListener("scroll", ayar);
  }
  /* yazışmada ekrana gelen mesajlar bir kez "okundu" diye bildirilir */
  function gorulenler(L) {
    if (navigator.serviceWorker && L.length) navigator.serviceWorker.ready.then(function (r) { return r.getNotifications(); }).then(function (N) { N.forEach(function (n) { if (L.some(function (x) { return n.tag === "hp-mesaj:" + x.id; })) n.close(); }); }).catch(function () {});   /* bildirimi mesajdan sonra düşmüş olabilir: hep bakılır */
    var E = LSj("hp_msj_okundu"); E = Array.isArray(E) ? E : []; var Y = L.filter(function (x) { return E.indexOf(x.id) < 0; }); if (!Y.length) return;
    LSs("hp_msj_okundu", JSON.stringify(E.concat(Y.map(function (x) { return x.id; })).slice(-60)));
    Y.forEach(function (x) { okundu(x.id); if (window.HPMesajKart) HPMesajKart.gor(x.id); });
  }
  function yazGovde(ic, dis) {
    var ad = BEN().ad, G = [], L;
    if (!ad) { ic.innerHTML = '<p class="not yzF">Yöneticiye mesaj yazmak için önce uygulamaya isminizle girin.</p>'; return; }
    var k = kim(), a = BEN().a, S = sohbet(ic, dis, "Mesajınız", 1000, { L: hazir("hazir_okuyucu"), f: yolla }), ta = S.ta, n = S.n, g = S.g;
    G = sonGelen(k);   /* son yazışma telefonda durur: pencere hemen dolu açılır, arkadan yenilenir */
    function ciz() {
      L = G.concat(gidenler().filter(function (x) { return x.k === k; }).map(function (x) { return { g: 1, t: x.t, m: x.m, x: x }; }), sira.bekleyen(function (q) { return q.tur === "o" && q.k === k; }).map(function (q) { return { g: 1, t: q.t, m: q.m, q: q, hata: q.h }; })).sort(function (x, y) { return Date.parse(x.t) - Date.parse(y.t); });
      S.ciz('<p class="yzB">Yazdıklarınız isminizle yöneticiye gider. Cevap gelince burada ve bildirim olarak görürsünüz. Kendi yazdığınızı silmek için üzerine basılı tutun.</p>' + balonlar(L, 1));
    }
    ciz();
    /* gelenler; burada görünen mesaj okunmuş sayılır, kartta ve bildirimde yeniden çıkmaz */
    function al() {
      return post({ op: "duyuruListe", ad: ad, a: a, cok: 1 }).then(function (j) {
        if (!j || !Array.isArray(j.liste) || !ta.isConnected) return;
        var Y = j.liste.map(function (x) { return { g: 0, id: x.id, t: x.t, m: x.m }; }), yeni = Y.some(function (x) { return !G.some(function (y) { return y.id === x.id; }); });
        if (JSON.stringify(Y) !== JSON.stringify(G)) { var ilk = !G.length; G = Y; LSs(GL, JSON.stringify({ k: k, L: Y })); if (ilk) ciz(); else S.tazeCiz(ciz, yeni); }
        if (!document.hidden) gorulenler(Y);
      });
    }
    var basla = tazele(ta, al); al().catch(function () {});
    basili(S.l, function (i) {
      if (L[i].q) return sirdanSil(L[i].q, n, dis);
      var x = L[i].x; if (!x || !window.HPEminSil) return;
      HPEminSil({ b: "Mesaj silinsin mi?", p: x.s ? "Emin misiniz? Yöneticiden de silinir. Yönetici daha önce okumuş olabilir." : "Emin misiniz? Bu mesaj yalnız bu telefondan silinir." }, function () {
        var kalk = function () { LSs(GD, JSON.stringify(gidenler().filter(function (y) { return !(y.t === x.t && y.m === x.m); }))); n.textContent = "Mesaj silindi."; ciz(); };
        if (!x.s) return kalk();
        n.textContent = "Siliniyor…";
        post({ op: "duyuruYazSil", id: x.id, s: x.s }).then(function (j) { if (j && j.ok) kalk(); else throw 0; }).catch(function () { n.textContent = "⚠ Silinemedi. İnternetinizi kontrol edip tekrar deneyin."; });
      }, dis);
    });
    ta.oninput = function () { if (ta.value) n.textContent = ""; g.disabled = ta.value.trim().length < 2; };
    function yolla(m) { n.textContent = ""; sira.ekle({ tur: "o", k: k, ad: ad, a: a, m: m }); ciz(); basla(); }
    S.l.onclick = tekrarla(function (i) { return L[i]; });
    sira.izle(ta, function (d) { if (d.x.tur !== "o" || d.x.k !== k) return; siraYazi(d, n); S.tazeCiz(ciz); });
    g.onclick = function () { var m = ta.value.trim(); if (m.length < 2) return; ta.value = ""; ta.dispatchEvent(new Event("input")); yolla(m); };
  }

  function adresten() {
    var h = /^#mesaj=(.+)$/.exec(location.hash), id = h && h[1];
    /* açılışta sayfa kişinin yerlerine yönlenirken adresin sonu silinir: kimlik index.html'in başında sessionStorage'a alınır, mesaj kapatılınca silinir */
    try { if (h) history.replaceState(history.state, "", location.pathname + location.search); id = id || sessionStorage.getItem("hp_mesaj_ac"); } catch (e) {}
    if (id) ac(id);
  }
  if (!YAN) { adresten(); addEventListener("hashchange", adresten); }
  if (!YAN && navigator.serviceWorker) navigator.serviceWorker.addEventListener("message", function (e) { 
    if (e.data && e.data.hpMesaj) ac(e.data.hpMesaj);
    var g = e.data && e.data.hpMesajGeldi, y = document.activeElement;   /* uygulama açıkken gelen mesaj; yazı yazılıyorsa araya girilmez, bildirimi durur */
    if (g && !document.hidden && !(y && /^(INPUT|TEXTAREA)$/.test(y.tagName)) && !document.getElementById("mKart") && !document.querySelector(".yzT .yzK,#hpMs")) ac(g, true);   /* yazışma açıksa mesaj orada belirir (tazele) */
  });
  window.HPMesaj = { goster: goster, ac: ac, okundu: okundu, balonlar: balonlar, yazGovde: yazGovde, sohbet: sohbet, sira: sira, siraYazi: siraYazi, sirdanSil: sirdanSil, tekrarla: tekrarla, hazir: hazir, sayi: sayi, basili: basili, tazele: tazele, kaydol: kaydol };
})();
