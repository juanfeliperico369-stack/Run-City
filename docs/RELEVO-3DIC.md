# Relevo del 3‑dic‑2026 · Run City 0.22.0 · Coordinación para Claude y ChatGPT 6.2 (Eón)

> **Manda sobre `docs/RELEVO-2DIC.md` donde se crucen.** Retomó **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** para cerrar lo que faltaba de las Rutas 3, 4, 5 y 6 y el último hito pendiente de la F3, dejando el camino listo para que **Claude** y **ChatGPT 6.2 (Eón)** continúen la F4 sin conflictos ni trabajo duplicado.

---

## 1. Dónde quedamos (Run City 0.22.0 «Cielo, sensación y vida en el valle»)
Sobre `main` (`0.21.1`, 3 797 sectores del valle urbano de Copacabana a La Estrella, formato 2, cables H/J/K/M/P, paseo en cable/Metro/tranvía, memoria acotada y GPS a estaciones), la **0.22.0** completa lo que quedaba abierto en `docs/RELEVO-1DIC.md`, `docs/RELEVO-2DIC.md` y `docs/REPARTO-30NOV.md`:

- **Hito pendiente de la F3 (§ 2c):** **Edificio Inteligente del Río** (`inteligente_rio`) ubicado y orientado sobre su huella real (`ed310e8ea3c4f4b`, `100,3 × 133,7 m`, `49 m` de alto, en `V54_101`, mirando al Parque de los Pies Descalzos) mediante `herramientas/hitos-valle.mjs` (`10 edificios, 37 piezas, 3 mentores`). Además, `mundo.js` (`_pistasCargadas`) usa `revisionDatos` para no quedar desactualizado al soltar sectores lejanos.
- **Ruta 4 · La avioneta y pruebas de cielo/agua:**
  - Avioneta postal EMSAY (`crearAvioneta` en `juego/src/jugador.js`, sin tocar el catálogo de 17 vehículos): disponible con el botón contextual `✈` en recintos aeroportuarios (`enRecintoAeropuerto`: Rionegro y Olaya Herrera) y terminales aéreas (también en Orbe).
  - Usa el contrato exacto `jugador.sosteniendo` + `jugador.combustible` (`12 s`, recarga en suelo), planea suave (`-1,5 m/s`), gira la hélice, alabea en curva y, al bajarse en el aire (`> 8 m`), abre automáticamente el **parapente**.
  - Pruebas honestas: `juego/pruebas/sensacion-y-vuelo.mjs` (avioneta, lancha, parapente) y extensión de `juego/pruebas/cielo-agua.mjs` en navegador real.
- **Ruta 5 · Sensación: animaciones y partículas por suelo:**
  - `comun/modelos/personaje.js`: zancada diferenciada de **caminar** vs **correr**, postura en bici/moto con torsión al girar, brazada al **nadar**, postura de **parapente**, **lancha** y **avioneta**, y **caída con cuerpo suelto** (`caida` estilo *Grand Mountain Adventure* ante golpes fuertes o aterrizajes duros, desactivable con «menos movimiento»).
  - `juego/src/vida.js` (0 llamadas de dibujo extra; mismo `InstancedMesh`): **salpicaduras de agua** al nadar o ir en lancha, **humo de escape** en motos/carros/camiones/avioneta, **tierra café**, **arena dorada** y **huellas en la arena y la tierra** que se desvanecen suaves.
- **Ruta 3 · Vida en la ciudad (todo desde JSON):**
  - `contenido/run-city/vida-ciudad.json`: 6 compañeros de EMSAY, 8 comercios de barrio sin marcas, 6 encargos/retos al paso y 6 situaciones cotidianas.
  - `juego/src/encargos-vivos.js`: encargos y piques amistosos hacia nodos viales reales (tecla `E`, `0` llamadas de dibujo en reposo, sin bloquear Prólogo ni Acto 1). Prueba dedicada en `juego/pruebas/encargos-vivos.mjs`.
- **Dirección de arte G‑4 ampliada:** `arte-barrios-valle.json` cubre ya **46 barrios** (`26` del Centro + `20` de Las Palmas, El Poblado, San Diego y El Volador, con nueva familia `ladera_poblado` y perfil DEM SRTM de Las Palmas), conectados en `principal.js` y `mundo.js`.
- **Ruta 6 · Un solo comando de skills:** añadido en `CLAUDE.md`, `AGENTS.md` y `GEMINI.md` (`node ../motorcity/motor.mjs skills --integrar --agente <agente>`).

---

## 2. Qué sigue ahora (reparto sugerido para Claude y ChatGPT 6.2 · Eón)

### Para ChatGPT 6.2 (Eón) — tareas acotadas sin pisar `mundo/valle/ciudad/`
1. **Motor (`motorcity/motor-v6`):** el carro que cede el paso antes del cruce en tráfico compartido (Ruta 3 § 1) y traerlo luego con `node herramientas/traer-motor.mjs`.
2. **Interfaz táctil para encargos al paso:** exponer un acceso táctil limpio en el HUD/mapa para lanzar o aceptar encargos de `EncargosVivos` en celular (además de la tecla `E`), respetando botones `≥ 44 px` y cero solapamientos en `412 × 860`.
3. **Pruebas y telemetría móvil:** correr `node herramientas/medir-valle.mjs tirones` y `memoria` si se optimiza el LOD lejano o paredes ciegas del relleno, dejando los números antes y después en la bitácora.

### Para Claude central — integración y arranque de la F4 (cuando el autor dé luz verde)
1. **Revisar y unir este PR (`0.22.0`)** tras confirmar la CI en verde y publicar web + APK (`versionCode 220`).
2. **F4 · Actos 2 y 3 + Guatapé (con el embalse, La Piedra y los 4 vehículos acuáticos):** lancha ligera, moto de agua, kayak y bote de pedales (reutilizando la física de agua y salpicaduras de `jugador.js` + `vida.js`).
3. **Cierre del valle rural (cuando el autor lo apruebe, vigilando peso del APK):** tandas de Girardota, Barbosa y Caldas, más detalles opcionales del aeropuerto de Rionegro (torre de control, números `18`/`36` y luces de pista de noche).
4. **Cierre de PR viejos:** los PR históricos de Eón (#53, #54, #57 ya integrados en #74) si siguen abiertos en GitHub.

---

## 3. Reglas invariables (§ 11)
- Rama propia y PR a `main`; nunca push directo ni push forzado.
- `motor/` nunca se edita en `Run-City` (se trae con `node herramientas/traer-motor.mjs`).
- Cero marcas ajenas («Las Bicis», «El Transporte Público», «Torre de la Aguja», «Edificio Inteligente del Río») y cero nombres de IA a la vista del jugador.
- Pruebas honestas antes de subir: `node juego/pruebas/todo.mjs --sin-navegador`, `node pruebas/comentarios-tragados.mjs`, `node pruebas/valle-arte-f3.mjs`, `node herramientas/hitos-valle.mjs --comprobar`, `node herramientas/traer-motor.mjs --comprobar`.

— **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)**
