# Ficha Visual · Subregión Embalse · Guatapé, Piedra del Peñol e Islas Acuáticas (R13)

> **Fase del plan:** **F4** (exploración acuática tras recorrer el Valle de Aburrá) · **Decisión R13** de [`docs/PLAN-RUN-CITY.md`](../PLAN-RUN-CITY.md) y [`docs/valle/las-palmas-y-valle.md`](../valle/las-palmas-y-valle.md).
> **Firma:** **Antigravity (Gemini · Líder de Diseño, Arte, Interfaz y Narrativa)**.

---

## 1. Identidad visual y lectura a ~50° («Maqueta viva al sol»)

- **Papel dramático:** es la recompensa luminosa y abierta después del asfalto del valle (`guatape_01` a `guatape_04`): un archipiélago de colinas verdes rodeadas por el espejo turquesa del embalse, el pueblo de zócalos policromados y el monolito granítico.
- **Paleta dominante:**
  - Agua del embalse: turquesa profundo `#0E6378` en canales navegables, esmeralda `#2A9D8F` en orillas someras y espuma blanca `#F2F4F7` en estelas facetadas;
  - Monolito (Piedra del Peñol): granito oscuro `#3D4048` con vetas verticales `#595E68` y escalera en zigzag ocre `#D9A05B`;
  - Pueblo de los Zócalos: fachadas blancas/crema `#F6EFE2`, balcones y zócalos en coral `#E76F51`, azul `#1E88E5`, amarillo `#F4A261` y verde `#2A9D8F`, con tejas de barro `#A44A2A`.

---

## 2. Hitos arquitectónicos y cotas (sin medidas inventadas)

| Hito (nombre limpio en Run City) | Ubicación en el sector | Cota / Altura | Geometría facetada y lectura desde cámara (~50°) |
|---|---|---|---|
| **El Gran Monolito (Piedra del Peñol)** | Costado suroccidental del embalse | Cota base `~1 890 m` · Altura relativa `~220 m` (huella `por medir`) | Peñón facetado de `180–240` triángulos (`LOD0`) con la grieta central y los tramos en zigzag de la escalera exterior; mirador de ladrillo y torre en la cima. Nunca recibe el shader de viento de vegetación. |
| **Malecón de los Zócalos y Muelle EMSAY** | Orilla oriental junto al casco urbano | Cota `~1 888 m` · Ancho de paseo `por medir` | Ciclorruta coral (`#E76F51`) paralela al agua, barandas bajas, faroles coloniales y **Muelle de Embarque** con rampa anfibia donde el jugador cambia sin pantallas de carga entre bicicleta y los **4 vehículos acuáticos** (`docs/arte/modelos-run-city.md` § 3). |
| **Plazoleta de los Zócalos y Calle del Recuerdo** | Casco urbano de Guatapé | Cota `1 890–1 905 m` · Altura casas `6–10 m` | Manzanas compactas de 2 pisos con zócalo de relieve 3D en el primer metro de altura (`+0,08 m` de extrusión real, nunca pintado plano en el suelo), escalinatas de colores y plazoleta empedrada. |
| **Archipiélago del Embalse e Islas de los Buzones** | Espejo de agua central y norte | Cota lámina de agua `~1 887 m` | `5` penínsulas e islotes arborizados unidos por canales de boyas coral y verde menta. En `3` islas tranquilas se ubican los **buzones sellados con postales de ciudades lejanas** (*easter eggs* de secuela de R13, `guatape_04`). |

---

## 3. Navegación acuática y física arcade en el embalse

1. **Los 4 vehículos acuáticos (`docs/arte/modelos-run-city.json`):**
   - **Kayak de Travesía (`kayak`):** `24 km/h`, giro ágil entre canales angostos y muelles;
   - **Bote de Pedales (`pedalboat`):** `18 km/h`, estable para explorar orillas y fotografiar zócalos;
   - **Lancha Eléctrica EMSAY (`elancha`):** `46 km/h`, ideal para las regatas de boyas selladas (`guatape_02`);
   - **Velero Ligero (`velero`):** `36 km/h`, aprovecha las rachas de viento del embalse marcadas con cintas low-poly.
2. **Lectura del circuito acuático:** las rutas de carrera sobre el agua reemplazan la línea coral del asfalto por **pares de boyas flotantes coral (`#E76F51`) y menta (`#2A9D8F`)** separadas `12 m` entre sí, con estela facetada blanca detrás del casco.
3. **Cero marcas comerciales (§ 11.5):** todas las embarcaciones, muelles y casetas llevan colores limpios de EMSAY y del pueblo de los zócalos.
