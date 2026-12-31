/* Risale: "Okunuşu düzelt" (2026-12-31, kullanıcı istedi). Sesli okuma açıkken kelimeye basılı tutunca açılır (dinleme kapalıyken basılı tutma
   menüsündeki "Okunuşu düzelt"ten); yalnız yönetici, dosya da yalnız onda yüklenir (index.html).
   Ses durur, kelimenin nasıl okunduğu dinlenir, doğrusu sesle söylenir ya da yazıyla tarif edilir; pencere kapanınca dinleme sürer.
   Kaydedilenler telefonda birikir (IndexedDB "hp-okunus") ve topluca gider: dinleme kapatılınca, son kayıttan 15 dakika sonra, kitap sonradan
   açılınca ya da "Şimdi gönder" ile. Her kelime için Claude ayrı ayrı uyandırılmasın diye böyledir.
   Sesler Drive'a tek mp3 olarak konur: kendi-ses-okunus-<kimlik>.mp3, biçimi "Sesimle düzelt"inki gibidir (ID3 TXXX "kendi-sesim"; kendi-sesim/arac/kes.py keser).
   Liste, talepClaude ile "Dinleme düzeltmesi" diye başlayan yazıda gider (CLAUDE.md "Dinlerken düzeltme").
   Kayıt kısmı kendi-sesim/kayit.js'teki gibidir: birinde düzeltilen mikrofon kusuru ötekinde de düzeltilmeli. */
(function () {
  "use strict";
  if (!window.rkDinle || window.rkOkunus) return;
  var BEKLE = 9e5, EN = 40;   /* EN: bir göndermede en çok kaç kelime */
  var L = {}, vt = null, pen = null, gidiyor = false, topZ = 0;   /* L: bekleyenler, anahtar → kayıt · pen: açık pencere */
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

  /* ---------- pencere ---------- */
  /* x: { kod, ad, s: kitap sayfası, sy: sayfanın adı, ix, off, len, metin: basılan kelime, p: paragrafın yazısı } · menu: basılı tutma menüsünü açar */
  function ac(x, menu) {
    if (pen) return; if (window.rkAracKapat) rkAracKapat();
    var caliyordu = rkDinle.dur(), P = el("div", "perde oknP"), k = el("div", "kutu"), kl = el("div", "kl"), kc = el("p", "kc"), ta = el("textarea"), du = el("p", "du"), sv = el("div", "sv"), al = el("div", "al");
    var R = null, W = [{ off: x.off, len: x.len, m: x.metin }], S = [0, 0], ks = null, once = null, parca = null, hal = "", kapali = false, birakma = 0, hazir = false;
    /* R: { n: kayıt, u: adresi, K } · W: gösterilen kelimeler, S: seçilenler [ilk, son] · ks: söylenen kayıt { m, sn, hz } · once: bu kelimenin gönderilmemiş eski kaydı · hal: "" | ac | kay | yaz | sak */
    k.setAttribute("role", "dialog"); k.setAttribute("aria-label", "Okunuşu düzelt"); du.setAttribute("role", "status"); sv.appendChild(el("i"));
    var kp = dug("kp", "✕", function () { P.kapat(true); }); kp.setAttribute("aria-label", "Kapat"); k.appendChild(kp); k.appendChild(el("h3", "", "Okunuşu düzelt")); k.appendChild(kl); k.appendChild(kc);
    var nasil = dug("ik", "", function () { if (parca && parca.ad === "nasil") sus(); else oynat("nasil", R.u, W[S[0]].t0, W[S[1]].t1); }); k.appendChild(nasil);
    var mk = el("div", "mk"), bas = dug("bas", "", function () { if (hal === "kay") bitir(); else basla(); }), son = el("div", "sr"), din, yen, siK;
    son.appendChild(din = dug("ik", "", function () { if (parca && parca.ad === "din") sus(); else oynat("din", URL.createObjectURL(new Blob([ks.m], { type: "audio/mpeg" }))); }));
    son.appendChild(yen = dug("ik", "Yeniden", basla)); son.appendChild(siK = dug("ik", "Sil", function () { sus(); ks = null; ciz(); }));
    mk.appendChild(bas); mk.appendChild(son); mk.appendChild(sv); mk.appendChild(du); k.appendChild(mk);
    ta.rows = 2; ta.maxLength = 500; ta.placeholder = "Ya da yazıyla tarif edin. Örnek: sondaki c, k gibi okunuyor"; ta.setAttribute("aria-label", "Yazıyla tarif"); ta.oninput = function () { birakma = 0; ciz(); }; k.appendChild(ta);
    var kay = dug("ik ana", "Kaydet", kaydet), alt = el("div", "sr"), kal = dug("ik", "Düzeltmeyi sil", function () { sil(once.k).then(function () { ta.value = ""; ks = null; kapat(); ipucu("Düzeltme silindi"); }); });
    alt.appendChild(kal); alt.appendChild(kay); k.appendChild(alt);
    var gon = dug("", "", function () { gonder(true).then(function () { ciz(); }); ciz(); }), mn = dug("", "Mana ve kopyalama", function () { if (P.kapat(true)) menu(); }); al.appendChild(mn); al.appendChild(gon); k.appendChild(al); mn.hidden = !menu;
    P.appendChild(k);

    function durum(t, uy) { du.textContent = t; du.classList.toggle("uy", !!uy); }
    function degisti() { return hal === "kay" || hal === "yaz" || ta.value.trim() !== (once && once.y || "") || (ks ? ks.m : null) !== (once && once.m || null); }
    function ciz() {
      if (kapali) return; var b = !!hal, n = hepsi().length;
      kl.textContent = ""; W.forEach(function (w, i) {
        var s = i >= S[0] && i <= S[1], d = dug((s ? "s" : "") + (arapca(w.m) ? " ar" : ""), w.m, function () {
          sus(); if (s) S = [i, i]; else if (i === S[0] - 1) S[0] = i; else if (i === S[1] + 1) S[1] = i; else S = [i, i]; ciz();
        }); d.disabled = b; d.setAttribute("aria-pressed", s); kl.appendChild(d);
      });
      kl.dir = W.filter(function (w) { return arapca(w.m); }).length * 2 > W.length ? "rtl" : "ltr";
      kc.textContent = W.length > 1 ? "Yanındaki kelimeye dokunursanız o da seçilir." : ""; kc.hidden = W.length < 2;
      nasil.hidden = !R || W[S[0]].t0 == null; nasil.disabled = b; nasil.textContent = parca && parca.ad === "nasil" ? "⏸ Durdur" : "🔊 Nasıl okunmuş?";
      P.classList.toggle("kay", hal === "kay"); bas.hidden = !!ks && !b; bas.disabled = hal === "ac" || hal === "yaz" || hal === "sak"; bas.textContent = hal === "kay" ? "Bitir" : "Doğrusunu söyle";
      son.hidden = !ks || b; din.textContent = parca && parca.ad === "din" ? "Durdur" : "Dinle"; sv.hidden = hal !== "kay";
      if (!b) durum(ks ? ks.uy || "Sesiniz alındı, " + Math.max(1, Math.round(ks.sn)) + " saniye." : "Kelimeyi doğru okuyun ya da nasıl okunacağını anlatın.", ks && ks.uy);
      ta.disabled = hal === "sak"; kay.disabled = b || !ks && !ta.value.trim(); kal.hidden = !once; kal.disabled = b;
      gon.hidden = !n; gon.disabled = b || gidiyor; gon.textContent = gidiyor ? "Gönderiliyor…" : n + " düzeltme bekliyor · Şimdi gönder";
    }

    /* dinleme: bir parça ayrı oynatıcıda çalar, kitabın sesi yerinde kalır */
    function sus() { if (!parca) return; clearInterval(parca.z); parca.a.pause(); if (/^blob:/.test(parca.a.src) && parca.ad === "din") URL.revokeObjectURL(parca.a.src); parca = null; ciz(); }
    function oynat(ad, u, t0, t1) {
      sus(); var a = new Audio(), p = parca = { ad: ad, a: a }; a.preload = "auto"; a.src = u;
      if (t0) { a.currentTime = Math.max(0, t0 - .05); a.addEventListener("loadedmetadata", function () { if (a.currentTime < t0 - .3) a.currentTime = Math.max(0, t0 - .05); }, { once: true }); }
      if (t1) p.z = setInterval(function () { if (a.currentTime >= t1 + .05 && parca === p) sus(); }, 25);
      a.onended = function () { if (parca === p) sus(); }; ciz();
      a.play().catch(function (e) { if (parca !== p || e && e.name === "AbortError") return; sus(); durum("Ses açılamadı. İnternet bağlantınıza bakın.", 1); });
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
      w.onmessage = function (e) { w.terminate(); hal = ""; birakma = 0; ks = { m: e.data.m, sn: sn, hz: hz, uy: t > .985 ? "Ses patladı. Telefonu biraz uzaklaştırıp yeniden söyleyin." : t < .04 ? "Ses çok kısık. Telefonu yaklaştırıp yeniden söyleyin." : "" }; ciz(); };
      w.postMessage({ f: f, hz: hz }, [f.buffer]);
    }

    function kaydet() {
      if (hal || kay.disabled) return; sus(); hal = "sak"; ciz();
      var a = W[S[0]], b = W[S[1]], o = { k: [x.kod, x.s, x.ix, a.off].join("|"), kod: x.kod, ad: x.ad, s: x.s, sy: x.sy, ix: x.ix, off: a.off, len: b.off + b.len - a.off, metin: W.slice(S[0], S[1] + 1).map(function (w) { return w.m; }).join(" "),
        cum: x.p.slice(Math.max(0, a.off - 90), b.off + b.len + 90).replace(/\s+/g, " ").trim(), n: R && R.n, v: R && R.v, t0: a.t0, t1: b.t1, y: ta.value.trim(), z: Date.now() };
      if (ks) { o.m = ks.m; o.sn = ks.sn; o.hz = ks.hz; }
      var eski = once && once.k !== o.k ? once.k : "";
      koy(o).then(function () { if (eski) return sil(eski); }).then(function () { hal = ""; kapat(); titre(); ipucu("Kaydedildi" + (rkDinle.acik() ? " · dinleme kapanınca gönderilir" : "")); zamanla(); }, function () { hal = ""; ciz(); durum("Kaydedilemedi. Telefonda yer olduğuna bakın.", 1); });
    }
    function kapat() {
      if (kapali) return; sus(); kapali = true; hal = ""; birak(); pen = null; P.remove(); document.removeEventListener("visibilitychange", gizli);
      if (caliyordu) rkDinle.surdur();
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
      ta.value = once.y || ""; if (once.m) ks = { m: once.m, sn: once.sn, hz: once.hz };
      var I = []; W.forEach(function (w, i) { if (w.off >= once.off && w.off < once.off + once.len) I.push(i); }); if (I.length) S = [I[0], I[I.length - 1]];
    }
    eskiyiAl(); ciz();
    rkDinle.kelimeler(x.s, x.ix, x.off, x.len).then(function (r) {
      if (kapali || !r) return; R = r; if (r.i < 0) { ciz(); return; }
      var a = Math.max(0, r.i - 3), b = Math.min(r.K.length, r.i + 4);
      if (hal || ks && !once || ta.value && !once) return;   /* bu arada işe başlandıysa kelimeler değişmesin */
      W = r.K.slice(a, b).map(function (q) { return { off: q[1], len: q[2], m: x.p.substr(q[1], q[2]).trim(), t0: q[3], t1: q[4] }; }); S = [r.i - a, r.i - a]; if (once) eskiyiAl(); ciz();
    }).catch(function () {});
  }

  /* ---------- gönderme ---------- */
  function zamanla() { clearTimeout(topZ); if (hepsi().length) topZ = setTimeout(function () { if (pen) zamanla(); else gonder(); }, BEKLE); }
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
        (x.y ? "\nTarifi: " + x.y : "") + (x.m ? "\nSesiyle söyledi: k" + (i + 1) : "");
    }).join("\n\n") + (dosya ? "\n\nSes dosyası: " + dosya + " (Drive, Hatim Panoları Veri)" : "");
  }
  /* elle: düğmeden; sonucu her hâlde söylenir */
  function gonder(elle) {
    var boy = 0, G = hepsi().slice(0, EN).filter(function (x) { boy += x.m ? x.m.byteLength : 0; return boy < 14e6; });
    if (gidiyor || !G.length) return Promise.resolve(); if (!window.HPTalimat || navigator.onLine === false) { if (elle) ipucu("İnternet yok. Bağlanınca gönderilir."); return Promise.resolve(); }
    gidiyor = true; if (pen) pen.ciz();
    var i = G[0].z.toString(36) + "-" + G[G.length - 1].z.toString(36) + "-" + G.length, V = G.filter(function (x) { return x.m; }), ad = V.length ? "kendi-ses-okunus-" + i + ".mp3" : "";   /* aynı liste yeniden gönderilirse kimlik aynı kalır */
    var bilgi = V.length && { l: "okunus", L: V.map(function (x) { return ["k" + (G.indexOf(x) + 1), x.m.byteLength, +x.sn.toFixed(2), x.hz, x.metin]; }) };
    return (V.length ? b64(new Blob([etiket(bilgi)].concat(V.map(function (x) { return x.m; })))).then(function (v) { return api({ op: "talepKendiSes", v: v, l: "okunus", i: i, n: V.length }); }) : Promise.resolve())
      .then(function () { return api({ op: "talepClaude", i: "ok" + i, m: yazi(G, ad) }); })
      .then(function (j) {
        if (!j.gitti) throw j.hata || "Doğrudan gönderme kurulu değil. Mesajlar düğmesinden kurabilirsiniz.";
        return Promise.all(G.map(function (x) { if (L[x.k] && L[x.k].z === x.z) return sil(x.k); }));   /* bu arada değiştirilen kalır */
      }).then(function () { ipucu("✓ " + G.length + " düzeltme gönderildi"); zamanla(); }, function (h) { ipucu(typeof h === "string" ? h : "Düzeltmeler gönderilemedi, telefonda duruyor"); zamanla(); })
      .then(function () { gidiyor = false; if (pen) pen.ciz(); });
  }
  addEventListener("rk-dinle-kapandi", function () { setTimeout(function () { if (!rkDinle.acik() && !pen) gonder(); }, 1500); });
  addEventListener("online", function () { var H = hepsi(); if (!pen && H.length && Date.now() - H[H.length - 1].z > BEKLE) gonder(); });
  depo("readonly", function (s) { return s.getAll(); }).then(function (H) {
    H.forEach(function (x) { L[x.k] = x; }); if (!H.length) return; zamanla();
    setTimeout(function () { var S = hepsi(); if (!pen && S.length && (!rkDinle.acik() || Date.now() - S[S.length - 1].z > BEKLE)) gonder(); }, 9000);   /* önceki açılıştan kalanlar */
  }).catch(function () {});

  window.rkOkunus = { ac: ac };
})();
