

import ratelimit from "../config/upstash.js";

// Simple IP-based rate limiter using Upstash Redis
const rateLimiter = async (req, res, next) => {
    // Skip if Upstash env vars aren't configured yet (keeps local testing smooth)
    if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) {
        return next();
    }

    try {
        const key = req.ip || "anonymous";
        const { success, reset } = await ratelimit.limit(key);

        if (!success) {
            const retryAfter = Math.max(1, Math.ceil((reset - Date.now()) / 1000));
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                message: "Too many requests. Please wait a moment and try again.",
                retryAfter,
            });
        }

        next();
    } catch (error) {
        // Log the error and let the request through so a temporary Redis hiccup doesn't break the app
        console.error("Rate limit error:", error.message);
        next();
    }
};

export default rateLimiter;