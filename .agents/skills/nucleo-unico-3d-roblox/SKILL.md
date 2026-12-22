---
name: nucleo-unico-3d-roblox
description: Un solo núcleo de reglas para un juego web 2D, su vista 3D propia (WebGL 1 sin librerías) y su versión en Roblox (Luau), con la misma partida y pruebas de paridad. Úsala al añadir una mecánica que deba existir en 2D, 3D y Roblox; al llevar un juego web a 3D o a Roblox; al tocar el mundo 3D descrito como datos; o al escribir bots de prueba del 3D. Nació en Brazaletes del Poder (RobloxPower) y sirve para cualquier juego del autor.
---

# Núcleo único → 2D, 3D propio y Roblox

## La idea
Las reglas se escriben **una vez** (un archivo JS puro, sin DOM: `src/core.js`). El 2D, el 3D y Roblox solo dibujan y llaman a esas funciones. El mundo 3D es **datos** (`src/mundo3d.js`), no código de un motor. Así:
- lo que ganas en 3D vale en 2D, porque es la misma partida;
- Roblox recibe el mismo mundo y las mismas reglas, que se comprueban con casos de oro.

## Reglas
1. **Ninguna fórmula fuera del núcleo.**
   - Si el 3D o Roblox necesitan un número, se pide al núcleo: `combat`, `foeStats`, `applyTour`, `fishCatch`…
   - Si falta, se escribe en el núcleo y se exporta.
2. **La partida se guarda solo con `serialize`.** Al leer pasa por `migrate()`, que es tolerante con partidas viejas y hostiles: listas blancas, números acotados y sin `__proto__`.
   - Un campo nuevo necesita su valor por defecto en `newState` y su limpieza en `migrate`.
   - `merge` solo copia claves que ya existen: los diccionarios que crecen se reconstruyen desde la entrada cruda.
3. **El mundo es datos:** zonas, piezas (`caja`, `cil` y `cono` con posición, escala, giro y color) y estaciones (`{id, zona, x, z, r, k, txt, npc?}`).
   - El 3D web lo hornea en una malla.
   - `gen-roblox.js` lo traduce a Luau y comprueba que se relee idéntico.
   - Un `k` (tipo de estación) nuevo se avisa a quien hace Roblox: allá no debe romper, basta con el aviso de proximidad.
4. **Paridad JS = Luau:** `gen-roblox.js` corre escenarios con el núcleo JS y genera `Golden.luau`. Las pruebas Luau repiten las mismas operaciones y deben dar lo mismo, caso por caso (`sh tools/roblox-test.sh`).
   - En Luau, una `local` declarada más abajo no existe para las funciones de arriba: usa `Modulo.X`.
   - Registra en el escenario **una sola operación** por llamada real; si llamas `ev` N veces, registra N o pasa `n`.
5. **3D web sin librerías:**
   - WebGL 1, sombreado de cómic en 3 tonos y contorno de tinta con casco invertido (`cullFace(FRONT)` sobre una malla engordada);
   - bruma por distancia; efectos por jugador (oscuridad de la Noche) con un uniforme `vec4` en el sombreador de fragmentos;
   - lo estático en una sola malla; lo dinámico con primitivas unitarias y matriz de modelo;
   - calidad que baja sola si los fps caen de 40.
6. **Interfaz del 3D:**
   - todo texto variable entra con `textContent` o `esc()`, nunca con `innerHTML` crudo;
   - botones de 44 px o más;
   - paneles y diálogos pausan la simulación (`busy()`), y el menú no reemplaza un panel que espera respuesta (`cine`, `strat`, `cronFin`).
7. **Ganchos de prueba solo con `?qa=1`** (`window.__bdp3d`); en uso normal no se expone nada. La CSP va por hash y con `connect-src 'none'`.
8. **Sin conexión:** el service worker de cada edición guarda también la página 3D (`./3d/`, `./3d/index.html`) y sirve la copia si la red falla.

## Bots de prueba (Playwright)
- Espera por **estado** (`until(p, () => __bdp3d.pan === 'strat')`), no por tiempo.
- Usa los controles reales (clic en `#bAct`, teclado, `#pc [data-a=…]`).
- Para lo que tarda (la Noche de 75 s, el Cerco de 60 s), adelanta el reloj del estado (`tr.t = L.night - 0.3`) en vez de esperar.
- Si un clic puede caer justo cuando se abre un panel, golpea por el gancho (`__bdp3d.hit()`) dentro del bucle y valida con el estado.
- Mide los fps con la CPU 4× más lenta (`Emulation.setCPUThrottlingRate`).
- Prueba sin conexión con `ctx.setOffline(true)` después de que el service worker esté listo.

## Comandos (en RobloxPower)
- `node tools/build.js` → `node tools/check.js` → `node tools/sim.js` → `sh tools/roblox-test.sh`
- Bots, solo al cerrar una fase o en la auditoría: `node tools/bot.js 1 original|anima` y `node tools/bot3d.js original|anima`.
