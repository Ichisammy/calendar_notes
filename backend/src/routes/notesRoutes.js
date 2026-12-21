import express from "express";
import {
    getAllNotes,
    getNoteById,
    createNote,
    updateNote,
    toggleBookmark,
    deleteNote,
} from "../controllers/notesController.js";

import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// URL /api/notes prefixed as default in app
// Functional logic stored in controller module
// All notes routes require a valid JWT token
router.use(requireAuth);

router.get("/", getAllNotes);
router.get("/:id", getNoteById);
router.post("/", createNote);
router.put("/:id", updateNote);
router.patch("/:id/bookmark", toggleBookmark);
router.delete("/:id", deleteNote);

export default router;