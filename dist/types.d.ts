export interface AuthUser {
    sub: string;
    tenant_id: string;
    roles?: string[];
    regions_allowed?: string[];
    datasets_allowed?: string[];
}
declare global {
    namespace Express {
        interface Request {
            user?: AuthUser;
        }
    }
}
//# sourceMappingURL=types.d.ts.map