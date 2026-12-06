# Prune-tests rubric

Read by `/prune-tests`' audit agents and over-cut reviewers, and by `/test-signal` for the question, the classes and the keep areas. A rule the repository documents about its own tests outranks anything here.

## The question

Does this test name a realistic production bug that someone would fix soon after noticing it, and that types, schemas, lint and the other tests would miss?

If yes, the test is worth its cost. If no, it is low-value. In a prune it becomes a delete candidate, and it needs the evidence its class asks for below; a candidate without that evidence is a keep.

## Low-value classes

| Class | What it looks like | Evidence a deletion must carry |
|---|---|---|
| `type-redundant` | Asserts a shape, a required field or a return type the compiler or a schema already enforces. | The type or schema, as `path:line`. |
| `restates-source` | Repeats a literal default, a copy string, a log or error wording, or walks a lookup table and asserts each entry. | The source line holding the same literal. |
| `mock-mirror` | Asserts a mock was called with what the test handed it, mocks every collaborator and then inspects the mocks, or sets up a mock the code under test never reads (the test cannot fail). | Which collaborators are mocked and what real code still runs; for cannot-fail, the code path showing the mock is not read. |
| `duplicate` | The same case at a second layer, call site or client, or a sibling that differs only by a literal. | The surviving test, as `path:line`, that runs the same production function and asserts at least as much. Where its inputs differ, why the difference cannot change the branch taken. |
| `redundant-row` | A table row that takes the same branch as a row that stays. | The kept row and the branch both rows take. |
| `trivial` | A forwarding wrapper, a getter, or a happy path that every other test of the module already runs. | The tests that already run it. |
| `passthrough` | An error tag, cause or context carried through unchanged, usually over a mock harness. | The code that passes it through, and the test of the place the error is actually produced or handled. |
| `exotic` | Rare encodings, symlink swaps, multi-way races, where the outcome of getting it wrong is harmless. | Why the outcome is harmless. |
| `cosmetic` | Copy, ordering, spacing, thresholds, focus or styling. | None beyond the class. |
| `real-time` | Sleeps on real time, polls, or asserts elapsed wall-clock time. A test on a deterministic or fake clock that checks expiry, ordering or a race is not in this class. | The sleep or the wall-clock assert. |
| `smoke` | "Renders", "does not throw", "returns something". | None beyond the class. |
| `dead-helper` | Tests code that has no production caller. The code goes with the test. | A repository-wide search showing zero callers outside tests. |
| `tooling` | Internals of a dev or CI script whose failure nobody would hotfix. | Who runs the script and what breaks if it is wrong. A script that deletes, migrates or deploys is not in this class. |

## Keep areas

A test in one of these areas is never cut on its class alone. Cutting it needs a named twin and a read of the production code.

- Authentication, permissions, scopes, secrets, tenant isolation.
- Data loss or corruption: persistence, migrations, backfills, destructive operations.
- Wire and protocol correctness: parsing external formats, provider or API translation, signatures, idempotency.
- Money: billing, quotas, limits.
- Stuck or lost work: queues, retries, delivery, replay, lifecycle races fixed with a deterministic clock.
- Version control and deploy safety.
- Documented guards: a test that docs, CI config or a comment name as a perf, budget, bundle or upgrade guard.
- Whatever else the repository's own rules name as high-consequence.

## Hard rules for pruning

1. **Sole guard.** A test stays when it is the only one to run a function, the only check of a guard, the only test of one branch of a choice, or the only proof of a past fix.
2. **Fix commits.** A test whose adding commit is a fix stays, and gets a `regression: #NNNN <fix subject>` comment above it when its name does not say what bug it pins. The one exception is a surviving test that repeats the same assertion exactly; name it.
3. **Table floors.** A thinned table keeps two to four representative rows, at least one row per implementation branch, and every row a fix added.
4. **Same function, or not a duplicate.** Two tests with the same name over two implementations (a web and a mobile version, a Go and a Rust client) are not duplicates. A duplicate needs the same production function.
5. **Cost does not decide.** Timings rank where to look first. A test is never deleted for being slow, flaky, failing or simple. A flaky test is fixed or quarantined, which is a different job.
6. **Whole units only.** A delete removes a whole case, a whole row or a whole file. Thinning the assertions of a test that stays is not pruning.

## Inventory row for pruning

One row per candidate, tab-separated:

```
file	case	verdict	class	evidence	adding_commit	note
```

- `case`: the suite path and title as written in the file, plus the occurrence number when the title repeats. For a row, the table's title and the row's label or index.
- `verdict`: `delete-file`, `delete`, `trim-row` or `keep`.
- `evidence`: what the class asks for, as `path:line` references.
- `adding_commit`: the short hash and subject of the commit that added the case.
- `note`: for a `keep` that looked like a candidate, the hard rule or keep area that saved it.
