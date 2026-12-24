const cacheName = "pip-island-1.3.0-1";
const paths = [
  "./",
  "index.html",
  "maths.css",
  "maths.mjs",
  "art/maths.webp",
  "art/props.webp",
  "english.css",
  "english.mjs",
  "art/worlds.webp",
  "art/icons3.webp",
  "farm.css",
  "farm.mjs",
  "art/orchard.webp",
  "art/fruit.webp",
  "art/leaves.webp",
  "art/poses.webp",
  "voice/party.mp3",
  "voice/plop.mp3",
  "voice/spring.mp3",
  "app.mjs",
  "engine.mjs",
  "style.css",
  "app.webmanifest",
  "art/ui.woff2",
  "art/island.webp",
  "art/icons.webp",
  "art/icons2.webp",
  "art/pip.webp",
  "art/icon.png",
  "art/eng.webp",
  "art/cards.webp",
  ...Object.entries({
    tale: 12,
    line: 30,
    rail: 14,
    shop: 20,
    booty: 25,
    pick: 9,
    ten: 10,
    twenty: 18,
    w: 26,
    c: 24,
    s: 10,
  }).flatMap(([k, n]) =>
    Array.from({ length: n }, (_, i) => "voice/" + k + i + ".mp3"),
  ),
];
self.addEventListener("install", (e) =>
  e.waitUntil(caches.open(cacheName).then((c) => c.addAll(paths))),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("pip-island-") && k !== cacheName)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  if (
    e.request.method !== "GET" ||
    !e.request.url.startsWith(self.registration.scope)
  )
    return;
  e.respondWith(
    (async () => {
      const c = await caches.open(cacheName),
        r = await c.match(e.request, { ignoreSearch: true });
      if (!r) return fetch(e.request);
      const range = e.request.headers
        .get("range")
        ?.match(/^bytes=(\d+)-(\d*)$/);
      if (!range) return r;
      const b = await r.arrayBuffer(),
        a = Number(range[1]),
        z = range[2]
          ? Math.min(Number(range[2]), b.byteLength - 1)
          : b.byteLength - 1;
      if (a > z) return new Response(null, { status: 416 });
      return new Response(b.slice(a, z + 1), {
        status: 206,
        headers: {
          "Content-Type": "audio/mpeg",
          "Content-Range": "bytes " + a + "-" + z + "/" + b.byteLength,
          "Content-Length": z - a + 1,
          "Accept-Ranges": "bytes",
        },
      });
    })(),
  );
});
