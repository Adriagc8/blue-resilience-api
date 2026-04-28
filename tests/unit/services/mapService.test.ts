import { getMapCells } from '../../../src/services/mapService';
import type { AuthUser } from '../../../src/types';
import { redisGet } from '../../../src/db/redis';

jest.mock('../../../src/db/redis', () => ({
  redisGet: jest.fn(),
  redisSet: jest.fn(),
}));

const cachedGeoJSON = JSON.stringify({
  type: 'FeatureCollection',
  features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: [0, 0] }, properties: { cached: true } }],
});

const mockUser: AuthUser = {
  sub: 'u1',
  tenant_id: 't1',
  regions_allowed: ['R1', 'R2'],
};

describe('mapService', () => {
  it('returns GeoJSON FeatureCollection structure', async () => {
    const result = await getMapCells(mockUser, [-1, -1, 1, 1], 'weekly');
    expect(result).toHaveProperty('type', 'FeatureCollection');
    expect(result).toHaveProperty('features');
    expect(Array.isArray(result.features)).toBe(true);
  });

  it('each feature has geometry and properties', async () => {
    const result = await getMapCells(mockUser, [-1, -1, 1, 1], 'daily');
    if (result.features.length > 0) {
      const f = result.features[0];
      expect(f).toHaveProperty('type', 'Feature');
      expect(f).toHaveProperty('geometry');
      expect(f.geometry).toHaveProperty('type');
      expect(f.geometry).toHaveProperty('coordinates');
      expect(f).toHaveProperty('properties');
      expect(typeof f.properties).toBe('object');
    }
  });

  it('returns empty features when user has no regions_allowed', async () => {
    const userNoRegions: AuthUser = {
      sub: 'u2',
      tenant_id: 't2',
      regions_allowed: [],
    };
    const result = await getMapCells(userNoRegions, [-1, -1, 1, 1], 'weekly');
    expect(result.type).toBe('FeatureCollection');
    expect(result.features).toEqual([]);
  });

  it('returns cached result when Redis has value (cache hit)', async () => {
    (redisGet as jest.Mock).mockResolvedValueOnce(cachedGeoJSON);
    const result = await getMapCells(mockUser, [-1, -1, 1, 1], 'weekly');
    expect(result).toHaveProperty('type', 'FeatureCollection');
    expect(result.features).toHaveLength(1);
    expect(result.features[0].properties).toHaveProperty('cached', true);
  });
});
