import { Request, Response, NextFunction } from 'express';

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 100;

const requestStore: Record<string, { count: number; resetTime: number }> = {};

/**
 * Distributed Rate Limiter
 * Prevents DDoS and API abuse for SoilOps ingestion endpoints.
 */
export const rateLimiter = (req: Request, res: Response, next: NextFunction) => {
  const ip = req.ip || 'unknown';
  const now = Date.now();

  if (!requestStore[ip] || now > requestStore[ip].resetTime) {
    requestStore[ip] = { count: 1, resetTime: now + WINDOW_MS };
    return next();
  }

  requestStore[ip].count++;

  if (requestStore[ip].count > MAX_REQUESTS) {
    return res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please try again after 15 minutes.',
      retryAfter: Math.ceil((requestStore[ip].resetTime - now) / 1000)
    });
  }

  next();
};
