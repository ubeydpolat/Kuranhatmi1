/* Hatim Panoları – okuma uygulaması: 👨‍👩‍👧 Aile takibi (sunucu: Hatimyeral.gs aile_).
   Ebeveyn, yalnız kendi çocuğunun bugünkü ve son 7 gündeki okumasını görür. Yöneticinin "Gençler" listesinden ayrıdır.
   Çocuğun telefonu: ☰ Menü → Aile takibi → "Okumamı ailemle paylaş" 15 dakikalık bir kod verir. Ebeveyn kodu kendi uygulamasına yazıp onaylar.
     Bağlantı kurulana kadar hiçbir şey gönderilmez. Sonra yalnız şunlar gider: gün, okunan kitap ve bölüm, süre, "Okudum" denen ve okunmakta olan hatim yerleri (uzunluğu, okunan süre, kaçıncı saniyede işaretlendiği).
     Yerin okunup okunmadığı ebeveynin telefonunda tahmin edilir (hukum); ölçü Gençler ile aynıdır (yonetici.js gencOlc): ortalama mushaf sayfası 90 sn, 2/3'ü yeterli.
     İsim gitmez; çocuğun adını ebeveyn kendi telefonuna yazar. Kaynak: okuma sayfalarının yazdığı hp_gecmis ve "Okudum"da çağrılan HPAile.isaret.
   Ana ekranda paylaşımın açık olduğu hep yazar; çocuğun telefonundan da kapatılabilir.
   "Ben okuyayım": ebeveyn çocuğun bir hatim yerini kendi ana ekranına alır. "Çocukta da kalsın" (1) ya da "Çocuktan kalksın" (2) seçilir, "İade et" ile geri verilir.
     Panoya dokunulmaz; 2'de yer çocuğun ekranından kalkar ve orada "ailen okuyor" yazar, ebeveynin "Okudum"u çocuğun telefonu üzerinden çocuğun adına panoya geçer.
     1'de ebeveynin işareti yalnız kendi telefonunda durur (iki kez sayılmaz). Bağlantı silinince yer kendiliğinden çocuğa döner.
   Yazılarda haksızlık olmasın: çoğu kişi kitaptan okuyor, "okumadı" ya da "0 dk" yazılmaz.
   Bu dosya okuma sayfalarında da yüklenir (orada yalnız gönderir).
   hp_aile: çocuk { c, s, t (kuruluş), im (son gönderilenin özeti), z } · hp_aile_kod: bekleyen kod { c, s, kod, b (bitiş), ek } · hp_aile_ok: işaretler · hp_aile_yer: yerlerin ölçümü (takip.js) · hp_aile_al: ebeveynin üstlendiği yerler · hp_aile_isl: panoya geçirilmiş işaretler
   hp_aile_ben: ebeveyn [{ t, ad, hiz, L (yerler), Y (alınanlar) }] · hp_aile_eb: ebeveynin işaretleri · hp_aile_eb_bekle: gönderilecekler */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSj = function (k, v) { try { return JSON.parse(LSg(k)) || v; } catch (e) { return v; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} };
  var API0 = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var GUN = 7, ONIZ = !!window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search);
  var gunNo = function (t) { var d = t ? new Date(t) : new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  function post(b) {
    if (ONIZ) return Promise.reject(0);
    return fetch(LSg("hp_yeral_api") || API0, { method: "POST", body: JSON.stringify(b), redirect: "follow", keepalive: !!document.hidden })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }

  /* ---------- çocuğun telefonu: gönderme ---------- */
  function isaret(pano, id, yer, s, e, v, o) {   /* o: aynı yerin ölçüm anahtarı */
    var A = LSj("hp_aile", null); if (!A) return;
    var g = gunNo(), k = pano + "|" + id, L = LSj("hp_aile_ok", []).filter(function (x) { return x.g > g - GUN && x.k !== k; });
    if (v) L.push({ k: k, g: g, p: pano, y: String(yer || "").slice(0, 60), s: s, e: e, o: o || "" });
    if (!v && o) { var Y = LSj("hp_aile_yer", {}); if (Y[o]) { delete Y[o].is; LSs("hp_aile_yer", Y); } }
    LSs("hp_aile_ok", L); setTimeout(gonder, 900);   /* aynı dokunuşun ölçümü de yazılsın */
  }
  /* takip.js: okunan yerin ölçümü. Aynı açılış aynı id ile büyüyerek gelir; önceki açılışlar b'de toplanır. pg: [[kalınan sn, beklenen sn]] */
  function olcum(m) {
    if (!LSg("hp_aile") || m.pano === "baska") return;
    var Y = LSj("hp_aile_yer", {}), k = m.pano + "|" + m.y, bg = gunNo(), x = Y[k] || (Y[k] = { p: m.pano, y: m.yer, b: [], be: 0 });
    if (x.i !== m.id) { x.b = birlestir(x.b, x.c || []); x.be += x.ce || 0; x.i = m.id; }
    x.c = m.pg; x.ce = m.e; x.s = m.gs; x.e = m.ge; x.g = bg;
    if (m.ok && x.is == null) x.is = x.be + x.ce;
    Object.keys(Y).forEach(function (z) { if (Y[z].g <= bg - GUN && Y[z].e < bg) delete Y[z]; });
    LSs("hp_aile_yer", Y); if (m.ok || document.hidden) gonder();
  }
  function birlestir(a, b) {
    var R = []; for (var i = 0; i < Math.max(a.length, b.length); i++) { var x = a[i] || [0, 0], y = b[i] || [0, 0]; R.push([x[0] + y[0], Math.max(x[1], y[1])]); }
    return R;
  }
  /* → [beklenen, okunan, geçen, sayfa, bakılan sayfa, işaret sn]; bir sayfada beklenenin 3 katından fazlası okumaya sayılmaz */
  function ozet(x) {
    if (!x) return [0, 0, 0, 0, 0, -1];
    var P = birlestir(x.b, x.c || []), g = 0, s = 0, n = 0; P.forEach(function (y) { g += y[1]; s += Math.min(y[0], y[1] * 3); if (y[0] >= 2) n++; });
    return [Math.round(g), Math.round(s), x.be + (x.ce || 0), P.length, n, x.is == null ? -1 : x.is];
  }
  function topla(A) {
    var bg = gunNo(), G = {}, al = function (g) { return G[g] || (G[g] = { o: [], i: [] }); };
    LSj("hp_gecmis", []).forEach(function (x) {
      if (!x || !(x.t >= A.t)) return; var g = gunNo(x.t); if (g <= bg - GUN || g > bg) return;   /* paylaşım açılmadan önceki okumalar gönderilmez */
      var L = al(g).o, y = L.filter(function (z) { return z[0] === x.k && z[1] === (x.y || ""); })[0];
      if (y) y[2] += +x.s || 0; else L.push([String(x.k || ""), String(x.y || ""), +x.s || 0]);
    });
    var Y = LSj("hp_aile_yer", {}), gordu = {};
    LSj("hp_aile_ok", []).forEach(function (x) { gordu[x.o] = 1; if (x.g > bg - GUN && x.g <= bg) al(x.g).i.push([x.p, x.y, x.s, x.e, 1].concat(ozet(Y[x.o]))); });
    /* okunmaya başlanmış, işaretlenmemiş yerler: son okunduğu güne */
    Object.keys(Y).forEach(function (k) { var x = Y[k], o = ozet(x); if (!gordu[k] && x.is == null && o[2] >= 60 && x.g > bg - GUN && x.g <= bg) al(x.g).i.push([x.p, x.y, x.s, x.e, 0].concat(o)); });
    return G;
  }
  /* çocuğun hatim yerleri: ana ekranın son linkinden, isimsiz; başkasına verilen yerler (d=1) hariç. Adı aynı olanlara " #2" eklenir (index.html ile aynı) */
  var SORGU = ["c", "cuz", "t", "k", "h", "hf", "ayl", "ta", "tk", "hr", "p", "g"];
  function yerler() {
    var S = {}, R = [];
    try { new URLSearchParams(LSg("hp_oku_link") || "").getAll("l").forEach(function (x) {
      var i = x.indexOf("|"), u = new URLSearchParams(x.slice(i + 1)), y = []; if (i < 0 || u.get("d") === "1") return;
      if (u.get("ay") === "1") u.set("ayl", "1");
      SORGU.forEach(function (k) { var v = u.get(k); if (v && /^[\w.*,\-]+$/.test(v)) y.push(k + "=" + v); });
      var a = x.slice(0, i).slice(0, 80), n = S[a] = (S[a] || 0) + 1; if (y.length) R.push([a + (n > 1 ? " #" + n : ""), y.join("&")]);
    }); } catch (e) {}
    return R.slice(0, 10);
  }
  /* ebeveynin üstlendiği yerler ve oralardaki "Okudum"ları */
  function alinan(j) {
    var al = JSON.stringify(j.al || []), ad = LSg("hp_oku_ad") || "", I = LSj("hp_aile_isl", []);
    (j.M || []).forEach(function (m) {
      var k = m[1] + "|" + m[2] + "|" + m[6]; if (!ad || I.indexOf(k) >= 0) return;
      post({ op: "okundu", pano: m[1], ad: ad, id: m[2], yer: m[3], s: m[4], e: m[5], v: m[6] }).then(function (y) {
        if (!y || !y.ok) return; var N = LSj("hp_aile_isl", []).filter(function (z) { return z.indexOf(m[1] + "|" + m[2] + "|") !== 0; }); N.push(k); LSs("hp_aile_isl", N.slice(-80)); }).catch(function () {});
    });
    if (al === (LSg("hp_aile_al") || "[]")) return;
    LSs("hp_aile_al", al); yenile();
  }
  /* yerler değişti: ana ekran açıksa ve üstünde pencere yoksa yeniden çizilir */
  function yenile() { if (ana && !document.hidden && !document.querySelector(".hpAyar,.hpSoru,#gKart") && ana.getAttribute("data-ekran") !== "giris") location.reload(); }
  var yolda = "", tekrar = false;
  function gonder(zorla) {
    var A = LSj("hp_aile", null); if (!A || ONIZ) return;
    var G = topla(A), L = yerler(), im = JSON.stringify([G, L]);
    if (yolda && !document.hidden) { tekrar = true; return; }   /* öncekinin cevabı beklenir */
    if (im === yolda || (zorla !== true && im === A.im && Date.now() - (A.z || 0) < 20 * 3600e3)) return;   /* değişmediyse günde bir: bağlantı duruyor mu */
    yolda = im;
    post({ op: "aileGonder", c: A.c, s: A.s, z: Date.now(), G: G, L: L }).then(function (j) {
      var B = LSj("hp_aile", null); if (!B || B.c !== A.c) return;
      if (j && j.yok) kapandi(); else if (j && j.ok) { B.im = im; B.z = Date.now(); LSs("hp_aile", B); if (!j.eski) alinan(j); }
    }).catch(function () {}).then(function () { yolda = ""; if (tekrar) { tekrar = false; gonder(); } });
  }
  function kapandi() { LSs("hp_aile", null); LSs("hp_aile_ok", null); LSs("hp_aile_yer", null); LSs("hp_aile_isl", null); var al = LSj("hp_aile_al", []).length; LSs("hp_aile_al", null); ciz(); if (al) yenile(); }
  /* bekleyen kodu ebeveyn girdi mi → 1: bağlandı, 0: bekliyor, -1: süresi doldu */
  function kodBak() {
    var K = LSj("hp_aile_kod", null); if (!K) return Promise.resolve(-1);
    return post({ op: "aileDurum", c: K.c, s: K.s }).then(function (j) {
      if (!j || j.error) return 0;
      if (j.ok && j.n > (K.ek || 0)) {
        LSs("hp_aile_kod", null); if (!K.ek) LSs("hp_aile", { c: K.c, s: K.s, t: j.t }); ciz(); gonder(); return 1;
      }
      if (Date.now() > K.b) { LSs("hp_aile_kod", null); return -1; }
      return 0;
    });
  }
  /* ebeveyn, aldığı yerde "Okudum" dedi (kuran-oku). k: anahtarın başı, y: hatim adı, p: [pano, id, yer, ilk gün, son gün] */
  function ebIsaret(k, y, p, v) {
    var E = LSj("hp_aile_ben", []).filter(function (e) { return e.t.slice(0, 16) === k; })[0]; if (!E) return;
    var O = LSj("hp_aile_eb", {}), a = k + "|" + y, g = gunNo(); O[a] = (O[a] || []).filter(function (z) { return z[0] !== p[1] && z[2] > g - 40; }); if (v) O[a].push([p[1], p[3], p[4]]); LSs("hp_aile_eb", O);
    if ((E.Y || {})[y] !== 2) return;
    LSs("hp_aile_eb_bekle", LSj("hp_aile_eb_bekle", []).filter(function (b) { return !(b.t === E.t && b.p[0] === p[0] && b.p[1] === p[1]); }).concat([{ op: "aileIsaret", t: E.t, y: y, p: p, v: v ? 1 : 0 }]).slice(-40)); ebGonder();
  }
  function ebGonder() {
    LSj("hp_aile_eb_bekle", []).forEach(function (b) { post(b).then(function (j) { if (!j || !(j.ok || j.yok)) return; var m = JSON.stringify(b); LSs("hp_aile_eb_bekle", LSj("hp_aile_eb_bekle", []).filter(function (z) { return JSON.stringify(z) !== m; })); }).catch(function () {}); });
  }
  window.HPAile = { gunOzet: function (g) { return gunOzet(g); }, ebIsaret: ebIsaret, acik: function () { return !!LSg("hp_aile") && !ONIZ; }, olcum: olcum, isaret: isaret, menu: menu, panel: panel };
  document.addEventListener("visibilitychange", function () { if (document.hidden) setTimeout(gonder, 0); });
  addEventListener("pagehide", gonder);
  setTimeout(function () { if (LSg("hp_aile_kod") && !ONIZ) kodBak().catch(function () {}); gonder(!!ana && Date.now() - (LSj("hp_aile", {}).z || 0) > 60000); ebGonder(); if (ana) tazele(); }, 3000);

  /* ---------- ana ekran ---------- */
  var ana = document.getElementById("liste");
  function ciz() {
    if (!ana) return;
    ebCiz(); alCiz();
    var e = document.getElementById("aileSat"), gor = !!LSg("hp_aile") && ana.getAttribute("data-ekran") !== "giris";
    if (!gor) { if (e) e.remove(); return; }
    if (e && e === ana.lastElementChild) return;
    if (!e) { e = document.createElement("button"); e.id = "aileSat"; e.type = "button"; e.innerHTML = SIM + "<span>Okumanız ailenizle paylaşılıyor</span><i>›</i>"; e.onclick = panel; }
    ana.appendChild(e);
  }
  if (!ana) return;

  var SIM = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.5" cy="7" r="3.5"/><path d="M2 20.5c0-4.3 2.6-7 6.5-7 1.7 0 3.2.5 4.3 1.5"/><circle cx="17.5" cy="13" r="2.5"/><path d="M13 21c0-2.7 1.8-4.3 4.5-4.3S22 18.3 22 21"/></svg>';
  var GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var PANO = { kuran: "Kur'an hatmi", kuran30: "Aylık Kur'an hatmi", kuranhf: "Haftalık Kur'an hatmi", cevsen: "Cevşen hatmi", ucaylar: "Üç Aylar hatmi", hizbk: "Hizbü'l-Kur'an hatmi" };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var sure = function (dk) { var h = Math.floor(dk / 60); return h ? h + " sa" + (dk % 60 ? " " + dk % 60 + " dk" : "") : dk + " dk"; };
  var BAGLANMADI = "Şu an bağlanılamadı. Biraz sonra tekrar deneyin.";
  var st = document.createElement("style");
  st.textContent = "#aileSat{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:10px 0 0;padding:8px 12px;border:1px dashed #d9ad3f;border-radius:12px;background:transparent;color:inherit;font:inherit;font-size:.9rem;text-align:left;cursor:pointer}#aileSat span{flex:1}#aileSat svg{flex:none}#aileSat i{font-style:normal;opacity:.7}" +
    ".hpAyarK .aiD{width:100%;box-sizing:border-box;margin:8px 0 0}.hpAyarK .aiD small{display:block;font-weight:500;font-size:.85rem}" +
    ".aiKod{margin:14px 0 6px;padding:14px 8px;border:2px solid #d9ad3f;border-radius:14px;text-align:center;font:800 2rem/1.1 ui-monospace,monospace;letter-spacing:.08em;white-space:nowrap}.aiO{text-align:center;margin:6px 0}" +
    ".hpAyarK .aiF{display:block;margin:10px 0;font-weight:700}.hpAyarK .aiF input{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:4px;padding:8px 12px;border-radius:11px;border:1.5px solid var(--cizgi,#e7cfa9);background:var(--bg,#FCE8CF);color:inherit;font:inherit}.hpAyarK .aiF input.kd{font:700 1.3rem ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}" +
    ".aiR{display:flex;gap:10px;align-items:flex-start;margin:12px 0;font-size:.93rem}.aiH{margin:8px 0;color:#a3341f;font-weight:700}[data-theme=dark] .aiH{color:#ffb4ab}" +
    ".aiC{margin:10px 0 14px;padding:12px;border:1.5px solid #d9ad3f;border-radius:14px}.aiC .us{display:flex;align-items:center;gap:8px;margin-bottom:8px}.aiC .us b{flex:1;font-size:1.1rem;overflow-wrap:anywhere}.hpAyarK .aiC .us button{padding:6px 10px;font-size:.82rem;background:transparent;color:inherit;border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".aiC details{border-top:1px solid var(--cizgi,#e7cfa9)}.aiC summary{display:grid;grid-template-columns:6.2em 1fr auto;gap:8px;align-items:center;min-height:42px;cursor:pointer;list-style:none}.aiC summary::-webkit-details-marker{display:none}.aiC summary em{font-style:normal;font-weight:700;white-space:nowrap}" +
    ".aiC .cb{display:block;height:7px;border-radius:4px;background:var(--cizgi,#e7cfa9);overflow:hidden}.aiC .cb i{display:block;height:100%;border-radius:4px;background:#d9ad3f}.aiC .cb.y{visibility:hidden}" +
    ".aiC ul{list-style:none;margin:0 0 10px;padding:0}.aiC li{display:flex;gap:10px;padding:4px 0;font-size:.93rem}.aiC li span{flex:1;min-width:0;overflow-wrap:anywhere}.aiC li small{display:block;opacity:.75}.aiC li em{font-style:normal;font-weight:700;white-space:nowrap}.aiC li.yr>b{flex:none}.aiC li strong{display:block;margin-top:2px;font-size:.92rem}.aiT{margin:8px 0 0;text-align:center}" +
    ".aiAl{display:flex;align-items:center;gap:12px;margin:0 0 8px;padding:10px 14px;border:1.5px dashed #d9ad3f;border-radius:16px;font-size:.92rem}.aiAl svg{flex:none}.aiYr{border-top:1px solid var(--cizgi,#e7cfa9);margin-top:10px}.aiYr>div{display:flex;align-items:center;gap:10px;padding:7px 0}.aiYr span{flex:1;min-width:0;font-weight:700}.aiYr small{display:block;font-weight:500;opacity:.8}.hpAyarK .aiYr button{flex:none;padding:8px 12px;font-size:.88rem}.hpAyarK .aiR input[type=radio]{width:22px;height:22px;flex:none;margin:0;accent-color:#b8892d}" +
    ".aiHz{margin:10px 0 6px;font-size:.88rem;font-weight:700;text-align:center}.aiH3{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.hpAyarK .aiH3 button{padding:6px 4px;font-size:.88rem;background:transparent;color:inherit;border:1.5px solid var(--cizgi,#e7cfa9)}.aiH3 small{display:block;font-weight:500;opacity:.8}.hpAyarK .aiH3 button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f}";
  document.head.appendChild(st);

  /* ebeveynin ana ekranı: çocuktan aldığı yerler */
  var hatimAd = function (a, s) { var T = window.HPMetin && HPMetin.T; return !T || !/(^|&)c=/.test(s) ? a.replace(/ #\d+$/, "").split(" – ")[0] : T(/ayl=1/.test(s) ? "hatim_kuran30" : /(^|&)hf=1/.test(s) ? "hatim_kuranhf" : "hatim_kuran"); };
  var bugunku = function (s) { return window.hpBugunYer ? hpBugunYer(s) : ""; };
  var tamlayan = function (ad) { var h = ad.toLocaleLowerCase("tr"), u = (h.match(/[aeıioöuüâîû]/g) || ["i"]).pop(); return ad + "'" + (/[aeıioöuüâîû]$/.test(h) ? "n" : "") + (/[aıâ]/.test(u) ? "ı" : /[ouû]/.test(u) ? "u" : /[öü]/.test(u) ? "ü" : "i") + "n"; };
  function yerlestir(id, h) {   /* hatim yerlerinin altına, "Hatim al"ın üstüne */
    var e = document.getElementById(id); if (!h || ana.getAttribute("data-ekran") === "giris") { if (e) e.remove(); return null; }
    if (e && e._h === h) return null; if (e) e.remove();
    e = document.createElement("div"); e.id = id; e._h = h; e.innerHTML = h; ana.insertBefore(e, ana.querySelector(":scope > .secim, :scope > .son, :scope > #aileSat")); return e;
  }
  function ebCiz() {
    var g = gunNo(), O = LSj("hp_aile_eb", {}), D = ONIZ ? [] : LSj("hp_aile_ben", []), h = "";
    D.forEach(function (e) { (e.L || []).forEach(function (y) {
      if (!(e.Y || {})[y[0]]) return; var k = e.t.slice(0, 16), ok = (O[k + "|" + y[0]] || []).some(function (z) { return z[1] <= g && g <= z[2]; }), b = bugunku(y[1]);
      h += '<div class="yer hs" role="link" tabindex="0" data-u="' + esc("../kuran-oku/?" + y[1] + "&hb=" + encodeURIComponent(y[0]) + "&aile=" + k + "&y=1&geri=" + encodeURIComponent(location.origin + location.pathname)) + '"><span class="ik">' + (/Cevşen/i.test(y[0]) ? "📿" : /Üç Aylar/i.test(y[0]) ? "🌙" : "📖") + '</span><span class="ad"><b>' + esc(hatimAd(y[0], y[1])) + '</b><span class="ek sg">' + esc(tamlayan(e.ad)) + ' hatim yeri</span></span><span class="sag">' + esc(b) + (ok ? hpTik((O[k + "|" + y[0]] || []).some(function (z) { return z[1] > g; })) : "") + '</span><span class="ok">›</span></div>';
    }); });
    var d = yerlestir("aileYer", h); if (!d) return;
    var git = function (e) { var r = e.target.closest("[data-u]"); if (r) location.href = r.getAttribute("data-u"); };
    d.onclick = git; d.onkeydown = function (e) { if (e.key === "Enter") git(e); };
  }
  /* çocuğun ana ekranı: ailesinin üstlendiği yerler */
  function alCiz() {
    var A = LSg("hp_aile") ? LSj("hp_aile_al", []) : [];
    yerlestir("aileAl", yerler().filter(function (y) { return A.indexOf(y[0]) >= 0; }).map(function (y) { var b = bugunku(y[1]); return '<div class="aiAl">' + SIM + "<span><b>" + esc(hatimAd(y[0], y[1])) + (b ? " · " + esc(b) : "") + "</b><br>Bu yeri şimdilik aileniz okuyor.</span></div>"; }).join(""));
  }
  function benYaz(e) { LSs("hp_aile_ben", LSj("hp_aile_ben", []).map(function (y) { return y.t === e.t ? e : y; })); }
  /* sunucudan gelen yerler ve alınanlar telefona yazılır */
  function isle(E, j) { E.forEach(function (e, i) { var x = j.L[i]; if (!x) return; e.L = x.L || []; e.Y = x.Y || {}; benYaz(e); }); ciz(); }
  function tazele() {   /* alınmış yer varsa ana ekran açılınca (en çok 30 dakikada bir) */
    var E = LSj("hp_aile_ben", []); if (ONIZ || !E.some(function (e) { return Object.keys(e.Y || {}).length; }) || Date.now() - (+LSg("hp_aile_tz") || 0) < 18e5) return;
    post({ op: "aileOku", T: E.map(function (e) { return e.t; }) }).then(function (j) { if (j && j.ok) { LSs("hp_aile_tz", String(Date.now())); isle(E, j); } }).catch(function () {});
  }

  function menu(ic, satir) {
    if (window.HPMetin && !HPMetin.goster("aile_takip") && !LSg("hp_aile") && !LSg("hp_aile_ben")) return;
    ic.appendChild(satir("👨‍👩‍👧", "Aile takibi", null, panel, LSj("hp_aile_ben", []).length ? "Çocuğunuzun okuması" : LSg("hp_aile") ? "Okumanız ailenizle paylaşılıyor" : ""));
  }
  function dugme(y, f, ikinci) { var b = document.createElement("button"); b.type = "button"; b.className = "aiD" + (ikinci ? " ikinci" : ""); b.innerHTML = y; b.onclick = f; return b; }
  /* evet / vazgeç sorusu */
  function sor(yazi, evet, f) {
    var P = HPBild.pencere("Emin misiniz?", 1); P.ic.innerHTML = "<p>" + yazi + '</p><p class="aiH" hidden></p>';
    var h = P.ic.querySelector(".aiH"), g = document.createElement("div"); g.className = "dg";
    var e = dugme(evet, function () { e.disabled = true; f().then(P.kapa, function () { e.disabled = false; h.hidden = false; h.textContent = BAGLANMADI; }); });
    g.appendChild(dugme("Vazgeç", P.kapa, 1)); g.appendChild(e); P.ic.appendChild(g);
  }

  function panel() {
    if (!window.HPBild || !HPBild.pencere) return;
    var cocuk = !!LSg("hp_aile"), E = LSj("hp_aile_ben", []), P = HPBild.pencere("👨‍👩‍👧 Aile takibi", 1), ic = P.ic;
    var yeni = function (f) { return function () { P.kapa(); f(); }; };
    if (cocuk) {
      ic.innerHTML = '<p><b>Okumanız ailenizle paylaşılıyor.</b></p><p>Aileniz bu telefonda hangi kitabı ne kadar okuduğunuzu, hatim yerlerinizde ne kadar durduğunuzu ve “Okudum” işaretlerinizi görür. Son 7 gün görünür. İsterse hatim yerinizi sizin yerinize okuyabilir.</p>';
      ic.appendChild(dugme("Bir kişi daha ekle", yeni(kodPanel), 1));
      ic.appendChild(dugme("Paylaşımı kapat", function () { sor("Paylaşım kapanır, sunucudaki okuma kayıtları silinir.", "Kapat", function () {
        var A = LSj("hp_aile", null) || {}; return post({ op: "aileKapat", c: A.c, s: A.s }).then(function (j) { if (!j || !(j.ok || j.yok)) throw 0; kapandi(); P.kapa(); }); }); }, 1));
      if (!E.length) return;
    }
    if (E.length) {
      var k = document.createElement("div"); ic.appendChild(k); cocuklar(k, E);
      if (window.HPGunOz) {
        var gz = document.createElement("label"); gz.className = "aiR"; gz.innerHTML = '<input type="checkbox"><span><b>Günlük özet bildirimi</b><br>' + HPGunOz.TARIF + "</span>";
        gz.firstChild.checked = HPGunOz.acik("aile"); gz.firstChild.onchange = function () { HPGunOz.sec("aile", this.checked); }; ic.appendChild(gz);
      }
      ic.appendChild(dugme("＋ Çocuk ekle", yeni(baglaPanel), 1)); return;
    }
    ic.innerHTML = "<p>Anne ya da baba, çocuğunun ne kadar okuduğunu kendi telefonundan görebilir. Önce çocuğun telefonundan kod alınır, sonra bu kod ebeveynin telefonuna yazılır.</p>";
    ic.appendChild(dugme("Ben ebeveynim<small>Çocuğumun kodunu yazacağım</small>", yeni(baglaPanel)));
    ic.appendChild(dugme("Okumamı ailemle paylaş<small>Bu telefon çocuğun; kod alacağım</small>", yeni(kodPanel)));
    if (window.HPSinif && !HPSinif.var_()) ic.appendChild(dugme("Hocamın sınıfına katıl<small>Hocanızın gönderdiği bağlantıyla</small>", HPSinif.ac, 1));
  }

  /* çocuğun telefonu: kod */
  function kodPanel() {
    var P = HPBild.pencere("Okumamı ailemle paylaş", 1), ic = P.ic, dur = 0;
    var bekle = function (y) { ic.innerHTML = '<p class="aiO">' + y + "</p>"; };
    function al() {
      bekle("Kod hazırlanıyor…");
      var A = LSj("hp_aile", null), K = LSj("hp_aile_kod", null), b = { op: "aileKod" }; if (A) { b.c = A.c; b.s = A.s; } if (K) b.eski = K.kod;
      var ekP = A ? post({ op: "aileDurum", c: A.c, s: A.s }).then(function (j) { return j && j.n || 0; }) : Promise.resolve(0);
      ekP.then(function (ek) { return post(b).then(function (j) {
        if (j && j.yok) { kapandi(); bekle("Önceki paylaşım kapatılmış. Yeniden kod alın."); ic.appendChild(dugme("Yeni kod al", al)); return; }
        if (!j || !j.ok) { bekle(esc(j && j.error && j.error !== "auth" ? j.error : BAGLANMADI)); return; }
        LSs("hp_aile_kod", { c: j.c, s: j.s, kod: j.kod, b: Date.now() + j.sn * 1000, ek: ek }); goster(j.kod);
      }); }).catch(function () { bekle(BAGLANMADI); ic.appendChild(dugme("Tekrar dene", al)); });
    }
    function goster(kod) {
      ic.innerHTML = '<p>Annenizin ya da babanızın telefonunda: <b>☰ Menü → Aile takibi → Ben ebeveynim</b>. Oraya bu kodu yazın:</p><div class="aiKod">' + kod.slice(0, 4) + "-" + kod.slice(4) + '</div><p class="aiO">15 dakika geçerlidir. Yazılınca burada haber verilir.</p>' +
        '<p class="not">Bağlanınca aileniz bu telefonda hangi kitabı ne kadar okuduğunuzu, hatim yerlerinizde ne kadar durduğunuzu ve “Okudum” işaretlerinizi görür. İsterse hatim yerinizi sizin yerinize okuyabilir. Başka bir şey gönderilmez.</p>';
      clearTimeout(dur); dur = setTimeout(bak, 6000);
    }
    function bak() {
      if (!P.d.isConnected) return;
      if (document.hidden) { dur = setTimeout(bak, 3000); return; }
      kodBak().catch(function () { return 0; }).then(function (r) {
        if (!P.d.isConnected) return;
        if (r === 1) { ic.innerHTML = '<p class="aiO"><b>✓ Bağlandı</b></p><p class="aiO">Okumanız bundan sonra ailenizle paylaşılır. İstediğiniz zaman ☰ Menü → Aile takibi\'nden kapatabilirsiniz.</p>'; ic.appendChild(dugme("Tamam", P.kapa)); }
        else if (r < 0) { bekle("Kodun süresi doldu."); ic.appendChild(dugme("Yeni kod al", al)); }
        else dur = setTimeout(bak, 6000);
      });
    }
    al();
  }

  /* ebeveynin telefonu: kodu yazma */
  function baglaPanel() {
    var P = HPBild.pencere("Çocuğumu ekle", 1), ic = P.ic;
    ic.innerHTML = '<p>Çocuğunuzun telefonunda <b>☰ Menü → Aile takibi → Okumamı ailemle paylaş</b>\'a dokunun; çıkan kodu buraya yazın.</p>' +
      '<label class="aiF">Kod<input class="kd" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX"></label>' +
      '<label class="aiF">Çocuğunuzun adı<input class="aiA" maxlength="30" autocomplete="off"></label><p class="not">Adı yalnız sizin telefonunuzda durur, bize gönderilmez.</p>' +
      '<label class="aiR"><input type="checkbox"><span>Çocuğun annesi, babası ya da velisiyim. Okuma kaydının (kitap, hatim yeri, okuma süresi, “Okudum” işareti ve ne zaman konduğu) son 7 günlük hâlinin sunucuda saklanmasını kabul ediyorum. <a href="../gizlilik/" target="_blank" rel="noopener" style="color:inherit">Gizlilik metni</a></span></label><p class="aiH" hidden></p>';
    var kd = ic.querySelector(".kd"), ad = ic.querySelector(".aiA"), on = ic.querySelector("[type=checkbox]"), h = ic.querySelector(".aiH");
    var hata = function (y, e) { h.hidden = false; h.textContent = y; if (e) e.focus(); };
    ic.oninput = function () { h.hidden = true; };
    var b = dugme("Bağla", function () {
      var kod = kd.value.replace(/[iı]/g, "I").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (kod.length !== 8) return hata("Kod 8 harf ve rakamdan oluşur.", kd);
      if (!ad.value.trim()) return hata("Çocuğunuzun adını yazın.", ad);
      if (!on.checked) return hata("Önce onay kutusunu işaretleyin.");
      h.hidden = true; b.disabled = true; b.textContent = "Bağlanıyor…";
      post({ op: "aileBagla", kod: kod, onay: 1 }).then(function (j) {
        if (j && j.ok) { LSs("hp_aile_ben", LSj("hp_aile_ben", []).concat([{ t: j.t, ad: ad.value.trim().slice(0, 30) }])); P.kapa(); panel(); return; }
        throw j && j.error && j.error !== "auth" ? j.error : 0;
      }).catch(function (e) { b.disabled = false; b.textContent = "Bağla"; hata(typeof e === "string" ? e : BAGLANMADI); });
    });
    ic.appendChild(b);
  }

  /* ebeveynin telefonu: çocukların okuması */
  function cocuklar(k, E) {
    k.innerHTML = '<p class="aiO">Yükleniyor…</p>';
    post({ op: "aileOku", T: E.map(function (e) { return e.t; }) }).then(function (j) {
      if (!j || !j.ok) throw 0; isle(E, j); k.innerHTML = "";
      E.forEach(function (e, i) { k.appendChild(kart(e, j.L[i] || { yok: 1 })); });
      k.insertAdjacentHTML("beforeend", '<p class="not">Sonuçlar tahminîdir: yerin uzunluğu, uygulamada okunan süreyle karşılaştırılır. Kitaptan okuyunca süre ölçülemez; boş gün ya da kısa süre okumadığı anlamına gelmez.</p>');
    }).catch(function () { k.innerHTML = '<p class="aiO">' + BAGLANMADI + "</p>"; k.appendChild(dugme("Tekrar dene", function () { cocuklar(k, E); })); });
  }
  function yerGonder(e, y, mod) { return post({ op: "aileYer", t: e.t, y: y, mod: mod }).then(function (j) { if (!j || !j.ok) throw j && j.error && j.error !== "auth" ? j.error : 0; }); }
  function yerAl(e, y, yazi, bitti) {
    var P = HPBild.pencere("Ben okuyayım", 1), ic = P.ic;
    ic.innerHTML = "<p><b>" + esc(yazi) + "</b><br>" + esc(tamlayan(e.ad)) + ' bu yeri sizin ana ekranınıza da gelir. İade edene kadar sürer.</p><label class="aiR"><input type="radio" name="aiM" value="1" checked><span><b>Çocukta da kalsın</b><br>İkiniz de görürsünüz. Sizin “Okudum”unuz hatme ayrıca sayılmaz.</span></label>' +
      '<label class="aiR"><input type="radio" name="aiM" value="2"><span><b>Çocuktan kalksın</b><br>Onun ekranında “Bu yeri şimdilik aileniz okuyor” yazar. “Okudum” dediğinizde hatimde yeri okunmuş sayılır.</span></label><p class="aiH" hidden></p>';
    var b = dugme("Yerlerime ekle", function () { var m = +ic.querySelector("[name=aiM]:checked").value, h = ic.querySelector(".aiH"); b.disabled = true;
      yerGonder(e, y, m).then(function () { P.kapa(); bitti(m); }).catch(function (x) { b.disabled = false; h.hidden = false; h.textContent = typeof x === "string" ? x : BAGLANMADI; }); });
    ic.appendChild(b);
  }
  function iade(e, y, m, bitti) { sor(m === 2 ? "Yer sizden kalkar, çocuğunuza geri döner." : "Yer sizden kalkar, çocuğunuzda durmaya devam eder.", "İade et", function () { return yerGonder(e, y, 0).then(function () { bitti(0); }); }); }
  function unut(e) { var L = LSj("hp_aile_ben", []).filter(function (x) { return x.t !== e.t; }); LSs("hp_aile_ben", L.length ? L : null); ciz(); }
  /* yer okunmuş mu, tahminî. z: sunucudaki yer satırı, hiz: sayfa başına sn, ilk: bağlantının kurulduğu gün → [işaret, sonuç, sebep] */
  function hukum(z, hiz, ilk) {
    var f = hiz / 90, ok = z[4], bek = z[5] * f, oku = z[6], n = z[8], dk = function (s) { return s < 60 ? Math.round(s) + " sn" : sure(Math.round(s / 60)); };
    if (!n) return ["⚪", z[2] < ilk ? "Ölçülemedi; kitaptan ya da paylaşımdan önce okumuş olabilir" : "Uygulamada açılmadı; kitaptan okumuş olabilir", ""];
    var L = [(z[0] === "cevsen" ? "" : n + " sayfa · ") + "normalde " + dk(bek), dk(oku) + " okundu"];
    if (ok && z[10] >= 0) L.push(z[10] < 60 ? "açınca hemen işaretlendi" : dk(z[10]) + " okuyunca işaretlendi");
    if (z[7] > oku * 1.5 + 120) L.push("tek sayfada uzun durulan süre sayılmadı");
    var y = oku >= bek * 2 / 3 ? ["🟢", ok ? "Okunmuş görünüyor" : "Okunmuş görünüyor, işaretlenmemiş"]
      : z[2] < ilk ? ["⚪", "Ölçüm eksik; bir kısmı paylaşımdan önce okunmuş olabilir"]
      : !ok ? ["⏳", "Okuyor, henüz bitmemiş"]
      : oku < 60 || oku < bek / 10 ? ["⚪", "Uygulamada okunmadı; kitaptan okumuş olabilir"]
      : ["🟡", "Süre kısa; kalanını kitaptan okumuş olabilir"];
    return y.concat(L.join(" · "));
  }
  function sonBilgi(x) {
    var z = x.son ? new Date(x.son) : null, bg = gunNo(), iki = function (n) { return ("0" + n).slice(-2); };
    return z ? "Çocuğun telefonundan son bilgi: " + (gunNo(x.son) === bg ? "bugün" : gunNo(x.son) === bg - 1 ? "dün" : iki(z.getDate()) + "." + iki(z.getMonth() + 1)) + " " + iki(z.getHours()) + "." + iki(z.getMinutes()) : "Çocuğun telefonundan henüz bilgi gelmedi";
  }
  /* o günün satırları: hatim yerleri ve onların dışında okunanlar */
  var gunAd = function (g) { var b = gunNo(); return g === b ? "bugün" : g === b - 1 ? "dün" : GN[(g + 4) % 7] + " günü"; };
  /* başka günün yerinin adı; s, e: yerin ilk ve son günü, g: okunduğu gün */
  function gecmisYer(s, e, g) {
    var u = e - s; if (s > g) { if (u > 0) return u > 20 ? "gelecek ayın yeri" : s - g <= 7 ? "gelecek haftanın yeri" : "ileriki haftaların yeri"; if (s - g === 1) return "bir sonraki günün yeri"; }
    else if (u > 20) return "geçen ayın yeri"; if (u > 0) return g - e <= 7 ? "geçen haftanın yeri" : "önceki haftaların yeri";
    if (g - e === 1) return "bir önceki günün yeri";
    return new Date(e * 864e5).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" }) + " yeri";
  }
  /* g gününün, önceki ya da sonraki günlerde okunan ya da işaretlenen günlük yerleri: o gün boş görünmesin */
  function sonradan(e, x, g, ilk) {
    var R = []; Object.keys(x.G || {}).forEach(function (d) { if (+d !== g) x.G[d].i.forEach(function (z) { if (z[2] === g && z[3] === g) R.push({ d: +d, ileri: +d < g, z: z, h: hukum(z, e.hiz || 90, ilk) }); }); });
    return R;
  }
  var sonraSatir = function (y) { return '<li class="yr"><b>' + (y.ileri ? "⏭️" : "↩️") + '</b><span>' + esc(y.z[1]) + "<small>" + esc(PANO[y.z[0]] || "Hatim") + "</small><strong>" + (y.ileri ? "Önceden " : "Sonradan ") + (y.z[4] ? "“Okudum” dedi" : y.h[0] === "🟢" ? "okudu" : "okumaya başladı") + ": " + gunAd(y.d) + "</strong></span></li>"; };
  function gunSatir(e, G, g, ilk) {
    var O = G.o.map(function (o) { return [o[0], o[1], Math.floor(o[2] / 60)]; }).filter(function (o) { return o[2] > 0; });
    return G.i.map(function (z) {   /* işaret, basıldığı güne yazılır; yer başka günün ise söylenir */
      var n = z[3] && z[3] < g ? gecmisYer(z[2], z[3], g) : z[2] > g ? gecmisYer(z[2], z[3], g) : "";
      var h = hukum(z, e.hiz || 90, ilk);
      return '<li class="yr"><b>' + h[0] + "</b><span>" + esc(z[1]) + (z[4] ? " · Okudum dedi" : "") + "<small>" + esc(PANO[z[0]] || "Hatim") + (n ? " · " + n : "") + "</small><strong>" + h[1] + "</strong>" + (h[2] ? "<small>" + h[2] + "</small>" : "") + "</span></li>"; })
      .concat(O.filter(function (o) { return !G.i.some(function (z) { return z[8] && z[1] === o[1]; }); }).map(function (o) { return "<li><span>" + esc(o[1] && o[1] !== o[0] ? o[1] : o[0]) + (o[1] && o[1] !== o[0] ? "<small>" + esc(o[0]) + "</small>" : "") + "</span><em>" + sure(o[2]) + "</em></li>"; }));
  }
  /* günlük özet (bildirim ve zaman: gunoz.js): o gün ne okundu, hangi hatim yerinden kayıt yok → { alt, h, git } */
  function gunOzet(gun) {
    var E = LSj("hp_aile_ben", []); if (!E.length) return Promise.resolve(null);
    return post({ op: "aileOku", T: E.map(function (e) { return e.t; }) }).then(function (j) {
      if (!j || !j.ok) throw 0; isle(E, j);
      var K = [], alt = [];
      E.forEach(function (e, i) {
        var x = j.L[i]; if (!x || x.yok || gunNo(x.t) > gun) return;
        var G = (x.G || {})[gun] || { o: [], i: [] }, dk = Math.floor(G.o.reduce(function (a, o) { return a + o[2]; }, 0) / 60), ok = G.i.filter(function (z) { return z[4]; }).length, L = gunSatir(e, G, gun, gunNo(x.t)), bilgi = x.son && gunNo(x.son) >= gun, SN = sonradan(e, x, gun, gunNo(x.t)); L = L.concat(SN.map(sonraSatir));
        if (bilgi) (x.L || []).forEach(function (y) { if (!(x.Y || {})[y[0]]) L = L.concat(kayitsiz(x, y, gun)); });
        alt.push(e.ad + ": " + ([dk ? sure(dk) + " okudu" : "", ok ? ok + " yere “Okudum” dedi" : "", SN.some(function (y) { return !y.ileri; }) ? SN.filter(function (y) { return !y.ileri; }).length + " yeri sonradan" : "", SN.some(function (y) { return y.ileri; }) ? SN.filter(function (y) { return y.ileri; }).length + " yeri önceden" : ""].filter(Boolean).join(", ") || (bilgi ? "kayıt yok" : "bilgi gelmedi")));
        K.push('<div class="aiC"><div class="us"><b>' + esc(e.ad) + "</b>" + (dk ? "<span>" + sure(dk) + "</span>" : "") + "</div><ul>" + (L.join("") || "<li><span>" + (bilgi ? "Kayıt yok" : "Çocuğun telefonundan o güne ait bilgi gelmedi") + "</span></li>") + '</ul><p class="not" style="text-align:center">' + sonBilgi(x) + "</p></div>");
      });
      return K.length ? { alt: alt.join(" · "), h: K.join("") + '<p class="not">Sonuçlar tahminîdir. Kitaptan okuyunca süre ölçülemez; kayıt olmaması okumadığı anlamına gelmez.</p>', dugme: "Aile takibini aç", git: panel } : null;
    });
  }
  /* y: [hatim adı, sorgu]. Dönemi o günü içine alan bir kayıt varsa boş döner */
  function kayitsiz(x, y, gun) {
    var u = new URLSearchParams(y[1]), kr = u.get("c") || u.get("cuz"), p = kr ? "kuran" : u.get("hr") || u.get("hz") ? "cevsen" : u.get("p") ? "ucaylar" : ""; if (!p) return [];
    var ay = u.get("ayl") === "1", d = new Date(gun * 864e5), son = !kr ? gun : ay ? Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0) / 864e5 : gun + (7 - gun % 7) % 7;   /* haftalık cüz Perşembe biter */
    var var_ = Object.keys(x.G || {}).some(function (g) { return x.G[g].i.some(function (z) { return (kr ? /^kuran/.test(z[0]) && (z[3] - z[2] > 20) === ay : z[0] === p) && z[2] <= gun && z[3] >= gun; }); });
    return var_ ? [] : ['<li class="yr"><b>' + (son > gun ? "⏳" : "⚪") + "</b><span>" + esc(hatimAd(y[0], y[1])) + "<strong>" + (son > gun ? "Henüz kayıt yok, süresi var" : "Kayıt yok; kitaptan okumuş olabilir") + "</strong></span></li>"];
  }
  var HIZ = [[150, "Yavaş", "2,5 dk"], [90, "Normal", "1,5 dk"], [60, "Hızlı", "1 dk"]];
  function kart(e, x) {
    var d = document.createElement("div"); d.className = "aiC";
    d.innerHTML = '<div class="us"><b>' + esc(e.ad) + '</b><button type="button">' + (x.yok ? "Kaldır" : "Sil") + "</button></div>";
    var sil = d.querySelector("button");
    if (x.yok) { d.insertAdjacentHTML("beforeend", "<p>Bağlantı kapanmış. Yeniden görmek için çocuğunuzun telefonundan yeni kod alın.</p>"); sil.onclick = function () { unut(e); d.remove(); }; return d; }
    sil.onclick = function () { sor("<b>" + esc(e.ad) + "</b> ile bağlantı silinir. " + (x.n > 1 ? "Başka bir ebeveyn de bağlı olduğu için okuma kayıtları onda görünmeye devam eder." : "Sunucudaki okuma kayıtları da silinir.") + (Object.keys(e.Y || {}).length ? " Aldığınız hatim yerleri çocuğunuza döner." : ""), "Sil", function () {
      return post({ op: "aileSil", t: e.t }).then(function (j) { if (!j || !j.ok) throw 0; unut(e); d.remove(); }); }); };
    var bg = gunNo(), ilk = gunNo(x.t), top = 0, en = 1, D = [];
    for (var i = 0; i < GUN && bg - i >= ilk; i++) {
      var g = (x.G || {})[bg - i] || { o: [], i: [] }, dk = Math.floor(g.o.reduce(function (a, o) { return a + o[2]; }, 0) / 60);
      top += dk; en = Math.max(en, dk); D.push({ g: bg - i, dk: dk, G: g, i: g.i, ok: g.i.filter(function (z) { return z[4]; }).length });
    }
    D.forEach(function (g, i) {
      var SN = sonradan(e, x, g.g, ilk), y = [g.dk ? sure(g.dk) : "", g.ok ? "✓" + (g.ok > 1 ? " " + g.ok : "") : "", SN.some(function (y) { return !y.ileri; }) ? "↩" : "", SN.some(function (y) { return y.ileri; }) ? "önceden" : ""].filter(Boolean).join(" · ");
      var s = "<summary><span>" + (i ? i === 1 ? "Dün" : GN[(g.g + 4) % 7] : "Bugün") + '</span><span class="cb' + (g.dk ? "" : " y") + '"><i style="width:' + Math.round(100 * g.dk / en) + '%"></i></span><em>' + (y || "–") + "</em></summary>";
      var L = gunSatir(e, g.G, g.g, ilk).concat(SN.map(sonraSatir));
      d.insertAdjacentHTML("beforeend", "<details" + (i ? "" : " open") + ">" + s + "<ul>" + (L.join("") || "<li><span>" + (i ? "Kayıt yok" : "Bugün henüz kayıt yok") + "</span></li>") + "</ul></details>");
    });
    if ((e.L || []).length) {   /* çocuğun hatim yerleri: ebeveyn alıp okuyabilir, iade edebilir */
      var yk = document.createElement("div"); yk.className = "aiYr"; yk.innerHTML = "<h4>Hatim yerleri</h4>"; d.appendChild(yk);
      e.L.forEach(function (y) {
        var m = (e.Y || {})[y[0]], b = bugunku(y[1]), r = document.createElement("div"), yeniden = function (n) { e.Y = e.Y || {}; if (n) e.Y[y[0]] = n; else delete e.Y[y[0]]; benYaz(e); ciz(); d.replaceWith(kart(e, x)); };
        r.innerHTML = "<span>" + esc(hatimAd(y[0], y[1])) + (b ? " · " + esc(b) : "") + (m ? "<small>" + (m === 2 ? "Siz okuyorsunuz, çocuktan kalktı" : "Sizde de var, çocukta da duruyor") + "</small>" : "") + '</span><button type="button">' + (m ? "İade et" : "Ben okuyayım") + "</button>";
        r.querySelector("button").onclick = function () { if (m) iade(e, y[0], m, yeniden); else yerAl(e, y[0], hatimAd(y[0], y[1]) + (b ? " · " + b : ""), yeniden); }; yk.appendChild(r);
      });
    }
    d.insertAdjacentHTML("beforeend", (top ? '<p class="aiT">Son 7 gün: <b>' + sure(top) + "</b></p>" : "") + '<p class="not" style="text-align:center">' +
      sonBilgi(x) + "</p>");
    if (D.some(function (g) { return g.i.length; })) {   /* çocuğun okuma hızı: yalnız bu telefonda durur */
      d.insertAdjacentHTML("beforeend", '<p class="aiHz">Okuma hızı (bir sayfa)</p><div class="aiH3">' + HIZ.map(function (h) { return '<button type="button" data-hz="' + h[0] + '" aria-pressed="' + ((e.hiz || 90) === h[0]) + '">' + h[1] + "<small>" + h[2] + "</small></button>"; }).join("") + "</div>");
      [].forEach.call(d.querySelectorAll("[data-hz]"), function (b) { b.onclick = function () {
        e.hiz = +b.getAttribute("data-hz"); benYaz(e);
        var ac = [].map.call(d.querySelectorAll("details"), function (z) { return z.open; }), y = kart(e, x); d.replaceWith(y); [].forEach.call(y.querySelectorAll("details"), function (z, i) { z.open = ac[i]; }); }; });
    }
    return d;
  }

  new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] });
  ciz(); addEventListener("pageshow", function () { ciz(); gonder(); });
})();
