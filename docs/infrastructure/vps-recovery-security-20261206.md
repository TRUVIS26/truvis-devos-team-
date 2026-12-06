# Recovery, network security and emulator retention — 2026-12-06

## Executed
- Confirmed four Hostinger backups, newest 2026-12-05 10:30 UTC. No snapshot existed. Created VM snapshot ID 496008 at 2026-12-06 10:05:17 UTC; provider expiry 2026-12-07 10:05:17 UTC (14:05 UAE). Not a permanent or application-consistent backup. Restore not tested.
- VM has no attached Hostinger firewall. Existing Truvis-CRM group is unsynced, has 22/80 only; do not activate.
- Created separate, unattached TRUVIS-VPS-1632017-Staged group ID 419457 with inbound TCP 22/80/443. Deliberately not activated. This is a draft, not an implemented firewall. Existing access unchanged.

## Listener evidence and activation gates
Host network /proc listener audit: wildcard TCP 22, 80, 443; loopback TCP 3001, 3006, 3099, 5434, 6379, 8000, 8090, 8095, 8501, 8765, 32768, 32769, 41789, 43335; specific-interface TCP/UDP 53 and UDP 60001/60002. Listener scope is not external reachability. Verify owner and required ingress for specific-interface UDP and DNS; verify current host firewall, management source ranges, IPv6/ICMP requirements, out-of-band console access and rollback before activating. Do not add arbitrary UDP allows or narrow SSH prematurely. No change to live network or host firewall.

## EmiralX emulator retention decision
Read-only scan of active workspace and SDK (limited depth): active SDK includes android/platform-tools/adb; no emulator executable, AVD configuration or system image found at inspected paths. Detached legacy SDK has emulator executable, adb, Android 30 aosp_atd x86_64 system image and emx-atd30 AVD. Active emiralx-dev Compose does not directly reference it. Exact active GitHub commit d1f6e3c98a1a97e2f7664740e1e5f6932df8eb94 contains app/tool/prepare_release_emulator.sh, test_qa108_emulator.sh and release_smoke.sh. Upgrade test needs actual SDK emulator, AVD, APK pairs, free disk and RAM; uses software acceleration. Protect legacy volume as a recovery resource until a fresh, isolated emulator test proves replacement and release workflow records E2E results. No concurrent emulator or new build started on shared 2-vCPU host. Do not conclude APK availability alone establishes E2E acceptance.

## Verification
Post-snapshot and staged firewall health gate: 9 TCP checks pass, EMBEX/n8n HTTP 200, both Build 115 APK hashes and published HTTPS lengths pass, failures empty. Temporary audit jobs removed. No live Compose deployment, service restart, persistent volume deletion or firewall activation. Remaining: per-product backup/restore validation, emulator E2E, dependency-aware firewall rollout and resource limits on controlled product deployment.
