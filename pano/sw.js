self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
/* sayfa her açılışta sunucuya sorulur (GitHub Pages'in 10 dakikalık eski kopyası kullanılmaz) */
self.addEventListener("fetch", function (e) {
  var r = e.request, nav = r.mode === "navigate";
  var f = nav ? fetch(r.url, { cache: "no-cache", credentials: "same-origin" }).then(function (y) { return y.redirected ? Response.redirect(y.url, 302) : y; }) : fetch(r, /\.(js|html|webmanifest|json)$/.test(new URL(r.url).pathname) ? { cache: "no-cache" } : undefined);
  e.respondWith(f.catch(function () { return caches.match(r); }));
});
