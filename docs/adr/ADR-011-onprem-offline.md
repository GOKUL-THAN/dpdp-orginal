# ADR-011: On-Premises Deployment and Offline Operation

**Status:** Proposed (Deferred to Stage 10)  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Connector Lead, Platform Lead  
**Technical Story:** Define packaging, deployment, and offline capabilities for fully on-premises customers

---

## Context

The specification requires:
- "Fully on-premises deployment for customers that require it" (Architecture README §3.2)
- "On-premises deployment and offline operation" as ADR requirement
- Connector agent runs in customer network with outbound-only connectivity
- Control plane can be deployed to customer data center

This ADR is **deferred to Stage 10** when enterprise deployment is implemented.

## Decision (Deferred)

### Deployment Models

| Model | Control Plane | Connector Agent | Data Residency | Use Case |
|-------|---------------|-----------------|----------------|----------|
| **SaaS** | Global Minds cloud | Customer network | Control plane metadata in GM cloud; source data in customer network | Standard customers |
| **Dedicated Cloud** | Customer cloud account | Customer network | All in customer cloud | Regulated / large |
| **Hybrid** | Customer-selected cloud | On-prem + each cloud | Per-environment | Enterprise |
| **Fully On-Premises** | Customer data center | Customer network | All in customer data center | Strict isolation |

### On-Premises Control Plane Packaging

```yaml
# docker-compose.onprem.yml (simplified)
services:
  postgres:
    image: postgres:16
    volumes: [pgdata:/var/lib/postgresql/data]
    environment: { POSTGRES_DB: dpdp, ... }
  
  redis:
    image: redis:7-alpine
    volumes: [redisdata:/data]
  
  rabbitmq:
    image: rabbitmq:3.12-management
    volumes: [mqdata:/var/lib/rabbitmq]
  
  minio:
    image: minio/minio:latest
    command: server /data --console-address ":9001"
    volumes: [miniodata:/data]
  
  keycloak:
    image: quay.io/keycloak/keycloak:24
    command: start-dev
    environment: { KC_DB: postgres, ... }
  
  temporal:
    image: temporalio/auto-setup:1.22
    depends_on: [postgres]
    environment: { DB: postgresql://..., ... }
  
  api:
    image: globalminds/dpdp-api:latest
    depends_on: [postgres, redis, rabbitmq, temporal, keycloak]
    environment: { ... }
  
  worker:
    image: globalminds/dpdp-worker:latest
    depends_on: [postgres, rabbitmq, temporal]
    deploy: { replicas: 3 }
  
  connector-control:
    image: globalminds/dpdp-connector-control:latest
    depends_on: [postgres, rabbitmq, temporal]
  
  notification-service:
    image: globalminds/dpdp-notifications:latest
    depends_on: [postgres, rabbitmq]
  
  admin-web:
    image: globalminds/dpdp-admin-web:latest
    ports: ["3000:3000"]
  
  principal-portal:
    image: globalminds/dpdp-principal-portal:latest
    ports: ["3001:3001"]
```

### Offline Operation Requirements

| Capability | Implementation |
|------------|----------------|
| **Agent offline discovery** | Local queue persists jobs; executes when online |
| **Policy cache** | Agent caches OPA bundle (WASM); max age 24h (configurable) |
| **Certificate rotation** | Agent stores next cert; rotates automatically before expiry |
| **Health reporting** | Queued locally; sent on reconnect |
| **Job signing** | Control plane signs jobs; agent verifies offline |
| **Evidence generation** | Local evidence stored; uploaded on reconnect |
| **Max offline duration** | Configurable (default 7 days); then agent enters degraded mode |

### Air-Gapped Deployment

| Challenge | Solution |
|-----------|----------|
| **Container images** | Tarball export (`docker save`); import in air-gapped registry |
| **Helm charts** | `helm dependency build`; package with `helm package` |
| **Updates** | Signed release bundles; manual verification; staged rollout |
| **Vulnerability scanning** | SBOM included; customer scans in their pipeline |
| **Time sync** | Local NTP; authenticated; documented requirement |

---

## Consequences

### Positive
- **Customer control:** Full data sovereignty
- **Compliance:** Meets strict isolation requirements
- **Flexibility:** Same codebase, different deployment

### Negative
- **Operational burden:** Customer operates control plane
- **Support complexity:** Debugging remote on-prem deployments
- **Update lag:** Customer controls rollout timing
- **Feature parity:** Some cloud-native features unavailable

---

## Implementation Checklist (Stage 10)

- [ ] Docker Compose for single-node on-prem
- [ ] Helm charts for Kubernetes on-prem
- [ ] Air-gapped release packaging (images + charts + SBOM)
- [ ] Offline agent mode (policy cache, local queue, deferred sync)
- [ ] Certificate management without external connectivity
- [ ] Time synchronization requirements documented
- [ ] Backup/restore procedures for on-prem
- [ ] Monitoring stack (Prometheus/Grafana/Loki) included
- [ ] Runbooks for on-prem operations

---

## References

- Spec: Architecture README §3.2, §5.1, §5.2
- Spec: Claude Code Master Spec §7.1, §16 (ADR-011)
- Spec: Ultimate Prompt §4.2 (Three Planes)