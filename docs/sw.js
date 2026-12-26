const version = "sevda-complex-03";
const files = [
  "./",
  "index.html",
  "alpha.webp",
  "app.js?v=3",
  "style.css?v=3",
  "mark.svg",
  "word.svg",
  "hero.webp?v=3",
  ...[0, 1, 2, 3, 4, 5, 6, "hair", "bridal"].map((name) => name + ".webp?v=3"),
  "Regular.woff2",
  "Bold.woff2",
  "manifest.json",
  "180.png",
  "192.png",
  "512.png",
];
self.oninstall = (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) =>
        c.addAll(files.map((f) => new Request(f, { cache: "reload" }))),
      )
      .then(() => self.skipWaiting()),
  );
self.onactivate = (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("sevda-complex-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
self.onfetch = (e) => {
  if (
    e.request.method === "GET" &&
    e.request.url.startsWith(self.registration.scope)
  )
    e.respondWith(
      caches
        .open(version)
        .then(
          async (c) =>
            (await c.match(e.request, { ignoreSearch: true })) ||
            fetch(e.request),
        ),
    );
};
