# App de Bloques de Notas

Aplicación web tipo Notion simple: cada usuario se registra, inicia sesión y gestiona **sus propias**
notas (bloques con título y texto). Proyecto de aprendizaje de una app web completa
**cliente → servidor → base de datos**.

> 🚧 **Estado:** en desarrollo (Fase 0). El plan completo está en [`PLAN.md`](PLAN.md).

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite + React Router (SPA) |
| Backend | Node.js + Express |
| Base de datos | MySQL 8 |
| Autenticación | bcryptjs + JWT |
| Control de versiones | Git + GitHub |

## Estructura

```
client/          # Frontend React (Vite)
  src/
    api/         # Cliente fetch central (añade el token)
    context/     # AuthContext (quién está logueado)
    components/  # Piezas reutilizables
    pages/       # Una por pantalla
    styles/
server/          # Backend Express
  src/
    config/      # Conexión a MySQL
    routes/      # Qué URL existe
    controllers/ # Qué hace cada ruta
    middleware/  # Verificación del JWT
database/        # schema.sql
docs/            # estado.md, dudas.md, aprendizajes.md
```

## Cómo correrlo localmente

> (pendiente — se completa en la Fase 10)

## API

### Autenticación (públicas)

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password }` | `201` + usuario (sin hash) |
| POST | `/api/auth/login` | `{ email, password }` | `200` + `{ token }` |

### Notas (protegidas con `Authorization: Bearer <token>`)

| Método | Ruta | Body | Qué hace |
|---|---|---|---|
| GET | `/api/notes` | — | Lista solo mis notas |
| POST | `/api/notes` | `{ title, content }` | Crea una nota mía |
| PUT | `/api/notes/:id` | `{ title, content }` | Edita una nota mía |
| DELETE | `/api/notes/:id` | — | Borra una nota mía |

## Seguridad

- Contraseñas hasheadas con bcrypt (nunca en texto plano).
- El `user_id` sale siempre del token verificado, nunca del cliente.
- Todas las consultas sobre notas filtran por dueño (`AND user_id = ?`) para evitar **IDOR**.
- Consultas SQL siempre parametrizadas para evitar **SQL injection**.
- `.env` nunca se sube al repositorio (ver `.env.example`).

## Documentación de aprendizaje

- [`docs/estado.md`](docs/estado.md) — en qué fase voy y qué sigue
- [`docs/dudas.md`](docs/dudas.md) — lo que todavía no entiendo
- [`docs/aprendizajes.md`](docs/aprendizajes.md) — mis explicaciones por fase
