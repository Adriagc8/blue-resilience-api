import { GetObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { getPool } from '../db/pool';
import { publishReportJob } from '../queue/jobPublisher';
import { env } from '../config/env';
import { AuthUser } from '../types';
import { v4 as uuidv4 } from 'uuid';

export interface ReportRecord {
  report_id: string;
  tenant_id: string;
  type: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  params?: Record<string, unknown>;
  s3_path?: string;
  created_at: string;
  completed_at?: string;
}

const pool = getPool();
const REPORT_DOWNLOAD_EXPIRY_SEC = 900; // 15 min
let s3Client: S3Client | null = null;

function parseBool(raw: string | undefined): boolean | undefined {
  if (raw === undefined || raw === '') return undefined;
  if (raw === 'true' || raw === '1') return true;
  if (raw === 'false' || raw === '0') return false;
  return undefined;
}

function getS3EndpointForClient(): string | undefined {
  const endpoint = env.S3_ENDPOINT_URL || env.AWS_ENDPOINT_URL;
  return endpoint || undefined;
}

function getS3EndpointForPresign(): string | undefined {
  const endpoint = env.S3_PRESIGN_ENDPOINT_URL || env.S3_ENDPOINT_URL || env.AWS_ENDPOINT_URL;
  return endpoint || undefined;
}

function getS3Client(): S3Client | null {
  if (env.AWS_MODE === 'mock') return null;
  if (!s3Client) {
    const endpoint = getS3EndpointForClient();
    const forcePathStyle =
      parseBool(env.S3_FORCE_PATH_STYLE) ?? (env.AWS_MODE === 'localstack' ? true : undefined);
    s3Client = new S3Client({
      region: env.AWS_REGION,
      ...(env.AWS_MODE === 'localstack' && endpoint ? { endpoint } : {}),
      ...(forcePathStyle !== undefined ? { forcePathStyle } : {}),
    });
  }
  return s3Client;
}

export async function createReport(
  user: AuthUser,
  type: string,
  params: Record<string, unknown>
): Promise<{ report_id: string }> {
  const report_id = uuidv4();
  await pool.query(
    `INSERT INTO reports (report_id, tenant_id, type, status, params)
     VALUES ($1, $2, $3, 'pending', $4)`,
    [report_id, user.tenant_id, type, JSON.stringify(params || {})]
  );
  await publishReportJob({ report_id, type, params: params || {} });
  return { report_id };
}

export async function listReports(user: AuthUser): Promise<ReportRecord[]> {
  const { rows } = await pool.query<ReportRecord & { params: string }>(
    `SELECT report_id, tenant_id, type, status, params, s3_path, created_at, completed_at
     FROM reports WHERE tenant_id = $1 ORDER BY created_at DESC`,
    [user.tenant_id]
  );
  return rows.map((r) => ({
    ...r,
    params: r.params ? (typeof r.params === 'string' ? JSON.parse(r.params) : r.params) : undefined,
  }));
}

export async function getReportById(user: AuthUser, reportId: string): Promise<ReportRecord | null> {
  const { rows } = await pool.query<ReportRecord & { params: string }>(
    `SELECT report_id, tenant_id, type, status, params, s3_path, created_at, completed_at
     FROM reports WHERE report_id = $1 AND tenant_id = $2`,
    [reportId, user.tenant_id]
  );
  if (!rows[0]) return null;
  const r = rows[0];
  return {
    ...r,
    params: r.params ? (typeof r.params === 'string' ? JSON.parse(r.params) : r.params) : undefined,
  };
}

export async function getDownloadUrl(user: AuthUser, reportId: string): Promise<string | null> {
  const report = await getReportById(user, reportId);
  if (!report || report.status !== 'completed' || !report.s3_path) return null;
  if (!env.S3_BUCKET) return null;
  if (env.AWS_MODE === 'mock') return null;

  // For presigning, we may want a different endpoint than the one used for in-container access.
  // This is helpful when the API runs in Docker but clients fetch downloads from the host.
  const endpoint = getS3EndpointForPresign();
  const forcePathStyle =
    parseBool(env.S3_FORCE_PATH_STYLE) ?? (env.AWS_MODE === 'localstack' ? true : undefined);
  const client =
    env.AWS_MODE === 'localstack' && endpoint
      ? new S3Client({
          region: env.AWS_REGION,
          endpoint,
          ...(forcePathStyle !== undefined ? { forcePathStyle } : {}),
        })
      : getS3Client() ?? new S3Client({ region: env.AWS_REGION });
  const command = new GetObjectCommand({
    Bucket: env.S3_BUCKET,
    Key: report.s3_path,
  });
  const url = await getSignedUrl(client, command, { expiresIn: REPORT_DOWNLOAD_EXPIRY_SEC });
  return url;
}
