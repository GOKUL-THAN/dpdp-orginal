# On-Premises Connector Architecture

## Agent model

The agent runs inside the customer network and makes outbound-only authenticated connections.
It receives signed jobs, executes approved operations locally, and returns metadata and evidence.

## Required protocol properties

- One-time enrolment token
- Short-lived mTLS identity
- Signed, tenant-scoped, expiring jobs
- Replay protection
- Typed operation allowlist
- Read-only scan credentials by default
- Local encrypted queue
- Heartbeat and version reporting
- Revocation and recovery support

## Deployment requirements

- Agent runs as a dedicated least-privilege service identity
- Source credentials remain in the customer environment
- Raw source records are not uploaded unless an explicitly approved sampled operation requires it
- Offline execution produces signed evidence for later upload
