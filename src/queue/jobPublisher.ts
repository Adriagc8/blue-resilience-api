import { GetQueueUrlCommand, SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env';

let sqsClient: SQSClient | null = null;
const queueUrlCache = new Map<string, string>();

function isHttpUrl(s: string): boolean {
  return /^https?:\/\//i.test(s);
}

function getSqsEndpoint(): string | undefined {
  const endpoint = env.SQS_ENDPOINT_URL || env.AWS_ENDPOINT_URL;
  return endpoint || undefined;
}

function getSqsClient(): SQSClient | null {
  if (env.AWS_MODE === 'mock') return null;
  if (!env.SQS_QUEUE_OPS_EVENTS && !env.SQS_QUEUE_REPORT_JOBS) return null;
  if (!sqsClient) {
    const endpoint = getSqsEndpoint();
    sqsClient = new SQSClient({
      region: env.AWS_REGION || 'us-east-1',
      ...(env.AWS_MODE === 'localstack' && endpoint ? { endpoint } : {}),
    });
  }
  return sqsClient;
}

async function resolveQueueUrl(queueConfig: string): Promise<string | null> {
  if (!queueConfig) return null;
  if (isHttpUrl(queueConfig)) return queueConfig;

  const cached = queueUrlCache.get(queueConfig);
  if (cached) return cached;

  const client = getSqsClient();
  if (!client) return null;

  const out = await client.send(new GetQueueUrlCommand({ QueueName: queueConfig }));
  const url = out.QueueUrl ?? null;
  if (url) queueUrlCache.set(queueConfig, url);
  return url;
}

function mockPublish(meta: Record<string, unknown>) {
  // eslint-disable-next-line no-console
  console.log(JSON.stringify({ type: 'aws_mock', ...meta }));
}

export interface InterventionEventPayload {
  intervention_id: string;
  campaign_id: string;
  h3_ids: string[];
  type: string;
  status: string;
  tenant_id: string;
  timestamp: string;
  provider_id?: string;
  metadata?: Record<string, unknown>;
}

function buildEnvelope(event_type: 'intervention_created' | 'intervention_updated', payload: InterventionEventPayload): string {
  return JSON.stringify({
    event_id: uuidv4(),
    event_type,
    source: 'blue-resilience-api',
    timestamp: new Date().toISOString(),
    schema_version: '1',
    payload,
  });
}

export async function publishReportJob(_payload: {
  report_id: string;
  type: string;
  params: Record<string, unknown>;
}): Promise<void> {
  const queueConfig = env.SQS_QUEUE_REPORT_JOBS;
  if (!queueConfig) return;

  if (env.AWS_MODE === 'mock') {
    mockPublish({
      destination: 'sqs',
      queue: queueConfig,
      kind: 'report_job',
      report_id: _payload.report_id,
    });
    return;
  }

  const url = await resolveQueueUrl(queueConfig);
  if (!url) return;
  const client = getSqsClient();
  if (!client) return;
  try {
    await client.send(
      new SendMessageCommand({
        QueueUrl: url,
        MessageBody: JSON.stringify(_payload),
      })
    );
  } catch (err) {
    console.error('Failed to publish report job:', err);
  }
}

export async function publishInterventionCreated(payload: InterventionEventPayload): Promise<void> {
  const queueConfig = env.SQS_QUEUE_OPS_EVENTS;
  if (!queueConfig) return;

  if (env.AWS_MODE === 'mock') {
    mockPublish({
      destination: 'sqs',
      queue: queueConfig,
      kind: 'intervention_created',
      intervention_id: payload.intervention_id,
      campaign_id: payload.campaign_id,
    });
    return;
  }

  const url = await resolveQueueUrl(queueConfig);
  if (!url) return;
  const client = getSqsClient();
  if (!client) return;
  try {
    const body = buildEnvelope('intervention_created', payload);
    await client.send(new SendMessageCommand({ QueueUrl: url, MessageBody: body }));
  } catch (err) {
    console.error('Failed to publish intervention_created:', err);
  }
}

export async function publishInterventionUpdated(payload: InterventionEventPayload): Promise<void> {
  const queueConfig = env.SQS_QUEUE_OPS_EVENTS;
  if (!queueConfig) return;

  if (env.AWS_MODE === 'mock') {
    mockPublish({
      destination: 'sqs',
      queue: queueConfig,
      kind: 'intervention_updated',
      intervention_id: payload.intervention_id,
      campaign_id: payload.campaign_id,
    });
    return;
  }

  const url = await resolveQueueUrl(queueConfig);
  if (!url) return;
  const client = getSqsClient();
  if (!client) return;
  try {
    const body = buildEnvelope('intervention_updated', payload);
    await client.send(new SendMessageCommand({ QueueUrl: url, MessageBody: body }));
  } catch (err) {
    console.error('Failed to publish intervention_updated:', err);
  }
}
