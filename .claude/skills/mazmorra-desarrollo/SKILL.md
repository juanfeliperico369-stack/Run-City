---
name: mazmorra-desarrollo
description: Trabajar en Mazmorra Final (repositorio mazmorra), el juego de acción de mundo abierto donde la mazmorra se sube. Úsala para agregar o corregir pisos, enemigos, jefes, cartas, mundos, personajes, escenas, el valle, textos, el editor, la barra, el guardado o las versiones de Android y computador. También sirve de guía para generar niveles con salida garantizada, hacer pixel art por código o hacer un bot que pruebe un juego.
---
# Mazmorra Final

Lee `docs/RELEVO.md` y `docs/PLAN-VIVO.md` antes de cambiar algo. Mapa de archivos: `docs/BIBLIA.md`, «Por dentro».

## Cómo está armado
Los archivos de `src/` se pegan en el orden de `ORDEN` (`tools/build.mjs`) y comparten un solo ámbito: sin `import` ni `export`, y ningún nombre global repetido. `base`, `datos`, `forja`, `aldea`, `crear`, `niveles`, `juego`, `accion`, `guerra`, `ronda` y `mundo` corren sin navegador; así los prueba `pruebas/rapida.mjs`.

## Recetas
- **Enemigo:** entrada en `ENEMIGOS` (una cifra), su `ia` en `pasoEnemigo`, su figura con `fiera(id, …)` en `src/fiera.js` (poses en `docs/ARTE.md`, «Las criaturas»), y la cifra en `en` del mundo.
- **Carta:** `CARTAS` (costo, nivel, piso), su caso en `jugarCarta`, su dibujo `ca_<id>` en `FIG` (`pixel.js`), su clave en `00-claves.js` y su texto en los nueve idiomas.
- **Casilla:** agrégala **al final** de `LETRAS`; cambiar el orden daña todos los códigos compartidos. Luego `SOLIDO`/`PASA_BFS`, `paso`, `pintar` y `pintaCas`.
- **Mapa a mano:** una entrada en `MAPAS`, con un `S`, un `X` y filas del mismo largo. La prueba dice si tiene salida.
- **Texto:** la clave en `CLAVES` y la cadena en la **misma posición** en los nueve archivos, separada con `|`.
- **Dato guardado:** campo nuevo en `PARTIDA_NUEVA`; `sanear` lo completa en partidas viejas. Límites en `limpiarPartida`.
- **Luz:** `docs/LUZ.md`. Lo que brilla se pinta también en la capa `V.em` (`rec(…, true)` o color con `*`). Una casilla con efecto propio se marca en `luzMapa`.
- **Figura:** `FIG.id = [ancho, alto, (q, pose) => …]` en `pixel.js`, a 16 puntos por casilla. Sombra y borde salen solos (`docs/ARTE.md`). Nada de trazo infantil.
- **Arma:** `ARMAS` (sus propiedades están comentadas ahí), su dibujo en `FARMA` y su nombre `ar_<id>` en los nueve idiomas.
- **Persona:** `HEROES`, su ficha en `FICHA` (`retrato.js`; de ahí salen rostro y cuerpo en los tres dibujos), su habilidad en `habilidad`, la segunda en `especial`, la definitiva en `definitiva` y sus textos `he_`, `h2_` y `hu_`.
- **Escena:** `escena(mundo, título, [{ q: quién, g: gesto, t: texto }], luego, decisión)` en `modos.js`.
- **Un solo juego:** no se agregan modos a la portada. Lo nuevo entra por el valle: puertas (`PUERTAZ`), grietas (`GRIETAS`, `esGrieta`) o zonas. `valle()` es la vuelta desde cualquier pantalla y `rumbo()` la flecha.
- **Zona del valle:** `src/mundo.js`. Lo que se usa lleva `hace` (`puerta`, `grieta`, `vecino`, `tablon`, `fuego`, `objeto`, `eco`, `carta`, `gente`) y su pantalla está en `hace()`. El sitio de cada zona en el mapa sale de `XYZ`: no calcules vecinos con restos ni divisiones, usa `vecina()`. Las zonas 0–29 no cambian de número. Un clima solo del valle (10 páramo, 11 costa) va al final de `MUNDOS` y de cada arreglo por mundo (`NATIVOS`, `LUGAR`, `ACENTO`, `RESTOS`, `MATA`, `ETALONAJE`, `MATERIAL`, `AIRE`, `CIELOS`, `TEMAS`, `FAUNA`).
- **Vida antes de la pelea y montura:** `enCalma` y `pasoMula` en `src/mundo.js`; solo corren en el valle.
- **Arma forjada:** `src/forja.js`; el código `z`+cuerpo, motor, alma, remate, temple. Agrega opciones **al final** de cada lista; el orden vive en los guardados. Muestra nombres con `nomArma(id)`, nunca con `T('ar_'+id)`.
- **Objeto del banco:** `src/crear.js`; código `o`+molde+tres ingredientes en orden. También se agrega al final.
- **Aldea y frentes:** reglas en `aldea.js` y `guerra.js` (sin navegador), dibujos en `vapor.js`, pantallas en `brasa.js`. En la aldea nadie muere. Al limpiar enemigos en una prueba, respeta `e.amigo`: la bandera también es una entidad.
- **Botón en pantalla:** `pieza_({ k: tecla, n: nombre, ico, hace, dice, arrastra })` en `src/reloj.js` y su sitio con `reparte`. La espera se pinta con `espera_`. Siempre con `dice`: mantener oprimido lo explica.
- **La ronda:** `src/ronda.js` se copia en `sw.js`; si cambia una cuenta, cambia también `android/.../Ronda.java`. `T('ro…')` con `{n}` se pide como `T(k, '{n}')`.
- **Animal manso:** `src/fauna.js`; solo visual, sin efecto en el juego.
- **Eco de otra historia:** `ECOS`, su figura `eco<n>` y su texto. Antes, las cinco reglas de `docs/PUENTE.md`.
- **Movimiento:** `CORRE`, `ANDA`, `TAJO` y `SALTO_` en `src/cuerpo.js`, en grados. `postura(velocidad, recorrido, t, libre)` elige el cuadro; la numeración de poses está comentada ahí. La prueba revisa que el pie toque el piso y no patine.
- **Híbrido:** `src/hibrido.js` y `docs/HIBRIDO.md`. Volumen = el mundo y su gente; tinta (`tinta`, `trazo`, `pincelada`) = el gesto; línea vectorial (`roseton`) = lo construido; píxel (`deshace`) = lo que se olvida; texto (estelas, `dicta`, `leeEstela`) = el informe. Una técnica nueva entra solo si cumple esa regla y recibe la luz del piso.
- **Esencia y reacción:** `ESENCIAS`, `HEROES[id].es` y `REACCION` en `datos.js`; `marca` y `reacciona` en `juego.js`. Plato: `PLATOS` y `cocina()`.
- **Santuario:** `SANTZ` y `CIRIOS` en `src/mundo.js`. **Enemigo de un piso del mundo:** `NATIVOS`. **Música:** `TEMAS` en `src/musica.js`; `npm run musica` la graba y la mide.
- **Forma:** `FORMA` es `rpg` (a escala) o `arc` (compacta); la fija `arrancar`. Las cajas de golpe no cambian con la forma.

## Trampas conocidas
- Al cargar, un archivo solo puede usar lo que ya pasó en `ORDEN`: `vapor.js` corre antes que `sonido.js` y no puede tocar `SON`.
- `J.cambio` se borra en cada paso. Quien corra varios pasos por cuadro debe copiarlo a `J.cambio2`, o los muros no se redibujan.
- `efectos(J)` vacía `J.fx`: lee los avisos antes de llamarla.
- `J.bolsa` es oro ya guardado que el portal puede gastar; al terminar se suma lo que quede.
- El generador mide con llaves y botones, pero no con enemigos: un piso con salida puede ser injusto.
- `idioma()` rellena con español lo que falte: un texto sin traducir no da error en pantalla. La prueba sí lo avisa.

- Todos los archivos comparten ámbito: un parámetro con el nombre de una función global la tapa (pasó con `forma`).
- `a` (árbol) es solo del valle: tampoco va en `LETRAS`.
- `C` es una casilla dinámica: las rejas de una sala cerrada. No va en `LETRAS` ni en los códigos.
- Para dibujar a una persona con su ropa: `llevaTxt(luce(id))`; para su retrato: `cara_(vestido(id, luce(id).traje))`. Un traje nuevo va en `COSMETICOS.traje`, `TRAJES` y el final de `ad` en los nueve idiomas.
- Si cambias daño, vida, niveles, cartas o jefes, corre `npm run prueba:campana` (medio minuto): debe terminar los cien pisos, y cada jefe durar entre 20 y 60 segundos.
- El arte es claroscuro de fantasía: valle claro, Mazmorra en penumbra gris, marcos oscuros con piezas claras. Las reglas de color están en `docs/ARTE.md`; una pieza clara redefine `--tinta`, `--gris` y `--oro`.
- La letra Pixelify unía «fi» y se leía mal: con letras de píxeles, ligaduras apagadas.

## Comprobar
`npm run construir && npm run prueba`. Si tocaste el generador, `npm run prueba:todo`. Si tocaste pantallas, `npm run prueba:navegador`.

## Lo que no se negocia
Un HTML, sin internet. Todo peligro avisa con forma y color. Botones de 48 px. Nada con ventaja se vende. La muerte, con el cuidado que pide `docs/HISTORIA.md`.
