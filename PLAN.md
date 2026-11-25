# 📝 Proyecto: App de Bloques de Notas (estilo Notion simple)

> **Objetivo real del proyecto:** no es "tener una app", es **entender cómo se construye una app web de principio a fin** (cliente → servidor → base de datos) para poder explicarlo en una entrevista y en las prácticas.
> La app es la excusa; lo que se lleva a la hoja de vida es que **puedes explicar cada pieza**.

---

## 0. Reglas del juego (léelas antes de empezar)

1. **Tú decides, la IA ejecuta.** Antes de pedirle código a un modelo en OpenCode, tú debes poder explicar en una frase *qué* se va a construir y *por qué*.
2. **Regla de los 3 minutos:** después de cada fase, explícale en voz alta (o escribe en un `.md`) cómo funciona lo que se hizo. Si no puedes, no avances.
3. **Nada de copiar código sin leerlo.** Cada archivo generado se lee línea por línea. Lo que no entiendas se anota en `docs/dudas.md` y se pregunta.
4. **Un commit por cosa pequeña que funciona.** Nunca un commit gigante de "todo".
5. **Primero que funcione feo, luego bonito.** El diseño va al final.
6. **Reparto de trabajo:** la IA solo escribe y revisa **código**. Tú ejecutas los comandos (`npm`, `git`, `mkdir`...) y creas carpetas y archivos. Así sabes qué existe en tu proyecto y por qué (ver sección 12).

---

## 1. Qué vamos a construir (alcance v1)

| # | Requisito | Qué significa técnicamente |
|---|-----------|----------------------------|
| 1 | Login con correo y contraseña | Registro + inicio de sesión + autenticación |
| 2 | Botón `+` que crea un bloque con título y texto; los bloques se apilan como lista | CRUD de "notas" |
| 3 | Cada usuario solo ve y modifica **lo suyo** | **Autorización** (distinto de autenticación) |
| 4 | Ideas futuras | Se anotan en el backlog (sección 12) |

**Fuera de alcance en v1** (para no ahogarte): editor tipo Notion con formato rico, compartir notas, drag & drop, modo oscuro, subir imágenes.

### Vocabulario clave
- **Autenticación:** *¿quién eres?* (login).
- **Autorización:** *¿qué tienes permitido hacer?* (que no toques notas de otros).
- **CRUD:** **C**reate, **R**ead, **U**pdate, **D**elete. Las 4 operaciones básicas sobre datos.

---

## 2. Cómo funciona una app web (el mapa mental)

```
┌──────────────┐    petición HTTP     ┌──────────────┐     consulta SQL     ┌──────────────┐
│   CLIENTE    │ ───────────────────► │   SERVIDOR   │ ───────────────────► │ BASE DE DATOS│
│  (navegador) │                      │ (Node+Express)│                      │   (MySQL)    │
│ HTML/CSS/JS  │ ◄─────────────────── │  tu "API"    │ ◄─────────────────── │              │
└──────────────┘   respuesta (JSON)   └──────────────┘      resultados      └──────────────┘
```

- **Cliente:** lo que ve el usuario. Muestra cosas y manda peticiones. **No es de fiar**: el usuario puede manipularlo.
- **Servidor:** recibe peticiones, valida, aplica reglas y habla con la BD. **Aquí viven las reglas de seguridad.**
- **Base de datos:** guarda la información de forma permanente.

> 🔑 **Idea central:** el navegador **nunca** habla directo con la base de datos. Siempre pasa por el servidor.

### Ejemplo de un ciclo completo: "crear una nota"
1. Usuario escribe título y texto y pulsa **Guardar**.
2. El JS del navegador hace `fetch("POST /api/notes", { título, texto })` y adjunta su **token** (prueba de que inició sesión).
3. El servidor verifica el token → sabe que es el usuario #7.
4. El servidor ejecuta `INSERT INTO notes (user_id, title, content) VALUES (7, ...)`.
5. MySQL guarda y devuelve el id nuevo.
6. El servidor responde `201 Created` con la nota en JSON.
7. El navegador dibuja la nota nueva en la lista.

---

## 3. Glosario de lo que no entendiste (con ejemplos)

### API, ruta y endpoint (explicado desde cero)

**Un restaurante como analogía:**
- **Servidor** = la cocina. **Tú (el navegador)** = el cliente en la mesa. **Mesero** = la API.
- No entras a la cocina a servirte; le pides al mesero con un **menú** de cosas permitidas: "una hamburguesa", "la cuenta".
- La **API** (*Application Programming Interface*) es ese menú + el mesero: **la lista de cosas que el servidor te permite pedirle y cómo pedirlas.** Tu API será: "registrar usuario", "iniciar sesión", "crear nota", "listar mis notas", etc.

**Endpoint** = *un ítem concreto del menú*. Es la combinación de **método + dirección**:

```
POST   /api/notes      → "crear una nota"       ← esto es UN endpoint
GET    /api/notes      → "listar mis notas"     ← este es OTRO endpoint
DELETE /api/notes/5    → "borrar la nota 5"     ← y este otro
```
Fíjate que `/api/notes` aparece dos veces pero son endpoints distintos porque cambia el verbo.

**Ruta** = la parte de la dirección (`/api/notes`). En la práctica se usa "ruta" y "endpoint" casi como sinónimos.

**¿Qué significa `/api/notes`?** Es solo un texto que *tú eliges*, como el nombre de una carpeta:
- `/api` → convención: "lo que viene aquí son datos, no páginas". Sirve para separar la API del resto.
- `/notes` → el **recurso** (la cosa con la que trabajas). Va en plural.
- `/5` → el **id** de una nota específica. En el código se escribe `:id` (`/api/notes/:id`), que es un hueco que se llena con el número real.

**"Enrutar" o "llevar la petición a X lugar":** cuando llega una petición, Express mira *método + ruta* y busca qué función ejecutar. Es literalmente una tabla de consulta que tú escribes:

```js
// "Si llega un POST a /api/notes, ejecuta esta función"
app.post("/api/notes", authMiddleware, (req, res) => {
  // aquí va la lógica: guardar en la BD
  res.status(201).json({ mensaje: "nota creada" });
});

// "Si llega un GET a /api/notes, ejecuta esta otra"
app.get("/api/notes", authMiddleware, (req, res) => {
  res.json([ /* las notas */ ]);
});
```
Cuando en la guía dice "la ruta lleva la petición a x lugar", significa: **la ruta decide qué función se ejecuta.** Nada más. Ejemplo mental:

> Llega `DELETE /api/notes/5` → Express busca una ruta que coincida → encuentra `app.delete("/api/notes/:id", ...)` → ejecuta esa función con `req.params.id = "5"`.

(En el proyecto, para no tener todo en un archivo, las rutas se separan en `routes/` y la lógica en `controllers/`, pero la idea es la misma.)

### Puerto (el "misterioso")
Tu computador tiene **una dirección** (`localhost` = "esta misma máquina") pero puede correr **muchos programas a la vez** que reciben tráfico. El **puerto** es el número que dice *a cuál programa* va la petición.

Analogía: la IP es la **dirección de un edificio** y el puerto es el **número de apartamento**.

```
http://localhost:3000/api/notes
        │         │     └─ ruta (qué pides)
        │         └─ puerto (a qué programa)
        └─ máquina
```

En tu proyecto habrá 3 programas corriendo a la vez, cada uno en su puerto:

| Programa | Puerto típico | Qué es |
|---|---|---|
| Tu servidor Express | `3000` | La API |
| Vite (frontend en desarrollo) | `5173` | Sirve tu app React |
| MySQL | `3306` | La base de datos |

- Dos programas **no pueden usar el mismo puerto** (error típico: `EADDRINUSE`, "puerto en uso").
- Los números (3000, 5173) son convención, **tú puedes cambiarlos**. En el servidor se define con `app.listen(3000)` o `PORT` en el `.env`.
- **Consecuencia importante:** como el frontend (`:5173`) y la API (`:3000`) están en puertos distintos, el navegador los trata como **orígenes diferentes** y por seguridad bloquea las peticiones entre ellos. Para permitirlo existe **CORS** (en el servidor), o un **proxy** de Vite en desarrollo.

### SPA (Single Page Application)
- **Web tradicional:** cada clic pide al servidor una página HTML *nueva* y el navegador recarga todo (parpadeo).
- **SPA:** el navegador carga **un solo HTML** y un paquete de JavaScript **una vez**. Después, cuando "cambias de página", **JavaScript cambia lo que se ve en pantalla sin recargar** y, si necesita datos, pide JSON a la API.

Entonces en una SPA el servidor ya **no entrega pantallas, solo datos**. Por eso el backend es "solo una API".

**React Router** es la librería que da la *ilusión* de varias páginas dentro de esa única página:
- Lee la URL (`/login`, `/notes`) y decide **qué componente de React mostrar**.
- Cambia la URL sin recargar (`<Link to="/notes">` o `navigate("/notes")`).

```jsx
<Routes>
  <Route path="/login" element={<LoginPage />} />
  <Route path="/register" element={<RegisterPage />} />
  <Route path="/notes" element={
    <ProtectedRoute>      {/* guardia: si no hay sesión, manda a /login */}
      <NotesPage />
    </ProtectedRoute>
  } />
  <Route path="*" element={<Navigate to="/notes" />} />
</Routes>
```

⚠️ **No confundir los dos "routers":**
| | Rutas del **servidor** (Express) | Rutas del **cliente** (React Router) |
|---|---|---|
| Ejemplo | `POST /api/notes` | `/notes` |
| Decide | qué **función de backend** corre | qué **pantalla** se muestra |
| Devuelve | JSON | componentes |
| Protege de verdad | ✅ sí (aquí está la seguridad) | ❌ no, solo es comodidad (UX) |

> La `ProtectedRoute` de React **no es seguridad real**: un usuario puede saltársela desde el navegador. La seguridad la da el **servidor** verificando el token en cada petición.

### Cómo se conectan en desarrollo (los 3 puertos juntos)
```
Navegador ──► localhost:5173 (Vite sirve la SPA)
                  │  la SPA hace fetch("/api/notes")
                  ▼
           Proxy de Vite reenvía a ──► localhost:3000 (Express) ──► localhost:3306 (MySQL)
```
Con el **proxy** en `vite.config.js` el navegador cree que todo viene del mismo origen y te ahorras problemas de CORS mientras desarrollas. (Igual dejamos `cors` instalado y lo entenderás en la fase de pulido.)

### HTTP
Protocolo (reglas) con el que cliente y servidor se hablan. Una **petición** tiene:
- **Método (verbo):** qué quieres hacer.
  | Método | Uso | Ejemplo |
  |---|---|---|
  | `GET` | Leer | Traer mis notas |
  | `POST` | Crear | Crear una nota |
  | `PUT` / `PATCH` | Actualizar | Editar una nota |
  | `DELETE` | Borrar | Borrar una nota |
- **URL / ruta (endpoint):** a dónde va, ej. `/api/notes/5`.
- **Headers (cabeceras):** metadatos, ej. `Authorization: Bearer <token>`, `Content-Type: application/json`.
- **Body (cuerpo):** los datos, normalmente en JSON.

Y una **respuesta** tiene un **código de estado**:
| Código | Significado |
|---|---|
| `200` OK | Todo bien |
| `201` Created | Se creó algo |
| `400` Bad Request | Mandaste datos inválidos |
| `401` Unauthorized | No has iniciado sesión / token inválido |
| `403` Forbidden | Estás logueado pero **no tienes permiso** |
| `404` Not Found | No existe |
| `409` Conflict | Ej. correo ya registrado |
| `500` Server Error | Error nuestro |

### API REST
Una forma ordenada de diseñar las rutas del servidor: cada **recurso** (notas, usuarios) tiene rutas y verbos predecibles. Es lo que vas a construir.

### JSON
Formato de texto para enviar datos: `{ "title": "Compras", "content": "leche" }`.

### Dependencias (`npm`, `package.json`)
Una **dependencia** es código que otra persona ya escribió y tú usas en vez de reinventarlo.
- `npm install express` descarga la librería a la carpeta `node_modules/`.
- `package.json` es la **lista de la compra** del proyecto: nombre, scripts y qué dependencias necesita.
- `package-lock.json` fija las versiones exactas (para que a todos les instale lo mismo).
- `node_modules/` **nunca se sube a Git** (se regenera con `npm install`).
- **`dependencies` vs `devDependencies`:** las primeras se necesitan para correr la app; las segundas solo para desarrollar (ej. `nodemon`).

### Las dependencias que usaremos y *por qué*
| Paquete | Para qué sirve | Analogía |
|---|---|---|
| `express` | Crear el servidor y definir rutas | El recepcionista que recibe peticiones |
| `mysql2` | Conectar Node con MySQL y ejecutar consultas | El traductor Node ↔ MySQL |
| `bcryptjs` | **Hashear** contraseñas | Una trituradora: convierte la clave en una huella irreversible |
| `jsonwebtoken` (JWT) | Crear/verificar tokens de sesión | Una manilla de concierto firmada |
| `dotenv` | Leer secretos de un archivo `.env` | Caja fuerte de configuración |
| `cors` | Permitir que el navegador (otro origen) llame a tu API | Lista de invitados |
| `nodemon` (dev) | Reinicia el servidor al guardar cambios | Comodidad |
| `react` + `react-dom` (client) | Construir la interfaz con componentes | Piezas de Lego de la pantalla |
| `react-router-dom` (client) | Navegación de la SPA sin recargar | El mapa de pantallas |
| `vite` (client, dev) | Servidor de desarrollo y empaquetador del frontend | El que sirve y compila tu React |

> **MySQL vs `mysql2`:** *MySQL* (ej. "MySQL 8") es el **programa de base de datos** que instalas en tu PC. `mysql2` es la **librería de Node** para hablar con él. Son cosas distintas.

### `bcryptjs` y por qué NUNCA se guarda la contraseña en texto plano
- Si guardas `"123456"` y te hackean la BD, todos pierden su cuenta.
- **Hash:** función de una sola vía. `"123456"` → `$2a$10$N9qo8uLO...` No se puede revertir.
- **Salt:** dato aleatorio que se mezcla para que dos usuarios con la misma clave tengan hashes distintos (bcrypt lo hace solo).
- **Login:** no "descifras"; hashes lo que escribió el usuario y **comparas** con el hash guardado (`bcrypt.compare`).

### Sesión vs Token (JWT)
HTTP **no tiene memoria**: cada petición es independiente. Entonces, ¿cómo sabe el servidor quién eres en la petición 2?
- Al hacer login el servidor te da un **JWT** (token firmado con un secreto, que contiene tu `userId` y una fecha de expiración).
- El cliente lo guarda y lo manda en cada petición.
- El servidor verifica la **firma**; si es válida, confía en el `userId` del token.
- **Importante:** un JWT está *firmado*, no *cifrado*: cualquiera puede leerlo, nadie puede alterarlo. No pongas secretos dentro.

### Middleware (Express)
Función que se ejecuta **entre** que llega la petición y que se responde. Ejemplo: `authMiddleware` revisa el token antes de dejar pasar a la ruta. Es como el guardia de una puerta.

### Variables de entorno (`.env`)
Configuración y secretos (contraseña de BD, secreto del JWT) que **no van en el código ni en GitHub**. Se sube un `.env.example` (sin valores reales) como guía.

### SQL injection (por qué importan las "consultas parametrizadas")
Si armas SQL pegando texto del usuario (`"... WHERE email='" + email + "'"`), alguien puede meter SQL malicioso. **Siempre** usa placeholders: `db.query("... WHERE email = ?", [email])`.

### Relación 1-a-muchos (clave para el requisito 3)
Un usuario tiene **muchas** notas; cada nota pertenece a **un** usuario. Se logra con una **llave foránea (foreign key)**: `notes.user_id` apunta a `users.id`.

---

## 4. Stack tecnológico (decisión y razón)

| Capa | Tecnología | Por qué |
|---|---|---|
| Frontend | **React + Vite + React Router** (SPA) | Es lo que piden en prácticas; React Router da la navegación de una SPA. Usaremos `fetch` a mano (sin axios) para ver bien la comunicación con el servidor. |
| Backend | **Node.js + Express** | Mismo ecosistema que ya viste en la guía; conceptos transferibles |
| Base de datos | **MySQL 8** | Ya la conoces; relacional, ideal para usuarios→notas |
| Auth | **bcryptjs + JWT** | Estándar muy pedido en prácticas |
| Control de versiones | **Git + GitHub** | Obligatorio en la industria |

---

## 5. Estructura del proyecto

```
notas-app/
├── client/                  # Frontend (React + Vite)
│   ├── index.html           # Único HTML de la SPA
│   ├── vite.config.js       # Config de Vite (incluye proxy al servidor)
│   ├── package.json
│   └── src/
│       ├── main.jsx         # Punto de entrada: monta React y el Router
│       ├── App.jsx          # Define las rutas (/login, /register, /notes)
│       ├── api/client.js    # Función fetch central (añade el token)
│       ├── context/AuthContext.jsx   # Guarda quién está logueado
│       ├── components/      # Piezas reutilizables (ProtectedRoute, NoteCard...)
│       ├── pages/           # Una por pantalla (LoginPage, RegisterPage, NotesPage)
│       └── styles/
├── server/                  # Backend
│   ├── src/
│   │   ├── index.js         # Arranque del servidor
│   │   ├── app.js           # Config de Express (middlewares, rutas)
│   │   ├── config/db.js     # Conexión a MySQL
│   │   ├── routes/          # Qué URL existe (auth.routes.js, notes.routes.js)
│   │   ├── controllers/     # Qué hace cada ruta (lógica)
│   │   └── middleware/auth.js  # Verifica el JWT
│   ├── .env                 # (NO se sube a Git)
│   ├── .env.example         # (SÍ se sube)
│   └── package.json
├── database/
│   └── schema.sql           # Script que crea las tablas
├── docs/
│   ├── estado.md            # En qué fase vas y qué sigue
│   ├── dudas.md             # Lo que no entiendas
│   └── aprendizajes.md      # Tus explicaciones por fase
├── AGENTS.md                # Reglas permanentes para OpenCode
├── opencode.json            # Config de OpenCode (memoria + permisos)
├── .gitignore
├── PLAN.md                  # Este archivo
└── README.md                # Cara del proyecto en GitHub
```

### La carpeta `docs/` (tu cuaderno de aprendizaje)
Son **dos archivos de texto** (Markdown) que *tú* escribes mientras avanzas. No son código. Sirven para que el proyecto te enseñe de verdad y para tener material en entrevistas.

**`docs/estado.md` — "dónde me quedé"**
Un archivo cortito para que cada sesión nueva de la IA sepa en qué punto estás:
```md
# Estado actual
- Fase actual: 3 — Registro de usuarios
- Hecho: Fases 0, 1 y 2 (servidor + conexión a MySQL)
- Siguiente paso: validar que el correo no exista antes del INSERT
- Decisiones tomadas: JWT en vez de sesiones; MySQL con mysql2
```

**`docs/dudas.md` — "lo que no entendí todavía"**
Cada vez que veas algo que no entiendas (un término, una línea de código), lo anotas aquí en vez de seguir de largo. Luego lo resuelves (con la IA, Google, tu profe) y **tachas o respondes**. Ejemplo:

```md
## Dudas abiertas
- [ ] ¿Qué es `req.params`? (Fase 6)
- [ ] ¿Por qué se usa `async/await` con la BD?

## Resueltas
- [x] ¿Qué es un middleware? → Función que corre entre la petición y la respuesta, ej. revisar el token.
```

**`docs/aprendizajes.md` — "lo que aprendí en cada fase, con mis palabras"**
Al terminar cada fase escribes 5 líneas explicando qué hiciste y por qué, **sin copiar de la IA**. Si no puedes escribirlo, significa que aún no lo entiendes y toca repasar (esa es la "regla de los 3 minutos"). Ejemplo:

```md
## Fase 3 — Registro
- Cuando alguien se registra, el servidor no guarda su clave: la pasa por bcrypt y guarda el hash.
- Hacer esto protege a los usuarios si me roban la base de datos.
- Aprendí que 409 significa "conflicto" y lo uso cuando el correo ya existe.
- Me costó: entender por qué bcrypt es `async`.
```
Es privado de aprendizaje, pero si lo dejas en el repo muestra a un reclutador que **piensas**, no solo copias.

**Por qué separar en `routes` / `controllers` / `middleware`:** cada archivo hace una sola cosa. Si algo falla, sabes dónde buscar. Esto se llama **separación de responsabilidades** y es lo que los reclutadores esperan ver.

---

## 6. Modelo de datos (base de datos)

```sql
CREATE DATABASE IF NOT EXISTS notas_app;
USE notas_app;

CREATE TABLE users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE notes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  user_id    INT NOT NULL,
  title      VARCHAR(150) NOT NULL,
  content    TEXT,
  position   INT DEFAULT 0,               -- para ordenar la lista
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
```

Puntos a entender:
- `UNIQUE` en email: la BD misma impide correos duplicados.
- `FOREIGN KEY ... ON DELETE CASCADE`: si se borra un usuario, se borran sus notas.
- `password_hash`: el nombre te recuerda que **no es** la contraseña.

---

## 7. Diseño de la API (el "contrato")

Se diseña **antes** de programar. Es el acuerdo entre cliente y servidor.

### Autenticación (rutas públicas)
| Método | Ruta | Body | Respuesta |
|---|---|---|---|
| POST | `/api/auth/register` | `{ email, password }` | `201` + usuario (sin hash) |
| POST | `/api/auth/login` | `{ email, password }` | `200` + `{ token }` |

### Notas (rutas **protegidas**: requieren `Authorization: Bearer <token>`)
| Método | Ruta | Body | Qué hace |
|---|---|---|---|
| GET | `/api/notes` | — | Lista **solo mis** notas |
| POST | `/api/notes` | `{ title, content }` | Crea una nota mía |
| PUT | `/api/notes/:id` | `{ title, content }` | Edita una nota mía |
| DELETE | `/api/notes/:id` | — | Borra una nota mía |

### 🔒 La regla de oro del requisito 3
El `user_id` **NUNCA** viene del cliente. Sale del token verificado. Y todas las consultas incluyen el dueño:

```sql
-- ✅ Correcto: si la nota es de otro, afecta 0 filas
DELETE FROM notes WHERE id = ? AND user_id = ?

-- ❌ Incorrecto: cualquiera borra la nota de cualquiera con solo cambiar el id
DELETE FROM notes WHERE id = ?
```
Este fallo se llama **IDOR** y es de los más comunes en apps reales. Saber explicarlo en una entrevista suma mucho.

---

## 8. Fases del proyecto

Cada fase tiene: **objetivo, por qué va en ese orden, tareas, "listo cuando…" y tu prueba de comprensión.**

### Fase 0 — Preparación y Git
**Por qué primero:** sin control de versiones, un error te puede costar horas; y el historial de commits es parte de tu portafolio.
- Instalar: Node.js (LTS, trae `npm`), MySQL 8, Git, VS Code, un cliente HTTP (Postman, Thunder Client o Bruno) y la extensión *React Developer Tools* del navegador.
- Crear el repo en GitHub (`notas-app`), clonarlo, crear `.gitignore` (`node_modules/`, `.env`).
- Crear la estructura de carpetas (sección 5) y subir el primer commit.
- Copiar este `PLAN.md` al repo.

**Listo cuando:** el repo está en GitHub con la estructura y `.gitignore`.
**Comprensión:** ¿Por qué no se sube `node_modules`? ¿Qué es un commit?

### Fase 1 — Servidor mínimo ("Hola mundo")
**Por qué:** entender qué es un servidor antes de añadirle complejidad.
- `npm init`, instalar `express`, `dotenv`, `cors`; `nodemon` como dev.
- Crear una ruta `GET /api/health` que responda `{ "status": "ok" }`.
- Probarla en el navegador y en Postman.

**Listo cuando:** abres `http://localhost:3000/api/health` y ves el JSON.
**Comprensión:** ¿Qué es un puerto y por qué no pueden haber dos programas en el mismo? ¿Qué es una ruta y un endpoint? ¿Qué hace `app.use(express.json())`?

### Fase 2 — Base de datos y conexión
**Por qué:** el servidor necesita dónde guardar cosas antes de tener usuarios.
- Ejecutar `schema.sql` en MySQL; inspeccionar las tablas con MySQL Workbench/DBeaver o la terminal.
- Instalar `mysql2`; crear `config/db.js` con un **pool** de conexiones leyendo del `.env`.
- Ruta de prueba que haga `SELECT 1`.

**Listo cuando:** el servidor arranca y confirma conexión a la BD.
**Comprensión:** ¿Qué es una llave primaria? ¿Y foránea? ¿Por qué usar `.env`?

### Fase 3 — Registro de usuarios
**Por qué:** sin usuarios no hay a quién pertenezcan las notas.
- Instalar `bcryptjs`. Ruta `POST /api/auth/register`: validar datos → verificar que el correo no exista → hashear → `INSERT`.
- Probar con Postman; **mirar la tabla** y confirmar que se guarda el hash, no la clave.
- Probar errores: correo repetido (`409`), campos vacíos (`400`).

**Listo cuando:** puedes registrar usuarios y ves hashes en la BD.
**Comprensión:** ¿Por qué hash y no cifrado? ¿Qué pasa si dos usuarios tienen la misma clave? (Mira sus hashes).

### Fase 4 — Login y JWT
**Por qué:** hay que poder probar quién eres antes de proteger nada.
- Instalar `jsonwebtoken`. Ruta `POST /api/auth/login`: buscar usuario → `bcrypt.compare` → firmar token (con expiración) → devolverlo.
- Mensaje de error genérico ("credenciales inválidas") para no revelar si el correo existe.
- Pegar tu token en [jwt.io](https://jwt.io) y observar su contenido.

**Listo cuando:** el login devuelve un token válido.
**Comprensión:** ¿Qué tiene dentro un JWT? ¿Quién puede leerlo? ¿Quién puede falsificarlo y por qué no?

### Fase 5 — Middleware de autenticación
**Por qué:** es la pieza que hace posible el requisito 3.
- Crear `middleware/auth.js`: lee `Authorization`, verifica el JWT, pone `req.userId`, o responde `401`.
- Crear una ruta protegida de prueba `GET /api/me`.

**Listo cuando:** `/api/me` responde `401` sin token y datos con token.
**Comprensión:** ¿Qué es un middleware? ¿Qué diferencia hay entre `401` y `403`?

### Fase 6 — CRUD de notas (backend)
**Por qué:** es el núcleo funcional. Se hace con Postman **antes** del frontend para aislar errores.
- Implementar GET / POST / PUT / DELETE de `/api/notes`, todas con middleware y `WHERE user_id = ?`.
- **Prueba de seguridad obligatoria:** crea 2 usuarios, 2 tokens. Con el token del usuario B intenta leer/editar/borrar la nota del usuario A. Debe fallar.

**Listo cuando:** el usuario A no puede tocar nada del B (y lo comprobaste tú).
**Comprensión:** Explica el IDOR con tus palabras.

### Fase 7 — Frontend base: React, Vite y React Router
**Por qué:** antes de conectar con la API hay que tener la "cáscara" de la SPA y entender cómo navega.
- Crear el proyecto: `npm create vite@latest client -- --template react`; luego `npm install react-router-dom`.
- Configurar el **proxy** en `vite.config.js` para que `/api` vaya a `localhost:3000`.
- Montar `BrowserRouter` en `main.jsx` y definir en `App.jsx` las rutas `/login`, `/register` y `/notes` con páginas vacías ("Aquí va el login").
- Navegar entre ellas con `<Link>` y comprobar que **la página no recarga** (fíjate en la pestaña *Network* del navegador).
- Crear la página de login/registro con formularios **controlados** (`useState`), todavía sin llamar a la API.

**Listo cuando:** puedes moverte entre `/login`, `/register` y `/notes` sin recargas.
**Comprensión:** ¿Qué es una SPA? ¿Qué diferencia hay entre `<a href>` y `<Link>`? ¿Qué es un componente? ¿Qué hace `useState`?

### Fase 8 — Frontend conectado: autenticación, rutas protegidas y notas
**Por qué:** ya que el backend funciona (probado con Postman), el frontend solo lo "consume". Si algo falla, sabes que el error está en el frontend.
Hazlo en este orden, con un commit por paso:
1. **`api/client.js`:** una función `request(ruta, opciones)` con `fetch` que agrega `Content-Type` y el header `Authorization` si hay token, y maneja errores (`401` → cerrar sesión).
2. **Login y registro reales:** al enviar el formulario llaman a `/api/auth/login` o `/register`; guardar el token (`localStorage`) y navegar a `/notes`.
3. **`AuthContext`:** un lugar central que dice "quién está logueado" y expone `login()` y `logout()`, para no pasar el token de componente en componente (*prop drilling*).
4. **`ProtectedRoute`:** si no hay sesión, redirige a `/login` con `<Navigate>`.
5. **`NotesPage`:** al cargar (`useEffect`) hace `GET /api/notes` y pinta la lista. Botón `+` crea un bloque; editar y eliminar con confirmación. Cada acción llama a su endpoint y luego actualiza el estado de React.
6. **Cerrar sesión:** borra el token y vuelve a `/login`.
7. React escapa el texto por defecto (no uses `dangerouslySetInnerHTML` con datos de usuarios).

**Listo cuando:** dos usuarios distintos, en dos navegadores, ven y editan solo sus notas. Recargar la página (F5) mantiene la sesión.
**Comprensión:** ¿Qué hace `fetch` y por qué es asíncrono? ¿Para qué sirve `useEffect`? ¿Por qué `ProtectedRoute` no es seguridad real? ¿Riesgo de guardar el token en `localStorage`? (Investiga XSS.)

### Fase 9 — Robustez y pulido
- Validaciones en servidor (y también en cliente por UX): formato de correo, clave mínima de 8 caracteres, límites de longitud.
- Manejo de errores centralizado y mensajes claros al usuario.
- Configurar `cors` bien (solo permitir el origen de tu frontend) y entender por qué el proxy de Vite ya no existe en producción.
- Estados de carga y vacío ("No tienes notas aún").
- Estilos CSS; que se vea bien en móvil.

### Fase 10 — Documentación y presentación
**Por qué:** un proyecto sin README es un proyecto invisible para el reclutador.
- `README.md` con: qué es, capturas/GIF, stack, **cómo correrlo local paso a paso**, endpoints, decisiones técnicas y aprendizajes.
- `.env.example` y `schema.sql` actualizados.
- Probar el README clonando el repo en otra carpeta y siguiendo tus propias instrucciones.
- Añadir descripción y *topics* al repo; fijarlo (pin) en tu perfil de GitHub.

### Fase 11 (opcional) — Tests y deploy
- Tests de las rutas con `jest` + `supertest`.
- Desplegar (Render/Railway para API+BD, Netlify/Vercel para el cliente). Muy valorado en una hoja de vida.

---

## 9. Flujo de trabajo con Git (como se hace en la industria)

```bash
git init
git remote add origin https://github.com/TU_USUARIO/notas-app.git
git branch -M main
git add .
git commit -m "chore: estructura inicial del proyecto"
git push -u origin main
```

**Ramas por funcionalidad** (no trabajes directo en `main`):
```bash
git checkout -b feature/registro-usuarios   # crea y entra a la rama
# ... programas, pruebas ...
git add .
git commit -m "feat: endpoint de registro con hash de contraseña"
git push -u origin feature/registro-usuarios
# En GitHub: abres un Pull Request y lo "mergeas" a main
```

**Mensajes de commit (convención):**
| Prefijo | Uso |
|---|---|
| `feat:` | Nueva funcionalidad |
| `fix:` | Corrección de error |
| `docs:` | Documentación |
| `refactor:` | Reorganizar sin cambiar comportamiento |
| `chore:` | Configuración, dependencias |

**Nunca subir:** `.env`, `node_modules/`, contraseñas, tokens. Si subes un secreto por accidente, **cámbialo**, no basta con borrar el archivo (queda en el historial).

`.gitignore` mínimo:
```
node_modules/
.env
.DS_Store
```

---

## 10. Cómo pensar y planear como programador moderno

1. **Entender el problema** → requisitos claros (sección 1).
2. **Diseñar antes de codear** → modelo de datos (sección 6) y contrato de API (sección 7).
3. **Construir en rebanadas verticales finas** → una función completa y pequeña (ruta + BD + prueba) en vez de "todo el backend y luego todo el frontend".
4. **Probar cada pieza apenas existe** (Postman antes que frontend).
5. **Commits pequeños y frecuentes.**
6. **Leer los errores:** el mensaje de error y el *stack trace* casi siempre dicen el archivo y la línea.
7. **Documentar mientras avanzas**, no al final.
8. **Pensar en seguridad desde el diseño**, no como parche.

---

## 11. Cómo usar la IA (OpenCode) para APRENDER y no solo copiar

### Plantilla de prompt por fase
Como las reglas ya viven en `AGENTS.md`, tus prompts pueden ser cortos:
```
Vamos con la FASE 3 (registro de usuarios).
Ya creé el archivo server/src/controllers/auth.controller.js (vacío) y ya instalé bcryptjs.
Explícame primero el plan y luego dame el código.
```
Para revisar lo que escribiste tú:
```
Escribí esto en auth.controller.js. Revísalo en modo revisión:
no me lo reescribas, dime qué está mal y por qué.
```

### Hábitos que te hacen aprender de verdad
- **Pídele que te explique, luego tú reescribes** una parte con tus palabras o a mano.
- **Rompe cosas a propósito:** quita el middleware, cambia un nombre, mira qué error sale y por qué.
- **Pide revisión, no solo generación:** "Revisa mi código y dime qué falla de seguridad".
- **Modo profesor:** "Explícame esto como si nunca hubiera visto Express".
- **Al final de cada fase** escribe en `docs/aprendizajes.md` 5 líneas explicando lo que hiciste. Eso es oro para una entrevista.

### Mini-banco de preguntas de entrevista que deberías poder responder al terminar
1. ¿Qué pasa desde que pulso "Guardar" hasta que aparece la nota?
2. ¿Por qué hashear contraseñas? ¿Qué es un salt?
3. ¿Diferencia entre autenticación y autorización?
4. ¿Qué es un JWT y qué riesgos tiene?
5. ¿Cómo garantizas que un usuario no vea notas ajenas?
6. ¿Qué es SQL injection y cómo lo evitas?
7. ¿Qué hace un middleware?
8. ¿Para qué sirve `.env` y por qué no se sube?
9. ¿Qué significan los códigos 200, 201, 400, 401, 403, 404?
10. ¿Por qué el servidor valida aunque el frontend ya valide?
11. ¿Qué es una API y qué es un endpoint?
12. ¿Qué es un puerto? ¿Por qué el frontend y el backend usan puertos distintos?
13. ¿Qué es una SPA y en qué se diferencia de una web tradicional?
14. ¿Diferencia entre las rutas de Express y las de React Router?
15. ¿Por qué una `ProtectedRoute` no basta como seguridad?

---

## 12. Configurar OpenCode: memoria permanente y reparto de trabajo

### Primero, una verdad incómoda: la IA no "recuerda"
Cada sesión nueva de OpenCode empieza **en blanco**. No hay memoria entre sesiones. Lo que sí puedes hacer es que **al arrancar cada sesión se carguen automáticamente unos archivos** en su contexto. Eso es lo que logramos con dos cosas:

1. **`AGENTS.md`** (en la raíz del repo): reglas que OpenCode carga siempre. Es su "manual de instrucciones".
2. **`opencode.json`** con el campo `instructions`: lista de archivos adicionales (puede usar comodines como `docs/*.md`) que se cargan en cada sesión.

> Por eso `docs/estado.md` es tan importante: es la "memoria" que *tú* mantienes al día y que la IA lee al empezar.

### `opencode.json` (raíz del proyecto)
```json
{
  "$schema": "https://opencode.ai/config.json",
  "instructions": ["docs/*.md"],
  "permission": {
    "*": "ask",
    "bash": {
      "*": "deny",
      "git status*": "allow",
      "git diff*": "allow",
      "git log*": "allow"
    },
    "edit": "ask",
    "read": {
      "*": "allow",
      "*.env": "deny",
      "*.env.*": "deny",
      "*.env.example": "allow"
    }
  }
}
```

Qué hace cada parte:
- **`instructions: ["docs/*.md"]`** → en cada sesión se cargan `estado.md`, `dudas.md` y `aprendizajes.md`. Así "recuerda".
- **`bash: deny`** → **la IA no puede ejecutar comandos** (ni `npm install`, ni `mkdir`, ni `rm`). Solo se le permiten `git status/diff/log` para que pueda *mirar* qué cambiaste al revisar.
- **`edit: ask`** → cada vez que quiera modificar un archivo, **te muestra el cambio y esperas tu aprobación**. Te obliga a leer el código antes de aceptarlo (justo lo que necesitas).
- **`read ... .env: deny`** → no puede leer tus secretos.

> ⚠️ **Límite honesto de la configuración:** la herramienta `edit` también puede *crear* archivos nuevos y no hay un permiso que diga "solo editar los existentes". Esa parte la cubren dos cosas: la regla en `AGENTS.md` (abajo) y **tú revisando cada aprobación**. Si ves que propone crear un archivo que tú no creaste, recházalo.
> Los nombres de permisos pueden cambiar entre versiones: ante la duda revisa opencode.ai/docs (secciones *Rules* y *Permissions*).

### `AGENTS.md` (raíz del proyecto)
Copia y pega esto (ajústalo a tu gusto). Ojo: **no uses el comando `/init`** encima, porque generaría uno automático y pisaría este.

```md
# Reglas del proyecto: App de Notas (Node + Express + MySQL + React)

## Rol
Eres un tutor y revisor de código. Tu trabajo es SOLO escribir y revisar CÓDIGO.
El objetivo del proyecto es que el estudiante ENTIENDA, no solo que funcione.

## Lo que NO haces (lo hace el estudiante)
- No ejecutes comandos de terminal (npm, git, mkdir, etc.).
- No instales dependencias ni crees carpetas.
- No crees archivos nuevos por tu cuenta: el estudiante crea los archivos
  (aunque estén vacíos) y tú SOLO los llenas/modificas.
- Cuando se necesite un comando o un archivo nuevo, dime exactamente cuál
  ("Ejecuta tú: `npm install bcryptjs`" / "Crea el archivo `server/src/middleware/auth.js`")
  y explica en 1-2 líneas qué hace y por qué hace falta.

## Al iniciar cada sesión
1. Lee docs/estado.md, docs/dudas.md y docs/aprendizajes.md.
2. Lee de PLAN.md SOLO la fase actual indicada en estado.md (no todo el archivo).
3. Confirma en una línea en qué fase estamos.

## Cómo trabajas
- Una fase a la vez. No adelantes funcionalidades de fases futuras.
- Antes de escribir código, explica en pocas líneas qué vas a hacer y por qué.
- Código con comentarios en español en las partes no obvias.
- No agregues librerías fuera de PLAN.md sin preguntar.
- Al terminar: (1) cómo probarlo, (2) 3 preguntas para comprobar que lo entendí,
  (3) recuérdame actualizar docs/estado.md y docs/aprendizajes.md.
- Si menciono un término que no entiendo, explícalo con una analogía y un ejemplo corto.

## Modo revisión (cuando yo escribo el código)
- Primero señala los problemas con pistas; no reescribas todo de golpe.
- Clasifica los hallazgos: error / seguridad / buena práctica / estilo.
- Explica POR QUÉ es un problema, no solo cómo arreglarlo.
- Cuando propongas el arreglo, muéstralo como cambio mínimo.

## Reglas de seguridad innegociables
- El user_id sale SIEMPRE del token verificado, nunca del body ni de la URL.
- Toda consulta sobre notas incluye `AND user_id = ?`.
- Consultas SQL siempre parametrizadas (placeholders `?`), nunca concatenadas.
- Contraseñas siempre con bcrypt; nunca en texto plano ni en logs.
- Nunca leas ni muestres el contenido de .env.
- Los permisos se verifican en el servidor; el frontend es solo UX.

## Stack
Backend: Node.js, Express, mysql2, bcryptjs, jsonwebtoken, dotenv, cors.
Frontend: React + Vite + React Router (SPA), fetch nativo.
BD: MySQL 8.
```

### Flujo de una sesión de trabajo (ritual)
1. **Tú** abres OpenCode en la raíz del repo → se cargan `AGENTS.md` y `docs/*.md`.
2. Le dices: *"Empecemos la Fase 3"*. Te confirma la fase y te explica el plan.
3. Te dice qué **archivos crear y qué comandos correr** → **tú** los haces.
4. Te propone el código → **lees el diff** y apruebas o rechazas.
5. Tú pruebas (Postman / navegador) y respondes sus 3 preguntas.
6. **Tú** actualizas `estado.md` y `aprendizajes.md`, y haces el commit con `git`.
7. Si la sesión se alarga mucho, empieza una nueva: la memoria vive en `docs/`, no en el chat.

---

## 13. Backlog de ideas futuras (v2+)

- [ ] Editor con formato (negrita, listas, checklists)
- [ ] Reordenar bloques con drag & drop (usa la columna `position`)
- [ ] Búsqueda de notas
- [ ] Etiquetas / carpetas
- [ ] Papelera (borrado lógico con `deleted_at`)
- [ ] Refresh tokens y cerrar sesión en todos los dispositivos
- [ ] Migrar a TypeScript
- [ ] Compartir una nota con otro usuario (permisos de lectura/edición)
- [ ] Docker para levantar todo con un comando
- [ ] Tests automatizados y CI con GitHub Actions

---

## 14. Checklist final de portafolio

- [ ] Repo público con commits limpios y ramas/PRs
- [ ] README con capturas, instrucciones y decisiones técnicas
- [ ] `.env.example` y `schema.sql` incluidos
- [ ] Ningún secreto en el historial
- [ ] Probado desde cero siguiendo el README
- [ ] Puedo explicar **cada archivo** del proyecto sin mirar
- [ ] (Opcional) Desplegado con enlace en el README

---

## 15. Recursos para consultar cuando te trabes

- MDN Web Docs (HTTP, `fetch`, JavaScript): developer.mozilla.org
- Documentación de Express: expressjs.com
- Documentación de MySQL: dev.mysql.com/doc
- Git, guía visual: learngitbranching.js.org
- Decodificar JWT: jwt.io
- OWASP Top 10 (seguridad web): owasp.org/www-project-top-ten
