# Multi-Cloud Deployment

Deployments may use AWS, Azure, GCP, or customer infrastructure. Provider-specific adapters
must implement provider-neutral interfaces. Static secrets are prohibited for workload identity.

Each deployment must record provider, region, identity, encryption key ownership, data residency,
network boundaries, and recovery configuration.
