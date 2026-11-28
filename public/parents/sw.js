// Minimal worker so HSS Parents can be installed. Always uses the network
// (no caching), so parents never see old fees or diary posts.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
