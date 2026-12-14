# API Documentation

The API is exposed below `/api/v1`.

## Baseline conventions

- JSON request and response bodies
- Tenant context required for tenant-owned resources
- Correlation identifier propagated through requests and audit records
- Structured validation and exception responses
- Pagination for list operations
- Idempotency required for destructive and externally propagated operations

## Health endpoints

- `GET /api/v1/health` - process health
- `GET /api/v1/ready` - readiness, once dependency checks are implemented

## Protected resource rule

No protected resource may rely on frontend authorization. Every controller and worker action
must enforce tenant context and server-side authorization.
