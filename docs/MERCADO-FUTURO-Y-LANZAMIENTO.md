> **Copia (15‑dic‑2026).** La fuente vive en `motorcity/docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`, con la simulación en `motorcity/herramientas/simular-mercado.mjs`. Si cambia allá, se vuelve a copiar aquí.

# El mercado, el futuro y el lanzamiento (15‑dic‑2026)

> **Lo pidió el autor el 15‑dic‑2026:** «haz una investigación y simulación de como podría ser el proyecto en el futuro, que debería cambiar y mejorar, y como se va completar en el mercado, y que sería buen plan de lanzamiento para generar reconocimiento para videojuego y recibir ganancias con todo esto».
>
> **Cómo leerlo:** las cifras del mercado tienen su fuente (§ 10). La simulación (§ 5) es **una hipótesis**, no un pronóstico: sirve para ver qué decisiones mueven el resultado. Se vuelve a correr con `node herramientas/simular-mercado.mjs` (y `--comunidad` para el escenario con la comunidad armada antes de lanzar) cada vez que cambie un supuesto.
>
> Este documento es de todo el proyecto. Run City tiene una copia en `Run-City/docs/`.

---

## 1. En corto
1. **El mercado existe y crece**, sobre todo en el celular: Latinoamérica tiene unos **372 millones de jugadores** y **US$ 8.300 millones** de ingresos en 2025, y Colombia pasaría de **US$ 500 millones** con unos **28 millones de usuarios**.
2. **Lo que el proyecto tiene que nadie más tiene:** Medellín y el Valle de Aburrá reales, jugables en un celular modesto, con identidad colombiana, sin marcas ajenas y sin recoger datos. Eso es la ventaja; el resto (gráficos, cantidad de contenido) lo tienen mejor los grandes.
3. **La simulación es sobria** (la del 15‑dic, con el juego **pago**; ya no es el modelo de Run City: desde el 25‑dic es gratis y **la que vale es `docs/negocio/cifras-simulacion.md`**, con 61 % de probabilidad de ganancia y US$ 1.195 en la mitad de los años). Lo que daba aquella: vendiendo solo en las tiendas, el primer año de **Run City** probablemente no se paga solo (34 % de probabilidad de ganancia), y **Turno Cero** queda alrededor del punto de equilibrio (52 %). **La palanca que más mueve el resultado es tener comunidad antes de lanzar**: con ella, Turno Cero pasa a 78 % y Run City a 46 %.
4. **Por eso el plan:** Run City como **la carta de presentación** (gratis, con licencias y convocatorias como su mejor ingreso), y **Turno Cero como la apuesta comercial**, con la música como anzuelo meses antes del juego.
5. **Lo urgente antes de vender nada:** registrar las obras en la DNDA y las marcas en la SIC, verificar la identidad de desarrollador de Android (sin eso, las APK fuera de Google Play dejarán de instalarse en 2027) y armar la cuenta de Google Play.

---

## 2. El mercado
| Dato | Cifra | Fuente |
|---|---|---|
| El mercado mundial de videojuegos, 2025 | **US$ 188.800 millones** (primera estimación de Newzoo); una edición posterior la sube a **US$ 201.600 millones** (+9,1 %) | Valora Analitik, Emol |
| Latinoamérica, 2025 | **372,3 millones de jugadores** (+4,5 %) y **US$ 8.300 millones** (+6,4 %). Brasil y México lideran; Colombia está entre los cinco primeros | Newzoo, citado por News in America y Games.gg |
| Colombia, 2025 | Más de **US$ 500 millones** y unos **28 millones de usuarios** (Statista); Newzoo proyectaba más de US$ 450 millones para 2024 | Valora Analitik, Portafolio |
| Las carreras de mundo abierto en el celular | Un juego como CarX Street tendría unos **784 000 jugadores al mes en Google Play** (octubre de 2026) y entre **358 000 y 716 000 copias en Steam** (estimaciones de terceros) | Steam Page Analyzer, Raijin, Sensor Tower |
| El gran rival de Turno Cero | **Forza Horizon 6** salió el 19‑may‑2026 (Xbox y PC), ambientado en Japón; llega a PS5 el 26‑ene‑2027 | Gematsu |

**Lo que dicen estas cifras:**
- El celular es donde está la gente en Colombia y en Latinoamérica: **los juegos tienen que vivir primero en Android**.
- Las carreras de mundo abierto en el celular tienen público grande, pero también competidores con años de ventaja. **No se gana con más carros ni con mejores gráficos; se gana con identidad**: la ciudad, la música, la gente.
- Los juegos «de una ciudad» tienen un mercado local natural (la gente quiere ver su barrio) y uno global por curiosidad (Medellín es una ciudad conocida en el mundo).

---

## 3. La competencia y cómo se compite
### 3.1 Run City
| Contra qué compite | Qué tiene el otro | Qué tiene Run City |
|---|---|---|
| Los corredores sin fin (el género de Run Scooter) | Partidas cortas, millones de jugadores, años de contenido | El sin fin **y** un mundo abierto real; la ciudad como recompensa |
| Los juegos de bici y de deportes urbanos | Física y gráficos de consola | Corre en un celular modesto; la ciclovía de verdad; todo público |
| Los juegos de mapas reales (exploración de ciudades) | Mapas del mundo entero | Un valle entero **jugable**, con su transporte, su gente y su historia |

**Cómo gana:** «tu barrio, en el celular». La edición completa funciona sin conexión, sin anuncios y sin pedir datos: eso abre las puertas de **colegios, alcaldías y operadores de transporte**, que no pueden recomendar juegos con anuncios o que recogen datos.

### 3.2 Turno Cero
| Contra qué compite | Qué tiene el otro | Qué tiene Turno Cero |
|---|---|---|
| Los grandes de mundo abierto de carreras (como Forza Horizon) | Cientos de carros con licencia, gráficos de punta, festivales | **Medellín**, la música electrónica **propia** (200 canciones), la vista cenital como firma, y que corre en el celular |
| Las carreras de mundo abierto del celular (como CarX Street) | Público grande, multijugador | Una **historia** con personajes, el estilo dibujado (2D y pixel), las ligas y los aviones |
| Los de derrape y los de pique (como FR Legends o los de arrancadas) | Comunidades muy fieles | Esas mecánicas **dentro** de un mundo abierto, con la cultura de aquí |

**Cómo gana:** «el juego de carreras de Medellín con su propia música». La identidad y la música no se copian; los carros con licencia no se pueden pagar, y no hacen falta.

---

## 4. El futuro: cómo podría ser el proyecto y qué debe cambiar
### 4.1 Tres futuros posibles (a diciembre de 2028)
| Futuro | Cómo se llega | Cómo se ve |
|---|---|---|
| **A · El estudio de Medellín** | Se enfoca: Run City sale pulido en 2027, Turno Cero en 2028, la comunidad se arma desde ya y llega una convocatoria o una licencia | Una empresa pequeña (S.A.S.) con dos juegos en las tiendas, la banda sonora en las plataformas, un festival propio y contratos con la ciudad |
| **B · Los juegos de la ciudad** | Se publica, pero sin comunidad ni licencias | Los juegos se conocen en Medellín, dejan poco dinero y sirven de portafolio |
| **C · El proyecto eterno** | Se sigue abriendo frentes (seis juegos a la vez) y nada se termina | Mucho código, ningún lanzamiento |

**El riesgo más grande hoy es el C:** EnCicla, El Metro, Run City, Run Scooter, Motor City y Turno Cero avanzan a la vez. La decisión del 15‑dic de dar una sección a cada juego ayuda, **siempre que cada uno tenga una fecha de lanzamiento**.

### 4.2 Lo que debe cambiar y mejorar
1. **Terminar antes de agregar.** Cada juego con su lista de «1.0» cerrada y su fecha. Lo nuevo va a la 1.1.
2. **El alma del arte la pone una persona.** El arte hecho solo con IA no se registra a nombre del autor y se nota genérico. Un ilustrador de aquí para el arte clave (el logo, la portada, los personajes) le da identidad y protección. La IA ayuda con el resto.
3. **El rendimiento:** 30 fps en un Android de gama media de verdad (la tarea A8 de Run City), y **el tamaño**: la web de Run City pesa más de 200 MB. Hay que bajar por partes y no todo de una vez.
4. **Probar con personas:** cinco jugadores que no conocen el juego, mirados mientras juegan (la F7 de Run City ya lo pide). Es lo que más enseña y lo que menos cuesta.
5. **La empresa:** una S.A.S. permite firmar contratos con la ciudad, recibir pagos de las tiendas, sacar el número D‑U‑N‑S (la cuenta de organización de Google Play no tiene la regla de los 12 probadores) y separar el riesgo personal. Con un contador, porque vender en tiendas implica el RUT y la facturación electrónica.
6. **Las marcas ajenas:** EnCicla y El Metro solo pueden venderse con el permiso de sus dueños. Mientras tanto, Run City («Las Bicis», «El Transporte Público») es la versión que se puede comercializar.

---

## 5. La simulación del primer año
> **Historia para Run City (29‑dic).** Estas tablas suponen venderlo en las tiendas. La vigente, con el juego gratis, es `docs/negocio/cifras-simulacion.md`. Las de Turno Cero siguen en pie.

**Cómo funciona** (`herramientas/simular-mercado.mjs`): 20 000 corridas con semilla fija. Las descargas, las listas de deseos de Steam y las reproducciones de la música van con **cola larga** (la mayoría de las corridas quedan modestas y unas pocas despegan, como pasa con los juegos independientes); lo demás va con distribuciones triangulares. Los resultados son lo que queda **después de las comisiones de las tiendas** y **sin contar el tiempo del autor**.

### 5.1 Sin comunidad antes de lanzar
| | Pesimista (P10) | Probable (P50) | Optimista (P90) | Probabilidad de ganancia |
|---|---|---|---|---|
| **Run City**: ingresos | US$ 336 | US$ 3.135 | US$ 35.660 | |
| Run City: costos | US$ 7.897 | US$ 11.620 | US$ 16.611 | |
| **Run City: lo que queda** | −US$ 13.989 | −US$ 6.969 | US$ 24.242 | **34 %** |
| **Turno Cero**: ingresos | US$ 5.552 | US$ 29.805 | US$ 170.329 | |
| Turno Cero: costos | US$ 18.469 | US$ 28.766 | US$ 42.346 | |
| **Turno Cero: lo que queda** | −US$ 26.006 | US$ 1.669 | US$ 140.645 | **52 %** |

### 5.2 Con la comunidad armada antes de lanzar (`--comunidad`: tres veces el alcance)
| | P10 | P50 | P90 | Probabilidad de ganancia |
|---|---|---|---|---|
| **Run City: lo que queda** | −US$ 12.235 | −US$ 1.952 | US$ 35.010 | **46 %** |
| **Turno Cero: lo que queda** | −US$ 13.951 | US$ 48.993 | US$ 474.204 | **78 %** |

### 5.3 Los supuestos (cámbialos en el archivo y vuelve a correr)
| Supuesto | Run City | Turno Cero |
|---|---|---|
| Descargas en el celular el primer año (mediana · P90) | 8 000 · 80 000 | 30 000 · 400 000 |
| Quienes compran algo | 0,4 % a 2 % | 0,5 % a 3 % |
| Lo que gasta cada uno al año | US$ 1,5 a 7 | US$ 3 a 15 |
| Listas de deseos en Steam (mediana · P90) | 1 000 · 8 000 | 4 000 · 40 000 |
| Ventas por cada lista de deseos el primer año | 0,10 a 0,60 | 0,10 a 0,70 |
| Precio en Steam (antes de los precios regionales) | US$ 4,99 | US$ 14,99 |
| Otras entradas | 25 % de cerrar una licencia (US$ 5.000 a 60.000); 8 % de ganar una convocatoria (hasta 100 millones de pesos) | 30 % de cerrar un patrocinio local (US$ 2.000 a 30.000); la banda sonora (150 000 a 3 millones de reproducciones) |
| Comisiones | Google Play 15 % (hasta US$ 1 millón al año); Steam 30 % | Igual |
| Supuesto del cambio | 1 dólar ≈ 4 000 pesos | Igual |

### 5.4 Lo que enseña la simulación
- **La comunidad antes del lanzamiento vale más que cualquier otra cosa:** multiplica lo que queda de Turno Cero por más de 25 en el caso probable.
- **Run City no se va a pagar sola con ventas.** Su valor es otro: es la carta de presentación del estudio, el portafolio para las convocatorias y la puerta a las licencias con la ciudad, que son su mejor entrada posible.
- **Los costos de Run City hay que bajarlos:** el lanzamiento puede ser casi todo orgánico (redes, ferias gratis, prensa local).
- **Turno Cero es la apuesta**, y su ventaja es la música: la banda sonora puede crear público **antes** de que exista el juego.

---

## 6. El plan de lanzamiento
> El de Run City, al día y por etapas: `docs/PLAN-DE-LANZAMIENTO.md`. La comunidad: `docs/PLAN-DE-COMUNIDAD.md`.

### 6.1 Lo de ya (diciembre de 2026 y enero de 2027)
- Registrar las obras en la DNDA y pedir las marcas en la SIC (`docs/propiedad-intelectual/`, documento 8, § 8.6).
- **Verificar la identidad de desarrollador de Android.** Google exige, desde el 30‑sep‑2026, que las apps de los dispositivos certificados vengan de desarrolladores verificados en Brasil, Indonesia, Singapur y Tailandia, y lo extiende al mundo en 2027. Sin eso, **las APK que se bajan de GitHub dejarán de instalarse** en la mayoría de los celulares (queda un camino avanzado para quien insista). Es gratis y se hace en la consola de desarrolladores de Android.
- **Google Play:** con una cuenta personal nueva hay que hacer una **prueba cerrada con al menos 12 probadores durante 14 días seguidos** antes de publicar. Con una cuenta de organización (la S.A.S., con su número D‑U‑N‑S) no hace falta.
- **La comunidad:** abrir las redes del estudio (un video corto por semana: «¿reconoces esta calle?», el antes y después del valle, los piques en vista cenital) y un grupo para los probadores.

### 6.2 2027: Run City y las bases de Turno Cero
| Cuándo | Qué |
|---|---|
| Ene–mar | La prueba cerrada de Run City en Google Play (los 12 probadores salen de la comunidad); las pruebas con personas de la F7 |
| Feb–abr | **Estar atentos a la convocatoria Crea Digital 2027** (MinTIC). En 2026 cerró el 20‑abr, dio hasta 100 millones de pesos por proyecto y el desarrollo de videojuegos fue la segunda categoría con más propuestas (75). Run City y Turno Cero pueden presentarse |
| Abr 22–25 | **gamescom latam 2027** (Distrito Anhembi, São Paulo): la feria grande de la región, con el BIG Festival para independientes. Postular a Run City a la muestra |
| May | **Run City 1.0** en Google Play y en la web (primero Colombia; después toda Latinoamérica) |
| Jun 14–21 | **Steam Next Fest de junio** (el de febrero de 2027 se canceló): la demo de Run City en PC, o la rebanada vertical de Turno Cero si ya está |
| Jul–sep | La rebanada vertical de Turno Cero (T1); **el primer álbum de la banda sonora** (House) en las plataformas de música |
| Oct | **SOFA** en Corferias, Bogotá (en 2026 fue del 8 al 12 de octubre y su Beta Test Fest juntó a 32 estudios colombianos independientes): mostrar Turno Cero. **Steam Next Fest de octubre** (fechas por confirmar) |
| Nov–dic | La página de Turno Cero en Steam para juntar listas de deseos; el segundo álbum |

### 6.3 2028: Turno Cero
- **Acceso anticipado en Steam** y lanzamiento suave en el celular, con el valle y el primer festival (T2 y T3).
- **El primer concierto real** con la banda sonora: la versión de verdad del festival del juego.
- El lanzamiento completo (T4) cuando corra a 30 fps en gama media.

### 6.4 Lo que se tiene listo para cada lanzamiento
- **El kit de prensa:** una página con el logo, 6 capturas, un tráiler de 60 segundos (la skill HyperFrames sirve para armarlo), los datos del juego y el contacto.
- **La ficha de la tienda:** el texto corto y el largo, las capturas a 412 × 860, la clasificación por edad y la política de privacidad («no recogemos datos»).
- **La lista de medios y creadores:** los de videojuegos de Colombia y de Latinoamérica, y los de Medellín (cultura, ciclismo, música electrónica).

---

## 7. Cómo se gana dinero (sin traicionar las reglas del proyecto)
> **Desde el 25‑dic el modelo es otro** (pedido del autor): gratis con un anuncio por nivel, cosas sueltas, donación y una versión completa de US$ 3. Manda `docs/PLAN-DE-LANZAMIENTO.md`. Para Run City, esta tabla y el «por qué sin anuncios» quedan como historia; lo de Turno Cero sigue.

| Entrada | Para qué juego | Cómo | Lo que **no** se hace |
|---|---|---|---|
| **Paquetes de apoyo cosméticos** | Run City | Ropa, colores y vehículos de colores; quien no paga juega todo | Nada que dé ventaja; nada de cajas de premios al azar |
| **Precio en Steam** | Los dos | Run City barato (US$ 4,99) y Turno Cero completo (US$ 14,99), con precios regionales | — |
| **Gratis con cosméticos y pase de temporada** | Turno Cero en el celular | Pinturas, calcomanías, carros cosméticos; el pase del festival | Nada de pagar para ganar ni cajas de premios al azar |
| **Licencias** | Run City y las ediciones | Versiones para colegios, alcaldías, operadores de transporte, campañas de movilidad y de cultura ciudadana | Las marcas de EnCicla y del Metro, solo con su contrato |
| **Convocatorias y premios** | Los dos | Crea Digital y las de la ciudad y la gobernación | — |
| **La música** | Turno Cero | Los 20 álbumes en las plataformas, conciertos y la marca del festival | Usar música que no es nuestra |
| **Patrocinios locales** | Turno Cero | Negocios de aquí que aparecen en el juego con contrato | Marcas sin contrato |
| **Productos** | Los dos | Camisetas, afiches, calcomanías | — |

**Por qué se había dicho «sin anuncios» (15‑dic):** las herramientas de anuncios recogen datos de quien juega, y el proyecto prometió no recoger datos. Además, sin anuncios el juego puede entrar a colegios y entidades públicas.

**Si el juego es para todo público**, Google Play pide cumplir su política de familias si el público incluye a menores de 13 años. Lo más simple es clasificarlo «para todos» sin dirigirlo a niños; si se quiere dirigir a niños, hay que cumplir esa política completa.

---

## 8. Los riesgos y qué hacer
| Riesgo | Qué hacer |
|---|---|
| Las APK fuera de Google Play dejan de instalarse (la verificación de Android, 2027) | Verificar la identidad ya; publicar en Google Play |
| Seis juegos a la vez y ninguno termina | Una fecha por juego; lo nuevo va después de la 1.0 |
| El arte y la música hechos solo con IA no quedan a nombre del autor | La mano del autor en cada pieza, y su registro (`docs/turno-cero/MUSICA-200.md`, § 5) |
| Un reclamo de marca (EnCicla, Metro, una marca de carros) | Run City y Turno Cero sin marcas ajenas; las ediciones solo con contrato |
| La web y las APK pesan demasiado para un celular modesto | Bajar por partes; medir en gama media |
| Una herramienta de IA cambia sus condiciones | Guardar la prueba de la licencia de cada mes; tener una segunda herramienta |
| Se agotan las fuerzas del autor | Las secciones con su relevo escrito; el plan por fases; celebrar cada entrega |

---

## 9. Lo que hace cada sección con este documento
- **Run City:** el § 6.2 hasta mayo de 2027 (la prueba cerrada, las pruebas con personas, la 1.0) y la F7.
- **Turno Cero:** la rebanada vertical a tiempo para SOFA y el Next Fest de octubre, y la música desde ya.
- **EnCicla y El Metro:** las licencias con sus dueños (§ 7), sin las cuales no se pueden vender.
- **Motor City:** que todo corra a 30 fps en gama media.

---

## 10. Fuentes (consultadas el 15‑dic‑2026)
- Valora Analitik, «De las consolas al móvil: la industria gaming superará los US$188.000 millones en 2025»: https://www.valoraanalitik.com/?p=505084
- Emol, «Industria de videojuegos: cuánto dinero mueve» (24‑nov‑2026): https://emol.com/noticias/Economia/2026/11/24/1218038/industria-videojuegos-cuanto-dinero-mueve.html
- News in America, «Latinoamérica, el próximo gran mapa del gaming global: 372 millones de jugadores»: https://newsinamerica.com/pdcc/gente/tecnologia/2025/latinoamerica-el-proximo-gran-mapa-del-gaming-global-372-millones-de-jugadores-y-una-ola-de-nuevos-mercados/
- Games.gg, «Informe del mercado de juegos Newzoo 2025»: https://games.gg/es/news/informe-del-mercado-de-juegos-newzoo-2025/
- Portafolio, «Industria gamer en Colombia superaría ganancias de 450 millones de dólares en 2024»: https://www.portafolio.co/tecnologia/industria-gamer-en-colombia-superaria-ganancias-de-450-millones-de-dolares-en-2024-603542
- Steam Page Analyzer, CarX Street: https://www.steampageanalyzer.com/games/1114150 · Raijin, CarX Street: https://raijin.gg/app/1114150/CarX_Street · Sensor Tower, arcade racing Q1 2026: https://sensortower.com/blog/2026-q1-android-top-5-arcade-racing-revenue-us-60412396241bc16eb84404d2
- Gematsu, Forza Horizon 6: https://www.gematsu.com/2026/01/forza-horizon-6-launches-may-19-for-xbox-series-and-pc-later-in-2026-for-ps5 y https://www.gematsu.com/2026/10/forza-horizon-6-for-ps5-launches-january-26-2027-alongside-first-expansion
- Android Developers, verificación de desarrolladores: https://developer.android.com/developer-verification/guides · Ayuda de la consola: https://support.google.com/android-developer-console/answer/16561738?hl=en
- Ayuda de Google Play, requisitos de prueba de las cuentas personales nuevas: https://support.google.com/googleplay/android-developer/answer/14151465?hl=en
- MinTIC, Crea Digital 2026: https://www.mintic.gov.co/portal/715/w3-article-439225.html · https://www.mintic.gov.co/portal/715/w3-article-437872.html · https://mintic.gov.co/creadigital/871/articles-433616_recurso_1.pdf
- gamescom latam 2027: https://www.gamespress.com/gamescom-latam-2027-opens-call-for-speakers-alongside-BIG-Festivals-fr
- Steamworks, Steam Next Fest de junio de 2027: https://partner.steamgames.com/doc/marketing/upcoming_events/nextfest/june_2027 · cancelación del de febrero: https://www.pcgamer.com/games/steam-reveals-all-the-sale-dates-and-themed-events-for-the-first-half-of-2027/
- SOFA 2026: https://www.noticiascaracol.com/videojuegos/sofa-2026-conoce-las-fechas-y-horarios-para-no-perderte-ningun-dia-rg10 · https://www.publimetro.co/tecnologia/2026/10/06/sofa-2026-gamers-podran-probar-28-videojuegos-latinoamericanos-y-elegir-el-mejor-de-la-edicion/

— El Claude central (Motor City), 15‑dic‑2026
