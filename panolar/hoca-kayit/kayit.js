/* Hoca kaydı sayfasının programı (ne işe yaradığı index.html'in başında).
   localStorage hp_hoca: { ad, ya: adı yazılsın mı, iz: izin anı, i: sıradaki ayet, g: bağlantıdaki anahtar, yu: yarım kalan gönderme, son: son gönderilen } */
(function () {
  "use strict";
  var $ = function (k) { return document.getElementById(k); }, AD = "hp_hoca", KAYNAK = "https://mirrors.quranicaudio.com/everyayah/Husary_Muallim_128kbps/", PARCA = 45e6;   /* tarayıcı 50 MB'tan büyük dosya paylaşmaz */
  var A = [], V = {}, H = {}, i = 0, hal = "", ctx = null, akis = null, dugum = null, P = [], n = 0, tepe = 0, zaman = 0, bosta = 0, kilit = null, cal = new Audio(), calan = "", url = "";
  /* V: kaydı olanlar { "sûre:ayet": {sn, boy, uy} } · hal: "" · "ac" mikrofon açılıyor · "kay" kaydediyor · "yaz" kaydı saklıyor */
  try { H = JSON.parse(localStorage.getItem(AD)) || {}; } catch (e) {}
  var yaz = function () { try { localStorage.setItem(AD, JSON.stringify(H)); } catch (e) {} };
  var ka = function (x) { return x[0] + ":" + x[1]; };

  /* ---------- telefondaki kayıtlar ---------- */
  var vt = null;
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var a = indexedDB.open("hp-hoca-kayit", 1); a.onupgradeneeded = function () { a.result.createObjectStore("a"); }; a.onsuccess = function () { ok(a.result); }; a.onerror = function () { vt = null; yok(a.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("a", tur), r = f(t.objectStore("a")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  function hepsi() { return depo("readonly", function (s) { return s.getAll(); }).then(function (L) { V = {}; L.forEach(function (x) { V[x.k] = x; }); }); }   /* mp3'ler küçük (ayet başına ~250 KB) */

  /* ---------- ekranlar ---------- */
  function ac(k) { sus(); ["giris", "kay", "liste", "gonder"].forEach(function (x) { $(x).hidden = x !== k; }); scrollTo(0, 0); }
  function sayi() { return A.filter(function (x) { return V[ka(x)]; }).length; }
  function durum(t, uy) { $("du").textContent = t; $("du").classList.toggle("uy", !!uy); }
  function ciz() {
    var x = A[i], v = V[ka(x)], s = sayi(), k = hal === "kay";
    $("say").textContent = s + " / " + A.length + " ayet okundu"; document.querySelector(".cu i").style.width = 100 * s / A.length + "%";
    $("yer").textContent = x[2] + " " + x[1]; $("me").textContent = x[3]; $("onc").disabled = !i || !!hal; $("snr").disabled = i === A.length - 1 || !!hal; $("gon").disabled = $("lis").disabled = $("hu").disabled = !!hal;
    $("kay").classList.toggle("kaydeder", k); $("bas").textContent = k ? "Bitir" : "Kaydet"; $("bas").disabled = hal === "ac" || hal === "yaz";
    $("bas").hidden = !!v && !hal; $("son").hidden = !v || !!hal; $("ile").textContent = s === A.length ? "Hepsi okundu, gönder" : "Sonraki ayet";
    if (!hal) durum(v ? v.uy || "Kaydedildi (" + Math.round(v.sn) + " saniye)." : "Hazır olunca Kaydet'e basıp okuyun.", v && v.uy);
    H.i = i; yaz();
  }
  function git(y) { sus(); i = Math.max(0, Math.min(A.length - 1, y)); ciz(); scrollTo(0, 0); }

  /* ---------- dinleme ---------- */
  function sus() { cal.pause(); calan = ""; $("hu").textContent = "Husarî'den dinle"; $("din").textContent = "Kaydı dinle"; }
  function oynat(t, u) {
    if (calan === t) { sus(); return; } sus(); calan = t; cal.src = u; $(t).textContent = "Durdur";
    cal.play().catch(function (e) { if (calan !== t || e && e.name === "AbortError") return; sus(); durum(t === "hu" ? "Husarî'nin kaydı açılamadı. İnternet bağlantınıza bakın." : "Kayıt çalınamadı.", 1); });
  }
  cal.onended = sus;
  $("hu").onclick = function () { var x = A[i]; oynat("hu", KAYNAK + ("00" + x[0]).slice(-3) + ("00" + x[1]).slice(-3) + ".mp3"); };
  $("din").onclick = function () { if (url) URL.revokeObjectURL(url); url = URL.createObjectURL(new Blob([V[ka(A[i])].m], { type: "audio/mpeg" })); oynat("din", url); };

  /* ---------- kayıt ---------- */
  function birak() {
    clearTimeout(bosta); if (akis) akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (ctx) ctx.close().catch(function () {});
    ctx = akis = dugum = null; if (kilit) { kilit.release().catch(function () {}); kilit = null; }
  }
  function hata(e) {
    birak(); hal = ""; ciz(); var a = e && e.name;
    durum(a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından tarayıcıya mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "Kayıt başlatılamadı. Sayfayı yenileyip yeniden deneyin.", 1);
  }
  function mikrofon() {   /* ayetler arasında açık kalır, bir buçuk dakika kullanılmazsa kapanır */
    clearTimeout(bosta); if (ctx && akis && akis.active) return ctx.resume();
    birak(); if (!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioWorkletNode)) return Promise.reject({});
    try { ctx = new AudioContext({ sampleRate: 48000 }); } catch (e) { ctx = new AudioContext(); }
    var c = ctx, kapi = URL.createObjectURL(new Blob(["registerProcessor('hoca',class extends AudioWorkletProcessor{process(g){const x=g[0][0];if(x)this.port.postMessage(x.slice());return true}})"], { type: "text/javascript" }));
    /* ses eğitimde kullanılacak: telefonun yankı, hışırtı ve yükseltme işlemleri kapatılır */
    return Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), c.audioWorklet.addModule(kapi)]).then(function (x) {
      URL.revokeObjectURL(kapi); if (c !== ctx) { x[0].getTracks().forEach(function (t) { t.stop(); }); throw {}; }
      akis = x[0]; dugum = new AudioWorkletNode(c, "hoca", { numberOfInputs: 1, numberOfOutputs: 1 }); dugum.port.onmessage = geldi;
      c.createMediaStreamSource(akis).connect(dugum); dugum.connect(c.destination);   /* çıkışı sessizdir */
      akis.getAudioTracks()[0].onended = function () { kesildi(); };
      if (navigator.wakeLock) navigator.wakeLock.request("screen").then(function (k) { if (ctx) kilit = k; else k.release(); }).catch(function () {});
      return c.resume();
    });
  }
  function geldi(e) {
    if (hal !== "kay") return; var f = e.data, v = 0; P.push(f); n += f.length;
    for (var j = 0; j < f.length; j++) if (Math.abs(f[j]) > v) v = Math.abs(f[j]);
    if (v > tepe) tepe = v; zaman = Math.max(v, zaman * .97); $("ses").firstChild.style.transform = "scaleX(" + Math.min(1, Math.sqrt(zaman) * 1.1).toFixed(2) + ")";
    if (n > ctx.sampleRate * 180) bitir();
  }
  function basla() {
    if (hal) return; sus(); hal = "ac"; ciz(); durum("Mikrofon açılıyor…");
    mikrofon().then(function () { P = []; n = tepe = zaman = 0; hal = "kay"; ciz(); durum("Okuyun. Ayet bitince Bitir'e basın."); }, hata);
  }
  /* son harfin sesi kesilmesin diye düğmeden sonra üçte bir saniye daha dinlenir */
  function bitir() { if (hal !== "kay" || bitir.z) return; $("bas").disabled = true; bitir.z = setTimeout(sakla, 350); }
  function sakla() {
    clearTimeout(bitir.z); bitir.z = 0; var hz = ctx.sampleRate, x = A[i], f = new Float32Array(n), y = 0, sn = n / hz, t = tepe; P.forEach(function (p) { f.set(p, y); y += p.length; }); P = []; hal = "yaz"; ciz(); durum("Kaydediliyor…");
    bosta = setTimeout(function () { if (hal !== "kay" && hal !== "ac") birak(); }, 90000);
    if (sn < 1 || t < .004) { hal = ""; ciz(); durum(sn < 1 ? "Kayıt çok kısa oldu, yeniden okuyun." : "Sesiniz duyulmadı. Mikrofonun kapalı olmadığına bakıp yeniden okuyun.", 1); return; }
    var w = new Worker("isci.js?v=20261230a"), bozuk = function () { w.terminate(); hal = ""; ciz(); durum("Bu ayet kaydedilemedi. Telefonda yer olduğuna bakıp yeniden okuyun.", 1); };
    w.onerror = bozuk;
    w.onmessage = function (e) {
      w.terminate(); var k = { k: ka(x), m: e.data.m, sn: sn, hz: hz, tepe: +t.toFixed(3), z: Date.now(), uy: t > .985 ? "Ses patladı. Telefonu biraz uzaklaştırıp yeniden okuyun." : t < .04 ? "Ses çok kısık. Telefonu yaklaştırıp yeniden okuyun." : "" };
      depo("readwrite", function (s) { return s.put(k, k.k); }).then(function () { V[k.k] = k; hal = ""; ciz(); }, bozuk);
    };
    w.postMessage({ f: f, hz: hz }, [f.buffer]);
  }
  function kesildi() { clearTimeout(bitir.z); bitir.z = 0; var k = hal === "kay" || hal === "ac"; birak(); if (k) { P = []; hal = ""; ciz(); durum("Kayıt yarıda kesildi. Bu ayeti yeniden okuyun.", 1); } }
  document.addEventListener("visibilitychange", function () { if (document.hidden) { sus(); kesildi(); } });   /* ekran kapandı, telefon geldi */
  $("bas").onclick = function () { if (hal === "kay") bitir(); else basla(); }; $("yen").onclick = basla;
  $("onc").onclick = function () { git(i - 1); }; $("snr").onclick = function () { git(i + 1); };
  /* sıradaki okunmamış ayet; sonda yoksa baştan aranır */
  $("ile").onclick = function () { for (var j = 1; j <= A.length; j++) { var y = (i + j) % A.length; if (!V[ka(A[y])]) { git(y); return; } } gonderAc(); };

  /* ---------- liste ---------- */
  $("lis").onclick = function () {
    $("liL").textContent = ""; A.forEach(function (x, y) { var b = document.createElement("button"); b.type = "button"; b.textContent = x[2] + " " + x[1]; if (V[ka(x)]) { b.className = "v"; b.setAttribute("aria-label", b.textContent + ", okundu"); } b.onclick = function () { ac("kay"); git(y); }; $("liL").appendChild(b); }); ac("liste");
  };
  [].forEach.call(document.querySelectorAll(".geri"), function (b) { b.onclick = function () { ac("kay"); ciz(); }; });

  /* ---------- gönderme ---------- */
  /* ID3v2.4: TXXX "hoca-kayit" = bilgi (UTF-8). Dosya WhatsApp'tan geçince de içinde kalır */
  function etiket(o) {
    var y = new TextEncoder().encode("\u0003hoca-kayit\u0000" + JSON.stringify(o)), b = function (s) { return [s >> 21 & 127, s >> 14 & 127, s >> 7 & 127, s & 127]; };
    return new Uint8Array([73, 68, 51, 4, 0, 0].concat(b(y.length + 10), [84, 88, 88, 88], b(y.length), [0, 0], [].slice.call(y)));
  }
  function dosyalar() {
    var G = [], g = null; A.forEach(function (x) { var v = V[ka(x)]; if (!v) return; if (!g || g.b + v.m.byteLength > PARCA) G.push(g = { b: 0, L: [] }); g.b += v.m.byteLength; g.L.push([x, v]); });
    return G.map(function (g, s) {
      var o = { ad: H.ad, ya: H.ya ? 1 : 0, iz: H.iz, p: s + 1 + "/" + G.length, L: g.L.map(function (y) { return [y[0][0], y[0][1], y[1].m.byteLength, +y[1].sn.toFixed(2), y[1].hz]; }) };
      var f = new File([etiket(o)].concat(g.L.map(function (y) { return y[1].m; })), "Kuran okuyuşu" + (G.length > 1 ? " " + (s + 1) : "") + " (" + g.L.length + " ayet).mp3", { type: "audio/mpeg" });
      f.kac = g.L.length; f.sn = Math.round(g.L.reduce(function (t, y) { return t + y[1].sn; }, 0)); return f;
    });
  }
  /* Bağlantıdaki anahtar: kayıt uygulamanın içinden yöneticiye gider (seskayit.js'teki yükleme ile aynı sunucu işlemleri). Yarım kalan gönderme H.yu'dan sürer */
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec", DILIM = 1499904, gider = false;
  try { var g_ = new URLSearchParams(location.search).get("g"); if (g_) { H.g = g_; yaz(); } } catch (e) {}
  function bekle(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function post(g, n) {
    var k = window.AbortController ? new AbortController() : null, z = k && setTimeout(function () { k.abort(); }, 120000);
    return fetch(API, { method: "POST", body: JSON.stringify(g), redirect: "follow", signal: k ? k.signal : undefined }).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { clearTimeout(z); return j; }, function () {
      clearTimeout(z); if (n >= 4) throw "İnternet bağlantısı koptu. Yeniden basarsanız kaldığı yerden sürer."; return bekle(1500 * n).then(function () { return post(g, n + 1); }); });
  }
  function b64(b) { return new Promise(function (ok, yok) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(",") + 1)); }; r.onerror = function () { yok("Kayıt okunamadı."); }; r.readAsDataURL(b); }); }
  function yukle(f, il) {
    var N = Math.ceil(f.size / DILIM), bas = 0, im = f.im;
    function olmadi(j) { return j && j.error && !/^auth$|işlem|istek/i.test(j.error) ? j.error : "Kayıt şu an gönderilemedi. Biraz sonra yeniden deneyin ya da WhatsApp düğmesini kullanın."; }
    function basla() {
      var y = H.yu; if (y && y.im === im && Date.now() - y.t < 5 * 36e5) return Promise.resolve(y);
      if (++bas > 2) return Promise.reject(olmadi());
      return post({ op: "duyuruSesBas", hk: H.g, ad: H.ad, b: f.adi, sn: f.sn, n: N, by: f.size }, 1).then(function (j) { if (!j || !j.id) throw olmadi(j); H.yu = { id: j.id, s: j.s, i: 0, im: im, t: Date.now() }; yaz(); return H.yu; });
    }
    function yeniden() { H.yu = null; yaz(); return basla().then(parca); }
    function parca(y) {
      il(y.i / (N + .3)); if (y.i >= N) return post({ op: "duyuruSesBit", id: y.id, s: y.s }, 1).then(function (j) { if (j && (j.yok || j.eksik)) return yeniden(); if (!j || !j.ok) throw olmadi(j); H.yu = null; yaz(); il(1); });
      return b64(f.slice(y.i * DILIM, (y.i + 1) * DILIM)).then(function (v) { return post({ op: "duyuruSesParca", id: y.id, s: y.s, i: y.i, v: v }, 1); }).then(function (j) { if (j && j.yok) return yeniden(); if (!j || !j.ok) throw olmadi(j); y.i++; yaz(); return parca(y); });
    }
    return basla().then(parca);
  }
  function indir(f) { var a = document.createElement("a"), u = URL.createObjectURL(f); a.href = u; a.download = f.name; a.click(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); not_("Kayıt telefonunuza indirildi. WhatsApp'ta ataş işaretinden “Belge” deyip bu dosyayı seçerek gönderebilirsiniz."); }
  function not_(t, uy) { $("gnN").textContent = t; $("gnN").classList.toggle("uy", !!uy); }
  function paylas(f) {
    if (!(navigator.canShare && navigator.canShare({ files: [f] }))) { indir(f); return; }
    navigator.share({ files: [f] }).then(function () { not_("Paylaşma ekranı açıldı. Kişiyi seçip WhatsApp'ın gönder okuna da basın. Gitmediyse yeniden deneyin."); }, function (e) { if (!e || e.name !== "AbortError") indir(f); });
  }
  function mb(D) { return " (" + Math.max(1, Math.round(D.reduce(function (t, f) { return t + f.size; }, 0) / 1e6)) + " MB)"; }
  function dugme(t, k, is) { var b = document.createElement("button"); b.type = "button"; b.className = k; b.style.marginTop = "14px"; b.textContent = t; b.onclick = function () { if (!gider) is(b); }; $("gnD").appendChild(b); return b; }
  function gonderAc() {
    var s = sayi(), D = dosyalar(), im = A.map(function (x) { var v = V[ka(x)]; return v ? v.z : ""; }).join(""), gitti = s && H.son && H.son.im === im; $("gnD").textContent = ""; not_(""); $("gnC").hidden = true; $("sil").disabled = !s; $("sil").textContent = "Kayıtları sil";
    $("gnY").textContent = !s ? "Henüz okunmuş ayet yok." : (s === A.length ? "125 ayetin hepsi okundu, Allah razı olsun. " : s + " ayet okundu, " + (A.length - s) + " ayet kaldı. İsterseniz şimdi gönderin, isterseniz hepsi bitince. ") +
      (H.g ? "Düğmeye basınca kaydınız adınızla birlikte, bu sayfayı size veren kişiye doğrudan gider. Google Drive'ında durur, başkası açamaz." : "Düğmeye basınca telefonun paylaşma ekranı açılır; size bu sayfayı gönderen kişiyi seçin.");
    if (s && H.g) {
      if (gitti) not_("✓ Bu kayıt gönderildi, yeniden göndermeniz gerekmez.");
      var b = dugme((gitti ? "Yeniden gönder" : "Gönder") + mb(D), "an" + (gitti ? " ik" : ""), function () {
        gider = true; b.disabled = true; $("gnC").hidden = false; not_("Gönderiliyor, bu sayfayı kapatmayın…"); [].forEach.call(document.querySelectorAll("#gnD button,#sil,#gonder .geri"), function (x) { x.disabled = true; });
        var y = 0; (function sira() {
          if (y >= D.length) return Promise.resolve(); var f = D[y]; f.im = im + "#" + y + "#" + f.size; f.adi = "Kur'an okuyuşu, " + f.kac + " ayet" + (D.length > 1 ? ", " + (y + 1) + ". dosya" : "");
          return yukle(f, function (o) { $("gnC").firstChild.style.width = Math.round(100 * (y + o) / D.length) + "%"; }).then(function () { y++; return sira(); });
        })().then(function () { gider = false; H.son = { im: im, z: Date.now() }; yaz(); gonderAc(); not_("✓ Kaydınız ulaştı, Allah razı olsun. Yapmanız gereken başka bir şey yok."); }, function (h) { gider = false; gonderAc(); not_(typeof h === "string" ? h : "Gönderilemedi, yeniden deneyin.", 1); })
          .then(function () { $("sil").disabled = false; document.querySelector("#gonder .geri").disabled = false; });
      });
    }
    D.forEach(function (f, y) { dugme((H.g ? "WhatsApp ile paylaş" : "Gönder") + (D.length > 1 ? ", " + (y + 1) + ". dosya" : "") + mb([f]), "an" + (H.g ? " ik" : ""), function () { paylas(f); }); });
    ac("gonder");
  }
  $("gon").onclick = gonderAc;
  $("sil").onclick = function () {
    var b = this; if (!b.dataset.e) { b.dataset.e = 1; b.textContent = "Emin misiniz? Silmek için yeniden basın"; setTimeout(function () { delete b.dataset.e; b.textContent = "Kayıtları sil"; }, 5000); return; }
    delete b.dataset.e; depo("readwrite", function (s) { return s.clear(); }).then(function () { V = {}; i = 0; gonderAc(); not_("Kayıtlar silindi."); }, function () { not_("Silinemedi, yeniden deneyin.", 1); });
  };

  /* ---------- giriş ---------- */
  function gec() { $("gir").disabled = !($("iz").checked && $("ad").value.trim().length > 2); }
  $("iz").onchange = $("ad").oninput = gec;
  $("gir").onclick = function () { H.ad = $("ad").value.trim(); H.ya = $("ya").checked; H.iz = new Date().toISOString(); yaz(); if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); ac("kay"); ciz(); };
  Promise.all([fetch("ayetler.json?v=20261230a").then(function (r) { return r.json(); }), hepsi().catch(function () {})]).then(function (x) { A = x[0]; i = Math.min(H.i || 0, A.length - 1); if (H.iz) { ac("kay"); ciz(); } else ac("giris"); },
    function () { document.body.innerHTML = '<p style="padding:30px 20px">Ayetler açılamadı. İnternet bağlantınıza bakıp sayfayı yenileyin.</p>'; });
})();
