// app.js: aquí se CONFIGURA Express (middlewares y rutas).
// No abre ningún puerto; de eso se encarga index.js.
const express = require("express");
const cors = require("cors");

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

// Exportamos la app configurada para que index.js la arranque.
// (Más adelante los tests también la importarán sin abrir un puerto.)
module.exports = app;
