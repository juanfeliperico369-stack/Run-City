# Dirección de Arte G‑3 · Fachadas, Densidad Urbana e Hitos Compuestos de Orbe

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual)** · 28 de noviembre de 2026.
> **Datos estructurados listos para código:**
> - [`docs/arte/fachadas-y-densidad-orbe.json`](./fachadas-y-densidad-orbe.json) (**blob `2211fded54` sincronizado 1:1 con PR #14 `c946293`**, incluyendo `mobiliario_y_adoquin_plaza_rotativa` con las `27/27` piezas validadas por `mundo/tuberia/mobiliario_orbe.py`);
> - [`docs/arte/plaza-rotativa-y-reconciliacion-g3.json`](./plaza-rotativa-y-reconciliacion-g3.json) (**v2 reconciliado · `22/22` sin alertas en `auditar_g3.py` y `0` discrepancias de zona**, con `emsay_podio_imprenta` a cota techo `28,0 m > 26,35 m`, Patio Norte del Reloj despejado para `orbe_pista_06` en `[1360, 1200]`, las 15 zonas `zona_01..15` alineadas 1:1 con `mundo/orbe/*.json` y el adoquín + 14 bancas + 13 faroles de la Plaza de la Rotativa);
> - [`docs/arte/paletas-run-city.json`](./paletas-run-city.json) (`60` colores de `"fachadas"` calibrados a `S ≤ 0,48`, `0,40 ≤ L ≤ 0,84`).
> **Propósito:** Resolver las dos prioridades señaladas por **Claude A** en [`coord/buzon/20261128-1501-claude-a-f1-camara-palanca-orbe.md`](../../coord/buzon/20261128-1501-claude-a-f1-camara-palanca-orbe.md) tras cerrar F1 en `juego/orbe/`:
> 1. **Descomponer la Sede Central de EMSAY** (hoy un bloque único de `85 × 75 × 28 m`) en **6 volúmenes arquitectónicos escalonados** y vestir la **Plaza de la Rotativa (`C2`)** con **8 edificios de marco urbano** visibles desde el Kilómetro Cero `(1350, 1110)` sin invadir vías ni ciclorrutas.
> 2. **Elevar la densidad de Orbe de `314` a `~980–1 150` volúmenes (`42–56`/sector)** con **colores por vértice (`vertexColors`) de 3 estratos verticales + cubierta diferenciada**, manteniendo **`1` solo *draw call* por sector** y cada archivo `.rcs` muy por debajo de `200 KB`.

---

## 1. Técnica «Maqueta Viva» con `0` *draw calls* extra (`vertexColors` en `sectores-3d.js`)

Con la cámara oficial del § 5 (`36 m` a **`50°` de inclinación**), la pantalla muestra simultáneamente **50 % cubiertas y 50 % fachadas**. Cuando todo el lote `edificio:<sector>` usa un único color uniforme (`pz.escenario[3]`), las cubiertas se funden con los muros y las manzanas parecen cajas monolíticas.

### Receta cromática de 4 capas en un solo `BufferGeometry` por sector

En lugar de clonar materiales por edificio, la función `edificio(o, base, dstPos, dstCol, origen, max)` agrega el atributo `color` (`Float32BufferAttribute`, 3 componentes RGB) al lote del sector y activa `vertexColors: true` en `this.materiales.edificio`:

| Estrato arquitectónico | Geometría / Rango vertical | Índice en `paletas-run-city.json` (`pz.escenario`) | Efecto visual a `50°` |
|---|---|---|---|
| **1. Zócalo / Podio peatonal** | `0,0 → 3,2 m` sobre `base_m` (o volumen con `rol_color: "zocalo_podio"`) | **`escenario[1]`** (tono oscuro de piedra, ladrillo o madera) | Asienta cada edificio sobre el relieve y marca la escala humana frente a la bicicleta. |
| **2. Cuerpo de fachada A (pares)** | Muros verticales de edificios con índice par (`i % 2 === 0`) | **`escenario[3]`** (tono principal luminoso del barrio) | Da identidad inmediata al barrio sin repetir un bloque idéntico al vecino. |
| **3. Cuerpo de fachada B (impares)** | Muros verticales de edificios con índice impar (`i % 2 === 1`) | **`escenario[2]`** (tono medio de contraste del barrio) | Separa siluetas contiguas cuando dos edificios están a `6 m` de distancia. |
| **4. Cubierta / Techo (`techo`)** | Triángulos horizontales superiores (`normal.y > 0.9`) | **`escenario[0]`** (o **`escenario[4]`** en hitos y torres) | Separa nítidamente el techo de las paredes a `50°` de inclinación cenital, logrando lectura instantánea de maqueta sin texturas. |

---

## 2. Plaza de la Rotativa y Sede de EMSAY (`Sector C2`, `14` volúmenes exactos)

![Plano arquitectónico 1:1 de la Plaza de la Rotativa y los 6 volúmenes escalonados de Editorial EMSAY](./plano-plaza-rotativa-emsay.svg)

En el arranque oficial (`SALIDA = { x: 1350, z: 1110, rumbo: 0 }`), el jugador mira hacia `+z` (norte). Todos los polígonos siguientes están **verificados matemáticamente con `0` invasiones** (con `5,0 m` de margen libre) sobre los corredores `v18/c18` (`[1290,1110] → [1350,1110]`), `v21/c21` (`[1290,1110] → [1290,1320]`), `v19/c19` (`[1350,1110] → [1750,1250]`) y `v22/c22` (`[1350,1110] → [1350,830]`):

### A. Los 6 volúmenes escalonados de la Sede Central de EMSAY (`z ∈ [1146, 1218]`)

| ID en JSON | Volumen arquitectónico | Huella `[x, z]` (`m`) | `base_m` | `altura_m` (cota techo) | Color muro / techo (`zona_01`) |
|---|---|---|---:|---:|---|
| `emsay_portico_reloj` | **1. Pórtico Sur y Reloj Adelantado 5 Minutos** (avanza `8 m` hacia la plaza) | `[[1334,1146],[1366,1146],[1366,1156],[1334,1156]]` | `15,0 m` | `9,5 m` (`24,5 m`) | Ámbar `#FFD36B` / Azul `#0E6378` |
| `emsay_podio_imprenta` | **2. Basamento Industrial de la Rotativa** (zócalo perimetral de vitrinas) | `[[1310,1154],[1395,1154],[1395,1218],[1310,1218]]` | `15,0 m` | `6,5 m` (`21,5 m`) | Tierra `#5B4636` / Crema `#D9D2B0` |
| `emsay_nave_oeste` | **3. Nave Occidental de Redacción** | `[[1314,1160],[1342,1160],[1342,1212],[1314,1212]]` | `21,5 m` | `11,0 m` (`32,5 m`) | Marfil `#E8E4C4` / Verde `#3F8A4F` |
| `emsay_nave_este` | **4. Nave Oriental de Rotativa y Despacho** | `[[1362,1160],[1390,1160],[1390,1212],[1362,1212]]` | `21,5 m` | `11,0 m` (`32,5 m`) | Marfil `#E8E4C4` / Verde `#3F8A4F` |
| `emsay_torre_central` | **5. Torre Editorial Escalonada** (`28 m` sobre el nivel de la plaza) | `[[1338,1170],[1366,1170],[1366,1202],[1338,1202]]` | `21,5 m` | `21,5 m` (`43,0 m`) | Azul `#0E6378` / Ámbar `#FFD36B` |
| `emsay_linterna_cumbre` | **6. Linterna y Faro Editorial** | `[[1346,1178],[1358,1178],[1358,1194],[1346,1194]]` | `43,0 m` | `5,0 m` (`48,0 m`) | Ámbar `#FFD36B` / Azul `#0E6378` |

### B. Los 8 edificios de marco urbano alrededor del Kilómetro Cero `(1350, 1110)`

Reemplazan el vacío de `55 m` de radio en `preparar-escena-orbe.py:74` por una plaza viva y abierta de `36 × 36 m` enmarcada a izquierda, derecha y sur:

| ID en JSON | Edificio de la plaza | Ubicación respecto al Km 0 `(1350, 1110)` | Huella `[x, z]` (`m`) | `altura_m` |
|---|---|---|---|---:|
| `plaza_quiosco_tinta` | **Quiosco de Tinta Fresca (Doña Correo)** | Costado noroeste inmediato (`24 m` del spawn) | `[[1320,1124],[1330,1124],[1330,1134],[1320,1134]]` | `4,8 m` |
| `plaza_cafe_imprenta` | **Café de la Imprenta y Terraza** | Esquina noroeste de la plaza (al este de `v21/c21`) | `[[1302,1124],[1318,1124],[1318,1144],[1302,1144]]` | `10,5 m` |
| `plaza_libreria_km0` | **Librería del Kilómetro Cero** | Costado suroeste (frente a `v18/c18`) | `[[1296,1072],[1326,1072],[1326,1094],[1296,1094]]` | `12,5 m` |
| `plaza_taller_ruedas` | **Taller de Ruedas y Estación de Bicis** | Costado sureste (frente a `v19/c19`) | `[[1372,1072],[1404,1072],[1404,1096],[1372,1096]]` | `9,2 m` |
| `plaza_galeria_prensa` | **Galería de Crónicas Ilustradas** | Flanco oriental de la sede de EMSAY | `[[1404,1152],[1432,1152],[1432,1186],[1404,1186]]` | `14,5 m` |
| `plaza_archivo_sonoro` | **Archivo Sonoro de Orbe** | Flanco occidental de la sede de EMSAY (al oeste de `v21/c21`) | `[[1250,1152],[1278,1152],[1278,1186],[1250,1186]]` | `15,0 m` |
| `plaza_esquina_puente_o` | **Pabellón Esquinero Sur‑Oeste** | Portal oeste del bulevar hacia el Puente del Río Mundo | `[[1308,1034],[1334,1034],[1334,1062],[1308,1062]]` | `16,0 m` |
| `plaza_esquina_puente_e` | **Pabellón Esquinero Sur‑Este** | Portal este del bulevar hacia el Puente del Río Mundo | `[[1366,1034],[1394,1034],[1394,1062],[1366,1062]]` | `13,5 m` |

---

## 3. Reglas de Densidad por Barrio para `mundo/tuberia/preparar-escena-orbe.py`

Para pasar de `314` edificios (`≤ 18`/sector) a **`~980–1 150` volúmenes (`42–56`/sector)** sin superar `18 KB` por sector en `RCS1`:

1. **Rejilla de candidatos más fina:** cambiar `range(45, 460, 50)` (`9 × 9 = 81` candidatos) por el `paso_rejilla_m` de cada barrio en [`fachadas-y-densidad-orbe.json`](./fachadas-y-densidad-orbe.json) (`28–34 m` en barrios urbanos → `196–256` candidatos por sector).
2. **Radio de exclusión en el Km 0 ajustado a la plaza real:** bajar `math.hypot(x - 1350, z - 1110) < 55` a **`< 18`** e inyectar primero los 14 volúmenes de `complejo_plaza_rotativa_c2` (reemplazando el objeto único `emsay`).
3. **Edificios compuestos en 2 cuerpos (`proporcion_con_podio`):** en el `30 %–55 %` de las parcelas urbanas, generar un **podio** (`altura: 3,5–5,5 m` sobre toda la huella) más una **torre retranqueada** (`70 %` del ancho/largo, con la altura completa del perfil del barrio). Esto duplica la riqueza de siluetas vistas a `50°` y activa de forma natural la transparencia en el sombreador (`render/oclusion.js`) cuando el jugador pasa detrás de las torres altas.

---

## 4. Paletas `fachadas: [4 colores]` en `paletas-run-city.json` y Adoquín + Mobiliario de la Plaza (PR #15)

En respuesta directa a [`coord/buzon/20261128-1624-claude-a-orbe-ciudad-generica.md`](../../coord/buzon/20261128-1624-claude-a-orbe-ciudad-generica.md):

### A. Propiedad `"fachadas": [4 colores]` calibrada en los 15 barrios (`paletas-run-city.json`)
Se agregaron los campos **`"fachadas"`** (`4` tonos arquitectónicos por barrio), **`"adoquin_plaza"`** y **`"follaje_arbol"`** a las 15 entradas de `barrios_orbe` en [`docs/arte/paletas-run-city.json`](./paletas-run-city.json), calibrados matemáticamente en HSL (**`S ≤ 0,48`** y **`0,40 ≤ L ≤ 0,84`**) para que `colorEdificio(o, pz)` en `motor/src/mundo/sectores-3d.js` los consuma directamente (`const f = pz?.fachadas || pz?.escenario`) y las ventanas por piso de `motor/src/render/fachadas.js` (`vec3(0.12, 0.18, 0.24)`) tengan lectura nítida sin saturación excesiva ni muros negros:

| Zona | Barrio | `fachadas[0]` (dominante claro) | `fachadas[1]` (secundario medio) | `fachadas[2]` (ladrillo/piedra) | `fachadas[3]` (acento esquinero) | `adoquin_plaza` |
|---|---|---|---|---|---|---|
| `zona_01` | Centro · Plaza de la Rotativa | `#E4DEC8` | `#D2C4A0` | `#8E6F56` | `#4F8696` | `#D9D2B0` |
| `zona_02` | Barrio Sakura / Tinta | `#E6CFD5` | `#DBC2A4` | `#C28B6E` | `#A66E53` | `#EADBC2` |
| `zona_03` | Puerto Nórdico / Viejo | `#D4D8DE` | `#AEB5BF` | `#7E8794` | `#8C6D58` | `#B9BCC2` |
| `zona_04` | La Medina / Brújula | `#E3D9CE` | `#CFAF97` | `#B86B58` | `#965A4D` | `#DECBB8` |
| `zona_05` | Pequeña Lagos | `#DECFA6` | `#C29A6E` | `#5E8C83` | `#5A7A87` | `#C9B996` |
| `zona_06` | Sabana Dorada / Hojas | `#E3D6B5` | `#CCB484` | `#A37E4C` | `#788656` | `#E5D4A8` |
| `zona_07` | Avenida Neón / Alameda | `#C8C2DC` | `#9A8EB8` | `#6C7D9E` | `#B57C9E` | `#A8A2BC` |
| `zona_08` | Malecón del Caribe | `#E6DCC8` | `#D6BE8E` | `#6BA6B8` | `#C47D66` | `#EFE2BF` |
| `zona_09` | Bosque Nublado / Loma Alta | `#DCE4DE` | `#C2CFC5` | `#8B735E` | `#64826B` | `#C9C2A8` |
| `zona_10` | Alto Andino / Mirador | `#E3DAC8` | `#D1BE9E` | `#B36854` | `#8C674B` | `#DFCDAF` |
| `zona_11` | Puente Río Mundo / Ribera | `#E3E0D8` | `#CED5DC` | `#758899` | `#8E7F6A` | `#C8CCD0` |
| `zona_12` | Ruta de la Costa | `#E3D8BE` | `#CFB88C` | `#789EB0` | `#9E7856` | `#E5D5AF` |
| `zona_13` | Terminal del Este / Pista | `#E0DAD0` | `#C8CFD6` | `#B38A5C` | `#6E8294` | `#D6CFC2` |
| `zona_14` | Colina del Viento / Cumbre | `#DCE4EC` | `#C6D4E0` | `#8D9FAE` | `#8A7665` | `#D8E0E8` |
| `zona_15` | Bosque de Lagos | `#DAE3DF` | `#C4D4CC` | `#688C9E` | `#8A6D53` | `#C9C2A8` |

### B. Suelo de Adoquín, Bancas y Faroles de la Plaza de la Rotativa (`mobiliario_y_adoquin_plaza_rotativa`)
Para que la Plaza de la Rotativa `(1350, 1110)` se vea como plaza cívica y no como pasto:
1. **Disco de adoquín (`y = 15,012 m`, a `+0,012 m` sobre el terreno y debajo de las cintas viales `+0,02 m` y ciclovías `+0,035 m`):**
   - Disco exterior de piedra arena `#D9D2B0` (`radio = 34,0 m`, `32` segmentos) con bordillo `#B9B292`;
   - Anillo peatonal medio `#CFC6A4` (`radio 17,5 → 22,5 m`) donde descansan las bancas y faroles;
   - Medallón central del **Kilómetro Cero** (`radio = 5,2 m`) en azul editorial `#0E6378` y rosa de los vientos `#FFD36B`.
2. **14 Bancas (`radio = 19,5 m`) y 13 Faroles (`radio = 21,5 m`):** coordenadas exactas `(x, z, y, rumbo)` en [`fachadas-y-densidad-orbe.json`](./fachadas-y-densidad-orbe.json) (`mobiliario_y_adoquin_plaza_rotativa.bancas` y `.faroles`), filtradas con `libreDeVias(x, z, 3.8 m)` para convivir con el doble anillo de árboles (`radios 24 y 31 m`) de `juego/orbe/ciudad.js`.

