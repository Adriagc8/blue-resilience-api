import { Pool } from 'pg';
export declare function getPool(): Pool;
export declare function query<T = unknown>(text: string, params?: unknown[]): Promise<{
    rows: T[];
    rowCount: number;
}>;
export declare function closePool(): Promise<void>;
//# sourceMappingURL=pool.d.ts.map