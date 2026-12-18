/* Hatim Panoları – okuma uygulaması: 👤 Hesabım
 * Okuma yerleri ekranında isme (başlığa) ya da ☰ Menü → Hesabım'a dokununca açılır. Yalnız kayıtlı okuyucu içindir.
 * 1) Kimlik: isim, telefon, hesap sahibi (aracı) ve hesaptaki kişiler. İsim/telefon değişikliği doğrudan yapılmaz,
 *    panoya talep olarak gider (onaylanınca yeni kişiye özel link gönderilir).
 * 2) Yerlerim: bütün hatimlerdeki güncel yerler; dokununca okumaya geçilir.
 * 3) Okuma geçmişi: aylık takvim (yeşil okundu, kırmızı okunmadı), okunmayan yerler (Oku / Okudum ✓) ve kısa sayılar.
 *    Kaynak: bu telefondaki "Okudum" işaretleri (okuma sayfası, ko_tk) + sunucudaki Okudum kayıtları (başka telefonda işaretlenenler).
 *    Bir yerin geçmişi, o yerin bu telefonda ilk açıldığı günden başlar (okuma sayfasıyla aynı kural).
 * 4) Ortak okumalar: Tahmidiye / Tefriciye'de alınan ve okunan.
 * 5) Serbest okuma: Kur'an-ı Kerîm ve Hizbü'l-Hakaik'te kalınan yer.
 * 6) İşlemler: Hatim al, Hatim bırak, kişiye özel linki kopyala (telefon değişince yeniden kayıt gerekmez). */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var J = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var T = function (k, d) { return window.HPMetin ? HPMetin.T(k, d) : k; };
  var kayitli = function () { return !!LSg("hp_oku_ad") && !LSg("hp_oku_kayitsiz") && !!LSg("hp_oku_link"); };
  var BUGUN = (function () { var d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); })();
  var tarih = function (d) { var x = new Date(d * 864e5); return ("0" + x.getUTCDate()).slice(-2) + "." + ("0" + (x.getUTCMonth() + 1)).slice(-2) + "." + x.getUTCFullYear(); };
  var tarihK = function (d) { return tarih(d).slice(0, 5); };
  var gunNo = function (s) { var m = String(s || "").match(/^(\d{4})(\d{2})(\d{2})$/); return m ? Math.round(Date.UTC(+m[1], +m[2] - 1, +m[3]) / 864e5) : NaN; };
  var HZAD = ["İstiğfar ve Sureler", "Cevşen 1", "Cevşen 2", "E. Kudsiye 1", "E. Kudsiye 2", "D. Nur 1", "D. Nur 2", "Sekine", "M. Kur'an 1", "M. Kur'an 2", "Tahmidiye", "H. Hülasa 1", "H. Hülasa 2", "Son Dualar"];
  var AYLAR = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  var IK = function (s) { return /Cevşen/i.test(s) ? "📿" : /Üç Aylar/i.test(s) ? "🌙" : /Mübarek|🕌/i.test(s) ? "🕌" : "📖"; };

  /* ---------- sunucu ---------- */
  function cagir(govde) {
    var L = (window.HP_APILER || []).slice(), i = 0, body = JSON.stringify(govde);
    var dene = function () {
      if (i >= L.length) return Promise.reject(new Error("guncel"));
      return fetch(L[i++], { method: "POST", body: body, redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (j && (j.error === "auth" || /Bilinmeyen/.test(j.error || ""))) return dene(); return j; }, function () { return dene(); });
    };
    return dene();
  }

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#hesap{position:fixed;inset:0;z-index:83;background:var(--bg);color:var(--ink);overflow:auto;-webkit-overflow-scrolling:touch}#hesap[hidden]{display:none}" +
    "#hesap .ust{position:sticky;top:0;z-index:2;background:var(--yesil);color:#fff;display:flex;align-items:center;gap:10px;padding:calc(12px + env(safe-area-inset-top)) 12px 12px}" +
    "#hesap .ust button{background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.35);color:#fff;border-radius:999px;width:38px;height:38px;font-size:1.3rem;line-height:1;cursor:pointer}" +
    "#hesap .ust b{font-size:1.12rem}" +
    "#hesap .ic{max-width:520px;margin:0 auto;padding:14px 16px 60px}" +
    "#hesap .kt{background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;padding:6px 14px;margin-bottom:12px}" +
    "#hesap h3{margin:16px 4px 6px;font-size:.8rem;font-weight:800;letter-spacing:.02em;color:var(--soft);text-transform:uppercase}" +
    "#hesap .sr{display:flex;align-items:center;gap:10px;width:100%;padding:10px 0;border:0;border-bottom:1px solid var(--cizgi);background:none;color:inherit;font:inherit;text-align:left}" +
    "#hesap .sr:last-child,#hesap .sr:has(+#hsKisi:empty){border-bottom:0}#hesap button.sr{cursor:pointer}" +
    "#hesap .sr .si{flex:none;width:26px;text-align:center}#hesap .sr .sy{flex:1;min-width:0;font-weight:650}" +
    "#hesap .sr .sy small{display:block;font-weight:500;color:var(--soft);font-size:.82rem}" +
    "#hesap .sr .sg{flex:none;color:var(--soft);font-weight:700;font-size:.9rem}" +
    "#hesap .sr .dz{flex:none;border:1.5px solid var(--cizgi);background:transparent;color:var(--ink);border-radius:999px;width:36px;height:36px;font-size:.95rem;cursor:pointer}" +
    "#hesap .sr .ok{flex:none;color:var(--altin);font-size:1.3rem}" +
    "#hesap .say{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:0 0 12px}" +
    "#hesap .say div{background:var(--kart);border:1px solid var(--cizgi);border-radius:14px;padding:9px 4px;text-align:center}" +
    "#hesap .say b{display:block;font-size:1.25rem;font-weight:800;color:var(--yesil)}[data-theme=dark] #hesap .say b{color:var(--altin)}" +
    "#hesap .say small{font-size:.72rem;color:var(--soft);font-weight:650}" +
    "#hesap .tkv{background:var(--kart);border:1px solid var(--cizgi);border-radius:16px;padding:10px 12px;margin-bottom:12px}" +
    "#hesap .tkvB{display:flex;align-items:center;justify-content:space-between;font-weight:800;margin-bottom:6px}" +
    "#hesap .tkvB button{border:0;background:none;color:var(--ink);font-size:1.3rem;width:36px;height:32px;cursor:pointer}#hesap .tkvB button:disabled{opacity:.25}" +
    "#hesap .gun{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:.85rem}" +
    "#hesap .gun i{font-style:normal;font-size:.7rem;color:var(--soft);font-weight:700}" +
    "#hesap .gun span{position:relative;padding:6px 0 9px;border-radius:8px}" +
    "#hesap .gun span.y::after,#hesap .gun span.k::after{content:'';position:absolute;left:50%;bottom:2px;width:6px;height:6px;margin-left:-3px;border-radius:50%}" +
    "#hesap .gun span.y::after{background:#1f8a5b}#hesap .gun span.k::after{background:#c0392b}" +
    "#hesap .gun span.bg{outline:1.5px solid var(--altin);font-weight:800}" +
    "#hesap .ok2{display:flex;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid var(--cizgi)}#hesap .ok2:last-child{border-bottom:0}" +
    "#hesap .ok2 span{flex:1;min-width:0;font-weight:700}#hesap .ok2 small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    "#hesap .ok2 button{flex:none;border-radius:999px;padding:8px 12px;font:700 .85rem/1 system-ui,sans-serif;cursor:pointer;border:1.5px solid var(--yesil);background:transparent;color:var(--ink)}" +
    "#hesap .ok2 button.ana{background:#a3341f;border-color:#a3341f;color:#fff}" +
    "#hesap .bos2{color:var(--soft);font-size:.92rem;margin:8px 0}" +
    "#hesap .dah{width:100%;border:0;background:none;color:var(--soft);font:inherit;font-weight:700;padding:8px;cursor:pointer}" +
    "#hesap .by{display:flex;align-items:center;gap:10px;padding:10px 0 10px 36px;border-bottom:1px dashed var(--cizgi)}" +
    "#hesap .by span{flex:1;min-width:0;font-weight:700}#hesap .by small{display:block;font-weight:500;color:var(--soft);font-size:.8rem}" +
    "#hesap .by button{flex:none;border-radius:999px;padding:8px 14px;font:700 .88rem/1 system-ui,sans-serif;cursor:pointer;border:1.5px solid #a3341f;background:transparent;color:#a3341f}" +
    "#hesap .byL p{margin:8px 4px;color:var(--soft);font-size:.92rem}" +
    "[data-theme=dark] #hesap .by button{border-color:#ffb4ab;color:#ffb4ab}" +
    "#hspSoru{position:fixed;inset:0;z-index:95;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:16px}#hspSoru[hidden]{display:none}" +
    "#hspSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom)}" +
    "#hspSoru h3{margin:0 0 8px;font-size:1.08rem}#hspSoru p{margin:0 0 10px}" +
    "#hspSoru input{width:100%;font:inherit;font-size:1.05rem;padding:11px;border-radius:12px;border:1px solid var(--cizgi);background:var(--bg);color:var(--ink);margin-bottom:10px;box-sizing:border-box}" +
    "#hspSoru .d{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}" +
    "#hspSoru .d button{border-radius:999px;padding:12px 16px;font:650 .98rem/1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--yesil);background:transparent;color:var(--ink)}" +
    "#hspSoru .d .ana{background:var(--yesil);color:#fff}#hspSoru .hata{color:#b3261e;font-weight:650;min-height:1em}" +
    "html.hspVar header h1{cursor:pointer}";
  document.head.appendChild(css);

  var pen = document.createElement("div"); pen.id = "hesap"; pen.hidden = true; pen.setAttribute("role", "dialog"); pen.setAttribute("aria-modal", "true");
  pen.innerHTML = '<div class="ust"><button type="button" aria-label="Geri">‹</button><b>👤 Hesabım</b></div><div class="ic"></div>';
  document.body.appendChild(pen);
  var ic = pen.querySelector(".ic");
  var soru = document.createElement("div"); soru.id = "hspSoru"; soru.hidden = true; soru.innerHTML = "<div></div>"; document.body.appendChild(soru);
  soru.addEventListener("click", function (e) { if (e.target === soru) soru.hidden = true; });
  function soruAc(h) { soru.firstElementChild.innerHTML = h; soru.hidden = false; var x = soru.querySelector("[data-x]"); if (x) x.onclick = function () { soru.hidden = true; }; }
  function kapa() { soru.hidden = true; pen.hidden = true; document.documentElement.style.overflow = ""; }
  pen.querySelector(".ust button").onclick = function () { if (history.state && history.state.hsp) history.back(); else kapa(); };
  window.addEventListener("popstate", function () { if (!soru.hidden) { soru.hidden = true; try { history.pushState({ hsp: 1 }, ""); } catch (e) {} return; } if (!pen.hidden && !(history.state && history.state.yeral)) kapa(); });

  /* ---------- bu telefondaki yerler (okuma yerleri linki) ---------- */
  function yerler() {
    var q = new URLSearchParams(LSg("hp_oku_link") || ""), ad = (q.get("ad") || LSg("hp_oku_ad") || "").slice(0, 60);
    return q.getAll("l").map(function (x) { var i = x.indexOf("|"); return i < 0 ? null : { et: x.slice(0, i).slice(0, 80), q: x.slice(i + 1).replace(/&?(y|geri)=[^&]*/g, ""), ad: ad }; })
      .filter(function (x) { return x && /^[\w=&.*%,()!~'\-]+$/.test(x.q); });
  }
  var geriAdres = function () { var s = (LSg("hp_oku_link") || "").replace(/&n=1/, ""); return location.origin + location.pathname + s; };
  function okuLink(x, kz) {
    var u = new URLSearchParams(x.q), ad = u.get("ad") || x.ad;
    return "../kuran-oku/?" + x.q + (u.get("ad") ? "" : "&ad=" + encodeURIComponent(ad)) + "&hb=" + encodeURIComponent(x.et) + "&y=1" + (kz ? "&kz=" + encodeURIComponent(kz) : "") + "&geri=" + encodeURIComponent(geriAdres());
  }

  /* ---------- okuma takibi: okuma sayfasının (kuran-oku) kurallarıyla her yerin dönemleri ---------- */
  var V = function () { var v = J("ko_tk", {}); v.m = v.m || {}; v.i = v.i || {}; return v; };
  function donemler(x, SV) {
    var u = new URLSearchParams(x.q), AD0 = (u.get("ad") || x.ad || "").slice(0, 60), NS = AD0.toLocaleLowerCase("tr").replace(/\s+/g, " ").trim() + "|";
    var YARI = +u.get("h") === 1 || +u.get("h") === 2 ? +u.get("h") : 0;
    var t0 = gunNo(u.get("t")), K = u.get("k"), c0 = parseInt(u.get("c") || u.get("cuz") || "", 10);
    var hm = String(u.get("hr") || "").split("."), ha = +hm[0], hd = +hm[1], hy = +hm[2] || 1;
    var tur = "", lk = "", P = [];
    if (c0 >= 1 && c0 <= 30 && !isNaN(t0) && K) {
      tur = "k"; lk = "k" + YARI;
      var A = [{ s: t0, c: c0 }], gun = t0, c = c0, ls = K.split("."), dur = false;
      for (var i = 0; i < ls.length && !dur; i++) {
        var m = ls[i].split("*"), g = +m[0], n = +(m[1] || 1); if (!(g > 0) || !(n > 0)) break;
        for (var j = 0; j < n; j++) { gun += g; c = c % 30 + 1; A.push({ s: gun, c: c }); if (gun > BUGUN) { dur = true; break; } }
      }
      A.forEach(function (p, i) { var e = A[i + 1] ? A[i + 1].s - 1 : p.s + 6; if (p.s <= BUGUN) P.push({ id: "k" + p.s + "." + p.c + (YARI ? "y" + YARI : ""), s: p.s, e: e, c: p.c, ad: p.c + ". cüz" + (YARI ? (YARI === 1 ? " (1. yarı)" : " (2. yarı)") : "") }); });
    } else if (ha >= 1 && ha <= 14 && hd > 0) {
      tur = "c"; lk = "c" + (((ha - 1 - hd * hy) % 14 + 14) % 14) + "." + hy;
    } else if (u.get("p") && u.get("g") === "1") { tur = "u"; lk = "u"; }
    if (!tur) return null;
    var v = V(), ILK = v.i[NS + lk];
    var sv = SV[(AD0 || "").toLocaleLowerCase("tr")] || {};
    var svIlk = Object.keys(sv).reduce(function (a, id) { var s = sv[id]; return s < a ? s : a; }, Infinity);
    if (!(ILK > 0)) ILK = svIlk < Infinity ? svIlk : BUGUN; else if (svIlk < ILK) ILK = svIlk;
    var bas = Math.max(ILK, BUGUN - 120);
    if (tur !== "k") {
      for (var d = bas; d <= BUGUN; d++) {
        if (tur === "c") { var b = ((ha - 1 + (d - hd) * hy) % 14 + 14) % 14 + 1; P.push({ id: "c" + d + "." + b, s: d, e: d, b: b, ad: HZAD[b - 1] }); }
        else P.push({ id: "u" + d, s: d, e: d, ad: "Üç Aylar yerleriniz" });
      }
    } else P = P.filter(function (p) { return p.e >= bas; });
    P.forEach(function (p) { p.ok = !!v.m[NS + p.id] || !!sv[p.id]; p.x = x; p.ns = NS; p.ad0 = AD0; p.tur = tur; });
    return { tur: tur, P: P };
  }
  /* sunucudaki Okudum kayıtları (başka telefonda işaretlenenler): { "ad küçük": { id: başlangıç günü } } */
  var SV = {};
  function sunucuGecmis() {
    var ad = LSg("hp_oku_ad") || ""; if (!ad) return Promise.resolve();
    return cagir({ op: "talepGecmis", ad: ad }).then(function (j) {
      (j && j.liste || []).forEach(function (r) {
        if (!r || r.v === 0) return; var id = String(r.id || ""), m = id.match(/^(k(\d+)\.\d+(y\d)?|c(\d+)\.\d+|u(\d+))$/); if (!m) return;
        var a = String(r.ad || ad).toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); (SV[a] = SV[a] || {})[id] = +(m[2] || m[4] || m[5]);
      });
    }, function () {});
  }
  function hepsi() {
    var H = []; yerler().forEach(function (x) { var d = donemler(x, SV); if (d) H = H.concat(d.P); }); return H;
  }
  /* Okudum ✓: bu telefona ve sunucuya yazılır (okuma sayfasıyla aynı kayıt) */
  function isaretle(p) {
    var v = J("ko_tk", {}); v.m = v.m || {}; v.m[p.ns + p.id] = BUGUN; LSs("ko_tk", JSON.stringify(v));
    var pano = { k: "kuran", c: "cevsen", u: "ucaylar" }[p.tur];
    if (p.ad0) cagir({ op: "okundu", pano: pano, ad: p.ad0, id: p.id, yer: p.ad, s: p.s, e: p.e, v: 1 }).catch(function () {
      var Q = J("ko_okundu_bekle", []); Q.push({ op: "okundu", pano: pano, ad: p.ad0, id: p.id, yer: p.ad, s: p.s, e: p.e, v: 1 }); LSs("ko_okundu_bekle", JSON.stringify(Q.slice(-40)));
    });
    /* okuma yerleri listesindeki 🕊 işareti de güncellensin */
    var o = J("ko_tk_ozet", {}), u = new URLSearchParams(p.x.q); ["y", "geri", "kz", "s", "bas", "ad", "hb"].forEach(function (k) { u.delete(k); });
    var k = p.ns + u.toString(); if (o[k] && o[k].n > 0) { o[k].n--; LSs("ko_tk_ozet", JSON.stringify(o)); }
  }

  /* ---------- sayfa ---------- */
  var ayKaydir = 0;
  function ciz() {
    var ad = LSg("hp_oku_ad") || "", a = LSg("hp_oku_a") || "", t = LSg("hp_oku_t") || "", tel = LSg("hp_oku_tel") || (J("hp_ya_kim", {}) || {}).tel || "";
    var h = "";
    /* 1) Kimlik */
    h += '<div class="kt">' +
      '<div class="sr"><span class="si">👤</span><span class="sy">' + esc(ad) + "<small>İsim</small></span>" + '<button type="button" class="dz" data-is="isim" aria-label="İsmi düzelt">✎</button></div>' +
      '<div class="sr"><span class="si">📱</span><span class="sy">' + esc(tel || (t ? "Kayıtlı" : "Ekli değil")) + "<small>Telefon" + (LSg("hp_oku_tel_bekle") ? " · " + esc(LSg("hp_oku_tel_bekle")) + " için talep gönderildi" : "") + "</small></span>" + '<button type="button" class="dz" data-is="tel" aria-label="Telefon">' + (tel || t ? "✎" : "＋") + "</button></div>" +
      (a ? '<div class="sr"><span class="si">🤝</span><span class="sy">' + esc(a) + "<small>Hesap sahibi (yeriniz onun aracılığıyla)</small></span></div>" : "") +
      '<div id="hsKisi"></div></div>';
    /* 2) Yerlerim */
    var Y = yerler();
    h += "<h3>📖 Yerlerim</h3><div class=\"kt\">" + (Y.length ? Y.map(function (x, i) {
      var p = x.et.split(" – "), b = p.shift(), e = p.filter(function (s) { return !/^\s*\d+\s*\.?\s*hatim\s*$/i.test(s); }).join(" – ");
      return '<button type="button" class="sr" data-yer="' + i + '"><span class="si">' + IK(b) + '</span><span class="sy">' + esc(b) + (e ? "<small>" + esc(e) + "</small>" : "") + '</span><span class="ok">›</span></button>';
    }).join("") : '<p class="bos2">Henüz hatim yeriniz yok.</p>') + "</div>";
    /* 3) Okuma geçmişi */
    var H = hepsi(), gec = H.filter(function (p) { return p.e < BUGUN; }), oku = H.filter(function (p) { return p.ok; }), eksik = gec.filter(function (p) { return !p.ok; });
    var gunDur = {}; H.forEach(function (p) { var g = gunDur[p.s] = gunDur[p.s] || { n: 0, o: 0 }; g.n++; if (p.ok) g.o++; });
    var seri = 0; for (var d = BUGUN; d > BUGUN - 400; d--) { var g = gunDur[d]; if (!g) { if (d < BUGUN - 10 && !Object.keys(gunDur).some(function (x) { return +x < d; })) break; continue; } if (g.o === g.n) seri++; else if (d !== BUGUN) break; }
    var bd = new Date(BUGUN * 864e5), ayBas = Math.round(Date.UTC(bd.getUTCFullYear(), bd.getUTCMonth(), 1) / 864e5);
    var buAy = H.filter(function (p) { return p.s >= ayBas && p.s <= BUGUN && (p.e < BUGUN || p.ok); });
    var oran = buAy.length ? Math.round(100 * buAy.filter(function (p) { return p.ok; }).length / buAy.length) : null;
    var cuz = oku.filter(function (p) { return p.tur === "k"; }).length, bol = oku.filter(function (p) { return p.tur === "c"; }).length, ucg = oku.filter(function (p) { return p.tur === "u"; }).length;
    var topYazi = [cuz ? cuz + " cüz" : "", bol ? bol + " Cevşen" : "", ucg ? ucg + " gün Üç Aylar" : ""].filter(Boolean).join(" · ");
    h += "<h3>📊 Okuma geçmişi</h3>" +
      '<div class="say"><div><b>' + oku.length + "</b><small>Okunan</small></div><div><b>" + Y.length + "</b><small>Hatim</small></div><div><b>" + seri + "</b><small>Seri (gün)</small></div><div><b>" + (oran == null ? "–" : "%" + oran) + "</b><small>Bu ay</small></div></div>" +
      (topYazi ? '<p class="bos2" style="margin:-4px 4px 10px">' + esc(topYazi) + "</p>" : "") +
      '<div class="tkv" id="hsTkv"></div>' +
      "<h3>🕊 Okunmayan yerler</h3><div class=\"kt\" id=\"hsEksik\"></div>";
    /* 4) Ortak okumalar */
    h += '<div id="hsOrtak"></div>';
    /* 5) Serbest okuma */
    var sk = J("ko_iz_serbest_sonyer", null), sh = J("hz_serbest_sonyer", null);
    if ((sk && sk.c) || (sh && sh.hz)) {
      h += "<h3>📚 Serbest okuma</h3><div class=\"kt\">" +
        (sk && sk.c ? '<button type="button" class="sr" data-kitap="kuran"><span class="si">📖</span><span class="sy">Kur\'an-ı Kerîm<small>' + esc(sk.ad || "") + " · Sayfa " + sk.p + " / 604 · " + sk.c + '. cüz</small></span><span class="sg">%' + Math.min(100, Math.round(100 * (+sk.p || 0) / 604)) + '</span><span class="ok">›</span></button>' : "") +
        (sh && sh.hz ? '<button type="button" class="sr" data-kitap="hizb"><span class="si">📿</span><span class="sy">Büyük Cevşen<small>' + esc(sh.ad || "") + (sh.p ? " · Sayfa " + sh.p : "") + '</small></span><span class="ok">›</span></button>' : "") + "</div>";
    }
    /* 6) İşlemler */
    h += "<h3>⚙ İşlemler</h3><div class=\"kt\">" +
      '<button type="button" class="sr" data-is="al"><span class="si">➕</span><span class="sy">' + esc(T("ayar_hatim_al")) + '</span><span class="ok">›</span></button>' +
      '<button type="button" class="sr" data-is="birak"><span class="si">🚪</span><span class="sy">' + esc(T("ayar_hatim_birak")) + '</span><span class="ok">›</span></button><div class="byL" id="hsBirak" hidden></div>' +
      '<button type="button" class="sr" data-is="link"><span class="si">🔗</span><span class="sy">Kişisel linkimi kopyala<small>Telefon değiştirince bu linki yeni telefonda açın</small></span><span class="sg" id="hsLinkOk"></span></button>' +
      "</div>";
    ic.innerHTML = h;
    takvim(H); eksikCiz(eksik, 6); ortak(); kisiler(); bagla(Y);
  }
  function takvim(H) {
    var w = ic.querySelector("#hsTkv"), bd = new Date(BUGUN * 864e5), y = bd.getUTCFullYear(), m = bd.getUTCMonth() + ayKaydir;
    var ay = new Date(Date.UTC(y, m, 1)), a0 = Math.round(ay.getTime() / 864e5), son = Math.round(Date.UTC(ay.getUTCFullYear(), ay.getUTCMonth() + 1, 1) / 864e5) - 1;
    var D = {}; H.forEach(function (p) { var g = D[p.s] = D[p.s] || { n: 0, o: 0 }; g.n++; if (p.ok) g.o++; });
    var ilk = (ay.getUTCDay() + 6) % 7, h = '<div class="tkvB"><button type="button" data-a="-1"' + (ayKaydir <= -3 ? " disabled" : "") + '>‹</button><span>' + AYLAR[ay.getUTCMonth()] + " " + ay.getUTCFullYear() + '</span><button type="button" data-a="1"' + (ayKaydir >= 0 ? " disabled" : "") + '>›</button></div><div class="gun">' +
      ["Pt", "Sa", "Ça", "Pe", "Cu", "Ct", "Pz"].map(function (g) { return "<i>" + g + "</i>"; }).join("") + new Array(ilk + 1).join("<span></span>");
    for (var d = a0; d <= son; d++) {
      var g = D[d], c = !g ? "" : g.o === g.n ? "y" : d < BUGUN ? "k" : "";
      h += '<span class="' + c + (d === BUGUN ? " bg" : "") + '">' + (d - a0 + 1) + "</span>";
    }
    w.innerHTML = h + "</div>";
    w.querySelectorAll("[data-a]").forEach(function (b) { b.onclick = function () { ayKaydir += +b.getAttribute("data-a"); takvim(H); }; });
  }
  function eksikCiz(E, n) {
    var w = ic.querySelector("#hsEksik"); E = E.slice().sort(function (a, b) { return b.s - a.s; });
    if (!E.length) { w.innerHTML = '<p class="bos2">Okunmayan yer yok. Allah kabul etsin. 🌹</p>'; return; }
    w.innerHTML = "";
    E.slice(0, n).forEach(function (p) {
      var r = document.createElement("div"); r.className = "ok2";
      r.innerHTML = "<span>" + esc(p.ad) + "<small>" + esc(p.x.et.split(" – ")[0]) + " · " + esc(p.s === p.e ? tarih(p.s) : tarihK(p.s) + " – " + tarih(p.e)) + '</small></span><button type="button" class="ana">Oku</button><button type="button">✓</button>';
      var B = r.querySelectorAll("button");
      B[0].onclick = function () { location.href = okuLink(p.x, p.id); };
      B[1].setAttribute("aria-label", "Okudum"); B[1].title = "Okudum";
      B[1].onclick = function () { isaretle(p); ciz(); };
      w.appendChild(r);
    });
    if (E.length > n) { var b = document.createElement("button"); b.type = "button"; b.className = "dah"; b.textContent = "Tümünü göster (" + E.length + ") ⌄"; b.onclick = function () { eksikCiz(E, E.length); }; w.appendChild(b); }
  }
  function ortak() {
    if (!window.HPOrtak) return;
    HPOrtak.veri().then(function (O) {
      var B = (O || []).filter(function (o) { return o.ben || o.benN; }); if (!B.length || pen.hidden) return;
      var w = ic.querySelector("#hsOrtak"); if (!w) return;
      w.innerHTML = "<h3>👥 Ortak okumalar</h3><div class=\"kt\">" + B.map(function (o, i) {
        var n = +o.benN || (o.ben ? 1 : 0), ok = +o.benO || 0;
        return '<button type="button" class="sr" data-o="' + i + '"><span class="si">📿</span><span class="sy">' + esc(o.ad) + "<small>Aldığınız " + n.toLocaleString("tr") + " · Okuduğunuz " + ok.toLocaleString("tr") + '</small></span><span class="sg">' + (n && ok >= n ? "✓" : "") + '</span><span class="ok">›</span></button>';
      }).join("") + "</div>";
      w.querySelectorAll("[data-o]").forEach(function (b) { b.onclick = function () { HPOrtak.ac(B[+b.getAttribute("data-o")]); }; });
    }, function () {});
  }
  /* aynı telefondaki (hesaptaki) kişiler: kişiye özel kodla sunucudan */
  function kisiler() {
    var t = LSg("hp_oku_t"), ben = (LSg("hp_oku_ad") || "").toLocaleLowerCase("tr"); if (!t) return;
    cagir({ op: "okuBul", t: t }).then(function (j) {
      var A = (j && j.secenek) || []; A = A.filter(function (o) { return o && o.ad && o.ad.toLocaleLowerCase("tr") !== ben; });
      var w = ic.querySelector("#hsKisi"); if (!A.length || !w) return;
      w.innerHTML = '<div class="sr"><span class="si">👥</span><span class="sy">' + A.map(function (o) { return esc(o.ad) + " (" + ((o.L || []).length) + " yer)"; }).join(", ") + "<small>Hesabınızdaki kişiler</small></span></div>";
    }, function () {});
  }
  function bagla(Y) {
    ic.querySelectorAll("[data-yer]").forEach(function (b) { b.onclick = function () { location.href = okuLink(Y[+b.getAttribute("data-yer")]); }; });
    ic.querySelectorAll("[data-kitap]").forEach(function (b) { b.onclick = function () { location.href = location.pathname + "?kitap=" + b.getAttribute("data-kitap"); }; });
    ic.querySelectorAll("[data-is]").forEach(function (b) {
      var is = b.getAttribute("data-is");
      b.onclick = function () {
        if (is === "isim" || is === "tel") return degistir(is);
        if (is === "al") { if (window.HPYerAl) HPYerAl.ac(); return; }
        if (is === "birak") { var L = ic.querySelector("#hsBirak"); L.hidden = !L.hidden; if (!L.hidden && window.HPYerAl && HPYerAl.birakListe) HPYerAl.birakListe(L); return; }
        if (is === "link") return linkKopya();
      };
    });
  }
  function kisiselLink() {
    var t = (LSg("hp_oku_t") || "").replace(/[^a-z0-9]/g, "");
    return location.origin + location.pathname + (t ? "?t=" + t : (LSg("hp_oku_link") || "").replace(/&n=1/, ""));
  }
  function linkKopya() {
    var u = kisiselLink(), o = ic.querySelector("#hsLinkOk"), tamam = function () { if (o) o.textContent = "✓"; setTimeout(function () { if (o) o.textContent = ""; }, 2500); };
    var eski = function () { try { window.prompt("Linki kopyalayın:", u); } catch (e) {} };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(tamam, eski); else eski();
  }
  /* İsim / telefon değişikliği: panoya talep (onaylanınca yeni link gönderilir). Sunucu güncel değilse WhatsApp mesajı. */
  var telHane = function (s) { var d = String(s || "").replace(/\D/g, ""); if (d.indexOf("90") === 0 && d.length >= 12) d = d.slice(2); if (d.charAt(0) === "0") d = d.slice(1); return d; };
  function degistir(tur) {
    var ad = LSg("hp_oku_ad") || "", isim = tur === "isim";
    soruAc("<h3>" + (isim ? "İsim düzeltme" : "Telefon numarası") + "</h3><p>" + (isim ? "İsminizin doğru yazılışını yazın." : "Yeni telefon numaranızı yazın.") + " Talebiniz panoya iletilir; onaylanınca size yeni linkiniz gönderilir.</p>" +
      '<input id="hsYeni" ' + (isim ? 'autocapitalize="words" value="' + esc(ad) + '"' : 'type="tel" inputmode="tel" placeholder="05__ ___ __ __"') + '><p class="hata" id="hsHata"></p>' +
      '<div class="d"><button type="button" data-x>Vazgeç</button><button type="button" class="ana" data-ok>Gönder</button></div>');
    var inp = soru.querySelector("#hsYeni"), ht = soru.querySelector("#hsHata"); setTimeout(function () { inp.focus(); }, 60);
    soru.querySelector("[data-ok]").onclick = function () {
      var v = inp.value.replace(/\s+/g, " ").trim();
      if (isim && (v.length < 3 || v === ad)) { ht.textContent = "Yeni ismi yazın."; return; }
      if (!isim && telHane(v).length !== 10) { ht.textContent = "Numara 05 ile başlayan 11 hane olmalı."; return; }
      var b = this; b.disabled = true; b.textContent = "Gönderiliyor…";
      var govde = { op: "talepHesap", tur: tur, ad: ad, a: LSg("hp_oku_a") || "", yeni: v, eski: isim ? ad : (LSg("hp_oku_tel") || "") };
      cagir(govde).then(function (j) {
        if (!(j && j.ok)) throw new Error("x");
        if (!isim) LSs("hp_oku_tel_bekle", v);
        soruAc("<h3>✓ Talebiniz iletildi</h3><p>Onaylanınca size yeni linkiniz gönderilecek.</p><div class=\"d\"><button type=\"button\" class=\"ana\" data-x>Tamam</button></div>");
      }).catch(function () {
        /* sunucu henüz bu işlemi bilmiyorsa: yöneticiye hazır WhatsApp mesajı */
        var tel = String(T("irtibat_tel") || "05449268021").replace(/\D/g, ""), wa = tel.charAt(0) === "0" ? "9" + tel : tel;
        var m = "Selamün aleyküm.\n" + (isim ? "Okuma uygulamasındaki ismimin düzeltilmesini istiyorum.\nKayıtlı: " + ad + "\nDoğrusu: " + v : "Okuma uygulamasındaki telefon numaramı değiştirmek istiyorum.\nİsim: " + ad + "\nYeni numara: " + v);
        soru.hidden = true; window.open("https://wa.me/" + wa + "?text=" + encodeURIComponent(m), "_blank");
      });
    };
  }

  function ac() {
    if (!kayitli()) return;
    pen.hidden = false; document.documentElement.style.overflow = "hidden"; pen.scrollTop = 0; ayKaydir = 0;
    try { history.pushState({ hsp: 1 }, ""); } catch (e) {}
    ciz(); sunucuGecmis().then(function () { if (!pen.hidden && Object.keys(SV).length) ciz(); });
  }
  window.HPHesap = { ac: ac, var: kayitli };
  /* okuma yerleri ekranında başlığa (isme) dokununca açılır */
  var h1 = document.getElementById("bas");
  var isaret = function () { var e = (document.getElementById("liste") || {}).getAttribute ? document.getElementById("liste").getAttribute("data-ekran") : ""; var on = kayitli() && !e && !!document.querySelector("#liste a.yer"); document.documentElement.classList.toggle("hspVar", on); return on; };
  if (h1) h1.addEventListener("click", function () { if (isaret()) ac(); });
  setTimeout(isaret, 0);
})();
