# Ficha Visual · Corredor Oriente · Rionegro, Aeropuerto y Bajada de Las Palmas (R13)

> **Fase del plan:** **F3** (llegada al Valle de Aburrá tras despegar de Orbe) · **Decisión R13** de [`docs/PLAN-RUN-CITY.md`](../PLAN-RUN-CITY.md) y [`docs/valle/las-palmas-y-valle.md`](../valle/las-palmas-y-valle.md).
> **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.

> **Cotejo matemático y límites de tramo (reconciliado tras `docs/revisiones/2026-11-28-relevo-g6-g7.md`):**
> - **Referencia geográfica real (por medir contra DEM/OSM al implementar F3):** el corredor completo real desde el Aeropuerto de Rionegro (`~2 140 m s. n. m.`), subiendo al Alto de Las Palmas (`~2 500 m s. n. m.`) y bajando hasta la entrada de El Poblado (`~1 550 m s. n. m.`), supera los `14–17 km` de vía real con pendiente media de descenso cercana a `-6 %` a `-7 %`. **No debe comprimirse un desnivel de `1 000 m` en `4,5 km`** (lo que arrojaría un `-22 %` irreal e incompatible con el intervalo de `-4 %` a `-8 %`).
> - **Tramo jugable condensado propuesto para F3 (`4,5 km` a escala de juego):** desnivel efectivo condensado de **`~290 m`** (cota relativa de juego `+290 m → 0 m` al empalme con `poblado.md`), con **pendiente media de `-6,4 %`** repartida en tramos de `-4 %` a `-8 %`. A una velocidad de bajada de **`14–16 m/s`** (`50–58 km/h`), los `4 500 m` se recorren en **`4 min 41 s` a `5 min 21 s`** (`~5,0 min` objetivo, sin exceder el rango de velocidad). Toda cota, longitud, peralte y ancho exactos quedan **`por medir`** contra el DEM oficial cuando Codex construya la geometría de F3.

---

## 1. Identidad visual y lectura a ~50° («Maqueta viva al sol»)

- **Papel dramático:** es la transición jugable sin pantallas de carga entre la altiplanicie oriental (Aeropuerto de Rionegro) y el ingreso al Valle de Aburrá por [`El Poblado`](./poblado.md), en un **tramo jugable condensado de `4,5 km` (`~290 m` de desnivel relativo, pendiente media `-6,4 %`)** que se puede bajar **en bicicleta u otro vehículo** (decisión R13).
- **Atmósfera y bioma:** aire frío de montaña, neblina *low-poly* de altura (`#DCE8F2`, opacidad gradual `0.85 → 0.0`) que se abre en el `km 1,8` para descubrir toda la cuenca de ladrillo, río y laderas de Barbosa a Caldas.
- **Paleta dominante:**
  - Asfalto húmedo de montaña: `#2F343D` con demarcación vial ámbar `#F4A261` y hombro de ciclorruta coral `#E76F51` (`3,5 m` de ancho, `por medir`);
  - Taludes y bosque altoandino: `#1E4D2B`, `#2D6A4F` y roca granítica `#5C6470`;
  - Cubierta del aeropuerto de Rionegro: blanco titanio `#EDF2F7`, acero `#4A5568` y vidrio cian `#72B5D8`.

---

## 2. Hitos arquitectónicos y perfil condensado (`4,5 km` · `-290 m` relativos · pendiente media `-6,4 %`)

| Hito (nombre limpio en Run City) | Tramo jugable (`km`) | Cota relativa de juego / Pendiente parcial (`por medir` en DEM) | Geometría facetada y lectura desde cámara (~50°) |
|---|---|---|---|
| **Aeropuerto de Oriente · Rionegro** | `km 0,0 – 0,6` (`600 m`) | `+290 m → +272 m` (`-18 m`, pendiente `-3,0 %` suave de salida) · Altura cubierta `por medir` | Cubierta curva facetada en abanico, torre de control octagonal, plataforma con avión postal de EMSAY y zona de salida donde el jugador elige **bicicleta u otro vehículo** (R13, `palmas_01`). Sirve además como punto de **vuelo de regreso a Orbe**. |
| **Glorieta y Alto de Las Palmas** | `km 0,6 – 1,8` (`1 200 m`) | `+272 m → +206 m` (`-66 m`, pendiente `-5,5 %`, rango `-4 % a -6 %`) | Pino patula y eucaliptos poliédricos (`LOD0–LOD2`), vallas de madera con respaldo y primeros curvones de calentamiento (`palmas_02`). |
| **Primer Mirador · Gran Ventana del Valle** | `km 1,8 – 3,2` (`1 400 m`) | `+206 m → +94 m` (`-112 m`, pendiente `-8,0 %`, rango `-7 % a -8 %`) | Balcón de madera y piedra sobre el abismo con baranda amarilla/coral, 3 curvas peraltadas (`radio y peralte por medir`) y despeje de la neblina con vista panorámica hacia la Torre Aguja Textil, el Río Medellín y el Cerro Nutibara (`palmas_03`, `palmas_04`). |
| **Segundo Mirador y Entrada a El Poblado** | `km 3,2 – 4,5` (`1 300 m`) | `+94 m → 0 m` (`-94 m`, pendiente `-7,2 %`, desaceleración final `-4 %`) · Empalme con [`poblado.md`](./poblado.md) | Transición del bosque al ladrillo terracota (`#B85D3B`), luminarias cálidas, cruce semaforizado de desaceleración y kiosco donde el **Señor Lugares** espera en persona junto a la primera estación de **Las Bicis** (`palmas_05`, `palmas_06`). |

---

## 3. Reglas de cámara, HUD y jugabilidad en el corredor

1. **Apertura automática de cámara (§ 5 del plan):** cuando el jugador supera el `85 %` de la velocidad máxima en bajada, la cámara sube suavemente el `FOV` (`+6°`, hasta `58°–60°`), adelanta el punto mirado `4,5 m` hacia la salida de la curva y el HUD secundario baja su opacidad a **`0.25`** (G‑5).
2. **Transparencia de taludes y pórticos:** cualquier puente peatonal, pórtico de señalización o copa de árbol que cruce el rayo cámara–jugador aplica desvanecimiento suave a **`0.28`**.
3. **Cero marcas comerciales (§ 11.5):** estaciones de servicio, restaurantes de carretera y vallas del descenso usan exclusivamente identidad ficticia del universo EMSAY («Mirador del Viento», «Café de la Cumbre», «Edición Valle · EMSAY»).
