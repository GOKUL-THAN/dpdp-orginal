# MODULE 12 – DATA PRINCIPAL RIGHTS MANAGEMENT

## Overview

This module implements a self-service Data Principal portal for exercising rights, with a complete workflow engine for request handling.

## Data Principal Rights

### The 7 Core Rights (per DPDP Act)

| Right | Description | Scope |
|-------|-------------|-------|
| **Right to Access** | Obtain confirmation on processing and access personal data | All Data Principals |
| **Right to Correction** | Correct incomplete or inaccurate personal data | All Data Principals |
| **Right to Erasure** | Erase personal data where applicable | All Data Principals (with exceptions) |
| **Right to Grievance** | File grievances about data processing | All Data Principals |
| **Right to Nomination** | Nominate nominee on death | Data Principals with nominee |
| **Right to Updating** | Update personal data with current information | All Data Principals |
| **Right to Object** | Object to processing in certain circumstances | All Data Principals |

### Request Types and Workflows

#### 1. Access Request

**Workflow**:
1. **Receive** - Data Principal submits access request via portal
2. **Verify** - Identity verification of Data Principal
3. **Validate** - Request validated against criteria
4. **Identify Relevant Systems** - Connected systems containing data
5. **Assign Responsible Owners** - Data owner/system owner identified
6. **Contact Processors** - Where data processed by processors
7. **Execute Authorised Action** - Retrieve data from systems
8. **Verify Result** - Confirm data retrieved correctly
9. **Prepare Response** - Compile data in format Data Principal can use
10. **Obtain Approval** - DPO/privacy officer approves response
11. **Notify Data Principal** - Deliver response securely
12. **Close with Evidence** - Close request with audit evidence

**Timeline**: 
- Identity verification: Within 3 days
- Full response: Within 30 days (as per DPDP Rules)
- Extension possible: Up to 60 days with notification

#### 2. Correction Request

**Workflow**:
1. **Receive** - Data Principal submits correction request
2. **Verify** - Identity verification
3. **Validate** - Request validated, identify fields to correct
4. **Identify Relevant Systems** - Systems containing the data
5. **Assign Responsible Owners** - Data owner identified
6. **Contact Processors** - Processors holding the data
7. **Execute Authorised Action** - Update data in all systems
8. **Verify Result** - Confirm correction applied
9. **Prepare Response** - Notify Data Principal of correction
10. **Obtain Approval** - DPO/privacy officer approves
11. **Notify Data Principal** - Inform of correction completed
12. **Close with Evidence** - Close request with audit evidence

**Timeline**:
- Identity verification: Within 3 days
- Full response: Within 30 days
- Extension possible: Up to 60 days

#### 3. Updating Request

**Workflow**:
1. **Receive** - Data Principal submits update request
2. **Verify** - Identity verification
3. **Validate** - Request validated, identify fields to update
4. **Identify Relevant Systems** - Systems containing the data
5. **Assign Responsible Owners** - Data owner identified
6. **Contact Processors** - Processors holding the data
7. **Execute Authorised Action** - Update data in all systems
8. **Verify Result** - Confirm update applied
9. **Prepare Response** - Notify Data Principal of update
10. **Obtain Approval** - DPO/privacy officer approves
11. **Notify Data Principal** - Inform of update completed
12. **Close with Evidence** - Close request with audit evidence

#### 4. Erasure Request (Right to be Forgotten)

**Workflow**:
1. **Receive** - Data Principal submits erasure request
2. **Verify** - Identity verification
3. **Validate** - Request validated against applicability criteria
4. **Check Retention** - Verify no legal retention obligations apply
5. **Check Legal Hold** - Verify no legal hold prevents erasure
6. **Obtain Approval** - Dual approval (DPO + Legal Officer)
7. **Identify Relevant Systems** - All systems containing the data
8. **Contact Processors** - All processors holding the data
9. **Execute Authorised Action** - Erase/mask data in all systems
10. **Verify Result** - Confirm erasure completed
11. **Prepare Response** - Notify Data Principal
12. **Close with Evidence** - Close request with audit evidence

**Critical Checks Before Erasure**:
- ✅ Legal retention period - Has data reached retention limit?
- ✅ Legal hold - Is data under legal hold?
- ✅ Ongoing proceedings - Is data involved in litigation?
- ✅ Contractual obligations - Are there contractual retention requirements?
- ✅ Processor obligations - Have processors confirmed deletion?
- ✅ Backup status - Are there backups containing the data?

**Timeline**:
- Identity verification: Within 3 days
- Full evaluation: Within 10 days
- Response: Within 40 days (longer than other rights due to complexity)
- Extension possible: Up to 60 days with notification

#### 5. Grievance Filing

**Workflow**:
1. **Receive** - Data Principal submits grievance
2. **Verify** - Identity verification (optional, based on severity)
3. **Validate** - Grievance validated, category assigned
4. **Assign Responsible Owners** - Grievance officer identified
5. **Contact Processors** - Where relevant data is held
6. **Execute Authorised Action** - Investigate and respond
7. **Verify Result** - Confirm investigation completed
8. **Prepare Response** - Response to Data Principal
9. **Escalation** - If not resolved within SLA
10. **Close with Evidence** - Close grievance with evidence

**Grievance Categories**:
- Unwanted processing
- Excessive data collection
- Poor data quality
- Inadequate security
- Consent issues
- Cross-border transfer concerns
- Retention policy concerns
- Processing purpose disputes
- Notice deficiencies
- Other (custom categories)

**SLA**: Initial response within 5 days, resolution within 30 days

#### 6. Nomination

**Workflow**:
1. **Receive** - Data Principal submits nomination
2. **Verify** - Identity verification of Data Principal
3. **Validate** - Nominee information validated
4. **Store Nomination** - Record nominee in data principal profile
5. **Notify Data Principal** - Confirmation sent
6. **Close with Evidence** - Close nomination request

**Nominee Information**:
- Nominee name
- Relationship to Data Principal
- Contact information
- Nominee's capacity (minor/adult)
- Guardian information (if nominee is minor)
- Nomination effective date

**Important**: Nomination applies when Data Principal deceases. Nominee can exercise rights on behalf of the deceased Data Principal's estate.

#### 7. Right to Object

**Workflow**:
1. **Receive** - Data Principal submits objection
2. **Verify** - Identity verification
3. **Validate** - Objection validated, circumstances documented
4. **Purpose Evaluation** - Evaluate legitimate interest vs. Data Principal rights
5. **DPO Review** - Data Protection Officer reviews objection
6. **Legal Review** - Legal officer assesses if objection must be upheld
7. **Execute Authorised Action** - Stop, modify, or continue processing based on decision
8. **Verify Result** - Confirm processing modified/stopped
9. **Prepare Response** - Notify Data Principal of decision
10. **Obtain Approval** - Decision approved (DPO/Legal)
11. **Notify Data Principal** - Inform of decision and rights
12. **Close with Evidence** - Close objection with evidence

**Grounds for Objection**:
- Processing beyond original purpose
- Inconsent-based processing continuing
- Legitimate interest overriding Data Principal rights
- Unwanted direct marketing
- Processing causing unwarranted harm
- Processing in violation of DPDP Act

---

## Self-Service Portal Features

### Portal Dashboard

| Feature | Description |
|---------|-------------|
| **Request Status** | Track all requests (pending, in-progress, completed, closed) |
| **Request History** | Full history of all submitted requests |
| **Identity Profile** | Manage verified identity information |
| **Nominee Management** | Add/edit nominee information |
| **Consent View** | View active consents and withdrawal history |
| **Document Submission** | Upload supporting documents |
| **Response Download** | Download previous responses |
| **Escalation Status** | View escalation status if applicable |

### Document Submission

- **Supported formats**: PDF, JPEG, PNG, DOCX
- **Maximum file size**: 10MB per document
- **Multiple documents** allowed per request
- **Document indexing** - Auto-extract key information
- **Audit trail** - All document uploads logged
- **Secure transmission** - Encrypted upload channel

### Status Updates

Real-time status tracking with notifications:

| Status | Description | Notification |
|--------|-------------|--------------|
| **Received** | Request received in system | In-app notification |
| **Under Verification** | Identity being verified | Email/SMS notification |
| **In Progress** | Request being processed | In-app notification |
| **Awaiting Approval** | Waiting for DPO/legal approval | Email notification |
| **Response Prepared** | Response ready for review | In-app notification |
| **Completed** | Request closed | Email notification |
| **Escalated** | Request escalated to senior level | Email notification |

### Request Tracking

Each request tracked with:

- **Request ID** - Unique identifier
- **Initiator** - Data Principal ID
- **Request Type** - Access, correction, erasure, etc.
- **Current State** - Lifecycle stage
- **Created Timestamp** - When submitted
- **Updated Timestamp** - Last state change
- **Responsible Owner** - Assigned owner/role
- **Estimated Completion** - Expected completion date
- **Actual Completion** - When completed
- **Correlation ID** - Request trace ID
- **Evidence Reference** - Linked audit evidence

---

## Workflow Engine

### Standard Workflow for Every Request

```
1. Receive
   │
   ▼
2. Verify (Identity verification)
   │
   ▼
3. Validate (Request criteria check)
   │
   ▼
4. Identify Relevant Systems (Connected systems)
   │
   ▼
5. Assign Responsible Owners (Data owner, system owner)
   │
   ▼
6. Contact Processors (Where applicable)
   │
   ▼
7. Execute Authorised Action (Retrieve/update/erase data)
   │
   ▼
8. Verify Result (Confirm action completed)
   │
   ▼
9. Prepare Response (Compile and format response)
   │
   ▼
10. Obtain Approval (DPO/legal officer approval)
   │
   ▼
11. Notify Data Principal (Deliver response)
   │
   ▼
12. Close with Evidence (Close request, log evidence)
```

### State Machine Implementation

Each request has a current state from the following:

| State | Description | Outgoing Transitions |
|-------|-------------|---------------------|
| **RECEIVED** | Request submitted | → Verify, → Rejected (if invalid) |
| **VERIFIED** | Identity confirmed | → Validate, → Rejected (if validation fails) |
| **VALIDATED** | Request validated | → Identify Systems, → Escalated (if SLA breach) |
| **SYSTEMS_IDENTIFIED** | Relevant systems located | → Assign Owners, → Contact Processors |
| **OWNERS_ASSIGNED** | Owners assigned to request | → Contact Processors, → Execute Action |
| **PROCESSORS_CONTACTED** | Processors notified | → Execute Action, → Awaiting Response |
| **ACTION_EXECUTED** | Action (retrieve/update/erase) completed | → Verify Result, → Prepare Response |
| **RESULT_VERIFIED** | Result confirmed | → Prepare Response, → Escalate (if issue) |
| **RESPONSE_PREPARED** | Response compiled | → Notify Data Principal, → Obtain Approval |
| **APPROVED** | Approved by DPO/legal | → Notify Data Principal, → Close |
| **NOTIFIED** | Data Principal notified | → Close, → Re-open (if follow-up needed) |
| **CLOSED** | Request closed with evidence | (terminal state) |
| **REJECTED** | Request rejected (invalid, etc.) | (terminal state) |

### SLA Timers

| Request Type | Initial Response SLA | Resolution SLA | Extension |
|--------------|----------------------|----------------|-----------|
| **Access** | 3 days | 30 days | Up to 60 days |
| **Correction** | 3 days | 30 days | Up to 60 days |
| **Updating** | 3 days | 30 days | Up to 60 days |
| **Erasure** | 3 days | 40 days | Up to 60 days |
| **Grievance** | 5 days | 30 days | Up to 45 days |
| **Nomination** | 3 days | 15 days | N/A |
| **Objection** | 5 days | 30 days | Up to 60 days |

### Dead-Letter Queue

Failed requests are moved to dead-letter queue with reasons:

| Reason Category | Description | Resolution |
|-----------------|-------------|------------|
| **Identity Verification Failed** | Could not verify Data Principal | Request additional documentation, contact Data Principal |
| **Validation Failed** | Request doesn't meet criteria | Request clarification from Data Principal, reject with explanation |
| **System Access Failed** | Could not access required systems | Contact system owner, retry later, document issue |
| **Processor Contact Failed** | Could not contact processors | Retry with exponential backoff, escalate to vendor |
| **Approval Failed** | Approval not obtained within SLA | Escalate to senior management, document reason |
| **Result Verification Failed** | Could not verify action result | Retry action, investigate system issue, document |
| **Incomplete Request** | Missing required information | Request missing information from Data Principal |

### Workflow Automation

Automated steps where possible:

- **Automatic identity verification** via existing authenticated session
- **Automatic system identification** via connector integration
- **Automatic owner assignment** based on data category
- **Automatic processor identification** via processing activity register
- **Automatic status updates** based on system responses
- **Automatic notification** generation at each stage
- **SLA alerting** when approaching deadlines
- **Escalation automation** when SLA breached

### Audit Trail

Every workflow step generates an audit record:

| Field | Description |
|-------|-------------|
| **Actor** | User/role who performed the step |
| **Action** | Step performed (verify, execute, notify, etc.) |
| **Tenant** | Tenant ID |
| **Resource** | Request ID, data reference |
| **Timestamp** | When step performed (UTC) |
| **Workflow ID** | Parent workflow identifier |
| **Approval** | Who approved (if applicable) |
| **Result** | Outcome of step (success, failure) |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked audit evidence ID |

All audit records stored in append-only architecture (see Module 18).

---

## Implementation Roadmap

### Phase 5 – Rights Management

1. ✅ Data Principal portal UI
2. ✅ Identity verification workflow
3. ✅ Request submission API
4. ✅ Access request workflow
5. ✅ Correction request workflow
6. ✅ Erasure request workflow (with retention/legal hold checks)
7. ✅ Grievance filing workflow
8. ✅ Nomination workflow
9. ✅ Objection request workflow
10. ✅ Status tracking and notifications
11. ✅ Document submission
12. ✅ Request history view
13. ✅ SLA timer management
14. ✅ Dead-letter queue for failed requests
15. ✅ Workflow state machine
16. ✅ Audit trail integration
17. ✅ API endpoints for all operations
18. ✅ Tenant isolation in rights management
19. ✅ Integration with consent and retention modules

### Phase 8 – Enterprise Hardening

1. AI-assisted request categorisation and routing
2. Natural-language request understanding
3. Automatic system identification from inventory
4. Cross-request consistency checking
5. SLA breach prediction and prevention
6. Integration with connector withdrawal jobs
7. Processor notification automation
8. Compliance evidence generation
9. Multi-jurisdiction rights management
10. Real-time state synchronization across systems
11. Advanced analytics on request patterns
12. Integration with grievance resolution workflows