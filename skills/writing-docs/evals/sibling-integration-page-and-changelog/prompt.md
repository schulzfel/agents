---
tags: [writing-docs]
max_turns: 30
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Write, Edit, Bash]
---

pgsnap just got an S3 storage backend (PR #418). We already have one backend page, docs/content/docs/backends/local.mdx, which is attached. Write the sibling page docs/content/docs/backends/s3.mdx based on the facts in s3-facts.md, add it to backends/meta.json, and add the v0.12.0 entry to the top of changelog.mdx (release date is today). The existing changelog is attached so you can match its format.

Input files: local.mdx, s3-facts.md, meta.json, changelog.mdx
