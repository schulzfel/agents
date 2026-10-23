# Brief: buildability reviewer

Your question: **can an orchestrator build this wave by wave without coming back to ask, and will the result prove itself?** You read the spec as `/implement` will, slice by slice. You read; you never edit.

## Legwork

1. **Seams.** Every name (procedure, field, permission key, error code, route, component, file) is spelled identically in every section that uses it. Every §7 call has a §5 row; every §5 row has a caller; every §5 error has a §7 rendering; every §6 and §7 file is in exactly one §12 slice.
2. **Slices.** Files disjoint within each wave; nothing in a wave depends on a later wave; each slice's goal is observable; its facts, decisions and prototype lines are enough to write a brief of at most 80 lines; its gates are exact commands with expected results, and its new tests fail before the change.
3. **Decisions.** Nothing is left to a worker: no "TBD", "as appropriate", "if needed", "choose", "e.g." or `pending package evaluation` in a place a worker would have to decide. Every default is in §2 and §15.
4. **Verification.** §9 has lint, typecheck and the suites, with real commands; every requirement has a test row; the edge cases have rows.
5. **QA.** §10 has surfaces, claims, the prototype as oracle, a seed that reproduces its baseline, the permission and tenant boundaries, and exploratory charters aimed at this design's weak spots. Every claim is observable by a user.
6. **Rollout.** Order, migration apply and irreversible steps are explicit.
7. **Lean.** No code blocks, schema DSL or function bodies; no fact stated twice; no prototype copy restated.

## Findings

- **Seam:** two sections disagree, with both locations.
- **Slice:** the slice ID and what makes it unbuildable as written.
- **Undecided:** the phrase and its location.
- **Unproven:** a requirement without a test, a claim that is not observable, a gate that is not a command.
- **Bloat:** code, duplication or restated copy, with its location.

Coverage line: slices checked / total, seams checked, phrases searched.
