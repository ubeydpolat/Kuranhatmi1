/* Yeni dinleyici (Quran Lab, TajweedFormer) "Okuyuşu düzelt"te, sayfa tarafı (2027-01-02, kullanıcı istedi). Yalnız yönetici: hp_key, hp_ql (anahtarı, kendi-sesim/deneme/ sayfasında
   elle girilir, depoya yazılmaz) ve hp_ql_ac (aynı sayfadaki "Okuyuşu düzelt'te kullan"). Ses telefondan çıkmaz. Ne yaptığı ve haberleşme ikinci.js'in başında.
   Okuyuculara AÇILMAZ: program birkaç okuyuştan sonra İngilizce "kaydını paylaş" penceresi gösterir, kapatılamaz. */
(function () {
  "use strict";
  if (window.HPIkinciS) return; var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var MODEL = null, acikS = null;
  function model() {
    if (MODEL) return MODEL;
    MODEL = (window.QuranLab ? Promise.resolve() : new Promise(function (ok, yok) { var s = document.createElement("script"); s.src = "https://web.quranlab.ai/4/loader.js"; s.crossOrigin = "anonymous"; s.onload = ok; s.onerror = function () { s.remove(); yok(new Error("ulaşılamadı")); }; document.head.appendChild(s); }))
      .then(function () { return window.HPQL || QuranLab.TajweedClient.create({ key: al("hp_ql") }); }).then(function (c) { window.HPQL = c; return c.model(); });
    MODEL.catch(function () { MODEL = null; }); return MODEL;
  }
  function bilgi(m) {
    var n = m.tokens.count, ad = [], es = {}, ag = .5, K = m.calibration, b = m.defaultContext; for (var i = 0; i < n; i++) ad.push(i === m.tokens.blank ? "" : i === m.tokens.wordBar ? "|" : m.tokens.name(i));
    ["vowel_sub", "vowel_del", "vowel_ins", "short_to_long", "long_to_short", "cons_sub", "cons_del"].forEach(function (c) { var e = null; try { e = K.threshold(b, c, "strict"); } catch (h) {} if (typeof e === "number") es[c] = e; });
    try { ag = K.context(b).fusion.a; } catch (h) {} return { ad: ad, esik: es, agir: JSON.parse(JSON.stringify(ag == null ? .5 : ag)) };
  }
  /* ayetin kelimeleri ve her birinin doğru okunuşları: [dizi, yalnız baştan başlarken mi, yalnız durunca mı] */
  function ayet(m, v) {
    var x = v.split(":"), R = m.reference, c = m.tokens.wordBar;
    var kisa = function (u) { var o = [[u, 0, 0]], s = function (x) { return /^[aiu]$/.test(m.tokens.name(x)); }, n = u.length; if (n > 2 && s(u[n - 1])) o.push([u.slice(0, -1), 0, 1]); if (n > 3 && /^[نں]$/.test(m.tokens.name(u[n - 1])) && s(u[n - 2])) o.push([u.slice(0, -2), 0, 1]); return o; };
    return R.units(+x[0], +x[1]).then(function (u) {
      var W = []; for (var i = 0; i < u.wordCount; i++) W.push([]); u.units.forEach(function (t, i) { if (t !== c) W[u.words[i]].push(t); });
      return (R.words ? R.words(+x[0], +x[1]) : Promise.reject()).then(function (L) {
        return W.map(function (w, i) { var o = [[w, 0, 0]], G = {}; G[w.join()] = 1; (L[i] && L[i].forms || []).forEach(function (f) { var k = f.units.join(); if (G[k] || !f.units.length) return; G[k] = 1; o.push([f.units, f.start === "ibtida" ? 1 : 0, f.end === "waqf" ? 1 : 0]); }); return o; });
      }).catch(function () { return W.map(kisa); });
    });
  }
  /* isci: okuyuş kontrolünün arka planı · once: bu dosya inene kadar ondan gelenler */
  function bagla(isci, once) {
    if (acikS) { acikS.birak(); acikS = null; }
    var m = null, s = null, kuy = [], n = 0, bitti = false, haz = 0, ist = {}, AY = [], bu = {}, hata = function (e) { haz = 0; try { console.warn("yeni dinleyici: " + (e && (e.code || e.message) || e)); } catch (x) {} if (!bitti) { bitti = true; bu.olmadi = 1; s = null; kuy = []; isci.removeEventListener("message", gel); isci.postMessage({ v4: { son: 1 } }); } };
    function oturum() {
      isci.postMessage({ v4: { yeni: n } }); var t = s = m.session({ sampleRate: 16000, heads: ["log_probs", "inter1_log_probs"], onChunk: function (k) {
        if (s !== t && !t.bit) return; var a = k.heads.get("log_probs"), b = k.heads.get("inter1_log_probs") || a; if (!a || !a.frames) return; haz = 1; var x = a.values.slice(), y = b.values.slice(); isci.postMessage({ v4: { n: Math.min(a.frames, b.frames), a: x, b: y } }, [x.buffer, y.buffer]);
      }, onEvent: function (e) { if (e.type === "ended" && s === t) s = null; } });   /* telefon ekranı kapanınca dinleyici oturumu kendisi bitirir, sonraki seste yenisi açılır */
    }
    function yolla() { if (!m || bitti) return; try { while (kuy.length) { if (!s) oturum(); var x = kuy.shift(); s.push(x); n += x.length; } } catch (e) { hata(e); } }
    function ref() { if (!m || bitti) return; AY.forEach(function (v) { if (ist[v] || !/^\d+:\d+$/.test(v)) return; ist[v] = 1; ayet(m, v).then(function (w) { var o = {}; o[v] = w; isci.postMessage({ v4: { ref: o } }); }, function () {}); }); }
    function bit() { if (bitti) return; bitti = true; var t = s, son = function () { s = null; if (acikS === bu) acikS = null; isci.postMessage({ v4: { son: 1 } }); }; isci.removeEventListener("message", gel); if (!t) return son(); t.bit = 1; t.finish().then(function () { setTimeout(son, 0); }, son); }
    function gel(e) { var d = e.data; if (d.v4s) { kuy.push(d.v4s); yolla(); } else if (d.v4bit) { if (m) yolla(); bit(); } else if (d.v4dur) bu.birak(); }
    isci.addEventListener("message", gel); (once || []).forEach(function (d) { gel({ data: d }); });
    model().then(function (x) { if (bitti || uyudu) return; m = x; var R = m.reference; return (R && !R.isDownloaded ? R.fetch().catch(function () {}) : Promise.resolve()).then(function () { if (bitti) return; isci.postMessage({ v4: bilgi(m) }); ref(); yolla(); }); }).catch(hata);
    bu.ay = function (L) { AY = L; ref(); }; bu.hazir = function () { return !!haz; };
    bu.birak = function () { if (bitti && !s) return; bitti = true; isci.removeEventListener("message", gel); var t = s; s = null; kuy = []; if (t && !t.bit) try { t.cancel().catch(function () {}); } catch (e) {} if (acikS === bu) acikS = null; };
    /* uygulamadan çıkılınca kayıt duraklar, yeni dinleyici bellekten bırakılır; dönünce yeniden açılır, kaldığı yerden sürer */
    bu.uyu = function () { var t = s; s = null; m = null; haz = 0; if (t && !t.bit) try { t.cancel().catch(function () {}); } catch (e) {} };
    bu.uyan = function () { if (!bitti) model().then(function (x) { if (bitti || uyudu || acikS !== bu) return; m = x; isci.postMessage({ v4: bilgi(m) }); ref(); yolla(); }).catch(hata); };
    acikS = bu; return bu;
  }
  /* bellek: iki dinleyici birden arkada durursa telefon sayfayı kapatabilir (kullanıcı bildirdi, 02.01.2027: dönünce ana ekran açıldı) */
  var uyz = 0, uyudu = false;
  document.addEventListener("visibilitychange", function () {
    clearTimeout(uyz); if (!document.hidden) { if (uyudu) { uyudu = false; if (acikS) acikS.uyan(); } return; }
    uyz = setTimeout(function () { var c = window.HPQL; if (!document.hidden || !c || typeof c.close !== "function") return; uyudu = true; if (acikS) acikS.uyu(); window.HPQL = null; MODEL = null; try { Promise.resolve(c.close()).catch(function () {}); } catch (e) {} }, 1500);
  });
  window.HPIkinciS = { bagla: bagla };
})();
