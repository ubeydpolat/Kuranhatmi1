/* Hatim Panoları – okuyuş karnesi ve haftalık takdirler (1.1.2027, kullanıcı istedi). Sayfası: sinif.js · veri: Hatimyeral.gs sinifKarne.
   Ölçüler telefonda hesaplanır. Yalnız hocanın onayladığı yanlış sayılır; "sayfa başına yanlış" da yalnız dinlenen okuyuşlardan çıkar.
   Düzeltilen: yanlış okunan kelime, sonraki bir okuyuşta (hoca dinlemiş) yeniden okunmuş ve orada işaretlenmemişse.
   Talebeler hata sayısına göre sıralanmaz; herkes kendi geçen haftasıyla ölçülür. Takdiri program teklif eder, hoca verir. */
(function () {
  "use strict";
  var TUS = ["Akıcılık", "Mahreç", "Tecvid", "Duraklar"], TUD = ["", "Çalışmalı", "Güzel", "Çok güzel"], SON = 6;
  var TK = { ilerleyen: ["🌱", "Haftanın en çok ilerleyeni"], duzelten: ["✏️", "Yanlışını en çok düzelten"], duzenli: ["📅", "En düzenli okuyan"], gayretli: ["📖", "En çok okuyan"], temiz: ["✨", "Yanlışsız okuyan"] };
  var AD = { "ء": "hemze", "ب": "be", "ت": "te", "ث": "peltek se", "ج": "cim", "ح": "ha (ح)", "خ": "hı", "د": "dal", "ذ": "zel", "ر": "ra", "ز": "ze", "س": "sin", "ش": "şın", "ص": "sad", "ض": "dad", "ط": "tı", "ظ": "zı", "ع": "ayn", "غ": "gayn", "ف": "fe", "ق": "kaf", "ك": "kef", "ل": "lâm", "م": "mim", "ن": "nun", "ه": "he (ه)", "و": "vav", "ي": "ye" };
  var ADT = { mahrec: "Harfin mahreci", hareke: "Hareke", "harf-": "Yutulan harf", "hareke-": "Yutulan harf", "harf+": "Fazla okunan", "hareke+": "Fazla okunan", fazla: "Fazla okunan", atla: "Atlanan kelime", takilma: "Takıldığı yer", sedde: "Şedde", "sedde+": "Şedde", kisa: "Kısa kalan uzatma", med: "Kısa kalan uzatma", uzun: "Fazla uzatma", uzatma: "Uzatma", gunne: "Gunne", ihfa: "İhfa", iklab: "İklab", izhar: "İzhar", idgam: "İdgam", kalkale: "Kalkale" };
  function cins(h) { var a = h[3] === "harf" && AD[String(h[4] || "").charAt(0)]; return a ? a.charAt(0).toLocaleUpperCase("tr") + a.slice(1) + " harfi" : ADT[h[3]] || "Tecvid"; }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function yz(n) { return String(Math.round(n * 10) / 10).replace(".", ","); }
  function sayfa(s) { return yz(s < 1 ? s : Math.round(s * 2) / 2); }

  /* ---------- hafta: pazartesiden, "2026-12-28" ---------- */
  function gun(t) { var d = new Date(t); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function hafta(t) { var d = new Date(t); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return gun(d); }
  function kay(h, n) { var p = h.split("-"), d = new Date(p[0], p[1] - 1, +p[2] + 7 * n, 12); return gun(d); }
  function ara(h, kisa) { var p = h.split("-"), a = new Date(p[0], p[1] - 1, p[2], 12), b = new Date(p[0], p[1] - 1, +p[2] + 6, 12), y = function (d, o) { return d.toLocaleDateString("tr-TR", o); }; return kisa ? y(a, { day: "numeric", month: "short" }) : (a.getMonth() === b.getMonth() ? a.getDate() : y(a, { day: "numeric", month: "long" })) + " - " + y(b, { day: "numeric", month: "long" }); }
  function hAd(h) { var b = hafta(Date.now()); return h === b ? "Bu hafta" : h === kay(b, -1) ? "Geçen hafta" : ara(h); }

  /* ---------- bir talebenin hesabı → { W: { hafta: { n, sf, hn, rs, gn, or } }, D: [düzeltilenler], A: açık yanlışlar, Y: bütün yanlışlar } */
  function hesap(j, n) {
    var W = {}, D = [], A = {}, Y = [];
    j.G.filter(function (g) { return g.n === n; }).sort(function (a, b) { return a.t - b.t; }).forEach(function (g) {
      var h = hafta(g.t), w = W[h] || (W[h] = { n: 0, sf: 0, hn: 0, rs: 0, gn: {}, or: null, tz: 0 }); w.n++; w.sf += g.sf / 10; w.gn[gun(g.t)] = 1; if (!g.z) return;
      w.hn += g.h.length; w.rs += g.sf / 10; if (!g.h.length && g.r === 1 && g.sf >= 5) w.tz++; var E = {}; g.h.forEach(function (x) { E[x[0] + "/" + x[1]] = 1; });
      Object.keys(A).forEach(function (k) { var p = k.split("/")[0].split(":"), v = p[0] * 1000 + +p[1]; if (g.i && v >= g.i && v <= g.s && !E[k]) { D.push({ w: h, x: A[k] }); delete A[k]; } });
      g.h.forEach(function (x) { A[x[0] + "/" + x[1]] = x; Y.push({ w: h, x: x }); });
    });
    Object.keys(W).forEach(function (h) { var w = W[h]; if (w.rs >= .5) w.or = w.hn / w.rs; w.gs = Object.keys(w.gn).length; w.dz = D.filter(function (x) { return x.w === h; }).length; }); return { W: W, D: D, A: A, Y: Y };
  }
  function onceki(Z, h) { for (var i = 1; i <= 4; i++) { var w = Z.W[kay(h, -i)]; if (w && w.or != null) return w.or; } return null; }
  function azalma(Z, h) { var w = Z.W[h], o = onceki(Z, h); return w && w.or != null && o != null ? o - w.or : 0; }

  /* ---------- okuyuş tarzı ---------- */
  function tarz(us) { return us && us.some(Boolean) ? '<div class="tz">' + TUS.map(function (a, i) { return us[i] ? '<span><small>' + a + "</small><b>" + TUD[us[i]] + "</b></span>" : ""; }).join("") + "</div>" : ""; }
  function tarzSec(e, us, f) {
    e.className = "tzs"; e.innerHTML = '<p class="sa">Okuyuş tarzı (isterseniz)</p>' + TUS.map(function (a, i) { return '<div role="group" aria-label="' + a + '"><span>' + a + "</span>" + [1, 2, 3].map(function (d) { return '<button type="button" data-i="' + i + '" data-d="' + d + '">' + TUD[d] + "</button>"; }).join("") + "</div>"; }).join("");
    var c = function () { [].forEach.call(e.querySelectorAll("button"), function (b) { b.setAttribute("aria-pressed", (us[b.dataset.i] || 0) === +b.dataset.d); }); };
    e.onclick = function (o) { var b = o.target.closest("button"); if (!b) return; us[b.dataset.i] = us[b.dataset.i] === +b.dataset.d ? 0 : +b.dataset.d; c(); f(); }; c();
  }

  /* ---------- parçalar ---------- */
  function kutu(s, y, alt) { return '<div class="sk"><b>' + s + "</b><span>" + y + "</span>" + (alt ? "<small>" + alt + "</small>" : "") + "</div>"; }
  function hedefH(j) { if (!j.hd) return ""; var o = Math.min(1, j.top / 10 / j.hd); return '<div class="ku hd"><p><b>Sınıfça hedefimiz</b><span>' + sayfa(j.top / 10) + " / " + j.hd + ' sayfa</span></p><div class="cb" role="img" aria-label="Hedefin yüzde ' + Math.round(o * 100) + '’i okundu"><i style="width:' + Math.max(2, o * 100) + '%"></i></div>' + (o >= 1 ? "<p>Bu haftanın hedefi tamam, mâşâallah.</p>" : "") + "</div>"; }
  function grafik(Z) {   /* haftalık sayfa başına yanlış: tek seri, değerler sütunun üstünde */
    var b = hafta(Date.now()), L = []; for (var i = SON - 1; i >= 0; i--) { var h = kay(b, -i), w = Z.W[h]; L.push([h, w ? w.or : null]); } var V = L.filter(function (x) { return x[1] != null; }); if (V.length < 2) return "";
    var m = Math.max.apply(null, V.map(function (x) { return x[1]; })) || 1; return '<h2>Sayfa başına yanlış</h2><div class="gr" role="list">' + L.map(function (x) { return '<div role="listitem" aria-label="' + ara(x[0]) + ": " + (x[1] == null ? "dinlenen okuyuş yok" : yz(x[1]) + " yanlış") + '"><em>' + (x[1] == null ? "" : yz(x[1])) + '</em><i style="height:' + (x[1] == null ? 0 : Math.max(3, x[1] / m * 92)) + 'px"></i><small>' + ara(x[0], 1) + "</small></div>"; }).join("") + "</div>";
  }

  /* ---------- sınıfın karnesi (hoca) ---------- */
  function sinif(e, R, sec) {
    var h = sec || hafta(Date.now()); e.innerHTML = '<p class="or" role="status">Açılıyor…</p>';
    R.ben({ op: "sinifKarne" }).then(function (j) { if (e.isConnected) ciz(j); }).catch(function (t) { if (!e.isConnected) return; e.innerHTML = '<p class="or" role="alert">' + esc(typeof t === "string" ? t : R.kopma()) + "</p>"; e.appendChild(R.dn("Yeniden dene", function () { sinif(e, R, h); })); });
    function ciz(j) {
      var b = hafta(Date.now()), Z = {}, T = j.T.slice().sort(function (x, y) { return x.ad.localeCompare(y.ad, "tr"); }); T.forEach(function (t) { Z[t.n] = hesap(j, t.n); });
      var w = function (t) { return Z[t.n].W[h] || { n: 0, sf: 0, dz: 0, gs: 0, tz: 0, or: null }; }, ver = function (t, k) { return t.K.some(function (x) { return x.h === h && x.k === k; }); };
      e.innerHTML = '<div class="hf"><button type="button" aria-label="Önceki hafta"' + (h <= kay(b, -11) ? " disabled" : "") + '>‹</button><b>' + hAd(h) + "<small>" + ara(h) + '</small></b><button type="button" aria-label="Sonraki hafta"' + (h >= b ? " disabled" : "") + ">›</button></div>";
      var H = e.querySelectorAll(".hf button"); H[0].onclick = function () { h = kay(h, -1); ciz(j); }; H[1].onclick = function () { h = kay(h, 1); ciz(j); };
      if (h === b) { e.insertAdjacentHTML("beforeend", hedefH(j)); hedefD(j); }
      /* takdirler: her dalda öne çıkan; beraberlikte hepsi */
      var P = { ilerleyen: function (t) { var a = azalma(Z[t.n], h); return a >= .1 ? a : 0; }, duzelten: function (t) { return w(t).dz; }, duzenli: function (t) { return w(t).gs >= 2 ? w(t).gs : 0; }, gayretli: function (t) { return w(t).sf; }, temiz: function (t) { return w(t).tz ? 1 : 0; } };
      var N = { ilerleyen: function (v) { return "sayfa başına " + yz(v) + " yanlış azaldı"; }, duzelten: function (v) { return v + " yanlışını düzeltti"; }, duzenli: function (v) { return v + " ayrı gün okudu"; }, gayretli: function (v) { return sayfa(v) + " sayfa okudu"; }, temiz: function () { return "yanlışı çıkmadı"; } };
      var S = ""; Object.keys(TK).forEach(function (k) { var m = Math.max.apply(null, T.map(P[k]).concat(0)); if (!m) return; T.filter(function (t) { return Math.abs(P[k](t) - m) < .05; }).forEach(function (t) { var v = ver(t, k); S += '<li class="tk"><span aria-hidden="true">' + TK[k][0] + "</span><span><small>" + TK[k][1] + "</small><b>" + esc(t.ad) + "</b><small>" + N[k](P[k](t)) + '</small></span><button type="button" data-n="' + t.n + '" data-k="' + k + '" aria-pressed="' + v + '">' + (v ? "✓ Verildi" : "Takdir et") + "</button></li>"; }); });
      if (S) { e.insertAdjacentHTML("beforeend", "<h2>Haftanın takdirleri</h2><p class=\"sa\">Program teklif eder, siz verirsiniz. Takdiri yalnız o talebe görür.</p><ul class=\"ls\">" + S + "</ul>");
        e.querySelector(".ls").onclick = function (o) { var q = o.target.closest("button"); if (q) takdir(R, j, q.dataset.n, h, q.dataset.k, q, function () { ciz(j); }); };
        var bos = T.filter(function (t) { return w(t).n && !t.K.some(function (x) { return x.h === h; }); }); if (bos.length && bos.length < T.length) e.insertAdjacentHTML("beforeend", '<p class="sa">Bu hafta okuyup henüz takdir almayan: ' + bos.map(function (t) { return esc(t.ad); }).join(", ") + ". Karnesini açıp siz de verebilirsiniz.</p>"); }
      e.insertAdjacentHTML("beforeend", "<h2>Talebeler</h2>"); var u = document.createElement("ul"); u.className = "ls";
      T.forEach(function (t) { var x = w(t), a = azalma(Z[t.n], h), li = document.createElement("li"), q = R.dn("<span><b>" + esc(t.ad) + "</b><small>" + (x.n ? x.n + " okuyuş · " + sayfa(x.sf) + " sayfa" + (x.dz ? " · " + x.dz + " yanlışını düzeltti" : "") : "Okuyuş göndermedi") + "</small></span>" + (a >= .1 ? '<span class="et y">İlerledi</span>' : "") + '<span aria-hidden="true">›</span>', function () { R.git("karne", t.n); }, "st"); li.appendChild(q); u.appendChild(li); });
      e.appendChild(u); e.insertAdjacentHTML("beforeend", '<p class="sa">Liste isim sırasıyladır, kimse yanlışına göre sıralanmaz. Yalnız sizin “Yanlış” dedikleriniz sayılır. Sayfa sayısı tahminîdir.</p>');
      function hedefD(j) {
        var d = document.createElement("div"); d.innerHTML = '<label class="al">Sınıfın haftalık hedefi (sayfa)<input type="number" inputmode="numeric" min="0" max="5000" value="' + (j.hd || "") + '"></label>'; d.hidden = true; var ac = R.dn(j.hd ? "Hedefi değiştir" : "Haftalık ortak hedef koy", function () { d.hidden = false; ac.hidden = true; d.querySelector("input").focus(); }, "ik");
        d.appendChild(R.dn("Kaydet", function () { var q = this, v = Math.max(0, Math.round(+d.querySelector("input").value) || 0); q.disabled = true; R.ben({ op: "sinifHedef", hd: v }).then(function () { j.hd = v; ciz(j); }).catch(function (t) { q.disabled = false; q.textContent = typeof t === "string" ? t : R.kopma(); }); })); e.appendChild(ac); e.appendChild(d);
      }
    }
  }
  function takdir(R, j, n, h, k, q, son) {
    var t = j.T.filter(function (x) { return x.n === n; })[0], v = t.K.some(function (x) { return x.h === h && x.k === k; }); q.disabled = true;
    R.ben({ op: "sinifTakdir", t: n, h: h, kd: k, kaldir: v ? 1 : 0 }).then(function () { t.K = t.K.filter(function (x) { return x.h !== h || x.k !== k; }); if (!v) t.K.push({ h: h, k: k, t: Date.now() }); son(); }).catch(function (x) { q.disabled = false; q.textContent = "Olmadı, yeniden"; });
  }

  /* ---------- bir kişinin karnesi: hocada ve talebenin kendisinde ---------- */
  function kisi(e, R, j, t, hoca) {
    var h = hafta(Date.now()), Z = hesap(j, t.n); if (!Z.W[h] && Z.W[kay(h, -1)]) h = kay(h, -1);   /* hafta yeni başladıysa geçen hafta */
    var w = Z.W[h] || { n: 0, sf: 0, dz: 0, gs: 0 }, a = azalma(Z, h), o = onceki(Z, h), K = t.K.slice().sort(function (x, y) { return x.h < y.h ? 1 : -1; });
    var s = ""; if (!hoca) s += hedefH(j);
    s += "<h2>" + hAd(h) + '</h2><div class="skl">' + kutu(w.n, "okuyuş", w.gs ? w.gs + " ayrı gün" : "") + kutu(sayfa(w.sf), "sayfa") + kutu(w.dz || 0, "düzeltilen yanlış") + "</div>";
    if (a >= .1) s += '<div class="ku"><p><b>' + (hoca ? "İlerledi" : "Mâşâallah, ilerlediniz") + ".</b> Sayfa başına yanlış " + yz(o) + " iken " + yz(w.or) + " oldu.</p></div>";
    if (K.length) s += "<h2>Takdirler</h2><ul class=\"ls\">" + K.slice(0, 8).map(function (x) { return '<li class="tk"><span aria-hidden="true">' + TK[x.k][0] + "</span><span><b>" + TK[x.k][1] + "</b><small>" + ara(x.h) + "</small></span></li>"; }).join("") + "</ul>";
    s += grafik(Z);
    /* en çok nerede: son 6 haftanın yanlışları cins cins */
    var b0 = kay(hafta(Date.now()), 1 - SON), C = {}; Z.Y.forEach(function (y) { if (y.w < b0) return; var c = cins(y.x), q = C[c] || (C[c] = { n: 0, L: [] }); q.n++; if (!q.L.some(function (m) { return m[0] === y.x[0] && m[1] === y.x[1]; })) q.L.push(y.x); }); var CL = Object.keys(C).sort(function (x, y) { return C[y].n - C[x].n; }).slice(0, 5);
    if (CL.length) { var m = C[CL[0]].n; s += "<h2>" + (hoca ? "En çok yanıldığı yerler" : "Üstünde çalışılacak yerler") + '</h2><div class="ku cn">' + CL.map(function (c) { return '<div><p><b>' + c + "</b><span>" + C[c].n + ' kez</span></p><div class="cb"><i style="width:' + C[c].n / m * 100 + '%"></i></div><p class="kw" lang="ar">' + C[c].L.slice(-4).map(function (x) { return '<span data-v="' + x[0] + "/" + x[1] + '"></span>'; }).join("") + "</p></div>"; }).join("") + '<p class="sa">Son ' + SON + " hafta.</p></div>"; }
    if (Z.D.length) s += "<h2>Düzelttikleri</h2><div class=\"ku\"><p>" + Z.D.length + ' yanlış, sonraki okuyuşta doğru okundu.</p><p class="kw" lang="ar">' + Z.D.slice(-6).reverse().map(function (x) { return '<span class="ok" data-v="' + x.x[0] + "/" + x.x[1] + '"></span>'; }).join("") + "</p></div>";
    /* tarz: her birinin son notu */
    var US = [0, 0, 0, 0]; j.G.filter(function (g) { return g.n === t.n && g.z; }).sort(function (x, y) { return x.t - y.t; }).forEach(function (g) { (g.us || []).forEach(function (u, i) { if (u) US[i] = u; }); }); if (US.some(Boolean)) s += "<h2>Okuyuş tarzı</h2>" + tarz(US) + '<p class="sa">Hocanın son verdiği notlar.</p>';
    if (!Object.keys(Z.W).length) s = (hoca ? "" : hedefH(j)) + '<p class="sa">Henüz okuyuş gönderilmedi. Hoca dinledikçe karne dolar.</p>';
    e.innerHTML = s + (hoca ? "" : '<p class="sa">Karnenizi yalnız siz ve hocanız görürsünüz.</p>');
    if (hoca) { var d = document.createElement("div"); d.innerHTML = "<h2>Takdir verin</h2><div class=\"cp\"></div>"; Object.keys(TK).forEach(function (k) { var v = t.K.some(function (x) { return x.h === h && x.k === k; }), q = R.dn(TK[k][0] + " " + TK[k][1].replace("Haftanın en", "En").replace("ilerleyeni", "ilerleyen"), function () { takdir(R, j, t.n, h, k, q, function () { kisi(e, R, j, t, hoca); }); }, ""); q.setAttribute("aria-pressed", v); d.lastChild.appendChild(q); }); e.appendChild(d); }
    kelimeler(e, R);
  }
  /* yanlış kelimelerin yazısı Kur'an dosyalarından */
  function kelimeler(e, R) {
    var L = [].slice.call(e.querySelectorAll(".kw span")), V = {}; if (!L.length) return; L.forEach(function (x) { V[x.dataset.v.split("/")[0]] = 1; x.hidden = true; });
    R.sureB().then(function (SB) { Object.keys(V).forEach(function (v) { var p = v.split(":"), s = +p[0], no = s * 1000 + +p[1], c = SB[s - 1][5], c1 = (SB[s] || [0, 0, 0, 0, 0, 30])[5];
      (function bul() { if (c > c1) return; R.cuz(c++).then(function (A) { var y = A.filter(function (x) { return x[0] === no; })[0]; if (!y) return bul(); return HPOkuyus2.ez.ayetler(y[1], y[1]).then(function (AY) { var a = AY.filter(function (x) { return x.v === v; })[0], K = a ? a.y.split(" ").filter(function (k) { return /[\u0621-\u064a\u0671-\u06d3]/.test(k); }) : []; L.forEach(function (x) { var q = x.dataset.v.split("/"); if (q[0] === v && K[q[1]]) { x.textContent = K[q[1]].replace(/[\u06d6-\u06dc]/g, ""); x.title = SB[s - 1][1] + " " + p[1]; x.hidden = false; } }); }); }).catch(function () {}); })(); }); }).catch(function () {});
  }
  window.HPKarne = { sinif: sinif, kisi: kisi, tarz: tarz, tarzSec: tarzSec };
})();
