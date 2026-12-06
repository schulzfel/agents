---
name: prune-tests
description: 'Triage a test suite and delete the tests that give no signal: type-redundant checks, mock mirrors, restated literals and copy, duplicates with a surviving twin, redundant table rows, exotic and cosmetic edges, tests of dead helpers. Audits against one rubric, runs a separate over-cut review that restores sole guards and regression tests, applies the deletions, removes the dead code they leave, and proves it with before/after counts. Use for "prune tests", "remove low-value tests", "delete useless tests", "the suite is slow and noisy", or a test-suite audit of a path or package. For the tests a change adds, use test-signal.'
argument-hint: "[<path>] [--report]"
---

# Prune tests

`/prune-tests → scope and baseline → audit against the rubric → over-cut review → apply → dead-code follow-through → verify → report`

A test earns its place by naming a realistic production bug that someone would fix soon and that nothing else catches. The rest costs run time, flakes and review attention. This run finds the rest, proves each deletion with evidence, and leaves the suite smaller with the same guards.

Two failures are possible and the second is worse: leaving noise in, and cutting the only guard of a real behavior. The audit is tuned to find candidates; the over-cut review exists only to save tests. Never merge the two into one pass.

The rubric is in `rubric.md` beside this file. Read it before Phase 1 and hand its absolute path to every agent.

This run triages tests that are already in the suite. To review the tests a branch, a PR or uncommitted work adds, use `/test-signal`, which holds them to the same rubric and edits nothing.

The run edits the working tree and stops there. It does not commit, branch or open a pull request unless the invoker asked for that.

## Phase 0: Scope and baseline

| Argument | Scope |
|---|---|
| `<path>` | Every test file under the path. |
| _(none)_ | Every test file in the repository. |
| `--report` | Stop after Phase 2 and report the inventory. Nothing is edited. |

Leave generated and vendored tests out of scope.

Before auditing:

1. **Read the repository's own rules**: CLAUDE.md, AGENTS.md, testing docs, CI config. Write down the high-consequence areas they name and every documented guard (a test that docs, CI or a comment name as a perf, budget, bundle or upgrade guard). These join the rubric's keep areas.
2. **Count.** Pick one pattern for a case declaration per language (`it(`/`test(`, `func Test` and `t.Run(`, `#[test]`) and count files, cases and table rows in scope. The same pattern gives the after count.
3. **Baseline run.** Run the tests in scope on the unmodified tree with the repository's own command. Record the pass and fail counts, the names of the tests that already fail, and per-file timings where the runner reports them. Timings rank where to look; they never decide a verdict.
4. **Inventory file.** Create a TSV in a temp directory outside the worktree (`mktemp -d`). It is the single input to Phases 2 and 3.

If the scope has no test files, say so and stop.

## Phase 1: Audit

Split the scope into batches of about 20 test files, by package or directory, and give each batch to a read-only agent, all launched in one message. With 10 files or fewer, audit them yourself. Use the harness's read-only reviewer or explorer agent; where there is none, run the batches yourself in sequence.

The brief, with the slots filled:

```
You are auditing one batch of test files in a /prune-tests run. Read the rubric first:
<absolute path to rubric.md>

Repository rules that outrank it: <the high-consequence areas and documented guards from Phase 0>
Files: <file list>

Read-only: create, edit and delete nothing.

For every case and table row in your files, ask the rubric's question. For each one that fails it, read the production code it exercises, then return an inventory row with the evidence its class requires. A candidate you cannot give evidence for is a keep; do not list it.

For every candidate, find the commit that added it:
git log -S'<case title>' --reverse --format='%h %s' -- <file> | head -1
If that commit is a fix, the verdict is keep (hard rule 2) unless you can name a surviving test that repeats the same assertion exactly.

Before marking a duplicate, open the test you name as its twin and confirm it runs the same production function and asserts at least as much.

A file is delete-file only when every case in it is a delete.

Return the rows in the rubric's format, then one line per file you read and found nothing in.
```

Merge the returned rows into the inventory file. Drop rows without evidence.

## Phase 2: Over-cut review

A separate agent that did not write the inventory reviews it with one job: find cuts that went too deep. It may only move rows from delete to keep.

Give it the inventory, the rubric path and the Phase 0 rules, and this order of work:

1. Every `delete-file` row.
2. Every row in a keep area, and every row whose file or case name touches auth, permission, secret, migration, delete, billing, retry or replay.
3. Every row in class `real-time`, `mock-mirror` or `passthrough`: these classes hide real guards most often. A test on a deterministic clock that checks expiry or a race is a guard, not a timing test.
4. A sample of the rest, weighted to the files with the most cuts.

For each row it reads the test and the production code and checks the hard rules: sole guard, fix commit, table floor, same function. It returns the rows to restore, each with the rule that saves it and the evidence.

Split this across several reviewers when the inventory has more than about 200 delete rows. Apply the restores to the inventory. Keep the list of restored rows for the report.

With `--report`, go to Phase 6 now.

## Phase 3: Apply

Remove exactly what the inventory lists.

- A delete removes the whole case; a trim removes the whole row; a delete-file removes the file. Do not change the assertions of a test that stays.
- Then remove what the deletions left unused inside the test files: imports, helpers, fixtures, mocks, setup blocks, and a branch of a shared test body that no remaining row reaches.
- Add the `regression: #NNNN <fix subject>` comment above each kept regression test whose name does not say what it pins.
- For more than about 100 deletions, apply them with a script over the language's syntax tree, matching on file, suite path, title and occurrence, not by hand and not by line number. Run the type checker after: revert any row trim that narrows an inferred row type and breaks the build, and keep that table whole.

## Phase 4: Dead-code follow-through

Deleted tests leave code that only they used. Find it with the repository's own unused-code check (knip, `staticcheck`, compiler dead-code warnings, the lint config) and with a search for each symbol the deleted tests imported.

- A symbol still used inside its module loses its export or visibility and nothing else.
- A symbol with zero callers is deleted, with any package export entry that named it.
- Orphaned fixture files, test utilities and test-only dependencies go too.
- Update whatever lists test files by name: CI test lists, shard weights, coverage config, scripts, docs.

The production diff is limited to visibility changes and deletion of code with no caller. No behavior changes. If a deletion would need more than that, restore the test and say so in the report.

## Phase 5: Verify

1. Run every touched test file, and the tests the over-cut review named as twins, with the repository's own command.
2. Run the type checker, the linter and the unused-code check for the touched packages.
3. Compare failures with the Phase 0 baseline. A failure that is not in the baseline is yours to fix before reporting; a baseline failure is listed as pre-existing.
4. Recount files, cases and rows with the Phase 0 pattern, and rerun the timing on the same machine with the same command.

## Phase 6: Report

```
## /prune-tests: <scope>

<One sentence: what was removed and what it bought.>

### Counts
| | Before | After |
|---|---|---|
| Test files | | |
| Cases | | |
| Table rows | | |
| Wall time | | |

### Removed, by class
- <class>: <n> · e.g. `<file>` "<case title>", ...

### Kept against the audit
- Regression tests kept and annotated: <n> (<fix refs>)
- Restored by the over-cut review: <n> · `<file>` "<case>": <rule that saved it>
- Kept on judgement: `<file>` "<case>": <why>

### Non-test changes
- <symbol>: un-exported | deleted (zero callers) · <path:line>
- <CI list, fixture, dependency or doc updated>

### Verification
- <command>: <result>
- Pre-existing failures (also fail on the unmodified tree): <names>
- Not run: <what and why>
```

For 50 removals or fewer, add a section listing every removal with the test that covers it:

```
### Every removal and what covers it
- `<file>` "<case>": `<twin path:line>` "<twin title>". <Why differing inputs take the same branch, when they differ.>
```

With `--report`, replace Counts and Verification with the candidate counts and say that nothing was edited. Leave out empty sections.

Method drawn from the pingdotgg/t3code test prunes: #22557, #22592, #24058, #34170, #49319.
