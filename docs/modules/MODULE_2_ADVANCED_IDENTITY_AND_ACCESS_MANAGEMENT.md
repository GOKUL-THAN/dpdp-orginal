# MODULE 2 – ADVANCED IDENTITY AND ACCESS MANAGEMENT

## Overview

This module implements a comprehensive Identity and Access Management (IAM) system for the Global Minds DPDP Platform. It provides role-based access control, attribute-based access control, and enterprise-grade authentication and authorization features.

## Key Features

### RBAC (Role-Based Access Control)

- **Role hierarchy** with parent-child relationships
- **Permission mapping** per role
- **Role assignment** per user/tenant
- **Inheritance** from parent roles
- **Role activation/deactivation** with effective dates

### Permissions Grid

- **Resource-based permissions** (system, dataset, connector, etc.)
- **Action-based permissions** (read, write, execute, delete, approve, etc.)
- **Tenant-scoped permissions** ensuring data isolation
- **Granular permission** for each module
- **Permission inheritance** through roles

### MFA (Multi-Factor Authentication)

- **TOTP-based authentication**
- **SMS-based OTP**
- **Email-based OTP**
- **Recovery codes**
- **MFA policy enforcement** per role/tenant
- **Backup codes** generation and management

### Session Management

- **Session tokens** with JWT
- **Session expiry** configurable per role
- **Concurrent session** limits per user
- **Session revocation** on role/permission change
- **Refresh token** rotation
- **Device identity** tracking

### SSO (Single Sign-On)

- **SAML 2.0** integration
- **OAuth 2.0** Authorization Code Flow
- **OpenID Connect** for userinfo
- **Enterprise IdP** integration (Keycloak, Azure AD, Google Workspace)
- **Single logout** (SLO) support
- **Federated identity** support

### Password Policies

- **Minimum length** enforcement
- **Complexity requirements**
- **Password history** retention
- **Expiry policy** configurable per tenant
- **Lockout policy** after failed attempts
- **Password reuse** prevention

### Access Review

- **Periodic access review** workflow
- **Manager approval** for role assignments
- **Certification campaigns**
- **Access recertification** reminders
- **Audit trail** of all reviews

### Separation of Duties

- **Conflict detection** between roles
- **Critical operation** separation
- **Dual approval** for high-impact operations
- **Maximum privilege** restriction
- **Time-limited** elevated access

## Roles (16 Defined)

1. **Platform Super Admin** - Full platform access across all tenants
2. **Organisation Admin** - Manage organisation-specific settings and users
3. **Privacy Officer** - Oversee privacy compliance and DPDP requirements
4. **DPO** (Data Protection Officer) - statutory DPO role and responsibilities
5. **Compliance Manager** - Manage compliance obligations and reporting
6. **Legal Officer** - Legal review and approval workflows
7. **Data Protection Analyst** - Data analysis and classification support
8. **IT Administrator** - Infrastructure and system administration
9. **Security Administrator** - Security policy and monitoring
10. **Department Manager** - Department-level resource management
11. **Data Owner** - Own and manage specific data assets
12. **System Owner** - Own and manage specific systems
13. **Vendor Manager** - Manage third-party vendors and processors
14. **Auditor** - Conduct audits and generate evidence
15. **Grievance Officer** - Handle Data Principal grievances
16. **Data Principal** - Self-service portal access

## Permission Structure

### Module Permissions

| Module | Read | Write | Execute | Delete | Approve |
|--------|------|-------|---------|--------|---------|
| Organisation | ✓ | ✓ | | | ✓ |
| Identity & Access | ✓ | ✓ | | | ✓ |
| Connector | ✓ | ✓ | | | ✓ |
| Data Discovery | ✓ | ✓ | | | ✓ |
| Classification | ✓ | ✓ | | | ✓ |
| Inventory | ✓ | ✓ | | | ✓ |
| Processing Activities | ✓ | ✓ | | | ✓ |
| Purposes | ✓ | ✓ | | | ✓ |
| Notices | ✓ | ✓ | | | ✓ |
| Consent | ✓ | ✓ | | | ✓ |
| Rights Requests | ✓ | ✓ | | | ✓ |
| Retention | ✓ | ✓ | | | ✓ |
| Legal Holds | ✓ | ✓ | | | ✓ |
| Processor/Vendor | ✓ | ✓ | | | ✓ |
| Security | ✓ | ✓ | | | ✓ |
| Incident Management | ✓ | ✓ | | | ✓ |
| Risk Management | ✓ | ✓ | | | ✓ |
| Audit | ✓ | ✓ | | | ✓ |
| Dashboards | ✓ | ✓ | | | ✓ |

### Action Permissions

- **read** - View resource details
- **write** - Create/update resource
- **execute** - Run workflows/jobs
- **delete** - Remove resource (requires dual approval)
- **approve** - Approve/reject requests
- **assign** - Assign users to roles
- **revoke** - Revoke access/sessions
- **configure** - Configure settings

## Implementation Requirements

### Database Schema

- `roles` table - role definitions with hierarchy
- `permissions` table - permission definitions
- `role_permissions` - many-to-many relationship
- `user_roles` - many-to-many relationship
- `role_hierarchy` - parent-child role relationships
- `mfa_configurations` - MFA settings per role/tenant
- `session_tokens` - active session tracking
- `access_reviews` - scheduled review assignments

### API Endpoints (Versioned)

```
/api/v1/roles
/api/v1/permissions
/api/v1/users/{id}/roles
/api/v1/tenants/{id}/roles
/api/v1/mfa/setup
/api/v1/mfa/verify
/api/v1/sessions/create
/api/v1/sessions/revoke
/api/v1/access/reviews
/api/v1/access/reviews/{id}/approve
```

### NestJS Implementation

- `AuthModule` - Authentication strategies
- `RbacModule` - Role and permission management
- `MfaModule` - MFA setup and verification
- `SessionModule` - Session management
- `SsoModule` - SSO integration
- `PermissionGuard` - Route protection
- `RoleGuard` - Role-based access

### Security Controls

- **Never trust frontend authorisation alone** - Always verify on server
- **Tenant isolation** in all RBAC operations
- **Audit all permission changes** with correlation IDs
- **MFA required** for high-impact operations
- **Dual approval** for destructive actions
- **Session expiry** enforced by backend
- **Token invalidation** on password change

### Test Scenarios

1. **RBAC enforcement** - Verify permissions are checked per route
2. **Role hierarchy** - Test parent role permission inheritance
3. **MFA bypass** - Ensure MFA is required for sensitive operations
4. **Session revocation** - Test session termination on role change
5. **Separation of duties** - Verify conflicting roles are detected
6. **Tenant isolation** - Verify user A cannot access user B's data
7. **SSO integration** - Test SAML/OIDC login flow
8. **Password policy** - Verify complexity and expiry enforcement
9. **Access review** - Test certification workflow completion
10. **Audit logging** - Verify all permission changes are logged