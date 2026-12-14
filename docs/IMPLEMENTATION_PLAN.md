# Implementation Plan

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Pending Approval  
**Based On:** Global_Minds_DPDP_Architecture_README.md, Global_Minds_DPDP_Claude_Code_Master_Specification.md, ULTIMATE_BUILD_PROMPT.md

---

## 1. Plan Overview

This plan translates the product specifications into a staged, gated delivery roadmap. Each stage delivers a **vertical slice** of working, tested functionality. No stage begins until the previous stage's gate criteria are met and approved.

**Core Principle:** Build trustworthy privacy operations platform → Start with secure foundation (tenant isolation + connector trust) → Expand only after each gate passes.

---

## 2. Stage Definitions and Gates

### Stage 0: Repository Discovery & Planning (Current)
**Duration:** 1-2 days  
**Objective:** Inspect repository, create documentation, identify decisions, propose first slice

| Deliverable | Status |
|-------------|--------|
| Repository Assessment | ✅ Complete |
| Implementation Plan | 🔄 In Progress |
| Task Breakdown (TASKS.md) | 🔄 Pending |
| Assumptions & Open Questions | 🔄 Pending |
| Compliance Mapping | 🔄 Pending |
| Threat Model | 🔄 Pending |
| Data Flow Diagram | 🔄 Pending |
| Initial ADRs (12) | 🔄 Pending |
| System Context Diagram | 🔄 Pending |
| First Slice Proposal | 🔄 Pending |

**Gate:** Product Owner approves plan and first vertical slice.

---

### Stage 1: Secure Platform Foundation
**Duration:** 2-3 weeks  
**Objective:** Establish tenant-isolated, authenticated, auditable platform foundation

| Component | Description |
|-----------|-------------|
| Tenant Model | Multi-tenant SaaS with strict isolation; legal entities, business units, deployment model, region |
| Identity & Access | OIDC/SAML integration (Keycloak for dev), MFA, RBAC+ABAC, service identities, session management |
| Organisation Setup | Privacy contacts, grievance officer, data owners, system owners, customer policies |
| Database Migrations | PostgreSQL with UUID, UTC timestamps, tenant_id on every row, FKs, RLS policies |
| Audit Event Pipeline | Append-only audit events with correlation IDs, hash chaining, SIEM export |
| Secrets & Config | Vault integration, environment-based config, `.env.example` with placeholders |
| CI Security Gates | Format, lint, typecheck, unit tests, SAST, SCA, secret scan, dependency scan |
| Local Dev Environment | Docker Compose with PostgreSQL, Redis, RabbitMQ, MinIO, Keycloak |
| Health/Readiness | `/health`, `/ready` endpoints for all services |

**Gate Criteria:**
- [ ] Clean local setup from empty database (`docker-compose up` → migrations → API responds)
- [ ] All migrations run successfully from empty DB
- [ ] CI pipeline passes (format, lint, typecheck, unit, security scans)
- [ ] No default production credentials in repo or config
- [ ] Cross-tenant isolation tests pass (API, DB, worker, cache, search, storage)
- [ ] Unauthenticated requests fail
- [ ] Privileged permissions enforced at API level
- [ ] Audit events recorded for user/permission changes

---

### Stage 2: Connector Foundation & Inventory
**Duration:** 3-4 weeks  
**Objective:** Build customer-controlled connector plane with PostgreSQL discovery

| Component | Description |
|-----------|-------------|
| Connector Agent (Go) | Signed binary, outbound mTLS, local encrypted queue, health/heartbeat, version reporting |
| Bootstrap Enrolment | One-time token → short-lived certificate exchange → mTLS establishment |
| Certificate Management | Issue, rotate, revoke; CRL/OCSP checking; expiry monitoring |
| Signed Job Protocol | Schema with tenant, source, operation, expiry, nonce, signature; replay protection |
| Job Verification (Agent) | Verify signature, tenant, scope, expiry, nonce, allowed operation before execution |
| Typed Operation Allowlist | `DISCOVER_METADATA`, `CLASSIFY_SAMPLE`, `EXECUTE_REMEDIATION` (disabled by default) |
| PostgreSQL Adapter | Read-only metadata scan: schemas, tables, columns, types, constraints, indexes |
| Local Classification | Pattern-based detection with confidence scores; no raw values transmitted |
| Connector Control Service | Job queue management, agent registry, health monitoring, revocation enforcement |
| Inventory API/UI | Display discovered metadata with scan mode, coverage, freshness, limitations |

**Gate Criteria:**
- [ ] Invalid/expired/replayed/unsigned/out-of-scope jobs rejected by agent
- [ ] Revoked connector cannot poll or execute jobs
- [ ] Default scan never uploads raw record values
- [ ] Read-only DB permissions enforced
- [ ] Scan mode, coverage, exclusions, freshness, errors visible in UI
- [ ] Protocol contract tests pass
- [ ] Agent health/heartbeat reported
- [ ] Certificate rotation works

---

### Stage 3: First Vertical Slice - PostgreSQL Discovery (MVP Demo)
**Duration:** 2 weeks  
**Objective:** End-to-end demonstrable workflow proving tenant isolation, connector trust, metadata-first discovery

| Step | Description |
|------|-------------|
| 1 | Start application locally (Docker Compose) |
| 2 | Create Tenant A and Tenant B via development seed |
| 3 | Login as Tenant A administrator |
| 4 | Register local PostgreSQL source |
| 5 | Enrol local connector with development certificate |
| 6 | Connector establishes outbound mTLS |
| 7 | Control plane submits signed, scoped metadata-discovery job |
| 8 | Connector scans local test database (read-only) |
| 9 | Connector returns schema/table/column metadata + scan evidence |
| 10 | Inventory displays result under Tenant A |
| 11 | Tenant B cannot view Tenant A source or inventory |
| 12 | Audit log records registration, job creation, scan, inventory update |
| 13 | Revoke connector → prove further jobs denied |

**Gate Criteria (All Must Pass):**
- [ ] Tenant A can register a source
- [ ] Tenant A connector authenticates successfully
- [ ] Invalid/expired/replayed job rejected by agent
- [ ] Connector reads only permitted metadata
- [ ] Raw sample values NOT uploaded
- [ ] Inventory records scan mode and timestamp
- [ ] Tenant B cannot access Tenant A records (API, DB, UI)
- [ ] Revoked connector denied subsequent jobs
- [ ] Audit events present for all steps
- [ ] Automated E2E tests pass
- [ ] Synthetic test data only (no real PII)

---

### Stage 4: Inventory, Classification & Governance
**Duration:** 3-4 weeks  
**Objective:** Build complete data inventory with classification review, ownership, data flows, processing activities, purpose/lawful-basis mapping

| Module | Key Features |
|--------|--------------|
| Inventory | Datasets, data elements, classification confidence, ownership, freshness, lineage |
| Classification Review | Analyst queue, false-positive feedback, customer taxonomy, approval workflow |
| Data Flows | Source → transformation → application → processor → destination mapping |
| Processing Activities | RoPA-style register with required fields, approval, versioning, impact review |
| Purpose Registry | Purpose ID, description, necessary data, systems, processors, notice mapping, review date |
| Lawful Basis | Basis selection, rationale, evidence, notice mapping, system/processor linkage |

**Gate Criteria:**
- [ ] Inventory links to discovery scans with provenance
- [ ] Classification confidence and review workflow functional
- [ ] Missing data (unclassified fields, activities without owner/purpose) visible
- [ ] Processing activity cannot activate without required fields + approval
- [ ] Purpose/basis changes create new version + impact review task
- [ ] Links between inventory, activities, purposes, systems work bidirectionally

---

### Stage 5: Notice & Consent
**Duration:** 3-4 weeks  
**Objective:** Privacy notice lifecycle, consent receipts, withdrawal propagation

| Module | Key Features |
|--------|--------------|
| Notice Management | Templates, version history, language variants, purpose/data mapping, approval, delivery evidence |
| Consent Ledger | Opaque subject reference, purpose, notice version, choice, timestamp, channel, evidence, append-only history |
| Withdrawal | Purpose-specific, accessible, propagation jobs to mapped destinations, retry/escalation, partial completion visibility |
| Principal Portal | Self-service notice viewing, consent choices, withdrawal, request submission |

**Gate Criteria:**
- [ ] Consent receipt points to exact notice version shown
- [ ] Published notice versions cannot be silently overwritten
- [ ] Withdrawal changes consent state immediately in ledger
- [ ] Connected destination tasks created for each withdrawal
- [ ] Each destination returns success/failure/pending evidence
- [ ] Partial completion visible; duplicate events idempotent
- [ ] No false claim that withdrawal = universal erasure

---

### Stage 6: Data Principal Rights & Grievance
**Duration:** 3-4 weeks  
**Objective:** Rights request intake, identity verification, case management, processor tasks, response evidence

| Module | Key Features |
|--------|--------------|
| Rights Portal | Access, correction, completion, updating, erasure, grievance, nomination intake |
| Identity Verification | Proportionate to risk; minimised data collection; configurable methods |
| Case Workflow | Receive → Verify → Triage → Source Search → Owner Review → Action Approval → Execute → Verify → Respond → Close |
| Source/Processor Tasks | Automatic task creation from inventory/lineage; tracking; evidence collection |
| Legal Exceptions | Retention, legal hold, other-law exceptions with approval chain |
| Response Evidence | Verification at source; authorised review; delivery evidence |

**Gate Criteria:**
- [ ] Requester sees only their own case
- [ ] Identity verification data minimised
- [ ] Legal exceptions require reason and approval
- [ ] Partial failures remain open or closed with documented disposition
- [ ] End-to-end request and legal-hold blocking tests pass

---

### Stage 7: Processor, Retention & Deletion
**Duration:** 3-4 weeks  
**Objective:** Vendor governance, retention policies, legal holds, approved deletion with verification

| Module | Key Features |
|--------|--------------|
| Processor Register | Processor/subprocessor, purpose/data shared, geography, DPA, security assessment, incident obligations |
| Retention Policies | By purpose/category/system/entity; triggers; event-based; inactivity checks |
| Legal Holds | Scope, reason, approver, review date; blocks deletion; documented exceptions |
| Deletion Workflow | Draft → Dry Run → Retention Check → Legal Hold Check → Owner Approval → Privacy Approval → Execute → Verify |
| Verification | Source-system execution evidence; backup lifecycle; processor confirmation |

**Gate Criteria:**
- [ ] Active legal hold blocks destructive action
- [ ] Other-law retention exceptions documented
- [ ] Destructive jobs are idempotent, scoped, auditable
- [ ] No deletion job executes from unapproved request
- [ ] Partial failure not reported as complete

---

### Stage 8: Incident, Risk & SDF
**Duration:** 2-3 weeks  
**Objective:** Breach response workflow, risk assessments, DPIA, SDF readiness

| Module | Key Features |
|--------|--------------|
| Incident Intake | SIEM, cloud alerts, manual; awareness time; timeline; affected systems/categories |
| Breach Workflow | Reported → Triage → Investigating → Personal Data Assessment → Containment → Legal/Privacy Review → Notification Prep → Approval → Notified → Remediation → Post-Incident Review → Closed |
| Notification | Deadline calculation (versioned rules); authorised approval required; delivery evidence |
| Risk/DPIA | Templates, data flow/purpose review, risk register, mitigation, residual risk, algorithmic system inventory |
| SDF Features | DPO assignment, independent audit, DPIA workflows - enabled via legal-control registry |

**Gate Criteria:**
- [ ] Original awareness time retained; all changes tracked
- [ ] Deadline rules versioned; no notification without authorised approval
- [ ] Statuses distinguish suspected/assessed/confirmed/closed
- [ ] Tabletop exercise passes

---

### Stage 9: Reporting, Evidence & Integrations
**Duration:** 2-3 weeks  
**Objective:** Evidence repository, control mapping, dashboards, exports, SIEM, webhooks, API docs

| Module | Key Features |
|--------|--------------|
| Evidence Repository | Append-only audit, evidence references/hashes, control mapping, approved exports |
| Dashboards | Coverage/freshness, open cases/incidents/exceptions, overdue tasks, scan confidence |
| Exports | Authorised, audited; show limitations; no "100% compliant" badge |
| Integrations | SIEM export, signed webhooks with replay protection, notification service |
| API Documentation | OpenAPI spec maintained with code |

**Gate Criteria:**
- [ ] Exports are authorised and audited
- [ ] Reports show limitations, coverage gaps, exceptions
- [ ] Evidence integrity verifiable (hash chains, append-only)
- [ ] Webhook signatures validated

---

### Stage 10: Multi-Cloud & Enterprise Deployment
**Duration:** 4-6 weeks (parallelizable)  
**Objective:** Cloud adapters, dedicated deployment, HA/DR, penetration testing, runbooks

| Adapter | Scope |
|---------|-------|
| AWS | RDS/Aurora, S3, IAM inventory, selected app APIs |
| Azure | Azure SQL, Blob, ADLS, Entra ID inventory |
| GCP | Cloud SQL, BigQuery, GCS, IAM inventory |
| SaaS SDK | Generic framework for CRM, HRMS, ticketing, marketing, commerce APIs |

| Deployment | Scope |
|------------|-------|
| Kubernetes/Helm | Production-grade deployment manifests |
| Terraform/OpenTofu | Multi-cloud infrastructure as code |
| Private Endpoints | Where supported by cloud providers |
| HA/DR | Multi-AZ, backup/restore tested, RPO/RTO validated |
| Penetration Test | External test before production |
| Runbooks | All operational and incident procedures |

**Gate Criteria:**
- [ ] Connector compatibility matrix tested
- [ ] Restore/DR exercises pass
- [ ] Production readiness review approved
- [ ] Runbooks validated

---

## 3. Cross-Cutting Concerns (All Stages)

| Concern | Implementation |
|---------|----------------|
| **Tenant Isolation** | Every API, worker, cache, search, storage, connector job path |
| **Audit/Minimisation** | Every sensitive read/write/export; no PII in logs/telemetry/URLs |
| **Security Testing** | SAST/SCA/secret scan every PR; DAST staging; pen test pre-prod |
| **Documentation** | Updated with each stage; describes implemented not planned |
| **ADRs** | Created before corresponding design commitment |
| **Legal Controls** | Versioned registry; never hard-coded constants |

---

## 4. Resource Assumptions

| Role | Allocation |
|------|------------|
| Solution Architect | 0.5 FTE (oversight, ADRs, decisions) |
| Backend Engineers | 2-3 FTE |
| Frontend Engineers | 1-2 FTE |
| Connector/Go Engineer | 1 FTE |
| DevSecOps/Platform | 1 FTE |
| QA/Automation | 1 FTE |
| Legal/Privacy Counsel | As needed (review gates) |
| Product Owner | Decisions, priorities, acceptance |

---

## 5. Success Metrics (Per Stage)

| Stage | Metric |
|-------|--------|
| 1 | Zero cross-tenant leakage in automated tests; CI green |
| 2 | Connector protocol tests pass; revocation verified |
| 3 | First vertical slice E2E passes; synthetic data only |
| 4 | Inventory-provenance links work; missing data visible |
| 5 | Notice version linked to consent; withdrawal propagates |
| 6 | Requester scope enforced; partial completion tracked |
| 7 | Legal hold blocks deletion; dual approval enforced |
| 8 | No autonomous notification; tabletop passes |
| 9 | Exports audited; reports show limitations |
| 10 | Connector matrix tested; DR passes; pen test clean |

---

## 6. Approval Required

This plan and the first vertical slice (Stage 3) require **explicit Product Owner approval** before implementation begins.

**Next Action:** Review this plan, confirm or adjust priorities, approve Stage 1 start.