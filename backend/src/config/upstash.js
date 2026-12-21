import {RateLimit} from "@upstash/ratelimit";
import {Redis} from "@upstash/redis";

import dotenv from "dotenv";
dotenv.config();

// Create a new ratelimiter, that allows 10 requests per 20 seconds
const ratelimit = new RateLimit({
    redis: new Redis.fromEnv(),
    limiter: RateLimit.slidingWindow(10, "20 s"),
});

export default ratelimit;