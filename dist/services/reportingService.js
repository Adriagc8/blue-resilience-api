"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReport = createReport;
exports.listReports = listReports;
exports.getReportById = getReportById;
exports.getDownloadUrl = getDownloadUrl;
const client_s3_1 = require("@aws-sdk/client-s3");
const s3_request_presigner_1 = require("@aws-sdk/s3-request-presigner");
const pool_1 = require("../db/pool");
const jobPublisher_1 = require("../queue/jobPublisher");
const env_1 = require("../config/env");
const uuid_1 = require("uuid");
const pool = (0, pool_1.getPool)();
const REPORT_DOWNLOAD_EXPIRY_SEC = 900; // 15 min
let s3Client = null;
function parseBool(raw) {
    if (raw === undefined || raw === '')
        return undefined;
    if (raw === 'true' || raw === '1')
        return true;
    if (raw === 'false' || raw === '0')
        return false;
    return undefined;
}
function getS3EndpointForClient() {
    const endpoint = env_1.env.S3_ENDPOINT_URL || env_1.env.AWS_ENDPOINT_URL;
    return endpoint || undefined;
}
function getS3EndpointForPresign() {
    const endpoint = env_1.env.S3_PRESIGN_ENDPOINT_URL || env_1.env.S3_ENDPOINT_URL || env_1.env.AWS_ENDPOINT_URL;
    return endpoint || undefined;
}
function getS3Client() {
    if (env_1.env.AWS_MODE === 'mock')
        return null;
    if (!s3Client) {
        const endpoint = getS3EndpointForClient();
        const forcePathStyle = parseBool(env_1.env.S3_FORCE_PATH_STYLE) ?? (env_1.env.AWS_MODE === 'localstack' ? true : undefined);
        s3Client = new client_s3_1.S3Client({
            region: env_1.env.AWS_REGION,
            ...(env_1.env.AWS_MODE === 'localstack' && endpoint ? { endpoint } : {}),
            ...(forcePathStyle !== undefined ? { forcePathStyle } : {}),
        });
    }
    return s3Client;
}
async function createReport(user, type, params) {
    const report_id = (0, uuid_1.v4)();
    await pool.query(`INSERT INTO reports (report_id, tenant_id, type, status, params)
     VALUES ($1, $2, $3, 'pending', $4)`, [report_id, user.tenant_id, type, JSON.stringify(params || {})]);
    await (0, jobPublisher_1.publishReportJob)({ report_id, type, params: params || {} });
    return { report_id };
}
async function listReports(user) {
    const { rows } = await pool.query(`SELECT report_id, tenant_id, type, status, params, s3_path, created_at, completed_at
     FROM reports WHERE tenant_id = $1 ORDER BY created_at DESC`, [user.tenant_id]);
    return rows.map((r) => ({
        ...r,
        params: r.params ? (typeof r.params === 'string' ? JSON.parse(r.params) : r.params) : undefined,
    }));
}
async function getReportById(user, reportId) {
    const { rows } = await pool.query(`SELECT report_id, tenant_id, type, status, params, s3_path, created_at, completed_at
     FROM reports WHERE report_id = $1 AND tenant_id = $2`, [reportId, user.tenant_id]);
    if (!rows[0])
        return null;
    const r = rows[0];
    return {
        ...r,
        params: r.params ? (typeof r.params === 'string' ? JSON.parse(r.params) : r.params) : undefined,
    };
}
async function getDownloadUrl(user, reportId) {
    const report = await getReportById(user, reportId);
    if (!report || report.status !== 'completed' || !report.s3_path)
        return null;
    if (!env_1.env.S3_BUCKET)
        return null;
    if (env_1.env.AWS_MODE === 'mock')
        return null;
    // For presigning, we may want a different endpoint than the one used for in-container access.
    // This is helpful when the API runs in Docker but clients fetch downloads from the host.
    const endpoint = getS3EndpointForPresign();
    const forcePathStyle = parseBool(env_1.env.S3_FORCE_PATH_STYLE) ?? (env_1.env.AWS_MODE === 'localstack' ? true : undefined);
    const client = env_1.env.AWS_MODE === 'localstack' && endpoint
        ? new client_s3_1.S3Client({
            region: env_1.env.AWS_REGION,
            endpoint,
            ...(forcePathStyle !== undefined ? { forcePathStyle } : {}),
        })
        : getS3Client() ?? new client_s3_1.S3Client({ region: env_1.env.AWS_REGION });
    const command = new client_s3_1.GetObjectCommand({
        Bucket: env_1.env.S3_BUCKET,
        Key: report.s3_path,
    });
    const url = await (0, s3_request_presigner_1.getSignedUrl)(client, command, { expiresIn: REPORT_DOWNLOAD_EXPIRY_SEC });
    return url;
}
//# sourceMappingURL=reportingService.js.map