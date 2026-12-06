# VPS security, resources and delivery validation — 2026-12-06

## Observed live configuration
- All 16 observed workload containers (15 running, one completed QA prepare) use bounded json-file logs; 14 use 10m x 3 and the two EmiralX build/download containers use 2m x 1.
- No privileged workload containers. Traefik alone mounts the Docker socket and uses host networking; its read-only socket mount does NOT make Docker API access read-only. Plan a scoped read-only proxy or file-provider migration after verifying routes and rollback; do not change live ingress now.
- EmiralX builder: 3200 MiB RAM, 1.5 CPU; downloads: 192 MiB, 0.5 CPU. EMBEX API/DB/worker: 320/256/384 MiB RAM. Remaining observed containers have no explicit RAM cap. Avoid summing the instantaneous API stats (some memory values reported as zero); establish peak/baseline measurements before changing limits.
- Existing EMBEX private network, EmiralX QA isolated network, product Compose default networks. All seven published non-ingress service ports in Compose inventory bind to loopback; this does not prove host firewall status.
- Five containers use read-only root filesystem, three no-new-privileges. Other services require per-image compatibility checks before applying these controls; no pids caps observed.
- Do not change existing runtime policy through Compose replace/restart or direct cgroup manipulation. No safe in-place resource update operation was available via Hostinger MCP. Apply reviewed, product-specific changes on next controlled rollout only.
- Retain active and detached volumes as in inventory. Never turn an unused-looking SDK, CRM DB, cert store or backup into automatic cleanup.

## Observed service checks
Nine TCP endpoints passed (EMBEX, G9X, FalkorDB, AMNA browser, Graphiti, n8n, unclassified PostgreSQL, HTTP, HTTPS ingress). EMBEX GET /engine/v1/health and n8n GET /healthz returned HTTP 200. EMBEX /health returned 404 because it is not the implemented endpoint. Docker health status remains separate from application E2E.
EmiralX TEST 3.1.1 Build 115: both APKs match their SHA-256 files; HTTPS and internal tokenized routes returned 200 and exact Content-Length (Individual 53880150 bytes; Business 53123238 bytes). Unpublished numeric URLs correctly returned 404. Never print publication tokens in audit logs. No new build or emulator test was run; delivery readiness is not E2E QA certification.

## Target operating policy
1. Use existing successful end-to-end pipeline from exact GitHub SHA through tests, QA and authenticated artifact delivery. Use lock per product/environment; reuse SDK and caches; no parallel stacks on this small host.
2. Default new service controls: nonprivileged, drop unnecessary capabilities, no-new-privileges, read-only root where compatible, explicitly bounded logs and RAM/CPU/pids calibrated against observed peak; no unrestricted Docker socket. Record exceptions and rollback.
3. Current 2 vCPU/8 GiB shared host: protect RAM/CPU headroom for builds and production; don't add a permanent monitoring container for a simple read-only probe. Suggested operator alert thresholds: disk 75% warning/85% critical, RAM 80% warning/90% critical sustained, CPU >85% sustained; measure trends rather than reacting to one sample.
4. Run scripts/vps-healthcheck.cjs using authorized host Node or an ephemeral restricted Node container; bind metadata and artifact directories read-only and use host network for local probes. Set TRUVIS_DOCKER_METADATA and TRUVIS_EMIRALX_ARTIFACTS for mount paths. Exit nonzero on failed health, unexpected privileged/socket policy, unbounded json-file logs or delivery validation. Never add automatic restart/prune. The script is a pre/post deployment gate, not a continuous monitor or a replacement for product E2E.
5. Before enforcing settings or renaming live stacks: review actual Compose source in product GitHub repos, test matching configuration, prepare backups and rollback, verify endpoint and product E2E. No live deployment, restart or policy change was made as part of this audit.
