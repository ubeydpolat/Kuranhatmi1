/* Sesli okuma kayıtlarını telefona indirme (internetsiz dinlemek için). ses.js yükler: indirilen bir şey varsa her sayfada, yoksa pencere açılınca.
   Yer: Cache "hp-ses" (sw.js'in önbelleğinden ayrı; yalnız kullanıcı silince silinir)
     <depo>/<kod>/<s>.mp3               kayıt (sürüm eki olmadan). Latince ve Osmanlıca kitap aynı kaydı kullanır, kod "os"suzdur
     risale-oku/ses/<kod>/<s>.json      kelime zamanları; x-v başlığı: indiği sürüm (dinle.js SUR)
     __ses/istek.json                   {v, b, K: {kod: {ist: 1 (bütün kitap) | [sayfalar], dur: 1 durduruldu, h: 1 mobil internetle de iner}}}
     __ses/dizin.json                   {kod: {s: [bayt, etag, sürüm]}} inmiş kayıtlar
   localStorage hp_ses_ind = "1": istek var (ses.js bununla önbelleğe bakar).
   Kayıtlar yenilenince (sürüm artınca) yalnız değişenler yeniden iner: etag karşılaştırılır.
   İndirme sayfa açıkken sürer; sayfa değişince ya da uygulama yeniden açılınca kaldığı yerden devam eder. Aynı anda tek sayfa indirir (navigator.locks). */
(function () {
  "use strict";
  if (window.HPSesInd) return;
  var KOK = new URL("../", document.currentScript.src).href, SES = KOK + "risale-oku/ses/", IST = KOK + "__ses/istek.json", DIZ = KOK + "__ses/dizin.json";
  var SAYFA_BAYT = 1410000;   /* bir sayfanın ortalaması (64 kbit); inmeden önce tahmini boy için */
  var AD = { sozler: "Sözler", mektubat: "Mektubat", lemalar: "Lem'alar", sualar: "Şualar", mesnevi: "Mesnevî-i Nuriye", icaz: "İşârâtü'l-İ'câz", asa: "Asâ-yı Mûsâ", tarihce: "Tarihçe-i Hayat", barla: "Barla Lâhikası", kastamonu: "Kastamonu Lâhikası", emirdag: "Emirdağ Lâhikası", sikke: "Sikke-i Tasdik-i Gaybî", imankufur: "İman ve Küfür Müvazenesi", muhakemat: "Muhâkemat" };
  var I = null, D = null, LISTE = null, calisan = false, hata = "", ciz = null, kilit = null, yazZ = 0;
  var depo = function () { return caches.open("hp-ses"); };
  var okuJ = function (u) { return depo().then(function (c) { return c.match(u); }).then(function (r) { return r ? r.json() : null; }).catch(function () { return null; }); };
  var yazJ = function (u, j) { return depo().then(function (c) { return c.put(u, new Response(JSON.stringify(j), { headers: { "Content-Type": "application/json" } })); }); };
  var mobil = function () { return !!(navigator.connection && navigator.connection.type === "cellular"); };
  var haber = function () { if (ciz) ciz(); };
  function istekOku() { return okuJ(IST).then(function (j) { I = j && j.K ? j : { K: {} }; return I; }); }
  function istekYaz() { try { if (Object.keys(I.K).length) localStorage.setItem("hp_ses_ind", "1"); else localStorage.removeItem("hp_ses_ind"); } catch (e) {} return yazJ(IST, I); }
  /* istek kaydını okuyup değiştirir: öbür açık sayfanın yazdığı kaybolmasın */
  function istek(f) { return istekOku().then(function () { f(I.K); return istekYaz(); }).then(haber); }
  function listeAl() { return fetch(SES + "liste.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return LISTE = j; }); }
  function istenen(kod) { var x = I.K[kod], L = LISTE && LISTE[kod] || []; return !x ? [] : x.ist === 1 ? L : x.ist.filter(function (s) { return L.indexOf(s) >= 0; }); }
  function inen(kod, L) { var d = D && D[kod] || {}; return (L || Object.keys(d)).filter(function (s) { return d[s]; }).length; }
  function eksik(kod) { var d = D[kod] || {}; return istenen(kod).filter(function (s) { return !d[s] || I.v && d[s][2] !== I.v; }); }
  function dizinYaz() { clearTimeout(yazZ); yazZ = 0; return yazJ(DIZ, D).catch(function () {}); }

  function getir(u, o) {
    var k = new AbortController(), z = setTimeout(function () { k.abort(); }, 120000), bit = function () { clearTimeout(z); };
    /* no-store: tarayıcı aynı kaydı bir de kendi önbelleğine yazmasın */
    return fetch(u, Object.assign({ signal: k.signal }, o)).then(function (r) { if (!r.ok) throw r.status; return (o && o.method === "HEAD" ? Promise.resolve(null) : r.blob()).then(function (b) { bit(); return { b: b, e: r.headers.get("etag") || "" }; }); }).catch(function (e) { bit(); throw e; });
  }
  function zamanlar(kod, s, v) {
    return Promise.all([kod, "os" + kod].filter(function (k) { return (LISTE[k] || []).indexOf(s) >= 0; }).map(function (k) {
      var u = SES + k + "/" + s + ".json";
      return getir(u + v).then(function (x) { return depo().then(function (c) { return c.put(u, new Response(x.b, { headers: { "Content-Type": "application/json", "x-v": v } })); }); });
    }));
  }
  function biri(kod, s) {
    var v = I.v, u = I.b + kod + "/" + s + ".mp3", d = (D[kod] || {})[s];
    var ayni = d ? getir(u + v, { method: "HEAD", cache: "no-store" }).then(function (x) { return !!x.e && x.e === d[1]; }) : Promise.resolve(false);
    return ayni.then(function (a) {
      if (a) return d;
      return getir(u + v, { cache: "no-store" }).then(function (x) {
        return depo().then(function (c) { return c.put(u, new Response(x.b, { headers: { "Content-Type": "audio/mpeg" } })); }).then(function () { return [x.b.size, x.e]; });
      });
    }).then(function (y) { return zamanlar(kod, s, v).then(function () { return y; }); }).then(function (y) {
      return istekOku().then(function () {
        if (!I.K[kod]) return sil(kod);   /* inerken silindi */
        (D[kod] = D[kod] || {})[s] = [y[0], y[1], v];
        if (!yazZ) yazZ = setTimeout(dizinYaz, 1500); haber();
      });
    });
  }
  function uyanik(ac) {
    try {
      if (!ac) { if (kilit) kilit.release(); kilit = null; }
      else if (!kilit && navigator.wakeLock && !document.hidden) navigator.wakeLock.request("screen").then(function (k) { if (!calisan) { k.release(); return; } kilit = k; k.addEventListener("release", function () { kilit = null; }); }, function () {});
    } catch (e) {}
  }
  /* sıradaki eksikler: durdurulmamış kitaplar; mobil internette yalnız izin verilenler */
  function sira() {
    var L = []; Object.keys(I.K).forEach(function (k) { var x = I.K[k]; if (x.dur || mobil() && !x.h) return; eksik(k).forEach(function (s) { L.push([k, s]); }); }); return L;
  }
  function tur() {
    var L = sira(), n = 0, durdu = false; if (!L.length || !I.v) return Promise.resolve();
    var sureksiz = 0, kol = function () {
      if (durdu || n >= L.length) return Promise.resolve();
      var x = L[n++], k = I.K[x[0]]; if (!k || k.dur || mobil() && !k.h) return kol();
      return biri(x[0], x[1]).then(function () { sureksiz = 0; hata = ""; }, function (e) {
        if (e && e.name === "QuotaExceededError") { hata = "yer"; durdu = true; } else if (++sureksiz >= 3 || !navigator.onLine) { hata = "ag"; durdu = true; }
      }).then(kol);
    };
    return Promise.all([kol(), kol(), kol()]).then(dizinYaz);
  }
  function calis() {
    if (calisan || !navigator.onLine || !window.caches) return;
    calisan = true;
    var is = function (k) {
      if (k === null) return;   /* başka bir sayfa indiriyor */
      return Promise.all([istekOku(), okuJ(DIZ), listeAl()]).then(function (x) {
        D = x[1] || {}; if (!sira().length) return;
        uyanik(true); haber(); return tur();
      });
    };
    (navigator.locks ? navigator.locks.request("hp-ses", { ifAvailable: true }, is) : Promise.resolve(is(1))).catch(function () { hata = hata || "ag"; }).then(function () {
      calisan = false; uyanik(false); haber();
      if (D && I && LISTE && sira().length && hata !== "yer") setTimeout(calis, hata ? 20000 : 500);
    });
  }
  function sil(kod) {
    return istek(function (K) { delete K[kod]; }).then(depo).then(function (c) {
      return c.keys().then(function (L) { return Promise.all(L.filter(function (r) { return new RegExp("/(os)?" + kod + "/\\d+\\.(mp3|json)$").test(r.url); }).map(function (r) { return c.delete(r); })); });
    }).then(function () { return okuJ(DIZ); }).then(function (d) { D = D || d || {}; delete D[kod]; return dizinYaz(); }).then(haber);
  }

  /* ---------- pencere ---------- */
  var boy = function (b) { return b >= 1e9 ? (b / 1e9).toFixed(1).replace(".", ",") + " GB" : Math.max(1, Math.round(b / 1e6)) + " MB"; };
  function bayt(kod, L) { var d = D[kod] || {}; return L.reduce(function (t, s) { return t + (d[s] ? d[s][0] : SAYFA_BAYT); }, 0); }
  var STIL = ".siP .kutu{padding-top:14px}.siP .si{padding:12px 2px;border-top:1px solid var(--line)}.siP .si .us{display:flex;align-items:center;gap:10px}.siP .si b{flex:1;min-width:0;font-size:1.02rem}.siP small{display:block;margin-top:2px;font-weight:500;font-size:.84rem;color:var(--soft)}" +
    ".siP button{flex:none;min-height:44px;padding:6px 14px;border:1.5px solid var(--line);border-radius:12px;background:var(--sayfa);color:var(--ink);font:700 .95rem/1.2 system-ui,sans-serif;cursor:pointer}.siP button.an{background:var(--dB);color:var(--dY);border-color:#d9ad3f}.siP .cu{height:6px;margin-top:9px;border-radius:3px;background:var(--line);overflow:hidden}.siP .cu i{display:block;height:100%;border-radius:3px;background:#c9a24a}" +
    ".siP .so{margin-top:9px;font-size:.9rem;line-height:1.4}.siP .so div{display:flex;gap:8px;margin-top:8px}.siP .so button{flex:1}.siP p{margin:0 2px 12px;color:var(--soft);font-size:.88rem;line-height:1.45}.siP p.uy{color:var(--ink);font-weight:600}.siP p:empty{display:none}";
  /* bolum: {kod, ad, L: [kayıtlar]} ekrandaki bölüm (yoksa yalnız kitaplar) */
  function pencere(bolum) {
    if (!window.caches) return false;
    if (!document.getElementById("siSt")) { var st = document.createElement("style"); st.id = "siSt"; st.textContent = STIL; document.head.appendChild(st); }
    var p = document.createElement("div"), soru = null, hazir = false; p.className = "perde siP";
    p.innerHTML = '<div class="kutu" role="dialog" aria-label="Telefona indir"><h3>Telefona indir</h3><p>İndirdiğiniz ses, internet olmadan da çalar.</p><p class="uy" role="status"></p><div class="li"><p>Yükleniyor…</p></div></div>';
    p.addEventListener("pointerdown", function () { hazir = true; });
    var satir = function (id, kod, ad, L, bol) {
      var x = I.K[kod], tam = L.length, var_ = inen(kod, L), ist = x && (x.ist === 1 || bol && L.every(function (s) { return x.ist.indexOf(s) >= 0; })), dugme = "", alt, cu = "";
      if (var_ >= tam) { alt = "✓ Telefonda · " + boy(bayt(kod, L)); }
      else if (ist) { alt = var_ + " / " + tam + " sayfa indi" + (x.dur ? " · durduruldu" : mobil() && !x.h ? " · Wi-Fi bekleniyor" : ""); cu = '<div class="cu"><i style="width:' + (100 * var_ / tam).toFixed(1) + '%"></i></div>'; dugme = x.dur ? '<button type="button" class="an" data-i="' + id + '" data-n="devam">Devam et</button>' : '<button type="button" data-i="' + id + '" data-n="dur">Durdur</button>'; }
      else { alt = tam + " sayfa · yaklaşık " + boy(bayt(kod, L)) + (var_ ? " · " + var_ + " sayfası telefonda" : ""); dugme = '<button type="button" class="an" data-i="' + id + '" data-n="indir">İndir</button>'; }
      if (!bol && (x || inen(kod))) dugme += '<button type="button" data-i="' + id + '" data-n="silsor">Sil</button>';
      var h = '<div class="si"><div class="us"><b>' + ad + "<small>" + alt + "</small></b>" + dugme + "</div>" + cu;
      if (soru && soru.i === id) h += '<div class="so">' + soru.y + '<div><button type="button" data-i="' + id + '" data-n="vaz">Vazgeç</button><button type="button" class="an" data-i="' + id + '" data-n="' + soru.n + '">' + soru.d + "</button></div></div>";
      return h + "</div>";
    };
    var S = {}, son = "";
    var cizim = function () {
      if (!p.isConnected) { if (ciz === cizim) ciz = null; return; }
      if (!I || !D || !LISTE) return;
      var h = ""; S = {};
      if (bolum && bolum.L.length) { S.b = [bolum.kod, bolum.L, 1]; h += satir("b", bolum.kod, "Bu bölüm: " + bolum.ad, bolum.L, 1); }
      Object.keys(AD).forEach(function (k) { var L = LISTE[k] || []; if (!L.length) return; S[k] = [k, L, 0]; h += satir(k, k, AD[k], L, 0); });
      if (h !== son) { son = h; p.querySelector(".li").innerHTML = h; }
      var suren = Object.keys(I.K).some(function (k) { return !I.K[k].dur && eksik(k).length; });
      p.querySelector(".uy").textContent = !suren ? "" : hata === "yer" ? "Telefonda yer kalmadı, indirme durdu." : !navigator.onLine || hata === "ag" ? "İnternet bekleniyor. Bağlanınca kaldığı yerden devam eder." : "İndiriliyor. Uygulama açık kalsın; kapanırsa sonra kaldığı yerden devam eder.";
    };
    p.onclick = function (e) {
      if (e.target === p) { if (hazir) p.remove(); return; }
      var b = e.target.closest("[data-n]"); if (!b) return;
      var i = b.dataset.i, n = b.dataset.n, x = S[i], kod = x[0]; soru = null;
      var indir = function (h) {
        hata = ""; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
        istek(function (K) {
          var y = K[kod] || (K[kod] = { ist: [] }); delete y.dur; if (h) y.h = 1; else delete y.h;
          if (!x[2]) y.ist = 1; else if (y.ist !== 1) y.ist = y.ist.concat(x[1].filter(function (s) { return y.ist.indexOf(s) < 0; }));
        }).then(calis);
      };
      if (n === "indir") {
        var gerek = x[1].reduce(function (t, s) { return t + ((D[kod] || {})[s] ? 0 : SAYFA_BAYT); }, 0);
        (navigator.storage && navigator.storage.estimate ? navigator.storage.estimate() : Promise.resolve({})).catch(function () { return {}; }).then(function (e) {
          if (e.quota && e.quota - e.usage < gerek) soru = { i: i, n: "vaz", d: "Tamam", y: "Telefonda bunun için yer yetmiyor. Yaklaşık " + boy(gerek) + " boş yer gerekiyor." };
          else if (mobil()) soru = { i: i, n: "mobil", d: "Yine de indir", y: "Şu an Wi-Fi'ye bağlı değilsiniz. Yaklaşık " + boy(gerek) + " mobil internetinizden harcanır." };
          else { indir(0); return; }
          cizim();
        });
      } else if (n === "mobil") indir(1);
      else if (n === "devam") indir(mobil());
      else if (n === "dur") istek(function (K) { if (K[kod]) K[kod].dur = 1; });
      else if (n === "silsor") { soru = { i: i, n: "sil", d: "Sil", y: AD[kod] + " kitabının indirilen sesleri telefondan silinsin mi? İnternetle yine dinleyebilirsiniz." }; cizim(); }
      else if (n === "sil") sil(kod); else cizim();
    };
    document.body.appendChild(p); ciz = cizim;
    Promise.all([istekOku(), D && calisan ? D : okuJ(DIZ), LISTE || listeAl()]).then(function (x) { D = x[1] || {}; if (surum && surum.v) { I.v = surum.v; I.b = surum.b; } cizim(); }, function () { p.querySelector(".li").innerHTML = "<p>Liste açılamadı. İnternet bağlantınızı denetleyin.</p>"; });
    /* başka sayfa indiriyorsa ilerleme oradan okunur */
    var z = setInterval(function () { if (!p.isConnected) { clearInterval(z); return; } if (!calisan) Promise.all([istekOku(), okuJ(DIZ)]).then(function (x) { if (!calisan) { D = x[1] || {}; cizim(); } }); }, 2500);
    return true;
  }

  var surum = null;
  window.HPSesInd = {
    pencere: pencere,
    /* dinle.js: kayıtların deposu ve bugünkü sürümü. Sürüm değiştiyse inenler denetlenir */
    surum: function (b, v) { surum = { b: b, v: v }; return istekOku().then(function () { if (I.v === v && I.b === b) return; I.v = v; I.b = b; return yazJ(IST, I); }).catch(function () {}).then(calis); }
  };
  addEventListener("online", function () { hata = ""; calis(); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) { if (yazZ) dizinYaz(); } else if (calisan) uyanik(true); else calis(); });
  if (navigator.connection && navigator.connection.addEventListener) navigator.connection.addEventListener("change", function () { calis(); });
  addEventListener("pagehide", function () { if (yazZ) dizinYaz(); });
  setTimeout(calis, 3000);
})();
