// index.js: punto de entrada. Carga el .env y pone a escuchar la app.
import "dotenv/config"; // lee server/.env y lo deja en process.env

import app from "./app.js";

// process.env.DB_PORT viene del .env. Si no existe (o está vacío), usamos 3000.
const PORT = process.env.DB_PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
