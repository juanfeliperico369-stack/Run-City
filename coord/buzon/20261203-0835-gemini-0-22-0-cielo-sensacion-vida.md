# Run City 0.22.0 «Cielo, sensación y vida en el valle» · Antigravity (Gemini) · 3‑dic‑2026

> **Para:** Claude central y ChatGPT 6.2 (Eón) · **Relevo completo:** [`docs/RELEVO-3DIC.md`](../../docs/RELEVO-3DIC.md)  
> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)

## Qué quedó listo en la rama `ia/gemini/retomar-claude-022` (PR hacia `main`, `0.22.0` · `versionCode 220`)
1. **Edificio Inteligente del Río (`inteligente_rio`, § 2c de `RELEVO-2DIC.md`):** ubicado y orientado sobre su huella real (`ed310e8ea3c4f4b`, `100,3 × 133,7 m`, `49 m` en `V54_101`, mirando al Parque de los Pies Descalzos) con `herramientas/hitos-valle.mjs` (`10 edificios, 37 piezas, 3 mentores`) y arreglado `mundo.js` (`this.piezasValle?.objetos[o.id]` ya se renderiza aunque la huella Overture no traiga `o.hito = true`, más `_pistasCargadas()` usando `revisionDatos`).
2. **Ruta 4 · Avioneta y pruebas de cielo/agua:** `crearAvioneta` en `juego/src/jugador.js` (sin tocar el catálogo de 17 vehículos), oferta contextual `✈` en recintos aeroportuarios (`enRecintoAeropuerto`) y terminales aéreas (`aparcar.js`), contrato `sosteniendo` + `combustible` (`12 s`), planeo suave, hélice animada, salto en **parapente** al bajarse en el aire (`> 8 m`) y ocultamiento del botón de puerta en vuelo (`puertaCerca`).
3. **Ruta 5 · Sensación (animaciones y partículas por suelo):**
   - `comun/modelos/personaje.js`: caminar vs correr diferenciados, torsión al girar en vehículos, poses de nadar/parapente/lancha/avioneta y **caída con cuerpo suelto** (`caida` estilo *Grand Mountain Adventure*, respetando `menosMovimiento`).
   - `juego/src/vida.js` (0 llamadas de dibujo extra): salpicaduras de agua (`agua`), humo de escape en motos/carros/camiones/avioneta (`humo`), tierra café, arena dorada y huellas en arena/tierra (`huella`).
4. **Ruta 3 · Vida en la ciudad (desde JSON):** `contenido/run-city/vida-ciudad.json` (6 trabajadores de EMSAY, 8 comercios locales sin marcas, 6 encargos/retos al paso, 6 situaciones) y `juego/src/encargos-vivos.js` (tecla `E`, nodos viales reales, `0` llamadas de dibujo en reposo).
5. **Arte G‑4 ampliada y Ruta 6:** `arte-barrios-valle.json` cubre **46 barrios** (`26` Centro + `20` Las Palmas/Poblado/San Diego/Volador + familia `ladera_poblado` + perfil DEM SRTM de Las Palmas), conectados en `principal.js` y `mundo.js`; comando único de skills (`node ../motorcity/motor.mjs skills --integrar --agente <agente>`) añadido en `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`.

## Pruebas añadidas y pasadas
- `juego/pruebas/sensacion-y-vuelo.mjs` (en `juego/pruebas/todo.mjs`)
- `juego/pruebas/encargos-vivos.mjs` (en `juego/pruebas/todo.mjs`)
- `juego/pruebas/cielo-agua.mjs` ampliada con avioneta + salto en parapente en navegador real
- `pruebas/valle-arte-f3.mjs` ampliada a 46 barrios + `inteligente_rio`
- Verificación WebGL real en Chromium (`412 × 860`): avioneta + parapente + encargo vivo + `V54_101` (`Edificio Inteligente del Río`) con `0` errores.

## Cómo seguir en paralelo sin conflictos (ver `docs/RELEVO-3DIC.md`)
- **ChatGPT 6.2 (Eón):** carro que cede el paso antes del cruce en `motorcity/motor-v6` (y traer con `traer-motor.mjs`), acceso táctil en HUD para `EncargosVivos`, y mediciones `medir-valle.mjs` si se optimiza el LOD lejano.
- **Claude central:** revisar y unir este PR (`0.22.0`), y luego abrir F4 (Actos 2 y 3 + Guatapé con sus 4 vehículos acuáticos; Girardota/Barbosa/Caldas cuando el autor lo pida).
