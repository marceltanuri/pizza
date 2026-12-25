// Offline: página sempre tenta a rede primeiro; arquivos com ?v= vêm do cache. Ao mudar um arquivo, suba V aqui e no index.html.
const V = 9, NOME = 'pizza-' + V;
const ARQ = ['./', `vozes.js?v=${V}`, `musicas.js?v=${V}`, `arte.js?v=${V}`, `jogo.js?v=${V}`, `perfil.js?v=${V}`, `app.js?v=${V}`, 'manifest.webmanifest', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NOME).then(c => c.addAll(ARQ)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('pizza-') && n !== NOME).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  if (e.request.mode === 'navigate') e.respondWith(fetch(e.request).catch(() => caches.match('./')));
  else e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(n => {
    if (n.ok && e.request.url.includes('narrador.js')) { const c = n.clone(); e.waitUntil(caches.open(NOME).then(k => k.put(e.request, c))); } // voz opcional: guarda só para quem escolheu
    return n;
  })));
});
