# La verificación del valle por zonas (primera pasada, 2026-12-22)

> La hace `python3 -B mundo/tuberia/valle/verificar_zonas.py`; el detalle, con cada punto y sus enlaces, queda en `mundo/valle/fidelidad/verificacion-zonas.json`. Es el punto 6 de la lista del autor del 14‑dic: primero se sabe dónde mirar y después se coteja con las fotos y se reconstruye. Las fotos solo se miran para comparar: ninguna entra al juego.

## Lo que hay

- 5780 sectores  492 barrios  413 766 edificios  150 354 casas y 61 978 vías a nivel (3 693.8 km).
- **Las alturas:** del catastro de Medellín 2.8 % (`alturas_catastro.py`), medidas 0.0 %, por sus pisos 0.7 %, estimadas 60.3 % y de relleno 36.1 %. Lo que no viene del catastro es calculado: eso es lo primero que se coteja con las fotos.
- **Para cotejar:** 3 696 puntos que no cuadran con las reglas de arriba.

## Los 25 barrios por donde empezar

| # | Barrio | Prioridad | Edificios + casas | Vías (km) | Mediana de altura | Para cotejar | Primer punto |
|---|---|---|---|---|---|---|---|
| 1 | Castropol | 32.14 | 720 | 11.0 | 13.0 m | 198 | [casa de 763 m² de huella](https://www.mapillary.com/app/?lat=6.224098&lng=-75.567598&z=18) |
| 2 | Las Lomas No.2 | 29.78 | 467 | 6.9 | 13.0 m | 118 | [58 m donde la mediana es 13 m (relleno)](https://www.mapillary.com/app/?lat=6.208357&lng=-75.559829&z=18) |
| 3 | Lalinde | 24.03 | 216 | 3.4 | 16.0 m | 44 | [70 m donde la mediana es 16 m (relleno)](https://www.mapillary.com/app/?lat=6.212313&lng=-75.570304&z=18) |
| 4 | El Tesoro | 23.34 | 1240 | 16.2 | 13.0 m | 204 | [casa de 892 m² de huella](https://www.mapillary.com/app/?lat=6.20138&lng=-75.560016&z=18) |
| 5 | La Alpujarra | 22.77 | 59 | 6.0 | 16.0 m | 18 | [49 m donde la mediana es 16 m (estimada)](https://www.mapillary.com/app/?lat=6.241818&lng=-75.576295&z=18) |
| 6 | Las Lomas No.1 | 21.48 | 446 | 5.6 | 13.0 m | 62 | [73 m donde la mediana es 13 m (relleno)](https://www.mapillary.com/app/?lat=6.208028&lng=-75.564315&z=18) |
| 7 | Villa Carlota | 19.93 | 773 | 18.2 | 10.0 m | 144 | [casa de 844 m² de huella](https://www.mapillary.com/app/?lat=6.215181&lng=-75.574375&z=18) |
| 8 | Los Naranjos | 18.88 | 1269 | 17.6 | 13.0 m | 142 | [casa de 668 m² de huella](https://www.mapillary.com/app/?lat=6.195159&lng=-75.560612&z=18) |
| 9 | Altos del Poblado | 18.82 | 443 | 5.6 | 10.0 m | 46 | [casa de 961 m² de huella](https://www.mapillary.com/app/?lat=6.21587&lng=-75.5561&z=18) |
| 10 | Centro Administrativo | 18.7 | 163 | 5.5 | 13.0 m | 23 | [casa de 788 m² de huella](https://www.mapillary.com/app/?lat=6.244252&lng=-75.574645&z=18) |
| 11 | Asomadera No. 2 | 17.84 | 317 | 5.8 | 10.0 m | 31 | [casa de 1118 m² de huella](https://www.mapillary.com/app/?lat=6.218515&lng=-75.565583&z=18) |
| 12 | San Lucas | 17.74 | 1287 | 12.3 | 13.0 m | 115 | [casa de 710 m² de huella](https://www.mapillary.com/app/?lat=6.186004&lng=-75.56852&z=18) |
| 13 | Aeropuerto José María Córdova | 17.69 | 177 | 7.0 | 7.0 m | 17 | [casa de 1260 m² de huella](https://www.mapillary.com/app/?lat=6.167626&lng=-75.429028&z=18) |
| 14 | Hospital San Vicente de Paúl | 17.48 | 24 | 0.5 | 26.5 m | 3 | [calle local de 17.6 m](https://www.mapillary.com/app/?lat=6.262804&lng=-75.566602&z=18) |
| 15 | Calle Nueva | 16.12 | 297 | 5.6 | 16.0 m | 25 | [49 m donde la mediana es 16 m (estimada)](https://www.mapillary.com/app/?lat=6.241107&lng=-75.57175&z=18) |
| 16 | Asturias | 15.17 | 104 | 1.6 | 10.0 m | 7 | [casa de 605 m² de huella](https://www.mapillary.com/app/?lat=6.166865&lng=-75.609991&z=18) |
| 17 | Cerro Nutibara | 14.71 | 436 | 9.7 | 10.0 m | 28 | [casa de 645 m² de huella](https://www.mapillary.com/app/?lat=6.233157&lng=-75.578243&z=18) |
| 18 | Perpetuo Socorro | 14.48 | 729 | 14.3 | 16.0 m | 45 | [casa de 1011 m² de huella](https://www.mapillary.com/app/?lat=6.23091&lng=-75.570116&z=18) |
| 19 | El Poblado | 14.35 | 576 | 8.4 | 13.0 m | 34 | [70 m donde la mediana es 13 m (relleno)](https://www.mapillary.com/app/?lat=6.207493&lng=-75.570317&z=18) |
| 20 | San Joaquin | 13.47 | 386 | 1.7 | 10.0 m | 14 | [casa de 802 m² de huella](https://www.mapillary.com/app/?lat=6.162335&lng=-75.540201&z=18) |
| 21 | Rionegro · zona rural | 13.32 | 1614 | 35.2 | 7.0 m | 66 | [casa de 1228 m² de huella](https://www.mapillary.com/app/?lat=6.168593&lng=-75.467706&z=18) |
| 22 | Terminal de Transporte | 13.3 | 124 | 6.0 | 10.0 m | 7 | [31 m donde la mediana es 10 m (estimada)](https://www.mapillary.com/app/?lat=6.278317&lng=-75.569406&z=18) |
| 23 | Tenche | 13.19 | 400 | 4.8 | 10.0 m | 15 | [31 m donde la mediana es 10 m (estimada)](https://www.mapillary.com/app/?lat=6.23142&lng=-75.582222&z=18) |
| 24 | Oleoducto | 13.02 | 160 | 3.7 | 7.0 m | 6 | [casa de 665 m² de huella](https://www.mapillary.com/app/?lat=6.28173&lng=-75.569927&z=18) |
| 25 | Barrio Colón | 12.88 | 1093 | 12.5 | 16.0 m | 39 | [49 m donde la mediana es 16 m (estimada)](https://www.mapillary.com/app/?lat=6.242115&lng=-75.570489&z=18) |

## Cómo se coteja

1. Se toma un barrio de la tabla y se abren sus puntos del JSON (cada uno trae el enlace al mapa abierto y a las fotos a pie de calle).
2. Se anota lo que se ve: la altura en pisos, el ancho de la calle, si es casa o edificio, lo que falta o sobra.
3. Lo anotado va a `mundo/valle/fidelidad/cotejo/<barrio>.json` (el paso que lo aplica al reconstruir está por hacer: docs/PLAN-VIVO.md, Fase 1); se vuelve a correr esta verificación y el barrio baja en la tabla.
