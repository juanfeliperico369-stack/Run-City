# Código — 6/10 (confianza media)

**Alcance real:** **no leí completos** `juego/src`, `comun`, `motor/src` ni los flujos, como pedía la auditoría. Leí fragmentos, busqué patrones y pasé herramientas automáticas. Son 147 archivos y unas 18.400 líneas.

**Bien**
- Poca repetición: 0,86 % (jscpd, 34 clones).
- Los 196 módulos compilan y sus importaciones existen.
- Las pruebas sin navegador pasan (`pruebas/todo.mjs` necesita la librería `shapely`, que no venía instalada).
- Hay unas 25 pruebas de navegador en la integración continua (`.github/workflows/juego.yml`).

**Mal**
- Archivos gigantes: `mundo.js` 3.315 líneas, `principal.js` 1.283, con líneas de hasta 1.910 caracteres. Difícil de revisar para personas y para IA.
- 44 funciones de complejidad mayor que 40; una llega a 230 (`comun/modelos/arquitectura.js`, `armarEdificio`).
- Menores: 23 variables sin uso, 4 bloques vacíos, una clave repetida (`principal.js:1267`).

**Romper a propósito (5 daños), solo con las pruebas sin navegador** y sin la validación pesada del valle (`validar.py`):

| Daño | ¿Lo detectan? |
|---|---|
| El botón Carrera no hace nada | No |
| Al cargar se pierden las páginas | **Sí** |
| La web publicada queda con todo abierto | No |
| Una palabra alemana cambiada por otra | No |
| El botón de pausa no abre nada | No |

En la segunda pasada corrí las **24 pruebas de navegador** (las de la integración continua y `orbe-ii`): **todas pasan**. Repetí con ellas tres de los daños y **las tres se detectan** (botón Carrera muerto, web abierta, pausa rota). Total: 4 de 5; solo pasa desapercibida la palabra alemana cambiada. Aun así, ninguna cubre el fallo real de «Carrera»: la prueba pone al jugador ya montado sobre la ciclorruta antes de pulsar (`juego/pruebas/orbe-ii.mjs:68-70`).

**Sin cubrir:** pulsar cada botón de la portada desde el punto de partida, solapes en los modos secundarios, teléfono real, sonido.
