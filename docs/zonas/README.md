# Fichas Visuales de las 12 Zonas Detalladas del Valle de Aburrá (Encargo G‑4)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)** · 28 de noviembre de 2026.
> **Propósito:** Guía visual, arquitectónica y de lectura cenital (`~50°`) para las **12 zonas detalladas del Valle de Aburrá** definidas en `docs/PLAN-RUN-CITY.md` § 4.1 (para la fase **F3 y F4**, después de Orbe).
> **Reglas estrictas respetadas:**
> 1. **Ninguna medida se inventa:** las coordenadas (`lat`, `lon`), cotas (`cota_m`) y alturas estimadas provienen exclusivamente de `motorcity/docs/sitios/sitios.json`, `MetroZero/src/data/lugares.js` y `MetroZero/src/data/red.js`. Toda dimensión física de huella, ancho de vano o altura sin registro verificado queda marcada explícitamente como **`por medir`** para que **Codex** la levante de OpenStreetMap / Motor del Valle.
> 2. **Cero marcas comerciales en Run City (R4 / § 11.5):** cada ficha distingue el **nombre limpio en Run City** («Las Bicis», «El Transporte Público», edificios por su nombre cívico/arquitectónico) frente al uso de nombres de referencia en los juegos derivados (**EnCicla** y **El Metro**).
> 3. **Estética «Maqueta viva al sol» (G‑3):** volúmenes planos y facetados, cero texturas fotográficas, nada pintado en el suelo, transparencia `0.28` en edificios altos o viaductos que tapen al jugador y contraste nocturno claro.

---

## Índice de las 12 zonas detalladas

| # | Zona (§ 4.1 del plan) | Archivo | Eje / Comuna | Cota aprox. | Hitos principales reconocibles | Conexión de movilidad (sin marcas) |
|---:|---|---|---|---|---|---|
| 1 | **Centro · La Candelaria** | [`centro.md`](./centro.md) | Comuna 10 (Centro histórico) | `1.481–1.517 m` | Torre Aguja Textil (Coltejer), Palacio Ajedrezado, Plaza de las Esculturas, Museo, Basílica, Catedral de Ladrillo, Palacio Nacional, Teatros | Estaciones Parque Berrío, San Antonio y Prado; ciclorruta Carabobo y Av. La Playa |
| 2 | **Eje Cívico · La Alpujarra** | [`eje-civico.md`](./eje-civico.md) | La Alpujarra / Plaza Cisneros | `1.472–1.480 m` | Complejo Cívico, Torre de Vidrio junto al río, Plaza Mayor, Parque Pies Descalzos, Teatro Metropolitano, Bosque de Luces, Vásquez/Carré, Antigua Estación | Estaciones Alpujarra, Exposiciones y Cisneros; puente peatonal hacia Parques del Río |
| 3 | **Parques del Río** | [`parques-del-rio.md`](./parques-del-rio.md) | Corredor del Río Medellín | `~1.475 m` (`por medir`) | Parque sobre corredor soterrado, puentes peatonales de madera y acero, terrazas arboladas y espejos de agua | Ciclorruta ribereña continua (`#E76F51`) y empalme directo con Eje Cívico y Cerro Nutibara |
| 4 | **Atanasio Girardot** | [`atanasio-girardot.md`](./atanasio-girardot.md) | Laureles – Estadio (Comuna 11) | `~1.484 m` | Estadio Atanasio Girardot, coliseos de la Unidad Deportiva, Bulevar de la 70, trazado circular arbolado de Laureles | Estaciones Estadio, Suramericana y Floresta (Línea B); ciclorruta de la 70 y la 74 |
| 5 | **Distrito Norte** | [`distrito-norte.md`](./distrito-norte.md) | Aranjuez / Carabobo Norte | `1.461–1.471 m` | Cuatro Cubos Rojos (Parque Explora), Orquideorama y Jardín Botánico, Cúpula del Planetario, Parque de los Deseos, Ciudad Universitaria, Ruta N, Parque Norte | Estaciones Universidad y Caribe; corredor de ciclorruta Carabobo Norte |
| 6 | **Ciudad del Río** | [`ciudad-del-rio.md`](./ciudad-del-rio.md) | Sur del corredor del río | `~1.488 m` | Museo de Arte Contemporáneo (MAMM · cajas apiladas y ladrillo), Parque lineal de césped y torres modernas de vivienda | Estación Industriales (intermodal tren + bus articulado) y ciclorruta de Las Vegas |
| 7 | **Puente de la 4 Sur** | [`puente-4-sur.md`](./puente-4-sur.md) | Cruce Río Medellín (Guayabal ↔ Poblado) | `por medir` | Pilones inclinados atirantados del Puente Gilberto Echeverri Mejía, paso elevado (`nivel: 1`) y rampa de acceso desde el Olaya Herrera | Ciclovía protegida sobre el tablero del puente y enlace con Aguacatala / Olaya Herrera |
| 8 | **El Poblado** | [`poblado.md`](./poblado.md) | Comuna 14 · Remate de **Las Palmas** | `~1.550 m` | Parque Lleras, Parque del Poblado (iglesia y plaza fundacional), corredor verde de la quebrada La Presidenta y **llegada de la bajada de Las Palmas** | Estación Poblado; puerta de llegada del descenso de `4,5 km` desde Rionegro (R13) |
| 9 | **Cerro Nutibara** | [`cerro-nutibara.md`](./cerro-nutibara.md) | Belén · Cerro tutelar central | `~1.547 m` | Pueblito Paisa (plaza de piedra, capilla blanca y balcones de colores), mirador 360°, Teatro al aire libre Carlos Vieco y vía en espiral | Estación Exposiciones / Industriales al pie; subida y bajada en bici alrededor del cerro |
| 10 | **Comuna 13** | [`comuna-13.md`](./comuna-13.md) | San Javier · Ladera occidental | `por medir` | Escaleras Eléctricas cubiertas al aire libre, corredor de murales coloridos, terrazas miradores, zona de *freerun*/skate y torres de cable | Estación San Javier (fin Línea B + inicio Cable Línea J); reto de trucos y *parkour* |
| 11 | **Tranvía de Ayacucho** | [`tranvia-ayacucho.md`](./tranvia-ayacucho.md) | Centro – Buenos Aires (loma oriental) | `por medir` | Corredor verde y peatonal sobre llantas (`4,2 km`, 9 paradas), Pabellón del Agua, fachada patrimonial de Buenos Aires y cruces con cebras | Línea T desde San Antonio hasta Oriente; empalme con Cables Línea M y Línea H |
| 12 | **Santo Domingo Savio** | [`santo-domingo.md`](./santo-domingo.md) | Popular (Comuna 1 · Ladera nororiental) | `~1.827 m` | Tres rocas negras facetadas (Parque Biblioteca España), estación aérea de cable, mirador nocturno del valle y casas de ladrillo con zócalo `-6 m` | Cable Línea K desde Acevedo (`2,07 km`) y empalme con Cable Línea L hacia bosque/parque superior |

---

## Zonas regionales conectadas por historia (Decisión R13 · F3 y F4)

| # | Corredor / Subregión (R13) | Archivo | Fase | Cota aprox. | Hitos principales reconocibles | Conexión de movilidad y vehículos |
|---:|---|---|---|---|---|---|
| R1 | **Rionegro · Aeropuerto y Bajada de Las Palmas** | [`rionegro-las-palmas.md`](./rionegro-las-palmas.md) | **F3** | `2.140 → 1.550 m` | Aeropuerto de Oriente, Alto de Las Palmas, Dos Miradores panorámicos del Valle y descenso de `4,5 km` con neblina *low-poly* | Bicicleta de descenso entregada por el Señor Lugares; llegada a [`poblado.md`](./poblado.md) y vuelos de regreso a Orbe |
| R2 | **Guatapé · Piedra del Peñol y Embalse** | [`guatape-penol.md`](./guatape-penol.md) | **F4** | `~1.887–2.100 m` | El Gran Monolito (`~220 m`), Malecón y Plazoleta de los Zócalos, Muelle anfibio EMSAY e Islas de los Buzones (*easter eggs* de secuela) | Transición tierra–agua hacia los 4 vehículos acuáticos (`Kayak`, `Bote de Pedales`, `Lancha Eléctrica EMSAY`, `Velero Ligero`) |

