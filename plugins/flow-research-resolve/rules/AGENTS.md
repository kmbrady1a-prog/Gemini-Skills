# Mandatory Implementation Plan & Approval Gate (`flow-research-resolve`)

Apply this rule in every conversation and project workspace without exception:

1. **When an Implementation Plan Is Required**:
   - Required before editing files or running mutating commands for any non-trivial task: multi-file code/config edits, new features, bug fixes touching logic or state, refactors, migrations, or any task using `/plan`, `/grill-me`, `/flow-research-resolve`, `/flow-discuss-design`, or `/flow-refactor-audit`.
   - Skip only for pure Q&A/read-only analysis, trivial one-line edits (e.g., a typo), or executing an implementation plan the user already explicitly approved in an earlier turn.

2. **Mandatory Plan Contents (4-Point Foundation & Reuse Check)**:
   - Every implementation plan must include: (a) Goal & verified context, (b) ordered file-by-file changes, (c) verification/test steps, and (d) a concise **Foundation & Reuse Check**:
     1. **Shared Front Doors & UI Consistency**: Existing modules from `GEMINI.md` / `docs/PROJECT_MAP.md`, central Theme/UI kit, or shared packages reused (and any new shared module registered).
     2. **Screen / Workflow States**: Exact states handled (happy path, empty, loading/saving, error, explicit state unions).
     3. **Interruptions, Concurrency & Idempotency**: Back/close mid-flow, double-tap/re-entrancy guards, slow/offline network, retry safety (no duplicate saves/messages), and background sync.
     4. **Evolution, Backward Compatibility & Security Sync**: Clean refactoring vs. bolt-on flags, existing DB/backup compatibility, `firestore-rules-author` delegation if Firestore rules change, and `GEMINI.md` / `docs/PROJECT_MAP.md` sync.

3. **Present & Wait — Hard Stop Before Execution**:
   - If `write_file` is permitted, create `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) and call `ask_question` (`"Do you approve this implementation plan?"` with `"(Recommended) Approve"` and `"Request changes"`).
   - **Read-Only Plan Mode Artifact-Only Hand-Off**: When Antigravity's read-only Plan Mode hook blocks `write_file` for `implementation_plan.md`, call `exit_plan_mode` with a strict **ARTIFACT-ONLY** hand-off instructing the execution turn to **ONLY** write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) and end the turn awaiting user approval — strictly forbidding any workspace file edits or shell commands.
   - **Never Auto-Execute**: NEVER edit workspace files, run mutating commands, or call `exit_plan_mode` to start code/workspace execution on the same turn you finish planning or finish a `/grill-me` interview. Always wait for explicit user approval (`Approve`, `Proceed`, `Execute`) in a subsequent turn first.
