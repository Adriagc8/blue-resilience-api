'use strict';

exports.shorthands = undefined;

exports.up = function up(pgm) {
  pgm.createTable('interventions', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    campaign_id: { type: 'uuid', notNull: true, references: 'campaigns(id)', onDelete: 'CASCADE' },
    tenant_id: { type: 'varchar(255)', notNull: true },
    type: { type: 'varchar(100)', notNull: true },
    provider: { type: 'varchar(255)' },
    budget: { type: 'decimal(14,2)' },
    h3_ids: { type: 'jsonb', notNull: true, default: '[]' },
    status: { type: 'varchar(50)', notNull: true, default: 'draft' },
    evidence_refs: { type: 'jsonb', default: '[]' },
    onda_id: { type: 'varchar(255)' },
    mrv_report_id: { type: 'varchar(255)' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
  });
  pgm.createIndex('interventions', 'tenant_id');
  pgm.createIndex('interventions', 'campaign_id');
  pgm.createIndex('interventions', 'status');
};

exports.down = function down(pgm) {
  pgm.dropTable('interventions');
};
