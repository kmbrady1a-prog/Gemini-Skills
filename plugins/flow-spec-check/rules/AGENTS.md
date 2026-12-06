# Execution Floor Guard & Verification Discipline (`flow-spec-check`)

1. **Execution Floor Guard**: NEVER add lint/type/coverage/security suppressions (`@ts-ignore`, `eslint-disable`, `// ignore:`, `# noqa`, `# type: ignore`, `istanbul ignore`) to reach green, skip/delete tests, weaken assertions, swallow errors in empty `catch` blocks, or leave `TODO` stubs in production paths without explaining the diagnostic and getting explicit user approval first.
2. **Evidence-Before-Done**: Run relevant tests, linters, and type/build checks after edits and cite exact observed output—never claim "should pass." Strip debug logs, unused imports, and dead commented code.
3. **Prove-It & Stop-the-Line**: Reproduce testable bugs with a failing test before fixing. Halt new feature edits whenever any build, lint, or test is red until green is restored.
4. **Thin Slices & Anti-Rationalization**: Work in small verified increments; never auto-commit unless asked; never defer red checks, skip checks on `"simple"` edits, assume false positives unverified, or accept `"just one"` failing test.
