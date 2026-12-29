/* Hatim Panoları – okurken kendi sesini kaydetme (2026-12-29, kullanıcı istedi: okuyanlar seslerini kaydedip WhatsApp'tan ona göndersin).
   Risale (risale-oku) ve Kur'an, Hizb, Tesbihat (kuran-oku) sayfalarında, ekrana dokununca alttan çıkan şeritteki mikrofon düğmesi.
   Kayıt sürerken sayfa çevrilir, kaydırılır; altta küçük çubuk (süre, duraklat, bitir) durur. Bitince telefonun paylaşma ekranı açılır,
   WhatsApp ve kişi orada seçilir (web sayfası dosyayı belli bir kişiye kendisi gönderemez).
   Ses hiçbir yere gönderilmez: yalnız bu telefonda (IndexedDB "hp-ses-kayit") durur. Saniye saniye yazıldığı için sayfa kapansa da
   kaybolmaz; sonraki okuma sayfasında duraklatılmış olarak çıkar. Mp3 seçildi: her telefonda çalar, parçaları uç uca eklenir.
   hp_ses_kayit: { sn, ad: kitap, a, b: ilk ve son sayfa, z: son an, bitti, g: paylaşıldı }.
   HPSesKayit: { bas(), acik(): kayıt sürüyor mu (guncel.js bu sırada sayfayı yenilemez) } */
(function () {
  "use strict";
  if (window.top !== window || window.HPSesKayit) return;
  var KOK = new URL("./", document.currentScript.src).href, AD = "hp_ses_kayit", ENCOK = 5400;   /* 1,5 saat, 43 MB: tarayıcı 50 MB'tan büyük dosya paylaşmaz */
  var destek = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioContext && window.AudioWorkletNode && window.Worker && window.indexedDB);
  var oku = function () { try { return JSON.parse(localStorage.getItem(AD)); } catch (e) { return null; } };
  var koy = function (k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} };
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var dk = function (t) { t = Math.max(0, Math.floor(t || 0)); var s = Math.floor(t / 3600), d = Math.floor(t / 60) % 60; return (s ? s + ":" + ("0" + d).slice(-2) : d) + ":" + ("0" + t % 60).slice(-2); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var S = function (yol, dolu) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (dolu ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + yol + "</svg>"; };
  var MIK = S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>'), DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1), BITIR = S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), KAPA = S('<path d="M6 6l12 12M18 6 6 18"/>');
  var d = null, durum = "", cub = null, dug = null, ctx = null, akis = null, isci = null, dugum = null, taban = 0, enV = 0, uyari = false, haberZ = 0, kapanan = null, yazma = Promise.resolve(), yedek = [];   /* durum: "" yok · "ac" açılıyor · "kay" kaydediyor · "dur" duraklatıldı */

  /* ---------- telefondaki kayıt ---------- */
  var vt = null;
  function depo(tur, f) {
    if (!vt) vt = new Promise(function (ok, yok) { var i = indexedDB.open("hp-ses-kayit", 1); i.onupgradeneeded = function () { i.result.createObjectStore("p", { autoIncrement: true }); }; i.onsuccess = function () { ok(i.result); }; i.onerror = function () { yok(i.error); }; });
    return vt.then(function (v) { return new Promise(function (ok, yok) { var t = v.transaction("p", tur), r = f(t.objectStore("p")); t.oncomplete = function () { ok(r && r.result); }; t.onerror = t.onabort = function () { yok(t.error); }; }); });
  }
  function ekle(b) { yazma = yazma.then(function () { return depo("readwrite", function (s) { return s.add(b); }); }).catch(function () { yedek.push(b); }); }   /* telefona yazılamazsa (yer yok, gizli pencere) sayfa açık kaldıkça bellekte */
  function parcalar() { return yazma.then(function () { return depo("readonly", function (s) { return s.getAll(); }); }).catch(function () { return []; }).then(function (L) { return (L || []).concat(yedek); }); }
  function sil() { d = null; yedek = []; koy(AD, null); yazma = yazma.then(function () { return depo("readwrite", function (s) { return s.clear(); }); }).catch(function () {}); return yazma; }
  function yaz() { if (d) { d.z = Date.now(); koy(AD, JSON.stringify(d)); } }

  /* ---------- nerede okunuyor ---------- */
  function yer() {
    var L = document.querySelectorAll("#icerik .sayfa"), orta = innerHeight / 2, n = 0, b = document.getElementById("bas");
    for (var i = 0; i < L.length; i++) { var r = L[i].getBoundingClientRect(); if (r.height && r.top <= orta && r.bottom > orta) { n = +L[i].dataset.p || +(/^s(\d+)$/.exec(L[i].id) || [])[1] || 0; break; } }
    return { ad: b ? b.textContent.replace(/[▾▼⌄]/g, "").replace(/\s+/g, " ").trim() : "", n: n };
  }
  function yerYaz() {
    if (!d) return; var y = yer(); if (!d.ad) d.ad = y.ad;
    if (y.n && y.ad === d.ad) { if (!d.a) d.a = y.n; d.b = y.n; }
  }
  function baslik() { var a = Math.min(d.a, d.b), b = Math.max(d.a, d.b); return (d.ad || "Okuma") + (d.a ? " s. " + (a === b ? a : a + "-" + b) : ""); }

  function haber(t, sn) { if (!cub) { ipucu(t); return; } var e = cub.querySelector(".yz"); e.textContent = t; e.hidden = false; clearTimeout(haberZ); haberZ = setTimeout(function () { e.hidden = true; }, (sn || 5) * 1000); }
  function ipucu(t) {
    var e = document.getElementById("skIp"); if (e) e.remove(); e = document.createElement("div"); e.id = "skIp"; e.setAttribute("role", "status"); e.textContent = t; document.body.appendChild(e);
    setTimeout(function () { e.remove(); }, 6000);
  }

  /* ---------- kayıt ---------- */
  function hata(e) {
    birak(); durum = d && d.sn ? "dur" : ""; if (!durum) { d = null; koy(AD, null); } ciz();
    var a = e && e.name;
    haber(a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından bu uygulamaya (ya da Chrome'a) mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "Kayıt başlatılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.", 8);
  }
  function birak() {
    if (akis) akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); });
    if (ctx) { ctx.onstatechange = null; ctx.close().catch(function () {}); }
    if (isci) isci.terminate(); akis = ctx = isci = dugum = null;
  }
  function kaydet() {
    if (durum === "ac" || durum === "kay") return;
    if (window.HPSes && HPSes.durum()) { try { HPSes.al().pause(); } catch (e) {} }   /* dinlenen ses kayda karışmasın */
    if (ctx && akis && akis.active) { surdur(); return; }
    birak(); durum = "ac"; ciz();
    try { ctx = new AudioContext({ sampleRate: 44100 }); } catch (e) { ctx = new AudioContext(); }   /* dokunuşla aynı anda açılmalı (iPhone) */
    var c = ctx, kapi = URL.createObjectURL(new Blob(["registerProcessor('hp-kayit',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(4096);this.n=0;this.port.onmessage=e=>{this.p=e.data}}process(g){const x=g[0][0];if(x&&this.p){this.b.set(x,this.n);this.n+=x.length;if(this.n>=4096){this.p.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(4096);this.n=0}}return true}})"], { type: "text/javascript" }));
    Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: true, autoGainControl: true } }), c.audioWorklet.addModule(kapi)]).then(function (x) {
      if (c !== ctx) { x[0].getTracks().forEach(function (t) { t.stop(); }); return; }
      akis = x[0]; isci = new Worker(KOK + "seskayit-mp3.js?v=20261229a"); isci.onmessage = geldi; isci.onerror = function () { hata(); };
      try { dugum = new AudioWorkletNode(c, "hp-kayit", { numberOfInputs: 1, numberOfOutputs: 1 }); c.createMediaStreamSource(akis).connect(dugum); dugum.connect(c.destination); } catch (e) { hata(e); return; }   /* çıkışa bağlanmazsa bazı telefonlarda çalışmaz; çıkışı sessizdir */
      var k = new MessageChannel(); isci.postMessage({ b: c.sampleRate, p: k.port1 }, [k.port1]); dugum.port.postMessage(k.port2, [k.port2]);
      akis.getAudioTracks()[0].onended = function () { duraklat("Mikrofon kesildi, kayıt duraklatıldı."); birak(); };
      c.onstatechange = function () { if (durum === "kay" && c === ctx && c.state !== "running") duraklat("Kayıt duraklatıldı."); };   /* telefon geldi, başka uygulama mikrofonu aldı */
      surdur();
    }).catch(function (e) { if (c === ctx) hata(e); }).then(function () { URL.revokeObjectURL(kapi); });
  }
  function surdur() {
    var c = ctx; akis.getAudioTracks()[0].enabled = true; durum = "ac";
    if (!d) d = { sn: 0, ad: "", a: 0, b: 0 }; d.bitti = d.g = 0; taban = d.sn; enV = 0; uyari = false; yerYaz();
    c.resume().then(function () { if (c !== ctx) return; durum = "kay"; ciz(); if (cub) cub.querySelector(".yz").hidden = true; if (navigator.vibrate) try { navigator.vibrate(25); } catch (e) {} }, hata);
  }
  function geldi(e) {
    var x = e.data;
    if (x.m) { ekle(x.m); yerYaz(); yaz(); }
    if (x.k && kapanan) { var f = kapanan; kapanan = null; f(); }
    if (x.t && d) {
      d.sn = taban + x.t; if (x.v > enV) enV = x.v;
      if (cub) { cub.querySelector("time").textContent = dk(d.sn); cub.style.setProperty("--v", Math.min(1, Math.sqrt(x.v) * 1.2).toFixed(2)); }
      if (!uyari && x.t > 6 && enV < .01) { uyari = true; haber("Sesiniz duyulmuyor. Mikrofonun kapalı olmadığına bakın.", 8); }
      if (d.sn >= ENCOK && durum === "kay") bitir();
    }
  }
  /* parçayı kapatır; kalan ses de yazıldıktan sonra tamamlanır */
  function parcaKapat() {
    if (!isci || durum !== "kay") return Promise.resolve();
    if (akis) akis.getAudioTracks()[0].enabled = false;
    if (ctx) ctx.suspend().catch(function () {});
    return new Promise(function (ok) { var z = setTimeout(ok, 1500); kapanan = function () { clearTimeout(z); ok(); }; isci.postMessage({ d: 1 }); });
  }
  function duraklat(t) { if (durum !== "kay") return Promise.resolve(); var p = parcaKapat(); durum = "dur"; ciz(); if (t) haber(t); return p.then(yaz); }
  function bitir() {
    var p = durum === "kay" ? parcaKapat() : Promise.resolve(); durum = ""; ciz();
    p.then(function () { birak(); if (!d) return; d.bitti = 1; yaz(); pencere(); });
  }

  /* ---------- kayıt sürerken alttaki çubuk ---------- */
  function ciz() {
    var var_ = !!durum; document.documentElement.classList.toggle("skA", var_); if (dug) dug.classList.toggle("var", !!(d && d.bitti && !d.g));
    if (!var_) { if (cub) { cub.remove(); cub = null; } return; }
    if (!cub) {
      cub = document.createElement("div"); cub.id = "sesKay"; cub.setAttribute("role", "group"); cub.setAttribute("aria-label", "Ses kaydı");
      cub.innerHTML = '<div class="yz" role="status" hidden></div><div class="sr"><i></i><time>0:00</time><span></span><button type="button" class="du"></button><button type="button" class="bi" aria-label="Kaydı bitir">' + BITIR + "<b>Bitir</b></button></div>";
      cub.querySelector(".du").onclick = function () { if (durum === "kay") duraklat(); else kaydet(); };
      cub.querySelector(".bi").onclick = function () { if (durum !== "ac") bitir(); };
      /* çubuğa dokunmak sayfayı çevirmesin */
      ["click", "touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (o) { cub.addEventListener(o, function (e) { e.stopPropagation(); }, { passive: true }); });
      document.body.appendChild(cub);
    }
    var k = durum === "kay", b = cub.querySelector(".du"); cub.className = durum;
    cub.querySelector("time").textContent = dk(d ? d.sn : 0); cub.querySelector("span").textContent = k ? "" : durum === "ac" ? "Açılıyor…" : "Duraklatıldı";
    b.innerHTML = durum === "dur" ? MIK : DUR; b.setAttribute("aria-label", durum === "dur" ? "Kayda devam et" : "Duraklat");
  }

  /* ---------- pencereler ---------- */
  function perde(ic) {
    var p = document.createElement("div"), hazir = false; p.className = "perde skP"; p.innerHTML = '<div class="kutu" role="dialog" aria-label="Ses kaydı"><button type="button" class="kp" aria-label="Kapat">' + KAPA + "</button>" + ic + "</div>";
    p.addEventListener("pointerdown", function () { hazir = true; });
    p.kapat = function () { if (p.biten) p.biten(); p.remove(); ciz(); };
    p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p && hazir || e.target.closest(".kp")) p.kapat(); });
    document.body.appendChild(p); return p;
  }
  function ilk() {
    var p = perde("<h3>Sesinizi kaydedin</h3><p>Kayıt başlayınca okumaya devam edin; sayfa çevirebilirsiniz. Bitince kaydı WhatsApp'tan gönderirsiniz.</p><p>Ses yalnız sizin telefonunuzda durur, siz göndermeden kimse dinleyemez. Telefon mikrofon izni sorarsa izin verin.</p>" +
      '<button type="button" class="an">' + MIK + "Kayda başla</button>");
    p.querySelector(".an").onclick = function () { koy("hp_ses_kayit_bil", "1"); p.kapat(); kaydet(); };
  }
  function pencere() {
    var p = perde("<h3>Ses kaydınız hazır</h3><p class='ad'><b>" + esc(baslik()) + "</b> · " + dk(d.sn) + "</p><audio controls preload='metadata'></audio>" +
      '<button type="button" class="an wa" disabled>WhatsApp ile gönder</button><p class="nt">Açılan listede WhatsApp\'a, sonra göndereceğiniz kişiye dokunun.</p>' +
      '<div class="ik"><button type="button" data-k="devam">Kayda devam et</button><button type="button" data-k="yeni">Yeni kayıt</button><button type="button" data-k="sil">Kaydı sil</button></div><a class="ir" target="_blank" rel="noopener" hidden></a>');
    var g = p.querySelector(".wa"), nt = p.querySelector(".nt"), url = "", f = null, a = p.querySelector("audio"), ir = p.querySelector(".ir"), onay = 0;
    var tel = String(window.HPMetin ? HPMetin.T("irtibat_tel") : "").replace(/\D/g, "").replace(/^0/, "90");
    if (tel.length >= 12) { ir.href = "https://wa.me/" + tel + "?text=" + encodeURIComponent("Selamün aleyküm, okuma ses kaydımı göndereceğim."); ir.textContent = "Yönetici WhatsApp listenizde yoksa önce ona buradan yazın"; ir.hidden = false; }
    p.biten = function () { a.pause(); if (url) setTimeout(function () { URL.revokeObjectURL(url); }, 60000); };
    parcalar().then(function (L) {
      if (!L.length) { nt.textContent = "Kayıtta ses bulunamadı. Yeni kayıt yapın."; a.remove(); return; }
      f = new File(L, (baslik() + " (" + new Date(d.z || Date.now()).toLocaleDateString("tr-TR") + ")").replace(/[\\/:*?"<>|]+/g, " ") + ".mp3", { type: "audio/mpeg" });
      url = URL.createObjectURL(f); a.src = url; g.disabled = false;
    });
    var indir = function () { var x = document.createElement("a"); x.href = url; x.download = f.name; x.click(); nt.textContent = "Bu telefonda doğrudan gönderilemiyor. Kayıt indirildi: WhatsApp'ta yazışmayı açıp ataş işaretinden “Belge” ya da “Ses” deyip bu dosyayı seçin."; };
    g.onclick = function () {
      a.pause(); if (!(navigator.canShare && navigator.canShare({ files: [f] }))) { indir(); return; }
      navigator.share({ files: [f] }).then(function () { if (d) { d.g = 1; yaz(); } nt.textContent = "Gönderme ekranı açıldı. Gitmediyse yeniden dokunun. Bu kayıt, yeni kayda başlayana kadar telefonunuzda durur."; }, function (e) { if (!e || e.name !== "AbortError") indir(); });
    };
    p.querySelector(".ik").onclick = function (e) {
      var b = e.target.closest("button"); if (!b) return; var k = b.dataset.k;
      if (k === "devam") { if (d.sn >= ENCOK) { nt.textContent = "Kayıt en uzun süresine ulaştı. Bunu gönderip yeni kayıt başlatın."; return; } p.kapat(); kaydet(); return; }
      if (!d.g && onay !== k) { onay = k; [].forEach.call(p.querySelectorAll(".ik button"), function (x) { x.classList.toggle("em", x === b); }); b.textContent = k === "sil" ? "Emin misiniz? Sil" : "Bu kayıt silinsin, yenisi başlasın"; return; }
      sil(); p.kapat(); if (k === "yeni") kaydet();
    };
  }

  /* mikrofon düğmesi */
  function bas() {
    if (durum) return;
    if (!destek) { ipucu("Bu tarayıcıda ses kaydedilemiyor. Uygulamayı Chrome ya da Safari ile açın."); return; }
    d = d || oku();
    if (d && d.bitti && !d.g) pencere();
    else if (d && d.g) { sil(); kaydet(); }
    else if (!al("hp_ses_kayit_bil")) ilk(); else kaydet();
  }
  function kur() {
    var st = document.createElement("style");
    st.textContent = "@media(max-width:379px){#okKon .dnB:not([hidden])~button{padding-left:6px;padding-right:6px}}@media(max-width:359px){#okKon .dnB:not([hidden])~button.skB{width:30px;min-width:30px}}#okKon button.skB{flex:none;display:grid;place-items:center;padding:0!important;width:38px;min-width:34px;position:relative}#okKon .skB svg{width:20px;height:20px}#okKon.akar button.skB,html.skA #okKon button.skB{display:none}#okKon .skB.var::after{content:'';position:absolute;right:4px;top:4px;width:9px;height:9px;border-radius:50%;background:#e2574c}" +
      "#sesKay{--z:#fbf0d6;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:19;box-sizing:border-box;width:max-content;max-width:calc(100vw - 20px);border-radius:26px;border:1.5px solid #d9ad3f;background:var(--z);color:#245e4a;box-shadow:0 4px 16px rgba(0,0,0,.28);font:700 1rem/1.3 system-ui,sans-serif;direction:ltr;transition:bottom .25s}" +
      ":root[data-theme=dark] #sesKay{--z:#36493a;color:#f3e3b5}#okKon.acik~#sesKay{bottom:calc(66px + env(safe-area-inset-bottom))}html.sesA #sesKay{bottom:calc(92px + env(safe-area-inset-bottom))}" +
      "#sesKay .sr{display:flex;align-items:center;gap:8px;padding:5px 5px 5px 16px}#sesKay i{flex:none;width:13px;height:13px;border-radius:50%;background:#9a9a8c}#sesKay.kay i{background:#d23b30;box-shadow:0 0 0 calc(var(--v,0)*7px) rgba(210,59,48,.28)}#sesKay time{font-variant-numeric:tabular-nums;min-width:2.6em}#sesKay span{font-weight:600;font-size:.88rem}#sesKay span:empty{display:none}" +
      "#sesKay button{display:flex;align-items:center;justify-content:center;gap:5px;height:44px;min-width:44px;padding:0;border:0;border-radius:22px;background:rgba(36,94,74,.13);color:inherit;font:inherit;cursor:pointer}:root[data-theme=dark] #sesKay button{background:rgba(255,255,255,.14)}#sesKay .bi{padding:0 15px 0 11px;background:#c9a24a!important;color:#1d2a24}#sesKay.ac button{opacity:.5}" +
      "#sesKay .yz{padding:9px 16px 3px;max-width:320px;font-weight:600;font-size:.88rem}" +
      "html.oto #sesKay.kay{left:auto;right:calc(10px + env(safe-area-inset-right));transform:none;opacity:.85}html.oto #sesKay.kay .bi{display:none}html.oto #sesKay.kay .sr{padding:3px 3px 3px 12px}html.oto #sesKay.kay .du{height:36px;min-width:36px}" +   /* ekran sadeleşince yalnız süre ve duraklat */
      "html.skA .ipucu{bottom:calc(128px + env(safe-area-inset-bottom))}@media print{#sesKay{display:none}}" +
      "#skIp{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(76px + env(safe-area-inset-bottom));z-index:31;box-sizing:border-box;width:max-content;max-width:calc(100vw - 32px);padding:12px 16px;border-radius:16px;background:#fbf0d6;color:#245e4a;border:1.5px solid #d9ad3f;font:600 .95rem/1.35 system-ui,sans-serif;text-align:center;box-shadow:0 4px 16px rgba(0,0,0,.28)}" +
      ".skP .kutu{position:relative;font-family:system-ui,sans-serif}.skP h3{margin:2px 44px 8px}.skP p{margin:0 4px 10px;line-height:1.45;text-align:center}.skP .kp{position:absolute;top:8px;right:8px;display:grid;place-items:center;width:44px;height:44px;padding:0;border:0;background:none;color:inherit;cursor:pointer}.skP audio{display:block;width:100%;margin:0 0 12px}" +
      ".skP .an{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;min-height:52px;margin:0 0 10px;border:2px solid #d9ad3f;border-radius:14px;background:var(--dB);color:var(--dY);font:800 1.05rem/1.2 system-ui,sans-serif;cursor:pointer}.skP .wa{background:#1f7a4d;color:#fff;border-color:#1f7a4d}.skP .an:disabled{opacity:.5}.skP .nt{font-size:.92rem}" +
      ".skP .ik{display:flex;flex-wrap:wrap;gap:8px}.skP .ik button{flex:1 1 30%;min-height:46px;padding:6px 8px;border:1.5px solid var(--line);border-radius:12px;background:var(--card);color:var(--ink);font:700 .92rem/1.25 system-ui,sans-serif;cursor:pointer}.skP .ik .em{flex-basis:100%;border-color:#c0392b;color:#c0392b}:root[data-theme=dark] .skP .ik .em{border-color:#ff9a8d;color:#ff9a8d}.skP .ir{display:block;padding:14px 4px 4px;text-align:center;color:inherit;font-size:.92rem;text-decoration:underline;text-underline-offset:3px}.skP .ir[hidden]{display:none}";
    document.head.appendChild(st);
    var kon = document.getElementById("okKon"); d = oku();
    if (d && Date.now() - (d.z || 0) > (d.g ? 1 : 30) * 864e5) sil();   /* gönderilmiş kayıt bir gün, gönderilmemişi bir ay durur */
    if (kon) { dug = document.createElement("button"); dug.type = "button"; dug.className = "skB"; dug.setAttribute("aria-label", "Sesimi kaydet"); dug.innerHTML = MIK; dug.onclick = function (e) { e.stopPropagation(); bas(); }; kon.appendChild(dug); }
    if (d && !d.bitti && destek) { if (d.sn) durum = "dur"; else sil(); }   /* yarım kalan kayıt */
    ciz(); if (durum === "dur") haber("Yarım kalan ses kaydınız duruyor. Devam edebilir ya da bitirebilirsiniz.", 7);
    if (window.HPSes && destek) HPSes.al().addEventListener("play", function () { if (durum === "kay") duraklat("Sesli okuma başladı, kaydınız duraklatıldı."); });
  }
  addEventListener("pagehide", function () { if (durum === "kay") duraklat(); });
  window.HPSesKayit = { bas: bas, acik: function () { return !!durum; } };
  if (document.getElementById("okKon")) kur(); else document.addEventListener("DOMContentLoaded", kur);
})();
