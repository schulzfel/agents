# Site structure

How a docs set in this style is organized on disk and in navigation, as practiced by the agent-browser docs (`docs/content/docs`, built with Fumadocs under Geistdocs). Apply the same shape to any static docs generator that reads a folder of Markdown or MDX; only the ordering file syntax changes.

## Folder layout

```text
content/docs/
├── meta.json              # navigation order and section labels
├── index.mdx              # introduction
├── installation.mdx
├── quick-start.mdx
├── commands.mdx           # reference
├── configuration.mdx      # reference
├── sessions.mdx           # one page per feature
├── recording.mdx
├── security.mdx
├── providers/             # a family of sibling integration pages
│   ├── meta.json
│   ├── browserbase.mdx
│   └── kernel.mdx
├── engines/               # a family of sibling variant pages
│   ├── meta.json
│   └── lightpanda.mdx
└── changelog.mdx
```

- Flat at the top level. One file per feature, named by the feature's noun in kebab-case (`init-scripts.mdx`, `cdp-mode.mdx`).
- A subfolder only for a family of siblings that share a skeleton (providers, engines, backends, SDK languages).
- No nested folders beyond one level.
- Images under `public/<page>/`, referenced root-relative: `![Example contact sheet](/recording/contact-sheet-example.png)`.

## Navigation order

The root ordering file groups pages with labelled separators. Keep this sequence:

```json
{
  "pages": [
    "index",
    "installation",
    "quick-start",
    "skills",
    "---Reference---",
    "commands",
    "configuration",
    "selectors",
    "---Features---",
    "sessions",
    "recording",
    "security",
    "---Providers---",
    "...providers",
    "---Engines---",
    "...engines",
    "---",
    "changelog"
  ]
}
```

1. Getting started: introduction, installation, quick start, and anything else a new user needs on day one.
2. Reference: the full command list, configuration, and core concepts (selectors, snapshots).
3. Features: one page each, ordered from most to least commonly needed.
4. Families: each subfolder has its own ordering file with a `title` and `pages` array, listed alphabetically or by popularity.
5. Changelog last, after an unlabelled separator.

A family subfolder's ordering file:

```json
{
  "title": "Providers",
  "pages": ["agentcore", "browser-use", "browserbase", "browserless", "kernel"]
}
```

## Frontmatter

```yaml
---
title: "Init Scripts & Extensions"
navTitle: "Init Scripts"
---
```

Only these two keys. `title` renders as the page heading, so the body never contains an H1. `navTitle` is the sidebar label and may be shorter. Quote both values.

## Heading anchors

Heading ids are derived from the heading text: lowercase, strip punctuation, spaces to hyphens. "State encryption" becomes `#state-encryption`; "Files & Clipboard" becomes `#files--clipboard` under naive slugging, so prefer heading text without punctuation when the anchor will be linked. Because ids come from text, renaming a heading breaks inbound links; keep the house heading names stable.

## Cross-linking

- Root-relative paths: `[Sessions](/sessions)`, `[Doctor](/installation#doctor)`.
- Placement: the last sentence of the section that needs the pointer. "See [CDP Mode](/cdp-mode) for details."
- Wording: "See [Page](/page) for <what the reader will find there>." The "for" clause tells them whether to click.
- A page that overlaps several others ends with `## Related tools` and a `Need | Use` table.
- The introduction's Features bullets link to every major page; that list doubles as the site map.
- External links point only at the named thing: vendor home page, dashboard, spec section, repository path.

## Canonical facts and restatements

A fact that matters on several pages (the daemon idle timeout, tab pinning, the domain allowlist's incompatibilities) is written once in full on its home page. Every other page where it matters restates it in one or two sentences, worded almost identically, and links to the home page. Readers meet the same phrasing each time and learn to recognize it. When the fact changes, search for the phrasing and update every copy in the same commit.

## Sibling families

Pages in a family are templates of each other. The agent-browser provider pages repeat these sentences verbatim:

- "Or use environment variables for CI/scripts:"
- "The `-p` flag takes precedence over `AGENT_BROWSER_PROVIDER`."
- "When enabled, agent-browser connects to a <Vendor> session instead of launching a local browser. All commands work identically."
- "Get your API key from the [<Vendor> Dashboard](url)."

When adding a sibling, open an existing one, copy its skeleton and boilerplate, and change only the vendor-specific facts. When improving boilerplate, change it on every sibling in the same commit.

## Retiring a page

Do not delete a page that has inbound links. Replace its body with a two-sentence stub (what changed, where to go), keep the frontmatter, and leave it in navigation under its old name until the next major version.

## Changelog maintenance

One `changelog.mdx`, newest version first, `---` between versions, date in a small muted paragraph under the version heading. Categories as H3 in the order New Features, Improvements, Bug Fixes, Documentation, Testing; drop empty categories. Each bullet: past-tense verb, bold subject, user-visible effect, PR number. Write the bullet when the PR merges, not at release time, so the effect is described by someone who still remembers it.

## MDX and Markdown notes

- Tables whose cells contain `<`, `>`, or inline code with pipes are written as HTML (`<table>`, `<thead>`, `<tr><th>`, `<td><code>...</code></td>`, `&lt;`) in MDX, because MDX parses angle brackets as JSX. In plain Markdown targets, pipe tables are fine.
- Inline code with JSX-sensitive characters in prose can be wrapped as `<code>"code": "tab_gone"</code>` or `{"--cdp <port|url>"}`.
- Interactive components (a live demo) are imported at the top of the page under the frontmatter and placed right after the summary paragraph; they never replace the code block that shows the same thing in text.
- Every fence has a language tag. The dominant tags are `bash` and `json`; `ts` for SDK samples; `text` for raw output and prompts; `markdown` for snippets the reader pastes into an instructions file.
- Markdown exports: sites in this style serve each page as `.md` for agents and `llms.txt` at the root. Keep pages free of presentation-only markup so the Markdown export reads cleanly.
