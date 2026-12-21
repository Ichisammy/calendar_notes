import jwt from "jsonwebtoken";

export function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Authentication required." });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
        return res.status(401).json({ message: "Authentication token missing." });
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
        console.error("JWT_SECRET is not configured in backend/.env");
        return res.status(500).json({ message: "Server authentication is not configured." });
    }

    try {
        const payload = jwt.verify(token, secret);
        req.userId = payload.userId;
        req.userEmail = payload.email;
        next();
    } catch (error) {
        return res.status(401).json({ message: "Invalid or expired token." });
    }
}
