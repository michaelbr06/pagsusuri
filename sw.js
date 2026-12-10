const CACHE_NAME = "pagsusuri-cache";
const ASSETS = [
  "./",
  "./index.html",
  "./about.html",
  "./menu.js",
  "./script.js",
  "./translations.js",
  "./data/ten-commandments.js",
  "./data/seven-capital-sins.js",
  "./data/two-general-commandments.js",
  "./styles.css",
  "./manifest.json",
  "./pagsusuri-header-penitent-and-priest.png",
  "https://unpkg.com/@hotwired/stimulus@3.2.2/dist/stimulus.umd.js",
];

// Install: Pre-cache core app files and activate immediately
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(ASSETS))
      .then(() => self.skipWaiting()),
  );
});

// Activate: Remove any older versioned caches and take control of open pages
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) =>
        Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => caches.delete(name)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

// Fetch: Network-first when online (updating cache), fallback to cache when offline
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    fetch(event.request)
      .then((networkResponse) => {
        if (
          networkResponse &&
          (networkResponse.ok || networkResponse.type === "opaque")
        ) {
          const responseToCache = networkResponse.clone();
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, responseToCache));
        }
        return networkResponse;
      })
      .catch(() => caches.match(event.request)),
  );
});
