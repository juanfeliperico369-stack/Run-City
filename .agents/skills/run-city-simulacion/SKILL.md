---
name: run-city-simulacion
description: Hacer o revisar la simulación de trenes y buses de El Metro 3D y Run City (el Maquinista con palanca de mando, frenado, puertas, horario y comodidad; los trenes que corren solos; los cables). Úsala al tocar juego/src/modos/maquinista.js, paseo-riel.js, trenes.js, cabinas.js o al crear el modo de los buses.
---
# Run City · la simulación (El Metro)

**La vibra:** lo que se maneja se maneja como de verdad: la palanca de mando, la aceleración, el frenado, las puertas, el horario y la comodidad de la gente (docs/RONDA-6DIC-NOCHE.md § 3). El premio es hacerlo bien, no hacerlo rápido.

## Dónde está
- `juego/src/modos/maquinista.js`: el turno de Maquinista, que extiende `PaseoRiel`.
  - Las muescas van de P4 a B5, con N en el medio y la emergencia.
  - Exporta `ACEL`, `FRENO`, `EMERGENCIA`, `RODAR` y `VMAX` (A y B a 80 km/h; T a 50 km/h).
  - El andén mide `ANDEN` = 15 m, y las puertas se demoran `PUERTAS_S` = 6 s.
  - Funciones: `acelDe`, `tiempoReferencia` y `notaParada`.
- `juego/src/paseo-riel.js` y `paseo-cable.js`: los paseos que llevan al pasajero solo. Comparten la ranura `paseo` de `principal.js` con el Maquinista y los Miradores.
- `juego/src/trenes.js`: los trenes que corren solos por `mundo.rieles`.
- `juego/src/cabinas.js`: las cabinas de los cables.

## La interfaz de la ranura `paseo`
- Campos: `activo`, `llegando` y `q.rumbo`.
- Métodos:
  - `paso(dt)`, `punto()` y `camara(cam)`;
  - `terminar()` y `cerrar()`;
  - `alTerminar` y `estado()`.
- Opcionales: `accion()`, `textoAccion` (el botón de acción) y `contemplativo` (esconde el GPS).
- Mientras `paseo.activo`, el bucle pone en cero la palanca del jugador. Por eso el Maquinista lee `entrada.leer()` por su cuenta.

## Reglas de diseño
1. **Números con fuente** (skill `motor-city-ciencia`):
   - una aceleración de servicio de ~1 m/s²;
   - un frenado de servicio de ~1 m/s² y la emergencia de ~1,3 m/s²;
   - el jerk se nota: un salto brusco de muesca baja la comodidad.
2. **La nota de cada parada:**
   - la precisión: los metros a la marca;
   - la puntualidad: los segundos contra `tiempoReferencia`;
   - la comodidad: los saltos y el ATP.
   Pasarse más de 15 m deja la estación sin servicio, y el turno sigue.
3. **El ATP** frena solo si se pasa de la velocidad máxima de la línea más 5 km/h.
4. **El turno corto:** 4 paradas, unos 7 minutos. La duración es una pregunta pendiente del autor.
5. **Al terminar:**
   - el jugador baja en la última estación con `saltar` (el mundo se carga primero con la barra);
   - cada parada servida cuenta como viaje de la edición (`edicion.registrarViaje`).
6. **El guardado:** los récords van en `BASE.edicionProg.modos.maquinista` de `guardado.js`.

## Pruebas honestas
- **Sin navegador** (`perspectivas-maquinista.mjs`): un conductor de prueba maneja un turno entero de la línea A solo con la palanca y el botón de acción. Sube a P4, frena con las B, para en la marca y abre y cierra las puertas.
- **En el navegador** (`miradores-maquinista.mjs`): la flecha arriba es la palanca, y ▼ y ✕ son los botones del tablero.

## Lo que queda
- **Los buses (Al volante, Metroplús y alimentadores):** Codex trae las rutas al mundo; después, el modo sobre la misma ranura.
- **Un día de operación:** de las 4:30 a. m. a las 11 p. m., con el horario de los trenes.
- **El Puesto de Control:** las agujas, en un panel 2D.
