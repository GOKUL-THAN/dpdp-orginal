# MODULE 11 – CONSENT MANAGEMENT

## Overview

This module implements a complete consent lifecycle management system, covering the full journey from collection to withdrawal, with audit evidence at every step.

## Consent Lifecycle

### Consent Collection Flow

```
Data Principal
     │
     ▼
Privacy Notice          ← Current active notice version
     │
     ▼
Consent Choice         ← Granular yes/no/partial choices
     │
     ▼
Consent Receipt        ← Timestamped receipt with details
     │
     ▼
Consent Ledger         ← Immutable record of consent state
     │
     ▼
Connected Systems      ← Consent state communicated
     │
     ▼
Audit Evidence         ← All steps logged
```

### Consent Withdrawal Flow

```
Withdrawal Request
     │
     ▼
Identity Verification  ← Verify Data Principal identity
     │
     ▼
Consent State Update   ← Update consent state to WITHDRAWN
     │
     ▼
Purpose Evaluation     ← Re-evaluate processing purposes
     │
     ▼
Connector Jobs         ← Execute withdrawal in connected systems
     │
     ▼
Processor Notifications│ ← Notify processors of withdrawal
     │
     ▼
Verification           ← Confirm withdrawal executed
     │
     ▼
Audit Evidence         ← All steps logged
```

### Consent Attributes

Each consent event contains:

| Attribute | Description | Example |
|-----------|-------------|---------|
| **Consent ID** | Unique identifier | CONSENT-12345 |
| **Data Principal ID** | Individual identifier | DP-001, user@email.com |
| **Notice Version** | Notice version at consent time | v2.1 |
| **Purpose ID** | Associated processing purpose | PURPOSE-BILLING |
| **Lawful Basis** | Legal basis for consent | CONSENT |
| **Granularity Level** | Specific purposes consented | All / Selected |
| **Channel** | Collection channel | Web, App, Email, In-person |
| **Timestamp** | When consent given | 2024-01-20T14:30:00Z |
| **Expiry Date** | When consent expires (if any) | 2025-01-20T14:30:00Z |
| **Withdrawable** | Whether consent can be withdrawn | true/false |
| **Receipt ID** | Consent receipt reference | RECEIPT-67890 |
| **Correlation ID** | Request trace ID | req-abc123 |
| **Evidence Reference** | Audit evidence link | EV-001 |

### Granular Consent

Consent can be given at different granularity levels:

| Granularity | Description | Example |
|-------------|-------------|---------|
| **All Purposes** | Consent for all processing | "I consent to all data processing" |
| **Selected Purposes** | Consent for specific purposes only | "I consent to billing and order processing, not analytics" |
| **Data Category** | Consent for specific data types | "I consent to name and email, not phone" |
| **Channel-Specific** | Consent for specific channels | "I consent to email communications only" |
| **Time-Limited** | Consent for a specific period | "I consent for 12 months" |
| **Revokable at Any Time** | Consent can be withdrawn anytime | Standard consent |

### Consent Receipt

#### Receipt Content

Each consent receipt contains:

```json
{
  "receipt_id": "RECEIPT-001",
  "consent_id": "CONSENT-12345",
  "data_principal_id": "DP-001",
  "notice_version": "2.1",
  "purposes_consented": [
    "PURPOSE-BILLING",
    "PURPOSE-ORDER-PROCESSING"
  ],
  "data_categories": ["name", "email", "phone"],
  "timestamp": "2024-01-20T14:30:00Z",
  "channel": "web",
  "lawful_basis": "CONSENT",
  "grantee": "Global Minds Platform",
  "expires_at": "2025-01-20T14:30:00Z",
  "withdrawable": true,
  "receipt_url": "/consent-receipt/RECEIPT-001",
  "signature": "cryptographic_hash_of_receipt",
  "evidence_reference": "EV-001"
}
```

#### Receipt Delivery

- **Email delivery** with PDF attachment
- **App notification** with inline receipt
- **Web portal** access via user dashboard
- **SMS delivery** with short URL to receipt
- **Audit logging** of receipt delivery

### Consent History

Full consent history per data principal:

```
Consent History for DP-001:
─────────────────────────────────
1. CONSENT-001 | PURPOSE-BILLING | 2024-01-15 | GRANTED | Notice v2.0
2. CONSENT-002 | PURPOSE-ANALYTICS | 2024-02-01 | GRANTED | Notice v2.0
3. CONSENT-003 | PURPOSE-MARKETING | 2024-02-15 | WITHDRAWN | Notice v2.1
4. CONSENT-004 | PURPOSE-BILLING | 2024-03-01 | GRANTED | Notice v2.1 (re-consent)
─────────────────────────────────
Active Consents: 2 (Billing, Order Processing)
Withdrawn Consents: 1 (Marketing)
Current Notice: v2.1
```

### Consent Withdrawal Propagation

When consent is withdrawn, the following actions are executed:

1. **Identity Verification** - Verify the Data Principal's identity
2. **Consent State Update** - Update consent state to WITHDRAWN
3. **Purpose Evaluation** - Re-evaluate all purposes relying on this consent
4. **Connector Jobs** - Execute withdrawal in all connected systems
   - Update databases (mark consent as withdrawn)
   - Remove consent flags
   - Apply data masking/erasure where applicable
5. **Processor Notifications** - Notify all processors of withdrawal
   - Processors must stop processing based on withdrawn consent
   - Processors must confirm withdrawal execution
6. **Verification** - Confirm withdrawal was executed across all systems
7. **Audit Evidence** - Log all withdrawal steps

### Processor Notification on Withdrawal

Each processor receives:

| Field | Description |
|-------|-------------|
| **Withdrawal ID** | Unique withdrawal identifier |
| **Data Principal ID** | Individual whose consent withdrawn |
| **Consent ID** | Original consent identifier |
| **Withdrawal Timestamp** | When withdrawal was processed |
| **Purpose IDs** | Affected processing purposes |
| **Action Required** | Stop processing, delete data, mask data |
| **Deadline** | When action must be completed |
| **Confirmation Requested** | Processors must confirm action |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked audit evidence |

### Consent Reporting

#### Consent Status Dashboard

| Metric | Description | Example |
|--------|-------------|---------|
| **Total Consents** | Total consent events recorded | 1,247 |
| **Active Consents** | Currently valid consents | 842 |
| **Withdrawn Consents** | Consents that have been withdrawn | 235 |
| **Expired Consents** | Consents past expiry date | 170 |
| **Consent Rate** | Percentage of Data Principals with consent | 67% |
| **Withdrawal Rate** | Percentage of consents withdrawn | 19% |
| **By Purpose** | Consent status per purpose | Billing: 94% active, Analytics: 78% active |
| **By Channel** | Consent status per collection channel | Web: 72%, App: 85%, In-person: 61% |
| **By Language** | Consent status per language version | English: 89%, Hindi: 85% |

#### Withdrawal Analytics

- **Withdrawal trends** over time
- **Primary purposes** having withdrawals
- **Time-to-withdrawal** analysis
- **Channel comparison** for withdrawal rates
- **Re-consent rates** after withdrawal

### Identity Verification

#### Verification Methods

| Method | Description | Use Case |
|--------|-------------|----------|
| **Email OTP** | One-time password sent to email | Standard withdrawal |
| **SMS OTP** | One-time password sent to phone | Standard withdrawal |
| **Knowledge-Based** | Answer security questions | Additional assurance |
| **Document Verification** | Upload government ID | High-value operations |
| **Biometric** | Fingerprint/face recognition | Mobile apps |
| **Existing Session** | Verify via active authenticated session | Convenient withdrawal |

#### Identity Verification Workflow

```mermaid
sequenceDiagram
    participant DP as Data Principal
    participant Portal as Self-Service Portal
    participant System as Platform System
    participant IdP as Identity Provider
    
    DP->>Portal: Submit withdrawal request
    Portal->>System: Verify identity
    System->>IdP: Check authentication session
    IdP-->>System: Authentication status
    System-->>Portal: Identity verified
    Portal->>System: Update consent state
    System->>Connector: Execute withdrawal jobs
    Connector-->>System: Execution evidence
    System->>DP: Confirm withdrawal completed
```

### Consent Retry Handling

If consent capture fails:

1. **Retry automatically** with exponential backoff
2. **Log failure** with error details
3. **Notify organisation admin** if retries exhausted
4. **Alternative channel** offer (e.g., if web failed, offer app)
5. **Manual intervention** option in UI

### Implementation Roadmap

#### Phase 5 – Rights Management

1. ✅ Consent collection API
2. ✅ Purpose-specific consent
3. ✅ Granular consent management
4. ✅ Consent receipt generation
5. ✅ Timestamp tracking
6. ✅ Notice version linking
7. ✅ Consent history
8. ✅ Consent withdrawal workflow
9. ✅ Withdrawal propagation
10. ✅ Retry handling
11. ✅ Processor notification
12. ✅ Consent reporting
13. ✅ Guardian-related workflows
14. ✅ API endpoints for all operations
15. ✅ Tenant isolation in consent management
16. ✅ Audit logging of all consent events
17. ✅ Integration with rights request module

#### Phase 8 – Enterprise Hardening

1. AI-assisted consent quality analysis
2. Natural-language consent search
3. Consent pattern recognition and suggestions
4. Withdrawal impact analysis automation
5. Re-consent trigger detection
6. Consent effectiveness analytics
7. Integration with notice and purpose modules
8. Compliance evidence generation
9. Cross-jurisdiction consent management
10. Real-time consent state synchronization