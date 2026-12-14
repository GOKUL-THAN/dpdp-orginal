# Global Minds - DPDP Compliance and Data Governance Platform

This repository contains the Global Minds DPDP compliance and data-governance platform.

## Current status

- Modular NestJS API foundation
- PostgreSQL tenant-isolation design
- RBAC/ABAC foundations
- Audit, legal-control, connector, workflow, cloud, key-management, and deployment modules
- Render deployment configuration
- No production-ready identity provider or end-to-end frontend
- No claim of automatic DPDP compliance

## Development

Requirements:

- Node.js 20+
- PostgreSQL 16+ or the Docker Compose stack

```powershell
npm ci
npm run build
npm start
```

Health endpoint:

```text
GET /api/v1/health
```

## Deployment

Render blueprint:

- `render.yaml`
- Automatic deploy enabled for `master`

Secrets must be supplied through the deployment platform and never committed to source.

## Architecture

- [Master architecture](docs/architecture/MASTER_ARCHITECTURE.md)
- [Product requirements](docs/PRODUCT_REQUIREMENTS.md)
- [Database design](docs/DATABASE_DESIGN.md)
- [API specification](docs/API_SPECIFICATION.md)
- [Implementation roadmap](docs/IMPLEMENTATION_ROADMAP.md)
- [Security architecture](docs/security/SECURITY_ARCHITECTURE.md)

## Regulatory note

Using this software does not establish legal compliance. Regulatory controls require
configuration, organisational processes, evidence, and qualified Indian privacy counsel review.
