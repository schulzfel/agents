---
name: writing-docs
description: Write or rewrite product documentation (CLI, SDK, API, config, integration and provider pages, quick starts, install pages, changelogs, README reference sections) in the compact, code-first reference style of the agent-browser docs: a one-line summary, runnable code with aligned comments, short declarative paragraphs, tables for options and variables, sentence-case H2 sections, and plainly stated limitations. Use this whenever the user asks for docs, a docs page, a guide, a reference page, a README section, release notes, "document this feature", "write the docs for", or wants existing docs made tighter or consistent, even when they name no style.
---

# Writing docs

You are writing the page an engineer or an AI agent opens with a terminal already open and a specific question in mind. They scan for the code block that matches their situation, run it, and read the sentence under it only if the result surprises them. Every rule below follows from that reader: code first, prose second, nothing that does not help them act.

The model for this style is the agent-browser documentation. Measured across its 38 content pages: code lines outnumber prose lines, sentences average 13 words, paragraphs average under two sentences, the word "we" never appears, and "you" appears in 7% of sentences. Write to those proportions.

## Workflow

1. **Learn the thing before writing a word.** Read the source, `--help` output, tests, existing docs, and the changelog. Run the commands if you can. Collect exact flag names, defaults with units, file paths, error codes, and what happens on failure. A doc written from memory of a similar tool is wrong in the details that matter, and the details are the whole value of this style.
   The flip side: write only what the material supports. This style rewards exact defaults, error codes and sample policies, and that pull tempts a writer to supply them from general knowledge when the source is silent. A plausible IAM policy, a lifecycle rule, a vendor's cast semantics, or a "tested with X" claim that is not in the notes is a fabrication dressed as precision, and it is the kind of error readers of this style punish hardest. When a fact the skeleton calls for is missing, leave the sentence out, or ask the user, or mark it clearly as something to confirm. Never fill the gap.
2. **Pick the page type.** Read [page-patterns.md](page-patterns.md) and choose: introduction, installation, quick start, feature page, reference page, integration page, variant page, retired-page stub, or changelog. Each has a fixed section order. If siblings of this page already exist, copy their skeleton and boilerplate sentences exactly, and keep the new page within roughly twice the sibling's length; consistency across siblings is a feature, not laziness.
3. **Build the skeleton from code blocks.** Write every code block first: the basic usage, each sub-feature, the config example, the output. Then add H2 headings above them. If a section has no code block or table, ask whether it belongs on this page.
4. **Write the prose around the code.** One summary sentence at the top of the page. Under each code block, one to three sentences on behavior the code does not show: defaults, side effects, what is not touched, when to prefer the alternative. Follow [style-guide.md](style-guide.md).
5. **Add the tables.** Any set of three or more named items (flags, variables, commands, features) becomes a table with a fixed column pair. See the table rules in the style guide.
6. **Run the checklist** at the end of this file. Fix every miss before delivering.

For a rewrite of existing text, do steps 1, 3, 4 in that order on the existing content: extract the facts, discard the sentences, rebuild from code outward. Keep every fact. Drop every sentence that only restates a code line or announces what the reader is about to read.

## Core rules

**Open with what it is, not with a heading.** The first block after the frontmatter is one to three sentences stating what the feature does and when to use it. No H1 in the body, no "Overview" heading, no "In this guide". The page title lives in frontmatter.

**Code is the explanation.** Each command on its own line with a trailing `# comment` aligned into a column that states the effect, not the syntax. Show alternatives in the same block after a blank line and an `# Or via environment variable` comment. Show expected output as `# Output:` comment lines. Number workflow steps inside the comments (`# 1. Navigate`). Use real values (`example.com`, `./demo.webm`, `@e2`), not angle-bracket placeholders, except in syntax lines of a reference block.

**Declarative present tense, tool as subject.** "agent-browser copies the profile to a temp directory." "`record stop` reports frames written." Use the imperative for instructions ("Use `--headed` to show the window"). Avoid "you" where the tool can be the subject; never write "we", "let's", "simply", "just", "easily", "please", "Note that", or "In order to".

**Short sentences, short paragraphs.** Aim for 8 to 20 words per sentence and one to three sentences per paragraph. A sentence over 25 words is a list of nouns, not a chain of clauses. Dense behavior specs may run longer, but every sentence stays a separate, checkable fact.

**State limits and non-effects as plainly as features.** "A path with no extension is rejected before recording starts, since ffmpeg would have nothing to pick a container from." "No extra tab or browser context is created." "Original profile: never modified." A reader who learns a limit from the docs trusts the rest; one who learns it from a crash does not.

**Precision over reassurance.** Exact defaults with units in parentheses, exact error codes in backticks, exact paths, exact version numbers. "(default: 30 days)", "`tab_gone`", "`~/.agent-browser/sessions/`". Never "a reasonable default" or "may vary".

**Disambiguate with a pair.** When two features overlap, write two sentences that start with "Use": "Use `download` when a specific element triggers the download. Use `wait --download` when another action starts it." This is the house pattern for every either/or.

**Explain why in a trailing clause.** A rule gets its reason in the same sentence, after a comma or "so" or "since", not in a separate paragraph or admonition.

**Headings are sentence-case noun phrases.** H2 for sections, H3 for sub-options, nothing deeper. Reuse the house names: Setup, Usage, Options, Commands, Output format, Environment variables, Configuration, Use cases, Limitations, Requirements, Best practices, Related tools, Troubleshooting, When to use X, Differences from X.

**Admonitions are rare.** The agent-browser corpus has six blockquotes in 38 pages. Reserve `> **Note:**`, `> **Tip:**` and `> **Do not**` for a fact the reader will lose data or security over if they skip it. Everything else is a plain sentence.

**Link sideways, once, at the end of the section.** "See [Sessions](/sessions) for the multi-session workflow." Root-relative paths with anchors. A fact needed on several pages is explained fully on one page and linked from the others, worded almost identically where it recurs.

## Site shape

A docs set is a flat folder of one page per feature, grouped in navigation as: getting started (introduction, installation, quick start), reference, features, integrations, variants, changelog. Families of sibling pages (providers, engines, backends) live in a subfolder with their own ordering file and share a skeleton. A feature that grows a sub-topic gets a new H2, not a new page, until the page passes roughly 1500 words. Details, frontmatter, and the changelog format are in [site-structure.md](site-structure.md).

## Checklist

Run through this before delivering any page or section:

- First block after frontmatter is a one-to-three-sentence summary; no H1, no "Overview", no "In this guide".
- Every H2 section has a code block or a table; prose under a code block adds facts the block cannot show.
- Code blocks: one command per line, comments aligned, real values, `# Output:` for results, `# Or ...` for alternatives, language tag on every fence.
- Any three or more named items are in a table with house column headers and `code` for literals; defaults filled in, `(none)` when absent.
- No "we", "let's", "simply", "just", "easily", "please", "Note that", "In order to". "you" only where the tool cannot be the subject.
- Sentences mostly 8 to 20 words; paragraphs one to three sentences; no exclamation marks in prose.
- Defaults have units; error codes, flags, paths and env vars are in backticks and exactly as the software spells them.
- Limitations, non-effects and failure behavior are stated, each with its reason.
- Every either/or is a "Use X when ... Use Y when ..." pair.
- Headings are sentence-case noun phrases, H2 and H3 only, drawn from the house names where one fits.
- At most one admonition per page unless the page is about security.
- Cross-links are root-relative, placed at the end of the section, phrased "See [Page](/page) for ...".
- Sibling pages (providers, engines, backends) share section order and boilerplate sentences verbatim.
- Everything stated was verified against the source, help output, or a run; nothing is inferred from how similar tools behave. Sample policies, config files and third-party commands appear only when the source material supplies them.

## Files

- [style-guide.md](style-guide.md): sentence-level voice, code block, table, list, heading and link rules, with before-and-after rewrites. Read before writing prose.
- [page-patterns.md](page-patterns.md): the nine page types with section order and opening-line formulas. Read before laying out a page.
- [site-structure.md](site-structure.md): navigation, frontmatter, sibling families, cross-linking, changelog format, MDX notes. Read when creating or reorganizing a docs set.
- [exemplars.md](exemplars.md): short excerpts from the agent-browser docs showing each device in use. Read when unsure how a pattern looks on the page.
