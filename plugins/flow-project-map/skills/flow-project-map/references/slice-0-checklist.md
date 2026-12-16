# Slice #0: Golden Architecture Skeleton Checklist (`flow-project-map`)

Present this tailored starter checklist right after **Mode 1 (New Project Scaffold)** creates `GEMINI.md` and `docs/PROJECT_MAP.md`. Completing Slice #0 via `/flow-plan` (which automatically bundles missing essential items as **Phase 0** inside Cycle 1 on brand-new repos, or via built-in `/plan`) before Feature #1 ensures every future AI session copies clean patterns instead of quick prototype shortcuts.

---

## Universal Slice #0 Core (All Projects)

- [ ] **Git & Secret Hygiene**: Initialize Git + `.gitignore` blocking `.env*`, private keys, build artifacts, and local caches; make an initial clean checkpoint commit.
- [ ] **Strict Linter / Analyzer from Day 1**: Turn on strict static analysis and compiler/type checks (`0` warnings baseline) so errors fail immediately rather than piling up.
- [ ] **Clean Layer Boundaries + Mechanical Boundary Gate**: Establish the canonical layout (`UI/Entry -> State/Controller -> Front-Door Service/Repository -> DB/API`), register the first shared Front Door in `docs/PROJECT_MAP.md`, and enforce forbidden imports/globals mechanically via native linter rules or unit-test fallback (see `references/mechanical-checks.md`; `N/A` if no supported linter/test runner, Scoped Ratchet on brownfield repos).
- [ ] **Deterministic Map Freshness Check**: Wire a zero-dependency `docs/PROJECT_MAP.md` freshness check (case-exact disk paths, `<= 200`-line / sub-map cap, broad `watchedDirs` + default `ignorePatterns`) into `test`/`lint` (see `references/mechanical-checks.md`).
- [ ] **1 Passing Example Test + Fixtures Folder**: Add 1 working unit/smoke test verifying the test runner passes locally, plus a `test/fixtures/` folder ready for frozen sample/old-version data fixtures.
- [ ] **Environment & Backup Skeleton**: Define clear `dev` vs. `prod` configuration boundaries and a basic recovery/backup approach matching the storage model.
- [ ] **Central Security Front Doors *(Matched to App Scope)***: Put shared security plumbing in one place—auth/role guards (client usability guard **plus** a server-side `requireAuthAndRole` wrapper + default-deny DB rules for multi-user apps), shared input validation/sanitization, a central secure-storage / server-only secrets loader, outbound API rate-limit/abuse guards, and safe error/log redaction. *(Golden Rule: UI checks are for usability only—real access locks and private keys stay strictly server/database-side.)*

---

## UI Applications Only *(Omit for CLI / Backend / Library Repos)*

- [ ] **Central Theme & Design Tokens**: Create one authoritative theme/tokens file (colors, typography, spacing) so screens never hardcode hex colors or inline styles.
- [ ] **3 Shared UI Primitives + `DebugScreenId` Overlay**: Create reusable confirmation modal, error/success banner, busy/loading button, and a shared `DebugScreenId` (or stack-equivalent) screen-marker wrapper (red background, bright white text) controlled by a Settings toggle; register all of them under **Shared "Front-Door" Modules & Components** in `docs/PROJECT_MAP.md`.
- [ ] **1 Canonical Vertical Slice (`SCR-001`)**: Build one tiny working screen wrapped in `DebugScreenId`, wired through an explicit state union (`idle | loading | ready | error`), and registered in `docs/PROJECT_MAP.md`.

---

## Quick Stack Reminders *(Include Only What Matches the Chosen Stack)*

- **Web / React / TypeScript / Firebase**: Enable `tsc --strict` + ESLint (`no-restricted-imports` + `no-restricted-globals` on UI layers) + Node `check-map.mjs`; keep secrets out of client-bundled `VITE_*` / `REACT_APP_*` vars; guard async fetches with `AbortController`; verify responsive breakpoints & keyboard a11y; wire Firebase Emulator for local auth/Firestore rules testing before touching live projects.
- **Flutter / Dart / Android**: Enable strict `analysis_options.yaml` (`strict-casts`, `strict-inference`, `unawaited_futures`, `cancel_subscriptions`) + Dart boundary & `project_map_test.dart` tests; use Dart 3 `sealed class` / `enum` state unions; keep `android/` release/R8 rules and secure storage configured cleanly.
- **Native Android / Kotlin (Jetpack Compose)**: Enable strict Kotlin compiler warnings, Detekt `ForbiddenImport` + `ProjectMapTest.kt`, Compose stability/state hoisting with `sealed interface` UI states, safe-area/IME insets and lifecycle-aware `StateFlow` collection (`collectAsStateWithLifecycle`), offline Room/DataStore migrations, and release R8/ProGuard rules.
- **Python**: Enable Ruff (`TID251` banned-api) + `pytest` `test_project_map.py` alongside `mypy`/`pyright`.
