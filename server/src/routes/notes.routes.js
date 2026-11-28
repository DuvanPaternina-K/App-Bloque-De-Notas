// notes.routes.js: URLs del CRUD de notas.
import { Router } from "express";
import { listNotes, createNote, updateNote, deleteNote } from "../controllers/notes.controller.js";

const router = Router();

// GET /api/notes
router.get("/", listNotes);

// POST /api/notes
router.post("/", createNote);

// PUT /api/notes/:id
router.put("/:id", updateNote);

// DELETE /api/notes/:id
router.delete("/:id", deleteNote);

export default router;