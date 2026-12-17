---
trigger: model_decision
description: "Apply when writing, editing, reviewing, or auditing unit, integration, or E2E tests to prevent mirror assertions, mock-only theater, and brittle change-detector tests."
---

# Test Quality & "Name the Break" (`flow-spec-check`)

Every test must prove real behavior works and fail loudly if that behavior breaks.

## 1. "Name the Break" Requirement
State the **concrete regression or failure mode** in the test name or assertion context so a failure tells an engineer *what broke*, not merely *"works as expected."*
- Bad: `it('calculates discount correctly')`
- Good: `it('rounds half-cent 15% discount down to 850 cents and rejects negative percentages')`

## 2. Three Banned Test Anti-Patterns
1. **Mirror Assertions**: Computing `expected` by re-implementing or calling the production formula/helper.
   - Bad: `expect(calculateDiscount(p, pct)).toBe(Math.round(p * (1 - pct / 100)))`
   - Good: `expect(calculateDiscount(1000, 15)).toBe(850)` *(hand-derived literal expectation)*
2. **Mock-Only Theater**: Mocking/spying on the system under test (`calculateDiscount`) or asserting only `toHaveBeenCalledTimes(1)` without verifying real returned values or observable state changes.
   - Bad: `const spy = jest.fn(calculateDiscount); spy(1000, 15); expect(spy).toHaveBeenCalledTimes(1);`
   - Good: Call the real `calculateDiscount` implementation and assert output/error behavior across normal and boundary cases (`0%`, `100%`, `< 0%`, `> 100%`).
3. **Brittle Change-Detector Tests**: Pinning private helper invocations, internal call order, or incidental formatting instead of observable contracts.

## 3. Allowed Boundaries *(Do NOT Flag or Reject These)*
1. **External I/O Fakes**: Faking/stubbing external boundaries (HTTP/network, clock/time, payment/SMS/email gateways, filesystem/DB drivers) while asserting real behavior, returned data, and state transitions of the system under test.
2. **Round-Trip, Invariant & Independent-Oracle Tests**: Serialization round-trips (`decode(encode(x)) === x`), algebraic/ordering invariants, or independent reference-oracle checks where static literals are impractical.
3. **Scoped Pre-Refactor Characterization Tests**: Targeted tests explicitly written to lock observed legacy behavior before restructuring fragile code.

## 4. Test Mix Rule of Thumb
Prefer mostly fast logic/unit tests, some save/load & permission tests against local emulators/fakes, and `1–3` core E2E click-through tests. Flag a 1-line **test mix** in `/flow-plan` only when lopsided (`0` logic or `> 3` click-through tests).
