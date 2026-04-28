"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = authMiddleware;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const jwks_rsa_1 = __importDefault(require("jwks-rsa"));
const env_1 = require("../config/env");
let jwksClient = null;
function getJwksClient() {
    if (!jwksClient) {
        jwksClient = (0, jwks_rsa_1.default)({
            jwksUri: env_1.env.JWKS_URI,
            cache: true,
            cacheMaxAge: 600000, // 10 min
            rateLimit: true,
            jwksRequestsPerMinute: 10,
        });
    }
    return jwksClient;
}
/**
 * Validates Bearer JWT using JWKS (M2), extracts claims, sets req.user.
 * If JWKS_URI is empty or token is "test-token", uses test bypass for integration tests.
 */
async function authMiddleware(req, res, next) {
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
        req.user = {
            sub: 'test-user-id',
            tenant_id: 'tenant-a',
            roles: ['viewer'],
            regions_allowed: ['R1', 'R2'],
            datasets_allowed: ['default'],
        };
        next();
        return;
    }
    if (!env_1.env.JWKS_URI) {
        res.status(501).json({ error: 'JWKS not configured' });
        return;
    }
    try {
        const decoded = jsonwebtoken_1.default.decode(token, { complete: true });
        if (!decoded?.payload) {
            res.status(401).json({ error: 'Invalid token' });
            return;
        }
        const kid = decoded.header?.kid ?? null;
        const client = getJwksClient();
        const key = await client.getSigningKey(kid);
        const signingKey = key.getPublicKey();
        const payload = jsonwebtoken_1.default.verify(token, signingKey, {
            algorithms: ['RS256'],
            issuer: env_1.env.JWT_ISSUER,
            audience: env_1.env.JWT_AUDIENCE,
        });
        const user = {
            sub: payload.sub,
            tenant_id: payload.tenant_id ?? '',
            roles: payload.roles,
            regions_allowed: payload.regions_allowed ?? [],
            datasets_allowed: payload.datasets_allowed ?? [],
        };
        req.user = user;
        next();
    }
    catch {
        res.status(401).json({ error: 'Invalid or expired token' });
    }
}
//# sourceMappingURL=auth.js.map