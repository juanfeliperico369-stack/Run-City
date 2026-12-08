# Transición Rionegro – Las Palmas, Llegada al Valle de Aburrá y Guatapé (R13)

> **Propósito:** Especificar la transición geográfica, física, visual y jugable desde el Aeropuerto de Orbe hacia el oriente antioqueño (**Rionegro**), la bajada en **bicicleta u otro vehículo** (R13) por el tramo condensado de **Las Palmas**, la llegada al **Valle de Aburrá** (con **El Señor Lugares**, **Gómez** en *Las Bicis* y **Rosalba** en *El Transporte Público*), el retorno desde el **Olaya Herrera** y la exploración acuática en **Guatapé** (decisiones **R4, R5, R10, R12 y R13** de `docs/PLAN-RUN-CITY.md`).
> **Conceptos visuales adjuntos (sin texto ni logos):** `docs/valle/concepto-las-palmas-panoramico.png`, `docs/valle/concepto-camara-las-palmas.png` y `docs/arte/concepto-guatape.png`.

---

## 1. Llegada al Aeropuerto de Rionegro y Bajada por Las Palmas (`Sectores V1–V2` · tramo jugable condensado de 4,5 km)

Tras despegar del Aeropuerto de Orbe (`Sector F3`) y aterrizar en la meseta del oriente antioqueño (**Aeropuerto de Oriente · Rionegro**, referencia real `~2 140 m s. n. m.`), el jugador no inicia el capítulo del Valle en un menú estático: elige la **bicicleta u otro vehículo** disponible (decisión R13) y desciende hacia el Valle de Aburrá. Según el **cotejo real contra SRTM/OSM (`mundo/valle/llegada/`, 345 tramos viales de Las Palmas)**, la bajada real desde el Alto de Las Palmas (`2 523 m`, `V77_66`) hasta San Diego (`1 484 m`, `V57_97`) suma **`1 039 m` de desnivel con pendiente mediana de `6,25 %`** y anchos de `9,5–24,5 m`. En la **escala condensada recomendada de `4,5 km`** (`mundo/valle/corredor.mjs`), el descenso relativo es de **`~290 m` (`pendiente media -6,4 %`, con tramos de `-4 %` a `-8 %`)**, recorrible en **`4 min 41 s` a `5 min 21 s`** (`~5 min` objetivo a `14–16 m/s`).

### 1.1 Físicas arcade de descenso (coordinación con motor y Codex · § 12 del plan)
- **Multiplicador de pendiente:** en bajada pronunciada (`pendiente` entre `-0.04` y `-0.08`) se aplica un impulso progresivo por gravedad de hasta **`1.35x`** sobre la velocidad crucero base (`10–12 m/s` → `~14–16 m/s` en descenso), manteniendo la sensación vibrante de *Juega EnCicla* sin perder lectura de curvas.
- **Peralte geométrico en curvas:** los giros principales incorporan peraltes suaves de referencia visual (`8°–12°`, pendientes reales medidas `6,25 %` mediana / `17,48 %` p90 en rampas) para que el vehículo se apoye visual y físicamente al entrar en velocidad.
- **Frenado y derrape controlados (`0,6 a 0,8 s`):** soltar impulso o tocar el freno antes de la curva activa un derrape suave con partículas de polvo poliédrico que realinea la trayectoria sin frenar en seco al jugador.

### 1.2 Jerarquía del grafo vial en descenso
- **Rectas y curvas abiertas de apertura:** la ciclorruta/berma coral (`#E76F51`) se mantiene amplia (`ancho_m: 4.5`) para disfrutar la vista panorámica del valle iluminado abajo y recoger hileras de hojas y páginas.
- **Retornos y curvas de horquilla (*hairpins*):** el carril se estrecha de forma anunciada (`ancho_m: 2.6` a `3.0`) con flechas de piso pintadas `25 m` antes, invitando a usar el botón de Freno/Derrape y premiando el giro limpio con multiplicador de hojas.

### 1.3 Optimización móvil: Neblina *low-poly* de montaña como transición LOD de sectores
Para sostener el presupuesto de **`200 KB` por sector**, **`30+ fps`** y **`≤ 150 MB` de RAM** en celulares Android modestos al mirar desde la montaña hacia todo el valle:
- La parte alta de Rionegro y Las Palmas utiliza una **neblina atmosférica limpia (`rgba(220, 225, 230, 0.85)`)** que aporta el aire frío del oriente y, al mismo tiempo, oculta la carga detallada de los sectores lejanos del piso del valle.
- A medida que el jugador desciende y cruza el **Mirador de Las Palmas**, la neblina se despeja progresivamente mientras el cargador por cercanía y rumbo (`X‑3`) activa primero las siluetas simplificadas de las comunas y el río (bloques de ladrillo terracota `#C15C3D` y viaducto `#9CA1A6`) y luego los sectores completos de la base del valle, con **cero huecos visibles**.

---

## 2. El Valle de Aburrá: el Señor Lugares, «Las Bicis» y «El Transporte Público»

Al tocar el plano urbano del valle (de Barbosa a Caldas, con las 12 zonas detalladas referenciales del § 4.1 del plan), el jugador es recibido en persona por el **Señor Lugares**, inaugura la nueva sede local de **EMSAY** y conoce las dos organizaciones de movilidad sin marcas que estructuran la vida en la ciudad:

| Organización en Run City | Quién la dirige | Origen técnico | Identidad visual sin marcas | Moneda asociada en Run City | Qué desbloquea y enseña |
|---|---|---|---|---|---|
| **«Las Bicis»** | **Gómez** | `BicicletasUno` (*Juega EnCicla*) | Ciclorrutas continuas en coral (`#E76F51`) y estaciones de préstamo con techo curvo azul cielo (`#3A86FF`) y tótems verdes (`#52B788`) | **Hojas** | Tu primera bici registrada, préstamos entre estaciones, turismo guiado por los 12 sitios del valle, ir al trabajo o a la universidad y compra de implementos de seguridad que sirven en el juego (casco que suaviza caídas, chaleco reflectivo y luces). |
| **«El Transporte Público»** | **Rosalba** | `MetroZero` (*El Metro*) | Viaductos elevados en concreto claro (`#9CA1A6`), estaciones con cubierta geométrica y franja verde agua (`#2A9D8F`), trenes, cables de ladera, tranvía y buses articulados | **Créditos** (con bonificaciones por puntualidad, frenado preciso y convivencia) | Transbordos rápidos entre el eje del río y las lomas, viajes de norte a sur, misiones intermodales (combinar bici/scooter con estaciones) y diseños del transporte. |

### 2.1 Puentes aéreos de ida y vuelta con Orbe (R13)
En cualquier momento tras completar el Acto 1, el jugador puede **volver a Orbe** (y regresar al valle) desde dos puntos:
1. **Aeropuerto de Oriente · Rionegro:** subiendo por Las Palmas o tomando el enlace expreso hacia el oriente.
2. **Aeropuerto Olaya Herrera (Medellín, suroccidente):** salida directa desde el corazón urbano del valle (`cota SRTM medida 1 492 m`, sector `V48_90`, `[12117, 22723]`), con su terminal patrimonial blanca (`terminal_olaya`) y estación de *Las Bicis* frente a la plazoleta.

---

## 3. Horizonte de exploración: Guatapé y el Embalse (R13 · Fases F4 y F7)

Conectado desde el oriente mediante una carretera escénica con el tema **`Carretera · Bosque de lagos` (`ZRAW[14]`)** de Run Scooter y apoyado en los datos de terreno de `motorcity`, **Guatapé** ofrece un ecosistema de exploración libre y recreativa:

- **Paisaje 3D tipo maqueta:**
  - **El Embalse:** espejo de agua en azul profundo (`#0077B6`) y orillas turquesa (`#00B4D8`) salpicado de penínsulas e islotes verdes facetados (`#52B788`).
  - **La Piedra (El Peñón):** monolito rocoso oscuro (`~220 m` de altura relativa) con la cremallera de escaleras en zigzag tallada en su costado norte.
  - **El Pueblo y el Malecón de Guatapé:** fachadas con **zócalos geométricos de colores vivos** (`#FFB703`, `#E63946`, `#8338EC`, `#2EC4B6`) y muelles de madera.
- **Vehículos acuáticos nuevos (misma respuesta arcade R10):**
  1. **Lancha Ligera EMSAY:** aceleración a tope en `~1,8 s`, velocidad `1,15x`, ideal para cruzar entre islas alejadas.
  2. **Moto de Agua:** giro ágil y saltos sobre rampas de madera flotantes.
  3. **Kayak Editorial:** control preciso (`hnd: 1.28`) para calas angostas, muelles y rescate de páginas selladas flotantes.
  4. **Bote de Pedales:** paseo turístico estable para fotografiar hitos del embalse.
- **Puerta a la secuela (*Easter Eggs* de F7):** en tres calas apartadas del embalse se ocultan buzones anfibios con el sello `S. L.` y postales de **Manhattan** y la red de ciudades de *Turno Cero* (R14).
