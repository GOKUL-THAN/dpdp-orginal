# MODULE 8 – DATA PROCESSING ACTIVITY REGISTER

## Overview

This module implements a processing activity management module that captures and tracks all data processing activities across the organisation's infrastructure.

## Processing Activity Capture

### Core Fields Captured

| Field | Description | Example |
|-------|-------------|---------|
| **Activity Name** | Name of the processing activity | Customer Profile Processing, Order Fulfilment |
| **Processing Description** | Detailed description of processing | Personal data processed for order fulfilment |
| **Business Purpose** | Why the processing occurs | To fulfil customer orders, manage billing |
| **Data Fiduciary / Data Processor Role** | Who determines purposes and means | Global Minds (Fiduciary), Analytics Vendor (Processor) |
| **Data Principal Categories** | Categories of individuals whose data is processed | All customers, employees, website visitors |
| **Personal-Data Categories** | Types of personal data involved | Name, email, phone, address |
| **Source Systems** | Systems providing the data | CRM, Website forms, HRMS |
| **Destination Systems** | Systems receiving the data | Analytics DB, Billing System, Reports |
| **Recipients** | Third parties receiving processed data | Payment gateway, Analytics vendor, Legal counsel |
| **Processors** | External parties processing data on behalf of fiduciary | Cloud provider, Analytics company, BPO vendor |
| **Applicable Lawful Basis** | Legal justification under DPDP | Consent, Contract, Legal obligation, Legitimate interest |
| **Privacy Notice** | Notice version provided to Data Principals | Notice v2.1, Version 1.0 |
| **Retention Policy** | How long personal data is kept | 7 years, until withdrawal, indefinite |
| **Data Owner** | Individual/role owning the data | Jane Smith, CTO Office |
| **Approval History** | Who approved the processing activity | DPO approval, Legal review, Super admin |
| **Review Date** | When the activity requires periodic review | 2025-01-15, Annually |

### Activity Lifecycle

```
1. Request Creation
   │
   ▼
2. Description Capture
   │
   ▼
3. Purpose Definition
   │
   ▼
4. Lawful Basis Assignment
   │
   ▼
5. System Mapping
   │
   ▼
6. Data Category Mapping
   │
   ▼
7. Recipient/Processor Assignment
   │
   ▼
8. Approval Workflow
   │
   ▼
9. Activity Registration
   │
   ▼
10. Periodic Review
    │
    ▼
11. Activity Closure/Update
```

### Lawful Basis Management

#### Available Lawful Bases (per DPDP Act)

| Lawful Basis | Description | Conditions |
|--------------|-------------|------------|
| **Consent** | Processing based on Data Principal consent | Freely given, specific, informed, unambiguous |
| **Contractual Necessity** | Processing necessary for contract | Performance of contract to which Data Principal is party |
| **Legal Obligation** | Processing required by law | Must have specific legal base |
| **Legitimate Interest** | Processing for legitimate interests | Balanced against Data Principal rights |
| **Children's Consent** | Processing involving children | Verifiable parental/guardian consent |
| **Medical Emergency** | Processing in emergency situations | Limited to emergency scope |
| **Volunteer** | Processing for charitable/voluntary purposes | Specific conditions apply |

#### Lawful Basis Assignment Workflow

1. **Activity request** creates pending lawful basis assignment
2. **Privacy officer** selects applicable lawful basis
3. **Justification** required for selected basis
4. **DPO review** for sensitive categories or children's data
5. **Legal officer** approval for legitimate interest
6. **Activity registered** with approved lawful basis
7. **Notice mapping** to selected lawful basis
8. **Consent capture** if consent is the basis

> **Important**: The system must not automatically assume that consent is always required or that any business purpose qualifies as a legitimate use. Authorised legal/privacy review is required for uncertain cases.

### Privacy Notice Mapping

Each processing activity maps to one or more privacy notices:

| Notice Version | Applicable Activities | Data Categories | Effective From | Effective To | Language |
|----------------|----------------------|-----------------|----------------|--------------|----------|
| v2.1 | Order processing, Billing | Name, email, phone | 2024-01-15 | - | English, Hindi |
| v2.0 | Customer onboarding | Name, address, Aadhaar | 2023-06-01 | 2024-01-14 | English |
| v1.0 | Historical processing | All categories | 2022-01-01 | 2023-05-31 | English |

#### Notice-to-Activity Mapping Rules

1. **Every activity** must have at least one associated notice version
2. **Notice version** must be current (not expired)
3. **Activities with consent** must link to notice with consent section
4. **Activities with legitimate interest** must link to notice with justification
5. **Changes in lawful basis** require notice version update
6. **Historical activities** retain original notice version

### Source and Destination System Mapping

#### Source Systems

Source systems provide personal data to the processing activity:

```
Source System Registration:
- System name (CRM, Website, HRMS, etc.)
- System type (Database, API, File, SaaS)
- Connection details (via connector)
- Data categories provided
- Data quality metrics
- Last data export date
- Processing agreements in place

Source System Examples:
1. CRM System (Salesforce) - Customer contact data
2. Website Forms - Customer sign-up information
3. HRMS - Employee personal data
4. Email System - Communication records
5. Payment Processor - Financial data
6. Log System - Audit trails
7. Backup System - Archived data
8. Custom Application - Proprietary data
```

#### Destination Systems

Destination systems receive or process the personal data:

```
Destination System Registration:
- System name and type
- Connection details (via connector)
- Data categories received
- Processing operations performed
- Security controls in place
- Data retention in destination
- Processor agreements in place

Destination System Examples:
1. Analytics Database - Aggregated analysis
2. Billing System - Payment processing
3. Reporting System - Business reports
4. CRM Update - Customer profile updates
5. Marketing Platform - Campaign targeting
6. Data Warehouse - Long-term storage
7. Archive System - Backup and compliance
8. API Endpoints - External system integration
```

### Processor and Subprocessor Management

#### Processor Registration

| Field | Description | Example |
|-------|-------------|---------|
| **Processor Name** | Name of the processing entity | Acme Analytics Pvt Ltd |
| **Processor Classification** | Primary/Subprocessor | Primary |
| **Data Sharing Register** | Registered data sharing instances | Customer data shared for analytics |
| **DPA Status** | Data Processing Agreement status | Signed, Pending, Expired |
| **Data Location** | Where data is processed | India, Singapore, US |
| **Cross-Border Records** | Cross-border transfer documentation | BCR, Standard Contractual Clauses |
| **Security Controls** | Measures implemented | Encryption, Access controls, Audit |
| **Contract Renewal Date** | When contract expires | 2025-01-15 |
| **Vendor Review Date** | Last/next review date | 2024-06-01 |
| **Offboarding Status** | Current offboarding state | Active, In-progress, Complete |
| **Data Deletion Confirmation** | Confirmation of deletion | Date, evidence reference |

#### Subprocessor Management

- **Primary processor** maintains subprocessor list
- **Approval required** for new subprocessors
- **Notification required** when subprocessors change
- **Contract requirements** apply to subprocessors
- **Data deletion confirmation** from subprocessors
- **Regular reviews** of subprocessor compliance

### Data Sharing Register

#### Sharing Entry Fields

| Field | Description |
|-------|-------------|
| **Sharing ID** | Unique identifier |
| **Activity ID** | Linked processing activity |
| **Recipient Type** | Processor, Subprocessor, Third party |
| **Recipient Name** | Organisation/person receiving data |
| **Recipient Location** | Country/region of recipient |
| **Data Categories** | Personal data categories shared |
| **Legal Basis** | Lawful basis for sharing |
| **DPA Reference** | Data Processing Agreement reference |
| **BCR Reference** | Binding Corporate Rules reference |
| **SCC Reference** | Standard Contractual Clauses reference |
| **Sharing Start Date** | When sharing began |
| **Sharing End Date** | When sharing ended (if applicable) |
| **Approval Status** | Approved, Pending, Rejected |
| **Review Date** | Next scheduled review |
| **Data Deletion Confirmation** | Confirmation status |

### Contract Management

#### Data Processing Agreement (DPA) Register

| Field | Description |
|-------|-------------|
| **DPA ID** | Unique identifier |
| **Parties** | Data Fiduciary, Data Processor |
| **Effective Date** | When DPA becomes effective |
| **Expiry Date** | When DPA expires |
| **Scope** | Categories of personal data covered |
| **Processing Activities** | Activities covered by DPA |
| **Data Subject Rights** | How rights are facilitated |
| **Security Obligations** | Measures processor must implement |
| **Subprocessor Clauses** | Rules for adding subprocessors |
| **Transfer Clauses** | Cross-border transfer provisions |
| **Breach Notification** | Timelines and procedures |
| **Return/Destruction** | End-of-processing data return/destruction |
| **Governing Law** | Applicable legal jurisdiction |
| **Signature Dates** | Signature timestamps |
| **Renewal Status** | Renewed, Pending, Expired |

### Security Controls Questionnaire

Security controls assessed per processor:

| Control Area | Control Details | Assessment (Yes/No/Partial) |
|--------------|-----------------|------------------------------|
| **Encryption** | Data at rest encryption | |
| **Encryption** | Data in transit encryption | |
| **Access Controls** | Role-based access | |
| **Access Controls** | MFA enforced | |
| **Monitoring** | Audit logging | |
| **Monitoring** | Intrusion detection | |
| **Backup** | Backup procedures | |
| **Backup** | Backup encryption | |
| **Incident Response** | Plan in place | |
| **Incident Response** | Testing frequency | |
| **Training** | Staff security training | |
| **Training** | Privacy training | |
| **Availability** | SLA uptime | |
| **Availability** | Disaster recovery | |

## Implementation Roadmap

### Phase 4 – Privacy Governance

1. ✅ Processing activity registration API
2. ✅ Lawful basis management system
3. ✅ Privacy notice mapping
4. ✅ Source/destination system mapping
5. ✅ Processor registration
6. ✅ Subprocessor management
7. ✅ Data sharing register
8. ✅ DPA contract management
9. ✅ Security questionnaires
10. ✅ Approval workflow engine
11. ✅ Periodic review scheduler
12. ✅ Activity versioning
13. ✅ Integration with consent and notice modules
14. ✅ API endpoints for all operations
15. ✅ Tenant isolation in activity registry
16. ✅ Audit logging of all changes

### Phase 8 – Enterprise Hardening

1. AI-assisted purpose suggestion (with human approval)
2. Automatic lawful basis recommendation (with review)
3. Cross-activity consistency checking
4. Compliance gap identification
5. Automated DPA generation (template-based)
6. Processor risk scoring
7. Automated renewal alerts
8. Subprocessor approval workflow
9. Integration with retention and erasure workflows
10. Compliance evidence generation