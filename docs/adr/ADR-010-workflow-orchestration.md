# ADR-010: Workflow Orchestration and Retry Model

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Backend Lead, Platform Lead  
**Technical Story:** Define the durable workflow engine, state machine patterns, and retry/dead-letter handling

---

## Context

The specification defines **five core workflows** as durable state machines (not just frontend labels):

1. **Discovery:** `SOURCE_REGISTERED → CONNECTOR_ENROLLED → JOB_QUEUED → AGENT_VALIDATED → SCANNING → CLASSIFYING → RESULTS_UPLOADED → INVENTORY_UPDATED → OWNER_REVIEW → COMPLETED`
2. **Consent Withdrawal:** `WITHDRAWAL_RECEIVED → IDENTITY_CHECKED → LEDGER_UPDATED → DESTINATIONS_RESOLVED → JOBS_CREATED → PROPAGATING → VERIFYING → COMPLETED`
3. **Rights:** `RECEIVED → IDENTITY_CHECK_PENDING → VERIFIED → TRIAGE → SOURCE_SEARCH → OWNER_REVIEW → ACTION_APPROVAL → EXECUTING → VERIFYING → RESPONSE_REVIEW → RESPONDED → CLOSED`
4. **Deletion:** `DRAFT → DRY_RUN → RETENTION_CHECK → LEGAL_HOLD_CHECK → OWNER_APPROVAL → PRIVACY_APPROVAL → QUEUED → EXECUTING → VERIFYING → COMPLETED`
5. **Breach:** `REPORTED → TRIAGE → INVESTIGATING → PERSONAL_DATA_ASSESSMENT → CONTAINMENT → LEGAL_PRIVACY_REVIEW → NOTIFICATION_PREPARATION → APPROVAL → NOTIFIED → REMEDIATION → POST_INCIDENT_REVIEW → CLOSED`

Requirements:
- Server-side state machines (not frontend-only)
- Every transition records actor, timestamp, reason, correlation ID, evidence reference
- Transactional outbox for reliable event publication
- Idempotency, deduplication, dead-letter queues
- Long-running (hours to days) with human approval steps
- Compensation/rollback for failed steps

## Decision

### 1. Engine: **Temporal.io (Self-Hosted)**

**Why Temporal:**
- **Durable execution:** Workflow code survives process crashes, deployments, infrastructure failures
- **Built-in state machine:** Explicit workflow definitions with signals, queries, updates
- **Long-running:** Native support for timers (days/weeks), human-in-the-loop (signals)
- **Retries & compensation:** Exponential backoff, saga pattern, activity heartbeats
- **Visibility:** Web UI for debugging, replay, stack traces
- **TypeScript SDK:** Native for NestJS; Go SDK for connector agent workflows
- **Self-hosted:** Runs on Kubernetes; no vendor lock-in; data stays in customer control
- **Testing:** Time-skipping, deterministic simulation, unit test framework

**Alternatives Evaluated:**
| Alternative | Rejected Because |
|-------------|------------------|
| **Custom state machine (DB + workers)** | Reinventing durability, retries, timers, visibility; high maintenance |
| **Camunda / Zeebe** | Java-centric; heavier; BPMN not code-first; TypeScript support limited |
| **AWS Step Functions / Azure Logic Apps** | Vendor lock-in; not portable to on-prem; cost at scale |
| **BullMQ / RabbitMQ + custom** | No built-in saga, timers, human tasks, visibility; reinventing Temporal |

### 2. Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                    TEMPORAL CLUSTER                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐             │
│  │ Frontend    │  │ History     │  │ Matching    │             │
│  │ Service     │  │ Service     │  │ Service     │             │
│  └─────────────┘  └─────────────┘  └─────────────┘             │
│         │                │                │                     │
│         └────────────────┼────────────────┘                     │
│                          ▼                                       │
│                 ┌─────────────────┐                              │
│                 │  PostgreSQL     │  (Persistence)               │
│                 │  (Temporal DB)  │                              │
│                 └─────────────────┘                              │
└─────────────────────────────────────────────────────────────────┘
                          │
        ┌─────────────────┼─────────────────┐
        ▼                 ▼                 ▼
┌───────────────┐ ┌───────────────┐ ┌───────────────┐
│ API Workers   │ │ Worker        │ │ Connector     │
│ (NestJS)      │ │ Service       │ │ Control       │
│               │ │ (NestJS)      │ │ (NestJS)      │
└───────────────┘ └───────────────┘ └───────────────┘
        │                 │                 │
        └─────────────────┼─────────────────┘
                          ▼
                 ┌─────────────────┐
                 │  PostgreSQL     │  (Application DB)
                 │  (Outbox, etc.) │
                 └─────────────────┘
```

### 3. Workflow Patterns

#### 3.1 Core Workflow Structure (TypeScript)

```typescript
// workflows/discovery.workflow.ts
interface DiscoveryWorkflowInput {
  sourceId: string;
  tenantId: string;
  scanMode: ScanMode;
  requestedBy: string;
}

interface DiscoveryWorkflowState {
  status: DiscoveryStatus;
  currentStep: string;
  connectorId?: string;
  jobId?: string;
  scanResult?: ScanResult;
  evidenceRefs: EvidenceRef[];
  error?: WorkflowError;
}

export const discoveryWorkflow = defineWorkflow<DiscoveryWorkflowInput, DiscoveryWorkflowState>({
  name: 'discovery',
  version: '1.0.0',
  // Retry policy for transient failures
  retryPolicy: {
    initialInterval: '1m',
    backoffCoefficient: 2,
    maximumInterval: '1h',
    maximumAttempts: 10,
    nonRetryableErrorTypes: ['ValidationError', 'AuthorizationError'],
  },
});

discoveryWorkflow
  .start(async (input) => {
    // Step 1: Validate source & connector
    await step.execute('validate-source', async () => {
      const source = await activities.validateSource(input.sourceId, input.tenantId);
      if (!source) throw new ValidationError('Source not found');
      return { source };
    });

    // Step 2: Ensure connector enrolled
    const connector = await step.execute('ensure-connector', async () => {
      return await activities.ensureConnectorEnrolled(input.sourceId);
    });

    // Step 3: Create signed discovery job
    const job = await step.execute('create-job', async () => {
      return await activities.createDiscoveryJob({
        sourceId: input.sourceId,
        connectorId: connector.id,
        scanMode: input.scanMode,
        requestedBy: input.requestedBy,
      });
    });

    // Step 4: Wait for agent to complete (long-running, hours)
    // Uses signal for agent completion
    const result = await step.waitForSignal<ScanResult>('scan-completed', {
      timeout: '24h',  // Configurable per scan mode
    });

    // Step 5: Update inventory
    await step.execute('update-inventory', async () => {
      return await activities.updateInventory(input.sourceId, result);
    });

    // Step 6: Owner review (human task)
    await step.waitForSignal<ReviewDecision>('owner-review', {
      timeout: '7d',
    });

    return { status: 'COMPLETED' };
  })
  .signal('scan-completed', (result: ScanResult) => {
    // Validated by activity before signal
  })
  .signal('owner-review', (decision: ReviewDecision) => {
    // Approved / Rejected / Request Changes
  })
  .query('getState', (): DiscoveryWorkflowState => {
    // Returns current state for UI
  });
```

#### 3.2 Activity Definitions (Separate from Workflow)

```typescript
// activities/discovery.activities.ts
export const discoveryActivities = {
  validateSource: defineActivity(
    async (sourceId: string, tenantId: string): Promise<Source | null> => {
      // DB read; idempotent; fast
    },
    { retryPolicy: { maximumAttempts: 3 } }
  ),

  ensureConnectorEnrolled: defineActivity(
    async (sourceId: string): Promise<Connector> => {
      // May call connector control service; idempotent
    },
    { retryPolicy: { maximumAttempts: 5, initialInterval: '30s' } }
  ),

  createDiscoveryJob: defineActivity(
    async (input: CreateJobInput): Promise<DiscoveryJob> => {
      // Creates signed job; writes to outbox; returns job ID
      // Idempotent via idempotency key
    },
    { retryPolicy: { maximumAttempts: 3 } }
  ),

  updateInventory: defineActivity(
    async (sourceId: string, result: ScanResult): Promise<void> => {
      // DB writes; idempotent via job_id
    },
    { retryPolicy: { maximumAttempts: 3 } }
  ),
};
```

### 4. Transactional Outbox Pattern (For Non-Temporal Events)

For events that must be published reliably from non-workflow code (API controllers, workers):

```typescript
// Outbox table
CREATE TABLE event_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type VARCHAR(100) NOT NULL,           -- "CONSENT_WITHDRAWN"
    aggregate_type VARCHAR(100) NOT NULL,       -- "ConsentReceipt"
    aggregate_id UUID NOT NULL,
    tenant_id UUID NOT NULL,
    payload JSONB NOT NULL,                     -- Full event payload
    metadata JSONB,                             -- correlation_id, causation_id, etc.
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    attempts INT DEFAULT 0,
    last_error TEXT
);

-- Unique constraint for idempotency
CREATE UNIQUE INDEX idx_outbox_idempotency 
  ON event_outbox (aggregate_type, aggregate_id, event_type, metadata->>'idempotency_key')
  WHERE published_at IS NULL;
```

**Publisher Worker:**
- Polls `event_outbox` WHERE `published_at IS NULL` ORDER BY `created_at`
- Publishes to RabbitMQ (with message ID = `outbox.id`)
- On success: UPDATE `published_at = NOW()`
- On failure: Increment `attempts`; exponential backoff; dead-letter after 10 attempts

### 5. Retry, Deduplication, Dead-Letter

| Scenario | Handling |
|----------|----------|
| **Activity transient failure** | Temporal retry policy (exponential backoff, max attempts) |
| **Activity non-retryable failure** | Workflow fails; alert; manual intervention via signal |
| **Signal duplication (agent retry)** | Signal handler idempotent via `job_id` deduplication |
| **Human task timeout** | Escalation workflow; alternative approver; timeout config |
| **Workflow crash (worker down)** | Temporal recovers from history; replays deterministically |
| **Duplicate event in outbox** | Unique index on idempotency key; publisher skips |
| **RabbitMQ publish failure** | Outbox retry; DLQ after max attempts; alert |
| **Connector agent offline** | Job stays in queue; TTL expiry → workflow timeout → compensation |

### 6. Compensation / Saga Pattern

For multi-step workflows with rollback needs (e.g., deletion):

```typescript
export const deletionWorkflow = defineWorkflow<DeletionInput, DeletionState>({
  name: 'deletion',
  // ...
});

deletionWorkflow.start(async (input) => {
  const saga = new Saga();
  
  try {
    // Step 1: Dry run
    const dryRun = await step.execute('dry-run', () => activities.runDryRun(input));
    saga.addCompensation(async () => activities.cleanupDryRun(dryRun.id));

    // Step 2: Retention check
    await step.execute('retention-check', () => activities.checkRetention(input));
    // No compensation needed (read-only)

    // Step 3: Legal hold check
    await step.execute('legal-hold-check', () => activities.checkLegalHolds(input));
    // No compensation needed (read-only)

    // Step 4: Owner approval (human)
    await step.waitForSignal('owner-approval', { timeout: '30d' });

    // Step 5: Privacy approval (human)
    await step.waitForSignal('privacy-approval', { timeout: '30d' });

    // Step 6: Execute deletion (connector jobs)
    const results = await step.execute('execute-deletion', () => 
      activities.executeDeletion(input)
    );
    saga.addCompensation(async () => activities.compensateDeletion(results));

    // Step 7: Verify
    await step.execute('verify-deletion', () => activities.verifyDeletion(results));

    return { status: 'COMPLETED' };
  } catch (error) {
    // Execute compensations in reverse order
    await saga.compensate();
    throw error;
  }
});
```

### 7. Event Schema (Published from Workflows/Outbox)

```json
{
  "spec_version": "1.0",
  "event_id": "uuid-v7",
  "event_type": "DISCOVERY_COMPLETED",
  "tenant_id": "uuid",
  "timestamp": "2026-12-14T10:30:00.000Z",
  "correlation_id": "uuid",
  "causation_id": "uuid",
  "producer": "discovery-workflow",
  "producer_version": "1.2.0",
  "payload": {
    "source_id": "uuid",
    "scan_mode": "METADATA_SCAN",
    "tables_scanned": 142,
    "columns_classified": 2847,
    "evidence_refs": [
      {"type": "SCAN_RESULT", "object_key": "tenant-x/2026/12/14/scan-uuid.jsonl.gz", "hash": "sha256..."}
    ]
  }
}
```

---

## Consequences

### Positive
- **True durability:** Workflows survive any infrastructure failure
- **Human-in-the-loop:** Native signals for approvals, reviews, escalations
- **Visibility:** Temporal UI shows exact state, history, stack traces
- **Testability:** Time-skipping, deterministic replay, simulation
- **Saga support:** Built-in compensation for rollback scenarios
- **Polyglot:** TypeScript (API/workers) + Go (connector) SDKs

### Negative
- **Operational complexity:** Temporal cluster (3+ nodes, PostgreSQL, visibility)
- **Learning curve:** New paradigm (deterministic workflows, no side effects in workflow code)
- **Resource usage:** History retention, worker polling
- **Debugging:** Requires Temporal UI; not standard logs

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Temporal cluster outage | HA deployment (3+ nodes); multi-AZ; backup/restore tested |
| Workflow non-determinism | Code review: no random, no time, no I/O in workflow; only in activities |
| History growth | Retention policy (default 30 days); archival for compliance |
| Activity timeout misconfiguration | Sensible defaults; per-activity override; monitoring |
| Signal race conditions | Idempotent signal handlers; deduplication keys |

---

## Implementation Checklist

- [ ] Temporal cluster deployment (Docker Compose for dev; Helm for K8s)
- [ ] Temporal PostgreSQL schema (separate DB or schema)
- [ ] NestJS Temporal client setup (connection, interceptors)
- [ ] Workflow definitions for all 5 core workflows
- [ ] Activity implementations (idempotent, retryable)
- [ ] Signal handlers for human tasks (approval, review)
- [ ] Query handlers for UI state
- [ ] Outbox table + publisher worker (RabbitMQ)
- [ ] Dead-letter queue handling + alerting
- [ ] Saga compensation activities for deletion, withdrawal
- [ ] Temporal UI access (SSO, RBAC)
- [ ] Monitoring: workflow latency, stuck workflows, activity failures
- [ ] Integration tests: crash recovery, signal handling, compensation

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Custom DB state machine + workers** | No durability guarantee; manual retry/saga; no visibility |
| **Camunda/Zeebe** | Java-centric; BPMN not code; limited TypeScript |
| **Event sourcing + CQRS** | Overkill; complex; eventual consistency not needed for workflow state |
| **AWS Step Functions** | Vendor lock-in; not portable; cost |

---

## References

- Spec: Architecture README §4.2, §7, §9
- Spec: Claude Code Master Spec §6, §7.2, §7.3
- Spec: Ultimate Prompt §7 (Durable Workflows)
- Temporal Documentation: https://docs.temporal.io/
- Temporal TypeScript SDK
- Temporal Go SDK
- Saga Pattern: "Enterprise Integration Patterns" - Hohpe/Woolf