---
name: run-city-arcade
description: Hacer o revisar un modo arcade de EnCicla 3D o de Run City (llegar a tiempo, contrarreloj, combos, récords) con la vibra del juego - todo responde al instante con un golpe, un sonido y una cifra, y las partidas duran de 1 a 4 minutos. Úsala al tocar juego/src/modos/encicla-arcade.js, la racha, la carrera o al crear un modo nuevo de EnCicla.
---
# Run City · los modos arcade (EnCicla)

**La vibra** (docs/RONDA-6DIC-NOCHE.md § 3): todo responde al instante con un golpe, un sonido y una cifra. Hay rachas, combos y récords. Las partidas duran de 1 a 4 minutos, y siempre hay una más. Nada se siente lento (R10 del plan).

## Dónde está
- `juego/src/modos/encicla-arcade.js`: Préstamo, Bajada de Las Palmas y Apoyo, sobre un mismo motor de «llegar a tiempo». Exporta las reglas (`PRESTAMO`, `PALMAS`, `APOYO`) y las funciones puras que prueba `juego/pruebas/encicla-arcade.mjs`.
- `contenido/encicla/bajada-palmas.json`: el camino de la bajada. Lo escribe `node herramientas/bajada-palmas.mjs` y lo comprueba `--comprobar`. Nunca se calcula una ruta larga en el celular: el GPS tarda unos 165 ms por ruta en Node, y más en un teléfono.
- Las estaciones: las 126 del original en `contenido/run-city/hitos-valle.json` (modelo `estacion_bicis`). Las zonas están en `contenido/encicla/estaciones-originales.json`.
- En `principal.js`: `abrirArcade`, `iniciarArcade` y `cerrarArcade`, el botón `p-arcade` de la portada y `z-arcade`/`z-arcade-fin` en la pausa.

## Reglas de diseño
1. **Respuesta inmediata:**
   - el HUD del modo aparece al empezar (`_hud(e)` en `iniciar`);
   - las Hojas llegan a la billetera en el momento, con `vida.estallido`;
   - el aviso lleva la cifra («✓ ¡Renovado! ×2 · +34 ❦»).
2. **Sonidos que ya existen** (`sonido.tocar`):
   - `deliver`: llegar;
   - `combo`: encadenar;
   - `coin`: un control (sube de tono si se repite en menos de 0,6 s);
   - `warn`: poco tiempo;
   - `crash`: perder;
   - `rank`: récord;
   - `gift`: completar;
   - `zone`: empezar;
   - `click` y `lane`: la cuenta y el «¡Ya!».
3. **Relojes:**
   - siempre con `plazo(s)` de `tiempo.js` («Sin prisa» los duplica);
   - un reloj en curso se apunta con `alCambiarPlazo`;
   - el reloj cuenta `dtJuego`, que no corre con la pausa.
4. **Los tiempos salen de medir, no de adivinar:**
   - la ruta por las calles mide 1,37 veces la línea recta (la mediana de 40 pares de estaciones);
   - la bici va a 11 m/s en plano;
   - `jugador.extraVel` multiplica la velocidad. Ningún vehículo de tierra pasa de 13,5 m/s; por encima, el choque con las paredes no está probado, así que el empujón de la bajada es moderado (×1,35).
5. **La partida corta:**
   - 4 préstamos;
   - un tramo de unos 3 km;
   - 3 estaciones por turno.
   Lo que dura más se parte en tramos y se guarda el avance (el Apoyo completa la zona en varios turnos).
6. **Las balizas:**
   - un aro de pie que gira y una columna de luz con `fog: false`, que se ve de lejos;
   - la altura sale del relieve del JSON hasta que carga el sector;
   - en la bajada solo se ven el control que sigue y el de después.
7. **El modo aislado:**
   - mientras corre, el botón de acción no ofrece el Metro, los mentores ni la carrera;
   - no se baja de la bici;
   - los saludos callan;
   - el GPS queda bloqueado, pero se ve;
   - la portada lo termina.
8. **El guardado:** todo récord nuevo va en `BASE.edicionProg.modos` de `guardado.js`. Si no, la mezcla lo borra al cargar. Lo prueba el ida y vuelta de la prueba.

## Pruebas honestas
- **Sin navegador:** un ciclista de prueba rueda en línea recta a una velocidad de verdad, con pasos de 0,1 s; el reloj corre con el mismo tiempo. Se prueban el combo, las amonestaciones, la suspensión, la medalla, el tiempo agotado, «Sin prisa» y el guardado.
- **En el navegador** (`encicla-arcade-navegador.mjs`):
  - se maneja con las flechas en el manejo «manubrio» (la flecha derecha sube el rumbo);
  - el ciclista sigue la vía con un punto unos 30 m adelante, como quien mira la línea del GPS (apuntar en línea recta al aro lo estrella contra los edificios del Alto);
  - se espera por el estado, nunca por tiempo.

## Lo que queda (siguientes rondas)
- El modo Técnico, sobre el Apoyo, con estaciones dañadas.
- Las novedades del día: la lluvia, el día sin carro y el partido.
- Las líneas de Gómez para los modos (`encicla_pre_*`, `encicla_pal_*` y `encicla_apo_*`), que le tocan a Antigravity.
