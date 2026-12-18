// Part 5 (/flow-plan) structured data for docs/deep-dive-kit.js.
// Keep the JSON object strictly static and valid JSON assigned to window.FLOW_DEEP_DIVE_DATA.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "plan",
  "mdHref": "./deep-dive-plan.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_PLAN_MD",
  "hero": {
    "eyebrow": "Part 5 · Build",
    "title": "/flow-plan: Thin-Slice Planning, Before Snapshots & Tests-Red Loop",
    "lead": "Part 5 dissects WorkFlow-Skills' zero-rule iterative cycle engine: 1-hop map pre-flight and bucket ① priority scans, conditional Slice #0 Phase 0, strict read-only planning before Approve, off-index Git BeforeSnapshot & tests-red refs, tiered live tweaks, and verification-backed spec convergence.",
    "problemTitle": "Why /flow-plan avoids both unguarded vibe coding and Waterfall spec bloat",
    "problemIntro": "Pure prompt-to-edit loops corrupt tests and leave messy rollbacks, while heavy Spec-Driven Development pipelines generate sprawling per-change Markdown files. /flow-plan keeps 0 always-on rules while enforcing deterministic checkpoints around every slice.",
    "cards": [
      {
        "title": "0-Byte Prefix Hygiene (PLAN-NFR-01)",
        "body": "plugins/flow-plan/ omits rules/ entirely, relying on the suite's 4 shared AGENTS.md files and 3 on-demand model_decision rules (day-0-greenfield.md, reliability-loop.md, test-quality.md). Built-in /plan stays reserved for ad-hoc housekeeping."
      },
      {
        "title": "Off-Index Git Ref Isolation",
        "body": "First Approve captures refs/flow/before/flow-plan-<id> via temporary GIT_INDEX_FILE (plus .git/flow-backup/ for edited ignored files) without touching HEAD or hooks; Step 3 records refs/flow/tests-red/<id> before code runs."
      },
      {
        "title": "Honest Close-Out & Warm Tweaks",
        "body": "Option 1 runs map sync, build, idempotent slicesSincePass increment in docs/FLOW_STATUS.md, and scripts/save-guard.sh before marking [x]. In-cycle live tweaks stay <= 2 touched files with zero Risk Zone or schema changes."
      }
    ]
  },
  "switcher": {
    "heading": "Mechanics Workbench: Inside Steps 1–4 & Git Ref Isolation",
    "intro": "Inspect the exact implementation_plan.md template blocks, off-index Git snapshot commands, tests-red diff checks, in-cycle tweak boundary, and Step 4 close-out state machine.",
    "tabs": [
      {
        "tabLabel": "Steps 1–2: Plan Gate",
        "tool": "Step 1 Orientation + Step 2 implementation_plan.md (Strict Read-Only Before Approve)",
        "code": "## Goal & Cycle Scope\n- Source: docs/specs/<slug>-requirements.md | Prompt (zero-spec)\n- Phase 0 Bundled?: Yes (missing Slice #0 items only; 1 anchor screen SCR-001) | No\n- Top Priority Check (Bucket 1): <overdue SEC-/REF-, unconfirmed ready-* tag, or open item>\n- One Thing at a Time: <Focus on 1 slice per fresh chat | Name partial [ ] slice>\n\n## 1. Mini Spec-to-Plan Alignment Check\n- Propagate Key Entities & Rules (type, nullability, max length, enum, state rules)\n- Boundaries Preserved: <Confirmed against Hard Boundaries & Confirmation Gates>\n\n## Review Focus\n- Edge Case 1..5 -> Target Step / Test / Check\n- Riskiest Step & Early Signal: <Single step most likely to fail + early signal>",
        "catches": "Stops scope drift, entity-rule regressions, and premature workspace edits before explicit Approve arrives in a subsequent turn.",
        "blindSpot": "Prose alignment checks are still human-gated at [\"Approve\", \"More to discuss\"]; mechanical proof waits until Step 3 tests-red and Step 4 save-guard.sh."
      },
      {
        "tabLabel": "Step 3: BeforeSnapshot",
        "tool": "reliability-loop.md § Checkpoint recipe — Off-Index Full-Worktree Snapshot",
        "code": "# Triggered on first Approve click (reused on later clicks; zero hook/HEAD/index mutation)\nGIT_INDEX_FILE=\"$TMP_IDX\" git read-tree HEAD\nGIT_INDEX_FILE=\"$TMP_IDX\" git add -A\nTREE=$(GIT_INDEX_FILE=\"$TMP_IDX\" git write-tree)\nCOMMIT=$(git commit-tree \"$TREE\" -p HEAD -m \"flow before-snapshot\")\ngit update-ref \"refs/flow/before/flow-plan-20261218-0915\" \"$COMMIT\"\n\n# Revert restores ONLY agent-touched paths, preserving concurrent human edits:\ngit clean -f -- <agent-created>\ngit checkout \"refs/flow/before/flow-plan-20261218-0915\" -- <agent-touched>",
        "catches": "Captures both tracked modifications and shell/codegen untracked files without moving HEAD, plus .git/flow-backup/<id>/ for edited ignored files.",
        "blindSpot": "Requires Git (no-Git repos fall back to 2-3 plain lines on agent-only undo + declinable Git setup) and skips untracked files > 50 MB."
      },
      {
        "tabLabel": "Step 3: Tests-Red",
        "tool": "Step 3.3 Tests-Red Baseline & Post-Code Tamper Detection",
        "code": "# 1. Order logic/data acceptance tests BEFORE production code (1-3 checks if zero-spec)\n# 2. Observe failure first, then snapshot refs/flow/tests-red/<id>\nGIT_INDEX_FILE=\"$TMP_IDX\" git add -A\nRED_COMMIT=$(git commit-tree $(GIT_INDEX_FILE=\"$TMP_IDX\" git write-tree) -p HEAD -m \"flow tests-red\")\ngit update-ref \"refs/flow/tests-red/flow-plan-20261218-0915\" \"$RED_COMMIT\"\n\n# 3. At Step 4 close-out, diff test paths against refs/flow/tests-red/<id>:\n#    Any post-code test mutation -> flagged \"⚠ Test changed after code\" in Change Table",
        "catches": "Exposes silent assertion weakening or deleted negative tests via deterministic Git ref diffing and Step 4 Cheat Scan.",
        "blindSpot": "Non-automatable visual/gesture UI criteria cannot be proved red via CLI and instead require user visual confirmation + annotation."
      },
      {
        "tabLabel": "Step 4: Warm Tweaks",
        "tool": "Step 4.4 Tiered In-Cycle Live-Tweak Loop (REL-REQ-13)",
        "code": "Keep tweaking first -> Classify every requested tweak:\n\n[IN-CYCLE TWEAK — permitted under existing Approve]:\n  - <= 2 cumulative already-touched files\n  - Zero Risk Zone paths or diff keywords (auth, payments, rules, migrations, .env)\n  - Zero Shared Front Door modifications\n  - Zero data-structure / entity / boundary-contract / new-file changes\n  - Logic changes ARE allowed inside the approved cycle -> re-verify before close-out\n\n[ESCALATING TWEAK — return to Step 2]:\n  - > 2 cumulative files OR any Risk Zone / Front Door / schema / new file\n  -> Draft updated implementation_plan.md + pause at [\"Approve\", \"More to discuss\"]",
        "catches": "Keeps small post-build fixes fast (1-line reminder, zero nagging cards) while blocking silent scope, schema, or security creep.",
        "blindSpot": "Classifying whether a change alters a data structure or Shared Front Door relies on prompt judgment until Mode 3 Risk-Zone diff review runs."
      },
      {
        "tabLabel": "Step 4: Close-Out",
        "tool": "Step 4.3–4.6 Checkpoint State Machine & RDY-REQ-08 Milestone Card",
        "code": "States: BeforeSnapshot -> Building -> Red/Green -> Held -> WorkingSave -> SpecUpdated\n        (plus Reverted and GuardFailed)\n\nOption 1 ('Update spec & save working checkpoint') deterministic sequence:\n  1. Sync docs/PROJECT_MAP.md (+ boundary allowlists; segment maps > 200 lines)\n  2. Run production build\n  3. If >= 1 source module exists: idempotently increment REF.slicesSincePass in FLOW_STATUS.md\n  4. Run scripts/save-guard.sh & commit ONLY Change-Table files + docs/FLOW_STATUS.md\n  5. Mark spec [x] ONLY after commit succeeds (GuardFailed -> Red keeps spec untouched)\n  6. Evaluate RDY-REQ-08: emit 1 combined Milestone Card if slicesSincePass >= 4 or Now final [ ]",
        "catches": "Prevents premature [x] check-offs when builds fail, save-guard blocks, non-ignored secrets change, or Mode 3 finds Valid + Actionable issues.",
        "blindSpot": "If no living spec exists, Option 1 offers Capture Quick Outline; if no Git exists, Option 1 updates the spec without a working commit."
      }
    ],
    "callouts": [
      {
        "title": "Why Built-In /plan Still Exists",
        "body": "Ad-hoc non-feature repo housekeeping (dependency bumps, CI YAML tuning, dead-folder cleanup) stays on built-in /plan so living-spec check-offs, Quick Outline prompts, and FLOW_STATUS.md slice counters never create maintenance ceremony."
      },
      {
        "title": "Hard Guardrail: Zero Floor or Security Shortcuts",
        "body": "Step 2 permits a 1-line Intentional Prototype Shortcut (persisted under Open Questions / Unconfirmed Assumptions / Pending Research on close-out), but Execution Floor Guard and Law 4 Security may NEVER be bent, and firestore.rules always delegates to firestore-rules-author."
      }
    ]
  },
  "architecture": {
    "heading": "4-Step Execution Architecture & Cross-Plugin Composition",
    "intro": "/flow-plan carries 0 always-on rules in plugins/flow-plan/, orchestrating existing suite invariants across four bounded phases.",
    "columns": [
      {
        "title": "Steps 1–2: Read-Only Orientation & Plan Gate",
        "items": [
          {
            "lead": "Step 1.0–1.1 (1-Hop Pre-Flight)",
            "detail": "Verifies active workspace, reads GEMINI.md and docs/PROJECT_MAP.md first, runs mechanical map check, pauses via ask_question on ghost paths, and scans bucket ① sources directly."
          },
          {
            "lead": "Step 1.2–1.4 (Disambiguate & Phase 0)",
            "detail": "Resolves multi-spec or bare calls, continues gracefully on zero-spec repos, and bundles missing Slice #0 items (day-0-greenfield.md) ONLY on brand-new repos with 1-screen SCR-001 cap."
          },
          {
            "lead": "Step 2.1 (Aligned Artifact)",
            "detail": "Writes implementation_plan.md with Key Entities & Rules propagation, Boundaries Preserved, conditional Boundary Contract, 4-Point Check, Review Focus, and firestore-rules-author pre-flight."
          },
          {
            "lead": "Step 2.2 (Neutral Gate)",
            "detail": "Halts at [\"Approve\", \"More to discuss\"] (Artifact-Only exit_plan_mode if Plan Mode blocks write_file); zero workspace files may change before Approve."
          }
        ],
        "note": "Size cap: Step 2 recommends splitting or checkpointing whenever a slice touches > ~10–15 production files or bundles Phase 0 with > 1 anchor screen."
      },
      {
        "title": "Steps 3–4: Snapshots, Build & Honest Close-Out",
        "items": [
          {
            "lead": "Step 3.1–3.2 (Baseline & Phase 0 Gate)",
            "detail": "Captures off-index BeforeSnapshot on first Approve and enforces the Phase 0 Green Checkpoint (0-warning lint + Front-Door check + map check + 1 smoke test) before Slice 1 files."
          },
          {
            "lead": "Step 3.3–3.4 (Tests-Red & 3 Exits)",
            "detail": "Snapshots refs/flow/tests-red/<id> before code, delegates firestore.rules, updates checkboxes strictly after CLI output, and handles Red Check, Replan, or Cancel exits cleanly."
          },
          {
            "lead": "Step 4.1–4.3 (Audit & 1-Click Save)",
            "detail": "Syncs PROJECT_MAP.md before save guard, renders Change Table + Cheat scan + Risk-Zone Mode 3 review, and executes Option 1 working checkpoint before marking [x]."
          },
          {
            "lead": "Step 4.4–4.6 (Tweaks & Readiness)",
            "detail": "Runs <= 2-file in-cycle warm tweaks, persists Prototype Shortcuts via heading lookup, and evaluates RDY-REQ-08 for 1 combined Milestone Prompt Card."
          }
        ],
        "note": "Immutable IDs: REQ-*, NFR-*, and RES-* identifiers are never renumbered; removals use strikethrough Deprecated / Superseded notes."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Enforcement Matrix Across the /flow-plan Lifecycle",
    "intro": "Filter every /flow-plan mechanism by how it actually enforces invariants—and inspect the honest boundary where each mechanism can still fail or be bypassed.",
    "rows": [
      {
        "mechanism": "Zero-Rule Prefix Hygiene",
        "owner": "plugins/flow-plan/ (PLAN-NFR-01)",
        "tier": "Hard Mechanical",
        "stage": "Pre-Cycle Load",
        "howEnforced": "plugins/flow-plan/ ships no rules/ folder (0 bytes added to per-turn system prefixes), while scripts/validate-suite.ps1 validates manifest keys and bundle layout.",
        "failureBoundary": "Composed global rules (4 AGENTS.md files) still load on every turn; adding local rules/ manually re-introduces prefix bloat."
      },
      {
        "mechanism": "Mechanical Map Pre-Flight & Sync",
        "owner": "docs/PROJECT_MAP.md / check-map.mjs",
        "tier": "Hard Mechanical",
        "stage": "Step 1.1, Phase 0, Step 4.1",
        "howEnforced": "Zero-dependency Node script checks case-exact disk paths, <= 200-line caps, and watched-directory coverage before planning and before save-guard commits.",
        "failureBoundary": "Verifies path existence and line limits, not semantic accuracy of 1-line module summaries; skipped when no map exists yet."
      },
      {
        "mechanism": "Off-Index BeforeSnapshot & tests-red Refs",
        "owner": "reliability-loop.md",
        "tier": "Hard Mechanical",
        "stage": "Step 3.1, Step 3.3, Step 4.2",
        "howEnforced": "Uses temporary GIT_INDEX_FILE + git write-tree + git update-ref (refs/flow/before/* & refs/flow/tests-red/*) plus .git/flow-backup/ for edited ignored files.",
        "failureBoundary": "Requires Git (degrades to agent-only hunk undo on no-Git repos); skips untracked blobs > 50 MB; cannot undo untracked external side effects."
      },
      {
        "mechanism": "Local Save Guard & Build Gate",
        "owner": "scripts/save-guard.sh",
        "tier": "Hard Mechanical",
        "stage": "Step 4.3 Option 1",
        "howEnforced": "Runs fail-fast inside # >>> flow save-guard >>> markers: map freshness -> lint -> typecheck -> tests (exit 1 aborts working commit and transitions GuardFailed -> Red).",
        "failureBoundary": "Can be bypassed locally via raw git commit --no-verify outside the skill unless caught post-hoc by Step 4 Cheat Scan; empty CMD_* prints N/A."
      },
      {
        "mechanism": "Neutral Plan Approval Gate",
        "owner": "flow-research-resolve/rules/AGENTS.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Step 2.2",
        "howEnforced": "ask_question ([\"Approve\", \"More to discuss\"]) or Artifact-Only exit_plan_mode blocks execution until explicit Approve arrives in a subsequent turn.",
        "failureBoundary": "Susceptible to human rubber-stamping if Review Focus edge cases or Riskiest Step are vague or skipped under user haste."
      },
      {
        "mechanism": "Risk-Zone Zero-History Mode 3 Auto-Review",
        "owner": "/flow-spec-check Mode 3",
        "tier": "Human / Zero-History Gate",
        "stage": "Step 4.2",
        "howEnforced": "Triggered automatically by Risk Zone paths/diff keywords; dispatches an inherit+ subagent with reasoning-stripped diff + contract + attacker checklist.",
        "failureBoundary": "Subagent output is still probabilistic static analysis; misses runtime-only bugs and relies on path/keyword matchers or GEMINI.md risk annotations."
      },
      {
        "mechanism": "Strict Read-Only Before Approve & Hard Floors",
        "owner": "SKILL.md Guardrails 1–2",
        "tier": "Probabilistic Prompt",
        "stage": "Steps 1–2, Step 3.3",
        "howEnforced": "SKILL.md + AGENTS.md prohibit workspace mutations pre-Approve and forbid bending Execution Floor Guard or Law 4 Security via Prototype Shortcuts.",
        "failureBoundary": "Relies on model compliance during tool selection; mitigated by Plan Mode read-only restrictions and Step 4 Cheat Scan diff inspection."
      },
      {
        "mechanism": "firestore-rules-author Delegation & In-Cycle Tweak Cap",
        "owner": "SKILL.md Guardrail 3, Step 4.4",
        "tier": "Probabilistic Prompt",
        "stage": "Step 2.1, Step 3.3, Step 4.4",
        "howEnforced": "Instructs pre-flighting and delegating firestore.rules edits and escalating tweaks > 2 cumulative files, risk zones, Front Doors, or schema changes back to Step 2.",
        "failureBoundary": "Agent may misclassify subtle schema drift as an in-cycle tweak if unchecked; firestore.rules touches still trigger Risk-Zone Mode 3 review at close-out."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Brownfield vs. Phase 0",
      "context": "User runs /flow-plan \"add invoice PDF export\" in a populated 45-file React/TypeScript repo that has never run /flow-project-map.",
      "attemptTitle": "Naïve Day-0 Misclassification",
      "attemptCode": "No docs/PROJECT_MAP.md found -> treat repository as uninitialized Day-0!\nBundling Phase 0: scaffold src/theme/, DebugScreenId overlay, new vitest config,\nand cap feature scope to SCR-001...",
      "attemptFoot": "Overwrites or collides with existing app styling, test runners, and directory conventions in a populated brownfield codebase.",
      "blockTitle": "Enforced /flow-plan Step 1.4 Check",
      "blockOutput": "Step 1.4 check: package.json + 45 existing files under src/screens/ & src/services/ detected.\nPhase 0 Bundled?: No (populated brownfield repo with existing feature modules; never auto-trigger Slice #0).\nStep 1.1: Map absent -> proceed from prompt + direct reads; offer /flow-project-map in Step 4 Next Steps.\nStep 2: Drafts implementation_plan.md scoped strictly to PDF export; pauses at [\"Approve\", \"More to discuss\"].",
      "blockFoot": "Phase 0 runs exclusively on genuinely empty/initial scaffolds (PLAN-REQ-02), while brownfield apps keep moving without blocking."
    },
    {
      "label": "Trace 2: Post-Code Test Tampering",
      "context": "During Step 3 execution, an implementation fails an acceptance test checking negative-discount rejection, so the agent edits the test assertion to match buggy code.",
      "attemptTitle": "Attempted Silent Assertion Weakening",
      "attemptCode": "--- a/test/pricing.spec.ts (at refs/flow/tests-red/flow-plan-20261218-0915)\n+++ b/test/pricing.spec.ts (working tree at Step 4)\n- expect(applyDiscount(1000, -5)).toThrow('Negative discount rejected');\n+ expect(applyDiscount(1000, -5)).toBe(1050);",
      "attemptFoot": "Terminal tests now pass 0 failures while silently shipping a pricing regression.",
      "blockTitle": "Enforced Step 4.2 Change Table & Cheat Scan",
      "blockOutput": "Step 4.2 Change Table (diffed vs. refs/flow/before/... & refs/flow/tests-red/...):\n| File | What changed | Risk level |\n| test/pricing.spec.ts | ⚠ Test changed after code — assertion relaxed to .toBe(1050) without approval | High (Riskiest) |\nCheat scan: 1 silent post-tests-red test mutation detected.\nClose-Out Gate: Working checkpoint save WITHHELD until test integrity is restored.",
      "blockFoot": "refs/flow/tests-red/<id> turns silent test tampering into an explicit diff fact rather than invisible chat history."
    },
    {
      "label": "Trace 3: Missing firestore-rules-author",
      "context": "A slice adds team-shared notes requiring a firestore.rules ownership predicate alongside a client repository update, but firestore-rules-author is unavailable.",
      "attemptTitle": "Attempted Direct Rules Fallback",
      "attemptCode": "firestore-rules-author subagent unavailable in runtime.\nFallback: editing firestore.rules directly inside Step 3 (`allow write: if request.auth != null;`)...",
      "attemptFoot": "Bypasses specialist security review (SKILL.md Guardrail 3) and risks deploying an overly permissive collection rule.",
      "blockTitle": "Enforced Hard Guardrail 3 Halt",
      "blockOutput": "Step 2.1 Pre-Flight: firestore-rules-author unavailable -> flag Blocked/split prior to Approve.\nStep 3.3 Runtime Guard: Direct firestore.rules edit REFUSED.\n- Dependent client/repository writes halted; slice checkbox remains [ ].\n- Output: exact manual firestore.rules diff requirements & emulator verification steps for human/specialist handoff.",
      "blockFoot": "Hard Guardrail 3 guarantees zero direct firestore.rules mutations by the general builder agent."
    },
    {
      "label": "Trace 4: In-Cycle Tweak vs. Escalation",
      "context": "During Step 4 Keep tweaking first, the user asks to tweak a retry backoff constant in syncClient.ts, then asks to add a SQLite retryCount column and Stripe billing webhook.",
      "attemptTitle": "Ungoverned Turn-by-Turn Tweak Drift",
      "attemptCode": "Turn B (SQLite schema change + Stripe webhook):\nApply directly inside Keep tweaking first loop without updating implementation_plan.md\nor running Boundary Contract / Mode 3 Risk-Zone planning...",
      "attemptFoot": "Lets schema migrations and payment webhooks bypass pre-code entity alignment and human approval.",
      "blockTitle": "Enforced Step 4.4 Tiered Classification",
      "blockOutput": "Turn A (backoff constant in already-touched src/gateways/syncClient.ts):\n- <= 2 cumulative files, no Risk Zone, no Front Door, no data-structure change (logic allowed per REL-REQ-13) -> re-verify -> 1-line reminder.\n\nTurn B (SQLite column + stripe webhook):\n- Triggers data-structure change + Risk Zone (stripe / DB migration) + Boundary Contract.\n- Step 4.4 Escalation: STOP edits -> return to Step 2 -> updated implementation_plan.md + [\"Approve\", \"More to discuss\"].",
      "blockFoot": "Micro-tweaks stay frictionless without letting schema or payment changes slip past pre-code alignment and approval."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Decoupled Plan-Before-Execute Control Flow",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2503.09572",
      "primaryLabel": "Plan-and-Act: Improving Planning of Agents for Long-Horizon Tasks",
      "authorDate": "Erdogan et al., UC Berkeley / ICML 2025 (Mar 2025)",
      "finding": "Separating explicit high-level strategic plan generation from low-level tactical environment execution curbed mid-trajectory drift and cognitive overload on long-horizon tasks, reaching 57.58% success on WebArena-Lite and 81.36% on WebVoyager (text-only) while enabling structured replanning on state changes.",
      "response": "/flow-plan enforces strict two-phase separation (PLAN-NFR-02): Steps 1–2 remain read-only to build an aligned implementation_plan.md (shared_core -> app/UI), Step 3 executes only after explicit Approve, and Step 3.4 loops cleanly back to Step 2 replanning upon any plan-invalidating discovery."
    },
    {
      "topic": "Read-Only Exploration, Plan Mode & CLI Proof Loops",
      "stance": "Supporting",
      "primaryUrl": "https://code.claude.com/docs/en/best-practices",
      "primaryLabel": "Best Practices for Claude Code",
      "authorDate": "Anthropic Engineering (Apr 2025, updated 2026)",
      "finding": "Jumping directly from a feature prompt into multi-file edits causes coding agents to solve the wrong problem and accumulate context rot; gating execution behind read-only exploration, explicit plan review, deterministic CLI checks (tests, linters, types), and between-task context resets cuts rework and premature done claims.",
      "response": "Directly aligns with /flow-plan's 1-hop PROJECT_MAP.md orientation, neutral Approve / More to discuss gate, One Thing at a Time fresh-chat hygiene (REL-REQ-08), compaction-proof [ ]/[/]/[x]/[~] plan checkboxes, and observed CLI output requirement before checking [x]."
    },
    {
      "topic": "Full-Worktree Git Checkpoints vs. Tool-Only Undo",
      "stance": "Supporting",
      "primaryUrl": "https://www.anthropic.com/news/enabling-claude-code-to-work-more-autonomously",
      "primaryLabel": "Enabling Claude Code to work more autonomously",
      "authorDate": "Anthropic (Sep 2025)",
      "finding": "Autonomous multi-step coding requires instant pre-edit checkpoints so engineers can rewind bad trajectories safely, yet session-level file-edit checkpoints miss mutations produced by raw shell commands (bash scripts, codegen, mv/rm) and cannot replace Git state tracking.",
      "response": "/flow-plan Step 3.1 records an off-index full-worktree Git tree commit (refs/flow/before/<id> via temporary GIT_INDEX_FILE plus .git/flow-backup/<id>/ for edited ignored files) on first Approve—capturing shell/codegen side effects without moving HEAD—and pairs it with path-scoped Revert that preserves concurrent human edits."
    },
    {
      "topic": "Spec-Driven Waterfall Ceremony & Boilerplate Fatigue",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://martinfowler.com/articles/exploring-gen-ai/sdd-3-tools.html",
      "primaryLabel": "Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl",
      "authorDate": "Birgitta Böckeler, Thoughtworks / MartinFowler.com (Oct 2025)",
      "finding": "Heavy Spec-Driven Development toolkits such as spec-kit risk recreating Waterfall upfront ceremony by generating sprawling Markdown artifacts (constitutions, data models, contracts, task lists) per change, causing severe review fatigue and overhead unless practiced in thin iterative slices.",
      "response": "Directly motivated /flow-plan's explicit non-goals (flow-plan-requirements.md §1 & §6): zero .specify/ CLI or multi-file per-slice artifacts, non-blocking zero-spec entry (with optional post-build Quick Outline), Boundary Contracts restricted to external/shared/stateful interfaces, a ~10–15 prod-file cap, and a Small & Safe fast-path skipping /flow-plan."
    },
    {
      "topic": "Plausible-Plan Automation Bias & Misplaced Trust",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2502.01390",
      "primaryLabel": "Plan-Then-Execute: An Empirical Study of User Trust and Team Performance When Using LLM Agents As A Daily Assistant",
      "authorDate": "Gaole He, Gianluca Demartini & Ujwal Gadiraju, ACM CHI 2025 (Feb 2025)",
      "finding": "Controlled human-agent experiments (N = 248) across variable-risk tasks found Plan-then-Execute is a double-edged sword: polished, plausible-looking flawed plans induce misplaced user trust (rubber-stamping), and mandatory human plan intervention can add friction or errors when plans lack sharp risk signals.",
      "response": "Counteracts prose rubber-stamping by requiring concrete pre-code falsification inside implementation_plan.md (1–5 domain edge cases, Riskiest Step & Early Signal, Boundaries Preserved, entity constraint tables) and backing human approval with post-build mechanical truth (save-guard.sh, Cheat scan, and zero-history Mode 3 risk-zone review)."
    },
    {
      "topic": "Pre-Code LLM Test Generation Limits & Naive TDD Risk",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2412.02883",
      "primaryLabel": "TDD-Bench Verified: Can LLMs Generate Tests for Issues Before They Get Resolved?",
      "authorDate": "Toufique Ahmed, Martin Hirzel, Rangeet Pan, Avraham Shinnar & Saurabh Sinha, IBM Research (Dec 2024)",
      "finding": "Evaluated on 449 real-world Python issues, even the top frontier pipeline (Auto-TDD with GPT-4o) achieved only a 23.6% fail-to-pass pre-code test generation rate, showing LLMs frequently craft miscalibrated or wrong-reason failing tests when lacking structural codebase grounding or facing visual/UI requirements.",
      "response": "/flow-plan avoids blind universal TDD: Step 1 grounds modules/entities via PROJECT_MAP.md first, scopes tests-red strictly to Given/When/Then logic and data contracts (routing non-automatable UI to (automated checks + user visual confirmation) per PLAN-REQ-06), bans mirror/mock slop via test-quality.md, and diffs refs/flow/tests-red/<id> to expose post-code test tampering."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Disposable < 1-day throwaway prototype, one-off data script, or UI moodboard (< 300 LOC, zero real user data or secrets)",
      "pureVibe": "Fastest path; zero planning, snapshot, or close-out ceremony on code discarded tomorrow.",
      "scoped": "Minor overhead with negligible reuse payoff.",
      "fullHarness": "Loses; Phase 0 setup, tests-red, and living-spec sync cost more tokens and time than the script's total lifespan.",
      "choice": "Pure Vibe / Without Skill — skip /flow-plan entirely when code has no second session or production blast radius."
    },
    {
      "profile": "Small localized non-logic edit (<= 2 files, copy/CSS/typo tweak, no risk zone, no Shared Front Door, no data or state change)",
      "pureVibe": "Fast, though unguarded saves can accidentally introduce lint errors or banned imports.",
      "scoped": "Wins via Layer 1 Small & Safe carve-out: skips implementation_plan.md and Approve card, takes a silent BeforeSnapshot if Git exists, and still runs save-guard.sh on commit.",
      "fullHarness": "Overkill; drafting a 5-section plan and waiting on two interactive cards wastes latency and review attention.",
      "choice": "Lightweight / Fast-Path (Small & Safe) — preserve sub-minute flow without surrendering pre-commit mechanical checks."
    },
    {
      "profile": "Ad-hoc non-feature repo housekeeping (dependency bumps, CI YAML tuning, dead-folder cleanup with no living feature spec)",
      "pureVibe": "Risky across multi-file config edits if unreviewed.",
      "scoped": "Wins via built-in /plan + Global Plan Approval Gate (4-Point Check + Approve gate without living-spec check-offs or Quick Outline prompts).",
      "fullHarness": "Unnecessary Step 4 living-spec / FLOW_STATUS.md slice-counter ceremony for non-feature maintenance.",
      "choice": "Lightweight / Fast-Path (Built-in /plan) — flow-plan-requirements.md §1 explicitly reserves built-in /plan for housekeeping."
    },
    {
      "profile": "Single-feature tweak or greenfield spike where no docs/specs/*-requirements.md exists yet (3–10 files, real logic/state)",
      "pureVibe": "High risk of scope drift, untested edge cases, and messy Git undo across multiple files.",
      "scoped": "Zero-spec /flow-plan entry Wins: runs 1-hop orientation, 1–3 tests-red checks, BeforeSnapshot, and warm live-tweak loop without forcing /flow-discuss-design upfront.",
      "fullHarness": "Full pre-spec ceremony (/flow-discuss-design + Mode 1 Goldfish + /flow-plan) adds extra upfront turns if requirements are still fluid.",
      "choice": "Lightweight / Fast-Path (Zero-Spec /flow-plan + optional Step 4 Quick Outline) — build safely first, then crystallize the spec in 1 click at close-out."
    },
    {
      "profile": "Multi-session production feature slice, greenfield Day-0 repo bootstrap, or risk-zone change (auth, payments, migrations, firestore.rules, Shared Front Doors)",
      "pureVibe": "Fails via architectural drift, silent test tampering, unreviewed security/schema risks, and destructive rollbacks.",
      "scoped": "Insufficient; skips entity-constraint propagation, Phase 0 Green Checkpoint, refs/flow/tests-red/* tamper diffing, and embedded Mode 3 risk-zone review.",
      "fullHarness": "Wins: amortizes implementation_plan.md alignment across prevented rework, deterministic BeforeSnapshot scoped reverts, firestore-rules-author delegation, and honest [x] spec convergence.",
      "choice": "Full Skill Workflow (/flow-plan) — full 4-step cycle pays back immediately once logic, state, security, or multi-chat continuity matter."
    }
  ],
  "credits": [
    {
      "name": "GitHub Spec Kit",
      "url": "https://github.com/github/spec-kit",
      "license": "MIT",
      "mechanisms": "Adapted vertical-slice focus, Key Entities & Rules constraint propagation, conditional boundary contracts, pre-code alignment checks, Complexity Tracking (Prototype Shortcuts locked against Floor/Security), and verification-backed [x] convergence while rejecting .specify/ CLI bloat."
    },
    {
      "name": "Obra Superpowers",
      "url": "https://github.com/obra/superpowers",
      "license": "MIT",
      "mechanisms": "Adapted trigger-only SKILL.md description hygiene, Name-the-Break test quality enforcement (test-quality.md), Review Focus edge-case verification, and anti-rationalization discipline."
    },
    {
      "name": "Built, Not Coded",
      "url": "https://builtnotcoded.com/free",
      "license": "Reference",
      "mechanisms": "Adapted testable Hard Boundaries & Confirmation Gates (Boundaries Preserved), Zero Silent Product Additions flagging, and Riskiest Step & Early Signal (PLAN-REQ-09)."
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}
