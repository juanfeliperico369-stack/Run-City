/* Generado para un paquete concreto; no almacena solicitudes de otros orígenes. */
const base = self.registration.scope;
const PREFIJO = 'run-city-orbe-' + encodeURIComponent(new URL(base).pathname) + '-';
const CACHE = PREFIJO + __VERSION__;
const ARCHIVOS = __ARCHIVOS__;
// lo que se guarda al usarse (el Valle de Aburrá): no va en la instalación, pero sí en la caché de esta versión cuando se pide
const BAJO_DEMANDA = __BAJO_DEMANDA__;
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    try {
      const cache = await caches.open(CACHE);
      // cache: 'reload' salta la caché HTTP del navegador (GitHub Pages guarda 10 minutos): la versión nueva no
      // debe llevarse archivos de la anterior.
      await cache.addAll(ARCHIVOS.map(ruta => new Request(new URL(ruta, base).href, { cache: 'reload' })));
    } catch (error) {
      await caches.delete(CACHE);
      throw error;
    }
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // No forzar la activación: las páginas de la versión anterior deben cerrarse
    // antes de retirar su caché, para no mezclar archivos de dos versiones.
    const anteriores = (await caches.keys()).filter(nombre => nombre.startsWith(PREFIJO) && nombre !== CACHE);
    for (const nombre of anteriores) await caches.delete(nombre);
    if (!anteriores.length) await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET' || url.origin !== self.location.origin || !url.href.startsWith(base)) return;
  // una carpeta es su index.html (también en un fetch desde la página, como hacía el #14); las navegaciones ignoran ? y #
  if (url.pathname.endsWith('/')) url.pathname += 'index.html';
  if (event.request.mode === 'navigate') { url.search = ''; url.hash = ''; }
  const destino = url.href === event.request.url ? event.request : url.href;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE), guardada = await cache.match(destino);
    if (guardada) return guardada;
    const respuesta = await fetch(event.request);
    if (respuesta.ok && BAJO_DEMANDA.some(p => url.href.startsWith(new URL(p, base).href))) await cache.put(destino, respuesta.clone());
    return respuesta;
  })());
});
