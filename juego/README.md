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
| Correr a pie | empujar la palanca a fondo o « » » | Mayúscula |
| Saltar (en el jetpack, 4 impulsos en el aire) | ⤒ | Espacio |
| Frenar / agacharse en la carrera | ■ | B |
| Cambiar de vehículo | ⚙ (garaje) | V |
| Seguir la ciclorruta (cuando estás en una; el botón espera 1 s después de pasar) | ➜ Seguir la ciclorruta | R |
| Girar e inclinar la cámara | arrastrar con un dedo; dos dedos acercan y giran | Q / E, rueda, + / − |
| Centrar la cámara | ◎ | C |
| Pausa | ❚❚ | P o Esc |

## Cómo está hecho

```text
juego/
├── index.html, estilos.css     la página y la interfaz (diseño G‑5 de Antigravity: botones ≥ 44 px, el centro libre)
├── src/
│   ├── motor.js                EL ÚNICO archivo que importa de motor/ (Three.js, la cámara y el bucle de la copia del motor)
│   ├── principal.js            el arranque y el bucle de paso fijo; window.RUN_CITY para las pruebas
│   ├── mundo.js                Orbe en 3D por sectores: relieve, vías, ciclovías, agua, puentes, edificios, hitos y decorado
│   ├── jugador.js              el repartidor en el mundo abierto (17 vehículos, colisiones, agua, puentes, salto)
│   ├── carrera.js              la carrera de Run Scooter sobre la ciclovía real (§ 6)
│   ├── coleccionables.js       páginas, páginas perdidas y pistas del Señor Lugares
│   ├── prologo.js              las misiones de la editora: los pasos de prologo.json; los nombres y objetivos de
│   │                           misiones-prologo.json, las notas de pistas-senor-lugares.json y las líneas de guion.json
│   ├── tema.js                 los tokens de interfaz de comun/ui/temas.json (G‑5) como variables CSS
│   ├── hud.js, sonido.js, guardado.js, texturas.js
│   └── provisional/            lo que el motor todavía no trae: entrada táctil, movimiento arcade (§ 12), cámara y bucle de respaldo
├── herramientas/               exportar el contenido de Run Scooter y el servidor local
└── pruebas/                    las pruebas honestas (node juego/pruebas/todo.mjs)
```

**Lo provisional** tiene la misma interfaz que su módulo del motor (o del PR de Codex) para cambiarlo en `motor.js` sin tocar el juego:

| Pieza | Provisional | La reemplaza |
|---|---|---|
| Bucle de paso fijo | `provisional/bucle.js` | `motor/src/nucleo/bucle.js` (ya está en motorcity; falta traerlo) |
| Movimiento arcade (§ 12) | `provisional/arcade.js` (`pasoArcade`, misma firma) | `motor/src/fisica/arcade.js` (PR #42 de Codex en motorcity) |
| Entrada táctil y teclado | `provisional/entrada.js` | `motor/src/entrada/` (Claude A) |
| Cámara de respaldo | `provisional/camara.js` (solo si el motor no trae cámara) | `motor/src/camara/` (Claude A, § 5) |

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
node juego/pruebas/todo.mjs                # contenido, modelos, sensación arcade, Orbe y el navegador
node juego/pruebas/todo.mjs --sin-navegador
node juego/pruebas/navegador.mjs capturas  # guarda las capturas a 412 × 860
```

La del navegador **juega de verdad**: oprime teclas y toca la pantalla, espera por el estado del juego (no por tiempo) y nunca teletransporta al jugador: para llegar a la ciclovía, un bot maneja con las flechas.
