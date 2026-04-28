'use strict';

exports.shorthands = undefined;

exports.up = function up(pgm) {
  pgm.createTable('assignments', {
    id: { type: 'uuid', primaryKey: true, default: pgm.func('gen_random_uuid()') },
    intervention_id: { type: 'uuid', notNull: true, references: 'interventions(id)', onDelete: 'CASCADE' },
    assignee_id: { type: 'varchar(255)' },
    team_id: { type: 'varchar(255)' },
    role: { type: 'varchar(100)' },
    status: { type: 'varchar(50)', notNull: true, default: 'pending' },
    created_at: { type: 'timestamptz', notNull: true, default: pgm.func('current_timestamp') },
  });
  pgm.createIndex('assignments', 'intervention_id');
  pgm.createIndex('assignments', 'status');
};

exports.down = function down(pgm) {
  pgm.dropTable('assignments');
};
