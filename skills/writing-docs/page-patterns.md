# Page patterns

Nine page types cover a docs set in this style. Each has a fixed section order so that a reader who has seen one page of the type can predict the next. Pick the type first, then fill the skeleton. Sections marked (if any) are dropped when there is nothing to put in them; never add an empty section or a filler sentence to keep the shape.

Frontmatter on every page:

```yaml
---
title: "Video Recording"
navTitle: "Video Recording"
---
```

`title` is the page heading the site renders. `navTitle` is the shorter sidebar label when they differ ("Init Scripts & Extensions" vs "Init Scripts"). No description field.

## 1. Introduction (index)

Purpose: sell the shape of the tool in one screen and send the reader to the right page.

1. Tagline: two or three fragments. "Browser automation CLI designed for AI agents. Compact text output minimizes context usage. 100% native Rust."
2. Install block: the two or three most common install commands with aligned comments, plus a no-install try line.
3. `## Features`: bold-lead bullets, one per capability area, each linking to its page.
4. `## Works with`: one sentence naming the environments or clients.
5. `## Example`: one bash block that shows the core loop end to end with `# Output:` comments.
6. `## Why <core idea>?`: one sentence, then bold-lead bullets with the reasons and numbers.
7. `## Architecture`: a numbered list of the two or three moving parts, then one paragraph on lifecycle (what starts, what persists, what times out and how to tune it).
8. `## Platforms`: one sentence.

## 2. Installation

Purpose: get the binary on the machine by any supported route and know how to update and diagnose it.

1. One H2 per install method, recommended first and labelled "(recommended)". Each: code block, then one sentence on what it does and what it requires ("Compiles from source (~2-3 min). Requires Node.js 24+").
2. Platform notes as their own H2s when a platform behaves differently ("Windows browser sessions", "Linux dependencies").
3. `## Updating`: the upgrade command and what it detects.
4. `## Doctor` or `## Diagnostics`: the check command with its flags in a block, a `Category | What it checks` table, what is repaired automatically vs behind a flag, exit codes.
5. `## Custom <component>` (if any): how to point at a non-bundled dependency, flag and env var forms.
6. `## AI agent setup` (if any): how to install the skill or instructions file; include the snippet to paste.

No opening paragraph is required; the first H2 may be the first line after frontmatter.

## 3. Quick start

Purpose: the whole mental model in two minutes.

1. `## Core workflow`: "Every <task> follows this pattern:" then one bash block with `# 1.`, `# 2.`, `# 3.` comments and `# Output:` lines.
2. `## Common commands`: one block, one command per line, aligned comments.
3. One H2 per alternative or secondary feature a new reader must know exists (selectors, headed mode, waiting, chaining, JSON output). Each: one sentence, one block, at most one paragraph after.
4. Close with the pair that prevents the commonest mistake: "Use `&&` when you don't need intermediate output. Run commands separately when you need to parse output first."

## 4. Feature page

Purpose: everything about one capability, in the order a user meets it.

1. Summary: one to three sentences, what it does and the situations it is for. May end in a colon and go straight into the code block.
2. `## Requirements` (if any): dependencies with install lines and how to verify them.
3. `## Basic workflow` or `## Usage`: the minimal block, then a paragraph on what the block does not show.
4. `## Options`: block showing each option in use, then an `Option | Description` table.
5. One H2 per sub-feature, in the order of increasing specialization. Each: code block, then one to three sentences. A sub-feature with its own options gets an H3 `### Options`.
6. `## Commands`: `Command | Description` table of every command the page introduced, with full syntax in the command cell.
7. `## Use cases`: H3 per scenario, one sentence, one block.
8. `## Output format` (if any): `Property | Value` table or an annotated sample.
9. `## Best practices` (if any): numbered imperatives.
10. `## Limitations`: bullets, each with reason or workaround.
11. `## Environment variables` (if any): `Variable | Description | Default` table.
12. `## Related tools` (if the page overlaps others): `Need | Use` table with links.

Opening line formulas: "Use `<command>` to ..." / "<Tool> can <verb>, <verb>, and <verb>." / "<Noun phrase> ... :" straight into code.

## 5. Reference page

Purpose: every command or every setting, scannable, no narrative.

1. Optional one-sentence summary.
2. One H2 per command group ("Core", "Get info", "Wait", "Tabs & frames", "Global options"). Each is one bash block with one command per line and aligned comments; the comment is the whole description.
3. Prose only for behavior that a comment cannot hold (failure modes, cross-cutting rules), as one paragraph under the block.
4. Tables for structured option sets inside a group (`Option | Description`).
5. Cross-links at the end of a group: "See [Configuration](/configuration) for config files and environment variables."

For a configuration reference: locations and precedence as a `Priority | Location | Scope` table, a complete example file, a `Config key | CLI flag | Type` table of all options, `## Common configurations` with one complete JSON per scenario, a full `Variable | Description | Default` env var table, `## Error handling` bullets.

## 6. Integration page (providers, backends, cloud services)

Purpose: connect the tool to one external service. Siblings share this skeleton and its sentences verbatim.

1. "[Vendor](https://vendor.example) provides <what>. Use it when <situation>."
2. `## Setup`: block with `export VENDOR_API_KEY="your-api-key"` and the selection flag; blank line; "Or use environment variables for CI/scripts:" with the env-var form; then the precedence sentence: "The `-p` flag takes precedence over `AGENT_BROWSER_PROVIDER`."
3. `## Configuration`: `Variable | Description | Default` table.
4. Vendor-specific H2s (profiles, live view, credential resolution, close and recovery).
5. `## Example` (if the vendor has several modes): one block with a commented line per mode.
6. Closing boilerplate: "When enabled, <tool> connects to a <Vendor> session instead of launching a local browser. All commands work identically." then "Get your API key from the [Vendor Dashboard](url)."

When the integration is a library rather than a flag (an SDK wrapper), say so in sentence two and switch the Setup block to the package install and a complete code sample.

## 7. Variant page (engines, runtimes, alternative backends)

Purpose: how this variant differs from the default.

1. "[Variant](url) is <what it is>." One sentence on how the tool manages it ("the same way it manages Chrome").
2. `## Installation`: `Platform | Command` table or block.
3. `## Usage`: three forms in this order, each its own block: the flag, the env var, the config file.
4. `## Custom binary path`.
5. `## Differences from <default>`: `Feature | Status` table with "Not supported", "Not applicable", "Depends on ...". Then one sentence on how the tool reacts to unsupported combinations ("returns a clear error").
6. `## When to use <Variant>`: bullets of fits, then one sentence on when to use the default instead.

## 8. Retired page stub

Keep the URL alive. Two sentences: what changed, where to go.

> agent-browser is now 100% native Rust by default. The Node.js/Playwright daemon has been removed.
>
> This page is no longer relevant. See the main [documentation](/) for current architecture and usage.

## 9. Changelog

One page, newest first, `---` between versions.

```markdown
## v0.39.2

<p className="text-[#888] text-sm">October 22, 2026</p>

### Bug Fixes

- Fixed **paused network requests** being lost when the CDP event receiver falls behind, preventing requests from remaining stalled (#2110)
- Fixed **click and double-click targeting** so hidden, disabled, and off-viewport elements return an error instead of reporting success (#2173)

### New Features

- Added **private CA trust for CLI HTTPS requests** so `read`, `install`, `upgrade` and `doctor` work behind TLS inspection (#2006)

---
```

Rules: H3 categories in the order New Features, Improvements, Bug Fixes, Documentation, Testing, dropping empty ones. Each bullet is past-tense verb, bold subject, "so" or a participle giving the user-visible effect, PR or issue number in parentheses. One bullet per change; a change that alters behavior names the old and the new behavior. No "various fixes".

## Choosing between a new page and a new section

- A capability users will search for by name gets a page.
- A sub-feature of an existing capability gets an H2 on that page, until the page passes roughly 1500 words or the sub-feature needs its own options table and use cases, at which point it moves to its own page and the parent keeps a one-paragraph H2 that links to it.
- A fact that applies on several pages (an idle timeout, a security caveat) is written in full once and restated in one sentence with a link everywhere else it matters.
