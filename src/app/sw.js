// Gabarit : le build (plugin `serviceWorker` de vite.config.ts) remplace VERSION et
// PRECACHE_FILES, puis écrit dist/sw.js. Chaque version a son propre cache.
const VERSION = 'dev';
const PRECACHE_FILES = [];

const CACHE_NAME = `cintre-${VERSION}`;
const scopeUrl = (path) => new URL(path, self.registration.scope).href;
const APP_SHELL_URL = scopeUrl('./');
const ASSETS_URL = scopeUrl('assets/');

// Reprend les fichiers déjà en cache dans une version précédente : seuls les nouveaux sont téléchargés.
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await cache.add(APP_SHELL_URL);
  await Promise.all(
    PRECACHE_FILES.map(async (file) => {
      const url = scopeUrl(file);
      const previous = await caches.match(url);
      await (previous ? cache.put(url, previous) : cache.add(url));
    }),
  );
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

async function openAppShell(request) {
  try {
    const response = await fetch(request);
    const cache = await caches.open(CACHE_NAME);
    await cache.put(APP_SHELL_URL, response.clone());
    return response;
  } catch {
    return caches.match(APP_SHELL_URL);
  }
}

// Un fichier de assets/ a un nom unique par contenu : le cache suffit. Un fichier absent
// du serveur revient en page HTML (réécriture Vercel) : on ne le garde pas.
async function serveHashedAsset(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  const isHtml = response.headers.get('content-type')?.includes('text/html');
  if (response.ok && !isHtml) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

// Icônes et manifeste gardent le même nom : on sert le cache et on le met à jour.
async function servePublicFile(request) {
  const cached = await caches.match(request);
  const network = fetch(request).then(async (response) => {
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME);
      await cache.put(request, response.clone());
    }
    return response;
  });
  return cached ?? network;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const isSameOrigin = new URL(request.url).origin === self.location.origin;
  if (request.method !== 'GET' || !isSameOrigin) return;
  if (request.mode === 'navigate') event.respondWith(openAppShell(request));
  else if (request.url.startsWith(ASSETS_URL)) event.respondWith(serveHashedAsset(request));
  else event.respondWith(servePublicFile(request));
});
