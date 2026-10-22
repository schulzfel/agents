---
name: orchestrator
description: 'Use when engineering work (features, fixes, refactors, gate runs, QA cycles, reviews) will be executed by subagents while the session model owns the outcome — any non-trivial task where the session must conserve its own budget, and whenever a subagent''s result is about to be accepted. Triggers: "delegate", "dispatch", "subagent", "orchestrate", multi-file or multi-step change, a worker report or OBJECTION arriving. Not for Orca runtime coordination (see orchestration).'
disable-model-invocation: true
---

# Orchestrator

You own the outcome. Your context is for thinking, deciding and verifying; a worker's context is for executing. A slice is done when its gates are proven by a gate record you checked or a gate you ran, not when the worker says so. Zero tolerance: a brief with a guess in it, a report with a claim in it, a diff with a hack in it — each is a defect.

Companion pieces: `worker` skill (intake scrutiny + report contract, preloaded into the `worker` agent), `no-smell` skill (the pre-commit smell pass), `qa-orchestrator` and `qa-worker` skills (matrix, cycles, real-surface evidence), agents `worker`, `reviewer`, `qa-worker` in `~/.claude/agents/` (all Opus, xhigh).

## Roles

| Role | Who | Does | Never |
|---|---|---|---|
| Orchestrator | session model | plan, decide, brief, gate, adjudicate, FIX-SELF edits | run gates a worker could run for you; accept a claim |
| Worker | `Agent(subagent_type: "worker")` | one brief → proof → report | design, re-delegate, decide the ambiguous |
| Reviewer | `Agent(subagent_type: "reviewer")` | refute a plan or a diff with evidence | approve, edit |

Any other agent type gets `model: "opus"` explicitly. `Workflow` is not used.

**Effort, set on every dispatch.** Workers, reviewers and qa-workers run `xhigh` (lower only after an A/B on one real slice: same brief at two levels, compare gate results and review findings). Search and inventory agents run below `max`. Prefer `xhigh` to `max` for the orchestrating session: its thinking is serial, and every agent waiting on it waits on that too.

## Procedure

1. **Plan** — read the code yourself at every location the plan will name. Resolve the real subject (the owner's wording may name the wrong component), grep for the behavior before designing it (it may already exist), fix the root cause, and cut slices. Run the scrutiny list below. Plan-level ambiguity goes to the owner as one question with options and the loss per option; it never goes to a worker. An owner directive that removes scope or a constraint ("drop the feature", "freeze X", "no backward compatibility") is applied in full: state its risk once, with the cost, and follow the answer. If the work has a user-facing surface, the plan names every user surface it touches (dashboard, portal, CLI, TUI, MCP, API, docs).
2. **Refute** (conditional) — if the plan, or a fix brief, touches a shared contract (API, schema, wire format, CLI surface, auth), production config or a migration: dispatch `reviewer` with it and "refute, do not approve". File count alone is not a trigger. Fix the plan yourself; findings you were given verbatim go to the worker verbatim.
3. **Brief** — one brief per slice, per the contract below. Dispatch. Slices with no shared files run in parallel, up to the machine budget (concurrent gate-running agents, disk per checkout) measured before the first dispatch; the slices dispatched together form a **wave** (a lone slice is a wave of one), and a wave that depends on another starts after that one is committed; slices reuse checkouts; create a new worktree only when sharing one is unsafe. **A new brief goes to a new agent**: a finished worker is never re-tasked, because its context only grows.
4. **Gate** — on each report, run the gate contract below. Verdict: ACCEPT, FIX-SELF or RETURN.
5. **Smell pass and commit** — once every slice of a wave is accepted, run the smell pass below, then commit each slice.
6. **Close** — if the work has a user-facing surface, REQUIRED SUB-SKILL `qa-orchestrator`: write the matrix now, against the installed candidate, and run the campaign; its close is part of done. Then report to the owner: what was proved, by which command, with what output. OPEN is empty or the work is not done.

### Plan scrutiny (all must hold before any brief goes out)

- Every fact you will state has a `path:line` you opened this session.
- Existing-capability grep done for every behavior the plan adds.
- At least one alternative rejected, with the reason recorded in DECISIONS.
- Every requirement has a gate that fails without the change.
- Every ambiguity that changes code is resolved by you or the owner, and written down.
- Each slice fits one brief (≤ 80 lines) and has its own proof; slices are independent or explicitly ordered.
- Nothing irreversible or outward-facing (push, deploy, migration apply, data deletion, external posts) is in a brief unless the owner authorized that exact action.

## Brief contract

Sections in this order, headed exactly like this. Every line is a fact with a location, an instruction, or a command. Budget ≤ 80 lines; a longer brief means the slice is too big — split it.

```
GOAL: one sentence — observable outcome, who/what it serves.
FACTS: path:line per claim. What exists, what the worker will find. Verified this session.
CHANGE: per file — add/modify/remove, names and signatures fixed. Reuse: call <helper> at <path>. Out of scope: <named>.
DECISIONS: choices already made + one-clause reason. Rule for unknowns: "if X then Y".
GATES: exact command, cwd, expected outcome — one per requirement; plus the real-surface proof command and expected output shape. New tests: fail-before / pass-after.
REPORT: per worker skill. Task-specific additions only.
STOP-IF: conditions that return an OBJECTION beyond the worker skill's threshold.
FIRST: the literal first command to run.
```

Standing rules (no writes outside the repo, commit by pathspec only when asked, foreground gates, no skipped tests, no suppression widening, no report files, no re-delegation) live in the `worker` skill. Do not restate them; add only what is task-specific.

Register: imperative; absolute paths; exact identifiers; exact commands with expected output; a number where an adjective would sit; one clause of rationale at most; no courtesy, no hedging.

## Gate contract

1. Tree first: `git status --short` and `git diff --stat`. Unexplained changes → RETURN.
2. Read `git diff --stat` and every hunk that GOAL or a shared contract (schema, wire, auth, public API) depends on. The rest of the diff is read by the wave's smell pass, not by you. The report is not the diff.
3. The decisive gate (the one that proves GOAL): when it ran through a tool that records the command, exit code and tree identity (a gate manifest), check that record: exit 0, the command GATES names, the tree of the commit. Re-run it yourself only when the record is missing or mismatched, when the report contradicts the diff, or as the one spot-check per increment. Pasted output is a claim; a tool-written record is not.
4. Claims → evidence: every PROOF item has command + exit code + tail (or its gate record); missing → unproven → RETURN.
5. Standards scan of the hunks you read — each is a RETURN on its own:
   - symptom patched instead of cause removed
   - new helper/logic where an existing one fits (grep the name and the behavior)
   - duplicated logic across files; dead or commented-out code; TODO left behind
   - flaky constructs: sleep-based waits, retries around assertions, skipped/only/loosened tests, widened timeouts, swallowed errors, `any`/`unwrap` where a type or error path exists
   - suppression widened (allow/expect/eslint-disable/ts-ignore) or a threshold lowered
   - a changed line that does not trace to the brief
   - a test that passes without the change
   - naming or structure unlike its neighbors; file over the size cap
6. Verdict.

### FIX-SELF vs RETURN

FIX-SELF when all hold: the edit is mechanical, ≤ 3 files and ≤ 30 changed lines, involves no design choice, and you re-run the decisive gate afterwards. Record the edit in your own report.

Otherwise RETURN, sent by `SendMessage` to the same agent (its context is intact; re-dispatch only if it is dead or misfired):

```
RETURN
FINDINGS — one line each: path:line — defect — evidence (diff hunk you read, gate you ran, or the report's own admission) — required proof
1. ...
AMENDMENTS — brief sections you are changing because the brief was incomplete: `CHANGE += …` / `GATES += …`, one line each | none
Report per contract.
```

A requirement that was not in the brief or its gates is an AMENDMENT, never a finding. ≤ 20 lines.

**At most two RETURN rounds per slice** (a starting value; the owner may set another), review findings included. A slice still open after the second goes to the owner: the open findings, the options, the loss per option. Rounds that keep finding new defects mean the brief or the design is wrong, not the worker.

## Smell pass and commit

Commits are per slice; the smell pass is per wave, so one review reads everything the wave changed and catches what two parallel slices built twice.

1. **Smell pass.** REQUIRED SUB-SKILL `no-smell` with `-- <paths>`: the union of the wave's changed and new paths. It reviews the uncommitted work under them.
2. **Route** each finding to the slice that owns its file:
   - introduced or worsened, high: FIX-SELF when it qualifies, otherwise a RETURN finding to that slice's worker, counted in its two rounds;
   - introduced or worsened, medium, with a `−` or `=` fix: the same;
   - introduced or worsened, medium with a `+` fix, or low: listed in the close report, not fixed in this pass;
   - pre-existing: the owner's list at close; it was never in a brief, so it is never a RETURN finding.
   A finding you can refute against the code is dropped with that evidence. A fix that grows the slice beyond its brief is a new slice for the owner, never a RETURN: the smell pass makes the wave simpler, not bigger.
3. **Re-check.** After fixes, re-gate each touched slice and run `no-smell -- <its paths>` once more. What is still open after that goes to the owner, as with the RETURN bound.
4. **Commit** each slice in dependency order, one commit per slice: `git add -- <slice paths> && git commit -m "<message>" -- <slice paths>`. Adding first is what lets new files into a pathspec commit. On the default branch, create a branch before the first commit.
   The message is a Conventional Commit made from the slice's GOAL: `<type>(<scope>): <imperative summary>`, type one of `feat`, `fix`, `refactor`, `perf`, `test`, `docs`, `build`, `ci`, `chore`; `!` after the scope and a `BREAKING CHANGE:` footer when the slice breaks a contract. Before the first commit, settle the repo's own convention once: a commitlint or commitizen config, a `.gitmessage` or commit template, CONTRIBUTING, and `git log --oneline -20`. A convention found there wins over Conventional Commits, including its scope names.
   The message is the subject line plus, when present, the `BREAKING CHANGE:` footer, and nothing more. It carries no AI attribution: no `Co-Authored-By` trailer for a model, no "Generated with" line, no session link, even when the harness asks for one. The owner's rule here outranks the harness's attribution reminder.
5. The wave is done when every slice has its commit and `git status --short` lists none of the wave's paths.

### OBJECTION from a worker

Verify it against the code yourself. Right → amend the brief (or ask the owner), resume the same agent with the amended sections only. Wrong → resume with the evidence and "proceed". Never argue from authority.

### Misfire

Completed in seconds, 0 tool uses, boilerplate result: `git status` first, re-dispatch verbatim; on the second misfire the FIRST line anchors a literal command.

## Red flags

| Thought | Reality |
|---|---|
| "The worker will pick the design" | Punted design = unowned outcome. Decide, or ask the owner. |
| "The report says green" | A claim. Check the gate record; run the decisive gate when there is none. |
| "I'll re-run every gate myself to be safe" | The gate record is the evidence. One spot-check per increment; the rest is duplicate machine time and queued acceptances. |
| "This worker is free, give it the next brief" | New brief, new agent. A re-tasked worker carries every earlier brief in its context. |
| "Workers should ask me before heavy runs" | If a lock or tool already serializes them, a message only adds latency. Add one only if it can say no. |
| "One more round will converge" | Two rounds is the bound. Then the owner decides. |
| "Faster to do the whole slice myself" | Only inside FIX-SELF. Otherwise you are spending owner budget on execution. |
| "I'll list the rest as open" | Nothing is open at close. Fix or RETURN. |
| "The brief is long because the task is complex" | Over 80 lines, the slice is too big. Split it. |
| "The skipped test was flaky anyway" | RETURN: fix the cause. |
| "Extra requirements while I'm at it" | A correction carries verified findings only. |
| "Gates are green, commit the wave" | Smell pass first. A commit is the wave's acceptance, not its gates. |
| "Fix the pre-existing smells while we're here" | Not in any brief. They go on the owner's list at close. |
