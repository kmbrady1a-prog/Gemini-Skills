# Mandatory Implementation Plan & Approval Gate (`flow-research-resolve`)

1. **When Required**: Before file edits or mutating commands on non-trivial tasks (multi-file edits, new features, logic/state fixes, refactors, migrations, or `/flow-plan`, `/plan`, `/grill-me`, `/flow-research-resolve`, `/flow-discuss-design`, `/flow-refactor-audit`). Preserve planning timing.
   - **Skip Gate For**: Skip the full plan **only** for read-only work, rerunning checks, changes already approved under their active skill limits (such as a confirmed `/flow-debug` `<= 2`-file non-Front-Door/non-risk-zone fix or `/flow-plan` in-cycle tweaks), or **small & safe** edits (`<= 2` files, no risk zone, no Shared Front Door, no data-structure change, and no logic or state change); stop and present the plan if an edit outgrows small & safe mid-flow.
   - **Risk Zones (Summary)**: Auth/login/sessions, security rules (`firestore.rules`, storage), payments/billing, DB schema/migrations, secrets/`.env`/deploy config, user-data deletion, or outbound email/SMS/notifications (by path, diff keywords, or `GEMINI.md`; load `reliability-loop.md` for full details).
2. **4-Point Foundation & Reuse Check** (with Goal, ordered file changes, and verification steps):
   1. *Front Doors & UI*: Reuse `GEMINI.md` / `docs/PROJECT_MAP.md` / theme / shared packages; register new Front Doors.
   2. *States*: Happy path, empty, loading/saving, error, explicit state unions.
   3. *Concurrency & Interruptions*: Mid-flow back/close, double-tap/race guards, offline/retry safety, background sync.
   4. *Evolution & Security*: Clean refactor vs. bolt-on flags, DB/backup compatibility, `firestore-rules-author` delegation for Firestore rules, `GEMINI.md` / `docs/PROJECT_MAP.md` sync; optional 1-line **Intentional Prototype Shortcut** (`Rule bent | Why | Cleanup trigger` — never Floor Guard or Security).
3. **Present & Wait — Hard Stop Before Execution**:
   - Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) and call `ask_question` (`"Do you approve this implementation plan?"`, neutral `["Approve", "More to discuss"]`, plain-text fallback if unavailable).
   - **`"More to discuss"` Pause**: Send a brief plain-chat prompt (no cards, zero edits/mutating commands), wait for free-text reply, then re-present gate, save spec, or cancel.
   - **Read-Only Plan Mode**: If `write_file` is blocked, call `exit_plan_mode` with an **ARTIFACT-ONLY** hand-off to **ONLY** write `implementation_plan.md` + call `ask_question` (`["Approve", "More to discuss"]`) before ending the turn (re-enter Plan Mode if supported; inline fallback if both fail).
   - **Never Auto-Execute**: NEVER edit files, run mutating commands, or start execution before explicit `Approve` in a subsequent turn (including after `/flow-plan`, `/plan`, and `/grill-me`).
