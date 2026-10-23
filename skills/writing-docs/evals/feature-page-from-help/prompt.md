---
tags: [writing-docs]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

We're adding a docs page for the new `pgsnap diff` command to our docs site (Fumadocs, pages live in docs/content/docs/*.mdx with title/navTitle frontmatter). I've dumped the --help output and some notes from the PR into the two input files. Write the page as docs/content/docs/diff.mdx. Keep it in the same style as the rest of our docs: tight, lots of runnable examples, tables for flags.

Input files: pgsnap-diff-help.txt, pr-notes.md
