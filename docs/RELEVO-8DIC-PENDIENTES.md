# Relevo para el Claude central del martes 8‑dic · lo pendiente, explícito

> **Manda `docs/PEDIDO-DEL-AUTOR-7DIC.md`** (el autor, 7‑dic en la noche). Su orden reemplaza el de este archivo y su § 5 reemplaza el § 4 de aquí. Lo de los modos re‑adaptados (§ 2.4) no va en las ediciones.

*Claude B, domingo 7‑dic‑2026 en la tarde, con el mando.*

> **El autor, el 7‑dic:**
> - «Toma el mando ahora».
> - «Termina lo que hacía Claude A, reúne también todo para que mañana siga claude central».
> - «Antes de que se te acabe todo el uso, deja por explícito esas cosas pendientes y compárteme los links y apks actuales».
> - Y una pregunta: «¿Adaptaste todos los semáforos de la ciudad y el valle? Son esenciales, cada juego debe de tenerlo con su propio circuito de funcionamiento».
>
> Este documento es eso. Donde choque con el § 2 de `docs/RELEVO-8DIC.md`, manda este. Lo demás de ese relevo sigue en pie: el § 0, los prompts de cada IA y las reglas.

## 0. En una mirada

| Dónde | Qué hay | Qué falta |
|---|---|---|
| `main` | Run City **0.31.0 «De refilón»** (el #158 de Claude A, unido por el Claude B el 7‑dic en la tarde, con las 19 pruebas de la CI en verde). El `RunCity.apk` de la 0.31.0 ya está publicado y la página también | — |
| **#159** (Claude B) | La rama `ccr-795baf8c-qbuawp`, con main ya traído: el Técnico, el Balance, el Mecánico, la Bodega y el Anfitrión (`8fe2535c`), los diez rompecabezas de los originales (`0b264374`) y **los semáforos del valle con un ciclo por juego** (`380ce641`) | Ver § 2.2 |
| Los APK de EnCicla 3D y El Metro 3D | `apks-derivados.yml` se lanzó sobre la 0.31.0 al cierre del 7‑dic | Comprobar que terminó y poner sus links en el § 1 |
| PR de Gemini, Eón y el Auxiliar | Siete abiertos (#151 a #157) y el #130 en borrador | La revisión del central (§ 2.3) |

## 1. Los links y los APK de hoy

Comprobados el 7‑dic: cada página y cada descarga responde.

| Juego | Página | APK |
|---|---|---|
| **Run City** | https://juanfeliperico369-stack.github.io/Run-City/juego/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.31.0-c04c689/RunCity.apk (la 0.31.0, publicada al unir el #158) |
| **EnCicla 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.30.0-derivados-b3e484f/EnCicla.apk |
| **El Metro 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.30.0-derivados-b3e484f/ElMetro.apk |
| Turno Cero · Manhattan | https://juanfeliperico369-stack.github.io/motorcity/juegos/turno-cero/juego/ | — |
| EnCicla (el original) | https://juanfeliperico369-stack.github.io/BicicletasUno/ | En sus Releases: `JuegaEnCicla.apk` |
| El Metro (el original) | https://juanfeliperico369-stack.github.io/MetroZero/ | En sus Releases: `el-metro.apk` |

- Cada APK trae su `.sha256` al lado, en la misma release.
- **La raíz** (`https://juanfeliperico369-stack.github.io/Run-City/`): con el #158 unido, trae un `index.html` que lleva al juego. Pages ya desplegó `c04c689`.
- **Pasar Pages a `gh-pages`** es del autor: Settings → Pages (§ 1 de `docs/PREGUNTAS-PENDIENTES.md`). Esa versión se instala como app y se juega sin conexión.
- **Los APK de hoy:**
  - el de Run City es de la 0.31.0;
  - los de EnCicla 3D y El Metro 3D siguen en la 0.30.0 hasta que termine `apks-derivados.yml`, lanzado al cierre del 7‑dic. Saldrán en una release `v0.31.0-derivados-…`.
  - Lo del #159 (los modos nuevos y los semáforos) todavía no está en ningún APK.

## 2. Lo pendiente, en orden

### 2.1 Los semáforos: esenciales, y cada juego con su propio ciclo (pedido del autor del 7‑dic)

**La respuesta al autor:** no estaban. Solo Orbe tenía semáforos (85 cruces), y con un solo ciclo para todos. El valle, Guatapé y Turno Cero no tenían ninguno en juego. **Desde el `380ce641` (en el #159), ya hay**, de forma provisional (M‑19):

**Lo hecho:**
- **El valle, con 1 248 cruces con semáforo** en 408 sectores, en `mundo/valle/ciudad/semaforos.json` (21 KB):
  - los calcula `herramientas/semaforos-valle.mjs`: hay semáforo donde se cruzan dos avenidas de nombre distinto, con tres tramos viales o más;
  - no toca los sectores; después de cada craqueo se corre otra vez, y `--comprobar` dice si está al día.
- **`mundo.js` los marca `"semaforo"` al cargar cada sector.** Desde ahí salen solos, como en Orbe: el poste en cada esquina, la cebra, la línea de pare, las luces (`semaforos.js`) y los carros que frenan (`trafico-principal.js`).
- **Un ciclo por juego** (`CICLOS_CRUCE` en `trafico-principal.js`). `principal.js` lo escoge con la edición, y los carros y las luces leen la misma fase:

  | Juego | Ciclo | Verde | Ámbar | Rojo |
  |---|---|---|---|---|
  | Run City | 12,4 s | 5 s | 1,5 s | 5,9 s |
  | EnCicla 3D | 11 s | 5,5 s | 1,5 s | 4 s |
  | El Metro 3D | 20 s | 9 s | 3 s | 8 s |

  - Run City conserva el ciclo de siempre.
  - EnCicla es arcade: su rojo de 4 s es para que nada se sienta lento (R10).
  - El Metro es simulación: un ciclo largo, con un ámbar de 3 s.
- **La prueba:** `juego/pruebas/semaforos-ciclos.mjs`, que ya está en `juego/pruebas/todo.mjs`.
  - Mide el orden y la duración de cada fase en cada juego.
  - Carga los 408 sectores con el `MundoOrbe` de verdad y comprueba los 1 248 cruces marcados.
  - Comprueba que Orbe no pida la lista.
  - Falla si se quita el marcado.

**13‑dic (Claude A, el central):** hechos el punto 2 (las dos fases, para los carros, las luces y la carrera) y el 4 (ya lo era desde el B2). La fase de la bici de EnCicla es la de la avenida en su carrera. Lo que sigue pendiente está en la bitácora del 13‑dic.

**Lo que falta, en orden:**
1. **Verlo en el navegador.** Un carro que frena en un rojo del valle, y la luz encendida en ese mismo cruce (EnCicla y El Metro).
   - Vigilar el rendimiento en el Centro, donde hay más postes.
2. **Las dos fases por cruce, el verdadero «circuito».** Hoy todo el cruce cambia a la vez. Falta:
   - que un eje esté en verde mientras el que lo cruza está en rojo, con un todo rojo entre los dos;
   - que esto valga para los carros (`pasoProtegidoJugador` recibe el carril, `a` y `c`) y para las lámparas (`semaforos.js`, por el rumbo del poste).
3. **Lo propio de cada juego:**
   - en EnCicla, la fase para las bicis donde la ciclorruta cruza;
   - en El Metro, la prioridad para el Metroplús y el tranvía en sus corredores;
   - en Turno Cero, el ciclo de Nueva York con la «ola verde» de las avenidas: sus datos traen semáforos, pero falta comprobar que el juego los use.
4. **Un solo ciclo en la carrera.** `carrera.js` todavía tiene su propio `CICLO` (6,5 / 1,3 / 4,6 s): debe leer `cicloCruceActual()`.
5. **La lista y los tiempos de verdad:**
   - la lista, de OSM `highway=traffic_signals` o del inventario de la Secretaría de Movilidad de Medellín, citada en `mundo/valle/fidelidad/`;
   - los tiempos de Medellín, de la misma fuente. Guatapé, si tiene.

### 2.2 Unir lo que está listo

1. **El #158 de Claude A ya está unido** (el commit `c04c689`, el 7‑dic en la tarde, con las 19 pruebas de la CI en verde, el emulador y el recorrido largo incluidos).
   - `apk-publicar.yml` publicó `v0.31.0-c04c689` con el `RunCity.apk`.
   - `apks-derivados.yml` se lanzó sobre main (`edicion=ambos`, `publicar_release=true`). Falta comprobar que terminó y anotar sus links en el § 1.
2. **El #159 del Claude B** (https://github.com/juanfeliperico369-stack/Run-City/pull/159). Ya trae main y la línea de `juego/pruebas/todo.mjs` con las pruebas de los dos.
   - **Antes de unirlo, correr una vez en Chromium:**
     - `node juego/pruebas/rompecabezas-navegador.mjs`: es nueva, y **su primera corrida se interrumpió y nunca se ha visto entera**;
     - `node juego/pruebas/oficios-navegador.mjs`: ahora cuenta «Sala de Control y 13 más»;
     - `node juego/pruebas/puesto-control-navegador.mjs`;
     - una corrida del valle con `?edicion=encicla` y otra con `?edicion=metro`, por los semáforos.
   - Con eso y la CI en verde, se une. Después, volver a lanzar `apks-derivados.yml`.
   - En Node ya pasaron:
     - `semaforos-ciclos`, `choque-que-desliza`, `rompecabezas`, `taller-mecanico`, `bodega` y `anfitrion`;
     - `sala-control`, `puesto-control`, `encicla-arcade`, `encicla-campo` y `f5-ediciones`;
     - `contraste-y-formas`, `trafico-principal`, `trafico-valle`, `fase4-valle`, `cruces-orbe` y `comentarios-tragados`.
   - El empaquetador (`construir-orbe.mjs`) ya lleva `semaforos.json`, y se armó entero sin errores.

### 2.3 Los PR de las otras IA («ten en cuenta lo que hicieron ChatGPT y Antigravity»)

| PR | De | Qué trae | Cuidado al unir |
|---|---|---|---|
| #157 | Gemini | El Metro 3D: 5 rutas reales de buses del valle y el simulador `ConducirBus` | Es la base de los buses (tarea #80); va con el #154 |
| #156 | Eón | Una prueba del arranque y la pausa de Apoyo en EnCicla | Liviano |
| #155 | Gemini | EnCicla 3D: simuladores puros del Anfitrión, el Mecánico, la Bodega y el Supervisor | **Se cruza con `8fe2535c` del Claude B**, que ya trae el Mecánico, la Bodega y el Anfitrión jugables. No duplicar: tomar lo que mejore y dejar uno solo. El Supervisor es nuevo |
| #154 | Gemini | Paraderos 3D de bus, y guiones de Gómez y Rosalba para los oficios nuevos | Los guiones sirven a los rompecabezas y a los oficios |
| #153 | Eón | Conectar el Metrocable «Arma la línea» en El Metro 3D | **Se cruza con «Arma el cable»** de los rompecabezas del Claude B. Escoger uno, o juntar el panel de Gemini con la lógica que tenga las pruebas |
| #152 | Gemini | La revisión visual de la 0.30.0 (412 × 860 y 860 × 412) y sus arreglos | Revisar contra lo que cambió el #158 |
| #151 | Auxiliar de Eón | La rasante y la huella del nodo de Berrío | — |
| #130 | Auxiliar de Eón | Diagnosticar curvas sobre la cinta vial | En borrador: se revisa cuando lo marque listo |

### 2.4 Los modos iguales a los de los originales (pedido del 7‑dic)

**Hecho, en la rama del Claude B:**
- **EnCicla 3D:** los siete retos de estrategia y rompecabezas del original, en «Arcade» › «Estrategia y rompecabezas». Pagan hojas (❦):
  - Circuito LED;
  - Tótem Óptico;
  - Laberinto de Moravia;
  - Semaforero;
  - Despacho;
  - Maquinista Línea A;
  - Turno Roguelite.
- **El Metro 3D:** su «Arcade», como en Extras › Arcade del original. Pagan créditos (◈):
  - el Puesto de Control (el Despacho);
  - los Semáforos del Metroplús;
  - el Reparto de alimentadores;
  - Arma el cable.

**Falta en EnCicla 3D:**
- pausas, limpieza, conteo, ensamble, llamadas y rescate;
- el Supervisor (#81, con el panel de Gemini y el #155);
- Monitoreo 911;
- el Planeador. **Ojo:** es un constructor de ciudad, no de vuelo, y así hay que corregirlo en la matriz;
- la Copa;
- el Metro 2D;
- Freerun.

**Falta en El Metro 3D:**
- los buses y «Al volante» (#80, con el #157 y el #154);
- la guía;
- la Red;
- el turismo;
- el reto del día;
- el multijugador;
- la tienda;
- las épocas.

**La matriz:** corregir el § 2 de `docs/RONDA-6DIC-NOCHE.md` con las listas completas de los dos originales, y marcar lo nuevo.

### 2.5 Lo demás que sigue abierto

- **Las líneas de Rosalba:** neutralizar «mija» y «Tranquila» en `contenido/metro/guion.json`, para todo público.
- **El Técnico y el Balance:** volver a correr `juego/pruebas/encicla-campo-navegador.mjs` cuando se una `8fe2535c`.
- **Turno Cero:** la misma revisión de modos, rendimiento y fidelidad que el valle.
- **El mundo:** rendimiento, render y fidelidad de las estaciones, el estadio, las universidades, los parques y las ciclorrutas.
- **Lo que decide el autor** (`docs/PREGUNTAS-PENDIENTES.md`):
  - pasar Pages a `gh-pages`;
  - si el «Arcade» de El Metro merece una fila propia en la portada. Hoy se llega desde la pausa y desde la ficha del Puesto, y no tiene fila para que la hoja de la portada no crezca;
  - las licencias creativas del § 3.

## 3. Las licencias creativas de los rompecabezas

Mientras el autor no conteste, se decidió esto. Todo se puede deshacer.

- **Moravia:** se genera otro jardín hasta que se pueda llegar rodando a la flor en pocas rodadas. En el original, a veces no se podía llegar.
- **El Reparto:**
  - el bus se juzga al pasar su último desvío, no al llegar. En el original, si la estación cambiaba de color mientras el bus iba en camino, se perdía una vida sin culpa;
  - un color que ninguna estación pide es «Sin destino»: corta el combo, pero no quita vida, como en el original.
- **El Metroplús:**
  - las estaciones van entre los cruces, para que quepan;
  - después del amarillo, el cruce queda en rojo hasta que sale el que iba cruzando, hasta 8 s;
  - «No bloquee el cruce»;
  - el trancón cuenta a los 20 s de una entrada tapada, en tiempo real;
  - los niveles del turno son Belén, la Oriental y Manrique.
- **El Roguelite:** en un turno corto se juegan menos rondas, al menos dos.
- **El pago:** lo que paga cada modo se ajustó para que un turno muy bueno dé de 120 a 180, como los demás oficios.
- **La moneda:** en El Metro los retos pagan créditos (◈), no hojas.
- **Los controles:** se juega con el teclado (flechas o WASD, Enter o espacio, y 1 a 9), y el tablero recibe el primer foco.

## 4. Para arrancar mañana (el prompt del Claude central)

```
Eres el Claude central de Run City el martes 8‑dic. Lee CLAUDE.md, después docs/RELEVO-8DIC-PENDIENTES.md (manda) y
docs/RELEVO-8DIC.md. Haz, en orden:
1) Comprueba que apks-derivados.yml (lanzado el 7‑dic sobre la 0.31.0) terminó, y anota los links de EnCicla.apk y
   ElMetro.apk en el § 1.
2) Corre una vez en Chromium rompecabezas-navegador, oficios-navegador y puesto-control-navegador sobre el #159, más
   el valle con ?edicion=encicla y ?edicion=metro (semáforos). Arregla lo que falle y une el #159 con la CI en verde.
   Vuelve a lanzar apks-derivados.yml.
3) Los semáforos (§ 2.1): las dos fases por cruce, carrera.js con el ciclo del juego, y lo propio de cada juego.
4) Revisa y une los PR de Gemini y Eón del § 2.3, sin duplicar lo que ya está en el juego.
5) Sigue los modos iguales del § 2.4.
Al terminar: la bitácora, un aviso en coord/buzon/ y un informe al autor en 5 a 10 líneas, con los links y los APK nuevos.
```

— Claude B, con el mando desde el 7‑dic en la tarde
