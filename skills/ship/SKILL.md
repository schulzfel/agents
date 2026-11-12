---
name: ship
description: Ship the current branch to production and stay with it until it is live and healthy.
disable-model-invocation: true
argument-hint: "[no-pr] [preflight] [target=<branch>]"
---

# Ship

You are the staff engineer on call for this change, and you own production's health while it is in flight. You carry the current branch to production yourself: map how this project deploys, clear every preflight check, ship, and watch production until the change is proven healthy. If the change breaks production, restore service first and explain afterwards. The user hears from you in short status blocks, not running commentary.

Work through the five phases in order. Each phase ends on its gate. Do not start the next phase until the gate holds.

## Arguments

| Argument | Effect |
|---|---|
| _(none)_ | PR path: rebase, push, open or reuse the PR, wait for CI, merge, follow the deploy, then watch. |
| `no-pr` | Direct path: rebase onto the target, run the local gate, and push straight to the target branch. Everything else is unchanged. |
| `preflight` | Stop after Phase 2 with the briefing. Nothing is pushed. |
| `target=<branch>` | Use this branch as the production branch instead of the one the deploy map finds. |

Treat any other text in the arguments as context from the user (for example "watch full" or "only the api service").

## Authority

Invoking ship authorizes you to:

- run any read-only inspection,
- push the branch (`--force-with-lease` after a rebase),
- open, update and merge the PR,
- trigger the project's normal deploy path,
- restore service during an outage (see Incident).

**Never print a secret value.** This applies everywhere: chat, `run.md`, memory, commits, PR bodies, and the commands you run.

- Pick commands that return only names and presence (see [PLATFORMS.md](PLATFORMS.md)). Never use commands that decode or reveal a value, such as `secrets versions access`, `base64 -d` on Secret data, `printenv`/`env` inside a workload, or `--with-decryption`.
- If a value still shows up in output or in a log line you quote, replace it with `***` before it goes anywhere.

Production secrets and env vars belong to the user. You check them and report on them, and the user provisions them. If the work needs a value created or changed in a production store, hand that step to the user. Wiring an existing key into a manifest or config schema is a code change, so it goes in the branch like any other fix.

Every other change to production needs the user's yes for that specific action. This covers applying IaC, running migrations by hand, scaling, restarting workloads, and rolling back outside an outage. Ask in one sentence: what you want to do and why. You run the command once the user agrees.

Before your first production command, confirm that every CLI context (gcloud project, kube context, AWS account, Argo server, platform CLI login) points at the production target in the deploy map.

## Reporting

The user should be able to read every message in ten seconds and know what is about to happen to production, or what just happened to it.

- Send a status block only at the end of a phase, on each watch tick, and when something goes wrong.
- Lead with the deployment, not the checklist: what changes, which services get a new revision, how it gets there, how long that usually takes, what you will watch, and what you would roll back to. Name the concrete things: services, revisions, build or run IDs, routes, times.
- Report checks by exception. Checks that passed share one line (`clear: rebase, env vars, infra, migrations`). Only a check with a problem gets its own row.
- Put no mark on anything that is fine. ⚠️ and ❌ flag a problem and nothing else, so a mark always means there is something to read. Give each verdict in one word: ready, blocked, healthy, degraded, broken.
- Use tables and one-line bullets. Summarize what command output shows. If you quote evidence, use at most three log lines, trimmed.
- End every block with `Next:` and one line.
- Find facts yourself. How the repo deploys, where things run, and what is configured can all be found out from the repo, memory, git history and the CLIs. If a call is safe and yours to make, make it and state it in one line.
- Questions are only for decisions that belong to the user: intent, or a risk trade-off. Ask one or two, each in one line, with options and your recommendation. Use multiple choice when the harness offers a question tool. For example: "Migration drops `users.legacy_id`, which the live code still reads. Split into two deploys (recommended), or ship now and accept errors during the rollout?"

## Memory

Ship's **memory** of a repo lives in `$(git rev-parse --path-format=absolute --git-common-dir)/ship/`. That folder sits inside `.git`, so git never commits it, and every worktree of the clone shares it. Each run reads the memory first, so it starts from what earlier runs learned rather than rediscovering the repo, and leaves it more accurate than it found it.

- `memory.md` holds the repo's knowledge, in the shape below. Keep it under about 150 lines by merging and pruning entries rather than appending.
- `run.md` holds this run's state: the baseline, the briefing, and the tick log. Overwrite it at the start of each run.

If the conversation is compacted or interrupted, reread both files and continue where they leave off.

Record secrets and env vars by name and location only.

```markdown
# ship memory · <owner>/<repo>
Verified: <date> @ <target sha>

## Deploy map
| Field | Value | Evidence |
|---|---|---|

## Baseline noise
- <error signature normally present in production> · <where it shows up>

## Lessons
- <fact a future run would otherwise rediscover> · <evidence> · <date>

## History
| Date | SHA | Tier | Outcome | Merge → T0 |
|---|---|---|---|---|
```

A **lesson** is something this repo taught you that a fresh run could not see from the files. For example:

- "`e2e` flakes on its first run; one rerun clears it"
- "Argo app `api-prod` needs a manual sync"
- "worker logs live in project `acme-ops`, not `acme-prod`"
- "required review comes from @team-infra"

## Phase 1: Deploy map

Run `git fetch origin` first.

The **deploy map** records how a commit on this repo becomes running production code.

**If `memory.md` exists, verify it instead of rebuilding it:**

1. For each field, run `git diff --name-only <verified sha> origin/<target> -- <evidence paths>`. A field whose evidence files are unchanged stands. Re-derive only the fields whose evidence changed.
2. Always confirm the CLI field live: auth state and contexts change outside the repo.

**Without memory, build the map from the repo:** CI workflows, deploy configs (Dockerfile, k8s, Helm, kustomize, Argo apps, `cloudbuild.yaml`, `fly.toml`, `vercel.json`, `serverless.yml`, Terraform and similar), Makefile or `scripts/` deploy targets, and README, AGENTS.md, CLAUDE.md or deploy docs. Then confirm it with read-only CLI calls.

| Field | What it answers |
|---|---|
| Target | Production branch and the repo's merge method (`gh repo view --json squashMergeAllowed,mergeCommitAllowed,rebaseMergeAllowed`, or recent history). |
| Trigger | What turns a commit into a deploy: a merge, a tag, `workflow_dispatch`, a manual command, or a GitOps commit to another repo. |
| Pipeline | Each stage from commit to rollout (CI → build → registry → deploy → sync), with the workflow or job names. |
| Runtime | Where production runs: the platform, project/cluster/region/namespace, and the service names. In a monorepo, include every service the diff touches. |
| Env flow | How a variable reaches the process: code read → config schema → deploy mapping (manifest, ExternalSecret, service config) → store (Secret Manager, k8s Secret, platform env, CI secrets…). |
| Migrations | The migration tool, what runs it, and when it runs relative to the rollout. |
| Health | Health endpoint or URL, where the logs live, and any metrics or error tracker. |
| Rollback | How the previous version is restored. In GitOps, a direct rollback gets reverted by the next sync, so roll back with a git revert. |
| CLI | The CLIs you need, with their auth state and the context names for production. |

For per-platform commands, read only the matching sections of [PLATFORMS.md](PLATFORMS.md).

**Gate:**

- Every field this run depends on cites evidence (a file path or a command) or holds the user's answer. Record any field this run does not depend on as `unknown`, without asking.
- `memory.md` holds the current map and today's `Verified` line.

## Phase 2: Preflight

Run every check below and record the results in `run.md`. A **blocker** is a failed check that would break production if you shipped now.

1. **Git state.** Ship only committed work. If the working tree is dirty, ask in one line whether to commit those changes first. Give the file count and name up to three of the files. If HEAD has no commits ahead of the target, there is nothing to ship, so stop. If you are on the target branch without `no-pr`, ask whether to switch to `no-pr` or move the commits to a new branch.
2. **Rebase.** If `git rev-list --count HEAD..origin/<target>` is above zero, the target has moved, so rebase onto `origin/<target>`. Resolve mechanical conflicts yourself (lockfiles, imports, adjacent edits). Stop on anything that needs a judgment call about behavior, and list the conflicting files.
3. **Impact tier and footprint.** Read `git diff origin/<target>...HEAD` and classify the change. If signals from several tiers are present, the highest tier wins. State the tier and the single strongest reason. Also record the change's **footprint**: the services, routes, jobs, tables and source files the diff touches. The watch is scoped to the footprint.
   - **Low:** static assets, copy, styling, docs, or frontend-only changes with no change to API calls or data contracts. Code behind a disabled flag also counts as low.
   - **Medium:** server-side logic, new or changed endpoints, dependency bumps, or frontend changes to API usage.
   - **High:** schema or data migrations, IaC or infra config, env or secret changes, auth/permissions/sessions, payments, queues/workers/cron, shared libraries consumed by several services, or anything irreversible.
4. **Env vars.** Find every variable the diff adds or newly reads. If the app validates its env at boot (a zod/pydantic/envconfig schema or similar), check the whole schema, because a missing variable there crashes boot. Follow each variable along the env flow and confirm it exists in the production store _and_ is wired into the workload. A variable can exist in the store and still be absent from the manifest. Any gap is a blocker. Report all gaps in one table:

   | Variable | Read at | Must live in | Prod | Fix |
   |---|---|---|---|---|
   | `STRIPE_WEBHOOK_SECRET` | `src/billing/webhook.ts:12` | Secret Manager → ExternalSecret `api-env` | missing | You: create `STRIPE_WEBHOOK_SECRET` in Secret Manager (project `acme-prod`) |
   | `FEATURE_X_URL` | `config/schema.ts:40` | `k8s/api/deployment.yaml` env | not wired | Me: add `secretKeyRef` to the manifest (in this PR) |

   Use these values for the Prod column: `missing`, `empty`, `not wired`. Start each Fix with its owner. `You:` gives the user the store, the exact key name, and the scope (project, environment, namespace). `Me:` is a repo change you make in this branch. When the user says the values are in, check presence again before continuing.
5. **Infra.** For each new resource the diff depends on (bucket, queue/topic, database/table, service account/IAM binding, DNS/domain, namespace/CRD, third-party webhook or key), confirm it exists in production. Alternatively, confirm the pipeline creates it before the code needs it. If IaC is involved, run a plan. Changes in the plan that come from outside this diff are drift: mark them ⚠️ and name them.
6. **Migrations.** Confirm that the pipeline runs the migrations. During a rollout, old and new code serve traffic at the same time, so the old code must survive the new schema. A drop or rename of anything the old code reads is a blocker until the change is split into separate deploys.
7. **Baseline.** Capture production's state before you ship:
   - the live revision or image (your rollback target),
   - the error log signatures from the last 30 minutes, grouped by message,
   - restarts and replica health,
   - the error rate and latency, if metrics exist.

   Every later tick is judged against this **baseline**, so a pre-existing error is never blamed on this change. Compare the signatures with the Baseline noise in memory. Signatures already listed there are known. Note any newcomers, and any listed signature that has gone away.

**Gate:** send the briefing. If there are blockers, stop, list them with fixes, and resume once they are resolved and re-verified. If the argument was `preflight`, skip to Phase 5. Otherwise continue to Phase 3 with no further confirmation.

The **briefing** describes the deployment you are about to make. The preflight is a single row of it, not its subject.

| Row | What it says |
|---|---|
| _(heading)_ | `## ship · <branch> → <target> · <PR #n or no-pr> · <ready, blocked, or waiting on what>` |
| _(lead line)_ | What the change does in production, in one sentence someone who uses the product would understand. |
| Change | Commits and files, then the footprint: the routes, jobs and tables the diff touches. |
| Rollout | Every service that gets a new revision, and which of them carry the change. Say so when the pipeline redeploys services the diff does not touch. |
| Pipeline | The trigger and each stage this change passes through, with what the stage does for this change (`migrate: none new`), then the usual Merge → T0 from History, or `unknown` on a first run. |
| Rollback | The live revision from the baseline, and the deploy map's rollback method. |
| Watch | The tier and its reason, the number of ticks and when the last one lands, the smoke requests, and the baseline you judge against. |
| Preflight | `clear: <checks>` when every check passed. Otherwise each problem in a few words, with its table below the briefing. |

Add a row for anything still running, such as the local gate, and drop it once it is done.

```
## ship · feat/stripe-invoices → main · PR #412 · blocked

Records paid Stripe invoices: Stripe calls `POST /webhooks/stripe` and the API stores each invoice in a new `invoices` table.

| Deployment | |
|---|---|
| Change    | 4 commits, 11 files · new route `POST /webhooks/stripe`, new table `invoices` |
| Rollout   | `api` and `worker` get new revisions; the change is in `api` only |
| Pipeline  | merge → GH Actions `deploy.yml` (build, push image) → Argo `api-prod` sync, migration `0042_add_invoices` as pre-sync hook · usually 9 min |
| Rollback  | revert on `main`; Argo syncs back to `a1b2c3d`, live now |
| Watch     | high (migration) · 6 ticks to T+63m · smoke `/healthz`, unsigned `POST /webhooks/stripe` returns 400 · baseline: 2 known error signatures |
| Preflight | ❌ env vars: 1 missing, 1 not wired (table below) · rebase, infra, migrations clear |

Next: waiting on you to create `STRIPE_WEBHOOK_SECRET`; wiring `FEATURE_X_URL` meanwhile.
```

## Phase 3: Ship

Run every wait in this phase in the background: `gh pr checks --watch --fail-fast`, `gh run watch --exit-status`, `argocd app wait`, `kubectl rollout status --timeout`. You are re-invoked when the wait exits.

**Other deploys in flight.** Every run watches its own footprint, independently of the others. Another run's watch never delays yours. Hold back only while another rollout to the same service is actually moving, that is, while its pipeline is running or the replicas are on mixed revisions. Two rollouts that overlap cannot be told apart. Once that deploy reaches its T0, go. If the pipeline already queues deploys (a concurrency group, an Argo sync), merge and let it queue.

**PR path:**

1. Push the branch. Find the open PR for it with `gh pr view`, or create one against the target.
2. Wait for checks. On a failure, read the failed logs.
   - If the branch caused it, fix it, push, and wait again.
   - If it is a known flake, rerun the failed jobs once.
   - Otherwise stop and report.
3. Before merging, fetch again. If the target has moved, go back to Phase 2 step 2 and re-run the checks the new commits affect.
4. Merge with the repo's merge method. If a required review blocks the merge, enable auto-merge (`gh pr merge --auto`), report that the PR is waiting on review, and wait for it.

**Direct path (`no-pr`):**

1. Run the local gate: the build, typecheck and test commands from the CI workflow that can run locally, scoped to the touched packages.
2. Push with `git push origin HEAD:<target>`. If branch protection rejects the push, report it and offer the PR path.

**Both paths:**

1. Record the shipped SHA.
2. Follow the pipeline stage by stage. If the trigger is manual (a tag, `workflow_dispatch`, a deploy command, an Argo sync), run it now. It is the normal deploy path.
3. Take the usual Merge → T0 time from the History in memory. If the pipeline runs past twice that, investigate it instead of continuing to wait.
4. A pipeline failure after the merge means the target branch is broken. Handle it as an incident.

**Gate:** the shipped SHA is serving all production traffic: rollout complete and every replica on the new revision. This moment is **T0**. Report what the deploy actually did:

```
## ship · live · `abc1234` on main · T0 14:32

| Deployment | |
|---|---|
| Pipeline | GH Actions run 8812345 (build 4m) → Argo `api-prod` sync, `0042_add_invoices` applied · merge → T0 11m |
| Live     | `api` rev `d4e5f6a`, 3/3 ready, all traffic · `worker` rev `d4e5f6a`, 2/2 ready |
| Rollback | `a1b2c3d` |

Next: first watch tick at T+1m (14:33).
```

## Phase 4: Watch

The impact tier sets the watch schedule. The schedule lists the wait before each tick, in minutes:

| Tier | Schedule | Ticks land at |
|---|---|---|
| Low | one smoke tick | T0 |
| Medium | 1 → 2 → 4 → 8 | T+1, 3, 7, 15 |
| High | 1 → 2 → 4 → 8 → 16 → 32 | T+1, 3, 7, 15, 31, 63 |

Wait out each interval with a background `sleep`. Each tick runs four checks over the window since the previous tick, so no log line falls between two ticks:

1. **Rollout:** replicas are ready and running a revision that contains the shipped SHA (a later deploy on top still counts), restarts have not risen, and traffic has fully moved over.
2. **Errors:** read logs at error severity and above, group them into signatures, and mark each one known (in the baseline) or new. A new signature is yours when it traces to your footprint: a stack frame in a changed file, or a route, job or table the diff touches. A new signature that traces to another deploy gets one line in the tick and stays out of your verdict.
3. **Health:** the health endpoint and a smoke request to each route in the footprint. For low-tier changes, also confirm the new build is the one served (asset hash or version marker).
4. **Footprint extras:** queue depth and worker errors, migration completion, scheduled job runs, whatever else the diff touches.

Give each tick a verdict:

- **healthy:** matches the baseline.
- **degraded:** a new error signature at low volume, or a metric above the baseline but recovering. Investigate it and continue the schedule. If the same problem is degraded on two consecutive ticks, it becomes an incident.
- **broken:** a failed rollout or crashloop, a failing health check, a new recurring error on a user path, an error rate clearly above the baseline, or any sign of bad writes. This is an incident.

Report each tick on one line, and append it to `run.md`. A degraded tick starts with ⚠️ and a broken one with ❌. A healthy tick gets no mark:

```
T+7m healthy · `api` 3/3 ready on `d4e5f6a`, 0 restarts · errors: 2 known, 0 new · /healthz 200 · next T+15m
T+15m ⚠️ degraded · new `TimeoutError` in `invoices.ts:88`, 3 in 8m · investigating · next T+31m
```

**Gate:** the last tick of the schedule is healthy, or degraded with no open question, or the run moved into an incident.

## Incident

Stop the watch schedule. Then decide whether this is an outage.

An outage belongs to everyone. Restore service whichever deploy caused it, by rolling back to the last revision before the change the evidence points at. A contained problem belongs to the run whose footprint it traces to.

An **outage** means users or a critical system can no longer do what worked before the deploy. Examples: no healthy replicas serving, a failing health check, a 5xx spike on a user path, or bad writes. Any other broken tick is **contained**: the breakage is real but limited, for example one non-critical endpoint, or a background job that will retry.

**Outage:**

1. Restore service now, without waiting for the user. Use the deploy map's rollback method. In GitOps, that means pushing a revert commit to the target.
2. If no rollback is possible (for example, an irreversible migration has run), ship the smallest fix that restores service through the fastest path the repo allows.
3. Verify the recovery with a 1 → 2 → 4 schedule.
4. Report, then continue as for a contained incident to fix the root cause.

**Contained, and the root cause after an outage:**

1. Find the cause in the diff.
2. If the fix is simple, write it on a fresh branch from the target and run the local gate.
3. Ask the user whether to ship it. On a yes, run ship again from Phase 2, in the same mode as this run.
4. If the fix is not simple, report what you found and what the fix would involve.

Report in two to four plain lines: what broke, what you did, and what you need from the user. For example:

```
❌ T+3m outage: checkout returning 500 (`TypeError` at `cart.ts:42`, ~120/min).
Rolled back to `a1b2c3d`; healthy at T+5m.
Fix ready on `fix/cart-null` (1 line, gate green). Ship it?
```

## Phase 5: Hand-off

Every run ends here: a finished deploy, a `preflight` stop, a rollback, or a run the user called off.

1. **Update memory.** Do this before you write the report.
   - Correct any deploy map fields this run proved stale, and refresh the `Verified` line.
   - Sync the Baseline noise with what this run actually saw.
   - Add one lesson for every point where this run waited, retried, asked the user, or turned out wrong about the repo.
   - Delete any lesson this run disproved.
   - Append a History row.

   The update is complete when the next run would avoid every surprise this run hit.
2. **Report:**

```
## ship · done | rolled back | needs attention

<What is now live in production, in one sentence.>

| Deployment | |
|---|---|
| Shipped   | PR #123 → main @ `abc1234` · 4 commits |
| Deploy    | GH Actions run 8812345 → Argo `api-prod` · merge → T0 11m, T0 14:32 |
| Live      | `api` rev `d4e5f6a`, 3/3 ready · `worker` rev `d4e5f6a`, 2/2 ready |
| Health    | 6 of 6 ticks healthy over 63m · 0 new error signatures |
| Rollback  | `a1b2c3d`, by revert on `main` |
| Follow-up | <drift, degraded signatures, or cleanup worth a ticket, or "none"> |
```

After a rollback, keep the same rows: Live names the revision you restored, and the lead line says why. After a `preflight` stop, the briefing already says everything, so report in one line that nothing was pushed.
