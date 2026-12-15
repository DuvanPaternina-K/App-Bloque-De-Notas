// folders.routes.js: URLs del CRUD de carpetas.
import { Router } from "express";
import {
  createFolder,
  deleteFolder,
  listFolders,
  updateFolder,
} from "../controllers/folders.controller.js";

const router = Router();

// GET /api/folders
router.get("/", listFolders);

// POST /api/folders
router.post("/", createFolder);

// PUT /api/folders/:id
router.put("/:id", updateFolder);

// DELETE /api/folders/:id  (opcional: ?transferTo=<id>)
router.delete("/:id", deleteFolder);

export default router;