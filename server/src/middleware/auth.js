// middleware/auth.js: guardia que comprueba el JWT antes de dejar pasar.
import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
  // 1. Leer la cabecera donde el cliente manda el token.
  const header = req.headers.authorization;

  if (!header) {
    return res.status(401).json({ error: "Token no proporcionado" });
  }

  // 2. La cabecera llega como "Bearer eyJhbGci...".
  //    Separamos por el espacio para quedarnos solo con el token.
  const [scheme, token] = header.split(" ");

  if (scheme !== "Bearer" || !token) {
    return res.status(401).json({ error: "Formato de token inválido" });
  }

  // 3. Verificar la firma y la expiración.
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Guardar el id en la petición para que la ruta lo use.
    req.userId = payload.userId;

    // 5. Dejar pasar a la ruta.
    next();
  } catch (error) {
    // Token manipulado, firmado con otro secreto o caducado.
    return res.status(401).json({ error: "Token inválido o expirado" });
  }
}