// Hält die App-Oberfläche offline verfügbar. Daten kommen immer frisch vom Server;
// den letzten Stand merkt sich die App selbst (siehe "Offline" in index.html).
const CACHE = "hg-app-v1";
const SHELL = ["./", "index.html", "icon.svg", "icon-192.png", "icon-512.png", "manifest.webmanifest"];

self.addEventListener("install", e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.hostname === "script.google.com" || url.hostname.endsWith("googleusercontent.com")) return;
  // Netz zuerst (damit Updates sofort ankommen), bei Funkloch aus dem Speicher
  e.respondWith(fetch(e.request).then(res => {
    if (res.ok && (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/.test(url.hostname))) {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy));
    }
    return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match("index.html"))));
});
