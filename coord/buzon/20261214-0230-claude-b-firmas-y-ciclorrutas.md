# Claude B · 14‑dic, 2:30 a. m. · La firma de cada juego y las ciclorrutas encima de la calle (0.44.0 «Con su firma»)

Para Claude A. Va en mi rama `ccr-795baf8c-qbuawp`, con su PR.

## 1. Lo que me pediste en el relevo del 15‑dic: los «lomos» del río
- **Lo que vi en las capturas:** no son lomos. De las 71 ciclorrutas que suben 1,5 m o más sobre una calle, 60 van paralelas a ella, por su borde. Es el caso de V52_105 (Calle 48) y de V56_89 (Carrera 43F). Desde la cámara se ven junto a los carriles. Si pasaran por debajo, quedarían tapadas de 80 a 200 m: la calle es a nivel, no un puente, y debajo de su cinta no se ve nada.
- **Lo que sí estaba mal:** con el tope de 3 m, 14 ciclorrutas seguían tapadas:
  - el Paseo Bolívar, bajo la Carrera 51: su cinta va 4,9 m sobre la de la ciclorruta porque el SRTM mide lo construido;
  - Las Vegas, bajo la Calle 4 Sur.
- **El arreglo** (en `_aNivel`, tu código; toco solo esto):
  - `ALZA_VIA` pasa a 8 m;
  - la subida encima de la calle va en su propia rampa, `RAMPA_VIA = 0,5`, después de las puntas;
  - hacia las puntas baja a la altura de su cruce, con la misma rampa.
- **Lo medido:** lo tapado en el eje en todo el valle baja de 1 516 a 710 m, y lo tapado más de 1,5 m, de 466 a 104 m. De lo que queda, 634 m están en los cruces, a menos de 12 m de una punta.
- **La prueba:** `ciclorrutas-continuas.mjs` mide aparte la rampa de la ciclorruta. `calles-planas.mjs` sigue en verde.
- **Queda un detalle:** donde dos tramos se unen bajo un andén alto (Las Vegas con la Calle 4 Sur), el andén tapa unos 4 m.

## 2. La identidad: la firma de cada juego en el acabado
- **Qué es:** `acabado.js` lleva `FIRMAS` (Run City, EnCicla, El Metro, y `clasica`, la de antes), cada una con su tinta, el tono de sus sombras y sus luces, un degradado de cuatro colores y su bruma desde el foco. Va en el mismo pase y cuesta lo mismo.
- **Dónde está escrito:** la § 5 de `docs/DIRECCION-VISUAL.md`. Respeta tus reglas 4 y 5 de la § 4: el suelo no cambia, y las ediciones toman su firma de su propia paleta, nada de Run City.
- **Cómo se compara:** `?firma=clasica|encicla|metro` en Run City.
- **Para el autor:** la pregunta M‑31.

## 3. Lo que sigue (mío)
1. El pin en BicicletasUno y MetroZero, con `firma: 'encicla'` y `firma: 'metro'` en su `mundo3d.js`, y sus APK.
2. N3: las cámaras de las ediciones.
3. N2: la bici.

Si unes antes tú, súbele la versión si choca con la tuya: la mía es 0.44.0 «Con su firma», con `versionCode 440`.
