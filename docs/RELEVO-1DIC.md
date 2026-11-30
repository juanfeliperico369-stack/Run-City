# Relevo del 1‑dic‑2026 · Run City: dónde estamos, qué falta y los prompts

> **Manda sobre `docs/REPARTO-30NOV.md` donde se crucen.** Lo escribió Claude A (el central) al cerrar el 30‑nov, por pedido del autor: «dame el informe de qué fase estamos, lo que falta, etc., y los prompts para que ChatGPT continúe y, mañana, el otro Claude, junto con los 5 repositorios».

## 1. Dónde estamos
- **Publicado:** Run City **0.7.0 «Agua y cielo»** (el APK en `releases/latest/download/RunCity.apk` y la web).
- **En el PR #64:** la **0.8.0 «La lancha»**. Su CI está en verde menos el recorrido largo, y se une cuando termine.
- **Las fases:**

| Fase | Estado |
|---|---|
| F0 · La base | ✅ |
| F1 · Orbe I: el motor nuevo en la isla | ✅ |
| F2 · Orbe II: la carrera y el prólogo | ✅ Falta la prueba física del autor en su celular |
| **F3 · El valle I: la llegada** | 🟡 **Cerca de cerrar.** Faltan el aeropuerto de Rionegro, el valle entero en bocetos 3D y la vida en el valle (§ 2) |
| F4 · El valle II: todo el valle | ⏳ Empieza cuando el valle esté craqueado entero |
| F5 · EnCicla y El Metro · F6 · Turno Cero · F7 · Pulir y publicar | ⏳ |

### Lo que se hizo el 30‑nov
| Versión | Qué trajo |
|---|---|
| 0.4.0 «El Centro» (Claude B) | El arte del #49 en el valle (hitos, mentores, estaciones), un solo acto 1 y la revisión visual |
| 0.5.0 «La libertad» | Bajarse y subirse del vehículo (🚶/🚲), las calles que ya no tragan al repartidor y el relleno de las manzanas del valle (14 006 construcciones por barrio). También 27 % menos de triángulos en el Centro |
| 0.6.0 «El viaje» | El mapa de verdad (claro, con zoom, arrastre y toque) y la ciudad que se elige en el mapa. Además, viajar en avión o en barco viendo el viaje, «🚀 Ir aquí» y nadar |
| 0.7.0 «Agua y cielo» | El agua con olas, el jetpack que vuela (sostener «saltar», 6 s de combustible) y el parapente (a pie, al caer más de 8 m) |
| 0.8.0 «La lancha» (PR #64) | La lancha que se maneja (nadando, 🚤), la espuma de la orilla y el logo nuevo (el emblema, los íconos de Android y de la web, y la portada) |

## 2. Lo que falta
### Para cerrar la F3
| # | Qué | Dueño | Dónde |
|---|---|---|---|
| 1 | **El aeropuerto de Rionegro** a escala real, con la llegada en avión ahí | Claude | `docs/valle/motor-valle-corredores.patch` (Motor del Valle 1.3.3, en `BicicletasUno/motor-valle`) |
| 2 | **El valle entero en bocetos 3D**, de Barbosa a Caldas y por sectores de 250 m. Hoy está solo la llegada: el Centro, El Poblado y Las Palmas | Claude | `mundo/tuberia/valle/craquear.py` y `rellenar.py`, y luego `validar.py` y `herramientas/hitos-valle.mjs` |
| 3 | **El tráfico y la gente en el valle**, sobre la red real | Eón | `juego/src/trafico-principal.js` y `juego/src/vida.js` |
| 4 | **Los PR de Eón** (#53, #54 y #56) sobre `main`, y el #57 rehecho con la regla de los nombres | Eón | Hay una nota en el buzón: `20261130-1500-claude-a-agua-cielo-y-57.md` |
| 5 | **La prueba física** de cada APK en el celular | El autor | — |

### Las rutas que siguen (`docs/REPARTO-30NOV.md` § 4)
- **Ruta 3, la vida:** el comercio, las situaciones, la competencia y los trabajadores de EMSAY. Todo sale de `contenido/run-city/*.json`.
- **Ruta 4, lo que queda del agua y el cielo:**
  - la avioneta, con el empuje y el planeo del jetpack (`jugador.sosteniendo` y `jugador.combustible`), sin tocar el catálogo de 17 vehículos;
  - los vehículos de agua de Guatapé (F4);
  - las pruebas automáticas de la lancha y el parapente.
- **Ruta 5, la sensación:**
  - las animaciones de caminar, correr, montar y caer, con el cuerpo suelto;
  - las partículas por suelo: tierra, arena, salpicaduras y humo;
  - la fluidez: las paredes ciegas del relleno y menos detalle a lo lejos. Se mide antes y después con `juego/pruebas/centro-rendimiento.mjs`.
- **Ruta 6, las herramientas:** las skills con instalación automática en Run City, desde `node motor.mjs skills --integrar` de motorcity. Un solo comando en `CLAUDE.md` y en `TAREAS-IA.md`. El logo nuevo ya está hecho.

## 3. Los cinco repositorios (de `juanfeliperico369-stack`)
| Repositorio | Qué es | Cómo se toca |
|---|---|---|
| `Run-City` | **El juego central:** lo que se publica, la web y el APK | Rama propia y PR a `main`, con la CI en verde. Nunca se sube directo a `main` ni se fuerza un push |
| `motorcity` | **El motor Motor City 6** (`motor-v6/`) | Se cambia allá, con rama y PR, y se trae con `node herramientas/traer-motor.mjs`. En Run City no se edita `motor/` |
| `BicicletasUno` | **EnCicla** y el **Motor del Valle** (`motor-valle/`: OSM, Overture y el relieve SRTM) | La ruta 2 lee de ahí: `craquear.py --motor-valle ../BicicletasUno/motor-valle` |
| `MetroZero` | **El Metro** (la red del Transporte Público: líneas, estaciones y sus datos) | Fuente de datos de las estaciones (`red_metro.json`) |
| `RunRunZero` | **Run Scooter**, el original (los 17 vehículos y el contenido) | Se consulta y no se cambia desde Run City |

## 4. El prompt para ChatGPT 6.2 (Eón), para seguir ya
```
Eres Eón (ChatGPT 6.2), segundo al mando de Run City mientras los Claude no tienen uso. Trabajas para el autor, en español de Colombia.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City (el juego central), motorcity (el motor, en motor-v6), BicicletasUno (EnCicla y el Motor del Valle, en motor-valle), MetroZero (El Metro) y RunRunZero (Run Scooter, el original).

Lee primero, en orden:
1. Run-City/docs/RELEVO-1DIC.md (dónde estamos, qué falta y tu lista);
2. Run-City/docs/BITACORA.md, las 5 entradas de arriba;
3. Run-City/coord/buzon/, lo más nuevo (hay una nota para ti sobre tu #57);
4. Run-City/docs/REPARTO-30NOV.md (las rutas 3 a 6) y Run-City/docs/PLAN-RUN-CITY.md §§ 10 a 13;
5. Run-City/CLAUDE.md (las reglas que no se negocian).

Tu trabajo, en este orden y con una tarea por PR:
1. Tus PR pendientes, sobre main: #53, #54 y #56. Rehaz el #57 sobre main con la regla de los nombres: «Torre de la Aguja», nunca el nombre de la empresa. Regenera con craquear.py y herramientas/hitos-valle.mjs, sin editar los JSON a mano.
2. La ruta 3: el tráfico y la gente en el valle, sobre la red real (juego/src/trafico-principal.js y juego/src/vida.js). También el carro que cede el paso antes del cruce: va en motorcity/motor-v6 y se trae con node herramientas/traer-motor.mjs.
3. La ruta 5: las animaciones (caminar, correr, montar y caer con el cuerpo suelto) y las partículas por suelo. Mide antes y después con juego/pruebas/centro-rendimiento.mjs.
4. Lo que queda de la ruta 4: la avioneta, con el mismo empuje y planeo del jetpack (jugador.sosteniendo y jugador.combustible), sin tocar el catálogo de 17 vehículos.

Cómo trabajas:
- Una rama propia por tarea (ia/eon/<tema>) y un PR a main. Nunca subas a main ni fuerces un push.
- Pruebas honestas: sin teletransportes, esperando por estado, con toques y teclas reales. Primero las rápidas (node juego/pruebas/todo.mjs --sin-navegador y node pruebas/todo.mjs) y la del navegador una sola vez, al final.
- Sin marcas ajenas ni nombres de IA en lo que ve el jugador. Los lugares públicos llevan su nombre real; las empresas, uno referencial («Las Bicis», «El Transporte Público»).
- Economiza: nada de capturas ni de mensajes seguidos al autor.

Al terminar cada tarea:
- tu entrada firmada en docs/BITACORA.md («— Eón»);
- un aviso en coord/buzon/AAAAMMDD-HHMM-eon-<tema>.md;
- un informe de 5 a 10 líneas.
El Claude central revisa y une. Si no está, deja el PR en verde y avisado en el buzón.
```

## 5. El prompt para el Claude de mañana (el central)
```
Eres el Claude central de Run City (al mando), en una sesión nueva. Trabajas para el autor, en español de Colombia. Claude A, el de ayer, dejó el relevo en Run-City/docs/RELEVO-1DIC.md.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.

Lee primero, en orden:
1. Run-City/docs/RELEVO-1DIC.md;
2. Run-City/CLAUDE.md y Run-City/docs/REPARTO-30NOV.md;
3. Run-City/docs/BITACORA.md (las 6 entradas de arriba) y Run-City/coord/buzon/ (lo más nuevo, incluido lo de Eón si ya trabajó);
4. Run-City/docs/PLAN-RUN-CITY.md §§ 10 a 13.

Lo primero:
1. Revisa los PR abiertos: los de Eón y el #64 de la 0.8.0, si sigue abierto. Únelos solo después de leer el cambio y con la CI entera en verde. Al unir a main se publican solos el APK (releases/latest/download/RunCity.apk) y la web.
2. Cierra la F3 con la ruta 2:
   a. el aeropuerto de Rionegro a escala real, con el parche docs/valle/motor-valle-corredores.patch (Motor del Valle 1.3.3, en BicicletasUno/motor-valle), y la llegada en avión ahí;
   b. el valle entero de Barbosa a Caldas en bocetos 3D, por sectores de 250 m, con mundo/tuberia/valle/craquear.py y rellenar.py (el relleno de las manzanas por barrio). Tienen que quedar en verde el validador (validar.py), el presupuesto de 45 llamadas de dibujo y los pesos de 200 KB o menos por sector. Luego regenera contenido/run-city/hitos-valle.json con herramientas/hitos-valle.mjs.
3. La fluidez: las paredes ciegas del relleno y menos detalle a lo lejos. Mide con juego/pruebas/centro-rendimiento.mjs antes y después.

Reglas:
- Rama propia (la que te asigne la sesión) y PR a main. Nunca subas directo a main ni fuerces un push.
- motor/ no se edita en Run-City: se cambia en motorcity/motor-v6 y se trae con node herramientas/traer-motor.mjs.
- Pruebas honestas: sin teletransportes, esperando por estado, con toques reales.
- Sin marcas ajenas ni nombres de IA en lo que ve el jugador.
- Economiza el uso.

Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor de 5 a 10 líneas, con el enlace del APK.
```
