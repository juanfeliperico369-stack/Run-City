---
name: run-scooter-desarrollo
description: Trabajar en Run Scooter (repositorio RunRunZero), el corredor sin fin en 3D, con dos ediciones (Original y Orbe) en un solo HTML sin librerías. Úsala al cambiar src/, construir, publicar web y APK, tocar el guardado, el fantasma, el código de reto o la firma, o al retomar el proyecto en un relevo.
---

# Run Scooter · cómo trabajar

## Primero
- Lee `docs/PLAN-VIVO.md` (lo pedido y su estado) y el relevo más reciente, `docs/RELEVO-*.md`.
- La biblia es `docs/proyecto/BIBLIA.md` y la seguridad, `SECURITY.md`.

## Reglas del autor
- **Tres propósitos:**
  - cada versión es profesional y completa;
  - el diseño es original: se inspira en otros sin copiar nada ajeno;
  - el juego es divertido, atractivo, intuitivo y profundo.
- **Se verifica leyendo:** sintaxis (`node tools/build.mjs` corre `node --check`) y la conexión entre archivos (nombres que un archivo llama de otro). Las pruebas largas solo se corren cuando el autor las pide o antes de la entrega final.
- **Poco chat y sin capturas:** al final, un informe corto y el plan vivo con el estado de cada pedido.
- Español de Colombia, para todo público. Ninguna llave en el repositorio. Nada de librerías ni de internet en el juego.

## Mapa del código (`src/`, en el orden de `tools/build.mjs`)

| Archivo | Qué tiene |
|---|---|
| `engine.js` | WebGL y MB: `box`, `cyl` (base en y) e `ico` |
| `data.js`, `story.js` | Datos e historia (112 páginas) |
| `game.js` | Reglas: `newGame`, `step`, `aiThink`. La hitbox `HBW` va con `{ hb: 1 }`, en Orbe |
| `models.js`, `models2.js` | Modelos procedurales; la paleta va por `PC(i, sombra)` |
| `render.js` | Escena, fantasma y paisaje |
| `audio.js` | Audio sintetizado |
| `ui.js` | Pantallas y guardado `SV`. `def()` define los campos: un campo nuevo va ahí, o `merge` lo descarta |
| `main.js` | Arranque, bucle, `act()` (los botones `data-act`), fantasma, código de reto, postal y compartir |

## Lo delicado
- **Motor City importa** `engine`, `data`, `story`, `game`, `models`, `models2`, `render` y `audio` con 12 parches de texto (`motorcity/herramientas/importar-run.mjs`). No cambies esas líneas ancla de `game.js` y `render.js`.
- **El guardado** `runscooter.v1` (Orbe: `runscooter.orbe.v1`) no se rompe. Todo lo que se lea de un guardado o de la URL se valida, como `ghostLoad` y `retoRead`.
- **La CSP** lleva la huella del único script: la calcula `build.mjs`. No agregues scripts en línea a mano.
- **La APK** se compila en CI con Capacitor 7.6.11. La firma estable necesita los Secrets `FIRMA_ORIGINAL` y `FIRMA_ORBE`; sin ellos, la APK nueva queda en `/prueba/`.
- **El versionCode** sale de `VERSION` en `ui.js`. Al subir la versión, sube también `CACHE` en `web/sw.js` y `web/orbe/sw.js`, y archiva en `versiones/X.Y.Z/` con `SHA256SUMS.txt`.

## Comandos
```bash
node tools/build.mjs                 # las dos ediciones + node --check
node tools/comentarios-tragados.mjs
node tools/sim.mjs 100 240           # rápido (unos 25 s): 0 errores
node tools/huellas.mjs               # docs/legal/HUELLAS.txt
node tools/bot.mjs 40 15             # largo, con navegador: solo si el autor lo pide
```

## Cerrar un trabajo
1. Pon el estado en `docs/PLAN-VIVO.md` (Completado, En proceso o No completado).
2. Escribe el relevo con fecha y su prompt.
3. Agrega una línea a la biblia (§ 8) y al README.
4. Trabaja en una rama con PR; solo `main` publica.
