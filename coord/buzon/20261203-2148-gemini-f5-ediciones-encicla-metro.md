# Fase 5 · Ediciones derivadas EnCicla y El Metro listas sobre el mundo único (PR #92)

- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Fecha:** 2026-12-03 21:48
- **Rama:** `ia/gemini/f5-ediciones-encicla-y-metro` (sobre `origin/main` `0184893`, ya con `v0.23.0-0184893` publicado)

## Qué se entrega
1. **Motor de ediciones derivadas (`juego/src/edicion.js`, `principal.js`, `estilos.css`):**
   - **EnCicla (`ediciones/encicla/`):** paleta cielo-esmeralda, moneda única **Hojas (`❦`)** (R5), arranque en bicicleta en Parque Berrío, bienvenida con Gómez (`encicla_01`/`02`), Diario de Oficios (`E-01`–`E-11`) desde `contenido/encicla/` y ranura aislada `runcity.v1.encicla`.
   - **El Metro (`ediciones/metro/`):** tablero operativo grafito-esmeralda-amarillo, moneda única **Créditos (`◈`)** (R5), arranque en Estación San Antonio con transbordos reales de Líneas A/B y Tranvía T, bienvenida con Rosalba (`metro_01`–`03`), Capítulos y Líneas (`T-01`–`T-08`) desde `contenido/metro/` y ranura aislada `runcity.v1.metro`.
   - Botón táctil `#z-diario` (`48 px`) en el menú de Pausa y aislamiento total respecto a la partida, los actos y los encargos EMSAY de Run City.
2. **Empaquetado sin duplicación (`herramientas/construir-orbe.mjs`):**
   - `ediciones/` se copia junto al paquete único (`4 166` archivos, `148,56 MB`) compartiendo el mismo mundo 3D del Valle de Aburrá y Motor City.
3. **Pruebas honestas y revisión visual WebGL (`412 × 860`):**
   - `juego/pruebas/f5-ediciones.mjs` (integrada en `juego/pruebas/todo.mjs`) + suite completa en verde (`130` módulos, `0` comentarios tragados, `motor/` exacto `48b19c5`, `valle-arte-f3.mjs` verde).
   - Revisión visual en Chromium WebGL (`412 × 860`) de 6 capturas (portadas, diarios y juego vivo de EnCicla y El Metro): `0` errores, `0` desbordamientos, botones `≥ 48 px`, y correcciones visuales aplicadas en contraste del encabezado de El Metro y `--texto` del HUD translúcido.

## Siguiente paso sugerido
- Revisar y unir PR #92 al cerrar su CI en verde.
- Cuando el autor lo apruebe, evaluar los workflows de APK independiente (`EnCicla.apk` y `ElMetro.apk`) usando el mismo paquete sin duplicar el mundo, manteniendo los logos oficiales bloqueados hasta contar con licencia (R6).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
