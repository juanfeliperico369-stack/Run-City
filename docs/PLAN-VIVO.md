# El plan vivo de Run City

> **Lo pidió el autor el 20‑dic‑2026:** un plan cambiante por fases, que no sea estricto, para no dejar fallas atrás y para sumar las ideas nuevas; y cada pedido, resumido, con lo que se hará y su estado. Cómo se lleva: la skill `plan-vivo-y-relevo` (`.claude/skills/` y `.agents/skills/`).
> **Estados:** ✅ Completado · 🔄 En proceso · ⏳ Pendiente · ❌ No completado · ⏹ Ya no aplica. Nada se borra: se marca.
> **Al día:** 20‑dic‑2026, con Run City 0.49.0 «El monte» publicada (web, APK y Run City Directo) y la CI de `main` en verde.

## Los tres propósitos (se revisan en cada fase)
1. Cada versión queda **profesional y completa**, nunca de demo.
2. El diseño es **original**: lo ajeno inspira y nunca se copia.
3. El juego es **divertido, atractivo, intuitivo y profundo**.

---

## El reparto: un solo plan, dos sesiones a la vez (20‑dic)
El autor pidió que la sesión de Run City y la del motor trabajen al mismo tiempo, con un plan único y cada una en una fase distinta.

| Sesión | Qué fases lleva | Dónde trabaja |
|---|---|---|
| **Run City** | La 1 (el mundo del valle), la 2 (el juego) y la 3 en lo que es del juego: el tráfico vivo y el valle | `Run-City` (`juego/`, `mundo/`, `herramientas/`, `docs/`) |
| **Motor City** | Las M0 a M5 de su plan: ordenar, vehículos, vistas y grabado, sonido y emisoras, rendimiento y estilo del render, y el kit | `motorcity/motor-v6` (Run City no lo edita) |

**Las costuras**, para no pisarse:
1. **El motor llega a Run City solo con `node herramientas/traer-motor.mjs`,** por un PR de Run City y con la CI en verde. La sesión del motor avisa en `coord/buzon/` qué cambia para Run City; la de Run City lo trae cuando le sirve.
2. **Lo que pide Run City al motor** (sesión del motor, por su M1 y M4):
   - las motos que se inclinan, derrapan y se caen, para las carreras de motos (M‑27);
   - la avioneta común, que hoy vive en `juego/src/`: se sube al motor y Run City pasa a usar la del motor;
   - el cuadro más barato del render, para los 30 fps.
3. **Las vistas del motor (M2) son para Turno Cero.** Run City sigue con su cámara única del 25‑nov, que se acerca hasta casi tercera persona; solo toma el grabado si el autor lo pide.
4. **Lo que Run City deja al motor y no hace aquí:** las motos, la avioneta común, las emisoras y el rendimiento del render.
5. **Lo que el motor no toca:** los datos del valle, la tubería del craqueo, el tráfico vivo (`juego/src/trafico-vivo.js`), la bici de mundo abierto (`comun/bici/`) y las interfaces de Run City.
6. Cada una tiene su rama, sus PR y su entrada en su bitácora, y no audita a la otra. Un fallo que el autor vea se arregla en la sesión dueña de esa parte.

## Fase 0 · Estabilizar (20‑dic)
| Qué | Estado |
|---|---|
| Comprobar la 0.49.0: la web, los dos APK y Directo, jugados a 412 × 860 sin errores; la CI de `main` en verde | ✅ |
| Integrar los documentos del 17‑dic (#195 y #196) | ✅ con el #197 |
| Entregar a la sección de EnCicla la bici de N2.2 (`docs/entregas/n2-encicla/`) | ✅ entregada · 🔄 la conecta la sección de EnCicla |
| Este plan vivo, `CLAUDE.md` más corto y el relevo con la forma de trabajar del 20‑dic | ✅ con el #197 |
| La CI del juego, a salvo de Run Scooter: su 2.7.0 movió líneas sin cambiar datos y la comprobación del contenido fallaba; ahora compara los datos, avisa de las líneas, y el contenido viene de la 2.7.0 | ✅ con el #197 |
| La skill `plan-vivo-y-relevo` con su instalación en cada IA | ✅ con el #197 |
| Compartirla con los repositorios hermanos (motorcity, RunRunZero, BicicletasUno, MetroZero, unonexus, UnoCero, expreso y doczero) | ⏳ espera el permiso del autor |

## Fase 1 · El mundo del valle
| Qué | Estado |
|---|---|
| Las ciclovías legibles, cruzando por la cebra, sin montarse (14‑dic, 1) | ✅ 0.48 |
| Todo el transporte: Metro, cables, bus de carril exclusivo, alimentadores y Las Bicis (14‑dic, 2) | ✅ 0.48 · falta la línea L y El Progreso (línea P), que caen fuera del valle craqueado: una tanda nueva y `node herramientas/cables-valle.mjs` |
| El Metrocable con paradas, cambio de sentido y transbordos (14‑dic, 3) | ✅ 0.48 |
| El monte con vegetación fuera de los sectores | ✅ 0.49 |
| **Las calles:** su dibujo y su pavimento, el terreno adaptado y aplanado, todo según las fotos de los barrios (14‑dic, 4) | 🔄 0.50: el asfalto con su grano y sus parches, las baldosas del andén, la pintura gastada · falta la cuneta, las tapas y los sumideros, y comparar zona por zona con fotos |
| **Lo que falta del mundo:** iglesias, bibliotecas, parques y canchas; comercio, recreación y centros comerciales; edificios y casas; mejorar el diseño de todo (14‑dic, 5) | ⏳ |
| **La verificación del craqueo** por zonas, con miles de fotos (calles, lugares, alturas, anchos, edificios y casas), y después reconstruir (14‑dic, 6) | ⏳ |
| A5 · los lugares fieles, con una ficha de fotos por lugar | ⏳ |
| A6 · Orbe rediseñada, con forma de isla | ⏳ |
| A9 · el arte procedural del mundo | ⏳ |
| Repaso de la fase: lo que quedó atrás en el valle | ⏳ |

## Fase 2 · El juego
| Qué | Estado |
|---|---|
| Más velocidad y respuesta en todos los vehículos (15‑dic) | ✅ 0.47 · falta medirlo con el autor |
| N1 · el mapa minimalista | ✅ 0.40 |
| N4 · el manejo y las carreras (callejera, gran premio y rueda a rueda) | ✅ 0.41 · faltan las motos de carrera (M‑27) y las carreras en el valle (M‑28) |
| N2 · la bici de mundo abierto: el módulo común `comun/bici/pedaleo.js` | ✅ 0.45 |
| N2 · conectarla al juego: montarse, pedalear a toques, salto de conejo, caballito, derrape, caídas y rutas libres | ⏳ |
| Tirarse por un barranco con más física de caída (hoy una ladera lisa se baja caminando); medirlo con el autor | ⏳ |
| A7 · quitar los modos `?edicion=` que ya tienen su original en las ediciones 3D; se quedan el Maquinista y los Miradores como modos de El Transporte Público | ⏳ |
| B7 · los controles y la interfaz | ⏳ |
| B4 · todo Run Scooter en el valle | ⏳ |
| Traer el corredor de Run Scooter 2.7.0 al módulo común (`comun/sin-fin/run-scooter.js`, hoy de la 2.5.1): `node herramientas/traer-run-scooter.mjs`, su oro (`--oro`) y la equivalencia (`pruebas/sin-fin.mjs`); cambia la carrera de Run City y la de EnCicla 3D, así que va con versión | ⏳ |
| B8 · el calendario y los coleccionables | ⏳ |
| Renumerar la misión de Guatapé (choca con la M‑10 del acto 2) | ⏳ |
| Repaso de la fase | ⏳ |

## Fase 3 · El rendimiento
| Qué | Estado |
|---|---|
| La red del tráfico vivo por partes (`vivo._red`: hoy rearma todos los carriles al cambiar de sector, con cuadros de 80 a 135 ms); se mide con `node herramientas/medir-tirones-valle.mjs poblado 150` | ⏳ |
| A8 · 30 fps en un celular de gama media de verdad; los puentes y las escalas (D‑15 y D‑16) cuando conteste el autor; el canto oscuro de los puentes | ⏳ |

## Fase 4 · Pulir y publicar
| Qué | Estado |
|---|---|
| F7 · Google Play: la ficha, la DNDA y las pruebas con personas (`docs/F7-PULIR-Y-PUBLICAR.md`); las preguntas P‑1 a P‑11; la llave de subida la crea el autor | ⏳ |
| La auditoría completa (todas las pruebas, los documentos, el HTML, el APK y los links), solo cuando todo esté a punto de quedar completo | ⏳ al final |
| Publicar, como paso aparte | ⏳ al final |

---

## Los pedidos del autor, resumidos
| Fecha | Lo pedido | Lo que se hace | Estado |
|---|---|---|---|
| 25‑nov | Una sola cámara, que se acerca hasta casi tercera persona; nada pintado en el suelo | Regla de siempre | ✅ vigente |
| 28‑nov | Run City: el nuevo Run Scooter, sin marcas, en un mundo abierto 3D del valle, con EnCicla y El Metro sobre el mismo mundo | El juego entero | 🔄 |
| 6‑dic | Licencias creativas; las preguntas sin respuesta, guardadas | `docs/PREGUNTAS-PENDIENTES.md` | ✅ vigente |
| 7‑dic | Terminar Run City de verdad: topografía, física, vida, Orbe isla, el valle entero y el rendimiento | Fases 1 a 3 | 🔄 |
| 12‑dic | Calles aplanadas, ciclorrutas verdes, mapa, la ciudad desde los cerros, tráfico, sin fin y rendimiento; las ediciones conservan su GPS y sus interfaces y no llevan Orbe | Casi todo en 0.37 a 0.46; quedan A5 a A9 | 🔄 |
| 13‑dic | Bici de mundo abierto (N2), manejo y carreras (N4), cámaras de las ediciones (N3) y mapa minimalista (N1) | N1, N3 y N4 hechos; N2, módulo hecho y conexión pendiente | 🔄 |
| 14‑dic | «Ir aquí» a cualquier punto, todo el mapa jugable, el jetpack sin techo y una estética más propia | 0.46 y 0.47 | ✅ |
| 14‑dic (noche) | La lista de siete: ciclovías, transporte, Metrocable, calles, lo que falta, verificación del craqueo y lo del § 00 | 1 a 3 en la 0.48; 4 a 7 en las fases 1 y 2 | 🔄 |
| 15‑dic | Más velocidad, la segunda versión (Run City Directo), la seguridad, la biblia y la sección propia de Run City | 0.47 a 0.49 | ✅ |
| 19‑dic | La sección de Run City toma el mando y sigue el § 1 del relevo | Esta sección | ✅ |
| 20‑dic | Estabilizar el proyecto para los siguientes pasos; la forma de trabajar: los tres propósitos, sin malgastar, pruebas largas solo cuando él las pida, plan vivo, relevo y skills compartidas | Fase 0 y la skill `plan-vivo-y-relevo` | 🔄 |

## Las ideas nuevas
Entran aquí con su fecha y pasan a su fase cuando se decide dónde van.
- (vacío)
