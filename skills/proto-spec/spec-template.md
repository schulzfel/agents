# Implementation spec template

The skeleton of a `/proto-spec` output. Keep the sections in this order with these numbers: orchestrator briefs, QA rows and review findings cite them. A section with nothing in it says `None` and why, in one clause. Text in parentheses is guidance; replace it.

How it is written:

- **No code.** Shapes are tables of names, fields, types in words, and constraints. Identifiers, paths and commands appear in backticks; code blocks, schema DSL, function bodies and JSX never do.
- **Evidence.** A fact about the repo carries the `path:line` it was read at. A UI detail cites `<prototype>:<line>`. A fact nobody could verify is marked `unverified`, with the check that settles it.
- **Once.** Each fact lives in one section; every other section cites it (`§4`, `D3`). Prototype copy, labels and layout are cited by line, never restated.
- **Exact.** Names are the identifiers, files, routes and procedures as they will exist. A number replaces an adjective.

---

```markdown
# <Feature>: implementation spec

Status: draft | awaiting /open-questions | ready for /implement | implementing | implemented <date> at <sha>
Date: <YYYY-MM-DD> · Facts verified at: <HEAD sha> · Design: <path> · Work dir: <path>

| Prototype | Absolute path | SHA-256 | Ratified |
|---|---|---|---|

## 1. Outcome

(One paragraph: what users can do when this ships, in which apps, and what it replaces. Then, verbatim:)
The ratified prototypes are normative for UI: labels, copy, tones, layout, states, focus and keyboard behaviour carry into the implementation 1:1. This spec is normative for engineering. The design spec is normative for product rules. Where two disagree, §15 holds the point until the owner rules.

## 2. Decisions

(Numbered D1, D2, … One line each: the decision · because · instead of <the rejected alternative>. Owner rulings from the design spec first, cited by its numbering; then every engineering decision. A decision taken without an owner ruling is marked "default" and also listed in §15. A dependency decision (existing, platform, internal, new or replacement) carries its evaluation's numbers in one line and cites its dossier.)

## 3. Ground truth

(The repo facts the build stands on, grouped by layer, each with `path:line`:
- the rules binding each path: AGENTS.md, CLAUDE.md, lint config, ADRs;
- the precedent each new kind of file copies;
- the existing capability this reuses or extends;
- what this replaces and deletes.)

## 4. Domain model

(- **Entities:** one table per entity, new or changed: field, type in words, nullability, default, constraint, and the prototype collection it serves.
- **Invariants:** numbered, each with the layer that enforces it (DB constraint, domain function, guard).
- **State machines:** a table per machine: state × event → next state, who may trigger it, the refusal for everyone else.
- **Indexes:** one per query the screens and jobs run, named next to the query.
- **Migration:** order, reversibility, backfill and its idempotency, lock impact on large tables.
- **Derived values and rules:** each computed value or rule the prototype shows, with its one owner function (name, file, inputs, output) and the side that owns it. Every other place consumes it.)

## 5. Contracts

(One row per procedure or endpoint: name · kind (query, mutation, webhook, job trigger) · callers (screen, job, external) · input fields · output fields · guard and permission key · tenancy scope (the filter that makes cross-tenant access impossible) · errors (code → the prototype line that renders it) · idempotency · transaction and locks.
Every prototype action maps to exactly one row. Every row has a caller. Output fields are an allowlist of owned types; no provider shape crosses.)

## 6. Backend

(Per unit (operation, service, repository, job, provider adapter, webhook handler): file · precedent it copies · what it does · its contract rows · failure modes and what happens on each (timeout, provider error, retry, duplicate delivery, partial failure) · what it logs and audits.
Provider adapters: the provider fields mapped into owned types, and the ones that never leave the adapter.)

## 7. Frontend

(Per app:
- **Routes:** each prototype route → page file, layout, guard.
- **Screens:** per screen, its component tree. Each node: the component, its verdict, its import path or new file, the prototype line it implements.
  - reuse: an existing component as it is, with the props or variant that give each visual difference;
  - extend: an existing component gains a variant, prop or slot; name every existing caller that must render unchanged;
  - compose: a new component built only from existing ones;
  - new: nothing equivalent exists; cite the search that proved it.
  A component the prototype shows in two apps is one shared component. Placement follows the repo's rule for shared versus app-local.
- **States:** per screen, every state the prototype shows (empty, loading, error, refusal, permission variants), with the prototype line and the data condition that produces it.
- **Data:** the contract rows each screen calls, cache keys, invalidation after each mutation, pagination, optimistic updates or none.
- **Forms:** fields, validation (shared with the contract's input where the repo allows), the server error → field or banner mapping.
- **Behaviour:** focus order and return, Escape, keyboard paths, live announcements, breakpoints, themes: cite prototype lines.
- **Prototype-only:** each stand-in, simulated clock, Scenarios switch and `Not in the app:` line, with the real mechanism that replaces it. The prototype's kit is not ported.)

## 8. Security, privacy and observability

(Sensitive fields and where each may appear (responses, frontend state, logs, exports). Audit events. Log lines at each failure mode in §6 with level and fields. Metrics and alerts for jobs and providers.)

## 9. Verification

(- **Gates:** the repo's exact commands for lint, typecheck, format check, unit, integration and end-to-end suites, with cwd. Every slice runs the fast ones for the packages it touches; the final candidate runs all.
- **Tests per requirement:** one row each: the requirement (a contract row, invariant, state transition, screen state) · the test file (placed per repo rules, next to its precedent) · the seam (unit, integration, component, e2e) · what fails before the change.
- **Edge cases:** concurrency, duplicate submission, retries, empty and maximal data, money rounding, time zones, permission and tenant boundaries; each with its test row.)

## 10. QA

(The plan `qa-orchestrator` turns into a matrix after implementation. Real-surface validation that everything built works, and a hunt for what the code and this spec missed.
- **Surfaces:** every app, API, job and external callback the change touches.
- **Claims:** each observable outcome the build must show, one line each, with the prototype line or contract row it comes from. Every prototype scenario step is a claim; so is every refusal in §5 and every state in §7.
- **Oracle:** the pinned prototype. On UI, a difference from it is a defect unless §2 or §7 decided it.
- **Seed:** the data that reproduces the prototype's baseline (its names, amounts and states), and how it is loaded.
- **Boundaries:** permission roles × actions, and tenant A against tenant B for every read and write.
- **Exploratory charters:** 3 to 6 timeboxed hunts aimed at where this design is most likely wrong (double submits, stale tabs, provider failures mid-flow, slow networks, back-button and deep links, concurrent operators), each with what to look for.)

## 11. Rollout

(Order, flags, migration apply, backfills, and the check after each step that proves no access or data was lost. Irreversible steps are named and need the owner's sign-off.)

## 12. Waves and slices

(Waves in dependency order, typically: schema and migration → domain rules → contracts → jobs and providers → shared UI → screens. Slices in a wave share no files and run in parallel.

### W<n>.<m> <imperative title>
- Goal: one observable outcome.
- Files: create, modify, delete, each path.
- Implements: the §, contract rows, D# and prototype lines it builds.
- Facts: the `path:line` anchors its brief carries.
- Gates: exact command, cwd, expected result; its §9 tests, failing before and passing after.
- Out of scope: named.

A new dependency is added by the first slice that uses it; a library replacement is its own slice, with its call-site migration. Each slice fits one orchestrator brief of at most 80 lines; a bigger one is two slices. Every file in §6 and §7 belongs to exactly one slice. The last step after the waves is the QA campaign from §10.)

## 13. Coverage

(One row per prototype screen: its route · states · actions · the §7 entry · the §5 rows · the slices · the §10 claims. A row with an empty cell is a gap.)

## 14. Out of scope

(Named items, one clause each on why.)

## 15. Open questions

(Numbered. Each: the question · the default taken (and its D#) · the alternative · what switching costs · the recommendation. `/open-questions` takes each one to the owner and rewrites it as `Resolved <date>: <ruling> (D#)`; `/implement` starts only when every question is resolved.)
```
