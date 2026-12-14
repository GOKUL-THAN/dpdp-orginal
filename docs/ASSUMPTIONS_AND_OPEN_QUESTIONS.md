# Assumptions and Open Questions

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Requires Product Owner Decisions

---

## 1. Product Owner Decisions Required (Blocking)

*These decisions block architecture finalization and Stage 1 implementation. Each must be resolved before the corresponding stage gate.*

| ID | Decision | Options | Impact | Spec Reference | Status | Owner | Due |
|----|----------|---------|--------|----------------|--------|-------|-----|
| PO-01 | First deployment model | SaaS (Global Minds managed) / Dedicated cloud / Hybrid / Fully on-premises | Tenancy model, connector deployment, data residency, support model | Spec §20.1, Arch §5.1 | 🔄 Open | PO | Stage 0 Gate |
| PO-02 | First cloud provider | AWS / Azure / GCP | Connector adapter priority, IaC modules, certifications | Spec §20.2, Arch §5.3 | 🔄 Open | PO | Stage 0 Gate |
| PO-03 | First databases | PostgreSQL / MySQL / SQL Server | Connector scope, discovery adapter development | Spec §20.3, Arch §5.3 | 🔄 Open | PO | Stage 0 Gate |
| PO-04 | First customer sector/use case | Financial services / Healthcare / E-commerce / Technology / Other | Feature prioritisation, compliance mapping, data categories | Spec §20.4 | 🔄 Open | PO | Stage 0 Gate |
| PO-05 | Customer identity provider | Keycloak / Azure AD / Okta / Ping / Custom OIDC/SAML | Auth integration, MFA, federation, user provisioning | Spec §20.5, Arch §4.2 | 🔄 Open | PO | Stage 1 |
| PO-06 | Public Data Principal portal in MVP? | Yes / No / Limited (grievance only) | Frontend scope, auth model, Principal self-service | Spec §20.6, Arch §3.1 | 🔄 Open | PO | Stage 1 |
| PO-07 | Legal reviewer & applicability owner | Internal counsel / External firm / Global Minds panel | Legal-control registry, compliance mapping, gate reviews | Spec §20.7, Arch §2.4 | 🔄 Open | PO | Stage 0 Gate |
| PO-08 | Data residency / key ownership | Customer-managed keys / Global Minds managed / Hybrid (per tenant) | KMS architecture, encryption, connector key handling | Spec §20.8, Arch §8.2, §8.7 | 🔄 Open | PO | Stage 1 |
| PO-09 | Availability / RPO / RTO commitments | 99.9% / 15min RPO / 4hr RTO (spec defaults) / Custom | Infrastructure design, DR, backup strategy, SLAs | Spec §20.9, Spec §12 | 🔄 Open | PO | Stage 1 |
| PO-10 | Connector installation & source permissions | Customer IT / Global Minds professional services / Joint | Enrolment workflow, documentation, support model | Spec §20.10, Arch §5.2 | 🔄 Open | PO | Stage 2 |
| PO-11 | Commercial model | Multi-tenant SaaS / Dedicated per customer / Hybrid | Tenancy architecture, billing, isolation, updates | Spec §20.11, Arch §3.2 | 🔄 Open | PO | Stage 0 Gate |
| PO-12 | Required first-customer integrations | Specific CRM/HRMS/ERP/Ticketing/Marketing APIs | SaaS connector SDK scope, adapter priority | Spec §20.12, Arch §5.3 | 🔄 Open | PO | Stage 2 |

---

## 2. Technical Assumptions (Reversible Defaults)

*These assumptions allow progress without blocking decisions. Documented here for transparency and review.*

| ID | Assumption | Rationale | Reversibility | Validation Point |
|----|------------|-----------|---------------|------------------|
| TA-01 | Modular monolith (NestJS) for backend | Simpler ops, clear boundaries, split later if needed | Split services via ADR when justified | Stage 1 Gate |
| TA-02 | Next.js App Router for frontend | Modern React, server components, good DX | Can migrate pages independently | Stage 1 Gate |
| TA-03 | Go for connector agent | Static binaries, concurrency, cross-platform | Could use Rust/Node if team prefers | Stage 2 Gate |
| TA-04 | PostgreSQL 16+ for primary DB | JSONB, RLS, mature, team familiarity | Could use CockroachDB for multi-region | Stage 1 Gate |
| TA-05 | RabbitMQ for message queue | Simpler than Kafka; sufficient for MVP | Migrate to Kafka if event streaming needed | Stage 1 Gate |
| TA-06 | MinIO for S3-compatible object storage (dev) | Local S3 API; portable to AWS/GCS/Azure | Swap endpoint/config for production | Stage 1 Gate |
| TA-07 | Keycloak for development IdP | OIDC/SAML/MFA; self-hosted; free | Replace with customer IdP in production | Stage 1 Gate |
| TA-08 | Open Policy Agent (OPA) for policy engine | Rego language; testable; distributed evaluation | Could use Cedar or custom if needed | Stage 3 Gate |
| TA-09 | HashiCorp Vault for secrets (dev) | Dynamic secrets, lease, rotation, audit | Cloud KMS/HSM for production | Stage 1 Gate |
| TA-10 | Docker Compose for local dev | Single command; mirrors prod containers | Kubernetes for staging/prod | Stage 1 Gate |
| TA-11 | Turborepo for monorepo management | Fast builds, caching, task orchestration | Could use Nx or pnpm workspaces | Stage 1 Gate |
| TA-12 | UTC timestamps everywhere | Unambiguous; legal requirements | Non-negotiable | Always |
| TA-13 | UUID v7 for primary keys | Time-ordered; index-friendly; distributed | Could use ULID if preferred | Stage 1 Gate |
| TA-14 | Row-Level Security as defence-in-depth only | Not sole isolation mechanism | Application-level checks mandatory | Stage 1 Gate |
| TA-15 | Synthetic test data only in development | No real PII in dev/staging/CI | Production uses real data (customer-controlled) | Always |

---

## 3. Regulatory & Legal Assumptions

*Require qualified Indian privacy counsel review before production use.*

| ID | Assumption | Source | Verification Needed | Status |
|----|------------|--------|---------------------|--------|
| RL-01 | DPDP Act commencement schedule as per G.S.R. 843(E) baseline | Architecture README §2.1 | Verify against Gazette of India; check for amendments | 🔄 Pending |
| RL-02 | DPDP Rules 2025 commencement per G.S.R. 846(E) baseline | Architecture README §2.1 | Verify against Gazette; check for corrigenda | 🔄 Pending |
| RL-03 | "Significant Data Fiduciary" obligations only apply when notified | DPDP Act §10; Architecture README §2.3 | Confirm with counsel; implement as feature flag | 🔄 Pending |
| RL-04 | Cross-border transfer restrictions only per government notification | DPDP Act §17; Architecture README §2.4 | Monitor MeitY notifications; configurable rules | 🔄 Pending |
| RL-05 | Consent Manager registration is separate from product consent feature | DPDP Act §7; Architecture README §2.4 | Document clearly; no statutory claim | ✅ Documented |
| RL-06 | Erasure must consider other applicable laws, legal holds, purpose | DPDP Act §8; Architecture README §6.8 | Implement retention/hold checks before deletion | ✅ In Spec |
| RL-07 | Breach notification deadlines versioned; human approval required | DPDP Rules; Architecture README §6.10 | Configurable deadline rules; approval workflow | ✅ In Spec |
| RL-08 | Security safeguards (encryption, masking, logs, backups) per Rules | DPDP Rules 2025; Architecture README §2.4 | Implement with legal-hold/other-law exceptions | ✅ In Spec |
| RL-09 | Retention schedules for specified classes/purposes are configurable | DPDP Rules 2025; Architecture README §2.4 | Per customer category; reviewed against current law | ✅ In Spec |

---

## 4. Architecture Decisions Pending (ADR Topics)

*Each requires an ADR before implementation commitment.*

| ADR ID | Topic | Options to Evaluate | Decision Needed By |
|--------|-------|---------------------|-------------------|
| ADR-001 | Modular monolith vs. microservices boundaries | Module per domain vs. shared kernel; when to split | Stage 1 start |
| ADR-002 | Tenant isolation: shared DB (RLS) vs. separate schemas vs. separate DBs | Performance, ops, cost, compliance | Stage 1 start |
| ADR-003 | Metadata-first connector: what "minimised" includes | Categories only vs. categories + aggregates vs. configurable | Stage 2 start |
| ADR-004 | Connector: Go vs. Rust; update mechanism (signed binary vs. container) | Security, ops, rollback, customer preference | Stage 2 start |
| ADR-005 | SSO: Keycloak vs. customer IdP only; JIT admin design | Federation, MFA, break-glass, session risk | Stage 1 start |
| ADR-006 | Policy engine: OPA vs. Cedar vs. custom; distribution model | Performance, expressiveness, audit, offline | Stage 3 start |
| ADR-007 | Audit integrity: hash chaining vs. Merkle trees vs. external ledger | Tamper-evidence, verification, legal admissibility | Stage 1 start |
| ADR-008 | Multi-cloud adapter: common interface vs. provider-specific | Abstraction leakage, feature parity, maintenance | Stage 10 start |
| ADR-009 | Key ownership: customer-managed (BYOK) vs. Global Minds managed | Control, compliance, ops complexity, recovery | Stage 1 start |
| ADR-010 | Workflow: Temporal vs. custom state machine vs. Camunda | Durability, visibility, replay, team expertise | Stage 1 start |
| ADR-011 | On-prem/offline: air-gapped support; policy cache expiry | Certificate lifetime, queue persistence, sync | Stage 10 start |
| ADR-012 | Legal-control versioning: effective_from/to; supersession; customer overrides | Complexity, audit, regulatory change mgmt | Stage 0 Gate |

---

## 5. Open Technical Questions

| ID | Question | Context | Resolution Approach |
|----|----------|---------|---------------------|
| OTQ-01 | WebSocket vs. polling for connector-agent communication? | Real-time job dispatch vs. simplicity | Start with polling (simpler, works over HTTP proxies); evaluate WebSocket in Stage 2 |
| OTQ-02 | How to handle connector version skew (control plane vs. agent)? | Backward compatibility, forced upgrades | Semantic versioning; min compatible version in job; graceful degradation |
| OTQ-03 | Search index: PostgreSQL full-text vs. OpenSearch vs. Typesense? | Scale, features, ops burden | Start with PostgreSQL FTS; migrate to OpenSearch when >10M documents |
| OTQ-04 | Event bus: RabbitMQ vs. Kafka vs. NATS? | Throughput, replay, ordering, ops | RabbitMQ for MVP; evaluate Kafka if event streaming >10k msg/sec |
| OTQ-05 | Frontend state management: React Query + Zustand vs. Redux Toolkit vs. TanStack Router? | Bundle size, DX, caching, type safety | React Query (server) + Zustand (client); evaluate per app |
| OTQ-06 | API versioning: URL path (/api/v1) vs. header vs. content negotiation? | Breaking changes, client compatibility | URL path per spec; header for minor versions |
| OTQ-07 | Idempotency key scope: per-tenant vs. global? | Collision risk, debugging | Per-tenant + per-user + per-endpoint; stored with audit |
| OTQ-08 | Soft delete vs. hard delete for tenant-owned entities? | Audit, recovery, GDPR/DPDP erasure | Soft delete with `deleted_at`; hard delete only via approved deletion job |
| OTQ-09 | How to test tenant isolation automatically in CI? | Cross-tenant data access prevention | Parallel test tenants; assert 403/404 on cross-access; run in every PR |
| OTQ-10 | Connector log aggregation: ship to control plane vs. local only? | PII risk, debugging, compliance | Local only by default; optional encrypted ship with customer consent |

---

## 6. Resolution Tracking

| ID | Resolved | Decision | Date | Author | Notes |
|----|----------|----------|------|--------|-------|
| TA-01 through TA-15 | ⏳ Assumed | Reversible defaults documented | 2026-12-14 | Architect | Review at each stage gate |
| RL-01 through RL-09 | 🔄 Pending | Requires counsel review | - | - | Block Stage 1 Gate until reviewed |
| ADR-001 through ADR-012 | 🔄 Pending | To be drafted | - | Architect | Required before corresponding stage |
| PO-01 through PO-12 | 🔄 Open | Awaiting Product Owner | - | PO | **Blocking Stage 0 Gate** |

---

## 7. Next Steps

1. **Product Owner** to review and decide on PO-01 through PO-12
2. **Legal Counsel** to review RL-01 through RL-09 and confirm/amend
3. **Architect** to draft ADR-001 through ADR-012 based on decisions
4. **Team** to validate technical assumptions (TA-01 through TA-15) in Stage 1 spike
5. **All** to discuss open technical questions (OTQ-01 through OTQ-10) in planning session

**No Stage 1 implementation should begin until PO-01, PO-02, PO-03, PO-07, PO-11 are resolved and ADR-001, ADR-002, ADR-003, ADR-012 are approved.**