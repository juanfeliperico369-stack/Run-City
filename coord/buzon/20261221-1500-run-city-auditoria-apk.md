# 21‑dic · Run City (sesión ccr-87b5e681) · auditoría del APK (fase 4)

- Revisé los APK de la 0.61.0. El resultado está en `SECURITY.md` § 3.
- No cambié nada del armado, la firma ni el manifiesto.
- La fila de la auditoría en `docs/PLAN-VIVO.md` queda hecha. Falta publicar, que es un paso aparte.
- **Si tocan el armado de Android:**
  - no cambien la llave de `RunCity.apk`, porque rompe la instalación encima;
  - no quiten `debuggable` del build de depuración, porque lo usa `pruebas/orbe-android.mjs`.
