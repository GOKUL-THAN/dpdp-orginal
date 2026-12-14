# Product Requirements

## Required outcomes

The product shall provide tenant-isolated organisation management, data-source connectivity,
metadata discovery, classification, inventory, governance, consent, rights, lifecycle, incident,
audit, evidence, and reporting capabilities.

## MVP slice

The first production-quality demonstration shall be a signed, read-only PostgreSQL metadata
discovery workflow with tenant isolation and audit evidence. It shall not be described as full
DPDP compliance.

## Functional catalogue

1. Organisation, legal entity, department, role, and user management
2. OIDC/SAML identity, MFA, RBAC, ABAC foundation, and service accounts
3. Connector registration, identity, revocation, job signing, and monitoring
4. PostgreSQL/MySQL/cloud metadata discovery and classification
5. Inventory, ownership, lineage, and processing-activity mapping
6. Purpose and lawful-basis review
7. Versioned privacy notices and consent receipts
8. Principal rights, identity verification, grievance, and erasure workflows
9. Retention policies, legal holds, approval, and verified deletion
10. Incident, breach assessment, DPIA, risk, and notification workflows
11. Evidence, reporting, audit integrity, analytics, and export

## Acceptance rule

Features are not complete unless they have working implementation, tests, security review,
documentation, and a demonstrable evidence trail.
