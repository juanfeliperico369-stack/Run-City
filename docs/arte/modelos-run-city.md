# Catálogo de Modelos Livianos 3D · Run City (Escala Real y Presupuesto Móvil)

> **Responsable y firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)** · 28 de noviembre de 2026.
> **Archivo de datos compañero:** [`docs/arte/modelos-run-city.json`](./modelos-run-city.json).
> **Destino:** **Claude B** (`comun/modelos/` sobre Three.js 0.170) y **Claude A** (`motorcity/motor-v6/src/render/`).
> **Reglas geométricas obligatorias:**
> 1. **Escala real:** `1 unidad = 1 m` (`Y` arriba, `Z` frente).
> 2. **Instanciado (`InstancedMesh`) obligatorio** para mobiliario, árboles, luminarias, edificios genéricos y tráfico repetido, sosteniendo `≥ 30 fps` y `≤ 150 MB` RAM.
> 3. **Correcciones de raíz respecto a la auditoría de *Run Scooter 2.5.0*:**
>    - **Ruedas separadas del chasis** (submalla hija `ruedas[]`) para que giren con `Δθ = v · dt / radio_m`.
>    - **Hitboxes justos por clase de vehículo** (el camión EMSAY de `4,43 m` jamás vuelve a usar hitbox de peatón de `0,64 m` ni a agacharse bajo andamios).
>    - **Vallas con respaldo en `z = -0.06`** detrás del frente (`z = 0.00`) para que el marco nunca tape el arte, y **cero texto ni marcas ajenas**.
>    - **Normales positivas** (jamás espejar con `kx = -1` sin invertir el orden de caras).
>    - **Montañas excluidas del shader de viento** de las copas de árboles (`y > 0.9`).

---

## 1. Los 17 vehículos de Run Scooter + 4 vehículos acuáticos de Guatapé

| ID | Vehículo | Clase / Carril | Largo × Ancho × Alto (m) | Radio rueda (m) | Hitbox `[x, y, z]` (m) | Máx. triángulos (`LOD0 / LOD1 / LOD2`) | Detalle clave en vista cenital (`~50°`) |
|---|---|---|---|---:|---|---|---|
| `foot` | **A pie** | Humano (andén/ciclovía) | `0,55 × 0,55 × 1,72` | — | `0,58 × 1,72 × 0,58` | `180 / 90 / 28` | Mochila editorial amarilla (`#F2B705`) + franja azul EMSAY; brazos y piernas articulados. |
| `quad` | **Patines quad** | Humano | `0,62 × 0,58 × 1,80` | `0,05` (×8) | `0,60 × 1,80 × 0,65` | `240 / 110 / 32` | Dos ruedas adelante y dos atrás por pie; estela corta de color en derrape. |
| `inline` | **Patines en línea** | Humano | `0,68 × 0,56 × 1,82` | `0,06` (×8) | `0,60 × 1,82 × 0,70` | `240 / 110 / 32` | Chasis estrecho con cuatro ruedas alineadas por pie; inclinación lateral visible. |
| `skate` | **Skate** | Humano | `0,82 × 0,24 × 1,82` | `0,04` (×4) | `0,60 × 1,82 × 0,85` | `230 / 100 / 32` | Tabla plana con punta levantada (nose/tail) que rota en *ollie* y *kickflip*. |
| `long` | **Longboard** | Humano | `1,15 × 0,26 × 1,82` | `0,05` (×4) | `0,62 × 1,82 × 1,18` | `230 / 100 / 32` | Tabla alargada con ruedas anchas blandas; se inclina hasta `12°` en bajadas. |
| `scooter` | **Monopatín** | Humano | `1,05 × 0,44 × 1,84` | `0,09` (×2) | `0,62 × 1,84 × 1,08` | `260 / 120 / 36` | Manubrio sobredimensionado en silueta para leer el ángulo de giro desde arriba. |
| `uni` | **Monociclo** | Humano | `0,65 × 0,48 × 1,92` | `0,30` (×1) | `0,60 × 1,92 × 0,68` | `250 / 115 / 34` | Rueda central grande y sillín alto; balanceo cómico en reposo. |
| `bike` | **Bicicleta** | Humano (vara R10) | `1,75 × 0,62 × 1,78` | `0,34` (×2) | `0,68 × 1,78 × 1,78` | `360 / 160 / 48` | Cuadro diamante facetado, manubrio claro y canasta delantera con revistas EMSAY. |
| `trike` | **Triciclo de carga** | Humano | `2,15 × 0,98 × 1,78` | `0,32` (×3) | `1,02 × 1,78 × 2,18` | `420 / 190 / 56` | Cajón delantero crema/azul con paquetes apilados que rebotan suavemente al saltar. |
| `ebike` | **Bicicleta eléctrica** | Eléctrico | `1,80 × 0,64 × 1,78` | `0,34` (×2) | `0,70 × 1,78 × 1,82` | `380 / 170 / 48` | Tubo diagonal grueso con batería integrada verde menta y luz delantera LED. |
| `escooter` | **Monopatín eléctrico** | Eléctrico | `1,18 × 0,48 × 1,86` | `0,12` (×2) | `0,64 × 1,86 × 1,20` | `290 / 130 / 36` | Plataforma gruesa con franja lateral emisiva y faro frontal blanco. |
| `euc` | **Monociclo eléctrico** | Eléctrico | `0,58 × 0,46 × 1,88` | `0,24` (×1) | `0,60 × 1,88 × 0,62` | `260 / 120 / 34` | Carcasa vertical redondeada con aro luminoso cian; el personaje se inclina hacia adelante al acelerar. |
| `moped` | **Scooter eléctrico** | Eléctrico | `1,85 × 0,72 × 1,68` | `0,22` (×2) | `0,76 × 1,68 × 1,88` | `400 / 180 / 52` | Escudo frontal curvo facetado, sillín ancho y faro circular cálido. |
| `moto` | **Moto de reparto** | Motor (calzada vial) | `2,05 × 0,80 × 1,65` | `0,30` (×2) | `0,84 × 1,65 × 2,08` | `460 / 210 / 60` | Baúl trasero EMSAY azul/crema y luz trasera roja viva al frenar. |
| `auto` | **Auto de prensa** | Motor (calzada vial) | `4,10 × 1,78 × 1,48` | `0,32` (×4) | `1,82 × 1,48 × 4,15` | `580 / 260 / 72` | Sedán compacto facetado con barra/letrero de prensa sin texto en el techo y 4 ruedas con suspensión visual. |
| `camion` | **Camión EMSAY** | Motor (calzada vial) | `4,43 × 2,08 × 2,55` | `0,42` (×4) | `2,12 × 2,55 × 4,48` | `640 / 290 / 80` | Furgón editorial cuadrado con techo crema, franja azul petróleo y puertas traseras abatibles. |
| `jetpack` | **Jetpack** | Vuelo (Capitana Cometa) | `0,82 × 0,78 × 1,82` | — | `0,80 × 1,82 × 0,84` | `320 / 150 / 44` | Dos cilindros propulsores gemelos a la espalda con conos de chorro turquesa/ámbar en el aire. |
| `lancha_emsay` | **Lancha Ligera EMSAY** | Acuático (Guatapé) | `4,60 × 1,90 × 1,25` | — | `1,95 × 1,25 × 4,65` | `460 / 200 / 56` | Casco en «V» amarillo/azul con parabrisas inclinado y estela triangular blanca en el agua. |
| `moto_agua` | **Moto de Agua** | Acuático (Guatapé) | `2,85 × 1,18 × 1,12` | — | `1,22 × 1,12 × 2,90` | `360 / 160 / 44` | Silueta deportiva coral/blanco muy ágil, con chorro trasero de partículas de espuma. |
| `kayak` | **Kayak Editorial** | Acuático (Guatapé) | `3,60 × 0,74 × 0,95` | — | `0,78 × 0,95 × 3,65` | `260 / 120 / 34` | Casco alargado y doble remo animado; cabe por los muelles y calas estrechas de Guatapé. |
| `bote_pedales` | **Bote de Pedales** | Acuático (Guatapé) | `3,20 × 1,55 × 1,30` | — | `1,60 × 1,30 × 3,25` | `340 / 150 / 42` | Doble flotador con rueda de paletas trasera giratoria y toldo liviano. |

---

## 2. Mobiliario urbano, vegetación, estaciones, transporte y *props* rompibles

| ID | Elemento | Escala real `L × A × H` (m) | Máx. triángulos (`LOD0 / LOD1 / LOD2`) | Instanciado | Regla visual y física |
|---|---|---|---|---|---|
| `prop_arbol_urbano` | **Árbol urbano facetado** | `3,2 × 3,2 × 6,5` | `96 / 44 / 14` | Sí | Tronco prismático + 2–3 icosaedros apilados; **cero alfa transparente**; leve viento solo en vértices de copa. |
| `prop_palmera` | **Palmera costera / Plaza** | `2,8 × 2,8 × 9,0` | `110 / 52 / 16` | Sí | Tronco curvado en 4 tramos + 6 hojas en abanico facetado (Malecón de Orbe y Plaza Botero). |
| `prop_pino_ladera` | **Pino de montaña** | `2,6 × 2,6 × 10,5` | `84 / 36 / 12` | Sí | 3 conos apilados en `#1E3F20` / `#2E6B3A` (Bosque Nublado, Las Palmas y Bosque de Lagos). |
| `prop_poste_luz` | **Poste de alumbrado** | `0,4 × 1,4 × 6,2` | `68 / 28 / 10` | Sí | Brazo inclinado hacia la calzada; de noche activa disco/cono emisivo cálido `#FFD27A` en el piso. |
| `prop_semaforo` | **Semáforo vial y ciclista** | `0,5 × 0,5 × 4,2` | `92 / 40 / 16` | Sí | Lentes verde/ámbar/rojo + **franja luminosa proyectada en el asfalto `12 m` antes del cruce** para vista cenital. |
| `prop_banca` | **Banca de parque** | `1,8 × 0,6 × 0,85` | `48 / 22 / 8` | Sí | Volumen 3D real con sombra de contacto; siempre fuera del gálibo de vías y ciclovías. |
| `prop_buzon_emsay` | **Buzón / Kiosco EMSAY** | `0,9 × 0,9 × 1,4` (buzón) · `3,2 × 2,2 × 2,8` (kiosco) | `120 / 56 / 20` | Sí | Tono azul petróleo `#0E6378` y acento amarillo `#F2B705`; aro verde en piso al estar a tiro de entrega (`22 m` / `28 m`). |
| `prop_valla_orbe` | **Valla urbana (corregida)** | `4,2 × 0,4 × 3,6` | `64 / 30 / 12` | Sí | Respaldo estructural en `z = -0.06` detrás del frente (`z = 0.00`); muestra bloques de color/iconografía sin texto ni marcas. |
| `prop_rompible` | **Cono, valla ligera o caja de madera** | `0,5 × 0,5 × 0,7` | `24 / 12 / 6` | Sí | Estilo *Reckless Getaway 2*: al tocarlos salen volando con física liviana sin detener en seco al vehículo. |
| `est_las_bicis` | **Estación de «Las Bicis»** | `14,0 × 3,2 × 3,1` | `320 / 140 / 40` | Sí | Cubierta curva facetada en azul cielo (`#3A86FF`), fila de anclajes con LED verde (`#2DFFB3`) y tótem lateral; **sin logos**. |
| `est_transporte` | **Estación de «El Transporte Público»** | `48,0 × 12,0 × 9,5` | `780 / 340 / 90` | Por módulo | Concreto claro (`#B8BEC4`), cubierta geométrica con franja verde agua (`#2A9D8F`), pilares en `nivel: 0` y andén elevado en `nivel: 1`; aplica opacidad `0.28` si tapa al jugador. |
| `veh_tren_urbano` | **Tren Urbano (3 coches)** | `44,0 × 2,9 × 3,6` | `620 / 280 / 80` | Sí | Cajas limpias marfil y verde agua sobre el viaducto (`nivel: 1`), faros blancos delante y rojos atrás. |
| `veh_cabina_cable` | **Cabina de Cable Aéreo** | `2,2 × 1,9 × 2,4` | `140 / 64 / 20` | Sí | Volumen facetado con ventanas claras y color según línea (`#B8CF40`, `#F6C538`, `#743D90`, `#EB318E`) en `nivel: 2`. |
| `veh_tranvia` | **Tranvía de la Loma** | `28,0 × 2,4 × 3,2` | `520 / 230 / 68` | Sí | 3 cuerpos articulados en blanco y verde `#59AB42` sobre riel guía central en `nivel: 0`. |
| `veh_bus_articulado` | **Bus Articulado** | `18,0 × 2,55 × 3,2` | `460 / 210 / 60` | Sí | Dos cuerpos unidos por fuelle central flexible que gira por dentro de la curva. |
