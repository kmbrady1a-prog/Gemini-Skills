# `docs/BACKLOG.md` Template (`flow-project-map`)

> **Generated-Only To-Do View (`REL-REQ-09`)**: Regenerate `docs/BACKLOG.md` during `/flow-project-map` **Mode 3 (Health Check)** or whenever the user explicitly asks to view/refresh the to-do list. **Never** hand-edit `docs/BACKLOG.md`—source documents remain the single source of truth. Drop items once marked done in their source (and clear bucket `③` once a rule is added for that category and cause).

---

## Generation Rules

1. **Collect open items** across these sources:
   - Unchecked slices (`[ ]`) in `docs/specs/*-requirements.md`
   - Open `REF-` deferrals in `docs/audit-history.md`
   - Open `SEC-` deferrals (with optional `reviewDate`) in `docs/security-history.md`
   - Open **Prototype Shortcut** cleanup triggers (`Rule bent | Why | Cleanup trigger`)
   - Repeated lesson groups in `docs/lessons.md` (`2+` saved lessons sharing the same `category` **and** `escapedPast`, with no matching rule added yet)
   - Unconfirmed **ready version** (`ready-*` local tag with no `live-*` tag on its commit per `plugins/flow-spec-check/rules/reliability-loop.md` § Release tags; newer `ready-*` supersedes older ones in reminders)
2. **One line per open item**, linking to its source ID and file path: `- [<sourceId>](<sourceFile>) — <plain-language summary> *(optional: review by YYYY-MM-DD)*`.
3. **Strict fixed order (`①` through `⑥`)**—omit empty buckets only if desired, or write `*(None)*`:

```markdown
# Project To-Do View (`docs/BACKLOG.md`)

> *Auto-generated from project specs, audit/security logs, lessons, and version tags. Do not hand-edit; edit the linked source file and re-run `/flow-project-map` (Mode 3) to refresh.*

## ① Urgent & Overdue *(Overdue security/review dates or unconfirmed ready version)*
- [`SEC-001`](docs/security-history.md) — <Summary> *(Review due: YYYY-MM-DD)*
- `ready-YYYY-MM-DD` — never confirmed live; say *it's live* if it went out

## ② Unfinished Slice *(Partially delivered `[ ]` slices)*
- [`<Slice Name>`](docs/specs/<spec>.md) — <Remaining items summary>

## ③ Repeated Lessons *(2+ saved lessons with same category and cause, no rule yet)*
- [`<Category> / <Cause>`](docs/lessons.md) — <Count> lessons; say *add rule* to prevent recurrence

## ④ Next *(Open `Next` spec slices and non-overdue `SEC-` / `REF-` items)*
- [`<Slice / ID>`](docs/specs/<spec>.md) — <Summary>

## ⑤ Cleanups *(Open Prototype Shortcut cleanup triggers and minor cleanups)*
- [`<Shortcut / ID>`](docs/specs/<spec>.md) — <Cleanup trigger>

## ⑥ Later *(Open `Later` spec slices)*
- [`<Slice Name>`](docs/specs/<spec>.md) — <Summary>
```
