# MODULE 13 – RETENTION AND DATA ERASURE

## Overview

This module implements an advanced data lifecycle management engine that handles retention policies, legal holds, and deletion orchestration with dual approval for destructive actions.

## Retention Policies

### Retention Schedule Management

| Policy ID | Name | Description | Applies To | Retention Period | Start Trigger | End Trigger | Legal Hold Override | Action After Period |
|-----------|------|-------------|------------|------------------|---------------|-------------|--------------------|---------------------|
| RETAIN-001 | Customer Records | Customer profile and transaction data | All customers | 7 years | Date of last customer interaction | Automatic expiry | Yes (prevents deletion) | Pseudonymise or anonymise |
| RETAIN-002 | Employee Records | Employee personal and employment data | All employees | 5 years | Employee termination date | Automatic expiry | Yes (prevents deletion) | Secure destruction |
| RETAIN-003 | Financial Transaction Records | Payment and invoicing data | All transactions | 10 years | Transaction date | Automatic expiry | Yes (prevents deletion) | Secure destruction |
| RETAIN-004 | Consent Records | Consent event history | All data principals | 3 years | Consent withdrawal or expiry | Automatic expiry | Yes (prevents deletion) | Secure destruction |
| RETAIN-005 | Legal Evidence | Data for potential legal proceedings | Specific cases | Case-dependent | Event date | Case closure | N/A | Return to retention schedule |
| RETAIN-006 | Analytics Aggregated Data | Anonymised analysis data | Aggregated datasets | 3 years | Last aggregation date | Automatic expiry | No (already anonymised) | Secure destruction |

### Purpose-Based Retention

Each retention policy is linked to a processing purpose:

| Purpose | Associated Retention Policy | Rationale |
|---------|---------------------------|-----------|
| Billing | RETAIN-003 (10 years) | Tax compliance, financial audit |
| Customer Service | RETAIN-001 (7 years) | Service history, dispute resolution |
| Analytics | RETAIN-006 (3 years, anonymised) | Trend analysis, improvement |
| Employment | RETAIN-002 (5 years) | HR compliance, reference checks |
| Legal Compliance | RETAIN-005 (case-dependent) | Legal hold, litigation |
| Marketing | RETAIN-004 (3 years) | Consent validity, campaign history |
| Children's Data | RETAIN-004 (3 years) + parental sunset | Children's privacy protection |

### Event-Based Retention

Retention can be triggered by events, not just dates:

| Event Type | Description | Retention Calculation |
|------------|-------------|----------------------|
| **Case Closure** | Legal case concluded | Retention starts from closure date |
| **Contract Expiry** | Contract between parties ended | Retention starts from expiry date |
| **Final Interaction** | Last customer/interaction event | Retention starts from final event |
| **Consent Withdrawal** | Data Principal withdrew consent | Retention starts from withdrawal date |
| **Data Subject Death** | Data principal deceases | Nomination activates, then retention applies |
| **Regulatory Change** | Law or regulation changed | Re-assess retention applicability |

### Expiry Notifications

Automated expiry notifications sent:

| Notification Timing | Recipient | Content |
|--------------------|-----------|---------|
| **90 days before expiry** | Data owner, Privacy officer | "Retention policy XX expires in 90 days - review required" |
| **30 days before expiry** | Data owner, Privacy officer | "Retention policy XX expires in 30 days - action required" |
| **7 days before expiry** | Data owner, Privacy officer | "Reminder: Retention policy XX expires in 7 days" |
| **On expiry** | Data owner, Privacy officer, Legal | "Retention policy XX has expired - action required" |
| **Post expiry (non-compliant)** | Compliance team, Legal | "Retention policy XX expired - compliance issue" |

Notification content includes:
- Policy name and ID
- Current record count approaching expiry
- Action required (retain, erase, anonymise, review)
- Deadline for action
- Consequences of inaction

### Legal Holds

#### Legal Hold Management

Legal holds prevent prohibited deletion of data that's involved in:

- Ongoing litigation
- Regulatory investigations
- Audit requirements
- Contractual disputes
- Other legal obligations

**Legal Hold Fields**:

| Field | Description |
|-------|-------------|
| **Hold ID** | Unique identifier |
| **Hold Name** | Descriptive name |
| **Description** | Why the hold is in place |
| **Affected Data Categories** | Personal data categories covered |
| **Affected Systems** | Systems under hold |
| **Affected Processing Activities** | Processing activities on hold |
| **Hold Date** | When hold was applied |
| **Hold By** | Who applied the hold (role) |
| **Expected Duration** | Estimated hold period |
| **Review Date** | When hold should be reviewed |
| **Release Conditions** | Conditions for hold release |
| **Legal Reference** | Citation of applicable law/case |
| **Status** | Active, Released, Lifted |

#### Legal Hold Workflow

```mermaid
graph TD
    A[Legal Hold Request] --> B[Validation]
    B --> C{DPO Approval}
    C -->|Approved| D[Hold Applied]
    C -->|Rejected| E[Request Modification]
    E --> B
    
    D --> F[Hold Monitoring]
    F --> G{Review Date Reached}
    G -->|Yes| H[DPO Review]
    G -->|No| F
    
    H -->|Hold Lifted| I[Hold Released]
    H -->|Hold Extended| F
    
    I --> J[Post-Release Review]
    J --> K[Resume Normal Retention]
```

#### Hold Application

When a legal hold is applied:

1. **All deletion attempts** are blocked for held data
2. **All erasure requests** are queued until hold released
3. **All migration/archiving** must include hold notation
4. **All processor notifications** include hold status
5. **Audit logging** of all hold-related actions
6. **Automatic expiry** tracking (with review reminders)

> **Important**: Never assume that deleting a primary database record immediately removes it from backups, replicas, logs and processors. Legal holds apply across the entire ecosystem.

### Deletion Workflow

```mermaid
graph TD
    A[Delete Request] --> B[Identify Data]
    B --> C[Validate Request]
    C --> D[Check Retention Policy]
    D --> E[Check Legal Hold]
    E --> F{Dual Approval Required}
    F -->|Required| G[Obtain DPO Approval]
    F -->|Not Required| H[Obtain Single Approval]
    G --> H
    H --> I[Check Processor Obligations]
    I --> J[Execute Erasure]
    J --> K[Verify Result]
    K --> L[Record Evidence]
```

#### Step-by-Step Deletion Workflow

**Step 1: Identify**
- Identify all data locations containing the target personal data
- Search across:
  - Primary databases
  - Backups and snapshots
  - Replicas and read replicas
  - Log files
  - Search indexes
  - Cache systems
  - Processor systems
  - Third-party systems

**Step 2: Validate**
- Validate the erasure request against criteria:
  - Identity of Data Principal verified
  - Request type appropriate
  - No legal retention obligations conflict
  - No legal hold preventing erasure
  - Dual approval obtained (if required)
  - Data Principal rights assessment completed

**Step 3: Check Retention**
- Verify applicable retention policy
- Check if retention period has expired
- Confirm no ongoing legal retention requirements
- Review retention schedule applicability
- Document retention check outcome

**Step 4: Check Legal Hold**
- Query all active legal holds
- Check if data is under any hold
- Verify hold conditions and duration
- Confirm hold release requirements
- Document legal hold check outcome

> **CRITICAL**: If either retention check or legal hold check fails, erasure is blocked and request is redirected to appropriate workflow (retention review or hold release).

**Step 5: Obtain Approval**

**Dual Approval Requirement** for destructive actions:

| Action Type | DPO Approval | Legal Officer Approval | Both Required |
|-------------|--------------|----------------------|---------------|
| **Erase Primary Database Records** | Yes | Yes | ✓ |
| **Erase Backups** | Yes | Yes | ✓ |
| **Erase Replicas** | Yes | Yes | ✓ |
| **Mask/Anonymise Data** | Yes | No | ✗ (DPO only) |
| **Delete Non-Personal Data** | No | No | ✗ (auto-allowed) |
| **Processor Data Deletion** | Yes | Yes | ✓ |

Each approval includes:
- Approver name and role
- Approval timestamp (UTC)
- Justification/reason
- Approval ID (for audit trail)
- Conditions or limitations

**Step 6: Execute Erasure**

Erasure execution across all identified systems:

| System Type | Erasure Method |
|-------------|----------------|
| **Primary Database** | `DELETE` operation with verification, or physical destruction |
| **Backups** | Overwrite/delete backup sets, confirm destruction |
| **Replicas** | Remove from replication, delete copies |
| **Log Files** | Redact/purge relevant log entries |
| **Search Indexes** | Remove indexed entries, re-index if needed |
| **Cache Systems** | Clear cached personal data |
| **Processor Systems** | Executor processor deletion job (see below) |
| **File Systems** | Secure delete, overwrite |

**Erasure Execution Requirements**:
- **Masking** before deletion where possible (do not centralise raw PII unnecessarily)
- **Pseudonymised subject references** maintained for cross-system correlation where legally permissible
- **No raw PII** transmitted during erasure execution
- **Execution evidence** collected from each system

**Step 7: Verify Result**

Verification that erasure was completed:

| Verification Item | Method |
|-------------------|--------|
| **Primary Database** | Query confirms no records match search criteria |
| **Backups** | Backup catalog confirms erasure; incremental backups updated |
| **Replicas** | Replica confirms no copies exist |
| **Log Files** | Log entries redacted or removed |
| **Search Indexes** | Search confirms no matches |
| **Cache Systems** | Cache confirms no personal data stored |
| **Processor Systems** | Processor confirms deletion execution |
| **File Systems** | File system confirms secure delete |

Verification includes:
- Screenshots or system reports from each system
- Hash comparison of deleted data (if applicable)
- Third-party confirmation (processors)
- Timestamp of erasure completion

**Step 8: Record Evidence**

Evidence recorded for compliance:

| Evidence Field | Description |
|----------------|-------------|
| **Evidence ID** | UUID |
| **Request ID** | Linked erasure request |
| **Erasure Timestamp** | When erasure completed (UTC) |
| **Erased By** | User/role who executed erasure |
| **Systems Erased** | List of all systems where erasure executed |
| **Verification Method** | How erasure was verified |
| **Verification Result** | Pass/fail per system |
| **DPO Approval ID** | Linked approval record |
| **Legal Officer Approval ID** | Linked approval record |
| **Processor Confirmations** | Confirmations from each processor |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked audit evidence |

Evidence stored in append-only audit architecture (Module 18).

### Processor Deletion Confirmation

When data is processed by third parties:

1. **Issue deletion request** to each processor
2. **Track request** status (pending, in-progress, confirmed, failed)
3. **Request confirmation** from processor that data deleted
4. **Verify confirmation** matches organisation's erasure
5. **Record evidence** from processor
6. **Follow up** if confirmation not received within SLA

**Processor Confirmation Fields**:

| Field | Description |
|-------|-------------|
| **Processor Name** | Organisation name |
| **Confirmation ID** | Unique confirmation identifier |
| **Data Categories** | Categories of data confirmed deleted |
| **Confirmation Timestamp** | When processor confirmed (UTC) |
| **Erasure Method** | How processor performed deletion |
| **Verification Status** | Match/partial mismatch/non-matching |
| **Remaining Data** | Any data still held (if any) |
| **Legal Basis for Retention** | If some data retained legally |
| **Signed By** | Processor authorised person |
| **Evidence Reference** | Linked audit evidence |

### Failure Management

#### Erasure Failure Handling

If erasure fails at any step:

1. **Log failure** with error details and system
2. **Retry automatically** with exponential backoff
3. **Escalate to organisation admin** if retries exhausted
4. **Document reason** for failure in audit trail
5. **Redirect to alternative method** (e.g., masking instead of erasure)
6. **Notify Data Principal** if their request cannot be fully completed
7. **Request partial erasure** of systems that can be updated

#### Failure Categories

| Category | Description | Resolution |
|----------|-------------|------------|
| **System Unavailable** | Target system offline or unreachable | Retry later, schedule for maintenance window |
| **Permission Denied** | Insufficient permissions to erase | Request elevated permissions, document |
| **Referential Integrity** | Erasure would break database constraints | Mask instead of erase, or handle cascades |
| **Processor Non-Responsive** | Processor not responding to deletion request | Escalate to vendor management, contractual reminder |
| **Backup Too Recent** | Backup contains data not yet past retention | Wait for next backup cycle, document |
| **Legal Hold Interference** | Legal hold prevents erasure | Initiate hold release workflow, document |
| **Retention Conflict** | Retention period not yet expired | Redirect to retention review workflow, document |

---

## Implementation Roadmap

### Phase 6 – Data Lifecycle

1. ✅ Retention policy management
2. ✅ Purpose-based retention mapping
3. ✅ Event-based retention triggers
4. ✅ Expiry notification system
5. ✅ Legal hold management
6. ✅ Dual approval workflow for destructive actions
7. ✅ Erasure execution across systems
8. ✅ Verification of erasure results
9. ✅ Evidence recording and audit trail
10. ✅ Processor deletion confirmation
11. ✅ Failure management and retry logic
12. ✅ API endpoints for all operations
13. ✅ Integration with retention policies and legal holds
14. ✅ Tenant isolation in retention management
15. ✅ Audit logging of all retention/erasure actions

### Phase 8 – Enterprise Hardening

1. AI-assisted retention policy optimisation
2. Automatic legal hold detection from legal events
3. Cross-system erasure coordination
4. Retention compliance analytics
5. Erasure failure pattern analysis
6. Processor deletion performance monitoring
7. Integration with connector agent erasure jobs
8. Compliance evidence generation from retention data
9. Automated retention policy review recommendations
10. Integration with GDPR/other jurisdiction requirements