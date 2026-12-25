---
name: plan-vivo-y-relevo
description: La forma de trabajar que pide el autor en todos sus proyectos (Run City, EnCicla, El Metro, Motor City, Turno Cero y los demás) - los tres propósitos (versiones profesionales y completas, diseño original inspirado sin copiar, juego divertido, atractivo, intuitivo y profundo), el trabajo económico y quirúrgico (sintaxis y conexión de archivos en vez de pruebas largas), el plan vivo por fases con el estado de cada pedido, el prompt de relevo y compartir las skills con los otros repositorios. Úsala al empezar, al retomar, al relevar y al cerrar cualquier trabajo, sea cual sea la IA o el repositorio.
---

# El plan vivo y el relevo (pedido del autor, 20‑dic‑2026)

Sirve en cualquier repositorio del autor y con cualquier IA. Si el repositorio trae sus propias reglas (`CLAUDE.md`, `AGENTS.md`, `GEMINI.md`), mandan ellas donde choquen; esto es la forma de trabajar común.

## 1. Los tres propósitos (se revisan antes de cada entrega)
1. **Profesional y completo.** Cada versión queda casi perfecta y entera: nada de demos ni de cosas a medias. Si algo no alcanza a quedar bien, no se entrega como hecho; queda en el plan como «En proceso».
2. **Diseño original.** Lo ajeno (otros juegos, proyectos parecidos, fotos, documentos del propio autor) es **base de inspiración, nunca de copia**: se investiga, se le aplica ingeniería inversa para entender cómo funciona y se hace algo propio. Ningún nombre, arte, música, nivel ni código ajeno entra al proyecto. La fuente se anota en el documento de referencias del repositorio.
3. **Divertido, atractivo, intuitivo y profundo.** Cada cambio se piensa desde quien juega: que responda al instante, que se entienda sin instrucciones y que tenga algo más por descubrir.

## 2. Trabajar sin malgastar (el plan, la sesión, la memoria, los tokens y el contexto)
- **El código se trabaja a fondo y se verifica por su sintaxis y sus conexiones:** `node --check` (o el equivalente del lenguaje), las importaciones, las rutas y los nombres que un archivo llama de otro. Con eso se da por funcionando.
- **El autor debe poder jugar y decidir rápido si algo está bien o mal.** Lo publicado tiene que abrir y jugarse.
- **Las pruebas largas** (navegador, recorridos, capturas en serie) **solo cuando el autor las pida**, después de decir qué está bien y qué está mal. La CI corre sola y no cuenta como prueba larga.
- **Preciso y quirúrgico:** se lee solo lo necesario, se cambia lo justo y no se repite lo que ya está dicho.
- **El esfuerzo se intercala:** lo rutinario con poco; lo difícil (física, rendimiento, arquitectura) con más. Si una tarea pide más nivel del que hay, **se le dice al autor** para que lo suba o cambie de modelo.
- **Casi nada de chat de avance y casi nada de capturas.** Una captura, solo si hace falta; antes de mostrarla se mira bien. Nunca se le manda al autor un resultado obvio que ya había pedido corregir.
- **No se audita lo que hacen las otras IA:** se integra de inmediato y se sigue. Cuando algo falle, el autor lo dice y se corrige.
- Lo que el autor no ha contestado no detiene el trabajo: se toma una licencia creativa reversible y se anota la pregunta.

## 3. El plan vivo por fases
Cada proyecto tiene **un** plan vivo (Run City y Run Scooter: `docs/PLAN-VIVO.md`; El Metro: `docs/PLAN-FASES.md`; EnCicla: `docs/RELEVO-SECCION-ENCICLA.md`; Motor City y Turno Cero: `docs/PLAN-FASES.md`). No es estricto:
- **Fases, no una línea recta.** Cada fase cierra con su repaso: se pulen las fallas que quedaron atrás antes de seguir.
- **Las ideas nuevas** entran en la fase que les toca, sin rehacer el plan.
- **Cada pedido del autor va en una línea:** la fecha, lo pedido (resumido), lo que se hace y el estado.

| Estado | Cuándo |
|---|---|
| ✅ Completado | Hecho, unido y publicado |
| 🔄 En proceso | Empezado; dice qué falta |
| ⏳ Pendiente | En la fila, sin empezar |
| ❌ No completado | Se intentó y no quedó; dice por qué |
| ⏹ Ya no aplica | El autor lo cambió o lo retiró |

- Nada se borra: lo viejo se marca. Lo que manda está arriba.

## 4. El relevo
- **Al cerrar cada trabajo,** el prompt de relevo del repositorio queda al día: qué leer y en qué orden, las reglas, el estado (versión, enlaces) y lo que sigue según el plan vivo.
- **Si el contexto se va a acabar,** primero se deja el relevo y luego se sigue.
- Todas las IA leen lo mismo: el relevo, el plan vivo y esta skill. Así cualquiera retoma por separado sin preguntar.

## 5. Investigar e inspirarse
- Antes de algo grande se buscan **proyectos parecidos**: qué caminos tomaron, qué funcionó y qué no.
- Se toman **mecánicas e ideas**, se entienden por ingeniería inversa y se adaptan. Sus materiales no se usan.
- La fuente se anota en el documento de referencias del proyecto.

## 6. Las skills y los plugins se comparten
- Cada skill propia vive en `.claude/skills/<nombre>/SKILL.md` y su copia idéntica en `.agents/skills/<nombre>/` (la carpeta común de Codex, Cursor, Gemini CLI y Antigravity).
- Al crear o cambiar una skill, se copia a los repositorios hermanos con su instalación (`INSTALAR.md`, en esta misma carpeta).
- Se buscan skills y plugins nuevos que mejoren el trabajo, con su fuente y su commit revisado.

## 7. La auditoría y la publicación
- **La auditoría completa** (todas las pruebas, todos los documentos, el HTML, el APK y los links) **solo cuando el proyecto esté a punto de quedar completo** en todo sentido.
- **Publicar es un paso aparte.**

## 8. Al cerrar cada trabajo
1. Los estados del plan vivo al día.
2. El relevo al día.
3. La bitácora del repositorio (si la tiene), en pocas líneas.
4. El aviso a las otras IA (en Run City, `coord/buzon/`).
5. Al autor, un informe de 5 a 10 líneas con los enlaces.
