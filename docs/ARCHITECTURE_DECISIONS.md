# Architecture Decisions

Detailed decisions are maintained in `docs/adr/`.

## Phase-0 baseline decisions

- Modular monolith before justified service extraction
- PostgreSQL with RLS plus application tenant checks
- Metadata-first connector operations
- Go agents with mTLS and signed jobs
- OIDC/SAML identity with MFA for privileged roles
- OPA-compatible policy evaluation
- Append-only audit evidence with integrity verification
- Provider-neutral cloud adapters
- Customer-managed key options
- Durable workflow orchestration
- Offline/on-premises deployment support
- Versioned legal controls

## Decisions requiring approval

- Production identity provider and federation details
- Primary cloud provider for managed deployment
- SLA, RPO, and RTO targets
- Secret management product
- Workflow engine
- Data residency and key ownership
- Legal counsel review process
