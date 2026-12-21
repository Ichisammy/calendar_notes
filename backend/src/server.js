import express from "express";
import cors from "cors";
import notesRoutes from "./routes/notesRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import rateLimiter from "./middleware/rateLimiter.js";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";

// Initialize environment variables and express app
dotenv.config();
const app = express();
const PORT = process.env.PORT || 5001;
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Middleware
app.use(cors({ origin: CLIENT_URL }));
app.use(express.json());
app.use((req, res, next) => {
    console.log(`Request method is: ${req.method} and URL is: ${req.url}`);
    next();
});

// Simple health check route (unthrottled)
app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" });
});

// Rate limiting via Upstash Redis for auth and notes APIs
app.use("/api/auth", rateLimiter);
app.use("/api/notes", rateLimiter);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/notes", notesRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
    res.status(404).json({ message: "Route not found." });
});

// Fallback error handler (e.g. malformed JSON body)
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({ message: "Invalid JSON payload." });
    }
    console.error("Unhandled error:", err);
    res.status(500).json({ message: "Internal server error." });
});

// Connect to MongoDB, then start the server
connectDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Listening on port ${PORT}.`);
    });
});