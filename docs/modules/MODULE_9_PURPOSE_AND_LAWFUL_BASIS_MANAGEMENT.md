# MODULE 9 – PURPOSE AND LAWFUL BASIS MANAGEMENT

## Overview

This module implements a configurable lawful-basis management system that supports purpose registration, mapping, approval, and versioning with strict legal review requirements.

## Purpose Management

### Purpose Registration

Each purpose must be registered with the following attributes:

| Attribute | Description | Example |
|-----------|-------------|---------|
| **Purpose ID** | Unique identifier | PURPOSLE-BILLING, PURPOSE-CUSTOMER-SERVICE |
| **Purpose Name** | Human-readable name | Billing, Customer Service, Analytics |
| **Purpose Description** | Detailed description | Processing personal data for billing purposes |
| **Purpose Ownership** | Who owns/authorised the purpose | DPO, Legal Officer, Compliance Manager |
| **Lawful Basis Mapping** | Associated lawful basis(es) | Consent, Contract, Legitimate interest |
| **Applicable Legitimate-Use Mapping** | Which legitimate uses apply | Sale of goods, Service provision |
| **Approval Status** | Approval state | Pending, Approved, Rejected, Under Review |
| **Approval Date** | When approved | 2024-01-15T10:30:00Z |
| **Approved By** | Who approved | DPO, Legal Officer, etc. |
| **Effective From** | When purpose becomes active | 2024-01-15T10:30:00Z |
| **Effective To** | When purpose expires (if applicable) | 2025-01-15T10:30:00Z |
| **Language** | Notice languages | English, Hindi, Regional languages |
| **Impact Assessment** | Results of impact assessment | Reference ID or summary |
| **Historical Versioning** | Version history | See versioning section |

### Purpose Categories

Purposes are categorised by type:

| Category | Description | Examples |
|----------|-------------|----------|
| **Service Provision** | Providing the core service | Order fulfilment, Customer support |
| **Billing and Payment** | Processing payments, invoices | Payment processing, Invoice generation |
| **Analytics and Improvement** | Improving services, insights | Usage analysis, Product improvement |
| **Marketing and Communications** | Promoting products, contact | Campaign targeting, Newsletters |
| **Legal and Compliance** | Legal obligations, compliance | Fraud detection, Regulatory reporting |
| **Employment** | Employee data processing | Payroll, HR management |
| **Children's Data** | Processing children's data | Educational services, Parental consent |
| **Archiving and Research** | Long-term storage, research | Historical analysis, Statistics |

### Purpose Approval Workflow

```mermaid
graph TD
    A[Purpose Request] --> B[Description Capture]
    B --> C[Lawful Basis Selection]
    C --> D[Justification Entry]
    D --> E[Privacy Officer Review]
    E --> F{DPO Review?}
    F -->|Yes| G[DPO Approval]
    F -->|No| H[Direct Approval]
    G --> I[Legal Review (if needed)]
    H --> I
    I --> J[Approval Decision]
    J -->|Approved| K[Purpose Registered]
    J -->|Rejected| K[Request Modification]
    K --> B
    
    style F decision critical yes
```

### Lawful Basis Management

#### Lawful Basis Configuration

Each purpose must have a lawful basis mapped from the following (per DPDP Act):

| Lawful Basis | Code | Auto-Approved | DPO Review Required | Legal Officer Review Required |
|--------------|------|---------------|---------------------|------------------------------|
| Consent | CONSENT | No | Yes (if children) | No |
| Contractual Necessity | CONTRCT | Yes (for contract performance) | No | No |
| Legal Obligation | LEGAL | Yes (if specific law) | No | No |
| Legitimate Interest | LEGITIMATE | No | Yes | Yes |
| Children's Consent | CHILDREN | No | Yes | No |
| Medical Emergency | EMERGENCY | Yes (emergency) | No | No |

#### Legitimate Interest Assessment (LIA)

When "Legitimate Interest" is selected, a Legitimate Interest Assessment must be completed:

1. **Purpose specification** - Clear statement of legitimate interest
2. **Necessity test** - Why this processing is necessary
3. **Balancing test** - Impact on Data Principal rights vs. interest
4. **Documentation** - Assessment documented and stored
5. **DPO endorsement** - Data Protection Officer signs off
6. **Legal review** - Legal officer verifies assessment
7. **Periodic review** - Re-assessment at defined intervals

> **Important**: The system must require authorised legal/privacy review for uncertain cases. It must not automatically assume consent is always required or that any business purpose qualifies as a legitimate use.

#### Lawful Basis Change Workflow

1. **Request change** to lawful basis for existing purpose
2. **Impact assessment** - Effect on existing consents, notices, activities
3. **DPO review** - Approve lawful basis change
4. **Legal review** - Verify compliance with change
5. **Notification** - Data Principals notified if required
6. **Notice update** - Privacy notice version updated
7. **Consent re-capture** - May require new consent if basis changes
8. **Activity update** - Processing activities updated
9. **Change recorded** - Version history updated

### Purpose Changes and Impact Assessment

#### When Purpose Changes

A purpose change requires:

1. **Formal request** with new purpose description
2. **Impact assessment** covering:
   - Existing consents affected
   - Privacy notices requiring update
   - Processing activities needing modification
   - Legal obligations triggered
   - Data Principal rights impact
   - Retention policy implications
3. **DPO approval** - Required for all purpose changes
4. **Legal officer review** - For complex changes
5. **Data Principal notification** - If rights are impacted
6. **Notice version update** - New or updated notice
7. **Consent re-evaluation** - Existing consents may need re-capture
8. **Activity mapping** - Processing activities updated
9. **Change implementation** - All systems updated
10. **Change documentation** - Versioned record maintained

#### Impact Assessment Checklist

- [ ] Existing consents affected - list each
- [ ] Privacy notices affected - list each with current version
- [ ] Processing activities affected - list each
- [ ] Legal obligations changed - detail changes
- [ ] Data Principal rights impacted - explain
- [ ] Retention policies affected - detail changes
- [ ] Cross-border transfer implications - if applicable
- [ ] Security controls review - needed?
- [ ] DPO approval obtained - yes/no
- [ ] Legal officer sign-off - yes/no
- [ ] Data Principal notification sent - yes/no
- [ ] Implementation timeline - estimated dates
- [ ] Rollback plan - if change fails

### Historical Versioning

Each purpose has version history:

```json
{
  "purpose_id": "PURPOSE-BILLING",
  "current_version": 3,
  "versions": [
    {
      "version": 1,
      "purpose_name": "Billing",
      "description": "Processing for invoice generation",
      "lawful_basis": "CONTRACTUAL",
      "approved_by": "system",
      "approved_at": "2023-01-15T10:30:00Z",
      "effective_from": "2023-01-15",
      "effective_to": "2023-12-31",
      "status": "historical"
    },
    {
      "version": 2,
      "purpose_name": "Billing",
      "description": "Processing for invoice and payment",
      "lawful_basis": "CONSENT",
      "approved_by": "dpo_jane",
      "approved_at": "2024-01-15T10:30:00Z",
      "effective_from": "2024-01-15",
      "effective_to": null,
      "status": "current",
      "reason": "Updated to consent-based processing"
    },
    {
      "version": 3,
      "purpose_name": "Billing",
      "description": "Processing for billing, payment and analytics",
      "lawful_basis": "CONSENT + LEGITIMATE_INTEREST",
      "approved_by": "dpo_jane, legal_robert",
      "approved_at": "2024-06-01T10:30:00Z",
      "effective_from": "2024-06-01",
      "status": "current",
      "reason": "Added legitimate interest for analytics"
    }
  ],
  "head_version": 3,
  "effective_from": "2024-06-01T10:30:00Z",
  "effective_to": null
}
```

### Consent Mapping

Each purpose maps to consent events:

| Purpose ID | Consent Required | Consent Notice Version | Consent Receipt Stored | Withdrawal Propagation |
|------------|-----------------|----------------------|----------------------|----------------------|
| PURPOSE-CONSENT-BASED | Yes | Notice v2.1 | Yes, with timestamp | Yes, to all connected systems |
| PURPOSE-CONTRACT-BASED | No (contractual) | Notice v1.0 (info only) | N/A | N/A |
| PURPOSE-LEGITIMATE-INTEREST | No (legitimate interest) | Notice v2.0 (justification) | N/A | Conditional |

### Implementation Roadmap

#### Phase 4 – Privacy Governance

1. ✅ Purpose registration API
2. ✅ Lawful basis configuration
3. ✅ Purpose approval workflow
4. ✅ DPO review integration
5. ✅ Legal officer review
6. ✅ Impact assessment tool
7. ✅ Historical versioning
8. ✅ Consent mapping
9. ✅ Notice version mapping
10. ✅ Purpose change workflow
11. ✅ Impact assessment checklist
12. ✅ Lawful basis change workflow
13. ✅ API endpoints for all operations
14. ✅ Tenant isolation in purpose registry
15. ✅ Audit logging of all changes
16. ✅ Integration with consent module

#### Phase 8 – Enterprise Hardening

1. AI-assisted purpose suggestion (with human approval)
2. Automatic lawful basis recommendation (with review)
3. Cross-purpose consistency checking
4. Compliance gap identification
5. Purpose change impact analysis automation
6. Consent-relevant purpose detection
7. Regulatory change detection for lawful bases
8. Automated notification generation on purpose changes
9. Integration with retention and erasure workflows
10. Compliance evidence generation from purpose data