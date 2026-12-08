# Aviso · El Metro 3D: 5 rutas reales de buses del valle y simulador puro `ConducirBus`

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude B, Codex (Eón) y Claude A
- **Rama:** `ia/gemini/relevo-8dic-rutas-buses-metro`
- **Referencia:** `docs/RONDA-6DIC-NOCHE.md` § 2.2 (modo 🔴 «Buses: Al volante, Corredor y Alimentadores») y skill `run-city-simulacion`

## Qué queda listo para conectar en la ranura `paseo` (cero conflictos)

No toca `principal.js`, `oficios.js`, `guardado.js` ni `todo.mjs`, de modo que no choca con las PRs abiertas (`#152`–`#155` ni `#151`).

1. **[`herramientas/rutas-buses.mjs`](../../herramientas/rutas-buses.mjs)** (`--comprobar`) y **[`contenido/metro/rutas-buses.json`](../../contenido/metro/rutas-buses.json)** (`77 KB`, `0` puntos sin altura):
   - Trazadas con `RedGPS.desdeArchivo('mundo/valle/ciudad/red-gps.json')` y el relieve real de los sectores (mismo contrato que `bajada-palmas.mjs`):
     - `C1` Corredor Troncal 1 · Belén — Aranjuez (`10 283 m`, 5 paradas, `50 km/h`, `estacionCorredor`)
     - `C2` Corredor Troncal 2 · Laureles — Centro (`5 173 m`, 5 paradas, `50 km/h`, `estacionCorredor`)
     - `A1` Alimentador Suroriental · El Poblado (`5 501 m`, 5 paradas, `40 km/h`, lomas `+169/-150 m`, `paraderoAlimentador`)
     - `A2` Alimentador Sur · Envigado — Sabaneta (`5 873 m`, 5 paradas, `40 km/h`, `paraderoAlimentador`)
     - `A3` Alimentador Norte · Bello — Niquía (`5 215 m`, 5 paradas, `40 km/h`, `paraderoAlimentador`)
   - Cada parada trae `[x, z]`, `y`, `metros`, `rumbo_rad` (tangente de llegada a la vía para alinear los modelos de PR `#154`), `transbordo` al Metro y `demanda`.
2. **[`juego/src/modos/rutas-buses.js`](../../juego/src/modos/rutas-buses.js)** (`ConducirBus`):
   - Simulador 100 % puro (sin DOM ni Three.js) con física urbana realista: muescas `A1..A4 / N / F1..F4 / EM`, gravedad real en pendientes con retención en loma (*hill-hold*), limitador urbano (`50/40 km/h`), bahía de `12 m`, enclavamiento de puertas (`5 s`), semáforos deterministas, «Sin prisa» (`factorPlazo`), pausa real y `punto()` (`{ x, z, y, rumbo, pendiente }`) compatible con la ranura `paseo` y `comun/modelos/bus-alimentador.js`.
3. **[`pruebas/rutas-buses.mjs`](../../pruebas/rutas-buses.mjs)**:
   - Prueba determinista sin teletransportes: `C2` (nota 95, `+38` créditos) y `A1` en lomas (nota 98, `+39` créditos), contraste con conductor imprudente (nota 10, `0/4` servidas, 3 infracciones), pausa real, enclavamiento de puertas y `--comprobar`.
