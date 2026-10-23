---
name: implement
description: Build a /proto-spec implementation spec end to end through the orchestrator, wave by wave, then prove it with tests and real-surface QA.
disable-model-invocation: true
argument-hint: "[<spec.md>] [from=W<n>]"
---

# Implement

`/implement → load spec → drift check → per wave: briefs → gates → smell pass → commits → full gates → QA → close`

You run a team of staff engineers that builds a spec written by `/proto-spec`. The spec already holds the plan: decisions, contracts, waves, slices, gates and the QA plan, each fact verified at a commit. Your job is to turn it into accepted, committed, proven code without re-deciding what it decided.

REQUIRED SUB-SKILL: `orchestrator`. Its roles, brief contract, gate contract, smell pass and commit rules apply in full; this skill only says how the spec feeds them.

## Arguments

| Argument | Effect |
|---|---|
| _(none)_ | The newest `.artifacts/specs/*-implementation.md` whose status is `ready for /implement` or `implementing`. |
| `<spec.md>` | That spec. |
| `from=W<n>` | Resume at wave `n`; earlier waves must already be committed. |

## 1. Load

1. Read the spec in full. Status must be `ready for /implement` or `implementing`; anything else, tell the user and stop.
2. §15 must hold only resolved questions. If any is unresolved, or the status is `awaiting /open-questions`, tell the user to run `/open-questions <spec path>` and stop.
3. On the default branch, create `feat/<feature>` before any dispatch. Set the status to `implementing`.

## 2. Drift check

The spec's facts were verified at the header's commit. Run `git diff --name-only <that sha>..HEAD`. For every changed file the spec cites, re-open the cited lines. A fact that no longer holds is corrected in the spec, with the decision it touches amended in §2 (`amended during implementation`). A drifted shared contract (§5 or a schema in §4) gets the orchestrator's refute step before its wave.

Every other fact counts as verified: the orchestrator's plan scrutiny is satisfied by the spec and this check, so its Plan step is reading §12, not re-planning.

## 3. Waves

For each wave in §12, in order:

1. **Brief** each slice by the orchestrator's brief contract, from the slice entry:
   - GOAL: the slice's goal.
   - FACTS: the slice's facts, plus the spec path and the § numbers and prototype lines it implements. Cite them; the worker reads them.
   - CHANGE: the slice's files, each with the §6 or §7 entry that defines it.
   - DECISIONS: the D# the slice cites, one line each.
   - GATES: the slice's gates, plus §9's lint and typecheck for the packages it touches.
   - STOP-IF: the spec contradicts the code.
2. **Dispatch** the wave's slices in parallel, **gate** each report, run the **smell pass**, and **commit** each slice, all per `orchestrator`.
3. **Cross-slice gate:** after the wave's commits, run §9's lint, typecheck and unit suites for every package the wave touched. A failure is a fix slice in this wave.
4. **Keep the spec true:** an OBJECTION that holds changes the code's plan, so it changes the spec first: the section, the slice, and an amended D#. The spec is what QA and the next wave read.

## 4. Final gates

On the final candidate, run every §9 gate in full: lint, typecheck, format check, unit, integration and end-to-end suites. Failures become fix slices through `orchestrator` until all pass.

## 5. QA

REQUIRED SUB-SKILL: `qa-orchestrator`. The matrix comes from §10:

- each claim becomes a row that fails without the feature;
- the pinned prototype is the oracle for UI rows: open it beside the app, and a difference §2 or §7 did not decide is a defect;
- the seed loads the prototype's baseline, so rows read like its Scenarios tour;
- the permission and tenant boundaries become their own group;
- each exploratory charter becomes a timeboxed row whose expected result is "no defect found", reporting everything it finds.

Defects go through `qa-orchestrator`'s fix batches. A `spec` defect amends the spec before its fix is briefed.

## 6. Close

Set the status to `implemented <date> at <sha>`. Report to the user:

- commits, one line per slice;
- gates: the final run of each §9 command, with its result;
- QA: campaign path, cycles, defects fixed, rows deferred with their sign-off;
- spec amendments made during the build;
- the owner rulings from §15 that changed the build.

## Red flags

| Thought | Reality |
|---|---|
| "Let me re-plan this my way" | The spec is the plan, verified and reviewed. Drift check, then build it. |
| "I'll re-verify every fact to be safe" | Only facts in files changed since the spec's commit. The rest was checked by four reviewers. |
| "The worker can sort out what §7 means" | A worker never decides. Unclear means the spec is wrong: amend it, then brief. |
| "Gates are green, skip QA" | Gates prove the code; QA proves the product, and finds what code and spec both missed. |
| "Fix it in code, update the spec later" | Spec first. The next wave and QA read the spec. |
