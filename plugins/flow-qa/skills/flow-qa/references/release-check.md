# Release Check Playbook — Mode 4 (`REL-REQ-24`, `REL-REQ-14`)

> Load strictly on demand for **Mode 4 — Release Check** (`deploy`, `go live`, `publish`, `release check`, or `"it's live"`). Follow [`reliability-loop.md`](../../../flow-spec-check/rules/reliability-loop.md) § Release tags.

---

## 1. Hard Safety & Clean-Tree Gate

- **Local-Only & Never Auto-Deploy**: Inspect only local config and repository files; run any sweeps against non-prod/local preview targets only. NEVER run deploy or rollback commands, NEVER push Git tags, and NEVER print secret values (check env/config key names only).
- **Clean Working Tree Required**: Before running a release check or placing `ready-*`, verify `git status --porcelain` is empty. If unsaved changes exist, stop and ask the user in plain text to save a working checkpoint through the normal close-out first. *(If the user is saying `"it's live"` for an existing `ready-*` tag, jump straight to §4 Ready → Live.)*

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
  - Tag that exact clean commit locally as `ready-YYYY-MM-DD` (append `-HHMM` if today's tag exists; never overwrite, never push).
  - Present the drafted plain-language change notes and explain the user can deploy when ready and say **`"it's live"`** afterwards.
- **When User Says `"it's live"` (`Live`)**:
  - If **multiple unconfirmed `ready-*` tags** exist, list them with dates and summaries and ask in **plain text** (no card) which one went live before placing any tag.
  - Place `live-YYYY-MM-DD` (append `-HHMM` if today's tag exists; never push) on the **confirmed `ready-*` commit** (never on newer checkpoints).
  - Append a dated release entry to `docs/CHANGELOG.md` (§5) recording the plain-language change notes and each checklist item's status (`checked by tool` / `confirmed by you`).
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
```
