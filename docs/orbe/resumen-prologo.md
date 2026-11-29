# Prólogo en Orbe, Bajada por Las Palmas, Valle de Aburrá y Catálogo de Misiones (Encargo G‑6)

> **Propósito:** Resumen narrativo y de diseño de misiones para el autor, acompañando los guiones estructurados en `contenido/run-city/guion.json` (`54 líneas`), `contenido/encicla/guion.json` y `contenido/metro/guion.json`.
> **Reglas:** Español de Colombia, para todo público, cero marcas reales en Run City («Las Bicis» y «El Transporte Público») y cero nombres de IA.

---

## 1. Resumen narrativo para el autor

1. **El despertar en Orbe (Sede de EMSAY):**
   La historia arranca un domingo a las seis de la mañana en la **Sede de EMSAY** (`Sector C2`), en el centro de **Orbe**. La rotativa amanece en blanco con una nota misteriosa (*«Las palabras se fueron a rodar»*) mientras una ráfaga costera esparce las páginas de la edición por toda la isla. La **Editora de EMSAY** y **Doña Correo** ponen al protagonista en marcha —empezando a pie y en su primer vehículo— por la red de ciclovías coral de la isla.
2. **Los personajes de Run Scooter y las pistas del Señor Lugares:**
   A medida que recorre el Malecón del Caribe, el Puente del Río Mundo, Puerto Viejo, Pequeña Lagos, el Barrio Sakura y las Lomas del Norte, el jugador aprende cada mecánica con los **mentores de Orbe**:
   - **Doña Correo** (entregas precisas a buzones y kioscos);
   - **Kiko Parkour** (saltos y atajos a pie en Pequeña Lagos);
   - **La Patinadora** (cambios ágiles de carril y *near-miss* en Avenida Neón);
   - **Maestra Freno** (frenado en semáforos en rojo y control en bajadas en el Puente del Río Mundo y el Bosque Nublado);
   - **Ollie** (*ollies* y deslizamiento por barandas en Barrio Sakura);
   - **Entrenador Tito** (gestión del aliento e impulso en Sabana Dorada);
   - **Capitana Cometa** (duelos contra rivales y el Jetpack en el Puerto Nórdico);
   - y el recuerdo de **Don Gustavo** en la cruz del **Kilómetro Cero**.
   En cada hito el jugador descubre **pistas firmadas por el Señor Lugares (`S. L.`)**, un mentor legendario que parece estar evaluando su pulso antes de un viaje mayor.
3. **La gran noticia y el vuelo a Rionegro:**
   Al completar las entregas de la isla, la Editora detiene la sala de redacción con un boletín histórico: **EMSAY abre nueva sede en el Valle de Aburrá** y ha elegido al protagonista como su nuevo cartero pionero. Tras una carrera contrarreloj hasta el **Aeropuerto de Orbe** (`Sector F3`), la Editora le entrega un sobre sellado del Señor Lugares y despega el vuelo cinematográfico hacia las montañas de Antioquia.
4. **Aterrizaje en Rionegro y bajada por Las Palmas:**
   El avión aterriza en el **Aeropuerto de Rionegro** (`~2.130 m s. n. m.`). Siguiendo las instrucciones del sobre y la decisión **R13**, el jugador puede bajar **en bicicleta u otro vehículo** por el tramo jugable condensado de **Las Palmas** (`~4,5 km` a `14–16 m/s`, unos `4,8 a 5,4 min`, con trazado y cotas exactas *por medir* sobre el DEM oficial en F3) acompañado por la voz en radio del **Señor Lugares**. Al despejarse la neblina *low-poly* en el mirador, se abre abajo toda la maqueta del Valle de Aburrá iluminada.
5. **El Valle de Aburrá y Guatapé:**
   Al pie de la montaña el Señor Lugares lo recibe en persona y le presenta a sus dos grandes aliados del valle: **Gómez**, director de **«Las Bicis»** (donde gana sus primeras **hojas**), y **Rosalba**, directora de **«El Transporte Público»** (donde gana sus primeros **créditos**). Desde allí el jugador recorre libremente de Barbosa a Caldas, puede volar de regreso a Orbe desde Rionegro o desde el **Olaya Herrera**, y desbloquea la carretera del **Bosque de Lagos** hacia el embalse de **Guatapé** para explorar con vehículos acuáticos.

---

## 2. Catálogo de 10 misiones cortas (3 a 5 minutos)

> **Nota sobre economía y continuidad (cotejo G‑6):**
> - En **Orbe (Capítulo 1 · `M-01` a `M-05`)** solo se ganan **páginas** editoriales (más **estrellas** de prestigio por logros que se gastan únicamente en Orbe, decisión del autor del 28‑nov‑2026). Las cifras `40, 60, 70, 90 y 120 páginas` coinciden 1:1 con [`contenido/run-city/prologo.json`](../../contenido/run-city/prologo.json) y [`contenido/run-city/misiones-prologo.json`](../../contenido/run-city/misiones-prologo.json), sujetas a balance final del autor.
> - La **Pista #2** corresponde a la placa y los semáforos del Puente del Río Mundo (`M-02`); la **Pista #6** se coordina en el Patio Norte del Reloj `[1360, 1200]` sin mover hitos narrativos de forma unilateral.
> - Las cifras de **F3 y F4 (`M-06` a `M-10`)** son borradores de diseño no definitivos. Para respetar la continuidad del guion, `M-06` entrega solo páginas, las **primeras hojas** llegan con **Gómez** en `M-07` y los **primeros créditos** llegan con **Rosalba** en `M-08`.

### Capítulo 1 · Orbe (Prólogo jugable · Fases F1 y F2)

| Código | Nombre | Duración | Ruta por sectores | Personajes | Objetivo y mecánica principal | Recompensas (solo páginas en Orbe) |
|---|---|---|---|---|---|---|
| **M-01** | *Tinta Fresca en el Malecón* | 3 min | Plaza de la Rotativa (`C2`) → Alameda del Correo (`D3`) → Malecón Este (`D4`) | Editora de EMSAY, Doña Correo | Recoger 12 páginas perdidas y hacer 3 entregas antes de que el viento las lleve al mar. Enseña aceleración arcade, curvas abiertas y carril coral. Desbloquea **Pista #1 (`S. L.`)**. | 40 páginas (+3 ★ logro) |
| **M-02** | *Pulso del Puente* | 3,5 min | Plaza de la Rotativa (`C2`) → Ribera Central / Puente del Río Mundo (`C3`) → Barrio Brújula (`B2`) | Editora de EMSAY, Maestra Freno | Entregar 3 paquetes respetando la placa, los semáforos y la señalización en los cruces con tráfico cruzado. Desbloquea **Pista #2 (`S. L.`)**. | 60 páginas (+3 ★ logro) |
| **M-03** | *Atajo entre Contenedores* | 4 min | Puente del Río Mundo (`C3`) → Pequeña Lagos (`B3`) → Puerto Viejo (`A3`) → Astillero (`A2`) | Editora de EMSAY, Kiko Parkour, Capitana Cometa | Elegir en las bifurcaciones entre la vía ancha (`4,5 m`) o los pasillos estrechos (`2,2 m`) entre contenedores y canales. Desbloquea **Pista #3 (`S. L.`)**. | 70 páginas (+3 ★ logro) |
| **M-04** | *Bajada de Colina del Viento* | 4 min | Loma Alta / Bosque Nublado (`B1`) → Mirador del Río (`C1`) → Colina del Viento (`D1`) → Barrio Sakura (`D2`) → EMSAY (`C2`) | Editora de EMSAY, Entrenador Tito, Ollie | Subir por las lomas del norte a recoger una plancha editorial y bajar usando freno antes de cada curva hasta la Rotativa. Entrenamiento para Las Palmas. Desbloquea **Pista #4 (`S. L.`)**. | 90 páginas (+3 ★ logro) |
| **M-05** | *Último Llamado en Terminal del Este* | 5 min | Sede EMSAY (`C2`) → Avenida Neón (`D3`) → Parque de las Hojas (`E2`) → Distrito Pista (`E3`) → Aeropuerto (`F3`) | Editora de EMSAY, La Patinadora, Señor Lugares (sobre) | Carrera continua cruzando Orbe de punta a punta antes del cierre del vuelo hacia Rionegro. Entrega **Pista #5 (`S. L.`)** y activa la cinemática de viaje. | 120 páginas (+3 ★ logro) + vuelo a Rionegro |

### Capítulo 2 · Transición Las Palmas y Valle de Aburrá (Fase F3 · borrador de diseño)

| Código | Nombre | Duración | Escenario | Personajes | Objetivo y mecánica principal | Recompensas (borrador F3) |
|---|---|---|---|---|---|---|
| **M-06** | *Bajada por Las Palmas* | ~5 min (`4,8–5,4 min` a `14–16 m/s`) | Aeropuerto de Rionegro → Tramo jugable condensado de Las Palmas (`4,5 km`, `por medir` en DEM) → Entrada al Valle | Señor Lugares (por radio y en persona al final) | Descenso continuo **en bicicleta u otro vehículo** (R13) con impulso por pendiente (`1.35x` en tramos de `-4 %` a `-8 %`), peraltes suaves, neblina *low-poly* que se abre en el mirador y HUD adaptativo de velocidad. | 60 páginas + Apertura del Valle |
| **M-07** | *Estación por Estación* | 4 min | Corredor central de ciclorrutas del Valle (Centro / Parques del Río / Estadio) | Señor Lugares, **Gómez** (*Las Bicis*) | Registrarse en *Las Bicis*, recorrer 4 estaciones azules y repartir la primera edición local de EMSAY antes de la hora pico. | 40 páginas, **90 hojas (primeras hojas)** + Primera bici y casco |
| **M-08** | *Como Relojito* | 4 min | Eje troncal elevado y estaciones de *El Transporte Público* | **Rosalba** (*El Transporte Público*) | Coordinar una entrega exprés combinando rodada hasta la estación y transbordo puntual bajo la guía de Rosalba. | 40 páginas, **380 créditos (primeros créditos)** + Tarjeta de créditos |
| **M-09** | *Doble Pulso del Valle* | 5 min | Ciclorrutas de *Las Bicis* y corredores de *El Transporte Público* (norte–sur) | Señor Lugares, Gómez y Rosalba | Carrera abierta intermodal combinando atajos en ciclorruta y tramos del sistema para rescatar una edición especial dispersa por el valle. | 60 páginas, 130 hojas, 520 créditos |

### Capítulo 3 · Bioma Acuático en Guatapé (Fase F4 · borrador de diseño)

| Código | Nombre | Duración | Escenario | Personajes | Objetivo y mecánica principal | Recompensas (borrador F4) |
|---|---|---|---|---|---|---|
| **M-10** | *Páginas sobre el Agua* | 4 min | Carretera Bosque de Lagos → Embalse, Peñón e islotes de **Guatapé** | Señor Lugares, Editora de EMSAY | Estrenar vehículo acuático ligero trazando curvas con estela blanca entre boyas, muelles de zócalos e islotes para rescatar páginas selladas flotantes. | 60 páginas, 100 hojas, 480 créditos + Exploración acuática libre |
