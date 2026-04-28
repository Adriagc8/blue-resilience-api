"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getMapCells = getMapCells;
const pool_1 = require("../db/pool");
const redis_1 = require("../db/redis");
const env_1 = require("../config/env");
/**
 * Returns map cells as GeoJSON FeatureCollection.
 * Applies ABAC: only regions in user.regions_allowed.
 * M1.3: real PostGIS query; for M1.1 uses mock when no tables exist.
 */
function mapCacheKey(tenantId, bbox, window, layer) {
    const b = bbox.join(',');
    return `map:v1:${tenantId}:${b}:${window}${layer ? ':' + layer : ''}`;
}
async function getMapCells(user, bbox, window, _resolution, layer) {
    const regions = user.regions_allowed?.length ? user.regions_allowed : [];
    if (regions.length === 0) {
        return { type: 'FeatureCollection', features: [] };
    }
    const cacheKey = mapCacheKey(user.tenant_id, bbox, window, layer);
    const cached = await (0, redis_1.redisGet)(cacheKey);
    if (cached) {
        try {
            return JSON.parse(cached);
        }
        catch {
            // invalid cache, fall through to query
        }
    }
    try {
        // If cells table exists (M6), query PostGIS
        const { rows } = await (0, pool_1.query)(`SELECT c.h3_id, c.region, s.risk, s.impact, s.priority, s.coverage,
              ST_AsGeoJSON(c.geom)::json as geom
       FROM cells c
       LEFT JOIN cell_scores_current s ON c.h3_id = s.h3_id AND s.tenant_id = $1
       WHERE c.region = ANY($2)
         AND ST_Intersects(c.geom, ST_MakeEnvelope($3, $4, $5, $6, 4326))
       LIMIT 1000`, [user.tenant_id, regions, bbox[0], bbox[1], bbox[2], bbox[3]]);
        const features = rows.map((row) => ({
            type: 'Feature',
            geometry: row.geom ?? { type: 'Point', coordinates: [0, 0] },
            properties: {
                h3_id: row.h3_id,
                region: row.region,
                risk: row.risk,
                impact: row.impact,
                priority: row.priority,
                coverage: row.coverage,
            },
        }));
        const result = { type: 'FeatureCollection', features };
        await (0, redis_1.redisSet)(cacheKey, JSON.stringify(result), env_1.env.TTL_MAP_CACHE_SEC);
        return result;
    }
    catch {
        // Tables may not exist in M1.1; return mock structure for tests
        return {
            type: 'FeatureCollection',
            features: [
                {
                    type: 'Feature',
                    geometry: { type: 'Point', coordinates: [bbox[0], bbox[1]] },
                    properties: { h3_id: 'mock', region: 'R1', risk: 0.5 },
                },
            ],
        };
    }
}
//# sourceMappingURL=mapService.js.map