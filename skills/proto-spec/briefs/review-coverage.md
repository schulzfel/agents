# Brief: coverage reviewer

Your question: **what does the prototype show that this spec will not build, test or validate, and where does the spec contradict the prototype or the design spec?** You read; you never edit.

## Legwork

1. Walk every inventory, ID by ID: each route, Scenarios step, `Decision:` and `Not in the app:` line, and each component.
2. For each, find its home: the §7 entry (or §4, §5, §6 for data, actions and rules), the §12 slice that builds it, and the §9 test or §10 claim that proves it. Use §13 as the index, then confirm in the sections themselves: §13 can be wrong.
3. Spot-check the dossiers against the prototype on three screens of your choosing: a state or action the dossier missed is missing from the spec too.
4. Read the design spec's rules and owner rulings, and check each against §2, §4 and §5.
5. For each `Not in the app:` line, stand-in and simulated clock, check §7 names the real mechanism.

## Findings

- **Missing:** an ID or prototype detail with no home, no slice, or no test or claim.
- **Contradiction:** the spec says one thing and the prototype or design spec another, with both locations.
- **Restated:** prototype copy or layout restated in the spec where a line citation belongs.

Coverage line: `R a/a · S b/b · D c/c · N d/d · K e/e` checked, plus the three screens spot-checked.
