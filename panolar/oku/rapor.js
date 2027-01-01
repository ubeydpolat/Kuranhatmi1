/* Hatim Panoları – okuyuş raporu ve "Okuyuşum" sayfası (1.1.2027, kullanıcı istedi: okuma bitince "Raporu görüntüle", önceki okuyuşlar bir yerde toplansın).
   Herkesin kendi okuyuşu içindir; hoca ile talebenin karnesi ayrıdır (sinif/karne.js). Raporlar yalnız bu telefonda durur, kişi paylaşmadan bir yere gitmez (yedeğe de girmez, yedek.js: AL).
   Rapor yazanlar: okuyus.js (Kontrol modu ve kayıttan kontrol), ezber.js (Hafız ve Ezber modu), seskayit.js (Sade kayıt: yanlış ölçülmez, yalnız süre ve sayfa).
   Not ya da puan yoktur: program yanılabilir, "program şurada uyardı" denir. Çok okuyan kötü görünmesin diye sayı sayfa başınadır (SAYFA: bir mushaf sayfasındaki ortalama kelime).
   Haftalar yalnız aynı modun okuyuşlarıyla ölçülür; modların dikkat ettiği yerler farklıdır. "Yanlış uyarı" denenler sayılmaz.
   Düzelen yer: uyarı çıkan kelime, aynı modda sonraki bir okuyuşta yeniden okunmuş ve aynı cinsten uyarı çıkmamışsa.
   hp_okuyus_rapor: [{ i: kayıt, z: an, m: "k" kontrol | "h" hafız | "e" ezber | "s" sade, k: okuyan, ad: kitap, y: yer, a, b: sayfalar, sn, n: kelime, us: okuyuş ("t" tertil, "s" seri, "m" tecvidsiz; Kontrol modunun eski raporlarında yoktur, usK), u: açılacak adres,
     kp: { ayet: [ilk, son okunan kelime] }, h: [[bölüm 1-4 (0 hatırlatma), tür, harf, "ayet/kelime", kelimenin yazısı, "" | "y" yanlış uyarı | "d" sonradan doğru okundu]] }], eskiden yeniye, en çok EN.
   HPRapor: { ekle(rapor), isaret(i, yer, bölüm, durum), sil(i), var(i), say(), goster(i), ac(): Okuyuşum } */
(function () {
  "use strict";
  if (window.HPRapor) return;
  var AD = "hp_okuyus_rapor", EN = 200, SAYFA = 128, GUN = 864e5;
  var MOD = { k: "Kontrol modu", h: "Hafız modu", e: "Ezber modu", s: "Sade kayıt" }, MODK = { kt: "Kontrol, tertil", ks: "Kontrol, seri", km: "Kontrol, tecvidsiz", h: "Hafız", e: "Ezber" }, US = { t: "Tertil", s: "Seri (hadr)", m: "Tecvidsiz" };
  var HRF = { "ء": "Hemze", "ب": "Be", "ت": "Te", "ث": "Peltek se (ث)", "ج": "Cim", "ح": "Ha (ح)", "خ": "Hı (خ)", "د": "Dal", "ذ": "Zel (ذ)", "ر": "Ra", "ز": "Ze (ز)", "س": "Sin (س)", "ش": "Şın", "ص": "Sad (ص)", "ض": "Dad (ض)", "ط": "Tı (ط)", "ظ": "Zı (ظ)", "ع": "Ayn (ع)", "غ": "Gayn (غ)", "ف": "Fe", "ق": "Kaf (ق)", "ك": "Kef (ك)", "ل": "Lâm", "م": "Mim", "ن": "Nun", "ه": "He (ه)", "و": "Vav", "ي": "Ye" };
  var TUR = { hareke: "Harekeler", "harf-": "Yutulan harfler", "hareke-": "Yutulan harekeler", "harf+": "Fazladan okunanlar", "hareke+": "Fazladan okunanlar", fazla: "Fazladan okunanlar", atla: "Atlanan kelimeler", yanlis: "Yanlış okunan kelimeler", hatir: "Hatırlatılan yerler", sedde: "Şeddeler", "sedde+": "Şeddeler", kisa: "Kısa kalan uzatmalar", med: "Kısa kalan uzatmalar", uzun: "Fazla uzatılanlar", gunne: "Gunne", ihfa: "İhfa", iklab: "İklab", idgam: "İdgam", kalkale: "Kalkale" };
  /* raporun satırları: [ad, renk, hangi uyarılar, hep görünür mü]; renkler Kontrol modunun başlıklarıyla aynı */
  var BOLK = [["Temel", 1, function (h) { return h[0] === 1; }, 1], ["Harfler", 2, function (h) { return h[0] === 2; }, 1], ["Uzatmalar", 3, function (h) { return h[0] === 3; }, 1], ["Tecvid", 4, function (h) { return h[0] === 4; }, 1]];
  var ezb = function (h) { return /^(atla|yanlis)$/.test(h[1]); };
  var BOLH = [["Ezber", 1, ezb, 1], ["Hatırlatma", 5, function (h) { return h[1] === "hatir"; }, 1], ["Harf ve hareke", 1, function (h) { return h[0] === 1 && !ezb(h); }]].concat([["Mahreç ve şedde", 2, BOLK[1][2]], BOLK[2].slice(0, 3), BOLK[3].slice(0, 3)]);
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function jal(k) { try { var v = JSON.parse(al(k)); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function kim() { var a = al("hp_oku_ad"); if (!a) try { a = JSON.parse(al("hp_ya_kim")).ad; } catch (e) {} return String(a || "").toLocaleLowerCase("tr").replace(/\s+/g, " ").trim(); }

  /* ---------- kayıt ---------- */
  function oku() { if (al(AD) === null) tasi(); return jal(AD).filter(function (r) { return r && r.i && r.z && Array.isArray(r.h); }); }
  function yaz(L) { L = L.slice(-EN); for (;;) try { localStorage.setItem(AD, JSON.stringify(L)); return; } catch (e) { if (!L.length) return; L = L.slice(Math.ceil(L.length / 5)); } }   /* telefonda yer yoksa eskiler gider */
  /* bu sayfadan önceki kontroller (hp_okuyus_gidis, son 60) ilk açılışta rapora çevrilir; kelimelerin yazısı onlarda yoktur */
  function tasi() {
    var G = {}; try { G = JSON.parse(al("hp_okuyus_geri")) || {}; } catch (e) {} var D = jal("hp_okuyus_duz");
    yaz(jal("hp_okuyus_gidis").filter(function (x) { return x && x.k && x.z && Array.isArray(x.h); }).map(function (x) {
      var p = String(x.k).split("-"); return { i: x.k, z: x.z, m: "k", k: kim(), ad: "", y: "", a: +p[0] || 0, b: +p[1] || 0, sn: +p[2] || 0, n: x.n || 0,
        h: x.h.map(function (h) { var q = x.k + "|" + h[3], g = G[q + "#" + h[0]] || G[q]; return [h[0], h[1], h[2], h[3], "", g && g.c === "y" ? "y" : D.indexOf(q + "#" + h[0]) >= 0 ? "d" : ""]; }) };
    }));
  }
  function benim() { var k = kim(); return oku().filter(function (r) { return !r.k || r.k === k; }).sort(function (a, b) { return a.z - b.z; }); }   /* aynı telefonda başka isimle okuyanınki karışmaz */
  function bul(i) { return oku().filter(function (r) { return r.i === i; })[0] || null; }
  /* o: { i, m, a, b, sn, us, kel: [[ayet, kelime]] , h } ; kitabı, yeri ve adresi açık olan okuma sayfasından alınır */
  function ekle(o) {
    var e = document.getElementById("bas"), q = new URLSearchParams(location.search), A = window.koAyet, kp = {}, n = 0, es = bul(o.i), V;
    (o.kel || []).forEach(function (x) { var r = kp[x[0]], i = +x[1]; n++; if (!r) kp[x[0]] = [i, i]; else { if (i < r[0]) r[0] = i; if (i > r[1]) r[1] = i; } });
    var r = { i: o.i, z: es ? es.z : Date.now(), m: o.m, k: kim(), ad: "Kur'an-ı Kerîm", y: "", a: Math.min(o.a, o.b) || 0, b: Math.max(o.a, o.b) || 0, sn: Math.round(o.sn || 0), n: n, us: o.us, kp: kp, h: o.h || [] };
    if (A) {
      V = Object.keys(kp).map(function (v) { return v.split(":").map(Number); }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }); var s = V[0], t = V[V.length - 1];
      if (s && A.sure(s[0])) r.y = A.sure(s[0]) + " " + s[1] + (s[0] !== t[0] ? " - " + A.sure(t[0]) + " " + t[1] : t[1] > s[1] ? "-" + t[1] : "");
      if (r.a) r.u = "kuran-oku/?iz=serbest&c=" + Math.min(30, Math.max(1, Math.ceil((r.a - 1) / 20))) + "&s=" + r.a;
    } else {
      r.ad = q.get("hk") ? "Hizbü'l-Kur'an" : q.get("hz") ? "Büyük Cevşen" : "Tesbihat"; r.y = e ? e.textContent.replace(/[▾▼⌄]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) : "";
      ["hk", "hz", "ts"].forEach(function (k) { if (q.get(k)) r.u = "kuran-oku/?iz=serbest&" + k + "=" + encodeURIComponent(q.get(k)) + (k === "ts" ? "" : "&s=" + r.a); });
    }
    yaz(oku().filter(function (x) { return x.i !== o.i; }).concat(r)); return r.i;
  }
  function isaret(i, yer, sv, d) {
    var L = oku(), c = false; L.forEach(function (r) { if (r.i === i) r.h.forEach(function (h) { if (h[3] === yer && (sv == null || h[0] === sv) && (h[5] || "") !== d) { h[5] = d; c = true; } }); }); if (c) yaz(L);
  }
  function sil(i) { yaz(oku().filter(function (r) { return r.i !== i; })); }

  /* ---------- hesap ---------- */
  function tecvid() { return al("hp_okuyus_tecvid") === "1"; }
  function usK(r) { return r.us || (r.m === "k" ? tecvid() ? "t" : "m" : ""); }
  function tecK(r) { return r.m !== "k" || usK(r) === "t"; }   /* Kontrol modunda tecvid yalnız tertilde sayılır */
  function uyari(r) { return r.h.filter(function (h) { return h[5] !== "y" && (h[0] !== 4 || tecK(r)); }); }
  function yerSay(H) { var Y = {}; H.forEach(function (h) { Y[h[3]] = 1; }); return Object.keys(Y).length; }
  function sf(r) { return r.n / SAYFA; }
  function grup(r) { return r.m + usK(r) + "|" + r.ad; }
  function cins(h) { return h[1] === "harf" && HRF[h[2]] ? HRF[h[2]] : TUR[h[1]] || (h[1] === "harf" ? "Değişen harfler" : "Öbür yerler"); }
  /* → { r.i: o okuyuşta düzelen uyarılar }, acik: hâlâ düzelmemiş olanlar [uyarı, rapor] */
  function duzelen(L) {
    var A = {}, D = {};
    L.forEach(function (r) {
      var g = grup(r), E = {}; D[r.i] = []; uyari(r).forEach(function (h) { E[h[3] + "#" + h[0]] = h; });
      Object.keys(A).forEach(function (q) { var x = A[q]; if (x.g !== g || !r.kp) return; var k = x.h[3].split("/"), p = r.kp[k[0]]; if (p && +k[1] >= p[0] && +k[1] <= p[1] && !E[x.h[3] + "#" + x.h[0]]) { if (x.h[5] !== "d") D[r.i].push(x.h); delete A[q]; } });
      Object.keys(E).forEach(function (q) { A[g + "|" + q] = { g: g, h: E[q], r: r }; if (E[q][5] === "d") D[r.i].push(E[q]); });
    });
    return { D: D, acik: Object.keys(A).map(function (q) { return A[q]; }).filter(function (x) { return x.h[5] !== "d"; }) };
  }
  function hafta(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return +d; }
  function haftaKay(h, n) { var d = new Date(h); d.setDate(d.getDate() + 7 * n); return +d; }
  function topla(H) { var T = {}; H.forEach(function (x) { var h = x.h || x, c = cins(h); T[c] = T[c] || { ad: c, harf: h[1] === "harf" && HRF[h[2]] ? h[2] : "", Y: {}, W: [] }; if (!T[c].Y[h[3]]) { T[c].Y[h[3]] = 1; if (h[4] && T[c].W.indexOf(h[4]) < 0) T[c].W.push(h[4]); } }); return Object.keys(T).map(function (c) { T[c].n = Object.keys(T[c].Y).length; return T[c]; }).sort(function (a, b) { return b.n - a.n; }); }

  /* ---------- yazılar ---------- */
  function sayi(n) { return (n >= 10 ? Math.round(n) : Math.round(n * 10) / 10).toLocaleString("tr-TR"); }
  function sure(s) { s = Math.round(s); var h = Math.floor(s / 3600), m = Math.round(s % 3600 / 60); return h ? h + " sa" + (m ? " " + m + " dk" : "") : s >= 60 ? Math.max(1, Math.round(s / 60)) + " dk" : s + " sn"; }
  function gun(t, uzun) { var d = new Date(t), b = new Date(); b.setHours(0, 0, 0, 0); var f = Math.round((b - new Date(t).setHours(0, 0, 0, 0)) / GUN); return f === 0 ? "Bugün" : f === 1 ? "Dün" : d.toLocaleDateString("tr-TR", uzun || d.getFullYear() !== b.getFullYear() ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "long" }); }
  function saat(t) { return new Date(t).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); }
  function sayfalar(r) { return r.a ? "Sayfa " + (r.b > r.a ? r.a + "-" + r.b : r.a) : ""; }
  function baslik(r) { return r.y || sayfalar(r) || r.ad || "Okuyuş"; }
  function miktar(r) { var s = sf(r); return s >= .15 ? sayi(Math.round(s * 10) / 10) : ""; }
  function kelimeler(W, n) { return W.length ? '<div class="kl" lang="ar" dir="rtl">' + W.slice(0, n).map(function (w) { return "<b>" + esc(w) + "</b>"; }).join("") + (W.length > n ? '<i dir="ltr">+' + (W.length - n) + "</i>" : "") + "</div>" : ""; }
  var NOT = "Dinleyen bir yapay zekâdır, yanılabilir; bu sayılar not değildir, hocanın yerini tutmaz.", GIZ = "Raporlar yalnız bu telefonda durur, siz paylaşmadan kimse görmez.";

  /* ---------- pencere ---------- */
  function perde(ad, ic) {
    bicim(); var p = document.createElement("div"); p.className = "perde rpP"; p.innerHTML = '<div class="kutu" role="dialog" aria-modal="true" aria-label="' + ad + '"><div class="bas"><h2>' + ad + '</h2><button type="button" class="x" aria-label="Kapat">✕</button></div><div class="ic">' + ic + "</div></div>";
    p.kapat = function () { p.remove(); if (p.biten) p.biten(); }; p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target.closest(".x")) p.kapat(); });
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { p.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    document.body.appendChild(p); return p;
  }
  /* düz beyaz sayfa yerine: her başlık kendi kutusunda ve simgesiyle durur, en üstteki yeşil kutudadır (1.1.2027, kullanıcı istedi) */
  var SIM = [[/^Genel/, '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>'], [/^Program/, '<path d="M4 6h9M4 12h16M4 18h6"/>'], [/^En çok|^Biraz/, '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.2"/>'], [/^Öncekilere/, '<path d="M4 7l6 6 3.5-3.5L20 16"/><path d="M20 11v5h-5"/>'], [/^Haftadan/, '<path d="M5 20v-9M12 20V5M19 20v-6"/>'], [/^Düzelt/, '<path d="M5 12.5l4.5 4.5L19 7.5"/>'], [/^Önceki ok/, '<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'], [/^Uyarı/, '<path d="M12 6.5C10 5 7 4.6 3.5 4.8v13C7 17.6 10 18 12 19.5c2-1.5 5-1.9 8.5-1.7v-13C17 4.6 14 5 12 6.5zM12 6.5v13"/>']];
  function kutula(ic) {
    var K = null, yeni = function (e, c) { K = document.createElement("section"); K.className = c; ic.insertBefore(K, e); };
    [].slice.call(ic.children).forEach(function (e) {
      if (e.matches(".us,.bh")) yeni(e, "kr ust"); else if (e.matches(".an:not(.iki),.ds,.al,.sg,.sl,.nt,.bs")) { K = null; return; } else if (e.matches(".dg:empty")) return; else if (!K || e.matches("h4,details,.dg,.tek")) yeni(e, "kr");
      K.appendChild(e);
    });
    [].forEach.call(ic.querySelectorAll(".kr:not(.ust) h4,.kr summary"), function (h) { var t = h.textContent, m = SIM.filter(function (x) { return x[0].test(t); })[0]; if (m) h.insertAdjacentHTML("afterbegin", '<svg class="sm2" viewBox="0 0 24 24" aria-hidden="true">' + m[1] + "</svg>"); });
  }
  function sayilar(S) { return '<div class="sy">' + S.filter(Boolean).map(function (s) { return "<span><b>" + s[0] + "</b>" + s[1] + "</span>"; }).join("") + "</div>"; }
  function bolumler(r, H) {
    var B = (r.m === "k" ? BOLK : BOLH).map(function (b) { var X = H.filter(b[2]); return { ad: b[0], r: b[1], n: yerSay(X), X: X, hep: b[3], kapali: r.m === "k" && b[1] === 4 && !tecK(r) }; }).filter(function (b) { return !b.kapali && (b.hep || b.n); }), en = Math.max.apply(null, B.map(function (b) { return b.n; }).concat(4));
    return '<ul class="bl">' + B.map(function (b) { return '<li class="r' + b.r + '"><div><span>' + b.ad + "</span><b>" + (b.kapali ? "kapalı" : b.n || "yok") + "</b></div>" + (b.kapali ? "" : '<i style="--w:' + (b.n ? Math.max(4, 100 * b.n / en) : 0) + '%"></i>') + (b.n ? '<small>' + topla(b.X).map(function (t) { return esc(t.ad) + " " + t.n; }).join(" · ") + "</small>" : "") + "</li>"; }).join("") + "</ul>";
  }

  /* ---------- bir okuyuşun raporu ---------- */
  function onceki(r, L) { var n = 0, s = 0; L.filter(function (x) { return x.m === r.m && usK(x) === usK(r) && x.z < r.z && x.n >= 20; }).slice(-5).forEach(function (x) { n += yerSay(uyari(x)); s += sf(x); }); return s >= .5 ? n / s : null; }
  function paylasim(r, H) {
    var B = (r.m === "k" ? BOLK : BOLH).filter(function (b) { return b[1] !== 4 || tecK(r); }).map(function (b) { return [b[0], yerSay(H.filter(b[2])), b[3]]; }).filter(function (b) { return b[2] || b[1]; }), T = topla(H).filter(function (t) { return t.n > 1; }).slice(0, 3);
    return "Okuyuş raporum\n" + (r.ad ? r.ad + ", " : "") + baslik(r) + "\n" + gun(r.z, 1).replace(/^(Bugün|Dün)$/, new Date(r.z).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })) + " · " + MOD[r.m] + (r.us ? ", " + US[r.us] : "") + "\nSüre: " + sure(r.sn) + (r.n ? ", " + r.n + " kelime" : "") + (r.m === "s" ? "" : "\nProgramın uyardığı yerler: " + (yerSay(H) || "yok") + (H.length ? "\n" + B.map(function (b) { return b[0] + ": " + (b[1] || "yok"); }).join(", ") : "") + (T.length ? "\nEn çok: " + T.map(function (t) { return t.ad + " (" + t.n + ")"; }).join(", ") : "") + "\n(Dinleyen bir yapay zekâdır, yanılabilir.)");
  }
  function goster(i, biten) {
    var r = bul(i); if (!r) return null; var L = benim(), H = uyari(r), n = yerSay(H), D = duzelen(L).D[i] || [], on = r.m === "s" ? null : onceki(r, L), T = topla(H), cok = T.filter(function (t) { return t.n > 1; }).slice(0, 3), W = [], dz = yerSay(H.filter(function (h) { return h[5] === "d"; }));
    H.forEach(function (h) { if (h[4] && !W.some(function (w) { return w[3] === h[3]; })) W.push(h); });
    var bu = sf(r) >= .3 ? n / sf(r) : null, dy = yerSay(D.filter(function (h) { return h[5] !== "d"; }));
    var p = perde("Okuyuş raporu", '<div class="us"><h3>' + esc(baslik(r)) + "</h3><p>" + [r.ad, r.y ? sayfalar(r) : "", MOD[r.m] + (r.us ? ", " + US[r.us] : ""), gun(r.z) + " " + saat(r.z)].filter(Boolean).map(esc).join(" · ") + "</p></div>" +
      sayilar([[sure(r.sn), "süre"], r.n ? [r.n, "kelime"] : r.a && [r.b - r.a + 1, "sayfa"], miktar(r) && [miktar(r), "sayfa kadar"]]) + '<div class="dg"></div>' +
      (r.m === "s" ? '<p class="ac tek">Bu okuyuşta yalnız sesiniz kaydedildi, yanlışlara bakılmadı.</p>' :
        "<h4>" + (n ? "Program " + n + " yerde uyardı" : "Program hiçbir yerde uyarmadı, mâşâallah") + "</h4>" + (n ? bolumler(r, H) : "") + (dz ? '<p class="iy">' + dz + " yeri sonradan tekrar okuyup düzelttiniz.</p>" : "") +
        (cok.length ? "<h4>En çok takıldığınız</h4><ul class='ck'>" + cok.map(function (t) { return "<li><div><span>" + esc(t.ad) + "</span><b>" + t.n + " yerde</b></div>" + kelimeler(t.W, 5) + "</li>"; }).join("") + "</ul>" : "") +
        (on != null && bu != null || dy ? "<h4>Öncekilere göre</h4>" + (on != null && bu != null ? '<p class="ac">Sayfa başına <b>' + sayi(bu) + "</b> uyarı çıktı. Önceki okuyuşlarınızda <b>" + sayi(on) + "</b> idi.</p>" : "") + (dy ? '<p class="iy">Önceden uyarı çıkan ' + dy + " yeri bu defa düzgün okudunuz.</p>" + kelimeler(D.filter(function (h) { return h[5] !== "d" && h[4]; }).map(function (h) { return h[4]; }), 8) : "") : "") +
        (W.length ? "<details><summary>Uyarı çıkan kelimeler (" + W.length + ')</summary><ul class="wl">' + W.map(function (h) { return '<li><b lang="ar" dir="rtl">' + esc(h[4]) + "</b><span>" + H.filter(function (x) { return x[3] === h[3]; }).map(cins).filter(function (c, i, A) { return A.indexOf(c) === i; }).map(esc).join(", ") + (h[5] === "d" ? " · düzelttiniz" : "") + "</span></li>"; }).join("") + "</ul></details>" : "")) +
      '<button type="button" class="an" data-i="hep">Okuyuşum: önceki raporlar</button><div class="ds">' + (r.u && !/\/kuran-oku\//.test(location.pathname) ? '<button type="button" data-i="git">Bu yeri aç</button>' : "") + '<button type="button" data-i="pay">Paylaş</button><button type="button" data-i="sil">Sil</button></div><p class="nt" role="status"></p><p class="al">' + (r.m === "s" ? "" : NOT + " ") + GIZ + "</p>");
    var sb = function (f) { return yerSay(H.filter(f)); }, dg = window.HPDeger && r.m !== "s" && r.n >= 5 && HPDeger.kur(p, p.querySelector(".dg"), { kel: r.n, sf: sf(r), n: n, mod: r.m, seri: r.us === "s", temel: sb(BOLK[0][2]), harf: sb(BOLK[1][2]), uzat: sb(BOLK[2][2]), ezber: sb(ezb), hatir: sb(BOLH[1][2]), T: T, bu: bu, on: on, dy: dy });   /* sesli genel değerlendirme */
    kutula(p.querySelector(".ic"));
    p.biten = function () { if (dg) dg.dur(); if (biten) biten(); }; var nt = p.querySelector(".nt");
    p.querySelector(".ic").addEventListener("click", function (e) {
      var b = e.target.closest("[data-i]"), t = b && b.dataset.i; if (!t) return;
      if (t === "hep") { if (biten) p.kapat(); else { p.kapat(); ac(); } }
      else if (t === "git") { p.remove(); location.href = TABAN + r.u + "&geri=" + encodeURIComponent(TABAN + "oku/"); }
      else if (t === "sil") { sil(i); p.kapat(); }
      else if (t === "pay") {
        var y = paylasim(r, H), kop = function () { if (navigator.clipboard) navigator.clipboard.writeText(y).then(function () { nt.textContent = "Rapor kopyalandı, istediğiniz yere yapıştırabilirsiniz."; }, function () { nt.textContent = "Paylaşılamadı."; }); else nt.textContent = "Bu tarayıcıda paylaşılamıyor."; };
        if (navigator.share) navigator.share({ text: y }).catch(function (h) { if (!h || h.name !== "AbortError") kop(); }); else kop();
      }
    });
    return p;
  }

  /* ---------- Okuyuşum ---------- */
  function cizgi(L, m) {   /* son 8 hafta: sayfa başına uyarı */
    var W = {}, b = hafta(Date.now()), S = [], i; L.forEach(function (r) { var h = hafta(r.z), w = W[h] = W[h] || { n: 0, s: 0, k: 0 }; w.n += yerSay(uyari(r)); w.s += sf(r); w.k++; });
    for (i = 7; i >= 0; i--) { var h = haftaKay(b, -i), w = W[h]; S.push({ h: h, v: w && w.s >= .95 ? w.n / w.s : null, w: w }); } while (S.length > 4 && S[0].v == null) S.shift();
    var D = S.filter(function (x) { return x.v != null; }), en = Math.max.apply(null, D.map(function (x) { return x.v; }).concat(1)); if (!D.length) return L.length ? "<h4>Haftadan haftaya</h4><p class='ac'>Bir haftada bir sayfa kadar okuyunca haftanın durumu burada görünür.</p>" : "";
    var ad = function (h) { return new Date(h).toLocaleDateString("tr-TR", { day: "numeric", month: "short" }); }, son = D[D.length - 1], on = D[D.length - 2], oAd = on ? (on.h === haftaKay(son.h, -1) ? "önceki hafta" : ad(on.h) + " haftası") : "", sAd = son.h === b ? "Bu hafta" : ad(son.h) + " haftasında";
    var soz = !on ? sAd + " sayfa başına " + sayi(son.v) + " uyarı. Okudukça haftalar burada yan yana görünecek." : Math.abs(son.v - on.v) < .15 ? sAd + " " + oAd + "yla aynı: sayfa başına " + sayi(son.v) + "." : son.v < on.v ? sAd + " sayfa başına " + sayi(on.v) + " uyarıdan " + sayi(son.v) + " uyarıya indi." : sAd + " sayfa başına " + sayi(son.v) + " uyarı, " + oAd.replace(/hafta$/, "haftada").replace(/haftası$/, "haftasında") + " " + sayi(on.v) + ". Yeni yerler okurken artması tabiîdir.";
    return "<h4>Haftadan haftaya</h4><p class='ac'>" + soz + '</p><div class="gr" role="img" aria-label="Sayfa başına uyarı: ' + D.map(function (x) { return ad(x.h) + " haftası " + sayi(x.v); }).join(", ") + '">' + S.map(function (x) { return "<div>" + (x.v == null ? "<b></b>" : "<b>" + sayi(x.v) + '</b><i style="height:' + Math.max(3, Math.round(88 * x.v / en)) + 'px"></i>') + "<small>" + (x.h === b ? "bu hafta" : ad(x.h)) + "</small></div>"; }).join("") + '</div><p class="sm">Sayfa başına uyarı. Kısa kalınca iyidir.</p>';
  }
  function sek(r) { return r.m === "k" ? "k" + usK(r) : r.m; }   /* Kontrol modunun üç okuyuşu birbirine karışmaz: ölçüsü başka (1.1.2027) */
  function ac() {
    var mod = "", kac = 10, p = perde("Okuyuşum", ""), ic = p.querySelector(".ic");
    function ciz() {
      var L = benim(), M = ["kt", "ks", "km", "h", "e"].filter(function (m) { return L.some(function (r) { return sek(r) === m; }); }), b = hafta(Date.now()), B = L.filter(function (r) { return r.z >= b; });
      if (!L.length) { ic.innerHTML = '<div class="bs"><p><b>Henüz rapor yok.</b></p><p>Kur\'an okurken ekrana dokunup alttaki mikrofona basın; Kontrol, Hafız ya da Ezber modunda okuyun. Bitince raporunuz kendiliğinden burada toplanır.</p></div><p class="al">' + GIZ + "</p>"; return; }
      if (M.indexOf(mod) < 0) { var s = function (m) { return L.filter(function (r) { return sek(r) === m; }).length; }; mod = M.slice().sort(function (x, y) { return s(y) - s(x); })[0] || ""; }
      var X = L.filter(function (r) { return sek(r) === mod; }), Z = duzelen(X), ay = Date.now() - 30 * GUN, AC = Z.acik.filter(function (x) { return x.r.z >= ay; }), C = topla(AC).filter(function (t) { return t.n > 1; }).slice(0, 3), DZ = []; X.forEach(function (r) { if (r.z >= ay) DZ = DZ.concat(Z.D[r.i]); });
      var dn = yerSay(DZ), DW = []; DZ.slice().reverse().forEach(function (h) { if (h[4] && DW.indexOf(h[4]) < 0) DW.push(h[4]); }); var R = L.slice().reverse();
      ic.innerHTML = '<h4 class="bh">Bu hafta</h4>' + (B.length ? sayilar([[B.length, "okuyuş"], [sure(B.reduce(function (t, r) { return t + r.sn; }, 0)), "süre"], [sayi(B.reduce(function (t, r) { return t + (r.n ? sf(r) : r.a ? r.b - r.a + 1 : 0); }, 0)), "sayfa"]]) : '<p class="ac">Bu hafta henüz sesli okuyuş yok.</p>') +
        (M.length > 1 ? '<div class="sg" role="group" aria-label="Okuma modu">' + M.map(function (m) { return '<button type="button" data-m="' + m + '" aria-pressed="' + (m === mod) + '">' + MODK[m] + "</button>"; }).join("") + "</div>" : "") +
        (mod ? cizgi(X, mod) : "") +
        (C.length ? "<h4>Biraz daha çalışılacak yerler</h4><ul class='ck'>" + C.map(function (t) { return "<li><div><span>" + esc(t.ad) + "</span><b>" + t.n + " yerde</b></div>" + kelimeler(t.W, 5) + "</li>"; }).join("") + "</ul>" : "") +
        (dn ? '<h4>Düzelttikleriniz</h4><p class="iy">Son 30 günde uyarı çıkan ' + dn + " yeri sonradan düzgün okudunuz.</p>" + kelimeler(DW, 8) : "") +
        '<h4>Önceki okuyuşlar</h4><ul class="ls">' + R.slice(0, kac).map(function (r) { var n = yerSay(uyari(r)); return '<li><button type="button" data-r="' + esc(r.i) + '"><span><b>' + esc(baslik(r)) + "</b><small>" + gun(r.z) + " " + saat(r.z) + " · " + MOD[r.m] + (r.m === "k" ? ", " + US[usK(r)] : "") + " · " + sure(r.sn) + "</small></span><em>" + (r.m === "s" ? "" : n ? n + "<small>uyarı</small>" : "✓") + "</em></button></li>"; }).join("") + "</ul>" +
        (R.length > kac ? '<button type="button" class="an iki" data-i="cok">Daha eskiler (' + (R.length - kac) + ")</button>" : "") + '<p class="al">' + (M.length ? NOT + " Program geliştikçe sayılar az değişebilir. " : "") + GIZ + '</p><button type="button" class="sl" data-i="hepsil">Bütün raporları sil</button>'; kutula(ic);
    }
    ciz(); ic.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return; var y = ic.scrollTop;
      if (b.dataset.m) { mod = b.dataset.m; ciz(); ic.scrollTop = y; }
      else if (b.dataset.r) goster(b.dataset.r, function () { if (p.isConnected) { ciz(); ic.scrollTop = y; } });
      else if (b.dataset.i === "cok") { kac += 30; ciz(); ic.scrollTop = y; }
      else if (b.dataset.i === "hepsil") { if (!b.dataset.e) { b.dataset.e = 1; b.textContent = "Emin misiniz? Silmek için bir daha dokunun"; return; } var k = kim(); yaz(oku().filter(function (r) { return r.k && r.k !== k; })); ciz(); ic.scrollTop = 0; }
    });
    return p;
  }

  function bicim() {
    if (document.getElementById("rpS")) return; var s = document.createElement("style"); s.id = "rpS";
    s.textContent = ":root{--rpZ:#f3e6cb;--rpK:#fffdf8;--rpC:#dcc07a;--rpI:#e9dfc8;--rpH:var(--ust2,#245e4a)}:root[data-theme=dark]{--rpZ:var(--bg,#173a31);--rpK:var(--card,var(--kart,#22503f));--rpC:rgba(217,173,63,.5);--rpI:rgba(255,255,255,.13);--rpH:var(--ust2,#22507a)}@font-face{font-family:RpYazi;src:url(" + TABAN + "kuran-oku/scheherazade.woff2) format('woff2');font-display:swap}.rpP{--rk:var(--card,var(--kart,#fffdf8));--rc:var(--line,var(--cizgi,#e8dcc2));position:fixed!important;inset:0;z-index:10003!important;display:flex;align-items:stretch!important;justify-content:center;padding:0!important;background:rgba(0,0,0,.45)}.rpP .kutu{display:flex;flex-direction:column;box-sizing:border-box;width:100%;max-width:640px!important;height:100%;max-height:none!important;padding:0!important;border-radius:0!important;overflow:hidden!important;background:var(--rpZ);color:var(--ink,#1d2a24);font:500 1rem/1.45 system-ui,sans-serif;direction:ltr}" +
      ".rpP .bas{flex:none;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top)) 12px 8px 18px;border-bottom:2px solid #d9ad3f;background:var(--ust,var(--yesil,#0f3d2e));color:#f3e3b5}.rpP h2{flex:1;margin:0;font-size:1.25rem;font-weight:800;text-align:left}.rpP .x{flex:none;width:44px;height:44px;padding:0;border:1.5px solid rgba(217,173,63,.7);border-radius:50%;background:none;color:inherit;font:700 1.05rem/1 system-ui;cursor:pointer}.rpP .ic{flex:1 1 0;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;padding:12px 12px calc(20px + env(safe-area-inset-bottom))}.rpP .kr{margin:0 0 12px;padding:14px 14px 12px;border:1.5px solid var(--rpC);border-radius:18px;background:var(--rpK)}.rpP .kr h4{display:flex;align-items:center;gap:10px;margin:0 0 12px!important;font-size:1.1rem}.rpP .sm2{flex:none;box-sizing:border-box;width:36px;height:36px;padding:6px;border:1.5px solid #d9ad3f;border-radius:11px;background:var(--dB,#fbf0d6);fill:none;stroke:var(--dY,#245e4a);stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.rpP .kr>:last-child{margin-bottom:0}.rpP .ust{border:1.5px solid #d9ad3f;background:linear-gradient(160deg,var(--rpH),var(--ust,var(--yesil,#0f3d2e)));color:#fff}.rpP .ust h3{color:#ffe7a6}.rpP .ust .us p{color:#e9efe6!important}.rpP .ust h4{color:#ffe7a6}.rpP .ust .sy span{background:rgba(255,255,255,.1);border-color:rgba(255,231,166,.55);color:#fff}.rpP .ust .sy b{color:#ffe7a6}.rpP .ust .ac{color:#fff}.rpP .kr details,.rpP .kr summary{margin:0}.rpP .kr summary{gap:10px;font-size:1.1rem}.rpP .kr summary::after{margin-left:auto!important}.rpP .kr details[open] summary{margin-bottom:8px}" +
      ".rpP h3{margin:2px 0 2px;text-align:left;font-size:1.3rem;font-weight:800;line-height:1.25}.rpP p{margin:0 0 8px;text-align:left}.rpP .us p{color:var(--soft);font-size:.94rem}.rpP h4{margin:22px 0 8px;font-size:1.06rem;font-weight:800;color:inherit}.rpP .ic>h4:first-child{margin-top:4px}.rpP .ac b{font-weight:800}.rpP .iy{color:#1f6b45;font-weight:700}:root[data-theme=dark] .rpP .iy{color:#9fdcb8}" +
      ".rpP .sy{display:flex;gap:8px;margin:10px 0 0}.rpP .sy span{flex:1 1 0;min-width:0;padding:10px 4px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);text-align:center;font-size:.88rem;font-weight:600;line-height:1.25}.rpP .sy b{display:block;font-size:1.3rem;font-weight:800;white-space:nowrap}" +
      ".rpP ul{list-style:none;margin:0;padding:0}.rpP .bl li{margin:0 0 12px}.rpP .bl div,.rpP .ck div:first-child{display:flex;justify-content:space-between;gap:10px;font-weight:700}.rpP .bl i{display:block;height:10px;margin:5px 0 4px;border-radius:5px;background:linear-gradient(var(--r),var(--r)) 0/var(--w) 100% no-repeat,var(--rpI)}.rpP .bl small{display:block;color:var(--soft);font-size:.9rem;font-weight:500}.rpP .r1{--r:#b3190d}.rpP .r2{--r:#1455b3}.rpP .r3{--r:#9a4d00}.rpP .r4{--r:#7a1fa0}.rpP .r5{--r:#0a6b4c}:root[data-theme=dark] .rpP .r1{--r:#ff9d8f}:root[data-theme=dark] .rpP .r2{--r:#93c2ff}:root[data-theme=dark] .rpP .r3{--r:#ffb964}:root[data-theme=dark] .rpP .r4{--r:#dfaaf7}:root[data-theme=dark] .rpP .r5{--r:#7fdcb5}" +
      ".rpP .ck li{padding:9px 0;border-top:1px solid var(--rc)}.rpP .ck li:first-child{border-top:0;padding-top:0}.rpP .kl{display:flex;flex-wrap:wrap;align-items:center;gap:0 16px;margin:0 0 4px}.rpP .kl b,.rpP .wl b{font:400 1.55rem/1.75 RpYazi,serif}.rpP .kl i{font-style:normal;color:var(--soft);font-size:.92rem}.rpP details{margin:18px 0 0}.rpP summary{min-height:44px;display:flex;align-items:center;font-weight:800;cursor:pointer}.rpP summary::after{content:'▾';margin-left:8px}.rpP details[open] summary::after{content:'▴'}.rpP .wl li{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:4px 0;border-top:1px solid var(--rc)}.rpP .wl b{flex:none;order:2}.rpP .wl span{font-size:.94rem}" +
      ".rpP .gr{display:flex;align-items:flex-end;gap:2px;margin:6px 0 0;border-bottom:0}.rpP .gr div{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}.rpP .gr b{font-size:.92rem;font-weight:700}.rpP .gr i{display:block;width:min(24px,70%);margin-top:3px;border-radius:4px 4px 0 0;background:#2c7a52}:root[data-theme=dark] .rpP .gr i{background:#7fc79e}.rpP .gr small{align-self:stretch;box-sizing:content-box;min-height:2.4em;padding-top:5px;border-top:1px solid var(--rc);text-align:center;font-size:.76rem;line-height:1.2;color:var(--soft)}.rpP .dg:empty{display:none}.rpP .dgD{display:inline-flex;align-items:center;gap:8px;min-height:46px;padding:4px 18px 4px 14px;border:1.5px solid #d9ad3f;border-radius:23px;background:#245e4a;color:#fff;font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer}:root[data-theme=dark] .rpP .dgD{background:#ffd766;color:#12211a}.rpP .dgB{display:flex;flex-wrap:wrap;gap:8px}.rpP .dgA{min-height:46px;padding:4px 16px;border:1.5px solid #d9ad3f;border-radius:23px;background:transparent;color:inherit;font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer}.rpP .dgI[hidden]{display:none}.rpP .dgY{margin:12px 0 2px}.rpP .dgY .su{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-radius:5px;box-shadow:0 0 0 3px var(--dB,#fbf0d6)}.rpP .dgK{display:flex;align-items:center;gap:8px;min-height:44px;color:var(--soft);font-size:.92rem;cursor:pointer}.rpP .dgK input{width:20px;height:20px;margin:0;accent-color:#245e4a}.rpP .sm{color:var(--soft);font-size:.88rem}" +
      ".rpP .sg{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}.rpP .sg button{flex:1 1 30%;min-height:46px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--rpK);color:inherit;font:700 .98rem system-ui,sans-serif;cursor:pointer}.rpP .sg [aria-pressed=true]{background:#245e4a;color:#fff}:root[data-theme=dark] .rpP .sg [aria-pressed=true]{background:#ffd766;color:#12211a}" +
      ".rpP .ls li{border-top:1px solid var(--rc)}.rpP .ls li:first-child{border-top:0}.rpP .ls button{display:flex;align-items:center;gap:12px;width:100%;min-height:62px;padding:8px 0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}.rpP .ls span{flex:1;min-width:0}.rpP .ls b{display:block;font-weight:700;font-size:1.04rem;line-height:1.3}.rpP .ls small{display:block;color:var(--soft);font-size:.88rem;font-weight:500}.rpP .ls em{flex:none;box-sizing:border-box;min-width:54px;padding:7px 6px;border-radius:12px;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);text-align:center;font-style:normal;font-weight:800;font-size:1.15rem;line-height:1.1}.rpP .ls em small{font-size:.78rem}" +
      ".rpP .an{display:block;width:100%;min-height:52px;margin:4px 0 0;padding:6px 12px;border:2px solid #d9ad3f;border-radius:16px;background:#c9a24a;color:#1d2a24;font:800 1.05rem/1.2 system-ui,sans-serif;cursor:pointer}.rpP .an.iki{margin-top:8px;background:transparent;color:inherit;min-height:48px;font-size:1rem}.rpP .ds{display:flex;gap:8px;margin:10px 0 0}.rpP .ds button{flex:1 1 0;min-height:48px;padding:4px;border:1.5px solid #d9ad3f;border-radius:14px;background:var(--rpK);color:inherit;font:700 1rem/1.2 system-ui,sans-serif;cursor:pointer}.rpP .nt{margin:8px 0 0;font-weight:600}.rpP .nt:empty{display:none}.rpP .al{margin:18px 0 0;color:var(--soft);font-size:.88rem}.rpP .sl{display:block;min-height:44px;margin:8px 0 0;padding:0;border:0;background:none;color:inherit;font:600 .94rem system-ui,sans-serif;text-decoration:underline;cursor:pointer}.rpP .bs{padding:20px 0}";
    document.head.appendChild(s);
  }
  var TABAN = new URL("../", document.currentScript.src).href;
  window.HPRapor = { ekle: ekle, isaret: isaret, sil: sil, var: function (i) { return !!bul(i); }, say: function () { return benim().length; }, goster: goster, ac: ac };
})();
