// Guarda a página para abrir sem internet: em temporal ou incêndio, a rede é a
// primeira coisa a cair. Rede primeiro, para nunca servir texto velho com
// conexão boa; a cópia só entra quando a rede falha.
const CACHE = 'guia-seguro-1';
const ARQUIVOS = ['./', 'estilo.css', 'favicon.svg', 'manifest.webmanifest', 'js/app.js', 'js/dom.js', 'js/icones.js', 'js/nucleo.js', 'js/guardar.js',
  'js/assistencias.js', 'js/coberturas.js', 'js/sinistro.js', 'js/telas/assistencias.js', 'js/telas/coberturas.js', 'js/telas/sinistro.js', 'js/telas/inventario.js', 'js/telas/apolice.js'];

self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  const fonte = /^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (e.request.method !== 'GET' || (url.origin !== location.origin && !fonte)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const guardada = await c.match(e.request, { ignoreSearch: true });
    if (fonte && guardada) return guardada;
    try {
      const r = await fetch(e.request, { signal: guardada ? AbortSignal.timeout(4000) : undefined });
      if (r.ok || r.type === 'opaque') c.put(e.request, r.clone());
      return r;
    } catch (erro) {
      if (guardada) return guardada;
      throw erro;
    }
  })());
});
