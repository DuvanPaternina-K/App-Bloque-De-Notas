// app.js: aquí se CONFIGURA Express (middlewares y rutas).
// No abre ningún puerto; de eso se encarga index.js.
import express from "express";
import cors from "cors";
import pool from "./config/db.js";
import authRoutes from "./routes/auth.routes.js";
import notesRoutes from "./routes/notes.routes.js";
import { requireAuth } from "./middleware/auth.js";

const app = express();

// Permite que el navegador llame a esta API desde otro origen
// (ej. el frontend en localhost:5173). Lo entenderás en la Fase 7.
app.use(cors());

// Lee el body de las peticiones que vienen en JSON y lo deja en req.body.
// Sin esta línea, en un POST req.body sería undefined.
app.use(express.json());

// Ruta de salud: sirve para comprobar que el servidor está vivo.
// GET http://localhost:3000/api/health
app.get("/api/health", (req, res) => {
  // req = lo que llega (petición). res = lo que devolvemos (respuesta).
  res.json({ status: "ok" });
});

// Ruta de prueba de la base de datos: hace SELECT 1.
// Si responde, la conexión a MySQL funciona.
// GET http://localhost:3000/api/db-test
app.get("/api/db-test", async (req, res) => {
  try {
    // pool.query devuelve [filas, columnas]. Solo nos interesan las filas.
    const [rows] = await pool.query("SELECT 1 AS ok");
    res.json({ db: "conectada", result: rows[0] });
  } catch (error) {
    console.error("Error de conexión a MySQL:", error.message);
    res.status(500).json({ db: "error", mensaje: error.message });
  }
});

// Monta todas las rutas de auth bajo /api/auth
app.use("/api/auth", authRoutes);

// Ruta protegida de prueba: solo responde si el token es válido.
// GET http://localhost:3000/api/me
app.get("/api/me", requireAuth, (req, res) => {
  // req.userId lo puso el middleware, no el cliente.
  res.json({ userId: req.userId });
});

// Todas las rutas de notas pasan primero por requireAuth.
// GET, POST, PUT y DELETE quedan protegidos con una sola línea.
app.use("/api/notes", requireAuth, notesRoutes);

// Exportamos la app configurada para que index.js la arranque.
// (Más adelante los tests también la importarán sin abrir un puerto.)
export default app;
