# ADR-003: Metadata-First Connector Data Policy

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Connector Lead, Privacy Engineer, Security Lead  
**Technical Story:** Define what data the connector transmits to the control plane and enforce minimisation

---

## Context

The core architecture principle: **"Centralise governance, policy, workflows, metadata and evidence. Keep raw personal data in its source environment by default."**

The specification mandates:
- "Raw records and sample values are never transmitted centrally by default"
- "Local detection, confidence/explanation, customer taxonomy, human review, false-positive feedback, no raw detected values in logs or central results"
- "Show scan mode, coverage, exclusions, freshness and errors. Never present a metadata scan as a full content scan."

## Decision

**Enforce a strict Metadata-First Policy with four explicit scan modes:**

### 1. Scan Modes (Hierarchical, Increasing Data Access)

| Mode | ID | Data Access | Data Transmitted to Control Plane | Use Case |
|------|-----|-------------|-----------------------------------|----------|
| **Inventory Only** | `INVENTORY` | Resource names, schemas, ownership, config metadata | Resource inventory only (DB names, table names, column names, types) | Initial onboarding; compliance mapping |
| **Metadata Scan** | `METADATA_SCAN` | Column names, types, labels, constraints, indexes, statistics | Full schema metadata + classification hints (no record values) | Data mapping; RoPA; purpose linking |
| **Sampled Classification** | `SAMPLED_CLASSIFICATION` | Customer-approved small sample (e.g., 100 rows) read locally | **Only**: category, confidence score, aggregate counts, data quality metrics | High-confidence classification; sensitive data detection |
| **Approved Remediation** | `REMEDIATION` | Narrowly scoped write operation (tag, mask, restrict, delete) | Execution evidence (success/failure, rows affected, verification) | Rights fulfillment; retention deletion; legal hold |

### 2. Data Minimisation Rules (Enforced by Connector Agent)

| Rule | Enforcement Point | Violation Action |
|------|-------------------|------------------|
| **No raw record values in job results** | Agent result formatter | Job fails; audit event; alert |
| **No PII in agent logs/telemetry** | Structured logger with redaction | Log entry dropped; audit event |
| **Sampled classification requires explicit approval** | Job schema validation | Job rejected; audit event |
| **Remediation requires separate signed job** | Agent operation allowlist | Operation rejected; audit event |
| **Classification confidence below threshold → human review** | Agent classification engine | Result flagged `REVIEW_REQUIRED`; not auto-applied |
| **Scan limitations always recorded** | Job result metadata | UI shows mode, coverage, exclusions, errors |

### 3. Connector Agent Architecture (Enforces Minimisation)

```
┌─────────────────────────────────────────────────────────────┐
│                    CONNECTOR AGENT (Go)                     │
├─────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ Job Verifier │→ │  Executor    │→ │ Result Formatter │  │
│  │ (signature,  │  │ (allowlisted │  │ (MINIMISATION    │  │
│  │  scope, exp, │  │  operations) │  │  ENFORCED HERE)  │  │
│  │  nonce, ops) │  │              │  │                  │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│         │                │                    │             │
│         ▼                ▼                    ▼             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              LOCAL ENCRYPTED QUEUE                    │  │
│  │  (AES-256-GCM; at-rest encryption; replay protection)│  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                  │
│                          ▼                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              OUTBOUND mTLS CLIENT                     │  │
│  │  (cert pinning; mutual auth; health/heartbeat)        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

### 4. Job Schema (Signed, Scoped, Minimised)

```json
{
  "job_id": "uuid-v7",
  "tenant_id": "uuid",
  "source_id": "uuid",
  "operation": "DISCOVER_METADATA | CLASSIFY_SAMPLE | EXECUTE_REMEDIATION",
  "mode": "INVENTORY | METADATA_SCAN | SAMPLED_CLASSIFICATION | REMEDIATION",
  "scope": {
    "databases": ["db1"],
    "schemas": ["public"],
    "tables": ["users", "orders"],
    "columns": ["email", "ssn"],
    "sample_size": 100,
    "sample_method": "BERNOULLI | SYSTEM"
  },
  "classification_config": {
    "categories": ["contact", "identity", "financial", ...],
    "confidence_threshold": 0.85,
    "require_human_review_below": 0.7
  },
  "remediation_config": {
    "action": "TAG | MASK | RESTRICT | DELETE",
    "target": "column | table | row",
    "parameters": {}
  },
  "expires_at": "ISO8601",
  "nonce": "base64-32bytes",
  "signature": "base64-ed25519",
  "control_plane_version": "1.0.0"
}
```

### 5. Result Schema (Minimised by Design)

```json
{
  "job_id": "uuid-v7",
  "status": "COMPLETED | PARTIAL | FAILED",
  "scan_mode": "METADATA_SCAN",
  "started_at": "ISO8601",
  "completed_at": "ISO8601",
  "coverage": {
    "databases_scanned": 5,
    "tables_scanned": 142,
    "columns_scanned": 2847,
    "columns_classified": 2847,
    "columns_unclassified": 0,
    "excluded": ["audit_log", "temp_*"],
    "errors": []
  },
  "results": [
    {
      "database": "crm",
      "schema": "public",
      "table": "customers",
      "column": "email",
      "data_type": "varchar(255)",
      "classification": {
        "category": "contact",
        "confidence": 0.98,
        "method": "PATTERN_REGEX",
        "pattern_matched": "^[\\w.-]+@[\\w.-]+\\.\\w+$"
      },
      "statistics": {
        "null_count": 12,
        "distinct_count": 15420,
        "sample_values": null
      }
    }
  ],
  "evidence": {
    "scan_hash": "sha256-hex",
    "agent_version": "1.0.0",
    "classification_rules_version": "2026.12"
  }
}
```

**Critical: `sample_values` is ALWAYS `null` in transmitted results.**

---

## Consequences

### Positive
- **Privacy by default:** Raw PII never leaves customer network unless explicitly approved
- **Regulatory alignment:** Matches DPDP data minimisation principle
- **Customer trust:** Transparent about what data moves where
- **Reduced liability:** Less centralised data = smaller breach impact
- **Clear UI:** Scan mode always visible; no false confidence

### Negative
- **Limited central analysis:** Cannot run cross-tenant analytics on raw data (by design)
- **Classification accuracy:** Local-only may miss context (mitigated: customer taxonomy, review queue)
- **Remediation latency:** Separate approval per action (by design for safety)

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Customer bypasses minimisation via custom adapter | Adapter SDK enforces minimisation; contract tests; code review |
| Sampled classification approved but too broad | Configurable max sample size; scope validation; audit trail |
| Agent compromised to exfiltrate data | Signed binary verification; egress allowlist; log redaction; tamper alerts |
| Control plane requests raw data via job | Job schema validation rejects unknown operations; allowlist only |

---

## Implementation Requirements

### Connector Agent (Go)
- [ ] Result formatter **hardcodes** `sample_values: null` for all scan modes
- [ ] Logger **redacts** all field values matching PII patterns
- [ ] Operation allowlist **excludes** arbitrary SQL/shell
- [ ] Local queue **encrypts** at rest (AES-256-GCM)
- [ ] Health endpoint **excludes** job payloads

### Control Plane API
- [ ] Job creation validates mode, scope, operation against allowlist
- [ ] Job signature includes all fields; agent verifies
- [ ] Result ingestion validates schema; rejects if `sample_values` present
- [ ] UI **always displays** scan mode, coverage, exclusions, errors

### Contract Tests (CI)
- [ ] Invalid mode rejected
- [ ] Raw values in result → rejection
- [ ] Unapproved remediation → rejection
- [ ] Expired/replayed job → rejection
- [ ] Revoked agent → rejection

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Centralised classification (send samples)** | Violates core principle; customer data leaves network; higher breach risk |
| **Hybrid (optional central classification)** | Complexity; confusing UI; slippery slope to centralised PII |
| **No classification in MVP** | Core value proposition; DPDP requires classification for compliance |

---

## References

- Spec: Architecture README §1.1, §4.1, §5.4, §6.2
- Spec: Claude Code Master Spec §1.3, §5.4, §5.5, §10.3
- DPDP Act §6: Data minimisation principle
- NIST SP 800-53: SI-12 Information Handling and Retention