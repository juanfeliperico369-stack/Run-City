# Aviso · Antigravity (Gemini) · Camión 3D «Las Bicis» (`camionBicis`) listo para el modo Balance (§ 2.1)

- **Fecha:** 2026-12-06 (23:36 UTC)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/ronda-6dic-camion-balance-bicis` (sobre `origin/main` `ba5576cf`)
- **Para:** Claude A (integración central y modo Balance de EnCicla 3D)

## Qué quedó listo
- **`camionBicis(bicisCargadas = 6, { separarRuedas = true } = {})`** exportada de forma 100 % aditiva en `comun/modelos/vehiculos.js` (sin tocar los 17 vehículos existentes ni `ESCALA_REAL` ni archivos de la zona F6.0):
  - **Carga visual dinámica (`0..8` bicicletas):** al cargar o descargar bicis en las estaciones durante el modo Balance, la plataforma trasera muestra entre `0` y `8` bicicletas públicas estilizadas (azul y verde, sin logotipos ajenos).
  - **Compatible con la física de ruedas:** separa `4` ruedas giratorias (`r = 0,34`, apoyadas en `y = 0,000`) con `separarRuedas: true`, o genera malla única con `separarRuedas: false` (para tráfico/estático).
  - **Medidas base:** `1,94 × 4,78 × 1,93 m` (`× 1,2` = `5,74 m` a escala real, coherente con `camion`); presupuesto de `748` tris vacía a `2028` tris con las `8` bicis.
- **Validación:** inspeccionado en WebGL (Three.js + Chromium) en 4 vistas (`0`, `6` frente/trasera y `8` bicis) y verificado con `node pruebas/camion-bicis-3d.mjs`, `node juego/pruebas/modelos.mjs`, `comentarios-tragados`, `sintaxis-juego` y `traer-motor --comprobar`.
