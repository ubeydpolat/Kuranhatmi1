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
  var DS = ['<path d="M5 6h7l-7 9h7M15 12h5l-5 6h5"/>', '<path d="M7.500 2.500h9v19h-9zM11 18.500h2"/>', '<path d="M6 17V11a6 6 0 0 1 12 0v6l1.500 2h-15zM10 21.500h4M12 2.500V5"/>'].map(function (p, i) { return '<svg class="d' + i + '" viewBox="0 0 24 24" aria-hidden="true">' + p + "</svg>"; });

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
    var al = function () { return yazismaAl().then(function (L) { var de = JSON.stringify(L) !== JSON.stringify(Y); Y = L; if (de && d.isConnected) yaz(); if (bitti) bitti(L); }, function (h) { if (!Y) yaz('<p class="msj">' + esc(h) + "</p>"); }); };
    gv.onclick = function (e) { var b = e.target.closest("[data-i]"); if (b) yazisma(Y[+b.getAttribute("data-i")].n, Y[+b.getAttribute("data-i")], al); };
    al(); HPMesaj.tazele(gv, function () { return HPYon.ustte(d) ? al() : Promise.resolve(); });
  }
  function yazismaAl() { return post({ op: "duyuruYazisma" }).then(function (j) { if (j && j.liste) return j.liste; return hataBul(j).then(function (h) { throw h; }); }, function () { throw hataYaz(); }); }
  function kisaSaat(t) { var x = new Date(t), b = x.toDateString() === new Date().toDateString(); return x.toLocaleString("tr-TR", b ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" }); }
  /* bir kişiyle yazışma; y: eldeki kayıt (yoksa sunucudan alınır), sonra(): liste yenilensin */
  function yazisma(ad, y, sonra) {
    var d = HPYon.katman(ad), gv = d.querySelector(".gv"), mesgul = false;
    document.body.appendChild(d); var S = HPMesaj.sohbet(gv, d, "Cevabınız", 3000), ta = S.ta, n = S.n, g = S.g; S.ciz('<p class="yzB">Yükleniyor…</p>');
    function ciz() { S.ciz('<p class="yzB">Kendi yazdığınızı silmek için üzerine basılı tutun.</p>' + HPMesaj.balonlar(y ? y.L : [], 0)); }
    var degis = 0, kisi = function (L) { var k = fold(ad); return L.filter(function (x) { return fold(x.n) === k; })[0] || null; };
    /* yeni mesajlar, silinenler, ulaştı / okudu. degis: sorulurken burada gönderme ya da silme olduysa cevap eskidir, atılır */
    var basla = HPMesaj.tazele(gv, function () {
      var no = degis; return yazismaAl().then(function (L) {
        var Y = kisi(L), E = y ? y.L : [], yeni = false; if (!d.isConnected || no !== degis || !Y) return;
        var eski = E.map(function (x) { return [x.g, x.id, x.t, x.u, x.o]; });
        Y.L.forEach(function (x) {
          if (x.g) { if (!E.some(function (z) { return z.g && z.t === x.t; })) yeni = true; return; }
          var z = E.filter(function (z) { return z.id === x.id; })[0]; if (z && x.u && !z.u && !x.o) { x.yn = 1; ulastiSes(x.id); }
        });
        var de = JSON.stringify(eski) !== JSON.stringify(Y.L.map(function (x) { return [x.g, x.id, x.t, x.u, x.o]; }));
        y = Y; if (de) S.tazeCiz(ciz, yeni); if (yeni) basla(); gor();
      });
    });
    HPMesaj.basili(S.l, function (i) {
      var x = y.L[i]; if (!x || !x.id) return;
      HPEminSil({ b: "Mesaj silinsin mi?", p: "Emin misiniz? " + (x.o ? "Bu mesaj okunmuş; yazışmadan yine de kalkar." : "Karşı taraftan da silinir. Okumadıysa telefonundaki bildirim “Bu mesaj silindi” olur.") }, function () {
        n.textContent = "Siliniyor…";
        post({ op: "duyuruGeriAl", id: x.id, n: ad }).then(function (j) { if (!j || !j.ok) return hataBul(j).then(function (h) { throw h; }); degis++; y.L = y.L.filter(function (z) { return z.g || z.id !== x.id; }); n.textContent = "Mesaj silindi."; ciz(); if (sonra) sonra(); })
          .catch(function (h) { n.textContent = "⚠ " + (typeof h === "string" ? h : "Silinemedi. İnternetinizi kontrol edip tekrar deneyin."); });
      }, d);
    });
    function gor() { if (y && y.yeni && !document.hidden) post({ op: "duyuruYazGor", n: ad }).then(function (j) { if (j && j.ok) { y.yeni = 0; if (sonra) sonra(); } }, function () {}); }
    function al() { return yazismaAl().then(function (L) { y = kisi(L); if (d.isConnected) { ciz(); gor(); } }); }
    if (y) { ciz(); gor(); } else al().catch(function (h) { S.ciz('<p class="yzB">' + esc(h) + "</p>"); });
    ta.oninput = function () { if (ta.value) n.textContent = ""; g.disabled = mesgul || !ta.value.trim(); };
    g.onclick = function () {
      var m = ta.value.trim(); if (!m || mesgul) return; mesgul = true; g.disabled = true; n.textContent = "Gönderiliyor…";
      post({ op: "duyuruGonder", bil: 1, L: [{ n: ad, m: m }] }).then(function (j) {
        if (!j || !j.ok) return hataBul(j).then(function (h) { n.textContent = "⚠ " + h; });
        ta.value = ""; S.boy(); n.textContent = j.bil ? "✓ Gönderildi, telefonuna bildirim gitti." : "✓ Gönderildi, uygulamayı açınca görecek.";
        if (y) { y.L.forEach(function (x) { delete x.yn; }); if (!y.L.some(function (x) { return !x.g && x.id === j.id; })) y.L.push({ g: 0, id: j.id, t: new Date().toISOString(), m: m }); ciz(); } degis++; basla(); if (sonra) sonra();
      }, function () { n.textContent = "⚠ Bağlantı koptu; mesaj gitmiş olabilir. Yeniden göndermeden önce sayfayı kapatıp açın."; }).then(function () { mesgul = false; g.disabled = !ta.value.trim(); });
    };
  }
  var st = document.createElement("style");
  st.textContent = ".mgS .ic{padding:14px 12px 20px}.mgU{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px}.mgS .mgU button,.mgS .mgA button,.mgS .mgD button{font:700 .95rem/1.2 system-ui,sans-serif;min-height:46px;padding:8px 12px;border-radius:999px;border:1px solid var(--cizgi);background:var(--kart);color:var(--ink);cursor:pointer}" +
    ".mgK{margin:0 0 12px;padding:14px;border:1px solid var(--cizgi);border-radius:18px;background:var(--kart)}.mgS .mgK h4{margin:0 0 10px;font-size:1.08rem;color:var(--dY,#245e4a)}" +
    ".mgS .mgK .tsU{flex-wrap:nowrap;overflow-x:auto;margin:0 -14px 10px;padding:1px 14px;scrollbar-width:none}.mgS .tsU::-webkit-scrollbar{display:none}.mgS .mgK .tsU button{flex:none;max-width:220px;background:transparent}.mgS .mgK .tsU button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f;box-shadow:0 0 0 1px #d9ad3f}" +
    ".mgS textarea.gM,.mgS .mgA input,.mgS .tsA input.ara{display:block;width:100%;box-sizing:border-box;margin:0;padding:12px 14px;border-radius:14px;border:1.5px solid var(--cizgi);background:#fff;color:var(--ink);font:inherit;font-size:1.05rem;line-height:1.5;resize:none}.mgS textarea.gM:focus,.mgS input:focus{outline:0;border-color:#d9ad3f}.mgS .mgA input{padding:8px 16px;border-radius:999px;min-width:0;flex:1}[data-theme=dark] .mgS textarea.gM,[data-theme=dark] .mgS .mgA input,[data-theme=dark] .mgS .tsA input.ara{background:rgba(255,255,255,.07)}.mgS input::placeholder{color:var(--soft);opacity:1}" +
    ".yonK.mgS textarea.gM{resize:none}.mgS .tsA .gH button{background:transparent;color:var(--soft);border-color:transparent;padding:9px 10px}.mgS .tsA .gH button[data-kaydet],.mgS .tsA .gH button[data-tamam]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f;padding:9px 14px}.mgS .tsA [data-kaydet][disabled]{display:none}.mgS .tsA small.ok{animation:mgO 4s forwards}@keyframes mgO{0%,85%{opacity:1;max-height:3em;margin-top:6px}100%{opacity:0;max-height:0;margin-top:0;visibility:hidden}}" +
    ".mgB{display:flex;align-items:center;gap:8px;min-height:34px;margin-bottom:8px}.mgS .mgB h4{margin:0}.mgI{width:26px;height:26px;padding:0;border-radius:50%;border:1.5px solid var(--cizgi);background:transparent;color:var(--soft);font:italic 700 .95rem/1 Georgia,serif;cursor:pointer}.mgT{margin-left:auto;padding:8px 4px;border:0;background:transparent;color:var(--dY,#245e4a);font:700 .92rem/1 system-ui,sans-serif;cursor:pointer}.mgT[hidden]{display:none}.mgN{margin:0 0 10px;font-size:.92rem;line-height:1.4;color:var(--soft)}" +
    ".mgA{display:flex;gap:8px}.mgS .mgA button{flex:none;background:transparent;padding:8px 18px}.mgS .mgA button[aria-pressed=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);border-color:#d9ad3f;box-shadow:0 0 0 1px #d9ad3f}.mgL{display:flex;flex-wrap:wrap;gap:4px 14px;margin:12px 2px 4px;font-size:.84rem;color:var(--soft)}.mgL span{display:inline-flex;align-items:center;gap:5px}.mgS svg{width:17px;height:17px;flex:none;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}.mgS svg.d2{color:#b8892d}" +
    ".mgS .mgK .ls{margin:0 -14px -14px;border:0;border-top:1px solid var(--cizgi);border-radius:0 0 17px 17px;background:transparent}.mgS .ks{min-height:48px;padding:6px 32px 6px 14px}.mgS .ks[aria-checked=true]{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}.mgS .ks .n{font-weight:600;overflow-wrap:anywhere}.mgS .ks .tsK{line-height:19px}.mgS .ks[aria-checked=true] .tsK{background:#245e4a;border-color:#245e4a;color:#fff}.mgR{flex:none;display:flex;color:var(--soft)}" +
    ".mgD{flex:none;padding:10px max(12px,calc(50% - 250px)) calc(12px + env(safe-area-inset-bottom));border-top:1px solid var(--cizgi);background:var(--kart)}.mgD p{margin:0 4px 8px;font-size:.95rem;line-height:1.4}.mgD p:empty{display:none}.mgD div{display:flex;gap:8px}.mgS .mgD button{flex:1;min-height:52px;background:transparent}.mgS .mgD button.g{flex:1.25;border-color:#245e4a;background:#245e4a;color:#fff}.mgS .mgD button:disabled{opacity:.45;cursor:default}" +
    ".ysO{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yonK .ks .n{min-width:0}.ysY{flex:none;min-width:22px;height:22px;padding:0 6px;box-sizing:border-box;border-radius:11px;background:#b3261e;color:#fff;font:700 .8rem/22px system-ui,sans-serif;text-align:center}.gd{margin:0 0 10px;border:1px solid var(--cizgi);border-radius:14px;background:var(--kart,var(--bg));overflow:hidden}.gd summary{list-style:none;cursor:pointer;padding:12px 14px}.gd summary::-webkit-details-marker{display:none}.gd small{display:block;margin-top:4px;font-size:.86rem;color:var(--soft)}.gdM{margin-top:4px;white-space:pre-line;overflow-wrap:anywhere}.gd:not([open]) summary .gdM{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.gdS{width:100%;min-height:42px;border-radius:999px;border:1.5px solid #b3402a;background:transparent;color:#b3402a;font:inherit;font-weight:700;cursor:pointer}[data-theme=dark] .gdS{color:#ff9d88;border-color:#ff9d88}.gd.yn summary small{animation:tkY .7s ease-in-out 3}.gdK{padding:10px 14px;border-top:1px solid var(--cizgi)}";
  document.head.appendChild(st);

  function sayfa() {
    var Y = window.HPYon; if (!Y || !Y.katman || !window.HPMesaj) return;
    var d = Y.katman("Mesaj gönder"), gv = d.querySelector(".gv"), S = "Selamünaleyküm.\n", H = Y.hazirlar("mesaj", [["Yeni yazı", S, 1], ["Hatırlatma", S + "Okuma yerinizi hatırlatmak isterim. Müsait olduğunuzda okuyabilirsiniz.\nAllah kabul etsin."]]);
    var K = null, sec = {}, hata = "", mesgul = false;
    d.classList.add("mgS");
    gv.innerHTML = '<div class="ic"><div class="mgU"><button type="button" data-giden>🗂 Gönderilenler</button><button type="button" data-gelen>💬 Gelenler</button></div>' +
      '<section class="mgK"><h4>Mesaj</h4><textarea class="gM" rows="3" maxlength="3000" aria-label="Mesaj"></textarea></section>' +
      '<section class="mgK"><div class="mgB"><h4>Kimlere</h4><button type="button" class="mgI" aria-label="Mesajı kim okuyabilir" aria-expanded="false">i</button><button type="button" class="mgT" data-hep="0" hidden>Seçimi kaldır</button></div><p class="mgN" hidden>Mesaj kişinin ismine bağlıdır: uygulamaya o isimle giren herkes okuyabilir.</p>' +
      '<div class="mgA"><button type="button" data-hep="1" aria-pressed="false" aria-label="Uygulamayı kullanan herkes">Herkes</button><input type="search" placeholder="İsim ara" aria-label="İsim ara" autocomplete="off"></div><p class="mgL"><span>' + DS[2] + "bildirim düşer</span><span>" + DS[1] + "uygulamayı açınca görür</span><span>" + DS[0] + '90 gündür girmemiş</span></p><div data-liste></div></section></div>';
    var alt = document.createElement("div"); alt.className = "mgD"; alt.setAttribute("data-alt", ""); alt.innerHTML = '<p role="status"></p><div><button type="button" data-ben>Önce bana gönder</button><button type="button" class="g" data-gor></button></div>'; d.appendChild(alt);
    var ic = gv.firstChild, ta = ic.querySelector("textarea"), ara = ic.querySelector("input[type=search]"), li = ic.querySelector("[data-liste]"), son = alt.querySelector("[data-gor]"), ben = alt.querySelector("[data-ben]"), hep = ic.querySelector("[data-hep='1']"), kal = ic.querySelector("[data-hep='0']"), bil = ic.querySelector(".mgI");
    /* yazı kutusu yazı kadar yüksek */
    function boy() { ta.style.height = "auto"; ta.style.height = Math.min(Math.max(92, ta.scrollHeight + 3), Math.round(innerHeight * .5)) + "px"; }
    bil.onclick = function () { var n = ic.querySelector(".mgN"); n.hidden = !n.hidden; bil.setAttribute("aria-expanded", String(!n.hidden)); };
    var tk = Y.taslakKutu({ H: H, n: 0, yer: "mesaj", al: function () { return ta.value; }, koy: function (m) { ta.value = m; nt.textContent = ""; boy(); dugme(); } });
    ta.value = H[0][1]; ta.parentNode.insertBefore(tk.ust, ta); ta.parentNode.insertBefore(tk.alt, ta.nextSibling);
    var nt = alt.querySelector("[role=status]");
    document.body.appendChild(d); boy();
    var secili = function () { return (K || []).filter(function (k) { return sec[k.ad]; }); };
    /* yalnız selam yazılıysa mesaj boş sayılır */
    var bos = function () { var m = ta.value.trim(); return !m || m === S.trim(); };
    function dugme() {
      var n = secili().length, h = (K || []).filter(function (k) { return k.d; }); son.textContent = n ? n + " kişiye gönder" : "Kişi seçin"; kal.hidden = !n; hep.setAttribute("aria-pressed", String(h.length > 0 && n === h.length && h.every(function (k) { return sec[k.ad]; }))); son.disabled = mesgul || !n || bos(); ben.disabled = mesgul || !ta.value.trim();
    }
    function liste() {
      if (!K) { li.innerHTML = '<p class="msj">' + esc(hata || "Yükleniyor…") + "</p>"; return dugme(); }
      var a = fold(ara.value), L = K.filter(function (k) { return !a || fold(k.ad).indexOf(a) > -1; });
      li.innerHTML = L.length ? '<div class="ls">' + L.map(function (k) { return '<button type="button" class="ks" role="checkbox" aria-checked="' + !!sec[k.ad] + '" data-k="' + esc(k.ad) + '"><span class="tsK">' + (sec[k.ad] ? "✓" : "") + '</span><span class="n">' + esc(k.ad) + '</span><span class="mgR" role="img" aria-label="' + DR[k.d] + '">' + DS[k.d] + "</span></button>"; }).join("") + "</div>" : '<p class="msj">Bu isimde kimse yok.</p>';
      dugme();
    }
    function gonder(L, f) {
      if (mesgul) return; mesgul = true; nt.textContent = "Gönderiliyor…"; dugme();
      var m = ta.value.trim();
      post({ op: "duyuruGonder", bil: 1, L: L.map(function (n) { return { n: n, m: m }; }) }).then(function (j) { if (j && j.ok) nt.textContent = f(j); else return hataBul(j).then(function (h) { nt.textContent = "⚠ " + h; }); }, function () { nt.textContent = "⚠ Bağlantı koptu; mesaj gitmiş olabilir. Yeniden göndermeden önce bir kişiye sorun."; })
        .then(function () { mesgul = false; if (d.isConnected) liste(); });
    }
    ta.oninput = function () { nt.textContent = ""; tk.degisti(); boy(); dugme(); }; ara.oninput = liste;
    li.onclick = function (e) {
      var b = e.target.closest("[data-k]"), k = b && b.getAttribute("data-k"); if (!b) return;
      nt.textContent = ""; if (sec[k]) delete sec[k]; else sec[k] = 1;
      b.setAttribute("aria-checked", !!sec[k]); b.querySelector(".tsK").textContent = sec[k] ? "✓" : ""; dugme();
    };
    ic.querySelector("[data-giden]").onclick = gidenler;
    var gl = ic.querySelector("[data-gelen]"), gelenSay = function (L) { var n = L.reduce(function (a, x) { return a + x.yeni; }, 0); gl.textContent = "💬 Gelenler" + (n ? " (" + n + " yeni)" : ""); };
    gl.onclick = function () { gelenler(gelenSay); }; yazismaAl().then(gelenSay, function () {});
    ic.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hep]"); if (!b || !K) return;
      nt.textContent = ""; sec = {}; if (b.getAttribute("data-hep") === "1") K.forEach(function (k) { if (k.d) sec[k.ad] = 1; }); liste();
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
