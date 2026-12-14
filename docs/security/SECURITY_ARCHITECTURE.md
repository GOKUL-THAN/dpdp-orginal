# Security Architecture

## Identity

- OIDC/OAuth 2.0 for interactive users and service accounts
- SAML federation support for enterprise identity providers
- MFA required for privileged roles
- Short-lived sessions and revocable refresh credentials
- Central RBAC and attribute-policy evaluation

## Tenant isolation

Tenant context is mandatory for protected operations. Enforcement shall exist at API, database,
cache, queue, object-storage, search, and worker boundaries. PostgreSQL RLS is a backstop,
not a substitute for application authorization.

## Cryptography

- Customer-managed key options shall remain compatible with provider KMS/HSM
- Evidence and audit exports are integrity protected
- Secrets and private keys are never committed to source
- Certificate and key rotation have explicit runbooks

## Secure SDLC

- Dependency lockfiles
- Secret scanning
- SAST and SCA
- Container and infrastructure scanning
- Penetration testing
- Tenant-isolation and connector contract tests
- Signed release artifacts
