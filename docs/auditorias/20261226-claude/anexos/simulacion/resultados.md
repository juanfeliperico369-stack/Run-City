# Resultados de la simulación

40000 corridas, semilla fija. TRM 3.386,60 (26-dic-2026). Salario mínimo 2027: $ 1.927.746 COP = US$ 569.

## Lanzando como está (con anuncios y venta ya conectados)

| Horizonte | Medida | P10 (mal) | Mediana | P90 (bien) |
|---|---|---:|---:|---:|
| 12 meses | Ingresos | US$ 85 ($ 0,3 M) | US$ 619 ($ 2,1 M) | US$ 5.238 ($ 17,7 M) |
| 12 meses | Costos en dinero | US$ 1.642 ($ 5,6 M) | US$ 2.338 ($ 7,9 M) | US$ 3.173 ($ 10,7 M) |
| 12 meses | Queda, sin contar su tiempo | -US$ 2.691 (-$ 9,1 M) | -US$ 1.541 (-$ 5,2 M) | US$ 2.948 ($ 10,0 M) |
| 12 meses | Queda, contando medio tiempo suyo | -US$ 6.107 (-$ 20,7 M) | -US$ 4.956 (-$ 16,8 M) | -US$ 467 (-$ 1,6 M) |
| 12 meses | **Probabilidad de perder dinero** (sin su tiempo / con su tiempo) | 79 % | 91 % | |
| 12 meses | **Probabilidad de ganar un salario mínimo al mes** (promedio de los últimos 12, ya sin costos) | 5.6 % | | |
| 36 meses | Ingresos | US$ 143 ($ 0,5 M) | US$ 1.040 ($ 3,5 M) | US$ 8.381 ($ 28,4 M) |
| 36 meses | Costos en dinero | US$ 3.746 ($ 12,7 M) | US$ 5.758 ($ 19,5 M) | US$ 8.209 ($ 27,8 M) |
| 36 meses | Queda, sin contar su tiempo | -US$ 7.184 (-$ 24,3 M) | -US$ 4.170 (-$ 14,1 M) | US$ 2.841 ($ 9,6 M) |
| 36 meses | Queda, contando medio tiempo suyo | -US$ 17.431 (-$ 59,0 M) | -US$ 14.416 (-$ 48,8 M) | -US$ 7.406 (-$ 25,1 M) |
| 36 meses | **Probabilidad de perder dinero** (sin su tiempo / con su tiempo) | 85 % | 95 % | |
| 36 meses | **Probabilidad de ganar un salario mínimo al mes** (promedio de los últimos 12, ya sin costos) | 1.1 % | | |

## Con comunidad armada antes (el triple de alcance, SUPUESTO)

| Horizonte | Medida | P10 (mal) | Mediana | P90 (bien) |
|---|---|---:|---:|---:|
| 12 meses | Ingresos | US$ 256 ($ 0,9 M) | US$ 1.857 ($ 6,3 M) | US$ 15.714 ($ 53,2 M) |
| 12 meses | Costos en dinero | US$ 1.642 ($ 5,6 M) | US$ 2.338 ($ 7,9 M) | US$ 3.173 ($ 10,7 M) |
| 12 meses | Queda, sin contar su tiempo | -US$ 2.303 (-$ 7,8 M) | -US$ 427 (-$ 1,4 M) | US$ 13.444 ($ 45,5 M) |
| 12 meses | Queda, contando medio tiempo suyo | -US$ 5.718 (-$ 19,4 M) | -US$ 3.842 (-$ 13,0 M) | US$ 10.029 ($ 34,0 M) |
| 12 meses | **Probabilidad de perder dinero** (sin su tiempo / con su tiempo) | 55 % | 76 % | |
| 12 meses | **Probabilidad de ganar un salario mínimo al mes** (promedio de los últimos 12, ya sin costos) | 16.6 % | | |
| 36 meses | Ingresos | US$ 429 ($ 1,5 M) | US$ 3.120 ($ 10,6 M) | US$ 25.144 ($ 85,2 M) |
| 36 meses | Costos en dinero | US$ 3.746 ($ 12,7 M) | US$ 5.758 ($ 19,5 M) | US$ 8.209 ($ 27,8 M) |
| 36 meses | Queda, sin contar su tiempo | -US$ 6.315 (-$ 21,4 M) | -US$ 2.309 (-$ 7,8 M) | US$ 19.437 ($ 65,8 M) |
| 36 meses | Queda, contando medio tiempo suyo | -US$ 16.561 (-$ 56,1 M) | -US$ 12.555 (-$ 42,5 M) | US$ 9.191 ($ 31,1 M) |
| 36 meses | **Probabilidad de perder dinero** (sin su tiempo / con su tiempo) | 64 % | 84 % | |
| 36 meses | **Probabilidad de ganar un salario mínimo al mes** (promedio de los últimos 12, ya sin costos) | 4.6 % | | |

## Qué pesa más (12 meses, lo que queda sin contar el tiempo; cada variable en su extremo bajo y alto)

| Variable | Mediana con valor bajo | Mediana con valor alto | Diferencia |
|---|---:|---:|---:|
| steam | -US$ 2.032 | US$ 1.526 | US$ 3.558 |
| ia_mes | -US$ 784 | -US$ 2.944 | US$ 2.160 |
| promo | -US$ 992 | -US$ 2.492 | US$ 1.500 |
| jug_mes | -US$ 1.875 | -US$ 479 | US$ 1.395 |
| legal | -US$ 1.200 | -US$ 1.950 | US$ 750 |
| compra | -US$ 1.681 | -US$ 1.383 | US$ 297 |
| deriva | -US$ 1.610 | -US$ 1.453 | US$ 158 |
| ecpm | -US$ 1.614 | -US$ 1.469 | US$ 145 |
| minutos | -US$ 1.604 | -US$ 1.483 | US$ 121 |
| impto | -US$ 1.485 | -US$ 1.605 | US$ 121 |
| mostrados | -US$ 1.582 | -US$ 1.504 | US$ 78 |

## Supuestos

| Variable | Forma | Valores | Qué es |
|---|---|---|---|
| jug_mes | log-normal mediana/P90 | 500 / 5000 | Jugadores nuevos al mes, web+Android (SUPUESTO; la mediana de GameAnalytics para juegos con su SDK es 600-900) |
| deriva | triangular mín/probable/máx | 0.9 / 0.96 / 1.02 | Cuánto se sostiene la llegada de un mes al siguiente (SUPUESTO) |
| minutos | triangular mín/probable/máx | 6 / 15 / 35 | Minutos totales por persona, mediana (SUPUESTO, coherente con D1 22 % y D30 0,7 % de GameAnalytics) |
| mostrados | triangular mín/probable/máx | 0.4 / 0.65 / 0.85 | Parte de los niveles que de verdad muestran un anuncio pagado (SUPUESTO) |
| ecpm | triangular mín/probable/máx | 0.8 / 2.0 / 3.5 | US$ por mil anuncios, Latinoamérica Android (fuentes: 2-4 en video premiado; intersticial menor) |
| compra | triangular mín/probable/máx | 0.001 / 0.005 / 0.015 | Parte que paga los US$ 3 de todo abierto (SUPUESTO) |
| steam | log-normal mediana/P90 | 150 / 2500 | Copias en Steam en el primer año, a US$ 3 (SUPUESTO) |
| promo | triangular mín/probable/máx | 0 / 300 / 1500 | Promoción al año, US$ (SUPUESTO) |
| legal | triangular mín/probable/máx | 150 / 450 / 900 | Abogado (privacidad, términos) y registro de marca, una vez, US$ (SUPUESTO) |
| ia_mes | triangular mín/probable/máx | 20 / 60 / 200 | Suscripciones de IA y herramientas al mes, US$ (SUPUESTO; el autor trabaja con varias) |
| impto | triangular mín/probable/máx | 0 / 0.08 / 0.2 | Retenciones e impuestos sobre ingresos (SUPUESTO; lo define un contador) |
