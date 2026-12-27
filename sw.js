// Network first, so updates show up; the cache is the offline fallback
const CACHE = "tictactoe-v1";
const FILES = ["./", "index.html", "manifest.webmanifest", "src/css/styles.css", "src/js/main.js",
  "src/js/core/game.js", "src/js/core/ai.js", "src/js/core/storage.js", "src/js/ui/board.js",
  "src/js/ui/sound.js", "assets/fonts/BBHSansHegarty-Regular.ttf", "assets/icons/icon-192.png"];

self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES))));

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy));
    }
    return response;
  }).catch(() => caches.match(e.request)));
});
