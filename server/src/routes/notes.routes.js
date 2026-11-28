// notes.routes.js: URLs del CRUD de notas.
import { Router } from "express";
import { listNotes, createNote } from "../controllers/notes.controller.js";

const router = Router();

// GET /api/notes
router.get("/", listNotes);

// POST /api/notes
router.post("/", createNote);

export default router;