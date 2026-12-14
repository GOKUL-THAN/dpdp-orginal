# MODULE 3 – MULTI-CLOUD DATA CONNECTIVITY

## Overview

This module implements a sophisticated connector framework for multi-cloud data connectivity. It provides secure, authenticated access to databases and storage across AWS, Azure, Google Cloud, on-premises environments, and SaaS applications.

## Connector Architecture

### Common Connector Interface

Every connector implements a common interface with provider-specific adapters:

```typescript
interface Connector {
  id: string;
  name: string;
  type: 'postgres' | 'mysql' | 'sqlserver' | 'oracle' | 'aws' | 'azure' | 'gcp' | 'saas';
  status: 'online' | 'offline' | 'error' | 'revoked';
  capabilities: string[];
  authenticate(): Promise<AuthenticationResult>;
  discoverMetadata(): Promise<MetadataResult>;
  classifyFields(): Promise<ClassificationResult>;
  executeJob(jobId: string): Promise<JobResult>;
  revoke(): Promise<void>;
  getHealth(): Promise<HealthStatus>;
}
```

### Connector Registration

- **Register connector** in the central platform
- **Validate credentials** without storing them permanently
- **Configure connection** parameters per provider
- **Test connection** and report status
- **Set permissions** for what the connector can access
- **Define resource allowlists** (databases, tables, schemas)
- **Set resource limits** (query limits, row limits, etc.)

## AWS Connector Support

### Supported Services

| Service | Purpose | APIs Used |
|---------|---------|-----------|
| **RDS** | Relational Database Service | rds:DescribeDBInstances, rds:DescribeDBSnapshots |
| **Aurora** | MySQL/PostgreSQL-compatible RDS | Same as RDS APIs |
| **S3** | Object Storage | s3:ListBucket, s3:GetObjectMetadata |
| **Redshift** | Data warehouse | redshift:DescribeClusters, redshift:DescribeClusters |
| **DynamoDB** | NoSQL database | dynamodb:DescribeTable, dynamodb:ListTables |
| **CloudTrail** | Audit logging | cloudtrail:DescribeTrails, cloudtrail:LookupEvents |
| **IAM Inventory** | Identity management | iam:ListUsers, iam:ListRoles, iam:ListPolicies |

### AWS Connector Authentication

- **IAM Role-based authentication**
- **AWS Signature V4** signing
- **Assume Role** for cross-account access
- **Environment variables** for credentials (short-lived)
- **Token refresh** automation
- **Credential rotation** support

### AWS Connector Capabilities

- Metadata discovery (instances, tables, columns)
- Schema extraction
- Classification hint generation
- Health monitoring
- Connection testing
- Credential rotation

## Microsoft Azure Connector Support

### Supported Services

| Service | Purpose | APIs Used |
|---------|---------|-----------|
| **Azure SQL** | Managed SQL Database | sql:ListDatabases, sql:GetDatabase |
| **Azure Blob Storage** | Object Storage | storage:ListBlobs, storage:GetBlobProperties |
| **Azure Data Lake Storage** | Big data storage | dls:ListPaths, dls:GetFileStatus |
| **PostgreSQL** | PostgreSQL on Azure | postgres:ListDatabases, postgres:GetTable |
| **Microsoft Entra ID** | Identity | entra:ListUsers, entra:GetUser |
| **Azure Activity Logs** | Audit logging | activity:ListEvents |

### Azure Connector Authentication

- **Microsoft Entra ID** OAuth 2.0
- **Client Secret** or **Certificate** authentication
- **Managed Identity** for Azure resources
- **Token refresh** automation
- **Certificate rotation** support

### Azure Connector Capabilities

- Metadata discovery (databases, containers, files)
- Schema extraction
- Classification hint generation
- Health monitoring
- Connection testing
- Credential rotation

## Google Cloud Connector Support

### Supported Services

| Service | Purpose | APIs Used |
|---------|---------|-----------|
| **Cloud SQL** | Managed PostgreSQL/MySQL | sql:Instances, sql:Databases |
| **BigQuery** | Data warehouse | bigquery:Tables, bigquery:Schemas |
| **Cloud Storage** | Object Storage | storage:Buckets, storage:Objects |
| **Google IAM** | Identity | iam:Users, iam:Roles, iam:Permissions |
| **Cloud Audit Logs** | Audit logging | logging:ListLogEntries |

### Google Cloud Connector Authentication

- **OAuth 2.0** service account
- **JSON key file** (short-lived)
- **Workload Identity Federation**
- **Token refresh** automation
- **Key rotation** support

### Google Cloud Connector Capabilities

- Metadata discovery (instances, tables, buckets)
- Schema extraction
- Classification hint generation
- Health monitoring
- Connection testing
- Key rotation

## On-Premises Connector Support

### Supported Databases

| Database | Purpose | Connection Method |
|----------|---------|-------------------|
| **PostgreSQL** | Enterprise PostgreSQL | TCP native protocol |
| **MySQL** | MySQL database | TCP native protocol |
| **Microsoft SQL Server** | SQL Server | TCP TDS protocol |
| **Oracle Database** | Oracle DB | TCP SQL*Net protocol |
| **MongoDB** | NoSQL document store | TCP MongoDB protocol |
| **File Servers** | File-based data | SMB/NFS protocols |
| **NAS** | Network-attached storage | NFS/SMB protocols |
| **Shared Folders** | Local file shares | SMB protocol |
| **Internal APIs** | Custom REST APIs | HTTP/HTTPS |
| **Enterprise Applications** | ERP/CRM/etc | Database/API access |

### On-Premises Connector Agent (Go Implementation)

The on-premises agent runs inside the customer's infrastructure with these security requirements:

#### Architecture Requirements

1. **Outbound-only network connectivity** by default - no inbound connections initiated by the platform
2. **Mutual TLS (mTLS)** for all communications with the central platform
3. **Short-lived credentials** - certificates rotated every 24-48 hours
4. **Signed jobs** - all jobs received from platform are digitally signed
5. **Replay protection** - timestamps and nonces prevent job replay
6. **Local encrypted job queue** - jobs stored locally encrypted at rest
7. **Source allowlists** - only authorised databases/tables can be scanned
8. **Resource limits** - configurable query limits, rate limiting
9. **Read-only permissions by default** - read-only SQL where possible
10. **Signed software updates** - agent updates are cryptographically signed
11. **Agent revocation** - platform can revoke agent credentials
12. **Secure offline behaviour** - agent can operate temporarily offline

#### NEVER Requirements (Security)

- NEVER allow unrestricted remote shell execution
- NEVER expose customer databases directly to the public internet
- NEVER transmit raw personal data by default
- NEVER store cloud credentials in source code
- NEVER use unrestricted SQL execution
- NEVER accept arbitrary shell commands

#### Agent Responsibilities

1. **Establish secure identity** with mTLS and short-lived credentials
2. **Connect to authorised local databases** using provided credentials
3. **Discover database metadata** (tables, columns, schemas)
4. **Identify personal-data fields** using local classification
5. **Perform local classification** without transmitting raw PII
6. **Collect approved metadata** only (no raw personal data)
7. **Communicate with the central platform** via mTLS endpoint
8. **Receive signed policy instructions** from the platform
9. **Execute explicitly authorised actions** only
10. **Return execution evidence** to the central platform
11. **Monitor connector health** and report status
12. **Support certificate rotation** automatically

#### Go Agent Installation

- **Windows**: MSI installer package
- **Linux**: .deb or .rpm package
- **Docker**: Official Docker image
- **Kubernetes**: DaemonSet deployment
- **Configuration**: YAML configuration file
- **Service**: Windows Service / systemd service

#### Certificate Rotation

- Automatic rotation every 24 hours
- Platform-signed certificates
- Grace period for failed rotations
- Manual override with approval
- Audit log of all rotations

## SaaS Connector Framework

### Potential Integrations (to be implemented)

| Application | Category | Integration Type |
|-------------|----------|-----------------|
| **Zoho** | Productivity | API connector |
| **Salesforce** | CRM | API connector |
| **HubSpot** | Marketing | API connector |
| **Microsoft 365** | Productivity | Graph API connector |
| **Google Workspace** | Productivity | Admin SDK connector |
| **HRMS** | Human Resources | API connector |
| **CRM** | Customer Management | API connector |
| **ERP** | Enterprise Resource | API connector |
| **E-commerce** | Online Sales | API connector |
| **Ticketing** | Support Systems | API connector |

### SaaS Connector Common Features

- **OAuth 2.0** authentication for each SaaS
- **Token management** with refresh automation
- **Rate limiting** respect per SaaS provider
- **Pagination handling** for large datasets
- **Error handling** with retry logic
- **Audit logging** of all API calls
- **Credential rotation** support

### SaaS Connector Authentication

- **OAuth 2.0 Authorization Code Flow**
- **Refresh token** management
- **Scope-based** permissions
- **Tenant-specific** credentials
- **Service account** where applicable

### SaaS Connector Metadata Discovery

- **API-based** schema discovery
- **Object metadata** extraction
- **Field classification** hints
- **Health monitoring** per integration
- **Connection testing** before scanning

## Connector Job Execution

### Job Lifecycle

1. **Job request** - Platform generates signed job
2. **Job delivery** - Sent via mTLS to connector agent
3. **Job receipt** - Agent validates signature
4. **Job execution** - Agent performs authorised action
5. **Evidence collection** - Agent collects results
6. **Evidence return** - Sent back to platform via mTLS
7. **Job status** - Platform updates job status
8. **Completion** - Job marked complete or failed

### Job Types

| Job Type | Description | Permissions |
|----------|-------------|-------------|
| **DISCOVER_METADATA** | Discover tables/columns/schemas | Read-only |
| **CLASSIFY_FIELDS** | Classify personal data fields | Read-only |
| **EXTRACT_SAMPLE** | Extract approved local samples | Read-only |
| **EXPORT_DATA** | Export data (authorised only) | Write |
| **DELETE_DATA** | Delete data (dual approval) | Destructive |
| **UPDATE_PERMISSIONS** | Update database permissions | Configure |
| **CHECK_HEALTH** | Connector health check | Read-only |

### Error Handling

- **Retry logic** with exponential backoff
- **Dead-letter queue** for failed jobs
- **Job status** tracking (pending, running, completed, failed)
- **Notification** on job failure
- **Manual retry** option in UI

### Connector Revocation

- **Revoke credentials** immediately
- **Invalidate certificates**
- **Stop job execution**
- **Clear local job queue**
- **Audit log** of revocation
- **Notify** organisation admin

### Connector Recovery

- **Automatic recovery** after network interruption
- **Credential renewal** procedure
- **Certificate rotation** on recovery
- **Job resumption** from where failed
- **Platform reconnection** detection

## Health Monitoring

### Connector Health Metrics

- **Connection status** (online/offline/error)
- **Last successful scan** timestamp
- **Last heartbeat** timestamp
- **Error count** (per job type)
- **Rate limit** status
- **Credential expiry** status
- **Certificate expiry** status

### Health Check Endpoint

```
GET /api/v1/connectors/{id}/health
```

Returns:
- Status (online/offline/error)
- Last scan timestamp
- Database version
- Record count (if applicable)
- Error details (if any)
- Certificate expiry

## Implementation Roadmap

### Phase 2 – Connector Foundation

1. ✅ Common connector interface definition
2. ✅ PostgreSQL adapter
3. ✅ MySQL adapter
4. ✅ Mutual TLS setup
5. ✅ Signed jobs implementation
6. ✅ Connector monitoring
7. ✅ Scan scheduling

### Phase 3 – Data Intelligence

1. Multi-database adapter support
2. Cloud connector (AWS, Azure, GCP)
3. On-premises agent (Go)
4. SaaS connector framework
5. Connector revocation workflow
6. Connector recovery workflow

### Phase 8 – Enterprise Hardening

1. All connector types implemented
2. Connector security tests passing
3. Connector performance testing
4. Penetration testing of connectors
5. Production connector deployment