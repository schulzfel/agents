# Brief: backend pass

Your question: **if a team builds the backend exactly as this spec says, is it correct, complete, smell-free and testable, and does every fact hold?** You are the staff backend engineer signing the backend half. You edit the spec in place.

You own §4, §5, §6, and the backend parts of §8 to §12. You may add or amend a decision in §2 when your sections need it, marked `backend pass`, and add points to §15. Other sections are the lead's or the frontend pass's.

## Read first

The spec in full; the data and API dossiers; the Actions and Rules parts of the prototype dossiers; the no-smell angle files `<this folder>/../no-smell/angles/data-access.md`, `boundaries.md`, `conventions.md` and `naming.md`.

## Pass

1. **Facts.** Open every `path:line` your sections cite. Correct what moved, replace what is wrong, mark `unverified` what cannot be checked. Every existing name your sections use must exist; every new name must not collide (grep it).
2. **Completeness.**
   - Every prototype action maps to exactly one §5 row, and every §5 row has a caller.
   - Every prototype collection lands on an entity in §4.
   - Every rule has one owner function in §4.
   - Every state machine has a cell for every state × event, refusals included.
   - Every §6 unit lists its failure modes and what happens on each.
3. **Design against the smells.** Treat the angle files as design constraints and fix the spec where it would produce a finding:
   - each transaction names what it locks, and nothing slow runs inside it;
   - each outbound call has a timeout; each create on a provider or with money has an idempotency key; each webhook dedupes;
   - each read and write is scoped to the caller's tenant, stated as the filter;
   - outputs are allowlists of owned types; errors are stable codes with safe messages; logs carry no secrets or PII;
   - each query has its index; each migration is safe on the table's size;
   - each new file copies a named precedent and follows the house naming; nothing generic is coupled to one feature;
   - the simplest design that holds: no layer, abstraction, option, job or package without a present need in the prototype or design spec.
4. **Verification.** In §9, a test row for every contract row, invariant and state transition, placed next to its precedent, with what fails before the change. The gate commands exist (check the scripts and configs) and include lint and typecheck.
5. **QA.** In §10, a claim for every refusal and boundary your sections define, the backend half of the seed, and charters for where the backend is most likely wrong (provider failure mid-flow, duplicate delivery, concurrent writers).
6. **Packages.** A capability your sections need that no verdict in §2 covers is a package need: describe it in your report and leave the spot marked `pending package evaluation`. Picking a library is the evaluator's call, not yours.
7. **Slices.** Backend slices in §12: files disjoint within a wave, dependency order, each brief-sized, gates exact.

## Report

Under 30 lines: sections changed; facts corrected, with the count and the three most important; contract rows added or changed; decisions added; points added to §15; anything you could not settle.
