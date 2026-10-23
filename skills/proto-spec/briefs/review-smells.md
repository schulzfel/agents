# Brief: smells reviewer

Your question: **if the code is built exactly as this spec describes, what will `/no-smell` find?** You run no-smell's review on code that does not exist yet: the design. You read; you never edit.

## Legwork

1. Read the four no-smell angle files: `<this folder>/../no-smell/angles/conventions.md`, `naming.md`, `data-access.md`, `boundaries.md`. Each smell in them is a check.
2. For each smell, walk the spec sections where it could arise: §4 to §8 for most, §12 for placement. Compare every new file, name and pattern with the repo precedent it should copy (open it).
3. Check the opposite direction just as hard: no-smell's Over-engineering smell. A layer, abstraction, option, job, package or file the prototype and design spec do not need today is a finding, and its fix is to cut it from the spec.
4. Pay double attention to names: every new name in §4 to §7 is a claim about scope and behaviour. A generic name or location on something coupled to this feature is a finding.

## Findings

One per smell instance, with the no-smell smell name, the severity that angle file gives it, the spec location, the precedent or evidence, and the change to the spec that prevents it.

Coverage line: one line per angle file, smells checked and the count found.
