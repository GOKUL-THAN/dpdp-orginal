# API Specification

Base path: `/api/v1`

## Resource families

- `/organisations`
- `/users`
- `/roles`
- `/sources`
- `/connectors`
- `/discovery-jobs`
- `/inventory`
- `/processing-activities`
- `/purposes`
- `/notices`
- `/consents`
- `/principal-requests`
- `/retention-policies`
- `/legal-holds`
- `/incidents`
- `/audit-events`
- `/evidence`

## Baseline response envelope

```json
{
  "data": {},
  "correlationId": "uuid",
  "timestamp": "UTC ISO-8601"
}
```

## Baseline error envelope

```json
{
  "error": {
    "code": "MACHINE_READABLE_CODE",
    "message": "Safe user-facing message",
    "correlationId": "uuid"
  }
}
```

All destructive operations require tenant authorization, idempotency keys where externally
propagated, and approval evidence where applicable.
