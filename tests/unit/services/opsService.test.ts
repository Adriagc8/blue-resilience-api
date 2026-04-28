import type { AuthUser } from '../../../src/types';

const mockUser: AuthUser = {
  sub: 'u1',
  tenant_id: 'tenant-a',
  regions_allowed: ['R1'],
};

const mockInterventionRow = {
  id: 'int-1',
  campaign_id: 'campaign-1',
  tenant_id: 'tenant-a',
  type: 'cleanup',
  provider: null,
  budget: null,
  h3_ids: '["c1","c2"]',
  status: 'draft',
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z',
};

const publishCreated = jest.fn().mockResolvedValue(undefined);
jest.mock('../../../src/queue/jobPublisher', () => ({
  publishInterventionCreated: (p: unknown) => publishCreated(p),
  publishInterventionUpdated: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('../../../src/db/pool', () => {
  const query = jest.fn().mockResolvedValue({ rows: [mockInterventionRow] });
  return {
    getPool: () => ({ query }),
  };
});

import { createIntervention } from '../../../src/services/opsService';

describe('opsService createIntervention', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    const { getPool } = require('../../../src/db/pool');
    getPool().query.mockResolvedValue({ rows: [mockInterventionRow] });
  });

  it('calls publishInterventionCreated with correct payload after creating intervention', async () => {
    await createIntervention(mockUser, {
      campaign_id: 'campaign-1',
      type: 'cleanup',
      h3_ids: ['c1', 'c2'],
    });

    expect(publishCreated).toHaveBeenCalledTimes(1);
    const payload = publishCreated.mock.calls[0][0];
    expect(payload).toMatchObject({
      intervention_id: 'int-1',
      campaign_id: 'campaign-1',
      tenant_id: 'tenant-a',
      type: 'cleanup',
      status: 'draft',
      h3_ids: ['c1', 'c2'],
    });
    expect(payload.timestamp).toBeDefined();
  });
});
