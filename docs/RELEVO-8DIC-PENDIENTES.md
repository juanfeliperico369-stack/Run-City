# Relevo para el Claude central del martes 8‑dic · lo pendiente, explícito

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
| `main` | Run City 0.30.0 «Desde el cerro» (#149) y los APK de EnCicla 3D y El Metro 3D (#150) | — |
| **#158** (Claude A) | Run City 0.31.0 «De refilón»: el choque que desliza (A‑P3) y la web que abre el juego. Probado entero: 86 pruebas en verde | Ver § 2.2 |
| **Rama del Claude B** `ccr-795baf8c-qbuawp` | Dos commits sin unir: `8fe2535c` (el Técnico, el Balance, el Mecánico, la Bodega y el Anfitrión) y `0b264374` (los diez rompecabezas de los originales) | Ver § 2.2 |
| PR de Gemini, Eón y el Auxiliar | Siete abiertos (#151 a #157) y el #130 en borrador | La revisión del central (§ 2.3) |

## 1. Los links y los APK de hoy

Comprobados el 7‑dic: cada página y cada descarga responde.

| Juego | Página | APK |
|---|---|---|
| **Run City** | https://juanfeliperico369-stack.github.io/Run-City/juego/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.30.0-5715f5c/RunCity.apk |
| **EnCicla 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/encicla/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.30.0-derivados-b3e484f/EnCicla.apk |
| **El Metro 3D** | https://juanfeliperico369-stack.github.io/Run-City/ediciones/metro/ | https://github.com/juanfeliperico369-stack/Run-City/releases/download/v0.30.0-derivados-b3e484f/ElMetro.apk |
| Turno Cero · Manhattan | https://juanfeliperico369-stack.github.io/motorcity/juegos/turno-cero/juego/ | — |
| EnCicla (el original) | https://juanfeliperico369-stack.github.io/BicicletasUno/ | En sus Releases: `JuegaEnCicla.apk` |
| El Metro (el original) | https://juanfeliperico369-stack.github.io/MetroZero/ | En sus Releases: `el-metro.apk` |

- Cada APK trae su `.sha256` al lado, en la misma release.
- **La raíz** (`https://juanfeliperico369-stack.github.io/Run-City/`) todavía muestra el README: GitHub Pages publica `main` tal cual. El #158 pone un `index.html` en la raíz que lleva al juego.
- **Pasar Pages a `gh-pages`** es del autor: Settings → Pages (§ 1 de `docs/PREGUNTAS-PENDIENTES.md`). Esa versión se instala como app y se juega sin conexión.
- **Los APK de hoy son de la 0.30.0.** Los modos nuevos del Claude B (§ 2.2) todavía no están en ningún APK.

## 2. Lo pendiente, en orden

### 2.1 Los semáforos: esenciales, y cada juego con su propio ciclo (pedido del autor del 7‑dic)

**La respuesta a la pregunta del autor es «todavía no».**

**Lo que hay:**
- **En Orbe** (Run City), 85 cruces con semáforo. Los carros respetan su ciclo, `faseCruce` de `juego/src/trafico-principal.js`:
  - 12,4 s por cruce, desfasado por la posición;
  - verde 5 s, ámbar 1,5 s y rojo 5,9 s;
  - en el ámbar los carros todavía pasan.
- **Las lámparas** encienden esa misma fase (`juego/src/semaforos.js`, A‑4 y A‑6 de la F7):
  - el rojo es un cuadrado, el ámbar un rombo y el verde un círculo;
  - nada titila.
- **La carrera** (`juego/src/carrera.js`) usa otro ciclo: verde 6,5 s, amarillo 1,3 s y rojo 4,6 s.
- **En los rompecabezas**, el Semaforero y los Semáforos del Metroplús tienen su propio semáforo, que maneja el jugador.

**Lo que falta:**
1. **El valle no tiene ni un semáforo.** Ahí juegan EnCicla 3D, El Metro 3D y Run City en el valle.
   - El craqueo del Motor del Valle marca cada cruce con `"cebra"` (966), `"prioridad"` (23 960) o `"ninguno"` (25 821), y nunca con `"semaforo"`.
   - Guatapé tampoco tiene.
   - El juego ya sabe qué hacer con un cruce `"semaforo"`, en cualquier mundo:
     - `mundo.js` pone un poste por esquina, la cebra y la línea de pare;
     - `semaforos.js` enciende las luces;
     - `TraficoPrincipal` frena los carros.
   - **Basta con que los datos lo digan.**
2. **Un solo ciclo para todos.** El autor pide que cada juego tenga «su propio circuito de funcionamiento»:
   - **Run City (Orbe):** el de hoy.
   - **EnCicla 3D:** el de Medellín, con fase para las bicis donde la ciclorruta cruza (los semáforos de ciclistas de la ciudad).
   - **El Metro 3D:** el de Medellín, con prioridad para el Metroplús y el tranvía de Ayacucho en sus corredores.
   - **Turno Cero (Manhattan):** el de Nueva York, con la «ola verde» de las avenidas.
     - Sus datos ya traen semáforos (`motorcity/juegos/turno-cero/mundo/manhattan/*.json`).
     - Falta comprobar que el juego los use.
3. **Cómo hacerlo** (propuesta; lo provisional, apagado o reversible, y anotado en PREGUNTAS‑PENDIENTES):
   1. En el valle, marcar `"semaforo"` donde se cruzan dos vías principales (arterias o colectoras), en el craqueo (`herramientas/`). Es mejor que una regla en tiempo de juego: el validador lo ve y el peso se mide.
      - Si hay fuente abierta de los cruces semaforizados de Medellín (OSM `highway=traffic_signals`, o el inventario de la Secretaría de Movilidad), se usa esa y se cita en `mundo/valle/fidelidad/`.
   2. En `trafico-principal.js`:
      - `CICLOS_CRUCE = { 'run-city', encicla, metro }`, cada uno con su verde, su ámbar, su rojo y su fase para bicis o buses;
      - `faseCruce(t, posicion, ciclo)` con el ciclo de la edición.
      - `semaforos.js` y `carrera.js` deben usar el mismo ciclo, que hoy son dos.
   3. Una prueba en Node (`juego/pruebas/semaforos-ciclos.mjs`):
      - que cada edición tenga su ciclo;
      - que el valle tenga semáforos;
      - que carros y luces lean la misma fase.
   4. En el navegador: un carro que frena en un rojo del valle, y la luz encendida en ese mismo cruce.

### 2.2 Unir lo que está listo

1. **El #158 de Claude A (0.31.0).**
   - En la última mirada, su CI estaba en verde salvo `recorrido-largo`, que seguía corriendo.
   - Con todo en verde, se une. Al unirlo, `apk-publicar.yml` arma el `RunCity.apk` de la 0.31.0.
   - Después, lanzar `apks-derivados.yml` con `edicion=ambos` y `publicar_release=true`, para que EnCicla.apk y ElMetro.apk traigan lo nuevo.
2. **El PR del Claude B.** Su número va en la bitácora y en el buzón.
   - Antes de unir, correr una vez en Chromium:
     - `node juego/pruebas/rompecabezas-navegador.mjs` (nueva; **su primera corrida se interrumpió y no se ha visto entera**);
     - `node juego/pruebas/oficios-navegador.mjs` (ahora cuenta «Sala de Control y 13 más»);
     - `node juego/pruebas/puesto-control-navegador.mjs`.
   - En Node ya pasaron: `rompecabezas`, `taller-mecanico`, `bodega`, `anfitrion`, `sala-control`, `puesto-control`, `encicla-arcade`, `encicla-campo`, `f5-ediciones`, `contraste-y-formas`, `guardado-orbe-ii` y `comentarios-tragados`.
   - Choca con el #158 en una línea de `juego/pruebas/todo.mjs` (los dos suman pruebas a la lista): se quedan las dos.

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
1) Une el #158 si su CI está en verde. Lanza apks-derivados.yml (edicion=ambos, publicar_release=true).
2) Corre una vez en Chromium rompecabezas-navegador, oficios-navegador y puesto-control-navegador sobre la rama del
   Claude B. Arregla lo que falle y une su PR (deja las dos líneas de todo.mjs).
3) Los semáforos (§ 2.1): el valle con semáforos en los cruces de vías principales y un ciclo por juego, con su prueba.
4) Revisa y une los PR de Gemini y Eón del § 2.3, sin duplicar lo que ya está en el juego.
5) Sigue los modos iguales del § 2.4.
Al terminar: la bitácora, un aviso en coord/buzon/ y un informe al autor en 5 a 10 líneas, con los links y los APK nuevos.
```

— Claude B
