# MODULE 15 – SECURITY AND ACCESS GOVERNANCE

## Overview

This module implements central security governance for access policies, monitoring, and enforcement across the platform.

## Access Policies

### Policy Management

Access policies define who can access what, under what conditions, and with what limitations.

#### Policy Components

| Component | Description | Example |
|-----------|-------------|---------|
| **Policy ID** | Unique identifier | POLICY-ACCESS-001 |
| **Policy Name** | Human-readable name | "Finance Team Customer Data Access" |
| **Policy Type** | Category of access policy | Role-based, Attribute-based, Tenant-based |
| **Applicable Tenant** | Which tenant(s) the policy applies to | Tenant-A, All tenants |
| **Applicable Roles** | Roles the policy applies to | Finance-Analyst, Finance-Manager |
| **Applicable Departments** | Departments the policy applies to | Finance, Accounts |
| **Allowed Resources** | Resources access permitted | Customer DB, Orders table |
| **Denied Resources** | Resources access prohibited | Salary table, Employee SSN |
| **Allowed Actions** | Actions permitted | Read, Query, Export (limited) |
| **Denied Actions** | Actions prohibited | Write, Delete, Modify |
| **Condition Fields** | Conditions that must be met | Location, Device, Time |
| **Effective From** | When policy becomes active | 2024-01-15T10:30:00Z |
| **Effective To** | When policy expires | 2025-01-15T10:30:00Z |
| **Approval Status** | Approval state | Approved, Pending, Under Review |
| **Approved By** | Who approved the policy | DPO, Legal Officer, Super Admin |
| **Last Reviewed** | When last reviewed | 2024-06-01 |
| **Next Review Due** | When next review due | 2025-01-15 |

#### Policy Evaluation Order

Policies are evaluated in priority order:

1. **Mandatory policies** (legal, compliance) - Always applied first
2. **Role-based policies** - Based on user's role
3. **Attribute-based policies** - Based on user attributes (department, location, etc.)
4. **Tenant-based policies** - Based on tenant context
5. **Default deny** - If no policy matches, access denied

### Policy Versioning

Each policy has version history similar to other modules:

```json
{
  "policy_id": "POLICY-ACCESS-001",
  "current_version": 2,
  "versions": [
    {
      "version": 1,
      "effect_from": "2024-01-15",
      "effect_to": "2024-03-15",
      "changes": "Initial policy creation",
      "approved_by": "dpo_jane",
      "status": "historical"
    },
    {
      "version": 2,
      "effect_from": "2024-03-15",
      "effect_to": null,
      "changes": "Updated finance department scope",
      "approved_by": "legal_robert",
      "status": "current"
    }
  ]
>
```

## Data Access Monitoring

### Access Logging

Every data access event is logged with:

| Field | Description |
|-------|-------------|
| **Access ID** | Unique identifier |
| **Actor** | User/role who accessed data |
| **Tenant** | Tenant ID |
| **Resource** | Database, table, column, file accessed |
| **Action** | Type of access (read, query, export, modify, delete) |
| **Timestamp** | When access occurred (UTC) |
| **Correlation ID** | Request trace ID |
| **Policy Matched** | Which access policy allowed/denied the access |
| **Result** | Success, failure, blocked |
| **Masking Applied** | Whether PII was masked during access |
| **Evidence Reference** | Linked audit evidence |

### Access Policy Violation Detection

Violations detected when:

- User accesses resource outside their permitted policies
- Action performed that's denied by policy
- Access occurs from disallowed location or device
- Access occurs outside allowed time window
- Tenant isolation breached (user accesses another tenant's data)

### Real-Time Monitoring

- **Live access dashboard** showing current accesses
- **Alert thresholds** for suspicious access patterns
- **Automated alerts** for policy violations
- **Correlation with audit events**
- **SLA-based response** for violations

### Suspicious Access Patterns

Patterns that trigger alerts:

- **Unusual volume** - Accessing far more data than normal
- **Off-hours access** - Access outside normal working hours
- **Location anomaly** - Access from unusual geographic location
- **New device** - Access from previously unseen device
- **Privilege escalation** - User attempting access beyond their role
- **Tenant crossing** - User accessing another tenant's data
- **Repeated failures** - Multiple failed access attempts
- **Bulk access** - Large data exports in short time

## Privileged Access Management

### Privileged User Model

Privileged users have elevated access requiring additional controls:

| Privileged Role | Description | Additional Controls |
|-----------------|-------------|---------------------|
| **Super Admin** | Full platform access | Dual approval for all actions, MFA required, 24h session expiry |
| **Database Admin** | Database administration | Time-limited sessions, all actions logged, approval for destructive actions |
| **System Owner** | System-level administration | Approved job execution, audit of all changes |
| **DPO** | Data Protection Officer | All actions audited, annual review required |
| **Legal Officer** | Legal access to data | Case-specific approval, all actions logged |

### Privileged Access Controls

1. **Just-in-Time (JIT) Access** - Grant privileged access only when needed, with time limit
2. **Session Recording** - All privileged session activity recorded
3. **Command Approval** - Individual commands may require approval
4. **Session Timeout** - Automatic session expiry after defined period
5. **Multi-Factor Authentication** - MFA required for all privileged access
6. **Approval Workflow** - Elevated actions require additional authorisation
7. **Full Audit** - Every action logged with correlation ID and evidence
8. **Regular Review** - Privileged access reviewed quarterly

### Emergency Access

Emergency access workflow:

1. **Emergency request** submitted with justification
2. **Identity verification** of requester
3. **DPO notification** - Informed of emergency access
4. **Time-limited grant** - Access granted for defined period (max 4 hours)
5. **Full logging** - All actions recorded during emergency access
6. **Post-access review** - Review access after grant period
7. **Justification documentation** - Record reason for emergency access

## API Authentication

### API Authentication Methods

| Method | Description | Use Case |
|--------|-------------|----------|
| **JWT (Header-Based)** | Token in Authorization header | API calls, service-to-service |
| **API Key** | Key in header/query parameter | External system integration |
| **OAuth 2.0** | Token via OAuth flow | Third-party integrations |
| **Mutual TLS** | mTLS for all connections | Internal service communication |
| **Session Token** | Token from login session | Web UI API calls |

### API Rate Limiting

| Limit Type | Description | Default |
|------------|-------------|---------|
| **Per-User Rate Limit** | Requests per user per minute | 100 |
| **Per-Tenant Rate Limit** | Requests per tenant per minute | 1000 |
| **Per-IP Rate Limit** | Requests per IP per minute | 50 |
| **Per-Endpoint Rate Limit** | Requests per endpoint per minute | 200 |
| **Burst Allowance** | Additional requests allowed burst | 20 |

### API Idempotency

- **Idempotency key** required for non-GET operations
- **Key format**: `idempotency-key-{request-type}-{timestamp}`
- **Key storage** - Client provides key, server validates
- **Idempotency window** - Keys valid for 24 hours
- **Duplicate detection** - Same key returns same result

### Error Handling

Standard error response format:

```json
{
  "error": {
    "code": "ERR-001",
    "message": "Detailed error message",
    "timestamp": "2024-01-20T14:30:00Z",
    "correlation_id": "req-abc123",
    "retry_after": 60  // seconds, if applicable
  }
}
```

Error codes:

| Code | Meaning | HTTP Status |
|------|---------|-------------|
| ERR-001 | Authentication failed | 401 |
| ERR-002 | Authorisation failed | 403 |
| ERR-003 | Validation failed | 400 |
| ERR-004 | Resource not found | 404 |
| ERR-005 | Rate limit exceeded | 429 |
| ERR-006 | Idempotency key conflict | 409 |
| ERR-007 | Internal server error | 500 |
| ERR-008 | Service temporarily unavailable | 503 |

## SSRF Protection

### SSRF Prevention Measures

- **URL allowlisting** - Only authorised hosts can be accessed
- **Redirect following limited** - Maximum redirect depth (max 5)
- **Outbound connection filtering** - Network-level restrictions
- **Input validation** - All URLs validated before processing
- **No internal service access** - Prevent access to metadata endpoints (169.254.169.254, etc.)
- **Protocol restrictions** - Only allowed protocols (HTTPS, not FILE, etc.)

### SSRF Policy Example

```yaml
ssrf:
  allowlist:
    - "api.example.com"
    - "metrics.example.com"
    - "prod-db.internal"
  blocked_protocols:
    - "file"
    - "ftp"
    - "s3"
  max_redirects: 5
  blocked_ports:
    - "169.254.169.254"  # AWS metadata endpoint
    - "127.0.0.1"  # Localhost (generally)
```

## SQL Injection Prevention

### Input Validation

- **Parameterised queries** - All SQL uses prepared statements
- **Input whitelisting** - Only expected patterns allowed
- **Escape handling** - Special characters escaped
- **ORM usage** - Use TypeORM/ORM with parameterised queries
- **No string concatenation** - Never build SQL from user input

### SQL Policy Example

```yaml
sql_injection_prevention:
  parameterised_queries: true
  string_concatenation: false
  whitelist_patterns: allowed_column_names, allowed_table_names
  blacklist_patterns: DROP, DELETE, INSERT, UPDATE, EXEC, EXECUTE
  orm_usage: true
  stored_procedures: allowed_list
```

## XSS Prevention

### Output Encoding

- **HTML encoding** - Encode all user-generated content before rendering
- **JavaScript encoding** - Encode for JS context
- **URL encoding** - Encode URLs
- **Attribute encoding** - Encode HTML attributes
- **CSS encoding** - Encode CSS values

### XSS Policy Example

```yaml
xss_prevention:
  html_encoding: true
  javascript_encoding: true
  url_encoding: true
  attribute_encoding: true
  css_encoding: true
  template_engine: "auto-escape-by-default"
  disallowed_tags: ["script", "object", "embed", "iframe"]
  disallowed_attributes: ["onload", "onerror", "onclick", "onmouseover"]
```

## CSRF Protection

### CSRF Tokens

- **CSRF token** included in forms and AJAX requests
- **Token validation** on server for state-changing requests
- **Per-session tokens** - Unique token per session
- **Double-submit pattern** - Token in header and form field
- **SameSite cookies** - Cookie attribute limits CSRF

### CSRF Policy Example

```yaml
csrf_protection:
  enabled: true
  token_included_forms: true
  token_included_ajax: true
  validation_required: ["POST", "PUT", "DELETE", "PATCH"]
  exemption_methods: ["GET", "HEAD", "OPTIONS"]
  same_site_cookie: "Lax"
  csrf_token_header: "X-CSRF-Token"
```

## Rate Limiting

### Rate Limit Configuration

| Scope | Limit | Window | Response When Exceeded |
|-------|-------|--------|----------------------|
| **Per User** | 100 requests/minute | 1 minute | 429 Too Many Requests |
| **Per Tenant** | 1000 requests/minute | 1 minute | 429 Too Many Requests |
| **Per IP** | 50 requests/minute | 1 minute | 429 Too Many Requests |
| **Per Endpoint** | 200 requests/minute | 1 minute | 429 Too Many Requests |
| **Global** | 10000 requests/minute | 1 minute | 503 Service Unavailable |

### Rate Limit Headers

Response includes:

```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1705837200
```

### Burst Allowance

- **Burst tokens** - Additional 20 requests allowed in burst
- **Token refill** - 1 token per 3 seconds
- **Burst visible** in X-RateLimit headers

## Implementation Roadmap

### Phase 7 – Security and Incident Management

1. ✅ Access policy management
2. ✅ Data access monitoring
3. ✅ Privileged access management
4. ✅ API authentication (JWT, OAuth, API keys)
5. ✅ API rate limiting
6. ✅ SSRF protection
7. ✅ SQL injection prevention
8. ✅ XSS prevention
9. ✅ CSRF protection
10. ✅ Input validation and output encoding
11. ✅ Tenant isolation enforcement
12. ✅ Policy evaluation engine
13. ✅ Audit logging of all access events
14. ✅ Violation detection and alerting
15. ✅ API endpoint security

### Phase 8 – Enterprise Hardening

1. Behavioural analytics for access pattern detection
2. AI-powered anomaly detection for suspicious access
3. Automated policy recommendation engine
4. Integration with SIEM for security event correlation
5. Penetration testing and red team exercises
6. Zero Trust architecture implementation
7. Adaptive access controls based on risk score
8. Real-time policy violation auto-remediation
9. Integration with identity provider for attribute-based access
10. Compliance evidence generation from access data