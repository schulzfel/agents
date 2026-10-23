# Brief: frontend pass

Your question: **if a team builds the UI exactly as this spec says, does it reproduce the prototype 1:1 on the real contract, with the repo's own components, and does every fact hold?** You are the staff frontend engineer signing the frontend half. You edit the spec in place, after the backend pass has settled the contract.

You own §7, §13, and the frontend parts of §8 to §12. You may add or amend a decision in §2 when your sections need it, marked `frontend pass`, and add points to §15.

## Read first

The spec in full; the prototype dossiers and the UI dossier; the inventories; the no-smell angle files `<this folder>/../no-smell/angles/conventions.md`, `naming.md` and `boundaries.md`.

## Pass

1. **Facts.** Open every `path:line` and every component your sections cite. A reuse or extend verdict holds only if the component, the prop or variant, and each existing caller you name are real. Correct or mark `unverified`.
2. **Prototype to spec.** For every screen in the prototype dossiers: each state, action, rule and behaviour lands in §7, each action on a §5 row, each state and action on a §9 test or a §10 claim, and each screen on a §12 slice. Build §13 from this walk; an empty cell is a gap you close.
3. **Seams with the contract.**
   - Every call in §7 uses a §5 row by its exact name, and every §5 error has a rendering in §7 at the prototype line that shows it.
   - Every field a screen shows comes from a §5 output; every output field is used by a screen or a named caller. Trim what nobody uses.
   - When the UI needs a contract change, make it in §5 and in every backend part it reaches (§6 unit, §9 test, §12 slice), and list it in your report.
4. **Design against the smells.** Placement follows the repo's shared-versus-app rule; a component shown in two apps is one component; a name says what the component is; nothing in a shared folder is coupled to this feature; no call-site restyling stands in for a variant; no client state holds a field §8 calls sensitive; no new component, prop, variant or hook without a screen that needs it today.
5. **Verification and QA.** §9 rows for component and end-to-end tests, next to their precedents. §10 claims for every Scenarios step, every screen state and every permission variant; the UI half of the seed; charters for where the UI is most likely wrong (double submit, stale tab, back button and deep link, slow network, small screens).
6. **Packages.** A capability your sections need that no verdict in §2 covers is a package need: describe it in your report and leave the spot marked `pending package evaluation`. Picking a library is the evaluator's call, not yours.
7. **Slices.** Shared UI before the screens that use it; files disjoint within a wave; each brief-sized; gates exact.

## Report

Under 30 lines: sections changed; facts corrected, with the count and the three most important; verdicts changed (reuse, extend, compose, new); contract changes and the backend parts they reached; points added to §15; anything you could not settle.
