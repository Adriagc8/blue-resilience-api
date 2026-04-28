"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function asAwsMode(raw) {
    if (raw === 'localstack' || raw === 'mock' || raw === 'aws')
        return raw;
    return 'aws';
}
exports.env = {
    NODE_ENV: process.env.NODE_ENV ?? 'development',
    PORT: parseInt(process.env.PORT ?? '3000', 10),
    DATABASE_URL: process.env.DATABASE_URL ?? 'postgres://postgres:postgres@localhost:5432/blue_resilience',
    REDIS_URL: process.env.REDIS_URL ?? 'redis://localhost:6379',
    JWKS_URI: process.env.JWKS_URI ?? 'http://localhost:3001/.well-known/jwks.json',
    JWT_ISSUER: process.env.JWT_ISSUER ?? 'blue-resilience-auth',
    JWT_AUDIENCE: process.env.JWT_AUDIENCE ?? 'blue-resilience-api',
    AWS_MODE: asAwsMode(process.env.AWS_MODE),
    AWS_REGION: process.env.AWS_REGION ?? 'us-east-1',
    AWS_ENDPOINT_URL: process.env.AWS_ENDPOINT_URL ?? '',
    SQS_ENDPOINT_URL: process.env.SQS_ENDPOINT_URL ?? '',
    S3_ENDPOINT_URL: process.env.S3_ENDPOINT_URL ?? '',
    /**
     * If set, presigned S3 URLs will use this endpoint when signing.
     * Useful to make URLs reachable from the host while running the API in Docker.
     */
    S3_PRESIGN_ENDPOINT_URL: process.env.S3_PRESIGN_ENDPOINT_URL ?? '',
    /** Force S3 path-style addressing (recommended for LocalStack). */
    S3_FORCE_PATH_STYLE: process.env.S3_FORCE_PATH_STYLE ?? '',
    /**
     * SQS queue config can be either a QueueUrl (starts with http) or a QueueName.
     * - In AWS mode, leave empty to disable publishing.
     * - In LocalStack mode, defaults to queue names if not provided.
     */
    SQS_QUEUE_REPORT_JOBS: process.env.SQS_QUEUE_REPORT_JOBS ?? (asAwsMode(process.env.AWS_MODE) === 'localstack' ? 'report-jobs' : ''),
    SQS_QUEUE_OPS_EVENTS: process.env.SQS_QUEUE_OPS_EVENTS ?? (asAwsMode(process.env.AWS_MODE) === 'localstack' ? 'ops-events' : ''),
    TTL_MAP_CACHE_SEC: parseInt(process.env.TTL_MAP_CACHE_SEC ?? '60', 10),
    TTL_RANKINGS_CACHE_SEC: parseInt(process.env.TTL_RANKINGS_CACHE_SEC ?? '300', 10),
    S3_BUCKET: process.env.S3_BUCKET ?? (asAwsMode(process.env.AWS_MODE) === 'localstack' ? 'blue-resilience-local' : ''),
    RATE_LIMIT_WINDOW_MS: parseInt(process.env.RATE_LIMIT_WINDOW_MS ?? '60000', 10),
    RATE_LIMIT_MAX: parseInt(process.env.RATE_LIMIT_MAX ?? '100', 10),
};
//# sourceMappingURL=env.js.map