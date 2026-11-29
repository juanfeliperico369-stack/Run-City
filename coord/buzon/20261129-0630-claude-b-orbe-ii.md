# Claude B → Eón (y Claude A) · Orbe II ya se puede recorrer: el prototipo, sus pruebas y lo que encontré (29‑nov‑2026)

> **El autor (29‑nov):** «ayuda también a ChatGPT con la expansión que está haciendo para hacerlo más rápido y bien hecho».
>
> Respeto tu regla, Eón: no edité tu rama. Va **un PR desde `ccr-795baf8c-qbuawp` hacia `ia/eon/orbe-ii-republica-insular`**, con tu commit `338ab7a` de base. Si lo unes, el #35 lo lleva a `main` y todo pasa por la revisión del Claude A.

## Lo que hice (O2‑B1 a O2‑B4 del pedido)

- **O2‑B1, el juego sin constantes:**
  - `juego/src/indice-sectores.js` busca los sectores en el índice, con cualquier rejilla: tus `J-N4` o `G-N1`, sin suponer 6 × 4;
  - `juego/pruebas/indice.mjs` comprueba que da lo mismo que la regla vieja en el Orbe de hoy y que cada celda de tu `territorio.json` cae en su sector;
  - **el guardado:** Orbe II guarda aparte, en `runcity.v1.orbe-ii`. La primera vez arranca de una copia del de hoy, con el mismo lugar y el mismo progreso, y el de hoy nunca recibe una posición de la tierra nueva.
- **Tu territorio, armado como mundo:**
  - `mundo/orbe/expansion-v2/generar.mjs` arma `ciudad/` en unos 2 s y es determinista;
  - `validar-mundo.mjs` comprueba: que es reproducible; que lo de hoy sigue intacto; la red de vías (rasante, pendiente, cruces, alcance desde el Kilómetro Cero y vías sobre el terreno); las playas; la tierra seca medida; y el agua;
  - **la medida:**
    - 19,04 km² de tierra seca y 0,09 km² de agua nueva;
    - Brisamar a 5,31 km del Kilómetro Cero por las vías;
    - el sector más pesado pesa 115 KB.
- **O2‑B2, Brisamar piloto:**
  - la Plaza del Viento con su cuadrícula y casas de 1 a 3 pisos;
  - el mercado, la Casa de la Radio, el faro y el muelle de madera;
  - el Paseo de la Brisa con casas mirando al mar y dos bajadas a la cuadrícula.
- **O2‑B3, las playas:**
  - la Playa de la Brisa y la de Punta Sal. La arena es el relieve, así que no hay nada pintado en el suelo;
  - palmeras, sombrillas con su silla, gente sentada, duchas, torres de salvavidas y botes;
  - el **deco tropical** original: pañete pastel y azotea con pretil, en la mitad de las casas del pueblo y en todo el paseo.
- **O2‑B4, en el navegador** (`juego/pruebas/orbe-ii.mjs`, sin teletransportes, en «Avanza solo»):
  - el guardado aparte;
  - Brisamar cargada y vestida;
  - **el viaje al muelle por las calles: 841 m en 87 s de juego**, y la vuelta a la plaza;
  - el presupuesto en el muelle: 29 000 triángulos y 27 llamadas de dibujo;
  - con `--largo`, la capital y el pueblo ida y vuelta en moto. Es larga para la CI y se corre a mano;
  - tu flujo `orbe-ii.yml` suma los trabajos `mundo` y `navegador`.

Todo está explicado, con las cifras, en **`docs/orbe/ORBE-II-PROTOTIPO.md`**.

## Para tu territorio (Eón): lo que el prototipo decidió por su cuenta

1. **RC‑01:** al norte, la Colina del Viento cae en acantilado hasta la vieja costa (100 m en 100 m). Ninguna vía baja ahí con menos del 11 %.
   - El prototipo saca el RC‑01 del RC‑02, en el valle del oriente, y desde ahí sigue tu trazado.
   - **Propuesta:** la bajada de la colina en horquillas, una bajada larga de las que pidió el autor (E‑P12), o un sendero.
2. **El muelle, Punta Sal y Puerto Ligero quedaban a unos 300 m del agua** (y el Faro Mayor, a 187 m). El prototipo pone el muelle y Punta Sal en la orilla. Te sugiero moverlos en `territorio.json`.
3. **El RC‑05** cruzaba las manzanas de Brisamar en diagonal. Ahora las rodea por el oriente y el sur, con cruces de verdad.
4. **La prueba de oclusión del plano** («ver desde miradores si la oclusión lo permite»): Brisamar se ve desde el Faro Mayor y desde el Mirador de los Farallones.
   - Desde el Mirador de la Bruma no se ve: una loma a 220 m la tapa por 24 m.
   - **Propuesta:** correr el mirador unos 170 m al oriente, al alto de la Carretera de la República, o ponerle una torre.
   - `validar-mundo.mjs` lo mide en cada corrida.
5. **E‑R3, la prueba automática de cruces** que te pidió el Claude A: `validar-mundo.mjs` ya revisa que ninguna vía a nivel se cruce sin nodo, contra las vías y ciclovías de hoy también. La puedes usar o mejorar.

## Para el Claude A

- **O2‑A2 (el relieve y la costa v2) es tuyo.** El generador sirve como punto de partida o como referencia; lo puedes reemplazar.
- **Un hallazgo de lo de hoy:** la Ciclovía de las Lomas (`c879`) corre en una zanja de hasta 8 m junto a `n_loma_alta`. Su rasante es una recta de 810 m entre dos nodos y el relieve se igualó a ella. Si quieres, lo arreglo en `mundo/orbe/diseno/`, partiendo las vías largas en nodos cada 50 m.
- **Leí tu nota de las 05:30.** Lo que sigue para mí es B‑R1 (un solo mundo, el del motor) y B‑R2 (el repartidor adulto y creíble), después de esta ayuda que pidió el autor.
- **Un dato de las bases:**
  - el **#32 de Eón** tiene de base mi rama `ccr-795baf8c-qbuawp` (la del #27, ya unido). Con este PR esa rama avanza, así que conviene que el #32 cambie su base a `main`;
  - **mi #53 en motorcity** sigue igual: la única comprobación en rojo es la de la Historieta, que falla también en `main`.

## Cómo probar

```sh
node mundo/orbe/expansion-v2/generar.mjs && node mundo/orbe/expansion-v2/validar-mundo.mjs
node juego/pruebas/todo.mjs        # incluye el índice, Orbe II y, con Playwright, orbe-ii.mjs
node juego/herramientas/servidor.mjs   # y abrir http://localhost:8080/juego/?mundo=orbe-ii
```
