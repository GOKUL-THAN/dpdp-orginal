# MODULE 4 – ON-PREMISES DATA CONNECTOR AGENT

## Overview

This module describes the on-premises connector agent that runs inside the customer's infrastructure. The agent is implemented in Go and provides secure, authorised access to local databases and systems.

## Agent Architecture

### Deployment Models

| Platform | Package | Installation |
|----------|---------|--------------|
| **Windows** | MSI installer | `msiinstaller.exe /quiet` |
| **Linux (deb)** | .deb package | `dpkg -i agent_v1.0_amd64.deb` |
| **Linux (rpm)** | .rpm package | `rpm -ivh agent_v1.0_x86_64.rpm` |
| **Docker** | Docker image | `docker run dpdp/connector-agent:latest` |
| **Kubernetes** | DaemonSet | `kubectl apply -f agent-daemonset.yaml` |

### Agent Configuration

```yaml
agent:
  id: "auto-generated-uuid"
  name: "customer-connector-01"
  version: "1.0.0"
  
  network:
    outbound_only: true
    proxy: "http://proxy:3128"  # optional
    dns: "8.8.8.8"              # optional
  
  tls:
    mTLS: true
    ca_cert: "/etc/dpdp/ca.crt"
    client_cert: "/etc/dpdp/client.crt"
    client_key: "/etc/dpdp/client.key"
    
  credentials:
    # Short-lived, rotated automatically
    expiry_hours: 24
    auto_rotate: true
    
  security:
    read_only: true
    allowlist: ["db1.example.com", "db2.example.com"]
    resource_limit: 10000  # max rows per query
    rate_limit: 100  # queries per minute
    
  job:
    queue_path: "/var/dpdp/jobs"
    encryption_key: "/etc/dpdp/job.key"
    max_retries: 3
    
  update:
    signed_only: true
    auto_update: true
    
  offline:
    mode: "graceful"  # graceful shutdown when connectivity lost
    max_offline_hours: 72  # maximum offline operation time
```

## Core Responsibilities

### 1. Establish Secure Identity

The agent must establish its identity to the central platform using:

- **Mutual TLS (mTLS)** for all outbound connections
- **Short-lived X.509 certificates** (valid for 24 hours)
- **Certificate signed** by platform CA
- **Agent registration** on first startup
- **Unique agent ID** that persists across restarts

```go
// Identity establishment flow
func establishIdentity() error {
  1. Generate ephemeral key pair
  2. Request certificate from platform CA
  3. Validate certificate with platform
  4. Establish mTLS connection
  5. Register agent ID with platform
  6. Begin heartbeat communication
}
```

### 2. Connect to Authorised Local Databases

The agent connects to databases authorised during registration:

- **Read-only credentials** by default
- **Connection pooling** for performance
- **Source allowlists** enforced at connection time
- **TLS enforcement** for all database connections
- **Credential never stored** in agent memory permanently

```go
// Database connection with allowlist check
func connectToDatabase(config DatabaseConfig) (*sql.DB, error {
  1. Validate hostname against allowlist
  2. Configure TLS if database supports it
  3. Set read-only permissions if supported
  4. Test connection with lightweight query
  5. Return connection pool
}
```

### 3. Discover Database Metadata

Discover metadata from authorised databases:

- **List tables** in each schema
- **List columns** per table
- **Get data types** for each column
- **Extract constraints** (primary key, foreign key, not null)
- **Discover views** and their definitions
- **Extract stored procedures** and functions

```go
// Metadata discovery example
func discoverMetadata(conn *sql.DB) (MetadataResult, error) {
  tables := listTables(conn)
  result := MetadataResult{}
  
  for _, table := range tables {
    columns := listColumns(conn, table)
    tableMeta := TableMetadata{
      Name: table,
      Columns: columns,
    }
    result.Tables = append(result.Tables, tableMeta)
  }
  
  return result, nil
}
```

### 4. Identify Personal-Data Fields

Local classification of fields without transmitting raw PII:

- **Pattern matching** on column names and sample values
- **Configurable rules** for personal data categories
- **Confidence scoring** for each classification
- **Human review** option for uncertain cases
- **Never transmit** raw personal data to central platform

```go
// Local classification without transmitting PII
func classifyFieldsLocal(conn *sql.DB, rules []ClassificationRule) ([]ClassifiedField, error) {
  fields := getAllFields(conn)
  classified := []ClassifiedField{}
  
  for _, field := range fields {
    score := 0
    categories := []string{}
    
    for _, rule := range rules {
      if matchesPattern(field, rule.pattern) {
        score += rule.weight
        categories = append(categories, rule.category)
      }
    }
    
    classified = append(classified, ClassifiedField{
      Name: field.Name,
      Categories: categories,
      Confidence: score,
      Sample: maskSensitive(field.Sample),  // mask, don't transmit
    })
  }
  
  return classified, nil
}
```

### 5. Perform Local Classification

Classify data using local rules and patterns:

- **Pattern detection** (regex, dictionary, ML-assisted)
- **Metadata-based detection** (column names, table names)
- **Approved local sample analysis** (masked samples only)
- **Custom organisation categories** configured per tenant
- **Confidence scoring** with thresholds
- **Human validation** workflow for borderline cases

### 6. Collect Approved Metadata

Collect metadata that is safe to transmit to the central platform:

- **Table names** (no raw data)
- **Column names** (no raw data)
- **Data types**
- **Classification hints** (confidence scores, categories)
- **Schema structure** (relationships, constraints)
- **Metadata about metadata** (last analysed, source version)
- **Never** transmit actual personal data values

### 7. Communicate with the Central Platform

Communication protocol requirements:

- **Outbound-only HTTPS/mTLS** to platform endpoint
- **No inbound connections** initiated by platform
- **Heartbeat** every 30 seconds (configurable)
- **Job queue** for batched operations
- **Event publishing** for discoveries and classifications

```go
// Heartbeat and event publishing
func sendHeartbeat() error {
  payload := json{
    "agent_id": agentID,
    "status": "online",
    "last_scan": time.Now().UTC(),
    "version": agentVersion,
  }
  
  // POST to platform via mTLS
  response := mTLSPost("/api/v1/agents/heartbeat", payload)
  return parseHeartbeatResponse(response)
}
```

### 8. Receive Signed Policy Instructions

All jobs received from the platform must be digitally signed:

- **Job signature** verified using platform's public key
- **Job timestamp** checked for replay protection
- **Job nonce** stored for replay detection
- **Only signed jobs** are executed
- **Unsigned jobs** are rejected and logged

```go
// Job signature verification
func verifyJobSignature(job *Job) error {
  1. Extract signature from job metadata
  2. Retrieve platform's public key
  3. Verify signature over job payload
  4. Check job timestamp within validity window
  5. Check nonce not previously seen (replay protection)
  6. Return error if verification fails
}
```

### 9. Execute Explicitly Authorised Actions

Only execute actions that are:

- **Explicitly authorised** by signed job
- **Within allowlist** (databases, tables, columns)
- **Within resource limits** (row limits, query limits)
- **Appropriate permission** for the action type
- **Logged** with full audit trail

```go
// Execute authorised action
func executeAuthorisedAction(action Action, conn *sql.DB) (JobResult, error) {
  1. Validate action against allowlist
  2. Check resource limits (row count, query complexity)
  3. Execute action with read-only credentials if possible
  4. Collect evidence (query plan, row count, execution time)
  5. Mask any PII in evidence before return
  6. Return result to platform
}
```

### 10. Return Execution Evidence

Evidence returned to the central platform:

- **Job ID** and status
- **Execution timestamp**
- **Row count** (aggregated, no raw data)
- **Query plan** (anonymised)
- **Classification results** (confidence scores, no PII)
- **Error details** (if failed)
- **Execution duration**

Evidence is also stored locally in the encrypted job queue for audit purposes.

### 11. Monitor Connector Health

Health monitoring includes:

- **Heartbeat** every 30 seconds
- **Database connectivity** status
- **Certificate expiry** monitoring
- **Job queue** status
- **Error rates** per job type
- **Resource usage** (CPU, memory, disk)
- **Network connectivity** status

Health status is reported to the central platform via the heartbeat endpoint.

### 12. Support Certificate Rotation

Automatic certificate rotation:

- **Rotation interval**: every 24 hours (configurable)
- **New certificate** requested from platform CA
- **Graceful rotation**: old certificate valid until new one propagates
- **Failure handling**: retry with exponential backoff
- **Manual override**: with organisation admin approval
- **Audit log**: all rotations recorded

```go
// Certificate rotation handler
func handleCertificateRotation() {
  for {
    // Check if rotation is due
    if time.Since(lastRotation) > rotationInterval {
      // Request new certificate
      newCert := requestNewCertificate()
      
      // Validate new certificate
      if validateCertificate(newCert) {
        // Switch to new certificate
        switchToCertificate(newCert)
        lastRotation = time.Now()
      }
    }
    
    time.Sleep(1 * time.Hour)
  }
}
```

## Security Requirements (STRICT)

### NEVER Allow:

1. **Unrestricted remote shell execution** - Shell commands are never executed on customer systems
2. **Expose customer databases publicly** - All connections are outbound-only with allowlists
3. **Transmit raw PII by default** - All personal data is masked/local classified
4. **Store cloud credentials in source code** - Credentials are provided at runtime, never in code
5. **Use unrestricted SQL execution** - All SQL is constrained by allowlists and resource limits
6. **Accept arbitrary shell commands** - Only pre-authorised, signed actions are executed
7. **Allow unauthenticated connector jobs** - All jobs must have valid signatures
8. **Transmit encryption keys** - Keys never leave the customer infrastructure
9. **Store agent configuration permanently** - Config can be cleared, settings are runtime

### Always Require:

1. **mTLS for all communications**
2. **Signed jobs** with verification
3. **Replay protection** with timestamps and nonces
4. **Source allowlists** for all database access
5. **Resource limits** on all queries
6. **Read-only permissions** by default
7. **Certificate rotation** support
8. **Audit logging** of all operations
9. **Secure offline behaviour** with graceful degradation

## Agent Workflow

```mermaid
sequenceDiagram
    participant Platform as Central Platform
    participant Agent as Go Connector Agent
    
    note over Agent, Platform: Agent Startup
    
    Agent->>Platform: Register Agent
    Platform-->>Agent: mTLS Cert + Agent ID
    
    note over Agent, Platform: Normal Operation
    
    loop Every 30 seconds
        Agent->>Platform: Heartbeat (mTLS)
        Platform->>Agent: Job Queue (Signed)
    end
    
    note over Agent, Platform: Job Execution
    
    Agent->>Agent: Verify Job Signature
    Agent->>Agent: Check Allowlist
    Agent->>Agent: Check Resource Limits
    Agent->>LocalDB: Execute Authorised Action
    LocalDB-->>Agent: Results
    Agent->>Agent: Mask PII in Evidence
    Agent->>Platform: Return Evidence (mTLS)
    
    note over Agent, Platform: Offline Operation
    
    Agent->>Agent: Process Queue Offline
    Agent->>Platform: Heartbeat Offline (reduced frequency)
```

## Installation Packages

### Windows Installation

```bash
# Silent installation
dp-agent-installer.exe /quiet /norestart

# With configuration
dp-agent-installer.exe /quiet CONFIG_FILE="C:\Program Files\d\dpdp\config.yaml"
```

### Linux Installation (deb-based)

```bash
# Install package
dpkg -i dpdp-connector-agent_1.0_amd64.deb

# Start service
systemctl start dpdp-connector-agent

# Enable on boot
systemctl enable dpdp-connector-agent

# Check status
systemctl status dpdp-connector-agent
```

### Linux Installation (rpm-based)

```bash
# Install package
rpm -ivh dpdp-connector-agent-1.0.x86_64.rpm

# Start service
systemctl start dpdp-connector-agent

# Enable on boot
systemctl enable dpdp-connector-agent

# Check status
systemctl status dpdp-connector-agent
```

### Docker Installation

```bash
# Run with default config
docker run -d \
  --name dpdp-agent \
  --restart unless-stopped \
  dpdp/connector-agent:latest

# Run with custom config volume
docker run -d \
  --name dpdp-agent \
  --restart unless-stopped \
  -v /etc/dpdp:/etc/dpdp \
  -v /var/dpdp:/var/dpdp \
  dpdp/connector-agent:latest
```

### Kubernetes Installation

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: dpdp-connector-agent
  labels:
    app: dpdp-connector-agent
spec:
  selector:
    matchLabels:
      app: dpdp-connector-agent
  template:
    metadata:
      labels:
        app: dpdp-connector-agent
    spec:
      serviceAccountName: dpdp-agent
      containers:
      - name: agent
        image: dpdp/connector-agent:latest
        env:
        - name: AGENT_CONFIG
          value: /etc/dpdp/config.yaml
        volumeMounts:
        - name: config
          mountPath: /etc/dpdp
        - name: data
          mountPath: /var/dpdp
        resources:
          limits:
            cpu: "500m"
            memory: "512Mi"
        securityContext:
          runAsUser: 1000
          runAsNonRoot: true
      volumes:
      - name: config
        configMap:
          name: dpdp-agent-config
      - name: data
        persistentVolumeClaim:
          claimName: dpdp-agent-data
```

## Configuration Documentation

Configuration file format (YAML):

```yaml
# Global Minds DPDP Connector Agent Configuration
agent:
  id: "unique-agent-id"
  name: "agent-name"
  version: "1.0.0"
  
  network:
    outbound_only: true
    tls_minimum_version: "1.3"
    
  tls:
    mTLS: true
    ca_cert_path: "/etc/dpdp/ca.crt"
    client_cert_path: "/etc/dpdp/client.crt"
    client_key_path: "/etc/dpdp/client.key"
    rotation_interval_hours: 24
    
  security:
    read_only: true
    db_allowlist: []
    resource_row_limit: 10000
    rate_limit_qps: 100
    
  job:
    queue_directory: "/var/dpdp/jobs"
    encryption_key_path: "/etc/dpdp/job.key"
    max_retries: 3
    retry_backoff_ms: 1000
    
  update:
    signed_only: true
    auto_update: true
    check_interval_hours: 24
    
  offline:
    mode: "graceful"
    max_offline_hours: 72
    auto_reconnect: true
```

## Verification and Testing

### Unit Tests

- Certificate rotation
- Job signature verification
- Allowlist enforcement
- Resource limit checking
- Heartbeat functionality
- Encryption/decryption of job queue

### Integration Tests

- End-to-end connector connection
- Metadata discovery flow
- Classification pipeline
- Job execution and evidence return
- Revocation and recovery

### Security Tests

- Penetration testing of agent
- mTLS validation
- Signature verification
- Allowlist bypass attempts
- Credential exposure tests
- Offline mode behaviour

### Test Scenarios

1. **Agent registration** - Successful mTLS registration
2. **Metadata discovery** - Tables/columns discovered within allowlist
3. **Field classification** - Local classification without PII transmission
4. **Job execution** - Authorised action executed, evidence returned
5. **Job revocation** - Credentials invalidated immediately
6. **Certificate rotation** - New certificate accepted gracefully
7. **Offline mode** - Agent operates gracefully without connectivity
8. **Allowlist bypass** - Access denied for non-allowlisted databases
9. **Resource limit** - Query exceeding limits rejected
10. **Audit verification** - All operations logged with correlation IDs