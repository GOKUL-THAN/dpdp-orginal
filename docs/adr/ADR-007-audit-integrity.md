# ADR-007: Audit Integrity and Evidence Retention

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Security Lead, Legal Counsel  
**Technical Story:** Define the audit event pipeline, tamper-evidence mechanisms, and evidence retention architecture

---

## Context

The specification mandates:
- "Append-only audit event pipeline"
- "Evidence object references and hashes"
- "Control-to-evidence mapping"
- "Use append-only/tamper-evident archive and independent backup. Hash chaining alone does not prove event truthfulness."
- "Each security/privacy event should include: Event ID, Tenant and legal entity, Actor or service identity, Action and target, Timestamp in UTC, Source IP/device context where lawful and necessary, Policy decision and reason, Correlation ID and workflow/job ID, Before/after state reference or cryptographic digest, not unnecessary raw data, Result, error code and approval chain"

Requirements:
- Tamper-evident (detect modification)
- Immutable retention (prevent deletion)
- Independent verification (third-party audit)
- Legal admissibility (chain of custody)
- Performance at scale (millions of events/day)
- Tenant isolation

## Decision

### 1. Dual-Layer Audit Architecture

| Layer | Technology | Purpose | Retention |
|-------|------------|---------|-----------|
| **Operational Audit** | PostgreSQL `audit_events` table (RLS) | Real-time queries, dashboards, API access | 2 years (configurable) |
| **Immutable Archive** | Append-only object store (S3/MinIO) + WORM + SIEM | Legal evidence, tamper-proof, long-term | 7-10 years / regulatory requirement |

**Data Flow:**
```
Service → Audit Interceptor → 
  ├─→ PostgreSQL (async, batched) → Dashboards, API
  └─→ Outbox Table → Worker → Object Store (JSONL, gzipped, partitioned) → SIEM
```

### 2. Audit Event Schema

```sql
CREATE TABLE audit_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id VARCHAR(100) NOT NULL UNIQUE,           -- Business event ID (e.g., "CONSENT_WITHDRAWN-<uuid>")
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    legal_entity_id UUID REFERENCES legal_entities(id),
    actor_type VARCHAR(50) NOT NULL,                 -- USER | SERVICE | CONNECTOR | SYSTEM
    actor_id UUID NOT NULL,                          -- User ID, Service ID, Connector ID
    actor_identity TEXT,                             -- Email, service name, connector CN
    action VARCHAR(100) NOT NULL,                    -- CREATE, READ, UPDATE, DELETE, EXPORT, APPROVE, etc.
    target_type VARCHAR(100) NOT NULL,               -- Resource type
    target_id UUID,                                  -- Resource ID
    target_repr JSONB,                               -- Minimal representation (no PII)
    timestamp_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    source_ip INET,
    user_agent TEXT,
    device_fingerprint_hash VARCHAR(64),             -- SHA256 of device attrs
    correlation_id UUID,                             -- Workflow/job/request correlation
    workflow_id UUID,                                -- Workflow instance
    job_id UUID,                                     -- Connector job
    policy_decision VARCHAR(50),                     -- ALLOW | DENY | CHALLENGE
    policy_reason TEXT,                              -- Why allowed/denied
    policy_version VARCHAR(50),                      -- OPA bundle version
    approval_chain JSONB,                            -- [{approver_id, role, timestamp, decision}]
    before_state_hash VARCHAR(64),                   -- SHA256 of before state (if applicable)
    after_state_hash VARCHAR(64),                    -- SHA256 of after state (if applicable)
    result VARCHAR(50) NOT NULL,                     -- SUCCESS | FAILURE | PARTIAL
    error_code VARCHAR(100),
    error_message TEXT,                              -- Sanitized (no PII/secrets)
    evidence_refs JSONB,                             -- [{type, object_key, hash, size}]
    hash_chain_prev VARCHAR(64),                     -- SHA256 of previous event in tenant chain
    hash_chain_curr VARCHAR(64) NOT NULL,            -- SHA256 of this event (for verification)
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Partition by tenant_id + month for performance
CREATE INDEX idx_audit_events_tenant_time ON audit_events (tenant_id, timestamp_utc DESC);
CREATE INDEX idx_audit_events_correlation ON audit_events (correlation_id);
CREATE INDEX idx_audit_events_actor ON audit_events (actor_type, actor_id);
CREATE INDEX idx_audit_events_target ON audit_events (target_type, target_id);
CREATE INDEX idx_audit_events_hash_chain ON audit_events (tenant_id, hash_chain_curr);
```

### 3. Hash Chain Construction (Per Tenant)

```
Event N:  hash_chain_curr = SHA256(hash_chain_prev || event_id || timestamp || payload_hash)
Event N+1: hash_chain_prev = Event N.hash_chain_curr
```

**Genesis Event:** `hash_chain_prev = "0".repeat(64)` (per tenant)

**Verification Algorithm:**
```python
def verify_chain(tenant_id, start_date, end_date):
    events = fetch_ordered_events(tenant_id, start_date, end_date)
    prev_hash = "0" * 64
    for event in events:
        expected = sha256(prev_hash + event.event_id + event.timestamp + event.payload_hash)
        if expected != event.hash_chain_curr:
            return FAILURE, event.id
        if event.hash_chain_prev != prev_hash:
            return FAILURE, event.id
        prev_hash = event.hash_chain_curr
    return SUCCESS, None
```

**Limitations Documented:** Hash chaining proves *sequence integrity*, not *event truthfulness*. Requires:
- Trusted timestamp source (NTP with authenticated time)
- Independent archive (SIEM) for cross-verification
- Periodic anchor to external trust (e.g., blockchain, newspaper, RFC 3161 timestamping)

### 4. Immutable Archive (Object Store)

**Format:** JSON Lines (`.jsonl.gz`), partitioned by `tenant_id/year/month/day/`

```
s3://dpdp-audit-archive/
  └── tenant-{tenant-id}/
      └── 2026/
          └── 12/
              └── 14/
                  ├── audit-events-000001.jsonl.gz
                  ├── audit-events-000002.jsonl.gz
                  └── manifest.json                  # SHA256 of each file, record counts
```

**Object Store Configuration:**
- **Versioning:** Enabled
- **Object Lock (WORM):** Compliance mode; retention period = legal requirement
- **Encryption:** SSE-KMS (customer-managed key option)
- **Lifecycle:** Transition to Glacier/Archive after 90 days
- **Replication:** Cross-region (for DR)

**Archive Worker:**
- Runs every 5 minutes
- Batches events from `audit_outbox` table
- Compresses (gzip), writes to object store
- Updates `audit_outbox` with `archived_at`, `object_key`
- Generates daily manifest with file hashes

### 5. SIEM Integration

**Export Format:** CEF / JSON / Syslog (configurable per tenant)

**Export Pipeline:**
```
Archive Worker → SIEM Export Queue → SIEM Connector → Splunk / Sentinel / Elastic / Custom
```

**SIEM Connector Features:**
- Batch with acknowledgment
- Checkpoint tracking (last exported event_id)
- Retry with exponential backoff
- Dead-letter queue for failed exports
- Encryption in transit (TLS 1.3) and at rest

### 6. Evidence Repository (Separate from Audit)

**Purpose:** Store *evidence objects* referenced by audit events (exports, reports, signed jobs, scan results, consent receipts)

| Evidence Type | Storage | Retention | Access |
|---------------|---------|-----------|--------|
| Consent receipts | Encrypted object store | Per consent policy | Authorized roles |
| Notice versions | Encrypted object store | 7 years | Authorized roles |
| Rights case exports | Encrypted object store | Per case policy | Case participants |
| Deletion verification | Encrypted object store | 7 years | Privacy officer |
| Scan results | Encrypted object store | Per inventory policy | Data analysts |
| Breach notifications | Encrypted object store | 3 years | Legal/Privacy |
| Processor contracts | Encrypted object store | 7 years post-term | Legal/Vendor mgmt |

**Evidence Object Metadata (in PostgreSQL `evidence_items`):**
```sql
CREATE TABLE evidence_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),
    evidence_type VARCHAR(100) NOT NULL,
    object_key TEXT NOT NULL,                    -- S3 key
    object_hash VARCHAR(64) NOT NULL,            -- SHA256
    object_size BIGINT NOT NULL,
    content_type VARCHAR(100),
    referenced_by JSONB,                         -- [{audit_event_id, workflow_id, case_id}]
    retention_until DATE,
    legal_hold BOOLEAN DEFAULT FALSE,
    uploaded_by UUID NOT NULL,
    uploaded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (tenant_id, object_key)
);
```

### 7. PII Redaction in Audit

**Redaction Rules (Applied at Interceptor):**
| Field | Redaction |
|-------|-----------|
| `target_repr` | Remove: email, phone, SSN, passport, credit card, IP (last octet), biometric refs |
| `error_message` | Remove stack traces; sanitize SQL; replace values with `[REDACTED]` |
| `source_ip` | Hash with tenant-specific salt (for correlation without raw IP) |
| `user_agent` | Keep family/version; remove unique identifiers |
| `evidence_refs` | Only metadata (key, hash, size); never content |

**Implementation:** Structured logger with custom redaction middleware; tested in CI.

---

## Consequences

### Positive
- **Tamper-evident:** Hash chain + WORM object store + SIEM replication
- **Legally admissible:** Chain of custody; independent verification possible
- **Tenant isolated:** RLS + partitioned archive paths
- **Performant:** Operational queries on PG; archive for cold storage
- **Flexible retention:** Per-evidence-type; legal hold enforcement

### Negative
- **Storage growth:** Millions of events/day → TB/month (mitigated: compression, tiering)
- **Complexity:** Dual write, archive worker, SIEM connector, hash chain verification
- **Verification cost:** Full chain verification is O(n) (mitigated: periodic checkpoints, sampling)

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Hash chain broken (bug, clock drift) | Automated daily verification job; alert on failure; manual repair procedure |
| Archive worker lag | Monitoring: `audit_outbox` lag metric; alert > 5 min; auto-scale worker |
| SIEM export failure | Dead-letter queue; retry with backoff; alert on DLQ growth |
| PII in audit despite redaction | CI test: synthetic PII injection → verify redaction; penetration test |
| Object store WORM misconfiguration | IaC validates Object Lock; quarterly compliance scan |
| Clock drift affects timestamps | NTP with authentication; `timestamp_utc` from DB `NOW()` not app clock |

---

## Implementation Checklist

- [ ] `audit_events` table with RLS, partitioning, hash chain columns
- [ ] NestJS audit interceptor (auto-captures context, redacts, writes to outbox)
- [ ] `audit_outbox` table + archive worker (batched, compressed, partitioned)
- [ ] Object store bucket with Versioning + Object Lock (WORM) + KMS
- [ ] SIEM export connector (configurable format, checkpoint, DLQ)
- [ ] Hash chain verification job (daily, per tenant, alerts)
- [ ] Evidence repository API (`evidence_items` table + object store)
- [ ] Legal hold enforcement on evidence (blocks deletion/archive expiry)
- [ ] Redaction middleware + CI test with synthetic PII
- [ ] Audit event OpenAPI schema (for external consumers)
- [ ] Dashboard: audit event search, hash chain status, archive lag, SIEM health

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Blockchain/ledger for audit** | Overkill; performance; cost; legal uncertainty; WORM + hash chain sufficient |
| **Single PostgreSQL table (no archive)** | Not immutable; admin can delete; no WORM; fails legal admissibility |
| **SIEM only (no local PG)** | Slow queries; no real-time dashboards; vendor lock-in |
| **Merkle tree instead of hash chain** | Complexity; hash chain sufficient for linear audit log; Merkle for sparse proofs |
| **RFC 3161 trusted timestamping per event** | Cost; latency; overkill; periodic anchoring sufficient |

---

## References

- Spec: Architecture README §8.4, §8.7
- Spec: Claude Code Master Spec §10.4, §13
- Spec: Ultimate Prompt §9 (Security Baseline)
- NIST SP 800-53: AU-2, AU-3, AU-4, AU-5, AU-6, AU-9, AU-10, AU-11
- RFC 3161: Time-Stamp Protocol
- AWS S3 Object Lock / Azure Immutable Storage / GCP Object Versioning