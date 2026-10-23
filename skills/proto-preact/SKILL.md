---
name: proto-preact
description: The prototype skill, built in Preact + htm + signals instead of plain JS. Same workflow; smaller, sturdier files.
disable-model-invocation: true
---

# Prototype (Preact)

A prototype is the app with the feature already in it: a clickable, high-fidelity replica the owner can use, in one HTML file built with Preact, htm and signals from a CDN, with no build step. It is not a page that describes a design. What the owner ratifies in it is carried into the implementation 1:1, so the prototype is where the UI gets decided and the implementation copies it.

You do not build it and you do not pre-write it. You settle what it must show, brief one Opus subagent to build it in one pass, gate what comes back, show it to the owner, and write what they ratify into the spec.

In this folder: `brief-template.md` (the builder's prompt, with slots), `builder-guide.md` (the house rules the builder reads first; read it once yourself), `scripts/` (`check.mjs` is the gate; `outline.mjs`, `shots.mjs`, `cdp.mjs`). Nothing here belongs to one project. The app, its stack, its conventions and everything worth reusing come from the repository you are in.

Not for: a change with no screen; one label or one field (describe it in chat); choosing between visual directions (a prototype renders one settled direction).

## Procedure

1. **Settle the behavior.** A prototype renders decisions; it does not find requirements. It comes after the design is approved (a spec, or a design approved in this conversation) and before the implementation plan. List every surface the feature touches: each new screen, flow and dialog, each nav change, each existing screen that changes.
2. **Find the previous prototypes.** They are the fast track and the style guide. Look in this checkout (`ls -d .artifacts/prototypes/*/`), in the main checkout when this one is a worktree (`git worktree list`), and wherever the owner says earlier ones live. Prefer one the owner ratified: a spec names it (`grep -rn "normative for UI" .artifacts/specs`). `node <this folder>/scripts/outline.mjs <file>` shows what each holds without reading it. Then settle what this prototype takes from them:
   - **Same app, a Preact prototype** (its file has an import map naming `preact`): the newest ratified one is the base. The builder starts from a copy of it and keeps its kit: utilities, UI primitives, shell, runtime.
   - **Same app, a plain-JS prototype** (from the `prototype` skill): the builder ports its theme, class recipes, shell and data into Preact components and builds the runtime fresh. It is slower than a copy, but faster than starting from nothing.
   - **Another app in this repo:** the builder ports its mechanics (runtime, scenario runner, Scenarios panel) and whatever the two apps really share, and builds this app's shell from source.
   - **None:** this is the project's first. The builder builds the kit as well as the feature, from the app's own source and `builder-guide.md`. It takes longer, so tell the owner; the next one starts from a copy of it.
3. **Map the real code** for every surface in step 1: the nav definition, the page each screen sits beside, the nearest precedent for every new table, form, dialog and card, the helpers that format and mask what is shown, where an API refusal is rendered, the permission keys, and anything in the code that contradicts the design or that the design does not cover. You locate, the builder reads: the brief carries each path and what to take from it, not line ranges, class recipes or copied code. When that is more than a handful of files, send `Explore` agents, one per area, and open yourself only what settles an open point. Every path you cite exists (`ls` it).
4. **Sort what you found** into three piles:
   - **Locked**: what the design fixes. Labels and sentences are quoted verbatim.
   - **Open points**: where the design is silent or the code contradicts it (a permission that does not exist, a second path to the same action). Choose what the locked decisions support, write it in the brief as choice and alternative, and raise it with the owner at ratification. Only a gap that changes which screens exist goes to the owner before dispatch, as one question with options.
   - **The builder's**: wording, layout and tones the design leaves open. The builder drafts them and the owner ratifies them. Do not write them yourself.
5. **Write the brief** from `brief-template.md`, every slot, to `brief.md` in the prototype's folder. It is that template even when an `orchestrator`-style brief contract is in force: a GOAL/FACTS/CHANGE brief fixes every decision in advance, and here the builder decides what the design left open. No length limit, one builder, never sliced; a previous prototype's `brief.md` shows the density. Enumerate the states of every screen. Name the seed data: real names and amounts the owner will recognise, taken from the conversation or from the base's baseline data, with account numbers and other sensitive identifiers masked. List a Scenarios tour that reaches every screen, state and refusal. Do not restate `builder-guide.md`.
6. **Dispatch** one builder in the background: `Agent(subagent_type: "general-purpose", model: "opus", description: "Build <feature> UI prototype")`, with the prompt "Your brief is `<absolute path>/brief.md`. Read it in full before anything else, and again whenever your context is reset. It is your whole task." Not an execution-only agent such as `worker`: the builder makes design choices, and a worker returns those as objections. Tell the owner what the brief locks, what it leaves to the builder, where the file will land, and that a full feature takes an hour or more.
7. **Relay changes.** A change from the owner while it builds goes to the same agent by `SendMessage`: "Design change from the owner — apply it before you finish, even if that screen is already built", then the concrete labels, routes and copy, then "Everything else stays per the brief. Include this in your decisions list." A renamed thing is renamed everywhere: label, title, route, nav.
8. **Gate the report.** It is a claim until the gate passes in your hands.
9. **Show it** and ask for ratification.
10. **Write the ratification into the spec**, then plan or implement.

Output path, always: `.artifacts/prototypes/<YYYY-MM-DD>-<feature>-ui-prototype/content/<feature>-ui-prototype-v1.html`, with your `brief.md` and the builder's `scratch/` beside `content/`. The folder must be gitignored (`git check-ignore -q .artifacts`); if it is not, tell the owner before anything is written there.

## Gate

1. `git status --short` reads as it did before dispatch: the builder changed no tracked file.
2. `node <this folder>/scripts/check.mjs <file>` ends `RESULT: PASS`. Every WARN line is fixed, or justified in the report.
3. The report has its four parts, and its lists account for every `Decision:` and `Not in the app:` in the file (`grep -n`).
4. Each locked label and sentence from the design is in the file verbatim (`grep -c` each one).
5. Look: `node <this folder>/scripts/shots.mjs <file> <its scratch dir> --steps 2,5,9` (three or four steps of your choosing) and read the PNGs. It must read as the app. A caption, callout or explanatory paragraph inside the app surface is a defect.

A failure goes back to the same agent by `SendMessage` as findings, one line each (what, where, the evidence, the proof required); the gate runs again on its next report. A builder that died mid-run is resumed the same way: the file on disk is its state (`ls -la`, `outline.mjs`), so say "resume from the file".

## Show and ratify

Open the file where the owner is looking: inside Orca (the `ORCA_*` variables are set), a browser tab (REQUIRED SUB-SKILL `orca-cli`, `orca tab create --url file://<path>`); otherwise `open <path>`. Then one message, in this order:

1. Where it is and how to tour it: the path, the number of steps, the tour in one line.
2. **What you ratify by approving**, grouped by screen, one line each: the decisions the owner would want a say in, from parts 2 and 3 of the report.
3. **Needs your call**, numbered: the brief's open points, and each ambiguity, contradiction or departure from the app the builder reported, each with your recommendation.
4. What happens on approval.

On approval, edit the spec before anything else:

- Status line: "UI ratified via the prototype (see §N)."
- A locked decision: "**The prototype is normative for UI** (`<path>`, ratified <date>): labels, copy, tones, dialog text, empty states and focus behavior carry into implementation 1:1. Where this document and the prototype differ on UI, the prototype wins."
- UI sections keep structure and contracts and point to the prototype for the rest. Apply what the owner ruled on, renames included.

Implementation briefs then cite `<prototype path>:<line>` under FACTS.

Changes after the owner has seen a version are a revision (next section). A ratified file is never edited, because briefs cite its lines.

## Revisions

A revision is an edit of the last version, never a rebuild. It takes minutes, not an hour; if one runs past about 20 minutes, find out what it is redoing.

- **The change list is the owner's changes and nothing else.** Each change as the owner said it, then its concrete target: the label, route, control or column, and the screens it reaches. Under a screen of text, sent inline by `SendMessage` to the same builder. No sweeps the owner did not ask for ("go through every other table", "apply the design skill to everything"), no re-review of the whole file, no new brief file to read beside `brief.md`.
- **Changes that arrive while the builder is still running** go in by `SendMessage` before it reports (step 7), not into a new version.
- **The builder** copies vN to vN+1 and edits only what the list reaches (`builder-guide.md`, "A revision").
- **The gate** is the same five checks, but the look (check 5) covers only the steps the changes touch.
- **Show it** with only what changed: one line per change, and any new call for the owner.

The file carries real names and lives in a gitignored folder. Sharing or publishing it is the owner's call, and so is where it goes when its checkout is a temporary worktree.

## Red flags

| Thought                                                    | Reality                                                                                                                  |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| "A few annotated screens will explain it faster"           | That is a document. The owner's verdict on one: "this is not a prototype, you're trying to make docs from an html page". |
| "It's only HTML, I'll build it myself"                     | It is thousands of lines and an hour or more. Your context is for the brief, the gate and the owner.                     |
| "I'll pre-write every string so nothing is left to chance" | Then nothing is decided in the prototype and the session went into the brief. Lock what the design locks.                |
| "Let me study the old prototype and its scripts first"     | Find it, outline it, name it in the brief. The builder reads it, and `scripts/` already holds the checks.                |
| "This is a job for a `worker`, with the full contract"     | A worker may not decide the ambiguous. This builder must, and reports what it decided.                                   |
| "The builder will work out the states"                     | A state missing from the brief is missing from the prototype. Enumerate them.                                            |
| "Made-up names are safer than real ones"                   | The owner reads a scenario through names they know. The file is local; sensitive identifiers stay masked.                |
| "Start clean, the old prototype is for another feature"    | Its shell, primitives and runtime are the kit. A fresh shell is a different app.                                         |
| "The report says every check passes"                       | A claim. Run `check.mjs`.                                                                                                |
| "Tiny tweak, I'll edit the ratified file"                  | Briefs cite its lines. Next version file.                                                                                |
| "New version, so a fresh build"                            | vN+1 is a copy of vN with the owner's changes edited in. Nothing else is rebuilt, re-read or re-checked.                 |
| "While it's in there, have it improve every screen"        | A revision is the owner's list. A sweep turned a ten-minute edit into an hour, and the owner noticed.                    |
| "The spec already describes the UI"                        | After ratification the prototype wins on UI. Write that into the spec.                                                   |