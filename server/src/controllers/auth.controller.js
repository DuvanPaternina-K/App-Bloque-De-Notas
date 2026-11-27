// auth.controller.js: lógica de autenticación (registro y login).
import bcrypt from "bcryptjs";
import pool from "../config/db.js";

// POST /api/auth/register
export async function register(req, res) {
  try {
    // 1. Sacar los datos del body (gracias a express.json()).
    const { email, password } = req.body;

    // 2. Validar que lleguen ambos campos.
    if (!email || !password) {
      return res
        .status(400)
        .json({ error: "Email y contraseña son obligatorios" });
    }

    // 3. Validar formato de email (simple).
    if (!email.includes("@")) {
      return res.status(400).json({ error: "El email no es válido" });
    }

    // 4. Validar longitud mínima de la contraseña.
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: "La contraseña debe tener al menos 8 caracteres" });
    }

    // 5. Verificar que el email no esté registrado.
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );
    if (existing.length > 0) {
      console.log("Intento de registro con email duplicado:", email); // para verlo en la terminal
      return res.status(409).json({ error: "El email ya está registrado" });
    }

    // 6. Hashear la contraseña (nunca se guarda en texto plano).
    const passwordHash = await bcrypt.hash(password, 10);

    // 7. Insertar el usuario en la base de datos.
    const [result] = await pool.query(
      "INSERT INTO users (email, password_hash) VALUES (?, ?)",
      [email, passwordHash],
    );

    // 8. Responder sin el hash.
    res.status(201).json({
      id: result.insertId,
      email,
    });
  } catch (error) {
    console.error("Error en register:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}
