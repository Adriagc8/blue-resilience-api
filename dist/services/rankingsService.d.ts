import { AuthUser } from '../types';
export interface RankingItem {
    h3_id?: string;
    region?: string;
    score: number;
    [key: string]: unknown;
}
export type RankingType = 'cells' | 'regions' | 'portfolio';
/**
 * Returns rankings (top cells, regions, or portfolio).
 * ABAC: filter by tenant_id and regions_allowed.
 * Results cached in Redis with TTL_RANKINGS_CACHE_SEC.
 */
export declare function getRankings(user: AuthUser, options: {
    region?: string;
    limit?: number;
    type?: RankingType;
}): Promise<RankingItem[]>;
//# sourceMappingURL=rankingsService.d.ts.map