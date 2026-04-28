"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimit = rateLimit;
const env_1 = require("../config/env");
/**
 * Rate limit middleware (in-memory for dev; Redis in production).
 * Uses IP or user id from req.user if present.
 */
const store = new Map();
function rateLimit(req, res, next) {
    const key = (req.user?.sub ?? req.ip ?? 'anonymous') + ':rate';
    const now = Date.now();
    const windowMs = env_1.env.RATE_LIMIT_WINDOW_MS;
    const max = env_1.env.RATE_LIMIT_MAX;
    let entry = store.get(key);
    if (!entry || now > entry.resetAt) {
        entry = { count: 0, resetAt: now + windowMs };
        store.set(key, entry);
    }
    entry.count++;
    if (entry.count > max) {
        res.status(429).json({ error: 'Too many requests' });
        return;
    }
    next();
}
//# sourceMappingURL=rateLimit.js.map