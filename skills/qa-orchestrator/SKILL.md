---
name: qa-orchestrator
description: 'Use when a feature or fix with a user-facing surface is about to be accepted and needs real-surface QA: authoring or completing a QA matrix, planning or running QA cycles, gating cycle evidence, writing a defect list, or when the owner says QA, matrix, cycle, campaign, real-surface proof. Companion to orchestrator; rows are executed by qa-worker agents.'
---

# QA orchestrator

A campaign is one matrix, as many cycles as it takes to reach zero open defects **while each cycle converges**, and one full pass on the final candidate. The bar never moves: the campaign closes only when every row passes, or is DEFERRED (a `minor` or `note` defect the owner signed off by ID). What is bounded is cycling that does not converge (Convergence, below). You author the matrix, dispatch `qa-worker` agents per cycle, gate their evidence, write the single defect list, brief the fix batch through the `orchestrator` contract, rebuild, and run the next cycle. Workers observe and report; they never fix and never close a campaign.

REQUIRED BACKGROUND: `orchestrator` (brief and gate contracts). Surface mechanics come from the installed tools at run time (`agent-browser skills get core`; `agent-tui --help`), never from this file, a brief, or memory.

## When the matrix is written

After implementation, before cycle 1, against the installed candidate. **One matrix per increment**: the deliverable the owner accepts as a unit, never a whole multi-spec program in one campaign. Rows derive from the request's claims, not from the diff: every claim gets a row that fails without the feature, or an N/A the owner signed off. A claim the build does not match is an owner question, never a silently rewritten row. A row without an observable expectation is not a row. At Plan the only QA artifact is one line in the plan naming the user surfaces the change touches.

## Matrix contract

File `.superpowers/qa/<date>-<topic>-qa-matrix.md`. Sections in this order:

1. Title and **bundle under test**: commit or branch, then "what changed and therefore what this matrix targets", one line per change.
2. **Rules of the exercise**: pointer to the `qa-worker` skill and to the campaign brief; lane-specific overrides only.
3. **Lane**: every address, the CLI binary path and its config home, the sink and its log, retry timing that affects waits.
4. **Lane bring-up**, numbered operator steps: build and install the candidate, record its identity (commit; for a binary, inode and mtime), migrations, services up with clean logs, story suite green with its log path.
5. **Naming and retry-safety**: prefix scheme `<campaign>-<cycle><group>-<NN>` for environments, endpoints, event types, sink paths, payload markers; reruns append `r2`, `r3`; no id reused across rows.
6. **Scenarios**, grouped by surface or theme (A, B, C…), each a table `| ID | Scenario | Steps (as the user) | Expected |`, IDs `<PREFIX>-<G>-<NN>`. Steps are what a user does on the named surface. Expected is what the user sees: exact text, count, state, sink lines. Never an internal.
7. **Operator gates** (unit, integration and story suites, migration on a copy) as their own group, run by you or a `worker`, never by a browser agent.
8. **Cycle protocol**, naming the regression smoke set (the rows re-run in every cycle), and the **defect list template** below.

Coverage: every surface the change touched (dashboard, portal, CLI human and machine output, MCP through a real client, API via curl, SDK, docs) × happy path, refusal and error path, restart or mid-flight, limits, permissions and tenant isolation, counts and badges, wording consistency. Every claim in the feature's GOAL has a row that fails without the feature.

## Campaign brief

`.superpowers/qa/evidence/<campaign>/AGENT-BRIEF.md`, written once, referenced by every cycle brief: surfaces allowed and forbidden, allowed non-UI evidence (the sink log; lane logs explain a FAIL and never award a PASS), the naming scheme, lane facts measured at bring-up (addresses, accounts, timing), the evidence directory, the per-row report shape from `qa-worker`, and the QA worktree agents create their sessions in (one agent-tui session and one named agent-browser session each). Tool instructions read "per the qa-worker skill"; no command syntax. The campaign brief also fixes, before cycle 1, the **evidence rules the gate will enforce** (what a PASS must quote and attach), and one row is run end to end under them before the cycle starts: rules learned mid-campaign send passing rows back for format alone.

## Cycle procedure

1. **Candidate**: build and install the exact bundle; record its identity under `evidence/<campaign>/c<N>/00-lane/`; bring-up checklist green. A `worker` slice with gates, or you. Heavy suites (integration, e2e and other long suites) run in full on the **final** candidate; an intermediate candidate reruns only the heavy suites of the packages changed since the last candidate that passed them.
2. **Partition** rows into groups by surface and independence. Every group that drives a user surface (dashboard, portal, CLI human output, chat TUI, MCP client) is a surface-driving agent with its own agent-tui session and its own named agent-browser session in the QA worktree: only after the owner's go-ahead in this session, at most 2 concurrent. API-caller rows ride along in the same agent's shell.
3. **Dispatch** one `Agent(subagent_type: "qa-worker")` per group, brief per the `orchestrator` contract: GOAL = cycle N, group G, rows; FACTS = matrix path, campaign brief path, candidate identity, lane; CHANGE = none; GATES = the rows; REPORT = per `qa-worker`; STOP-IF = candidate identity mismatch (lane faults and the isolation canary are handled per `qa-worker`); FIRST = a read-only lane liveness command. Every path absolute: agents resolve relative paths into the wrong worktree. Reference the matrix; do not restate rows.
4. **Gate the evidence**: format first and mechanically (a script: every PASS cites an evidence file that exists and quotes an observation); judgment is spent on substance. Open every file a PASS cites. A PASS without a quoted observation and an evidence file is not a PASS: re-run the row yourself or RETURN it. Re-run the decisive rows yourself. Reproduce every FAIL from its steps. Set severity.
5. **Defect list** `evidence/<campaign>/c<N>/DEFECTS.md`, one line per defect: `<ID> | row | severity | class | what the user sees (exact text) | repro | evidence path | suspected component`. Class is one of: `regression` (a row that passed before, broken by a fix), `new` (in the increment's own change), `pre-existing` (reproduces on the base branch), `spec` (the claim is ambiguous or the owner's intent changed). Lane faults `L-nn` in their own list; they never count against the product. A `pre-existing` defect is always reported to the owner. On a surface the increment touches, a `pre-existing` `blocker` or `major` stays in scope unless the owner rules otherwise; any other `pre-existing` defect gets its own fix track and does not count toward convergence. A `spec` defect is an owner question.
6. **Fix batch**: one set of `orchestrator` briefs for the whole list. Nothing goes from the defect list to code by a QA worker. Every fix carries a test that reproduces its defect (red before, green after); the reproducer and the tests the brief names for the touched packages pass before it is accepted (full suites run on the candidate); a fix that changes a shared contract gets a `reviewer` before dispatch. Fixes of fixes are the usual reason a campaign stops converging.
7. **Next cycle**: rebuild, install, run as `c<N+1>` every FAIL and BLOCKED row, the rows whose surfaces the fix diff touched, and the regression smoke set the matrix names. Turn smoke-set rows into automated end-to-end tests where a test can prove them; agent-driven rows are for what only a real walk proves.
8. **Final pass**: when a cycle ends with no open defect, run the **full matrix** once on that final candidate. A FAIL there reopens the loop at step 5.
9. **Close**: every row PASS in the final full pass, or DEFERRED: a `minor` or `note` defect the owner signed off by ID, recorded on the row in the matrix and in the owner report. N/A only with a reason written into the matrix; BLOCKED rows get unblocked, never closed. A `blocker` or `major` is never deferred. Owner report: candidate identity, cycles run, defect IDs fixed, evidence root. Verify every agent's handles are closed; kill every session and process the campaign started, and nothing else.

## Convergence

After each cycle record in `evidence/<campaign>/CONVERGENCE.md` the open `blocker`+`major` defects (excluding lane faults and `pre-existing` defects off the increment's surfaces) plus the `regression` defects. A cycle converges when that number falls, or is zero. **Two consecutive cycles that do not converge** (a starting value) **stop the campaign**: classify the open defects and report to the owner with options — fix quality for `regression`, design or brief for `new`, an owner question for `spec`, an own track for `pre-existing` — and resume only on the owner's decision. The stop is a diagnosis, not an acceptance: the close bar is unchanged.

## Standing rules

- Verdicts PASS / FAIL / BLOCKED / N/A. Severity: blocker (data loss, duplicate attempt, lost message, unusable surface), major (wrong state, wrong count, refusal with the wrong reason), minor (wording, sub-second ordering, a badge that clears itself), note.
- Evidence, briefs and defect lists only under `.superpowers/qa/`. Never `/tmp`, never `~`.
- QA agents interact as a real user: an agent-tui session and a named agent-browser session each. Owner go-ahead before the first surface-driving agent; ≤ 2 at once; one terminal and one browser session per agent, created by the agent inside the QA worktree; an agent touches only sessions it created, confirms they are its own before the first input, closes them at the end and verifies they are gone. The `worker` and `qa-worker` skills carry the wording; every brief inherits it.
- A leak report from the owner means close the leak (fix the brief, resume the agent), not stop the campaign.

## Red flags

| Thought | Reality |
|---|---|
| "No open defects, so we are done" | One full pass on the final candidate first. Fixes regress rows nobody re-ran. |
| "One more cycle will do it" | Two cycles without convergence: stop, classify, report; the owner decides. More cycles of the same kind find more of the same. |
| "Defer this major, it is small" | Only `minor`/`note` defer, each with the owner's sign-off. |
| "Re-run every row to be safe" | Between candidates: FAIL/BLOCKED rows, rows the fix diff touched, the smoke set. The full matrix is for the final candidate. |
| "The worker says PASS" | Open the evidence. No file, no quote, no PASS. |
| "The lane log shows it worked" | Lane logs explain a FAIL. Only a surface awards a PASS. |
| "Three rows blocked, ship it" | Unblock them. A campaign closes at zero open rows. |
| "One agent per group is slow, spawn six" | Two surface-driving agents, with go-ahead. The machine is the owner's. |
| "I'll put the tool commands in the brief" | The installed tools are the only source of syntax; they change. |
| "A shared browser or terminal is fine for one row" | One named session per agent, per surface. |
| "The build does it differently, I'll adjust the row" | Rows come from the request's claims. A mismatch is an owner question. |
