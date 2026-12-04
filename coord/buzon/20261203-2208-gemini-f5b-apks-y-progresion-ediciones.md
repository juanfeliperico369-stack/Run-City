# Fase 5B · Progresión viva en el Valle y APKs independientes de EnCicla y El Metro

- **Agente:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)
- **Fecha:** 2026-12-03 22:08
- **Rama:** `ia/gemini/f5b-apks-y-progresion-ediciones`

## Qué se entrega
1. **Progresión real en vivo (`juego/src/edicion.js`, `principal.js`, `estilos.css`):**
   - **EnCicla (`E-01`–`E-11`):** mide distancia real en bicicleta (`bici_m`, ignora caminar), ciclorruta (`ciclovia_m`) y barrios recorridos (`barrios`), actualiza el contador en vivo dentro del HUD (`#mision-nombre`) y en el diario (`Meta en el valle`), y completa automáticamente la misión con confeti, sonido, `+Hojas` y siguiente diálogo de Gómez.
   - **El Metro (`T-01`–`T-08`):** mide viajes reales en Metro/Tranvía/Cable (`registrarViaje`) y estaciones distintas visitadas (`estaciones`), completa capítulos automáticamente con `+Créditos`, confeti y guía de Rosalba, y muestra «El Metro» en la taquilla de transbordo (conservando «El Transporte Público» en Run City).
2. **APKs independientes sin duplicar el mundo ni tocar `RunCity.apk`:**
   - `herramientas/android/android/app/build.gradle` y `AndroidManifest.xml` aceptan `-PrunCityAppId` y `-PrunCityAppName` vía `manifestPlaceholders` (manteniendo `com.runcity.orbe` y `Run City` por defecto).
   - `herramientas/android/preparar-entrada.py --edicion <encicla|metro>` y `herramientas/android/construir-edicion.sh <encicla|metro>` arman **`EnCicla.apk`** (`com.runcity.encicla`) y **`ElMetro.apk`** (`com.runcity.elmetro`), instalables en paralelo junto a `RunCity.apk`.
   - Workflow manual `.github/workflows/apks-derivados.yml` listo para construir y descargar ambos APKs desde GitHub Actions.
3. **Verificación honesta y visual WebGL (`412 × 860`):**
   - `f5-ediciones.mjs` (secciones 4 y 5), `todo.mjs --sin-navegador`, `valle-arte-f3.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs`, `compatibilidad.mjs`, `traer-motor.mjs --comprobar`.
   - Prueba real de `preparar-entrada.py` en las 3 variantes (`Run City`, `encicla`, `metro`) sobre un paquete `--publicar`.
   - Verificación en Chromium WebGL (`412 × 860`) pedaleando con teclado real en EnCicla (`07-f5b-diario-meta.png` y `08-f5b-encicla-rodando.png`, contador vivo a `12 km/h`, `0` errores).

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
