# Entity Relationship Diagram

```mermaid
erDiagram
    TENANT ||--o{ LEGAL_ENTITY : contains
    TENANT ||--o{ USER : contains
    TENANT ||--o{ ROLE : defines
    USER }o--o{ ROLE : assigned
    TENANT ||--o{ DATA_SOURCE : owns
    DATA_SOURCE ||--o{ CONNECTOR : registered_to
    CONNECTOR ||--o{ DISCOVERY_JOB : receives
    DISCOVERY_JOB ||--o{ DISCOVERY_RESULT : produces
    DISCOVERY_RESULT ||--o{ DATA_ELEMENT : inventory
    TENANT ||--o{ PROCESSING_ACTIVITY : defines
    PROCESSING_ACTIVITY ||--o{ PURPOSE : includes
    PURPOSE ||--o{ CONSENT_RECEIPT : evidenced_by
    TENANT ||--o{ PRINCIPAL_REQUEST : receives
    PRINCIPAL_REQUEST ||--o{ WORKFLOW_TASK : creates
    TENANT ||--o{ RETENTION_POLICY : defines
    RETENTION_POLICY ||--o{ LEGAL_HOLD : constrained_by
    TENANT ||--o{ AUDIT_EVENT : records
    AUDIT_EVENT ||--o{ EVIDENCE_ARTIFACT : references
```
