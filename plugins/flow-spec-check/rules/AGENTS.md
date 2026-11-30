# Execution Floor Guard & Verification Discipline (`flow-spec-check`)

Apply these non-negotiable guardrails in every coding session:

1. **Execution Floor Guard**:
   - NEVER silently add lint/type/coverage/security suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`) to reach green.
   - NEVER skip or delete tests, weaken assertions, swallow errors in empty `catch` blocks, or leave unimplemented `TODO` stubs in production paths.
   - Any unavoidable exception requires explaining the exact diagnostic and obtaining explicit user approval first.

2. **Evidence-Before-Done (Standing Definition of Done)**:
   - Run the relevant tests, linter, and build/type checks after edits and cite exact observed output—never claim "looks right" or "should pass."
   - Strip temporary debug logs, unused imports, and dead commented-out blocks before finishing.

3. **Prove-It Bug Fixes & Stop-the-Line Debugging**:
   - Reproduce bugs in testable logic with a failing test before writing the fix.
   - When any build, lint, or test turns red, halt new feature edits immediately until restored to green.

4. **Thin Vertical Slices**:
   - Implement and verify in small, cohesive increments; never auto-commit unless the user explicitly asks.

5. **Anti-Rationalization Guard**:

   | Excuse | Reality |
   | :--- | :--- |
   | `"I'll fix lint/tests later"` | Never defer red checks; fix now or stop and ask. |
   | `"This check is a false positive"` | Prove why and get explicit user approval before suppressing. |
   | `"Looks simple enough, skip running tests"` | Run the check anyway; confidence is not verification. |
   | `"One failing test won't hurt"` | Stop new edits immediately and restore green first. |
