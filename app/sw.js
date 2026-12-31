// Keeps a copy of the app on the phone, so it opens with no internet. Your data is not kept here.
// The next two lines are written by tools/stamp.mjs. Do not edit them by hand.
const VERSION = 'f9961d184c9f';
const FILES = ["./","./css/app.css","./fonts/OFL.txt","./fonts/barlow-condensed-700.woff2","./icons/icon-180.png","./icons/icon-192.png","./icons/icon-512.png","./index.html","./js/content.js","./js/core.js","./js/main.js","./js/store.js","./js/sync.js","./manifest.webmanifest"];

const CACHE = 'workbench-' + VERSION;
self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('workbench-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});
// A new version waits until you tap "Update", so the app never changes under your hands.
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url), root = new URL(self.registration.scope).pathname;
  if (event.request.method !== 'GET' || url.origin !== location.origin || !url.pathname.startsWith(root)) return; // GitHub goes straight out
  event.respondWith((async () => {
    const hit = await (await caches.open(CACHE)).match(event.request.mode === 'navigate' ? './index.html' : event.request, { ignoreSearch: true });
    return hit || fetch(event.request);
  })());
});
