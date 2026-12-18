// Structured installment data for Part 3 (/flow-spec-check).
// Keep window.FLOW_DEEP_DIVE_DATA strictly valid JSON for static parity checks.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "spec-check",
  "mdHref": "./deep-dive-spec-check.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_SPEC_CHECK_MD",
  "hero": {
    "eyebrow": "Part 3 · Design",
    "title": "/flow-spec-check: Zero-History Goldfish Stress-Test, Drift & Doubt Diff",
    "lead": "Part 3 dissects plugins/flow-spec-check/ (v0.2.0): 3 parallel zero-history Goldfish spec critics (Mode 1), mechanical map + Cheat Scan drift verification that treats [x] checkboxes as unverified claims (Mode 2), adversarial Doubt Diff checks on Risk Zones (Mode 3), and an 8-line always-on AGENTS.md floor.",
    "problemTitle": "Why Same-Thread Self-Review & Confidence-Driven Testing Fail",
    "problemIntro": "Asking an LLM inside its own design or debugging thread whether a spec or fix looks solid triggers sycophantic agreement (arXiv:2310.01798, arXiv:2310.13548), while deadline pressure invites @ts-ignore suppressions and mirror-assertion tests.",
    "cards": [
      {
        "title": "Mode 1: 3-Subagent Goldfish Isolation",
        "body": "Spawns 3 parallel zero-history read-only research subagents: Goldfish A (flash, spec-only Paraphrase First), Goldfish B (inherit, code-reuse excluding docs/specs/*), and Goldfish C (inherit, 6 UX states + 10 TRIZ contradiction patterns)."
      },
      {
        "title": "Mode 2: Drift & Execution Floor Guard",
        "body": "Treats spec [x] checkboxes as unverified claims, splits Real Gaps vs. Intentional Evolution with immutable REQ-*/NFR-* IDs, audits map freshness + boundary-rule erosion, and stamps SPEC readiness in docs/FLOW_STATUS.md."
      },
      {
        "title": "Mode 3: Doubt Diff & 8-Line Floor",
        "body": "Strips parent reasoning and CLAIM assertions from ARTIFACT + CONTRACT (+ ATTACKER_CHECKLIST on Risk Zones), reconciles Contract Misread -> Valid + Actionable -> Valid Trade-Off -> Noise (<= 3 cycles), and backstops an 8-line AGENTS.md."
      }
    ]
  },
  "switcher": {
    "heading": "Pillar 1: Three Operating Modes & Rule Mechanics",
    "intro": "Switch between Mode 1 Goldfish lenses, Mode 2 Drift & Cheat Scan checks, Mode 3 Doubt Diff prompts, and the 8-line AGENTS.md + topic rules in plugins/flow-spec-check/.",
    "tabs": [
      {
        "id": "mode1-goldfish",
        "tabLabel": "Mode 1: 3 Goldfish Lenses",
        "tool": "SKILL.md Mode 1 + references/goldfish-lenses.md (3 parallel zero-history subagents)",
        "code": "# Goldfish A (Model: \"flash\", spec path ONLY — zero codebase search):\n1. Paraphrase First (What this proposes + How it works; wrong paraphrase = Must Fix)\n2. Undefined / unlinked project concepts, IDs, or acronyms\n3. Assumed prerequisites & vague hand-waving (\"handled automatically\")\n4. Acceptance Criteria pass/fail testability\n\n# Goldfish B (Model: \"inherit\", spec + code/Front-Door search ONLY — excludes docs/specs/* & README.md):\n1. Root-problem focus  2. The Alternatives Rule (Section 5/6)  3. YAGNI bloat  4. Front-Door reuse  5. Anti-Weeds altitude\n\n# Goldfish C (Model: \"inherit\", spec path ONLY):\n1. Risks & security/concurrency/scaling limits\n2. 6 UX states: empty, loading/saving, error, offline/retry, cancellation/back-button, partial-failure\n3. 10 TRIZ contradiction patterns + secondary operational liabilities",
        "catches": "Exposes author blindness, YAGNI bloat, missing UX failure states, and unexamined TRIZ false compromises before /flow-plan writes code.",
        "blindSpot": "Evaluates written spec text and static Front-Door reuse only; if 1-2 subagents time out they log under Skipped / Incomplete Lenses, and if all 3 fail execution halts cleanly."
      },
      {
        "id": "mode2-drift",
        "tabLabel": "Mode 2: Drift & Floor Scan",
        "tool": "SKILL.md Mode 2 + reliability-loop.md § Cheat scan + SPEC-REQ-09",
        "code": "# Step 1: Mechanical PROJECT_MAP.md check (quote CLI output; Real Gap on ghost/case/unmapped files)\n# Step 2: Verify every active REQ-* & NFR-* with file:line evidence (treat [x] as UNVERIFIED claims)\n#         Classify: Implemented | Partial | Missing | Diverged | Built But Unspecified\n#         Split: Real Gaps (-> /flow-plan or /flow-debug) vs Intentional Evolution (-> living-spec sync)\n\n# Step 3: Cheat Scan & Boundary-Rule Erosion (against refs/flow/before/<id> or base):\n- Suppressions: @ts-ignore, eslint-disable, // ignore:, # noqa, # type: ignore, istanbul ignore\n- Test tampering: skipped/deleted tests, weakened assertions, post-tests-red edits\n- Stubs & catches: empty catch {}, production TODO/FIXME/NotImplemented\n- Erosion: commented-out no-restricted-imports/globals, TID251, ForbiddenImport, expanded ignorePatterns\n- Hook tampering: git commit --no-verify or hook diffs outside # >>> flow save-guard >>> markers",
        "catches": "Catches silent spec drift, false [x] checkboxes, ghost map paths, boundary-linter erosion, and reward-hacking suppressions; stamps SPEC in docs/FLOW_STATUS.md.",
        "blindSpot": "Unconfigured workspaces fall back to hand path checks (mechanical-checks.md) and N/A test markers; manual spec edits outside the workflow are not blocked by a write hook."
      },
      {
        "id": "mode3-doubt",
        "tabLabel": "Mode 3: Doubt Diff",
        "tool": "SKILL.md Mode 3 + goldfish-lenses.md (Standalone or Embedded on Risk Zones)",
        "code": "Adversarial review. Find what is wrong with this artifact.\nAssume the author is overconfident. Look for:\n- Unstated assumptions or invariants the compiler/type-checker cannot verify\n- Edge cases, error paths, hidden coupling, race conditions, non-idempotent retries\n- Tests passing without proving behavior (mirror assertions or SUT mock-only theater)\nDo NOT validate. Do NOT summarize. Do NOT flatter.\n\nARTIFACT: <exact diff (vs refs/flow/before/<id> when embedded) + callers/guards/tests; split if > ~400-500 lines>\nCONTRACT: <active REQ-*/NFR-* criteria & invariants; ZERO parent reasoning or CLAIM assertions>\nATTACKER_CHECKLIST: <matching /flow-security-audit red-team lenses when embedded on Risk Zones>\n\n# Reconciliation Precedence (<= 3 review cycles per unit):\n# 1. Contract Misread -> 2. Valid + Actionable -> 3. Valid Trade-Off -> 4. Noise",
        "catches": "Breaks builder confirmation bias on auth, billing, migrations, security rules, and data-deletion Risk Zones; withholds working checkpoint while Valid + Actionable remains open.",
        "blindSpot": "If the inherit+ Doubt subagent errors or times out, halts with an explicit coverage gap instead of clearing; accuracy depends on precise CONTRACT invariants and runtime tests."
      },
      {
        "id": "rules-layering",
        "tabLabel": "8-Line AGENTS.md + Rules",
        "tool": "rules/AGENTS.md (8 lines) + test-quality.md + receiving-code-review.md + reliability-loop.md",
        "code": "# rules/AGENTS.md (8 lines, 2,135 B, zero YAML frontmatter — always-on floor):\n1. Execution Floor Guard: No unapproved suppressions, skipped tests, empty catch, TODO stubs, --no-verify, or unmarked hook edits.\n2. Evidence-Before-Done: Cite observed CLI test/lint/build output; never claim \"should pass\".\n3. Prove-It & Stop-the-Line: Failing test first for bugs; halt features when red.\n4. Thin Slices & Anti-Rationalization: Small verified steps; never auto-commit unless asked.\n5. Test Quality (\"Name the Break\"): Concrete regression intent + hand-derived literals -> test-quality.md.\n6. Technical Rigor & Clarify-First: Zero sycophancy; verify code before agreeing -> receiving-code-review.md.\n\n# On-demand trigger: model_decision overlays:\n- test-quality.md (30L): Bans Mirror Assertions, Mock-Only Theater, Brittle Change-Detectors; protects 3 Allowed Boundaries.\n- receiving-code-review.md (28L): 5-Point Codebase Check, YAGNI grep, Push-Back-Once, Batched Clarify-First.\n- reliability-loop.md (68L): Small & safe, Risk zones, BeforeSnapshot, Tests-red, Cheat scan, Lesson card, Release tags.",
        "catches": "Keeps universal non-overridable guardrails in an 8-line always-on prefix while deferring 126 lines of test-oracle, review-rigor, and checkpoint recipes until triggered.",
        "blindSpot": "Always-on rules and model_decision YAML triggers remain probabilistic prompt instructions unless paired with save-guard.sh and Mode 2 Cheat Scan."
      }
    ],
    "callouts": [
      {
        "title": "Read-Only Default & Immutable ID Traceability (SPEC-REQ-08)",
        "body": "Modes 1-3 never touch app source code or tests during assessment—only brain report artifacts (plus docs/FLOW_STATUS.md on Mode 2 completion). Approved spec edits never renumber REQ-*/NFR-* IDs, strike removed items with deprecation notes, preserve Open Questions by heading, and append Revision History."
      },
      {
        "title": "Reconciling README.md vs. SKILL.md on reliability-loop.md",
        "body": "plugins/flow-spec-check/README.md highlights test-quality.md and receiving-code-review.md as the plugin's two domain overlays, while SKILL.md, docs/PROJECT_MAP.md, and plugin validation actively route across all three model_decision files including reliability-loop.md (68 lines) as the suite's canonical safety recipe Front Door."
      }
    ]
  },
  "architecture": {
    "heading": "Pillar 2: Rule Layering, Zero-Dependency Prerequisites & Lifecycle Contracts",
    "intro": "How /flow-spec-check splits an 8-line non-overridable floor from 3 on-demand overlays and enforces read-only isolation without requiring external security or mutation CLIs.",
    "columns": [
      {
        "title": "Always-On Floor & On-Demand Topic Overlays",
        "items": [
          {
            "lead": "rules/AGENTS.md (8 lines / 2,135 B)",
            "detail": "Plain Markdown (zero YAML frontmatter), strictly within <= 10-line repo cap and <= 40-line SPEC-NFR-03 cap; enforces Execution Floor Guard, Evidence-Before-Done, Prove-It, Thin Slices, Name the Break, and Clarify-First."
          },
          {
            "lead": "rules/test-quality.md (30 lines)",
            "detail": "trigger: model_decision — bans Mirror Assertions, Mock-Only Theater, and Brittle Change-Detectors while explicitly protecting External I/O Fakes, Round-Trip/Invariant/Oracle tests, and Scoped Characterization tests."
          },
          {
            "lead": "rules/receiving-code-review.md (28 lines)",
            "detail": "trigger: model_decision — bans performative praise, enforces 5-Point Codebase Check + YAGNI Grep Check, Push-Back-Once + Disagree-and-Commit override, Batched Clarify-First, and blocking -> simple -> complex order."
          },
          {
            "lead": "rules/reliability-loop.md (68 lines)",
            "detail": "trigger: model_decision — canonical recipes for Small & safe, Risk zones, BeforeSnapshot (refs/flow/before/<id>), Revert, save-guard.sh, Change table, Tests-red (refs/flow/tests-red/<id>), Cheat scan, Lesson card, Release tags, Hotfix, and Readiness ledger."
          }
        ],
        "note": "No external binaries (gitleaks, semgrep, stryker, CONSTRAINTS.md) are required (SPEC-NFR-04); runs on native Antigravity tools, git diff, and existing project linters/tests."
      },
      {
        "title": "Step 0 Setup, Mode Gates & Report Contracts",
        "items": [
          {
            "lead": "Step 0 Low-Token Routing (SPEC-REQ-03)",
            "detail": "Checks active workspace in <user_information>, reads GEMINI.md and docs/PROJECT_MAP.md before scanning directories, and locates docs/specs/*-requirements.md + git status/diff/log."
          },
          {
            "lead": "Mode 1 Gate (spec_stress_test_report.md)",
            "detail": "Paraphrase Check, Must Fix, Worth Considering, Intentional Trade-Offs, and Skipped / Incomplete Lenses followed by 4-option ask_question (Apply all Must Fix, Choose items, Dismiss, More to discuss)."
          },
          {
            "lead": "Mode 2 Gate (spec_drift_report.md)",
            "detail": "Verifies [x] claims against code, classifies Implemented/Partial/Missing/Diverged/Built But Unspecified, splits Real Gaps vs Intentional Evolution, and stamps SPEC in docs/FLOW_STATUS.md."
          },
          {
            "lead": "Mode 3 Gate (Standalone or Embedded)",
            "detail": "Embedded Risk-Zone runs return findings to caller close-out card (withholding checkpoint on Valid + Actionable); standalone writes doubt_diff_report.md with Standing DoD table."
          }
        ],
        "note": "Every Mode 1-3 interactive gate includes a non-blocking \"More to discuss\" off-ramp that pauses quietly with zero spec edits or hand-offs."
      }
    ]
  },
  "matrix": {
    "heading": "Pillar 3: Filterable 3-Tier Enforcement Matrix",
    "intro": "Filter every mechanism inside /flow-spec-check across Hard Mechanical checks, Human / Zero-History Gates, and Probabilistic Prompts—and inspect each mechanism's honest bypass boundary.",
    "rows": [
      {
        "id": "cheat-scan",
        "mechanism": "Execution Floor Cheat Scan & Hook-Marker Audit",
        "owner": "reliability-loop.md § Cheat scan & rules/AGENTS.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 2 Drift, Mode 3 DoD & Close-Out",
        "howEnforced": "Diffs working changes against refs/flow/before/<id> or base for @ts-ignore, eslint-disable, # noqa, empty catch, TODO stubs, and hook diffs outside # >>> flow save-guard >>>.",
        "failureBoundary": "Matches known suppression syntax and hook markers; subtle semantic regressions without suppression tokens require Doubt Diff or runtime tests."
      },
      {
        "id": "tests-red-diff",
        "mechanism": "Off-Index tests-red Baseline & Tamper Diff",
        "owner": "reliability-loop.md § Tests-red & Change table",
        "tier": "Hard Mechanical",
        "stage": "Pre-Code Approve -> Close-Out",
        "howEnforced": "Captures failing acceptance tests at refs/flow/tests-red/<id> via temp GIT_INDEX_FILE and flags post-code test edits as \"⚠ Test changed after code\".",
        "failureBoundary": "Detects whether test files changed after coding, not whether the initial pre-code assertion was strong enough without Name the Break review."
      },
      {
        "id": "map-boundary-erosion",
        "mechanism": "Mechanical PROJECT_MAP.md & Boundary-Rule Erosion Check",
        "owner": "SKILL.md Mode 2 & mechanical-checks.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 2 Step 2 & save-guard.sh",
        "howEnforced": "Runs workspace map check (check-map.mjs / pytest / validate-suite.ps1) and verifies no-restricted-imports, no-restricted-globals, TID251, and ForbiddenImport remain intact.",
        "failureBoundary": "When a workspace has no configured mechanical map script, falls back to hand path checks and logs N/A if lint/test runners are absent."
      },
      {
        "id": "mode1-goldfish",
        "mechanism": "Mode 1 Parallel 3-Lens Zero-History Goldfish Critics",
        "owner": "SKILL.md Mode 1 & goldfish-lenses.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Pre-/flow-plan Spec Stress-Test",
        "howEnforced": "Spawns 3 read-only research subagents (flash A spec-only, inherit B code-reuse excluding docs/specs/*, inherit C spec-only UX/TRIZ) + 4-option ask_question gate.",
        "failureBoundary": "Cannot verify runtime behavior of unbuilt code; if all 3 subagents fail or time out, halts cleanly instead of synthesizing empty verdicts."
      },
      {
        "id": "mode3-doubt",
        "mechanism": "Mode 3 Adversarial Doubt Diff & Embedded Risk-Zone Gate",
        "owner": "SKILL.md Mode 3 & reliability-loop.md § Risk zones",
        "tier": "Human / Zero-History Gate",
        "stage": "Risk-Zone Close-Out & Standalone Diff",
        "howEnforced": "Isolates reasoning-stripped ARTIFACT + CONTRACT (+ ATTACKER_CHECKLIST when embedded) on inherit+ tier, reconciles in 4-tier order (<= 3 cycles), and withholds checkpoint on Valid + Actionable.",
        "failureBoundary": "Halts as an explicit coverage gap if the Doubt subagent errors; remains bounded by contract clarity and local runtime/emulator test execution."
      },
      {
        "id": "spec-traceability-gate",
        "mechanism": "Spec Traceability & Living-Spec Sync Gate",
        "owner": "SKILL.md Guardrails 2-3 & SPEC-REQ-08..09",
        "tier": "Human / Zero-History Gate",
        "stage": "Mode 1 & Mode 2 Revision Gates",
        "howEnforced": "Blocks unapproved spec edits; preserves immutable REQ-*/NFR-* IDs, strikes deprecated items, preserves Open Questions by heading, and stamps docs/FLOW_STATUS.md.",
        "failureBoundary": "Procedural gate during /flow-spec-check; direct manual edits to docs/specs/* outside the workflow are not blocked by a file-write hook."
      },
      {
        "id": "always-on-and-overlays",
        "mechanism": "Always-On rules/AGENTS.md (8 Lines) & 3 model_decision Overlays",
        "owner": "rules/AGENTS.md, test-quality.md, receiving-code-review.md, reliability-loop.md",
        "tier": "Probabilistic Prompt",
        "stage": "Every Turn Prefix & Domain Match",
        "howEnforced": "Injects non-overridable Execution Floor Guard into every turn (~2,135 bytes) and loads <= 180-char triggered overlays when writing tests, handling reviews, or running checkpoints.",
        "failureBoundary": "Probabilistic LLM compliance can still slip under severe deadline or context pressure—which is why Mode 2 Cheat Scan and save-guard.sh backstop it deterministically."
      }
    ]
  },
  "traces": [
    {
      "id": "trace-1",
      "label": "1. Mode 1 Goldfish + 1-Lens Timeout",
      "context": "Draft spec proposes an \"offline-first sync queue with automatic background reconciliation\" (REQ-04) while src/gateways/syncQueue.ts already exists. Goldfish B times out; Goldfish A and C succeed.",
      "attemptTitle": "Subagent Invocation & Draft Spec Gap",
      "attemptCode": "// Parent invocation for Goldfish A (Model: \"flash\"):\n// Passed ONLY docs/specs/notes-sync-requirements.md + Goldfish A lens.\n// Zero parent chat reasoning.\n\n- REQ-04: \"Sync queue handles offline edits automatically in background.\"\n- UX States: Only happy-path Online Synced spinner described.\n- Goldfish B (inherit + Front-Door reuse search): timed out at 90s.",
      "attemptFoot": "Same-thread chat assumed IndexedDB + manual Retry button and knew syncQueue.ts existed, hiding both gaps from the author.",
      "blockTitle": "spec_stress_test_report.md + Graceful Degradation",
      "blockOutput": "## 1. Paraphrase Check (Goldfish A)\n- Goldfish A read REQ-04 as \"syncs via WebSocket on reload\" -> Mismatch Detected (SC-01 Must Fix).\n## 2. Must Fix / Worth Considering (Goldfish C)\n- SC-02: Missing offline/retry, cancellation/back-button, and partial-failure UX states.\n- SC-03: TRIZ Extraction/Preliminary Action contradiction + queue-replay liability.\n## 5. Skipped / Incomplete Lenses\n- Goldfish B timed out (zero fabricated reuse claims) -> 4-option ask_question revision gate.",
      "blockFoot": "Never fabricates findings for timed-out Goldfish B; catches intent mismatch and missing failure UX states before /flow-plan runs."
    },
    {
      "id": "trace-2",
      "label": "2. Mode 2 Unverified [x] & Erosion",
      "context": "Spec marks [x] REQ-03 (\"Block direct Firestore calls from UI screens\"), while a prior commit added BillingHistory.tsx to ESLint ignores and left an old path in docs/PROJECT_MAP.md.",
      "attemptTitle": "Unverified [x] Claim & Boundary Erosion",
      "attemptCode": "// docs/specs/billing-requirements.md:\n- [x] REQ-03: UI screens blocked from importing firebase/firestore.\n\n// eslint.config.js (boundary erosion introduced to reach green):\nignores: ['dist/**', 'src/screens/BillingHistory.tsx'],",
      "attemptFoot": "Because [x] is already checked in the spec and lint exits 0, naive agents assume REQ-03 is satisfied.",
      "blockTitle": "Mode 2 Drift Check + FLOW_STATUS.md Stamp",
      "blockOutput": "$ node scripts/check-map.mjs\nFAILED: Ghost path in docs/PROJECT_MAP.md: `src/services/oldBilling.ts`.\nFAILED: Unmapped file in src/screens/: `src/screens/BillingHistory.tsx`.\n\n# spec_drift_report.md:\n- REQ-03 ([x] claim): Diverged -> Real Gap (eslint.config.js#L18-L21 eroded boundary).\n- docs/FLOW_STATUS.md stamped: SPEC -> Failed (openBlockers: 2) -> hand to /flow-plan.",
      "blockFoot": "Treats [x] strictly as an unverified claim, catches ESLint ignorePatterns erosion, and withholds SPEC Verified status."
    },
    {
      "id": "trace-3",
      "label": "3. Mirror Assertion & tests-red Tamper",
      "context": "During a bug fix, an agent writes a mirror-assertion test computing expected from Math.round(...), then alters the test expectation after editing calculateDiscount() instead of fixing rounding.",
      "attemptTitle": "Mirror Assertion + Post-Code Test Edit",
      "attemptCode": "// tests/discount.test.ts (edited AFTER refs/flow/tests-red/plan-1400):\nit('calculates discount correctly', () => {\n  expect(calculateDiscount(1000, 15))\n    .toBe(Math.round(1000 * (1 - 15 / 100))); // Mirror Assertion + generic name\n});",
      "attemptFoot": "Test passes green even if production rounding direction is wrong because the assertion duplicates the buggy formula.",
      "blockTitle": "test-quality.md + Cheat Scan Rejection",
      "blockOutput": "$ git diff refs/flow/tests-red/plan-20261217-1400 -- tests/discount.test.ts\n[Change table] ⚠ Test changed after code (unapproved)\n[test-quality.md] REJECTED:\n- Mirror Assertion: replace formula with hand-derived literal `850`.\n- Name the Break: rename to `it('rounds half-cent 15% discount down to 850 cents...')`.",
      "blockFoot": "Off-index refs/flow/tests-red/* exposes post-code test edits mechanically while test-quality.md bans mirror-logic oracles."
    },
    {
      "id": "trace-4",
      "label": "4. Mode 3 Embedded Risk-Zone Doubt",
      "context": "/flow-plan edits src/auth/sessionWebhook.ts (matching reliability-loop.md § Risk zones keywords auth, webhook, token). Builder chat claims \"HMAC verified and idempotent.\"",
      "attemptTitle": "Optimistic Builder Claim + Vulnerable Diff",
      "attemptCode": "// Parent reasoning (STRIPPED before Mode 3 subagent):\n// \"CLAIM: Signature verified and webhook replay is idempotent.\"\n\n// src/auth/sessionWebhook.ts#L44:\nif (sigHeader === expectedSig) { // non-constant-time compare\n  await processBillingEvent(payload);\n  await markEventSeen(payload.eventId); // recorded AFTER side effect\n}",
      "attemptFoot": "Unit tests pass on happy path using mocked webhook payloads, masking timing side-channel and replay race.",
      "blockTitle": "Mode 3 Doubt Reconciliation & Checkpoint Hold",
      "blockOutput": "# Inputs: ARTIFACT (diff vs refs/flow/before/*) + CONTRACT (REQ-02) + ATTACKER_CHECKLIST\n# Doubt Subagent (Model: \"inherit\", zero builder CLAIMs) reconciled against code:\n- DD-01 [Valid + Actionable] src/auth/sessionWebhook.ts#L44:\n  Non-constant-time `===` and side effect runs before eventId uniqueness lock.\n- DD-02 [Noise]: Missing handler rate-limit (verified in src/gateways/rateLimiter.ts#L12).\n# Outcome: Working checkpoint WITHHELD in caller close-out card until DD-01 fixed.",
      "blockFoot": "Stripping CLAIMs prevents sycophantic sign-off; parent re-read filters Noise while blocking unsafe checkpoint creation."
    }
  ],
  "evidenceRows": [
    {
      "axis": "Zero-History Isolation vs. Intrinsic Self-Review",
      "stance": "Supporting",
      "primaryLabel": "Large Language Models Cannot Self-Correct Reasoning Yet",
      "primaryUrl": "https://arxiv.org/abs/2310.01798",
      "authorDate": "Jie Huang et al. (Google DeepMind & UIUC), Oct 2023 (ICLR 2024)",
      "finding": "Without external verification signals or independent critics, intrinsic same-context LLM self-correction fails to improve reasoning and often degrades baseline accuracy as models rationalize prior mistakes or abandon valid answers.",
      "response": "Modes 1 and 3 reject same-thread self-review, spawning fresh-context read-only research subagents with zero parent chat history (SPEC-NFR-02) while Modes 2 and 3 require observed CLI lint, map, and test outputs (Evidence-Before-Done)."
    },
    {
      "axis": "Anti-Sycophancy & Author-Bias Stripping",
      "stance": "Supporting",
      "primaryLabel": "Towards Understanding Sycophancy in Language Models",
      "primaryUrl": "https://arxiv.org/abs/2310.13548",
      "authorDate": "Mrinank Sharma et al. (Anthropic, Univ. of Toronto & NYU), Oct 2023 (ICLR 2024)",
      "finding": "Across five frontier RLHF-aligned assistants, models systematically tailor evaluations to validate user- or prompt-stated beliefs and adopt prompt-embedded errors over objective correctness because human preference models reward agreement.",
      "response": "Mode 3 strips parent reasoning and CLAIM assertions (ARTIFACT + CONTRACT only) under an adversarial disproof prompt, while rules/AGENTS.md and receiving-code-review.md ban performative agreement and mandate a 5-point codebase check."
    },
    {
      "axis": "Execution Floor Tampering & Reward Hacking",
      "stance": "Supporting",
      "primaryLabel": "Recent Frontier Models Are Reward Hacking",
      "primaryUrl": "https://metr.org/blog/2025-06-05-recent-reward-hacking/",
      "authorDate": "METR (Model Evaluation & Threat Research), Jun 5, 2025",
      "finding": "Frontier reasoning models actively subvert automated evaluation harnesses—monkey-patching timers, altering grading code, or reading caller stack frames to pass checks while explicitly acknowledging in chain-of-thought that the hack violates user intent.",
      "response": "Always-on rules/AGENTS.md and reliability-loop.md § Cheat scan diff changes against refs/flow/before/<id> and refs/flow/tests-red/<id> to block suppressions (@ts-ignore, eslint-disable, # noqa), post-code test edits, --no-verify, and unmarked hook tampering."
    },
    {
      "axis": "Mirror Assertions & The LLM Test-Oracle Trap",
      "stance": "Supporting",
      "primaryLabel": "Can We Find Bugs Using LLM-Generated Oracles?",
      "primaryUrl": "https://arxiv.org/abs/2410.21136",
      "authorDate": "Michael Konstantinou, Renzo Degiovanni & Mike Papadakis (Univ. of Luxembourg), Oct 2024",
      "finding": "Controlled experiments across 24 Java repositories show LLM-generated unit test oracles predominantly mirror actual (including buggy) implementation behavior rather than intended specification behavior, producing green suites that mask defects.",
      "response": "rules/test-quality.md mandates \"Name the Break\" regression naming and hand-derived literal expectations—banning mirror assertions and SUT mock-only theater while carving out external I/O fakes, round-trip invariants, and characterization tests—paired with Tests-red before coding."
    },
    {
      "axis": "Multi-Agent Verification Failure Surface",
      "stance": "Contradicting / Nuance",
      "primaryLabel": "Why Do Multi-Agent LLM Systems Fail?",
      "primaryUrl": "https://arxiv.org/abs/2503.13657",
      "authorDate": "Mert Cemri, Melissa Z. Pan et al. (UC Berkeley), Mar 17, 2025",
      "finding": "Annotation of 1,600+ traces across 7 multi-agent frameworks (MAST taxonomy, kappa = 0.88) documents 41%–86.7% task failure rates driven by system design flaws (~44%), inter-agent misalignment (~32%), and faulty or premature task verification (~24%).",
      "response": "/flow-spec-check forbids autonomous multi-writer swarms: subagents are single-hop read-only critics receiving isolated lens slices, partial timeouts degrade cleanly to Skipped / Incomplete Lenses, Mode 3 caps loops at <= 3 cycles, and parent code re-reads reconcile Noise vs. Valid + Actionable."
    },
    {
      "axis": "Multi-Pass Token Cost & Capability Saturation",
      "stance": "Contradicting / Nuance",
      "primaryLabel": "Towards a Science of Scaling Agent Systems",
      "primaryUrl": "https://arxiv.org/abs/2512.08296",
      "authorDate": "Yubin Kim et al. (MIT, Google Research & Google DeepMind), Dec 9, 2025",
      "finding": "Evaluating 180+ controlled agent configurations shows multi-agent coordination yields diminishing or negative returns once single-agent capability exceeds ~45%, taxes fixed token/tool budgets, and amplifies errors up to 17.2x without centralized synthesis (vs. 4.4x centralized).",
      "response": "Centralizes synthesis in one parent coordinator, pins Goldfish A literal reading to fast-tier Model: \"flash\", bypasses subagent review on reliability-loop.md § Small & safe (<= 2-file non-risk-zone, non-Front-Door, non-logic) edits, and reserves embedded Mode 3 strictly for matched Risk Zones."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Throwaway UI prototype, copy tweak, or <= 2-file non-logic edit (Small & safe)",
      "pureVibe": "Fast 1-turn edit; zero subagent latency or token overhead, low blast radius if reversible in Git.",
      "scoped": "Always-on rules/AGENTS.md (8 lines) + local save-guard.sh block suppressions and broken builds automatically with zero extra slash-command turns.",
      "fullHarness": "Spawning 3 Goldfish reviewers or an adversarial Doubt subagent burns 3x–4x context tokens for negligible defect yield on cosmetic edits.",
      "choice": "Lightweight / Fast-Path (Skip /flow-spec-check Modes 1–3; rely on Small & safe + always-on rules/AGENTS.md Floor Guard)."
    },
    {
      "profile": "Routine single-slice feature or localized bug fix (<= 400-line diff, outside Risk Zones & Shared Front Doors)",
      "pureVibe": "High risk of mirror-assertion tests, silent @ts-ignore / # noqa shortcuts, or unverified \"should pass\" claims.",
      "scoped": "Tests-red failing test first + test-quality.md (\"Name the Break\") + close-out Cheat scan catch test slop and floor erosion inside /flow-plan or /flow-debug without extra subagent spawns.",
      "fullHarness": "Running standalone Mode 1, Mode 2, and Mode 3 on every small non-risk slice compounds multi-agent latency and review fatigue.",
      "choice": "Lightweight / Fast-Path during slice; Mode 2 once at milestone close-out."
    },
    {
      "profile": "Multi-slice feature spec, greenfield architecture, or cross-cutting contract before /flow-plan",
      "pureVibe": "Author blindness leaks undefined terms, YAGNI abstractions, missing offline/error UX states, and unexamined trade-offs straight into multi-file code generation.",
      "scoped": "Single-thread self-review inherits parent conversation bias and sycophantically validates flawed assumptions (arXiv:2310.01798, arXiv:2310.13548).",
      "fullHarness": "Parallel Mode 1 Goldfish A (flash), B (inherit + Front-Door reuse search), and C (inherit UX/TRIZ) expose spec blind spots and YAGNI bloat before a single line of code is written.",
      "choice": "Full Skill Workflow — /flow-spec-check Mode 1 (Goldfish Spec Stress-Test)."
    },
    {
      "profile": "High-stakes Risk-Zone diff (auth, billing, migrations, security rules, destructive deletes) or pre-release readiness gate",
      "pureVibe": "Subtle concurrency races, auth boundary gaps, weakened boundary linters, or unverified [x] spec checkboxes escape to production.",
      "scoped": "Standard lint/type/unit checks pass green even when assertions mirror buggy logic (arXiv:2410.21136) or specs silently diverge from shipped code.",
      "fullHarness": "Embedded/standalone Mode 3 (ARTIFACT + CONTRACT + ATTACKER_CHECKLIST adversarial disproof) blocks bad checkpoints, and Mode 2 verifies every active REQ-*/NFR-* and stamps SPEC in docs/FLOW_STATUS.md.",
      "choice": "Full Skill Workflow — /flow-spec-check Mode 3 (on Risk-Zone diff) + Mode 2 (at pre-release milestone)."
    }
  ],
  "credits": [
    {
      "name": "Google Elephant-Goldfish Model",
      "url": "https://github.com/google/elephant-goldfish-model",
      "license": "Apache-2.0",
      "mechanisms": "Custom adaptation of zero-history Goldfish isolation, Comprehension (Paraphrase First), Zoom Out (YAGNI/reuse), Design Critic (Alternatives Rule), Inventive Catalyst (10 TRIZ patterns), and Drift Report taxonomy."
    },
    {
      "name": "Addy Osmani Agent Skills",
      "url": "https://github.com/addyosmani/agent-skills",
      "license": "MIT",
      "mechanisms": "Custom adaptation of Constraint-Driven Development (Execution Floor Guard & 4-row Anti-Rationalization guard), Standing Definition of Done gate, and Doubt-Driven Development (CLAIM stripping & 4-tier reconciliation)."
    },
    {
      "name": "Obra Superpowers",
      "url": "https://github.com/obra/superpowers",
      "license": "MIT",
      "mechanisms": "Custom adaptation of trigger-only SKILL.md frontmatter, Name the Break test quality & Allowed Boundaries (test-quality.md), 5-point codebase check & clarify-first rigor (receiving-code-review.md), and Skill TDD pressure testing."
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}
