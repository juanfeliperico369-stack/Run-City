/* Run City · caché completa por versión y alcance. */
const ALCANCE = new URL(self.registration.scope);
const PREFIJO = 'run-city-orbe:' + encodeURIComponent(ALCANCE.href) + ':';
const CACHE = PREFIJO + '8bfa51d44fdd';
const ARCHIVOS = ["datos/orbe/A1.json","datos/orbe/A1.rcs","datos/orbe/A2.json","datos/orbe/A2.rcs","datos/orbe/A3.json","datos/orbe/A3.rcs","datos/orbe/A4.json","datos/orbe/A4.rcs","datos/orbe/B1.json","datos/orbe/B1.rcs","datos/orbe/B2.json","datos/orbe/B2.rcs","datos/orbe/B3.json","datos/orbe/B3.rcs","datos/orbe/B4.json","datos/orbe/B4.rcs","datos/orbe/C1.json","datos/orbe/C1.rcs","datos/orbe/C2.json","datos/orbe/C2.rcs","datos/orbe/C3.json","datos/orbe/C3.rcs","datos/orbe/C4.json","datos/orbe/C4.rcs","datos/orbe/D1.json","datos/orbe/D1.rcs","datos/orbe/D2.json","datos/orbe/D2.rcs","datos/orbe/D3.json","datos/orbe/D3.rcs","datos/orbe/D4.json","datos/orbe/D4.rcs","datos/orbe/E1.json","datos/orbe/E1.rcs","datos/orbe/E2.json","datos/orbe/E2.rcs","datos/orbe/E3.json","datos/orbe/E3.rcs","datos/orbe/E4.json","datos/orbe/E4.rcs","datos/orbe/F1.json","datos/orbe/F1.rcs","datos/orbe/F2.json","datos/orbe/F2.rcs","datos/orbe/F3.json","datos/orbe/F3.rcs","datos/orbe/F4.json","datos/orbe/F4.rcs","datos/orbe/ambiente.json","datos/orbe/indice.json","datos/orbe/mobiliario.json","datos/orbe/paletas.json","datos/orbe/red-ciclo.json","index.html","juego/orbe/ciudad.js","juego/orbe/garaje-3d.js","juego/orbe/index.html","juego/orbe/orbe.js","juego/orbe/partida.js","juego/orbe/vehiculos.js","manifest.webmanifest","motor/VERSION.json","motor/src/camara.js","motor/src/camara/camara.js","motor/src/camara/geometria.js","motor/src/camara/three.js","motor/src/entrada/controles.js","motor/src/entrada/esquemas.js","motor/src/entrada/gestos.js","motor/src/entrada/mando.js","motor/src/entrada/orientacion.js","motor/src/entrada/palanca.js","motor/src/entrada/preferencias.js","motor/src/entrada/tactil.js","motor/src/entrada/teclado.js","motor/src/fisica/arcade.js","motor/src/fisica/carrera.js","motor/src/fisica/huellas.js","motor/src/fisica/recorrido.js","motor/src/main.js","motor/src/mundo.js","motor/src/mundo/ambiente.js","motor/src/mundo/generico.js","motor/src/mundo/red-ciclo.js","motor/src/mundo/sectores-3d.js","motor/src/mundo/sectores.js","motor/src/mundo/superficie.js","motor/src/mundo/trabajador-sectores.js","motor/src/nucleo/bucle.js","motor/src/nucleo/calidad.js","motor/src/nucleo/escala.js","motor/src/nucleo/guardado.js","motor/src/personaje.js","motor/src/render/fachadas.js","motor/src/render/oclusion.js","motor/src/render/three.js","motor/src/skatepark.js","motor/src/sonido/guardian.js","motor/src/sonido/rodar.js","motor/src/terreno.js","motor/src/texturas.js","motor/vendor/three.module.min.js"];
const URLS = new Set(ARCHIVOS.map(f => new URL(f, ALCANCE).href));
self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    try { await c.addAll([...URLS].map(url => new Request(url, { cache: 'reload' }))); }
    catch (err) { await caches.delete(CACHE); throw err; }
  })());
});
// No skipWaiting: una versión nueva espera a que cierren las páginas
// controladas por la anterior. No mezclar módulos de dos versiones activas.
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys();
    await Promise.all(ks.filter(k => k.startsWith(PREFIJO) && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== ALCANCE.origin || !u.pathname.startsWith(ALCANCE.pathname)) return;
  if (u.pathname.endsWith('/')) u.pathname += 'index.html';
  u.search = ''; u.hash = '';
  if (!URLS.has(u.href)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(u.href)).then(r => r || fetch(e.request)));
});
