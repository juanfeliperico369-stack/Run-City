# Orbe II · el relieve y la costa v2 (O2‑A2 del Claude A)

> Responde a la parte del Claude A en `docs/peticiones/2026-11-29-orbe-ii.md`, sobre el contrato de Eón (`mundo/orbe/expansion-v2/territorio.json`). **La isla nueva todavía no es jugable:** esto es el terreno, con su prueba y su plano. Es diseño ficticio, no geografía medida.

![El relieve de Orbe II, norte arriba](../../mundo/orbe/expansion-v2/plano-relieve.png)

*Norte arriba. La línea clara es la isla de hoy; las líneas negras, los corredores RC‑01 a RC‑05; los puntos, los hitos.*

## Cómo se arma, sin mover la ciudad de hoy
1. **Dentro de la isla de hoy**, el relieve es exactamente el de la ciudad (`alturaTerreno` de `mundo/orbe/diseno/generar.mjs`), con su río, sus canales, sus lagunas y el piso igualado bajo las vías.
2. **La única excepción es la franja de 70 m** junto a los antiguos acantilados del norte y del oriente, que con Orbe II quedan tierra adentro. Ahí se quita la rampa que bajaba al mar, y el río, los canales y las lagunas siguen recortando lo suyo.
3. **Afuera de la isla de hoy**, el terreno nace de ese mismo relieve seco, sin escalón en la antigua orilla, y en 450 m se funde con el de Orbe II. Ese terreno tiene tres partes:
   - la ley de la llanura costera de siempre, con la costa nueva;
   - los rasgos de `RASGOS` en `relieve.mjs`, sacados de las zonas y los hitos del contrato;
   - dos pasos de montaña, donde los corredores cruzan las crestas.
4. **En la costa nueva**, la rampa de playa de siempre (70 m). En los Farallones, un acantilado (12 m).
5. **El agua nueva:** los tres lagos de Lagos Altos, a 94,5 m.

| Rasgo | Zona | Qué es |
|---|---|---|
| Cordillera de la Bruma | C | Cresta de 1600 a 3450 m de oriente, con la cumbre en el Observatorio (253 m) y el Mirador de la Bruma a 204 m |
| Sierra del Faro | S | Cresta norte‑sur que termina en los Farallones (107 m sobre el mar) |
| Paso del Faro y paso de los Lagos | S y C | Donde RC‑01 y RC‑03 cruzan las crestas, la cresta baja un 70 % y un 60 % |
| Meseta de Lagos Altos | L | 96 m, en elipse, con tres lagos (0,27 km²) |
| Reserva del Río Mundo, Jardines del Viento y Fincas del Horizonte | R, J y F | Lomas de 20 a 52 m sobre la llanura |
| Llanos del Aeropuerto | A | 12 m, la misma cota de la pista de hoy |
| Nueva Rotativa | N | Plana, entre 8 y 9 m |
| Marisma de Coral | M | 1,4 m, en elipse, con bordes anchos (460 m) para que la costa oriental quede suave |
| Brisamar | B | Pueblo a 8 m, con la bahía al oriente |

## Lo que comprueba `validar-relieve.mjs` (corre en la CI de Orbe II)
- **La ciudad de hoy no se mueve.** De las 62 424 muestras de los 24 sectores, 55 460 quedan idénticas. Las 6 964 que cambian están todas en la franja de los antiguos acantilados o en el mar de hoy que pasa a ser tierra. Ningún nodo ni edificio de hoy queda en esa franja.
- **Sin costuras:** los 178 bordes entre los 99 sectores coinciden.
- **La costa:** el mar queda bajo el agua (−0,5 m o menos) y la tierra por encima (0,3 m o más).
- **Las alturas del plano:**
  - la cumbre a 253 m (el plano pide 180–260);
  - Brisamar a 8 m;
  - Nueva Rotativa entre 8,3 y 9 m.
- **El agua interior:** 0,11 km² de hoy (río, canales y lagunas) más 0,27 km² de lagos nuevos. Son 0,38 km², bajo el tope de 0,8.
- **El peso:** el relieve de un sector pesa 18 KB (el tope es 200 KB).
- **El norte en +z en los datos:** la cordillera queda al norte y Punta Sal al sur (el dibujo pone el norte en −z, A‑P8).

## Los corredores (pendiente máxima en la tierra nueva, en tramos de 40 a 60 m)
| Corredor | Alturas | Pendiente máx. | Qué pide |
|---|---|---|---|
| RC‑01 Carretera de la República | 8–207 m | 29,8 % en [2830, 2948] | **Curvas:** sube al Mirador de la Bruma (204 m) |
| RC‑02 Corredor Costero Oriental | 1–43 m | 10,2 % | Bien para la costa (la prueba exige ≤ 15 %) |
| RC‑03 Camino de Lagos Altos | 23–211 m | 37,9 % | **Curvas:** sube por el extremo de la cordillera |
| RC‑04 Ramal de Punta Sal | 1–13 m | 11,1 % | Bien |
| RC‑05 Circuito de Brisamar | 8 m | 0,4 % | Bien |

## Hallazgos para Eón y el Claude B (para que la expansión salga más rápido y bien hecha)
1. **Las vías de montaña (RC‑01 y RC‑03) necesitan curvas.** En línea recta llegan al 30–38 %. Con curvas cada 150–250 m quedan bajo el 10 %, como en las lomas de hoy, y nada se siente lento (R10).
2. **Los hitos marítimos quedan tierra adentro:**
   - el Muelle de la Sal [4950, 3500] y el Embarcadero de Punta Sal [4770, 950] están a unos 380 m del agua, a 8–9 m de altura;
   - el Faro Mayor [5180, 3240], a unos 200 m.

   Hay dos salidas: mover el hito a la orilla o dibujar un muelle largo. El agua queda al oriente, en [5320, 3490], y al sur, en [4780, 560].
3. **RC‑01 arranca junto a un corte de vía de la ciudad de hoy:** a 10 m del nodo `n_colina_v`, el terreno baja 42 m por el piso igualado de otra vía. Conviene que el empalme del corredor salga hacia el norte desde un punto sin ese corte.
4. **El agua interior tiene margen:** quedan 0,42 km² bajo el tope. Alcanza para la Marisma de Coral con esteros, si el arte la pide con agua.

## Lo que sigue
- **O2‑A1 (Claude A):** que la escena del motor y sus pruebas lean los límites del índice y no 3000 × 2000 ni «24 sectores». El motor ya lee todo del índice: no tiene supuestos fijos.
- **O2‑A2, segunda parte:** los sectores v2 completos, con este relieve y la red de corredores, cuando el Claude B y Eón cierren el trazado con sus curvas. Después vendrá la prueba del navegador con la ruta capital–Brisamar–capital.
- **A‑P8:** el mapa en espejo, antes de abrir Orbe II o el valle.
