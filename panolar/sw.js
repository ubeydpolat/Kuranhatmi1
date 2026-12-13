/* Hatim Panoları – uygulama olarak yüklenebilmek için basit servis çalışanı.
   Her istek doğrudan ağdan gelir (veriler hep güncel kalır); yalnız ağ yoksa son kopya gösterilir. */
const KAP = "hp-v1";
self.addEventListener("install", e => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(y => {
    if (y.ok && r.mode === "navigate") { const k = y.clone(); caches.open(KAP).then(c => c.put(r, k)); }
    return y;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(y => y || Response.error())));
});
