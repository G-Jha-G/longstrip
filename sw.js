/* Offline copy of the app, and the door for photos shared from the gallery. dc8b058480 changes with every build. */
const APP = 'longstrip-app-dc8b058480', TOOL = 'longstrip-tool-1', IN = 'longstrip-in', CORE = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(APP).then(c => c.addAll(CORE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('longstrip-app-') && n !== APP).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (u.origin !== location.origin) return;
  if (e.request.method === 'POST' && u.pathname.endsWith('/share')) return e.respondWith((async () => { const f = (await e.request.formData()).getAll('media').filter(x => x.size), c = await caches.open(IN); for (const k of await c.keys()) await c.delete(k); let i = 0; for (const x of f) await c.put(`in-${i++}`, new Response(x, { headers: { 'x-name': encodeURIComponent(x.name || 'photo'), 'x-time': String(x.lastModified || 0), 'content-type': x.type } })); return Response.redirect('./?shared=' + f.length, 303) })());
  if (e.request.method !== 'GET') return; if (/\/(ort\.js|ort\.wasm|cutout-\d\.bin)$/.test(u.pathname)) return e.respondWith(caches.open(TOOL).then(async c => await c.match(e.request) || fetch(e.request).then(r => { if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r })));
  if (e.request.mode === 'navigate') return e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(APP).then(c => c.put('./', k)) } return r }).catch(() => caches.match('./', { ignoreSearch: true })));
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
