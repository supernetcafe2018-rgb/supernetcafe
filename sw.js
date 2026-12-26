/* Super Net Cafe service worker: makes the site installable.
   Network-first for the site's own files (always fresh), cache only as an offline fallback.
   Database / API calls (other domains) are never cached. */
const CACHE = "snc-v111";
const CORE = ["./", "index.html", "manage.html", "track.html", "style.css", "app.js", "logout.css", "logout.js", "upload.css", "upload.js", "square.css", "config.js", "admin.css", "admin.js", "glossy.css", "cust.css", "cust.js", "neworder.css", "hero.webp", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(x => new Request(x, { cache: "no-cache" }))).catch(() => {})).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(r, { cache: "no-cache" }).then(res => { if (res && res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(r, cp)); } return res; })
    .catch(() => caches.match(r).then(m => m || (r.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
