# Database Design

## Isolation model

PostgreSQL is the system of record. Tenant-owned records use `tenant_id` and row-level security.
Application and worker services set tenant context explicitly for each transaction.

## Data groups

- Tenant administration
- Identity and authorization
- Regulatory controls
- Data sources and connector state
- Discovery and inventory
- Governance and consent
- Rights and lifecycle
- Audit and evidence
- Incident and risk

## Integrity properties

- UUID identifiers
- UTC timestamps
- Append-only audit-event design
- Optimistic or explicit workflow state transitions
- Foreign keys for tenant-owned relationships
- Migration and rollback records
- Backup and restore validation
