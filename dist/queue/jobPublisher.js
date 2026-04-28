"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.publishReportJob = publishReportJob;
exports.publishInterventionCreated = publishInterventionCreated;
exports.publishInterventionUpdated = publishInterventionUpdated;
const client_sqs_1 = require("@aws-sdk/client-sqs");
const uuid_1 = require("uuid");
const env_1 = require("../config/env");
let sqsClient = null;
const queueUrlCache = new Map();
function isHttpUrl(s) {
    return /^https?:\/\//i.test(s);
}
function getSqsEndpoint() {
    const endpoint = env_1.env.SQS_ENDPOINT_URL || env_1.env.AWS_ENDPOINT_URL;
    return endpoint || undefined;
}
function getSqsClient() {
    if (env_1.env.AWS_MODE === 'mock')
        return null;
    if (!env_1.env.SQS_QUEUE_OPS_EVENTS && !env_1.env.SQS_QUEUE_REPORT_JOBS)
        return null;
    if (!sqsClient) {
        const endpoint = getSqsEndpoint();
        sqsClient = new client_sqs_1.SQSClient({
            region: env_1.env.AWS_REGION || 'us-east-1',
            ...(env_1.env.AWS_MODE === 'localstack' && endpoint ? { endpoint } : {}),
        });
    }
    return sqsClient;
}
async function resolveQueueUrl(queueConfig) {
    if (!queueConfig)
        return null;
    if (isHttpUrl(queueConfig))
        return queueConfig;
    const cached = queueUrlCache.get(queueConfig);
    if (cached)
        return cached;
    const client = getSqsClient();
    if (!client)
        return null;
    const out = await client.send(new client_sqs_1.GetQueueUrlCommand({ QueueName: queueConfig }));
    const url = out.QueueUrl ?? null;
    if (url)
        queueUrlCache.set(queueConfig, url);
    return url;
}
function mockPublish(meta) {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify({ type: 'aws_mock', ...meta }));
}
function buildEnvelope(event_type, payload) {
    return JSON.stringify({
        event_id: (0, uuid_1.v4)(),
        event_type,
        source: 'blue-resilience-api',
        timestamp: new Date().toISOString(),
        schema_version: '1',
        payload,
    });
}
async function publishReportJob(_payload) {
    const queueConfig = env_1.env.SQS_QUEUE_REPORT_JOBS;
    if (!queueConfig)
        return;
    if (env_1.env.AWS_MODE === 'mock') {
        mockPublish({
            destination: 'sqs',
            queue: queueConfig,
            kind: 'report_job',
            report_id: _payload.report_id,
        });
        return;
    }
    const url = await resolveQueueUrl(queueConfig);
    if (!url)
        return;
    const client = getSqsClient();
    if (!client)
        return;
    try {
        await client.send(new client_sqs_1.SendMessageCommand({
            QueueUrl: url,
            MessageBody: JSON.stringify(_payload),
        }));
    }
    catch (err) {
        console.error('Failed to publish report job:', err);
    }
}
async function publishInterventionCreated(payload) {
    const queueConfig = env_1.env.SQS_QUEUE_OPS_EVENTS;
    if (!queueConfig)
        return;
    if (env_1.env.AWS_MODE === 'mock') {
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
    if (!url)
        return;
    const client = getSqsClient();
    if (!client)
        return;
    try {
        const body = buildEnvelope('intervention_created', payload);
        await client.send(new client_sqs_1.SendMessageCommand({ QueueUrl: url, MessageBody: body }));
    }
    catch (err) {
        console.error('Failed to publish intervention_created:', err);
    }
}
async function publishInterventionUpdated(payload) {
    const queueConfig = env_1.env.SQS_QUEUE_OPS_EVENTS;
    if (!queueConfig)
        return;
    if (env_1.env.AWS_MODE === 'mock') {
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
    if (!url)
        return;
    const client = getSqsClient();
    if (!client)
        return;
    try {
        const body = buildEnvelope('intervention_updated', payload);
        await client.send(new client_sqs_1.SendMessageCommand({ QueueUrl: url, MessageBody: body }));
    }
    catch (err) {
        console.error('Failed to publish intervention_updated:', err);
    }
}
//# sourceMappingURL=jobPublisher.js.map