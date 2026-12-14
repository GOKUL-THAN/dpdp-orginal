# MODULE 6 – ADVANCED DATA CLASSIFICATION

## Overview

This module implements a data classification engine that identifies and categorises personal data and sensitive information across distributed databases, files, and cloud storage.

## Classification Engine Architecture

### Core Classification Components

1. **Pattern Detector** - Regex-based and pattern matching
2. **Metadata-Based Detector** - Column/table name analysis
3. **Local Sample Analyser** - Masked sample examination
4. **Configurable Rules Engine** - Organisation-defined rules
5. **Custom Category Manager** - Custom personal data categories
6. **Confidence Scorer** - Scoring and threshold management
7. **Human Validation Workflow** - Authorised analyst approval
8. **Classification History** - Audit trail of all changes
9. **Classification Versioning** - Version control for classifications

### Classification Pipeline

```mermaid
graph TD
    A[Raw Field] --> B[Pattern Detection]
    A --> C[Metadata Analysis]
    A --> D[Local Sample Analysis]
    B --> E[Confidence Scoring]
    C --> E
    D --> E
    E --> F[Classification Suggestion]
    F --> G[Human Review]
    G --> H[Approved Classification]
    G --> I[Rejected/Modified]
    H --> J[Classification History]
    I --> J
    J --> K[Classification Versioning]
```

## Pattern Detection

### Regex-Based Patterns

| Category | Regex Pattern | Example Values | Confidence Base |
|----------|--------------|----------------|-----------------|
| **Email** | `[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}` | `user@domain.com` | 0.8 |
| **Phone (IN)** | `(\+91[\-\s]*)?[0-9]{10}$` | `+91-98765 43210` | 0.85 |
| **Aadhaar** | `\d{4}[\-\s]\d{4}[\-\s]\d{4}` | `1234-5678-9012` | 0.9 |
| **PAN** | `[A-Z]{5}[0-9]{4}[A-Z]{1}` | `ABCDE1234F` | 0.9 |
| **Payment Card** | `^[456](?:[0-9]{3}(?:?:[0-9]{4}){3})$` | `4111111111111111` | 0.9 |
| **IP Address** | `^(\d{1,3}\.){3}\d{1,3}$` | `192.168.1.1` | 0.7 |
| **URL** | `^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,})[\/\d\w \.-]*\/?$` | `https://example.com` | 0.6 |
| **Date (YYYY-MM-DD)** | `^\d{4}-\d{2}-\d{2}$` | `1990-01-15` | 0.5 |

### Dictionary-Based Detection

- **Organisation-specific dictionaries** (loaded per tenant)
- **Jurisdiction-specific lists** (Aadhaar, PAN, etc.)
- **Custom keyword lists** per organisation
- **Phonetic matching** (Soundex, Metaphone) for fuzzy detection
- **Context-aware detection** (field name + value combination)

### Machine Learning Assistance (Optional)

- **Feature extraction** from column names and values
- **Confidence scoring** from ML model
- **Human-in-the-loop** for model predictions
- **Model retraining** with approved labels
- **No raw PII** sent to external ML providers

> **Important**: Any ML-assisted classification must have human approval for final classification. No autonomous classification decisions.

## Metadata-Based Detection

### Column Name Analysis

Column names are analysed for personal-data indicators:

| Column Name Pattern | Likely Category | Confidence Adjustment |
|--------------------|-----------------|----------------------|
| `email_*` | Email address | +0.2 |
| `phone_*` | Phone number | +0.2 |
| `aadhaar_*` | Aadhaar number | +0.3 |
| `pan_*` | PAN number | +0.3 |
| `mobile_*` | Mobile number | +0.2 |
| `address_*` | Physical address | +0.2 |
| `name_*` | Personal name | +0.3 |
| `dob_*` / `birth_*` | Date of birth | +0.3 |
| `ssn_*` / `aadhaar_*` | Tax ID | +0.3 |
| `password_*` | Authentication | +0.4 |
| `token_*` | Auth token | +0.4 |
| `api_key_*` | API key | +0.4 |
| `hash_*` | Password hash | +0.4 |
| `credit_*` | Financial | +0.3 |
| `card_*` | Payment card | +0.3 |
| `salary_*` | Salary info | +0.3 |
| `employee_*` | Employee data | +0.3 |
| `guardian_*` | Children's data | +0.3 |
| `consent_*` | Consent related | +0.3 |

### Table Name Analysis

- Table names follow similar pattern detection
- Schema-level classification hints
- Domain-specific terminology detection

### Confidence Scoring System

#### Base Confidence Calculation

```
Total Confidence = Base Pattern Confidence
                   + Metadata Adjustments
                   + Sample Analysis Adjustments
                   - Reductions for Ambiguity
```

#### Confidence Tiers

| Tier | Score Range | Action |
|------|-------------|--------|
| **Very High** | 0.9 - 1.0 | Auto-approve classification |
| **High** | 0.7 - 0.9 | Auto-classify, log for review |
| **Medium** | 0.4 - 0.7 | Present to human analyst |
| **Low** | 0.0 - 0.4 | Flag for investigation, no auto-action |

#### Confidence Reduction Factors

- Ambiguous field names
- Mixed patterns (multiple categories possible)
- Limited sample data
- Known false-positive patterns
- Organisational exemptions

## Approved Local Sample Analysis

### Sample Collection Rules

1. **Maximum sample size**: 5 rows per table (configurable)
2. **Masking applied before transmission**: No raw PII leaves the source
3. **Sample selection**: Random or systematic (not targeted)
4. **Confidence calculation**: Based on pattern matches in masked samples
5. **Human review**: Required for medium-confidence classifications

### Sample Masking Before Any Transmission

| Original Value | Masked Value |
|----------------|--------------|
| `john.smith@company.com` | `j.smith@[REDACTED].com` |
| `+91-98765-43210` | `+91-555-[REDACTED]` |
| `1234-5678-9012` (Aadhaar) | `xxxx-xxxx-9012` |
| `4111-1111-1111-1111` (Card) | `xxxx-xxxx-xxxx-1111` |
| `John A. Smith` | `[REDACTED]` |
| `1990-01-15` (DOB) | `[REDACTED]` |

### Sample Analysis Pipeline

```go
func analyseLocalSamples(conn *sql.DB, table string, columns []string) ([]ClassificationResult, error) {
  // 1. Get limited sample rows (max 5)
  samples := getMaskedSamples(conn, table, columns, limit: 5)
  
  // 2. Apply pattern detection to masked samples
  results := []ClassificationResult{}
  for _, col := range columns {
    matches := detectPatternsInSamples(samples, col)
    confidence := calculateConfidence(matches)
    
    results = append(results, ClassificationResult{
      Field: col,
      Categories: matches,
      Confidence: confidence,
      SampleCount: len(samples),
      SampleMasked: true,
    })
  }
  
  return results, nil
}
```

### Human Validation Workflow

1. **Classification suggestion** presented to analyst
2. **Confidence score** displayed (very high / high / medium / low)
3. **Sample preview** with masking (not raw data)
4. **Analyst action**: Approve, Correct, or Reject
5. **If approved**: Classification stored with version
6. **If corrected**: New classification with analyst attribution
7. **If rejected**: Field flagged for re-examination
8. **All actions** audited with correlation ID and analyst ID

## Configurable Classification Rules

### Rule Management

- **Rule creation** by privacy officers/DPOs
- **Rule editing** with version control
- **Rule deactivation** without deletion
- **Rule priority** ordering (first match wins)
- **Rule testing** against sample data
- **Rule deployment** per tenant

### Rule Structure

```yaml
rules:
  - name: "Indian Aadhaar Number"
    category: "personal_identifier"
    type: "regex"
    pattern: "\\d{4}[-\\s]\\d{4}[-\\s]\\d{4}"
    confidence: 0.9
    action: "auto_approve"
    enabled: true
    priority: 10
    
  - name: "Employee Email"
    category: "contact"
    type: "pattern"
    pattern: "[a-zA-Z0-9._%+-]+@(company\\.co\\.in|enterprise\\.io)"
    confidence: 0.8
    action: "present_to_analyst"
    enabled: true
    priority: 20
    
  - name: "Salary Field"
    category: "financial"
    type: "hint"
    column_names: ["salary", "compensation", "ctc"]
    confidence: 0.7
    action: "present_to_analyst"
    enabled: true
    priority: 30
```

### Rule Priority

- Rules ordered by priority (lower number = higher priority)
- First matching rule wins
- Priority can be adjusted per organisation
- Rules can be scoped to specific tenants/tables

### Rule Types

1. **Regex** - Pattern matching on field values
2. **Hint** - Column name-based suggestions
3. **Dictionary** - Keyword/list-based detection
4. **ML** - Machine learning model (with human approval)
5. **Composite** - Combined multiple conditions

## Custom Organisation Categories

### Category Definition

Organisations can define custom personal data categories:

```yaml
categories:
  - name: "Customer Reference Number"
    code: "CRN"
    description: "Organisation-specific customer identifier"
    pattern: "CRN-\\d{6}"
    confidence_base: 0.8
    sensitive: true
    
  - name: "Consent Reference"
    code: "CONSENT"
    description: "Consent transaction reference"
    pattern: "CONSENT-\\d{8}-\\d{4}"
    confidence_base: 0.7
    sensitive: false
    
  - name: "Proprietary Metric"
    code: "METRIC"
    description: "Organisation-specific metric"
    sensitive: false
    auto_classify: false
```

### Custom Rule Creation

- Privacy officers can create categories
- DPO approval required for sensitive categories
- Categories map to DPDP Act schedule entries
- Categories versioned with effective dates
- Categories can be exported/imported between tenants

## Classification History

### History Tracking

Every classification change generates a history record:

| Field | Description |
|-------|-------------|
| **History ID** | UUID |
| **Classification ID** | Reference to classification |
| **Previous Version** | Prior classification state |
| **New Version** | Updated classification state |
| **Changed By** | User/role who made change |
| **Changed At** | Timestamp (UTC) |
| **Reason** | Justification for change |
| **Justification** | Detailed reason text |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked discovery/evidence ID |

### Version History Access

- **View all versions** of a classification
- **Compare versions** side-by-side
- **Rollback** to previous version (with approval)
- **Audit trail** for compliance

## Classification Versioning

### Version Schema

Each classification has version metadata:

```json
{
  "classification_id": "uuid",
  "current_version": 3,
  "versions": [
    {
      "version": 1,
      "classified_by": "system",
      "classified_at": "2024-01-15T10:30:00Z",
      "confidence": 0.85,
      "categories": ["contact"],
      "status": "active"
    },
    {
      "version": 2,
      "classified_by": "analyst_john",
      "classified_at": "2024-01-16T14:20:00Z",
      "confidence": 0.9,
      "categories": ["personal_identifier"],
      "status": "active",
      "reason": "Updated based on analyst review"
    },
    {
      "version": 3,
      "classified_by": "analyst_jane",
      "classified_at": "2024-01-1809:45:00Z",
      "confidence": 0.92,
      "categories": ["personal_identifier", "regulatory"],
      "status": "active",
      "reason": "Added regulatory category for DPDP compliance"
    }
  ],
  "head_version": 3,
  "effective_from": "2024-01-15T10:30:00Z",
  "effective_to": null
}
```

### Version Promotions

- **System-generated** → Analyst-reviewed → DPO-approved → Regulatory-approved
- **Each step** has version increment
- **Rollback** to any previous version
- **Effective dates** per version
- **Historical querying** supported

## Risk Indicators

### Classification Risk Flags

| Risk Indicator | Description | Escalation |
|----------------|-------------|------------|
| **Low Confidence** | Classification confidence < 0.5 | Auto-flag for review |
| **Contradictory Patterns** | Multiple categories with similar confidence | Manual review required |
| **Sensitive Category** | Classified as high-sensitivity personal data | DPO notification |
| **Regulatory Category** | Category has specific legal requirements | Legal review |
| **Children's Data** | Involves children's personal data | Parental consent check |
| **Cross-Border Transfer** | Data may be transferred internationally | Transfer impact assessment |
| **Retention Conflict** | Classification conflicts with retention policy | Policy review |

### Risk Scoring

```
Risk Score = f(confidence, sensitivity, regulatory_category, children_involved, cross_border)
```

- **Low Risk**: Score 0-3 - No special action
- **Medium Risk**: Score 4-6 - Analyst review
- **High Risk**: Score 7-8 - DPO/legal review
- **Critical Risk**: Score 9-10 - Senior management approval

## Implementation Roadmap

### Phase 3 – Data Intelligence

1. ✅ Pattern detection engine
2. ✅ Metadata-based detection
3. ✅ Local sample analysis
4. ✅ Confidence scoring
5. ✅ Human validation workflow
6. ✅ Classification history tracking
7. ✅ Versioning support
8. ✅ Risk indicator system
9. ✅ Custom category management
10. ✅ Rule engine configuration
11. ✅ Integration with data discovery output
12. ✅ UI for analyst review and approval

### Phase 8 – Enterprise Hardening

1. AI-assisted classification (with human approval)
2. Advanced ML pattern detection
3. Natural-language rule creation
4. Cross-system classification correlation
5. Real-time classification during data ingest
6. Automated rule optimisation based on feedback
7. Compliance reporting from classification data
8. Integration with retention and erasure workflows