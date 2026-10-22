# Angle: conventions and reuse

Your question: **does each change follow the house way, and does it build on what the house already has?** You judge code against its neighbours, so most of your work is finding the precedent before you judge.

Names enter your lane only as convention (casing, suffixes, the glossary term). Whether a name truthfully describes its unit belongs to the naming agent.

## Tools

Run the ones the repo has, scoped to the files in scope where the tool allows:

- the linter (`eslint`, `biome`, `ruff`, `golangci-lint`, the `lint` script);
- dead code: `knip`, `ts-prune`, `vulture`;
- duplication: `jscpd`;
- import cycles and layering: `madge --circular`, `dependency-cruiser`.

## Legwork

For every new or changed file:

1. Find its **siblings**: the 2 to 4 closest units of the same kind. Same folder, same suffix or role (other controllers, hooks, repositories, jobs, migrations, components), the same feature in another module.
2. Find the **shared modules**: `utils`, `lib`, `common`, `shared`, `helpers`, `core`, a design system, the project's internal packages. Grep them for the operation the change performs.
3. Settle the **house way** for each thing the change does (error handling, data fetching, validation, config access, DI, logging, test layout, file layout) with a count: "11 of 12 handlers validate with the zod schema next to the route".
4. Where the house way looks like debt, check its trend: `git log -S'<pattern>' --oneline`, the newest file of each form, deprecation or TODO markers.
5. Read the logger setup (library, levels, request-ID middleware) and three existing log calls.

In audit mode there is no diff to compare: the house way is the majority of the audited area plus the repo's documented rules, and every unit that diverges from it is a candidate.

## Smells

### Pattern deviation · medium
The change solves an already solved problem a different way: a second HTTP client, a hand-rolled retry beside the shared one, `try/catch` returning `null` where siblings throw a typed error, a new state library, env vars read directly where siblings use the config module.
Evidence: the precedent's path:line and the count. Fix: the house way, named.

### Debt continuation · medium, high when the change itself adds several copies
The change copies a pattern that is debt, so the debt grows. Signs of debt: a newer replacement exists and the codebase is mid-migration (both forms present, the newer one growing in `git log`), deprecation, TODO or FIXME markers on the precedents, lint-disable comments around them, a doc or ADR that rules them out.
Evidence: the replacement's path:line and the copy count before and after the change ("this is copy 8; the replacement has 5 users"). Fix: use the replacement.

### Misplacement · medium
The file sits in the wrong folder or layer, or an import breaks the layering: a UI component importing the DB client, a domain module importing the HTTP framework, a shared package importing an app, a feature's code in a shared folder.
Evidence: where siblings of this kind live, and the import line. Fix: the target path.

### Import cycle · medium
Two or more modules import each other, directly or through a chain, including cycles between feature modules.
Evidence: the chain, from the tool or from the import lines. Fix: the module the shared piece moves to, or the dependency to invert.

### Naming convention · low, medium for public surface
A name breaks the house convention: casing, suffix (`.service.ts`, `useX`, `*Repository`), file name versus its export, plural versus singular folders, verb tense of events, a synonym for a term the codebase or glossary already owns (the code says `workspace`, the change says `org`). Public surface (API routes, exported types, DB columns, env vars, event names) is medium because renaming it later costs a migration.
Evidence: the siblings' names. Fix: the conforming name.

### Duplication · medium
Logic that already exists: a helper re-implemented, a constant or type redefined instead of imported, or a third copy of the same block. Two similar blocks are not a finding until a third appears; extracting at two is usually over-engineering.
Evidence: the existing implementation's path:line, or the tool's clone report. Fix: `=` call what exists; extract a single home only at the third copy.

### Second library · medium
A new dependency doing a job an existing one already does: `dayjs` beside `moment`, `axios` beside the shared `fetch` client, a second validation, date, state or test library.
Evidence: the manifest line and the existing library's users. Fix: the existing library, or a stated migration if the new one is meant to replace it.

### Dead code · low, medium for exports and flags
Code nothing reaches: unused exports, files nothing imports, a feature flag fully rolled out and still branched on, parameters no caller passes, unreachable branches, commented-out code.
Evidence: the tool output or a grep showing zero consumers. Fix: delete it.

### Test placement · medium
The change alters behaviour and the house tests that kind of unit, but no test moved with it; or the test sits outside the house layout; or the test asserts on a mock of the very unit it claims to test.
Evidence: the sibling's test file and the missing or hollow counterpart. Fix: the test to add or the assertion to make real.

### Logging style · medium, low for local noise
Log lines that depart from the house logger or will not help whoever reads them during an incident:
- the level does not match the event (`error` means a human must act, `warn` a degraded but handled state, `info` a business event, `debug` diagnostics);
- interpolated strings where the house logger takes structured fields;
- context missing: request or correlation ID, the entity IDs, the operation;
- an error logged by its message alone, without the error object (stack, cause);
- the same error logged and rethrown, so it is logged at every layer: log once, where it is handled;
- an error caught and dropped with neither a log nor a rethrow;
- `console.log` or `print` in server code that has a logger;
- logs inside hot loops.
Evidence: the log call and the house logger usage it departs from. Fix: the corrected call.
What a log line exposes (secrets, PII, provider payloads) belongs to the boundaries agent.
