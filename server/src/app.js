// app.js: aquí se CONFIGURA Express (middlewares y rutas).
// No abre ningún puerto; de eso se encarga index.js.
import express from "express";
import cors from "cors";
import pool from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import notesRoutes from "./routes/notes.routes.js";
import foldersRoutes from "./routes/folders.routes.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

// ------------- CORS -------------
// Solo estos orígenes pueden llamar a la API desde un navegador.
// CLIENT_ORIGIN puede tener varios separados por coma.
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim());

app.use(
  cors({
    origin(origin, callback) {
      // Sin cabecera Origin (Postman, curl, servidor a servidor) se permite.
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Origen no permitido por CORS"));
    },
  }),
);

// Lee el body JSON. 64 kb: 10.000 caracteres en UTF-8 pueden ocupar 40 kb.
app.use(express.json({ limit: "64kb" }));

// Ruta de salud: sirve para comprobar que el servidor está vivo.
// GET http://localhost:3000/api/health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Ruta de prueba de la base de datos: hace SELECT 1.
// GET http://localhost:3000/api/db-test
app.get("/api/db-test", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ db: "conectada", result: rows[0] });
  } catch (error) {
    console.error("Error de conexión a MySQL:", error.message);
    res
      .status(500)
      .json({ db: "error", mensaje: "No se pudo conectar con la base de datos" });
  }
});

// Monta todas las rutas de auth bajo /api/auth
app.use("/api/auth", authRoutes);

// Ruta protegida de prueba: solo responde si el token es válido.
// GET http://localhost:3000/api/me
app.get("/api/me", requireAuth, (req, res) => {
  res.json({ userId: req.userId });
});

// Todas las rutas de carpetas pasan primero por requireAuth.
app.use("/api/folders", requireAuth, foldersRoutes);

// Todas las rutas de notas pasan primero por requireAuth.
app.use("/api/notes", requireAuth, notesRoutes);

// ------------- 404 -------------
// Cualquier ruta que no exista responde JSON, no HTML.
app.use((req, res) => {
  res.status(404).json({ error: "Ruta no encontrada" });
});

// ------------- Errores -------------
// Cuatro argumentos: así Express sabe que es un manejador de errores.
app.use((error, req, res, next) => {
  // JSON mal escrito en el body.
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ error: "El body no es un JSON válido" });
  }

  // Body más grande que el límite de express.json().
  if (error.type === "entity.too.large") {
    return res.status(413).json({ error: "El body es demasiado grande" });
  }

  // El error que lanzamos desde cors().
  if (error.message === "Origen no permitido por CORS") {
    return res.status(403).json({ error: "Origen no permitido" });
  }

  console.error("Error no controlado:", error);
  return res.status(500).json({ error: "Error del servidor" });
});

export default app;