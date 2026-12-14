# Compliance Mapping

**Version:** 1.0  
**Date:** 14 December 2026  
**Status:** Draft - Requires Legal Counsel Review  
**Purpose:** Map DPDP Act 2023 and DPDP Rules 2025 requirements to product controls, evidence, and implementation status.

---

## 1. Legal-Control Catalogue Structure

Per the specification, each control entry contains:

| Field | Description |
|-------|-------------|
| `control_id` | Unique identifier (e.g., `DPDP-ACT-6-1`, `DPDP-RULE-4`) |
| `instrument_name` | DPDP Act 2023 / DPDP Rules 2025 |
| `instrument_type` | Act / Rules / Notification / Amendment |
| `notification_number` | Gazette notification (e.g., G.S.R. 843(E)) |
| `section_or_rule` | Section or rule reference |
| `official_source_url` | MeitY / Gazette / India Code URL |
| `publication_date` | Date published in Gazette |
| `effective_from` | Commencement date (phased) |
| `effective_to` | Superseded date (if applicable) |
| `applicability_conditions` | When this control applies (entity type, threshold, etc.) |
| `plain_language_requirement` | Non-legal summary of the obligation |
| `product_control` | Feature/module implementing this control |
| `evidence_required` | What the platform must produce as proof |
| `interpretation_owner` | Role responsible (Legal Counsel / DPO / Architect) |
| `legal_review_status` | `NOT_REVIEWED` / `REVIEWED` / `LEGAL_REVIEW_REQUIRED` |
| `last_reviewed_at` | Timestamp of last legal review |
| `supersedes_control_id` | If this control replaces another |
| `notes` | Additional context, caveats, customer-configurable aspects |

---

## 2. DPDP Act 2023 - Control Mapping

### 2.1 Commenced Provisions (Baseline: 13 Nov 2025 per G.S.R. 843(E))

| Control ID | Section | Requirement Summary | Product Control | Evidence | Status |
|------------|---------|---------------------|-----------------|----------|--------|
| DPDP-ACT-2 | §2 | Definitions (Data Principal, Fiduciary, Processor, Consent Manager, SDF, Personal Data, Processing) | Data model entities; terminology in UI | Glossary; entity definitions | 🔄 Not Reviewed |
| DPDP-ACT-18 | §18 | Power to call for information | Audit export; evidence repository | Export logs; API audit | 🔄 Not Reviewed |
| DPDP-ACT-19 | §19 | Power to investigate | Incident workspace; evidence preservation | Investigation timeline; evidence log | 🔄 Not Reviewed |
| DPDP-ACT-20 | §20 | Power to search and seize | Not applicable (regulator power) | N/A | 🔄 Not Reviewed |
| DPDP-ACT-21 | §21 | Power to access premises | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-22 | §22 | Penalty provisions | Compliance dashboard; risk register | Penalty tracker; risk evidence | 🔄 Not Reviewed |
| DPDP-ACT-23 | §23 | Adjudication | Not applicable (regulator process) | N/A | 🔄 Not Reviewed |
| DPDP-ACT-24 | §24 | Appellate Tribunal | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-25 | §25 | Offences by companies | Processor register; vendor management | Contract records; due diligence | 🔄 Not Reviewed |
| DPDP-ACT-26 | §26 | Cognizable offences | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-35 | §35 | Protection of action taken in good faith | Audit trail; decision records | Good faith evidence in decisions | 🔄 Not Reviewed |
| DPDP-ACT-36 | §36 | Act to have overriding effect | Legal-control registry supremacy | Registry versioning | 🔄 Not Reviewed |
| DPDP-ACT-37 | §37 | Power to remove difficulties | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-38 | §38 | Power to make rules | Rules registry; versioning | Rules catalogue | 🔄 Not Reviewed |
| DPDP-ACT-39 | §39 | Laying of rules before Parliament | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-40 | §40 | Repeal and savings | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-41 | §41 | Transitional provisions | Migration workflows; legacy data | Migration audit | 🔄 Not Reviewed |
| DPDP-ACT-42 | §42 | Dissolution of Authority | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-43 | §43 | Validation of actions | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-44-1 | §44(1) | Central Government rule-making | Rules registry | Rules catalogue | 🔄 Not Reviewed |
| DPDP-ACT-44-3 | §44(3) | State Government rule-making | Rules registry (state-specific) | Rules catalogue | 🔄 Not Reviewed |

### 2.2 Phased Commencement: 13 Nov 2026 (1 Year)

| Control ID | Section | Requirement Summary | Product Control | Evidence | Status |
|------------|---------|---------------------|-----------------|----------|--------|
| DPDP-ACT-6-9 | §6(9) | Data Fiduciary to implement appropriate technical and organisational measures | Security controls; encryption; access control; policy engine | Security config audit; penetration test report | 🔄 Not Reviewed |
| DPDP-ACT-27-1-d | §27(1)(d) | SDF: Data Protection Impact Assessment | DPIA workflow; risk assessment module | DPIA reports; independent audit evidence | 🔄 Not Reviewed |

### 2.3 Phased Commencement: 13 May 2027 (18 Months) - Main Operational Provisions

| Control ID | Section | Requirement Summary | Product Control | Evidence | Status |
|------------|---------|---------------------|-----------------|----------|--------|
| DPDP-ACT-3 | §3 | Application of Act (territorial scope) | Legal-control registry; applicability config | Registry entries; customer config | 🔄 Not Reviewed |
| DPDP-ACT-4 | §4 | Grounds for processing (consent, legitimate uses) | Purpose registry; lawful basis; consent ledger | Purpose records; consent receipts | 🔄 Not Reviewed |
| DPDP-ACT-5 | §5 | General obligations of Data Fiduciary | Accountability dashboard; processor oversight | Compliance dashboard; processor reviews | 🔄 Not Reviewed |
| DPDP-ACT-6-1 | §6(1) | Lawful processing (consent or legitimate use) | Purpose/basis registry; consent capture | Purpose records; consent events | 🔄 Not Reviewed |
| DPDP-ACT-6-2 | §6(2) | Consent: free, specific, informed, unconditional, unambiguous | Consent UI; notice linkage; no pre-ticked | Consent receipts; notice version link | 🔄 Not Reviewed |
| DPDP-ACT-6-3 | §6(3) | Consent withdrawal | Withdrawal workflow; propagation; evidence | Withdrawal events; propagation status | 🔄 Not Reviewed |
| DPDP-ACT-6-4 | §6(4) | Proof of consent | Consent ledger; append-only history | Consent receipts; audit trail | 🔄 Not Reviewed |
| DPDP-ACT-6-5 | §6(5) | Consent Manager registration | Not a product feature (statutory role) | Documentation: not a Consent Manager | 🔄 Not Reviewed |
| DPDP-ACT-6-6 | §6(6) | Deemed consent / legitimate uses | Legitimate use registry; rationale capture | Legitimate use records; approvals | 🔄 Not Reviewed |
| DPDP-ACT-6-7 | §6(7) | Certain legitimate uses (voluntary, state, legal obligation, etc.) | Legitimate use categories; evidence | Use case records; legal rationale | 🔄 Not Reviewed |
| DPDP-ACT-6-8 | §6(8) | Data Principal rights | Rights portal; workflow engine | Case records; response evidence | 🔄 Not Reviewed |
| DPDP-ACT-6-10 | §6(10) | Data Fiduciary obligations (accuracy, completeness, consistency) | Data quality; correction workflow | Correction cases; quality metrics | 🔄 Not Reviewed |
| DPDP-ACT-7 | §7 | Children's data | Age verification; guardian consent; restrictions | Age check records; guardian workflows | 🔄 Not Reviewed |
| DPDP-ACT-8 | §8 | Significant Data Fiduciary obligations | SDF feature flag; DPO; independent audit; DPIA | DPO record; audit reports; DPIAs | 🔄 Not Reviewed |
| DPDP-ACT-9 | §9 | Notice to Data Principal | Notice builder; versioning; delivery evidence | Published notices; delivery logs | 🔄 Not Reviewed |
| DPDP-ACT-10 | §10 | Data Principal rights (access, correction, erasure, grievance, nomination) | Rights portal; case management | Case records; response evidence | 🔄 Not Reviewed |
| DPDP-ACT-11 | §11 | Right to nominate | Nomination workflow; verification | Nomination records; verification evidence | 🔄 Not Reviewed |
| DPDP-ACT-12 | §12 | Data Fiduciary obligations (security, breach, retention) | Security controls; incident workflow; retention engine | Security config; incident records; retention policies | 🔄 Not Reviewed |
| DPDP-ACT-13 | §13 | Data Processor obligations | Processor register; DPA; security clauses | Processor records; contracts; assessments | 🔄 Not Reviewed |
| DPDP-ACT-14 | §14 | Cross-border transfer | Transfer inventory; restriction checks | Transfer records; restriction config | 🔄 Not Reviewed |
| DPDP-ACT-15 | §15 | Exemptions (state, research, etc.) | Exemption registry; legal review | Exemption records; legal opinions | 🔄 Not Reviewed |
| DPDP-ACT-16 | §16 | Power to issue directions | Not applicable (regulator) | N/A | 🔄 Not Reviewed |
| DPDP-ACT-17 | §17 | Appeals | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-27 | §27 | SDF additional duties (DPO, audit, DPIA, algorithmic inventory) | SDF module; DPO assignment; audit workflow | DPO record; audit schedule; DPIAs | 🔄 Not Reviewed |
| DPDP-ACT-28 | §28 | Data Protection Board | Not applicable (regulator) | N/A | 🔄 Not Reviewed |
| DPDP-ACT-29 | §29 | Board composition | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-30 | §30 | Board powers | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-31 | §31 | Board procedure | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-32 | §32 | Board orders | Incident/breach response; compliance | Board direction records | 🔄 Not Reviewed |
| DPDP-ACT-33 | §33 | Penalties | Risk register; compliance tracking | Penalty exposure assessment | 🔄 Not Reviewed |
| DPDP-ACT-34 | §34 | Crediting of penalties | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-ACT-44-2 | §44(2) | Rule-making for SDF | SDF rules registry | Rules catalogue | 🔄 Not Reviewed |

---

## 3. DPDP Rules 2025 - Control Mapping

### 3.1 Commenced Provisions (Baseline: 14 Nov 2025 per G.S.R. 846(E))

| Control ID | Rule | Requirement Summary | Product Control | Evidence | Status |
|------------|------|---------------------|-----------------|----------|--------|
| DPDP-RULE-1 | Rule 1 | Short title, commencement | Versioned rules registry | Rules catalogue | 🔄 Not Reviewed |
| DPDP-RULE-2 | Rule 2 | Definitions | Terminology in UI; data model | Glossary; entity definitions | 🔄 Not Reviewed |
| DPDP-RULE-17 | Rule 17 | Notice requirements (content, language, accessibility) | Notice builder; templates; language variants | Published notices; delivery evidence | 🔄 Not Reviewed |
| DPDP-RULE-18 | Rule 18 | Consent requirements (granular, clear, withdrawable) | Consent UI; purpose-specific; withdrawal | Consent receipts; withdrawal events | 🔄 Not Reviewed |
| DPDP-RULE-19 | Rule 19 | Consent Manager obligations | Not applicable (statutory role) | Documentation | 🔄 Not Reviewed |
| DPDP-RULE-20 | Rule 20 | Rights of Data Principal (procedure) | Rights workflow; identity verification | Case records; verification logs | 🔄 Not Reviewed |
| DPDP-RULE-21 | Rule 21 | Grievance redressal | Grievance workflow; officer assignment | Grievance cases; response evidence | 🔄 Not Reviewed |

### 3.2 Phased Commencement: 13 Nov 2026 (1 Year)

| Control ID | Rule | Requirement Summary | Product Control | Evidence | Status |
|------------|------|---------------------|-----------------|----------|--------|
| DPDP-RULE-4 | Rule 4 | Security safeguards (encryption, masking, access control, logs, monitoring, backups, processor contracts, log retention) | Security controls; encryption; masking; audit logs; backup; processor contracts | Security config; encryption audit; log retention policy; backup test reports | 🔄 Not Reviewed |

### 3.3 Phased Commencement: 13 May 2027 (18 Months)

| Control ID | Rule | Requirement Summary | Product Control | Evidence | Status |
|------------|------|---------------------|-----------------|----------|--------|
| DPDP-RULE-3 | Rule 3 | Processing activity register (RoPA-style) | Processing activity register | Activity records; approvals; versions | 🔄 Not Reviewed |
| DPDP-RULE-5 | Rule 5 | Data Principal rights procedure details | Rights workflow; timelines; verification | Case SLA tracking; response evidence | 🔄 Not Reviewed |
| DPDP-RULE-6 | Rule 6 | Children's data (age verification, guardian consent) | Age verification; guardian workflow | Age check records; guardian consent | 🔄 Not Reviewed |
| DPDP-RULE-7 | Rule 7 | SDF obligations (DPO, audit, DPIA) | SDF module; DPO; independent audit; DPIA | DPO record; audit reports; DPIAs | 🔄 Not Reviewed |
| DPDP-RULE-8 | Rule 8 | Data breach notification (awareness, timeline, Board intimation, 72hr detail) | Incident workflow; deadline calculator; approval | Incident timeline; notification evidence | 🔄 Not Reviewed |
| DPDP-RULE-9 | Rule 9 | Data retention and erasure | Retention engine; legal hold; deletion workflow | Retention policies; deletion evidence | 🔄 Not Reviewed |
| DPDP-RULE-10 | Rule 10 | Data Processor contract requirements | Processor register; DPA templates; clauses | Contract records; clause compliance | 🔄 Not Reviewed |
| DPDP-RULE-11 | Rule 11 | Cross-border transfer | Transfer register; restriction checks | Transfer records; restriction config | 🔄 Not Reviewed |
| DPDP-RULE-12 | Rule 12 | Data localisation (if notified) | Transfer restrictions; residency config | Residency config; transfer blocks | 🔄 Not Reviewed |
| DPDP-RULE-13 | Rule 13 | Consent Manager registration process | Not applicable | Documentation | 🔄 Not Reviewed |
| DPDP-RULE-14 | Rule 14 | Consent Manager obligations | Not applicable | Documentation | 🔄 Not Reviewed |
| DPDP-RULE-15 | Rule 15 | Appeal to Board | Not applicable | N/A | 🔄 Not Reviewed |
| DPDP-RULE-16 | Rule 16 | Penalty factors | Risk register; compliance evidence | Penalty exposure assessment | 🔄 Not Reviewed |
| DPDP-RULE-22 | Rule 22 | Miscellaneous (records, registers) | Audit trail; registers | Audit exports; register completeness | 🔄 Not Reviewed |
| DPDP-RULE-23 | Rule 23 | Repeal and savings | Migration workflows | Migration audit | 🔄 Not Reviewed |

---

## 4. Control Classification

Each control is classified as one of:

| Classification | Description | Examples |
|----------------|-------------|----------|
| **STATUTORY_REQUIREMENT** | Direct legal obligation under DPDP Act/Rules | §6 consent, §8 SDF duties, Rule 4 security |
| **CUSTOMER_POLICY** | Customer-defined policy beyond statute | Stricter retention, additional approvals |
| **RECOMMENDED_PRACTICE** | Security/privacy best practice (ISO 27001, NIST) | Encryption at rest, MFA, pen testing |
| **OPTIONAL_CAPABILITY** | Product feature not mandated | Advanced analytics, AI classification suggestions |

**Mapping Principle:** The platform must clearly distinguish these in UI, documentation, and compliance reports. Never present a RECOMMENDED_PRACTICE as a STATUTORY_REQUIREMENT.

---

## 5. Implementation Status Tracking

| Control ID | Classification | Product Module | Implementation Stage | Test Coverage | Legal Review |
|------------|----------------|----------------|---------------------|---------------|--------------|
| DPDP-ACT-6-1 | STATUTORY_REQUIREMENT | Purpose Registry, Consent | Stage 5 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-6-2 | STATUTORY_REQUIREMENT | Consent UI, Notice Linkage | Stage 5 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-6-3 | STATUTORY_REQUIREMENT | Withdrawal Workflow | Stage 5 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-7 | STATUTORY_REQUIREMENT | Children's Data Workflow | Stage 4 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-8 | STATUTORY_REQUIREMENT | SDF Module (feature flag) | Stage 8 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-9 | STATUTORY_REQUIREMENT | Notice Management | Stage 5 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-10 | STATUTORY_REQUIREMENT | Rights Portal | Stage 6 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-11 | STATUTORY_REQUIREMENT | Nomination Workflow | Stage 6 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-12 | STATUTORY_REQUIREMENT | Security, Incident, Retention | Stages 2,7,8 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-13 | STATUTORY_REQUIREMENT | Processor Register | Stage 7 | 🔄 Planned | 🔄 Pending |
| DPDP-ACT-14 | STATUTORY_REQUIREMENT | Cross-border Transfer | Stage 4 | 🔄 Planned | 🔄 Pending |
| DPDP-RULE-3 | STATUTORY_REQUIREMENT | Processing Activity Register | Stage 4 | 🔄 Planned | 🔄 Pending |
| DPDP-RULE-4 | STATUTORY_REQUIREMENT | Security Safeguards | Stage 1,2 | 🔄 Planned | 🔄 Pending |
| DPDP-RULE-8 | STATUTORY_REQUIREMENT | Breach Notification | Stage 8 | 🔄 Planned | 🔄 Pending |
| DPDP-RULE-9 | STATUTORY_REQUIREMENT | Retention & Erasure | Stage 7 | 🔄 Planned | 🔄 Pending |
| DPDP-RULE-10 | STATUTORY_REQUIREMENT | Processor Contracts | Stage 7 | 🔄 Planned | 🔄 Pending |

---

## 6. Customer-Configurable Applicability

The following controls require customer-specific applicability determination:

| Control ID | Applicability Condition | Configuration Point |
|------------|------------------------|---------------------|
| DPDP-ACT-3 | Territorial scope (India/overseas) | Tenant legal entity jurisdiction |
| DPDP-ACT-8 | SDF notification received | Legal-control registry; feature flag |
| DPDP-ACT-14 | Cross-border transfer restrictions | Government notification registry |
| DPDP-ACT-15 | Exemptions (state, research, etc.) | Legal-control registry; customer legal review |
| DPDP-RULE-7 | SDF obligations | DPDP-ACT-8 flag |
| DPDP-RULE-12 | Data localisation | Government notification registry |

---

## 7. Evidence Requirements for Audit

| Evidence Type | Controls Supported | Storage | Retention |
|---------------|-------------------|---------|-----------|
| Consent receipts | DPDP-ACT-6-2, 6-4, Rule 18 | Encrypted object store | Per retention policy |
| Notice versions & delivery | DPDP-ACT-9, Rule 17 | Encrypted object store | Per retention policy |
| Rights case records | DPDP-ACT-10, Rule 5, 20 | PostgreSQL + object store | Per retention policy |
| Processing activity register | DPDP-ACT-5, Rule 3 | PostgreSQL | Per retention policy |
| Incident/breach timeline | DPDP-ACT-12, Rule 8 | PostgreSQL + object store | 1 year minimum (Rule 4) |
| Processor contracts & assessments | DPDP-ACT-13, Rule 10 | Encrypted object store | Per retention policy |
| Security configuration audits | DPDP-ACT-6-9, Rule 4 | PostgreSQL + object store | Per retention policy |
| Deletion verification | DPDP-ACT-12, Rule 9 | PostgreSQL + object store | Per retention policy |
| Audit event log (append-only) | All controls | SIEM / append-only archive | 1 year minimum (Rule 4) |

---

## 8. Legal Review Checkpoints

| Checkpoint | Controls | Reviewer | Timing |
|------------|----------|----------|--------|
| Stage 0 Gate | All statutory controls | Qualified Indian Privacy Counsel | Before Stage 1 |
| Stage 1 Gate | Security controls (Rule 4, §6(9)) | Counsel + Security Architect | Before Stage 2 |
| Stage 3 Gate | Discovery, classification (minimisation) | Counsel + DPO | Before Stage 4 |
| Stage 5 Gate | Consent, notice, withdrawal | Counsel + DPO | Before Stage 6 |
| Stage 6 Gate | Rights, erasure, grievance | Counsel + DPO | Before Stage 7 |
| Stage 7 Gate | Retention, deletion, legal hold | Counsel + DPO | Before Stage 8 |
| Stage 8 Gate | Breach notification, SDF | Counsel + DPO | Before Stage 9 |
| Pre-Production | All implemented controls | Counsel + Independent Auditor | Before production deploy |

---

## 9. Notes and Caveats

1. **Consent Manager ≠ Consent Feature**: The platform's consent management feature does not confer statutory Consent Manager status. This must be documented in UI, contracts, and marketing.

2. **No Automatic Legal Decisions**: The platform flags gaps and suggests actions. Qualified human review is required for: legal basis selection, erasure exceptions, breach notification, SDF applicability.

3. **Versioned Legal Controls**: No legal deadline or interpretation is hard-coded. All effective dates, applicability conditions, and rule versions are stored in the legal-control registry with customer-configurable overrides.

4. **Cross-Border Transfers**: Do not assume blanket India-only localisation. Implement configurable restrictions based on actual government notifications.

5. **Children's Data**: Age verification and guardian workflows are configurable per customer policy and applicable law. Avoid behavioural tracking/targeted advertising where prohibited.

6. **SDF Features**: Only enabled when customer is actually notified as SDF. Not a default for all tenants.

7. **Retention Schedules**: Rules prescribe specific schedules for specified classes. These are configurable per customer category and must be reviewed against current law.

8. **Breach Deadlines**: Calculated from awareness time using versioned rules. System prepares notification; authorised officer approves.

---

## 10. Next Actions

1. Engage qualified Indian privacy counsel for legal review of all STATUTORY_REQUIREMENT controls
2. Validate commencement dates against current Gazette of India publications
3. Confirm customer-specific applicability for configurable controls (PO-07, PO-08)
4. Draft legal-control registry schema and API (Stage 1)
5. Create compliance mapping test cases for each control (Stage 1+)