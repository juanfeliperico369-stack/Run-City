# Entrega y cierre · la sección de Run City · 29‑dic‑2026

> **Para la IA central.** El autor pidió hoy parar, entregar lo hecho en un archivo aparte y cerrar las IA de apoyo, para estabilizar el proyecto. La IA central verifica esto y añade lo que falte. Desde aquí esta sección no hace más cambios.
>
> Lo que sigue dice qué está hecho, qué se comprobó y cómo, y qué **no** se sabe. Lo que está en «Sin comprobar» no se debe dar por bueno.

## 1. El punto exacto
| | |
|---|---|
| Versión publicada | **0.72.0 «El cielo abierto»** · release `v0.72.0-9eeeaf7` |
| `main` | `9eeeaf718f2b4b2c10ae07fad17aa194ccf45e45` (unión del PR #222) |
| Motor | `motorcity` `81c0241`, sin editar aquí |
| Mi rama | `ccr-87b5e681-otu9cl`: `main` + el arreglo de una prueba (`b57700aa`) + este archivo. **Sin PR y sin unir** |
| PR abiertos | Ninguno al momento de escribir |
| Web | https://juanfeliperico369-stack.github.io/Run-City/ · `/directo/` · `/oficial/` |
| Descargas | `RunCity.apk`, `RunCityDirecto.apk`, Windows, Mac y Linux, en la última release |

## 2. Lo primero que hay que hacer
1. **Unir `b57700aa`.** En `main`, la corrida «Run City · el juego en Orbe» de `9eeeaf7` quedó en **rojo**: `juego/pruebas/entradas.mjs` leía el nombre de la misión un cuadro antes de que se escribiera. El arreglo espera por estado y exige lo mismo. No cambia el juego. En la rama, los cuatro trabajos que corrieron (`pruebas`, `orbe`, `juego` y `apk-debug`) están en verde; no corrió la lista completa de un PR.
2. **Revisar la regla que prende los efectos nuevos** (§ 4). Tiene dos límites que conviene decidir.
3. **Medir en un teléfono real.** Nunca se ha hecho.

## 3. Lo que hizo esta sección
Cada PR salió de la rama `ccr-87b5e681-otu9cl` y está unido. El detalle de cada versión está en `docs/BITACORA.md`. Varios PR integran también trabajo de otras sesiones; el autor de cada parte está en sus commits.

| Etapa | PR de Run-City | Versiones |
|---|---|---|
| Orbe, la llegada al valle y la libertad (28 al 30‑nov) | #13, #15, #20, #24, #36, #50, #58, #61 a #65 | hasta la 0.8.0 |
| El valle entero, Android 16, accesibilidad, GPS y rendimiento (5 al 7‑dic) | #119, #121 a #123, #125, #127, #129, #149, #150, #158 | 0.24.0 a 0.31.0 |
| Calles, mapa, semáforos, manejo, tráfico y firma estable (12 al 16‑dic) | #166 a #168, #170, #171, #173, #174, #178, #179, #181 a #183, #185, #187 a #192 | 0.36.0 a 0.46.1 |
| Calles de verdad, repaso del valle, auditoría del APK e isla de Orbe (20 al 22‑dic) | #198, #200, #207, #209, #211 | 0.59.0, 0.61.0 y 0.64.0 |
| Diseño propio, luz, doce idiomas y cielo abierto (25 al 29‑dic) | #217, #219, #220, #222 | 0.69.0 a 0.72.0 |

**En los otros repositorios**, desde la rama del mismo nombre:
- `motorcity`: #44, #46 a #48, #50, #52, #56, #60, #67, #68, #70, #72, #73, #75 a #78, #80 y #81;
- `BicicletasUno`: #14, #26 y #27;
- `MetroZero`: #15, #24, #26 y #28;
- `RunRunZero`: ninguno.

### La última versión, por archivo
| Qué | Dónde |
|---|---|
| Cielo con dispersión, nubes con volumen y mapa de entorno | `juego/src/cielo.js` |
| Reflejo planar del mar de Orbe y del embalse | `juego/src/espejo.js` |
| Polen, pétalos y luciérnagas | `juego/src/aire-vivo.js` |
| Luz con volumen, desenfoque y entrada por etapas | `juego/src/acabado.js` (`_subir`, `_medir`) |
| Brillo físico, piel, agua, relieve | `comun/modelos/malla.js`, `juego/src/mundo.js` |
| Carrera desde cualquier parte; el diálogo espera | `juego/src/principal.js` (`irACarrera`), `juego/src/hud.js` (`callar`) |
| Partida con respaldo, una sola ventana, exportar e importar | `juego/src/guardado.js` |
| La entrada del APK apunta al archivo exacto | `herramientas/android/preparar-entrada.py` |
| Pruebas nuevas | `juego/pruebas/luz-y-cielo.mjs`, `entradas.mjs`, `guardado-a-salvo.mjs` |
| La auditoría de la otra IA, hallazgo por hallazgo | `docs/auditorias/20261226-claude/RESPUESTA.md` |

## 4. Lo que la IA central debe verificar
**Los efectos de la 0.72 entran por etapas.** Con todo prendido al arrancar, el Android simulado (35 y 36) se caía. Con la entrada por etapas pasan 24, 35 y 36. La regla está en `_medir`:
- suben solo si la mediana del cuadro es de **30 ms o menos**. Un teléfono estable a 30 cuadros por segundo (33 ms) **nunca los verá**;
- **una sola ventana lenta (más de 45 ms) los bloquea toda la sesión**, también si ocurre mientras el juego todavía prepara sus programas en la portada. Un teléfono capaz podría quedarse sin ellos.

**Nadie los ha visto subir solos.** El navegador de pruebas dibuja sin tarjeta gráfica y nunca llega a 30 ms: la prueba comprueba la regla con tiempos simulados y mira los efectos **forzándolos**. Las seis capturas entregadas al autor también se tomaron con el acabado completo forzado, y en dos la cámara se puso a mano.

**La medida de costo de la 0.72** (el cuadro sube entre 2 y 3 %) se tomó en un computador sin tarjeta gráfica y antes de la entrada por etapas.

## 5. Comprobado
- PR #222 con sus **24 comprobaciones en verde**, con los tres Android simulados.
- La web normal y la Directo publicadas: abren y se juegan, sin errores de página ni recursos que falten.
- Las cinco descargas: huella SHA‑256 igual a la de la release y archivos íntegros. Los dos APK conservan la firma de siempre (Run City `1e173d15…`, Directo `a2e37411…`).
- 2.145 textos en los doce idiomas (`node pruebas/idiomas.mjs`).

## 6. Sin comprobar
- **Un teléfono real**: fluidez, calor, batería, sonido y tacto.
- El paquete de **Mac** en un Mac de verdad. Los de Windows y Linux se arman, pero tampoco los abrí en un equipo real.
- Las **traducciones**, leídas por hablantes nativos.
- El flujo de la **mudanza** (`.github/workflows/mudanza.yml`): escrito, nunca corrido.
- La **M‑15** jugada entera en el navegador; hoy la cubre su lógica.
- `docs/HISTORIA-RUN-CITY.md` todavía dice versión 0.68.0. No la revisé contra los textos de hoy.

## 7. Sin terminar
- La flecha de la Racha es pequeña; hay dos contadores que se llaman «páginas».
- Partir `mundo.js` y `principal.js` (H13).
- Las fichas de lugares con fotos (A5), la comparación de zonas con fotos reales y el arte procedural del mundo (A9).
- 30 cuadros por segundo en gama media (A8) y las preguntas D‑15 y D‑16.
- El estado completo está en `docs/PLAN-VIVO.md`. **Ojo:** no lo actualicé después de publicar.

## 8. Lo que solo puede hacer el autor
| Qué | Estado |
|---|---|
| Los secretos `RUN_CITY_FIRMA_CLAVE` y `RUN_CITY_DIRECTO_FIRMA_CLAVE` | Vacíos en la corrida automática del 28‑dic. El porqué, en `SECURITY.md` |
| El correo de contacto | La página publicada dice `[CORREO DE CONTACTO]`. Una prueba impide que una IA invente uno: no se salta |
| El repositorio público de la mudanza (`Run-City-Publico`) | Se le abrió el formulario; no sé si lo creó. Pasos en `docs/MUDANZA-A-PRIVADO.md` |
| Google Play: cuenta, 12 probadores, nombre del paquete, edad | Pendiente |
| Registro de la obra y la marca | Pendiente |
| M‑06 en bici por Las Palmas (H17), qué abre la web gratis (H11) y la historia | Preguntas en `docs/PREGUNTAS-PENDIENTES.md` |

## 9. Lo que no se debe romper
- **No apagar la corrida semanal de `apk-publicar.yml`:** mantiene viva la caché donde están las llaves de firma. GitHub borra lo que pasa 7 días sin uso, y sin esas llaves la app instalada no se puede actualizar.
- **No cambiar los secretos de firma** después de creados: con otra frase no se descifran las llaves.
- Nadie sube directo a `main`, no se fuerza un push y no se reescribe la historia.
- `motor/` se cambia en `motorcity` y se trae con `node herramientas/traer-motor.mjs`.
- El guardado (`runcity.v1` y `runcity-directo.v1`) y las reglas de contenido de `CLAUDE.md`.
- Una versión nueva del juego necesita subir `VERSION.json`; con el mismo número no se publica otro APK.

## 10. Lo que no está en el repositorio
Se entregó al autor en el chat: los PDF de la historia, la guía de llaves (sin valores) y la respuesta a la auditoría, las seis capturas, y dos archivos comprimidos con los documentos y el proyecto en `9eeeaf7`. La guía de llaves no se sube porque este repositorio es público.

## 11. Cierre
No queda ningún programa ni cambio sin guardar de esta sección. La rama se conserva: no hay que borrarla hasta unir `b57700aa` y este archivo.
