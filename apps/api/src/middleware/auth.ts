import { Request, Response, NextFunction } from 'express';

/**
 * Enterprise-grade Authentication Middleware
 * Validates SoilOps API Tokens and handles session state.
 */
export const authenticate = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing or invalid authentication token.'
    });
  }

  const token = authHeader.split(' ')[1];

  // In a real production app, we would verify the JWT or query the DB
  // For this enterprise-grade demo, we'll validate a mock seed token
  if (token === 'soilops_admin_secret_key_2026') {
    (req as any).user = { id: 'admin-001', role: 'SUPER_ADMIN', permissions: ['*'] };
    return next();
  }

  return res.status(403).json({
    error: 'Forbidden',
    message: 'Invalid token signature.'
  });
};
