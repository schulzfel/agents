---
name: no-smell
description: 'Smell review of changed code with 4 read-only agents: pattern deviation, debt accumulation, placement, naming, fake generics, over-engineering, duplication, locks and awaits, provider and error leaks, logging. Reports findings, edits nothing. Use for "no-smell", a smell or code-quality review of a branch, PR or path, and the orchestrator''s pre-commit smell pass.'
argument-hint: "[<path> | <branch> | <PR#> | -- <paths>]"
disable-model-invocation: true
---

# No smell

`/no-smell → scope → 4 read-only review agents in parallel → merge → report → ledger`

You are reviewing code the way a staff engineer who owns this codebase for the next five years reviews it. What matters is whether the code fits the house, says what it is, costs what it should, and keeps what is private private. Names carry the most weight: a name, a type or a comment is a claim about scope and behaviour, and a false claim is a finding.

The goal is less code that says more. A smell is fixed by the smallest change that removes it, and the best fixes subtract: delete, inline, rename, move, reuse what exists. Code built for needs nobody has yet is a smell of its own. A review that leaves the codebase bigger than it found it has failed, however many findings it closed.

The run edits no code; whoever invoked it (the user, or the orchestrator's smell pass) picks what to fix. Its one write is the debt ledger (Phase 4).

## Phase 0: Scope

| Argument | Mode | Scope |
|---|---|---|
| _(none)_ | diff | `git diff @{upstream}...HEAD` (or `git diff main...HEAD` when there is no upstream), plus uncommitted work from `git diff HEAD`, plus untracked files from `git status --porcelain` as new files. The review usually runs before the commit. |
| `<branch>` | diff | `git diff main...<branch>` |
| `<PR#>` | diff | `gh pr diff <PR#>` |
| `-- <paths>` | diff | Pre-commit: only the uncommitted work under these paths, from `git diff HEAD -- <paths>` plus untracked files under them. The base commit is `HEAD`. |
| `<path>` | audit | Every source file under the path as it stands. |

Leave generated files out of scope: lockfiles, codegen output, build artifacts, vendored code, snapshots. Write down the scope as the command(s) that reproduce it, the base commit (the merge-base in diff mode), and the file list. If the scope is empty, say so and stop.

Read `.artifacts/no-smell/ledger.md` if it exists: its last run's counts are the baseline for trends in Phase 2.

## Phase 1: Review (4 agents in parallel)

Launch the 4 agents in a single message so they run concurrently, with `subagent_type: "reviewer"` (this repo's read-only agent). Where `reviewer` is not installed, use `general-purpose`; the brief's read-only line keeps it read-only.

Each agent gets the brief below with its angle file. Give the absolute path of the angle file (this skill's folder + `angles/<file>`), so the agent reads its lane itself and your context stays free for the merge.

| Agent | Angle file | Lane |
|---|---|---|
| Conventions and reuse | `angles/conventions.md` | pattern deviation, debt continuation, placement and layering, import cycles, naming conventions, duplication, second library, dead code, test placement, logging style |
| Naming truth and abstraction | `angles/naming.md` | false and vague names, lying types, lying comments, magic values, fake generics, altitude, over-engineering, nesting |
| Data access and concurrency | `angles/data-access.md` | lock scope and duration, missing timeouts, unsafe retries, sequential awaits, N+1 and repeated I/O, missing indexes, hot-path blocking |
| What leaves the system | `angles/boundaries.md` | cross-tenant reads, provider leaks, over-fetching, unvalidated input, error leaks, sensitive logs |

The brief, with the slots filled:

```
You are one of 4 read-only reviewers in a /no-smell run. Read your angle file first and review only its lane:
<absolute path to angles/<file>>

Mode: <diff | audit>
Scope: <diff command(s), or "audit of <path>">
Base commit: <merge-base sha, diff mode only>
Files: <file list>

Read-only: inspect with Read, Grep, git and the analyzers your angle file lists. Create, edit and delete nothing in the source tree.

Before judging, read the repo's own rules: CLAUDE.md, AGENTS.md, CONTRIBUTING, docs/adr, a glossary, lint config. A documented rule outranks the majority pattern.

Tools first: run each analyzer your angle file lists that the repo already has (a package.json script, a config file, a binary in node_modules/.bin or on PATH), and skip the ones it lacks. Their output is your first evidence; your own reading goes to what they cannot see. Name the tools you ran and the ones you skipped.

Every finding carries evidence you looked at: tool output, the precedent it breaks, the call sites, or the trace it follows, as path:line. A finding without evidence is an opinion; drop it.

Report what a staff engineer would block a merge for, or what will spread if the next change copies it. Taste is not a finding, and neither is a smell whose fix costs more than the smell.

In diff mode, label each finding's origin by comparing with the base commit (git show <base>:<path>, git blame):
- introduced: the change creates it;
- worsened: it existed and the change adds another instance or widens it;
- pre-existing: it sits in a file in scope, unchanged by the change.
In audit mode every finding is pre-existing; leave the label out.

Return a list, one entry per finding:
- file:line
- smell: the smell's name from your angle file
- key: a short stable kebab-case name for the pattern (e.g. raw-fetch-without-client), the same for every instance
- severity: high | medium | low (your angle file says which)
- origin: introduced | worsened | pre-existing (diff mode)
- count: instances of this key in the repo, for debt and duplication smells
- summary: one line
- evidence: path:line references and what they show
- cost: what is duplicated, wasted, exposed or harder to maintain, concretely
- fix: the smallest change that removes the smell, named precisely (the helper to call, the name to use, the folder to move to), prefixed with its weight: `−` removes code, `=` renames, moves or swaps for something existing, `+` adds code. A `+` fix that adds an abstraction, layer, file, type, option or dependency is only for a high finding, with one line on why nothing smaller works.

Then: the tools you ran and skipped, and one line per smell in your lane that you checked and found clean.
```

The phase is done when all 4 agents have returned.

## Phase 2: Merge

1. **Dedup.** Findings that point at the same line or the same mechanism become one, keeping every angle that raised it.
2. **Verify every high.** Open the cited path:line for each high finding and confirm the evidence says what the agent claims. Downgrade or drop what does not hold, with the reason.
3. **Drop** findings without evidence, findings outside the scope, findings that contradict a documented repo rule, and findings whose fix is heavier than the smell: a `+` fix below high goes to the Dropped line unless a smaller fix exists. Keep a one-line note of each drop.
4. **Group by key.** Several findings with the same key become one entry listing every location.
5. **Trend.** For each key in the ledger's last run, compare its count with this run's: up, down or gone.

## Phase 3: Report

```
## /no-smell: <scope in a few words> (<N> files, <diff | audit>)

<One-sentence verdict: the single most important thing to fix.>

### High
1. `path:line` · <smell> · <introduced | worsened> · <summary>
   Evidence: <path:line references and what they show>
   Cost: <cost>
   Fix: <−|=|+> <fix>

### Medium
...

### Low
...

### Pre-existing
<n>. `path:line` · <smell> · <severity> · <summary> · Fix: <−|=|+> <fix>

### Trend
<key>: <previous count> → <count> (<date of previous run>)

Tools: <ran> · skipped: <skipped>
Clean: <smells checked and found clean>
Dropped: <count>, <one-line reason each>
```

Introduced and worsened findings go under their severity; pre-existing ones go in their own section, one line each, so they never bury what the change did. In audit mode every finding is pre-existing, so use the severity sections and leave out the Pre-existing section. Number the findings across all sections so the user can answer "fix 1, 3, 7". Leave out empty sections, and the Trend section on a first run.

## Phase 4: Ledger

Append this run to `.artifacts/no-smell/ledger.md` in the reviewed repo, newest run on top:

```
## <YYYY-MM-DD> · <diff | audit> · <scope> · <HEAD sha>
| key | smell | severity | count | locations |
|---|---|---|---|---|
| <key> | <smell> | <severity> | <count> | <path:line, ...> |
```

One row per key that survived the merge. Write the ledger only when `git check-ignore -q .artifacts/no-smell/ledger.md` succeeds; otherwise add `Ledger: skipped, .artifacts/ is not gitignored` to the report.
