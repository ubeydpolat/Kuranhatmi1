/* Hatim Panoları – uygulama olarak yüklenebilmek için servis çalışanı.
   Her istek önce ağdan gelir (veriler hep güncel kalır); ağ yoksa telefondaki son kopya kullanılır.
   Okuma için gereken dosyalar (okuma sayfası, yazı tipleri, cüz metinleri, Hizbü'l-Hakaik) okuma uygulaması
   tarafından önceden indirilir: internet yokken de okunur.
   Bildirimler: telefon izin verdikçe (arka plan eşitleme) okuma uygulamasının hazırladığı plana göre gösterilir. */
const KAP = "hp-v1";  /* sürüm: 2026-12-20b */
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const SAKLA = /\.(json|woff2|ttf|png|js|webmanifest)$/;
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  /* Programlar (.js) her açılışta sunucuya sorulur (telefonun tarayıcı önbelleğindeki eski kopya kullanılmaz) */
  /* Sayfalar da her açılışta sunucuya sorulur: GitHub Pages telefona "10 dakika eski kopyayı kullan" dediği için
     yapılan düzeltmeler geç görünüyordu. Değişmemişse sunucu kısa "aynı" cevabı verir, yine hızlı açılır. */
  const nav = r.mode === "navigate", tazele = nav || /\.(js|webmanifest|html)$/.test(new URL(r.url).pathname);
  const istek = nav ? fetch(r.url, { cache: "no-cache", credentials: "same-origin" }).then(y => y.redirected ? Response.redirect(y.url, 302) : y) : fetch(r, tazele ? { cache: "no-cache" } : undefined);
  e.respondWith(istek.then(y => {
    if (y.ok && (r.mode === "navigate" || SAKLA.test(new URL(r.url).pathname))) { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); }
    return y;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(y => y || caches.match(r, { ignoreSearch: true })).then(y => y || Response.error())));
});

/* ---- Bildirimler ----
   Okuma uygulaması 30 günlük bildirim planını (okuma hatırlatmaları, Cuma yeni cüz, cüz okunmayacak Cumalar,
   Ramazan 29 gün uyarısı, kandil, bayram tebriği) "hp-durum.json" olarak bırakır. Uygulama kapalıyken telefon izin
   verdikçe (arka plan eşitleme) zamanı gelmiş bugünkü bildirimler gösterilir; sayfayla aynı kural, aynı kayıt. */
const TABAN = new URL("./", self.registration.scope).href;
function okumaMetni(x, n) {
  if (x.k) return { baslik: new Date(x.t).getHours() >= 18 ? "🌙 Gün bitmeden okumanız bekliyor" : "📖 Bugünkü okumanız bekliyor",
    govde: (n > 1 ? n + " yeriniz" : "Yeriniz") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın." };
  return { baslik: "📖 Okuma vakti", govde: "Bugünkü okumanızı yapmayı unutmayın. Allah kabul etsin." };
}
async function hatirlat() {
  const c = await caches.open("hp-durum");
  const y = await c.match(TABAN + "hp-durum.json"); if (!y) return;
  const d = await y.json(); if (!Array.isArray(d.plan)) return;
  const n = new Date(), g = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5), now = n.getTime();
  const okunmadi = (d.Y || []).filter(x => !(x.ok && x.e >= g) && !(x.sl && x.sl.indexOf(g) < 0 && g <= x.sl[x.sl.length - 1])).length, toplam = (d.Y || []).length;
  const gk = await c.match(TABAN + "hp-bild-son.json"); const gitti = (gk ? await gk.json().catch(() => ({})) : {}) || {};
  for (const k of Object.keys(gitti)) if (!(gitti[k] >= g - 3)) delete gitti[k];
  const sec = []; let son = null, yeni = 0;
  for (const x of d.plan) {
    if (x.g !== g || x.t > now || gitti[x.id]) continue;
    gitti[x.id] = g; yeni++;
    if (x.tur === "o") { if (!toplam || (x.k && !okunmadi)) continue; if (!son || x.t > son.t) son = x; continue; }
    sec.push(x);
  }
  if (son) sec.push(son);
  if (!yeni) return;
  /* sayfa açıkken bildirimi sayfa gösteriyor; ikisi birden çıkmasın diye aynı kayıt ve etiket kullanılır */
  await c.put(TABAN + "hp-bild-son.json", new Response(JSON.stringify(gitti), { headers: { "Content-Type": "application/json" } }));
  for (const x of sec) {
    const m = x.tur === "o" ? okumaMetni(x, okunmadi) : x;
    await self.registration.showNotification(m.baslik, {
      renotify: true, vibrate: [200, 100, 200], body: m.govde, icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png",
      tag: "hp-" + x.tur + (x.tur === "o" ? "" : ":" + x.g), data: { url: TABAN + "oku/" }
    });
  }
}
self.addEventListener("periodicsync", e => { if (e.tag === "hp-hatirlat") e.waitUntil(hatirlat().catch(() => {})); });
/* Yöneticinin telefonuna anlık bildirim: sunucu yalnız haber verir, yazısı buradan sorulur (yonetici.js açar, Hatimyeral: talepPushSon) */
self.addEventListener("push", e => e.waitUntil((async () => {
  let j = null;
  try {
    const y = await (await caches.open("hp-durum")).match(TABAN + "hp-push.json"), a = y && await y.json();
    if (a) j = await (await fetch(a.api, { method: "POST", body: JSON.stringify({ op: "talepPushSon", tok: a.tok }) })).json();
  } catch (x) {}
  const n = (j && j.n) || 0;
  await self.registration.showNotification("🔔 " + (n ? j.baslik : j && j.n === 0 ? "Sesli bildirim açık" : "Yeni bildirim var"), {
    body: n ? [j.govde, n > 1 ? "Toplam " + n + " yeni bildirim" : ""].filter(Boolean).join("\n") : "", tag: "hp-yonetici", renotify: true, silent: false, vibrate: [300, 120, 300],
    icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", data: { yon: 1 }
  });
  (await clients.matchAll({ type: "window" })).forEach(w => w.postMessage({ hpBildirim: "say" }));
})()));
self.addEventListener("notificationclick", e => {
  e.notification.close();
  if (e.notification.data && e.notification.data.yon) {   /* yönetici bildirimi: uygulamada Bildirimler sayfası açılır */
    e.waitUntil(clients.matchAll({ type: "window" }).then(L => {
      const w = L.filter(x => x.url.split(/[?#]/)[0].replace(/index\.html$/, "") === TABAN + "oku/")[0];
      if (w) { w.postMessage({ hpBildirim: "ac" }); return w.focus(); }
      return clients.openWindow(TABAN + "oku/#bildirim");
    }));
    return;
  }
  const url = (e.notification.data && e.notification.data.url) || TABAN + "oku/";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    for (const w of L) if (w.url.indexOf(TABAN) === 0 && "focus" in w) return w.focus();
    return clients.openWindow(url);
  }));
});
