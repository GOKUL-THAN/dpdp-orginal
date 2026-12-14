# ADR-009: Key Ownership and Customer-Managed Keys

**Status:** Proposed (Deferred to Stage 1)  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Security Lead, Platform Lead  
**Technical Story:** Define key management hierarchy, BYOK support, and key separation

---

## Context

The specification requires:
- "Vault + cloud KMS/HSM" for secrets/keys
- "Key rotation, revocation and recovery testing"
- "Tenant/key separation where feasible"
- "Field-level encryption for especially sensitive metadata"
- "Customer-managed keys (BYOK) where required"

This ADR will be finalized at **Stage 1** when the security foundation is built, pending Product Owner decision **PO-08** (Data residency / key ownership requirements).

## Decision (Pending PO-08)

### Key Hierarchy (Proposed)

```
Root Key (Per Deployment)
├── Platform Keys (Global Minds)
│   ├── Control Plane TLS
│   ├── Inter-service mTLS CA
│   ├── Connector Agent CA (per tenant)
│   └── Audit Archive Signing
├── Tenant Keys (Per Tenant / Legal Entity)
│   ├── Data Encryption Key (DEK) - PostgreSQL TDE
│   ├── Object Store Encryption Key - SSE-KMS
│   ├── Field Encryption Keys (per classification)
│   ├── Search Index Encryption
│   └── Backup Encryption Key
└── Connector Keys (Per Agent)
    ├── Agent Identity Certificate
    ├── Local Queue Encryption Key
    └── Job Signing Verification Key
```

### Key Management Options

| Option | Description | Use Case |
|--------|-------------|----------|
| **Platform-Managed (Default)** | Keys generated, rotated, stored in Vault + Cloud KMS | Standard SaaS; Global Minds operates |
| **Customer-Managed (BYOK)** | Customer provides root key in their Cloud KMS; platform uses via grants | Regulated industries; data sovereignty |
| **Hybrid** | Platform manages DEKs; customer wraps with their KEK | Balanced control; key rotation shared |

### Key Separation Strategy

| Data Class | Key Scope | Rotation |
|------------|-----------|----------|
| **Audit Events** | Per-tenant archive key | Annual; immutable archive |
| **Consent Receipts** | Per-tenant DEK | 90 days |
| **Notice Versions** | Per-tenant DEK | 90 days |
| **Rights Case Data** | Per-tenant DEK | Per case policy |
| **Deletion Evidence** | Per-tenant DEK | 7 years |
| **Classifier Models** | Platform key | On model update |
| **Connector Local Queue** | Per-agent key (ephemeral) | On agent restart |

### BYOK Implementation (If Required)

```typescript
interface CustomerKeyConfig {
  provider: 'AWS_KMS' | 'AZURE_KEY_VAULT' | 'GCP_KMS' | 'HASHICORP_VAULT';
  key_id: string;                    // Customer's key ARN/ID
  region: string;
  credentials: {                     // For cross-account access
    role_arn?: string;               // AWS: assume role
    client_id?: string;              // Azure: managed identity
    service_account?: string;        // GCP: workload identity
  };
  permissions: [                     // Required grants
    'kms:Encrypt',
    'kms:Decrypt',
    'kms:GenerateDataKey',
    'kms:ReEncrypt*',
    'kms:DescribeKey'
  ];
}
```

---

## Consequences

### Positive
- **Flexibility:** Supports both managed and BYOK
- **Compliance:** Meets data sovereignty, regulatory key control
- **Isolation:** Tenant keys separated; blast radius limited

### Negative
- **Complexity:** Key hierarchy, rotation, cross-account access
- **Operational burden:** Customer key rotation coordination
- **Failure modes:** Customer KMS unavailable → platform degraded

---

## Implementation Checklist (Stage 1)

- [ ] Vault + Cloud KMS integration
- [ ] Key hierarchy implementation
- [ ] Per-tenant key generation (default)
- [ ] Field-level encryption for sensitive metadata
- [ ] Key rotation automation (90 days default)
- [ ] Key revocation and recovery procedures
- [ ] BYOK integration (if PO-08 decides)
- [ ] Key access logging and alerting

---

## References

- Spec: Architecture README §8.2, §8.7
- Spec: Claude Code Master Spec §10.2, §10.3
- Spec: Ultimate Prompt §9 (Security Baseline)
- PO-08: Data residency / key ownership requirements