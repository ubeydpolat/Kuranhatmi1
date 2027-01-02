/* Hatim Panoları – uygulama olarak yüklenebilmek için servis çalışanı.
   Her istek önce ağdan gelir (veriler hep güncel kalır); ağ yoksa telefondaki son kopya kullanılır.
   Okuma için gereken dosyalar (okuma sayfası, yazı tipleri, cüz metinleri, Hizbü'l-Hakaik) okuma uygulaması
   tarafından önceden indirilir: internet yokken de okunur.
   Bildirimler: telefon izin verdikçe (arka plan eşitleme) okuma uygulamasının hazırladığı plana göre gösterilir. */
const KAP = "hp-v1";  /* sürüm: 2027-01-01b */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const SAKLA = /\.(json|woff2|ttf|png|jpg|webp|js|webmanifest)$/;
/* Okuma uygulaması bildirime dokununca beklemeden açılsın (yalnız oku/ ve kuran-oku/; panolar hep ağdan):
   - sürümlü programlar (oku/*.js?v=…) telefondaki kopyadan hemen verilir, arkadan sunucudaki hâliyle tazelenir
   - kitap kapakları ve açılış efektinin yaprakları (ikon/yaprak) da telefondaki kopyadan hemen verilir (ağ beklenmez), arkadan tazelenir
   - sayfa ağdan gelmezse (bkz. SAYFA_BEKLE) telefondaki son kopya açılır; ağdan gelen sonraki açılış için saklanır
   (2026-12-22) SAYFA_BEKLE 1,2 saniyeden 3,5 saniyeye çıkarıldı: zayıf bağlantıda sayfa süre dolmadan ağdan gelemeyip
   eski sürüm açılıyor, bu da yayınlanan düzeltmelerin telefona geç yansıması gibi görünüyordu */
/* Vakit sayfası (ana ekrandaki widget'ten açılır) hiç beklemeden telefondaki kopyadan açılır, arkadan tazelenir:
   vakitler zaten telefonda kayıtlı, ağ beklenince her açılışta boş ekran kalıyordu (2026-12-26) */
/* Risale kitapları beklemeden açılsın (2026-12-26):
   - kitabın metni (risale-oku/veri/<kod>.json?v=<yer.js sürümü>) telefonda varsa hemen oradan verilir, arkadan tazelenir; küçük düzeltme
     sonraki açılışta görünür. İşaret yerlerini değiştiren düzeltmede v artar, o zaman ağdan beklenir. v'siz istek hep ağdandır (oku/guncel.js)
   - risale-oku sayfası son 5 dakikada ağdan alınmışsa (kitaptan kitaba, Latinceden Osmanlıcaya geçiş) telefondaki kopya hemen açılır */
const METIN = /^risale-oku\/veri\/[a-z]+\.json$/, TAZE = 300000;
const metinMi = u => { const y = new URL(u); return METIN.test(y.pathname.slice(new URL(self.registration.scope).pathname.length)) && /[?&]v=/.test(y.search); };
/* kitabın metni değişmediyse yeniden yazılmaz; değiştiyse eski sürümün kopyaları silinir */
async function metinSakla(r, y) {
  const c = await caches.open(KAP), k = await c.match(r), iz = x => x.headers.get("last-modified") || x.headers.get("etag");
  if (k && iz(k) && iz(k) === iz(y)) return;
  await c.put(r, y);
  for (const q of await c.keys(r, { ignoreSearch: true })) if (q.url !== r.url) await c.delete(q);
}
/* Kur'an, Hizbü'l-Hakaik ve tesbihat metinleri telefonda varsa hemen oradan verilir, arkadan tazelenir (2026-12-28): bağlantı var görünüp cevap
   gelmeyince istek hata da vermiyor, kopya telefonda olduğu hâlde ekran "Yerleriniz yükleniyor…"da kalıyordu. Düzeltilen metin sonraki açılışta görünür */
const AYET = /^(kuran-oku\/veri|evrad\/(hizb|tesbihat))\/[^/]+\.json$/;
/* Yazı tipleri de telefondaki kopyadan hemen verilir (2026-12-29): her açılışta ağdan beklenince kitap önce yedek yazıyla açılıp sonra değişiyordu */
const YAZI = /^(kuran-oku|risale-oku)\/([^/]+\/)?[^/]+\.(ttf|woff2)$/;
const SAYFA_BEKLE = 3500, HEMEN = /^vakit\/(index\.html)?$/;
function hizli(e, r, ag, nav) {
  const yol = new URL(r.url), alt = yol.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (nav ? !HEMEN.test(alt) && !/^(oku|kuran-oku|risale-oku)\/(index\.html)?$/.test(alt) : !metinMi(r.url) && !AYET.test(alt) && !YAZI.test(alt) && !(/^(oku|risale-oku)\/[^/]+\.js$/.test(alt) && /[?&]v=/.test(yol.search)) && !/^(ikon\/(?:kitap|kagit)-|ikon\/yaprak\/|risale-oku\/kapak\/)[^/]+$/.test(alt)) return ag;
  const zaman = y => Date.parse(y.headers.get("date")) || 0;   /* aynı sayfanın farklı linklerle saklanmış kopyalarından en yenisi */
  const kopya = () => caches.open(KAP).then(c => nav ? c.matchAll(r, { ignoreSearch: true }).then(L => L.sort((a, b) => zaman(b) - zaman(a))[0]) : c.match(r)).catch(() => undefined);
  e.waitUntil(ag.then(() => {}, () => {}));
  if (!nav || HEMEN.test(alt)) return kopya().then(k => k || ag);
  if (/^risale-oku\//.test(alt)) return kopya().then(k => k && Math.abs(Date.now() - zaman(k)) < TAZE ? k : Promise.race([ag, new Promise(t => setTimeout(t, SAYFA_BEKLE)).then(() => k || ag)]));
  return Promise.race([ag, new Promise(t => setTimeout(t, SAYFA_BEKLE)).then(kopya).then(k => k || ag)]);
}
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  /* Programlar (.js) her açılışta sunucuya sorulur (telefonun tarayıcı önbelleğindeki eski kopya kullanılmaz) */
  /* Sayfalar da her açılışta sunucuya sorulur: GitHub Pages telefona "10 dakika eski kopyayı kullan" dediği için
     yapılan düzeltmeler geç görünüyordu. Değişmemişse sunucu kısa "aynı" cevabı verir, yine hızlı açılır.
     (2026-12-23) .json da aynı kurala eklendi: degisiklik.json, cozum.json gibi dosyalar bu kurala girmediği için
     güncellemeler (ör. 🔔 üzerindeki değişiklik noktası) GitHub Pages'in eski kopyasıyla geç görünüyordu. */
  const nav = r.mode === "navigate", tazele = nav || /\.(js|webmanifest|html|json)$/.test(new URL(r.url).pathname);
  const istek = nav ? fetch(r.url, { cache: "no-cache", credentials: "same-origin" }).then(y => y.redirected ? Response.redirect(y.url, 302) : y) : fetch(r, tazele ? { cache: "no-cache" } : undefined);
  const ag = istek.then(y => {
    if (y.ok && (r.mode === "navigate" || SAKLA.test(new URL(r.url).pathname))) { const k = y.clone(); e.waitUntil((metinMi(r.url) ? metinSakla(r, k) : caches.open(KAP).then(c => c.put(r, k))).catch(() => {})); }
    return y;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(y => y || caches.match(r, { ignoreSearch: true })).then(y => y || Response.error()));
  e.respondWith(hizli(e, r, ag, nav));
});

/* ---- Bildirimler ----
   Okuma uygulaması 30 günlük bildirim planını (okuma hatırlatmaları, Cuma yeni cüz, cüz okunmayacak Cumalar,
   Ramazan 29 gün uyarısı, kandil, bayram tebriği) "hp-durum.json" olarak bırakır. Uygulama kapalıyken telefon izin
   verdikçe (arka plan eşitleme) zamanı gelmiş bugünkü bildirimler gösterilir; sayfayla aynı kural, aynı kayıt. */
const TABAN = new URL("./", self.registration.scope).href;
/* Haftalık/aylık okunan yer (Y.U: { s, b: son okuma günü, e, ad }) son gününe kadar "okunmadı" sayılmaz; kalan gün ve sayfa bildirilir.
   → { okunmadi: uyarılacak yer sayısı, bilgi: ["11. cüz · 4 gün, 12 sayfa kaldı"], son: ["11. cüz"] (bugün son günü olanlar) } — oku/bildirim.js'tekiyle aynı */
function ayir(Y, g) {
  var R = { okunmadi: 0, bilgi: [], son: [] };
  Y.forEach(function (y) {
    if (y.ok && y.e >= g) return;
    var u = (y.U || []).filter(function (x) { return x.s <= g && g <= x.e; })[0];
    if (u && u.b > g) { R.bilgi.push(u.ad + " · " + (u.b - g + 1) + " gün" + (y.kl && y.ks === u.s ? ", " + y.kl + " sayfa" : "") + " kaldı"); return; }
    if (u && u.b < g) return;   /* bayram arası: okunacak cüz yok, "okunmadı" denmez */
    R.okunmadi++; if (u && u.b === g) R.son.push(u.ad);
  });
  return R;
}
function okumaMetni(x, n, m) {
  if (x.k && !n && m && m.bilgi.length) return { baslik: "📖 Okumanız devam ediyor", govde: m.bilgi.join("\n") };
  if (x.k && m && m.son.length && m.son.length === n) return { baslik: "⏳ Bugün son gün", govde: m.son.join(", ") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın." };
  if (x.k) return { baslik: new Date(x.t).getHours() >= 18 ? "🌙 Gün bitmeden okumanız bekliyor" : "📖 Bugünkü okumanız bekliyor",
    govde: (n > 1 ? n + " yeriniz" : "Yeriniz") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın." };
  return { baslik: "📖 Okuma vakti", govde: "Bugünkü okumanızı yapmayı unutmayın. Allah kabul etsin." };
}
/* Telefon uygulamayı geç uyandırabilir: vakti geçmiş namaz bildirimi gösterilmez (null); geciken, o anda kalan dakikayı
   ya da vaktin girdiği saati söyler. b yoksa (eski plan) süre yazıdan, "vakti girdi"de bir saat sayılır. sw.js ile bildirim.js'te aynısı */
function namazMetni(x, now) {
  var b = x.b || x.t + (x.on ? parseInt((/(\d+) dakika/.exec(x.baslik) || [0, 0])[1], 10) : 60) * 60000;
  if (now >= b) return null;
  if (x.on) { var kal = Math.ceil((b - now) / 60000) + " dakika"; return { baslik: x.baslik.replace(/\d+ dakika/, kal), govde: x.govde.replace(/\d+ dakika/, kal) }; }
  var d = new Date(x.t), iki = function (n) { return (n < 10 ? "0" : "") + n; };
  return { baslik: x.baslik, govde: now - x.t > 300000 ? "Giriş saati " + iki(d.getHours()) + ":" + iki(d.getMinutes()) + " (Diyanet)." : x.govde };
}
async function hatirlat() {
  const c = await caches.open("hp-durum");
  const y = await c.match(TABAN + "hp-durum.json"); if (!y) return;
  const d = await y.json(); if (!Array.isArray(d.plan)) return;
  const n = new Date(), g = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5), now = n.getTime();
  const A = ayir(d.Y || [], g), okunmadi = A.okunmadi, toplam = (d.Y || []).length;
  const gk = await c.match(TABAN + "hp-bild-son.json"); const gitti = (gk ? await gk.json().catch(() => ({})) : {}) || {};
  for (const k of Object.keys(gitti)) if (!(gitti[k] >= g - 3)) delete gitti[k];
  const sec = []; let son = null, yeni = 0;
  for (const x of d.plan) {
    if (x.g !== g || x.t > now || gitti[x.id]) continue;
    gitti[x.id] = g; yeni++;
    if (x.tur === "o") { if (!toplam || (x.k && !okunmadi && !(A.bilgi.length && new Date(x.t).getHours() < 18))) continue; if (!son || x.t > son.t) son = x; continue; }
    if (x.tur === "nv") { const m = namazMetni(x, now); if (m) sec.push({ tur: "nv", g: x.g, baslik: m.baslik, govde: m.govde }); continue; }
    sec.push(x);
  }
  if (son) sec.push(son);
  if (!yeni) return;
  /* sayfa açıkken bildirimi sayfa gösteriyor; ikisi birden çıkmasın diye aynı kayıt ve etiket kullanılır */
  await c.put(TABAN + "hp-bild-son.json", new Response(JSON.stringify(gitti), { headers: { "Content-Type": "application/json" } }));
  for (const x of sec) {
    const m = x.tur === "o" ? okumaMetni(x, okunmadi, A) : x;
    await self.registration.showNotification(m.baslik, {
      renotify: true, vibrate: [200, 100, 200], body: m.govde, icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png",
      tag: "hp-" + x.tur + (x.tur === "o" ? "" : ":" + x.g), data: { url: TABAN + "oku/" },
      actions: x.tur === "o" && okunmadi ? [{ action: "okudum", title: "✓ Okudum" }] : []
    });
  }
}
self.addEventListener("periodicsync", e => { if (e.tag === "hp-hatirlat") e.waitUntil(hatirlat().catch(() => {})); });
/* Okuyucunun telefonuna mesaj bildirimi (oku/mesaj.js kaydeder, Hatimyeral: duyuruPush). Gösterilenlerin yazısı hp-okur-son.json'da durur: dokununca mesaj beklemeden, büyükçe açılır.
   Yöneticinin geri aldığı mesajın (sil) duran bildirimi sessizce "Bu mesaj silindi" olur; hiç gösterilmemişse gösterilmez.
   yalniz: bu telefon yönetici değil, bir bildirim mutlaka gösterilir. → yeni mesaj gösterildiyse true */
async function okurMesaj(yalniz) {
  const c = await caches.open("hp-durum"), oku = async ad => { try { const y = await c.match(TABAN + ad); return y ? await y.json() : null; } catch (x) { return null; } };
  const a = await oku("hp-okur.json"); if (!a) return false;
  let j = null; try { j = await (await fetch(a.api, { method: "POST", body: JSON.stringify({ op: "duyuruPush", tok: a.tok }) })).json(); } catch (x) {}
  const L = (j && Array.isArray(j.liste) && j.liste) || [], S = (await oku("hp-okur-son.json")) || {}, gor = Array.isArray(S.g) ? S.g : [], yeni = L.filter(m => gor.indexOf(m.id) < 0),
    silY = Array.isArray(S.s) ? S.s : [], sil = ((j && Array.isArray(j.sil) && j.sil) || []).filter(id => silY.indexOf(id) < 0);
  const yaz = () => c.put(TABAN + "hp-okur-son.json", new Response(JSON.stringify({ g: gor.concat(yeni.map(m => m.id)).slice(-40), L: L, s: silY.concat(sil).slice(-40) }), { headers: { "Content-Type": "application/json" } }));
  const goster = (m, ses) => self.registration.showNotification("✉️ Mesajınız var", { body: m ? m.m : "Okumak için dokunun.", tag: "hp-mesaj" + (m ? ":" + m.id : ""), renotify: ses, silent: !ses, vibrate: ses ? [200, 100, 200] : undefined,
    icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", data: { mesaj: m ? m.id : "son" } });
  for (const id of sil) if ((await self.registration.getNotifications({ tag: "hp-mesaj:" + id })).length)
    await self.registration.showNotification("Bu mesaj silindi", { tag: "hp-mesaj:" + id, renotify: false, silent: true, icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", data: { silindi: 1 } });
  if (sil.length && !yeni.length) { await yaz(); return true; }
  if (yeni.length) {
    await yaz();
    for (const m of yeni) await goster(m, true);
    /* uygulamanın ana ekranı o an açıksa mesaj dokunmadan ekranda açılır (mesaj.js); okuma sayfasında okuma bölünmez */
    (await clients.matchAll({ type: "window" })).filter(w => w.visibilityState === "visible").forEach(w => w.postMessage({ hpMesajGeldi: yeni[yeni.length - 1].id }));
    return true;
  }
  if (yalniz) await goster(L[L.length - 1], !j);
  return false;
}
/* Yöneticinin telefonuna anlık bildirim: sunucu yalnız haber verir, yazısı buradan sorulur (yonetici.js açar, Hatimyeral: talepPushSon) */
self.addEventListener("push", e => e.waitUntil((async () => {
  let j = null, a = null, okur = null;
  /* aynı telefon hem yönetici hem okuyucu olabilir: önce yeni okuyucu mesajı var mı bakılır */
  try { const c = await caches.open("hp-durum"), y = await c.match(TABAN + "hp-push.json"); a = y && await y.json(); okur = await c.match(TABAN + "hp-okur.json"); } catch (x) {}
  if (okur) { let g = false; try { g = await okurMesaj(!a); } catch (x) {} if (g || !a) return; }
  try {
    if (a) j = await (await fetch(a.api, { method: "POST", body: JSON.stringify({ op: "talepPushSon", tok: a.tok }) })).json();
  } catch (x) {}
  const n = (j && j.n) || 0;
  await self.registration.showNotification((n && j.tur === "mesaj" ? "💬 " : "🔔 ") + (n ? j.baslik : j && j.n === 0 ? "Sesli bildirim açık" : "Yeni bildirim var"), {
    body: n ? [j.govde, n > 1 ? "Toplam " + n + " yeni bildirim" : ""].filter(Boolean).join("\n") : "", tag: "hp-yonetici", renotify: true, silent: false, vibrate: [300, 120, 300],
    icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", data: { yon: 1, cevap: n && j.tur === "gorev" ? 1 : 0, kisi: n && j.tur === "mesaj" ? j.kisi || "" : undefined }
  });
  (await clients.matchAll({ type: "window" })).forEach(w => w.postMessage({ hpBildirim: "say" }));
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  if (e.notification.data && e.notification.data.yon) {   /* yönetici bildirimi: uygulamada Bildirimler sayfası, Claude'dan gelen cevapsa talimat penceresi açılır */
    const cv = e.notification.data.cevap, ks = e.notification.data.kisi;
    if (typeof ks === "string") {   /* okuyucunun mesajı: açık olan sayfada (kitap olabilir) o yazışma açılır, okunan yer değişmez */
      e.waitUntil(clients.matchAll({ type: "window" }).then(L => {
        L = L.filter(x => x.frameType !== "nested" && /^(oku|kuran-oku|risale-oku|evrad\/hizb)\//.test(x.url.slice(TABAN.length)) && x.url.indexOf(TABAN) === 0);
        const w = L.filter(x => x.visibilityState === "visible")[0] || L[0];
        if (w) { w.postMessage({ hpBildirim: "mesaj", kisi: ks }); return w.focus(); }
        return clients.openWindow(TABAN + "oku/#yazisma=" + encodeURIComponent(ks));
      }));
      return;
    }
    /* Kitap açıkken ikinci pencere açılmaz: Claude'un cevabı kitabın üstünde açılır; 🔔 ana ekrandadır, aynı pencere oraya geçer (geri tuşu kitaba döndürür) */
    e.waitUntil(clients.matchAll({ type: "window" }).then(async L => {
      L = L.filter(x => x.frameType !== "nested");
      const on = A => A.filter(x => x.visibilityState === "visible")[0] || A[0], ana = on(L.filter(x => x.url.split(/[?#]/)[0].replace(/index\.html$/, "") === TABAN + "oku/")),
        kitap = on(L.filter(x => x.url.indexOf(TABAN) === 0 && /^(kuran-oku|risale-oku|evrad\/hizb)\//.test(x.url.slice(TABAN.length)))), w = cv && kitap && (!ana || ana.visibilityState !== "visible") ? kitap : ana;
      if (!w && kitap) try { await kitap.focus(); return await kitap.navigate(TABAN + "oku/#bildirim"); } catch (x) {}
      if (w) { w.postMessage({ hpBildirim: cv ? "cevap" : "ac" }); return w.focus(); }
      return clients.openWindow(TABAN + (cv ? "oku/#cevap" : "oku/#bildirim"));
    }));
    return;
  }
  if (e.notification.data && e.notification.data.mesaj) {   /* okuyucuya gelen mesaj: uygulamada büyükçe açılır (oku/mesaj.js) */
    const id = e.notification.data.mesaj;
    e.waitUntil(clients.matchAll({ type: "window" }).then(L => {
      const w = L.filter(x => x.url.split(/[?#]/)[0].replace(/index\.html$/, "") === TABAN + "oku/")[0];
      if (w) { w.postMessage({ hpMesaj: id }); return w.focus(); }
      return clients.openWindow(TABAN + "oku/#mesaj=" + id);
    }));
    return;
  }
  if (e.action === "okudum") {   /* ana ekranda "okudunuz mu?" sorulur (oku/okudum.js); işaret burada konmaz, kayıt sayfadadır */
    e.waitUntil(clients.matchAll({ type: "window" }).then(async L => {
      L = L.filter(x => x.frameType !== "nested" && x.url.indexOf(TABAN) === 0);
      const w = L.filter(x => x.url.split(/[?#]/)[0].replace(/index\.html$/, "") === TABAN + "oku/")[0];
      if (w) { w.postMessage({ hpOkudum: 1 }); return w.focus(); }
      if (L[0]) try { await L[0].focus(); return await L[0].navigate(TABAN + "oku/#okudum"); } catch (x) {}
      return clients.openWindow(TABAN + "oku/#okudum");
    }));
    return;
  }
  const url = (e.notification.data && e.notification.data.url) || TABAN + "oku/";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    for (const w of L) if (w.url.indexOf(TABAN) === 0 && "focus" in w) return w.focus();
    return clients.openWindow(url);
  }));
});
