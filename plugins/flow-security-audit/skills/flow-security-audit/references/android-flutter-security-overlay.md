# Layer 2 Overlay: Android, Flutter, Dart & SQLite Security

Load this overlay alongside `universal-redteam-lenses.md` whenever `pubspec.yaml` or `android/` is present. Also serves as the embedded Mode 3 attacker checklist for Android/Flutter risk-zone diffs (slice by §1 Storage/SQLite, §2 Manifest/IPC, §3 Biometrics/Auth, §4 Release/Logs).

---

## 1. Local Secrets, Keystore & SQLite / Backup Security
- **Hardcoded Secrets & Decompilation Risk**:
  - Anything compiled into Dart (`const apiKey = '...'`, `--dart-define` secrets) or Android `BuildConfig` / `resValue` / `strings.xml` can be extracted from the APK/AAB in seconds. Flag private backend/AI/API secrets embedded in mobile builds—route sensitive API calls through an authenticated backend proxy or enforce strict per-app quotas/attestation (Play Integrity / App Check).
- **Secure Storage vs. Plaintext Preferences**:
  - Verify tokens, API keys, and sensitive user secrets use `flutter_secure_storage` / Android Keystore (backed by `EncryptedSharedPreferences` / Keystore AES-GCM)—never plaintext `SharedPreferences`, Hive unencrypted boxes, or plain JSON files.
- **SQLite & Backup/Restore Confidentiality (`SafeDatabaseOpener` / `TableSnapshotBackup`)**:
  - Verify database backups/exports written to user-accessible or shared storage are **encrypted** (or exclude raw secrets/API keys unless explicitly protected) and never left in world-readable temp directories.
  - Check SQLite queries (`sqflite` / `drift` / Room) for string interpolation in `rawQuery`, `rawDelete`, `rawUpdate`, or `ORDER BY` clauses instead of `?` bind parameters.
  - Check CSV/JSON/backup import & export paths for Zip-Slip / path-traversal filenames (`../`), oversized untrusted JSON payloads, and CSV formula injection (`=`, `+`, `-`, `@`).

## 2. Android Manifest, IPC & Exported Components (`android/`)
- **Exported Components (`AndroidManifest.xml`)**:
  - Audit every `<activity>`, `<service>`, `<receiver>`, and `<provider>` with `android:exported="true"` (or an `<intent-filter>`, which implicitly requires `exported`).
  - Verify internal Activities, Services, and `ContentProvider`s are either `android:exported="false"` or guarded by an explicit `android:protectionLevel="signature"` custom `<permission>` (using **non-colliding app-scoped permission names** across sibling apps, e.g., `com.<app>.permission.SYNC` rather than a generic shared name).
  - For cross-app `ContentProvider` IPC (e.g., sibling-app sync), verify calling-package signature/UID checks, column/URI allowlists, parameterized queries, and strict read/write separation so arbitrary third-party apps cannot read PII or inject forged records/tombstones.
- **Backup, Cleartext Traffic & Network Security**:
  - Flag `android:allowBackup="true"` (unless explicitly opted into encrypted cloud backup / `dataExtractionRules` excluding sensitive files/DBs) because `adb backup` or device transfers can extract unencrypted app data.
  - Flag `android:usesCleartextTraffic="true"` or permissive `network_security_config.xml` (`cleartextTrafficPermitted="true"`, user-installed CA trust in release builds).
- **Deep Links, Intents & WebViews**:
  - Validate incoming deep-link / App Link URI schemes, hosts, and query parameters before navigating or mutating state (preventing parameter injection or arbitrary internal screen invocation).
  - If `WebView` is used (`webview_flutter`, `android.webkit.WebView`), flag `setJavaScriptEnabled(true)` paired with `addJavascriptInterface` on untrusted URLs, `setAllowFileAccess(true)` / `setAllowUniversalAccessFromFileURLs(true)`, or missing URL host allowlists.

## 3. Biometrics, Auth & Platform Integrations
- **Biometric Bypass (`local_auth` / `BiometricPrompt`)**:
  - Flag boolean-only UI biometric gates (`final ok = await auth.authenticate(...); if (ok) unlock();`) protecting local secrets without Keystore/cryptographic key binding—frida/root hooks can trivially flip the boolean return value if high-assurance protection is required.
- **Sign-In & Token Refresh**:
  - Check for deprecated `GoogleSignIn` flows vs. modern `AuthorizationClient` / Credential Manager APIs, missing PKCE/`nonce` validation, and unencrypted token caching.
- **Health Connect, Sensors & Wear OS**:
  - Verify Health Connect permissions request minimal required `HealthDataType` scopes, handle partial permission grants safely, and never leak health/workout PII into unguarded broadcasts, logs, or Wear OS DataLayer messages without integrity/scope checks.

## 4. Release Build, Logging & R8 / ProGuard Hardening
- **Release Config (`build.gradle` / `proguard-rules.pro` / `consumer-rules.pro`)**:
  - Flag `debuggable true` in release variants, release signing configs pointing to debug keystores or committed `.jks`/passwords in Git, and `minifyEnabled false` / disabled R8 shrinking.
  - Verify `proguard-rules.pro` / `consumer-rules.pro` preserve required reflection/crypto classes (`flutter_secure_storage`, Gson/Moshi, native JNI bridges) without using overly broad `-keep class ** { *; }` rules.
- **Log & Screenshot Leaks**:
  - Check `debugPrint`, `print`, `Log.d`/`Log.v`, crash reporters, and telemetry for leaked PII, health data, tokens, or raw SQL/API payloads in release builds.
  - Check sensitive screens (secrets, recovery phrases, private vaults) for `FLAG_SECURE` / `screen_guard` protection and ensure platform calls in `dispose()` complete cleanly without leaving stale protection state.
