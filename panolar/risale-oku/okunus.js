/* Risale: "Okunuşu düzelt" (2026-12-31, kullanıcı istedi). Sesli okuma açıkken kelimeye basılı tutunca açılır (dinleme kapalıyken basılı tutma
   menüsündeki "Okunuşu düzelt"ten); yalnız yönetici, dosya da yalnız onda yüklenir (index.html).
   Ses durur, kelimenin nasıl okunduğu dinlenir, doğrusu sesle söylenir ya da yazıyla tarif edilir; pencere kapanınca dinleme sürer.
   Kaydedilenler telefonda durur (IndexedDB "hp-okunus"), son kayıttan 1 dakika, ilkinden en geç 3 dakika sonra gider; arka arkaya düzeltilenler birlikte gitsin
   diye. Dinleme ya da sayfa kapanınca, ekran kararınca, kitap sonradan açılınca ve "Şimdi gönder" ile hemen. (İlk hâli 15 dakikaydı, telefon uykuya geçince 34 dakika
   bekledi; 31.12.2026, kullanıcı hızlanmasını istedi.) Gidemezse 1, 2, 4… en çok 15 dakikada bir yeniden denenir.
   Sesler Drive'a tek mp3 olarak konur: kendi-ses-okunus-<kimlik>.mp3, biçimi "Sesimle düzelt"inki gibidir (ID3 TXXX "kendi-sesim"; kendi-sesim/arac/kes.py keser).
   Liste, talepClaude ile "Dinleme düzeltmesi" diye başlayan yazıda gider (CLAUDE.md "Dinlerken düzeltme").
   Yeni okunuş (aynı gün, kullanıcı istedi): yapay ses düzeltmeyi okuyunca numunesi "Yeni okunuşlar" penceresinde eskisiyle yan yana dinlenir, İyi / Olmadı denir;
   kitaba ondan sonra konur. Açılışı: haberdeki "Oraya git" (?nu=1) ya da düzeltme penceresindeki düğme. Numuneler Drive'dan gelir (Hatimyeral.gs: numune_).
   Hatırlatma (aynı gün, kullanıcı istedi: aynı düzeltmeyi başka yerde unutup yeniden yapmasın): gönderilen kelimeler rk_okunus_gitti'de 180 gün durur; aynı ya da ek
   almış hâli başka sayfada, başka kitapta seçilince pencerenin üstünde nerede düzeltildiği yazar (hatirlat). Program genelinde yenilenen kelimeler
   ses/duzeltilen.json'dadır: [{ k: [kelimeler], y: ne değişti, t: gün, acik: [yeni okunuşun açıldığı kitaplar] }]; açılmış kitapta hatırlatılmaz.
   Hatırlatma göndermeye engel olmaz: aynı yazılan kelime yerine göre başka okunabilir.
   Kayıt kısmı kendi-sesim/kayit.js'teki gibidir: birinde düzeltilen mikrofon kusuru ötekinde de düzeltilmeli. */
(function () {
  "use strict";
  if (!window.rkDinle || window.rkOkunus) return;
  var BEKLE = 6e4, ENCOK = 18e4, EN = 40, aksi = 0, tekrar = null;   /* EN: bir göndermede en çok kaç kelime · aksi: art arda kaç kez gönderilemedi */
  var L = {}, vt = null, pen = null, gidiyor = false, topZ = 0, ustte = null;   /* L: bekleyenler, anahtar → kayıt · pen: açık pencere · ustte: "Yeni okunuşlar"ın üstüne açılacak düzeltme penceresi kapanınca çağrılır */
  var mesgul = function () { return pen && !pen.liste; };   /* düzeltme yazılırken gönderilmez; "Yeni okunuşlar" açıkken gönderilir */
  var ipucu = function (t) { if (window.rkIpucu) rkIpucu(t); }, titre = function () { try { navigator.vibrate(20); } catch (e) {} };
  var arapca = function (t) { return /[\u0621-\u064a]/.test(t); };
  var el = function (e, s, t) { e = document.createElement(e); if (s) e.className = s; if (t) e.textContent = t; return e; };
  var dug = function (s, t, f) { var b = el("button", s, t); b.type = "button"; b.onclick = f; return b; };

  var st = document.createElement("style");
  st.textContent = ".oknP .kutu{position:relative;text-align:center;font:400 1rem/1.45 system-ui,sans-serif;direction:ltr}.oknP .kp{position:absolute;top:6px;right:6px;width:46px;height:46px;border:0;border-radius:50%;background:none;color:var(--ink);font-size:1.25rem}" +
    ".oknP button{font:600 1rem/1.2 system-ui,sans-serif;color:var(--ink);cursor:pointer;touch-action:manipulation}.oknP button:disabled{opacity:.5}.oknP [hidden]{display:none!important}" +
    ".oknP .kl{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;margin:2px 0}.oknP .kl button{min-height:44px;padding:4px 8px;border:1.5px solid transparent;border-radius:10px;background:none;font:500 1.08rem/1.3 system-ui,sans-serif;color:var(--soft)}.oknP .kl .ar{font:1.5rem/1.6 KuranYazi,serif}" +
    ".oknP .kl .s{border-color:#d9ad3f;background:rgba(217,173,63,.25);color:var(--ink);font-weight:700}.oknP .kc{margin:0 0 10px;font-size:.88rem;color:var(--soft)}" +
    ".oknP .ik{min-height:48px;padding:8px 14px;border:1.5px solid var(--line);border-radius:14px;background:var(--sayfa)}.oknP .sr{display:flex;flex-wrap:wrap;gap:8px}.oknP .sr button{flex:1 1 0;min-width:0}" +
    ".oknP .mk{margin:12px 0 0;padding:10px;border:1.5px solid var(--line);border-radius:16px}.oknP .bas{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-width:210px;min-height:54px;padding:8px 24px;border:0;border-radius:27px;background:#b3261e;color:#fff;font-weight:700}.oknP .bas:before{content:'';width:16px;height:16px;border-radius:50%;background:#fff}.oknP.kay .bas:before{border-radius:3px}" +
    ".oknP .du{margin:8px 0 0;font-size:.92rem}.oknP .du.uy{color:#b3261e;font-weight:600}:root[data-theme=dark] .oknP .du.uy{color:#ffb4ab}.oknP .sv{height:6px;margin:8px auto 0;max-width:240px;border-radius:3px;background:var(--line);overflow:hidden;visibility:hidden}.oknP .sv i{display:block;height:100%;transform-origin:0 0;transform:scaleX(0);background:#2e9b72}.oknP.kay .sv{visibility:visible}.oknP .mk .sr{margin-top:8px}" +
    ".oknP textarea{display:block;width:100%;box-sizing:border-box;margin:12px 0;padding:10px 12px;border:1.5px solid var(--line);border-radius:14px;background:var(--sayfa);color:var(--ink);font:400 1rem/1.4 system-ui,sans-serif;resize:none}" +
    ".oknP .nu{margin:0 0 12px;padding:12px;border:1.5px solid var(--line);border-radius:16px}.oknP .nu b{display:block;font-size:1.12rem;line-height:1.5}.oknP .nu b.ar{font:1.6rem/1.7 KuranYazi,serif}.oknP .nu small{display:block;margin-bottom:8px;color:var(--soft);font-size:.88rem}.oknP .nu .sr+.sr{margin-top:8px}.oknP .nu textarea{margin:8px 0 0}" +
    ".oknP .ts{margin-top:10px;padding-top:10px;border-top:1px solid var(--line)}.oknP .ts input{display:block;width:100%;box-sizing:border-box;min-height:48px;padding:8px 12px;border:1.5px solid var(--line);border-radius:14px;background:var(--sayfa);color:var(--ink);font:400 1rem/1.4 system-ui,sans-serif}.oknP .tc{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.oknP .tc button{flex:1 1 80px;min-height:44px;padding:4px 6px;white-space:nowrap;border:1.5px solid var(--line);border-radius:10px;background:none;color:var(--ink);font:500 .92rem/1.2 system-ui,sans-serif}.oknP .tc .s{border-color:#d9ad3f;background:rgba(217,173,63,.25);font-weight:700}.oknP .ts [hidden]{display:none}.oknP .tn{margin:8px 0 0;font-size:.88rem;color:var(--soft)}.oknP .tn .ar{font:1.4rem/1.6 KuranYazi,serif;color:var(--ink)}.oknP .tn.uy{color:#b3261e}:root[data-theme=dark] .oknP .tn.uy{color:#ffb4ab}" +
    ".oknP .iy[aria-pressed=true]{background:#1f6b4f;border-color:#1f6b4f;color:#fff}.oknP .ol[aria-pressed=true]{background:#b3261e;border-color:#b3261e;color:#fff}.oknP .hz{margin:0 0 10px;padding:8px 12px;border-radius:12px;background:rgba(217,173,63,.2);font-size:.92rem}" +
    ".oknP .ana{background:#c9a24a;border-color:#c9a24a;color:#1d2a24;font-weight:700}.oknP .al{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;margin-top:8px}.oknP .al button{min-height:44px;padding:4px 2px;border:0;background:none;text-decoration:underline;text-underline-offset:3px;font-size:.93rem}";
  document.head.appendChild(st);

  /* ---------- telefondaki kayıtlar ---------- */
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var a = indexedDB.open("hp-okunus", 1); a.onupgradeneeded = function () { a.result.createObjectStore("a"); }; a.onsuccess = function () { ok(a.result); }; a.onerror = function () { vt = null; yok(a.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("a", tur), r = f(t.objectStore("a")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  var koy = function (x) { return depo("readwrite", function (s) { return s.put(x, x.k); }).then(function () { L[x.k] = x; }); };
  var sil = function (k) { delete L[k]; return depo("readwrite", function (s) { return s.delete(k); }).catch(function () {}); };
  var hepsi = function () { return Object.keys(L).map(function (k) { return L[k]; }).sort(function (a, b) { return a.z - b.z; }); };

  /* dinleme: bir parça ayrı oynatıcıda çalar, kitabın sesi yerinde kalır. ciz: başlayınca ve durunca, hata: çalınamayınca */
  function calar(ciz, hata) {
    var p = null;
    function sus() { if (!p) return; var b = p; p = null; clearInterval(b.z); b.a.pause(); if (/^blob:/.test(b.sil || "")) URL.revokeObjectURL(b.sil); ciz(); }
    return { ad: function () { return p && p.ad; }, sus: sus, oynat: function (ad, u, t0, t1, sil) {
      if (p && p.ad === ad) { sus(); return; } sus(); var a = new Audio(), b = p = { ad: ad, a: a, sil: sil ? u : "" }; a.preload = "auto"; a.src = u;
      if (t0) { a.currentTime = Math.max(0, t0 - .05); a.addEventListener("loadedmetadata", function () { if (a.currentTime < t0 - .3) a.currentTime = Math.max(0, t0 - .05); }, { once: true }); }
      if (t1) b.z = setInterval(function () { if (a.currentTime >= t1 + .05 && p === b) sus(); }, 25);
      a.onended = function () { if (p === b) sus(); }; ciz();
      a.play().catch(function (e) { if (p !== b || e && e.name === "AbortError") return; sus(); hata("Ses açılamadı. İnternet bağlantınıza bakın."); });
    } };
  }

  /* ---------- taslak: yapay ses düzeltmeyi hemen telefonda okur (taslak.js; 31.12.2026, kullanıcı istedi) ---------- */
  var KNo = 0, TI = null, TIn = 0, TNo = 0, TCb = null, TKap = 0, TG = "rk_taslak";   /* TI: arka plan işçisi · TIn: inen pay (0-1) · TCb: { no, f } bekleyen okuma · rk_taslak: 1 indi, 2 iniyor ya da açılıyor (öyle kaldıysa yarım kalmıştır, yeniden sorulur) */
  var tg = function (v) { try { if (v == null) return localStorage.getItem(TG); localStorage.setItem(TG, v); } catch (e) {} return ""; };
  function taslakKapat() { clearTimeout(TKap); if (TI) TI.terminate(); TI = null; TCb = null; }
  /* g: { ks } Arapça: söylenen kayıt · { yazi } Türkçe: okunduğu gibi · f({ p } | { ses, duy } | { hata }) */
  function taslak(g, f) {
    var no = ++TNo, bitti = function (y) { if (TCb && TCb.no === no) { TCb = null; f(y); } }; clearTimeout(TKap); TCb = { no: no, f: f };
    if (!TI) {
      tg("2"); TI = new Worker("taslak.js?v=20261231b"); TI.onerror = function () { var c = TCb; taslakKapat(); tg("0"); if (c) c.f({ hata: 1 }); };
      TI.onmessage = function (e) {
        var y = e.data; if (y.in != null) { TIn = y.in; if (TCb) TCb.f({ in: y.in }); return; } if (y.p != null) { tg("1"); }
        if (TCb && y.no === TCb.no) { if (y.p != null) TCb.f(y); else { var c = TCb; TCb = null; if (y.hata) { if (tg() !== "1") { taslakKapat(); tg("0"); } } c.f(y); } }
      };
    }
    if (g.yazi) { TI.postMessage({ no: no, yazi: g.yazi, tohum: g.tohum }); return; }
    new OfflineAudioContext(1, 1, 16000).decodeAudioData(g.ks.m.slice(0).buffer || g.ks.m.slice(0)).then(function (b) { if (TI && TCb && TCb.no === no) { var x = b.getChannelData(0).slice(); TI.postMessage({ no: no, x: x, metin: g.metin, tohum: g.tohum }, [x.buffer]); } }, function () { bitti({ hata: 1 }); });
  }
  /* 16 bitlik wav: ayrı oynatıcı bunu çalar */
  function wav(w, hz) {
    var b = new DataView(new ArrayBuffer(44 + w.length * 2)), y = function (i, s) { for (var j = 0; j < 4; j++) b.setUint8(i + j, s.charCodeAt(j)); }, i, t = .01; for (i = 0; i < w.length; i++) t = Math.max(t, Math.abs(w[i]));
    y(0, "RIFF"); b.setUint32(4, 36 + w.length * 2, true); y(8, "WAVE"); y(12, "fmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); y(36, "data"); b.setUint32(40, w.length * 2, true);
    for (i = 0; i < w.length; i++) b.setInt16(44 + i * 2, w[i] / t * 29000, true); return new Blob([b], { type: "audio/wav" });
  }

  /* ---------- pencere ---------- */
  /* x: { kod, ad, s: kitap sayfası, sy: sayfanın adı, ix, off, len, metin: basılan kelime, p: paragrafın yazısı } · menu: basılı tutma menüsünü açar */
  function ac(x, menu) {
    if (pen) return; if (window.rkAracKapat) rkAracKapat(); var don = ustte; ustte = null;
    var caliyordu = rkDinle.dur(), P = el("div", "perde oknP"), k = el("div", "kutu"), kl = el("div", "kl"), kc = el("p", "kc"), ta = el("textarea"), du = el("p", "du"), sv = el("div", "sv"), al = el("div", "al");
    var R = null, W = [{ off: x.off, len: x.len, m: x.metin }], S = [0, 0], ks = null, once = null, C = calar(function () { ciz(); }, function (t) { durum(t, 1); }), sus = C.sus, hal = "", kapali = false, birakma = 0, hazir = false;
    /* R: { n: kayıt, u: adresi, K } · W: gösterilen kelimeler, S: seçilenler [ilk, son] · ks: söylenen kayıt { m, sn, hz } · once: bu kelimenin gönderilmemiş eski kaydı · hal: "" | ac | kay | yaz | sak */
    var hz = el("p", "hz"), nuB = dug("ik ana", "", function () { if (P.kapat()) numuneAc(x); });   /* gönderilmiş düzeltmenin hâli · gelen yeni okunuşlar */
    k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "Okunuşu düzelt"); du.setAttribute("role", "status"); sv.appendChild(el("i"));
    var kp = dug("kp", "✕", function () { P.kapat(true); }); kp.setAttribute("aria-label", "Kapat"); k.appendChild(kp); k.appendChild(el("h3", "", "Okunuşu düzelt")); k.appendChild(hz); k.appendChild(nuB); k.appendChild(kl); k.appendChild(kc);
    var nasil = dug("ik", "", function () { C.oynat("nasil", R.u, W[S[0]].t0, W[S[1]].t1); }); k.appendChild(nasil);
    var mk = el("div", "mk"), bas = dug("bas", "", function () { if (hal === "kay") bitir(); else basla(); }), son = el("div", "sr"), din, yen, siK;
    son.appendChild(din = dug("ik", "", function () { C.oynat("din", URL.createObjectURL(new Blob([ks.m], { type: "audio/mpeg" })), 0, 0, true); }));
    son.appendChild(yen = dug("ik", "Yeniden", basla)); son.appendChild(siK = dug("ik", "Sil", function () { sus(); ks = null; ciz(); }));
    mk.appendChild(bas); mk.appendChild(son); mk.appendChild(sv); mk.appendChild(du); 
    /* taslak: söylenen (Arapça) ya da okunduğu gibi yazılan (Türkçe) hemen yapay sesle okunur */
    var ts = el("div", "ts"), tyL = el("input"), tB = dug("ik", "", function () { var z = tSec(); if (z) tCal(z); else tOku(); }), tY = dug("ik", "Bir daha okut", function () { tOku(); }), tN = el("p", "tn"), tz = { a: "", hal: "", p: 0 }, TL = { k: "", t: 0, i: 0, L: [], not: "" }, tC = el("div", "tc");
    /* tz: son istek; a: sözün anahtarı, hal: "" | in | oku | hata · TL: bu kelimenin okuyuşları (yenisi bozuk çıkarsa öncekine dönülür; 31.12, kullanıcı) */
    var tr = el("div", "sr"); tr.appendChild(tB); tr.appendChild(tY); tyL.type = "text"; tyL.maxLength = 60; tyL.placeholder = "Okunduğu gibi yazın. Örnek: ecz"; tyL.setAttribute("aria-label", "Okunduğu gibi"); tyL.autocapitalize = "off"; tyL.oninput = function () { birakma = 0; ciz(); };
    ts.appendChild(tyL); ts.appendChild(tr); ts.appendChild(tC); ts.appendChild(tN); tC.setAttribute("role", "group"); tC.setAttribute("aria-label", "Okuyuşlar"); mk.appendChild(ts); k.appendChild(mk);
    function secAr() { return W.slice(S[0], S[1] + 1).some(function (w) { return arapca(w.m); }); }
    function tAnah() { return secAr() ? ks ? "s" + ks.no : "" : tyL.value.trim() ? "y" + tyL.value.trim() : ""; }
    function tMet() { return W.slice(S[0], S[1] + 1).map(function (w) { return w.m; }).join(" "); }
    function tKel() { return S[0] + "-" + S[1] + (secAr() ? "" : tyL.value.trim()); }
    function tSec() { var z = TL.k === tKel() && TL.L[TL.i]; return z && TL.L.some(function (y) { return y.a === tAnah(); }) ? z : null; }
    function tCal(z) { C.oynat("taslak", URL.createObjectURL(z.ses), 0, 0, true); }
    function tOku() {
      var a = tAnah(), k = tKel(); if (!a || tz.hal === "in" || tz.hal === "oku") return; sus(); if (TL.k !== k) TL = { k: k, t: 0, i: 0, L: [], not: "" };
      tz = { a: a, hal: tg() === "1" ? "oku" : "in", p: 0 }; var z = tz, l = TL, t = l.t++; l.not = "";
      taslak(a[0] === "s" ? { ks: ks, metin: tMet(), tohum: t } : { yazi: a.slice(1), tohum: t }, function (y) {
        if (kapali || z !== tz) return; if (y.in != null) { z.p = y.in; z.hal = "in"; } else if (y.p != null) { z.p = y.p; z.hal = "oku"; } else if (y.ses) {
          z.hal = ""; var eski = l.L[l.i], yeni = { a: a, ses: wav(y.ses, y.hz), duy: y.duy, oku: y.oku, puan: y.puan }; l.L.push(yeni);
          if (l.L.length > 5) { var en = l.L.slice(0, 5).reduce(function (m, x) { return x !== eski && (!m || x.puan > m.puan) ? x : m; }, null); l.L.splice(l.L.indexOf(en), 1); }
          if (eski && yeni.puan > eski.puan + .1) l.not = "Yenisi daha bozuk çıktı, önceki duruyor. "; l.i = l.L.indexOf(l.not ? eski : yeni);
          if (l === TL && l.k === tKel() && z.a === tAnah() && !hal) tCal(l.L[l.i]);
        } else z.hal = "hata";
        tCiz();
      }); tCiz();
    }
    function tCiz() {
      var ar = secAr(), a = tAnah(), is = tz.hal === "in" || tz.hal === "oku", z = tSec(), b = !!hal; ts.hidden = b || ar && !ks || !window.Worker || !window.WebAssembly || !window.caches; tyL.hidden = ar; tyL.disabled = is;
      tB.textContent = tz.hal === "in" ? "İniyor… %" + Math.round(tz.p * 100) : tz.hal === "oku" ? "Yapay ses okuyor… %" + Math.round(tz.p * 100) : C.ad() === "taslak" ? "⏸ Durdur" : z ? "🔊 Yapay ses" : "Yapay sesten hemen dinle"; tB.disabled = is || !a; tY.hidden = !z || is; tr.hidden = !ar && !a;
      tC.textContent = ""; tC.hidden = !z || TL.L.length < 2; if (!tC.hidden) TL.L.forEach(function (y, i) { var d = dug(i === TL.i ? "s" : "", i + 1 + ". okuyuş", function () { sus(); TL.i = i; TL.not = ""; tCal(y); tCiz(); }); d.disabled = is; d.setAttribute("aria-pressed", i === TL.i); tC.appendChild(d); });
      tN.textContent = tz.hal === "hata" && tz.a === a ? "Taslak okunamadı. Düzeltmeniz yine de kaydedilir." : z ? TL.not + "Taslaktır; asıl okunuş sonra hazırlanır." + (z.oku ? " Okuduğu: " : "") : tg() !== "1" && a && !is ? "İlk seferde bir kez 140 MB kadar iner, Wi-Fi'de yapın." : ""; tN.hidden = !tN.textContent; tN.classList.toggle("uy", tz.hal === "hata" && tz.a === a);
      if (z && z.oku && !(tz.hal === "hata" && tz.a === a)) { var q = el("span", "ar", z.oku); q.dir = "rtl"; q.lang = "ar"; tN.appendChild(q); }
    }
    ta.rows = 2; ta.maxLength = 500; ta.placeholder = "Ya da yazıyla tarif edin. Örnek: sondaki c, k gibi okunuyor"; ta.setAttribute("aria-label", "Yazıyla tarif"); ta.oninput = function () { birakma = 0; ciz(); }; k.appendChild(ta);
    var kay = dug("ik ana", "Kaydet", kaydet), alt = el("div", "sr"), kal = dug("ik", "Düzeltmeyi sil", function () { sil(once.k).then(function () { ta.value = ""; ks = null; kapat(-1); ipucu("Düzeltme silindi"); }); });
    alt.appendChild(kal); alt.appendChild(kay); k.appendChild(alt);
    var gon = dug("", "", function () { gonder(true).then(function () { ciz(); }); ciz(); }), mn = dug("", "Mana ve kopyalama", function () { if (P.kapat(true)) menu(); }); al.appendChild(mn); al.appendChild(gon); k.appendChild(al); mn.hidden = !menu;
    P.appendChild(k);

    function durum(t, uy) { du.textContent = t; du.classList.toggle("uy", !!uy); }
    function degisti() { return hal === "kay" || hal === "yaz" || ta.value.trim() !== (once && once.y || "") || tyL.value.trim() !== (once && once.ok || "") || (ks ? ks.m : null) !== (once && once.m || null); }
    function ciz() {
      if (kapali) return; var b = !!hal, n = hepsi().length;
      kl.textContent = ""; W.forEach(function (w, i) {
        var s = i >= S[0] && i <= S[1], d = dug((s ? "s" : "") + (arapca(w.m) ? " ar" : ""), w.m, function () {
          sus(); if (s) S = [i, i]; else if (i === S[0] - 1) S[0] = i; else if (i === S[1] + 1) S[1] = i; else S = [i, i]; ciz();
        }); d.disabled = b; d.setAttribute("aria-pressed", s); kl.appendChild(d);
      });
      kl.dir = W.filter(function (w) { return arapca(w.m); }).length * 2 > W.length ? "rtl" : "ltr";
      kc.textContent = W.length > 1 ? "Yanındaki kelimeye dokunursanız o da seçilir." : ""; kc.hidden = W.length < 2;
      nasil.hidden = !R || W[S[0]].t0 == null; nasil.disabled = b; nasil.textContent = C.ad() === "nasil" ? "⏸ Durdur" : "🔊 Nasıl okunmuş?";
      P.classList.toggle("kay", hal === "kay"); bas.hidden = !!ks && !b; bas.disabled = hal === "ac" || hal === "yaz" || hal === "sak"; bas.textContent = hal === "kay" ? "Bitir" : "Doğrusunu söyle";
      son.hidden = !ks || b; din.textContent = C.ad() === "din" ? "Durdur" : "Dinle"; sv.hidden = hal !== "kay";
      if (!b) durum(ks ? ks.uy || "Sesiniz alındı, " + Math.max(1, Math.round(ks.sn)) + " saniye." : "Kelimeyi doğru okuyun ya da nasıl okunacağını anlatın.", ks && ks.uy);
      tCiz(); ta.disabled = hal === "sak"; kay.disabled = b || !ks && !ta.value.trim() && !(tyL.value.trim() && !secAr()); kal.hidden = !once; kal.disabled = b;
      var gl = NU.reduce(function (t, j) { return t + j.L.length; }, 0), bu = numuneMi(x); nuB.hidden = !gl || !!don; nuB.disabled = b; nuB.textContent = bu ? "Bu kelimenin yeni okunuşunu dinle" : gl + " yeni okunuş hazır · Dinle"; nuB.style.cssText = "width:100%;margin:0 0 10px";
      var ht = bu ? "" : hatirlat({ kod: x.kod, s: x.s, ix: x.ix, off: W[S[0]].off, len: W[S[1]].off + W[S[1]].len - W[S[0]].off, n: R && R.n, t0: W[S[0]].t0, t1: W[S[1]].t1, metin: W.slice(S[0], S[1] + 1).map(function (w) { return w.m; }).join(" ") }); hz.hidden = !ht; hz.textContent = ht;
      gon.hidden = !n; gon.disabled = b || gidiyor; gon.textContent = gidiyor ? "Gönderiliyor…" : n + " düzeltme bekliyor · Şimdi gönder";
    }

    /* kayıt */
    var ctx = null, akis = null, B = [], n = 0, tepe = 0, zaman = 0, bitZ = 0;
    function birak() { clearTimeout(bitZ); bitZ = 0; if (akis) akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (ctx) ctx.close().catch(function () {}); ctx = akis = null; }
    function kesildi() { if (hal !== "kay" && hal !== "ac") return; birak(); B = []; hal = ""; ciz(); durum("Kayıt yarıda kesildi, yeniden söyleyin.", 1); }
    function basla() {
      if (hal) return; sus(); hal = "ac"; ciz(); durum("Mikrofon açılıyor…");
      var c = null, hata = function (e) {
        if (kapali) return; birak(); hal = ""; ciz(); var a = e && e.name;
        durum(a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından uygulamaya mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "Kayıt başlatılamadı. Yazıyla tarif edebilirsiniz.", 1);
      };
      if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioWorkletNode)) { hata(); return; }
      try { c = new AudioContext({ sampleRate: 48000 }); } catch (e) { c = new AudioContext(); } ctx = c;
      var kapi = URL.createObjectURL(new Blob(["registerProcessor('okunus',class extends AudioWorkletProcessor{process(g){const x=g[0][0];if(x)this.port.postMessage(x.slice());return true}})"], { type: "text/javascript" }));
      Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (a) {
        if (c !== ctx) { a.getTracks().forEach(function (t) { t.stop(); }); throw {}; } akis = a;   /* izin sorulurken pencere kapandı */
      }), c.audioWorklet.addModule(kapi)]).then(function () {
        URL.revokeObjectURL(kapi); if (c !== ctx) return; var d = new AudioWorkletNode(c, "okunus", { numberOfInputs: 1, numberOfOutputs: 1 });
        d.port.onmessage = geldi; c.createMediaStreamSource(akis).connect(d); d.connect(c.destination);   /* çıkışı sessizdir */
        akis.getAudioTracks()[0].onended = kesildi; return c.resume();
      }).then(function () { if (c !== ctx) return; B = []; n = tepe = zaman = 0; hal = "kay"; ciz(); durum("Söyleyin, bitince Bitir'e basın."); titre(); }).catch(function (e) { if (c === ctx) hata(e); });
    }
    function geldi(e) {
      if (hal !== "kay") return; var f = e.data, v = 0; B.push(f); n += f.length;
      for (var j = 0; j < f.length; j++) if (Math.abs(f[j]) > v) v = Math.abs(f[j]);
      if (v > tepe) tepe = v; zaman = Math.max(v, zaman * .97); sv.firstChild.style.transform = "scaleX(" + Math.min(1, Math.sqrt(zaman) * 1.1).toFixed(2) + ")";
      if (n > ctx.sampleRate * 60) bitir();
    }
    /* son harf kesilmesin diye düğmeden sonra üçte bir saniye daha dinlenir */
    function bitir() { if (hal !== "kay" || bitZ) return; bas.disabled = true; bitZ = setTimeout(sakla, 350); }
    function sakla() {
      var hz = ctx.sampleRate, f = new Float32Array(n), y = 0, sn = n / hz, t = tepe; B.forEach(function (p) { f.set(p, y); y += p.length; }); B = []; birak();
      if (sn < .7 || t < .004) { hal = ""; ciz(); durum(sn < .7 ? "Kayıt çok kısa oldu, yeniden söyleyin." : "Sesiniz duyulmadı. Mikrofonun kapalı olmadığına bakıp yeniden söyleyin.", 1); return; }
      hal = "yaz"; ciz(); durum("Hazırlanıyor…");
      var w = new Worker("../hoca-kayit/isci.js?v=20261230a"); w.onerror = function () { w.terminate(); hal = ""; ciz(); durum("Kayıt hazırlanamadı, yeniden deneyin.", 1); };
      w.onmessage = function (e) { w.terminate(); hal = ""; birakma = 0; ks = { no: ++KNo, m: e.data.m, sn: sn, hz: hz, uy: t > .985 ? "Ses patladı. Telefonu biraz uzaklaştırıp yeniden söyleyin." : t < .04 ? "Ses çok kısık. Telefonu yaklaştırıp yeniden söyleyin." : "" }; ciz(); if (tg() === "1" && secAr()) tOku(); };
      w.postMessage({ f: f, hz: hz }, [f.buffer]);
    }

    function kaydet() {
      if (hal || kay.disabled) return; sus(); hal = "sak"; ciz();
      var a = W[S[0]], b = W[S[1]], o = { k: [x.kod, x.s, x.ix, a.off].join("|"), kod: x.kod, ad: x.ad, s: x.s, sy: x.sy, ix: x.ix, off: a.off, len: b.off + b.len - a.off, metin: W.slice(S[0], S[1] + 1).map(function (w) { return w.m; }).join(" "),
        cum: x.p.slice(Math.max(0, a.off - 90), b.off + b.len + 90).replace(/\s+/g, " ").trim(), n: R && R.n, v: R && R.v, t0: a.t0, t1: b.t1, y: ta.value.trim(), z: Date.now() };
      if (!secAr() && tyL.value.trim()) o.ok = tyL.value.trim(); if (secAr()) TL.L.forEach(function (y) { if (y.a === tAnah() && y.duy) o.duy = y.duy; });
      if (ks) { o.m = ks.m; o.sn = ks.sn; o.hz = ks.hz; }
      var eski = once && once.k !== o.k ? once.k : "";
      koy(o).then(function () { if (eski) return sil(eski); }).then(function () { hal = ""; kapat(1); titre(); ipucu("Kaydedildi" + (navigator.onLine !== false ? " · birazdan gönderilir" : "")); zamanla(); }, function () { hal = ""; ciz(); durum("Kaydedilemedi. Telefonda yer olduğuna bakın.", 1); });
    }
    /* oldu: 1 kaydedildi, -1 silindi */
    function kapat(oldu) {
      if (kapali) return; sus(); kapali = true; hal = ""; birak(); pen = null; TCb = null; clearTimeout(TKap); TKap = setTimeout(taslakKapat, tz.hal === "in" ? 6e5 : 12e4);   /* hafızayı boşaltır; inme yarıda kalmasın */
      P.remove(); document.removeEventListener("visibilitychange", gizli);
      if (caliyordu) rkDinle.surdur(); if (don) don(oldu);
    }
    /* ✕, geri tuşu ve dışarı dokunma: kaydedilmemiş söz varsa ilkinde kapanmaz. Kapandıysa true */
    P.kapat = function () {
      if (hal === "sak") return false;
      if (degisti() && Date.now() - birakma > 5000) { if (hal === "kay") kesildi(); birakma = Date.now(); durum("Kaydedilmedi. Bırakmak için bir daha kapatın.", 1); return false; }
      kapat(); return true;
    };
    function gizli() { if (document.hidden) { sus(); kesildi(); } }
    document.addEventListener("visibilitychange", gizli);   /* ekran kapandı, telefon geldi */
    P.addEventListener("pointerdown", function (e) { hazir = e.target === P; });   /* pencereyi açan basılı tutmanın bırakılması dokunuş sayılmaz */
    P.onclick = function (e) { e.stopPropagation(); if (e.target === P && hazir) P.kapat(); };
    pen = { ciz: ciz }; document.body.appendChild(P);

    function eskiyiAl() {   /* aynı kelimenin gönderilmemiş düzeltmesi varsa üstüne yazılsın */
      once = hepsi().filter(function (y) { return y.kod === x.kod && y.s === x.s && y.ix === x.ix && y.off < x.off + x.len && y.off + y.len > x.off; })[0] || null; if (!once) return;
      ta.value = once.y || ""; tyL.value = once.ok || ""; if (once.m) ks = { no: ++KNo, m: once.m, sn: once.sn, hz: once.hz };
      var I = []; W.forEach(function (w, i) { if (w.off >= once.off && w.off < once.off + once.len) I.push(i); }); if (I.length) S = [I[0], I[I.length - 1]];
    }
    eskiyiAl(); ciz(); numuneAl().then(function () { ciz(); }, function () {});
    rkDinle.kelimeler(x.s, x.ix, x.off, x.len).then(function (r) {
      if (kapali || !r) return; R = r; if (r.i < 0) { ciz(); return; }
      var i1 = r.i, i2 = r.i, tut = function (q) { return q && q[0] === r.K[r.i][0] && q[1] < x.off + x.len && q[1] + q[2] > x.off; };   /* "Doğrusunu yeniden söyle" birkaç kelimelik sözü bütün açar */
      while (tut(r.K[i1 - 1])) i1--; while (tut(r.K[i2 + 1])) i2++;
      var a = Math.max(0, i1 - 3), b = Math.min(r.K.length, i2 + 4);
      if (hal || ks && !once || ta.value && !once) return;   /* bu arada işe başlandıysa kelimeler değişmesin */
      W = r.K.slice(a, b).map(function (q) { return { off: q[1], len: q[2], m: x.p.substr(q[1], q[2]).trim(), t0: q[3], t1: q[4] }; }); S = [i1 - a, i2 - a]; if (once) eskiyiAl(); ciz();
    }).catch(function () {});
  }

  /* ---------- yeni okunuşlar ---------- */
  var NU = [], nuZ = 0, GT = "rk_okunus_gitti";   /* NU: numune dosyaları { id, is, L } */
  function gitti() { try { return (JSON.parse(localStorage.getItem(GT)) || []).filter(function (y) { return Date.now() - y.z < 15552e6; }); } catch (e) { return []; } }
  function gittiYaz(H) { try { localStorage.setItem(GT, JSON.stringify(H.slice(-400))); } catch (e) {} }
  var ana = function (k) { return k.replace(/^os/, ""); };
  /* Osmanlıca kitap Latincesiyle aynı kaydı çalar: yeri kayıttaki saniyesinden de tanınır */
  var ayniYer = function (x, y) {
    return x.kod === y.kod && +x.s === +y.s && +x.ix === +y.ix && x.off < y.off + y.len && x.off + x.len > y.off || !!x.n && ana(x.kod) === ana(y.kod) && x.n === y.n && y.t1 != null && x.t0 < y.t1 - .05 && x.t1 > y.t0 + .05;
  };
  /* ---- daha önce düzeltilmiş kelime ---- */
  var DZ = [];   /* ses/duzeltilen.json */
  /* kelimenin karşılaştırılan hâli: noktalama, kesme işaretinden sonraki ek, şapka ve hareke atılır. [sade, şapkalı] */
  function sade(w) {
    if (arapca(w)) { w = w.replace(/[^\u0621-\u064a\u0671-\u06d3]/g, "").replace(/[أإآٱ]/g, "ا").replace(/[یى]/g, "ي").replace(/ک/g, "ك"); return [w, w]; }
    w = w.toLocaleLowerCase("tr").replace(/^[^a-zçğıöşüâîû]+/, "").split(/['’‘](?=[a-zçğıöşü]{1,6}[^a-zçğıöşüâîû]*$)/)[0].replace(/[^a-zçğıöşüâîû]/g, "");
    return [w.replace(/â/g, "a").replace(/î/g, "i").replace(/û/g, "u"), w];
  }
  /* 2: aynı kelime, 1: ek almış hâli, 0: değil. Kısa kelimede şapka da tutmalı, ek aranmaz (hal / hâl, halk / halka) */
  function benzer(a, b) {
    if (!a[0] || !b[0]) return 0; if (a[0] === b[0]) return a[0].length > 4 || a[1] === b[1] ? 2 : 0; if (arapca(a[0]) || arapca(b[0])) return 0;
    var k = a[0].length < b[0].length ? a[0] : b[0], u = k === a[0] ? b[0] : a[0]; return k.length > 4 && u.length - k.length < 7 && !u.indexOf(k) ? 1 : 0;
  }
  /* seçilen söz ile düzeltilmiş söz; ortak kelimeler ikisinin de yarısını tutmalı ki uzun ibaredeki tek kelime (besmeledeki "Allah") her yerde hatırlatılmasın */
  function sozBenzer(x, y) {
    var A = x.split(/[\s-]+/).map(sade).filter(function (w) { return w[0]; }), B = y.split(/[\s-]+/).map(sade).filter(function (w) { return w[0]; }), boy = function (K) { return K.reduce(function (t, w) { return t + w[0].length; }, 0); }, en = 2;
    var ort = function (P, Q) { return boy(P.filter(function (w) { var m = Math.max.apply(null, Q.map(function (q) { return benzer(w, q); }).concat(0)); if (m) en = Math.min(en, m); return m; })) * 2 >= boy(P); };
    return A.length && B.length && ort(A, B) && ort(B, A) ? en : 0;
  }
  var gun = function (z) { var d = new Date(z); return d.getDate() + "." + (d.getMonth() + 1) + "." + d.getFullYear(); };
  function hatirlat(x) {
    var H = gitti().reverse(), y = H.filter(function (q) { return ayniYer(x, q); })[0];
    if (y && Date.now() - y.z < 1209600000) return y.d === "iyi" ? "Bu yerin yeni okunuşunu dinleyip “İyi” demiştiniz. Kitapta açılınca haber gelecek." : "Bu yeri " + gun(y.z) + " günü düzeltip göndermiştiniz. Yeni okunuşu hazır olunca haber gelecek.";
    var b = 0, bul = function (q) { var m = q.metin && sozBenzer(x.metin, q.metin); if (m > b) { b = m; y = q; } }; y = null;
    hepsi().forEach(function (q) { if (!ayniYer(x, q)) bul(q); }); H.forEach(function (q) { if (!ayniYer(x, q)) bul(q); });
    var g = DZ.filter(function (q) { return (q.acik || []).indexOf(ana(x.kod)) < 0 && q.k.some(function (w) { return sozBenzer(x.metin, w); }); })[0];
    if (y && (b > 1 || !g)) return (b > 1 ? "Aynı yazılan kelimeyi" : "Buna benzeyen “" + y.metin + "” kelimesini") + " daha önce düzeltmiştiniz: " + [y.ad, y.sy, gun(y.z)].filter(Boolean).join(", ") + (y.y ? " (“" + (y.y.length > 80 ? y.y.slice(0, 80) + "…" : y.y) + "”)" : "") + ". Düzeltmeler her yerde aynı anda açılmaz. Burada farklı okunacaksa yine gönderebilirsiniz.";
    return g ? "Daha önce düzeltildi. " + g.y + ((g.acik || []).length ? " Bu kitapta henüz açılmadı, sırası gelince açılacak." : " Hazır olunca haber gelecek.") : "";
  }
  function numuneMi(x) { return NU.some(function (j) { return j.L.some(function (y) { return ayniYer(x, y); }); }); }
  function numuneAl(simdi) {
    if (!simdi && Date.now() - nuZ < 60000 || !window.HPTalimat) return Promise.resolve(); nuZ = Date.now();
    return api({ op: "talepKendiSes", nu: 1 }).then(function (j) { NU = Array.isArray(j.L) ? j.L : []; }, function (h) { nuZ = 0; throw h; });
  }
  /* once: { kod, s, ix, off, len } verilirse o kelime en üstte */
  function numuneAc(once) {
    if (pen) return; var caliyordu = rkDinle.dur(), P = el("div", "perde oknP"), k = el("div", "kutu"), ic = el("div"), du = el("p", "du"), G = dug("ik ana", "Gönder", yolla), hazir = false, gid = false, kapali = false;
    var C = calar(yaz, function (t) { durum(t, 1); }), CV = {}, TAZ = [];   /* CV: "dosya|sıra" → { d, n, s: doğrusu söylendi } · TAZ: her kartın düğmelerini tazeleyenler */
    k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "Yeni okunuşlar"); du.setAttribute("role", "status"); G.style.cssText = "width:100%;margin-top:4px";
    var kp = dug("kp", "✕", function () { P.kapat(); }); kp.setAttribute("aria-label", "Kapat"); k.appendChild(kp); k.appendChild(el("h3", "", "Yeni okunuşlar")); k.appendChild(ic); k.appendChild(G); k.appendChild(du); P.appendChild(k);
    function durum(t, uy) { du.textContent = t; du.classList.toggle("uy", !!uy); }
    function biten() { return NU.filter(function (j) { return j.L.every(function (y, i) { return (CV[j.id + "|" + i] || {}).d; }); }); }
    function yaz() { if (kapali) return; TAZ.forEach(function (f) { f(); }); G.hidden = !NU.length; G.disabled = gid || !biten().length; G.textContent = gid ? "Gönderiliyor…" : "Gönder"; }
    function kart(j, y, i) {
      var a = j.id + "|" + i, c = CV[a] = CV[a] || { d: "", n: "" }, d = el("div", "nu"), b = el("b", arapca(y.metin) ? "ar" : "", y.metin), s1 = el("div", "sr"), s2 = el("div", "sr"), ta = el("textarea"), es, ye, iy, ol, soy, sn;
      if (arapca(y.metin)) b.dir = "rtl"; d.appendChild(b); d.appendChild(el("small", "", (y.sy || "Sayfa " + y.s) + (y.not ? " · " + y.not : "")));
      if (y.n && y.t1) s1.appendChild(es = dug("ik", "", function () { C.oynat("e" + a, rkDinle.depo.b + y.kod.replace(/^os/, "") + "/" + y.n + ".mp3" + (y.v || rkDinle.depo.v), y.t0, y.t1); }));
      s1.appendChild(ye = dug("ik ana", "", function () { C.oynat("y" + a, "data:audio/mpeg;base64," + y.ses); })); d.appendChild(s1);
      var sec = function (v) { return function () { c.d = c.d === v ? "" : v; durum(""); yaz(); }; };
      s2.appendChild(iy = dug("ik iy", "İyi", sec("iyi"))); s2.appendChild(ol = dug("ik ol", "Olmadı", sec("olmadı"))); d.appendChild(s2);
      ta.rows = 2; ta.maxLength = 500; ta.placeholder = "Nesi olmadı? Kısaca yazabilirsiniz"; ta.setAttribute("aria-label", "Nesi olmadı"); ta.value = c.n; ta.oninput = function () { c.n = ta.value; }; d.appendChild(ta);
      if (y.kod === new URLSearchParams(location.search).get("k") && window.rkOkunusYer) { soy = dug("ik", "Doğrusunu yeniden söyle", function () { yenidenSoyle(y, c); }); soy.style.cssText = "width:100%;margin-top:8px"; d.appendChild(soy); d.appendChild(sn = el("p", "tn", "✓ Düzeltmeniz kaydedildi")); }
      TAZ.push(function () {
        if (es) { es.textContent = C.ad() === "e" + a ? "⏸ Durdur" : "Önceki"; es.disabled = gid; } ye.textContent = C.ad() === "y" + a ? "⏸ Durdur" : "🔊 Yeni okunuş"; ye.disabled = gid;
        iy.setAttribute("aria-pressed", c.d === "iyi"); ol.setAttribute("aria-pressed", c.d === "olmadı"); iy.disabled = ol.disabled = ta.disabled = gid; ta.hidden = c.d !== "olmadı"; if (soy) { soy.hidden = c.d !== "olmadı"; soy.disabled = gid; sn.hidden = soy.hidden || !c.s && !hepsi().some(function (q) { return ayniYer(q, y); }); }
      });
      return d;
    }
    function ciz() {
      ic.textContent = ""; TAZ = []; var D = []; NU.forEach(function (j) { j.L.forEach(function (y, i) { D.push([j, y, i]); }); });
      if (once) D.sort(function (a, b) { return ayniYer(once, b[1]) - ayniYer(once, a[1]); });
      D.forEach(function (x) { ic.appendChild(kart(x[0], x[1], x[2])); });
      if (!D.length) durum("Şu an dinlenecek yeni okunuş yok. Hazır olunca haber gelir."); else if (D.length > 1) durum("Hepsini işaretleyince gönderilir."); yaz();
    }
    /* işaretleri bitmiş dosyalar işe gider */
    function yolla() {
      var B = biten(); if (gid || !B.length) return; C.sus(); gid = true; durum(""); yaz();
      B.reduce(function (p, j) {
        return p.then(function () { return api({ op: "talepKendiSes", nu: 1, id: j.id, c: j.L.map(function (y, i) { var c = CV[j.id + "|" + i]; return { d: c.d, n: c.n }; }) }); }).then(function () {
          NU = NU.filter(function (q) { return q !== j; }); gittiYaz(gitti().map(function (g) { j.L.forEach(function (y, i) { if (ayniYer(g, y)) g.d = CV[j.id + "|" + i].d; }); return g; }));
        });
      }, Promise.resolve()).then(function () { gid = false; if (kapali) return; if (NU.length) { ciz(); durum("✓ Gönderildi. Kalanları da işaretleyebilirsiniz."); return; } kapat(); ipucu("✓ Gönderildi"); },
        function (h) { gid = false; if (kapali) return; ciz(); durum(typeof h === "string" ? h : "Gönderilemedi. İnternetinize bakıp yeniden deneyin.", 1); });
    }
    /* "Doğrusunu yeniden söyle": düzeltme penceresi bunun üstüne açılır; kaydedince ya da kapatınca liste işaretleriyle, kaldığı yerde durur
       (01.01.2027, kullanıcı istedi; önce liste kapanıyor, öteki kelimeler ve işaretler kayboluyordu) */
    function yenidenSoyle(y, c) {
      C.sus(); durum(""); var bu = pen; pen = null;
      ustte = function (oldu) { pen = bu; if (oldu) c.s = oldu > 0; yaz(); };
      if (!rkOkunusYer(y)) { ustte = null; pen = bu; durum("Bu kelime sayfada bulunamadı. Nesi olmadığını yazabilirsiniz.", 1); }
    }
    function kapat() { if (kapali) return; C.sus(); kapali = true; pen = null; P.remove(); if (caliyordu) rkDinle.surdur(); }
    var birakma = 0; P.kapat = function () {
      if (gid) return false; if (Object.keys(CV).some(function (a) { return CV[a].d; }) && Date.now() - birakma > 5000) { birakma = Date.now(); durum("İşaretler gönderilmedi. Bırakmak için bir daha kapatın.", 1); return false; }
      kapat(); return true;
    };
    P.addEventListener("pointerdown", function (e) { hazir = e.target === P; }); P.onclick = function (e) { e.stopPropagation(); if (e.target === P && hazir) P.kapat(); };
    pen = { ciz: yaz, liste: 1 }; document.body.appendChild(P);
    if (NU.length) ciz(); else { G.hidden = true; durum("Yeni okunuşlar alınıyor…"); numuneAl(true).then(function () { if (!kapali) ciz(); }, function () { if (!kapali) durum("Alınamadı. İnternetinize bakıp yeniden açın.", 1); }); }
  }
  /* haberdeki "Oraya git" (?nu=1): kitap ve talimat.js hazır olunca; adresten silinir ki sayfa yenilenince yine açılmasın */
  if (/[?&]nu=1/.test(location.search)) (function bekle(n) {
    if (!window.HPTalimat || !document.querySelector("#icerik .sayfa") || document.querySelector(".perde")) { if (n < 60) setTimeout(function () { bekle(n + 1); }, 500); return; }
    try { history.replaceState(history.state, "", location.href.replace(/([?&])nu=1&?/, "$1").replace(/[?&]$/, "")); } catch (e) {}
    numuneAc();
  })(0);

  /* ---------- gönderme ---------- */
  /* sırada bekleyenlerin gitme anı; geçmişse 0'dan küçük */
  function kalan() { var H = hepsi(), s = Date.now(); return !H.length ? Infinity : Math.min(H[H.length - 1].z + BEKLE, H[0].z + ENCOK) - s; }
  function zamanla() { clearTimeout(topZ); if (hepsi().length) topZ = setTimeout(function () { if (mesgul()) zamanla(); else gonder(); }, mesgul() ? 5000 : aksi ? Math.min(9e5, BEKLE * Math.pow(2, aksi - 1)) : Math.max(1000, kalan())); }
  function api(g) { g.k = localStorage.getItem("hp_key") || ""; return fetch(HPTalimat.api(), { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { if (!j) throw 0; if (j.error) throw j.error === "auth" ? "Panoların şifresini yeniden girin." : j.error; return j; }); }
  function etiket(o) {   /* ID3v2.4: TXXX "kendi-sesim" = bilgi (UTF-8) */
    var y = new TextEncoder().encode("\u0003kendi-sesim\u0000" + JSON.stringify(o)), b = function (s) { return [s >> 21 & 127, s >> 14 & 127, s >> 7 & 127, s & 127]; };
    return new Uint8Array([73, 68, 51, 4, 0, 0].concat(b(y.length + 10), [84, 88, 88, 88], b(y.length), [0, 0], [].slice.call(y)));
  }
  function b64(b) { return new Promise(function (ok, yok) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = yok; r.readAsDataURL(b); }); }
  var sn2 = function (t) { return (+t).toFixed(2); };
  function yazi(G, dosya) {
    return "Dinleme düzeltmesi (uygulamadan geldi; CLAUDE.md \"Dinlerken düzeltme\" bölümüne göre)\n\n" + G.map(function (x, i) {
      return (i + 1) + ". " + x.metin + "\n[Yer: " + x.ad + ", " + x.sy + "; " + x.kod + " s=" + x.s + ", paragraf " + x.ix + ", harf " + x.off + "+" + x.len + (x.n ? "; kayıt " + x.n + (x.v || "") + (x.t0 != null ? ", " + sn2(x.t0) + "-" + sn2(x.t1) + " sn" : "") : "") + "]\n[Çevresi: “" + x.cum + "”]" +
        (x.y ? "\nTarifi: " + x.y : "") + (x.ok ? "\nOkunduğu gibi: " + x.ok : "") + (x.duy ? "\nTelefondaki taslağın duyduğu (yanlış olabilir): " + x.duy : "") + (x.m ? "\nSesiyle söyledi: k" + (i + 1) : "");
    }).join("\n\n") + (dosya ? "\n\nSes dosyası: " + dosya + " (Drive, Hatim Panoları Veri)" : "");
  }
  /* elle: düğmeden; sonucu her hâlde söylenir */
  function gonder(elle) {
    var boy = 0, G = hepsi().slice(0, EN).filter(function (x) { boy += x.m ? x.m.byteLength : 0; return boy < 14e6; });
    if (tekrar && tekrar.every(function (x) { return L[x.k] && L[x.k].z === x.z; })) G = tekrar;   /* cevabı gelmeyen gönderme aynı listeyle yinelenir: sunucuya ulaşmışsa iki kez iletilmez */
    if (gidiyor || !G.length) return Promise.resolve(); if (!window.HPTalimat || navigator.onLine === false) { if (elle) ipucu("İnternet yok. Bağlanınca gönderilir."); if (navigator.onLine !== false) { aksi++; zamanla(); } return Promise.resolve(); }
    gidiyor = true; if (pen) pen.ciz();
    var i = G[0].z.toString(36) + "-" + G[G.length - 1].z.toString(36) + "-" + G.length, V = G.filter(function (x) { return x.m; }), ad = V.length ? "kendi-ses-okunus-" + i + ".mp3" : "";   /* aynı liste yeniden gönderilirse kimlik aynı kalır */
    var bilgi = V.length && { l: "okunus", L: V.map(function (x) { return ["k" + (G.indexOf(x) + 1), x.m.byteLength, +x.sn.toFixed(2), x.hz, x.metin]; }) };
    return (V.length ? b64(new Blob([etiket(bilgi)].concat(V.map(function (x) { return x.m; })))).then(function (v) { return api({ op: "talepKendiSes", v: v, l: "okunus", i: i, n: V.length }); }) : Promise.resolve())
      .then(function () { return api({ op: "talepClaude", i: "ok" + i, kt: "Dinleme düzeltmesi: " + G.map(function (x) { return x.metin; }).join(", "), ky: G[0].ad + ", " + G[0].sy, m: yazi(G, ad) }); })
      .then(function (j) {
        if (!j.gitti) throw j.hata || "Doğrudan gönderme kurulu değil. Mesajlar düğmesinden kurabilirsiniz.";
        gittiYaz(gitti().concat(G.map(function (x) { return { kod: x.kod, s: x.s, ix: x.ix, off: x.off, len: x.len, n: x.n, t0: x.t0, t1: x.t1, metin: x.metin, ad: x.ad, sy: x.sy, y: x.y, z: x.z }; })));
        return Promise.all(G.map(function (x) { if (L[x.k] && L[x.k].z === x.z) return sil(x.k); }));   /* bu arada değiştirilen kalır */
      }).then(function () { aksi = 0; tekrar = null; ipucu("✓ " + G.length + " düzeltme gönderildi"); zamanla(); }, function (h) { aksi++; tekrar = G; if (elle || aksi === 1) ipucu(typeof h === "string" ? h : "Düzeltmeler gönderilemedi, telefonda duruyor"); zamanla(); })
      .then(function () { gidiyor = false; if (pen) pen.ciz(); });
  }
  addEventListener("rk-dinle-kapandi", function () { setTimeout(function () { if (!rkDinle.acik() && !mesgul()) gonder(); }, 1500); });
  addEventListener("online", function () { aksi = 0; if (!mesgul() && kalan() <= 0) gonder(); else zamanla(); });
  /* ekran kararınca saat durabiliyor: giderken hemen, dönünce gecikmişse gönderilir */
  document.addEventListener("visibilitychange", function () { if (!mesgul() && !aksi && hepsi().length && (document.hidden || kalan() <= 0)) gonder(); });
  depo("readonly", function (s) { return s.getAll(); }).then(function (H) {
    H.forEach(function (x) { L[x.k] = x; }); if (!H.length) return; zamanla();
    setTimeout(function () { var S = hepsi(); if (!mesgul() && S.length && (!rkDinle.acik() || kalan() <= 0)) gonder(); }, 9000);   /* önceki açılıştan kalanlar */
  }).catch(function () {});

  fetch("ses/duzeltilen.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : []; }).then(function (H) { if (Array.isArray(H)) DZ = H; }).catch(function () {});

  window.rkOkunus = { ac: ac, yeni: numuneAc };
})();
