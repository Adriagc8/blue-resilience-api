describe('jobPublisher (aws/localstack/mock)', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('AWS_MODE=mock does not instantiate SQS client and logs instead', async () => {
    process.env.AWS_MODE = 'mock';
    process.env.SQS_QUEUE_OPS_EVENTS = 'ops-events';

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const { publishInterventionCreated } = await import('../../../src/queue/jobPublisher');
    await publishInterventionCreated({
      intervention_id: 'int-1',
      campaign_id: 'camp-1',
      h3_ids: ['c1'],
      type: 'cleanup',
      status: 'draft',
      tenant_id: 't1',
      timestamp: '2025-01-01T00:00:00Z',
    });

    expect(logSpy).toHaveBeenCalled();
    const logged = JSON.parse(String(logSpy.mock.calls[0][0]));
    expect(logged.type).toBe('aws_mock');
    expect(logged.destination).toBe('sqs');
    expect(logged.kind).toBe('intervention_created');

    logSpy.mockRestore();
  });

  it('AWS_MODE=localstack resolves queue name via GetQueueUrlCommand and sends message', async () => {
    process.env.AWS_MODE = 'localstack';
    process.env.AWS_REGION = 'us-east-1';
    process.env.AWS_ENDPOINT_URL = 'http://localstack:4566';
    process.env.SQS_QUEUE_OPS_EVENTS = 'ops-events';

    const sendMock = jest.fn().mockImplementation((cmd: any) => {
      if (cmd?.input?.QueueName === 'ops-events') {
        return Promise.resolve({ QueueUrl: 'http://localhost:4566/000000000000/ops-events' });
      }
      return Promise.resolve({});
    });

    jest.doMock('@aws-sdk/client-sqs', () => {
      return {
        SQSClient: jest.fn().mockImplementation(() => ({ send: sendMock })),
        GetQueueUrlCommand: jest.fn().mockImplementation((input) => ({ input })),
        SendMessageCommand: jest.fn().mockImplementation((input) => ({ input })),
      };
    });

    const { publishInterventionUpdated } = await import('../../../src/queue/jobPublisher');
    await publishInterventionUpdated({
      intervention_id: 'int-2',
      campaign_id: 'camp-2',
      h3_ids: ['c1'],
      type: 'cleanup',
      status: 'completed',
      tenant_id: 't1',
      timestamp: '2025-01-01T00:00:00Z',
    });

    // 1) GetQueueUrl + 2) SendMessage
    expect(sendMock).toHaveBeenCalledTimes(2);
    const sendCalls = sendMock.mock.calls.map((c) => c[0]?.input);
    expect(sendCalls[0]).toMatchObject({ QueueName: 'ops-events' });
    expect(sendCalls[1]).toMatchObject({
      QueueUrl: 'http://localhost:4566/000000000000/ops-events',
    });
    expect(typeof sendCalls[1].MessageBody).toBe('string');
  });

  it('when queue is provided as URL, it does not call GetQueueUrlCommand', async () => {
    process.env.AWS_MODE = 'aws';
    process.env.AWS_REGION = 'us-east-1';
    process.env.SQS_QUEUE_REPORT_JOBS = 'https://sqs.us-east-1.amazonaws.com/123/report-jobs';

    const sendMock = jest.fn().mockResolvedValue({});

    jest.doMock('@aws-sdk/client-sqs', () => {
      return {
        SQSClient: jest.fn().mockImplementation(() => ({ send: sendMock })),
        GetQueueUrlCommand: jest.fn().mockImplementation((input) => ({ input })),
        SendMessageCommand: jest.fn().mockImplementation((input) => ({ input })),
      };
    });

    const { publishReportJob } = await import('../../../src/queue/jobPublisher');
    await publishReportJob({ report_id: 'r1', type: 't', params: {} });

    expect(sendMock).toHaveBeenCalledTimes(1);
    expect(sendMock.mock.calls[0][0].input.QueueUrl).toBe(process.env.SQS_QUEUE_REPORT_JOBS);
  });
});

