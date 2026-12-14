# Wrap-Up Templates: Workspace Resolution Spec vs. Direct `implementation_plan.md`

When the user locks in a solution in **Step 4**, present **Choice A** vs. **Choice B** via clickable `ask_question` (unless already chosen) and execute the wrap-up option they select:

---

## 1. Wrap-Up Choice A: Workspace Resolution Document (`docs/specs/<slug>-resolution.md`)

Write `<workspace>/docs/specs/<slug>-resolution.md` (creating `docs/specs/` if missing) using this structure so `/flow-plan` (or built-in `/plan` as fallback) can execute from it in any session without re-researching the codebase:

```markdown
# Technical Resolution Specification: <Title>

## 1. Problem / Change Summary & Investigation Mode
- **Mode**: `<Feature Change / Extension | Bug Root-Cause Resolution | Workflow / Architecture Resolution>`
- **Target Screen(s) / Subsystem**: `<e.g., SCR-xxx / Module Name>`
- **Goal**: <Plain-language summary of the problem or desired change and expected outcome>
- **Explicit Non-Goals**: <Out-of-scope items>

---

## 2. "As-Is" Code Reality & Root Cause Analysis

### Current Execution / State Flow
```mermaid
flowchart TD
    A["Entry: <Screen/Trigger>"] --> B["Controller: <Notifier/State>"]
    B --> C["Service/Repo: <Module>"]
```

### Verified "As-Is" Behavior & Root Cause / Bottleneck
- **How It Works Today**: <Plain-language cause-and-effect summary with clickable `file:///...#Lxx-Lyy` links>
- **Root Cause / Constraint Identified**: <Exact technical reason in code why the bug occurs or what must change, citing `file:///...#Lxx-Lyy`>

---

## 3. Chosen Resolution & "To-Be" Design

### Selected Approach
- **Chosen Option**: `<Option Title>`
- **Why Chosen**: <Plain-language trade-off rationale over rejected alternatives>

### "To-Be" Flow *(Include Mermaid diagram when flow or state machine changes)*
```mermaid
flowchart TD
    A["Entry: <Screen/Trigger>"] --> B["Updated State / Service"] --> C["Outcome"]
```

### Exact File & Module Touchpoints
| Sequence | File Path | Planned Change |
| :---: | :--- | :--- |
| `1` | [file1.ext](file:///absolute/path#L10-L45) | `<Specific modification — sequence shared_core before app packages>` |
| `2` | [file2.ext](file:///absolute/path#L20-L80) | `<Specific modification>` |

---

## 4. Foundation & Reuse Check (`plugins/flow-research-resolve/rules/AGENTS.md`)
- **Shared Front Doors & UI Consistency**: <Which `docs/PROJECT_MAP.md` / `GEMINI.md` Shared Capabilities, central Theme tokens, or shared packages (`log_core`) are reused or registered>
- **Screen / Workflow States**: <Exact states handled: happy path, empty, loading/saving, error, explicit tagged state union>
- **Interruptions, Concurrency & Idempotency**: <Back/close mid-flow behavior, double-tap/re-entrancy locks (`RequestGuard`, `AsyncSerialQueue`, `AbortController`), retry/offline safety, background sync protection>
- **Evolution, Backward Compatibility & Security Sync**: <Clean state refactor vs. bolt-on flags, existing DB/backup compatibility, `firestore-rules-author` delegation if Firestore rules change, and `docs/PROJECT_MAP.md` / `GEMINI.md` updates (legacy `DEBUG_SCREEN_ID_MAP.csv` if present); optional 1-line Intentional Prototype Shortcut (`Rule bent | Why needed now | Cleanup trigger` — never Floor Guard or Security)>

---

## 5. Acceptance Criteria & Verification Plan
- **`RES-01` — <Core Resolution Criterion>**:
  - *Verification*: <Automated test, characterization test, analyzer check, or manual verification step>
- **`RES-02` — <Regression Safety Criterion>**:
  - *Verification*: <Existing behavior verified unbroken>

---

## 6. Rejected Alternatives Log
| Option | Why Not Chosen |
| :--- | :--- |
| `<Alternative Option>` | `<Plain-language reason>` |

---

## 7. Preserved Open Questions / Deferred Items
- <Any remaining open questions or parked items, or "None">

---

## 8. Revision History
| Date | Version | Summary |
| :--- | :--- | :--- |
| YYYY-MM-DD | `v1.0` | Initial resolution specification created via `/flow-research-resolve`. |
```

---

## 2. Wrap-Up Choice B: Direct `implementation_plan.md` Hand-Off

When the user chooses to generate `implementation_plan.md` directly at the end of `/flow-research-resolve`:

1. Write `<appDataDir>/brain/<conversation-id>/implementation_plan.md` with `ArtifactMetadata: { UserFacing: true, RequestFeedback: true, Summary: "..." }`. If Antigravity's read-only Plan Mode hook blocks `write_file`, perform the strict **Artifact-Only `exit_plan_mode` Hand-Off**: instruct the execution turn to **ONLY** write `implementation_plan.md` (`UserFacing: true`, `RequestFeedback: true`) **AND** immediately call `ask_question` (`"Do you approve this implementation plan?"` with neutral `["Approve", "More to discuss"]`) with zero workspace file edits or shell commands, and end the turn so `implementation_plan.md` always appears in the left-hand Artifacts column for review before any workspace edits. Remain strictly read-only through any `"More to discuss"` pause (re-entering Plan Mode if supported; inline fallback if `write_file`/`exit_plan_mode` fails).
2. Structure `implementation_plan.md` to include:
   - **Goal & Verified "As-Is" Context**: Concise summary of the root cause or current code mechanics with clickable `file:///...#Lxx-Lyy` links from the Board.
   - **Foundation & Reuse Check**: All 4 mandatory points required by the always-on `plugins/flow-research-resolve/rules/AGENTS.md` approval gate rule.
   - **Phased File-by-File Changes**: Ordered by dependency (`shared_core -> app`; characterization tests before fragile structural changes; explicit delegation to `firestore-rules-author` if `firestore.rules` is touched).
   - **Verification & Registry Sync Plan**: Static analyzer (`0` warnings), automated/characterization tests, and `docs/PROJECT_MAP.md` / `GEMINI.md` synchronization (updating `DEBUG_SCREEN_ID_MAP.csv` only if present in legacy workspaces).
3. **Mandatory Approval Gate**: Immediately call `ask_question` asking `"Do you approve this implementation plan?"` with neutral 2 options `["Approve", "More to discuss"]` (no `(Recommended)` badge; plain-text fallback if `ask_question` is unavailable), and **STOP AND WAIT**. On `"More to discuss"`, emit a brief plain-chat prompt (no cards, zero workspace edits or shell commands), wait for the user's free-text reply, discuss freely, and then update or keep the plan and re-present the gate, switch to Choice A, or cancel. **NEVER** execute workspace edits until explicit `Approve` arrives in a subsequent turn (including after `/grill-me`).
