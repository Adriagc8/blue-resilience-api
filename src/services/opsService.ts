import { AuthUser } from '../types';
import { getPool } from '../db/pool';
import { publishInterventionCreated, publishInterventionUpdated } from '../queue/jobPublisher';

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

const pool = getPool();

export async function listCampaigns(user: AuthUser, _filters?: { status?: string }): Promise<Campaign[]> {
  const { rows } = await pool.query<Campaign>(
    `SELECT id, tenant_id, objectives, zones, start_date, end_date, status, created_at, updated_at
     FROM campaigns WHERE tenant_id = $1 ORDER BY created_at DESC`,
    [user.tenant_id]
  );
  return rows;
}

export async function getCampaignById(user: AuthUser, id: string): Promise<Campaign | null> {
  const { rows } = await pool.query<Campaign>(
    `SELECT id, tenant_id, objectives, zones, start_date, end_date, status, created_at, updated_at
     FROM campaigns WHERE id = $1 AND tenant_id = $2`,
    [id, user.tenant_id]
  );
  return rows[0] ?? null;
}

export async function createCampaign(user: AuthUser, input: CreateCampaignInput): Promise<Campaign> {
  const { rows } = await pool.query<Campaign>(
    `INSERT INTO campaigns (tenant_id, objectives, zones, start_date, end_date, status)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING id, tenant_id, objectives, zones, start_date, end_date, status, created_at, updated_at`,
    [
      user.tenant_id,
      input.objectives ?? null,
      input.zones ? JSON.stringify(input.zones) : null,
      input.start_date ?? null,
      input.end_date ?? null,
      input.status ?? 'draft',
    ]
  );
  return rows[0];
}

export async function updateCampaign(user: AuthUser, id: string, input: Partial<CreateCampaignInput>): Promise<Campaign | null> {
  const existing = await getCampaignById(user, id);
  if (!existing) return null;
  const objectives = input.objectives !== undefined ? input.objectives : existing.objectives;
  const zones = input.zones !== undefined ? input.zones : existing.zones;
  const start_date = input.start_date !== undefined ? input.start_date : existing.start_date;
  const end_date = input.end_date !== undefined ? input.end_date : existing.end_date;
  const status = input.status !== undefined ? input.status : existing.status;
  const { rows } = await pool.query<Campaign>(
    `UPDATE campaigns SET objectives = $2, zones = $3, start_date = $4, end_date = $5, status = $6, updated_at = current_timestamp
     WHERE id = $1 AND tenant_id = $7
     RETURNING id, tenant_id, objectives, zones, start_date, end_date, status, created_at, updated_at`,
    [id, objectives, zones ? JSON.stringify(zones) : null, start_date, end_date, status, user.tenant_id]
  );
  return rows[0] ?? null;
}

export async function listInterventions(user: AuthUser, filters?: { campaign_id?: string; status?: string }): Promise<Intervention[]> {
  let sql = `SELECT id, campaign_id, tenant_id, type, provider, budget, h3_ids, status, created_at, updated_at
             FROM interventions WHERE tenant_id = $1`;
  const params: unknown[] = [user.tenant_id];
  if (filters?.campaign_id) {
    params.push(filters.campaign_id);
    sql += ` AND campaign_id = $${params.length}`;
  }
  if (filters?.status) {
    params.push(filters.status);
    sql += ` AND status = $${params.length}`;
  }
  sql += ' ORDER BY created_at DESC';
  const { rows } = await pool.query<Intervention>(sql, params);
  return rows;
}

export async function getInterventionById(user: AuthUser, id: string): Promise<Intervention | null> {
  const { rows } = await pool.query<Intervention>(
    `SELECT id, campaign_id, tenant_id, type, provider, budget, h3_ids, status, created_at, updated_at
     FROM interventions WHERE id = $1 AND tenant_id = $2`,
    [id, user.tenant_id]
  );
  return rows[0] ?? null;
}

export async function createIntervention(user: AuthUser, input: CreateInterventionInput): Promise<Intervention> {
  const { rows } = await pool.query<Intervention & { h3_ids: string | string[] }>(
    `INSERT INTO interventions (campaign_id, tenant_id, type, provider, budget, h3_ids, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, campaign_id, tenant_id, type, provider, budget, h3_ids, status, created_at, updated_at`,
    [
      input.campaign_id,
      user.tenant_id,
      input.type,
      input.provider ?? null,
      input.budget ?? null,
      JSON.stringify(input.h3_ids || []),
      input.status ?? 'draft',
    ]
  );
  const row = rows[0];
  const h3_ids = Array.isArray(row.h3_ids) ? row.h3_ids : (typeof row.h3_ids === 'string' ? JSON.parse(row.h3_ids) : []);
  await publishInterventionCreated({
    intervention_id: row.id,
    campaign_id: row.campaign_id,
    h3_ids,
    type: row.type,
    status: row.status,
    tenant_id: row.tenant_id,
    timestamp: row.created_at,
    provider_id: row.provider ?? undefined,
  });
  return { ...row, h3_ids };
}

export async function updateIntervention(user: AuthUser, id: string, input: Partial<CreateInterventionInput>): Promise<Intervention | null> {
  const existing = await getInterventionById(user, id);
  if (!existing) return null;
  const type = input.type !== undefined ? input.type : existing.type;
  const provider = input.provider !== undefined ? input.provider : existing.provider;
  const budget = input.budget !== undefined ? input.budget : (existing as { budget?: number }).budget;
  const h3_ids = input.h3_ids !== undefined ? input.h3_ids : existing.h3_ids;
  const status = input.status !== undefined ? input.status : existing.status;
  const { rows } = await pool.query<Intervention & { h3_ids: string | string[] }>(
    `UPDATE interventions SET type = $2, provider = $3, budget = $4, h3_ids = $5, status = $6, updated_at = current_timestamp
     WHERE id = $1 AND tenant_id = $7
     RETURNING id, campaign_id, tenant_id, type, provider, budget, h3_ids, status, created_at, updated_at`,
    [id, type, provider ?? null, budget ?? null, JSON.stringify(h3_ids), status, user.tenant_id]
  );
  const row = rows[0];
  if (!row) return null;
  const h3IdsArr = Array.isArray(row.h3_ids) ? row.h3_ids : (typeof row.h3_ids === 'string' ? JSON.parse(row.h3_ids) : []);
  await publishInterventionUpdated({
    intervention_id: row.id,
    campaign_id: row.campaign_id,
    h3_ids: h3IdsArr,
    type: row.type,
    status: row.status,
    tenant_id: row.tenant_id,
    timestamp: row.updated_at,
    provider_id: row.provider ?? undefined,
  });
  return { ...row, h3_ids: h3IdsArr };
}

export async function listAssignments(user: AuthUser, filters?: { intervention_id?: string }): Promise<Assignment[]> {
  let sql = `SELECT a.id, a.intervention_id, a.assignee_id, a.team_id, a.role, a.status, a.created_at
             FROM assignments a
             JOIN interventions i ON a.intervention_id = i.id
             WHERE i.tenant_id = $1`;
  const params: unknown[] = [user.tenant_id];
  if (filters?.intervention_id) {
    params.push(filters.intervention_id);
    sql += ` AND a.intervention_id = $${params.length}`;
  }
  sql += ' ORDER BY a.created_at DESC';
  const { rows } = await pool.query<Assignment>(sql, params);
  return rows;
}

export async function getAssignmentById(user: AuthUser, id: string): Promise<Assignment | null> {
  const { rows } = await pool.query<Assignment>(
    `SELECT a.id, a.intervention_id, a.assignee_id, a.team_id, a.role, a.status, a.created_at
     FROM assignments a JOIN interventions i ON a.intervention_id = i.id
     WHERE a.id = $1 AND i.tenant_id = $2`,
    [id, user.tenant_id]
  );
  return rows[0] ?? null;
}

export async function createAssignment(user: AuthUser, input: CreateAssignmentInput): Promise<Assignment> {
  const intervention = await getInterventionById(user, input.intervention_id);
  if (!intervention) throw new Error('Intervention not found or access denied');
  const { rows } = await pool.query<Assignment>(
    `INSERT INTO assignments (intervention_id, assignee_id, team_id, role, status)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, intervention_id, assignee_id, team_id, role, status, created_at`,
    [input.intervention_id, input.assignee_id ?? null, input.team_id ?? null, input.role ?? null, input.status ?? 'pending']
  );
  return rows[0];
}

export async function updateAssignment(user: AuthUser, id: string, input: Partial<CreateAssignmentInput>): Promise<Assignment | null> {
  const existing = await getAssignmentById(user, id);
  if (!existing) return null;
  const status = input.status !== undefined ? input.status : existing.status;
  const { rows } = await pool.query<Assignment>(
    `UPDATE assignments SET status = $2
     WHERE id = $1
     AND intervention_id IN (SELECT id FROM interventions WHERE tenant_id = $3)
     RETURNING id, intervention_id, assignee_id, team_id, role, status, created_at`,
    [id, status, user.tenant_id]
  );
  return rows[0] ?? null;
}
