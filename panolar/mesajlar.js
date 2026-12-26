/* Hatim Panoları – ortak "Mesajlar" bölümü (Kur'an, Üç Aylar, Cevşen)
 *
 * Bölüm doğrudan Toplu mesaj sayfasıyla açılır (ana mesaj sayfası); isim önerisindeki 💬 tek kişinin mesaj sayfasını açar.
 * 📨 Gönderilen mesajlar: her hazır mesajın adını taşıyan düğmede kimlere gönderildiği / gönderilmediği; Tekrar, işareti kaldır.
 * Başkası hesabına yer alanlarda (hesap sahibi ve hesabındakiler) isimlerin yanındaki tıklarla kimlerin bilgisi mesaja girer.
 * Mesaj sayfası (tek kişi ya da toplu): hazır mesajlar, okuma uygulaması linki / takvim linki ekleme,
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
 *  o.okuma(n, kimler) -> okuma uygulaması linki cümlesi ("" yoksa); kimler: mesaja bilgisi girecek kişiler
 *  o.yerYazi(n)      -> kişinin yerleri ({yerler} yerine yazılan biçimde); o.yerAnahtar: ["{yerler}", …]
 *  o.kayit           {get(), set(v)} gönderilen mesajlar kaydının panodaki yeri (isteğe bağlı)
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
    ".hpm .hpmsgr{display:flex;border-bottom:1px solid var(--line,#ccc)}",
    ".hpm .hpmsgr:last-child{border-bottom:0}",
    ".hpm .hpmsgr>button{border-bottom:0!important}",
    ".hpm .hpmsgr>button:first-child{flex:1 1 auto;min-width:0}",
    ".hpm .hpmsgr>button.hpmtek{flex:0 0 52px;border-left:1px solid var(--line,#ccc)!important;justify-content:center;font-size:1.15rem}",
    ".hpm .hpmck{display:flex;gap:10px;align-items:center;padding:6px 2px;border-bottom:1px solid var(--line,#ccc);cursor:pointer}",
    ".hpm .hpmck:last-of-type{border-bottom:0}",
    ".hpm .hpmck input{width:24px;height:24px;flex:0 0 24px;margin:0;accent-color:#1f8f4e}",
    ".hpm .hpmck span{display:flex;flex-direction:column;min-width:0}",
    ".hpm .hpmck small{color:var(--soft,var(--muted,#667));font-weight:400}",
    ".hpm .hpmrow>a.hpmsms{min-width:44px}",
    ".hpm .hpmara{display:flex;flex-direction:column;gap:6px}",
    ".hpm .hpmara.coklu{position:sticky;z-index:4;background:var(--bg,var(--surface,#fff));padding:6px 0;margin:0 -2px;box-shadow:0 6px 10px -8px rgba(0,0,0,.35)}",
    ".hpm .hpmara .hpmsug{max-height:52vh;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
    ".hpm .hpmara.coklu .hpmsug{max-height:calc(100vh - 230px)}",
    ".hpm .hpmsugust{display:flex;align-items:center;justify-content:space-between;gap:8px}",
    ".hpm .hpmsugust[hidden]{display:none}",
    ".hpm .hpmsugust .hpmkapa{flex:0 0 44px;min-height:40px;padding:0;font-size:1.15rem;border-radius:50%}",
    ".hpm .hpmsug button.hpmad{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}",
    ".hpm .hpmsug button.hpmad[aria-pressed=true]{background:rgba(31,143,78,.14);color:inherit;border-color:transparent}",
    "#hpmSecici,#hpmSecici.hwwin{position:fixed!important;left:0!important;right:0!important;top:0!important;bottom:auto!important;height:var(--hwvh,100vh)!important;max-height:none!important;max-width:none!important;width:auto!important;margin:0!important;z-index:2147482000!important;display:flex;flex-direction:column;gap:8px;padding:max(10px,env(safe-area-inset-top,0px)) 12px 8px!important;border-radius:0!important;border:0!important;box-shadow:none!important;overflow:hidden!important;background:var(--bg,#fffaf0)!important;box-sizing:border-box!important}",
    "#hpmSecici[hidden]{display:none!important}",
    "#hpmSecici>.hwbar{display:none!important}",
    "#hpmSecici .hpmsectop{display:flex;gap:8px;align-items:center;flex:0 0 auto}",
    "#hpmSecici .hpmsectop input{flex:1 1 auto;min-width:0;font-size:1.1rem;min-height:50px}",
    "#hpmSecici .hpmsecinfo{display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto}",
    "#hpmSecici .hpmsecinfo button{min-height:40px;padding:6px 16px}",
    "#hpmSecici .hpmseclist{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}",
    ".hpm .hpmsugust .hpmkapa,#hpmSecici .hpmkapa{flex:0 0 48px;min-height:48px;padding:0;font-size:1.2rem;border-radius:50%}",
    ".hpmcard{display:flex;flex-direction:column;gap:10px}",
    /* sade düzen: başlık satırı, isim kutusu + simge düğmeleri, simge şeridi */
    ".hpm [hidden]{display:none!important}",
    ".hpm .hpmr>.hpmbig{white-space:nowrap;padding:8px 3px;gap:4px;font-size:1rem}",
    ".hpm .hpmr>.hpmbig:nth-child(3){flex-grow:1.4}",
    ".hpm .hpmhzb{display:block;margin:12px 0 2px;font-size:.95rem;color:var(--soft,var(--muted,#667))}",
    ".hpm .hpmbas{display:flex;align-items:center;gap:8px}.hpm .hpmbas h2{flex:1 1 auto}",
    ".hpm .hpmust{display:flex;gap:6px;align-items:center}.hpm .hpmust input{flex:1 1 auto;min-width:0}",
    ".hpm .hpmic{flex:0 0 auto!important;min-width:44px;padding:6px 8px!important;font-size:1.15rem}",
    ".hpm .hpmicr{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
    ".hpm .hpmic[aria-pressed=true]{background:rgba(31,143,78,.16);color:inherit;border-color:#1f8f4e}",
    ".hpm .hpmetk{font-size:.85rem;color:var(--soft,var(--muted,#667));margin:0;flex:1 1 100%}",
    ".hpm .hpmsecb{border:0!important;background:transparent!important;justify-content:flex-start!important;padding:4px 2px!important;min-height:36px!important}"
  ].join("\n");

  function css() { if (document.getElementById("hpmcss")) return; var s = document.createElement("style"); s.id = "hpmcss"; s.textContent = CSS; document.head.append(s); }
  function mk(t, txt, cls) { var e = document.createElement(t); if (txt != null) e.textContent = txt; if (cls) e.className = cls; return e; }
  function ic(sim, ad, fn, basili) { var b = bt(sim, fn, "hpmic"); b.title = ad; b.setAttribute("aria-label", ad); if (basili != null) b.setAttribute("aria-pressed", !!basili); return b; }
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
  /* 📲 Uygulamaya: mesaj, kişinin okuma uygulamasında bir sonraki açılışta kart olarak görünür (L: [{n, m}]) */
  var UYG_API = "https://script.google.com/macros/s/AKfycbyjGJn3bl7GSdwXeB5y9EdIqi4JFs-lsZvjEDtYUXwaT1OvGvlRAHXVxTOdQzl59yqEVQ/exec";
  function uygGonder(L) {
    var k = LSget("hp_key", "");
    if (!k) return Promise.reject(new Error("Yönetici şifresi bu cihazda kayıtlı değil."));
    return fetch(UYG_API, { method: "POST", body: JSON.stringify({ op: "duyuruGonder", k: k, L: L }), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (!j || !j.ok) throw new Error(j && j.error === "auth" ? "Şifre tutmadı." : (j && j.error) || "Gönderilemedi."); return j; });
  }
  function uygBtn(b, sayi, L, bitti) {
    if (!confirm(sayi + " kişiye mesaj okuma uygulamasında kart olarak gösterilecek (uygulamayı açınca görürler). Gönderilsin mi?")) return;
    var y = b.textContent; b.disabled = true; b.textContent = "Gönderiliyor…";
    uygGonder(L()).then(function () { b.textContent = "✓ Uygulamaya gitti"; if (bitti) bitti(); setTimeout(function () { b.textContent = y; b.disabled = false; }, 2500); },
      function (e) { b.textContent = y; b.disabled = false; alert("⚠ " + (e && e.message || "Gönderilemedi.")); });
  }
  function call(fn, a, b, c) { try { return fn ? fn(a, b, c) : undefined; } catch (e) { return undefined; } }
  function LSget(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function LSset(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function gun() { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  /* Link cümlesi "Allah kabul etsin" satırının üstüne girer (okuma uygulaması linkinde olduğu gibi) */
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
    var genel = { ad: GENEL, goster: YB, metin: String(call(O.tpl.get) || ""), genel: 1 };
    /* Yer mesajları: kişinin yerini yazan mesajlar ({yerler}, {bölüm} …) başlık altında; diğerleri (genel mesajlar) başlıksız üstte */
    var YK = (O.yerAnahtar || []).concat(["{yerler}", "{yerler_alt}", "{bölüm}", "{bolum}"]);
    var yerMi = function (h) { return h.genel || YK.some(function (k) { return String(h.metin).indexOf(k) >= 0; }); };
    var H = HZ.liste(), GL = H.filter(function (h) { return !yerMi(h); }), YL = [genel].concat(H.filter(yerMi));
    var list = mk("div", null, "hpmlist");
    var satir = function (h) {
      var r = mk("div", null, "hpmli");
      var a = bt(h.goster || h.ad, function () { var f = hzHedef; geri(); if (f) setTimeout(function () { f(h.metin, h); }, 80); }, "ad");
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
    };
    GL.forEach(satir);
    list.append(mk("b", "📍 Yer mesajları", "hpmhzb"));
    YL.forEach(satir);
    var nt = mk("p", "Mesajın adına dokununca mesaj kutusuna yazılır. ✎ düzenler, 🗑 siler (iki kez dokunun). " + (O.yardim || O.tpl.help || ""), "hpmnote");
    nodes.push(list, nt);
    el.replaceChildren.apply(el, nodes);
  }
  function hazirForm(d) {
    var box = mk("div", null, "hpmbox"), h = d.h || null;
    var ad = mk("input"); ad.maxLength = 40; ad.placeholder = "Mesajın adı (ör. Bayram tebriği)"; ad.setAttribute("aria-label", "Hazır mesajın adı"); ad.value = h ? h.ad : "";
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Hazır mesajın metni"); ta.value = h ? h.metin : "";
    if (h && h.genel) { ad.value = YB; ad.disabled = true; }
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

  /* ---------- Gönderilen mesajlar kaydı: her hazır mesajın kimlere gönderildiği ----------
   * {hazır mesaj adı: {kişi: "2026-12-15 21:40"}}. Pano kendi deposunu verirse (o.kayit) orada, yoksa panonun veritabanında
   * (ayarlar/mesajKaydi) saklanır; ikisi de yoksa bu cihazda. */
  var GENEL = "Genel mesaj (yer bildirimi)", YB = "Yer bildirimi";   /* GENEL: kayıtlardaki anahtar (değişmez); YB: görünen adı */
  var KY = { v: {}, doc: null, zam: 0, yaziyor: false };
  function kyGet() { if (O.kayit) { var v = call(O.kayit.get); return v && typeof v == "object" ? v : {}; } return KY.v || {}; }
  function kySet(v) {
    if (O.kayit) { call(O.kayit.set, v); return; }
    KY.v = v;
    if (KY.doc) { KY.yaziyor = true; clearTimeout(KY.zam); KY.zam = setTimeout(function () { KY.doc.set({ k: KY.v }).then(function () { KY.yaziyor = false; }, function () { KY.yaziyor = false; }); }, 700); }
    else LSset("hpm-kayit-" + O.pano, JSON.stringify(v));
  }
  function kyKur() {
    if (O.kayit) return;
    try { KY.v = JSON.parse(LSget("hpm-kayit-" + O.pano, "{}")) || {}; } catch (e) { KY.v = {}; }
    try {
      if (window.claude && claude.use) claude.use("db").then(function (db) {
        if (!db) return; KY.doc = db.doc("ayarlar/mesajKaydi");
        KY.doc.onSnapshot(function (s) { if (KY.yaziyor) return; var d = s && s.exists ? s.data() : null; KY.v = d && d.k && typeof d.k == "object" ? d.k : {}; acikTazele(); }, function () {});
      }, function () {});
    } catch (e) {}
  }
  function simdi() { var d = new Date(); return gun() + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function gidenler(ad) { return kyGet()[ad || GENEL] || {}; }
  function gonderildi(ad, n, sil) {
    ad = ad || GENEL; var K = JSON.parse(JSON.stringify(kyGet())), m = K[ad] || (K[ad] = {});
    if (sil) delete m[n]; else m[n] = simdi();
    if (!Object.keys(m).length) delete K[ad];
    kySet(K);
  }
  function tarihYaz(t) { var m = String(t || "").match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d:\d\d))?/); return m ? m[3] + "." + m[2] + "." + m[1] + (m[4] ? " " + m[4] : "") : String(t || ""); }
  /* Hazır mesajın (adıyla) metni; silinmişse genel mesaj */
  function hazirMetin(ad) {
    if (!ad || ad === GENEL) return String(call(O.tpl.get) || "");
    var h = HZ.liste().find(function (x) { return x.ad === ad; }); return h ? h.metin : String(call(O.tpl.get) || "");
  }

  /* ---------- Başkası hesabına yer alanlar: mesaja kimlerin bilgisi girsin (isimlerin yanındaki tıklar) ---------- */
  function hesapListe(n) {
    var K = kisiler(), V = {}; K.forEach(function (p) { V[p.n] = 1; });
    var L = []; try { L = window.HPOku ? HPOku.uyeler(n, K.map(function (p) { return p.n; })) : [n]; } catch (e) { L = [n]; }
    var out = [n]; L.forEach(function (x) { if (V[x] && out.indexOf(x) < 0) out.push(x); });
    return out;
  }
  function yerli(x) { return !!kisi(x).yer; }
  function varsayilan(n) { var L = hesapListe(n); if (L.length <= 1 || yerli(n)) return [n]; var y = L.filter(yerli); return y.length ? y : [n]; }
  function etiket(x) { try { return window.HPOku ? HPOku.okuyucu(x) : x; } catch (e) { return x; } }
  /* Seçilen kişilerin yerleri {yerler} (Cevşen'de {bölüm}) yerine, her biri kendi adıyla yazılır */
  function sablonKimler(n, t, kimler) {
    t = String(t == null ? "" : t);
    if (!O.yerYazi || !kimler || (kimler.length === 1 && kimler[0] === n)) return t;
    var parca = kimler.map(function (x) { var y = call(O.yerYazi, x) || "—"; return kimler.length === 1 && x === n ? y : etiket(x) + ":\n" + y; });
    var blok = parca.join("\n\n");
    (O.yerAnahtar || ["{yerler}"]).forEach(function (k) {
      var i, out = "", r = t;
      while ((i = r.indexOf(k)) >= 0) { var once = out + r.slice(0, i); out = once + (once && !/\n\s*$/.test(once) ? "\n" : "") + blok; r = r.slice(i + k.length); }
      t = out + r;
    });
    if (kimler.length > 1) t = t.replace(/yeriniz:/g, "yerleriniz:");
    return t;
  }
  /* Kişinin mesajı: şablon (null = genel mesaj), mesaja girecek kişiler */
  function metinFor(n, sablon, kimler) {
    kimler = kimler || [n];
    var tek1 = kimler.length === 1 && kimler[0] === n, t;
    if (sablon == null && tek1) t = call(O.metin, n);
    else { var s = sablon == null ? String(call(O.tpl.get) || "") : sablon; t = call(O.metin, n, sablonKimler(n, s, kimler)); if (t == null) t = s; }
    return okumaYerlestir(t || "", okBlok(n, kimler));
  }
  function okBlok(n, kimler) { return call(O.okuma, n, kimler) || ""; }
  function kimlerKutu(n, secili, degisti) {
    var L = hesapListe(n); if (L.length <= 1) return null;
    var box = mk("div", null, "hpmbox hpmkim");
    box.append(mk("b", "👥 Mesaja kimlerin bilgisi girsin?"));
    L.forEach(function (x) {
      var lb = mk("label", null, "hpmck"), cb = mk("input"); cb.type = "checkbox"; cb.checked = secili.indexOf(x) >= 0;
      var tx = mk("span"); tx.append(mk("b", x), mk("small", kisi(x).yer || "yeri yok"));
      cb.onchange = function () {
        var S = L.filter(function (y) { var c = box.querySelector('input[data-n="' + CSS_esc(y) + '"]'); return c && c.checked; });
        if (!S.length) { cb.checked = true; return; }
        degisti(S);
      };
      cb.setAttribute("data-n", x);
      lb.append(cb, tx); box.append(lb);
    });
    return box;
  }
  function CSS_esc(s) { return String(s).replace(/["\\]/g, "\\$&"); }

  /* ---------- Bölüm kartı (isimle tek kişi): toplu mesaj sayfasından “💬” ile de açılır ---------- */
  function kisiBul(q, L, max) {
    var f = fold(q); if (!f) return [];
    var bas = [], ic = [];
    L.forEach(function (p) { var k = fold(p.n); if (!k) return; if (k.indexOf(f) === 0 || k.split(" ").some(function (w) { return w.indexOf(f) === 0; })) bas.push(p); else if (f.length >= 3 && k.indexOf(f) >= 0) ic.push(p); });
    return bas.concat(ic).slice(0, max || 8);
  }
  function kisiler() { var L = call(O.kisiler) || []; var m = {}; return L.filter(function (p) { if (!p || !p.n || m[p.n]) return false; m[p.n] = 1; return true; }); }
  function kartCiz() {
    var el = page.ana;
    var inp = mk("input"); inp.type = "search"; inp.readOnly = true; inp.placeholder = "İsim yazın"; inp.setAttribute("aria-label", "Mesaj gönderilecek kişiyi seç"); inp.name = "hpm-isim-" + Date.now();
    var ac2 = function () { if (SEC.o) return; try { inp.blur(); } catch (e) {} seciciAc({ mod: "tek", q: "", sec: function (n) { tekAc(n); } }); };
    inp.addEventListener("focus", ac2); inp.addEventListener("click", ac2);
    var tb = bt("👥 Toplu mesaj", function () { topluAc(); }, "hpmbig");
    el.replaceChildren(mk("h2", "💬 Tek kişiye mesaj"), inp, tb, mk("p", "Kutuya dokunup isim yazın; çıkan isimlerden birine dokununca o kişiye mesaj sayfası açılır.", "hpmnote"));
    page.anaInp = inp;
  }

  /* ---------- Mesaj sayfası (tek kişi) ---------- */
  var tek = { n: null };
  function tekAc(n, ad, sablon) {
    tek = { n: n, files: null, ad: ad || GENEL, sablon: sablon == null ? null : sablon, kimler: varsayilan(n), ok: false, tk: false }; page.tek.dataset.n = "";
    tekCiz();
    page.tek.hidden = false;
  }
  function kisi(n) { return kisiler().find(function (p) { return p.n === n; }) || { n: n, tel: "" }; }
  function tekCiz(koru) {
    var el = page.tek, n = tek.n, p = kisi(n), ro = !!call(O.ro);
    var eski = el.querySelector("textarea"), eskiMetin = eski && el.dataset.n === n ? eski.value : null;
    el.dataset.n = n;
    var head = mk("div", null, "hpmhead"), hl = mk("div");
    hl.append(mk("b", n), mk("div", telOk(p.tel) ? p.tel : "📵 Telefon kayıtlı değil", "hpmnote"));
    var hr = mk("div", null, "hpmr auto");
    if (!telOk(p.tel) && O.telEkle) hr.append(bt("＋ Telefon", function () { call(O.telEkle, n); }));
    if (O.kart) hr.append(bt("👤 Kart", function () { call(O.kart, n); }));
    head.append(hl, hr);
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Gönderilecek mesaj");
    var okB = function () { return okBlok(n, tek.kimler); }, tkB = function () { return O.takvim ? call(O.takvim, n) || "" : ""; };
    if (koru && eskiMetin != null) ta.value = eskiMetin;
    else {
      ta.value = metinFor(n, tek.sablon, tek.kimler);
      if (tek.ok) { var b0 = okB(); if (b0 && ta.value.indexOf(b0) < 0) ta.value = blokEkle(ta.value, b0); }
      if (tek.tk) { var k0 = tkB(); if (k0 && ta.value.indexOf(k0) < 0) ta.value = blokEkle(ta.value, k0); }
    }
    // Hazır mesaj seçilince sayfa o mesajla yeniden çizilir (ekli linkler korunur)
    var hzb = ic("📋", "Hazır mesajlar", function () { hazirAc(function (m, h) { tek.sablon = h && h.genel ? null : m; tek.ad = h ? h.ad : GENEL; tekCiz(false); }); });
    // Okuma uygulaması linki / takvim linki: aynı satırda, dokununca mesaja eklenir, tekrar dokununca çıkar
    var okEkli = function () { var b = okB(); return !!b && ta.value.indexOf(b) >= 0; }, tkEkli = function () { var b = tkB(); return !!b && ta.value.indexOf(b) >= 0; };
    var linkBtn = function (ad, blok, ekli) {
      var b = ic(ad.split(" ")[0], ad.replace(/^\S+ /, "") + " ekle / çıkar", null);
      b.yaz = function () { b.setAttribute("aria-pressed", ekli()); b.disabled = !blok(); };
      b.onclick = function () { var k = blok(); if (!k) return; if (ekli()) ta.value = blokCikar(ta.value, k); else if (ta.value.indexOf(k) < 0) ta.value = blokEkle(ta.value, k); guncelle(); };
      return b;
    };
    var okBtn = linkBtn("📖 Okuma uygulaması linki", okB, okEkli), tkBtn = O.takvim ? linkBtn("📅 Takvim linki", tkB, tkEkli) : null;
    var lr = mk("div", null, "hpmicr"); lr.append(hzb, okBtn); if (tkBtn) lr.append(tkBtn);
    var nodes = [head];
    var kk = kimlerKutu(n, tek.kimler, function (S) { tek.kimler = S; tekCiz(false); }); if (kk) nodes.push(kk);
    nodes.push(lr);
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
      if (tek.files && tek.files.length) { b1.setAttribute("aria-pressed", tek.mod === "bugun"); b2.setAttribute("aria-pressed", tek.mod === "ramazan"); tabloGoster(tout, tek.files, function () { return { tel: kisi(n).tel, n: n }; }); }
      b1.onclick = function () { yap("bugun"); }; b2.onclick = function () { yap("ramazan"); };
      tr.append(b1, b2); tr.hidden = !tek.tabloAc && !(tek.files && tek.files.length);
      lr.append(ic("🖼️", "Cüz tablosu (gelecek Ramazan'a kadar)", function () { tek.tabloAc = tr.hidden; tr.hidden = !tr.hidden; this.setAttribute("aria-pressed", !tr.hidden); }, !tr.hidden));
      nodes.push(tr, tout);
    }
    var wa = mk("a", "WhatsApp", "hpmb hpmwa hpmbig"); wa.target = "_blank"; wa.rel = "noopener";
    var sms = mk("a", "✉️ SMS", "hpmb hpmsms hpmbig");
    var guncelle = function () { boyAyarla(ta); var t = kisi(n).tel; wa.href = waUrl(t, ta.value); sms.href = smsUrl(telOk(t) ? [t] : [], ta.value); tek.ok = okEkli(); tek.tk = tkEkli(); okBtn.yaz(); if (tkBtn) tkBtn.yaz(); };
    ta.addEventListener("input", guncelle);
    var isaret = function () { call(O.isaretle, n, "mesaj"); if (tkEkli()) call(O.isaretle, n, "takvim"); gonderildi(tek.ad, n); setTimeout(function () { var x = page.tek.querySelector(".hpmson"); if (x) x.replaceWith(sonYazi()); }, 300); };
    wa.addEventListener("click", function () { guncelle(); isaret(); }); sms.addEventListener("click", function () { guncelle(); isaret(); });
    var ub = bt("📲 Uygulama", function () { guncelle(); uygBtn(ub, 1, function () { return [{ n: n, m: ta.value }]; }, isaret); }, "hpmsms hpmbig");
    var gr = mk("div", null, "hpmr"); gr.append(wa, sms, ub);
    var sonYazi = function () { var t = gidenler(tek.ad)[n]; return mk("p", "📋 " + (tek.ad === GENEL ? YB : tek.ad) + (t ? " · ✓ " + tarihYaz(t) : ""), "hpmetk hpmson"); };
    lr.append(sonYazi());
    nodes.push(ta, gr);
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

  /* ---------- Gönderilen mesajlar sayfası: bir hazır mesajın kimlere gönderildiği / gönderilmediği ---------- */
  var KS = { ad: GENEL, q: "", bos: false };
  function kayitAdlar() {
    var A = [GENEL].concat(HZ.liste().map(function (h) { return h.ad; })), K = kyGet();
    Object.keys(K).forEach(function (a) { if (A.indexOf(a) < 0) A.push(a); });
    return A;
  }
  function kayitDugmeler() {
    var K = kyGet(), c = mk("div", null, "hpmchips");
    kayitAdlar().forEach(function (a) { var s = Object.keys(K[a] || {}).length; var b = bt((a === GENEL ? YB : a) + " · ✓ " + s, function () { kayitAc(a); }, "hpmchip"); b.setAttribute("aria-label", a + ": gönderilen mesaj kaydı (" + s + " kişi)"); c.append(b); });
    return c;
  }
  function kayitAc(ad) { KS = { ad: ad || GENEL, q: "", bos: false }; kayitCiz(); page.kayit.hidden = false; }
  function kayitMetni(n) { return metinFor(n, KS.ad === GENEL ? null : hazirMetin(KS.ad), varsayilan(n)); }
  function kayitCiz() {
    var el = page.kayit, ro = !!call(O.ro), K = kisiler(), byN = {}; K.forEach(function (p) { byN[p.n] = p; });
    var G = gidenler(KS.ad), adlar = Object.keys(G).sort(function (a, b) { return String(G[b]).localeCompare(String(G[a])); });
    var nodes = [mk("h2", "📨 " + (KS.ad === GENEL ? YB : KS.ad))];
    nodes.push(mk("p", "Bu hazır mesajın kimlere gönderildiği. “Tekrar” mesajı yeniden açar; “✕ İşaret” gönderildi işaretini kaldırır.", "hpmnote"));
    var inp = mk("input"); inp.type = "search"; inp.placeholder = "İsimle süz"; inp.setAttribute("aria-label", "Listede isim ara"); inp.value = KS.q; inp.autocomplete = "off"; inp.name = "hpm-kayit-" + Date.now();
    var liste = mk("div", null, "hpm");
    var satir = function (n, tarih) {
      var p = byN[n] || { n: n, tel: "" }, row = mk("div", null, "hpmrow" + (tarih ? " ok" : ""));
      var w = mk("div", null, "who"); w.append(mk("b", n), mk("small", (tarih ? "✓ " + tarihYaz(tarih) + " · " : "") + (telOk(p.tel) ? p.tel : "📵 telefon yok") + (!byN[n] ? " · artık listede yok" : "")));
      row.append(w);
      var t = byN[n] ? kayitMetni(n) : "";
      if (byN[n]) {
        var g = mk("a", tarih ? "Tekrar" : "Gönder", "hpmb hpmwa"); g.href = waUrl(p.tel, t); g.target = "_blank"; g.rel = "noopener";
        g.addEventListener("click", function () { gonderildi(KS.ad, n); call(O.isaretle, n, "mesaj"); setTimeout(kayitCiz, 500); });
        row.append(g);
        if (telOk(p.tel)) { var s = mk("a", "✉️", "hpmb hpmsms"); s.href = smsUrl([p.tel], t); s.title = "SMS"; s.setAttribute("aria-label", n + ": SMS ile gönder"); s.addEventListener("click", function () { gonderildi(KS.ad, n); call(O.isaretle, n, "mesaj"); setTimeout(kayitCiz, 500); }); row.append(s); }
      }
      var x = bt(tarih ? "✕ İşaret" : "✓", function () { gonderildi(KS.ad, n, !!tarih); kayitCiz(); });
      x.title = tarih ? "Gönderildi işaretini kaldır" : "Gönderildi olarak işaretle"; x.setAttribute("aria-label", n + ": " + x.title); x.disabled = ro;
      row.append(x);
      return row;
    };
    var ciz = function () {
      KS.q = inp.value; var f = fold(KS.q), uy = function (n) { return !f || fold(n).indexOf(f) >= 0; };
      var A = adlar.filter(uy), B = K.map(function (p) { return p.n; }).filter(function (n) { return !G[n] && uy(n); });
      var out = [mk("b", "✓ Gönderildi (" + A.length + ")")];
      if (!A.length) out.push(mk("p", f ? "Bu harflerle gönderilen yok." : "Bu mesaj henüz kimseye gönderilmedi.", "hpmnote"));
      var l1 = mk("div", null, "hpmlist"); A.forEach(function (n) { l1.append(satir(n, G[n])); }); out.push(l1);
      var bb = bt("○ Gönderilmedi (" + B.length + ") " + (KS.bos || f ? "▴" : "▾"), function () { KS.bos = !KS.bos; ciz(); });
      bb.setAttribute("aria-expanded", !!(KS.bos || f)); out.push(bb);
      if (KS.bos || f) { var l2 = mk("div", null, "hpmlist"); B.forEach(function (n) { l2.append(satir(n, "")); }); out.push(l2); }
      liste.replaceChildren.apply(liste, out);
    };
    inp.addEventListener("input", ciz);
    nodes.push(inp, liste);
    if (adlar.length && !ro) {
      var arm = 0, hep = bt("Bütün işaretleri kaldır (" + adlar.length + ")");
      hep.onclick = function () {
        if (!arm) { hep.textContent = "Emin misiniz? Tekrar dokunun"; arm = setTimeout(function () { arm = 0; hep.textContent = "Bütün işaretleri kaldır (" + adlar.length + ")"; }, 3500); return; }
        clearTimeout(arm); var Kx = JSON.parse(JSON.stringify(kyGet())); delete Kx[KS.ad]; kySet(Kx); kayitCiz();
      };
      nodes.push(hep, mk("p", "Mesajı yeniden herkese göndermek isterseniz (ör. haftalık hatırlatma) önce işaretleri kaldırın.", "hpmnote"));
    }
    el.replaceChildren.apply(el, nodes);
    ciz();
  }

  /* ---------- İsim seçme sayfası: yazma kutusu en üstte, klavye altta, isimler yazılan harflere göre sıralı ----------
   * İsimler kaydırılınca klavye gizlenir; kutuya dokununca yeniden açılır. Toplu mesajda: dokunma seçer ve kapanır,
   * basılı tutma liste açık kalarak birden çok isim seçtirir; ✕ ile kapanır. */
  var SEC = { el: null, inp: null, list: null, info: null, o: null };
  function seciciKur() {
    if (SEC.el) return;
    var el = mk("section", null, "hpm hpmsec"); el.id = "hpmSecici"; el.hidden = true; el.setAttribute("aria-label", "İsim seç"); document.body.append(el);
    var top = mk("div", null, "hpmsectop"), inp = mk("input"); inp.type = "search"; inp.autocomplete = "off"; inp.spellcheck = false; inp.setAttribute("autocorrect", "off"); inp.setAttribute("autocapitalize", "words"); inp.setAttribute("aria-label", "İsim yazın"); inp.name = "hpm-sec-" + Date.now();
    var x = bt("✕", function () { seciciKapat(); }, "hpmkapa"); x.title = "Kapat"; x.setAttribute("aria-label", "İsim seçme sayfasını kapat");
    top.append(inp, x);
    var info = mk("div", null, "hpmsecinfo"), list = mk("div", null, "hpmsug hpmseclist");
    el.append(top, info, list);
    inp.addEventListener("input", function () { if (!SEC.o) return; SEC.o.q = inp.value; list.scrollTop = 0; seciciCiz(); });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); inp.blur(); } });
    // İsimler kaydırılırken klavye gizlenir
    ["touchmove", "wheel"].forEach(function (t) { list.addEventListener(t, function () { if (document.activeElement === inp) inp.blur(); }, { passive: true }); });
    SEC.el = el; SEC.inp = inp; SEC.list = list; SEC.info = info;
    if (W().register) W().register(el, { close: function () { el.hidden = true; SEC.o = null; }, state: function () { return null; } });
  }
  function seciciAc(o) {
    seciciKur(); SEC.o = o; SEC.inp.value = o.q || ""; SEC.inp.placeholder = o.mod === "toplu" ? "İsim yazın" : "İsim yazın; dokununca mesaj sayfası açılır";
    seciciCiz(); SEC.el.hidden = false; SEC.list.scrollTop = 0;
    try { SEC.inp.focus(); } catch (e) {}
  }
  function seciciKapat() { if (!SEC.el || SEC.el.hidden) return; if (W().closeTop) W().closeTop(); else { SEC.el.hidden = true; SEC.o = null; } }
  function seciciCiz() {
    var o = SEC.o; if (!o) return;
    var K = kisiler(), q = String(o.q || "").trim();
    var R = q ? kisiBul(q, K, 200) : K.slice().sort(function (a, b) { return String(a.n).localeCompare(String(b.n), "tr"); }).slice(0, 500);
    var info = [];
    if (o.mod === "toplu") {
      if (o.coklu) { info.push(mk("small", "✓ Çoklu seçim: dokunduğunuz isimler seçilir · " + o.sayi() + " seçili", "hpmnote")); info.push(bt("Bitti", function () { seciciKapat(); }, "hpmwa")); }
      else info.push(mk("small", "Dokunun: seçer · Basılı tutun: birden çok seçin · 💬 tek kişiye mesaj", "hpmnote"));
    } else info.push(mk("small", "İsme dokununca o kişinin mesaj sayfası açılır.", "hpmnote"));
    SEC.info.replaceChildren.apply(SEC.info, info);
    var rows = R.map(function (p) {
      var on = o.secili ? o.secili(p.n) : false, uzun = false, zam = 0, x0 = 0, y0 = 0;
      var b = bt(null, null, "hpmad"); b.append(mk("span", (o.mod === "toplu" ? (on ? "✓ " : "＋ ") : "") + (telOk(p.tel) ? "" : "📵 ") + p.n));
      if (on) b.setAttribute("aria-pressed", "true");
      if (o.mod === "toplu") {
        var bitir = function () { clearTimeout(zam); zam = 0; };
        b.addEventListener("pointerdown", function (e) { x0 = e.clientX; y0 = e.clientY; uzun = false; bitir();
          zam = setTimeout(function () { zam = 0; uzun = true; try { if (navigator.vibrate) navigator.vibrate(15); } catch (x) {} o.coklu = true; try { SEC.inp.blur(); } catch (x) {} var st = SEC.list.scrollTop; o.sec(p.n, o); seciciCiz(); SEC.list.scrollTop = st; }, 480); });
        b.addEventListener("pointermove", function (e) { if (zam && (Math.abs(e.clientX - x0) > 10 || Math.abs(e.clientY - y0) > 10)) bitir(); });
        b.addEventListener("pointerup", bitir); b.addEventListener("pointercancel", bitir); b.addEventListener("pointerleave", bitir);
        b.addEventListener("contextmenu", function (e) { e.preventDefault(); });
      }
      b.onclick = function (e) {
        if (uzun) { uzun = false; e.preventDefault(); return; }
        if (o.mod !== "toplu") { var f = o.sec; seciciKapat(); setTimeout(function () { f(p.n); }, 80); return; }
        try { SEC.inp.blur(); } catch (x) {} var st = SEC.list.scrollTop; o.sec(p.n, o); if (SEC.o === o) { seciciCiz(); SEC.list.scrollTop = st; }
      };
      var r = mk("div", null, "hpmsgr"); r.append(b);
      if (o.tek) { var t1 = bt("💬", function () { o.tek(p.n); }, "hpmtek"); t1.title = "Yalnız bu kişiye mesaj"; t1.setAttribute("aria-label", p.n + ": yalnız bu kişiye mesaj sayfası"); r.append(t1); }
      return r;
    });
    if (q && !R.length) rows.push(mk("p", "Bu harflerle başlayan isim yok.", "hpmnote"));
    SEC.list.replaceChildren.apply(SEC.list, rows);
  }

  /* ---------- Toplu mesaj (Mesajlar bölümünün ana sayfası) ---------- */
  var T = { sec: [], q: "", grupAc: false, grupYeni: false, kayitAc: false, coklu: false, tablo: "", metin: null, ad: GENEL, gonder: null, atla: {}, acik: {}, kimler: {} };
  /* Linkler mesaj kutusunda yer tutucuyla görünür: {okuma} okuma uygulaması linki, {takvimlinki} takvim linki (her kişiye kendi linki yazılır) */
  var TK = "{takvimlinki}";
  function yerTutVar(t, k) { return String(t || "").indexOf(k) >= 0; }
  function yerTutEkle(t, k) { return yerTutVar(t, k) ? t : blokEkle(t, k); }
  function yerTutCikar(t, k) { return String(t || "").split("\n").filter(function (l) { return l.trim() !== k; }).join("\n").split(k).join(""); }
  function topluAc(grupAd, taslakAd) {
    if (T.metin == null) { T.metin = String(call(O.tpl.get) || ""); T.ad = GENEL; }
    /* Ortak sayfadan: isim listesiyle (ör. bugün okumayanlar) ve istenen hazır mesajla açılır */
    if (taslakAd) { var hz = HZ.liste().find(function (x) { return low(x.ad) === low(taslakAd); }); if (hz) { T.metin = hz.metin; T.ad = hz.ad; T.gonder = null; } }
    if (Array.isArray(grupAd)) { T.sec = mevcut(grupAd); T.gonder = null; }
    else if (grupAd) { var g = (call(O.gruplar) || []).find(function (x) { return x.ad === grupAd; }); if (g) T.sec = mevcut(g.uyeler || []); T.gonder = null; }
    topluCiz(); page.toplu.hidden = false;
  }
  function mevcut(L) { var var_ = {}; kisiler().forEach(function (p) { var_[p.n] = 1; }); var s = {}; return L.filter(function (n) { if (!var_[n] || s[n]) return false; s[n] = 1; return true; }); }
  function secEkle(L) { T.secAc = false; T.listeAc = false; var s = {}; T.sec.forEach(function (n) { s[n] = 1; }); mevcut(L).forEach(function (n) { if (!s[n]) { s[n] = 1; T.sec.push(n); } }); T.gonder = null; }
  function tKimler(n) { var k = T.kimler[n]; return k && k.length ? k : varsayilan(n); }
  function kisiMetni(n) {
    var km = tKimler(n), t = call(O.metin, n, sablonKimler(n, T.metin, km)); if (t == null) t = T.metin;
    t = okumaYerlestir(t, okBlok(n, km));
    if (t.indexOf(TK) >= 0) { var k = O.takvim ? call(O.takvim, n) || "" : ""; t = k ? t.split(TK).join(k) : yerTutCikar(t, TK); }
    return t;
  }
  function boyAyarla(ta) { try { ta.style.height = "auto"; ta.style.height = Math.min(Math.max(ta.scrollHeight + 4, 150), 900) + "px"; } catch (e) {} }
  function topluCiz() {
    var el = page.toplu, ro = !!call(O.ro), K = kisiler(), byN = {}; K.forEach(function (p) { byN[p.n] = p; });
    T.sec = T.sec.filter(function (n) { return byN[n]; });
    var bas = mk("div", null, "hpmbas"); bas.append(mk("h2", "💬 Mesajlar"), ic("📨", "Gönderilen mesajlar", function () { T.kayitAc = !T.kayitAc; topluCiz(); }, T.kayitAc));
    var nodes = [bas];
    if (T.kayitAc) { var kbox = mk("div", null, "hpmbox"); kbox.append(mk("small", "Hazır mesaja dokununca kimlere gönderildiği ve gönderilmediği görünür:", "hpmnote"), kayitDugmeler()); nodes.push(kbox); }
    /* Kimlere: isim yazarak seçme. Dokunma: seçer ve liste kapanır. Basılı tutma: liste açık kalır, başka isimler de seçilir
       (bu durumda yazma kutusu üstte sabit kalır, isimler altında kayar; liste ✕ ile kapanır). 💬 o kişiye ayrı mesaj sayfası. */
    /* Kimlere: kutuya dokununca isim seçme sayfası açılır (yazma kutusu en üstte, isimler altında) */
    var ara = mk("div", null, "hpmara");
    var inp = mk("input"); inp.type = "search"; inp.readOnly = true; inp.placeholder = "İsim yazıp seçin"; inp.setAttribute("aria-label", "Kişi seç: isim seçme sayfasını aç"); inp.name = "hpm-toplu-" + Date.now();
    var secAlan = mk("div", null, "hpm"); secAlan.style.gap = "8px";
    var wb, sb, ub;
    var degistir = function (n) { if (T.sec.indexOf(n) >= 0) T.sec = T.sec.filter(function (x) { return x !== n; }); else secEkle([n]); T.gonder = null; };
    var secAc = function () {
      if (SEC.o) return; try { inp.blur(); } catch (e) {}
      seciciAc({ mod: "toplu", q: "", coklu: false,
        secili: function (n) { return T.sec.indexOf(n) >= 0; },
        sayi: function () { return T.sec.length; },
        sec: function (n, o) { degistir(n); if (!o.coklu) seciciKapat(); },
        tek: function (n) { seciciKapat(); setTimeout(function () { tekAc(n, T.ad, T.ad === GENEL ? null : T.metin); }, 80); } });
    };
    inp.addEventListener("focus", secAc); inp.addEventListener("click", secAc);
    var G = (call(O.gruplar) || []).filter(function (g) { return g && g.ad; }), SC = (call(O.secimler) || []).filter(function (s) { return s && s.ad && s.kisiler && s.kisiler.length; });
    var ust = mk("div", null, "hpmust");
    ust.append(inp, ic("☑", "Hepsini seç", function () { T.sec = []; secEkle(K.map(function (p) { return p.n; })); topluCiz(); }),
      ic("✕", "Seçimi kaldır", function () { T.sec = []; T.gonder = null; topluCiz(); }),
      ic("👥", "Gruplar", function () { T.grupAc = !(T.grupAc || T.grupYeni); T.grupYeni = false; topluCiz(); }, T.grupAc || T.grupYeni));
    ara.append(ust); nodes.push(ara);
    if (T.grupAc) {
      var gb = mk("div", null, "hpmbox"), c1 = mk("div", null, "hpmchips");
      G.forEach(function (g) { var u = mevcut(g.uyeler || []); c1.append(bt("👥 " + g.ad + " (" + u.length + ")", function () { secEkle(u); T.grupAc = false; topluCiz(); }, "hpmchip")); });
      SC.forEach(function (s) { var u = mevcut(s.kisiler); c1.append(bt(s.ad + " (" + u.length + ")", function () { secEkle(u); T.grupAc = false; topluCiz(); }, "hpmchip")); });
      if (!ro) c1.append(bt("＋ Yeni grup", function () { T.grupYeni = true; T.grupAc = false; topluCiz(); setTimeout(function () { var i = document.getElementById("hpmGrupAd"); if (i) i.focus(); }, 40); }, "hpmchip"));
      gb.append(c1); nodes.push(gb);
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
    // Seçilenler (çoklu seçimde sayfa yeniden çizilmeden güncellenir)
    var secCiz = function () {
      var noTel = T.sec.filter(function (n) { return !telOk(byN[n].tel); });
      var ozet = bt((T.sec.length ? T.sec.length + " kişi seçili" + (noTel.length ? " · 📵 " + noTel.length : "") + (T.secAc ? " ▴" : " ▾") : "Kimse seçilmedi"), function () { T.secAc = !T.secAc; secCiz(); }, "hpmsecb" + (noTel.length ? " hpmwarn" : ""));
      ozet.disabled = !T.sec.length; ozet.setAttribute("aria-expanded", !!T.secAc);
      var out = [ozet];
      if (T.sec.length && T.secAc) {
        var ch = mk("div", null, "hpmchips");
        T.sec.forEach(function (n) { var b = bt((telOk(byN[n].tel) ? "" : "📵 ") + n + " ✕", function () { T.sec = T.sec.filter(function (x) { return x !== n; }); T.gonder = null; topluCiz(); }, "hpmchip" + (telOk(byN[n].tel) ? "" : " notel")); b.setAttribute("aria-label", n + ": seçimden çıkar"); ch.append(b); });
        out.push(ch);
        if (noTel.length && O.telEkle) { var tr0 = mk("div", null, "hpmchips"); noTel.slice(0, 6).forEach(function (n) { tr0.append(bt("＋ Tel: " + n, function () { call(O.telEkle, n); }, "hpmchip")); }); out.push(tr0); }
      }
      secAlan.replaceChildren.apply(secAlan, out);
      if (wb) wb.disabled = sb.disabled = ub.disabled = !T.sec.length;
      if (onizCiz) onizCiz();
      gonderCiz();
    };
    nodes.push(secAlan);
    // Mesaj
    var hzb = ic("📋", "Hazır mesajlar", function () { hazirAc(function (m, h) { T.metin = m; T.ad = h ? h.ad : GENEL; T.gonder = null; topluCiz(); }); });
    var ta = mk("textarea"); ta.maxLength = 3000; ta.setAttribute("aria-label", "Toplu mesaj metni"); ta.value = T.metin;
    var linkB = function (ad, k) {
      var b = ic(ad.split(" ")[0], ad.replace(/^\S+ /, "") + " ekle / çıkar", function () { T.metin = yerTutVar(T.metin, k) ? yerTutCikar(T.metin, k) : yerTutEkle(T.metin, k); ta.value = T.metin; boyAyarla(ta); T.gonder = null; yaz(); onizCiz(); gonderCiz(); });
      var yaz = function () { b.setAttribute("aria-pressed", yerTutVar(T.metin, k)); };
      b.yaz = yaz; yaz(); return b;
    };
    var okb = linkB("📖 Okuma uygulaması linki", "{okuma}"), tkb = O.takvim ? linkB("📅 Takvim linki", TK) : null;
    var lr = mk("div", null, "hpmicr"); lr.append(hzb, okb); if (tkb) lr.append(tkb);
    if (O.tablo) lr.append(ic("🖼️", "Cüz tablosu (gelecek Ramazan'a kadar)", function () { T.tabloAc = !T.tabloAc; topluCiz(); }, T.tabloAc || !!T.tablo));
    lr.append(ic("👁", "Örnek mesaj", function () { T.oniz = !T.oniz; onizCiz(); this.setAttribute("aria-pressed", !!T.oniz); }, T.oniz),
      ic("ⓘ", "Yer tutucular", function () { T.bilgi = !T.bilgi; topluCiz(); }, T.bilgi));
    lr.append(mk("p", "📋 " + (T.ad === GENEL ? YB : T.ad), "hpmetk"));
    nodes.push(lr);
    if (O.tablo && (T.tabloAc || T.tablo)) {
      var tr = mk("div", null, "hpmr");
      [["bugun", "🗓 Bugünden"], ["ramazan", "🌙 Ramazan'dan"]].forEach(function (x) { var b = bt(x[1], function () { T.tablo = T.tablo === x[0] ? "" : x[0]; topluCiz(); }); b.setAttribute("aria-pressed", T.tablo === x[0]); tr.append(b); });
      nodes.push(tr);
    }
    // Örnek: ilk seçili kişinin mesajı, linkleriyle birlikte (linkin mesaja girdiği burada görünür)
    var oniz = mk("div", null, "hpmbox"), onizCiz = function () {
      var n = T.sec[0];
      if (!n || !T.oniz) { oniz.hidden = true; return; } oniz.hidden = false;
      oniz.replaceChildren(mk("small", "👁 Örnek: " + n + " kişisine gidecek mesaj" + (T.sec.length > 1 ? " (herkese kendi yeri ve linki yazılır)" : ""), "hpmnote"), mk("div", kisiMetni(n), "hpmpv"));
    };
    ta.addEventListener("input", function () { T.metin = ta.value; boyAyarla(ta); okb.yaz(); if (tkb) tkb.yaz(); onizCiz(); if (T.gonder) { T.gonder = null; gonderCiz(); } });
    if (T.bilgi) nodes.push(mk("p", "{isim}, {yerler}, {okuma} (okuma uygulaması linki), {takvimlinki} (takvim linki) her kişiye göre doldurulur.", "hpmnote"));
    nodes.push(ta, oniz);
    var r3 = mk("div", null, "hpmr");
    wb = bt("WhatsApp", function () { T.gonder = "wa"; T.atla = {}; gonderCiz(true); }, "hpmwa hpmbig");
    sb = bt("✉️ SMS", function () { T.gonder = "sms"; T.atla = {}; gonderCiz(true); }, "hpmsms hpmbig");
    ub = bt("📲 Uygulama", function () {
      var S = T.sec.slice(), ad = T.ad;
      uygBtn(ub, S.length, function () { return S.map(function (n) { return { n: n, m: kisiMetni(n) }; }); }, function () { S.forEach(function (n) { gonderildi(ad, n); call(O.isaretle, n, "mesaj"); }); });
    }, "hpmsms hpmbig");
    r3.append(wb, sb, ub); nodes.push(r3);
    var gArea = mk("div", null, "hpm"); gArea.id = "hpmGonder"; nodes.push(gArea);
    el.replaceChildren.apply(el, nodes);
    // Çoklu seçimde yazma kutusu, pencerenin üst çubuğunun hemen altında sabit kalır
    secCiz(); boyAyarla(ta);
  }
  /* Gönderim: sıradaki kişi + liste (gönderilenler ✓) */
  /* Sırayla gönderim sürerken durum bu telefonda saklanır: SMS/WhatsApp'tan geri dönülünce (telefon sayfayı yeniden yüklese de)
     Mesajlar → gönderim bölümü kendiliğinden açılır ve "Sıradaki" kişi ekranın üstüne gelir. 6 saat sonra ya da hepsine gidince unutulur. */
  var DK = "hpm_gonderim:" + location.pathname, donus = false;
  /* ⚡ Otomatik SMS (SMSGate): her kişiye kendi metni, sizin Android telefonunuzdaki SMS Gateway uygulamasından ayrı SMS olarak gider.
     Panodan SMSGate'e doğrudan erişilemediği için istek panoların sunucusundan geçer (Hatimyeral: smsGecit_).
     Ayar (kullanıcı adı, şifre) yalnız bu telefonda saklanır; bütün panolar ortak kullanır. */
  var SGK = "hpm_smsgate";
  /* Otomatik SMS'te telefona sıraya verilenler: telefondan gerçekten çıkana kadar ✓ değil "⏳ sırada" görünür */
  var BEKK = "hpm-sg-bek", sgZam = 0;
  function bekHep() { try { var o = JSON.parse(localStorage.getItem(BEKK) || "{}") || {}, sinir = Date.now() - 2 * 864e5; Object.keys(o).forEach(function (a) { Object.keys(o[a]).forEach(function (n) { if (!(o[a][n] > sinir)) delete o[a][n]; }); if (!Object.keys(o[a]).length) delete o[a]; }); return o; } catch (e) { return {}; } }
  function bekler(ad) { return bekHep()[ad || GENEL] || {}; }
  function bekYaz(ad, n, var_) { ad = ad || GENEL; var o = bekHep(), m = o[ad] || (o[ad] = {}); if (var_) m[n] = Date.now(); else delete m[n]; if (!Object.keys(m).length) delete o[ad]; try { localStorage.setItem(BEKK, JSON.stringify(o)); } catch (e) {} }
  function sgAyar() { try { var a = JSON.parse(localStorage.getItem(SGK) || "null"); return a && a.u && a.p ? a : null; } catch (e) { return null; } }
  function sgIstek(a, govde) {
    return fetch(UYG_API, { method: "POST", body: JSON.stringify(Object.assign({}, govde, { op: "smsGecit", is: govde.op, u: a.u, p: a.p, k: LSget("hp_key", "") })), redirect: "follow" })
      .then(function (r) { return r.json(); })
      .then(function (j) { return j && j.error ? { ok: false, hata: j.error === "auth" ? "Sunucu henüz yenilenmedi; 10 dakika sonra tekrar deneyin." : String(j.error) } : j; });
  }
  var sgAcik = false, sgDurum = "";
  function sgAyarKutu() {
    var a = sgAyar() || {}, box = mk("div", null, "hpmnext");
    var f = function (ph, v, tip) { var i = mk("input"); i.placeholder = ph; i.value = v || ""; if (tip) i.type = tip; i.autocomplete = "off"; i.autocapitalize = "off"; i.spellcheck = false; i.setAttribute("autocorrect", "off"); i.style.cssText = "padding:10px;font-size:1rem;border-radius:8px;border:1px solid #bbb"; return i; };
    var u = f("Kullanıcı adı", a.u), pw = f("Şifre", a.p);
    var not = mk("p", "", "hpmnote");
    var al = function () { return { u: u.value.trim(), p: pw.value.trim() }; };
    var kaydet = bt("Kaydet", function () { var v = al(); if (!v.u || !v.p) { not.textContent = "İki kutuyu da doldurun."; return; } LSset(SGK, JSON.stringify(v)); sgAcik = false; gonderCiz(); }, "hpmb hpmbig");
    var dene = bt("Dene", function () { var v = al(); not.textContent = "Bağlanıyor…"; sgIstek(v, { op: "dene" }).then(function (j) { not.textContent = j && j.ok ? "✓ Bağlandı" + (j.cihaz ? " (" + j.cihaz + ")" : "") : "⚠ " + ((j && j.hata) || "Bağlanamadı"); }, function () { not.textContent = "⚠ Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; }); });
    var sil = a.u ? bt("Sil", function () { try { localStorage.removeItem(SGK); } catch (e) {} sgAcik = false; gonderCiz(); }) : null;
    var rr = mk("div", null, "hpmr"); rr.append(kaydet, dene); if (sil) rr.append(sil);
    box.append(mk("b", "⚙ Otomatik SMS ayarı"), u, pw, rr, not);
    return box;
  }
  /* SMSGate'e son 2 günde verilen SMS'lerin durumu sorulur: gidenler ✓ ile işaretlenir, gitmeyenlerin ✓ işareti kaldırılır, ⚡ ile tekrar gönderilir */
  function sgKontrol(liste, sessiz) {
    var a = sgAyar(); if (!a) return;
    if (!sessiz) { sgDurum = "Kontrol ediliyor…"; gonderCiz(); }
    sgIstek(a, { op: "durum", since: new Date(Date.now() - 2 * 864e5).toISOString(), tels: liste.map(function (x) { return x.tel; }) }).then(function (j) {
      if (!j || !j.ok) { sgDurum = "⚠ " + ((j && j.hata) || "Kontrol edilemedi."); gonderCiz(); return; }
      var D = j.d || {}, git = 0, yok = 0, sira = 0, NEDEN = {};
      liste.forEach(function (x) {
        var s = D[x.tel] && D[x.tel].s; if (!s) return;
        if (s === "Failed") { yok++; bekYaz(T.ad, x.n, false); gonderildi(T.ad, x.n, true); var e = String(D[x.tel].e || "sebep yazmıyor").slice(0, 80); NEDEN[e] = (NEDEN[e] || 0) + 1; }
        else if (s === "Cancelled" || s === "Cancelling") bekYaz(T.ad, x.n, false);
        else if (s === "Sent" || s === "Delivered") { git++; bekYaz(T.ad, x.n, false); if (!gidenler(T.ad)[x.n]) gonderildi(T.ad, x.n); }
        else sira++;
      });
      var bilinmez = liste.length - git - yok - sira;
      sgDurum = (yok ? "⚠ " + yok + " kişiye gitmemiş, ✓ işaretleri kaldırıldı · " : "") + "✓ " + git + " gitti" + (sira ? " · ⏳ " + sira + " sırada" : "") + (bilinmez > 0 ? " · " + bilinmez + " kişiye son 2 günde otomatik SMS gönderilmemiş" : "")
      var nd = Object.keys(NEDEN).sort(function (a, b) { return NEDEN[b] - NEDEN[a]; }).slice(0, 3);
      if (nd.length) sgDurum += " · Telefonun bildirdiği sebep: " + nd.map(function (e) { return e + " (" + NEDEN[e] + ")"; }).join("; ");
      gonderCiz();
    }, function () { sgDurum = "⚠ Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; gonderCiz(); });
  }
  function sgGonder(liste, isaret) {
    var a = sgAyar(); if (!a || !liste.length) return;
    if (!confirm(liste.length + " kişiye ayrı ayrı SMS gönderilecek (telefonunuzdaki SMS Gateway uygulamasından). Gönderilsin mi?")) return;
    var i = 0, ok = 0, hata = 0, PARCA = 20;
    var adim = function () {
      if (i >= liste.length) { sgDurum = "⏳ " + ok + " SMS telefonda sıraya girdi. Telefondan çıktıkça ✓ olur (bu sayfa açıkken 2 dakikada bir kendiliğinden bakılır)." + (hata ? " · ⚠ " + hata + " sıraya verilemedi (tekrar deneyebilirsiniz)" : ""); gonderCiz(); return; }
      var P = liste.slice(i, i + PARCA); i += PARCA;
      sgDurum = "Gönderiliyor… " + Math.min(i, liste.length) + " / " + liste.length; gonderCiz();
      sgIstek(a, { op: "gonder", m: P.map(function (x) { return { tel: x.tel, t: x.t }; }) }).then(function (j) {
        if (!j || !j.ok) { hata += P.length; if (j && j.hata) sgDurum = "⚠ " + j.hata; return adim(); }
        (j.sonuc || []).forEach(function (s, k) { if (s && s.ok && P[k]) { ok++; bekYaz(T.ad, P[k].n, true); } else hata++; });
        adim();
      }, function () { hata += P.length; adim(); });
    };
    adim();
  }
  function durumYaz() {
    try { if (!T.gonder || !T.sec.length) { localStorage.removeItem(DK); return; }
      localStorage.setItem(DK, JSON.stringify({ z: Date.now(), sec: T.sec, metin: T.metin, ad: T.ad, gonder: T.gonder, atla: T.atla, kimler: T.kimler, tablo: T.tablo })); } catch (e) {}
  }
  function durumBitir() { try { localStorage.removeItem(DK); } catch (e) {} }
  function siradakineGit() {
    setTimeout(function () { var x = document.querySelector("#hpmGonder .hpmnext") || document.getElementById("hpmGonder"); try { if (x) x.scrollIntoView({ block: "start" }); } catch (e) {} }, 80);
  }
  function durumAc() {
    var d = null; try { d = JSON.parse(localStorage.getItem(DK) || "null"); } catch (e) {}
    if (!d || !d.gonder || !d.sec || !d.sec.length || Date.now() - (+d.z || 0) > 6 * 36e5) { durumBitir(); return; }
    var dene = 0;
    (function bekle() {   /* panonun kişileri sunucudan gelene kadar beklenir */
      var var_ = {}; kisiler().forEach(function (p) { var_[p.n] = 1; });
      if (!d.sec.some(function (n) { return var_[n]; })) { if (++dene < 60) return setTimeout(bekle, 500); return; }
      T.sec = d.sec; T.metin = d.metin; T.ad = d.ad || GENEL; T.atla = d.atla || {}; T.kimler = d.kimler || {}; T.tablo = d.tablo || "";
      topluAc(); T.gonder = d.gonder; gonderCiz(); siradakineGit();
    })();
  }
  function gonderCiz(kaydir) {
    var box = document.getElementById("hpmGonder"); if (!box) return;
    durumYaz();
    if (!T.gonder || !T.sec.length) { box.replaceChildren(); return; }
    var K = {}; kisiler().forEach(function (p) { K[p.n] = p; });
    var L = T.sec.filter(function (n) { return K[n]; }), sent = gidenler(T.ad), wa = T.gonder === "wa";
    var withTel = L.filter(function (n) { return telOk(K[n].tel); }), done = withTel.filter(function (n) { return sent[n]; }).length;
    var nodes = [mk("h2", wa ? "WhatsApp ile gönderim" : "SMS ile gönderim")];
    var isaret = function (n) { donus = true; gonderildi(T.ad, n); call(O.isaretle, n, "mesaj"); if (yerTutVar(T.metin, TK)) call(O.isaretle, n, "takvim"); };
    // SMS: herkese aynı metin gidecekse tek dokunuşla hepsine
    if (!wa) {
      var M = withTel.map(kisiMetni), ayni = M.length > 1 && M.every(function (m) { return m === M[0]; });
      if (ayni) {
        var a = mk("a", "✉️ " + withTel.length + " kişiye tek SMS ›", "hpmb hpmsms hpmbig"); a.href = smsUrl(withTel.map(function (n) { return K[n].tel; }), M[0]);
        a.addEventListener("click", function () { withTel.forEach(isaret); setTimeout(gonderCiz, 400); });
        nodes.push(mk("div", M[0], "hpmpv"), a, mk("p", "Mesaj herkes için aynı; telefon bunu grup mesajı olarak açabilir. İsterseniz aşağıdan tek tek gönderin.", "hpmnote"));
      }
    }
    if (!wa) {
      var BK = bekler(T.ad), kalan = withTel.filter(function (n) { return !sent[n] && !BK[n]; }), sg = sgAyar();
      if (sg && kalan.length) {
        var oto = bt("⚡ " + kalan.length + " kişiye otomatik SMS", function () { sgGonder(kalan.map(function (n) { return { n: n, tel: waNum(K[n].tel), t: kisiMetni(n) }; }), isaret); }, "hpmb hpmsms hpmbig");
        nodes.push(oto);
      }
      var sgListe = function () { return withTel.map(function (n) { return { n: n, tel: waNum(K[n].tel) }; }); };
      if (sg) {
        var ip = bt("⛔ Sıradaki SMS'leri iptal et", function () {
          if (!confirm("Telefona henüz geçmemiş SMS'ler iptal edilsin mi?")) return;
          sgDurum = "İptal ediliyor…"; gonderCiz();
          sgIstek(sg, { op: "iptal" }).then(function (j) {
            if (!j || !j.ok) { sgDurum = "⚠ " + ((j && j.hata) || "İptal edilemedi."); gonderCiz(); return; }
            sgDurum = "⛔ " + (j.iptal || 0) + " SMS iptal edildi" + (j.olmadi ? " · " + j.olmadi + " iptal edilemedi" : "") + ". Telefonun kendi sırasına geçmiş olanlar için SMSGate'i durdurun.";
            sgKontrol(sgListe(), true);
          }, function () { sgDurum = "⚠ Sunucuya ulaşılamadı. İnternetinizi kontrol edin."; gonderCiz(); });
        }, "hpmb");
        ip.setAttribute("aria-label", "Telefonda sırada bekleyen otomatik SMS'leri iptal et"); nodes.push(ip);
      }
      if (sg && withTel.length) nodes.push(bt("🔍 Gitmeyenleri bul", function () { sgKontrol(sgListe()); }, "hpmb"));
      clearTimeout(sgZam);
      if (sg && withTel.some(function (n) { return BK[n]; })) sgZam = setTimeout(function () { if (document.getElementById("hpmGonder") && !document.hidden) sgKontrol(sgListe(), true); }, 120000);
      if (sgDurum) nodes.push(mk("p", sgDurum, /⚠/.test(sgDurum) ? "hpmwarn" : "hpmnote"));
      if (sgAcik) nodes.push(sgAyarKutu());
      else nodes.push(bt(sg ? "⚙" : "⚡ Otomatik SMS'i kur", function () { sgAcik = true; gonderCiz(); }, "hpmb"));
    }
    var BK2 = bekler(T.ad), sirada = wa ? 0 : withTel.filter(function (n) { return !sent[n] && BK2[n]; }).length;
    var lb = bt((withTel.length ? "Gönderilen: " + done + " / " + withTel.length + (sirada ? " · ⏳ " + sirada + " sırada" : "") : "Seçilenlerin hiçbirinin telefonu yok.") + (T.listeAc ? " ▴" : " ▾"), function () { T.listeAc = !T.listeAc; gonderCiz(); }, "hpmsecb");
    lb.setAttribute("aria-expanded", !!T.listeAc); nodes.push(lb);
    var bos = function (n) { return !sent[n] && !(sirada && BK2[n]); };
    var nx = withTel.find(function (n) { return bos(n) && !T.atla[n]; }) || withTel.find(bos);
    if (nx) {
      var nb = mk("div", null, "hpmnext");
      nb.append(mk("b", "Sıradaki (" + (done + 1) + "/" + withTel.length + "): " + nx));
      var kk = kimlerKutu(nx, tKimler(nx), function (S) { T.kimler[nx] = S; gonderCiz(); }); if (kk) nb.append(kk);
      var txt = kisiMetni(nx); nb.append(mk("div", txt, "hpmpv"));
      var rr = mk("div", null, "hpmr");
      var git = mk("a", wa ? "WhatsApp'ta aç ›" : "✉️ SMS'te aç ›", "hpmb hpmbig " + (wa ? "hpmwa" : "hpmsms"));
      git.href = wa ? waUrl(K[nx].tel, txt) : smsUrl([K[nx].tel], txt); if (wa) { git.target = "_blank"; git.rel = "noopener"; }
      git.addEventListener("click", function () { isaret(nx); setTimeout(function () { gonderCiz(); if (!document.hidden) siradakineGit(); }, 500); });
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
    } else if (withTel.length) { if (sirada) nodes.push(mk("b", "Kalanlar telefonda sırada ⏳")); else { nodes.push(mk("b", "Hepsine gönderildi ✓")); durumBitir(); } }
    // Liste
    var list = mk("div", null, "hpmlist");
    L.forEach(function (n) {
      var p = K[n], ok = !!sent[n], bk = !ok && !wa && !!BK2[n], row = mk("div", null, "hpmrow" + (ok ? " ok" : ""));
      var w = bt(null, function () { T.acik[n] = !T.acik[n]; gonderCiz(); }, "who"); w.style.cssText = "border:0;background:transparent;justify-content:flex-start;text-align:left;flex-direction:column;align-items:flex-start";
      w.append(mk("b", n), mk("small", (ok ? "✓ " + tarihYaz(sent[n]) + " · " : bk ? "⏳ telefonda sırada · " : "") + (telOk(p.tel) ? p.tel : "📵 telefon yok") + (p.yer ? " · " + p.yer : "") + (hesapListe(n).length > 1 ? " · 👥 hesap" : "")));
      row.append(w);
      if (!telOk(p.tel)) { if (O.telEkle) row.append(bt("＋ Telefon", function () { call(O.telEkle, n); })); }
      else {
        var t = kisiMetni(n), g = mk("a", ok ? "Tekrar" : "Gönder", "hpmb " + (wa ? "hpmwa" : "hpmsms"));
        g.href = wa ? waUrl(p.tel, t) : smsUrl([p.tel], t); if (wa) { g.target = "_blank"; g.rel = "noopener"; }
        g.addEventListener("click", function () { isaret(n); setTimeout(gonderCiz, 500); });
        row.append(g);
        if (ok) row.append(bt("✕ İşaret", function () { gonderildi(T.ad, n, true); gonderCiz(); }));
      }
      if (T.acik[n]) {
        var kk2 = kimlerKutu(n, tKimler(n), function (S) { T.kimler[n] = S; gonderCiz(); }); if (kk2) { kk2.style.flex = "1 1 100%"; row.append(kk2); }
        var d = mk("div", kisiMetni(n), "hpmpv"); d.style.flex = "1 1 100%"; row.append(d);
      }
      list.append(row);
    });
    if (T.listeAc) nodes.push(list);
    nodes.push(mk("p", "Kişiler sırayla açılır: gönderip buraya dönün, sıradaki gelir.", "hpmnote"));
    box.replaceChildren.apply(box, nodes);
    if (kaydir) setTimeout(function () { try { box.scrollIntoView({ behavior: "smooth", block: "start" }); } catch (e) {} }, 60);
  }
  /* Kayıt başka cihazdan değişince açık sayfa tazelenir (yazı yazılırken dokunulmaz) */
  function acikTazele() {
    var a = document.activeElement, yaz = function (el) { return a && (a.tagName === "TEXTAREA" || a.tagName === "INPUT") && el.contains(a); };
    try { if (page.kayit && !page.kayit.hidden && !yaz(page.kayit)) kayitCiz(); } catch (e) {}
    try { if (page.toplu && !page.toplu.hidden && !yaz(page.toplu)) gonderCiz(); } catch (e) {}
  }

  /* ---------- Kurulum ---------- */
  function kur(o) {
    O = o; css(); kyKur();
    page.ana = pencere("hpmAna", "Tek kişiye mesaj", function () { kartCiz(); });
    page.tek = pencere("hpmTek", "Mesaj", function () { if (tek.n) tekCiz(true); });
    page.toplu = pencere("hpmToplu", "Mesajlar", function () { var a = page.toplu.querySelector("textarea"); if (a) T.metin = a.value; topluCiz(); });
    page.hazir = pencere("hpmHazir", "Hazır mesajlar", function () { hazirCiz(); });
    page.kayit = pencere("hpmKayit", "Gönderilen mesajlar", function () { kayitCiz(); });
    kartCiz();
    // Panodaki veriler değişince açık sayfa tazelenir (yazı yazılırken dokunulmaz)
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) return;
      acikTazele();
      if (donus && page.toplu && !page.toplu.hidden && T.gonder) { donus = false; siradakineGit(); }
    });
    /* Mesajlar kapatılınca (geri / ✕) yarım gönderim unutulur; SMS'e geçerken sayfa açık kaldığı için etkilenmez */
    try { new MutationObserver(function () { if (page.toplu.hidden && !document.hidden) durumBitir(); }).observe(page.toplu, { attributes: true, attributeFilter: ["hidden"] }); } catch (e) {}
    durumAc();
    /* Panoda (ortak sayfa dışında) Mesajlar açıkken sayfa yenilenirse yeniden açılır */
    if (!/\/ortak\//.test(location.pathname)) {
      var YK = "hpm_yenile";
      window.addEventListener("pagehide", function () { try { if (acikMi()) sessionStorage.setItem(YK, JSON.stringify({ p: location.pathname, z: Date.now() })); else sessionStorage.removeItem(YK); } catch (e) {} });
      try { var y = JSON.parse(sessionStorage.getItem(YK) || "null"); sessionStorage.removeItem(YK);
        if (y && y.p === location.pathname && Date.now() - y.z < 30000) { var k = 0; (function bekle() { if (!kisiler().length && ++k < 40) return setTimeout(bekle, 500); if (page.toplu.hidden) ac(); })(); } } catch (e) {}
    }
    return { ac: ac, tek: tekAc, toplu: topluAc, kayit: kayitAc, el: page.toplu };
  }
  /* Mesajlar bölümü doğrudan Toplu mesaj sayfasıyla açılır */
  function ac() { T.q = ""; topluAc(); }
  function acikMi() { return !!(page.toplu && !page.toplu.hidden && page.toplu.isConnected && getComputedStyle(page.toplu).display !== "none"); }

  window.HPMesaj = { kur: kur, ac: function () { if (O) ac(); }, tek: function (n) { if (O) tekAc(n); }, toplu: function (g, t) { if (O) topluAc(g, t); }, kayit: function (ad) { if (O) kayitAc(ad); }, tazele: function () { if (O) acikTazele(); }, acikMi: function () { return !!O && acikMi(); }, o: function () { return O; } };
})();
