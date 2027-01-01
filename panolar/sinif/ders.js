/* Hatim Panoları – hafızlık çizelgesi (1.1.2027, hafız yetiştiren hocanın isteği). Sayfası: panolar/sinif/ (sinif.js bunu açar) · sunucu: Hatimyeral.gs SINIF_DUZEN, sinifDersler.
   Ses yoktur: hoca dersi kendisi dinler, yanlış sayısını yazar, durumu seçer. Program yalnız sıradaki dersi bulur ve sınırı hatırlatır, karar hocanındır.
   Ders yeri: c cüz, d dönüş, e o cüzde önceden ezberlenmiş sayfa. Ezber cüzün sonundandır (düzenden değişir): e = 6 ise has 15-20, ham 14. sayfa. Otuz cüz bitince e bir ders artar, yeni dönüş başlar.
   Durum: g geçti (siyah) · k kaldı (kırmızı) · t telafi, sonradan verdi (sarı) · n gelmedi (mavi). Renge bağlı kalmasın diye kutularda ✓ K T G yazar.
   hp_sinif_bek: { <sınıf>: { "<talebe>|<gün>": ders ya da null } } internete gidememiş işaretler; gidince silinir. */
(function () {
  "use strict";
  var R, V = null, BK = "hp_sinif_bek", zm = 0, gidiyor = null, durum = "";   /* V: { s: sınıf, C: düzen, g: ilk gün, T: talebeler } */
  var D4 = { g: ["Geçti", "✓"], k: ["Kaldı", "K"], t: ["Telafi", "T"], n: ["Gelmedi", "G"] }, DL = ["g", "k", "t", "n"], HG = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, J = function () { try { return JSON.parse(LSg(BK)) || {}; } catch (e) { return {}; } }, LSs = function (v) { try { localStorage.setItem(BK, JSON.stringify(v)); } catch (e) {} };
  /* günler "2027-01-01" yazısıdır; hesap öğle saatiyle yapılır ki saat farkı gün atlatmasın */
  var tr = function (g) { var p = g.split("-"); return new Date(+p[0], p[1] - 1, +p[2], 12); }, gs = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var bugun = function () { return gs(new Date()); }, ek = function (g, n) { var d = tr(g); d.setDate(d.getDate() + n); return gs(d); }, uz = function (g, o) { return tr(g).toLocaleDateString("tr-TR", o || { day: "numeric", month: "long" }); };
  var pzt = function (g) { return ek(g, -((tr(g).getDay() + 6) % 7)); }, $ = function (i) { return document.getElementById(i); };
  /* "Ahmet Misal" → "Ahmet Misal’in" */
  function nin(ad) { var m = ad.toLocaleLowerCase("tr").match(/[aeıioöuüâîû]/g), s = m ? m[m.length - 1] : "i", u = /[aıâ]/.test(s) ? "ın" : /[ouû]/.test(s) ? "un" : /[öü]/.test(s) ? "ün" : "in"; return ad + "’" + (/[aeıioöuüâîû]$/i.test(ad) ? "n" : "") + u; }

  /* ders günleri: pazar ders yok (düzenden değişir), hoca acil tatilde bir günü bütün sınıf için kapatır (V.X); dönüş otuz ders günüdür, hafta altı ders */
  var tatil = function (g) { return V.C.tt.indexOf(tr(g).getDay()) >= 0 || V.X[g] != null; }, dersGun = function (g, n) { do g = ek(g, n); while (tatil(g)); return g; };
  function donusSonu(t) { var g = bugun(), p = yeri(t, g), r = t.D[g]; if (!p) return ""; if (r || tatil(g)) { g = dersGun(g, 1); p = yeri(t, g); } for (var n = p.c; n < 30; n++) g = dersGun(g, 1); return p.d + ". dönüşün son dersi, aksama olmazsa: " + uz(g); }

  /* ---------- kayıt ---------- */
  function uygula(T) { var B = J()[R.sinif()] || {}; T.forEach(function (t) { Object.keys(B).forEach(function (k) { var p = k.split("|"); if (p[0] === t.n) { if (B[k]) t.D[p[1]] = B[k]; else delete t.D[p[1]]; } }); }); return T; }
  function al(g) { var s = R.sinif(); return R.ben({ op: "sinifDersler", g: g || "" }).then(function (j) { V = { s: s, C: j.C, X: j.X || {}, g: j.g, T: uygula(j.T).sort(function (a, b) { return a.ad.localeCompare(b.ad, "tr"); }) }; if (Object.keys(J()[s] || {}).length) yolla(); return V; }); }
  function lazim(f) { if (V && V.s === R.sinif()) return f(); R.bekle(); al().then(f).catch(function (h) { R.olmadi(h, function () { lazim(f); }); }); }
  function kisi(n) { return V.T.filter(function (t) { return t.n === n; })[0]; }
  /* harita ve veli bilgisi talebenin bütün kaydını ister */
  function tam(n, f) { lazim(function () { var t = kisi(n); if (!t) return R.ana(); if (t.tam) return f(t); R.bekle(t.ad); R.ben({ op: "sinifDersler", t: n }).then(function (j) { if (!j.T[0]) return R.ana(); t.D = uygula(j.T)[0].D; t.tam = 1; f(t); }).catch(function (h) { R.olmadi(h, function () { tam(n, f); }); }); }); }
  function koy(t, g, r) { if (r && (r.h[0] || r.s[0] || r.h[1] || r.s[1] || r.p && r.p.length)) t.D[g] = r; else { delete t.D[g]; r = null; } var B = J(), s = R.sinif(); (B[s] = B[s] || {})[t.n + "|" + g] = r; LSs(B); durumYaz("Kaydediliyor…"); clearTimeout(zm); zm = setTimeout(yolla, 700); }
  function durumYaz(y) { durum = y; var e = $("kyt"); if (e) e.textContent = y; }
  function yolla() {
    clearTimeout(zm); if (gidiyor) return gidiyor.then(function () { if (Object.keys(J()[R.sinif()] || {}).length) return yolla(); }); var s = R.sinif(), B = J()[s] || {}, K = Object.keys(B).slice(0, 300); if (!K.length) return Promise.resolve();
    gidiyor = R.ben({ op: "sinifIsaret", L: K.map(function (k) { var p = k.split("|"); return { t: p[0], g: p[1], r: B[k] }; }) }).then(function () {
      var Y = J(), z = Y[s] || {}; K.forEach(function (k) { if (JSON.stringify(z[k]) === JSON.stringify(B[k])) delete z[k]; }); if (Object.keys(z).length) Y[s] = z; else delete Y[s]; LSs(Y); gidiyor = null; if (!Y[s]) durumYaz("Kaydedildi"); else zm = setTimeout(yolla, 300);
    }, function () { gidiyor = null; durumYaz("İnternete gidemedi. İşaretler telefonda duruyor, bağlantı gelince kendiliğinden gönderilir."); clearTimeout(zm); zm = setTimeout(yolla, 30000); }); return gidiyor;
  }
  addEventListener("online", function () { if (R && V && V.s === R.sinif()) yolla(); }); document.addEventListener("visibilitychange", function () { if (document.hidden && R && V && V.s === R.sinif()) yolla(); });

  /* ---------- sıradaki ders ---------- */
  function sonra(t, r) {   /* r dersinden sonra gelen */
    var q = t.yer && t.yer.q || 0, kal = /[kn]/.test(r.h[0] + r.s[0]); if (kal && !V.C.il) return { c: r.c, d: r.d, e: r.e, q: q };
    return r.c < 30 ? { c: r.c + 1, d: r.d, e: r.e, q: q } : { c: 1, d: r.d + 1, e: Math.min(20, r.e + (r.q || V.C.q)), q: q };
  }
  function yeri(t, g) {
    if (t.D[g]) return t.D[g]; var s = Object.keys(t.D).filter(function (x) { return x < g; }).sort().pop(), y = t.yer;
    return s && !(y && y.g > s && y.g <= g) ? sonra(t, t.D[s]) : y || null;
  }
  function ders(p) {   /* → { h: [ilk, son] | null, s: [ilk, son] | null } */
    var q = p.q || V.C.q, e = p.e, n = V.C.sn ? Math.min(V.C.sn, e) : e, S = V.C.sr === "son";
    return { h: e >= 20 ? null : S ? [Math.max(1, 21 - e - q), 20 - e] : [e + 1, Math.min(20, e + q)], s: !e ? null : S ? [21 - e, 20 - e + n] : [e - n + 1, e] };
  }
  var ara = function (a) { return (a[1] > a[0] ? a[0] + "-" + a[1] : a[0]) + ". sayfa"; }, yy = function (p) { return p ? p.c + ". cüz · " + p.d + ". dönüş" : "Dersinin yeri yazılmadı"; };
  function dersY(p) { var d = ders(p); return [d.h && "Ham " + ara(d.h), d.s && "has " + ara(d.s)].filter(Boolean).join(", ").replace(/^has/, "Has"); }
  function telafiler(t, g) { return !V.C.il ? [] : Object.keys(t.D).filter(function (x) { return x < g && x >= ek(g, -40) && /[kn]/.test(t.D[x].h[0] + t.D[x].s[0]); }).sort().reverse(); }
  var kal = function (r, k) { return r[k][0] === "k" || r[k][0] === "n"; };
  function telafiY(t, x) { var r = t.D[x], d = ders(r), a = kal(r, "h") && d.h, b = kal(r, "s") && d.s; return [r.c + ". cüz, " + [a && "ham " + ara(a), b && "has " + ara(b)].filter(Boolean).join(", "), uz(x) + (r.i ? ", izinli" : r.h[0] === "n" || r.s[0] === "n" ? ", gelmedi" : ", kaldı")]; }

  /* ---------- Bugün ---------- */
  var gun = null, acikTatil = 0;
  function gezgin(ic, ust, alt, geri, ileri) { var d = document.createElement("div"); d.className = "hf"; var a = R.dn("‹", geri, ""), b = R.dn("›", ileri, ""), o = document.createElement("b"); a.setAttribute("aria-label", "Önceki"); b.setAttribute("aria-label", "Sonraki"); b.disabled = !ileri; o.innerHTML = R.esc(ust) + "<small>" + R.esc(alt) + "</small>"; d.appendChild(a); d.appendChild(o); d.appendChild(b); ic.appendChild(d); }
  var kutu = function (k, p, ad, r) { var y = k && k !== "-" ? adK(r, p) : ""; return k === "-" ? '<span class="ds yk">yok</span>' : '<button type="button" data-p="' + p + '" aria-label="' + R.esc(ad) + (p === "h" ? " ham: " : " has: ") + (y || "işaretlenmedi") + '" class="ds ' + (k ? "d" + k : "d0") + '">' + (y || "İşaretle") + "</button>"; }, acikK = null, geriAl = null;
  function yeniDers(t, g) { var r = t.D[g], p = r || yeri(t, g); r = r ? JSON.parse(JSON.stringify(r)) : { c: p.c, d: p.d, e: p.e, q: p.q || V.C.q, h: ["", 0], s: ["", 0] }; r.p = r.p || []; return r; }
  /* gelmeyen iki dersi de vermemiştir: öbürü boşsa o da gelmedi olur */
  function durumKoy(r, d, k, x) { var b = k === "h" ? "s" : "h"; r[k] = r[k][0] === x ? ["", r[k][1]] : [x, r[k][1]]; if (x === "n" && r[k][0] && !r[b][0] && d[b]) r[b] = ["n", 0]; if (r.h[0] !== "n" && r.s[0] !== "n") { delete r.i; delete r.yk; } }
  function izinKoy(r, d) { var v = r.i; ["h", "s"].forEach(function (k) { if (d[k]) r[k] = v ? ["", 0] : ["n", 0]; }); r.p = []; if (v) delete r.i; else r.i = 1; }   /* izinli: mazeretli gelmedi, iki ders için birden */
  var harf = function (r, k) { return r[k][0] === "n" && r.i ? "İ" : D4[r[k][0]][1]; }, adK = function (r, k) { return r[k][0] === "n" && r.i ? "İzinli" : D4[r[k][0]][0]; };
  function bugunCiz(ic) {
    var B = bugun(); if (!gun || gun > B) gun = B; if (!V.T.length) return bos(ic); var ciz = function () { ic.innerHTML = ""; bugunCiz(ic); };
    gezgin(ic, gun === B ? "Bugün" : gun === ek(B, -1) ? "Dün" : uz(gun, { weekday: "long" }), uz(gun, gun > ek(B, -2) ? { day: "numeric", month: "long", weekday: "long" } : undefined), function () { gun = dersGun(gun, -1); acikTatil = 0; if (gun < V.g) al(ek(gun, -40)).then(ciz, R.hata); else ciz(); }, gun < B ? function () { gun = dersGun(gun, 1); if (gun > B) gun = B; acikTatil = 0; ciz(); } : null);
    if (tatil(gun) && !acikTatil && !V.T.some(function (t) { return t.D[gun]; })) { ic.insertAdjacentHTML("beforeend", '<div class="ku"><p><b>' + uz(gun, { weekday: "long" }) + " günü ders yok" + (V.X[gun] ? ": " + R.esc(V.X[gun]) : "") + ".</b></p><p>Çizelgede eksik sayılmaz, sıra ertesi ders gününden devam eder.</p></div>"); ic.lastChild.appendChild(V.X[gun] != null ? R.dn("Ders var, geri al", function () { tatilYaz(this, 0, ciz); }, "ik") : R.dn("Yine de ders işaretle", function () { acikTatil = 1; ciz(); }, "ik")); return; }
    var S = { g: 0, k: 0, t: 0, n: 0 }, ek0 = 0, L = V.T.map(function (t) { var p = yeri(t, gun), r = t.D[gun], d = p && ders(p), h = d && (d.h ? r ? r.h[0] : "" : "-"), s = d && (d.s ? r ? r.s[0] : "" : "-"); if (d) { if (S[h] != null) S[h]++; if (S[s] != null) S[s]++; if (h === "" || s === "") ek0++; } return [t, p, h, s]; });
    ic.insertAdjacentHTML("beforeend", '<div class="sk4">' + DL.map(function (k) { return '<div class="d' + k + '"><b>' + S[k] + "</b>" + D4[k][0] + "</div>"; }).join("") + '</div><p class="sa">' + (ayni(L) ? "<b>Bugünün dersi: " + ayni(L) + ".</b> ".replace("Bugünün", gun === B ? "Bugünün" : "Günün") : "") + (ek0 ? ek0 + " talebenin dersi daha işaretlenmedi." : "Bütün dersler işaretlendi.") + '</p><div id="hg"></div><div class="tb"><div class="s bs"><span>Talebe</span><span>Ham</span><span>Has</span></div></div>');
    var tb = ic.querySelector(".tb"); L.forEach(function (x) {
      var t = x[0], b = document.createElement("div"); b.className = "s"; b.innerHTML = '<button type="button" class="ad"><b>' + R.esc(t.ad) + "</b><small>" + (x[1] ? yy(x[1]) : "Dersinin yerini yazın") + " ›</small></button>" + (x[1] ? kutu(x[2], "h", t.ad, t.D[gun]) + kutu(x[3], "s", t.ad, t.D[gun]) : ""); tb.appendChild(b);
      b.onclick = function (e) { var o = e.target.closest("button"), k = o && o.dataset.p; if (!o) return; if (!k) return R.git(x[1] ? "ders" : "yer", { t: t.n, g: gun }); acikK = acikK === t.n + k ? null : t.n + k; geriAl = null; ciz(); };
      ["h", "s"].forEach(function (k) { if (acikK !== t.n + k) return; var s = document.createElement("div"), v = t.D[gun] && t.D[gun][k][0]; s.className = "d4 ic4"; s.setAttribute("role", "group"); s.setAttribute("aria-label", t.ad + (k === "h" ? " ham" : " has")); DL.forEach(function (y) { var z = R.dn(D4[y][0], function () { var r = yeniDers(t, gun); durumKoy(r, ders(r), k, y); koy(t, gun, r); acikK = null; ciz(); }, "d" + y); z.setAttribute("aria-pressed", v === y); s.appendChild(z); }); var iz = R.dn("İzinli (gelmedi, mazereti var)", function () { var r = yeniDers(t, gun); izinKoy(r, ders(r)); koy(t, gun, r); acikK = null; ciz(); }, "izn"); iz.setAttribute("aria-pressed", !!(t.D[gun] && t.D[gun].i)); s.appendChild(iz); tb.appendChild(s); });
    });
    var hg = ic.querySelector("#hg"); if (geriAl && geriAl.g === gun) hg.appendChild(R.dn("Geri al", function () { geriAl.L.forEach(function (x) { koy(x[0], gun, x[1]); }); geriAl = null; ciz(); }, "ik")); else if (ek0 > 1) hg.appendChild(R.dn("Kalanların hepsi geçti (" + ek0 + ")", function () { var Y = []; L.forEach(function (x) { if (x[2] !== "" && x[3] !== "" || !x[1]) return; var t = x[0]; Y.push([t, t.D[gun] ? JSON.parse(JSON.stringify(t.D[gun])) : null]); var r = yeniDers(t, gun), d = ders(r); ["h", "s"].forEach(function (k) { if (d[k] && !r[k][0]) r[k][0] = "g"; }); koy(t, gun, r); }); geriAl = { g: gun, L: Y }; acikK = null; ciz(); }, "ik"));
    ic.insertAdjacentHTML("beforeend", '<p class="sa"><b>Ham:</b> yeni ezberlenen sayfa. <b>Has:</b> o cüzün önceden ezberlenen sayfaları.</p><p class="sa" id="kyt" role="status">' + R.esc(durum) + "</p>");
    if (!tatil(gun) && !V.T.some(function (t) { return t.D[gun]; })) ic.appendChild(R.dn(gun === B ? "Bugün ders yok (bütün sınıf)" : "Bu gün ders yapılmadı (bütün sınıf)", function () {
      var f = document.createElement("div"); f.className = "ku"; f.innerHTML = '<label class="al">Ders neden yok? (isterseniz)<input maxlength="30" placeholder="Kar tatili"></label><p class="sa">Bütün sınıf içindir. Kimseye eksik yazılmaz, sıra ertesi ders gününden devam eder.</p>'; f.appendChild(R.dn("Ders yok, kaydet", function () { tatilYaz(this, 1, ciz, f.querySelector("input").value); })); this.replaceWith(f); f.scrollIntoView({ block: "center" });
    }, "ik"));
  }
  function tatilYaz(b, v, f, y) { b.disabled = true; R.ben({ op: "sinifTatil", g: gun, v: v, y: y || "" }).then(function (j) { V.X = j.X; acikTatil = 0; f(); }).catch(function (h) { b.disabled = false; R.hata(h); }); }
  /* bütün sınıf aynı dersteyse o ders (hocanın kâğıt çizelgesinde de öyle) */
  function ayni(L) { var A = {}; L.forEach(function (x) { if (x[1]) A[x[1].c + ". cüz, " + dersY(x[1]).replace(/^H/, "h")] = 1; }); var K = Object.keys(A); return L.length > 1 && K.length === 1 ? K[0] : ""; }
  function bos(ic) { ic.insertAdjacentHTML("beforeend", '<div class="ku"><p><b>Önce talebelerinizi ekleyin.</b></p><p>Yalnız isimleri yeter. Talebede telefon olması gerekmez, çizelgeyi siz doldurursunuz.</p></div>'); ic.lastChild.appendChild(R.dn("Talebe ekle", function () { R.git("ekle"); })); }

  /* ---------- bir talebenin dersi ---------- */
  function dersEkran(v) { lazim(function () {
    var t = kisi(v.t), g = v.g, B = bugun(); if (!t) return R.ana(); var p = yeri(t, g); if (!p) return R.git("yer", v, 1);
    var d = ders(p), r = yeniDers(t, g);
    R.yaz(t.ad, p.d + ". dönüş · " + p.c + ". cüz", "<h2>" + (g === B ? "Bugünkü dersi" : uz(g, { day: "numeric", month: "long", weekday: "long" })) + '</h2><div id="dk"></div><p class="sa" id="kyt" role="status"></p>');
    var kart = function (k, ad, a, sn) {
      var e = document.createElement("div"); e.className = "ders"; $("dk").appendChild(e);
      e.innerHTML = "<p><b>" + ad + ": " + p.c + ". cüz, " + ara(a) + '</b><small></small></p><div class="ya"><span>Yanlış sayısı</span><button type="button" aria-label="' + ad + ' yanlışını azalt">−</button><b aria-live="polite"></b><button type="button" aria-label="' + ad + ' yanlışını artır">+</button></div>' + (k === "s" && a[1] > a[0] ? '<div class="sy" hidden><small>Hangi sayfalarda? (isterseniz)</small><div></div></div>' : "") + '<div class="d4" role="group" aria-label="' + ad + ' durumu">' + DL.map(function (x) { return '<button type="button" class="d' + x + '" data-k="' + x + '">' + D4[x][0] + "</button>"; }).join("") + "</div>";
      var bt = e.querySelectorAll(".ya button"), sy = e.querySelector(".sy"); if (sy) for (var i = a[0]; i <= a[1]; i++) sy.lastChild.insertAdjacentHTML("beforeend", '<button type="button" data-p="' + i + '">' + i + "</button>");
      var ciz = function () {
        var n = r[k][1], st = r[k][0]; e.querySelector(".ya b").textContent = n; bt[0].disabled = !n; e.querySelector("small").textContent = n >= sn ? n + " yanlış oldu, sınırınıza göre kalır" : sn + " yanlışta kalır";
        [].forEach.call(e.querySelectorAll(".d4 button"), function (b) { b.setAttribute("aria-pressed", b.dataset.k === st); b.classList.toggle("tkl", !st && n > 0 && b.dataset.k === (n >= sn ? "k" : "g")); });
        if (sy) { sy.hidden = !n && !r.p.length; [].forEach.call(sy.lastChild.children, function (b) { b.setAttribute("aria-pressed", r.p.indexOf(+b.dataset.p) >= 0); }); }
      }; e._c = ciz; var kaydet = function () { koy(t, g, JSON.parse(JSON.stringify(r))); [].forEach.call($("dk").children, function (x) { x._c(); }); };
      bt[0].onclick = function () { r[k][1] = Math.max(0, r[k][1] - 1); if (k === "s") while (r.p.length > r[k][1]) r.p.pop(); kaydet(); }; bt[1].onclick = function () { r[k][1] = Math.min(99, r[k][1] + 1); kaydet(); };
      e.onclick = function (o) { var b = o.target.closest("button"); if (!b) return; if (b.dataset.k) { durumKoy(r, d, k, b.dataset.k); kaydet(); } else if (b.dataset.p) { var q = r.p.indexOf(+b.dataset.p); if (q < 0) r.p.push(+b.dataset.p); else r.p.splice(q, 1); r[k][1] = Math.max(r[k][1], r.p.length); kaydet(); } }; ciz();
    };
    R.html('<p class="ht" role="alert"></p>'); var iz = R.dn("İzinli (gelmedi, mazereti var)", function () { izinKoy(r, d); koy(t, g, JSON.parse(JSON.stringify(r))); [].forEach.call($("dk").children, function (x) { if (x._c) x._c(); }); }, "ik izn");
    if (d.h) kart("h", "Ham", d.h, V.C.hm); if (d.s) kart("s", "Has", d.s, V.C.hs); iz._c = function () { iz.setAttribute("aria-pressed", !!r.i); }; iz._c(); $("dk").appendChild(iz);
    var i = V.T.indexOf(t), N = V.T.slice(i + 1).concat(V.T.slice(0, i)).filter(function (x) { var y = yeri(x, g); if (!y) return true; var z = ders(y), w = x.D[g]; return z.h && !(w && w.h[0]) || z.s && !(w && w.s[0]); })[0];
    if (N) R.ekle(R.dn("Sıradaki talebe: " + R.esc(N.ad), function () { R.git(yeri(N, g) ? "ders" : "yer", { t: N.n, g: g }, 1); })); else R.ekle(R.dn("Listeye dön", function () { history.back(); }));
    R.ekle(R.dn("Bu dersin yerini değiştir", function () { R.git("yer", { t: t.n, g: g }); }, "ik"));
    var TL = telafiler(t, g).slice(0, 8); if (TL.length) {
      R.html("<h2>Telafisi olanlar</h2>"); var u = R.html('<ul class="ls"></ul>');
      TL.forEach(function (x) { var eski = JSON.stringify(t.D[x]), y = telafiY(t, x), li = document.createElement("li"), b; li.className = "sr2"; li.innerHTML = "<span>" + y[0] + "<small>" + y[1] + "</small></span>"; b = R.dn("Telafi verdi", function () { if (b._v) { koy(t, x, JSON.parse(eski)); b._v = 0; b.textContent = "Telafi verdi"; } else { var z = JSON.parse(eski); if (yokla(z) === "−" || yokla(z) === "İ") z.yk = 1; ["h", "s"].forEach(function (k) { if (kal(z, k)) z[k] = ["t", z[k][1], B]; }); koy(t, x, z); b._v = 1; b.textContent = "✓ Geri al"; } b.setAttribute("aria-pressed", !!b._v); }, ""); li.appendChild(b); u.appendChild(li); });
    }
    if (g === B) { var s = sonra(t, r); R.html("<h2>Sıradaki dersi</h2>"); R.html('<ul class="ls"><li class="sr2"><span>' + s.c + ". cüz" + (s.d !== p.d ? ", " + s.d + ". dönüş" : "") + "<small>" + dersY(s) + "</small></span></li></ul>"); }
    R.ekle(R.dn("Ezber haritası ve bilgileri", function () { R.git("talebe", t.n); }, "ik"));
  }); }

  /* ---------- dersin yeri ---------- */
  var sec = function (id, L, v) { return '<select id="' + id + '">' + L.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === v ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>"; }, dizi = function (a, b, f) { var L = []; for (; a <= b; a++) L.push([a, f(a)]); return L; };
  function yerEkran(v) { lazim(function () {
    var t = kisi(v.t), B = bugun(), g = v.g || B; if (!t) return R.ana(); var p = yeri(t, g), y = p || { c: 1, d: 1, e: 0 }, S = V.C.sr === "son", q0 = t.yer && t.yer.q || 0, sf = y.e >= 20 ? 0 : S ? 20 - y.e : y.e + 1;
    R.yaz(t.ad, "Dersinin yeri", "<p>" + (g === B ? "Bugün" : uz(g)) + " hangi dersi veriyor? Sonrakiler kendiliğinden ilerler.</p>" + '<div class="yan"><label class="al">Cüz' + sec("yc", dizi(1, 30, function (n) { return n + ". cüz"; }), y.c) + '</label><label class="al">Kaçıncı dönüş' + sec("yd", dizi(1, 40, function (n) { return n + ". dönüş"; }), y.d) + '</label></div><label class="al">Ham (yeni ezber)' + sec("yh", dizi(1, 20, function (n) { return n + ". sayfa"; }).concat([[0, "Yok, yalnız has veriyor"]]), sf) + '</label><label class="al">Bir derste kaç sayfa ham?' + sec("yq", [[0, "Sınıfın düzeni (" + V.C.q + " sayfa)"]].concat(dizi(1, 5, function (n) { return n + " sayfa"; })), q0) + '</label>' + (!p && V.T.filter(function (x) { return !yeri(x, g); }).length > 1 ? '<label class="on"><input type="checkbox" id="yt" checked><span>Bütün sınıf aynı yerde, yeri yazılmamış öbür talebelere de uygula</span></label>' : "") + '<p class="ku" id="yo" role="status"></p><p class="ht" role="alert"></p>');
    var oku = function () { var s = +$("yh").value; return { c: +$("yc").value, d: +$("yd").value, e: !s ? 20 : S ? 20 - s : s - 1, q: +$("yq").value }; }, yz = function () { $("yo").textContent = dersY(oku()) + "."; }, don = function () { var e = Math.min(20, ($("yd").value - 1) * (+$("yq").value || V.C.q)); $("yh").value = e >= 20 ? 0 : S ? 20 - e : e + 1; yz(); };
    $("yd").onchange = don; $("yh").onchange = $("yc").onchange = yz; $("yq").onchange = p ? yz : don; yz();
    var N = p ? null : V.T.filter(function (x) { return x !== t && !yeri(x, g); })[0];
    R.ekle(R.dn("Kaydet", function () { var b = this, o = oku(), he = $("yt") && $("yt").checked; b.disabled = true; yolla().then(function () { return R.ben({ op: "sinifYer", t: t.n, g: g, yer: o, hepsi: he ? 1 : 0 }); }).then(function (j) { if (he) { V.T.forEach(function (x) { if (!x.yer && !Object.keys(x.D).length) x.yer = Object.assign({}, j.yer); }); N = null; } t.yer = j.yer; var k = t.D[g]; if (k) { k.c = o.c; k.d = o.d; k.e = o.e; k.q = o.q; } if (N) R.git("yer", { t: N.n, g: g }, 1); else history.back(); }).catch(function (h) { b.disabled = false; R.hata(h); }); }));
  }); }

  /* ---------- talebe ekleme, ismi, düzen ---------- */
  function ekleEkran() { lazim(function () {
    R.yaz("Talebe ekle", "", '<label class="al">İsimleri (her satıra bir talebe)<textarea id="tl" rows="8" maxlength="3000" autocapitalize="words" spellcheck="false"></textarea></label><p class="sa">Yalnız isim yazın. Telefon, doğum tarihi gibi bilgiler istenmez. Bu isimleri ve dersleri uygulamada yalnız siz görürsünüz. Velilerine bu kaydı tuttuğunuzu bir kere haber verin.</p><p class="ht" role="alert"></p>');
    R.ekle(R.dn("Ekle", function () { var b = this, L = $("tl").value.split(/[\n,;]+/).map(function (x) { return x.replace(/^\s*\d+[.)-]?\s*/, "").trim(); }).filter(function (x) { return x.length > 1; }); if (!L.length) return R.hata("En az bir isim yazın."); b.disabled = true; R.ben({ op: "sinifEkle", L: L }).then(function (j) { return al().then(function () { R.yeni(); R.git("yer", { t: j.N[0], g: bugun() }, 1); }); }).catch(function (h) { b.disabled = false; R.hata(h); }); }));
  }); }
  function adEkran(n) { lazim(function () { var t = kisi(n); if (!t) return R.ana(); R.yaz("İsmini düzelt", t.ad, '<label class="al">Adı ve soyadı<input id="ta" maxlength="50" autocapitalize="words"></label><p class="ht" role="alert"></p>'); $("ta").value = t.ad; R.ekle(R.dn("Kaydet", function () { var b = this; b.disabled = true; R.ben({ op: "sinifAd", t: n, ad: $("ta").value }).then(al).then(function () { R.yeni(); history.back(); }).catch(function (h) { b.disabled = false; R.hata(h); }); })); }); }
  function duzenEkran() { lazim(function () {
    var C = V.C, sy = function (n) { return n + " sayfa"; }, yn = function (n) { return n + ". yanlışta"; }, o = function (ad, L, v) { return "<fieldset><legend>" + ad[0] + '</legend><div class="cp" data-a="' + ad[1] + '">' + L.map(function (x) { return '<button type="button" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + "</button>"; }).join("") + "</div></fieldset>"; };
    R.yaz("Hafızlık düzeni", "Bütün sınıf için", '<div id="dz">' + o(["Ezber cüzün neresinden?", "sr"], [["son", "Sonundan"], ["bas", "Başından"]], C.sr) + '<label class="al">Bir derste ham (yeni ezber)' + sec("zq", dizi(1, 5, sy), C.q) + '</label><label class="al">Bir derste has' + sec("zsn", [[0, "O cüzün ezberlenmiş bütün sayfaları"]].concat(dizi(1, 19, function (n) { return "En son ezberlenen " + n + " sayfa"; })), C.sn) + '</label><div class="yan"><label class="al">Ham kaçta kalır?' + sec("zhm", dizi(1, 10, yn), C.hm) + '</label><label class="al">Has kaçta kalır?' + sec("zhs", dizi(1, 10, yn), C.hs) + "</label></div>" + '<fieldset><legend>Ders olmayan günler</legend><div class="cp" id="ztt">' + [1, 2, 3, 4, 5, 6, 0].map(function (n) { return '<button type="button" data-v="' + n + '" aria-pressed="' + (C.tt.indexOf(n) >= 0) + '">' + HG[(n + 6) % 7] + "</button>"; }).join("") + "</div></fieldset>" + o(["Kalan ya da gelmeyen ertesi gün ne verir?", "il"], [[1, "Sıradaki cüzü, kalanı telafi eder"], [0, "Aynı dersi"]], C.il) + '</div><p class="sa">Her ders günü sıradaki cüzden ham verilir, otuz ders gününde otuz cüz dolaşılır (haftada altı derste beş hafta). Sonra yeni dönüş başlar: ham sıradaki sayfaya geçer, has o kadar artar. Bir talebenin dersini “Bu dersin yerini değiştir” ile ayrıca değiştirebilirsiniz. Program yalnız hatırlatır, geçti ya da kaldı kararı sizindir.</p><p class="ht" role="alert"></p>');
    var Y = { sr: C.sr, il: C.il, tt: C.tt.slice() }; $("dz").onclick = function (e) { var b = e.target.closest(".cp button"); if (!b) return; if (b.parentNode.id === "ztt") { var n = +b.dataset.v, i = Y.tt.indexOf(n); if (i >= 0) Y.tt.splice(i, 1); else if (Y.tt.length < 6) Y.tt.push(n); b.setAttribute("aria-pressed", Y.tt.indexOf(n) >= 0); return; } var a = b.parentNode.dataset.a; Y[a] = a === "il" ? +b.dataset.v : b.dataset.v; [].forEach.call(b.parentNode.children, function (x) { x.setAttribute("aria-pressed", x === b); }); };
    R.ekle(R.dn("Kaydet", function () { var b = this; b.disabled = true; R.ben({ op: "sinifDuzen", C: { sr: Y.sr, il: Y.il, tt: Y.tt, q: +$("zq").value, sn: +$("zsn").value, hm: +$("zhm").value, hs: +$("zhs").value } }).then(function (j) { V.C = j.C; history.back(); }).catch(function (h) { b.disabled = false; R.hata(h); }); }));
  }); }

  /* ---------- çizelge ---------- */
  var cz = { a: "h", g: null };   /* a: h hafta | a ay · g: içindeki bir gün */
  function aralik(a, g) { if (a === "h") { var p = pzt(g); return [p, ek(p, 6)]; } var d = tr(g); return [gs(new Date(d.getFullYear(), d.getMonth(), 1, 12)), gs(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12))]; }
  function aralikY(a, A) { if (a === "h") A = [tatil(A[0]) ? dersGun(A[0], 1) : A[0], tatil(A[1]) ? dersGun(A[1], -1) : A[1]]; return a !== "h" ? uz(A[0], { month: "long", year: "numeric" }) : uz(A[0], A[0].slice(0, 7) === A[1].slice(0, 7) ? { day: "numeric" } : undefined) + " - " + uz(A[1]); }
  function aralikU(a, A) { var B = bugun(); return A[0] <= B && A[1] >= B ? a === "h" ? "Bu hafta" : "Bu ay" : a === "h" ? A[1] === ek(pzt(B), -1) ? "Geçen hafta" : "Hafta" : A[1] === ek(aralik("a", B)[0], -1) ? "Geçen ay" : "Ay"; }
  function kay(a, g, n) { if (a === "h") return ek(g, 7 * n); var d = tr(g); return gs(new Date(d.getFullYear(), d.getMonth() + n, 1, 12)); }
  function kisaAd() { var S = {}; V.T.forEach(function (t) { var k = t.ad.split(" ")[0]; S[k] = (S[k] || 0) + 1; }); return function (t) { var p = t.ad.split(" "); return S[p[0]] > 1 && p[1] ? p[0] + " " + p[p.length - 1].charAt(0) + "." : p[0]; }; }
  function cizelgeCiz(ic) {
    if (!V.T.length) return bos(ic); var B = bugun(); cz.g = cz.g || B; var A = aralik(cz.a, cz.g), ciz = function () { ic.innerHTML = ""; cizelgeCiz(ic); };
    if (A[0] < V.g) { ic.innerHTML = '<p class="or" role="status">Açılıyor…</p>'; return al(A[0]).then(ciz, function (h) { cz.g = B; ic.innerHTML = ""; cizelgeCiz(ic); R.hata(h); }); }
    var c = document.createElement("div"); c.className = "cp yp"; [["h", "Haftalık"], ["a", "Aylık"], ["y", "Yoklama"]].forEach(function (x) { var b = R.dn(x[1], function () { cz.a = x[0]; ciz(); }, ""); b.setAttribute("aria-pressed", cz.a === x[0]); c.appendChild(b); }); ic.appendChild(c);
    gezgin(ic, aralikU(cz.a, A), aralikY(cz.a, A), function () { cz.g = kay(cz.a, cz.g, -1); ciz(); }, A[1] < B ? function () { cz.g = kay(cz.a, cz.g, 1); ciz(); } : null);
    var G = [], g = A[0], ka = kisaAd(); for (; g <= A[1]; g = ek(g, 1)) if (!tatil(g) || V.T.some(function (t) { return t.D[g]; })) G.push(g); if (cz.a === "y") return yoklama(ic, A, ka); var hc = function (r, p) { var k = r && r[p][0]; return '<i class="' + (k ? "d" + k : "dx") + '">' + (k ? harf(r, p) : "") + "</i>"; };
    ic.insertAdjacentHTML("beforeend", '<h2 class="yaz">' + R.esc(R.ad()) + " · " + aralikY(cz.a, A) + '</h2><div class="cw"><table class="cz ' + (cz.a === "a" ? "ay" : "hf7") + '"><thead><tr><th scope="col">Talebe</th>' + G.map(function (x) { return '<th scope="col"' + (x === B ? ' class="bg"' : "") + ">" + HG[(tr(x).getDay() + 6) % 7] + "<br>" + tr(x).getDate() + "</th>"; }).join("") + "</tr>" + cuzSat(G) + "</thead><tbody>" + V.T.map(function (t) { return '<tr><th scope="row">' + R.esc(ka(t)) + "</th>" + G.map(function (x) { var r = t.D[x], y = r ? "Ham " + (r.h[0] ? D4[r.h[0]][0] : "yok") + ", has " + (r.s[0] ? D4[r.s[0]][0] : "yok") : ""; return "<td" + (y ? ' aria-label="' + y + '"' : "") + "><div>" + hc(r, "h") + hc(r, "s") + "</div></td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>" + lejant(0) + '<p class="sa">Her günde ' + (cz.a === "a" ? "üstteki kutu ham, alttaki has." : "soldaki kutu ham, sağdaki has.") + tatilY(A) + "</p>");
    var i = document.createElement("div"); i.className = "ikl yp"; i.appendChild(R.dn("Yazdır", function () { if (cz.a === "h") kagit(ic, A); yazdir(1); }, "ik")); i.appendChild(R.dn("Resim olarak paylaş", function () { resimCizelge(G, A, ka); }, "ik")); ic.appendChild(i);
    if (cz.a === "a" && A[1] >= B) { var w = ic.querySelector(".cw"), th = ic.querySelector("th.bg"); if (th) w.scrollLeft = th.offsetLeft - w.clientWidth * .7; }
  }
  function cuzSat(G) { var v = 0, L = G.map(function (g) { var A = {}; V.T.forEach(function (t) { if (t.D[g]) A[t.D[g].c] = 1; }); var K = Object.keys(A); if (K.length === 1) v = 1; return K.length === 1 ? K[0] : ""; }); return v ? '<tr><th scope="row">Cüz</th>' + L.map(function (x) { return "<th>" + x + "</th>"; }).join("") + "</tr>" : ""; }
  /* yoklama: ayrıca tutulmaz, ders işaretlerinden çıkar. Dersi işaretlenen geldi (+), gelmedi (−), izinli (İ); hocanın kâğıt yoklama listesinin düzeni (pazar sütunu yok, tatil sütununda sebebi yazar) */
  function yokla(r) { var m = r ? [r.h[0], r.s[0]].filter(Boolean) : []; return !m.length ? "" : !r.yk && m.some(function (x) { return x !== "n"; }) ? "+" : r.i ? "İ" : "−"; }
  function yoklama(ic, A, ka) {
    var B = bugun(), G = [], g, T = V.T, ilk; for (g = A[0]; g <= A[1]; g = ek(g, 1)) if (V.X[g] != null || V.C.tt.indexOf(tr(g).getDay()) < 0 || T.some(function (t) { return t.D[g]; })) G.push(g); var kap = function (g) { return V.X[g] != null && !T.some(function (t) { return t.D[g]; }); };
    ic.insertAdjacentHTML("beforeend", '<h2 class="yaz">' + R.esc(R.ad()) + " (" + T.length + " talebe) · " + aralikY("y", A) + ' yoklama listesi</h2><div class="cw"><table class="cz ay yk2"><thead><tr><th scope="col">Talebe</th>' + G.map(function (x) { return '<th scope="col"' + (x === B ? ' class="bg"' : "") + ">" + HG[(tr(x).getDay() + 6) % 7] + "<br>" + tr(x).getDate() + "</th>"; }).join("") + '<th scope="col">Gelmedi</th></tr></thead><tbody>' + T.map(function (t, i) { ilk = !i; var n = 0; return '<tr><th scope="row"><span class="ks">' + R.esc(ka(t)) + '</span><span class="uzn">' + (i + 1) + ". " + R.esc(t.ad) + "</span></th>" + G.map(function (x) { if (kap(x)) return ilk ? '<td class="tt" rowspan="' + T.length + '"><span>' + R.esc(V.X[x] || "Ders yok") + "</span></td>" : ""; var y = yokla(t.D[x]); if (y === "−" || y === "İ") n++; return "<td" + (y ? ' class="' + (y === "+" ? "yv" : "yy") + '" aria-label="' + (y === "+" ? "Geldi" : y === "İ" ? "İzinli" : "Gelmedi") + '"' : "") + ">" + y + "</td>"; }).join("") + "<td><b>" + (n || "") + "</b></td></tr>"; }).join("") + '</tbody></table></div><p class="sa yl">+ geldi, − gelmedi, İ izinli. Yoklamayı ayrıca almanız gerekmez, işaretlediğiniz derslerden çıkar.</p>');
    var i = document.createElement("div"); i.className = "ikl yp"; i.appendChild(R.dn("Yazdır", function () { yazdir(1); }, "ik")); ic.appendChild(i); var w = ic.querySelector(".cw"), th = ic.querySelector("th.bg"); if (th) w.scrollLeft = th.offsetLeft - w.clientWidth * .7;
  }
  /* yazdırılan haftalık çizelge: hocanın kâğıt çizelgesinin düzeni (her günde cüz, ham, has, not). Gelecek günlerin dersi yazılı, notu boş çıkar ki isteyen kalemle doldursun */
  function kagit(ic, A) {
    var G = [], g, B = bugun(), e = ic.querySelector(".kg") || document.createElement("div"), S = V.C.sr === "son"; for (g = A[0]; g <= A[1]; g = ek(g, 1)) if (!tatil(g) || V.T.some(function (t) { return t.D[g]; })) G.push(g);
    var not = function (r, k) { return r && r[k][0] ? '<i class="d' + r[k][0] + '">' + harf(r, k) + "</i>" : ""; }, sat = function (t, i) { var p = null; return "<tr><td>" + (i + 1) + '</td><th scope="row">' + R.esc(t.ad) + "</th>" + G.map(function (x) { var r = t.D[x]; p = r || (x < B ? null : p ? sonra(t, Object.assign({ h: [""], s: [""] }, p)) : yeri(t, x)); var d = p && ders(p), o = function (a) { return !a ? "–" : S ? 21 - a[1] + (a[1] > a[0] ? "-" + (21 - a[0]) : "") : a[0] + (a[1] > a[0] ? "-" + a[1] : ""); }; return p ? "<td>" + p.c + "</td><td>" + o(d.h) + "</td><td>" + o(d.s) + '</td><td class="nt3"><div>' + not(r, "h") + not(r, "s") + "</div></td>" : "<td></td><td></td><td></td><td></td>"; }).join("") + "</tr>"; };
    e.className = "kg"; e.innerHTML = "<h2>" + R.esc(R.ad()) + " · Hafızlık ders takip çizelgesi · " + aralikY("h", A) + "</h2><table><thead><tr><th rowspan=2>No</th><th rowspan=2>Talebe</th>" + G.map(function (x) { return "<th colspan=4>" + uz(x, { weekday: "long" }) + " " + tr(x).getDate() + "</th>"; }).join("") + "</tr><tr>" + G.map(function () { return "<th>Cüz</th><th>Ham</th><th>Has</th><th>Not</th>"; }).join("") + "</tr></thead><tbody>" + V.T.map(sat).join("") + '</tbody></table><p>✓ geçti, K kaldı, T telafi, G gelmedi, İ izinli. Notta önce ham, sonra has. Ham ve has, cüzün ' + (S ? "sondan" : "baştan") + " kaçıncı sayfası olduğunu gösterir." + tatilY(A) + "</p>"; ic.appendChild(e);
  }
  function tatilY(A) { var L = Object.keys(V.X).filter(function (g) { return g >= A[0] && g <= A[1]; }).sort(); return L.length ? " Ders yapılmayan gün: " + L.map(function (g) { return uz(g) + (V.X[g] ? " (" + R.esc(V.X[g]) + ")" : ""); }).join(", ") + "." : ""; }
  function lejant(h) { var m = function (k, y) { return '<span><i class="' + k + '">' + (D4[k.slice(1)] ? D4[k.slice(1)][1] : "") + "</i>" + y + "</span>"; }; return '<div class="lj">' + DL.map(function (k) { return m("d" + k, D4[k][0]); }).join("") + (h ? m("dx bug", "Sıradaki ham") + m("dx", "Ezberlenmedi") : "") + "</div>"; }
  function yazdir(yatay) { var s = $("yzS") || document.head.appendChild(document.createElement("style")); s.id = "yzS"; s.textContent = "@page{size:A4 " + (yatay ? "landscape" : "portrait") + ";margin:10mm}"; if (!window.print) return R.hata("Bu telefonda yazdırma açılamadı. Resim olarak paylaşıp yazdırabilirsiniz."); window.print(); }

  /* ---------- ezber haritası ---------- */
  function haritaVeri(t) {
    var M = {}, p = yeri(t, ek(bugun(), 1)), c, i, S = V.C.sr === "son"; if (p) for (c = 1; c <= 30; c++) { var n = Math.min(20, p.e + (c < p.c ? p.q || V.C.q : 0)); for (i = 0; i < n; i++) M[c + "/" + (S ? 20 - i : i + 1)] = "g"; }   /* programdan önce ezberlenenler geçmiş sayılır */
    var Y = {}, sinir = ek(bugun(), -120);
    Object.keys(t.D).sort().forEach(function (g) { var r = t.D[g], d = ders(r), P = r.p || [], x; if (d.h && r.h[0]) for (x = d.h[0]; x <= d.h[1]; x++) M[r.c + "/" + x] = r.h[0]; if (d.s && r.s[0]) for (x = d.s[0]; x <= d.s[1]; x++) M[r.c + "/" + x] = P.length && /[kt]/.test(r.s[0]) && P.indexOf(x) < 0 ? "g" : r.s[0];
      if (g < sinir) return; P.forEach(function (x) { var k = r.c + "/" + x; Y[k] = (Y[k] || 0) + 1; }); if (d.h && r.h[1]) for (x = d.h[0]; x <= d.h[1]; x++) Y[r.c + "/" + x] = (Y[r.c + "/" + x] || 0) + 1; });
    var b = {}, h = p && ders(p).h; if (h) for (i = h[0]; i <= h[1]; i++) b[p.c + "/" + i] = 1;
    return { M: M, b: b, p: p, Y: Object.keys(Y).filter(function (k) { return Y[k] > 1; }).sort(function (a, c) { return Y[c] - Y[a]; }).slice(0, 5).map(function (k) { return [k.split("/"), Y[k]]; }) };
  }
  function haritaEkran(n) { tam(n, function (t) {
    var H = haritaVeri(t), o = '<div class="hr" role="img" aria-label="Ezber haritası"><div class="cs"><span>Cüz ↓</span><span>Sayfa →</span></div><div class="r"><span></span>', c, s; for (s = 1; s <= 20; s++) o += '<span class="x">' + (s === 1 || s % 5 === 0 ? s : "") + "</span>"; o += "</div>";
    for (c = 1; c <= 30; c++) { o += '<div class="r"><span>' + c + "</span>"; for (s = 1; s <= 20; s++) { var k = H.M[c + "/" + s]; o += '<i class="' + (k ? "d" + k : "dx") + (H.b[c + "/" + s] ? " bug" : "") + '">' + (k && k !== "g" ? D4[k][1] : "") + "</i>"; } o += "</div>"; }
    R.yaz(t.ad, "Ezber haritası", '<h2 class="yaz">' + R.esc(t.ad) + " · " + uz(bugun()) + '</h2><p class="sa">' + (H.p ? (H.p.d > 1 ? H.p.d - 1 + " dönüş tamam, sıradaki dersi " : "Sıradaki dersi ") + yy(H.p).replace(" · ", ", ") + "." : "Dersinin yeri yazılmadı.") + "</p>" + o + "</div>" + lejant(1));
    if (H.Y.length) R.html('<div><h2>En çok yanıldığı sayfalar</h2><p class="sa">Son dört ayın derslerine göre.</p><ul class="ls">' + H.Y.map(function (x) { return '<li class="sr2"><span>' + x[0][0] + ". cüz, " + x[0][1] + ". sayfa<small>" + x[1] + " derste yanıldı</small></span></li>"; }).join("") + "</ul></div>");
    var i = R.html('<div class="ikl yp"></div>'); i.appendChild(R.dn("Yazdır", function () { yazdir(0); }, "ik")); i.appendChild(R.dn("Resim olarak paylaş", function () { resimHarita(t, H); }, "ik"));
  }); }

  /* ---------- veliye bilgi ---------- */
  function veliYazi(t, a, A) {
    var S = { h: {}, s: {} }, ver = 0, yok = 0, izn = 0, bu = A[1] >= bugun(), T = []; Object.keys(t.D).sort().forEach(function (g) { if (g < A[0] || g > A[1]) return; var r = t.D[g], m = r.h[0] || r.s[0]; if (!m) return; if (yokla(r) !== "+") { if (r.i) izn++; else yok++; } else ver++;["h", "s"].forEach(function (k) { S[k][r[k][0]] = (S[k][r[k][0]] || 0) + 1; }); if (V.C.il && (kal(r, "h") || kal(r, "s"))) T.push(g); });
    if (!ver && !yok && !izn) return ""; var say = function (k, ad) { var x = S[k], L = [x.g && x.g + " geçti", x.k && x.k + " kaldı", x.t && x.t + " telafi edildi", x.n && ver && x.n + " gün verilmedi"].filter(Boolean); return L.length && (x.g || x.k || x.t) ? ad + ": " + L.join(", ") + ".\n" : ""; }, p = t.D[Object.keys(t.D).filter(function (g) { return g <= A[1]; }).sort().pop()];
    return "Selâmün aleyküm. Evladınız " + nin(t.ad) + " " + (bu ? a === "h" ? "bu haftaki" : "bu ayki" : aralikY(a, A) + (a === "h" ? " haftasındaki" : " ayındaki")) + " hafızlık durumu:\n\n" + [ver && ver + " gün ders verdi", yok && yok + " gün gelmedi", izn && izn + " gün izinliydi"].filter(Boolean).join(", ") + ".\n" + say("h", "Yeni ezber (ham)") + say("s", "Tekrar (has)") + (p ? p.d + ". dönüşte, " + p.c + ". cüzde.\n" : "") + (T.length ? "\nTelafisi bekleyen gün: " + T.map(function (g) { return uz(g); }).join(", ") + ".\n" : "");
  }
  function veliEkran(v) { tam(v.t, function (t) {
    var a = v.a || "h", g = v.g || bugun(), A = aralik(a, g), y = veliYazi(t, a, A), ge = function (a, g) { R.git("veli", { t: t.n, a: a, g: g }, 1); };
    R.yaz(t.ad, "Veliye bilgi", ""); var c = R.html('<div class="cp"></div>'), k = R.html("<div></div>"); [["h", "Haftalık"], ["a", "Aylık"]].forEach(function (x) { var b = R.dn(x[1], function () { ge(x[0], g); }, ""); b.setAttribute("aria-pressed", a === x[0]); c.appendChild(b); });
    gezgin(k, aralikU(a, A), aralikY(a, A), function () { ge(a, kay(a, g, -1)); }, A[1] < bugun() ? function () { ge(a, kay(a, g, 1)); } : null);
    if (!y) R.html('<p class="sa">Bu ' + (a === "h" ? "haftada" : "ayda") + " işaretlenmiş ders yok.</p>"); else {
      R.html('<textarea class="nt" id="vy" rows="11" aria-label="Veliye gidecek yazı"></textarea>').value = y.trim(); R.html('<p class="sa">Yazıyı göndermeden değiştirebilirsiniz. Siz göndermeden kimseye bir şey gitmez.</p>'); R.ekle(R.dn("WhatsApp ile gönder", function () { R.wa($("vy").value); }));
    }
    R.ekle(R.dn("Ezber haritasını resim olarak gönder", function () { resimHarita(t, haritaVeri(t)); }, "ik")); R.html('<p class="ht" role="alert"></p>');
  }); }

  /* ---------- resim: telefonda çizilir, WhatsApp'a ya da galeriye verilir ---------- */
  var RK = { g: ["#1b1b1b", "#fff"], k: ["#c62828", "#fff"], t: ["#f7c52b", "#1b1b1b"], n: ["#1f5fbf", "#fff"] };
  function tuval(w, h, b, alt) { var c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; var x = c.getContext("2d"); x.scale(2, 2); x.fillStyle = "#fffdf8"; x.fillRect(0, 0, w, h); x.textBaseline = "middle"; yzi(x, b, 20, 26, "700 20px", "left"); yzi(x, alt, 20, 50, "15px", "left", "#5d5340"); return [c, x]; }
  function yzi(x, y, a, b, f, h, r) { x.font = f + " system-ui,Roboto,sans-serif"; x.textAlign = h || "center"; x.fillStyle = r || "#1d2a24"; x.fillText(y, a, b); }
  function kare(x, k, a, b, w, h, bug, hf) { x.fillStyle = k ? RK[k][0] : "#fff"; x.fillRect(a, b, w, h); x.lineWidth = bug ? 2.5 : 1; x.strokeStyle = bug ? "#e0a81e" : k ? RK[k][0] : "#d9c9a8"; x.strokeRect(a + .5, b + .5, w - 1, h - 1); if (k) yzi(x, hf || D4[k][1], a + w / 2, b + h / 2 + 1, "700 " + Math.min(13, h - 5) + "px", "center", RK[k][1]); }
  function lejR(x, y, a) { DL.forEach(function (k, i) { kare(x, k, a + i * 100, y, 18, 18); yzi(x, D4[k][0], a + i * 100 + 24, y + 10, "14px", "left"); }); }
  function ver(c, ad) { c.toBlob(function (b) { if (!b) return R.hata("Resim hazırlanamadı."); var f = new File([b], ad + ".png", { type: "image/png" }); if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f] }).catch(function () {}); else { var u = URL.createObjectURL(b), a = document.createElement("a"); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 6e4); } }, "image/png"); }
  function resimCizelge(G, A, ka) {
    var ay = cz.a === "a", kw = ay ? 26 : 62, kh = ay ? 46 : 32, w = 150 + G.length * kw + 20, h = 128 + V.T.length * kh + 46, z = tuval(Math.max(w, 450), h, R.ad(), aralikY(cz.a, A)), x = z[1];
    G.forEach(function (g, i) { var m = 150 + i * kw + kw / 2; yzi(x, HG[(tr(g).getDay() + 6) % 7], m, 84, (ay ? 11 : 13) + "px", "center", "#5d5340"); yzi(x, String(tr(g).getDate()), m, 102, "700 13px"); });
    V.T.forEach(function (t, j) { var y = 116 + j * kh; x.fillStyle = "#e3cfa9"; x.fillRect(20, y, w - 40, 1); yzi(x, ka(t).slice(0, 15), 20, y + kh / 2, "700 15px", "left"); G.forEach(function (g, i) { var r = t.D[g], a = 150 + i * kw; if (ay) { kare(x, r && r.h[0], a + 2, y + 4, kw - 4, 18, 0, r && r.h[0] && harf(r, "h")); kare(x, r && r.s[0], a + 2, y + 24, kw - 4, 18, 0, r && r.s[0] && harf(r, "s")); } else { kare(x, r && r.h[0], a + 3, y + 4, 27, 24, 0, r && r.h[0] && harf(r, "h")); kare(x, r && r.s[0], a + 32, y + 4, 27, 24, 0, r && r.s[0] && harf(r, "s")); } }); });
    lejR(x, h - 32, 20); ver(z[0], "hafizlik-cizelgesi-" + A[0]);
  }
  function resimHarita(t, H) { var k = 24, w = 60 + 20 * k + 20, h = 112 + 30 * k + 46, z = tuval(w, h, t.ad, "Ezber haritası · " + uz(bugun()) + (H.p ? " · " + yy(H.p) : "")), x = z[1], c, s; yzi(x, "Cüz ↓", 20, 76, "700 13px", "left"); yzi(x, "Sayfa →", w - 20, 76, "700 13px", "right"); for (s = 1; s <= 20; s++) yzi(x, String(s), 60 + (s - 1) * k + k / 2, 98, "12px"); for (c = 1; c <= 30; c++) { yzi(x, String(c), 50, 110 + (c - 1) * k + k / 2, "12px", "right"); for (s = 1; s <= 20; s++) kare(x, H.M[c + "/" + s], 61 + (s - 1) * k, 111 + (c - 1) * k, k - 3, k - 3, H.b[c + "/" + s]); } lejR(x, h - 32, 60); ver(z[0], "ezber-haritasi"); }

  /* ---------- talebeler ---------- */
  function talebelerCiz(ic) {
    ic.appendChild(R.dn("Talebe ekle", function () { R.git("ekle"); })); if (V.T.length) R.listele(V.T, function (t) { var p = yeri(t, bugun()); return [t.ad, yy(p), t.tel ? ["Bağlı", ""] : null]; }, function (t) { R.git("talebe", t.n); }); R.ekle(R.dn("Hafızlık düzeni", function () { R.git("duzen"); }, "ik"));
  }
  /* talebenin sayfasındaki düğmeler (sinif.js EK.talebe) */
  function talebeUst(n) {
    var t = kisi(n), p = t && yeri(t, bugun()); if (!t) return; R.html('<div class="ku"><p><b>' + yy(p) + "</b>" + (p ? "<br>" + dersY(p) + '</p><p class="sa">' + donusSonu(t) + "." : "") + "</p></div>"); R.ekle(R.dn(p ? "Bugünkü dersi" : "Dersinin yerini yaz", function () { R.git(p ? "ders" : "yer", { t: n, g: bugun() }); }));
    var i = R.html('<div class="ikl" style="margin-bottom:10px"></div>'); [["Ezber haritası", "harita", n], ["Veliye bilgi", "veli", { t: n }], ["Dersin yerini değiştir", "yer", { t: n, g: bugun() }], ["İsmini düzelt", "ad", n]].forEach(function (x) { i.appendChild(R.dn(x[0], function () { R.git(x[1], x[2]); }, "ik")); });
  }
  window.HPDers = { kur: function (r) { R = r; return { ders: dersEkran, yer: yerEkran, ekle: ekleEkran, ad: adEkran, duzen: duzenEkran, harita: haritaEkran, veli: veliEkran }; }, al: al, lazim: lazim, unut: function () { V = null; }, veri: function () { return V; }, bugun: bugunCiz, cizelge: cizelgeCiz, talebeler: talebelerCiz, talebeUst: talebeUst };
})();
