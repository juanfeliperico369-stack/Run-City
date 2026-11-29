# El Centro, craqueado de datos reales (F3 · A‑F3‑1, plan § 13)

> **El Claude A, 29‑nov‑2026.** Es la primera rebanada del valle: 88 sectores de 250 m, del río al Parque Bicentenario y de Prado a San Antonio. Sale de los datos abiertos, en el mismo formato de Orbe, para que la carga, la cámara, la carrera y el tráfico que funcionan en Orbe funcionen igual aquí.

## Cómo se arma

1. **Las fuentes, con el Motor del Valle** (`BicicletasUno/motor-valle`, versión 1.3.2 o más nueva):
   ```sh
   cd BicicletasUno
   env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY python3 motor-valle/geo/fetch.py   # Overture 2026‑10‑21 y SRTM: un minuto, unos 200 MB
   node motor-valle/motor.mjs sanear                                                  # la ley de soberanía vial y la rasante: unos 2 minutos
   ```
2. **El craqueo**, unos 10 segundos:
   ```sh
   python3 -B mundo/tuberia/valle/craquear.py --motor-valle ../BicicletasUno/motor-valle --zona centro
   ```
   Escribe `mundo/valle/ciudad/`: los sectores `V<col>_<fila>.json`, `indice.json` y `resumen.json`.
3. **La prueba** (también en la CI, `valle.yml`; tarda unos 6 segundos):
   ```sh
   python3 -B mundo/tuberia/valle/validar.py
   ```

## Qué hace con los datos

**Las vías** salen de `vias_m.bin` y `rasante.bin`:
- **la geometría es el eje exacto**, así que los cruces comparten vértice;
- la cota sale de la rasante, suavizada cada 5 m;
- **el ancho** es el de la malla vial oficial o el de su clase (`anchos.json`);
- **las capas**: los puentes y los pasos a desnivel van con `nivel` 1 o más y no cruzan las vías de abajo;
- **se nodan:** cada cruce a nivel comparte nodo, y cada vía se parte en el borde de su sector;
- se guarda la red conectada más grande; lo suelto se conecta fuera de la rebanada.

**Las huellas** salen de `huellas.parquet`:
- ya vienen saneadas: ninguna sobre una vía ni sobre el agua;
- **la altura** es la medida, o los pisos × 3 m + 1;
- **casi ninguna trae dato** (97 %). Para esas, una cuenta de pisos verosímil para su bioma y su tamaño, fija por su id. Se marcan con `altura_fuente: estimada`, para cambiarlas cuando haya catastro o cotejo;
- los 8 hitos de la ficha del Centro (G‑4) son la huella real que hay bajo su coordenada, con su nombre limpio y la altura de la ficha.

**El suelo.** El SRTM es un modelo de superficie: en el Centro mide también los techos, y entre calles deja lomas que no existen.
- Donde hay vías a menos de 70 m, el suelo se interpola de la rasante, porque las vías van a ras de piso.
- Se funde con el SRTM a medida que se alejan las vías.
- Bajo cada vía de la capa 0, el relieve es exactamente la rasante: lo que se ve es lo que se pisa.

**La soberanía vial con la geometría final.** El eje simplificado se corre unos centímetros, y el Motor del Valle deja sin recortar las casas confiables de OSM que rozan calles menores. Por eso:
- **la calzada queda libre:** lo que la pisa se recorta, y si queda muy chico, se quita;
- **el andén de cada tramo es el espacio que de verdad hay hasta la fachada**, con el nominal como tope: 1,3 m en calles de carros y 0,3 m en peatonales y ciclorrutas. En las calles angostas del Centro no se borran casas reales;
- ningún edificio queda dentro del ancho del tramo, que es lo que exige el validador de sectores.

**La base de cada edificio** es el punto más bajo del relieve final bajo su huella, el mismo relieve que dibuja el motor. Nada flota.

**El río Medellín** va en su cauce, como el agua de Orbe: puntos con su cota y su ancho.

**El índice, para cargarlo como a Orbe:**
- **las dependencias de cada sector:** los vecinos dueños de los nodos de sus tramos. El juego carga un sector con ellas y así no quedan huecos;
- **`tipo: valle`**, el marco de coordenadas, la atribución y la costa en el borde: en el valle todo es tierra;
- **el inicio:** sobre el eje de una calle de carros, en la parada de los buses al aeropuerto, a una cuadra del Parque Berrío;
- **los 27 barrios oficiales**, de las casillas de 80 m de los datos del juego del Motor del Valle (Catastro de Medellín). Cada sector lleva el barrio que más ocupa;
- **30 parques y plazas con su nombre:**
  - 20 traen la forma del área verde o la plaza de Overture, sin las calzadas ni los edificios, y el juego los viste con árboles, bancas y flores;
  - los otros 10 van como punto.
- **el paquete RCS1** del empaquetador oficial: 88 sectores y 753 KB, con el relieve exigido y las costuras a 1 mm.

## Las cifras (`resumen.json`)

| | |
|---|---|
| Sectores | 88, de 250 m (13 250–16 000 m al oriente y 25 000–27 000 m al norte) |
| Red vial | 143 km en 2649 tramos. Quedan 3,2 km sueltos en el borde |
| Ciclorrutas | 4,3 km en la red principal. Quedan 6,4 km en tramos sueltos: la red completa es el X‑1 de Eón |
| Puentes y desniveles | 42 tramos |
| Edificios | 7502: 54 con altura medida, 170 con sus pisos, 8 con la de la ficha y el resto estimada. Solo 8 se quitaron por pisar la calzada, y 83 se recortaron |
| Hitos | 8 de 9 con su huella (la Plaza de las Esculturas es una plaza) y 30 parques: 20 con su forma |
| Barrios | 27 oficiales, con su forma |
| Peso | 74 KB el sector más pesado, 3,3 MB en total |

**Atribución:**
- © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation;
- relieve SRTM (NASA), AWS Terrain Tiles;
- el saneamiento y la rasante son del Motor del Valle.

Va en el campo `fuente` de cada sector y debe ir en los créditos del juego.

## Lo que decidió el autor (29‑nov)
- **Un solo mundo del valle, el mejor hecho:** este, el contrato de 250 m.
  - La capa del juego del #48 (Claude B) pasa a cargarlo cuando el #50 entre a `main`.
  - Ya lo probé: con 5 líneas, su `?mundo=valle` carga este Centro y su prueba de los viajes pasa.
- **Las Palmas a escala real.**
- **Los nombres reales donde se puedan usar** (lugares públicos, calles, barrios, parques, edificios públicos e históricos); los referenciales, solo para marcas y empresas.

## Un hueco de los datos: las manzanas vacías
- En el Centro, Overture/OSM trae edificios en solo el 27 al 31 % del suelo, y en la realidad hay mucho más. Por eso quedan lotes vacíos.
- Les pasa igual a los dos craqueos: el de 500 m tiene el 27 % y este el 29 %.
- **El arreglo (A‑F3‑1c):** los datos de EnCicla marcan como construidas, desde el Catastro, las casillas de 10 m de cada manzana. Las que no tienen huella se llenan con edificios por lote.

## Lo que falta (y de quién es)

- **Verlo en el juego:**
  - la escena del motor lo puede cargar como cualquier mundo de sectores. Falta que el armado lo empaque (`datos/valle/`) y que la escena acepte `?mundo=valle`, con su punto de llegada (Claude A);
  - en el juego principal, con B‑R1 (Claude B).
- **La silueta del valle** (A‑F3‑2): las montañas de Barbosa a Caldas, en el índice.
- **Las alturas reales:** el catastro, o el cotejo de G‑F3‑1 y E‑F3‑2.
- **Las ciclorrutas completas**, con sus cruces: X‑1 de Eón.
- **Los semáforos reales:** hoy los cruces son de prioridad, y de cebra donde pasa una ciclorruta.
- **A escala de valle:** 40 × 50 km no caben en git a esta densidad.
  - En la F4, los sectores se arman en la CI con las fuentes y se publican, sin guardarlos en el repositorio.
  - Esta rebanada sí va en el repositorio, como Orbe.
