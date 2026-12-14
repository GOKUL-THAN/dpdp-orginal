# ADR-004: Connector Language, Identity and Update Mechanism

**Status:** Proposed  
**Date:** 14 December 2026  
**Deciders:** Solution Architect, Connector Lead, Security Lead, Platform Lead  
**Technical Story:** Define the connector agent technology, identity model, and update/rollback process

---

## Context

The connector agent runs inside customer networks (on-premises, private cloud, public cloud VPCs). It must:
- Be easily deployable across Linux, Windows, container, VM, bare metal
- Establish strong cryptographic identity with the control plane
- Receive signed jobs and execute only approved operations
- Support certificate rotation, revocation, and binary updates
- Operate with minimal privileges (read-only by default)
- Be auditable and tamper-evident

## Decision

### 1. Language: **Go (Golang) 1.22+**

**Rationale:**
| Factor | Go Advantage |
|--------|--------------|
| **Portability** | Static binaries; cross-compile Linux/Windows/macOS/ARM/x64; no runtime dependency |
| **Concurrency** | Goroutines ideal for polling, local queue, concurrent source connections |
| **Security** | Memory safety; no CGO needed for core; easy to audit |
| **Ecosystem** | Strong TLS/crypto (stdlib); mTLS client; YAML/JSON config; Prometheus metrics |
| **Operations** | Single binary deployment; self-updating capability; small footprint (~10-20MB) |
| **Team Skills** | Growing Go expertise; simpler than Rust for this use case |

**Constraints:**
- No CGO for core functionality (pure Go TLS, database drivers)
- Use `golang.org/x/crypto` for Ed25519 signing
- Vendored dependencies; SBOM generation via `go mod vendor`

### 2. Identity Model: **X.509 Certificates with SPIFFE-inspired Structure**

#### Certificate Hierarchy
```
Root CA (Global Minds / Customer Managed)
└── Intermediate CA per Tenant (or per Deployment)
    └── Connector Agent Certificates
        ├── CN=connector-{agent-id}
        ├── O=Global Minds DPDP
        ├── OU={tenant-id}
        ├── SAN=DNS:connector-{agent-id}.{tenant}.dpdp.globalminds.internal
        ├── SAN=URI:spiffe://{tenant}.dpdp.globalminds.internal/connector/{agent-id}
        ├── Extended Key Usage: Client Auth, Server Auth
        └── Custom Extension: tenant-id, agent-capabilities, max-scan-mode
```

#### Certificate Lifecycle
| Phase | Mechanism | Validity | Rotation |
|-------|-----------|----------|----------|
| **Bootstrap** | One-time JWT token (HS256, 15 min expiry) | Single use | N/A |
| **Initial Cert** | Agent POSTs bootstrap token → Control Plane → Issues cert | 24 hours | Auto-rotate at 50% |
| **Operational Cert** | Agent uses cert for mTLS; presents on every poll | 24-72 hours | Auto-rotate at 50% |
| **Rotation** | Agent requests new cert before expiry (EST/ACME-style) | N/A | Controlled by Control Plane |
| **Revocation** | CRL published via HTTPS + OCSP responder; pushed via control plane event | Immediate | Agent checks on startup + periodic |

#### Agent Identity Verification (Control Plane → Agent)
1. Agent presents cert on mTLS handshake
2. Control plane validates: chain, expiry, revocation (CRL/OCSP), tenant-id matches
3. Control plane extracts `agent-id`, `tenant-id`, `capabilities` from cert
4. All subsequent job dispatch includes `tenant_id` matching agent cert

### 3. Job Signing: **Ed25519 Detached Signatures**

**Why Ed25519:**
- Fast verification (critical for agent)
- Small signatures (64 bytes)
- No padding oracle attacks
- Standard in `golang.org/x/crypto`

**Signing Flow:**
```
Control Plane (Private Key)                    Agent (Public Key)
       │                                           │
       ├── Job Payload (canonical JSON)           │
       │      │                                   │
       │      ▼                                   │
       │  Ed25519 Sign → 64-byte signature        │
       │      │                                   │
       │      ▼                                   │
       ├── { job, signature, key_id } ──────────► │
       │                                           │
       │                                        Verify:
       │                                        1. key_id matches trusted CA
       │                                        2. signature valid for job
       │                                        3. job.tenant_id == agent cert tenant_id
       │                                        4. job.expires_at > now
       │                                        5. job.nonce not in replay cache
       │                                        6. job.operation in allowlist
```

### 4. Binary Distribution and Updates

#### Distribution Channels
| Channel | Use Case | Verification |
|---------|----------|--------------|
| **Customer Portal (HTTPS)** | Manual download | SHA256 checksum; cosign signature |
| **Package Repositories** | Linux (apt/yum/apk), Windows (Chocolatey/Scoop) | Repo GPG sig; cosign |
| **Container Registry** | Kubernetes/Docker deployments | Cosign keyless; SBOM attestation |
| **Control Plane API** | Agent self-update | mTLS + Ed25519 signature |

#### Update Process (Agent Self-Update)
1. Control plane publishes `UpdateAvailable` event with version, SHA256, signature, release notes
2. Agent polls / receives event; verifies signature against trusted root
3. Agent downloads binary to staging area; verifies SHA256
4. Agent verifies **its own running binary signature** on startup (anti-tamper)
5. Agent performs atomic replace: `rename(new, current)` + exec
6. Agent restarts with new binary; re-establishes mTLS; reports version

#### Rollback
- Agent keeps previous binary (`connector-agent.prev`)
- Control plane can issue `ROLLBACK` job (signed)
- Agent verifies rollback signature; restores previous binary
- Rollback logged in audit trail both sides

### 5. Configuration Management

| Config Type | Source | Encryption | Rotation |
|-------------|--------|------------|----------|
| **Bootstrap Token** | Admin UI → Customer IT | In transit only (HTTPS) | Single use |
| **Agent Config (YAML)** | Control plane (signed) | At rest (AES-256-GCM) | On cert rotation |
| **Source Credentials** | Customer Vault / OS Key Store | Customer-managed | Customer-controlled |
| **Classification Rules** | Control plane (signed) | In transit (mTLS) | Versioned |

---

## Consequences

### Positive
- **Strong identity:** X.509 + SPIFFE enables zero-trust, auditability
- **Short-lived certs:** Limits blast radius of compromise
- **Signed jobs/updates:** Tamper-evident; replay protection
- **Go binary:** Simple deployment; no runtime hell; cross-platform
- **Self-update:** Reduces operational burden; controlled rollout

### Negative
- **PKI complexity:** CA management, CRL/OCSP, cert distribution
- **Go binary size:** ~15-20MB (acceptable)
- **Windows service management:** Additional complexity (NSSM or native)
- **Customer firewall/egress:** Must allow outbound to control plane

### Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| CA compromise | Offline root; short-lived intermediates; HSM; audit |
| Agent binary tampered in transit | Cosign verification; SHA256 pinning; customer verifies |
| Certificate expiry causes outage | Auto-rotation at 50%; alerting at 75%; health endpoint |
| Replay attack on job dispatch | Nonce + expiry + replay cache (LRU, 10k entries) |
| Agent runs unauthorized operation | Typed allowlist; signed job scope; read-only DB perms |
| Customer network blocks egress | Document required endpoints; private link option; proxy support |

---

## Implementation Checklist

### Agent (Go)
- [ ] mTLS client with cert rotation (using `crypto/tls` + custom `GetClientCertificate`)
- [ ] Bootstrap token exchange (HTTP POST → cert)
- [ ] Ed25519 job verification (using `golang.org/x/crypto/ed25519`)
- [ ] Replay cache (in-memory LRU + persistent to local queue)
- [ ] Local encrypted queue (AES-256-GCM; `golang.org/x/crypto/chacha20poly1305` or `aes/gcm`)
- [ ] Signed binary verification on startup (embedded public key)
- [ ] Self-update with atomic replace and rollback
- [ ] Health/heartbeat endpoint (Prometheus metrics)
- [ ] Structured logging with PII redaction (zap + custom core)

### Control Plane (NestJS)
- [ ] Certificate Authority (using `node-forge` or `pkijs` or Vault PKI)
- [ ] Bootstrap token issuance (JWT HS256, 15 min, single-use)
- [ ] Certificate issuance/rotation/revocation API
- [ ] CRL generation + HTTPS publication + OCSP responder
- [ ] Job signing service (Ed25519; key in Vault/HSM)
- [ ] Agent registry with capabilities, health, version
- [ ] Update publication with cosign signatures

### Contract Tests
- [ ] Bootstrap token exchange → valid cert
- [ ] Expired cert → agent blocked
- [ ] Revoked cert → agent blocked
- [ ] Invalid job signature → rejected
- [ ] Replayed job → rejected
- [ ] Out-of-scope operation → rejected
- [ ] Self-update verifies signature → success
- [ ] Tampered binary → startup failure

---

## Alternatives Considered

| Alternative | Rejected Because |
|-------------|------------------|
| **Rust** | Steeper learning curve; larger team ramp-up; Go stdlib TLS sufficient |
| **Node.js/Bun** | Runtime dependency; larger attack surface; single-threaded (workers needed) |
| **Python** | Runtime dependency; GIL; packaging complexity; slower startup |
| **JWT for job auth (no mTLS)** | No mutual auth; token replay risk; no cert-based identity |
| **SPIFFE/SPIRE full deployment** | Overkill for MVP; cert structure inspired by SPIFFE but simpler |
| **Container-only deployment** | Not all customers use containers; binary more universal |

---

## References

- Spec: Architecture README §5.2, §8.6
- Spec: Claude Code Master Spec §5.3, §7.2, §10.4
- SPIFFE/SPIRE Documentation
- Go TLS Documentation
- cosign/sigstore for supply chain security