# Task Breakdown

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Pending Approval  
**Format:** `TASK-ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status`

---

## Stage 0: Repository Discovery & Planning

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T001 | 0 | Initialize git repository | - | Architect | `git status` clean, initial commit | ✅ Done |
| T002 | 0 | Create directory structure per spec | - | Architect | All directories from spec §7.3 exist | ✅ Done |
| T003 | 0 | Copy reference documents to `docs/reference/` | T002 | Architect | Both MD files present and readable | ✅ Done |
| T004 | 0 | Create REPOSITORY_ASSESSMENT.md | T003 | Architect | Assessment complete per prompt §11.9 | ✅ Done |
| T005 | 0 | Create IMPLEMENTATION_PLAN.md | T003 | Architect | All stages, gates, criteria defined | ✅ Done |
| T006 | 0 | Create TASKS.md | T005 | Architect | All tasks listed with dependencies | 🔄 In Progress |
| T007 | 0 | Create ASSUMPTIONS_AND_OPEN_QUESTIONS.md | T003 | Architect | All blocking decisions documented | 🔄 Pending |
| T008 | 0 | Create COMPLIANCE_MAPPING.md | T003 | Architect | Legal controls mapped to features | 🔄 Pending |
| T009 | 0 | Create THREAT_MODEL.md | T003 | Architect | Assets, boundaries, threats, mitigations | 🔄 Pending |
| T010 | 0 | Create DATA_FLOW.md | T003 | Architect | Data flows, transfer boundaries | 🔄 Pending |
| T011 | 0 | Create ADR-001 through ADR-012 | T005 | Architect | All 12 ADRs drafted with context/decision | 🔄 Pending |
| T012 | 0 | Create system-context.mmd diagram | T003 | Architect | Mermaid diagram at `docs/architecture/system-context.mmd` | 🔄 Pending |
| T013 | 0 | Propose first vertical slice with commands | T005, T011 | Architect | Exact files, commands, test plan | 🔄 Pending |
| T014 | 0 | Stage 0 review and approval | T006-T013 | Product Owner | All docs approved; first slice approved | ⏳ Blocked |

---

## Stage 1: Secure Platform Foundation

### 1.1 Project Scaffold & Tooling

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T101 | 1 | Initialize monorepo with Turborepo/Nx | T014 | Platform | `pnpm install` works; builds all packages | ⏳ Pending |
| T102 | 1 | Configure TypeScript, ESLint, Prettier | T101 | Platform | `pnpm lint`, `pnpm typecheck`, `pnpm format` pass | ⏳ Pending |
| T103 | 1 | Create `.env.example` with all required variables | T101 | Platform | No real secrets; placeholders only | ⏳ Pending |
| T104 | 1 | Create docker-compose.yml for local dev | T101 | Platform | `docker-compose up -d` starts PG, Redis, RabbitMQ, MinIO, Keycloak | ⏳ Pending |
| T105 | 1 | Configure GitHub Actions CI pipeline | T101 | Platform | Format, lint, typecheck, unit, SAST, SCA, secret scan on PR | ⏳ Pending |
| T106 | 1 | Add health/readiness endpoint library | T101 | Backend | `/health`, `/ready` respond correctly | ⏳ Pending |

### 1.2 Database & Migrations

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T110 | 1 | Set up migration framework (Prisma/Kysely/pg-migrate) | T101 | Backend | `pnpm migrate` creates schema from empty DB | ⏳ Pending |
| T111 | 1 | Create core tenant/organisation migrations | T110 | Backend | `tenants`, `legal_entities`, `business_units` tables with UUID, tenant_id, UTC timestamps | ⏳ Pending |
| T112 | 1 | Create user/role/permission migrations | T110 | Backend | `users`, `roles`, `permissions`, `user_roles` with RLS policies | ⏳ Pending |
| T113 | 1 | Create audit_events table + RLS | T110 | Backend | Append-only, hash-chained, tenant-scoped, indexed | ⏳ Pending |
| T114 | 1 | Create system/connectors base migrations | T110 | Backend | `systems`, `connectors`, `connector_jobs` tables | ⏳ Pending |
| T115 | 1 | Seed development data (Tenant A, Tenant B, admin users) | T111, T112 | Backend | `pnpm seed` creates test tenants without real PII | ⏳ Pending |

### 1.3 Identity & Access

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T120 | 1 | Implement OIDC integration (Keycloak dev) | T112 | Backend | Login via Keycloak; JWT validation; tenant claim | ⏳ Pending |
| T121 | 1 | Implement RBAC + ABAC authorization | T120 | Backend | Deny by default; object/function checks on every API | ⏳ Pending |
| T122 | 1 | Implement service identities for connectors | T120 | Backend | mTLS cert validation; connector-scoped permissions | ⏳ Pending |
| T123 | 1 | Session management & revocation | T120 | Backend | Short-lived tokens; immediate revocation; JIT admin | ⏳ Pending |
| T124 | 1 | MFA enforcement for privileged roles | T120 | Backend | Required for admin, privacy, legal, security roles | ⏳ Pending |

### 1.4 Audit & Observability

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T130 | 1 | Implement structured logging with redaction | T101 | Backend | No PII/secrets in logs; correlation IDs propagated | ⏳ Pending |
| T131 | 1 | Implement audit event pipeline | T113 | Backend | Every sensitive action creates audit event with required fields | ⏳ Pending |
| T132 | 1 | Configure OpenTelemetry + Prometheus + Grafana | T104 | Platform | Metrics, traces, logs collected; dashboards accessible | ⏳ Pending |

### 1.5 Frontend Shell

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T140 | 1 | Create Next.js admin-web app scaffold | T101 | Frontend | Builds; TypeScript strict; Tailwind/design system | ⏳ Pending |
| T141 | 1 | Create Next.js principal-portal app scaffold | T101 | Frontend | Separate route boundary; stricter isolation | ⏳ Pending |
| T142 | 1 | Implement authentication UI (login, MFA, session) | T120, T140 | Frontend | OIDC flow works; tenant context established | ⏳ Pending |
| T143 | 1 | Implement basic navigation per spec §10 | T140 | Frontend | 16 nav items; responsive; accessible | ⏳ Pending |

### 1.6 Stage 1 Gate Tests

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T150 | 1 | Cross-tenant isolation test suite | T111-T114, T121 | QA | API, DB, worker, cache, search, storage isolation verified | ⏳ Pending |
| T151 | 1 | Authentication/authorization test suite | T120-T124 | QA | Unauthenticated fails; privileged enforced; MFA tested | ⏳ Pending |
| T152 | 1 | Audit event test suite | T131 | QA | User/permission changes audited; hash chain valid | ⏳ Pending |
| T153 | 1 | Local dev environment smoke test | T104, T115 | Platform | `docker-compose up` → migrate → seed → API healthy | ⏳ Pending |

---

## Stage 2: Connector Foundation & Inventory

### 2.1 Connector Agent (Go)

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T201 | 2 | Scaffold Go connector agent project | T014 | Connector | Builds; cross-compiles Linux/Windows/macOS | ⏳ Pending |
| T202 | 2 | Implement mTLS client with certificate rotation | T201 | Connector | Outbound mTLS; cert expiry monitoring; rotation | ⏳ Pending |
| T203 | 2 | Implement bootstrap enrolment flow | T201 | Connector | One-time token → cert exchange → authenticated | ⏳ Pending |
| T204 | 2 | Implement signed job verification | T201 | Connector | Validates signature, tenant, scope, expiry, nonce, operation | ⏳ Pending |
| T205 | 2 | Implement local encrypted work queue | T201 | Connector | AES-256-GCM; persistent; replay protection | ⏳ Pending |
| T206 | 2 | Implement health/heartbeat reporting | T201 | Connector | Periodic status, version, capabilities to control plane | ⏳ Pending |
| T207 | 2 | Implement typed operation allowlist | T204 | Connector | Only `DISCOVER_METADATA` allowed by default | ⏳ Pending |
| T208 | 2 | Implement signed binary verification | T201 | Connector | Verifies own signature on startup; rejects tampered | ⏳ Pending |
| T209 | 2 | Implement local PII redaction in logs | T201 | Connector | No raw values in agent logs; structured output | ⏳ Pending |

### 2.2 Connector Control Plane

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T220 | 2 | Connector registry API | T114 | Backend | Register, list, get, revoke, rotate certs | ⏳ Pending |
| T221 | 2 | Bootstrap token issuance API | T220 | Backend | One-time, short-lived, tenant-scoped | ⏳ Pending |
| T222 | 2 | Certificate authority / issuance service | T220 | Backend | Issues short-lived certs; CRL/OCSP; rotation | ⏳ Pending |
| T223 | 2 | Signed job creation & queueing | T220 | Backend | Creates jobs with signature, scope, expiry, nonce | ⏳ Pending |
| T224 | 2 | Job status tracking & agent health | T223 | Backend | Polling, heartbeat, timeout, retry, dead-letter | ⏳ Pending |
| T225 | 2 | Connector revocation enforcement | T220 | Backend | Revoked agent blocked from polling/executing | ⏳ Pending |

### 2.3 PostgreSQL Discovery Adapter

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T230 | 2 | PostgreSQL metadata scanner (read-only) | T207 | Connector | Discovers schemas, tables, columns, types, constraints | ⏳ Pending |
| T231 | 2 | Local classification engine | T230 | Connector | Pattern-based; confidence scores; no raw values sent | ⏳ Pending |
| T232 | 2 | Minimised result formatter | T231 | Connector | Outputs: category, confidence, aggregates only | ⏳ Pending |
| T233 | 2 | Scan evidence generator | T230 | Connector | Timestamp, mode, coverage, errors, limitations | ⏳ Pending |

### 2.4 Inventory API & UI

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T240 | 2 | Inventory API (datasets, data_elements) | T114 | Backend | CRUD with tenant isolation; pagination; filtering | ⏳ Pending |
| T241 | 2 | Discovery job API | T223 | Backend | Create, monitor, cancel, view results | ⏳ Pending |
| T242 | 2 | Inventory UI - source registration | T140, T240 | Frontend | Register PostgreSQL source; select scan mode | ⏳ Pending |
| T243 | 2 | Inventory UI - scan results | T240, T241 | Frontend | Shows schema/table/column; mode; freshness; confidence | ⏳ Pending |

### 2.5 Stage 2 Gate Tests

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T250 | 2 | Connector protocol contract tests | T202-T208 | QA | Invalid/expired/replayed/out-of-scope jobs rejected | ⏳ Pending |
| T251 | 2 | Connector revocation test | T225 | QA | Revoked agent cannot poll or execute | ⏳ Pending |
| T252 | 2 | Read-only default enforcement test | T230 | QA | Agent never writes without explicit remediation job | ⏳ Pending |
| T253 | 2 | No raw values in central results test | T232 | QA | Only category, confidence, aggregates received | ⏳ Pending |
| T254 | 2 | Scan limitations visibility test | T243 | QA | UI shows mode, coverage, exclusions, errors | ⏳ Pending |

---

## Stage 3: First Vertical Slice - PostgreSQL Discovery (MVP Demo)

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T301 | 3 | End-to-end test: Tenant A registers source | T242 | QA | Source created; visible to Tenant A only | ⏳ Pending |
| T302 | 3 | End-to-end test: Connector enrolment | T203, T221 | QA | Bootstrap token → cert → mTLS established | ⏳ Pending |
| T303 | 3 | End-to-end test: Signed discovery job | T223, T204 | QA | Job created, signed, queued, polled, verified | ⏳ Pending |
| T304 | 3 | End-to-end test: Read-only scan execution | T230, T233 | QA | Schema/table/column metadata returned | ⏳ Pending |
| T305 | 3 | End-to-end test: Results in Tenant A inventory | T243, T304 | QA | Inventory displays with scan mode, timestamp | ⏳ Pending |
| T306 | 3 | End-to-end test: Tenant B isolation | T301, T305 | QA | Tenant B API/DB/UI cannot access Tenant A data | ⏳ Pending |
| T307 | 3 | End-to-end test: Audit trail completeness | T131, T301-T305 | QA | All steps audited with correlation IDs | ⏳ Pending |
| T308 | 3 | End-to-end test: Connector revocation | T225, T302 | QA | Revoked connector denied subsequent jobs | ⏳ Pending |
| T309 | 3 | Synthetic test data setup | T115 | Backend | PostgreSQL test DB with synthetic personal data only | ⏳ Pending |
| T310 | 3 | Demo script / runbook | T301-T308 | Architect | Reproducible commands for demonstration | ⏳ Pending |

---

## Stage 4: Inventory, Classification & Governance

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T401 | 4 | Data flows API & lineage graph | T240 | Backend | Source → transform → app → processor → destination | ⏳ Pending |
| T402 | 4 | Classification review queue UI | T243 | Frontend | Analyst review, approve, reject, false-positive feedback | ⏳ Pending |
| T403 | 4 | Customer taxonomy configuration | T402 | Backend | Configurable categories beyond defaults | ⏳ Pending |
| T404 | 4 | Processing activity register API | T114 | Backend | All required fields; approval required for activation | ⏳ Pending |
| T405 | 4 | Processing activity UI | T404 | Frontend | Create, version, impact review, link to inventory | ⏳ Pending |
| T406 | 4 | Purpose registry API | T404 | Backend | Purpose ID, description, necessary data, systems, notice map | ⏳ Pending |
| T407 | 4 | Lawful basis registry API | T406 | Backend | Basis selection, rationale, evidence, review date | ⏳ Pending |
| T408 | 4 | Governance dashboard | T401, T404 | Frontend | Missing owners/purposes, unclassified fields, stale scans | ⏳ Pending |

---

## Stage 5: Notice & Consent

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T501 | 5 | Notice template engine & versioning | T114 | Backend | Templates, versions, languages, purpose/data mapping | ⏳ Pending |
| T502 | 5 | Notice publication approval workflow | T501 | Backend | Draft → Review → Approve → Publish; immutable published | ⏳ Pending |
| T503 | 5 | Notice delivery evidence tracking | T502 | Backend | Channel, timestamp, recipient reference, proof | ⏳ Pending |
| T504 | 5 | Consent ledger API | T501 | Backend | Opaque subject ref, purpose, notice version, choice, append-only | ⏳ Pending |
| T505 | 5 | Consent withdrawal workflow | T504 | Backend | Immediate ledger update; propagation jobs created | ⏳ Pending |
| T506 | 5 | Withdrawal propagation & retry | T505 | Worker | Per-destination tasks; retry; escalation; partial completion | ⏳ Pending |
| T507 | 5 | Principal portal - notices & consent | T141, T501, T504 | Frontend | View notices, give/withdraw consent, history | ⏳ Pending |

---

## Stage 6: Data Principal Rights & Grievance

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T601 | 6 | Rights request intake API | T114 | Backend | Access, correction, completion, updating, erasure, grievance, nomination | ⏳ Pending |
| T602 | 6 | Proportionate identity verification | T601 | Backend | Configurable methods; minimised data; risk-based | ⏳ Pending |
| T603 | 6 | Case workflow engine | T601 | Worker | State machine per spec §6.3; all transitions audited | ⏳ Pending |
| T604 | 6 | Source/processor task creation | T603, T401 | Worker | Auto-create from inventory/lineage; track status | ⏳ Pending |
| T605 | 6 | Legal exception review (retention, hold, other law) | T603 | Backend | Requires reason, approver, evidence; blocks action | ⏳ Pending |
| T606 | 6 | Response preparation & approval | T603 | Backend | Verification at source; authorised review; delivery evidence | ⏳ Pending |
| T607 | 6 | Principal portal - rights & grievance | T141, T601 | Frontend | Submit, track, view response; own cases only | ⏳ Pending |
| T608 | 6 | Grievance officer workspace | T140, T601 | Frontend | Assigned cases; escalation; response; closure | ⏳ Pending |

---

## Stage 7: Processor, Retention & Deletion

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T701 | 7 | Processor/subprocessor register API | T114 | Backend | Purpose/data shared, geography, DPA, security, incident, retention | ⏳ Pending |
| T702 | 7 | Retention policy engine | T114 | Backend | By purpose/category/system/entity; triggers; event-based | ⏳ Pending |
| T703 | 7 | Legal hold API & enforcement | T702 | Backend | Scope, reason, approver, review date; blocks deletion | ⏳ Pending |
| T704 | 7 | Deletion workflow engine | T702, T703 | Worker | Draft → Dry Run → Retention Check → Legal Hold Check → Approvals → Execute → Verify | ⏳ Pending |
| T705 | 7 | Deletion verification & evidence | T704 | Worker | Source execution evidence; backup lifecycle; processor confirmation | ⏳ Pending |
| T706 | 7 | Dual approval for destructive actions | T704 | Backend | Owner + Privacy approval required; optimistic concurrency | ⏳ Pending |

---

## Stage 8: Incident, Risk & SDF

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T801 | 8 | Incident intake API | T114 | Backend | SIEM/cloud/manual; awareness time; timeline; affected systems | ⏳ Pending |
| T802 | 8 | Breach workflow engine | T801 | Worker | State machine per spec §6.5; deadlines versioned | ⏳ Pending |
| T803 | 8 | Personal data assessment workflow | T802 | Backend | Categories, population estimate; evidence preservation | ⏳ Pending |
| T804 | 8 | Notification preparation & approval | T802 | Backend | Authorised approval required; delivery evidence; Board intimation | ⏳ Pending |
| T805 | 8 | DPIA / risk assessment workflow | T114 | Backend | Templates, data flow review, risk register, mitigation, residual risk | ⏳ Pending |
| T806 | 8 | SDF feature flag (legal-control registry) | T805 | Backend | DPO, independent audit, DPIA, algorithmic inventory enabled by registry | ⏳ Pending |

---

## Stage 9: Reporting, Evidence & Integrations

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T901 | 9 | Evidence repository API | T131 | Backend | Append-only; object refs/hashes; control mapping; approved exports | ⏳ Pending |
| T902 | 9 | Operational dashboards | T408, T601, T701, T801 | Frontend | Coverage, freshness, open cases, incidents, exceptions, overdue | ⏳ Pending |
| T903 | 9 | Export with authorisation & audit | T901 | Backend | Authorised only; audited; shows limitations | ⏳ Pending |
| T904 | 9 | SIEM integration / audit export | T901 | Backend | Structured export; hash chains; immutable retention | ⏳ Pending |
| T905 | 9 | Signed webhook delivery | T131 | Worker | Replay protection; signature verification; retry | ⏳ Pending |
| T906 | 9 | Notification service (email, webhook, in-app) | T905 | Worker | Template-based; delivery tracking; preferences | ⏳ Pending |
| T907 | 9 | OpenAPI documentation | All APIs | Backend | Generated from code; versioned; published | ⏳ Pending |

---

## Stage 10: Multi-Cloud & Enterprise Deployment

| Task ID | Stage | Title | Dependencies | Owner Role | Acceptance Criteria | Status |
|---------|-------|-------|--------------|------------|---------------------|--------|
| T1001 | 10 | AWS connector adapter | T201 | Connector | RDS/Aurora, S3, IAM inventory; resource inventory mode | ⏳ Pending |
| T1002 | 10 | Azure connector adapter | T201 | Connector | Azure SQL, Blob, ADLS, Entra ID inventory | ⏳ Pending |
| T1003 | 10 | GCP connector adapter | T201 | Connector | Cloud SQL, BigQuery, GCS, IAM inventory | ⏳ Pending |
| T1004 | 10 | SaaS connector SDK | T201 | Connector | Generic framework; auth, pagination, rate limiting | ⏳ Pending |
| T1005 | 10 | Kubernetes/Helm deployment | T104 | Platform | Production manifests; HA; private endpoints | ⏳ Pending |
| T1006 | 10 | Terraform/OpenTofu IaC | T104 | Platform | Multi-cloud; modules for each component | ⏳ Pending |
| T1007 | 10 | HA/DR configuration & testing | T1005 | Platform | Multi-AZ; backup/restore; RPO/RTO validation | ⏳ Pending |
| T1008 | 10 | Penetration testing & remediation | T1005 | Security | External test; critical/high findings resolved | ⏳ Pending |
| T1009 | 10 | Runbooks creation | All stages | Platform | All operational/incident procedures documented | ⏳ Pending |
| T1010 | 10 | Production readiness review | T1008, T1009 | Architect | All gates passed; sign-off | ⏳ Pending |

---

## Summary Statistics

| Stage | Tasks | Completed | In Progress | Pending | Blocked |
|-------|-------|-----------|-------------|---------|---------|
| 0 | 14 | 4 | 1 | 9 | 0 |
| 1 | 20 | 0 | 0 | 20 | 0 |
| 2 | 19 | 0 | 0 | 19 | 0 |
| 3 | 10 | 0 | 0 | 10 | 0 |
| 4 | 8 | 0 | 0 | 8 | 0 |
| 5 | 7 | 0 | 0 | 7 | 0 |
| 6 | 8 | 0 | 0 | 8 | 0 |
| 7 | 6 | 0 | 0 | 6 | 0 |
| 8 | 6 | 0 | 0 | 6 | 0 |
| 9 | 7 | 0 | 0 | 7 | 0 |
| 10 | 10 | 0 | 0 | 10 | 0 |
| **Total** | **115** | **4** | **1** | **110** | **0** |

---

## Next Actions

1. Complete remaining Stage 0 tasks (T007-T013)
2. Present Stage 0 deliverables for approval
3. Upon approval, begin Stage 1 with T101-T106 (project scaffold)