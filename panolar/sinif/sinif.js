/* Hatim Panoları – hoca ve talebe sayfası (bkz. index.html). Ortak parçalar: oku/sinif.js (HPSinif), kelime boyama ve açıklamalar: oku/okuyus.js (HPOkuyus2.ez).
   Hocanın dinlerken verdiği kararlar "Talebeye gönder" denene kadar telefonda durur: hp_sinif_tas { <gönderi>: { k: { <uyarı sırası>: 1 yanlış | 0 değil }, e: { "sûre:ayet/kelime": [bölüm, tür] }, n: { kelime: not }, nt } } */
(function () {
  "use strict";
  var X = HPSinif, ic = document.getElementById("ic"), bas = document.getElementById("bas"), Q = new URLSearchParams(location.search), TABAN = location.href.split(/[?#]/)[0];
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, J = function (k, v) { try { return JSON.parse(LSg(k)) || v; } catch (e) { return v; } };
  var LSs = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  var esc = function (t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  var dk = function (t) { t = Math.max(0, Math.round(t || 0)); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2); };
  var zaman = function (t) { var d = new Date(t); return d.toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) + " " + d.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }); };
  var gunS = function (n) { var d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  var KOPTU = "Şu an bağlanılamadı. Biraz sonra yeniden deneyin.", KEY = LSg("hp_key"), H = null, V = null, sekme = "", alt = "o", kapa = null;   /* H: seçili sınıf { rol: "h" | "t", ... } · V: hocanın son verisi · kapa: ekran değişirken yapılacak */
  var OYNA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z"/></svg>', DUR = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>';

  function hataY(j) { return j && j.error && !/^auth$|Bilinmeyen/.test(j.error) ? j.error : j && j.yok ? "Bu kayıt artık yok." : KOPTU; }
  function post(b) { return X.post(b).then(function (j) { if (!j || j.error || j.yok) throw hataY(j); return j; }, function () { throw KOPTU; }); }
  function ben(b) { return post(Object.assign({ s: H.s, a: H.a }, H.n ? { n: H.n } : {}, b)); }
  function yaz(b, alt, h) { if (kapa) { var k = kapa; kapa = null; k(); } bas.innerHTML = esc(b) + (alt ? "<small>" + esc(alt) + "</small>" : ""); ic.innerHTML = h; scrollTo(0, 0); }
  function bekle(b) { yaz(b || "Hafızlık", b ? "" : "Hoca ve talebe", '<p class="or" role="status">Açılıyor…</p>'); }
  function olmadi(t, f) { yaz("Hafızlık", "Hoca ve talebe", '<p class="or" role="alert">' + esc(typeof t === "string" ? t : KOPTU) + '</p><button type="button" class="an">Yeniden dene</button>'); ic.querySelector("button").onclick = f; }
  function dn(y, f, s) { var b = document.createElement("button"); b.type = "button"; b.className = s == null ? "an" : s; b.innerHTML = y; b.onclick = f; return b; }
  function ekle() { [].forEach.call(arguments, function (e) { if (e) ic.appendChild(e); }); }
  function html(h) { ic.insertAdjacentHTML("beforeend", h); return ic.lastElementChild; }
  /* geri alınamayan iş: düğme ikinci dokunuşta yapar */
  function emin(b, y, f) { var ilk = b.innerHTML, z = 0; b.onclick = function () { if (b._e) { clearTimeout(z); b._e = 0; b.disabled = true; Promise.resolve(f()).catch(function (h) { b.disabled = false; b.innerHTML = ilk; hata(h); }); return; } b._e = 1; b.innerHTML = y; z = setTimeout(function () { b._e = 0; b.innerHTML = ilk; }, 5000); }; return b; }
  function hata(t) { var e = ic.querySelector(".ht") || html('<p class="ht" role="alert"></p>'); e.textContent = typeof t === "string" ? t : KOPTU; e.scrollIntoView({ block: "center" }); }
  function paylas(y) { if (navigator.share) navigator.share({ text: y }).catch(function (e) { if (!e || e.name !== "AbortError") wa(y); }); else wa(y); }
  function wa(y) { window.open("https://wa.me/?text=" + encodeURIComponent(y), "_blank", "noopener"); }

  /* ---------- ekranlar arasında geçiş: telefonun geri tuşu da çalışır ---------- */
  var EK = {};
  function git(ad, v, yerine) { try { history[yerine && history.state && history.state.e ? "replaceState" : "pushState"]({ e: ad, v: v }, ""); } catch (e) {} EK[ad](v); }   /* yerine: geri tuşu önceki ekrana değil listeye dönsün */
  function geri() { if (history.state && history.state.e) history.back(); else location.href = "../oku/"; }
  addEventListener("popstate", function (e) { var s = e.state; if (s && s.e && EK[s.e]) EK[s.e](s.v); else anaEkran(); });
  document.getElementById("geri").onclick = geri;

  function siniflar() { return J("hp_sinif_h", []).map(function (x) { return Object.assign({ rol: "h" }, x); }).concat(J("hp_sinif_t", []).map(function (x) { return Object.assign({ rol: "t" }, x); })); }
  function anaEkran() {
    var L = siniflar(); H = H && L.filter(function (x) { return x.s === H.s && x.rol === H.rol; })[0] || L[0] || null;
    if (!H) return bosEkran(); if (H.rol === "h") hocaEkran(); else talebeEkran();
  }
  function secici() {   /* birden çok sınıfı olan */
    var L = siniflar(); if (L.length < 2) return; var d = document.createElement("div"); d.className = "cp"; d.style.marginBottom = "14px";
    L.forEach(function (x) { var b = dn(esc(x.ad), function () { H = x; anaEkran(); }, ""); b.setAttribute("aria-pressed", x.s === H.s && x.rol === H.rol); d.appendChild(b); }); ic.insertBefore(d, ic.firstChild);
  }
  function bosEkran() {
    yaz("Hafızlık", "Hoca ve talebe", (KEY ? "" : "<p>Hocanız size bir bağlantı gönderdiyse ona dokunmanız yeter. Uygulama kendiliğinden açılmadıysa bağlantıyı buraya yapıştırın.</p>") + '<label class="al">Bağlantı<input id="yp" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://…"></label><p class="ht" role="alert"></p>');
    ekle(dn("Devam", function () { var m = /[?&](k|d)=([\w.]+)/.exec(document.getElementById("yp").value); if (!m) return hata("Bağlantı eksik görünüyor. Tamamını kopyalayıp yapıştırın."); if (m[1] === "k") katil(m[2]); else kurEkran(m[2]); })); yonetici();
  }

  /* ---------- yönetici: hoca davet eder ---------- */
  function yonetici() {
    if (!KEY) return; var d = document.createElement("section"); d.innerHTML = '<h2>Yönetici</h2><p class="sa">Hoca, göndereceğiniz bağlantıyla kendi sınıfını açar. Uygulamada siz yalnız sınıfın adını ve talebe sayısını görürsünüz, dersleri ve okuyuşları hocası görür. Dosyalar sizin Google Drive’ınızda durur.</p>'; d.style.marginBottom = "24px"; if (H) ic.appendChild(d); else ic.insertBefore(d, ic.firstChild);
    var davet = function (s) { return function () { var b = this; b.disabled = true; post({ op: "sinifDavet", k: KEY, s: s || "" }).then(function (j) { b.disabled = false; paylas("Selâmün aleyküm hocam. " + (s ? "Sınıfınızı bu telefonda açmak için" : "Talebelerinizin derslerini takip edeceğiniz hafızlık sınıfını açmak için") + " bağlantıya dokunun. Yalnız sizin içindir, bir kez kullanılır.\n" + TABAN + "?d=" + j.d); }).catch(function (h) { b.disabled = false; hata(h); }); }; };
    d.appendChild(dn("Hoca ekle", davet("")));
    if (!J("hp_sinif_h", []).length) d.appendChild(dn("Kendi sınıfımı aç", function () { var b = this; b.disabled = true; post({ op: "sinifDavet", k: KEY, s: "" }).then(function (j) { kurEkran(j.d); }).catch(function (h) { b.disabled = false; hata(h); }); }, "ik"));   /* Gençler listesindekiler için (1.1.2027) */ var u = document.createElement("div"); d.appendChild(u);
    post({ op: "sinifListe", k: KEY }).then(function (j) { j.L.forEach(function (x) {   /* kapalıyken yalnız hocanın adı (2.1.2027, kullanıcı istedi) */
      var k = document.createElement("div"), a = dn("<span>" + esc(x.hoca) + '</span><i aria-hidden="true">›</i>', function () { var c = ic2.hidden; ic2.hidden = !c; a.setAttribute("aria-expanded", c); if (c) dugme(); }, "hcA"), ic2 = document.createElement("div"); k.className = "ku hcK"; a.setAttribute("aria-expanded", "false"); ic2.hidden = true; ic2.innerHTML = "<p><b>" + esc(x.ad) + "</b><br>" + x.n + ' talebe</p><div class="ikl"></div>'; var i = ic2.querySelector(".ikl");
      function dugme() { i.innerHTML = ""; i.appendChild(dn("Hocaya yeni bağlantı", davet(x.s), "ik")); i.appendChild(dn("Sınıfı sil", sor, "ik kr")); }
      /* soru yazısı düğmelerin yerine geçer, "Evet, sil" aşağıda kalır: çift dokunuş silmez */
      function sor() { i.innerHTML = '<p style="flex:1 1 100%;margin:0" role="alert">Sınıf ve ' + x.n + " talebenin bütün kayıtları silinecek, geri gelmez. Silinsin mi?</p>"; i.appendChild(dn("Evet, sil", function () { var b = this; b.disabled = true; post({ op: "sinifYonetSil", k: KEY, s: x.s }).then(function () { k.remove(); }).catch(function (h) { b.disabled = false; hata(h); }); }, "ik kr")); i.appendChild(dn("Vazgeç", dugme, "ik")); }
      k.appendChild(a); k.appendChild(ic2); u.appendChild(k); }); }).catch(function () {});
  }
  function kurEkran(d) {
    yaz("Sınıfınızı açın", "", '<p>Talebelerinizin ham ve has derslerini buradan işaretler, çizelgelerini çıkarır, velilerine bilgi verirsiniz.</p><label class="al">Adınız<input id="ad" maxlength="50" autocomplete="name"></label><label class="al">Sınıfın adı<input id="sa" maxlength="40" placeholder="Hafızlık sınıfı"></label><p class="ht" role="alert"></p>');
    document.getElementById("ad").value = LSg("hp_oku_ad") || "";
    ekle(dn("Sınıfı aç", function () { var b = this, ad = document.getElementById("ad").value.trim(); if (ad.length < 2) return hata("Adınızı yazın."); b.disabled = true;
      post({ op: "sinifKur", d: d, ad: ad, sinif: document.getElementById("sa").value.trim() }).then(function (j) { LSs("hp_sinif_h", J("hp_sinif_h", []).filter(function (x) { return x.s !== j.s; }).concat({ s: j.s, a: j.a, ad: document.getElementById("sa").value.trim() || ad + " sınıfı", hoca: ad })); H = { rol: "h", s: j.s }; anaEkran(); }).catch(function (h) { b.disabled = false; hata(h); }); }));
  }


  /* ---------- talebe: katılma ---------- */
  function katil(kt) {
    var s = kt.split(".")[0]; if (J("hp_sinif_t", []).some(function (x) { return x.s === s; })) { H = { rol: "t", s: s }; return anaEkran(); }
    bekle("Sınıfa katıl"); post({ op: "sinifBak", kt: kt }).then(function (j) {
      yaz("Sınıfa katıl", "", '<div class="ku"><p><b style="font-size:1.2rem">' + esc(j.ad) + "</b><br>Hocanız: " + esc(j.hoca) + '</p><p class="sa">Hocanızın verdiği ödevleri bu uygulamadan okuyup ona gönderirsiniz.</p></div><label class="al">Adınız ve soyadınız<input id="ad" maxlength="50" autocomplete="name"></label>' +
        '<label class="on"><input type="checkbox" id="on"><span>Gönderdiğim okuyuşların ses kaydının, programın bulduğu yanlışların ve hocamın notlarının sunucuda saklanmasını kabul ediyorum. Yaşım 18’den küçükse annemin, babamın ya da velimin izni var. <a href="../gizlilik/" target="_blank" rel="noopener">Gizlilik metni</a></span></label><p class="sa">Siz “Gönder” demeden hiçbir ses gitmez. Okuyuşlarınızı hocanız dinler, sınıf arkadaşlarınız görmez.</p><p class="ht" role="alert"></p>');
      document.getElementById("ad").value = LSg("hp_oku_ad") || "";
      ekle(dn("Katıl", function () { var b = this, ad = document.getElementById("ad").value.trim(); if (ad.length < 2) return hata("Adınızı yazın."); if (!document.getElementById("on").checked) return hata("Önce onay kutusunu işaretleyin."); b.disabled = true;
        post({ op: "sinifKatil", kt: kt, ad: ad, onay: 1 }).then(function (r) { LSs("hp_sinif_t", J("hp_sinif_t", []).concat({ s: r.s, n: r.n, a: r.a, ad: r.ad, hoca: r.hoca, on: 0 })); H = { rol: "t", s: r.s }; anaEkran(); }).catch(function (h) { b.disabled = false; hata(h); }); }));
    }).catch(function (h) { olmadi(h, function () { katil(kt); }); });
  }

  /* ---------- talebe: ödevlerim ---------- */
  var ET = { "": ["Okunacak", ""], g: ["Gönderildi", ""], 1: ["Tamam", " y"], 2: ["Tekrar", " t"] };
  function talebeEkran() {
    var ben0 = H; bekle(H.ad || "Ödevlerim"); X.talebeAl(H).then(function (j) {
      if (H !== ben0) return; if (j.yok) { H = null; return olmadi("Bu sınıfta kaydınız kalmamış. Hocanızdan yeni bağlantı isteyebilirsiniz.", anaEkran); }
      if (!j.on) { yaz(j.ad, "Hocanız: " + j.hoca, '<div class="ku"><p><b>İsteğiniz hocanıza iletildi.</b></p><p>Hocanız kabul edince ödevleriniz burada görünür.</p></div>'); ekle(dn("Yeniden bak", talebeEkran), ayril("İsteğimi geri al")); secici(); var z = setInterval(function () { if (!document.hidden) X.talebeAl(ben0).then(function (y) { if (y.on || y.yok) talebeEkran(); }, function () {}); }, 20000); kapa = function () { clearInterval(z); }; return; }
      yaz(j.ad, "Hocanız: " + j.hoca, ""); var O = j.O.map(function (o) { return [o, X.hal(o, j.G)]; }), A = O.filter(function (x) { return x[1] === "" || x[1] === 2; }).sort(function (a, b) { return a[0].g < b[0].g ? -1 : 1; });
      html("<h2>Ödevlerim</h2>"); if (!A.length) html('<p class="sa">' + (O.length ? "Okunacak ödeviniz kalmadı." : "Henüz ödev verilmedi. Verilince uygulamanın ana ekranında da görünür.") + "</p>");
      A.forEach(function (x) { var o = x[0], f = X.gunFark(o.g), k = html('<div class="ku"><p><b style="font-size:1.15rem">' + esc(o.y) + "</b><br>" + (o.ez ? "Ezberden" : "Yüzünden") + " · son gün " + X.gunYaz(o.g) + (f < 0 ? " (geçti)" : "") + (x[1] === 2 ? ' · <b class="kr">hocanız yeniden okumanızı istedi</b>' : "") + "</p>" + (o.n ? "<p>" + esc(o.n) + "</p>" : "") + "</div>"); k.appendChild(dn("Oku", function () { location.href = "../kuran-oku/?c=" + o.c + "&iz=serbest&ay=" + o.i + "&odev=" + H.s + "." + o.id + "&geri=" + encodeURIComponent(TABAN); })); });
      if (j.G.length) ekle(dn("Karnem", function () { git("karne", ""); }, A.length ? "ik" : "an"));
      var G = j.G.slice().sort(function (a, b) { return b.t - a.t; }); if (G.length) { html("<h2>Gönderdiklerim</h2>"); listele(G, function (g) { return [g.y, zaman(g.t) + (g.z && g.hn ? " · " + g.hn + " yanlış" : ""), ET[g.z ? g.r : "g"]]; }, function (g) { git("gonderi", g.id); }); }
      html('<p class="sa">Ödevden ayrı okuyup kaydettiğiniz yerleri de Kur’an sayfasında, kayıt bitince “Hocama gönder” ile gönderebilirsiniz.</p>'); ekle(ayril("Sınıftan ayrıl")); secici(); yonetici();
    }).catch(function (h) { if (H === ben0) olmadi(h, talebeEkran); });
  }
  function ayril(y) { return emin(dn(y, null, "ik kr"), "Kayıtlarınız silinir. Emin misiniz?", function () { return X.post({ op: "sinifAyril", s: H.s, n: H.n, a: H.a }).then(function (j) { if (!j || !(j.ok || j.yok)) throw KOPTU; LSs("hp_sinif_t", J("hp_sinif_t", []).filter(function (x) { return x.s !== H.s; })); var S = J("hp_sinif_o", {}); delete S[H.s]; LSs("hp_sinif_o", S); H = null; anaEkran(); }); }); }
  function listele(L, f, ac) {
    var u = document.createElement("ul"); u.className = "ls"; L.forEach(function (x) { var y = f(x), li = document.createElement("li"), b = document.createElement("button"); b.type = "button"; b.className = "st"; b.innerHTML = "<span><b>" + esc(y[0]) + "</b><small>" + esc(y[1]) + "</small></span>" + (y[2] && y[2][0] ? '<span class="et' + y[2][1] + '">' + y[2][0] + "</span>" : ""); b.onclick = function () { ac(x); }; li.appendChild(b); u.appendChild(li); }); ic.appendChild(u); return u;
  }

  /* ---------- hoca ---------- */
  function hocaAl() { var h0 = H; return ben({ op: "sinifHoca" }).then(function (j) { if (H !== h0) throw "eski"; V = j; var S = J("hp_sinif_o", {}); S[H.s] = { z: Date.now(), B: j.G.filter(function (g) { return !g.z; }).length }; LSs("hp_sinif_o", S); return j; }); }
  function hocaEkran() { if (!V || V.s !== H.s) bekle(H.ad); Promise.all([hocaAl(), DV() ? 0 : HPDers.al()]).then(function () { V.s = H.s; if (!sekme) ilkSekme(); if (sekme === "od" && !V.T.some(telli)) sekme = "t"; hocaCiz(); }).catch(function (h) { if (h !== "eski") olmadi(h, hocaEkran); }); }
  function ilkSekme() { sekme = V.T.some(telli) && !HPDers.veri().T.some(function (t) { return t.yer; }) ? "od" : "b"; }   /* çizelge tutmayan, yalnız ödev veren sınıf eskisi gibi ödevlerle açılır */
  function DV() { var v = HPDers.veri(); return v && v.s === H.s; }
  function telli(t) { return t.on && t.tel; }
  function adi(n) { var t = V.T.filter(function (x) { return x.n === n; })[0]; return t ? t.ad : "Ayrılan talebe"; }
  function davetY() { return "Selâmün aleyküm. " + V.ad + " sınıfına katılmak için bağlantıya dokunun, adınızı yazıp “Katıl” deyin.\n" + TABAN + "?k=" + V.kt; }
  function hocaCiz(sesli) {   /* sesli: ses ve ödev kısmı ayrı ekranda (EK.sesli) */
    var T = V.T.filter(function (t) { return t.on; }), B = V.T.filter(function (t) { return !t.on; });
    var TL = T.filter(telli), grup = function (ad, L, v) { return '<div class="se" role="group" aria-label="' + ad + '">' + L.map(function (x) { return '<button type="button" data-s="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + "</button>"; }).join("") + "</div>"; };
    yaz(V.ad, V.hoca + " · " + T.length + " talebe", sesli ? "" : grup("Bölüm", [["b", "Bugün"], ["c", "Çizelge"], ["t", "Talebeler"]].concat(TL.length ? [["od", "Ödevler"]] : []), sekme));   /* Ödevler (ses kaydı) yalnız bağlantıyla katılmış talebesi olanda sekmedir (1.1.2027: hocanın talebeleri yatılı, ses göndermiyor) */
    if (!sesli) ic.firstElementChild.onclick = function (e) { var b = e.target.closest("button"); if (b) { sekme = b.dataset.s; hocaCiz(); } };
    B.forEach(function (t) {
      var es = T.filter(function (x) { return x.ad.toLocaleLowerCase("tr") === t.ad.toLocaleLowerCase("tr"); })[0], k = html('<div class="ku"><p><b>' + esc(t.ad) + "</b> sınıfa katılmak istiyor." + (es ? " Bu isimde bir talebeniz var. Aynı kişiyse “Aynı talebe”ye dokunun, geçmişi kalır." : "") + '</p><div class="ikl"></div></div>'), i = k.querySelector(".ikl");
      var kabul = function (v, y) { return function () { var L = k.querySelectorAll("button"); [].forEach.call(L, function (b) { b.disabled = true; }); ben({ op: "sinifKabul", t: t.n, kabul: v, yerine: y || "" }).then(function () { return Promise.all([hocaAl(), HPDers.al()]); }).then(function () { V.s = H.s; ilkSekme(); hocaCiz(); }).catch(function (h) { [].forEach.call(L, function (b) { b.disabled = false; }); hata(h); }); }; };
      if (es) i.appendChild(dn("Aynı talebe", kabul(1, es.n), "an")); i.appendChild(dn(es ? "Başka kişi" : "Kabul et", kabul(1), es ? "ik" : "an")); i.appendChild(dn("Reddet", kabul(0), "ik kr"));
    });
    if (!sesli && sekme !== "od") {
      var kn = document.createElement("div"); ic.appendChild(kn); var bk = V.G.filter(function (g) { return !g.z; }).length; if (bk && sekme === "b") kn.appendChild(dn(bk + " okuyuş dinlemenizi bekliyor ›", function () { sekme = "od"; alt = "o"; hocaCiz(); }, "ik"));
      var ki = document.createElement("div"); kn.appendChild(ki); if (sekme === "b") HPDers.bugun(ki); else if (sekme === "c") HPDers.cizelge(ki);
      else { HPDers.talebeler(ki); if (!TL.length) ekle(dn("Ses kaydıyla ödev (isterseniz)", function () { git("sesli"); }, "ik")); ekle(emin(dn("Sınıfı kapat", null, "ik kr"), "Bütün dersler ve okuyuşlar silinir. Emin misiniz?", function () { return ben({ op: "sinifKapat" }).then(function () { LSs("hp_sinif_h", J("hp_sinif_h", []).filter(function (x) { return x.s !== H.s; })); ["hp_sinif_o", "hp_sinif_bek"].forEach(function (k) { var S = J(k, {}); delete S[H.s]; LSs(k, S); }); H = V = null; HPDers.unut(); anaEkran(); }); })); }
      secici(); if (sekme !== "c") yonetici(); return;
    }
    if (TL.length) { ic.insertAdjacentHTML("beforeend", grup("Ses kaydı", [["o", "Okuyuşlar"], ["d", "Ödevler"], ["k", "Karne"]], alt)); ic.lastElementChild.onclick = function (e) { var b = e.target.closest("button"); if (b) { alt = b.dataset.s; hocaCiz(sesli); } }; }
    if (alt === "k" && TL.length) { var kr = document.createElement("div"); ic.appendChild(kr); HPKarne.sinif(kr, R); return secici(); }
    if (!TL.length) { if (!B.length) html('<div class="ku"><p><b>Ses gönderecek talebelerinizi çağırın.</b></p><p>Telefonu olan talebeniz bu bağlantıyla katılır, siz kabul edersiniz. Ödev verir, gönderdiği okuyuşu dinlersiniz. Çizelge için buna gerek yoktur.</p></div>'); }
    else if (alt === "o") {
      var G = V.G.slice().sort(function (a, b) { return b.t - a.t; }), Y = G.filter(function (g) { return !g.z; }).reverse(), E = G.filter(function (g) { return g.z; });
      var satir = function (g) { return [adi(g.n), g.y + " · " + dk(g.sn) + " · " + zaman(g.t), g.z ? ET[g.r] : g.hs ? [g.hs + " uyarı", ""] : null]; }, ac = function (g) { git("gonderi", g.id); };
      html("<h2>Dinlenecekler</h2>"); if (Y.length) listele(Y, satir, ac); else html('<p class="sa">Bekleyen okuyuş yok.</p>'); if (E.length) { html("<h2>Dinledikleriniz</h2>"); listele(E, satir, ac); }
    } else {
      ekle(dn("Ödev ver", function () { git("odev"); })); var O = V.O.slice().sort(function (a, b) { return b.t - a.t; }); if (!O.length) html('<p class="sa">Henüz ödev vermediniz.</p>');
      else listele(O, function (o) { var K = kisiler(o), n = K.filter(function (t) { return V.G.some(function (g) { return g.o === o.id && g.n === t.n; }); }).length; return [o.y, (o.ez ? "Ezber" : "Yüzünden") + " · son gün " + X.gunYaz(o.g) + " · " + (o.k && o.k.length ? K.map(function (t) { return t.ad; }).join(", ") : "bütün sınıf"), [n + " / " + K.length, n === K.length && n ? " y" : ""]]; }, function (o) { git("odevBak", o.id); });
    }
    html("<h2>Bağlantıyla katılma</h2>"); ekle(dn("Talebe çağır", function () { paylas(davetY()); }, TL.length ? "ik" : "an")); html('<p class="sa">Bağlantıyı sınıfın WhatsApp grubuna gönderin. Katılanı siz kabul edersiniz.</p>');
    ekle(emin(dn("Bağlantıyı yenile", null, "ik"), "Eski bağlantı çalışmaz olur. Yenilensin mi?", function () { return ben({ op: "sinifLink" }).then(function (j) { V.kt = j.kt; hocaCiz(sesli); }); }));
    secici(); yonetici();
  }
  function kisiler(o) { return V.T.filter(function (t) { return telli(t) && (!o.k || !o.k.length || o.k.indexOf(t.n) >= 0); }); }
  function hocaLazim(f) { if (V && V.s === H.s) return f(); bekle(); hocaAl().then(function () { V.s = H.s; f(); }).catch(function (h) { olmadi(h, anaEkran); }); }
  EK.sesli = function () { hocaLazim(function () { hocaCiz(1); }); };
  EK.talebe = function (n) { hocaLazim(function () { HPDers.lazim(function () {
    var G = V.G.filter(function (g) { return g.n === n; }).sort(function (a, b) { return b.t - a.t; }); var tl = V.T.some(function (t) { return t.n === n && t.tel; }); yaz(adi(n), V.ad, ""); HPDers.talebeUst(n); if (tl) { html("<h2>Okuyuşları</h2>"); ekle(dn("Karnesi", function () { git("karne", n); }, "ik")); }
    if (G.length) listele(G, function (g) { return [g.y, zaman(g.t) + (g.z ? " · " + g.hn + " yanlış" : ""), g.z ? ET[g.r] : ["Dinlenmedi", ""]]; }, function (g) { git("gonderi", g.id); }); else if (tl) html('<p class="sa">Henüz okuyuş göndermedi.</p>');
    ekle(emin(dn("Sınıftan çıkar", null, "ik kr"), "Kayıtları da silinir. Emin misiniz?", function () { return ben({ op: "sinifCikar", t: n }).then(function () { V = null; HPDers.unut(); history.back(); }); }));
  }); }); };
  /* ---------- karne (karne.js) ---------- */
  var R = { ben: ben, dn: dn, esc: esc, git: git, sureB: sureB, cuz: cuz, kopma: function () { return KOPTU; }, html: html, ekle: ekle, hata: hata, olmadi: olmadi, bekle: bekle, yaz: yaz, listele: listele, wa: wa, ana: function () { anaEkran(); }, yeni: function () { V = null; }, sinif: function () { return H && H.s; }, ad: function () { return V && V.ad || H.ad; } };
  Object.assign(EK, HPDers.kur(R));
  EK.karne = function (n) { if (!H) return anaEkran(); bekle("Karne"); var h0 = H; ben({ op: "sinifKarne" }).then(function (j) { if (H !== h0) return; var t = j.T.filter(function (x) { return !n || x.n === n; })[0]; if (!t) return anaEkran(); yaz(n ? t.ad : "Karnem", j.ad, '<div></div>'); HPKarne.kisi(ic.firstChild, R, j, t, H.rol === "h"); }).catch(function (h) { olmadi(h, function () { EK.karne(n); }); }); };
  EK.odevBak = function (id) { hocaLazim(function () {
    var o = V.O.filter(function (x) { return x.id === id; })[0]; if (!o) return anaEkran(); yaz(o.y, (o.ez ? "Ezber" : "Yüzünden") + " · son gün " + X.gunYaz(o.g), (o.n ? "<p>" + esc(o.n) + "</p>" : ""));
    listele(kisiler(o), function (t) { var k = X.hal(o, V.G.filter(function (g) { return g.n === t.n; })); return [t.ad, k === "" ? "Henüz göndermedi" : k === "g" ? "Gönderdi, dinlemenizi bekliyor" : k === 1 ? "Geçti" : "Yeniden okuyacak", k === "" ? null : ET[k]]; }, function (t) { var g = V.G.filter(function (g) { return g.n === t.n && g.o === id; }).sort(function (a, b) { return b.t - a.t; })[0]; if (g) git("gonderi", g.id); else git("talebe", t.n); });
    ekle(emin(dn("Ödevi kaldır", null, "ik kr"), "Kaldırılsın mı? Gönderilenler durur.", function () { return ben({ op: "sinifOdevSil", o: id }).then(function () { V = null; history.back(); }); }));
  }); };

  /* ---------- hoca: ödev verme ---------- */
  var SB = null, CZ = {};
  function sureB() { return SB ? Promise.resolve(SB) : fetch("../kuran-oku/veri/sure-bilgi.json").then(function (r) { if (!r.ok) throw KOPTU; return r.json(); }).then(function (j) { return SB = j; }); }   /* [sûre, adı, Arapçası, ayet sayısı, ilk sayfa, cüz] */
  function cuz(n) { return CZ[n] || (CZ[n] = fetch("../kuran-oku/veri/" + ("0" + n).slice(-2) + ".json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (j) { return j.map(function (a) { return [a[0] * 1000 + a[1], a[2], n]; }); }).catch(function () { delete CZ[n]; throw KOPTU; })); }
  function cuzler(a, b) { var P = []; for (var i = Math.max(1, a); i <= Math.min(30, b); i++) P.push(cuz(i)); return Promise.all(P).then(function (L) { return [].concat.apply([], L); }); }
  /* → { y, i, s, a, b, c } */
  function yerBul(f) {
    if (f.tur === "sayfa") {
      if (!(f.p1 >= 1 && f.p1 <= 604)) return Promise.reject("Sayfa numarasını yazın (1-604)."); var p2 = f.p2 || f.p1; if (p2 < f.p1 || p2 > 604) return Promise.reject("Son sayfa ilk sayfadan önce olamaz.");
      return cuzler(Math.floor((f.p1 - 1) / 20), Math.floor((p2 - 1) / 20) + 2).then(function (L) { L = L.filter(function (x) { return x[1] >= f.p1 && x[1] <= p2; }); var A = SB[Math.floor(L[0][0] / 1000) - 1][1], B = SB[Math.floor(L[L.length - 1][0] / 1000) - 1][1]; return { y: "Sayfa " + (p2 > f.p1 ? f.p1 + "-" + p2 : f.p1) + " (" + A + (B !== A ? " - " + B : "") + ")", i: L[0][0], s: L[L.length - 1][0], a: f.p1, b: p2, c: L[0][2] }; });
    }
    var s = SB[f.sure - 1], a1 = f.tur === "sure" ? 1 : f.a1, a2 = f.tur === "sure" ? s[3] : f.a2 || f.a1; if (!(a1 >= 1 && a2 >= a1 && a2 <= s[3])) return Promise.reject(s[1] + " sûresi " + s[3] + " ayettir. Ayetleri 1 ile " + s[3] + " arasında yazın.");
    return cuzler(s[5], (SB[f.sure] || [0, 0, 0, 0, 0, 30])[5]).then(function (L) { var b = function (v) { return L.filter(function (x) { return x[0] === v; })[0]; }, i = b(f.sure * 1000 + a1), z = b(f.sure * 1000 + a2); return { y: s[1] + (f.tur === "sure" ? " sûresi" : " " + (a2 > a1 ? a1 + "-" + a2 : a1)), i: i[0], s: z[0], a: i[1], b: z[1], c: i[2] }; });
  }
  EK.odev = function () { hocaLazim(function () { bekle("Ödev ver"); sureB().then(function () {
    var f = { tur: "ayet", ez: 0, k: [], g: gunS(7) }, T = V.T.filter(telli);
    yaz("Ödev ver", V.ad, '<fieldset><legend>Neresi okunacak?</legend><div class="cp" data-a="tur"><button type="button" data-v="ayet">Ayet aralığı</button><button type="button" data-v="sure">Sûre</button><button type="button" data-v="sayfa">Sayfa</button></div></fieldset>' +
      '<label class="al" id="fS">Sûre<select id="su">' + SB.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === 67 ? " selected" : "") + ">" + s[0] + ". " + esc(s[1]) + " (" + s[3] + " ayet)</option>"; }).join("") + '</select></label><div class="yan" id="fA"><label class="al">İlk ayet<input id="a1" type="number" inputmode="numeric" min="1" value="1"></label><label class="al">Son ayet<input id="a2" type="number" inputmode="numeric" min="1"></label></div><div class="yan" id="fP"><label class="al">İlk sayfa<input id="p1" type="number" inputmode="numeric" min="1" max="604"></label><label class="al">Son sayfa<input id="p2" type="number" inputmode="numeric" min="1" max="604"></label></div>' +
      '<fieldset><legend>Nasıl okunacak?</legend><div class="cp" data-a="ez"><button type="button" data-v="0">Yüzünden</button><button type="button" data-v="1">Ezberden</button></div></fieldset>' +
      '<fieldset><legend>Son gün</legend><div class="cp" data-a="g"><button type="button" data-v="' + gunS(1) + '">Yarın</button><button type="button" data-v="' + gunS(3) + '">3 gün</button><button type="button" data-v="' + gunS(7) + '">1 hafta</button></div></fieldset><label class="al">Başka gün<input id="gn" type="date" min="' + gunS(0) + '"></label>' +
      '<fieldset><legend>Kimlere?</legend><div class="cp" id="km"><button type="button" data-n="">Bütün sınıf</button>' + T.map(function (t) { return '<button type="button" data-n="' + t.n + '">' + esc(t.ad) + "</button>"; }).join("") + '</div></fieldset><label class="al">Not (isterseniz)<textarea id="nt" rows="2" maxlength="300"></textarea></label><p id="oz" class="sa" role="status"></p><p class="ht" role="alert"></p>');
    var $ = function (i) { return document.getElementById(i); }, no = 0;
    function topla() { f.sure = +$("su").value; f.a1 = +$("a1").value; f.a2 = +$("a2").value; f.p1 = +$("p1").value; f.p2 = +$("p2").value; }
    function ciz() {
      [].forEach.call(ic.querySelectorAll(".cp[data-a] button"), function (b) { b.setAttribute("aria-pressed", String(f[b.parentNode.dataset.a]) === b.dataset.v); }); [].forEach.call($("km").children, function (b) { b.setAttribute("aria-pressed", b.dataset.n ? f.k.indexOf(b.dataset.n) >= 0 : !f.k.length); });
      $("fS").hidden = f.tur === "sayfa"; $("fA").hidden = f.tur !== "ayet"; $("fP").hidden = f.tur !== "sayfa"; $("gn").value = f.g; topla(); var n = ++no;
      yerBul(f).then(function (y) { if (n === no && $("oz")) $("oz").textContent = y.y + (f.tur === "sayfa" ? "" : ", sayfa " + (y.b > y.a ? y.a + "-" + y.b : y.a)) + ". " + (f.ez ? "Ezberden" : "Yüzünden") + ", son gün " + X.gunYaz(f.g) + "."; }, function () { if (n === no && $("oz")) $("oz").textContent = ""; });
    }
    ic.onclick = function (e) { var b = e.target.closest(".cp button"); if (!b || !$("km")) return; if (b.parentNode.dataset.a) { var a = b.parentNode.dataset.a; f[a] = a === "ez" ? +b.dataset.v : b.dataset.v; } else if (b.parentNode.id === "km") { var i = f.k.indexOf(b.dataset.n); if (!b.dataset.n) f.k = []; else if (i < 0) f.k.push(b.dataset.n); else f.k.splice(i, 1); } else return; ciz(); };
    ic.oninput = function (e) { if (!$("km")) return; if (e.target.id === "gn" && e.target.value) f.g = e.target.value; if (e.target.id !== "nt") ciz(); }; kapa = function () { ic.onclick = ic.oninput = null; }; ciz();
    ekle(dn("Ödevi ver", function () { var b = this; topla(); b.disabled = true; hata(""); yerBul(f).then(function (y) { return ben({ op: "sinifOdev", o: Object.assign(y, { tur: f.tur, ez: f.ez, g: f.g, k: f.k, n: $("nt").value.trim() }) }); }).then(function () { V = null; alt = "d"; history.back(); }).catch(function (h) { b.disabled = false; hata(h); }); }));
  }).catch(function (h) { olmadi(h, EK.odev); }); }); };

  /* ---------- okuyuş: hoca dinler ve işaretler, talebe sonucu görür ---------- */
  var HARF = /[\u0621-\u064a\u0671-\u06d3]/, BOL = ["Temel", "Harfler", "Uzatma", "Tecvid"], ELLE = [["Harf", 2, "mahrec"], ["Hareke", 1, "hareke"], ["Uzatma", 3, "uzatma"], ["Tecvid", 4, "tecvid"], ["Atladı", 1, "atla"], ["Takıldı", 1, "takilma"]];
  function anlat(h) { var e = !h.ol && !h.du && ELLE.filter(function (x) { return x[2] === h.tur; })[0]; return e ? { mahrec: "Harf doğru çıkmadı.", hareke: "Hareke yanlış okundu.", uzatma: "Uzatma yanlış.", tecvid: "Tecvid kaidesine uyulmadı.", atla: "Kelime atlandı.", takilma: "Burada takıldı." }[h.tur] : HPOkuyus2.ez.acikla(h); }
  function nesne(x, hoca) { return { v: x[0], i: x[1], sv: x[2], tur: x[3], ol: x[4], du: x[5], t0: hoca ? 0 : x[6], t1: hoca ? 0 : x[7], el: hoca && x[6] === "h", not: hoca ? x[7] : "", y: x[8] < 0 ? null : x[8], sonra: x[9], bag: x[10] }; }
  EK.gonderi = function (id) {
    if (!H) return anaEkran(); var h0 = H; bekle("Okuyuş");
    ben({ op: "sinifGonderi", id: id }).then(function (j) {
      var a = j.o ? j.o.a : 0, b = j.o ? j.o.b : 0, v0 = j.K[0] || (j.g.h[0] || [])[0]; return (a ? HPOkuyus2.ez.ayetler(a, b) : Promise.resolve([])).then(function (AY) { if (H === h0 && history.state && history.state.v === id) okuyus(id, j, AY); });
    }).catch(function (h) { olmadi(h, function () { EK.gonderi(id); }); });
  };
  function okuyus(id, j, AY) {
    var g = j.g, HC = H.rol === "h", TS = J("hp_sinif_tas", {}), D = TS[id] || { k: {}, e: {}, n: {}, nt: "", us: [] }, W = {}, sec = "", KP = {}, a = new Audio(), url = "", son = 0, z = 0;
    HPOkuyus2.ez.bicim();
    if (HC && !TS[id] && g.z) { D.nt = g.nt; D.us = (g.us || []).slice(); g.h.forEach(function (x) { var k = x[0] + "/" + x[1]; if (x[7]) D.n[k] = x[7]; if (x[6] === "h") D.e[k] = [x[2], x[3]]; }); j.H.forEach(function (x, i) { D.k[i] = g.h.some(function (y) { return y[6] === "p" && y[0] === x[0] && y[1] === x[1] && y[2] === x[2] && y[3] === x[3] && y[8] === x[8]; }) ? 1 : 0; }); }
    /* L: ekranda görünen yanlışlar. Hocada programın uyarıları (no: sırası) ve kendi işaretleri, talebede yalnız hocanın onayladıkları */
    function liste() { return HC ? j.H.map(function (x, i) { var h = nesne(x); h.no = i; return h; }).concat(Object.keys(D.e).map(function (k) { var p = k.split("/"); return { v: p[0], i: +p[1], sv: D.e[k][0], tur: D.e[k][1], el: 1, ol: "", du: "", y: null }; })) : g.h.map(function (x) { return nesne(x, 1); }); }
    j.K.forEach(function (k) { W[k[0] + "/" + k[1]] = k; }); var KV = {}; j.K.forEach(function (k) { KV[k[0]] = 1; });
    if (j.o && !j.o.s) { var KL = AY.map(function (x, i) { return KV[x.v] ? i : -1; }).filter(function (i) { return i >= 0; }); if (KL.length) AY = AY.slice(KL[0], KL[KL.length - 1] + 1); }   /* ödevden ayrı okuyuş: yalnız okunan yer */
    else AY = AY.filter(function (x) { var p = x.v.split(":"), n = p[0] * 1000 + +p[1]; return n >= j.o.i && n <= j.o.s || KV[x.v]; });
    yaz(HC ? j.ad : g.y, HC ? g.y : zaman(g.t), (HC ? "" : '<div class="ku"><p><b>' + (!g.z ? "Hocanız henüz dinlemedi." : g.r === 1 ? "✓ Tamam, geçti." : "Hocanız yeniden okumanızı istedi.") + "</b></p>" + (g.nt ? "<p>" + esc(g.nt) + "</p>" : "") + (g.z ? '<p class="sa">' + (g.h.length ? "Hocanızın işaretlediği " + g.h.length + " yer renkli. Dokunup açıklamasını okuyun." : "Hocanız yanlış işaretlemedi, mâşâallah.") + "</p>" + HPKarne.tarz(g.us) : "") + "</div>") +
      '<div class="ca"><button type="button" aria-label="Dinle" disabled>' + OYNA + '</button><input type="range" min="0" max="1000" value="0" aria-label="Kaydın neresi" disabled><time>' + (g.ses ? "…" : "") + '</time></div>' + (HC ? '<div class="bo okyP" role="group" aria-label="Gösterilen uyarılar"></div>' : "") + '<p class="sa" id="ip"></p><div class="metin okyP"><div class="mt" lang="ar"></div></div><div id="ac" hidden></div><div id="sn"></div>');
    var ca = ic.querySelector(".ca"), oy = ca.querySelector("button"), cu = ca.querySelector("input"), sa = ca.querySelector("time"), mt = ic.querySelector(".mt"), ac = document.getElementById("ac"), sn = document.getElementById("sn"), ip = document.getElementById("ip"), bo = ic.querySelector(".bo"), KA = J("hp_sinif_kapali", {}), sonAn = 0;
    if (!g.ses) ca.innerHTML = '<span style="padding:9px 12px">Ses kaydı silinmiş, işaretler duruyor.</span>';
    if (!AY.length) ip.textContent = "Bu ödev kaldırıldığı için yazısı gösterilemiyor, sesi dinleyebilirsiniz."; else if (HC) ip.textContent = j.K.length ? (j.H.length ? "Programın uyarıları renkli; yanılabilir, son söz sizindir. " : "Program uyarı vermedi. ") + "Kelimeye dokununca oradan dinlenir." : "Program bu kaydı kontrol etmemiş. Dinlerken yanlış yaptığı kelimeye dokunup işaretleyin.";
    function sakla() { if (!HC) return; var T = J("hp_sinif_tas", {}); T[id] = D; var A = Object.keys(T); if (A.length > 40) delete T[A[0]]; LSs("hp_sinif_tas", T); }
    function sure() { return isFinite(a.duration) && a.duration || g.sn || 1; }
    /* ---- yazı ---- */
    function ciz() {
      KP = {}; liste().forEach(function (h) { var k = h.v + "/" + h.i; if (h.no != null && KA[h.sv] && D.k[h.no] !== 1) return; (KP[k] = KP[k] || []).push(h); });
      mt.innerHTML = AY.map(function (x) { var i = -1, L = x.y.split(" ").map(function (w) { if (!HARF.test(w)) return HPOkuyus2.ez.harfHtmlU(w, "", [], function () { return 1; }); i++; var k = x.v + "/" + i, E = (KP[k] || []).filter(function (h) { return D.k[h.no] !== 0; }), r = E[0] ? E[0].sv : 0;
        return '<button type="button" data-k="' + k + '" class="' + (r ? "uy1 r" + r : KP[k] ? "yn" : "") + (E.some(function (h) { return h.el || D.k[h.no] === 1; }) ? " v" : "") + (k === sec ? " se1" : "") + '">' + HPOkuyus2.ez.harfHtmlU(w, x.k[i] || "", E, function (h) { return h.sv; }) + "</button>"; }); return L.join(" ") + ' <span class="no">' + x.v.split(":")[1].replace(/\d/g, function (n) { return "٠١٢٣٤٥٦٧٨٩"[n]; }) + "</span>"; }).join(" ");
      if (bo) bo.innerHTML = BOL.map(function (b, i) { return '<button type="button" class="r' + (i + 1) + '" data-s="' + (i + 1) + '" aria-pressed="' + !KA[i + 1] + '"><b>' + j.H.filter(function (x) { return x[2] === i + 1; }).length + "</b>" + b + "</button>"; }).join("");
    }
    if (bo) bo.onclick = function (e) { var b = e.target.closest("button"); if (!b) return; var s = b.dataset.s; if (KA[s]) delete KA[s]; else KA[s] = 1; LSs("hp_sinif_kapali", KA); ciz(); ozet(); };
    function sirali() { return [].map.call(mt.querySelectorAll("button"), function (b) { return b.dataset.k; }).filter(function (k) { return KP[k]; }); }
    mt.onclick = function (e) { var b = e.target.closest("button"); if (b) kelime(b.dataset.k, 1); };
    function kelime(k, cal) {
      sec = k; [].forEach.call(mt.querySelectorAll(".se1"), function (b) { b.classList.remove("se1"); }); var b = [].filter.call(mt.querySelectorAll("button"), function (x) { return x.dataset.k === k; })[0]; if (!b) { ac.hidden = true; return; } b.classList.add("se1");
      var L = KP[k] || [], S = sirali(), x = S.indexOf(k), p = k.split("/"), w = W[k], on = "", sr = ""; if (x < 0) { var hep = [].map.call(mt.querySelectorAll("button"), function (y) { return y.dataset.k; }), n = hep.indexOf(k); S.forEach(function (y) { var m = hep.indexOf(y); if (m < n) on = y; else if (!sr) sr = y; }); } else { on = S[x - 1]; sr = S[x + 1]; }
      ac.innerHTML = '<div class="us okyP"><button type="button" aria-label="Önceki işaret"' + (on ? "" : " disabled") + '>‹</button><div class="kl">' + b.innerHTML + '</div><button type="button" aria-label="Sonraki işaret"' + (sr ? "" : " disabled") + '>›</button><button type="button" aria-label="Kapat">✕</button></div>';
      var U = ac.querySelectorAll(".us button"); U[0].onclick = function () { kelime(on, 1); }; U[1].onclick = function () { kelime(sr, 1); }; U[2].onclick = function () { sec = ""; ac.hidden = true; a.pause(); ciz(); };
      L.forEach(function (h) {
        var d = document.createElement("div"); d.className = "okyP"; d.innerHTML = '<p><span class="ci r' + h.sv + '">' + BOL[h.sv - 1] + "</span> " + anlat(h) + (h.not ? "<br><b>Hocanız:</b> " + esc(h.not) : "") + "</p>";
        if (HC && h.no != null) { var i = document.createElement("div"); i.className = "ikl"; [[1, "Yanlış"], [0, "Yanlış değil"]].forEach(function (y) { var q = dn(y[1], function () { D.k[h.no] = y[0]; sakla(); ciz(); ozet(); var s = L.some(function (m) { return m.no != null && D.k[m.no] == null; }) ? k : sirali().slice(sirali().indexOf(k) + 1).filter(function (m) { return KP[m].some(function (r) { return r.no != null && D.k[r.no] == null; }); })[0]; if (s && s !== k) kelime(s, 1); else kelime(k); }, "ik"); q.setAttribute("aria-pressed", D.k[h.no] === y[0]); i.appendChild(q); }); d.appendChild(i); }
        ac.appendChild(d);
      });
      if (w && w[2] >= 0 && g.ses) { var kl = dn("Bu kelimeyi dinle", function () { calYer(k); }, "ik"); ac.appendChild(kl); }
      if (HC) {
        var e = document.createElement("div"); e.innerHTML = '<p class="sa">' + (L.length ? "Başka bir yanlışı varsa:" : "Yanlış okuduysa işaretleyin:") + '</p><div class="cp">' + ELLE.map(function (y, n) { return '<button type="button" data-n="' + n + '" aria-pressed="' + !!(D.e[k] && D.e[k][1] === y[2]) + '">' + y[0] + "</button>"; }).join("") + '</div><input maxlength="200" placeholder="Bu kelime için not" aria-label="Bu kelime için not">';
        e.querySelector(".cp").onclick = function (m) { var q = m.target.closest("button"); if (!q) return; var y = ELLE[q.dataset.n]; if (D.e[k] && D.e[k][1] === y[2]) delete D.e[k]; else D.e[k] = [y[1], y[2]]; sakla(); ciz(); ozet(); kelime(k); };
        var t = e.querySelector("input"); t.value = D.n[k] || ""; t.oninput = function () { if (t.value.trim()) D.n[k] = t.value.trim(); else delete D.n[k]; sakla(); }; ac.appendChild(e);
      }
      ac.hidden = false; var r = b.getBoundingClientRect(), us = ca.getBoundingClientRect().bottom + 6, al = innerHeight - ac.offsetHeight - 10; if (r.top < us || r.bottom > al) scrollBy({ top: r.top - Math.max(us, (us + al - r.height) / 2), behavior: "smooth" }); if (cal) calYer(k);
    }
    /* ---- ses: kelimenin biraz öncesinden sonrasına ---- */
    function calYer(k) { var w = W[k], h = (KP[k] || []).filter(function (x) { return x.t1 > x.t0; })[0], t0 = w && w[2] >= 0 ? w[2] : h ? h.t0 : -1, t1 = w && w[2] >= 0 ? w[3] : h ? h.t1 : -1; if (t0 < 0 || !a.src) return; sonAn = t1 + .35; a.currentTime = Math.max(0, t0 - .35); a.play().catch(function () {}); }
    oy.onclick = function () { sonAn = 0; if (a.paused) a.play().catch(function () { hata("Ses çalınamadı. Yeniden deneyin."); }); else a.pause(); };
    cu.oninput = function () { sonAn = 0; a.currentTime = cu.value / 1000 * sure(); goster(); };
    var ZL = j.K.filter(function (k) { return k[2] >= 0; });
    function goster() {
      var t = a.currentTime; if (sonAn && t >= sonAn) { sonAn = 0; a.pause(); } cu.value = Math.round(t / sure() * 1000); sa.textContent = dk(a.paused && !t ? sure() : t);
      var k = a.paused ? null : ZL.filter(function (x) { return t >= x[2] && t < x[3]; })[0], ad = k ? k[0] + "/" + k[1] : ""; if (ad !== son) { son = ad; [].forEach.call(mt.querySelectorAll("button"), function (b) { b.classList.toggle("cl", b.dataset.k === ad); }); }
    }
    ["play", "pause", "ended"].forEach(function (o) { a.addEventListener(o, function () { oy.innerHTML = a.paused ? OYNA : DUR; oy.setAttribute("aria-label", a.paused ? "Dinle" : "Durdur"); clearInterval(z); if (!a.paused) z = setInterval(goster, 80); goster(); }); }); a.addEventListener("loadedmetadata", goster);
    var iptal = false; kapa = function () { iptal = true; clearInterval(z); a.pause(); if (url) URL.revokeObjectURL(url); };
    if (g.ses) (function al(i, P) {
      if (iptal) return; if (i >= g.pn) { url = URL.createObjectURL(new Blob(P, { type: "audio/mpeg" })); a.src = url; oy.disabled = cu.disabled = false; sa.textContent = dk(g.sn); return; }
      ben({ op: "sinifSesAl", id: id, i: i }).then(function (r) { var b = atob(r.v), u = new Uint8Array(b.length); for (var n = 0; n < b.length; n++) u[n] = b.charCodeAt(n); P.push(u); if (!iptal) { sa.textContent = "%" + Math.round((i + 1) / g.pn * 100); al(i + 1, P); } }).catch(function (h) { if (iptal) return; sa.textContent = "açılamadı"; oy.disabled = false; oy.onclick = function () { EK.gonderi(id); }; });
    })(0, []);
    /* ---- sonuç ---- */
    function sayim() { var y = 0, b = 0, x = 0; j.H.forEach(function (h, i) { if (D.k[i] === 1) y++; else if (D.k[i] === 0) x++; else b++; }); return { y: y + Object.keys(D.e).length, b: b, x: x }; }
    function ozet() { var e = document.getElementById("oz"); if (!e) return; var s = sayim(); e.textContent = (s.y ? s.y + " yanlış işaretlediniz. " : "Henüz yanlış işaretlemediniz. ") + (s.b ? s.b + " uyarıya karar vermediniz; bunlar talebeye gösterilmez, sayılmaz." : ""); }
    if (HC) {
      sn.innerHTML = '<h2>Değerlendirme</h2><p class="sa" id="oz"></p><div id="us"></div><textarea class="nt" rows="2" maxlength="500" placeholder="Talebenize not (isterseniz)" aria-label="Talebenize not"></textarea><p class="ht" role="alert"></p><div class="ikl" style="margin:10px 0 14px"></div>';
      var nt = sn.querySelector("textarea"), ik = sn.querySelector(".ikl"); nt.value = D.nt || ""; nt.oninput = function () { D.nt = nt.value; sakla(); };
      D.us = D.us || []; HPKarne.tarzSec(sn.querySelector("#us"), D.us, sakla);
      var yolla = function (r) { return function () {
        var B = ik.querySelectorAll("button"), s = sayim(), Y = j.H.map(function (x, i) { return D.k[i] === 1 ? [x[0], x[1], x[2], x[3], x[4], x[5], "p", D.n[x[0] + "/" + x[1]] || "", x[8], x[9], x[10]] : null; }).filter(Boolean); [].forEach.call(B, function (b) { b.disabled = true; });
        Object.keys(D.e).forEach(function (k) { var p = k.split("/"); Y.push([p[0], +p[1], D.e[k][0], D.e[k][1], "", "", "h", D.n[k] || "", -1, 0, 0]); });
        ben({ op: "sinifDegerlendir", id: id, r: r, nt: nt.value.trim(), H: Y, x: s.x, us: [0, 1, 2, 3].map(function (i) { return D.us[i] || 0; }) }).then(function () { var T = J("hp_sinif_tas", {}); delete T[id]; LSs("hp_sinif_tas", T); V = null; history.back(); }).catch(function (h) { [].forEach.call(B, function (b) { b.disabled = false; }); hata(h); }); }; };
      ik.appendChild(dn("Tamam, geçti", yolla(1))); ik.appendChild(dn("Tekrar okusun", yolla(2), "an")); sn.appendChild(document.createElement("p")).outerHTML = '<p class="sa">Değerlendirdiğiniz okuyuşun sesi 7 gün, dinlemediğinizin sesi 30 gün sonra silinir. İşaretleriniz kalır.</p>';
    }
    if (g.ses || !g.z) sn.appendChild(emin(dn(HC || g.z ? "Ses kaydını sil" : "Bu okuyuşu sil", null, "ik kr"), "Silinsin mi?", function () { return ben({ op: "sinifGonderiSil", id: id }).then(function () { V = null; history.back(); }); }));
    ciz(); ozet();
  }

  /* ---------- açılış ---------- */
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("../sw.js", { scope: "../" }).catch(function () {});
  var kt = Q.get("k"), dv = Q.get("d"); if (kt || dv) try { history.replaceState(null, "", TABAN); } catch (e) {} else if (history.state) try { history.replaceState(null, ""); } catch (e) {}
  if (dv && /^[0-9a-f]{64}$/.test(dv)) kurEkran(dv); else if (kt) katil(kt); else anaEkran();
})();
