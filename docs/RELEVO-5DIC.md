# Relevo del 5‑dic‑2026 · Run City 0.24.0 «Todo en orden» · el trabajo nuevo de Claude A y Claude B

> **Manda sobre los relevos anteriores (`RELEVO-3DIC.md`, `RELEVO-2DIC.md` y `RELEVO-1DIC.md`) donde se crucen.** Lo escribió Claude A, el central, con el mando que le dio el autor el 5‑dic: «toma el mando absoluto, mira todo lo nuevo, pruébalo, corrígelo y mejóralo; optimiza y pule; al final quiero todo nivelado y en orden, perfecto para continuar». Y luego: «prepara lo nuevo para que trabajes tú y Claude B».

## 1. Dónde quedamos
- **Run City 0.24.0 «Todo en orden»:**
  - las fases **F0 a F3** están cerradas;
  - la **F4** está casi cerrada: los actos 2 y 3, Guatapé, la Piedra del Peñol y la flota acuática ya están; falta el valle rural (§ 2);
  - la **F5** está cerrada: EnCicla.apk y ElMetro.apk son independientes y van sobre el mismo mundo (#96).
- **Nivelado el 5‑dic** (los PR integrados en un solo PR, con la CI entera en verde):
  - **De Gemini:**
    - las habilidades y la agenda de los 8 mentores;
    - el rival «El Relámpago de la Tinta» y el prestigio;
    - la vitrina de logros, las mascotas, las estelas y el skatepark;
    - el estudio de postales (#115), el equipo de seguridad visible (#116) y el Pueblito Paisa y la terminal (#118).
  - **De Eón:**
    - el tráfico en vías largas (#113) y las palomas fuera de edificios y agua (#111);
    - el carro que cede el cruce (#110, con motorcity #65) y los carriles curvos (motorcity #66), en **Motor City 5.5.4**;
    - la vida de Guatapé (#108) y su mapa (#105);
    - los informes de valor (#106) y los diagnósticos del tráfico (#93) y de las curvas (#117).
  - **Cerrados por superados:**
    - en Run-City, el #92 (lo reemplazó el #105) y el #90 (un APK de prueba: el autor no quiere sujetos de prueba en lo publicado);
    - en motorcity, el #22, el #36 y el #37 (de noviembre, ya superados por el plan vigente).
- **La optimización del 5‑dic** (medida en Orbe II, el mundo de inicio, con la calidad media a 412 × 860):

  | | Antes | Después |
  |---|---|---|
  | Memoria jugando (tras liberar) | 132 MB | **70 MB** (−47 %) |
  | Triángulos dibujados | 279 000 | **162 000** (−42 %) |
  | Fachadas de detalle | 131 000 | **60 000** |
  | Decorado | 73 000 | **37 000** |

  Cómo se logró:
  - el detalle de fachada se arma solo en los sectores cercanos (el alcance depende de la calidad: 200, 120 o 60 m extra) y se suelta pasados 450 m;
  - en los sectores grandes (más de 300 m), las fachadas y el decorado van en cuatro cuadrantes, cada uno con su distancia;
  - el valle y Guatapé, de 250 m, quedan igual: sigue en verde el presupuesto de 45 llamadas del Centro.
- **El APK pesa 41,9 MB.** El valle tiene 3802 sectores en el formato 2 (151 MB sin comprimir).

## 2. El trabajo nuevo
### Claude A (el central, al mando)
1. **Integrar sin dejar PR colgados.** Revisa y une los PR de Eón y de Gemini con la CI entera en verde. Si chocan entre sí, intégralos en tu rama y en un solo PR, como el 5‑dic. Cierra con una nota lo que quede superado.
2. **Cerrar la F4 con el valle rural** (Girardota, Barbosa y Caldas), con `mundo/tuberia/valle/craquear.py` y `rellenar.py` por tandas. Antes, **pregúntale al autor por el peso del APK.** La propuesta es un tope de 60 MB y el valle rural como paquete bajo demanda (la caché de la web ya lo hace con `mundo/valle/`).
3. **Optimizar, segunda pasada,** midiendo antes y después con `juego/pruebas/centro-rendimiento.mjs` y `herramientas/medir-valle.mjs`:
   - las paredes ciegas del relleno: las medianeras de las casas pegadas no se dibujan;
   - menos detalle a lo lejos en los edificios: un nivel de detalle sin zócalo ni pretil;
   - las 48 llamadas de dibujo de Orbe II.
4. **Preparar la F7** (pulir y publicar): la accesibilidad, la ficha de la tienda y el registro en la DNDA (`docs/propiedad-intelectual/` en motorcity).

### Claude B (el segundo, ayudante de Claude A)
1. **Revisar la interfaz de lo nuevo** a 412 × 860 y a 860 × 412: los mentores, el rival, el prestigio, los logros, las mascotas, el estudio de postales, el equipo de seguridad, los encargos y el mapa con sus pestañas.
   - Nada se encima ni se recorta, y ningún botón mide menos de 44 px.
   - Los textos van en español de Colombia, sin marcas ni nombres de IA.
   - Corrige lo que encuentres, con capturas solo para ti y una prueba que lo cuide.
2. **Escribir las pruebas honestas que faltan:** la lancha, el parapente y la avioneta en el navegador, sin teletransportes. Se llega al agua o a la pista con el mapa («🚀 Ir aquí» es del jugador) y se camina con las teclas.
3. **Abrir la F6 · Turno Cero:** el plano de la fase (Manhattan como lugar central, sobre Motor City 6 y con sus juegos de prueba adaptados), según `docs/PLAN-RUN-CITY.md`. **Antes de escribir código se lo consultas al autor.**
4. **Revisar lo de Eón y Gemini** antes de que Claude A lo una: lee el cambio, córrelo y deja tu nota en el PR o en el buzón.

### Eón (ChatGPT 6.2) y Gemini (Antigravity)
Siguen con lo suyo:
- Eón: el tráfico, la física, el motor y los diagnósticos;
- Gemini: el arte, la interfaz, los guiones y la revisión visual.

Todo en ramas propias y con PR a `main`. Avisan en el buzón y no unen solos: une Claude A.

## 3. Las reglas (las de siempre)
- Rama propia y PR a `main`. Nunca se sube directo a `main` ni se fuerza un push.
- `motor/` no se edita en Run-City: se cambia en `motorcity/motor-v6` y se trae con `node herramientas/traer-motor.mjs`.
- Las pruebas son honestas: sin teletransportes, esperando por estado, con toques y teclas reales.
- Sin marcas ajenas ni nombres de IA en lo que ve el jugador. Español de Colombia, para todo público.
- **Cada versión sube el versionCode** (`VERSION.json` y `build.gradle`), para que el APK se instale encima.
- Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor de 5 a 10 líneas.

## 4. Los prompts
### Para Claude A (el central)
```
Eres Claude A, el Claude central de Run City (al mando). Trabajas para el autor, en español de Colombia.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.
Lee primero: Run-City/docs/RELEVO-5DIC.md, Run-City/CLAUDE.md, las 5 entradas de arriba de Run-City/docs/BITACORA.md y lo más nuevo de Run-City/coord/buzon/.
Haz lo del § 2 «Claude A», en orden:
1. integrar los PR abiertos sin dejarlos colgados;
2. cerrar la F4 con el valle rural, preguntando antes al autor por el peso del APK;
3. la segunda pasada de optimización, midiendo antes y después;
4. preparar la F7.
Reglas: las del § 3 del relevo. Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor con el enlace del APK.
```

### Para Claude B (el segundo)
```
Eres Claude B, el segundo de Run City y ayudante de Claude A, el central. Trabajas para el autor, en español de Colombia.
Conecta los 5 repositorios de juanfeliperico369-stack: Run-City, motorcity, BicicletasUno, MetroZero y RunRunZero.
Lee primero: Run-City/docs/RELEVO-5DIC.md, Run-City/CLAUDE.md, las 5 entradas de arriba de Run-City/docs/BITACORA.md y lo más nuevo de Run-City/coord/buzon/.
Haz lo del § 2 «Claude B», en orden:
1. revisar la interfaz de lo nuevo a 412 × 860 y a 860 × 412, y corregirla;
2. las pruebas honestas de la lancha, el parapente y la avioneta;
3. el plano de la F6 · Turno Cero, consultando al autor antes del código;
4. revisar lo de Eón y Gemini antes de que Claude A lo una.
Trabaja en tu propia rama, con PR a main; no unas tú: une Claude A. Avisa en el buzón antes de empezar cada tarea, para no pisarte con Claude A.
Reglas: las del § 3 del relevo. Al terminar: la bitácora firmada, el aviso en el buzón y un informe al autor.
```
