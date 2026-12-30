// Devocional VP: service worker simples. Sempre busca na rede (conteúdo novo);
// se estiver sem internet, mostra a última cópia guardada da página e das imagens.
const CACHE = 'dv-v1';
self.addEventListener('install', e => { self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  // a música e os vídeos vão direto para a rede: o navegador pede o arquivo em pedaços e eles não podem ser guardados
  const caminho = new URL(r.url).pathname;
  if (caminho.startsWith('/audio/') || caminho.startsWith('/tutorial/')) return;
  e.respondWith(fetch(r).then(resp => {
    if (resp.ok) { const c = resp.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
    return resp;
  }).catch(() => caches.match(r).then(m => m || caches.match('/'))));
});
// Lembrete das 7h
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(d.title || 'Seu devocional de hoje está pronto', {
    body: d.body || '', icon: '/icone-192.png', lang: 'pt-BR', tag: 'lembrete', data: { url: d.url || '/?app=1' },
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(js =>
    js.length ? js[0].focus() : self.clients.openWindow(e.notification.data.url)));
});
