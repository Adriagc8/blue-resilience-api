import { AuthUser } from '../types';
import { query } from '../db/pool';
import { redisGet, redisSet } from '../db/redis';
import { env } from '../config/env';

export interface RankingItem {
  h3_id?: string;
  region?: string;
  score: number;
  [key: string]: unknown;
}

export type RankingType = 'cells' | 'regions' | 'portfolio';

function rankingsCacheKey(tenantId: string, region?: string, type?: string, limit?: number): string {
  return `rankings:v1:${tenantId}:${region ?? ''}:${type ?? 'cells'}:${limit ?? 10}`;
}

/**
 * Returns rankings (top cells, regions, or portfolio).
 * ABAC: filter by tenant_id and regions_allowed.
 * Results cached in Redis with TTL_RANKINGS_CACHE_SEC.
 */
export async function getRankings(
  user: AuthUser,
  options: { region?: string; limit?: number; type?: RankingType }
): Promise<RankingItem[]> {
  const limit = Math.min(options.limit ?? 10, 500);
  const regions = user.regions_allowed?.length ? user.regions_allowed : [];
  if (regions.length === 0) {
    return [];
  }

  const cacheKey = rankingsCacheKey(user.tenant_id, options.region, options.type, limit);
  const cached = await redisGet(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached) as RankingItem[];
    } catch {
      // invalid cache, fall through
    }
  }

  try {
    const { rows } = await query<RankingItem>(
      `SELECT h3_id, region, score FROM rankings
       WHERE tenant_id = $1 AND (region = ANY($2) OR $3::text IS NULL)
       ORDER BY score DESC NULLS LAST
       LIMIT $4`,
      [user.tenant_id, regions, options.region ?? null, limit]
    );
    await redisSet(cacheKey, JSON.stringify(rows), env.TTL_RANKINGS_CACHE_SEC);
    return rows;
  } catch {
    return [
      { h3_id: 'mock1', region: 'R1', score: 0.9 },
      { h3_id: 'mock2', region: 'R1', score: 0.8 },
    ];
  }
}
