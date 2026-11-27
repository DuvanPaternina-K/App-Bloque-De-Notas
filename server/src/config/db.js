// db.js: conexión a MySQL usando un pool de conexiones.
// Un pool mantiene varias conexiones abiertas y las reutiliza,
// en vez de abrir y cerrar una por cada consulta (eso es lento).
import mysql from "mysql2/promise";

// Creamos el pool leyendo la configuración del .env.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true, // si todas están ocupadas, espera en vez de fallar
  connectionLimit: 10, // máximo de conexiones abiertas al mismo tiempo
  queueLimit: 0, // 0 = sin límite de peticiones en cola
});

export default pool;
