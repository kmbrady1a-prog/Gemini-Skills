# Flow Plan Reference Templates (`/flow-plan`)

Self-contained templates for Phase 0 bundling, `implementation_plan.md`, conditional Boundary Contracts, and Step 4 close-out (zero workspace-relative dependencies on other plugins).

---

## 1. Self-Contained Essential Slice #0 Checklist (Phase 0)

Use **only** on brand-new repositories with no existing production feature screens/modules (never auto-trigger on populated brownfield repos). Inspect each item individually so retries bundle **only** missing items, and recommend capping Cycle 1 feature scope to **1 anchor screen** (`SCR-001`).

### Universal Core (All Projects)
- [ ] **Git & Secret Hygiene**: Git initialized + `.gitignore` blocking `.env*`, private keys, build artifacts, and caches; clean checkpoint ready.
- [ ] **Strict Linter / Analyzer (`0` Warnings Baseline)**: Strict static analysis and compiler/type checks enabled so errors fail immediately.
- [ ] **Clean Layer Boundaries + Mechanical Boundary Gate**: Canonical layout (`UI/Entry -> State/Controller -> Front-Door Service/Repository -> DB/API`) with initial shared Front Door registered in `docs/PROJECT_MAP.md`, enforced via native import/global linter rules or unit-test fallback (`N/A` if no supported linter/runner; use Scoped Ratchet on brownfield repos).
- [ ] **Deterministic Map Freshness Check**: Zero-dependency `docs/PROJECT_MAP.md` check (case-exact disk paths, `<= 200`-line / sub-map cap, broad `watchedDirs` + default `ignorePatterns`) wired into `test`/`lint`.
- [ ] **1 Passing Smoke Test + Fixtures Folder**: 1 working unit/smoke test verifying local test execution + `test/fixtures/` folder ready for frozen sample/old-version fixtures.
- [ ] **Environment & Backup Skeleton**: Explicit `dev` vs. `prod` configuration separation and basic recovery/backup approach matching the storage model.
- [ ] **Project Context Kit**: Initialize `GEMINI.md` + `docs/PROJECT_MAP.md` scaffold (for low-token routing and Front-Door registration).
- [ ] **Central Security Front Doors *(Matched to Scope)***: Auth/role guards (client usability guard **plus** server-side enforcement + default-deny DB rules for multi-user apps), shared input validation/sanitization, central secrets/secure-storage loader, outbound rate-limit/abuse guards, and redacted logging.

### UI Applications Only *(Include ONLY When a UI Framework / Entrypoint Is Present)*
- [ ] **Central Theme & Design Tokens**: Single authoritative tokens/theme file (colors, typography, spacing)—no hardcoded hex colors or inline styles in screens.
- [ ] **3 Shared UI Primitives + `DebugScreenId` Overlay**: Reusable confirmation modal, error/success banner, busy/loading button, plus a shared `DebugScreenId` (debug screen identifier overlay/const, red background + bright white text) controlled by a Settings toggle.

*(Post-Checkpoint Cycle 1 Feature Scope: Build **1 Canonical Anchor Screen (`SCR-001`)** wrapped in `DebugScreenId` with an explicit state union (`idle | loading | ready | error`) and register it in `docs/PROJECT_MAP.md` **after** the Phase 0 Green Checkpoint passes.)*

### Quick Stack Reminders *(Select Matching Stack Only)*
- **Web / React / TS / Firebase**: `tsc --strict` + ESLint (`no-restricted-imports` + `no-restricted-globals` on UI layers) + Node `check-map.mjs`; no secrets in `VITE_*`/`REACT_APP_*`; `AbortController` on async fetches; responsive breakpoints & keyboard a11y; local Firebase Emulator for auth/rules tests.
- **Flutter / Dart / Android**: Strict `analysis_options.yaml` (`strict-casts`, `strict-inference`, `unawaited_futures`, `cancel_subscriptions`) + Dart boundary & `project_map_test.dart` tests; Dart 3 `sealed class`/`enum` state unions; release R8 rules & secure storage.
- **Native Android / Kotlin (Compose)**: Strict Kotlin warnings; Detekt `ForbiddenImport` + `ProjectMapTest.kt`; `sealed interface` UI states; safe-area/IME insets + `collectAsStateWithLifecycle`; Room/DataStore migrations; release R8/ProGuard rules.
- **Python**: Ruff (`TID251` banned-api) + `pytest` `test_project_map.py` alongside `mypy`/`pyright`.

---

## 2. `implementation_plan.md` Cycle Template

Write to `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`):

```markdown
# Implementation Plan: <Cycle / Slice Title>

## Goal & Cycle Scope
- **Source**: `<docs/specs/<slug>-requirements.md | docs/specs/<slug>-resolution.md | Prompt (zero-spec)>`
- **Active Scope**: `<Slice N / Anchor Screen SCR-xxx / Feature Update>`
- **Phase 0 Bundled?**: `<Yes — missing items: ... (Green Checkpoint before Slice 1) | No (existing project / already complete)>`

## 1. Mini Spec-to-Plan Alignment Check
| Spec ID / Goal | Planned Step(s) | Verification |
| :--- | :--- | :--- |
| `<REQ-01 / Prompt Goal>` | `<Step(s) / Target files>` | `<Exact CLI test/lint or user visual check>` |

### Entity Constraint Propagation *(Omit if spec has no `Key Entities & Rules`)*
| Entity / Field | Type & Nullability | Max Length / Enum / State Rules | Enforced In (Step / Layer) |
| :--- | :--- | :--- | :--- |
| `<User.email>` | `<string, required>` | `<max 254, lowercase, valid email>` | `<Validator + Repo + Form>` |

- **Contradictions / Precedence Confirmed**: `<None | Highlight prompt or *-resolution.md conflict vs. Key Entities & Rules for user confirmation>`
- **Unrequested Scope Additions Flagged**: `<None | List any extra items not requested>`
- **Boundaries Preserved**: `<Confirmed against spec Hard Boundaries & Confirmation Gates | N/A — spec predates Hard Boundaries>`

## 2. Inline Boundary Contract *(Conditional — Include ONLY for external/public API, shared-library/package interface, or stateful webhook/payment/sync)*
- **Boundary**: `<Route / Package API / Webhook / Sync Endpoint>`
- **Inputs & Auth**: `<Schema, bounds, auth/signature requirement>`
- **Outputs & Error Cases**: `<Success payload, 4xx/5xx or typed error cases>`
- **Idempotency / Retry / Ordering / Versioning**: `<Idempotency key, retry safety, monotonic/version rules>`

## 3. 4-Point Foundation & Reuse Check
1. **Front Doors & UI Reuse**: `<Existing modules/tokens from PROJECT_MAP.md / GEMINI.md reused; new Front Doors to register>`
2. **Explicit States**: `<Happy path, empty, loading/saving, error, explicit state union>`
3. **Concurrency & Interruptions**: `<Back/dismiss mid-flow, double-tap/re-entrancy guard, offline/retry safety, sync>`
4. **Evolution, Backward Compat & Security**: `<Clean refactor vs. flags, legacy data compat, firestore-rules-author delegation, PROJECT_MAP/GEMINI sync>`
- **Intentional Prototype Shortcut *(Optional)* **: `<None | Rule bent (never Floor Guard or Security) | Why needed now | Cleanup trigger>`

## Review Focus *(Domain & Input-Data Edge Cases — Distinct from `## 3. 4-Point Foundation & Reuse Check`)*
*(List `1–5` domain, boundary, or input-data edge cases that could break this slice—e.g., empty/Unicode strings, timezone midnight, zero/negative values, partial nulls—or write `None — <reason>` for trivial slices. Map each item to a concrete step, automated test, or manual check.)*
- **Edge Case 1**: `<Domain/input failure mode>` -> **Target**: `<Step N / Test case / Manual check>`
- **Riskiest Step & Early Signal**: `<Single step most likely to go wrong + concrete early check/signal | None — <reason> for trivial slices>`

## 4. Ordered Thin-Slice File Changes, Pre-Flight & Sizing
- **`firestore.rules` Pre-Flight**: `<N/A | firestore-rules-author available and delegated | Blocked/split prior to approval>`
- **Cycle Size Check**: `<N prod files (<= ~10-15) | Split/checkpoint recommended if > ~10-15 prod files or Phase 0 + > 1 anchor screen>`
*(Update checkboxes post-`Approve` strictly after observed output: `[ ]` pending, `[/]` in-progress or failing with a 1-line blocker/error note, `[x]` verified—reverting to `[/]` if a later step regresses it, `[~]` descoped.)*
- [ ] **Phase 0 *(if bundled)* ** -> **Green Checkpoint**: `<strict lint + 1 smoke test green>`
- [ ] `[NEW/MODIFY] <shared_core / domain / data files>`
- [ ] `[NEW/MODIFY] <state / UI / test files>`

## 5. Verification Plan
- **Automated Checks**: `<Exact build, lint/analyzer, and unit/integration test commands>`
- **Visual / Device Attestation *(if non-automatable UI)* **: `<Explicit UI checks requiring user confirmation>`
```

---

## 3. Step 4 Close-Out, Quick Outline & Spec Sync Snippets

### Shipped vs. Outline / Entities Summary (Present Before Close-Out Gate)
```markdown
### Shipped vs. Outline / Entities Summary
- **Verified Shipped**: <Files/screens/tests verified green + observed command results>
- **Live Deviations / Partial Items**: <Any differences from plan/outline or unchecked remaining items>
- **Active Prototype Shortcuts**: <None | Rule bent — cleanup trigger (to persist under *Open Questions / Unconfirmed Assumptions / Pending Research* on sync)>
```

### Quick Outline Template (Zero-Spec Cycle Close-Out)
When zero-spec mode selects `Capture Quick Outline (docs/specs/<slug>-requirements.md)`, write using `/flow-discuss-design`'s standard template (`docs/specs/<slug>-requirements.md`), then immediately register it in `docs/PROJECT_MAP.md`'s Smart Doc Index (if present):
- **Problem Statement, Goals, Non-Goals, Anti-Goals, Hard Boundaries & Confirmation Gates (when relevant) & Architecture/Stack Context**
- **Functional Requirements, Key Entities & Vertical Slices**: Compact **Key Entities & Rules** table + **`Now (Slice 1 — MVP)`**, **`Next (Slice 2)`**, **`Later`** with `[x]`/`[ ]` checkboxes (strictly verified items only) and Given/When/Then scenarios + `REQ-*` IDs
- **Non-Functional Requirements**: `NFR-*` items (security, error states, floor/verification)
- **Decision Rationale Log**
- **Open Questions, Unconfirmed Assumptions & Pending Research** *(including any open Prototype Shortcut cleanup triggers)*
- **Revision History**

### Verification-Backed Checkbox & Heading-Based Spec Sync Rules
- **Automatable criterion**: Check `[x]` only with observed passing build/lint/test output.
- **Non-automatable UI criterion**: Check `[x]` only after explicit user confirmation + inline annotation: `(automated checks + user visual confirmation)`.
- **Open Prototype Shortcut Persistence** *(match target spec's `Open Questions / Unconfirmed Assumptions / Pending Research` heading regardless of section number; append heading if absent)*:
  `- [ ] **Prototype Shortcut Cleanup**: <Rule bent> — <Why needed now> — Trigger: <Cleanup trigger>`
- **Revision History Append** *(match target spec's `Revision History` heading regardless of section number; append heading if absent)*:
  `| YYYY-MM-DD | vX.Y | Shipped <Slice / Cycle summary> via /flow-plan; verified <checks>. |`

### Standardized `Next Steps` & Session Hygiene Footer
```markdown
**Next Steps**: <Logical follow-up: e.g., run `/flow-plan` for Slice 2, `/flow-qa` to verify live journeys, `/flow-refactor-audit` Mode 1 Lock-In, or `/flow-project-map` to initialize the Context Kit.>
**Session Hygiene**: Stay in this warm chat for direct follow-up tweaks in the same files, or run `/compact keep shipped files, decisions, and open shortcuts` / start a fresh chat *(referencing `@<active-spec-or-resolution-path>` when a spec/resolution exists)*.
```
