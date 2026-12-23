// A new deploy reaches installed phones, but only once all its files are here. Until then, and
// offline, the cached version loads.
const cacheName = 'jishi'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  // The first visit loads before this worker controls the page, so cache it now.
  event.waitUntil(savePage('./'))
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  if (request.mode === 'navigate') event.respondWith(loadPage(event))
  else if (url.pathname.includes('/assets/')) event.respondWith(cacheFirst(request))
  else event.respondWith(networkFirst(request))
})

async function loadPage(event) {
  const saved = savePage(event.request.url)
  // A download too slow for this launch finishes in the background for the next one.
  event.waitUntil(saved.catch(() => {}))
  const timeout = new Promise((_, reject) => setTimeout(reject, 4000))
  try {
    return await Promise.race([saved, timeout])
  } catch {
    return (await cached(event.request)) ?? saved
  }
}

// Caches the page last, so a cached page always has the files it links to.
async function savePage(url) {
  const cache = await caches.open(cacheName)
  // GitHub Pages lets browsers reuse a file for 10 minutes; no-cache asks it again.
  const page = await fetch(url, { cache: 'no-cache' })
  if (!page.ok) return page
  const html = await page.clone().text()
  const linked = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1])
  await Promise.all(linked.map(async (link) => (await cached(link)) ?? cache.add(link)))
  await cache.put(url, page.clone())
  return page
}

// The build puts a hash of the content in these names, so a cached copy is never out of date.
async function cacheFirst(request) {
  return (await cached(request)) ?? networkFirst(request)
}

async function networkFirst(request) {
  try {
    const response = await fetch(request.url, { cache: 'no-cache', signal: AbortSignal.timeout(4000) })
    if (response.ok) await (await caches.open(cacheName)).put(request, response.clone())
    return response
  } catch (error) {
    const saved = await cached(request)
    if (saved) return saved
    throw error
  }
}

async function cached(request) {
  return (await caches.open(cacheName)).match(request, { ignoreVary: true })
}
