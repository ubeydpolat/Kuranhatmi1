/* "Sesimle düzelt" sayfasının programı (ne işe yaradığı index.html'in başında). Kayıt kısmı hoca-kayit/kayit.js'teki gibidir: birinde
   düzeltilen mikrofon kusuru ötekinde de düzeltilmeli. localStorage hp_ks: { L: son liste, i: sıradaki ibare }
   İki kısım vardır: "Kelimeler" (liste) ve "Dinle ve düzelt" (tur; T doğruyken). Tur: { id, is, bilgi, L: [{ id, yer, ar, not, sesler: [{ ad, v: mp3 base64 }] }] };
   kelimeye dokununca seçilir (yanındakine dokununca ikisi birden), "Doğrusunu söyle" o kelimeleri kaydeder. localStorage hp_ks_tur: { id, i,
   K: { ayet: { d: "iyi" | "olmadı", n: not } }, gk: son gönderilen K }. Tur sesleriyle büyük olduğundan IndexedDB'de "tur" adıyla saklanır. */
(function () {
  "use strict";
  var $ = function (k) { return document.getElementById(k); }, AD = "hp_ks", HUS = "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/";
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var Y = {}, A = [], V = {}, i = 0, hal = "", ctx = null, akis = null, dugum = null, P = [], n = 0, tepe = 0, zaman = 0, bosta = 0, kilit = null, cal = new Audio(), calan = "", url = "";
  /* V: kaydı olanlar { "liste:ibare": { m: mp3, sn, hz, uy, g: gönderildiği an } }; turda "t:tur:ayet.ilk-son" (kelime sıraları 0'dan), ar: kelimeler · hal: "" · "ac" · "kay" · "yaz" · "gon" */
  var YENI = "Sunucu bu bölümü henüz tanımıyor. On beş dakika sonra yeniden deneyin; sürerse panoların şifresini yeniden girin.";   /* eski sunucu bilmediği işleme "auth" der */
  var al = function (k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } };
  var T = false, TR = null, TK = {}, S = null;   /* S: seçili kelimeler [ilk, son] */
  try { Y = JSON.parse(al(AD)) || {}; } catch (e) {} try { TK = JSON.parse(al("hp_ks_tur")) || {}; } catch (e) {}
  var yaz = function () { try { localStorage.setItem(AD, JSON.stringify(Y)); localStorage.setItem("hp_ks_tur", JSON.stringify(TK)); } catch (e) {} };
  var ka = function (x) { return T ? S ? "t:" + TR.id + ":" + x.id + "." + S[0] + "-" + S[1] : "" : Y.L.id + ":" + x.id; }, titre = function () { try { navigator.vibrate(20); } catch (e) {} };
  function post(g) { g.k = al("hp_key"); return fetch(API, { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }

  /* ---------- telefondaki kayıtlar ---------- */
  var vt = null;
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var a = indexedDB.open("hp-kendi-ses", 1); a.onupgradeneeded = function () { a.result.createObjectStore("a"); }; a.onsuccess = function () { ok(a.result); }; a.onerror = function () { vt = null; yok(a.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("a", tur), r = f(t.objectStore("a")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  var koy = function (k) { return depo("readwrite", function (s) { return s.put(k, k.k); }); };
  function hepsi() { return depo("readonly", function (s) { return s.getAll(); }).then(function (L) { V = {}; L.forEach(function (x) { if (x.m) V[x.k] = x; }); }).catch(function () {}); }
  var sil = function (k) { delete V[k]; return depo("readwrite", function (s) { return s.delete(k); }).catch(function () {}); };
  /* eski listenin ya da turun gönderilmiş kayıtları silinir, telefonda yer tutmasın */
  function eskiSil(tur, id) { Object.keys(V).forEach(function (k) { if (V[k].g && (k.indexOf("t:") === 0) === tur && k.indexOf((tur ? "t:" : "") + id + ":")) sil(k); }); }

  /* ---------- ekran ---------- */
  function durum(t, uy) { $("du").textContent = t; $("du").classList.toggle("uy", !!uy); }
  /* gönderilmemiş kayıtlar: [kısa ad, kayıt] */
  function giden() { var b = (T ? "t:" + TR.id : Y.L.id) + ":"; return Object.keys(V).filter(function (k) { return !k.indexOf(b) && !V[k].g; }).map(function (k) { return [k.slice(b.length), V[k]]; }); }
  /* ayetin kelimeleri; tek başına duran durak işareti öncekine katılır */
  function kelimeler(x) { var K = []; x.ar.split(/\s+/).forEach(function (k) { if (!k) return; if (K.length && !/[\u0621-\u064a\u0671-\u06d3]/.test(k)) K[K.length - 1] += " " + k; else K.push(k); }); return K; }
  function kayitlar(x) { var b = "t:" + TR.id + ":" + x.id + "."; return Object.keys(V).filter(function (k) { return !k.indexOf(b); }).map(function (k) { return k.slice(b.length).split("-").map(Number); }); }
  function hal_(x) { return TK.K[x.id] = TK.K[x.id] || {}; }
  function cizTur() {
    var x = A[i], v = S && V[ka(x)], k = hal === "kay", H = hal_(x), R = kayitlar(x), gd = giden().length, bak = A.filter(function (y) { return hal_(y).d; }).length, me = $("me"), nk = $("nk");
    $("say").textContent = bak + " / " + A.length + " ayete bakıldı"; nk.textContent = "";
    A.forEach(function (y, j) {
      var b = document.createElement("button"), d = hal_(y).d; b.type = "button"; b.className = (d ? d === "iyi" ? "v " : "o " : "") + (j === i ? "b" : ""); b.disabled = !!hal;
      b.setAttribute("aria-label", (j + 1) + ". ayet" + (d ? ", " + d : "")); b.appendChild(document.createElement("i")); b.onclick = function () { git(j); }; nk.appendChild(b);
    });
    $("ko").textContent = x.yer || ""; me.textContent = ""; me.className = "ke";
    kelimeler(x).forEach(function (w, j) {
      var b = document.createElement("button"), ic = function (r) { return j >= r[0] && j <= r[1]; }; b.type = "button"; b.textContent = w; b.className = (S && ic(S) ? "s " : "") + (R.some(ic) ? "r" : ""); b.disabled = !!hal; b.setAttribute("aria-pressed", !!(S && ic(S)));
      b.onclick = function () {
        var r = R.filter(ic)[0]; sus();
        if (S && ic(S)) S = null; else if (S && !V[ka(x)] && (j === S[0] - 1 || j === S[1] + 1)) S = [Math.min(j, S[0]), Math.max(j, S[1])]; else S = r || [j, j]; ciz();
      }; me.appendChild(b); me.appendChild(document.createTextNode(" "));
    });
    $("no").textContent = x.not || ""; $("no").hidden = !x.not; $("bi").textContent = TR.bilgi || "";
    var dn = $("dn"); if (dn.dataset.x !== x.id) {
      dn.dataset.x = x.id; dn.textContent = ""; (x.sesler || []).forEach(function (z, j) { var b = document.createElement("button"); b.type = "button"; b.id = "sn" + j; b.className = "ik"; b.dataset.ad = b.textContent = z.ad; b.onclick = function () { oynat(b.id, "data:audio/mpeg;base64," + z.v); }; dn.appendChild(b); });
      $("nt").value = H.n || "";
    }
    [].forEach.call(dn.children, function (b) { b.disabled = !!hal; });
    $("iyi").setAttribute("aria-pressed", H.d === "iyi"); $("olm").setAttribute("aria-pressed", H.d === "olmadı"); $("nt").disabled = !!hal;
    $("onc").disabled = !i || !!hal; $("snr").disabled = i === A.length - 1 || !!hal;
    var var_ = gd || JSON.stringify(temizK()) !== (TK.gk || "{}"); $("gon").hidden = false; $("gon").disabled = !!hal || !var_; $("gon").textContent = "Gönder";
    document.body.classList.toggle("kaydeder", k); $("bas").textContent = k ? "Bitir" : "Doğrusunu söyle"; $("bas").disabled = hal === "ac" || hal === "yaz" || hal === "gon"; $("bas").hidden = !S && hal !== "gon" || !!v && !hal;
    $("son").hidden = !!hal || !!S && !v; $("din").hidden = $("yen").hidden = $("siK").hidden = !v; $("ile").hidden = !!S; $("ile").textContent = i < A.length - 1 ? "Sonraki ayet" : var_ ? "Bitti, gönder" : "Gönderildi"; $("ile").disabled = i === A.length - 1 && !var_;
    if (!hal) durum(v ? v.uy || (v.g ? "Bu okuyuş gönderildi." : "Kaydedildi, " + Math.max(1, Math.round(v.sn)) + " saniye.") : S ? "Seçilen: " + (S[0] === S[1] ? "bir kelime" : S[1] - S[0] + 1 + " kelime") + ". Yanındakine dokunursanız eklenir." : "Yanlış okunan kelimeye dokunun.", v && v.uy);
    TK.i = i; yaz();
  }
  function temizK(L) { var o = {}; (L || A).forEach(function (x) { var h = hal_(x), n = (h.n || "").trim(); if (h.d || n) o[x.id] = { d: h.d || "", n: n }; }); return o; }
  function ciz() {
    bant();
    $("ay").classList.toggle("tur", T); $("dy").hidden = !T; $("tr").hidden = T; $("kT").setAttribute("aria-pressed", T); $("kL").setAttribute("aria-pressed", !T); $("kT").disabled = $("kL").disabled = !!hal;
    if (T) { cizTur(); return; } $("siK").hidden = true; $("din").hidden = $("yen").hidden = $("ile").hidden = false; $("me").className = "";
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
  function git(y) { sus(); S = null; i = Math.max(0, Math.min(A.length - 1, y)); ciz(); scrollTo(0, 0); }

  /* ---------- dinleme ---------- */
  function sus() { cal.pause(); calan = ""; $("hu").textContent = "Husarî'den ayeti dinle"; $("din").textContent = "Dinle"; [].forEach.call($("dn").children, function (b) { b.textContent = b.dataset.ad; }); }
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
    var ky = ka(x), ar = T ? kelimeler(x).slice(S[0], S[1] + 1).join(" ") : undefined, w = new Worker("../hoca-kayit/isci.js?v=20261230a"), bozuk = function () { w.terminate(); hal = ""; ciz(); durum("Kaydedilemedi. Telefonda yer olduğuna bakıp yeniden okuyun.", 1); };
    w.onerror = bozuk;
    w.onmessage = function (e) {
      w.terminate(); var k = { k: ky, ar: ar, m: e.data.m, sn: sn, hz: hz, z: Date.now(), uy: t > .985 ? "Ses patladı. Telefonu biraz uzaklaştırıp yeniden okuyun." : t < .04 ? "Ses çok kısık. Telefonu yaklaştırıp yeniden okuyun." : "" };
      koy(k).then(function () { V[k.k] = k; if (T && !hal_(x).d) hal_(x).d = "olmadı"; hal = ""; ciz(); }, bozuk);
    };
    w.postMessage({ f: f, hz: hz }, [f.buffer]);
  }
  function kesildi() { clearTimeout(bitir.z); bitir.z = 0; var k = hal === "kay" || hal === "ac"; birak(); if (k) { P = []; hal = ""; ciz(); durum("Kayıt yarıda kesildi, yeniden okuyun.", 1); } }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { sus(); kesildi(); } });   /* ekran kapandı, telefon geldi */
  $("bas").onclick = function () { if (hal === "kay") bitir(); else basla(); }; $("yen").onclick = basla;
  $("onc").onclick = function () { git(i - 1); }; $("snr").onclick = function () { git(i + 1); };
  $("ile").onclick = function () { if (T) { if (i < A.length - 1) git(i + 1); else gonder(); return; } for (var j = 1; j <= A.length; j++) { var y = (i + j) % A.length; if (!V[ka(A[y])]) { git(y); return; } } gonder(); };

  /* ---------- dinle ve düzelt ---------- */
  function isaret(d) { return function () { var h = hal_(A[i]); if (hal) return; h.d = h.d === d ? "" : d; ciz(); }; }
  $("iyi").onclick = isaret("iyi"); $("olm").onclick = isaret("olmadı");
  $("nt").oninput = function () { hal_(A[i]).n = this.value.slice(0, 500); if (!hal) ciz(); };
  $("siK").onclick = function () { sus(); sil(ka(A[i])).then(function () { S = null; ciz(); }); };

  /* ---------- gönderme ---------- */
  function etiket(o) {   /* ID3v2.4: TXXX "kendi-sesim" = bilgi (UTF-8) */
    var y = new TextEncoder().encode("\u0003kendi-sesim\u0000" + JSON.stringify(o)), b = function (s) { return [s >> 21 & 127, s >> 14 & 127, s >> 7 & 127, s & 127]; };
    return new Uint8Array([73, 68, 51, 4, 0, 0].concat(b(y.length + 10), [84, 88, 88, 88], b(y.length), [0, 0], [].slice.call(y)));
  }
  function b64(b) { return new Promise(function (ok, yok) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = yok; r.readAsDataURL(b); }); }
  function gonder() {
    var G = giden(), id = T ? TR.id : Y.L.id, K = T ? temizK() : undefined, kj = JSON.stringify(K), son = 0, boy = 0; if (hal || !G.length && !(T && kj !== (TK.gk || "{}"))) return; sus(); S = null;
    G = G.filter(function (y) { boy += y[1].m.byteLength; return boy < 14e6; });   /* sığmayanlar ikinci göndermeye kalır */
    G.forEach(function (y) { if (y[1].z > son) son = y[1].z; });
    var oz = 0; if (T) for (var j = 0; j < kj.length; j++) oz = (oz * 31 + kj.charCodeAt(j)) >>> 0;   /* aynı şey yeniden gönderilirse kimlik aynı kalır */
    hal = "gon"; ciz(); durum("Gönderiliyor…");
    b64(new Blob([etiket({ l: id, tur: T ? 1 : undefined, K: K, L: G.map(function (y) { return [y[0], y[1].m.byteLength, +y[1].sn.toFixed(2), y[1].hz, y[1].ar]; }) })].concat(G.map(function (y) { return y[1].m; }))))
      .then(function (v) { return post({ op: "talepKendiSes", v: v, l: id, t: T ? 1 : 0, i: son.toString(36) + "-" + G.length + (T ? "-" + oz.toString(36) : ""), n: G.length, z: T ? ozet(K, G) : "" }); })
      .then(function (j) {
        if (!j || !j.ok) throw j && j.error;
        G.forEach(function (y) { y[1].g = Date.now(); koy(y[1]).catch(function () {}); }); if (T) TK.gk = kj; hal = ""; ciz();
        durum("✓ " + (T ? "Gönderildi. " : G.length + " okuyuş gönderildi. ") + (j.haber ? "Claude'a haber gitti." : "Claude'a haber gidemedi, sohbette “gönderdim” yazmanız yeter."));
      }).catch(function (h) { hal = ""; ciz(); durum(h === "auth" ? YENI : typeof h === "string" && h ? h : "Gönderilemedi. İnternetinize bakıp yeniden deneyin; kayıtlar telefonunuzda duruyor.", 1); });
  }
  /* işe giden yazı: işaretler, notlar ve kaydı olan kelimeler */
  function ozet(K, G) {
    return A.map(function (x) {
      var k = K[x.id], R = G.filter(function (y) { return !y[0].indexOf(x.id + "."); }).map(function (y) { return y[1].ar; }); if (!k && !R.length) return "";
      return "- " + (x.yer || x.id) + ": " + (k && k.d || "işaretlenmedi") + (k && k.n ? " (" + k.n + ")" : "") + (R.length ? "; sesiyle söyledi: " + R.join(" / ") : "");
    }).filter(Boolean).join("\n");
  }
  $("gon").onclick = gonder;

  /* ---------- giriş ---------- */
  $("geri").onclick = function () { if (history.length > 1 && document.referrer.indexOf(location.origin) === 0) history.back(); else location.href = "../oku/"; };
  function bos(t, d) { $("boY").textContent = t; $("boT").hidden = !d; $("bos").hidden = false; $("ay").hidden = $("alt").hidden = true; }
  function goster() {
    $("bos").hidden = true; $("ay").hidden = $("alt").hidden = false; $("dn").dataset.x = ""; ciz();
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {});
  }
  function listeGoster(L) { var yeni = !Y.L || Y.L.id !== L.id; Y.L = L; A = L.L; S = null; i = yeni ? 0 : Math.min(Y.i || 0, A.length - 1); eskiSil(false, L.id); goster(); }
  function turGoster(L) { if (TK.id !== L.id || !TK.K) TK = { id: L.id, i: 0, K: {} }; TR = L; A = L.L; S = null; i = Math.min(TK.i || 0, A.length - 1); eskiSil(true, L.id); goster(); }
  var tamam = function (L) { return !!(L && L.id && Array.isArray(L.L) && L.L.length); };
  var hataY = function (h) { return h === "auth" ? YENI : "Liste alınamadı. İnternet bağlantınıza bakın."; };
  /* Ekrandaki ayetler kendiliğinden değişmez (2026-12-30, kullanıcı: "önce bir ayet gözüküyor, birdenbire diğeri geliyor"). Açılışta sunucunun cevabı
     beklenir; gönderilmemiş işi varsa ya da cevap on saniyede gelmezse telefondaki açılır. Sonradan gelen yenisi (YL) altta "Aç" düğmesiyle sorulur. */
  var YL = {}, acik = {}, istek = 0, bekle = 0, sonS = 0, anah = function (tur) { return tur ? "t" : "l"; };
  function kalan(tur, L) {   /* gönderilmemiş kayıt, işaret ya da not var mı */
    var b = (tur ? "t:" : "") + L.id + ":"; return Object.keys(V).some(function (k) { return !k.indexOf(b) && !V[k].g; }) || tur && TK.id === L.id && !!TK.K && JSON.stringify(temizK(L.L)) !== (TK.gk || "{}");
  }
  function bant() {
    var L = YL[anah(T)], k = L && L.id !== (T ? TR : Y.L).id && kalan(T, T ? TR : Y.L); $("ye").hidden = !L; if (!L) return;
    $("yeY").textContent = (T ? "Yeni ayetler hazır." : "Yeni kelimeler hazır.") + (k ? " Önce buradakileri gönderin." : ""); $("yeA").textContent = k ? "Yine de aç" : "Aç"; $("yeA").disabled = !!hal;
  }
  function koyGoster(tur, L, yeni) {
    clearTimeout(bekle); acik[anah(tur)] = true; YL[anah(tur)] = null;
    if (tur && yeni) depo("readwrite", function (s) { return s.put({ k: "tur", L: L }, "tur"); }).catch(function () {});
    (tur ? turGoster : listeGoster)(L);
  }
  function sor(tur) {
    var no = ++istek, a = anah(tur), eski = function () { var L = tur ? TR : Y.L; return tamam(L) ? L : null; }; sonS = Date.now();
    post({ op: "talepKendiSes", t: tur ? 1 : 0 }).then(function (j) {
      if (!j || !j.ok) throw j && j.error; if (no !== istek) return; if (tur && j.tur === undefined) throw "auth";
      var L = tur ? j.tur : j.liste, e = eski(), ayni = e && JSON.stringify(L) === JSON.stringify(e);
      if (!tamam(L)) { if (acik[a]) return; if (e) koyGoster(tur, e); else bos(tur ? "Şu an dinlenecek bir şey yok. Yeni sesler hazır olunca haber verilir." : "Şu an okunacak bir şey yok. Yeni liste hazır olunca haber verilir."); return; }
      if (!acik[a]) koyGoster(tur, L, !ayni); else { YL[a] = ayni ? null : L; bant(); }
    }).catch(function (h) { if (no !== istek || acik[a]) return; var e = eski(); if (e) koyGoster(tur, e); else bos(hataY(h), 1); });
  }
  function ac(tur) {
    if (hal) return; sus(); clearTimeout(bekle); T = tur; $("kT").setAttribute("aria-pressed", T); $("kL").setAttribute("aria-pressed", !T); $("gon").hidden = true; $("nk").textContent = $("say").textContent = "";
    if (!al("hp_key")) { bos("Bu bölüm yalnız yöneticinin telefonunda açılır."); return; }
    var e = T ? TR : Y.L, yl = YL[anah(T)]; if (!tamam(e)) e = null;
    if (e && (acik[anah(T)] || kalan(T, e))) { koyGoster(T, e); YL[anah(T)] = yl; bant(); }
    else { bos(T ? "Sesler açılıyor…" : "Liste açılıyor…"); if (e) bekle = setTimeout(function () { koyGoster(tur, e); }, 10000); }
    sor(tur);
  }
  $("yeA").onclick = function () { var L = YL[anah(T)]; if (hal || !L) return; sus(); koyGoster(T, L, true); scrollTo(0, 0); };
  /* sayfa arkada açık kalmışsa dönünce yenisi var mı diye bakılır */
  document.addEventListener("visibilitychange", function () { if (!document.hidden && !hal && acik[anah(T)] && Date.now() - sonS > 120000) sor(T); });
  $("boT").onclick = function () { ac(T); }; $("kL").onclick = function () { ac(false); }; $("kT").onclick = function () { ac(true); };
  hepsi().then(function () { return depo("readonly", function (s) { return s.get("tur"); }); }).then(function (x) { TR = x && x.L; }, function () {}).then(function () { ac(/[?&]tur=/.test(location.search)); });
})();
