# Diseño de Orbe · Isla Autónoma Editorial (3 × 2 km · Encargo G‑0)

> **Propósito:** Especificación maestra del diseño espacial, urbano, narrativo y técnico de **Orbe**, la isla ficticia con autonomía propia y sede principal de la editorial **EMSAY** (decisiones **R3, R10, R11, R12 y R13** de `docs/PLAN-RUN-CITY.md`).
> **Enlace con repositorios:** Todas las zonas, paletas, mentores y páginas están enlazadas directamente con `RunRunZero/src/data.js` (`líneas 91–123, 197–206, 230`) y `RunRunZero/src/story.js` (`líneas 2–115`), y cumplen el contrato de sectores `version: 1` de `mundo/tuberia/README.md`.
> **Planos y conceptos visuales adjuntos (sin texto ni logos):** `docs/orbe/plano-orbe.png`, `docs/orbe/plano-orbe.svg` y `docs/arte/concepto-camara-orbe.png`.

---

## 1. Principio urbano y partición por sectores

Orbe mide **`3.000 m` de oeste a este (`x ∈ [0, 3000]`) por `2.000 m` de norte a sur (`z ∈ [0, 2000]`)**, diseñada con lógica de ciudad real (puerto, zona industrial, centro editorial, corredor residencial, canales, lomas y aeropuerto) y dividida en la **misma cuadrícula de sectores** que usará el Valle de Aburrá.

- **Sistema de coordenadas métrico (`version: 1`, `unidad: "m"`):**
  - Origen `[0, 0]` en la esquina suroeste del dominio marino; `x` crece hacia el este (`0 → 3000 m`), `z` crece hacia el norte (`0 → 2000 m`) y `altura_m` mide la cota sobre el nivel del mar (`0 → 135 m`).
- **Malla de sectores:** 6 columnas (`A` a `F`, cada una de `500 m` en `x`) por 4 filas (`1` al norte a `4` al sur, cada una de `500 m` en `z`) = **24 sectores de `500 × 500 m`** (con subdivisión opcional a `250 × 250 m` —96 subsectores— en el núcleo denso `C2`–`C3` para garantizar paquetes de hasta `200 KB`).
- **Eje geográfico principal:** el **Río Mundo** (`nivel: -1`) nace en las lomas y lagunas del norte (`B1`–`C1`, cota `58 m`), cruza la isla separando el costado oeste (portuario, industrial, canales y bosque nublado) del costado este (centro editorial, cerezos, sabana, costa y aeropuerto), pasa bajo el **Puente del Río Mundo** (`C3`, `nivel: 1`) y desemboca en la bahía sur (`C4`, cota `0 m`).
- **Regla de circulación continua:** ningún edificio, árbol, farola ni contenedor invade el ancho útil (`ancho_m / 2`) de una calzada o ciclovía. Todas las esquinas tienen radio de giro claro bajo la cámara cenital inclinada (`~50°`).

### Mapa esquemático de sectores (6 × 4 · cada celda = 500 × 500 m)

| Fila \ Col | A (`x: 0..500`) | B (`x: 500..1000`) | C (`x: 1000..1500` · Eje Río Mundo) | D (`x: 1500..2000`) | E (`x: 2000..2500`) | F (`x: 2500..3000`) |
|---|---|---|---|---|---|---|
| **1 (Norte · `z: 1500..2000`)** | **Bosque de Lagos** (`zona_15`) | **Loma Alta · Bosque Nublado** (`zona_09`) | **Mirador del Río · Alto Andino** (`zona_10`) | **Colina del Viento · Nevado** (`zona_14`) | **Sabana Dorada Norte** (`zona_06`) | Mar / Acantilado Este |
| **2 (`z: 1000..1500`)** | **Astillero Seco** (`zona_12`) | **Barrio Brújula · La Medina** (`zona_04`) | **Plaza de la Rotativa · Centro de Orbe** (`zona_01`) | **Barrio Tinta · Barrio Sakura** (`zona_02`) | **Parque de las Hojas · Sabana** (`zona_06`) | **Terminal del Este · Desierto** (`zona_13`) |
| **3 (`z: 500..1000`)** | **Puerto Viejo · Puerto Nórdico** (`zona_03`) | **Pequeña Lagos (Canales)** (`zona_05`) | **Ribera Central · Puente del Río Mundo** (`zona_11`) | **Alameda del Correo · Av. Neón** (`zona_07`) | **Distrito Pista** (`zona_13`) | **Aeropuerto de Orbe · Pista** (`zona_13`) |
| **4 (Sur · `z: 0..500`)** | **Muelles y Ruta Costa** (`zona_12`) | **Malecón Oeste** (`zona_08`) | **Desembocadura Río Mundo** (`zona_08`) | **Malecón Este · Playa** (`zona_08`) | **Paseo Faro Este** (`zona_12`) | Mar del Caribe |

---

## 2. Hitos arquitectónicos y puntos de orientación cenital

Cada hito actúa como brújula visual desde arriba para que el jugador se ubique sin depender de un minimapa pequeño, y define su huella abierta (`objetos[].huella`) respetando el margen vial:

1. **Sede de EMSAY, la Rotativa y el Kilómetro Cero (`Sector C2`, `[1350, 1180, altura_m: 15]`):**
   - **Huella:** `[[1310, 1150], [1395, 1150], [1395, 1225], [1310, 1225]]` (altura `28 m`, torre del reloj `38 m` con el reloj adelantado 5 minutos de `story.js:109`).
   - **Diseño:** edificio escalonado en concreto crema (`#E8E4C4`) con acentos azul petróleo EMSAY (`#0E6378`) y cobalto (`#2E5EAA`). En su azotea y sala de máquinas gira la gran **Rotativa** estilizada visible desde varios sectores. En el tercer piso están la biblioteca interna (`story.js:53`) y la puerta con placa `«S. L.»`. Frente a su acceso (`[1350, 1110]`) está la cruz del **Kilómetro Cero** (`story.js:57, 93`), donde descansa la bicicleta antigua de **Don Gustavo** y arranca la aventura.
2. **Puente del Río Mundo (`Sector C3`, `[1350, 750, altura_m: 24, nivel: 1]`):**
   - **Huella de estribos:** `[[1325, 680], [1375, 680], [1375, 820], [1325, 820]]`.
   - **Diseño:** puente atirantado en acero gris azulado (`#4A4F58` / `#2F7FB0`) con calzada vehicular central (`10 m`) y ciclovía lateral en terracota coral (`4,5 m`). Su arco y tirantes pasan a transparencia suave (`0.28`) al interponerse con la cámara. Alberga las casetas de la Feria del Libro (`story.js:7`) y el concierto del primer viernes (`story.js:69`).
3. **El Malecón del Caribe (`Sectores B4–E4`, `z ∈ [140, 320]`, `altura_m: 2`):**
   - **Huella del Cine al Aire y kiosco central:** `[[1620, 150], [1690, 150], [1690, 190], [1620, 190]]` (altura arquitectónica `10 m`).
   - **Diseño:** paseo costero amplio con ciclovía coral, tercer sendero peatonal (`story.js:33`), palmeras poliédricas, pantalla de Cine al Aire (`story.js:97`) y barandas bajas. Ideal para curvas abiertas a alta velocidad y encadenar hojas y páginas.
4. **Las Lomas del Norte (`Sectores B1–D1`, `z ∈ [1500, 1900]`, `altura_m: 45 → 135 m`):**
   - **Diseño:** terrazas escalonadas que integran el **Bosque Nublado** (`B1`, neblina baja y escuela de frenos de la Maestra Freno, `story.js:89`), el **Alto Andino / Finca Cafetera** (`C1`, casitas con zócalo, cafetales y mirador de cometas, `story.js:24, 58`) y la **Colina del Viento / Nevado** (`D1`, molinos urbanos y cumbre fría). Sirven como entrenamiento de pendientes y curvas cerradas en horquilla previo a la bajada por Las Palmas.
5. **Puerto Viejo / Puerto Nórdico y Astillero (`Sectores A2–A4`, `x ∈ [120, 480]`, `altura_m: 3`):**
   - **Huella de bodega postal y grúas:** `[[165, 580], [245, 580], [245, 670], [165, 670]]` (altura arquitectónica `16 m`).
   - **Diseño:** muelles rectangulares, patios de contenedores en colores planos, faroles nocturnos del «amanecer prestado» (`story.js:55`), heladería del puerto (`story.js:77`) y grúas pórtico que enmarcan pasillos angostos (`2,2 m`) de riesgo y recompensa.
6. **Aeropuerto de Orbe · Terminal del Este (`Sectores F2–F3`, `x ∈ [2520, 2880]`, `altura_m: 12`):**
   - **Huella de la terminal (alineada con `plano-orbe.svg` y `sectores-referencia/orbe_F3.json`):** `[[2660, 760], [2720, 760], [2720, 910], [2660, 910]]` (altura arquitectónica `16 m`, torre de control `24 m`, con `n_terminal_e` libre en `[2620, 880]`; en la variante de `mundo/tuberia/ORBE-G0.md` que conserva la huella en `x ∈ [2560, 2630]`, `n_terminal_e` se desplaza a `[2645, 880]` para mantener `0` invasiones viales).
   - **Pista costera:** orientada norte–sur en `x = 2740`, `z ∈ [620, 1380]` (`760 m`). Terminal compacta de techo ondulado, torre cilíndrica y mostrador de despacho donde se recibe el sobre sellado del Señor Lugares y despega el vuelo hacia **Rionegro** al cerrar el prólogo (F2).

---

## 3. Los 15 barrios de Orbe (enlazados con las 15 zonas de `RunRunZero/src/data.js`)

La tabla une cada barrio del mapa de sectores de Orbe con su índice exacto `ZRAW[0..14]`, su edición y subtítulo oficial en `RunRunZero/src/data.js:91-123, 230`, su mentor de `MENT` (`data.js:197-206`) y su paleta verificada:

| `id_zona` | Sector | Nombre en Orbe | Edición y barrio oficial en `RunRunZero/src/data.js` | Mentor / Personajes (`data.js:197-206`) | Identidad urbana y jugabilidad | Paleta oficial (`road[0]` / `scen[0]` / `ui` / `top`) |
|---|---|---|---|---|---|---|
| `zona_01` | `C2` | **Plaza de la Rotativa · Centro de Orbe** | `ZRAW[0]` · `PORTADA` (`sub: "Centro de Orbe"`, `línea 92, 230`) | **Editora de EMSAY**, **Doña Correo** (`correo`), **Don Gustavo** (`gus`) | Corazón editorial, sede EMSAY, Kilómetro Cero, rotonda central segura | `#0E6378` / `#3F8A4F` / `#0E6378` / `#5FB3C9` |
| `zona_02` | `D2` | **Barrio Tinta · Barrio Sakura** | `ZRAW[1]` · `SESIÓN 1 · ESCUCHAR & OÍR` (`sub: "Barrio Sakura"`, `línea 94, 230–231`) | **Ollie** (`ollie`, Skate), Chef Don Cuchara (`story.js:43`) | Cerezos rosados, talleres gráficos, skatepark de barandas y faroles de papel | `#C94F3D` / `#F4A6C0` / `#B8281F` / `#FFD77A` |
| `zona_03` | `A3–A4` | **Puerto Viejo · Puerto Nórdico** | `ZRAW[2]` · `SESIÓN 2 · ORALIDAD` (`sub: "Puerto Nórdico"`, `tun: 1`, `línea 96, 230`) | **Capitana Cometa** (`cometa`, Jetpack), Marcos Alas | Contenedores, grúas, túnel portuario y pasillos que se angostan a `2,2 m` | `#3A3D44` / `#5F7A55` / `#2B2D33` / `#C9CCD2` |
| `zona_04` | `B2` | **Barrio Brújula · La Medina** | `ZRAW[3]` · `SESIÓN 3 · DESENTRAÑAR` (`sub: "La Medina"`, `línea 98, 230`) | Mercaderes del Mercado de las Pulgas (`story.js:46`) | Ladrillo y piedra, arcos, glorietas rápidas y plazuelas con fuentes | `#1A1A1A` / `#2D2D2D` / `#C0191C` / `#FF7A52` |
| `zona_05` | `B3` | **Pequeña Lagos (Canales)** | `ZRAW[4]` · `TIPOLOGÍAS TEXTUALES` (`sub: "Pequeña Lagos"`, `tun: 1`, `línea 100, 230`) | **Kiko Parkour** (`kiko`, A pie), Chef Tamarindo Ruiz (`story.js:9`) | Canales de agua, puentes bajos, andamios de *parkour* y túnel corto | `#0F2A38` / `#2F7D6D` / `#FF5A2A` / `#0C2533` |
| `zona_06` | `E1–E2` | **Parque de las Hojas · Sabana Dorada** | `ZRAW[5]` · `SESIÓN FINAL · LA RUTA` (`sub: "Sabana Dorada"`, `línea 102, 230`) | **Entrenador Tito** (`tito`, Bicicleta), Pepa Luz (`story.js:37`) | Corredor ocre y dorado con curvas en «S», pista atlética y alta densidad de hojas | `#5A3A1A` / `#8C6D1F` / `#6B3F16` / `#F6CF6A` |
| `zona_07` | `D3` | **Alameda del Correo · Avenida Neón** | `ZRAW[6]` · `EDICIÓN NEÓN · DOC ELEMENT` (`sub: "Avenida Neón"`, `tun: 1`, `línea 104, 230`) | **La Patinadora** (`pati`, Patines en línea), Agente Pito (`story.js:5`) | Bulevar luminoso, teatros, paso subterráneo neón y semáforo con hipo | `#0B0418` / `#2DFFB3` / `#A42CFF` / `#000000` |
| `zona_08` | `B4–D4` | **Malecón Oeste y Este · Playa** | `ZRAW[7]` · `MALECÓN · EDICIÓN PLAYA` (`sub: "Malecón del Caribe"`, `línea 106, 230`) | Luna Brisa (`story.js:4`), Camila Pedal (`story.js:26`) | Paseo costero amplio con palmeras, quioscos playeros y Cine al Aire | `#D9572B` / `#3AA35A` / `#2F9FD1` / `#5CC6EE` |
| `zona_09` | `B1` | **Loma Alta · Bosque Nublado** | `ZRAW[8]` · `BOSQUE NUBLADO` (`sub: "Bosque Nublado"`, `fog: [35,145]`, `línea 108, 230`) | **Maestra Freno** (escuela de frenos, `story.js:89`) | Pinos altos, neblina de montaña, jardines y subida/bajada técnica en horquillas | `#2F5D3A` / `#2E6B3A` / `#2F5D3A` / `#9FBAB3` |
| `zona_10` | `C1` | **Mirador del Río · Alto Andino** | `ZRAW[9]` · `FINCA CAFETERA` (`sub: "Alto Andino"`, `línea 110, 230`) | Chuy Quena (`story.js:94`), cometeros (`story.js:24`) | Nacimiento del Río Mundo, montañas verdes, casitas cafeteras de colores | `#7A3B1F` / `#3F8A3A` / `#7A3B1F` / `#7FC8F5` |
| `zona_11` | `C3` | **Ribera Central · Puente del Río Mundo** | `ZRAW[10]` · `PUENTE SOBRE EL RÍO` (`sub: "Puente del Río Mundo"`, `línea 112, 230`) | **Maestra Freno** (`freno`, Monopatín eléctrico), Tomás Turbo | Viaducto sobre el agua (`nivel: 1`), miradores, Feria del Libro y regata | `#4A4F58` / `#3F8A4F` / `#2F7FB0` / `#6FB2D6` |
| `zona_12` | `A2, A4, E4` | **Astillero Seco y Ruta de la Costa** | `ZRAW[11]` · `CARRETERA · COSTA` (`sub: "La Ruta del Atlántico junto al mar"`, `línea 115`) | Rivales de ruta (`Rueda Loca`, `Tomás Turbo`) | Bodegas costeras, faro y curvas rápidas junto al acantilado marino | `#55585F` / `#4AA35E` / `#2F9FD1` / `#4FB6E8` |
| `zona_13` | `E3, F2–F3` | **Distrito Pista y Terminal del Este** | `ZRAW[12]` · `CARRETERA · DESIERTO` (`sub: "Kilómetros de nada y calor"`, `línea 117`) | Cuadrilla del Camión EMSAY | Rectas cálidas del este, hangares, glorieta y **Aeropuerto de Orbe** | `#5C4A3A` / `#8C9A4A` / `#C0612A` / `#F2A65A` |
| `zona_14` | `D1` | **Colina del Viento · Cumbre Nevado** | `ZRAW[13]` · `CARRETERA · NEVADO` (`sub: "Hielo en la vía, ojo con resbalar"`, `línea 119`) | Reto de cumbre | Molinos de viento y paso frío con aviso visual/sonoro de escarcha | `#3D434C` / `#2E5E44` / `#3A6D96` / `#A9C3D9` |
| `zona_15` | `A1` | **Bosque de Lagos (Noroccidente)** | `ZRAW[14]` · `CARRETERA · BOSQUE DE LAGOS` (`sub: "Pinos, troncos caídos y agua quieta"`, `línea 121`) | Exploradores de lagunas | Lagunas quietas entre pinos; anticipa el bioma de la vía hacia **Guatapé** | `#3B4A3A` / `#2E6B3A` / `#2F5D3A` / `#8FBCD0` |

---

## 4. Red de ciclovías y lógica de grafo continuo (compatible con `mundo/tuberia/orbe.py`)

Todas las ciclovías conforman un **grafo conexo** pintado en **terracota coral (`#E76F51` / `#D9572B`)** con borde crema (`#F7F3E9`) para distinguirse instantáneamente de la calzada gris (`#4F555C`):

- **Anillo Perimetral de Orbe (`~7,4 km`):** Malecón Oeste (`B4`) → Puerto Viejo (`A3`) → Astillero Seco (`A2`) → Bosque de Lagos (`A1`) → Loma Alta / Bosque Nublado (`B1`) → Mirador del Río / Alto Andino (`C1`) → Colina del Viento (`D1`) → Sabana Dorada (`E1`–`E2`) → Terminal del Este / Aeropuerto (`F2`–`F3`) → Malecón Este (`D4`–`E4`). Permite modo carrera continua sin cortes.
- **Eje Editorial Oeste–Este (`~2,6 km`):** Astillero Seco (`A2`) → Barrio Brújula / La Medina (`B2`) → Plaza de la Rotativa / Centro de Orbe (`C2`, Kilómetro Cero) → Barrio Tinta / Sakura (`D2`) → Parque de las Hojas (`E2`) → Aeropuerto (`F2`–`F3`).
- **Eje Norte–Sur del Río Mundo (`~1,9 km`):** Mirador del Río (`C1`) → Plaza de la Rotativa (`C2`) → Puente del Río Mundo (`C3`, `nivel: 1`) → Avenida Neón (`D3`) → Desembocadura / Malecón (`C4`–`D4`).

### 4.1 Reglas de nodos para carreras en ciclovías (§ 6 del plan)

1. **Cruces y semáforos (18 nodos con `cruce: "semaforo"` o `"cebra"`):**
   - Cada semáforo proyecta una **franja luminosa sobre el asfalto** (verde, ámbar parpadeante, rojo) `12 m` antes del cruce para lectura inmediata desde la vista cenital.
   - Si el jugador frena en rojo y espera el verde, suma bonificación de **Buen ciudadano** (`civic`, logro `a23` de `RunRunZero/src/data.js:72` y favor de la **Maestra Freno**).
2. **Bifurcaciones tácticas (12 nodos con grado $\ge 3$):**
   - Anunciadas `20 m` antes con flechas sobre la calzada y el selector de esquina (`◀ Izquierda · Sigue · Derecha ▶`):
   - **Rama A (Segura):** `ancho_m: 4.5` (4 carriles), radio cómodo y tráfico predecible.
   - **Rama B (Rápida / Técnica):** se angosta progresivamente de `4.5 m` a `2.2 m` (1–2 carriles, mecánica `nars` de `game.js:98`: pasillo entre contenedores en Puerto Viejo, puente de canal en Pequeña Lagos o arco en La Medina), recortando distancia y duplicando hojas y páginas.
3. **Pendientes calibradas (`pendiente` firmada en `m/m`):**
   - Entre `0.05` (`5 %`) y `0.11` (`11 %`) en las lomas del norte (`B1`, `C1`, `D1`); afectan inercia y velocidad en bajada sin volver lento el vehículo en subida (cumpliendo **R10**).

### 4.2 Nodos troncales de referencia para la tubería de datos (`X‑0`)

| `id` nodo | Posición `[x, z]` (m) | `altura_m` | `cruce` | Sector | Conexiones principales |
|---|---|---:|---|---|---|
| `n_km0` | `[1350, 1110]` | `15.0` | `semaforo` | `C2` | Cruce maestro del **Kilómetro Cero** frente a la Sede de EMSAY |
| `n_puente_n` | `[1350, 830]` | `22.0` | `semaforo` | `C3` | Estribo norte del **Puente del Río Mundo** (inicio de `nivel: 1`) |
| `n_puente_s` | `[1350, 670]` | `20.0` | `semaforo` | `C3` | Estribo sur del **Puente del Río Mundo** (fin de `nivel: 1`) |
| `n_malecon_o` | `[750, 220]` | `2.5` | `prioridad` | `B4` | Bifurcación Malecón Oeste ↔ Puerto Viejo / Pequeña Lagos |
| `n_malecon_c` | `[1350, 220]` | `2.0` | `cebra` | `C4` | Malecón Central junto a la desembocadura del Río Mundo |
| `n_malecon_e` | `[1850, 220]` | `2.5` | `prioridad` | `D4` | Malecón Este frente al Cine al Aire y desvío al Aeropuerto |
| `n_puerto_v` | `[280, 750]` | `3.0` | `semaforo` | `A3` | Bifurcación de Puerto Viejo: vía ancha (`4.5 m`) vs. contenedores (`2.2 m`) |
| `n_astillero` | `[280, 1250]` | `6.0` | `prioridad` | `A2` | Patio de derrape de Astillero Seco hacia Bosque de Lagos |
| `n_lagos_can` | `[750, 750]` | `6.0` | `semaforo` | `B3` | Plaza de canales y andamios de **Pequeña Lagos** |
| `n_brujula` | `[750, 1250]` | `18.0` | `cebra` | `B2` | Glorieta de **Barrio Brújula / La Medina** |
| `n_loma_alta` | `[750, 1720]` | `68.0` | `cebra` | `B1` | Horquillas de **Loma Alta / Bosque Nublado** (escuela de frenos) |
| `n_mirador` | `[1350, 1750]` | `98.0` | `prioridad` | `C1` | **Mirador del Río / Alto Andino** (naciente del Río Mundo y cafetales) |
| `n_colina_v` | `[1750, 1750]` | `118.0` | `prioridad` | `D1` | **Colina del Viento / Nevado** (inicio de bajada rápida hacia el este) |
| `n_tinta_sak` | `[1750, 1250]` | `18.0` | `semaforo` | `D2` | **Barrio Tinta / Sakura** (parque de cerezos y barandas de Ollie) |
| `n_alameda_n` | `[1750, 750]` | `9.0` | `semaforo` | `D3` | **Alameda del Correo / Avenida Neón** (semáforo con hipo) |
| `n_parque_h` | `[2250, 1250]` | `28.0` | `semaforo` | `E2` | **Parque de las Hojas / Sabana Dorada** (curvas en «S») |
| `n_dist_pista` | `[2250, 750]` | `11.0` | `semaforo` | `E3` | Glorieta de **Distrito Pista** |
| `n_terminal_e` | `[2620, 880]` | `12.0` | `semaforo` | `F3` | Acceso a plataforma y mostrador del **Aeropuerto de Orbe** |

---

## 5. Las 7 pistas escondidas del Señor Lugares en Orbe (R12)

De acuerdo con la decisión **R12**, en Orbe guía la **Editora de EMSAY** junto a los mentores de Run Scooter, mientras que el **Señor Lugares** se anuncia desde el inicio mediante pistas físicas repartidas por la isla:

| # | Código | Ubicación exacta (`Sector` y `[x, z, altura_m]`) | Objeto visual en 3D | Qué revela y texto en el juego |
|---|---|---|---|---|
| **P1** | `orbe_pista_01` | Baranda norte de Plaza de la Rotativa (`C2`, `[1350, 1140, 15]`) | Página de revista doblada en ave de papel apuntando al este | *«Una página doblada apunta siempre hacia donde el camino se pone interesante. Buen arranque, repartidor. — El Señor Lugares»* |
| **P2** | `orbe_pista_02` | Estribo sur del Puente del Río Mundo (`C3`, `[1350, 665, 20]`) | Dibujo en tiza blanca sobre la losa: un valle alargado entre dos cordilleras con un río central | *«Cruzar un río es fácil; lo bueno empieza cuando un valle entero se estira entre montañas. Mira el dibujo en la losa. — El Señor Lugares»* |
| **P3** | `orbe_pista_03` | Pasillo angosto junto al contenedor turquesa en Puerto Viejo (`A3`, `[255, 740, 3]`) | Recorte de crónica guardado en caja impermeable con sello de montaña | *«Crónica del continente: en aquel valle las bicicletas comunitarias y los trenes elevados comparten el ritmo de millones de pasos. — Archivo del Señor Lugares»* |
| **P4** | `orbe_pista_04` | Cima de Colina del Viento (`D1`, `[1760, 1765, 118]`), junto al molino mayor | Poste de madera sin marcas con altitud `2.130 m → 1.500 m` y flecha hacia abajo | *«Si esta loma te pareció larga, prepárate para bajar desde las nubes. Sigue el viento hacia el este. — El Señor Lugares»* |
| **P5** | `orbe_pista_05` | Mostrador de embarque en Terminal del Este (`F3`, `[2610, 885, 12]`) | Sobre sellado con lacre dorado entregado por la Editora de EMSAY antes del vuelo | *«Aterrizarás arriba, en Rionegro, con el aire frío pegándote en la cara. Te dejé una bicicleta lista. No tomes carro: baja por Las Palmas y conoce el valle como se debe. — El Señor Lugares»* |
| **P6** | `orbe_pista_06` | Tercer piso de la Sede de EMSAY (`C2`, `[1360, 1200, 23]`), junto a la biblioteca | Puerta de madera con vidrio esmerilado y placa de bronce `S. L.` | *«Despacho S. L. · Cartografía y Nuevas Sedes. "Quien conoce las esquinas no necesita brújula." (En comisión en el Valle de Aburrá)»* |
| **P7** | `orbe_pista_07` | Buzón del puente de canal en Pequeña Lagos (`B3`, `[755, 760, 6]`) | Postal con el boceto de una gran piedra junto a un embalse lleno de lanchas | *«Más allá de la montaña oriental del valle hay un peñón gigante rodeado de agua. Guarda aliento para cuando toque navegar en Guatapé. — S. L.»* |
