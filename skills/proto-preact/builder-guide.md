# Preact prototype builder guide

You are building a prototype from a brief, in Preact (see Mechanics). This guide holds what every prototype has in common; the brief holds what is specific. Where they disagree on a screen, the brief wins. `scripts/` is beside this file: call it by absolute path.

## What you are building

The app with the feature already in it: the real shell, the real components, realistic data, every control doing what it will do. The owner uses it to understand the feature, ratifies what they see, and the implementation copies it 1:1. So every label, empty state, dialog sentence and refusal you render is a product decision. Make each one deliberately, in the app's own voice.

It is not a document about the design. Inside the app surface there are no captions, annotations, callouts, "proposal" banners or explanatory paragraphs: only what the real screen will show. Explanation has one home, the Scenarios panel, which is prototype chrome.

The brief names the project's previous prototypes, when it has any. They are your fast track and your style guide. Never read one whole: `node scripts/outline.mjs <file> --decls` prints its map, then read the section you need by line range.

## Where it lives

```
.artifacts/prototypes/<YYYY-MM-DD>-<feature>-ui-prototype/
  brief.md                                  your brief
  content/<feature>-ui-prototype-v1.html    the prototype, one self-contained file
  scratch/                                  your flow checks and screenshots
```

Write nowhere else. No tracked file in the repository changes.

## How to build it

1. **Start from the base, not from zero.** `cp` the base the brief names to your output path, then print its outline. A prototype built to this guide opens with its kit (utilities, UI primitives, shell, runtime with the scenario runner) and goes on to its feature (data, derivations, screens, routes, steps); the outline shows where one ends and the other begins. Keep the kit. Of the feature sections, keep only screens your feature changes or links into; replace the data, routes and steps. Nothing of the base's feature stays unless your screens use it: no function, constant, style or string (the gate lists unused names).
2. **The real app outranks the base.** The base is a snapshot. Re-read the nav definition, the theme tokens and each component you render in the real source, and bring the kit up to date where the app moved on.
3. **Copy, never approximate.** Theme tokens come from the app's stylesheet. Each primitive's classes are the component's own class recipe, merged as the app resolves them. A new screen is assembled from the same primitives the app would use, following the nearest real page.
4. **The files are your memory.** A build this size outlives your context. Write each section to the file as soon as it works, and keep what you verified in the app and what you decided in `scratch/notes.md` as you go. After a context reset, read `brief.md` and your notes again in full and re-orient in your own file with the outline, not by re-reading it. Leave no build markers behind.
5. **Leave a trail in the source.** A section opens with a banner comment (`/* ===== … ===== */` over several lines) and a part with a rule comment (`/* ---------- name ---------- */`); `outline.mjs` reads both. Each names the real file it mirrors, or the file a new part should become (`components/invoices/invoices-table.tsx`). Mark every choice the brief left open with a `Decision:` comment at the line that renders it, and every departure from the real UI with `Not in the app:` and the reason. The report is built from `grep -n "Decision:\|Not in the app:"`, and implementers will cite these lines.

**A plain-JS base** is a prototype built by the `prototype` skill. It has no import map and renders HTML strings through `render()`. Start a new file, not a copy, because its runtime is not this one. Port its theme, the class recipes of its primitives, its shell markup and its data into components, then build the mechanics as the next section describes.

**A previous prototype of another app** (the brief names it): start a new file, not a copy. Port its mechanics (runtime, scenario runner, Scenarios panel) and the primitives the two apps really share. Build this app's theme, shell and screens from its own source. Names and data do not cross from one app to another.

**No previous prototype** (the brief says so): you are building the kit as well as the feature. Build the theme, the primitives and the shell from the app's own source: the tokens of its stylesheet, the markup and classes of its components, its layout and its nav. Build the mechanics as the next section describes. Lay the file out in the order above, kit first and feature after, so the next prototype can start from a copy of yours.

## A revision

When your task is a list of changes to a version that already exists:

1. `cp` the last version to the next file name (`-v2.html`, `-v3.html`). That copy is your start. Do not rebuild it from your parts, the base or the app.
2. Find each change with `outline.mjs` and `grep -n`, and edit those lines. Read the real app only for a precedent a change needs that you have not read; your `scratch/notes.md` already holds the rest.
3. Touch nothing the list does not reach. A fact that leaves one place goes to the one place the list names.
4. Scenarios: rename, add or drop only the steps the changes touch.
5. Checks: adjust only the flow assertions the changes break or need; run `check.mjs` once, at the end; screenshot only the changed steps.
6. Report only what changed: each change and the decisions it took, any new `Not in the app:`, and the gate's last line.

## Mechanics

What the kit does, whoever wrote it. It uses Preact with htm templates and signals, loaded through one import map. There is no build step and no JSX. Copy the import map from the base when there is one. Otherwise start from this one:

```html
<script type="importmap">
  {
    "imports": {
      "preact": "https://esm.sh/preact@11.0.1",
      "preact/hooks": "https://esm.sh/preact@11.0.1/hooks?external=preact",
      "htm/preact": "https://esm.sh/htm@3.1.1/preact?external=preact",
      "@preact/signals": "https://esm.sh/@preact/signals@2.11.3?external=preact"
    }
  }
</script>
<script type="module">
  import { render } from "preact";
  import { html } from "htm/preact";
  import { signal, computed, effect, batch } from "@preact/signals";
</script>
```

Every version is pinned exactly. `?external=preact` makes each package share the one Preact the map names, because a second copy breaks hooks and signals without an error. Add a package only when the app itself uses it (its date or number formatter, for example). Pin it the same way, and add `?external=preact` if it imports Preact.

- **State.** `BASE` is the baseline data, built once and never written. `S` is the live data: an object of signals, one per collection (`S.invoices`, `S.customers`). Writers replace a collection's value the way the API's response would, and they are the only code that changes `S`. `UI` holds view state as signals: the route, the overlay stack, filters, the current step, and whether the panel is open. Derived values are `computed`, one per fact. A component reads `.value` and re-renders when what it read changes. Keep typing-in-progress in `useSignal` or `useState`, but anything a step sets lives in `S` or `UI`. Inside a component, always use `useSignal`. A bare `signal()` there is created fresh on every render and loses its value.
- **Components.** Each is a function that returns `` html`…` ``. It is named after the real component it mirrors (`InvoicesTable` for `components/invoices/invoices-table.tsx`) and takes the real component's props. The kit's primitives (`Button`, `Badge`, `Table`, `Dialog`, `Sheet`, `Toast`…) carry the real class recipes. Screens are assembled from them, as the app assembles its pages. In htm, a component is written `<${Name} prop=${value} />`, and an expression is written as `${…}`, never `{…}`.
- **Focus.** Preact patches the DOM in place, so focus and the caret survive re-renders without help. Give every list item a stable `key` (its id), so a list that changes keeps its focus too. Controls that a flow drives carry `data-fk` as their test hook. When the focused control goes away (a deleted row, a closed menu), move focus yourself to the open dialog or to `#main-content`, never to `<body>`.
- **Routing.** `UI.route` follows `location.hash` through one `hashchange` listener. One `ROUTES` table maps each pattern to a screen component, and each screen gives its title and body. An `effect` on the route sets `document.title`, announces the page in a live region, and closes what the old page had open.
- **Events.** Handlers sit inline (`onClick=${…}`) and call named writers that mirror the API calls the implementation will make (`voidInvoice(id, reason)`).
- **Overlays.** Dialogs and sheets are a stack in `UI`, rendered by `<${Overlays} />` into their own root (`#overlays`, a second `render` call), each with `role`, `aria-modal="true"` and a labelled title. While one is open, an `effect` makes the app root `inert`, Tab cycles inside the top one, and Escape closes it. Each stack entry remembers the control that opened it, and closing returns focus there synchronously. Inside the close writer, right after the stack shrinks, call `opener.focus()`, because signal effects run synchronously and `inert` is already gone. A `setTimeout` leaves focus on `<body>` for a moment, and the gate catches it.
- **Toasts and announcements.** A `#toaster` region; a refusal is `role="alert"`. A polite live region reports results that have no toast: rows appended, a record loaded.
- **Scenario runner.** `STEPS` is an array of `{ title, description, route, before?, open? }`. `runStep(i)` works in two parts:
  1. Inside one `batch`, it clears the toasts, resets `UI`, sets every signal of `S` to a fresh copy of `BASE`, runs `before` (the step's state), and sets the route.
  2. It then runs `open` (a dialog to open, a control to focus) in a `setTimeout(…, 0)`, after Preact has rendered.

  The Scenarios panel lists the steps and calls `runStep`. Module scope is not global, so end the script with `Object.assign(window, { STEPS, runStep })`.

## House conventions

- **One file.** Inline CSS, one import map and one inline module script. Third-party assets come over https from public CDNs. Anything the code imports comes through the import map. The app's CSS framework's browser build, its fonts and its icon set load as tags, matching the app's stack. It opens from `file://` and logs nothing to the console.
- **Routes mirror the app's router** as hash routes, minus any prefix every route shares (`#/payments/<id>` for `/dashboard/payments/<id>`), query strings included. Redirects the change introduces work. A route the change removes shows the framework's own 404.
- **The whole shell is present**, as the role that uses the feature sees it. A page the feature does not touch keeps its nav item and reads "… is outside this prototype"; an out-of-scope control answers with a toast saying the same. No dead ends, nothing silently missing.
- **Where you design, keep it spare.** A new screen, and an app that has no screens yet, are yours to design, and the owner's rule is the cleaner the better: show each fact once, write no text that explains the obvious or narrates the interface, and add no chrome that repeats what the screen already says. Where the app already has the element, copy the app.
- **Scenarios panel.** Docked right, outside the app root so it stays usable while a dialog makes the app inert. Numbered steps; each has a one-line title and a two-sentence note saying what to look at and what the system does. Previous, Next, Reset. Closed, it is a floating button that moves to the bottom left while a dialog or sheet is open. When screens differ by permission it also carries one `Viewing as` switch, which each step sets. It holds nothing else: no data sheets, no lists of open questions. Those go in your report.
- **Every step rebuilds its own state**: reset to the baseline, apply the step's setup, navigate, then open or focus what the step is about. Steps run in any order. Between steps the app is live: dialogs submit, rows update, badges recount, toasts fire.
- **State has one owner per fact.** Baseline data, a live copy, derived values each computed by one function, and writers that change state the way the API will. Name them as the implementation should.
- **Data is the business the owner knows, and deterministic.** The customers, counterparties, amounts and cases the brief lists, never an invented "Acme"; ids, addresses and hashes valid for their format, checksums included; a fixed clock, stated in the panel. No `Math.random()`, no `Date.now()` at render.
- **Money is never a float.** Strings in the app's display format; sums on integer minor units (`BigInt`). Times render in the viewer's time zone.
- **Masked like the app masks** (find its helper), with the full value in the accessible name. Account numbers are masked always, even where the app prints them whole, because the data is real: mark that `Not in the app:`. Long values wrap; nothing is clipped.
- **Refusals look like the app's.** Find where the app turns an API error into UI and render a refusal exactly that way: the same toast or field message, down to anything the app appends, such as a trace id. Validation sits on its field and is announced.
- **The repo's accessibility standard applies in full** (WCAG 2.2 AA where it states none), because the build copies the prototype: native elements, every icon-only or ambiguous control named with action and object, dialogs that trap focus, close on Escape and return focus to their trigger, focus never dropped to `<body>`, status never by color alone, 24px targets, reflow down to 320px (container queries on the main column: the docked panel narrows the page), both themes if the app has both.

## Runtime contract

`scripts/check.mjs` drives any prototype that keeps these:

- `window.STEPS` (`{ title, description, route, before?, open? }`) and `window.runStep(index)`, assigned from the module
- `#app`, `#main-content` (the focusable main region), `#main-scroll` (the scrolling column), `#toaster`
- dialogs and sheets carry `aria-modal="true"`; refusal toasts carry `role="alert"`; in-app links are `<a href="#/…">`

## Self-check, then report

1. **Gate:** `node scripts/check.mjs <file>` must end `RESULT: PASS`. It proves the file is self-contained, the console is clean, every step and reachable route renders without `undefined`/`NaN`/`null`, steps are order-independent, every control is named, step dialogs trap and return focus, and nothing scrolls sideways or clips at 320–1920px. Fix every FAIL in the prototype, never in the script. Fix or justify every WARN. It takes about two minutes; run one at a time.
2. **Flows:** for each flow the brief says works end to end, drive it with real key presses in `scratch/check-flows.mjs` and assert the end state (the row flips, the count changes, the button disappears). Expected texts are written out from the brief, never read back from the file. Wait on the condition, never on a fixed sleep. Exit 1 on any failure:
   ```js
   import { launch, pageUrl } from "<this guide's folder>/scripts/cdp.mjs";
   const { page, close } = await launch({ workDir: import.meta.dirname, timezone: "UTC" });
   let failed = 0;
   const expect = (name, ok) => (console.log(`${ok ? "PASS" : "FAIL"} ${name}`), ok || failed++);
   await page.goto(pageUrl(`${import.meta.dirname}/../content/<feature>-ui-prototype-v1.html`, "/invoices"));
   await page.waitFor(`!!document.querySelector('[data-fk="invoice-void:INV-1042"]')`);
   await page.press('[data-fk="invoice-void:INV-1042"]'); // focus, then activate: the confirm dialog opens
   await page.key("Enter"); // confirm with the reason still empty
   const refusal = await page
     .waitFor(`document.querySelector('[aria-invalid="true"]')?.getAttribute("aria-describedby")`)
     .catch(() => null);
   expect("voiding without a reason is refused on the reason field", !!refusal);
   await close();
   process.exit(failed ? 1 : 0);
   ```
3. **Look at it:** `node scripts/shots.mjs <file> scratch/` (then `--width 320` and `--dark` for the densest steps). Read the PNGs. Compare with the real screens and fix what is off.
4. Format the file the way the repository formats files. Prettier skips gitignored folders without a word: pass `--ignore-path .prettierignore`, then run the gate once more.

Your final message, compact, restating nothing from the brief:

1. The file path.
2. Every decision you made beyond the brief, grouped by screen: labels, copy, tones, column order, empty states, dialog text, focus behavior. These get ratified and carried into the implementation.
3. Every place the brief, the spec or the app was ambiguous or contradictory, what you chose, and every `Not in the app:` departure.
4. Check results: the gate's last line, each warning with its fix or justification, the flows you drove, what the visual pass changed.

A missing or contradictory detail is not a reason to stop: choose what the design's locked decisions support, mark it `Decision:`, and report it under 3. The brief's open points are built as chosen.
