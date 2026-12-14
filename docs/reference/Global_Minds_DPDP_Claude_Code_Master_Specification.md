# Global Minds DPDP Platform

# Claude Code Development Master Specification

**Version:** 1.0\
**Date:** 14 December 2026\
**Purpose:** Master implementation brief for Claude Code\
**Status:** Product and engineering baseline --- decisions requiring
customer/legal confirmation are explicitly marked.

------------------------------------------------------------------------

## 0. How to use this document

Place this file and the companion
`Global_Minds_DPDP_Architecture_README.md` in the root of the project
repository.

This document is the implementation contract for Claude Code. The
architecture README explains the product and target architecture; this
master specification turns that direction into a controlled engineering
process.

**Do not attempt to generate the entire platform in one pass.** Claude
Code must inspect the repository, produce a plan, implement a thin
vertical slice, run tests, report evidence, and then continue module by
module.

### Required first response from Claude Code

Before changing files, Claude Code must:

1.  Read this document and the companion architecture README completely.
2.  Inspect the existing repository, package manifests, source files,
    tests, deployment files and git status.
3.  Identify existing implementation that can be safely reused.
4.  Produce `docs/IMPLEMENTATION_PLAN.md`, `docs/TASKS.md`,
    `docs/ASSUMPTIONS_AND_OPEN_QUESTIONS.md` and initial Architecture
    Decision Records.
5.  Identify conflicts, gaps, risky assumptions and features that need
    legal or customer decisions.
6.  Propose a first vertical slice and wait for approval before
    destructive changes, major technology changes, cloud provisioning or
    production integrations.

Do not claim that a feature is complete unless code, tests and evidence
support the claim.

------------------------------------------------------------------------

# 1. Product definition

## 1.1 Product name

**Global Minds DPDP Compliance & Data Governance Platform**

## 1.2 Product objective

Build a secure enterprise platform that helps organisations understand
and govern digital personal data across on-premises infrastructure,
private cloud, public cloud and approved SaaS applications.

The platform must help customers:

-   Discover where data may exist.
-   Classify personal-data fields and record scan coverage.
-   Map processing activities, purposes and lawful bases.
-   Manage privacy notices and consent evidence.
-   Handle Data Principal requests and grievances.
-   Govern processors and subprocessors.
-   Operate retention, legal hold and deletion workflows.
-   Coordinate personal-data breach response.
-   Assess risks and collect compliance evidence.
-   Demonstrate who did what, when, under which policy and with what
    result.

The product is a privacy operations and data governance tool. It is
**not a legal opinion, regulator certification or automatic guarantee of
DPDP compliance**.

## 1.3 Core architecture principle

**Centralise governance, workflow, policy and evidence. Keep raw
personal data in its source environment by default.**

A customer-controlled connector should perform approved discovery and
actions close to the source. The central control plane should receive
minimised metadata and execution evidence, not copies of customer
records by default.

------------------------------------------------------------------------

# 2. Product boundaries and non-goals

## 2.1 In scope

-   Multi-tenant SaaS and dedicated deployment foundations.
-   On-premises and hybrid connector architecture.
-   AWS, Azure and GCP adapter framework.
-   PostgreSQL and MySQL discovery for the initial connector MVP.
-   Inventory, classification and processing activity register.
-   Purpose and lawful-basis records.
-   Notice and consent records.
-   Rights and grievance case management.
-   Processor and contract register.
-   Retention, legal hold and controlled deletion workflow.
-   Incident and breach workflow.
-   Risk assessment and evidence management.
-   Audit, reporting and integrations.

## 2.2 Explicit non-goals for initial MVP

Do not build these until approved and separately specified:

-   A statutory registered Consent Manager service.
-   Automatic legal interpretation or legal advice.
-   Autonomous legal-basis selection.
-   Autonomous breach notification to authorities or individuals.
-   Unrestricted database querying or remote shell execution.
-   Automatic deletion across every source without approval.
-   Universal support for every cloud product and SaaS provider.
-   A claim of "100% DPDP compliant".
-   A universal India-only data-localisation rule.
-   AI decisions that approve erasure, legal exceptions or regulatory
    notifications.

AI can provide suggestions, classification assistance and summaries. A
qualified human must review legally consequential decisions.

------------------------------------------------------------------------

# 3. Regulatory design requirements

The implementation must support the DPDP Act, 2023 and DPDP Rules, 2025,
while accounting for phased commencement and later amendments,
notifications, rules and judicial or regulatory developments.

## 3.1 Legal-control registry

Do not hard-code legal requirements into scattered application logic.
Build a versioned legal-control catalogue with:

-   Control ID.
-   Source instrument.
-   Section/rule reference.
-   Plain-language requirement.
-   Applicability conditions.
-   Commencement/effective date.
-   End date or superseded status.
-   Product control mapping.
-   Evidence requirement.
-   Interpretation owner.
-   Legal review date.
-   Customer-specific applicability status.
-   Notes and source document reference.

The registry must distinguish: 1. Statutory requirement. 2. Customer
policy. 3. Recommended security practice. 4. Optional product
capability.

## 3.2 Important regulatory cautions

-   A Data Fiduciary may rely on consent or a permitted legitimate use
    where the law allows; the product must not force consent as the
    basis for every activity.
-   A company may act as Data Fiduciary for one activity and Data
    Processor for another.
-   Significant Data Fiduciary obligations must be configurable and
    enabled based on actual applicability/notification.
-   A product consent feature does not make the vendor a statutory
    registered Consent Manager.
-   Cross-border transfers must be configurable against current
    government restrictions, other applicable laws and contracts. Do not
    assume blanket localisation.
-   Erasure must consider purpose, legal obligations, legal holds and
    other applicable laws.
-   Breach notification workflows must reflect applicable rules and
    deadlines, but require authorised human approval.
-   Legal text, deadlines and applicability must be reviewed by
    qualified Indian privacy counsel before customer production use.

No legal deadline should be embedded as an unchangeable constant. Use
versioned, configurable rules with effective dates.

------------------------------------------------------------------------

# 4. User roles and authorisation

Implement tenant-scoped RBAC with ABAC conditions for sensitive records
and operations.

## 4.1 Roles

-   Platform Operations Admin.
-   Customer Organisation Admin.
-   Privacy Officer / DPO, where applicable.
-   Legal / Compliance Officer.
-   Data Protection Analyst.
-   Business Data Owner.
-   System Owner.
-   IT / Security Administrator.
-   Grievance Officer.
-   Processor/Vendor Contact.
-   Auditor / Read-only Reviewer.
-   Data Principal.

## 4.2 Permission principles

-   Deny by default.
-   Every API operation checks tenant and object scope.
-   Frontend hiding is not authorisation.
-   Privileged roles require MFA.
-   High-impact operations use separation of duties.
-   Support access is time-limited, customer-approved and audited.
-   Data Principal accounts can access only their own requests, notices
    and consent records.
-   Auditors have read-only, explicitly scoped access.
-   Connector service identities can access only registered sources and
    allowed operations.

## 4.3 High-impact actions requiring approval

At minimum: - Destructive deletion. - Legal-hold release. - Bulk export
of personal-data-related records. - Consent propagation exception
closure. - Publication of material privacy notice changes. - Regulatory
or Data Principal breach notification. - Changes to tenant security
settings. - Granting privileged roles.

------------------------------------------------------------------------

# 5. Functional requirements by module

Every module must implement: user stories, field validation,
permissions, state transitions, audit events, API contracts, failure
handling, tests and operational documentation.

## 5.1 Tenant and organisation management

Features: - Create and suspend tenant. - Configure legal entities and
business units. - Set deployment model and region. - Configure identity
provider. - Register privacy, legal, security and grievance contacts. -
Assign data owners and system owners. - Configure customer policies and
legal-control applicability.

Acceptance: - Tenant A cannot read or mutate Tenant B records through
any API, job, cache, search, export or storage path. - Tenant suspension
blocks user sessions and connector jobs according to documented
policy. - Every configuration change is audited.

## 5.2 Identity and access management

Features: - OIDC and SAML federation. - MFA support through identity
provider. - Local development identity only in non-production. - RBAC
and ABAC. - Session expiry and revocation. - Service identities. -
Just-in-time privileged access. - Access review and role assignment
history.

Acceptance: - Unauthenticated requests fail. - Cross-tenant object
access fails. - Sensitive action permissions are tested at API level. -
No default production credentials exist.

## 5.3 Connector management

Features: - Register connector and environment. - Issue one-time
bootstrap credential. - Exchange bootstrap credential for short-lived
certificate. - Record connector version, capabilities and health. -
Revoke connector. - Rotate certificates. - Configure source allowlists
and scan mode. - Monitor job status and connector heartbeat.

Connector defaults: - Read-only. - Outbound-only communication. - No
arbitrary shell commands. - No unrestricted SQL. - Signed jobs with
tenant, source scope, operation, expiry, nonce and unique job ID. -
Replay protection. - Local encrypted queue. - Secrets stored in customer
vault/OS key store. - Signed software updates. - Redacted logs.

Acceptance: - A revoked connector cannot poll or execute jobs. -
Expired, replayed, unsigned or out-of-scope jobs are rejected. -
Connector cannot access an unregistered source. - Default discovery does
not transmit raw record values.

## 5.4 Data discovery and inventory

Initial source scope: - PostgreSQL. - MySQL. - Cloud resource inventory
for one provider selected by first customer. - Generic connector SDK for
later providers.

Discovery modes: 1. Resource inventory. 2. Schema and metadata scan. 3.
Customer-approved local sampling. 4. Separately approved remediation.

Inventory records: - Source system and environment. - Region/location. -
Database/schema/table/field. - Data type. - Data owner. - Classification
and confidence. - Discovery method. - Scan timestamp and freshness. -
Purpose mapping. - Retention mapping. - Access/recipient mapping. -
Connector version. - Exceptions and limitations.

Acceptance: - Inventory shows last successful scan and scan mode. -
Failed scans are visible. - Unscanned sources are never represented as
clean. - Raw values are not stored centrally by default. - Analyst can
review, correct and approve classifications.

## 5.5 Classification

Initial categories are product taxonomy, not a claim that each category
is separately defined by the Act: - Name and contact details. -
Government/identity identifiers. - Financial identifiers and account
information. - Employment information. - Location information. -
Authentication/security secrets. - Children's data indicator where
lawfully and appropriately identified. - Health-related data indicator
where relevant. - Free-text/other personal data. - Unknown/unclassified.

Requirements: - Local pattern detection. - Confidence score and
explanation. - False-positive/false-negative review. - Configurable
customer taxonomy. - No retention of detected values. - Redaction of
sample values in logs. - Human approval for low-confidence or
high-impact classification.

## 5.6 Processing activity register

Each activity must capture: - Activity name and ID. - Business owner. -
Data Fiduciary/Processor role. - Purpose. - Lawful basis type and
rationale. - Data Principal categories. - Personal-data categories. -
Systems and data flows. - Recipients/processors. - Geography. - Notice
reference. - Consent requirement, if applicable. - Retention policy. -
Security controls. - Risk and review status. - Approval and version
history.

Acceptance: - Activity cannot be activated without required fields and
approval. - Purpose/basis changes create a new version and impact-review
task. - Activity links to inventory and systems.

## 5.7 Purpose and lawful-basis management

Features: - Purpose registry. - Lawful basis selection. - Legal
rationale and evidence. - Required data elements. - Connected systems
and processors. - Notice mapping. - Review date. - Change-impact
workflow.

The system may flag missing or inconsistent mappings. It must not decide
legal basis autonomously.

## 5.8 Privacy notice management

Features: - Notice template and editor. - Version history. - Language
variants. - Purpose and data-category mapping. - Delivery channel and
delivery evidence. - Publication approval. - Effective dates. -
Notice-to-consent linkage.

Acceptance: - A consent receipt points to the exact notice version
shown. - Published versions cannot be silently overwritten. - Material
changes can trigger review and re-notice tasks.

## 5.9 Consent and withdrawal

Consent receipt fields: - Tenant-scoped opaque Data Principal
reference. - Purpose. - Notice version. - Choice. - Timestamp. -
Channel. - Collection context. - Evidence reference. - Status and event
history.

Requirements: - Purpose-specific choice. - Clear accept/reject
controls. - No preselected consent. - Withdrawal path accessible and
auditable. - Append-only event history. - Withdrawal propagation to
mapped systems/processors. - Retry and escalation. - No false claim that
withdrawal necessarily means deletion.

Acceptance: - Withdrawal changes consent state immediately in the
platform ledger. - Connected destination tasks are created. - Each
destination returns success, failure or pending evidence. - Partial
completion is visible. - Duplicate events are idempotently handled.

## 5.10 Data Principal rights and grievance

Case types: - Access. - Correction. - Completion. - Updating. -
Erasure. - Grievance. - Nomination.

Workflow: - Receive. - Verify identity proportionately. - Validate and
classify request. - Search inventory/lineage. - Create system and
processor tasks. - Assess legal exceptions/retention. - Obtain
approvals. - Execute source actions where appropriate. - Verify. -
Prepare response. - Authorised review. - Send response and close.

Acceptance: - Case has unique reference and full timeline. - Requester
sees only their own case. - Identity verification data is minimised. -
Legal exceptions require reason and approval. - Partial failures remain
open or are closed only with documented disposition.

## 5.11 Processor and vendor management

Features: - Processor and subprocessor register. - Data categories and
purposes shared. - Geography and transfer details. - DPA/contract
records. - Security assessment. - Incident obligations. -
Retention/deletion commitments. - Review dates and risk. - Offboarding
and deletion confirmation.

## 5.12 Retention, legal hold and deletion

Features: - Policy by purpose/category/system/entity. - Trigger type and
period. - Legal hold with scope, reason, approver and review date. -
Dry-run deletion proposal. - Owner and privacy approval. - Signed
connector action. - Verification and evidence. - Backup lifecycle
tracking. - Processor confirmation. - Exception handling.

Acceptance: - Active legal hold blocks destructive action. - Other-law
retention exceptions can be documented. - Destructive jobs are
idempotent, scoped and auditable. - No deletion job executes from an
unapproved request. - Partial failure is not reported as complete.

## 5.13 Incident and breach management

Features: - SIEM/manual/cloud alert intake. - Awareness time. - Incident
timeline. - Affected systems and data categories. - Assessment and
severity. - Evidence preservation. - Containment and recovery tasks. -
Privacy/legal review. - Notification preparation and approval. -
Dispatch evidence. - Remediation and post-incident review.

Acceptance: - System records original awareness time and all changes. -
Deadline calculation uses versioned legal rules. - Notification cannot
be sent without authorised approval. - Incident status differentiates
suspected, assessed, confirmed and closed.

## 5.14 Risk assessment and SDF readiness

Features: - Assessment templates. - Data flow and purpose risk review. -
Risk register. - Mitigation and residual risk. - Algorithmic system
inventory where relevant. - Independent audit evidence workflow. -
DPO/contact configuration where applicable. - Review calendar.

## 5.15 Audit, evidence and reporting

Features: - Append-only audit event pipeline. - Evidence object
references and hashes. - Control-to-evidence mapping. - Export with
access approval. - Operational dashboards. - Scan coverage and
confidence. - Open requests, incidents and exceptions. - Processor and
retention status.

Do not create a single green "compliant" badge. Show coverage, evidence
freshness, exceptions and unresolved controls separately.

------------------------------------------------------------------------

# 6. End-to-end workflow requirements

Implement workflows as durable state machines, not only frontend status
labels.

## 6.1 Discovery workflow

`SOURCE_REGISTERED -> CONNECTOR_ENROLLED -> JOB_QUEUED -> AGENT_VALIDATED -> SCANNING -> CLASSIFYING -> RESULTS_UPLOADED -> INVENTORY_UPDATED -> OWNER_REVIEW -> COMPLETED`

Exception states: `CONNECTOR_OFFLINE`, `AUTH_FAILED`, `SCOPE_DENIED`,
`PARTIAL_SCAN`, `CLASSIFICATION_REVIEW`, `FAILED`, `CANCELLED`.

## 6.2 Consent withdrawal workflow

`WITHDRAWAL_RECEIVED -> IDENTITY_CHECKED -> LEDGER_UPDATED -> DESTINATIONS_RESOLVED -> JOBS_CREATED -> PROPAGATING -> VERIFYING -> COMPLETED`

Exception states: `DESTINATION_UNAVAILABLE`, `PROCESSOR_PENDING`,
`RETRY_PENDING`, `MANUAL_REVIEW`, `PARTIAL_COMPLETION`.

## 6.3 Rights workflow

`RECEIVED -> IDENTITY_CHECK_PENDING -> VERIFIED -> TRIAGE -> SOURCE_SEARCH -> OWNER_REVIEW -> ACTION_APPROVAL -> EXECUTING -> VERIFYING -> RESPONSE_REVIEW -> RESPONDED -> CLOSED`

Exception states: `NEED_MORE_INFORMATION`, `IDENTITY_FAILED`,
`ON_HOLD_LEGAL_REVIEW`, `PARTIALLY_COMPLETED`, `REJECTED_WITH_REASON`,
`ESCALATED`.

## 6.4 Deletion workflow

`DRAFT -> DRY_RUN -> RETENTION_CHECK -> LEGAL_HOLD_CHECK -> OWNER_APPROVAL -> PRIVACY_APPROVAL -> QUEUED -> EXECUTING -> VERIFYING -> COMPLETED`

Exception states: `BLOCKED_BY_LEGAL_HOLD`, `BLOCKED_BY_RETENTION`,
`PARTIAL_FAILURE`, `RETRY_PENDING`, `MANUAL_REVIEW`, `CANCELLED`.

## 6.5 Breach workflow

`REPORTED -> TRIAGE -> INVESTIGATING -> PERSONAL_DATA_ASSESSMENT -> CONTAINMENT -> LEGAL_PRIVACY_REVIEW -> NOTIFICATION_PREPARATION -> APPROVAL -> NOTIFIED -> REMEDIATION -> POST_INCIDENT_REVIEW -> CLOSED`

Every transition must record actor, timestamp, reason, correlation ID
and evidence reference.

------------------------------------------------------------------------

# 7. Technical architecture requirements

## 7.1 Initial architecture

Use a modular monolith for the core backend, separately deployable
background workers and a separately deployable connector agent. Split
services only when justified by scale, security boundary, availability
or team ownership.

Recommended baseline: - Frontend: Next.js + TypeScript. - Backend:
NestJS + TypeScript. - Connector agent: Go. - Database: PostgreSQL. -
Cache/locks: Redis. - Queue: RabbitMQ. - Object storage:
S3-compatible. - Identity: customer IdP / Keycloak for supported
deployments. - Policy engine: OPA or equivalent. - Secrets/keys: Vault
and cloud KMS/HSM. - Containers: Docker. - Orchestration: Kubernetes for
enterprise deployment. - Observability: OpenTelemetry, Prometheus,
Grafana and central SIEM.

Technology changes require an ADR and explicit approval.

## 7.2 Required backend modules

``` text
auth
tenancy
organisation
users
roles
systems
connectors
discovery
inventory
classification
data-flows
processing-activities
purposes
lawful-bases
notices
consent
rights
grievances
nomination
processors
contracts
retention
legal-holds
deletion
incidents
assessments
policies
workflows
notifications
audit
evidence
reports
```

## 7.3 Required repository structure

``` text
global-minds-dpdp/
├── apps/
│   ├── admin-web/
│   ├── principal-portal/
│   ├── vendor-portal/
│   └── api/
├── services/
│   ├── worker/
│   ├── connector-control/
│   └── notification-service/
├── agents/
│   └── connector-agent/
├── packages/
│   ├── contracts/
│   ├── policy/
│   ├── ui/
│   ├── config/
│   └── security/
├── connectors/
│   ├── postgres/
│   ├── mysql/
│   ├── aws/
│   ├── azure/
│   ├── gcp/
│   └── saas-sdk/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── policies/
├── infra/
│   ├── docker/
│   ├── kubernetes/
│   ├── terraform/
│   ├── on-prem/
│   └── observability/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── threat-model/
│   ├── runbooks/
│   ├── api/
│   └── compliance-mapping/
├── tests/
│   ├── unit/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   ├── tenant-isolation/
│   └── connector-contract/
├── README.md
├── IMPLEMENTATION_PLAN.md
├── TASKS.md
├── SECURITY.md
└── docker-compose.yml
```

If an existing repository uses a different structure, inspect it and
propose a migration rather than replacing it blindly.

------------------------------------------------------------------------

# 8. Data architecture requirements

## 8.1 Initial entities

-   tenants
-   legal_entities
-   business_units
-   users
-   roles
-   permissions
-   systems
-   connectors
-   connector_jobs
-   datasets
-   data_elements
-   data_flows
-   processing_activities
-   purposes
-   lawful_bases
-   notices
-   notice_deliveries
-   consent_receipts
-   consent_events
-   rights_requests
-   rights_tasks
-   grievances
-   nominees
-   processors
-   subprocessors
-   contracts
-   retention_policies
-   legal_holds
-   deletion_jobs
-   incidents
-   breach_notifications
-   assessments
-   risks
-   policies
-   policy_decisions
-   approvals
-   audit_events
-   evidence_items

## 8.2 Database requirements

-   UUID identifiers.
-   UTC timestamps.
-   Tenant ID on every tenant-owned record.
-   Foreign keys and appropriate unique constraints.
-   Database migrations; never rely on manual production schema edits.
-   PostgreSQL Row-Level Security as defence in depth.
-   Tenant-aware indexes.
-   Optimistic concurrency for approval-sensitive updates.
-   Explicit state-transition validation.
-   Append-only consent event history.
-   Audit data separated from mutable business records.
-   No raw personal data in audit logs.
-   Opaque tenant-scoped subject references.
-   Identity mapping stored in a restricted service.
-   Retention rules for every data class and table.
-   Backups encrypted and restore-tested.

RLS must not be the only tenant isolation mechanism. Enforce tenant
checks in application services, jobs, caches, search, exports and object
storage.

------------------------------------------------------------------------

# 9. API and integration standards

-   REST/JSON initially.
-   OpenAPI specification maintained with code.
-   `/api/v1` versioning.
-   Schema validation at all trust boundaries.
-   Object-level and function-level authorisation.
-   Pagination and query limits.
-   Idempotency keys for retryable commands.
-   Optimistic concurrency for approvals.
-   Rate limits for public endpoints.
-   Signed webhooks with replay protection.
-   Stable error codes and correlation IDs.
-   No secrets or personal data in URLs.
-   Audit sensitive reads, exports and writes.

Initial route groups:

``` text
/api/v1/tenants
/api/v1/organisations
/api/v1/users
/api/v1/roles
/api/v1/systems
/api/v1/connectors
/api/v1/discovery/jobs
/api/v1/inventory
/api/v1/processing-activities
/api/v1/purposes
/api/v1/lawful-bases
/api/v1/notices
/api/v1/consents
/api/v1/rights-requests
/api/v1/grievances
/api/v1/processors
/api/v1/contracts
/api/v1/retention-policies
/api/v1/legal-holds
/api/v1/deletion-jobs
/api/v1/incidents
/api/v1/assessments
/api/v1/audit-events
/api/v1/evidence
/api/v1/reports
```

------------------------------------------------------------------------

# 10. Security and privacy engineering baseline

## 10.1 Application security

-   Threat model before exposing a new trust boundary.
-   OWASP ASVS verification baseline.
-   OWASP API Security Top 10 threat coverage.
-   Secure input validation and output encoding.
-   CSRF protections for cookie sessions.
-   Rate limiting and abuse detection.
-   Dependency and container scanning.
-   SAST, DAST and secret scanning.
-   Secure error messages.
-   No production secrets in repository.
-   Security headers and appropriate CSP.
-   Review of file upload and export functionality.

## 10.2 Infrastructure security

-   Separate development, test, staging and production.
-   Private database networks.
-   WAF and DDoS protection.
-   Network segmentation and egress controls.
-   Managed key service or HSM for production keys.
-   Central secret management.
-   Non-root containers.
-   Hardened images.
-   Infrastructure as code.
-   Vulnerability patch process.
-   SIEM/EDR integration.
-   Isolated backup and recovery tests.

## 10.3 Data security

-   TLS 1.2+ in transit; prefer TLS 1.3 where supported.
-   Strong encryption at rest with managed keys.
-   Tenant/key separation where feasible.
-   Field-level encryption for especially sensitive metadata.
-   Tokenisation/pseudonymisation for correlation.
-   Masking in logs, support tools and exports.
-   No PII in telemetry labels or exception text.
-   Key rotation and recovery procedures.

## 10.4 Connector security

-   Outbound mTLS.
-   Short-lived certificates.
-   Signed jobs and signed releases.
-   Nonce, expiry and replay prevention.
-   Read-only default.
-   Source allowlists.
-   Query limits and resource controls.
-   No arbitrary command execution.
-   Local secret storage.
-   Local PII redaction.
-   Agent revocation.
-   Audited upgrades and rollback.

------------------------------------------------------------------------

# 11. User experience requirements

The UI must be enterprise-grade, accessible, responsive and consistent.

Main navigation:

1.  Dashboard.
2.  Organisation.
3.  User Management.
4.  Data Discovery.
5.  Data Inventory.
6.  Data Governance.
7.  Privacy Notices.
8.  Consent Management.
9.  Data Principal Rights.
10. Processor Management.
11. Retention & Deletion.
12. Security & Incidents.
13. Risk Assessments.
14. Audit & Evidence.
15. Reports.
16. Settings.

Every screen must define: - Purpose and primary user. - Required
permission. - Search/filter/sort. - Empty state. - Loading state. -
Error state. - Validation messages. - Confirmation for destructive
actions. - Audit effect. - Accessibility labels and keyboard
operation. - Responsive layout.

Never use a dashboard percentage to imply legal compliance. Show scan
coverage, missing evidence, overdue reviews and open exceptions
separately.

------------------------------------------------------------------------

# 12. Non-functional requirements

Initial targets, to be confirmed with the first customer:

  Area                Initial target
  ------------------- --------------------------------------------------------
  SaaS availability   99.9% monthly target
  Metadata API        p95 under 500 ms for ordinary requests
  RPO                 15 minutes target where supported
  RTO                 4 hours target
  Initial scale       10 tenants / 100 connectors for MVP load tests
  Connector           Resumable, rate-limited, intermittent-network tolerant
  Accessibility       WCAG 2.2 AA target
  Audit               Sensitive actions traceable
  Portability         Containerised services and provider adapters
  Privacy             Raw personal data not centralised by default

These are engineering targets, not statutory thresholds or contractual
promises.

------------------------------------------------------------------------

# 13. Testing requirements

Required automated test layers:

1.  Unit tests for domain rules and state transitions.
2.  Integration tests for database, queue and object storage.
3.  API contract tests.
4.  End-to-end tests for primary workflows.
5.  Tenant-isolation tests across every module.
6.  RBAC/ABAC authorisation tests.
7.  Connector protocol and signature tests.
8.  Replay, expiry and revocation tests.
9.  Failure/retry/dead-letter tests.
10. Data minimisation and log-redaction tests.
11. SAST, SCA, secret and container scans.
12. DAST and penetration testing before production.
13. Backup restore and disaster recovery tests.
14. Performance and resilience tests.

Minimum release gate: - No known cross-tenant leakage. - No critical
unresolved security finding without formally approved risk acceptance. -
No production secret in repository or build output. - Destructive
actions require approval and verification. - Connector revocation
works. - Restore test passes. - Core workflow E2E tests pass.

------------------------------------------------------------------------

# 14. Development roadmap and gates

The roadmap is indicative. Do not treat the week estimates as a delivery
commitment before repository and team assessment.

## Stage 0 --- Repository and requirements discovery

Deliver: - Repository assessment. - Existing feature inventory. - Gap
analysis. - Architecture diagram. - Threat model. - Open questions. -
ADRs. - Task plan.

Gate: product owner approves the proposed baseline.

## Stage 1 --- Secure platform foundation

Build: - Tenant model. - Identity and access. - Organisation setup. -
Database migrations. - Audit event pipeline. - Secrets and
configuration. - CI security checks. - Local development environment.

Gate: tenant-isolation and authentication tests pass.

## Stage 2 --- Connector foundation and inventory

Build: - Agent registration. - mTLS. - Signed job protocol. - Agent
heartbeat and revocation. - PostgreSQL read-only connector. - Metadata
discovery. - Inventory UI.

Gate: scan works locally and in a test customer environment without
central raw-data transfer.

## Stage 3 --- Governance

Build: - Processing activity register. - Purpose and lawful basis. -
Notice versioning. - Consent ledger. - Processor register. - Policy
evaluation.

Gate: purpose/notice/consent history is traceable and audited.

## Stage 4 --- Rights and retention

Build: - Data Principal portal. - Rights cases. - Source and processor
tasks. - Retention rules. - Legal holds. - Approval-based deletion. -
Verification evidence.

Gate: end-to-end request and legal-hold blocking tests pass.

## Stage 5 --- Incidents and assurance

Build: - Incident intake. - Breach workflow. - Notification
preparation. - Risk assessments. - Evidence and reports. - SIEM
integration.

Gate: incident tabletop and evidence export complete.

## Stage 6 --- Enterprise deployment

Build: - AWS/Azure/GCP adapters based on customer priority. - Dedicated
deployment. - On-prem packaging. - HA/DR. - Performance and penetration
testing. - Runbooks and operational handover.

Gate: production readiness review approved.

------------------------------------------------------------------------

# 15. Required project documentation

Claude Code must create and maintain:

-   `README.md` --- project setup and overview.
-   `docs/IMPLEMENTATION_PLAN.md` --- staged delivery plan.
-   `docs/TASKS.md` --- tasks with status, owner role and dependencies.
-   `docs/ASSUMPTIONS_AND_OPEN_QUESTIONS.md` --- unresolved decisions.
-   `docs/ARCHITECTURE.md` --- current implemented architecture.
-   `docs/THREAT_MODEL.md` --- assets, trust boundaries, threats and
    mitigations.
-   `docs/DATA_FLOW.md` --- data flows and transfer boundaries.
-   `docs/SECURITY.md` --- security controls and operating instructions.
-   `docs/API.md` or generated OpenAPI docs.
-   `docs/DATABASE.md` --- ERD and schema guide.
-   `docs/CONNECTORS.md` --- connector permissions and compatibility.
-   `docs/DEPLOYMENT.md` --- local, cloud and on-prem deployment.
-   `docs/RUNBOOKS/` --- operational and incident runbooks.
-   `docs/COMPLIANCE_MAPPING.md` --- legal control to feature/evidence
    mapping.
-   `docs/adr/` --- architecture decisions.

Documentation must describe what is implemented, not merely what is
planned.

------------------------------------------------------------------------

# 16. Mandatory Architecture Decision Records

Create these ADRs before committing to the corresponding design:

-   ADR-001: Modular monolith and service boundaries.
-   ADR-002: Tenant isolation and database strategy.
-   ADR-003: Metadata-first connector data policy.
-   ADR-004: Connector language, identity and update mechanism.
-   ADR-005: SSO, identity federation and privileged access.
-   ADR-006: Policy engine and policy distribution.
-   ADR-007: Audit integrity and evidence retention.
-   ADR-008: Multi-cloud adapter abstraction.
-   ADR-009: Key ownership and customer-managed keys.
-   ADR-010: Workflow orchestration and retry model.
-   ADR-011: On-premises deployment and offline operation.
-   ADR-012: Legal-control versioning and effective dates.

Each ADR must include context, options, decision, consequences, security
implications and status.

------------------------------------------------------------------------

# 17. First vertical slice --- mandatory first implementation

Do not begin by generating every page or every module.

The first demonstrable slice must be:

1.  Start the application locally.
2.  Create Tenant A and Tenant B using a development-only seed.
3.  Log in as Tenant A administrator.
4.  Register a PostgreSQL source.
5.  Enrol a local connector using a development certificate.
6.  Connector establishes authenticated outbound communication.
7.  Control plane submits a signed, scoped metadata-discovery job.
8.  Connector scans a local test database in read-only mode.
9.  Connector sends schema/table/column metadata and scan evidence.
10. Inventory displays the result under Tenant A.
11. Tenant B cannot view Tenant A source or inventory.
12. Audit log records registration, job creation, scan and inventory
    update.
13. Revoke the connector and prove it can no longer receive jobs.

Use synthetic test data only. Do not use real customer personal data in
development.

### First-slice acceptance tests

-   Tenant A can register a source.
-   Tenant A connector can authenticate.
-   Invalid/expired/replayed job is rejected.
-   Connector reads only permitted metadata.
-   Raw sample values are not uploaded.
-   Inventory records scan mode and timestamp.
-   Tenant B cannot access Tenant A records.
-   Revoked connector is denied.
-   Audit events are present.
-   Automated tests pass.

------------------------------------------------------------------------

# 18. Claude Code operating instructions

Claude Code must follow these rules throughout development:

1.  **Inspect before editing.** Never assume an empty repository.
2.  **Plan before broad changes.** Break work into reviewable tasks.
3.  **Implement vertical slices.** Deliver working, tested functionality
    rather than disconnected mock screens.
4.  **No fake integrations.** Label mocks and simulations clearly. Never
    present them as live cloud connectivity.
5.  **No hard-coded secrets.** Use environment variables or secret
    managers; provide `.env.example` with placeholders only.
6.  **No unsafe defaults.** Production must not ship with default admin
    passwords, permissive CORS, public databases or disabled
    authentication.
7.  **No unrestricted connector commands.** Use typed, allowlisted
    operations.
8.  **No hidden legal decisions.** Flag legal uncertainty and request
    review.
9.  **No destructive migrations without review.** Explain data impact
    and provide rollback strategy.
10. **Run tests after each meaningful change.** Report exact commands
    and results.
11. **Update docs and task status.** Keep plans aligned with the code.
12. **Preserve existing working code.** Refactor incrementally.
13. **Do not claim production readiness prematurely.**
14. **Never deploy to customer or production infrastructure without
    explicit authorisation.**
15. **Never use real personal data in fixtures, logs or test
    screenshots.**

At the end of each task, report: - What changed. - Files
created/modified. - Tests run and results. - Security implications. -
Known limitations. - Documentation updated. - Next task proposed.

------------------------------------------------------------------------

# 19. First prompt to give Claude Code

Copy the following prompt into Claude Code after adding this master
specification and the architecture README to the repository.

``` text
You are the lead solution architect and senior engineering team for the
Global Minds DPDP Compliance & Data Governance Platform.

Read these documents completely:
1. CLAUDE_CODE_MASTER_SPEC.md
2. Global_Minds_DPDP_Architecture_README.md

Your first task is NOT to build the entire product.

First inspect the existing repository, git status, dependencies, code,
database, tests, CI/CD, infrastructure and documentation.

Then:
1. Create a repository assessment.
2. Identify existing reusable components.
3. Identify gaps and contradictions in the specifications.
4. Create docs/IMPLEMENTATION_PLAN.md.
5. Create docs/TASKS.md with dependencies and acceptance criteria.
6. Create docs/ASSUMPTIONS_AND_OPEN_QUESTIONS.md.
7. Create the initial ADRs.
8. Create or update the threat model and data-flow diagram.
9. Propose the first vertical slice described in section 17.
10. List every command and test you recommend running.

Do not delete or overwrite existing work.
Do not provision cloud infrastructure.
Do not connect to production systems.
Do not use real personal data.
Do not invent live integrations or claim mock features are complete.
Do not implement destructive operations.

After the assessment, present:
- Current repository state.
- Proposed architecture and any required changes.
- Risks and missing decisions.
- First-slice implementation plan.
- Files you intend to create or modify.

Wait for approval before major implementation or destructive changes.
```

------------------------------------------------------------------------

# 20. Product-owner decisions still required

The following must be confirmed before production architecture is
frozen:

1.  First deployment: SaaS, dedicated cloud, hybrid or fully
    on-premises?
2.  First cloud connector: AWS, Azure or GCP?
3.  First databases: PostgreSQL, MySQL or SQL Server?
4.  First customer use case and business sector?
5.  Customer identity provider?
6.  Whether the first release includes a public Data Principal portal?
7.  Who provides legal review and approves legal-control applicability?
8.  Required availability, RPO, RTO and data-location commitments?
9.  Who owns connector installation and source permissions?
10. Multi-tenant commercial product or dedicated customer deployment?

Record answers in the assumptions document and relevant ADRs. Do not
silently invent them.

------------------------------------------------------------------------

# 21. Definition of a successful first release

The MVP is accepted only when a test organisation can:

-   Register and configure its tenant.
-   Securely connect at least one supported source.
-   Discover and classify metadata.
-   Maintain a processing activity and purpose register.
-   Publish a versioned notice.
-   Record a consent event and withdrawal.
-   Create and track a Data Principal rights request.
-   Record a processor.
-   Define retention and legal hold.
-   Create an incident record.
-   Produce audit evidence.
-   Demonstrate tenant isolation.
-   Demonstrate connector revocation.
-   Pass the agreed security and workflow tests.

A feature that exists only as a button, static dashboard, hard-coded
JSON response or mock API does not count as implemented.

------------------------------------------------------------------------

# 22. Final engineering direction

Build a trustworthy privacy operations platform, not a collection of
disconnected compliance screens.

The differentiator is the combination of:

1.  Customer-controlled connectors across on-premises and multiple
    clouds.
2.  Metadata-first discovery and classification.
3.  Purpose-aware governance.
4.  Durable, auditable privacy workflows.
5.  Approval-based enforcement.
6.  Evidence that can be independently reviewed.

Start small, establish tenant isolation and connector trust first, and
expand only after each vertical slice is tested.

**The first milestone is a secure, demonstrable discovery workflow---not
a claim of complete DPDP compliance.**
