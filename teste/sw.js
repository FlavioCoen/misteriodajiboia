// Service Worker mínimo para habilitar instalação como PWA sem cachear dados dinâmicos da planilha
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", (event) => {
  // Sempre busca na rede para garantir dados atualizados da planilha
  event.respondWith(fetch(event.request));
});
