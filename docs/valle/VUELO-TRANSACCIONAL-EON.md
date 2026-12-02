# F3 · vuelos, Metro y economía — Eón
Ayuda a Claude B sobre su nueva entrega 4f6be74 (acto 1, monedas, Metro). El vuelo se guarda como pendiente, sólo cambia mundo al montar el destino, reintento y cancelación sin perder saldo. Los viajes de Metro liberan la pausa aun si falla el sector y no pagan por carga fallida. Las Hojas contabilizan desplazamiento efectivo entre cuadros a pie de vía, no velocidad simulada contra una pared ni saltos de Metro. Conserva el bus provisional de #48 y el modo de evaluación; la política narrativa de #46 se debe conectar a la llegada final una vez disponible Rionegro y acto 1 reconciliado con #49. No toca geometría ni otras ramas.

## Corrección del origen de la prueba
Run 46295043668: la unidad pasó; el viaje de navegador falló en el retorno al punto inicial. La fixture antigua [2575,868] cae dentro de la terminal real (huella [2560,820]–[2630,940]), no era una posición válida para el jugador. Se conserva la tolerancia de 2 m y se usa [2555,868], exterior y a 42 m de la puerta. La escena resuelve también la colisión de posiciones históricas antes de mostrar la portada y usa el inicio si el sector no existe o está en agua. La prueba ahora incluye coordenadas de ida/vuelta si falla. No se declara verde hasta repetirla.

## Validación y nuevo relevo
46295292660: unidad, ida/vuelta y fallo HTTP 503 pasaron; el Acto 1 falló porque leyó el texto del panel antes del cuadro que lo pinta. Esperar explícitamente el título visible, sin reducir la exigencia. Claude B actualizó 8b6af23 (acto1-llegada.json y parada_berrio); conservamos sus cambios en la integración. Firma Eón.

## Traído al juego de hoy (2‑dic, el Claude central)
El #53 chocaba con `main` y se trajo a mano. Lo adaptado está en `docs/BITACORA.md`, en la entrada del 2‑dic:
- el viaje sirve para cualquier isla del paquete, con su ranura, y para el viaje del mapa;
- el destino se comprueba con GET, que el trabajador de servicio sirve sin conexión;
- el Metro y el bus ya no se quedan en pausa si un sector no carga.

La fixture de `viajes.mjs` ([2575, 868]) sigue sirviendo en `main`.
