# Run City · el juego (Claude B)

La primera escena jugable de **Orbe**, la isla de EMSAY (plan § 4.0 y § 10, fases F1 y F2): caminar, correr y rodar en los **17 vehículos de Run Scooter** por una ciudad diseñada, con la cámara del motor, las páginas de revista, las páginas perdidas, las pistas del Señor Lugares, el prólogo de la editora de EMSAY y la primera **carrera sobre la ciclovía real**.

## Jugar en el computador o en el celular

```sh
node juego/herramientas/servidor.mjs        # desde la raíz de Run-City
# abre http://localhost:8080/juego/   (la vitrina de modelos: /juego/vitrina.html)
```

En el celular: misma red y `http://<ip-del-computador>:8080/juego/`, o el enlace de GitHub Pages cuando se publique (plan § 3).

| Acción | Celular | Teclado |
|---|---|---|
| Moverse (relativo a la cámara) | palanca abajo a la izquierda (fija o flotante) | W A S D o flechas |
| **Manejo «Avanza solo»** (Ajustes → Manejo, como los arcades de persecución; ver `docs/referencias/pako-2.md`) | se avanza solo; tocar la mitad izquierda o derecha gira; las dos a la vez frenan (en la carrera, cambia de carril) | A / D o ← / → giran; S, ↓ o B frenan |
| Manejo «Manubrio» (el esquema del motor) | la palanca de lado gira y hacia arriba acelera; hacia abajo frena | igual, con W A S D |
| Correr a pie | empujar la palanca a fondo o « » » | Mayúscula |
| Saltar (en el jetpack, 4 impulsos en el aire) | ⤒ | Espacio |
| Frenar / agacharse en la carrera | ■ | B |
| Cambiar de vehículo | ⚙ (garaje) | V |
| **Avance automático** (avanza solo; la palanca dirige; al apagarlo frena solo) | ⏩ | F |
| **Perspectiva de la cámara**: Maqueta (vista de pájaro, al empezar), Justa y Rumbo cercano | 🎥 | K |
| **Modo Postal** (sin interfaz, la cámara a mano) | ❚❚ → Modo postal | — |
| **Racha editorial** (modo agregado: recoger, entregar, mejora, asegurar o encadenar) | «Racha» en la portada | — |
| Seguir la ciclorruta (cuando estás en una; el botón espera 1 s después de pasar) | ➜ Seguir la ciclorruta | R |
| Girar e inclinar la cámara | arrastrar con un dedo; dos dedos acercan y giran | Q / E, rueda, + / − |
| Centrar la cámara | ◎ | C |
| Pausa | ❚❚ | P o Esc |

**Con un mando** (Gamepad API, mapeo estándar): palanca izquierda para moverse, derecha para la cámara; A salta, B corre, X garaje, Y perspectiva, RB avance automático, LB o gatillo izquierdo frenan, gatillo derecho acelera (en manubrio), Start pausa y el clic de la palanca derecha centra.

**A gusto (Ajustes):**
- el manejo: libre, manubrio o avanza solo;
- la palanca: fija o flotante, con su tamaño y su opacidad;
- el modo zurdo;
- el tamaño de la interfaz: compacta, normal, grande o muy grande (nunca menos de 44 px por botón);
- la sensibilidad de la cámara e invertir su giro;
- la perspectiva al empezar;
- el avance automático al subir a un vehículo;
- el sonido, menos movimiento y la calidad.

## Cómo está hecho

```text
juego/
├── index.html, estilos.css     la página y la interfaz (diseño G‑5 de Antigravity: botones ≥ 44 px, el centro libre)
├── src/
│   ├── motor.js                EL ÚNICO archivo que importa de motor/ (Three.js, la cámara y el bucle de la copia del motor)
│   ├── principal.js            el arranque y el bucle de paso fijo; window.RUN_CITY para las pruebas
│   ├── mundo.js                Orbe en 3D por sectores: relieve, vías, ciclovías, agua, puentes, edificios, hitos y decorado
│   │                           (los edificios, por bandas: comun/modelos/arquitectura.js; los detalles solo de cerca)
│   ├── jugador.js              el repartidor en el mundo abierto (17 vehículos, colisiones, agua, puentes, salto)
│   ├── carrera.js              la carrera de Run Scooter sobre la ciclovía real (§ 6)
│   ├── coleccionables.js       páginas, páginas perdidas y pistas del Señor Lugares
│   ├── prologo.js              las misiones de la editora: los pasos de prologo.json; los nombres y objetivos de
│   │                           misiones-prologo.json, las notas de pistas-senor-lugares.json y las líneas de guion.json
│   ├── tema.js                 los tokens de interfaz de comun/ui/temas.json (G‑5) como variables CSS
│   ├── camara-seccion5.js      la cámara única del § 5 del motor con la interfaz del juego (sector ↔ escena) y sus perspectivas
│   ├── racha.js                la Racha editorial (modo agregado; contenido/run-city/racha-editorial.json)
│   ├── ambiente.js             el día y la noche (24 min), el tiempo (nublado, llovizna y neblina), la luna, las estrellas,
│   │                           las luces de verdad de noche (3 faroles y la farola del vehículo) y la lluvia
│   ├── vida.js                 las palomas que vuelan, las gaviotas de la costa y las partículas con rebote (papelitos y polvo)
│   ├── hud.js, sonido.js, guardado.js, texturas.js
│   └── provisional/            la entrada táctil (hasta pasar a Controles del motor) y los respaldos por si la copia
│                               del motor no trae su pieza: movimiento arcade (§ 12), cámara y bucle
├── herramientas/               exportar el contenido de Run Scooter y el servidor local
└── pruebas/                    las pruebas honestas (node juego/pruebas/todo.mjs)
```

**Del motor y provisional.** `juego/src/motor.js` lee `motor/VERSION.json` y usa del motor lo que la copia trae (la prueba del navegador comprueba que así sea):

| Pieza | Hoy (motor `5f9ee75`) | Respaldo si la copia no la trae |
|---|---|---|
| Bucle de paso fijo | `motor/src/nucleo/bucle.js` | `provisional/bucle.js` |
| Movimiento arcade (§ 12) | `pasoArcade` de `motor/src/fisica/arcade.js`; el juego le da como tope la velocidad actual para que, al soltar «correr» o al salir de una bajada, la velocidad baje suave | `provisional/arcade.js` (misma firma) |
| Cámara única (§ 5 y la persecución del § 6) | `Camara` de `motor/src/camara/camara.js`, por medio de `camara-seccion5.js` (traduce el sector, con el norte en −z, a la escena del motor y le da los edificios como obstáculos) | `CamaraCenitalInteligente` o `provisional/camara.js` |
| Entrada táctil y teclado | `provisional/entrada.js` (el siguiente paso: `Controles` del motor) | — |

## Una sola fuente para cada cosa

| Qué | De dónde sale |
|---|---|
| Los colores, el tamaño de los botones y las líneas de los diálogos | `comun/ui/temas.json` (G‑5 de Antigravity); `estilos.css` trae los mismos valores de respaldo |
| El nombre y el objetivo de cada misión | `contenido/run-city/misiones-prologo.json` (Antigravity) |
| Las notas de las 7 pistas del Señor Lugares | `contenido/run-city/pistas-senor-lugares.json` (Antigravity) y las líneas de su escena en `guion.json` |
| Los pasos jugables, el inicio y los premios (en Orbe, solo páginas) | `contenido/run-city/prologo.json` (Claude B) |
| La isla | `mundo/orbe/ciudad/` (Claude B) |

**El arranque** es al pie de la cruz del Kilómetro Cero, con la bicicleta antigua de Don Gustavo, mirando a la sede de EMSAY. Alrededor están la glorieta con flores, árboles y faroles, la Plaza de la Rotativa con su fuente, sus bancas y el quiosco de revistas, y la explanada de EMSAY con materas, buzón y banderas (revisión G‑7, H‑2.3). Lo que tapa al jugador (edificios, hitos y el arco del puente) queda a 0,28 de opacidad.

## Pruebas

```sh
node juego/pruebas/todo.mjs                # contenido, modelos, arquitectura (2264 edificios), sensación arcade, Orbe y el navegador
node juego/pruebas/todo.mjs --sin-navegador
node juego/pruebas/navegador.mjs capturas  # guarda las capturas a 412 × 860
```

La del navegador **juega de verdad**: oprime teclas y toca la pantalla, espera por el estado del juego (no por tiempo) y nunca teletransporta al jugador: para llegar a la ciclovía, un bot maneja con las flechas.
