/* Hatim Panoları – hafız modu (2026-12-30, kullanıcı istedi; 31.12.2026'da bütün okuyuculara. İşaretleme yalnız yöneticide, YON, ve yetki verdiği kişide: yetkili): kişi ezberden okur, uygulama takip eder.
   Sayfanın yazısı kapanır, okudukça açılır (CSS.highlights, metne dokunulmaz). Yanlış ya da atlanan kelimede bip çalar, Husarî o kelimeyi bir öncekiyle birlikte okur, kişi oradan sürer.
   Susup kalınca sıradaki iki kelime okunur (hp_ezber_sus: saniye, 0 kapalı). Yakın sesli harf, uzatma ve tecvid farkları sonunda gösterilir; tertilde onlarda da (tek sesli) bip çalar.
   Okuyuş (31.12.2026, kullanıcı istedi): Tertil / Seri (hadr) / Tecvidsiz, okuma modları ekranında Hafız karesinin içinde seçilir (kareler); hp_ezber_usul: "t" | "s" | "m", seçilmemişse tertil. Ana ekranda Ayarlar → Hafız modu'ndan da değişir (ayarlar.js, liste orada da aynıdır). Neye bakıldığı: okuyus/ezber.js (us).
   Kayıt (31.12.2026, kullanıcı istedi): kişinin okuyuşu telefonda kaydedilir (seskayit.js: yan), bitince "Gönder" ile yöneticiye gider ya da paylaşılır; kendisi göndermedikçe telefondan çıkmaz.
   Takip: okuyus/ezber.js (arka plan. Yanlış okunan yerlerin birkaç saniyesi, sonuçta "siz böyle okudunuz" diye dinletmek için işaretler kaldırılana kadar bellekte durur: z.yan[k].ses). Bip ve hoca sesi mikrofona girip okuyuş sanılmasın diye o sırada dinleme kapanır.
   Hoca sesi, kelime aralıkları ve ayetlerin beklenen sesleri okuyus.js'ten (HPOkuyus2.ez). Husarî'nin kaydı kaynağından iner, telefonda en çok 6 gün durur, ölçümde kullanılmaz; adı ve kurum yazılır.
   Yer: açık olan sayfa (kişi sayfanın neresinden başlarsa bulunur) ya da ayete basılı tutup "Buradan ezbere oku".
   HPEzber: { basla(ayet parçası | null), sec(öbürü, eskiler, sade): mikrofona dokununca Hafız modu / Ezber modu / Kontrol modu / Sade kayıt, acik(), tur(em): Ezber modunun "Sıra sizde"si (oku/ezberle.js), aşağıda }
   Okuma bitince ve sonuç penceresi kapanınca işaretler sayfada kalır (KL, 30.12.2026, kullanıcı istedi): işarete dokununca balon açılır, yanlışı yazar ve sesle anlatır; alttaki "Hatalarım" düğmesi listeyi geri açar, ✕ işaretleri kaldırır. Sayfadan çıkınca ya da telefon sayfayı kapatınca kaybolmaz: YARIM.
   Yarım kalan okuyuş (01.01.2027, kullanıcı istedi; Ezber modu da): yanlışlar okurken telefona yazılır (hp_ezber_yarim), sayfa yeniden açılınca altta "yarım kaldı" kutusu çıkar, "Göster" işaretleri ve raporu geri getirir. Kişinin birkaç saniyelik kendi sesi (ses) saklanmaz, bütün kaydı "Önceki kayıtlar"dadır.
   Başka uygulamaya geçince duraklar, mikrofon bırakılır (mikBirak); devam edince yeniden açılır (mikAl).
   Yönetici sonuçta her kutuyu "Doğru / Yanlış" diye işaretler, kalemle not yazar (30.12.2026, kullanıcı istedi): hp_ezber_isr { "<okuyuş>|<sure:ayet/kelime>": { c: "d" | "y", n: not, m: ne çıktığı, g: gönderildi } }; "Claude'a gönder" ile IS işine gider, ses gitmez.
   Yetkili okuyucu da işaretler (31.12.2026, kullanıcı istedi; liste Kontrol moduyla ortak: okuyus.js HAK); işaretleri isimle yöneticinin Mesajlar'ına gelir, kabul ettikleri IS işine gider (yazismalar.js: isrKur).
   Sonuçta kelimeye dokununca önce kişinin kendi okuyuşu, sonra hocanınki çalınır; mikrofonla o yer yeniden okunur, doğru olup olmadığına okuyuş kontrolünün işçisi (isci.js, tek) bakar (30.12.2026, kullanıcı istedi: tekrarci). */
(function () {
  "use strict";
  if (window.HPEzber || !window.koAyet && !window.koEv) return;
  /* Hizbü'l-Kur'an, Hizbü'l-Hakaik, Tesbihat (31.12.2026, kullanıcı istedi): yerler ve kitabın adı kuran-oku'dan (koEv), sesleri okuyus.js: evYer. Duada sûre ve ayet söylenmez; sesi yoksa (hocaVar) yalnız yazısı gösterilir */
  var EV = window.koEv || null, evL = null, evN = {}, evS = 604;
  function evHaz() { var L = EV.yerler(); if (L === evL) return; evL = L; evN = {}; evS = 1; L.forEach(function (u) { evN[u.no] = 1; evS = Math.max(evS, u.p); }); }
  function yerMi(no) { if (EV) { evHaz(); return !!evN[no]; } return no % 1 === 0 && no % 1000 >= 1; }
  function yerAd(no) { return (EV || koAyet).ad(no); }
  function kaynak() { var L = EV ? EV.yerler() : [{ v: 1 }], a = L.some(function (u) { return u.v; }), n = EV && EV.ses; return a && n ? "Husarî, Nur Penceresi" : a ? "Husarî (quran.com)" : n ? "Nur Penceresi" : ""; }
  var KOK = new URL("./", document.currentScript.src).href, V = "20270103k", OV = "20270103k", kok = document.documentElement;
  var al = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, koy = function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} };
  var destek = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.AudioContext && window.AudioWorkletNode && window.Worker && window.CSS && CSS.highlights && window.Highlight);
  var simd = function () { try { return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var S = function (y, d) { return '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" ' + (d ? 'fill="currentColor"' : 'fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"') + ">" + y + "</svg>"; };
  var OKSOL = '<svg class="ok" viewBox="0 0 24 24" aria-hidden="true"><path d="M15.5 4 7.5 12l8 8"/></svg>', OKSAG = OKSOL.replace("M15.5 4 7.5 12l8 8", "M8.5 4l8 8-8 8");
  var DUR = S('<path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/>', 1), OYNAT = S('<path d="M7 4.5v15l12.5-7.5z"/>', 1), GOZ = S('<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="2.800"/>'), GOZK = S('<path d="M2.5 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12zM4 4l16 16"/>'), AMP = S('<path d="M9 17.500h6M10 21h4M12 3a6.500 6.500 0 0 0-4 11.600c.7.600 1 1.500 1 2.400h6c0-.900.300-1.800 1-2.400A6.500 6.500 0 0 0 12 3z"/>'), BITIR = S('<path d="M5 12.5l4.5 4.5L19 7.5"/>'), YENI = S('<path d="M4 12a8 8 0 1 0 2.600-5.900M4 4v4.500h4.500"/>'), MIK = S('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11.5a7 7 0 0 0 14 0M12 18.5V22"/>'), KALEM = S('<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 3L8 18.500zM14.500 6l3.500 3.500"/>'), KITAP = S('<path d="M12 6.500C10 5 7 4.500 3.500 4.500v13.500c3.500 0 6.500.500 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20"/>');
  var GON = S('<path d="M21 3 10.500 13.500M21 3l-6.500 18-4-7.500L3 9.500z"/>');
  var YON = !!al("hp_key"), IS = "cmsg_01Me72JYtKRCrR1Y2HjKrJaQDWwevsHCXHyFFUVJXTjQG4";
  function yetkili() { return YON || !!O && O.hak(); }   /* "Doğru / Yanlış" ve not yalnız bunlarda çıkar */
  var HARF = /[ء-يٱ-ۓ]/, Z = null, KL = null, O = null;   /* KL: bitmiş, işaretleri sayfada duran okuyuş · Z: süren okuyuş · O: okuyus.js'in verdikleri */

  function okuyusAl() { return motorAl().then(function () { if (!YON && window.HPSesKayit && HPSesKayit.kim) O.hakSor(HPSesKayit.sor, HPSesKayit.kim()); }); }   /* yetkinin cevabı beklenmez, okurken gelir */
  function motorAl() {
    if (window.HPOkuyus2 && HPOkuyus2.ez) { O = HPOkuyus2.ez; return Promise.resolve(); }
    return new Promise(function (ok, yok) {
      var indir = function (ek) {
        window.HPOkuyus2 = null; var x = document.createElement("script"); x.src = KOK + "okuyus.js?v=" + OV + ek; x.onerror = function () { x.remove(); yok("“Ezber dinlet” açılamadı. İnternet bağlantınızı denetleyin."); };
        x.onload = function () { if (window.HPOkuyus2 && HPOkuyus2.ez) { O = HPOkuyus2.ez; ok(); return; } x.remove(); if (ek === "&e=1") indir("&t=" + Date.now()); else yok("“Ezber dinlet” şu an yenileniyor. Beş on dakika sonra yeniden deneyin."); }; document.head.appendChild(x);
      }; indir("&e=1");
    });
  }
  function perde(ic, ad) {
    var p = document.createElement("div"), hazir = false; p.className = "perde ezP"; p.innerHTML = '<div class="kutu" role="dialog" aria-label="' + ad + '">' + ic + "</div>";
    p.addEventListener("pointerdown", function () { hazir = true; }); p.addEventListener("click", function (e) { e.stopPropagation(); if (e.target === p && hazir || e.target.closest(".kp")) p.remove(); }); document.body.appendChild(p); return p;
  }
  var TEKRAR = S('<path d="M17 2.500l3.500 3.500L17 9.500M20 6H8a4.500 4.500 0 0 0-4.500 4.500V12M7 21.500L3.500 18 7 14.500M4 18h12a4.500 4.500 0 0 0 4.500-4.500V12"/>');
  function ipucu(t) { if (window.koIpucu) koIpucu(t); }

  /* ---------- yer ---------- */
  function sayfaEl() { var L = document.querySelectorAll("#icerik > .sayfa"), o = innerHeight / 2, y = null, uz = 1e9; for (var i = 0; i < L.length; i++) { var r = L[i].getBoundingClientRect(), q = Math.max(r.top - o, o - r.bottom, 0); if (r.height && q < uz) { uz = q; y = L[i]; } } return y; }
  function anahtar(no) { return Math.floor(no / 1000) + ":" + no % 1000; }
  function noOf(v) { var x = v.split(":"); return +x[0] * 1000 + +x[1]; }
  function ayEl(v) { return document.querySelector('#icerik > .sayfa .ay[data-v="' + noOf(v) + '"]'); }

  /* ---------- başlangıç ---------- */
  var USUL = [["t", "Tertil", "Tane tane okuyuş", "Mahreç, uzatma ve tecvid hatasında da bip çalar"], ["s", "Seri (hadr)", "Ezber için hızlı okuyuş", "Hızlı okuyan için; kısa uzatma, tecvid hata sayılmaz"], ["m", "Sade okuyuş", "Tecvid bilmeyenler için", "Tecvid bilmeyen için; yalnız belirgin hatalar çıkar"]];
  /* tertilde tecvid hataları okurken bip çalmasın, bitince gösterilsin (31.12.2026, kullanıcı istedi); hp_ezber_tecvid: "son". Ayarlar → Hafız modu'nda da vardır */
  function tecSon() { return al("hp_ezber_tecvid") === "son"; }
  function usulAlt(u) { return u[0] === "t" && tecSon() ? "Tecvid hataları okuma bitince gösterilir" : u[3]; }
  function usul() { var v = al("hp_ezber_usul"); return USUL.filter(function (u) { return u[0] === v; })[0] || null; }
  /* okuma modu kareleri (mikrofon seçimi: sec; ayete basılı tutma: okumamod.js). Okuyuş karenin içinde, başlamadan seçilir ve hatırlanır (01.01.2027, kullanıcı istedi; önceden Hafız ayrı pencerede soruyor, Kontrol kayıt başlayınca seçtiriyordu).
     L: [{ i: ad, s: simge, ad, il: ilimdeki adı, alt, k: "h" hafız | "k" kontrol okuyuşu, kc: 1 kare değil alttaki küçük düğme, tn: sesli tanıtımının adı (modtanit.js), f: başlat }]
     İsimler (01.01.2027, kullanıcı seçti): Kontrol modu "Okuyuşu düzelt", Hafız modu "Ezber dinlet", Ezber modu "Ezber yap", Sade kayıt "Ses kaydet", Tecvidsiz "Sade okuyuş". Kodda ve telefondaki kayıtlarda eski adlar durur. */
  var KUS = [["t", "Tertil", "Harf, hareke, uzatma ve tecvid, hepsine bakılır."], ["s", "Seri (hadr)", "Hızlı okuyan için; tecvide bakılır, kısa tutulan uzatma ve gunne yanlış sayılmaz."], ["m", "Sade okuyuş", "Tecvid bilmeyen için; yalnız belirgin yanlışlar çıkar."]];
  function kusul() { var u = al("hp_okuyus_usul"); return KUS.filter(function (x) { return x[0] === u; })[0] || KUS[al("hp_okuyus_tecvid") === "1" ? 0 : 2]; }   /* okuyus.js: usul ile aynı */
  function susYazi() { return sure() ? "Durunca hatırlat: " + sure() + " sn" : "Durunca hatırlatma kapalı"; }
  function kareler(L) {
    return L.map(function (m) {
      var tn = m.tn && window.HPModTanit ? HPModTanit.dugme(m.tn, m.ad) : "";   /* köşedeki "i": sesli tanıtım (modtanit.js) */
      if (m.kc) { var kc = '<button type="button" class="an kc" data-i="' + m.i + '">' + m.s + m.ad + "</button>"; return tn ? '<div class="tnK">' + kc + tn + "</div>" : kc; }
      var b = '<button type="button" class="an ok kt" data-i="' + m.i + '">' + m.s + "<span>" + m.ad + (m.il ? "<i>" + m.il + "</i>" : "") + "<small>" + m.alt + '</small></span><em class="bsl">Başla ›</em></button>'; if (tn) b = '<div class="tnB">' + b + tn + "</div>"; if (!m.k) return tn ? '<div class="md kt">' + b + "</div>" : b;
      return '<div class="md kt" data-k="' + m.k + '">' + b + '<div class="ok3" role="group" aria-label="' + m.ad + ': okuyuş">' + (m.k === "h" ? USUL : KUS).map(function (u) { return '<button type="button" data-u="' + u[0] + '">' + u[1].replace(/ (\(.*)/, " <i>$1</i>") + "</button>"; }).join("") + '</div><p class="ua" aria-live="polite"></p>' +
        (m.k === "h" ? '<button type="button" class="hy" aria-expanded="false"><span></span><u>Değiştir</u></button><div class="hd" hidden>' + sureler() + '<label class="ts"><input type="checkbox"' + (tecSon() ? " checked" : "") + "><span>Tertil’de tecvid hatalarını sonra göster</span></label></div>" : "") + "</div>";
    }).join("");
  }
  function kareBagla(p, L) {
    var h = p.querySelector('.md[data-k="h"]'), yaz = function () {
      [].forEach.call(p.querySelectorAll(".md[data-k]"), function (d) { var hf = d.dataset.k === "h", u = (hf ? usul() || USUL[0] : kusul())[0]; [].forEach.call(d.querySelectorAll("[data-u]"), function (b) { b.setAttribute("aria-pressed", b.dataset.u === u); }); d.querySelector(".ua").textContent = hf ? usulAlt(USUL.filter(function (x) { return x[0] === u; })[0]) + "." : kusul()[2]; });
      if (h) h.querySelector(".hy span").textContent = susYazi(); };
    if (h) { sureBagla(h); h.querySelector(".ts input").onchange = function () { if (this.checked) koy("hp_ezber_tecvid", "son"); else try { localStorage.removeItem("hp_ezber_tecvid"); } catch (x) {} yaz(); }; }
    p.addEventListener("click", function (e) {
      var b = e.target.closest("button"), d = b && b.closest(".md"); if (!b) return;
      if (b.dataset.u) koy(d.dataset.k === "h" ? "hp_ezber_usul" : "hp_okuyus_usul", b.dataset.u);
      else if (b.classList.contains("hy")) { var k = h.querySelector(".hd"); k.hidden = !k.hidden; b.setAttribute("aria-expanded", !k.hidden); b.querySelector("u").textContent = k.hidden ? "Değiştir" : "Tamam"; }
      else if (b.dataset.i) { var m = L.filter(function (x) { return String(x.i) === b.dataset.i; })[0]; if (m) { p.remove(); m.f(); } return; }
      yaz();
    });
    yaz(); if (window.HPModTanit) HPModTanit.bagla(p);
  }
  function basla(e, us, em) {   /* us: seçilmiş okuyuş · em: Ezber modu (tur) */
    if (Z) return; if (!em && window.koEzberle) koEzberle.kapat(); if (!destek || !simd()) { ipucu("Bu tarayıcıda “Ezber dinlet” çalışmıyor"); return; }
    if (!al("hp_ezber_bil")) return ilk(e); us = us || (usul() || USUL[0])[0];
    var sf = em ? { dataset: { p: em.P[em.L[0]] } } : e ? e.closest(".sayfa") : sayfaEl(); if (!sf) { ipucu("Önce okuyacağınız sayfayı açın"); return; }
    var L = em ? em.L : [].map.call(sf.querySelectorAll(".ay[data-v]"), function (x) { return +x.dataset.v; }).filter(yerMi); if (!L.length || e && !yerMi(+e.dataset.v)) { ipucu("Bu sayfada ezbere okunacak yer yok"); return; }
    yarimKapat(); if (KL) temizle(KL); if (window.koDinle) koDinle.kapat(); if (window.HPSes && HPSes.durum()) HPSes.bitir();
    var z = Z = { us: us, em: em, ts: us === "t" && tecSon(), TV: {}, KS: {}, KU: {}, ksn: 0, bas: e ? anahtar(+e.dataset.v) : em ? anahtar(L[0]) : "", ek: [anahtar(L[0]), anahtar(L[L.length - 1])], n0: e ? +e.dataset.v : L[0], p: +sf.dataset.p, AY: [], SY: {}, SF: {}, oku: {}, son: {}, pos: "", yan: {}, TS: {}, sira: [], B: {}, H: {}, U: [], T: {}, acik: false, dur: false, is: false, no: 0, kelime: 0, kim: Date.now().toString(36) };
    if (em) z.c = em.c; else cubuk(); kok.classList.add("ezA", "skA"); if (kok.classList.contains("tamS") && window.koTamCevir) { z.tam = true; koTamCevir(); }
    if (!em) yaz("Hazırlanıyor…"); sesler(z);
    try { z.ctx = new AudioContext({ sampleRate: 48000 }); } catch (x) { z.ctx = new AudioContext(); } var c = z.ctx; c.resume().catch(function () {});
    var kapi = URL.createObjectURL(new Blob(["registerProcessor('hp-ezber',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.port.onmessage=e=>{this.p=e.data}}process(g){const x=g[0][0];if(x&&this.p){this.b.set(x,this.n);this.n+=x.length;if(this.n>=2048){this.p.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(2048);this.n=0}}return true}})"], { type: "text/javascript" }));
    Promise.all([navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), c.audioWorklet.addModule(kapi), okuyusAl()]).then(function (x) {
      if (Z !== z) { x[0].getTracks().forEach(function (t) { t.stop(); }); return; } z.akis = x[0];
      z.isci = new Worker(KOK + "okuyus/ezber.js?v=" + V); z.isci.onmessage = function (e) { if (Z === z) geldi(z, e.data); }; z.isci.onerror = function () { if (Z === z) olmadi("“Ezber dinlet” başlatılamadı. İnternet bağlantınızı denetleyip yeniden deneyin."); };
      z.isci.postMessage({ kur: { ev: EV ? 1 : 0, us: z.us, ts: z.ts ? 1 : 0, sus: sure(), bas: z.bas, ek: z.ek } });
      var d = new AudioWorkletNode(c, "hp-ezber", { numberOfInputs: 1, numberOfOutputs: 1 }), k = new MessageChannel(); z.dg = d; z.kay = c.createMediaStreamSource(z.akis); z.kay.connect(d); d.connect(c.destination); d.port.postMessage(k.port1, [k.port1]); z.isci.postMessage({ kapi: k.port2, hz: c.sampleRate }, [k.port2]);
      if (window.HPSesKayit && HPSesKayit.yan) z.ky = HPSesKayit.yan({ ctx: c, akis: z.akis, mod: em ? "Ezber modu" : "Hafız modu" });
      kesilince(z); if (document.hidden) mikBirak(z);
      c.onstatechange = function () { if (Z !== z || c.state === "running") return; if (em) em.durdu(); else if (!z.dur) duraklat(true); };
      try { navigator.wakeLock.request("screen").then(function (w) { if (Z === z) z.kilit = w; else w.release(); }, function () {}); } catch (h) {}
      var tik = function () { if (!z.dur && !document.hidden) z.gs = (z.gs || 0) + 1.5; ort(); sakla(z); }; if (em) { z.zm = setInterval(tik, 1500); eskiSil(); ort(); return em.basladi(); }
      return sayfalar(z).then(function () { if (Z !== z) return; ort(); z.zm = setInterval(tik, 1500); eskiSil(); onden(z, z.bas || z.ek[0]); });
    }).catch(function (h) {
      if (Z !== z) return; var a = h && h.name;
      olmadi(typeof h === "string" ? h : a === "NotAllowedError" || a === "SecurityError" ? "Mikrofon izni verilmedi. Telefonun ayarlarından bu uygulamaya mikrofon izni verin." : a === "NotFoundError" ? "Bu cihazda mikrofon bulunamadı." : a === "NotReadableError" ? "Mikrofonu başka bir uygulama kullanıyor." : "“Ezber dinlet” açılamadı. İnternet bağlantınızı denetleyip yeniden deneyin.");
    }).then(function () { URL.revokeObjectURL(kapi); });
  }
  function sesler(z) { z.hs = [new Audio(), new Audio()]; z.se = new Audio(); z.hs.concat(z.se).forEach(function (a) { a.preload = "auto"; a.muted = true; var p = a.play(); if (p) p.catch(function () {}); a.muted = false; }); }   /* sonra dokunmadan çalabilsin */
  function kesilince(z) { z.akis.getAudioTracks()[0].onended = function () { if (Z === z) olmadi("Mikrofon kesildi."); }; }
  /* arkada mikrofon açık kalmaz; devam edince yeniden açılır */
  function mikBirak(z) { if (!z.akis || !z.dg) return; z.akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); try { z.kay.disconnect(); } catch (e) {} z.akis = null; z.mk = 1; }
  function mikAl(z) {
    if (!z.mk) return Promise.resolve(); if (document.hidden) { z.mkI = 1; return Promise.resolve(); } z.mk = z.mkI = 0;
    return navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: false, noiseSuppression: false, autoGainControl: false } }).then(function (a) {
      if (Z !== z || z.bit || !z.isci) { a.getTracks().forEach(function (t) { t.stop(); }); return; } z.akis = a; z.kay = z.ctx.createMediaStreamSource(a); z.kay.connect(z.dg); if (z.ky) z.ky.mik(a); kesilince(z); if (document.hidden) mikBirak(z);
    }, function () { if (Z === z) olmadi("Mikrofon yeniden açılamadı."); });
  }
  function sayfalar(z) {   /* bulunulan sayfa ve sonrakiler */
    var a = z.p, b = z.p + 3; if (EV) evHaz(); b = Math.min(evS, b); while (a <= b && z.SF[a]) a++; if (a > b || z.iste) return Promise.resolve(); z.iste = true;
    return O.ayetler(a, b).then(function (L) {
      z.iste = false; if (Z !== z) return; for (var i = a; i <= b; i++) z.SF[i] = 1; L.forEach(function (x) { if (!z.SY[x.v]) { z.SY[x.v] = x; x.W = x.y.split(" ").filter(function (w) { return HARF.test(w); }); z.AY.push(x); } });
      z.AY.sort(function (x, y) { return noOf(x.v) - noOf(y.v); }); var ek = null; if (EV && !z.evB) {   /* sayfadaki ilk ve son okunan yer: başlıklar ("Sûre-i …") sayılmaz */
        var A = z.AY.filter(function (x) { return x.p === z.p; }), q = z.bas && z.AY.filter(function (x) { return x.no >= noOf(z.bas); })[0]; if (!A.length || z.bas && !q) throw "Bu sayfada ezbere okunacak yer yok."; z.evB = 1; if (q) z.bas = q.v; ek = z.ek = [A[0].v, A[A.length - 1].v]; }
      z.isci.postMessage({ ek: ek, bas: ek && z.bas, ayc: z.AY.map(function (x) { return { v: x.v, k: x.k, d: x.d || O.durakli(x.y, x.k), dua: x.dua, z: x.z, bs: EV ? /:1$/.test(x.ay || "") && x.no > 1000 : 0 }; }) });
    }, function (h) { z.iste = false; throw h; });
  }
  function sure() { var n = al("hp_ezber_sus"); return n === null ? 5 : +n || 0; }

  /* ---------- takipten gelen ---------- */
  function geldi(z, d) {
    if (d.cins != null && d.k) return cinsGeldi(z, d);
    if (z.em) { if (d.in != null) return z.em.iner(d.in); if (d.hazir) { z.hz = true; return z.em.hazir(); } if (!z.tur && !d.sessiz && !d.hata && !d.sz) return; }
    if (d.sz) return kelSes(z, d.sz);
    if (d.in != null && !z.hz) yaz("Dinleyici bir kereliğine iniyor: %" + Math.floor(d.in * 100));
    if (d.hazir) { z.hz = true; if (!z.dur) dinle(z, true); yaz(usAd(z) + " okuyuş. " + (z.bas ? "Okumaya başlayın, dinliyorum" : "Bu sayfadan ezbere okuyun, dinliyorum")); }
    if (d.hata) { if (d.hata === "yuk") olmadi("Dinleyici açılamadı. İnternet bağlantınızı denetleyip yeniden deneyin."); else { try { console.warn("ezber: " + d.hata); } catch (e) {} } }
    if (d.yok) yaz("Okuduğunuz yeri bu sayfada bulamadım. Bir ayetin başından okuyun");
    if (d.goster || d.ok && d.ok.length) gizle(z, d);
    if (d.goster) { d.goster.forEach(function (k) { var x = k.split("/"); z.son[x[0]] = Math.max(z.son[x[0]] === undefined ? -1 : z.son[x[0]], +x[1]); }); yaz("Dinliyorum"); ort(); }
    if (d.sessiz) Object.keys(d.sessiz).forEach(function (k) { z.T[k] = d.sessiz[k]; if (d.ses && d.ses[k]) z.TS[k] = sesUrl(z, d.ses[k]); });
    if (d.tecvid) Object.keys(d.tecvid).forEach(function (k) { if (!z.TV[k]) z.TV[k] = { H: d.tecvid[k], ses: d.ses && d.ses[k] }; });
    if (d.bitti && z.bk) return bitir();
    if (d.ok) { d.ok.forEach(function (k) { var ya = z.yan[k]; if (ya && !(d.yanlis && d.yanlis.k === k)) ya.dz = 1; if (!z.oku[k]) { z.oku[k] = 1; z.kelime++; var x = k.split("/"); z.son[x[0]] = Math.max(z.son[x[0]] === undefined ? -1 : z.son[x[0]], +x[1]); } }); if (d.ok.length) yaz("Dinliyorum"); yer(z, d.pos); }
    if (d.gec) { var g = d.gec.split("/"); z.son[g[0]] = Math.max(z.son[g[0]] === undefined ? -1 : z.son[g[0]], +g[1]); yaz("Bu kelimeyi geçiyorum, devam edin"); yer(z, d.pos); }
    if (d.yanlis) { if (z.bk) ekle(z, d.yanlis.k, d.yanlis.tur, d.yanlis); else yanlis(z, d.yanlis); }
    if (z.em && (d.ok && !d.pos || d.gec && !d.pos)) { var no = z.no; setTimeout(function () { if (Z === z && z.tur && no === z.no) z.em.bitti(!z.tur.say); }, 250); }   /* turun bütün kelimeleri okundu */
    if (d.hatirlat && !z.bk) { ekle(z, d.hatirlat.k, "hatir"); hatirlat(z, d.hatirlat.k, d.hatirlat.n); }
  }
  /* kişinin okuduğu kelimeler, işaretler kaldırılana kadar bellekte (en çok son 12 dakika): yanlışı olmayana dokununca çalınır */
  function kelSes(z, T) { Object.keys(T).forEach(function (k) { if (z.KS[k]) { z.ksn -= z.KS[k].length; delete z.KS[k]; } if (z.KU[k]) delete z.KU[k]; z.KS[k] = T[k]; z.ksn += T[k].length; }); if (z.ksn > 11520000) Object.keys(z.KS).some(function (k) { z.ksn -= z.KS[k].length; delete z.KS[k]; return z.ksn <= 11520000; }); }
  function titret(ms) { if (navigator.vibrate && al("titresim") !== "0") try { navigator.vibrate(ms); } catch (e) {} }
  function yer(z, pos) {
    z.pos = pos || ""; if (pos) { var v = pos.split("/")[0], x = z.SY[v]; if (x && x.p !== z.p) { z.p = x.p; sayfalar(z).catch(function () {}); } onden(z, v); } ort(); kaydir(z);
  }
  /* aynı kelimede ilk yanlış esastır: yazısı da sesi de onunki olsun, birbirini tutsun */
  function ekle(z, k, tur, d) { if (z.tur) { z.tur.yan[k] = 1; z.tur.say++; } var y = z.yan[k]; if (!y) { y = z.yan[k] = { k: k, n: 0 }; z.sira.push(y); } if (tur !== "hatir") y.dz = 0; if (tur !== "hatir" || !y.tur || y.tur === "hatir") y.n++; if (!y.tur || y.tur === "hatir" && tur !== "hatir") { y.tur = tur; y.n = 1; if (d) { y.h = d.h; y.H = d.H || (d.h ? [d.h] : null); y.son = d.son; y.ses = d.ses && d.ses.length ? sesUrl(z, d.ses) : ""; y.cins = d.cins || ""; y.kac = d.kac || 0; y.yer = d.yer || ""; } } if (d) y.bek = d.bek; }
  /* yanlışın cinsi (02.01.2027, kullanıcı istedi: tek kelime yanlışı ile başka yere geçiş ayrı söylensin). cins: "" yanlış kelime · "kelime" kac kelime atlandı · "son" ayetin sonu · "ayet" kac ayet · "gecis" başka yere geçildi, yer: kesin biliniyorsa ayeti. Takip geçişi bir an sonra da bildirebilir (bek) */
  function neAd(y) {
    if (y.cins === "gecis") return "Başka yere geçtiniz"; if (y.tur !== "atla" && !y.cins) return "Yanlış kelime"; var n = y.kac > 1 ? y.kac + " " : "";
    return y.cins === "ayet" ? n ? n + (EV ? "satır" : "ayet") + " atlandı" : (EV ? "Satır" : "Ayet") + " atlandı" : y.cins === "son" ? (EV ? "Satırın" : "Ayetin") + " sonu atlandı" : n ? n + "kelime atlandı" : "Kelime atlandı";
  }
  function gecAd(y) { return y.cins === "gecis" && y.yer ? "Geçtiğiniz yer: " + yerAd(noOf(y.yer)) : ""; }
  function konSoz(y) { if (!kon) return; kon.e.children[1].textContent = neAd(y); var g = gecAd(y); if (g) { var s = document.createElement("small"); s.textContent = g.replace("Geçtiğiniz yer: ", ""); kon.e.children[1].appendChild(s); } kon.e.children[1].style.visibility = ""; konYer(); }
  function cinsGeldi(z, d) {
    var y = z.yan[d.k]; if (!y || !y.bek) return; y.bek = 0; var o = { tur: "yanlis", cins: d.cins, kac: d.kac || 0, yer: d.yer || "" }; if (d.cins && (!y.cins || y.cins === "gecis" && !y.yer) && y.tur !== "harf") { y.cins = o.cins; y.kac = o.kac; y.yer = o.yer; } if (kon && kon.k === d.k && !kon.ok && !kon.hat) konSoz(o); if (d.cins && z.pos === d.k) yaz(neAd(o) + (sesli(z.SY[d.k.split("/")[0]]) ? ", dinleyin" : ""), "kotu");
  }
  function sesUrl(z, S) {
    var b = new DataView(new ArrayBuffer(44)), y = function (i, t) { for (var j = 0; j < 4; j++) b.setUint8(i + j, t.charCodeAt(j)); }, n = S.length * 2; y(0, "RIFF"); b.setUint32(4, 36 + n, true); y(8, "WAVE"); y(12, "fmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true); b.setUint32(24, 16000, true); b.setUint32(28, 32000, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); y(36, "data"); b.setUint32(40, n, true);
    var u = URL.createObjectURL(new Blob([b, S], { type: "audio/wav" })); z.U.push(u); return u;
  }
  function usAd(z) { return USUL.filter(function (u) { return u[0] === z.us; })[0][1]; }
  /* tertilde çalan bip: ne yapılacağı tek sözle */
  var TEC = { kisa: "Burası uzatılır", med: "Burası daha çok uzatılır", uzun: "Burası uzatılmaz", sedde: "Burası şeddelidir", "sedde+": "Burada şedde yoktur", gunne: "Burada ses genizden tutulur", ihfa: "Nun burada gizlenir", iklab: "Nun burada mim olur", izhar: "Nun burada açık okunur", idgam: "Burada nun sonraki harfe katılır", kalkale: "Burada kalkale yapılır", harf: "Harfin çıkış yerine dikkat" };
  function tecvidMi(y) { return y.tur === "harf" && !!y.h && y.h.sv > 1; }
  function turAd(y) { return tecvidMi(y) ? y.h.sv === 2 ? "Mahreç ve şedde" : y.h.sv === 3 ? "Uzatma" : "Tecvid" : y.tur === "atla" || y.tur === "yanlis" ? neAd(y) + (gecAd(y) ? ". " + gecAd(y) : "") : TUR[y.tur]; }
  function sesli(a) { return !a || !EV || O.hocaVar(a); }
  function yanlis(z, y) {
    var no = ++z.no, x = y.k.split("/"), i = +x[1], v = x[0], a = z.SY[v]; z.is = true; ekle(z, y.k, y.tur, y); z.pos = y.k; bip(z, tecvidMi(y)); titret(60);
    z.son[v] = Math.max(z.son[v] === undefined ? -1 : z.son[v], i); var son = a ? sonu(a, i, y.H) : i; if (a) goster(z, v, i ? onceki(a, i) : i, son, i, y.H, y); else ort(); yaz(y.tur !== "harf" && !y.bek ? neAd(y) + (sesli(a) ? ", dinleyin" : "") : tecvidMi(y) && TEC[y.h.tur] ? TEC[y.h.tur] + (sesli(a) ? ", dinleyin" : "") : sesli(a) ? "Doğrusunu dinleyin" : "Doğrusu yazılı", "kotu");
    bekle(420).then(function () { return no === z.no && Z === z ? hocaCal(z, v, a && i ? onceki(a, i) : i, son, no) : false; }).then(function (c) { surdur(z, no, c); });
  }
  /* okunan sözler yazıyla da: kelimenin hemen üstündeki kutuda büyük, sayfadaki yerinde açık ve renkli (30.12.2026, kullanıcı istedi; 01.01.2027'de Kontrol modundaki gibi kelimenin üstüne alındı). Kelime ekranda değilse alttaki kutuda. Kişi okumaya devam edince kalkar */
  function goster(z, v, i, j, vur, H, y) {
    var a = z.SY[v], e = z.c.querySelector(".kl"); if (!a) return; konKapat(); e.hidden = true; var ustte = function () { return konAc(z, a, vur == null ? i : vur, j, y); }, alta = function () { e.innerHTML = a.W.slice(i, j + 1).map(function (w, n) { return i + n === vur ? O.harfU(w, a.k[vur], H) : esc(w); }).join(" "); e.hidden = false; };
    z.son[v] = Math.max(z.son[v] === undefined ? -1 : z.son[v], j); z.vur = { v: v, i: i, j: j }; ort(); kaydir(z); if (!ustte()) alta();
  }
  /* ---------- kelimenin üstündeki küçük kutu (görünüşü okuyus.js: #kmKon): kelime, yanlış harfi renkli, altında tek kısa söz. y: yanlış; yoksa hatırlatma ---------- */
  var kon = null;
  function konKapat() { if (!kon) return; clearTimeout(kon.z); kon.e.remove(); kon = null; }
  function konAc(z, a, i, j, y) {
    var k = a.v + "/" + i, r = ayEl(a.v), h = y && y.tur === "harf" ? y.h || y.H && y.H[0] : null, e, L = []; r = r && aralik(r)[i]; if (!r || !O.kutuYer || !r.getBoundingClientRect().height) return false; O.bicim();
    for (var n = i; n <= j; n++) if (L.length < 4) L.push(O.harfHtmlU(a.W[n], a.k[n], n === i && h ? [h] : [], function () { return 1; })); var html = L.join(" ") + (j - i > 3 ? " …" : ""); if (!h) html = '<i class="rk r' + (y ? 1 : 3) + '">' + html + "</i>";
    e = document.createElement("div"); e.id = "kmKon"; e.className = "okyP" + (y ? "" : " hat") + (h && /^hareke/.test(h.tur) && !h.sonra ? " hrk" : ""); e.setAttribute("role", "status"); e.innerHTML = '<b lang="ar"></b><p></p><i></i>'; e.firstChild.innerHTML = html;
    e.children[1].textContent = h ? O.kisaSoz(h, e.firstChild.querySelector(".rk")) : "Hatırlatma";
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { e.addEventListener(t, function (o) { o.stopPropagation(); }, { passive: true }); }); e.addEventListener("click", function (o) { o.stopPropagation(); konKapat(); });
    document.body.appendChild(e); var f = parseFloat(getComputedStyle(r.startContainer.parentNode).fontSize) * 1.45, b = e.firstChild, en = document.documentElement.clientWidth - 44; b.style.fontSize = f + "px"; if (b.scrollWidth > en) b.style.fontSize = f * en / b.scrollWidth + "px"; if (h) O.ayir(e);
    kon = { k: k, e: e, hat: !y }; if (y && !h) { konSoz(y); if (y.bek) { e.children[1].style.visibility = "hidden"; var ko = kon; setTimeout(function () { if (kon === ko) e.children[1].style.visibility = ""; }, 1600); } } konYer(); return true;   /* cinsi daha belli değilse söz boş durur, değişip durmaz */
  }
  function konYer() {
    if (!kon) return; var x = kon.k.split("/"), r = ayEl(x[0]); r = r && aralik(r)[+x[1]]; O.kutuYer(kon, r && r.getBoundingClientRect(), window.koUst ? koUst() : 60);   /* okuyus.js: hep kelimenin üstünde */
  }
  function konDogru() { kon.ok = 1; kon.e.className = "okyP ok"; kon.e.children[1].textContent = "✓ Doğru"; [].forEach.call(kon.e.querySelectorAll(".rk"), function (r) { r.className = ""; }); clearTimeout(kon.z); kon.z = setTimeout(konKapat, 1500); konYer(); }
  addEventListener("scroll", function () { if (kon) requestAnimationFrame(konYer); }, { passive: true }); addEventListener("resize", konYer);
  /* d: takipten gelen; yanlış kelime yeniden ve doğru okunduysa kutuda kısaca "✓ Doğru" yazar */
  function gizle(z, d) {
    if (d && kon && !kon.hat) { if (kon.ok) return; if (d.ok && d.ok.indexOf(kon.k) >= 0) { konDogru(); z.vur = null; return ort(); } if (d.goster && d.goster.indexOf(kon.k) >= 0) return; }
    konKapat(); if (!z.vur) return; z.vur = null; z.c.querySelector(".kl").hidden = true; ort(); }
  /* hocanın okuyacağı son kelime: kaide sonraki kelimeyle arasındaysa (ihfa, idgam) o da okunur, yoksa duyulmaz */
  function sonu(a, i, H) { if (i && !(H || []).some(function (h) { return h.bag === 1; })) return i; var j = i + 1; while (j < a.k.length - 1 && !a.k[j]) j++; return Math.min(j, a.k.length - 1); }
  function onceki(a, i) { do i--; while (i > 0 && !a.k[i]); return i; }
  /* iki kelime; "min", "fî" gibi kısa kelime varsa bir fazla; aynı yerde yine durursa dört (30.12.2026, kullanıcı sordu: 2 mi 3 mü). Ayetin sonunu geçmez */
  function hatirlat(z, k, kez) {
    var no = ++z.no, x = k.split("/"), a = z.SY[x[0]], i = +x[1], j = i; z.is = true; if (!a) return surdur(z, no, false); 
    var kisa = function (n) { return a.k[n].replace(/[^ء-ي]/g, "").replace(/(.)\1+/g, "$1").length < 3; }, ad = kez > 1 ? 4 : 2, n, m = 1, ek = 0; for (n = i + 1; n < a.k.length && m < ad + ek; n++) if (a.k[n]) { m++; j = n; if (m === ad && !ek && ad === 2 && (kisa(i) || kisa(n))) ek = 1; }
    goster(z, x[0], i, j); yaz("Hatırlatıyorum"); hocaCal(z, x[0], i, j, no).then(function (c) { if (!c && no === z.no) { z.son[x[0]] = Math.max(z.son[x[0]] === undefined ? -1 : z.son[x[0]], j); ort(); } surdur(z, no, c); });
  }
  function surdur(z, no, c) { if (Z !== z || no !== z.no) return; bekle(350).then(function () { if (Z !== z || no !== z.no) return; z.is = false; if (z.dur) return; dinle(z, true); yaz(c || c === null ? "Buradan devam edin" : navigator.onLine === false ? "İnternet yok, hocanın sesi inmedi. Kelimeyi sayfada gösterdim" : "Hocanın sesi inmedi, kelimeyi sayfada gösterdim"); }); }
  function dinle(z, a) { if (z.isci) z.isci.postMessage({ dinle: a ? 1 : 0 }); if (z.ky) z.ky.ac(!!a); }
  function bekle(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function bip(z, tek) {   /* tek: tecvid, mahreç; tek sesli */
    try { var c = z.ctx, t = c.currentTime + .01; (tek ? [0] : [0, .13]).forEach(function (g, i) { var o = c.createOscillator(), k = c.createGain(); o.frequency.value = i ? 620 : 820; k.gain.setValueAtTime(0, t + g); k.gain.linearRampToValueAtTime(.35, t + g + .012); k.gain.setValueAtTime(.35, t + g + .085); k.gain.linearRampToValueAtTime(0, t + g + .115); o.connect(k); k.connect(c.destination); o.start(t + g); o.stop(t + g + .13); }); } catch (e) {}
  }
  /* ---------- hocanın sesi: okuma başlarken sayfanın bütün ayetleri, sonra sıradakiler önceden iner; internet kesilse de hatırlatma sesli kalsın (30.12.2026, kullanıcı bildirdi).
     İnen ses telefonda en çok 6 gün durur, sonra silinir: Quran Foundation'ın şartı geçici saklamayı bir haftayla sınırlıyor ---------- */
  var HD = "hp-hoca", HGUN = 6 * 864e5, HA = new URL("hoca-ses/", KOK).href;
  function depo() { return window.caches ? caches.open(HD).catch(function () { return null; }) : Promise.resolve(null); }
  function eskiSil() { depo().then(function (c) { return c && c.keys().then(function (L) { return Promise.all(L.map(function (q) { return c.match(q).then(function (y) { if (!y || Date.now() - y.headers.get("x-hp-t") > HGUN) return c.delete(q); }); })); }); }).catch(function () {}); }
  function indir(z, a) {   /* → { h: kelime zamanları, url: telefondaki ses } */
    if (z.B[a.v]) return z.B[a.v]; var k = HA + (a.of ? a.of.a.v + "-" + a.of.n : a.ay || a.v).replace(":", "-");
    var is = z.B[a.v] = depo().then(function (c) {
      return (c ? c.match(k) : Promise.resolve()).then(function (y) { if (y && Date.now() - y.headers.get("x-hp-t") < HGUN) { var S = JSON.parse(y.headers.get("x-hp-s")); return y.blob().then(function (b) { return { h: { S: S }, b: b }; }); }
        return O.hoca(a).then(function (h) { return fetch(h.url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { if (c) c.put(k, new Response(b, { headers: { "content-type": "audio/mpeg", "x-hp-t": String(Date.now()), "x-hp-s": JSON.stringify(h.S) } })).catch(function () {}); return { h: h, b: b }; }); });
      });
    }).then(function (x) { if (Z !== z && KL !== z) throw 0; x.url = URL.createObjectURL(x.b); x.b = null; z.U.push(x.url); z.H[a.v] = x; return x; });
    is.catch(function () { if (z.B[a.v] === is) delete z.B[a.v]; }); return is;
  }
  function onden(z, v) {
    z.onv = v; if (z.ind) return; var i = z.AY.findIndex(function (x) { return x.v === v; }); if (i < 0) return;
    var p = z.AY[i].p, a = z.AY.filter(function (x, j) { return j >= i && (!x.dua || x.of) && (x.p === p || j < i + 5) && !z.H[x.v] && !((z.B[x.v + "!"] || 0) > 4); })[0]; if (!a) return;   /* önce okunan yer, sonra sayfanın sonuna kadar */
    z.ind = true; indir(z, a).then(function () { z.ind = false; if (Z === z && !z.bit) onden(z, z.onv); }, function () { if (Z !== z) return; if (navigator.onLine !== false) z.B[a.v + "!"] = (z.B[a.v + "!"] || 0) + 1; setTimeout(function () { z.ind = false; if (Z === z && !z.bit) onden(z, z.onv); }, 4000); });   /* internet gelince sürer */
  }
  function sesEl(z, a) {
    var tak = function (url, h) { var e = z.hs.filter(function (x) { return (h.akis || x._v === a.v) && x._u === url; })[0]; if (!e) { e = z.hs.filter(function (x) { return x.paused; })[0] || z.hs[0]; e._v = a.v; e._u = url; e.src = url; e.load(); } return { e: e, h: h }; };
    var x = z.H[a.v]; if (x) return Promise.resolve(tak(x.url, x.h));
    if (z.B[a.v]) return Promise.race([z.B[a.v].then(function (x) { return tak(x.url, x.h); }), O.hoca(a).then(function (h) { return tak(h.url, h); })]);   /* daha inmedi: beklemeden kaynağından */
    return O.hoca(a).then(function (h) { return tak(h.url, h); });
  }
  function hocaCal(z, v, i, j, no) {
    var a = z.SY[v]; if (!a) return Promise.resolve(false); if (!sesli(a)) return bekle(1400).then(function () { return null; }); var sira = function (i) { return a.k.slice(0, i).filter(Boolean).length; };
    var is = sesEl(z, a).then(function (s) {
      var b = s.h.S[sira(i)], c = s.h.S[sira(j)]; if (!b || !c) { b = c = s.h.S[sira(j)]; } if (!b) return false;
      return new Promise(function (ok) {
        var e = s.e, bit = false, t0 = Date.now(), son = c[1] / 1000 + .06, bitir = function (t) { if (bit) return; bit = true; clearInterval(iv); e.pause(); ok(t); };
        var cal = function () { if (bit) return; e.currentTime = Math.max(0, b[0] / 1000 - .05); e.play().catch(function () { bitir(false); }); };
        e.onerror = function () { e._v = e._u = ""; bitir(false); }; if (e.error) return bitir(false); if (e.readyState >= 1) cal(); else e.onloadedmetadata = function () { e.onloadedmetadata = null; cal(); };
        var iv = setInterval(function () { if (no !== z.no || Z && Z !== z) return bitir(false); if (e.ended || !e.paused && e.currentTime >= son) bitir(true); else if (Date.now() - t0 > (son - b[0] / 1000) * 1000 + 6000) bitir(false); }, 20);
      });
    }).catch(function () { return false; });
    return Promise.race([is, bekle(20000).then(function () { return false; })]);
  }

  /* ---------- sayfada: kapalı yazı ve işaretler ---------- */
  var KEL = new WeakMap(), RENK = ["ezG", "ezY", "ezN", "ezH", "ezT"];
  function aralik(e) { var L = KEL.get(e); if (L && L.length && L[0].startContainer.isConnected) return L; L = O.kelimeler(e); KEL.set(e, L); return L; }
  function ort() {
    var z = Z || KL; if (!z || !O) return; var H = { ezG: [], ezY: [], ezN: [], ezH: [], ezT: [] }, tekH = function (k) { return z.bl && z.bl._k === k && z.bl._h ? [z.bl._h] : null; }, nokta = function (r, v, i, L, ad, hep) { var a = z.SY[v], N = L && L.length && a && O.harfAralik(r, a.k[i], L); if (N) H[ad].push.apply(H[ad], N); else H[hep].push(r); }, EL = [];   /* EL: kutusu kapanmış hataların küçük yazıları (okuyus.js: etiketlik; kullanıcı istedi, 02.01.2027) */   /* ezN: yalnız hatalı harf (30.12.2026, kullanıcı istedi: "hatalı yer harf ise tam harf işaretlensin") */
    [".ay[data-v]", ".kay[data-k]"].forEach(function (q, kat) { [].forEach.call(document.querySelectorAll("#icerik > .sayfa " + q), function (e) {
      var no = +(kat ? e.dataset.k : e.dataset.v); if (!(no >= z.n0) || !yerMi(no)) return; var v = anahtar(no); if (EV && !z.SY[v] && z.SF[e.closest(".sayfa").dataset.p]) return; /* okunmayan başlık */ var L = aralik(e), s = z.son[v] === undefined ? -1 : z.son[v]; if (!L.length) return;
      if (!z.bit && !z.goz && s < L.length - 1 && (!z.em || z.tur && z.tur.gizli && z.tur.S[v])) { var r = document.createRange(), g = e.querySelector(".no"); r.setStart(L[s + 1].startContainer, L[s + 1].startOffset); if (g) r.setEndBefore(g); else r.setEnd(e, e.childNodes.length); H.ezG.push(r); }
      if (!kat) L.forEach(function (r, i) { var k = v + "/" + i, y = z.yan[k]; if (y && z.em && !z.bit && !(z.tur && z.tur.yan[k])) y = null; if (y && (z.bit || z.goz || i <= s)) { if (y.tur !== "hatir" && !y.dz && !z.bit && !(kon && kon.k === k)) { var eh = y.tur === "harf" ? y.h || y.H && y.H[0] : { tur: y.tur === "atla" ? "atla" : "", sv: 1 }; if (eh) EL.push({ k: k, r: r, h: eh, w: y.tur === "harf" && z.SY[v] && z.SY[v].W[i], a: z.SY[v] && z.SY[v].k[i] }); } if (y.tur === "hatir") H.ezH.push(r); else nokta(r, v, i, y.tur === "harf" ? tekH(k) || y.H : null, "ezN", "ezY"); } else if (z.vur && z.vur.v === v && i >= z.vur.i && i <= z.vur.j) H.ezH.push(r); else if (z.bit && z.T[k]) nokta(r, v, i, tekH(k) || z.T[k], "ezT", "ezT"); });
    }); });
    RENK.forEach(function (k) { var h = new Highlight(); H[k].forEach(function (r) { h.add(r); }); if (k === "ezG") h.priority = 3; CSS.highlights.set(k, h); }); if (O.etiketlik) { ETK = ETK || O.etiketlik(); O.bicim(); ETK.ciz(EL, kon && kon.e); }
  }
  var ETK = null;
  function kaydir(z) {
    if (!z.pos || document.querySelector(".perde") || window.koBos && !koBos()) return; var x = z.pos.split("/"), e = ayEl(x[0]), r = e && aralik(e)[+x[1]]; if (!e) { if (window.koAyet && koAyet.ekle) koAyet.ekle(); return; } if (!r) return;
    var q = r.getBoundingClientRect(), ust = window.koUst ? koUst() : 100, al_ = innerHeight - (z.c ? z.c.offsetHeight + 30 : 120); if (q.top < ust || q.bottom > al_ - q.height) scrollTo({ top: Math.max(0, scrollY + q.top - ust - 60), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  /* ---------- alttaki kutu ---------- */
  function yaz(t, c) { if (!Z || !Z.c) return; var e = Z.c.querySelector(".yz"); e.textContent = t; e.className = "yz" + (c ? " " + c : ""); }
  function cubuk() {
    var c = Z.c = document.createElement("div"); c.id = "ezK"; c.setAttribute("role", "group"); c.setAttribute("aria-label", "Ezber dinlet");
    c.innerHTML = '<p class="yz" role="status"></p><p class="kl" lang="ar" dir="rtl" hidden></p><div class="sr"><button type="button" data-i="dur" aria-label="Duraklat">' + DUR + '</button><button type="button" data-i="goz" aria-pressed="false">' + GOZ + '<b>Göster</b></button><button type="button" data-i="hat">' + AMP + '<b>Hatırlat</b></button><button type="button" class="bi" data-i="bit">' + BITIR + '<b>Bitir</b></button></div><small>Yapay zekâ dinler, yanılabilir ' + (kaynak() ? " · " + (EV && !EV.yerler().some(function (u) { return u.v; }) ? "Ses: " : "Hoca: ") + kaynak() : "") + "</small>";
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { c.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    c.addEventListener("click", function (e) {
      e.stopPropagation(); var b = e.target.closest("button"), z = Z; if (!b || !z) return; var i = b.dataset.i;
      if (i === "bit") bitir(); else if (i === "dur") duraklat(!z.dur);
      else if (i === "goz") { z.goz = !z.goz; b.setAttribute("aria-pressed", z.goz); b.innerHTML = (z.goz ? GOZK : GOZ) + "<b>" + (z.goz ? "Gizle" : "Göster") + "</b>"; ort(); }
      else if (i === "hat" && z.hz && !z.is && !z.dur) { var k = z.pos || (z.bas || z.ek[0]) + "/0"; dinle(z, false); ekle(z, k, "hatir"); hatirlat(z, k); }
    });
    document.body.appendChild(c);
  }
  function duraklat(d) {
    var z = Z; if (z && z.em) return z.em.durdu(); if (!z || z.dur === d) return; z.dur = d; z.no++; z.is = false; var b = z.c.querySelector("[data-i=dur]"); b.innerHTML = d ? OYNAT : DUR; b.setAttribute("aria-label", d ? "Devam et" : "Duraklat");
    if (d) { dinle(z, false); z.hs.forEach(function (a) { a.pause(); }); yaz("Duraklatıldı"); } else Promise.all([z.ctx.resume(), mikAl(z)]).then(function () { if (Z === z && !z.dur && z.hz) { dinle(z, true); yaz("Dinliyorum"); } });
  }
  function birak(z) {
    konKapat(); z.no++; clearInterval(z.zm); if (z.ky) { var S = Object.keys(z.oku).map(function (k) { var x = z.SY[k.split("/")[0]]; return x ? x.p : 0; }).filter(Boolean); z.kyNo = z.ky.no; z.ks = z.ky.bit(S.length ? Math.min.apply(null, S) : 0, S.length ? Math.max.apply(null, S) : 0, !!(z.kelime || z.sira.length)); z.ky = null; }
    if (z.akis) z.akis.getTracks().forEach(function (t) { t.onended = null; t.stop(); }); if (z.isci) z.isci.terminate(); z.isci = z.akis = null; if (z.ctx) { z.ctx.onstatechange = null; z.ctx.close().catch(function () {}); }
    if (z.kilit) z.kilit.release().catch(function () {}); if (z.c && !z.em) z.c.remove(); kok.classList.remove("skA");
  }
  /* okuyuşun kaydı varsa düğme görünür, dokununca gönderme penceresi (seskayit.js) */
  function kayitD(z, b, once) { if (!b) return; b.hidden = true; if (!z.ks) return; z.ks.then(function (v) { if (v) b.hidden = false; }); b.onclick = function (e) { e.stopPropagation(); if (once) once(); HPSesKayit.goster(z.kyNo); }; }
  function temizle(z, sakli) { if (ETK) ETK.sil(); if (!sakli) unut(z.kim); kalSil(z); z.hs.concat(z.se).forEach(function (a) { a.pause(); a.removeAttribute("src"); a.load(); }); z.U.forEach(function (u) { URL.revokeObjectURL(u); }); RENK.forEach(function (k) { CSS.highlights.delete(k); }); kok.classList.remove("ezA"); if (z.tam && !kok.classList.contains("tamS") && window.koTamCevir) koTamCevir(); if (Z === z) Z = null; if (KL === z) KL = null; }
  function olmadi(t) { var z = Z; if (!z) return; birak(z); sakla(z); temizle(z, true); setTimeout(yarimBak, 0); if (z.em) return z.em.olmadi(t); var p = perde('<button type="button" class="kp" aria-label="Kapat">✕</button><h3>Ezber dinlet</h3><p>' + esc(t) + "</p>", "Ezber dinlet"); p.id = "ezHata"; }

  /* ---------- işaret ve notlar ---------- */
  function isr(d) { if (d) { koy("hp_ezber_isr", JSON.stringify(d)); return d; } try { var v = JSON.parse(al("hp_ezber_isr")); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
  /* bir kelimede birden çok hata varsa her birinin işareti ve notu ayrıdır (31.12.2026, kullanıcı istedi): anahtarın sonuna "#<kelimedeki kaçıncı hata>" eklenir */
  function isrAd(z, k, h) { return z.kim + "|" + k + (h ? "#" + (hatalar(z, k).indexOf(h) + 1) : ""); }
  function bosMu(z, k, h) { var v = isr()[isrAd(z, k, h)]; return !!v && v.c === "y"; }
  function gecerli(z, k) { return hatalar(z, k).filter(function (h) { return !bosMu(z, k, h); }); }   /* "Yanlış" (boş uyarı) denmeyen hatalar */
  /* h'nin işaretini ya da notunu değiştirir (f), yazısını hazırlar; gidene kadar telefonda durur */
  function isrKoy(z, k, h, f) {
    var D = isr(), a = isrAd(z, k, h), v = D[a] || { c: "", n: "" }, y = z.yan[k] && tekHata(z.yan[k], h), L = h ? [h] : y ? y.H || [] : z.T[k] || [], x = k.split("/"), A = z.SY[x[0]], q = { w: A ? A.W[+x[1]] : "", ad: yerAd(noOf(x[0])) }; f(v); v.g = 0;
    v.m = (EV ? q.ad + " · " + document.title.split(" · ")[0] + " · " : "") + q.w + " · " + usAd(z) + " · " + (y ? turAd(y) + (y.n > 1 ? " " + y.n + " kez" : "") : "telaffuz") + (h ? " · bu kelimedeki " + hatalar(z, k).length + " hatadan " + (hatalar(z, k).indexOf(h) + 1) + "." : "") + L.map(function (h) { return " · " + h.tur + " " + (h.ol || "-") + ">" + (h.du || "-") + " " + h.f; }).join("");
    if (!YON) { v.w = q.w; v.a = ((y ? turAd(y) : "Telaffuz") + (L.length ? ": " + L.map(O.acikla).join(" ") : "")).replace(/<[^>]+>/g, ""); }
    if (v.c || v.n) D[a] = v; else delete D[a]; isr(D); return v;
  }
  function isrBek() { var D = isr(); return Object.keys(D).filter(function (k) { return !D[k].g; }); }
  /* → true gitti, false gidemedi, yazı: sunucunun cevabı */
  function isrYolla() {
    var K = isrBek(); if (YON) return Promise.resolve(isrClaude()); if (!K.length || !yetkili()) return Promise.resolve(false);
    var D = isr(), B = HPSesKayit.kim(); K = K.slice(0, 60); var E = K.map(function (k) { return JSON.stringify(D[k]); });
    return HPSesKayit.sor({ op: "duyuruYaz", ad: B.ad, a: B.a, isr: K.map(function (k) { var v = D[k]; return { y: k.split("|")[1].split("#")[0], c: v.c, w: v.w || "", a: v.a || "", m: "Hafız modu · " + v.m, n: v.n || "" }; }) }).then(function (j) {
      if (!j || !j.ok) return j && j.error || false; var S = isr(); K.forEach(function (k, i) { if (JSON.stringify(S[k]) === E[i]) S[k].g = 1; }); isr(S); return true;   /* giderken değiştirilen işaret bekler */
    }, function () { return false; });
  }
  function isrClaude() {
    var D = isr(), K = isrBek(), S = { d: "uyarı doğru", y: "uyarı yanlış" }; if (!K.length || !window.HPTalimat || !HPTalimat.yolla) return false;
    if (!HPTalimat.yolla("Ezber dinlet (hafız modu) işaretleri\nİş: " + IS + "\n" + K.map(function (k) { var v = D[k]; return "- " + k.split("|")[1].split("#")[0] + " " + (S[v.c] || "not") + ": " + v.m + (v.n ? " · Notu: " + v.n : ""); }).join("\n"), "Ezber dinlet")) return false;
    K.forEach(function (k) { D[k].g = 1; }); isr(D); return true;
  }

  /* ---------- takılınan yer: dinlet, tekrar oku (30.12.2026, kullanıcı istedi) ----------
     dinlet(k, ui): önce kişinin kendi okuyuşu, sonra hoca · oku(k, ui): bir önceki kelimeyle birlikte (hoca da öyle okur) yeniden okunur ve denetlenir; kayıt sürerken bir daha çağrılırsa bitirir · cal(adres) · sus(): sesi ve mikrofonu bırakır · kapat()
     ui: { yaz(yazı, "iyi" | "kotu" | "", yeni okuyuşun adresi), tus(0 hazır | 1 dinliyor | 2 bakılıyor), sonuc(doğru mu) }.
     Bakılan: kelimenin kendisi (harf, hareke); telaffuz listesindeyse ayrıca oradaki kusur. Ölçü: gerçek kayıtlardan 60 doğru okuyuşun 53'üne "doğru", 5'ine "olmadı" dedi; başka kelime 37'de 1, tek harfi değişen 47'de 10 kez "doğru" sayıldı (arac/tek.js) */
  function tekrarci(z) {
    var hs = null, isc = null, mik = null, K = KOK + "okuyus/anlat/", yer = function (k) { var x = k.split("/"), a = z.SY[x[0]]; return a ? { a: a, i: +x[1] } : null; };
    var sus = function () { ++z.no; if (hs) hs.pause(); if (mik) { var m = mik; mik = null; m.m.birak(); m.ui.tus(0); m.ui.yaz(""); } return z.no; };
    var hoca = function (q, no) { return hocaCal(z, q.a.v, q.i ? onceki(q.a, q.i) : 0, q.i, no); };
    var birakI = function (w) { w.terminate(); if (isc === w) isc = null; };
    function denetle(x, ay) {   /* → sonuç | null: ses yok */
      var w = isc = isc || O.isci(); return new Promise(function (ok, yok) { w.onerror = function () { birakI(w); yok(); }; w.onmessage = function (e) { var d = e.data; if (d.hata === "ses") ok(null); else if (d.hata) { birakI(w); yok(); } else if (d.son) ok(d.son); }; w.postMessage({ x: x, ay: ay, tek: 1 }, [x.buffer]); });
    }
    function soyle(A, no) { return fetch(K + "liste.json?v=" + V).then(function (r) { return r.json(); }).then(function (l) { return A.reduce(function (s, x) { return s.then(function () { return no === z.no && l[x] != null ? calUrl(z, hs, K + l[x] + ".mp3?v=" + V, no) : null; }); }, Promise.resolve()); }).catch(function () {}); }
    function dinlet(k, ui) {
      var q = yer(k), no = sus(), ses = z.yan[k] ? z.yan[k].ses : z.TS[k]; if (!q) return; hs = hs || new Audio(); var var_ = sesli(q.a), dogru = var_ ? "Doğrusu, hocadan…" : ""; ui.yaz(ses ? "Sizin okuyuşunuz…" : dogru);
      (ses ? calUrl(z, hs, ses, no).then(function () { return bekle(350); }) : Promise.resolve()).then(function () { if (no !== z.no) return; ui.yaz(dogru); return hoca(q, no).then(function (c) { if (no === z.no) ui.yaz(!c && var_ ? "Hocanın sesi açılamadı. İnternetinizi denetleyin." : window.MediaRecorder ? "Şimdi siz okuyun: mikrofona dokunun." : "", c || !var_ ? "" : "kotu"); }); });
    }
    function oku(k, ui) {
      if (mik && mik.k === k) return mik.m.dur(); var q = yer(k), no = sus(); if (!q) return; hs = hs || new Audio();
      var T = O.tekrarYeri(q.a, q.i, 1), y = z.yan[k], L = y ? y.H || [] : z.T[k] || [], soz = T.W.join(" "), goz = (q.i ? q.a.W[q.i - 1] + " " : "") + q.a.W[q.i];
      hs.muted = true; hs.src = K + "h/son.mp3?v=" + V; var c0 = hs.play(); if (c0) c0.then(function () { if (no === z.no) hs.pause(); hs.muted = false; }, function () { hs.muted = false; });   /* sonuç dokunmadan söylenebilsin */
      var m = mik = { k: k, ui: ui, m: O.dinleyen() }; ui.tus(1); ui.yaz("Dinliyorum, okuyun" + (soz === goz ? "…" : ': <b lang="ar" dir="rtl">' + esc(soz) + "</b>"));
      m.m.son.then(function (blob) {
        if (mik !== m) return; mik = null; if (!blob) { ui.tus(0); return ui.yaz("Ses alınamadı, bir daha deneyin.", "kotu"); }
        var u = URL.createObjectURL(blob); z.U.push(u); ui.tus(2); ui.yaz("Bakılıyor…");
        return O.cozSes(blob).then(function (x) { return denetle(x, [{ v: q.a.v, k: T.k, dua: q.a.dua }]); }).then(function (s) {
          if (Z !== z && KL !== z) return; var H = s ? s.hata.filter(function (h) { return h.i === T.h && h.tur !== "fazla"; }) : [], son = function (t, iyi) { if (iyi && z.rp) HPRapor.isaret(z.rp, k, null, "d"); ui.sonuc(!!iyi); ui.tus(0); ui.yaz(t, iyi ? "iyi" : "kotu", u); };
          if (!s || s.uyum < .6 || !s.kelime.some(function (x) { return x.i === T.h; }) || H.some(function (h) { return h.tur === "belirsiz"; })) { son("Bu kelime duyulmadı. Yalnız burayı, telefona yakın bir daha okuyun."); return soyle(["anlasilmadi"], no); }
          H = H.filter(function (h) { return h.sv === 1 || L.some(function (l) { return l.sv === h.sv; }); });
          var kd = s.kelime.filter(function (x) { return x.i === T.h; })[0].dy || []; if (!H.length && L.some(function (l) { return l.y != null && /^(harf-?|hareke-?|sedde|kisa)$/.test(l.tur) && kd.indexOf(l.y + (T.e || 0)) < 0; })) { son("O harf açıkça duyulmadı. Kelimeyi baştan, tane tane bir daha okuyun."); return soyle(["anlasilmadi"], no); }   /* okuyus.js'teki ile aynı (02.01.2027) */
          if (!H.length) { son("✓ Bu defa doğru okudunuz, mâşâallah.", true); titret(25); return soyle(["dogru"], no); }
          son("Henüz olmadı. " + H.map(O.acikla).join(" "), false); return soyle(["olmadi"], no).then(function () { return no === z.no ? hoca(q, no) : null; });
        });
      }).catch(function (e) { if (mik === m) mik = null; if (Z !== z && KL !== z) return; ui.tus(0); ui.yaz(e && /NotAllowed|Security/.test(e.name) ? "Mikrofon izni verilmedi. Telefonun ayarlarından izin verin." : "Bakılamadı, bir daha deneyin.", "kotu"); });
    }
    return { dinlet: dinlet, oku: oku, sus: sus, cal: function (u) { var no = sus(); hs = hs || new Audio(); calUrl(z, hs, u, no); }, kapat: function () { sus(); if (isc) birakI(isc); } };
  }

  /* ---------- sonuç ---------- */
  function tecKat(z) {   /* tertilde sona bırakılan tecvid hataları */
    if (z.ts) { Object.keys(z.TV).forEach(function (k) { var y = z.yan[k], t = z.TV[k]; if (!y || y.tur === "hatir") ekle(z, k, "harf", { h: t.H[0], H: t.H, ses: t.ses }); }); var yr = function (y) { var x = y.k.split("/"); return noOf(x[0]) * 1000 + +x[1]; }; z.sira.sort(function (a, b) { return yr(a) - yr(b); }); }
  }
  function bitir() {
    var z = Z; if (!z) return;
    if (z.ts && z.hz && !z.bk && z.isci) { z.bk = setTimeout(function () { if (Z === z && !z.bit) bitir(); }, 12000); z.no++; z.is = false; z.hs.forEach(function (a) { a.pause(); }); z.isci.postMessage({ bit: 1 }); return yaz("Son okuduğunuz yere bakılıyor…"); }   /* yeniden dokununca beklemeden biter */
    clearTimeout(z.bk); tecKat(z);
    if (!z.kelime && !z.sira.length) { birak(z); temizle(z); ipucu("“Ezber dinlet” kapandı"); return; }
    birak(z); z.bit = true; raporla(z); sakla(z); ort(); if (yetkili()) { var D0 = isr(); Object.keys(D0).forEach(function (k) { if (D0[k].g) delete D0[k]; }); isr(D0); }
    /* takılınan yer varsa liste açılmaz, ilk yanlışa gidilir (30.12.2026, kullanıcı istedi); liste "Hatalarım" düğmesinde */
    if (!z.sira.length) return sonuc(z); kal(z); ilkine(z);   /* ses kendiliğinden başlamaz; "Sesli anlat" ya da "Kendim bakayım" seçilir (Kontrol modundaki gibi; 01.01.2027) */
  }
  function ilkine(z) {
    setTimeout(function () { if (KL !== z || z.bl || document.querySelector(".perde")) return; var L = komsular(z, z.sira[0].k).filter(kelimeYer), k = L.filter(function (q) { return z.yan[q].tur !== "hatir"; })[0] || L[0]; if (k) balonGit(z, k, null, 0, 1); }, 350);   /* sayfa eski görünümüne otursun */
  }
  /* ---------- yarım kalan okuyuş ---------- */
  var YAR = "hp_ezber_yarim", yarK = null;
  function bolumu() { var q = new URLSearchParams(location.search); return EV ? ["hz", "ts", "hk", "hkp"].map(function (k) { return q.get(k) || ""; }).join("|") : ""; }
  function sakla(z) {   /* yeni bir şey okunduysa yazılır */
    if (z.kelime < 5 && !z.sira.length) return; var T = Object.keys(z.T), im = [z.kelime, z.sira.length, T.length, Object.keys(z.TV).length, z.bit ? 1 : 0, z.rp || ""].join(); if (im === z.sim) return; z.sim = im;
    var P = [], K = Object.keys(z.oku), q = new URLSearchParams(location.search), e = document.getElementById("bas"); K.concat(z.sira.map(function (y) { return y.k; }), T).forEach(function (k) { var a = z.SY[k.split("/")[0]]; if (a) P.push(a.p); }); if (!P.length) return;
    ["ezberle", "yarim"].forEach(function (k) { q.delete(k); });
    koy(YAR, JSON.stringify({ z: Date.now(), ad: location.pathname, yol: z.yol || "?" + q, bl: bolumu(), y: EV && e ? e.textContent.replace(/[▾▼⌄]/g, "").replace(/\s+/g, " ").trim().slice(0, 40) : "", m: z.em ? "e" : "h", bit: z.bit ? 1 : 0, rp: z.rp || "", no: z.kyNo || z.ky && z.ky.no || "", us: z.us, ts: z.ts, kim: z.kim, bas: z.bas, ek: z.ek, n0: z.n0, a: Math.min.apply(null, P), b: Math.max.apply(null, P),
      oku: K, kel: z.kelime, son: z.son, gs: z.gs || 0, T: z.T, TV: Object.keys(z.TV).map(function (k) { return [k, z.TV[k].H]; }), L: z.sira.map(function (y) { return { k: y.k, n: y.n, tur: y.tur, h: y.h, H: y.H, son: y.son, cins: y.cins, kac: y.kac, yer: y.yer }; }) }));
  }
  function yarim() { try { var v = JSON.parse(al(YAR)); return v && v.ad === location.pathname && Date.now() - v.z < (v.bit ? 3 : 24) * 36e5 ? v : null; } catch (e) { return null; } }   /* bitmiş okuyuşun işaretleri 3 saat (Kontrol modu gibi), yarım kalan bir gün */
  function unut(kim) { try { if (JSON.parse(al(YAR)).kim === kim) localStorage.removeItem(YAR); } catch (e) {} }
  function yarimKapat() { if (yarK) yarK.remove(); yarK = null; }
  function yarimGoster() {
    var v = yarim(); yarimKapat(); if (!v || Z || KL || !destek || !simd()) return; var n = v.L.length || v.ts && v.TV.length || 0, d = yarK = document.createElement("div"); d.id = "ezL"; d.className = "yk ac"; d.setAttribute("role", "status");
    d.innerHTML = "<p><b>" + (v.m === "e" ? "“Ezber yap”" : "“Ezber dinlet”") + (v.bit ? " işaretleriniz duruyor" : " okuyuşunuz yarım kaldı") + "</b><small>" + (v.y ? esc(v.y) + " · " : "") + (n ? n + " yerde takıldınız" : v.kel + " kelime, hiç takılmadınız") + '</small></p><button type="button" data-y="ac">Göster</button><button type="button" data-y="x" aria-label="Kapat">✕</button>';
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    d.addEventListener("click", function (e) {
      e.stopPropagation(); var b = e.target.closest("button"); if (!b) return; if (b.dataset.y === "x") { yarimKapat(); unut(v.kim); return; }
      if (v.bl !== bolumu()) { location.href = v.yol + "&yarim=1"; return; } b.disabled = true; b.textContent = "Açılıyor…"; yarimAc(v).catch(function () { b.disabled = false; b.textContent = "Göster"; ipucu("Açılamadı. İnternet bağlantınızı denetleyin."); });
    });
    document.body.appendChild(d);
  }
  function yarimAc(v) {
    var z = { us: v.us, ts: v.ts, em: v.m === "e" ? {} : null, bas: v.bas, ek: v.ek, n0: v.n0, kim: v.kim, son: v.son, T: v.T, kelime: v.kel, gs: v.gs, rp: v.rp, kyNo: v.no, AY: [], SY: {}, SF: {}, oku: {}, yan: {}, TS: {}, TV: {}, sira: v.L, KS: {}, KU: {}, ksn: 0, B: {}, H: {}, U: [], pos: "", no: 0, bit: true, yar: 1, yol: v.yol };   /* yar: yarım kalandan açıldı; 2: yeri bu sayfada değil */
    v.oku.forEach(function (k) { z.oku[k] = 1; }); v.L.forEach(function (y) { z.yan[y.k] = y; }); v.TV.forEach(function (x) { z.TV[x[0]] = { H: x[1] }; }); sesler(z);
    return okuyusAl().then(function () { return O.ayetler(v.a, v.b); }).then(function (L) {
      if (Z || KL) return; if (!L.length) throw 0; for (var i = v.a; i <= v.b; i++) z.SF[i] = 1; L.forEach(function (x) { z.SY[x.v] = x; x.W = x.y.split(" ").filter(function (w) { return HARF.test(w); }); z.AY.push(x); }); z.AY.sort(function (x, y) { return noOf(x.v) - noOf(y.v); });
      var var_ = [al("hp_ses_kayit"), al("hp_ses_eski")].some(function (t) { return z.kyNo && t && t.indexOf('"' + z.kyNo + '"') > 0; }); if (var_) z.ks = Promise.resolve(true);
      yarimKapat(); Z = z; tecKat(z); if (!window.HPRapor || !z.rp || !HPRapor.var(z.rp)) { z.rp = ""; raporla(z); } sakla(z); ort();
      if (!z.sira.length && !Object.keys(z.T).length || !z.sira.concat(Object.keys(z.T).map(function (k) { return { k: k }; })).some(function (y) { return kelimeYer(y.k); })) { if (!ayEl(z.bas || z.ek[0])) z.yar = 2; return sonuc(z); }   /* yerleri bu sayfada değilse liste */
      kal(z); if (z.sira.length) ilkine(z);
    });
  }
  function yarimBak() {
    var n = 0, oto = /[?&]yarim=1/.test(location.search), iv; if (!yarim()) return; iv = setInterval(function () {
      if (++n > 60 || Z || KL) return clearInterval(iv); if (!document.querySelector("#icerik > .sayfa .ay[data-v]") || document.querySelector("body > .perde") || window.HPSesKayit && HPSesKayit.acik()) return; clearInterval(iv); yarimGoster(); if (oto && yarK && yarim().bl === bolumu()) yarK.querySelector("[data-y=ac]").click();
    }, 400);
  }
  /* okuyuşun raporu (rapor.js): takılınan yerler ve telaffuz farkları */
  function raporla(z) {
    var R = window.HPRapor, K = Object.keys(z.oku), P = [], H = [], w = function (k) { var x = k.split("/"), a = z.SY[x[0]]; return a && a.W ? a.W[+x[1]] || "" : ""; }; if (!R || K.length < 5) return;
    K.concat(z.sira.map(function (y) { return y.k; })).forEach(function (k) { var a = z.SY[k.split("/")[0]]; if (a) P.push(a.p); });
    var koy1 = function (k, L) { L.forEach(function (h) { if (h.tur !== "belirsiz" && !h.em) H.push([h.sv, h.tur, String(h.ol || h.du || "").replace(/ں/g, "ن").replace(/۾/g, "م").charAt(0), k, w(k), "", "", ekl(h, k)]); }); }, ekl = function (h, k) { var x = k.split("/"), a = z.SY[x[0]]; try { return a && a.W && O.rapEk ? O.rapEk(Object.assign({}, h, { v: x[0], i: +x[1] }), a, a.W) : 0; } catch (e) { return 0; } };
    z.sira.forEach(function (y) { if (y.tur === "harf" && y.H) koy1(y.k, y.H); else H.push([y.tur === "hatir" ? 0 : 1, y.cins === "gecis" ? "gecis" : y.cins ? "atla" : y.tur, "", y.k, w(y.k), "", "", ekl({ tur: y.tur }, y.k)]); });
    Object.keys(z.T).forEach(function (k) { if (!z.yan[k]) koy1(k, z.T[k]); });
    var U = {}; K.forEach(function (k) { U[k] = 1; }); z.sira.forEach(function (y) { U[y.k] = 1; });
    z.rp = R.ekle({ i: "h" + z.kim, m: z.em ? "e" : "h", us: z.us, a: Math.min.apply(null, P), b: Math.max.apply(null, P), sn: z.gs || 0, dk: z.sira.filter(function (y) { return y.dz && y.tur !== "hatir"; }).map(function (y) { return y.k; }), kel: Object.keys(U).map(function (k) { return k.split("/"); }), h: H });
  }
  var TUR = { harf: "Harfi ya da harekesi değişti", hatir: "Hatırlatıldı" };
  function sonuc(z) {
    var oz = function (k) { var x = k.split("/"), a = z.SY[x[0]]; return { a: a, i: +x[1], w: a ? a.W[+x[1]] : "", ad: yerAd(noOf(x[0])) }; };
    var yn = z.sira.filter(function (y) { return y.tur !== "hatir"; }).length, ht = z.sira.length - yn, T = Object.keys(z.T).filter(function (k) { return !z.yan[k]; }).sort(function (a, b) { return noOf(a.split("/")[0]) - noOf(b.split("/")[0]) || a.split("/")[1] - b.split("/")[1]; });
    var hataLi = function (li) { return li.dataset.h ? hatalar(z, li.firstChild.dataset.k)[+li.dataset.h] : null; };
    var YET = yetkili(), TKR = !!window.MediaRecorder && !!O.tekrarYeri, dgm = function (k) { return (TKR ? '<button type="button" class="tk" data-tek="' + esc(k) + '" aria-label="Tekrar oku">' + MIK + "<i>Tekrar</i></button>" : "") + '<p class="td" role="status" hidden></p>' + (YET ? '<div class="is">' + '<button type="button" data-c="d" aria-pressed="false">✓ Doğru</button><button type="button" data-c="y" aria-pressed="false">✕ Yanlış</button><button type="button" class="kl" aria-label="Not yaz" aria-expanded="false">' + KALEM + "</button></div>" : ""); };
    var sat = function (k, alt, cl, H, h) { var q = oz(k); return '<li class="' + (cl || "") + '"' + (h ? ' data-h="' + hatalar(z, k).indexOf(h) + '"' : "") + '><button type="button" data-k="' + esc(k) + '"><b lang="ar" dir="rtl">' + esc((q.i && q.a ? q.a.W[q.i - 1] + " " : "")) + (q.a ? O.harfU(q.w, q.a.k[q.i], H) : "<u>" + esc(q.w) + "</u>") + "</b><span>" + esc(q.ad) + (h ? " · " + (hatalar(z, k).indexOf(h) + 1) + ". hata" : "") + "<small>" + alt + "</small></span>" + OYNAT + "</button>" + dgm(k) + "</li>"; };
    var p = perde('<button type="button" class="kp" aria-label="Kapat">✕</button><h3>' + (yn + ht ? "Takıldığınız yerler" : "Mâşâallah, hiç takılmadınız") + '</h3><p>' + usAd(z) + " okuyuş · " + z.kelime + " kelime takip edildi" + (yn ? " · " + yn + " yanlış" : "") + (ht ? " · " + ht + " hatırlatma" : "") + "</p>" +
      (z.sira.length ? '<button type="button" class="an ses" data-i="ses">' + SESLI + "</button>" : "") + (z.sira.length || T.length ? '<p class="ne">' + (kaynak() ? z.yar ? "Dokununca hoca okur." : "Dokununca önce siz, sonra hoca okur." : "Dokununca kendi okuyuşunuz çalınır.") + (TKR ? " Mikrofonla yeniden okuyun, doğru mu bakılsın." : "") + (z.yar === 2 ? "" : " Yerler sayfada da işaretlidir" + (Object.keys(z.KS).length ? "; öbür kelimelere dokununca kendi sesiniz çalar." : ".")) + "</p>" : "") + (YET && (z.sira.length || T.length) ? '<p class="ne">Uyarı yerindeyse Doğru, boş yere çıktıysa Yanlış deyin.</p>' : "") + (z.sira.length ? "<ul>" + z.sira.map(function (y) { return hatalar(z, y.k).map(function (h) { var q = tekHata(y, h); return sat(y.k, turAd(q) + (q.H ? ": " + q.H.map(O.acikla).join(" ") : "") + (y.n > 1 ? " · " + y.n + " kez" : ""), y.tur === "hatir" ? "ha" : "", y.tur === "harf" ? q.H : null, h); }).join(""); }).join("") + "</ul>" : "") +
      (T.length ? "<details><summary>" + (z.us === "t" ? "Telaffuz ve tecvid: " : "Telaffuz: ") + T.length + " yere bir daha bakın</summary><ul>" + T.slice(0, 60).map(function (k) { return hatalar(z, k).map(function (h) { var L = h ? [h] : z.T[k]; return sat(k, L.map(O.acikla).join(" "), "tc", L, h); }).join(""); }).join("") + "</ul></details>" : "") +
      '<p class="hy" role="status"></p><div class="gn"></div><button type="button" class="an" data-i="yeni"' + (z.yar === 2 ? " hidden" : "") + '>' + MIK + "Aynı yerden bir daha oku</button>" + (z.rp ? '<button type="button" class="an iki" data-i="rp">Raporu görüntüle</button>' : "") + "<button type=\"button\" class=\"an iki ky\" hidden>" + GON + "Kaydımı gönder</button><details><summary>Dinleyen bir yapay zekâdır, yanılabilir</summary><p>" + O.UYARI + '</p><p lang="ar" dir="rtl">' + O.UYARI_AR + "</p></details>" + (kaynak() ? "<small class='kay'>" + (/Hus/.test(kaynak()) ? "Hoca: " + esc(O.hocaAd()) + " · Quran Foundation" : "") + (EV && EV.ses ? (/Hus/.test(kaynak()) ? "<br>" : "") + "Duaları okuyan: Nur Penceresi" : "") + "</small>" : ""), "Ezber dinlet sonucu");
    var bas = z.bas, kap = p.remove.bind(p), yeni = false; p.remove = function () { sustur(); tk.kapat(); if (hs) hs.pause(); z.no++; kap(); if (!yeni) return kal(z); temizle(z); { var e = ayEl(bas || z.ek[0]); if (e) e.scrollIntoView({ block: "center" }); basla(bas ? e : null, z.us); } };
    p.querySelector("[data-i=yeni]").onclick = function () { yeni = true; if (z.sira.length && !bas) bas = ""; p.remove(); };
    if (z.rp) p.querySelector("[data-i=rp]").onclick = function () { sustur(); tk.sus(); HPRapor.goster(z.rp); };
    kayitD(z, p.querySelector(".ky"), function () { p.remove(); });
    var an = p.querySelector("[data-i=ses]"), hs = null, anl = false, tk = tekrarci(z), sustur = function () { if (!anl) return; anl = false; z.no++; hs.pause(); an.innerHTML = SESLI; [].forEach.call(p.querySelectorAll("li.cal"), function (e) { e.classList.remove("cal"); }); };
    if (an) an.onclick = function () { if (anl) return sustur(); tk.sus();
      var G = z.sira.filter(function (y) { return gecerli(z, y.k).length; }).map(function (y) { return y.k; }), yr = function (k) { var x = k.split("/"); return noOf(x[0]) * 1000 + +x[1]; }; if (G.length && G.every(kelimeYer)) { p.remove(); return gezdir(z, G.sort(function (a, b) { return yr(a) - yr(b); })); }   /* bir yer sayfada değilse aşağıdaki gibi listede anlatılır */
      anl = true; hs = hs || new Audio(); an.innerHTML = "■ Anlatmayı durdur"; p.querySelector(".hy").textContent = ""; anlat(z, hs, ++z.no, function (y) { return gecerli(z, y.k).length; }, function (k, h) { [].forEach.call(p.querySelectorAll(".kutu > ul li"), function (e) { var c = e.firstChild.dataset.k === k && (!h || hataLi(e) === h); e.classList.toggle("cal", c); if (c) e.scrollIntoView({ block: "nearest" }); }); }).then(function (c) { if (c === false) { p.querySelector(".hy").textContent = "Sesli anlatma açılamadı. İnternetinizi denetleyin."; } sustur(); }); };
    /* kendi sesi, Doğru / Yanlış, not */
    var gn = p.querySelector(".gn"), gnCiz = function (t) { var n = YET ? isrBek().length : 0; gn.innerHTML = t ? '<p role="status">' + t + "</p>" : n ? '<button type="button" class="an iki">İşaret ve notları ' + (YON ? "Claude'a" : "yöneticiye") + ' gönder (' + n + ")</button>" : ""; };
    var isrYaz = function (li, f) {
      var v = isrKoy(z, li.firstChild.dataset.k, hataLi(li), f);
      [].forEach.call(li.querySelectorAll("[data-c]"), function (b) { b.setAttribute("aria-pressed", b.dataset.c === v.c); }); li.classList.toggle("yn", v.c === "y"); li.querySelector(".kl").classList.toggle("dolu", !!v.n); gnCiz();
    };
    if (YET) [].forEach.call(p.querySelectorAll("li"), function (li) { var v = isr()[isrAd(z, li.firstChild.dataset.k, hataLi(li))]; if (!v) return; [].forEach.call(li.querySelectorAll("[data-c]"), function (b) { b.setAttribute("aria-pressed", b.dataset.c === v.c); }); li.classList.toggle("yn", v.c === "y"); li.querySelector(".kl").classList.toggle("dolu", !!v.n); });   /* liste yeniden açılınca */
    gnCiz(); gn.onclick = function (e) {
      var b = e.target.closest("button"); if (!b || b.disabled) return; b.disabled = true; if (!YON) b.textContent = "Gönderiliyor…";
      isrYolla().then(function (r) { gnCiz(r === true ? YON ? "✓ Claude'a iletiliyor. Ses gönderilmedi." : "✓ İsminizle yöneticiye gönderildi. Ses gönderilmedi." : r || "Gönderilemedi, telefonunuzda duruyor."); if (r !== true && !YON) setTimeout(function () { if (gn.isConnected && !gn.querySelector("button")) gnCiz(); }, 4000); });
    };
    p.addEventListener("click", function (e) {
      var b = e.target.closest(".is button"); if (!b) return; var li = b.closest("li"), t = li.querySelector("textarea");
      if (b.dataset.c) return isrYaz(li, function (v) { v.c = v.c === b.dataset.c ? "" : b.dataset.c; });
      sustur(); tk.sus(); p.querySelector(".hy").textContent = "";
      if (hs) hs.pause(); if (!t) { t = document.createElement("textarea"); t.rows = 2; t.maxLength = 600; t.placeholder = "Bu yer hakkında not yazın…"; t.setAttribute("aria-label", "Not"); t.value = (isr()[isrAd(z, li.firstChild.dataset.k, hataLi(li))] || {}).n || ""; t.oninput = function () { isrYaz(li, function (v) { v.n = t.value.replace(/\s+/g, " ").trim(); }); t.style.height = "auto"; t.style.height = Math.min(180, t.scrollHeight + 4) + "px"; }; li.appendChild(t); } else t.hidden = !t.hidden;
      b.setAttribute("aria-expanded", !t.hidden); if (!t.hidden) { t.focus(); setTimeout(function () { if (t.isConnected && document.activeElement === t) t.scrollIntoView({ block: "center" }); }, 350); }
    });
    /* dokununca önce kendi okuyuşu, sonra hoca; mikrofonla tekrar. Durum satırı kelimenin altında */
    var ui = function (li) { var e = li.querySelector(".td"), b = li.querySelector(".tk"); return {
      yaz: function (t, c, yeni) { [].forEach.call(p.querySelectorAll(".td"), function (x) { if (x !== e && !x.dataset.son) x.hidden = true; }); if (!yeni && e.dataset.son && !c && !b.disabled && !b.classList.contains("ky")) return; e.hidden = !t; e.className = "td" + (c ? " " + c : ""); if (yeni) e.dataset.son = 1; else delete e.dataset.son; e.innerHTML = t + (yeni ? '<button type="button" data-yeni="' + yeni + '">Yeni okuyuşumu dinle</button>' : ""); },
      tus: function (d) { if (!b) return; b.classList.toggle("ky", d === 1); b.disabled = d === 2; b.setAttribute("aria-label", d === 1 ? "Bitirdim" : "Tekrar oku"); b.innerHTML = (d === 1 ? DUR : li.classList.contains("dz") ? BITIR : MIK) + "<i>" + (d === 1 ? "Bitti" : "Tekrar") + "</i>"; },
      sonuc: function (iyi) { li.classList.toggle("dz", iyi); }
    }; };
    p.addEventListener("click", function (e) {
      var b = e.target.closest("[data-k],[data-tek],[data-yeni]"); if (!b) return; var li = b.closest("li"), k = li.firstChild.dataset.k; sustur(); if (hs) hs.pause();
      if (b.dataset.tek) tk.oku(k, ui(li)); else if (b.dataset.yeni) tk.cal(b.dataset.yeni); else tk.dinlet(k, ui(li));
    });
  }

  /* bir sesi sonuna kadar çalar → çalındı mı; başka bir şeye dokununca (no) bırakır */
  function calUrl(z, el, url, no) {
    var dur = function () { return no !== z.no; };
    return new Promise(function (ok) { if (dur()) return ok(false); var t0 = Date.now(), son = -1, iv, bit = function (c) { clearInterval(iv); el.onerror = null; ok(c); }; el.onerror = function () { bit(false); }; el.src = url; el.muted = false; el.play().catch(function () { bit(false); });
      iv = setInterval(function () { if (dur()) return bit(false); if (el.ended) return bit(true); if (el.currentTime !== son) { son = el.currentTime; t0 = Date.now(); } else if (Date.now() - t0 > 8000) bit(false); }, 40); });
  }
  function hocaYer(z, k, no) { var x = k.split("/"), a = z.SY[x[0]], i = +x[1]; return hocaCal(z, x[0], i && a ? onceki(a, i) : i, a ? sonu(a, i, z.yan[k] ? z.yan[k].H : z.T[k]) : i, no); }   /* kelime, bir öncekiyle; ayetin başındaysa sonrakiyle */

  /* hatırlatılan yer: önceki üç kelimeyle birlikte; ayetin başındaysa önceki ayetin sonundan bağlanır (31.12.2026) */
  function bagla(z, k, no) {
    var x = k.split("/"), a = z.SY[x[0]], i = +x[1], j = i, b = i, n; if (!a) return Promise.resolve(false);
    for (n = i + 1; n < a.k.length; n++) if (a.k[n]) { j = n; break; } for (n = 0; n < 3 && b > 0; n++) b = onceki(a, b);
    var v = x[0].split(":"), o = i ? null : EV ? z.AY[z.AY.indexOf(a) - 1] : z.SY[v[0] + ":" + (v[1] - 1)], son = o ? o.k.length - 1 : 0, bas; if (!o) return hocaCal(z, x[0], b, j, no);
    while (son > 0 && !o.k[son]) son--; bas = son; for (n = 0; n < 2 && bas > 0; n++) bas = onceki(o, bas);
    return hocaCal(z, o.v, bas, son, no).then(function () { return no === z.no && hocaCal(z, x[0], b, j, no); });
  }

  /* ---------- Ezber modunun "Sıra sizde"si (oku/ezberle.js; 31.12.2026, kullanıcı istedi: "yanlışlar, hatırlatmalar hafız modundaki gibi olacak değil mi") ----------
     Mikrofon ve dinleyici baştan sona açık kalır, yalnız kişinin sırasında dinlenir; her sırada takip o ayetler için baştan başlar.
     em: { c: çubuk (.yz durum, .kl hatırlatılan sözler), us, L: bütün ayetler, P: { ayet: sayfa }, basladi(), hazir(), iner(oran), bitti(yanlışsız mı), durdu(): mikrofon ya da ekran gitti, olmadi(yazı) }
     → { oku(L, gizli), sus(), goz(açık mı), ses(): bitince çalan kısa işaret, bitir(): { n: takılınan yer }, birak() } */
  function tur(em) {
    basla(null, em.us, em); var z = Z, sr = 0; if (!z || z.em !== em) return null;
    var kes = function () { sr++; z.no++; z.is = false; z.tur = null; z.hs.forEach(function (a) { a.pause(); }); dinle(z, false); if (z.vur) gizle(z); else { konKapat(); ort(); } };
    return {
      oku: function (L, gizli) {
        kes(); var no = sr, yok = L.filter(function (n) { return !z.SY[anahtar(n)]; });
        return (yok.length ? O.ayetler(em.P[yok[0]], em.P[yok[yok.length - 1]]) : Promise.resolve([])).then(function (Y) {
          if (Z !== z || no !== sr) return; Y.forEach(function (x) { if (!z.SY[x.v]) { z.SY[x.v] = x; x.W = x.y.split(" ").filter(function (w) { return HARF.test(w); }); z.AY.push(x); } }); if (Y.length) z.AY.sort(function (x, y) { return noOf(x.v) - noOf(y.v); });
          var A = L.map(function (n) { return z.SY[anahtar(n)]; }).filter(Boolean); if (!A.length) throw 0;
          z.tur = { S: {}, yan: {}, say: 0, gizli: gizli }; z.pos = ""; z.p = A[0].p; A.forEach(function (x) { z.tur.S[x.v] = 1; delete z.son[x.v]; });
          z.isci.postMessage({ tur: { ev: EV ? 1 : 0, bas: A[0].v, us: z.us, ts: z.ts ? 1 : 0, sus: sure() }, ayc: A.map(function (x) { return { v: x.v, k: x.k, d: x.d || O.durakli(x.y, x.k), dua: x.dua }; }) });   /* sayılan zikir burada bir kere okunur */ z.isci.postMessage({ dinle: 1, basi: 1 }); if (z.ky) z.ky.ac(true); ort(); onden(z, A[0].v);
        });
      },
      sus: kes, goz: function (a) { z.goz = a; ort(); },
      ses: function (t) { try { var c = z.ctx, b = c.currentTime + .02, o = c.createOscillator(), k = c.createGain(); o.type = "sine"; o.frequency.setValueAtTime(t ? 784 : 587, b); k.gain.setValueAtTime(0, b); k.gain.linearRampToValueAtTime(.16, b + .02); k.gain.exponentialRampToValueAtTime(.001, b + .26); o.connect(k); k.connect(c.destination); o.start(b); o.stop(b + .28); } catch (e) {} },
      devam: function () { mikAl(z); return z.ctx.resume(); }, kayit: function (b, once) { kayitD(z, b, once); },
      rapor: function () { return z.rp || ""; }, bitir: function () { if (Z !== z) return 0; kes(); tecKat(z); birak(z); z.bit = true; z.goz = false; raporla(z); ort(); var n = z.sira.length; sakla(z); kal(z); return n; },
      birak: function () { if (Z !== z) return; birak(z); temizle(z); }
    };
  }

  /* ---------- pencere kapanınca: işaretler sayfada, dokununca balon ---------- */
  function kal(z) {
    if (!z.sira.length && !Object.keys(z.T).length) return temizle(z);
    if (Z === z) Z = null; KL = z; kok.classList.remove("ezA"); if (z.tam && !kok.classList.contains("tamS") && window.koTamCevir) koTamCevir(); z.tam = false;
    var n = z.sira.length || Object.keys(z.T).length, d = z.kd = document.createElement("div"); d.id = "ezL"; d.setAttribute("role", "group"); d.setAttribute("aria-label", "Ezber dinlet işaretleri");
    d.innerHTML = '<button type="button" data-i="ac">' + (z.sira.length ? "Hatalarım" : z.us === "t" ? "Tecvid" : "Telaffuz") + " <b>" + n + '</b></button>' + (z.rp ? '<button type="button" data-i="rp">Rapor</button>' : "") + '<button type="button" class="ky" data-i="ky" hidden>' + GON + 'Gönder</button><button type="button" data-i="x" aria-label="İşaretleri kaldır">✕</button>';
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { d.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    d.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("button"); if (!b) return; if (b.dataset.i === "x") { temizle(z); ipucu("İşaretler kaldırıldı"); return; } if (b.dataset.i === "rp") { HPRapor.goster(z.rp); return; } kalSil(z); KL = null; Z = z; ort(); sonuc(z); });
    kayitD(z, d.querySelector(".ky"), function () { balonKapat(z); }); document.body.appendChild(d); document.addEventListener("click", isaretDokun, true); z.zm = setInterval(function () { ort(); if (z.bl && !balonYer(z)) balonKapat(z); }, 1500); ort();
    if (!al("hp_ezber_kal")) { koy("hp_ezber_kal", "1"); ipucu("Renkli yerlere dokununca yanlışınız anlatılır"); }
  }
  function kalSil(z) { clearTimeout(z.kz); balonKapat(z); clearInterval(z.zm); document.removeEventListener("click", isaretDokun, true); if (z.kd) z.kd.remove(); z.kd = null; }
  function isaretDokun(e) {
    var z = KL; if (z && e.defaultPrevented) { clearTimeout(z.kz); z.kz = 0; }   /* iki kez dokunma (sayfa önde yakalar): bekleyen kendi sesi açılmasın */
    if (!z || e.defaultPrevented || e.target.closest(".ezB") || document.querySelector(".perde, .tkrMod, .kutla")) return; var a = e.target.closest("#icerik .ay[data-v]"), k = "", v, i = -1;
    if (a && (!e.target.closest("button,a") || e.target.closest(".zikir"))) { v = anahtar(+a.dataset.v); i = aralik(a).findIndex(function (r) { return [].some.call(r.getClientRects(), function (q) { return e.clientX >= q.left - 3 && e.clientX <= q.right + 3 && e.clientY >= q.top && e.clientY <= q.bottom; }); }); if (i >= 0 && (z.yan[v + "/" + i] || z.T[v + "/" + i])) k = v + "/" + i; }
    if ((z.gd === z.no || z.bl && z.bl.classList.contains("bk")) && !e.target.closest("button,a")) { e.preventDefault(); e.stopPropagation(); return; }   /* sayfa kayarken, kelime büyürken: oka art arda dokunma anlatmayı kesmesin */
    if (!k && i >= 0 && z.KS[v + "/" + i]) return kendi(z, v + "/" + i);
    if (!k) { clearTimeout(z.kz); return balonKapat(z); }   /* boş yere dokunma her zamanki işini görür */
    e.preventDefault(); e.stopPropagation(); balon(z, k);
  }
  /* yanlışı olmayan kelime: kişinin kendi okuyuşu, isterse hocanınki (Kontrol modundaki gibi; 01.01.2027, kullanıcı istedi). Dokunuş sayfaya da gider; iki kez dokunmak (tam sayfa) bozulmasın diye az beklenir */
  function kendi(z, k) {
    if (z.kz) { clearTimeout(z.kz); z.kz = 0; return; } balonKapat(z);
    z.kz = setTimeout(function () {
      z.kz = 0; if (KL !== z || z.bl || !kelimeYer(k) || document.querySelector(".perde")) return; var x = k.split("/"), a = z.SY[x[0]], b = document.createElement("div"); if (!a) return;
      b.className = "ezB kn"; b._k = k; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Okuyuşunuz"); b.innerHTML = '<button type="button" class="kp" aria-label="Kapat">✕</button><p class="k" lang="ar" dir="rtl">' + esc(a.W[+x[1]]) + '</p><p>Bu kelimede yanlış çıkmadı.</p><p class="hy" role="status"></p><div><button type="button" data-i="ke"></button><button type="button" data-i="ho"' + (sesli(a) ? "" : " hidden") + "></button></div>";
      var B = b.querySelectorAll("[data-i]"), hy = b.querySelector(".hy"), AD = ["Kendi sesim", "Hocadan dinle"], ciz = function (i) { [].forEach.call(B, function (c, n) { c.classList.toggle("cal", n === i); c.innerHTML = (n === i ? DUR + "Durdur" : OYNAT + AD[n]); }); };
      var cal = function (i) { var no = ++z.no; z.se.pause(); z.hs.forEach(function (a) { a.pause(); }); hy.textContent = ""; ciz(i); (i ? hocaCal(z, x[0], +x[1], +x[1], no) : calUrl(z, z.se, z.KU[k] = z.KU[k] || sesUrl(z, z.KS[k]), no)).then(function (c) { if (no !== z.no || z.bl !== b) return; ciz(-1); if (!c) { hy.textContent = "Ses açılamadı." + (i ? " İnternetinizi denetleyin." : ""); balonYer(z); } }); };
      ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
      b.addEventListener("click", function (e) { e.stopPropagation(); var c = e.target.closest("button"), i = [].indexOf.call(B, c); if (!c) return; if (i < 0) return balonKapat(z); if (c.classList.contains("cal")) { z.no++; z.se.pause(); z.hs.forEach(function (a) { a.pause(); }); ciz(-1); } else cal(i); });
      document.body.appendChild(b); z.bl = b; if (z.kd) z.kd.classList.add("ac"); if (!balonYer(z)) return balonKapat(z); cal(0);
    }, 360);
  }
  function kelimeYer(k) { var x = k.split("/"), e = ayEl(x[0]), r = e && aralik(e)[+x[1]], q = r && r.getBoundingClientRect(); return q && q.height ? q : null; }
  function balonKapat(z, kal) { z.no++; var kc = kal ? Promise.resolve() : kucult(z); if (!z.bl) return kc; if (z.tk) z.tk.kapat(); z.tk = null; z.se.pause(); z.hs.forEach(function (a) { a.pause(); }); var tk = z.bl._h; z.bl.remove(); z.bl = null; if (tk) ort(); if (z.kd) z.kd.classList.remove("ac"); return kc; }
  /* anlatılan kelime yerinden büyür, tarif bitince yerine döner (31.12.2026, kullanıcı istedi). Büyüten parça okuyus.js'te, Kontrol moduyla ortak */
  function buyut(z, k, H) {
    if (!O.buyutec) return Promise.resolve(); var x = k.split("/"), a = z.SY[x[0]], b = z.bl;
    z.by = z.by || O.buyutec({ ust: function () { return z.bl && z.bl._us ? z.bl.offsetHeight + 22 : kok.classList.contains("tamS") ? 8 : (window.koUst ? koUst() : 100) + 6; }, alt: function () { return innerHeight - (z.bl && !z.bl._us ? z.bl.offsetHeight + 22 : 8); } });
    b._us = yon(b, kelimeYer(k)); var y = z.yan[k], r = y ? y.tur === "hatir" ? 3 : 1 : 2, L = r === 3 ? [] : H, html = O.harfHtmlU(a.W[+x[1]], a.k[+x[1]], L, function () { return r; }); if (!L.length) html = '<i class="rk r' + r + '">' + html + "</i>";   /* yeri belli olmayan yanlış bütünüyle kırmızı, hatırlatma turuncu */ return Promise.resolve(z.by.ac(k, html, function () { var e = ayEl(x[0]); return e && aralik(e)[+x[1]]; })).then(function () { if (z.bl === b) z.buy = k; });
  }
  function kucult(z) { z.buy = ""; return Promise.resolve(z.by && z.by.kapat()); }
  function yon(b, q) { var h = b.offsetHeight + 20, g = Math.min(200, q.height * 3) / 2, o = q.top + q.height / 2; return o + g + h > innerHeight && (o - g - h > 0 || o > innerHeight / 2); }   /* balon üstte mi: büyüyen kelimeyle birlikte nereye sığarsa */
  /* kelimenin altında, yer yoksa üstünde; sayfayla birlikte kayar. Kelime ekranda değilse false */
  function balonYer(z) {
    var b = z.bl, q = kelimeYer(b._k); if (!q || q.bottom < 0 || q.top > innerHeight) return false; var g = document.documentElement.clientWidth, w = b.offsetWidth, h = b.offsetHeight, o = q.left + q.width / 2, x = Math.max(8, Math.min(g - w - 8, o - w / 2)), alt = q.bottom + 12 + h <= innerHeight - 8, ust = q.top - 12 - h > 8, us = b._us ? ust || !alt : !alt && ust;
    if (z.buy) { us = b._us; var e = document.getElementById("kmByk"); if (e) q = e.getBoundingClientRect(); }
    b.classList.toggle("us", us); b.style.left = x + scrollX + "px"; b.style.top = (us ? q.top - 12 - h : q.bottom + 12) + scrollY + "px"; b.style.setProperty("--ok", Math.max(18, Math.min(w - 18, o - x)) + "px"); return true;
  }
  /* oklarla gezilen yerler, sayfadaki sırayla: takılınan yerdeyse takılınanlar, tecvid yerindeyse tecvid yerleri */
  function komsular(z, k) { return Object.keys(z.yan[k] ? z.yan : z.T).filter(function (q) { return q === k || (z.yan[k] || !z.yan[q]) && kelimeYer(q); }).sort(function (a, b) { return noOf(a.split("/")[0]) - noOf(b.split("/")[0]) || a.split("/")[1] - b.split("/")[1]; }); }
  /* bir kelimede birden çok hata: kelimedeki sırayla, her adımda yalnız biri işaretlenip anlatılır (31.12.2026, kullanıcı istedi). Tek hatada ya da yeri belli olmayanda [null] */
  function hatalar(z, k) { var y = z.yan[k], L = y ? y.tur === "harf" && y.H || [] : z.T[k] || []; return L.length > 1 ? L.slice().sort(function (a, b) { return a.y - b.y || 0; }) : [null]; }
  function tekHata(y, h) { return h ? Object.assign({}, y, { h: h, H: [h] }) : y; }
  function balonGit(z, k, T, n, sz) {   /* önce büyüyen kelime yerine döner, sonra sayfa bu kelimeye kayar; tam sayfada sayfa bozulmasın diye sayfanın başına. T: "Hepsini sesli anlat" gezintisi { L: yerler } · n: kelimedeki kaçıncı hata, -1 sonuncusu · sz: ses çalmadan. Aynı kelimenin öbür hatasında kelime büyük kalır */
    var ayni = !!z.bl && z.bl._k === k, kc = balonKapat(z, ayni), no = z.gd = z.no, dur = function () { return no !== z.no || KL !== z; }, git = function (t) { if (Math.abs(t) > 4) scrollTo({ top: Math.max(0, scrollY + t), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" }); };
    return kc.then(function () {
      var q = kelimeYer(k), ust = window.koUst ? koUst() : 100, g; if (dur() || !q || ayni) return; g = Math.min(200, q.height * 3) / 2 - q.height / 2;
      if (kok.classList.contains("tamS")) git(ayEl(k.split("/")[0]).closest(".sayfa").getBoundingClientRect().top); else if (q.top - g < ust || q.bottom + g > innerHeight - 310) git(q.top - g - ust - 14);
      return new Promise(function (ok) { var y = scrollY, n = 0, t = 0, iv = setInterval(function () { n = Math.abs(scrollY - y) < 1 ? n + 1 : 0; y = scrollY; if (n > 2 || ++t > 40 || dur()) { clearInterval(iv); ok(); } }, 40); });
    }).then(function () { var q = !dur() && kelimeYer(k); if (!q) { if (z.gd === no) z.gd = 0; return; } z.gd = 0; if (q.top < 0 || q.bottom > innerHeight) scrollTo({ top: Math.max(0, scrollY + q.top - 160), behavior: "instant" }); balon(z, k, T, n, ayni, sz); });
  }
  /* "Hepsini sesli anlat": yerler sayfada sırayla. Durdurulursa "Devam et" ile o yerden sürer */
  function gezdir(z, L) {
    z.kend = false;
    balonKapat(z); z.pek = 0; var no = z.no; calUrl(z, z.se, KOK + "okuyus/anlat/h/bas.mp3?v=" + V, no).then(function (c) { if (no !== z.no || KL !== z) return; if (!c) return ipucu("Sesli anlatma açılamadı. İnternetinizi denetleyin."); balonGit(z, L[0], { L: L }); });
  }
  /* baloncuktaki "Sesli anlat": bu yerden başlayıp sırayla; boş uyarı denenler geçilir */
  function gezBur(z, k) { var H = komsular(z, k), L = H.filter(function (q) { return gecerli(z, q).length; }), x = L.findIndex(function (q) { return H.indexOf(q) >= H.indexOf(k); }); if (!L.length) { z.kend = false; return balonGit(z, k); } if (x < 1) return gezdir(z, L); z.kend = false; z.pek = 0; balonGit(z, L[x], { L: L }); }
  var SESI = S('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/>');
  function balon(z, k, T0, n, ayni, sz) {   /* sz: ses çalmadan aç; "Kendim bakayım" seçildiyse (z.kend) hepsi öyle açılır, kelime büyük durur, tarif yazıdan okunur */
    balonKapat(z, ayni); var sessiz = !T0 && !!(sz || z.kend), x = k.split("/"), a = z.SY[x[0]], y = z.yan[k], T = z.T[k] || [], i = +x[1], b = document.createElement("div"); if (!a) return;
    var HL = hatalar(z, k), h; if (T0 && gecerli(z, k).length) HL = gecerli(z, k); n = n < 0 ? HL.length - 1 : n || 0; h = b._h = HL[n]; if (h && y) y = tekHata(y, h); else if (h) T = [h]; var kisa = T0 && n < HL.length - 1;   /* kisa: gezintide kendi okuyuşu ve doğrusu kelimenin son hatasından sonra bir kez */
    var H = y ? y.H && y.tur === "harf" ? y.H : [] : T, ne = y ? ({ yanlis: y.cins === "gecis" ? "Burada başka bir yere geçtiniz." + (gecAd(y) ? " " + gecAd(y) + "." : "") : y.cins ? "Burada " + neAd(y).toLocaleLowerCase("tr") + "." : "Bu kelimeyi yanlış okudunuz.", harf: "Bu kelimede harf ya da hareke değişti.", atla: y.cins === "gecis" ? "Burada başka bir yere geçtiniz." + (gecAd(y) ? " " + gecAd(y) + "." : "") : y.cins ? "Burada " + neAd(y).toLocaleLowerCase("tr") + "." : "Burayı atladınız.", hatir: "Burada takıldınız. Öncesiyle birlikte birkaç kere tekrar edin, hafızanızda pekişsin." }[y.h && y.tur === "harf" ? "" : y.tur] || "") + (y.H ? " " + y.H.map(O.acikla).join(" ") : "") : T.map(O.acikla).join(" ");
    b.className = "ezB" + (y && y.tur === "hatir" ? " ha" : ""); b._k = k; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Yanlışın tarifi");
    var KM = T0 ? T0.L : komsular(z, k), kn = KM.indexOf(k), git = function (y) { if (HL[n + y] !== undefined) balonGit(z, k, T0, n + y, sessiz); else balonGit(z, KM[kn + y], T0, y < 0 ? -1 : 0, sessiz); }, okD = function (y, ad) { return '<button type="button" data-git="' + y + '" aria-label="' + ad + ' yer"' + (KM[kn + y] || HL[n + y] ? "" : " disabled") + ">" + (y < 0 ? OKSOL + ad : ad + OKSAG) + "</button>"; };
    b.innerHTML = '<button type="button" class="kp" aria-label="Kapat">✕</button><div class="ikS" role="group" aria-label="Takıldığım yerler"><button type="button" data-y="s"></button><button type="button" data-y="k">' + KITAP + '<span>Kendim bakayım</span></button></div>' + (KM.length > 1 || HL.length > 1 ? '<div class="gz">' + okD(-1, "Önceki") + "<span>" + (kn + 1) + " / " + KM.length + (h ? "<small>" + (hatalar(z, k).indexOf(h) + 1) + ". hata</small>" : "") + "</span>" + okD(1, "Sonraki") + "</div>" : "") + '<p class="k" lang="ar" dir="rtl">' + (i ? esc(a.W[i - 1]) + " " : "") + O.harfU(a.W[i], a.k[i], H) + "</p><p>" + ne + '</p><p class="hy" role="status"></p><div><button type="button" data-i="an">' + YENI + 'Yeniden dinle</button><button type="button" data-i="ho"' + (sesli(a) ? "" : " hidden") + ">" + (y && y.tur === "hatir" ? "Öncesiyle" : "Doğrusu") + "</button>" + (window.MediaRecorder && O.tekrarYeri ? '<button type="button" data-i="tek"></button>' : "") + "</div>" +
      /* liste açılmadan, yanlışın kendi penceresinde de işaretlenir (kullanıcı istedi, 02.01.2027: "doğru yanlış tercihi yok") */
      (yetkili() && (!y || y.tur !== "hatir") ? '<div class="isB"><button type="button" data-c="d">✓ Doğru uyarı</button><button type="button" data-c="y">✗ Yanlış uyarı</button></div><p class="isG" role="status" hidden></p>' : "");
    var isC = function (t) {
      var v = isr()[isrAd(z, k, h)] || {}, g = b.querySelector(".isG"), m = isrBek().length; if (!g) return; [].forEach.call(b.querySelectorAll("[data-c]"), function (q) { q.setAttribute("aria-pressed", q.dataset.c === v.c); });
      g.hidden = !t && !m; g.innerHTML = t || (m ? '<button type="button" data-gon="1">İşaretleri ' + (YON ? "Claude'a" : "yöneticiye") + " gönder (" + m + ")</button>" : ""); if (z.bl === b) balonYer(z);
    }; isC();
    var tk = z.tk = tekrarci(z), hy = b.querySelector(".hy"), B = b.querySelectorAll("[data-i]"), tb = b.querySelector("[data-i=tek]"), sec = function (i) { [].forEach.call(B, function (x) { x.classList.toggle("cal", x.dataset.i === i); }); B[0].innerHTML = i === "an" ? DUR + "Durdur" : YENI + (T0 && i !== "son" ? "Devam et" : sessiz ? "Tarifi dinle" : "Yeniden dinle"); segC(i); if (i !== "an" && z.buy && !sessiz) { kucult(z); balonYer(z); } };
    var SG = b.querySelectorAll(".ikS button"), segC = function (i) { var c = !!T0 && i !== "son" && i !== ""; SG[0].innerHTML = c ? DUR + "<span>Durdur</span>" : SESI + "<span>Sesli anlat</span>"; SG[0].setAttribute("aria-pressed", c); SG[1].setAttribute("aria-pressed", !T0 && !!z.kend); };
    var ui = { yaz: function (t, c, yeni) { hy.className = "hy" + (c ? " " + c : ""); hy.innerHTML = t + (yeni ? ' <button type="button" data-yeni="' + yeni + '">Yeni okuyuşumu dinle</button>' : ""); balonYer(z); },
      tus: function (d) { if (!tb) return; tb.classList.toggle("ky", d === 1); tb.disabled = d === 2; tb.innerHTML = (d === 1 ? DUR : MIK) + (d === 1 ? "Bitti" : "Tekrar"); }, sonuc: function () {} };
    ui.tus(0); var cal = function (i) {
      var no = tk.sus(); z.se.pause(); z.hs.forEach(function (a) { a.pause(); }); ui.yaz(""); sec(i);
      if (i === "an") b.classList.add("bk"); (i === "ho" ? (y && y.tur === "hatir" ? bagla : hocaYer)(z, k, no) : buyut(z, k, H).then(function () { if (z.bl !== b) return; balonYer(z); void b.offsetTop; b.classList.remove("bk"); return no !== z.no ? null : anlat(z, z.se, no, null, null, y || { k: k, tur: "tel", L: T, ses: z.TS[k] }, kisa); })).then(function (c) {
        if (no !== z.no) return; if (c === false) { sec(""); return ui.yaz("Ses açılamadı. İnternetinizi denetleyin.", "kotu"); } if (i !== "an" || !T0) return sec("");
        if (HL[n + 1] || KM[kn + 1]) return bekle(300).then(function () { if (no === z.no) git(1); });
        sec("son"); T0 = null; calUrl(z, z.se, KOK + "okuyus/anlat/h/son.mp3?v=" + V, no);
      });
    };
    ["touchstart", "touchmove", "touchend", "pointerdown"].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); }, { passive: true }); });
    b.addEventListener("click", function (e) {
      e.stopPropagation(); var c = e.target.closest("button"); if (!c) return; if (c.className === "kp") return balonKapat(z);
      if (c.dataset.git) return git(+c.dataset.git);
      if (c.dataset.c) { isrKoy(z, k, h, function (v) { v.c = v.c === c.dataset.c ? "" : c.dataset.c; }); return isC(); }
      if (c.dataset.gon) { c.disabled = true; c.textContent = "Gönderiliyor…"; return isrYolla().then(function (r) { isC(r === true ? YON ? "✓ Claude'a iletiliyor." : "✓ İsminizle yöneticiye gönderildi." : r ? esc(r) : "Gönderilemedi, telefonunuzda duruyor."); if (r !== true) setTimeout(function () { if (b.isConnected) isC(); }, 4000); }); }
      if (c.dataset.y === "k") { z.kend = true; return balonGit(z, k, null, n, 1); } if (c.dataset.y === "s" && !(T0 && B[0].classList.contains("cal"))) { return T0 ? cal("an") : gezBur(z, k); } if (c.dataset.y) c = B[0];
      var ay = c.classList.contains("cal"); if (c.dataset.i && c.dataset.i !== "tek" && !ay) return cal(c.dataset.i);
      z.se.pause(); z.hs.forEach(function (a) { a.pause(); }); sec(""); if (ay) tk.sus(); else if (c.dataset.yeni) tk.cal(c.dataset.yeni); else tk.oku(k, ui);
    });
    document.body.appendChild(b); z.bl = b; if (h) ort(); if (z.kd) z.kd.classList.add("ac"); if (!balonYer(z)) return balonKapat(z); if (!sessiz) return cal("an");
    sec(""); b.classList.add("bk"); buyut(z, k, H).then(function () { if (z.bl !== b) return; balonYer(z); void b.offsetTop; b.classList.remove("bk"); });
  }

  /* takılınan yerleri sesle anlatma (30.12.2026, kullanıcı istedi): sûre ve kaçıncı ayet, ne olduğu, "siz böyle okudunuz" diye kendi sesi, doğrusu hocadan. Hatırlatılan yerler de anlatılır (31.12.2026, kullanıcı istedi); "Yanlış" (boş uyarı) denenler geçilir (sar). Sesler: anlat/ (harf cümleleri okuyuş kontrolüyle ortak, liste.json), anlat/h/ (hafız modunun; a5: "Beşinci ayet", s1: "Fâtiha sûresi"). Baştaki cümle açılmazsa false döner */
  var SESLI = "🔊 Hepsini sesli anlat";
  function anlat(z, el, no, sar, sec, tek, kisa) {   /* tek: balondaki tek yer; sûre ve ayet söylenmez */
    var K = KOK + "okuyus/anlat/", dur = function () { return no !== z.no; }, liste = null, sure = "";
    var cal = function (url) { return calUrl(z, el, url, no); };
    var h = function (k) { return cal(K + "h/" + k + ".mp3?v=" + V); }, sirayla = function (L, f) { return L.reduce(function (s, x) { return s.then(function () { return dur() ? null : f(x); }); }, Promise.resolve()); };
    var ilk = function (t) { var c = t.charAt(0); return c === "ا" ? "َ" : c === "ۥ" ? "ُ" : c === "ۦ" ? "ِ" : c; };
    var cumle = function (k) { return liste[k] == null ? null : cal(K + liste[k] + ".mp3?v=" + V); };
    var ne = function (y) {
      var q = y.h; if (y.tur === "hatir") return h("takil"); if (y.tur === "tel") return sirayla([].concat.apply([], y.L.map(O.cumleler)), cumle); if (y.cins === "gecis") return h("gecis"); if (y.cins === "ayet") return h(y.kac > 1 || EV ? "atlac" : "ayet"); if (y.cins === "son") return h(EV ? "atlac" : "ayson"); if (y.tur === "atla" || y.cins) return h(y.kac > 1 || y.son && y.son !== y.k ? "atlac" : "atla"); if (y.tur !== "harf" || !q || !liste) return h("yanlis");
      if (q.sv > 1) return sirayla(O.cumleler(q), cumle);
      return sirayla(q.tur === "harf-" ? ["y-" + ilk(q.ol)] : q.tur === "harf+" ? ["f-" + ilk(q.du)] : ["o-" + ilk(q.ol), "d-" + ilk(q.du)], cumle);
    };
    var al = fetch(K + "liste.json?v=" + V).then(function (r) { return r.json(); }).then(function (l) { liste = l; }).catch(function () {});
    var siz = function (y) { return dur() || !liste || !y.ses ? Promise.resolve() : cal(K + liste.siz + ".mp3?v=" + V).then(function () { return dur() ? null : cal(y.ses); }).then(function () { return bekle(250); }); };
    var dogru = function (y) { if (!sesli(z.SY[y.k.split("/")[0]])) return bekle(300).then(function () { return true; }); return (dur() || !liste ? Promise.resolve() : cal(K + liste.boyle + ".mp3?v=" + V)).then(function () { return dur() ? null : hocaYer(z, y.k, no); }); };
    var pek = function (y) { return bagla(z, y.k, no).then(function (c) { return dur() ? null : bekle(300).then(function () { if (dur()) return; z.pek = (z.pek || 0) + 1; return h(z.pek > 1 ? "pek2" : "pek"); }); }); };   /* hatırlatılan yer: önceki kelimelerle okunur, tekrar tavsiye edilir (31.12.2026, kullanıcı istedi) */
    if (tek) return al.then(function () { return liste ? ne(tek) : false; }).then(function (c) { return c === false && !dur() ? false : kisa ? true : tek.tur === "hatir" ? pek(tek) : siz(tek).then(function () { return dogru(tek); }); });
    return h("bas").then(function (c) {
      if (!c) return dur() ? null : false;
      return al.then(function () { return sirayla(z.sira.filter(sar), function (y) {
        var x = y.k.split("/"), a = z.SY[x[0]]; if (!a) return; var v = (EV ? a.dua ? "" : a.ay : x[0]).split(":"), G = gecerli(z, y.k); sec(y.k, G[0]);
        return bekle(350).then(function () { if (!dur() && v[1] && sure !== v[0]) { sure = v[0]; return h("s" + v[0]); } }).then(function () { return dur() || !v[1] ? null : h("a" + v[1]); }).then(function () { return sirayla(G, function (q) { sec(y.k, q); return ne(tekHata(y, q)); }); })
          .then(function () { return y.tur === "hatir" ? pek(y) : siz(y).then(function () { return dogru(y); }); });
      }); }).then(function () { sec(""); return dur() ? null : h("son"); }).then(function () { return true; });
    });
  }

  /* ---------- pencereler ---------- */
  var KASET = S('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.500" fill="currentColor"/>');   /* okumamod.js ile aynı */
  /* yalnız hafız modunu ilgilendirir: okuyuş seçiminde durur, Ayarlar → Hafız modu'nda da vardır (31.12.2026, kullanıcı istedi; ayarlar.js: SURE aynı liste) */
  var SURE = [2, 3, 5, 8, 0];
  function sureler() { var s = sure(); return '<div class="ss" role="group" aria-label="Durunca hatırlatma"><span>Durunca hatırlat:</span>' + SURE.map(function (n) { return '<button type="button" data-s="' + n + '" aria-pressed="' + (n === s) + '">' + (n ? n + " sn" : "Kapalı") + "</button>"; }).join("") + "</div>"; }
  function sureBagla(p) { p.addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; koy("hp_ezber_sus", b.dataset.s); [].forEach.call(p.querySelectorAll("[data-s]"), function (x) { x.setAttribute("aria-pressed", x === b); }); }); }
  function ilk(e, sonra) {
    okuyusAl().then(function () {
      var p = perde('<button type="button" class="kp" aria-label="Kapat">✕</button><h3>Ezber dinlet</h3><p>Sayfanın yazısı kapanır. Siz ezberden okudukça açılır. Yanlış ya da atlanan kelimede bip çalar, hoca doğrusunu okur; siz oradan devam edersiniz. Durup kalırsanız sıradaki iki kelime okunur; yine durursanız dört kelime. Tertil okuyuşta tecvid hatasında da kısa bir bip çalar.' + (kaynak() ? "" : " Bu bölümün hoca kaydı yoktur; doğrusu ve hatırlatma yalnız yazıyla gösterilir.") + "</p>" + sureler() +
        "<p>" + O.UYARI + '</p><p lang="ar" dir="rtl">' + O.UYARI_AR + "</p><p>Okuyuşunuz telefonunuzda kaydedilir, 30 gün durur. Siz göndermedikçe telefonunuzdan çıkmaz. " + (al("hp_okuyus_bil") ? "" : "İlk kullanımda 38 MB iner.") + '</p><button type="button" class="an">' + MIK + "Devam et</button>", "Ezber dinlet");
      sureBagla(p); p.querySelector(".an").onclick = function () { koy("hp_ezber_bil", "1"); p.remove(); if (sonra) sonra(); else basla(e); };
    }, ipucu);
  }
  /* seçim penceresinin altı: iki düğme yan yana, öbür seçenekler gibi belirgin (1.1.2027, kullanıcı istedi: "önemsiz detay gibi duruyor") */
  function altlar(eski) {
    var R = window.HPRapor && HPRapor.say(), d = function (i, y, c) { return '<button type="button" data-i="' + i + '"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + c + "</svg><span>" + y + "</span></button>"; };
    return eski || R ? '<div class="altD">' + (eski ? d("k", "Önceki kayıtlar", '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>') : "") + (R ? d("r", "Raporlarım", '<path d="M4 20h16M7 16.5v-5M12 16.5v-10M17 16.5v-7.5"/>') : "") + "</div>" : "";
  }
  function sec(obur, eski, sade) {   /* sade: sade kayıt (seskayit.js) · eski: önceki ses kayıtlarının listesini açar (seskayit.js), kayıt yoksa null */
    var ezM = window.koEzberle && koEzberle.var();
    var L = [{ i: "o", tn: "kontrol", s: KITAP, ad: "Okuyuşu düzelt", il: "Tashîh-i hurûf", alt: "Yazıya bakarak", k: "k", f: function () { if (KL) temizle(KL); obur(); } }, { i: "e", tn: "hafiz", s: MIK, ad: "Ezber dinlet", il: "Arz", alt: "Ezberden, yazı kapalı", k: "h", f: function () { basla(null); } }, ezM && { i: "z", tn: "ezber", s: TEKRAR, ad: "Ezber yap", il: "Telkin", alt: "Hocayla tekrar ederek", f: function () { koEzberle.ac(null); } }, sade && { i: "s", tn: "kayit", s: KASET, kc: 1, ad: "Ses kaydet", f: sade }, eski && { i: "k", f: eski }, { i: "r", f: function () { HPRapor.ac(); } }].filter(Boolean);
    var p = perde('<button type="button" class="kp" aria-label="Kapat">✕</button><h3>Nasıl okuyacaksınız?</h3>' + kareler(L.filter(function (m) { return m.ad; })) + altlar(eski), "Okuma seçimi"); p.classList.add("secP"); kareBagla(p, L);
  }

  var st = document.createElement("style");
  st.textContent = "::highlight(ezG){color:transparent;text-shadow:none;background-color:rgba(160,140,90,.13)}::highlight(ezY){background-color:rgba(214,60,45,.3)}::highlight(ezN){background-color:rgba(214,60,45,.55)}::highlight(ezH){background-color:rgba(226,160,30,.38)}::highlight(ezT){text-decoration:underline;text-decoration-color:#2f7fb8;text-decoration-thickness:3px}" +
    "#ezK{--z:#fbf0d6;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(10px + env(safe-area-inset-bottom));z-index:19;box-sizing:border-box;width:min(430px,calc(100vw - 16px));padding:8px 8px 6px;border-radius:20px;border:1.5px solid #d9ad3f;background:var(--z);color:#245e4a;box-shadow:0 4px 16px rgba(0,0,0,.3);font:700 1rem/1.3 system-ui,sans-serif;direction:ltr;touch-action:none}:root[data-theme=dark] #ezK{--z:#36493a;color:#f3e3b5}" +
    "#ezK .kl{margin:-2px 4px 8px;text-align:center;font:400 1.9rem/1.75 KuranYazi,serif;color:#1d2a24;overflow-wrap:anywhere}#ezK .kl u{text-decoration:none;color:#b8321f}#ezK .kl[hidden]{display:none}:root[data-theme=dark] #ezK .kl{color:#fff6dc}:root[data-theme=dark] #ezK .kl u{color:#ffab9c}#ezK .yz{margin:2px 6px 8px;text-align:center;min-height:1.3em}#ezK .yz.kotu{color:#b8321f}:root[data-theme=dark] #ezK .yz.kotu{color:#ffab9c}#ezK .sr{display:flex;gap:6px}#ezK button{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:5px;min-width:44px;height:46px;padding:0 8px;border:0;border-radius:14px;background:rgba(36,94,74,.13);color:inherit;font:700 .92rem/1 system-ui,sans-serif;cursor:pointer}#ezK button svg{flex:none;width:20px;height:20px}:root[data-theme=dark] #ezK button{background:rgba(255,255,255,.14)}#ezK [data-i=dur]{flex:0 0 46px;padding:0}#ezK .bi{background:#c9a24a!important;color:#1d2a24}#ezK small{display:block;margin-top:6px;text-align:center;font-weight:500;font-size:.7rem;opacity:.85}@media(max-width:350px){#ezK button svg{display:none}#ezK [data-i=dur] svg{display:block}}" +
    "html.ezA #okKon{display:none}.ezP .kutu{position:relative;font-family:system-ui,sans-serif;border-top:2px solid #d9ad3f}.ezP h3{margin:6px 44px 10px;text-align:center;font-weight:800}.ezP p{margin:0 4px 10px;line-height:1.45;text-align:center}.ezP p[lang=ar],.ezP b[lang=ar]{font-family:KuranYazi,serif;font-weight:400}.ezP .kp{position:absolute;top:10px;right:10px;width:42px;height:42px;border:1.5px solid var(--line);border-radius:50%;background:var(--card);color:inherit;font-size:1rem;cursor:pointer}" +
    /* seçenekler: açık zeminde koyu, iri yazı (31.12.2026, kullanıcı: “yazılar gözükmüyor”); pencere açıkken kenardaki düğmeler yazının üstüne binmesin */
    ".ezP [hidden]{display:none!important}.ezP.secP .kutu{max-height:calc(100vh - 8px);max-height:calc(100dvh - 8px)}.ezP .altD{display:flex;gap:10px;margin:0}.ezP .kutu .md.kt,.ezP .kutu .an.kt{background:#e4efe3;border-color:#cfa23a}.ezP .kutu .md .an.kt{background:none}.ezP .kt .ok3 button:not([aria-pressed=true]){background:#fff}:root[data-theme=dark] .ezP .kutu .md.kt,:root[data-theme=dark] .ezP .kutu .an.kt{background:#1b4538;border-color:#d9ad3f}:root[data-theme=dark] .ezP .kutu .md .an.kt{background:none}:root[data-theme=dark] .ezP .kt .ok3 button:not([aria-pressed=true]){background:#10241d}@media(max-height:960px){.ezP.secP .kutu{padding-top:8px;padding-bottom:calc(10px + env(safe-area-inset-bottom))}.ezP.secP h3{margin:8px 44px 12px}.ezP.secP .kp{top:5px}.ezP.secP .kutu>.an,.ezP.secP .md{margin-bottom:8px}.ezP.secP .an.ok{min-height:0;padding-top:7px;padding-bottom:7px}.ezP.secP .an.ok small{margin-top:1px;line-height:1.3}.ezP.secP .ok3 button{min-height:44px}.ezP.secP .ua{margin-top:5px;margin-bottom:5px;line-height:1.3}.ezP.secP .hy{min-height:44px;padding-top:2px;padding-bottom:2px}.ezP.secP .altD button{min-height:50px}}.ezP .altD button{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:9px;min-height:58px;padding:6px 10px;border:2px solid #d9ad3f;border-radius:16px;background:#fbf0d6;color:#17493a;font:800 1.02rem/1.2 system-ui,sans-serif;text-align:left;cursor:pointer}.ezP .altD svg{flex:none}:root[data-theme=dark] .ezP .altD button{background:#364a3a;color:#ffd766}.ezP .an{display:flex;align-items:center;justify-content:center;gap:12px;width:100%;min-height:56px;margin:0 0 10px;padding:8px 14px;border:2px solid #d9ad3f;border-radius:16px;background:#c9a24a;color:#1d2a24;font:800 1.08rem/1.25 system-ui,sans-serif;cursor:pointer}.ezP .an.iki{background:var(--dB);color:var(--dY)}.ezP .esk{display:block;width:100%;min-height:46px;border:0;background:none;color:inherit;font:700 1rem/1.2 system-ui,sans-serif;text-decoration:underline;cursor:pointer}.ezP .an.ok{background:#fff;color:#12211a;gap:10px;padding:12px 12px 12px 16px;font-size:1.32rem}.ezP .an.ok span{color:#17493a}.ezP .an.ok b{display:block;margin-top:3px;color:#12211a;font-weight:700;font-size:1.06rem;line-height:1.35}.ezP .an.ok small{margin-top:3px;color:#12211a;font-weight:500;font-size:1.04rem;line-height:1.4}.ezP .an.ok .ok{width:22px;height:22px;fill:none;stroke:#a8801f;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.ezP .an.ok.sc{background:#fbf0d6;border-width:3px}.ezP .ts{display:flex;align-items:center;gap:12px;min-height:50px;margin:0 14px;padding:4px 2px;border-top:1.5px solid rgba(217,173,63,.5);font:700 1.04rem/1.35 system-ui,sans-serif;cursor:pointer}.ezP .ts input{flex:none;width:24px;height:24px;margin:0;accent-color:#245e4a}.ezP .an.ok~.ne{color:inherit;font-size:.98rem}:root[data-theme=dark] .ezP .an.ok{background:#14211c;color:#fff}:root[data-theme=dark] .ezP .an.ok span{color:#ffd766}:root[data-theme=dark] .ezP .an.ok b,:root[data-theme=dark] .ezP .an.ok small{color:#fff}:root[data-theme=dark] .ezP .an.ok.sc{background:#36493a}.ezP .md{margin:0 0 10px;border:2px solid #d9ad3f;border-radius:16px;background:#fff;color:#12211a;overflow:hidden}:root[data-theme=dark] .ezP .md{background:#14211c;color:#fff}.ezP .an.ok{padding:10px 12px 10px 14px}.ezP .md .an.ok{margin:0;border:0;border-radius:0;background:none;padding-bottom:8px}.ezP .an.ok small{font-size:.96rem;line-height:1.3}.ezP .an.ok i{display:block;color:#7a5606;font:italic 700 1rem/1.3 system-ui,sans-serif}:root[data-theme=dark] .ezP .an.ok i{color:#f0cf85}.ezP .kutu .an.kc{width:max-content;min-height:46px;margin:2px auto 10px;padding:0 22px;gap:8px;border-radius:23px;background:#fff;color:#17493a;font-size:1.04rem}:root[data-theme=dark] .ezP .kutu .an.kc{background:#14211c;color:#ffd766}.ezP .bsl{flex:none;display:flex;align-items:center;min-height:40px;padding:0 12px 0 14px;border-radius:20px;background:#245e4a;color:#fff;font:800 .98rem/1 system-ui,sans-serif}:root[data-theme=dark] .ezP .bsl{background:#ffd766;color:#12211a}.ezP .ok3{display:flex;gap:7px;padding:0 12px}.ezP .ok3 button{flex:1 1 auto;min-height:46px;padding:4px;border:1.5px solid #d9ad3f;border-radius:13px;background:transparent;color:inherit;font:700 1rem/1.1 system-ui,sans-serif;white-space:nowrap;cursor:pointer}.ezP .ok3 i{font-style:normal;font-size:.86em}.ezP .ok3 [aria-pressed=true]{background:#c9a24a;color:#1d2a24;font-weight:800}.ezP .ok3 [aria-pressed=true]::before{content:'✓ '}.ezP .md .ua{margin:7px 14px 10px;text-align:left;font-size:.94rem;line-height:1.35}.ezP .hy{display:flex;align-items:center;justify-content:space-between;width:calc(100% - 28px);min-height:44px;margin:0 14px;padding:0;border:0;border-top:1.5px solid rgba(217,173,63,.5);background:none;color:inherit;font:600 .94rem/1.2 system-ui,sans-serif;cursor:pointer}.ezP .hy u{font-weight:700}.ezP .hd .ss{margin:2px 8px 8px}.ezP .hd .ss span{display:none}html:has(.ezP) #hpTl,html:has(.ezP) #hpSes{display:none!important}.ezP .an span{flex:1;text-align:left}.ezP .an small{display:block;margin-top:2px;font-weight:600;font-size:.86rem}.ezP .an svg{flex:none}" +
    ".ezP .ss{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:5px;margin:4px 0 12px;font-weight:600;font-size:.88rem}.ezP .ss span{flex:1 0 100%;text-align:center}.ezP .ss button{min-height:42px;padding:0 9px;border:1.5px solid #d9ad3f;border-radius:21px;background:transparent;color:inherit;font:700 .92rem/1 system-ui,sans-serif;cursor:pointer}.ezP .ss [aria-pressed=true]{background:#c9a24a;color:#1d2a24}" +
    ".ezP ul{list-style:none;margin:0 0 10px;padding:0}.ezP li{display:flex;flex-wrap:wrap;margin:0 0 8px;border:1.5px solid var(--line);border-radius:14px}.ezP li>button{display:flex;align-items:center;gap:10px;flex:1 1 0;min-width:0;margin:0;padding:8px 6px 8px 12px;border:0;border-radius:14px;background:transparent;color:inherit;text-align:left;cursor:pointer;font:600 .92rem/1.35 system-ui,sans-serif}.ezP li b[lang]{order:2;margin-left:auto;font-size:1.5rem;line-height:1.7;text-align:right}.ezP li u{text-decoration:none;background:rgba(214,60,45,.22);border-radius:6px;padding:0 3px}.ezP li u.hf{padding:0;border-radius:3px;background:rgba(214,60,45,.42)}.ezP li.yn>button{opacity:.55}.ezP li .tk{flex:0 0 58px;flex-direction:column;justify-content:center;gap:3px;margin:7px 8px 7px 0;padding:4px 0;min-height:56px;border:1.5px solid #d9ad3f;background:rgba(217,173,63,.16)}.ezP .tk i{font:700 .74rem/1 system-ui,sans-serif}.ezP li .tk svg{order:0;width:22px;height:22px;color:inherit}.ezP li .tk.ky{background:#b8321f;border-color:#b8321f;color:#fff}.ezP li .tk:disabled{opacity:.5}.ezP li.dz .tk{background:#2c7a52;border-color:#2c7a52;color:#fff}.ezP li.dz .tk.ky{background:#b8321f;border-color:#b8321f}.ezP li .td{flex:1 0 100%;box-sizing:border-box;margin:0;padding:0 12px 9px;text-align:left;font:600 .95rem/1.45 system-ui,sans-serif}.ezP .td[hidden]{display:none}.ezP .td.iyi{color:#1f6b45}.ezP .td.kotu{color:#a62d1b}:root[data-theme=dark] .ezP .td.iyi{color:#9fdcb8}:root[data-theme=dark] .ezP .td.kotu{color:#ffab9c}.ezP .td b[lang=ar]{font-size:1.35rem}.ezP .td button{display:block;min-height:44px;margin:4px 0 0;padding:0 14px;border:1.5px solid var(--line);border-radius:12px;background:transparent;color:var(--ink,inherit);font:700 .9rem/1 system-ui,sans-serif;cursor:pointer}.ezP .is{flex:1 0 100%;box-sizing:border-box;display:flex;gap:6px;padding:0 8px 8px}.ezP .is button{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:4px;min-width:0;height:44px;padding:0 6px;border:1.5px solid var(--line);border-radius:12px;background:transparent;color:inherit;font:700 .88rem/1 system-ui,sans-serif;white-space:nowrap;cursor:pointer}.ezP .is svg{order:0;width:17px;height:17px}.ezP .is .kl{flex:0 0 46px;padding:0}.ezP .is .kl svg{width:21px;height:21px;color:inherit}.ezP .is [aria-pressed=true],.ezP .is .dolu{border-color:#d9ad3f;background:#c9a24a;color:#1d2a24}.ezP li textarea{display:block;box-sizing:border-box;width:calc(100% - 16px);margin:0 8px 8px;padding:9px 11px;border:1.5px solid #d9ad3f;border-radius:12px;background:var(--card);color:inherit;font:500 1rem/1.4 system-ui,sans-serif;resize:none}.ezP li textarea[hidden]{display:none}.ezP .ne{font-size:.88rem;color:var(--soft)}.ezP li.cal{border-color:#d9ad3f;box-shadow:0 0 0 2px #d9ad3f inset;background:rgba(217,173,63,.16)}.ezP li.ha u{background:rgba(226,160,30,.34)}.ezP li.tc u,.ezP li.tc u.hf{background:none;border-bottom:3px solid #2f7fb8;border-radius:0}.ezP li small{display:block;font-weight:500;color:inherit}.ezP li svg{order:3;flex:none;width:20px;height:20px;color:#a8801f}.ezP summary{padding:11px 4px;font-weight:700;cursor:pointer}.ezP .kay{display:block;text-align:center;color:var(--soft);font-size:.8rem}";
  st.textContent += "#ezL{white-space:nowrap;position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:18;display:flex;align-items:center;border:1.5px solid #d9ad3f;border-radius:23px;background:#fbf0d6;color:#245e4a;box-shadow:0 3px 12px rgba(0,0,0,.28)}#okKon.acik~#ezL{bottom:calc(70px + env(safe-area-inset-bottom))}html.oto.tamS #ezL:not(.ac){opacity:0;pointer-events:none}#ezL button{min-width:44px;height:44px;padding:0 8px 0 16px;border:0;background:none;color:inherit;font:700 .98rem/1 system-ui,sans-serif;cursor:pointer}#ezL [data-i=x]{padding:0 6px 0 0}#ezL [hidden]{display:none}@media(max-width:350px){#ezL button{padding-left:10px;font-size:.9rem}}#ezL [data-i=rp]{padding:0 10px;border-left:1.5px solid rgba(217,173,63,.7)}#ezL .ky{display:flex;align-items:center;gap:5px;padding:0 10px;border-left:1.5px solid rgba(217,173,63,.7)}#ezL .ky[hidden]{display:none}#ezL .ky svg{width:19px;height:19px}#ezL b{display:inline-block;min-width:14px;margin-left:3px;padding:4px 6px;border-radius:12px;background:#b8321f;color:#fff;text-align:center;font-size:.86rem}:root[data-theme=dark] #ezL{background:#36493a;color:#f3e3b5}" +
    "#kmKon p small{display:block;font-size:.9rem;font-weight:600;opacity:.85}.ezB [hidden]{display:none!important}.ezB.bk{opacity:0;pointer-events:none;transition:none!important}.ezB{transition:top .25s,opacity .2s;position:absolute;z-index:20;box-sizing:border-box;width:min(340px,calc(100vw - 16px));padding:10px 12px 12px;border:1.5px solid #d9ad3f;border-radius:18px;background:#fffaf0;color:#1d2a24;box-shadow:0 6px 22px rgba(0,0,0,.32);font:600 1rem/1.42 system-ui,sans-serif;direction:ltr;text-align:left}.ezB:before{content:'';position:absolute;left:var(--ok);top:-8px;width:13px;height:13px;margin-left:-7px;transform:rotate(45deg);border:solid #d9ad3f;border-width:1.5px 0 0 1.5px;background:inherit}.ezB.us:before{top:auto;bottom:-8px;border-width:0 1.5px 1.5px 0}.ezB p{margin:0 2px 8px}.ezB .k{margin:0 40px 4px;text-align:center;font:400 1.75rem/1.75 KuranYazi,serif}.ezB u{text-decoration:none;color:#b8321f}.ezB.ha .k u{color:#9a5200}:root[data-theme=dark] .ezB.ha .k u{color:#ffc978}.ezB .hy:empty{display:none}.ezB .hy.kotu{color:#b8321f}.ezB .hy.iyi{color:#1f6b45}.ezB .hy b{font:400 1.35rem/1.6 KuranYazi,serif}.ezB .hy button{min-height:44px;padding:0;border:0;background:none;color:#245e4a;font:700 .95rem/1 system-ui,sans-serif;text-decoration:underline;cursor:pointer}.ezB .kp{position:absolute;top:4px;right:4px;width:44px;height:44px;border:0;background:none;color:inherit;font-size:1rem;cursor:pointer}.ezB div{display:flex;gap:6px}.ezB div button{flex:1 1 auto;display:flex;align-items:center;justify-content:center;gap:5px;min-height:44px;min-width:0;padding:0 6px;border:1.5px solid #d9ad3f;border-radius:13px;background:transparent;color:inherit;font:700 .92rem/1 system-ui,sans-serif;white-space:nowrap;cursor:pointer}.ezB .gz{align-items:center;margin:0 0 2px}.ezB .ikS{margin:-4px 42px 8px 0}.ezB .ikS button{border-color:#245e4a;font-size:.9rem;gap:4px;padding:0 4px}.ezB .isB{margin-top:6px}.ezB .isB [aria-pressed=true]{background:#c9a24a;border-color:#c9a24a;color:#1d2a24}.ezB .isG{margin:6px 0 0;text-align:center}.ezB .isG button{width:100%;min-height:44px;border:0;border-radius:13px;background:#245e4a;color:#fff3cf;font:700 .95rem/1 system-ui,sans-serif;cursor:pointer}.ezB .ikS [aria-pressed=true]{background:#c9a24a;border-color:#c9a24a;color:#1d2a24}:root[data-theme=dark] .ezB .ikS button{border-color:#e3bd57}#kmKon.hat .rk{animation:none}.ezB.kn{width:min(300px,calc(100vw - 16px));text-align:center}.ezB .gz button{gap:3px;padding:0 4px;border-color:#245e4a;background:#245e4a;color:#fff3cf;font-size:1rem}.ezB .gz svg.ok{display:block;flex:none;width:24px;height:24px;fill:none;stroke:#ffd766;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}:root[data-theme=dark] .ezB .gz button{border-color:#e3bd57;background:#e3bd57;color:#1d2a24}:root[data-theme=dark] .ezB .gz svg.ok{stroke:#1d2a24}.ezB .gz span{flex:0 0 auto;min-width:46px;text-align:center;font-weight:700;font-size:.92rem}.ezB .gz small{display:block;font-size:.72rem;line-height:1.1;font-weight:600}.ezB .gz+.k,.ezB .ikS+.k{margin:0 4px 4px}.ezB .gz button:disabled{opacity:.28}.ezB div svg{width:18px;height:18px}.ezB div .ky{border-color:#b8321f;background:#b8321f;color:#fff}.ezB div :disabled{opacity:.5}.ezB div .cal{background:#c9a24a;color:#1d2a24}:root[data-theme=dark] .ezB{background:#2b3a30;color:#fff6dc}:root[data-theme=dark] .ezB u,:root[data-theme=dark] .ezB .hy.kotu{color:#ffab9c}:root[data-theme=dark] .ezB .hy.iyi{color:#9fdcb8}:root[data-theme=dark] .ezB .hy button{color:#f3e3b5}@media(max-width:359px){.ezB div svg{display:none}}";
  st.textContent += "#ezL.yk{white-space:normal;box-sizing:border-box;width:max-content;max-width:calc(100vw - 16px);padding:5px 4px 5px 16px;border-radius:18px;font-family:system-ui,sans-serif;gap:6px}#ezL.yk p{margin:0;min-width:0;line-height:1.25}#ezL.yk b{display:block;min-width:0;margin:0;padding:0;background:none;color:inherit;text-align:left;font-size:.95rem}#ezL.yk small{display:block;margin-top:2px;font-size:.84rem;font-weight:500}#ezL.yk button{flex:none}#ezL.yk [data-y=ac]{padding:0 14px;border-radius:13px;background:#245e4a;color:#fff}:root[data-theme=dark] #ezL.yk [data-y=ac]{background:#ffd766;color:#12211a}#ezL.yk [data-y=x]{padding:0}";
  document.head.appendChild(st);
  document.addEventListener("visibilitychange", function () { var z = Z || KL; if (!z) return; if (document.hidden) { if (!z.bit) { duraklat(true); mikBirak(z); } sakla(z); } else if (z.mkI && !z.bit) mikAl(z); });
  addEventListener("pagehide", function () { if (Z && !Z.bit) { var z = Z; birak(z); tecKat(z); raporla(z); sakla(z); temizle(z, true); } });
  addEventListener("pageshow", function (e) { if (e.persisted) yarimBak(); }); yarimBak();
  window.HPEzber = { basla: basla, usulAlt: function (k) { return usulAlt(USUL.filter(function (u) { return u[0] === k; })[0]); }, kareler: kareler, kareBagla: kareBagla, sec: destek && simd() ? sec : null, acik: function () { return !!Z && !Z.bit || !!window.koEzberle && koEzberle.acik(); },
    tur: destek && simd() ? tur : null, izin: function (f) { if (al("hp_ezber_bil")) f(); else ilk(null, f); }, usul: function () { return (usul() || [])[0] || ""; }, USUL: USUL, hatalar: function () { var b = document.querySelector("#ezL [data-i=ac]"); if (b) b.click(); }, temizle: function () { if (KL) temizle(KL); } };
})();
