const CACHE = "skottklar-v6.4";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png", "./apple-touch-icon.png"];
// cache: "reload" = hämta förbi webbläsarens HTTP-cache, så nya versionen inte sparar gamla filer
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))); self.skipWaiting(); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))); self.clients.claim(); });
// Nätet först (så du får uppdateringar), cache om det inte finns täckning
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const same = new URL(e.request.url).origin === location.origin;
  // "no-cache" = fråga alltid servern om filen ändrats (billigt via ETag) – annars kan GitHubs 10-min cache ge gammal version
  const req = !same ? fetch(e.request) : e.request.mode === "navigate" ? fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : fetch(e.request, { cache: "no-cache" });
  e.respondWith(req.then((r) => { const cp = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || caches.match("./index.html"))));
});
