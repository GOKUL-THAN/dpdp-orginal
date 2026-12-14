# ADR-002: Tenant Isolation and Database Strategy

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Database Engineer, Security Lead  
**Technical Story:** Define how tenant isolation is enforced at database, API, and infrastructure layers

---

## Context

The platform is multi-tenant (SaaS and dedicated deployments). **Tenant isolation is the #1 security requirement.** The specification mandates:

> "Acceptance: tenant A cannot access tenant B via APIs, workers, caches, search, exports, storage or connector jobs. Every configuration change audited."

> "RLS must not be the only tenant isolation mechanism. Enforce tenant checks in application services, jobs, caches, search, exports and object storage."

## Decision

**Implement Defense-in-Depth Tenant Isolation across ALL layers:**

### 1. Database Layer (PostgreSQL)

| Mechanism | Implementation | Scope |
|-----------|----------------|-------|
| **Tenant ID Column** | `tenant_id UUID NOT NULL` on every tenant-owned table | All tables except platform-level (platform_admins, system_config) |
| **Row-Level Security (RLS)** | `CREATE POLICY tenant_isolation ON table USING (tenant_id = current_setting('app.current_tenant_id')::uuid)` | Defence in depth ONLY |
| **Application-Enforced** | Every query builder adds `.where('tenant_id', '=', context.tenantId)` | Primary enforcement |
| **Unique Constraints** | Include `tenant_id` in composite unique indexes | Prevent cross-tenant collisions |
| **Foreign Keys** | Reference only within same tenant | `REFERENCES other_table(id, tenant_id)` |
| **Connection Pool** | Per-tenant pool optional for dedicated; shared pool with RLS for SaaS | Configurable per deployment |

**RLS Policy Template:**
```sql
-- Enable RLS
ALTER TABLE inventory.datasets ENABLE ROW LEVEL SECURITY;

-- Policy: users see only their tenant's data
CREATE POLICY tenant_isolation ON inventory.datasets
  USING (tenant_id = current_setting('app.current_tenant_id')::uuid);

-- Grant to application role
GRANT SELECT, INSERT, UPDATE, DELETE ON inventory.datasets TO app_role;
```

**Session Context Setup (per request):**
```sql
-- Executed at start of every DB transaction
SET LOCAL app.current_tenant_id = 'tenant-uuid-here';
SET LOCAL app.current_user_id = 'user-uuid-here';
SET LOCAL app.request_id = 'correlation-id-here';
```

### 2. API Layer (NestJS)

| Mechanism | Implementation |
|-----------|----------------|
| **Tenant Guard** | Global guard extracts `tenant_id` from JWT claims; validates against user's accessible tenants |
| **Tenant Context** | `AsyncLocalStorage` / `ClsService` holds `TenantContext { tenantId, userId, roles, permissions }` |
| **Repository Base** | All repositories extend `TenantAwareRepository` that auto-filters by `tenantId` |
| **Controller Decorator** | `@TenantScoped()` ensures tenant context exists |
| **Cross-Tenant Test** | Integration test suite: create Tenant A + B; assert 403/404 on cross-access |

### 3. Worker/Job Layer

| Mechanism | Implementation |
|-----------|----------------|
| **Job Payload** | Every job includes `tenant_id`; worker validates before processing |
| **Worker Context** | Job processor sets tenant context from job payload |
| **Queue Isolation** | Single queue with tenant_id in message; or per-tenant queues (configurable) |
| **Scheduled Jobs** | Scheduler includes tenant_id; multi-tenant scheduler iterates tenants |

### 4. Cache Layer (Redis)

| Mechanism | Implementation |
|-----------|----------------|
| **Key Prefixing** | All keys: `tenant:{tenantId}:cache:{key}` |
| **Namespace per Tenant** | Redis `SELECT` database per tenant (0-15) OR key prefix |
| **Invalidation** | Tenant-scoped; no cross-tenant key access |

### 5. Search Index (PostgreSQL FTS / OpenSearch)

| Mechanism | Implementation |
|-----------|----------------|
| **Tenant Field** | Every document has `tenant_id` keyword field |
| **Query Filter** | All searches add `filter: { term: { tenant_id: context.tenantId } }` |
| **Index per Tenant** | Optional: separate index per tenant for strict isolation |

### 6. Object Storage (S3/MinIO)

| Mechanism | Implementation |
|-----------|----------------|
| **Path Prefix** | `s3://bucket/tenant/{tenantId}/...` |
| **IAM Policies** | Per-tenant IAM roles (dedicated) OR application enforces prefix |
| **Presigned URLs** | Generated with tenant prefix validation |

### 7. Connector Plane

| Mechanism | Implementation |
|-----------|----------------|
| **Agent Identity** | X.509 cert with `tenant_id` in Subject CN / SAN |
| **Job Scope** | Job includes `tenant_id`; agent verifies matches its cert |
| **Queue Routing** | Agent polls tenant-specific queue / filters by tenant_id |
| **Revocation** | CRL/OCSP includes tenant_id; revoked agent blocked per tenant |

---

## Consequences

### Positive
- **Defense in depth:** Failure at one layer doesn't compromise isolation
- **Auditable:** Every layer logs tenant context
- **Testable:** Automated cross-tenant tests at each layer
- **Compliance:** Meets data residency, isolation requirements

### Negative
- **Complexity:** Tenant context propagation everywhere
- **Performance:** RLS adds query planning overhead (mitigated: indexes, partition)
- **Development discipline:** Must never bypass tenant-aware repositories

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Developer forgets tenant filter | Base repository class enforces; lint rule flags raw query builder |
| RLS policy gap | CI test: `EXPLAIN ANALYZE` shows RLS predicate; mutation testing |
| Cache key collision | Key prefix enforced by cache wrapper; integration test |
| Search index leakage | Tenant filter in search service; integration test |
| Object store path traversal | Path validation in storage service; penetration test |
| Worker processes wrong tenant job | Job signature includes tenant_id; worker validates |

---

## Implementation Checklist

- [ ] PostgreSQL RLS policies on all tenant tables
- [ ] NestJS `TenantContext` via `ClsService` (AsyncLocalStorage)
- [ ] Global `TenantGuard` on all routes
- [ ] `TenantAwareRepository` base class with auto-filter
- [ ] Redis key prefix wrapper (`CacheService`)
- [ ] Search service tenant filter
- [ ] Object storage path prefix validation
- [ ] Worker job tenant validation
- [ ] Connector agent cert tenant binding
- [ ] Cross-tenant integration test suite (API, DB, Cache, Search, Storage, Worker, Connector)
- [ ] Mutation testing for tenant isolation

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Separate database per tenant** | Operational overhead (migrations, backups, connections); not needed for SaaS scale |
| **Separate schema per tenant** | Same overhead; cross-tenant queries impossible; RLS simpler |
| **RLS only (no app enforcement)** | Spec explicitly forbids; RLS can be bypassed by superuser, migration scripts |
| **Application-only (no RLS)** | Defence in depth requires DB layer; RLS catches bugs in app layer |

---

## References

- Spec: Architecture README §3.2, §8.1, §8.2
- Spec: Claude Code Master Spec §4.2, §4.3, §5.1, §8.2
- PostgreSQL RLS Documentation
- NIST SP 800-53: SC-7 Boundary Protection, AC-3 Access Enforcement