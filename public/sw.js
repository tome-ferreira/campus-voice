// Service worker do CampusVoice: permite instalar a app e mostrar um aviso quando não há rede.
const CACHE = 'campusvoice-v1';

// Ficheiros guardados logo na instalação
const FICHEIROS_BASE = [
  '/icon.svg',
  '/favicon.ico',
  '/icons/icon-180x180.png',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/icons/maskable-512x512.png',
];

const PAGINA_SEM_REDE =
  '<!doctype html><html lang="pt-PT"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width, initial-scale=1">' +
  '<title>CampusVoice</title></head>' +
  '<body style="font-family: sans-serif; text-align: center; padding: 40px 16px; color: #1F2A37; background: #FAF8F3">' +
  '<h1>CampusVoice</h1><p>Sem ligação à Internet. Tenta novamente quando tiveres rede.</p>' +
  '</body></html>';

// Guarda os ficheiros base e fica logo a controlar a página.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(FICHEIROS_BASE))
      .then(() => self.skipWaiting())
  );
});

// Apaga caches de versões antigas e passa a controlar as páginas já abertas.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((chaves) =>
        Promise.all(chaves.filter((chave) => chave !== CACHE).map((chave) => caches.delete(chave)))
      )
      .then(() => self.clients.claim())
  );
});

// Tenta sempre a rede primeiro; se falhar, usa o que estiver guardado.
self.addEventListener('fetch', (event) => {
  const pedido = event.request;
  if (pedido.method !== 'GET') return;

  const url = new URL(pedido.url);
  // A API está noutro endereço (porta 3001); esses pedidos não passam pelo cache.
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(pedido)
      .then((resposta) => {
        // Guarda uma cópia do logo e dos ícones para os conseguir mostrar offline.
        const guardar =
          url.pathname.startsWith('/icons/') ||
          url.pathname === '/icon.svg' ||
          url.pathname === '/favicon.ico';

        if (guardar && resposta.ok) {
          const copia = resposta.clone();
          caches.open(CACHE).then((cache) => cache.put(pedido, copia));
        }
        return resposta;
      })
      .catch(async () => {
        const guardada = await caches.match(pedido);
        if (guardada) return guardada;

        // Abrir uma página sem rede: mostra o aviso simples.
        if (pedido.mode === 'navigate') {
          return new Response(PAGINA_SEM_REDE, {
            status: 503,
            headers: { 'Content-Type': 'text/html; charset=utf-8' },
          });
        }

        return Response.error();
      })
  );
});
