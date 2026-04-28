export type AwsMode = 'aws' | 'localstack' | 'mock';
export declare const env: {
    readonly NODE_ENV: string;
    readonly PORT: number;
    readonly DATABASE_URL: string;
    readonly REDIS_URL: string;
    readonly JWKS_URI: string;
    readonly JWT_ISSUER: string;
    readonly JWT_AUDIENCE: string;
    readonly AWS_MODE: AwsMode;
    readonly AWS_REGION: string;
    readonly AWS_ENDPOINT_URL: string;
    readonly SQS_ENDPOINT_URL: string;
    readonly S3_ENDPOINT_URL: string;
    /**
     * If set, presigned S3 URLs will use this endpoint when signing.
     * Useful to make URLs reachable from the host while running the API in Docker.
     */
    readonly S3_PRESIGN_ENDPOINT_URL: string;
    /** Force S3 path-style addressing (recommended for LocalStack). */
    readonly S3_FORCE_PATH_STYLE: string;
    /**
     * SQS queue config can be either a QueueUrl (starts with http) or a QueueName.
     * - In AWS mode, leave empty to disable publishing.
     * - In LocalStack mode, defaults to queue names if not provided.
     */
    readonly SQS_QUEUE_REPORT_JOBS: string;
    readonly SQS_QUEUE_OPS_EVENTS: string;
    readonly TTL_MAP_CACHE_SEC: number;
    readonly TTL_RANKINGS_CACHE_SEC: number;
    readonly S3_BUCKET: string;
    readonly RATE_LIMIT_WINDOW_MS: number;
    readonly RATE_LIMIT_MAX: number;
};
//# sourceMappingURL=env.d.ts.map