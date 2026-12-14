# Global Minds --- DPDP Compliance & Data Governance Platform

## Architecture, Product Scope, Security Design and Implementation README

**Document version:** 1.0\
**Prepared:** 14 December 2026\
**Status:** Architecture proposal for technical discovery and
implementation\
**Product type:** Enterprise privacy operations, data governance,
compliance evidence and data-control platform

> **Important:** This platform can help an organisation implement and
> demonstrate privacy controls. Installing it does not, by itself, make
> an organisation legally compliant or certify it under the Digital
> Personal Data Protection Act, 2023 (DPDP Act). Compliance depends on
> the organisation's actual purposes, notices, contracts, people,
> operating procedures, legal obligations and implementation. Obtain
> Indian privacy counsel review before production use.

------------------------------------------------------------------------

# 1. Executive summary

Build a **hybrid, multi-cloud DPDP governance platform** that gives an
organisation one control plane to discover, classify, govern and audit
digital personal data across:

-   On-premises data centres and private clouds.
-   AWS, Microsoft Azure and Google Cloud.
-   SaaS systems, databases, file stores, business applications and
    approved APIs.
-   Multiple business units, subsidiaries, tenants and environments.

The core design principle is:

**Centralise policy, workflow and evidence; keep personal data in its
source environment wherever possible.**

A lightweight, customer-controlled **Data Connector Agent** runs inside
each on-premises or cloud network. It discovers metadata, applies
approved scans, executes authorised actions and reports evidence to the
control plane over outbound mutual TLS. Raw personal data should not be
copied into the central platform by default. Where a use case genuinely
requires a data sample, it must be explicitly approved, minimised,
masked and time-limited.

The platform should support the full privacy operating lifecycle:

1.  Identify where digital personal data exists.
2.  Record why it is processed and who is responsible.
3.  Link each purpose to a lawful basis: consent or a permitted
    legitimate use under the Act.
4.  Publish and version clear privacy notices.
5.  Capture and prove consent where consent is the basis.
6.  Enforce withdrawal and purpose restrictions across connected
    systems.
7.  Handle Data Principal rights and grievances.
8.  Manage processors, contracts and subprocessors.
9.  Apply retention, legal holds and deletion workflows.
10. Detect, investigate and report personal data breaches.
11. Produce auditable evidence, risk registers and management reports.
12. Support additional Significant Data Fiduciary (SDF) controls where
    the organisation is notified as an SDF.

## 1.1 Recommended product positioning

Do not position the product as only a consent manager or a dashboard.
Build it as a **Privacy Operations and Data Governance Platform** with
six integrated capabilities:

-   **Data intelligence:** inventory, discovery, classification and
    lineage.
-   **Privacy governance:** purposes, notices, lawful basis, consent and
    processor register.
-   **Data Principal rights:** access, correction, erasure, grievance
    and nomination workflows.
-   **Data controls:** retention, deletion, access enforcement, masking
    and policy distribution.
-   **Incident operations:** breach detection intake, response workflow
    and notification evidence.
-   **Assurance:** immutable audit trail, control testing, risk register
    and compliance evidence.

------------------------------------------------------------------------

# 2. Regulatory baseline and design assumptions

The legal baseline used for this proposal is the **Digital Personal Data
Protection Act, 2023** and the **Digital Personal Data Protection Rules,
2025**, including their notified phased commencement.

## 2.1 Important commencement timeline

The Act and Rules do not all commence on one date. The implementation
plan must be versioned against the official commencement notifications.

  -----------------------------------------------------------------------
  Milestone                           Commencement position stated in the
                                      notified instruments
  ----------------------------------- -----------------------------------
  DPDP Act sections 2, 18--26, 35--43 13 November 2025
  and sections 44(1), 44(3)           

  DPDP Act section 6(9) and section   One year after 13 November 2025
  27(1)(d)                            

  Main operational provisions:        Eighteen months after 13 November
  sections 3--5, 6(1)--(8), 6(10),    2025
  7--17, most of 27, 28--34, 36, 37   
  and section 44(2)                   

  DPDP Rules 1, 2 and 17--21          14 November 2025

  DPDP Rule 4                         One year after publication of the
                                      Rules

  DPDP Rules 3, 5--16, 22 and 23      Eighteen months after publication
                                      of the Rules
  -----------------------------------------------------------------------

**Engineering implication:** as at 14 December 2026, some provisions
have commenced, while the main operational obligations under the phased
schedule are due to commence in May 2027. Do not assume every obligation
is already in force, and do not delay engineering readiness until the
final commencement date. Store the effective date and version of each
control in a configurable legal-control registry.

## 2.2 Main Act concepts the product must represent

-   **Data Principal:** the individual to whom personal data relates.
-   **Data Fiduciary:** the entity deciding the purpose and means of
    processing.
-   **Data Processor:** an entity processing personal data on behalf of
    a Data Fiduciary.
-   **Consent Manager:** a registered role under the Act, not a label
    that any ordinary consent module can claim.
-   **Significant Data Fiduciary:** a Data Fiduciary or class notified
    by the Central Government; additional obligations apply.
-   **Personal data:** data about an individual who is identifiable by
    or in relation to that data.
-   **Processing:** includes collection, recording, storage, retrieval,
    use, sharing, disclosure, restriction, erasure and destruction.

The platform must let a customer record its role per processing
activity. A company may be a Data Fiduciary for one activity and a Data
Processor for another.

## 2.3 Compliance requirements to translate into product controls

  -----------------------------------------------------------------------
  Legal / operational area            Product capability
  ----------------------------------- -----------------------------------
  Lawful processing                   Purpose register and lawful-basis
                                      mapping

  Notice                              Notice builder, versioning,
                                      language variants, delivery
                                      evidence

  Consent                             Granular consent capture, proof,
                                      withdrawal and propagation

  Certain legitimate uses             Explicit basis selection and
                                      documented justification; never
                                      silently treat all processing as
                                      consent-free

  General fiduciary obligations       Accountability dashboard, processor
                                      oversight and control evidence

  Children                            Age/guardian workflow and
                                      configurable restrictions; avoid
                                      behavioural tracking or targeted
                                      advertising where prohibited

  SDF additional duties               Configurable DPO, independent
                                      audit, DPIA and algorithmic-risk
                                      assessment workflows as applicable

  Data Principal rights               Request intake, identity
                                      verification, routing, SLA tracking
                                      and response evidence

  Grievance redressal                 Escalation, responsible officer,
                                      response and closure record

  Nomination                          Nominee registration and
                                      verification workflow

  Cross-border processing             Transfer inventory, destination
                                      tracking and configurable
                                      restriction checks

  Security safeguards                 Encryption, access control,
                                      logging, backups, monitoring,
                                      incident workflow

  Breach notification                 Incident register, affected-person
                                      communication and
                                      Board-notification preparation

  Retention and erasure               Purpose-based schedules, legal
                                      holds, deletion orchestration and
                                      verification

  Processor contracts                 DPA register, security clauses,
                                      subprocessor inventory and review
                                      dates
  -----------------------------------------------------------------------

The platform should distinguish **legal requirement**, **customer
policy**, **recommended security practice** and **optional product
feature**. Do not represent every recommended control as a statutory
requirement.

## 2.4 Regulatory caveats

1.  Do not hard-code legal interpretations into application code.
    Maintain a versioned legal-control catalogue with effective dates
    and customer-configurable applicability.
2.  The Act provides for restrictions on transfers to certain countries
    or territories through government action. Do not market a blanket
    India-only localisation requirement unless a specific law,
    notification, contract or sectoral rule requires it.
3.  The Rules include security safeguards such as encryption, masking or
    tokenisation, access control, logs and monitoring, backups,
    processor-contract provisions and retention of relevant
    logs/personal data for one year for the stated security purpose.
    Implement this carefully with legal-hold and other-law exceptions.
4.  The Rules prescribe a breach communication workflow. The system
    should support prompt notice to affected Data Principals and initial
    Board intimation without delay, with further detailed information
    within 72 hours (or a longer period allowed by the Board in
    writing). The platform must not automatically send a legal
    notification without authorised human approval.
5.  Rules contain specific retention schedules for specified classes and
    purposes. These should be configurable and reviewed against the
    actual customer category and current law; do not apply one universal
    deletion period to every data type.
6.  A normal software vendor is not automatically a registered Consent
    Manager. Keep the product's consent-management feature distinct from
    the statutory registered Consent Manager role.

------------------------------------------------------------------------

# 3. Product scope and user roles

## 3.1 Primary user roles

  -----------------------------------------------------------------------
  Role                    Main responsibilities   Typical access
  ----------------------- ----------------------- -----------------------
  Platform Super Admin    Operates product        Platform-level
  (Global Minds           infrastructure and      metadata; no routine
  operations)             support                 customer personal-data
                                                  access

  Customer Organisation   Tenant setup, users,    Tenant administration
  Admin                   integrations and        
                          configuration           

  Privacy Officer / DPO   Privacy governance,     Privacy workflows and
                          rights, incidents and   evidence
                          reporting               

  Legal / Compliance      Legal basis, notices,   Governance and
  Officer                 contracts, legal holds  approvals
                          and approvals           

  Data Protection Analyst Inventory,              Assigned data domains
                          classification,         
                          assessments and control 
                          testing                 

  Data Owner / Business   Confirms purposes, data Assigned business
  Owner                   fields, retention and   processes
                          access                  

  IT / Security Admin     Connectors, access      Infrastructure and
                          policies, security and  technical controls
                          incident response       

  Application / System    Source system mapping   Assigned systems
  Owner                   and remediation         

  Processor / Vendor      Responds to processor   Restricted vendor
  Contact                 assessments and         portal
                          requests                

  Grievance Officer       Handles complaints and  Grievance cases
                          escalations             

  Auditor / Read-only     Reviews evidence and    Read-only, scoped
  Reviewer                control history         access

  Data Principal          Submits and tracks      Own requests and
                          rights requests and     relevant notices
                          consent choices         
  -----------------------------------------------------------------------

Use least privilege and separation of duties. The person who requests a
high-impact deletion should not be the only person who approves and
verifies it.

## 3.2 Tenant and organisation model

Support:

-   Multi-tenant SaaS with strict tenant isolation.
-   Single-tenant dedicated deployment.
-   Customer-managed private cloud.
-   Fully on-premises deployment for customers that require it.
-   Parent organisation with multiple legal entities and business units.
-   Separate production, staging and development environments.
-   Regional policy configuration without mixing customer data.

Every record must carry a tenant and appropriate organisation scope.
Enforce tenant boundaries in the API, database, background jobs, object
storage, search index, cache and audit queries---not only in the
frontend.

------------------------------------------------------------------------

# 4. Target architecture

## 4.1 Architecture principles

1.  **Privacy by design and default:** collect the minimum data required
    for a defined purpose.
2.  **Metadata-first:** centralise data maps and control evidence; do
    not centralise raw PII by default.
3.  **Zero trust:** verify user, device, service identity and policy for
    every sensitive action.
4.  **Hybrid by design:** the same connector and policy model must work
    on-premises and across clouds.
5.  **Policy as code:** versioned, testable and reviewable policy rules.
6.  **Human approval for high impact:** deletion, consent propagation
    exceptions, breach notifications and legal holds require explicit
    authorisation.
7.  **Evidence by default:** every important action creates a
    timestamped, attributable audit event.
8.  **Fail safely:** if policy cannot be evaluated, do not silently
    grant access or perform destructive action.
9.  **Portable deployment:** avoid hard dependencies on one cloud
    provider.
10. **Explainable status:** show what was scanned, what was not scanned,
    what failed and why.

## 4.2 High-level architecture diagram

The following Mermaid diagram is the canonical editable architecture
source. Paste it into a Mermaid-compatible Markdown viewer or repository
README to render it.

``` mermaid
flowchart TB
    subgraph USERS["People and entry points"]
      DP["Data Principal Portal"]
      EMP["Customer Admin / Privacy / Legal / IT"]
      AUD["Auditor / Regulator evidence export"]
      APIUSER["Customer apps / API clients"]
    end

    subgraph EDGE["Identity and secure access edge"]
      WAF["WAF / DDoS / API Gateway"]
      IDP["Customer SSO / OIDC / SAML / MFA"]
      AUTHZ["RBAC + ABAC + tenant policy"]
      ZT["Zero-trust device and service identity"]
    end

    subgraph CONTROL["DPDP CONTROL PLANE — customer tenant boundary"]
      UI["Admin Console + Data Principal UI"]
      API["Versioned API / BFF"]
      WORKFLOW["Workflow Orchestrator"]
      PURPOSE["Purpose + Lawful Basis Registry"]
      NOTICE["Notice + Version Registry"]
      CONSENT["Consent + Preference Ledger"]
      RIGHTS["Rights / Grievance / Nomination"]
      INVENTORY["Data Inventory + Classification"]
      VENDOR["Processor / Subprocessor Register"]
      RETENTION["Retention + Legal Hold Engine"]
      INCIDENT["Incident + Breach Management"]
      POLICY["Policy Decision / Policy Distribution"]
      EVIDENCE["Evidence + Audit Service"]
      REPORT["Risk / Compliance Reporting"]
      QUEUE["Event Bus / Job Queue"]
    end

    subgraph DATA["Control-plane data services"]
      PG[("PostgreSQL: tenant metadata, workflows")]
      OBJ[("Encrypted object store: evidence, exports")]
      SEARCH[("Search index: metadata only")]
      CACHE[("Redis: ephemeral cache / locks")]
      LOG[("Append-only audit archive / SIEM")]
      KMS["KMS / HSM / Secrets Vault"]
    end

    subgraph CONNECT["CUSTOMER-CONTROLLED CONNECTOR PLANE"]
      AGENT["Connector Manager + signed agent"]
      DISC["Discovery / schema / metadata scanner"]
      CLASS["Local classification + minimisation"]
      EXEC["Approved action executor"]
      SYNC["Outbound mTLS sync + signed jobs"]
      LOCALPOL["Local policy cache / offline-safe mode"]
    end

    subgraph SOURCES["Distributed customer data environments"]
      subgraph ONPREM["On-premises / private cloud"]
        DB1[("PostgreSQL / MySQL / SQL Server")]
        FILE1[("File shares / NAS / object storage")]
        APP1["ERP / HRMS / CRM / custom apps"]
      end
      subgraph AWS["AWS"]
        AWSDB[("RDS / Aurora / S3")]
        AWSAPP["Applications / logs / IAM"]
      end
      subgraph AZURE["Microsoft Azure"]
        AZDB[("Azure SQL / Blob / ADLS")]
        AZAPP["Applications / Entra / Key Vault"]
      end
      subgraph GCP["Google Cloud"]
        GCPDB[("Cloud SQL / BigQuery / GCS")]
        GCPAPP["Applications / IAM"]
      end
      SAAS["SaaS platforms / approved APIs"]
    end

    DP --> WAF
    EMP --> WAF
    AUD --> WAF
    APIUSER --> WAF
    WAF --> IDP
    IDP --> AUTHZ
    ZT --> AUTHZ
    AUTHZ --> UI
    AUTHZ --> API
    UI --> API
    API --> WORKFLOW
    API --> PURPOSE
    API --> NOTICE
    API --> CONSENT
    API --> RIGHTS
    API --> INVENTORY
    API --> VENDOR
    API --> RETENTION
    API --> INCIDENT
    API --> REPORT
    WORKFLOW <--> QUEUE
    PURPOSE --> POLICY
    NOTICE --> CONSENT
    CONSENT --> POLICY
    RIGHTS --> WORKFLOW
    RETENTION --> WORKFLOW
    INCIDENT --> WORKFLOW
    POLICY --> QUEUE
    EVIDENCE --> LOG
    WORKFLOW --> EVIDENCE
    API --> PG
    API --> CACHE
    INVENTORY --> SEARCH
    EVIDENCE --> OBJ
    KMS --- PG
    KMS --- OBJ
    KMS --- AGENT

    QUEUE <--> SYNC
    AGENT --> DISC
    DISC --> CLASS
    CLASS --> SYNC
    SYNC --> LOCALPOL
    LOCALPOL --> EXEC
    EXEC --> SYNC

    DB1 <--> DISC
    FILE1 <--> DISC
    APP1 <--> DISC
    AWSDB <--> DISC
    AWSAPP <--> DISC
    AZDB <--> DISC
    AZAPP <--> DISC
    GCPDB <--> DISC
    GCPAPP <--> DISC
    SAAS <--> DISC
```

**Important network rule:** the connector initiates outbound connections
to the control plane. Do not expose customer databases or an inbound
remote shell to the public internet. The connector should not transmit
raw data unless a separately approved, purpose-limited job explicitly
requires it.

## 4.3 Logical layers

### A. Experience layer

-   Admin console.
-   Data Principal self-service portal.
-   Processor/vendor portal.
-   Auditor evidence workspace.
-   REST APIs and webhooks.

### B. Identity and access layer

-   OIDC and SAML SSO.
-   MFA for privileged and privacy-sensitive roles.
-   RBAC for job roles.
-   ABAC for tenant, legal entity, geography, data category, purpose,
    system and case assignment.
-   Just-in-time privileged access.
-   Service identities for connector agents and workloads.
-   Session risk checks and device posture where available.

### C. Privacy domain services

-   Organisation and data map.
-   Processing activity register.
-   Purpose and lawful-basis management.
-   Notice and consent.
-   Rights request and grievance.
-   Processor management.
-   Retention and erasure.
-   Breach management.
-   DPIA and risk assessment.
-   Audit and evidence.
-   Reporting and control testing.

### D. Integration and connector layer

-   Connector registry.
-   Signed connector packages.
-   Outbound job polling or message streaming.
-   Cloud-native read-only inventory adapters.
-   Database metadata adapters.
-   File/object-store metadata adapters.
-   Approved SaaS/API adapters.
-   Local discovery and classification.
-   Controlled remediation executor.

### E. Data and security foundation

-   Relational database for operational metadata.
-   Encrypted object storage for evidence and approved exports.
-   Search index for metadata only.
-   Queue/event bus for asynchronous work.
-   Central secrets and key management.
-   Append-only audit archive and SIEM integration.
-   Metrics, logs, traces and alerting.

------------------------------------------------------------------------

# 5. Hybrid cloud and multi-cloud design

## 5.1 Deployment models

  ----------------------------------------------------------------------------------
  Model          Control plane       Connector         Data location  Recommended
                                                                      use
  -------------- ------------------- ----------------- -------------- --------------
  SaaS           Global Minds        Customer-hosted   Customer       Standard
                 managed cloud       agent             source systems customers

  Dedicated      Dedicated customer  Agent in customer Customer cloud Regulated or
  cloud          cloud account/VPC   VPC                              large
                                                                      customers

  Hybrid         Customer-selected   Agents on-prem +  Remains in     Enterprise
                 cloud control plane each cloud        each source    deployments
                                                       environment    

  Fully          Customer data       Local             Customer data  Strict
  on-premises    centre              agent/services    centre         isolation
                                                                      requirements
  ----------------------------------------------------------------------------------

A customer may choose different models for different legal entities.
Document where control metadata, logs, backups, keys and support
telemetry reside.

## 5.2 Connector architecture

Each connector installation should include:

-   Agent identity and certificate.
-   Signed configuration.
-   Source-specific adapters.
-   Read-only discovery mode.
-   Local classification engine.
-   Local encrypted work queue.
-   Policy cache with expiry.
-   Rate limiting and resource limits.
-   Health and version reporting.
-   Signed update verification.
-   Optional action executor, disabled until explicitly enabled.

### Connector communication flow

1.  Customer admin registers an environment.
2.  Control plane creates a one-time bootstrap token.
3.  Agent is installed inside the customer network.
4.  Agent exchanges bootstrap token for a short-lived certificate.
5.  Agent establishes outbound mTLS to the tenant's endpoint.
6.  Agent receives a signed, scoped discovery job.
7.  Agent verifies signature, tenant, source scope, expiry and allowed
    operation.
8.  Agent discovers metadata locally.
9.  Agent classifies data locally; only approved metadata and confidence
    scores are sent.
10. Control plane stores inventory and evidence.
11. Remediation jobs require a separate approval and a new signed
    command.
12. Agent returns execution evidence and a verification result.

### Connector security requirements

-   No hard-coded passwords, API keys or private keys.
-   Prefer workload identity / cloud IAM roles over long-lived cloud
    keys.
-   Store credentials in OS key store, HSM or customer vault.
-   Mutual TLS and certificate rotation.
-   Signed binaries and signed job payloads.
-   Replay protection using unique job IDs, nonce and expiry.
-   Strict source allowlists.
-   Egress allowlisting and private endpoints where possible.
-   Per-connector permissions; read-only by default.
-   Command allowlist; never accept arbitrary shell commands.
-   No unrestricted SQL execution from the control plane.
-   Local logs must redact personal data and secrets.
-   Agent upgrade and rollback must be authenticated and auditable.
-   Agent uninstall/revocation must invalidate its identity.

## 5.3 Multi-cloud source adapters

Build a common connector interface and provider-specific adapters.

  -----------------------------------------------------------------------
  Environment             Initial adapter targets Discovery scope
  ----------------------- ----------------------- -----------------------
  On-premises             PostgreSQL, MySQL, SQL  Schemas, tables,
                          Server, file shares,    columns, metadata,
                          NAS, REST APIs          selected file metadata

  AWS                     RDS/Aurora, S3, IAM     Resource inventory,
                          inventory, selected     metadata, permissions,
                          application APIs        approved classification

  Azure                   Azure SQL, Blob         Resource inventory,
                          Storage, ADLS, Entra ID metadata, permissions
                          inventory               

  GCP                     Cloud SQL, BigQuery,    Resource inventory,
                          Cloud Storage, IAM      metadata, permissions
                          inventory               

  SaaS                    CRM, HRMS, ticketing,   API-defined fields,
                          marketing and commerce  users, processors,
                          APIs                    purpose-linked records
  -----------------------------------------------------------------------

Do not promise every cloud service or SaaS product at launch. Maintain a
connector compatibility matrix with supported versions, required
permissions, data collected, limitations and test status.

## 5.4 Source data access modes

Implement four explicit modes:

1.  **Inventory only:** collect resource names, schemas, ownership and
    configuration metadata.
2.  **Metadata scan:** inspect column names, types, labels and metadata
    without reading record values.
3.  **Sampled classification:** inspect a small, customer-approved
    sample locally; send only category, confidence and aggregate counts.
4.  **Approved remediation:** execute a narrowly scoped operation such
    as tagging, masking, access restriction or deletion after approval.

The UI must show the active mode for every source. Never make a user
assume that a system has been fully scanned when only metadata was
collected.

------------------------------------------------------------------------

# 6. Feature catalogue

## 6.1 Organisation and governance

-   Tenant onboarding and legal-entity hierarchy.
-   Business unit and department registry.
-   Data Fiduciary / Data Processor role assignment per activity.
-   Privacy contacts and grievance officer details.
-   Data owner and system owner assignment.
-   Policy library and approval workflow.
-   Legal-control versioning and effective dates.
-   Regulatory change log.
-   Evidence repository and audit export.

## 6.2 Data discovery and inventory

-   Connect databases, cloud storage, file shares and SaaS APIs.
-   Discover systems, datasets, tables, columns and owners.
-   Classify likely personal-data fields: name, email, phone, address,
    identity numbers, financial identifiers, location and other
    configured categories.
-   Detect high-risk combinations and sensitive business contexts.
-   Record data subject categories, purpose, source, recipients and
    geography.
-   Data lineage: source → transformation → application → processor →
    destination.
-   Confidence score and analyst review queue.
-   Scan coverage, stale inventory and failed-scan dashboard.
-   Data minimisation recommendations.
-   Tagging and metadata export.

**Privacy guardrail:** classification must not silently retain raw
values. Use local detection, redaction and aggregate results. Avoid
collecting identity numbers or sample records into the central platform.

## 6.3 Processing Activity Register (RoPA-style register)

For every processing activity, capture:

-   Activity ID and name.
-   Business owner and system owner.
-   Data Fiduciary / Processor role.
-   Purpose and lawful basis.
-   Data Principal categories.
-   Personal data categories.
-   Source systems and destinations.
-   Recipients and processors.
-   Countries/regions involved.
-   Notice version and consent requirement.
-   Retention rule and deletion trigger.
-   Security controls.
-   Risk rating and assessment status.
-   Approval history and review date.

The register is a governance record; do not describe it as a separately
mandated statutory register unless counsel confirms the applicable
requirement.

## 6.4 Purpose and lawful-basis registry

-   Unique purpose ID.
-   Plain-language purpose description.
-   Related service/process.
-   Data fields necessary for that purpose.
-   Consent or applicable legitimate-use category.
-   Legal rationale and approver.
-   Notice mapping.
-   Systems and processors using the purpose.
-   Start/end date and review schedule.
-   Purpose change impact assessment.

Enforce purpose limitation through application integration and policy
checks where feasible. A registry entry alone does not technically
prevent unrelated downstream use.

## 6.5 Notice management

-   Notice templates and version control.
-   Plain-language, itemised data description.
-   Specific purpose descriptions.
-   Separate notice from unrelated terms and conditions.
-   Language variants.
-   Notice delivery evidence.
-   Notice version linked to each consent event.
-   Withdrawal, rights and grievance routes.
-   Change-impact analysis and re-notice workflow where needed.

## 6.6 Consent and preference management

-   Purpose-specific consent requests.
-   Clear accept / reject choice.
-   No pre-ticked consent.
-   Consent receipt with subject reference, purpose, notice version,
    timestamp, channel and proof.
-   Consent withdrawal with ease comparable to giving consent.
-   Withdrawal propagation jobs to connected systems.
-   Retry, exception and escalation handling.
-   Preference history and evidence.
-   Consent expiry/revalidation where policy or law requires it.
-   Separate optional marketing consent from service-essential
    processing.
-   Guardian/parent verification workflow where applicable.
-   Exportable consent history.

**Do not claim statutory Consent Manager status** unless the operating
entity is registered and meets the relevant requirements.

## 6.7 Data Principal rights and grievance portal

Support intake and case management for:

-   Access to information about personal data.
-   Correction and updating.
-   Erasure, subject to applicable retention/legal requirements.
-   Grievance redressal.
-   Nomination.
-   Request tracking and acknowledgement.
-   Identity verification proportional to risk.
-   Duplicate request detection.
-   Search across mapped source systems.
-   Processor task assignment.
-   Response review and approval.
-   Deadline/SLA tracking based on customer policy and applicable rules.
-   Evidence of response, correction or deletion.
-   Appeal/escalation history.

A rights workflow should not disclose another person's data. Identity
verification must not collect excessive additional information.

## 6.8 Retention, legal hold and deletion

-   Retention schedule by purpose, data category, source and legal
    entity.
-   Event-based retention triggers.
-   Inactivity/expiry checks where applicable.
-   Legal hold with reason, owner, scope and expiry/review date.
-   Pre-deletion notification workflow where required.
-   Approval and dual control for high-impact deletion.
-   Delete, anonymise or restrict options depending on the use case and
    legal basis.
-   Source-system execution evidence.
-   Backup expiry tracking.
-   Deletion verification and exception reporting.
-   Processor deletion confirmation.
-   Tombstone/minimal suppression record where necessary to prevent
    accidental re-import.

Never delete records under an active legal hold or where retention is
required by another applicable law. A deletion request is a case to
assess and execute lawfully, not an unconditional database delete
command.

## 6.9 Processor and vendor management

-   Vendor and processor register.
-   Contract and DPA repository.
-   Purpose and processing scope.
-   Subprocessor inventory.
-   Security questionnaire.
-   Data location and transfer details.
-   Access and incident obligations.
-   Retention and deletion commitments.
-   Audit and assurance evidence.
-   Review/renewal reminders.
-   Vendor risk scoring.
-   Offboarding and data return/deletion workflow.

## 6.10 Incident and breach management

-   Intake from SIEM, cloud alerts, support or manual report.
-   Incident severity and affected systems.
-   Personal-data breach assessment.
-   Data categories and affected population estimate.
-   Timeline and evidence preservation.
-   Containment, recovery and root-cause tasks.
-   Legal/privacy/security review.
-   Affected Data Principal notification preparation.
-   Board notification preparation and 72-hour follow-up tracker as
    applicable.
-   Authorised approval before sending notifications.
-   Post-incident remediation and lessons learned.
-   Evidence export.

The tool should calculate and display deadlines from the recorded
discovery/awareness event and the currently applicable legal rules, but
a responsible officer must validate the legal trigger and approve the
notification.

## 6.11 Risk assessments and SDF readiness

-   DPIA workflow and templates.
-   Data flow and purpose risk review.
-   High-risk processing register.
-   Algorithmic/automated decision system inventory.
-   Risk mitigation and residual risk acceptance.
-   Independent audit evidence workflow.
-   DPO assignment and contact records.
-   Periodic review calendar.
-   Board/management reporting.

SDF-specific features should be enabled based on actual
notification/applicability, not assumed for every tenant.

## 6.12 Reporting and dashboards

-   Personal-data inventory coverage.
-   Systems not yet connected.
-   Unclassified fields.
-   Processing activities missing purpose or owner.
-   Consent status by purpose and channel.
-   Withdrawal propagation failures.
-   Open rights requests and overdue cases.
-   Deletion completion and exceptions.
-   Processor risk and overdue reviews.
-   Security control coverage.
-   Incidents and remediation status.
-   Audit evidence completeness.
-   Cloud / on-premises data-location map.

Dashboards must disclose scan coverage and confidence. Avoid presenting
a single green "100% compliant" score.

------------------------------------------------------------------------

# 7. Key end-to-end workflows

## 7.1 Customer onboarding

1.  Create tenant and legal entities.
2.  Configure region, deployment model and data residency choices.
3.  Configure SSO, MFA and administrator roles.
4.  Register privacy contacts and grievance officer.
5.  Create business units, systems and data owners.
6.  Register purposes and lawful bases.
7.  Connect initial source systems in read-only mode.
8.  Run discovery and classify metadata.
9.  Validate inventory with system owners.
10. Approve notices, retention schedules and processor register.
11. Enable rights, consent and incident workflows.
12. Run control tests and produce baseline report.

## 7.2 Data discovery

``` mermaid
sequenceDiagram
  participant Admin
  participant Control as Control Plane
  participant Queue as Job Queue
  participant Agent as Local Connector
  participant Source as Customer Source
  participant Catalog as Data Catalog

  Admin->>Control: Register source and select scan mode
  Control->>Queue: Create scoped signed discovery job
  Agent->>Queue: Poll using outbound mTLS
  Queue-->>Agent: Signed job + expiry + permissions
  Agent->>Agent: Verify signature, scope and policy
  Agent->>Source: Read approved metadata locally
  Source-->>Agent: Schema and metadata
  Agent->>Agent: Classify locally and minimise
  Agent->>Control: Send approved metadata + scan evidence
  Control->>Catalog: Update inventory and lineage
  Catalog-->>Control: Coverage and confidence status
  Control-->>Admin: Scan result, gaps and review tasks
```

## 7.3 Consent withdrawal

1.  Data Principal authenticates and selects the relevant purpose.
2.  Platform verifies the request and records the withdrawal event.
3.  Policy service marks the relevant consent as withdrawn.
4.  Event bus creates propagation tasks for each mapped system and
    processor.
5.  Each connector receives a signed, purpose-limited job.
6.  Source systems stop the consent-dependent processing as applicable.
7.  Each connector returns success/failure evidence.
8.  Failed destinations enter retry and human escalation.
9.  The Data Principal receives a status update.
10. Audit record preserves the request, decision, propagation and
    exceptions.

The platform must not treat withdrawal as an instruction to erase data
that must lawfully be retained for another purpose.

## 7.4 Rights request

1.  Receive request through portal, email-assisted intake or authorised
    staff.
2.  Verify identity proportionately.
3.  Determine request type and applicable policy.
4.  Search the inventory and data lineage for relevant systems.
5.  Create source-system tasks and processor tasks.
6.  Collect only the information needed to respond.
7.  Apply correction, export, restriction or erasure after approval.
8.  Verify completion at source systems.
9.  Prepare and approve response.
10. Close case with complete evidence and exception reasons.

## 7.5 Retention and deletion

1.  Scheduler finds records/datasets approaching an applicable retention
    trigger.
2.  Retention engine checks purpose, legal hold and other-law
    exceptions.
3.  Notify the assigned owner and Data Principal where required.
4.  Owner reviews the proposed action.
5.  Dual approval for destructive operations.
6.  Signed connector job performs the approved action.
7.  Connector verifies result and returns evidence.
8.  Backup lifecycle and processor confirmations are tracked separately.
9.  Case closes only when all required destinations are resolved or an
    exception is approved.

## 7.6 Breach response

1.  Incident is received from SIEM, cloud monitoring or staff.
2.  Security team records awareness time and affected environment.
3.  Incident response playbook starts; preserve evidence.
4.  Identify whether personal data is involved and estimate scope.
5.  Contain access, revoke credentials and remediate.
6.  Privacy/legal officer assesses notification requirements.
7.  System calculates relevant target deadlines and tracks updates.
8.  Authorised officer approves affected-person communication and Board
    intimation.
9.  Record delivery evidence and any Board-approved extension.
10. Complete root-cause analysis and control improvements.

------------------------------------------------------------------------

# 8. Security architecture and mandatory engineering controls

## 8.1 Identity and access

-   OIDC/SAML SSO.
-   MFA for all privileged users and sensitive operations.
-   RBAC + ABAC.
-   Tenant isolation in every service and data access path.
-   Short-lived access tokens and refresh-token rotation.
-   Service-to-service identity and mTLS.
-   Just-in-time admin access with reason and expiry.
-   Dual control for destructive actions and sensitive exports.
-   Break-glass account with offline protection, alerting and review.
-   Immediate user/session/connector revocation.
-   Periodic access certification.

## 8.2 Data protection

-   TLS 1.2+ in transit; prefer TLS 1.3 where supported.
-   Strong encryption at rest using managed KMS/HSM-backed keys.
-   Separate keys by tenant or deployment boundary where feasible.
-   Field-level encryption for especially sensitive metadata.
-   Tokenisation/pseudonymisation where identifiers are needed for
    correlation.
-   Masking in logs, analytics, support tools and exports.
-   No personal data in URLs, telemetry labels or exception messages.
-   Data minimisation for support bundles.
-   Key rotation, revocation and recovery testing.
-   Encrypted backups with access separation.

## 8.3 Application and API security

-   Secure SDLC and threat modelling.
-   OWASP ASVS 5.0 verification baseline.
-   OWASP API Security Top 10 threat coverage.
-   Input validation and output encoding.
-   CSRF protection where cookie sessions are used.
-   Rate limiting, quotas and abuse detection.
-   Object-level and function-level authorisation on every API.
-   Idempotency keys for retryable actions.
-   Signed webhooks and replay protection.
-   API versioning and deprecation policy.
-   Dependency, container and secret scanning.
-   SAST, DAST, SCA and penetration testing.
-   Secure error handling without secrets or PII leakage.

## 8.4 Audit and evidence integrity

Each security/privacy event should include:

-   Event ID.
-   Tenant and legal entity.
-   Actor or service identity.
-   Action and target.
-   Timestamp in UTC.
-   Source IP/device context where lawful and necessary.
-   Policy decision and reason.
-   Correlation ID and workflow/job ID.
-   Before/after state reference or cryptographic digest, not
    unnecessary raw data.
-   Result, error code and approval chain.

Use append-only storage or tamper-evident chained records, restricted
deletion, immutable retention where appropriate and independent backup.
Hash chaining is tamper-evidence, not proof that the original event was
truthful. Synchronise time sources and monitor clock drift.

## 8.5 Infrastructure security

-   Separate production, staging and development accounts/projects.
-   Private subnets for databases and internal services.
-   WAF and DDoS protection at public edge.
-   Network segmentation and egress controls.
-   Private endpoints for cloud data services where supported.
-   Hardened container images and non-root workloads.
-   Kubernetes network policies if Kubernetes is used.
-   Infrastructure as code and policy checks.
-   Centralised secrets management.
-   Patch and vulnerability SLAs.
-   Endpoint detection and SIEM integration.
-   Backup isolation and ransomware recovery tests.
-   Disaster recovery exercises.

## 8.6 Secure connector design

-   Read-only permissions as default.
-   Customer-hosted execution.
-   Outbound-only connectivity.
-   Signed commands and binaries.
-   Short-lived certificates and automatic rotation.
-   Source allowlists and query limits.
-   No arbitrary shell or unrestricted SQL.
-   Explicit action scopes and approvals.
-   Local PII redaction.
-   Local queue encryption.
-   Agent health and tamper alerts.
-   Revocation and remote disable capability.
-   Independent security review of each adapter.

## 8.7 Security testing plan

  -----------------------------------------------------------------------
  Test                                Frequency / release gate
  ----------------------------------- -----------------------------------
  Unit and integration tests          Every pull request

  SAST, SCA, secret scan              Every pull request/build

  Container and IaC scan              Every build/deployment

  API authorisation tests             Every release

  Tenant-isolation tests              Every release

  Connector permission tests          Every connector release

  DAST                                Staging release and scheduled

  External penetration test           Before production and at least
                                      annually / risk-based

  Restore and DR test                 Quarterly or customer-approved
                                      cadence

  Incident tabletop                   At least twice yearly / risk-based

  Access review                       Quarterly or customer policy

  Key rotation and recovery test      Scheduled and after major changes
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 9. Recommended technology stack

The stack below is a pragmatic recommendation, not a mandatory
requirement. Prefer technologies the team can operate securely and
consistently.

  -----------------------------------------------------------------------
  Layer                   Recommended option      Reason
  ----------------------- ----------------------- -----------------------
  Admin frontend          Next.js + TypeScript    Mature React ecosystem
                                                  and typed UI

  Data Principal portal   Next.js, separate       Public-facing portal
                          route/app boundary      with stricter isolation

  Backend                 NestJS + TypeScript     Clear modules,
                          modular monolith        validation, API
                          initially               structure

  Connector agent         Go                      Portable static
                                                  binaries, concurrency
                                                  and system integration

  Primary database        PostgreSQL              Relational integrity,
                                                  JSONB and row-level
                                                  security support

  Cache / locks           Redis                   Short-lived cache,
                                                  distributed locks and
                                                  rate limiting

  Async jobs              RabbitMQ initially;     Avoid unnecessary
                          Kafka only if event     operational complexity
                          volume/streaming        
                          justifies it            

  Object storage          S3-compatible encrypted Portable evidence
                          storage                 storage

  Search                  PostgreSQL full-text    Avoid premature extra
                          initially; OpenSearch   infrastructure
                          when scale requires     

  Identity                Keycloak or customer    OIDC/SAML, MFA and
                          IdP integration         federation

  Policy engine           Open Policy Agent (OPA) Testable policy-as-code
                          or equivalent           

  Secrets / keys          Vault + cloud KMS / HSM Secret lifecycle and
                                                  key separation

  Containers              Docker                  Portable packaging

  Orchestration           Kubernetes for          Deployment flexibility
                          enterprise scale;       
                          Compose for development 

  Observability           OpenTelemetry +         Metrics, traces and
                          Prometheus + Grafana +  logs
                          Loki/central SIEM       

  CI/CD                   GitHub Actions or       Automated quality and
                          equivalent              security gates

  IaC                     Terraform / OpenTofu    Repeatable multi-cloud
                                                  infrastructure
  -----------------------------------------------------------------------

### Architecture decision: modular monolith first

Do not start with 15 microservices. Begin with a modular backend with
clear domain boundaries, independent job workers and a separately
deployable connector agent. Split services only when scaling, isolation,
team ownership or availability requirements justify it.

Suggested backend modules:

-   identity
-   tenancy
-   organisation
-   inventory
-   classification
-   processing-activities
-   purposes
-   notices
-   consent
-   rights
-   grievances
-   processors
-   retention
-   legal-holds
-   incidents
-   assessments
-   policies
-   connectors
-   workflows
-   audit
-   reporting
-   notifications

------------------------------------------------------------------------

# 10. Data model --- initial entity catalogue

Use UUID primary keys, tenant scoping, UTC timestamps, soft deletion
only where appropriate, and explicit retention for each table.

  -----------------------------------------------------------------------
  Entity                              Purpose / key fields
  ----------------------------------- -----------------------------------
  tenants                             Tenant ID, name, deployment model,
                                      status

  legal_entities                      Tenant, legal name, jurisdiction,
                                      parent

  users                               Identity subject, tenant, status

  roles / permissions                 Role definitions and scoped
                                      permissions

  business_units                      Department and ownership structure

  systems                             Source system, environment, region,
                                      owner

  connectors                          Agent identity, version, health,
                                      capabilities

  connector_jobs                      Signed job, scope, expiry, result

  datasets                            Source dataset, schema, owner,
                                      classification

  data_elements                       Field metadata, category,
                                      confidence

  data_flows                          Source, destination, transfer,
                                      purpose

  processing_activities               Activity, role, owner, purpose,
                                      status

  purposes                            Purpose statement, category,
                                      approval

  lawful_bases                        Basis type, justification,
                                      applicable dates

  notices                             Notice content, language, version,
                                      status

  notice_deliveries                   Subject reference, channel,
                                      timestamp, notice version

  consent_receipts                    Subject token, purpose, notice,
                                      choice, proof

  consent_events                      Grant, withdrawal, update, channel
                                      and time

  rights_requests                     Request type, subject reference,
                                      status, due date

  rights_tasks                        System/processor task, owner,
                                      result

  grievances                          Case, officer, escalation,
                                      resolution

  nominees                            Subject reference, nominee details,
                                      verification state

  processors                          Vendor, role, contact, risk

  subprocessors                       Processor relationship and scope

  contracts                           DPA, version, expiry, clauses

  retention_policies                  Purpose/category/system, period,
                                      trigger

  legal_holds                         Scope, reason, approver, review
                                      date

  deletion_jobs                       Target, action, approvals, result

  incidents                           Awareness time, severity, scope,
                                      status

  breach_notifications                Recipient group, approval, dispatch
                                      evidence

  assessments                         DPIA/risk assessment, version,
                                      findings

  risks                               Risk, owner, likelihood, impact,
                                      mitigation

  policies                            Policy code, version, effective
                                      dates

  policy_decisions                    Subject, resource, action, outcome,
                                      reason

  approvals                           Request, approver, decision,
                                      timestamp

  audit_events                        Actor, action, target, correlation
                                      ID, digest

  evidence_items                      Evidence reference, source, hash,
                                      retention
  -----------------------------------------------------------------------

### Data model rules

-   Use a tenant ID on every tenant-owned row.
-   Enforce PostgreSQL Row-Level Security as defence in depth, not as
    the only tenant boundary.
-   Do not use email or phone as the universal subject identifier.
-   Use a tenant-scoped opaque subject reference and keep identity
    mapping in a restricted service.
-   Avoid storing raw personal data in audit events.
-   Use explicit status enums and state-transition validation.
-   Store legal basis and policy versions used at the time of the event.
-   Keep consent history append-only; represent withdrawal as a new
    event.
-   Preserve provenance for imported or inferred inventory records.
-   Store timestamps in UTC and display local time only at the UI
    boundary.

------------------------------------------------------------------------

# 11. API design

Use REST/JSON initially, OpenAPI documentation, versioned routes and
strict schema validation.

Example route groups:

``` text
/api/v1/tenants
/api/v1/organisations
/api/v1/users
/api/v1/systems
/api/v1/connectors
/api/v1/discovery/jobs
/api/v1/inventory/datasets
/api/v1/inventory/data-elements
/api/v1/processing-activities
/api/v1/purposes
/api/v1/lawful-bases
/api/v1/notices
/api/v1/consents
/api/v1/consents/{id}/withdraw
/api/v1/rights-requests
/api/v1/grievances
/api/v1/processors
/api/v1/retention-policies
/api/v1/legal-holds
/api/v1/deletion-jobs
/api/v1/incidents
/api/v1/assessments
/api/v1/audit-events
/api/v1/evidence
/api/v1/reports
```

API requirements:

-   Authenticate every non-public endpoint.
-   Authorise every object and action at tenant and record level.
-   Use pagination and filtering; do not return unbounded datasets.
-   Use idempotency keys for create/execute operations.
-   Use optimistic concurrency for approvals and policy edits.
-   Rate-limit public rights and consent endpoints.
-   Sign outbound webhooks and verify inbound signatures.
-   Keep secrets and personal data out of query strings.
-   Maintain audit events for sensitive reads, exports and writes.
-   Return stable error codes and correlation IDs.
-   Provide a documented API lifecycle and version policy.

------------------------------------------------------------------------

# 12. Workflow state machines

## 12.1 Rights request

``` text
RECEIVED
  -> IDENTITY_CHECK_PENDING
  -> VERIFIED
  -> TRIAGE
  -> SOURCE_SEARCH
  -> OWNER_REVIEW
  -> ACTION_PENDING_APPROVAL
  -> EXECUTING
  -> VERIFYING
  -> RESPONSE_PENDING_APPROVAL
  -> RESPONDED
  -> CLOSED

Exception states:
NEED_MORE_INFORMATION
IDENTITY_FAILED
PARTIALLY_COMPLETED
REJECTED_WITH_REASON
ON_HOLD_LEGAL_REVIEW
ESCALATED
```

## 12.2 Deletion job

``` text
DRAFT
 -> IMPACT_CHECK
 -> LEGAL_HOLD_CHECK
 -> OWNER_APPROVAL
 -> PRIVACY_APPROVAL
 -> QUEUED
 -> EXECUTING
 -> VERIFYING
 -> COMPLETED

Exception states:
BLOCKED_BY_LEGAL_HOLD
BLOCKED_BY_RETENTION
PARTIAL_FAILURE
RETRY_PENDING
MANUAL_REVIEW
CANCELLED
```

## 12.3 Consent propagation

``` text
WITHDRAWAL_RECEIVED
 -> CONSENT_STATE_UPDATED
 -> DESTINATIONS_RESOLVED
 -> JOBS_CREATED
 -> PROPAGATING
 -> VERIFYING
 -> COMPLETED

Exception states:
DESTINATION_UNAVAILABLE
PROCESSOR_ESCALATION
RETRY_PENDING
MANUAL_CONFIRMATION
```

Every transition must have a timestamp, actor/service, reason and
correlation ID.

------------------------------------------------------------------------

# 13. Repository structure

Recommended monorepo:

``` text
global-minds-dpdp/
├── apps/
│   ├── admin-web/                 # Privacy/admin console
│   ├── principal-portal/          # Data Principal portal
│   ├── vendor-portal/             # Processor portal
│   └── api/                       # NestJS modular backend
├── services/
│   ├── worker/                    # Async workflows and scheduled jobs
│   ├── connector-control/         # Agent registration and job dispatch
│   └── notification-service/       # Email/SMS/webhook adapters
├── agents/
│   └── connector-agent/           # Go agent
├── packages/
│   ├── contracts/                 # Shared API/event schemas
│   ├── policy/                    # OPA policies and tests
│   ├── ui/                        # Shared UI components
│   ├── config/                    # Typed configuration
│   └── security/                  # Shared security helpers
├── connectors/
│   ├── postgres/
│   ├── mysql/
│   ├── sqlserver/
│   ├── aws/
│   ├── azure/
│   ├── gcp/
│   ├── s3/
│   ├── azure-blob/
│   ├── gcs/
│   └── saas/
├── infra/
│   ├── docker/
│   ├── kubernetes/
│   ├── terraform/
│   ├── on-prem/
│   └── observability/
├── database/
│   ├── migrations/
│   ├── seeds/
│   └── policies/
├── docs/
│   ├── architecture/
│   ├── adr/
│   ├── threat-model/
│   ├── runbooks/
│   ├── api/
│   └── compliance-mapping/
├── tests/
│   ├── integration/
│   ├── e2e/
│   ├── security/
│   ├── tenant-isolation/
│   └── connector-contract/
├── .github/workflows/
├── docker-compose.yml
├── Makefile
├── README.md
└── SECURITY.md
```

------------------------------------------------------------------------

# 14. Implementation roadmap

## Phase 0 --- Discovery and design (2--3 weeks)

Deliverables: - Confirm customer personas and deployment models. - Map
Act/Rules requirements to product controls with counsel. - Define data
classification taxonomy. - Confirm first source systems and cloud
providers. - Threat model and data-flow diagrams. - Architecture
Decision Records. - Tenant isolation and connector security design. -
Product requirements and acceptance criteria.

Exit criteria: - Signed-off scope. - Legal-control matrix reviewed. -
Threat model reviewed. - Connector permission model approved.

## Phase 1 --- Secure platform foundation (3--5 weeks)

Build: - Tenant and organisation model. - SSO/OIDC, MFA, RBAC/ABAC. -
Admin console shell. - PostgreSQL schema and migrations. - Audit event
service. - Secrets/KMS integration. - CI/CD security checks. -
Observability and environment separation.

Exit criteria: - Tenant isolation tests pass. - Privileged access is
protected. - No secrets in repository or logs. - Backup/restore tested.

## Phase 2 --- Connector and inventory MVP (4--6 weeks)

Build: - Agent registration and certificate lifecycle. - Outbound
mTLS. - Signed job protocol. - PostgreSQL and MySQL read-only
connectors. - AWS/Azure/GCP resource inventory adapters. - Metadata
discovery and local classification. - Inventory, ownership and scan
coverage UI.

Exit criteria: - Agent works on-prem and in one cloud environment. -
Connector permissions are read-only. - Raw PII is not sent to control
plane in default scan mode. - Job signature, replay and revocation tests
pass.

## Phase 3 --- Governance and consent (4--6 weeks)

Build: - Processing activity register. - Purpose and lawful-basis
registry. - Notice versioning and delivery evidence. - Consent receipt
and withdrawal ledger. - Processor register and contract records. -
Policy engine and integration APIs.

Exit criteria: - Consent is purpose-specific and versioned. - Withdrawal
propagation is traceable. - Policy changes are approved and audited.

## Phase 4 --- Rights and retention workflows (4--6 weeks)

Build: - Data Principal portal. - Identity verification. -
Access/correction/erasure/grievance/nomination cases. - Source search
and processor tasks. - Retention policy engine. - Legal hold and
deletion approval. - Connector remediation with verification.

Exit criteria: - End-to-end rights request tested across at least two
source systems. - Destructive actions require approval. - Legal holds
block deletion. - Partial failures are visible and recoverable.

## Phase 5 --- Incident, assessment and reporting (3--5 weeks)

Build: - Incident intake and breach workflow. - Notification preparation
and approval. - DPIA/risk assessment. - SDF-ready configurable
workflows. - Executive dashboards and evidence exports. - SIEM
integration.

Exit criteria: - Breach tabletop completed. - Notification evidence
export tested. - Dashboard shows gaps and scan limitations honestly.

## Phase 6 --- Enterprise hardening and rollout (4--8 weeks)

Build: - Dedicated and on-prem deployment packaging. - Kubernetes/Helm
and infrastructure as code. - HA/DR and backup isolation. - External
penetration test. - Performance and resilience tests. - Connector
compatibility certification. - Customer onboarding playbooks and support
runbooks.

Exit criteria: - Security review findings remediated or formally
accepted. - Restore and disaster recovery test passes. - Production
operational ownership assigned. - Customer legal/privacy sign-off
completed.

**Indicative total:** 20--33 weeks for a production-capable platform,
depending on team size, source-system scope, deployment requirements and
integration complexity. A narrowly scoped MVP can be delivered sooner,
but should not be marketed as a complete DPDP platform.

------------------------------------------------------------------------

# 15. MVP: what to build first

Avoid attempting every feature and every cloud connector in the first
release.

## MVP must-have

1.  Multi-tenant organisation and user management.
2.  SSO/MFA and scoped roles.
3.  PostgreSQL and MySQL read-only connector.
4.  One cloud inventory connector (choose AWS, Azure or GCP based on
    first customer).
5.  Data inventory and metadata classification.
6.  Processing activity register.
7.  Purpose and lawful-basis mapping.
8.  Notice versioning.
9.  Consent ledger and withdrawal case.
10. Rights request and grievance workflow.
11. Retention register and legal hold.
12. Incident register and breach workflow.
13. Audit trail and evidence export.
14. Basic dashboard showing coverage, missing controls and overdue
    tasks.

## Defer until validated

-   All SaaS integrations.
-   Full automatic deletion across every source.
-   Advanced data lineage across complex ETL.
-   AI-driven legal interpretation.
-   Autonomous remediation.
-   Statutory Consent Manager operation.
-   Complex cross-border transfer automation.
-   Large-scale event streaming if a job queue is sufficient.

AI may assist classification and summarisation, but it must not make
final legal-basis decisions, approve erasure, determine breach
notification obligations or send legal notices autonomously.

------------------------------------------------------------------------

# 16. Non-functional requirements

  -----------------------------------------------------------------------
  Area                                Initial target (confirm with
                                      customer)
  ----------------------------------- -----------------------------------
  Availability                        99.9% monthly for SaaS control
                                      plane; higher tiers by contract

  Recovery Point Objective            15 minutes for operational metadata
                                      where architecture supports it

  Recovery Time Objective             4 hours initial target

  API latency                         p95 \< 500 ms for ordinary metadata
                                      APIs, excluding long-running jobs

  Scale                               Start at 10 tenants / 100
                                      connectors; load-test before higher
                                      commitments

  Connector operation                 Rate-limited, resumable and safe
                                      under intermittent connectivity

  Audit                               Every sensitive action traceable to
                                      actor/service and correlation ID

  Accessibility                       WCAG 2.2 AA target for
                                      public-facing portal

  Internationalisation                English initially; architecture
                                      supports additional Indian
                                      languages

  Observability                       Metrics, traces, structured logs
                                      and alerting

  Portability                         Docker-based services; avoid
                                      provider-specific assumptions in
                                      core domain

  Data minimisation                   No raw personal data in central
                                      inventory by default
  -----------------------------------------------------------------------

These are proposed engineering targets, not legal thresholds or
guaranteed service commitments.

------------------------------------------------------------------------

# 17. Operational runbooks required before production

Create and test runbooks for:

-   Tenant onboarding and offboarding.
-   Connector installation, upgrade, rotation and revocation.
-   Lost connector certificate.
-   Cloud credential compromise.
-   Suspected personal-data breach.
-   Rights request escalation.
-   Deletion failure and partial propagation.
-   Legal hold creation and release.
-   KMS/HSM outage and key recovery.
-   Database restore and point-in-time recovery.
-   Object-store recovery.
-   Queue backlog and dead-letter handling.
-   Tenant isolation incident.
-   Privileged account compromise.
-   Vulnerability response and emergency patching.
-   Customer data export and secure support access.
-   Platform-wide outage and disaster recovery.

Support personnel should not have standing access to customer data. Use
time-bound, customer-approved support access with full audit.

------------------------------------------------------------------------

# 18. Acceptance criteria / definition of done

A feature is not complete until:

-   Tenant and object-level authorisation tests pass.
-   Threat model and abuse cases are reviewed.
-   Personal data is minimised in logs and telemetry.
-   Audit events are emitted for sensitive actions.
-   Failure and retry behaviour is tested.
-   Data retention for the feature is documented.
-   Accessibility and input validation are tested.
-   API and operational documentation are updated.
-   Security scans pass or findings are formally accepted.
-   User-facing status distinguishes completed, failed, partial and
    not-scanned states.

Platform release gate: - No critical/high unresolved security issue
without documented risk acceptance. - No cross-tenant data leakage in
automated tests. - Backup restore has been demonstrated. - Connector
revocation works. - Destructive actions have approval and
verification. - Breach and rights workflows have completed tabletop
tests.

------------------------------------------------------------------------

# 19. Key risks and mitigations

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Product claims legal compliance     Clear product disclaimer,
  automatically                       legal-control mapping and customer
                                      sign-off

  Raw PII centralised unnecessarily   Metadata-first design, local
                                      classification and minimisation

  Cross-tenant data leakage           Tenant-scoped queries, RLS,
                                      authorisation tests and isolated
                                      storage

  Connector compromise                Outbound-only mTLS, signed jobs,
                                      read-only default, revocation

  Destructive action error            Dual approval, legal-hold checks,
                                      dry run and verification

  Stale inventory                     Scan freshness indicators,
                                      scheduled scans and owner review

  Incorrect classification            Confidence scores, human review and
                                      feedback

  Incorrect legal interpretation      Versioned legal registry and
                                      counsel review

  Vendor API changes                  Adapter contract tests, version
                                      matrix and graceful failure

  Cloud outage                        Queue persistence, retries and
                                      source-local operation

  False compliance score              Show coverage, evidence quality and
                                      unresolved gaps separately

  AI hallucination                    AI suggestions only; human approval
                                      for legal/security decisions
  -----------------------------------------------------------------------

------------------------------------------------------------------------

# 20. Decisions required before development starts

The product owner and technical lead should confirm:

1.  Is the first customer deployment SaaS, dedicated cloud, hybrid or
    fully on-premises?
2.  Which cloud should be the first supported provider: AWS, Azure or
    GCP?
3.  Which databases and business systems are in the first integration
    scope?
4.  Is the customer a Data Fiduciary, Data Processor, or both for
    different workflows?
5.  Does the first release need a Data Principal public portal?
6.  What are the customer's identity provider and MFA requirements?
7.  What data may the connector inspect, and which scan modes are
    approved?
8.  Who owns legal-control interpretation and customer legal sign-off?
9.  What are the required availability, RPO, RTO and support
    commitments?
10. Is this a multi-tenant commercial product or a dedicated
    government/enterprise deployment?

Do not make these assumptions silently. Record decisions in `docs/adr/`
with owner, date, rationale and consequences.

------------------------------------------------------------------------

# 21. First engineering sprint breakdown

  -----------------------------------------------------------------------
  Workstream              Tasks                   Owner role
  ----------------------- ----------------------- -----------------------
  Architecture            C4 diagrams, threat     Solution architect
                          model, ADRs, trust      
                          boundaries              

  Backend foundation      Tenant model, auth      Backend lead
                          middleware, migrations, 
                          audit schema            

  Frontend                Admin shell, tenant     Frontend lead
                          switcher, role-aware    
                          navigation              

  Connector               Go agent skeleton,      Connector engineer
                          mTLS, registration and  
                          health heartbeat        

  Data inventory          Source registry,        Backend + data engineer
                          dataset/field schema,   
                          scan status             

  Security                Secrets, CI scanning,   Security engineer
                          tenant isolation tests, 
                          secure defaults         

  DevOps                  Docker Compose, CI/CD,  DevOps engineer
                          environments,           
                          observability           

  Compliance              Legal-control catalogue Privacy/legal owner
                          and requirements        
                          traceability            
  -----------------------------------------------------------------------

**Sprint 1 demo:** an admin creates a tenant, configures a source,
registers a connector, the connector establishes outbound mTLS, runs a
read-only PostgreSQL metadata scan, and the inventory appears in the
correct tenant with an auditable scan record.

------------------------------------------------------------------------

# 22. Recommended architecture decisions (ADRs)

Create and approve these before major implementation:

-   ADR-001: Modular monolith vs microservices.
-   ADR-002: Tenant isolation and database strategy.
-   ADR-003: Metadata-first connector data policy.
-   ADR-004: Connector agent language and update mechanism.
-   ADR-005: Identity federation and privileged access.
-   ADR-006: Policy engine and policy distribution.
-   ADR-007: Audit immutability and evidence retention.
-   ADR-008: Multi-cloud abstraction and provider adapters.
-   ADR-009: Encryption key ownership and customer-managed keys.
-   ADR-010: Workflow orchestration and retry model.
-   ADR-011: On-premises deployment and offline behaviour.
-   ADR-012: Legal-control versioning and effective dates.

------------------------------------------------------------------------

# 23. Official and technical references

Use primary sources and re-check them before each regulatory release:

1.  **Digital Personal Data Protection Act, 2023** --- India Code,
    Government of India.
2.  **Digital Personal Data Protection Rules, 2025** --- Gazette of
    India, 13 November 2025.
3.  **MeitY DPDP Rules and enforcement timeline** --- Ministry of
    Electronics and Information Technology.
4.  **NIST SP 800-207** --- Zero Trust Architecture.
5.  **NIST SP 800-207A** --- Zero Trust access control for cloud-native
    applications in multi-cloud environments.
6.  **NIST SP 1800-35** --- Implementing a Zero Trust Architecture.
7.  **OWASP ASVS 5.0** --- Application Security Verification Standard.
8.  **OWASP API Security Top 10 (2023)** --- API security risks.

The legal-control catalogue should track source document, section/rule,
applicability, commencement date, interpretation owner, implementation
control, evidence and last legal review.

------------------------------------------------------------------------

# 24. Final recommendation

Build the platform around a **central privacy control plane +
customer-controlled connector plane + policy/evidence layer**.

The most important architectural differentiator should be secure,
low-exposure access to data across on-premises, AWS, Azure and GCP
without copying all personal data into one central database. Make the
connector read-only by default, make every action policy-scoped and
auditable, and require human approval for destructive or legally
consequential operations.

Start with the secure platform foundation, PostgreSQL/MySQL discovery,
one cloud adapter, processing activity register, purpose/lawful-basis
mapping, consent evidence, rights workflows and audit. Expand to
automated remediation, more SaaS connectors and advanced analytics only
after the trust boundaries and core workflows are proven.

**Definition of success:** the customer can answer, with evidence: what
personal data is processed, where it is, why it is processed, who can
access it, which processors receive it, how long it is retained, how an
individual's request is handled, and what happened when a security
incident occurred.
