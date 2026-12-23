// Keeps the lessons readable without a connection. Recordings stay online: they are large and need range requests.
// The voice page keeps its own model.
const CACHE = `sbe-${'__VERSION__'}`
const SHELL = ['__SHELL__']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('sbe-') && key !== CACHE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()))
})
self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin || request.headers.has('range') || /\.(mp3|wasm)$|\/api\/|\/voice\/model\//.test(url.pathname)) return
  event.respondWith(fetch(request).then((response) => {
    if (response.ok) { const copy = response.clone(); event.waitUntil(caches.open(CACHE).then((cache) => cache.put(request, copy))) }
    return response
  }).catch(async () => (await caches.match(request)) ?? Response.error()))
})
