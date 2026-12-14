# Data Flow Diagram and Transfer Boundaries

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Requires Architecture Review

---

## 1. High-Level Data Flows

```mermaid
flowchart TB
    subgraph USERS["People"]
        ADMIN["Customer Admin / Privacy / Legal / IT"]
        PRINCIPAL["Data Principal"]
        VENDOR["Processor Contact"]
        AUDITOR["Auditor"]
    end

    subgraph EDGE["Secure Edge"]
        WAF["WAF / API Gateway"]
        IDP["OIDC / SAML / MFA"]
    end

    subgraph CONTROL["DPDP Control Plane (Tenant Boundary)"]
        UI["Web Apps"]
        API["Versioned API / BFF"]
        WORKFLOW["Workflow Engine"]
        INVENTORY["Inventory / Classification"]
        GOV["Purpose / Basis / Notice"]
        CONSENT["Consent Ledger"]
        RIGHTS["Rights / Grievance"]
        PROCESSOR["Processor Governance"]
        RETENTION["Retention / Legal Hold / Deletion"]
        INCIDENT["Incident / Breach"]
        POLICY["Policy Decision / Distribution"]
        EVIDENCE["Audit / Evidence"]
        REPORT["Reports / Risk"]
        EVENT_BUS["Event Bus / Queue"]
    end

    subgraph STORES["Control Plane Data Services"]
        PG[("PostgreSQL\nTenant Metadata, Workflows")]
        OBJ[("Encrypted Object Store\nEvidence, Exports")]
        SEARCH[("Search Index\nMetadata Only")]
        CACHE[("Redis\nEphemeral Cache")]
        KMS["KMS / HSM / Vault"]
        SIEM[("SIEM / Append-only Audit Archive")]
    end

    subgraph CONNECTOR["Connector Plane (Customer Network)"]
        AGENT["Signed Connector Agent"]
        DISC["Local Discovery"]
        CLASS["Local Classification / Minimisation"]
        EXEC["Approved Action Executor"]
        LOCAL_Q["Local Encrypted Queue"]
    end

    subgraph SOURCES["Customer Data Environments"]
        ONPREM_DB[("On-prem DBs")]
        ONPREM_FILES[("On-prem Files/NAS")]
        AWS_RDS[("AWS RDS / Aurora")]
        AWS_S3[("AWS S3")]
        AZURE_SQL[("Azure SQL")]
        AZURE_BLOB[("Azure Blob / ADLS")]
        GCP_SQL[("GCP Cloud SQL")]
        GCP_BQ[("GCP BigQuery")]
        GCP_GCS[("GCP GCS")]
        SAAS_API["SaaS APIs (CRM, HRMS, etc.)"]
    end

    ADMIN --> WAF
    PRINCIPAL --> WAF
    VENDOR --> WAF
    AUDITOR --> WAF
    WAF --> IDP
    IDP --> UI
    IDP --> API
    UI --> API
    API --> WORKFLOW
    API --> INVENTORY
    API --> GOV
    API --> CONSENT
    API --> RIGHTS
    API --> PROCESSOR
    API --> RETENTION
    API --> INCIDENT
    API --> REPORT
    WORKFLOW <--> EVENT_BUS
    GOV --> POLICY
    CONSENT --> POLICY
    RIGHTS --> WORKFLOW
    RETENTION --> WORKFLOW
    INCIDENT --> WORKFLOW
    POLICY --> EVENT_BUS
    EVENT_BUS <--> AGENT
    AGENT --> DISC
    DISC --> CLASS
    CLASS --> LOCAL_Q
    LOCAL_Q --> AGENT
    AGENT --> EXEC
    EXEC --> ONPREM_DB
    EXEC --> ONPREM_FILES
    EXEC --> AWS_RDS
    EXEC --> AWS_S3
    EXEC --> AZURE_SQL
    EXEC --> AZURE_BLOB
    EXEC --> GCP_SQL
    EXEC --> GCP_BQ
    EXEC --> GCP_GCS
    EXEC --> SAAS_API
    API --> PG
    INVENTORY --> SEARCH
    EVIDENCE --> OBJ
    EVIDENCE --> SIEM
    KMS --- PG
    KMS --- OBJ
    KMS --- AGENT
```

---

## 2. Detailed Data Flow Descriptions

### 2.1 User Authentication & Authorization Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | User | Access web app | HTTPS request | Internet → Edge | WAF, DDoS, TLS 1.3 |
| 2 | WAF | Forward to IdP | Auth request | Edge → IdP | mTLS, rate limiting |
| 3 | IdP | Authenticate user | Credentials, MFA | IdP (external) | OIDC/SAML, MFA, device posture |
| 4 | IdP | Return tokens | ID token, access token, refresh | IdP → Edge | Short-lived JWT; signed |
| 5 | Edge | Validate token | Token claims | Edge → Control | Signature, expiry, tenant claim |
| 6 | API | Authorize request | Token + request | Control Plane | RBAC+ABAC; object-level check |
| 7 | API | Execute operation | Business data | Control Plane → Data Services | Tenant-scoped queries; RLS |

**Data Minimisation:** Only tenant_id, user_id, roles, permissions in token. No PII in tokens.

---

### 2.2 Data Discovery Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | Admin | Register source | Source config (type, connection metadata) | UI → API → PG | Validation; tenant scoping; audit |
| 2 | Admin | Enrol connector | Bootstrap token request | API → Connector Control | One-time token; short expiry; audit |
| 3 | Customer IT | Install agent | Agent binary + bootstrap token | Customer network | Signed binary; checksum verification |
| 4 | Agent | Bootstrap exchange | Bootstrap token → Certificate | Agent → Connector Control (mTLS) | mTLS; cert validation; CRL check |
| 5 | Control Plane | Create discovery job | Signed job (tenant, source, scope, expiry, nonce, operation) | API → Queue → Agent (mTLS) | Job signature; nonce; expiry; allowlist |
| 6 | Agent | Verify job | Job payload verification | Agent (local) | Signature; tenant; scope; expiry; nonce; operation allowlist |
| 7 | Agent | Scan source | Read-only metadata queries | Agent → Customer DB/Files/API | Read-only creds; query limits; metadata only |
| 8 | Agent | Classify locally | Pattern matching → categories + confidence | Agent (local) | No raw values retained; minimisation |
| 9 | Agent | Return results | Minimised metadata (schema, table, column, type, category, confidence, aggregates) | Agent → Queue → API (mTLS) | Signed result; no raw PII; evidence |
| 10 | Control Plane | Update inventory | Inventory records + scan evidence | API → PG → Search Index | Tenant-scoped; provenance; audit |

**Critical Data Minimisation Points:**
- Step 7: Only metadata (names, types, constraints) - NO record values
- Step 8: Classification happens LOCALLY - only category, confidence, counts transmitted
- Step 9: Results contain ZERO raw personal data values

---

### 2.3 Consent & Withdrawal Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | Principal | View notice | Notice content (versioned) | Principal Portal → API → OBJ | Notice version immutable; delivery evidence |
| 2 | Principal | Give consent | Consent choice (purpose, notice version) | Portal → API → PG | Append-only ledger; opaque subject ref |
| 3 | System | Record consent | Consent receipt (subject ref, purpose, notice v, timestamp, channel, evidence) | API → PG → Event Bus | Immutable; hash-chained audit |
| 4 | Principal | Withdraw consent | Withdrawal request (purpose) | Portal → API → PG | Immediate ledger update; audit |
| 5 | Workflow | Propagate withdrawal | Withdrawal jobs per destination | Event Bus → Queue → Agent (mTLS) | Signed job; per-destination tracking |
| 6 | Agent | Execute withdrawal | Stop processing for purpose | Agent → Customer Source | Read-only by default; approved remediation only |
| 7 | Agent | Return evidence | Success/failure per destination | Agent → Queue → API → PG | Evidence recorded; partial completion visible |

**Data Minimisation:** Opaque subject reference (tenant-scoped hash). No direct identifiers in consent ledger. Identity mapping in restricted service.

---

### 2.4 Rights Request Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | Principal | Submit request | Request type, details, identity proof | Portal → API → PG | Proportionate verification; minimised identity data |
| 2 | Workflow | Verify identity | Verification result | Worker → PG | Configurable methods; risk-based |
| 3 | Workflow | Search inventory | Relevant systems, data elements | Worker → PG → Search | Tenant-scoped; lineage traversal |
| 4 | Workflow | Create tasks | Source/processor tasks | Worker → Queue → Agent / Vendor Portal | Signed tasks; scoped; tracked |
| 5 | Agent/Vendor | Execute action | Access, correction, erasure at source | Agent → Customer Source / Vendor API | Approved operations only; evidence |
| 6 | Workflow | Verify completion | Verification evidence | Agent/Vendor → Queue → API → PG | Evidence recorded; approval chain |
| 7 | Privacy Officer | Approve response | Response content, evidence refs | Admin UI → API → PG | Dual approval for erasure |
| 8 | Principal | Receive response | Response + evidence summary | Portal → API → OBJ | Delivery evidence; audit |

---

### 2.5 Retention & Deletion Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | Scheduler | Identify candidates | Dataset IDs approaching trigger | Worker → PG | Tenant-scoped; policy evaluation |
| 2 | Retention Engine | Check exceptions | Retention policy, legal holds, other laws | Worker → PG | Legal hold blocks; other-law documented |
| 3 | Owner | Review dry run | Proposed deletion scope | Admin UI → API → PG | Dry run report; no execution |
| 4 | Owner + Privacy | Dual approval | Approval records | API → PG | Optimistic concurrency; audit |
| 5 | Workflow | Create deletion jobs | Signed deletion jobs per source | Event Bus → Queue → Agent (mTLS) | Scoped; idempotent; approved only |
| 6 | Agent | Execute deletion | Delete/anonymise/restrict at source | Agent → Customer Source | Verification query; evidence |
| 7 | Agent | Return evidence | Deletion verification per source | Agent → Queue → API → PG | Evidence recorded; processor confirmation |
| 8 | Backup/Archive | Track lifecycle | Backup expiry, archive retention | Worker → PG → OBJ | Separate tracking; not in primary flow |

---

### 2.6 Incident & Breach Flow

| Step | Actor | Action | Data Transferred | Trust Boundary | Controls |
|------|-------|--------|------------------|----------------|----------|
| 1 | SIEM/Staff | Report incident | Alert details, awareness time | SIEM/API → PG | Immutable awareness time; audit |
| 2 | Security | Triage & assess | Affected systems, categories, evidence | Admin UI → API → PG → OBJ | Evidence preservation; hash |
| 3 | Privacy/Legal | Assess notification | Personal data involved, population, deadline | Admin UI → API → PG | Versioned deadline rules; calculator |
| 4 | Officer | Approve notification | Notification content, approval chain | Admin UI → API → PG | Authorised approval ONLY; MFA |
| 5 | Notification Svc | Dispatch | Notification to principals, Board | Notification Svc → Email/Webhook | Signed webhooks; delivery evidence |
| 6 | Team | Remediate | Containment, recovery actions | Worker → Queue → Agent | Tracked tasks; evidence |
| 7 | Team | Post-incident review | Lessons learned, control improvements | Admin UI → API → PG | Closure with evidence |

---

## 3. Data Classification by Flow

| Flow | Data Types | Classification | Minimisation Applied |
|------|------------|----------------|---------------------|
| Auth tokens | user_id, tenant_id, roles, perms, exp | Internal - Auth | No PII; short-lived |
| Source registration | Connection metadata (host, port, DB name, credentials ref) | Confidential - Config | Credentials in Vault; never in DB |
| Discovery job | Tenant, source, scope, operation, expiry, nonce, signature | Internal - Control | Signed; no PII |
| Scan metadata | Schema, table, column, type, constraints | Internal - Metadata | Metadata only; no values |
| Classification results | Column → category, confidence, count | Internal - Metadata | Aggregates only; no samples |
| Consent receipts | Opaque subject ref, purpose, notice version, choice, timestamp | Confidential - PII-linked | Opaque ref; no direct identifiers |
| Withdrawal jobs | Purpose, subject ref, destination | Internal - Control | Scoped; no PII |
| Rights requests | Request type, identity proof (minimised), case details | Confidential - PII | Minimised identity data; proportionate |
| Inventory/search | Data elements, categories, provenance | Internal - Metadata | Metadata only |
| Deletion jobs | Dataset IDs, scope, verification queries | Internal - Control | Scoped; idempotent |
| Incident data | Awareness time, affected systems, categories, evidence | Confidential - Incident | Evidence hashed; access controlled |
| Audit events | Actor, action, target, timestamp, correlation, result | Internal - Audit | No PII; digest not raw data |

---

## 4. Cross-Border Data Transfer Boundaries

| Transfer | Direction | Mechanism | Safeguards | Legal Basis |
|----------|-----------|-----------|------------|-------------|
| User → Control Plane | Inbound (global) | HTTPS/TLS 1.3 | WAF, rate limit, geo-policy | Contract; legitimate interest |
| Control Plane ↔ Connector | Outbound (customer network) | mTLS | Cert pinning, signed jobs, egress allowlist | Contract; processor agreement |
| Connector → Customer Sources | Local (customer network) | Native protocol (PostgreSQL wire, S3 API, etc.) | Read-only creds, IAM roles, private endpoints | Processor agreement |
| Control Plane → SIEM | Outbound (customer SIEM) | Syslog/HTTPS/Event Hub | Encryption, structured, tenant-scoped | Contract; security obligation |
| Control Plane → Customer IdP | Outbound (customer IdP) | OIDC/SAML | mTLS, signed requests | Contract; federation agreement |
| Backups → DR Site | Replication | Encrypted replication | Customer-managed keys; geo-policy | Contract; resilience |
| Support Access | Inbound (Global Minds) | JIT, time-limited, customer-approved | Break-glass, audit, recording | Contract; support agreement |

**Data Residency:** Control plane metadata region configurable per tenant/legal entity. Connector plane always in customer network. Object store region configurable. No automatic cross-border transfer without customer configuration and legal review.

---

## 5. Data Retention by Flow

| Data Class | Retention Trigger | Retention Period | Disposal | Legal Hold Override |
|------------|-------------------|------------------|----------|---------------------|
| Audit events | Creation | 1 year minimum (Rule 4) / configurable | Secure delete | Yes - blocks disposal |
| Consent receipts | Withdrawal / expiry | Per purpose retention policy | Anonymise | Yes |
| Notice versions | Superseded | 7 years / configurable | Archive | Yes |
| Rights cases | Closure | 3 years / configurable | Anonymise | Yes |
| Incident records | Closure | 3 years / configurable | Archive | Yes |
| Deletion evidence | Completion | 7 years / configurable | Archive | Yes |
| Processor contracts | Termination | 7 years post-termination | Archive | Yes |
| Discovery scans | Completion | 2 years / configurable | Aggregate | No |
| Classification results | Superseded | Per inventory freshness policy | Update | No |
| Backup snapshots | Creation | Per RPO/RTO policy | Auto-expire | Yes - separate tracking |

---

## 6. Encryption Boundaries

| Boundary | Data at Rest | Data in Transit | Key Management |
|----------|--------------|-----------------|----------------|
| PostgreSQL | Transparent encryption (TDE) + field-level for sensitive metadata | mTLS between services | Vault + Cloud KMS; per-tenant key option |
| Object Store | SSE-KMS / SSE-C | TLS 1.3 | Vault + Cloud KMS; per-tenant key option |
| Redis | In-memory (ephemeral) | mTLS | N/A (ephemeral) |
| RabbitMQ | Message encryption (optional) | mTLS | Per-message encryption for sensitive jobs |
| SIEM/Archive | WORM + encryption | TLS 1.3 | Separate archive key hierarchy |
| Connector Agent Local Queue | AES-256-GCM | N/A (local) | Agent-generated; rotated |
| Connector ↔ Control Plane | N/A | mTLS (mutual) | Short-lived certs; CA in Vault |
| Backups | Encrypted at source | Encrypted replication | Customer-managed keys (BYOK) supported |

---

## 7. Data Flow Validation Checklist

- [ ] No raw PII in control plane by default (verified in discovery, classification flows)
- [ ] All cross-trust-boundary flows use mTLS or TLS 1.3
- [ ] All service-to-service calls authenticated and authorised
- [ ] Tenant isolation enforced at every data store (PG, OBJ, SEARCH, CACHE, QUEUE)
- [ ] Audit events for all sensitive reads, writes, exports
- [ ] Encryption keys managed in Vault/KMS; rotation tested
- [ ] Data minimisation at every connector interaction point
- [ ] Cross-border transfers configurable and audited
- [ ] Retention policies applied; legal hold enforcement verified
- [ ] Backup encryption and isolation verified
- [ ] Support access time-limited, approved, audited

---

## 8. Next Actions

1. Validate data flows against threat model (THREAT_MODEL.md)
2. Define data flow test cases for CI/CD (tenant isolation, minimisation, encryption)
3. Create data flow monitoring alerts (unexpected cross-tenant, PII detection, transfer anomalies)
4. Document data flow for each connector adapter (AWS, Azure, GCP, SaaS)
5. Review with legal counsel for cross-border transfer compliance