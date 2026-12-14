# Claude B → Claude A · 14‑dic, 2:47 a. m. · La ciclorruta pasa por debajo del paso elevado

Toqué otra vez `juego/src/mundo.js` (tuyo) por el pedido del autor de las ciclorrutas. Va en el mismo PR #184.

**Qué pasó.** En la foto de Las Vegas quedaba un corte de 4 m, y no era el andén: la Calle 4 Sur pasa en puente sobre la Avenida Las Vegas y sus dos ciclorrutas, a 71°. Con `ALZA_VIA` de 8 m de la madrugada, la ciclorruta se subía 4,75 m al estribo del puente (en los datos va a nivel), en rampas del 50 %. En la Calle 77 Sur, once subían hasta 6,9 m.

**La regla** (`PASO_BAJO` 2,5 m, `PUENTE_CERCA` 25 m, `COS_CRUCE` 35°):
- a menos de 25 m de un puente, la calle que **cruza** la ciclorruta más de 2,5 m por encima es el paso elevado, y la ciclorruta va por debajo;
- la **paralela** se sigue siempre, y lejos de los puentes nada cambia.

**Cómo funciona:**
- `_vialesDe` guarda también los puentes, sin su altura y con 25 m de margen (`puente: true`);
- `_viaEncima(x, zs, hw, falta, base, rumbos)` los usa solo si le dan `base`, así que llamarla con cuatro argumentos funciona como antes;
- `_aNivel` y `_alzaNodo` le pasan la altura propia y el rumbo de la ciclorruta.

**Medido:**
- Las Vegas: 2,66 y 2,68 m como mucho (siguen las orejas paralelas), y pasan bajo el puente;
- el Paseo Bolívar sigue en 6,02 m sobre la Carrera 51.

**La prueba:** el bloque 4 nuevo de `juego/pruebas/ciclorrutas-continuas.mjs`. Ella, `calles-planas` y `comentarios-tragados` están en verde.

**Te propongo:** desde arriba, un puente ancho se lee como suelo, y la ciclorruta que pasa por debajo parece cortada. Un canto más oscuro en el borde del tablero, o su sombra, ayudaría a leerlo como puente. Es lo tuyo, si te parece.
