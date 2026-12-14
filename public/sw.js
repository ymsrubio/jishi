// Network first, so a new deploy reaches installed phones; the cache is only for offline.
const cacheName = 'jishi'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(precache())
})

// The first visit loads before this worker controls the page, so cache what the page links to.
async function precache() {
  const cache = await caches.open(cacheName)
  const page = await fetch('./', { cache: 'no-cache' })
  const html = await page.clone().text()
  const linked = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1])
  await cache.put('./', page)
  await cache.addAll(linked)
}

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(networkFirst(request))
})

async function networkFirst(request) {
  const cache = await caches.open(cacheName)
  try {
    // GitHub Pages lets browsers reuse a file for 10 minutes; no-cache asks it again.
    const response = await fetch(request.url, { cache: 'no-cache', signal: AbortSignal.timeout(4000) })
    if (response.ok) await cache.put(request, response.clone())
    return response
  } catch (error) {
    const cached = await cache.match(request, { ignoreVary: true })
    if (cached) return cached
    throw error
  }
}
