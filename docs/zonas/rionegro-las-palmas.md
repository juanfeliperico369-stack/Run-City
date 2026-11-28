# Ficha Visual · Corredor Oriente · Rionegro, Aeropuerto y Bajada de Las Palmas (R13)

> **Fase del plan:** **F3** (llegada al Valle de Aburrá tras despegar de Orbe) · **Decisión R13** de [`docs/PLAN-RUN-CITY.md`](../PLAN-RUN-CITY.md) y [`docs/valle/las-palmas-y-valle.md`](../valle/las-palmas-y-valle.md).
> **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.

> **Datos por cotejar:** las cotas, longitudes, pendientes, peraltes y anchos de esta ficha son propuestas de diseño, no mediciones verificadas. Si las cotas de 2.140 y 1.550 m fueran extremos de un mismo tramo de 4,5 km, su pendiente media sería aproximadamente 13 %, incompatible con varias pendientes parciales indicadas. Hay que delimitar y contrastar el trazado con fuentes antes de usar estas cifras como geometría real.

---

## 1. Identidad visual y lectura a ~50° («Maqueta viva al sol»)

- **Papel dramático:** es la transición física sin pantallas de carga entre la altiplanicie de Rionegro (`~2 140 m s. n. m.`) y el ingreso al Valle de Aburrá por [`El Poblado`](./poblado.md) (`~1 550 m s. n. m.`) a lo largo de **`4,5 km` de descenso escénico**.
- **Atmósfera y bioma:** aire frío de montaña, neblina *low-poly* de altura (`#DCE8F2`, opacidad gradual `0.85 → 0.0`) que se abre en el `km 1,9` para descubrir toda la cuenca de ladrillo, río y laderas de Barbosa a Caldas.
- **Paleta dominante:**
  - Asfalto húmedo de montaña: `#2F343D` con demarcación vial ámbar `#F4A261` y hombro de ciclorruta coral `#E76F51` (`3,5 m` de ancho);
  - Taludes y bosque altoandino: `#1E4D2B`, `#2D6A4F` y roca granítica `#5C6470`;
  - Cubierta del aeropuerto de Rionegro: blanco titanio `#EDF2F7`, acero `#4A5568` y vidrio cian `#72B5D8`.

---

## 2. Hitos arquitectónicos y cotas (sin medidas inventadas)

| Hito (nombre limpio en Run City) | Tramo / Ubicación | Cota / Altura | Geometría facetada y lectura desde cámara (~50°) |
|---|---|---|---|
| **Aeropuerto de Oriente · Rionegro** | `km 0,0 – 0,6` (Altiplano oriental) | Cota `~2 140 m` · Altura cubierta `por medir` | Cubierta curva facetada en abanico, torre de control octagonal, plataforma con avión postal de EMSAY y soporte azul con la bicicleta que deja el Señor Lugares (`palmas_01`). Sirve además como punto de **vuelo de regreso a Orbe** (R13). |
| **Glorieta y Alto de Las Palmas** | `km 0,6 – 1,8` (Cumbre y bosque frío) | Cota `2 140 → 1 980 m` · Pendiente `-4 % a -6 %` | Pino patula y eucaliptos poliédricos (`LOD0–LOD2`, sin shader de viento en la montaña), vallas de madera con respaldo en `z = -0.06` y primeros curvones de calentamiento (`palmas_02`). |
| **Primer Mirador · Gran Ventana del Valle** | `km 1,8 – 3,2` (Descenso medio y horquillas) | Cota `1 980 → 1 740 m` · Pendiente `-7 % a -9 %` | Balcón de madera y piedra sobre el abismo con baranda amarilla/coral, 3 horquillas peraltadas (`radio 28–35 m`, peralte `8°`) y despeje de la neblina con vista panorámica hacia la Torre Aguja Textil, el Río Medellín y el Cerro Nutibara (`palmas_03`, `palmas_04`). |
| **Segundo Mirador y Entrada a El Poblado** | `km 3,2 – 4,5` (Llegada urbana) | Cota `1 740 → 1 550 m` · Empalme con [`poblado.md`](./poblado.md) | Transición del bosque al ladrillo terracota (`#B85D3B`), luminarias cálidas, cruce semaforizado de desaceleración y kiosco donde el **Señor Lugares** espera en persona junto a la primera estación de **Las Bicis** (`palmas_05`, `palmas_06`). |

---

## 3. Reglas de cámara, HUD y jugabilidad en el corredor

1. **Apertura automática de cámara (§ 5 del plan):** cuando el jugador supera el `85 %` de la velocidad máxima en bajada, la cámara sube suavemente el `FOV` (`+6°`, hasta `58°–60°`), adelanta el punto mirado `4,5 m` hacia la salida de la curva y el HUD secundario baja su opacidad a **`0.25`** (G‑5).
2. **Transparencia de taludes y pórticos:** cualquier puente peatonal, pórtico de señalización o copa de árbol que cruce el rayo cámara–jugador aplica desvanecimiento suave a **`0.28`**.
3. **Cero marcas comerciales (§ 11.5):** estaciones de servicio, restaurantes de carretera y vallas del descenso usan exclusivamente identidad ficticia del universo EMSAY («Mirador del Viento», «Café de la Cumbre», «Edición Valle · EMSAY»).
