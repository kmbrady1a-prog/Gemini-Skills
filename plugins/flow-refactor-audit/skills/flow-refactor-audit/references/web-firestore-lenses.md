# Layer 2 Overlay: Web (React / Vite / JS / TS) & Firebase / Firestore Lenses

Load this overlay alongside `universal-core-lenses.md` whenever `package.json`, `firebase.json`, or `firestore.rules` is present.

---

## Specialist A (React UI State, Listeners & Concurrency)
- **Competing `useState` & Modal Traps**:
  - Hunt components using multiple overlapping `useState(false)` booleans (`isLoading`, `isSaving`, `isSubmitting`, `showConfirm`, `error`, `successMessage`) instead of a single explicit status union (`'idle' | 'loading' | 'submitting' | 'success' | 'error'`) or `useReducer`.
  - Check that success and error banners are mutually exclusive and Close/Escape/backdrop dismiss is blocked during active saves, deletes, or restores.
- **Listener Leaks, Races & Form Clobbering**:
  - Inspect every `useEffect` calling Firestore `onSnapshot`: verify it **always** returns the `unsubscribe` cleanup function, handles dependency changes without re-subscribing in loops, and avoids mounting listeners on inactive tabs.
  - Check `fetch` / callable functions inside `useEffect` or filter/search handlers for `AbortController` or latest-request sequence guards so fast tab/filter clicks cannot render stale results.
  - Check Submit, Send SMS, Check-In, Import, and Delete buttons for disabled-while-busy locks preventing double-clicks.
  - Check whether live `onSnapshot` callbacks overwrite controlled form inputs while a manager/volunteer is mid-edit.
- **Accessibility & UX**:
  - Check keyboard Tab flow, modal focus restoration, semantic `<button>` vs. clickable `<div>`, explicit `aria-label` on icon buttons, and consistent form validation/error placement across mobile and desktop viewports.

## Specialist B (Shared Front Doors, Design System & Business Rule Consistency)
- **UI Consistency & Theme Tokens**:
  - Hunt hardcoded hex colors (`#...`), `rgb(...)`, inline style objects, or custom spacing/typography bypassing the central CSS variables / Tailwind config / theme file.
  - Flag duplicated custom dialogs, confirm popups, alert banners, phone/date formatters, or CSV parsers that should share a single UI primitive or utility.
- **Single Front Door & Business Rule Parity (`src/` vs. `functions/` vs. `scripts/`)**:
  - Identify UI `.jsx`/`.tsx` pages directly importing `firebase/firestore` (`getDocs`, `setDoc`, `addDoc`) or calling Twilio/external APIs instead of routing through the project's registered service/repository modules.
  - Verify critical domain rules—such as **appointment eligibility, volunteer permissions, and SMS opt-out enforcement**—live in one authoritative place and match 100% across React components, Cloud Functions (`functions/`), and bulk/maintenance scripts (`scripts/`).
  - Flag `>400–500` LOC `.jsx`/`.tsx` page monoliths mixing raw queries, business math, and JSX, as well as stale one-off/recovery scripts sitting unorganized in root or `scripts/`.

## Specialist C (Firestore Atomicity, Security Rules, Indexes, Billing & Idempotency)
- **Batch vs. Transaction Atomicity**:
  - Inspect multi-document writes (e.g., creating/updating Client + Appointment + `commsLog` together): flag sequential `await setDoc(...)` / `await updateDoc(...)` calls that leave corrupted half-written records if Wi-Fi drops.
  - Distinguish correctly between `writeBatch` (independent atomic multi-doc writes) and `runTransaction` (read-then-write consistency like slot capacity or preventing double-booking).
- **Multi-Layer Security (`firestore.rules` + Server/Admin Bypass Check)**:
  - Audit `firestore.rules` for role-check consistency, `create` vs. `update` drift, missing `request.resource.data.keys().hasOnly(...)` / type / size checks, and `.dev` vs. `.prod` rules drift (remember: delegate any `firestore.rules` edits strictly to `firestore-rules-author`).
  - **Critical Server Check**: Cloud Functions (`functions/`) and Admin SDK scripts **bypass `firestore.rules` completely**. Audit every HTTP / `onCall` Cloud Function to confirm it explicitly verifies `context.auth` / caller token AND checks caller roles (`admin`, `manager`, etc.) before mutating data or triggering Twilio/SMS.
- **Schemaless Backward Compatibility & Query/Billing Efficiency**:
  - Verify code reading Firestore documents handles older documents missing newly added fields safely (nullish defaults `??`, safe optional chaining) rather than crashing.
  - Flag unbounded `getDocs(collection(...))` or broad root `onSnapshot` listeners lacking `where` filters / `limit` / pagination (major Firestore read-billing risk).
  - Verify composite `where` + `orderBy` queries match entries in `firestore.indexes.json` and check `firebase.json` / environment wiring.
- **Idempotency & Offline Resilience**:
  - Check SMS/email/notification triggers and webhook handlers for retry idempotency (so Cloud Function retries or flaky connections cannot send duplicate Twilio texts) and multi-tab edit conflicts.

## Specialist D (Observability, Dependencies, `.env` Hygiene & AX Sync)
- **Observability & Error Handling**:
  - Hunt silent `catch (err) { console.error(err); }` blocks that never inform the user or log failure context; verify SMS/email/API calls write structured correlation IDs and status updates to an audit trail (e.g., `commsLog`).
- **Secrets, Admin Scripts & Release Safety**:
  - Verify `.env`, `.env.development`, and `.env.production` never expose private server/Twilio/admin keys under client-bundled `VITE_*` / `REACT_APP_*` prefixes.
  - Check `scripts/` tools (especially cleanup/seed/deploy scripts) for explicit target-environment (`dev` vs. `prod`) safety prompts before mutating live data.
- **Tests, Dependencies & Registry Sync**:
  - Check test coverage for `firestore.rules` (Firestore Emulator rules tests), Cloud Functions, and core appointment/messaging business rules; inspect `package.json` (root + `functions/`) for unused or vulnerable packages.
  - Verify `DEBUG_SCREEN_ID_MAP.csv` and `GEMINI.md` (**Screen IDs** + **Shared Capabilities Registry**) match actual routes, components, and shared front doors.
