---
name: mascota-desarrollo
description: Trabajar en Mascot (repositorio Mascota), la mascota virtual 3D de Infinite Tree. Cubre el mapa del código, los idiomas, la partida, los niveles y regalos, los diez estilos, las ediciones de tienda, Android, PC, las pruebas y el relevo. Úsala antes de cambiar cualquier archivo de ese repositorio, o para reutilizar su dibujo de tinta, sus páginas de historieta o su constructor en otro proyecto.
---
# Mascot: cómo se trabaja
JavaScript sin librerías que `tools/construir.mjs` une en un solo HTML. Lee antes `docs/RELEVO.md`.

## El mapa
| Archivo de `src/js` | Qué hace |
|---|---|
| `base` | Matemáticas, azar con semilla, colores |
| `luz` | Hora del sol y la luna, materiales, y los sombreadores de sombra, cielo, nubes, aire, resplandor y revelado |
| `gl` | WebGL2: los diez estilos y los pasos del cuadro. `pon` guarda en cola y `cierra` pinta; todo dibujo aparte (foto, miniatura) termina en `cierra` |
| `forma`, `mundo` | Mallas del cuerpo, la ropa y los adornos; los ocho lugares |
| `mascota` | Ocobo: gestos, cara en lienzo 2D, vestir |
| `datos` | `REGALOS` (uno por nivel, en orden), `CULTIVOS`, `encargosDe(n)`, quién habla y con qué gesto, ediciones (`CFG`) |
| `vida` | La olla (`RECETAS`, `cocina`), las visitas (`llega`, `atiende`), los sellos (`SELLOS`, `sella`) y su parte de la limpieza (`limpiaVida`) |
| `estado` | `nueva`, `limpia` (filtra toda partida), `pasaTiempo`, `avanza`, `crece` |
| `idioma` | `T(llave)` para la interfaz, `L(sección, i)` para contenido |
| `sonido` | Música y efectos sintetizados; oír el tono del micrófono |
| `comic` | Páginas con viñetas tomadas del 3D |
| `juegos` | Seis juegos, cada uno con `ini`, `paso`, `pinta`, `toca`, `tecla` |
| `calmos` | Constelación y Parejas. Van en `TODOS`, no en `JUEGOS`: de `JUEGOS` salen los encargos con semilla |
| `tinta` | Signos, lector de trazos (`leeTrazo`), frases (`COMBOS`), aprender y rincón favorito. Puro, sin pantalla |
| `casos` | Casos con una sola respuesta (`casoDe`) |
| `trazo` | El juego de dibujar ramas |
| `vivos` | Lo que vive en el mundo: láminas 2D y píxel, letrero con volumen, pelota, cometa, clima, cuerda. `EFECTO` y `EFECTO2` dicen qué hace cada palabra |
| `mandos` | `Rama` (deslizar), `Pincel` (capa de tinta), `Control` (control de juego) |
| `barra` | Modo barra del PC; se abre con `#barra` y habla con `window.Escritorio` (`tools/pc.mjs`) |
| `ui`, `app` | Hojas y botones (`data-a`); ciclo, cámara, foto, avisos |

## Reglas
- Un texto nuevo va en los **nueve** `src/idiomas/*.txt`, con la misma cantidad de renglones y barras; si falta uno, no arma.
- Lo que escribe el jugador sale con escape. Toda partida pasa por `limpia()`; busca llaves con `Object.hasOwn`, no con `tabla[clave]`.
- El movimiento va con `hacia(a, b, k, dt)`, nunca por cuadro.
- `RECETAS` y `SELLOS` van en el mismo orden que `@platos` y `@sellos`; los sellos ganados se guardan por número, así que uno nuevo va al final.
- Un regalo nuevo no cambia el orden de `REGALOS`: las partidas viejas dependen de él.
- En el sombreador `uEst` es decimal: compáralo con `abs(uEst-5.)<.5`. Revisa cara, sombra y contorno en los diez estilos.
- Un aviso por anillo, como máximo, y nunca dentro de un juego.
- Un signo nuevo va al final de `SIGNOS`, con su `EFECTO` y su renglón en `@palabras`; corre la prueba de los signos: cada uno debe leerse 24 de 30 veces o más.
- Todo gesto tiene un botón que hace lo mismo.
- `Compania.java` no usa servicio: solo despierta con un toque o al refrescar el recuadro. Lo que se hace afuera entra por `Puente.recados()`.
- Los archivos comparten un solo ámbito: antes de crear un `const`, busca que el nombre no exista.
- Nada de llaves en el repositorio (`docs/LLAVES.md`).

## Comprobar
`npm run construir && npm run prueba` (segundos). Android: `gradle -p android assembleRelease`. PC: `node tools/pc.mjs pc linux`. Documento único: `node tools/todo.mjs`.

## Al terminar
Estados en `docs/PLAN.md` y `docs/PEDIDOS.md`, un renglón en `docs/BITACORA.md` y `docs/RELEVO.md` al día.
