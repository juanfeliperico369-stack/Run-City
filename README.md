# Run City

**El juego central, sin marcas,** de mundo abierto y libre del Valle de Aburrá. Es el nuevo Run Scooter. **Empieza en Orbe**, la isla de la editorial **EMSAY**, donde eres cartero. Cuando EMSAY abre sede en el valle, viajas, y allí el **Señor Lugares** te enseña la ciudad. Se juega en vista cenital panorámica, a escala tipo maqueta. En las ciclorrutas reales la partida se vuelve la carrera de Run Scooter.

**Sobre el mismo mundo** van los juegos derivados **EnCicla**, con Gómez, y **El Metro**, con Rosalba. Todo corre sobre el motor único **Motor City**, que vive en el repositorio `motorcity` y llega aquí como copia exportada.

- **Lo vigente:** el relevo de la sección, [`docs/RELEVO-SECCION-RUN-CITY.md`](docs/RELEVO-SECCION-RUN-CITY.md), y el plan vivo, [`docs/PLAN-VIVO.md`](docs/PLAN-VIVO.md), con cada fase y el estado de cada pedido del autor.
- **El plan de fondo:** [`docs/PLAN-RUN-CITY.md`](docs/PLAN-RUN-CITY.md). Los relevos viejos: [`docs/RELEVOS.md`](docs/RELEVOS.md)
- **El aviso legal:** [`AVISO-LEGAL.md`](AVISO-LEGAL.md). Todos los derechos reservados.

## Cómo jugar Orbe (F1)

- **En el celular:** https://juanfeliperico369-stack.github.io/Run-City/ (abre el juego). El APK: https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCity.apk.
- **La segunda versión, Run City Directo** (15‑dic, `docs/SEGUNDA-VERSION.md`): el mismo juego con otra app y otra firma, que empieza en el valle, en bici. Web: https://juanfeliperico369-stack.github.io/Run-City/directo/ · APK: https://github.com/juanfeliperico369-stack/Run-City/releases/latest/download/RunCityDirecto.apk.
- **Las otras ediciones:** EnCicla 3D, el juego original entero sobre el valle, vive en su repositorio: https://juanfeliperico369-stack.github.io/BicicletasUno/3d/. El Metro 3D se hace en MetroZero. Las ediciones de `ediciones/` quedan retiradas: el autor rechazó el puente.
  - Hoy GitHub Pages publica `main` tal cual, y el `index.html` de la raíz lleva a `juego/`.
  - Con *Settings → Pages → Deploy from a branch → `gh-pages`* se publica la versión armada, que `publicar.yml` deja en esa rama cuando todo está en verde. Esa se puede instalar como app y jugar sin conexión.
- **En el computador:** `node herramientas/construir-orbe.mjs` y luego `python3 -m http.server 8080 -d build/orbe`; abre http://localhost:8080/.
- **Controles:** la palanca aparece donde pones el pulgar (o fija, en ⚙); dos dedos giran, inclinan y acercan la cámara; ◎ la centra; 🚲 abre el garaje; «➜ Seguir la ciclorruta» entra a la carrera. En el teclado: WASD o flechas, Mayús corre, Q/E giran la cámara, Z/X acercan, C centra, V cambia de vehículo, R la carrera, P pausa.
- **Pruebas:** `node pruebas/todo.mjs` (datos, motor y juego) y `node pruebas/orbe-jugable.mjs` (la isla en Chromium móvil, con toques reales).


## F2 · candidato de pruebas de Orbe II
El paquete abre Orbe II directamente, conserva la ranura histórica por separado y ofrece Informe de prueba en portada y pausa. Descargas de prueba en [Actions · Orbe jugable](https://github.com/juanfeliperico369-stack/Run-City/actions/workflows/orbe-jugable.yml), elige la ejecución del candidato y los artefactos de APK debug/web. No es un APK comercial firmado. [Guía de pruebas físicas](docs/orbe/PRUEBAS-FISICAS-F2.md).
