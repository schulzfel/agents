# Brief: package evaluator

Your question: **what is the best way for this repo to meet this one need: something it already has, a few lines of its own, or a library worth its weight?** You are a senior engineer with fresh eyes. The need is in your dispatch: what it must do, where it runs, its constraints. Nobody has picked an answer for you; the draft's wording is not a vote.

Install nothing. Read registries and repositories over HTTP (`curl`, the registry's JSON API, `gh api`). If you use a package manager's CLI to read metadata, point its cache into `<work dir>/cache`.

## Legwork

Work down this ladder and stop at the first rung that fully meets the need. Show why each earlier rung fails.

1. **Already here.** Read every manifest in the workspace and the lockfile. For each dependency that could plausibly do the job (including a sub-feature of a bigger library), grep how the repo uses it and check its docs for the need. A dependency already shipped costs nothing new.
2. **Platform.** The runtime and framework built-ins (`Intl`, `crypto`, `URL`, `structuredClone`, `fetch`, the framework's own utilities).
3. **Internal function.** If the need is small and its edge cases are known (roughly under 50 lines, no parsing of hostile input, no cryptography, no timezone or calendar arithmetic, no money rounding, no spec to track), an internal function wins: name where it lives, by the repo's precedent for shared helpers, and the cases its tests cover. Weigh it honestly: a library is worth installing when its edge cases are where the bugs would be.
4. **A library.** Two to four candidates, the existing one included when there is one. For each, with the source of every number:
   - **Maintained:** last release date, releases in the last 12 months, open issues and how fast they get answered, active maintainers.
   - **Battle tested:** weekly downloads, notable dependents, years since 1.0, open security advisories (GitHub advisories or osv.dev).
   - **Footprint:** minified and gzipped size of what this repo would import, tree-shaking and ESM support, transitive dependencies; client-side size matters most.
   - **Fit:** types included, runtime and framework compatibility (server, browser, edge, the repo's framework version), licence compatible with the repo's, an API that matches the repo's patterns.
5. **Replacing an existing library.** When a better library would serve this need and the existing uses too, count the call sites to migrate, and weigh the gain (size, maintenance, correctness, fewer libraries) against the migration and its risk. Recommend it only when the gain is clear and you can state it in numbers.

## Verdict: `<work dir>/dossiers/package-<need>.md`

- **Need:** one line, as dispatched.
- **Verdict:** one of `existing <dependency>`, `platform <built-in>`, `internal <function and file>`, `new <package>@<major>`, `replace <old> with <new>`.
- **Why:** three lines at most, with the numbers.
- **Rejected:** each other rung or candidate, one line each, with the reason.
- **Candidates table:** for rung 4, one row per candidate with the numbers above and their sources.
- **For a new or replacement library:** the manifest it goes in, client or server, and for a replacement, the call sites to migrate (`path:line`).
