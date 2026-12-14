import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1682300800001 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // === Core Tables ===

    // tenants
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS tenants (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        deployment_model VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    // legal_entities
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS legal_entities (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id),
        legal_name VARCHAR(255) NOT NULL,
      jurisdiction VARCHAR(100),
      parent_id UUID REFERENCES legal_entities(id),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    // users
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID NOT NULL REFERENCES tenants(id),
        legal_entity_id UUID REFERENCES legal_entities(id),
        email VARCHAR(255) UNIQUE NOT NULL,
        first_name VARCHAR(100),
        last_name VARCHAR(100),
        password_hash VARCHAR(255),
        mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
        status VARCHAR(50) NOT NULL DEFAULT 'active',
        last_login_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    // roles
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS roles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        is_system BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    // permissions
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS permissions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(100) NOT NULL UNIQUE,
        description TEXT,
        resource VARCHAR(100) NOT NULL,
        action VARCHAR(50) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    // user_roles (junction table)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS user_roles (
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, role_id)
    `);

    // role_permissions (junction table)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS role_permissions (
        role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
        permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
        PRIMARY KEY (role_id, permission_id)
    `);

    // === Tenant Isolation ===

    // Tenant isolation is enforced at the application and RLS policy layers.

    // === Audit ===

    // audit_events
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS audit_events (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        event_id VARCHAR(100) NOT NULL UNIQUE,
        tenant_id UUID NOT NULL,
        actor_type VARCHAR(50) NOT NULL,
        actor_id UUID NOT NULL,
        action VARCHAR(100) NOT NULL,
        target_type VARCHAR(100) NOT NULL,
        target_id UUID,
        target_repr JSONB,
        timestamp_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        source_ip INET,
        user_agent TEXT,
        correlation_id UUID,
        workflow_id UUID,
        job_id UUID,
        policy_decision VARCHAR(50),
        policy_reason TEXT,
        policy_version VARCHAR(50),
        approval_chain JSONB,
        before_state_hash VARCHAR(64),
        after_state_hash VARCHAR(64),
        result VARCHAR(50) NOT NULL,
        error_code VARCHAR(100),
        error_message TEXT,
        evidence_refs JSONB,
        hash_chain_prev VARCHAR(64) NOT NULL,
        hash_chain_curr VARCHAR(64) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    `);

    // === Indexes for audit_events ===
    await queryRunner.query(`CREATE INDEX idx_audit_events_tenant_time ON audit_events (tenant_id, timestamp_utc DESC)`);
    await queryRunner.query(`CREATE INDEX idx_audit_events_correlation ON audit_events (correlation_id)`);
    await queryRunner.query(`CREATE INDEX idx_audit_events_actor ON audit_events (actor_type, actor_id)`);
    await queryRunner.query(`CREATE INDEX idx_audit_events_target ON audit_events (target_type, target_id)`);
    await queryRunner.query(`CREATE INDEX idx_audit_events_hash_chain ON audit_events (tenant_id, hash_chain_curr)`);

    // === Compliance Mapping Tables ===

    // legal_controls
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS legal_controls (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        tenant_id UUID REFERENCES tenants(id),
        control_id VARCHAR(100) NOT NULL,
        instrument_name VARCHAR(200) NOT NULL,
        instrument_type VARCHAR(50) NOT NULL,
        notification_number VARCHAR(100),
        section_or_rule VARCHAR(100) NOT NULL,
        official_source_url TEXT NOT NULL,
        publication_date DATE NOT NULL,
        effective_from DATE NOT NULL,
        effective_to DATE,
        applicability_conditions JSONB,
        plain_language_requirement TEXT NOT NULL,
        classification VARCHAR(50) NOT NULL DEFAULT 'STATUTORY_REQUIREMENT',
        product_control_mapping JSONB,
        evidence_requirements JSONB,
        interpretation_owner VARCHAR(100) NOT NULL,
        legal_review_status VARCHAR(50) NOT NULL DEFAULT 'NOT_REVIEWED',
        last_reviewed_at TIMESTAMPTZ,
        supersedes_control_id UUID REFERENCES legal_controls(id),
        notes TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        UNIQUE (tenant_id, control_id, effective_from)
    `);

    await queryRunner.query(`CREATE INDEX idx_legal_controls_tenant_effective ON legal_controls(tenant_id, effective_from, effective_to)`);
    await queryRunner.query(`CREATE INDEX idx_legal_controls_control_id ON legal_controls(control_id)`);
    await queryRunner.query(`CREATE INDEX idx_legal_controls_classification ON legal_controls(classification)`);
    await queryRunner.query(`CREATE INDEX idx_legal_controls_review_status ON legal_controls(legal_review_status)`);

    // === Row-Level Security ===
    await queryRunner.query(`ALTER TABLE legal_entities ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE users ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE audit_events ENABLE ROW LEVEL SECURITY`);
    await queryRunner.query(`ALTER TABLE legal_controls ENABLE ROW LEVEL SECURITY`);

    await queryRunner.query(`
      CREATE POLICY legal_entities_tenant_isolation ON legal_entities
      USING (tenant_id::text = current_setting('app.current_tenant_id', true))
      WITH CHECK (tenant_id::text = current_setting('app.current_tenant_id', true))
    `);
    await queryRunner.query(`
      CREATE POLICY users_tenant_isolation ON users
      USING (tenant_id::text = current_setting('app.current_tenant_id', true))
      WITH CHECK (tenant_id::text = current_setting('app.current_tenant_id', true))
    `);
    await queryRunner.query(`
      CREATE POLICY audit_events_tenant_isolation ON audit_events
      USING (tenant_id::text = current_setting('app.current_tenant_id', true))
      WITH CHECK (tenant_id::text = current_setting('app.current_tenant_id', true))
    `);
    await queryRunner.query(`
      CREATE POLICY legal_controls_tenant_isolation ON legal_controls
      USING (tenant_id IS NULL OR tenant_id::text = current_setting('app.current_tenant_id', true))
      WITH CHECK (tenant_id IS NULL OR tenant_id::text = current_setting('app.current_tenant_id', true))
    `);

    // === Seed Data: Initial Tenants ===
    await queryRunner.query(`
      INSERT INTO tenants (name, deployment_model, status) VALUES ('Tenant A', 'saas', 'active') ON CONFLICT DO NOTHING
    `);

    await queryRunner.query(`
      INSERT INTO tenants (name, deployment_model, status) VALUES ('Tenant B', 'saas', 'active') ON CONFLICT DO NOTHING
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS legal_controls`);
    await queryRunner.query(`DROP TABLE IF EXISTS audit_events`);
    await queryRunner.query(`DROP TABLE IF EXISTS role_permissions`);
    await queryRunner.query(`DROP TABLE IF EXISTS user_roles`);
    await queryRunner.query(`DROP TABLE IF EXISTS permissions`);
    await queryRunner.query(`DROP TABLE IF EXISTS roles`);
    await queryRunner.query(`DROP TABLE IF EXISTS users`);
    await queryRunner.query(`DROP TABLE IF EXISTS legal_entities`);
    await queryRunner.query(`DROP TABLE IF EXISTS tenants`);
  }
}