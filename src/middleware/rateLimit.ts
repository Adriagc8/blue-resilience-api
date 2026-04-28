import { Request, Response, NextFunction } from 'express';
import { env } from '../config/env';

/**
 * Rate limit middleware (in-memory for dev; Redis in production).
 * Uses IP or user id from req.user if present.
 */
const store = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const key = (req.user?.sub ?? req.ip ?? 'anonymous') + ':rate';
  const now = Date.now();
  const windowMs = env.RATE_LIMIT_WINDOW_MS;
  const max = env.RATE_LIMIT_MAX;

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
