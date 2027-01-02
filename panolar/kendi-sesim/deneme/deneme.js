/* Yeni dinleyici denemesinin ekranı (ne olduğu index.html'in başında). localStorage: hp_ql anahtar, hp_ql_son sonuçlar { kimlik: sonuç } */
(function () {
  "use strict";
  var $ = function (k) { return document.getElementById(k); }, IS = "cmsg_01Me72JYtKRCrR1Y2HjKrJaQ18MuCJaj3Nd7rMqjkvbpnV", LISTE = "2-okuyus-deneme";
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  /* kimlik, ad, sûre, ilk ayet, son ayet, bilerek yapılan yanlış */
  var D = [["d1", "İhlâs sûresi", 112, 1, 4], ["d2", "Kevser sûresi", 108, 1, 3], ["d3", "Asr sûresi", 103, 1, 3], ["d4", "Asr sûresi, seri", 103, 1, 3], ["d5", "Nâs sûresi", 114, 1, 6],
    ["y1", "kül hüvallâhü ehad", 112, 1, 1, "kaf yerine kef"], ["y2", "Allâhü's-semed", 112, 2, 2, "sad yerine sin"], ["y3", "lem yeled ve lem yûled", 112, 3, 3, "esre yerine üstün"],
    ["y4", "innâ a'teynâke", 108, 1, 1, "tı yerine te"], ["y5", "fesalli li rabbike ven-har", 108, 2, 2, "ha yerine hı"], ["y6", "innel insâne lefî hüsr", 103, 2, 2, "hı yerine he"],
    ["y7", "kul e'ûzü bi rabbin nâs", 114, 1, 1, "ayn yerine hemze"], ["y8", "mâlikin nâs", 114, 2, 2, "mim uzun"], ["y9", "ve lem yekün lehû küfüven", 112, 4, 4, "“ehad” okunmadı"], ["y10", "ellezîne yüvesvisü", 114, 5, 5, "“ellezî” yerine “ellezîne”"]];
  var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, yaz = function (k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} };
  var istemci = null, model = null, dal = "", canli = null, V = {}, SON = {}; try { SON = JSON.parse(al("hp_ql_son")) || {}; } catch (e) {}
  /* dal: "" boşta · "ac" hazırlanıyor · "din" kayıt dinleniyor · "can" canlı okunuyor · "gon" */
  function durum(t, uy) { $("du").textContent = t || ""; $("du").classList.toggle("uy", !!uy); }
  function hata(e) {
    var c = e && e.errorCause || {}, t = e && e.code ? e.code + (c.stage ? " / " + c.stage : "") + (c.reason ? " / " + c.reason : "") + (e.fix ? " · " + String(e.fix).slice(0, 200) : "") : String(e && e.message || e).slice(0, 200);
    SON.hata = new Date().toISOString().slice(0, 16) + " " + t; kaydet();
    durum(e && e.name === "NotAllowedError" || /permission/.test(t) ? "Mikrofon izni verilmedi." : "Olmadı: " + t + " Aşağıdaki “gönder” ile bana iletin, bakayım.", true);
  }
  function kaydet() { yaz("hp_ql_son", JSON.stringify(SON)); }
  function betik() {
    return window.QuranLab ? Promise.resolve() : new Promise(function (ok, yok) {
      var s = document.createElement("script"); s.src = "https://web.quranlab.ai/4/loader.js"; s.crossOrigin = "anonymous"; s.onload = ok;
      s.onerror = function () { s.remove(); yok(new Error("Dinleyicinin sitesine ulaşılamadı, interneti kontrol edin.")); }; document.head.appendChild(s);
    });
  }

  /* ---------- telefondaki kayıtlar ---------- */
  function kayitlar() {
    return new Promise(function (ok) {
      var a = indexedDB.open("hp-kendi-ses", 1); a.onupgradeneeded = function () { a.result.createObjectStore("a"); }; a.onerror = function () { ok(); };
      a.onsuccess = function () {
        var v = a.result, r = v.transaction("a", "readonly").objectStore("a").getAll(); r.onerror = function () { v.close(); ok(); };
        r.onsuccess = function () { r.result.forEach(function (x) { if (x.m && String(x.k).indexOf(LISTE + ":") === 0) V[x.k.slice(LISTE.length + 1)] = x.m; }); v.close(); ok(); };
      };
    }).catch(function () {});
  }
  function coz(m) {   /* mp3 → 16 kHz tek kanal */
    return new Blob([m]).arrayBuffer().then(function (b) { return new OfflineAudioContext(1, 16000, 16000).decodeAudioData(b); }).then(function (s) { return s.getChannelData(0).slice(); });
  }

  /* ---------- karar ---------- */
  var AD = { cons_sub: "harf", cons_del: "harf eksik", vowel_sub: "hareke", vowel_del: "hareke eksik", vowel_ins: "fazla hareke", short_to_long: "uzatılmış", long_to_short: "kısa kalmış", insertion: "fazla hece", kelime: "kelime okunmamış" };
  var beklenen = {};
  function dizi(d) {   /* ayetlerin sesleri arka arkaya; kelime çizgisi çıkarılır, kelimeler sıradan numaralanır */
    if (beklenen[d[0]]) return Promise.resolve(beklenen[d[0]]);
    var R = model.reference, P = [], W = [], n = 0, c = model.tokens.wordBar; if (!R) return Promise.reject(new Error("Beklenen sesler bu sürümde yok."));
    return (R.isDownloaded ? Promise.resolve() : R.fetch()).then(function tek() {
      var s = d[3] + (tek.i || 0); if (s > d[4]) return beklenen[d[0]] = { P: P, W: W };
      return R.units(d[2], s).then(function (u) { for (var i = 0; i < u.units.length; i++) if (u.units[i] !== c) { P.push(u.units[i]); W.push(n + u.words[i]); } n += u.wordCount; tek.i = (tek.i || 0) + 1; return tek(); });
    });
  }
  var KUME = ["strict", "balanced", "sensitive", "very_sensitive"];
  function karar(H, d, bag) {
    var a = H.get("log_probs"), b = H.get("inter1_log_probs"), K = model.calibration, ok = model.tokens;
    return dizi(d).then(function (z) {
      var A = HPYargi.hazir(a.values, a.frames, a.classes, ok.blank, null), B = b ? HPYargi.hazir(b.values, b.frames, b.classes, ok.blank, ok.wordBar) : A, f = {};
      try { f = K.context(bag).fusion.a || {}; } catch (e) {}
      var agir = function (c) { var g = typeof f === "number" ? f : f[c === "kelime" ? "cons_del" : c]; return typeof g === "number" ? g : .5; }, t0 = performance.now();
      var y = HPYargi.yargila(A, B, Math.min(a.frames, b ? b.frames : a.frames), z.P, z.W, agir), ad = function (q) { return q.map(function (x) { return ok.name(x); }).join(""); };
      return { ms: Math.round(performance.now() - t0), lp: +(y.lp / z.P.length).toFixed(2), bek: ad(z.P), L: y.L.map(function (x) {
        var k = -1; if (K) KUME.some(function (s, i) { var e = null; try { e = K.threshold(bag, x.c === "kelime" ? "cons_del" : x.c, s); } catch (h) {} if (typeof e === "number" && x.p > e) { k = i; return true; } });
        return { c: x.c, w: x.w + 1, e: ad(z.P.slice(x.i, x.j)), q: ad(x.q), p: +x.p.toFixed(1), k: k };   /* k: hangi ölçüde uyarı olur (0 en sıkı), -1 hiçbiri */
      }) };
    });
  }

  /* ---------- dinletme ---------- */
  function bitti(d, H, bag, ek) {
    return karar(H, d, bag).then(function (s) { var c = H.decoded(); Object.assign(s, ek, { duy: c.text, t: new Date().toISOString().slice(0, 16) }); (SON[d[0]] = SON[d[0]] || {})[ek.can ? "can" : "kay"] = s; delete SON.g; kaydet(); });
  }
  function kayitDinle(d) {
    return coz(V[d[0]]).then(function (ses) {
      var t0 = performance.now(), bag = model.defaultContext, s = model.session({ sampleRate: 16000 });
      for (var i = 0; i < ses.length; i += 5120) s.push(ses.subarray(i, i + 5120));
      return s.finish().then(function (H) { return bitti(d, H, bag, { sn: +(ses.length / 16000).toFixed(1), is: Math.round(performance.now() - t0) }); });
    });
  }
  function hepsi() {
    var L = D.filter(function (d) { return V[d[0]]; }), i = 0; dal = "din";
    return (function sonraki() {
      if (i >= L.length) { dal = ""; durum("Bitti. Şimdi sonucu gönderebilirsiniz."); ciz(); return; }
      durum((i + 1) + " / " + L.length + " dinleniyor: " + L[i][1]); ciz(); return kayitDinle(L[i++]).then(sonraki);
    })().catch(function (e) { dal = ""; hata(e); ciz(); });
  }
  function canliBasla(d) {
    dal = "can"; canli = { d: d, bag: model.defaultContext, g: [], n: 0, t0: 0, s: null }; var c = canli; durum("Mikrofon açılıyor…"); ciz();
    model.listen({ onChunk: function (k) {   /* her sesin okunmasından ekrana gelmesine kadar geçen süre ölçülür */
      var L = k.decoded.tokens, an = performance.now(); if (!c.t0) c.t0 = an - k.endMs;
      for (; c.n < L.length; c.n++) c.g.push(an - c.t0 - L[c.n].peakMs); var e = $("can"); if (e) e.textContent = k.decoded.text;
    } }).then(function (s) { c.s = s; durum("Okuyun, bitince “Bitir”e basın."); ciz(); }).catch(function (e) { dal = ""; canli = null; hata(e); ciz(); });
  }
  function canliBitir() {
    var c = canli; if (!c || !c.s) return; canli = null; durum("Bakılıyor…"); dal = "din"; ciz(); var t0 = performance.now();
    c.s.finish().then(function (H) { var g = c.g.sort(function (x, y) { return x - y; }); return bitti(c.d, H, c.bag, { can: 1, is: Math.round(performance.now() - t0), gec: g.length ? [Math.round(g[g.length >> 1]), Math.round(g[Math.floor(g.length * .9)])] : null }); })
      .then(function () { dal = ""; durum("Bitti."); ciz(); }).catch(function (e) { dal = ""; hata(e); ciz(); });
  }

  /* ---------- ekran ---------- */
  function el(t, c, y) { var e = document.createElement(t); if (c) e.className = c; if (y != null) e.textContent = y; return e; }
  function sonucYaz(li, s, bas) {
    li.appendChild(el("p", "ar", s.duy || "(ses duyulmadı)"));
    /* kelime başına en ağır basan tek yanlış; Arapça harf satırın sırasını bozmasın diye <bdi> */
    var W = {}; s.L.forEach(function (x) { if (x.k >= 0 && x.k < 2 && (!W[x.w] || x.p > W[x.w].p)) W[x.w] = x; });
    var U = Object.keys(W).map(function (w) { return W[w]; }), p = el("p", "so", bas + (U.length ? "" : "yanlış bulmadı.")); li.appendChild(p);
    U.slice(0, 6).forEach(function (x) {
      var q = el("p", "so"); q.append(el("b", "", x.w + ". kelime: " + AD[x.c])); li.appendChild(q); if (x.c === "kelime") return;
      q.append(" "); if (x.e) q.append(el("bdi", "", x.e)); if (x.e && x.q) q.append(" yerine "); if (x.q) q.append(el("bdi", "", x.q));
    });
    if (U.length > 6) li.appendChild(el("p", "so", "ve " + (U.length - 6) + " kelime daha"));
  }
  function ciz() {
    var n = D.filter(function (d) { return V[d[0]]; }).length, son = D.some(function (d) { return SON[d[0]]; }) || SON.hata;
    $("ank").hidden = !!al("hp_ql"); $("is").hidden = !al("hp_ql"); $("bas").hidden = $("inK").hidden = !!model; $("bas").disabled = !!dal; $("anD").disabled = !!dal;
    $("hep").hidden = !model || !n; $("hep").disabled = !!dal; $("gon").hidden = !son; $("gon").disabled = !!dal || !!SON.g; $("gon").textContent = SON.g ? "Gönderildi ✓" : "Sonucu Claude’a gönder";
    var L = $("L"); L.textContent = ""; if (!model && !son) return;
    D.forEach(function (d) {
      var li = el("li"), us = el("div", "us"), ad = el("div", "", d[1]), b = el("button", "ik"), bu = canli && canli.d === d, s = SON[d[0]] || {}; us.append(ad, b); li.appendChild(us); L.appendChild(li);
      ad.appendChild(el("small", "", (d[5] ? "Bilerek yanlış: " + d[5] : "Doğru okuyuş") + (V[d[0]] ? "" : " · kaydı yok")));
      b.type = "button"; b.textContent = bu ? "Bitir" : "Canlı oku"; b.disabled = !model || (bu ? !canli.s : !!dal); b.onclick = function () { if (bu) canliBitir(); else canliBasla(d); };
      if (bu) { var c = el("p", "ar"); c.id = "can"; li.appendChild(c); return; }
      if (s.kay) sonucYaz(li, s.kay, "Kayıttan: "); if (s.can) sonucYaz(li, s.can, "Canlı: ");
    });
  }
  function ozet() {
    var m = "Yeni dinleyici denemesinin sonucu (" + (SON.mod || "model açılmadı") + ", " + navigator.userAgent.replace(/^.*?\(([^)]*)\).*$/, "$1").slice(0, 60) + "). k: 0 en sıkı ölçüde uyarı … 3, -1 hiçbiri.\n" + (SON.hata ? "Hata: " + SON.hata + "\n" : "");
    D.forEach(function (d) { ["kay", "can"].forEach(function (t) {
      var s = (SON[d[0]] || {})[t]; if (!s) return;
      m += "\n" + d[0] + " " + t + (d[5] ? " [" + d[5] + "]" : "") + " sn " + (s.sn || "-") + ", işlem " + s.is + " ms, karar " + s.ms + " ms" + (s.gec ? ", gecikme ortanca/%90 " + s.gec.join("/") + " ms" : "") + ", lp " + s.lp + "\nbek: " + s.bek + "\nduy: " + s.duy + "\n"
        + s.L.filter(function (x) { return x.k >= 0 || x.p > 2; }).slice(0, 14).map(function (x) { return x.w + ":" + x.c + ":" + x.e + ">" + x.q + "=" + x.p + "/" + x.k; }).join(" ") + "\n";
    }); });
    return m.slice(0, 19000);
  }
  function gonder() {
    var m = ozet(), h = 5381; for (var i = 0; i < m.length; i++) h = (h * 33 ^ m.charCodeAt(i)) >>> 0; dal = "gon"; durum("Gönderiliyor…"); ciz();
    fetch(API, { method: "POST", redirect: "follow", body: JSON.stringify({ op: "talepClaude", k: al("hp_key"), i: "ql" + h.toString(36) + m.length, m: "Uygulamadan cevap\n\nİş: " + IS + "\n" + m }) }).then(function (r) { return r.json(); })
      .then(function (j) { if (!j.gitti) throw new Error(j.hata || "Gönderilemedi."); SON.g = 1; kaydet(); durum("Ulaştı."); })
      .catch(function (e) { durum("Gönderilemedi: " + (e.message || "internet yok") + " Yeniden deneyin.", true); }).then(function () { dal = ""; ciz(); });
  }

  $("geri").onclick = function () { if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.href = "../../oku/"; };
  if (!al("hp_key")) { $("bilgi").textContent = "Bu sayfa yalnız yönetici içindir."; return; }
  $("anT").onclick = function () { var a = (/qlk_v1_[\w-]{8,}/.exec($("an").value) || [])[0]; if (!a) { $("an").value = ""; $("an").placeholder = "qlk_v1_ ile başlamalı"; $("an").focus(); return; } yaz("hp_ql", a); $("an").value = ""; durum(""); ciz(); };
  $("anD").onclick = function () { if (istemci) { yaz("hp_ql", ""); location.reload(); } else { yaz("hp_ql", ""); ciz(); } };
  $("bas").onclick = function () {
    dal = "ac"; durum("Dinleyici hazırlanıyor…"); ciz(); delete SON.hata;
    betik().then(function () { return istemci || QuranLab.TajweedClient.create({ key: al("hp_ql") }); }).then(function (c) {
      istemci = c; return c.prefetch({ onProgress: function (p) { if (p.bytesTotal) durum("İniyor: yüzde " + Math.floor(100 * p.bytesDone / p.bytesTotal)); } });
    }).then(function () { durum("Açılıyor…"); return istemci.model(); }).then(function (m) {
      model = m; SON.mod = m.version + " " + m.defaultContext; dal = ""; durum(Object.keys(V).length ? "Hazır. Kayıtlarınızı dinletebilir ya da canlı okuyabilirsiniz." : "Hazır. Bu telefonda deneme kaydı yok, canlı okuyabilirsiniz."); kaydet(); ciz();
    }).catch(function (e) { dal = ""; hata(e); ciz(); });
  };
  $("kuK").checked = !!al("hp_ql_ac"); $("kuK").onchange = function () { yaz("hp_ql_ac", this.checked ? "1" : ""); };   /* oku/okuyus.js okur */
  $("hep").onclick = hepsi; $("gon").onclick = gonder;
  ciz(); kayitlar().then(ciz);
})();
