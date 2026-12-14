# Global Minds DPDP Platform - Master Architecture

## System shape

The platform is a modular monolith with independently deployable connectors and workers.
It must not become a microservices system until operational and scalability evidence requires it.

## Logical planes

1. **Control plane** - NestJS APIs, organisation management, governance workflows, policy decisions,
   inventory, rights, retention, notifications, and audit.
2. **Connector plane** - Customer-controlled agents and source adapters for PostgreSQL, MySQL,
   cloud databases, SaaS, file systems, and data warehouses.
3. **Security and evidence plane** - Identity, secrets, audit integrity, evidence storage, monitoring,
   key management, and backup/recovery.

## Core runtime components

- NestJS modular-monolith API
- PostgreSQL with tenant RLS
- Redis for cache and locks
- RabbitMQ or equivalent for durable workflow events
- S3-compatible evidence object storage
- OIDC/SAML identity provider
- OPA for policy distribution and evaluation
- Go connector agent
- React/Next.js or equivalent portals

## Trust boundaries

1. Public web/API boundary
2. Identity and privileged administration boundary
3. Tenant data boundary
4. Connector control and agent credential boundary
5. Customer source boundary
6. Audit/evidence boundary
7. Cloud and third-party processor boundary

## Minimum security invariants

- Deny unauthenticated and cross-tenant access by default
- Tenant identity is explicit and validated on every request and data-access path
- Connector jobs are signed, tenant-scoped, short-lived, replay-protected, and allowlisted
- Connectors use outbound-only mTLS and least-privilege read-only credentials by default
- Audit events are immutable or append-only and retained with integrity verification
- Personal data is not sent to external AI services or telemetry without explicit minimisation approval
- Deletion never occurs without retention/legal-hold checks and recorded approval

## Controller modules

The existing NestJS root imports for tenancy, organisation, users, roles, connectors, workflows,
policy, audit, legal controls, key management, and deployment form the initial module boundary.
Product modules shall be added behind explicit interfaces rather than directly coupled to database
implementations.
