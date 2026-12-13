// notes.controller.js: lógica del CRUD de notas.
// Todas las consultas llevan user_id para que cada uno solo vea lo suyo.
import pool from "../config/db.js";
import { noteSchema, parseBody } from "../schemas.js";

// GET /api/notes → lista solo las notas del usuario del token
export async function listNotes(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, content, position, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY position ASC, created_at DESC",
      [req.userId],
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
}

// POST /api/notes → crea una nota del usuario del token
export async function createNote(req, res, next) {
  try {
    // 1. Validar con Zod: título obligatorio (máx. 150) y contenido opcional (máx. 10.000).
    const { error, data } = parseBody(noteSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    // 2. Insertar. data.title ya viene sin espacios y data.content es siempre texto.
    const [result] = await pool.query(
      "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
      [req.userId, data.title, data.content],
    );

    res.status(201).json({
      id: result.insertId,
      title: data.title,
      content: data.content,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/notes/:id → edita una nota mía
export async function updateNote(req, res, next) {
  try {
    // 1. Validar el id de la URL.
    const noteId = Number(req.params.id);

    if (!Number.isInteger(noteId) || noteId <= 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    // 2. Validar el body.
    const { error, data } = parseBody(noteSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    // 3. Comprobar que la nota existe Y es del usuario del token.
    const [rows] = await pool.query(
      "SELECT id FROM notes WHERE id = ? AND user_id = ?",
      [noteId, req.userId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    // 4. Actualizar. El WHERE repite el dueño por seguridad.
    await pool.query(
      "UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
      [data.title, data.content, noteId, req.userId],
    );

    res.json({
      id: noteId,
      title: data.title,
      content: data.content,
    });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/notes/:id → borra una nota mía
export async function deleteNote(req, res, next) {
  try {
    const noteId = Number(req.params.id);

    if (!Number.isInteger(noteId) || noteId <= 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    const [result] = await pool.query(
      "DELETE FROM notes WHERE id = ? AND user_id = ?",
      [noteId, req.userId],
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}