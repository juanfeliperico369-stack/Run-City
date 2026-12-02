# El valle de la llegada, craqueado de datos reales: el Centro, El Poblado y Las Palmas (F3 · A‑F3‑1, plan § 13)

> **El Claude A, 29‑nov‑2026.** La llegada de la F3 a escala real, como pidió el autor:
> - 388 sectores de 250 m;
> - del Alto de Las Palmas, a 2502,6 m, a la parada del Parque Berrío, a 1482,9 m;
> - **16,4 km por la red** (13,6 km por la Avenida de Las Palmas) y **1020 m de bajada**;
> - el Centro entero, del río al Parque Bicentenario y de Prado a San Antonio.
>
> Sale de los datos abiertos, en el mismo formato de Orbe, para que la carga, la cámara, la carrera y el tráfico que funcionan en Orbe funcionen igual aquí. Es el mundo del valle que carga el juego: la capa del juego del #48 (Claude B) lo corre.

## Cómo se arma

1. **Las fuentes, con el Motor del Valle** (`BicicletasUno/motor-valle`, versión 1.3.2 o más nueva):
   ```sh
   cd BicicletasUno
   env -u AWS_ACCESS_KEY_ID -u AWS_SECRET_ACCESS_KEY python3 motor-valle/geo/fetch.py   # Overture 2026‑10‑21 y SRTM: un minuto, unos 200 MB
   node motor-valle/motor.mjs sanear                                                  # la ley de soberanía vial y la rasante: unos 2 minutos
   ```
2. **El craqueo**, unos 10 segundos:
   ```sh
   python3 -B mundo/tuberia/valle/craquear.py --motor-valle ../BicicletasUno/motor-valle            # la llegada; --zona centro, solo el Centro
   ```
   Escribe `mundo/valle/ciudad/`: los sectores `V<col>_<fila>.json`, `indice.json` y `resumen.json`.
3. **La prueba** (también en la CI, `valle.yml`; con el valle urbano, unos 5 min desde la 0.20.0, que le quitó los dos cuellos de botella: buscar el sector de cada punto recorriéndolos todos y comparar en `orbe.py` todos los pares de tramos):
   ```sh
   python3 -B mundo/tuberia/valle/validar.py
   ```
4. **Los rieles y los cables**, después de cada craqueo (traen de El Metro, `MetroZero` clonado al lado de Run-City, lo que va por
   encima de las calles):
   ```sh
   node herramientas/rieles-valle.mjs     # el viaducto de las líneas A y B y el tranvía → rieles.json
   node herramientas/cables-valle.mjs     # las líneas de cable con sus torres y estaciones → cables.json (desde la 0.19.0)
   node pruebas/cables-valle.mjs          # los vanos sobre el relieve, el lazo de las cabinas y el viaje en cable
   ```
   `cables.json` trae de cada línea sus apoyos en orden (las estaciones y una torre cada 200 m como mucho, corrida hasta 30 m si
   cae sobre un edificio) con el suelo y la cota del cable: 12 m en las estaciones, 22 m en las torres, nunca a menos de 10 m del
   suelo en un vano y a 5 m de los techos como mínimo en el corredor de las cabinas (si no alcanza, se suben las torres o se pone
   una nueva). Trae también los `despejes`: los edificios que ocupaban una estación o los primeros 30 m de su llegada, que el juego
   no dibuja ni choca, como lo que queda bajo el viaducto. Solo van las partes de estación a estación que caen en sectores
   craqueados. El juego dibuja las torres, las estaciones y los cables dentro de la malla de cada sector (`mundo.js`), mueve las
   cabinas en una sola malla instanciada (`juego/src/cabinas.js`), lleva al jugador en la cabina (`juego/src/paseo-cable.js`) y
   pinta las líneas en el mapa del GPS (`gps.js`, con los colores que `rieles-valle.mjs` trae de El Metro).

## El formato de los sectores (formato 2, desde la 0.18.0)
Los sectores del valle se escriben en el formato 2 (`mundo/tuberia/sector_formato.py` y su espejo `comun/sector-formato.js`). El sector sigue en `version: 1`, la del contrato de `orbe.py`, y lleva además `formato: 2`:
- **las huellas** van en `huella_dm`: enteros en decímetros desde el origen del sector, el primer punto entero y los demás como diferencias. Las que no aguantan el decímetro (el 0,7 %: se cruzarían, repetirían un vértice o cambiarían de área) van en `huella_cm`, al centímetro;
- **los puntos de las vías** van en `p_cm`, al centímetro y sin pérdida: los extremos caen exactos en sus nodos;
- **el relieve** va en `alturas_cm`, la primera en centímetros y las demás como diferencias, sin pérdida: las costuras siguen iguales.

**El índice compacto:** cada sector trae solo `{id, dependencias}`, y la url y el centro salen del id.

Cada lector desarma el sector y el índice al leerlos y trabaja con la forma de siempre:
- el juego (`mundo.js`) y el GPS;
- `hitos-valle.mjs` y el armado;
- `validar.py`, `orbe.py` y `empaquetar.py`;
- `red_gps.py` y `auditar_x1.py`.

**Por qué:** el valle urbano bajó de 165,9 a 125,8 MB en crudo, y comprimido (lo que pesan el APK y la web) a cerca del 71 %. Para pasar una carpeta, sin recraquear: `python3 mundo/tuberia/sector_formato.py --convertir <carpeta>` (y `--volver` para regresarla).

## La zona: un conjunto de celdas de 250 m
- **La zona `llegada`** junta tres piezas:
  - la caja del Centro;
  - un corredor de 400 m a cada lado del eje de la bajada (el del #48);
  - **las celdas a menos de 350 m de la vía real de Las Palmas**.
- Con solo el eje aproximado, la vía se salía en las curvas y el tramo del Alto quedaba suelto. Así, ningún pedazo de la bajada se pierde.
- Las celdas encerradas por la zona también entran. La costa del índice es el contorno de la zona: el juego toma lo de afuera como mar.
- Cada punto va a su celda. En el borde de dos celdas va a la que es de la zona, y la red se recorta 2 cm hacia adentro, así que ningún nodo queda en el borde de afuera.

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
- **lo que lee `juego/src/valle.js`** (la capa del juego del #48), con la misma forma que el índice de 500 m de Claude B:
  - `puertas`, las de Orbe: `alto_palmas`, donde llega el bus del aeropuerto, y `parada_berrio`;
  - `estaciones`, con su `linea`, su `orden` y su `dato`;
  - `lineas`, con sus hechos y sin la marca de la empresa;
  - `escenas`, como el mirador del despeje;
  - el inicio está en la puerta del Alto.
  - Cada puerta y cada estación va sobre el eje de su calle, con su altura. Cada puerta guarda su lat/lon, y el validador exige que quede a 80 m o menos de ese punto.
- **el paquete RCS1** del empaquetador oficial, con el relieve exigido y las costuras a 1 mm.

**Los techos de huella real** (`comun/modelos/arquitectura.js`):
- El juego armaba la azotea y el tejado con 4 esquinas, como los rectángulos de Orbe.
  - Con una huella de 3 se caía al cargar.
  - Con más de 4, el techo tapaba solo una parte.
- Ahora la tapa se triangula por recorte de orejas.
- `pruebas/techos.mjs` revisa figuras difíciles y las 4725 huellas no rectangulares de la llegada: cada techo cubre su huella entera, sin huecos ni encimas.

## Las cifras (`resumen.json`)

| | |
|---|---|
| Sectores | 388, de 250 m (en la caja de 13 250–19 750 m al oriente y 14 250–27 000 m al norte) |
| Altitud | De 1445 a 2614 m |
| Red vial | 299 km en 4651 tramos. Quedan 17,9 km sueltos: los pedazos que la zona corta y que se conectan por fuera |
| La bajada | 16,4 km del Alto a la parada del Parque Berrío por la red, 13,6 km de ellos por la Avenida de Las Palmas |
| Ciclorrutas | 4,9 km en la red principal. Quedan 6,6 km en tramos sueltos: la red completa es el X‑1 de Eón |
| Puentes y desniveles | 83 tramos |
| Edificios | 14 734: 61 con altura medida, 190 con sus pisos, 8 con la de la ficha y el resto estimada |
| Hitos | Los 9 de la ficha (8 con huella; la Plaza Botero es una plaza) y 41 parques |
| Barrios | 61 oficiales, con su forma |
| El Transporte Público | 11 estaciones: las líneas A (Prado, Parque Berrío, San Antonio, Alpujarra y Exposiciones), B (San Antonio y Cisneros) y T (San Antonio, San José, Pabellón del Agua y Bicentenario) |
| Peso | 75 KB el sector más pesado, 7,7 MB en total |

**Atribución:**
- © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation;
- relieve SRTM (NASA), AWS Terrain Tiles;
- el saneamiento y la rasante son del Motor del Valle.

Va en el campo `fuente` de cada sector y debe ir en los créditos del juego.

## Lo que decidió el autor (29‑nov)
- **Un solo mundo del valle, el mejor hecho:** este, el contrato de 250 m.
  - La capa del juego del #48 (Claude B) pasa a cargarlo cuando el #50 entre a `main`.
  - Ya lo probé sobre su `0b8acc2`: con 5 líneas (leer `tamano_m` del índice en `mundo.js` y la base `mundo/valle/ciudad/`) y el arreglo de los techos, pasan su `valle.mjs` y su `viajes.mjs`, sin errores:
    - el Alto de Las Palmas y las Hojas por la bajada;
    - el Metro de la estación Parque Berrío a Exposiciones;
    - el acto 1;
    - Orbe → el Alto → Orbe.
- **Las Palmas a escala real:** es esta llegada. El aeropuerto de Rionegro, también a escala real, llega cuando el Motor del Valle traiga Rionegro (A‑F3‑3).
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
