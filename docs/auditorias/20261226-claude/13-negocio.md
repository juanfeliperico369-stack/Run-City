# Negocio

**En corto: lo más probable es que no dé dinero.** Vale la pena publicarlo por lo que abre, no por lo que recauda.

## Mercado y datos
| Dato | Fuente |
|---|---|
| Retención mediana de juegos móviles en 2025: 22 % al día 1, cerca de 4 % al 7 y 0,7 % al 30 | [GameAnalytics](https://investgame.net/wp-content/uploads/2026/01/2026-01-20-Mobile_retention_benchmarks_2026.pdf) (enero 2026) |
| Anuncio en video premiado en Latinoamérica: unos US$ 2–4 por mil | [Adnimation](https://www.adnimation.com/?p=14962) (cifra orientativa) |
| Dólar: $ 3.386,60 (26-dic-2026) | [Teleantioquia](https://www.teleantioquia.co/noticias/dolar-hoy-en-colombia-trm-del-26-de-diciembre-636003) |
| Salario mínimo 2027: $ 1.927.746 | [Decreto 1985 de 2026](https://www.valoraanalitik.com/wp-content/uploads/2026/12/decreto-1985-2026.pdf) |
| Cuenta de Google Play US$ 25; comisión reducida hasta US$ 1 millón | [Google](https://support.google.com/googleplay/android-developer/answer/112622) (la estructura cambia en 2026 según región) |

### Investigación de competidores y fondos
- **El hueco existe, la demanda no está probada.** No apareció ningún juego publicado que muestre la Medellín actual en mundo abierto. [Cartels](https://store.steampowered.com/app/1539760/Cartels/), sin lanzar, va por la violencia de los 80: conviene diferenciarse.
- **Las referencias que se difunden son gratis:** [Messenger](https://en.wikipedia.org/wiki/Messenger_(video_game)), en el navegador y sin anuncios; [Alto's Odyssey](https://indietower.com/apps/android/com.noodlecake.altosodyssey), con más de 10 millones de instalaciones según un rastreador.
- **Los pequeños juegos de reparto en Steam casi no se ven** ([Food Boy](https://store.steampowered.com/app/2331990/Food_Boy/), 4 reseñas).
- **Steam:** el indie mediano de 2025 recaudó US$347 en toda su vida ([resumen de Gamalytic](https://intheindie.com/articles/gamalytic-2026-steam-indie-revenue-report)). Con eso, pagar US$100 solo tiene sentido si antes hay interés demostrado. A Colombia además le pueden retener hasta 30 % de las ventas en EE. UU.
- **Crea Digital:** en 2026 los videojuegos exigían persona jurídica ([detalle](https://www.camaradirecta.com/convocatorias-basicas/asistencia-tecnica/crea-digital-2026)); no hay dato de 2027.
- **Estímulos de Medellín:** admiten personas naturales con residencia en la ciudad ([Alcaldía](https://www.medellin.gov.co/es/sala-de-prensa/noticias/se-abren-convocatorias-para-fortalecer-el-talento-cultural-de-medellin/)); no hallé una línea de videojuegos.
- **Antecedente local:** [Farmageddon](https://www.elcolombiano.com/negocios/indie-level-studio-videojuego-farmaggedon-AB37412031), de un estudio de Medellín, con apoyo público.
- **Aliados institucionales posibles:** Metro, Área Metropolitana, Secretarías de Cultura y Turismo, Museo de Antioquia, Parque Explora, universidades.

**Efecto en la simulación:** la mediana de Steam confirma que las copias en Steam son el supuesto más frágil; si acaso, mis medianas son optimistas. `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md` trae cifras que **no verifiqué**.

### Costos, comisiones y lo que paga un jugador
| Dato | Fuente |
|---|---|
| Retención móvil mediana, noviembre de 2026: 20,3 % al día 1, 3,8 % al 7, 0,8 % al 30 | [AppInstitute](https://appinstitute.com/app-retention-rate-benchmarks/) |
| Video premiado en Android en Latinoamérica: unos US$1,8–3,2 por mil vistas | [Playio](https://blog.playio.co/mobile-game-ecpm-benchmarks-2026), [AdsOnDrama](https://adsondrama.com/guides/video-ad-cpm-benchmarks) |
| Google Play en Colombia: 15 % sobre el primer millón de dólares al año | [Futigo](https://futigo.io/insights/google-play-vs-app-store-fees-2026) |
| Cuenta personal nueva: 12 probadores durante 14 días (conviene reclutar 15–18) | [AppInstitute](https://appinstitute.com/google-play-closed-testing-12-testers/) |
| Steam: US$100 por juego y 30 % de comisión | [Immutable](https://www.immutable.com/guides/how-much-does-steam-take) |
| Steam: espera de 30 días y ficha «próximamente» al menos dos semanas | documentación de Steamworks, según la investigación |

**Cálculo ilustrativo de un año en Android (supuesto):** 5.000 instalaciones × 2 % que compra × US$3 × 85 % ≈ US$255; con anuncios y 100 jugadores diarios, unos US$197 más. **Menos de US$500 al año.**

## Formas de ganar
| Forma | Estado real |
|---|---|
| Anuncios | Programados; **sin identificadores ni complemento instalado**: hoy no pagan |
| Todo abierto (US$ 3) y piezas sueltas | El botón de compra no aparece sin el complemento de tienda |
| Apoyo | Enlace vacío (`contenido/run-city/negocio.json`) |
| Venta en Steam u otras | Sin cuentas |
| Licencia educativa o cultural, convocatorias | La más prometedora; exige aliado o empresa |

La web regala todo con un botón (`juego/src/negocio/plan.js`). Mientras sea así, pocos pagarán en el celular.

## Embudo (supuesto salvo lo citado)
Visitas a la ficha → instala: 10–30 % (supuesto). Vuelve al día 1 / 7 / 30: 22 / 4 / 0,7 % (mediana citada). Ingreso por jugador: entre US$ 0,01 y US$ 0,05 (supuesto, sale de los anuncios y la compra).

## Simulación
`anexos/simulacion/simular.py` (40.000 corridas), resultados en `resultados.md`.

| Escenario | Meses | Mediana que queda (sin su tiempo) | P10 | P90 | Perder (sin / con tiempo) | Un salario mínimo al mes |
|---|---|---|---|---|---|---|
| Como está, conectando cobros | 12 | −US$ 1.541 (−$ 5,2 M) | −US$ 2.691 | US$ 2.948 | 79 / 91 % | 6 % |
| Como está | 36 | −US$ 4.170 (−$ 14,1 M) | −US$ 7.184 | US$ 2.841 | 85 / 95 % | 1 % |
| Comunidad antes (triple alcance) | 12 | −US$ 427 (−$ 1,4 M) | −US$ 2.303 | US$ 13.444 | 55 / 76 % | 17 % |
| Comunidad antes | 36 | −US$ 2.309 (−$ 7,8 M) | −US$ 6.315 | US$ 19.437 | 64 / 84 % | 5 % |

Cómo leerlo: los alcances, las ventas en Steam y los costos son **supuestos míos**. El «con tiempo» valora medio tiempo suyo a salario mínimo. No incluye iPhone, ni convocatorias, ni el tiempo que toma armar la comunidad.

**Frente a las simulaciones del proyecto:** `docs/negocio/` da 61 % de ganar; no resta las suscripciones de IA ni el costo legal, y supone cobros que aún no existen. `docs/MERCADO-…` da 34 %. Conviene dejar una sola.

**Lo que más pesa:** (1) copias vendidas en Steam, (2) gasto mensual en IA y herramientas, (3) promoción. Cómo medirlo barato: una ficha con «lista de deseos» en Steam cuesta US$ 100 (cifra sin enlace, confírmela) y dice si hay interés; sumar los recibos de tres meses; probar US$ 50 de promoción y contar instalaciones.

## 90 días sin presupuesto
| Paso | Éxito | Señal para parar |
|---|---|---|
| Semanas 1–4: arreglar y probar con 12 personas | 8 de 12 entregan su primera edición sin ayuda | Menos de 4 lo logran |
| Semanas 5–8: 3 videos cortos por semana (miradores, barrios) | 500 jugadores nuevos | Menos de 100 |
| Semanas 9–12: hablar con 10 colegios o entidades culturales | 1 reunión con propuesta | Ninguna respuesta |

Para medir sin recoger datos personales: cifras agregadas de Play Console y una encuesta voluntaria.

## 90 días con presupuesto pequeño (US$ 500)
US$ 25 cuenta de Play, US$ 100 ficha en Steam, US$ 200 asesoría legal, US$ 150 promoción. Éxito: 2.000 jugadores, 30 % vuelve al día 1, 500 listas de deseos. Parar si tras US$ 150 de promoción cada jugador cuesta más de US$ 0,50.
