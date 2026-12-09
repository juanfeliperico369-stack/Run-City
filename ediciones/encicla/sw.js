/* La edición 3D no guarda una copia propia sin conexión: el juego original registra «sw.js» y este archivo solo le responde, sin
   tocar ninguna petición (el valle 3D se guarda en la caché de Run City al usarse, herramientas/pwa/). */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
