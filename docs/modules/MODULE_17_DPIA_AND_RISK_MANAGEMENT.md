# MODULE 17 – DPIA AND RISK MANAGEMENT

## Overview

This module implements risk management functionality including Data Protection Impact Assessments, processing risk assessments, and risk scoring.

## Data Protection Impact Assessment (DPIA)

### When DPIA is Required

A DPIA is required when processing is likely to result in a high risk to the rights and freedoms of Data Principals. Triggers include:

| Trigger Category | Specific Triggers | DPDP Reference |
|------------------|-------------------|----------------|
| **Special Category Data** | Processing children's data, health data, financial data | DPDP Rule 4, Schedule |
| **Systematic Monitoring** | Large-scale profiling, tracking, behavioural monitoring | DPDP Rule 6 |
| **Large-Scale Processing** | Processing of personal data on a large scale | DPDP Act Section 3 |
| **Biometric Data** | Processing biometric identifiers for identification | DPDP Rules, Children's data |
| **Genetic Data** | Processing genetic data for unique identification | DPDP Rules, Sensitivity |
| **Combined Use** | Combining datasets from multiple sources | DPDP Rule 25 |
| **Evaluation/Scoring** | Automated decisions based on personal data | DPDP Rules, Fair processing |
| **Location Tracking** | Large-scale location monitoring | DPDP Rules, Privacy |
| **Targeted Marketing** | Large-scale direct marketing without consent | DPDP Consent requirements |
| **Children's Data** | Any processing involving children's personal data | DPDP Children's provisions |

### DPIA Workflow

```mermaid
graph TD
    A[Identify High-Risk Processing] --> B[Describe Processing]
    B --> C[Scope Assessment]
    C --> D[Assess Necessity and Proportionality]
    D --> E[Identify Risks]
    E --> F[Risk Evaluation]
    F --> G[Identify Measures]
    G --> H[DPO Review]
    H -->|Approved| I[Implement Measures]
    H -->|Rejected| J[Revise Processing or Implement Additional Measures]
    
    style H decision critical yes
    style G action critical yes
```

### DPIA Report Contents

| Section | Description |
|---------|-------------|
| **DPIA ID** | Unique identifier |
| **Processing Description** | What personal data, why, how long, when, where |
| **Scope** | Which Data Principals, which data categories, which systems |
| **Necessity and Proportionality** | Why this processing is necessary, less intrusive alternatives |
| **Risk Identification** | All identified risks (privacy, security, operational) |
| **Risk Evaluation** | Probability × impact for each risk |
| **Risk Mitigation Measures** | Technical and organisational measures to address risks |
| **Residual Risk** | Risk remaining after mitigation |
| **DPO Signature** | Data Protection Officer approval signature |
| **Date** | DPIA completion date |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Linked evidence items |

### DPIA Risk Scoring

| Risk Level | Probability | Impact | Overall | Action Required |
|------------|-------------|--------|---------|-----------------|
| **Very Low** | Rare ( < 10% ) | Minor (1) | 1-2 | Document, review annually |
| **Low** | Unlikely (10-30%) | Minor (1) | 1-3 | Document, review annually |
| **Medium** | Possible (30-60%) | Moderate (2) | 4-6 | DPO review, mitigation required |
| **High** | Likely (60-90%) | Major (3) | 7-9 | DPO approval, mitigation mandatory, periodic review |
| **Very High** | Almost Certain ( > 90% ) | Severe (4-5) | 10-12 | Senior management, legal review, consider alternative processing |

### DPIA Implementation

1. **Describe processing** - Personal data, purposes, lawful basis, scope
2. **Scope assessment** - Which Data Principals, which categories, which systems
3. **Necessity check** - Is this processing necessary? Less intrusive alternatives?
4. **Risk identification** - Identify all risks (privacy, security, operational)
5. **Risk evaluation** - Probability × impact scoring
6. **Mitigation measures** - Technical and organisational measures
7. **Residual risk** - Risk remaining after mitigation
8. **DPO review** - Data Protection Officer approval
9. **Implementation** - Implement mitigation measures
10. **Periodic review** - Re-assess at defined intervals

## Processing Risk Assessment

### Risk Assessment Framework

Each processing activity is assessed for risk:

| Risk Domain | Assessment Factors | Score Range |
|-------------|-------------------|-------------|
| **Privacy Risk** | Data sensitivity, volume, vulnerable populations | 1-5 |
| **Security Risk** | Current security controls, history of incidents | 1-5 |
| **Compliance Risk** | Legal compliance status, audit history | 1-5 |
| **Operational Risk** | Processing complexity, dependencies, failures history | 1-5 |
| **Reputational Risk** | Potential public impact, media attention | 1-5 |
| **Financial Risk** | Potential fines, compensation costs, remediation costs | 1-5 |

### Overall Risk Score

```
Overall Risk = Σ(domain_score × domain_weight) / number_of_domains
```

Domain weights (adjustable per organisation):

| Domain | Default Weight |
|--------|---------------|
| Privacy | 0.35 |
| Security | 0.25 |
| Compliance | 0.20 |
| Operational | 0.10 |
| Reputational | 0.05 |
| Financial | 0.05 |

### Risk Register

All risks registered in the risk register:

| Risk ID | Processing Activity | Risk Domain | Probability | Impact | Score | Mitigation | Owner | Status | Review Date |
|---------|--------------------|-------------|-------------|--------|-------|------------|-------|--------|-------------|
| RISK-001 | Customer Billing | Privacy | Likely (60%) | Major (3) | 5 | Anonymise data, access controls | DPO | Active | 2024-12-01 |
| RISK-002 | Analytics Processing | Security | Unlikely (10%) | Severe (4) | 5 | Encryption, monitoring | Security Team | Active | 2024-12-01 |
| RISK-003 | Marketing Emails | Compliance | Possible (40%) | Moderate (2) | 4 | Consent management, opt-out | Compliance | Active | 2024-12-01 |

### High-Risk Processing Register

Maintain a register of all high-risk processing activities (score >= 7):

- Automatically populated from risk assessments
- Reviewed quarterly by DPO
- Triggers DPIA requirements
- Monitored for changes in risk profile
- Access restricted to DPO, Legal, Senior Management

## Data Flow Risk Analysis

### Data Flow Risk Mapping

Map personal data flows and associated risks:

```
Data Source → Transfer Method → Processor → Destination → Risk Factors
```

#### Example Data Flow

```
Customer CRM → API Transfer (TLS-encrypted) → Analytics Processor → Data Warehouse
│                                                                              │
│                                                                              ▼
│                                 Risk: Re-identification risk if analytics data combined with other sources
│
▼
Risk Mitigation: Anonymisation/pseudonymisation before analytics, access controls
```

### Data Flow Diagram

Visual representation of all data flows:

1. **Ingress flows** - Data entering the organisation
2. **Egress flows** - Data leaving the organisation
3. **Internal flows** - Data moving between systems
4. **Cross-border flows** - Data transferred internationally
5. **Backup/recovery flows** - Data backup and restoration

Each flow includes:

- Source system and type
- Transfer method and security
- Processors involved
- Destination system and purpose
- Personal data categories
- Risk factors
- Mitigation measures

### Risk Factor Detection

Automated detection of risk factors in data flows:

| Risk Factor | Description | Automated Detection |
|-------------|-------------|---------------------|
| **Unencrypted Transfer** | Data transmitted without encryption | Flag if no TLS |
| **Excessive Recipients** | Data shared with too many parties | Flag if >3 recipients |
| **Cross-Border Without Safeguards** | Data transferred internationally without adequate protection | Flag if no SCC/BCR/consent |
| **Excessive Retention** | Data retained longer than necessary | Flag if retention period exceeded |
| **Excessive Access** | Too many users/roles have access | Flag if access count > threshold |
| **Children's Data in Adult Flows** | Children's data mixed with adult data | Flag if children's categories detected |
| **Sensitive Data Exposure** | Special category personal data in flows | Flag if sensitive categories detected |
| **Lack of Purpose Limitation** | No clear purpose for data flow | Flag if no purpose documented |

## Risk Scoring and Mitigation

### Risk Scoring Methodology

Each risk is scored on two dimensions:

| Dimension | Scale | Description |
|-----------|-------|-------------|
| **Probability** | 1-5 | Likelihood of risk occurring |
| **Impact** | 1-5 | Severity if risk materialises |
| **Overall** | 1-25 | Probability × Impact |

### Risk Treatment Options

| Treatment | Description | When Applied |
|-----------|-------------|--------------|
| **Avoid** | Eliminate the risk entirely (stop the processing) | Risk too high, alternative available |
| **Reduce** | Implement controls to reduce probability/impact | Standard case, controls available |
| **Transfer** | Transfer risk to third party (insurance, contracts) | High financial risk, insurance available |
| **Accept** | Accept risk with documentation and approval | Low risk, disproportionate cost to reduce |
| **Share** | Share risk with other parties (joint controllers) | Specific organisational structures |

### Mitigation Measures

| Category | Measures |
|----------|----------|
| **Technical** | Encryption, access controls, monitoring, DLP, pseudonymisation, anonymisation, secure coding |
| **Organisational** | Policies, procedures, training, DPO appointment, incident response plan, governance structure |
| ** contractual** | DPAs, contracts with clauses, liability provisions, indemnities |
| **Legal** | Compliance with DPDP, regular legal review, regulatory engagement |
| **Governance** | Risk committees, regular reviews, board reporting, audit program |

### Risk Acceptance

High-risk risks may be accepted when:

- Cost of mitigation disproportionate to risk
- Risk is well-understood and controlled
- Alternative processing available but would impact business
- Formal acceptance documented with:
  - Risk acceptance ID
  - Description of risk
  - Reasons for acceptance
  - Mitigation measures still in place
  - DPO approval (required)
  - Legal officer co-approval (if high financial risk)
  - Review date (not exceeding 12 months)
  - Periodic reassessment commitment

### SDF-Related Workflows

Special DPDP Framework (SDF) considerations:

| SDF Element | Related Workflow |
|-------------|-----------------|
| **Children's Data** | Enhanced DPIA, parental consent verification, age verification |
| ** Significant Data Fiduciary** | Additional DPIA, periodic audits, higher transparency |
| **Children's Personal Data** | Age verification, parental consent workflows, heightened consent requirements |
| **Verification Protocols** | Identity verification for data principals, guardian verification for children |
| **Algorithm Systems** | Algorithmic decision impact assessment, bias monitoring |

---

## Implementation Roadmap

### Phase 7 – Security and Incident Management

1. ✅ DPIA workflow engine
2. ✅ Processing risk assessment
3. ✅ Data flow risk analysis
4. ✅ High-risk processing register
5. ✅ Risk scoring methodology
6. ✅ Risk treatment options
7. ✅ Mitigation measures catalog
8. ✅ Risk acceptance workflow
9. ✅ SDF-related workflows
10. ✅ API endpoints for all operations
11. ✅ Integration with incident management
12. ✅ Tenant isolation in risk management
13. ✅ Audit logging of all risk assessments

### Phase 8 – Enterprise Hardening

1. AI-assisted risk scoring and mitigation suggestion
2. Automated data flow risk detection
3. Real-time risk dashboard
4. Integration with threat intelligence feeds
5. Predictive risk trend analysis
6. Cross-risk correlation analysis
7. Risk heatmap visualization
8. Board-level risk reporting
9. Integration with GRC (Governance, Risk, Compliance) platforms
10. Continuous risk monitoring and reassessment