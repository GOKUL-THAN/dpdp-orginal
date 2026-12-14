# ADR-006: Policy Engine and Policy Distribution

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Security Lead, Privacy Engineer  
**Technical Story:** Define the policy-as-code engine, distribution model, and evaluation points

---

## Context

The specification requires:
- "Policy as code: versioned, testable and reviewable policy rules"
- "Policy Decision / Distribution" as a control plane module
- "OPA or equivalent policy engine"
- Policies for: tenant isolation, data access, connector operations, retention, deletion, breach notification, consent propagation, access control

Policies must be:
- Versioned and auditable
- Testable in CI/CD
- Distributed to enforcement points (API, workers, connector agent)
- Evaluated with full context (tenant, user, resource, action, environment)
- Fail-safe: deny by default if policy unavailable

## Decision

### 1. Engine: **Open Policy Agent (OPA) with Rego**

**Why OPA:**
- Industry standard for policy-as-code
- Rego: declarative, expressive, testable
- WASM compilation for embedding (Go agent, Node.js workers)
- Distributed evaluation: sidecar, library, or HTTP API
- Rich ecosystem: VS Code extension, REPL, test framework, GitHub Actions
- Proven at scale (Kubernetes, Envoy, Terraform, Kafka)

**Alternatives Evaluated:**
| Alternative | Rejected Because |
|-------------|------------------|
| **Cedar (AWS)** | Newer; less ecosystem; Go binding less mature |
| **Custom TypeScript engine** | Reinventing wheel; harder to embed in Go agent |
| **XACML** | XML-based; complex; outdated |
| **Casbin** | Less expressive for complex ABAC; no WASM for Go |

### 2. Policy Structure

```
policies/
├── lib/
│   ├── common.rego              # Shared helpers (tenant, time, crypto)
│   ├── models.rego              # Data models (User, Resource, Action)
│   └── utils.rego               # Utility functions
├── tenant/
│   ├── isolation.rego           # Cross-tenant access denial
│   └── suspension.rego          # Tenant suspension effects
├── api/
│   ├── rbac.rego                # Role-based permissions
│   ├── abac.rego                # Attribute-based conditions
│   ├── object_level.rego        # Per-resource authorization
│   └── sensitive_operations.rego # Exports, deletions, approvals
├── connector/
│   ├── job_verification.rego    # Agent verifies job scope/signature
│   ├── operation_allowlist.rego # Allowed operations per agent
│   └── data_minimisation.rego   # Result filtering rules
├── workflow/
│   ├── consent_propagation.rego # Withdrawal propagation rules
│   ├── rights_fulfillment.rego  # Rights request processing
│   ├── retention_deletion.rego  # Retention checks, legal hold blocks
│   └── breach_notification.rego # Deadline calculation, approval gates
├── data/
│   ├── classification.rego      # Classification confidence thresholds
│   ├── minimisation.rego        # What data can leave connector
│   └── residency.rego           # Cross-border transfer restrictions
└── test/
    ├── *.rego_test              # Unit tests per policy
    └── fixtures/                # Test input data
```

### 3. Policy Distribution Model

| Enforcement Point | Distribution Method | Update Frequency | Failure Mode |
|-------------------|---------------------|------------------|--------------|
| **Control Plane API** | Embedded OPA (Go library) | Deploy-time (container image) | Fail closed (deny) |
| **Workers** | Embedded OPA (Go library) | Deploy-time | Fail closed |
| **Connector Control Service** | Embedded OPA (Go library) | Deploy-time | Fail closed |
| **Connector Agent (Go)** | WASM module (compiled Rego) | Control plane push (signed) | Fail closed; use cached |
| **Notification Service** | Embedded OPA (Go library) | Deploy-time | Fail closed |

**Distribution Flow:**
```
1. Policy repo → CI/CD → OPA bundle (tar.gz) + SHA256 + cosign signature
2. Control plane stores bundle in object store + DB (version, hash, signature)
3. Services (API, workers, connector-control): Pull at startup; verify signature; load
4. Connector Agent: Receives `PolicyUpdate` job (signed) → Downloads bundle → Verifies → Loads WASM
5. All: Cache last-known-good bundle; on verification failure → use cache + alert
```

### 4. Evaluation Context (Input Document)

```json
{
  "principal": {
    "id": "user-uuid",
    "type": "USER | SERVICE | CONNECTOR",
    "tenant_id": "tenant-uuid",
    "roles": ["privacy_officer"],
    "permissions": ["consent:write", "notice:publish"],
    "legal_entities": ["le-uuid-1"],
    "business_units": ["bu-uuid-1"],
    "assigned_cases": ["case-uuid-1"],
    "jit_active": false,
    "mfa_verified": true,
    "auth_method": "oidc_mfa"
  },
  "resource": {
    "id": "resource-uuid",
    "type": "CONSENT_RECEIPT | NOTICE | RIGHTS_REQUEST | DATASET | DELETION_JOB",
    "tenant_id": "tenant-uuid",
    "legal_entity_id": "le-uuid-1",
    "business_unit_id": "bu-uuid-1",
    "data_categories": ["contact", "identity"],
    "purpose_ids": ["purpose-uuid-1"],
    "system_ids": ["system-uuid-1"],
    "classification": "CONFIDENTIAL",
    "owner_id": "user-uuid-2",
    "status": "ACTIVE",
    "legal_holds": ["hold-uuid-1"]
  },
  "action": {
    "name": "READ | WRITE | DELETE | EXPORT | APPROVE | PROPAGATE",
    "scope": "TENANT | LEGAL_ENTITY | BUSINESS_UNIT | RESOURCE",
    "sensitive": true,
    "requires_approval": true,
    "approval_chain": ["user-uuid-3", "user-uuid-4"]
  },
  "environment": {
    "timestamp": "2026-12-14T10:30:00Z",
    "request_id": "correlation-uuid",
    "source_ip": "10.0.1.5",
    "user_agent": "Mozilla/5.0...",
    "deployment": "SAAS | DEDICATED | ONPREM"
  }
}
```

### 5. Policy Versioning & Testing

| Aspect | Implementation |
|--------|----------------|
| **Versioning** | Git tags (`policy/v1.2.0`); bundle includes version |
| **Testing** | `opa test policies/ -v` in CI; 100% coverage target for decision logic |
| **Linting** | `opa fmt` + `opa check`; Rego style guide |
| **Simulation** | `opa eval` with test fixtures; golden files for regression |
| **Canary** | New policy version → shadow mode (log decisions, don't enforce) → gradual rollout |
| **Rollback** | Previous bundle version retained; instant switch via config |

### 6. Fail-Safe Behaviour

| Scenario | Behaviour |
|----------|-----------|
| OPA unavailable (embed) | Deny all; log error; alert; health check fails |
| Policy bundle verification fails | Use last-known-good cached bundle; alert |
| Policy evaluation error | Deny; log full input (redacted); alert |
| Connector agent policy stale | Agent refuses jobs after `policy_max_age` (default 24h); phones home |
| Conflicting policies | Deterministic ordering: deny > allow; explicit deny wins |

---

## Consequences

### Positive
- **Unified policy language:** Same Rego for API, workers, agent
- **Testable:** Unit tests in CI; simulation; golden files
- **Distributed:** WASM for agent; embed for services
- **Auditable:** Every decision logged with input (redacted), policy version, result
- **Fail-safe:** Deny by default aligns with zero trust

### Negative
- **Learning curve:** Rego is declarative; team training needed
- **Performance:** Embedded OPA adds latency (~1-5ms); WASM slower (~10-20ms)
- **Complexity:** Bundle distribution, caching, versioning, rollback
- **Debugging:** Policy decisions need tracing (OPA decision logs)

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Policy bypass via code | Code review: all authZ via `policyEngine.allow()`; no manual checks |
| Stale policy in agent | Max age enforcement; health check includes policy version |
| Decision log PII leakage | Redact input before logging; structured log schema |
| Policy bundle tampering | Cosign signature verification; SHA256 pinning |
| OPA version upgrade breaking policies | Pin OPA version; test matrix; canary deployment |

---

## Implementation Checklist

- [ ] OPA bundle build in CI (GitHub Actions)
- [ ] Policy repo structure with lib/, tenant/, api/, connector/, workflow/, data/
- [ ] Unit tests for each policy (`*_test.rego`)
- [ ] Embedded OPA in NestJS (via `@open-policy-agent/opa-wasm` or Go CGO)
- [ ] Embedded OPA in Go services (via `github.com/open-policy-agent/opa/v1`)
- [ ] WASM compilation for connector agent (`opa build -t wasm`)
- [ ] Bundle distribution API (signed, versioned, SHA256)
- [ ] Agent policy update job handler
- [ ] Decision logging (structured, redacted, to audit pipeline)
- [ ] Health checks include policy version
- [ ] Canary/shadow mode for policy rollout
- [ ] Policy documentation (README per policy file)

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Hard-coded authorization in services** | Not versioned; not testable; not distributable to agent |
| **Database-driven rules (rules engine table)** | Not code-reviewable; hard to test; no WASM for agent |
| **Custom DSL** | Reinventing OPA; no ecosystem; maintenance burden |
| **Centralized PDP (HTTP API)** | Latency; availability; agent needs offline capability |

---

## References

- Spec: Architecture README §4.1, §4.2, §9
- Spec: Claude Code Master Spec §7.2, §10.3
- OPA Documentation: https://www.openpolicyagent.org/
- Rego Language Reference
- NIST SP 800-53: AC-3, AC-16, SI-10