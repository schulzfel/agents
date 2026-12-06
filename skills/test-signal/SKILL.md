---
name: test-signal
description: 'Review the tests a change adds or grows and flag the ones not worth their permanent cost: type-redundant checks, mock mirrors, restated copy, the same case at a second layer, a new case or file where an existing table fits, redundant rows, exotic and cosmetic edges. Read-only: each finding names one concrete fix (delete, fold into an existing case, keep one layer, move down a layer) and the review never asks for more coverage. Use for "test-signal", "are these new tests worth keeping", a review of the tests on a branch, a PR or uncommitted work, and before committing a fix that came with new tests.'
argument-hint: "[<branch> | <PR#> | -- <paths>]"
---

# Test signal

`/test-signal → scope → read each new test against the keep bar → report`

A suite grows one reasonable test at a time: each fix adds a case, the same case lands at several layers, and copy gets its own assertions. Every one of them runs on every change from then on. This review holds the tests a change adds to one bar, so the suite grows only by tests that would catch a bug someone would fix.

It asks only for fewer or smaller tests. It never asks for more coverage, and it never judges tests the change did not add.

The run edits nothing; whoever invoked it picks what to fix. To triage tests that are already in the suite, use `/prune-tests`.

The low-value classes and the keep areas are in `/prune-tests`' rubric beside this folder: `<this folder>/../prune-tests/rubric.md`. Read its sections "The question", "Low-value classes" and "Keep areas" before reviewing. Its evidence column, hard rules and inventory format are for pruning and do not apply here.

## Phase 0: Scope

| Argument | Scope |
|---|---|
| _(none)_ | `git diff @{upstream}...HEAD` (or `git diff main...HEAD` when there is no upstream), plus uncommitted work from `git diff HEAD`, plus untracked files. The review usually runs before the commit. |
| `<branch>` | `git diff main...<branch>` |
| `<PR#>` | `gh pr diff <PR#>` |
| `-- <paths>` | Only the uncommitted work under these paths: `git diff HEAD -- <paths>` plus untracked files under them. |

From the diff, keep the test files and list the candidates: new test files, added cases, added table rows, and cases whose body grew. A test the change moves, renames or deletes is not a candidate.

Count the net cases the change adds with one pattern per language (`it(`/`test(`, `func Test` and `t.Run(`, `#[test]`), and note every new test file. If there are no candidates, report `No tests added or grown` and stop.

Read the repository's own rules: CLAUDE.md, AGENTS.md, testing docs. A documented rule outranks this skill, and the high-consequence areas the repository names join the rubric's keep areas.

## Phase 1: Review

For each candidate, read three things before judging: the test, the production code it exercises, and the tests that already exist around that code (the same file, the module's other test files, and the tests of any shared helper the change touches).

### The keep bar

A new test stays only when both hold:

1. It catches a realistic regression that types, schemas, lint and the existing tests miss.
2. Users would hit that regression and someone would drop work to fix it, or it guards one of the keep areas.

Proof of a fix is not a permanent test. A fix needs proof (a repro, a temporary test, a trace, a before and after), and the proof test is committed only when it clears the bar. A change that adds no tests is a valid outcome.

### What to flag

- **A low-value class.** The test falls in one of the rubric's classes: `type-redundant`, `restates-source`, `mock-mirror`, `trivial`, `passthrough`, `exotic`, `cosmetic`, `real-time`, `smoke`, `tooling`.
- **Repeated across layers.** The same case added at two layers, at several call sites of one shared helper, or in two clients that call the same function. One test stays, at the lowest layer that fails without the change; for a shared helper, one representative caller.
- **A new case where an existing one fits.** An existing case or table already covers the behavior, and the change adds a new `it` beside it. The fix is a row or an assertion there.
- **A new file for one fix.** A standalone test file created for a single bug fix, when the module already has a test file.
- **Redundant rows.** Several added rows that take the same branch.
- **Wrong tier.** Pure logic tested through a browser, end-to-end or real-service test. The logic gets a unit test beside it; the expensive tier is for behavior that needs it.

### What to leave alone

- Focused tests of a new module's core behavior.
- Failure and retry propagation paths. A check that an error reaches the caller is not a copy test.
- One ordinary row added to an existing table.
- Distinct branches of a keep area that no existing test covers.
- Separate tests that cover different outcomes. Do not ask to fold them for tidiness.
- Two tests with the same name over two implementations. A duplicate needs the same production function.

Every finding carries what you read: the existing test that already covers the case, the source line a literal restates, or the type that makes the check redundant, as `path:line`. A finding you cannot support that way is dropped.

## Phase 2: Report

```
## /test-signal: <scope in a few words>

<One sentence: how much the change grows the suite and whether that growth holds up.>

Suite delta: <+n> cases, <+n> rows, <n> new test files (<paths>)

### Findings
1. `path:line` "<case title>" · <class or rule> · <summary>
   Evidence: <path:line references and what they show>
   Fix: <delete | fold into `path:line` "<existing case>" | keep only the <layer> test at `path:line` | move down to `<path>` | drop rows <labels>>

### Kept
<n> added tests clear the bar: <one line on what they guard>
```

Number the findings so the invoker can answer "fix 1, 3". Each finding has exactly one fix. When there are no findings, the report is the header, the delta line and `All clear`.
