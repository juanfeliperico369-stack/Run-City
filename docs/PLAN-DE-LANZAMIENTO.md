# Run City: el plan de lanzamiento

> 25‑dic‑2026, con el juego en la 0.68.0. Las cifras salen de `docs/negocio/cifras-simulacion.md`; la comunidad, de `docs/PLAN-DE-COMUNIDAD.md`. Las fechas son una propuesta: cada etapa empieza cuando se cumple la puerta de la anterior.

## En corto
1. **Primero la web y la prueba cerrada en Android**, gratis y ya. Las tiendas de pago van después, cuando haya gente esperando.
2. **Lo que más mueve el resultado es la comunidad antes de lanzar:** el doble de alcance multiplica por 3,5 lo que queda en un año típico (de US$ 1.195 a US$ 4.240).
3. **No conviene contar con esa plata todavía:** la probabilidad de cerrar el primer año con ganancia es del 61 %, sin contar el tiempo del autor.
4. **Antes del primer anuncio o la primera donación hay que mudar la web.** [GitHub Pages no admite sitios comerciales](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

## Las dos versiones
| | Normal, gratis | Completa, US$ 3 |
|---|---|---|
| **Qué trae** | Todo se gana jugando; un anuncio por cada nivel que se sube; cosas sueltas y donación | Todo abierto para siempre y sin anuncios |
| **Dónde** | Google Play, App Store y la Página Oficial (web y descargas para Windows, Mac y Linux) | Steam, Epic Games, Microsoft Store y las tabletas Fire; dentro de la gratis en Google Play y App Store |
| **Tus datos** | La partida es de quien juega y se queda en su aparato. | Igual |

Una aclaración sobre Amazon: su tienda para teléfonos Android cerró el 20 de agosto de 2025. Queda la de las tabletas Fire.

## Las etapas
| Etapa | Cuándo | Qué se hace | La puerta para pasar |
|---|---|---|---|
| **0. Cuentas y papeles** | Ene 2027 | Verificar la identidad de desarrollador de Android, abrir Google Play, registrar la obra y pedir la marca, correo de contacto, mudar la web | Cuentas abiertas y web en el servidor nuevo |
| **1. Prueba cerrada** | Ene–feb | 12 probadores durante 14 días seguidos en Google Play (lo exige a las cuentas personales nuevas); la web, abierta para todos | Sin cierres inesperados en 14 días; 8 de cada 10 terminan la primera misión sin ayuda |
| **2. Colombia** | Mar–abr | Google Play en Colombia y la Página Oficial con anuncios y donación; la convocatoria Crea Digital (MinTIC), si abre; gamescom latam (22–25 abr) | 22 % vuelve al día siguiente (la mediana del mercado) |
| **3. Steam, la página** | Antes del 25 de abril | La página de Steam con la demo (la primera temporada, en Orbe) y la inscripción al Next Fest | 1.000 listas de deseos |
| **4. Latinoamérica y el mundo** | May–jun | Google Play en todos los países con los 12 idiomas; **Steam Next Fest, 14–21 jun** | — |
| **5. La versión de US$ 3** | Jul–sep | Steam, luego Epic y Microsoft Store; App Store cuando haya cuenta de Apple y un Mac | Los costos de cada tienda, recuperados antes de abrir la siguiente |
| **6. El valle en vivo** | Oct en adelante | SOFA en Bogotá; un cambio con la ciudad cada mes (Feria de las Flores, alumbrados) | — |

**Si una puerta no se cumple, no se avanza.** Se arregla lo que la gente mostró y se vuelve a medir.

## Lo que cuesta cada tienda
| Tienda | Entrada | Comisión |
|---|---|---|
| Google Play | US$ 25, una vez | 15 % del primer millón; [desde junio de 2026, 10 % en EE. UU., Europa y Reino Unido](https://android-developers.googleblog.com/2026/06/play-expanded-billing.html) |
| App Store | US$ 99 al año, y un Mac para compilar | 15 % en el programa para pequeños |
| Steam | US$ 100 por juego | 30 %. [No admite anuncios](https://partner.steamgames.com/doc/marketing/advertising): va la versión completa |
| Epic Games | US$ 100 por juego | 0 % del primer millón al año, después 12 % |
| Microsoft Store | Gratis (blog de desarrolladores de Windows, 10‑sep‑2025) | 12 % en juegos |
| Página Oficial | El dominio, unos US$ 15 al año | La del medio de pago |

**Un orden que cuida el bolsillo:** Google Play y la web cuestan unos US$ 40 en total. Steam va de tercero porque cerca de la mitad de los juegos vende menos de 100 copias y muchos no recuperan la entrada: por eso la puerta de las 1.000 listas de deseos.

## Lo que solo puede hacer el autor
- [ ] La cuenta de Google Play y la verificación de identidad
- [ ] La cuenta de anuncios (AdMob para el teléfono, AdSense para la web) y sus identificadores
- [ ] El medio para recibir donaciones y su dirección
- [ ] El dominio y la cuenta del servidor nuevo de la web (por ejemplo, [Cloudflare Pages](https://developers.cloudflare.com/pages/platform/limits/): gratis, hasta 20.000 archivos de 25 MB; al abrirla, confirmar en sus condiciones el uso con anuncios)
- [ ] Un correo de contacto para `privacidad.html`
- [ ] Las llaves de firma, guardadas en dos sitios. **Si se pierden, no se puede actualizar la app**
- [ ] Más adelante: Steam, Epic, Microsoft y Apple

Los identificadores públicos van en `contenido/run-city/negocio.json`. Lo que está vacío no se ofrece en el juego. **Ninguna llave ni contraseña va en el repositorio.**

## Lo que hay que decidir
1. **¿Para qué edad se declara?** Con anuncios y compras, «13 años o más» es bastante más simple que incluir a menores de 13, que obliga a cumplir la política de Familias. El contenido sigue siendo para todos. Recomendación: 13 o más.
2. **Privacidad:** los anuncios sí usan datos de quien juega. Cuando se prendan, la política de privacidad y la ficha de las tiendas tienen que decirlo, y en Europa hay que pedir permiso. Hoy están apagados y la política dice la verdad: no se recoge nada.
3. **¿Una versión sin anuncios para colegios y entidades?** Es la edición completa. Sirve para licencias con la ciudad.

## Antes de prender anuncios, compras o donaciones
1. **Mudar la web.** GitHub Pages no está hecho para sitios comerciales. Hay que pasarla a otro servidor (por ejemplo, Cloudflare Pages) y cambiar `sitio` y `pagina` en `negocio.json`.
2. **Actualizar la privacidad.** `privacidad.html` tiene que decir qué empresa pone los anuncios y qué datos usa **antes** de prenderlos. También cambian el formulario de seguridad de los datos y la clasificación por edades (`docs/F7-PULIR-Y-PUBLICAR.md` § 2.5 y § 2.6).
3. **Decidir el público.** Si se incluye a menores de 13 años, la política de Familias de Google Play limita qué redes de anuncios y qué anuncios se pueden usar. Con «13 años o más» es más simple. Decide el autor.
4. **Abrir la política de contenido (CSP)** de `juego/index.html` solo a los dominios de esa empresa (`SECURITY.md` § 2).
5. **Instalar el cobro:** `herramientas/android/activar-tienda.mjs` y el catálogo de `herramientas/productos-tienda.mjs`.
6. **Probar** una compra, una restauración y un anuncio con las cuentas de prueba de cada tienda.

## El día del lanzamiento
- **Una semana antes:** ficha, capturas y tráiler listos; el kit de prensa en la Página Oficial; la versión, congelada.
- **Ese día:** publicar de martes a jueves en la mañana; el primer video en todas las redes; estar pendiente de los comentarios.
- **Los tres días siguientes:** solo arreglos. Nada nuevo.
- **A la semana:** mirar cuántos volvieron, dónde se van y qué piden, y escribirlo en `docs/PLAN-VIVO.md`.

## Los riesgos
| Riesgo | Qué hacer |
|---|---|
| Otro juego de Medellín sale antes | No correr a copiar. Run City tiene el valle real de Caldas a Barbosa, historia, y es para todos y sin instalar nada |
| El juego va lento en teléfonos modestos | Probarlo en tres teléfonos de verdad antes de la etapa 2. Hoy solo se ha medido en un equipo de pruebas |
| En la web se bajan demasiados datos | El servidor nuevo; el valle ya se baja por partes |
| Reclamo por una marca ajena | Run City no lleva ninguna. Se revisa antes de cada tienda |

## Lo que se mira después de lanzar
El juego no mide a nadie, y así se queda. Se usan solo los números que dan las tiendas:

| Señal | Si pasa esto | Se hace esto |
|---|---|---|
| Cierres inesperados en la consola de Google Play | Un mismo cierre se repite | Se corrige antes que cualquier otra cosa |
| Retención al día 1 | Menos de 22 % (la mediana de los juegos móviles, según la simulación) | Se rehacen los primeros cinco minutos |
| Reseñas | Tres personas dicen lo mismo | Entra al plan vivo |
| Instalaciones por semana | Suben con un video | Se repite ese tipo de video |

A los 30 días se cambian los supuestos de `herramientas/simular-negocio.py` por los números reales y se vuelve a correr.
