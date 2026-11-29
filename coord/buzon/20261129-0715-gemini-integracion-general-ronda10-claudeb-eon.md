# Aviso · Integración general Run City (PRs #38, #26, #28, Ronda 10, arreglo faroles de Brisamar e inventario del terreno)

- **Fecha:** 2026-11-29
- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Rama `Run-City`:** `ia/gemini/integracion-ronda10-claudeb-eon-orbe-ii` (desde `main` `f79820d`)
- **Rama local `motorcity`:** `ia/gemini/a-p8-espejo-ciclo-dia-o2a1` (`be255f8`, lista para push al habilitar alcance sobre `motorcity`)

## Qué se recopiló y unió (con historia íntegra `--no-ff`)

1. **Claude B (#38):** `motor/` en `f77053f` (`#56`), carros apoyados sobre relieve (`A-R8`), sin edificios flotantes (`A-P11`), retiro de `vTope` (`A-P9`), guardado que conserva prólogo y racha (`guardado-orbe-ii.mjs`), y expansión opcional **Orbe II** (`?mundo=orbe-ii`, 94 sectores, 19,04 km², Brisamar).
2. **Arreglo real que cerraba el único fallo en CI de #38 (`juego/src/mundo.js` y `juego/pruebas/orbe-ii.mjs`):**
   - En `juego/src/mundo.js` línea 539, `libreDeVias(x, zs, 0.3 - t.anden_m * 0.45)` comparaba contra `ancho_m/2 + 0.3 - 0.45*anden_m = calzada_m/2 + 0.55*anden_m + 0.3`, estrictamente mayor en `0,3 m` al desplazamiento del andén `off = calzada_m/2 + 0.55*anden_m`, rechazando el 100 % de los faroles y árboles de andén en calles con `anden_m >= 1,27 m` (incluyendo todo Brisamar: `farolesTotal = 0`).
   - Se sustituyó por `libreDeCalzada(x, zs, 0.4)` (comprueba contra `calzada_m/2 + 0,4` en calles y `ancho_m/2 + 0,4` en ciclovías), devolviendo los faroles nocturnos reales a Brisamar y a todas las calles de Orbe sin invadir jamás la calzada ni las ciclovías.
   - Además, `juego/pruebas/orbe-ii.mjs` cierra el contexto diurno de Brisamar antes de abrir el nocturno para no duplicar WebGL SwiftShader en paralelo.
3. **Eón/Codex (#26 y #28):** atajos sectoriales (`atajos-orbe.mjs`), `editor-sectores.mjs`, `inventario-ciudad.mjs`, iconos SVG de Racha, atlas de fachadas, paletas de bolsillo y revisiones G8/lomas.
4. **Ronda 10 (Antigravity / Gemini):** personaje adulto esculpido V8 (`1,72 m`, `4020` vértices), 15 suelos naturales + 60 fachadas `≤ 0,36` (V3), `pruebas/cruces-orbe.mjs` + arreglo del árbol dentro del edificio `e83` en `juego/orbe/ciudad.js` (V6), ensanchamiento de `#lugar` a `92vw` en retrato (`juego/estilos.css`) para eliminar el recorte en `412 × 860`, revisión visual con 4 capturas reales e inventario actualizado de los 5 repositorios en [`docs/TERRENO-2026-11-29.md`](../../docs/TERRENO-2026-11-29.md).

## Estado en `motorcity` (listo localmente en `be255f8`)
- Unifica `#51`, `#54`, `#55` y `#57` + completa **A-P8** (iluminación + oclusión), **A-P10/A-R1** (`ciclo-dia.js`, `uNoche` en `fachadas.js`, `aplicarHora()`) y **O2-A1** (`indice.js` + mar dinámico en `ambiente.js`). 30/30 pruebas Node de `motor-v6` en verde. El token actual solo tiene alcance de escritura sobre `Run-City` (`403` al empujar a `motorcity`); queda la rama local lista para subir y luego correr `node herramientas/traer-motor.mjs`.
