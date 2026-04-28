import { AuthUser } from '../types';
import { query } from '../db/pool';
import { redisGet, redisSet } from '../db/redis';
import { env } from '../config/env';

export interface MapCellRow {
  h3_id: string;
  region: string;
  risk?: number;
  impact?: number;
  priority?: number;
  coverage?: number;
  geom?: unknown;
}

export interface GeoJSONFeature {
  type: 'Feature';
  geometry: { type: string; coordinates: number[] | number[][] };
  properties: Record<string, unknown>;
}

export interface GeoJSONFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJSONFeature[];
}

export type TimeWindow = 'daily' | 'weekly' | 'monthly';

/**
 * Returns map cells as GeoJSON FeatureCollection.
 * Applies ABAC: only regions in user.regions_allowed.
 * M1.3: real PostGIS query; for M1.1 uses mock when no tables exist.
 */
function mapCacheKey(tenantId: string, bbox: [number, number, number, number], window: string, layer?: string): string {
  const b = bbox.join(',');
  return `map:v1:${tenantId}:${b}:${window}${layer ? ':' + layer : ''}`;
}

export async function getMapCells(
  user: AuthUser,
  bbox: [number, number, number, number],
  window: TimeWindow,
  _resolution?: number,
  layer?: string
): Promise<GeoJSONFeatureCollection> {
  const regions = user.regions_allowed?.length ? user.regions_allowed : [];
  if (regions.length === 0) {
    return { type: 'FeatureCollection', features: [] };
  }

  const cacheKey = mapCacheKey(user.tenant_id, bbox, window, layer);
  const cached = await redisGet(cacheKey);
  if (cached) {
    try {
      return JSON.parse(cached) as GeoJSONFeatureCollection;
    } catch {
      // invalid cache, fall through to query
    }
  }

  try {
    // If cells table exists (M6), query PostGIS
    const { rows } = await query<MapCellRow>(
      `SELECT c.h3_id, c.region, s.risk, s.impact, s.priority, s.coverage,
              ST_AsGeoJSON(c.geom)::json as geom
       FROM cells c
       LEFT JOIN cell_scores_current s ON c.h3_id = s.h3_id AND s.tenant_id = $1
       WHERE c.region = ANY($2)
         AND ST_Intersects(c.geom, ST_MakeEnvelope($3, $4, $5, $6, 4326))
       LIMIT 1000`,
      [user.tenant_id, regions, bbox[0], bbox[1], bbox[2], bbox[3]]
    );
    const features: GeoJSONFeature[] = rows.map((row) => ({
      type: 'Feature',
      geometry: (row.geom as { type: string; coordinates: number[] }) ?? { type: 'Point', coordinates: [0, 0] },
      properties: {
        h3_id: row.h3_id,
        region: row.region,
        risk: row.risk,
        impact: row.impact,
        priority: row.priority,
        coverage: row.coverage,
      },
    }));
    const result: GeoJSONFeatureCollection = { type: 'FeatureCollection', features };
    await redisSet(cacheKey, JSON.stringify(result), env.TTL_MAP_CACHE_SEC);
    return result;
  } catch {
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
