// auth.controller.js: lógica de autenticación (registro y login).
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import pool from "../config/db.js";
import { loginSchema, parseBody, registerSchema } from "../schemas.js";

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    // 1. Validar el body con Zod. Si falla, ya viene el mensaje en español.
    const { error, data } = parseBody(registerSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    // 2. El email ya viene sin espacios y en minúsculas.
    const { email, password } = data;

    // 3. Verificar que el email no esté registrado.
    const [existing] = await pool.query(
      "SELECT id FROM users WHERE email = ?",
      [email],
    );

    if (existing.length > 0) {
      console.log("Intento de registro con email duplicado");
      return res.status(409).json({ error: "El email ya está registrado" });
    }

    // 4. Hashear la contraseña (nunca se guarda en texto plano).
    const passwordHash = await bcrypt.hash(password, 10);

    // 5. Crear el usuario y su carpeta por defecto en la MISMA transacción:
    //    si una de las dos INSERT falla, no queda un usuario sin carpeta.
    const connection = await pool.getConnection();
    let userId;

    try {
      await connection.beginTransaction();

      const [result] = await connection.query(
        "INSERT INTO users (email, password_hash) VALUES (?, ?)",
        [email, passwordHash],
      );

      userId = result.insertId;

      // "Unsorted" es la carpeta que no se puede borrar: siempre hay
      // un sitio donde crear notas.
      await connection.query(
        "INSERT INTO folders (user_id, name, is_default) VALUES (?, 'Unsorted', 1)",
        [userId],
      );

      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }

    // 6. Responder sin el hash.
    res.status(201).json({
      id: userId,
      email,
    });
  } catch (error) {
    // Un fallo inesperado lo responde el manejador de errores de app.js.
    next(error);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    // 1. Validar el body. En login solo se exige que los dos campos lleguen.
    const { error, data } = parseBody(loginSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    const { email, password } = data;

    // 2. Buscar el usuario. Traemos el hash porque hay que compararlo.
    const [rows] = await pool.query(
      "SELECT id, email, password_hash FROM users WHERE email = ?",
      [email],
    );

    const user = rows[0];

    // 3. Comparar la contraseña escrita con el hash guardado.
    const passwordOk = user
      ? await bcrypt.compare(password, user.password_hash)
      : false;

    // 4. Mismo mensaje para los dos casos: no revelamos si el email existe.
    if (!user || !passwordOk) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    // 5. Firmar el token con el id del usuario.
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || "1h",
    });

    // 6. Devolver el token. El hash NO se devuelve nunca.
    console.log("Usuario logueado:", user.id);
    res.json({
      token,
      user: { id: user.id, email: user.email },
    });
  } catch (error) {
    next(error);
  }
}
