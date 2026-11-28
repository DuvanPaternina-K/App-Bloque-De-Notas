// notes.controller.js: lógica del CRUD de notas.
// Todas las consultas llevan user_id para que cada uno solo vea lo suyo.
import pool from "../config/db.js";

// GET /api/notes → lista solo las notas del usuario del token
export async function listNotes(req, res) {
  try {
    const [rows] = await pool.query(
      "SELECT id, title, content, position, created_at, updated_at FROM notes WHERE user_id = ? ORDER BY position ASC, created_at DESC",
      [req.userId],
    );

    res.json(rows);
  } catch (error) {
    console.error("Error en listNotes:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}

// POST /api/notes → crea una nota del usuario del token
export async function createNote(req, res) {
  try {
    const { title, content } = req.body || {};

    // El título es obligatorio y debe ser texto (en la BD es NOT NULL).
    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "El título es obligatorio" });
    }

    // El contenido es opcional, pero si viene debe ser texto.
    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({ error: "El contenido debe ser texto" });
    }

    const [result] = await pool.query(
      "INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)",
      [req.userId, title.trim(), content || ""],
    );

    res.status(201).json({
      id: result.insertId,
      title: title.trim(),
      content: content || "",
    });
  } catch (error) {
    console.error("Error en createNote:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}

// PUT /api/notes/:id → edita una nota mía
export async function updateNote(req, res) {
  try {
    const noteId = Number(req.params.id);

    // Si el id no es un entero positivo (ej. "abc"), no consultamos la BD.
    if (!Number.isInteger(noteId) || noteId <= 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    const { title, content } = req.body || {};

    if (typeof title !== "string" || title.trim() === "") {
      return res.status(400).json({ error: "El título es obligatorio" });
    }

    if (content !== undefined && typeof content !== "string") {
      return res.status(400).json({ error: "El contenido debe ser texto" });
    }

    // 1. Comprobar que la nota existe Y es del usuario del token.
    const [rows] = await pool.query(
      "SELECT id FROM notes WHERE id = ? AND user_id = ?",
      [noteId, req.userId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Nota no encontrada" });
    }

    // 2. Actualizar. El WHERE repite el dueño por seguridad.
    await pool.query(
      "UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?",
      [title.trim(), content || "", noteId, req.userId],
    );

    res.json({
      id: Number(noteId),
      title: title.trim(),
      content: content || "",
    });
  } catch (error) {
    console.error("Error en updateNote:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}

// DELETE /api/notes/:id → borra una nota mía
export async function deleteNote(req, res) {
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
    console.error("Error en deleteNote:", error.message);
    res.status(500).json({ error: "Error del servidor" });
  }
}
