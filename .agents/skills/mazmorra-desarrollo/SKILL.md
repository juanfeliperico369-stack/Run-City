---
name: mazmorra-desarrollo
description: Trabajar en Mazmorra Final (repositorio mazmorra), el roguelite dibujado a mano donde la mazmorra se sube. Úsala para agregar o corregir pisos, enemigos, jefes, cartas, mundos, textos, el editor, la barra, el guardado o las versiones de Android y computador. También sirve de guía para generar niveles con salida garantizada, dibujar a mano por código o hacer un bot que pruebe un juego.
---
# Mazmorra Final

Lee `docs/RELEVO.md` y `docs/PLAN-VIVO.md` antes de cambiar algo. Mapa de archivos: `docs/BIBLIA.md`, «Por dentro».

## Cómo está armado
Los archivos de `src/` se pegan en el orden de `ORDEN` (`tools/build.mjs`) y comparten un solo ámbito: sin `import` ni `export`, y ningún nombre global repetido. `base`, `datos`, `niveles` y `juego` corren sin navegador; así los prueba `pruebas/rapida.mjs`.

## Recetas
- **Enemigo:** entrada en `ENEMIGOS` (una cifra), su `ia` en `pasoEnemigo`, su figura en `FIG` con el mismo `id`, y la cifra en `en` del mundo.
- **Carta:** `CARTAS` (costo, nivel, piso), su caso en `jugarCarta`, su dibujo `ca_<id>` en `iconos.js`, su clave en `00-claves.js` y su texto en los nueve idiomas.
- **Casilla:** agrégala **al final** de `LETRAS`; cambiar el orden daña todos los códigos compartidos. Luego `SOLIDO`/`PASA_BFS`, `paso`, `pintar` y `pintaCas`.
- **Mapa a mano:** una entrada en `MAPAS`, con un `S`, un `X` y filas del mismo largo. La prueba dice si tiene salida.
- **Texto:** la clave en `CLAVES` y la cadena en la **misma posición** en los nueve archivos, separada con `|`.
- **Dato guardado:** campo nuevo en `PARTIDA_NUEVA`; `sanear` lo completa en partidas viejas. Límites en `limpiarPartida`.
- **Figura:** función en `FIG`, espacio de −1 a 1, con `forma`, `trazo` y `punto`. El borde blanco sale solo.

## Trampas conocidas
- `J.cambio` se borra en cada paso. Quien corra varios pasos por cuadro debe copiarlo a `J.cambio2`, o los muros no se redibujan.
- `efectos(J)` vacía `J.fx`: lee los avisos antes de llamarla.
- `J.bolsa` es oro ya guardado que el portal puede gastar; al terminar se suma lo que quede.
- El generador mide con llaves y botones, pero no con enemigos: un piso con salida puede ser injusto.
- `idioma()` rellena con español lo que falte: un texto sin traducir no da error en pantalla. La prueba sí lo avisa.

## Comprobar
`npm run construir && npm run prueba`. Si tocaste el generador, `npm run prueba:todo`. Si tocaste pantallas, `npm run prueba:navegador`.

## Lo que no se negocia
Un HTML, sin internet. Todo peligro avisa con forma y color. Botones de 48 px. Nada con ventaja se vende. La muerte, con el cuidado que pide `docs/HISTORIA.md`.
