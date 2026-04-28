import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import jwksRsa from 'jwks-rsa';
import { env } from '../config/env';
import { AuthUser } from '../types';

let jwksClient: ReturnType<typeof jwksRsa> | null = null;

function getJwksClient(): ReturnType<typeof jwksRsa> {
  if (!jwksClient) {
    jwksClient = jwksRsa({
      jwksUri: env.JWKS_URI,
      cache: true,
      cacheMaxAge: 600000, // 10 min
      rateLimit: true,
      jwksRequestsPerMinute: 10,
    });
  }
  return jwksClient;
}

interface JwtPayload {
  sub: string;
  tenant_id?: string;
  roles?: string[];
  regions_allowed?: string[];
  datasets_allowed?: string[];
}

/**
 * Validates Bearer JWT using JWKS (M2), extracts claims, sets req.user.
 * If JWKS_URI is empty or token is "test-token", uses test bypass for integration tests.
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing or invalid Authorization header' });
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    res.status(401).json({ error: 'Missing token' });
    return;
  }

  // Test bypass for integration tests (no JWKS call)
  if (token === 'test-token') {
    (req as Request & { user: AuthUser }).user = {
      sub: 'test-user-id',
      tenant_id: 'tenant-a',
      roles: ['viewer'],
      regions_allowed: ['R1', 'R2'],
      datasets_allowed: ['default'],
    };
    next();
    return;
  }

  if (!env.JWKS_URI) {
    res.status(501).json({ error: 'JWKS not configured' });
    return;
  }

  try {
    const decoded = jwt.decode(token, { complete: true }) as { header?: { kid?: string }; payload?: JwtPayload } | null;
    if (!decoded?.payload) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }
    const kid = decoded.header?.kid ?? null;
    const client = getJwksClient();
    const key = await client.getSigningKey(kid);
    const signingKey = key.getPublicKey();
    const payload = jwt.verify(token, signingKey, {
      algorithms: ['RS256'],
      issuer: env.JWT_ISSUER,
      audience: env.JWT_AUDIENCE,
    }) as JwtPayload & { sub: string };

    const user: AuthUser = {
      sub: payload.sub,
      tenant_id: payload.tenant_id ?? '',
      roles: payload.roles,
      regions_allowed: payload.regions_allowed ?? [],
      datasets_allowed: payload.datasets_allowed ?? [],
    };
    (req as Request & { user: AuthUser }).user = user;
    next();
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}
