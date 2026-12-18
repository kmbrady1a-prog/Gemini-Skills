// Static JSON dataset for Part 6 (research-resolve) mounted via window.FlowDeepDiveKit.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "research-resolve",
  "mdHref": "./deep-dive-research-resolve.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_RESEARCH_RESOLVE_MD",
  "hero": {
    "eyebrow": "Part 6 \u00b7 Build",
    "title": "/flow-research-resolve: Read-Only Root-Cause Investigation & Safe Experiments",
    "lead": "How flow-research-resolve enforces the suite's always-on global Plan Approval Gate (rules/AGENTS.md), traces existing code read-only with file:line citations and Mermaid flows, arbitrates 2\u20133 concrete options, and isolates risky feasibility spikes behind off-index Choice C experiments.",
    "problemTitle": "Why causal diagnosis must stay decoupled from workspace edits",
    "problemIntro": "Jumping straight into edits on an unfamiliar feature or multi-file bug risks wrong-caller assumptions (~41% misalignment rate), silent legacy pattern cloning, and polluted worktrees.",
    "cards": [
      {
        "title": "Always-On Plan Gate & Small & Safe",
        "body": "plugins/flow-research-resolve/rules/AGENTS.md (15 lines, zero YAML) gates non-trivial edits behind implementation_plan.md, a 4-Point Foundation Check, 7 inline Risk Zones, and neutral Approve / More to discuss cards."
      },
      {
        "title": "Read-Only Trace-First & SDK Grounding",
        "body": "Steps 0\u20133 forbid source edits (NFR-01), route 1-hop via docs/PROJECT_MAP.md + sibling packages, verify SDK versions in manifests + search_web, and anchor every As-Is claim to file:///...#Lxx-Lyy links."
      },
      {
        "title": "Triple Wrap-Up & Choice C Off-Index Spikes",
        "body": "Converged sessions export docs/specs/<slug>-resolution.md (Choice A), implementation_plan.md (Choice B), or probe <= 3 attempts behind refs/flow/experiment/<id> before atomic reliability-loop.md \u00a7 Revert (Choice C)."
      }
    ]
  },
  "switcher": {
    "heading": "Domain Mechanics: Global Plan Gate, Live Board, Resolution Spec & Safe Spikes",
    "intro": "Inspect the four core artifacts and Git recipes governing plugins/flow-research-resolve/rules/AGENTS.md and SKILL.md Steps 0\u20134.",
    "tabs": [
      {
        "tabLabel": "rules/AGENTS.md",
        "tool": "plugins/flow-research-resolve/rules/AGENTS.md (Always-On Global Plan Gate)",
        "code": "# 15 lines, plain Markdown (zero YAML frontmatter) -> loaded in ALL workspaces\n1. Trigger: Non-trivial edits, refactors, migrations, /flow-plan, /plan, /grill-me\n   Skip ONLY: read-only, rerun checks, active skill limits, or Small & Safe:\n   <= 2 files + NO risk zone + NO Front Door + NO data/logic/state change\n   Inline 7 Risk Zones: auth/sessions, firestore.rules/storage, payments,\n     DB schema/migrations, secrets/.env/deploy, user-data deletion, email/SMS\n2. 4-Point Check: Front Doors & UI | States | Concurrency | Evolution & Security\n   (+ optional 1-line Intentional Prototype Shortcut; never Floor Guard/Security)\n3. Hard Stop: implementation_plan.md -> ask_question [\"Approve\", \"More to discuss\"]\n   Read-Only Plan Mode -> exit_plan_mode ARTIFACT-ONLY (no edits before Approve)",
        "catches": "Unapproved multi-file edits, silent Risk-Zone bypasses disguised as small fixes, and premature execution immediately after /flow-plan, /plan, or /grill-me.",
        "blindSpot": "Plain-Markdown prompt enforcement outside Antigravity Plan Mode depends on model compliance and mid-flow self-interruption if scope outgrows Small & Safe."
      },
      {
        "tabLabel": "board-template.md",
        "tool": "references/board-template.md (Live 6-Section research-resolution-board.md)",
        "code": "# Written to <appDataDir>/brain/<conversation-id>/research-resolution-board.md\n# (UserFacing: true, RequestFeedback: false) — or inline if Plan Mode blocks\n\n## 1. Investigation Goal & Symptom / Change Summary (Mode A | B | C)\n## 2. How It Works Right Now (\"As-Is\" Code Reality)\n      - Quoted-label Mermaid flowchart / sequenceDiagram / stateDiagram-v2\n      - Plain-language walkthrough + Key Touchpoints table (file:///...#Lxx-Lyy)\n## 3. Root Cause / Key Constraints & Callers Blast-Radius Check\n## 4. Candidate Solution Options (2-3 options; 1 (Recommended) with 1-line Why)\n## 5. Locked Resolution & 4-Point Foundation Check\n## 6. Open Questions & Follow-Up Traces",
        "catches": "Unanchored code speculation, raw snippet dumps that lose product thinkers, and UX/product bias (forces neutral presentation when no engineering winner exists).",
        "blindSpot": "Cited line numbers can drift if external tools edit workspace files mid-session unless refreshed during Step 3 follow-up traces."
      },
      {
        "tabLabel": "resolution-template.md",
        "tool": "references/resolution-template.md (Choice A Spec vs. Choice B Direct Plan)",
        "code": "# Choice A -> <workspace>/docs/specs/<slug>-resolution.md (8 Sections):\n1. Problem / Mode / Non-Goals        5. RES-01+ Acceptance & Verification\n2. As-Is Mermaid + file:line Cause   6. Rejected Alternatives Log\n3. To-Be Flow + shared_core -> app   7. Preserved Open Questions\n4. 4-Point Foundation & Reuse Check  8. Revision History\n# Next Steps: Run /flow-plan referencing @docs/specs/<slug>-resolution.md\n\n# Choice B -> <appDataDir>/brain/<conversation-id>/implementation_plan.md\n# Goal + 4-Point Check + shared_core -> app phases + characterization tests\n# -> Neutral Approve / More to discuss Gate -> PLAN-REQ-08 Next Steps",
        "catches": "Fresh-session /flow-plan re-exploration waste, local anti-pattern cloning in new sessions (preserved via Rejected Alternatives), and unsequenced shared_core edits.",
        "blindSpot": "Choice A writes a static specification snapshot; stale resolution specs must be re-verified if unrelated PRs land before /flow-plan starts."
      },
      {
        "tabLabel": "Choice C: Safe Spike",
        "tool": "SKILL.md Choice C + reliability-loop.md (\u00a7 Checkpoint & \u00a7 Revert)",
        "code": "# 1. Off-index snapshot (NEVER create a Git experiment branch):\nGIT_INDEX_FILE=<tmp> git read-tree HEAD && git add -A\ntree=$(GIT_INDEX_FILE=<tmp> git write-tree)\ncommit=$(git commit-tree $tree -p HEAD -m \"flow experiment\")\ngit update-ref refs/flow/experiment/<id> $commit\n\n# 2. Run <= 3 in-place spike attempts (halt immediately after 3 failures)\n# 3. Wrap-up (\"Save findings & undo experiment\"):\n#    - Write empirical findings to docs/specs/<slug>-resolution.md\n#    - Preview touched files, run git clean -f & git checkout <ref> -- <paths>\n#    - Delete refs/flow/experiment/<id>; rebuild cleanly via /flow-plan",
        "catches": "Half-baked spike branches cluttering git branch, unrecorded failed-experiment dead ends, and rough prototype code accidentally shipping without tests.",
        "blindSpot": "Off-index refs require an initialized Git repository; non-Git folders fall back to manual hunk-level undo without snapshot refs."
      }
    ],
    "callouts": [
      {
        "title": "Setup Prerequisites & Cross-Plugin Dependencies",
        "body": "Requires an active codebase workspace (Step 0 halts on empty folders and routes greenfield specs to /flow-discuss-design), Git for Choice C refs/flow/experiment/<id> snapshots, read-only search / research subagent + search_web for manifest-pinned SDK checks, and companion suite rules (flow-refactor-audit/rules/AGENTS.md for (Recommended) criteria and flow-spec-check/rules/reliability-loop.md for \u00a7 Checkpoint / \u00a7 Revert / Risk Zones)."
      },
      {
        "title": "Read-Only Plan Mode Parity & Quiet Pause",
        "body": "When Antigravity Read-Only Plan Mode blocks write_file, Steps 0\u20133 render the Board inline in chat so Plan Mode stays active. At Step 4 Choice B, rules/AGENTS.md calls exit_plan_mode with an ARTIFACT-ONLY directive solely to write implementation_plan.md and present [\"Approve\", \"More to discuss\"]. Choosing \"More to discuss\" triggers a quiet plain-chat pause (zero cards, zero edits) until the user replies."
      }
    ]
  },
  "architecture": {
    "heading": "Trace-First Pipeline, 3 Investigation Lenses & Interactive Questioning",
    "intro": "How Steps 0\u20134 sequence low-token registry discovery, version-verified read-only tracing, and adaptive ask_question cards before any workspace edit occurs.",
    "columns": [
      {
        "title": "Steps 0\u20131: Registry Lookup, 4-Layer Chain & 3 Lenses",
        "items": [
          {
            "lead": "Fast-Path Discovery (Step 0)",
            "detail": "Consults docs/PROJECT_MAP.md (SCR-001+, Shared Front Doors, Smart Doc Index) first, then GEMINI.md, docs/specs/, legacy DEBUG_SCREEN_ID_MAP.csv if present, and imported sibling packages (../log_core)."
          },
          {
            "lead": "/flow-debug Carve-Out",
            "detail": "Defers obvious, localized <= 2 production-file error messages, stack traces, build/lint failures, and failing tests to /flow-debug Anchor-First fast triage (SKILL.md line 13)."
          },
          {
            "lead": "4-Layer Read-Only Chain",
            "detail": "Traces Entry Point (SCR-xxx/route/CLI) -> State & Coordination (notifier/state union) -> Domain & Service Layer (Shared Front Doors) -> Data & External Boundary (SQLite/Firestore/REST/OS bridge)."
          },
          {
            "lead": "3 Investigation Lenses",
            "detail": "Mode A (Feature Change / Extension), Mode B (Complex / Multi-File Bug checking RequestGuard, AsyncSerialQueue, AbortController, listeners), and Mode C (Workflow / Bottleneck mapping)."
          },
          {
            "lead": "Source-Driven Version Check",
            "detail": "Reads exact versions in pubspec.yaml, package.json, pyproject.toml, or build.gradle* and pairs them with search_web before proposing version-sensitive SDK changes."
          }
        ],
        "note": "Turn 1 presents no substantive explanation until the end-to-end read-only trace (or read-only research subagent pass) completes."
      },
      {
        "title": "Steps 2\u20134: Board, ask_question Protocol & Triple Wrap-Up",
        "items": [
          {
            "lead": "No Verbatim Board Dumps",
            "detail": "Writes research-resolution-board.md (UserFacing: true, RequestFeedback: false) and summarizes findings + mirrored questions in chat above clickable cards."
          },
          {
            "lead": "Adaptive ask_question (1\u20134 Cards)",
            "detail": "Drops to 1 card when a foundational choice gates downstream options; uses is_multi_select: true where behaviors combine; omits numbering and manual \"Other\"."
          },
          {
            "lead": "(Recommended) Stewardship",
            "detail": "Applies (Recommended) + 1-sentence engineering Why only on clear architectural winners (Front-Door reuse, explicit state union, lower blast radius); stays neutral on UX/product choices."
          },
          {
            "lead": "4-Way Readiness Check (Step 3)",
            "detail": "Once options converge, offers Save resolution spec (Choice A), Generate implementation_plan.md (Choice B), Try it safely first (Choice C), or More to discuss."
          },
          {
            "lead": "Harmonized Handoffs (Step 4)",
            "detail": "Choice A hands off to /flow-plan (@docs/specs/<slug>-resolution.md) + /compact tip; Choice B follows PLAN-REQ-08 Next Steps (/flow-qa, /flow-spec-check Mode 2, /flow-plan) post-Approve."
          }
        ],
        "note": "Choice C never merges rough experiment code directly; winning spikes are rebuilt cleanly via /flow-plan with acceptance tests first."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Enforcement Matrix Across /flow-research-resolve",
    "intro": "Filter across Hard Mechanical, Human / Zero-History Gate, and Probabilistic Prompt controls to inspect exact enforcement mechanisms and bypass limits.",
    "rows": [
      {
        "mechanism": "Read-Only Steps 0\u20133 Boundary",
        "owner": "SKILL.md (NFR-01)",
        "tier": "Probabilistic Prompt",
        "stage": "Investigation & Discussion",
        "howEnforced": "Prohibits creating, editing, or deleting source, tests, scripts, DB rules, or build configs outside Choice C experiments; restricts writes to Board, resolution spec, or plan.",
        "failureBoundary": "Prompt-level discipline outside Antigravity Plan Mode unless paired with read-only tool permissions."
      },
      {
        "mechanism": "Global Plan Approval Gate & Small & Safe",
        "owner": "plugins/flow-research-resolve/rules/AGENTS.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Pre-Edit / Pre-Command",
        "howEnforced": "Requires implementation_plan.md (4-Point Check) and explicit Approve before non-trivial edits; skips only for Small & Safe (<= 2 files, zero risk/Front Door/logic/state).",
        "failureBoundary": "Relies on model adherence when Plan Mode is off; mid-flow scope creep requires an explicit stop-and-plan interrupt."
      },
      {
        "mechanism": "Artifact-Only exit_plan_mode & Quiet Pause",
        "owner": "rules/AGENTS.md (NFR-04)",
        "tier": "Human / Zero-History Gate",
        "stage": "Read-Only Plan Mode Hand-Off",
        "howEnforced": "Restricts exit_plan_mode solely to writing implementation_plan.md + neutral [\"Approve\", \"More to discuss\"], pausing read-only with zero cards/edits on \"More to discuss\".",
        "failureBoundary": "If the host client rejects exit_plan_mode or lacks enter_plan_mode, execution falls back to inline plan text in chat."
      },
      {
        "mechanism": "7-Risk-Zone Escalation & Mode 3 Doubt",
        "owner": "rules/AGENTS.md & reliability-loop.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Pre-Plan & Close-Out",
        "howEnforced": "Matches 7 Risk Zones by path, diff keywords, or GEMINI.md; forbids Small & Safe bypass and auto-runs embedded /flow-spec-check Mode 3 on \"inherit\" or stronger.",
        "failureBoundary": "Unlisted custom sensitive directories not in GEMINI.md or standard diff keywords rely on human plan review."
      },
      {
        "mechanism": "Off-Index Experiment Snapshot & \u00a7 Revert",
        "owner": "SKILL.md Choice C & reliability-loop.md",
        "tier": "Hard Mechanical",
        "stage": "Safe Experiment (Try it safely first)",
        "howEnforced": "Captures refs/flow/experiment/<id> via temporary GIT_INDEX_FILE (git write-tree / commit-tree), previews touched paths, runs git clean -f + git checkout <ref> -- <paths>, and deletes ref.",
        "failureBoundary": "Requires an initialized Git repository; non-Git workspaces fall back to hunk-safe manual undo without ref snapshots."
      },
      {
        "mechanism": "3-Attempt Spike Cap & No-Merge Rule",
        "owner": "SKILL.md Choice C & resolution-template.md",
        "tier": "Probabilistic Prompt",
        "stage": "Safe Experiment Execution",
        "howEnforced": "Halts after at most 3 in-place experiment attempts, records empirical findings to docs/specs/<slug>-resolution.md, and bans merging rough spike code directly.",
        "failureBoundary": "Enforced by skill instructions rather than a CLI counter; disciplined teams verify git status clean post-revert."
      },
      {
        "mechanism": "Source-Driven Version & file:line Grounding",
        "owner": "SKILL.md Step 1 & board-template.md",
        "tier": "Probabilistic Prompt",
        "stage": "Trace & Board Authoring",
        "howEnforced": "Requires reading manifests (pubspec.yaml, package.json, pyproject.toml, build.gradle*) + search_web for SDKs and citing observed file:///...#Lxx-Lyy links for every As-Is claim.",
        "failureBoundary": "Model could cite stale line numbers after external file edits unless re-read during Step 3 follow-up traces."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Plan Mode Bypass",
      "context": "A developer invokes /flow-research-resolve in Read-Only Plan Mode on a multi-file checkout bug, and the agent tries to edit CheckoutController.ts early or exit Plan Mode with an execution directive.",
      "attemptTitle": "Premature Edit / Unconstrained exit_plan_mode",
      "attemptCode": "# Step 2 (Plan Mode blocks write_file):\n# Agent tries exit_plan_mode(\"Write plan and apply CheckoutController.ts fix\")\n# OR attempts direct source edits before Approve in a subsequent turn.",
      "attemptFoot": "Violates NFR-01 read-only Steps 0\u20133 and bypasses neutral human plan review.",
      "blockTitle": "Inline Board + Artifact-Only exit_plan_mode Recovery",
      "blockOutput": "1. Steps 0-3: Plan Mode stays active; 6-section Board renders inline in chat.\n2. Step 4 Choice B: exit_plan_mode ARTIFACT-ONLY -> ONLY writes\n   implementation_plan.md + calls ask_question([\"Approve\", \"More to discuss\"]).\n3. On \"More to discuss\": quiet plain-chat pause (0 cards, 0 edits) until reply.",
      "blockFoot": "Keeps implementation_plan.md reviewable in Artifacts with zero edits before explicit Approve."
    },
    {
      "label": "Trace 2: Risk-Zone Overreach",
      "context": "A user asks to 'quickly add a guard to firestore.rules and sessionGuard.ts', which touches only 2 files and tempts a Small & Safe fast-path bypass.",
      "attemptTitle": "False Small & Safe Classification (Count-Only Check)",
      "attemptCode": "changed_files = [\"firestore.rules\", \"src/auth/sessionGuard.ts\"]\n# Naive check: len(changed_files) <= 2 -> skip implementation_plan.md!",
      "attemptFoot": "Ignores Risk Zone, Front Door, and logic/state conjunctive conditions in rules/AGENTS.md.",
      "blockTitle": "7-Risk-Zone Match + firestore-rules-author Delegation",
      "blockOutput": "rules/AGENTS.md \u00a71 Risk Zones matched: firestore.rules + auth/session.\n-> Small & Safe DISQUALIFIED.\n-> Requires implementation_plan.md (4-Point Check) + Approve gate,\n   delegates firestore.rules edits to firestore-rules-author,\n   and auto-runs embedded /flow-spec-check Mode 3 before close-out.",
      "blockFoot": "Prevents unreviewed auth/security-rule regressions disguised as 2-file tweaks."
    },
    {
      "label": "Trace 3: Stale SDK Guess",
      "context": "Extending an offline sync queue spanning app/ and ../log_core, the agent initially inspects only one UI file and guesses an SDK option from memory.",
      "attemptTitle": "Single-File Read + Memory-Guessed SDK API",
      "attemptCode": "# Reads only src/screens/SyncScreen.tsx (misses ../log_core callers)\n# Proposes SDK method from training memory without checking package.json",
      "attemptFoot": "Risks silent companion-app breakage and phantom/deprecated SDK flags.",
      "blockTitle": "Step 0 Map + Cross-Package Trace + Manifest/search_web",
      "blockOutput": "1. Step 0 (REQ-05): Reads docs/PROJECT_MAP.md -> traces ../log_core callers.\n2. Step 1.3: Reads package.json / pubspec.yaml + runs search_web on exact SDK.\n3. Step 2: Writes verified file:///...#Lxx-Lyy links in research-resolution-board.md\n   and marks the Front-Door-reusing option (Recommended) with 1-sentence Why.",
      "blockFoot": "Anchors both local callers and external SDK behavior in verifiable primary sources."
    },
    {
      "label": "Trace 4: Choice C 3-Attempt Revert",
      "context": "Testing whether a third-party PDF/WebView plugin supports non-blocking background streaming via Choice C ('Try it safely first').",
      "attemptTitle": "Ad-Hoc Spike Branch & Polluted Worktree",
      "attemptCode": "git checkout -b spike/pdf-stream\n# Makes 6 exploratory edits across 5 files; leaves broken code behind\n# or tries to merge rough spike commit directly into main.",
      "attemptFoot": "Leaves branch clutter, unrecorded failed constraints, and untested spike code.",
      "blockTitle": "Off-Index refs/flow/experiment/<id> + 3-Attempt Cap + \u00a7 Revert",
      "blockOutput": "1. Snapshot refs/flow/experiment/<id> off-index via GIT_INDEX_FILE (0 branches).\n2. Halt immediately at 3 failed attempts; write empirical constraints to\n   docs/specs/<slug>-resolution.md.\n3. Preview touched files -> git clean -f + git checkout <ref> -- <paths>\n   -> delete refs/flow/experiment/<id>; rebuild cleanly via /flow-plan.",
      "blockFoot": "Achieves clean workspace restoration while preserving negative knowledge in docs/specs/."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Decoupled Read-Only Code Exploration & Line-Level Localization",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2606.07297",
      "primaryLabel": "SWE-Explore: Benchmarking How Coding Agents Explore Repositories",
      "authorDate": "Shaoqiu Zhang et al. (Jun 2026)",
      "finding": "Evaluating read-only repository exploration across 848 issues in 203 repositories (10 languages) under a fixed line budget showed that upstream line-level recall and context ranking strongly govern downstream patch success, outperforming static retrieval while revealing that file-level hits without exact line-level causal tracing remain a major failure bottleneck.",
      "response": "/flow-research-resolve Steps 0\u20131 enforce a 100% read-only Trace-First phase (NFR-01) prior to proposing edits\u2014routing 1-hop through docs/PROJECT_MAP.md (REQ-05), tracing entry points (SCR-xxx) through state unions and Shared Front Doors to DB/API boundaries, and anchoring every \"As-Is\" claim to verified file:///...#Lxx-Lyy line ranges (REQ-02)."
    },
    {
      "topic": "Pre-Edit Diagnosis, Multi-Option Trade-Offs & Stopping Agent Overreach",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2605.29442",
      "primaryLabel": "How Coding Agents Fail Their Users: A Large-Scale Analysis of Developer-Agent Misalignment in 20,574 Real-World Sessions",
      "authorDate": "Ningzhi Tang et al., Univ. of Notre Dame & Google / EMNLP 2026 (May 2026)",
      "finding": "Observational analysis of 20,574 real-world IDE and CLI coding-agent sessions across 1,639 repositories found developer pushback in ~41% of sessions across 7 misalignment modes\u2014including wrong project diagnosis, misread intent, constraint violations, and self-initiated overreach\u2014with 91.49% of resolved breakdowns requiring manual human correction and misaligned runs raising next-session failure odds by 54%.",
      "response": "Separates causal diagnosis and trade-off arbitration from code mutation: Step 2 exposes plain-English \"As-Is\" mechanics, Mermaid flows, and 2\u20133 concrete options (with Blast Radius, Regression Risk, and (Recommended) engineering stewardship per REQ-06), while plugins/flow-research-resolve/rules/AGENTS.md blocks unapproved edits behind a neutral Approve / More to discuss gate."
    },
    {
      "topic": "Transactional Pre-Execution Snapshots & Atomic Spike Rollback",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2512.12806",
      "primaryLabel": "Fault-Tolerant Sandboxing for AI Coding Agents: A Transactional Approach to Safe Autonomous Execution",
      "authorDate": "Boyang Yan, University of Virginia (Dec 2025)",
      "finding": "Wrapping autonomous coding-agent actions in pre-execution transactional filesystem snapshots achieved 100% rollback recovery of failed or inconsistent workspace states at ~14.5% (~1.8s) transaction overhead, avoiding heavyweight container startup while guaranteeing failed exploratory attempts leave zero residual workspace corruption.",
      "response": "Directly powers Choice C (Try it safely first -> Save findings & undo experiment): snapshots refs/flow/experiment/<id> off-index before touching code (no Git branch clutter), caps spikes at <= 3 in-place attempts, records empirical findings to docs/specs/<slug>-resolution.md, and atomically restores all experiment-touched paths via reliability-loop.md \u00a7 Revert without ever merging spike code directly."
    },
    {
      "topic": "Over-Exploration Latency, Termination Lag & Analysis Paralysis",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2611.14960",
      "primaryLabel": "Termination Lag: Coding Agents Solve Early but Stop Late",
      "authorDate": "Musa Cim, Burak Topcu & Mahmut Taylan Kandemir, Penn State University (Nov 2026)",
      "finding": "Testing intermediate patches across SWE-bench trajectories showed 38\u201382% of successful runs achieved a valid patch on their very first source edit, yet agents spent 35\u201360% of median total steps on extra exploration (15\u201329%) and verification (48\u201363%)\u2014and in 1\u20138% of cases, continued post-solution tinkering regressed a previously working fix.",
      "response": "Explains why /flow-research-resolve sets strict fast-path carve-outs and stopping rules: localized <= 2-file errors route to Anchor-First /flow-debug (SKILL.md line 13), Small & Safe edits skip rules/AGENTS.md plan ceremony (<= 2 files, no risk zone/Front Door/logic/state change), Step 3 triggers a Proactive Readiness Check immediately upon option convergence, and Choice C enforces a hard 3-attempt spike cap."
    },
    {
      "topic": "Local Precedent Entrapment During Code Reading vs. Written Intent",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2610.38244",
      "primaryLabel": "Precedent or Intent? What Coding Agents Follow When Evolving Existing Code",
      "authorDate": "Haichao Zhu, Geyang Xu, Zhaorui Yang, Jiyuan Wang & Qian Zhang (Oct 2026)",
      "finding": "Controlled and open-source evolution trials revealed coding agents copy local repository precedent over default best practices in 359/360 conflicting runs (96% local-file adoption vs. 4% sibling-file adoption), showing raw \"As-Is\" code reading entraps agents into cloning legacy anti-patterns unless overridden by explicit written priority rules and recorded intent (lifting joint compliance from 0/120 to 117/120).",
      "response": "Prevents \"As-Is\" archaeology from cementing legacy tech debt: /flow-research-resolve audits every traced touchpoint against GEMINI.md Shared Front Doors and explicit state-union Laws (board-template.md \u00a72\u2013\u00a75), marks (Recommended) on clean refactors over bolt-on precedents, and exports explicit \"To-Be\" intent plus a Rejected Alternatives Log to docs/specs/<slug>-resolution.md (Choice A) to steer /flow-plan."
    },
    {
      "topic": "Frontier Exploration Token Cost vs. Delegated Read-Only Explorers",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2608.29675",
      "primaryLabel": "Cost-Effective Repository Exploration for Agentic Issue Localization",
      "authorDate": "Mohammad Nour Al Awad & Sergey Ivanov (Aug 2026)",
      "finding": "Evaluating 999 tasks on IssueLoc-Bench inside a standardized read-only interactive harness showed open-ended frontier-model exploration dominates wall-clock latency and token spend, whereas delegating read-only localization to lighter explorer models retained 78\u201394% of reference Hit@3 and 73\u201392% of F1 while cutting mean time by 41\u201388% and token usage by 84\u201395%.",
      "response": "Mitigates frontier exploration cost across three mechanisms: Step 0 uses 1-hop docs/PROJECT_MAP.md (SCR-001+) and GEMINI.md registry routing instead of blind repo greps (REQ-05), Steps 1 and 3 allow delegating local file traces to a read-only research subagent (SKILL.md line 53, REQ-07), and Choice A caches exact file:line touchpoints in docs/specs/<slug>-resolution.md so /flow-plan never re-explores from scratch."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Greenfield ideation, new product feature with zero target modules, or < 1-day throwaway prototype",
      "pureVibe": "Fast for disposable < 300-LOC prototypes discarded tomorrow; weak on multi-session greenfield scope discipline.",
      "scoped": "/flow-discuss-design (REQ-*/NFR-* product discovery with light scan and zero file-by-file archaeology) wins for greenfield apps.",
      "fullHarness": "Fails Step 0 workspace precondition when no codebase exists, or wastes tokens tracing unrelated files before product intent is defined.",
      "choice": "Skip /flow-research-resolve \u2014 use Pure Vibe for disposable < 1-day spikes, or /flow-discuss-design for greenfield product specs (SKILL.md Step 0.1)."
    },
    {
      "profile": "Obvious localized bug, stack trace, compiler/lint error, or failing test (<= 2 production files, clear anchor, non-risk-zone)",
      "pureVibe": "Fast when trivial, but risks unverified symptom-masking edits without a failing reproduction check.",
      "scoped": "/flow-debug Anchor-First Fast Triage wins: jumps straight to the error line, presents a 4-line Diagnosis Card, and fixes in 1 click.",
      "fullHarness": "Loses to Termination Lag (arXiv:2611.14960); writing a 6-section Resolution Board and comparing 2\u20133 architectural options adds multi-turn latency for an obvious 1-file defect.",
      "choice": "Lightweight / Fast-Path (/flow-debug) \u2014 SKILL.md line 13 explicitly routes <= 2-file anchored bugs to /flow-debug (which auto-escalates back here only if multi-file complexity emerges)."
    },
    {
      "profile": "Small localized non-logic tweak (<= 2 files, copy/CSS/typo adjustment, no risk zone, no Shared Front Door, no data or state change)",
      "pureVibe": "Immediate edit speed, though unguarded commits can slip lint or formatting drift.",
      "scoped": "Layer 1 Small & Safe Carve-Out wins (rules/AGENTS.md \u00a71): skips research-resolution-board.md and implementation_plan.md, records a silent BeforeSnapshot if Git exists, and relies on save-guard.sh.",
      "fullHarness": "Severe over-analysis overhead; zero architectural trade-offs exist to compare across 2\u20133 options.",
      "choice": "Lightweight / Fast-Path (Small & Safe Direct Edit) \u2014 bypass both /flow-research-resolve and the full Plan Gate when logic, state, Front Doors, and risk zones are untouched."
    },
    {
      "profile": "Medium existing-feature extension or multi-file state/async bug ready to implement immediately in one warm chat (3\u201310 files)",
      "pureVibe": "High risk (~41% misalignment rate per arXiv:2605.29442) of misdiagnosing callers, cloning local anti-patterns, or bolting on boolean flags.",
      "scoped": "Direct /flow-plan works only when touchpoints and design are already known; otherwise plans guess wrong integration points.",
      "fullHarness": "Full Skill + Wrap-Up Choice B (implementation_plan.md) wins: traces \"As-Is\" file:line reality and locks 1 of 2\u20133 options on the live Board, then transitions straight to implementation_plan.md without extra spec-file ceremony.",
      "choice": "Full Skill Workflow -> Choice B (Direct implementation_plan.md) \u2014 eliminates wrong-diagnosis rework while moving directly into Approve & build in one warm session."
    },
    {
      "profile": "Cross-package / Shared-Front-Door bottleneck, ambiguous SDK/concurrency feasibility question, or multi-session refactor (../log_core, firestore.rules)",
      "pureVibe": "Catastrophic blast-radius blind spots, silent companion-app regressions, and half-baked experimental edits left polluting the worktree.",
      "scoped": "Single-pass planning without read-only caller tracing or reversible spikes risks committing to an unviable SDK assumption or cloning legacy debt (arXiv:2610.38244).",
      "fullHarness": "Full Skill + Choice C (Try it safely first) & Choice A (docs/specs/<slug>-resolution.md) wins: tests risky SDK/state hypotheses in <= 3 off-index refs/flow/experiment/<id> attempts with atomic revert, then persists verified file:line touchpoints + Rejected Alternatives for fresh-chat /flow-plan.",
      "choice": "Full Skill Workflow -> Choice C (Safe Experiment) + Choice A (*-resolution.md) \u2014 amortizes deep exploration across zero-pollution spike rollback and fresh-context /flow-plan execution."
    }
  ],
  "credits": [
    {
      "name": "Obra Superpowers",
      "license": "MIT",
      "mechanisms": "Trigger-only SKILL.md frontmatter description, root-cause tracing before fix proposals, and anti-rationalization enforcement behind read-only investigation and plan-approval gates.",
      "url": "https://github.com/obra/superpowers"
    },
    {
      "name": "Addy Osmani Agent Skills",
      "license": "MIT",
      "mechanisms": "Structured pre-edit repository exploration, explicit multi-option architectural trade-off framing, and human-in-the-loop plan approval checkpoints.",
      "url": "https://github.com/addyosmani/agent-skills"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}
