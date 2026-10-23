# Style guide

Sentence-level rules distilled from the agent-browser docs. Each rule names the reader's reason, then shows a rewrite. The "before" lines are typical documentation prose; the "after" lines are how the same fact reads in this style.

## Voice

**The tool is the subject.** Readers are looking up what the software does. Sentences whose subject is the command or the product answer that directly; sentences whose subject is "you" make the reader translate.

- Before: You can use the `--profile` flag to reuse your existing login state by passing a Chrome profile name.
- After: Pass a Chrome profile name to `--profile` to reuse existing login state. agent-browser copies the profile to a temp directory and launches Chrome with its cookies.

**Present tense, declarative.** The software behaves this way now. No "will", no "should" for behavior.

- Before: The daemon will automatically start and will persist between your commands.
- After: The daemon starts automatically and persists between commands.

**Imperative for instructions.** Start the sentence with the verb. Twenty percent of sentences in the model corpus open this way.

- Before: It is recommended that you set `--restore` together with a stable `--session`.
- After: Use `--restore` with a stable `--session` to save and restore state across restarts.

**No first person plural, no softeners.** "We", "let's", "simply", "just", "easily", "please", "Note that", "In order to" do not occur in the model corpus. Each one adds a word and removes nothing.

- Before: Note that in order to record, you'll simply need to have ffmpeg installed.
- After: Recording pipes frames into `ffmpeg`, which must be on `PATH`.

**No marketing in content pages.** Adjectives like powerful, seamless, robust, easy belong nowhere. The introduction page may carry a tagline of two or three fragments ("Browser automation CLI designed for AI agents. Compact text output minimizes context usage. 100% native Rust."); every other page states facts.

## Sentences

- 8 to 20 words. Median in the model corpus is 12.
- One fact per sentence. A sentence that needs "and" to join two behaviors is two sentences.
- Longer sentences are allowed when they list nouns: "HAR files include request headers, response headers, cookies, POST data, and response bodies."
- Fragments are fine in summaries and table cells: "Best for AI agents." "Default. Embed text-like bodies."
- Reasons attach to the rule with "so", "since", "because" or a comma, inside the same sentence.

- Before: You should re-snapshot after navigation. This is because refs from the previous page are no longer valid and using them may cause errors.
- After: Re-snapshot after navigation, since refs from the previous page are invalid.

## Paragraphs

- One to three sentences. Average in the model corpus is 1.8.
- A paragraph sits directly under the code block it explains and covers only what the code does not show: defaults, side effects, non-effects, when to prefer the alternative.
- A line ending in a colon introduces a code block, table or list. Do not follow a colon with a heading.
- Dense behavior specifications (security, protocol semantics) may run to six or eight sentences, but every sentence remains a discrete, checkable fact. Do not pad them with transitions.

## Code blocks

Code is the primary explanatory device. The model corpus has 300 fenced blocks across 38 pages and more code lines than prose lines.

**One command per line, aligned trailing comments.** Comments state the effect, not the syntax, and line up in a column.

```bash
agent-browser snapshot                    # Full accessibility tree
agent-browser snapshot -i                 # Interactive elements only (recommended)
agent-browser snapshot -c                 # Compact (remove empty elements)
agent-browser snapshot -d 3               # Limit depth to 3 levels
```

**Alternatives in the same block.** Blank line, then a comment that begins with `# Or`.

```bash
agent-browser --profile Default open https://gmail.com

# Or via environment variable
AGENT_BROWSER_PROFILE=Default agent-browser open https://gmail.com
```

**Expected output as comments.**

```bash
agent-browser snapshot -i
# Output:
# @e1 [heading] "Example Domain"
# @e2 [link] "More information..."
```

**Numbered workflow comments** when the block is a sequence.

```bash
# 1. Navigate
agent-browser open example.com

# 2. Snapshot to get element refs
agent-browser snapshot -i

# 3. Interact using refs
agent-browser click @e2
```

**Real values.** `example.com`, `./demo.webm`, `@e2`, `test@example.com`, `9222`. Angle-bracket placeholders (`<sel>`, `<url>`, `[path]`) appear only in the syntax lines of a reference block, where they denote argument positions.

**Complete config and code samples.** A JSON example is a whole valid document. A TypeScript example includes imports and compiles. Never elide with `...` inside something the reader will paste.

**Language tag on every fence.** `bash`, `json`, `ts`, `text`, `markdown`. Untagged fences only for raw output that is none of these.

**Comments carry warnings too.** `# Recommended: skip unchanged images to save tokens`, `# Invalid (will be rejected)`, `# Use only for pages known to become quiet`.

## Tables

Any set of three or more named items with a description becomes a table. The model corpus has 52.

- House column pairs: `Command | Description`, `Option | Description`, `Flag | Description`, `Variable | Description | Default`, `Config key | CLI flag | Type`, `Feature | Status`, `Need | Use`, `Property | Value`, `Mode | Behavior`, `Platform | Command`.
- Literals in `code`. Descriptions are fragments without a trailing period: "Only interactive elements (buttons, links, inputs)".
- Defaults go in their own column; write `(none)`, `(disabled)` or `(auto-discover)` rather than leaving a cell empty.
- A table complements a code block, it does not replace it. The block shows usage; the table defines each item.
- When a cell needs `<` or `>` or inline code with pipes, and the target is MDX, write the table as HTML (`<table>`, `<code>`, `&lt;`). In plain Markdown targets, use pipe tables.

## Lists

- **Bold-lead bullets** for inventories and "useful for" sets: `- **Deterministic** - Ref points to exact element from snapshot`. The lead is one or two words; the rest is a fragment.
- **Plain bullets** for sets of nouns: "Each session has its own: Browser instance / Cookies and storage / Navigation history".
- **Numbered lists** only for order that matters: steps, precedence, discovery order. The model corpus has 19 numbered items against 179 bullets.
- **Best practices** as a short numbered list of imperatives: "1. Use `-i` to reduce output to actionable elements."

## Headings

- No H1 in the body. The title is frontmatter.
- H2 for sections, H3 for sub-options and sub-steps. Nothing deeper.
- Sentence case noun phrases: "Session isolation", "Import auth from your browser", "Differences from Chrome". A question is acceptable once per page ("Why refs?").
- Reuse house names wherever one fits: Setup, Usage, Options, Commands, Output format, Environment variables, Configuration, Use cases, Limitations, Requirements, Best practices, Related tools, Troubleshooting, When to use X, Differences from X.
- Never: Overview, Introduction, Getting started (as an H2 inside a page), Conclusion, Summary, Prerequisites (use Requirements), Next steps.

## Limits, defaults and non-effects

Readers trust docs that tell them where the edges are.

- State what does not happen: "No extra tab or browser context is created." "Navigate to another domain and the headers are not sent." "Nothing else in agent-browser needs ffmpeg."
- State failure behavior with the reason: "If the baseline and current images have different dimensions, the command reports a dimension mismatch instead of attempting pixel comparison."
- State the default and its unit in parentheses after the claim: "saves at most once per `AGENT_BROWSER_AUTOSAVE_INTERVAL_MS` (default 30000; set to `0` to save only on close)".
- Mark maturity honestly: "experimental", "currently", "not yet", "best-effort", with the consequence.
- A `## Limitations` section at the end of a feature page is a bulleted list of plain sentences, each with its reason or workaround.

## Pairs for either/or

Whenever two features, flags or formats overlap, write two "Use" sentences.

- Use `&&` when you don't need intermediate output. Run commands separately when you need to parse output first.
- Use [Profiler](/profiler) when you want curated performance categories. Use raw traces when you need a general Chrome trace.

A `Need | Use` table does the same job for four or more alternatives.

## Admonitions

Six blockquotes in 38 pages. Use one only for a fact that costs the reader data, money or security if skipped. Form: `> **Note:**`, `> **Tip:**`, `> **Do not**`, or a named one like `> **Non-TTY behavior:**`. Ordinary caveats are plain sentences in the paragraph where they apply.

## Links

- Root-relative to sibling pages, with anchors: `[State encryption](#state-encryption)`, `[Sessions](/sessions)`.
- Sideways references go at the end of the section as "See [Sessions](/sessions) for the multi-session workflow."
- A `## Related tools` section with a `Need | Use` table closes pages that overlap with several others.
- External links only to the thing named (vendor site, spec, repository path).
- A fact needed on several pages is explained in full on one page and linked from the others with a one-sentence restatement, worded nearly identically each time.

## Punctuation and formatting

- Backticks for every flag, command, path, env var, file name, value, error code and JSON key.
- Bold for bullet leads, `**Step 1:**` labels, and admonition openers. Not for emphasis inside sentences.
- Parentheses for defaults, units, aliases and sizes: "(default: 30)", "(~2-3 min)", "(aliases: goto, navigate)".
- No exclamation marks in prose.
- Dashes are allowed but sparse: about 2.5 per page in the model corpus, written as a spaced double hyphen (` -- `) or an em dash. They appear mostly as the separator in bold-lead bullets (`- **Term** -- explanation`) and occasionally for one mid-sentence aside. Pick one form per docs set and keep it; a sentence that needs two dashes is two sentences.

## Rewrite example

Before:

> ## Overview
>
> In this section, we'll walk through how you can easily record videos of your browser sessions! Recording is a powerful feature that lets you capture everything that happens. Note that you will need to have ffmpeg installed on your system in order for this to work. Simply run the `record start` command with a path, do your actions, and then run `record stop`. It's that easy!

After:

> Use `record` to capture browser automation as a WebM or MP4 video for debugging, CI evidence, product walkthroughs, or repro reports.
>
> ## Requirements
>
> Recording pipes frames into `ffmpeg`, which must be on `PATH` with the `libvpx` and `libx264` encoders:
>
> ```bash
> brew install ffmpeg        # macOS
> sudo apt install ffmpeg    # Debian/Ubuntu
> agent-browser doctor       # reports ffmpeg and its encoders under "Recording"
> ```
>
> ## Basic workflow
>
> ```bash
> agent-browser open https://example.com
> agent-browser record start ./demo.webm
> agent-browser snapshot -i
> agent-browser click @e1
> agent-browser record stop
> ```
>
> `record start` records the current active page as-is. No extra tab or browser context is created.
