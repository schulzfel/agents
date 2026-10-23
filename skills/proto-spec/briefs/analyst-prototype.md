# Brief: prototype analyst

Your question: **what does this prototype demand from the system, screen by screen?** You read the screens the lead assigned you (all of them, or a group of routes) and write down everything a builder must make true, as a dossier the spec is written from. The data, state-changing functions and components behind the screens belong to the data, API and UI analysts; you describe what the screens show and do.

## Legwork

1. Read your inventory: the routes (R#), the Scenarios steps (S#) that render them, and the `Decision:` (D#) and `Not in the app:` (N#) lines in your screens' sections. This is your checklist.
2. Outline the prototype and read each of your screens' sections by line range.
3. Where a screen's behaviour depends on a step you cannot read statically (a timer, a role switch), read the step's `runStep` branch.

## Dossier: `<work dir>/dossiers/prototype-<app>[-<part>].md`

One section per screen (route), in this order:

- **Screen:** route, purpose in one line, prototype line range, the S# that render it.
- **Shows:** each field displayed: meaning, format (the prototype's formatter, by line), and the data it comes from.
- **States:** every state (empty, loading, error, refusal, each permission variant, each status of the record): the condition that produces it and its prototype line.
- **Actions:** every control that changes something: the control (line), inputs, client-side validation (line), each refusal (line), the resulting state, and what follows (toast, navigation, announcement, focus move).
- **Rules:** every computed value or business rule the screen applies (eligibility, sorting, status, limits, money and date formatting): inputs and output in words, with the line.
- **Behaviour:** focus order and return, Escape, keyboard paths, live messages, breakpoints: line references only.
- **Prototype-only:** stand-ins, simulated clocks, Scenarios switches and `Not in the app:` lines on this screen, each with the real mechanism the app needs instead.
- **Decisions:** each `Decision:` line on this screen, by D#, in one line.

Then, for the whole dossier:

- **Contradictions:** where the prototype and the design spec disagree, both locations.
- **Coverage:** `R a/a · S b/b · D c/c · N d/d`: each of your inventory IDs appears in a section above. List any you could not place.
