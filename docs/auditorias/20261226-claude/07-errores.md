# Errores — 6/10 (confianza media)

| Prueba | Resultado |
|---|---|
| Girar el teléfono (simulado) | Bien, se reacomoda |
| Partida dañada | Abre una partida nueva **sin avisar** y la sobrescribe |
| Dos pestañas | La que guarda de último borra lo de la otra (probado) |
| Espacio lleno | Por código, avisa «No se pudo guardar»; no lo provoqué |
| Pérdida del contexto gráfico y salir de la app | Por código, guarda y pausa; no lo provoqué |
| Raíz del sitio con `?mundo=` o `?idioma=` | Los pierde al redirigir (`index.html`) |
| Navegador sin WebGL2 | Muestra los requisitos, bien |

**No probado:** perder la señal, doble toque, cambiar idioma a mitad de diálogo, recargar a mitad de misión, cambiar el reloj, Firefox, Safari, control de juego, pantalla táctil real.

**Repetir la partida dañada:** abrir `/juego/`, en la consola `localStorage.setItem('runcity.v1.orbe-ii','{roto')` y recargar. Al recargar se ve la partida en cero y el dato anterior ya no está.

**Repetir las dos pestañas:** jugar en A; en B cambiar las páginas guardadas; volver a A y ocultarla. A escribe su estado encima.

**Propuesta:** guardar una copia anterior, avisar si no se pudo leer, y botones de exportar e importar partida.
