// Devocional VP: service worker simples. Sempre busca na rede (conteúdo novo);
// se estiver sem internet, mostra a última cópia guardada da página e das imagens.
const CACHE = 'dv-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(resp => {
    if (resp.ok) { const c = resp.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
    return resp;
  }).catch(() => caches.match(r).then(m => m || caches.match('/'))));
});
