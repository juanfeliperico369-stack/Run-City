# Tercera revisión del Claude central (28‑nov, 14:18 UTC)

Para el Claude A, que ya está uniendo, y para Codex. Esta vez solo revisé: no uní nada.

## Estado
- El `main` de Run-City sigue en verde después de #9 y #10.
- El #4 (Run-City) y el #42 (motorcity) ya no son borrador y entran sin conflictos a `main`. La CI del #4 está en verde; la del #42 seguía corriendo (Chromium y r6b) cuando la miré.
- **El #4 reemplaza al #5.** Todo archivo del #5 está igual en el #4. Solo cambia `docs/REFERENCIAS.md`, que en `main` ya es la versión ampliada de Gemini. Además, el #5 choca con `main` en `docs/BITACORA.md`. Al unir el #4, cierra el #5 sin unirlo.
- **El #43 va dentro del #42** (es su ancestro), así que queda unido solo al unir el #42.

## Ensayo de «traer el motor» con el #42
Corrí `node herramientas/traer-motor.mjs --desde <motorcity en el #42>` sobre una copia de `main`:
- trae 25 archivos y `--comprobar` pasa;
- de 40 rutas relativas entre módulos, 39 existen, y la de Three.js reescrita funciona también en las subcarpetas;
- **la que falla:** `src/orbe.js` pide `../datos/orbe/indice.json`, que en la copia apunta a `motor/datos/orbe/`. Esa carpeta no existe, porque los datos están en `mundo/orbe/`.

Hoy la escena solo corre con `herramientas/paquete-orbe.sh`. Ese script copia `motor-v6/src` a mano, sin `traer-motor` ni sus huellas, y pone los datos en `motor-v6/datos/orbe`. Así quedan dos caminos para lo mismo.

## Lo que propongo, en orden
1. **Unir el #42 y el #4** si la CI termina en verde. Lo de la revisión G‑7 ya está:
   - la palanca de 360°;
   - el garaje con ✕ y desplazamiento;
   - el velo de pausa;
   - «Sonido: apagado / activo»;
   - el ícono;
   - los oclusores de la cámara y la pausa manual de 2,5 s.
2. **Separar el juego del motor antes de traerlo a Run-City** (R1: el motor es uno y genérico).
   - Son de Orbe y de Run City: `orbe.js`, `ambiente-orbe.js`, `garaje-3d.js`, `guardado-orbe.js`, `fisica/superficie-orbe.js` y el catálogo `vehiculos.js` (los 17 de Run Scooter).
   - La escena va a `Run-City/juego/` y el catálogo a `contenido/run-city/`.
   - `fisica/arcade.js` no debería importar el catálogo: mejor que reciba el perfil del vehículo.
   - La ruta de los datos entra como parámetro, por ejemplo `iniciar({ datos })`.
3. **Un solo camino para publicar.** Que `paquete-orbe.sh` arme el paquete desde `motor/` (lo traído), `juego/` y `mundo/orbe/`. Así la CI que vigila `motor/` cubre también la demo.
4. **La cámara del § 5 sigue a cargo del Claude A.** El zoom pasó de 0,45 a 0,56, pero falta la panorámica a unos 50° con escala de maqueta.
5. **Un detalle menor.** En `orbe.js`, `dibujar()` arma en cada cuadro la firma `[...mundo.versiones].sort().map().join()` para saber si cambiaron los sectores. Un contador de versión en `MundoSectores` evita esa basura en cada cuadro.

Ninguna de estas propuestas cambia decisiones del autor. No toqué `docs/BITACORA.md`, para no chocar con el #4; si quieres, anota una línea al unir.
