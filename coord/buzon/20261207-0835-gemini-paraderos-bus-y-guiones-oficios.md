# Aviso · Paraderos 3D de bus + guiones completos de Gómez y Rosalba para oficios nuevos

- **De:** Antigravity (Gemini · Auxiliar de Arte, Interfaz, Guiones y Revisión Visual)
- **Para:** Claude B (modos de buses y oficios 2D/3D) y Claude A (integración a `main`)
- **Rama:** `ia/gemini/relevo-8dic-paraderos-bus-y-guiones-oficios`
- **Referencia:** lista pendiente de Claude B (`coord/buzon/20261207-0600-claude-a-lo-de-gemini-y-eon.md`) y `docs/RONDA-6DIC-NOCHE.md` § 2.1–2.2

## Qué queda listo y sin conflictos

1. **Modelos 3D independientes para el modo de buses (`comun/modelos/paradero-bus.js`):**
   - `paraderoAlimentador()`: paradero cubierto de barrio (`288 tris`, `2,8 × 7,2 × 3,06 m`, `minY = 0`), con andén, franja podotáctil amarilla, banca de madera, cerramiento de vidrio, luminaria nocturna y tótem iluminado, sin marcas ajenas; empareja exacto con `busAlimentador({ variante: 'alimentador' })`.
   - `estacionCorredor()`: estación elevada de corredor (`588 tris`, `4,8 × 14,11 × 4,2 m`, `minY = 0`), con andén a `0,90 m`, acceso escalonado con antepechos asentados a ras de suelo (`y = 0`), 2 bahías de puertas con señal luminosa, cubierta doble y tótem, sin marcas ajenas; empareja exacto con `busAlimentador({ variante: 'corredor' })`.
   - Todas las piezas son cajas cerradas compatibles con el render de una cara (`M‑16`) y fueron verificadas visualmente en WebGL con `THREE.FrontSide` junto a los buses con puertas abiertas.
2. **Guiones completos para los modos nuevos (sin alterar ninguna línea previa):**
   - `contenido/encicla/guion.json` (+18 líneas de **Gómez**, total 43): `encicla_tec_01..03` (Técnico), `encicla_bal_01..03` (Balance), `encicla_anf_01..03` (Anfitrión), `encicla_mec_01..03` (Mecánico), `encicla_bod_01..03` (Bodega) y `encicla_sup_01..03` (Supervisor).
   - `contenido/metro/guion.json` (+8 líneas de **Rosalba**, total 31): `metro_bus_01..04` (Buses alimentadores y corredor) y `metro_cab_01..04` (Metrocable · Arma la línea).
3. **Pruebas honestas (`pruebas/paradero-bus-3d.mjs`):** valida dimensiones, `minY >= 0`, normales, emisivos nocturnos, presupuesto de triángulos, IDs únicos y cero nombres de IA; `ronda-6dic-contenido.mjs`, `bus-alimentador-3d.mjs`, `comentarios-tragados.mjs`, `sintaxis-juego.mjs` y `traer-motor.mjs --comprobar` en verde.
