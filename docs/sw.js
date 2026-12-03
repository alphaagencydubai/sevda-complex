const version = "sevda-complex-01";
const files = [
  "./",
  "index.html",
  "app.js",
  "style.css",
  "mark.svg",
  "word.svg",
  "hero.webp",
  "0.webp",
  "1.webp",
  "2.webp",
  "3.webp",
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
      ),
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
