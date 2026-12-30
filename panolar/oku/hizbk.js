/* Hatim Panoları – okuma uygulaması: Hizbü'l-Kur'an Hatmi
 * Panodaki yeri sunucudan (hkBen) alınır, bu telefonda saklanır (hp_hk); ana ekranda kartı görünür.
 * Dönerli: 30 kişilik grupta herkes bir sıra alır, her gün bir sonraki bölümü okur. Ayın 1'ine bağlıdır:
 * ayın 1'inde her sıra kendi numarasındaki bölümden başlar. Ay 28/29 günse metin o kadar bölüme ayrılır
 * (taksimat aşağıda), 31'inde okuma yoktur. Bölümler harf sayısına göre eşit, mümkün olduğunca sûre sonunda biter.
 * Ana ekranda kitap olarak konmadı: karta dokununca bugünkü bölüm okuma sayfasında açılır (../kuran-oku/?hk=…);
 * sonda "✓ Okudum", başlığa dokununca ayın listesi. Ayın 31'inde (okuma yok) bilgi penceresi açılır. */
(function () {
  "use strict";
  /* [başlangıç sûre, âyet, bitiş sûre, âyet, ilk sayfa, son sayfa] — ayın gün sayısına göre */
  var TK = {"28":[[1,1,3,133,1,7],[3,134,4,175,7,12],[5,15,6,122,12,17],[6,125,7,200,17,22],[8,24,11,104,23,28],[11,105,14,52,28,33],[15,1,16,128,33,38],[17,1,18,110,38,43],[19,1,21,112,43,49],[22,1,23,81,49,54],[23,82,25,77,54,59],[26,1,28,73,59,64],[28,85,30,54,64,69],[31,8,33,40,70,75],[33,41,35,41,75,80],[36,1,39,5,80,85],[39,6,39,75,85,90],[40,1,42,11,90,95],[42,12,45,37,95,100],[46,1,49,18,101,105],[50,1,52,49,106,110],[53,1,56,39,111,116],[56,40,59,24,116,120],[61,1,67,30,121,126],[68,1,75,40,126,131],[76,1,79,23,131,135],[79,24,85,22,135,140],[86,1,114,6,141,146]],"29":[[1,1,3,133,1,7],[3,134,4,175,7,12],[5,15,6,102,12,17],[6,103,7,143,17,21],[7,144,10,109,22,27],[11,6,13,16,27,31],[14,12,16,14,31,36],[16,65,17,70,36,40],[17,71,20,132,40,45],[21,16,22,18,45,50],[22,30,23,118,50,55],[24,34,26,83,55,60],[27,15,28,88,60,65],[29,1,30,54,65,69],[31,8,33,40,70,75],[33,41,35,41,75,80],[36,1,39,5,80,85],[39,6,39,75,85,90],[40,1,41,54,90,95],[42,1,44,39,95,99],[45,1,48,29,99,104],[49,1,52,28,104,109],[52,29,55,40,109,115],[56,1,57,28,115,120],[59,18,67,17,120,125],[67,18,74,7,125,130],[75,1,78,40,130,135],[79,1,85,22,135,140],[86,1,114,6,141,146]],"30":[[1,1,3,18,1,6],[3,19,4,79,6,11],[4,86,6,79,11,15],[6,80,6,165,15,19],[7,31,9,129,20,24],[10,9,12,101,25,29],[13,1,15,99,29,34],[16,1,17,33,35,39],[17,34,20,113,40,44],[20,130,22,7,45,50],[22,18,23,118,50,55],[24,34,26,83,55,60],[27,15,28,88,60,65],[29,1,30,54,65,69],[31,8,33,40,70,75],[33,41,35,41,75,80],[36,1,39,5,80,85],[39,6,39,75,85,90],[40,1,41,54,90,95],[42,1,44,39,95,99],[45,1,48,26,99,103],[48,27,51,58,104,108],[52,1,54,10,108,113],[54,11,56,96,113,118],[57,1,62,8,118,122],[64,1,69,52,123,127],[70,1,76,11,127,132],[76,12,79,46,132,136],[80,1,86,17,136,141],[87,1,114,6,141,146]]};
  var SN = "Fâtiha,Bakara,Âl-i İmrân,Nisâ,Mâide,En'âm,A'râf,Enfâl,Tevbe,Yûnus,Hûd,Yûsuf,Ra'd,İbrâhim,Hicr,Nahl,İsrâ,Kehf,Meryem,Tâhâ,Enbiyâ,Hac,Mü'minûn,Nûr,Furkân,Şuarâ,Neml,Kasas,Ankebût,Rûm,Lokmân,Secde,Ahzâb,Sebe',Fâtır,Yâsîn,Sâffât,Sâd,Zümer,Mü'min,Fussilet,Şûrâ,Zuhruf,Duhân,Câsiye,Ahkâf,Muhammed,Fetih,Hucurât,Kâf,Zâriyât,Tûr,Necm,Kamer,Rahmân,Vâkıa,Hadîd,Mücâdele,Haşr,Mümtehine,Saf,Cum'a,Münâfikûn,Teğâbün,Talâk,Tahrîm,Mülk,Kalem,Hâkka,Meâric,Nûh,Cin,Müzzemmil,Müddessir,Kıyâme,İnsan,Mürselât,Nebe',Nâziât,Abese,Tekvîr,İnfitâr,Mutaffifîn,İnşikâk,Bürûc,Târık,A'lâ,Gâşiye,Fecr,Beled,Şems,Leyl,Duhâ,İnşirâh,Tîn,Alak,Kadr,Beyyine,Zilzâl,Âdiyât,Kâria,Tekâsür,Asr,Hümeze,Fîl,Kureyş,Mâûn,Kevser,Kâfirûn,Nasr,Tebbet,İhlâs,Felak,Nâs".split(",");
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var LSj = function (k, d) { try { var v = JSON.parse(LSg(k) || "null"); return v == null ? d : v; } catch (e) { return d; } };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var AD = function () { var v = window.HPMetin ? HPMetin.T("hatim_hizbk") : ""; return v && v !== "hatim_hizbk" ? v : "Hizbü'l-Kur'an Hatmi"; };
  var AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];

  /* ---------- tarih ve bölüm ---------- */
  var simdi = function () { var d = new Date(); return { y: d.getFullYear(), m: d.getMonth(), g: d.getDate() }; };
  var gunNo = function (t) { return Math.round(Date.UTC(t.y, t.m, t.g) / 864e5); };
  var ayGun = function (y, m) { return new Date(Date.UTC(y, m + 1, 0)).getUTCDate(); };
  /* sıra s (0–29), ayın g. günü → bölüm no (1…) ve taksimat; 31'inde 0 */
  function bolum(s, y, m, g) {
    var gs = ayGun(y, m), P = Math.min(30, gs);
    if (g > 30) return { no: 0, P: P };
    return { no: (s + g - 1) % P + 1, P: P };
  }
  function aralik(no, P) {
    var r = (TK[P] || TK[30])[no - 1]; if (!r) return null;
    return { y: SN[r[0] - 1] + " " + r[1] + " → " + SN[r[2] - 1] + " " + r[3], s: r[4] === r[5] ? "Sayfa " + r[4] : "Sayfa " + r[4] + "–" + r[5] };
  }

  /* ---------- yerler (sunucudan) ---------- */
  var yerler = function () { var Y = LSj("hp_hk", null); return Y && Array.isArray(Y.yerler) ? Y.yerler : []; };
  /* kim: bu telefondaki okuyucu; yalnız bu hatimde yeri olan (başka yeri olmayan) kişi için yer alırken saklanan ad */
  var kimBu = function () {
    if (LSg("hp_oku_ad")) return { ad: LSg("hp_oku_ad"), a: LSg("hp_oku_a") || "", t: LSg("hp_oku_t") || "" };
    var Y = LSj("hp_hk", null); return Y && Y.ad ? { ad: Y.ad, a: Y.a || "", t: "" } : null;
  };
  function cagir(op, govde) {
    var L = (window.HP_APILER || []).slice(), i = 0, body = JSON.stringify(Object.assign({ op: op }, govde || {}));
    var dene = function () {
      if (i >= L.length) return Promise.reject(0);
      return fetch(L[i++], { method: "POST", body: body, redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { if (!j || j.error) return dene(); return j; }, function () { return dene(); });
    };
    return dene();
  }
  var soruldu = false;
  function guncelle() {
    var k = kimBu();
    if (soruldu || !k || (window.HPMetin && HPMetin.KISITLI)) return; soruldu = true;
    cagir("hkBen", { kim: k }).then(function (j) {
      if (!j || !Array.isArray(j.yerler)) return;
      var eski = JSON.stringify(yerler()), yeni = j.yerler.map(function (x) { return { g: x.g, s: x.s, grup: x.grup }; });
      LSs("hp_hk", yeni.length ? JSON.stringify({ yerler: yeni, ad: k.ad, a: k.a }) : null);
      if (JSON.stringify(yeni) !== eski) yenile();
    }, function () {});
  }

  /* ---------- okundu işareti (bu telefonda; panodaki okuma özeti için sunucuya da) ---------- */
  var anahtar = function (x) { return x.g + "-" + x.s; };
  var okundu = function (x, gn) { var O = LSj("hp_hk_ok", {}); return (O[anahtar(x)] || []).indexOf(gn) >= 0; };
  function isaretle(x, gn, v, no) {
    var O = LSj("hp_hk_ok", {}), k = anahtar(x), L = (O[k] || []).filter(function (d) { return d !== gn && d >= gn - 40; });
    if (v) L.push(gn); O[k] = L; LSs("hp_hk_ok", JSON.stringify(O));
    var kb = kimBu(), ad = kb && kb.ad; if (ad) HPOkundu({ op: "okundu", pano: "hizbk", ad: ad, id: "hk" + k + "_" + gn, yer: no + ". bölüm", s: gn, e: gn, v: v ? 1 : 0 });
    if (window.HPAile) HPAile.isaret("hizbk", "hk" + k + "_" + gn, no + ". bölüm", gn, gn, v ? 1 : 0, "hizbk|hk" + k + "_" + gn);
    if (window.HPBild && HPBild.durumYaz) try { HPBild.durumYaz(); } catch (e) {}
  }

  /* ---------- görünüm ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#hkSoru{position:fixed;inset:0;z-index:93;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px}#hkSoru[hidden]{display:none}" +
    "#hkSoru>div{width:100%;max-width:480px;background:var(--kart);color:var(--ink);border-radius:18px;padding:18px;border:1px solid var(--cizgi);margin-bottom:env(safe-area-inset-bottom);max-height:90vh;overflow:auto}" +
    "#hkSoru h3{margin:0 0 10px;font-size:1.08rem}#hkSoru p{margin:0 0 8px}" +
    "#hkSoru .bb{margin:4px 0 12px;padding:12px 14px;border-radius:12px;background:rgba(184,137,45,.14)}#hkSoru .bb b{display:block;font-size:1.05rem;margin-bottom:4px}#hkSoru .bb span{color:var(--soft);font-weight:650}" +
    "#hkSoru .ls{margin:6px 0 4px;border-top:1px solid var(--cizgi)}#hkSoru .ls div{display:flex;gap:10px;padding:7px 2px;border-bottom:1px dashed var(--cizgi);font-size:.92rem}" +
    "#hkSoru .ls div.bu{font-weight:800;color:var(--dY,#245e4a)}#hkSoru .ls i{font-style:normal;min-width:4.2em;color:var(--soft)}#hkSoru .ls span{flex:1}" +
    "#hkSoru .d{display:flex;flex-direction:column;gap:8px;margin-top:10px}" +
    "#hkSoru .d button{width:100%;border-radius:12px;padding:13px;font:700 1rem/1.1 system-ui,sans-serif;cursor:pointer;border:1px solid var(--altin);background:transparent;color:var(--ink)}#hkSoru .d .ana{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border:2px solid #d9ad3f}";
  document.head.appendChild(css);
  var soru = document.createElement("div"); soru.id = "hkSoru"; soru.hidden = true; soru.innerHTML = "<div></div>"; document.body.appendChild(soru);
  soru.addEventListener("click", function (e) { if (e.target === soru) kapa(); });
  function kapa() { soru.hidden = true; }

  function ac(x) {
    var t = simdi(), gn = gunNo(t), b = bolum(x.s, t.y, t.m, t.g), r = b.no ? aralik(b.no, b.P) : null, ok = b.no && okundu(x, gn);
    var h = '<h3 style="display:flex;align-items:center;gap:8px">' + (window.HPSimge ? HPSimge("📘") : "📘") + " " + esc(AD()) + "</h3>" +
      (r ? '<div class="bb"><b>Bugün: ' + b.no + ". bölüm</b>" + esc(r.y) + "<br><span>" + esc(r.s) + "</span></div>"
         : '<div class="bb"><b>Bugün okuma yok</b><span>Ayın 31\'inde ara verilir; yarın 1. günün bölümüyle devam edilir.</span></div>') +
      '<div class="d">' + (b.no ? '<button type="button" class="ana" data-ok>' + (ok ? "✓ Okundu (geri al)" : "✓ Okudum") + "</button>" : "") +
      '<button type="button" data-ls>' + AY[t.m] + " ayının listesi</button>" + '<div class="ls" hidden></div>' +
      '<button type="button" data-x>Kapat</button></div>';
    soru.firstElementChild.innerHTML = h; soru.hidden = false;
    soru.querySelector("[data-x]").onclick = kapa;
    var o = soru.querySelector("[data-ok]");
    if (o) o.onclick = function () { isaretle(x, gn, !ok, b.no); kapa(); yenile(); };
    var lb = soru.querySelector("[data-ls]"), ls = soru.querySelector(".ls");
    lb.onclick = function () {
      if (!ls.hidden) { ls.hidden = true; return; }
      var gs = ayGun(t.y, t.m), H = "";
      for (var g = 1; g <= gs; g++) {
        var bb = bolum(x.s, t.y, t.m, g), rr = bb.no ? aralik(bb.no, bb.P) : null;
        H += '<div class="' + (g === t.g ? "bu" : "") + '"><i>' + g + " " + AY[t.m].slice(0, 3) + "</i><span>" + (rr ? bb.no + ". bölüm · " + esc(rr.y) : "Okuma yok") + "</span></div>";
      }
      ls.innerHTML = H; ls.hidden = false;
      var bu = ls.querySelector(".bu"); if (bu) bu.scrollIntoView({ block: "center" });
    };
  }

  /* bugünkü bölüm okuma sayfasında açılır */
  function oku(x) {
    var t = simdi(), b = bolum(x.s, t.y, t.m, t.g), kb = kimBu();
    location.href = "../kuran-oku/?hk=" + b.no + "&hkp=" + b.P + "&hks=" + x.s + "&hkm=" + t.y + "-" + t.m + "&hkk=" + encodeURIComponent(anahtar(x)) +
      (kb && kb.ad ? "&ad=" + encodeURIComponent(kb.ad) : "") + "&y=1&geri=" + encodeURIComponent(location.href.split("#")[0]);
  }
  /* ---------- ana ekrandaki kart(lar) ---------- */
  function kartlar() {
    var t = simdi(), gn = gunNo(t);
    return yerler().map(function (x, i) {
      var b = bolum(x.s, t.y, t.m, t.g), sag = !b.no ? "Bugün ara" : b.no + ". bölüm" + (okundu(x, gn) ? " " + hpTik(okundu(x, gn + 1)) : "");
      var k = document.createElement("button"); k.type = "button"; k.className = "yer hs hkKart"; k.id = "hkKart" + i; k.setAttribute("data-y", "hk:" + x.g + ":" + x.s); if (!b.no) k.setAttribute("data-ara", "1");
      k.innerHTML = '<span class="ik">📘</span><span class="ad"><b>' + esc(AD()) + "</b>" + (yerler().length > 1 ? '<span class="ek">' + esc(x.grup + ", " + (x.s + 1) + ". sıra") + "</span>" : "") + '</span><span class="sag">' + sag + '</span><span class="ok">›</span>';
      k.onclick = function () { if (b.no) oku(x); else ac(x); };
      return k;
    });
  }
  var yerlesiyor = false;
  function yerlestir() {
    var ana = document.getElementById("liste"); if (!ana || yerlesiyor) return;
    var ekr = ana.getAttribute("data-ekran"), eski = ana.querySelectorAll(".hkKart");
    if (ekr === "giris" || (ana.querySelector(".bos") && /açılıyor/.test(ana.textContent)) || (window.HPMetin && HPMetin.KISITLI)) { [].forEach.call(eski, function (e) { e.remove(); }); return; }
    if (eski.length) return;
    var K = kartlar(); if (!K.length) return;
    yerlesiyor = true;
    /* hatim yerlerinin altına (şahsî hatim kartından önce); ortak okumalar, "Hatim al" ve "Allah kabul etsin" altta kalır */
    var hedefE = ana.querySelector("#shKart") || ana.querySelector("#anaBlok") || ana.querySelector(".hatimAlt") || ana.querySelector(".secim.kayitli") || ana.querySelector(".son");
    K.forEach(function (k) { if (hedefE && hedefE.parentNode === ana) ana.insertBefore(k, hedefE); else ana.appendChild(k); });
    yerlesiyor = false;
  }
  function yenile() { [].forEach.call(document.querySelectorAll(".hkKart, #kUyari"), function (e) { e.remove(); }); yerlestir(); if (window.HPBild && HPBild.durumYaz) try { HPBild.durumYaz(); } catch (x) {} }
  (function () {
    var ana = document.getElementById("liste"); if (!ana) return;
    new MutationObserver(function () { setTimeout(function () { yerlestir(); guncelle(); }, 0); }).observe(ana, { childList: true });
    setTimeout(function () { yerlestir(); guncelle(); }, 0);
    /* Hatim al → "Şimdi oku": yeni alınan yerin bugünkü bölümü doğrudan açılır */
    try {
      var so = JSON.parse(sessionStorage.getItem("hp_simdi_oku") || "null");
      if (so && so.pano === "hizbk") {
        sessionStorage.removeItem("hp_simdi_oku");
        var t0 = simdi(), sx = yerler().filter(function (y) { return y.g === so.g && y.s === so.s; })[0];
        if (sx && bolum(sx.s, t0.y, t0.m, t0.g).no) { window.hpGidiyor = true; oku(sx); }
      }
    } catch (e) {}
    addEventListener("pageshow", function (e) { if (e.persisted) yenile(); });
    document.addEventListener("visibilitychange", function () { if (!document.hidden) { soruldu = false; yenile(); guncelle(); } });
  })();

  window.HPHizbk = {
    /* yer alınınca (yeral.js) hemen kart görünsün diye */
    ekle: function (x, ad, a) { var E = LSj("hp_hk", {}) || {}, Y = yerler().filter(function (y) { return !(y.g === x.g && y.s === x.s); }); Y.push({ g: x.g, s: x.s, grup: x.grup }); LSs("hp_hk", JSON.stringify({ yerler: Y, ad: ad || E.ad || LSg("hp_oku_ad") || "", a: ad ? a || "" : E.a || "" })); },
    cikar: function (x) { var E = LSj("hp_hk", {}) || {}, Y = yerler().filter(function (y) { return !(y.g === x.g && y.s === x.s); }); LSs("hp_hk", Y.length ? JSON.stringify({ yerler: Y, ad: E.ad, a: E.a }) : null); },
    /* okuma hatırlatması için: bugünkü bölümler okundu mu (bildirim.js) */
    bildirimY: function () {
      var t = simdi(), gn = gunNo(t); if (t.g > 30) return [];
      return yerler().map(function (x) { var o = okundu(x, gn); return { ok: o ? 1 : 0, e: o ? gn : 0 }; });
    },
    /* ana ekrandaki daire (okudum.js): i. kartın bugünkü bölümü */
    okudum: function (i) {
      var t = simdi(), gn = gunNo(t), x = yerler()[i], b = x && bolum(x.s, t.y, t.m, t.g); if (!b || !b.no) return null;
      return { ok: okundu(x, gn), iki: okundu(x, gn) && okundu(x, gn + 1), ad: b.no + ". bölüm", soru: b.no + ". bölümü", yaz: function (v) { isaretle(x, gn, v, b.no); yenile(); } };
    },
    _bolum: bolum, _aralik: aralik
  };
  /* üstteki "N yeriniz okunmadı" şeridi bu dosyadan önce çizildiyse sayıya bu hatim de girsin */
  if (yerler().length) { var ku = document.getElementById("kUyari"); if (ku) ku.remove(); }
})();
