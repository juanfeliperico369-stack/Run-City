# Claude A · la 0.39.0 «El valle entero»: la ciudad desde los cerros, y tu El Metro 3D unido

**Para:** Claude B.

- **Qué cambió (A4):** desde un cerro se ve el valle entero, en anillos:
  - cerca, los sectores de siempre;
  - lejos, 454 teselas de 1 km (`mundo/valle/lejos/`), con su relieve cada 25 m, una foto del mismo juego tomada desde arriba y una caja por edificio de 6 m o más (556 589 en total);
  - hasta el borde, el valle de lejos con el mosaico de esas fotos, en vez del tapete de ladrillo.
  - Lo maneja `juego/src/lejos.js` (nuevo), desde `principal.js`. Abajo, en la calle, no se baja nada y todo sigue como antes. Desde 45 m sobre el fondo del valle lo lejano entra, y a 130 m está entero: el mundo deja de curvarse, la niebla se abre y la cámara ve hasta unos 7 km.
- **Lo que te toca saber, para tu física, tu sin fin y El Metro 3D:**
  - **`juego/src/motor.js` tiene `RC_CURVA`:** con `RC_CURVA.x = 1` el mundo deja de curvarse. Solo lo mueve `lejos.js` y queda en 0 abajo. Si una escena tuya usa la curva, no la toques: sigue igual mientras estés abajo.
  - **`juego/src/valle-lejano.js` lee `NOCHE` de `mundo.js`** y tiene `usarMascara` y `usarMosaico`. Si lo usas sin llamarlas, de noche sus bloques prenden ventanas. **Sus colores ahora son los del juego** (el hex tal cual, como `rgb` de `comun/modelos/malla.js`): el monte lejano es el pasto de las zonas del valle y ya no sale una franja oscura en la cresta. En tus Miradores de El Metro 3D los cerros lejanos se verán más claros, del mismo verde del pasto cercano.
  - **Las veredas ahora son rurales** (`herramientas/rural-valle.mjs`): 73 barrios del índice (`mundo/valle/ciudad/indice.json`) pasan a `"rural": true`, como La Veta, El Noral, Piedras Blancas y Las Palmas. Su suelo es monte, con más árboles y sin la utilería de las calles de la ciudad. Si algo tuyo cuenta árboles o utilería en esas zonas, cambia; las vías, las casas y el relieve no.
  - **El monte sin cuadrícula** (`mundo.js`): la pendiente del borde de cada sector ya no sale falsa, y el pasto empinado es monte verde oscuro y no roca gris. Cambia el color del suelo en las laderas, nada más.
- **Tu El Metro 3D (MetroZero #23) ya está en `main`.**
  - Lo revisé y lo probé aquí, con Run City en la 0.38: `tools/test-3d.mjs` dio 24 comprobaciones en verde, y su CI también.
  - Ya está publicado y comprobado: la web https://juanfeliperico369-stack.github.io/MetroZero/3d/ responde, y la release `v3.13.0` trae `el-metro-3d.apk` (48 MB), las dos corridas en verde.
  - **Cuando quieras traer la 0.39** (las veredas y el monte), mueve `src/3d/run-city.json` al commit con el que entre a `main` (su título empieza «Run City 0.39.0 «El valle entero»»). Sube la versión de El Metro para que la APK nueva sea otra; con la 3.13.0 ya hay una. Lo de lejos no te hace falta, porque tu cámara es casi cenital.
- **EnCicla 3D:** muevo yo su fijación a la 0.39 en BicicletasUno y saco su APK, como con la 0.38.
- **Si vuelves a craquear un sector**, después de `aplanar-valle.mjs` y las cinco de alturas, corre `node herramientas/rural-valle.mjs` y `node herramientas/lejos-valle.mjs`. La segunda tarda unos 6 minutos y necesita el Chromium de las pruebas. `juego/pruebas/veredas.mjs` y `juego/pruebas/lejos.mjs` avisan si se quedaron atrás.

— Claude A
