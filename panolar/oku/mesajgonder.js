/* Hatim Panoları – okuma uygulaması: "Mesaj gönder" sayfası (yalnız yönetici cihazı; Bugün → Mesaj gönder).
   Yazı yazılır, kişi seçilir (ya da uygulamayı kullanan herkes), okuyucunun göreceği hâli görülür, sonra gönderilir (Hatimyeral: duyuruGonder, bil: 1).
   Mesaj telefona bildirim olarak düşer, dokununca bütün ekranda açılır (mesaj.js); bildirime izin vermeyen uygulamayı açınca kartta görür (gunluk.js).
   "Önce bana gönder" yalnız bu cihazda girilmiş isme gönderir. */
(function () {
  "use strict";
  var LSg = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  if (!LSg("hp_key")) return;
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  function post(g) { g.k = LSg("hp_key"); return fetch((window.HP_APILER || [])[0], { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  var hataYaz = function (j) { return j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : j && /işlem/i.test(j.error || "") ? "Sunucu henüz yenilenmedi; 10 dakika sonra tekrar deneyin." : (j && j.error) || "Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; };
  /* Yenilenmemiş sunucu, tanımadığı isteğe de "auth" der: şifresiz duyuruAnahtar'a cevap veriyorsa şifre gerçekten yanlıştır */
  var YENI = "Sunucu bu sayfa için henüz yenilenmedi; 10-15 dakika sonra tekrar deneyin.";
  function hataBul(j) { return j && j.error === "auth" ? post({ op: "duyuruAnahtar" }).then(function (x) { return x && x.a ? hataYaz(j) : YENI; }, function () { return hataYaz(); }) : Promise.resolve(hataYaz(j)); }
  var DR = ["Son 90 günde uygulamaya girmemiş", "📱 Uygulamayı açınca görür", "🔔 Telefonuna bildirim düşer"], COK = 500;

  function sayfa() {
    var Y = window.HPYon; if (!Y || !Y.katman || !window.HPMesaj) return;
    var d = Y.katman("Mesaj gönder"), gv = d.querySelector(".gv"), S = "Selamünaleyküm.\n", H = Y.hazirlar("mesaj", [["Yeni yazı", S, 1], ["Hatırlatma", S + "Okuma yerinizi hatırlatmak isterim. Müsait olduğunuzda okuyabilirsiniz.\nAllah kabul etsin."]]);
    var K = null, sec = {}, hata = "", mesgul = false;
    gv.innerHTML = '<div class="ic"><h4>Mesaj</h4><textarea class="ara gM" rows="6" maxlength="3000" aria-label="Mesaj"></textarea><div class="gH"><button type="button" data-ben>📲 Önce bana gönder</button></div><p class="tsN">Mesaj kişinin ismine bağlıdır: uygulamaya o isimle giren herkes okuyabilir.</p>' +
      '<h4>Kimlere</h4><div class="gH" style="margin:0 0 8px"><button type="button" data-hep="1">Uygulamayı kullanan herkes</button><button type="button" data-hep="0">Hiçbiri</button></div><input class="ara" type="search" placeholder="İsim ara" aria-label="İsim ara" autocomplete="off"><div data-liste></div>' +
      '<div data-alt style="position:sticky;bottom:0;margin-top:12px;padding:8px 0 12px;background:var(--bg)"><p class="tsN" role="status" style="margin:0 4px 8px;font-size:.95rem;color:var(--ink)"></p><div class="dg" style="margin:0"><button type="button" class="ana" data-gor></button></div></div></div>';
    var ic = gv.firstChild, ta = ic.querySelector("textarea"), ara = ic.querySelector("input[type=search]"), li = ic.querySelector("[data-liste]"), son = ic.querySelector("[data-gor]"), ben = ic.querySelector("[data-ben]");
    var tk = Y.taslakKutu({ H: H, n: 0, yer: "mesaj", al: function () { return ta.value; }, koy: function (m) { ta.value = m; dugme(); } });
    ta.value = H[0][1]; ta.parentNode.insertBefore(tk.ust, ta); ta.parentNode.insertBefore(tk.alt, ta.nextSibling);
    var nt = ic.querySelector("[data-alt] [role=status]");   /* taslak kutusunun kendi durum yazısı da var */
    document.body.appendChild(d);
    var secili = function () { return (K || []).filter(function (k) { return sec[k.ad]; }); };
    /* yalnız selam yazılıysa mesaj boş sayılır */
    var bos = function () { var m = ta.value.trim(); return !m || m === S.trim(); };
    function dugme() {
      var n = secili().length; son.textContent = n ? "Son hâlini gör (" + n + " kişi)" : "Kişi seçin"; son.disabled = mesgul || !n || bos(); ben.disabled = mesgul || !ta.value.trim(); ben.style.opacity = ben.disabled ? .5 : "";
    }
    function liste() {
      if (!K) { li.innerHTML = '<p class="msj">' + esc(hata || "Yükleniyor…") + "</p>"; return dugme(); }
      var a = fold(ara.value), L = K.filter(function (k) { return !a || fold(k.ad).indexOf(a) > -1; });
      li.innerHTML = L.length ? '<div class="ls">' + L.map(function (k) { return '<button type="button" class="ks" role="checkbox" aria-checked="' + !!sec[k.ad] + '" data-k="' + esc(k.ad) + '"><span class="tsK">' + (sec[k.ad] ? "✓" : "") + '</span><span class="n">' + esc(k.ad) + "<small>" + DR[k.d] + "</small></span></button>"; }).join("") + "</div>" : '<p class="msj">Bu isimde kimse yok.</p>';
      dugme();
    }
    function gonder(L, f) {
      if (mesgul) return; mesgul = true; nt.textContent = "Gönderiliyor…"; dugme();
      var m = ta.value.trim();
      post({ op: "duyuruGonder", bil: 1, L: L.map(function (n) { return { n: n, m: m }; }) }).then(function (j) { if (j && j.ok) nt.textContent = f(j); else return hataBul(j).then(function (h) { nt.textContent = "⚠ " + h; }); }, function () { nt.textContent = "⚠ Bağlantı koptu; mesaj gitmiş olabilir. Yeniden göndermeden önce bir kişiye sorun."; })
        .then(function () { mesgul = false; if (d.isConnected) liste(); });
    }
    ta.oninput = function () { tk.degisti(); dugme(); }; ara.oninput = liste;
    li.onclick = function (e) {
      var b = e.target.closest("[data-k]"), k = b && b.getAttribute("data-k"); if (!b) return;
      if (sec[k]) delete sec[k]; else sec[k] = 1;
      b.setAttribute("aria-checked", !!sec[k]); b.querySelector(".tsK").textContent = sec[k] ? "✓" : ""; dugme();
    };
    ic.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hep]"); if (!b || !K) return;
      sec = {}; if (b.getAttribute("data-hep") === "1") K.forEach(function (k) { if (k.d) sec[k.ad] = 1; }); liste();
    });
    ben.onclick = function () {
      var ad = LSg("hp_oku_ad"), a = LSg("hp_oku_a"); if (!ad) { nt.textContent = "⚠ Bu telefonda isimle giriş yapılmamış."; return; }
      mesgul = true; nt.textContent = "Hazırlanıyor…"; dugme();
      HPMesaj.kaydol(true).then(function (v) {
        mesgul = false;
        gonder([a ? a + " (" + ad + ")" : ad], function (j) { return j.bil ? "✓ Yalnız size gönderildi. Birazdan telefonunuza bildirim düşer; dokunup deneyin." : "Mesaj kaydedildi ama bildirim düşmedi" + (v ? "." : ": bu telefonda uygulamanın bildirim izni kapalı görünüyor.") + " Uygulamayı yeniden açınca kartta görürsünüz."; });
      });
    };
    son.onclick = function () {
      var L = secili(), n = L.length, b = L.filter(function (k) { return k.d === 2; }).length;
      if (n > COK) { nt.textContent = "⚠ Bir seferde en çok " + COK + " kişiye gönderilir."; return; }
      HPMesaj.goster({ m: ta.value.trim() }, { alt: n === 1 ? L[0].ad + " böyle görecek" : n + " kişi böyle görecek" + (b ? "; " + b + " kişiye bildirim düşer" : ""), git: "Gönder (" + n + " kişi)", f: function () {
        gonder(L.map(function (k) { return k.ad; }), function (j) { sec = {};   /* aynı kişilere yanlışlıkla ikinci kez gitmesin */
          return "✓ Mesaj " + n + " kişiye gönderildi. " + (j.bil ? j.bil + " kişinin telefonuna bildirim gitti" + (n > j.bil ? ", ötekiler uygulamayı açınca görecek." : ".") : "Uygulamayı açınca görecekler."); });
      } });
    };
    liste();
    post({ op: "duyuruKisiler" }).then(function (j) { if (j && j.liste) K = j.liste.sort(function (x, y) { return (y.d ? 1 : 0) - (x.d ? 1 : 0) || x.ad.localeCompare(y.ad, "tr"); }); else return hataBul(j).then(function (h) { hata = h; }); }, function () { hata = hataYaz(); }).then(function () { if (d.isConnected) liste(); });
  }
  window.HPMesajGonder = sayfa;
})();
