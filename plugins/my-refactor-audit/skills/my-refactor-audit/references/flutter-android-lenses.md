# Layer 2 Overlay: Android, Flutter, Dart & SQLite Lenses

Load this overlay alongside `universal-core-lenses.md` whenever `pubspec.yaml` or `android/` is present.

---

## Specialist A (Flutter / Dart Micro State & Concurrency)
- **Implicit State Machines**:
  - Look for `ChangeNotifier` / `ValueNotifier` / `StatefulWidget` classes holding 2+ `bool` flags (`_isLoading`, `_isSaving`, `_isGenerating`, `_isWorking`, `_hasError`, `_accepted`, `_keptCurrent`) or raw `String` status tags (`lookupStatus`, `_filterMode`) paired with nullable sidecars. Recommend Dart 3 `sealed class` or `enum` state unions with exhaustive `switch` expressions.
  - Check date- or filter-scoped notifiers wrapping one model in `AsyncValue<T>` while leaving sibling fields (`isDayClosed`, `hasBlockingDrafts`, lists) as mutable fields outside the snapshot.
  - Check dead animations/controllers (`AnimationController` declared for an un-triggered dirty flag) and checkboxes emulating mutually exclusive radio groups (`SegmentedButton` / `Radio`).
- **Concurrency & Lifecycle Traps**:
  - Unawaited async initialization in `initState()` (loading secure API keys, initializing drafts with `draftId!`, background peer sync) or unawaited platform calls in `dispose()` (`wakelock`, `screen_guard`).
  - Missing `RequestGuard` (monotonic generation token) on rapid date/filter/chart loaders, and missing `AsyncSerialQueue` on platform-channel sequences.
  - Imperative `showDialog` loading spinners paired with `Navigator.pop(context)` inside both `try` and `catch` (double-popping the underlying `Screen` if post-dialog code throws).
  - Background peer sync overwriting active `TextEditingController.text` while the user is typing.
  - Single-slot mutable callbacks (`onRestFinalized = ...`) overwritten between phone UI and Wear OS / background listeners—prefer broadcast `Stream`s.
  - Speech/voice recognizers (`speech_to_text`) emitting duplicate `'done'` callbacks when silence timers race with `_speech.stop()`, or remaining active when a manual button starts an overlapping AI lookup.
  - Expensive synchronous file I/O (`File.existsSync()`) or heavy math called inside 60fps `build()` methods.

## Specialist B (Flutter Shared Front Doors, `log_core` & Architecture)
- **Shared Capabilities & Theme Reuse**:
  - Check for hardcoded `Color(0x...)`, `Colors.*`, ad-hoc `TextStyle`, or custom confirmation dialogs/banners inside feature screens instead of central theme tokens (`Theme.of(context).colorScheme` / shared `log_core` widgets).
  - In multi-app workspaces (e.g., `log_core` + `FitLog` + `BiteLog`), look for duplicated repositories (`BaseRepository`), backup engines (`TableSnapshotBackup`), settings cards, or biometric stores that belong in the shared core package.
  - Flag mutable fallback side-channels on AI/API services (`_lastSource`, `_lastFallbackReason` read after `await`)—return typed `AiResult<T>` / `Result<T>` unions directly.
  - Check for UI widgets calling `DatabaseHelper` / `sqflite` or HTTP clients directly instead of going through repositories/services.

## Specialist C (SQLite, Backup, Wear OS & Offline Resilience)
- **SQLite & Backup Integrity**:
  - Verify 1:1 parity between `CREATE TABLE` columns and Dart model fields (flag dead unused columns).
  - Verify database opening uses conditional versioned backup (`SafeDatabaseOpener.backupIfMigrationPending`) rather than unconditional cold-start DB file copies.
  - Verify draft/in-progress tables (`draft_items`) persist full JSON payloads needed to restore `sealed` states (`needs_disambiguation`, typed failures, confidence) across app restarts, and verify SQL `WHERE` blocking predicates match Dart `.isBlocking` getters 100%.
  - Verify encrypted backup/restore covers tombstones, secrets, and legacy backup column filtering.
- **Cross-App Sync, Wear OS & External APIs**:
  - Check Android `ContentProvider` / IPC sync for `sinceEpochMs` delta watermarks (avoiding Binder `TransactionTooLargeException`), deletion tombstones (including cleared API keys), and `pendingResync` latches if mutations arrive mid-sync.
  - Check Wear OS companion sync for dropped partial set drafts when switching machines, split phone/watch timer state, and stale session flags on session clear.
  - Check Health Connect permission trackers (must be keyed per requested `HealthDataType` scope, never one global `_hasPromptedOnce` boolean).
  - Check external APIs (e.g., USDA) for `'DEMO_KEY'` rate-limit 429 traps when local cache/seed DB can resolve offline first.

## Specialist D (Dart Analyzer, Android Release, R8 & AX)
- **Static Analysis & Release Hardening**:
  - Check `analysis_options.yaml` / `strict.yaml`: verify strict rules (`strict-casts`, `strict-inference`, `strict-raw-types`, `unawaited_futures`, `discarded_futures`, `use_build_context_synchronously`, `cancel_subscriptions`, `close_sinks`) and `0` analyzer warnings.
  - Check Dart Pub Workspace setup (`resolution: workspace`) and CI alignment across multi-package repos.
  - Check `android/`: verify `consumer-rules.pro` / `proguard-rules.pro` keep reflection targets (`flutter_secure_storage`, native plugin bridges) intact under R8 release builds; verify non-colliding app-scoped Android `<permission>` names across sibling apps; verify deprecated `GoogleSignIn` vs. `AuthorizationClient`; verify Wear OS `ForegroundService` (`foregroundServiceType="health"`) for ongoing workout/sensor tracking.
  - Verify every screen/modal uses `DebugScreenId` and matches `GEMINI.md` + `~/.gemini/config/rules/screen_id_navigation.md` (including **Shared Capabilities Registry**).
