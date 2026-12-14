# Data Dictionary

The initial PostgreSQL schema is in `database/migrations/1682300800001-initial-schema.ts`.

## Tenant isolation

Tenant-owned tables shall include an immutable `tenant_id` foreign key or equivalent tenant boundary.
Protected cross-tenant joins require explicit system-level authorization.

## Core entities

- tenants
- users
- roles
- permissions
- audit_events
- legal_controls
- discovery sources and scans
- inventory records
- processing activities
- purposes
- notices
- consent receipts
- principal requests
- retention policies
- legal holds
- incidents
- evidence artifacts

## Data classification

The platform shall distinguish metadata, operational evidence, pseudonymous identifiers,
personal data, special/sensitive categories if legally applicable, and secrets. Storage and
retention rules must derive from the entity classification and tenant policy.
