# Estado actual del proyecto

> Este archivo es la "memoria" del proyecto: OpenCode lo lee al empezar cada sesión.
> Lo actualizas TÚ al terminar cada fase (2 minutos, no más).

- **Fase actual:** Fase 3 — Registro de usuarios
- **Hecho:** Fase 2 completada: base de datos `notas_app` con tablas `users` y `notes`, conexión con `mysql2` mediante pool y ruta de prueba `GET /api/db-test`
- **Siguiente paso:** Fase 3: crear `POST /api/auth/register` con validación, verificación de correo duplicado y hash con `bcryptjs`
- **Decisiones tomadas:** ninguna todavía (stack definido en `PLAN.md` sección 4)

## Progreso por fases

- [x] Fase 0 — Preparación y Git
- [x] Fase 1 — Servidor mínimo ("Hola mundo")
- [x] Fase 2 — Base de datos y conexión
- [ ] Fase 3 — Registro de usuarios
- [ ] Fase 4 — Login y JWT
- [ ] Fase 5 — Middleware de autenticación
- [ ] Fase 6 — CRUD de notas (backend)
- [ ] Fase 7 — Frontend base (React + Vite + Router)
- [ ] Fase 8 — Frontend conectado (auth, rutas protegidas, notas)
- [ ] Fase 9 — Robustez y pulido
- [ ] Fase 10 — Documentación y presentación
- [ ] Fase 11 (opcional) — Tests y deploy

## Bitácora

| Fecha | Fase | Qué se hizo |
|---|---|---|
| 2026-11-25 | 0 | Se crearon las carpetas del proyecto y los archivos `.md` de documentación y la fase 1|
| 2026-11-26 | 1 | Servidor Express mínimo con `GET /api/health` y scripts `dev`/`start` |
| 2026-11-26 | 2 | Base de datos `notas_app` con tablas `users` y `notes`, pool de conexión con `mysql2`, ruta de prueba `GET /api/db-test` y migración a ES Modules |


