/* Yer işareti ekranlarının ufak pencereleri (kitap menüsü, Kur'an ve Risale-i Nur okuma sayfaları ortak).
   HPSilSor(ad, sil, yer): silme onayı. yer: pencerenin konacağı eleman (yoksa sayfa); o kapanınca pencere de gider.
   HPSecSil({ baslik, liste: [{ ad, alt, soru, not }], secili, sil, yer }): listeden biri seçilir, "Emin misiniz?" diye sorulur; sil(sıra).
   HPIsaretSor({ baslik, ad, ornek, liste, dolu, kaydet, tasi }): yeni işaret mi, mevcut işaret mi taşınsın.
     liste: taşınabilecek işaretler [{ x: işaret, ad, alt, uzun: alt yazı ismin altına insin }]; boşsa yalnız ad sorulur. dolu: sınıra gelindi, yeni işaret birinin yerine geçer.
     dinle: verilirse altta "Buradan dinle" düğmesi çıkar (Kur'an).
     kaydet(yazılan ad, yerine geçilecek işaret ya da null) · tasi(işaret)
   HPIsaretAna(x, tur, bitti, yer): işareti uygulamanın ana ekranına koyar / kaldırır; bitince bitti("kondu" ya da "kalkti").
     x: Risale-i Nur işareti, tur "K" ise Kur'an işareti (seçim işaretin kendi kaydında: an), tur "T" ise tek işaretli kitabın adı (isHz, isHk, isTs; seçim rk_ana_yer'de). Yedeğe girerler.
     Değer 1: kutuda (kutuluk tek işaret varsa doğrudan satır), 2: ayrı satır. Ana ekranda başka işaret varsa "Ayrı mı, kutuda mı" diye sorulur; vazgeçilirse bitti çağrılmaz.
   HPEminSil({ b: soru, p: açıklama, d: düğme }, f, yer): yazısı verilen silme onayı (mesaj.js, mesajgonder.js).
   HPIsaretYol({ ad, n, eski, yeni }): taşınan işaretin eski yerinden kaç sayfa ilerlediğini (n eksiyse geri alındığını) 3 saniye gösterir, dokununca kapanır.
     Aynı sayfada kaldıysa ya da eski sayfa bilinmiyorsa çıkmaz, false döner. HPIsaretYolKapat(): açıksa kapatır ("Geri al").
   HPIsaretAd({ k: işaretin kimliği, ad, kutu: dokunulan satırın ekrandaki yeri, sil }): okurken işarete dokununca adını ve "Sil" düğmesini satırın altında 5 saniye gösterir.
     Başka yere dokununca ya da kaydırınca kapanır; aynı işarete yeniden dokununca açılmaz (kapatır). HPIsaretAdKapat(): açıksa kapatır.
   Vazgeç, pencerenin dışı ya da Esc kapatır. */
(function () {
  "use strict";
  var s = document.createElement("style");
  s.textContent = ".silS{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(0,0,0,.4)}" +
    ".silS>div{width:100%;max-width:290px;box-sizing:border-box;padding:14px;border-radius:16px;border:1.5px solid #d9ad3f;background:var(--kart,var(--card,#fffdf6));color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35)}" +
    ".silS b{display:block;font-size:1.05rem;font-weight:800;overflow-wrap:anywhere}.silS p{margin:3px 0 12px;font-size:.98rem}" +
    ".silS b svg{width:15px;height:18px;margin-right:8px;vertical-align:-3px;color:var(--dY,#245e4a)}" +
    ".silS input{display:block;width:100%;box-sizing:border-box;margin:10px 0;padding:8px 12px;border-radius:11px;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));background:var(--sayfa,transparent);color:var(--ink);font:inherit}.silS input:focus{outline:none;border-color:#d9ad3f}" +
    ".silS .adK{display:block;position:relative;margin:10px 0}.silS .adK input{margin:0;padding-right:42px}.silS .adK svg{position:absolute;right:0;top:0;width:18px;height:100%;padding:0 12px;box-sizing:content-box;color:var(--dY,#245e4a);cursor:pointer}" +
    ".silS small{display:block;margin:-2px 0 10px;font-size:.85rem;opacity:.8}" +
    ".silS span{display:flex;gap:8px}.silS button{flex:1;min-height:40px;padding:0 8px;border-radius:11px;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));background:transparent;color:var(--ink);font:inherit;font-weight:700;cursor:pointer}" +
    ".silS button.k{border-color:#d9ad3f;background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:800}.silS button.s{background:#a3341f;border-color:#a3341f;color:#fff;font-weight:800}" +
    ".silS [hidden]{display:none!important}.silS em{font-style:normal}.silS button:disabled{opacity:.45;cursor:default}" +
    ".silS .sek{gap:0;margin:10px 0;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));border-radius:11px;overflow:hidden}.silS .sek button{min-height:34px;padding:0 4px;border:0;border-radius:0;font-size:.92rem}" +
    ".silS .sek .on{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a);font-weight:800}" +
    ".silS .liste{max-height:min(220px,34vh);overflow-y:auto;margin:0 0 10px;border:1.5px solid var(--line,var(--cizgi,#e2d3ae));border-radius:11px}" +
    ".silS .r{display:flex;align-items:center;gap:8px;width:100%;min-height:38px;padding:4px 10px;border:0;border-radius:0;text-align:left}.silS .r+.r{border-top:1px solid var(--line,var(--cizgi,#e2d3ae))}" +
    ".silS .r i{flex:none;width:14px;height:14px;box-sizing:border-box;border-radius:50%;border:1.5px solid #d9ad3f}.silS .r.on i{border-width:4.5px}.silS .r.on{background:var(--dB,#fbf0d6);color:var(--dY,#245e4a)}" +
    ".silS .r u{flex:1;min-width:0;text-decoration:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.silS .r small{flex:none;max-width:50%;margin:0;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".silS .r.iki{display:grid;grid-template-columns:auto minmax(0,1fr);gap:0 8px}.silS .r.iki i{grid-row:1/3}.silS .r.iki u,.silS .r.iki small{grid-column:2;max-width:none;line-height:1.25}" +
    ".isYol{position:fixed;z-index:91;left:50%;top:50%;transform:translate(-50%,-50%);width:max-content;min-width:210px;max-width:min(300px,calc(100vw - 40px));box-sizing:border-box;padding:16px 20px;border-radius:16px;border:2px solid #d9ad3f;background:var(--kart,var(--card,#fffdf6));color:var(--ink);text-align:center;box-shadow:0 8px 28px rgba(0,0,0,.35);cursor:pointer;transition:opacity .3s}" +
    ".isYol small{display:block;font-size:.92rem;opacity:.85;overflow-wrap:anywhere}.isYol small svg{width:12px;height:15px;margin-right:6px;vertical-align:-2px}.isYol b{display:block;margin:5px 0;font-size:1.3rem;font-weight:800;color:var(--dY,#245e4a)}.isYol.son{opacity:0}" +
    "#isAdi{position:fixed;z-index:80;box-sizing:border-box;width:max-content;max-width:min(320px,calc(100vw - 20px));display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border-radius:12px;border:1.5px solid #d9ad3f;background:var(--kart,var(--card,#fffdf6));color:var(--ink);font:700 1.02rem/1.3 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;text-align:left;box-shadow:0 5px 18px rgba(0,0,0,.35)}" +
    "#isAdi svg{flex:none;width:15px;height:18px}#isAdi b{min-width:0;overflow-wrap:anywhere}#isAdi button{flex:none;min-height:40px;margin-left:6px;padding:0 14px;border-radius:9px;border:1.5px solid #a3341f;background:#a3341f;color:#fff;font:inherit;font-weight:800;cursor:pointer}";
  document.head.appendChild(s);
  var SON = window.HPIsaretSon = 20;   /* en çok işaret; Risale-i Nur ve Kur'an ayrı ayrı sayılır */
  var ISARET = '<svg viewBox="4.500 1.500 15 21" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-5-6 5z"/></svg>';
  var KALEM = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg>';
  function ac(ic, etiket, tamam, yer) {
    var d = document.createElement("div"), vv = window.visualViewport, basildi = false;
    d.className = "silS"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true"); d.setAttribute("aria-label", etiket);
    d.innerHTML = "<div>" + ic + "</div>";
    var klavye = function () { d.style.paddingBottom = 20 + Math.max(0, innerHeight - vv.height - vv.offsetTop) + "px"; };   /* klavye açılınca pencere üstünde kalır */
    var tus = function (e) { if (e.key === "Escape") kapa(); };
    var kapa = function () { d.remove(); document.removeEventListener("keydown", tus); if (vv) vv.removeEventListener("resize", klavye); };
    var bitir = function () { kapa(); tamam(d); };
    /* uzun basıştan parmak kalkınca tarayıcının ürettiği tık sayılmaz: dokunuş pencerede başlamış olmalı (klavyeyle basışta detail 0) */
    d.addEventListener("pointerdown", function () { basildi = true; });
    d.addEventListener("mousedown", function (e) { if (!basildi) e.preventDefault(); });   /* aynı tık ad kutusuna düşüp klavyeyi açmasın */
    d.onclick = function (e) {
      e.stopPropagation(); if (!basildi && e.detail) return;
      var b = e.target.closest("button"); if (b && (b.dataset.sek || b.dataset.r)) return d.sec(b);
      if (b && b.disabled) return;
      if (b && b.dataset.t) { d.basilan = b; bitir(); } else if (b || e.target === d) { kapa(); if (b && b.dataset.e) d.ek(); if (b && b.dataset.z) d.ez(); if (b && b.dataset.y) d.ezl(); }
    };
    d.onkeydown = function (e) { if (e.key === "Enter" && e.target.tagName === "INPUT") { e.preventDefault(); if (!d.querySelector("[data-t]").disabled) bitir(); } };
    document.addEventListener("keydown", tus); if (vv) vv.addEventListener("resize", klavye);
    (yer || document.body).appendChild(d); return d;
  }
  window.HPSilSor = function (ad, sil, yer) {
    var d = ac('<b></b><p>İşaret silinsin mi?</p><span><button type="button">Vazgeç</button><button type="button" class="s" data-t="1">Sil</button></span>', "İşaret silinsin mi?", sil, yer);
    d.querySelector("b").textContent = ad; d.querySelector("button").focus({ preventScroll: true });
  };
  window.HPEminSil = function (o, f, yer) {
    var d = ac('<b></b><p></p><span><button type="button">Vazgeç</button><button type="button" class="s" data-t="1"></button></span>', o.b, f, yer);
    d.querySelector("b").textContent = o.b; d.querySelector("p").textContent = o.p; d.querySelector(".s").textContent = o.d || "Sil"; d.querySelector("button").focus({ preventScroll: true });
  };
  /* satırdaki işaretler; dokunulan seçilir */
  function satirlar(L) {
    return L.map(function (x, i) { return '<button type="button" class="r" role="radio" aria-checked="false" data-r="' + i + '"><i></i><u></u><small></small></button>'; }).join("");
  }
  window.HPSecSil = function (o) {
    var n = o.secili, d = ac('<b></b><div class="liste" role="radiogroup" style="margin-top:10px">' + satirlar(o.liste) + '</div><span><button type="button">Vazgeç</button><button type="button" class="s" data-t="1">Sil</button></span>', o.baslik, function () {
      var x = o.liste[n], e = ac('<b></b><p></p><span><button type="button">Vazgeç</button><button type="button" class="s" data-t="1">Sil</button></span>', x.soru, function () { o.sil(n); }, o.yer);
      e.querySelector("b").textContent = x.soru; e.querySelector("p").textContent = "Emin misiniz? " + x.not; e.querySelector("button").focus({ preventScroll: true });
    }, o.yer), R = d.querySelectorAll(".r");
    d.querySelector("b").textContent = o.baslik;
    o.liste.forEach(function (x, i) { R[i].querySelector("u").textContent = x.ad; R[i].querySelector("small").textContent = x.alt; });
    d.sec = function (b) {
      if (b) n = +b.dataset.r;
      [].forEach.call(R, function (r, i) { r.classList.toggle("on", i === n); r.setAttribute("aria-checked", String(i === n)); });
      d.querySelector("[data-t]").disabled = !(n >= 0);
    };
    d.sec();
  };
  window.HPIsaretSor = function (o) {
    var L = o.liste || [], sek = "yeni", sec = { yeni: -1, tasi: L.length === 1 ? 0 : -1 };
    var d = ac("<b>" + ISARET + "<em></em></b>" +
      (L.length ? '<span class="sek" role="tablist"><button type="button" role="tab" data-sek="yeni">Yeni işaret</button><button type="button" role="tab" data-sek="tasi">Mevcudu taşı</button></span>' : "") +
      '<label class="adK"><input maxlength="30" enterkeyhint="done" aria-label="İşaret adı">' + KALEM + '</label><small class="acik"></small>' +
      (L.length ? '<div class="liste" role="radiogroup">' + satirlar(L) + "</div>" : "") +
      '<span><button type="button">Vazgeç</button><button type="button" class="k" data-t="1"></button></span>' +
      (o.dinle ? '<span style="margin-top:8px"><button type="button" data-e="1">🎧 Buradan dinle</button></span>' : "") + (o.ezber ? '<span style="margin-top:8px"><button type="button" data-z="1">🎙 Buradan ezbere oku</button></span>' : "") + (o.ezberle ? '<span style="margin-top:8px"><button type="button" data-y="1">🔁 Buradan ezberle</button></span>' : ""), "İşaret ekle", function () {
        var x = L[sec[sek]];
        if (sek === "tasi") o.tasi(x.x); else o.kaydet(inp.value.trim(), o.dolu ? x.x : null);
      });
    var inp = d.querySelector("input"), not = d.querySelector(".acik"), kay = d.querySelector(".k"), kutu = d.querySelector(".liste");
    inp.nextSibling.onclick = function (e) { e.preventDefault(); inp.focus(); inp.select(); };   /* kalem: adı seçer, yazınca yenisi gelir */
    inp.value = o.ad || ""; inp.placeholder = o.ornek || "İşaret adı"; d.querySelector("em").textContent = o.baslik;
    L.forEach(function (x, i) { var r = kutu.children[i]; r.querySelector("u").textContent = x.ad; if (x.uzun) r.classList.add("iki"); r.querySelector("small").textContent = x.alt; });
    function ciz() {
      var tasi = sek === "tasi", secili = sec[sek];
      inp.parentNode.hidden = tasi;
      if (kutu) {
        kutu.hidden = !tasi && !o.dolu;
        [].forEach.call(kutu.children, function (r, i) { r.classList.toggle("on", i === secili); r.setAttribute("aria-checked", i === secili); });
        [].forEach.call(d.querySelectorAll("[data-sek]"), function (b) { b.classList.toggle("on", b.dataset.sek === sek); b.setAttribute("aria-selected", b.dataset.sek === sek); });
      }
      not.textContent = tasi ? (L.length > 1 ? "Seçtiğiniz işaret" : "Bu işaret") + " eski yerinden kalkar, buraya konur."
        : o.dolu ? "En çok " + SON + " işaret konabilir. Yenisi için silinecek olanı seçin." : "";
      not.hidden = !not.textContent;
      kay.textContent = tasi ? "Taşı" : o.dolu ? "Sil ve kaydet" : "Kaydet";
      kay.disabled = (tasi || !!o.dolu) && secili < 0;
    }
    d.ek = o.dinle; d.ez = o.ezber; d.ezl = o.ezberle;
    d.sec = function (b) { if (b.dataset.sek) sek = b.dataset.sek; else sec[sek] = +b.dataset.r; ciz(); };
    ciz();
  };
  var yol = null, yolZ = 0;
  window.HPIsaretYolKapat = function () { clearTimeout(yolZ); if (yol) yol.remove(); yol = null; };
  window.HPIsaretYol = function (o) {
    HPIsaretYolKapat(); if (!o.n) return false;
    var d = yol = document.createElement("div"); d.className = "isYol"; d.setAttribute("role", "status");
    d.innerHTML = "<small>" + ISARET + "<span></span></small><b></b><small></small>";
    d.querySelector("span").textContent = o.ad || "İşaret";
    d.querySelector("b").textContent = Math.abs(o.n) + (o.n > 0 ? " sayfa ilerledi" : " sayfa geri alındı");
    d.lastChild.textContent = o.eski + " → " + o.yeni;
    d.onclick = function (e) { e.stopPropagation(); HPIsaretYolKapat(); };
    document.body.appendChild(d);
    yolZ = setTimeout(function () { d.classList.add("son"); yolZ = setTimeout(HPIsaretYolKapat, 300); }, 3000);
    return true;
  };
  var adE = null, adZ = 0, adSon = null;   /* adSon: dokunuşun başında kapanan ad (aynı işarete ikinci dokunuş onu yeniden açmasın) */
  window.HPIsaretAdKapat = function () { clearTimeout(adZ); if (adE) adE.remove(); adE = null; };
  document.addEventListener("pointerdown", function (e) {
    adSon = null; if (!adE || adE.contains(e.target)) return;
    adSon = adE._k; HPIsaretAdKapat();
  }, true);
  addEventListener("scroll", HPIsaretAdKapat, { passive: true }); addEventListener("resize", HPIsaretAdKapat);
  window.HPIsaretAd = function (o) {
    HPIsaretAdKapat(); if (adSon !== null && adSon === o.k) return;
    var d = adE = document.createElement("div"), k = o.kutu; d.id = "isAdi"; d._k = o.k; d.setAttribute("role", "status");
    d.innerHTML = ISARET + '<b dir="auto"></b><button type="button">Sil</button>'; d.querySelector("b").textContent = o.ad;
    d.onclick = function (e) { e.stopPropagation(); if (e.target.closest("button")) { HPIsaretAdKapat(); HPSilSor(o.ad, o.sil); } };
    document.body.appendChild(d);
    var ust = k.bottom + 8; if (ust + d.offsetHeight > innerHeight - 8) ust = k.top - 26 - d.offsetHeight;
    d.style.left = Math.max(10, Math.min(innerWidth - d.offsetWidth - 10, (k.left + k.right - d.offsetWidth) / 2)) + "px"; d.style.top = Math.max(8, ust) + "px";
    adZ = setTimeout(HPIsaretAdKapat, 5000);
  };
  var ISL = { R: "rk_serbest_isaretler", K: "ko_iz_serbest_isaretler" }, TEK = { isHz: "hz_serbest_isaret", isHk: "hk_serbest_isaret", isTs: "ts_serbest_isaret" };
  var oku = function (k, d) { try { return JSON.parse(localStorage.getItem(k)) || d; } catch (e) { return d; } };
  var yaz = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
  /* her işaretin ana ekran değerinden geçer: f(eski değer, kendisi mi) yenisini döndürür */
  function anaGez(x, tur, f) {
    ["R", "K"].forEach(function (t) {
      var L = oku(ISL[t], []), d = false;
      L.forEach(function (z) {
        var ben = t === tur && z.kod === x.kod && z.v === x.v && z.t === x.t, e = z.an || 0, y = f(e, ben);
        if (y !== e) { d = true; if (y) z.an = y; else delete z.an; }
      });
      if (d) yaz(ISL[t], L);
    });
    var A = oku("rk_ana_yer", {}), d = false;
    Object.keys(TEK).forEach(function (k) {
      if (!oku(TEK[k], null)) return;
      var e = A[k] || 0, y = f(e, tur === "T" && k === x); if (y !== e) { d = true; if (y) A[k] = y; else delete A[k]; }
    });
    if (d) yaz("rk_ana_yer", A);
  }
  window.HPIsaretAna = function (x, tur, bitti, yer) {
    tur = tur || "R"; var var_ = 0, baska = 0, kutuda = 0;
    anaGez(x, tur, function (e, ben) { if (ben) var_ = e; else if (e) { baska++; if (e === 1) kutuda++; } return e; });
    var koy = function (v) {
      anaGez(x, tur, function (e, ben) { return ben ? v : v === 1 && e && !kutuda ? 1 : e; });   /* kutuya girecek başka işaret yoksa ayrı duranlar da kutuya geçer */
      if (bitti) bitti(v ? "kondu" : "kalkti");
    };
    if (var_ || !baska) { koy(var_ ? 0 : 1); return; }
    ac('<b>Ana ekranda nasıl dursun?</b><p>Orada ' + (baska > 1 ? baska + " işaretiniz" : "bir işaretiniz") + ' daha var.</p><span><button type="button" data-t="1" data-v="2">Ayrı</button><button type="button" class="k" data-t="1" data-v="1">Kutuda</button></span>',
      "Ana ekranda nasıl dursun?", function (d) { koy(+d.basilan.dataset.v); }, yer).querySelector(".k").focus({ preventScroll: true });
  };
  window.HPEvSim = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11.5 12 4l8.5 7.5M6 9.5V20h12V9.5M10 20v-5.5h4V20"/></svg>';
  /* sayfa başındaki "işaretli" yazısı gibi yerler için aynı çizim */
  window.HPIsaretSim = ISARET;
})();
