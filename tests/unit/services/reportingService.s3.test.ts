describe('reportingService S3 modes', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('AWS_MODE=mock returns null for download URL even if report is completed', async () => {
    process.env.AWS_MODE = 'mock';
    process.env.S3_BUCKET = 'bucket';
    process.env.AWS_REGION = 'us-east-1';

    jest.doMock('../../../src/db/pool', () => {
      const query = jest.fn().mockResolvedValue({
        rows: [
          {
            report_id: 'r1',
            tenant_id: 'tenant-a',
            type: 't',
            status: 'completed',
            params: '{}',
            s3_path: 'reports/r1.zip',
            created_at: '2025-01-01T00:00:00Z',
            completed_at: '2025-01-01T00:00:01Z',
          },
        ],
      });
      return { getPool: () => ({ query }) };
    });

    const { getDownloadUrl } = await import('../../../src/services/reportingService');
    const url = await getDownloadUrl(
      { sub: 'u', tenant_id: 'tenant-a', regions_allowed: [] },
      'r1'
    );
    expect(url).toBeNull();
  });

  it('AWS_MODE=localstack uses S3_PRESIGN_ENDPOINT_URL when set', async () => {
    process.env.AWS_MODE = 'localstack';
    process.env.S3_BUCKET = 'blue-resilience-local';
    process.env.AWS_REGION = 'us-east-1';
    process.env.S3_PRESIGN_ENDPOINT_URL = 'http://localhost:4566';
    process.env.S3_FORCE_PATH_STYLE = 'true';

    jest.doMock('@aws-sdk/client-s3', () => {
      return {
        S3Client: jest.fn().mockImplementation((cfg) => ({ __cfg: cfg })),
        GetObjectCommand: jest.fn().mockImplementation((input) => ({ input })),
      };
    });
    const presign = jest.fn().mockResolvedValue('http://localhost:4566/fake-presigned');
    jest.doMock('@aws-sdk/s3-request-presigner', () => ({ getSignedUrl: presign }));

    jest.doMock('../../../src/db/pool', () => {
      const query = jest.fn().mockResolvedValue({
        rows: [
          {
            report_id: 'r1',
            tenant_id: 'tenant-a',
            type: 't',
            status: 'completed',
            params: '{}',
            s3_path: 'reports/r1.zip',
            created_at: '2025-01-01T00:00:00Z',
          },
        ],
      });
      return { getPool: () => ({ query }) };
    });

    const { getDownloadUrl } = await import('../../../src/services/reportingService');
    const url = await getDownloadUrl(
      { sub: 'u', tenant_id: 'tenant-a', regions_allowed: [] },
      'r1'
    );
    expect(url).toBe('http://localhost:4566/fake-presigned');
    expect(presign).toHaveBeenCalledTimes(1);
    const s3ClientArg = presign.mock.calls[0][0];
    expect(s3ClientArg.__cfg).toMatchObject({
      region: 'us-east-1',
      endpoint: 'http://localhost:4566',
      forcePathStyle: true,
    });
  });
});

