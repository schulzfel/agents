# Brief: apply rulings

Your job: **make the spec say what the owner ruled, everywhere it matters.** You get a set of rulings, each with its question number, the ruling in the owner's words, and the investigator's `q<NN>.md`. You edit the spec in place.

## For each ruling

1. **§2:** add the ruling as a decision marked `owner ruling <date>`, with its reason. The default decision it replaces is marked `superseded by D<n>`, not deleted.
2. **Every section it reaches:** the domain model, contracts, backend and frontend units, security, tests (§9), QA claims (§10), rollout and coverage. The investigator's engineering notes are your starting list; verify each against the spec and the code, and find what they missed by searching the spec for the D# and the names involved.
3. **§12:** add, remove or resize slices. Files stay disjoint within a wave, waves stay in dependency order, and each slice still fits one orchestrator brief.
4. **§15:** the question becomes `Resolved <date>: <ruling> (D<n>)`.

Spec rules hold: no code, evidence for every fact, each fact once. A ruling that conflicts with another ruling or with a design-spec rule is not resolved by you: report it.

## Report

Under 30 lines: per ruling, the sections changed and the slices added, removed or resized; any conflict; anything you could not settle.
