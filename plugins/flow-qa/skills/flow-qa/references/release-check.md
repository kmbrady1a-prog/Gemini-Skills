# Release Check Playbook — Mode 4 (`REL-REQ-24`, `REL-REQ-14`)

> Load strictly on demand for **Mode 4 — Release Check** (`deploy`, `go live`, `publish`, `release check`, or `"it's live"`). Follow [`reliability-loop.md`](../../../flow-spec-check/rules/reliability-loop.md) § Release tags and `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`.

---

## 1. Hard Safety & Clean-Tree Gate

- **Local-Only & Never Auto-Deploy**: Inspect only local config and repository files; run any sweeps against non-prod/local preview targets only. NEVER run deploy or rollback commands, NEVER push Git tags, and NEVER print secret values (check env/config key names only).
- **Clean Working Tree Required**: Before running a release check or placing `ready-*`, verify `git status --porcelain` is empty. If unsaved source/app changes exist, stop and ask the user in plain text to save a working checkpoint through normal close-out first. *(If Mode 4 records a newly entered `one-release-risk` waiver in `docs/FLOW_STATUS.md` or creates/updates `docs/CHANGELOG.md` below, commit those ledger/changelog files cleanly BEFORE verifying `git status --porcelain` is empty and placing `ready-*`. If the user is saying `"it's live"` for an existing `ready-*` tag, jump straight to §4 Ready → Live.)*

---

## 1B. Pre-Release Readiness Gate & Waivers (`RDY-REQ-06`, `RDY-REQ-07`)

Before placing `ready-*`, evaluate `docs/FLOW_STATUS.md` dynamically per `plugins/flow-project-map/skills/flow-project-map/references/readiness-ledger.md`:
1. **Re-Check Profile & Expire Prior Release Waivers**: Re-detect `ProjectProfile` (auto-reopening `permanent-na` if new risk/UI/spec capability was added; setting `hasFullSecurityPass = false` if a major post-launch risk surface appeared) and expire any leftover `one-release-risk` waivers from a prior release (restoring `Blocked` if `openBlockers > 0`, `Never run` if never passed, or `Needs re-check` if previously passed cleanly). Compute live staleness in memory across committed `Pass Commit..HEAD`, dirty working tree, untracked files, missing/rebased hashes, and full-scope coverage.
2. **Gate Thresholds**:
   - **First Go-Live** *(no prior `live-*` tag)*: **Block `ready-*`** if any applicable `ReleaseBlocker` (`SEC` requiring **Mode 3**, `QA` M1/M2, `MAP` M3) is `Never run` / `Needs re-check` / `Blocked (open findings)`, OR if `REF` or `SPEC` is `Blocked (open findings)` (`openBlockers > 0`).
   - **Later Releases** *(prior `live-*` tag exists)*: `SEC` evaluates `Ready` on full-scope **Mode 2** when `hasFullSecurityPass = true` and no major new risk surface was added (otherwise **Mode 3** is required again). Still **block `ready-*`** if `SEC`/`QA`/`MAP` is unready or `REF`/`SPEC` is `Blocked`. If `REF` or `SPEC` is `Never run` / `Needs re-check` with `openBlockers == 0`, print an explicit **Advisory Checklist Warning** without blocking routine bugfix releases.
3. **On Block — Sweep or Two-Tier Waiver (`permanent-na` / `one-release-risk`)**: Place **no** tag, print the plain-language readiness table naming exact missing/stale/failed gates and changed files, and offer running the needed sweep OR recording an explicit waiver:
   - Prompt the user for a non-empty 1-line reason (`<= 200` chars). **Reject blank, whitespace-only, or cancelled input—if blank or cancelled, keep `ready-*` strictly blocked.**
   - Save approved `one-release-risk` waivers (or `permanent-na` for inapplicable gates) in `docs/FLOW_STATUS.md`, create or update `docs/CHANGELOG.md` (§5) summarizing gate statuses + active waivers (creating minimal `docs/CHANGELOG.md` if absent), and **commit `docs/FLOW_STATUS.md` + `docs/CHANGELOG.md` cleanly before verifying empty `git status --porcelain` and tagging `ready-*`**.

---

## 2. Release Depth: First Go-Live vs. Later Releases

- **First Go-Live** *(no prior `live-*` tag)*:
  1. Run the **6-Item Release Checklist** (§3) and create `docs/RUNBOOK.md` (§5).
  2. Verify tests, production build, and save guard pass (`checked by tool`).
  3. Run the **dependency & licence check** (`REL-REQ-17`: outdated packages + GPL/AGPL/unknown licences; never auto-upgrade major versions).
  4. Run Mode 3 **accessibility scan** (`axe`, `REL-REQ-16`) and **performance warnings** (LCP/CLS on production-build preview, `INP` marked `field-only`, `REL-REQ-18`) against mapped `SCR-xxx` screens.
  5. Show the **Error-Reporting Tip (`REL-REQ-14`)**: append one plain-text line offering error reporting (the host's built-in logs or a free-tier crash service via `/flow-plan`), noting that setup code must scrub personal data (emails, tokens, user IDs via a `beforeSend`-style filter) and that **any paid service requires the user's explicit yes**.
- **Later Releases** *(prior `live-*` tag exists)*:
  1. Run the **6-Item Release Checklist** (§3), tests, build, and save guard; update `docs/RUNBOOK.md` if deploy/rollback steps changed.
  2. Draft plain-language change notes from working checkpoints since the last `live-*` tag.
  3. Re-run Mode 3 accessibility and performance sweeps **only** if files for screens registered in `docs/PROJECT_MAP.md` changed since the last `live-*` tag; otherwise skip sweeps.

---

## 3. Six-Item Release Checklist (`checked by tool` vs. `confirmed by you`)

Evaluate each item and record whether it was **`checked by tool`** (verified from local files/commands) or **`confirmed by you`** (asked in plain text when the hosting environment cannot be read locally—no extra card):

1. **Live-site settings exist**: Check required env/config variable names in local config/templates (`checked by tool`); ask user to confirm hosted env vars are set (`confirmed by you`) without ever printing secret values.
2. **Database security rules and indexes are deployed**: Inspect local rules/indexes files (`checked by tool`); ask user to confirm live deployment (`confirmed by you`) if host state isn't local.
3. **Data is backed up before any database change**: Check `docs/RUNBOOK.md` backup step and ask user to confirm a pre-migration backup exists when DB changes are included (`confirmed by you`).
4. **Deploy steps are written in order**: Verify ordered steps exist in `docs/RUNBOOK.md` (`checked by tool`).
5. **No test data (`QA_SYNTH_*`) or debug switches go live**: Scan repo/config for leaked `QA_SYNTH_*` fixtures, prod-enabled `DebugScreenId`, or debug flags (`checked by tool`).
6. **Rollback steps are written down**: Verify ordered rollback steps exist in `docs/RUNBOOK.md` (`checked by tool`).

If **any** item, test, build, or guard check fails: place **no** tag and list every missing or failing item in plain language.

---

## 4. Ready → Live Tagging & `docs/CHANGELOG.md` (`§ Release tags`)

- **On Passing Check (`Ready`)**:
  - If readiness gates passed (or were explicitly waived) cleanly, create/update `docs/CHANGELOG.md` summarizing gate statuses + active waivers (creating minimal `docs/CHANGELOG.md` if absent) and commit any `docs/FLOW_STATUS.md` / `docs/CHANGELOG.md` updates **before** verifying empty `git status --porcelain` and tagging that exact clean commit locally as `ready-YYYY-MM-DD` (append `-HHMM` if today's tag exists; never overwrite, never push).
  - Present the drafted plain-language change notes and explain the user can deploy when ready and say **`"it's live"`** afterwards.
- **When User Says `"it's live"` (`Live`)**:
  - If **multiple unconfirmed `ready-*` tags** exist, list them with dates and summaries and ask in **plain text** (no card) which one went live before placing any tag.
  - Place `live-YYYY-MM-DD` (append `-HHMM` if today's tag exists; never push) on the **confirmed `ready-*` commit** (never on newer checkpoints).
  - Expire any active `one-release-risk` waivers in `docs/FLOW_STATUS.md` back to `Blocked (open findings)` (`openBlockers > 0`), `Never run` (`lastPassedCommit == null`), or `Needs re-check` (`openBlockers == 0`, previously passed), and append/update a dated release entry in `docs/CHANGELOG.md` (§5) recording change notes, each checklist item's status (`checked by tool` / `confirmed by you`), gate statuses, and active waivers.
- **Reminder**: While any `ready-*` tag remains unconfirmed, `/flow-plan` and `/flow-debug` display `"never confirmed live; say *it's live* if it went out"` (newer `ready-*` supersedes older ones in reminders only).

---

## 5. Starter Templates

### `docs/RUNBOOK.md` Starter Template
```markdown
# Release & Operations Runbook

## 1. Environment Isolation
- Dev / local emulator target: `<commands / env file>`
- Live target: `<hosting dashboard / project name (no secrets)>`

## 2. Pre-Migration Backup
- Backup / export command before schema or data changes: `<command or host snapshot steps>`

## 3. Ordered Deploy Steps
1. Verify clean working tree and passing release check (`ready-*` tag).
2. Deploy security rules and database indexes: `<command / steps>`
3. Deploy backend services / APIs: `<command / steps>`
4. Build and deploy client app: `<command / steps>`
5. Run 5-minute golden smoke-test and confirm `"it's live"`.

## 4. Rollback Steps
1. Roll back client hosting release: `<dashboard button or CLI command>`
2. Roll back backend / functions if changed: `<steps>`
3. Restore database rules/indexes or snapshot if migrated: `<steps>`

## 5. Error Visibility
- Monitoring / logs: `<host logs or privacy-scrubbed error tracker>`
```

### `docs/CHANGELOG.md` Entry Starter Template
```markdown
# Changelog

## <YYYY-MM-DD> — Live (`live-YYYY-MM-DD[-HHMM]` from `ready-YYYY-MM-DD[-HHMM]`)
### What Changed
- <Plain-language summary of user-facing changes and fixes>

### Release Checks
- Live-site settings exist: `<checked by tool | confirmed by you>`
- Database rules & indexes deployed: `<checked by tool | confirmed by you>`
- Data backed up before DB changes: `<checked by tool | confirmed by you | N/A (no DB change)>`
- Ordered deploy steps in `docs/RUNBOOK.md`: `checked by tool`
- No `QA_SYNTH_*` test data or debug switches in live build: `checked by tool`
- Rollback steps in `docs/RUNBOOK.md`: `checked by tool`

### Readiness Gates & Waivers
- Gate statuses: `SEC: <Ready | Accepted risk (reason)> · QA: <Ready | Accepted risk> · MAP: <Ready> · REF/SPEC: <Ready | Warning>`
```
