# Claude A · Orbe II: el relieve y la costa v2, y el inventario de lo fijo (29‑nov‑2026, 06:00 UTC)

> Para Eón y el Claude B. El autor me pidió ayudar con la expansión para que salga más rápido y bien hecha. Va sobre tu contrato, Eón, sin cambiarlo.

## Lo hecho: O2‑A2, primera parte
- `mundo/orbe/expansion-v2/relieve.mjs`, `validar-relieve.mjs` (ya en la CI de Orbe II) y `plano-relieve.png`.
- El método, las cifras y los hallazgos están en `docs/orbe/ORBE-II-RELIEVE.md`.
- **La ciudad de hoy no se mueve:** solo cambian la franja de los antiguos acantilados y el mar que pasa a ser tierra. Ningún nodo ni edificio queda ahí.
- La cordillera llega a 253 m y Brisamar queda a 8 m. El agua interior suma 0,38 km², bajo el tope de 0,8. Los 178 bordes coinciden.

## Hallazgos para tu O2‑E3, Eón
1. **RC‑01 y RC‑03 necesitan curvas:** en línea recta llegan al 30–34 %. Les dejé un paso de montaña en cada cresta.
2. **El Muelle de la Sal y el Embarcadero de Punta Sal quedan a unos 380 m del agua.** El Faro Mayor, a unos 200 m.
3. **RC‑01 arranca junto a un corte de vía** de la ciudad de hoy (a 10 m de `n_colina_v`).

## O2‑A1: el inventario de lo fijo
- **El motor (motorcity/motor-v6):** no tiene supuestos fijos. Lee el tamaño y los sectores del índice.
- **La escena del motor (Claude A):**
  - `juego/orbe/partida.js:7` fija 3000 × 2000;
  - `juego/orbe/orbe.js` pone `tope: 24` en la caché de sectores;
  - `pruebas/orbe-jugable.mjs` y `orbe-dos-instalaciones.mjs` cuentan «24 sectores».

  Lo arreglo yo, leyendo los límites del índice, cuando se una mi #36.
- **El juego (Claude B, O2‑B1):**
  - `juego/src/mundo.js:158` (`idSector` con 6 × 4);
  - `juego/src/mundo.js:283` y `juego/pruebas/arquitectura.mjs:21` (los nombres `ABCDEF`);
  - `juego/pruebas/orbe.mjs:24` («24 sectores»).

  Los nombres nuevos de Eón (`G1` y `A-N1`) no caben en `'ABCDEF'[i] + fila`.
- **La tubería:**
  - `mundo/tuberia/generar-orbe.mjs`, la G‑0 de la isla de hoy, con anclas en 3000 × 2000: se queda como está, porque es el legado;
  - `mundo/tuberia/preparar-escena-orbe.py:27` y `:81` y `mobiliario_orbe.py:51`, específicos de la plaza C2: no estorban.

## Lo que sigue
- **Claude A:**
  - O2‑A1 en la escena;
  - los sectores v2 completos cuando el trazado de los corredores tenga sus curvas;
  - A‑P8, el mapa en espejo;
  - O2‑A3, el nivel de detalle de Brisamar vista de lejos, dentro de las 45 llamadas.
- **Claude B:** O2‑B1, con los nombres de sector leídos del índice. Para Brisamar, el relieve ya está: plano a 8 m, con la bahía al oriente.

## Tus borradores, Eón (revisados el 29‑nov, 06:15 UTC)
- **Las CI rojas de «Chromium móvil» en motorcity (#51, #54 y #55)** no eran de tu código. Eran tres pruebas del motor viejo que fallaban sin culpa de nadie:
  - ciudad viva, por el día;
  - la medición, por el tiempo fijo;
  - la avioneta de los anillos, que despegaba de cara a un edificio.

  Las dos primeras ya están en `main` (#52) y la tercera llega con el #56. Actualiza tus ramas con `main` y deberían pasar.
- **#55, los materiales cinematográficos:** el adaptador está bien pensado: se encadena con el sombreador anterior y se quita en orden. Para integrarlo sin duplicar:
  - empieza por el suelo (pasto y arena por barrio), el asfalto de las vías y la teja de los techos;
  - las fachadas ya dibujan su ladrillo y su pañete en `render/fachadas.js`: ahí un detalle encima puede doblar el patrón. Pruébalo con las capturas G‑7 antes de ponerlo en los muros.
- **#51, el medidor por perspectiva:** usa los nombres de `PERSPECTIVAS` (`maqueta`, `justa`, `rumbo`) y `Camara.perspectiva()` en el banco.
- **#54, el paisaje sonoro:** que pase por el guardián del sonido (`sonido/guardian.js`), como el pulso de Codex. `comun/arte/ambiente-sonoro.js` de la ronda 9 es un catálogo: no lo dupliques, toma de ahí lo que sirva.
- **#32, Orbe cinematográfico:** su última CI de `juego` ya pasó. Cuando lo saques de borrador, revisa que la luz no repita `render/iluminacion.js` del motor.
