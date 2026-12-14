# ADR-005: SSO, Identity Federation and Privileged Access

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Security Lead, Platform Lead  
**Technical Story:** Define authentication, federation, and privileged access architecture

---

## Context

The platform must support:
- Customer-owned identity providers (OIDC/SAML)
- Multi-factor authentication for privileged roles
- Service identities for connectors and workers
- Just-in-time (JIT) privileged access with approval
- Break-glass emergency access with full audit
- Immediate revocation across all sessions
- Platform operations admin (Global Minds) separate from customer admins

Specification requires: "OIDC/SAML SSO. MFA for all privileged users and sensitive operations. RBAC + ABAC. Tenant isolation in every service and data access path. Short-lived access tokens and refresh-token rotation. Service-to-service identity and mTLS. Just-in-time admin access with reason and expiry. Break-glass account with offline protection, alerting and review. Immediate user/session/connector revocation. Periodic access certification."

## Decision

### 1. Identity Provider Integration

| Deployment Model | IdP Strategy |
|------------------|--------------|
| **SaaS (Global Minds managed)** | Customer IdP federation (OIDC/SAML); Keycloak as broker for dev/test |
| **Dedicated Cloud** | Customer IdP direct; Keycloak optional for platform service accounts |
| **Hybrid / On-Premises** | Customer IdP direct; local Keycloak for connector service identities |

**Supported Protocols:**
- **OIDC:** Authorization Code Flow with PKCE; `openid profile email groups roles tenant_id` scopes
- **SAML 2.0:** SP-initiated SSO; Assertion Consumer Service at `/api/v1/auth/saml/callback`
- **MFA:** Enforced at IdP; platform trusts `amr` claim (e.g., `mfa`, `pwd+mfa`)

**Token Handling:**
- **Access Token:** JWT, RS256, 15 min expiry, `tenant_id`, `roles`, `permissions`, `amr`
- **Refresh Token:** Opaque, stored hashed in DB, 30 day idle expiry, rotation on use
- **ID Token:** Used only for initial session; not for API auth
- **Token Validation:** JWKS endpoint caching (5 min); signature, expiry, issuer, audience, tenant_id

### 2. Platform vs. Customer Identity Separation

| Identity Type | Purpose | Management |
|---------------|---------|------------|
| **Platform Operations Admin** | Global Minds staff operating the platform | Dedicated IdP (Global Minds); no customer tenant access |
| **Customer Organisation Admin** | Customer's platform administrator | Customer IdP; tenant-scoped |
| **Service Identities** | Workers, connector control, notifications | Keycloak (realm per tenant) or Vault-generated JWT |
| **Connector Agents** | Customer-hosted agents | X.509 certs (ADR-004); not OIDC |

### 3. Authorization Model (RBAC + ABAC)

#### RBAC Roles (Platform-Defined, Tenant-Assignable)
| Role | Description | Default Permissions |
|------|-------------|---------------------|
| `org_admin` | Full tenant administration | All tenant-scoped resources |
| `privacy_officer` | Privacy governance, rights, incidents | Privacy modules; no org admin |
| `legal_officer` | Legal basis, notices, contracts, holds | Governance modules; approval rights |
| `data_protection_analyst` | Inventory, classification, assessments | Read/write inventory; no approval |
| `data_owner` | Confirms purposes, fields, retention | Assigned business units only |
| `system_owner` | Source system mapping, remediation | Assigned systems only |
| `it_security_admin` | Connectors, access policies, security | Infrastructure modules |
| `grievance_officer` | Complaints and escalations | Grievance module only |
| `vendor_contact` | Processor assessments, requests | Vendor portal only |
| `auditor` | Read-only evidence review | Scoped read-only |
| `data_principal` | Self-service portal | Own requests, notices, consent |

#### ABAC Conditions (Evaluated per Request)
| Attribute | Source | Example Conditions |
|-----------|--------|-------------------|
| `tenant_id` | JWT claim | `resource.tenant_id == principal.tenant_id` |
| `legal_entity_id` | Resource | `principal.legal_entities.contains(resource.legal_entity_id)` |
| `business_unit_id` | Resource | `principal.business_units.contains(resource.business_unit_id)` |
| `data_category` | Resource | `principal.allowed_categories.contains(resource.category)` |
| `purpose_id` | Resource | `principal.purposes.contains(resource.purpose_id)` |
| `system_id` | Resource | `principal.systems.contains(resource.system_id)` |
| `case_assignment` | Resource | `principal.id == resource.assigned_to` |
| `approval_chain` | Resource | `principal.id in resource.required_approvers` |

**Evaluation:** Open Policy Agent (OPA) policies; compiled to WASM; cached; decision logged.

### 4. Privileged Access Management

#### Just-In-Time (JIT) Access
```typescript
interface JitAccessRequest {
  requester: UserId;
  targetRole: RoleId;           // e.g., "org_admin", "privacy_officer"
  targetTenant: TenantId;
  reason: string;               // Required; ticket reference
  duration: Duration;           // Max 4 hours; configurable
  approvers: UserId[];          // At least 1; configured per role
  status: 'PENDING' | 'APPROVED' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  grantedAt?: Timestamp;
  expiresAt?: Timestamp;
  revokedAt?: Timestamp;
  revokedBy?: UserId;
}
```

**Flow:**
1. User requests JIT access via UI/API → Creates `JitAccessRequest` (PENDING)
2. Approvers notified (email, in-app); must approve with MFA
3. On approval → Temporary role assignment in IdP/Keycloak + local cache
4. Access auto-expires at `expiresAt`; background job revokes
5. All actions during JIT session tagged with `jit_request_id` in audit

#### Break-Glass Access
- **Pre-provisioned:** 1-2 accounts per tenant (stored in Vault)
- **Activation:** Requires 2-party approval (e.g., CISO + Legal) via out-of-band (phone, secure chat)
- **Credentials:** One-time password from Vault; valid 1 hour
- **Audit:** SIEM alert on activation; full session recording; mandatory post-incident review
- **Offline Protection:** Credentials printed/sealed; stored in physical safe; quarterly drill

### 5. Session Management

| Parameter | Value | Rationale |
|-----------|-------|-----------|
| Access Token Lifetime | 15 minutes | Limits blast radius |
| Refresh Token Lifetime | 30 days idle | Balance UX vs security |
| Refresh Token Rotation | On every use | Detects token theft |
| Concurrent Sessions | 5 per user (configurable) | Prevents credential sharing |
| Idle Timeout | 30 minutes | Auto-logout |
| Absolute Timeout | 8 hours | Forces re-auth |
| MFA Re-auth | Required for: role change, JIT, break-glass, sensitive exports | Step-up auth |

### 6. Service-to-Service Identity

| Service | Identity Type | Authentication |
|---------|---------------|----------------|
| API → Workers | mTLS (SPIFFE) | Cert per service; mutual auth |
| API → Connector Control | mTLS | Shared CA; cert per service |
| Workers → Queue | mTLS | RabbitMQ client certs |
| Workers → DB | PostgreSQL cert auth | Cert per worker pool |
| Notification Service → Email/Webhook | API Keys + mTLS | Per-integration credentials |

### 7. Revocation & Certification

| Trigger | Action | SLA |
|---------|--------|-----|
| User deprovisioned (IdP) | Immediate token revocation; session kill | < 30 seconds (event-driven) |
| Role removed | Immediate permission recalculation | < 10 seconds (cache invalidation) |
| JIT expired | Auto-revoke temporary role | At expiry (scheduled job) |
| Break-glass used | Immediate alert; credential rotation | Real-time |
| Connector revoked | Cert revoked (CRL); agent blocked | < 1 minute |
| Periodic access review | Quarterly; managers certify reports | Process-driven |

---

## Consequences

### Positive
- **Customer IdP ownership:** No platform password storage; federated trust
- **Strong MFA:** Enforced at IdP; platform trusts `amr` claim
- **Granular ABAC:** Data-category, purpose, system-level permissions
- **JIT/Break-glass:** Controlled privileged access with full audit
- **Service identity:** mTLS everywhere; no shared secrets

### Negative
- **Complexity:** OIDC/SAML config per tenant; JIT workflow; break-glass process
- **IdP dependency:** Customer IdP outage = platform inaccessible (mitigated: local dev Keycloak)
- **Token refresh edge cases:** Clock skew, rotation race conditions (mitigated: leeway, idempotency)

---

## Implementation Checklist

- [ ] OIDC client registration per tenant (dynamic or static)
- [ ] SAML SP metadata generation per tenant
- [ ] JWT validation middleware (JWKS caching, claims check)
- [ ] Refresh token store (hashed, rotation, revocation list)
- [ ] RBAC role/permission seed data
- [ ] ABAC policy engine (OPA) with tenant/context injection
- [ ] JIT access request workflow (API + UI)
- [ ] Break-glass credential management (Vault)
- [ ] Session management (concurrent, idle, absolute timeouts)
- [ ] Service mTLS certificates (automated via Vault PKI)
- [ ] Revocation event handlers (IdP webhook → token kill)
- [ ] Access review report generation (quarterly)

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Platform-managed users (local auth)** | Customers require IdP integration; compliance; no password storage |
| **Auth0/Okta as platform IdP** | Vendor lock-in; cost; customer prefers own IdP |
| **Pure RBAC (no ABAC)** | Insufficient for data-category, purpose, system-level permissions |
| **Custom policy engine** | OPA standard; testable; WASM; ecosystem |
| **Long-lived tokens (1 hour+)** | Spec requires short-lived; blast radius too large |

---

## References

- Spec: Architecture README §3.1, §4.2, §8.1
- Spec: Claude Code Master Spec §4, §5.2, §10.1
- OIDC Core 1.0 / SAML 2.0 Specifications
- NIST SP 800-53: AC-2, AC-3, AC-6, AC-17, IA-2, IA-8
- OPA Documentation