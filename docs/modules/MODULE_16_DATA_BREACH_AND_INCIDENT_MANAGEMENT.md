# MODULE 16 – DATA BREACH AND INCIDENT MANAGEMENT

## Overview

This module implements a complete incident response system for identifying, managing, and reporting personal-data breaches in accordance with DPDP Rules.

## Breach Detection

### Manual Incident Registration

Manual incidents can be registered through the platform:

| Field | Description | Example |
|-------|-------------|---------|
| **Incident ID** | Unique identifier | INC-001 |
| **Incident Type** | Category of incident | Breach, Unauthorised access, Data loss, etc. |
| **Detection Method** | How incident was detected | Manual registration, SIEM alert, User report, etc. |
| **Awareness Date** | When platform first became aware | 2024-01-20T14:30:00Z |
| **Reported By** | Who reported the incident | User role, System, Auto-detection |
| **Severity** | Incident severity level | Low, Medium, High, Critical |
| **Affected Systems** | Systems involved in incident | Customer DB, Order API |
| **Affected Data Categories** | Personal data categories involved | Name, email, phone |
| **Record Count** | Number of records affected | 1,247 |
| **Initial Assessment** | Preliminary impact assessment | In progress |
| **Containment Status** | Current containment state | In progress, Completed, N/A |
| **Root Cause** | Initial root cause identification | In progress |
| **Notification Status** | Whether notifications sent | Not started, In progress, Completed |
| **Status** | Overall incident status | Active, Under Investigation, Resolved, Closed |

### SIEM Integration

Integration with Security Information and Event Management systems:

| SIEM Feature | Description |
|--------------|-------------|
| **Alert Ingestion** | Receive security alerts from SIEM |
| **Correlation** | Correlate alerts with platform data |
| **Ticket Creation** | Auto-create incidents from SIEM alerts |
| **Status Update** | Update incident status from SIEM |
| **Evidence Export** | Export evidence to SIEM |
| **Playbook Trigger** | Trigger incident response playbooks |

### Cloud Security Alert Integration

Integration with cloud security alerts:

| Cloud Provider | Alert Type | Integration |
|----------------|------------|-------------|
| **AWS** | S3 access anomalies, IAM policy changes, unusual API calls | CloudTrail alerts → Incident creation |
| **Azure** | Azure Activity Log anomalies, Microsoft Defender alerts | Azure Monitor → Incident creation |
| **GCP** | Cloud Audit Log anomalies, Cloud Security Scanner alerts | Cloud Logging → Incident creation |

### Incident Severity Classification

| Severity | Definition | Example | Notification Timeline |
|----------|------------|---------|----------------------|
| **Critical** | Major breach, widespread impact, immediate risk | 10,000+ records exposed, sensitive data (Aadhaar, payment) | Data Protection Board within 24 hours; Data Principals within 72 hours |
| **High** | Significant breach, notable impact | 100-10,000 records, personal data exposed | Data Protection Board within 48 hours; Data Principals within 72 hours |
| **Medium** | Moderate breach, limited impact | 10-100 records, non-sensitive personal data | Data Protection Board within 72 hours; Data Principals as applicable |
| **Low** | Minor incident, limited impact | Fewer than 10 records, minimal personal data | Internal tracking, no external notification required unless harm likely |

### Incident Timeline

| Milestone | Target Timeframe | Description |
|-----------|-----------------|-------------|
| **Incident Awareness** | T+0 | Platform first becomes aware of incident |
| **Initial Assessment** | T+4 hours | Preliminary impact and scope assessment |
| **Containment Start** | T+8 hours | Containment actions initiated |
| **Severity Classification** | T+8 hours | Incident classified by severity |
| **Primary Investigation** | T+24 hours | Detailed investigation underway |
| **Containment Complete** | T+48 hours | All containment actions completed |
| **Root Cause Identified** | T+72 hours | Root cause analysis complete |
| **Notification Preparation** | T+72 hours | Notification content prepared |
| **Authorised Notification** | T+72-96 hours | Notifications sent after approval |
| **Corrective Actions** | T+96 hours | Corrective actions implemented |
| **Closure Report** | T+14 days | Full incident closure report documented |

## Impact Assessment

### Personal-Data Impact Assessment

For every incident, assess:

| Impact Area | Assessment Questions | Classification |
|-------------|---------------------|----------------|
| **Data Categories** | What personal data was exposed? | Contact, financial, identity, children's data |
| **Record Count** | How many records affected? | Few (<10), Medium (10-100), Many (100-1000), Massive (1000+) |
| **Data Principal Categories** | Who are the affected individuals? | Customers, employees, website visitors, children |
| **Sensitivity** | How sensitive is the data? | High (Aadhaar, payment), Medium (name, email), Low (general info) |
| **Cross-Border** | Was data transferred across borders? | Yes/No, which countries |
| **Vulnerable Populations** | Children, vulnerable adults involved? | Yes/No |
| **Potential Harm** | What harm could result? | Identity theft, financial loss, harassment, stigma, other |

### Harm Assessment

| Harm Type | Description | Risk Level |
|-----------|-------------|------------|
| **Identity Theft** | Personal data used to impersonate Data Principal | Critical |
| **Financial Loss** | Unauthorized transactions, fraud | Critical |
| **Harassment** | Data used to harass or intimidate | High |
| **Reputational Damage** | Data principal's reputation affected | High |
| **Phishing** | Data used for targeted phishing attacks | High |
| **Social Engineering** | Data used to manipulate/social engineer | High |
| **Stigma** | Data revealing sensitive conditions (health, etc.) | Medium-High |
| **Unwanted Marketing** | Data used for unsolicited marketing | Low |
| **No Likely Harm** | No reasonable possibility of harm | Low |

### Impact Assessment Report

Documented impact assessment includes:

- Incident ID and basic details
- Data categories and record count affected
- Data Principal categories
- Sensitivity assessment
- Cross-border transfer status
- Vulnerable population identification
- Potential harm types and risk levels
- Mitigation actions taken or planned
- Signature of assessor (DPO or legal officer)

## Containment Tasks

### Containment Strategy

Containment actions depend on severity and incident type:

| Containment Action | Description | Applicable Severity |
|-------------------|-------------|--------------------|
| **Access Revocation** | Revoke attacker/affected user access | All levels |
| **System Isolation** | Isolate affected systems from network | High-Critical |
| **Data Masking** | Mask exposed personal data in situ | Medium-High |
| **Data Erasure** | Erase compromised data (if retention allows) | High-Critical |
| **Password Rotation** | Rotate credentials for affected accounts | All levels |
| **Certificate Revocation** | Revoke compromised certificates | High-Critical |
| **Connector Revocation** | Revoke connector access to affected systems | All levels |
| **Service Shutdown** | Shut down affected service temporarily | Critical |
| **Network Segmentation** | Segment affected network segment | High-Critical |
| **Encryption Key Rotation** | Rotate encryption keys for affected data | High-Critical |

### Containment Execution

1. **Identify** containment actions needed based on severity
2. **Approve** actions (dual approval for critical/high)
3. **Execute** containment actions
4. **Verify** containment achieved
5. **Document** all actions with evidence
6. **Notify** relevant stakeholders

### Containment Audit

All containment actions logged with:

- Action ID
- Action type
- Executed by (role/user)
- Timestamp (UTC)
- Systems affected
- Result (success/failure)
- Correlation ID
- Evidence reference

## Evidence Preservation

### Evidence Collection

| Evidence Type | Description | Collection Method |
|---------------|-------------|-------------------|
| **System Logs** | Access logs, application logs | Export from system |
| **Network Logs** | Firewall logs, proxy logs, VPC flow logs | Export from network device |
| **Memory Forensics** | Memory dumps of affected systems | Forensic collection |
| **Disk Images** | Forensic images of storage | Forensic imaging |
| **Configuration Snapshots** | System configurations before/after | Snapshot export |
| **Packet Captures** | Network traffic captures | Packet capture tools |
| **User Session Data** | Active sessions, authentication logs | Export from system |
| **Metadata** | File metadata, database metadata | Export from system |
| **Screenshots** | Visual evidence of breach impact | Manual capture |
| **Third-Party Reports** | External vendor/processor reports | Request from third party |

### Evidence Storage

- **Append-only storage** - Evidence cannot be modified (see Module 18)
- **Cryptographic hashes** - Hash of each evidence item recorded
- **Immutable storage** - Where supported, use write-once storage
- **Access controls** - Only authorised personnel can access evidence
- **Retention** - Evidence retained for minimum prescribed period
- **Correlation IDs** - All evidence linked via correlation ID

### Evidence Classification

| Classification | Description | Access Required |
|----------------|-------------|-----------------|
| **Public** | No sensitivity | Anyone with incident access |
| **Internal** | Organisation-internal | Authorised personnel |
| **Confidential** | Sensitive personal data details | DPO, Legal, Security team |
| **Restricted** | Raw personal data, legal evidence | DPO, Legal only, with approval |

## Root Cause Analysis

### RCA Process

1. **Fact gathering** - Collect all available evidence
2. **Timeline reconstruction** - Recreate incident timeline
3. **Cause identification** - Identify root cause(s)
4. **Contributing factors** - Identify secondary causes
5. **Failure modes** - Identify where protections failed
6. **Resolution** - Document how cause was addressed
7. **Prevention** - Document preventive measures

### RCA Report Fields

| Field | Description |
|-------|-------------|
| **RCA ID** | Unique identifier |
| **Incident ID** | Linked incident |
| **Root Cause** | Primary root cause description |
| **Contributing Causes** | Secondary causes that contributed |
| **Failure Mode** | Where protections failed (or didn't exist) |
| **Timeline** | Detailed incident timeline |
| **Immediate Fix** | What was done to address immediately |
| **Long-Term Fix** | Permanent corrective action(s) |
| **Responsible Party** | Who identified/addressed the cause |
| **Implementation Date** | When fix was implemented |
| **Verification** | How fix was verified |
| **Lessons Learned** | Summary of key lessons |
| **RCA Approved By** | DPO/Legal officer approval |

## Notification Preparation

### Authorised Notification

The platform must calculate applicable deadlines based on validated incident awareness and legal triggers:

| Notification Type | Deadline | Authority | Content Requirements |
|-------------------|----------|-----------|---------------------|
| **Data Protection Board** | Within 24 hours (Critical), 48 hours (High), 72 hours (Medium) | Data Fiduciary | Incident description, affected records, categories, actions taken, proposed measures |
| **Affected Data Principals** | Within 72 hours of awareness | Data Fiduciary | Incident description, categories of data affected, steps taken to mitigate, contact information, rights exercise info |
| **Regulatory Authorities** | As required by specific laws | Data Fiduciary | Varies by jurisdiction and authority |

> **Important**: The system must calculate applicable deadlines based on validated incident awareness and legal triggers. **Do not autonomously send legal notifications** - all legal notifications must be reviewed and authorised by DPO/legal officer.

### Notification Content

#### Data Protection Board Notification

Minimum content:

- Incident description and date/time of occurrence
- Date/time of awareness
- Categories and approximate number of affected personal data records
- Name and contact details of Data Protection Officer
- Likely consequences of the breach
- Measures taken or proposed to address the breach, including measures to mitigate potential adverse effects

#### Data Principal Notification

Minimum content:

- Name and contact details of Data Fiduciary
- Description of the breach in clear language
- Categories of personal data affected
- Likely consequences of the breach
- Measures taken to mitigate potential adverse effects
- Steps Data Principals can take to protect themselves
- How Data Principals can exercise their rights (access, correction, erasure, grievance)
- Contact information for queries or complaints

### Notification Authorisation Workflow

```mermaid
graph TD
    A[Incident Awareness] --> B[Initial Assessment]
    B --> C[Draft Notification]
    C --> D{DPO Review}
    D -->|Approved| E[Legal Review]
    E -->|Approved| F[Publish Notification]
    D -->|Rejected| G[Revise Notification]
    G --> C
    
    style D decision critical yes
    style E decision critical yes
    style F action critical yes
```

### Notification Tracking

Each notification tracked with:

| Field | Description |
|-------|-------------|
| **Notification ID** | Unique identifier |
| **Incident ID** | Linked incident |
| **Notification Type** | Data Board, Data Principal, Regulatory |
| **Sent Timestamp** | When sent (UTC) |
| **Delivery Channel** | Email, SMS, Post, Portal, etc. |
| **Recipient Count** | Number of recipients |
| **Status** | Sent, Pending, Failed, Acknowledged |
| **Authorised By** | Who authorised the notification |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked audit evidence |

## Corrective Actions

### Corrective Action Types

| Action Type | Description | Timeline |
|-------------|-------------|----------|
| **System Patching** | Apply security patches to affected systems | 7 days |
| **Configuration Changes** | Update security configurations | 7 days |
| **Access Policy Updates** | Revise access policies and permissions | 14 days |
| **Enhanced Monitoring** | Add monitoring/alerting for similar incidents | 14 days |
| **Processor Remediation** | Address processor security deficiencies | 30 days |
| **Conductor Agent Updates** | Update connector agent software | 30 days |
| **Privacy Notice Updates** | Update privacy notices to reflect incident | 30 days |
| **Consent Re-capture** | Re-obtain consent if incident affects basis | 60 days |
| **Retention Policy Review** | Review and update retention policies | 60 days |
| **Training** | Security/privacy training for affected staff | 90 days |

### Corrective Action Tracking

Each corrective action tracked with:

- Action ID
- Incident ID (linked)
- Action type
- Description
- Responsible party
- Target completion date
- Actual completion date
- Status (pending, in-progress, completed, failed)
- Verification method
- Evidence reference
- Correlation ID

## Closure Report

### Incident Closure Report Contents

| Section | Description |
|---------|-------------|
| **Incident Summary** | Brief description of incident, timeline, impact |
| **Root Cause** | Identified root cause(s) from RCA |
| **Containment Actions** | All containment actions taken and results |
| **Notifications Sent** | All notifications, to whom, when, method |
| **Corrective Actions** | All corrective actions, completion status |
| **Lessons Learned** | Key lessons from incident |
| **Improvements** | Systemic improvements implemented |
| **Regulatory Closing** | Regulatory bodies notified, any responses |
| **Data Principal Communication** | How Data Principals were informed |
| **Evidence Summary** | Summary of all evidence collected |
| **Approval Sign-off** | DPO and legal officer sign-off |
| **Closure Date** | When incident formally closed |
| **Correlation ID** | Request trace ID for the incident |

### Closure Approval

- **DPO approval** - Required for all incident closures
- **Legal officer sign-off** - Required for Critical/High severity
- **Regulatory closure** - If regulatory bodies involved, their closing required
- **Data Principal closure** - If Data Principals were affected, closure communication documented

---

## Implementation Roadmap

### Phase 7 – Security and Incident Management

1. ✅ Manual incident registration API
2. ✅ SIEM integration
3. ✅ Cloud security alert integration
4. ✅ Incident severity classification
5. ✅ Impact assessment workflow
6. ✅ Containment task framework
7. ✅ Evidence preservation system
8. ✅ Root cause analysis process
9. ✅ Notification preparation engine
10. ✅ Authorised notification workflow
11. ✅ Notification tracking
12. ✅ Corrective action management
13. ✅ Closure report generation
14. ✅ API endpoints for all operations
15. ✅ Tenant isolation in incident management
16. ✅ Audit logging of all incident actions

### Phase 8 – Enterprise Hardening

1. AI-assisted incident analysis and summarisation
2. Automated root cause pattern detection
3. SIEM playbook integration
4. Predictive incident severity classification
5. Automated notification content generation (with DPO approval)
6. Integration with threat intelligence feeds
7. Incident trend analysis and reporting
8. Cross-incident correlation
9. Lessons learned database
10. Compliance evidence generation from incident data