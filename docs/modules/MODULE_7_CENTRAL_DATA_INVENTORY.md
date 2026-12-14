# MODULE 7 – CENTRAL DATA INVENTORY

## Overview

This module implements a unified data inventory across all infrastructure, providing a single pane of glass for discovering, tracking, and managing data assets across the organisation.

## Inventory Display Structure

### Core Inventory Fields

| Field | Description | Example |
|-------|-------------|---------|
| **Organisation** | Tenant organisation identifier | Global Minds India Pvt Ltd |
| **Department** | Organisational department | Engineering / Legal / HR |
| **Cloud Provider** | Cloud platform if applicable | AWS / Azure / GCP / On-Premises |
| **Region** | Geographical region | ap-south-1, us-east-1, eu-west-1 |
| **Data Centre** | Physical or logical data centre | DC-Mumbai-01, HQ-Security |
| **Database** | Database instance name | CustomerDB, ProductionDB |
| **Application** | Application using the data | CRM, ERP, Custom-APP |
| **Dataset** | Logical dataset name | Customer Records, Order History |
| **Table** | Physical table name | customers, orders, users |
| **Column** | Specific column name | email_address, phone_number |
| **Data Category** | Classified category | contact, financial, identity |
| **Data Owner** | Individual responsible | Jane Smith, CTO Office |
| **System Owner** | System responsible | IT Infrastructure Team |
| **Processing Purpose** | Business purpose | Customer service, Billing |
| **Retention Policy** | How long to keep | 7 years, until withdrawal |
| **Data Recipients** | Third parties receiving data | Analytics vendor, Payment gateway |
| **Classification Confidence** | Confidence score | 0.92, 0.75 |
| **Last Scan** | When last scanned | 2024-01-15T10:30:00Z |
| **Source Health** | Connector/agent status | Online / Offline / Error |

### Visual Data Lineage

```
SOURCE → DATABASE → APPLICATION → PROCESSOR → DESTINATION
```

#### Example Lineage Flow

```
1. On-Premises PostgreSQL (Source)
   └─▶ Connector Agent (mTLS)
       └─▶ Metadata Discovery
           └─▶ Classification
               └─▶ Data Inventory Entry
                   └─▶ Processing Activity Register
                       └─▶ Purpose: Customer Billing
                           └─▶ Lawful Basis: Consent / Contract
                               └─▶ Privacy Notice: Version 2.1
                                   └─▶ Consent Events
                                       └─▶ Data Principal Rights
                                           └─▶ Erasure Requests
                                               └─▶ Audit Evidence
```

#### Connector-to-Inventory Flow

```
Connector Agent Discovers
       │
       ▼
Metadata Extracted (tables, columns, types)
       │
       ▼
Classification Applied (patterns, confidence)
       │
       ▼
Inventory Record Created
       │
       ▼
Lineage Relationships Established
       │
       ▼
Inventory Updated (real-time/batch)
       │
       ▼
Dashboards & Reports Populate
```

### Connected Systems and Relationships

The inventory tracks relationships between:

| Relationship Type | Description | Example |
|-------------------|-------------|---------|
| **Upstream** | Systems providing data to this source | CRM → CustomerDB |
| **Downstream** | Systems consuming data from this source | Analytics, Reporting |
| **Peer** | Same category, different instance | DB-Primary, DB-Replica |
| **Parent** | Higher-level aggregation | CustomerDB → Customer Tables |
| **Child** | More granular subset | customers → customer_emails |
| **Processing Link** | Linked to processing activity | Order Table → Billing Purpose |
| **Notice Link** | Linked to privacy notice | Customer Data → Consent Notice v2.1 |
| **Consent Link** | Linked to consent events | Customer Record → Consent ID C-1234 |
| **Retention Link** | Linked to retention policy | Customer Data → 7-Year Retention |
| **Erasure Link** | Linked to erasure requests | Customer Record → Request R-5678 |
| **Risk Link** | Associated risk assessments | Customer Data → Risk Score 5/10 |

### Interactive Filtering and Search

#### Filter Categories

| Filter Dimension | Available Values | Example |
|------------------|------------------|---------|
| **Organisation** | All registered tenants | Global Minds, Acme Corp |
| **Department** | All departments | Engineering, Legal, HR, Finance |
| **Cloud Provider** | All providers | AWS, Azure, GCP, On-Premises |
| **Region** | All regions | ap-south-1, us-east-1, eu-west-1 |
| **Data Category** | All categories | contact, financial, identity, regulatory |
| **Classification Confidence** | confidence ranges | >0.9, 0.7-0.9, <0.7 |
| **Data Owner** | All owners | Specific user names |
| **System Owner** | All owners | Specific team names |
| **Processing Purpose** | All purposes | Billing, Customer Service, Analytics |
| **Retention Policy** | All policies | 7 years, indefinite, until withdrawal |
| **Last Scan** | Date ranges | Last 24 hours, Last week, Specific date |
| **Source Health** | Health status | Online, Offline, Error |
| **Tenant** | Tenant ID | Tenant-A, Tenant-B |

#### Search Operators

- **Free-text search** across column names, table names, descriptions
- **Boolean operators** (AND, OR, NOT)
- **Proximity search** for related items
- **Range filters** (for confidence scores, dates, confidence)
- **Saved searches** for recurring queries

### Export and Reporting

#### Export Formats

| Format | Use Case |
|--------|----------|
| **CSV** | Data analysis, spreadsheet import |
| **JSON** | API consumption, further processing |
| **Excel** | Reporting, stakeholder sharing |
| **PDF** | Formal reports, audit documentation |
| **XML** | Legacy system integration |

#### Export Capabilities

- **Selective column export** (choose which fields to include)
- **Filtered export** (apply search filters before exporting)
- **Scheduled exports** (automated regular exports)
- **Generated with correlation IDs** (for audit tracing)
- **Evidence attachments** (include linked evidence references)

#### Standard Reports

1. **Inventory Summary** - Total records, by organisation, by category
2. **Classification Distribution** - By confidence tier, by category
3. **Scan Coverage Report** - Resources scanned, coverage percentage
4. **Data Owner Report** - Ownership assignments, accountability
5. **Retention Compliance** - Policies vs. actual retention
6. **Lineage Report** - Data flow visualisations
7. **Risk Assessment** - Classification risks, escalation status
8. **Compliance Gap Analysis** - Missing controls, open issues

### Department-Wise and Organisation-Wise Reporting

#### Department Reports

```
Engineering Department:
- Total datasets: 45
- Classified personal data: 23 (51%)
- High confidence classifications: 15
- Unclassified fields: 22
- Pending rights requests: 3
- Open retention exceptions: 1

Legal Department:
- Total datasets: 12
- Classified personal data: 12 (100%)
- High confidence classifications: 12
- Unclassified fields: 0
- Pending rights requests: 0
- Open retention exceptions: 0
```

#### Organisation-Wise Reports

```
Global Minds Group (All Tenants):
- Total connected systems: 23
- Total discovered datasets: 1,247
- Classified personal-data fields: 342 (27%)
- High confidence (>=0.9): 218 (64% of classified)
- Unclassified fields: 673 (54% of total)
- Processing activities: 89
- Purposes without approval: 12
- Consent status: 647 active consents, 42 withdrawals
- Open rights requests: 8
- Pending grievances: 2
- Retention exceptions: 3
- Active incidents: 0
- Audit evidence coverage: 94%
- Connector health: 96% online
- Cloud distribution: AWS: 12, Azure: 8, On-Premises: 3
```

### Inventory API Endpoints

```
/api/v1/inventory
/api/v1/inventory/{resource_id}
/api/v1/inventory/search
/api/v1/inventory/filters
/api/v1/inventory/lineage/{resource_id}
/api/v1/inventory/reports/summary
/api/v1/inventory/reports/classification-distribution
/api/v1/inventory/reports/coverage
/api/v1/inventory/reports/ownership
/api/v1/inventory/reports/retention
```

### Inventory Data Model

```typescript
interface InventoryRecord {
  id: string;                    // UUID
  organisation_id: string;      // Tenant ID
  department: string;           // Department name
  cloud_provider: 'AWS' | 'Azure' | 'GCP' | 'On-Premises';
  region: string;               // Cloud region or on-prem location
  data_centre: string;          // Data centre identifier
  database_id: string;          // Database instance ID
  application_id: string;       // Application ID
  dataset_id: string;           // Dataset ID
  table_name: string;           // Table name
  column_name: string;          // Column name
  data_category: string;        // Classified category
  data_subcategory: string;     // Optional subcategory
  data_owner_id: string;        // User ID of data owner
  system_owner_id: string;      // User ID of system owner
  processing_purpose_id: string; // Purpose ID
  retention_policy_id: string;  // Retention policy ID
  data_recipients: string[];     // Recipient IDs/orgs
  classification_confidence: number; // 0.0 - 1.0
  last_scan: string;            // ISO timestamp
  source_health: 'online' | 'offline' | 'error';
  last_modified: string;        // ISO timestamp
  version: number;              // Version number for updates
  lineage: InventoryLineage;    // Relationships
  tags: string[];               // User-defined tags
  metadata: Record<string, any>; // Additional metadata
}
```

### Inventory Versioning

- Each inventory record has version history
- Changes tracked with user/role and timestamp
- Rollback to previous version supported
- Historical querying for trend analysis
- Effective dates for policy changes

### Inventory Security

- **Tenant isolation** - Each tenant sees only their inventory records
- **Role-based access** - Filters based on user role/permissions
- **Sensitive field masking** - Confidence scores, categories may be restricted
- **Audit all access** - Every inventory query logged
- **No raw PII** in inventory UI (only classified categories and confidence)

### Implementation Roadmap

#### Phase 3 – Data Intelligence

1. ✅ Inventory data model definition
2. ✅ Multi-tenant inventory architecture
3. ✅ Interactive filtering and search
4. ✅ Visual data lineage implementation
5. ✅ Export and reporting capabilities
6. ✅ Department/ organisation-wise reports
7. ✅ Inventory API endpoints
8. ✅ Inventory-search functionality
9. ✅ Integration with discovery and classification outputs
10. ✅ Inventory versioning support
11. ✅ Inventory security and tenant isolation
12. ✅ Dashboard data source configuration

#### Phase 8 – Enterprise Hardening

1. AI-assisted inventory analysis and recommendations
2. Natural-language search enhancement
3. Real-time inventory updates (event-driven)
4. Advanced analytics and trend detection
5. Cross-organisational comparison (anonymous)
6. Predictive coverage gap identification
7. Integration with governance workflows
8. Compliance evidence automation