# ADR-008: Multi-Cloud Adapter Abstraction

**Status:** Proposed (Deferred to Stage 10)  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Connector Lead, Platform Lead  
**Technical Story:** Define the abstraction layer for cloud provider adapters

---

## Context

The platform must support discovery across AWS, Azure, GCP, and SaaS APIs. The specification requires:
- "Build a common connector interface and provider-specific adapters"
- "Do not promise every cloud service or SaaS product at launch. Maintain a connector compatibility matrix"
- "Multi-cloud adapter abstraction" as an ADR requirement

This ADR is **deferred to Stage 10** when cloud adapters are implemented. The initial MVP (Stages 1-3) only requires PostgreSQL and MySQL on-premises connectors.

## Decision (Deferred)

**Full decision will be made at Stage 10 Gate.** This placeholder documents the required scope.

### Required Abstraction Design

```typescript
// packages/connectors/src/cloud-adapter.interface.ts

export interface CloudAdapter {
  readonly provider: 'AWS' | 'AZURE' | 'GCP';
  readonly supportedServices: CloudService[];
  
  // Authentication
  authenticate(credentials: CloudCredentials): Promise<AuthResult>;
  validatePermissions(required: Permission[]): Promise<PermissionCheck>;
  
  // Resource Inventory
  listResources(filter: ResourceFilter): AsyncIterable<CloudResource>;
  getResourceDetails(resourceId: string): Promise<CloudResource>;
  
  // Metadata Discovery (read-only)
  discoverMetadata(scope: DiscoveryScope): Promise<MetadataResult>;
  
  // Classification (if supported)
  classifySample(resource: CloudResource, sampleConfig: SampleConfig): Promise<ClassificationResult>;
  
  // Health & Limits
  healthCheck(): Promise<HealthStatus>;
  getRateLimits(): Promise<RateLimitInfo>;
}

export interface CloudService {
  id: string;                    // e.g., "RDS", "S3", "CloudSQL"
  name: string;
  supportedOperations: ('INVENTORY' | 'METADATA_SCAN' | 'SAMPLED_CLASSIFICATION')[];
  requiredPermissions: string[];
  limitations: string[];
}
```

### Adapter Registration

```typescript
// Connector agent loads adapters dynamically
interface AdapterRegistry {
  register(adapter: CloudAdapter): void;
  get(provider: string, service: string): CloudAdapter | undefined;
  list(): CloudAdapter[];
}
```

### Compatibility Matrix (Required per Adapter)

| Field | Description |
|-------|-------------|
| Provider | AWS / Azure / GCP |
| Service | RDS, S3, CloudSQL, BigQuery, etc. |
| Supported Versions | API versions, engine versions |
| Required Permissions | IAM policy / Role / Service Account |
| Discovery Scope | What resources, metadata, classifications |
| Rate Limits | API quotas, throttling behavior |
| Test Status | Unit / Integration / Contract / E2E |
| Limitations | Known gaps, unsupported features |

---

## Consequences

### Positive
- **Extensible:** New providers/services without core changes
- **Testable:** Contract tests per adapter
- **Customer transparency:** Clear compatibility matrix
- **Isolation:** Adapter failures don't affect core

### Negative
- **Abstraction leakage risk:** Provider-specific features hard to generalize
- **Maintenance burden:** Multiple adapters to update

---

## Implementation Checklist (Stage 10)

- [ ] Define `CloudAdapter` interface in `packages/contracts`
- [ ] Implement AWS adapter (RDS, S3, IAM inventory)
- [ ] Implement Azure adapter (Azure SQL, Blob, ADLS, Entra)
- [ ] Implement GCP adapter (Cloud SQL, BigQuery, GCS, IAM)
- [ ] Contract test suite for each adapter
- [ ] Compatibility matrix documentation
- [ ] Connector agent dynamic adapter loading
- [ ] Credential management per provider (IRSA, Workload Identity, WIF)

---

## References

- Spec: Architecture README §5.3, §5.4
- Spec: Claude Code Master Spec §5.2, §5.3, §7.2
- Spec: Ultimate Prompt §5 (Multi-Cloud and Connector Requirements)