/* Hatim Panoları – okuma uygulaması: 👨‍👩‍👧 Aile takibi (sunucu: Hatimyeral.gs aile_).
   Ebeveyn, yalnız kendi çocuğunun bugünkü ve son 7 gündeki okumasını görür. Yöneticinin "Gençler" listesinden ayrıdır.
   Çocuğun telefonu: ☰ Menü → Aile takibi → "Okumamı ailemle paylaş" 15 dakikalık bir kod verir. Ebeveyn kodu kendi uygulamasına yazıp onaylar.
     Bağlantı kurulana kadar hiçbir şey gönderilmez. Sonra yalnız şunlar gider: gün, okunan kitap ve bölüm, süre, "Okudum" denen yerler.
     İsim gitmez; çocuğun adını ebeveyn kendi telefonuna yazar. Kaynak: okuma sayfalarının yazdığı hp_gecmis ve "Okudum"da çağrılan HPAile.isaret.
   Ana ekranda paylaşımın açık olduğu hep yazar; çocuğun telefonundan da kapatılabilir.
   Yazılarda haksızlık olmasın: çoğu kişi kitaptan okuyor, "okumadı" ya da "0 dk" yazılmaz.
   Bu dosya okuma sayfalarında da yüklenir (orada yalnız gönderir).
   hp_aile: çocuk { c, s, t (kuruluş), im (son gönderilenin özeti), z } · hp_aile_kod: bekleyen kod { c, s, kod, b (bitiş), ek } · hp_aile_ok: işaretler · hp_aile_ben: ebeveyn [{ t, ad }] */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var LSj = function (k, v) { try { return JSON.parse(LSg(k)) || v; } catch (e) { return v; } };
  var LSs = function (k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} };
  var API0 = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  var GUN = 7, ONIZ = !!window.HP_PANO_ONIZ || /[?&]onizleme=/.test(location.search);
  var gunNo = function (t) { var d = t ? new Date(t) : new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
  function post(b) {
    if (ONIZ) return Promise.reject(0);
    return fetch(LSg("hp_yeral_api") || API0, { method: "POST", body: JSON.stringify(b), redirect: "follow", keepalive: !!document.hidden })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); });
  }

  /* ---------- çocuğun telefonu: gönderme ---------- */
  function isaret(pano, id, yer, s, e, v) {
    var A = LSj("hp_aile", null); if (!A) return;
    var g = gunNo(), k = pano + "|" + id, L = LSj("hp_aile_ok", []).filter(function (x) { return x.g > g - GUN && x.k !== k; });
    if (v) L.push({ k: k, g: g, p: pano, y: String(yer || "").slice(0, 60), s: s, e: e });
    LSs("hp_aile_ok", L); gonder();
  }
  function topla(A) {
    var bg = gunNo(), G = {}, al = function (g) { return G[g] || (G[g] = { o: [], i: [] }); };
    LSj("hp_gecmis", []).forEach(function (x) {
      if (!x || !(x.t >= A.t)) return; var g = gunNo(x.t); if (g <= bg - GUN || g > bg) return;   /* paylaşım açılmadan önceki okumalar gönderilmez */
      var L = al(g).o, y = L.filter(function (z) { return z[0] === x.k && z[1] === (x.y || ""); })[0];
      if (y) y[2] += +x.s || 0; else L.push([String(x.k || ""), String(x.y || ""), +x.s || 0]);
    });
    LSj("hp_aile_ok", []).forEach(function (x) { if (x.g > bg - GUN && x.g <= bg) al(x.g).i.push([x.p, x.y, x.s, x.e]); });
    return G;
  }
  var yolda = "";
  function gonder() {
    var A = LSj("hp_aile", null); if (!A || ONIZ) return;
    var G = topla(A), im = JSON.stringify(G);
    if (im === yolda || (im === A.im && Date.now() - (A.z || 0) < 20 * 3600e3)) return;   /* değişmediyse günde bir: bağlantı duruyor mu */
    yolda = im;
    post({ op: "aileGonder", c: A.c, s: A.s, G: G }).then(function (j) {
      var B = LSj("hp_aile", null); if (!B || B.c !== A.c) return;
      if (j && j.yok) kapandi(); else if (j && j.ok) { B.im = im; B.z = Date.now(); LSs("hp_aile", B); }
    }).catch(function () {}).then(function () { yolda = ""; });
  }
  function kapandi() { LSs("hp_aile", null); LSs("hp_aile_ok", null); ciz(); }
  /* bekleyen kodu ebeveyn girdi mi → 1: bağlandı, 0: bekliyor, -1: süresi doldu */
  function kodBak() {
    var K = LSj("hp_aile_kod", null); if (!K) return Promise.resolve(-1);
    return post({ op: "aileDurum", c: K.c, s: K.s }).then(function (j) {
      if (!j || j.error) return 0;
      if (j.ok && j.n > (K.ek || 0)) {
        LSs("hp_aile_kod", null); if (!K.ek) LSs("hp_aile", { c: K.c, s: K.s, t: j.t }); ciz(); gonder(); return 1;
      }
      if (Date.now() > K.b) { LSs("hp_aile_kod", null); return -1; }
      return 0;
    });
  }
  window.HPAile = { isaret: isaret, menu: menu, panel: panel };
  document.addEventListener("visibilitychange", function () { if (document.hidden) setTimeout(gonder, 0); });
  addEventListener("pagehide", gonder);
  setTimeout(function () { if (LSg("hp_aile_kod") && !ONIZ) kodBak().catch(function () {}); gonder(); }, 3000);

  /* ---------- ana ekran ---------- */
  var ana = document.getElementById("liste");
  function ciz() {
    if (!ana) return;
    var e = document.getElementById("aileSat"), gor = !!LSg("hp_aile") && ana.getAttribute("data-ekran") !== "giris";
    if (!gor) { if (e) e.remove(); return; }
    if (e && e === ana.lastElementChild) return;
    if (!e) { e = document.createElement("button"); e.id = "aileSat"; e.type = "button"; e.innerHTML = SIM + "<span>Okumanız ailenizle paylaşılıyor</span><i>›</i>"; e.onclick = panel; }
    ana.appendChild(e);
  }
  if (!ana) return;

  var SIM = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.5" cy="7" r="3.5"/><path d="M2 20.5c0-4.3 2.6-7 6.5-7 1.7 0 3.2.5 4.3 1.5"/><circle cx="17.5" cy="13" r="2.5"/><path d="M13 21c0-2.7 1.8-4.3 4.5-4.3S22 18.3 22 21"/></svg>';
  var GN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
  var PANO = { kuran: "Kur'an hatmi", cevsen: "Cevşen hatmi", ucaylar: "Üç Aylar hatmi", hizbk: "Hizbü'l-Kur'an hatmi" };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var sure = function (dk) { var h = Math.floor(dk / 60); return h ? h + " sa" + (dk % 60 ? " " + dk % 60 + " dk" : "") : dk + " dk"; };
  var BAGLANMADI = "Şu an bağlanılamadı. Biraz sonra tekrar deneyin.";
  var st = document.createElement("style");
  st.textContent = "#aileSat{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;margin:10px 0 0;padding:8px 12px;border:1px dashed #d9ad3f;border-radius:12px;background:transparent;color:inherit;font:inherit;font-size:.9rem;text-align:left;cursor:pointer}#aileSat span{flex:1}#aileSat svg{flex:none}#aileSat i{font-style:normal;opacity:.7}" +
    ".hpAyarK .aiD{width:100%;box-sizing:border-box;margin:8px 0 0}.hpAyarK .aiD small{display:block;font-weight:500;font-size:.85rem}" +
    ".aiKod{margin:14px 0 6px;padding:14px 8px;border:2px solid #d9ad3f;border-radius:14px;text-align:center;font:800 2rem/1.1 ui-monospace,monospace;letter-spacing:.08em;white-space:nowrap}.aiO{text-align:center;margin:6px 0}" +
    ".hpAyarK .aiF{display:block;margin:10px 0;font-weight:700}.hpAyarK .aiF input{display:block;width:100%;box-sizing:border-box;min-height:46px;margin-top:4px;padding:8px 12px;border-radius:11px;border:1.5px solid var(--cizgi,#e7cfa9);background:var(--bg,#FCE8CF);color:inherit;font:inherit}.hpAyarK .aiF input.kd{font:700 1.3rem ui-monospace,monospace;letter-spacing:.08em;text-transform:uppercase}" +
    ".aiR{display:flex;gap:10px;align-items:flex-start;margin:12px 0;font-size:.93rem}.aiH{margin:8px 0;color:#a3341f;font-weight:700}[data-theme=dark] .aiH{color:#ffb4ab}" +
    ".aiC{margin:10px 0 14px;padding:12px;border:1.5px solid #d9ad3f;border-radius:14px}.aiC .us{display:flex;align-items:center;gap:8px;margin-bottom:8px}.aiC .us b{flex:1;font-size:1.1rem;overflow-wrap:anywhere}.hpAyarK .aiC .us button{padding:6px 10px;font-size:.82rem;background:transparent;color:inherit;border:1.5px solid var(--cizgi,#e7cfa9)}" +
    ".aiC details{border-top:1px solid var(--cizgi,#e7cfa9)}.aiC summary{display:grid;grid-template-columns:6.2em 1fr auto;gap:8px;align-items:center;min-height:42px;cursor:pointer;list-style:none}.aiC summary::-webkit-details-marker{display:none}.aiC summary em{font-style:normal;font-weight:700;white-space:nowrap}" +
    ".aiC .cb{display:block;height:7px;border-radius:4px;background:var(--cizgi,#e7cfa9);overflow:hidden}.aiC .cb i{display:block;height:100%;border-radius:4px;background:#d9ad3f}.aiC .cb.y{visibility:hidden}" +
    ".aiC ul{list-style:none;margin:0 0 10px;padding:0}.aiC li{display:flex;gap:10px;padding:4px 0;font-size:.93rem}.aiC li span{flex:1;min-width:0;overflow-wrap:anywhere}.aiC li small{display:block;opacity:.75}.aiC li em{font-style:normal;font-weight:700;white-space:nowrap}.aiT{margin:8px 0 0;text-align:center}";
  document.head.appendChild(st);

  function menu(ic, satir) {
    if (window.HPMetin && !HPMetin.goster("aile_takip") && !LSg("hp_aile") && !LSg("hp_aile_ben")) return;
    ic.appendChild(satir("👨‍👩‍👧", "Aile takibi", null, panel, LSj("hp_aile_ben", []).length ? "Çocuğunuzun okuması" : LSg("hp_aile") ? "Okumanız ailenizle paylaşılıyor" : ""));
  }
  function dugme(y, f, ikinci) { var b = document.createElement("button"); b.type = "button"; b.className = "aiD" + (ikinci ? " ikinci" : ""); b.innerHTML = y; b.onclick = f; return b; }
  /* evet / vazgeç sorusu */
  function sor(yazi, evet, f) {
    var P = HPBild.pencere("Emin misiniz?", 1); P.ic.innerHTML = "<p>" + yazi + '</p><p class="aiH" hidden></p>';
    var h = P.ic.querySelector(".aiH"), g = document.createElement("div"); g.className = "dg";
    var e = dugme(evet, function () { e.disabled = true; f().then(P.kapa, function () { e.disabled = false; h.hidden = false; h.textContent = BAGLANMADI; }); });
    g.appendChild(dugme("Vazgeç", P.kapa, 1)); g.appendChild(e); P.ic.appendChild(g);
  }

  function panel() {
    if (!window.HPBild || !HPBild.pencere) return;
    var cocuk = !!LSg("hp_aile"), E = LSj("hp_aile_ben", []), P = HPBild.pencere("👨‍👩‍👧 Aile takibi", 1), ic = P.ic;
    var yeni = function (f) { return function () { P.kapa(); f(); }; };
    if (cocuk) {
      ic.innerHTML = '<p><b>Okumanız ailenizle paylaşılıyor.</b></p><p>Aileniz bu telefonda hangi kitabı ne kadar okuduğunuzu ve “Okudum” dediğiniz yerleri görür. Son 7 gün görünür.</p>';
      ic.appendChild(dugme("Bir kişi daha ekle", yeni(kodPanel), 1));
      ic.appendChild(dugme("Paylaşımı kapat", function () { sor("Paylaşım kapanır, sunucudaki okuma kayıtları silinir.", "Kapat", function () {
        var A = LSj("hp_aile", null) || {}; return post({ op: "aileKapat", c: A.c, s: A.s }).then(function (j) { if (!j || !(j.ok || j.yok)) throw 0; kapandi(); P.kapa(); }); }); }, 1));
      if (!E.length) return;
    }
    if (E.length) {
      var k = document.createElement("div"); ic.appendChild(k); cocuklar(k, E);
      ic.appendChild(dugme("＋ Çocuk ekle", yeni(baglaPanel), 1)); return;
    }
    ic.innerHTML = "<p>Anne ya da baba, çocuğunun ne kadar okuduğunu kendi telefonundan görebilir. Önce çocuğun telefonundan kod alınır, sonra bu kod ebeveynin telefonuna yazılır.</p>";
    ic.appendChild(dugme("Ben ebeveynim<small>Çocuğumun kodunu yazacağım</small>", yeni(baglaPanel)));
    ic.appendChild(dugme("Okumamı ailemle paylaş<small>Bu telefon çocuğun; kod alacağım</small>", yeni(kodPanel)));
  }

  /* çocuğun telefonu: kod */
  function kodPanel() {
    var P = HPBild.pencere("Okumamı ailemle paylaş", 1), ic = P.ic, dur = 0;
    var bekle = function (y) { ic.innerHTML = '<p class="aiO">' + y + "</p>"; };
    function al() {
      bekle("Kod hazırlanıyor…");
      var A = LSj("hp_aile", null), K = LSj("hp_aile_kod", null), b = { op: "aileKod" }; if (A) { b.c = A.c; b.s = A.s; } if (K) b.eski = K.kod;
      var ekP = A ? post({ op: "aileDurum", c: A.c, s: A.s }).then(function (j) { return j && j.n || 0; }) : Promise.resolve(0);
      ekP.then(function (ek) { return post(b).then(function (j) {
        if (j && j.yok) { kapandi(); bekle("Önceki paylaşım kapatılmış. Yeniden kod alın."); ic.appendChild(dugme("Yeni kod al", al)); return; }
        if (!j || !j.ok) { bekle(esc(j && j.error && j.error !== "auth" ? j.error : BAGLANMADI)); return; }
        LSs("hp_aile_kod", { c: j.c, s: j.s, kod: j.kod, b: Date.now() + j.sn * 1000, ek: ek }); goster(j.kod);
      }); }).catch(function () { bekle(BAGLANMADI); ic.appendChild(dugme("Tekrar dene", al)); });
    }
    function goster(kod) {
      ic.innerHTML = '<p>Annenizin ya da babanızın telefonunda: <b>☰ Menü → Aile takibi → Ben ebeveynim</b>. Oraya bu kodu yazın:</p><div class="aiKod">' + kod.slice(0, 4) + "-" + kod.slice(4) + '</div><p class="aiO">15 dakika geçerlidir. Yazılınca burada haber verilir.</p>' +
        '<p class="not">Bağlanınca aileniz bu telefonda hangi kitabı ne kadar okuduğunuzu ve “Okudum” dediğiniz yerleri görür. Başka bir şey gönderilmez.</p>';
      clearTimeout(dur); dur = setTimeout(bak, 6000);
    }
    function bak() {
      if (!P.d.isConnected) return;
      if (document.hidden) { dur = setTimeout(bak, 3000); return; }
      kodBak().catch(function () { return 0; }).then(function (r) {
        if (!P.d.isConnected) return;
        if (r === 1) { ic.innerHTML = '<p class="aiO"><b>✓ Bağlandı</b></p><p class="aiO">Okumanız bundan sonra ailenizle paylaşılır. İstediğiniz zaman ☰ Menü → Aile takibi\'nden kapatabilirsiniz.</p>'; ic.appendChild(dugme("Tamam", P.kapa)); }
        else if (r < 0) { bekle("Kodun süresi doldu."); ic.appendChild(dugme("Yeni kod al", al)); }
        else dur = setTimeout(bak, 6000);
      });
    }
    al();
  }

  /* ebeveynin telefonu: kodu yazma */
  function baglaPanel() {
    var P = HPBild.pencere("Çocuğumu ekle", 1), ic = P.ic;
    ic.innerHTML = '<p>Çocuğunuzun telefonunda <b>☰ Menü → Aile takibi → Okumamı ailemle paylaş</b>\'a dokunun; çıkan kodu buraya yazın.</p>' +
      '<label class="aiF">Kod<input class="kd" maxlength="12" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXX-XXXX"></label>' +
      '<label class="aiF">Çocuğunuzun adı<input class="aiA" maxlength="30" autocomplete="off"></label><p class="not">Adı yalnız sizin telefonunuzda durur, bize gönderilmez.</p>' +
      '<label class="aiR"><input type="checkbox"><span>Çocuğun annesi, babası ya da velisiyim. Okuma kaydının (kitap, süre, “Okudum” işareti) son 7 günlük hâlinin sunucuda saklanmasını kabul ediyorum. <a href="../gizlilik/" target="_blank" rel="noopener" style="color:inherit">Gizlilik metni</a></span></label><p class="aiH" hidden></p>';
    var kd = ic.querySelector(".kd"), ad = ic.querySelector(".aiA"), on = ic.querySelector("[type=checkbox]"), h = ic.querySelector(".aiH");
    var hata = function (y, e) { h.hidden = false; h.textContent = y; if (e) e.focus(); };
    ic.oninput = function () { h.hidden = true; };
    var b = dugme("Bağla", function () {
      var kod = kd.value.replace(/[iı]/g, "I").toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (kod.length !== 8) return hata("Kod 8 harf ve rakamdan oluşur.", kd);
      if (!ad.value.trim()) return hata("Çocuğunuzun adını yazın.", ad);
      if (!on.checked) return hata("Önce onay kutusunu işaretleyin.");
      h.hidden = true; b.disabled = true; b.textContent = "Bağlanıyor…";
      post({ op: "aileBagla", kod: kod, onay: 1 }).then(function (j) {
        if (j && j.ok) { LSs("hp_aile_ben", LSj("hp_aile_ben", []).concat([{ t: j.t, ad: ad.value.trim().slice(0, 30) }])); P.kapa(); panel(); return; }
        throw j && j.error && j.error !== "auth" ? j.error : 0;
      }).catch(function (e) { b.disabled = false; b.textContent = "Bağla"; hata(typeof e === "string" ? e : BAGLANMADI); });
    });
    ic.appendChild(b);
  }

  /* ebeveynin telefonu: çocukların okuması */
  function cocuklar(k, E) {
    k.innerHTML = '<p class="aiO">Yükleniyor…</p>';
    post({ op: "aileOku", T: E.map(function (e) { return e.t; }) }).then(function (j) {
      if (!j || !j.ok) throw 0; k.innerHTML = "";
      E.forEach(function (e, i) { k.appendChild(kart(e, j.L[i] || { yok: 1 })); });
      k.insertAdjacentHTML("beforeend", '<p class="not">Süre yalnız uygulamadan okunduğunda ölçülür. Kitaptan okuyunca süre çıkmaz, “Okudum” derse işareti görünür; bu yüzden boş gün okumadığı anlamına gelmez.</p>');
    }).catch(function () { k.innerHTML = '<p class="aiO">' + BAGLANMADI + "</p>"; k.appendChild(dugme("Tekrar dene", function () { cocuklar(k, E); })); });
  }
  function unut(e) { var L = LSj("hp_aile_ben", []).filter(function (x) { return x.t !== e.t; }); LSs("hp_aile_ben", L.length ? L : null); }
  function kart(e, x) {
    var d = document.createElement("div"); d.className = "aiC";
    d.innerHTML = '<div class="us"><b>' + esc(e.ad) + '</b><button type="button">' + (x.yok ? "Kaldır" : "Sil") + "</button></div>";
    var sil = d.querySelector("button");
    if (x.yok) { d.insertAdjacentHTML("beforeend", "<p>Bağlantı kapanmış. Yeniden görmek için çocuğunuzun telefonundan yeni kod alın.</p>"); sil.onclick = function () { unut(e); d.remove(); }; return d; }
    sil.onclick = function () { sor("<b>" + esc(e.ad) + "</b> ile bağlantı silinir. " + (x.n > 1 ? "Başka bir ebeveyn de bağlı olduğu için okuma kayıtları onda görünmeye devam eder." : "Sunucudaki okuma kayıtları da silinir."), "Sil", function () {
      return post({ op: "aileSil", t: e.t }).then(function (j) { if (!j || !j.ok) throw 0; unut(e); d.remove(); }); }); };
    var bg = gunNo(), ilk = gunNo(x.t), top = 0, en = 1, D = [];
    for (var i = 0; i < GUN && bg - i >= ilk; i++) {
      var g = (x.G || {})[bg - i] || { o: [], i: [] }, O = g.o.map(function (o) { return [o[0], o[1], Math.floor(o[2] / 60)]; }).filter(function (o) { return o[2] > 0; }), dk = Math.floor(g.o.reduce(function (a, o) { return a + o[2]; }, 0) / 60);
      top += dk; en = Math.max(en, dk); D.push({ g: bg - i, dk: dk, o: O, i: g.i });
    }
    D.forEach(function (g, i) {
      var y = [g.dk ? sure(g.dk) : "", g.i.length ? "✓" + (g.i.length > 1 ? " " + g.i.length : "") : ""].filter(Boolean).join(" · ");
      var s = "<summary><span>" + (i ? i === 1 ? "Dün" : GN[(g.g + 4) % 7] : "Bugün") + '</span><span class="cb' + (g.dk ? "" : " y") + '"><i style="width:' + Math.round(100 * g.dk / en) + '%"></i></span><em>' + (y || "–") + "</em></summary>";
      var L = g.i.map(function (z) {   /* işaret, basıldığı güne yazılır; yer başka günün ise söylenir */
        var n = z[3] && z[3] < g.g ? "önceki günlerin yeri" : z[2] > g.g ? "ileriki günün yeri" : "";
        return "<li><span>✓ Okudum: " + esc(z[1]) + "<small>" + esc(PANO[z[0]] || "Hatim") + (n ? " · " + n : "") + "</small></span></li>"; })
        .concat(g.o.filter(function (o) { return o[2] > 0; }).map(function (o) { return "<li><span>" + esc(o[1] && o[1] !== o[0] ? o[1] : o[0]) + (o[1] && o[1] !== o[0] ? "<small>" + esc(o[0]) + "</small>" : "") + "</span><em>" + sure(o[2]) + "</em></li>"; }));
      d.insertAdjacentHTML("beforeend", "<details" + (i ? "" : " open") + ">" + s + "<ul>" + (L.join("") || "<li><span>" + (i ? "Kayıt yok" : "Bugün henüz kayıt yok") + "</span></li>") + "</ul></details>");
    });
    var z = x.son ? new Date(x.son) : null, iki = function (n) { return ("0" + n).slice(-2); };
    d.insertAdjacentHTML("beforeend", (top ? '<p class="aiT">Son 7 gün: <b>' + sure(top) + "</b></p>" : "") + '<p class="not" style="text-align:center">' +
      (z ? "Çocuğun telefonundan son bilgi: " + (gunNo(x.son) === bg ? "bugün" : gunNo(x.son) === bg - 1 ? "dün" : iki(z.getDate()) + "." + iki(z.getMonth() + 1)) + " " + iki(z.getHours()) + "." + iki(z.getMinutes()) : "Çocuğun telefonundan henüz bilgi gelmedi") + "</p>");
    return d;
  }

  new MutationObserver(function () { setTimeout(ciz, 0); }).observe(ana, { childList: true, attributes: true, attributeFilter: ["data-ekran"] });
  ciz(); addEventListener("pageshow", function () { ciz(); gonder(); });
})();
