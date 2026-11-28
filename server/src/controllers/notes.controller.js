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
    const { title, content } = req.body;

    // El título es obligatorio (en la BD es NOT NULL).
    if (!title || title.trim() === "") {
      return res.status(400).json({ error: "El título es obligatorio" });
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