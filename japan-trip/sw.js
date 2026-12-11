/* Static-shell cache only. Private trip data and Supabase requests are NEVER cached. */
const CACHE = "trip-planner-shell-v38";
const SHELL = ["./","./index.html","./styles.css?v=20261207-1","./app.js?v=20261211-3","./packing.js?v=9","./packing.css?v=8","./navigation.js?v=1","./ux.css?v=3","./pokemon-saved.js?v=2","./costs.js?v=5","./itinerary-export.js?v=2","./privacy-ui.js?v=1","./trip-view.js?v=5","./notes.js?v=1","./plan.css?v=1","./manifest.webmanifest","./icon.svg","./icon-192.png"];
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin || !url.pathname.startsWith(new URL(self.registration.scope).pathname)) return;
  // Never cache the public runtime configuration. An old blank config must not
  // silently put the installed PWA into demo mode after the backend is connected.
  if (url.pathname === new URL("./config.js", self.registration.scope).pathname) {
    event.respondWith(fetch(req, { cache: "no-store" }));
    return;
  }
  // Request fresh public assets online; cache only static files for offline fallback.
  event.respondWith(fetch(req, { cache: "no-store" }).then(response => {
    if (response.ok && response.type === "basic") {
      const clone = response.clone();
      caches.open(CACHE).then(cache => cache.put(req, clone));
    }
    return response;
  }).catch(async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    if (req.mode === "navigate") return caches.match("./index.html");
    return Response.error();
  }));
});
