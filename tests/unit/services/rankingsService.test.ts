import { getRankings } from '../../../src/services/rankingsService';
import type { AuthUser } from '../../../src/types';

const mockUser: AuthUser = {
  sub: 'u1',
  tenant_id: 't1',
  regions_allowed: ['R1'],
};

describe('rankingsService', () => {
  it('returns an array', async () => {
    const result = await getRankings(mockUser, { limit: 10 });
    expect(Array.isArray(result)).toBe(true);
  });

  it('items have expected shape when non-empty', async () => {
    const result = await getRankings(mockUser, { limit: 5, type: 'cells' });
    if (result.length > 0) {
      const item = result[0];
      expect(item).toHaveProperty('score');
      expect(typeof item.score).toBe('number');
    }
  });

  it('returns empty array when user has no regions_allowed', async () => {
    const userNoRegions: AuthUser = {
      sub: 'u2',
      tenant_id: 't2',
      regions_allowed: [],
    };
    const result = await getRankings(userNoRegions, { limit: 10 });
    expect(result).toEqual([]);
  });
});
