# Firebase & Firestore Emulator QA Overlay (Load Strictly On Demand)

> **Activation Trigger (`QA-REQ-07`)**: Read this file **only** when Firebase or Firestore is detected (`firebase.json`, `.firebaserc`, or `firebase` / `firebase_core` / `cloud_firestore` dependency).

---

## 1. Pre-Run Emulator Binding Verification (`QA-REQ-05`)

Before executing any UI click, seed script, or auth flow:
1. Inspect `firebase.json` (`emulators.auth`, `emulators.firestore`, `emulators.functions`, `emulators.ui`) to identify configured local ports and `projectId` (`.firebaserc` or `GCLOUD_PROJECT` / demo project ID).
2. Inspect app initialization and `.env*` files to verify the client/SDK connects to local emulators (`connectAuthEmulator`, `connectFirestoreEmulator`, `useEmulator`, `FIREBASE_AUTH_EMULATOR_HOST`, `FIRESTORE_EMULATOR_HOST`).
3. **Hard Block**: If the app lacks emulator wiring or targets a production Firebase project for writes/auth, halt immediately—never silently mutate a live Firestore database from a local frontend.
4. Verify running emulator ports before starting; if stopped, offer to launch `firebase emulators:start` (tracking the spawned task for cleanup **only** if started by `/flow-qa`; pass `--import=<dir>` / `--export-on-exit` when using saved snapshots).

---

## 2. Automated Auth Emulator Sign-In (Zero Real SMS / No Manual OTP)

- Use synthetic phone numbers (`+15550100001`–`+15550199999`, matching `QA-REQ-12` `555-01xx` pattern) and `QA_SYNTH_*` display names/emails (`qa_synth_volunteer_1@example.test`).
- **Phone + Verification Code Flow**: When testing phone sign-in in Modes 1 or 2 against the Auth Emulator, retrieve generated SMS verification codes programmatically from the local Auth Emulator endpoint (zero SMS cost, zero manual lookup):
  ```powershell
  # Inspect local Auth Emulator verification codes (redact before writing reports)
  $projectId = "<detected-project-id>"
  $authPort = 9099 # read from firebase.json
  Invoke-RestMethod -Uri "http://127.0.0.1:$authPort/emulator/v1/projects/$projectId/verificationCodes"
  ```
- **Hygiene (`QA-NFR-02`)**: Redact all verification codes, OOB links, ID tokens, and refresh tokens from chat summaries, logs, and `qa-report.md`. Never commit synthetic auth helper tokens as production config.

---

## 3. Direct Firestore State Verification & Per-Journey Isolation

1. **Snapshot Export / Import (`QA-REQ-04`, `QA-REQ-12`)**:
   - Prefer existing project seed scripts or saved emulator snapshots (`firebase emulators:start --import=./<seed-dir>`) for baseline domain data (e.g., volunteer rosters, shifts, roles).
   - If deriving test shapes from production-like data, enforce running a local PII scrubber beforehand to replace all real names, phones, emails, and IDs with `QA_SYNTH_*` / `555-01xx` values.
2. **Per-Journey Isolation (`QA-REQ-10`)**:
   - Either assign disposable `QA_SYNTH_J<n>_*` accounts/documents per journey OR wipe Firestore Emulator state cleanly between journeys before re-seeding:
     ```powershell
     # Clear local Firestore Emulator database between isolated journeys (local emulator ONLY)
     Invoke-RestMethod -Method Delete -Uri "http://127.0.0.1:$firestorePort/emulator/v1/projects/$projectId/databases/(default)/documents"
     ```
3. **Post-Action Document Verification**:
   - After UI mutations, query the local Firestore Emulator REST API or SDK (`GET http://127.0.0.1:<firestorePort>/v1/projects/<projectId>/databases/(default)/documents/<collectionPath>`) to verify expected writes, timestamps, ownership fields, and cleanup actually persisted—not just optimistic UI state.

---

## 4. Functional Permission UX Checks vs. `/flow-security-audit` Boundary

- **What `/flow-qa` Verifies**:
  - Multi-user UX isolation using User A vs. User B synthetic personas (e.g., Volunteer vs. Coordinator/Admin roles).
  - Explicitly distinguish:
    - **Expected Negative Denial (`PASS`)**: When User B tries an unauthorized read/write or restricted route in a negative test journey and the UI/rules cleanly deny it with a clear user-facing error or redirect.
    - **Unexpected Permission Failure (`FAIL`)**: When an authorized user triggers an uncaught `permission-denied` console/Firestore error during a valid flow, or when an unauthorized action unexpectedly succeeds.
- **Skill & Subagent Boundaries (`QA-REQ-07`)**:
  - Do **not** perform full adversarial security/IDOR/wallet-drain red-teaming inside `/flow-qa`—recommend or hand off deep rules/security audits to **`/flow-security-audit`**.
  - **NEVER** edit `firestore.rules` during QA; if QA discovers a rules defect, report it for `/flow-debug` or `/flow-security-audit`, which strictly delegates `firestore.rules` authoring to the **`firestore-rules-author`** subagent.
