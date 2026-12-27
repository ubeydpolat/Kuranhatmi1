/* Hatim Panoları – okuma uygulaması: "Mesaj gönder" sayfası (yalnız yönetici cihazı; Bugün → Mesaj gönder).
   Yazı yazılır, kişi seçilir (ya da uygulamayı kullanan herkes), okuyucunun göreceği hâli görülür, sonra gönderilir (Hatimyeral: duyuruGonder, bil: 1).
   Mesaj telefona bildirim olarak düşer, dokununca bütün ekranda açılır (mesaj.js); bildirime izin vermeyen uygulamayı açınca kartta görür (gunluk.js).
   "Önce bana gönder" yalnız bu cihazda girilmiş isme gönderir.
   "Gönderilenler": son 30 günün mesajları ve kimlere gittiği (duyuruGiden). Okuyucu mesajı bildirim çubuğunda okuyup açmamış olabilir: "okumadı" denmez, "okuduğu görülmedi" denir. */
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

  /* ---------- ulaştı haberi: ekran açıkken sunucuya sorulur ---------- */
  var SES = "hp_msj_ulasti";
  /* aynı mesaj için bir kez, kısa ve hafif; ses ayarı talimat düğmesinin penceresinde (hp_ses_kapali) */
  function ulastiSes(id) { var E = []; try { E = JSON.parse(LSg(SES)) || []; } catch (e) {} if (E.indexOf(id) > -1) return; try { localStorage.setItem(SES, JSON.stringify(E.concat(id).slice(-60))); } catch (e) {} if (window.HPHaberSes) HPHaberSes(1); }
  /* d açık kaldıkça: idler() → sorulacak numaralar; gel(hal). İlk dakika 5 saniyede, sonra 15 saniyede bir, en çok 10 dakika; basla() yeniden sayar */
  function izle(d, idler, gel) {
    var bas = 0, z = null;
    function sor() {
      z = null; if (!d.isConnected || Date.now() - bas > 6e5) return;
      var I = document.hidden ? [] : idler();
      (I.length ? post({ op: "duyuruHal", ids: I }).then(function (j) { if (j && j.hal && d.isConnected) gel(j.hal); }, function () {}) : Promise.resolve()).then(kur, kur);
    }
    function kur() { clearTimeout(z); z = setTimeout(sor, Date.now() - bas < 6e4 ? 5000 : 15000); }
    return function () { bas = Date.now(); clearTimeout(z); z = setTimeout(sor, 2500); };
  }
  var yeniMi = function (t) { return Date.now() - Date.parse(t) < 864e5; };

  /* ---------- Gönderilenler ---------- */
  function gidenler() {
    var d = HPYon.katman("Gönderilenler"), gv = d.querySelector(".gv");
    var yaz = function (h) { gv.innerHTML = '<div class="ic">' + h + "</div>"; };
    var saat = function (z) { return new Date(z).toLocaleString("tr-TR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" }); };
    var hal = function (x, iz) { return x.o ? "✅ Okudu · " + saat(x.o) : x.u ? "📬 Telefonuna ulaştı, okuduğu görülmedi" : !iz ? "Ulaştığı o zaman kaydedilmiyordu" : x.b ? "🔔 Bildirim gönderildi, telefonuna ulaştığı görülmedi" : "📱 Henüz ulaşmadı, uygulamayı açınca görür"; };
    var satir = function (x, iz) { return '<div class="gdK">' + esc(x.n) + "<small>" + hal(x, iz) + "</small>" + (x.m ? '<div class="gdM">' + esc(x.m) + "</div>" : "") + "</div>"; };
    yaz('<p class="msj">Yükleniyor…</p>'); document.body.appendChild(d);
    var J = null, yn = {}, basla = izle(d, function () { return (J || []).filter(function (x) { return x.id && x.iz && yeniMi(x.t) && x.L.some(function (y) { return !y.o; }); }).slice(0, 20).map(function (x) { return x.id; }); }, function (H) {
      var de = 0; yn = {};
      J.forEach(function (x) { (H[x.id] || []).forEach(function (h) { var y = x.L.filter(function (z) { return z.n === h.n; })[0]; if (!y) return;
        if (h.u && !y.u) { y.u = h.u; de = 1; if (!h.o) { yn[x.id] = 1; ulastiSes(x.id); } } if (h.o && !y.o) { y.o = h.o; de = 1; } }); });
      if (de) liste();
    });
    gv.addEventListener("click", function (e) {
      var b = e.target.closest("[data-sil]"); if (!b) return; var x = J[+b.getAttribute("data-sil")], c = x.L.length;
      HPEminSil({ b: c > 1 ? "Mesaj " + c + " kişiden silinsin mi?" : "Mesaj silinsin mi?", p: "Emin misiniz? Okumayanların telefonundaki bildirim “Bu mesaj silindi” olur; okuyan okumuş olur." }, function () {
        b.disabled = true; b.textContent = "Siliniyor…";
        post({ op: "duyuruGeriAl", id: x.id }).then(function (j) { if (!j || !j.ok) return hataBul(j).then(function (h) { throw h; }); J.splice(J.indexOf(x), 1); liste(); }).catch(function (h) { b.disabled = false; b.textContent = "⚠ Silinemedi, tekrar deneyin"; });
      }, d);
    });
    post({ op: "duyuruGiden" }).then(function (j) {
      if (!j || !j.liste) return hataBul(j).then(function (h) { yaz('<p class="msj">' + esc(h) + "</p>"); });
      J = j.liste; liste(); basla();
    }, function () { yaz('<p class="msj">' + esc(hataYaz()) + "</p>"); });
    function liste() {
      var ac = {}, us = gv.scrollTop; [].forEach.call(gv.querySelectorAll("details[open]"), function (e) { ac[e.getAttribute("data-id")] = 1; });   /* yenilenince açık olan açık kalır */
      if (!J.length) return yaz('<p class="msj">Son 30 günde gönderilen mesaj yok.</p>');
      yaz('<p class="tsN">Son 30 günün mesajları. Dokununca kimlere gittiği açılır. Mesajı yalnız bildirim çubuğunda okuyan “okudu” diye görünmez.</p><div style="height:8px"></div>' + J.map(function (x, i) {
        var n = x.L.length, say = function (v) { return x.L.filter(function (y) { return y[v]; }).length; }, o = say("o"), u = x.L.filter(function (y) { return y.u || y.o; }).length, L = x.L.slice().sort(function (p, q) { return (q.o ? 4 : q.u ? 2 : q.b || 0) - (p.o ? 4 : p.u ? 2 : p.b || 0) || p.n.localeCompare(q.n, "tr"); });
        return '<details class="gd' + (yn[x.id] ? " yn" : "") + '" data-id="' + esc(x.id || "") + '"' + (x.id && ac[x.id] ? " open" : "") + '><summary><b>' + esc(new Date(x.t).toLocaleString("tr-TR", { day: "numeric", month: "long", weekday: "long", hour: "2-digit", minute: "2-digit" })) + '</b><div class="gdM">' + esc(x.m || "Her kişiye ayrı yazı") + "</div><small>" + (n === 1 ? esc(x.L[0].n) + "<br>" + hal(x.L[0], x.iz) : n + " kişi" + (x.iz || u ? " · 📬 " + u + " kişiye ulaştı · ✅ " + o + " kişi okudu" : "")) + "</small></summary>" + L.map(function (y) { return satir(y, x.iz); }).join("") + (x.id ? '<div class="gdK"><button type="button" class="gdS" data-sil="' + i + '">' + (n > 1 ? "Herkesten sil" : "Mesajı sil") + "</button></div>" : "") + "</details>";
      }).join("")); gv.scrollTop = us;
    }
  }
  /* ---------- Gelenler: okuyucuların yazdıkları, kişi kişi (duyuruYazisma) ---------- */
  function gelenler(bitti) {
    var d = HPYon.katman("Gelenler"), gv = d.querySelector(".gv"), Y = null;
    function yaz(h) { gv.innerHTML = '<div class="ic">' + (h || (Y.length ? '<div class="ls">' + Y.map(function (y, i) {
      var s = y.L[y.L.length - 1]; return '<button type="button" class="ks" data-i="' + i + '"><span class="n">' + esc(y.n) + '<small class="ysO">' + (s.g ? "" : "Siz: ") + esc(s.m.replace(/\s+/g, " ")) + "</small></span>" + (y.yeni ? '<span class="ysY">' + y.yeni + "</span>" : "") + '<span class="o">' + esc(kisaSaat(s.t)) + "</span></button>"; }).join("") + "</div>" : '<p class="msj">Henüz yazan yok. Okuyucular mesajınızın altındaki “Cevap yaz”dan ya da ☰ Menü → Yöneticiye ulaş → Yaz’dan yazabilir.</p>')) + "</div>"; }
    yaz('<p class="msj">Yükleniyor…</p>'); document.body.appendChild(d);
    var al = function () { return yazismaAl().then(function (L) { Y = L; if (d.isConnected) yaz(); if (bitti) bitti(L); }, function (h) { if (!Y) yaz('<p class="msj">' + esc(h) + "</p>"); }); };
    gv.onclick = function (e) { var b = e.target.closest("[data-i]"); if (b) yazisma(Y[+b.getAttribute("data-i")].n, Y[+b.getAttribute("data-i")], al); };
    al();
  }
  function yazismaAl() { return post({ op: "duyuruYazisma" }).then(function (j) { if (j && j.liste) return j.liste; return hataBul(j).then(function (h) { throw h; }); }, function () { throw hataYaz(); }); }
  function kisaSaat(t) { var x = new Date(t), b = x.toDateString() === new Date().toDateString(); return x.toLocaleString("tr-TR", b ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }); }
  /* bir kişiyle yazışma; y: eldeki kayıt (yoksa sunucudan alınır), sonra(): liste yenilensin */
  function yazisma(ad, y, sonra) {
    var d = HPYon.katman(ad), gv = d.querySelector(".gv"), mesgul = false;
    document.body.appendChild(d); var S = HPMesaj.sohbet(gv, d, "Cevabınız", 3000), ta = S.ta, n = S.n, g = S.g; S.ciz('<p class="yzB">Yükleniyor…</p>');
    function ciz() { S.ciz('<p class="yzB">Kendi yazdığınızı silmek için üzerine basılı tutun.</p>' + HPMesaj.balonlar(y ? y.L : [], 0)); }
    var basla = izle(d, function () { return y ? y.L.filter(function (x) { return !x.g && x.id && !x.o && yeniMi(x.t); }).slice(-20).map(function (x) { return x.id; }) : []; }, function (H) {
      var de = 0, k = fold(ad);
      y.L.forEach(function (x) { delete x.yn; var h = !x.g && (H[x.id] || []).filter(function (z) { return fold(z.n) === k; })[0]; if (!h) return;
        if (h.u && !x.u) { x.u = h.u; de = 1; if (!h.o) { x.yn = 1; ulastiSes(x.id); } } if (h.o && !x.o) { x.o = h.o; de = 1; } });
      if (de) { var a = S.l.scrollTop, dip = S.l.scrollHeight - a - S.l.clientHeight < 40; ciz(); if (!dip) S.l.scrollTop = a; }
    });
    basla();
    HPMesaj.basili(S.l, function (i) {
      var x = y.L[i]; if (!x || !x.id) return;
      HPEminSil({ b: "Mesaj silinsin mi?", p: "Emin misiniz? " + (x.o ? "Bu mesaj okunmuş; yazışmadan yine de kalkar." : "Karşı taraftan da silinir. Okumadıysa telefonundaki bildirim “Bu mesaj silindi” olur.") }, function () {
        n.textContent = "Siliniyor…";
        post({ op: "duyuruGeriAl", id: x.id, n: ad }).then(function (j) { if (!j || !j.ok) return hataBul(j).then(function (h) { throw h; }); y.L.splice(y.L.indexOf(x), 1); n.textContent = "Mesaj silindi."; ciz(); if (sonra) sonra(); })
          .catch(function (h) { n.textContent = "⚠ " + (typeof h === "string" ? h : "Silinemedi. İnternetinizi kontrol edip tekrar deneyin."); });
      }, d);
    });
    function gor() { if (y && y.yeni) post({ op: "duyuruYazGor", n: ad }).then(function (j) { if (j && j.ok) { y.yeni = 0; if (sonra) sonra(); } }, function () {}); }
    function al() { return yazismaAl().then(function (L) { var k = fold(ad); y = L.filter(function (x) { return fold(x.n) === k; })[0] || null; if (d.isConnected) { ciz(); gor(); } }); }
    if (y) { ciz(); gor(); } else al().catch(function (h) { S.ciz('<p class="yzB">' + esc(h) + "</p>"); });
    ta.oninput = function () { if (ta.value) n.textContent = ""; g.disabled = mesgul || !ta.value.trim(); };
    g.onclick = function () {
      var m = ta.value.trim(); if (!m || mesgul) return; mesgul = true; g.disabled = true; n.textContent = "Gönderiliyor…";
      post({ op: "duyuruGonder", bil: 1, L: [{ n: ad, m: m }] }).then(function (j) {
        if (!j || !j.ok) return hataBul(j).then(function (h) { n.textContent = "⚠ " + h; });
        ta.value = ""; S.boy(); n.textContent = j.bil ? "✓ Gönderildi, telefonuna bildirim gitti." : "✓ Gönderildi, uygulamayı açınca görecek.";
        if (y) { y.L.forEach(function (x) { delete x.yn; }); y.L.push({ g: 0, id: j.id, t: new Date().toISOString(), m: m }); ciz(); basla(); } if (sonra) sonra();
      }, function () { n.textContent = "⚠ Bağlantı koptu; mesaj gitmiş olabilir. Yeniden göndermeden önce sayfayı kapatıp açın."; }).then(function () { mesgul = false; g.disabled = !ta.value.trim(); });
    };
  }
  var st = document.createElement("style");
  st.textContent = ".ysO{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yonK .ks .n{min-width:0}.ysY{flex:none;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:11px;background:#b3261e;color:#fff;font:700 .8rem/22px system-ui,sans-serif;text-align:center}.gd{margin:0 0 10px;border:1px solid var(--cizgi);border-radius:14px;background:var(--kart,var(--bg));overflow:hidden}.gd summary{list-style:none;cursor:pointer;padding:12px 14px}.gd summary::-webkit-details-marker{display:none}.gd small{display:block;margin-top:4px;font-size:.86rem;color:var(--soft)}.gdM{margin-top:4px;white-space:pre-line;overflow-wrap:anywhere}.gd:not([open]) summary .gdM{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.gdS{width:100%;min-height:42px;border-radius:999px;border:1.5px solid #b3402a;background:transparent;color:#b3402a;font:inherit;font-weight:700;cursor:pointer}[data-theme=dark] .gdS{color:#ff9d88;border-color:#ff9d88}.gd.yn summary small{animation:tkY .7s ease-in-out 3}.gdK{padding:10px 14px;border-top:1px solid var(--cizgi)}";
  document.head.appendChild(st);

  function sayfa() {
    var Y = window.HPYon; if (!Y || !Y.katman || !window.HPMesaj) return;
    var d = Y.katman("Mesaj gönder"), gv = d.querySelector(".gv"), S = "Selamünaleyküm.\n", H = Y.hazirlar("mesaj", [["Yeni yazı", S, 1], ["Hatırlatma", S + "Okuma yerinizi hatırlatmak isterim. Müsait olduğunuzda okuyabilirsiniz.\nAllah kabul etsin."]]);
    var K = null, sec = {}, hata = "", mesgul = false;
    gv.innerHTML = '<div class="ic"><div class="gH" style="margin:0 0 4px"><button type="button" data-giden>🗂 Gönderilenler</button><button type="button" data-gelen>💬 Gelenler</button></div><h4>Mesaj</h4><textarea class="ara gM" rows="6" maxlength="3000" aria-label="Mesaj"></textarea><div class="gH"><button type="button" data-ben>📲 Önce bana gönder</button></div><p class="tsN">Mesaj kişinin ismine bağlıdır: uygulamaya o isimle giren herkes okuyabilir.</p>' +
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
    ic.querySelector("[data-giden]").onclick = gidenler;
    var gl = ic.querySelector("[data-gelen]"), gelenSay = function (L) { var n = L.reduce(function (a, x) { return a + x.yeni; }, 0); gl.textContent = "💬 Gelenler" + (n ? " (" + n + " yeni)" : ""); };
    gl.onclick = function () { gelenler(gelenSay); }; yazismaAl().then(gelenSay, function () {});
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
  window.HPMesajGonder = sayfa; sayfa.yazisma = yazisma;
})();
