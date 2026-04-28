'use strict';

exports.shorthands = undefined;

exports.up = function up(pgm) {
  pgm.createTable('reports', {
    report_id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    tenant_id: { type: 'varchar(255)', notNull: true },
    type: { type: 'varchar(100)', notNull: true },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' },
    params: { type: 'jsonb', default: '{}' },
    s3_path: { type: 'varchar(1024)' },
    error_message: { type: 'text' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
    completed_at: { type: 'timestamptz' },
  });
  pgm.createIndex('reports', 'tenant_id');
  pgm.createIndex('reports', 'status');
};

exports.down = function down(pgm) {
  pgm.dropTable('reports');
};
