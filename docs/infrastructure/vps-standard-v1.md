# TRUVIS multi-product infrastructure standard v1.0

Status: proposed governance and migration runbook; live migration is not implied. Inventory verified on 2026-12-06 via Hostinger MCP.

## Non-negotiables
- TRUVIS is a multi-product technology company. Product ownership and environment boundaries precede service boundaries. Each product remains independently deployable, transferable and recoverable.
- GitHub TRUVIS26 is the source of truth for code, Compose definitions, versioned deployment/QA scripts, migrations and documentation. VPS checkouts are execution copies; identify releases by immutable commit SHA. Never hard-reset or overwrite dirty checkouts; reconcile local changes into a reviewed branch first. Never commit secrets, customer data, signing keys or operational databases.
- One trigger per end-to-end delivery workflow: sync exact revision, preflight, build, automated tests, emulator/browser E2E where applicable, validate, publish verified artifacts, test download URLs, report commit/build/version/test status. Resume/retry within the same pipeline; do not create parallel stacks or require manual stage-by-stage requests. Do not claim success when required gates fail.
- Preserve the successful EmiralX dev pipeline as one operational unit, including Android toolchain, emulator, QA, artifacts and download delivery. Internal components may be separate services only if transparent to the workflow. Do not rebuild, rename or split a working stack for cosmetic reasons.
- No interruption to running projects, no volume deletion, no credential changes, no unapproved exposure of services. Do not use global prune, down -v, image prune -a, or unrelated project restarts. Compose is logical isolation, not a hardened security boundary. Do not grant agents unrestricted Docker socket/host access.

## Target layout (new deployments; existing paths remain until a verified cutover)
```
/srv/truvis/
  infrastructure/
  products/<product>/<environment>/
  operations/
```
Use Compose project name <product>-<environment> and stable service IDs; use labels for product, environment, owner, workflow, retention and source revision. Build numbers and dates belong in release metadata/image tags, not permanent project identities. Retain separate persistent volumes, per-product private networks, narrowly scoped ingress and secrets. Shared proxy/monitoring/backup are infrastructure, not shared application databases. Add CPU/memory/log rotation controls after measurement; never starve an active build. Production and development should move to separate hosts as capacity requires. Do not move persistent data solely to enforce a directory convention.

## Observed VPS inventory and migration decisions
| Existing Compose project | Ownership / target | Action |
|---|---|---|
| emiralx-dev | EmiralX development delivery | Preserve exact working pipeline |
| download | EmiralX artifact delivery | Preserve endpoint and mounts; register under same product |
| emx-qa108-private-api-1205 | EmiralX QA | Preserve API, gateway, data and successful one-shot preparation service |
| embex | EMBEX | Preserve API, worker, database |
| infra | G9X | Preserve database; map existing identity |
| mcp_server | AMNA | Preserve Graphiti and FalkorDB |
| oauth-receiver | TRUVIS/AMNA; verify ownership | Preserve OAuth receiver |
| n8n-v1ri | Automation | Preserve credentials and workflows |
| postgresql-5g9h | Unknown | Quarantine from cleanup until owner/clients verified |
| traefik | Corporate ingress | Preserve routes, certificates, configuration |

Hostinger KVM 2, VM 1632017: 2 vCPU, 8 GiB RAM, nominal 100 GB disk. Four Hostinger backups listed; latest 2026-12-05; no snapshot observed. Backups are not proof of recoverability: require tested product-specific restore before migration. Current live files and mounts must be verified; this table is not permission to redeploy.

## Read-only preflight (authorized host operator)
Run with low IO priority during a quiet period and redact output before publishing:
```sh
df -h /
docker system df -v
docker compose ls -a
docker ps -a --format '{{.Names}} {{.Status}} {{.Image}}'
docker volume ls
docker network ls
docker ps -q | xargs -r docker inspect --format '{{.Name}} {{range .Mounts}}{{.Type}}:{{.Source}} -> {{.Destination}}; {{end}}'
```
Do not dump env vars, credentials, DB contents or full inspect output. Check build/emulator processes and locks, deployment jobs, backups, service health and artifact links. Identify ownership of each volume, image, checkout and cache. In particular preserve known EmiralX checkout, SDK, artifacts and deploy identity volumes, QA database, and all current aliases/URLs.

## Safe cleanup and migration acceptance
1. Inventory first and record current service IDs/health and disk baseline; abort cleanup when a build is active or storage ownership is ambiguous.
2. Review explicit candidates; delete only demonstrably abandoned, reproducible temporary files or build cache after checking locks and active references. Never delete SDK, signing materials, databases, verified APKs, working checkout or useful shared image. No global pruning.
3. Start by organizing the logical registry, not renaming live Compose projects. For physical migration, test a fresh configuration from GitHub in isolation, confirm current mounts, network aliases, credentials, data, routing, health checks and rollback. Retain legacy identities where change would interrupt consumers. Avoid concurrent DB writers and do not duplicate scarce build environments.
4. Use a reversible cutover only when zero downtime is demonstrable; otherwise leave service intact and defer. Record before/after health, service identifiers, disk usage and URL/functional smoke tests; restore previous config on regression.
5. Definition of done: no unrelated restart or outage; unchanged persistent state, routes and existing delivery capabilities; verified cleanup delta; registry and runbook in GitHub; unresolved candidates documented, not guessed.

## Applied on 2026-12-06
The read-only audit observed root filesystem 96 GiB total, 59 GiB used, 37 GiB available (62%). Visible Docker volumes approximately 15.8 GiB, BuildKit directory 2 MiB, container directory 12 MiB, system logs 129 MiB, /docker/.archive approximately 1.1 GiB. These are partial filesystem measurements, not a complete Docker image/cache inventory. Archive and persistent volumes were not deleted; ownership and active references are not yet established.
The registry generator was executed successfully, creating /srv/truvis/registry/vps-1632017 with ten symlinks grouped by product. This is a discovery/index layer only: do not run Compose using the symlink path, because relative bind paths and project identity may change. Resolve the original path and use the existing approved workflow instead. No live Compose files, project identities, mounts or routes were changed. Both temporary maintenance projects were removed. Post-check: original 15 container IDs unchanged, 14 running, one successful exited QA preparation container. Functional endpoint checks remain pending; container status is not equivalent to end-to-end availability.

## Subsequent ownership audit (2026-12-06)
A read-only inspection of Docker metadata found an additional running standalone container, embex-test-db, absent from Compose-only listings. Actual workload count observed: 14 running Compose containers plus 1 running standalone container; one exited successful QA preparation container. Do not remove or restart the standalone DB until EMBEX test lifecycle/owner confirms.
The inventory manifest is versioned in docs/infrastructure/vps-1632017-inventory.json and registered on host at /srv/truvis/registry/vps-1632017/inventory.json.
Five volumes had no recorded container mounts. The largest, emx-software-emulator-1204_emulator_sdk (4781 MiB), has Android 30 system images, emulator executable, AVD and QA home. The active toolchain volume has Android 36 platform and build-tools 36.0.0 under android/, but no emulator, system-images or avd at the inspected paths. The old SDK is therefore NOT approved for deletion until the current end-to-end pipeline proves a reproducible replacement and preserves any unique QA state. No references to the old volume name found in the 10 inspected live Compose files or default-branch code search; these do not rule out other scripts, branches or future use. Other unattached volumes include a QA backup, a work checkout, CRM PostgreSQL data and certificate data; all protected pending owner verification. Existing archive (~1134 MiB, mostly Paperclip) retained for rollback.
No existing volumes or workloads deleted. Temporary inspection and registry jobs are removed after use. Never infer disposability from absence of a Compose mount.
