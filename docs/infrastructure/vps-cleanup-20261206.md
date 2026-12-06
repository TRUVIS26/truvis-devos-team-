# VPS safe cleanup and source reconciliation — 2026-12-06

## Verified source of truth
- EmiralX active checkout: detached SHA d1f6e3c98a1a97e2f7664740e1e5f6932df8eb94, origin TRUVIS26/emiralx. Git status showed zero tracked changes and zero untracked entries (normal untracked mode, submodule changes excluded). Commit found in GitHub.
- EMBEX active checkout: branch ai-trade-simple, SHA 707691e228ff5e4a60dcdea3a2ea2264ae9e01b0, origin TRUVIS26/Embex-. Same clean status and GitHub commit verification. This is not a claim that the checkout matches the latest main or that ignored files are absent.
- No checkout reset, pull, branch switch, build or deployment was performed.

## Executed non-disruptive archive maintenance
- Read-only inspection of Docker metadata found no workload mount referencing /docker/.archive/20261206-cleanup. Archive root is root-owned mode 0700. Never print archived .env contents.
- Changed only two root-owned, regular, single-link archived .env files (hermes-agent-rucx and paperclip-po0p) from 0644 to 0600; checked resulting modes.
- Removed contents of the exact archived Paperclip npm content cache, paperclip-po0p/data/.npm/_cacache. Before removal verified UID 1000, only expected cache directories, no symlinks/hardlinked regular files or recent entries after 2026-05-02. A separate non-root, no-network, capability-dropped temporary job had write access only to that cache. Reclaimed 276553728 bytes (~263.7 MiB), from 276557824 to 4096 allocated bytes. Reinstallation of historical npm packages may require network access; the cache was not a durable backup.
- Preserved archived instances (~832 MiB), application data/config, _npx, logs, all live workspaces, APKs and volumes including the legacy emulator SDK. No global prune or runtime configuration change.

## Post-maintenance gate
Existing scripts/vps-healthcheck.cjs executed on VPS after cleanup: exit 0; 9 TCP checks passed; EMBEX and n8n health returned HTTP 200; both EmiralX Build 115 APKs matched SHA-256 and tokenized HTTPS endpoints returned HTTP 200 with matching lengths. No E2E/emulator rerun, no claim of all-product acceptance. Temporary maintenance projects removed.
Remaining: historical emulator AVD/QA state requires successful end-to-end replacement proof before deletion. Archived Paperclip application instances and detached DB/cert/backup data need retention/restore decision. Resource hardening of live containers still requires compatible planned rollout, not cosmetic recreation. Direct SSH and original Codex session are not available in this environment.
