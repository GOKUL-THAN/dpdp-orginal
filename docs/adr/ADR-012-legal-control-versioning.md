# ADR-012: Legal-Control Versioning and Effective Dates

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Legal Counsel, Privacy Engineer  
**Technical Story:** Define how legal requirements are versioned, stored, and applied in the platform

---

## Context

The specification mandates:
> "Do not hard-code legal interpretations into application code. Maintain a versioned legal-control catalogue with effective dates and customer-configurable applicability."

> "No legal deadline should be embedded as an unchangeable constant. Use versioned, configurable rules with effective dates."

> "Store effective dates in a versioned registry; never scatter legal dates as constants in application code."

The DPDP Act and Rules have **phased commencement** with multiple effective dates, and future amendments/notifications will change applicability.

## Decision

### 1. Legal-Control Registry as First-Class Entity

**Database Table:** `legal_controls` (tenant-aware, versioned)

```sql
CREATE TABLE legal_controls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id),  -- NULL = global/platform default
    control_id VARCHAR(100) NOT NULL,                -- e.g., "DPDP-ACT-6-1"
    instrument_name VARCHAR(200) NOT NULL,           -- "DPDP Act 2023"
    instrument_type VARCHAR(50) NOT NULL,            -- "Act" | "Rules" | "Notification" | "Amendment"
    notification_number VARCHAR(100),                -- "G.S.R. 843(E)"
    section_or_rule VARCHAR(100) NOT NULL,           -- "§6(1)" | "Rule 4"
    official_source_url TEXT NOT NULL,               -- Gazette/MeitY URL
    publication_date DATE NOT NULL,
    effective_from DATE NOT NULL,                    -- When this control applies
    effective_to DATE,                               -- NULL = still in force
    applicability_conditions JSONB,                  -- { "entity_type": ["fiduciary"], "threshold": "SDF" }
    plain_language_requirement TEXT NOT NULL,        -- Non-legal summary
    classification VARCHAR(50) NOT NULL,             -- "STATUTORY_REQUIREMENT" | "CUSTOMER_POLICY" | "RECOMMENDED_PRACTICE" | "OPTIONAL_CAPABILITY"
    product_control_mapping JSONB,                   -- { "modules": ["consent", "notices"], "apis": ["/api/v1/consents"] }
    evidence_requirements JSONB,                     -- { "required": ["consent_receipt", "notice_version"] }
    interpretation_owner VARCHAR(100) NOT NULL,      -- "Legal Counsel" | "DPO" | "Architect"
    legal_review_status VARCHAR(50) NOT NULL DEFAULT 'NOT_REVIEWED', -- "NOT_REVIEWED" | "REVIEWED" | "LEGAL_REVIEW_REQUIRED"
    last_reviewed_at TIMESTAMPTZ,
    supersedes_control_id UUID REFERENCES legal_controls(id),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    
    UNIQUE (tenant_id, control_id, effective_from)
);

-- Indexes
CREATE INDEX idx_legal_controls_tenant_effective ON legal_controls(tenant_id, effective_from, effective_to);
CREATE INDEX idx_legal_controls_control_id ON legal_controls(control_id);
CREATE INDEX idx_legal_controls_classification ON legal_controls(classification);
CREATE INDEX idx_legal_controls_review_status ON legal_controls(legal_review_status);
```

### 2. Versioning Strategy

| Change Type | Action | Versioning |
|-------------|--------|------------|
| **New legislation** | Insert new control with `effective_from` = commencement date | New `control_id` (e.g., `DPDP-ACT-6-1-v2`) |
| **Amendment** | Insert new control; set `supersedes_control_id` to old | New version; old gets `effective_to` |
| **Clarification/guidance** | Update `plain_language_requirement`, `notes`; `last_reviewed_at` | Same `control_id`; audit trail via `updated_at` |
| **Customer-specific applicability** | Insert tenant-scoped row overriding global | `tenant_id` set; inherits global unless overridden |
| **Repeal** | Set `effective_to` = repeal date; `classification` = "REPEALED" | No deletion; historical record |

### 3. Effective Date Resolution (Runtime)

**Service:** `LegalControlService` (singleton, cached with TTL)

```typescript
interface ApplicableControl {
  control: LegalControl;
  isApplicable: boolean;
  applicabilityReason: string;
}

async function getApplicableControls(
  tenantId: UUID,
  classification?: ControlClassification,
  atDate: Date = new Date()
): Promise<ApplicableControl[]> {
  // 1. Fetch all controls for tenant (including global NULL tenant_id)
  // 2. Filter by effective_from <= atDate AND (effective_to IS NULL OR effective_to > atDate)
  // 3. Evaluate applicability_conditions against tenant profile
  // 4. Apply tenant overrides (tenant_id row wins over global)
  // 5. Return with applicability determination
}
```

### 4. Customer-Configurable Applicability

**Tenant Profile Fields** (stored in `tenants` or `legal_entities`):
```json
{
  "legal_control_applicability": {
    "DPDP-ACT-8": { "applicable": true, "reason": "Notified as SDF on 2026-01-15", "overridden_by": "legal-counsel@customer.com" },
    "DPDP-RULE-12": { "applicable": false, "reason": "No government notification for data localisation", "overridden_by": "legal-counsel@customer.com" },
    "DPDP-ACT-14": { "applicable": "conditional", "condition": "cross_border_transfer_exists", "countries_restricted": ["CN", "RU"] }
  }
}
```

### 5. Integration Points

| Consumer | Usage |
|----------|-------|
| **Consent Module** | Checks `DPDP-ACT-6-2`, `DPDP-ACT-6-3`, `DPDP-RULE-18` for consent requirements |
| **Notice Module** | Checks `DPDP-ACT-9`, `DPDP-RULE-17` for notice content/timing |
| **Rights Module** | Checks `DPDP-ACT-10`, `DPDP-RULE-5`, `DPDP-RULE-20` for response deadlines |
| **Retention/Deletion** | Checks `DPDP-ACT-12`, `DPDP-RULE-9` for retention periods, erasure rules |
| **Incident/Breach** | Checks `DPDP-ACT-12`, `DPDP-RULE-8` for notification deadlines (versioned!) |
| **SDF Features** | Checks `DPDP-ACT-8`, `DPDP-RULE-7` applicability (feature flag) |
| **Cross-Border** | Checks `DPDP-ACT-14`, `DPDP-RULE-11`, `DPDP-RULE-12` for transfer restrictions |
| **Compliance Dashboard** | Aggregates all applicable controls; shows status, evidence gaps |
| **Audit/Export** | Includes applicable control IDs with each evidence item |

### 6. Deadline Calculation (Breach Notification Example)

```typescript
interface DeadlineRule {
  controlId: string;           // "DPDP-RULE-8"
  triggerEvent: string;        // "awareness_time"
  deadlineHours: number;       // 72 (Board intimation), 72 (affected principals) 
  deadlineBusinessHours: boolean;
  extensionsAllowed: boolean;
  extensionAuthority: string;  // "Data Protection Board"
  maxExtensionHours: number;
  version: number;             // Rule version
  effectiveFrom: Date;
  effectiveTo: Date | null;
}

// Resolution: At incident creation, fetch applicable DeadlineRule for tenant at awareness_time
// Calculate deadline; store in incident record; immutable thereafter
```

---

## Consequences

### Positive
- **No hard-coded legal logic:** All dates, deadlines, applicability in registry
- **Audit trail:** Every control change tracked with `supersedes_control_id`, `updated_at`
- **Customer control:** Tenant overrides documented with reason and owner
- **Legal review gates:** `legal_review_status` forces counsel sign-off
- **Historical accuracy:** Incidents use rules effective at awareness time
- **Flexible:** Handles amendments, notifications, court rulings, sectoral rules

### Negative
- **Complexity:** Registry service, caching, condition evaluation
- **Performance:** Lookup on every legally-sensitive operation (mitigated: caching, pre-computation)
- **Governance:** Requires legal counsel to maintain registry (by design)

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Registry out of date | Automated monitoring of MeitY/Gazette; legal review gate at each Stage |
| Condition evaluation error | Unit tests for each condition type; legal review of logic |
| Tenant override creates compliance gap | Override requires `interpretation_owner` approval; audit trail |
| Cache stale during amendment | TTL 1 hour; cache invalidation on registry write; event-driven refresh |
| Conflicting controls | `supersedes_control_id` chain; validation prevents cycles |

---

## Implementation Checklist

- [ ] `legal_controls` table with migration
- [ ] `LegalControlService` with caching (Redis, TTL 1h)
- [ ] Applicability condition evaluator (JSONLogic or custom)
- [ ] Tenant override API (admin UI)
- [ ] Legal review workflow (status transitions, notifications)
- [ ] Deadline rule engine (versioned, immutable at trigger time)
- [ ] Integration in Consent, Notice, Rights, Retention, Incident modules
- [ ] Compliance dashboard queries registry
- [ ] Audit events for all registry changes
- [ ] Seed data: Baseline DPDP Act/Rules controls (from COMPLIANCE_MAPPING.md)
- [ ] Automated Gazette/MeitY monitoring (future: webhook/feed parser)

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Hard-coded constants with config overrides** | Violates spec; scattering dates; no audit trail; can't handle amendments |
| **External rules engine (OPA/Rego for legal rules)** | Overkill; legal rules are data, not complex logic; versioning harder |
| **Separate "legal service" microservice** | Premature; registry is data-centric; keep in modular monolith |
| **Customer manages own legal registry** | Platform must provide baseline; customer overrides only |

---

## References

- Spec: Architecture README §3, §13 (Legal-control catalogue fields)
- Spec: Claude Code Master Spec §3.1, §3.2, §16 (ADR-012)
- Spec: Ultimate Prompt §3 (Regulatory Research and Legal Control)
- MeitY: https://www.meity.gov.in/
- Gazette of India: https://egazette.gov.in/
- India Code: https://www.indiacode.nic.in/