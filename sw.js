/* Nǐ hǎo la famille : le jeu reste disponible sans connexion.
   Réseau d'abord (pour recevoir les mises à jour), copie gardée en secours. */
const CACHE = "nihao-v11b";
const FICHIERS = ["./", "index.html", "manifest.webmanifest", "icone-192.png", "icone-512.png", "icone-180.png", "musique/guzheng-city.mp3", "musique/shenyang.mp3"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FICHIERS)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return; // le classement partagé passe toujours par le réseau
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const frais = await Promise.race([fetch(r), new Promise((_, non) => setTimeout(() => non(new Error("lent")), 6000))]);
      if (frais && frais.ok) cache.put(r, frais.clone());
      return frais;
    } catch (err) {
      return (await cache.match(r, { ignoreSearch: true })) || (await cache.match("./")) || (await cache.match("index.html")) || Response.error();
    }
  })());
});
