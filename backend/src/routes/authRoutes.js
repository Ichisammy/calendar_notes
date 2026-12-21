import express from "express";
import { getMe, login, register } from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

// URL /api/auth prefixed in server.js
router.post("/register", register);
router.post("/login", login);
router.get("/me", requireAuth, getMe);

export default router;
