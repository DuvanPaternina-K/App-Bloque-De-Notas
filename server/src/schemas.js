// schemas.js: esquemas de Zod con las reglas de entrada de la API.
import { z } from "zod";

// Email: texto, sin espacios, en minúsculas y con formato válido.
const emailSchema = z
  .string({ error: "El email es obligatorio" })
  .transform((value) => value.trim().toLowerCase())
  .pipe(
    z
      .email({ error: "El email no es válido" })
      .max(255, "El email no puede superar 255 caracteres"),
  );

// Contraseña de registro: mínimo 8 caracteres y máximo 72 bytes (bcrypt).
const passwordSchema = z
  .string({ error: "La contraseña es obligatoria" })
  .min(8, "La contraseña debe tener al menos 8 caracteres")
  .refine(
    (value) => Buffer.byteLength(value, "utf8") <= 72,
    "La contraseña es demasiado larga (máximo 72 bytes)",
  );

export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

// En el login solo importa que lleguen los dos campos: si no coinciden, es 401.
export const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ error: "La contraseña es obligatoria" })
    .min(1, "La contraseña es obligatoria"),
});

// Notas: título obligatorio y contenido opcional.
export const noteSchema = z.object({
  title: z
    .string({ error: "El título es obligatorio" })
    .trim()
    .min(1, "El título es obligatorio")
    .max(150, "El título no puede superar 150 caracteres"),
  content: z
    .string({ error: "El contenido debe ser texto" })
    .max(10000, "El contenido no puede superar 10.000 caracteres")
    .optional()
    .default(""),
});

// Valida un body y devuelve { data } o { error } con el primer mensaje.
export function parseBody(schema, body) {
  const result = schema.safeParse(body);

  if (!result.success) {
    return { error: result.error.issues[0].message };
  }

  return { data: result.data };
}

// Carpetas: el nombre es obligatorio y único dentro de las del usuario.
export const folderSchema = z.object({
  name: z
    .string({ error: "Folder name is required" })
    .trim()
    .min(1, "Folder name is required")
    .max(100, "Folder name cannot exceed 100 characters"),
});

// Express entrega los parámetros de la URL como texto ("12", "abc").
// Devuelve un entero positivo o null para que el controlador responda 404.
export function parseIdParam(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}