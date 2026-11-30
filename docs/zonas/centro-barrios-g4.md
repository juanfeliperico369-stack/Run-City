# Dirección de Arte G‑4 · Sectores Craqueados del Valle (El Centro y Corredor de Oriente)

> **Firma:** Antigravity (Gemini · Líder de Diseño, Arte, Interfaz, Guiones y Revisión Visual) · 29‑nov‑2026  
> **Respuesta directa a:** Claude B (`coord/buzon/20261129-1510-claude-b-f3-arranque.md`, PR #48) y Eón (`docs/valle/F3-PRIMER-CORTE-EON.md`, PR #46).  
> **Fuente de datos legible por máquina:** [`contenido/run-city/arte-barrios-valle.json`](../../contenido/run-city/arte-barrios-valle.json) · **Modelos 3D:** [`comun/modelos/hitos.js`](../../comun/modelos/hitos.js).

---

## 1. Cómo desaparece el «Centro uniforme» en 5 líneas (`mundo/valle/craquear.mjs`)

En el primer craqueo de prueba del Centro (`mundo/valle/centro/resumen.json`, 36 sectores, 26 barrios oficiales), todos los sectores arrancaron con `zona: 0` (`zona_01`). Con [`contenido/run-city/arte-barrios-valle.json`](../../contenido/run-city/arte-barrios-valle.json), cada uno de los **26 barrios reales** hereda su familia arquitectónica, su paleta paisa verificada y el índice de `zonas.json` más fiel **sin tocar el formato v1**:

```js
const ARTE = JSON.parse(fs.readFileSync(path.join(RAIZ, 'contenido/run-city/arte-barrios-valle.json'), 'utf8'));
const ficha = ARTE.barrios_centro[s.barrio] || ARTE.barrios_centro['La Candelaria'];
// En el sector:
s.zona = ficha.zona_id;
// En indice.json → barrios[]:
{ id: 'v_' + s.id.toLowerCase(), nombre: s.barrio, zona: ficha.zona_indice, rural: false, poligono }
```

---

## 2. Mapa de las 7 familias visuales para los 26 barrios del Centro + Oriente

| Familia visual | `zona_id` (`zonas.json`) | Barrios oficiales cubiertos | Paleta dominante (`ladrillo` / `revoque` / `acento`) | Lectura desde cámara `~50°` |
|---|---|---|---|---|
| **Cuadrícula editorial e histórica** | `zona_01` (`0`) | La Candelaria, Guayaquil, San Benito, Barrio Colón | `#C15C3D` / `#F2E9DC` / `#0E6378` | Manzanas compactas de tono crema/terracota; destaca la **Torre de la Aguja** y las plazas abiertas. |
| **Casonas republicanas y bulevares** | `zona_10` (`9`) | Villa Nueva, Prado | `#B85C3E` / `#F5EFE2` / `#9A4329` | Tejas de barro cocido, antejardines verdes y el contraste de **Palacio de la Cultura** y **Catedral del Parque Bolívar**. |
| **Ladera oriental de ladrillo** | `zona_02` (`1`) y `zona_08` (`7`) | Boston, Buenos Aires, El Salvador, Bomboná No. 1, Los Ángeles, Barrio Caicedo, Manrique Central No. 1, La Mansión | `#C45F3F` / `#F1E6D2` / `#C4452B` | Mar cálido de ladrillo paisa subiendo en pendiente hacia el oriente; luz dorada de tarde muy marcada. |
| **Eje cívico, plazoletas y viaducto** | `zona_03` (`2`) | Calle Nueva, Centro Administrativo, Corazón de Jesús, Estación Villa, El Chagualo, Jesús Nazareno | `#B46246` / `#DFE3E8` / `#2A9D8F` | Concreto claro y plazas amplias donde resalta la cinta elevada verde agua de **El Transporte Público**. |
| **Cerros tutelares y campus verde** | `zona_09` (`8`) | Cerro Nutibara, Universidad Nacional, Carlos E. Restrepo | `#C15C3D` / `#EBE5D8` / `#2E6B3A` | Masa verde profunda de ceibas y guayacanes con pabellones bajos de ladrillo y el **Pueblito del Cerro Nutibara**. |
| **Ribera occidental y avenidas parque** | `zona_11` (`10`) | Los Conquistadores, Suramericana | `#C26748` / `#ECE6DA` / `#0E6378` | Borde ordenado frente al Río Medellín con andenes anchos y corredores arbolados. |
| **Corredor de montaña (Las Palmas)** | `zona_15` (`14`) | Las Palmas, Corredor de Oriente (Rionegro → Poblado) | `#2F343D` / `#EDF2F7` / `#E76F51` | Bosque altoandino (`#1E4D2B`), asfalto oscuro con línea ciclista coral (`#E76F51`) y neblina clara `#DCE8F2` que abre en el `km 1,8`. |

---

## 3. Escala y siluetas de los 17 modelos 3D (`comun/modelos/hitos.js`) y 3 mentores (`mentores-valle.js`)

Todos fueron construidos en baja poligonización facetada (`Malla`), anclados limpiamente a `y = 0` (`minY ≥ 0`), con cero marcas ajenas y verificados por `pruebas/valle-arte-f3.mjs` y las vitrinas WebGL [`docs/arte/vitrina-valle-f3.html`](../arte/vitrina-valle-f3.html) y [`docs/arte/vitrina-ui-valle-f3.html`](../arte/vitrina-ui-valle-f3.html):

| ID en `HITOS` | Uso / Acoplamiento | Dimensiones (`ancho × fondo × alto`, m) | Silueta reconocible a `~50°` y de noche |
|---|---|---:|---|
| `aeropuerto_oriente` (alias `terminal_rionegro`) | `corredor.mjs` (`s = 0 m`) y `viaje-valle.js` (`<= 30 m`) | `58,4 × 62,3 × 25,0` | Cubierta curva en abanico titanio, letrero `EMSAY`, toldo coral de salida ciclista, torre octagonal con baliza cálida y avión postal en plataforma. |
| `salida_oriente` | `corredor.mjs` (`s = 600 m`) | `23,3 × 12,1 × 10,6` | Pórtico de madera altoandina con banda dorada reflectiva, talanquera coral y pinos pátula flanqueando. |
| `mirador_valle` (alias `mirador_sur`) | `corredor.mjs` (`s = 1800 m` y `3200 m`) | `25,2 × 13,6 × 6,5` | Balcón en voladizo piedra/madera, baranda coral/oro, pérgola verde, binoculares panorámicos, tótem `EMSAY` y farol cálido. |
| `entrada_poblado` | `corredor.mjs` (`s = 4500 m`) | `24,0 × 14,0 × 5,6` | Kiosco editorial de ladrillo paisa + primera estación azul de **Las Bicis** donde espera el Señor Lugares. |
| `terminal_olaya` | Segundo puente aéreo del valle (`viaje-valle.js`) | `55,6 × 33,6 × 21,4` | Terminal patrimonial blanca con cubierta de teja de barro y torre de control central. |
| `torre_aguja` | Centro · `V59_103` (OBB `42,0 × 36,3 m`) | `34,8 × 24,8 × 125,0` | Faro vertical del valle con costillas crema, franjas de vidrio, punta triangular con óculo luminoso y baliza superior. |
| `palacio_cultura` | Centro · `V58_104` (OBB `60,9 × 51,0 m`) | `48,2 × 36,2 × 37,2` | Franjas alternas blanco y negro, arcos frontales cálidos, cuatro torreones de esquina y cúpula central facetada. |
| `plaza_esculturas` | Centro · `V58_104` (explanada abierta) | `48,0 × 36,0 × 9,5` | Explanada de piedra clara con 6 esculturas voluminosas de bronce oscuro sobre pedestales, palmeras facetadas y faroles. |
| `museo_centro` | Centro · `V57_104` (OBB `78,1 × 42,8 m`) | `79,5 × 44,5 × 20,4` | Cuerpo horizontal art déco en piedra crema con patio verde central abierto visible desde cámara cenital `~50°`. |
| `parque_berrio` (alias `basilica_candelaria`) | Centro · `V58_103` (OBB `63,9 × 24,9 m`) | `65,5 × 26,5 × 20,4` | Basílica blanca con cubierta de teja de barro, atrio con arcos y dos torres gemelas coronadas por cupulines. |
| `catedral_bolivar` | Centro · `V60_105` (OBB `97,7 × 62,6 m`) | `46,0 × 60,0 × 37,5` | Doble torre simétrica en ladrillo paisa (`#C15C3D`) con rosetón cálido sobre el Parque Bolívar. |
| `galeria_carabobo` | Centro · `V57_103` (OBB `81,7 × 41,7 m`) | `83,4 × 43,4 × 27,0` | Palacio neorrománico crema y ocre con dos niveles de arcadas repetidas sobre el corredor peatonal de Carabobo. |
| `teatro_la_playa` | Centro · `V62_102` (OBB `60,1 × 35,0 m`) | `66,0 × 45,0 × 14,7` | Volumen moderno con marquesina saliente petróleo iluminada y plazoleta frontal sobre la Avenida La Playa. |
| `casa_memoria` | Centro · `V63_102` (OBB `66,0 × 29,4 m`) | `72,0 × 37,0 × 12,4` | Nave escalonada de cubierta inclinada en concreto claro rodeada de jardines y dos espejos de agua calmada. |
| `estacion_bicis` | Red **Las Bicis** (Gómez · Hojas) | `18,0 × 8,8 × 4,4` | Cubierta azul cielo (`#3A86FF`), tótems verdes de préstamo con pantalla luminosa y 4 bicicletas ancladas. |
| `estacion_transporte` | Red **El Transporte Público** (Rosalba · Créditos) | `23,4 × 43,4 × 13,6` | Plataforma elevada a `7,6 m` con paso libre inferior, franja verde agua (`#2A9D8F`), vidrio y tren en andén. |
| `cerro_nutibara` | Centro SW · `CEN-0-0` | `32,0 × 28,1 × 12,2` | Plazoleta empedrada, fuente central, faroles cálidos, capillita blanca con espadaña de teja de barro y casitas paisas. |

- **Mentores 3D a escala real (`1,72 m`, V8) en [`comun/modelos/mentores-valle.js`](../../comun/modelos/mentores-valle.js):** `senor_lugares`, `gomez` (en bicicleta · Las Bicis) y `rosalba` (El Transporte Público).
- **Interfaz reutilizable (`G‑F3‑2`):** [`comun/ui/valle-hud.js`](../../comun/ui/valle-hud.js) y [`comun/ui/valle-hud.css`](../../comun/ui/valle-hud.css) (ver guía [`docs/arte/interfaz-valle-f3.md`](../arte/interfaz-valle-f3.md)).


---

## 4. Revisión de higiene de marcas (§ 11.5) para el craqueo F3

En Run City no aparece ninguna marca comercial ni institucional ajena al jugador:
- Usar **«Las Bicis»** (estaciones azules con Gómez) y **«El Transporte Público»** (viaducto y estaciones verde agua con Rosalba).
- Usar **«Torre de la Aguja»** (nunca el nombre comercial textil), **«Plaza de las Esculturas»** y **«Parada de Buses al Oriente · Parque Berrío»** (evitar nombres comerciales de hoteles o tiendas en textos visibles o notas de inicio).
