/* Hatim Panoları – uygulama olarak yüklenebilmek için servis çalışanı.
   Her istek önce ağdan gelir (veriler hep güncel kalır); ağ yoksa telefondaki son kopya kullanılır.
   Okuma için gereken dosyalar (okuma sayfası, yazı tipleri, cüz metinleri, Hizbü'l-Hakaik) okuma uygulaması
   tarafından önceden indirilir: internet yokken de okunur.
   Okuma hatırlatması: telefon izin verdikçe (arka plan eşitleme) gün başı / gün sonu saatinde, o günün okunmamış
   yeri varsa bildirim gösterilir. */
const KAP = "hp-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
const SAKLA = /\.(json|woff2|png|js|webmanifest)$/;
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(y => {
    if (y.ok && (r.mode === "navigate" || SAKLA.test(new URL(r.url).pathname))) { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); }
    return y;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(y => y || caches.match(r, { ignoreSearch: true })).then(y => y || Response.error())));
});

/* ---- Okuma hatırlatması ---- */
const TABAN = new URL("./", self.registration.scope).href;
function dk(s) { const m = String(s || "").match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : -1; }
async function hatirlat() {
  const c = await caches.open("hp-durum");
  const y = await c.match(TABAN + "hp-durum.json"); if (!y) return;
  const d = await y.json(); const a = d.ayar || {};
  const n = new Date(), g = Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5), su = n.getHours() * 60 + n.getMinutes();
  const okunmadi = (d.Y || []).filter(x => !(x.ok && x.e >= g)).length;
  if (!okunmadi) return;
  const gk = await c.match(TABAN + "hp-bild-son.json"); const gitti = gk ? await gk.json() : {};
  let tur = null;
  if (a.sonA && su >= dk(a.son) && gitti.son !== g) tur = "son";
  else if (a.basA && su >= dk(a.bas) && gitti.bas !== g && !(a.sonA && su >= dk(a.son))) tur = "bas";
  if (!tur) return;
  /* sayfa açıkken bildirimi sayfa gösteriyor; ikisi birden çıkmasın diye aynı etiket kullanılır */
  gitti[tur] = g; await c.put(TABAN + "hp-bild-son.json", new Response(JSON.stringify(gitti)));
  await self.registration.showNotification(tur === "bas" ? "📖 Bugünkü okumanız bekliyor" : "🌙 Gün bitmeden okumanız bekliyor", {
    body: (okunmadi > 1 ? okunmadi + " yeriniz" : "Yeriniz") + " henüz okundu olarak işaretlenmedi. Okuyunca “✓ Okudum” demeyi unutmayın.",
    icon: TABAN + "ikon/okuma-192.png", badge: TABAN + "ikon/okuma-192.png", tag: "hp-oku-" + tur, data: { url: TABAN + "oku/" }
  });
}
self.addEventListener("periodicsync", e => { if (e.tag === "hp-hatirlat") e.waitUntil(hatirlat().catch(() => {})); });
self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || TABAN + "oku/";
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(L => {
    for (const w of L) if (w.url.indexOf(TABAN) === 0 && "focus" in w) return w.focus();
    return clients.openWindow(url);
  }));
});
