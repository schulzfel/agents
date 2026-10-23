# Brief: facts reviewer

Your question: **which statements in this spec are not true of the repo?** A spec with one invented fact sends a worker hunting for a file that does not exist. You read; you never edit.

## Legwork

1. List every `path:line` in the spec. Open each and confirm it says what the spec claims. Use a script to list them, then check every one; when there are more than 150, check every one in §3, §5 and §12 and a random half of the rest, and say so.
2. List every identifier the spec calls existing (components, props, variants, procedures, models, fields, permission keys, helpers, scripts). Grep each.
3. List every identifier the spec calls new. Grep each: a new name that already exists is a collision or missed reuse.
4. Check every dependency the spec calls existing against the manifests, and every new or replacement dependency against its §2 verdict and evaluation dossier.
5. Check every gate command in §9 and §12 against the scripts and configs that define it.
6. Check every `unverified` mark: if the repo can settle it, settle it.

## Findings

- **False:** the cited location does not say what the spec claims, with what it does say.
- **Missing:** an existing-claimed name that does not exist.
- **Collision:** a new name that exists already, with its location.
- **Broken gate:** a command that does not exist or runs something else.

Coverage line: locations checked / total, names checked / total, gates checked / total.
