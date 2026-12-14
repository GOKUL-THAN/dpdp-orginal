# MODULE 18 – AUDIT AND COMPLIANCE EVIDENCE

## Overview

This module implements an evidence management system where every important activity generates an audit record with cryptographic integrity.

## Audit Record Structure

### Core Audit Fields

Every audit record captures:

| Field | Description | Example |
|-------|-------------|---------|
| **Actor** | User/role/system who performed the action | "dpo_jane", "system", "connector_agent_01" |
| **Action** | What was done | "consent_granted", "data_erased", "role_assigned" |
| **Tenant** | Tenant ID the action occurred within | "Tenant-A", "Tenant-B" |
| **Resource** | What was acted upon | "CONSENT-12345", "CUSTOMER-678", "POLICY-001" |
| **Timestamp** | When action occurred (UTC) | "2024-01-20T14:30:00Z" |
| **Policy Version** | Which policy version was active | "v2.1", "1.0" |
| **Workflow ID** | Parent workflow identifier | "REQ-ACCESS-001" |
| **Approval** | Who approved (if applicable) | "dpo_jane", "legal_robert" |
| **Result** | Outcome of the action | "success", "failed", "blocked" |
| **Correlation ID** | Request trace ID for tracing | "req-abc123-def456" |
| **Evidence Reference** | Link to audit evidence item | "EV-001", "EVIDENCE-001" |

### Audit Record Example

```json
{
  "audit_id": "AUD-001",
  "actor": "dpo_jane",
  "action": "consent_withdrawn",
  "tenant": "Tenant-A",
  "resource": "CONSENT-12345",
  "timestamp": "2024-01-20T14:30:00Z",
  "policy_version": "v2.1",
  "workflow_id": "WITHDRAWAL-001",
  "approval": "dpo_jane",
  "result": "success",
  "correlation_id": "req-abc123-def456",
  "evidence_reference": "EV-001"
}
```

## Append-Only Audit Architecture

### Design Principles

1. **Never overwrite** existing audit records
2. **Only add** new records
3. **Cryptographic hashes** link records together
4. **Immutable storage** where supported
5. **Tamper-evident** architecture

### Hash-Chaining Design

Each audit record contains a hash of the previous record:

```
Record 1: hash = SHA256(initial_seed)
Record 2: hash = SHA256(record1_data + record1_hash)
Record 3: hash = SHA256(record2_data + record2_hash)
...
Record N: hash = SHA256(record_N-1_data + record_N-1_hash)
```

**Tamper Detection**: If any record is modified, the hash chain breaks, and tampering is detected.

### Implementation

```go
// Hash chain linking audit records
func computeRecordHash(record *AuditRecord, previousHash string) []byte {
  data := json.Marshal(record)
  hashInput := append(data, previousHash...)
  return sha256.Sum256(hashInput)
}

// Verify entire chain
func verifyAuditChain(records []AuditRecord, initialSeed []byte) bool {
  currentHash := sha256.Sum256(initialSeed)
  
  for i, record := range records {
    // Compute expected hash
    expectedHash := computeRecordHash(&record, currentHash)
    
    // Compare with stored hash (if record has hash field)
    if record.Hash == nil || !hmac.Equal(record.Hash, expectedHash) {
      return false  // Chain broken
    }
    
    // Move to next record
    currentHash = expectedHash
  }
  
  return true
}
```

## Tamper-Evident Evidence

### Evidence Items

Each evidence item is linked to audit records:

| Field | Description |
|-------|-------------|
| **Evidence ID** | Unique identifier |
| **Audit ID** | Linked audit record |
| **Evidence Type** | Type of evidence (log, document, recording, etc.) |
| **Content Reference** | Reference to actual evidence data |
| **Hash** | Cryptographic hash of evidence content |
| **Original Name** | Original filename/identifier |
| **Stored At** | Where evidence is stored |
| **Access Count** | How many times accessed |
| **Accessed By** | Last person who accessed |
| **Accessed At** | When last accessed (UTC) |
| **Classification** | Confidentiality level |
| **Retention Until** | When evidence can be deleted |
| **Correlation ID** | Request trace ID |

### Evidence Storage

- **Append-only storage** - Evidence items only added, never modified
- **Cryptographic hash** of evidence content stored with record
- **Immutable storage** - Where supported, use write-once storage (WORM)
- **Access controls** - Role-based access to evidence
- **Retention** - Evidence retained for minimum prescribed period
- **Audit trail** - All evidence access logged

### Evidence Access Tracking

| Field | Description |
|-------|-------------|
| **Evidence ID** | Reference |
| **Accessed By** | User/role who accessed |
| **Accessed At** | Timestamp (UTC) |
| **Access Purpose** | Why evidence was accessed |
| **Correlation ID** | Request trace ID |
| **Previous Access** | When previously accessed |

## Audit Exports

### Export Formats

| Format | Use Case |
|--------|----------|
| **CSV** | Data analysis, spreadsheet import |
| **JSON** | API consumption, further processing |
| **Excel** | Reporting, stakeholder sharing |
| **PDF** | Formal reports, audit documentation |
| **XML** | Legacy system integration |
| **HTML** | Web-based report viewing |

### Export Capabilities

- **Filtered export** - Apply search filters before exporting
- **Selective field export** - Choose which fields to include
- **Time-range export** - Export evidence within date range
- **Tenant-filtered export** - Export per tenant (isolated)
- **Correlation ID grouping** - Group by request trace ID
- **Evidence attachments** - Include linked evidence references
- **Scheduled exports** - Automated regular exports
- **Audit trail in export** - Export includes access logging

### Standard Audit Reports

1. **Audit Summary Report** - Total records, by action type, by tenant
2. **Access Patterns** - Who accessed what, when, how often
3. **Policy Compliance** - Policy violations, blocked attempts
4. **Evidence Quality** - Completeness, evidence linked per audit record
5. **Historical Comparison** - Trend analysis over time
6. **Tenant Isolation Report** - Verify cross-tenant access prevention
7. **Workflow Completion** - Workflow success/failure rates
8. **SLA Compliance** - Time-to-completion for workflows

## Do Not Store Raw Personal Data

### Audit Data Minimisation

- **PII redaction** - Raw personal data never stored in audit logs
- **Masking** - If data must be referenced, mask before storage
- **Pseudonymised references** - Use subject references instead of raw data
- **Confidence scores** - Store classification confidence, not raw values
- **Time-limited retention** - Audit logs retained only as needed

### What NOT to Store in Audit Logs

| Data Type | Reason |
|-----------|--------|
| **Raw email addresses** | Store hashed/reference only |
| **Raw phone numbers** | Store masked/reference only |
| **Raw Aadhaar/PAN** | Never store full numbers |
| **Raw payment card data** | PCI-DSS violation, never store |
| **Raw passwords** | Security risk, never store |
| **Raw addresses** | Mask or store reference only |
| **Raw identification numbers** | Store hash or masked only |
| **Raw consent content** | Store decision (grant/withdraw), not content |
| **Raw personal profiles** | Summarise, don't store full profiles |

### What CAN Be Stored in Audit Logs

| Data Type | Storage Approach |
|-----------|-----------------|
| **Action type** | Full description (e.g., "consent_granted") |
| **Actor role** | "dpo", "system_admin", "connector_agent" |
| **Tenant ID** | "Tenant-A", "Tenant-B" |
| **Resource ID** | "CONSENT-12345", "CUSTOMER-678" |
| **Timestamp** | ISO 8601 UTC timestamp |
| **Policy version** | "v2.1", "1.0" |
| **Result** | "success", "failed", "blocked" |
| **Correlation ID** | "req-abc123-def456" |
| **Evidence Reference** | "EV-001", "EVIDENCE-001" |
| **Hash values** | Cryptographic hashes (SHA256) |
| **Decision outcomes** | "granted", "withdrawn", "rejected" |
| **Policy references** | "POLICY-ACCESS-001" |

## Auditor Access

### Auditor Role and Permissions

| Permission | Description |
|------------|-------------|
| **View Audit Logs** | View all audit records |
| **Export Audit Data** | Export to CSV/JSON/Excel/PDF |
| **Search Audit Records** | Search by criteria (actor, action, date, etc.) |
| **Filter by Tenant** | View audit records for specific tenant |
| **Generate Reports** | Generate standard audit reports |
| **Access Evidence** | Access linked evidence items |
| **Verify Hash Chain** | Verify audit chain integrity |
| **Create Custom Reports** | Create custom audit reports (with approval) |

### Auditor Restrictions

- **No modification** of existing audit records
- **No deletion** of audit records
- **PII redaction** - Auditor views have PII automatically redacted
- **Tenant isolation** - Auditor can only view their tenant's records unless elevated
- **Approval required** - Custom report creation requires DPO approval

## Historical Comparison

### Trend Analysis

Compare audit data across time periods:

| Metric | Period 1 (Jan 2024) | Period 2 (Jun 2024) | Change | Trend |
|--------|---------------------|---------------------|--------|-------|
| **Total Audit Records** | 1,247 | 2,893 | +132% | ↗️ Increasing |
| **Policy Violations** | 12 | 5 | -58% | ↘️ Improving |
| **Successful Workflows** | 947 | 2,134 | +125% | ↗️ Improving |
| **Failed Workflows** | 38 | 42 | +10% | ↗️ Declining quality |
| **Cross-Tenant Access** | 0 | 0 | 0 | → Stable |
| **Evidence Coverage** | 85% | 94% | +11% | ↗️ Improving |

### Comparison Features

- **Time-period selection** - Compare any two periods
- **Metric selection** - Choose which metrics to compare
- **Visual trend indicators** - Arrows showing improvement/decline
- **Percentage change** - Automatic calculation
- **Export comparison** - Export comparison data
- **Drill-down capability** - Click into details for any metric

## Implementation Roadmap

### Phase 8 – Audit and Analytics

1. ✅ Append-only audit architecture
2. ✅ Tamper-evident hash-chaining
3. ✅ Audit record structure
4. ✅ Evidence management system
5. ✅ Audit export functionality
6. ✅ Report generation
7. ✅ Auditor access controls
8. ✅ Historical comparison
9. ✅ PII redaction in audit logs
10. ✅ Integration with all modules (every action generates audit record)
11. ✅ API endpoints for audit queries
12. ✅ Tenant isolation in audit access
13. ✅ Integration with workflow engines
14. ✅ Correlation ID tracking across system

### Phase 9 – Enterprise Hardening

1. AI-assisted audit report generation
2. Automated anomaly detection in audit data
3. Real-time audit dashboard
4. Integration with SIEM for security event correlation
5. Advanced analytics and trend prediction
6. Cross-module audit correlation
7. Compliance evidence automation
8. Board-level audit reporting
9. Blockchain-integrated audit for extreme integrity requirements
10. Automated audit schedule and workflow triggering