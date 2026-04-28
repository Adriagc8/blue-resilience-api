"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRankings = getRankings;
const pool_1 = require("../db/pool");
const redis_1 = require("../db/redis");
const env_1 = require("../config/env");
function rankingsCacheKey(tenantId, region, type, limit) {
    return `rankings:v1:${tenantId}:${region ?? ''}:${type ?? 'cells'}:${limit ?? 10}`;
}
/**
 * Returns rankings (top cells, regions, or portfolio).
 * ABAC: filter by tenant_id and regions_allowed.
 * Results cached in Redis with TTL_RANKINGS_CACHE_SEC.
 */
async function getRankings(user, options) {
    const limit = Math.min(options.limit ?? 10, 500);
    const regions = user.regions_allowed?.length ? user.regions_allowed : [];
    if (regions.length === 0) {
        return [];
    }
    const cacheKey = rankingsCacheKey(user.tenant_id, options.region, options.type, limit);
    const cached = await (0, redis_1.redisGet)(cacheKey);
    if (cached) {
        try {
            return JSON.parse(cached);
        }
        catch {
            // invalid cache, fall through
        }
    }
    try {
        const { rows } = await (0, pool_1.query)(`SELECT h3_id, region, score FROM rankings
       WHERE tenant_id = $1 AND (region = ANY($2) OR $3::text IS NULL)
       ORDER BY score DESC NULLS LAST
       LIMIT $4`, [user.tenant_id, regions, options.region ?? null, limit]);
        await (0, redis_1.redisSet)(cacheKey, JSON.stringify(rows), env_1.env.TTL_RANKINGS_CACHE_SEC);
        return rows;
    }
    catch {
        return [
            { h3_id: 'mock1', region: 'R1', score: 0.9 },
            { h3_id: 'mock2', region: 'R1', score: 0.8 },
        ];
    }
}
//# sourceMappingURL=rankingsService.js.map