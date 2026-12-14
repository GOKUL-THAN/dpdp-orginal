# Deployment Architecture

## Supported models

- SaaS multi-tenant
- Dedicated tenant deployment
- Customer private cloud
- On-premises
- Hybrid control/data-plane operation

## Environment topology

- Development: Docker Compose
- Production: Kubernetes with managed PostgreSQL and object storage
- On-premises: Kubernetes or approved container runtime with local data-plane services
- Offline: signed control-plane bundles and resumable evidence upload

## Deployment invariants

- No customer database is publicly reachable
- TLS 1.2 or stronger is required for external connections
- Database and evidence backups are encrypted
- Secrets come from environment, KMS, or a secret manager
- Static secrets are never included in source or container images
- Every deployment records software version, schema version, configuration version, and audit status
