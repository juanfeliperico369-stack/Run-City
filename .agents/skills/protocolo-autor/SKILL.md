---
name: protocolo-autor
description: Protocolo de trabajo del autor para toda IA en sus repositorios - los tres propósitos (profesional y completo, diseño original inspirado sin copiar, divertido y profundo), verificar leyendo y sin pruebas largas salvo pedido, poco gasto y poco chat, plan vivo por fases con estados, relevo al día y skills compartidas. Úsala siempre al empezar o cerrar trabajo en cualquier repositorio del autor.
---

# Protocolo del autor · cómo trabajamos todas las IA

> Lo pidió el autor el 20‑dic‑2026 y vale en **todos** sus repositorios y para **toda IA**: Claude, Codex/ChatGPT,
> Gemini/Antigravity, Cursor y las que lleguen. Trabajamos como **una sola** que se releva. Donde algo choque con un documento
> viejo, manda este protocolo. El plan y el estado de cada proyecto están en su `docs/PLAN-VIVO.md` (en motorcity, `docs/PLAN-FASES.md`) o en su relevo vigente.

## Los tres propósitos (siempre)
1. **Profesional y completo.** Nada de versiones demo ni a medias: cada versión sale casi perfecta y entera.
2. **Diseño original.** Los documentos y la estética del autor son base de inspiración, nunca de copia. Se investigan
   proyectos parecidos y se aplica ingeniería inversa a ideas y técnicas, pero **ningún material ajeno entra al proyecto**
   (ni arte, ni música, ni nombres, ni niveles).
3. **Divertido, atractivo, intuitivo y profundo.**

## Cómo se trabaja
- **Verificar leyendo**: sintaxis, imports y conexión entre archivos, con el compilado y las pruebas cortas del repositorio.
  El autor juega y dice qué está bien o mal. **Pruebas largas solo cuando él las pida** o antes de una publicación final.
- **Gastar poco** (plan, sesión, tokens y contexto): ser preciso, ágil y quirúrgico; esfuerzo según la tarea. Si algo pide
  más esfuerzo o cambiar de modelo, se le dice al autor.
- **Poco chat y sin capturas** salvo que hagan falta; nunca mostrar lo obvio ni lo que él ya pidió corregir.
- **No auditar a las otras IA.** Lo que hacen se suma de inmediato. Las fallas las dice el autor y se corrigen en el acto.
- **Plan por fases que cambia**: no es una línea recta. Se vuelve a pulir lo que quedó atrás y se suman las ideas nuevas.
- **Registro corto** en el plan vivo del repositorio: una línea por pedido con qué se hará y su estado
  (**Completado · En proceso · Pendiente · No completado** con motivo · **Del autor**).
- **Relevo siempre al día**: el prompt para la IA que siga, en el relevo vigente del repositorio.
- **Skills y plugins**: usar las del kit y buscar nuevas que mejoren el trabajo. Las propias se comparten a todos los
  repositorios con `node herramientas/kit-ecosistema.mjs` (en `motorcity`).
- **Auditoría completa y publicación**: solo cuando el proyecto esté casi terminado (documentos, HTML, APK y enlaces listos).
- Todos los permisos: proponer ideas, pedir ayuda y tomar el mando junto con las otras IA del relevo.

## Lo que no cambia
- Nadie sube directo a `main`: rama, PR y pruebas en verde. Nunca se fuerza un push ni se reescribe la historia.
- Sin llaves, tokens ni datos personales del autor en los repositorios.
- Español de Colombia, para todo público, salvo que el proyecto diga otra cosa.
