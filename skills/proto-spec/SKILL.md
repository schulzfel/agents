---
name: proto-spec
description: Turn ratified prototypes into a buildable engineering spec with a team of analyst, writer and reviewer agents, ready for /implement.
disable-model-invocation: true
argument-hint: "[<prototype.html> …] [--design <design-spec.md>]"
---

# Proto spec

`/proto-spec → pin → analysts in parallel → draft → package evaluators in parallel → backend pass → frontend pass → 4 reviewers in parallel → fix → present`

A ratified prototype settles what the product looks like and does. This skill writes the other half: how a team of staff engineers builds it in this repo. The output is one engineering spec that `/implement` hands to the orchestrator, wave by wave, without anyone coming back to ask.

You are the lead. You pin the inputs, dispatch the team, write the draft from their dossiers, route review findings, and own the result. Your context goes to decisions and cohesion; reading the prototype and the codebase in depth is the analysts' work.

A **banger** spec is:

- **true**: every fact holds at the `path:line` it cites, and every existing thing it names exists;
- **complete**: every screen, state, action, refusal and rule the prototype shows has a home and a slice;
- **decided**: every choice is made, with its reason and the alternative it beat; open points carry the default taken;
- **buildable**: waves in dependency order, slices with disjoint files and exact gates, each small enough for one orchestrator brief;
- **lean**: no code, no copied prototype copy, each fact stated once and cited elsewhere.

Ask nothing on invoke. Inputs are resolved from the arguments and the files; open product points get a default and wait for `/open-questions`, where the owner rules on each one.

In this folder: `spec-template.md` (the output's skeleton), `briefs/` (one file per agent role; each agent reads only its own), `scripts/inventory.mjs` (renders the prototype and lists every detail it holds). It uses `proto-preact`'s scripts beside it (`../proto-preact/scripts/`).

## Phase 0: Pin

1. **Prototypes.** The arguments, or else the prototypes named in this conversation, or else the newest folder under `.artifacts/prototypes/` (in this checkout, then the main checkout from `git worktree list`). Each folder's newest `content/*-vN.html` is the ratified version. Invoking `/proto-spec` on it ratifies it.
2. **Design spec.** `--design`, or the one each prototype's `brief.md` names.
3. **Feature name** from the prototype folder: `<YYYY-MM-DD>-<feature>-ui-prototype`.
4. **Paths.** Spec: `.artifacts/specs/<today>-<feature>-implementation.md`. Work dir beside it, same name without `.md`, holding `inventory/` and `dossiers/`. If `git check-ignore -q .artifacts` fails, add `.artifacts/` to `.git/info/exclude`.
5. **Inventory**, once per prototype, so no agent repeats it: `node <this folder>/scripts/inventory.mjs <prototype> --out <work dir>/inventory/<app>.md --work <work dir>/inventory/<app>-browser`.
6. **Outline** each prototype: `node <this folder>/../proto-preact/scripts/outline.mjs <prototype> --decls`. Note the feature sections (kit sections are runtime, shell, primitives and the Scenarios panel).
7. **Record** HEAD's SHA, each prototype's absolute path and SHA-256 (the inventory prints it), and the design spec path. Tell the user in one line what was pinned.

## Dispatching the team

Every agent is `subagent_type: "general-purpose"`, `model: "opus"`, dispatched with this preamble and the slots filled. Give absolute paths; agents resolve relative ones into the wrong checkout.

```
You are the <role> in a /proto-spec run: a team of staff engineers writing an implementation spec from a ratified prototype. Read your brief first, in full: <this folder>/briefs/<file>

Skill folder: <this folder> (your brief calls it `<this folder>`)
Repo: <absolute root> at <HEAD sha>
Prototypes: <absolute paths>. Read them by section: node <this folder>/../proto-preact/scripts/outline.mjs <file> --decls, then line ranges. Never the whole file.
Inventories: <work dir>/inventory/*.md
Design spec: <path>
Dossiers: <work dir>/dossiers/
Spec: <spec path> (passes and reviewers)
Spec format: <this folder>/spec-template.md

Team rules:
- Evidence: every fact carries the path:line or prototype line you opened in this run. What you cannot verify is marked "unverified" with the check that would settle it. A name you could not find does not exist.
- No code: shapes are names, fields, types in words and constraints, in tables and prose. Identifiers, paths and commands are fine; code blocks, schema DSL, function bodies and JSX are not.
- Cite, never copy: prototype copy, labels and layout by prototype line; facts already written in a dossier or the spec by their location.
- Write only what your brief names. Repo source files are read-only.
- Report in under 30 lines: what you wrote, your coverage line, and anything you could not settle.
```

## Phase 1: Analyze (parallel)

Dispatch every analyst in one message, `run_in_background: true`. Each writes one dossier into `<work dir>/dossiers/`.

| Analyst | Brief | Dossier | How many |
|---|---|---|---|
| Prototype | `briefs/analyst-prototype.md` | `prototype-<app>[-<part>].md` | one per prototype; split one with more than 6 routes into groups of routes, one analyst each |
| Data | `briefs/analyst-data.md` | `data.md` | one |
| API | `briefs/analyst-api.md` | `api.md` | one |
| UI | `briefs/analyst-ui.md` | `ui.md` | one |

The prototype is read once, split by owner: prototype analysts read the screens, the data analyst the baseline data and state, the API analyst the functions that change state, the UI analyst the components. The codebase is split the same way, by layer.

The phase is done when every dossier exists and each analyst's coverage line accounts for its inventory IDs.

## Phase 2: Draft

Write the whole spec from `spec-template.md`, reading the dossiers, the design spec and the inventories. Open repo files yourself only to settle a decision the dossiers leave open.

- Every decision the design spec or the dossiers force goes in §2 with its reason and rejected alternative.
- Where the prototype and the code disagree, or nothing settles a point, take the default the evidence supports, record it in §2 as "default", and list it in §15.
- Copy no fact the dossiers already hold with evidence: carry the `path:line` and move on.
- **Package needs.** Every capability the build needs that the repo's own code does not already provide is a need: what it must do, where it runs (server, client, both), and its constraints (runtime, bundle budget, data it touches). Write each as `pending package evaluation` where it is used.

Done when every template section is filled or says `None` with a reason, and every need is listed.

## Phase 3: Package evaluation (parallel)

One evaluator per need, `briefs/package-eval.md`, all in one message: a fresh engineer per need, reading the repo's dependencies and the registries without the draft's bias. Each returns a verdict: an existing dependency, a platform built-in, an internal function, a new library, or replacing a library the repo already uses. Write each verdict into §2 as a decision with its numbers and the rejected options, and replace each `pending package evaluation` with it. A replacement brings its migration: the call sites it changes go into §6 or §7 and its own slice in §12.

A need found later, by a pass or a reviewer, gets an evaluator the same way before the section that needs it is finished.

## Phase 4: Backend pass

One agent, `briefs/pass-backend.md`, edits the spec in place: §4, §5, §6, and the backend parts of §8 to §12. It verifies every backend fact against the code, makes the backend design complete and smell-free, and makes its tests, gates and QA claims exact. Wait for it: the frontend pass builds on the contract it settles.

## Phase 5: Frontend pass

One agent, `briefs/pass-frontend.md`, edits the spec in place: §7, §13, and the frontend parts of §8 to §12. It verifies every UI fact, and makes every prototype screen, state and action land on a component, a data call, a test or QA claim, and a slice. When the UI needs a contract change, it makes it in §5 and the backend parts that change with it, and lists it in its report.

Keep both pass agents alive after they report: review findings in their sections go back to them by `SendMessage`, with their context intact.

## Phase 6: Review (parallel)

Dispatch the four reviewers in one message. They read; they never edit. Append to their preamble:

```
Return findings, one per line: §<n> · high | medium | low · the problem · the evidence (path:line, prototype line, or both locations) · the change to the spec. High: a slice would fail or build the wrong thing, data would leak, or a worker would have to come back and ask. Medium: a smell or rework. Low: wording. Then your coverage line.
```

| Reviewer | Brief | Checks |
|---|---|---|
| Coverage | `briefs/review-coverage.md` | every prototype detail has a home, a slice and a test or QA claim; nothing contradicts the prototype or the design spec |
| Facts | `briefs/review-facts.md` | every cited fact holds; every existing name exists; every new name is free |
| Smells | `briefs/review-smells.md` | what `/no-smell` would flag in the code this spec describes |
| Buildability | `briefs/review-build.md` | seams between sections, slice quality, gates and tests, the QA plan, leftovers for a worker, code or duplication in the spec |

Then:

1. **Verify every high** at its cited evidence; drop what does not hold, with the evidence.
2. **Route** each surviving finding: backend sections to the backend pass agent, frontend sections to the frontend pass agent, and §1 to §3, §14, §15 and the wave order in §12 to you. Send each agent its findings in one message.
3. **Re-review once** if any high was found: the same four reviewers, on the changed sections only. What is still open after that goes to §15 with a default.

Done when no high finding is open.

## Phase 7: Present

Set the spec status to `awaiting /open-questions` when §15 holds questions, or `ready for /implement` when it is empty, and tell the user:

- the spec path;
- the shape: waves, slices, the reuse verdicts (reuse, extend, compose, new), the number of decisions;
- how many questions §15 holds; the owner rules on them in `/open-questions`, one at a time, so do not list them here;
- next step: `/open-questions <spec path>`, or `/implement <spec path>` when §15 is empty.

## Red flags

| Thought | Reality |
|---|---|
| "Let me ask a few questions first" | Ask nothing. Defaults now; the owner rules on each in `/open-questions`. |
| "I'll read the prototype myself to be sure" | The analysts read it, by section. Your context is for decisions and cohesion. |
| "A code sketch makes the contract clearer" | A table of names, fields, types and constraints is the contract. Code in a spec is tokens the worker rewrites anyway. |
| "I'll restate the labels so the worker sees them" | Cite the prototype line. The prototype is normative for UI; a copy drifts. |
| "Both passes at once is faster" | The frontend builds on the contract the backend pass settles. In order. |
| "The reviewer found nothing" | Check its coverage line. A reviewer that read nothing finds nothing. |
| "Left for the worker to decide" | §15 with a default. A worker never decides. |
| "Probably exists, the dossier mentioned something like it" | Name it with its `path:line` or call it new. A guessed name is an invented fact. |
| "Everyone uses <lib> for this, just add it" | An evaluator first: maybe a dependency already does it, maybe it is ten lines. Popularity is one number of many. |
