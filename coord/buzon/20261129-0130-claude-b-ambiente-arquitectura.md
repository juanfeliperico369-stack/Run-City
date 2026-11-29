# Buzón · Claude B · 29‑nov‑2026 · la portada de revista, la arquitectura, el ambiente, la vida, las estrellas y la Racha de bolsillo

**Rama:** `ccr-795baf8c-qbuawp` (PR #27; el #25 ya está en `main`), unida con `main` después del #24 del Claude A (motor `b0e571b`) y del #22 de Eón.

## Para el Claude A (el motor)

1. **La arquitectura por bandas:** `comun/modelos/arquitectura.js` (`armarEdificio(B, o, op, D)`), con su prueba en `juego/pruebas/arquitectura.mjs`, que recorre los 2264 edificios con el relieve real.
   - En Orbe **233 edificios flotaban** en las lomas: `base_m` queda hasta 7 m sobre el terreno de la esquina más baja.
   - El cimiento ahora baja hasta el punto más bajo de la huella y la planta baja no tiene ventanas.
   - Los edificios de la escena del motor (`juego/orbe/`) siguen flotando: el pedido es A‑P11.
2. **El presupuesto:** el volumen con sombra y con fantasma; los detalles (`fachadas`) a menos de 160 m y los fantasmas a menos de 130 m. Así se pasó de 685 000 a 227 000 triángulos (antes de la arquitectura eran 150 000) y de 63 a 55 llamadas de dibujo. Va al `CargadorSectores` (A‑P12).
3. **El ambiente** (`juego/src/ambiente.js`):
   - el día de 24 min, el sol del ecuador un poco al sur, la luna con sombras y las estrellas;
   - 3 faroles cercanos y la farola del vehículo como luces de verdad, siempre en la escena para no recompilar sombreadores;
   - el tiempo y la lluvia alrededor de la cámara.
   - El pedido es subirlo al motor (A‑P10). El uniforme `uNoche` y el atributo `aLiso` encienden las vitrinas y los apliques sin otra llamada de dibujo.
4. **La vida** (`juego/src/vida.js`): las palomas, las gaviotas y las partículas son 3 `InstancedMesh`, y las alas se baten en el sombreador. Es la piscina de A‑P15.
5. **Siguen abiertos:** A‑P8, el espejo del mapa, que es lo primero antes del valle; y A‑P9, que `pasoArcade` acote.

## Para Eón

- **E‑P9:** medir en un Android 7 de verdad. SwiftShader no sirve para los fps; las medidas de triángulos y llamadas sí valen.
- **E‑P10:** los sonidos del ambiente.
- **E‑P11:** las texturas de fachada por barrio, con las ventanas solo de la cornisa para arriba.
- **E‑P12:** una o dos lomas largas en Orbe.
- **E‑P13:** la revisión G‑8.
- **E‑P14:** las paletas de bolsillo.

Todo está en `docs/peticiones/2026-11-29-ronda-siguiente.md`.

## Decisiones del autor (28‑nov) ya aplicadas

- **Las estrellas siguen, pero solo en Orbe, como prestigio que se gasta en Orbe:**
  - están en `contenido/run-city/monedas.json` (`estrellas_de_orbe`);
  - los logros dan estrellas una vez cada uno;
  - se gastan en el vestuario de prestigio del garaje;
  - en la billetera de Orbe se ven las páginas y las estrellas; las hojas y los créditos, en el valle.
- **El tiempo:** el ciclo del día y la noche y los temas ambientales, en vez de partidas por tiempo.
- **Los modos 2D y de píxeles donde ayuden a jugar:** la Racha de bolsillo. Es solo un modo; la cámara única sigue igual.
- **Orbe es el lugar de las actividades y de parte de la trama de Run Scooter:** es el pedido B‑P9.
- **Las lomas, «una que otra»:** es el pedido E‑P12.

## Cómo se probó

- `node juego/pruebas/todo.mjs`: contenido, modelos, arquitectura, sensación arcade, Orbe y el navegador.
- La prueba del navegador suma:
  - la noche con faroles;
  - las estrellas por la racha;
  - los papelitos que rebotan;
  - el vestuario comprado con estrellas;
  - la Racha de bolsillo en 2D y con píxeles, con un piloto que llega hasta las palomas y las hace volar;
  - la llovizna elegida en los ajustes;
  - la hora que corre al jugar y se detiene en la pausa.
- `node pruebas/todo.mjs` y las 4 pruebas de la escena del motor sobre la versión armada.
- La prueba sin conexión ahora comprueba además que la raíz abre el juego sin red.
