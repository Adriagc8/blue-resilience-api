'use strict';

exports.shorthands = undefined;

exports.up = function up(pgm) {
  pgm.createTable('campaigns', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    tenant_id: { type: 'varchar(255)', notNull: true },
    objectives: { type: 'text' },
    zones: { type: 'jsonb' },
    start_date: { type: 'timestamptz' },
    end_date: { type: 'timestamptz' },
    status: { type: 'varchar(50)', notNull: true, default: 'draft' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
  });
  pgm.createIndex('campaigns', 'tenant_id');
  pgm.createIndex('campaigns', 'status');
  pgm.createIndex('campaigns', ['start_date', 'end_date']);
};

exports.down = function down(pgm) {
  pgm.dropTable('campaigns');
};
