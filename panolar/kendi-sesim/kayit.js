/* "Sesimle düzelt" sayfasının programı (ne işe yaradığı index.html'in başında). Kayıt kısmı hoca-kayit/kayit.js'teki gibidir: birinde
   düzeltilen mikrofon kusuru ötekinde de düzeltilmeli. localStorage hp_ks: { L: son liste, i: sıradaki ibare } */
(function () {
  "use strict";
  var $ = function (k) { return document.getElementById(k); }, AD = "hp_ks", HUS = "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/";
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var Y = {}, A = [], V = {}, i = 0, hal = "", ctx = null, akis = null, dugum = null, P = [], n = 0, tepe = 0, zaman = 0, bosta = 0, kilit = null, cal = new Audio(), calan = "", url = "";
  /* V: kaydı olanlar { "liste:ibare": { m: mp3, sn, hz, uy, g: gönderildiği an } } · hal: "" · "ac" · "kay" · "yaz" · "gon" */
  var YENI = "Sunucu bu bölümü henüz tanımıyor. On beş dakika sonra yeniden deneyin; sürerse panoların şifresini yeniden girin.";   /* eski sunucu bilmediği işleme "auth" der */
  var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  try { Y = JSON.parse(al(AD)) || {}; } catch (e) {}
  var yaz = function () { try { localStorage.setItem(AD, JSON.stringify(Y)); } catch (e) {} };
  var ka = function (x) { return Y.L.id + ":" + x.id; }, titre = function () { try { navigator.vibrate(20); } catch (e) {} };
  function post(g) { g.k = al("hp_key"); return fetch(API, { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }

  /* ---------- telefondaki kayıtlar ---------- */
  var vt = null;
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var a = indexedDB.open("hp-kendi-ses", 1); a.onupgradeneeded = function () { a.result.createObjectStore("a"); }; a.onsuccess = function () { ok(a.result); }; a.onerror = function () { vt = null; yok(a.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("a", tur), r = f(t.objectStore("a")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  var koy = function (k) { return depo("readwrite", function (s) { return s.put(k, k.k); }); };
  /* eski listenin gönderilmiş kayıtları silinir, telefonda yer tutmasın */
  function hepsi() {
    return depo("readonly", function (s) { return s.getAll(); }).then(function (L) {
      V = {}; L.forEach(function (x) { if (x.g && x.k.indexOf(Y.L.id + ":")) depo("readwrite", function (s) { return s.delete(x.k); }).catch(function () {}); else V[x.k] = x; });
    }).catch(function () {});
  }

  /* ---------- ekran ---------- */
  function durum(t, uy) { $("du").textContent = t; $("du").classList.toggle("uy", !!uy); }
  function giden() { return A.filter(function (x) { return V[ka(x)] && !V[ka(x)].g; }); }
  function ciz() {
    var x = A[i], v = V[ka(x)], k = hal === "kay", s = A.filter(function (y) { return V[ka(y)]; }).length, gd = giden().length;
    $("say").textContent = s + " / " + A.length + " okundu"; $("nk").textContent = "";
    A.forEach(function (y, j) {
      var b = document.createElement("button"), w = V[ka(y)]; b.type = "button"; b.className = (w ? w.g ? "g " : "v " : "") + (j === i ? "b" : ""); b.disabled = !!hal;
      b.setAttribute("aria-label", (j + 1) + ". ibare" + (w ? w.g ? ", gönderildi" : ", okundu" : "")); b.appendChild(document.createElement("i")); b.onclick = function () { git(j); }; $("nk").appendChild(b);
    });
    $("ko").textContent = (i + 1) + ". " + (x.konu || ""); $("me").textContent = x.ar; $("me").classList.toggle("uz", x.ar.length > 45); $("tr").textContent = x.tr || ""; $("no").textContent = x.not || ""; $("no").hidden = !x.not;
    $("hu").hidden = !/^\d+:\d+$/.test(x.ay || ""); $("bi").textContent = Y.L.bilgi || "";
    $("onc").disabled = !i || !!hal; $("snr").disabled = i === A.length - 1 || !!hal; $("hu").disabled = !!hal; $("gon").hidden = false; $("gon").disabled = !!hal || !gd; $("gon").textContent = gd ? "Gönder (" + gd + ")" : "Gönder";
    document.body.classList.toggle("kaydeder", k); $("bas").textContent = k ? "Bitir" : "Kaydet"; $("bas").disabled = hal === "ac" || hal === "yaz" || hal === "gon";
    $("bas").hidden = !!v && !hal; $("son").hidden = !v || !!hal; $("ile").textContent = s < A.length ? "Sonraki" : gd ? "Hepsi okundu, gönder" : "Hepsi gönderildi"; $("ile").disabled = s === A.length && !gd;
    if (!hal) durum(v ? v.uy || (v.g ? "Gönderildi." : "Kaydedildi, " + Math.max(1, Math.round(v.sn)) + " saniye.") : "Hazır olunca Kaydet'e basıp okuyun.", v && v.uy);
    Y.i = i; yaz();
  }
  function git(y) { sus(); i = Math.max(0, Math.min(A.length - 1, y)); ciz(); scrollTo(0, 0); }

  /* ---------- dinleme ---------- */
  function sus() { cal.pause(); calan = ""; $("hu").textContent = "Husarî'den ayeti dinle"; $("din").textContent = "Dinle"; }
  function oynat(t, u) {
    if (calan === t) { sus(); return; } sus(); calan = t; cal.src = u; $(t).textContent = "Durdur";
    cal.play().catch(function (e) { if (calan !== t || e && e.name === "AbortError") return; sus(); durum(t === "hu" ? "Husarî'nin kaydı açılamadı. İnternet bağlantınıza bakın." : "Kayıt çalınamadı.", 1); });
  }
  cal.onended = sus;
  $("hu").onclick = function () { var x = A[i].ay.split(":"); oynat("hu", HUS + ("00" + x[0]).slice(-3) + ("00" + x[1]).slice(-3) + ".mp3"); };
  $("din").onclick = function () { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([V[ka(A[i])].m], { type: "audio/mpeg" })); oynat("din", url); };

  /* ---------- kayıt ---------- */
  function birak() {
    clearTimeout(bosta); if (akis) akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (ctx) ctx.close().catch(function () {});
    ctx = akis = dugum = null; if (kilit) { kilit.release().catch(function () {}); kilit = null; }
  }
  function hata(e) {
    birak(); hal = ""; ciz(); var a = e && e.name;
    durum(a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından uygulamaya mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "Kayıt başlatılamadı. Sayfayı yenileyip yeniden deneyin.", 1);
  }
  function mikrofon() {   /* ibareler arasında açık kalır, bir dakika kullanılmazsa kapanır */
    clearTimeout(bosta); if (ctx && akis && akis.active) return ctx.resume();
    birak(); if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioWorkletNode)) return Promise.reject({});
    try { ctx = new AudioContext({ sampleRate: 48000 }); } catch (e) { ctx = new AudioContext(); }
    var c = ctx, kapi = URL.createObjectURL(new Blob(["registerProcessor('kendi',class extends AudioWorkletProcessor{process(g){const x=g[0][0];if(x)this.port.postMessage(x.slice());return true}})"], { type: "text/javascript" }));
    /* ses ölçülecek ve örnek alınacak: telefonun yankı, hışırtı ve yükseltme işlemleri kapatılır */
    return Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), c.audioWorklet.addModule(kapi)]).then(function (x) {
      URL.revokeObjectURL(kapi); if (c !== ctx) { x[0].getTracks().forEach(function (t) { t.stop(); }); throw {}; }
      akis = x[0]; dugum = new AudioWorkletNode(c, "kendi", { numberOfInputs: 1, numberOfOutputs: 1 }); dugum.port.onmessage = geldi;
      c.createMediaStreamSource(akis).connect(dugum); dugum.connect(c.destination);   /* çıkışı sessizdir */
      akis.getAudioTracks()[0].onended = kesildi;
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (k) { if (ctx) kilit = k; else k.release(); }).catch(function () {});
      return c.resume();
    });
  }
  function geldi(e) {
    if (hal !== "kay") return; var f = e.data, v = 0; P.push(f); n += f.length;
    for (var j = 0; j < f.length; j++) if (Math.abs(f[j]) > v) v = Math.abs(f[j]);
    if (v > tepe) tepe = v; zaman = Math.max(v, zaman * .97); $("ses").firstChild.style.transform = "scaleX(" + Math.min(1, Math.sqrt(zaman) * 1.1).toFixed(2) + ")";
    if (n > ctx.sampleRate * 60) bitir();
  }
  function basla() {
    if (hal) return; sus(); hal = "ac"; ciz(); durum("Mikrofon açılıyor…");
    mikrofon().then(function () { P = []; n = tepe = zaman = 0; hal = "kay"; ciz(); durum("Okuyun, bitince Bitir'e basın."); titre(); }, hata);
  }
  /* son harfin sesi kesilmesin diye düğmeden sonra üçte bir saniye daha dinlenir */
  function bitir() { if (hal !== "kay" || bitir.z) return; $("bas").disabled = true; bitir.z = setTimeout(sakla, 350); }
  function sakla() {
    clearTimeout(bitir.z); bitir.z = 0; var hz = ctx.sampleRate, x = A[i], f = new Float32Array(n), y = 0, sn = n / hz, t = tepe; P.forEach(function (p) { f.set(p, y); y += p.length; }); P = []; hal = "yaz"; ciz(); durum("Kaydediliyor…");
    bosta = setTimeout(function () { if (hal !== "kay" && hal !== "ac") birak(); }, 60000);
    if (sn < .8 || t < .004) { hal = ""; ciz(); durum(sn < .8 ? "Kayıt çok kısa oldu, yeniden okuyun." : "Sesiniz duyulmadı. Mikrofonun kapalı olmadığına bakıp yeniden okuyun.", 1); return; }
    var w = new Worker("../hoca-kayit/isci.js?v=20261230a"), bozuk = function () { w.terminate(); hal = ""; ciz(); durum("Kaydedilemedi. Telefonda yer olduğuna bakıp yeniden okuyun.", 1); };
    w.onerror = bozuk;
    w.onmessage = function (e) {
      w.terminate(); var k = { k: ka(x), m: e.data.m, sn: sn, hz: hz, z: Date.now(), uy: t > .985 ? "Ses patladı. Telefonu biraz uzaklaştırıp yeniden okuyun." : t < .04 ? "Ses çok kısık. Telefonu yaklaştırıp yeniden okuyun." : "" };
      koy(k).then(function () { V[k.k] = k; hal = ""; ciz(); }, bozuk);
    };
    w.postMessage({ f: f, hz: hz }, [f.buffer]);
  }
  function kesildi() { clearTimeout(bitir.z); bitir.z = 0; var k = hal === "kay" || hal === "ac"; birak(); if (k) { P = []; hal = ""; ciz(); durum("Kayıt yarıda kesildi, yeniden okuyun.", 1); } }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { sus(); kesildi(); } });   /* ekran kapandı, telefon geldi */
  $("bas").onclick = function () { if (hal === "kay") bitir(); else basla(); }; $("yen").onclick = basla;
  $("onc").onclick = function () { git(i - 1); }; $("snr").onclick = function () { git(i + 1); };
  $("ile").onclick = function () { for (var j = 1; j <= A.length; j++) { var y = (i + j) % A.length; if (!V[ka(A[y])]) { git(y); return; } } gonder(); };

  /* ---------- gönderme ---------- */
  function etiket(o) {   /* ID3v2.4: TXXX "kendi-sesim" = bilgi (UTF-8) */
    var y = new TextEncoder().encode("\u0003kendi-sesim\u0000" + JSON.stringify(o)), b = function (s) { return [s >> 21 & 127, s >> 14 & 127, s >> 7 & 127, s & 127]; };
    return new Uint8Array([73, 68, 51, 4, 0, 0].concat(b(y.length + 10), [84, 88, 88, 88], b(y.length), [0, 0], [].slice.call(y)));
  }
  function b64(b) { return new Promise(function (ok, yok) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = yok; r.readAsDataURL(b); }); }
  function gonder() {
    var G = giden().map(function (x) { return [x.id, V[ka(x)]]; }), son = 0; if (hal || !G.length) return; sus();
    G.forEach(function (y) { if (y[1].z > son) son = y[1].z; });
    var boy = 0; G = G.filter(function (y) { boy += y[1].m.byteLength; return boy < 14e6; });   /* sığmayanlar ikinci göndermeye kalır */
    hal = "gon"; ciz(); durum("Gönderiliyor…");
    b64(new Blob([etiket({ l: Y.L.id, L: G.map(function (y) { return [y[0], y[1].m.byteLength, +y[1].sn.toFixed(2), y[1].hz]; }) })].concat(G.map(function (y) { return y[1].m; }))))
      .then(function (v) { return post({ op: "talepKendiSes", v: v, l: Y.L.id, i: son.toString(36) + "-" + G.length, n: G.length }); })   /* aynı kayıtlar yeniden gönderilirse kimlik aynı kalır */
      .then(function (j) {
        if (!j || !j.ok) throw j && j.error;
        G.forEach(function (y) { y[1].g = Date.now(); koy(y[1]).catch(function () {}); }); hal = ""; ciz();
        durum("✓ " + G.length + " okuyuş gönderildi. " + (j.haber ? "Claude'a haber gitti." : "Claude'a haber gidemedi, sohbette “gönderdim” yazmanız yeter."));
      }).catch(function (h) { hal = ""; ciz(); durum(h === "auth" ? YENI : typeof h === "string" && h ? h : "Gönderilemedi. İnternetinize bakıp yeniden deneyin; kayıtlar telefonunuzda duruyor.", 1); });
  }
  $("gon").onclick = gonder;

  /* ---------- giriş ---------- */
  $("geri").onclick = function () { if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.href = "../oku/"; };
  function bos(t, d) { $("boY").textContent = t; $("boT").hidden = !d; $("bos").hidden = false; $("ay").hidden = $("alt").hidden = true; }
  function goster(L) {
    var yeni = !Y.L || Y.L.id !== L.id; Y.L = L; A = L.L; i = yeni ? 0 : Math.min(Y.i || 0, A.length - 1);
    return hepsi().then(function () { $("bos").hidden = true; $("ay").hidden = $("alt").hidden = false; ciz(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); });
  }
  var tamam = function (L) { return !!(L && L.id && Array.isArray(L.L) && L.L.length); };
  function ac() {
    if (!al("hp_key")) { bos("Bu bölüm yalnız yöneticinin telefonunda açılır."); return; }
    var eski = tamam(Y.L), o = JSON.stringify(Y.L); if (eski) goster(Y.L); else bos("Liste açılıyor…");
    post({ op: "talepKendiSes" }).then(function (j) {
      if (!j || !j.ok) throw j && j.error; if (hal) return;   /* bu arada okumaya başladı: yeni liste sonraki açılışta */
      if (!tamam(j.liste)) { if (!eski) bos("Şu an okunacak bir şey yok. Yeni liste hazır olunca haber verilir."); return; }
      if (JSON.stringify(j.liste) !== o) goster(j.liste);
    }).catch(function (h) { if (!eski) bos(h === "auth" ? YENI : "Liste alınamadı. İnternet bağlantınıza bakın.", 1); });
  }
  $("boT").onclick = ac; ac();
})();
