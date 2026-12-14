# Threat Model

## Threat categories

- Cross-tenant data access
- Stolen or replayed connector credentials
- Malicious signed-job modification
- Privilege escalation
- PII exposure in logs, metrics, traces, or AI prompts
- Unauthorized or irreversible deletion
- Audit log tampering
- Compromised cloud identities
- Data-source credential theft
- Supply-chain compromise
- Availability loss and recovery failure

## Required mitigations

- RLS plus application tenant checks
- mTLS, certificate expiry, revocation, and replay cache
- Job schema allowlists and cryptographic verification
- Central authorization and privileged step-up authentication
- PII redaction and raw-data minimisation
- Approval, legal holds, dry runs, and execution verification
- Append-only audit storage and hash-chain validation
- Least-privilege workload identities
- Secret vaulting and certificate rotation
- Signed artifacts and dependency verification
- Backups, restore tests, RPO/RTO documentation

## Security acceptance gates

No production launch without tenant-isolation tests, connector security tests, audit integrity tests,
SAST/SCA findings triage, secret scanning, dependency review, and documented risk acceptance.
