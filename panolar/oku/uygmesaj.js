/* Hatim Panoları – "📲 Uygulama": WhatsApp ve SMS düğmelerinin yanında, aynı yazıyı kişinin okuma uygulamasına gönderir (Hatimyeral: duyuruGonder, bil: 1).
   Panolar, mesajlar.js, mubarek ve okuma uygulamasının yönetici ekranları (yonetici, yardimci, sorumlu) ortak kullanır; yalnız yönetici şifresi kayıtlı cihazda çalışır.
   Göndermeden önce kişinin mesajı nasıl göreceği (bildirim düşer / açınca görür / uygulamaya girmemiş) yazılıp sorulur.
   HPUyg: { olur(), dugme(ad, metin, bitti, o) → <button> ya da null, bas(düğme, L, bitti, o) }   L: [{ n: isim, m: yazı }]
   o: { sor(yazı, evet, f): sayfanın kendi soru penceresi (yoksa confirm), yaz(yazı): sonucu gösterir (yoksa düğmede / alert) } */
(function () {
  "use strict";
  if (window.HPUyg) return;
  var API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec", COK = 500;
  var anahtar = function () { try { return localStorage.getItem("hp_key") || ""; } catch (e) { return ""; } };
  var fold = function (s) { return String(s || "").toLocaleLowerCase("tr").replace(/[âà]/g, "a").replace(/[îì]/g, "i").replace(/[ûù]/g, "u").replace(/\s+/g, " ").trim(); };
  function post(g) { g.k = anahtar(); return fetch((window.HP_APILER || [])[0] || API, { method: "POST", body: JSON.stringify(g), redirect: "follow" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  /* Kişiye özel link (oku/?t=kod) uygulama içi mesaja konmaz: mesajı o isimle giren herkes okuyabilir, kişi de zaten uygulamadadır */
  function linksiz(m) { return String(m || "").replace(/(?:^|\n)(?:[^\n]*:[ \t]*\n)?[^\n]*\/oku\/?\?t=\S*[^\n]*/g, "").replace(/\n{3,}/g, "\n\n").trim(); }
  /* kimin telefonuna bildirim düşer (duyuruKisiler: d 2, 1, 0); sayfa açıkken 10 dakika hatırlanır */
  var K = null, kz = 0;
  function kisiler() {
    if (K && Date.now() - kz < 6e5) return Promise.resolve(K);
    return post({ op: "duyuruKisiler" }).then(function (j) { if (!j || !j.liste) return null; K = {}; kz = Date.now(); j.liste.forEach(function (x) { K[fold(x.ad)] = x.d; }); return K; }, function () { return null; });
  }
  function soruYaz(L, D) {
    var n = L.length, s = [0, 0, 0]; if (D) L.forEach(function (x) { s[D[fold(x.n)] || 0]++; });
    if (n === 1) return L[0].n + " kişisine uygulama içinden mesaj gönderilsin mi?" + (!D ? "" : s[2] ? " Telefonuna bildirim düşer." : s[1] ? " Telefonuna bildirim düşmez, uygulamayı açınca görür." : " ⚠ Son 90 günde uygulamaya girdiği görülmedi, mesajı görmeyebilir.");
    return n + " kişiye uygulama içinden mesaj gönderilsin mi?" + (!D ? "" : " " + [s[2] ? s[2] + " kişiye bildirim düşer" : "", s[1] ? s[1] + " kişi uygulamayı açınca görür" : "", s[0] ? "⚠ " + s[0] + " kişinin uygulamaya girdiği görülmedi" : ""].filter(Boolean).join(", ") + ".");
  }
  function bas(b, L, bitti, o) {
    o = o || {}; var y = b.textContent, uyar = o.yaz || function (m) { alert(m); };
    L = L.map(function (x) { return { n: String(x.n || "").trim(), m: linksiz(x.m) }; }).filter(function (x) { return x.n && x.m; });
    if (!L.length) return uyar("⚠ Önce mesajı yazın.");
    if (L.length > COK) return uyar("⚠ Bir seferde en çok " + COK + " kişiye gönderilir.");
    var ac = function () { b.disabled = false; b.textContent = y; };
    b.disabled = true; b.textContent = "Bakılıyor…";
    kisiler().then(function (D) {
      ac(); if (!b.isConnected) return;
      (o.sor || function (m, e, f) { if (confirm(m)) f(); })(soruYaz(L, D), "Gönder", function () {
        b.disabled = true; b.textContent = "Gönderiliyor…";
        post({ op: "duyuruGonder", bil: 1, L: L }).then(function (j) {
          if (!j || !j.ok) { ac(); return uyar("⚠ " + (j && j.error === "auth" ? "Panoların şifresi kabul edilmedi." : (j && j.error) || "Gönderilemedi.")); }
          b.textContent = "✓ Gönderildi"; setTimeout(ac, 2500);
          if (o.yaz) o.yaz("✓ Mesaj gönderildi. " + (L.length === 1 ? (j.bil ? "Telefonuna bildirim düştü." : "Uygulamayı açınca görecek.") : (j.bil || 0) + " kişinin telefonuna bildirim gitti" + (L.length > (j.bil || 0) ? ", ötekiler uygulamayı açınca görecek." : ".")));
          if (bitti) bitti(j);
        }, function () { ac(); uyar("⚠ Bağlantı koptu; mesaj gitmiş olabilir. Yeniden göndermeden önce Mesajlar'dan bakın."); });
      });
    });
  }
  /* ad, metin: değer ya da işlev */
  function dugme(ad, metin, bitti, o) {
    if (!anahtar()) return null; var al = function (v) { return typeof v === "function" ? v() : v; };
    if (!al(ad)) return null;
    var b = document.createElement("button"); b.type = "button"; b.textContent = "📲 Uygulama"; b.title = "Aynı mesajı okuma uygulaması içinden gönder"; b.setAttribute("aria-label", b.title);
    b.onclick = function () { bas(b, [{ n: al(ad), m: al(metin) }], bitti, o); };
    return b;
  }
  window.HPUyg = { olur: function () { return !!anahtar(); }, dugme: dugme, bas: bas };
})();
