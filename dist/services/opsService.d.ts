import { AuthUser } from '../types';
export interface Campaign {
    id: string;
    tenant_id: string;
    objectives?: string;
    zones?: string[] | unknown;
    start_date?: string;
    end_date?: string;
    status: string;
    created_at: string;
    updated_at: string;
}
export interface Intervention {
    id: string;
    campaign_id: string;
    tenant_id: string;
    type: string;
    provider?: string;
    budget?: number;
    h3_ids: string[];
    status: string;
    created_at: string;
    updated_at: string;
}
export interface Assignment {
    id: string;
    intervention_id: string;
    assignee_id?: string;
    team_id?: string;
    role?: string;
    status: string;
    created_at: string;
}
export interface CreateCampaignInput {
    objectives?: string;
    zones?: string[] | unknown;
    start_date?: string;
    end_date?: string;
    status?: string;
}
export interface CreateInterventionInput {
    campaign_id: string;
    type: string;
    provider?: string;
    budget?: number;
    h3_ids: string[];
    status?: string;
}
export interface CreateAssignmentInput {
    intervention_id: string;
    assignee_id?: string;
    team_id?: string;
    role?: string;
    status?: string;
}
export declare function listCampaigns(user: AuthUser, _filters?: {
    status?: string;
}): Promise<Campaign[]>;
export declare function getCampaignById(user: AuthUser, id: string): Promise<Campaign | null>;
export declare function createCampaign(user: AuthUser, input: CreateCampaignInput): Promise<Campaign>;
export declare function updateCampaign(user: AuthUser, id: string, input: Partial<CreateCampaignInput>): Promise<Campaign | null>;
export declare function listInterventions(user: AuthUser, filters?: {
    campaign_id?: string;
    status?: string;
}): Promise<Intervention[]>;
export declare function getInterventionById(user: AuthUser, id: string): Promise<Intervention | null>;
export declare function createIntervention(user: AuthUser, input: CreateInterventionInput): Promise<Intervention>;
export declare function updateIntervention(user: AuthUser, id: string, input: Partial<CreateInterventionInput>): Promise<Intervention | null>;
export declare function listAssignments(user: AuthUser, filters?: {
    intervention_id?: string;
}): Promise<Assignment[]>;
export declare function getAssignmentById(user: AuthUser, id: string): Promise<Assignment | null>;
export declare function createAssignment(user: AuthUser, input: CreateAssignmentInput): Promise<Assignment>;
export declare function updateAssignment(user: AuthUser, id: string, input: Partial<CreateAssignmentInput>): Promise<Assignment | null>;
//# sourceMappingURL=opsService.d.ts.map