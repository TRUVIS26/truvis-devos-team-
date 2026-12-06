# VPS 1632017 continuation — verified state and remaining execution gates

Observed 2026-12-06, approximately 13:40–13:50 UTC. Related: issue #12 and merged PRs #6–#11. This is an evidence record, not a production-readiness certificate. Machine-readable observations are in `vps-continuation-evidence-20261206.json`.

## Reconciliation actually performed

- Read issue #12, the six merged PRs and their current infrastructure files at central commit `ba5ad5f52d8dc88d43348627d3be04ef311faadb`.
- Queried the live VPS, Compose inventory, provider metrics, backups, snapshot, firewall groups and authorized SSH public-key names through the existing Hostinger connection.
- The ten preserved application Compose projects remain present: download, embex, emiralx-dev, emx-qa108-private-api-1205, infra, mcp_server, n8n-v1ri, oauth-receiver, postgresql-5g9h and traefik. These contain 14 running containers and one successful exited QA preparation container.
- A separate `truvis-emiral-git-preflight-20261206` job appeared during this audit. Its ownership is outside this maintenance operation; it was not removed. Compose-only inventory still does not establish the complete standalone-container inventory.
- EMBEX API and worker identities differ from the early morning audit. Current IDs are `7dac920bf6cd` and `d4bf2f57744b`. Concurrent product work is visible in EMBEX PR #29. No maintenance-driven product deployment, restart or migration was performed.
- The earlier seven-project archive and five-container cleanup are historical work. PR #9 separately records 276,553,728 bytes of archived npm cache reclaimed. Neither result was rerun or counted as newly reclaimed space.

## Resource measurements

These are Hostinger samples during concurrent product activity, not a controlled before/after benchmark of this continuation.

| UTC sample, 2026-12-06 | CPU | RAM used / total | Disk used |
|---|---:|---:|---:|
| 08:00, earlier audit | 16.29% | 3.52 / 8 GiB | 58.26 GiB |
| 13:00, continuation | 75.86% | 3.46 / 8 GiB | 59.70 GiB |

No new cache, image, persistent volume or product data was deleted during this continuation. Do not attribute the sample differences to maintenance. Existing resource caps and log policies are documented in the policy-validation report; their current host-level settings and workload peaks still require an authorized host inspection before enforcement changes.

## Recovery and network status

- Five provider backups are listed. Latest: ID `62910009`, created `2026-12-06T12:14:42Z`; previous IDs: 62725582, 62584614, 62440388 and 61603622.
- Snapshot `496008` exists and expires `2026-12-07T10:05:17Z`. No replacement snapshot was needed for the read-only reconciliation.
- The VPS has no attached Hostinger firewall group. Staged group `419457` remains detached with inbound TCP 22/80/443. Group `282508` remains unsuitable because its observed rules omit HTTPS.
- No firewall was activated, no host firewall changed, and no SSH key was added or removed. Host DNS/UDP dependencies, IPv6 behavior, management paths, maintenance locks and rollback access have not been reverified.
- Provider recovery points are not evidence of application-consistent PostgreSQL, FalkorDB, n8n or QA backups. No new product backup, isolated restore test, encrypted external-retention configuration or restore acceptance was completed here.

## Current health evidence

External read-only HTTPS probes returned:

| Endpoint | Result | Scope |
|---|---:|---|
| n8n host `/healthz` | 200 | Public health endpoint responds |
| `qa.emiral.app/health` | 200 | QA API health path responds |
| `api.truvis.ae/healthz` | 503 | Failure along the probe path; origin/layer not established |
| `ai.embex.ae/engine/v1/health` | 403 | Source-restricted endpoint; not evidence that the backend is down |

The existing `scripts/vps-healthcheck.cjs` was syntax-checked locally. An attempt to run its documented restricted-container form through Hostinger did not produce a container. Although the provider action returned `success`, the project inventory showed zero containers and its logs endpoint returned `Docker project not found`. Therefore **the host Health Gate was not executed or passed in this continuation**. The unique temporary project `truvis-maintenance-healthgate-20261206` was removed with action `130157124`, and its absence was read back from the project list. It had no Docker socket, writable host mounts, persistent volumes or product data. No replacement runner was installed.

Earlier successful Health Gate and Build 115 hash/delivery checks are documented by PRs #8–#10. They remain historical evidence; they were not relabelled as fresh checks.

## EmiralX protection and acceptance

The existing development workflow, builder, checkout, signing identity, active SDK, legacy emulator SDK/AVD, QA database, gateway configuration, published APKs and artifact links were preserved. No new build, emulator, parallel runner or separately triggered delivery stages were introduced.

The recorded EmiralX SHA is `d1f6e3c98a1a97e2f7664740e1e5f6932df8eb94`; it must be reconciled with the live checkout again before execution. Source review found that `test_qa108_emulator.sh` explicitly targets the 107→108 transition and fresh disposable QA108 AVDs, while `release_smoke.sh` targets a different legacy package. Neither script can be treated as proof of Build 115 E2E acceptance simply by running it unchanged. Use the current integrated product workflow and its reviewed version-specific gates; preserve legacy SDK/AVD until a replacement passes. No download token or private artifact URL is published in this record.

## Access blocker and next authorized execution

The current execution environment has no user SSH directory or SSH agent. The existing root SSH directory is not accessible to this process and no `sudo` command is installed. Hostinger reports public keys named `truvis-devops` and `truvis`; the matching usable private identities were not found here. No private key was transferred from another environment.

Issue #12 explicitly requires the original authorized identity and forbids changing credentials to work around access. A proposal to add and later revoke one temporary public SSH key is pending explicit user authorization; no such public key has been registered. The generated local private key is outside this repository and must never be committed or published.

Before further host mutations: establish approved SSH, inspect local instructions and existing maintenance/product locks, account for active development, run the existing Health Gate, and take suitable recovery points. Then perform application-consistent backups and isolated restore tests using existing approved credentials/storage; inspect the actual firewall and UDP/DNS owners before activation; measure resource peaks before caps; execute the existing EmiralX workflow as one coordinated operation; and verify every affected product afterward. Preserve live identities whenever a safe cutover cannot be demonstrated.

Remaining exceptions are therefore explicit: authorized host access, maintenance-lock coordination, fresh host Health Gate, AMNA external 503 diagnosis, per-product backup/restore and external retention, firewall activation/host hardening, measured resource-policy rollout, emulator E2E and complete pipeline acceptance. Do not close issue #12 or describe the VPS as fully production-ready on the strength of this report.
