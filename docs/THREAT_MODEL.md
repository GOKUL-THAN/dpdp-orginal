# Threat Model

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Requires Security Review  
**Methodology:** STRIDE + MITRE ATT&CK mapping  
**Scope:** Global Minds DPDP Platform - Control Plane, Connector Plane, Security/Evidence Plane

---

## 1. System Assets

| Asset ID | Asset | Classification | Description |
|----------|-------|----------------|-------------|
| A-01 | Control Plane API | Critical | Tenant-isolated REST API; all privacy operations |
| A-02 | Admin Web App | Critical | Customer admin console; configuration, governance |
| A-03 | Data Principal Portal | High | Self-service portal; rights, consent, notices |
| A-04 | Vendor/Processor Portal | High | Restricted vendor access; assessments, contracts |
| A-05 | PostgreSQL Database | Critical | Tenant metadata, workflows, audit events, evidence refs |
| A-06 | Encrypted Object Store | Critical | Evidence, exports, notice versions, consent receipts |
| A-07 | Search Index | High | Metadata-only search; no raw PII |
| A-08 | Redis Cache/Locks | Medium | Ephemeral cache, distributed locks, rate limiting |
| A-09 | RabbitMQ Queue | High | Job queue, event bus, connector communication |
| A-10 | KMS/HSM/Vault | Critical | Encryption keys, secrets, certificates, signing keys |
| A-11 | SIEM/Append-only Archive | Critical | Immutable audit trail, tamper-evident logs |
| A-12 | Connector Agent (Customer-hosted) | Critical | Discovery, classification, approved action execution |
| A-13 | Connector Control Service | High | Agent registry, job signing, certificate management |
| A-14 | Notification Service | Medium | Email, webhook, in-app notifications |
| A-15 | Worker Services | High | Background jobs, workflow execution, propagation |

---

## 2. Trust Boundaries

```mermaid
flowchart TB
    subgraph INTERNET["Internet / Untrusted"]
        USER["Users (Admin, Principal, Vendor, Auditor)"]
        ATTACKER["Attacker"]
    end

    subgraph EDGE["Edge / DMZ"]
        WAF["WAF / API Gateway / DDoS"]
        IDP["Identity Provider (OIDC/SAML/MFA)"]
    end

    subgraph CONTROL["Control Plane (Customer Tenant Boundary)"]
        API["API Gateway / BFF"]
        AUTHZ["RBAC + ABAC"]
        UI["Web Apps"]
        WORKER["Worker Services"]
        NOTIF["Notification Service"]
    end

    subgraph DATA["Control Plane Data Services"]
        PG[("PostgreSQL")]
        OBJ[("Encrypted Object Store")]
        SEARCH[("Search Index")]
        CACHE[("Redis")]
        QUEUE[("RabbitMQ")]
        KMS["KMS / HSM / Vault"]
        SIEM[("SIEM / Audit Archive")]
    end

    subgraph CONNECTOR["Connector Plane (Customer Network)"]
        AGENT["Connector Agent"]
        LOCAL_QUEUE["Local Encrypted Queue"]
        LOCAL_DB[("Customer Databases")]
        LOCAL_FILES[("Customer File Stores")]
    end

    USER --> WAF
    ATTACKER -.-> WAF
    WAF --> IDP
    IDP --> AUTHZ
    AUTHZ --> API
    AUTHZ --> UI
    API --> WORKER
    API --> NOTIF
    WORKER <--> QUEUE
    NOTIF <--> QUEUE
    API --> PG
    API --> CACHE
    WORKER --> PG
    WORKER --> OBJ
    WORKER --> SEARCH
    UI --> API
    API --> KMS
    WORKER --> KMS
    OBJ --> KMS
    SIEM --> KMS
    QUEUE <-- mTLS --> AGENT
    AGENT --> LOCAL_QUEUE
    AGENT --> LOCAL_DB
    AGENT --> LOCAL_FILES
    KMS --- AGENT
```

**Trust Boundary Descriptions:**

| Boundary ID | Name | Description | Controls |
|-------------|------|-------------|----------|
| TB-01 | Internet → Edge | Public ingress; WAF, DDoS, rate limiting | WAF rules, geo-blocking, bot detection |
| TB-02 | Edge → Identity | Authentication, MFA, federation | OIDC/SAML, short-lived tokens, device posture |
| TB-03 | Identity → Control Plane | Authorization, tenant scoping | RBAC+ABAC, object-level checks, session validation |
| TB-04 | Control Plane → Data Services | Internal service communication | mTLS, service identities, network policies |
| TB-05 | Control Plane → Connector Plane | Outbound mTLS, signed jobs | Certificate validation, nonce, expiry, replay protection |
| TB-06 | Connector Plane → Customer Sources | Local read-only access | DB ro-user, IAM least privilege, no shell |
| TB-07 | Data Services ↔ KMS | Key management | Vault policies, key rotation, audit |
| TB-08 | All → SIEM | Audit event streaming | Append-only, hash-chained, immutable retention |

---

## 3. Data Flow Threats (STRIDE)

### 3.1 User → Edge (Authentication)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation |
|--------|--------|----------|------------|--------|------------|
| T-001 | Spoofing | Attacker uses stolen credentials | High | Critical | MFA required; device posture; JIT admin; break-glass alerting |
| T-002 | Spoofing | Session hijacking / token replay | Medium | Critical | Short-lived JWT; refresh rotation; HTTPS only; secure cookies |
| T-003 | Tampering | Parameter injection in login | Low | High | Input validation; rate limiting; WAF |
| T-004 | Repudiation | User denies action | Medium | High | Audit trail with correlation IDs; non-repudiation via signed events |
| T-005 | Info Disclosure | Credentials in logs/URLs | Low | Critical | Structured logging with redaction; no secrets in URLs |
| T-006 | DoS | Credential stuffing / brute force | High | Medium | Rate limiting; account lockout; CAPTCHA; WAF |

### 3.2 Control Plane API (Tenant-Isolated Operations)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation |
|--------|--------|----------|------------|--------|------------|
| T-010 | Spoofing | Service-to-service impersonation | Medium | Critical | mTLS; service identities; SPIFFE/SPIRE |
| T-011 | Tampering | API parameter manipulation (IDOR) | High | Critical | Object-level ABAC on every endpoint; tenant_id enforcement |
| T-012 | Tampering | Mass assignment / overposting | Medium | High | Schema validation; allowlists; DTOs |
| T-013 | Repudiation | Admin denies configuration change | Medium | High | Append-only audit; hash-chained; actor attribution |
| T-014 | Info Disclosure | Cross-tenant data access | Medium | Critical | RLS + application checks; tenant isolation tests in CI |
| T-015 | Info Disclosure | PII in API responses/errors | Low | Critical | Response filtering; error sanitization; no PII in URLs |
| T-016 | DoS | Resource exhaustion (large queries, exports) | Medium | High | Query limits; pagination; rate limiting; export approval |
| T-017 | Elevation | Privilege escalation via role confusion | Low | Critical | RBAC+ABAC; separation of duties; JIT admin |

### 3.3 Connector Communication (Control Plane ↔ Agent)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation |
|--------|--------|----------|------------|--------|------------|
| T-020 | Spoofing | Rogue agent impersonates legitimate | High | Critical | mTLS cert validation; bootstrap token one-time use; CRL/OCSP |
| T-021 | Spoofing | Control plane impersonation to agent | Medium | Critical | Agent verifies control plane cert; pinned CA; signed jobs |
| T-022 | Tampering | Job modification in transit | Low | Critical | mTLS encryption; job signature verification by agent |
| T-023 | Tampering | Replay of old job | Medium | High | Nonce + expiry + job ID uniqueness; agent replay cache |
| T-024 | Repudiation | Agent denies executing job | Low | High | Signed job + signed result; audit trail both sides |
| T-025 | Info Disclosure | PII in job results/telemetry | Medium | Critical | Local classification; minimised results; agent log redaction |
| T-026 | DoS | Agent flood / queue exhaustion | Medium | High | Rate limiting; queue depth limits; agent health checks |
| T-027 | Elevation | Agent executes unauthorized operation | High | Critical | Typed allowlist; signed job scope verification; read-only default |

### 3.4 Connector Agent → Customer Sources (Local Discovery)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation |
|--------|--------|----------|------------|--------|------------|
| T-030 | Spoofing | Attacker compromises agent binary | High | Critical | Signed binaries; verification on startup; secure distribution |
| T-031 | Tampering | SQL injection via crafted metadata | Low | High | Parameterized queries; metadata-only; no dynamic SQL |
| T-032 | Tampering | Agent configuration modification | Medium | High | Signed config; local integrity checks; tamper alerts |
| T-033 | Repudiation | Unauthorized scan performed | Low | High | Job signature verification; audit trail |
| T-034 | Info Disclosure | Raw PII read from source | Medium | Critical | Read-only DB user; metadata-only mode; local classification; no raw upload |
| T-035 | Info Disclosure | Credentials in agent config/logs | Low | Critical | OS key store / Vault; no hardcoded secrets; log redaction |
| T-036 | DoS | Resource exhaustion on source DB | Medium | High | Query limits; connection pooling; scan scheduling |
| T-037 | Elevation | Agent gains write access to source | High | Critical | Read-only DB permissions; allowlist operations; no shell |

### 3.5 Data Services (PostgreSQL, Object Store, Queue, Cache)

| Threat | STRIDE | Scenario | Likelihood | Impact | Mitigation |
|--------|--------|----------|------------|--------|------------|
| T-040 | Spoofing | Unauthorized DB connection | Low | Critical | Private subnet; mTLS; cert auth; network policies |
| T-041 | Tampering | Direct DB write bypassing API | Medium | Critical | Application-only writes; RLS; audit triggers; no direct access |
| T-042 | Tampering | Object store overwrite / malware upload | Low | High | Signed uploads; virus scan; immutable evidence; versioning |
| T-043 | Repudiation | Audit log deletion / modification | Low | Critical | Append-only; hash chaining; WORM storage; SIEM replication |
| T-044 | Info Disclosure | Cross-tenant data in shared DB | Medium | Critical | RLS + application tenant_id; separate schemas if required |
| T-045 | Info Disclosure | Secrets in DB / cache / queue | Low | Critical | Vault for secrets; field encryption for sensitive metadata |
| T-046 | DoS | Queue flood / connection exhaustion | Medium | High | Queue limits; dead-letter; circuit breakers; auto-scaling |
| T-047 | Elevation | Privilege escalation via DB functions | Low | Critical | Least privilege DB users; no superuser for app |

---

## 4. MITRE ATT&CK Mapping

| Technique | Tactic | Threat IDs | Detection / Mitigation |
|-----------|--------|------------|------------------------|
| T1078 Valid Accounts | Initial Access | T-001, T-010 | MFA, device posture, JIT, session monitoring |
| T1110 Brute Force | Credential Access | T-006 | Rate limiting, lockout, WAF, alerting |
| T1556 Modify Authentication | Persistence | T-002 | Token rotation, short expiry, revocation checks |
| T1040 Network Sniffing | Credential Access | T-022, T-025 | mTLS everywhere; TLS 1.3; certificate pinning |
| T1552.004 Private Keys | Credential Access | T-025, T-035 | Vault/HSM; no keys in config/logs; rotation |
| T1213 Data from Information Repositories | Collection | T-014, T-034 | Tenant isolation; metadata-only; classification |
| T1005 Data from Local System | Collection | T-034 | Read-only agent; no raw upload; local minimisation |
| T1041 Exfiltration Over Command Channel | Exfiltration | T-014, T-025 | Egress controls; DLP; audit on exports |
| T1485 Data Destruction | Impact | T-042 | Immutable evidence; WORM; backup isolation |
| T1491.001 Defacement | Impact | T-012 | Signed deployments; integrity checks; rollback |
| T1565.001 Stored Data Manipulation | Impact | T-041, T-043 | Append-only audit; hash chains; RLS; triggers |

---

## 5. Attack Trees

### 5.1 Goal: Access Tenant A's Data from Tenant B Context

```
Root: Cross-tenant data access
├── API Layer Bypass
│   ├── IDOR via object ID manipulation → Mitigated by ABAC on every endpoint
│   ├── Missing tenant_id filter in query → Mitigated by RLS + application checks
│   └── Shared cache key collision → Mitigated by tenant-prefixed cache keys
├── Database Layer Bypass
│   ├── Direct DB connection → Mitigated by private subnet, mTLS, network policies
│   ├── SQL injection → Mitigated by parameterized queries, ORM
│   └── RLS policy gap → Mitigated by test suite + policy-as-code
├── Storage Layer Bypass
│   ├── Object store path traversal → Mitigated by tenant-scoped prefixes, signed URLs
│   └── Search index leakage → Mitigated by metadata-only index, tenant filter
└── Connector Plane Bypass
    ├── Agent polls wrong tenant queue → Mitigated by mTLS cert per tenant, job tenant_id
    └── Job result sent to wrong tenant → Mitigated by signed job, agent verification
```

### 5.2 Goal: Extract Raw PII via Connector

```
Root: Raw PII exfiltration
├── Agent Configuration
│   ├── Malicious scan mode → Mitigated by signed job, allowlist operations
│   ├── Custom SQL injection → Mitigated by metadata-only adapters, no dynamic SQL
│   └── File read beyond scope → Mitigated by source allowlist, path validation
├── Agent Compromise
│   ├── Binary replacement → Mitigated by signed binary verification on startup
│   ├── Memory scraping → Mitigated by no raw PII in memory (streaming, minimisation)
│   └── Log extraction → Mitigated by structured logging with redaction
├── Communication Channel
│   ├── MITM on job/result → Mitigated by mTLS, certificate pinning
│   └── Replay attack → Mitigated by nonce, expiry, job ID uniqueness
└── Control Plane
    ├── Malicious job from compromised admin → Mitigated by dual approval, audit, JIT
    └── Insider threat → Mitigated by separation of duties, break-glass alerting
```

### 5.3 Goal: Bypass Breach Notification Approval

```
Root: Unauthorized breach notification
├── Workflow Engine
│   ├── State machine bypass → Mitigated by server-side state validation
│   ├── Deadline manipulation → Mitigated by versioned rules, immutable awareness time
│   └── Approval forgery → Mitigated by signed approval chain, MFA for approvers
├── Notification Service
│   ├── Direct API call → Mitigated by service identity, ABAC, audit
│   ├── Webhook spoofing → Mitigated by signed webhooks, replay protection
│   └── Template injection → Mitigated by template sandboxing, approval
└── Evidence
    ├── Evidence tampering → Mitigated by append-only archive, hash chains
    └── Timeline alteration → Mitigated by immutable awareness time, audit trail
```

---

## 6. Security Controls Summary

| Control Category | Implementation | Verification |
|------------------|----------------|--------------|
| **Identity** | OIDC/SAML, MFA, RBAC+ABAC, service identities, mTLS, JIT admin | AuthZ tests; pen test |
| **Network** | Private subnets, WAF, DDoS, egress control, network policies, private endpoints | Network scan; config audit |
| **Data** | TLS 1.3, encryption at rest (KMS/HSM), field encryption, tokenisation, masking | Crypto review; key rotation test |
| **Application** | Input validation, output encoding, schema validation, rate limiting, secure headers | SAST/DAST; OWASP ASVS |
| **Audit** | Append-only events, hash chaining, SIEM, immutable retention, correlation IDs | Tamper test; export verification |
| **Connector** | Signed jobs/binaries, mTLS, allowlists, read-only, local queue, redaction, revocation | Contract tests; revocation test |
| **Secrets** | Vault, dynamic secrets, rotation, lease, no hardcoded values | Secret scan; rotation drill |
| **Supply Chain** | Signed containers, SBOM, dependency scan, base image hardening | SCA; container scan; pen test |
| **Operations** | Immutable infra, IaC policy checks, DR testing, backup isolation, access review | DR drill; access certification |

---

## 7. Residual Risks (Accepted with Monitoring)

| Risk ID | Description | Likelihood | Impact | Acceptance Rationale | Monitoring |
|---------|-------------|------------|--------|---------------------|------------|
| RR-01 | Zero-day in underlying infrastructure (OS, container runtime) | Low | High | Mitigated by patching SLA, minimal base images, runtime security | CVE monitoring; runtime alerts |
| RR-02 | Insider threat with privileged access | Low | Critical | Separation of duties, JIT, break-glass, audit, SIEM correlation | Privileged access alerts; quarterly review |
| RR-03 | Customer misconfigures connector (excessive permissions) | Medium | High | Documentation, defaults, validation, professional services option | Config audit; health checks |
| RR-04 | Legal interpretation error in compliance mapping | Medium | High | Versioned registry, counsel review, customer configurability | Legal review gate; change log |
| RR-05 | Connector agent supply chain compromise | Low | Critical | Signed binaries, reproducible builds, sigstore, verified distribution | Signature verification; SBOM |

---

## 8. Threat Model Review Schedule

| Review Trigger | Scope | Participants |
|----------------|-------|--------------|
| Stage 0 Gate | Full model | Architect, Security Lead, PO |
| Stage 1 Gate | Control plane, auth, data services | Architect, Security Lead, Backend Lead |
| Stage 2 Gate | Connector plane, agent, communication | Architect, Security Lead, Connector Lead |
| Stage 3 Gate | First vertical slice integration | Full team |
| Pre-Production | Full model + pen test results | Architect, Security Lead, Counsel, PO |
| Quarterly | Changes, incidents, new threats | Security Lead, Architect |
| Post-Incident | Incident-specific | Security Lead, Incident Commander |

---

## 9. Next Actions

1. Security Lead to review and validate threat model
2. Map each threat to specific test cases (SAST, DAST, integration, penetration)
3. Define security requirements for each Stage 1 component
4. Create security test plan for CI/CD pipeline
5. Schedule external penetration test for pre-production gate