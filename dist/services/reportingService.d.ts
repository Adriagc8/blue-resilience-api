import { AuthUser } from '../types';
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
export declare function createReport(user: AuthUser, type: string, params: Record<string, unknown>): Promise<{
    report_id: string;
}>;
export declare function listReports(user: AuthUser): Promise<ReportRecord[]>;
export declare function getReportById(user: AuthUser, reportId: string): Promise<ReportRecord | null>;
export declare function getDownloadUrl(user: AuthUser, reportId: string): Promise<string | null>;
//# sourceMappingURL=reportingService.d.ts.map