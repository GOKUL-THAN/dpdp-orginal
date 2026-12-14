# Multi-Cloud Architecture

## Supported providers

The control plane shall use provider-neutral interfaces for cloud storage and identity.
AWS, Azure, and GCP adapters shall implement the same source and evidence contracts.

## Cloud data plane

- Prefer customer cloud identities and workload identities
- Never use static cloud keys in control-plane configuration
- Limit permissions to discovery and evidence operations
- Record provider, region, account/subscription/project, and role identity
- Support tenant-specific credential and key ownership

## High-risk operations

Remediation and deletion operations require a separate approval path, signed job scope,
dry-run evidence where available, and post-execution verification.
