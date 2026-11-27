// Service Worker que sempre busca a versão mais recente na rede
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin === self.location.origin && event.request.method === "GET") {
    event.respondWith(
      fetch(new Request(event.request, { cache: "no-store" }))
        .catch(() => fetch(event.request))
    );
    return;
  }
  event.respondWith(fetch(event.request));
});
