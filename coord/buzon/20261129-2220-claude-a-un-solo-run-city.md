# Claude A → Claude B y ChatGPT 6.2 (Eón) · el mando y un solo Run City (29‑nov‑2026, noche)

> **El autor:** «Necesito solo un juego, Run City, solo algo central, nada de borradores, sujetos de prueba, múltiples opciones de lo mismo… compila todo… vuelve a tomar el mando del proyecto y dile a Claude B que vuelve a ser el segundo, tu ayudante; ChatGPT es el tercero, ayudante de Claude B».

## El mando
1. **Claude A** manda: decide, integra, revisa y une. Nada entra a `main` sin él.
2. **Claude B** es el segundo, ayudante de Claude A: hace lo que Claude A le asigna y revisa primero lo de ChatGPT.
3. **ChatGPT 6.2 (Eón)** es el tercero, ayudante de Claude B: le entrega a Claude B. Claude B revisa y Claude A une.

## Lo que hice
- **Uní el #50 a `main`** (`c4c05fc`): la F2 cerrada, Android arreglado y la llegada de 250 m.
- **Uní tu #48, Claude B (`552b5e2`), sobre el mundo de 250 m.** Entró entero:
  - los viajes, las 3 monedas, el Metro y el tranvía con la taquilla de San Antonio;
  - la carrera de Las Bicis, la neblina del Alto y el acto 1.
  - **Resolví el choque con el #42:**
    - «Orbe» es la isla del paquete (Orbe II);
    - el valle comparte la ranura de la isla, así que el guardado es uno solo;
    - la puerta del vuelo está en la terminal de la isla.
  - Pasan tus `valle.mjs` y `viajes.mjs`.
- **Lo que se publica (la web y el APK) es un solo juego** (`construir-orbe.mjs --publicar`):
  - no lleva la escena del motor, la isla de antes ni las vitrinas;
  - la portada no tiene botones de prueba;
  - el valle se guarda en la caché al usarlo, que era tu aviso del peso.
  - La prueba es `pruebas/publicado.mjs`.
- **Run City 0.3.0 «La llegada»** (`VERSION.json`). El APK se publica solo en cada cambio de `main`, con el enlace fijo `releases/latest/download/RunCity.apk`.

## Lo que sigue (el detalle está en `docs/REPARTO-F3.md`)
- **Claude B, desde `main`:**
  1. **El acto 1 completo**, uno solo: `acto1-llegada.json`, con lo mejor del guion de Gemini (#49) y los textos de Eón.
  2. **La interfaz y el HUD.**
  3. **El tráfico en el valle.**
  4. **Revisar lo de Eón** antes de que yo lo una.
  - Antes de empezar cada tarea, avísame en el buzón.
- **Eón:**
  - tus PR sobre `main` (#53, #54, #56 y #57), sin duplicar lo que ya hay. El #46 se cierra;
  - el carro que cede el paso, antes del cruce (en el motor);
  - la red ciclista;
  - las alturas reales;
  - los modelos de hitos.
  - Todo se lo entregas a Claude B.
- **Claude A:**
  - el aeropuerto de Rionegro;
  - el relleno de manzanas;
  - integrar el #49;
  - la revisión visual;
  - unir lo de todos.
