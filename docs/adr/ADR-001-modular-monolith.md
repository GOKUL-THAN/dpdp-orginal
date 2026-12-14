# ADR-001: Modular Monolith and Service Boundaries

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Engineering Leads  
**Technical Story:** Define the initial backend architecture style and module boundaries

---

## Context

The Global Minds DPDP Platform requires a backend that supports:
- 18+ privacy domain modules (tenant, identity, inventory, consent, rights, processors, retention, incidents, etc.)
- Strict tenant isolation at every layer
- Durable workflows for long-running privacy operations
- Separately deployable connector agent and background workers
- Future potential to split services when scaling, security, or ownership demands justify it

The specification recommends: "Do not start with 15 microservices. Begin with a modular backend with clear domain boundaries, independent job workers and a separately deployable connector agent. Split services only when scaling, isolation, team ownership or availability requirements justify it."

## Decision

**Adopt a Modular Monolith architecture for the control plane backend (NestJS/TypeScript), with:**

1. **Single deployable API application** (`apps/api`) containing all domain modules
2. **Clear module boundaries** using NestJS modules with explicit public interfaces
3. **Shared kernel** only for: tenant context, auth, audit, events, database connection, configuration
4. **Separately deployable workers** (`services/worker`) for async job processing
5. **Separately deployable connector control service** (`services/connector-control`) for agent communication
6. **Separately deployable notification service** (`services/notification-service`) for email/webhook delivery
7. **Separately deployable connector agent** (`agents/connector-agent` in Go)

### Module Structure (per spec §7.2)

```
src/
├── modules/
│   ├── auth/                 # Authentication, sessions, MFA
│   ├── tenancy/              # Tenant lifecycle, isolation context
│   ├── organisation/         # Legal entities, business units, contacts
│   ├── users/                # User management, profiles
│   ├── roles/                # RBAC roles, permissions
│   ├── systems/              # Source system registry
│   ├── connectors/           # Connector registry, enrolment, certs
│   ├── discovery/            # Discovery job orchestration
│   ├── inventory/            # Datasets, data elements, lineage
│   ├── classification/       # Classification rules, review queue
│   ├── data-flows/           # Data flow mapping
│   ├── processing-activities/# RoPA register
│   ├── purposes/             # Purpose registry
│   ├── lawful-bases/         # Lawful basis registry
│   ├── notices/              # Notice templates, versions, delivery
│   ├── consent/              # Consent ledger, withdrawal
│   ├── rights/               # Rights requests, grievances, nominations
│   ├── processors/           # Processor/subprocessor register
│   ├── contracts/            # DPA, contract management
│   ├── retention/            # Retention policies, schedules
│   ├── legal-holds/          # Legal hold management
│   ├── deletion/             # Deletion workflow, verification
│   ├── incidents/            # Incident intake, breach workflow
│   ├── assessments/          # DPIA, risk assessments
│   ├── policies/             # Policy engine integration
│   ├── workflows/            # Workflow engine, state machines
│   ├── notifications/        # Notification templates, delivery
│   ├── audit/                # Audit events, evidence
│   ├── evidence/             # Evidence repository, exports
│   └── reports/              # Compliance reports, dashboards
├── shared/
│   ├── kernel/               # Tenant context, auth guards, audit interceptor
│   ├── database/             # Prisma/Kysely client, migrations
│   ├── events/               # Event bus, outbox pattern
│   ├── config/               # Configuration management
│   ├── security/             # Encryption, signing, redaction
│   └── health/               # Health/readiness endpoints
```

### Communication Patterns

| Pattern | Use Case | Implementation |
|---------|----------|----------------|
| **In-process** | Within same module, shared kernel | Direct function calls, dependency injection |
| **Module-to-module** | Cross-domain operations | Public module interfaces (controllers/services); no direct entity access |
| **Async/Eventual** | Workflows, propagation, notifications | Transactional outbox → RabbitMQ → Workers |
| **Sync RPC** | Connector control ↔ Agent | mTLS + signed JSON over HTTP/2 |
| **API** | Frontend, external integrators | REST/JSON, OpenAPI, `/api/v1` |

### Splitting Criteria (Future)

A module may be extracted as a separate service ONLY when ALL of:
- [ ] Independent scaling requirement (CPU/memory/throughput)
- [ ] Distinct security boundary (different trust zone, compliance scope)
- [ ] Separate team ownership with independent release cadence
- [ ] Availability isolation (failure shouldn't cascade)
- [ ] Technology heterogeneity (different language/runtime justified)

Each extraction requires a new ADR with cost/benefit analysis.

---

## Consequences

### Positive
- **Simpler operations:** Single API deploy, shared DB, easier transactions
- **Stronger consistency:** ACID within module boundaries; saga pattern for cross-module
- **Faster development:** No distributed tracing/debugging overhead initially
- **Clear boundaries:** Module interfaces enforce contracts; ready for extraction
- **Lower infrastructure cost:** Fewer containers, networks, service meshes

### Negative
- **Deployment coupling:** All modules deploy together (mitigated: feature flags, backward-compatible migrations)
- **Failure domain:** Bug in one module can crash API (mitigated: process isolation for workers; circuit breakers)
- **Scaling:** Must scale entire API (mitigated: horizontal scaling; workers separate; connector control separate)
- **Technology lock-in:** All modules TypeScript/NestJS (acceptable for MVP)

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Module boundaries erode over time | ESLint rules: no cross-module imports except via public interface; architecture tests |
| Shared kernel becomes "god module" | Strict kernel scope: only tenant, auth, audit, events, DB, config |
| Database becomes bottleneck | Read replicas for search/analytics; connection pooling; query optimization |
| Team conflicts on monolith | Clear module ownership; trunk-based development; PR size limits |

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Microservices from start** | Operational complexity; distributed transactions; network latency; premature optimization |
| **Microservices per domain (18+ services)** | Same as above; team size doesn't justify; connector agent already separate |
| **Modular monolith with separate DB per module** | Cross-module queries (inventory → processing activities → purposes) need joins; tenant isolation harder |
| **Serverless functions per endpoint** | Cold starts; workflow state management; debugging; vendor lock-in |

---

## Implementation Notes

1. **Enforce boundaries with tooling:**
   - `eslint-plugin-boundaries` or custom rule: `import/no-restricted-paths`
   - Architecture test: `npm run test:arch` validates no circular deps, no private imports

2. **Transactional Outbox Pattern** for reliable event publishing:
   - `outbox` table in same PG transaction as business operation
   - Worker polls outbox → publishes to RabbitMQ → marks published

3. **Feature Flags** for safe deployment:
   - LaunchDarkly-style or custom; per-tenant rollout

4. **Module Interface Contract** (TypeScript):
   ```typescript
   // Each module exports a public interface
   export interface InventoryModuleInterface {
     registerSource(dto: RegisterSourceDto): Promise<Source>;
     getInventory(filter: InventoryFilter): Promise<InventoryItem[]>;
     // ... only public operations
   }
   ```

---

## References

- Spec: Architecture README §4.1, §4.2, §9
- Spec: Claude Code Master Spec §7.1, §7.2
- Martin Fowler: "MonolithFirst" pattern
- Simon Brown: "Modular Monolith" architecture