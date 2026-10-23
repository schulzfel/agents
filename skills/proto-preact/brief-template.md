Exit code 1
# Prototype brief

Fill every `{{slot}}`, delete the guidance in parentheses, and save everything below the rule as `brief.md` in the prototype's folder: the builder is sent to that file and re-reads it whenever its context is reset. Paths inside the repo are relative to its root; paths outside it are absolute. A slot you cannot fill is an open point: choose, and list it under "Open points". A previous prototype's `brief.md`, where the project has one, shows the density a filled brief has.

---

Build a high-fidelity, self-contained HTML prototype in Preact of {{the feature, in the app's own navigation terms}} for {{app}}. Repo: `{{absolute repo root}}` (branch `{{branch}}`); paths below without a leading `/` are relative to it. The owner will ratify what the prototype shows and the implementation will copy it 1:1, so every label, layout, state and refusal message you render is a product decision. Make each one deliberately, in the app's existing voice.

OUTPUT: one self-contained HTML file (Preact through an import map, per `builder-guide.md`) at
`.artifacts/prototypes/{{YYYY-MM-DD}}-{{feature}}-ui-prototype/content/{{feature}}-ui-prototype-v1.html`
Change no other file in the repository. Your scratch goes in `scratch/`, beside `content/` and this brief.

## Read first, in this order

1. `{{skill dir}}/builder-guide.md` — the house rules for every prototype: what it is, how to build it, the conventions, the self-check, the report. Follow all of it.
2. `{{spec path}}` — the design you are prototyping. {{the sections that hold the locked decisions and the UI; if the design lives only in the conversation, paste it at the end of this brief and say so here}}
3. Previous prototypes: {{one of three. (a) The base, `path`: the newest ratified prototype of this app. Start from a copy of it and reuse its shell; do not invent a design system. Say what this feature takes from it: "its orders page is where screen 3 starts". (b) `path`, a prototype of another app in this repo: port its mechanics and what the two apps share, and build this app's shell from source. (c) None: this is the project's first prototype; build the kit from the app's source as `builder-guide.md` says.}}
4. The real app, the authority on everything a previous prototype lacks or has drifted from:
   - `{{path}}` — {{what to take from it: "the exact nav tree and badge pattern"}}
   - `{{path}}` — {{…}}

   (One line per file, each one you opened this session: the nav definition; the page each new screen sits beside; the nearest precedent for every new table, form, dialog and card; the helper that formats or masks each value shown; where the app renders an API refusal. Say what to take, not which lines: the builder reads the file.)

## Screens to build

**Shell — what changes on every screen**

- {{nav items added, renamed or removed: position, badge, screen-reader label. "Everything else identical to the real nav."}}
- Words: {{names to use everywhere, and names that must not appear}}

**1. {{Nav path → Screen}}** (`#/{{route}}`) — {{what the screen is for}}

- Title and subtitle: {{the exact text if the design fixes it, else "draft it; it must say …"}}
- {{Toolbar: each filter, its options and default; what a change resets}}
- {{Table: the columns in order; per column what the cell shows: badge and tone, mask, link, tooltip, the "—" case}}
- {{Actions on the page and on a row; when each is shown, disabled or hidden, by state and by permission}}
- States: {{first-use empty · filtered empty · load more (prove it appends, then disappears) · the role without edit rights · the error case}}
- Seed data: {{how many rows; the real customers, counterparties and amounts; the cases that must be present; where a rule computes something, the numbers it must give}}

**2. {{Flow}}** (`#/{{route}}`)

- {{Step by step: what opens, what arrives prefilled, what the operator does, and the end state: toast text, where it navigates, which row, badge or count changes}}
- {{Each dialog: its fields, the rules they enforce, and any sentence the design fixes, quoted. Confirm copy that must carry a decision: say which decision}}
- {{Each refusal: the exact message if the design gives one, and whether it lands on a field or in a toast}}
- {{Variants: the duplicate, the over-limit, the already-done}}

(Repeat per screen and flow. An existing screen that changes gets three bullets: what is gone, what replaces it, what stays as it is.)

## Open points

Places where the design is silent or the code contradicts it. Build the choice; the owner rules at ratification.

1. {{what is open}} — build: {{the choice}}. Alternative: {{the other reading}}.

(Delete the section if there are none.)

## Scenarios

One mode, about {{N}} steps, walking a reviewer through: {{a → list that reaches every screen, every state, every refusal and every open point named above}}.

## Yours to decide

Everything this brief and the design leave open: wording, layout, tones, order, focus. Decide it, mark it `Decision:` in the source, and list it in your report: the owner ratifies that list. {{anything deliberately left to the builder, or delete this sentence}}

## Check and report

As `builder-guide.md` says: the gate passes, every flow above is driven end to end, you look at the screenshots, then the four-part report. That report shape replaces any other you would use. {{task-specific additions, or delete this sentence}}
(eval):1: ===== not found
