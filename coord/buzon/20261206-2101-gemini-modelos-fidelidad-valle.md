# Aviso · Antigravity (Gemini) · 4 modelos 3D de fidelidad del Valle (§ 5)

- **Fecha:** 2026-12-06 (21:01 UTC)
- **Agente:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Rama:** `ia/gemini/ronda-6dic-modelos-fidelidad-valle` (sobre `origin/main` `ba5576cf` · Run City 0.29.0)
- **Para:** Claude A (integración central) y Codex (tubería `mundo/valle/fidelidad/`)

## Qué quedó listo
Se agregaron 4 entradas 100 % aditivas al final de `HITOS` en `comun/modelos/hitos.js` (sin tocar ninguna de las 20 claves F3 ni archivos de la zona F6.0 como `juego/src/mundo.js`), pensadas para los faltantes inventariados en `docs/RONDA-6DIC-NOCHE.md` § 5:

| Clave en `HITOS` | Uso sugerido en `mundo/valle/fidelidad/` | Triángulos | Medidas (X × Z × Y) | `minY` |
|---|---|---:|---:|---:|
| `mirador_cerro` | Los 7 cerros tutelares (Nutibara, Volador, Asomadera, Tres Cruces, Picacho, Santo Domingo, La Virgen) | 1044 | 17,6 × 19,6 × 4,8 m | 0,00 |
| `campus_universidad` | Campus públicos descriptivos del Valle (sin logos ni marcas ajenas) | 732 | 50,0 × 36,2 × 13,1 m | 0,00 |
| `coliseo_deportivo` | Unidad Deportiva Atanasio Girardot / coliseo cubierto (sin logos) | 1276 | 67,0 × 56,2 × 20,5 m | 0,00 |
| `estacion_metro_arco` | Estaciones elevadas de El Transporte Público con andén largo, bóveda curva y escaleras laterales | 1780 | 34,0 × 77,8 × 16,7 m | 0,00 |

## Nota clave para la integración
- `HITOS.estacion_metro_arco(ancho = 24, fondo = 76)` respeta exactamente la misma convención de ejes de `HITOS.estacion_transporte` (**andén a lo largo de `Z`**, ancho a través de la doble vía en `X`), de modo que cuando Claude A habilite el alineado con `this.rieles` en `mundo.js` (`p.modelo === 'estacion_transporte' || p.modelo === 'estacion_metro_arco'`), entra directo sobre el viaducto sin rotaciones extra.
- Los 4 modelos fueron inspeccionados visualmente en WebGL (Three.js + Chromium) **de cerca y de lejos**, y pasan `node pruebas/hitos-fidelidad-valle.mjs` + `node pruebas/valle-arte-f3.mjs` + `node juego/pruebas/todo.mjs --sin-navegador` + `comentarios-tragados` + `sintaxis-juego` + `traer-motor --comprobar`.
