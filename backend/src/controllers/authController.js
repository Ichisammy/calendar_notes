import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

function signToken(user) {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured in backend/.env");
    }
    return jwt.sign(
        { userId: user._id.toString(), email: user.email },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
}

function publicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
    };
}

export async function register(req, res) {
    try {
        const name = (req.body.name || "").trim();
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required." });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters." });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword });
        const token = signToken(user);

        res.status(201).json({ token, user: publicUser(user) });
    } catch (error) {
        if (error.name === "ValidationError") {
            const firstMessage = Object.values(error.errors)[0]?.message || "Invalid signup data.";
            return res.status(400).json({ message: firstMessage });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account with this email already exists." });
        }
        console.error("Error registering user:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}

export async function login(req, res) {
    try {
        const email = (req.body.email || "").trim().toLowerCase();
        const password = req.body.password || "";

        if (!email || !password) {
            return res.status(400).json({ message: "Email and password are required." });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const passwordMatches = await bcrypt.compare(password, user.password);
        if (!passwordMatches) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        const token = signToken(user);
        res.status(200).json({ token, user: publicUser(user) });
    } catch (error) {
        console.error("Error logging in:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}

export async function getMe(req, res) {
    try {
        const user = await User.findById(req.userId).select("_id name email");
        if (!user) {
            return res.status(404).json({ message: "User not found." });
        }
        res.status(200).json({ user: publicUser(user) });
    } catch (error) {
        console.error("Error fetching profile:", error);
        res.status(500).json({ message: "Internal server error." });
    }
}
