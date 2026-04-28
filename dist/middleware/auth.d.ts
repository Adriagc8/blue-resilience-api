import { Request, Response, NextFunction } from 'express';
/**
 * Validates Bearer JWT using JWKS (M2), extracts claims, sets req.user.
 * If JWKS_URI is empty or token is "test-token", uses test bypass for integration tests.
 */
export declare function authMiddleware(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=auth.d.ts.map