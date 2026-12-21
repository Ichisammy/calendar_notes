import express from "express";
import notesRoutes from "./routes/notesRoutes.js";
import { connectDB } from "./config/db.js";
import dotenv from "dotenv";

// Initialize environment variables and express app
dotenv.config();
const app = express();
const PORT = process.env.PORT;

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());;
app.use( (req, res, next) => {
    console.log(`Request method is: ${req.method} and URL is: ${req.url}`);
    next();
});

// Routes
app.use("/api/notes", notesRoutes);

// Start the server
app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}.`);
});