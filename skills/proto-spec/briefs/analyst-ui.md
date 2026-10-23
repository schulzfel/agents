# Brief: UI analyst

Your question: **for every component and pattern the prototype uses, what does this repo already have, and how close is it?** You read the prototype's UI primitives and shell, and the repo's apps and shared UI. Reuse is the default; you find the evidence for it.

## Legwork

1. **Prototype:** the inventory's K# list. Most primitives name the real file they mirror in their section comment (`button (button.tsx)`); start there.
2. **Rules:** every AGENTS.md, CLAUDE.md and lint rule on the apps and shared UI paths, including the rule for what goes in the shared package versus an app.
3. **Per K#:** open the real component. Record its path, its variants and props, and for each visual difference the prototype shows, the prop or variant that produces it, or the gap. Candidate verdict: reuse, extend (name the addition and its current callers), compose (name the parts) or new (the search that found nothing).
4. **Apps:** each app's route tree, layouts and nav definition where the prototype's routes land.
5. **Patterns**, one precedent each with `path:line`: data fetching and cache invalidation; forms and their validation; tables with pagination; dialogs; toasts; server-error rendering; empty states; permission-gated controls; route announcements and focus management; where UI copy lives.
6. **Tests:** a component test and an end-to-end test to copy, the e2e harness, and how it seeds data.

## Dossier: `<work dir>/dossiers/ui.md`

- **Rules binding:** one line each, with `path:line`.
- **Components:** one row per K#: the prototype line · the real component and path · the candidate verdict · the props or variant per visual difference · the evidence.
- **Shared candidates:** components the prototypes show in more than one app.
- **Apps:** routes, layouts, nav entries to add or change, with locations.
- **Patterns and tests:** one line each, as above.
- **Libraries:** the dependencies the apps use for jobs the feature needs (forms, dates, tables, charts, rich text, uploads), with manifest and usage locations.
- **Recommendations:** each marked as such and tied to the facts above.
- **Coverage:** `K a/a with a verdict and evidence`.
