# App de Bloques de Notas

Aplicación web tipo Notion simple: cada usuario se registra, inicia sesión y gestiona **sus propias** notas (bloques con título y texto). El proyecto nace como ejercicio para aprender a construir una app completa **cliente → servidor → base de datos** y poder explicar cada pieza.

> **Estado:** Fase 9 completada. La app funciona en local; falta el cierre funcional (carpetas, etiquetas y búsqueda, Fase 10), la pantalla de ajustes (Fase 11) y la documentación final (Fase 12).

## Capturas

| Login | Lista de notas | Editor |
|---|---|---|
| ![Pantalla de login](screenshots/login.png) | ![Lista de notas](screenshots/notes.png) | ![Editor de una nota](screenshots/editor.png) |

## Qué hace

- Registro e inicio de sesión con email y contraseña.
- Cada usuario ve, crea, edita y borra **solo sus notas**.
- Lista de notas con título y vista previa del contenido.
- Editor de nota con guardado y borrado con confirmación.
- La sesión se mantiene al recargar la página.
- Cerrar sesión en una pestaña la cierra en las demás.
- Pantalla 404, pantalla de error inesperado y botón de reintento cuando falla la carga.
- Diseño responsive con tema oscuro.

## Stack

| Capa | Tecnología |
|---|---|
| Frontend | React 19 + Vite 8 + React Router 7 |
| Backend | Node.js + Express 5 |
| Base de datos | MySQL 8 |
| Autenticación | bcryptjs + JWT |
| Validación | Zod 4 |
| Control de versiones | Git + GitHub |

## Estructura

```text
App-Bloque-De-Notas/
├── client/                    # Frontend (React + Vite)
│   ├── index.html
│   ├── vite.config.js         # Proxy de /api hacia localhost:3000
│   └── src/
│       ├── api/client.js      # fetch central: token, errores y 401
│       ├── components/        # ErrorBoundary, ProtectedRoute, Sidebar
│       ├── context/           # AuthContext (sesión)
│       ├── pages/             # Login, Register, Notes, Note
│       ├── style/             # index.css, auth.css, notes.css
│       ├── App.jsx            # Rutas
│       └── main.jsx           # Punto de entrada
├── server/                    # Backend (Express)
│   ├── .env.example
│   └── src/
│       ├── config/db.js       # Pool de MySQL
│       ├── controllers/       # Lógica de auth y notas
│       ├── middleware/auth.js # Verifica el JWT
│       ├── routes/            # Rutas de auth y notas
│       ├── app.js             # Configuración de Express
│       ├── index.js           # Arranque del servidor
│       └── schemas.js         # Esquemas de Zod
├── database/
│   └── schema.sql             # Base de datos y tablas
└── README.md
```

## Requisitos

- **Node.js** `^20.19.0` o `>=22.12.0` (lo exige Vite 8). Probado con Node 24.
- **npm** 10 o superior.
- **MySQL 8** en `localhost:3306`.

## Cómo correrlo localmente

### 1. Clonar el repositorio

```bash
git clone https://github.com/DuvanPaternina-K/App-Bloque-De-Notas.git
cd App-Bloque-De-Notas
```

### 2. Crear la base de datos

Con MySQL Workbench: abre `database/schema.sql` y ejecútalo. El script crea la base `notas_app` y las tablas `users` y `notes`.

Con la terminal (Git Bash, WSL o similar):

```bash
mysql -u root -p < database/schema.sql
```

### 3. Arrancar el servidor

```bash
cd server
npm install
```

Crea el archivo `.env` a partir de `.env.example`:

```bash
cp .env.example .env
```

En PowerShell:

```powershell
Copy-Item .env.example .env
```

Rellena al menos estos valores:

```env
DB_PASSWORD=tu_contraseña_de_mysql
JWT_SECRET=una_cadena_larga_y_aleatoria
```

Puedes generar un secreto con:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Arranca el servidor:

```bash
npm run dev
```

La API queda en `http://localhost:3000`. Puedes comprobarla en `http://localhost:3000/api/health`.

### 4. Arrancar el cliente

En otra terminal:

```bash
cd client
npm install
npm run dev
```

Abre `http://localhost:5173` y regístrate. Vite reenvía las peticiones de `/api` a `http://localhost:3000`, así que en desarrollo no hay problemas de CORS.

## Scripts

| Carpeta | Comando | Qué hace |
|---|---|---|
| `server/` | `npm run dev` | Arranca la API con nodemon |
| `server/` | `npm start` | Arranca la API con Node |
| `client/` | `npm run dev` | Servidor de desarrollo de Vite |
| `client/` | `npm run build` | Compila para producción |
| `client/` | `npm run lint` | Ejecuta ESLint |
| `client/` | `npm run preview` | Sirve la build de producción |

## API

Todas las rutas de notas requieren la cabecera:

```http
Authorization: Bearer <token>
```

### Autenticación

| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password }` | `201` + usuario (sin hash) |
| POST | `/api/auth/login` | `{ email, password }` | `200` + `{ token, user }` |

### Notas

| Método | Ruta | Body | Qué hace |
|---|---|---|---|
| GET | `/api/notes` | — | Lista solo mis notas |
| POST | `/api/notes` | `{ title, content }` | Crea una nota mía |
| PUT | `/api/notes/:id` | `{ title, content }` | Edita una nota mía |
| DELETE | `/api/notes/:id` | — | Borra una nota mía |

### Diagnóstico

| Método | Ruta | Qué hace |
|---|---|---|
| GET | `/api/health` | Comprueba que el servidor está vivo |
| GET | `/api/db-test` | Comprueba la conexión con MySQL (solo desarrollo) |

### Códigos de estado

| Código | Cuándo |
|---|---|
| `200` | Operación correcta |
| `201` | Recurso creado |
| `204` | Borrado correcto, sin body |
| `400` | Datos inválidos (Zod) |
| `401` | Sin token, token inválido o credenciales incorrectas |
| `404` | Nota o ruta inexistente |
| `409` | Email ya registrado |
| `413` | Body demasiado grande |
| `500` | Error inesperado del servidor |

## Seguridad

- Contraseñas hasheadas con bcrypt; nunca se guardan ni se devuelven en texto plano.
- El `user_id` sale siempre del token verificado, nunca del body ni de la URL.
- Todas las consultas de notas filtran por dueño (`AND user_id = ?`) para evitar **IDOR**.
- Consultas SQL parametrizadas para evitar **SQL injection**.
- Validación de entrada con Zod en el servidor, además de la validación HTML del cliente.
- CORS restringido a los orígenes de `CLIENT_ORIGIN`.
- El token JWT expira (`JWT_EXPIRES_IN`, por defecto `1h`).
- `.env` nunca se sube al repositorio; solo se versiona `.env.example`.

## Decisiones técnicas

- **`fetch` en vez de axios:** una sola función `request()` añade el token, parsea el JSON y centraliza los errores y el `401`.
- **Context API en vez de Redux:** la sesión es el único estado global; no hace falta más.
- **JWT en `localStorage`:** es lo más simple para aprender. Tiene riesgo de XSS; en producción sería mejor una cookie `HttpOnly` con `SameSite`.
- **Zod en el servidor:** el cliente valida por comodidad, pero el servidor vuelve a validar porque el cliente no es de fiar.
- **CORS + proxy de Vite:** en desarrollo el proxy evita CORS; en producción se configura `CLIENT_ORIGIN`.
- **`ErrorBoundary` de clase:** React solo captura errores de render con `getDerivedStateFromError` y `componentDidCatch`; no existe un hook equivalente.
- **Reintentos por contador:** `retryCount` y `loadCount` son dependencias del `useEffect`, así el botón "Try again" relanza la carga sin duplicar la lógica.
- **CSS a mano:** sin framework, con variables en `:root` y un archivo por pantalla.

## Limitaciones y próximos pasos

- Sin tests automatizados ni despliegue (Fase 13 opcional).
- Sin recuperación de contraseña ni verificación de email.
- Sin editor de texto enriquecido (solo título y texto plano).
- "Settings" en el menú de usuario es un placeholder sin función.
- Sin rate limiting ni cabeceras de seguridad (Helmet); pendiente para una fase de endurecimiento.
- El token vive en `localStorage`, con el riesgo de XSS que eso implica.

## Aprendizajes

El objetivo del proyecto es entender cada pieza: peticiones HTTP, rutas, middlewares, JWT, hash de contraseñas, consultas parametrizadas, estados de React, efectos, rutas protegidas y manejo de errores. La documentación de aprendizaje personal no forma parte del repositorio.

## Autor

Hecho por [Duvan Paternina](https://github.com/DuvanPaternina-K).

## Licencia

ISC.
