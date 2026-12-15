// folders.controller.js: CRUD de carpetas.
// Todas las consultas filtran por user_id: cada uno solo toca lo suyo.
import pool from "../config/db.js";
import { folderSchema, parseBody, parseIdParam } from "../schemas.js";

// GET /api/folders → mis carpetas con cuántas notas y etiquetas tiene cada una
export async function listFolders(req, res, next) {
  try {
    // Las subconsultas cuentan sin duplicar filas (un JOIN con GROUP BY
    // contaría mal si algún día se unen notas y etiquetas a la vez).
    const [rows] = await pool.query(
      `SELECT f.id, f.name, f.is_default, f.created_at,
              (SELECT COUNT(*) FROM notes n WHERE n.folder_id = f.id) AS note_count,
              (SELECT COUNT(*) FROM tags t WHERE t.folder_id = f.id) AS tag_count
       FROM folders f
       WHERE f.user_id = ?
       ORDER BY f.is_default DESC, f.name ASC`,
      [req.userId],
    );

    res.json(rows);
  } catch (error) {
    next(error);
  }
}

// POST /api/folders → crea una carpeta mía
export async function createFolder(req, res, next) {
  try {
    const { error, data } = parseBody(folderSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    // UNIQUE(user_id, name) también lo impediría, pero así respondemos 409
    // con un mensaje claro en vez de un error de MySQL.
    const [existing] = await pool.query(
      "SELECT id FROM folders WHERE user_id = ? AND name = ?",
      [req.userId, data.name],
    );

    if (existing.length > 0) {
      return res
        .status(409)
        .json({ error: "You already have a folder with that name" });
    }

    const [result] = await pool.query(
      "INSERT INTO folders (user_id, name) VALUES (?, ?)",
      [req.userId, data.name],
    );

    res.status(201).json({
      id: result.insertId,
      name: data.name,
      is_default: 0,
      note_count: 0,
      tag_count: 0,
    });
  } catch (error) {
    next(error);
  }
}

// PUT /api/folders/:id → renombra una carpeta mía
export async function updateFolder(req, res, next) {
  try {
    const folderId = parseIdParam(req.params.id);

    if (!folderId) {
      return res.status(404).json({ error: "Folder not found" });
    }

    const { error, data } = parseBody(folderSchema, req.body ?? {});

    if (error) {
      return res.status(400).json({ error });
    }

    // 1. ¿Existe y es mía?
    const [rows] = await pool.query(
      "SELECT id FROM folders WHERE id = ? AND user_id = ?",
      [folderId, req.userId],
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Folder not found" });
    }

    // 2. ¿Choca con el nombre de otra carpeta mía?
    const [duplicate] = await pool.query(
      "SELECT id FROM folders WHERE user_id = ? AND name = ? AND id <> ?",
      [req.userId, data.name, folderId],
    );

    if (duplicate.length > 0) {
      return res
        .status(409)
        .json({ error: "You already have a folder with that name" });
    }

    await pool.query(
      "UPDATE folders SET name = ? WHERE id = ? AND user_id = ?",
      [data.name, folderId, req.userId],
    );

    res.json({ id: folderId, name: data.name });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/folders/:id → borra una carpeta mía
//   - Sin query: se borran también sus notas y etiquetas (ON DELETE CASCADE).
//   - Con ?transferTo=5: primero mueve sus notas a la carpeta 5 y luego la borra.
export async function deleteFolder(req, res, next) {
  try {
    const folderId = parseIdParam(req.params.id);

    if (!folderId) {
      return res.status(404).json({ error: "Folder not found" });
    }

    const [rows] = await pool.query(
      "SELECT id, is_default FROM folders WHERE id = ? AND user_id = ?",
      [folderId, req.userId],
    );

    const folder = rows[0];

    if (!folder) {
      return res.status(404).json({ error: "Folder not found" });
    }

    // La carpeta por defecto no se borra: siempre tiene que haber
    // una carpeta donde crear notas.
    if (folder.is_default) {
      return res
        .status(409)
        .json({ error: "The default folder cannot be deleted" });
    }

    const transferTo = req.query.transferTo;

    // ---------- Con traslado de notas ----------
    if (transferTo !== undefined) {
      const targetId = parseIdParam(transferTo);

      if (!targetId || targetId === folderId) {
        return res.status(400).json({ error: "Invalid target folder" });
      }

      const [target] = await pool.query(
        "SELECT id FROM folders WHERE id = ? AND user_id = ?",
        [targetId, req.userId],
      );

      if (target.length === 0) {
        return res.status(404).json({ error: "Target folder not found" });
      }

      // Dos escrituras que van juntas: o se mueven las notas y se borra,
      // o no pasa ninguna de las dos. Para eso está la transacción.
      const connection = await pool.getConnection();

      try {
        await connection.beginTransaction();

        await connection.query(
          "UPDATE notes SET folder_id = ? WHERE folder_id = ? AND user_id = ?",
          [targetId, folderId, req.userId],
        );

        await connection.query(
          "DELETE FROM folders WHERE id = ? AND user_id = ?",
          [folderId, req.userId],
        );

        await connection.commit();
      } catch (error) {
        await connection.rollback();
        throw error;
      } finally {
        connection.release();
      }

      return res.status(204).send();
    }

    // ---------- Sin traslado: cascada ----------
    await pool.query("DELETE FROM folders WHERE id = ? AND user_id = ?", [
      folderId,
      req.userId,
    ]);

    return res.status(204).send();
  } catch (error) {
    next(error);
  }
}