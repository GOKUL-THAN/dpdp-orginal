# MODULE 5 – DATA DISCOVERY ENGINE

## Overview

This module implements an advanced data discovery system that identifies and catalogues data sources, schemas, tables, columns, files, and cloud resources across distributed infrastructure.

## Scanning Modes

### 1. Inventory-Only Scanning

**Purpose**: Discover data sources and basic metadata without examining content.

**Scope**:
- List databases, schemas, tables
- Record database types and versions
- Note connection parameters (without credentials)
- Capture resource locations
- No content examination

**Use Cases**:
- Initial platform onboarding
- Resource inventory
- Connection validation

**Data Collected**:
- Database types (PostgreSQL, MySQL, SQL Server, Oracle, MongoDB, etc.)
- Hostnames and ports
- Schema names
- Table names
- Basic resource metadata

**Confidence**: High (structural metadata only)

---

### 2. Metadata Scanning

**Purpose**: Discover schema structure and column-level metadata.

**Scope**:
- All inventory-only data
- Column names and data types
- Not-null constraints
- Primary key information
- Foreign key relationships
- Index definitions
- View definitions
- Stored procedures and functions

**Use Cases**:
- Schema discovery
- Data inventory population
- Classification rule generation

**Data Collected**:
- Column names per table
- SQL data types (varchar, int, date, etc.)
- Constraint information
- Index details
- Relationship mappings

**Confidence**: High (structural metadata from database)

---

### 3. Approved Local Sampling

**Purpose**: Examine a limited, masked sample of data content for personal-data indicators.

**Scope**:
- All metadata scanning data
- Sample rows with PII masking
- Pattern detection on masked samples
- Confidence score calculation
- No raw PII transmitted

**Use Cases**:
- Classification hint generation
- Pattern discovery
- Rule optimisation

**Data Collected**:
- Masked sample values (PII replaced with redacted markers)
- Pattern match results
- Confidence scores per field
- Category assignments (with masks)

**Confidence**: Medium-High (pattern-based, masked)

**Sample Masking Rules**:
- Email addresses: `user@domain.com` → `user@[REDACTED].com`
- Phone numbers: `+1-555-0123` → `+1-555-[REDACTED]`
- Aadhaar numbers: `1234-5678-9012` → `xxxx-xxxx-9012`
- Payment card: `4111-1111-1111-1111` → `xxxx-xxxx-xxxx-1111`
- Personal names: `John Smith` → `[REDACTED]`

---

### 4. Explicitly Authorised Remediation

**Purpose**: Authorised actions to remediate or correct detected issues.

**Scope**:
- All previous scanning modes
- Authorised data correction
- Authorised data masking
- Authorised anonymisation
- Approved deletion workflows

**Use Cases**:
- Correct misclassified fields
- Apply masking to sensitive columns
- Anonymise test data
- Fix schema issues

**Requirements**:
- Dual approval for destructive actions
- Full audit trail
- Evidence documentation
- Data Principal notification where applicable

**Confidence**: Variable (authorisation-dependent)

---

## Personal Data Categories Detected

### Contact Information

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **Email Addresses** | `^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$` | email_address, email |
| **Phone Numbers** | `^[\+]?[0-9\s\-\(\)]+$` | phone, mobile, contact_number |
| **Postal Addresses** | Street, city, state, postal code patterns | address, delivery_address |
| **Aadhaar Numbers** | 12-digit numeric (possibly segmented) | aadhaar, uid |
| **PAN Numbers** | 10-character alphanumeric (Indian) | pan, permanent_account_number |

### Financial Identifiers

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **Payment Card Numbers** | Luhn algorithm + 16-digit pattern | card_number, cc_number |
| **Bank Account Numbers** | Variable length, bank-specific | account_number, bank_account |
| **IFSC Codes** | 11-character alphanumeric (Indian) | ifsc_code |
| **Tax Identification Numbers** | Variable by jurisdiction | tin, tax_id |

### Employee Information

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **Employee IDs** | Company-specific patterns | employee_id, emp_id |
| **Salary Information** | Numeric, typically positive | salary, compensation |
| **Employee Names** | Name pattern detection | name, full_name |
| **Job Titles** | Text classification | title, position |

### Identity-Related Information

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **Aadhaar Numbers** | 12-digit Indian ID | aadhaar_uid |
| **Passport Numbers** | Alphanumeric, country-specific | passport, passport_number |
| **Driver's License** | Variable by jurisdiction | license_number, driver_license |
| **User IDs** | System-generated identifiers | user_id, login_id |

### Location Information

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **GPS Coordinates** | `^\d+\.\d+,\d+\.\d+$` | latitude, longitude, gps |
| **IP Addresses** | IPv4/IPv6 patterns | ip_address, client_ip |
| **Physical Addresses** | Street, city, state, postal | address, delivery_address |
| **Region/City** | Text-based location data | city, state, region |

### Children's Personal Data Indicators

| Category | Detection Considerations | Example Fields |
|----------|-------------------------|----------------|
| **Age Indicators** | Birth date, age columns | birth_date, age |
| **Guardian Information** | Parent/guardian name, contact | guardian_name, guardian_contact |
| **School Information** | School name, district, ID | school, education_id |
| **Parental Consent Flags** | Boolean flags for consent | parental_consent, guardian_approval |

### Authentication-Related Information

| Category | Detection Patterns | Example Fields |
|----------|-------------------|----------------|
| **Password Hashes** | Known hash algorithms | password_hash, pwd_hash |
| **Authentication Tokens** | JWT, API key patterns | token, auth_token |
| **API Keys** | 32-40 character alphanumeric | api_key, apikey |
| **Secret Keys** | Base64-encoded secrets | secret_key, signing_key |

### Other Configurable Personal-Data Categories

- Custom regex patterns per organisation
- Dictionary-based detection (organisation-specific terms)
- Machine learning-assisted classification (confidence-scored)
- User-defined category mappings
- Jurisdiction-specific personal data identifiers

---

## Scan Scheduling

### Scheduling Options

| Schedule Type | Frequency | Scope | Triggers |
|--------------|-----------|-------|----------|
| **Full Scan** | Configurable (daily/weekly/monthly) | All connected sources | Schedule trigger |
| **Incremental Scan** | Every 15 minutes/hour | Changed/new resources | Database change events, queue |
| **On-Demand Scan** | Manual | Selected resources | UI trigger, API call |
| **Event-Triggered** | Real-time | Specific events | Table DDL change, new schema |

### Scheduling Configuration

```yaml
scanning:
  schedule:
    mode: "incremental"  # full, incremental, on_demand, event_triggered
    frequency: "hourly"  # daily, hourly, weekly, monthly
    crontab: "0 2 * * *"  # 2 AM daily
    incremental_strategy: "timestamp_based"  # timestamp_based, lsn_based, trigger_based
    
  sources:
    postgres:
      enabled: true
      tables: ["public.customer", "public.orders"]
      schemas: ["public"]
      exclude_tables: ["public.internal_logs"]
      
    aws_rds:
      enabled: true
      instances: ["prod-db-1", "prod-db-2"]
      tables: ["sales", "customers"]
      
    azure_sql:
      enabled: true
      databases: ["DPPDB", "ComplianceDB"]
```

### Incremental Scanning Strategies

1. **Timestamp-based**: Track `last_modified` or `updated_at` columns
2. **LSN-based**: Use Log Sequence Numbers (PostgreSQL/WAL)
3. **Trigger-based**: Database change triggers
4. **Checksum-based**: Row/block checksum comparison

### Scan History

Each scan records:
- Scan ID
- Initiator (user/system)
- Tenant scope
- Scan mode (full/incremental/ondemand)
- Start/end timestamp
- Resources scanned
- Records examined
- Personal-data fields discovered
- Classification results
- Errors/warnings
- Correlation ID

### Scan Coverage

- **Percentage of resources** scanned
- **Percentage of tables** covered
- **Percentage of columns** analysed
- **Last scan per resource**
- **Coverage trends** over time
- **Gaps identification** (resources not scanned)

### Failed Scan Management

- **Error categorisation** (network, permission, syntax, etc.)
- **Automatic retry** with exponential backoff
- **Manual retry** option in UI
- **Escalation** for repeated failures
- **Skip and continue** option
- **Failure history** per resource
- **Notification** to organisation admin

### Duplicate Detection

- **Resource deduplication** (same database not scanned twice)
- **Schema deduplication** (same schema across connectors)
- **Table deduplication** (same table in multiple schemas handled)
- **Scan ID uniqueness** guaranteed
- **Historical tracking** of scanned resources

### Discovery Lineage

Track discovery provenance:

```
SOURCE → CONNECTOR → METADATA → CLASSIFICATION → INVENTORY → INVENTORY VERSION
```

- **Source identifier** (connector ID, agent ID)
- **Discovery timestamp**
- **Schema version** at discovery time
- **Scan version** (incremental update number)
- **Previous version** reference (for rollback)

### Resource Ownership

- **Owner assignment** per resource
- **Data owner** responsibility
- **System owner** responsibility
- **Team ownership** assignment
- **Escalation path** for ownership questions

### Data Source Health

- **Connection status** (online/offline/error)
- **Last successful scan** timestamp
- **Scan success rate** (percentage)
- **Error frequency** per source
- **Performance impact** on source systems
- **Health score** (0-100)
- **Alert thresholds** for degradation

---

## Discovery Evidence

Each discovery event generates evidence:

| Field | Description |
|-------|-------------|
| **Evidence ID** | UUID |
| **Scan ID** | Reference to scan |
| **Resource ID** | Database/table/column ID |
| **Discovered At** | Timestamp |
| **Conducted By** | Connector/Agent ID |
| **Scan Mode** | Full/incremental/ondemand |
| **Findings** | List of detected items |
| **Classification** | Initial classification hints |
| **Confidence** | Aggregate confidence score |
| **Correlation ID** | Request trace ID |
| **Evidence Reference** | Hash of discovery data |

Evidence is stored in the append-only audit architecture (see Module 18).

---

## Implementation Roadmap

### Phase 3 – Data Intelligence

1. ✅ Scan scheduling engine
2. ✅ Incremental scanning support
3. ✅ Four scanning modes implemented
4. ✅ Personal data category detection
5. ✅ Confidence scoring system
6. ✅ Human review workflow
7. ✅ Scan history and coverage tracking
8. ✅ Failed scan management
9. ✅ Duplicate detection
10. ✅ Discovery lineage tracking
11. ✅ Resource ownership assignment
12. ✅ Data source health monitoring
13. ✅ Scan evidence generation and storage

### Phase 8 – Enterprise Hardening

1. AI-assisted discovery recommendations
2. Advanced pattern detection (ML-integrated)
3. Natural-language inventory search
4. Cross-resource correlation
5. Real-time event-triggered scanning
6. Performance optimisation for large estates
7. Connector-specific discovery optimisations
8. Compliance evidence automation