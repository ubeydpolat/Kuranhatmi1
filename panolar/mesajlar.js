/* Hatim Panoları – ortak "Mesajlar" bölümü (Kur'an, Üç Aylar, Cevşen)
 *
 * Bölüm: isim yazma kutusu (önerilere dokununca o kişinin mesaj sayfası açılır) + "Toplu mesaj" düğmesi.
 * Mesaj sayfası (tek kişi ya da toplu): hazır mesajlar, okuma linki / takvim linki ekleme,
 * (Kur'an'da) cüz tablosu resmi, mesaj kutusu, WhatsApp ve SMS ile gönderme.
 * Toplu: isim yazarak kişi seçme, hepsini seç, seçimi kaldır, grup seç, seçilenlerden grup oluştur;
 * WhatsApp'ta kişiler sırayla açılır (WhatsApp dışarıdan tek seferde çok kişiye izin vermez).
 * Hazır mesajlar: ekle, düzenle (✎), sil (🗑); dokununca mesaj kutusuna yazılır.
 *
 * Pano bağlantısı: HPMesaj.kur(o)
 *  o.pano            "kuran" | "ucaylar" | "cevsen"
 *  o.kisiler()       -> [{n, tel, yer}]   (yer: kısa yer yazısı, listede gösterilir)
 *  o.metin(n, s)     -> kişinin mesajı; s verilirse o hazır mesaj kişiye göre doldurulur, verilmezse panonun genel mesajı
 *  o.tpl             panonun mesaj yapısı: {get(), set(v), def, help, seed:[{ad,metin}], drafts:{get(), set(L)}}
 *  o.okuma(n)        -> okuma linki cümlesi ("" yoksa)
 *  o.takvim(n)       -> takvim linki cümlesi ("" yoksa); takvimi olmayan panoda verilmez
 *  o.gruplar()       -> [{ad, uyeler:[n]}]
 *  o.grupOlustur(ad, uyeler) -> true/false (Promise olabilir)
 *  o.secimler()      -> [{ad, kisiler:[n]}]  (hatim / okuma grupları gibi hazır seçimler; isteğe bağlı)
 *  o.kart(n), o.telEkle(n)
 *  o.isaretle(n, tur)  tur: "mesaj" | "tablo" | "takvim"   (isteğe bağlı)
 *  o.tablo(n, mod)   -> Promise<File[]>   mod: "bugun" | "ramazan"   (yalnız Kur'an)
 *  o.ro()            -> yalnızca görüntüleme mi
 */
(function () {
  "use strict";
  var CSS = [
    ".hpm{display:flex;flex-direction:column;gap:10px}",
    ".hpm h2{margin:0}",
    ".hpm input,.hpm textarea{font:inherit;font-size:16px;width:100%;box-sizing:border-box;padding:10px;border:1px solid var(--line,#ccc);border-radius:10px;background:var(--surface,var(--card,#fff));color:inherit}",
    ".hpm textarea{min-height:150px;resize:vertical;line-height:1.4}",
    ".hpm button,.hpm a.hpmb{font:inherit;font-weight:600;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line,#ccc);background:var(--surface,var(--card,#fff));color:inherit;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:6px;box-sizing:border-box}",
    ".hpm button[aria-pressed=true]{background:#1f8f4e;color:#fff;border-color:#1f8f4e}",
    ".hpm button:disabled{opacity:.5;cursor:default}",
    ".hpm .hpmr{display:flex;flex-wrap:wrap;gap:8px;align-items:center}",
    ".hpm .hpmr>*{flex:1 1 0;min-width:0}",
    ".hpm .hpmr.auto>*{flex:0 0 auto}",
    ".hpm .hpmbig{min-height:52px;font-size:1.05rem}",
    ".hpm a.hpmwa,.hpm button.hpmwa{background:#1f8f4e;color:#fff!important;border-color:#1f8f4e}",
    ".hpm a.hpmsms,.hpm button.hpmsms{background:#fff;color:#1f6b4f!important;border:2px solid #1f8f4e}",
    ".hpm .off{opacity:.45;pointer-events:none}",
    ".hpm .hpmnote{font-size:.88rem;color:var(--soft,var(--muted,#667));margin:0}",
    ".hpm .hpmsug{display:flex;flex-direction:column;border:1px solid var(--line,#ccc);border-radius:10px;overflow:hidden;background:var(--surface,var(--card,#fff))}",
    ".hpm .hpmsug:empty{display:none}",
    ".hpm .hpmsug button{border:0;border-bottom:1px solid var(--line,#ccc);border-radius:0;justify-content:space-between;text-align:left;min-height:46px;background:transparent}",
    ".hpm .hpmsug button:last-child{border-bottom:0}",
    ".hpm .hpmsug small{font-weight:400;color:var(--soft,var(--muted,#667));overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:55%}",
    ".hpm .hpmhead{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:space-between;padding:10px;border:1px solid var(--line,#ccc);border-radius:12px}",
    ".hpm .hpmhead b{font-size:1.1rem}",
    ".hpm .hpmchips{display:flex;flex-wrap:wrap;gap:6px}",
    ".hpm .hpmchip{min-height:36px!important;padding:4px 10px!important;border-radius:18px!important;font-weight:600}",
    ".hpm .hpmchip.notel{border-color:#c0332b;color:#c0332b}",
    ".hpm .hpmbox{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--line,#ccc);border-radius:12px}",
    ".hpm .hpmbox[hidden]{display:none}",
    ".hpm .hpmlist{display:flex;flex-direction:column}",
    ".hpm .hpmli{display:flex;gap:6px;align-items:center;border-bottom:1px solid var(--line,#ccc);padding:4px 0}",
    ".hpm .hpmli>button.ad{flex:1 1 auto;justify-content:flex-start;text-align:left;border:0;background:transparent}",
    ".hpm .hpmli>button.ic{flex:0 0 auto;min-width:46px;padding:6px}",
    ".hpm .hpmpv{white-space:pre-wrap;background:var(--surface,var(--card,#fff));border:1px solid var(--line,#ccc);border-radius:8px;padding:8px 10px;font-size:.92rem;max-height:220px;overflow:auto}",
    ".hpm .hpmnext{border:2px solid #1f8f4e;border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:8px}",
    ".hpm .hpmrow{display:flex;gap:8px;align-items:center;border-bottom:1px solid var(--line,#ccc);padding:6px 0;flex-wrap:wrap}",
    ".hpm .hpmrow .who{flex:1 1 150px;min-width:0}",
    ".hpm .hpmrow .who small{display:block;color:var(--soft,var(--muted,#667));font-weight:400}",
    ".hpm .hpmrow.ok .who b::after{content:' ✓';color:#1f8f4e}",
    ".hpm .hpmrow>a,.hpm .hpmrow>button{flex:0 0 auto;min-height:40px}",
    ".hpm img.hpmimg{width:100%;border:1px solid var(--line,#ccc);border-radius:8px}",
    ".hpm .hpmwarn{color:#c0332b;font-weight:600}",
    ".hpmcard{display:flex;flex-direction:column;gap:10px}"
  ].join("\n");

  function css() { if (document.getElementById("hpmcss")) return; var s = document.createElement("style"); s.id = "hpmcss"; s.textContent = CSS; document.head.append(s); }
  function mk(t, txt, cls) { var e = document.createElement(t); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; }
  function bt(txt, fn, cls) { var b = mk("button", txt, cls); b.type = "button"; if (fn) b.onclick = fn; return b; }
  var low = function (s) { return String(s == null ? "" : s).toLocaleLowerCase("tr"); };
  var fold = function (s) { return low(s).normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); };
  function waNum(v) { var d = String(v || "").replace(/[^\d+]/g, ""); if (/^0\d{10}$/.test(d)) d = "+90" + d.slice(1); else if (/^5\d{9}$/.test(d)) d = "+90" + d; else if (/^90\d{10}$/.test(d)) d = "+" + d; return d.replace(/\D/g, ""); }
  var telOk = function (t) { return waNum(t).length >= 10; };
  var ios = function () { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); };
  function waUrl(tel, text) { return "https://wa.me/" + (telOk(tel) ? waNum(tel) : "") + "?text=" + encodeURIComponent(text || ""); }
  function smsUrl(tels, text) {
    var T = (tels || []).filter(telOk).map(function (t) { return "+" + waNum(t); });
    if (T.length > 1 && ios()) return "sms:/open?addresses=" + T.join(",") + "&body=" + encodeURIComponent(text || "");
    return "sms:" + T.join(",") + "?&body=" + encodeURIComponent(text || "");
  }
  function call(fn, a, b, c) { try { return fn ? fn(a, b, c) : undefined; } catch (e) { return undefined; } }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function gun() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* Link cümlesi "Allah kabul etsin" satırının üstüne girer (okuma linkinde olduğu gibi) */
  function blokEkle(t, b) { if (!b) return t; return window.HPOku ? HPOku.ekle(t, b) : String(t || "").replace(/\s+$/, "") + "\n\n" + b; }
  function blokCikar(t, b) { if (!b) return t; return window.HPOku ? HPOku.cikar(t, b) : String(t || "").split("\n\n" + b).join("").split(b).join("").replace(/\s+$/, ""); }
  function okumaYerlestir(t, b) { t = String(t == null ? "" : t); if (t.indexOf("{okuma}") < 0) return t; return window.HPOku ? HPOku.yerlestir(t, b || "") : t.split("{okuma}").join(b || ""); }

  var O = null, page = {}, W = function () { return window.HW || {}; };

  /* ---------- Pencere yardımcıları: bölümler panonun ortak pencere düzeniyle açılır (geri tuşu bir önceki sayfaya döner) ---------- */
  function pencere(id, title, tazele) {
    var el = mk("section", null, "card hpm hpmcard"); el.id = id; el.hidden = true; el.setAttribute("aria-label", title);
    document.body.append(el);
    // Geri dönülünce (ör. kişi kartında telefon eklendikten sonra) sayfa güncel bilgilerle yeniden çizilir
    if (W().register) W().register(el, { close: function () { el.hidden = true; }, state: function () { return function () { try { if (tazele) tazele(); } catch (e) {} el.hidden = false; }; } });
    return el;
  }
  function geri() { if (W().closeTop) W().closeTop(); }

  /* ---------- Hazır mesajlar ---------- */
  var HZ = {
    taslak: function () { var L = []; try { L = (O.tpl && O.tpl.drafts && O.tpl.drafts.get()) || []; } catch (e) {} return L.filter(function (d) { return d && d.ad && typeof d.metin == "string"; }); },
    liste: function () {
      // Kayıtlı taslaklar + hazır taslaklar (aynı adla saklanan taslak hazırın yerine geçer; metni boş taslak = silinmiş hazır taslak)
      var L = HZ.taslak(), adlar = {}, out = [];
      L.forEach(function (d) { adlar[low(d.ad)] = 1; if (d.metin.trim()) out.push({ ad: d.ad, metin: d.metin, kayitli: 1 }); });
      (O.tpl && O.tpl.seed || []).concat(O.hazirEk || []).forEach(function (h) { if (!adlar[low(h.ad)]) out.push({ ad: h.ad, metin: h.metin, hazir: 1 }); });
      return out;
    },
    kaydet: async function (L) {
      var ok = true; try { ok = (await O.tpl.drafts.set(L)) !== false; } catch (e) { ok = false; } return ok;
    },
    ekleDegistir: async function (eskiAd, ad, metin) {
      var L = HZ.taslak().slice(), i;
      if (eskiAd && low(eskiAd) !== low(ad)) { i = L.findIndex(function (d) { return low(d.ad) === low(eskiAd); }); if (i >= 0) L.splice(i, 1);
        var h = (O.tpl.seed || []).concat(O.hazirEk || []).some(function (x) { return low(x.ad) === low(eskiAd); }); if (h) L.push({ ad: eskiAd, metin: "" }); }
      i = L.findIndex(function (d) { return low(d.ad) === low(ad); });
      if (i >= 0) L[i] = { ad: L[i].ad, metin: metin }; else { if (L.length >= 40) return "En çok 40 hazır mesaj saklanabilir."; L.push({ ad: ad, metin: metin }); }
      return (await HZ.kaydet(L)) ? "" : "Kaydedilemedi. Yeniden deneyin.";
    },
    sil: async function (ad) {
      var L = HZ.taslak().filter(function (d) { return low(d.ad) !== low(ad); });
      var h = (O.tpl.seed || []).concat(O.hazirEk || []).some(function (x) { return low(x.ad) === low(ad); }); if (h) L.push({ ad: ad, metin: "" });
      return HZ.kaydet(L);
    }
  };
  var hzHedef = null; // hazır mesaj seçilince çağrılır: fn(metin)
  function hazirAc(hedef) { hzHedef = hedef; hazirCiz(); page.hazir.hidden = false; }
  function hazirCiz(duzen) {
    var el = page.hazir, ro = !!call(O.ro);
    var ust = mk("h2", "📋 Hazır mesajlar");
    var ekle = bt("＋ Hazır mesaj ekle", function () { hazirCiz({ yeni: 1 }); }, "hpmbig"); ekle.disabled = ro;
    var nodes = [ust, ekle];
    if (duzen) nodes.push(hazirForm(duzen));
    var genel = { ad: "Genel mesaj (yer bildirimi)", metin: String(call(O.tpl.get) || ""), genel: 1 };
    var L = [genel].concat(HZ.liste()), list = mk("div", null, "hpmlist");
    L.forEach(function (h) {
      var r = mk("div", null, "hpmli");
      var a = bt(h.ad, function () { var f = hzHedef; geri(); if (f) setTimeout(function () { f(h.metin, h); }, 80); }, "ad");
      a.title = h.metin;
      var ed = bt("✎", function () { hazirCiz({ h: h }); setTimeout(function () { var t = el.querySelector("textarea"); if (t) t.focus(); }, 40); }, "ic"); ed.title = "Düzenle"; ed.setAttribute("aria-label", h.ad + ": düzenle"); ed.disabled = ro;
      r.append(a, ed);
      if (!h.genel) {
        var sl = bt("🗑", null, "ic"); sl.title = "Sil"; sl.setAttribute("aria-label", h.ad + ": sil"); sl.disabled = ro; var arm = 0;
        sl.onclick = async function () {
          if (!arm) { sl.textContent = "Sil?"; arm = setTimeout(function () { arm = 0; sl.textContent = "🗑"; }, 3500); return; }
          clearTimeout(arm); arm = 0; sl.disabled = true; var ok = await HZ.sil(h.ad); if (!ok) { sl.disabled = false; sl.textContent = "🗑"; nt.textContent = "Silinemedi. Yeniden deneyin."; return; } hazirCiz();
        };
        r.append(sl);
      } else { var bos = mk("span"); bos.style.cssText = "flex:0 0 46px"; r.append(bos); }
      list.append(r);
    });
    var nt = mk("p", "Mesajın adına dokununca mesaj kutusuna yazılır. ✎ düzenler, 🗑 siler (iki kez dokunun). " + (O.yardim || O.tpl.help || ""), "hpmnote");
    nodes.push(list, nt);
    el.replaceChildren.apply(el, nodes);
  }
  function hazirForm(d) {
    var box = mk("div", null, "hpmbox"), h = d.h || null;
    var ad = mk("input"); ad.maxLength = 40; ad.placeholder = "Mesajın adı (ör. Bayram tebriği)"; ad.setAttribute("aria-label", "Hazır mesajın adı"); ad.value = h ? h.ad : "";
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Hazır mesajın metni"); ta.value = h ? h.metin : "";
    if (h && h.genel) { ad.value = h.ad; ad.disabled = true; }
    var nt = mk("p", "", "hpmnote"); nt.setAttribute("aria-live", "polite");
    var sv = bt("Kaydet", null, "hpmwa"), no = bt("Vazgeç", function () { hazirCiz(); });
    sv.onclick = async function () {
      var a = ad.value.trim().replace(/\s+/g, " ").slice(0, 40), m = ta.value.trim().slice(0, 3000);
      if (!m) { ta.focus(); nt.textContent = "Mesaj metnini yazın."; return; }
      sv.disabled = true; nt.textContent = "Kaydediliyor…"; var hata = "";
      if (h && h.genel) { var ok = true; try { ok = (await O.tpl.set(m)) !== false; } catch (e) { ok = false; } if (!ok) hata = "Kaydedilemedi. Yeniden deneyin."; }
      else {
        if (!a) { sv.disabled = false; ad.focus(); nt.textContent = "Mesaja bir ad verin."; return; }
        if (low(a) === low("Genel mesaj (yer bildirimi)") || (!h || low(h.ad) !== low(a)) && HZ.liste().some(function (x) { return low(x.ad) === low(a); })) { sv.disabled = false; nt.textContent = "“" + a + "” adında bir hazır mesaj zaten var."; return; }
        hata = await HZ.ekleDegistir(h ? h.ad : "", a, m);
      }
      sv.disabled = false; if (hata) { nt.textContent = hata; return; } hazirCiz();
    };
    var r = mk("div", null, "hpmr"); r.append(sv, no);
    var dv = null; if (h && h.genel && O.tpl.def) { dv = bt("Varsayılana dön", function () { ta.value = O.tpl.def; }); r.append(dv); }
    box.append(mk("b", h ? (h.genel ? "Genel mesajı düzenle" : "Hazır mesajı düzenle") : "Yeni hazır mesaj"), ad, ta, r, nt);
    setTimeout(function () { (h ? ta : ad).focus(); }, 40);
    return box;
  }

  /* ---------- Bölüm kartı: isim kutusu + toplu mesaj ---------- */
  function kisiBul(q, L, max) {
    var f = fold(q); if (!f) return [];
    var bas = [], ic = [];
    L.forEach(function (p) { var k = fold(p.n); if (!k) return; if (k.indexOf(f) === 0 || k.split(" ").some(function (w) { return w.indexOf(f) === 0; })) bas.push(p); else if (f.length >= 3 && k.indexOf(f) >= 0) ic.push(p); });
    return bas.concat(ic).slice(0, max || 8);
  }
  function kisiler() { var L = call(O.kisiler) || []; var m = {}; return L.filter(function (p) { if (!p || !p.n || m[p.n]) return false; m[p.n] = 1; return true; }); }
  function kartCiz() {
    var el = page.ana;
    var inp = mk("input"); inp.type = "search"; inp.placeholder = "İsim yazın"; inp.setAttribute("aria-label", "Mesaj gönderilecek kişinin adı"); inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.name = "hpm-isim-" + Date.now();
    var sug = mk("div", null, "hpmsug");
    var ciz = function () {
      var R = kisiBul(inp.value, kisiler(), 8);
      sug.replaceChildren.apply(sug, R.map(function (p) { var b = bt(null, function () { inp.value = ""; sug.replaceChildren(); tekAc(p.n); }); b.append(mk("span", p.n), mk("small", (telOk(p.tel) ? "" : "📵 ") + (p.yer || ""))); return b; }));
      if (inp.value.trim() && !R.length) sug.append(mk("p", "Bu harflerle başlayan isim yok.", "hpmnote"));
    };
    inp.addEventListener("input", ciz);
    var tb = bt("👥 Toplu mesaj", function () { topluAc(); }, "hpmbig");
    el.replaceChildren(mk("h2", "💬 Mesajlar"), inp, sug, tb, mk("p", "İsim yazıp çıkan isimlerden birine dokunun; o kişiye mesaj sayfası açılır. Birden çok kişiye göndermek için “Toplu mesaj”.", "hpmnote"));
    page.anaInp = inp;
  }

  /* ---------- Mesaj sayfası (tek kişi) ---------- */
  var tek = { n: null };
  function tekAc(n) {
    tek = { n: n, files: null }; page.tek.dataset.n = "";
    tekCiz();
    page.tek.hidden = false;
  }
  function kisi(n) { return kisiler().find(function (p) { return p.n === n; }) || { n: n, tel: "" }; }
  function tekCiz(koru, sablon) {
    var el = page.tek, n = tek.n, p = kisi(n), ro = !!call(O.ro);
    var eski = el.querySelector("textarea"), eskiMetin = eski && el.dataset.n === n ? eski.value : null;
    el.dataset.n = n;
    var okVardi = eskiMetin != null && !!call(O.okuma, n) && eskiMetin.indexOf(call(O.okuma, n)) >= 0;
    var tkVardi = eskiMetin != null && O.takvim && !!call(O.takvim, n) && eskiMetin.indexOf(call(O.takvim, n)) >= 0;
    var head = mk("div", null, "hpmhead"), hl = mk("div");
    hl.append(mk("b", n), mk("div", telOk(p.tel) ? p.tel : "📵 Telefon kayıtlı değil", "hpmnote"));
    var hr = mk("div", null, "hpmr auto");
    if (!telOk(p.tel) && O.telEkle) hr.append(bt("＋ Telefon", function () { call(O.telEkle, n); }));
    if (O.kart) hr.append(bt("👤 Kart", function () { call(O.kart, n); }));
    head.append(hl, hr);
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Gönderilecek mesaj");
    if (sablon != null) ta.value = okumaYerlestir(call(O.metin, n, sablon) || sablon, call(O.okuma, n));
    else if (koru && eskiMetin != null) ta.value = eskiMetin;
    else ta.value = okumaYerlestir(call(O.metin, n) || "", call(O.okuma, n));
    // Hazır mesaj seçilince sayfa o mesajla yeniden çizilir (ekli linkler korunur)
    var hzb = bt("📋 Hazır mesajlar", function () { hazirAc(function (m) { tekCiz(true, m); }); });
    // Okuma linki / takvim linki: aynı satırda, dokununca mesaja eklenir, tekrar dokununca çıkar
    var okB = function () { return call(O.okuma, n) || ""; }, tkB = function () { return O.takvim ? call(O.takvim, n) || "" : ""; };
    var okEkli = function () { var b = okB(); return !!b && ta.value.indexOf(b) >= 0; }, tkEkli = function () { var b = tkB(); return !!b && ta.value.indexOf(b) >= 0; };
    var linkBtn = function (ad, blok, ekli) {
      var b = bt("", null); b.ekle = function () { var k = blok(); if (k && ta.value.indexOf(k) < 0) ta.value = blokEkle(ta.value, k); };
      b.yaz = function () { var v = ekli(); b.textContent = (v ? "✓ " : "＋ ") + ad; b.setAttribute("aria-pressed", v); b.disabled = !blok(); };
      b.onclick = function () { var k = blok(); if (!k) return; if (ekli()) ta.value = blokCikar(ta.value, k); else b.ekle(); guncelle(); };
      return b;
    };
    var okBtn = linkBtn("📖 Okuma linki", okB, okEkli), tkBtn = O.takvim ? linkBtn("📅 Takvim linki", tkB, tkEkli) : null;
    if (sablon != null) { if (okVardi) okBtn.ekle(); if (tkVardi && tkBtn) tkBtn.ekle(); }
    var lr = mk("div", null, "hpmr"); lr.append(okBtn); if (tkBtn) lr.append(tkBtn);
    var nodes = [mk("h2", "💬 Mesaj"), head, hzb, lr];
    // Cüz tablosu (yalnız Kur'an): bugünden ya da Ramazan'dan gelecek Ramazan'a kadar, resim olarak
    var tout = mk("div", null, "hpm"); tout.style.gap = "8px";
    if (O.tablo) {
      var tr = mk("div", null, "hpmr"), b1 = bt("🗓 Bugünden"), b2 = bt("🌙 Ramazan'dan");
      var yap = async function (mod) {
        b1.setAttribute("aria-pressed", mod === "bugun"); b2.setAttribute("aria-pressed", mod === "ramazan");
        tout.replaceChildren(mk("p", "Cüz tablosu hazırlanıyor…", "hpmnote")); tek.files = null;
        var F = null; try { F = await O.tablo(n, mod); } catch (e) {}
        if (!F || !F.length) { tout.replaceChildren(mk("p", "Bu kişinin cüzü olmadığı için tablo hazırlanamadı.", "hpmwarn")); return; }
        tek.files = F; tek.mod = mod; tabloGoster(tout, F, function () { return { tel: kisi(n).tel, n: n }; });
      };
      // Sayfa yeniden çizilince hazırlanmış tablo kaybolmasın
      if (koru && tek.files && tek.files.length) { b1.setAttribute("aria-pressed", tek.mod === "bugun"); b2.setAttribute("aria-pressed", tek.mod === "ramazan"); tabloGoster(tout, tek.files, function () { return { tel: kisi(n).tel, n: n }; }); }
      b1.onclick = function () { yap("bugun"); }; b2.onclick = function () { yap("ramazan"); };
      tr.append(b1, b2);
      nodes.push(mk("b", "🖼️ Cüz tablosu (gelecek Ramazan'a kadar)"), tr, tout);
    }
    var wa = mk("a", "WhatsApp ›", "hpmb hpmwa hpmbig"); wa.target = "_blank"; wa.rel = "noopener";
    var sms = mk("a", "✉️ SMS ›", "hpmb hpmsms hpmbig");
    var guncelle = function () { var t = kisi(n).tel; wa.href = waUrl(t, ta.value); sms.href = smsUrl(telOk(t) ? [t] : [], ta.value); okBtn.yaz(); if (tkBtn) tkBtn.yaz(); };
    ta.addEventListener("input", guncelle);
    var isaret = function () { call(O.isaretle, n, "mesaj"); if (tkEkli()) call(O.isaretle, n, "takvim"); gonderildi(n); };
    wa.addEventListener("click", function () { guncelle(); isaret(); }); sms.addEventListener("click", function () { guncelle(); isaret(); });
    var gr = mk("div", null, "hpmr"); gr.append(wa, sms);
    nodes.push(mk("b", "Mesaj"), ta, gr);
    if (!telOk(p.tel)) nodes.push(mk("p", "Telefon kayıtlı olmadığı için WhatsApp'ta kişiyi kendiniz seçersiniz.", "hpmnote"));
    if (ro) nodes.push(mk("p", "Yalnızca görüntüleme: gönderim işaretleri kaydedilmez.", "hpmnote"));
    el.replaceChildren.apply(el, nodes);
    guncelle();
  }
  /* Tablo resmi: önizleme + "WhatsApp'a gönder" (resim telefona kaydedilir, kişinin sohbeti açılır, 📎 ile eklenir) */
  function tabloGoster(out, F, kim, sonra) {
    var imgs = F.map(function (f) { var im = mk("img", null, "hpmimg"); im.src = URL.createObjectURL(f); im.alt = f.name; return im; });
    var git = mk("a", "🖼️ WhatsApp'a gönder ›", "hpmb hpmwa hpmbig"); git.target = "_blank"; git.rel = "noopener";
    var k0 = kim(); git.href = "https://wa.me/" + (telOk(k0.tel) ? waNum(k0.tel) : "");
    git.addEventListener("click", function () {
      var k = kim(); git.href = "https://wa.me/" + (telOk(k.tel) ? waNum(k.tel) : "");
      F.forEach(function (f) { try { var a = document.createElement("a"); a.href = URL.createObjectURL(f); a.download = f.name; a.style.display = "none"; document.body.append(a); a.click(); setTimeout(function () { a.remove(); }, 4000); } catch (e) {} });
      call(O.isaretle, k.n, "tablo"); if (sonra) setTimeout(sonra, 400);
    });
    var nt = mk("p", (F.length > 1 ? F.length + " resim" : "Resim") + " telefonunuza (İndirilenler / Galeri) kaydedilir ve " + (telOk(k0.tel) ? k0.n + " ile WhatsApp sohbeti" : "WhatsApp") + " açılır. Sohbette 📎 → Galeri'den resmi ekleyip gönderin.", "hpmnote");
    out.replaceChildren.apply(out, imgs.concat([git, nt]));
  }

  /* ---------- Gönderim işaretleri (bugün): toplu gönderimde kime gittiği ---------- */
  var GK = function () { return "hpm-gonderim-" + O.pano + "-" + gun(); };
  function gidenler() { try { return JSON.parse(LSget(GK(), "{}")) || {}; } catch (e) { return {}; } }
  function gonderildi(n, sil) { var g = gidenler(); if (sil) delete g[n]; else g[n] = new Date().toISOString(); LSset(GK(), JSON.stringify(g)); }

  /* ---------- Toplu mesaj ---------- */
  var T = { sec: [], q: "", grupAc: false, grupYeni: false, ok: false, tk: false, tablo: "", ta: null, metin: null, gonder: null, atla: {}, acik: {} };
  function topluAc(grupAd) {
    T.ok = LSget("hpm-ok-" + O.pano, "0") === "1"; T.tk = LSget("hpm-tk-" + O.pano, "0") === "1";
    if (T.metin == null) T.metin = String(call(O.tpl.get) || "");
    if (grupAd) { var g = (call(O.gruplar) || []).find(function (x) { return x.ad === grupAd; }); if (g) T.sec = mevcut(g.uyeler || []); T.gonder = null; }
    topluCiz(); page.toplu.hidden = false;
  }
  function mevcut(L) { var var_ = {}; kisiler().forEach(function (p) { var_[p.n] = 1; }); var s = {}; return L.filter(function (n) { if (!var_[n] || s[n]) return false; s[n] = 1; return true; }); }
  function secEkle(L) { var s = {}; T.sec.forEach(function (n) { s[n] = 1; }); mevcut(L).forEach(function (n) { if (!s[n]) { s[n] = 1; T.sec.push(n); } }); T.gonder = null; }
  function kisiMetni(n) {
    var t = call(O.metin, n, T.metin); if (t == null) t = T.metin;
    t = okumaYerlestir(t, call(O.okuma, n));
    if (T.ok) { var b = call(O.okuma, n); if (b && t.indexOf(b) < 0) t = blokEkle(t, b); }
    if (T.tk && O.takvim) { var k = call(O.takvim, n); if (k && t.indexOf(k) < 0) t = blokEkle(t, k); }
    return t;
  }
  function topluCiz() {
    var el = page.toplu, ro = !!call(O.ro), K = kisiler(), byN = {}; K.forEach(function (p) { byN[p.n] = p; });
    T.sec = T.sec.filter(function (n) { return byN[n]; });
    var nodes = [mk("h2", "👥 Toplu mesaj")];
    // Kimlere: isim yazarak seçme
    var inp = mk("input"); inp.type = "search"; inp.placeholder = "İsim yazıp seçin"; inp.setAttribute("aria-label", "Kişi ekle"); inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.value = T.q; inp.name = "hpm-toplu-" + Date.now();
    var sug = mk("div", null, "hpmsug");
    var sugCiz = function () {
      T.q = inp.value; var S = {}; T.sec.forEach(function (n) { S[n] = 1; });
      var R = kisiBul(inp.value, K, 8);
      sug.replaceChildren.apply(sug, R.map(function (p) { var on = !!S[p.n]; var b = bt(null, function () { if (on) T.sec = T.sec.filter(function (x) { return x !== p.n; }); else secEkle([p.n]); T.q = ""; topluCiz(); setTimeout(function () { var i = page.toplu.querySelector("input[type=search]"); if (i) i.focus(); }, 30); });
        b.append(mk("span", (on ? "✓ " : "＋ ") + p.n), mk("small", (telOk(p.tel) ? "" : "📵 ") + (p.yer || ""))); return b; }));
    };
    inp.addEventListener("input", sugCiz);
    var r1 = mk("div", null, "hpmr");
    r1.append(bt("Hepsini seç", function () { T.sec = []; secEkle(K.map(function (p) { return p.n; })); topluCiz(); }),
      bt("Seçimi kaldır", function () { T.sec = []; T.gonder = null; topluCiz(); }));
    var G = (call(O.gruplar) || []).filter(function (g) { return g && g.ad; }), SC = (call(O.secimler) || []).filter(function (s) { return s && s.ad && s.kisiler && s.kisiler.length; });
    var r2 = mk("div", null, "hpmr");
    var gs = bt("👥 Grup seç " + (T.grupAc ? "▴" : "▾"), function () { T.grupAc = !T.grupAc; T.grupYeni = false; topluCiz(); }); gs.setAttribute("aria-expanded", T.grupAc);
    var go = bt("＋ Grup oluştur", function () { T.grupYeni = !T.grupYeni; T.grupAc = false; topluCiz(); setTimeout(function () { var i = document.getElementById("hpmGrupAd"); if (i) i.focus(); }, 40); }); go.disabled = ro;
    r2.append(gs, go);
    nodes.push(mk("b", "Kimlere"), inp, sug, r1, r2);
    if (T.grupAc) {
      var gb = mk("div", null, "hpmbox");
      if (!G.length && !SC.length) gb.append(mk("p", "Henüz grup yok. Kişileri seçip “＋ Grup oluştur”a dokunun.", "hpmnote"));
      if (G.length) { var c1 = mk("div", null, "hpmchips"); G.forEach(function (g) { var u = mevcut(g.uyeler || []); c1.append(bt("👥 " + g.ad + " (" + u.length + ")", function () { secEkle(u); T.grupAc = false; topluCiz(); }, "hpmchip")); }); gb.append(mk("small", "Kişi grupları (dokununca üyeleri seçilir):", "hpmnote"), c1); }
      if (SC.length) { var c2 = mk("div", null, "hpmchips"); SC.forEach(function (s) { var u = mevcut(s.kisiler); c2.append(bt(s.ad + " (" + u.length + ")", function () { secEkle(u); T.grupAc = false; topluCiz(); }, "hpmchip")); }); gb.append(mk("small", "Hazır seçimler:", "hpmnote"), c2); }
      nodes.push(gb);
    }
    if (T.grupYeni) {
      var yb = mk("div", null, "hpmbox"), gi = mk("input"); gi.id = "hpmGrupAd"; gi.maxLength = 40; gi.placeholder = "Grup adı (ör. Ladik)"; gi.setAttribute("aria-label", "Yeni grubun adı");
      var gnt = mk("p", T.sec.length ? T.sec.length + " seçili kişi bu gruba eklenecek." : "Önce kişileri seçin; seçilenlerle grup kurulur.", "hpmnote");
      var gok = bt("Oluştur", async function () {
        var ad = gi.value.trim().replace(/\s+/g, " ").slice(0, 40); if (!ad) { gi.focus(); return; }
        if (G.some(function (g) { return low(g.ad) === low(ad); })) { gnt.textContent = "“" + ad + "” adında bir grup zaten var."; return; }
        if (!T.sec.length) { gnt.textContent = "Önce kişileri seçin."; return; }
        gok.disabled = true; var ok = false; try { ok = (await O.grupOlustur(ad, T.sec.slice())) !== false; } catch (e) { ok = false; }
        if (!ok) { gok.disabled = false; gnt.textContent = "Grup kaydedilemedi. Yeniden deneyin."; return; }
        T.grupYeni = false; topluCiz();
      }, "hpmwa");
      gi.onkeydown = function (e) { if (e.key === "Enter") gok.click(); };
      var yr = mk("div", null, "hpmr"); yr.append(gok, bt("Vazgeç", function () { T.grupYeni = false; topluCiz(); }));
      yb.append(gi, yr, gnt); nodes.push(yb);
    }
    // Seçilenler
    var noTel = T.sec.filter(function (n) { return !telOk(byN[n].tel); });
    nodes.push(mk("b", T.sec.length ? T.sec.length + " kişi seçili" + (noTel.length ? " · " + noTel.length + " kişinin telefonu yok" : "") : "Kimse seçilmedi", noTel.length ? "hpmwarn" : ""));
    if (T.sec.length) {
      var ch = mk("div", null, "hpmchips");
      T.sec.forEach(function (n) { var b = bt((telOk(byN[n].tel) ? "" : "📵 ") + n + " ✕", function () { T.sec = T.sec.filter(function (x) { return x !== n; }); T.gonder = null; topluCiz(); }, "hpmchip" + (telOk(byN[n].tel) ? "" : " notel")); b.setAttribute("aria-label", n + ": seçimden çıkar"); ch.append(b); });
      nodes.push(ch);
      if (noTel.length && O.telEkle) { var tr0 = mk("div", null, "hpmchips"); noTel.slice(0, 6).forEach(function (n) { tr0.append(bt("＋ Tel: " + n, function () { call(O.telEkle, n); }, "hpmchip")); }); nodes.push(tr0); }
    }
    // Mesaj
    var hzb = bt("📋 Hazır mesajlar", function () { hazirAc(function (m) { T.metin = m; T.gonder = null; topluCiz(); }); });
    var okb = bt((T.ok ? "✓ " : "＋ ") + "📖 Okuma linki", function () { T.ok = !T.ok; LSset("hpm-ok-" + O.pano, T.ok ? "1" : "0"); topluCiz(); }); okb.setAttribute("aria-pressed", T.ok);
    var lr = mk("div", null, "hpmr"); lr.append(okb);
    if (O.takvim) { var tkb = bt((T.tk ? "✓ " : "＋ ") + "📅 Takvim linki", function () { T.tk = !T.tk; LSset("hpm-tk-" + O.pano, T.tk ? "1" : "0"); topluCiz(); }); tkb.setAttribute("aria-pressed", T.tk); lr.append(tkb); }
    nodes.push(mk("b", "Mesaj"), hzb, lr);
    if (O.tablo) {
      var tr = mk("div", null, "hpmr");
      [["bugun", "🗓 Bugünden"], ["ramazan", "🌙 Ramazan'dan"]].forEach(function (x) { var b = bt(x[1], function () { T.tablo = T.tablo === x[0] ? "" : x[0]; topluCiz(); }); b.setAttribute("aria-pressed", T.tablo === x[0]); tr.append(b); });
      nodes.push(mk("b", "🖼️ Cüz tablosu (gelecek Ramazan'a kadar)"), tr);
      if (T.tablo) nodes.push(mk("p", "Gönderirken her kişinin kendi tablosu hazırlanır; “WhatsApp'a gönder” resmi telefona kaydedip sohbeti açar, 📎 ile eklersiniz.", "hpmnote"));
    }
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Toplu mesaj metni"); ta.value = T.metin;
    ta.addEventListener("input", function () { T.metin = ta.value; if (T.gonder) { T.gonder = null; gonderCiz(); } });
    nodes.push(ta, mk("p", "{isim}, {yerler} gibi yerler her kişiye göre doldurulur. Göndermeden önce aşağıda her kişinin mesajı görünür.", "hpmnote"));
    var r3 = mk("div", null, "hpmr");
    var wb = bt("WhatsApp ile gönder ›", function () { T.gonder = "wa"; T.atla = {}; gonderCiz(true); }, "hpmwa hpmbig");
    var sb = bt("✉️ SMS ile gönder ›", function () { T.gonder = "sms"; T.atla = {}; gonderCiz(true); }, "hpmsms hpmbig");
    wb.disabled = sb.disabled = !T.sec.length;
    r3.append(wb, sb); nodes.push(r3);
    var gArea = mk("div", null, "hpm"); gArea.id = "hpmGonder"; nodes.push(gArea);
    el.replaceChildren.apply(el, nodes);
    if (T.q) sugCiz();
    gonderCiz();
  }
  /* Gönderim: sıradaki kişi + liste (gönderilenler ✓) */
  function gonderCiz(kaydir) {
    var box = document.getElementById("hpmGonder"); if (!box) return;
    if (!T.gonder || !T.sec.length) { box.replaceChildren(); return; }
    var K = {}; kisiler().forEach(function (p) { K[p.n] = p; });
    var L = T.sec.filter(function (n) { return K[n]; }), sent = gidenler(), wa = T.gonder === "wa";
    var withTel = L.filter(function (n) { return telOk(K[n].tel); }), done = withTel.filter(function (n) { return sent[n]; }).length;
    var nodes = [mk("h2", wa ? "WhatsApp ile gönderim" : "SMS ile gönderim")];
    // SMS: herkese aynı metin gidecekse tek dokunuşla hepsine
    if (!wa) {
      var M = withTel.map(kisiMetni), ayni = M.length > 1 && M.every(function (m) { return m === M[0]; });
      if (ayni) {
        var a = mk("a", "✉️ " + withTel.length + " kişiye tek SMS ›", "hpmb hpmsms hpmbig"); a.href = smsUrl(withTel.map(function (n) { return K[n].tel; }), M[0]);
        a.addEventListener("click", function () { withTel.forEach(function (n) { gonderildi(n); call(O.isaretle, n, "mesaj"); }); setTimeout(gonderCiz, 400); });
        nodes.push(mk("div", M[0], "hpmpv"), a, mk("p", "Mesaj herkes için aynı. Telefonunuz bunu grup mesajı olarak açabilir; her kişiye ayrı gitmesi için Mesajlar ayarlarında toplu (ayrı ayrı) gönderimi seçin. Ya da aşağıdan tek tek gönderin.", "hpmnote"));
      }
    }
    nodes.push(mk("b", withTel.length ? "Gönderilen: " + done + " / " + withTel.length : "Seçilenlerin hiçbirinin telefonu yok."));
    var nx = withTel.find(function (n) { return !sent[n] && !T.atla[n]; }) || withTel.find(function (n) { return !sent[n]; });
    if (nx) {
      var nb = mk("div", null, "hpmnext");
      nb.append(mk("b", "Sıradaki (" + (done + 1) + "/" + withTel.length + "): " + nx));
      var txt = kisiMetni(nx); nb.append(mk("div", txt, "hpmpv"));
      var rr = mk("div", null, "hpmr");
      var git = mk("a", wa ? "WhatsApp'ta aç ›" : "✉️ SMS'te aç ›", "hpmb hpmbig " + (wa ? "hpmwa" : "hpmsms"));
      git.href = wa ? waUrl(K[nx].tel, txt) : smsUrl([K[nx].tel], txt); if (wa) { git.target = "_blank"; git.rel = "noopener"; }
      git.addEventListener("click", function () { gonderildi(nx); call(O.isaretle, nx, "mesaj"); if (T.tk) call(O.isaretle, nx, "takvim"); setTimeout(gonderCiz, 500); });
      rr.append(git, bt("Atla", function () { T.atla[nx] = 1; gonderCiz(); }));
      nb.append(rr);
      if (wa && O.tablo && T.tablo) {
        var to = mk("div", null, "hpm"); to.style.gap = "8px"; to.append(mk("p", "Cüz tablosu hazırlanıyor…", "hpmnote")); nb.append(to);
        (async function () { var F = null; try { F = await O.tablo(nx, T.tablo); } catch (e) {} if (!to.isConnected) return;
          if (!F || !F.length) { to.replaceChildren(mk("p", "Bu kişinin cüzü olmadığı için tablo hazırlanamadı.", "hpmwarn")); return; }
          tabloGoster(to, F, function () { return { tel: K[nx].tel, n: nx }; }); })();
        nb.append(mk("p", "Önce mesajı gönderin, sonra “WhatsApp'a gönder” ile resmi kaydedip sohbete ekleyin.", "hpmnote"));
      }
      nodes.push(nb);
    } else if (withTel.length) nodes.push(mk("b", "Hepsine gönderildi ✓"));
    // Liste
    var list = mk("div", null, "hpmlist");
    L.forEach(function (n) {
      var p = K[n], ok = !!sent[n], row = mk("div", null, "hpmrow" + (ok ? " ok" : ""));
      var w = bt(null, function () { T.acik[n] = !T.acik[n]; gonderCiz(); }, "who"); w.style.cssText = "border:0;background:transparent;justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start";
      w.append(mk("b", n), mk("small", (telOk(p.tel) ? p.tel : "📵 telefon yok") + (p.yer ? " · " + p.yer : "")));
      row.append(w);
      if (!telOk(p.tel)) { if (O.telEkle) row.append(bt("＋ Telefon", function () { call(O.telEkle, n); })); }
      else {
        var t = kisiMetni(n), g = mk("a", ok ? "Tekrar" : "Gönder", "hpmb " + (wa ? "hpmwa" : "hpmsms"));
        g.href = wa ? waUrl(p.tel, t) : smsUrl([p.tel], t); if (wa) { g.target = "_blank"; g.rel = "noopener"; }
        g.addEventListener("click", function () { gonderildi(n); call(O.isaretle, n, "mesaj"); setTimeout(gonderCiz, 500); });
        row.append(g);
        if (ok) row.append(bt("İşareti kaldır", function () { gonderildi(n, true); gonderCiz(); }));
      }
      if (T.acik[n]) { var d = mk("div", kisiMetni(n), "hpmpv"); d.style.flex = "1 1 100%"; row.append(d); }
      list.append(row);
    });
    nodes.push(list, mk("p", "WhatsApp dışarıdan tek seferde birden çok kişiye mesaj göndermeye izin vermez; kişiler sırayla açılır. Gönder'e basıp buraya dönün, sıradaki kişi gelir. İsme dokununca o kişinin mesajı görünür.", "hpmnote"));
    box.replaceChildren.apply(box, nodes);
    if (kaydir) setTimeout(function () { try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 60);
  }

  /* ---------- Kurulum ---------- */
  function kur(o) {
    O = o; css();
    page.ana = pencere("hpmAna", "Mesajlar", function () { kartCiz(); });
    page.tek = pencere("hpmTek", "Mesaj", function () { if (tek.n) tekCiz(true); });
    page.toplu = pencere("hpmToplu", "Toplu mesaj", function () { var a = page.toplu.querySelector("textarea"); if (a) T.metin = a.value; topluCiz(); });
    page.hazir = pencere("hpmHazir", "Hazır mesajlar", function () { hazirCiz(); });
    kartCiz();
    // Panodaki veriler değişince açık sayfa tazelenir (yazı yazılırken dokunulmaz)
    var tazele = function () {
      var a = document.activeElement, yaziyor = a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && page.toplu.contains(a);
      if (!page.toplu.hidden && !yaziyor) gonderCiz();
    };
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tazele(); });
    return { ac: ac, tek: tekAc, toplu: topluAc, el: page.ana };
  }
  function ac() { if (page.anaInp) page.anaInp.value = ""; kartCiz(); page.ana.hidden = false; setTimeout(function () { if (page.anaInp) page.anaInp.focus(); }, 120); }

  window.HPMesaj = { kur: kur, ac: function () { if (O) ac(); }, tek: function (n) { if (O) tekAc(n); }, toplu: function (g) { if (O) topluAc(g); } };
})();
