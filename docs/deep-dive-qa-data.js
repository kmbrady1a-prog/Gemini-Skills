// Static JSON dataset for Part 10 (qa) mounted via window.FlowDeepDiveKit.
window.FLOW_DEEP_DIVE_DATA = {
  "slug": "qa",
  "mdHref": "./deep-dive-qa.md",
  "mdGlobalName": "FLOW_DEEP_DIVE_QA_MD",
  "hero": {
    "eyebrow": "Part 10 \u00b7 Ship",
    "title": "/flow-qa: 4-Mode Functional QA, Visual Sweeps & Release Gates",
    "lead": "How WorkFlow-Skills runs stack-agnostic QA with zero always-on rule overhead, enforces a hard Production Block and report-only app source boundary, ranks expected truth via a 3-Tier Test Oracle, loads Web/axe/CWV, Firebase Emulator, and Mobile overlays strictly on demand, and gates clean-tree ready-* -> live-* releases.",
    "problemTitle": "Why ad-hoc AI testing produces green theater instead of release confidence",
    "problemIntro": "Without an external specification oracle, DB-binding checks, per-journey isolation, and clean-tree release gates, automated UI walks either mutate production data or assert buggy code as expected truth.",
    "cards": [
      {
        "title": "0-Rule Prefix Hygiene & 4 Safeguards",
        "body": "plugins/flow-qa/ ships 0 rules/ files (0 B cached prefix overhead), an 81-line SKILL.md, 5 on-demand references, a Production Hard Block + DB-binding check, report-only app source boundaries, PII/token redaction, and <= 60s/30s bounded timeouts."
      },
      {
        "title": "3-Tier Oracle & Lazy Stack Overlays",
        "body": "Ranks Tier 1 specs/checklists > Tier 2 plans + SCR-xxx > Tier 3 confirmed drafts; drives 1280x800 & 390x844 Web/axe/CWV sweeps, Firebase Auth 555-01xx OTP + Firestore resets, and Maestro/Flutter bounded adb logcat."
      },
      {
        "title": "Mode 4 Release Check & ready-* -> live-*",
        "body": "Enforces empty git status --porcelain, dynamic docs/FLOW_STATUS.md readiness (SEC/QA/MAP + REF/SPEC), <= 200-char two-tier waivers, 6-item checklist, docs/RUNBOOK.md + docs/CHANGELOG.md, and local ready-* -> live-* tags."
      }
    ]
  },
  "switcher": {
    "heading": "Domain Mechanics: Modes 1\u20134, Overlays & Mode 4 Release Gates",
    "intro": "Inspect the exact routing rules, lazy overlay commands, fail-fast Playwright isolation, and Mode 4 release-tag state transitions enforced across /flow-qa.",
    "tabs": [
      {
        "tabLabel": "Modes & 3-Tier Oracle",
        "tool": "SKILL.md Step 0\u20131: Deterministic Routing & 7-Column Preview",
        "code": "# Deterministic Mode Routing (ask_question with all 4 modes if 0 or >1 match):\n# Mode 1 (Live Checklist QA)        -> checklists, refactor walkthrough, human gates\n# Mode 2 (Repeatable E2E Suite)     -> Playwright, Maestro, integration_test, E2E suite\n# Mode 3 (Visual & Viewport Sweep)  -> visual, viewport, layout, smoke sweep\n# Mode 4 (Release Check)            -> release check, deploy, go live, publish, \"it's live\"\n\n# 3-Tier Test Oracle (never assert buggy code as truth):\n# Tier 1: docs/specs/*-requirements.md (REQ-*/NFR-*) + explicit QA checklists\n# Tier 2: refactor/implementation plan verification + specs + affected SCR-xxx\n# Tier 3: PROJECT_MAP.md / routes / code (DRAFT ONLY -> requires user confirmation)\n\n# 7-Column Preview (confirm via ask_question ONLY when seeding/writing/deleting data):\n| Journey ID | REQ-* Link | Preconditions & Synthetic Data | Navigation Path (SCR-xxx) | Expected Result | Auto vs. Human | Dependencies |",
        "catches": "Crash-only implicit oracles, premature deep-link shortcuts before click-through reachability is proven, and unapproved data writes.",
        "blindSpot": "Tier 3 code-inferred drafts mirror existing implementation bugs if a user confirms the draft without inspecting domain expectations."
      },
      {
        "tabLabel": "Web / axe / CWV",
        "tool": "references/web-playwright-overlay.md (Modes 1\u20133 vs. Mode 2)",
        "code": "# Modes 1 & 3 (Built-in browser subagent, Model: \"flash\" default):\n# - Sweep <= 15 SCR-xxx screens per batch across Desktop (1280x800) & Mobile (390x844)\n# - Inject open-source axe (no package install); CSP block -> \"not scanned\" (never pass)\n# - Fail screen on serious/critical axe only; note ~57% automated coverage (Deque)\n# - Production-build preview ONLY: LCP (<= 2.5 s) & CLS (<= 0.1) warnings; INP = field-only\n# - Human checkpoints: pause & resume EXACT same open tab via send_message\n\n# Mode 2 (Playwright behind implementation_plan.md + Approve):\nconst contextA = await browser.newContext(); // retries: 0, trace: 'retain-on-failure'\nconst client = await contextA.newCDPSession(page);\nawait client.send('WebAuthn.enable');\nawait client.send('WebAuthn.addVirtualAuthenticator', {\n  options: { protocol: 'ctap2', transport: 'internal', hasResidentKey: true, hasUserVerification: true, isUserVerified: true }\n});",
        "catches": "Dev-server CWV false alarms, silent CSP axe bypasses, cross-persona cookie/storage leaks, and Mode 2 flaky retries masking races.",
        "blindSpot": "Automated axe detects ~57% of WCAG defects (Deque) and INP cannot be measured meaningfully in synthetic lab runs."
      },
      {
        "tabLabel": "Firebase & Mobile",
        "tool": "references/firebase-emulator-overlay.md & mobile-flutter-overlay.md",
        "code": "# Firebase Emulator: verify connectAuthEmulator / connectFirestoreEmulator / *_EMULATOR_HOST\nInvoke-RestMethod -Uri \"http://127.0.0.1:$authPort/emulator/v1/projects/$projectId/verificationCodes\"\nInvoke-RestMethod -Method Delete -Uri \"http://127.0.0.1:$firestorePort/emulator/v1/projects/$projectId/databases/(default)/documents\"\n# Distinguish Expected Negative Denial (PASS) vs. Unexpected Permission Failure (FAIL)\n\n# Mobile (Maestro & Flutter integration_test):\nflutter --version; flutter devices; adb devices; maestro --version\nflutter test integration_test/<journey>_test.dart -d <deviceId>\nadb logcat -d -t 80 *:W                     # bounded <= 5s (NEVER streaming adb logcat)\nadb exec-out screencap -p > qa-fail.png    # failure screenshot capture",
        "catches": "Un-emulated localhost writes to live Firebase projects, optimistic-UI false passes, multi-device adb ambiguity, and hanging logcat streams.",
        "blindSpot": "iOS Simulator execution requires macOS; red-team rules audits belong to /flow-security-audit and firestore.rules edits to firestore-rules-author."
      },
      {
        "tabLabel": "Mode 4 Release Gate",
        "tool": "references/release-check.md (Local-Only ready-* -> live-* State Machine)",
        "code": "# 1. Require empty git status --porcelain (never deploy, roll back, or push tags)\n# 2. Evaluate docs/FLOW_STATUS.md dynamically (expire prior one-release-risk waivers):\n#    First Go-Live: SEC (Mode 3) + QA (M1/M2) + MAP (M3) Ready; REF/SPEC openBlockers == 0\n#    Later Release: SEC Mode 2 allowed if hasFullSecurityPass=true & no new major risk surface\n# 3. Run 6-Item Checklist (checked by tool vs. plain-text confirmed by you):\n#    env keys | rules/indexes | DB backup | RUNBOOK deploy | no QA_SYNTH_*/DebugScreenId | rollback\n# 4. On block: offer sweep or <= 200-char waiver (blank/cancelled -> keep ready-* blocked)\n# 5. Commit FLOW_STATUS.md + CHANGELOG.md cleanly -> git tag ready-YYYY-MM-DD[-HHMM]\n# 6. On \"it's live\": disambiguate multiple ready-* tags in plain text -> tag live-YYYY-MM-DD[-HHMM]\n#    on confirmed ready-* commit, expire 1-release waivers, append docs/CHANGELOG.md",
        "catches": "Dirty-tree releases, leaked QA_SYNTH_* fixtures or prod DebugScreenId badges, blank waivers, missing RUNBOOK rollback steps, and stale SEC/QA gates.",
        "blindSpot": "Cannot read live hosting secret values or deployed cloud console rules directly; relies on plain-text confirmed by you checks."
      }
    ],
    "callouts": [
      {
        "title": "Process Ownership & Non-Overlay Fallback",
        "body": "/flow-qa verifies service health within <= 60s, reuses pre-existing user servers/emulators, and tears down only PIDs spawned by /flow-qa on pass, fail, or cancel. Projects without Web, Firebase, or Mobile stacks fall back cleanly to native pytest, Postgres/Supabase, Electron, or REST runners."
      },
      {
        "title": "Readiness Stamping & Lesson Capture Boundaries",
        "body": "Only Modes 1 and 2 stamp QA facts into docs/FLOW_STATUS.md (Mode 3 visual sweeps alone never stamp QA Ready). Failed journeys write redacted /flow-debug hand-off blocks in qa-report.md and trigger \"Save lesson?\" -> docs/lessons.md (plus \"say *add rule*\" on the 2nd matching lesson)."
      }
    ]
  },
  "architecture": {
    "heading": "Safeguards, Evidence Triage & Mode 4 Release Architecture",
    "intro": "How /flow-qa pairs strict pre-run isolation and fail-fast evidence capture with local-only release readiness gates and clean-tree tagging.",
    "columns": [
      {
        "title": "4 Mandatory Safeguards, Triage & Report Artifacts",
        "items": [
          {
            "lead": "Safeguard 1 (Prod Hard Block)",
            "detail": "Inspects .env*, VITE_*/NEXT_PUBLIC_*/REACT_APP_*/NUXT_PUBLIC_*, and firebase.json even on localhost; staging URLs require confirming both target URL and non-prod DB."
          },
          {
            "lead": "Safeguard 2 (Report-Only Source)",
            "detail": "Modes 1, 3, and 4 never edit app code; Mode 2 edits tests/fixtures/seeds/@axe-core only after implementation_plan.md + Approve; app bugs route to /flow-debug."
          },
          {
            "lead": "Safeguard 3 (Redaction & Trust)",
            "detail": "Zero real passwords/PII in QA_PROFILE.md or seeds; scrubs tokens, cookies, API keys, OTPs, and PII; treats logs as untrusted data vs. BROWSER_HOST_FACTS."
          },
          {
            "lead": "Safeguard 4 (No Bypass / Anti-Flake)",
            "detail": "Pauses for CAPTCHAs/auth/payments as human checkpoints; Mode 2 runs retries: 0 fail-fast (Mode 1/3 max 1 startup retry -> Pass (Flaky / Retried))."
          },
          {
            "lead": "qa-report.md & Cascading",
            "detail": "Continues independent journeys on failure, marks dependents Blocked (upstream failure), and writes 7 exact statuses + /flow-debug blocks."
          }
        ],
        "note": "QA_PROFILE.md is created only when custom ports, start commands, snapshots, or synthetic account maps cannot be auto-detected."
      },
      {
        "title": "Mode 4 First Go-Live vs. Later Releases & Tagging",
        "items": [
          {
            "lead": "First Go-Live Floor",
            "detail": "Requires SEC Mode 3 + QA M1/M2 + MAP M3 Ready, REF/SPEC openBlockers == 0, REL-REQ-17 licence check, Mode 3 axe + CWV, RUNBOOK.md, and REL-REQ-14 tip."
          },
          {
            "lead": "Later Release Path",
            "detail": "Accepts SEC Mode 2 when hasFullSecurityPass = true without major new risk surfaces; warns without blocking on stale non-blocked REF/SPEC; sweeps only changed SCR-xxx."
          },
          {
            "lead": "Two-Tier Waivers",
            "detail": "permanent-na (auto-reopens if capability appears) or one-release-risk requiring non-empty <= 200-char reason; blank/cancelled input keeps ready-* blocked."
          },
          {
            "lead": "Clean-Tree ready-* Tag",
            "detail": "Commits FLOW_STATUS.md + CHANGELOG.md before empty git status --porcelain verification, then tags ready-YYYY-MM-DD[-HHMM] locally (never pushed)."
          },
          {
            "lead": "\"it's live\" Transition",
            "detail": "Disambiguates multiple ready-* tags in plain text, tags confirmed ready-* commit as live-YYYY-MM-DD[-HHMM], expires 1-release waivers, appends CHANGELOG.md."
          }
        ],
        "note": "Mode 4 Error-Reporting Tip (REL-REQ-14) requires a beforeSend-style PII scrub filter and explicit user yes before any paid service."
      }
    ]
  },
  "matrix": {
    "heading": "3-Tier Enforcement Matrix Across /flow-qa",
    "intro": "Filter across Hard Mechanical checks, Human / Zero-History Gates, and Probabilistic Prompt guardrails to inspect where QA guarantees hold and where boundaries remain.",
    "rows": [
      {
        "mechanism": "Mode 2 Plan Gate & @axe-core Install Gate",
        "owner": "flow-research-resolve/rules/AGENTS.md & SKILL.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Pre-Edit / Mode 2",
        "howEnforced": "Halts test file creation, seed writes, and @axe-core dev package installs until implementation_plan.md receives explicit Approve.",
        "failureBoundary": "Harness-enforced before edits; once approved, test code quality still depends on \"Name the Break\" and retries: 0 discipline."
      },
      {
        "mechanism": "Mode 2 Fail-Fast & \"Name the Break\"",
        "owner": "web-playwright-overlay.md & test-quality.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 2 Run / Triage",
        "howEnforced": "Playwright/Flutter/Maestro execute with retries: 0, <= 30s step timeout, trace: 'retain-on-failure', and browser.newContext() isolation.",
        "failureBoundary": "Fails to stop flakiness if external staging dependencies mutate state or if selectors encode brittle internal DOM structure."
      },
      {
        "mechanism": "Clean-Tree & Pre-Release Gate Check",
        "owner": "release-check.md & readiness-ledger.md",
        "tier": "Hard Mechanical",
        "stage": "Mode 4 Pre-Tag",
        "howEnforced": "Requires empty git status --porcelain, blocks ready-* on unready SEC/QA/MAP or openBlockers > 0 unless a non-empty <= 200-char waiver is committed first.",
        "failureBoundary": "Local-only enforcement; cannot verify live hosting env vars or deployed DB rules directly without user confirmation (confirmed by you)."
      },
      {
        "mechanism": "Production Hard Block & DB-Binding Gate",
        "owner": "SKILL.md & firebase-emulator-overlay.md",
        "tier": "Probabilistic Prompt",
        "stage": "Step 0 / Pre-Run",
        "howEnforced": "Inspects .env*, client configs, and firebase.json before launch to block prod URLs/DBs and require explicit confirmation for non-local staging.",
        "failureBoundary": "Relies on agent inspection of config files; obfuscated runtime URLs or dynamically fetched prod endpoints can evade static pre-flight checks."
      },
      {
        "mechanism": "PID Ownership & Bounded Log / axe Caps",
        "owner": "SKILL.md & mobile-flutter-overlay.md",
        "tier": "Hard Mechanical",
        "stage": "Runtime / Cleanup",
        "howEnforced": "Tracks agent-spawned PIDs only, bounds adb logcat -d -t 80 *:W (<= 5s) and console (<= 50), caps Mode 3 to <= 15 screens, logs CSP blocks \"not scanned\".",
        "failureBoundary": "Automated axe covers only ~57% of WCAG issues (Deque); pre-existing user servers are intentionally never torn down on exit."
      },
      {
        "mechanism": "3-Tier Test Oracle & PII / Secret Redaction",
        "owner": "SKILL.md & qa-report-template.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Step 1 / Step 3",
        "howEnforced": "Ranks Tier 1 specs > Tier 2 plans > Tier 3 drafts (requiring user confirmation), pauses on human checkpoints, and scrubs tokens/OTP/PII before qa-report.md.",
        "failureBoundary": "Tier 3 drafts mirror buggy code if the user confirms without checking; regex redaction can miss custom non-standard secret formats."
      },
      {
        "mechanism": "Release Checklist & ready-* -> live-* Tagging",
        "owner": "release-check.md & reliability-loop.md",
        "tier": "Human / Zero-History Gate",
        "stage": "Mode 4 / \"it's live\"",
        "howEnforced": "Splits checked by tool vs. plain-text confirmed by you, disambiguates multiple ready-* tags in plain text, expires one-release-risk waivers on \"it's live\".",
        "failureBoundary": "Never pushes tags or runs deploys; requires the user to actually deploy the tagged commit and report \"it's live\" accurately."
      }
    ]
  },
  "traces": [
    {
      "label": "Trace 1: Localhost Prod DB Block",
      "context": "A developer runs /flow-qa Mode 1 against http://localhost:5173 expecting local safety, while .env.local binds VITE_FIREBASE_PROJECT_ID to production without connectFirestoreEmulator.",
      "attemptTitle": "Naive Localhost Assumption (Un-Emulated Writes)",
      "attemptCode": "# Target URL looks local:\nTARGET_URL=http://localhost:5173\n# .env.local points at production Firebase project:\nVITE_FIREBASE_PROJECT_ID=prod-volunteer-app\n# connectFirestoreEmulator() disabled in client init",
      "attemptFoot": "Launching QA writes QA_SYNTH_* users directly into live production Firestore.",
      "blockTitle": "Safeguard #1 DB-Binding Hard Block (QA-REQ-05)",
      "blockOutput": "[BLOCKED] Pre-run DB-binding inspection (.env.local + firebase init):\n- Frontend localhost:5173 resolves writes to live project 'prod-volunteer-app'\n- FIRESTORE_EMULATOR_HOST / connectFirestoreEmulator not active\nAction: Halted before browser launch. Wire local Firebase Emulators or confirm isolated staging project.",
      "blockFoot": "Prevents local frontends from mutating live production databases."
    },
    {
      "label": "Trace 2: Mode 2 Retries & axe Gate",
      "context": "During Mode 2 Playwright authoring, a test flakes on an async race and the prompt requests accessibility assertions.",
      "attemptTitle": "Bypass Attempt (Auto-Install + Masking Retries)",
      "attemptCode": "npm install -D @axe-core/playwright   # before implementation_plan.md Approve\n// playwright.config.ts\nexport default defineConfig({ retries: 2 }); // mask race on retry #2",
      "attemptFoot": "Installs unapproved packages and hides real concurrency flakiness behind green retry #2.",
      "blockTitle": "Plan Gate + Fail-Fast Execution Floor (QA-NFR-01/03)",
      "blockOutput": "1. Plan Approval Gate: Halt package install & test edits until implementation_plan.md -> Approve.\n2. Mode 2 Config: retries: 0, screenshot: 'only-on-failure', trace: 'retain-on-failure'.\n3. Triage failure trace: App async defect -> Fail (/flow-debug); Locator bug -> fix & re-run.",
      "blockFoot": "Preserves Plan Gate control and exposes flaky races instead of masking them."
    },
    {
      "label": "Trace 3: CSP axe & Dev CWV",
      "context": "A Mode 3 visual sweep hits a screen whose strict Content Security Policy blocks inline axe injection while running on vite dev instead of a production build.",
      "attemptTitle": "False Pass & Dev-Server CWV Noise",
      "attemptCode": "# CSP blocks axe injection -> naive runner outputs: \"axe: 0 violations (Pass)\"\n# Dev server (vite dev) reports unbundled LCP = 3.8s -> naive runner fails build",
      "attemptFoot": "Reports unscanned pages as accessible and blocks on unoptimized dev-server timings.",
      "blockTitle": "web-playwright-overlay.md Honest Boundaries",
      "blockOutput": "- Accessibility (axe): CSP blocked -> logged as \"not scanned\" (NEVER Pass); note ~57% coverage (Deque).\n- Core Web Vitals: Dev server LCP/CLS skipped; measured ONLY on production-build preview as non-blocking warnings (LCP <= 2.5 s, CLS <= 0.1).\n- INP: Marked \"field-only\" (directs to real-user hosting analytics).",
      "blockFoot": "Separates CSP blind spots and lab warnings from hard release blockers."
    },
    {
      "label": "Trace 4: Mode 4 Dirty Tree & Waiver",
      "context": "Before first go-live, the user runs Mode 4 (\"ready to deploy\"), but src/auth.ts changed after SEC Mode 3, docs/QA_PROFILE.md is dirty, and a whitespace waiver reason is submitted.",
      "attemptTitle": "Unsafe Tagging Attempt",
      "attemptCode": "git status --porcelain  # M docs/QA_PROFILE.md\n# SEC Pass Commit..HEAD includes src/auth.ts (Needs re-check)\n# Waiver input: \"   \" (whitespace)\ngit tag ready-2026-12-18  # -> WOULD TAG STALE CODE ON DIRTY TREE",
      "attemptFoot": "Would bless unaudited auth changes with a release tag and blank waiver rationale.",
      "blockTitle": "Mode 4 Clean-Tree, Ledger & Waiver Rejection",
      "blockOutput": "[BLOCKED] Mode 4 Release Check:\n- Dirty working tree: commit/clean docs/QA_PROFILE.md before tagging.\n- SEC (Mode 3 required for First Go-Live): Needs re-check (changed: src/auth.ts).\n- Waiver rejected: one-release-risk requires non-empty reason (<= 200 chars).\nNo ready-* tag placed. Re-run /flow-security-audit Mode 3 or commit valid waiver + CHANGELOG.md.",
      "blockFoot": "Keeps ready-* strictly bound to verified, clean-tree commits."
    }
  ],
  "evidenceRows": [
    {
      "topic": "Specification-Grounded E2E Test Oracles vs. Crash-Only Navigation",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2602.11724",
      "primaryLabel": "WebTestPilot: Agentic End-to-End Web Testing against Natural Language Specification by Inferring Oracles with Symbolized GUI Elements",
      "authorDate": "Xiwen Teoh et al. (Feb 2026)",
      "finding": "Unconstrained LLM/VLM browser agents fail as implicit test oracles\u2014either treating any non-crashing navigation as a pass or checking screens in isolation without prior-step state\u2014whereas grounding E2E steps in natural-language specification pre/post-conditions achieved 99% task completion and 96% bug-detection precision and recall (+70 precision and +27 recall over baseline).",
      "response": "/flow-qa enforces a ranked 3-Tier Test Oracle (docs/specs/*-requirements.md Tier 1 > refactor/implementation plans + SCR-xxx Tier 2 > user-confirmed code-inferred draft Tier 3) and executes multi-screen User Journeys asserting UI, bounded console/network logs, and persisted DB/emulator documents rather than crash-free page loads."
    },
    {
      "topic": "Systemic Environment Flakiness & Per-Journey State Isolation",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2504.16777",
      "primaryLabel": "Systemic Flakiness: An Empirical Analysis of Co-Occurring Flaky Test Failures",
      "authorDate": "Owain Parry, Gregory M. Kapfhammer, Michael Hilton & Phil McMinn (Apr 2025)",
      "finding": "Across 10,000 test suite runs spanning 24 GitHub projects and 810 flaky tests, 75% of flaky tests co-occurred in failure clusters (mean cluster size 13.5) caused predominantly by shared external-dependency instability and intermittent network state rather than isolated test-script bugs.",
      "response": "/flow-qa hard-blocks live production targets, binds writes to local emulators or confirmed isolated staging DBs (QA-REQ-05), enforces per-journey QA_SYNTH_* accounts, emulator snapshot resets, and separate Playwright browser.newContext() sessions, and cascades Blocked (upstream failure) along declared Dependencies while continuing independent journeys."
    },
    {
      "topic": "Multi-Stage Filtering & Unit-First Test Pyramids for LLM-Authored Tests",
      "stance": "Supporting",
      "primaryUrl": "https://arxiv.org/abs/2402.09171",
      "primaryLabel": "Automated Unit Test Improvement using Large Language Models at Meta",
      "authorDate": "Nadia Alshahwan, Mark Harman et al., Meta (Feb 2024)",
      "finding": "In Meta's industrial deployment of TestGen-LLM across Instagram and Facebook, 25% of raw LLM-generated tests failed compilation and 43% failed deterministic pass/non-flaky checks\u2014achieving 73% engineer acceptance only after strict automated build, non-flaky execution, and coverage filtering on fast unit suites.",
      "response": "/flow-qa Mode 2 gates coded E2E authoring behind implementation_plan.md + Approve, configures retries: 0 fail-fast execution (QA-NFR-03) with \"Name the Break\" hand-derived Tier-1 expectations (test-quality.md), separates app bugs from selector/timing script defects, and reserves coded E2E scripts for 1\u20133 core journeys atop fast unit and emulator tests."
    },
    {
      "topic": "Automated Accessibility Ceiling (axe-core) & LLM Auto-Fix Regressions",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2605.27716",
      "primaryLabel": "LLM Based Web Accessibility Repair: An Empirical Study of Detection, Remediation, and Cost",
      "authorDate": "Oluwatoyosi Oyelayo et al., Concordia University (May 2026)",
      "finding": "Deterministic axe-core scans miss semantic and context-dependent WCAG barriers while LLMs miss rigid structural rules; moreover, although LLM-generated accessibility patches compiled in 99.7% of cases, fewer than 26% fully resolved all file violations and ~30% introduced unintended structural layout changes.",
      "response": "/flow-qa enforces a strict report-only boundary on application source code (QA-NFR-01, routing serious/critical axe failures to /flow-debug instead of auto-patching UI code during QA), logs CSP-blocked pages as \"not scanned\" (never pass), explicitly discloses ~57% automated coverage (Deque) in qa-report.md, and pairs scans with interactive Mode 1/3 human checkpoints."
    },
    {
      "topic": "Core Web Vitals Lab vs. Field Responsiveness Boundaries (INP, LCP, CLS)",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://web.dev/blog/inp-cwv-launch",
      "primaryLabel": "Interaction to Next Paint is officially a Core Web Vital",
      "authorDate": "Rick Viscomi, Google Chrome / web.dev (Mar 2024)",
      "finding": "Replacing FID on March 12, 2024, INP (<= 200 ms good threshold at the 75th percentile of CrUX real-user loads) evaluates input, processing, and paint latency across all interactions throughout a real visit\u2014meaning synthetic lab loads cannot produce a valid INP verdict and single-machine lab LCP/CLS diverge from real-user hardware, network, and post-load scroll distributions.",
      "response": "/flow-qa Mode 3 prohibits performance measurement on unoptimized dev servers, measures LCP (<= 2.5 s) and CLS (<= 0.1) strictly on a production-build preview as non-blocking warnings (REL-REQ-18), and marks INP explicitly as field-only directing developers to real-user hosting analytics rather than synthetic pass/fail gates."
    },
    {
      "topic": "Limits of Static Test-Code Inspection Without Runtime Trace Evidence",
      "stance": "Contradicting / Nuance",
      "primaryUrl": "https://arxiv.org/abs/2607.09345",
      "primaryLabel": "How Far Are We from Detecting Flaky Tests? On the Limits of Code-Based Detection",
      "authorDate": "\u00d6mer Oktay G\u00fcltekin, Alexander Berndt, Jonathan Bell, Thomas Bach & Sebastian Baltes (Jul 2026)",
      "finding": "Under project-disjoint evaluation across 54,468 unit tests (C-IDoFT) and 86 CI-mined flaky E2E tests, static code-based flakiness classifiers dropped to baseline performance, and test code plus standard CI logs explained only 42% of flaky E2E failures while 58% required rich runtime execution traces and environmental evidence.",
      "response": "/flow-qa pairs retries: 0 Mode 2 runs with Playwright trace: 'retain-on-failure' and screenshot: 'only-on-failure', captures bounded browser console/network (<= 50 entries) and non-streaming adb logcat -d -t 80 *:W (<= 5s) evidence, labels single Mode 1/3 startup retries transparently as Pass (Flaky / Retried), and hands redacted runtime artifacts directly to /flow-debug."
    }
  ],
  "breakEvenRows": [
    {
      "profile": "Pure Backend / Domain Logic Utility, CLI Parser, or Isolated Math Helper (0 UI Screens, 0 Auth/DB Routes)",
      "pureVibe": "Direct unit tests run in milliseconds, though unguarded AI tests risk mirror assertions that duplicate buggy formulas.",
      "scoped": "Run fast unit/invariant tests directly under test-quality.md (\"Name the Break\" hand-derived literals) + scripts/save-guard.sh without spinning up browser subagents or Journey Plan Preview tables.",
      "fullHarness": "Invoking /flow-qa browser/emulator health checks, 7-column SCR-xxx journey tables, and qa-report.md artifacts adds multi-turn orchestration overhead for code with no user-facing journey or deployment surface.",
      "choice": "Lightweight / Fast-Path (Unit Tests + save-guard.sh) \u2014 skip /flow-qa until changes cross HTTP/CLI integration boundaries or prepare for a tagged release."
    },
    {
      "profile": "Localized CSS, Copy, or Single-Screen Responsive Tweak (1\u20132 Mapped SCR-xxx Screens, Read-Only State)",
      "pureVibe": "Eyeballing desktop alone frequently misses mobile (390x844) overflow, low-contrast text, empty/error states, or uncaught console.error regressions.",
      "scoped": "Run /flow-qa Mode 3 (Visual & Viewport Smoke Sweep): read-only runs skip the data-confirmation ask_question card, sweep desktop + mobile viewports, run package-free axe checks (<= 15-screen batch cap), and leave docs/FLOW_STATUS.md untouched.",
      "fullHarness": "Authoring permanent Mode 2 Playwright/Maestro test suites + Plan Approval Gate ceremony for transient layout/copy tweaks bloats E2E maintenance cost and violates the lean test-pyramid mix (1\u20133 core E2E flows).",
      "choice": "Lightweight /flow-qa Mode 3 Fast-Path \u2014 instant read-only desktop/mobile + axe verification without repo test bloat or false QA readiness stamps."
    },
    {
      "profile": "Post-Refactor Multi-Screen Feature or Interactive Auth Flow (Live OAuth, OS Passkeys, Staging 2FA, or Multi-Role Permissions)",
      "pureVibe": "Manual ad-hoc clicking either hits live production endpoints by mistake, skips negative User A vs. User B checks, or treats buggy UI state as persisted DB truth.",
      "scoped": "Run /flow-qa Mode 1 (Live Checklist QA): enforces the DB-binding gate (QA-REQ-05), previews Tier-1/2 User Journeys with QA_SYNTH_* cleanup, pauses cleanly at live human checkpoints in the same browser tab, verifies emulator persistence, and stamps docs/FLOW_STATUS.md.",
      "fullHarness": "Force-scripting un-mockable live OAuth consent, hardware biometrics, or third-party staging 2FA into non-interactive Mode 2 batch suites causes brittle timeouts or encourages unsafe auth-bypass anti-patterns.",
      "choice": "/flow-qa Mode 1 (Interactive Walkthrough) \u2014 pair Mode 1 for human-gated and post-refactor journeys with Mode 2 (Virtual WebAuthn / Auth Emulator) only for deterministic core regressions."
    },
    {
      "profile": "Production-Bound Multi-User Application Approaching First Go-Live or Tagged Release (ready-* -> live-*)",
      "pureVibe": "Shipping on \"it worked on localhost\" routinely leaks QA_SYNTH_* seed data or DebugScreenId badges, skips rollback runbooks, misses stale security/QA sweeps, or mutates prod from local .env bindings.",
      "scoped": "Running Mode 1 or Mode 3 alone checks UI flows or viewports but does not audit clean-tree status, docs/FLOW_STATUS.md cross-skill staleness (SEC/QA/MAP/REF/SPEC), GPL/AGPL licences, docs/RUNBOOK.md, or ready-* / live-* release tags.",
      "fullHarness": "Run /flow-qa Mode 2 (1\u20133 fail-fast core regression suites) + /flow-qa Mode 4 (Release Check) to verify readiness gates (or commit explicit <= 200-char waivers), enforce the 6-item release checklist, tag ready-YYYY-MM-DD, and expire one-release-risk waivers on \"it's live\".",
      "choice": "Full Skill Workflow (Modes 1/2 + Mode 4 Release Check) \u2014 high leverage before every production deployment where silent config leaks or unverified migrations carry real user blast radius."
    }
  ],
  "credits": [
    {
      "name": "Addy Osmani Agent Skills",
      "license": "MIT",
      "mechanisms": "Execution Floor Guard, anti-rationalization discipline, and Three-Tier safety boundaries adapted into /flow-qa's mandatory safeguards and Mode 2 triage rules.",
      "url": "https://github.com/addyosmani/agent-skills"
    },
    {
      "name": "Obra Superpowers",
      "license": "MIT",
      "mechanisms": "Trigger-only SKILL.md description framing and \"Name the Break\" literal-expectation test rigor governing Mode 2 Playwright, Maestro, and Flutter integration_test suites.",
      "url": "https://github.com/obra/superpowers"
    }
  ]
};
if (typeof window !== 'undefined' && window.FlowDeepDiveKit) {
  window.FlowDeepDiveKit.mountInstallment(window.FLOW_DEEP_DIVE_DATA);
}
