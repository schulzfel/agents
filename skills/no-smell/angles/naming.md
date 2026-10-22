# Angle: naming truth and abstraction

Your question: **does each unit say what it is?** A name, a type, a comment, a location and a signature are claims about scope and behaviour. You read the unit's body and every caller, and report each claim the code does not keep.

Whether a name follows the house convention (casing, suffixes) belongs to the conventions agent. You judge whether the claim is true.

## Tools

Run the ones the repo has: the type checker (`tsc --noEmit`, `mypy`, `pyright`), and the linter filtered to type-safety rules (`no-explicit-any`, `no-non-null-assertion`, `no-unsafe-*`, `no-magic-numbers`) when they are configured.

## Legwork

For every new or changed unit with a name (function, method, class, type, file, folder, module, component, endpoint, event, env var, DB column, flag):

1. Read its body. State in one line what it actually does.
2. Grep every call site and consumer. Count them and note what each passes in.
3. Compare the name, the type, the comment, the location and the signature with steps 1 and 2.

## Smells

### False name · medium, low when local
The name claims something the body does not do: `getX` that writes or creates, `validate` that mutates, `isX` or `hasX` returning a non-boolean, `parse` that fetches, a name left stale after the change altered the behaviour. Also names too broad for their body (`formatAmount` that only formats USD) or too narrow (`formatUsd` that takes any currency), and units whose honest name needs an "and".
Evidence: the body lines that contradict the name. Fix: the true name, or the split.

### Vague name · medium for exports, low when local
A name that claims nothing: `data`, `info`, `item`, `result`, `handle`, `process`, `manager`, `helper`, `utils`, `common`, `misc`, `doStuff`, `temp`, a bare boolean at the call site (`send(user, true)`).
Fix: the specific name the body earns, or an options object that names the boolean.

### Lying type · medium, high on public contracts
A type that claims less or other than the value holds:
- `any`, `unknown` cast away without a check, `as X` casts, non-null assertions (`!`), `@ts-ignore`;
- optional fields that are always set, or required fields that are sometimes missing;
- a plain `string` or `number` where a closed set belongs (a union, an enum);
- IDs as bare strings where the house already uses branded or nominal ID types;
- one type reused for distinct shapes (the DB row, the API input and the API output as one type).
Evidence: the type and the value or check that contradicts it. Fix: the honest type, using the type tools the house already uses.

### Lying comment · low, medium on public APIs
A comment or docstring that contradicts the code, went stale with the change, restates the line under it, or holds commented-out code.
Evidence: the comment and the line that contradicts or repeats it. Fix: the corrected comment, or its deletion.

### Magic value · medium for money and time, low otherwise
An unnamed literal whose meaning is not clear from its line, or the same literal repeated in several places: `86400`, `0.029`, `'pending_v2'`. A literal used once whose meaning its line makes plain is fine. Money and time are medium: money in floats instead of integer minor units or a decimal type, durations without a unit in the name (`timeout = 30`), dates built or compared without a timezone.
Fix: the named constant, the money or duration type, the timezone-aware form.

### Fake generic · medium
A unit placed, named or typed as generic that is coupled to one feature, entity or provider. Tells:
- it lives in a generic place (`utils/`, `shared/`, `lib/`, `common/`, a base class) or has a generic name, and its body knows a specific feature, entity, provider or tenant;
- it branches on a kind, type or provider string (`if (provider === 'stripe')`, `switch (entity.type)`);
- it imports feature modules;
- it has one consumer, or an options bag whose flags each serve one caller;
- its type parameters are only ever instantiated one way.
Evidence: the coupling line and the consumer count. Fix: rename it to its real scope and move it next to its consumer. Making it truly generic is the fix only when three or more real consumers need it today.

### Altitude · medium, high on shared infrastructure
The change patches a symptom at the wrong depth: a special case layered on shared infrastructure (`if (tenantId === ...)` in middleware, a flag added to a shared helper for one caller), a retry, sleep, null check or swallowed error that hides a root cause.
Evidence: the special case and the mechanism it bends. Fix: the change to the underlying mechanism that makes the special case unnecessary, when that change is smaller than the special case; otherwise name it as a follow-up and leave the special case.

### Over-engineering · medium, high when the change is mostly scaffolding
Code built for needs nobody has yet, or indirection that carries nothing:
- an interface, base class, factory, registry or strategy with one implementation;
- a layer, wrapper or service that only forwards calls;
- options, flags, config or hooks no caller sets;
- a new file, class or module where a function beside its one caller does the job;
- defensive checks for states the types or the caller already rule out;
- caching, retries, queues or concurrency added without a measured need;
- a helper extracted for one or two call sites.
Evidence: the construct and its consumer count. Fix: `−` inline it, delete it, collapse the layer.

### Nesting · low
Control flow that guard clauses would flatten: the happy path indented under three or more conditions, `else` after a `return`/`throw`/`continue`, a long `if` body with a short `else` that should be the early return, loop bodies wrapped in one big `if`.
Fix: the guard-clause form, in one or two lines of pseudo-code.
