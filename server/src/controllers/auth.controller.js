// auth.controller.js: lógica de autenticación (registro y login).
import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import jwt from "jsonwebtoken";

// POST /api/auth/register
export async function register(req, res) {
  try {
    // 1. Sacar los datos del body (gracias a express.json()).
    const { email, password } = req.body || {};

    // 2. Validar que lleguen ambos campos.
    // 2.5 Validar que lleguen ambos campos Y que sean texto.
    if (typeof email !== "string" || typeof password !== "string") {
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

// POST /api/auth/login
export async function login(req, res) {
  try {
    // 1. Sacar los datos del body.
    const { email, password } = req.body || {};

    // 2. Validar que lleguen ambos campos.
    if (typeof email !== "string" || typeof password !== "string") {
      return res
        .status(400)
        .json({ error: "Email y contraseña son obligatorios" });
    }

    // 3. Buscar el usuario. Traemos el hash porque hay que compararlo.
    const [rows] = await pool.query(
      "SELECT id, email, password_hash FROM users WHERE email = ?",
      [email],
    );

    const user = rows[0];

    // 4. Comparar la contraseña escrita con el hash guardado.
    //    Si el usuario no existe, no comparamos: passwordOk queda en false.
    const passwordOk = user
      ? await bcrypt.compare(password, user.password_hash)
      : false;

    // 5. Mismo mensaje para los dos casos: no revelamos si el email existe.
    if (!user || !passwordOk) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // 6. Firmar el token con el id del usuario.
    const token = jwt.sign(
      { userId: user.id }, // lo que viaja dentro del token
      process.env.JWT_SECRET, // la firma (secreta, nunca sale del servidor)
      { expiresIn: process.env.JWT_EXPIRES_IN || "1h" },
    );

    // 7. Devolver el token. El hash NO se devuelve nunca.
    console.log("Usuario logueado:", user.email); // para verlo en la terminal
    res.json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    console.error("Error en login:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}
