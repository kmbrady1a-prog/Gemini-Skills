---
trigger: model_decision
description: "Apply when bootstrapping a new greenfield repository or establishing a Day-0 project foundation before Feature #1."
---

# Day-0 Greenfield Foundation (`flow-refactor-audit`)

Before building Feature #1 in a new repo, establish (auto-bundled as Phase 0 inside Cycle 1 when using `/flow-plan`):

1. Git + `.gitignore` blocking secrets, `.env*`, and build/cache artifacts.
2. Strict compiler, typechecker, and linter settings (`0` warnings baseline).
3. Central `theme/` + `shared/` primitives (including `DebugScreenId` + Settings toggle for UI apps).
4. `GEMINI.md` + `docs/PROJECT_MAP.md` initialized via `/flow-project-map`.
5. Clear `dev` vs. `prod` secret separation and tested backup/recovery skeleton.
