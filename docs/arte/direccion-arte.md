# Dirección de Arte · Run City (Encargo G‑3)

> **Propósito:** Definir la dirección artística unificada de **Run City** sobre **Motor City 6** (Three.js 0.170): el estilo de colores planos y facetas de *Run Scooter* llevado al mundo abierto 3D (Orbe, Rionegro/Las Palmas, Valle de Aburrá y Guatapé), los materiales de Medellín en versión plana/facetada, su comportamiento nocturno y las paletas por barrio.
> **Archivo de datos compañero:** `docs/arte/paletas-run-city.json` (15 paletas oficiales de `RunRunZero/src/data.js`, 4 biomas y 10 materiales día/noche).
> **Regla innegociable:** **Cero texto, cero marcas y cero logos** en texturas, mallas o carteles 3D.

---

## 1. Identidad visual: «Maqueta viva al sol»

Run City traslada el estilo geométrico de *Run Scooter* a un mundo abierto panorámico de escala real (`1 unidad = 1 m`). La estética combina **volúmenes facetados (*flat shading*)**, **colores planos vibrantes** y **siluetas limpias** optimizadas para celulares modestos (`≥ 30 fps` y `≤ 150 MB` de memoria).

### Restricciones móviles convertidas en sello artístico
- **Sin texturas fotográficas pesadas:** el carácter visual surge del biselado geométrico, el color por cara/vértice (`vertexColors`), patrones procedurales limpios y sombras nítidas.
- **Sin vegetación con alfa transparente:** árboles y palmeras compuestos por `2` a `3` volúmenes poliédricos apilados (icosaedros/prismas facetados con cero *overdraw* innecesario).
- **Sin marcas reales ni texto incrustado en 3D:** cada edificio, estación, puente o vehículo se distingue por su silueta arquitectónica y su código cromático.
- **Nada pintado en el suelo (§ 4.1 del plan):** todo lo que tiene altura en la ciudad (andenes, separadores, bolardos, bancas, paraderos, estaciones, árboles) es volumen 3D real con colisión coherente.
- **Tono para todo público:** luz clara, contraste amigable y física caricaturesca e indulgente sin violencia gráfica.

---

## 2. Jerarquía cromática en cámara cenital inclinada (`~50°`)

Para mantener lectura instantánea en una pantalla móvil de `412 × 860 px`, cada elemento respeta su nivel visual:

| Nivel | Elementos | Regla cromática y de contraste |
|---|---|---|
| **1 · Foco activo** | Jugador, vehículo activo, páginas perdidas, hojas, créditos, flechas de piso | Saturación alta (`75 %` a `95 %`), sombra de contacto oscura pegada al piso y silueta inconfundible. |
| **2 · Corredor jugable** | Ciclovía coral (`#E76F51` / `#D9572B`), borde crema (`#F7F3E9`), asfalto gris cálido (`#4F555C`), señales de cruce | Valor medio limpio y continuo; la vista sigue la ruta en menos de `0,5 s`. |
| **3 · Arquitectura** | Viviendas, sede EMSAY, hangares, contenedores, viaductos y estaciones | Techos con menor contraste que la vía para no saturar la vista cenital; fachadas codificadas por barrio. |
| **4 · Entorno y agua** | Mar de Orbe, Río Mundo, Río Medellín, laderas, embalse de Guatapé, bosques | Marco cromático equilibrado que señala bordes naturales del mapa sin paredes invisibles. |

---

## 3. Los materiales de Medellín y Orbe (versión plana, facetada y de noche)

Los materiales se definen mediante colores planos por cara (`MeshLambertMaterial` / `MeshPhongMaterial` con `flatShading: true` o sombreador de paleta de Motor City 6), variando ligeramente el valor entre caras norte/sur/este/oeste para resaltar las aristas de la maqueta sin texturas pesadas:

| ID Material | Uso principal | Día (Cara sol / Cara sombra / Borde) | Noche (Base / Emisivo o acento nocturno) | Comportamiento visual |
|---|---|---|---|---|
| `mat_ladrillo_paisa` | Edificios del Centro, comunas de ladera, La Medina y campus | `#C15C3D` / `#9E442A` / `#D97A5B` | `#3D1F18` / ventanas cálidas `#FFD166` | Bloques facetados con zócalo oscuro (`-6 m` en ladera para que ninguna casa flote). |
| `mat_revoque_crema` | Sede EMSAY, casas coloniales, Finca Cafetera y Olaya Herrera | `#F2E9DC` / `#D5CBB8` / `#FAF6F0` | `#2B303A` / farol cálido `#FFE29A` | Muros limpios que contrastan con zócalos vivos (`#C0191C`, `#2F9FD1`, `#3F8A3A`). |
| `mat_concreto_viaducto` | Viaducto y estaciones de *El Transporte Público*, puentes y túneles | `#B8BEC4` / `#8C939B` / `#D6DCE2` | `#262B33` / baliza verde agua `#2A9D8F` | Pilares cilíndricos y vigas cajón que dejan circular libremente por debajo (`nivel: 1`). |
| `mat_teja_barro` | Cubiertas inclinadas de barrios tradicionales, Alto Andino y Guatapé | `#B54434` / `#8E3225` / `#D45B49` | `#2E1614` / sin emisivo | Faldones facetados a 2 o 4 aguas que se leen nítidos desde la cámara cenital. |
| `mat_vidrio_editorial` | Torres de Ciudad del Río, Poblado, Ruta N, terminales aéreas y EMSAY | `#5FB3C9` / `#2E5EAA` / `#9EE8FF` | `#102030` / franjas cian `#39C8FF` y ámbar `#FFB703` | Reflejo plano diagonal; se desvanece a opacidad `0.28` cuando tapa al jugador. |
| `mat_asfalto_vial` | Calzadas vehiculares de Orbe, Las Palmas y el Valle | `#4F555C` / `#3A3F45` / línea `#E8E4C4` | `#1C2026` / reflejo especular suave de farolas | Gris neutro que hace resaltar los vehículos y las franjas de semáforo en el piso. |
| `mat_ciclovia_coral` | Red continua de ciclovías de Orbe y ciclorrutas de *Las Bicis* | `#E76F51` / `#C94F3D` / borde `#F7F3E9` | `#8F3B28` / flechas emisivas suaves `#FF9F68` | El hilo conductor visual de todo el juego; siempre continuo y libre de obstáculos. |
| `mat_anden_piedra` | Andenes elevados (`+0,15 m`), plazoletas y paseos del Malecón | `#D9D2B0` / `#B9B292` / bordillo `#8A8468` | `#35383F` / luz de poste `#FFF0B0` | Separación física y visual clara entre peatones y calzada. |
| `mat_follaje_ladera` | Cerros tutelares (Nutibara, Volador), Bosque Nublado y Las Palmas | `#3F8A4F` / `#2E6B3A` / copa `#6FAE3E` | `#132A1C` / silueta recortada contra el cielo | Copas facetadas con leve mecido en vértices superiores (`y > 0.9`, excluido en montañas). |
| `mat_agua_ Viva` | Mar de Orbe, Río Mundo, Río Medellín y Embalse de Guatapé | `#0077B6` / `#0096C7` / espuma `#CAF0F8` | `#081C2E` / reflejo lineal de luces costeras | Desplazamiento suave de fase en vértices para que el agua «fluya» sin costo de GPU. |

---

## 4. Iluminación, noche tipo *GTA 2* y transparencia anti-oclusión

- **Sol direccional único (día y tarde):** elevación entre `48°` y `55°`, tono cálido (`#FFF7E6`). Proyecta sombras cortas y nítidas que comunican la altura de puentes, rampas, cables y edificios sin oscurecer pasillos estrechos.
- **Luz hemisférica:** cielo azul claro (`#D9EEFF`) y rebote cálido del suelo (`#EADBC8`) para evitar caras negras.
- **La noche en la maqueta (inspirada en *GTA 2* y *Edición Neón*):**
  - El ambiente baja a azul profundo (`#0C1828`), pero la legibilidad vial sube: se encienden halos cónicos suaves bajo las farolas (`#FFD27A`), las ventanas de los edificios alternan rectángulos emisivos cálidos (`#FFE29A`) y cian (`#39C8FF`), los vehículos proyectan conos de faros delanteros y luces rojas de freno, y las franjas de semáforo en el asfalto brillan con claridad.
- **Transparencia anti-oclusión (*Chinatown Wars* · § 5 del plan):**
  - Cuando un edificio alto, arco de puente o viaducto se interpone en el rayo entre la cámara y el jugador, su material baja suavemente a opacidad **`0.28`** en `150 ms` y recupera **`1.0`** al despejarse, garantizando que el jugador siempre se vea.

---

## 5. Diseño visual de personajes, vehículos y las 3 monedas

### Personajes y vehículos
- **Protagonista (cartero de EMSAY):** personalizable en piel (`5` tonos), peinado (`8` estilos), casco (`6`), ropa (`9`) y mascota (`3`, exportados de `RunRunZero/src/data.js:23-57`). Su mochila editorial amarilla (`#F2B705`) con franja azul EMSAY (`#0E6378`) actúa como ancla visual constante desde arriba.
- **Los 17 vehículos de Run Scooter + vehículos acuáticos:**
  - Ruedas separadas de la malla del chasis para que **giren de verdad** según la velocidad longitudinal (corrigiendo el hallazgo de auditoría `models.js:191`).
  - Vallas y letreros con el respaldo en `z = -0.06` detrás del panel frontal para que nunca se tapen, y **sin texto ni marcas ajenas**.
- **Infraestructura de «Las Bicis» y «El Transporte Público»:**
  - *Las Bicis (Gómez):* estaciones modulares con techo curvo azul cielo (`#3A86FF`), tótems de préstamo con luz verde (`#2DFFB3`) y bicis con canasta delantera.
  - *El Transporte Público (Rosalba):* estaciones elevadas en concreto claro (`#B8BEC4`) con cubierta facetada, trenes en marfil y verde agua (`#2A9D8F`), cabinas aéreas de cable en las lomas y buses articulados en carril exclusivo.

### Las 3 monedas (§ 14 del plan)
1. **Páginas de revista (EMSAY):** hoja crema arqueada (`#FAF6F0`) con lomo azul petróleo (`#0E6378`) y destello verde menta (`#2DFFB3`); gira despacio en el aire.
2. **Hojas (Las Bicis):** silueta botánica facetada en verde esmeralda (`#2EC4B6` / `#52B788`) dispuesta en arcos que sugieren la trazada óptima en curvas y ciclorrutas.
3. **Créditos (El Transporte Público):** ficha octogonal dorada (`#FFB703`) con bisel brillante, otorgada al usar y operar el transporte con puntualidad y buen frenado.

---

## 6. Evolución cromática por macro-bioma

| Bioma | Atmósfera | Paleta clave | Sensación |
|---|---|---|---|
| **Orbe (Isla de EMSAY)** | Sol costero limpio, brisa turquesa y 15 barrios temáticos | Crema `#F2E9DC`, coral `#E76F51`, azul EMSAY `#0E6378`, turquesa `#2A9D8F` | Frescura, aprendizaje claro, maqueta soleada donde caben todas las ciudades. |
| **Rionegro / Las Palmas** | Aire frío de montaña con neblina *low-poly* (`rgba(220,225,230,0.85)`) | Verde bosque profundo `#1E3F20`, asfalto `#3E444A`, ciclorruta `#E76F51`, barandas `#F1FAEE` | Velocidad vertical, curvas peraltadas y apertura progresiva del paisaje del valle. |
| **Valle de Aburrá (Laderas y Río)** | Sol vibrante de montaña con sombras cálidas y alumbrado nocturno | Ladrillo terracota `#C15C3D` y `#9E442A`, concreto de viaductos `#B8BEC4`, bosque `#2E6B3A`, acento Las Bicis `#3A86FF`, acento Transporte `#2A9D8F` | Identidad paisa reconocible, densidad ordenada y escala viva de Barbosa a Caldas. |
| **Guatapé y el Embalse** | Reflejo brillante de embalse e islotes verdes | Azul embalse `#0077B6`, turquesa `#00B4D8`, verde isla `#52B788`, peñón `#3A3D44`, zócalos vivos `#FFB703`, `#E63946`, `#8338EC` | Exploración acuática, estelas blancas sobre el agua y libertad recreativa. |
