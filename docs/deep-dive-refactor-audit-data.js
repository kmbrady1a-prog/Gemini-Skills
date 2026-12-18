// Static JSON dataset for Part 8 (refactor-audit) mounted via window.FlowDeepDiveKit.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "refactor-audit",
  "mdHref": "./deep-dive-refactor-audit.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_REFACTOR_AUDIT_MD",
  "hero": {
    "eyebrow": "Part 8 \u00b7 Harden",
    "title": "17-Lens Architectural Health & Debt Burn-Down",
    "lead": "How /flow-refactor-audit pairs an ultra-lean 3-layer rule engine (9-line always-on AGENTS.md + 4 model_decision rules) with 3 audit modes, 17 orthogonal inspection lenses + stack overlays, 4 parallel Specialist A-D scanners, Scoped Ratchet adoption, and pre-refactor-* restore tags to burn down structural debt without silent regressions.",
    "problemTitle": "Why unguarded AI cleanup rewrites break working apps",
    "problemIntro": "Multi-session vibe coding accumulates duplicated Front Doors, overlapping boolean flags, and client-vs-server security drift—yet blind LLM refactoring introduces 6.6-7.4% behavioral regressions and cosmetic churn unless gated by read-only evidence, characterization tests, and reversible Git restore points.",
    "cards": [
      {
        "title": "3-Layer Rule Engine & 7 Shared Buckets",
        "body": "rules/AGENTS.md (9 lines, zero YAML) locks Laws 1-5 across every session while 4 model_decision rules load on demand for 7 Shared-Code Buckets, SQL/NoSQL/File storage parity, atomic UI snapshots + dev-only DebugScreenId, and Day-0 Slice #0."
      },
      {
        "title": "17-Lens Parallel Specialist A-D Triage",
        "body": "Anchors first in CLI diagnostics (git status, >400 LOC scan, static analyzer, mechanical map check) then slices universal-core-lenses.md + Flutter/Android or Web/Firestore overlays across Specialists A/C (inherit) and B/D (flash)."
      },
      {
        "title": "Two-Gate Approval, pre-refactor-* & REF Stamp",
        "body": "Steps 0-2 stay 100% read-only through refactor_audit_report.md and scope selection. Post-Approve Step 3 tags pre-refactor-YYYYMMDD, delegates firestore.rules to firestore-rules-author, runs Phase 1 characterization tests before Phase 2 splits, and stamps REF in docs/FLOW_STATUS.md."
      }
    ]
  },
  "switcher": {
    "heading": "Domain Mechanics: Rule Layers, Audit Modes, Scoped Ratchet & Restore Gates",
    "intro": "Inspect the exact 3-layer rule hierarchy, Specialist A-D dispatch scaling, brownfield Scoped Ratchet boundary config, and post-approval restore-tag lifecycle powering /flow-refactor-audit.",
    "tabs": [
      {
        "tabLabel": "AGENTS.md + 4 Rules",
        "tool": "plugins/flow-refactor-audit/rules/ (Layer 1 Always-On + 4 model_decision Topic Rules)",
        "code": "# Layer 1 Always-On SSOT (rules/AGENTS.md, 9 lines, zero YAML, defers to GEMINI.md):\n1. Law 1 - One Front Door & Reuse (Rule of Two + docs/PROJECT_MAP.md registration)\n2. Law 2 - Explicit State (sealed class / enum / TS status union past 2-state toggles)\n3. Law 3 - Async Safety & Observability (RequestGuard, AbortController, no empty catch)\n4. Law 4 - Data & Multi-Layer Security Parity (server/DB auth, firestore-rules-author)\n5. Law 5 - Modularity & Behavior Preservation (<400-500 LOC splits + characterization tests)\n\n# Layer 2 On-Demand model_decision Rules (4 topic files):\n- shared-code-buckets.md   -> 7 Buckets + Consult->Reuse->Register + Scoped Ratchet\n- storage-data-integrity.md -> SQL ACID/RLS, NoSQL writeBatch/runTransaction, atomic files\n- ui-screens-and-debug-ids.md -> Atomic snapshots, 60fps build() hygiene, red DebugScreenId\n- day-0-greenfield.md      -> Slice #0 (1-8 Universal Core + 9-11 UI Apps, SCR-001 cap)",
        "catches": "Prevents per-turn token bloat while keeping core architectural invariants always active and loading heavy storage, UI, bucket, and Day-0 checklists strictly when relevant.",
        "blindSpot": "Always-on prose Laws and model_decision rules are probabilistic until reinforced by Step 1 diagnostics, Scoped Ratchet AST bans, and Step 4 test gates."
      },
      {
        "tabLabel": "3 Modes & A-D Dispatch",
        "tool": "SKILL.md Steps 0-1 (3 Audit Modes + Scaled Parallel Specialist A-D Topology)",
        "code": "# Mode Selection (Step 0):\nMode 1: Module Lock-In  -> 1 newly prototyped feature / SCR-xxx / 1-3 file diff (~5 min)\nMode 2: Pit-Stop Audit  -> Last ~5-15 commits (or since audit-history.md) + shared deps\nMode 3: Deep Overhaul   -> Full codebase sweep (screens, repos, functions, rules, release)\n\n# Subagent Scaling & Model Pinning (Step 1):\n- Specialist A (Lenses 1, 2, 11-UI, 12)     -> Model: \"inherit\" (UI state, async, 60fps)\n- Specialist B (Lenses 4, 7, 8, 13, 17)     -> Model: \"flash\"   (7 buckets, barrels, Ratchet)\n- Specialist C (Lenses 3, 5, 9, 11-DB)      -> Model: \"inherit\" (SQL/NoSQL, rules, billing)\n- Specialist D (Lenses 6, 10, 14, 15, 16)   -> Model: \"flash\"   (AX map check, tests, ops)\n\n# Scaling: M3/broad M2 = 4 parallel | <=5 single-layer M2 = 2 (A+C / B+D) | M1 = direct/1",
        "catches": "Prevents micro UI/async defects from drowning under macro architecture findings and avoids 4x token waste on small single-layer or 1-3 file diffs.",
        "blindSpot": "Partial subagent timeouts leave coverage gaps disclosed in Section 6 (Skipped / Incomplete Lenses); total subagent failure halts rather than guessing fixes."
      },
      {
        "tabLabel": "Scoped Ratchet",
        "tool": "Brownfield Boundary Enforcement (shared-code-buckets.md & Specialist B Lens 7)",
        "code": "// ESLint Scoped Ratchet: 0 errors on new/refactored slices without breaking legacy CI\n{\n  \"overrides\": [\n    {\n      \"files\": [\"src/features/billing/**\", \"src/shared/**\"],\n      \"rules\": {\n        \"no-restricted-imports\": [\"error\", { \"patterns\": [\"firebase/firestore\"] }],\n        \"no-restricted-globals\": [\"error\", \"fetch\"]\n      }\n    }\n  ]\n}\n// Python Ruff: [tool.ruff.lint.per-file-ignores] + TID251\n// Kotlin Detekt: ForbiddenImport + detekt-baseline.xml\n// Dart / Flutter: flutter_test dependency-import check on migrated libraries",
        "catches": "Stops net-new UI files from importing firebase/firestore or calling raw fetch directly while allowing legacy screens to burn down incrementally.",
        "blindSpot": "AST import rules cannot inspect inline domain math or hardcoded #hex literals; legacy files outside overrides stay exempt until touched or migrated."
      },
      {
        "tabLabel": "Restore Tag & REF Stamp",
        "tool": "SKILL.md Steps 2-4 (Two-Gate Approval, pre-refactor-YYYYMMDD, audit-history & FLOW_STATUS)",
        "code": "# Step 2: Write refactor_audit_report.md (7 sections, 100% read-only)\n#   ask_question -> Full Phased Refactor | P0/P1 Only | Audit Report Only | More to discuss\n# Step 3: implementation_plan.md (shared_core -> app; Phase 1 Tests/P0-P1 -> Phase 2 Splits)\n#   Neutral Gate: [\"Approve\", \"More to discuss\"] (firestore.rules -> firestore-rules-author)\n\n# Post-Approve ONLY, before editing source files:\ngit tag -a pre-refactor-20261218 -m \"Restore point before flow-refactor-audit execution\"\n# (Same-day collision -> pre-refactor-20261218-1430 or -2; warn/confirm on dirty/non-Git)\n\n# Step 4: Sub-phase green gate (0 analyzer warnings + passing tests) -> sync PROJECT_MAP.md\n#   -> append docs/audit-history.md -> stamp REF in docs/FLOW_STATUS.md (Modes 2-3):\n#      0 open P0/P1 = reset slicesSincePass & clear pit-stop snooze | open P0/P1 = Failed",
        "catches": "Eliminates unapproved edits, provides instant rollback if Phase 2 splits regress, preserves accepted trade-offs in docs/audit-history.md, and tracks Pit-Stop staleness.",
        "blindSpot": "Non-Git workspaces lack tag rollback (requiring explicit user confirmation), and Mode 1 targeted-only runs never clear a stale Modes 2-3 REF readiness gate."
      }
    ],
    "callouts": [
      {
        "title": "Deterministic Map Freshness & Multi-Package Sequencing",
        "body": "Specialist D runs and quotes the project's mechanical map check first (falling back to hand-checking docs/PROJECT_MAP.md + docs/maps/*.md case-exactly only when no check exists, while flagging the missing check). Multi-package workspaces (e.g. log_core + FitLog + BiteLog) scan shared core alongside consuming apps and always execute shared_core -> apps."
      },
      {
        "title": "Honest Severity & Non-Speculative Refactoring Discipline",
        "body": "An oversized >400 LOC file with no active bug is strictly classified as Improvement Opportunity—never inflated to Confirmed Defect. Every remediation card must answer \"What existing behavior could this break, and how will we verify it hasn't?\" and require Phase 1 characterization tests before structural splits."
      }
    ]
  },
  "architecture": {
    "heading": "Stack Overlays, Specialist Topology & Readiness Lifecycle",
    "intro": "How Layer 1 Universal Core lenses pair with auto-detected Flutter/Android and Web/Firestore overlays while Step 2-4 gates keep execution reversible.",
    "columns": [
      {
        "title": "Layer 1 Universal Core + Auto-Detected Stack Overlays",
        "items": [
          {
            "lead": "Universal Core (17 Lenses)",
            "detail": "Always loaded via universal-core-lenses.md across any language and Relational SQL, Document/NoSQL, or Local File storage."
          },
          {
            "lead": "Flutter / Android Overlay",
            "detail": "Auto-loaded on pubspec.yaml / android/: Dart 3 sealed class unions, RequestGuard, showDialog double-pops, SafeDatabaseOpener, draft_items, ContentProvider watermarks, Wear OS ForegroundService, R8 ProGuard."
          },
          {
            "lead": "Web / Firestore Overlay",
            "detail": "Auto-loaded on package.json / firebase.json / firestore.rules: useState boolean clusters, onSnapshot cleanup, AbortController, writeBatch vs. runTransaction, Cloud Function auth bypasses, unbounded read-billing queries, VITE_* secret leaks."
          },
          {
            "lead": "Setup Prerequisites",
            "detail": "Git (diffs & pre-refactor-* tags), static analyzer + fast test runner (0-warning gate), mechanical map check, and firestore-rules-author for any Firestore rules edits."
          }
        ],
        "note": "Multi-package repos inspect shared core packages together with consuming apps and execute fixes shared_core -> apps."
      },
      {
        "title": "Decision Memory, Readiness Stamp & Session Hygiene",
        "items": [
          {
            "lead": "Audit Report & Scope Gate",
            "detail": "7-section refactor_audit_report.md + 4 scope choices (Full Phased Refactor, P0/P1 Only, Audit Report Only, More to discuss quiet pause)."
          },
          {
            "lead": "Plan Mode & Restore Tag",
            "detail": "Follows flow-research-resolve/rules/AGENTS.md (4-Point Check, neutral Approve/More to discuss) before creating pre-refactor-YYYYMMDD."
          },
          {
            "lead": "docs/audit-history.md",
            "detail": "Records date, mode, pre-refactor tag, resolved REF-xxx IDs, and Previously Accepted Trade-Offs so future sweeps do not re-nag intentional deferrals."
          },
          {
            "lead": "docs/FLOW_STATUS.md (REF)",
            "detail": "Modes 2-3 stamp REF (MilestoneTracked): 0 open P0/P1 resets slicesSincePass & clears pit-stop snooze; open P0/P1 (incl. Audit Report Only) stamps Failed; slicesSincePass >= 4 marks Stale."
          }
        ],
        "note": "Between Phase 1 and Phase 2, SKILL.md recommends /compact (keeping pre-refactor tag, Phase 1 verified files, and Phase 2 steps) or a fresh chat pointing at implementation_plan.md."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Enforcement Matrix Across /flow-refactor-audit",
    "intro": "Filter across Hard Mechanical checks, Human / Zero-History Gates, and Probabilistic Prompt guardrails to inspect where refactoring safety is guaranteed—and where boundaries remain.",
    "rows": [
      {
        "mechanism": "Baseline Diagnostics & Map Freshness Check",
        "owner": "SKILL.md Step 1, Specialist D & mechanical-checks.md",
        "tier": "Hard Mechanical",
        "stage": "Step 1 Audit",
        "howEnforced": "Runs git status, >400 LOC scan, static analyzer (0 warnings), baseline tests, and case-exact PROJECT_MAP.md checks before reporting.",
        "failureBoundary": "Unwatched directories or ignored patterns skip map checks; projects without an automated map check fall back to manual verification with a flagged gap."
      },
      {
        "mechanism": "Scoped Ratchet Boundary Gates",
        "owner": "shared-code-buckets.md, day-0-greenfield.md & Specialist B",
        "tier": "Hard Mechanical",
        "stage": "Phase 2 Refactor",
        "howEnforced": "Applies no-restricted-imports/globals, Ruff TID251, Detekt ForbiddenImport, or unit-test boundary checks incrementally via overrides/baselines on touched modules.",
        "failureBoundary": "AST import rules catch bypassed Front Doors, not inline domain math or #hex literals; bypassed if lint configs are edited or --no-verify is used."
      },
      {
        "mechanism": "Characterization Test + 0-Warning Sub-Phase Gate",
        "owner": "SKILL.md Steps 3-4 & Law 5",
        "tier": "Hard Mechanical",
        "stage": "Step 4 Execution",
        "howEnforced": "Requires characterization tests before splitting fragile logic and a green analyzer (0 warnings) + passing test run after every sub-phase before advancing.",
        "failureBoundary": "Test gates verify only asserted behaviors; under-specified characterization tests can miss undocumented UI side effects or timing behaviors."
      },
      {
        "mechanism": "Post-Approval pre-refactor-YYYYMMDD Restore Tag",
        "owner": "SKILL.md Step 3 & REQ-06",
        "tier": "Hard Mechanical",
        "stage": "Pre-Edit Gate",
        "howEnforced": "Creates an annotated Git tag per affected repo (-HHMM/-2 on collisions) strictly after Approve and before source edits; preserved across checkpoints.",
        "failureBoundary": "Non-Git workspaces or uncommitted dirty trees require explicit user confirmation and lose tag-level rollback unless stashed or committed first."
      },
      {
        "mechanism": "Step 2 Scope Gate & Step 3 Neutral Plan Approval Gate",
        "owner": "SKILL.md Steps 2-3 & flow-research-resolve/rules/AGENTS.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Steps 2-3",
        "howEnforced": "Blocks planning and all file mutations behind ask_question scope selection, implementation_plan.md, and neutral Approve / More to discuss prompts.",
        "failureBoundary": "Relies on the user actually inspecting REF-xxx evidence and remediation cards rather than rubber-stamping Approve on large diffs."
      },
      {
        "mechanism": "firestore-rules-author Delegation Mandate",
        "owner": "Law 4, SKILL.md Step 3 & storage-data-integrity.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Step 3 / Step 4",
        "howEnforced": "Strictly delegates all firestore.rules edits to the specialized firestore-rules-author subagent and halts if unavailable in the environment.",
        "failureBoundary": "Cannot verify live Firebase production behavior alone without local @firebase/rules-unit-testing emulator tests or Cloud Function parity checks."
      },
      {
        "mechanism": "Always-On Laws 1-5 & 4 model_decision Topic Rules",
        "owner": "rules/AGENTS.md & rules/*.md",
        "tier": "Probabilistic Prompt",
        "stage": "All Sessions / Step 1",
        "howEnforced": "Shapes daily coding (One Front Door, explicit state unions, async safety, storage parity, DebugScreenId) and guides 4-specialist LLM inspection.",
        "failureBoundary": "Probabilistic prompt adherence degrades over long conversations without deterministic Step 1 diagnostics, Step 4 test gates, and Scoped Ratchets."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Scoped Ratchet",
      "context": "A legacy React + Firebase app has 34 existing screens importing firebase/firestore directly while a team runs /flow-refactor-audit Mode 2 after adding BillingPage.",
      "attemptTitle": "Raw Attempt (Global Day-1 AST Ban)",
      "attemptCode": "// .eslintrc.json applied globally:\n\"rules\": {\n  \"no-restricted-imports\": [\"error\", { \"patterns\": [\"firebase/firestore\"] }]\n}\n# CI fails immediately with 34 legacy errors across untouched screens\n# -> Team reverts rule or sprinkles eslint-disable-next-line",
      "attemptFoot": "Big-bang global lint rules halt delivery on brownfield repos and cause alert fatigue.",
      "blockTitle": "Phase 2 Scoped Ratchet Adoption (Specialist B)",
      "blockOutput": "// ESLint overrides lock new/refactored slices at 0 errors:\n\"overrides\": [{\n  \"files\": [\"src/features/billing/**\", \"src/shared/**\"],\n  \"rules\": { \"no-restricted-imports\": [\"error\", { \"patterns\": [\"firebase/firestore\"] }] }\n}]\n# Legacy screens logged in docs/audit-history.md and ratcheted down as touched.",
      "blockFoot": "Protects new and refactored modules mechanically without blocking brownfield CI."
    },
    {
      "label": "Trace 2: Dart State & Dialog",
      "context": "A Flutter screen (SCR-004) holds _isLoading, _isSaving, and _hasError booleans, runs an unawaited key loader in initState(), and pops an imperative showDialog spinner in both try and catch.",
      "attemptTitle": "Raw Defect (Competing Bools + Double-Pop)",
      "attemptCode": "bool _isLoading = false, _isSaving = false, _hasError = false;\nvoid initState() { super.initState(); _loadApiKey(); } // unawaited!\nshowDialog(context: ctx, ...);\ntry { await save(); Navigator.pop(ctx); }\ncatch (e) { Navigator.pop(ctx); } // Double-pops SCR-004 if post-save throws!",
      "attemptFoot": "Races before key loads, shows overlapping banners, and pops the host route off the stack.",
      "blockTitle": "Specialist A Fix (Dart 3 sealed class + RequestGuard)",
      "blockOutput": "sealed class BillingState { const BillingState(); }\n// Loading | Ready | Saving | Error -> declarative spinner from state\n// Await secure key readiness + RequestGuard monotonic token\n// Verified lines cited in REF-001 (Confirmed Defect, P0).",
      "blockFoot": "Eliminates impossible flag combinations, double-pops, and stale-response overwrites."
    },
    {
      "label": "Trace 3: Rules Bypass & SMS",
      "context": "A Web + Firebase app locks client writes in firestore.rules, but an onCall Cloud Function sends Twilio SMS reminders without checking caller roles or passing an idempotency key.",
      "attemptTitle": "Raw Vulnerability (Server Bypass + Duplicate Retries)",
      "attemptCode": "export const sendReminder = onCall(async (req) => {\n  // Missing req.auth / role check (Admin SDK bypasses firestore.rules!)\n  await twilio.messages.create({ to: req.data.phone, body: req.data.msg });\n}); // Network retry sends duplicate SMS charges",
      "attemptFoot": "Any authenticated user can trigger privileged SMS sends and retries double-send texts.",
      "blockTitle": "Specialist C + firestore-rules-author Remediation",
      "blockOutput": "1. Verify req.auth + authoritative caller role server-side (parity with rules)\n2. Delegate any firestore.rules updates strictly to firestore-rules-author\n3. Enforce idempotency key + commsLog correlation record\n4. Verify with @firebase/rules-unit-testing emulator tests",
      "blockFoot": "Closes client/server auth drift and prevents duplicate outbound messages on retries."
    },
    {
      "label": "Trace 4: Unguarded Split",
      "context": "A 620-line OrderCalculator.ts handles legacy tax rounding and shipping discounts with zero unit tests; an agent proposes rewriting it from scratch into three new classes.",
      "attemptTitle": "Raw Attempt (Speculative Rewrite Without Tests or Tag)",
      "attemptCode": "// Blindly rewrite 620-line OrderCalculator.ts in 1 pass\n// No characterization tests, no pre-refactor Git tag\n// Silently alters legacy rounding edge cases on schemaless orders\n// (6.6-7.4% behavioral regression hazard in empirical studies)",
      "attemptFoot": "High risk of silent semantic breakage with no deterministic baseline or instant rollback tag.",
      "blockTitle": "Mandatory Safeguards 2-3 + pre-refactor-* Two-Phase Gate",
      "blockOutput": "1. >400 LOC alone classified honestly as Improvement Opportunity (no style rewrites)\n2. Post-Approve Step 3: git tag -a pre-refactor-20261218\n3. Phase 1: Freeze OrderCalculator outputs with characterization tests\n4. Phase 2: Split behind 0-warning analyzer + passing test gate (shared_core -> app)",
      "blockFoot": "Preserves legacy behavior under characterization tests and keeps rollback one Git tag away."
    }
  ],
  "evidenceRows": [
    {
      "topic": "AI-Induced Code Clones & Refactoring Collapse",
      "stance": "Supporting",
      "primaryUrl": "https://www.gitclear.com/ai_assistant_code_quality_2025_research",
      "primaryLabel": "AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones",
      "authorDate": "Bill Harding & Matthew Kloster, GitClear (Jan 2025)",
      "finding": "Analyzing 211 million non-autogenerated changed lines (2020-2024) across enterprise and Big Tech repos showed refactored \"moved\" lines fell from ~24-25% (2021) to 9.5% (2024) while copy-pasted lines rose from 8.3% to 12.3%\u2014overtaking moved code for the first time alongside a 4x surge in duplicated code blocks.",
      "response": "Pairs always-on Law 1 (One Front Door & Reuse + Rule of Two across shared-code-buckets.md's 7 buckets) with /flow-refactor-audit Mode 1 (Module Lock-In) and Mode 2 (Pit-Stop every ~4-5 features) so Specialist B (Lenses 4, 7, 17) catches bypassed Front Doors and duplicated plumbing before clones ossify."
    },
    {
      "topic": "Sliced Context & Multi-Perspective Defect Review",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2505.17928",
      "primaryLabel": "Towards Practical Defect-Focused Automated Code Review",
      "authorDate": "Junyi Lu et al., ISCAS & Kuaishou / ICML 2025 (May 2025)",
      "finding": "On industrial C++ merge requests linked to historical high-severity faults, pairing targeted variable-lifecycle context slicing with a multi-role review/validation pipeline and priority filtering doubled Key Bug Inclusion (2x over standard single-pass LLMs, up to 10x over prior baselines) while proving oversized context distracts reviewers and lowers defect recall.",
      "response": "Step 1 avoids dumping all 17 lenses into one mega-prompt: it slices universal-core-lenses.md (+ active Flutter/Android or Web/Firestore overlay) across Specialists A-D so micro UI state/async races (Specialist A) are never drowned out by macro drift (Specialist B) or DB/security checks (Specialist C), requiring exact file:///...#Lxx-Lyy evidence."
    },
    {
      "topic": "Incremental Lint Ratcheting vs. Big-Bang Rewrites",
      "stance": "Supporting",
      "primaryUrl": "https://www.notion.com/blog/how-we-evolved-our-code-notions-ratcheting-system-using-custom-eslint-rules",
      "primaryLabel": "How we evolve code: Notion's \"ratcheting\" system using custom ESLint rules",
      "authorDate": "Ankit Sardesai & Jake Teton-Landis, Notion Engineering (Mar 2025)",
      "finding": "Turning new architectural AST rules into global errors on brownfield codebases causes risky big-bang rewrite branches, while demoting them to warnings breeds alert fatigue; freezing per-file legacy baselines (eslint-seatbelt), failing CI strictly on net-new violations, and auto-ratcheting counts downward on edits safely burns down debt incrementally.",
      "response": "Specialist B (Lens 7) and shared-code-buckets.md / day-0-greenfield.md explicitly forbid Day-1 breaking global bans on brownfield repos\u2014mandating Phase 2 Scoped Ratchet boundary adoption (no-restricted-imports/globals, TID251, ForbiddenImport, or unit-test fallback) plus docs/audit-history.md Decision Memory for accepted legacy deferrals."
    },
    {
      "topic": "Silent Behavioral Regressions in Unguarded LLM Refactoring",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2411.04444",
      "primaryLabel": "An Empirical Study on the Potential of LLMs in Automated Software Refactoring",
      "authorDate": "Bo Liu, Yanjie Jiang, Yuxia Zhang, Nan Niu, Guangjie Li & Hui Liu (Nov 2024)",
      "finding": "Evaluated across 180 real-world refactorings from 20 projects, 7.4% of ChatGPT (13/176) and 6.6% of Gemini (9/137) refactoring solutions were behaviorally unsafe\u2014silently altering external program semantics or breaking syntax when applied directly without deterministic validation.",
      "response": "Treats raw LLM refactoring as a regression hazard: /flow-refactor-audit stays 100% read-only through Step 2, tags an annotated pre-refactor-YYYYMMDD Git restore point post-approval, mandates Phase 1 characterization tests before Phase 2 structural splits (Law 5), and halts with rollback guidance if any sub-phase fails its 0-warning analyzer + test gate."
    },
    {
      "topic": "Specialist-Agent Redundancy Without Execution Grounding",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2511.16708",
      "primaryLabel": "Do Specialist Agents Help Code Verifiers? An Execution-Grounded Re-Evaluation of Multi-Agent Code Verification",
      "authorDate": "Shreshth Rajan, Harvard University (Nov 2025)",
      "finding": "Across 164 HumanEvalFix pairs and 450 SWE-bench Verified patches, splitting a single LLM judge into 4 role-prompted specialists (correctness, security, performance, style) yielded no accuracy lift over a single judge\u2014adding only 0.030 bits of unique information (vs. 0.268 bits if independent) while multiplying token cost.",
      "response": "Avoids naive persona duplication and blind 4x fan-out: Step 1 anchors every audit in deterministic CLI execution first (static analyzer, baseline tests, >400 LOC scan, mechanical map check), assigns orthogonal artifact slices rather than generic personas, scales down to 1 agent/direct on 1-3 file Mode 1 and 2 agents on <= 5 file Mode 2, and pins Specialists B & D to flash."
    },
    {
      "topic": "Shallow Aesthetic Agent Churn vs. Deep Structural Debt",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2511.04824",
      "primaryLabel": "Agentic Refactoring: An Empirical Study of AI Coding Agents",
      "authorDate": "Kosei Horikawa, Hao Li, Yutaro Kashiwa, Bram Adams, Hajimu Iida & Ahmed E. Hassan, NAIST & Queen's University (Nov 2025)",
      "finding": "Auditing tens of thousands of real-world commits by OpenAI Codex, Claude Code, and Cursor showed agents explicitly target refactoring in 26.1% of commits, yet overwhelmingly churn low-level cosmetic edits (Rename Variable, Change Variable Type) that yield minimal design-smell reduction and fail to resolve cross-module architectural debt.",
      "response": "Counteracts cosmetic churn via Mandatory Safeguard 3 and Law 5: bans style-only speculative rewrites, classifies oversized files alone honestly as Improvement Opportunity (never inflated to Confirmed Defect), enforces a human Step 2 Scope Gate (Full / P0-P1 Only / Audit Report Only / More to discuss), and sequences approved Phase 2 refactors shared_core -> app."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Throwaway < 1-day prototype, hack-day UI spike, or one-off migration script (< 300 LOC, zero persistent user data or second session)",
      "pureVibe": "Fastest path; zero read-only report, restore-tag, or characterization-test overhead on disposable code.",
      "scoped": "Unnecessary ceremony when code will be discarded before a second feature lands.",
      "fullHarness": "Loses heavily; 4-specialist scanning, report review, and two-phase refactoring cost far more tokens and time than the prototype's total lifespan.",
      "choice": "Pure Vibe / Without Skill \u2014 skip /flow-refactor-audit entirely when the codebase has no maintenance horizon or production blast radius."
    },
    {
      "profile": "Single newly prototyped feature, SCR-xxx screen, or 1-3 file uncommitted diff right before starting the next slice",
      "pureVibe": "Fast today, but leaks ad-hoc #hex styles, overlapping isLoading/isSaving booleans, and Front-Door bypasses into subsequent slices.",
      "scoped": "Wins via Mode 1 (Module Lock-In): runs direct or 1-subagent inspection (~5 min) across changed files + immediate dependencies without 4-agent fan-out.",
      "fullHarness": "Overkill; dispatching 4 parallel codebase-wide subagents for a 2-file screen diff burns quota across untouched modules.",
      "choice": "Lightweight / Fast-Path (/flow-refactor-audit Mode 1: Module Lock-In) \u2014 lock in state unions and shared Front Doors locally before copy-paste drift spreads."
    },
    {
      "profile": "Periodic health check after ~4-5 feature slices (REF.slicesSincePass >= 4) or a focused <= 5-file single-layer design pivot",
      "pureVibe": "Accumulates cross-slice architectural drift, stale PROJECT_MAP.md paths, and subtle async double-tap/race bugs (\"Feature #6 collapse\").",
      "scoped": "Wins via Mode 2 (Pit-Stop Audit): scopes strictly to the last ~5-15 commits + shared Front Doors, scaling to 2 subagents (inherit A+C, flash B+D) on <= 5 single-layer files.",
      "fullHarness": "Full codebase Mode 3 Deep Overhaul re-audits stable untouched subsystems already cleared in docs/audit-history.md.",
      "choice": "Lightweight / Fast-Path (/flow-refactor-audit Mode 2: Pit-Stop Audit) \u2014 high defect/drift catch rate at fraction of full-repo token cost, resetting REF.slicesSincePass."
    },
    {
      "profile": "Legacy brownfield onboarding or pre-freeze risk triage when the team cannot afford code edits this sprint",
      "pureVibe": "Blind to latent P0 security/billing traps (unbounded Firestore reads, Cloud Functions bypassing firestore.rules, non-atomic multi-table writes).",
      "scoped": "Wins via Mode 2/3 -> Audit Report Only: executes 100% read-only Steps 0-2, logs accepted deferrals in docs/audit-history.md, and stamps honest REF status in docs/FLOW_STATUS.md with zero source edits.",
      "fullHarness": "Executing Phase 1 + Phase 2 code splits during a release freeze introduces unnecessary diff churn.",
      "choice": "Lightweight / Fast-Path (Audit Report Only Scope Option) \u2014 capture line-cited REF-xxx visibility and decision memory now, deferring code mutations safely."
    },
    {
      "profile": "Mature multi-package or production app after 15+ rapid AI commits, multi-layer SQL/Firestore + Cloud Functions, or pre-launch hardening",
      "pureVibe": "High probability of silent regressions, duplicate Twilio/payment retries, auth parity gaps, and dangerous unguarded AI \"cleanup\" rewrites.",
      "scoped": "Mode 1 or P0/P1-only skips Phase 2 Front-Door consolidation, state-union refactors, >400 LOC splits, and Scoped Ratchet mechanical boundaries.",
      "fullHarness": "Wins: 4 parallel Specialists (A/C inherit, B/D flash) surface micro + macro defects together, pre-refactor-YYYYMMDD + Phase 1 characterization tests protect behavior, and Phase 2 installs Scoped Ratchet guards.",
      "choice": "Full Skill Workflow (/flow-refactor-audit Mode 3 -> Full Two-Phase Refactor) \u2014 pays back full audit + characterization-test investment by preventing big-bang rewrite failure."
    }
  ],
  "credits": [
    {
      "name": "Addy Osmani Agent Skills",
      "license": "MIT",
      "mechanisms": "Codifying recurring review lessons into mechanical harness boundaries, multi-tier security/data parity checks, and anti-rationalization verification gates.",
      "url": "https://github.com/addyosmani/agent-skills"
    },
    {
      "name": "Obra Superpowers",
      "license": "MIT",
      "mechanisms": "Trigger-only SKILL.md frontmatter hygiene, \"Name the Break\" characterization/regression test discipline, and evidence-backed review rigor.",
      "url": "https://github.com/obra/superpowers"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}
