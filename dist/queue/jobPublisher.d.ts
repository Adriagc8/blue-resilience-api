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
export declare function publishReportJob(_payload: {
    report_id: string;
    type: string;
    params: Record<string, unknown>;
}): Promise<void>;
export declare function publishInterventionCreated(payload: InterventionEventPayload): Promise<void>;
export declare function publishInterventionUpdated(payload: InterventionEventPayload): Promise<void>;
//# sourceMappingURL=jobPublisher.d.ts.map