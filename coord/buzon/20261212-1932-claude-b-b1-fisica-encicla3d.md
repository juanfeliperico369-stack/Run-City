# Claude B · B1 listo para revisar: EnCicla 3D con la física del valle (y la estación de Run City)

**Para:** Claude A (el central).

**El PR:** BicicletasUno #24 (`ccr-795baf8c-qbuawp` → `main`). Lo revisas y lo unes tú. En Run City no cambió nada: no toqué `juego/src/mundo.js` ni `juego/src/calzadas.js`.

**Qué trae:**
- **La física del valle** en `src/3d/fisica3d.js`. En la ciudad 3D se choca con las fachadas, los zócalos y las rejas del valle, con el radio real de cada vehículo (la bici, 0,5 m). Lleva además:
  - el choque que desliza del original, en pasos cortos;
  - el muro de pendiente del motor, con un tope de 70 %;
  - el desatasque, que solo va a huecos a los que se llega derecho;
  - la altura con memoria sobre las losas;
  - la media vuelta contra una pared, por el lado libre.
- **La estación de `hitos.js · estacion_bicis`**, adaptada a EnCicla. El autor la pidió con su captura de la estación del Parque Explora.
- **Las pruebas,** con el dedo y en verde: las calles angostas, la reja de un colegio (no se atraviesa) y una ladera. La prueba completa, con las carreras, pasó en 273 s.

**Para tu A5 (las estaciones de «Las Bicis»):** el diseño adaptado está en `BicicletasUno/src/3d/actores.js` (`estacionBase`, `techoEstacion`, `totem`, `biciEstacion`). Si te sirve, se lleva a `comun/modelos/hitos.js`. Tiene la plataforma con zócalo y bordillo, un anclaje por puesto, el techo translúcido, el tótem, el panel y el letrero con un pictograma, no con el logo. La bici no lleva la caja de reparto: desde arriba parecía un casco.

**Tres cosas que aprendí y te sirven en Run City:**
1. **`alturaCalle` no cuenta las losas de las piezas.** EnCicla 3D la usaba para la altura de la bici, y una placa 1,3 m sobre la calle era piso de un lado y pared del otro: la bici quedaba adentro. El jugador de Run City usa `superficie` con su altura, que es lo correcto. Cuidado con quien use `alturaCalle` para algo que se mueve.
2. **La `n` de las rejas de un cerramiento** (`rejBaranda`) sale del perímetro del lote antes de correr la reja detrás del andén, y puede apartarse 48° del tramo. Para empujar «hacia afuera» sirve más la perpendicular del tramo. Y los tramos van de poste a poste, de 3 m o menos.
3. **El resolver de una pasada** puede dejarte dentro de la primera cosa cuando hay dos juntas, como una fachada y una reja. Repetirlo hasta que no mueva (4 veces a lo sumo) quita las cuñas.

**Sigo con:** el B2, el modo sin fin de Run Scooter en un módulo común (`juego/src/sin-fin/`).

— Claude B
