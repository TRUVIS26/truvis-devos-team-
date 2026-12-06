# CLAUDE.md — [Your Project Name]

> Copy this file to `CLAUDE.md` in your target project root and fill in the
> placeholders. The two critical sections are "Operating mode" and "Launch status".
> Delete these instructions when done.

---

## Operating mode

Every inbound signal routes through **Tech Lead**. Tech Lead triages and dispatches
the right specialists. Do not bypass Tech Lead to talk directly to a specialist
agent — routing everything through Tech Lead is what keeps the Module Spec,
CLAUDE.md anchors, and QA chain consistent.

To start the per-module development cycle, use `/develop-next-module`.

---

## Project

- **Name:** `<your-project-name>`
- **Stack:** Next.js 16 App Router · React 19 · TypeScript 5 strict · Prisma 7 · Supabase Auth · Vercel
- **Launch checklist:** see `PROJECT.md → launchChecklistPath`

---

## Key paths

| Purpose | Path |
|---|---|
| App routes | `app/` |
| API routes | `app/api/` |
| Server actions | `app/**/actions.ts` |
| Shared components | `components/` |
| DB schema | `prisma/schema.prisma` |
| Migrations | `supabase/migrations/` |
| Auth helpers | `lib/supabase/` |
| Audit log | `lib/audit/log.ts` |
| Privacy gate | `lib/public/constants.ts` |
| Env example | `.env.example` |

---

## Invariants (never break these)

1. Every mutation on a sensitive table calls `withAuditedMutation`.
2. Every API response is filtered through `FORBIDDEN_FIELD_SET`.
3. Every migration runs `npm run lint:migrations` before merging.
4. `npm run check:foundations` passes before any build agent starts.
5. No `console.log` in production code.

---

## Launch status

> Tech Lead inserts `<!-- PROJECT:<slug> -->` anchors here when modules are in flight.
> Docs-Sync updates the status lines when modules ship.

### In-flight modules

<!-- Add in-flight module anchors below this line. Tech Lead manages this section. -->

---

## Completed modules

<!-- Tech Lead marks shipped modules here. Move anchors from "In-flight modules" to this section manually when a module's PR is merged. -->


## TRUVIS infrastructure and delivery rules (mandatory)

- TRUVIS is a multi-product company. Product and environment boundaries are independent; the VPS is an execution host, not a source repository.
- GitHub under TRUVIS26 is the source of truth for code, Compose, deployment scripts, migrations and release metadata. Work from an explicit commit SHA. Never reset or overwrite a dirty VPS checkout. Reconcile local changes via a reviewed branch. Never commit credentials, customer data, database dumps or publication tokens.
- A build/deploy request is one end-to-end workflow, not a request to split the workflow into independent operator steps: sync → preflight → build → required tests → emulator/browser E2E as applicable → artifact verification → publication and delivery. Preserve the established working pipeline; report failed gates, resume/retry safely, and never claim a release is done before the agreed acceptance criteria pass.
- Reuse the existing approved project environment. No duplicate builders, arbitrary containers, global pruning, volume deletion, live renames, broad Docker socket access, unreviewed firewall changes or unrelated service restarts. Protect active SDK, QA, databases, artifacts and recovery data. Do not split EmiralX dev/build/QA/delivery into separately triggered workflows.
- New runtime settings must be versioned in the owning repository, compatible with the actual product and tested before controlled deployment. Do not enforce limits or recreate live services just for cosmetic consistency. Check backup/restore readiness, service health and rollback first. Use per-product/environment locks; avoid simultaneous resource-heavy builds on a shared VPS.
- For the shared Hostinger VPS consult the central standard and inventory in [TRUVIS DevOS](https://github.com/TRUVIS26/truvis-devos-team-/tree/main/docs/infrastructure). Use the documented read-only health gate before and after changes; it is not a substitute for product-specific E2E tests. Stop and report any blocker rather than bypassing access or safety controls.
